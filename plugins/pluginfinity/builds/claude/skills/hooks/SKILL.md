---
name: hooks
description: >-
  Use when writing, testing or debugging a hook or a script in a pluginfinity plugin: choosing a hook event,
  a bash hook and its bats test, a TypeScript module hook, a native Zig hook behind a binary entry, a server
  launcher, or a skill's scripts.
---

# Hooks and scripts

A hook receives one event as JSON and may send one answer. What it receives and what the host does with the answer depend on the event and the host, not on how the hook is written. This page holds that contract, which is the same for every way of writing a hook, and routes to the page for each. The hook libraries send an answer only where the host honours it and do nothing elsewhere, so a hook written for the richer host stays safe on the other.

## Which page to read

Choose the event from the tables below first. Then read the one page for the work in front of you, before you write anything:

| When you are | Read |
| :-- | :-- |
| Writing or changing a bash hook: a `script` entry, or any `hooks/*.sh` | [Bash hooks and scripts](references/bash.md): the bats-first loop and the rules the hook library depends on |
| Checking what a bash library function does exactly, or what happens when a script fails | [The bash hook library](references/bash-library.md) |
| Writing a bats test for a hook, or a fixture | [Testing hooks with bats](references/bash-testing.md) |
| Looking for a whole bash hook to copy: a guard, startup context, a post-edit reaction, a stop gate, subagent context, or a capability one host lacks | [Bash recipes](references/bash-recipes.md) |
| Writing a server launcher (`bin/start-*.sh`), a script a skill runs, or any script that calls `gh`, `git`, `aws` or another CLI or keeps files between runs, and testing one | [Scripts outside hooks](references/scripts.md) |
| Writing a hook in TypeScript: a `module` entry, `@pluginfinity/hooks`, or a hook that needs a library such as a shell parser | [Writing a module hook](references/module.md): setup, the handler, testing and what the build checks |
| Writing a hook as a compiled program: a `binary` entry, `native/*.zig`, `build.zig` or `hooks/bin/` | [Writing a native hook](references/native.md): setup, the loop and the rules. Experimental |
| About to write any Zig | [Zig 0.17](references/zig.md), which differs from older Zig |
| Checking a call on the native hook, or what each host sends it | [The native API](references/native-api.md) |
| Looking for a whole native hook to copy | [Native recipes](references/native-recipes.md) |
| Running a CLI, keeping state or finding the plugin's directory from a native hook | [Outside the event](references/native-system.md) |
| Needing one event's input fields or the traps measured on it | [Per-event input and gotchas](references/events.md) |
| Needing the exact JSON of one event or one tool's input | One file under `references/schemas/`, as described below |
| Writing the text a hook gives the model: context, a deny or block reason, a reminder | The `persuasion` skill: how much force to use, tags and templates |
| Writing or changing a hook on a tool event, or asking how often a hook's process starts | [Prefiltering with `if`](${CLAUDE_PLUGIN_ROOT}/skills/pluginfinity/references/hooks.md#prefiltering-with-if), in the `pluginfinity` skill: choose the entry's `if` when you choose its matcher |
| Setting an entry's fields: `matcher`, `timeout`, `fallback`, `failClosed`, or a handler other than `script` and `binary` | [Hook entries in the config](${CLAUDE_PLUGIN_ROOT}/skills/pluginfinity/references/hooks.md), in the `pluginfinity` skill |

## Bash, module or native

- **Write a bash hook by default.** Choose it when the logic is a few lines, when it mostly runs other commands, or when nobody working on the plugin will install Zig. It needs no build step of its own.
- **Write a native hook when** one of these holds:
  - The hook runs often enough for its start-up time to show. Bash and `jq` take tens of milliseconds, and a native hook takes about 2.
  - The logic is awkward in bash.
  - The hook should be unit-tested without bats.
  - The user's machine may lack `jq`.
