import { assert, describe, it } from "@effect/vitest";
import { Effect } from "effect";
import { UserConfig } from "../src/index.js";
import { decodeStrict } from "./utils/decode.js";

const decode = decodeStrict(UserConfig);

const base = { type: "string" as const, title: "API", description: "Which API the server uses" };
const URLS = ["https://api.example.com/mcp", "https://staging-api.example.com/mcp"];

describe("UserConfig", () => {
	it.effect("accepts every field, unchanged", () =>
		Effect.gen(function* () {
			const options = {
				api: { ...base, default: URLS[0], options: URLS, required: true },
				_Token2: { ...base, sensitive: true },
				tags: { ...base, multiple: true, default: ["a", "b"] },
				retries: { type: "number" as const, title: "T", description: "D", default: 3, min: 0, max: 9 },
				verbose: { type: "boolean" as const, title: "T", description: "D", default: false },
				dir: { type: "directory" as const, title: "T", description: "D" },
				file: { type: "file" as const, title: "T", description: "D" },
				long: { ...base, options: ["x".repeat(64)] },
			};
			assert.deepStrictEqual(yield* decode(options), options);
		}),
	);

	const rejected: ReadonlyArray<readonly [label: string, input: unknown, says: string]> = [
		["a key with a hyphen", { "a-b": base }, "a-b"],
		["a key starting with a digit", { "1a": base }, "1a"],
		["an unknown field", { a: { ...base, secret: true } }, "secret"],
		["no type", { a: { title: "T", description: "D" } }, "type"],
		["no title", { a: { type: "string", description: "D" } }, "title"],
		["no description", { a: { type: "string", title: "T" } }, "description"],
		["an unknown type", { a: { ...base, type: "url" } }, "type"],
		["options on a number", { a: { ...base, type: "number", options: ["1"] } }, 'set type to "string"'],
		["options with multiple", { a: { ...base, options: ["x"], multiple: true } }, "multiple or sensitive"],
		["options with sensitive", { a: { ...base, options: ["x"], sensitive: true } }, "multiple or sensitive"],
		["an empty options list", { a: { ...base, options: [] } }, "options"],
		["an empty option", { a: { ...base, options: [""] } }, "1 to 64"],
		["an option over 64 characters", { a: { ...base, options: ["x".repeat(65)] } }, "1 to 64"],
		["a default that is not an option", { a: { ...base, options: ["x"], default: "y" } }, "one of options"],
		["min on a string", { a: { ...base, min: 1 } }, 'set type to "number"'],
		["max on a boolean", { a: { ...base, type: "boolean", max: 1 } }, 'set type to "number"'],
	];
	for (const [label, input, says] of rejected) {
		it.effect(`rejects ${label}, saying why`, () =>
			Effect.gen(function* () {
				const error = yield* Effect.flip(decode(input));
				assert.strictEqual(error._tag, "SchemaError");
				assert.include(error.message, says);
			}),
		);
	}
});
