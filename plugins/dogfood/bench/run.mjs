// What a module hook weighs and how long it takes to start, against a hook
// written with no library at all. Run from plugins/dogfood: `pnpm bench`.
// Each entry is bundled the way `pluginfinity build` bundles a module hook
// (rolldown, ESM, node26, minified, one file), then run as a host would run it.
// The numbers move with the machine; compare rows within one run.
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { rolldown } from "rolldown";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = mkdtempSync(join(tmpdir(), "pf-bench-"));
const RUNS = 30;

const input = JSON.stringify({
	session_id: "s",
	cwd: "/tmp",
	hook_event_name: "PreToolUse",
	tool_name: "Bash",
	tool_input: { command: "echo x > share/a" },
	tool_use_id: "u",
});
const env = {
	...process.env,
	PLUGINFINITY_HOST: "claude",
	PLUGINFINITY_EVENT: "PreToolUse",
	XDG_STATE_HOME: join(out, "state"),
};

/** Module hooks, given the entry the build writes; the rest are plain scripts. */
const groups = {
	"The same guard three ways": [
		["no library (bench/raw.ts)", "bench/raw.ts", false],
		["@pluginfinity/hooks, substring test (bench/minimal.ts)", "bench/minimal.ts", true],
		["@pluginfinity/hooks + @effected/shell (the dogfood guard)", "hooks/pre-tool-use/guard.ts", true],
	],
	"What the runtime is made of": [
		["the Effect runtime alone", "bench/probe/effect-runtime.ts", false],
		["+ NodeServices.layer (what the runner provides)", "bench/probe/node-services.ts", false],
		["+ only the file-system and path layers", "bench/probe/fs-path-barrel.ts", false],
		["+ a Schema decode of one hook event's input", "bench/probe/hook-io-decode.ts", false],
	],
	"Barrel or subpath imports": [
		["Schema decode, `effect` barrel", "bench/probe/schema-barrel.ts", false],
		["Schema decode, `effect/Schema` subpaths", "bench/probe/schema-subpath.ts", false],
		["file system and path, barrels", "bench/probe/fs-path-barrel.ts", false],
		["file system and path, subpaths", "bench/probe/fs-path-subpath.ts", false],
	],
};

const bundle = async (file, isModule) => {
	const source = join(root, file);
	const entry = join(dirname(source), "__pluginfinity_module_entry__.mjs");
	const code = `import { main } from "@pluginfinity/hooks";\nmain(() => import(${JSON.stringify(source)}));\n`;
	const built = await rolldown({
		input: isModule ? entry : source,
		cwd: root,
		platform: "node",
		transform: { target: "node26" },
		logLevel: "silent",
		plugins: isModule
			? [
					{
						name: "entry",
						resolveId: (id) => (id === entry ? entry : undefined),
						load: (id) => (id === entry ? code : undefined),
					},
				]
			: [],
	});
	const { output } = await built.generate({ format: "esm", minify: true, codeSplitting: false });
	await built.close();
	return output[0].code;
};

const median = (argv) => {
	const times = [];
	for (let i = 0; i < RUNS; i++) {
		const start = performance.now();
		spawnSync("node", argv, { input, env });
		times.push(performance.now() - start);
	}
	times.sort((a, b) => a - b);
	return times[RUNS >> 1];
};

const kib = (bytes) => `${(bytes / 1024).toFixed(1)} KiB`;
console.log(`node ${process.version}, ${process.platform} ${process.arch}, median of ${RUNS} runs`);
console.log(`bare \`node -e 0\`: ${median(["-e", "0"]).toFixed(1)} ms\n`);
let n = 0;
for (const [title, rows] of Object.entries(groups)) {
	console.log(title);
	for (const [label, file, isModule] of rows) {
		const code = await bundle(file, isModule);
		const path = join(out, `${n++}.mjs`);
		writeFileSync(path, code);
		const size = Buffer.byteLength(code);
		console.log(
			`  ${label.padEnd(58)} ${kib(size).padStart(10)}  gzip ${kib(gzipSync(code).length).padStart(9)}  ${median([path]).toFixed(1).padStart(5)} ms`,
		);
	}
	console.log("");
}
