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
	/** Characters of one agent's built `description`, which the host lists in every session. */
	agentDescription: 300,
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
	/** The fields `listing` counts on this target, as a phrase: `description and when_to_use`. */
	readonly listingFields: string;
	/** Whether the model may load it, so that it is listed at all. */
	readonly listed: boolean;
	/** Lines in the built `SKILL.md`. */
	readonly lines: number;
	/** Words in the built body, which is what a preload costs. */
	readonly words: number;
}

/**
 * What one built agent costs on a target.
 *
 * @public
 */
export interface AgentBudget {
	readonly name: string;
	/** Characters of its built `description`. */
	readonly description: number;
	/** The skills it preloads. */
	readonly skills: ReadonlyArray<string>;
	/**
	 * The skill files its body links to with `pluginfinity://skill/<skill>/<path>`,
	 * each as `<skill>/<path>`, once. An agent told to read them first spends
	 * their words too, which no budget counts.
	 */
	readonly pages: ReadonlyArray<string>;
}

/**
 * Every count a build makes for one target, over budget or under it.
 *
 * @public
 */
export interface BuildCounts {
	/** The listing across the plugin's model-invocable skills. */
	readonly listing: { readonly skills: number; readonly characters: number };
	/** Each built skill, in name order. */
	readonly skills: ReadonlyArray<{
		readonly name: string;
		readonly listed: boolean;
		/** Characters of its listing text; counted toward the listing only when `listed`. */
		readonly listing: number;
		/** Lines in the built `SKILL.md`. */
		readonly lines: number;
		/** Words in the built body. */
		readonly words: number;
	}>;
	/** Each built agent, in name order. */
	readonly agents: ReadonlyArray<{
		readonly name: string;
		/** Characters of its built `description`. */
		readonly description: number;
		/** The skills it preloads that this target builds, and the words of their bodies together. */
		readonly preload: { readonly skills: ReadonlyArray<string>; readonly words: number };
		/** The skill files its body links to, and their words together. No budget counts these. */
		readonly linked: { readonly pages: ReadonlyArray<string>; readonly words: number };
	}>;
}

const byName = <A extends { readonly name: string }>(a: A, b: A): number =>
	a.name < b.name ? -1 : a.name > b.name ? 1 : 0;

/**
 * The counts of one target's build. `pageWords` holds the words of each built
 * skill file an agent links to, keyed `<skill>/<path>`; a page it lacks counts
 * as none.
 *
 * @public
 */
export const buildCounts = (
	skills: ReadonlyArray<SkillBudget>,
	agents: ReadonlyArray<AgentBudget>,
	pageWords: ReadonlyMap<string, number> = new Map(),
): BuildCounts => {
	const listed = skills.filter((skill) => skill.listed);
	const words = new Map(skills.map((skill) => [skill.name, skill.words]));
	return {
		listing: { skills: listed.length, characters: listed.reduce((sum, skill) => sum + skill.listing, 0) },
		skills: [...skills]
			.sort(byName)
			.map(({ name, listed, listing, lines, words }) => ({ name, listed, listing, lines, words })),
		agents: [...agents].sort(byName).map((agent) => {
			const built = agent.skills.filter((name) => words.has(name));
			return {
				name: agent.name,
				description: agent.description,
				preload: { skills: built, words: built.reduce((sum, name) => sum + (words.get(name) ?? 0), 0) },
				linked: {
					pages: agent.pages,
					words: agent.pages.reduce((sum, page) => sum + (pageWords.get(page) ?? 0), 0),
				},
			};
		}),
	};
};

/**
 * The words in `text`: its runs of non-space characters.
 *
 * @public
 */
export const wordCount = (text: string): number => text.split(/\s+/).filter((word) => word !== "").length;

/**
 * A note for each budget a plugin is over on one target: a listed
 * description (`description-long`) or a `SKILL.md` (`body-long`) on its skill,
 * an agent's description (`agent-description-long`) or preload
 * (`preload-over-budget`) on its agent, and the plugin's listing total
 * (`listing-over-budget`) and skill count (`skills-over-budget`) on the
 * config. A skill the model cannot invoke is not listed, so it counts toward
 * neither, and an agent that preloads one is noted (`preload-user-only`). A
 * preload counts only the `SKILL.md` bodies of the skills this target builds.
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
				name: `${skill.listing} characters of ${skill.listingFields} (budget ${BUDGET.description})`,
			});
		}
		if (skill.lines > BUDGET.lines) {
			notes.push({ target: id, path, kind: "body-long", name: `${skill.lines} lines (budget ${BUDGET.lines})` });
		}
	}
	const words = new Map(skills.map((skill) => [skill.name, skill.words]));
	const unlisted = new Set(skills.filter((skill) => !skill.listed).map((skill) => skill.name));
	for (const agent of agents) {
		if (agent.description > BUDGET.agentDescription) {
			notes.push({
				target: id,
				path: `agents/${agent.name}.md`,
				kind: "agent-description-long",
				name: `${agent.description} characters (budget ${BUDGET.agentDescription})`,
			});
		}
		for (const name of agent.skills) {
			if (unlisted.has(name)) {
				notes.push({ target: id, path: `agents/${agent.name}.md`, kind: "preload-user-only", name });
			}
		}
		const built = agent.skills.filter((name) => words.has(name));
		const total = built.reduce((sum, name) => sum + (words.get(name) ?? 0), 0);
		if (total > BUDGET.preload) {
			notes.push({
				target: id,
				path: `agents/${agent.name}.md`,
				kind: "preload-over-budget",
				name: `${total} words in ${built.length} SKILL.md bodies (budget ${BUDGET.preload})`,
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
