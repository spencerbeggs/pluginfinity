import { AgentPlugin } from "@vitest-agent/plugin";
import type { TestProjectInlineConfiguration } from "vitest/config";
import { configDefaults, defineConfig } from "vitest/config";

/** One project per workspace package that has Vitest tests under `__test__/`. */
const project = (name: string, dir: string): TestProjectInlineConfiguration => ({
	extends: true,
	test: {
		name,
		environment: "node",
		include: [`${dir}/__test__/**/*.{test,spec}.{ts,tsx,js,jsx}`],
		exclude: [...configDefaults.exclude, `${dir}/__test__/{fixtures,snapshots,utils}/**`],
	},
});

export default defineConfig({
	plugins: [
		AgentPlugin({
			console: {
				human: "stream",
				agent: "agent",
			},
			coverageTargets: { lines: 70, functions: 70, statements: 70, branches: 65 },
		}),
	],
	test: {
		projects: [
			project("@pluginfinity/cli", "packages/cli"),
			project("@pluginfinity/core", "packages/core"),
			project("@pluginfinity/engine", "packages/engine"),
			project("@pluginfinity/hooks", "packages/hooks"),
			project("pluginfinity", "packages/pluginfinity"),
			project("@pluginfinity/targets", "packages/targets"),
			project("@pluginfinity/dogfood-plugin", "plugins/dogfood"),
		],
		tags: [...AgentPlugin.TAGS],
		pool: "forks",
		globalSetup: ["vitest.setup.ts"],
		coverage: {
			provider: "v8",
			exclude: [],
		},
	},
});
