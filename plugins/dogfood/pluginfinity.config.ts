import { defineConfig } from "pluginfinity";

export default defineConfig({
	name: "pluginfinity-dogfood",
	description: "End-to-end fixture for the pluginfinity CLI",
	hooks: {
		SessionStart: [{ matcher: "startup", script: "hooks/session-start.sh", timeout: 5 }],
		UserPromptSubmit: [{ script: "hooks/user-prompt-submit.sh", timeout: 5 }],
		PreToolUse: [
			{ matcher: "Bash", script: "hooks/pre-tool-use.sh", timeout: 5, failClosed: true },
			{ matcher: "Read", script: "hooks/crash.sh", timeout: 5 },
			{ matcher: "Bash", module: "hooks/pre-tool-use/guard.ts", timeout: 10 },
		],
		PostToolUse: [
			{ matcher: "Bash", script: "hooks/post-tool-use.sh", timeout: 5 },
			{ matcher: "Edit|Write", script: "hooks/post-edit.sh", timeout: 5 },
			{ matcher: "Read", script: "hooks/post-read.sh", timeout: 5 },
			{ matcher: "Grep", script: "hooks/env-reader.sh", timeout: 5 },
		],
		Stop: [{ script: "hooks/stop.sh", timeout: 5 }],
		SubagentStart: [{ script: "hooks/subagent-start.sh", timeout: 5 }],
	},
	env: {
		prefix: "PFDOG",
		vars: {
			PFDOG_COLOR: { default: "blue", description: "Set by the setup script" },
			PFDOG_SHAPE: { default: "circle", description: "Set by the setup script" },
			PFDOG_LEVEL: { default: "1", description: "Only the config default" },
		},
		setup: "scripts/env-setup.sh",
	},
	mcpServers: { dogfood: { command: "sh", args: ["${PLUGIN_ROOT}/bin/start-mcp.sh"] } },
	lspServers: {
		dogfood: {
			command: "sh",
			args: ["${PLUGIN_ROOT}/bin/start-lsp.sh", "--stdio"],
			extensionToLanguage: { ".dogfood": "plaintext" },
			diagnostics: true,
		},
	},
	monitors: {
		heartbeat: {
			script: "monitors/heartbeat.sh",
			description: "Notifies once per session that the dogfood heartbeat is alive",
		},
		"skill-watch": {
			script: "monitors/skill-watch.sh",
			description: "Notifies once when the hook-eval skill is invoked",
			when: "on-skill-invoke:hook-eval",
		},
	},
	files: ["share/", "bin/dogfood-mcp.sh", "bin/dogfood-lsp.sh", "scripts/print-env.sh"],
	claude: {
		userConfig: {
			api: {
				type: "string",
				title: "API",
				description: "Which API the remote server uses",
				default: "https://api.example.com/mcp",
				options: ["https://api.example.com/mcp", "https://staging-api.example.com/mcp"],
			},
		},
		mcpServers: { remote: { type: "http", url: "${user_config.api}" } },
	},
	copilot: { files: ["copilot-only/"] },
});
