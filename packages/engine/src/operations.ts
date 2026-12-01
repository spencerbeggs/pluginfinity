import { Run } from "@effected/commands";
import type { Target } from "@pluginfinity/core";
import { HOOK_ENTRY_FIELDS } from "@pluginfinity/core";
import type { KnownTargetId, PluginfinityConfig } from "@pluginfinity/targets";
import { KNOWN_TARGET_IDS, TARGETS } from "@pluginfinity/targets";
import type { PlatformError } from "effect";
import { Effect, FileSystem, Path, Schema } from "effect";
import type { ChildProcessSpawner } from "effect/process";
import { ChildProcess } from "effect/process";
import type { SourceAgent } from "./agents.js";
import { readAgents, renderAgent } from "./agents.js";
import type { AgentBudget, BuildCounts, SkillBudget } from "./budget.js";
import { budgetNotes, buildCounts, wordCount } from "./budget.js";
import { isJunk } from "./component.js";
import type { EmitPlan, EmittedFile } from "./emit.js";
import { applyEmit, planEmit } from "./emit.js";
import { envNotes, envRunnerEntry, envWaitNotes, withEnvRunner } from "./env.js";
import type { ConfigError, ModuleHookInvalid } from "./errors.js";
import {
	BuildStale,
	ComponentInvalid,
	ComponentsInvalid,
	ConfigInvalid,
	ConfigIssue,
	HookEventUnsupported,
	HookScriptInvalid,
	HostRejected,
	PackageVersionMissing,
	PathConflict,
	ShippedFileInvalid,
	TargetDrift,
} from "./errors.js";
import { HOOK_LIB_DIR, hookLibFiles } from "./hook-lib.js";
import { ignoredOutput } from "./hook-output.js";
import type { TargetHookEvent } from "./hooks.js";
import {
	hookBinaries,
	hookCommandFiles,
	hookModules,
	hookProblems,
	hookScripts,
	isRegexMatcher,
	renderHooks,
	sessionStartMatcher,
	targetHooks,
	widensSessionStart,
} from "./hooks.js";
import { LIB_DIR, libFiles } from "./lib-files.js";
import { LIB_VERSION } from "./lib-version.generated.js";
import { brokenLinks } from "./links.js";
import type { LoadedConfig } from "./loader.js";
import { pluginName, renderManifest, serializeManifest } from "./manifest.js";
import type { ModuleBundle } from "./module-hooks.js";
import { bundleModuleHook, checkModuleEntry } from "./module-hooks.js";
import { renderMonitors, targetMonitors } from "./monitors.js";
import type { BuildNote } from "./notes.js";
import { CONFIG_NOTE_PATH, sortNotes } from "./notes.js";
import type { ConfigSelection, PreparedPlugin } from "./selection.js";
import { preparePlugins } from "./selection.js";
import { SERVER_LIB_DIR, serverLibFiles } from "./server-lib.js";
import { mcpServerNames, renderServers, serverFiles } from "./servers.js";
import type { SourceSkill } from "./skills.js";
import { readSkills, renderSkill } from "./skills.js";
import type { TokenContext } from "./tokens.js";
import { renderFacts, renderToolMap } from "./tool-map.js";

/**
 * The input to `build`.
 *
 * @public
 */
export interface BuildInput {
	readonly selection: ConfigSelection;
	readonly targets: ReadonlyArray<KnownTargetId>;
	/** Rebuild in memory and compare with `builds/` instead of writing. */
	readonly check: boolean;
}

/**
 * The input to `validate`.
 *
 * @public
 */
export interface ValidateInput {
	readonly selection: ConfigSelection;
	readonly targets: ReadonlyArray<KnownTargetId>;
	/** Skip the host CLIs and run only pluginfinity's own checks. */
	readonly skipHosts: boolean;
}

/**
 * One target's build of one plugin.
 *
 * @public
 */
export interface TargetBuild {
	/** The config file's absolute path. */
	readonly config: string;
	readonly target: KnownTargetId;
	/** The build directory: `<plugin root>/builds/<id>`. */
	readonly out: string;
	/** How the build directory differed before this run; empty after a write. */
	readonly plan: EmitPlan;
	/** What the target dropped, degraded or omitted, sorted by path (the config last), then kind, then name. */
	readonly notes: ReadonlyArray<BuildNote>;
	/** What the build spends on this target, over budget or under it. */
	readonly counts: BuildCounts;
}

/**
 * One target's validation of one plugin.
 *
 * @public
 */
export interface TargetValidation {
	readonly config: string;
	readonly target: KnownTargetId;
	readonly out: string;
	/** Whether the host CLI checked the build, or `--no-host` skipped it. */
	readonly host: "passed" | "skipped";
	/** The same notes `build` reports for the target. */
	readonly notes: ReadonlyArray<BuildNote>;
	/** The same counts `build` reports for the target. */
	readonly counts: BuildCounts;
}

const PackageVersion = Schema.fromJsonString(Schema.Struct({ version: Schema.String }));

/** The version every manifest copies: `version` in the `package.json` beside the config. */
const readVersion = (root: string): Effect.Effect<string, PackageVersionMissing, FileSystem.FileSystem | Path.Path> =>
	Effect.gen(function* () {
		const fs = yield* FileSystem.FileSystem;
		const path = yield* Path.Path;
		const file = path.join(root, "package.json");
		const text = yield* fs.readFileString(file).pipe(Effect.mapError(() => new PackageVersionMissing({ path: file })));
		const { version } = yield* Schema.decodeUnknownEffect(PackageVersion)(text).pipe(
			Effect.mapError(() => new PackageVersionMissing({ path: file })),
		);
		return version;
	});