- **Write a module hook when** the logic needs a real library or complex file handling: parsing a shell command, walking a tree, reading a lockfile. It is TypeScript on Effect, bundled into one file, and runs on `node` in about 45 ms.
- **A plugin can hold any mix.** The entry, its `matcher`, `timeout`, `fallback` and `failClosed`, and the answers work the same way.

## Answers

A hook answers with one of these. The tables below name them by the first column.

| Answer | Bash | Module | Native | What it does |
| :-- | :-- | :-- | :-- | :-- |
| context | `hook_context "<text>"` | `Hook.context(text)` | `h.context(text)` | Adds text to the model's context |
| deny | `hook_deny "<reason>"` | `Hook.deny(reason)` | `h.deny(reason)` | Refuses the action; the model sees the reason |
| allow | `hook_allow [reason] [json]` | `Hook.allow(reason, { updatedInput })` | `h.allow(reason)`, `h.allowWith(reason, json)` | Approves the action, or rewrites its input |
| ask | `hook_ask "<reason>"` | `Hook.ask(reason)` | `h.ask(reason)` | Hands the decision to the user |
| block | `hook_block "<reason>"` | `Hook.block(reason)` | `h.block(reason)` | Stops the step and gives the model the reason |
| system message | `hook_system_message "<text>"` | `Hook.systemMessage(text)` | `h.systemMessage(text)` | Shows the user a line; the model does not see it. Claude Code only |
| nothing | `hook_noop` | `Hook.noop()` | `h.noop()` | Lets the action proceed. Works everywhere |
| raw | `hook_raw <host> '<json>'` | `Hook.raw(host, json)` | `h.raw(host, json)` | Sends JSON as is, on the named host only. Works everywhere |

Ask at run time whether the host honours one on the current event: `hook_supports <answer> [Event]` in bash, `ctx.supports("<Answer>")` in a module hook, `h.can(.<answer>)` in a native hook. A module hook cannot return an answer its event never takes on either host: that is a type error.

## What each event can do

Each cell lists the answers the host honours for the event. A `—` means it honours none.

| Event | Claude | Copilot | Typical use |
| :-- | :-- | :-- | :-- |
| SessionStart | context, system message | context | Tell the agent about the project |
| SessionEnd | — | — | Clean up or log; the response is ignored |
| UserPromptSubmit | context, block, system message | — | Add context to or reject a prompt |
| PreToolUse | deny, allow, ask, context, system message | deny, allow, ask | Guard or rewrite a tool call |
| PostToolUse | context, block, system message | context | React to a finished tool call |
| PostToolUseFailure | context, system message | — | Add context after a failed call (Claude only) |
| Stop | context, block, system message | block | Keep the agent working until a condition clears |
| SubagentStart | context, system message | context | Give a subagent context |
| SubagentStop | context, block, system message | block | Gate a subagent's result |
| PreCompact | block | — | Stop a compaction |
| Notification | — | context | Log or react to a notification |
| PermissionRequest | system message | — | Decide a permission prompt with a raw answer |
| PreSkillShellCommand | deny, block, system message | — | Refuse a shell command a skill injects while it loads (Claude Code 2.1.332 or later) |
| PreModelSwitch | deny, allow, ask, block, system message | — | Refuse or confirm a model switch |
| TaskCompleted, TeammateIdle | block, system message | — | Keep a task open or a teammate working |
| Elicitation, ElicitationResult | block | — | Decline an MCP server's request for input |

Where deny, allow and ask work:

- On `PreToolUse`, all three answer on both hosts.
- On `PreModelSwitch`, all three answer on Claude Code only.
- On `PreSkillShellCommand`, only deny answers, and on Claude Code only. An allow changes nothing there. An ask is read as a deny there.

