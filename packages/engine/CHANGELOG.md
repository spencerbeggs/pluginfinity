# @pluginfinity/engine

## 0.9.4

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | 0.31.0 | 0.31.1 |
| @effected/glob | dependency | updated | 0.28.0 | 0.28.1 |
| @effected/kit | dependency | updated | 0.26.0 | 0.26.1 |
| @effected/markdown | dependency | updated | 0.46.0 | 0.46.1 |
| @effected/semver | dependency | updated | 0.27.0 | 0.27.1 |
| @effected/walker | dependency | updated | 0.41.0 | 0.41.1 |
| @effected/workspaces | dependency | updated | 0.54.0 | 0.54.1 |
| @effected/yaml | dependency | updated | 0.36.0 | 0.36.1 |
| @pluginfinity/hooks | dependency | updated | 0.9.3 | 0.9.4 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

## 0.9.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | 0.30.1 | 0.31.0 |
| @effected/glob | dependency | updated | 0.27.2 | 0.28.0 |
| @effected/kit | dependency | updated | 0.25.0 | 0.26.0 |
| @effected/markdown | dependency | updated | 0.45.0 | 0.46.0 |
| @effected/semver | dependency | updated | 0.26.0 | 0.27.0 |
| @effected/walker | dependency | updated | 0.40.0 | 0.41.0 |
| @effected/workspaces | dependency | updated | 0.53.9 | 0.54.0 |
| @effected/yaml | dependency | updated | 0.35.0 | 0.36.0 |
| @pluginfinity/hooks | dependency | updated | 0.9.2 | 0.9.3 |

