import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { NodeServices } from "@effect/platform-node";
import { assert, describe, it } from "@effect/vitest";
import { FACTS_SCHEMA_VERSION, decodeFacts } from "@pluginfinity/core/contract";
import { Effect, Option } from "effect";
import type { HookContextOptions } from "../src/runtime/context.js";
import { HookContext } from "../src/runtime/context.js";
import { logLine } from "../src/runtime/log.js";
import { tempDir } from "./utils/temp.js";

const context = (options: Partial<HookContextOptions> & { readonly root: string }) =>
	HookContext.make({
		host: "claude",
		event: "PreToolUse",
		input: {},
		env: { XDG_STATE_HOME: join(options.root, "state"), PLUGINFINITY_PLUGIN: "fixture" },
		cwd: options.root,
		script: "guard.mjs",
		...options,
	}).pipe(Effect.provide(NodeServices.layer));

const writeFacts = (pluginRoot: string, facts: unknown): void => {
	mkdirSync(join(pluginRoot, "lib", "pluginfinity"), { recursive: true });
	writeFileSync(join(pluginRoot, "lib", "pluginfinity", "facts.json"), JSON.stringify(facts));
};

describe("facts", () => {
	it("decodes a file with the schema number and with keys it does not know", () => {
		const facts = decodeFacts(JSON.stringify({ schema: FACTS_SCHEMA_VERSION, host: "copilot", future: 1 }));
		assert.strictEqual(facts?.schema, 1);
		assert.isUndefined(decodeFacts("not json"));
	});
});

describe("HookContext", () => {
	it.effect("walks the input's cwd up to the nearest .git", () =>
		Effect.gen(function* () {
			const root = realpathSync(tempDir());
			mkdirSync(join(root, "repo", ".git"), { recursive: true });
			mkdirSync(join(root, "repo", "a", "b"), { recursive: true });
			const ctx = yield* context({ root, input: { cwd: join(root, "repo", "a", "b") } });
			assert.strictEqual(yield* ctx.projectDir, join(root, "repo"));
		}),
	);

	it.effect("ignores a relative cwd and takes CLAUDE_PROJECT_DIR on Claude", () =>
		Effect.gen(function* () {
			const root = tempDir();
			const ctx = yield* context({
				root,
				input: { cwd: "relative/dir" },
				env: { CLAUDE_PROJECT_DIR: "/the/project", XDG_STATE_HOME: join(root, "state") },
			});
			assert.strictEqual(yield* ctx.projectDir, "/the/project");
			assert.strictEqual(yield* ctx.sessionDir, "/the/project");
		}),
	);

	it.effect("on Copilot with no cwd takes the working directory without walking it", () =>
		Effect.gen(function* () {
			const root = realpathSync(tempDir());
			mkdirSync(join(root, ".git"));
			mkdirSync(join(root, "plugin"));
			const ctx = yield* context({ root, host: "copilot", cwd: join(root, "plugin") });
			assert.strictEqual(yield* ctx.projectDir, join(root, "plugin"));
		}),
	);

	it.effect("spells tool names and answers has() from facts.json", () =>
		Effect.gen(function* () {
			const root = tempDir();
			const pluginRoot = join(root, "plugin");
			writeFacts(pluginRoot, {
				schema: 1,
				host: "copilot",
				plugin: "fixture",
				tools: {
					names: { Bash: "bash" },
					plugin: "fixture",
					mcp: "{server}-{tool}",
					servers: ["db"],
					unlisted: "drop",
				},
				has: { skills: ["s1"], agents: [], monitors: [], servers: ["db"] },
				env: { vars: {} },
			});
			const ctx = yield* context({ root, host: "copilot", pluginRoot });
			assert.deepStrictEqual(ctx.toolName("Bash"), Option.some("bash"));
			assert.deepStrictEqual(ctx.toolName("mcp__plugin_fixture_db__query"), Option.some("db-query"));
			assert.deepStrictEqual(ctx.toolName("Unknown"), Option.none());
			assert.isTrue(ctx.has("skill", "s1"));
			assert.isFalse(ctx.has("agent", "s1"));
		}),
	);

	it.effect("without facts keeps tool names as given", () =>
		Effect.gen(function* () {
			const ctx = yield* context({ root: tempDir() });
			assert.deepStrictEqual(ctx.toolName("Bash"), Option.some("Bash"));
		}),
	);

	it.effect("logs to error.log always and to debug.log only under PLUGINFINITY_DEBUG=1", () =>
		Effect.gen(function* () {
			const root = tempDir();
			const state = join(root, "state");
			const quiet = yield* context({ root, env: { XDG_STATE_HOME: state, PLUGINFINITY_PLUGIN: "fixture" } });
			yield* quiet.log("an error line");
			yield* quiet.debug("a hidden line");
			const loud = yield* context({
				root,
				env: { XDG_STATE_HOME: state, PLUGINFINITY_PLUGIN: "fixture", PLUGINFINITY_DEBUG: "1" },
			});
			yield* loud.debug("a debug line");
			const errors = readFileSync(join(state, "pluginfinity", "fixture", "error.log"), "utf8");
			assert.match(errors, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ \[claude\] hook\/guard\.mjs: an error line\n$/);
			const debug = readFileSync(join(state, "pluginfinity", "fixture", "debug.log"), "utf8");
			assert.notInclude(debug, "hidden");
			assert.include(debug, "hook/guard.mjs: a debug line");
		}),
	);
});

describe("logLine", () => {
	it("writes the format log.sh writes", () => {
		assert.strictEqual(
			logLine(new Date("2026-12-01T10:11:12.345Z"), "copilot", "guard.mjs", "hi"),
			"2026-12-01T10:11:12Z [copilot] hook/guard.mjs: hi\n",
		);
	});
});

describe("projectKey", () => {
	it("is what cksum prints for the directory", async () => {
		const { projectKey } = await import("../src/runtime/env.js");
		for (const dir of ["/a", "/Users/someone/work/project", "/tmp/ünï"]) {
			const [crc, length] = execFileSync("sh", ["-c", 'printf "%s" "$1" | cksum', "sh", dir], { encoding: "utf8" })
				.trim()
				.split(/\s+/);
			assert.strictEqual(projectKey(dir), `${crc}-${length}`);
		}
	});
});
