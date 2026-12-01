---
type: Module
title: pluginfinity companion plugin
description: plugins/pluginfinity, the agent plugin that teaches how to author plugins for pluginfinity; built by pluginfinity and the successor to plugin-bot.
x-okfit-kind: plugin
resource: ../../plugins/pluginfinity
status: draft
tags:
  - portability
  - dx
sources:
  - id: skill
    resource: ../../plugins/pluginfinity/skills/pluginfinity/SKILL.md
    title: The pluginfinity skill
  - id: hooks-reference
    resource: ../../plugins/pluginfinity/skills/pluginfinity/references/hooks.md
    title: The hooks reference
  - id: hooks-skill
    resource: ../../plugins/pluginfinity/skills/hooks/SKILL.md
    title: The hooks skill
  - id: structure
    resource: ../../plugins/pluginfinity/skills/pluginfinity/references/structure.md
    title: The plugin structure reference
  - id: persuasion
    resource: ../../plugins/pluginfinity/skills/persuasion/SKILL.md
    title: The persuasion skill
  - id: package-manifest
    resource: ../../plugins/pluginfinity/package.json
    title: Companion plugin tracking package
  - id: plugin-engineer
    resource: ../../plugins/pluginfinity/agents/plugin-engineer.md
    title: The plugin-engineer agent
  - id: recipes-test
    resource: ../../packages/pluginfinity/__test__/recipes.test.ts
    title: The recipe drift test
  - id: plugin-reviewer-test
    resource: ../../packages/pluginfinity/__test__/plugin-reviewer.test.ts
    title: The plugin-reviewer build test
  - id: plugin-engineer-test
    resource: ../../packages/pluginfinity/__test__/plugin-engineer.test.ts
    title: The plugin-engineer build test
generated:
  by: okfit/claude-code
  at: 2026-12-01T04:57:03Z
x-okfit-integrity:
  generated:
    body: 53097999687ff09a
---

# pluginfinity companion plugin

## What it is

`plugins/pluginfinity/` is the agent plugin that ships alongside the CLI. It will hold the knowledge of how to author agent plugins (manifests, skills, agents, hooks, MCP wiring) and how to structure a plugin source for pluginfinity. It is the successor to plugin-bot and covers much of what plugin-bot does, but it is a new plugin: plugin-bot stays in the bot repository ([decision](../decisions/pluginfinity-is-a-cli-application.md)).

## Shape

