---
name: pluginfinity
description: >-
  Use when working on a pluginfinity plugin, a directory with a pluginfinity.config.ts: writing, editing or
  tidying a SKILL.md or an agent file, restructuring its skills, changing its config, servers, session env or
  monitors, running pluginfinity build or validate, or fixing a finding it reports.
---

# Authoring a pluginfinity plugin

pluginfinity builds one plugin source into each host's format. You edit the source; the build writes
`builds/claude/` and `builds/copilot/`. Never edit a file under `builds/`: the next build reverts it,
and `build --check` fails until it does.

This skill covers the source, the config, the build, and the skills and agents in it. Writing a hook, a server
launcher or a script a skill runs is the `hooks` skill.

## Which page to read

The rules below hold for every task. Read the one page for the work in front of you before you start it:

| When you are | Read |
| :-- | :-- |
| Adding, splitting, merging or reviewing a plugin's skills or agents | [Plugin structure](references/structure.md): the listing and preload budgets, skill shapes and channels, when a new skill is warranted, routers and preloads |
| Writing, reviewing or tidying a skill | [Writing a skill](references/skills.md): the description, how a skill is triggered and what each host does with each field |
| Writing or restructuring a skill's body, or a script an agent drives | [What makes a skill worth loading](references/skill-writing.md) |
| About to claim a skill works, or changing a description to fix triggering | [Proving a skill](references/skill-evals.md): trigger and output evals, and the trigger harness |
| Writing or reviewing an agent | [Writing an agent](references/agents.md): the description, tools, preloads, the system prompt and what Copilot keeps |
| Needing a frontmatter rule, a `targets` block, a host block, a token or a link in full, or a support file | [Skills and agents](references/components.md) |
| Wording a skill body, a description or an agent prompt that must change what an agent does | The `persuasion` skill: how much force a rule needs |
| Writing `pluginfinity.config.ts`, a hooks or server override, or a target key | [The config](references/config.md) |
| Setting a hook entry's fields or handler, `failClosed`, a run-time matcher or a fallback, or asking what ships | [Hooks](references/hooks.md) |
| Adding or changing an MCP or LSP server | [Servers and launchers](references/servers.md): placeholders, what ships, per-host limits and reserved variables |
| Sharing a value across a session's hooks and scripts | [Session env](references/session-env.md): declared variables, the setup script, `.env`, reading and setting a value, and what each host's shell sees |
| Testing a session env reader or writer | [Testing session env](references/session-env-testing.md) |
| Moving a plugin off `CLAUDE_ENV_FILE` or a per-session file | [Migrating to session env](references/session-env-migrating.md) |
| Adding a monitor | [Monitors](references/monitors.md): the config, the monitor library and a test recipe |
| Logging from a hook, launcher, monitor or script, or reading the logs | [Logging](references/logging.md): the two log files, the debug switch, who calls what, and `pluginfinity logs` |
| Asking what a host does with a field, tool, model, path or server | [What each host gets](references/targets.md) |
| Running a command, or needing its flags, its exit code or what its notes report | [Commands](references/commands.md): every command, the notes under each target, and where to run one |
| Reading an error or a note a command printed | [Findings](references/findings.md): every one, its cause and its fix |
| Setting up a formatter, lint-staged, a git hook or changesets around `builds/`, or `build --check` fails on a file you did not edit | [Repository hygiene](references/repository.md) |

## The source

```text
<plugin>/
  pluginfinity.config.ts      name, metadata, targets, hooks, env, servers, monitors, files
  package.json                its "version" is every manifest's version
  skills/<skill>/SKILL.md     plus references/, scripts/, assets/
  agents/<agent>.md
  hooks/                      hook scripts; the directory ships whole
  hooks/bin/                  prebuilt native hooks, one file per platform
  native/, build.zig          native hook sources and their Zig build; never shipped
  bin/                        server launchers; they ship because a server names them
  monitors/                   monitor scripts; they ship because a monitor names them (Claude Code only)
  builds/<target>/            generated and committed; never edited
```

Anything else at the root, such as `__test__/` or `scripts/`, ships only if a server names it, `env.setup`
names it or `files` lists it.

