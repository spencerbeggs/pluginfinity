---
type: Interface
x-okfit-kind: config
title: pluginfinity.config.ts
description: The per-plugin config file, written with defineConfig from the pluginfinity carrier; a name plus one top-level key per enabled target, discovered upward to the .git boundary and decoded strictly.
resource: ../../packages/targets/src/config.ts
status: draft
tags:
  - dx
  - portability
sources:
  - id: core-env
    resource: ../../packages/core/src/env.ts
    title: EnvConfig, EnvVar and EnvVarName
  - id: targets-config
    resource: ../../packages/targets/src/config.ts
    title: The assembled PluginfinityConfig schema
  - id: core-config
    resource: ../../packages/core/src/config.ts
    title: PluginName, BaseConfigFields and makeTargetSetting
  - id: carrier-index
    resource: ../../packages/pluginfinity/src/index.ts
    title: defineConfig
  - id: discovery
    resource: ../../packages/engine/src/discovery.ts
    title: File names and discovery
  - id: loader
    resource: ../../packages/engine/src/loader.ts
    title: How a config is loaded and decoded
  - id: errors
    resource: ../../packages/engine/src/errors.ts
    title: The config errors
  - id: core-hooks
    resource: ../../packages/core/src/hooks.ts
    title: Hooks and HookEntry
  - id: core-mcp
    resource: ../../packages/core/src/mcp.ts
    title: McpServers and the reserved ServerEnv
  - id: core-lsp
    resource: ../../packages/core/src/lsp.ts
    title: LspServers
  - id: core-monitors
    resource: ../../packages/core/src/monitors.ts
    title: MonitorEntry and Monitors
  - id: core-user-config
    resource: ../../packages/core/src/user-config.ts
    title: UserConfig and UserConfigOption
  - id: engine-servers
    resource: ../../packages/engine/src/servers.ts
    title: The userConfig refusals
generated:
  by: okfit/claude-code
  at: 2026-12-23T18:53:31Z
x-okfit-integrity:
  generated:
    body: ceb8556644a5bce8
---

# pluginfinity.config.ts

Every plugin pluginfinity builds has one config file at its root. The directory holding the config is the plugin root. The config's types and its `defineConfig` helper are the one library surface pluginfinity supports ([decision](../decisions/pluginfinity-ships-as-a-carrier-package.md)).

## The file

```ts
import { defineConfig } from "pluginfinity";

export default defineConfig({
  name: "foo",
  description: "What foo does",
  claude: { name: "baz" },
  copilot: true,
});
```

