---
"pluginfinity": minor
"@pluginfinity/engine": minor
"@pluginfinity/core": minor
"@pluginfinity/targets": minor
---

## Features

A config's `claude` key now takes `userConfig`, the settings Claude Code asks the user for, written to `plugin.json` as given. A remote MCP server's `url` may be, or hold, `${user_config.KEY}`.

```ts
claude: {
  userConfig: {
    api: {
      type: "string",
      title: "API",
      description: "Which API the server uses",
      default: "https://api.example.com/mcp",
      options: ["https://api.example.com/mcp", "https://staging-api.example.com/mcp"],
    },
  },
  mcpServers: { remote: { type: "http", url: "${user_config.api}" } },
},
```

The build refuses a server field that names a setting its target does not declare, including a base server built for Copilot, and an address taken from a setting that is not a single `string` with http or https values.
