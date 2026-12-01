# Writing a module hook

A module hook is a TypeScript file whose default export is built with `@pluginfinity/hooks`. `pluginfinity build` bundles it and everything it imports into one `.mjs` file beside it, and each host runs that file with `node`. Choose it when a hook needs a real library. A bash hook cannot parse a shell command correctly, and a native hook would mean porting the parser.

## Setup

Add the runtime to the plugin's own `devDependencies`. The bundle inlines the copy the plugin installs:

```json
{
	"devDependencies": {
		"@pluginfinity/hooks": "<the release of your pluginfinity>",
		"effect": "<the version @pluginfinity/hooks names>",
		"@effect/platform-node": "<the same>",
		"pluginfinity": "<your pluginfinity>"
	}
}
```

The build refuses a `@pluginfinity/hooks` release other than the one the CLI ships with (`ModuleHookInvalid`, `version-mismatch`), because the CLI writes the files the runtime reads.

## The file and the entry

```ts
// hooks/pre-tool-use/guard.ts
import { Hook } from "@pluginfinity/hooks";

export default Hook.PreToolUse.make({ tool: "Bash" }, (event) =>
	event.tool_input.command.includes("rm -rf /") ? Hook.deny("not here") : Hook.allow(),
);
```

```ts
hooks: {
	PreToolUse: [{ matcher: "Bash", module: "hooks/pre-tool-use/guard.ts", timeout: 10 }],
},
```

- `Hook.<Event>.make(handler)` types `event` as that event's input. `{ tool }` names one tool or a list, and types `event.tool_input` from the built-in tool's schema. An MCP tool's input is a plain record.
- The config's `matcher` is what the host filters on, and `tool` only types the input. The build fails (`tool-not-matched`) when `tool` names a tool the matcher never matches.
- A handler returns a decision, a `Result` of one, an `Effect` of one, or a promise of one from an `async` handler. Anything else is a failure. A handler with `{ tool }` runs only for those tools, whatever else the entry's matcher lets through.
- A handler can only return the answers its event takes: `Hook.Stop.make(() => Hook.deny("x"))` is a type error.
- The entry takes every program field: `timeout`, `fallback`, `failClosed`, `if`, `async`, `asyncRewake` and `statusMessage`. `maxBytes` caps the bundle, and defaults to 768 KiB.

## Services

An `Effect` handler may require `HookContext`, `FileSystem`, `Path` and `ChildProcessSpawner`, and the runner provides them. `HookContext` gives what the bash library gives a script, from the same files:

| Bash | Module (`const ctx = yield* HookContext`) |
| :-- | :-- |
| `hook_event`, `hook_host` | `ctx.event`, `ctx.host` |
| `hook_project_dir`, `hook_session_dir` | `yield* ctx.projectDir`, `yield* ctx.sessionDir` |
| `hook_tool_name`, `hook_tool_prefix` | `ctx.toolName(name)`, `ctx.toolPrefix(server)`, each an `Option` |
| `hook_has`, `hook_supports` | `ctx.has(kind, name)`, `ctx.supports(answer)` |
| session variables, `hook_env_set` | `yield* ctx.env` (a `Map`), `yield* ctx.envSet(name, value)` |
| `hook_log`, `hook_debug`, `hook_fail_closed` | `ctx.log(message)`, `ctx.debug(message)`, `ctx.failClosed` |

## Failure

- Any failure fails open: a typed failure, a defect, a module whose top level throws, or `node` missing from `PATH`. The hook logs to `error.log` and answers nothing. With `failClosed: true` it denies or blocks as a bash hook does.
- The input is decoded to type it, never to gate the hook. Copilot sends no `tool_use_id` or `transcript_path`, so a field the schema calls required can be absent there. Check before you rely on one, and read `debug.log` for the decode message.
- Nothing but the answer reaches stdout. Output inside the handler goes to `debug.log`, and output from top-level code or a late timer goes to stderr.

## Testing

Test the handler in-process with `@pluginfinity/hooks/testing` and `@effect/vitest`:

```ts
import { assert, it } from "@effect/vitest";
import { runHookModule } from "@pluginfinity/hooks/testing";
import { Effect } from "effect";
import guard from "../hooks/pre-tool-use/guard.js";

it.effect("denies rm -rf /", () =>
	Effect.gen(function* () {
		const answer = yield* runHookModule(guard, { input: { tool_name: "Bash", tool_input: { command: "rm -rf /" } } });
		assert.strictEqual(answer.decision?._tag, "Deny");
	}).pipe(Effect.scoped),
);
```

`runHookModule` takes `host: "copilot"`, `facts` and `sessionEnv`, and returns the exact stdout, the exit code and both logs. The bats helper does not run module hooks.

## What the build checks

The build runs each bundle once, so the module's top-level code runs on every `build`, `build --check` and `validate`, with only `PATH`, `HOME` and `TMPDIR` from the environment. Keep side effects out of the top level. The build does not type-check. Run `tsc` on the plugin yourself. It does fail with `ModuleHookInvalid` when the module is missing, when it does not bundle (`bundle-failed`), when it does not load or has no module hook as its default export (`load-failed`), when its event is not the entry's (`wrong-event`), and when the bundle is over `maxBytes` (`too-large`). TypeScript files under `hooks/` are bundled and never shipped.
