---
"@pluginfinity/engine": minor
---

## Features

* `build` bundles each `module` hook and its imports into one `.mjs` file with rolldown and runs it on node
* A module hook that is missing, fails to bundle or exceeds `maxBytes` is reported as `ModuleHookInvalid`
* A target with module hooks gets a `facts.json` carrying a `schema` version
