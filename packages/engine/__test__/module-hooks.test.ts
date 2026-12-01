import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { NodeServices } from "@effect/platform-node";
import { assert, describe, it, layer } from "@effect/vitest";
import { COPILOT } from "@pluginfinity/targets";
import { Effect, FileSystem, Path } from "effect";
import { MODULE_DISPATCH, build } from "../src/index.js";
import { GUARD, moduleConfig, modulePlugin } from "./utils/module-plugin.js";

const nearest = (start: string) => ({ _tag: "Nearest", start }) as const;

const preToolUse = (command: string) =>
	JSON.stringify({
		session_id: "s",
		cwd: "/tmp",
		hook_event_name: "PreToolUse",
		tool_name: "Bash",
		tool_input: { command },
		tool_use_id: "u",
	});

describe("build with module hooks", () => {
	layer(NodeServices.layer)((it) => {
		it.effect("bundles the module into one file each target ships, which runs with no node_modules", () =>
			Effect.gen(function* () {
				const fs = yield* FileSystem.FileSystem;
				const path = yield* Path.Path;
				const root = yield* modulePlugin(moduleConfig({ matcher: "Bash", module: "hooks/guard.ts" }), {
					"hooks/guard.ts": GUARD,
				});
				const builds = yield* build({ selection: nearest(root), targets: [], check: false });
				for (const entry of builds) {
					assert.include(entry.plan.added, "hooks/guard.mjs");
					assert.notInclude(entry.plan.added, "hooks/guard.mjs.map");
					assert.notInclude(entry.plan.added, "hooks/guard.ts");
				}
				const away = mkdtempSync(join(tmpdir(), "pf-bundle-"));
				copyFileSync(path.join(root, "builds/claude/hooks/guard.mjs"), join(away, "guard.mjs"));
				const run = spawnSync("node", [join(away, "guard.mjs")], {
					input: preToolUse("rm -rf /"),
					encoding: "utf8",
					env: { PATH: process.env.PATH, HOME: away, PLUGINFINITY_HOST: "claude", PLUGINFINITY_EVENT: "PreToolUse" },
				});
				assert.strictEqual(run.status, 0, run.stderr);
				assert.include(run.stdout, '"permissionDecision":"deny"');
				assert.include(run.stdout, '"permissionDecisionReason":"no rm"');
				const facts = JSON.parse(
					yield* fs.readFileString(path.join(root, "builds/copilot/lib/pluginfinity/facts.json")),
				);
				assert.strictEqual(facts.schema, 1);
			}),
		);

		it.effect("builds the same bytes twice, so --check passes after a build", () =>
			Effect.gen(function* () {
				const fs = yield* FileSystem.FileSystem;
				const path = yield* Path.Path;
				const root = yield* modulePlugin(moduleConfig({ matcher: "Bash", module: "hooks/guard.ts" }), {
					"hooks/guard.ts": GUARD,
				});
				yield* build({ selection: nearest(root), targets: [], check: false });
				const first = yield* fs.readFileString(path.join(root, "builds/claude/hooks/guard.mjs"));
				const checked = yield* build({ selection: nearest(root), targets: [], check: true });
				assert.isTrue(checked.every((entry) => entry.plan.clean));
				assert.strictEqual(yield* fs.readFileString(path.join(root, "builds/copilot/hooks/guard.mjs")), first);
			}),
		);

		it.effect("writes each host a node dispatch carrying the entry facts", () =>
			Effect.gen(function* () {
				const fs = yield* FileSystem.FileSystem;
				const path = yield* Path.Path;
				const root = yield* modulePlugin(moduleConfig({ matcher: "Bash", module: "hooks/guard.ts" }), {
					"hooks/guard.ts": GUARD,
				});
				yield* build({ selection: nearest(root), targets: [], check: false });
				const claude = JSON.parse(yield* fs.readFileString(path.join(root, "builds/claude/hooks/hooks.json")));
				const handler = claude.hooks.PreToolUse[0].hooks[0];
				assert.strictEqual(handler.command, "env");
				assert.includeMembers(handler.args, ["PLUGINFINITY_HOST=claude", "PLUGINFINITY_PLUGIN=moduled", "sh", "-c"]);
				assert.include(handler.args, MODULE_DISPATCH);
				// biome-ignore lint/suspicious/noTemplateCurlyInString: the host placeholder, written literally
				assert.include(handler.args, "${CLAUDE_PLUGIN_ROOT}/hooks/guard.mjs");
				const copilot = yield* fs.readFileString(path.join(root, "builds/copilot", COPILOT.hooks.path));
				assert.include(copilot, "guard.mjs");
				assert.include(copilot, '"PLUGINFINITY_HOST": "copilot"');
			}),
		);

		it.effect("runs the build's load probe without the caller's environment", () =>
			Effect.gen(function* () {
				const root = yield* modulePlugin(moduleConfig({ matcher: "Bash", module: "hooks/guard.ts" }), {
					"hooks/guard.ts": `if (process.env.PF_TEST_SECRET !== undefined) throw new Error("saw the secret");\n${GUARD}`,
				});
				process.env.PF_TEST_SECRET = "hunter2";
				const built = yield* build({ selection: nearest(root), targets: [], check: false }).pipe(
					Effect.ensuring(Effect.sync(() => delete process.env.PF_TEST_SECRET)),
				);
				assert.lengthOf(built, 2);
			}),
		);

		const problems: ReadonlyArray<readonly [string, string, Record<string, unknown>, Record<string, string>, string?]> =
			[
				["missing", "a module that does not exist", { matcher: "Bash", module: "hooks/nope.ts" }, {}],
				[
					"no-hooks-package",
					"a plugin with no @pluginfinity/hooks",
					{ matcher: "Bash", module: "hooks/guard.ts" },
					{ "hooks/guard.ts": GUARD },
					"none",
				],
				[
					"version-mismatch",
					"another release of @pluginfinity/hooks",
					{ matcher: "Bash", module: "hooks/guard.ts" },
					{ "hooks/guard.ts": GUARD },
					"9.9.9",
				],
				[
					"load-failed",
					"a module whose top level throws",
					{ matcher: "Bash", module: "hooks/guard.ts" },
					{ "hooks/guard.ts": `throw new Error("at load");\nexport default 1;\n` },
				],
				[
					"load-failed",
					"a module with no module hook as its default export",
					{ matcher: "Bash", module: "hooks/guard.ts" },
					{ "hooks/guard.ts": "export default { event: 'PreToolUse' };\n" },
				],
				[
					"wrong-event",
					"a PostToolUse module on a PreToolUse entry",
					{ matcher: "Bash", module: "hooks/guard.ts" },
					{
						"hooks/guard.ts":
							'import { Hook } from "@pluginfinity/hooks";\nexport default Hook.PostToolUse.make(() => Hook.noop());\n',
					},
				],
				[
					"tool-not-matched",
					"a module typed for Read on a Bash entry",
					{ matcher: "Bash", module: "hooks/guard.ts" },
					{
						"hooks/guard.ts":
							'import { Hook } from "@pluginfinity/hooks";\nexport default Hook.PreToolUse.make({ tool: "Read" }, () => Hook.noop());\n',
					},
				],
				[
					"too-large",
					"a bundle over maxBytes",
					{ matcher: "Bash", module: "hooks/guard.ts", maxBytes: 100 },
					{ "hooks/guard.ts": GUARD },
				],
			];
		for (const [problem, label, entry, files, hooks] of problems) {
			it.effect(`${label} is ModuleHookInvalid (${problem})`, () =>
				Effect.gen(function* () {
					const root = yield* modulePlugin(moduleConfig(entry), files, hooks ?? "link");
					const error = yield* Effect.flip(build({ selection: nearest(root), targets: [], check: false }));
					assert.strictEqual(error._tag, "ModuleHookInvalid");
					assert.strictEqual((error as { problem?: string }).problem, problem);
				}),
			);
		}
	});
});

