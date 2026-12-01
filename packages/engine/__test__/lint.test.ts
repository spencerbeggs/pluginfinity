import { execFileSync } from "node:child_process";
import { NodeServices } from "@effect/platform-node";
import { assert, describe, layer } from "@effect/vitest";
import { Effect, FileSystem } from "effect";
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

		it.effect("checks a page for merge leftovers, and a SKILL.md and an agent for none", () =>
			Effect.gen(function* () {
				const root = yield* writeTree({
					"pluginfinity.config.ts": CONFIG,
					"skills/alpha/SKILL.md": SKILL.replace("Run the build; read the notes.", "Load this skill first."),
					"skills/alpha/references/deep.md": "# Deep\n\nLoad this skill first.\n\n## Related skills\n",
					"agents/helper.md": AGENT.replace("The file is copied.", "Load this skill first."),
				});
				const files = yield* lint({ selection: { _tag: "Nearest", start: root } });
				assert.deepStrictEqual(
					files.map((file) => [file.path, file.findings.map(({ rule, text }) => `${rule}: ${text}`)]),
					[
						["agents/helper.md", []],
						["skills/alpha/SKILL.md", []],
						[
							"skills/alpha/references/deep.md",
							["merge-leftover: Load this skill first.", "merge-leftover: Related skills"],
						],
					],
				);
			}),
		);

		it.effect("with changed, checks only the files that differ from HEAD or are untracked", () =>
			Effect.gen(function* () {
				const root = yield* writeTree({
					"pluginfinity.config.ts": CONFIG,
					"skills/alpha/SKILL.md": SKILL,
					"skills/alpha/references/deep.md": "# Deep\n\nOne; two.\n",
					"agents/helper.md": AGENT,
				});
				const git = (...args: ReadonlyArray<string>) =>
					execFileSync("git", ["-C", root, "-c", "user.name=t", "-c", "user.email=t@example.com", ...args]);
				git("init", "--quiet");
				git("add", ".");
				git("commit", "--quiet", "--no-verify", "--no-gpg-sign", "-m", "first");
				const paths = () =>
					lint({ selection: { _tag: "Nearest", start: root }, changed: true }).pipe(
						Effect.map((files) => files.map((file) => file.path)),
					);
				assert.deepStrictEqual(yield* paths(), []);
				const fs = yield* FileSystem.FileSystem;
				yield* fs.writeFileString(`${root}/skills/alpha/references/deep.md`, "# Deep\n\nThree; four.\n");
				yield* fs.writeFileString(`${root}/skills/alpha/references/new.md`, "# New\n");
				git("add", "skills/alpha/references/deep.md");
				assert.deepStrictEqual(yield* paths(), ["skills/alpha/references/deep.md", "skills/alpha/references/new.md"]);
			}),
		);

		it.effect("with changed, a plugin outside a git repository is a finding", () =>
			Effect.gen(function* () {
				const root = yield* writeTree({ "pluginfinity.config.ts": CONFIG, "skills/alpha/SKILL.md": SKILL });
				const error = yield* Effect.flip(lint({ selection: { _tag: "Nearest", start: root }, changed: true }));
				assert.strictEqual(error._tag, "ChangesUnknown");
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
