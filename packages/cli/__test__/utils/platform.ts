import * as NodeServices from "@effect/platform-node/NodeServices";
import { Effect, Layer, Stdio } from "effect";
import { TestTerminal } from "effect/testing";

/**
 * A platform for running `program` under `CliRuntime.main` in process: the
 * real Node services, with stdio pinned to a pipe (no terminal, so no colour
 * and no prompts) and a test terminal with an empty input script. Its size is
 * a fixed 80 by 24 that never resizes.
 */
export const testPlatform = Layer.mergeAll(
	NodeServices.layer,
	Stdio.layerTest({
		stdinIsTerminal: Effect.succeed(false),
		stdoutIsTerminal: Effect.succeed(false),
	}),
	TestTerminal.layer({ columns: 80, rows: 24 }),
);
