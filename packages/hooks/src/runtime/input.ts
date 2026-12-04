import type { HookHost } from "@pluginfinity/core/contract";

export { matcherApplies } from "@pluginfinity/core/contract";

/** A JSON object. */
export type JsonObject = Record<string, unknown>;

const isObject = (value: unknown): value is JsonObject =>
	typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * Read stdin's text as a JSON object, or `undefined` when it is anything else.
 * The hook libraries treat a non-object as no input.
 */
export const parseInput = (text: string): JsonObject | undefined => {
	try {
		const value: unknown = JSON.parse(text);
		return isObject(value) ? value : undefined;
	} catch {
		return undefined;
	}
};

const snake = (key: string): string => key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);

// Copilot keeps its own tool input key names under Claude event and tool names.
const ALIASES: ReadonlyArray<readonly [string, string]> = [
	["path", "file_path"],
	["file_text", "content"],
	["old_str", "old_string"],
	["new_str", "new_string"],
];

const toolArgs = (value: unknown): unknown => {
	let args = value;
	if (typeof args === "string") {
		try {
			args = JSON.parse(args);
		} catch {
			return value;
		}
	}
	if (!isObject(args)) return args;
	const fixed: JsonObject = { ...args };
	for (const [theirs, ours] of ALIASES) if (theirs in args && !(ours in args)) fixed[ours] = args[theirs];
	return fixed;
};

/**
 * An input the way Claude Code would send it, as the bash `hook_envelope
 * claude` and the Zig `claudeEnvelope` give it. On Copilot: snake_case top-level
 * keys, `toolName` and `toolArgs` as `tool_name` and `tool_input` (parsed when a
 * string), Copilot's tool input key names mapped to Claude's where Claude's is
 * absent. On both: `hook_event_name` filled in from `event` when missing.
 */
export const claudeEnvelope = (host: HookHost, event: string, input: JsonObject): JsonObject => {
	const out: JsonObject = {};
	for (const [key, value] of Object.entries(input)) {
		if (host !== "copilot") out[key] = value;
		else if (key === "toolName") out.tool_name = value;
		else if (key === "toolArgs" || key === "tool_input") out.tool_input = toolArgs(value);
		else out[snake(key)] = value;
	}
	if (!("hook_event_name" in out) && event !== "") out.hook_event_name = event;
	return out;
};

/** The Claude event name: `PLUGINFINITY_EVENT`, else the input's `hook_event_name`, else "". */
export const resolveEvent = (env: Readonly<Record<string, string | undefined>>, input: JsonObject): string => {
	const fromEnv = env.PLUGINFINITY_EVENT ?? "";
	if (fromEnv !== "") return fromEnv;
	return typeof input.hook_event_name === "string" ? input.hook_event_name : "";
};

/** The input field a run-time matcher reads on the events a host may ignore the matcher for. */
export const matchField = (event: string): string | undefined =>
	({ SessionStart: "source", SessionEnd: "reason", SubagentStop: "agent_type" })[event];
