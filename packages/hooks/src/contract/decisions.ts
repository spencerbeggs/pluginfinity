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
/**
 * The events on which each host honours each answer, the one source `supports`,
 * `ALLOWED_DECISIONS` and `AllowedTag` read. It mirrors the bash library's
 * `hook_supports` and `okf/references/*-plugin-format.md`.
 *
 * @remarks
 * `Allow`, `Ask` and `Deny` are honoured on `PreToolUse` by both hosts and, on
 * Claude Code only, on `permission` events (and `Deny` also on `denyOnly`).
 * `SystemMessage` is honoured on Claude Code on every event but
 * `noSystemMessage`, and never on Copilot. `Noop`, `Raw` and `Rewake` work everywhere.
 *
 * @public
 */
export const ANSWER_EVENTS = {
	permission: ["PreToolUse", "PreModelSwitch"],
	denyOnly: ["PreSkillShellCommand"],
	noSystemMessage: [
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
	],
	context: {
		claude: [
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
		],
		copilot: ["SessionStart", "SubagentStart", "PostToolUse", "Notification"],
	},
	block: {
		claude: [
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
		],
		copilot: ["Stop", "SubagentStop"],
	},
} as const satisfies {
	readonly permission: ReadonlyArray<ClaudeHookEvent>;
	readonly denyOnly: ReadonlyArray<ClaudeHookEvent>;
	readonly noSystemMessage: ReadonlyArray<ClaudeHookEvent>;
	readonly context: Readonly<Record<HookHost, ReadonlyArray<ClaudeHookEvent>>>;
	readonly block: Readonly<Record<HookHost, ReadonlyArray<ClaudeHookEvent>>>;
};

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
			return host === "claude" && !has(ANSWER_EVENTS.noSystemMessage, event);
		case "Allow":
		case "Deny":
		case "Ask":
			if (event === "PreToolUse") return true;
			if (host !== "claude") return false;
			return has(ANSWER_EVENTS.permission, event) || (tag === "Deny" && has(ANSWER_EVENTS.denyOnly, event));
		case "Context":
			return has(ANSWER_EVENTS.context[host], event);
		case "Block":
			return has(ANSWER_EVENTS.block[host], event);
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
 * The decision tags event `E` takes, as a type: the same set `ALLOWED_DECISIONS`
 * holds, read from {@link ANSWER_EVENTS}.
 *
 * @public
 */
export type AllowedTag<E extends ClaudeHookEvent> =
	| "Noop"
	| "Raw"
	| "Rewake"
	| (E extends (typeof ANSWER_EVENTS)["permission"][number] ? "Allow" | "Ask" : never)
	| (E extends (typeof ANSWER_EVENTS)["permission"][number] | (typeof ANSWER_EVENTS)["denyOnly"][number]
			? "Deny"
			: never)
	| (E extends
			| (typeof ANSWER_EVENTS)["context"]["claude"][number]
			| (typeof ANSWER_EVENTS)["context"]["copilot"][number]
			? "Context"
			: never)
	| (E extends (typeof ANSWER_EVENTS)["block"]["claude"][number] | (typeof ANSWER_EVENTS)["block"]["copilot"][number]
			? "Block"
			: never)
	| (E extends (typeof ANSWER_EVENTS)["noSystemMessage"][number] ? never : "SystemMessage");

/**
 * The decisions event `E` takes.
 *
 * @public
 */
export type EventDecision<E extends ClaudeHookEvent> = Extract<Decision, { readonly _tag: AllowedTag<E> }>;
