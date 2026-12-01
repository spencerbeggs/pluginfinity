import { MarkdownDocument } from "@effected/markdown";
import { Result } from "effect";

/**
 * A relative link in a built file that leads nowhere in the build.
 *
 * @public
 */
export interface BrokenLink {
	/** One-based, in the built file. */
	readonly line: number;
	/** The destination as the built file writes it. */
	readonly destination: string;
	/** Whether the file is missing, or the file is there and the anchor is not. */
	readonly missing: "file" | "anchor";
}

/** A destination that is not a path in the build: another scheme, or a protocol-relative address. */
const EXTERNAL = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;

interface Positioned {
	readonly position?: { readonly start: { readonly line: number } };
}

/**
 * The anchor GitHub gives a heading: its text in lower case, without
 * punctuation, each space a hyphen.
 */
const slug = (text: string): string =>
	text
		.trim()
		.toLowerCase()
		.replace(/[^\p{L}\p{N}\p{M}\p{Pc} -]/gu, "")
		.replace(/ /g, "-");

/**
 * The anchors a markdown text defines: one per heading, a repeated heading
 * numbered `-1`, `-2` as GitHub does, and each `id` or `name` an HTML tag sets.
 */
const anchorsOf = (text: string): ReadonlySet<string> => {
	const anchors = new Set<string>();
	const parsed = MarkdownDocument.parseResult(text);
	if (Result.isFailure(parsed)) return anchors;
	const seen = new Map<string, number>();
	for (const heading of parsed.success.headings) {
		const base = slug(heading.text);
		const count = seen.get(base) ?? 0;
		seen.set(base, count + 1);
		anchors.add(count === 0 ? base : `${base}-${count}`);
	}
	for (const match of text.matchAll(/<[a-z][^<>]*\s(?:id|name)\s*=\s*["']([^"']+)["']/gi)) {
		anchors.add(match[1] as string);
	}
	return anchors;
};

/** Join `/`-separated segments under `dir`, or `undefined` when the path climbs out of the build. */
const resolve = (dir: string, relative: string): string | undefined => {
	const parts = dir === "" ? [] : dir.split("/");
	for (const part of relative.split("/")) {
		if (part === "" || part === ".") continue;
		if (part === "..") {
			if (parts.length === 0) return undefined;
			parts.pop();
		} else parts.push(part);
	}
	return parts.join("/");
};

/**
 * The relative links of one built markdown file that lead nowhere: to a file
 * the build does not hold, or to an anchor its target does not define.
 *
 * @remarks
 * `file` is the built file's path in the build, `/`-separated. `read` answers
 * the text of a built markdown file, `null` for a built file that is not
 * text, and `undefined` for a path the build does not hold. A destination
 * under `root`, the target's spelling of the plugin root in a body, is
 * resolved from the top of the build. A link to another scheme, and one to a
 * directory the build holds, is not checked. An anchor is checked only in a
 * `.md` target, case-insensitively.
 *
 * @public
 */
export const brokenLinks = (
	file: string,
	text: string,
	read: (path: string) => string | null | undefined,
	isDirectory: (path: string) => boolean,
	root?: string,
): ReadonlyArray<BrokenLink> => {
	const parsed = MarkdownDocument.parseResult(text);
	if (Result.isFailure(parsed)) return [];
	const dir = file.includes("/") ? file.slice(0, file.lastIndexOf("/")) : "";
	const broken: Array<BrokenLink> = [];
	const anchors = new Map<string, ReadonlySet<string>>();
	const anchorsIn = (path: string, content: string): ReadonlySet<string> => {
		const known = anchors.get(path);
		if (known !== undefined) return known;
		const found = new Set([...anchorsOf(content)].map((anchor) => anchor.toLowerCase()));
		anchors.set(path, found);
		return found;
	};
	const seen = new Set<string>();
	for (const { node, url } of parsed.success.links) {
		if (url === undefined || url === "" || EXTERNAL.test(url)) continue;
		const line = (node as Positioned).position?.start.line ?? 0;
		if (seen.has(`${line}\0${url}`)) continue;
		seen.add(`${line}\0${url}`);
		const hash = url.indexOf("#");
		const rawPath = (hash === -1 ? url : url.slice(0, hash)).split("?")[0] ?? "";
		const fragment = hash === -1 ? "" : url.slice(hash + 1);
		let decoded: string;
		try {
			decoded = decodeURIComponent(rawPath);
		} catch {
			decoded = rawPath;
		}
		const target =
			decoded === ""
				? file
				: root !== undefined && decoded.startsWith(`${root}/`)
					? resolve("", decoded.slice(root.length + 1))
					: decoded.startsWith("/") || decoded.includes("${")
						? null
						: resolve(dir, decoded);
		// An absolute path, or one under a variable this build cannot resolve, is not a path in the build.
		if (target === null) continue;
		const content = target === undefined ? undefined : target === file ? text : read(target);
		if (content === undefined) {
			if (target !== undefined && isDirectory(target)) continue;
			broken.push({ line, destination: url, missing: "file" });
			continue;
		}
		if (fragment === "" || content === null || !(target as string).toLowerCase().endsWith(".md")) continue;
		let anchor: string;
		try {
			anchor = decodeURIComponent(fragment);
		} catch {
			anchor = fragment;
		}
		if (!anchorsIn(target as string, content).has(anchor.toLowerCase())) {
			broken.push({ line, destination: url, missing: "anchor" });
		}
	}
	return broken;
};
