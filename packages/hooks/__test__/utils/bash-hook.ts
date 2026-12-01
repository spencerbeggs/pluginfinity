// Run a body against the real bash hook library (packages/engine/hook-lib), as
// the engine's bats helper does, so a TypeScript answer can be compared with
// the bash one byte for byte.
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ENGINE = fileURLToPath(new URL("../../../engine/", import.meta.url));
const HOOK_LIB = join(ENGINE, "hook-lib");
const LOG_LIB = join(ENGINE, "log-lib");

export interface BashHookRun {
	readonly stdout: string;
	readonly stderr: string;
	readonly exitCode: number;
}

export interface BashHookOptions {
	readonly host: "claude" | "copilot";
	readonly body: string;
	readonly input: unknown;
	readonly plugin?: string;
	readonly env?: Readonly<Record<string, string>>;
}

const copyAll = (from: string, to: string): void => {
	for (const name of readdirSync(from)) if (name.endsWith(".sh")) copyFileSync(join(from, name), join(to, name));
};

/** Run `body` in a hook script that sources hook.sh, with `input` on stdin, under a clean environment. */
export const runBashHook = (options: BashHookOptions): BashHookRun => {
	const root = mkdtempSync(join(tmpdir(), "pf-bash-hook-"));
	const plugin = join(root, "plugin");
	const lib = join(plugin, "hooks", "lib", "pluginfinity");
	const rootLib = join(plugin, "lib", "pluginfinity");
	mkdirSync(lib, { recursive: true });
	mkdirSync(rootLib, { recursive: true });
	copyAll(HOOK_LIB, lib);
	copyAll(LOG_LIB, rootLib);
	const name = options.plugin ?? "fixture";
	const host = `PLUGINFINITY_HOST=${options.host}\nPLUGINFINITY_PLUGIN='${name}'\nPLUGINFINITY_LIB_VERSION=0.0.0-test\n`;
	writeFileSync(join(lib, "host.sh"), host);
	writeFileSync(join(rootLib, "host.sh"), host);
	writeFileSync(
		join(lib, "tools.sh"),
		"_PF_TOOLS=''\n_PF_TOOLS_MCP=''\n_PF_TOOLS_SERVERS=''\n_PF_TOOLS_UNLISTED=keep\n",
	);
	const script = join(plugin, "hooks", "test.sh");
	writeFileSync(
		script,
		`#!/usr/bin/env bash\nset -euo pipefail\n. "$(dirname "$0")/lib/pluginfinity/hook.sh"\n${options.body}\n`,
	);
	const result = spawnSync("bash", [script], {
		input: typeof options.input === "string" ? options.input : JSON.stringify(options.input),
		encoding: "utf8",
		env: {
			PATH: process.env.PATH ?? "",
			HOME: join(root, "home"),
			XDG_STATE_HOME: join(root, "state"),
			...options.env,
		},
	});
	return { stdout: result.stdout, stderr: result.stderr, exitCode: result.status ?? -1 };
};
