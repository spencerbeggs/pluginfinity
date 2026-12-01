/**
 * pluginfinity's hook contract, platform-free: each hook event's input and output
 * schema, the built-in tool inputs, the host-neutral decisions and their wire
 * encoding, the build facts, and the generators for the JSON Schema files and Zig types.
 *
 * @packageDocumentation
 */
import { Schema } from "effect";
import { HOOK_IO } from "./events.js";
import { CLAUDE_HOOK_EVENTS } from "./hook-events.js";
import { TOOL_INPUTS } from "./tool-inputs.js";

export type { HookIo } from "./events.js";
export { HOOK_IO } from "./events.js";
export { CLAUDE_HOOK_EVENTS, ClaudeHookEvent } from "./hook-events.js";
export { TOOL_INPUTS } from "./tool-inputs.js";
export { hookEventsZig } from "./zig.js";

/**
 * A generated JSON Schema file: its name and its text.
 *
 * @public
 */
export interface HookSchemaFile {
	readonly name: string;
	readonly content: string;
}

const DIALECT = "https://json-schema.org/draft/2020-12/schema";

const render = (schema: Schema.Top): string => {
	const document = Schema.toJsonSchemaDocument(schema);
	const definitions = Object.keys(document.definitions).length === 0 ? {} : { $defs: document.definitions };
	return `${JSON.stringify({ $schema: DIALECT, ...document.schema, ...definitions }, null, "\t")}\n`;
};

/**
 * The JSON Schema documents for every Claude Code hook event, one for its
 * input and one for its output, and one for each built-in tool's
 * `tool_input`. The text is deterministic, so a regeneration that changes
 * nothing writes the same bytes.
 *
 * @public
 */
export const hookSchemaFiles = (): ReadonlyArray<HookSchemaFile> => [
	...CLAUDE_HOOK_EVENTS.flatMap((event) => [
		{ name: `${event}.input.schema.json`, content: render(HOOK_IO[event].input) },
		{ name: `${event}.output.schema.json`, content: render(HOOK_IO[event].output) },
	]),
	...Object.entries(TOOL_INPUTS).map(([tool, schema]) => ({
		name: `tool-input.${tool}.schema.json`,
		content: render(schema),
	})),
];
export { matcherApplies } from "../runtime/input.js";
export type { AllowedTag, Decision, DecisionTag, EventDecision, HookHost } from "./decisions.js";
export { ALLOWED_DECISIONS, ANSWER_EVENTS, DECISION_TAGS, makeDecision, supports } from "./decisions.js";
export type { ComponentKind } from "./facts.js";
export { FACTS_SCHEMA_VERSION, Facts, decodeFacts, factsHas, factsToolName, factsToolPrefix } from "./facts.js";
export type { Encoded, WireContext } from "./wire.js";
export { closedResponse, encodeDecision } from "./wire.js";
