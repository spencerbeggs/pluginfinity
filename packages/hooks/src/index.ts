/**
 * pluginfinity's hook contract and hook builder.
 *
 * @remarks
 * The contract (each hook event's input and output schema, the built-in tool
 * inputs, and the generators for their JSON Schema files and Zig types) is
 * also served platform-free from `@pluginfinity/hooks/contract`.
 *
 * @packageDocumentation
 */

export * from "./contract/index.js";
export type {
	EventBuilder,
	EventInput,
	HandlerResult,
	HookDecisions,
	HookModule,
	HookServices,
	ToolEventInput,
	ToolInput,
} from "./hook.js";
export { Hook, HookModuleTypeId, isHookModule } from "./hook.js";
export { main } from "./main.js";
export type { HookContextOptions, HookContextShape } from "./runtime/context.js";
export { HookContext } from "./runtime/context.js";
export type { HookModuleSource, RunIo, RunResult } from "./runtime/runner.js";
export { DESCRIBE_FLAG, runHook } from "./runtime/runner.js";
export { HOOKS_VERSION } from "./version.js";
