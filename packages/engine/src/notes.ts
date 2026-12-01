import type { KnownTargetId } from "@pluginfinity/targets";

/**
 * Every note kind, in the order they are sorted and printed.
 *
 * @public
 */
export const BUILD_NOTE_KINDS = [
	"dropped",
	"degraded",
	"tool-dropped",
	"hook-matcher-runtime",
	"hook-output-ignored",
	"hook-omitted",
	"monitor-omitted",
	"env-shell-unsupported",
	"env-wait-timeout",
	"hook-matcher-widened",
	"hook-matcher-regex",
	"hook-matcher-native-regex",
	"hook-field-dropped",
	"skill-dir-unexpanded",
	"link-broken",
	"description-long",
	"body-long",
	"agent-description-long",
	"preload-user-only",
	"preload-over-budget",
	"listing-over-budget",
	"skills-over-budget",
] as const;

/**
 * What a target did to something it could not carry as written: `dropped` a
 * field, `degraded` a field into another form (a description suffix or a body
 * section), `tool-dropped` a tool it cannot name, moved a
 * `hook-matcher-runtime` matcher the host ignores into the hook library,
 * noted a script that calls a helper whose output the host ignores
 * (`hook-output-ignored`), `hook-omitted` an event it lacks whose entries all set `fallback: "omit"`,
 * `monitor-omitted` a monitor on a host that has none, or noted that the host
 * passes no session env to the model's shell (`env-shell-unsupported`), so a
 * skill script must source `env.sh`, or a SessionStart hook whose `timeout`
 * is under the 3 seconds a reader may wait for the env runner plus headroom
 * (`env-wait-timeout`), or widened a SessionStart matcher that matches
 * `startup` to match a host's `new` source too (`hook-matcher-widened`), or left
 * a regex matcher as written that matches `startup` but not `new`
 * (`hook-matcher-regex`), or met a regular-expression matcher on a `binary`
 * hook where the host ignores the matcher, which the native library applies only
 * when the hooks were built with regex support (`hook-matcher-native-regex`),
 * or left out a hook entry field the host's hooks format has no place for, such
 * as `if` or `async` (`hook-field-dropped`). Two are about what a built file
 * says: a skill directory token in a file the host expands nothing in
 * (`skill-dir-unexpanded`, named by the token), and a relative link or an
 * anchor that leads nowhere in the build (`link-broken`, named by the
 * destination and its line). The last seven are about what the plugin spends
 * on the host, not what the host could not carry: a listed skill description
 * (`description-long`) or a `SKILL.md` (`body-long`) over its budget, an
 * agent whose description is over its budget (`agent-description-long`), that
 * preloads a skill the model cannot invoke (`preload-user-only`, named by the
 * skill) or more skill text than its budget (`preload-over-budget`), and a
 * plugin whose listed descriptions (`listing-over-budget`) or model-invocable
 * skills (`skills-over-budget`) exceed theirs. A budget note's `name` holds
 * the count and the budget.
 *
 * @public
 */
export type BuildNoteKind = (typeof BUILD_NOTE_KINDS)[number];

/**
 * One info-level fact about a build: something the target dropped, degraded
 * or omitted, or a budget the plugin is over. A note never fails a build.
 *
 * @public
 */
export interface BuildNote {
	readonly target: KnownTargetId;
	/** Plugin-relative source path (e.g. `agents/okf-docs.md`, `skills/x/SKILL.md`, `skills/x/references/y.md`), or `config` for hooks and servers. */
	readonly path: string;
	readonly kind: BuildNoteKind;
	/** The field, tool or event name, e.g. `color`, `ToolSearch`, `Notification`, `lspServers.md.diagnostics`. */
	readonly name: string;
}

/** The path of notes about the config: hooks and servers. */
export const CONFIG_NOTE_PATH = "config";

const compare = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

// Components by path, then the config; within a path, by kind in BUILD_NOTE_KINDS order, then by name.
const order = (a: BuildNote, b: BuildNote): number =>
	Number(a.path === CONFIG_NOTE_PATH) - Number(b.path === CONFIG_NOTE_PATH) ||
	compare(a.path, b.path) ||
	BUILD_NOTE_KINDS.indexOf(a.kind) - BUILD_NOTE_KINDS.indexOf(b.kind) ||
	compare(a.name, b.name);

/** The notes without duplicates, sorted by path (the config last), then kind, then name. */
export const sortNotes = (notes: ReadonlyArray<BuildNote>): ReadonlyArray<BuildNote> => {
	const seen = new Set<string>();
	return notes
		.filter((note) => {
			const key = `${note.target}\0${note.path}\0${note.kind}\0${note.name}`;
			if (seen.has(key)) return false;
			seen.add(key);
			return true;
		})
		.sort(order);
};