- **The file name** is `pluginfinity.config.ts`, `.mts`, `.js` or `.mjs`. A directory with more than one of them fails as `ConfigAmbiguous`.[^discovery]
- **The default export** is the config. A file with no default export fails as `ConfigInvalid`.[^loader]
- **`name`** is required. It is the plugin's name on every host, must be kebab-case (lowercase letters and digits separated by single hyphens), and is not read from `package.json`.[^core-config]
- **`description`** is required and non-empty; every host shows it. `author` (`name`, optional `email` and `url`), `homepage`, `repository`, `license` and `keywords` are optional and are written into each target's manifest.[^core-config]
- **`hooks`** maps Claude Code event names to hook entries. An entry has exactly one handler: `script` (a path relative to the plugin root, with optional `args`), `command` (a string whose one placeholder is `${PLUGIN_ROOT}`, with an optional `shell` of `"bash"` or `"powershell"`), `binary` (a plugin-relative path prefix for a [prebuilt native program](../decisions/native-hook-binaries.md), with optional `args`; the build ships every `<prefix>-<os>-<arch>` file beside it), `module` (a plugin-relative TypeScript file written with `@pluginfinity/hooks`, with an optional `maxBytes`; the build bundles it into one `.mjs` file beside its path and runs it with `node`), `http` (a URL, with optional `headers` and `allowedEnvVars`), `mcpTool` (`server`, `tool` and an optional `input`), `prompt` (with optional `model` and `continueOnBlock`) or `agent` (with an optional `model`). The four program handlers, `script`, `command`, `binary` and `module`, also take `async` and `asyncRewake`. Every entry takes optional `if`, `statusMessage`, `matcher`, `timeout` (positive whole seconds), `fallback` (`"fail"`, the default, or `"omit"`) and `failClosed` (a boolean; when true a script that fails before answering denies or blocks instead of failing open, see [hooks fail open](../decisions/hooks-fail-open.md)). A target that lacks a handler kind omits the entry when it sets `fallback: "omit"` and fails the build otherwise, and a field a target cannot express is dropped with a build note; today Copilot takes only the program handlers and none of `if`, `statusMessage`, `async` and `asyncRewake`.[^core-hooks]
- **`monitors`** maps kebab-case monitor names to an entry with exactly one of `script` (a path relative to the plugin root, with optional `args`) or `command` (a string whose one placeholder is `${PLUGIN_ROOT}`), a required non-empty `description`, and an optional `when`: `"always"` (the default) or `on-skill-invoke:<skill>`, where `<skill>` is the bare name of a skill the plugin builds, with no `:`: Claude Code matches the plugin-qualified name, so the build writes `on-skill-invoke:<plugin>:<skill>`. Claude Code runs them and Copilot has none, so Copilot drops each with a `monitor-omitted` note. A source file at `monitors/monitors.json` fails the build as `PathConflict` with reason `reserved-monitors-file` whenever a target builds monitors, since that path is generated; a `command` holding `${PLUGIN_ROOT}` needs the same Biome `noTemplateCurlyInString` ignore as a server command ([decision](../decisions/monitors-are-a-component.md)).[^core-monitors]
- **`env`** declares the session variables the plugin keeps ([decision](../decisions/session-env-is-declared-and-resolved-once.md)): `vars` maps names to `{default?, description?}` (`default` is a string on one line, `""` when absent), `prefix` optionally requires every name to start with `${prefix}_`, and `setup` is an optional plugin-relative script whose stdout `NAME=value` lines rank above the defaults and below the project's `.env`. A name matches `^[A-Z_][A-Z0-9_]*$` and may not be `PATH`, `IFS`, `HOME`, `PWD`, `XDG_STATE_HOME`, `TMPDIR`, `SHELL`, `BASH_ENV`, `ENV`, `CDPATH`, `SHELLOPTS`, `BASHOPTS` or `PS4` or start with `PLUGINFINITY_`, `_PF_`, `CLAUDE_`, `COPILOT_`, `LD_` or `DYLD_`; a prefix mismatch or a missing `setup` script fails the build. It is plugin-wide, with no per-target override, and a build with it adds `lib/pluginfinity/env.sh`, a first SessionStart entry that runs the env runner, and the notes `env-shell-unsupported` (Copilot) and `env-wait-timeout`.[^core-env]
- **`mcpServers`** maps server names to Claude Code's `.mcp.json` server shape: `command` with optional `args`, `env` and `cwd`, or `type` (`http` or `sse`) with `url` and optional `headers`. A `url` starts with `http://`, `https://` or `${user_config.KEY}`.[^core-mcp]
- **`lspServers`** maps server names to Claude Code's `.lsp.json` server shape: required `command` (non-empty) and `extensionToLanguage` (keys start with `.`, like `.ts`), and optional `args`, `env`, `initializationOptions`, `settings`, `workspaceFolder`, `startupTimeout`, `shutdownTimeout`, `maxRestarts` (whole numbers, zero or more), `restartOnCrash` and `diagnostics`.[^core-lsp]
- **`${PLUGIN_ROOT}`** is the one placeholder pluginfinity rewrites in a server: in a local MCP server's `command`, `args`, `env` values and `cwd`, and in an LSP server's `command`, `args`, `env` values and `workspaceFolder`. It is not expanded in a remote MCP server, `initializationOptions` or `settings`. A host's own spelling (`${CLAUDE_PLUGIN_ROOT}`, `${COPILOT_PLUGIN_ROOT}`, or either without braces) or a brace-less `$PLUGIN_ROOT` in those fields fails the build. Each `${PLUGIN_ROOT}/<path>` there ships to the target: the path ends at whitespace, a quote, a shell metacharacter, `:` or `,`, and a directory ships every file under it.
- **Server `env`** keys starting with `PLUGINFINITY_` fail as `ConfigInvalid`; that prefix is reserved for the variables the build injects.[^core-mcp]
- **`files`** is a list of plugin-relative paths, each a file or a directory ending in `/`, shipped to every target. An entry must be canonical (relative, no empty, `.` or `..` segment, not the plugin root) and must not be or lie under `builds/` or `node_modules/`, or it fails as `ConfigInvalid`. That an entry exists and stays inside the plugin is checked at build time ([CLI interface](cli.md)). A target's own `files` ships to that target only, on top of the base list.[^core-config]
- **`scripts.invoke`** is `"bash"` (the default) or `"exec"`, how `script` hooks run. Under `"exec"` a hook script path containing `=` fails the build, because Claude Code runs the script after `env`, which would read it as a variable assignment ([decision](../decisions/entry-facts-travel-as-env.md)); a monitor script is exempt.[^core-config]
- **Body tokens** in skills and agents are not config, but the grammar has five kinds, `{{tool}}`, `{{agent}}`, `{{skill}}`, `{{plugin_root}}` and `{{skill_dir [<skill>]}}`; the first four are in [the body-token decision](../decisions/body-tokens-and-links-are-built-per-target.md) and `skill_dir` in [its own](../decisions/skill-dir-token-names-a-skills-directory.md).
- **Target keys** are top-level, one per known target: `claude` (Claude Code) and `copilot` (GitHub Copilot). Each is `true`, or an object that may set `name`, `hooks`, `mcpServers`, `lspServers`, `monitors` and `files` for that host. `claude` may also set `userConfig` ([below](#user-settings)); `copilot` rejects it. An event under a target's `hooks` replaces the base entries for that event on that target, and `[]` removes them; `claude` admits Claude Code events only, and a `copilot` override uses Claude Code event names, plus `userPromptTransformed` and `errorOccurred`, which only Copilot has. A server under a target's `mcpServers` or `lspServers`, or a monitor under its `monitors`, replaces the base one of that name. An absent key turns the target off, and `false` is rejected. At least one target must be enabled.[^targets-config]
- **Nothing else** is accepted. An unknown top-level key fails as `UnknownTarget`, and an unknown key inside a target object fails as `ConfigInvalid`.

`defineConfig` returns its argument unchanged and is typed against the schema, so a misspelt target key, `false` as a target value, or a missing `name` is a type error in the editor before pluginfinity ever loads the file.[^carrier-index]

## User settings

`claude.userConfig` declares the settings Claude Code asks the user for. It is written to Claude Code's `plugin.json` as given. Copilot gets none of it.

```ts
claude: {
  userConfig: {
    api: { type: "string", title: "API", description: "Which API", default: "https://api.example.com/mcp" },
  },
  mcpServers: { remote: { type: "http", url: "${user_config.api}" } },
},
```

- **Keys** are letters, digits and `_`, not starting with a digit.
- **Fields.** `type` (`string`, `number`, `boolean`, `directory` or `file`), `title` and `description` are required. `required`, `default`, `options`, `multiple`, `sensitive`, `min` and `max` are optional. An unknown field fails.[^core-user-config]
- **`options`** is for a `string` setting without `multiple` or `sensitive`. Each choice is 1 to 64 characters, and a `default` must be one of them. **`min`** and **`max`** are for a `number` setting.[^core-user-config]

The build also checks the merged MCP and LSP servers of each target:[^engine-servers]

- A server field that names a `${user_config.KEY}` the target does not declare is refused. Copilot declares none, so a base server with a placeholder fails there; put it under `claude.mcpServers` or `claude.lspServers`, or override it under `copilot`.
- A `url` that starts with the placeholder takes its scheme from that setting. The setting must be a `string` without `multiple`, and its `default` and `options` must be http or https URLs.
- Hooks, skills, agents and monitors are not checked. Nor is the value a user sets.

## How it is found and loaded

- **Discovery** starts at `[path]` (the launch directory by default) and walks upward. It stops at the first config, or after the first directory that contains `.git`. With `--all`, every config below `[path]` is used, and `node_modules`, `builds` and `.git` are never searched. `--config <file>` names one file and skips discovery.[^discovery]
- **Loading** imports the file in-process through jiti, so TypeScript needs no build step, and it re-reads the file on every load. A syntax error or an unresolved import fails as `ConfigLoadFailed`.[^loader] Code in the config runs inside pluginfinity's process.
- **Every failure** names the config path and carries a one-line remediation hint.[^errors] The command line reports it as a finding with exit 1 ([CLI interface](cli.md)), and `doctor` reports it as a failed `config` check.

## What may change

Further base fields and per-target override keys arrive with the build pipeline ([roadmap](../roadmaps/pluginfinity-first-release.md)); hooks, monitors, MCP and LSP servers, shipped `files`, scripts and manifest metadata have landed ([source model](../models/plugin-source-model.md)). A new host adds a new top-level key. Base keys and target ids share one key space, so no base field will ever take a target's id.

[^targets-config]: `../../packages/targets/src/config.ts`
[^core-config]: `../../packages/core/src/config.ts`
[^carrier-index]: `../../packages/pluginfinity/src/index.ts`
[^discovery]: `../../packages/engine/src/discovery.ts`
[^loader]: `../../packages/engine/src/loader.ts`
[^errors]: `../../packages/engine/src/errors.ts`
[^core-hooks]: `../../packages/core/src/hooks.ts`
[^core-mcp]: `../../packages/core/src/mcp.ts`
[^core-lsp]: `../../packages/core/src/lsp.ts`
[^core-monitors]: `../../packages/core/src/monitors.ts`
[^core-env]: `../../packages/core/src/env.ts`
[^core-user-config]: `../../packages/core/src/user-config.ts`
[^engine-servers]: `../../packages/engine/src/servers.ts`
