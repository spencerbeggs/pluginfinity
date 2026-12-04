import type { Decision, HookHost } from "./decisions.js";
import { supports } from "./decisions.js";

/**
 * What `encodeDecision` needs to know about the call it answers.
 *
 * @public
 */
export interface WireContext {
	readonly host: HookHost;
	/** The Claude event name. */
	readonly event: string;
	/** The plugin's name on this host, used in default reasons. */
	readonly plugin?: string;
	/** Whether the entry sets `asyncRewake`, the one case a hook may exit 2. */
	readonly asyncRewake?: boolean;
}

/**
 * A decision as the host reads it: the stdout to print, the stderr, the exit
 * code, and a line for the debug or error log when the decision lost something.
 *
 * @public
 */
export interface Encoded {
	readonly stdout: string;
	readonly stderr: string;
	readonly exitCode: 0 | 2;
	readonly debug?: string;
	readonly log?: string;
}

const out = (body: unknown, extra: { debug?: string } = {}): Encoded => ({
	stdout: `${JSON.stringify(body)}\n`,
	stderr: "",
	exitCode: 0,
	...extra,
});

const silent = (extra: { debug?: string; log?: string }): Encoded => ({
	stdout: "",
	stderr: "",
	exitCode: 0,
	...extra,
});

const blockedBy = (plugin: string | undefined): string => `Blocked by ${plugin ?? "a plugin"}`;

const permission = (
	context: WireContext,
	decision: "allow" | "deny" | "ask",
	reason: string,
	updatedInput: Readonly<Record<string, unknown>> | undefined,
): Encoded => {
	const event = context.event === "" ? "PreToolUse" : context.event;
	let debug: string | undefined;
	let input = updatedInput;
	if (input !== undefined && event !== "PreToolUse") {
		debug = `hook_allow: ${event} takes no updated input; sent the decision without it`;
		input = undefined;
	}
	const body = {
		permissionDecision: decision,
		...(reason === "" ? {} : { permissionDecisionReason: reason }),
		...(input === undefined ? {} : { [context.host === "copilot" ? "modifiedArgs" : "updatedInput"]: input }),
	};
	const wire = context.host === "copilot" ? body : { hookSpecificOutput: { hookEventName: event, ...body } };
	return out(wire, debug === undefined ? {} : { debug });
};

const HELPER: Record<Decision["_tag"], string> = {
	Noop: "hook_noop",
	Allow: "hook_allow",
	Deny: "hook_deny",
	Ask: "hook_ask",
	Block: "hook_block",
	Context: "hook_context",
	SystemMessage: "hook_system_message",
	Rewake: "hook_rewake",
	Raw: "hook_raw",
};

/**
 * Write a decision in the host's wire format, the same bytes the bash hook
 * library prints for the matching helper. A decision the host does not honour
 * on the event answers `{}` with a debug line.
 *
 * @public
 */
export const encodeDecision = (context: WireContext, decision: Decision): Encoded => {
	if (!supports(context.host, decision._tag, context.event)) {
		return out({}, { debug: `${HELPER[decision._tag]} does nothing on ${context.host} for ${context.event}` });
	}
	switch (decision._tag) {
		case "Noop":
			return out({});
		case "Allow":
			return permission(context, "allow", decision.reason ?? "", decision.updatedInput);
		case "Deny":
			return permission(context, "deny", decision.reason || blockedBy(context.plugin), undefined);
		case "Ask":
			return permission(context, "ask", decision.reason ?? "", undefined);
		case "Block":
			return out({ decision: "block", reason: decision.reason || blockedBy(context.plugin) });
		case "Context":
			return out(
				context.host === "copilot"
					? { additionalContext: decision.text }
					: { hookSpecificOutput: { hookEventName: context.event, additionalContext: decision.text } },
			);
		case "SystemMessage":
			return out({ systemMessage: decision.text });
		case "Rewake":
			if (context.asyncRewake !== true)
				return silent({ log: "hook_rewake: this entry does not set asyncRewake; ignored" });
			return { stdout: "", stderr: `${decision.message}\n`, exitCode: 2 };
		case "Raw":
			if (decision.host !== context.host) {
				return silent({ debug: `hook_raw for ${decision.host} skipped on ${context.host}` });
			}
			return out(decision.json);
	}
};

const NO_CLOSED_RESPONSE: ReadonlySet<string> = new Set(["TaskCompleted", "TeammateIdle"]);

/**
 * The answer of an entry that fails closed when its hook failed before
 * answering: a deny where the event takes one, else a block, else nothing.
 * As in the bash library, a Stop or SubagentStop hook sends nothing while
 * `stop_hook_active` is true (a block would loop), and TaskCompleted and
 * TeammateIdle send nothing (a block sends a teammate back to a hook that will
 * not run).
 *
 * @public
 */
export const closedResponse = (context: WireContext, input: unknown, code: number): Encoded | undefined => {
	const { event, host } = context;
	if (NO_CLOSED_RESPONSE.has(event)) return undefined;
	if ((event === "Stop" || event === "SubagentStop") && isStopActive(input)) return undefined;
	const reason = `${context.plugin ?? "a plugin"} hook failed (exit ${code})`;
	if (supports(host, "Deny", event)) return permission(context, "deny", reason, undefined);
	if (supports(host, "Block", event)) return out({ decision: "block", reason });
	return undefined;
};

const isStopActive = (input: unknown): boolean =>
	typeof input === "object" && input !== null && (input as { stop_hook_active?: unknown }).stop_hook_active === true;
