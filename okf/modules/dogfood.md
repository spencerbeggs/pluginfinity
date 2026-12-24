---
type: Module
title: dogfood plugin fixture
description: plugins/dogfood, an end-to-end fixture that builds a plugin with the real CLI to exercise features the companion plugin does not use; never released.
x-okfit-kind: harness
resource: ../../plugins/dogfood
status: draft
tags:
  - testing
sources:
  - id: package-manifest
    resource: ../../plugins/dogfood/package.json
    title: dogfood package manifest
  - id: changeset-config
    resource: ../../.changeset/config.json
    title: Changesets config that ignores the fixture
  - id: config
    resource: ../../plugins/dogfood/pluginfinity.config.ts
    title: The fixture's pluginfinity config
  - id: hooks-suite
    resource: ../../plugins/dogfood/__test__/hooks.bats
    title: The bats suite for the fixture's hook scripts
  - id: hook-eval
    resource: ../../plugins/dogfood/skills/hook-eval/SKILL.md
    title: The hook-eval skill
  - id: eval-subagent
    resource: ../../plugins/dogfood/agents/eval-subagent.md
    title: The neutral eval-subagent agent
  - id: post-edit
    resource: ../../plugins/dogfood/hooks/post-edit.sh
    title: The post-edit hook script
  - id: root-manifest
    resource: ../../package.json
    title: The root manifest, with the claude:debug and copilot:debug scripts and the bats scripts
  - id: e2e
    resource: ../../packages/pluginfinity/__test__/e2e/dogfood.e2e.test.ts
    title: The doctor smoke test that runs inside the fixture
generated:
  by: okfit/claude-code
  at: 2026-12-24T16:40:36Z
x-okfit-integrity:
  generated:
    body: 4b277d3a67c358da
---

# dogfood plugin fixture

## What it is

`plugins/dogfood/` is a plugin that exists only to be built by the CLI. The CLI will gain features that the [companion plugin](pluginfinity-plugin.md) has no use for, and dogfood is where those features are exercised end to end, through the real `pluginfinity` bin against a real plugin source.

## Shape

- `package.json` is the private package `@pluginfinity/dogfood-plugin`, ignored by changesets, depending on the CLI as `"pluginfinity": "workspace:*"`.[^package-manifest]
- It is listed under `ignore` in `.changeset/config.json`, so it is never versioned or released.[^changeset-config]
- It is not distributed through any marketplace. It is unrelated to the `plugins/dogfood/` sandbox in the bot repository.

- `pluginfinity.config.ts` is a real config: `name: "pluginfinity-dogfood"` with both `claude` and `copilot` enabled, its hooks declared (the Bash `PreToolUse` guard sets `failClosed`), two monitors and a shipped `share/` directory, an `env` block (prefix `PFDOG`, three variables, the `scripts/env-setup.sh` setup script), a working LSP stub (`bin/dogfood-lsp.sh`, shipped through `files`), a Claude-only `userConfig` setting `api` with a remote server at `${user_config.api}` (example.com addresses, checked by `__test__/servers.bats`) and a Copilot-only `files` entry (`copilot-only/`), imported through `defineConfig` from the workspace carrier.[^config]

## Hooks

Eight scripts under `hooks/` exercise every feature of the [hook library](../decisions/hook-library-is-build-injected.md) on both targets, each firing on a marker string: SessionStart and SubagentStart add context, UserPromptSubmit shows a system message, PreToolUse denies a command holding the deny marker, a second PreToolUse hook on `Read` crashes on purpose to prove the library fails open, PostToolUse adds context, a PostToolUse hook on `Edit|Write` reads the edited path and adds context naming it, and Stop blocks once while a marker file exists. Each script assigns its input to a variable first, so a failed read aborts and fails open.[^config]

`__test__/hooks.bats` runs the built scripts from `builds/<target>/` through the carrier's [bats helper](pluginfinity.md), with JSON fixtures under `__test__/fixtures/`, including a Copilot-shaped Read for the crash test.[^hooks-suite] The post-edit hook (`hooks/post-edit.sh`) reads `tool_input.file_path`, which the library aliases to Copilot's `path`, so its test covers both input shapes on both targets; it is also the source of the post-edit recipe in the [companion plugin](pluginfinity-plugin.md).[^post-edit] `pnpm test:bats` runs it with the engine's library suite, and a build has to be current first.

## Module hook

`hooks/pre-tool-use/guard.ts` is a [module hook](hooks.md) on `PreToolUse` for `Bash` (timeout 10): it denies a command that redirects or `tee`s into `share/`, which it reads with `@effected/shell` at every depth of substitution and inside the script a shell is given (`bash -c`, `eval`, a here-string), and denies one whose target or script it cannot read. It also denies a command it cannot name that is given a path in `share/`, and stops its walk after 5 seconds. The build bundles it into `hooks/pre-tool-use/guard.mjs`, and ships no TypeScript. `__test__/guard.test.ts` runs it in-process through `@pluginfinity/hooks/testing`, and a `hooks.bats` test runs the built bundle through its own dispatch line. The plugin takes `@pluginfinity/hooks`, `effect`, `@effect/platform-node` and `@effected/shell` as devDependencies for it.

