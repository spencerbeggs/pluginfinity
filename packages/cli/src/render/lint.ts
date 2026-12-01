// The lint result, drawn for its audience: one line per finding under each
// file for people, the whole report for agents and CI.

import type { FileLint, ProseFinding } from "@pluginfinity/engine";

/** The counts a lint run comes to. */
export interface LintTotals {
	readonly files: number;
	readonly words: number;
	/** Findings that rest on something that can be pointed at. */
	readonly findings: number;
	/** Findings that rest on a pattern that is sometimes wrong. */
	readonly advisories: number;
}

const count = (file: FileLint, level: ProseFinding["level"]): number =>
	file.findings.filter((finding) => finding.level === level).length;

/** The totals over every file. */
export const lintTotals = (files: ReadonlyArray<FileLint>): LintTotals => ({
	files: files.length,
	words: files.reduce((sum, file) => sum + file.words, 0),
	findings: files.reduce((sum, file) => sum + count(file, "finding"), 0),
	advisories: files.reduce((sum, file) => sum + count(file, "advisory"), 0),
});

/**
 * The lines a person reads: each file that has something to show, its
 * findings as `line:column rule match`, and a closing total. Advisories are
 * counted on the file's line and listed only when `advisory` is set.
 */
export const lintLines = (files: ReadonlyArray<FileLint>, advisory: boolean): ReadonlyArray<string> => {
	const lines: Array<string> = [];
	for (const file of files) {
		const shown = file.findings.filter((finding) => advisory || finding.level === "finding");
		const advisories = count(file, "advisory");
		if (shown.length === 0 && advisories === 0) continue;
		lines.push(
			`${file.path}: ${count(file, "finding")} findings, ${advisories} advisory, ${file.words} words, ${lintDensity(file)} findings per 1,000 words`,
			...shown.map(
				(finding) =>
					`  ${finding.line}:${finding.column} ${finding.rule} ${finding.match}${finding.level === "advisory" ? " (advisory)" : ""}`,
			),
		);
	}
	const totals = lintTotals(files);
	lines.push(
		`${totals.findings} findings and ${totals.advisories} advisory in ${totals.files} files, ${totals.words} words`,
	);
	return lines;
};

/** Findings, advisories left out, for each 1,000 words of prose, to one decimal place. */
export const lintDensity = (file: FileLint): number =>
	file.words === 0 ? 0 : Math.round((count(file, "finding") / file.words) * 10000) / 10;

/** One file's JSON shape, with its density: findings for each 1,000 words. */
export const lintJson = (file: FileLint) => ({
	config: file.config,
	path: file.path,
	words: file.words,
	density: lintDensity(file),
	findings: file.findings,
});
