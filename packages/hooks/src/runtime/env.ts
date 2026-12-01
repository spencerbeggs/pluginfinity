// Session env, over the same files the bash library (env.sh) and the Zig
// library walk. Lowest first: the config default, the setup script's output
// (which only the SessionStart runner applies), <project>/.env,
// <project>/.env.local, the process environment, then envSet. The runner
// resolves the first five once and writes the session values file; a reader
// takes that file as authoritative and evaluates the chain live, without
// setup, only for a name the file lacks or when there is no file.
import { Effect, FileSystem, Path } from "effect";

/**
 * The name of a project's pointer file: what `cksum` prints for the
 * directory, `<crc>-<length>`, which is how the bash library names it.
 */
export const projectKey = (project: string): string => {
	const bytes = new TextEncoder().encode(project);
	let crc = 0;
	const feed = (byte: number): void => {
		crc ^= byte << 24;
		for (let bit = 0; bit < 8; bit++) crc = crc & 0x80000000 ? (crc << 1) ^ 0x04c11db7 : crc << 1;
		crc >>>= 0;
	};
	for (const byte of bytes) feed(byte);
	// POSIX cksum also feeds the length, least significant byte first.
	for (let length = bytes.length; length > 0; length = Math.floor(length / 256)) feed(length & 0xff);
	return `${~crc >>> 0}-${bytes.length}`;
};

/** A usable session id: not empty, not `.`, and with no `/`, `..`, `\` or control character. */
export const validSessionId = (id: string): boolean =>
	id !== "" && id !== "." && !id.includes("..") && !/[/\\\p{Cc}]/u.test(id);

/** Take `NAME=value` lines over `values`, for declared names; returns the names the text held. */
export const applyValues = (values: Map<string, string>, text: string): Set<string> => {
	const got = new Set<string>();
	for (const line of text.split("\n")) {
		const eq = line.indexOf("=");
		if (eq === -1) continue;
		const name = line.slice(0, eq);
		if (!values.has(name)) continue;
		values.set(name, line.slice(eq + 1));
		got.add(name);
	}
	return got;
};

/**
 * Take a `.env` file over `values`: `KEY=value` or `export KEY=value`, one
 * matching pair of quotes stripped, nothing expanded, declared names only.
 */
export const applyDotenv = (values: Map<string, string>, text: string): void => {
	for (const raw of text.split("\n")) {
		let line = raw.replace(/\r$/, "").replace(/^[ \t]+/, "");
		if (line.startsWith("export ") || line.startsWith("export\t")) line = line.slice(6).replace(/^[ \t]+/, "");
		const eq = line.indexOf("=");
		if (eq === -1) continue;
		const name = line.slice(0, eq);
		if (!values.has(name)) continue;
		let value = line.slice(eq + 1);
		const first = value.charAt(0);
		if (value.length >= 2 && (first === '"' || first === "'") && value.endsWith(first)) value = value.slice(1, -1);
		values.set(name, value);
	}
};

