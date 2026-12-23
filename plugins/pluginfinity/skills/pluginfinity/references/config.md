# The config

`pluginfinity.config.ts` sits at the plugin root and default-exports `defineConfig({ ... })`, imported
from `pluginfinity`. pluginfinity finds it by walking up from the working directory, or from the
`[path]` a command is given; `--config <file>` names it directly, and `--all` builds every config below
`[path]`.

When the plugin folder is not a workspace package, run pluginfinity from the repository root and give the
folder as `[path]`: `pluginfinity build plugin`, `pluginfinity build --check plugin`. `pnpm exec` inside a
folder with no `package.json` of its own fails with `ERR_PNPM_RECURSIVE_EXEC_FIRST_FAIL`.

Write the config by hand, from the fields below. `pluginfinity plugin add` and `pluginfinity init` are stubs today: each checks its
flags and fails with `NotImplemented`, so a migration writes the config itself too.

```ts
import { defineConfig } from "pluginfinity";

export default defineConfig({
  name: "my-plugin",
  description: "What the plugin gives an agent.",
  author: { name: "A. Author", email: "a@example.com" },
  scripts: { invoke: "bash" },
  hooks: {
    SessionStart: [{ script: "hooks/session-start.sh", timeout: 5 }],
  },
  claude: true,
  copilot: {
    hooks: { SessionStart: [{ script: "hooks/session-start.copilot.sh", timeout: 5 }] },
  },
});
```

## Fields

| Field | Required | Meaning |
| :-- | :-- | :-- |
| `name` | Yes | The plugin's name on every host: kebab-case, `a-z`, `0-9` and single hyphens |
| `description` | Yes | Written into every manifest |
| `author` | No | `{ name, email?, url? }` |
| `homepage`, `repository`, `license` | No | Strings, written into every manifest |
| `keywords` | No | A list of strings |
| `scripts.invoke` | No | How hook scripts run: `"bash"` (the default) or `"exec"`; see [hooks](hooks.md) |
| `hooks` | No | Hook entries keyed by Claude Code event name; see [hooks](hooks.md) |
| `env` | No | Session variables: `vars`, optional `prefix` and `setup`. Resolved once per session; every hook that sources `hook.sh` reads them, a native hook reads one with `h.env`, and a skill script or monitor sources `env.sh`. Reserved names fail: `PATH`, `IFS`, `HOME`, `PWD`, `XDG_STATE_HOME`, `TMPDIR`, `SHELL`, `BASH_ENV`, `ENV`, `CDPATH`, `SHELLOPTS`, `BASHOPTS`, `PS4`, and any name starting `PLUGINFINITY_`, `_PF_`, `CLAUDE_`, `COPILOT_`, `LD_` or `DYLD_`; see [session env](session-env.md) |
| `mcpServers` | No | MCP servers in Claude Code's `.mcp.json` shape; see below |
| `lspServers` | No | LSP servers in Claude Code's `.lsp.json` shape; see below |
| `monitors` | No | Background monitors keyed by name; Claude Code only. See [monitors](monitors.md) |
| `files` | No | Plugin-relative files, or directories ending in `/`, shipped to every target |
| `claude`, `copilot` | At least one | Enables that target; see below |

The version is not a config field: every manifest copies `version` from the `package.json` beside the
config. Bump it there, or let changesets bump it, then run `pluginfinity build` so the manifests in
`builds/` follow. A changesets `versionFiles` entry is optional; if you keep one, point it at the built
manifests (`builds/claude/.claude-plugin/plugin.json`, `builds/copilot/plugin.json`), never at a
hand-written `plugin.json`.

An unknown top-level key fails, listing both the config fields and the known targets, so a misspelt
field is caught rather than read as a target.

## Target keys

A target is built when its key is set. `true` builds it with the base fields. An object builds it with
overrides:

- `name`: the plugin's name on that host, when it must differ.
- `hooks`: per-event replacements. An event listed here replaces the base entries for that event on
  that host only; `[]` removes the event there. Copilot's object also accepts `userPromptTransformed`
  and `errorOccurred`, events only Copilot has.
