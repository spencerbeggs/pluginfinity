import type { KnownTargetId } from "@pluginfinity/targets";
import type { BuildNote } from "./notes.js";
import { CONFIG_NOTE_PATH } from "./notes.js";

/**
 * What a plugin may spend on a host before a build notes it. Both hosts stop
 * showing skill descriptions once a listing budget is spent, and an agent's
 * `skills` loads each whole body at every start, so these are set well under
 * the hosts' own limits: Copilot CLI kept about 13,000 characters of
 * descriptions across every plugin when measured.
 *
 * @public
 */
export const BUDGET = {
	/** Characters of one skill's listing text. */
	description: 300,
	/** Characters of listing text across a plugin's model-invocable skills. */
	listing: 3000,
	/** Model-invocable skills in one plugin. */
	skills: 8,
	/** Lines in one built `SKILL.md`: the Agent Skills specification's limit. */
	lines: 500,
	/** Words of skill bodies one agent preloads. */
	preload: 6000,
} as const;

/**
 * What one built skill costs on a target.
 *
 * @public
 */
export interface SkillBudget {
	readonly name: string;
	/** Characters the host lists for it: the built `description`, plus `when_to_use` where the host keeps that field. */
	readonly listing: number;
	/** Whether the model may load it, so that it is listed at all. */
	readonly listed: boolean;
	/** Lines in the built `SKILL.md`. */
	readonly lines: number;
	/** Words in the built body, which is what a preload costs. */
	readonly words: number;
}

/**
 * The skills one built agent preloads on a target.
 *
 * @public
 */
export interface AgentBudget {
	readonly name: string;
	readonly skills: ReadonlyArray<string>;
}

/**
 * The words in `text`: its runs of non-space characters.
 *
 * @public
 */
export const wordCount = (text: string): number => text.split(/\s+/).filter((word) => word !== "").length;

/**
 * A note for each budget a plugin is over on one target: a listed
 * description (`description-long`) or a `SKILL.md` (`body-long`) on its skill,
 * an agent's preload (`preload-over-budget`) on its agent, and the plugin's
 * listing total (`listing-over-budget`) and skill count
 * (`skills-over-budget`) on the config. A skill the model cannot invoke is
 * not listed, so it counts toward neither. A preload counts only the skills
 * this target builds.
 *
 * @public
 */
export const budgetNotes = (
	id: KnownTargetId,
	skills: ReadonlyArray<SkillBudget>,
	agents: ReadonlyArray<AgentBudget>,
): ReadonlyArray<BuildNote> => {
	const notes: Array<BuildNote> = [];
	const listed = skills.filter((skill) => skill.listed);
	for (const skill of skills) {
		const path = `skills/${skill.name}/SKILL.md`;
		if (skill.listed && skill.listing > BUDGET.description) {
			notes.push({
				target: id,
				path,
				kind: "description-long",
				name: `${skill.listing} characters (budget ${BUDGET.description})`,
			});
		}
		if (skill.lines > BUDGET.lines) {
			notes.push({ target: id, path, kind: "body-long", name: `${skill.lines} lines (budget ${BUDGET.lines})` });
		}
	}
	const words = new Map(skills.map((skill) => [skill.name, skill.words]));
	for (const agent of agents) {
		const built = agent.skills.filter((name) => words.has(name));
		const total = built.reduce((sum, name) => sum + (words.get(name) ?? 0), 0);
		if (total > BUDGET.preload) {
			notes.push({
				target: id,
				path: `agents/${agent.name}.md`,
				kind: "preload-over-budget",
				name: `${total} words in ${built.length} skills (budget ${BUDGET.preload})`,
			});
		}
	}
	const total = listed.reduce((sum, skill) => sum + skill.listing, 0);
	if (total > BUDGET.listing) {
		notes.push({
			target: id,
			path: CONFIG_NOTE_PATH,
			kind: "listing-over-budget",
			name: `${total} characters in ${listed.length} skills (budget ${BUDGET.listing})`,
		});
	}
	if (listed.length > BUDGET.skills) {
		notes.push({
			target: id,
			path: CONFIG_NOTE_PATH,
			kind: "skills-over-budget",
			name: `${listed.length} model-invocable skills (budget ${BUDGET.skills})`,
		});
	}
	return notes;
};
