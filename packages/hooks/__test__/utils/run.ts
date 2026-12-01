import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { NodeServices } from "@effect/platform-node";
import { Effect } from "effect";
import type { HookModuleSource, RunResult } from "../../src/runtime/runner.js";
import { runHook } from "../../src/runtime/runner.js";
import { tempDir } from "./temp.js";

export interface RunOptions {
	readonly input: unknown;
	readonly host?: "claude" | "copilot";
	readonly event?: string;
	readonly env?: Readonly<Record<string, string>>;
	readonly argv?: ReadonlyArray<string>;
	readonly state?: string;
	/** A facts.json for the plugin root the run gets. */
	readonly facts?: unknown;
}

/** Run a module hook in-process, as its bundle would, with a fresh state directory. */
export const run = (
	module: HookModuleSource,
	options: RunOptions,
): Effect.Effect<RunResult & { readonly state: string }> => {
	const state = options.state ?? join(tempDir(), "state");
	const root = tempDir();
	if (options.facts !== undefined) {
		mkdirSync(join(root, "lib", "pluginfinity"), { recursive: true });
		writeFileSync(join(root, "lib", "pluginfinity", "facts.json"), JSON.stringify(options.facts));
	}
	return runHook(module, {
		argv: options.argv ?? [],
		env: {
			XDG_STATE_HOME: state,
			PLUGINFINITY_HOST: options.host ?? "claude",
			PLUGINFINITY_PLUGIN: "fixture",
			...(options.event === undefined ? {} : { PLUGINFINITY_EVENT: options.event }),
			...(options.facts === undefined ? {} : { PLUGINFINITY_ROOT: root }),
			...options.env,
		},
		stdin: Effect.succeed(typeof options.input === "string" ? options.input : JSON.stringify(options.input)),
		cwd: tempDir(),
		script: "guard.mjs",
	}).pipe(
		Effect.map((result) => ({ ...result, state })),
		Effect.provide(NodeServices.layer),
	);
};
