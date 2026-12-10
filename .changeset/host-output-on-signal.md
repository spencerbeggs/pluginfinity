---
"@pluginfinity/engine": patch
---

## Bug Fixes

* A host CLI, `git` or a module-hook probe that a signal ended still reports what it wrote. The new `@effected/commands` dropped the child's output from its error messages, so `HostRejected`, `ChangesUnknown` and a `load-failed` module hook now read it from `messageWithOutput()`.