/** `export NAME='value'` with the value single-quoted for a shell. */
export const shellExport = (name: string, value: string): string =>
	`export ${name}='${value.replaceAll("'", `'\\''`)}'\n`;

/** The resolved session env: declared names to values, in declaration order. */
export interface SessionEnv {
	readonly values: Map<string, string>;
	/** The session's directory, when a valid session is known. */
	readonly dir: string | undefined;
}

/** What resolving and setting session env needs from the hook context. */
export interface EnvHost {
	readonly host: "claude" | "copilot";
	readonly event: string;
	readonly input: Readonly<Record<string, unknown>>;
	readonly env: Readonly<Record<string, string | undefined>>;
	readonly declared: Readonly<Record<string, string>>;
	readonly stateDir: string | undefined;
	/** The project the `.env` files and pointer belong to, or none. */
	readonly project: Effect.Effect<string | undefined, never, FileSystem.FileSystem | Path.Path>;
	readonly log: (message: string) => Effect.Effect<void>;
	readonly debug: (message: string) => Effect.Effect<void>;
}

const readText = (path: string) =>
	Effect.flatMap(FileSystem.FileSystem, (fs) => fs.readFileString(path)).pipe(
		Effect.option,
		Effect.map((text) => (text._tag === "Some" ? text.value : undefined)),
	);

const exists = (path: string) =>
	Effect.flatMap(FileSystem.FileSystem, (fs) => fs.exists(path)).pipe(Effect.orElseSucceed(() => false));

const PRODUCERS: ReadonlySet<string> = new Set(["SessionStart", "Setup", "CwdChanged", "FileChanged"]);

/** Rungs 3 to 5 over `values`: the project's `.env`, its `.env.local`, then the process environment. */
const liveEnv = (h: EnvHost, values: Map<string, string>, project: string | undefined) =>
	Effect.gen(function* () {
		if (project !== undefined) {
			for (const name of [".env", ".env.local"]) {
				const path = `${project}/${name}`;
				if (!(yield* exists(path))) continue;
				const text = yield* readText(path);
				if (text === undefined) yield* h.log(`env: cannot read ${path}; skipped`);
				else applyDotenv(values, text);
			}
		}
		for (const name of values.keys()) {
			const value = h.env[name];
			if (value === undefined) continue;
			if (value.includes("\n")) yield* h.log(`env: ambient ${name} holds a newline; ignored`);
			else values.set(name, value);
		}
	});

/** Resolve the declared session variables, or `undefined` when the build declares none. */
export const resolveSessionEnv = (h: EnvHost) =>
	Effect.gen(function* () {
		const names = Object.keys(h.declared);
		if (names.length === 0) return undefined;
		const defaults = () => new Map(names.map((name) => [name, h.declared[name] ?? ""]));
		const project = yield* h.project;
		const sessionFile = (id: string, file: string) =>
			h.stateDir === undefined ? undefined : `${h.stateDir}/session/${id}${file === "" ? "" : `/${file}`}`;

		// Which session: the input's id, else Claude Code's own variable when its
		// values file exists, else the project's latest, through the pointer.
		let session: string | undefined;
		const given = typeof h.input.session_id === "string" ? h.input.session_id : "";
		if (given !== "") {
			if (validSessionId(given)) session = given;
			else yield* h.log("env: invalid session id; session values not read");
		} else {
			const id = h.env.CLAUDE_CODE_SESSION_ID ?? "";
			const file = validSessionId(id) ? sessionFile(id, "env") : undefined;
			if (file !== undefined && (yield* exists(file))) session = id;
			if (session === undefined && project !== undefined && h.stateDir !== undefined) {
				const pointer = yield* readText(`${h.stateDir}/project/${projectKey(project)}`);
				const [id2, dir] = (pointer ?? "").split("\n");
				if (dir === project && id2 !== undefined && validSessionId(id2)) session = id2;
			}
		}
		const dir = session === undefined ? undefined : sessionFile(session, "");
		const file = session === undefined ? undefined : sessionFile(session, "env");

		// Claude Code runs an event's hooks side by side, so at SessionStart the
		// runner may not have finished: wait up to 3 s for its done marker.
		if (given !== "" && file !== undefined && h.event === "SessionStart" && !(yield* exists(file))) {
			const done = sessionFile(given, "done") ?? "";
			let ticks = 0;
			while (!(yield* exists(done)) && ticks < 30) {
				yield* Effect.sleep("100 millis");
				ticks++;
			}
			if (!(yield* exists(done))) yield* h.log("env: the env runner had not finished after 3s; resolving live");
		}

		const values = defaults();
		const recorded = file === undefined ? undefined : yield* readText(file);
		if (recorded !== undefined) {
			const got = applyValues(values, recorded);
			if (got.size < names.length) {
				// A name the file lacks (declared after SessionStart) resolves live; the file's values win.
				for (const [name, value] of defaults()) values.set(name, value);
				yield* liveEnv(h, values, project);
				applyValues(values, recorded);
			}
		} else {
			yield* h.debug("env: no session values; resolving live");
			yield* liveEnv(h, values, project);
		}
		return { values, dir } satisfies SessionEnv;
	});

const lockSession = (h: EnvHost, dir: string) =>
	Effect.gen(function* () {
		const fs = yield* FileSystem.FileSystem;
		const lock = `${dir}/lock`;
		const at = `${lock}/at`;
		let ticks = 0;
		let withoutTime = 0;
		while (ticks < 50) {
			const made = yield* fs.makeDirectory(lock, { mode: 0o700 }).pipe(
				Effect.as(true),
				Effect.orElseSucceed(() => false),
			);
			if (made) {
				yield* fs.writeFileString(at, `${Math.floor(Date.now() / 1000)}\n`).pipe(Effect.ignore);
				return true;
			}
			const stamp = Number.parseInt((yield* readText(at)) ?? "", 10);
			let stale = false;
			if (Number.isNaN(stamp)) {
				withoutTime++;
				stale = withoutTime > 20;
			} else stale = Math.floor(Date.now() / 1000) - stamp > 10;
			if (stale) {
				yield* h.debug("env: removing a stale lock");
				yield* fs.remove(lock, { recursive: true }).pipe(Effect.ignore);
				withoutTime = 0;
				continue;
			}
			yield* Effect.sleep("100 millis");
			ticks++;
		}
		yield* h.log("env: the session values lock is held too long; writing without it");
		return false;
	});

const append = (path: string, text: string) =>
	Effect.flatMap(FileSystem.FileSystem, (fs) => fs.writeFileString(path, text, { flag: "a", mode: 0o600 })).pipe(
		Effect.ignore,
	);

/**
 * Set a declared session variable from an event that can produce one: record
 * it for later hooks and, on Claude Code, append it to `CLAUDE_ENV_FILE` for
 * the model's shell. A refusal is a log line; it never fails.
 */
export const setSessionEnv = (h: EnvHost, resolved: SessionEnv | undefined, name: string, value: string) =>
	Effect.gen(function* () {
		if (resolved === undefined) return yield* h.log("envSet: no session env is declared in this build");
		if (!PRODUCERS.has(h.event)) {
			return yield* h.debug(`envSet ${name} ignored: ${h.event} does not produce session values`);
		}
		if (!resolved.values.has(name)) return yield* h.log(`envSet: cannot set ${name}: not a declared session variable`);
		if (value.includes("\n")) return yield* h.log(`envSet: cannot set ${name}: the value holds a newline`);
		const dir = resolved.dir;
		if (dir === undefined) return yield* h.log(`envSet: cannot set ${name}: no session`);
		const fs = yield* FileSystem.FileSystem;
		const madeDir = yield* fs.makeDirectory(dir, { recursive: true, mode: 0o700 }).pipe(
			Effect.as(true),
			Effect.orElseSucceed(() => false),
		);
		if (!madeDir) return yield* h.log(`envSet: cannot create ${dir}`);
		const file = `${dir}/env`;

		// Under the lock, keep every other name as the file has it (a name it lacks
		// keeps its resolved value), then write the file whole and swap it in.
		const held = yield* lockSession(h, dir);
		const write = Effect.gen(function* () {
			const current = yield* readText(file);
			if (current !== undefined) applyValues(resolved.values, current);
			resolved.values.set(name, value);
			const next = [...resolved.values].map(([each, v]) => `${each}=${v}\n`).join("");
			const tmp = `${file}.tmp`;
			const wrote = yield* fs.writeFileString(tmp, next, { mode: 0o600 }).pipe(
				Effect.andThen(fs.rename(tmp, file)),
				Effect.as(true),
				Effect.orElseSucceed(() => false),
			);
			if (!wrote) yield* h.log(`envSet: cannot write ${file}`);
			return wrote;
		});
		const wrote = yield* write.pipe(
			Effect.ensuring(held ? fs.remove(`${dir}/lock`, { recursive: true }).pipe(Effect.ignore) : Effect.void),
		);
		if (!wrote) return;

		// The runner keeps a name listed here across a rerun of SessionStart.
		const setPath = `${dir}/set`;
		const listed = ((yield* readText(setPath)) ?? "").split("\n").includes(name);
		if (!listed) yield* append(setPath, `${name}\n`);

		if (h.host === "claude") {
			const envFile = h.env.CLAUDE_ENV_FILE ?? "";
			if (envFile === "") return yield* h.log(`envSet: CLAUDE_ENV_FILE is not set; the Bash tool will not see ${name}`);
			yield* append(envFile, shellExport(name, value));
		}
	});

/** The closest directory at or above `dir` holding `.git`, or `undefined`. */
export const gitRoot = (dir: string) =>
	Effect.gen(function* () {
		const path = yield* Path.Path;
		let probe = dir;
		while (probe !== "" && probe !== "/" && probe !== ".") {
			if (yield* exists(path.join(probe, ".git"))) return probe;
			const parent = path.dirname(probe);
			if (parent === probe) break;
			probe = parent;
		}
		return undefined;
	});
