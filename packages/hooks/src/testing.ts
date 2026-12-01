/**
 * Test a module hook in-process: run it against an input, on either host, with
 * the facts and session values a build would give it, and read what it answers.
 *
 * @remarks
 * This module is an entry point: API Extractor models it as its own surface, so
 * every type its signatures name is re-exported here, type-only.
 *
 * @packageDocumentation
 */
import { NodeServices } from "@effect/platform-node";
import type { Scope } from "effect";
import { Effect, FileSystem, Result } from "effect";
import type { Decision, HookHost } from "./contract/decisions.js";
import type { Facts } from "./contract/facts.js";
import { FACTS_SCHEMA_VERSION } from "./contract/facts.js";
import type { HookModule } from "./hook.js";
import { runHook } from "./runtime/runner.js";

export type {
	ANSWER_EVENTS,
	AllowedTag,
	Decision,
	DecisionTag,
	EventDecision,
	HookHost,
} from "./contract/decisions.js";
export type { ComponentKind, Facts } from "./contract/facts.js";
export type { ClaudeHookEvent } from "./contract/hook-events.js";
export type { HandlerResult, HookModule, HookModuleTypeId, HookServices } from "./hook.js";
export type { HookContext, HookContextOptions, HookContextShape } from "./runtime/context.js";

/**
 * How `runHookModule` runs a hook.
 *
 * @public
 */
export interface RunHookModuleOptions {
	/** The input in Claude Code's shape; `session_id`, `cwd` and `hook_event_name` are filled in when absent. */
	readonly input: Readonly<Record<string, unknown>>;
	/** Defaults to `claude`. */
	readonly host?: HookHost;
	/** Extra environment, such as `PLUGINFINITY_FAIL_CLOSED: "1"`. */
	readonly env?: Readonly<Record<string, string>>;
	/** The facts the build would write; `plugin` defaults to `fixture`. */
	readonly facts?: Facts;
	/** Session values already resolved for the session, as the SessionStart runner records them. */
	readonly sessionEnv?: Readonly<Record<string, string>>;
}

/**
 * What a hook answered.
 *
 * @public
 */
export interface HookModuleAnswer {
	readonly stdout: string;
	readonly stderr: string;
	readonly exitCode: number;
	/** The decision the handler returned, or `undefined` when it failed or did not run. */
	readonly decision: Decision | undefined;
	readonly errorLog: string;
	readonly debugLog: string;
}

const SESSION = "test-session";

/**
 * Run `module` once, as its bundle would, in a fresh temporary plugin root,
 * project and state directory that live as long as the scope.
 *
 * @public
 */
export const runHookModule = <E extends HookModule["event"]>(
	module: HookModule<E>,
	options: RunHookModuleOptions,
): Effect.Effect<HookModuleAnswer, never, Scope.Scope> =>
	Effect.gen(function* () {
		const fs = yield* FileSystem.FileSystem;
		const root = yield* fs.makeTempDirectoryScoped({ prefix: "pf-hook-test-" });
		const pluginRoot = `${root}/plugin`;
		const project = `${root}/project`;
		const state = `${root}/state`;
		const plugin = options.facts?.plugin ?? "fixture";
		const host = options.host ?? "claude";
		yield* fs.makeDirectory(`${pluginRoot}/lib/pluginfinity`, { recursive: true });
		yield* fs.makeDirectory(`${project}/.git`, { recursive: true });
		yield* fs.writeFileString(
			`${pluginRoot}/lib/pluginfinity/facts.json`,
			JSON.stringify({ schema: FACTS_SCHEMA_VERSION, host, plugin, ...options.facts }),
		);
		const sessionId = typeof options.input.session_id === "string" ? options.input.session_id : SESSION;
		if (options.sessionEnv !== undefined) {
			const dir = `${state}/pluginfinity/${plugin}/session/${sessionId}`;
			yield* fs.makeDirectory(dir, { recursive: true });
			const declared = { ...options.facts?.env?.vars, ...options.sessionEnv };
			const values = Object.keys(declared).map(
				(name) => `${name}=${options.sessionEnv?.[name] ?? declared[name] ?? ""}\n`,
			);
			yield* fs.writeFileString(`${dir}/env`, values.join(""));
			yield* fs.writeFileString(`${dir}/done`, "");
		}

		let decision: Decision | undefined;
		const recorded: HookModule<E> = {
			...module,
			handler: (input: never) => {
				const value: unknown = (module.handler as (input: unknown) => unknown)(input);
				const keep = (d: Decision) => {
					decision = d;
					return d;
				};
				if (Result.isResult(value)) return Result.map(value as Result.Result<Decision, unknown>, keep) as never;
				if (Effect.isEffect(value)) return Effect.map(value as Effect.Effect<Decision>, keep) as never;
				return keep(value as Decision) as never;
			},
		};

		const input = { session_id: sessionId, cwd: project, hook_event_name: module.event, ...options.input };
		const result = yield* runHook(recorded, {
			argv: [],
			env: {
				PATH: process.env.PATH,
				HOME: `${root}/home`,
				XDG_STATE_HOME: state,
				PLUGINFINITY_HOST: host,
				PLUGINFINITY_PLUGIN: plugin,
				PLUGINFINITY_EVENT: module.event,
				PLUGINFINITY_ROOT: pluginRoot,
				...options.env,
			},
			stdin: Effect.succeed(JSON.stringify(input)),
			cwd: project,
			script: "hook.mjs",
		});
		const read = (file: string) =>
			fs.readFileString(`${state}/pluginfinity/${plugin}/${file}`).pipe(Effect.orElseSucceed(() => ""));
		return { ...result, decision, errorLog: yield* read("error.log"), debugLog: yield* read("debug.log") };
	}).pipe(Effect.provide(NodeServices.layer), Effect.orDie);
