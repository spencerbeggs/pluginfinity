import { fileURLToPath } from "node:url";
import type { Scope } from "effect";
import { Effect, FileSystem, Path } from "effect";
import { PACKAGE_JSON } from "../fixtures/configs.js";
import { writeTree } from "./tree.js";

const HOOKS_PACKAGE = fileURLToPath(new URL("../../../hooks", import.meta.url));

/** A module hook that denies any Bash command holding `rm -rf`. */
export const GUARD = `import { Hook } from "@pluginfinity/hooks";

export default Hook.PreToolUse.make({ tool: "Bash" }, (event) =>
	event.tool_input.command.includes("rm -rf") ? Hook.deny("no rm") : Hook.allow(),
);
`;

/** A config with one PreToolUse entry, on both targets. */
export const moduleConfig = (entry: Readonly<Record<string, unknown>>): string => `export default {
	name: "moduled",
	description: "Fixture plugin.",
	hooks: { PreToolUse: [${JSON.stringify(entry)}] },
	claude: true,
	copilot: true,
};\n`;

/**
 * A plugin workspace with a module hook. `hooks` is how it has
 * `@pluginfinity/hooks`: "link" to this repository's package, "none", or a
 * version string for a stand-in package of that version.
 */
export const modulePlugin = (
	config: string,
	files: Readonly<Record<string, string>>,
	hooks = "link",
): Effect.Effect<string, never, FileSystem.FileSystem | Path.Path | Scope.Scope> =>
	Effect.gen(function* () {
		const fs = yield* FileSystem.FileSystem;
		const path = yield* Path.Path;
		const standIn =
			hooks === "link" || hooks === "none"
				? {}
				: {
						"node_modules/@pluginfinity/hooks/package.json": JSON.stringify({
							name: "@pluginfinity/hooks",
							version: hooks,
							type: "module",
							exports: { ".": "./index.js", "./package.json": "./package.json" },
						}),
						"node_modules/@pluginfinity/hooks/index.js": "export const Hook = {};\n",
					};
		const root = yield* writeTree({
			"pluginfinity.config.ts": config,
			"package.json": PACKAGE_JSON,
			...files,
			...standIn,
		});
		if (hooks === "link") {
			yield* fs.makeDirectory(path.join(root, "node_modules/@pluginfinity"), { recursive: true });
			yield* fs.symlink(HOOKS_PACKAGE, path.join(root, "node_modules/@pluginfinity/hooks"));
		}
		return root;
	}).pipe(Effect.orDie);
