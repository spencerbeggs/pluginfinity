---
"@pluginfinity/ai-plugins": minor
---

## Features

### Trigger harness for agents

`trigger-harness.sh` takes `--agent <name>` in place of `--skill`, and counts a query as triggered when the client delegates to that agent.

### Hook prefiltering

The hooks reference has a new section on prefiltering a tool-event hook with `if`: what Claude Code does with the rule, and how to choose one that is a superset of the script's own filter. The `plugin-engineer` agent now chooses an entry's `if` when it writes the hook, and the `plugin-reviewer` agent reports how many hook processes one tool call starts and each entry to prefilter or widen.

## Documentation

The plugin structure guidance now covers what a large router restructure ran into: a generated or hand-written index for a router past about 30 pages, a catalogue router, links between skills, paths in a dispatch brief, pages an agent links from its body, and what a session-start briefing may still list. It no longer contradicts the components page on where a skill directory token expands. The findings, commands and sentence-rule pages describe the new notes, `--report`, `lint --changed` and the lint markers, and the reviewer agent reads the build's counts.
