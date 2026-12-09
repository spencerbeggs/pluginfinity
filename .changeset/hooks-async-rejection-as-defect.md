---
"@pluginfinity/hooks": patch
---

## Bug Fixes

* An async handler that rejects is now treated like a synchronous handler that throws. The hook still logs the rejection's first line to `error.log` and still fails open, or closed when asked.
