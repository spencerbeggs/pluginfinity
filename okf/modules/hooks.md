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
  at: 2026-12-01T19:23:49Z
x-okfit-integrity:
  generated:
    body: 580f0cca42f204af
---

# @pluginfinity/hooks

## What it is

`packages/hooks/` owns the hook contract, the one description of what each hook event sends a hook and reads back.[^package-manifest] It moved out of [core](core.md) so that the contract has one home that both the build and a bundled module hook import.

## What it holds

- `@pluginfinity/hooks/contract`, platform-free: `CLAUDE_HOOK_EVENTS` and `ClaudeHookEvent`, `HOOK_IO` and `TOOL_INPUTS` (the input and output shape of each of the 34 hook events and the input of 12 tools, as Effect schemas, because neither host publishes them), `hookSchemaFiles`, which renders them as the JSON Schema files the [companion plugin](pluginfinity-plugin.md) ships in its `hooks` skill, and `hookEventsZig`, which renders them as `zig/src/events.zig` of the [Zig hook library](zig-hooks.md) (`pnpm --filter @pluginfinity/hooks hook-io:zig`).[^contract]
- `@pluginfinity/hooks`, the root, re-exports the contract.

## Rules

- The `contract` subpath imports nothing from `@pluginfinity/core` and no Node or platform module, so core, the engine and a bundled hook can all import it.
- As a library it declares `effect` as a peer dependency, with the same name in `devDependencies` for its own tests.
- It is released in lockstep with `pluginfinity`, `@pluginfinity/cli` and `@pluginfinity/engine` (the changesets `fixed` group).

[^package-manifest]: `../../packages/hooks/package.json`
[^contract]: `../../packages/hooks/src/contract/index.ts`