interface PlannedTarget extends TargetBuild {
	readonly files: ReadonlyArray<EmittedFile>;
	/** The manifest's `name` and `version`, for the host checks. */
	readonly name: string;
	readonly version: string;
}

const targetOf = (id: KnownTargetId) => {
	const entry = TARGETS.find((candidate) => candidate.id === id);
	if (entry === undefined) throw new Error(`no registry entry for target "${id}"`);
	return entry.target;
};

/**
 * Every failure planning a plugin's builds can produce.
 *
 * @public
 */
export type PlanError =
	| PackageVersionMissing
	| ConfigInvalid
	| HookEventUnsupported
	| HookScriptInvalid
	| ModuleHookInvalid
	| ShippedFileInvalid
	| PathConflict
	| ComponentsInvalid
	| PlatformError.PlatformError;

/** Every file under `dir`, as `/`-separated paths relative to `root`; none when `dir` is absent. */
const sourceFiles = (
	root: string,
	dir: string,
): Effect.Effect<ReadonlyArray<string>, PlatformError.PlatformError, FileSystem.FileSystem | Path.Path> =>
	Effect.gen(function* () {
		const fs = yield* FileSystem.FileSystem;
		const path = yield* Path.Path;
		const absolute = path.join(root, dir);
		if (!(yield* fs.exists(absolute))) return [];
		const files: Array<string> = [];
		for (const entry of yield* fs.readDirectory(absolute, { recursive: true })) {
			if (isJunk(path.basename(entry))) continue;
			if ((yield* fs.stat(path.join(absolute, entry))).type === "File") {
				files.push(`${dir}/${entry.split(path.sep).join("/")}`);
			}
		}
		return files.sort();
	});

/** A source file copied verbatim: its bytes and its own mode. */
const copyFile = (
	root: string,
	file: string,
): Effect.Effect<EmittedFile, PlatformError.PlatformError, FileSystem.FileSystem | Path.Path> =>
	Effect.gen(function* () {
		const fs = yield* FileSystem.FileSystem;
		const path = yield* Path.Path;
		const absolute = path.join(root, file);
		const info = yield* fs.stat(absolute);
		return { path: file, content: yield* fs.readFile(absolute), mode: info.mode & 0o777 };
	});

/** Fail with `HookScriptInvalid` unless `script` exists, and is executable under `exec`. */
const checkScript = (
	config: LoadedConfig,
	script: string,
	invoke: "bash" | "exec",
	component: "hooks" | "monitors" | "env" = "hooks",
): Effect.Effect<void, HookScriptInvalid, FileSystem.FileSystem | Path.Path> =>
	Effect.gen(function* () {
		const fs = yield* FileSystem.FileSystem;
		const path = yield* Path.Path;
		// Claude runs an exec-invoked script as `env K=V... <path>`, and env reads a `=` in the path as an assignment.
		// A monitor runs as a shell string, where "=" in the path is harmless.
		if (invoke === "exec" && component === "hooks" && script.includes("=")) {
			return yield* Effect.fail(
				new HookScriptInvalid({ path: config.path, script, problem: "equals-in-path", component }),
			);
		}
		const info = yield* fs.stat(path.join(config.root, script)).pipe(Effect.option);
		if (info._tag === "None" || info.value.type !== "File") {
			return yield* Effect.fail(new HookScriptInvalid({ path: config.path, script, problem: "missing", component }));
		}
		if (invoke === "exec" && (info.value.mode & 0o111) === 0) {
			return yield* Effect.fail(
				new HookScriptInvalid({ path: config.path, script, problem: "not-executable", component }),
			);
		}
	});

/**
 * The platform files of a hook `binary`: every `<binary>-<os>-<arch>` beside
 * the prefix. Fails with `HookScriptInvalid` when there is none, or when one
 * lacks the executable bit, since a binary is always executed.
 */
const binaryFiles = (
	config: LoadedConfig,
	binary: string,
): Effect.Effect<
	ReadonlyArray<string>,
	HookScriptInvalid | PlatformError.PlatformError,
	FileSystem.FileSystem | Path.Path
> =>
	Effect.gen(function* () {
		const fs = yield* FileSystem.FileSystem;
		const path = yield* Path.Path;
		const slash = binary.lastIndexOf("/");
		const dir = slash === -1 ? "" : binary.slice(0, slash);
		const prefix = `${binary.slice(slash + 1)}-`;
		const absolute = path.join(config.root, dir);
		const names = (yield* fs.exists(absolute)) ? yield* fs.readDirectory(absolute) : [];
		const files: Array<string> = [];
		// What follows the prefix is exactly `<os>-<arch>`, so `guard` never claims `guard-helper-Linux-x86_64`.
		const platform = (name: string) => name.startsWith(prefix) && /^\w+-\w+(\.exe)?$/.test(name.slice(prefix.length));
		for (const name of names.filter(platform).sort()) {
			const info = yield* fs.stat(path.join(absolute, name));
			if (info.type !== "File") continue;
			const file = dir === "" ? name : `${dir}/${name}`;
			if ((info.mode & 0o111) === 0) {
				return yield* Effect.fail(
					new HookScriptInvalid({
						path: config.path,
						script: file,
						problem: "binary-not-executable",
						component: "hooks",
					}),
				);
			}
			files.push(file);
		}
		if (files.length === 0) {
			return yield* Effect.fail(
				new HookScriptInvalid({
					path: config.path,
					script: `${binary}-<os>-<arch>`,
					problem: "missing",
					component: "hooks",
				}),
			);
		}
		return files;
	});