- `package.json` is a private tracking package, `@pluginfinity/ai-plugins`, that is never published to npm. A changeset against it bumps its version, which the build copies into each generated manifest, and CI cuts a GitHub-only release that the marketplaces track; `.changeset/config.json` lists both built manifests as its version files.[^package-manifest]
- It depends on the CLI as `"pluginfinity": "workspace:*"` in `devDependencies`, and its `build` and `validate` scripts call the bin shim directly, as `pluginfinity build` and `pluginfinity validate`.[^package-manifest] The [carrier's](pluginfinity.md) bin points at its source file, so pnpm creates the shim on every install, `--ignore-scripts` included, and it runs from source with no package built.
- Once there is a source to build, it follows the target layout in [the roadmap](../roadmaps/pluginfinity-first-release.md): host-neutral source at the root, `pluginfinity.config.ts`, and generated, committed output under `builds/<id>/`.

## Status

The `pluginfinity` skill, one of three, teaches an agent to author and build a plugin with pluginfinity: the source layout and config, skill and agent frontmatter, `targets` blocks and host blocks, hooks, what each host gets, and every finding with its fix, split into references the skill loads on demand.[^skill] It is built with pluginfinity into `builds/claude/` and `builds/copilot/`, which are committed and skipped by Biome and markdownlint. plugin-bot's authoring skills have been rewritten for one source; its host-reference skills are left for a later release.

The hooks material is split by who needs it: the `pluginfinity` skill's `references/hooks.md` holds the config (entries, handlers, how each kind runs, the failure policy, run-time matchers, what ships), the `hooks` skill's `references/bash-library.md` and `references/bash-testing.md` hold the bash library and the bats helper, and its `references/native-api.md` holds the native library. Before the split one page held the first three. The same skill's references also hold `servers.md`, `logging.md` (the one place the logging standard is described; the other pages link to it) and session env in three pages: the contract, testing and debugging, and migrating. Together they cover more than declaring hooks: the [hook library](../decisions/hook-library-is-build-injected.md) a script sources and how to read an event and respond on both hosts, with the `tool_input` key aliases and the response table. It also covers what happens when a hook fails, testing hooks with the bats helper, what ships, and which events each host has. It tells authors to assign `hook_input` to a variable first, and to turn on `PLUGINFINITY_DEBUG=1` to see each hook's raw input and its outcome in `debug.log`.[^hooks-reference] The same references now cover `failClosed`, the one [logging standard](../decisions/one-logging-standard.md), the `hook_allow` order (`[reason] [updated-input-json]`), `hook_relay` and `hook_envelope`, [monitors](../decisions/monitors-are-a-component.md) with a recipe and the `run_script` and `run_monitor` bats helpers, the `{{tool <name> | <fallback>}}` form, and a per-skill `targets` recipe for host-specific skills. `migrating-hooks` keeps the reason a plugin-bot `emit_allow` carried. `references/monitors.md` is the monitor reference.

## The plugin-engineer agent and its skills

`agents/plugin-engineer.md` is an agent that writes, tests and migrates hooks and plugin scripts in a pluginfinity plugin, and converts plugin-bot-era plugins to the hook library. It is declared with `model: inherit`, so it runs on whatever model the session uses. Its loop is bats-first: a fixture, a failing `run_hook` test for both targets, the script, the config entry, a build, then bats green on both targets and a clean `build --check`. It never edits `builds/` and never vendors the library or writes `hooks.json`.[^plugin-engineer]

It also owns a plugin's structure: which skills and agents it has, their listing and preload budgets, and merging small skills into routers, working from the `pluginfinity` skill's `references/structure.md`.

It preloads two skills through its `skills:` list, the `pluginfinity` and `hooks` routers, about 4,400 words between them, and loads `persuasion` when it writes text aimed at an agent. Both hosts preload them: the Copilot target keeps the `skills` field, which Copilot CLI was [measured](../measurements/copilot-skill-budget.md) to load at an agent's start. The build test requires the two preloads, no read-first block and no former skill name, in both builds.[^plugin-engineer-test]

The `pluginfinity` skill's `references/session-env.md` teaches [session env](../decisions/session-env-is-declared-and-resolved-once.md): the `env` block, the precedence chain, readers, `hook_env_set`, the setup contract, testing and a migration recipe. Its other references cover `{{skill_dir}}`, the SessionStart matcher widening, `pluginfinity logs` and the new build notes, and the agent applies them when a plugin needs per-session values.

## The plugin-reviewer agent

`agents/plugin-reviewer.md` reviews a plugin's skills and agents and changes nothing: it has no tool that writes a file. It checks that the builds are current with `build --check`, reads the budget notes, runs `pluginfinity lint`, reads each skill and agent for what the commands cannot see, and reports a verdict, the budgets, the structure, the prose and the descriptions that need a trigger check. It preloads `pluginfinity` and `persuasion`. A build test requires the two preloads, no writing tool and the three instructions in both builds.[^plugin-reviewer-test]

## Three skills, restructured from seven

The plugin had seven skills until 2026-11-29: `pluginfinity`, `skill-authoring`, `agent-authoring`, `bash-hooks`, `hook-events`, `native-hooks` and `persuasion`. Every description was over the [300-character budget](../decisions/plugin-budgets.md), the Copilot listing totalled 3,200 characters and the agent preloaded about 7,850 words. The plugin-engineer agent, working from the structure reference, merged them into routers; the owner then kept `persuasion` as a skill of its own, because wording applies wherever text is written for an agent and is expected to grow.[^structure] No budget note remains on either target.

- `pluginfinity` is the router for the source, the config, the build, skills and agents. The former `skill-authoring` and `agent-authoring` bodies are its `references/skills.md` and `references/agents.md`, with `skill-writing.md` (content quality and scripts an agent can drive) and `skill-evals.md` (trigger and output evals). `scripts/trigger-harness.sh` runs a query set through `claude -p` and prints each query's trigger rate. `references/commands.md` holds each command's flags and notes and `references/repository.md` the repository hygiene that used to sit in the body, which is now about 2,000 words. `references/structure.md` holds the budgets, the shapes and channels of a skill, when a new skill is warranted, and how to merge skills into a router.[^skill]
- `hooks` is the router for hooks and plugin scripts. Its body is the contract the bash and native libraries share: the answers a hook can send with each library's spelling, and what each host honours on each event. `references/bash.md` and `references/native.md` are the former `bash-hooks` and `native-hooks` bodies, each with its library, recipes and system pages (`bash-library.md`, `bash-recipes.md`, `bash-testing.md`, `scripts.md`, `native-api.md`, `native-recipes.md`, `native-system.md`, `zig.md`), beside `events.md` and the JSON Schema of every event's input and output under `references/schemas/`. The native pages are experimental. A test holds the native recipes equal to `zig/examples/recipes`.[^hooks-skill][^recipes-test]
- `persuasion` covers the wording of text meant to change what an agent does, in descriptions, skill bodies, agent prompts, hook context and deny reasons: four tiers of force with the plain one as the default, XML tags for injected text, and which hook slots carry text; which answer each host honours is the `hooks` skill's table. Both routers name it. Its `references/sentences.md` holds the [sentence rules](../decisions/prose-lint.md) and the `pluginfinity lint` command. The engineer does not preload it.[^persuasion]

No skill declares `paths`. A glob narrow enough for one topic would stop a router loading for the others, and Copilot writes the globs into the description, where they are spent from the budget. Opening a matching file never loaded a skill on Claude Code in any case ([measured](../measurements/hook-library-live-2026-10-03.md)). The agent body says which page to read before each kind of work.

One test keeps the content from drifting. The recipe drift test ties each recipe in the `hooks` skill's `references/bash-recipes.md` to a real hook in the [dogfood fixture](dogfood.md): the recipe's config entry must appear in dogfood's `pluginfinity.config.ts`, and its script and bats test must match dogfood's byte for byte, so every recipe is already tested on both hosts.[^recipes-test] The `migrating-hooks` skill and its mapping-table test were removed once the plugin-bot-era plugins had moved to the hook library. Recipe code blocks keep hard tabs, so the repository's markdownlint config sets MD010 with `code_blocks: false`; lint-staged's `--fix` had rewritten the tabs and broken the byte comparison.

## Boundary with dogfood

The companion uses only the CLI features a real plugin needs. CLI features it has no use for are exercised by the [dogfood fixture](dogfood.md) instead, never by adding them to the companion for coverage.

## Version

The plugin is versioned in lockstep with the CLI. `pluginfinity`, `@pluginfinity/cli`, `@pluginfinity/engine` and this package are one `fixed` group in `.changeset/config.json`, so a release of any of them gives all four the same version. The guidance an installed plugin carries therefore names the CLI version it was written for. Before 2026-12-01 the plugin was versioned by itself, and it reported 0.4.0 beside a 0.5.1 CLI with nothing to say which CLI its pages described.

[^package-manifest]: `../../plugins/pluginfinity/package.json`
[^hooks-reference]: `../../plugins/pluginfinity/skills/pluginfinity/references/hooks.md`
[^skill]: `../../plugins/pluginfinity/skills/pluginfinity/SKILL.md`
[^plugin-engineer]: `../../plugins/pluginfinity/agents/plugin-engineer.md`
[^recipes-test]: `../../packages/pluginfinity/__test__/recipes.test.ts`
[^plugin-engineer-test]: `../../packages/pluginfinity/__test__/plugin-engineer.test.ts`
[^hooks-skill]: `../../plugins/pluginfinity/skills/hooks/SKILL.md`
[^structure]: `../../plugins/pluginfinity/skills/pluginfinity/references/structure.md`
[^persuasion]: `../../plugins/pluginfinity/skills/persuasion/SKILL.md`
[^plugin-reviewer-test]: `../../packages/pluginfinity/__test__/plugin-reviewer.test.ts`
