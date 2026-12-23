import type { ClaudeHookEvent, Decision, Encoded, HookHost } from "@pluginfinity/core/contract";
import {
	CLAUDE_HOOK_EVENTS,
	DECISION_TAGS,
	HOOK_IO,
	TOOL_INPUTS,
	closedResponse,
	encodeDecision,
} from "@pluginfinity/core/contract";
import type { FileSystem, Path } from "effect";
import { Cause, Effect, Exit, Option, Result, Schema } from "effect";
import type { ChildProcessSpawner } from "effect/process";
import type { HookModule } from "../hook.js";
import { isHookModule } from "../hook.js";
import { HOOKS_VERSION } from "../version.js";
import type { HookContextShape } from "./context.js";
import { HookContext } from "./context.js";
import type { JsonObject } from "./input.js";
import { claudeEnvelope, matchField, matcherApplies, parseInput, resolveEvent } from "./input.js";

/**
 * A module hook, or a loader for one: the bundle's entry hands over a loader so
 * a module whose top level throws still fails by the entry's policy.
 *
 * @public
 */
export type HookModuleSource = HookModule | (() => Promise<unknown>);

/**
 * What the runner reads from its process.
 *
 * @public
 */
export interface RunIo {
	readonly argv: ReadonlyArray<string>;
	readonly env: Readonly<Record<string, string | undefined>>;
	/** The whole of stdin; read only when the hook runs. */
	readonly stdin: Effect.Effect<string>;
	readonly cwd: string;
	/** The hook file's name, as log lines show it. */
	readonly script: string;
}

/**
 * What the runner answers: what to print, and the exit code.
 *
 * @public
 */
export interface RunResult {
	readonly stdout: string;
	readonly stderr: string;
	readonly exitCode: number;
}

/**
 * The flag the build runs a bundle with to read its event and tools.
 *
 * @public
 */
export const DESCRIBE_FLAG = "--pluginfinity-describe";

const NOTHING: RunResult = { stdout: "", stderr: "", exitCode: 0 };
const NOOP: RunResult = { stdout: "{}\n", stderr: "", exitCode: 0 };

class HookLoadFailed extends Schema.TaggedError<HookLoadFailed>()("HookLoadFailed", {
	message: Schema.String,
}) {}

const load = (source: HookModuleSource): Effect.Effect<HookModule, HookLoadFailed> =>
	Effect.gen(function* () {
		if (typeof source !== "function") return source;
		const loaded = yield* Effect.tryPromise({
			try: source,
			catch: (cause) => new HookLoadFailed({ message: cause instanceof Error ? cause.message : String(cause) }),
		});
		const candidate =
			typeof loaded === "object" && loaded !== null && "default" in loaded
				? (loaded as { default: unknown }).default
				: loaded;
		if (!isHookModule(candidate)) {
			return yield* new HookLoadFailed({ message: "the default export is not a module hook (use Hook.<Event>.make)" });
		}
		return candidate;
	});

// Decoding types the input; it does not gate the hook. A host that leaves out a
// field the schema names (Copilot sends no tool_use_id or transcript_path) must
// not silently switch a guard off, so a decode failure is a debug line and the
// handler gets the input as the host sent it. Unknown fields are kept.
const decodeInput = (ctx: HookContextShape, module: HookModule, event: ClaudeHookEvent, input: JsonObject) =>
	Effect.gen(function* () {
		const decoded = yield* Schema.decodeUnknownEffect(HOOK_IO[event].input)(input).pipe(
			Effect.map((value): JsonObject => ({ ...input, ...(value as JsonObject) })),
			Effect.catch((issue) =>
				ctx.debug(`input does not match the ${event} schema: ${String(issue)}`).pipe(Effect.as(input)),
			),
		);
		const tools = module.tools;
		const toolInput = decoded.tool_input;
		if (tools === undefined || toolInput === undefined || !tools.every((tool) => tool in TOOL_INPUTS)) return decoded;
		const schemas = tools.map((tool) => TOOL_INPUTS[tool as keyof typeof TOOL_INPUTS]);
		return yield* Effect.firstSuccessOf(schemas.map((schema) => Schema.decodeUnknownEffect(schema)(toolInput))).pipe(
			Effect.map(
				(typed): JsonObject => ({ ...decoded, tool_input: { ...(toolInput as JsonObject), ...(typed as JsonObject) } }),
			),
			Effect.catch(() =>
				ctx.debug(`tool_input does not match ${tools.join(" or ")}; passed as sent`).pipe(Effect.as(decoded)),
			),
		);
	});

