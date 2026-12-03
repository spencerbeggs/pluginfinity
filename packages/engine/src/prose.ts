// The sentence rules follow the public description of ASD-STE100 Simplified
// Technical English, and the rule tables are adapted from the MIT-licensed
// asd-ste100-skill (https://github.com/danyuchn/asd-ste100-skill, © its
// authors). ASD's dictionary is not redistributable and is not reproduced.

import { Markdown } from "@effected/markdown";
import { Result } from "effect";
import { hasNonWhitespace } from "effect/String";

/**
 * Every prose rule, in the order findings on one position are sorted.
 *
 * @public
 */
export const PROSE_RULES = [
	"semicolon",
	"long-sentence",
	"synonym-rotation",
	"merge-leftover",
	"joined-clauses",
	"passive-voice",
	"present-perfect",
] as const;

/**
 * What a prose finding is about: a `semicolon`, a sentence over
 * {@link PROSE_SENTENCE_MAX} words (`long-sentence`), a second verb for one
 * action (`synonym-rotation`), wording a page under `references/` kept from the
 * skill it was merged from (`merge-leftover`), independent clauses joined in one long sentence
 * (`joined-clauses`), and two verb forms a pattern can only guess at
 * (`passive-voice`, `present-perfect`).
 *
 * @public
 */
export type ProseRule = (typeof PROSE_RULES)[number];

/**
 * The most words one sentence may hold before it is reported.
 *
 * @public
 */
export const PROSE_SENTENCE_MAX = 25;

/** The fewest words a sentence must hold before joined clauses in it are reported. */
const JOINED_MIN = 15;

/**
 * One place where prose breaks a rule. A `finding` rests on something that
 * can be pointed at; an `advisory` rests on a pattern that is sometimes wrong.
 *
 * @public
 */
export interface ProseFinding {
	readonly rule: ProseRule;
	readonly level: "finding" | "advisory";
	/** One-based, in the text the caller named. */
	readonly line: number;
	/** One-based. */
	readonly column: number;
	/** The text the rule matched, or the count it made. */
	readonly match: string;
	/** The sentence the finding is in, as the source writes it, on one line. */
	readonly text: string;
	readonly message: string;
}

/**
 * What {@link lintProse} found in one text.
 *
 * @public
 */
export interface ProseReport {
	/** Words of prose: code, link destinations and markup are not counted. */
	readonly words: number;
	/** In source order. */
	readonly findings: ReadonlyArray<ProseFinding>;
}

/**
 * What {@link lintProse} is told about a text.
 *
 * @public
 */
export interface ProseOptions {
	/**
	 * The number of lines that came before the text in its file, such as a
	 * frontmatter block, so that a finding names the file's own line.
	 */
	readonly lineOffset?: number;
	/**
	 * Whether the text is a page a skill's router points at, not a `SKILL.md`
	 * or an agent. Only a page is checked for `merge-leftover`.
	 */
	readonly page?: boolean;
}

const MESSAGES: Readonly<Record<Exclude<ProseRule, "synonym-rotation">, string>> = {
	semicolon: "Write two sentences instead of joining them with a semicolon.",
	"long-sentence": `Split it: a sentence holds at most ${PROSE_SENTENCE_MAX} words, and one fact.`,
	"merge-leftover": 'A page is not a skill. Say "this page", name the skill, or drop the section.',
	"joined-clauses": "Two clauses are joined here. If each states a fact, give each its own sentence or list item.",
	"passive-voice": "Possibly passive. Name who does it, unless the actor is unknown or does not matter.",
	"present-perfect": "Compound tense. Use the simple past or present unless what matters is that it is still so.",
};

// Verbs writers rotate for one action. `validate` is left out of the first
// group: it is a pluginfinity command.
const SYNONYM_GROUPS: ReadonlyArray<ReadonlyArray<string>> = [
	["check", "verify", "confirm"],
	["delete", "remove", "erase"],
	["start", "launch", "begin", "initiate"],
	["stop", "halt", "terminate"],
	["show", "display"],
	["use", "utilize", "employ"],
	["fix", "repair", "correct"],
	["send", "transmit"],
	["get", "retrieve", "fetch", "obtain"],
	["change", "modify", "alter"],
];

