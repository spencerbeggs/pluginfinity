import { assert, describe, it } from "@effect/vitest";
import { Schema } from "effect";
import { expectTypeOf } from "vitest";
import type { AllowedTag, ClaudeHookEvent, Decision, HookHost } from "../src/contract/index.js";
import {
	ALLOWED_DECISIONS,
	CLAUDE_HOOK_EVENTS,
	HOOK_IO,
	closedResponse,
	encodeDecision,
	makeDecision,
	supports,
} from "../src/contract/index.js";
import { runBashHook } from "./utils/bash-hook.js";

const HOSTS: ReadonlyArray<HookHost> = ["claude", "copilot"];

const quote = (value: string): string => `'${value.replaceAll("'", `'\\''`)}'`;

// Each decision with the bash call that makes the same answer.
const CASES: ReadonlyArray<{ readonly decision: Decision; readonly bash: string }> = [
	{ decision: makeDecision.Noop(), bash: "hook_noop" },
	{ decision: makeDecision.Allow({}), bash: "hook_allow" },
	{ decision: makeDecision.Allow({ reason: "fine" }), bash: "hook_allow fine" },
	{
		decision: makeDecision.Allow({ reason: "", updatedInput: { command: "ls -la" } }),
		bash: `hook_allow '' ${quote(JSON.stringify({ command: "ls -la" }))}`,
	},
	{ decision: makeDecision.Deny({ reason: 'no it\'s "bad"' }), bash: `hook_deny ${quote('no it\'s "bad"')}` },
	{ decision: makeDecision.Deny({}), bash: "hook_deny" },
	{ decision: makeDecision.Ask({ reason: "sure?" }), bash: "hook_ask sure?" },
	{ decision: makeDecision.Block({ reason: "keep going" }), bash: `hook_block ${quote("keep going")}` },
	{ decision: makeDecision.Block({}), bash: "hook_block" },
	{ decision: makeDecision.Context({ text: "ünïcode\nline two" }), bash: `hook_context ${quote("ünïcode\nline two")}` },
	{ decision: makeDecision.SystemMessage({ text: "hello" }), bash: "hook_system_message hello" },
	{
		decision: makeDecision.Raw({ host: "claude", json: { continue: false } }),
		bash: `hook_raw claude '{"continue":false}'`,
	},
	{ decision: makeDecision.Raw({ host: "copilot", json: { ok: 1 } }), bash: `hook_raw copilot '{"ok":1}'` },
];

const EVENTS: ReadonlyArray<ClaudeHookEvent> = [
	"PreToolUse",
	"PostToolUse",
	"Stop",
	"SessionStart",
	"UserPromptSubmit",
	"PreModelSwitch",
	"PreSkillShellCommand",
	"Notification",
	"SessionEnd",
];

const input = (event: ClaudeHookEvent) => ({ session_id: "s", hook_event_name: event, cwd: "/tmp" });

describe("encodeDecision", () => {
	for (const host of HOSTS) {
		for (const event of EVENTS) {
			for (const { decision, bash } of CASES) {
				it(`${host} ${event} ${decision._tag} matches hook.sh (${bash.slice(0, 30)})`, () => {
					const expected = runBashHook({ host, body: bash, input: input(event), env: { PLUGINFINITY_EVENT: event } });
					const actual = encodeDecision({ host, event, plugin: "fixture" }, decision);
					assert.strictEqual(actual.stdout, expected.stdout);
					assert.strictEqual(actual.exitCode, expected.exitCode);
				});
			}
		}
	}

	it("Rewake exits 2 with the message on stderr when the entry sets asyncRewake", () => {
		const expected = runBashHook({
			host: "claude",
			body: "hook_rewake wake",
			input: input("PostToolUse"),
			env: { PLUGINFINITY_EVENT: "PostToolUse", PLUGINFINITY_ASYNC_REWAKE: "1" },
		});
		const actual = encodeDecision(
			{ host: "claude", event: "PostToolUse", plugin: "fixture", asyncRewake: true },
			makeDecision.Rewake({ message: "wake" }),
		);
		assert.deepStrictEqual(
			{ stdout: actual.stdout, stderr: actual.stderr, exitCode: actual.exitCode },
			{ stdout: expected.stdout, stderr: expected.stderr, exitCode: 2 },
		);
	});

	it("Rewake without asyncRewake answers nothing and exits 0, as hook.sh does", () => {
		const expected = runBashHook({ host: "claude", body: "hook_rewake wake", input: input("PostToolUse") });
		const actual = encodeDecision({ host: "claude", event: "PostToolUse" }, makeDecision.Rewake({ message: "wake" }));
		assert.strictEqual(actual.stdout, expected.stdout);
		assert.strictEqual(actual.exitCode, 0);
		assert.isString(actual.log);
	});

	it("an unsupported decision answers {} and says why for the debug log", () => {
		const actual = encodeDecision({ host: "copilot", event: "Notification" }, makeDecision.Deny({ reason: "x" }));
		assert.strictEqual(actual.stdout, "{}\n");
		assert.isString(actual.debug);
	});

	it("every Claude answer decodes with the event's output schema", () => {
		for (const event of CLAUDE_HOOK_EVENTS) {
			for (const { decision } of CASES) {
				if (decision._tag === "Raw") continue;
				const { stdout } = encodeDecision({ host: "claude", event }, decision);
				const value: unknown = JSON.parse(stdout);
				assert.doesNotThrow(
					() => Schema.decodeUnknownSync(HOOK_IO[event].output)(value, { onExcessProperty: "error" }),
					`${event} ${decision._tag}`,
				);
			}
		}
	});
});

describe("ALLOWED_DECISIONS", () => {
	it("lists a decision for an event when either host supports it there", () => {
		for (const event of CLAUDE_HOOK_EVENTS) {
			for (const tag of ["Allow", "Deny", "Ask", "Block", "Context", "SystemMessage"] as const) {
				const either = supports("claude", tag, event) || supports("copilot", tag, event);
				assert.strictEqual(ALLOWED_DECISIONS[event].includes(tag), either, `${event} ${tag}`);
			}
			for (const tag of ["Noop", "Raw", "Rewake"] as const) assert.include(ALLOWED_DECISIONS[event], tag);
		}
	});
});

describe("closedResponse", () => {
	const failing = "false";
	for (const host of HOSTS) {
		for (const event of ["PreToolUse", "Stop", "PostToolUse", "TaskCompleted", "SessionStart"] as const) {
			it(`${host} ${event} matches hook.sh's fail-closed answer`, () => {
				const expected = runBashHook({
					host,
					body: failing,
					input: input(event),
					env: { PLUGINFINITY_EVENT: event, PLUGINFINITY_FAIL_CLOSED: "1" },
				});
				const actual = closedResponse({ host, event, plugin: "fixture" }, input(event), 1);
				assert.strictEqual(actual?.stdout ?? "", expected.stdout);
				assert.strictEqual(expected.exitCode, 0);
			});
		}
	}

	it("sends nothing on Stop when stop_hook_active is true", () => {
		const stopInput = { ...input("Stop"), stop_hook_active: true };
		const expected = runBashHook({
			host: "claude",
			body: "false",
			input: stopInput,
			env: { PLUGINFINITY_EVENT: "Stop", PLUGINFINITY_FAIL_CLOSED: "1" },
		});
		assert.strictEqual(expected.stdout, "");
		assert.isUndefined(closedResponse({ host: "claude", event: "Stop" }, stopInput, 1));
	});
});

describe("AllowedTag", () => {
	it("is the type-level twin of ALLOWED_DECISIONS", () => {
		expectTypeOf<AllowedTag<"Stop">>().toEqualTypeOf<
			"Noop" | "Raw" | "Rewake" | "Context" | "Block" | "SystemMessage"
		>();
		expectTypeOf<AllowedTag<"PreToolUse">>().toEqualTypeOf<
			"Noop" | "Raw" | "Rewake" | "Allow" | "Ask" | "Deny" | "Context" | "SystemMessage"
		>();
		expectTypeOf<AllowedTag<"Notification">>().toEqualTypeOf<"Noop" | "Raw" | "Rewake" | "Context">();
		assert.sameMembers([...ALLOWED_DECISIONS.Stop], ["Noop", "Raw", "Rewake", "Context", "Block", "SystemMessage"]);
		assert.sameMembers(
			[...ALLOWED_DECISIONS.PreToolUse],
			["Noop", "Raw", "Rewake", "Allow", "Ask", "Deny", "Context", "SystemMessage"],
		);
		assert.sameMembers([...ALLOWED_DECISIONS.Notification], ["Noop", "Raw", "Rewake", "Context"]);
	});
});
