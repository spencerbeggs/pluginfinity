// No library: read stdin, decide with a substring test, print Claude's shape.
const chunks: Array<Buffer> = [];
process.stdin.on("data", (c: Buffer) => chunks.push(c));
process.stdin.on("end", () => {
	let command = "";
	try {
		const input = JSON.parse(Buffer.concat(chunks).toString("utf8")) as { tool_input?: { command?: unknown } };
		command = typeof input.tool_input?.command === "string" ? input.tool_input.command : "";
	} catch {
		return;
	}
	const deny = /(>>?|\btee)\s*share\//.test(command);
	process.stdout.write(
		`${JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: deny ? "deny" : "allow", ...(deny ? { permissionDecisionReason: "share/ is read-only" } : {}) } })}\n`,
	);
});
