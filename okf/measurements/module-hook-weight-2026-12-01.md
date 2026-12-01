---
type: Measurement
title: Module hook size and start-up against a hook with no library, 2026-12-01
description: A minimal @pluginfinity/hooks module hook bundles to about 232 KiB (79 KiB gzipped) and starts in about 41 ms, against 0.4 KiB and about 27 ms for the same guard with no library; @effected/shell adds about 50 KiB and 2 to 4 ms. Bundler tree-shaking options and subpath imports change little; the platform layers and Schema are most of the weight.
tags:
  - performance
  - testing
status: draft
stale_after: 2027-03-01T00:00:00Z
x-okfit-justifies: ../decisions/module-hooks.md
sources:
  - id: bench
    resource: ../../plugins/dogfood/bench/run.mjs
    title: The benchmark, `pnpm bench` in plugins/dogfood
  - id: session
    resource: the implementing agent session of 2026-12-01, on an Apple silicon Mac with Node 26.13.1 and rolldown 1.3.4
    author: okfit/claude-code
    last_modified: 2026-12-01T00:00:00Z
    title: Runs of the benchmark and of the tree-shaking and minify variants tried before it was committed
generated:
  by: okfit/claude-code
  at: 2026-12-01T20:26:00Z
x-okfit-integrity:
  generated:
    body: 69e27a72c8ae0413
---

# Module hook size and start-up against a hook with no library, 2026-12-01

## Method

`plugins/dogfood/bench/run.mjs` bundles each entry the way `pluginfinity build` bundles a [module hook](../decisions/module-hooks.md): rolldown, ESM, target `node26`, minified, one file. It then runs each bundle 30 times with a `PreToolUse` input on stdin and reports the median wall time, the size, and the gzipped size.[^bench] The machine was an Apple silicon Mac with Node 26.13.1; a bare `node -e 0` took about 25 to 27 ms there.[^session]

## Results

| Bundle | Size | Gzipped | Start-up |
| :-- | --: | --: | --: |
| The guard with no library (`bench/raw.ts`) | 0.4 KiB | 0.3 KiB | 27 ms |
| `@pluginfinity/hooks`, substring test (`bench/minimal.ts`) | 232 KiB | 79 KiB | 41 to 42 ms |
| `@pluginfinity/hooks` and `@effected/shell` (the dogfood guard) | 282 KiB | 95 KiB | 44 to 45 ms |
| The Effect runtime alone | 20 KiB | 7 KiB | 27 ms |
| Plus `NodeServices.layer` | 163 KiB | 55 KiB | 36 to 37 ms |
| Plus only the file-system and path layers | 77 KiB | 26 KiB | 33 to 34 ms |
| Plus a Schema decode of one hook event | 115 KiB | 37 KiB | 32 to 33 ms |
| A Schema decode, `effect` barrel or `effect/Schema` subpaths | 75 KiB either way | 24 KiB | 29 ms |

Before the benchmark was committed, the session also tried rolldown's `treeshake` options (`propertyReadSideEffects: false`, `unknownGlobalSideEffects: false`, `moduleSideEffects: false`) and top-level mangling. The tree-shaking options saved about 7 KiB (3%) and about 1 ms, and mangling saved nothing.[^session]

## What it rules in and out

- The library costs about 230 KiB and 15 ms over a hook with no library. Most of that is the full `NodeServices` layer and Schema. The owner kept the runtime as it is: a hook that uses more JavaScript bundles bigger, and that is acceptable.
- What a hook imports beyond the library costs little: `@effected/shell` adds about 50 KiB.
- The bundler settings and import style are not where the weight is: rolldown already drops what the `effect` barrel does not use.

[^bench]: `../../plugins/dogfood/bench/run.mjs`
[^session]: the implementing agent session of 2026-12-01
