import { Context, Effect, FileSystem, Option, Path } from "effect";
import type { DecisionTag, HookHost } from "../contract/decisions.js";
import { supports as hostSupports } from "../contract/decisions.js";
import type { ComponentKind, Facts } from "../contract/facts.js";
import { decodeFacts, factsHas, factsToolName, factsToolPrefix } from "../contract/facts.js";
import type { EnvHost, SessionEnv } from "./env.js";
import { gitRoot, resolveSessionEnv, setSessionEnv } from "./env.js";
import { logLine, stateDir } from "./log.js";

/**
 * What a hook knows about the call it answers, and the helpers the bash and
 * Zig libraries give a hook, over the same files and variables.
 *
 * @public
 */
export interface HookContextShape {
	/** The Claude event name. */
	readonly event: string;
	readonly host: HookHost;
	/** The plugin's name on this host. */
	readonly plugin: string;
	/** The built plugin's root, from `PLUGINFINITY_ROOT`. */
	readonly pluginRoot: string | undefined;
	/** The input's `cwd` walked up to `.git`, else the host's project, else the working directory. */
	readonly projectDir: Effect.Effect<string>;
	/** The session's project: `CLAUDE_PROJECT_DIR` on Claude when set, else `projectDir`. */
	readonly sessionDir: Effect.Effect<string>;
	/** The host's run-time name for a Claude Code tool, or none when the host has none. */
	readonly toolName: (name: string) => Option.Option<string>;
	/** The run-time prefix of one of the plugin's own MCP servers. */
	readonly toolPrefix: (server: string) => Option.Option<string>;
	/** Whether this host's build ships a component. */
	readonly has: (kind: ComponentKind, name: string) => boolean;
	/** Whether the host honours a decision on this event. */
	readonly supports: (tag: DecisionTag) => boolean;
	/** The declared session variables, resolved. Empty when the build declares none. */
	readonly env: Effect.Effect<ReadonlyMap<string, string>>;
	/** Set a declared session variable (producer events only); a refusal is logged and never fails. */
	readonly envSet: (name: string, value: string) => Effect.Effect<void>;
	/** Append a line to the plugin's `error.log`. */
	readonly log: (message: string) => Effect.Effect<void>;
	/** Append a line to `debug.log` when `PLUGINFINITY_DEBUG=1`. */
	readonly debug: (message: string) => Effect.Effect<void>;
	/** From here on, a failure denies or blocks instead of failing open. */
	readonly failClosed: Effect.Effect<void>;
	/** Whether the entry or the hook asked to fail closed. */
	readonly failsClosed: Effect.Effect<boolean>;
}

/**
 * What `HookContext.make` is built from.
 *
 * @public
 */
export interface HookContextOptions {
	readonly host: HookHost;
	readonly event: string;
	/** The input in Claude Code's shape. */
	readonly input: Record<string, unknown>;
	readonly env: Readonly<Record<string, string | undefined>>;
	/** The process's working directory. */
	readonly cwd: string;
	/** The hook file's name, as log lines show it. */
	readonly script: string;
	/** The built plugin's root; defaults to `PLUGINFINITY_ROOT`. */
	readonly pluginRoot?: string;
	readonly now?: () => Date;
}

