import { CliExit } from "@effected/cli-kit";
import { Audience } from "@effected/env";
import { CurrentDistribution } from "@effected/kit";
import { ENGINE_VERSION, lint } from "@pluginfinity/engine";
import { Console, Effect, Option } from "effect";
import { Command, Flag } from "effect/cli";
import { reportFindings } from "../render/config-error.js";
import { lintJson, lintLines, lintTotals } from "../render/lint.js";
import type { LaunchFacts } from "./shared.js";
import { allFlag, configFlag, pathArgument, toSelection } from "./shared.js";

/** `pluginfinity lint [path]`: check the prose of a plugin's skills and agents against the sentence rules. */
export const lintCommand = (launch: LaunchFacts) =>
	Command.make(
		"lint",
		{
			path: pathArgument,
			all: allFlag,
			config: configFlag,
			max: Flag.Int("max").pipe(
				Flag.filter(
					(n) => n >= 0,
					(n) => `--max must be zero or more, got ${n}`,
				),
				Flag.optional,
				Flag.withDescription("exit 1 when there are more findings than this; advisories are never counted"),
			),
			changed: Flag.Boolean("changed").pipe(
				Flag.withDefault(false),
				Flag.withDescription("check only the files git reports as changed or untracked"),
			),
			advisory: Flag.Boolean("advisory").pipe(
				Flag.withDefault(false),
				Flag.withDescription("list advisory findings too, not only their count"),
			),
		},
		(input) =>
			Effect.gen(function* () {
				const selection = yield* toSelection(launch, input);
				const files = yield* lint({ selection, changed: input.changed });
				const totals = lintTotals(files);
				const over = Option.isSome(input.max) && totals.findings > input.max.value;
				const audience = yield* Audience;
				if (audience.kind === "human") {
					for (const line of lintLines(files, input.advisory)) yield* Console.log(line);
				} else {
					const distribution = yield* CurrentDistribution;
					yield* Console.log(
						JSON.stringify({
							engine_version: ENGINE_VERSION,
							distribution: Option.getOrNull(distribution),
							ok: !over,
							totals,
							max: Option.getOrNull(input.max),
							files: files.map(lintJson),
						}),
					);
				}
				if (over) yield* CliExit.set(1);
			}).pipe(reportFindings),
	).pipe(Command.withDescription("Check the prose of skills and agents against the sentence rules"));
