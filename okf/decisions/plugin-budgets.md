---
type: Decision
title: A build notes what a plugin spends over its listing and preload budgets
description: Five build note kinds report a skill description, a SKILL.md, an agent's preload, and a plugin's listing total and skill count that exceed fixed budgets set well under the hosts' own limits; they never fail a build.
status: stable
tags:
  - dx
  - portability
sources:
  - id: owner
    resource: conversation with the repository owner
    author: human:spencer
    last_modified: 2026-11-29T00:00:00Z
    title: The budgets, one for both hosts and set by the tighter one, and the preference for short descriptions
  - id: budget
    resource: ../../packages/engine/src/budget.ts
    title: BUDGET and budgetNotes
  - id: notes
    resource: ../../packages/engine/src/notes.ts
    title: BuildNote and BUILD_NOTE_KINDS
  - id: structure
    resource: ../../plugins/pluginfinity/skills/pluginfinity/references/structure.md
    title: The plugin structure guidance the companion ships
generated:
  by: okfit/claude-code
  at: 2026-11-29T20:13:58Z
verified:
  - by: human:spencer
    at: 2026-11-29T20:13:58Z
x-okfit-integrity:
  generated:
    body: 2cbab77e0e744c59
  verified:
    by: human:spencer
    at: 2026-11-29T20:13:58Z
    content: 9ce6aeb7c4b266ca
---

# A build notes what a plugin spends over its listing and preload budgets

## Context

A plugin with many skills fails without an error. Both hosts stop showing skill descriptions once a listing budget is spent, and a skill listed by name alone is rarely chosen. Claude Code drops descriptions from the least-used skills first; Copilot CLI was [measured](../measurements/copilot-skill-budget.md) keeping about 13,000 characters of descriptions across every plugin, in listing order. An agent's `skills` field loads each whole skill body at every start on both hosts. The plugin that prompted this had 35 skills listing about 25,000 characters, and agents preloading more than 30,000 words each, and no command said so.[^owner]

The build already failed a built description over 1,024 characters. That is the hosts' ceiling, and a plugin can sit under it in every skill and still be mostly invisible.

## Decision

The build counts what each target's copy of a plugin spends and notes each budget it is over. The budgets are fixed in the engine, the same for both hosts, and set by the tighter host:[^budget]

| Budget | Value | Note kind | On |
| :-- | :-- | :-- | :-- |
| One skill's listing text | 300 characters | `description-long` | The skill |
| One built `SKILL.md` | 500 lines | `body-long` | The skill |
| Skill bodies one agent preloads | 6,000 words | `preload-over-budget` | The agent |
| Listing text across the plugin | 3,000 characters | `listing-over-budget` | `config` |
| Model-invocable skills | 8 | `skills-over-budget` | `config` |

- A skill's listing text is its built `description`, plus `when_to_use` where the host keeps that field. Copilot's count already holds `when_to_use` and `paths`, which its target folds into the description.
- A skill with `disable-model-invocation: true` is not listed, so it counts toward no listing budget.
- A preload counts the built bodies of the skills the agent names that this target builds.
- These are [build notes](build-notes-cover-hooks-and-monitors.md): `{target, path, kind, name}`, printed under the target, with the count and the budget in `name`. They never fail a command or change an exit code.[^notes]

The reasoning an author needs, and what to do about each note, is the companion's plugin structure reference.[^structure]

## Alternatives rejected

- **Findings that fail the build.** Every plugin built before the budgets existed is over at least one, the companion included, so a failing check would break each on its next upgrade. A note is seen on every build without stopping one.
- **Budgets in the config.** A plugin that could raise its own budget would, and the host's limit does not move because a config says so.
- **A budget per host.** Claude Code's listing is larger, but a plugin is written once, and the owner's experience is that a short description triggers at least as well as a long one.[^owner]
- **A separate command.** A report nobody runs is not read; notes arrive with every build.

## Consequences

- The note kinds grow by five, sorted after the others.
- A plugin over a budget sees the same notes on every build until it is restructured. The companion's own agent and all seven of its descriptions were noted when the kinds were added, and it was restructured into three skills to clear them.
- The numbers are a judgement, not a measurement. The share of Copilot's listing one plugin should take depends on how many plugins a person runs.
- Nothing yet checks a reference that the body never names, or a reference reachable only through another reference.

[^owner]: conversation with the repository owner, 2026-11-29
[^budget]: `../../packages/engine/src/budget.ts`
[^notes]: `../../packages/engine/src/notes.ts`
[^structure]: `../../plugins/pluginfinity/skills/pluginfinity/references/structure.md`
