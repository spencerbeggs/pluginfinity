import { assert, describe, it } from "@effect/vitest";
import { Effect } from "effect";
import { McpServers } from "../src/index.js";
import { decodeStrict } from "./utils/decode.js";

const decode = decodeStrict(McpServers);

describe("McpServers", () => {
	it.effect("accepts stdio and remote servers in Claude Code's .mcp.json shape", () =>
		Effect.gen(function* () {
			const servers = {
				local: { command: "bash", args: [`\${PLUGIN_ROOT}/mcp/serve.sh`], env: { MODE: "x" }, cwd: `\${PLUGIN_ROOT}` },
				typed: { type: "stdio" as const, command: "bash" },
				docs: { type: "http" as const, url: "https://example.com/mcp", headers: { Authorization: "Bearer x" } },
				events: { type: "sse" as const, url: "http://localhost:3000/sse" },
			};
			assert.deepStrictEqual(yield* decode(servers), servers);
		}),
	);

	const placeholders = [`\${user_config.api}`, `\${user_config.base}/mcp`, `https://\${user_config.host}/mcp`];
	for (const url of placeholders) {
		it.effect(`accepts the remote url ${url}`, () =>
			Effect.gen(function* () {
				const servers = { a: { type: "http" as const, url } };
				assert.deepStrictEqual(yield* decode(servers), servers);
			}),
		);
	}

	const rejected: ReadonlyArray<readonly [string, unknown]> = [
		["a remote server without a url", { a: { type: "http" } }],
		["a non-http url", { a: { type: "http", url: "ftp://example.com" } }],
		["a non-http url holding a placeholder", { a: { type: "http", url: `ftp://\${user_config.host}` } }],
		["a malformed placeholder as the address", { a: { type: "http", url: `\${user_config.a-b}` } }],
		["another placeholder as the address", { a: { type: "http", url: `\${API_URL}` } }],
		["an unknown transport", { a: { type: "websocket", url: "https://example.com" } }],
		["a stdio server without a command", { a: { args: ["x"] } }],
		["a url on a stdio server", { a: { command: "bash", url: "https://example.com" } }],
		["a PLUGINFINITY_ env key on a stdio server", { local: { command: "sh", env: { PLUGINFINITY_LIB: "x" } } }],
	];
	for (const [label, input] of rejected) {
		it.effect(`rejects ${label}`, () =>
			Effect.gen(function* () {
				const error = yield* Effect.flip(decode(input));
				assert.strictEqual(error._tag, "SchemaError");
			}),
		);
	}
});
