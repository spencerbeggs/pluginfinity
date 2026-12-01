---
type: Module
title: "@pluginfinity/hooks"
description: The hook contract (each hook event's input and output schema, the built-in tool inputs and the generators for their JSON Schema files and Zig types) and the Effect-based builder that module hooks are written with.
x-okfit-kind: package
x-okfit-layer: core
resource: ../../packages/hooks
status: draft
tags:
  - architecture
  - portability
sources:
  - id: package-manifest
    resource: ../../packages/hooks/package.json
    title: "@pluginfinity/hooks package manifest"
  - id: contract
    resource: ../../packages/hooks/src/contract/index.ts
    title: CLAUDE_HOOK_EVENTS, HOOK_IO, TOOL_INPUTS, hookSchemaFiles and hookEventsZig
generated:
  by: okfit/claude-code
  at: 2026-12-01T20:54:02Z
x-okfit-integrity:
  generated:
    body: cec5e3f506d66d3d
---

# @pluginfinity/hooks

## What it is

`packages/hooks/` owns the hook contract, the one description of what each hook event sends a hook and reads back.[^package-manifest] It moved out of [core](core.md) so that the contract has one home that both the build and a bundled module hook import.

## What it holds

- `@pluginfinity/hooks/contract`, platform-free: `CLAUDE_HOOK_EVENTS` and `ClaudeHookEvent`, `HOOK_IO` and `TOOL_INPUTS` (the input and output shape of each of the 34 hook events and the input of 12 tools, as Effect schemas, because neither host publishes them), `hookSchemaFiles`, which renders them as the JSON Schema files the [companion plugin](pluginfinity-plugin.md) ships in its `hooks` skill, and `hookEventsZig`, which renders them as `zig/src/events.zig` of the [Zig hook library](zig-hooks.md) (`pnpm --filter @pluginfinity/hooks hook-io:zig`).[^contract]
- The contract also holds the host-neutral `Decision` (with `ANSWER_EVENTS`, the one table of which events each host honours each answer on, from which `supports`, `ALLOWED_DECISIONS` and the type-level `AllowedTag` are all read), `encodeDecision` and `closedResponse`, which write each host's wire format byte for byte as the bash library does, and `Facts`, the decoded `facts.json` with its `FACTS_SCHEMA_VERSION`.
- `@pluginfinity/hooks`, the root, re-exports the contract and adds the authoring API: `Hook.<Event>.make` and the decision constructors, `HookContext` (the helpers the bash library gives a script: project and session dirs, tool names, `has`, `supports`, session env with `envSet`, logs and `failClosed`), `runHook` and `main`, which a [module hook](../decisions/module-hooks.md)'s bundle runs.
- `@pluginfinity/hooks/testing` runs a module hook in-process with `runHookModule`.

## Rules

- The `contract` subpath imports nothing from `@pluginfinity/core` and no Node or platform module, so core, the engine and a bundled hook can all import it. The root and `testing` require `@effect/platform-node`, a peer like `effect`.
- As a library it declares `effect` as a peer dependency, with the same name in `devDependencies` for its own tests.
- It is released in lockstep with `pluginfinity`, `@pluginfinity/cli` and `@pluginfinity/engine` (the changesets `fixed` group).

[^package-manifest]: `../../packages/hooks/package.json`
[^contract]: `../../packages/hooks/src/contract/index.ts`
