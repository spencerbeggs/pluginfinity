import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { NodeServices } from "@effect/platform-node";
import { assert, describe, it } from "@effect/vitest";
import { Effect } from "effect";
import type { HookContextOptions } from "../src/runtime/context.js";
import { HookContext } from "../src/runtime/context.js";
import { tempDir } from "./utils/temp.js";

interface Fixture {
	readonly root: string;
	readonly state: string;
	readonly pluginRoot: string;
	readonly project: string;
	readonly session: string;
}

const fixture = (): Fixture => {
	const root = tempDir();
	const pluginRoot = join(root, "plugin");
	mkdirSync(join(pluginRoot, "lib", "pluginfinity"), { recursive: true });
	writeFileSync(
		join(pluginRoot, "lib", "pluginfinity", "facts.json"),
		JSON.stringify({
			schema: 1,
			host: "claude",
			plugin: "fixture",
			env: { vars: { PF_A: "a-default", PF_B: "b-default" } },
		}),
	);
	const project = join(root, "project");
	mkdirSync(join(project, ".git"), { recursive: true });
	const state = join(root, "state");
	return { root, state, pluginRoot, project, session: join(state, "pluginfinity", "fixture", "session", "s1") };
};

const context = (f: Fixture, options: Partial<HookContextOptions> = {}) =>
	HookContext.make({
		host: "claude",
		event: "PreToolUse",
		input: { session_id: "s1", cwd: f.project },
		env: { XDG_STATE_HOME: f.state, PLUGINFINITY_PLUGIN: "fixture", PLUGINFINITY_DEBUG: "1" },
		cwd: f.root,
		script: "guard.mjs",
		pluginRoot: f.pluginRoot,
		...options,
	}).pipe(Effect.provide(NodeServices.layer));

const read = (path: string): string => {
	try {
		return readFileSync(path, "utf8");
	} catch {
		return "";
	}
};

describe("session env", () => {
	it.effect("takes the session values file over the defaults", () =>
		Effect.gen(function* () {
			const f = fixture();
			mkdirSync(f.session, { recursive: true });
			writeFileSync(join(f.session, "env"), "PF_A=from file\nPF_B=b2\n");
			const ctx = yield* context(f);
			const env = yield* ctx.env;
			assert.strictEqual(env.get("PF_A"), "from file");
			assert.strictEqual(env.get("PF_B"), "b2");
		}),
	);

	it.effect("with no values file resolves .env, .env.local, then the ambient environment, declared names only", () =>
		Effect.gen(function* () {
			const f = fixture();
			writeFileSync(join(f.project, ".env"), "export PF_A='dot'\nPF_B=dot-b\nOTHER=x\n");
			writeFileSync(join(f.project, ".env.local"), 'PF_B="local"\n');
			const ctx = yield* context(f, {
				env: { XDG_STATE_HOME: f.state, PLUGINFINITY_PLUGIN: "fixture", PF_B: "ambient" },
			});
			const env = yield* ctx.env;
			assert.strictEqual(env.get("PF_A"), "dot");
			assert.strictEqual(env.get("PF_B"), "ambient");
			assert.isFalse(env.has("OTHER"));
		}),
	);

	it.effect("envSet outside a producer event changes nothing and says so in the debug log", () =>
		Effect.gen(function* () {
			const f = fixture();
			const ctx = yield* context(f);
			yield* ctx.envSet("PF_A", "x");
			assert.strictEqual(read(join(f.session, "env")), "");
			assert.include(read(join(f.state, "pluginfinity", "fixture", "debug.log")), "does not produce session values");
		}),
	);

	it.effect("envSet on SessionStart records the value and appends it to CLAUDE_ENV_FILE", () =>
		Effect.gen(function* () {
			const f = fixture();
			mkdirSync(f.session, { recursive: true });
			writeFileSync(join(f.session, "env"), "PF_A=a-default\nPF_B=b-default\n");
			writeFileSync(join(f.session, "done"), "");
			const envFile = join(f.root, "claude-env");
			const ctx = yield* context(f, {
				event: "SessionStart",
				env: { XDG_STATE_HOME: f.state, PLUGINFINITY_PLUGIN: "fixture", CLAUDE_ENV_FILE: envFile },
			});
			yield* ctx.envSet("PF_A", "it's new");
			assert.strictEqual(read(join(f.session, "env")), "PF_A=it's new\nPF_B=b-default\n");
			assert.strictEqual(read(join(f.session, "set")), "PF_A\n");
			assert.strictEqual(read(envFile), "export PF_A='it'\\''s new'\n");
			assert.strictEqual((yield* ctx.env).get("PF_A"), "it's new");
		}),
	);

	it.effect("envSet refuses an undeclared name with an error log line", () =>
		Effect.gen(function* () {
			const f = fixture();
			const ctx = yield* context(f, { event: "SessionStart", input: { session_id: "s1", cwd: f.project } });
			writeFileSync(join(f.root, "noop"), "");
			mkdirSync(f.session, { recursive: true });
			writeFileSync(join(f.session, "done"), "");
			yield* ctx.envSet("NOPE", "x");
			assert.include(read(join(f.state, "pluginfinity", "fixture", "error.log")), "not a declared session variable");
		}),
	);
});
