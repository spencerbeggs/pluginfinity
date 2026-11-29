---
type: Decision
title: pluginfinity lint checks the prose of skills and agents against sentence rules, and never fails by default
description: A lint command reads each skill and agent source file through a Markdown parser and reports long sentences, semicolons and rotated verbs as findings and three weaker patterns as advisories; it exits 0 unless --max is exceeded.
status: stable
tags:
  - dx
sources:
  - id: owner
    resource: conversation with the repository owner
    author: human:spencer
    last_modified: 2026-11-29T00:00:00Z
    title: The request to adapt the ASD-STE100 skill, to build on @effected/markdown, and to ship the lint with the budgets
  - id: prose
    resource: ../../packages/engine/src/prose.ts
    title: lintProse and the rule tables
  - id: lint
    resource: ../../packages/engine/src/lint.ts
    title: The lint operation
  - id: command
    resource: ../../packages/cli/src/commands/lint.ts
    title: The lint command
  - id: upstream-skill
    resource: https://github.com/danyuchn/asd-ste100-skill
    title: asd-ste100-skill, MIT licensed
  - id: sentences
    resource: ../../plugins/pluginfinity/skills/persuasion/references/sentences.md
    title: The sentence rules the companion ships
generated:
  by: okfit/claude-code
  at: 2026-11-29T20:13:58Z
verified:
  - by: human:spencer
    at: 2026-11-29T20:13:58Z
x-okfit-integrity:
  generated:
    body: 79ed904ee918efbb
  verified:
    by: human:spencer
    at: 2026-11-29T20:13:58Z
    content: 16005a16b0403ec3
---

# pluginfinity lint checks the prose of skills and agents against sentence rules, and never fails by default

## Context

A skill body, an agent prompt and a hook's text are read by a model with nobody to ask what a sentence meant. The owner asked for a review of that prose against a grammar like ASD-STE100 Simplified Technical English, starting from an MIT-licensed skill that ships a linter for it.[^owner][^upstream-skill] A [measurement](../measurements/sentence-rules-comprehension.md) on one companion page found a small gain in how accurately two models answered questions about it, all of it from sentences that joined facts, at the cost of a page a fifth longer.

The upstream linter is 3,400 lines of Python, about half of which hides Markdown that is not prose: code spans, fences, autolinks, emphasis, tables and frontmatter.

## Decision

`pluginfinity lint [path]` checks the prose of every selected plugin and reports what it finds.[^command]

- **It reads the source, not a build:** each skill's `SKILL.md` body, each other `.md` file in a skill directory, and each agent's body. A finding names a line the author can edit. Frontmatter is not checked.[^lint]
- **It parses the Markdown** with `@effected/markdown` and checks only the text of paragraphs, headings and table cells. Code, HTML, images and link destinations are never prose, and a body token counts as one word.[^prose]
- **Three rules are findings**, each something that can be pointed at: `semicolon`, `long-sentence` (over 25 words) and `synonym-rotation` (a second verb for one action in a file).
- **Three are advisories**, each a pattern that is sometimes wrong: `joined-clauses`, `passive-voice` and `present-perfect`.
- **It exits 0 whatever it finds.** `--max <n>` exits 1 when there are more than `n` findings; advisories are never counted. `--advisory` lists them for people. Agents and CI get one JSON object with the totals and every finding.
- **The rules an author needs** are a reference of the companion's `persuasion` skill, written in this project's words with attribution. ASD's dictionary is not reproduced.[^sentences]

The engine takes `@effected/markdown` as an exactly pinned dependency, inside [the sealed closure](../invariants/tool-closure-pins.md). Its `jsonc`, `toml` and `yaml` peers are optional and are not loaded.

## Alternatives rejected

- **Porting the Python, or shipping it.** Half of it re-implements a Markdown parser the kit already has, and a plugin cannot assume Python.
- **A Zig linter.** It would need a Markdown parser written in Zig. Start-up time matters for a hook that runs on every edit, not for a review command.
- **Build notes.** The companion alone has about 500 findings; under each target they would bury the [budget notes](plugin-budgets.md).
- **Failing by default.** Every existing plugin has findings, and the measurement does not support treating each one as a defect.
- **Linting the built files.** Lines would not match the source, and each host's copy would be reported separately.
- **Making passive voice a finding.** A pattern cannot tell a passive from "is required", and the measurement showed no gain from the voice alone.

## Consequences

- The rules that can only be judged, such as one instruction to a sentence, stay with the author and the `plugin-reviewer` agent, which reads the findings and reports the sentences that hide a fact.
- Text a hook prints lives in a script and is not checked.
- A description is frontmatter and is not checked, which suits a router description: one list of intents, longer than 25 words on purpose.
- `validate` is not in the first verb group, because it is a pluginfinity command.
- A clean result shows that the patterns found nothing, not that a page is clear.

[^owner]: conversation with the repository owner, 2026-11-29
[^upstream-skill]: <https://github.com/danyuchn/asd-ste100-skill>
[^prose]: `../../packages/engine/src/prose.ts`
[^lint]: `../../packages/engine/src/lint.ts`
[^command]: `../../packages/cli/src/commands/lint.ts`
[^sentences]: `../../plugins/pluginfinity/skills/persuasion/references/sentences.md`
