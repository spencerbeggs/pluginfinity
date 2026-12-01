import { Data } from "effect";
import type { ClaudeHookEvent } from "./hook-events.js";
import { CLAUDE_HOOK_EVENTS } from "./hook-events.js";

/**
 * A host pluginfinity builds hooks for.
 *
 * @public
 */
export type HookHost = "claude" | "copilot";

/**
 * What a hook answers, in host-neutral terms. Each host's wire format is
 * written from it by `encodeDecision`.
 *
 * @public
 */
export type Decision = Data.TaggedEnum<{
	/** Change nothing. */
	// biome-ignore lint/complexity/noBannedTypes: Data.TaggedEnum spells a case with no fields as {}
	Noop: {};
	/** Allow the action, with an optional reason and, on PreToolUse, a replacement tool input. */
	Allow: { readonly reason?: string; readonly updatedInput?: Readonly<Record<string, unknown>> };
	/** Refuse the action. */
	Deny: { readonly reason?: string };
	/** Ask the user. */
	Ask: { readonly reason?: string };
	/** Block the event's action (on Stop: keep working). */
	Block: { readonly reason?: string };
	/** Add text to the model's context. */
	Context: { readonly text: string };
	/** Show the user a message. */
	SystemMessage: { readonly text: string };
	/** Wake the agent from a background hook (an `asyncRewake` entry only). */
	Rewake: { readonly message: string };
	/** Send a host-specific JSON response verbatim, only on that host. */
	Raw: { readonly host: HookHost; readonly json: Readonly<Record<string, unknown>> };
}>;

/**
 * The constructors for each `Decision`.
 *
 * @public
 */
export const makeDecision = Data.taggedEnum<Decision>();

/**
 * A `Decision` tag.
 *
 * @public
 */
export type DecisionTag = Decision["_tag"];

// The events whose systemMessage Claude Code discards, or delivers somewhere the user does not see.
const CLAUDE_NO_SYSTEM_MESSAGE = [
	"Setup",
	"InstructionsLoaded",
	"MessageDisplay",
	"Notification",
	"StopFailure",
	"ConfigChange",
	"DirectoryAdded",
	"WorktreeCreate",
	"WorktreeRemove",
	"PreCompact",
	"PostCompact",
	"SessionEnd",
	"Elicitation",
	"ElicitationResult",
] as const satisfies ReadonlyArray<ClaudeHookEvent>;
const CLAUDE_CONTEXT = [
	"SessionStart",
	"SubagentStart",
	"PostModelSwitch",
	"UserPromptSubmit",
	"UserPromptExpansion",
	"PreToolUse",
	"PostToolUse",
	"PostToolUseFailure",
	"PostToolBatch",
	"Stop",
	"SubagentStop",
] as const satisfies ReadonlyArray<ClaudeHookEvent>;
const COPILOT_CONTEXT = [
	"SessionStart",
	"SubagentStart",
	"PostToolUse",
	"Notification",
] as const satisfies ReadonlyArray<ClaudeHookEvent>;
const CLAUDE_BLOCK = [
	"UserPromptSubmit",
	"UserPromptExpansion",
	"PreSkillShellCommand",
	"PostToolUse",
	"PostToolBatch",
	"Stop",
	"SubagentStop",
	"ConfigChange",
	"PreCompact",
	"TaskCreated",
	"TaskCompleted",
	"TeammateIdle",
	"PreModelSwitch",
	"Elicitation",
	"ElicitationResult",
] as const satisfies ReadonlyArray<ClaudeHookEvent>;
const COPILOT_BLOCK = ["Stop", "SubagentStop"] as const satisfies ReadonlyArray<ClaudeHookEvent>;

const has = (events: ReadonlyArray<string>, event: string): boolean => events.includes(event);

/**
 * Whether `host` honours a decision on `event`. It mirrors the bash library's
 * `hook_supports` (and `okf/references/*-plugin-format.md`).
 *
 * @public
 */
