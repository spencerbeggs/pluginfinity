import { NodeServices } from "@effect/platform-node";
import { assert, describe, layer } from "@effect/vitest";
import { Effect } from "effect";
import { lint } from "../src/index.js";
import { writeTree } from "./utils/tree.js";

const CONFIG = `export default { name: "lint-plugin", description: "Fixture plugin.", claude: true, copilot: true };\n`;

const SKILL = [
	"---",
	"name: alpha",
	"description: Use when testing; the frontmatter is not prose.",
	"---",
	"",
	"# Alpha",
	"",
	"Run the build; read the notes.",
	"",
].join("\n");

const AGENT = ["---", "name: helper", "description: Helps.", "---", "", "The file is copied.", ""].join("\n");

describe("lint", () => {
	layer(NodeServices.layer)((it) => {
		it.effect("checks each skill body, each other .md file of a skill and each agent body, sorted by path", () =>
			Effect.gen(function* () {
				const root = yield* writeTree({
					"pluginfinity.config.ts": CONFIG,
					"skills/alpha/SKILL.md": SKILL,
					"skills/alpha/references/deep.md": "# Deep\n\nOne; two.\n",
					"skills/alpha/scripts/run.sh": "echo one; echo two\n",
					"agents/helper.md": AGENT,
				});
				const files = yield* lint({ selection: { _tag: "Nearest", start: root } });
				assert.deepStrictEqual(
					files.map((file) => ({
						path: file.path,
						words: file.words,
						findings: file.findings.map(({ rule, level, line, column }) => `${rule} ${level} ${line}:${column}`),
					})),
					[
						{ path: "agents/helper.md", words: 4, findings: ["passive-voice advisory 6:10"] },
						{ path: "skills/alpha/SKILL.md", words: 7, findings: ["semicolon finding 8:14"] },
						{ path: "skills/alpha/references/deep.md", words: 3, findings: ["semicolon finding 3:4"] },
					],
				);
				assert.isTrue(files.every((file) => file.config.endsWith("pluginfinity.config.ts")));
			}),
		);

		it.effect("a plugin with no skills or agents has nothing to check", () =>
			Effect.gen(function* () {
				const root = yield* writeTree({ "pluginfinity.config.ts": CONFIG });
				assert.deepStrictEqual(yield* lint({ selection: { _tag: "Nearest", start: root } }), []);
			}),
		);

		it.effect("a missing config is the same finding every command reports", () =>
			Effect.gen(function* () {
				const root = yield* writeTree({ "notes.txt": "nothing" });
				const error = yield* Effect.flip(lint({ selection: { _tag: "Nearest", start: root } }));
				assert.strictEqual(error._tag, "ConfigNotFound");
			}),
		);
	});
});
