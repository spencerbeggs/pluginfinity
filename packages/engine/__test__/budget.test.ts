import { assert, describe, it } from "@effect/vitest";
import type { AgentBudget, SkillBudget } from "../src/budget.js";
import { BUDGET, budgetNotes, buildCounts, wordCount } from "../src/budget.js";

const skill = (name: string, over: Partial<SkillBudget> = {}): SkillBudget => ({
	name,
	listing: 100,
	listingFields: "description",
	listed: true,
	lines: 50,
	words: 400,
	...over,
});

const agent = (name: string, skills: ReadonlyArray<string>, over: Partial<AgentBudget> = {}): AgentBudget => ({
	name,
	description: 120,
	skills,
	pages: [],
	...over,
});

describe("wordCount", () => {
	it("counts runs of non-space text", () => {
		assert.strictEqual(wordCount("  one two\n\nthree\t"), 3);
		assert.strictEqual(wordCount(""), 0);
	});
});

describe("budgetNotes", () => {
	it("is empty for a plugin inside every budget", () => {
		assert.deepStrictEqual(budgetNotes("claude", [skill("a"), skill("b")], [agent("x", ["a", "b"])]), []);
	});

	it("notes a listed description over the per-skill budget, on its skill, naming the fields it counted", () => {
		const notes = budgetNotes(
			"copilot",
			[skill("a", { listing: BUDGET.description + 62, listingFields: "description with when_to_use folded in" })],
			[],
		);
		assert.deepStrictEqual(notes, [
			{
				target: "copilot",
				path: "skills/a/SKILL.md",
				kind: "description-long",
				name: `${BUDGET.description + 62} characters of description with when_to_use folded in (budget ${BUDGET.description})`,
			},
		]);
	});

	it("a description at the budget is not noted", () => {
		assert.deepStrictEqual(budgetNotes("claude", [skill("a", { listing: BUDGET.description })], []), []);
	});

	it("a skill the model cannot invoke costs nothing: no description note and no share of the listing", () => {
		const hidden = Array.from({ length: 20 }, (_, index) => skill(`s${index}`, { listing: 900, listed: false }));
		assert.deepStrictEqual(budgetNotes("claude", hidden, []), []);
	});

	it("notes the plugin's listing total and its skill count on the config", () => {
		const skills = Array.from({ length: BUDGET.skills + 1 }, (_, index) => skill(`s${index}`, { listing: 400 }));
		const config = budgetNotes("claude", skills, []).filter((note) => note.path === "config");
		assert.deepStrictEqual(config, [
			{
				target: "claude",
				path: "config",
				kind: "listing-over-budget",
				name: `${400 * skills.length} characters in ${skills.length} skills (budget ${BUDGET.listing})`,
			},
			{
				target: "claude",
				path: "config",
				kind: "skills-over-budget",
				name: `${skills.length} model-invocable skills (budget ${BUDGET.skills})`,
			},
		]);
	});

	it("notes a SKILL.md over the line budget", () => {
		const notes = budgetNotes("claude", [skill("a", { lines: BUDGET.lines + 1 })], []);
		assert.deepStrictEqual(
			notes.map(({ kind, name }) => ({ kind, name })),
			[{ kind: "body-long", name: `${BUDGET.lines + 1} lines (budget ${BUDGET.lines})` }],
		);
	});

	it("notes an agent whose preloaded bodies are over the word budget, counting only skills this target builds", () => {
		const skills = [skill("a", { words: 4000 }), skill("b", { words: 2500 })];
		const notes = budgetNotes("claude", skills, [agent("x", ["a", "b", "elsewhere"]), agent("y", ["a"])]);
		assert.deepStrictEqual(notes, [
			{
				target: "claude",
				path: "agents/x.md",
				kind: "preload-over-budget",
				name: `6500 words in 2 SKILL.md bodies (budget ${BUDGET.preload})`,
			},
		]);
	});

	it("notes an agent description over its budget, and not one at it", () => {
		const notes = budgetNotes(
			"claude",
			[],
			[
				agent("long", [], { description: BUDGET.agentDescription + 1 }),
				agent("fits", [], { description: BUDGET.agentDescription }),
			],
		);
		assert.deepStrictEqual(notes, [
			{
				target: "claude",
				path: "agents/long.md",
				kind: "agent-description-long",
				name: `${BUDGET.agentDescription + 1} characters (budget ${BUDGET.agentDescription})`,
			},
		]);
	});

	it("notes an agent that preloads a skill the model cannot invoke, by the skill", () => {
		const notes = budgetNotes(
			"claude",
			[skill("open"), skill("mine", { listed: false })],
			[agent("x", ["open", "mine", "elsewhere"])],
		);
		assert.deepStrictEqual(notes, [{ target: "claude", path: "agents/x.md", kind: "preload-user-only", name: "mine" }]);
	});
});

describe("buildCounts", () => {
	it("gives every count, under budget or over, in name order", () => {
		const counts = buildCounts(
			[skill("b", { listing: 80, words: 900 }), skill("a", { listing: 700, listed: false, lines: 12 })],
			[agent("y", ["b", "elsewhere"], { pages: ["b/references/one.md", "b/references/gone.md"] }), agent("x", [])],
			new Map([["b/references/one.md", 250]]),
		);
		assert.deepStrictEqual(counts, {
			listing: { skills: 1, characters: 80 },
			skills: [
				{ name: "a", listed: false, listing: 700, lines: 12, words: 400 },
				{ name: "b", listed: true, listing: 80, lines: 50, words: 900 },
			],
			agents: [
				{ name: "x", description: 120, preload: { skills: [], words: 0 }, linked: { pages: [], words: 0 } },
				{
					name: "y",
					description: 120,
					preload: { skills: ["b"], words: 900 },
					linked: { pages: ["b/references/one.md", "b/references/gone.md"], words: 250 },
				},
			],
		});
	});
});
