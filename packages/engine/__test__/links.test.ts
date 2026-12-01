import { assert, describe, it } from "@effect/vitest";
import { brokenLinks } from "../src/links.js";

const BUILD: Readonly<Record<string, string | null>> = {
	"skills/a/SKILL.md": "# A\n",
	"skills/a/references/one.md": '# One\n\n## Set it up\n\n## Set it up\n\n<a id="pinned"></a>\n',
	"skills/a/scripts/run.sh": null,
	"skills/b/references/two.md": "# Two: the `second` page!\n",
};

const check = (file: string, text: string, root?: string) =>
	brokenLinks(
		file,
		text,
		(path) => BUILD[path],
		(dir) => Object.keys(BUILD).some((path) => path.startsWith(`${dir}/`)),
		root,
	).map(({ line, destination, missing }) => `${line} ${destination} ${missing}`);

describe("brokenLinks", () => {
	it("finds nothing in links that resolve: a file, a directory, an anchor and another scheme", () => {
		const text = [
			"[one](references/one.md) and [dir](references/) and [script](scripts/run.sh#L3).",
			"[anchor](references/one.md#set-it-up), [second](references/one.md#set-it-up-1), [html](references/one.md#pinned).",
			"[up](../b/references/two.md#two-the-second-page) [web](https://example.com/x.md#nope) [mail](mailto:a@b.c)",
			"[here](#local-heading)",
			"",
			"## Local heading",
			"",
		].join("\n");
		assert.deepStrictEqual(check("skills/a/SKILL.md", text), []);
	});

	it("reports a missing file and a missing anchor, each with its line and the destination as written", () => {
		const text = [
			"# Title",
			"",
			"[gone](references/gone.md), [bad](references/one.md#nope) and [self](#nowhere).",
			"",
			"[out](../../../outside.md)",
			"",
		].join("\n");
		assert.deepStrictEqual(check("skills/a/SKILL.md", text), [
			"3 references/gone.md file",
			"3 references/one.md#nope anchor",
			"3 #nowhere anchor",
			"5 ../../../outside.md file",
		]);
	});

	it("resolves from the file's own directory", () => {
		assert.deepStrictEqual(
			check("skills/a/references/one.md", "[two](../../b/references/two.md) [skill](../SKILL.md)\n"),
			[],
		);
		assert.deepStrictEqual(check("skills/a/references/one.md", "[one](references/one.md)\n"), [
			"1 references/one.md file",
		]);
	});

	it("resolves a destination under the plugin root's spelling from the top of the build", () => {
		const root = "${CLAUDE_PLUGIN_ROOT}";
		const text =
			"[two](${CLAUDE_PLUGIN_ROOT}/skills/b/references/two.md#nope) [gone](${CLAUDE_PLUGIN_ROOT}/skills/c/SKILL.md)\n";
		assert.deepStrictEqual(check("agents/x.md", text, root), [
			"1 ${CLAUDE_PLUGIN_ROOT}/skills/b/references/two.md#nope anchor",
			"1 ${CLAUDE_PLUGIN_ROOT}/skills/c/SKILL.md file",
		]);
	});

	it("leaves an absolute path, another variable and a link inside code alone", () => {
		const text = "[abs](/etc/hosts) [var](${OTHER}/x.md) `[code](gone.md)`\n\n```md\n[fenced](gone.md)\n```\n";
		assert.deepStrictEqual(check("skills/a/SKILL.md", text, "${CLAUDE_PLUGIN_ROOT}"), []);
	});
});
