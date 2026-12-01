# Findings

A finding is a problem pluginfinity reports instead of building. It exits 1 with the message on one
line and a hint on the next; under `--agent` or `--ci` it is one JSON object on stdout with `error.tag`,
`error.message` and `error.remediation.hint`. A usage error, such as an unknown flag or `--target`,
exits 64.

## Notes are not findings

`build`, `build --check` and `validate` also list notes: what a host dropped, degraded or omitted, a link or
a skill directory token that will not work in the build, and each budget the plugin is over on that host. A note
never fails a command or changes its exit code. For people, each target's `✓` line is followed by one
line per file with notes, `· <path>: <kind> <names>; <kind> <names>`. Under `--agent` or `--ci`, each
entry of `builds` or `validations` carries a `notes` array of `{ "path", "kind", "name" }`, and a `counts`
object with every count the budgets are judged on, over or under. `--report` prints those counts for people,
one `=` line for the listing, for each skill and for each agent.

| Kind | Means | What to do |
| :-- | :-- | :-- |
| `dropped` | The host has no such field, so the build left it out. `name` is the field, or `<origin>.<server>.<field>` for a server field under `config` | Nothing, if expected. If the host needs it, set that host's own field in the component's `targets` block |
| `degraded` | The field was moved into another form: a `description` suffix (`when_to_use`, `paths`). A skill with `disable-model-invocation: true` is not listed, so its suffix is not noted | Nothing. For a description suffix, setting `targets.<id>.description` writes that host's description yourself and clears the note; a body section is reported either way |
| `tool-dropped` | The host has no name for the tool: a Claude-only tool, another plugin's MCP tool, or this plugin's MCP tool on a server that host does not declare | Check the name. For this plugin's own tools write `mcp__plugin_<plugin>_<server>__<tool>`; see [what each host gets](targets.md#tools) |
| `hook-matcher-runtime` | The host ignores the entry's `matcher` for that event, so the hook library applies it at run time through `PLUGINFINITY_MATCHER`. `name` is the event | Nothing for a `script` entry that sources `hook.sh` or a `binary` built on the native library. A plain `command` entry gets no enforcement, although this note is still listed: make it a `script` entry |
| `hook-output-ignored` | A script calls `hook_context` or `hook_system_message` on an event where the host ignores that output. `name` is `<Event>:<helper>`; the scan is best effort | Use an event or helper the host honours, or accept that the host shows nothing. See the event table in the `hooks` skill |
| `hook-omitted` | The host lacks the event and every entry sets `fallback: "omit"` | Nothing, if the hook is optional on that host |
| `monitor-omitted` | The host has no monitors (Copilot), so the monitor was left out. `name` is the monitor | Nothing, if the monitor is optional. Keep anything the plugin depends on in a hook or skill |
| `env-shell-unsupported` | The config declares `env`, and the host passes no session values to the model's shell (Copilot). `name` is `env` | Nothing in the config. Have the model run a skill script that sources `env.sh` instead of reading a variable in its own shell; see [session env](session-env.md#what-the-models-shell-sees) |
| `env-wait-timeout` | A `SessionStart` entry's `timeout` is under 5 seconds while the config declares `env`; its hook may wait up to 3 seconds for the env runner. `path` is the entry's script, else `config` | Raise the `timeout` to 5 or more, or remove it |
| `hook-matcher-widened` | The host ignores the `SessionStart` matcher and calls a fresh session `new` (Copilot), so a matcher list holding `startup` was given `new` too. `name` is `SessionStart <matcher> -> <widened>` | Nothing. A `startup` hook now runs on Copilot's fresh sessions, as it does on Claude Code's |
| `hook-matcher-regex` | A `SessionStart` regex matcher matches `startup` but not `new`, and the build does not rewrite a regex. `name` is `SessionStart <matcher>` | Add `new` to the regex, or write the matcher as a `\|` list, which the build widens |
| `hook-matcher-native-regex` | A `binary` hook has a regular-expression matcher on an event where the host ignores matchers (Copilot on `SessionStart`, `SessionEnd`, `SubagentStop`). The native library applies it only when the hooks were built with regex support, which the build cannot see. `name` is `<Event> <matcher>` | Build the hooks with `addHooks(.{ .regex = true })`, or write the matcher as a `\|` list. Otherwise the hook runs for every value there and says so in `error.log` |
| `hook-field-dropped` | A hook entry sets `if`, `statusMessage`, `async`, `asyncRewake` or `shell`, and the host's hooks file has no place for it (Copilot). `name` is `<Event> <field>` | Nothing, if the hook is correct without it. A hook that relied on `if` must check the tool call itself, since it now runs on every matcher hit |
| `skill-dir-unexpanded` | A `.md` file of a skill other than `SKILL.md` holds a skill directory token, and the host spells that directory as a variable it expands only in the body it loads (Claude Code). `path` is the file and `name` is the token | Move the command that uses the token into `SKILL.md`, or point at the file with a link |
| `link-broken` | A relative link in a built skill or agent file leads to no file in the build, or to an anchor its `.md` target does not define. `name` is the destination and what is missing. A link to another scheme is not checked | Fix the path or the heading. Across skills, write a `pluginfinity://` link, which fails the build when it breaks |
| `description-long` | A skill the model may load lists more than 300 characters on this host. `name` is the count, the fields counted and the budget: `description and when_to_use` where the host keeps that field (Claude Code), or the description with `when_to_use` and `paths` folded in (Copilot) | Shorten it, then check it still triggers. See [plugin structure](structure.md#descriptions) |
| `body-long` | A built `SKILL.md` is over 500 lines | Move detail into `references/` and name each file in the body with the condition for reading it |
| `agent-description-long` | An agent's built `description` is over 300 characters. The host lists it in every session | Shorten it to when to delegate, and remove what it says about skills that are gone |
| `preload-user-only` | An agent lists a skill in `skills` that sets `disable-model-invocation: true`. Claude Code cannot preload one. `name` is the skill | Make the skill model-invocable, or take it out of the agent's `skills` |
| `preload-over-budget` | The `SKILL.md` bodies of the skills an agent lists in `skills` come to more than 6,000 words, loaded at every start. Pages the agent is told to read are not counted: `--report` gives their words | Preload the router and leave the rest to be read when needed |
| `listing-over-budget` | The plugin's model-invocable skills list more than 3,000 characters between them. On `config` | Merge skills that share a moment into one router, and shorten what is left |
| `skills-over-budget` | The plugin has more than 8 model-invocable skills. On `config` | Merge them; see [plugin structure](structure.md#when-a-new-skill-is-warranted) |

`path` is the source file (`agents/<name>.md`, `skills/<name>/SKILL.md`, or, for `hook-output-ignored` and `env-wait-timeout` only, a hook script), or `config` for hooks, servers, monitors and session env.

## Finding the config

| Tag | Cause | Fix |
| :-- | :-- | :-- |
| `ConfigNotFound` | No `pluginfinity.config.{ts,mts,js,mjs}` at or above the start, or `--config` names a missing file | Run inside the plugin, pass its directory, or fix `--config` |
| `ConfigAmbiguous` | One directory holds two configs | Keep one |
| `ConfigLoadFailed` | Importing the config threw: a syntax error or a bad import | Fix the error the message quotes |
| `ConfigInvalid` | A field has the wrong shape, or no target is enabled. Under `env`: a name that is not upper case, digits and `_`, a reserved name (`PATH`, `IFS`, `HOME`, `PWD`, `XDG_STATE_HOME`, `TMPDIR`, `SHELL`, `BASH_ENV`, `ENV`, `CDPATH`, `SHELLOPTS`, `BASHOPTS`, `PS4`, `PLUGINFINITY_*`, `_PF_*`, `CLAUDE_*`, `COPILOT_*`, `LD_*`, `DYLD_*`), a name outside the `prefix`, or a `default` holding a newline or another control character but tab | Fix each listed key |
| `UnknownTarget` | A top-level key is neither a config field nor a target | Fix the spelling or remove the key |
| `TargetNotEnabled` | `--target` names a target the config does not enable | Enable it, or drop the flag |

## Building

| Tag | Cause | Fix |
| :-- | :-- | :-- |
| `PackageVersionMissing` | No `package.json` beside the config, or no `version` string in it | Add one |
| `ComponentsInvalid` | One or more skills or agents are wrong; each is listed with its file and, where it applies, the host | Fix each listed file, as below |
| `HookEventUnsupported` | A host lacks a hook event the config uses | Set `fallback: "omit"`, or give that host its own hooks for the event |
| `HookScriptInvalid` | A hook script or a monitor script is missing, or not executable under `scripts.invoke: "exec"`; or the `env.setup` script is missing; or a `binary` entry has no `<prefix>-<os>-<arch>` file beside its prefix, or one without the executable bit | Create it or fix the path; `chmod +x` it or drop `exec`. The setup script runs under `bash` and needs no executable bit. For a `binary`, build the platform files (`zig build -p hooks`), which sets the bit |
| `ShippedFileInvalid` | A file a server names, or a `files` entry, cannot ship: `missing`, `not-executable` (a whole `command` without the exec bit), `directory` (a whole `command` that is a directory), `outside-root` (it or a symlink under it leaves the plugin) or `not-normal` (a `.`, `..` or empty segment) | Create the file or fix the path; `chmod +x` it or use `command: "sh"` with the path in `args`; name the launcher file, not its directory, as `command`; keep files inside the plugin |
| `PathConflict` | A source file sits where the build writes a generated file, such as `hooks/hooks.json` or Copilot's `mcp.json`; or on `.mcp.json` or `.lsp.json` in a Claude Code build that declares inline `mcpServers` or `lspServers` (Claude would load the file too); or under the reserved `lib/pluginfinity/` or `hooks/lib/pluginfinity/` | Delete or move the source file; for a server file, move its servers into `mcpServers` or `lspServers` in the config; for a reserved directory, move the file out |
| `BuildStale` | `build --check` or `validate` found `builds/` out of date; the message names every file | Run `pluginfinity build` and commit the result |

Common problems inside `ComponentsInvalid`:

- **An unknown field.** Fix the spelling, or move a host-only field into that host's `targets` block.
- **Not valid YAML, at line N, column M.** Usually a plain value holding `:`; fold or quote it.
- **A plain value holding `#`.** YAML would cut it short; fold or quote it.
- **A name that differs from the directory or file name.** Make them match.
- **A description over 1,024 characters on a host.** Set a shorter one under that host's `targets`
  block.
- **A field the host leaves unresolved.** The message says what to do; usually set the host's own field
  in its `targets` block.
- **A host-block problem at line N.** Close the block, use a known target id, or give the marker its own
  line.
- **A token problem at line N on a host**, such as `\{{tool TodoWrite}} has no spelling on this target`,
  `\{{plugin_root}}` on Copilot, `this plugin has no agent "x"`, a missing argument or a token never
  closed on its line. Fix the name, or move the passage into a host block for the hosts that can spell
  it. For a literal `{{`, write `\{{`.
- **`\{{skill_dir}}: an agent has no skill directory`.** Name the skill, `\{{skill_dir <skill>}}`, in a
  `claude` host block; on Copilot the named form fails too, with `an agent has no skill base directory on
  copilot`, so have the agent invoke the skill, which then names its own directory.
- **A `pluginfinity://` problem at line N on a host.** The skill, agent or file does not exist in that
  host's build, an agent link has a path or `#anchor`, or the link is not an inline `[text](…)` link with
  no title: a reference definition, an autolink, an image or a bare URL. Write an inline link, or put a
  sample inside code.
- **A mistyped `targets.<id>.<field>`.** An override is checked like the base field; fix its value.
- **`mcpServers.<name>.cwd` on Claude.** Claude ignores an MCP `cwd`; move it under
  `copilot.mcpServers`, or `cd` in the launcher.
- **`lspServers.<name>.workspaceFolder` or `.settings` on Copilot.** Copilot has neither; set that
  server under `copilot.lspServers` without the field.
- **A host root spelling in a server field**, such as `${CLAUDE_PLUGIN_ROOT}` or a brace-less
  `$PLUGIN_ROOT` in `mcpServers.<name>.args`. Write `${PLUGIN_ROOT}`; the build rewrites it per host.
- **A script path holding `=` under `scripts.invoke: "exec"`.** `env` would read it as a variable. Rename the
  script or use the default `"bash"`. A monitor's script is exempt.
- **A source file at `monitors/monitors.json`, `hooks/hooks.json` or a library path.** The build writes
  those; move or delete the source file. For `monitors/monitors.json` the finding is `reserved-monitors-file`,
  raised whenever the target builds monitors, whether `files` ships the file or not.
- **A `|` fallback on a token that is not `tool`, an empty fallback, or `{` or `}` in one.** Only
  `\{{tool <name> | <text>}}` takes a fallback, and the text is plain prose.
- **A key starting `claude.` or `copilot.`**, such as `copilot.lspServers.<name>.settings`, names a server
  set under that target's override; fix it there.

## Validating

| Tag | Cause | Fix |
| :-- | :-- | :-- |
| `HostRejected` | A host's own check refused the build: `claude plugin validate` failed, or Copilot did not load the plugin under its manifest name and version | Run the command the hint names to see the host's report; `--no-host` skips host checks |
