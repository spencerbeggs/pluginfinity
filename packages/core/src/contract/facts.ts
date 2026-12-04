import { Option, Schema } from "effect";

/**
 * The version of `lib/pluginfinity/facts.json` this release writes and reads.
 * The build writes it as `schema`; a module hook bundled against another
 * release is refused at build time, so the number is a check, not a migration.
 *
 * @public
 */
export const FACTS_SCHEMA_VERSION = 1;

const Strings = Schema.Array(Schema.String);

/**
 * What `lib/pluginfinity/facts.json` holds: what a program hook reads where a
 * script sources `tools.sh`, `host.sh` and `env.sh`. Every field is optional,
 * and a key this release does not know is ignored.
 *
 * @public
 */
export const Facts = Schema.Struct({
	schema: Schema.optionalKey(Schema.Number),
	host: Schema.optionalKey(Schema.String),
	plugin: Schema.optionalKey(Schema.String),
	tools: Schema.optionalKey(
		Schema.Struct({
			/** Claude Code tool name to the host's run-time name. */
			names: Schema.optionalKey(Schema.Record(Schema.String, Schema.String)),
			/** The plugin's name on Claude Code, which own MCP tools are written under. */
			plugin: Schema.optionalKey(Schema.String),
			/** The host's own MCP tool name, with `{plugin}`, `{server}` and `{tool}`. */
			mcp: Schema.optionalKey(Schema.String),
			servers: Schema.optionalKey(Strings),
			/** `keep` a name the table does not list, or treat it as having no name here. */
			unlisted: Schema.optionalKey(Schema.String),
		}),
	),
	has: Schema.optionalKey(
		Schema.Struct({
			skills: Schema.optionalKey(Strings),
			agents: Schema.optionalKey(Strings),
			monitors: Schema.optionalKey(Strings),
			servers: Schema.optionalKey(Strings),
		}),
	),
	env: Schema.optionalKey(
		Schema.Struct({
			/** Declared session variable to its default. */
			vars: Schema.optionalKey(Schema.Record(Schema.String, Schema.String)),
		}),
	),
});

/**
 * The decoded `Facts`.
 *
 * @public
 */
export type Facts = typeof Facts.Type;

const decode = Schema.decodeUnknownOption(Schema.fromJsonString(Facts));

/**
 * Read the text of a `facts.json`, or `undefined` when it is not one.
 *
 * @public
 */
export const decodeFacts = (text: string): Facts | undefined => Option.getOrUndefined(decode(text));

/**
 * A component kind `has` answers for.
 *
 * @public
 */
export type ComponentKind = "skill" | "agent" | "monitor" | "server";

const fill = (template: string, plugin: string, server: string, tool: string): string =>
	template.replaceAll("{plugin}", plugin).replaceAll("{server}", server).replaceAll("{tool}", tool);

/**
 * The host's run-time name for a Claude Code tool, or none when the host has
 * none. An own MCP tool is written `mcp__plugin_<plugin>_<server>__<tool>`, as
 * Claude Code names it. It mirrors `hook_tool_name` and the Zig `toolName`.
 *
 * @public
 */
export const factsToolName = (facts: Facts, name: string): Option.Option<string> => {
	if (name === "") return Option.none();
	const tools = facts.tools ?? {};
	const spelled = tools.names?.[name];
	if (spelled !== undefined) return Option.some(spelled);
	const plugin = tools.plugin ?? "";
	const own = `mcp__plugin_${plugin}_`;
	const servers = tools.servers ?? [];
	if ((tools.mcp ?? "") !== "" && name.startsWith(own)) {
		const rest = name.slice(own.length);
		// Try each "__" as the boundary between server and tool, as the build does.
		for (let split = rest.indexOf("__"); split !== -1; split = rest.indexOf("__", split + 2)) {
			const server = rest.slice(0, split);
			const tool = rest.slice(split + 2);
			if (server !== "" && tool !== "" && servers.includes(server)) {
				return Option.some(fill(tools.mcp ?? "", plugin, server, tool));
			}
		}
	}
	return (tools.unlisted ?? "keep") === "keep" ? Option.some(name) : Option.none();
};

/**
 * The run-time prefix of one of the plugin's own MCP servers, or none for a
 * server the plugin does not declare.
 *
 * @public
 */
export const factsToolPrefix = (facts: Facts, server: string): Option.Option<string> => {
	const tools = facts.tools ?? {};
	if (server === "" || (tools.mcp ?? "") === "" || !(tools.servers ?? []).includes(server)) return Option.none();
	const spelled = fill(tools.mcp ?? "", tools.plugin ?? "", server, "{tool}");
	const at = spelled.indexOf("{tool}");
	return Option.some(at === -1 ? spelled : spelled.slice(0, at));
};

/**
 * Whether the build ships a component on this host.
 *
 * @public
 */
export const factsHas = (facts: Facts, kind: ComponentKind, name: string): boolean => {
	const has = facts.has ?? {};
	const list = { skill: has.skills, agent: has.agents, monitor: has.monitors, server: has.servers }[kind] ?? [];
	return list.includes(name);
};
