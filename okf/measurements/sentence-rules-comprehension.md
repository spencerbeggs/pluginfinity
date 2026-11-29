---
type: Measurement
title: Sentence rules and how well a model reads a skill page, 2026-11-29
description: A rule-heavy companion page rewritten to Simplified Technical English sentence rules was answered about four points more accurately by Haiku and three by Sonnet, the gain coming from three sentences that joined facts; a writing task was unaffected and the page grew by a fifth.
tags:
  - dx
status: draft
stale_after: 2027-02-27T00:00:00Z
x-okfit-justifies: ../decisions/prose-lint.md
sources:
  - id: sentence-eval
    resource: conversation with the repository owner
    author: human:spencer
    last_modified: 2026-11-29T00:00:00Z
    title: Eval runs by the implementing agent on the owner's machine with claude -p, user settings and plugins excluded
  - id: upstream-skill
    resource: https://github.com/danyuchn/asd-ste100-skill
    title: asd-ste100-skill, the MIT-licensed skill and linter the rules were taken from
generated:
  by: okfit/claude-code
  at: 2026-11-29T20:15:16Z
x-okfit-integrity:
  generated:
    body: 4ef8b7aa23f8a5a7
---

# Sentence rules and how well a model reads a skill page, 2026-11-29

## Method

The built Claude Code copy of the companion's `pluginfinity/references/components.md` was the original. The implementing agent rewrote it to the strict sentence rules of the upstream skill: one fact to a sentence, at most 25 words, no semicolons, lists for conditions, active voice, simple tenses, one word for one action.[^upstream-skill] Tables and code were left as they were. The upstream linter's findings fell from 59 to 9, and the page grew from 2,254 words to 2,718.

Each run was one `claude -p` call with the page as its only context, `--setting-sources local` so that no plugin, hook or user setting took part, a one-line system prompt, and every tool disallowed.[^sentence-eval]

- **Comprehension:** 34 questions written from the original page before the rewrite, each answered with one of two or three fixed choices and graded by exact match. Haiku 5.5 ran each question three times on each version and Sonnet 5.5 twice.
- **Writing:** one task, to write a `SKILL.md` meeting eight requirements, graded by eleven pattern checks on the output (a folded description, the tool tokens, a fallback, a host block, the two link forms, an escaped token). Each model ran it five times on each version.

## Results

| Test | Model | Original | Rewritten |
| :-- | :-- | :-- | :-- |
| Comprehension | Haiku 5.5 | 95 of 102 (93.1%) | 99 of 102 (97.1%) |
| Comprehension | Sonnet 5.5 | 66 of 68 (97.1%) | 68 of 68 (100%) |
| Writing, checks passed | Haiku 5.5 | 55 of 55 | 55 of 55 |
| Writing, checks passed | Sonnet 5.5 | 55 of 55 | 55 of 55 |

Every difference in comprehension came from four questions:

| Question | Model | Original | Rewritten |
| :-- | :-- | :-- | :-- |
| Does a `.txt` support file get the host-block pass? | Haiku | 0 of 3 | 3 of 3 |
| Are a block's marker lines removed from the other host's build? | Haiku | 2 of 3 | 3 of 3 |
| Does `build --check` compare a copied file's executable bit? | Sonnet | 0 of 2 | 2 of 2 |
| Which line keeps a skill on Claude Code only? | Haiku | 0 of 3 | 0 of 3 |

The first and third were stated in the original inside a sentence that joined two or more facts, and in the rewrite as a sentence or list item of their own.

## What this rules in and out

- A fact joined to another in one sentence can be misread by a current model, a larger one included, and giving it its own sentence fixed each case seen here.
- The effect is small and local. The totals rest on seven misses against three, and two against none. The per-question results, which did not vary between runs, are the stronger evidence.
- Nothing here shows that removing a passive, a compound tense or a semicolon helps apart from splitting the sentence it sat in. The rewrite changed all of them together.
- The rules do not help a model that already does the task: both models wrote a correct file from the original every time.
- The rewrite costs about a fifth more words, which works against a router body's size.
- The limits are plain. One page was tested, the same agent wrote the rewrite and the questions, the questions were multiple choice, and no run used a skill loaded through a host.

[^sentence-eval]: conversation with the repository owner, 2026-11-29
[^upstream-skill]: <https://github.com/danyuchn/asd-ste100-skill>
