import { fileURLToPath } from "node:url";
import { Run } from "@effected/commands";
import type { HookEntry } from "@pluginfinity/core";
import { matcherApplies } from "@pluginfinity/core/contract";
import { Config, Effect, FileSystem, Option, Path, Schema } from "effect";
import type { ChildProcessSpawner } from "effect/process";
import { ChildProcess } from "effect/process";
import { hasNonWhitespace } from "effect/String";
import { rolldown } from "rolldown";
import { ModuleHookInvalid } from "./errors.js";
import { bundledPath } from "./hooks.js";

/**
 * The size a module hook's bundle may reach when its entry sets no `maxBytes`: twice the
 * measured dogfood guard (288 KB, with `@effected/shell` and the whole runtime), rounded up to 256 KiB.
 *
 * @public
 */
export const MODULE_MAX_BYTES = 768 * 1024;

/** The flag a bundle answers its event and tools to (the runner's `DESCRIBE_FLAG`). */
const DESCRIBE_FLAG = "--pluginfinity-describe";

/**
 * A bundled module hook: the code, and what the bundle says
 * about itself when run with `--pluginfinity-describe`.
 *
 * @public
 */
export interface ModuleBundle {
	/** The bundle's plugin-relative path. */
	readonly path: string;
	readonly code: string;
	readonly event: string;
	readonly tools: ReadonlyArray<string> | undefined;
}

const Description = Schema.Struct({
	event: Schema.String,
	tools: Schema.optionalKey(Schema.Array(Schema.String)),
	version: Schema.String,
});

const ENTRY_NAME = "__pluginfinity_module_entry__.mjs";

// Walk up from `dir` the way the bundler resolves a bare import, through each
// node_modules directory and nothing else: CommonJS resolution would also read
// NODE_PATH, which pnpm's bin shims point at the store's hoisted packages, and
// find a copy the plugin never declared.
const hooksVersion = (dir: string): Effect.Effect<Option.Option<string>, never, FileSystem.FileSystem | Path.Path> =>
	Effect.gen(function* () {
		const fs = yield* FileSystem.FileSystem;
		const path = yield* Path.Path;
		for (let at = dir; ; at = path.dirname(at)) {
			const manifest = path.join(at, "node_modules", "@pluginfinity", "hooks", "package.json");
			const text = yield* fs.readFileString(manifest).pipe(Effect.option);
			if (Option.isSome(text)) {
				const version = (JSON.parse(text.value) as { version?: unknown }).version;
				return typeof version === "string" ? Option.some(version) : Option.none();
			}
			if (path.dirname(at) === at) return Option.none();
		}
	});

// What the build's load probe inherits: only what node needs to start.
const probeEnv = Effect.forEach(["PATH", "HOME", "TMPDIR"], (name) =>
	Config.option(Config.String(name)).pipe(
		Effect.map((value) => [name, Option.getOrUndefined(value)] as const),
		Effect.orElseSucceed(() => [name, undefined] as const),
	),
).pipe(Effect.map((pairs) => Object.fromEntries(pairs.filter(([, value]) => value !== undefined))));

/**
 * Bundle one module hook from the plugin's own install into a single ESM file,
 * check it, and read its description. The bundle inlines every import; its
 * entry loads the module lazily, so a module whose top level throws still
 * follows the hook's fail policy at run time.
 *
 * @public
 */
export const bundleModuleHook = (
	config: { readonly path: string; readonly root: string },
	module: string,
): Effect.Effect<
	ModuleBundle,
	ModuleHookInvalid,
	FileSystem.FileSystem | Path.Path | ChildProcessSpawner.ChildProcessSpawner
