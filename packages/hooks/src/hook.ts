import type { Effect, FileSystem, Path, Result } from "effect";
import type { ChildProcessSpawner } from "effect/process";
import type { Decision, EventDecision } from "./contract/decisions.js";
import { makeDecision } from "./contract/decisions.js";
import type { HOOK_IO } from "./contract/events.js";
import type { ClaudeHookEvent } from "./contract/hook-events.js";
import { CLAUDE_HOOK_EVENTS } from "./contract/hook-events.js";
import type { TOOL_INPUTS } from "./contract/tool-inputs.js";
import type { HookContext } from "./runtime/context.js";

/**
 * The services a handler may require: the hook context and the Node platform's
 * filesystem, path and child processes. The runner provides all of them.
 *
 * @public
 */
export type HookServices = HookContext | FileSystem.FileSystem | Path.Path | ChildProcessSpawner.ChildProcessSpawner;

/**
 * The decoded input of event `E`, in Claude Code's shape on every host.
 *
 * @public
 */
export type EventInput<E extends ClaudeHookEvent> = (typeof HOOK_IO)[E]["input"]["Type"];

/**
 * The `tool_input` of one tool: a built-in tool's documented shape, or a plain
 * record for an MCP or other tool.
 *
 * @public
 */
export type ToolInput<T extends string> = T extends keyof typeof TOOL_INPUTS
	? (typeof TOOL_INPUTS)[T]["Type"]
	: Readonly<Record<string, unknown>>;

/**
 * Event `E`'s input with `tool_input` typed for tools `T`.
 *
 * @public
 */
export type ToolEventInput<E extends ClaudeHookEvent, T extends string> =
	EventInput<E> extends { readonly tool_input: unknown }
		? Omit<EventInput<E>, "tool_input"> & { readonly tool_input: ToolInput<T> }
		: EventInput<E>;

/**
 * What a handler may return: a decision, a `Result` of one, or an `Effect` of
 * one. Any failure, typed or not, falls to the entry's fail policy.
 *
 * @public
 */
export type HandlerResult<E extends ClaudeHookEvent> =
	| EventDecision<E>
	| Result.Result<EventDecision<E>, unknown>
	| Effect.Effect<EventDecision<E>, unknown, HookServices>;

/**
 * The brand a module hook carries.
 *
 * @public
 */
export const HookModuleTypeId = "~@pluginfinity/hooks/HookModule" as const;

/**
 * A module hook: the default export of a hook file, the build's unit of a `module` entry.
 *
 * @public
 */
export interface HookModule<E extends ClaudeHookEvent = ClaudeHookEvent> {
	readonly [HookModuleTypeId]: typeof HookModuleTypeId;
	readonly event: E;
	/** The tools the handler's `tool_input` is typed and decoded for, when it names any. */
	readonly tools: ReadonlyArray<string> | undefined;
	readonly handler: (input: never) => HandlerResult<E>;
}

/**
 * Whether a value is a module hook.
 *
 * @public
 */
export const isHookModule = (u: unknown): u is HookModule =>
	typeof u === "object" && u !== null && (u as Record<string, unknown>)[HookModuleTypeId] === HookModuleTypeId;

/**
 * The builder for one event's module hook.
 *
 * @public
 */
export interface EventBuilder<E extends ClaudeHookEvent> {
	make(handler: (input: EventInput<E>) => HandlerResult<E>): HookModule<E>;
	make<const T extends string | ReadonlyArray<string>>(
		options: { readonly tool: T },
		handler: (
			input: ToolEventInput<E, T extends ReadonlyArray<infer U extends string> ? U : T & string>,
		) => HandlerResult<E>,
	): HookModule<E>;
}

const builder = <E extends ClaudeHookEvent>(event: E): EventBuilder<E> => ({
	make: (...args: ReadonlyArray<unknown>): HookModule<E> => {
		const [first, second] = args;
		const tool =
			typeof first === "function" ? undefined : (first as { readonly tool: string | ReadonlyArray<string> }).tool;
		const handler = (typeof first === "function" ? first : second) as HookModule<E>["handler"];
		return {
			[HookModuleTypeId]: HookModuleTypeId,
			event,
			tools: tool === undefined ? undefined : typeof tool === "string" ? [tool] : [...tool],
			handler,
		};
	},
});

/**
 * The decision constructors a handler returns from, as `Hook` carries them.
 *
 * @public
 */
export interface HookDecisions {
	/** Change nothing. */
	readonly noop: () => Extract<Decision, { readonly _tag: "Noop" }>;
	/** Allow the action; on PreToolUse, optionally with a replacement tool input. */
	readonly allow: (
		reason?: string,
		options?: { readonly updatedInput?: Readonly<Record<string, unknown>> },
	) => Extract<Decision, { readonly _tag: "Allow" }>;
	/** Refuse the action. */
	readonly deny: (reason?: string) => Extract<Decision, { readonly _tag: "Deny" }>;
	/** Ask the user. */
	readonly ask: (reason?: string) => Extract<Decision, { readonly _tag: "Ask" }>;
	/** Block the event's action (on Stop: keep working). */
	readonly block: (reason?: string) => Extract<Decision, { readonly _tag: "Block" }>;
	/** Add text to the model's context. */
	readonly context: (text: string) => Extract<Decision, { readonly _tag: "Context" }>;
	/** Show the user a message. */
	readonly systemMessage: (text: string) => Extract<Decision, { readonly _tag: "SystemMessage" }>;
	/** Wake the agent from a background hook (an `asyncRewake` entry only). */
	readonly rewake: (message: string) => Extract<Decision, { readonly _tag: "Rewake" }>;
	/** Send a host-specific JSON response verbatim, only on that host. */
	readonly raw: (
		host: "claude" | "copilot",
		json: Readonly<Record<string, unknown>>,
	) => Extract<Decision, { readonly _tag: "Raw" }>;
}

/**
 * The module hook builders, one per Claude Code event, and the decision
 * constructors a handler returns.
 *
 * @example
 * ```ts
 * import { Hook } from "@pluginfinity/hooks";
 *
 * export default Hook.PreToolUse.make({ tool: "Bash" }, (event) =>
 * 	event.tool_input.command.includes("rm -rf /") ? Hook.deny("not here") : Hook.allow(),
 * );
 * ```
 *
 * @public
 */
export const Hook: { readonly [E in ClaudeHookEvent]: EventBuilder<E> } & HookDecisions = {
	...(Object.fromEntries(CLAUDE_HOOK_EVENTS.map((event) => [event, builder(event)])) as {
		readonly [E in ClaudeHookEvent]: EventBuilder<E>;
	}),
	noop: () => makeDecision.Noop(),
	allow: (reason, options) =>
		makeDecision.Allow({
			...(reason === undefined ? {} : { reason }),
			...(options?.updatedInput === undefined ? {} : { updatedInput: options.updatedInput }),
		}),
	deny: (reason) => makeDecision.Deny(reason === undefined ? {} : { reason }),
	ask: (reason) => makeDecision.Ask(reason === undefined ? {} : { reason }),
	block: (reason) => makeDecision.Block(reason === undefined ? {} : { reason }),
	context: (text) => makeDecision.Context({ text }),
	systemMessage: (text) => makeDecision.SystemMessage({ text }),
	rewake: (message) => makeDecision.Rewake({ message }),
	raw: (host, json) => makeDecision.Raw({ host, json }),
};
