import { assert, describe, it } from "@effect/vitest";
import { runMain } from "./utils/main.js";

const input = {
	session_id: "s",
	cwd: "/tmp",
	hook_event_name: "PreToolUse",
	tool_name: "Bash",
	tool_input: { command: "ls" },
	tool_use_id: "u",
};

describe("main", () => {
	it("prints exactly one JSON answer when the module prints at load and after the handler", () => {
		const run = runMain("noisy", input);
		assert.strictEqual(run.exitCode, 0, run.stderr);
		const lines = run.stdout.split("\n").filter((line) => line !== "");
		assert.lengthOf(lines, 1, run.stdout);
		assert.strictEqual(JSON.parse(lines[0] ?? "").hookSpecificOutput.permissionDecision, "deny");
	});

	it("answers --pluginfinity-describe with clean JSON despite top-level output", () => {
		const run = runMain("noisy", input, ["--pluginfinity-describe"]);
		assert.strictEqual(run.exitCode, 0, run.stderr);
		assert.strictEqual(JSON.parse(run.stdout).event, "PreToolUse");
	});
});
