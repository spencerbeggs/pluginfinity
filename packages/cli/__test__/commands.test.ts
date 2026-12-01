import { NodeServices } from "@effect/platform-node";
import { assert, describe, it, layer } from "@effect/vitest";
import { Effect } from "effect";
import { BOTH_TARGETS, NOTED_TREE, ONLY_COPILOT, PACKAGE_JSON } from "./fixtures/configs.js";
import { runCli } from "./utils/run.js";
import { writeTree } from "./utils/tree.js";

const FLAGS: ReadonlyArray<readonly [args: ReadonlyArray<string>, flags: ReadonlyArray<string>]> = [
	[["init"], ["--layout", "--name", "--pm", "--target", "--no-changesets", "--no-ci", "--yes"]],
	[
		["plugin", "add"],
		["--target", "--dir"],
	],
	[["build"], ["--target", "--all", "--check", "--config", "--report"]],
	[["validate"], ["--target", "--all", "--config", "--no-host", "--report"]],
	[["doctor"], ["--all", "--config", "--strict"]],
	[["lint"], ["--all", "--config", "--max", "--changed", "--advisory"]],
];

describe("every command's help", () => {
	for (const [args, flags] of FLAGS) {
		it.effect(`${args.join(" ")} --help lists ${flags.join(" ")}`, () =>
			Effect.gen(function* () {
				const result = yield* runCli([...args, "--help"]);
				assert.strictEqual(result.code, 0);
				const help = result.stdout.join("\n");
				for (const flag of flags) assert.include(help, flag);
			}),
		);
	}

	it.effect("a bare plugin group prints its help and exits 0", () =>
		Effect.gen(function* () {
			const result = yield* runCli(["plugin"]);
			assert.strictEqual(result.code, 0);
			assert.include(result.stdout.join("\n"), "add");
		}),
	);
});

describe("usage errors exit 64", () => {
	const cases: ReadonlyArray<readonly [string, ReadonlyArray<string>]> = [
		["an unknown --target id", ["build", "--target", "vscode"]],
		["an unknown --layout", ["init", "--layout", "flat"]],
		["an unknown --pm", ["init", "--pm", "deno"]],
		["build --config with --all", ["build", "--config", "pluginfinity.config.ts", "--all"]],
		["validate --config with --all", ["validate", "--config", "pluginfinity.config.ts", "--all"]],
		["doctor --config with --all", ["doctor", "--config", "pluginfinity.config.ts", "--all"]],
		["init --name that is not kebab-case", ["init", "--name", "My Plugin"]],
		["plugin add with a name that is not kebab-case", ["plugin", "add", "My_Plugin"]],
		["plugin add with no name", ["plugin", "add"]],
	];
	for (const [label, args] of cases) {
		it.effect(label, () =>
			Effect.gen(function* () {
				const result = yield* runCli(args);
				assert.strictEqual(result.code, 64);
			}),
		);
	}
});

describe("stubs stop with NotImplemented (exit 1)", () => {
	const cases: ReadonlyArray<readonly [string, ReadonlyArray<string>]> = [
		["init with defaults", ["init"]],
		[
			"init with every flag",
			[
				"init",
				"site",
				"--layout",
				"plugins",
				"--name",
				"my-plugin",
				"--pm",
				"bun",
				"--target",
				"claude",
				"--target",
				"copilot",
				"--no-changesets",
				"--no-ci",
				"--yes",
			],
		],
		["plugin add", ["plugin", "add", "my-plugin", "--target", "claude", "--dir", "plugins/mine"]],
	];
	for (const [label, args] of cases) {
		it.effect(label, () =>
			Effect.gen(function* () {
				const result = yield* runCli(args);
				assert.strictEqual(result.code, 1);
				assert.isTrue(result.stderr.some((line) => line.includes("NotImplemented")));
			}),
		);
	}
});

