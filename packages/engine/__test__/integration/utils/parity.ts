// Three hook libraries answer the same calls: the bash one (hook-lib/hook.sh),
// the Zig one (zig/src/hook.zig) and the TypeScript one (@pluginfinity/hooks).
// Each leg here runs a "responder" that does whatever its input's `respond`
// field asks, against one plugin root holding the files the build writes.
import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { NodeServices } from "@effect/platform-node";
import type { Target } from "@pluginfinity/core";
import type { ClaudeHookEvent } from "@pluginfinity/hooks";
import { Hook, HookContext, runHook } from "@pluginfinity/hooks";
import { Effect, Option } from "effect";
import { renderFacts, renderToolMap } from "../../../src/tool-map.js";

const ENGINE = fileURLToPath(new URL("../../../", import.meta.url));
export const REPO = fileURLToPath(new URL("../../../../../", import.meta.url));

export interface Leg {
	readonly stdout: string;
	readonly exitCode: number;
}

export interface Case {
	readonly host: "claude" | "copilot";
	readonly event: ClaudeHookEvent;
	readonly respond: string;
	readonly input?: Readonly<Record<string, unknown>>;
}

/** A plugin root for `target` with the hook library, its host and tool files, and facts.json. */
export const pluginRoot = (target: Target, host: "claude" | "copilot"): string => {
	const root = mkdtempSync(join(tmpdir(), "pf-parity-"));
	const lib = join(root, "hooks", "lib", "pluginfinity");
	const rootLib = join(root, "lib", "pluginfinity");
	mkdirSync(lib, { recursive: true });
	mkdirSync(rootLib, { recursive: true });
	for (const name of readdirSync(join(ENGINE, "hook-lib"))) {
		if (name.endsWith(".sh")) copyFileSync(join(ENGINE, "hook-lib", name), join(lib, name));
	}
	for (const name of readdirSync(join(ENGINE, "log-lib"))) {
		if (name.endsWith(".sh")) copyFileSync(join(ENGINE, "log-lib", name), join(rootLib, name));
	}
	const hostFile = `PLUGINFINITY_HOST=${host}\nPLUGINFINITY_PLUGIN='demo'\nPLUGINFINITY_LIB_VERSION=0.0.0-test\n`;
	writeFileSync(join(lib, "host.sh"), hostFile);
	writeFileSync(join(rootLib, "host.sh"), hostFile);
	const has = { skills: ["review"], agents: [], monitors: [] };
	writeFileSync(join(lib, "tools.sh"), renderToolMap(target, "demo", ["db"], has));
	writeFileSync(join(rootLib, "facts.json"), renderFacts(target, host, { host: "demo", claude: "demo" }, ["db"], has));
	writeFileSync(join(root, "hooks", "responder.sh"), BASH_RESPONDER);
	return root;
};

const BASH_RESPONDER = `#!/usr/bin/env bash
set -euo pipefail
. "$(dirname "$0")/lib/pluginfinity/hook.sh"
respond=$(hook_input respond)
case "$respond" in
deny) hook_deny "a reason" ;;
allow) hook_allow "a reason" ;;
"allow, no reason") hook_allow ;;
"allow, rewritten input") hook_allow "a reason" '{"command":"ls"}' ;;
ask) hook_ask "a reason" ;;
context) hook_context "some context" ;;
block) hook_block "a reason" ;;
"system message") hook_system_message "a message" ;;
raw) hook_raw claude '{"systemMessage":"raw"}' ;;
"project dir") hook_context "$(hook_project_dir)" ;;
"session dir") hook_context "$(hook_session_dir)" ;;
"tool name") hook_context "$(hook_tool_name "$(hook_input tool)" || echo none)" ;;
"tool prefix") hook_context "$(hook_tool_prefix "$(hook_input server)" || echo none)" ;;
"has skill") if hook_has skill "$(hook_input name)"; then hook_context yes; else hook_context no; fi ;;
*) hook_noop ;;
esac
`;

const environment = (root: string, c: Case, state: string): Record<string, string> => ({
	PATH: process.env.PATH ?? "",
	HOME: join(state, "home"),
	XDG_STATE_HOME: state,
	PLUGINFINITY_HOST: c.host,
	PLUGINFINITY_PLUGIN: "demo",
	PLUGINFINITY_EVENT: c.event,
	PLUGINFINITY_ROOT: root,
});

const payload = (c: Case): string => JSON.stringify({ hook_event_name: c.event, respond: c.respond, ...c.input });

export const runBash = (root: string, c: Case): Leg => {
	const state = mkdtempSync(join(tmpdir(), "pf-parity-state-"));
	const run = spawnSync("bash", [join(root, "hooks", "responder.sh")], {
		input: payload(c),
		encoding: "utf8",
		env: environment(root, c, state),
		cwd: root,
	});
	return { stdout: run.stdout, exitCode: run.status ?? -1 };
};

export const HAS_ZIG = spawnSync("zig", ["version"], { encoding: "utf8" }).status === 0;

/** Build the Zig responder once; returns its path. */
export const buildZigResponder = (): string => {
	const dir = mkdtempSync(join(tmpdir(), "pf-parity-zig-"));
	execFileSync("zig", ["build", "-Ddev", "--prefix", dir], { cwd: REPO, stdio: "pipe" });
	return join(dir, "bin", "responder");
};

export const runZig = (responder: string, root: string, c: Case): Leg => {
	const state = mkdtempSync(join(tmpdir(), "pf-parity-state-"));
	const run = spawnSync(responder, [], {
		input: payload(c),
		encoding: "utf8",
		env: environment(root, c, state),
		cwd: root,
	});
	return { stdout: run.stdout, exitCode: run.status ?? -1 };
};

const respond = (input: Readonly<Record<string, unknown>>) =>
	Effect.gen(function* () {
		const ctx = yield* HookContext;
		const field = (name: string) => (typeof input[name] === "string" ? (input[name] as string) : "");
		switch (field("respond")) {
			case "deny":
				return Hook.deny("a reason");
			case "allow":
				return Hook.allow("a reason");
			case "allow, no reason":
				return Hook.allow();
			case "allow, rewritten input":
				return Hook.allow("a reason", { updatedInput: { command: "ls" } });
			case "ask":
				return Hook.ask("a reason");
			case "context":
				return Hook.context("some context");
			case "block":
				return Hook.block("a reason");
			case "system message":
				return Hook.systemMessage("a message");
			case "raw":
				return Hook.raw("claude", { systemMessage: "raw" });
			case "project dir":
				return Hook.context(yield* ctx.projectDir);
			case "session dir":
				return Hook.context(yield* ctx.sessionDir);
			case "tool name":
				return Hook.context(Option.getOrElse(ctx.toolName(field("tool")), () => "none"));
			case "tool prefix":
				return Hook.context(Option.getOrElse(ctx.toolPrefix(field("server")), () => "none"));
			case "has skill":
				return Hook.context(ctx.has("skill", field("name")) ? "yes" : "no");
			default:
				return Hook.noop();
		}
	});

export const runTs = (root: string, c: Case): Promise<Leg> => {
	const state = mkdtempSync(join(tmpdir(), "pf-parity-state-"));
	const module = (Hook[c.event].make as unknown as (handler: (input: never) => unknown) => never)(respond as never);
	return Effect.runPromise(
		runHook(module, {
			argv: [],
			env: environment(root, c, state),
			stdin: Effect.succeed(payload(c)),
			cwd: root,
			script: "responder",
		}).pipe(
			Effect.map((result) => ({ stdout: result.stdout, exitCode: result.exitCode })),
			Effect.provide(NodeServices.layer),
		),
	);
};