/** Whether `real` is `root` or under it; both are real paths. */
const isInside = (root: string, real: string): boolean => real === root || real.startsWith(`${root}/`);

/** Whether a plugin-relative path has no empty, `.` or `..` segment. */
const isNormal = (file: string): boolean =>
	file.split("/").every((segment) => segment !== "" && segment !== "." && segment !== "..");

/**
 * A plugin-relative path with its empty, `.` and `..` segments resolved, or
 * `undefined` when it climbs out of the plugin root.
 */
const canonical = (file: string): string | undefined => {
	const segments: Array<string> = [];
	for (const segment of file.split("/")) {
		if (segment === "" || segment === ".") continue;
		if (segment !== "..") segments.push(segment);
		else if (segments.pop() === undefined) return undefined;
	}
	return segments.join("/");
};

/**
 * The files one canonical, plugin-relative path ships: the file, or every
 * file under the directory. `spelled` is the path as written, which is what
 * is checked for existence, so a trailing `/` after a file fails as missing.
 * Every shipped file must resolve inside the plugin, through any symlink.
 */
const expandShipped = (
	config: LoadedConfig,
	file: string,
	spelled: string,
	referencedBy: string,
): Effect.Effect<
	ReadonlyArray<string>,
	ShippedFileInvalid | PlatformError.PlatformError,
	FileSystem.FileSystem | Path.Path
> =>
	Effect.gen(function* () {
		const fs = yield* FileSystem.FileSystem;
		const path = yield* Path.Path;
		const fail = (named: string, problem: ShippedFileInvalid["problem"]) =>
			Effect.fail(new ShippedFileInvalid({ path: config.path, file: named, referencedBy, problem }));
		const info = yield* fs.stat(path.join(config.root, spelled)).pipe(Effect.option);
		if (info._tag === "None" || (info.value.type !== "File" && info.value.type !== "Directory")) {
			return yield* fail(spelled, "missing");
		}
		const files = info.value.type === "Directory" ? yield* sourceFiles(config.root, file) : [file];
		const root = yield* fs.realPath(config.root);
		for (const listed of files) {
			// A symlink anywhere under a directory must not reach out of the plugin.
			if (!isInside(root, yield* fs.realPath(path.join(config.root, listed)))) {
				return yield* fail(listed, "outside-root");
			}
		}
		return files;
	});

/**
 * The files `entries` name, each canonical: each file, or every file under
 * each directory. Every one must exist and resolve inside the plugin.
 */
const listedFiles = (
	config: LoadedConfig,
	entries: ReadonlyArray<string>,
	referencedBy = "files",
): Effect.Effect<
	ReadonlyArray<string>,
	ShippedFileInvalid | PlatformError.PlatformError,
	FileSystem.FileSystem | Path.Path
> =>
	Effect.gen(function* () {
		const fail = (file: string, problem: ShippedFileInvalid["problem"]) =>
			Effect.fail(new ShippedFileInvalid({ path: config.path, file, referencedBy, problem }));
		const out: Array<string> = [];
		// The config schema admits only canonical entries; canonicalise anyway so the
		// reserved-path and collision checks never see a path spelled two ways.
		for (const entry of entries) {
			const file = canonical(entry);
			if (file === undefined) return yield* fail(entry, "outside-root");
			if (file === "") return yield* fail(entry, "not-normal");
			out.push(...(yield* expandShipped(config, file, file, referencedBy)));
		}
		return out;
	});

/**
 * The files a server reference ships, failing with `ShippedFileInvalid`
 * unless it is written without `.`, `..` or empty segments (a directory may
 * end in one `/`) and exists inside the plugin. A file ships alone and a
 * directory ships every file under it, like a `files` entry. A whole
 * `command` must be a file, and executable.
 */
const serverShipped = (
	config: LoadedConfig,
	spelled: string,
	referencedBy: string,
	command: boolean,
): Effect.Effect<
	ReadonlyArray<string>,
	ShippedFileInvalid | PlatformError.PlatformError,
	FileSystem.FileSystem | Path.Path
> =>
	Effect.gen(function* () {
		const fs = yield* FileSystem.FileSystem;
		const path = yield* Path.Path;
		const fail = (problem: ShippedFileInvalid["problem"]) =>
			Effect.fail(new ShippedFileInvalid({ path: config.path, file: spelled, referencedBy, problem }));
		// The host resolves the path as written, so a `..` through a directory the build
		// does not ship would fail at runtime; only the canonical spelling is accepted.
		const file = spelled.endsWith("/") ? spelled.slice(0, -1) : spelled;
		if (!isNormal(file)) return yield* fail("not-normal");
		if (command) {
			const info = yield* fs.stat(path.join(config.root, file)).pipe(Effect.option);
			if (info._tag === "Some" && info.value.type === "Directory") return yield* fail("directory");
		}
		const files = yield* expandShipped(config, file, spelled, referencedBy);
		if (command) {
			const info = yield* fs.stat(path.join(config.root, file));
			if ((info.mode & 0o111) === 0) return yield* fail("not-executable");
		}
		return files;
	});

