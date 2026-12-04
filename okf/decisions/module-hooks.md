---
type: Decision
title: A module hook is TypeScript the CLI bundles, written with a published @pluginfinity/hooks over the hook contract in core
description: "A module entry names a TypeScript file; pluginfinity build bundles it with rolldown from the plugin's own @pluginfinity/hooks into one .mjs that runs on node. @pluginfinity/core/contract owns the hook contract; @pluginfinity/hooks is the Effect-based builder and Node runtime over it, and releases in lockstep with the CLI."
status: stable
tags:
  - architecture
  - portability
  - deps
sources:
  - id: owner
    resource: conversation with the repository owner
    author: human:spencer
    last_modified: 2026-12-01T00:00:00Z
    title: The owner's direction for issue 142, the package-layout pick and the rulings on bundled copies and the Node version
  - id: owner-contract
    resource: conversation with the repository owner
    author: human:spencer
    last_modified: 2026-12-04T00:00:00Z
    title: The owner's ruling that core holds the hook contract and @pluginfinity/hooks builds on it
  - id: contract
    resource: ../../packages/core/src/contract/index.ts
    title: The hook contract, served as @pluginfinity/core/contract
  - id: issue
    resource: https://github.com/spencerbeggs/pluginfinity/issues/142
    title: "Module hooks: bundle a TypeScript hook into one JavaScript file"
  - id: core-hooks
    resource: ../../packages/core/src/hooks.ts
    title: ModuleHook
  - id: module-hooks
    resource: ../../packages/engine/src/module-hooks.ts
    title: bundleModuleHook, checkModuleEntry and MODULE_MAX_BYTES
  - id: engine-hooks
    resource: ../../packages/engine/src/hooks.ts
    title: MODULE_DISPATCH, bundledPath and hookModules
  - id: runner
    resource: ../../packages/hooks/src/runtime/runner.ts
    title: runHook, the run-time every bundle calls
  - id: parity
    resource: ../../packages/engine/__test__/integration/hook-parity.int.test.ts
    title: The three-way hook library parity suite
generated:
  by: okfit/claude-code
  at: 2026-12-04T15:24:58Z
x-okfit-integrity:
  generated:
    body: 76cf255b3b05a1fc
  verified:
    by: human:spencer
    at: 2026-12-04T15:24:58Z
    content: 468bf5aca15c3928
verified:
  - by: human:spencer
    at: 2026-12-04T15:24:58Z
---

# A module hook is TypeScript the CLI bundles, written with a published @pluginfinity/hooks that owns the hook contract

## Context

Some hooks need a library, not shell text: a `PreToolUse` guard that must tell whether a Bash command writes into a directory needs a shell parser, which a bash and `jq` scan cannot be and a native hook would have to port.[^issue] The owner directed the shape on 2026-12-01: the bundling belongs to the `pluginfinity` CLI, and a separate `@pluginfinity/hooks` package is an Effect-based hook builder that knows how pluginfinity works at run time, with a handler's outcome modelled on Effect's `Result` and sugar over it.[^owner] The owner also said module hooks will mostly need complex file handling, so handlers are full Effect programs. The first layout put the contract in `@pluginfinity/hooks` with core depending on it; on 2026-12-04 the owner moved it into core, because core is the platform-free package and hooks is the Node one.[^owner-contract]

## Decision