Sources: the cells mirror `hook_supports` in the bash library, which the native and module libraries are tested to agree with, and which follows the Claude Code hooks docs and the GitHub Copilot hooks reference. `PostToolUseFailure` blocking is not offered on Claude Code, because the docs describe its decision output as `additionalContext` only (Claude Code hooks docs). Copilot drops command output from `userPromptSubmitted` (GitHub Copilot hooks reference), and `Notification` is context only on Copilot, where it can start more agent work if the session is idle. Claude Code discards a `systemMessage` on `Setup`, `InstructionsLoaded`, `MessageDisplay`, `Notification`, `StopFailure`, `ConfigChange`, `WorktreeCreate`, `WorktreeRemove`, `PreCompact`, `PostCompact`, `SessionEnd`, `Elicitation` and `ElicitationResult`, hands `DirectoryAdded`'s to Claude instead of the user, and takes no context on `Notification` or `PreCompact` (Claude Code hooks docs, read 2026-11-25).

`PermissionRequest` answers with a `decision` object that deny and allow do not build. Send it as a raw answer for `claude`, and give Copilot its own shape with a raw answer for `copilot`.

## The exact shape of an event

Claude Code documents its hook events as prose. This skill ships each one as a JSON Schema instead, generated from the schemas pluginfinity checks its own hook library against. Read only the file for the event you are writing a hook for; do not load the directory.

| File under `references/schemas/` | What it describes |
| :-- | :-- |
| `<Event>.input.schema.json` | The JSON the hook receives on stdin: the common fields and the event's own, each with when it is present |
| `<Event>.output.schema.json` | The JSON the hook may print: the fields Claude Code reads on that event. A field it discards there is absent, and named in the schema's description |
| `tool-input.<Tool>.schema.json` | The `tool_input` of a built-in tool (`Bash`, `PowerShell`, `Write`, `Edit`, `Read`, `Glob`, `Grep`, `WebFetch`, `WebSearch`, `Agent`, `AskUserQuestion`, `ExitPlanMode`) |

`<Event>` is the Claude Code name, such as `PreToolUse` or `SessionStart`, so the path is `references/schemas/PreToolUse.input.schema.json`.

- The schemas describe Claude Code only. Copilot sends camelCase keys and its own `tool_input` names; every library reads either by Claude Code's names (`hook_input` in bash, the handler's `event` in a module hook, `h.input` in a native hook), as the notes below say.
- Each schema's `description` says what the event is for, what its matcher filters on, and what exit code 2 does. A field's description gives the minimum Claude Code version where the docs state one.
- Inputs allow unknown properties, because Claude Code adds fields between releases.
- An output field with no answer of its own, such as `updatedToolOutput`, `sessionTitle` or `watchPaths`, is sent as a raw answer for `claude`.
- The schemas were written from the Claude Code hooks reference as read on 2026-11-25. Where that page is unclear a description says so: `PostToolUseFailure`'s `decision`, and where `watchPaths` sits on `CwdChanged` and `FileChanged`.

## Claude-only events

Of Claude Code's events, Copilot runs twelve: SessionStart, SessionEnd, UserPromptSubmit, PreToolUse, PostToolUse, PostToolUseFailure, Stop, SubagentStart, SubagentStop, PreCompact, Notification and PermissionRequest. A hook on any other Claude Code event fails the Copilot build. Examples are Setup, UserPromptExpansion, PermissionDenied and PostToolBatch. To build it, set `fallback: "omit"` on every entry for that event. The build then leaves the event out of Copilot and lists a `hook-omitted` note under the Copilot line. The config side is in [hooks](${CLAUDE_PLUGIN_ROOT}/skills/pluginfinity/references/hooks.md#events-a-host-lacks).

```ts
hooks: {
  PostToolBatch: [{ script: "hooks/after-batch.sh", fallback: "omit" }],
  PreToolUse: [{ matcher: "Bash", script: "hooks/guard.sh" }],
},
```

The omitted event is simply absent on Copilot, so keep anything the plugin depends on in an event both hosts run.

## Host differences that change how you write a hook