/** The skills or agents a target builds: those whose `targets` do not switch it off. */
const builtFor = <T extends SourceSkill | SourceAgent>(items: ReadonlyArray<T>, id: KnownTargetId): ReadonlyArray<T> =>
	items.filter((item) => item.frontmatter.targets?.[id] !== false);

/**
 * What a target's skill and agent bodies may name: the skills and agents it
 * builds, every file of those skills, and the plugin's own MCP servers. Agent
 * ids and skill commands use the plugin's name on this target; own MCP tools
 * are named, and their run-time `{plugin}` filled, by its Claude name, which
 * Claude Code namespaces MCP tools with.
 */
const tokenContext = (
	target: Target,
	id: KnownTargetId,
	config: PluginfinityConfig,
	skills: ReadonlyArray<SourceSkill>,
	agents: ReadonlyArray<SourceAgent>,
): TokenContext => {
	const plugin = pluginName(config, id);
	const built = builtFor(skills, id);
	return {
		target,
		plugin,
		skills: new Set(built.map((skill) => skill.name)),
		agents: new Set(builtFor(agents, id).map((agent) => agent.name)),
		skillFiles: new Set(
			built.flatMap((skill) => [`${skill.name}/SKILL.md`, ...skill.files.map((file) => `${skill.name}/${file}`)]),
		),
		own: { plugin: pluginName(config, "claude"), servers: mcpServerNames(id, config) },
	};
};

/**
 * Render every requested target of one plugin and compare each with its build
 * directory.
 *
 * @remarks
 * Each target ships the source `hooks/` directory whole, so a script can
 * source its own helpers, except scripts only another target's hooks run; a
 * script outside `hooks/` ships to the targets that run it. A target with
 * hooks also gets the hook library under `hooks/lib/pluginfinity/`. That path
 * is always reserved, whether or not the target has hooks: no source file may
 * be at it or under it.
 *
 * Each target also ships the files its local MCP and LSP servers name after
 * `${PLUGIN_ROOT}/` (written without `.` or `..` segments, inside the plugin,
 * and an executable file when a whole `command`; a named directory ships every
 * file under it), and every file the `files` key lists, each once. A target
 * with a local server gets the server library under `lib/pluginfinity/`,
 * which is reserved the same way. A target that writes its servers inline
 * in its manifest also reserves the server file its host loads by default
 * (Claude Code's `.mcp.json` and `.lsp.json`), but only when this plugin
 * has servers of that kind inline.
 *
 * A target with monitors (Claude Code) writes them to `monitors/monitors.json`,
 * which no source file may occupy, and ships each monitor `script` and each
 * file a `command` names after `${PLUGIN_ROOT}/` (and the monitor library).
 * Those files ship only to targets that build monitors, even from under
 * `hooks/`; a target without monitors notes each as `monitor-omitted` and
 * ships none.
 */
const planPlugin = (
	prepared: PreparedPlugin,
): Effect.Effect<
	ReadonlyArray<PlannedTarget>,
	PlanError,
	FileSystem.FileSystem | Path.Path | ChildProcessSpawner.ChildProcessSpawner