const IRREGULAR =
	"given|taken|made|done|found|seen|known|shown|written|built|sent|set|run|read|kept|held|left|put|cut|hit|let|shut|split|spread|begun|become|come|gone|got|gotten|lost|met|paid|said|sold|told|thought|brought|bought|caught|taught|felt|heard|meant|stood|understood|won|worn|chosen|broken|spoken|stolen|driven|eaten|fallen|forgotten|hidden|risen|thrown|grown|drawn|flown";
const PASSIVE =
	/\b(?:is|are|was|were|been|being)\s+(?:\w+ed|given|taken|made|done|found|seen|known|shown|written|built|sent|set|run|read|kept|held|left|put)\b(?!\s+(?:to|for|by)\s+\w+ing)/gi;
const PERFECT = new RegExp(`\\b(?:has|have|had)\\s+(?:been\\s+)?(?:\\w+(?:ed|en)|${IRREGULAR})\\b`, "gi");
const MODAL_BEFORE =
	/\b(?:may|might|could|should|would|must|can|will|shall|cannot)(?:\s+(?:not|already|also|ever|even|just|never|still))?\s+$/i;
const JOINED = /,\s+(?:and|but|so|or)\b/i;
const WORD = /[\p{L}\p{N}]/u;
// A body token is one word in the built file, whatever it holds.
const TOKEN = /\\?\{\{[^{}\n]*\}\}/g;
// A period that ends no sentence: an abbreviation, or one inside a name such as hooks.json.
const ABBREVIATION = /(?:\b(?:e\.g|i\.e|etc|vs|cf|approx|no|fig)|\b[A-Za-z])\.$/i;

/** One run of prose: its text, the source offset of each of its characters, and whether it is a heading. */
interface Run {
	readonly text: string;
	readonly offsets: ReadonlyArray<number>;
	readonly heading: boolean;
}

/** What a page keeps from the skill it was: "this skill", "that skill". */
const LEFTOVER = /\b(?:this|that)\s+skill\b/gi;
/** A heading a merged skill leaves behind: its siblings are pages of the same router now. */
const LEFTOVER_HEADING = /^related\s+skills$/i;

/**
 * A lint marker: `<!-- pluginfinity:lint-off [rule…] -->` turns the named rules
 * off, every rule when it names none, until `<!-- /pluginfinity:lint-off -->`
 * or the end of the text.
 */
const LINT_OFF = /^\s*<!--\s*pluginfinity:lint-off((?:\s+[\w-]+)*)\s*-->\s*$/;
const LINT_ON = /^\s*<!--\s*\/pluginfinity:lint-off\s*-->\s*$/;

/** A span of the source where some rules, or every rule when `rules` is empty, report nothing. */
interface Quiet {
	readonly start: number;
	readonly end: number;
	readonly rules: ReadonlySet<string>;
}

/** The spans the text's lint markers turn rules off in, in source order. */
const quietSpans = (root: Node): ReadonlyArray<Quiet> => {
	const spans: Array<Quiet> = [];
	let open: { readonly start: number; readonly rules: ReadonlySet<string> } | undefined;
	const visit = (node: Node): void => {
		if (node.type === "html" && typeof node.value === "string") {
			const off = LINT_OFF.exec(node.value);
			if (off !== null) {
				if (open !== undefined) spans.push({ ...open, end: node.position.start.offset });
				open = { start: node.position.end.offset, rules: new Set((off[1] ?? "").split(/\s+/).filter(Boolean)) };
			} else if (LINT_ON.test(node.value) && open !== undefined) {
				spans.push({ ...open, end: node.position.start.offset });
				open = undefined;
			}
		}
		for (const child of node.children ?? []) visit(child);
	};
	visit(root);
	if (open !== undefined) spans.push({ ...open, end: Number.POSITIVE_INFINITY });
	return spans;
};

interface Node {
	readonly type: string;
	readonly value?: unknown;
	readonly children?: ReadonlyArray<Node>;
	readonly position: { readonly start: { readonly offset: number }; readonly end: { readonly offset: number } };
}

/** Blocks whose inline content is one run of prose. */
const PROSE_BLOCKS = new Set(["paragraph", "heading", "tableCell"]);

