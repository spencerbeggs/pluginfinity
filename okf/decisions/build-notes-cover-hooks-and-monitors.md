---
type: Decision
title: Build notes also report hook matchers, ignored hook output and omitted monitors
description: The info-level build notes grow from four kinds to seven, adding hook-matcher-runtime, hook-output-ignored and monitor-omitted, so a hook or monitor a host cannot honour as written is reported instead of silently weaker.
status: stable
x-okfit-supersedes: build-notes-report-dropped-fields.md
tags:
  - dx
  - portability
sources:
  - id: design
    resource: the round-1 plan and rulings of the implementing agent session
    author: okfit/claude-code
    last_modified: 2026-10-06T00:00:00Z
  - id: notes
    resource: ../../packages/engine/src/notes.ts
    title: BuildNote, BUILD_NOTE_KINDS and sortNotes
  - id: hook-output
    resource: ../../packages/engine/src/hook-output.ts
    title: The hook-output-ignored scan
  - id: monitors
    resource: ../../packages/engine/src/monitors.ts
    title: Where monitor-omitted notes are raised
  - id: links
    resource: ../../packages/engine/src/links.ts
    title: brokenLinks, the check behind link-broken
generated:
  by: okfit/claude-code
  at: 2026-12-01T04:57:03Z
x-okfit-integrity:
  generated:
    body: 83193de30129d463
  verified:
    by: human:spencer
    at: 2026-11-25T21:38:15Z
    content: 7386a8b1ae345269
verified:
  - by: human:spencer
    at: 2026-10-27T16:19:43Z
  - by: human:spencer
    at: 2026-11-25T21:38:15Z
---

# Build notes also report hook matchers, ignored hook output and omitted monitors

## Context

[The earlier decision](build-notes-report-dropped-fields.md) made every drop visible with four note kinds. Round 1 added three things a host can honour only partly: a hook matcher the host ignores, a hook script that emits output the host discards, and a monitor on a host with none. Each would otherwise ship as a weaker plugin with no report. The implementing agent session extended the notes in the round-1 plan; it is the author's design, accepted by the owner only as part of approving the plan, not an owner-stated requirement.[^design]

## Decision

Everything in the earlier decision still holds: a note is `{target, path, kind, name}`, never fails a command, is de-duplicated, and prints as one line per component. The kinds are now seven, in their sort and print order:[^notes]

- `dropped`, `degraded` and `tool-dropped`, as before.
- `hook-matcher-runtime`: an event whose matcher the target ignores and whose entries set a matcher, so the build moved the matcher into the hook library. The path is `config` and the name is the event. The note is raised for the event, but only an entry whose script sources `hook.sh` is enforced at run time; a plain `command` entry gets no enforcement.
- `hook-output-ignored`: a `script` entry that calls `hook_context` or `hook_system_message` on an event where the host ignores that output, such as any `hook_system_message` on Copilot, which honours none. The path is the script and the name is `<event>:<helper>`. The scan is best effort: comments are stripped, heredocs are not modelled, and an event only the target owns is not scanned.[^hook-output]
- `hook-omitted`, as before.
- `monitor-omitted`: a monitor on a target with no monitors. The path is `config` and the name is the monitor.[^monitors]

## Consequences

- Authors see matcher moves and ignored output on the first build for each host.
- `hook-output-ignored` can miss a helper called through a variable or a sourced file, so a clean build is not proof that every output lands.
- Four more kinds followed with [session env](session-env-is-declared-and-resolved-once.md): `env-shell-unsupported`, `env-wait-timeout`, `hook-matcher-widened` and `hook-matcher-regex`, so the kinds are now eleven.
- Two more kinds report what a built file says, not what a host dropped: `skill-dir-unexpanded`, a skill directory token in a `.md` file of a skill other than `SKILL.md` on a host that spells the directory as a variable it expands only in the body it loads, and `link-broken`, a relative link or an anchor in a built skill or agent file that leads nowhere in the build.[^links] They are notes and not failures because every plugin built before them may hold one, and an anchor's slug is GitHub's rule, which a host is not bound to. A `pluginfinity://` link that does not resolve still fails the build.
- Both the `build` and `validate` human lines and their JSON `notes` arrays carry the new kinds, with no change to exit codes.

[^design]: the round-1 plan and rulings of the implementing agent session, 2026-10-06
[^notes]: `../../packages/engine/src/notes.ts`
[^hook-output]: `../../packages/engine/src/hook-output.ts`
[^monitors]: `../../packages/engine/src/monitors.ts`
[^links]: `../../packages/engine/src/links.ts`
