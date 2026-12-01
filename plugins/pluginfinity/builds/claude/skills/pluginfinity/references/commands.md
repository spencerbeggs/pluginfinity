# Commands

| Command | What it does |
| :-- | :-- |
| `pluginfinity build` | Writes `builds/<target>/`, touching only files that differ |
| `pluginfinity build --check` | Writes nothing. Fails when `builds/` differs from a fresh build |
| `pluginfinity build --report` | Also prints every count beside its budget: the listing, each skill and each agent |
| `pluginfinity validate` | Requires current builds, then runs each host's own check |
| `pluginfinity doctor` | Reports the runtime, the host CLIs and the config |
| `pluginfinity lint` | Checks the prose of skills and agents against the sentence rules |
| `pluginfinity logs` | Shows what the plugin's hooks, launchers, monitors and scripts logged |

Run `build` after every source change and commit `builds/` with it.

- **`--target <id>` limits a command to one host.**
- **A finding exits 1** with a message and a hint. Read [the findings](findings.md) for what each means.
- **A usage error exits 64**, such as an unknown flag.
- **Run from an agent's shell, a command prints JSON.** `--human` gives the form for people.

## `pluginfinity lint`

It checks for long sentences, semicolons, a second verb for one action, and what a page kept from the skill it
was merged from.

- It exits 0, unless `--max <n>` is set and there are more findings than `<n>`.
- `--advisory` lists the weaker findings. Without it, the command prints only their count.
- `--changed` checks only the files that git reports as changed or untracked. Outside a git repository it
  exits 1.
- Under an agent, each finding carries its sentence as `text`, and each file its `density`: findings for each
  1,000 words.
- A rule reports nothing between `<!-- pluginfinity:lint-off <rule> -->` and `<!-- /pluginfinity:lint-off -->`.
- The rules, and where they apply, are in the `persuasion` skill's
  [one fact to a sentence](${CLAUDE_PLUGIN_ROOT}/skills/persuasion/references/sentences.md).

## `pluginfinity logs`

- It shows the last 50 lines of `error.log` for the nearest config's plugin. With no config in reach, it shows
  every plugin that has logs.
- `--debug` shows `debug.log` instead.
- `--lines <n>` changes the count. A negative `--lines` exits 64.
- `--plugin <name>` names a plugin, and may repeat.
- `--follow` keeps reading.

The log files and who writes them are in [logging](logging.md).

## Notes

`build`, `build --check` and `validate` list notes under each target's `✓` line, one line per file:

```text
· agents/x.md: dropped color; tool-dropped ToolSearch
```

A note never fails a command. Read them anyway: a name you meant to keep, such as an MCP tool, shows up there
first. A note reports one of these:

- a field the host dropped
- a field the host degraded
- a tool the host cannot name
- a hook event the host omitted
- a monitor the host omitted
- a hook field the host dropped
- a matcher that the build leaves to the hook library at run time, or rewrites
- a hook helper whose output the host ignores
- what session env cannot do on the host
- a skill directory token in a file where the host expands nothing
- a relative link or an anchor that leads nowhere in the build
- a budget the plugin is over

`--report` on `build` or `validate` adds one `=` line for the listing, for each skill and for each agent, with
every count beside its budget. An agent or CI always gets them, as `counts` on each target.

Each kind, with its cause and its fix, is in [the findings](findings.md#notes-are-not-findings).

### Matcher notes on Copilot

- **`hook-matcher-runtime`: the host ignores the entry's matcher.** The hook library applies the matcher for a
  `script` entry that sources the library, and for a `binary` entry built on the native library. A plain
  `command` entry gets the note too, but nothing applies its matcher, so it runs for every value.
- **`hook-matcher-widened`: a `SessionStart` matcher that holds `startup` also matches `new`.** Copilot reports
  a fresh session as `new`, so the build widens `startup` to `startup|new`.
- **`hook-matcher-regex`: the build cannot widen a regex matcher.** Add `new` to it yourself.

The rules for each are in [hooks](hooks.md#matchers-a-host-ignores).

## Where to run a command

**Give the plugin folder as `[path]` when it is not a workspace package.** `pnpm exec pluginfinity` run inside a
folder with no `package.json` of its own fails with `ERR_PNPM_RECURSIVE_EXEC_FIRST_FAIL`. Run from the
repository root instead, such as `pluginfinity build plugin` and `pluginfinity build --check plugin`, or in root
`package.json` scripts.

## Commands that are stubs

`pluginfinity plugin add` and `pluginfinity init` are stubs. They check their flags and then fail with
`NotImplemented`. Write `pluginfinity.config.ts` by hand from [the config](config.md), including when you
migrate an existing plugin.