/** The prose under one block, with inline code and images reduced to a mark that is not a word. */
const runOf = (block: Node): Run => {
	let text = "";
	const offsets: Array<number> = [];
	const add = (value: string, start: number): void => {
		for (let index = 0; index < value.length; index++) offsets.push(start + index);
		text += value;
	};
	const visit = (node: Node): void => {
		const start = node.position.start.offset;
		if (node.type === "text" && typeof node.value === "string") add(node.value, start);
		else if (node.type === "break") add(" ", start);
		else if (node.type === "inlineCode" || node.type === "image" || node.type === "imageReference") add("`", start);
		else if (node.type !== "html" && node.type !== "footnoteReference")
			for (const child of node.children ?? []) visit(child);
	};
	for (const child of block.children ?? []) visit(child);
	return {
		text: text.replace(TOKEN, (token) => `T${"_".repeat(token.length - 1)}`),
		offsets,
		heading: block.type === "heading",
	};
};

/** Every run of prose in the tree, in source order. */
const runsOf = (root: Node): ReadonlyArray<Run> => {
	const runs: Array<Run> = [];
	const visit = (node: Node): void => {
		if (PROSE_BLOCKS.has(node.type)) runs.push(runOf(node));
		else for (const child of node.children ?? []) visit(child);
	};
	visit(root);
	return runs;
};

const countWords = (text: string): number => text.split(/\s+/).filter((token) => WORD.test(token)).length;

