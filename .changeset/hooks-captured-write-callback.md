---
"@pluginfinity/hooks": patch
---

## Bug Fixes

- A module hook's handler that waits for the callback of `process.stdout.write` no longer hangs. The runner captures those writes, and now calls the callback.