> =>
	Effect.scoped(
		Effect.gen(function* () {
			const fs = yield* FileSystem.FileSystem;
			const path = yield* Path.Path;
			const invalid = (problem: ModuleHookInvalid["problem"], detail = "") =>
				new ModuleHookInvalid({ path: config.path, module, problem, detail });
			const source = path.join(config.root, module);
			const info = yield* fs.stat(source).pipe(Effect.option);
			if (Option.isNone(info) || info.value.type !== "File") return yield* invalid("missing");

			// The runtime is the author's copy, so it must be the release this CLI writes facts for.
			const theirs = yield* hooksVersion(config.root);
			if (Option.isNone(theirs)) return yield* invalid("no-hooks-package");
			const ours = yield* hooksVersion(path.dirname(fileURLToPath(import.meta.url)));
			if (Option.isSome(ours) && ours.value !== theirs.value) {
				return yield* invalid("version-mismatch", `${theirs.value}, and this pluginfinity writes for ${ours.value}`);
			}

			const output = bundledPath(module);
			const entry = path.join(config.root, path.dirname(module), ENTRY_NAME);
			const entryCode = `import { main } from "@pluginfinity/hooks";\nmain(() => import(${JSON.stringify(source)}));\n`;
			const chunk = yield* Effect.tryPromise({
				try: async () => {
					const bundle = await rolldown({
						input: entry,
						cwd: config.root,
						platform: "node",
						transform: { target: "node26" },
						logLevel: "silent",
						plugins: [
							{
								name: "pluginfinity-module-entry",
								resolveId: (id) => (id === entry ? entry : undefined),
								load: (id) => (id === entry ? entryCode : undefined),
							},
						],
					});
					try {
						const generated = await bundle.generate({
							format: "esm",
							dir: path.dirname(path.join(config.root, output)),
							entryFileNames: path.basename(output),
							minify: true,
							sourcemap: false,
							codeSplitting: false,
						});
						return generated.output[0];
					} finally {
						await bundle.close();
					}
				},
				catch: (cause) =>
					invalid("bundle-failed", cause instanceof Error ? cause.message.split("\n")[0] : String(cause)),
			});

			// Run the bundle once, without input, to read what it is.
			const dir = yield* fs
				.makeTempDirectoryScoped({ prefix: "pluginfinity-module-" })
				.pipe(Effect.mapError((error) => invalid("load-failed", error.message)));
			const probe = path.join(dir, path.basename(output));
			yield* fs
				.writeFileString(probe, chunk.code)
				.pipe(Effect.mapError((error) => invalid("load-failed", error.message)));
			const ran = yield* Run.collect(
				ChildProcess.make("node", [probe, DESCRIBE_FLAG], {
					cwd: dir,
					// The probe runs the module's top-level code: give it nothing of the caller's environment
					// (a CI job's secrets) beyond what node needs to start.
					extendEnv: false,
					env: yield* probeEnv,
				}),
				{
					timeout: "10 seconds",
				},
			).pipe(Effect.mapError((error) => invalid("load-failed", error.messageWithOutput())));
			if (ran.exitCode !== 0) {
				const why = ran.stderr.trim().split("\n").filter(hasNonWhitespace);
				return yield* invalid(
					"load-failed",
					why.find((line) => /Error|error:/.test(line)) ?? why[0] ?? `exit ${ran.exitCode}`,
				);
			}
			const description = yield* Effect.try({
				try: () => Schema.decodeUnknownSync(Description)(JSON.parse(ran.stdout)),
				catch: () => invalid("load-failed", "its default export is not a module hook"),
			});
			return {
				path: output,
				code: chunk.code,
				event: description.event,
				tools: description.tools,
			} satisfies ModuleBundle;
		}),
	);

/**
 * Check a bundle against the entry that runs it: the event, the tools the
 * entry's matcher must match, and the size.
 *
 * @public
 */
export const checkModuleEntry = (
	config: { readonly path: string },
	event: string,
	entry: Extract<HookEntry, { readonly module: string }>,
	bundle: ModuleBundle,
): Effect.Effect<void, ModuleHookInvalid> => {
	const invalid = (problem: ModuleHookInvalid["problem"], detail: string) =>
		Effect.fail(new ModuleHookInvalid({ path: config.path, module: entry.module, problem, detail }));
	if (bundle.event !== event) return invalid("wrong-event", `a ${bundle.event} hook, and its entry is under ${event}`);
	const unmatched = (bundle.tools ?? []).filter((tool) => !matcherApplies(entry.matcher ?? "", tool));
	if (unmatched.length > 0) {
		return invalid(
			"tool-not-matched",
			`${unmatched.join(", ")}, which the entry's matcher "${entry.matcher ?? ""}" never matches`,
		);
	}
	const size = new TextEncoder().encode(bundle.code).length;
	const limit = entry.maxBytes ?? MODULE_MAX_BYTES;
	if (size > limit) return invalid("too-large", `${size} bytes, over the limit of ${limit}`);
	return Effect.void;
};