/** The `[start, end)` of each sentence in a run. */
const sentencesOf = (text: string): ReadonlyArray<readonly [number, number]> => {
	const spans: Array<readonly [number, number]> = [];
	let start = 0;
	const stop = /[.!?]["')\]]*\s+(?=["'(`[]*[\p{Lu}\p{N}`T])/gu;
	for (let match = stop.exec(text); match !== null; match = stop.exec(text)) {
		if (text[match.index] === "." && ABBREVIATION.test(text.slice(start, match.index + 1))) continue;
		spans.push([start, match.index + match[0].length]);
		start = match.index + match[0].length;
	}
	if (hasNonWhitespace(text.slice(start))) spans.push([start, text.length]);
	return spans;
};

/** The forms of a verb a text may use: `use`, `uses`, `used`, `using`. */
const verbForms = (verb: string): RegExp => {
	const stem = verb.endsWith("e") ? verb.slice(0, -1) : verb;
	const doubled = /[^aeiou][aeiou][bdgmnprt]$/.test(verb) ? `|${verb}${verb.slice(-1)}(?:ed|ing)` : "";
	const ied = verb.endsWith("y") ? `|${verb.slice(0, -1)}ie[sd]` : "";
	return new RegExp(`\\b(?:${verb}(?:s|es|d|ed|ing)?|${stem}(?:ed|ing)${doubled}${ied})\\b`, "gi");
};

/**
 * Check the prose of a Markdown text against the sentence rules. Code, HTML,
 * link destinations and markup are not prose and are never reported; a body
 * token counts as one word.
 *
 * @remarks
 * A text the parser refuses yields no findings and no words. A rule reports
 * nothing between `<!-- pluginfinity:lint-off [rule…] -->` and
 * `<!-- /pluginfinity:lint-off -->`, each on a line of its own; the opening
 * marker names the rules it turns off, or none to turn off every rule, and one
 * that is never closed runs to the end. A verb inside such a span is not a use
 * `synonym-rotation` counts.
 *
 * @public
 */
export const lintProse = (markdown: string, options: ProseOptions = {}): ProseReport => {
	const { lineOffset = 0, page = false } = options;
	const parsed = Markdown.parseResult(markdown);
	if (Result.isFailure(parsed)) return { words: 0, findings: [] };
	const quiet = quietSpans(parsed.success as unknown as Node);
	const isQuiet = (rule: ProseRule, offset: number): boolean =>
		quiet.some((span) => offset >= span.start && offset < span.end && (span.rules.size === 0 || span.rules.has(rule)));
	const lineStarts = [0];
	for (let index = 0; index < markdown.length; index++) if (markdown[index] === "\n") lineStarts.push(index + 1);
	const found: Array<ProseFinding & { readonly offset: number }> = [];
	const report = (
		rule: ProseRule,
		level: ProseFinding["level"],
		offset: number,
		match: string,
		message: string,
		text: string,
	) => {
		if (isQuiet(rule, offset)) return;
		let line = 0;
		while (line + 1 < lineStarts.length && (lineStarts[line + 1] ?? 0) <= offset) line++;
		found.push({
			rule,
			level,
			line: line + 1 + lineOffset,
			column: offset - (lineStarts[line] ?? 0) + 1,
			match,
			text,
			message,
			offset,
		});
	};

	let words = 0;
	// Where each verb of each group first appears, and the sentence it is in, so the order they are met in decides which one is reported.
	const firstUse: ReadonlyArray<Map<string, { readonly offset: number; readonly text: string }>> = SYNONYM_GROUPS.map(
		() => new Map(),
	);
	for (const run of runsOf(parsed.success as unknown as Node)) {
		const at = (index: number): number => run.offsets[Math.min(index, run.offsets.length - 1)] ?? 0;
		const spans = sentencesOf(run.text);
		// The sentence around a position of the run, as the source writes it.
		const sentence = (index: number): string => {
			const [start, end] = spans.find(([from, to]) => index >= from && index < to) ?? [0, run.text.length];
			const lead = run.text.slice(start, end).length - run.text.slice(start, end).trimStart().length;
			const last = start + run.text.slice(start, end).trimEnd().length - 1;
			return markdown
				.slice(at(start + lead), at(last) + 1)
				.replace(/\s+/g, " ")
				.trim();
		};
		words += countWords(run.text);
		for (let index = run.text.indexOf(";"); index !== -1; index = run.text.indexOf(";", index + 1)) {
			report("semicolon", "finding", at(index), ";", MESSAGES.semicolon, sentence(index));
		}
		for (const [start, end] of spans) {
			const span = run.text.slice(start, end);
			const lead = span.length - span.trimStart().length;
			const count = countWords(span);
			if (count > PROSE_SENTENCE_MAX) {
				report(
					"long-sentence",
					"finding",
					at(start + lead),
					`${count} words`,
					MESSAGES["long-sentence"],
					sentence(start + lead),
				);
			} else if (count >= JOINED_MIN) {
				const joined = JOINED.exec(span);
				if (joined !== null) {
					report(
						"joined-clauses",
						"advisory",
						at(start + joined.index),
						joined[0].replace(/\s+/g, " "),
						MESSAGES["joined-clauses"],
						sentence(start + joined.index),
					);
				}
			}
		}
		for (const match of run.text.matchAll(PASSIVE)) {
			report(
				"passive-voice",
				"advisory",
				at(match.index),
				match[0].replace(/\s+/g, " "),
				MESSAGES["passive-voice"],
				sentence(match.index),
			);
		}
		for (const match of run.text.matchAll(PERFECT)) {
			if (MODAL_BEFORE.test(run.text.slice(0, match.index))) continue;
			report(
				"present-perfect",
				"advisory",
				at(match.index),
				match[0].replace(/\s+/g, " "),
				MESSAGES["present-perfect"],
				sentence(match.index),
			);
		}
		if (page) {
			if (run.heading && LEFTOVER_HEADING.test(run.text.trim())) {
				report("merge-leftover", "finding", at(0), run.text.trim(), MESSAGES["merge-leftover"], sentence(0));
			}
			for (const match of run.text.matchAll(LEFTOVER)) {
				report(
					"merge-leftover",
					"advisory",
					at(match.index),
					match[0].replace(/\s+/g, " "),
					MESSAGES["merge-leftover"],
					sentence(match.index),
				);
			}
		}
		SYNONYM_GROUPS.forEach((group, groupIndex) => {
			for (const verb of group) {
				if (firstUse[groupIndex]?.has(verb)) continue;
				for (const match of run.text.matchAll(verbForms(verb))) {
					if (isQuiet("synonym-rotation", at(match.index))) continue;
					firstUse[groupIndex]?.set(verb, { offset: at(match.index), text: sentence(match.index) });
					break;
				}
			}
		});
	}
	for (const uses of firstUse) {
		const [kept, ...rotated] = [...uses].sort((a, b) => a[1].offset - b[1].offset);
		if (kept === undefined) continue;
		for (const [verb, use] of rotated) {
			report(
				"synonym-rotation",
				"finding",
				use.offset,
				verb,
				`"${kept[0]}" and "${verb}" name one action here. Use one of them every time.`,
				use.text,
			);
		}
	}
	const findings = found
		.sort((a, b) => a.offset - b.offset || PROSE_RULES.indexOf(a.rule) - PROSE_RULES.indexOf(b.rule))
		.map(({ offset: _offset, ...finding }) => finding);
	return { words, findings };
};
