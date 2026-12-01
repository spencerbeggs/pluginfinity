// A module hook: refuse a Bash command that writes into share/, which the
// plugin ships read-only. A bash scan with jq cannot tell `> share/a` from
// `echo '> share/a'`; the shell parser can, at every depth of substitution.
import type { ShellWord } from "@effected/shell";
import { ShellCommand, ShellSyntax } from "@effected/shell";
import { Hook } from "@pluginfinity/hooks";
import { Option } from "effect";

const WRITES = new Set([">", ">>", ">|", "&>", "&>>", "<>"]);
const PROTECTED = "share/";
// Past this size a parse could outrun the hook's timeout, which fails open.
const MAX_COMMAND = 256 * 1024;

const intoShare = (word: ShellWord): boolean | undefined =>
	Option.match(word.literal, {
		onNone: () => undefined,
		onSome: (path) => path.replace(/^\.\//, "").startsWith(PROTECTED),
	});

/** Why a command writes into share/, or undefined when it does not. */
const why = (command: string): string | undefined => {
	if (command.length > MAX_COMMAND) return "the command is too long to check";
	const walk = ShellSyntax.parse(command).allCommands();
	if (walk.truncated) return "the command nests too deeply to check";
	for (const { script } of walk.scripts) {
		if (script.diagnostics.length > 0) return "the command cannot be read";
		for (const segment of script.segments) {
			for (const redirection of segment.redirections) {
				if (!WRITES.has(redirection.operator) || !("literal" in redirection.target)) continue;
				const target = intoShare(redirection.target);
				if (target === undefined) return "it writes to a path that cannot be read before it runs";
				if (target) return `it writes into ${PROTECTED}`;
			}
			const resolved = ShellCommand.fromSegment(segment);
			const name = Option.getOrUndefined(resolved.name);
			if (name?.slice(name.lastIndexOf("/") + 1) === "tee" && resolved.args.some((arg) => intoShare(arg) !== false)) {
				return `it tees into ${PROTECTED}`;
			}
		}
	}
	return undefined;
};

export default Hook.PreToolUse.make({ tool: "Bash" }, (event) => {
	const reason = why(event.tool_input.command);
	return reason === undefined ? Hook.allow() : Hook.deny(`share/ is read-only: ${reason}`);
});
