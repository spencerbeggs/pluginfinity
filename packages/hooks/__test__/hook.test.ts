import { assert, describe, it } from "@effect/vitest";
import { Effect } from "effect";
import { expectTypeOf } from "vitest";
import { Hook, isHookModule } from "../src/index.js";

describe("Hook builders", () => {
	it("make a module that carries its event and tools", () => {
		const module = Hook.PreToolUse.make({ tool: "Bash" }, () => Hook.allow());
		assert.isTrue(isHookModule(module));
		assert.strictEqual(module.event, "PreToolUse");
		assert.deepStrictEqual(module.tools, ["Bash"]);
		assert.isUndefined(Hook.Stop.make(() => Hook.noop()).tools);
		assert.isFalse(isHookModule({ event: "PreToolUse" }));
	});

	it("type the tool input from the named tool", () => {
		Hook.PreToolUse.make({ tool: "Bash" }, (event) => {
			expectTypeOf(event.tool_input.command).toEqualTypeOf<string>();
			return Hook.allow();
		});
		Hook.PreToolUse.make({ tool: ["Edit", "Write"] }, (event) => {
			expectTypeOf(event.tool_input.file_path).toEqualTypeOf<string>();
			return Hook.noop();
		});
		Hook.PreToolUse.make({ tool: "mcp__plugin_x_db__query" }, (event) => {
			expectTypeOf(event.tool_input).toEqualTypeOf<Readonly<Record<string, unknown>>>();
			return Hook.noop();
		});
		Hook.Stop.make((event) => {
			expectTypeOf(event.stop_hook_active).toEqualTypeOf<boolean>();
			return Effect.succeed(Hook.block("keep going"));
		});
	});

	it("refuse a decision the event does not take", () => {
		// @ts-expect-error Stop takes no deny
		Hook.Stop.make(() => Hook.deny("x"));
		// @ts-expect-error Notification takes no block
		Hook.Notification.make(() => Effect.succeed(Hook.block("x")));
	});
});