class NotADecision extends Schema.TaggedError<NotADecision>()("NotADecision", {
	message: Schema.String,
}) {}

const TAGS: ReadonlySet<unknown> = new Set(DECISION_TAGS);

const isDecision = (value: unknown): value is Decision =>
	typeof value === "object" && value !== null && TAGS.has((value as { _tag?: unknown })._tag);

const isThenable = (value: unknown): value is PromiseLike<unknown> =>
	typeof value === "object" && value !== null && typeof (value as { then?: unknown }).then === "function";

/** A handler's value as one Effect of a decision: a Result, an Effect, a promise (from an async handler) or a plain value. */
const lift = (value: unknown): Effect.Effect<Decision, unknown, HookContext> => {
	const checked = (inner: unknown): Effect.Effect<Decision, NotADecision> =>
		isDecision(inner)
			? Effect.succeed(inner)
			: Effect.fail(new NotADecision({ message: `the handler returned ${describe(inner)}, which is not a decision` }));
	if (Result.isResult(value)) return Result.isSuccess(value) ? checked(value.success) : Effect.fail(value.failure);
	if (Effect.isEffect(value)) return Effect.flatMap(value as Effect.Effect<unknown, unknown, HookContext>, checked);
	if (isThenable(value)) {
		// A rejection is a defect, as a synchronous throw from the handler is.
		return Effect.flatMap(
			Effect.promise(() => Promise.resolve(value)),
			lift,
		);
	}
	return checked(value);
};

const describe = (value: unknown): string =>
	value === undefined ? "undefined" : value === null ? "null" : typeof value === "object" ? "an object" : typeof value;

/** Run `effect` with console and stdout writes captured, so a handler cannot corrupt the one response. */
const captured = <A, E, R>(ctx: HookContextShape, effect: Effect.Effect<A, E, R>) => {
	const lines: Array<string> = [];
	const methods = ["log", "info", "warn", "error", "debug"] as const;
	return Effect.acquireUseRelease(
		Effect.sync(() => {
			const saved = { console: methods.map((name) => console[name]), write: process.stdout.write };
			for (const name of methods) {
				console[name] = (...args: ReadonlyArray<unknown>) => {
					lines.push(args.map(String).join(" "));
				};
			}
			process.stdout.write = ((chunk: unknown, ...rest: ReadonlyArray<unknown>) => {
				lines.push(String(chunk).replace(/\n$/, ""));
				// The callback is last, after an optional encoding. A writer that waits for it, as Effect's stdio does, hangs without the call.
				const done = rest.at(-1);
				if (typeof done === "function") process.nextTick(done as () => void);
				return true;
			}) as typeof process.stdout.write;
			return saved;
		}),
		() => effect,
		(saved) =>
			Effect.sync(() => {
				methods.forEach((name, at) => {
					console[name] = saved.console[at] as (typeof console)[typeof name];
				});
				process.stdout.write = saved.write;
			}).pipe(Effect.andThen(Effect.forEach(lines, (line) => ctx.debug(`handler output: ${line}`), { discard: true }))),
	);
};

const toResult = (ctx: HookContextShape, encoded: Encoded): Effect.Effect<RunResult> =>
	Effect.gen(function* () {
		if (encoded.debug !== undefined) yield* ctx.debug(encoded.debug);
		if (encoded.log !== undefined) yield* ctx.log(encoded.log);
		return { stdout: encoded.stdout, stderr: encoded.stderr, exitCode: encoded.exitCode };
	});

const failed = (ctx: HookContextShape, input: unknown, why: string): Effect.Effect<RunResult> =>
	Effect.gen(function* () {
		yield* ctx.log(`failed during ${ctx.event === "" ? "an unknown event" : ctx.event}: ${why}`);
		if (!(yield* ctx.failsClosed)) return NOTHING;
		const closed = closedResponse({ host: ctx.host, event: ctx.event, plugin: ctx.plugin }, input, 1);
		return closed === undefined ? NOTHING : yield* toResult(ctx, closed);
	});

