// A module that prints at load and after its handler returns.
import { Hook } from "../../../src/index.js";

console.log("top-level noise");

export default Hook.PreToolUse.make(() => {
	setTimeout(() => console.log("late noise"), 0);
	return Hook.deny("no");
});
