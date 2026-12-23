# @pluginfinity/targets

## 0.6.0

### Features

- A config's `claude` key now takes `userConfig`, the settings Claude Code asks the user for, written to `plugin.json` as given. A remote MCP server's `url` may be, or hold, `${user_config.KEY}`.

```ts
claude: {
  userConfig: {
    api: {
      type: "string",
      title: "API",
      description: "Which API the server uses",
      default: "https://api.example.com/mcp",
      options: ["https://api.example.com/mcp", "https://staging-api.example.com/mcp"],
    },
  },
  mcpServers: { remote: { type: "http", url: "${user_config.api}" } },
},
```

- The build refuses a server field that names a setting its target does not declare, including a base server built for Copilot, and an address taken from a setting that is not a single `string` with http or https values. [#209][#209]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/core | dependency | updated | 0.6.0 | 0.7.0 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#209]: https://github.com/spencerbeggs/pluginfinity/pull/209

## 0.5.6

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/core | dependency | updated | 0.5.4 | 0.6.0 |

## 0.5.5

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/core | dependency | updated | 0.5.3 | 0.5.4 |

## 0.5.4

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/core | dependency | updated | 0.5.2 | 0.5.3 |
| effect | peerDependency | updated | ~4.1.0 | ~4.2.0 |

## 0.5.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/core | dependency | updated | 0.5.1 | 0.5.2 |

## 0.5.2

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/core | dependency | updated | 0.5.0 | 0.5.1 |

## 0.5.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/core | dependency | updated | 0.4.0 | 0.5.0 |

## 0.5.0

### Features

- The Copilot target now keeps an agent's `skills` frontmatter field. Copilot CLI preloads those skills at agent start, so the field is written to the built agent file as it is.
- A built Copilot agent no longer gets a `## Skills` section appended to its body. Rebuild a plugin to see its Copilot agent files change.

## 0.4.0

### Features

#### Native hooks

- A hook entry can now run a prebuilt native program instead of a bash script:

```ts
hooks: {
  PreToolUse: [{ matcher: "Bash", binary: "hooks/bin/guard", timeout: 5, failClosed: true }],
}
```

- `binary` is a path prefix. The build ships every `<binary>-<os>-<arch>` file beside it, named for what `uname -s` and `uname -m` print (`guard-Darwin-arm64`, `guard-Linux-x86_64`, `guard-Windows-x86_64.exe`), and writes each host a command that runs the one for the machine. A prefix with no platform file, or a platform file without its executable bit, fails the build. Each target with a binary hook also gets `lib/pluginfinity/facts.json`, holding the host's tool names, the components the build ships and the declared session variables.

- The repository is now also a Zig package, `pluginfinity_hooks`, for writing those programs. It reads either host's input, answers in either host's shape, and matches the bash hook library on fail policy, logging, run-time matchers and session env. `addHooks` in a plugin's `build.zig` builds every hook for macOS, Linux and Windows at about 200 KB each.

#### More hook handlers and entry fields

- `http`, `mcpTool`, `prompt` and `agent` entries, written as Claude Code's `http`, `mcp_tool`, `prompt` and `agent` handlers. An `mcpTool` that names one of the plugin's own servers is given the plugin's scope.
- `if`, `statusMessage`, `async` and `asyncRewake` on an entry, and `shell` on a `command` entry.
- `hook_rewake "<message>"` in the hook library wakes the agent from an `asyncRewake` hook.
- The plugin's `description` is written at the top of Claude Code's hooks file.
- Copilot runs command hooks only: another handler fails its build unless the entry sets `fallback: "omit"`, and a field its hooks file has no place for is left out with a `hook-field-dropped` note.
- The build rejects an `if` on an event that never evaluates it, a handler an event does not run, and `failClosed` on a background, `prompt` or `agent` hook.

#### Hook event schemas

- `@pluginfinity/core` exports `HOOK_IO`, the input and output schema of every Claude Code hook event, and `TOOL_INPUTS`, the `tool_input` of each built-in tool. `hookSchemaFiles()` renders them as JSON Schema documents and `hookEventsZig()` as Zig types.

#### Hook library

- `PreSkillShellCommand` is a valid event.
- `hook_deny`, `hook_allow` and `hook_ask` answer `PreModelSwitch` on Claude Code, and `hook_deny` answers `PreSkillShellCommand`.
- `hook_block` is honoured on `TaskCompleted`, `TeammateIdle`, `PreSkillShellCommand`, `Elicitation` and `ElicitationResult`.
- A `failClosed` entry is also written with Claude Code's `onFailure: "block"`, so a hook that cannot start, times out or prints unreadable output stops the action too.

### Bug Fixes

- `hook_system_message` no longer sends a message on the ten events where Claude Code discards it, such as `Setup`, `StopFailure` and `PostCompact`. It answers with a no-op there, and the build notes a script that relies on it.
- A matcher written as a comma list, such as `startup, resume`, is now read as Claude Code reads it where the library applies matchers, and is widened for Copilot's `new` session source.
- A crashing `failClosed` hook no longer blocks on `TaskCompleted` or `TeammateIdle`, where a block would keep a teammate working on a hook it cannot repair.

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/core | dependency | updated | 0.3.3 | 0.4.0 |

## 0.3.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/core | dependency | updated | 0.3.2 | 0.3.3 |
| effect | peerDependency | updated | ~4.1.2 | ~4.1.0 |

[#83][#83]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#83]: https://github.com/spencerbeggs/pluginfinity/pull/83

## 0.3.2

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/core | dependency | updated | 0.3.1 | 0.3.2 |
| effect | peerDependency | updated | ~4.1.1 | ~4.1.2 |

[#71][#71]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#71]: https://github.com/spencerbeggs/pluginfinity/pull/71

## 0.3.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/core | dependency | updated | 0.3.0 | 0.3.1 |
| effect | peerDependency | updated | ^4.0.0 | ~4.1.1 |

[#68][#68]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#68]: https://github.com/spencerbeggs/pluginfinity/pull/68

## 0.3.0

### Breaking Changes

- Target descriptions now declare monitor support. Claude Code builds monitors to `monitors/monitors.json`; Copilot declares none, so monitors are omitted with a build note. There is no compatibility shim.

- Both descriptions carry the new required `Target` fields: `skills.dirSpelling` and `hooks.envShell`.

### Features

- Claude Code spells a skill directory `${CLAUDE_SKILL_DIR}` (own) and `${CLAUDE_PLUGIN_ROOT}/skills/{skill}`, and passes hook exports to the model's shell from `SessionStart`, `Setup`, `CwdChanged` and `FileChanged`. Copilot spells it with the placeholder `<skill base directory>` (unresolved from an agent) and passes none, since no env-file mechanism is known.
- Copilot's description records the events whose matchers the host ignores (`SessionStart`, `SessionEnd`, `SubagentStop`) and which hook output fields it honors. [#18][#18]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/core | dependency | updated | 0.2.1 | 0.3.0 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#18]: https://github.com/spencerbeggs/pluginfinity/pull/18

## 0.2.1

### Breaking Changes

- `CLAUDE.mcp.path` and `CLAUDE.lsp.path` are gone; the description carries `placement` instead, `inManifest("mcpServers", ".mcp.json")` and `inManifest("lspServers", ".lsp.json")`. The `copilot` description declares file placements, with its output unchanged.

### Bug Fixes

- The `claude` target now places its MCP and LSP servers inline in `.claude-plugin/plugin.json`, under `mcpServers` and `lspServers`, instead of a root `.mcp.json` and `.lsp.json`. Repositories conventionally gitignore `.mcp.json` as local dev config, so a committed Claude build shipped no MCP server and `build --check` failed on every clean clone.
- The `claude` manifest key allowlist admits `mcpServers` and `lspServers`, after the metadata keys. [#15][#15]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/core | dependency | updated | 0.2.0 | 0.2.1 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#15]: https://github.com/spencerbeggs/pluginfinity/pull/15

## 0.2.0

### Features

- The Claude Code and Copilot targets describe LSP servers: `.lsp.json` with every field kept on Claude Code, and `com.github.copilot/lsp.json` on Copilot, which renames `extensionToLanguage` to `fileExtensions`, drops the lifecycle fields, and leaves `workspaceFolder` and `settings` unresolved
- Both targets spell the plugin root for LSP config, as `${CLAUDE_PLUGIN_ROOT}` and `${PLUGIN_ROOT}`
- Both targets describe run-time names for body tokens: Claude Code keeps every tool name and spells its own MCP tools `mcp__plugin_{plugin}_{server}__{tool}`; Copilot uses its measured names (`view`, `bash`, `edit`, `create`, `task`, `grep`, `glob`, `web_fetch`, `web_search`, `skill`), `{server}-{tool}` for a plugin's own MCP tools, and leaves `TodoWrite`, the notebook tools, `PowerShell` and any unlisted name unresolved
- Both targets spell an agent id `{plugin}:{agent}` and a skill invocation `/{plugin}:{skill}`

### Bug Fixes

- Copilot agents and skills no longer lose `Grep`, `Glob`, `WebFetch` and `WebSearch`: they are now granted by the names Copilot executes (`grep`, `glob`, `web_fetch`, `web_search`) instead of the `search` and `web` aliases, which granted no tool in measurement
- `TodoWrite` is dropped on Copilot with a `tool-dropped` build note, since the `todo` alias granted no tool [#13][#13]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/core | dependency | updated | 0.1.1 | 0.2.0 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#13]: https://github.com/spencerbeggs/pluginfinity/pull/13

## 0.1.1

### Bug Fixes

- On Copilot, agent and skill tool lists drop names Copilot has no tool for: Claude-only tools such as `ToolSearch`, `SendMessage` and the `Task` tools, and another plugin's `mcp__plugin_...` MCP tools. Previously they were passed through. Claude Code keeps every name.
- Claude Code hook scripts are written in exec form, `"command": "bash"` with the script path in `args`, so no shell ever parses the path. A `command` entry is still written as the shell string you gave.
- The companion plugin's `pluginfinity` skill describes both changes. [#9][#9]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/core | dependency | updated | 0.1.0 | 0.1.1 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#9]: https://github.com/spencerbeggs/pluginfinity/pull/9

## 0.1.0

### Breaking Changes

- `pluginfinity.config.ts` now requires a non-empty `description`

### Features

#### `pluginfinity build`

- `build` turns one plugin source into `builds/claude/` and `builds/copilot/`:

- **Manifests.** Each host's manifest is written from the config, with its version from the `package.json` beside it. Claude Code gets `.claude-plugin/plugin.json`; Copilot gets an Agent Plugins 1.0 `plugin.json`.

- **Skills.** Every `skills/<name>/SKILL.md` is decoded strictly in Claude Code's field names. Each host's copy has its own frontmatter; on Copilot, `when_to_use` and `paths` fold into `description`. Support files ship too.

- **Agents.** Every `agents/<name>.md` is written to each host's agents directory. On Copilot, tools become its aliases, models and effort levels are translated, and `skills` becomes a section of the body.

- **Hooks.** Hooks declared in the config are written to each host's hooks file. Each target ships the `hooks/` directory along with every script and file a command names.

- **`targets` blocks.** A skill or agent can set fields for one host, or leave that host out.

- **Host blocks.** `<!-- pluginfinity:only <id> -->` blocks keep a passage for the listed hosts only.

- **Careful rewrites.** A build writes only the files that differ and removes files no longer produced. Unchanged files keep their mtimes.

#### `build --check` and `validate`

- `build --check` writes nothing and fails with `BuildStale` when `builds/` is out of date, naming every file. `validate` needs current builds, then runs `claude plugin validate` on the Claude Code build and checks that Copilot loads the Copilot build under the manifest's name and version.

#### Findings

- A problem is a finding with a message and a fix hint: exit 1, or one JSON object for agents and CI. Every skill and agent problem in a plugin is reported in a single run.

- YAML that Claude Code reads more leniently than other hosts is refused rather than shipped. That covers a plain value holding ` :  ` or `  # `.

- A `pluginfinity://` link fails until references are built, and so does a config that sets `mcpServers`. [#5][#5]

* The config accepts `author`, `homepage`, `repository`, `license` and `keywords` for the generated manifests
* `hooks` declares hooks once, keyed by Claude Code event names, with `script` or `command` entries; `claude` and `copilot` can override them per event
* `mcpServers` takes MCP servers in Claude Code's `.mcp.json` shape, with per-target overrides; they are not built yet, so a config that sets them fails with `NotImplemented`
* `scripts.invoke` chooses whether `script` hooks run through `bash` (the default) or directly
* The `claude` and `copilot` targets are described as data, ready for the build pipeline [#5][#5]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/core | dependency | updated | 0.0.1 | 0.1.0 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#5]: https://github.com/spencerbeggs/pluginfinity/pull/5

## 0.0.1

### Features

- First published release, made to claim the package names. pluginfinity is under development: these packages install and run, but they do not build plugins yet.

- `pluginfinity doctor` checks Node.js, the package manager, the targeted host CLIs, bats, git and whether the config loads, with `--strict` for use as a CI gate

- `pluginfinity build`, `validate`, `init` and `plugin add` parse and check their input, then stop with "not implemented yet"

- `defineConfig` types a `pluginfinity.config.ts`, with `claude` and `copilot` as top-level target keys

- The `@pluginfinity/*` packages are internal layers of the `pluginfinity` package and are not a supported API

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/core | dependency | updated | 0.0.0 | 0.0.1 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!
