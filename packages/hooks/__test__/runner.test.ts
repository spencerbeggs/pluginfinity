import { readFileSync } from "node:fs";
import { join } from "node:path";
import { assert, describe, it } from "@effect/vitest";
import { Effect, Result } from "effect";
import { Hook, closedResponse, encodeDecision, makeDecision } from "../src/index.js";
import { HOOKS_VERSION } from "../src/version.js";
import { run } from "./utils/run.js";

const preToolUse = (command: string) => ({
	session_id: "s",
	cwd: "/tmp",
	hook_event_name: "PreToolUse",
	tool_name: "Bash",
	tool_input: { command },
	tool_use_id: "u",
	transcript_path: "/t",
	permission_mode: "default",
});

const errorLog = (state: string): string => {
	try {
		return readFileSync(join(state, "pluginfinity", "fixture", "error.log"), "utf8");
	} catch {
		return "";
	}
};

const DENY = (host: "claude" | "copilot") =>
	encodeDecision({ host, event: "PreToolUse", plugin: "fixture" }, makeDecision.Deny({ reason: "no" })).stdout;

describe("runHook", () => {
	for (const host of ["claude", "copilot"] as const) {
		it.effect(`answers a plain, a Result and an Effect decision the same way on ${host}`, () =>
			Effect.gen(function* () {
				const input =
					host === "claude"
						? preToolUse("rm -rf /")
						: { sessionId: "s", cwd: "/tmp", toolName: "bash", toolArgs: JSON.stringify({ command: "rm -rf /" }) };
				const plain = Hook.PreToolUse.make({ tool: "Bash" }, () => Hook.deny("no"));
				const result = Hook.PreToolUse.make({ tool: "Bash" }, () => Result.succeed(Hook.deny("no")));
				const effect = Hook.PreToolUse.make({ tool: "Bash" }, (event) =>
					Effect.succeed(event.tool_input.command.startsWith("rm") ? Hook.deny("no") : Hook.allow()),
				);
				for (const module of [plain, result, effect]) {
					const answer = yield* run(module, { input, host, event: "PreToolUse" });
					assert.strictEqual(answer.stdout, DENY(host));
					assert.strictEqual(answer.exitCode, 0);
				}
			}),
		);
	}

	it.effect("runs the handler on an input that does not match the schema, as the host sent it", () =>
		Effect.gen(function* () {
			const module = Hook.PreToolUse.make((event) => Hook.deny(String(event.tool_name)));
			const answer = yield* run(module, { input: { hook_event_name: "PreToolUse", tool_name: 42, extra: true } });
			assert.include(answer.stdout, '"permissionDecisionReason":"42"');
		}),
	);

	it.effect("keeps fields the schema does not name", () =>
		Effect.gen(function* () {
			const module = Hook.PreToolUse.make((event) => Hook.deny(String((event as { brand_new?: unknown }).brand_new)));
			const answer = yield* run(module, { input: { ...preToolUse("ls"), brand_new: "kept" } });
			assert.include(answer.stdout, '"permissionDecisionReason":"kept"');
		}),
	);

	it.effect("fails open on a typed failure, a Result failure and a defect, logging each", () =>
		Effect.gen(function* () {
			const cases = [
				{ module: Hook.PreToolUse.make(() => Effect.fail("boom")), input: preToolUse("ls") },
				{ module: Hook.PreToolUse.make(() => Result.fail("boom")), input: preToolUse("ls") },
				{
					module: Hook.PreToolUse.make(() => {
						throw new Error("defect");
					}),
					input: preToolUse("ls"),
				},
			];
			for (const { module, input } of cases) {
				const answer = yield* run(module, { input });
				assert.strictEqual(answer.stdout, "");
				assert.strictEqual(answer.exitCode, 0);
				assert.match(errorLog(answer.state), /hook\/guard\.mjs: failed during PreToolUse/);
			}
		}),
	);

	it.effect("fails closed under PLUGINFINITY_FAIL_CLOSED=1 with the event's closed response", () =>
		Effect.gen(function* () {
			const module = Hook.PreToolUse.make(() => Effect.fail("boom"));
			const answer = yield* run(module, { input: preToolUse("ls"), env: { PLUGINFINITY_FAIL_CLOSED: "1" } });
			const expected = closedResponse({ host: "claude", event: "PreToolUse", plugin: "fixture" }, {}, 1);
			assert.strictEqual(answer.stdout, expected?.stdout);
		}),
	);

	it.effect("a failing Stop hook with stop_hook_active sends nothing, even fail-closed", () =>
		Effect.gen(function* () {
			const module = Hook.Stop.make(() => Effect.fail("boom"));
			const answer = yield* run(module, {
				input: { session_id: "s", hook_event_name: "Stop", stop_hook_active: true },
				env: { PLUGINFINITY_FAIL_CLOSED: "1" },
			});
			assert.strictEqual(answer.stdout, "");
		}),
	);

	it.effect("a module whose loading throws fails open, and closed when asked", () =>
		Effect.gen(function* () {
			const load = () => Promise.reject(new Error("top-level throw"));
			const open = yield* run(load, { input: preToolUse("ls"), event: "PreToolUse" });
			assert.strictEqual(open.stdout, "");
			assert.include(errorLog(open.state), "top-level throw");
			const closed = yield* run(load, {
				input: preToolUse("ls"),
				event: "PreToolUse",
				env: { PLUGINFINITY_FAIL_CLOSED: "1" },
			});
			assert.include(closed.stdout, '"permissionDecision":"deny"');
		}),
	);

	it.effect("answers {} when it runs for another event", () =>
		Effect.gen(function* () {
			let called = false;
			const module = Hook.PreToolUse.make(() => {
				called = true;
				return Hook.deny("x");
			});
			const answer = yield* run(module, { input: preToolUse("ls"), event: "PostToolUse" });
			assert.strictEqual(answer.stdout, "{}\n");
			assert.isFalse(called);
		}),
	);

	it.effect("skips the handler when the run-time matcher does not match", () =>
		Effect.gen(function* () {
			let called = false;
			const module = Hook.SessionStart.make(() => {
				called = true;
				return Hook.context("x");
			});
			const answer = yield* run(module, {
				input: { session_id: "s", hook_event_name: "SessionStart", source: "resume" },
				env: { PLUGINFINITY_MATCHER: "startup" },
			});
			assert.strictEqual(answer.stdout, "");
			assert.isFalse(called);
		}),
	);

	it.effect("keeps console output out of the response", () =>
		Effect.gen(function* () {
			const module = Hook.PreToolUse.make(() => {
				console.log("noise");
				process.stdout.write("more noise\n");
				return Hook.deny("no");
			});
			const answer = yield* run(module, { input: preToolUse("ls") });
			assert.strictEqual(answer.stdout, DENY("claude"));
		}),
	);

	it.effect("answers --pluginfinity-describe without reading stdin", () =>
		Effect.gen(function* () {
			const module = Hook.PreToolUse.make({ tool: ["Edit", "Write"] }, () => Hook.allow());
			const answer = yield* run(module, { input: "never read", argv: ["--pluginfinity-describe"] });
			assert.deepStrictEqual(JSON.parse(answer.stdout), {
				event: "PreToolUse",
				tools: ["Edit", "Write"],
				version: HOOKS_VERSION,
			});
			assert.strictEqual(answer.exitCode, 0);
		}),
	);

	it.effect("rewakes with exit 2 when the entry sets asyncRewake", () =>
		Effect.gen(function* () {
			const module = Hook.PostToolUse.make(() => Hook.rewake("look"));
			const answer = yield* run(module, {
				input: { session_id: "s", hook_event_name: "PostToolUse", tool_name: "Bash", tool_input: {}, tool_use_id: "u" },
				env: { PLUGINFINITY_ASYNC_REWAKE: "1" },
			});
			assert.deepStrictEqual({ exitCode: answer.exitCode, stderr: answer.stderr }, { exitCode: 2, stderr: "look\n" });
		}),
	);
});