- A `failClosed` entry is also written with Claude Code's `onFailure: "block"`, so a hook that cannot start or times out stops the action there. Copilot has no such field; on Copilot a non-zero exit denies on `preToolUse` only.
- A plugin's `SessionEnd` hooks share a 1.5 second budget on Claude Code, and a plugin entry's `timeout` does not raise it. Keep a `SessionEnd` hook short (Claude Code hooks docs, read 2026-11-25).
- Context on `Stop` or `SubagentStop` keeps Claude working on the text, like a block that is not shown as an error, and counts toward the same cap of eight continuations in a row (Claude Code hooks docs, read 2026-11-25).
- Context and system-message text over 10,000 characters is saved to a file on Claude Code, and Claude gets the path and the first 2,000 characters. Keep what Claude must see under the cap.
- On Claude Code a `Bash` matcher on `PreToolUse` or `PermissionRequest` also runs for commands started with the Monitor tool, where an allow or a rewritten input has no effect (Claude Code 2.1.314 or later).
- A `PreSkillShellCommand` entry makes Claude Code older than 2.1.332 warn about an unknown hook event when it loads the plugin.

- Copilot keeps its own key names inside `tool_input`: Read sends `path`, Write sends `path` and `file_text`, Edit sends `path`, `old_str` and `new_str`. Reading one key by its Claude Code name works in both libraries (`hook_input tool_input.<claude key>`, `h.input("tool_input.<claude key>")`). The whole `tool_input` object, and the rewritten input you send with an allow, use Copilot's names there. Copilot CLI 1.0.91, 2026-10-03.
- Copilot ignores a `matcher` on `SessionStart`, `SessionEnd` and `SubagentStop`. The build passes it as `PLUGINFINITY_MATCHER` and notes it as `hook-matcher-runtime`, and the hook libraries apply it against `source`, `reason` and `agent_type`: for a `script` entry that sources `hook.sh`, a `module` entry, and a `binary` entry built on the native library. A plain `command` entry runs for every source on Copilot (GitHub Copilot hooks reference).
- Copilot reports a fresh session's SessionStart `source` as `new`, where Claude Code says `startup`. The build widens a matcher list holding `startup` to `startup|new` on Copilot and notes `hook-matcher-widened`; a regex that matches `startup` but not `new` is left as written with a `hook-matcher-regex` note. Copilot CLI 1.0.92, 2026-10-07.
- Values a SessionStart hook puts in `CLAUDE_ENV_FILE` reach Claude Code's Bash tool and no later hook (Claude Code 2.1.292, 2026-10-07), and Copilot has no such channel. Share session values through the config's `env` instead: every hook on either library reads them (plain variables in bash, `ctx.env` in a module hook, `h.env` in a native hook), and `hook_supports env-shell` in bash says whether the model's shell does. See [session env](${CLAUDE_PLUGIN_ROOT}/skills/pluginfinity/references/session-env.md).
- Copilot sends no `hook_event_name` on a camelCase entry. The build sets `PLUGINFINITY_EVENT` on every Copilot entry, so `hook_event` in bash, `ctx.event` in a module hook and `h.event` in a native hook are right there. Copilot CLI 1.0.91, 2026-10-03.
- Copilot delivers `SubagentStart` context by putting it at the top of the subagent's first prompt. Copilot CLI 1.0.91, 2026-10-03.
- Copilot fires UserPromptSubmit for a subagent's prompt, under the subagent's own session id, and does not fire it for a reply submitted through a form or question tool. Copilot CLI 1.0.91, 2026-10-03.
- Claude Code shows a UserPromptSubmit `systemMessage` to the user and does not add it to model context. Claude Code 2.1.288.
- On Copilot, any non-zero exit from a `preToolUse` hook denies the call, where Claude Code lets the call proceed (GitHub Copilot hooks reference). Both libraries turn a crash into a clean exit and a fail-open response, so a hook never exits non-zero. Set `failClosed: true` on the entry for a guard that must deny when it fails.
- Copilot SessionStart context was seen in one live run and not in the next, so do not make a hook depend on it alone. Copilot CLI 1.0.91, 2026-10-03.
- Claude Code subagent hooks reuse the parent `session_id`. Key per-agent state on `agent_id` (Claude Code hooks docs).
