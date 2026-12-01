// @pluginfinity/hooks with the same substring test: the library's own cost.
import { Hook } from "@pluginfinity/hooks";

export default Hook.PreToolUse.make({ tool: "Bash" }, (event) =>
	/(>>?|\btee)\s*share\//.test(event.tool_input.command) ? Hook.deny("share/ is read-only") : Hook.allow(),
);
