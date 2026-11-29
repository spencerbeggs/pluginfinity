---
type: Measurement
title: Copilot CLI skill listing budget, and agent skill preload on both hosts, 2026-11-29
description: GitHub Copilot CLI 1.0.117 preloads a plugin agent's skills field, keeps skill descriptions for only about 13,000 characters of listing and shows the rest by name, in listing order, and dynamic retrieval did not surface a name-only skill in a non-interactive first turn. Claude Code 2.1.332 preloads an agent's skills only when it runs as a subagent.
tags:
  - portability
status: draft
stale_after: 2027-02-27T00:00:00Z
x-okfit-justifies: ../roadmaps/pluginfinity-first-release.md
sources:
  - id: skill-budget-probe
    resource: conversation with the repository owner
    author: human:spencer
    last_modified: 2026-11-29T00:00:00Z
    title: Probe runs by the implementing agent on the owner's machine under Copilot CLI 1.0.117, using --plugin-dir, --output-format json and an isolated COPILOT_HOME
  - id: copilot-cli-changelog
    resource: https://raw.githubusercontent.com/github/copilot-cli/main/changelog.md
    title: GitHub Copilot CLI changelog
  - id: claude-code-skills
    resource: https://code.claude.com/docs/en/skills.md
    title: Claude Code skills documentation
generated:
  by: okfit/claude-code
  at: 2026-11-29T20:15:16Z
x-okfit-integrity:
  generated:
    body: 3e091420cc3d3790
---

# Copilot CLI skill listing budget, and agent skill preload on both hosts, 2026-11-29

## Method

Copilot's changelog says three things its documentation does not size: a custom agent's `skills` field loads skill content at startup (1.0.22), skills past "the token limit" stay invocable by name (1.0.32), and skills can be retrieved by embeddings, switched with `--dynamic-retrieval skills=<on|off>` (1.0.5 and 1.0.66).[^copilot-cli-changelog] None of the three had been run against a plugin.

Copilot CLI 1.0.117 ran non-interactively with `copilot --plugin-dir <dir> -p ... --output-format json --no-custom-instructions --allow-all-tools`, under the model `claude-sonnet-5.5`. `COPILOT_HOME` pointed at an empty directory, so no installed plugin, personal skill or setting of the owner's took part; authentication still worked. Three built-in skills (`customize-cloud-agent`, `github-pr-media`, `pr-stack`) were in every listing. Every check ran once, so no result has a variance estimate, and every result rests on the model's report of its own context, with the event stream confirming only which tools were called.[^skill-budget-probe]

Three throwaway Agent Plugins 1.0 plugins were used:

- **Preload:** one skill, `vault`, whose body alone held a codeword, and two agents under `com.github.copilot/agents/`, one with `skills: [vault]` and one without. Each was asked to state the codeword without calling a tool, or reply `UNKNOWN`.
- **Listing, 60 skills:** `s000` to `s059`, each with a 1,000-character description that opened and closed with a numbered canary word.
- **Listing, 120 skills:** `s000` to `s119`, each with a 300-character description built the same way.

For the listings the model was asked to print, for each skill, whether it saw the opening canary, the closing canary, both, or the name alone.

## Results

| Check | Result |
| :-- | :-- |
| Agent with `skills: [vault]`, selected with `--agent` | Stated the codeword, with no tool call |
| Agent with no `skills`, selected with `--agent` | `UNKNOWN`; it saw the skill's name and description only |
| The same two agents, delegated to through the `task` tool | The same two answers |
| 60 skills of 1,000 characters | 13 with a whole description (`s000` to `s012`), 47 by name only |
| 120 skills of 300 characters | 37 with a whole description (`s000` to `s036`), 83 by name only |
| A partly cut description | None in either run: a description was whole or absent |
| The 60-skill listing with `--dynamic-retrieval skills=off`, then `skills=on` | 13 whole and 47 by name, both times |
| A prompt about falconry, the topic of name-only `s046`, with retrieval off, then on | No description or body for `s046` reached the model, and no retrieval text was added to the turn, both times |

## Claude Code, for comparison

The same preload probe was rebuilt as a Claude Code plugin and run on Claude Code 2.1.332 with `claude -p --plugin-dir <dir> --setting-sources local --model sonnet`, once per case.[^skill-budget-probe]

| Check | Result |
| :-- | :-- |
| Agent with `skills: [vault]`, as the session's main agent (`--agent`) | `UNKNOWN`: the skill body was not loaded |
| The same agent, delegated to through the `Agent` tool | Stated the codeword |
| Agent with no `skills`, either way | `UNKNOWN` |

So Claude Code preloads an agent's skills only when the agent runs as a subagent, and Copilot CLI preloads them both ways. The companion's two agents, first run headless with `--agent`, started without their skills; both now say to load them when they are missing.

## What this rules in and out

- A plugin agent's `skills` field preloads on Copilot, whether the agent is selected or delegated to. When this was measured the Copilot target dropped the field and appended a `## Skills` list, and the companion's agent carried a read-first block for Copilot; the target now keeps the field.
- The listing keeps roughly 13,000 characters of descriptions across every skill the session has. 13 descriptions of 1,000 characters and 37 of 300 both come to about 3,000 tokens, so the limit is probably counted in tokens; the unit and the exact figure are inferred from two points, not read from Copilot.
- Which skills keep a description follows listing order, not use. Claude Code documents the opposite: it drops descriptions from the least-invoked skills first, on a budget of 1% of the context window.[^claude-code-skills] The probe's skill names sorted the same way by name and by directory, so it does not say which of the two Copilot orders by.
- A plugin shares the budget with built-in, personal and other plugins' skills. A plugin whose descriptions total more than a fraction of 13,000 characters will have some listed by name only on Copilot.
- It does not rule out dynamic retrieval working in an interactive session, on a later turn, or once an index has been built: the setting had just been switched on, and only the first turn of a `-p` session was observed.
- Not measured: an interactive session, an installed plugin as opposed to `--plugin-dir`, a model other than `claude-sonnet-5.5`, the `long_context` tier, and whether `when_to_use` or `paths` text counts differently from `description` text.

[^skill-budget-probe]: conversation with the repository owner, 2026-11-29
[^copilot-cli-changelog]: <https://raw.githubusercontent.com/github/copilot-cli/main/changelog.md>
[^claude-code-skills]: <https://code.claude.com/docs/en/skills.md>