describe("build and validate", () => {
	layer(NodeServices.layer)((it) => {
		it.effect("build prints one line per target with what it wrote, exit 0", () =>
			Effect.gen(function* () {
				const cwd = yield* writeTree({ "pluginfinity.config.ts": BOTH_TARGETS, "package.json": PACKAGE_JSON });
				const result = yield* runCli(["build", "--human"], { cwd });
				assert.strictEqual(result.code, 0);
				assert.deepStrictEqual(result.stdout, [
					`✓ claude: ${cwd}/builds/claude (3 added, 0 changed, 0 removed)`,
					`✓ copilot: ${cwd}/builds/copilot (3 added, 0 changed, 0 removed)`,
				]);
			}),
		);

		it.effect("build --check before any build is BuildStale, exit 1", () =>
			Effect.gen(function* () {
				const cwd = yield* writeTree({ "pluginfinity.config.ts": BOTH_TARGETS, "package.json": PACKAGE_JSON });
				const result = yield* runCli(["build", "--check", "--human"], { cwd });
				assert.strictEqual(result.code, 1);
				assert.include(result.stderr[0] ?? "", "builds are out of date");
				assert.include(result.stderr[1] ?? "", "pluginfinity build");
			}),
		);

		it.effect("build --agent prints one JSON object listing each target's files", () =>
			Effect.gen(function* () {
				const cwd = yield* writeTree({ "pluginfinity.config.ts": BOTH_TARGETS, "package.json": PACKAGE_JSON });
				const result = yield* runCli(["build", "--target", "claude", "--agent"], { cwd });
				assert.strictEqual(result.code, 0);
				const report = JSON.parse(result.stdout[0] ?? "");
				assert.strictEqual(report.ok, true);
				assert.deepStrictEqual(report.builds[0].added, [
					".claude-plugin/plugin.json",
					"lib/pluginfinity/host.sh",
					"lib/pluginfinity/log.sh",
				]);
			}),
		);

		it.effect("build prints each component's notes on one line under its target", () =>
			Effect.gen(function* () {
				const cwd = yield* writeTree(NOTED_TREE);
				const result = yield* runCli(["build", "--human"], { cwd });
				assert.strictEqual(result.code, 0);
				const copilot = result.stdout.findIndex((line) => line.startsWith("✓ copilot:"));
				assert.deepStrictEqual(result.stdout.slice(0, copilot).length, 1, "claude has no notes");
				assert.deepStrictEqual(result.stdout.slice(copilot + 1), [
					"  · agents/x.md: dropped color, maxTurns",
					"  · skills/s/SKILL.md: degraded paths; tool-dropped ToolSearch",
					"  · config: dropped lspServers.md.diagnostics; hook-omitted Setup",
				]);
			}),
		);

		it.effect("build --check prints the same notes under its up-to-date line", () =>
			Effect.gen(function* () {
				const cwd = yield* writeTree(NOTED_TREE);
				yield* runCli(["build"], { cwd });
				const result = yield* runCli(["build", "--check", "--target", "copilot", "--human"], { cwd });
				assert.strictEqual(result.code, 0);
				assert.deepStrictEqual(result.stdout, [
					`✓ copilot: ${cwd}/builds/copilot is up to date`,
					"  · agents/x.md: dropped color, maxTurns",
					"  · skills/s/SKILL.md: degraded paths; tool-dropped ToolSearch",
					"  · config: dropped lspServers.md.diagnostics; hook-omitted Setup",
				]);
			}),
		);

		it.effect("build --agent lists each build's notes, without repeating the target", () =>
			Effect.gen(function* () {
				const cwd = yield* writeTree(NOTED_TREE);
				const result = yield* runCli(["build", "--agent"], { cwd });
				assert.strictEqual(result.code, 0);
				assert.strictEqual(result.stdout.length, 1);
				const report = JSON.parse(result.stdout[0] ?? "");
				assert.deepStrictEqual(report.builds[0].notes, []);
				assert.strictEqual(report.builds[1].target, "copilot");
				assert.deepStrictEqual(report.builds[1].notes[0], { path: "agents/x.md", kind: "dropped", name: "color" });
				assert.strictEqual(report.builds[1].notes.length, 6);
			}),
		);

		it.effect("build and validate give every count to an agent, and to a person who asks with --report", () =>
			Effect.gen(function* () {
				const cwd = yield* writeTree(LINTED_TREE);
				const plain = yield* runCli(["build", "--target", "claude", "--human"], { cwd });
				assert.strictEqual(plain.stdout.length, 1);
				const expected = [
					"  = listing: 17 of 3000 characters in 1 of 8 model-invocable skills",
					"  = skills/alpha: listing 17 of 300 characters, 6 of 500 lines, 10 words",
				];
				const human = yield* runCli(["build", "--target", "claude", "--report", "--human"], { cwd });
				assert.deepStrictEqual(human.stdout.slice(1), expected);
				const validated = yield* runCli(["validate", "--no-host", "--target", "claude", "--report", "--human"], {
					cwd,
				});
				assert.deepStrictEqual(validated.stdout.slice(1), expected);
				const agent = yield* runCli(["build", "--target", "claude", "--agent"], { cwd });
				assert.deepStrictEqual(JSON.parse(agent.stdout[0] ?? "").builds[0].counts, {
					listing: { skills: 1, characters: 17 },
					skills: [{ name: "alpha", listed: true, listing: 17, lines: 6, words: 10 }],
					agents: [],
				});
			}),
		);

		it.effect("validate prints the notes for people and lists them for an agent", () =>
			Effect.gen(function* () {
				const cwd = yield* writeTree(NOTED_TREE);
				yield* runCli(["build"], { cwd });
				const human = yield* runCli(["validate", "--no-host", "--target", "copilot", "--human"], { cwd });
				assert.strictEqual(human.code, 0);
				assert.deepStrictEqual(human.stdout.slice(1), [
					"  · agents/x.md: dropped color, maxTurns",
					"  · skills/s/SKILL.md: degraded paths; tool-dropped ToolSearch",
					"  · config: dropped lspServers.md.diagnostics; hook-omitted Setup",
				]);
				const agent = yield* runCli(["validate", "--no-host", "--target", "copilot", "--agent"], { cwd });
				const report = JSON.parse(agent.stdout[0] ?? "");
				assert.strictEqual(report.validations[0].target, "copilot");
				assert.deepStrictEqual(report.validations[0].notes[5], { path: "config", kind: "hook-omitted", name: "Setup" });
			}),
		);

		it.effect("validate --no-host after a build passes, exit 0", () =>
			Effect.gen(function* () {
				const cwd = yield* writeTree({ "pluginfinity.config.ts": BOTH_TARGETS, "package.json": PACKAGE_JSON });
				yield* runCli(["build"], { cwd });
				const result = yield* runCli(["validate", "--no-host", "--human"], { cwd });
				assert.strictEqual(result.code, 0);
				assert.strictEqual(result.stdout.length, 2);
			}),
		);

		it.effect("[path] is resolved against the launch directory", () =>
			Effect.gen(function* () {
				const cwd = yield* writeTree({
					"plugins/a/pluginfinity.config.ts": BOTH_TARGETS,
					"plugins/a/package.json": PACKAGE_JSON,
				});
				const result = yield* runCli(["build", "plugins/a", "--human"], { cwd });
				assert.strictEqual(result.code, 0);
				assert.include(result.stdout[0] ?? "", `${cwd}/plugins/a/builds/claude`);
			}),
		);

		it.effect("no config is a finding for people: message and remediation on stderr, exit 1", () =>
			Effect.gen(function* () {
				const cwd = yield* writeTree({ "README.md": "" });
				const result = yield* runCli(["build"], { cwd });
				assert.strictEqual(result.code, 1);
				assert.deepStrictEqual(result.stdout, []);
				assert.include(result.stderr[0] ?? "", "no pluginfinity.config");
				assert.include(result.stderr[1] ?? "", "--config");
			}),
		);

		it.effect("no config is one JSON object on stdout for an agent, exit 1", () =>
			Effect.gen(function* () {
				const cwd = yield* writeTree({ "README.md": "" });
				const result = yield* runCli(["build", "--agent"], { cwd });
				assert.strictEqual(result.code, 1);
				assert.strictEqual(result.stdout.length, 1);
				const report = JSON.parse(result.stdout[0] ?? "");
				assert.strictEqual(report.ok, false);
				assert.strictEqual(report.error.tag, "ConfigNotFound");
				assert.isString(report.error.remediation.hint);
			}),
		);

		it.effect("a --target the config does not enable is a finding naming the config file", () =>
			Effect.gen(function* () {
				const cwd = yield* writeTree({ "pluginfinity.config.ts": ONLY_COPILOT });
				const result = yield* runCli(["validate", "--target", "claude"], { cwd });
				assert.strictEqual(result.code, 1);
				assert.include(result.stderr[0] ?? "", `${cwd}/pluginfinity.config.ts does not enable target "claude"`);
			}),
		);

		it.effect("a [path] that does not exist is a usage error, not a walk to a config above it", () =>
			Effect.gen(function* () {
				const cwd = yield* writeTree({ "pluginfinity.config.ts": BOTH_TARGETS });
				const result = yield* runCli(["build", "no-such-dir"], { cwd });
				assert.strictEqual(result.code, 64);
			}),
		);

		it.effect("a --config file that does not exist says so, with a hint to check the path", () =>
			Effect.gen(function* () {
				const cwd = yield* writeTree({ "README.md": "" });
				const result = yield* runCli(["build", "--config", "nope.ts", "--human"], { cwd });
				assert.strictEqual(result.code, 1);
				assert.deepStrictEqual(result.stdout, []);
				assert.include(result.stderr[0] ?? "", `config file ${cwd}/nope.ts does not exist`);
				assert.include(result.stderr[1] ?? "", "Check the path");
				assert.notInclude(result.stderr.join("\n"), "name the file with --config");
			}),
		);

		it.effect("a relative --config resolves against the launch directory", () =>
			Effect.gen(function* () {
				const cwd = yield* writeTree({
					"plugins/a/pluginfinity.config.ts": BOTH_TARGETS,
					"plugins/a/package.json": PACKAGE_JSON,
				});
				const result = yield* runCli(["build", "--config", "plugins/a/pluginfinity.config.ts", "--human"], { cwd });
				assert.strictEqual(result.code, 0);
				assert.include(result.stdout[0] ?? "", `${cwd}/plugins/a/builds/claude`);
			}),
		);
	});
});

