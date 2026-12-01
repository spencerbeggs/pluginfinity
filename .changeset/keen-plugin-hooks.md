---
"pluginfinity": minor
---

## Features

### TypeScript module hooks

`pluginfinity build` now accepts a `module` hook entry. The build bundles the TypeScript file and its imports into one `.mjs` file and runs it on node, for Claude Code and GitHub Copilot alike.

```ts
hooks: {
	PreToolUse: [{ matcher: "Bash", module: "hooks/pre-tool-use/guard.ts", timeout: 10 }],
},
```
