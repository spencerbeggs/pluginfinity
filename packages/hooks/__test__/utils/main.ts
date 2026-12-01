import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { tempDir } from "./temp.js";

const REPO = fileURLToPath(new URL("../../../../", import.meta.url));
const FIXTURES = fileURLToPath(new URL("../fixtures/main/", import.meta.url));

/** Run `fixtures/main/<module>.ts` as a bundle's process would, through main(), with tsx. */
export const runMain = (module: string, input: unknown, args: ReadonlyArray<string> = []) => {
	const run = spawnSync(process.execPath, ["--import", "tsx", join(FIXTURES, "entry.ts"), ...args], {
		cwd: REPO,
		input: JSON.stringify(input),
		encoding: "utf8",
		env: {
			PATH: process.env.PATH,
			XDG_STATE_HOME: join(tempDir(), "state"),
			PLUGINFINITY_HOST: "claude",
			PLUGINFINITY_EVENT: "PreToolUse",
			PF_TEST_MODULE: join(FIXTURES, `${module}.ts`),
		},
	});
	return { stdout: run.stdout, stderr: run.stderr, exitCode: run.status };
};
