import { existsSync, readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { assert, describe, it } from "@effect/vitest";

const BUILDS = fileURLToPath(new URL("../../../plugins/pluginfinity/builds/", import.meta.url));
const SKILLS = ["pluginfinity", "persuasion"];
const HOSTS = ["claude", "copilot"] as const;

/** Where each host's build puts its agents; Copilot nests them under com.github.copilot/. */
const AGENT_DIRS = { claude: "claude/agents/", copilot: "copilot/com.github.copilot/agents/" } as const;

/** The built agent file for a host, split into its frontmatter and its body. */
const agent = (host: (typeof HOSTS)[number]): { readonly frontmatter: string; readonly body: string } => {
	const dir = `${BUILDS}${AGENT_DIRS[host]}`;
	const file = existsSync(dir) ? readdirSync(dir).find((name) => name.startsWith("plugin-reviewer")) : undefined;
	const text = file === undefined ? "" : readFileSync(`${dir}${file}`, "utf8");
	const end = text.indexOf("\n---\n", 4);
	return { frontmatter: text.slice(0, end), body: text.slice(end) };
};

describe("plugin-reviewer builds", () => {
	it("both builds preload the structure and wording skills", () => {
		for (const host of HOSTS) {
			for (const skill of SKILLS) assert.match(agent(host).frontmatter, new RegExp(`^\\s+- ${skill}$`, "m"), host);
		}
	});

	it("neither build gives it a tool that writes a file", () => {
		for (const host of HOSTS) {
			assert.notMatch(agent(host).frontmatter, /^\s+- (?:Write|Edit|edit|create)$/m, host);
		}
	});

	it("both builds tell it to check the builds without rebuilding, and to run the lint", () => {
		for (const host of HOSTS) {
			assert.include(agent(host).body, "pluginfinity build --check", host);
			assert.include(agent(host).body, "pluginfinity lint", host);
			assert.include(agent(host).body, "Change nothing", host);
		}
	});
});
