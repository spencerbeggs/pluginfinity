import { Schema } from "effect";

/**
 * Every Claude Code hook event, the vocabulary a plugin's `hooks` config is
 * written in. Each target maps these to its own names.
 *
 * @public
 */
export const CLAUDE_HOOK_EVENTS = [
	"SessionStart",
	"Setup",
	"UserPromptSubmit",
	"UserPromptExpansion",
	"PreSkillShellCommand",
	"PreToolUse",
	"PermissionRequest",
	"PermissionDenied",
	"PostToolUse",
	"PostToolUseFailure",
	"PostToolBatch",
	"Notification",
	"MessageDisplay",
	"SubagentStart",
	"SubagentStop",
	"TaskCreated",
	"TaskCompleted",
	"Stop",
	"StopFailure",
	"TeammateIdle",
	"InstructionsLoaded",
	"ConfigChange",
	"CwdChanged",
	"DirectoryAdded",
	"FileChanged",
	"WorktreeCreate",
	"WorktreeRemove",
	"PreCompact",
	"PostCompact",
	"PreModelSwitch",
	"PostModelSwitch",
	"Elicitation",
	"ElicitationResult",
	"SessionEnd",
] as const;

/**
 * A Claude Code hook event name.
 *
 * @public
 */
export const ClaudeHookEvent = Schema.Literals(CLAUDE_HOOK_EVENTS);

/**
 * The decoded `ClaudeHookEvent`.
 *
 * @public
 */
export type ClaudeHookEvent = typeof ClaudeHookEvent.Type;