> =>
	Effect.gen(function* () {
		const fs = yield* FileSystem.FileSystem;
		const path = yield* Path.Path;
		const config = prepared.config;
		const version = yield* readVersion(config.root);
		const invoke = config.config.scripts?.invoke ?? "bash";

		const hooks = prepared.targets.map((id) => {
			const target = targetOf(id);
			return { id, target, ...targetHooks(target, id, config.config) };
		});
		// A combination the host would ignore or never run is a config mistake, whichever target is built.
		const problems = [
			...Object.entries(config.config.hooks ?? {}).flatMap(([event, entries]) => hookProblems(event, entries ?? [])),
			...config.targets.flatMap((id) => {
				const setting = config.config[id];
				const own = typeof setting === "object" ? (setting.hooks ?? {}) : {};
				return Object.entries(own).flatMap(([event, entries]) => hookProblems(event, entries ?? [], `${id}.hooks`));
			}),
		];
		if (problems.length > 0) {
			return yield* Effect.fail(
				new ConfigInvalid({ path: config.path, issues: problems.map((problem) => ConfigIssue.make(problem)) }),
			);
		}
		for (const { id, unsupported, unsupportedHandlers } of hooks) {
			if (unsupported.length > 0 || unsupportedHandlers.length > 0) {
				return yield* Effect.fail(
					new HookEventUnsupported({
						path: config.path,
						target: id,
						events: unsupported.map((u) => u.event),
						handlers: unsupportedHandlers.map((u) => `${u.event} (${u.handler})`),
					}),
				);
			}
		}
		// The files each target's hooks run: script paths, and the paths command
		// entries name after ${PLUGIN_ROOT}. A command file is only checked for
		// existence, since the command says how it runs.
		// A binary entry stands for one file per platform, found and checked once per prefix,
		// for the targets this run builds.
		const platformFiles = new Map<string, ReadonlyArray<string>>();
		for (const { events } of hooks) {
			for (const binary of hookBinaries(events)) {
				if (!platformFiles.has(binary)) platformFiles.set(binary, yield* binaryFiles(config, binary));
			}
		}
		const filesOf = (events: ReadonlyArray<TargetHookEvent>) => [
			...hookScripts(events),
			...hookCommandFiles(events),
			...hookBinaries(events).flatMap((binary) => platformFiles.get(binary) ?? []),
		];
		// Over every enabled target, not just the selected ones, so what a target
		// ships never depends on which targets this run builds.
		const everyScript = new Set(
			config.targets.flatMap((id) => filesOf(targetHooks(targetOf(id), id, config.config).events)),
		);
		for (const { events } of hooks) {
			for (const script of hookScripts(events)) yield* checkScript(config, script, invoke);
			for (const file of hookCommandFiles(events)) yield* checkScript(config, file, "bash");
		}
		// A module entry is bundled once per build, whichever targets run it, and
		// checked against every entry that names it.
		const bundles = new Map<string, ModuleBundle>();
		for (const { events } of hooks) {
			for (const { event, entries } of events) {
				for (const entry of entries) {
					if (!("module" in entry)) continue;
					let bundle = bundles.get(entry.module);
					if (bundle === undefined) {
						bundle = yield* bundleModuleHook(config, entry.module);
						bundles.set(entry.module, bundle);
					}
					yield* checkModuleEntry(config, event, entry, bundle);
				}
			}
		}
		// A module's TypeScript sources are bundled, never shipped.
		const hasModules = config.targets.some(
			(id) => hookModules(targetHooks(targetOf(id), id, config.config).events).length > 0,
		);
		const isModuleSource = (file: string) => hasModules && /\.(?:[cm]?ts|tsx)$/.test(file);
		const { skills, failures: skillFailures } = yield* readSkills(config.root, KNOWN_TARGET_IDS);
		const { agents, failures: agentFailures } = yield* readAgents(config.root, KNOWN_TARGET_IDS);
		// The files each target's monitors run, rendered once. Like hook scripts, over every enabled
		// target for what ships, so a monitor script under hooks/ never rides the hooks directory
		// to a target without monitors.
		const monitorsOf = new Map(
			config.targets.map((id) => {
				const rendered = renderMonitors(targetOf(id), id, targetMonitors(id, config.config), invoke, {
					plugin: pluginName(config.config, id),
					skills: new Set(builtFor(skills, id).map((skill) => skill.name)),
				});
				return [id, { rendered, files: [...rendered.scripts, ...rendered.commandFiles] }] as const;
			}),
		);
		const monitorFilesOf = (id: KnownTargetId) => {
			const found = monitorsOf.get(id);
			if (found === undefined) throw new Error(`no monitors for target "${id}"`);
			return found;
		};
		const everyMonitorFile = new Set([...monitorsOf.values()].flatMap((one) => one.files));
		for (const id of prepared.targets) {
			const { rendered } = monitorFilesOf(id);
			for (const script of rendered.scripts) yield* checkScript(config, script, invoke, "monitors");
			for (const file of rendered.commandFiles) yield* checkScript(config, file, "bash", "monitors");
		}
		// The env runner runs `setup` under bash, so it only has to exist.
		const env = config.config.env;
		if (env?.setup !== undefined) yield* checkScript(config, env.setup, "bash", "env");
		const hooksDir = yield* sourceFiles(config.root, "hooks");
		const baseListed = yield* listedFiles(config, config.config.files ?? []);
		// Every component problem in the plugin, so one build reports them all.
		const failures: Array<ComponentInvalid> = [...skillFailures, ...agentFailures];
		// A problem that names no target recurs for every target; keep one.
		const keep = (error: ComponentInvalid) => {
			if (!failures.some((seen) => seen.message === error.message)) failures.push(error);
		};
		const collect = <A, R>(
			effect: Effect.Effect<A | undefined, ComponentInvalid | ComponentsInvalid | PlatformError.PlatformError, R>,
		) =>
			effect.pipe(
				Effect.catchTag("ComponentInvalid", (error) => Effect.sync(() => keep(error))),
				Effect.catchTag("ComponentsInvalid", (error) => Effect.sync(() => error.components.forEach(keep))),
			);

		const planned: Array<PlannedTarget> = [];
		for (const { id, target, events, omitted } of hooks) {
			const notes: Array<BuildNote> = omitted.map((event) => ({
				target: id,
				path: CONFIG_NOTE_PATH,
				kind: "hook-omitted",
				name: event,
			}));
			for (const { event, entries } of events) {
				if (target.hooks.matcherIgnored.includes(event) && entries.some((entry) => entry.matcher !== undefined)) {
					notes.push({ target: id, path: CONFIG_NOTE_PATH, kind: "hook-matcher-runtime", name: event });
				}
				// A field the host's hooks format has no place for is left out, and said so.
				for (const entry of entries) {
					for (const field of HOOK_ENTRY_FIELDS) {
						if (
							(entry as Readonly<Record<string, unknown>>)[field] !== undefined &&
							!target.hooks.entryFields.includes(field)
						) {
							notes.push({ target: id, path: CONFIG_NOTE_PATH, kind: "hook-field-dropped", name: `${event} ${field}` });
						}
					}
				}
				// The native hook library applies an exact list always, and a regular expression only when
				// the hooks were built with regex support, which a prebuilt binary cannot tell the build.
				if (target.hooks.matcherIgnored.includes(event)) {
					for (const entry of entries) {
						if ("binary" in entry && entry.matcher !== undefined && isRegexMatcher(entry.matcher)) {
							notes.push({
								target: id,
								path: CONFIG_NOTE_PATH,
								kind: "hook-matcher-native-regex",
								name: `${event} ${entry.matcher}`,
							});
						}
					}
				}
				if (widensSessionStart(target.hooks.matcherIgnored, event)) {
					for (const entry of entries) {
						if (entry.matcher === undefined) continue;
						const spelled = sessionStartMatcher(entry.matcher);
						if (spelled.widened) {
							notes.push({
								target: id,
								path: CONFIG_NOTE_PATH,
								kind: "hook-matcher-widened",
								name: `${event} ${entry.matcher} -> ${spelled.matcher}`,
							});
						} else if (spelled.unwidened) {
							notes.push({
								target: id,
								path: CONFIG_NOTE_PATH,
								kind: "hook-matcher-regex",
								name: `${event} ${entry.matcher}`,
							});
						}
					}
				}
			}
			// The scripts were checked above, so a read that still fails is skipped: this note is best effort.
			const sources = new Map<string, string>();
			for (const script of hookScripts(events)) {
				const text = yield* fs.readFileString(path.join(config.root, script)).pipe(Effect.option);
				if (text._tag === "Some") sources.set(script, text.value);
			}
			notes.push(...ignoredOutput(id, target, events, (script) => sources.get(script)));
			const own = new Set(filesOf(events));
			const monitored = monitorFilesOf(id);
			notes.push(...monitored.rendered.notes);
			if (monitored.rendered.issues.length > 0) {
				const issue = new ComponentInvalid({ path: config.path, target: id, issues: monitored.rendered.issues });
				if (!failures.some((seen) => seen.message === issue.message)) failures.push(issue);
			}
			const monitorOwn = new Set(monitored.files);
			const servers = serverFiles(target, id, config.config);
			const serverFilesShipped: Array<string> = [];
			for (const file of servers.commands) {
				serverFilesShipped.push(
					...(yield* serverShipped(config, file, servers.owners.get(file) ?? "mcpServers", true)),
				);
			}
			for (const file of servers.others) {
				serverFilesShipped.push(
					...(yield* serverShipped(config, file, servers.owners.get(file) ?? "mcpServers", false)),
				);
			}
			const setting = config.config[id];
			const targetListed = yield* listedFiles(
				config,
				typeof setting === "object" ? (setting.files ?? []) : [],
				`${id}.files`,
			);
			const shipped = [
				...new Set([
					...hooksDir.filter(
						(file) =>
							!isModuleSource(file) &&
							(own.has(file) || monitorOwn.has(file) || !(everyScript.has(file) || everyMonitorFile.has(file))),
					),
					...[...own, ...monitorOwn].filter((script) => !script.startsWith("hooks/")),
					...(env?.setup === undefined ? [] : [env.setup]),
					...serverFilesShipped,
					...baseListed,
					...targetListed,
				]),
			];
			const copied: Array<EmittedFile> = [];
			for (const file of shipped) copied.push(yield* copyFile(config.root, file));

			// Servers first: a target may place them inline in its manifest.
			const rendered = renderServers(target, id, config.config, pluginName(config.config, id), SERVER_LIB_DIR);
			if (rendered.issues.length > 0) {
				const issue = new ComponentInvalid({ path: config.path, target: id, issues: rendered.issues });
				if (!failures.some((seen) => seen.message === issue.message)) failures.push(issue);
			}
			const manifest = renderManifest(target, id, config.config, version, rendered.manifest);
			const generated: Array<EmittedFile> = [{ path: target.manifest.path, content: serializeManifest(manifest) }];
			// A config that declares env gets the env runner first among the SessionStart entries;
			// the hook library ships only with the plugin's own hooks.
			const hooksFile = renderHooks(
				target,
				env === undefined ? events : withEnvRunner(target, events, envRunnerEntry(LIB_DIR)),
				invoke,
				{
					host: id,
					plugin: pluginName(config.config, id),
					description: config.config.description,
					servers: mcpServerNames(id, config.config),
				},
			);
			if (hooksFile !== undefined) generated.push({ path: target.hooks.path, content: hooksFile });
			if (events.length > 0) {
				generated.push(
					...hookLibFiles(
						id,
						String(manifest.name),
						LIB_VERSION,
						renderToolMap(target, pluginName(config.config, "claude"), [...mcpServerNames(id, config.config)], {
							skills: builtFor(skills, id).map((skill) => skill.name),
							agents: builtFor(agents, id).map((agent) => agent.name),
							monitors: Object.keys(targetMonitors(id, config.config)),
						}),
					),
				);
			}
			// A native hook cannot source the generated shell files, so it gets the same facts as JSON.
			for (const module of hookModules(events)) {
				const bundle = bundles.get(module);
				if (bundle === undefined) continue;
				generated.push(
					{ path: bundle.path, content: bundle.code },
					{ path: `${bundle.path}.map`, content: bundle.map },
				);
			}
			if (hookBinaries(events).length > 0 || hookModules(events).length > 0) {
				generated.push({
					path: `${LIB_DIR}/facts.json`,
					content: renderFacts(
						target,
						id,
						{ host: pluginName(config.config, id), claude: pluginName(config.config, "claude") },
						[...mcpServerNames(id, config.config)],
						{
							skills: builtFor(skills, id).map((skill) => skill.name),
							agents: builtFor(agents, id).map((agent) => agent.name),
							monitors: Object.keys(targetMonitors(id, config.config)),
						},
						env?.vars ?? {},
					),
				});
			}
			if (monitored.rendered.file !== undefined) generated.push(monitored.rendered.file);
			generated.push(
				...libFiles(id, String(manifest.name), LIB_VERSION, {
					monitors: monitored.rendered.file !== undefined,
					...(env === undefined ? {} : { env }),
				}),
			);
			generated.push(...rendered.files);
			notes.push(...rendered.notes);
			if (env !== undefined) notes.push(...envNotes(target, id), ...envWaitNotes(id, events));
			if (rendered.stdio) generated.push(...serverLibFiles());
			const tokens = tokenContext(target, id, config.config, skills, agents);
			const skillBudgets: Array<SkillBudget> = [];
			const agentBudgets: Array<AgentBudget> = [];
			// Each built markdown file of a skill or an agent, with the source path a note about it names.
			const pages: Array<{ readonly built: string; readonly source: string }> = [];
			for (const skill of skills) {
				const skillRender = yield* collect(renderSkill(target, id, skill, KNOWN_TARGET_IDS, tokens));
				if (skillRender === undefined) continue;
				generated.push(...skillRender.files);
				const prefix = `${target.skills.dir}/${skill.name}/`;
				for (const file of skillRender.files) {
					if (file.path.endsWith(".md")) {
						pages.push({ built: file.path, source: `skills/${skill.name}/${file.path.slice(prefix.length)}` });
					}
				}
				notes.push(...skillRender.notes);
				skillBudgets.push(skillRender.budget);
			}
			for (const agent of agents) {
				const agentRender = yield* collect(renderAgent(target, id, agent, KNOWN_TARGET_IDS, tokens));
				if (agentRender === undefined) continue;
				generated.push(agentRender.file);
				pages.push({ built: agentRender.file.path, source: `agents/${agent.name}.md` });
				notes.push(...agentRender.notes);
				agentBudgets.push(agentRender.budget);
			}
			notes.push(...budgetNotes(id, skillBudgets, agentBudgets));

			// The libraries' directories belong to pluginfinity; a source file there would shadow or join them.
			// A server file the host loads by default is reserved when the target writes those servers inline,
			// since the host would load a shipped one beside them.
			const reservedFiles = new Set(
				[target.mcp.placement, target.lsp.placement].flatMap((placement) =>
					placement._tag === "manifest" && placement.key in rendered.manifest ? [placement.reserves] : [],
				),
			);
			// A `monitors` field makes pluginfinity write the monitors file; a source file at that path would
			// be silently ignored when unshipped and collide when shipped, so either way the source file is rejected.
			const monitorsFile = monitored.rendered.file?.path;
			if (monitorsFile !== undefined && (yield* fs.exists(path.join(config.root, monitorsFile)))) {
				return yield* Effect.fail(
					new PathConflict({
						path: config.path,
						target: id,
						file: monitorsFile,
						conflict: "reserved-monitors-file",
					}),
				);
			}
			const reserved = copied.find(
				(file) =>
					reservedFiles.has(file.path) ||
					[HOOK_LIB_DIR, LIB_DIR].some((dir) => file.path === dir || file.path.startsWith(`${dir}/`)),
			);
			if (reserved !== undefined) {
				return yield* Effect.fail(
					new PathConflict({
						path: config.path,
						target: id,
						file: reserved.path,
						conflict: reservedFiles.has(reserved.path) ? "reserved-server-file" : "reserved-dir",
					}),
				);
			}

			const copiedPaths = new Set(copied.map((file) => file.path));
			const conflict = generated.find((file) => copiedPaths.has(file.path));
			if (conflict !== undefined) {
				return yield* Effect.fail(
					new PathConflict({ path: config.path, target: id, file: conflict.path, conflict: "generated" }),
				);
			}

			const files = [...generated, ...copied];
			const built = new Map(files.map((file) => [file.path, file.content]));
			const textOf = (file: string): string | null | undefined => {
				const content = built.get(file);
				if (content === undefined || typeof content === "string") return content;
				return file.toLowerCase().endsWith(".md") ? new TextDecoder().decode(content) : null;
			};
			const isDirectory = (dir: string): boolean => files.some((file) => file.path.startsWith(`${dir}/`));
			const bodyRoot = typeof target.pluginRoot.body === "string" ? target.pluginRoot.body : undefined;
			for (const page of pages) {
				const text = textOf(page.built);
				if (typeof text !== "string") continue;
				for (const link of brokenLinks(page.built, text, textOf, isDirectory, bodyRoot)) {
					notes.push({
						target: id,
						path: page.source,
						kind: "link-broken",
						name: `${link.destination} (no such ${link.missing})`,
					});
				}
			}
			const pageWords = new Map<string, number>();
			for (const agent of agentBudgets) {
				for (const page of agent.pages) {
					const text = textOf(`${target.skills.dir}/${page}`);
					if (typeof text === "string") pageWords.set(page, wordCount(text));
				}
			}
			const out = path.join(config.root, "builds", id);
			const plan = yield* planEmit(out, files);
			planned.push({
				config: config.path,
				target: id,
				out,
				plan,
				notes: sortNotes(notes),
				counts: buildCounts(skillBudgets, agentBudgets, pageWords),
				files,
				name: String(manifest.name),
				version,
			});
		}
		if (failures.length > 0) {
			return yield* Effect.fail(new ComponentsInvalid({ path: config.path, components: failures }));
		}
		return planned;
	});

