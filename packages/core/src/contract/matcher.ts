/**
 * Claude Code's matcher rules: empty or `*` matches everything; a matcher of
 * only `[A-Za-z0-9_| ,-]` is an exact list split on `|` or `,`, spaces around an
 * item ignored; anything else is an unanchored regular expression. A pattern
 * that does not compile matches, so a hook never skips over it.
 *
 * @public
 */
export const matcherApplies = (matcher: string, value: string): boolean => {
	if (matcher === "" || matcher === "*") return true;
	if (/^[A-Za-z0-9_| ,-]*$/.test(matcher)) {
		return matcher
			.split(/[|,]/)
			.map((item) => item.trim())
			.includes(value);
	}
	try {
		return new RegExp(matcher).test(value);
	} catch {
		return true;
	}
};
