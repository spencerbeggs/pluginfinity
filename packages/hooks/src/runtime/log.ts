/** One line of `error.log` or `debug.log`, in the format `log.sh` writes. */
export const logLine = (now: Date, host: string, script: string, message: string): string =>
	`${now.toISOString().replace(/\.\d{3}Z$/, "Z")} [${host}] hook/${script}: ${message}\n`;

/**
 * The plugin's state directory, `${XDG_STATE_HOME:-$HOME/.local/state}/pluginfinity/<plugin>`,
 * as the hook libraries spell it. `undefined` when neither variable is set.
 */
export const stateDir = (env: Readonly<Record<string, string | undefined>>, plugin: string): string | undefined => {
	const xdg = env.XDG_STATE_HOME ?? "";
	if (xdg !== "") return `${xdg}/pluginfinity/${plugin}`;
	const home = env.HOME ?? "";
	return home === "" ? undefined : `${home}/.local/state/pluginfinity/${plugin}`;
};