## Rules that bite

- **Names.** A skill's name is its directory name and an agent's is its file stem: 1 to 64 characters of
  `a-z`, `0-9` and single hyphens. A frontmatter `name` must match.
- **Frontmatter uses Claude Code's field names** and must be valid YAML. A plain value holding `:` or
  `#` is not what it looks like; fold it with `>-` or quote it. An unknown field fails the build.
- **One host's difference goes in that component's `targets` block**, keyed by target id (`claude`,
  `copilot`): `false` leaves the component out of that host, and an object sets fields for that host
  only. A `description` there replaces the base one for that host.
- **One host's wording goes in a host block** in the body, each marker on a line of its own:

  ```markdown
  <!-- pluginfinity:only claude -->
  The build monitor reports new diagnostics to you as they appear.
  <!-- /pluginfinity:only -->
  ```

- **A built skill `description` may hold at most 1,024 characters, and its budget is 300.** Copilot folds
  `when_to_use` and `paths` into it, so a long pair needs a shorter `targets.copilot.description`. The build
  notes each budget a plugin is over; [plugin structure](references/structure.md) says what to do about one.
- **A description is the whole trigger.** It says when to use the skill or delegate to the agent, in the user's
  terms, and never summarizes the steps. Nothing loads a skill because a file matches its `paths`.
- **Check a changed description still triggers** with this skill's harness. `--agent <name>` in place of
  `--skill` checks that the client delegates to an agent. Every run is a billed model call.
  Read [proving a skill](references/skill-evals.md) first. Then start with `--dry-run`, which prints the plan
  and runs nothing:

  ```sh
  bash "<skill base directory>/scripts/trigger-harness.sh" \
    --skill my-skill --positives train-pos.txt --negatives train-neg.txt \
    --transcript-dir /tmp/my-skill-evals --plugin-dir builds/claude --dry-run
  ```

  `bash "<skill base directory>/scripts/trigger-harness.sh" --help` prints every flag.

## Tokens and links

A tool, agent, skill or the plugin root is spelled differently on each host. In a skill or agent body,
write a token, and each build writes that host's spelling:

| Write | Claude Code | Copilot |
| :-- | :-- | :-- |
| `{{tool Read}}` | `Read` | `view` |
| `{{tool mcp__plugin_<plugin>_<server>__<tool>}}` | as written | `<server>-<tool>` |
| `{{agent <agent>}}` | `<plugin>:<agent>` | `<plugin>:<agent>` |
| `{{skill <skill>}}` | `/<plugin>:<skill>` | `/<plugin>:<skill>` |
| `{{plugin_root}}` | `${CLAUDE_PLUGIN_ROOT}` | fails the build |
| `{{skill_dir}}`, `{{skill_dir <skill>}}` | the skill's directory, which Claude Code expands (Claude Code skills docs) | `<skill base directory>`, a placeholder the model fills |

In an agent id or a skill command, `<plugin>` is the plugin's name on that host: `claude.name` or
`copilot.name`, else `name`. In an MCP tool name, `<plugin>` is the Claude Code name on both hosts.