- **A `module` entry** names a plugin-relative TypeScript file, with the program fields and an optional `maxBytes`.[^core-hooks] The build bundles it and its imports with rolldown (tsdown's bundler) into one minified ESM file at the same path ending in `.mjs`, target `node26`, with no source map. Each module is bundled once per build and shipped to every target that runs it; no TypeScript under `hooks/` ships.[^module-hooks]
- **The bundle is checked by running it**: `node <bundle> --pluginfinity-describe` must print its event and tools. The build fails with `ModuleHookInvalid` when the module is missing, does not bundle, does not load, has the wrong event, names a tool the entry's matcher never matches, or is over `maxBytes` (default 768 KiB, twice the measured 288 KB dogfood guard). It does not type-check.[^module-hooks]
- **The author's copy is bundled** (owner's ruling). `@pluginfinity/hooks`, the `@pluginfinity/core` it pins, `effect` and `@effect/platform-node` come from the plugin's own install, found by walking `node_modules` and never through `NODE_PATH`, so the handler and the runtime share one Effect. The CLI writes the files the runtime reads, so `@pluginfinity/hooks` joins the changesets `fixed` group, `facts.json` carries a `schema` number, and the build refuses another release.[^owner][^module-hooks]
- **Each host gets a `node` dispatch** in the same form as the binary one: `MODULE_DISPATCH` checks only that `node` is on `PATH` and otherwise exits 0, or 1 under `failClosed`. There is no Node version check (owner's ruling).[^engine-hooks]
- **Core owns the hook contract** (owner's ruling, 2026-12-04): the event and tool-input schemas, the decisions per event, each host's wire format, `Facts` and `matcherApplies` live in the platform-free `@pluginfinity/core/contract` subpath, which imports only `effect`. `@pluginfinity/hooks` depends on core and re-exports the contract from its root, so a hook needs one import; it adds `Hook.<Event>.make`, `HookContext` and the runner, and `testing` runs a module in-process.[^owner-contract][^contract]
- **The runtime behaves as the bash and Zig libraries do**: the same answers byte for byte, fail open by default, a run-time matcher, session env and the logging standard. Decoding the input types it and never gates the hook, because Copilot omits fields the Claude schema calls required.[^runner] A parity suite holds the three libraries to identical output on every event and both hosts.[^parity]

## Consequences

- A plugin with a module hook adds four devDependencies, and an author runs `tsc` for type safety.
- Installing core or targets brings neither `@pluginfinity/hooks` nor its `@effect/platform-node` peer. A bundle inlines the contract through core's `contract` subpath, not core's config schemas.
- Core stays out of the changesets `fixed` group: hooks pins core exactly, so a core release bumps hooks, and with it the group.
- `build`, `build --check` and `validate` run each bundle once to read it, which runs the module's top-level code and its imports' on the building machine. The probe gets only `PATH`, `HOME` and `TMPDIR`, so a CI job's secrets do not reach it, but a pull request that adds a module hook runs its code in CI as any build script would.
- The runner owns stdout from its first line: every other write, from top-level code or a timer that fires after the handler, goes to stderr. A handler answers only for the tools it names, whatever its matcher lets through, an `async` handler is awaited, and a value that is not a decision fails like any other error.
- A module hook starts in about 41 to 45 ms against about 27 ms for a hook with no library, and bundles to about 230 to 280 KiB ([measurement](../measurements/module-hook-weight-2026-12-01.md)). The owner accepted that weight rather than slimming the runtime.
- `@pluginfinity/hooks` is the second library surface after `defineConfig`, which amends [the CLI decision](pluginfinity-is-a-cli-application.md); it stays private until the first publish.
- The parity suite's Zig leg skips where `zig` is absent. CI runs in the shared release workflow, which installs no Zig yet; a job that does sets `PLUGINFINITY_REQUIRE_ZIG=1`.

## Alternatives rejected

- **`@pluginfinity/hooks` owns the contract and core depends on it** (the first layout). Every package that installed core or targets then carried hooks' `@effect/platform-node` peer, and the platform-free contract sat in the Node runtime package.
- **A separate contract package.** A third package for what core, which every layer already depends on, can hold.
- **Bundle the CLI's own copy.** Two Effect copies in one bundle whenever the handler imports `effect` or an `@effected/*` package, which breaks services and fibers.
- **A strict input decode.** It would silently switch every guard off on Copilot.

[^owner]: conversation with the repository owner, 2026-12-01
[^owner-contract]: conversation with the repository owner, 2026-12-04
[^issue]: <https://github.com/spencerbeggs/pluginfinity/issues/142>
[^core-hooks]: `../../packages/core/src/hooks.ts`
[^module-hooks]: `../../packages/engine/src/module-hooks.ts`
[^engine-hooks]: `../../packages/engine/src/hooks.ts`
[^contract]: `../../packages/core/src/contract/index.ts`
[^runner]: `../../packages/hooks/src/runtime/runner.ts`
[^parity]: `../../packages/engine/__test__/integration/hook-parity.int.test.ts`
