/**
 * @module-tag int
 */
import { assert, describe, it } from "@effect/vitest";
import { CLAUDE_HOOK_EVENTS } from "@pluginfinity/core/contract";
import { CLAUDE, COPILOT } from "@pluginfinity/targets";
import { beforeAll } from "vitest";
import type { Case } from "./utils/parity.js";
import { HAS_ZIG, buildZigResponder, pluginRoot, runBash, runTs, runZig } from "./utils/parity.js";

// The guard against three hook libraries drifting apart: every decision on
// every event, and the shared helpers, give the same stdout and exit code from
// hook.sh, hook.zig and @pluginfinity/hooks, on both hosts.

const DECISIONS = [
	"noop",
	"deny",
	"allow",
	"allow, no reason",
	"allow, rewritten input",
	"ask",
	"context",
	"block",
	"system message",
	"raw",
];

const HELPERS: ReadonlyArray<{ readonly respond: string; readonly input: Readonly<Record<string, unknown>> }> = [
	{ respond: "project dir", input: { cwd: "/" } },
	{ respond: "session dir", input: { cwd: "/" } },
	{ respond: "tool name", input: { tool: "Read" } },
	{ respond: "tool name", input: { tool: "Bash" } },
	{ respond: "tool name", input: { tool: "mcp__plugin_demo_db__query" } },
	{ respond: "tool name", input: { tool: "NoSuchTool" } },
	{ respond: "tool prefix", input: { server: "db" } },
	{ respond: "tool prefix", input: { server: "other" } },
	{ respond: "has skill", input: { name: "review" } },
	{ respond: "has skill", input: { name: "absent" } },
];

const HOSTS = [
	{ host: "claude", target: CLAUDE },
	{ host: "copilot", target: COPILOT },
] as const;

const cases = (host: "claude" | "copilot"): ReadonlyArray<Case> => [
	...CLAUDE_HOOK_EVENTS.flatMap((event) => DECISIONS.map((respond) => ({ host, event, respond }))),
	// PostToolUse takes context on both hosts, so a helper's answer is visible on each.
	...HELPERS.map(({ respond, input }) => ({ host, event: "PostToolUse" as const, respond, input })),
];

const label = (c: Case) => `${c.host} ${c.event} ${c.respond} ${JSON.stringify(c.input ?? {})}`;

describe("hook library parity", () => {
	let zig = "";
	beforeAll(() => {
		if (HAS_ZIG) zig = buildZigResponder();
	}, 300_000);

	// A CI job that installs Zig sets PLUGINFINITY_REQUIRE_ZIG=1, so the Zig leg cannot be skipped there unnoticed.
	it("has zig when the environment requires it", () => {
		if (process.env.PLUGINFINITY_REQUIRE_ZIG === "1")
			assert.isTrue(HAS_ZIG, "install Zig 0.17.1 where these tests run");
	});

	for (const { host, target } of HOSTS) {
		it(`the TypeScript runtime answers as hook.sh does on ${host}`, async () => {
			const root = pluginRoot(target, host);
			// Controls: the legs really answer, so an empty pair cannot pass as agreement.
			const deny = await runTs(root, { host, event: "PreToolUse", respond: "deny" });
			assert.include(deny.stdout, '"permissionDecision":"deny"');
			const read = await runTs(root, { host, event: "PostToolUse", respond: "tool name", input: { tool: "Read" } });
			assert.include(read.stdout, host === "copilot" ? '"view"' : '"Read"');
			const drift: Array<string> = [];
			for (const c of cases(host)) {
				const bash = runBash(root, c);
				const ts = await runTs(root, c);
				if (ts.stdout !== bash.stdout || ts.exitCode !== bash.exitCode) {
					drift.push(
						`${label(c)}: bash ${JSON.stringify(bash.stdout)} (${bash.exitCode}), ts ${JSON.stringify(ts.stdout)} (${ts.exitCode})`,
					);
				}
			}
			assert.deepStrictEqual(drift, []);
		}, 300_000);

		it.skipIf(!HAS_ZIG)(
			`the TypeScript runtime answers as hook.zig does on ${host}`,
			async () => {
				const root = pluginRoot(target, host);
				const drift: Array<string> = [];
				for (const c of cases(host)) {
					const native = runZig(zig, root, c);
					const ts = await runTs(root, c);
					if (ts.stdout !== native.stdout || ts.exitCode !== native.exitCode) {
						drift.push(
							`${label(c)}: zig ${JSON.stringify(native.stdout)} (${native.exitCode}), ts ${JSON.stringify(ts.stdout)} (${ts.exitCode})`,
						);
					}
				}
				assert.deepStrictEqual(drift, []);
			},
			300_000,
		);
	}
});
