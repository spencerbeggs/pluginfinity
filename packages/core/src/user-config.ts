import { Schema } from "effect";

const Text = Schema.String.check(Schema.isMinLength(1));

const Option = Schema.Struct({
	type: Schema.Literals(["string", "number", "boolean", "directory", "file"]),
	title: Text,
	description: Text,
	required: Schema.optionalKey(Schema.Boolean),
	default: Schema.optionalKey(
		Schema.Union([Schema.String, Schema.Finite, Schema.Boolean, Schema.Array(Schema.String)]),
	),
	/** The choices of a `string` option. Claude Code 2.1.271 or later; an older one cannot load the plugin. */
	options: Schema.optionalKey(Schema.Array(Schema.String).check(Schema.isMinLength(1))),
	multiple: Schema.optionalKey(Schema.Boolean),
	sensitive: Schema.optionalKey(Schema.Boolean),
	min: Schema.optionalKey(Schema.Finite),
	max: Schema.optionalKey(Schema.Finite),
});

// The rules that span fields, each on the field it is about.
const optionRules = (option: typeof Option.Type): Array<{ path: Array<string>; issue: string }> => {
	const issues: Array<{ path: Array<string>; issue: string }> = [];
	const refuse = (field: string, issue: string) => issues.push({ path: [field], issue });
	const { type, options } = option;
	if (options !== undefined) {
		if (type !== "string") refuse("options", 'options is for a string option; remove it or set type to "string"');
		if (option.multiple === true || option.sensitive === true)
			refuse("options", "options cannot be used with multiple or sensitive; remove one of them");
		if (options.some((choice) => choice.length < 1 || choice.length > 64))
			refuse("options", "each of options must be 1 to 64 characters");
		if (option.default !== undefined && !options.some((choice) => choice === option.default))
			refuse("default", "default must be one of options; change it or add it to options");
	}
	for (const bound of ["min", "max"] as const) {
		if (option[bound] !== undefined && type !== "number")
			refuse(bound, `${bound} is for a number option; remove it or set type to "number"`);
	}
	return issues;
};

/**
 * One setting a plugin asks its user for, in Claude Code's `userConfig` shape.
 * Strict: the host does not load a plugin whose option has an unknown key.
 *
 * @public
 */
export const UserConfigOption = Option.check(Schema.makeFilter(optionRules));

/**
 * A plugin's `userConfig`: its options keyed by the name `${user_config.KEY}`
 * refers to.
 *
 * @public
 */
export const UserConfig = Schema.Record(Schema.String, UserConfigOption).check(
	Schema.makeFilter((options) =>
		Object.keys(options)
			.filter((key) => !/^[A-Za-z_]\w*$/.test(key))
			.map((key) => ({
				path: [key],
				issue: `${key} is not a userConfig key; use letters, digits and _, not starting with a digit`,
			})),
	),
);
