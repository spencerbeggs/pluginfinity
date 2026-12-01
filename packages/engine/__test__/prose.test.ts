import { assert, describe, it } from "@effect/vitest";
import { PROSE_SENTENCE_MAX, lintProse } from "../src/prose.js";

const rules = (markdown: string) => lintProse(markdown).findings.map((finding) => finding.rule);
const words = (count: number) => Array.from({ length: count }, (_, index) => `word${index}`).join(" ");

describe("lintProse", () => {
	it("finds nothing in short, plain sentences", () => {
		const report = lintProse("# Title\n\nRun the build. Read the notes below each target.\n");
		assert.deepStrictEqual(report.findings, []);
		assert.strictEqual(report.words, 10);
	});

	it("reports a semicolon with its line and column", () => {
		const report = lintProse("First line.\n\nRun the build; read the notes.\n");
		assert.deepStrictEqual(report.findings, [
			{
				rule: "semicolon",
				level: "finding",
				line: 3,
				column: 14,
				match: ";",
				text: "Run the build; read the notes.",
				message: "Write two sentences instead of joining them with a semicolon.",
			},
		]);
	});

	it("adds the line offset of the text it was given", () => {
		assert.strictEqual(lintProse("One; two.\n", { lineOffset: 6 }).findings[0]?.line, 7);
	});

	it("reports a sentence over the word limit, at the sentence's start", () => {
		const long = words(PROSE_SENTENCE_MAX + 1).replace("w", "W");
		const report = lintProse(`Short one. ${long}. Short two.\n`);
		assert.deepStrictEqual(
			report.findings.map(({ rule, column, match }) => ({ rule, column, match })),
			[{ rule: "long-sentence", column: 12, match: `${PROSE_SENTENCE_MAX + 1} words` }],
		);
	});

	it("a sentence at the limit is not reported", () => {
		assert.deepStrictEqual(rules(`${words(PROSE_SENTENCE_MAX)}.\n`), []);
	});

	it("ignores code: fenced blocks, inline spans and HTML comments", () => {
		const markdown = [
			"Use `a; b` in the command.",
			"",
			"```sh",
			"one; two; three",
			"```",
			"",
			"<!-- pluginfinity:only claude; copilot -->",
			"Only here.",
			"<!-- /pluginfinity:only -->",
			"",
		].join("\n");
		assert.deepStrictEqual(rules(markdown), []);
	});

	it("does not count inline code or a link's destination as words, and counts a token as one", () => {
		const report = lintProse(
			"Read `a b c d` and [the page](https://example.com/a/b/c) with {{tool Read | your reader}}.\n",
		);
		// Read, and, the, page, with, and the token.
		assert.strictEqual(report.words, 6);
	});

	it("does not split a sentence at an abbreviation or inside a file name", () => {
		const report = lintProse("Edit hooks.json, e.g. the matcher, in SKILL.md and stop.\n");
		assert.deepStrictEqual(report.findings, []);
		assert.strictEqual(report.words, 9);
	});

	it("checks each list item and each table cell as its own text", () => {
		const markdown = [
			`- ${words(20)}`,
			`- ${words(20)}`,
			"",
			"| A | B |",
			"| - | - |",
			"| one; two | three |",
			"",
		].join("\n");
		assert.deepStrictEqual(rules(markdown), ["semicolon"]);
	});

	it("reports the second verb of a group that names one action, once", () => {
		const report = lintProse("Check the build. Then verify the notes. Verify them again.\n");
		assert.deepStrictEqual(
			report.findings.map(({ rule, match, column }) => ({ rule, match, column })),
			[{ rule: "synonym-rotation", match: "verify", column: 23 }],
		);
		assert.include(report.findings[0]?.message ?? "", '"check"');
	});

	it("reports the later verb whichever order the group lists them in, and across paragraphs", () => {
		const reversed = lintProse("Verify the build. Then check it.\n");
		assert.deepStrictEqual(
			reversed.findings.map(({ rule, match, column }) => ({ rule, match, column })),
			[{ rule: "synonym-rotation", match: "check", column: 24 }],
		);
		assert.include(reversed.findings[0]?.message ?? "", '"verify"');
		const apart = lintProse("Confirm the build.\n\nSecond paragraph.\n\nThen check it and verify it.\n");
		assert.deepStrictEqual(
			apart.findings.map(({ rule, match, line }) => ({ rule, match, line })),
			[
				{ rule: "synonym-rotation", match: "check", line: 5 },
				{ rule: "synonym-rotation", match: "verify", line: 5 },
			],
		);
	});

	it("marks joined clauses, passive voice and the present perfect as advisory", () => {
		const report = lintProse(
			"The build writes each file to its target and reports a note, and the check then compares the two trees. The file is copied. The host has changed.\n",
		);
		assert.deepStrictEqual(
			report.findings.map(({ rule, level, match }) => ({ rule, level, match })),
			[
				{ rule: "joined-clauses", level: "advisory", match: ", and" },
				{ rule: "passive-voice", level: "advisory", match: "is copied" },
				{ rule: "present-perfect", level: "advisory", match: "has changed" },
			],
		);
	});

	it("does not call a modal perfect a present perfect, or a short joined sentence joined", () => {
		assert.deepStrictEqual(rules("The call may have failed. Build it, and read the notes.\n"), []);
	});

	it("gives each finding the sentence it is in, as the source writes it", () => {
		const report = lintProse("Short one. Run `build`; then **read**\nthe [notes](a.md). Short two.\n");
		assert.deepStrictEqual(
			report.findings.map(({ rule, text }) => ({ rule, text })),
			[{ rule: "semicolon", text: "Run `build`; then **read** the [notes](a.md)." }],
		);
		const rotated = lintProse("Check the build. Then verify the notes.\n");
		assert.strictEqual(rotated.findings[0]?.text, "Then verify the notes.");
	});

	it("reports nothing between lint markers, for the rules they name or for every rule", () => {
		const table = ["| A | B |", "| - | - |", "| one; two | three |", ""];
		const named = lintProse(
			[
				"<!-- pluginfinity:lint-off semicolon -->",
				"",
				...table,
				"<!-- /pluginfinity:lint-off -->",
				"",
				"After; it.",
				"",
			].join("\n"),
		);
		assert.deepStrictEqual(
			named.findings.map(({ rule, line }) => ({ rule, line })),
			[{ rule: "semicolon", line: 9 }],
		);
		const other = lintProse(["<!-- pluginfinity:lint-off long-sentence -->", "", "One; two.", ""].join("\n"));
		assert.deepStrictEqual(
			other.findings.map((finding) => finding.rule),
			["semicolon"],
		);
		const every = lintProse(["<!-- pluginfinity:lint-off -->", "", "One; two.", "", `${words(40)}.`, ""].join("\n"));
		assert.deepStrictEqual(every.findings, []);
		// The words are still counted: a marker hides findings, not prose.
		assert.strictEqual(every.words, 42);
	});

	it("a verb inside a span that turns synonym-rotation off is not a use of it", () => {
		const markdown = [
			"Check the build.",
			"",
			"<!-- pluginfinity:lint-off synonym-rotation -->",
			"",
			"| Schema checks | verify |",
			"| - | - |",
			"",
			"<!-- /pluginfinity:lint-off -->",
			"",
			"Then verify it.",
			"",
		].join("\n");
		assert.deepStrictEqual(
			lintProse(markdown).findings.map(({ rule, match, line }) => ({ rule, match, line })),
			[{ rule: "synonym-rotation", match: "verify", line: 10 }],
		);
	});

	it("reports what a page kept from the skill it was merged from, on a page only", () => {
		const markdown = "# Caching\n\nLoad this skill first. That skill has more.\n\n## Related skills\n\n- One\n";
		assert.deepStrictEqual(rules(markdown), []);
		assert.deepStrictEqual(
			lintProse(markdown, { page: true }).findings.map(({ rule, level, match, line }) => ({
				rule,
				level,
				match,
				line,
			})),
			[
				{ rule: "merge-leftover", level: "advisory", match: "this skill", line: 3 },
				{ rule: "merge-leftover", level: "advisory", match: "That skill", line: 3 },
				{ rule: "merge-leftover", level: "finding", match: "Related skills", line: 5 },
			],
		);
	});
});
