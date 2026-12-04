import { assert, describe, it } from "@effect/vitest";
import { HOOK_IO } from "@pluginfinity/core/contract";
import { Schema } from "effect";
import { claudeEnvelope, matchField, matcherApplies, parseInput, resolveEvent } from "../src/runtime/input.js";
import { runBashHook } from "./utils/bash-hook.js";

const envelopeFromBash = (host: "claude" | "copilot", event: string, input: unknown): unknown =>
	JSON.parse(runBashHook({ host, body: "hook_envelope claude", input, env: { PLUGINFINITY_EVENT: event } }).stdout);

describe("claudeEnvelope", () => {
	it("gives a Copilot pre-tool payload the shape hook_envelope gives it", () => {
		const copilot = {
			sessionId: "s1",
			cwd: "/work",
			toolName: "bash",
			toolArgs: JSON.stringify({ command: "ls -la" }),
			timestamp: 1,
		};
		const actual = claudeEnvelope("copilot", "PreToolUse", copilot);
		assert.deepStrictEqual(actual, envelopeFromBash("copilot", "PreToolUse", copilot));
		assert.deepStrictEqual(actual.tool_input, { command: "ls -la" });
		assert.strictEqual(actual.session_id, "s1");
		assert.strictEqual(actual.hook_event_name, "PreToolUse");
	});

	it("adds Claude's tool input key names beside Copilot's own", () => {
		const copilot = { toolName: "create", toolArgs: { path: "a.ts", file_text: "x" } };
		const actual = claudeEnvelope("copilot", "PreToolUse", copilot);
		assert.deepStrictEqual(actual, envelopeFromBash("copilot", "PreToolUse", copilot));
		assert.deepStrictEqual(actual.tool_input, { path: "a.ts", file_text: "x", file_path: "a.ts", content: "x" });
	});

	it("leaves a Claude payload as it is, keeping unknown fields, and it still decodes", () => {
		const claude = {
			session_id: "s",
			transcript_path: "/t",
			cwd: "/w",
			hook_event_name: "PreToolUse",
			tool_name: "Bash",
			tool_input: { command: "ls" },
			tool_use_id: "u",
			permission_mode: "default",
			brand_new_field: { nested: true },
		};
		const actual = claudeEnvelope("claude", "PreToolUse", claude);
		assert.deepStrictEqual(actual, claude);
		assert.doesNotThrow(() => Schema.decodeUnknownSync(HOOK_IO.PreToolUse.input)(actual));
	});

	it("fills hook_event_name from the event when the payload has none", () => {
		assert.strictEqual(claudeEnvelope("claude", "Stop", { session_id: "s" }).hook_event_name, "Stop");
	});
});

describe("parseInput", () => {
	it("reads a JSON object and nothing else", () => {
		assert.deepStrictEqual(parseInput('{"a":1}'), { a: 1 });
		assert.isUndefined(parseInput("[1]"));
		assert.isUndefined(parseInput(""));
		assert.isUndefined(parseInput("not json"));
	});
});

describe("resolveEvent", () => {
	it("prefers PLUGINFINITY_EVENT over the payload's hook_event_name", () => {
		assert.strictEqual(resolveEvent({ PLUGINFINITY_EVENT: "Stop" }, { hook_event_name: "PreToolUse" }), "Stop");
		assert.strictEqual(resolveEvent({}, { hook_event_name: "PreToolUse" }), "PreToolUse");
		assert.strictEqual(resolveEvent({}, {}), "");
	});
});

describe("matcherApplies", () => {
	it("follows Claude's matcher rules, as hook.sh does", () => {
		assert.isTrue(matcherApplies("", "x"));
		assert.isTrue(matcherApplies("*", "x"));
		assert.isTrue(matcherApplies("startup|resume", "resume"));
		assert.isTrue(matcherApplies(" startup , new ", "new"));
		assert.isFalse(matcherApplies("startup|resume", "clear"));
		assert.isFalse(matcherApplies("start", "startup"));
		assert.isTrue(matcherApplies("^res.*", "resume"));
		assert.isFalse(matcherApplies("um", "resume"), "letters only: an exact list, not a substring");
		assert.isTrue(matcherApplies("u.e", "resume"));
		assert.isFalse(matcherApplies("^x$", "resume"));
	});

	it("reads only the events whose matcher a host may ignore", () => {
		assert.strictEqual(matchField("SessionStart"), "source");
		assert.strictEqual(matchField("SessionEnd"), "reason");
		assert.strictEqual(matchField("SubagentStop"), "agent_type");
		assert.isUndefined(matchField("PreToolUse"));
	});
});
