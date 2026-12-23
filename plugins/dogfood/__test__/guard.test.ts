import { assert, describe, it } from "@effect/vitest";
import { runHookModule } from "@pluginfinity/hooks/testing";
import { Effect } from "effect";
import guard from "../hooks/pre-tool-use/guard.js";

const bash = (command: string) => ({ tool_name: "Bash", tool_input: { command } });

const decide = (command: string) =>
	runHookModule(guard, { input: bash(command) }).pipe(Effect.map((answer) => answer.decision?._tag));

describe("the share/ write guard", () => {
	it.effect("denies a redirection or a tee into share/", () =>
		Effect.gen(function* () {
			assert.strictEqual(yield* decide("echo x > share/a"), "Deny");
			assert.strictEqual(yield* decide("echo x >> share/notes.txt"), "Deny");
			assert.strictEqual(yield* decide("ls && echo x | tee share/b"), "Deny");
			assert.strictEqual(yield* decide("echo $(echo x > share/c)"), "Deny");
			assert.strictEqual(yield* decide("echo x >&share/d"), "Deny");
		}).pipe(Effect.scoped),
	);

	it.effect("allows reads of share/ and writes elsewhere", () =>
		Effect.gen(function* () {
			assert.strictEqual(yield* decide("cat share/a"), "Allow");
			assert.strictEqual(yield* decide("echo x > /tmp/a"), "Allow");
			assert.strictEqual(yield* decide("echo 'share/a' > out.txt"), "Allow");
			assert.strictEqual(yield* decide("ls share/ 2>&1"), "Allow");
			assert.strictEqual(yield* decide("[[ $a > share/a ]] && echo later"), "Allow");
		}).pipe(Effect.scoped),
	);

	it.effect("reads the command inside an env -S string", () =>
		Effect.gen(function* () {
			assert.strictEqual(yield* decide("env -S 'tee share/a'"), "Deny");
			assert.strictEqual(yield* decide("env -S 'cat share/a'"), "Allow");
		}).pipe(Effect.scoped),
	);

	it.effect("denies a write whose target it cannot read", () =>
		Effect.gen(function* () {
			assert.strictEqual(yield* decide('echo x > "$TARGET"'), "Deny");
			assert.strictEqual(yield* decide("echo x > OUT=~/share/a"), "Deny");
		}).pipe(Effect.scoped),
	);
});
