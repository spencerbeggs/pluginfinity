import { assert, describe, it } from "@effect/vitest";
import type { AgentBudget, SkillBudget } from "../src/budget.js";
import { BUDGET, budgetNotes, wordCount } from "../src/budget.js";

const skill = (name: string, over: Partial<SkillBudget> = {}): SkillBudget => ({
	name,
	listing: 100,
	listed: true,
	lines: 50,
	words: 400,
	...over,
});

const agent = (name: string, skills: ReadonlyArray<string>): AgentBudget => ({ name, skills });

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

	it("notes a listed description over the per-skill budget, on its skill", () => {
		const notes = budgetNotes("copilot", [skill("a", { listing: BUDGET.description + 62 })], []);
		assert.deepStrictEqual(notes, [
			{
				target: "copilot",
				path: "skills/a/SKILL.md",
				kind: "description-long",
				name: `${BUDGET.description + 62} characters (budget ${BUDGET.description})`,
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
				name: `6500 words in 2 skills (budget ${BUDGET.preload})`,
			},
		]);
	});
});
