---
"@pluginfinity/core": minor
---

## Features

### The hook contract moves into core

`@pluginfinity/core/contract` now serves the hook contract, platform-free: the input and output schema of every hook event (`HOOK_IO`), the built-in tool inputs (`TOOL_INPUTS`), `Decision` and each host's wire format, `Facts`, `matcherApplies`, and the `hookSchemaFiles` and `hookEventsZig` generators. It imports only `effect`.

## Dependencies

Core no longer depends on `@pluginfinity/hooks`, so installing core or `@pluginfinity/targets` no longer asks for an `@effect/platform-node` peer.

| Dependency | Type | Action | From | To |
| :--- | :--- | :--- | :--- | :--- |
| @pluginfinity/hooks | dependency | removed | 0.7.4 | — |
