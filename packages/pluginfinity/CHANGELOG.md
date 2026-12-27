# pluginfinity

## 0.9.4

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/bun | dependency | updated | 0.4.0 | 0.4.1 |
| @effected/cli-kit | dependency | updated | 0.45.0 | 0.45.1 |
| @effected/commands | dependency | updated | 0.31.0 | 0.31.1 |
| @effected/config-file | dependency | updated | 0.47.0 | 0.47.1 |
| @effected/env | dependency | updated | 0.16.0 | 0.16.1 |
| @effected/glob | dependency | updated | 0.28.0 | 0.28.1 |
| @effected/kit | dependency | updated | 0.26.0 | 0.26.1 |
| @effected/npm | dependency | updated | 0.42.0 | 0.42.1 |
| @effected/pnpm | dependency | updated | 0.11.0 | 0.11.1 |
| @effected/semver | dependency | updated | 0.27.0 | 0.27.1 |
| @effected/walker | dependency | updated | 0.41.0 | 0.41.1 |
| @effected/xdg | dependency | updated | 0.40.0 | 0.40.1 |
| @pluginfinity/cli | dependency | updated | 0.9.3 | 0.9.4 |
| @pluginfinity/engine | dependency | updated | 0.9.3 | 0.9.4 |
| @pluginfinity/hooks | dependency | updated | 0.9.3 | 0.9.4 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

## 0.9.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/bun | dependency | updated | 0.3.13 | 0.4.0 |
| @effected/cli-kit | dependency | updated | 0.44.1 | 0.45.0 |
| @effected/commands | dependency | updated | 0.30.1 | 0.31.0 |
| @effected/config-file | dependency | updated | 0.46.0 | 0.47.0 |
| @effected/env | dependency | updated | 0.15.1 | 0.16.0 |
| @effected/glob | dependency | updated | 0.27.2 | 0.28.0 |
| @effected/kit | dependency | updated | 0.25.0 | 0.26.0 |
| @effected/npm | dependency | updated | 0.41.4 | 0.42.0 |
| @effected/pnpm | dependency | updated | 0.10.0 | 0.11.0 |
| @effected/semver | dependency | updated | 0.26.0 | 0.27.0 |
| @effected/walker | dependency | updated | 0.40.0 | 0.41.0 |
| @effected/xdg | dependency | updated | 0.39.0 | 0.40.0 |
| @pluginfinity/cli | dependency | updated | 0.9.2 | 0.9.3 |
| @pluginfinity/engine | dependency | updated | 0.9.2 | 0.9.3 |
| @pluginfinity/hooks | dependency | updated | 0.9.2 | 0.9.3 |