/** Fail with `BuildStale` when any target's build directory differs. */
const requireClean = (config: string, planned: ReadonlyArray<PlannedTarget>): Effect.Effect<void, BuildStale> => {
	const drift = planned
		.filter((target) => !target.plan.clean)
		.map(({ target, plan }) =>
			TargetDrift.make({ target, added: plan.added, changed: plan.changed, removed: plan.removed }),
		);
	return drift.length === 0 ? Effect.void : Effect.fail(new BuildStale({ path: config, targets: drift }));
};

/**
 * Regenerate `builds/<id>/` for every selected plugin and target, writing
 * only what differs. With `check`, write nothing and fail with
 * `BuildStale` when anything differs.
 *
 * @public
 */
export const build = (
	input: BuildInput,
): Effect.Effect<
	ReadonlyArray<TargetBuild>,
	ConfigError | PlanError | BuildStale,
	FileSystem.FileSystem | Path.Path | ChildProcessSpawner.ChildProcessSpawner
> =>
	Effect.gen(function* () {
		const builds: Array<TargetBuild> = [];
		for (const prepared of yield* preparePlugins(input)) {
			const planned = yield* planPlugin(prepared);
			if (input.check) yield* requireClean(prepared.config.path, planned);
			else for (const target of planned) yield* applyEmit(target.out, target.files, target.plan);
			for (const { config, target, out, plan, notes, counts } of planned) {
				builds.push({ config, target, out, plan, notes, counts });
			}
		}
		return builds;
	});