describe("MODULE_DISPATCH", () => {
	const dispatch = (env: Record<string, string>, root: string) =>
		spawnSync("/bin/sh", ["-c", MODULE_DISPATCH, `${root}/hooks/guard.mjs`, root], {
			input: preToolUse("ls"),
			encoding: "utf8",
			env,
		});

	it("fails open without node on PATH, and exits 1 when the entry fails closed", () => {
		const root = mkdtempSync(join(tmpdir(), "pf-dispatch-"));
		assert.strictEqual(dispatch({ PATH: "/nonexistent" }, root).status, 0);
		assert.strictEqual(dispatch({ PATH: "/nonexistent", PLUGINFINITY_FAIL_CLOSED: "1" }, root).status, 1);
	});

	it("runs the bundle from a root holding a space and a dollar sign", () => {
		const root = mkdtempSync(join(tmpdir(), "pf dispatch $x "));
		mkdirSync(join(root, "hooks"));
		writeFileSync(join(root, "hooks/guard.mjs"), 'process.stdout.write(process.env.PLUGINFINITY_ROOT + "\\n");\n');
		const run = dispatch({ PATH: process.env.PATH ?? "" }, root);
		assert.strictEqual(run.status, 0, run.stderr);
		assert.strictEqual(run.stdout, `${root}\n`);
	});
});
