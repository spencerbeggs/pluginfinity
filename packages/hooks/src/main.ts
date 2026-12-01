import { basename } from "node:path";
import { NodeServices } from "@effect/platform-node";
import { Effect } from "effect";
import type { HookModuleSource } from "./runtime/runner.js";
import { runHook } from "./runtime/runner.js";

const readStdin = Effect.promise(
	() =>
		new Promise<string>((resolve) => {
			// A terminal on stdin (a hand run) reads as no input.
			if (process.stdin.isTTY) return resolve("");
			const chunks: Array<Buffer> = [];
			process.stdin.on("data", (chunk: Buffer) => chunks.push(chunk));
			process.stdin.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
			process.stdin.on("error", () => resolve(""));
		}),
);

/**
 * Run a module hook as this process: what a bundled hook's entry calls. It
 * prints the answer and sets the exit code; nothing it meets makes it exit
 * non-zero except a rewake (2) and a failed `--pluginfinity-describe` (1).
 *
 * @remarks
 * The host reads stdout as one JSON answer, so from its first line `main`
 * diverts every other write to stdout (the module's top-level code, a timer
 * that fires after the handler) to stderr, and writes the answer through the
 * stream's own writer.
 *
 * @public
 */
export const main = (source: HookModuleSource): void => {
	const answer = process.stdout.write.bind(process.stdout);
	process.stdout.write = ((chunk: unknown, ...rest: ReadonlyArray<unknown>) =>
		(process.stderr.write as (...args: ReadonlyArray<unknown>) => boolean)(
			chunk,
			...rest,
		)) as typeof process.stdout.write;
	const program = runHook(source, {
		argv: process.argv.slice(2),
		env: process.env,
		stdin: readStdin,
		cwd: process.cwd(),
		script: basename(process.argv[1] ?? "hook"),
	}).pipe(Effect.provide(NodeServices.layer));
	Effect.runPromise(program).then(
		(result) => {
			if (result.stdout !== "") answer(result.stdout);
			if (result.stderr !== "") process.stderr.write(result.stderr);
			process.exitCode = result.exitCode;
		},
		(cause: unknown) => {
			// The runner never fails; if it somehow does, the hook fails open and says why.
			process.stderr.write(`pluginfinity hook runner failed: ${String(cause)}\n`);
			process.exitCode = 0;
		},
	);
};
