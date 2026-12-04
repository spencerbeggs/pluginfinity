---
"@pluginfinity/hooks": minor
---

## Breaking Changes

### The `@pluginfinity/hooks/contract` subpath is removed

The hook contract now lives in `@pluginfinity/core/contract`, and `@pluginfinity/hooks` builds on it. The root still re-exports the whole contract, so a module hook that imports from `@pluginfinity/hooks` needs no change.

**Migration:** replace imports from `@pluginfinity/hooks/contract` with `@pluginfinity/core/contract`, or import the same names from `@pluginfinity/hooks`.

## Dependencies

| Dependency | Type | Action | From | To |
| :--- | :--- | :--- | :--- | :--- |
| @pluginfinity/core | dependency | added | — | 0.5.4 |