export const supports = (host: HookHost, tag: DecisionTag, event: string): boolean => {
	switch (tag) {
		case "Noop":
		case "Raw":
		case "Rewake":
			return true;
		case "SystemMessage":
			return host === "claude" && !has(CLAUDE_NO_SYSTEM_MESSAGE, event);
		case "Allow":
		case "Deny":
		case "Ask":
			if (event === "PreToolUse") return true;
			if (host !== "claude") return false;
			return event === "PreModelSwitch" || (tag === "Deny" && event === "PreSkillShellCommand");
		case "Context":
			return has(host === "claude" ? CLAUDE_CONTEXT : COPILOT_CONTEXT, event);
		case "Block":
			return has(host === "claude" ? CLAUDE_BLOCK : COPILOT_BLOCK, event);
	}
};

/**
 * Every `Decision` tag.
 *
 * @public
 */
export const DECISION_TAGS: ReadonlyArray<DecisionTag> = [
	"Noop",
	"Allow",
	"Deny",
	"Ask",
	"Block",
	"Context",
	"SystemMessage",
	"Rewake",
	"Raw",
];

/**
 * The decisions a hook may give on each event: those either host honours
 * there, plus `Noop`, `Raw` and `Rewake`, which every event takes.
 *
 * @public
 */
export const ALLOWED_DECISIONS: Readonly<Record<ClaudeHookEvent, ReadonlyArray<DecisionTag>>> = Object.fromEntries(
	CLAUDE_HOOK_EVENTS.map((event) => [
		event,
		DECISION_TAGS.filter((tag) => supports("claude", tag, event) || supports("copilot", tag, event)),
	]),
) as unknown as Record<ClaudeHookEvent, ReadonlyArray<DecisionTag>>;

/**
 * The decision tags event `E` takes, as a type: the same set `ALLOWED_DECISIONS` holds.
 *
 * @remarks
 * Each branch spells out an event list from `supports`: the permission events, the
 * `Context` events of Claude Code and Copilot, their `Block` events, and every event
 * but the ones whose `systemMessage` Claude Code discards. They are written out here
 * rather than derived from those lists, so the published declarations name no
 * internal constant; a change to one list must be made in both places.
 *
 * @public
 */
export type AllowedTag<E extends ClaudeHookEvent> =
	| "Noop"
	| "Raw"
	| "Rewake"
	| (E extends "PreToolUse" | "PreModelSwitch" ? "Allow" | "Ask" : never)
	| (E extends "PreToolUse" | "PreModelSwitch" | "PreSkillShellCommand" ? "Deny" : never)
	| (E extends
			| "SessionStart"
			| "SubagentStart"
			| "PostModelSwitch"
			| "UserPromptSubmit"
			| "UserPromptExpansion"
			| "PreToolUse"
			| "PostToolUse"
			| "PostToolUseFailure"
			| "PostToolBatch"
			| "Stop"
			| "SubagentStop"
			| "Notification"
			? "Context"
			: never)
	| (E extends
			| "UserPromptSubmit"
			| "UserPromptExpansion"
			| "PreSkillShellCommand"
			| "PostToolUse"
			| "PostToolBatch"
			| "Stop"
			| "SubagentStop"
			| "ConfigChange"
			| "PreCompact"
			| "TaskCreated"
			| "TaskCompleted"
			| "TeammateIdle"
			| "PreModelSwitch"
			| "Elicitation"
			| "ElicitationResult"
			? "Block"
			: never)
	| (E extends
			| "Setup"
			| "InstructionsLoaded"
			| "MessageDisplay"
			| "Notification"
			| "StopFailure"
			| "ConfigChange"
			| "DirectoryAdded"
			| "WorktreeCreate"
			| "WorktreeRemove"
			| "PreCompact"
			| "PostCompact"
			| "SessionEnd"
			| "Elicitation"
			| "ElicitationResult"
			? never
			: "SystemMessage");

/**
 * The decisions event `E` takes.
 *
 * @public
 */
export type EventDecision<E extends ClaudeHookEvent> = Extract<Decision, { readonly _tag: AllowedTag<E> }>;