const CopilotPluginList = Schema.fromJsonString(
	Schema.Array(
		Schema.Struct({ name: Schema.String, version: Schema.optionalKey(Schema.String), source: Schema.String }),
	),
);

const commandLine = (command: string, args: ReadonlyArray<string>): string => [command, ...args].join(" ");

/** Run a host CLI, turning a spawn failure into `HostRejected`. */
const runHost = (target: PlannedTarget, command: string, args: ReadonlyArray<string>) =>
	Run.collect(ChildProcess.make(command, [...args])).pipe(
		Effect.mapError(
			(error) =>
				new HostRejected({
					path: target.out,
					target: target.target,
					command: commandLine(command, args),
					output: error.message,
				}),
		),
	);

// Each host's own check of a build directory. Claude Code validates the
// directory; Copilot has no validate command, so the check is that it loads
// the directory under the manifest's name and version.
const HOST_CHECKS: Record<
	KnownTargetId,
	(target: PlannedTarget) => Effect.Effect<void, HostRejected, ChildProcessSpawner.ChildProcessSpawner>
> = {
	claude: (target) =>
		Effect.gen(function* () {
			const args = ["plugin", "validate", target.out];
			const output = yield* runHost(target, "claude", args);
			if (output.exitCode !== 0) {
				return yield* Effect.fail(
					new HostRejected({
						path: target.out,
						target: target.target,
						command: commandLine("claude", args),
						output: `${output.stdout}\n${output.stderr}`.trim(),
					}),
				);
			}
		}),
	copilot: (target) =>
		Effect.gen(function* () {
			const args = ["--plugin-dir", target.out, "plugin", "list", "--json"];
			const command = commandLine("copilot", args);
			const reject = (output: string) =>
				Effect.fail(new HostRejected({ path: target.out, target: target.target, command, output }));
			const output = yield* runHost(target, "copilot", args);
			if (output.exitCode !== 0) return yield* reject(`${output.stdout}\n${output.stderr}`.trim());
			const plugins = yield* Schema.decodeUnknownEffect(CopilotPluginList)(output.stdout).pipe(
				Effect.catch(() => reject(`could not read the plugin list: ${output.stdout.trim()}`)),
			);
			const loaded = plugins.find((plugin) => plugin.source === "external" && plugin.name === target.name);
			if (loaded === undefined) return yield* reject(`copilot did not load a plugin named "${target.name}"`);
			if (loaded.version !== target.version) {
				return yield* reject(`copilot loaded version ${loaded.version ?? "(none)"}, expected ${target.version}`);
			}
		}),
};

/**
 * Validate every selected plugin and target: the build directory must match a
 * fresh build, then each host's CLI must accept it unless `skipHosts`.
 *
 * @public
 */
export const validate = (
	input: ValidateInput,
): Effect.Effect<
	ReadonlyArray<TargetValidation>,
	ConfigError | PlanError | BuildStale | HostRejected,
	FileSystem.FileSystem | Path.Path | ChildProcessSpawner.ChildProcessSpawner
> =>
	Effect.gen(function* () {
		const validations: Array<TargetValidation> = [];
		for (const prepared of yield* preparePlugins(input)) {
			const planned = yield* planPlugin(prepared);
			yield* requireClean(prepared.config.path, planned);
			for (const target of planned) {
				if (!input.skipHosts) yield* HOST_CHECKS[target.target](target);
				validations.push({
					config: target.config,
					target: target.target,
					out: target.out,
					host: input.skipHosts ? "skipped" : "passed",
					notes: target.notes,
					counts: target.counts,
				});
			}
		}
		return validations;
	});
