import { Run } from "@effected/commands";
import { KNOWN_TARGET_IDS } from "@pluginfinity/targets";
import type { PlatformError } from "effect";
import { Effect, FileSystem, Path } from "effect";
import type { ChildProcessSpawner } from "effect/process";
import { ChildProcess } from "effect/process";
import { readAgents } from "./agents.js";
import { toLf } from "./component.js";
import type { ConfigError } from "./errors.js";
import { ChangesUnknown } from "./errors.js";
import type { ProseFinding } from "./prose.js";
import { lintProse } from "./prose.js";
import type { ConfigSelection } from "./selection.js";
import { preparePlugins } from "./selection.js";
import { readSkills } from "./skills.js";

/**
 * What `lint` checks: the plugins to read.
 *
 * @public
 */
export interface LintInput {
	readonly selection: ConfigSelection;
	/**
	 * Check only the files git reports as changed under each plugin: those that
	 * differ from `HEAD`, staged or not, and those it does not track.
	 */
	readonly changed?: boolean;
}

const GIT_LISTS: ReadonlyArray<ReadonlyArray<string>> = [
	["diff", "--name-only", "-z", "--relative", "HEAD"],
	["ls-files", "-z", "--others", "--exclude-standard"],
];

/** The files under `root` that differ from `HEAD` or are untracked, as `/`-separated paths relative to it. */
const changedFiles = (
	root: string,
): Effect.Effect<ReadonlySet<string>, ChangesUnknown, ChildProcessSpawner.ChildProcessSpawner> =>
	Effect.gen(function* () {
		const files = new Set<string>();
		for (const list of GIT_LISTS) {
			const args = ["-C", root, ...list];
			const command = `git ${args.join(" ")}`;
			const output = yield* Run.collect(ChildProcess.make("git", args)).pipe(
				Effect.mapError((error) => new ChangesUnknown({ path: root, command, output: error.messageWithOutput() })),
			);
			if (output.exitCode !== 0) {
				return yield* Effect.fail(new ChangesUnknown({ path: root, command, output: output.stderr.trim() }));
			}
			for (const file of output.stdout.split("\0")) if (file !== "") files.add(file);
		}
		return files;
	});

/**
 * The prose findings of one source file.
 *
 * @public
 */
export interface FileLint {
	/** The config file of the plugin the file belongs to. */
	readonly config: string;
	/** Plugin-relative, `/`-separated: `skills/x/SKILL.md`, `skills/x/references/y.md`, `agents/z.md`. */
	readonly path: string;
	/** Words of prose in the file. */
	readonly words: number;
	/** In source order, with lines counted from the top of the file. */
	readonly findings: ReadonlyArray<ProseFinding>;
}

/**
 * Check the prose an agent reads in every selected plugin: each skill's
 * `SKILL.md` body, each other `.md` file in a skill directory, and each
 * agent's body. Frontmatter is not prose and is not checked. The source files
 * are read, not a build, so a finding names a line the author can edit.
 *
 * @remarks
 * A skill or agent whose frontmatter cannot be read is skipped: `build`
 * reports it. Files come back sorted by path, the clean ones included. With
 * `changed`, only the files git reports as changed are read, and the run
 * fails with `ChangesUnknown` when git cannot say. `synonym-rotation` is
 * judged within one file, so a file's findings are the same either way.
 *
 * @public
 */
export const lint = (
	input: LintInput,
): Effect.Effect<
	ReadonlyArray<FileLint>,
	ConfigError | ChangesUnknown | PlatformError.PlatformError,
	FileSystem.FileSystem | Path.Path | ChildProcessSpawner.ChildProcessSpawner
> =>
	Effect.gen(function* () {
		const fs = yield* FileSystem.FileSystem;
		const path = yield* Path.Path;
		const files: Array<FileLint> = [];
		for (const { config } of yield* preparePlugins({ selection: input.selection, targets: [] })) {
			const own: Array<FileLint> = [];
			const changed = input.changed === true ? yield* changedFiles(config.root) : undefined;
			const wanted = (file: string): boolean => changed === undefined || changed.has(file);
			const { skills } = yield* readSkills(config.root, KNOWN_TARGET_IDS);
			for (const skill of skills) {
				if (wanted(`skills/${skill.name}/SKILL.md`)) {
					own.push({
						config: config.path,
						path: `skills/${skill.name}/SKILL.md`,
						...lintProse(skill.body, { lineOffset: skill.bodyOffset }),
					});
				}
				for (const file of skill.files) {
					if (!file.endsWith(".md") || !wanted(`skills/${skill.name}/${file}`)) continue;
					const text = toLf(yield* fs.readFileString(path.join(path.dirname(skill.path), file)));
					own.push({ config: config.path, path: `skills/${skill.name}/${file}`, ...lintProse(text, { page: true }) });
				}
			}
			const { agents } = yield* readAgents(config.root, KNOWN_TARGET_IDS);
			for (const agent of agents) {
				if (!wanted(`agents/${agent.name}.md`)) continue;
				own.push({
					config: config.path,
					path: `agents/${agent.name}.md`,
					...lintProse(agent.body, { lineOffset: agent.bodyOffset }),
				});
			}
			files.push(...own.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0)));
		}
		return files;
	});