const LINTED_TREE = {
	"pluginfinity.config.ts": BOTH_TARGETS,
	"package.json": PACKAGE_JSON,
	"skills/alpha/SKILL.md":
		"---\nname: alpha\ndescription: Use when testing.\n---\n\nRun the build; read the notes. The file is copied.\n",
};

describe("lint", () => {
	layer(NodeServices.layer)((it) => {
		it.effect("prints each file's findings and a total for people, counting advisories, exit 0", () =>
			Effect.gen(function* () {
				const cwd = yield* writeTree(LINTED_TREE);
				const result = yield* runCli(["lint", "--human"], { cwd });
				assert.strictEqual(result.code, 0);
				assert.deepStrictEqual(result.stdout, [
					"skills/alpha/SKILL.md: 1 findings, 1 advisory, 10 words, 100 findings per 1,000 words",
					"  6:14 semicolon ;",
					"1 findings and 1 advisory in 1 files, 10 words",
				]);
			}),
		);

		it.effect("--advisory lists the advisory findings too", () =>
			Effect.gen(function* () {
				const cwd = yield* writeTree(LINTED_TREE);
				const result = yield* runCli(["lint", "--advisory", "--human"], { cwd });
				assert.include(result.stdout, "  6:41 passive-voice is copied (advisory)");
			}),
		);

		it.effect("prints one JSON object for an agent, with every finding and the totals", () =>
			Effect.gen(function* () {
				const cwd = yield* writeTree(LINTED_TREE);
				const result = yield* runCli(["lint", "--agent"], { cwd });
				assert.strictEqual(result.code, 0);
				const report = JSON.parse(result.stdout.join("\n"));
				assert.strictEqual(report.ok, true);
				assert.deepStrictEqual(report.totals, { files: 1, words: 10, findings: 1, advisories: 1 });
				assert.strictEqual(report.max, null);
				assert.strictEqual(report.files[0].path, "skills/alpha/SKILL.md");
				assert.strictEqual(report.files[0].density, 100);
				assert.strictEqual(report.files[0].findings[0].text, "Run the build; read the notes.");
				assert.deepStrictEqual(
					report.files[0].findings.map((finding: { rule: string }) => finding.rule),
					["semicolon", "passive-voice"],
				);
			}),
		);

		it.effect("--max exits 1 only when findings exceed it, and never counts advisories", () =>
			Effect.gen(function* () {
				const cwd = yield* writeTree(LINTED_TREE);
				const over = yield* runCli(["lint", "--max", "0", "--agent"], { cwd });
				assert.strictEqual(over.code, 1);
				assert.strictEqual(JSON.parse(over.stdout.join("\n")).ok, false);
				const within = yield* runCli(["lint", "--max", "1", "--agent"], { cwd });
				assert.strictEqual(within.code, 0);
			}),
		);

		it.effect("a negative --max is a usage error, exit 64", () =>
			Effect.gen(function* () {
				const cwd = yield* writeTree(LINTED_TREE);
				const result = yield* runCli(["lint", "--max", "-1"], { cwd });
				assert.strictEqual(result.code, 64);
			}),
		);
	});
});
