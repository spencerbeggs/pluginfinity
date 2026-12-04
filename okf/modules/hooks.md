---
type: Module
title: "@pluginfinity/hooks"
description: The Effect-based builder and Node runtime that module hooks are written with, over the hook contract it re-exports from @pluginfinity/core.
x-okfit-kind: package
x-okfit-layer: hook runtime
resource: ../../packages/hooks
status: draft
tags:
  - architecture
  - portability
sources:
  - id: package-manifest
    resource: ../../packages/hooks/package.json
    title: "@pluginfinity/hooks package manifest"
  - id: index
    resource: ../../packages/hooks/src/index.ts
    title: The root, which re-exports the contract and adds the authoring API
  - id: runner
    resource: ../../packages/hooks/src/runtime/runner.ts
    title: runHook, the run-time every bundle calls
generated:
  by: okfit/claude-code
  at: 2026-12-04T15:25:00Z
x-okfit-integrity:
  generated:
    body: 9eeb4ad3318e7e6f
  verified:
    by: human:spencer
    at: 2026-12-04T15:25:00Z
    content: deb58d5979d2bb06
verified:
  - by: human:spencer
    at: 2026-12-04T15:25:00Z
---

# @pluginfinity/hooks

## What it is

`packages/hooks/` is the library a [module hook](../decisions/module-hooks.md) is written with, and the Node runtime its bundle runs.[^package-manifest] It builds on the hook contract, the one description of what each hook event sends a hook and reads back, which [core](core.md) owns as `@pluginfinity/core/contract`.

## What it holds

- `@pluginfinity/hooks`, the root, re-exports the whole of `@pluginfinity/core/contract`, so a hook needs one import, and adds the authoring API:[^index] `Hook.<Event>.make` and the decision constructors, `HookContext` (the helpers the bash library gives a script: project and session dirs, tool names, `has`, `supports`, session env with `envSet`, logs and `failClosed`), `runHook` and `main`, which a module hook's bundle runs.[^runner]
- `@pluginfinity/hooks/testing` runs a module hook in-process with `runHookModule`.

## Rules

- It depends on `@pluginfinity/core`, pinned exactly when published, and nothing in core depends on it. The layering test places it beside targets, above core.
- As a library it declares `effect` and `@effect/platform-node` as peer dependencies, with the same names in `devDependencies` for its own tests.
- It is released in lockstep with `pluginfinity`, `@pluginfinity/cli` and `@pluginfinity/engine` (the changesets `fixed` group).

[^package-manifest]: `../../packages/hooks/package.json`
[^index]: `../../packages/hooks/src/index.ts`
[^runner]: `../../packages/hooks/src/runtime/runner.ts`