`bench/` holds a benchmark, `pnpm bench`, that bundles the guard, the same guard with no library (`bench/raw.ts`) and with only the substring test (`bench/minimal.ts`), and probes of what the runtime is made of, and reports each one's size and start-up ([measurement](../measurements/module-hook-weight-2026-12-01.md)). It ships nothing: `bench/` is neither under `hooks/` nor in `files`, and `rolldown` is a devDependency for it.

## Monitors and logging

Two monitors under `monitors/` exercise the [monitor library](../decisions/monitors-are-a-component.md): `heartbeat` notifies once per session, and `skill-watch` starts with `when: on-skill-invoke:hook-eval`, which the build writes as `on-skill-invoke:pluginfinity-dogfood:hook-eval`, and notifies once. `__test__/monitors.bats` runs them through the bats helper's `run_monitor`, and `hooks.bats` covers `failClosed`, run-time matchers and the Copilot tool names through `run_hook`, and `servers.bats` stubs `pnpm`, `yarn`, `bun`, `bunx` and `npx` on a controlled `PATH` so a launcher test can never start a real server. The scripts log through the [shared log library](../decisions/one-logging-standard.md). A [live run](../measurements/claude-monitor-environment.md) measured a Claude monitor's working directory and environment, and showed `skill-watch` starts only under the qualified skill name, on a slash command or a model dispatch; a downstream measurement of the monitor environment agrees.

## Session env

The `env` block declares `PFDOG_COLOR` and `PFDOG_SHAPE` (both set by the setup script, which prints `green` and `square`) and `PFDOG_LEVEL` (only its config default), and exercises [session env](../decisions/session-env-is-declared-and-resolved-once.md) on both hosts. A reader hook, `hooks/env-reader.sh` on `PostToolUse` for `Grep` (timeout 5), prints the values the library applied, and the `env-probe` skill runs `scripts/print-env.sh` from its own directory through `{{skill_dir}}`; that script sources the plugin's `env.sh` with the documented one-liner. `scripts/print-env.sh`, shipped through `files`, does the same from outside `skills/`, for the helper's `run_script --session-env` on a non-skill script. `__test__/env.bats` seeds values with the helper's `--session-env` for both targets. The round-3 host probes were removed after they ran, and their results are in [the measurement](../measurements/host-runtime-probes-2026-10-07.md).

## Live evaluation

`skills/hook-eval/SKILL.md` is a skill an agent runs inside a debug session to perform the live checklist on that host and write a report to `.pluginfinity/hook-eval/`. It uses host blocks for the checks only one host can do.[^hook-eval] Two root scripts start such a session: `pnpm claude:debug` and `pnpm copilot:debug` load both this plugin's build and the companion plugin's build, and set `PLUGINFINITY_DEBUG=1`, while plain `pnpm claude` and `pnpm copilot` load only the companion. Both runs are recorded in [a measurement](../measurements/hook-library-live-2026-10-03.md).[^root-manifest]

Where a step needs a subagent, hook-eval delegates to `eval-subagent`, a neutral agent (`tools: Read, Bash`, `model: inherit`, no skills preloaded or listed) whose only context is what the hooks inject, so a quoted prompt or context shows hook output and nothing else. It is for hook-eval runs only, and a build test checks it builds to both hosts without skills.[^eval-subagent]

hook-eval's Step A checks the companion plugin, which the debug scripts now load: A1 that the `plugin-engineer` agent is listed, A2 that its three skills (`pluginfinity`, `hooks`, `persuasion`) are listed, A3 loading by description (that `hooks` is available, is not injected automatically, and whether it was invoked), and A4 that `plugin-engineer` is delegated to and names its skills.

## Status

It exercises hooks through the library, with a bats suite and the live evaluation skill, and has one other agent, `eval-subagent`, and one other skill, `env-probe`. A second end-to-end test exercises it too: the carrier's dogfood smoke test runs the built `pluginfinity doctor --agent` inside it and requires its config check to pass.[^e2e] It grows during phase 2 of [the roadmap](../roadmaps/pluginfinity-first-release.md), alongside the builder, one exercised feature at a time.

[^package-manifest]: `../../plugins/dogfood/package.json`
[^changeset-config]: `../../.changeset/config.json`
[^config]: `../../plugins/dogfood/pluginfinity.config.ts`
[^hooks-suite]: `../../plugins/dogfood/__test__/hooks.bats`
[^hook-eval]: `../../plugins/dogfood/skills/hook-eval/SKILL.md`
[^eval-subagent]: `../../plugins/dogfood/agents/eval-subagent.md`
[^post-edit]: `../../plugins/dogfood/hooks/post-edit.sh`
[^root-manifest]: `../../package.json`
[^e2e]: `../../packages/pluginfinity/__test__/e2e/dogfood.e2e.test.ts`
