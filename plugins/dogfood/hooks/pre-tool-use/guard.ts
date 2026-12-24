// A module hook: refuse a Bash command that writes into share/, which the
// plugin ships read-only. A bash scan with jq cannot tell `> share/a` from
// `echo '> share/a'`; the shell parser can, at every depth of substitution.
import type { ShellTruncation, ShellWord } from "@effected/shell";
import { ShellCommand, ShellSyntax } from "@effected/shell";
import { Hook } from "@pluginfinity/hooks";
import { Option } from "effect";

const PROTECTED = "share/";
// Past this size one parse could outrun the hook's timeout, which fails open.
const MAX_COMMAND = 256 * 1024;
// The walk stops here, well inside the entry's 10 second timeout.
const MAX_WALK_MS = 5000;

// Why a walk that stopped early cannot be trusted, by the reason it stopped.
const truncation = (reason: ShellTruncation["reason"]): string => {
	switch (reason) {
		case "depth":
			return "the command nests too deeply to check";
		case "budget":
			return "the command is too large to check";
		case "stopped":
			return "the command takes too long to check";
	}
};

const intoShare = (word: ShellWord): boolean | undefined =>
	Option.match(word.literal, {
		onNone: () => undefined,
		onSome: (path) => path.replace(/^\.\//, "").startsWith(PROTECTED),
	});

/** Why a command writes into share/, or undefined when it does not. */
const why = (command: string): string | undefined => {
	if (command.length > MAX_COMMAND) return "the command is too long to check";
	const deadline = Date.now() + MAX_WALK_MS;
	// shellInput reads what `bash -c`, `eval` and a shell fed on its input would run.
	const walk = ShellSyntax.parse(command).allCommands({ shellInput: true, shouldStop: () => Date.now() > deadline });
	const [stopped] = walk.truncations;
	if (stopped !== undefined) return truncation(stopped.reason);
	if (walk.truncated) return "it runs a script that cannot be read before it runs";
	for (const { script } of walk.scripts) {
		if (script.diagnostics.length > 0) return "the command cannot be read";
		for (const segment of script.segments) {
			for (const redirection of segment.redirections) {
				if (!redirection.writes || !("literal" in redirection.target)) continue;
				const target = intoShare(redirection.target);
				if (target === undefined) return "it writes to a path that cannot be read before it runs";
				if (target) return `it writes into ${PROTECTED}`;
			}
			const resolved = ShellCommand.fromSegment(segment);
			const name = Option.getOrUndefined(resolved.name);
			if (name?.slice(name.lastIndexOf("/") + 1) === "tee" && resolved.args.some((arg) => intoShare(arg) !== false)) {
				return `it tees into ${PROTECTED}`;
			}
			// A command the parser cannot name may be tee.
			if (name === undefined && resolved.args.some((arg) => intoShare(arg) === true)) {
				return `a command whose name cannot be read is given a path in ${PROTECTED}`;
			}
		}
	}
	return undefined;
};

export default Hook.PreToolUse.make({ tool: "Bash" }, (event) => {
	const reason = why(event.tool_input.command);
	return reason === undefined ? Hook.allow() : Hook.deny(`share/ is read-only: ${reason}`);
});
