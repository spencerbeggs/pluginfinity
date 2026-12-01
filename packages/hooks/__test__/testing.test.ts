import { assert, describe, it } from "@effect/vitest";
import { Effect } from "effect";
import { Hook, HookContext, encodeDecision, makeDecision } from "../src/index.js";
import { runHookModule } from "../src/testing.js";

const guard = Hook.PreToolUse.make({ tool: "Bash" }, (event) =>
	event.tool_input.command.includes("rm -rf /") ? Hook.deny("not here") : Hook.allow(),
);

const bash = (command: string) => ({ tool_name: "Bash", tool_input: { command } });

describe("runHookModule", () => {
	it.effect("returns the decision and the exact answer on Claude", () =>
		Effect.gen(function* () {
			const answer = yield* runHookModule(guard, { input: bash("rm -rf /") });
			assert.strictEqual(answer.decision?._tag, "Deny");
			assert.strictEqual(
				answer.stdout,
				encodeDecision(
					{ host: "claude", event: "PreToolUse", plugin: "fixture" },
					makeDecision.Deny({ reason: "not here" }),
				).stdout,
			);
			assert.strictEqual(answer.exitCode, 0);
		}).pipe(Effect.scoped),
	);

	it.effect("answers in Copilot's shape with host copilot", () =>
		Effect.gen(function* () {
			const answer = yield* runHookModule(guard, { input: bash("rm -rf /"), host: "copilot" });
			assert.strictEqual(answer.stdout, '{"permissionDecision":"deny","permissionDecisionReason":"not here"}\n');
		}).pipe(Effect.scoped),
	);

	it.effect("reads facts, session env and the error log through the context", () =>
		Effect.gen(function* () {
			const module = Hook.SessionStart.make(() =>
				Effect.gen(function* () {
					const ctx = yield* HookContext;
					const env = yield* ctx.env;
					yield* ctx.log(`color is ${env.get("PF_COLOR")}`);
					return Hook.context(`skills: ${ctx.has("skill", "s1")}`);
				}),
			);
			const answer = yield* runHookModule(module, {
				input: { source: "startup" },
				facts: { has: { skills: ["s1"] }, env: { vars: { PF_COLOR: "blue" } } },
				sessionEnv: { PF_COLOR: "red" },
			});
			assert.deepStrictEqual(answer.decision, makeDecision.Context({ text: "skills: true" }));
			assert.include(answer.errorLog, "color is red");
		}).pipe(Effect.scoped),
	);
});
