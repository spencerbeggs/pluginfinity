import { KNOWN_TARGET_IDS } from "@pluginfinity/targets";
import type { PlatformError } from "effect";
import { Effect, FileSystem, Path } from "effect";
import { readAgents } from "./agents.js";
import { toLf } from "./component.js";
import type { ConfigError } from "./errors.js";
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
}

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
 * reports it. Files come back sorted by path, the clean ones included.
 *
 * @public
 */
export const lint = (
	input: LintInput,
): Effect.Effect<
	ReadonlyArray<FileLint>,
	ConfigError | PlatformError.PlatformError,
	FileSystem.FileSystem | Path.Path
> =>
	Effect.gen(function* () {
		const fs = yield* FileSystem.FileSystem;
		const path = yield* Path.Path;
		const files: Array<FileLint> = [];
		for (const { config } of yield* preparePlugins({ selection: input.selection, targets: [] })) {
			const own: Array<FileLint> = [];
			const { skills } = yield* readSkills(config.root, KNOWN_TARGET_IDS);
			for (const skill of skills) {
				own.push({
					config: config.path,
					path: `skills/${skill.name}/SKILL.md`,
					...lintProse(skill.body, skill.bodyOffset),
				});
				for (const file of skill.files) {
					if (!file.endsWith(".md")) continue;
					const text = toLf(yield* fs.readFileString(path.join(path.dirname(skill.path), file)));
					own.push({ config: config.path, path: `skills/${skill.name}/${file}`, ...lintProse(text) });
				}
			}
			const { agents } = yield* readAgents(config.root, KNOWN_TARGET_IDS);
			for (const agent of agents) {
				own.push({
					config: config.path,
					path: `agents/${agent.name}.md`,
					...lintProse(agent.body, agent.bodyOffset),
				});
			}
			files.push(...own.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0)));
		}
		return files;
	});
