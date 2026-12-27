# @pluginfinity/hooks

## 0.9.4

### Maintenance

- Released in lockstep with `@pluginfinity/cli@0.9.4`, `@pluginfinity/engine@0.9.4`, `pluginfinity@0.9.4` (fixed version group).

## 0.9.3

### Maintenance

- Released in lockstep with `@pluginfinity/cli@0.9.3`, `@pluginfinity/engine@0.9.3`, `pluginfinity@0.9.3` (fixed version group).

## 0.9.2

### Maintenance

- Released in lockstep with `@pluginfinity/cli@0.9.2`, `@pluginfinity/engine@0.9.2`, `pluginfinity@0.9.2` (fixed version group).

## 0.9.1

### Bug Fixes

- A module hook's handler that waits for the callback of `process.stdout.write` no longer hangs. The runner captures those writes, and now calls the callback. [#212][#212]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#212]: https://github.com/spencerbeggs/pluginfinity/pull/212

## 0.9.0

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/core | dependency | updated | 0.6.0 | 0.7.0 |

## 0.8.14

### Maintenance

- Released in lockstep with `@pluginfinity/cli@0.8.14`, `@pluginfinity/engine@0.8.14`, `pluginfinity@0.8.14` (fixed version group).

## 0.8.13

### Maintenance

- Released in lockstep with `@pluginfinity/cli@0.8.13`, `@pluginfinity/engine@0.8.13`, `pluginfinity@0.8.13` (fixed version group).

## 0.8.12

### Maintenance

- Released in lockstep with `@pluginfinity/cli@0.8.12`, `@pluginfinity/engine@0.8.12`, `pluginfinity@0.8.12` (fixed version group).

## 0.8.11

### Maintenance

- Released in lockstep with `@pluginfinity/cli@0.8.11`, `@pluginfinity/engine@0.8.11`, `pluginfinity@0.8.11` (fixed version group).

## 0.8.10

### Maintenance

- Released in lockstep with `@pluginfinity/cli@0.8.10`, `@pluginfinity/engine@0.8.10`, `pluginfinity@0.8.10` (fixed version group).

## 0.8.9

### Maintenance

- Released in lockstep with `@pluginfinity/cli@0.8.9`, `@pluginfinity/engine@0.8.9`, `pluginfinity@0.8.9` (fixed version group).

## 0.8.8

### Maintenance

- Released in lockstep with `@pluginfinity/cli@0.8.8`, `@pluginfinity/engine@0.8.8`, `pluginfinity@0.8.8` (fixed version group).

## 0.8.7

### Maintenance

- Released in lockstep with `@pluginfinity/cli@0.8.7`, `@pluginfinity/engine@0.8.7`, `pluginfinity@0.8.7` (fixed version group).

## 0.8.6

### Bug Fixes

- An async handler that rejects is now treated like a synchronous handler that throws. The hook still logs the rejection's first line to `error.log` and still fails open, or closed when asked. [#187][#187]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#187]: https://github.com/spencerbeggs/pluginfinity/pull/187

## 0.8.5

### Maintenance

- Released in lockstep with `@pluginfinity/cli@0.8.5`, `@pluginfinity/engine@0.8.5`, `pluginfinity@0.8.5` (fixed version group).

## 0.8.4

### Maintenance

- Released in lockstep with `@pluginfinity/cli@0.8.4`, `@pluginfinity/engine@0.8.4`, `pluginfinity@0.8.4` (fixed version group).

## 0.8.3

### Maintenance

- Released in lockstep with `@pluginfinity/cli@0.8.3`, `@pluginfinity/engine@0.8.3`, `pluginfinity@0.8.3` (fixed version group).

## 0.8.2

### Maintenance

- Released in lockstep with `@pluginfinity/cli@0.8.2`, `@pluginfinity/engine@0.8.2`, `pluginfinity@0.8.2` (fixed version group).

## 0.8.1

### Maintenance

- Released in lockstep with `@pluginfinity/cli@0.8.1`, `@pluginfinity/engine@0.8.1`, `pluginfinity@0.8.1` (fixed version group).

## 0.8.0

### Breaking Changes

#### The `@pluginfinity/hooks/contract` subpath is removed

- The hook contract now lives in `@pluginfinity/core/contract`, and `@pluginfinity/hooks` builds on it. The root still re-exports the whole contract, so a module hook that imports from `@pluginfinity/hooks` needs no change.

- **Migration:** replace imports from `@pluginfinity/hooks/contract` with `@pluginfinity/core/contract`, or import the same names from `@pluginfinity/hooks`. [#172][#172]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/core | dependency | added | — | 0.6.0 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#172]: https://github.com/spencerbeggs/pluginfinity/pull/172

## 0.7.4

### Maintenance

- Released in lockstep with `@pluginfinity/cli@0.7.4`, `pluginfinity@0.7.4` (fixed version group).

## 0.7.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | peerDependency | updated | ~4.1.0 | ~4.2.0 |
| effect | peerDependency | updated | ~4.1.0 | ~4.2.0 |

## 0.7.2

### Maintenance

- Released in lockstep with `@pluginfinity/cli@0.7.2`, `@pluginfinity/engine@0.7.2`, `pluginfinity@0.7.2` (fixed version group).

## 0.7.1

### Maintenance

- Released in lockstep with `@pluginfinity/cli@0.7.1`, `@pluginfinity/engine@0.7.1`, `pluginfinity@0.7.1` (fixed version group).

## 0.7.0

### Features

- Adds `@pluginfinity/hooks`, the package a TypeScript hook imports. It owns the hook contract (event and tool-input schemas, JSON Schema and Zig generators), the decision and wire encoding, and a run-time for hooks written as modules.

- `Hook.<Event>.make` builds a typed hook for each Claude Code event

- `runHook` and `main` read the event from stdin, run the hook and write its decision

- A `HookContext` gives the hook its event, environment and log

- The `@pluginfinity/hooks/testing` entry point runs a hook in a test without a host