- `mcpServers`, `lspServers`: a server here replaces the base server of the same name on that host.
- `monitors`: a monitor here replaces the base monitor of the same name on that host.
- `userConfig` (`claude` only): the settings Claude Code asks the user for; see below.
- `files`: extra files and directories (ending in `/`) shipped to that host only, on top of the base `files`.
  The same path rules apply: a canonical relative path, not under `builds/` or `node_modules/`. A file
  that only one host reads, such as a Copilot-only data directory, goes here instead of in the base list.

No other key is accepted, and `copilot` takes no `userConfig`. In particular `env` has no per-target override, and the plugin's `description` has none: every
manifest gets the same one, so word it for both hosts. A skill's or agent's own `description` can differ
per host, through `targets.<id>.description` in that component's frontmatter (see
[skills and agents](components.md)).

## User settings

`claude.userConfig` is written to Claude Code's `plugin.json` as given. Each key (letters, digits and `_`,
not starting with a digit) is one setting; `${user_config.KEY}` refers to it. Copilot gets none of it.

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

- `type` (`"string"`, `"number"`, `"boolean"`, `"directory"` or `"file"`), `title` and `description` are
  required. `required`, `default`, `options`, `multiple`, `sensitive`, `min` and `max` are optional. Any
  other key fails, because Claude Code would not load the plugin.
- `options` is for a `string` setting without `multiple` or `sensitive`: each is 1 to 64 characters and
  the `default` must be one of them. A plugin that uses `options` cannot be loaded at all by Claude Code
  older than 2.1.271.
- `min` and `max` are for a `number` setting.
- A server may use `${user_config.KEY}` only for a key its host's `userConfig` declares. A base server is
  built for Copilot too, which declares none, so put such a server under `claude.mcpServers` (or
  `claude.lspServers`), or override it under `copilot`.
- A remote server's `url` may be the placeholder or start with it. That setting must be a `string` without
  `multiple`, and its `default` and `options` must be http or https URLs. With no value and no `default`,
  Claude Code does not start the server.
- Only server fields are checked. A key named in a hook, skill or agent is not.

## Servers

- **An MCP server** is local, `command` with optional `args`, `env` and `cwd` (and `type: "stdio"`), or
  remote, `type` `"http"` or `"sse"` with `url` and optional `headers`. A `url` is http or https, or
  holds `${user_config.KEY}` (see [user settings](#user-settings)).
- **An LSP server** needs `command` and `extensionToLanguage` (keys start with `.`, like `".ts"`). It may
  set `args`, `env`, `initializationOptions`, `settings`, `workspaceFolder`, `startupTimeout`,
  `shutdownTimeout`, `restartOnCrash`, `maxRestarts` and `diagnostics`. Any other key fails.
- **`${PLUGIN_ROOT}`** is rewritten only in a local MCP server's `command`, `args`, `env` values and
  `cwd`, and an LSP server's `command`, `args`, `env` values and `workspaceFolder`. Every path named
  after it there ships with that host's build: a file, or every file under a directory. A path ends at
  whitespace, a quote, a shell metacharacter, `:` or `,`. A host spelling such as `${CLAUDE_PLUGIN_ROOT}`,
  or a brace-less `$PLUGIN_ROOT`, in those fields fails the build; write `${PLUGIN_ROOT}`.
- **`env` keys starting with `PLUGINFINITY_` fail.** The build injects `PLUGINFINITY_HOST`,
  `PLUGINFINITY_PLUGIN` and `PLUGINFINITY_LIB` itself.
- **A `files` entry** is a canonical relative path: no empty, `.` or `..` segment, not the plugin root,
  and not under `builds/` or `node_modules/`. The base `files` ships to every host and a target's own
  `files` to that host.
- **A source file at `monitors/monitors.json` fails the build** (`reserved-monitors-file`) whenever the target
  builds monitors, set at the base or in the target's own `monitors`, shipped by `files` or not. The build
  writes that path on Claude Code; see [monitors](monitors.md). Copilot builds none, so it is unaffected.
