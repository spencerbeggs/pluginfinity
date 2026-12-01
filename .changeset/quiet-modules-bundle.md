---
"@pluginfinity/core": minor
---

## Features

* A hook entry can name a TypeScript `module`, with an optional `maxBytes` limit on the bundled file

## Refactoring

* The hook contract (event schemas, tool inputs, JSON Schema and Zig generators) moved to `@pluginfinity/hooks/contract`. `CLAUDE_HOOK_EVENTS` and `ClaudeHookEvent` are still exported from `@pluginfinity/core`.