[#218][#218]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#218]: https://github.com/spencerbeggs/pluginfinity/pull/218

## 0.9.2

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/bun | dependency | updated | 0.3.12 | 0.3.13 |
| @effected/cli-kit | dependency | updated | 0.44.0 | 0.44.1 |
| @effected/commands | dependency | updated | 0.30.0 | 0.30.1 |
| @effected/config-file | dependency | updated | 0.45.0 | 0.46.0 |
| @effected/npm | dependency | updated | 0.41.3 | 0.41.4 |
| @effected/pnpm | dependency | updated | 0.9.3 | 0.10.0 |
| @effected/xdg | dependency | updated | 0.38.0 | 0.39.0 |
| @pluginfinity/cli | dependency | updated | 0.9.1 | 0.9.2 |
| @pluginfinity/engine | dependency | updated | 0.9.1 | 0.9.2 |
| @pluginfinity/hooks | dependency | updated | 0.9.1 | 0.9.2 |

[#214][#214]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#214]: https://github.com/spencerbeggs/pluginfinity/pull/214

## 0.9.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | 4.2.1 | 4.2.2 |
| @pluginfinity/cli | dependency | updated | 0.9.0 | 0.9.1 |
| @pluginfinity/engine | dependency | updated | 0.9.0 | 0.9.1 |
| @pluginfinity/hooks | dependency | updated | 0.9.0 | 0.9.1 |
| effect | dependency | updated | 4.2.1 | 4.2.2 |

[#212][#212]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#212]: https://github.com/spencerbeggs/pluginfinity/pull/212

## 0.9.0

### Features

- A config's `claude` key now takes `userConfig`, the settings Claude Code asks the user for, written to `plugin.json` as given. A remote MCP server's `url` may be, or hold, `${user_config.KEY}`.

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

- The build refuses a server field that names a setting its target does not declare, including a base server built for Copilot, and an address taken from a setting that is not a single `string` with http or https values. [#209][#209]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/bun | dependency | updated | 0.3.11 | 0.3.12 |
| @effected/cli-kit | dependency | updated | 0.43.0 | 0.44.0 |
| @effected/config-file | dependency | updated | 0.44.0 | 0.45.0 |
| @effected/npm | dependency | updated | 0.41.2 | 0.41.3 |
| @effected/pnpm | dependency | updated | 0.9.2 | 0.9.3 |
| @effected/walker | dependency | updated | 0.39.0 | 0.40.0 |
| @effected/xdg | dependency | updated | 0.37.0 | 0.38.0 |
| @pluginfinity/cli | dependency | updated | 0.8.14 | 0.9.0 |
| @pluginfinity/core | dependency | updated | 0.6.0 | 0.7.0 |
| @pluginfinity/engine | dependency | updated | 0.8.14 | 0.9.0 |
| @pluginfinity/hooks | dependency | updated | 0.8.14 | 0.9.0 |
| @pluginfinity/targets | dependency | updated | 0.5.6 | 0.6.0 |

[#210][#210]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#209]: https://github.com/spencerbeggs/pluginfinity/pull/209

[#210]: https://github.com/spencerbeggs/pluginfinity/pull/210

## 0.8.14

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/bun | dependency | updated | 0.3.10 | 0.3.11 |
| @effected/cli-kit | dependency | updated | 0.42.3 | 0.43.0 |
| @effected/commands | dependency | updated | 0.29.0 | 0.30.0 |
| @effected/config-file | dependency | updated | 0.43.2 | 0.44.0 |
| @effected/glob | dependency | updated | 0.27.1 | 0.27.2 |
| @effected/npm | dependency | updated | 0.41.1 | 0.41.2 |
| @effected/pnpm | dependency | updated | 0.9.1 | 0.9.2 |
| @effected/walker | dependency | updated | 0.38.1 | 0.39.0 |
| @effected/xdg | dependency | updated | 0.36.2 | 0.37.0 |
| @pluginfinity/cli | dependency | updated | 0.8.13 | 0.8.14 |
| @pluginfinity/engine | dependency | updated | 0.8.13 | 0.8.14 |
| @pluginfinity/hooks | dependency | updated | 0.8.13 | 0.8.14 |

[#206][#206]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#206]: https://github.com/spencerbeggs/pluginfinity/pull/206

## 0.8.13

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/config-file | dependency | updated | 0.43.1 | 0.43.2 |
| @effected/xdg | dependency | updated | 0.36.1 | 0.36.2 |
| @pluginfinity/cli | dependency | updated | 0.8.12 | 0.8.13 |
| @pluginfinity/engine | dependency | updated | 0.8.12 | 0.8.13 |
| @pluginfinity/hooks | dependency | updated | 0.8.12 | 0.8.13 |

[#203][#203]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#203]: https://github.com/spencerbeggs/pluginfinity/pull/203

## 0.8.12

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/bun | dependency | updated | 0.3.7 | 0.3.10 |
| @effected/cli-kit | dependency | updated | 0.42.2 | 0.42.3 |
| @effected/config-file | dependency | updated | 0.43.0 | 0.43.1 |
| @effected/glob | dependency | updated | 0.27.0 | 0.27.1 |
| @effected/npm | dependency | updated | 0.40.3 | 0.41.1 |
| @effected/pnpm | dependency | updated | 0.8.0 | 0.9.1 |
| @effected/walker | dependency | updated | 0.38.0 | 0.38.1 |
| @effected/xdg | dependency | updated | 0.36.0 | 0.36.1 |
| @pluginfinity/cli | dependency | updated | 0.8.11 | 0.8.12 |
| @pluginfinity/engine | dependency | updated | 0.8.11 | 0.8.12 |
| @pluginfinity/hooks | dependency | updated | 0.8.11 | 0.8.12 |

[#201][#201]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#201]: https://github.com/spencerbeggs/pluginfinity/pull/201

## 0.8.11

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/bun | dependency | updated | 0.3.6 | 0.3.7 |
| @effected/cli-kit | dependency | updated | 0.42.0 | 0.42.2 |
| @effected/commands | dependency | updated | 0.28.0 | 0.29.0 |
| @effected/config-file | dependency | updated | 0.42.0 | 0.43.0 |
| @effected/kit | dependency | updated | 0.24.0 | 0.25.0 |
| @effected/npm | dependency | updated | 0.40.2 | 0.40.3 |
| @effected/pnpm | dependency | updated | 0.7.2 | 0.8.0 |
| @effected/xdg | dependency | updated | 0.35.0 | 0.36.0 |
| @pluginfinity/cli | dependency | updated | 0.8.10 | 0.8.11 |
| @pluginfinity/engine | dependency | updated | 0.8.10 | 0.8.11 |
| @pluginfinity/hooks | dependency | updated | 0.8.10 | 0.8.11 |

[#199][#199]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#199]: https://github.com/spencerbeggs/pluginfinity/pull/199

## 0.8.10

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/bun | dependency | updated | 0.3.4 | 0.3.6 |
| @effected/cli-kit | dependency | updated | 0.41.3 | 0.42.0 |
| @effected/commands | dependency | updated | 0.27.0 | 0.28.0 |
| @effected/config-file | dependency | updated | 0.41.1 | 0.42.0 |
| @effected/glob | dependency | updated | 0.26.1 | 0.27.0 |
| @effected/kit | dependency | updated | 0.23.0 | 0.24.0 |
| @effected/npm | dependency | updated | 0.40.0 | 0.40.2 |
| @effected/pnpm | dependency | updated | 0.7.0 | 0.7.2 |
| @effected/walker | dependency | updated | 0.37.1 | 0.38.0 |
| @effected/xdg | dependency | updated | 0.34.1 | 0.35.0 |
| @pluginfinity/cli | dependency | updated | 0.8.9 | 0.8.10 |
| @pluginfinity/engine | dependency | updated | 0.8.9 | 0.8.10 |
| @pluginfinity/hooks | dependency | updated | 0.8.9 | 0.8.10 |

[#197][#197]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#197]: https://github.com/spencerbeggs/pluginfinity/pull/197

## 0.8.9

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/bun | dependency | updated | 0.3.3 | 0.3.4 |
| @effected/cli-kit | dependency | updated | 0.41.2 | 0.41.3 |
| @effected/config-file | dependency | updated | 0.41.0 | 0.41.1 |
| @effected/env | dependency | updated | 0.15.0 | 0.15.1 |
| @effected/glob | dependency | updated | 0.26.0 | 0.26.1 |
| @effected/kit | dependency | updated | 0.22.0 | 0.23.0 |
| @effected/npm | dependency | updated | 0.39.0 | 0.40.0 |
| @effected/pnpm | dependency | updated | 0.6.0 | 0.7.0 |
| @effected/walker | dependency | updated | 0.37.0 | 0.37.1 |
| @effected/xdg | dependency | updated | 0.34.0 | 0.34.1 |
| @pluginfinity/cli | dependency | updated | 0.8.8 | 0.8.9 |
| @pluginfinity/engine | dependency | updated | 0.8.8 | 0.8.9 |
| @pluginfinity/hooks | dependency | updated | 0.8.8 | 0.8.9 |

[#195][#195]

### Thanks

Thanks to [@spencerbeggs](https://github.com/apps/spencerbeggs) for their contributions!

[#195]: https://github.com/spencerbeggs/pluginfinity/pull/195

## 0.8.8

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/bun | dependency | updated | 0.3.2 | 0.3.3 |
| @effected/cli-kit | dependency | updated | 0.41.1 | 0.41.2 |
| @effected/commands | dependency | updated | 0.26.0 | 0.27.0 |
| @effected/npm | dependency | updated | 0.38.1 | 0.39.0 |
| @effected/pnpm | dependency | updated | 0.5.1 | 0.6.0 |
| @pluginfinity/cli | dependency | updated | 0.8.7 | 0.8.8 |
| @pluginfinity/engine | dependency | updated | 0.8.7 | 0.8.8 |
| @pluginfinity/hooks | dependency | updated | 0.8.7 | 0.8.8 |

[#192][#192]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#192]: https://github.com/spencerbeggs/pluginfinity/pull/192

## 0.8.7

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/bun | dependency | updated | 0.3.1 | 0.3.2 |
| @effected/cli-kit | dependency | updated | 0.41.0 | 0.41.1 |
| @pluginfinity/cli | dependency | updated | 0.8.6 | 0.8.7 |
| @pluginfinity/engine | dependency | updated | 0.8.6 | 0.8.7 |
| @pluginfinity/hooks | dependency | updated | 0.8.6 | 0.8.7 |

[#189][#189]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#189]: https://github.com/spencerbeggs/pluginfinity/pull/189

## 0.8.6

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/cli-kit | dependency | updated | 0.40.0 | 0.41.0 |
| @effected/config-file | dependency | updated | 0.40.0 | 0.41.0 |
| @effected/glob | dependency | updated | 0.25.0 | 0.26.0 |
| @effected/npm | dependency | updated | 0.38.0 | 0.38.1 |
| @effected/pnpm | dependency | updated | 0.5.0 | 0.5.1 |
| @effected/walker | dependency | updated | 0.36.0 | 0.37.0 |
| @effected/xdg | dependency | updated | 0.33.0 | 0.34.0 |
| @pluginfinity/cli | dependency | updated | 0.8.5 | 0.8.6 |
| @pluginfinity/engine | dependency | updated | 0.8.5 | 0.8.6 |
| @pluginfinity/hooks | dependency | updated | 0.8.5 | 0.8.6 |

[#187][#187]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#187]: https://github.com/spencerbeggs/pluginfinity/pull/187

## 0.8.5

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/bun | dependency | updated | 0.3.0 | 0.3.1 |
| @effected/cli-kit | dependency | updated | 0.39.1 | 0.40.0 |
| @effected/config-file | dependency | updated | 0.39.0 | 0.40.0 |
| @effected/kit | dependency | updated | 0.21.0 | 0.22.0 |
| @effected/npm | dependency | updated | 0.37.2 | 0.38.0 |
| @effected/pnpm | dependency | updated | 0.4.2 | 0.5.0 |
| @effected/xdg | dependency | updated | 0.32.0 | 0.33.0 |
| @pluginfinity/cli | dependency | updated | 0.8.4 | 0.8.5 |
| @pluginfinity/engine | dependency | updated | 0.8.4 | 0.8.5 |
| @pluginfinity/hooks | dependency | updated | 0.8.4 | 0.8.5 |

[#184][#184]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#184]: https://github.com/spencerbeggs/pluginfinity/pull/184

## 0.8.4

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | 4.2.0 | 4.2.1 |
| @effected/cli-kit | dependency | updated | 0.39.0 | 0.39.1 |
| @effected/kit | dependency | updated | 0.20.0 | 0.21.0 |
| @pluginfinity/cli | dependency | updated | 0.8.3 | 0.8.4 |
| @pluginfinity/engine | dependency | updated | 0.8.3 | 0.8.4 |
| @pluginfinity/hooks | dependency | updated | 0.8.3 | 0.8.4 |
| effect | dependency | updated | 4.2.0 | 4.2.1 |

[#182][#182]

### Thanks

Thanks to [@spencerbeggs](https://github.com/apps/spencerbeggs) for their contributions!

[#182]: https://github.com/spencerbeggs/pluginfinity/pull/182

## 0.8.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/cli-kit | dependency | updated | 0.38.0 | 0.39.0 |
| @effected/commands | dependency | updated | 0.25.0 | 0.26.0 |
| @effected/config-file | dependency | updated | 0.38.0 | 0.39.0 |
| @effected/kit | dependency | updated | 0.19.0 | 0.20.0 |
| @effected/npm | dependency | updated | 0.37.1 | 0.37.2 |
| @effected/pnpm | dependency | updated | 0.4.1 | 0.4.2 |
| @effected/xdg | dependency | updated | 0.31.0 | 0.32.0 |
| @pluginfinity/cli | dependency | updated | 0.8.2 | 0.8.3 |
| @pluginfinity/engine | dependency | updated | 0.8.2 | 0.8.3 |
| @pluginfinity/hooks | dependency | updated | 0.8.2 | 0.8.3 |

[#180][#180]

### Thanks

Thanks to [@spencerbeggs](https://github.com/apps/spencerbeggs) for their contributions!

[#180]: https://github.com/spencerbeggs/pluginfinity/pull/180

## 0.8.2

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/cli-kit | dependency | updated | 0.37.0 | 0.38.0 |
| @effected/commands | dependency | updated | 0.24.0 | 0.25.0 |
| @effected/config-file | dependency | updated | 0.37.0 | 0.38.0 |
| @effected/kit | dependency | updated | 0.18.0 | 0.19.0 |
| @effected/npm | dependency | updated | 0.37.0 | 0.37.1 |
| @effected/pnpm | dependency | updated | 0.4.0 | 0.4.1 |
| @effected/walker | dependency | updated | 0.35.0 | 0.36.0 |
| @effected/xdg | dependency | updated | 0.30.0 | 0.31.0 |
| @pluginfinity/cli | dependency | updated | 0.8.1 | 0.8.2 |
| @pluginfinity/engine | dependency | updated | 0.8.1 | 0.8.2 |
| @pluginfinity/hooks | dependency | updated | 0.8.1 | 0.8.2 |

[#177][#177]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#177]: https://github.com/spencerbeggs/pluginfinity/pull/177

## 0.8.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/bun | dependency | updated | 0.2.0 | 0.3.0 |
| @effected/cli-kit | dependency | updated | 0.36.0 | 0.37.0 |
| @effected/commands | dependency | updated | 0.23.0 | 0.24.0 |
| @effected/config-file | dependency | updated | 0.36.0 | 0.37.0 |
| @effected/env | dependency | updated | 0.14.0 | 0.15.0 |
| @effected/glob | dependency | updated | 0.24.0 | 0.25.0 |
| @effected/kit | dependency | updated | 0.17.0 | 0.18.0 |
| @effected/npm | dependency | updated | 0.36.0 | 0.37.0 |
| @effected/pnpm | dependency | updated | 0.3.0 | 0.4.0 |
| @effected/semver | dependency | updated | 0.25.0 | 0.26.0 |
| @effected/walker | dependency | updated | 0.34.0 | 0.35.0 |
| @effected/xdg | dependency | updated | 0.29.0 | 0.30.0 |
| @pluginfinity/cli | dependency | updated | 0.8.0 | 0.8.1 |
| @pluginfinity/engine | dependency | updated | 0.8.0 | 0.8.1 |
| @pluginfinity/hooks | dependency | updated | 0.8.0 | 0.8.1 |

[#175][#175]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#175]: https://github.com/spencerbeggs/pluginfinity/pull/175

## 0.8.0

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/cli | dependency | updated | 0.7.4 | 0.8.0 |
| @pluginfinity/core | dependency | updated | 0.5.4 | 0.6.0 |
| @pluginfinity/engine | dependency | updated | 0.7.4 | 0.8.0 |
| @pluginfinity/hooks | dependency | updated | 0.7.4 | 0.8.0 |
| @pluginfinity/targets | dependency | updated | 0.5.5 | 0.5.6 |

## 0.7.4

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/cli-kit | dependency | updated | 0.35.0 | 0.36.0 |
| @effected/env | dependency | updated | 0.13.0 | 0.14.0 |
| @pluginfinity/cli | dependency | updated | 0.7.3 | 0.7.4 |
| @pluginfinity/core | dependency | updated | 0.5.3 | 0.5.4 |
| @pluginfinity/engine | dependency | updated | 0.7.3 | 0.7.4 |
| @pluginfinity/hooks | dependency | updated | 0.7.3 | 0.7.4 |
| @pluginfinity/targets | dependency | updated | 0.5.4 | 0.5.5 |

[#170][#170]

### Thanks

Thanks to [@spencerbeggs](https://github.com/apps/spencerbeggs) for their contributions!

[#170]: https://github.com/spencerbeggs/pluginfinity/pull/170

## 0.7.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | 4.1.7 | 4.2.0 |
| @effected/bun | dependency | updated | 0.1.0 | 0.2.0 |
| @effected/cli-kit | dependency | updated | 0.34.1 | 0.35.0 |
| @effected/commands | dependency | updated | 0.22.0 | 0.23.0 |
| @effected/config-file | dependency | updated | 0.35.0 | 0.36.0 |
| @effected/env | dependency | updated | 0.12.0 | 0.13.0 |
| @effected/glob | dependency | updated | 0.23.2 | 0.24.0 |
| @effected/kit | dependency | updated | 0.16.0 | 0.17.0 |
| @effected/npm | dependency | updated | 0.35.1 | 0.36.0 |
| @effected/pnpm | dependency | updated | 0.2.0 | 0.3.0 |
| @effected/semver | dependency | updated | 0.24.0 | 0.25.0 |
| @effected/walker | dependency | updated | 0.33.0 | 0.34.0 |
| @effected/xdg | dependency | updated | 0.28.0 | 0.29.0 |
| @pluginfinity/cli | dependency | updated | 0.7.2 | 0.7.3 |
| @pluginfinity/core | dependency | updated | 0.5.2 | 0.5.3 |
| @pluginfinity/engine | dependency | updated | 0.7.2 | 0.7.3 |
| @pluginfinity/hooks | dependency | updated | 0.7.2 | 0.7.3 |
| @pluginfinity/targets | dependency | updated | 0.5.3 | 0.5.4 |
| effect | dependency | updated | 4.1.7 | 4.2.0 |

## 0.7.2

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/cli | dependency | updated | 0.7.1 | 0.7.2 |
| @pluginfinity/core | dependency | updated | 0.5.1 | 0.5.2 |
| @pluginfinity/engine | dependency | updated | 0.7.1 | 0.7.2 |
| @pluginfinity/hooks | dependency | updated | 0.7.1 | 0.7.2 |
| @pluginfinity/targets | dependency | updated | 0.5.2 | 0.5.3 |
| jiti | dependency | updated | ^2.6.1 | ^2.7.0 |

## 0.7.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/glob | dependency | updated | 0.23.1 | 0.23.2 |
| @pluginfinity/cli | dependency | updated | 0.7.0 | 0.7.1 |
| @pluginfinity/core | dependency | updated | 0.5.0 | 0.5.1 |
| @pluginfinity/engine | dependency | updated | 0.7.0 | 0.7.1 |
| @pluginfinity/hooks | dependency | updated | 0.7.0 | 0.7.1 |
| @pluginfinity/targets | dependency | updated | 0.5.1 | 0.5.2 |

## 0.7.0

### Features

#### TypeScript module hooks

- `pluginfinity build` now accepts a `module` hook entry. The build bundles the TypeScript file and its imports into one `.mjs` file and runs it on node, for Claude Code and GitHub Copilot alike.

```ts
hooks: {
	PreToolUse: [{ matcher: "Bash", module: "hooks/pre-tool-use/guard.ts", timeout: 10 }],
},
```

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/cli | dependency | updated | 0.6.0 | 0.7.0 |
| @pluginfinity/core | dependency | updated | 0.4.0 | 0.5.0 |
| @pluginfinity/engine | dependency | updated | 0.6.0 | 0.7.0 |
| @pluginfinity/targets | dependency | updated | 0.5.0 | 0.5.1 |
| @pluginfinity/hooks | dependency | added | — | 0.7.0 |

## 0.6.0

### Features

- `pluginfinity build` and `validate` take `--report`, which prints every budget count, and report four more notes: a broken relative link, an unexpanded skill directory token, a long agent description and a preloaded user-only skill. `pluginfinity lint` takes `--changed`, gives each finding's sentence and each file's density, and honours `pluginfinity:lint-off` markers.

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/cli-kit | dependency | updated | 0.34.0 | 0.34.1 |
| @effected/config-file | dependency | updated | 0.34.0 | 0.35.0 |
| @effected/kit | dependency | updated | 0.15.0 | 0.16.0 |
| @effected/xdg | dependency | updated | 0.27.0 | 0.28.0 |
| @pluginfinity/cli | dependency | updated | 0.5.1 | 0.6.0 |
| @pluginfinity/engine | dependency | updated | 0.5.1 | 0.6.0 |

## 0.5.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/config-file | dependency | updated | 0.33.0 | 0.34.0 |
| @effected/pnpm | dependency | updated | 0.1.4 | 0.2.0 |
| @effected/xdg | dependency | updated | 0.26.0 | 0.27.0 |
| @pluginfinity/cli | dependency | updated | 0.5.0 | 0.5.1 |
| @pluginfinity/engine | dependency | updated | 0.5.0 | 0.5.1 |

## 0.5.0

### Features

- Adds the `pluginfinity lint` command and the budget build notes (`description-long`, `body-long`, `preload-over-budget`, `listing-over-budget`, `skills-over-budget`).
- Copilot builds keep an agent's `skills` field instead of appending a `## Skills` section to the agent body.

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/cli | dependency | updated | 0.4.3 | 0.5.0 |
| @pluginfinity/engine | dependency | updated | 0.4.3 | 0.5.0 |
| @pluginfinity/targets | dependency | updated | 0.4.0 | 0.5.0 |

## 0.4.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/cli-kit | dependency | updated | 0.33.1 | 0.34.0 |
| @effected/config-file | dependency | updated | 0.32.0 | 0.33.0 |
| @effected/pnpm | dependency | updated | 0.1.3 | 0.1.4 |
| @effected/walker | dependency | updated | 0.32.0 | 0.33.0 |
| @effected/xdg | dependency | updated | 0.25.0 | 0.26.0 |
| @pluginfinity/cli | dependency | updated | 0.4.2 | 0.4.3 |
| @pluginfinity/engine | dependency | updated | 0.4.2 | 0.4.3 |

## 0.4.2

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/cli-kit | dependency | updated | 0.33.0 | 0.33.1 |
| @effected/config-file | dependency | updated | 0.31.1 | 0.32.0 |
| @effected/kit | dependency | updated | 0.14.0 | 0.15.0 |
| @effected/xdg | dependency | updated | 0.24.0 | 0.25.0 |
| @pluginfinity/cli | dependency | updated | 0.4.1 | 0.4.2 |
| @pluginfinity/engine | dependency | updated | 0.4.1 | 0.4.2 |

## 0.4.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | 4.1.5 | 4.1.7 |
| @effected/cli-kit | dependency | updated | 0.30.1 | 0.33.0 |
| @effected/config-file | dependency | updated | 0.29.0 | 0.31.1 |
| @effected/pnpm | dependency | updated | 0.1.1 | 0.1.3 |
| @effected/walker | dependency | updated | 0.30.0 | 0.32.0 |
| @effected/xdg | dependency | updated | 0.22.0 | 0.24.0 |
| @pluginfinity/cli | dependency | updated | 0.4.0 | 0.4.1 |
| @pluginfinity/engine | dependency | updated | 0.4.0 | 0.4.1 |
| effect | dependency | updated | 4.1.5 | 4.1.7 |

## 0.4.0

### Features

#### Native hooks

- A hook entry can now run a prebuilt native program instead of a bash script:

```ts
hooks: {
  PreToolUse: [{ matcher: "Bash", binary: "hooks/bin/guard", timeout: 5, failClosed: true }],
}
```

- `binary` is a path prefix. The build ships every `<binary>-<os>-<arch>` file beside it, named for what `uname -s` and `uname -m` print (`guard-Darwin-arm64`, `guard-Linux-x86_64`, `guard-Windows-x86_64.exe`), and writes each host a command that runs the one for the machine. A prefix with no platform file, or a platform file without its executable bit, fails the build. Each target with a binary hook also gets `lib/pluginfinity/facts.json`, holding the host's tool names, the components the build ships and the declared session variables.

- The repository is now also a Zig package, `pluginfinity_hooks`, for writing those programs. It reads either host's input, answers in either host's shape, and matches the bash hook library on fail policy, logging, run-time matchers and session env. `addHooks` in a plugin's `build.zig` builds every hook for macOS, Linux and Windows at about 200 KB each.

#### More hook handlers and entry fields

- `http`, `mcpTool`, `prompt` and `agent` entries, written as Claude Code's `http`, `mcp_tool`, `prompt` and `agent` handlers. An `mcpTool` that names one of the plugin's own servers is given the plugin's scope.
- `if`, `statusMessage`, `async` and `asyncRewake` on an entry, and `shell` on a `command` entry.
- `hook_rewake "<message>"` in the hook library wakes the agent from an `asyncRewake` hook.
- The plugin's `description` is written at the top of Claude Code's hooks file.
- Copilot runs command hooks only: another handler fails its build unless the entry sets `fallback: "omit"`, and a field its hooks file has no place for is left out with a `hook-field-dropped` note.
- The build rejects an `if` on an event that never evaluates it, a handler an event does not run, and `failClosed` on a background, `prompt` or `agent` hook.

#### Hook event schemas

- `@pluginfinity/core` exports `HOOK_IO`, the input and output schema of every Claude Code hook event, and `TOOL_INPUTS`, the `tool_input` of each built-in tool. `hookSchemaFiles()` renders them as JSON Schema documents and `hookEventsZig()` as Zig types.

#### Hook library

- `PreSkillShellCommand` is a valid event.
- `hook_deny`, `hook_allow` and `hook_ask` answer `PreModelSwitch` on Claude Code, and `hook_deny` answers `PreSkillShellCommand`.
- `hook_block` is honoured on `TaskCompleted`, `TeammateIdle`, `PreSkillShellCommand`, `Elicitation` and `ElicitationResult`.
- A `failClosed` entry is also written with Claude Code's `onFailure: "block"`, so a hook that cannot start, times out or prints unreadable output stops the action too.

### Bug Fixes

- `hook_system_message` no longer sends a message on the ten events where Claude Code discards it, such as `Setup`, `StopFailure` and `PostCompact`. It answers with a no-op there, and the build notes a script that relies on it.
- A matcher written as a comma list, such as `startup, resume`, is now read as Claude Code reads it where the library applies matchers, and is widened for Copilot's `new` session source.
- A crashing `failClosed` hook no longer blocks on `TaskCompleted` or `TeammateIdle`, where a block would keep a teammate working on a hook it cannot repair.

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/cli | dependency | updated | 0.3.25 | 0.4.0 |
| @pluginfinity/core | dependency | updated | 0.3.3 | 0.4.0 |
| @pluginfinity/engine | dependency | updated | 0.3.23 | 0.4.0 |
| @pluginfinity/targets | dependency | updated | 0.3.3 | 0.4.0 |

## 0.3.25

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/glob | dependency | updated | 0.23.0 | 0.23.1 |
| @pluginfinity/cli | dependency | updated | 0.3.24 | 0.3.25 |
| @pluginfinity/engine | dependency | updated | 0.3.22 | 0.3.23 |

## 0.3.24

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/cli | dependency | updated | 0.3.23 | 0.3.24 |
| @pluginfinity/engine | dependency | updated | 0.3.21 | 0.3.22 |

## 0.3.23

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/cli | dependency | updated | 0.3.22 | 0.3.23 |
| @pluginfinity/engine | dependency | updated | 0.3.20 | 0.3.21 |

## 0.3.22

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | 4.1.4 | 4.1.5 |
| @effected/cli-kit | dependency | updated | 0.30.0 | 0.30.1 |
| @pluginfinity/cli | dependency | updated | 0.3.21 | 0.3.22 |
| @pluginfinity/engine | dependency | updated | 0.3.19 | 0.3.20 |
| effect | dependency | updated | 4.1.4 | 4.1.5 |

## 0.3.21

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/cli-kit | dependency | updated | 0.29.1 | 0.30.0 |
| @effected/config-file | dependency | updated | 0.28.0 | 0.29.0 |
| @effected/glob | dependency | updated | 0.22.0 | 0.23.0 |
| @effected/npm | dependency | updated | 0.35.0 | 0.35.1 |
| @effected/pnpm | dependency | updated | 0.1.0 | 0.1.1 |
| @effected/walker | dependency | updated | 0.29.0 | 0.30.0 |
| @effected/xdg | dependency | updated | 0.21.0 | 0.22.0 |
| @pluginfinity/cli | dependency | updated | 0.3.20 | 0.3.21 |
| @pluginfinity/engine | dependency | updated | 0.3.18 | 0.3.19 |

## 0.3.20

### Bug Fixes

- `pluginfinity doctor` now detects the package manager with `@effected/workspaces`. It still searches from the config up to the directory holding `.git`, but a `devEngines.packageManager` or `packageManager` field in `package.json` now names the manager even without a lockfile. A yarn project is still reported as yarn. A `bun.lock` alone no longer names bun unless `package.json` also declares bun.

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/cli-kit | dependency | updated | 0.29.0 | 0.29.1 |
| @effected/commands | dependency | updated | 0.21.0 | 0.22.0 |
| @pluginfinity/cli | dependency | updated | 0.3.19 | 0.3.20 |
| @pluginfinity/engine | dependency | updated | 0.3.17 | 0.3.18 |
| @effected/bun | dependency | added | — | 0.1.0 |
| @effected/npm | dependency | added | — | 0.35.0 |
| @effected/pnpm | dependency | added | — | 0.1.0 |

## 0.3.19

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/cli-kit | dependency | updated | 0.28.2 | 0.29.0 |
| @effected/config-file | dependency | updated | 0.27.1 | 0.28.0 |
| @effected/glob | dependency | updated | 0.21.0 | 0.22.0 |
| @effected/walker | dependency | updated | 0.28.0 | 0.29.0 |
| @effected/xdg | dependency | updated | 0.20.1 | 0.21.0 |
| @pluginfinity/cli | dependency | updated | 0.3.18 | 0.3.19 |
| @pluginfinity/engine | dependency | updated | 0.3.16 | 0.3.17 |

## 0.3.18

### Build System

- pluginfinity now pins Effect and every `@effected/*` package it runs on to an exact version, across the CLI and the build engine as well as the `pluginfinity` package itself. Installing pluginfinity in a project that uses a different Effect or `@effected` release no longer lets a newer kit patch slip into pluginfinity's own copies. Each pluginfinity version now runs exactly the kit it was tested with, beside whatever versions the project uses.

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | 4.1.3 | 4.1.4 |
| @effected/cli-kit | dependency | updated | ^0.28.1 | 0.28.2 |
| @effected/commands | dependency | updated | ^0.21.0 | 0.21.0 |
| @effected/config-file | dependency | updated | ^0.27.1 | 0.27.1 |
| @effected/env | dependency | updated | ^0.12.0 | 0.12.0 |
| @effected/glob | dependency | updated | ^0.21.0 | 0.21.0 |
| @effected/kit | dependency | updated | ^0.14.0 | 0.14.0 |
| @effected/semver | dependency | updated | ^0.24.0 | 0.24.0 |
| @effected/walker | dependency | updated | ^0.28.0 | 0.28.0 |
| @effected/xdg | dependency | updated | ^0.20.1 | 0.20.1 |
| @pluginfinity/cli | dependency | updated | 0.3.17 | 0.3.18 |
| @pluginfinity/engine | dependency | updated | 0.3.15 | 0.3.16 |
| effect | dependency | updated | 4.1.3 | 4.1.4 |

## 0.3.17

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/cli-kit | dependency | updated | ^0.28.0 | ^0.28.1 |
| @effected/config-file | dependency | updated | ^0.27.0 | ^0.27.1 |
| @effected/walker | dependency | updated | ^0.27.0 | ^0.28.0 |
| @effected/xdg | dependency | updated | ^0.20.0 | ^0.20.1 |
| @pluginfinity/cli | dependency | updated | 0.3.16 | 0.3.17 |
| @pluginfinity/engine | dependency | updated | 0.3.14 | 0.3.15 |

## 0.3.16

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | ~4.1.2 | 4.1.3 |
| @effected/cli-kit | dependency | updated | ^0.27.1 | ^0.28.0 |
| @effected/commands | dependency | updated | ^0.20.0 | ^0.21.0 |
| @effected/config-file | dependency | updated | ^0.26.0 | ^0.27.0 |
| @effected/env | dependency | updated | ^0.11.0 | ^0.12.0 |
| @effected/glob | dependency | updated | ^0.20.0 | ^0.21.0 |
| @effected/kit | dependency | updated | ^0.13.0 | ^0.14.0 |
| @effected/semver | dependency | updated | ^0.22.0 | ^0.24.0 |
| @effected/walker | dependency | updated | ^0.26.0 | ^0.27.0 |
| @effected/xdg | dependency | updated | ^0.19.2 | ^0.20.0 |
| @pluginfinity/cli | dependency | updated | 0.3.15 | 0.3.16 |
| @pluginfinity/core | dependency | updated | 0.3.2 | 0.3.3 |
| @pluginfinity/engine | dependency | updated | 0.3.13 | 0.3.14 |
| @pluginfinity/targets | dependency | updated | 0.3.2 | 0.3.3 |
| effect | dependency | updated | ~4.1.2 | 4.1.3 |

[#83][#83]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#83]: https://github.com/spencerbeggs/pluginfinity/pull/83

## 0.3.15

### Build System

- The package is now built with `effected package build` instead of `@savvy-web/bundler`. The published files, exports and dependencies are unchanged. The `pluginfinity` bin registers tsx only when it runs from TypeScript source inside this repository's workspace. In an installed package that branch never runs, and `--version` still reports the release version. [#80][#80]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/cli-kit | dependency | updated | ^0.27.0 | ^0.27.1 |
| @effected/config-file | dependency | updated | ^0.25.0 | ^0.26.0 |
| @effected/glob | dependency | updated | ^0.19.0 | ^0.20.0 |
| @effected/walker | dependency | updated | ^0.25.1 | ^0.26.0 |
| @effected/xdg | dependency | updated | ^0.19.1 | ^0.19.2 |
| @pluginfinity/cli | dependency | updated | 0.3.14 | 0.3.15 |
| @pluginfinity/engine | dependency | updated | 0.3.12 | 0.3.13 |

[#80][#80]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#80]: https://github.com/spencerbeggs/pluginfinity/pull/80

## 0.3.14

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/cli-kit | dependency | updated | ^0.26.0 | ^0.27.0 |
| @effected/config-file | dependency | updated | ^0.24.0 | ^0.25.0 |
| @effected/env | dependency | updated | ^0.10.0 | ^0.11.0 |
| @effected/glob | dependency | updated | ^0.18.0 | ^0.19.0 |
| @effected/kit | dependency | updated | ^0.12.0 | ^0.13.0 |
| @effected/semver | dependency | updated | ^0.21.0 | ^0.22.0 |
| @effected/walker | dependency | updated | ^0.25.0 | ^0.25.1 |
| @effected/xdg | dependency | updated | ^0.19.0 | ^0.19.1 |
| @pluginfinity/cli | dependency | updated | 0.3.13 | 0.3.14 |
| @pluginfinity/engine | dependency | updated | 0.3.11 | 0.3.12 |

[#74][#74]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#74]: https://github.com/spencerbeggs/pluginfinity/pull/74

## 0.3.13

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/cli | dependency | removed | ^0.25.0 | — |
| @effected/engine | dependency | removed | ^0.11.0 | — |
| @effect/platform-node | dependency | updated | ~4.1.1 | ~4.1.2 |
| @effected/commands | dependency | updated | ^0.19.0 | ^0.20.0 |
| @effected/config-file | dependency | updated | ^0.23.0 | ^0.24.0 |
| @effected/env | dependency | updated | ^0.9.0 | ^0.10.0 |
| @effected/glob | dependency | updated | ^0.17.0 | ^0.18.0 |
| @effected/semver | dependency | updated | ^0.20.0 | ^0.21.0 |
| @effected/walker | dependency | updated | ^0.24.0 | ^0.25.0 |
| @effected/xdg | dependency | updated | ^0.18.0 | ^0.19.0 |
| @pluginfinity/cli | dependency | updated | 0.3.12 | 0.3.13 |
| @pluginfinity/core | dependency | updated | 0.3.1 | 0.3.2 |
| @pluginfinity/engine | dependency | updated | 0.3.10 | 0.3.11 |
| @pluginfinity/targets | dependency | updated | 0.3.1 | 0.3.2 |
| effect | dependency | updated | ~4.1.1 | ~4.1.2 |
| @effected/cli-kit | dependency | added | — | ^0.26.0 |
| @effected/kit | dependency | added | — | ^0.12.0 |

[#71][#71]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#71]: https://github.com/spencerbeggs/pluginfinity/pull/71

## 0.3.12

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | ^4.0.7 | ~4.1.1 |
| @effected/cli | dependency | updated | ^0.24.0 | ^0.25.0 |
| @effected/commands | dependency | updated | ^0.18.0 | ^0.19.0 |
| @effected/config-file | dependency | updated | ^0.22.0 | ^0.23.0 |
| @effected/engine | dependency | updated | ^0.10.0 | ^0.11.0 |
| @effected/env | dependency | updated | ^0.7.0 | ^0.9.0 |
| @effected/glob | dependency | updated | ^0.16.0 | ^0.17.0 |
| @effected/semver | dependency | updated | ^0.19.0 | ^0.20.0 |
| @effected/walker | dependency | updated | ^0.22.0 | ^0.24.0 |
| @effected/xdg | dependency | updated | ^0.17.0 | ^0.18.0 |
| @pluginfinity/cli | dependency | updated | 0.3.11 | 0.3.12 |
| @pluginfinity/core | dependency | updated | 0.3.0 | 0.3.1 |
| @pluginfinity/engine | dependency | updated | 0.3.9 | 0.3.10 |
| @pluginfinity/targets | dependency | updated | 0.3.0 | 0.3.1 |
| effect | dependency | updated | ^4.0.7 | ~4.1.1 |

[#68][#68]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#68]: https://github.com/spencerbeggs/pluginfinity/pull/68

## 0.3.11

### Bug Fixes

- `pluginfinity logs` now finds the state directory by the same rule the plugin scripts use to write their logs: `${XDG_STATE_HOME:-${HOME:-/nonexistent}/.local/state}`. With `HOME` empty or unset, `logs` reads `/nonexistent/.local/state`, where the scripts write, instead of falling back to the operating system's home directory. Closes #58. [#65][#65]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | ^4.0.6 | ^4.0.7 |
| @effected/cli | dependency | updated | ^0.23.0 | ^0.24.0 |
| @effected/commands | dependency | updated | ^0.17.0 | ^0.18.0 |
| @effected/config-file | dependency | updated | ^0.21.0 | ^0.22.0 |
| @effected/engine | dependency | updated | ^0.9.0 | ^0.10.0 |
| @effected/env | dependency | updated | ^0.6.0 | ^0.7.0 |
| @effected/glob | dependency | updated | ^0.15.0 | ^0.16.0 |
| @effected/semver | dependency | updated | ^0.18.0 | ^0.19.0 |
| @effected/walker | dependency | updated | ^0.21.0 | ^0.22.0 |
| @pluginfinity/cli | dependency | updated | 0.3.10 | 0.3.11 |
| @pluginfinity/engine | dependency | updated | 0.3.8 | 0.3.9 |
| effect | dependency | updated | ^4.0.6 | ^4.0.7 |
| @effected/xdg | dependency | added | — | ^0.17.0 |

[#65][#65]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#65]: https://github.com/spencerbeggs/pluginfinity/pull/65

## 0.3.10

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/cli | dependency | updated | ^0.22.2 | ^0.23.0 |
| @effected/commands | dependency | updated | ^0.16.0 | ^0.17.0 |
| @effected/engine | dependency | updated | ^0.8.0 | ^0.9.0 |
| @effected/env | dependency | updated | ^0.5.0 | ^0.6.0 |
| @effected/glob | dependency | updated | ^0.14.0 | ^0.15.0 |
| @effected/walker | dependency | updated | ^0.20.1 | ^0.21.0 |
| @pluginfinity/cli | dependency | updated | 0.3.9 | 0.3.10 |
| @pluginfinity/engine | dependency | updated | 0.3.7 | 0.3.8 |
| @effected/config-file | dependency | added | — | ^0.21.0 |

[#60][#60]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#60]: https://github.com/spencerbeggs/pluginfinity/pull/60

## 0.3.9

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/cli | dependency | updated | ^0.22.1 | ^0.22.2 |
| @effected/commands | dependency | updated | ^0.15.1 | ^0.16.0 |
| @effected/walker | dependency | updated | ^0.20.0 | ^0.20.1 |
| @pluginfinity/cli | dependency | updated | 0.3.8 | 0.3.9 |
| @pluginfinity/engine | dependency | updated | 0.3.6 | 0.3.7 |

[#54][#54]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#54]: https://github.com/spencerbeggs/pluginfinity/pull/54

## 0.3.8

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/cli | dependency | updated | ^0.22.0 | ^0.22.1 |
| @effected/semver | dependency | updated | ^0.17.0 | ^0.18.0 |
| @effected/walker | dependency | updated | ^0.19.0 | ^0.20.0 |
| @pluginfinity/cli | dependency | updated | 0.3.7 | 0.3.8 |
| @pluginfinity/engine | dependency | updated | 0.3.5 | 0.3.6 |

[#52][#52]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#52]: https://github.com/spencerbeggs/pluginfinity/pull/52

## 0.3.7

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/cli | dependency | updated | ^0.20.0 | ^0.22.0 |
| @effected/commands | dependency | updated | ^0.15.0 | ^0.15.1 |
| @effected/semver | dependency | updated | ^0.15.0 | ^0.17.0 |
| @pluginfinity/cli | dependency | updated | 0.3.6 | 0.3.7 |
| @pluginfinity/engine | dependency | updated | 0.3.4 | 0.3.5 |

[#49][#49]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#49]: https://github.com/spencerbeggs/pluginfinity/pull/49

## 0.3.6

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | ^4.0.5 | ^4.0.6 |
| @effected/cli | dependency | updated | ^0.19.0 | ^0.20.0 |
| @effected/commands | dependency | updated | ^0.14.0 | ^0.15.0 |
| @effected/engine | dependency | updated | ^0.7.0 | ^0.8.0 |
| @effected/env | dependency | updated | ^0.4.0 | ^0.5.0 |
| @effected/glob | dependency | updated | ^0.13.0 | ^0.14.0 |
| @effected/semver | dependency | updated | ^0.14.0 | ^0.15.0 |
| @effected/walker | dependency | updated | ^0.18.0 | ^0.19.0 |
| @pluginfinity/cli | dependency | updated | 0.3.5 | 0.3.6 |
| @pluginfinity/engine | dependency | updated | 0.3.3 | 0.3.4 |
| effect | dependency | updated | ^4.0.5 | ^4.0.6 |

[#44][#44]

### Thanks

Thanks to [@spencerbeggs](https://github.com/apps/spencerbeggs) for their contributions!

[#44]: https://github.com/spencerbeggs/pluginfinity/pull/44

## 0.3.5

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | ^4.0.4 | ^4.0.5 |
| @effected/cli | dependency | updated | ^0.18.0 | ^0.19.0 |
| @effected/commands | dependency | updated | ^0.13.0 | ^0.14.0 |
| @effected/engine | dependency | updated | ^0.6.0 | ^0.7.0 |
| @effected/env | dependency | updated | ^0.3.0 | ^0.4.0 |
| @effected/glob | dependency | updated | ^0.12.0 | ^0.13.0 |
| @effected/semver | dependency | updated | ^0.13.0 | ^0.14.0 |
| @effected/walker | dependency | updated | ^0.17.0 | ^0.18.0 |
| @pluginfinity/cli | dependency | updated | 0.3.4 | 0.3.5 |
| @pluginfinity/engine | dependency | updated | 0.3.2 | 0.3.3 |
| effect | dependency | updated | ^4.0.4 | ^4.0.5 |

[#38][#38]

### Thanks

Thanks to [@spencerbeggs](https://github.com/apps/spencerbeggs) for their contributions!

[#38]: https://github.com/spencerbeggs/pluginfinity/pull/38

## 0.3.4

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | ^4.0.3 | ^4.0.4 |
| @effected/cli | dependency | updated | ^0.17.0 | ^0.18.0 |
| @effected/commands | dependency | updated | ^0.12.0 | ^0.13.0 |
| @effected/engine | dependency | updated | ^0.5.0 | ^0.6.0 |
| @effected/env | dependency | updated | ^0.2.0 | ^0.3.0 |
| @effected/glob | dependency | updated | ^0.11.0 | ^0.12.0 |
| @effected/semver | dependency | updated | ^0.12.0 | ^0.13.0 |
| @effected/walker | dependency | updated | ^0.16.0 | ^0.17.0 |
| @pluginfinity/cli | dependency | updated | 0.3.3 | 0.3.4 |
| @pluginfinity/engine | dependency | updated | 0.3.1 | 0.3.2 |
| effect | dependency | updated | ^4.0.3 | ^4.0.4 |

[#35][#35]

### Thanks

Thanks to [@spencerbeggs](https://github.com/apps/spencerbeggs) for their contributions!

[#35]: https://github.com/spencerbeggs/pluginfinity/pull/35

## 0.3.3

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | ^4.0.2 | ^4.0.3 |
| @effected/cli | dependency | updated | ^0.16.1 | ^0.17.0 |
| @effected/commands | dependency | updated | ^0.11.0 | ^0.12.0 |
| @effected/engine | dependency | updated | ^0.4.0 | ^0.5.0 |
| @effected/env | dependency | updated | ^0.1.1 | ^0.2.0 |
| @effected/glob | dependency | updated | ^0.10.0 | ^0.11.0 |
| @effected/semver | dependency | updated | ^0.11.0 | ^0.12.0 |
| @effected/walker | dependency | updated | ^0.15.0 | ^0.16.0 |
| @pluginfinity/cli | dependency | updated | 0.3.2 | 0.3.3 |
| @pluginfinity/engine | dependency | updated | 0.3.0 | 0.3.1 |
| effect | dependency | updated | ^4.0.2 | ^4.0.3 |

[#30][#30]

### Thanks

Thanks to [@spencerbeggs](https://github.com/apps/spencerbeggs) for their contributions!

[#30]: https://github.com/spencerbeggs/pluginfinity/pull/30

## 0.3.2

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/cli | dependency | updated | ^0.15.0 | ^0.16.1 |
| @effected/env | dependency | updated | ^0.1.0 | ^0.1.1 |
| @pluginfinity/cli | dependency | updated | 0.3.1 | 0.3.2 |

[#27][#27]

### Thanks

Thanks to [@spencerbeggs](https://github.com/apps/spencerbeggs) for their contributions!

[#27]: https://github.com/spencerbeggs/pluginfinity/pull/27

## 0.3.1

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effected/cli | dependency | updated | ^0.14.0 | ^0.15.0 |
| @pluginfinity/cli | dependency | updated | 0.3.0 | 0.3.1 |

[#22][#22]

### Thanks

Thanks to [@spencerbeggs](https://github.com/apps/spencerbeggs) for their contributions!

[#22]: https://github.com/spencerbeggs/pluginfinity/pull/22

## 0.3.0

### Breaking Changes

- The bats helper follows the new hook contract: `hook_allow` takes `[reason] [updated-input-json]`, and Claude script hook entries run as `env K=V... bash <path>`. Update tests that assert on the old shapes; there is no compatibility shim.
- `run_hook` runs the script with the environment of the built entry that registers it, and fails when no entry runs the script (use `run_script` for an unregistered one). It takes `--matcher` (read from `env.PLUGINFINITY_MATCHER` on Copilot's `SessionStart`, `SessionEnd` and `SubagentStop` entries) and `VAR=value` overrides, and says on stderr when it guesses an entry.
- `run_script` takes `--env VAR=value` (repeatable) in place of a trailing `-- VAR=value...`; a bare `--` and every later argument now reach the script.
- One test project, `$BATS_TEST_TMPDIR/project`, is the default for `hook_fixture`'s `cwd`, `HOOK_PROJECT_DIR` (so `CLAUDE_PROJECT_DIR` for `run_hook` and for skill scripts on Claude), a skill script's directory and `run_monitor`'s. It was `$BATS_TEST_TMPDIR` itself for hooks.
- `run_script` gives a `skills/` script the environment the agent's Bash tool gives one: on Claude Code `CLAUDE_CODE_SESSION_ID=test-session` and no `CLAUDE_PLUGIN_ROOT` or `CLAUDE_PROJECT_DIR` (`HOOK_PROJECT_DIR` no longer reaches it), on Copilot no `PLUGIN_ROOT`. A launcher keeps the plugin variables. Update tests that read the plugin variables in a skill script.
- `run_monitor` for a missing monitor now sets `$status` to 1.
- `run_monitor` is bounded by `--timeout` (default 30 seconds) and exits with status 124 when it runs out, so a test that runs a long `--ticks` count needs a larger `--timeout`. `--timeout 0` is rejected.
- `PLUGINFINITY_MONITOR_MAX_TICKS=0` now means unbounded, not zero ticks, so a test must not rely on it to stop a monitor.

### Features

- `defineConfig` accepts the `monitors` component and `failClosed` on hook entries.
- New bats helpers `run_script` and `run_monitor` run a built skill script or monitor the way the host does.
- `run_script` takes `--cwd` and runs `skills/` paths from the project directory on both hosts.
- `run_script --env-file <file>` adds a file's `NAME=value` or `export NAME=value` lines to a script's environment, parsed and not sourced, to model `CLAUDE_ENV_FILE` exports.
- `run_monitor` starts in the project directory without the plugin variables Claude does not set and with `CLAUDE_CODE_SESSION_ID=test-session`.
- `run_monitor --timeout <seconds>` (default 30) kills the monitor's process group and sets `$status` to 124, so a monitor that never reaches its tick count fails the test instead of hanging bats.
- New `--session-env <file>` on `run_hook`, `run_script` and `run_monitor` seeds the session values a reader sees, as if SessionStart had run, for plugins that declare `env`. On Claude Code a script outside `skills/` is seeded for the project its `CLAUDE_PROJECT_DIR` names.
- `run_hook` writes the env runner's done marker for an unseeded `SessionStart` hook, so it resolves at once instead of waiting 3 s; `--env-wait` keeps the wait.
- `--session-env` and the done marker go under the state dir the script gets: a caller's own `XDG_STATE_HOME` (trailing on `run_hook` and `run_monitor`, `--env` on `run_script`, last one wins), else `$BATS_TEST_TMPDIR/state`.
- `run_hook` reads `--matcher`, `--session-env` and `--env-wait` anywhere in the trailing list, mixed with `VAR=value`; only the exact option words count, so `EXTRA=--matcher` stays a variable.
- `run_script` picks the interpreter by extension (`.mjs`, `.cjs` and `.js` run under `node`, anything else under `bash`) and takes `--interpreter <cmd>` to override it. [#18][#18]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/cli | dependency | updated | 0.2.1 | 0.3.0 |
| @pluginfinity/core | dependency | updated | 0.2.1 | 0.3.0 |
| @pluginfinity/engine | dependency | updated | 0.2.1 | 0.3.0 |
| @pluginfinity/targets | dependency | updated | 0.2.1 | 0.3.0 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#18]: https://github.com/spencerbeggs/pluginfinity/pull/18

## 0.2.1

### Bug Fixes

- `pluginfinity build` now writes a Claude Code plugin's MCP and LSP servers inline in `.claude-plugin/plugin.json` instead of a root `.mcp.json` and `.lsp.json`. Many repositories gitignore `.mcp.json`, so the committed Claude build silently registered no MCP server and `build --check` failed on every clean checkout. The next build deletes the old files; commit the deletion. A source `.mcp.json` or `.lsp.json` that would ship to the Claude build now fails with `PathConflict`; move those servers into `mcpServers` or `lspServers`. Copilot output is unchanged. [#15][#15]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/cli | dependency | updated | 0.2.0 | 0.2.1 |
| @pluginfinity/core | dependency | updated | 0.2.0 | 0.2.1 |
| @pluginfinity/engine | dependency | updated | 0.2.0 | 0.2.1 |
| @pluginfinity/targets | dependency | updated | 0.2.0 | 0.2.1 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#15]: https://github.com/spencerbeggs/pluginfinity/pull/15

## 0.2.0

### Breaking Changes

- `lib/pluginfinity/` is now reserved like `hooks/lib/pluginfinity/`: a shipped source file there fails the build with `PathConflict`
- A server `env` key starting with `PLUGINFINITY_` now fails as `ConfigInvalid`
- A body that already holds `{{tool …}}`, `{{agent …}}`, `{{skill …}}` or `{{plugin_root}}` text is now rendered as a token; write `\{{` to keep it literal
- A template variable that starts with a token kind, such as `{{ tool }}` or `{{ skill.name }}`, is now read as a token and fails the build; write `\{{` to keep it literal
- A malformed token of a known kind, such as an unclosed `{{tool Read` or `{{agent}}` with no name, now fails the build instead of shipping as text
- `{{tool mcp__<server>__<tool>}}` naming a third-party MCP server fails the Copilot build: Copilot has no run-time name for another server's tools, so put the passage in a Claude Code host block
- A plugin source file at or under `hooks/lib/pluginfinity/` is now reported as a `PathConflict`, because that path is owned by the build
- Every target with hooks gains `hooks/lib/pluginfinity/{hook.sh,host.sh}`, so existing builds drift on upgrade; rebuild to refresh them
- `host.sh` stamps the engine version, so every pluginfinity upgrade needs a rebuild, and `pluginfinity build --check` reports the library as drift until then [#13][#13]

### Features

#### bats helper for testing built hooks

- The package now ships `bats/pluginfinity.bash`, a bats helper for testing a plugin's built hooks. It provides `run_hook`, a set of assert functions and `hook_fixture`, so hook tests can feed fixture input to a built hook and assert on its output and exit status.

#### Host-neutral bash hook library

- `pluginfinity build` now injects a bash hook library, `hook.sh`, plus a generated `host.sh` into `hooks/lib/pluginfinity/` of every target that has hooks. Hook scripts source it to read hook input and emit decisions the same way on Claude Code and GitHub Copilot.

- Setting `PLUGINFINITY_HOOK_DEBUG=1` logs each hook's raw input and one `outcome:` line per hook exit to a plaintext debug log

- Copilot hook entries now carry `env: { PLUGINFINITY_EVENT: <event> }`

#### MCP and LSP servers

- `pluginfinity build` now builds the `mcpServers` a config declares, which used to fail with `NotImplemented`, and a new `lspServers` key, both in Claude Code's server shape. Each target gets its own server files: `.mcp.json` and `.lsp.json` on Claude Code, and `mcp.json` and `com.github.copilot/lsp.json` on GitHub Copilot.

- `${PLUGIN_ROOT}` is rewritten to each host's root variable in a local MCP server's `command`, `args`, `env` values and `cwd`, and in an LSP server's `command`, `args`, `env` values and `workspaceFolder`

- A host's own spelling there, such as `${CLAUDE_PLUGIN_ROOT}`, or a brace-less `$PLUGIN_ROOT`, fails the build instead of shipping nothing; write `${PLUGIN_ROOT}`

- On Copilot every local MCP server is written with `"type": "stdio"`, `http` becomes `streamable-http`, and an LSP server's `extensionToLanguage` is written as `fileExtensions`

- A server under `claude` or `copilot` replaces the base server of the same name on that host

- An MCP `cwd` fails the Claude Code build, because Claude Code ignores it; an LSP `workspaceFolder` or `settings` fails the Copilot build, because Copilot has neither

#### Shipped launchers and files

- Every file a server names after `${PLUGIN_ROOT}/` now ships with that host's build, and a named directory ships every file under it. A reference ends at `:` and `,` too, so `PATH: "${PLUGIN_ROOT}/bin:/usr/bin"` ships `bin/`. A new base `files` key ships extra files and directories to every target. A named path must exist inside the plugin and be written without `.` or `..` segments, and a path used as a whole `command` must be an executable file, not a directory; otherwise the build fails with the new `ShippedFileInvalid` finding.

#### Server library

- Every target with a local MCP or LSP server gets `lib/pluginfinity/server.sh`, a POSIX `sh` library for launcher scripts, and each such server's `env` gains `PLUGINFINITY_HOST`, `PLUGINFINITY_PLUGIN` and `PLUGINFINITY_LIB`. A launcher sources `$PLUGINFINITY_LIB/server.sh` and calls `server_exec_bin <bin> <package>` to run the project's installed binary, falling back to `npx`, with no host branches.

#### Build notes

- `pluginfinity build`, `build --check` and `validate` now list, under each target's `✓` line, what that host dropped, degraded or omitted, one line per source file:

```text
✓ copilot: /work/plugins/x/builds/copilot (0 added, 1 changed, 0 removed)
  · agents/x.md: dropped color, maxTurns
  · skills/s/SKILL.md: degraded paths; tool-dropped ToolSearch
  · config: dropped lspServers.md.diagnostics; hook-omitted Setup
```

- Under `--agent` or `--ci`, each build and validation carries a `notes` array of `{ path, kind, name }`. Notes never change the exit code.

#### A plugin's own MCP tools on Copilot

- A skill or agent can now name its own plugin's MCP tools as Claude Code does, `mcp__plugin_<plugin>_<server>__<tool>`, and the Copilot build writes `<server>/<tool>` instead of dropping them.

#### Body tokens and pluginfinity links

- A skill or agent body can name a tool, an agent, a skill or the plugin root once and get each host's spelling:

| Write | Claude Code | Copilot |
| :-- | :-- | :-- |
| `{{tool Read}}` | `Read` | `view` |
| `{{tool mcp__plugin_<plugin>_<server>__<tool>}}` | as written | `<server>-<tool>` |
| `{{agent <agent>}}` | `<plugin>:<agent>` | `<plugin>:<agent>` |
| `{{skill <skill>}}` | `/<plugin>:<skill>` | `/<plugin>:<skill>` |
| `{{plugin_root}}` | `${CLAUDE_PLUGIN_ROOT}` | fails the build |

- In an agent id or skill command `<plugin>` is the plugin's name on that host, so a `copilot.name` override shows on Copilot; in an MCP tool name, as in the `{{tool}}` MCP row, it is the Claude Code name on both hosts. Tokens are replaced everywhere, code included, in `SKILL.md`, every other `.md` file in a skill directory and agent bodies. Only those four kinds are tokens, so GitHub Actions `${{ }}`, Jinja and Handlebars pass through, and `\{{` keeps a token literal. A token a host cannot spell fails the build with its file, line and host, and the finding's hint says to put that passage in a host block or write `\{{`.

- Inline `[text](pluginfinity://skill/<skill>[/<path>][#anchor])` and `[text](pluginfinity://agent/<agent>)` links are now built: a link under `${CLAUDE_PLUGIN_ROOT}` on Claude Code, prose on Copilot. Any other `pluginfinity://` outside code still fails the build.

#### Hook and server library helpers

- `hook_cd_project` in the hook library changes into the user's project before a hook runs a project-aware CLI
- `server_exec_bin` takes `--install <package>` after its two arguments to name a different package in the "not installed" hint

### Bug Fixes

- `build --check` now compares a file's content and, for a file copied from the source, only its executable bit, so a generated file turned executable by a git hook, or a copied file whose other permission bits differ, no longer reports `BuildStale`; a copied file whose executable bit differs from its source still does
- A hook script only one target runs no longer ships to another target when a run builds that target alone, so `build --check --target <id>` agrees with a full build

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @effect/platform-node | dependency | updated | ^4.0.0 | ^4.0.1 |
| @effected/cli | dependency | updated | ^0.11.0 | ^0.13.0 |
| @effected/engine | dependency | updated | ^0.3.0 | ^0.4.0 |
| @pluginfinity/cli | dependency | updated | 0.1.1 | 0.2.0 |
| @pluginfinity/core | dependency | updated | 0.1.1 | 0.2.0 |
| @pluginfinity/engine | dependency | updated | 0.1.1 | 0.2.0 |
| @pluginfinity/targets | dependency | updated | 0.1.1 | 0.2.0 |
| effect | dependency | updated | ^4.0.0 | ^4.0.1 |

[#13][#13]

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#13]: https://github.com/spencerbeggs/pluginfinity/pull/13

## 0.1.1

### Bug Fixes

- On Copilot, agent and skill tool lists drop names Copilot has no tool for: Claude-only tools such as `ToolSearch`, `SendMessage` and the `Task` tools, and another plugin's `mcp__plugin_...` MCP tools. Previously they were passed through. Claude Code keeps every name.
- Claude Code hook scripts are written in exec form, `"command": "bash"` with the script path in `args`, so no shell ever parses the path. A `command` entry is still written as the shell string you gave.
- The companion plugin's `pluginfinity` skill describes both changes. [#9][#9]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/cli | dependency | updated | 0.1.0 | 0.1.1 |
| @pluginfinity/core | dependency | updated | 0.1.0 | 0.1.1 |
| @pluginfinity/engine | dependency | updated | 0.1.0 | 0.1.1 |
| @pluginfinity/targets | dependency | updated | 0.1.0 | 0.1.1 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#9]: https://github.com/spencerbeggs/pluginfinity/pull/9

## 0.1.0

### Breaking Changes

- `pluginfinity.config.ts` now requires a non-empty `description`

### Features

#### `pluginfinity build`

- `build` turns one plugin source into `builds/claude/` and `builds/copilot/`:

- **Manifests.** Each host's manifest is written from the config, with its version from the `package.json` beside it. Claude Code gets `.claude-plugin/plugin.json`; Copilot gets an Agent Plugins 1.0 `plugin.json`.

- **Skills.** Every `skills/<name>/SKILL.md` is decoded strictly in Claude Code's field names. Each host's copy has its own frontmatter; on Copilot, `when_to_use` and `paths` fold into `description`. Support files ship too.

- **Agents.** Every `agents/<name>.md` is written to each host's agents directory. On Copilot, tools become its aliases, models and effort levels are translated, and `skills` becomes a section of the body.

- **Hooks.** Hooks declared in the config are written to each host's hooks file. Each target ships the `hooks/` directory along with every script and file a command names.

- **`targets` blocks.** A skill or agent can set fields for one host, or leave that host out.

- **Host blocks.** `<!-- pluginfinity:only <id> -->` blocks keep a passage for the listed hosts only.

- **Careful rewrites.** A build writes only the files that differ and removes files no longer produced. Unchanged files keep their mtimes.

#### `build --check` and `validate`

- `build --check` writes nothing and fails with `BuildStale` when `builds/` is out of date, naming every file. `validate` needs current builds, then runs `claude plugin validate` on the Claude Code build and checks that Copilot loads the Copilot build under the manifest's name and version.

#### Findings

- A problem is a finding with a message and a fix hint: exit 1, or one JSON object for agents and CI. Every skill and agent problem in a plugin is reported in a single run.

- YAML that Claude Code reads more leniently than other hosts is refused rather than shipped. That covers a plain value holding ` :  ` or `  # `.

- A `pluginfinity://` link fails until references are built, and so does a config that sets `mcpServers`. [#5][#5]

* The config accepts `author`, `homepage`, `repository`, `license` and `keywords` for the generated manifests
* `hooks` declares hooks once, keyed by Claude Code event names, with `script` or `command` entries; `claude` and `copilot` can override them per event
* `mcpServers` takes MCP servers in Claude Code's `.mcp.json` shape, with per-target overrides; they are not built yet, so a config that sets them fails with `NotImplemented`
* `scripts.invoke` chooses whether `script` hooks run through `bash` (the default) or directly
* The `claude` and `copilot` targets are described as data, ready for the build pipeline [#5][#5]

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/cli | dependency | updated | 0.0.1 | 0.1.0 |
| @pluginfinity/core | dependency | updated | 0.0.1 | 0.1.0 |
| @pluginfinity/engine | dependency | updated | 0.0.1 | 0.1.0 |
| @pluginfinity/targets | dependency | updated | 0.0.1 | 0.1.0 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!

[#5]: https://github.com/spencerbeggs/pluginfinity/pull/5

## 0.0.1

### Features

- First published release, made to claim the package names. pluginfinity is under development: these packages install and run, but they do not build plugins yet.

- `pluginfinity doctor` checks Node.js, the package manager, the targeted host CLIs, bats, git and whether the config loads, with `--strict` for use as a CI gate

- `pluginfinity build`, `validate`, `init` and `plugin add` parse and check their input, then stop with "not implemented yet"

- `defineConfig` types a `pluginfinity.config.ts`, with `claude` and `copilot` as top-level target keys

- The `@pluginfinity/*` packages are internal layers of the `pluginfinity` package and are not a supported API

### Dependencies

| Dependency | Type | Action | From | To |
| --- | --- | --- | --- | --- |
| @pluginfinity/cli | dependency | updated | 0.0.0 | 0.0.1 |
| @pluginfinity/core | dependency | updated | 0.0.0 | 0.0.1 |
| @pluginfinity/engine | dependency | updated | 0.0.0 | 0.0.1 |
| @pluginfinity/targets | dependency | updated | 0.0.0 | 0.0.1 |

### Thanks

Thanks to [@spencerbeggs](https://github.com/spencerbeggs) for their contributions!