const firstLine = (cause: Cause.Cause<unknown>): string => {
	const squashed = Cause.squash(cause);
	const text =
		squashed instanceof Error ? squashed.message : typeof squashed === "string" ? squashed : Cause.pretty(cause);
	return text.split("\n")[0] ?? "";
};

/**
 * The whole life of a module hook: read the input, apply a run-time matcher,
 * decode the input, run the handler with the services provided, and answer in
 * the host's wire format. Every failure is logged and fails open, unless the
 * entry or the hook asked to fail closed.
 *
 * @public
 */
export const runHook = (
	source: HookModuleSource,
	io: RunIo,
): Effect.Effect<RunResult, never, FileSystem.FileSystem | Path.Path | ChildProcessSpawner.ChildProcessSpawner> =>
	Effect.gen(function* () {
		if (io.argv.includes(DESCRIBE_FLAG)) {
			const described = yield* Effect.result(load(source));
			if (Result.isFailure(described)) return { stdout: "", stderr: `${described.failure.message}\n`, exitCode: 1 };
			const { event, tools } = described.success;
			return {
				stdout: `${JSON.stringify({ event, ...(tools === undefined ? {} : { tools }), version: HOOKS_VERSION })}\n`,
				stderr: "",
				exitCode: 0,
			};
		}

		const host: HookHost = io.env.PLUGINFINITY_HOST === "copilot" ? "copilot" : "claude";
		const text = yield* io.stdin;
		const root = parseInput(text);
		const event = resolveEvent(io.env, root ?? {});
		const input = claudeEnvelope(host, event, root ?? {});
		const ctx = yield* HookContext.make({ host, event, input, env: io.env, cwd: io.cwd, script: io.script });
		yield* ctx.debug(`input: ${text.slice(0, 4000)}`);

		// A host that ignores this event's matcher has the build pass it here.
		const matcher = io.env.PLUGINFINITY_MATCHER;
		const field = matchField(event);
		if (matcher !== undefined && field !== undefined) {
			const value = typeof input[field] === "string" ? (input[field] as string) : "";
			if (!matcherApplies(matcher, value)) {
				yield* ctx.debug(`matcher ${matcher} did not match ${value}`);
				return NOTHING;
			}
		}

		const loaded = yield* Effect.result(load(source));
		if (Result.isFailure(loaded)) return yield* failed(ctx, input, `cannot load the hook: ${loaded.failure.message}`);
		const module = loaded.success;

		if (root === undefined) {
			yield* ctx.log("malformed or empty JSON on stdin; skipping");
			return NOOP;
		}
		if (event !== module.event || !(CLAUDE_HOOK_EVENTS as ReadonlyArray<string>).includes(event)) {
			yield* ctx.log(`a ${module.event} hook ran for ${event === "" ? "an unknown event" : event}; answered nothing`);
			return NOOP;
		}

		// A tool-typed handler answers only for its tools; the entry's matcher may let others through.
		if (module.tools !== undefined && typeof input.tool_name === "string") {
			const name = input.tool_name;
			const named = module.tools.some((tool) => tool === name || Option.getOrUndefined(ctx.toolName(tool)) === name);
			if (!named) {
				yield* ctx.debug(`a hook for ${module.tools.join(", ")} skipped ${name}`);
				return NOTHING;
			}
		}

		const wire = { host, event, plugin: ctx.plugin, asyncRewake: io.env.PLUGINFINITY_ASYNC_REWAKE === "1" };
		const handled = Effect.gen(function* () {
			const decoded = yield* decodeInput(ctx, module, module.event, input);
			const decision = yield* lift((module.handler as (input: unknown) => unknown)(decoded));
			return encodeDecision(wire, decision);
		});
		const exit = yield* Effect.exit(
			captured(
				ctx,
				Effect.suspend(() => handled),
			),
		).pipe(Effect.provideService(HookContext, ctx));
		if (Exit.isFailure(exit)) return yield* failed(ctx, input, firstLine(exit.cause));
		return yield* toResult(ctx, exit.value);
	});