- **Name tools in prose with `{{tool …}}`.** The Copilot model sees `view`, `bash`, `edit` and
  `create`, not `Read`, `Bash`, `Edit` and `Write`, and this plugin's MCP tools as `<server>-<tool>`. A
  tool name written plainly stays Claude's on Copilot. A token writes the bare name, so put the backticks
  around it yourself.
  There is no wildcard token: prose about "all of this plugin's MCP tools" must name each tool, each as
  `{{tool …}}`.
  A tool that one host cannot name takes a fallback instead of failing the build:
  `{{tool TodoWrite | your task list}}` writes the text after `|` on a host with no run-time name for it.
  Only a tool token takes one; see [skills and agents](references/components.md#tokens).
- **Name agents with `{{agent …}}`.** Copilot namespaces agent ids, so a bare `okf-docs` is no agent
  there. On the command line it is `copilot --agent <plugin>:<agent>`.
- **Name a skill's own directory with `{{skill_dir}}`** in a command the model runs, such as
  `bash "{{skill_dir}}/scripts/check.sh"`. Copilot expands nothing in a body, so there it writes the
  placeholder `<skill base directory>`, which the model fills from the "Base directory for this skill" line
  both hosts put above the body. `{{skill_dir <skill>}}` names a sibling skill. In an agent body only the
  named form works, and only on Claude Code. For a file the model should read, use a link instead. See
  [skill directories](references/components.md#skill-directories).
- **Link to another skill's file or to an agent** with an inline link,
  `[text](pluginfinity://skill/<skill>/<path>)` or `[text](pluginfinity://agent/<agent>)`. Claude Code
  gets a link under `${CLAUDE_PLUGIN_ROOT}`, Copilot gets prose such as "text (the `<skill>` skill's
  `<path>`)".
- **A token or link that cannot be spelled fails the build**, with its file, line and host. Put a passage
  only one host can spell in a host block: a token in another host's block is never read.
- **`\{{` keeps a token literal.** Tokens are replaced in code too. A `{{` that does not start
  `tool`, `agent`, `skill`, `skill_dir` or `plugin_root`, such as GitHub Actions' `${{ github.sha }}`, is
  plain text.

The full rules are in [skills and agents](references/components.md#tokens-and-links).

## Hooks, servers, session env and monitors

Each is declared once in `pluginfinity.config.ts`, in Claude Code's names and shapes. Read its page in the table
above before you write one. Which event to use, and how to write the hook, the launcher or a skill's script, is
the `hooks` skill. These rules hold before you open a page:

- **Never write a hooks file.** The build writes `hooks/hooks.json` for each host, and a source file there fails
  the build.
- **A hook fails open** unless its entry sets `failClosed: true`. Set it only on a guard that must not let a call
  through when it breaks.
- **An event that Copilot lacks fails the Copilot build** unless every entry for it sets `fallback: "omit"`.
- **`http`, `mcpTool`, `prompt` and `agent` handlers run on Claude Code only.** On Copilot each fails the build
  unless its entry sets `fallback: "omit"`.
- **Rebuild a `binary` hook's files before every `pluginfinity build`.** pluginfinity does not compile them.
- **`${PLUGIN_ROOT}` is the one placeholder in a server.** A host's own spelling, such as
  `$CLAUDE_PLUGIN_ROOT`, fails the build.
- **Session env reaches the model's own shell on Claude Code only.** On Copilot, have the model run a script
  that sources `env.sh`.
- **Keep every `SessionStart` timeout at 5 seconds or more** when the config declares `env`.
- **A monitor runs on Claude Code only.** The Copilot build drops it with a `monitor-omitted` note.

## Per-host files and skills

`files` on a target ships a path to that host only: `copilot: { files: ["copilot-only/"] }`. A skill or agent
for one host takes `targets: { <other host>: false }` in its frontmatter; see the recipe in
[skills and agents](references/components.md#recipe-a-skill-for-one-host).

## Commands

| Command | What it does |
| :-- | :-- |
| `pluginfinity build` | Writes `builds/<target>/`, touching only files that differ |
| `pluginfinity build --check` | Writes nothing. Fails when `builds/` differs from a fresh build |
| `pluginfinity validate` | Requires current builds, then runs each host's own check |
| `pluginfinity doctor` | Reports the runtime, the host CLIs and the config |
| `pluginfinity lint` | Checks the prose of skills and agents against the sentence rules |
| `pluginfinity logs` | Shows the plugin's `error.log`, or its `debug.log` with `--debug` |

- **Run `build` after every source change**, and commit `builds/` with it.
- **`--target <id>` limits a command to one host.**
- **A finding exits 1** with a message and a hint. [The findings](references/findings.md) says what each means.
- **Read the notes under each target.** `build`, `build --check` and `validate` list them under each target's
  `✓` line, one line per file: `· agents/x.md: dropped color; tool-dropped ToolSearch`. A note never fails a
  command. A name you meant to keep, such as an MCP tool, shows up there first.
- **Let nothing rewrite `builds/` after a build.** A formatter, a git hook that changes a script's mode or a
  version bump makes `build --check` fail. See [repository hygiene](references/repository.md).

The flags, what each note reports and where to run a command are in [commands](references/commands.md).
