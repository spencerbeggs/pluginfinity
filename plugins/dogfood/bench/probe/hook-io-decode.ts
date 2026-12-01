import { HOOK_IO } from "@pluginfinity/hooks/contract";
import { Effect, Schema } from "effect";

const v = Schema.decodeUnknownSync(HOOK_IO.PreToolUse.input)({
	session_id: "s",
	hook_event_name: "PreToolUse",
	tool_name: "Bash",
	tool_input: {},
	tool_use_id: "u",
	cwd: "/",
	transcript_path: "/",
	permission_mode: "default",
});
Effect.runPromise(Effect.succeed('{"x":"deny"}' + (v ? "" : ""))).then((s) => process.stdout.write(s));