[#218][#218]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#218]: https://github.com/spencerbeggs/pluginfinity/pull/218

## 0.9.2

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | 0.30.0 | 0.30.1 |
| @effected/markdown | dependency | updated | 0.44.0 | 0.45.0 |
| @effected/workspaces | dependency | updated | 0.53.8 | 0.53.9 |
| @effected/yaml | dependency | updated | 0.34.2 | 0.35.0 |
| @pluginfinity/hooks | dependency | updated | 0.9.1 | 0.9.2 |

[#214][#214]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#214]: https://github.com/spencerbeggs/pluginfinity/pull/214

## 0.9.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/hooks | dependency | updated | 0.9.0 | 0.9.1 |

## 0.9.0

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
| @effected/walker | dependency | updated | 0.39.0 | 0.40.0 |
| @effected/workspaces | dependency | updated | 0.53.7 | 0.53.8 |
| @pluginfinity/core | dependency | updated | 0.6.0 | 0.7.0 |
| @pluginfinity/hooks | dependency | updated | 0.8.14 | 0.9.0 |
| @pluginfinity/targets | dependency | updated | 0.5.6 | 0.6.0 |

[#210][#210]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#209]: https://github.com/spencerbeggs/pluginfinity/pull/209

[#210]: https://github.com/spencerbeggs/pluginfinity/pull/210

## 0.8.14

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | 0.29.0 | 0.30.0 |
| @effected/glob | dependency | updated | 0.27.1 | 0.27.2 |
| @effected/markdown | dependency | updated | 0.43.0 | 0.44.0 |
| @effected/walker | dependency | updated | 0.38.1 | 0.39.0 |
| @effected/workspaces | dependency | updated | 0.53.6 | 0.53.7 |
| @pluginfinity/hooks | dependency | updated | 0.8.13 | 0.8.14 |

[#206][#206]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#206]: https://github.com/spencerbeggs/pluginfinity/pull/206

## 0.8.13

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/workspaces | dependency | updated | 0.53.5 | 0.53.6 |
| @pluginfinity/hooks | dependency | updated | 0.8.12 | 0.8.13 |

[#203][#203]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#203]: https://github.com/spencerbeggs/pluginfinity/pull/203

## 0.8.12

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/glob | dependency | updated | 0.27.0 | 0.27.1 |
| @effected/walker | dependency | updated | 0.38.0 | 0.38.1 |
| @effected/workspaces | dependency | updated | 0.53.2 | 0.53.5 |
| @pluginfinity/hooks | dependency | updated | 0.8.11 | 0.8.12 |

[#201][#201]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#201]: https://github.com/spencerbeggs/pluginfinity/pull/201

## 0.8.11

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | 0.28.0 | 0.29.0 |
| @effected/kit | dependency | updated | 0.24.0 | 0.25.0 |
| @effected/markdown | dependency | updated | 0.41.0 | 0.43.0 |
| @effected/workspaces | dependency | updated | 0.52.6 | 0.53.2 |
| @effected/yaml | dependency | updated | 0.34.1 | 0.34.2 |
| @pluginfinity/hooks | dependency | updated | 0.8.10 | 0.8.11 |

[#199][#199]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#199]: https://github.com/spencerbeggs/pluginfinity/pull/199

## 0.8.10

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | 0.27.0 | 0.28.0 |
| @effected/glob | dependency | updated | 0.26.1 | 0.27.0 |
| @effected/kit | dependency | updated | 0.23.0 | 0.24.0 |
| @effected/markdown | dependency | updated | 0.39.1 | 0.41.0 |
| @effected/walker | dependency | updated | 0.37.1 | 0.38.0 |
| @effected/workspaces | dependency | updated | 0.52.4 | 0.52.6 |
| @pluginfinity/hooks | dependency | updated | 0.8.9 | 0.8.10 |

[#197][#197]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#197]: https://github.com/spencerbeggs/pluginfinity/pull/197

## 0.8.9

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/glob | dependency | updated | 0.26.0 | 0.26.1 |
| @effected/kit | dependency | updated | 0.22.0 | 0.23.0 |
| @effected/markdown | dependency | updated | 0.39.0 | 0.39.1 |
| @effected/walker | dependency | updated | 0.37.0 | 0.37.1 |
| @effected/workspaces | dependency | updated | 0.52.3 | 0.52.4 |
| @effected/yaml | dependency | updated | 0.34.0 | 0.34.1 |
| @pluginfinity/hooks | dependency | updated | 0.8.8 | 0.8.9 |

[#195][#195]

### Thanks

Thanks to [@spencerbeggs](https://github.com/apps/spencerbeggs) for their contributions!

[#195]: https://github.com/spencerbeggs/pluginfinity/pull/195

## 0.8.8

### Bug Fixes

- A host CLI, `git` or a module-hook probe that a signal ended still reports what it wrote. The new `@effected/commands` dropped the child's output from its error messages, so `HostRejected`, `ChangesUnknown` and a `load-failed` module hook now read it from `messageWithOutput()`. [#192][#192]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | 0.26.0 | 0.27.0 |
| @effected/markdown | dependency | updated | 0.38.0 | 0.39.0 |
| @effected/workspaces | dependency | updated | 0.52.2 | 0.52.3 |
| @pluginfinity/hooks | dependency | updated | 0.8.7 | 0.8.8 |

[#192][#192]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#192]: https://github.com/spencerbeggs/pluginfinity/pull/192

## 0.8.7

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/workspaces | dependency | updated | 0.52.1 | 0.52.2 |
| @pluginfinity/hooks | dependency | updated | 0.8.6 | 0.8.7 |

[#189][#189]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#189]: https://github.com/spencerbeggs/pluginfinity/pull/189

## 0.8.6

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/glob | dependency | updated | 0.25.0 | 0.26.0 |
| @effected/walker | dependency | updated | 0.36.0 | 0.37.0 |
| @effected/workspaces | dependency | updated | 0.52.0 | 0.52.1 |
| @pluginfinity/hooks | dependency | updated | 0.8.5 | 0.8.6 |

[#187][#187]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#187]: https://github.com/spencerbeggs/pluginfinity/pull/187

## 0.8.5

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/kit | dependency | updated | 0.21.0 | 0.22.0 |
| @effected/workspaces | dependency | updated | 0.51.2 | 0.52.0 |
| @pluginfinity/hooks | dependency | updated | 0.8.4 | 0.8.5 |

[#184][#184]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#184]: https://github.com/spencerbeggs/pluginfinity/pull/184

## 0.8.4

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/kit | dependency | updated | 0.20.0 | 0.21.0 |
| @pluginfinity/hooks | dependency | updated | 0.8.3 | 0.8.4 |

[#182][#182]

### Thanks

Thanks to [@spencerbeggs](https://github.com/apps/spencerbeggs) for their contributions!

[#182]: https://github.com/spencerbeggs/pluginfinity/pull/182

## 0.8.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | 0.25.0 | 0.26.0 |
| @effected/kit | dependency | updated | 0.19.0 | 0.20.0 |
| @effected/markdown | dependency | updated | 0.37.0 | 0.38.0 |
| @effected/workspaces | dependency | updated | 0.51.1 | 0.51.2 |
| @effected/yaml | dependency | updated | 0.33.0 | 0.34.0 |
| @pluginfinity/hooks | dependency | updated | 0.8.2 | 0.8.3 |

[#180][#180]

### Thanks

Thanks to [@spencerbeggs](https://github.com/apps/spencerbeggs) for their contributions!

[#180]: https://github.com/spencerbeggs/pluginfinity/pull/180

## 0.8.2

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | 0.24.0 | 0.25.0 |
| @effected/kit | dependency | updated | 0.18.0 | 0.19.0 |
| @effected/walker | dependency | updated | 0.35.0 | 0.36.0 |
| @effected/workspaces | dependency | updated | 0.51.0 | 0.51.1 |
| @pluginfinity/hooks | dependency | updated | 0.8.1 | 0.8.2 |

[#177][#177]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#177]: https://github.com/spencerbeggs/pluginfinity/pull/177

## 0.8.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | 0.23.0 | 0.24.0 |
| @effected/glob | dependency | updated | 0.24.0 | 0.25.0 |
| @effected/kit | dependency | updated | 0.17.0 | 0.18.0 |
| @effected/markdown | dependency | updated | 0.36.0 | 0.37.0 |
| @effected/semver | dependency | updated | 0.25.0 | 0.26.0 |
| @effected/walker | dependency | updated | 0.34.0 | 0.35.0 |
| @effected/workspaces | dependency | updated | 0.50.0 | 0.51.0 |
| @effected/yaml | dependency | updated | 0.32.0 | 0.33.0 |
| @pluginfinity/hooks | dependency | updated | 0.8.0 | 0.8.1 |

[#175][#175]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#175]: https://github.com/spencerbeggs/pluginfinity/pull/175

## 0.8.0

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/core | dependency | updated | 0.5.4 | 0.6.0 |
| @pluginfinity/hooks | dependency | updated | 0.7.4 | 0.8.0 |
| @pluginfinity/targets | dependency | updated | 0.5.5 | 0.5.6 |

## 0.7.4

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/core | dependency | updated | 0.5.3 | 0.5.4 |
| @pluginfinity/hooks | dependency | updated | 0.7.3 | 0.7.4 |
| @pluginfinity/targets | dependency | updated | 0.5.4 | 0.5.5 |

## 0.7.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | 0.22.0 | 0.23.0 |
| @effected/glob | dependency | updated | 0.23.2 | 0.24.0 |
| @effected/kit | dependency | updated | 0.16.0 | 0.17.0 |
| @effected/markdown | dependency | updated | 0.35.0 | 0.36.0 |
| @effected/semver | dependency | updated | 0.24.0 | 0.25.0 |
| @effected/walker | dependency | updated | 0.33.0 | 0.34.0 |
| @effected/workspaces | dependency | updated | 0.49.9 | 0.50.0 |
| @effected/yaml | dependency | updated | 0.31.0 | 0.32.0 |
| @pluginfinity/core | dependency | updated | 0.5.2 | 0.5.3 |
| @pluginfinity/hooks | dependency | updated | 0.7.2 | 0.7.3 |
| @pluginfinity/targets | dependency | updated | 0.5.3 | 0.5.4 |
| @effect/platform-node | peerDependency | updated | ~4.1.0 | ~4.2.0 |
| effect | peerDependency | updated | ~4.1.0 | ~4.2.0 |

## 0.7.2

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/core | dependency | updated | 0.5.1 | 0.5.2 |
| @pluginfinity/hooks | dependency | updated | 0.7.1 | 0.7.2 |
| @pluginfinity/targets | dependency | updated | 0.5.2 | 0.5.3 |
| jiti | dependency | updated | ^2.6.1 | ^2.7.0 |

## 0.7.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/glob | dependency | updated | 0.23.1 | 0.23.2 |
| @effected/workspaces | dependency | updated | 0.49.7 | 0.49.9 |
| @pluginfinity/core | dependency | updated | 0.5.0 | 0.5.1 |
| @pluginfinity/hooks | dependency | updated | 0.7.0 | 0.7.1 |
| @pluginfinity/targets | dependency | updated | 0.5.1 | 0.5.2 |

## 0.7.0

### Features

- `build` bundles each `module` hook and its imports into one `.mjs` file with rolldown and runs it on node
- A module hook that is missing, fails to bundle or exceeds `maxBytes` is reported as `ModuleHookInvalid`
- A target with module hooks gets a `facts.json` carrying a `schema` version

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/core | dependency | updated | 0.4.0 | 0.5.0 |
| @pluginfinity/targets | dependency | updated | 0.5.0 | 0.5.1 |
| @pluginfinity/hooks | dependency | added | — | 0.7.0 |
| rolldown | dependency | added | — | ^1.3.4 |

## 0.6.0

### Breaking Changes

- `lintProse` takes an options object, `{ lineOffset, page }`, where it took a line offset.
- `SkillBudget` gains `listingFields`, and `AgentBudget` gains `description` and `pages`.

### Features

#### Build counts

- Every `TargetBuild` and `TargetValidation` now carries `counts`: the listing total, each skill's listing text, lines and body words, and each agent's description, preload and the words of the skill pages its body links to. A build under budget reports the same numbers as one over it. `buildCounts` and the `BuildCounts` type are exported.

#### Four new build notes

- `link-broken`: a relative link in a built skill or agent file leads to no file in the build, or to an anchor its `.md` target does not define.
- `skill-dir-unexpanded`: a `{{skill_dir}}` or `{{skill_dir <skill>}}` token sits in a `.md` file of a skill other than `SKILL.md`, where Claude Code expands nothing.
- `agent-description-long`: an agent's built description is over 300 characters, the new `BUDGET.agentDescription`.
- `preload-user-only`: an agent preloads a skill that sets `disable-model-invocation: true`.

#### Prose lint

- A finding carries the sentence it is in as `text`.
- `<!-- pluginfinity:lint-off [rule…] -->` and `<!-- /pluginfinity:lint-off -->` turn rules off for the text between them. A build drops the marker lines.
- New `merge-leftover` rule, checked in a skill's pages only: a `Related skills` heading is a finding, and "this skill" is an advisory.
- `lint` takes `changed`, which reads only the files git reports as changed or untracked, and fails with the new `ChangesUnknown` error when git cannot say.

### Bug Fixes

- A `description-long` note now names the fields it counted, such as `description and when_to_use`, and a `preload-over-budget` note says it counts `SKILL.md` bodies.
- A skill with `disable-model-invocation: true` no longer gets a `degraded` note for a `when_to_use` or `paths` a host folds into its description.
- In a bash hook on Copilot, `hook_input tool_input.file_path`, `content`, `old_string` and `new_string` now find Copilot's `path`, `file_text`, `old_str` and `new_str` when the arguments arrive as a `toolArgs` JSON string. They returned nothing before, so a hook written with Claude Code's names saw no path.

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/kit | dependency | updated | 0.15.0 | 0.16.0 |
| @effected/markdown | dependency | updated | 0.34.0 | 0.35.0 |
| @effected/workspaces | dependency | updated | 0.49.6 | 0.49.7 |

## 0.5.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/markdown | dependency | updated | 0.33.0 | 0.34.0 |
| @effected/workspaces | dependency | updated | 0.49.5 | 0.49.6 |

## 0.5.0

### Features

#### Budget build notes

- A build now reports what a plugin spends over fixed budgets, so a plugin that a host would quietly truncate is flagged at build time. Five new note kinds:

- `description-long`: one skill's listing text is over 300 characters.

- `body-long`: a built `SKILL.md` is over 500 lines.

- `preload-over-budget`: the skills an agent preloads add up to more than 6,000 words.

- `listing-over-budget`: the model-invocable skills' listing text is over 3,000 characters in total.

- `skills-over-budget`: the plugin has more than 8 model-invocable skills.

- The limits are exported as `BUDGET`, with `budgetNotes` and `wordCount`.

#### Prose linter

- New `lint` operation and `lintProse` check the prose of a plugin's skills and agents against sentence rules. `PROSE_RULES`, `PROSE_SENTENCE_MAX` and the `ProseFinding`, `ProseReport`, `ProseRule`, `FileLint` and `LintInput` types are exported.

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/targets | dependency | updated | 0.4.0 | 0.5.0 |
| @effected/markdown | dependency | added | — | 0.33.0 |

## 0.4.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/walker | dependency | updated | 0.32.0 | 0.33.0 |
| @effected/workspaces | dependency | updated | 0.49.4 | 0.49.5 |

## 0.4.2

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/kit | dependency | updated | 0.14.0 | 0.15.0 |
| @effected/workspaces | dependency | updated | 0.49.3 | 0.49.4 |

## 0.4.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/walker | dependency | updated | 0.30.0 | 0.32.0 |
| @effected/workspaces | dependency | updated | 0.49.1 | 0.49.3 |
| @effected/yaml | dependency | updated | 0.30.0 | 0.31.0 |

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
| @pluginfinity/targets | dependency | updated | 0.3.3 | 0.4.0 |

## 0.3.23

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/glob | dependency | updated | 0.23.0 | 0.23.1 |

## 0.3.22

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/workspaces | dependency | updated | 0.49.0 | 0.49.1 |

## 0.3.21

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/workspaces | dependency | updated | 0.48.2 | 0.49.0 |

## 0.3.20

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/workspaces | dependency | updated | 0.48.1 | 0.48.2 |

## 0.3.19

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/glob | dependency | updated | 0.22.0 | 0.23.0 |
| @effected/walker | dependency | updated | 0.29.0 | 0.30.0 |
| @effected/workspaces | dependency | updated | 0.48.0 | 0.48.1 |

## 0.3.18

### Bug Fixes

- `pluginfinity doctor` now detects the package manager with `@effected/workspaces`. It still searches from the config up to the directory holding `.git`, but a `devEngines.packageManager` or `packageManager` field in `package.json` now names the manager even without a lockfile. A yarn project is still reported as yarn. A `bun.lock` alone no longer names bun unless `package.json` also declares bun.

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | 0.21.0 | 0.22.0 |
| @effected/workspaces | dependency | added | — | 0.48.0 |

## 0.3.17

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/glob | dependency | updated | 0.21.0 | 0.22.0 |
| @effected/walker | dependency | updated | 0.28.0 | 0.29.0 |

## 0.3.16

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.21.0 | 0.21.0 |
| @effected/glob | dependency | updated | ^0.21.0 | 0.21.0 |
| @effected/kit | dependency | updated | ^0.14.0 | 0.14.0 |
| @effected/semver | dependency | updated | ^0.24.0 | 0.24.0 |
| @effected/walker | dependency | updated | ^0.28.0 | 0.28.0 |
| @effected/yaml | dependency | updated | ^0.30.0 | 0.30.0 |

## 0.3.15

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/walker | dependency | updated | ^0.27.0 | ^0.28.0 |

## 0.3.14

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.20.0 | ^0.21.0 |
| @effected/glob | dependency | updated | ^0.20.0 | ^0.21.0 |
| @effected/kit | dependency | updated | ^0.13.0 | ^0.14.0 |
| @effected/semver | dependency | updated | ^0.22.0 | ^0.24.0 |
| @effected/walker | dependency | updated | ^0.26.0 | ^0.27.0 |
| @effected/yaml | dependency | updated | ^0.29.0 | ^0.30.0 |
| @pluginfinity/core | dependency | updated | 0.3.2 | 0.3.3 |
| @pluginfinity/targets | dependency | updated | 0.3.2 | 0.3.3 |
| @effect/platform-node | peerDependency | updated | ~4.1.2 | ~4.1.0 |
| effect | peerDependency | updated | ~4.1.2 | ~4.1.0 |

[#83][#83]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#83]: https://github.com/spencerbeggs/pluginfinity/pull/83

## 0.3.13

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/glob | dependency | updated | ^0.19.0 | ^0.20.0 |
| @effected/walker | dependency | updated | ^0.25.1 | ^0.26.0 |

[#80][#80]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#80]: https://github.com/spencerbeggs/pluginfinity/pull/80

## 0.3.12

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/glob | dependency | updated | ^0.18.0 | ^0.19.0 |
| @effected/kit | dependency | updated | ^0.12.0 | ^0.13.0 |
| @effected/semver | dependency | updated | ^0.21.0 | ^0.22.0 |
| @effected/walker | dependency | updated | ^0.25.0 | ^0.25.1 |
| @effected/yaml | dependency | updated | ^0.28.0 | ^0.29.0 |

[#74][#74]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#74]: https://github.com/spencerbeggs/pluginfinity/pull/74

## 0.3.11

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/engine | dependency | removed | ^0.11.0 | — |
| @effected/commands | dependency | updated | ^0.19.0 | ^0.20.0 |
| @effected/glob | dependency | updated | ^0.17.0 | ^0.18.0 |
| @effected/semver | dependency | updated | ^0.20.0 | ^0.21.0 |
| @effected/walker | dependency | updated | ^0.24.0 | ^0.25.0 |
| @effected/yaml | dependency | updated | ^0.27.0 | ^0.28.0 |
| @pluginfinity/core | dependency | updated | 0.3.1 | 0.3.2 |
| @pluginfinity/targets | dependency | updated | 0.3.1 | 0.3.2 |
| @effect/platform-node | peerDependency | updated | ~4.1.1 | ~4.1.2 |
| effect | peerDependency | updated | ~4.1.1 | ~4.1.2 |
| @effected/kit | dependency | added | — | ^0.12.0 |

[#71][#71]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#71]: https://github.com/spencerbeggs/pluginfinity/pull/71

## 0.3.10

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.18.0 | ^0.19.0 |
| @effected/engine | dependency | updated | ^0.10.0 | ^0.11.0 |
| @effected/glob | dependency | updated | ^0.16.0 | ^0.17.0 |
| @effected/semver | dependency | updated | ^0.19.0 | ^0.20.0 |
| @effected/walker | dependency | updated | ^0.22.0 | ^0.24.0 |
| @effected/yaml | dependency | updated | ^0.26.0 | ^0.27.0 |
| @pluginfinity/core | dependency | updated | 0.3.0 | 0.3.1 |
| @pluginfinity/targets | dependency | updated | 0.3.0 | 0.3.1 |
| @effect/platform-node | peerDependency | updated | ^4.0.0 | ~4.1.1 |
| effect | peerDependency | updated | ^4.0.0 | ~4.1.1 |

[#68][#68]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#68]: https://github.com/spencerbeggs/pluginfinity/pull/68

## 0.3.9

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.17.0 | ^0.18.0 |
| @effected/engine | dependency | updated | ^0.9.0 | ^0.10.0 |
| @effected/glob | dependency | updated | ^0.15.0 | ^0.16.0 |
| @effected/semver | dependency | updated | ^0.18.0 | ^0.19.0 |
| @effected/walker | dependency | updated | ^0.21.0 | ^0.22.0 |
| @effected/yaml | dependency | updated | ^0.25.1 | ^0.26.0 |

[#65][#65]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#65]: https://github.com/spencerbeggs/pluginfinity/pull/65

## 0.3.8

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.16.0 | ^0.17.0 |
| @effected/engine | dependency | updated | ^0.8.0 | ^0.9.0 |
| @effected/glob | dependency | updated | ^0.14.0 | ^0.15.0 |
| @effected/walker | dependency | updated | ^0.20.1 | ^0.21.0 |

[#60][#60]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#60]: https://github.com/spencerbeggs/pluginfinity/pull/60

## 0.3.7

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.15.1 | ^0.16.0 |
| @effected/walker | dependency | updated | ^0.20.0 | ^0.20.1 |

[#54][#54]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#54]: https://github.com/spencerbeggs/pluginfinity/pull/54

## 0.3.6

### Bug Fixes

- `PLUGINFINITY_LIB_VERSION` in a build's generated `host.sh` is now a hash of the script library, not the engine version, so committed builds no longer change on every engine release and only change when a library script does
- `doctor`'s Node.js floor check uses the `@effected/semver` 0.18 comparison API [#52][#52]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/semver | dependency | updated | ^0.17.0 | ^0.18.0 |
| @effected/walker | dependency | updated | ^0.19.0 | ^0.20.0 |
| @effected/yaml | dependency | updated | ^0.25.0 | ^0.25.1 |

[#52][#52]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#52]: https://github.com/spencerbeggs/pluginfinity/pull/52

## 0.3.5

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.15.0 | ^0.15.1 |
| @effected/semver | dependency | updated | ^0.15.0 | ^0.17.0 |
| @effected/yaml | dependency | updated | ^0.23.0 | ^0.25.0 |

[#49][#49]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#49]: https://github.com/spencerbeggs/pluginfinity/pull/49

## 0.3.4

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.14.0 | ^0.15.0 |
| @effected/engine | dependency | updated | ^0.7.0 | ^0.8.0 |
| @effected/glob | dependency | updated | ^0.13.0 | ^0.14.0 |
| @effected/semver | dependency | updated | ^0.14.0 | ^0.15.0 |
| @effected/walker | dependency | updated | ^0.18.0 | ^0.19.0 |
| @effected/yaml | dependency | updated | ^0.22.0 | ^0.23.0 |

[#44][#44]

### Thanks

Thanks to [@spencerbeggs](https://github.com/apps/spencerbeggs) for their contributions!

[#44]: https://github.com/spencerbeggs/pluginfinity/pull/44

## 0.3.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.13.0 | ^0.14.0 |
| @effected/engine | dependency | updated | ^0.6.0 | ^0.7.0 |
| @effected/glob | dependency | updated | ^0.12.0 | ^0.13.0 |
| @effected/semver | dependency | updated | ^0.13.0 | ^0.14.0 |
| @effected/walker | dependency | updated | ^0.17.0 | ^0.18.0 |
| @effected/yaml | dependency | updated | ^0.21.0 | ^0.22.0 |

[#38][#38]

### Thanks

Thanks to [@spencerbeggs](https://github.com/apps/spencerbeggs) for their contributions!

[#38]: https://github.com/spencerbeggs/pluginfinity/pull/38

## 0.3.2

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.12.0 | ^0.13.0 |
| @effected/engine | dependency | updated | ^0.5.0 | ^0.6.0 |
| @effected/glob | dependency | updated | ^0.11.0 | ^0.12.0 |
| @effected/semver | dependency | updated | ^0.12.0 | ^0.13.0 |
| @effected/walker | dependency | updated | ^0.16.0 | ^0.17.0 |
| @effected/yaml | dependency | updated | ^0.20.0 | ^0.21.0 |

[#35][#35]

### Thanks

Thanks to [@spencerbeggs](https://github.com/apps/spencerbeggs) for their contributions!

[#35]: https://github.com/spencerbeggs/pluginfinity/pull/35

## 0.3.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/commands | dependency | updated | ^0.11.0 | ^0.12.0 |
| @effected/engine | dependency | updated | ^0.4.0 | ^0.5.0 |
| @effected/glob | dependency | updated | ^0.10.0 | ^0.11.0 |
| @effected/semver | dependency | updated | ^0.11.0 | ^0.12.0 |
| @effected/walker | dependency | updated | ^0.15.0 | ^0.16.0 |
| @effected/yaml | dependency | updated | ^0.19.1 | ^0.20.0 |

[#30][#30]

### Thanks

Thanks to [@spencerbeggs](https://github.com/apps/spencerbeggs) for their contributions!

[#30]: https://github.com/spencerbeggs/pluginfinity/pull/30

## 0.3.0

### Breaking Changes

- The hook, server and monitor libraries now share one logging standard and a new hook-output contract. No compatibility shims are provided; migrate each plugin as described.

- Logs are written to `error.log` and `debug.log` with a single line format. `hook-error.log`, `hook-debug.log` and `server-error.log` are no longer written.

- `PLUGINFINITY_DEBUG` is the only debug switch. `PLUGINFINITY_HOOK_DEBUG` is removed.

- `hook_allow` now takes `[reason] [updated-input-json]`.

- `hook_project_dir` follows the tool call's `cwd`. Use `hook_session_dir` for the session's project.

- `hook_project_dir` is never empty: the input's absolute `cwd` resolves to its git root or itself, then `CLAUDE_PROJECT_DIR`, then `$PWD`, and a plugin directory is never walked.

- A source `monitors/monitors.json` fails the build as `PathConflict` (`reserved-monitors-file`) whenever the target builds monitors. Declare monitors in `pluginfinity.config.ts` instead.

- Claude Code script hook entries render as `env K=V... bash <path>` so the event and fail policy reach every entry.

- A hook script path containing `=` fails the build under `scripts.invoke: "exec"`.

- `PLUGINFINITY_MONITOR_MAX_TICKS=0` no longer stops a monitor; it is unbounded, with a log line.

### Features

#### Monitors

- Monitors build from the config's `monitors` component into Claude Code's `monitors/monitors.json`, with the new `lib/pluginfinity/monitor.sh` library. Copilot, which has no monitors, gets a `monitor-omitted` build note. A monitor's `on-skill-invoke:<skill>` is written for Claude as `on-skill-invoke:<plugin>:<skill>`, and a skill the plugin does not build fails the build.

#### Shared logging

- `lib/pluginfinity/log.sh` is shared by hooks, servers, monitors and skill scripts. Servers gain `server_debug`.

#### Server library

- `server_exec_bin`'s fallback uses the project's package manager (from `devEngines.packageManager`, `packageManager` or lockfiles) instead of always `npx`.
- A declared package manager the server library does not know falls through to lockfiles, then npm.

#### Session env

- `env` in the config declares session variables resolved once at SessionStart through the chain default, `setup` script, `.env`, `.env.local`, ambient environment, then `hook_env_set`. A build with `env` writes `lib/pluginfinity/env.sh` and `env-run.sh` and adds a first SessionStart entry that runs the runner (timeout 15 s); a SessionStart reader waits up to 3 s for it, since Claude runs an event's hooks in parallel.
- The hook library sources `env.sh` before every hook body, so every hook sees the values. A skill script or monitor sources `lib/pluginfinity/env.sh` with one line.
- A script or monitor with no session id reads the session `CLAUDE_CODE_SESSION_ID` names when that session has a values file, else the project's latest session, so two Claude Code sessions in one project keep their own values.
- A Copilot event with no `cwd` has no project, so a reader hook reads no `.env` from the plugin root.
- New `hook_env_set NAME value` (producer events and declared names only, always returns 0, appends to `CLAUDE_ENV_FILE` on Claude) and `hook_supports env-shell`.
- An `env.setup` script that is missing or not a file fails the build as `HookScriptInvalid` with component `env`.
- The session env runner (`env-run.sh`) writes nothing to stderr: bash as `sh` no longer prints a job-control notice when the timeout watcher is stopped, so a SessionStart run is silent.

#### Skill directories

- New `{{skill_dir}}` and `{{skill_dir <skill>}}` body tokens: `${CLAUDE_SKILL_DIR}` or `${CLAUDE_PLUGIN_ROOT}/skills/<skill>` on Claude, and the placeholder `<skill base directory>` on Copilot, which expands no path in a body. The bare form in an agent body, and a named skill from a Copilot agent, fail the build.

#### Hook library

- `failClosed` on a hook entry makes a hook crash block instead of fail open.
- New helpers: `hook_require_input`, `hook_envelope`, `hook_relay` and `hook_tool_name` (in `tools.sh`).
- `hook_has` and `hook_tool_prefix` read what the target builds and the server tool prefix from `tools.sh`.
- `monitor_once` keys on `CLAUDE_CODE_SESSION_ID`, then `CLAUDE_SESSION_ID`, then `$PPID`, and every monitor honours `PLUGINFINITY_MONITOR_MAX_TICKS`.
- On Copilot, matchers are enforced at run time for `SessionStart`, `SessionEnd` and `SubagentStop`, which the host ignores.
- New build notes: `hook-matcher-runtime`, `hook-output-ignored` and `monitor-omitted`.
- Copilot reports a fresh session's SessionStart source as `new`, so a SessionStart matcher that holds `startup` is widened to hold `new` as well on a host that ignores the matcher (`hook-matcher-widened`), and a regex matcher that matches `startup` but not `new` is left as written with a `hook-matcher-regex` note.
- New build notes `env-shell-unsupported` (the host passes no session env to the model's shell, so a skill script must source `env.sh`) and `env-wait-timeout` (a SessionStart entry with a `timeout` under 5 s).
- `PLUGINFINITY_MONITOR_MAX_TICKS` must be a positive integer and counts every check, however triggered; anything else, `0` included, is logged once and treated as unbounded.
- New `hook_supports server-project` succeeds on Claude Code and fails on Copilot, answering whether an MCP server can learn the project, so a hook branches on a capability instead of the host.

#### Build

- Per-target files for skills, agents and other copied files.
- `{{tool X | fallback}}` supplies a spelling when a host cannot name the tool.
- ``{{tool `X`}}`` renders the tool name in a code span where the host spells it, and the plain fallback elsewhere. A code span jammed against the kind, ``{{tool`X`}}``, is reported as a token problem.
- `hook_has` lists a skill or agent only on the hosts that build it (`targets: { copilot: false }` is honoured). [#18][#18]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/core | dependency | updated | 0.2.1 | 0.3.0 |
| @pluginfinity/targets | dependency | updated | 0.2.1 | 0.3.0 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#18]: https://github.com/spencerbeggs/pluginfinity/pull/18

## 0.2.1

### Breaking Changes

- `ServerRender.files` no longer holds Claude Code's server files, since a target that places servers in its manifest writes none. `ServerRender.manifest` is added and carries those maps by manifest key, and `renderManifest` takes them as an optional argument.
- `PathConflict` gains a required `conflict` field, `generated`, `reserved-dir` or `reserved-server-file`, and its message and remediation now say which. A source `.mcp.json` or `.lsp.json` is rejected for a Claude build only when that build has inline `mcpServers` or `lspServers`; a plugin without them ships its own file as before.

### Bug Fixes

- `build` writes Claude Code's MCP and LSP servers inline in `plugin.json` rather than to `.mcp.json` and `.lsp.json`, so a `.gitignore` that excludes `.mcp.json` no longer leaves a committed Claude build without its MCP server or makes `build --check` fail on a clean clone.
- A `.mcp.json` or `.lsp.json` an earlier build wrote is deleted by the next `build` and reported as removed by `build --check`; commit the deletion. [#15][#15]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/core | dependency | updated | 0.2.0 | 0.2.1 |
| @pluginfinity/targets | dependency | updated | 0.2.0 | 0.2.1 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#15]: https://github.com/spencerbeggs/pluginfinity/pull/15

## 0.2.0

### Breaking Changes

- `renderSkill` now returns a `RenderedSkill` (`files`, `notes`) and `renderAgent` a `RenderedAgent` (`file`, `notes`); `MappedFrontmatter` gains `drops`, and `targetHooks` returns `omitted`
- `PlanError` no longer includes `NotImplemented`, and `BuildError` now includes `ShippedFileInvalid`
- `renderSkill` and `renderAgent` now take a required `TokenContext` in place of the optional own-MCP argument
- A malformed token of a known kind, such as an unclosed `{{tool Read`, or a `{{ tool }}`-style template variable, is now a `ComponentInvalid` issue; `\{{` keeps it literal
- `{{tool mcp__<server>__<tool>}}` for a third-party MCP server is a `ComponentInvalid` issue on Copilot
- The `referenceLines` export is removed; links are built by `renderTokens`
- `lib/pluginfinity/` is reserved in every target: a shipped source file there fails with `PathConflict`
- A plugin source file at or under `hooks/lib/pluginfinity/` is reported as a `PathConflict`, because that path is owned by the build
- Every target with hooks, not only Copilot, gains `hooks/lib/pluginfinity/{hook.sh,host.sh}`, and Copilot hook entries gain `env: { PLUGINFINITY_EVENT: <event> }`, so existing builds drift on upgrade; rebuild to refresh them
- `host.sh` stamps the engine version, so every pluginfinity upgrade needs a rebuild, and `pluginfinity build --check` reports the library as drift until then [#13][#13]

### Features

#### MCP and LSP servers

- `build` and `validate` now build `mcpServers` and `lspServers` instead of failing with `NotImplemented`. `renderServers` writes each target's server files through one encoder per MCP and LSP format, rewriting `${PLUGIN_ROOT}` only in the fields the hosts expand it in, and `serverFiles` lists the plugin files the servers name.

- Server files named after `${PLUGIN_ROOT}/` and the entries of the new `files` key ship with each target's build; a named directory ships every file under it, and a reference ends at `:` or `,` as well as at whitespace

- A host root spelling such as `${CLAUDE_PLUGIN_ROOT}`, or a brace-less `$PLUGIN_ROOT`, in a server's root fields is a `ComponentInvalid` issue keyed by the server and field; a server a target override sets is keyed under the target, as `copilot.mcpServers.<name>.args`

- A new `ShippedFileInvalid` build error, with `ShippedFileProblem` (`missing`, `not-executable`, `directory`, `outside-root`, `not-normal`), reports a file that cannot ship

- Targets with a local server get the injected server library at `lib/pluginfinity/server.sh`, and each local server's `env` gains `PLUGINFINITY_HOST`, `PLUGINFINITY_PLUGIN` and `PLUGINFINITY_LIB`

#### Build notes

- `build` and `validate` now report what each target dropped, degraded or omitted. Every `TargetBuild` and `TargetValidation` carries `notes`, a sorted list of `BuildNote` (`target`, `path`, `kind`, `name`), with `kind` one of `BUILD_NOTE_KINDS`: `dropped`, `degraded`, `tool-dropped` or `hook-omitted`. `path` is the component's source path, or `config` for hooks and servers. Notes never fail a build, and a value a translation table drops, such as `model: inherit` on Copilot, gets none.

#### A plugin's own MCP tools on Copilot

- An agent `tools` or skill `allowed-tools` name `mcp__plugin_<plugin>_<server>__<tool>`, where `<plugin>` is the plugin's Claude Code name and `<server>` an MCP server the target declares, is now written as `<server>/<tool>` on Copilot instead of being dropped. Claude Code keeps it as written. Another plugin's `mcp__plugin_…` name is still dropped on Copilot, now with a `tool-dropped` note.

#### Body tokens and pluginfinity links

- `renderTokens` rewrites a skill or agent body for one target after host blocks. A `{{tool <name>}}`, `{{agent <name>}}`, `{{skill <name>}}` or `{{plugin_root}}` token is replaced everywhere, code included, with the target's run-time spelling; any other `{{…}}` is text, and `\{{` keeps a token literal. An inline `[text](pluginfinity://skill/<skill>[/<path>][#anchor])` or `[text](pluginfinity://agent/<agent>)` link outside code is built in the target's reference style instead of refused. `SKILL.md`, every other `.md` file in a skill directory and agent bodies are rendered; a token or link a target cannot spell, or any other `pluginfinity://` outside code, is a `ComponentInvalid` on the file, keyed by its source line and naming the target; a stray `pluginfinity://` is quoted within 80 characters either side, and a line with more than three reports the first three and a count of the rest. `renderSkill` fails with a `ComponentsInvalid` when several files of one skill have problems. `TokenContext` and `TokenProblem` are exported. `TokenContext.plugin` is the plugin's name on the target being built, used for agent ids and skill commands, and `own.plugin` the Claude Code name, used for the plugin's own MCP tools and the `{plugin}` of the run-time MCP template. A token or link issue carries `kind: "token"` on its `ConfigIssue`, and `ComponentInvalid` and `ComponentsInvalid` then lead their hint with correcting the listed problems, then offer a host block for another target, the `\{{` escape or inline code instead of a `targets` block.

#### Host-neutral bash hook library

- `pluginfinity build` now injects a bash hook library, `hook.sh`, plus a generated `host.sh` into `hooks/lib/pluginfinity/` of every target that has hooks. Hook scripts can source it to read hook input and emit decisions the same way on Claude Code and GitHub Copilot.

- The library reads Copilot's `tool_input` key names through Claude's names, so one script handles both hosts

- Setting `PLUGINFINITY_HOOK_DEBUG=1` logs the raw hook input and one `outcome:` line per hook exit (block, deny, noop, none, a fail-closed response, plus any non-zero exit code) for debugging

- Copilot hook entries now carry `env: { PLUGINFINITY_EVENT: <event> }` so the library knows which event fired

#### Hook and server library helpers

- `hook_cd_project` changes into `hook_project_dir`, for a hook that runs a project-aware CLI on Copilot, where hooks run from the plugin root
- `server_exec_bin <bin> <package> --install <install-package>` names a different package in the install hint, while `npx` still runs `<package>`

### Bug Fixes

- `planEmit` no longer compares a generated file's mode, and compares a copied file's mode by its executable bit alone, so `build --check` is not stale after a git hook or umask changes other permission bits
- Hook scripts that only another target's hooks run are now left out of a target's build whichever targets a run selects, so `build --check --target copilot` after a full build is clean

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/engine | dependency | updated | ^0.3.0 | ^0.4.0 |
| @effected/yaml | dependency | updated | ^0.19.0 | ^0.19.1 |
| @pluginfinity/core | dependency | updated | 0.1.1 | 0.2.0 |
| @pluginfinity/targets | dependency | updated | 0.1.1 | 0.2.0 |

[#13][#13]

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
| @pluginfinity/targets | dependency | updated | 0.1.0 | 0.1.1 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#9]: https://github.com/spencerbeggs/pluginfinity/pull/9

## 0.1.0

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

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/core | dependency | updated | 0.0.1 | 0.1.0 |
| @pluginfinity/targets | dependency | updated | 0.0.1 | 0.1.0 |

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
| @pluginfinity/targets | dependency | updated | 0.0.0 | 0.0.1 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!