const make = (options: HookContextOptions) =>
	Effect.gen(function* () {
		const fs = yield* FileSystem.FileSystem;
		const path = yield* Path.Path;
		const services = <A>(effect: Effect.Effect<A, never, FileSystem.FileSystem | Path.Path>) =>
			effect.pipe(Effect.provideService(FileSystem.FileSystem, fs), Effect.provideService(Path.Path, path));
		const { host, event, input, env } = options;
		const now = options.now ?? (() => new Date());
		const pluginRoot = options.pluginRoot ?? env.PLUGINFINITY_ROOT;
		const plugin = env.PLUGINFINITY_PLUGIN ?? "unknown";
		const state = stateDir(env, plugin);
		const debugOn = env.PLUGINFINITY_DEBUG === "1";

		const write = (file: string, message: string): Effect.Effect<void> =>
			state === undefined
				? Effect.void
				: fs
						.makeDirectory(state, { recursive: true })
						.pipe(
							Effect.andThen(
								fs.writeFileString(`${state}/${file}`, logLine(now(), host, options.script, message), { flag: "a" }),
							),
							Effect.ignore,
						);
		const log = (message: string) => write("error.log", message);
		const debug = (message: string) => (debugOn ? write("debug.log", message) : Effect.void);

		const facts: Facts | undefined =
			pluginRoot === undefined
				? undefined
				: yield* fs.readFileString(`${pluginRoot}/lib/pluginfinity/facts.json`).pipe(
						Effect.map(decodeFacts),
						Effect.tap((decoded) =>
							decoded === undefined ? log(`facts at ${pluginRoot} are not readable`) : Effect.void,
						),
						Effect.catch(() =>
							debug(`no facts at ${pluginRoot}/lib/pluginfinity/facts.json`).pipe(Effect.as(undefined)),
						),
					);

		const cwd = typeof input.cwd === "string" ? input.cwd : "";
		const projectDir: Effect.Effect<string> = services(
			Effect.gen(function* () {
				if (path.isAbsolute(cwd)) return (yield* gitRoot(cwd)) ?? cwd;
				if (host === "claude") {
					const fromHost = env.CLAUDE_PROJECT_DIR ?? "";
					if (fromHost !== "") return fromHost;
					const root = yield* gitRoot(options.cwd);
					if (root !== undefined) return root;
				}
				return options.cwd;
			}),
		);
		const sessionDir =
			host === "claude" && (env.CLAUDE_PROJECT_DIR ?? "") !== ""
				? Effect.succeed(env.CLAUDE_PROJECT_DIR ?? "")
				: projectDir;

		const envHost: EnvHost = {
			host,
			event,
			input,
			env,
			declared: facts?.env?.vars ?? {},
			stateDir: state,
			// Copilot runs hooks from the plugin root, which is no project, so there it
			// takes an absolute cwd in the input or nothing.
			project: Effect.gen(function* () {
				if (host === "copilot" && !path.isAbsolute(cwd)) return undefined;
				const dir = yield* projectDir;
				const physical = yield* fs.realPath(dir).pipe(Effect.orElseSucceed(() => dir));
				return (yield* gitRoot(physical)) ?? physical;
			}),
			log,
			debug,
		};
		const resolved: Effect.Effect<SessionEnv | undefined> = yield* Effect.cached(services(resolveSessionEnv(envHost)));

		let failClosed = env.PLUGINFINITY_FAIL_CLOSED === "1";

		return {
			event,
			host,
			plugin,
			pluginRoot,
			projectDir,
			sessionDir,
			toolName: (name) => (facts === undefined ? Option.some(name) : factsToolName(facts, name)),
			toolPrefix: (server) => (facts === undefined ? Option.none() : factsToolPrefix(facts, server)),
			has: (kind, name) => facts !== undefined && factsHas(facts, kind, name),
			supports: (tag) => hostSupports(host, tag, event),
			env: Effect.map(resolved, (session) => session?.values ?? new Map()),
			envSet: (name, value) =>
				Effect.flatMap(resolved, (session) => services(setSessionEnv(envHost, session, name, value))),
			log,
			debug,
			failClosed: Effect.sync(() => {
				failClosed = true;
			}),
			failsClosed: Effect.sync(() => failClosed),
		} satisfies HookContextShape;
	});

/**
 * The hook context service a module hook's handler reads. The runner provides
 * it; `HookContext.make` builds one from the process's facts.
 *
 * @public
 */
export class HookContext extends Context.Service<HookContext, HookContextShape>()("@pluginfinity/hooks/HookContext") {
	// Typed here so the declarations name no module-local; `make` stays a local because its body is long.
	/** Build a hook context from the process's facts, environment and input. */
	static readonly make: (
		options: HookContextOptions,
	) => Effect.Effect<HookContextShape, never, FileSystem.FileSystem | Path.Path> = make;
}
