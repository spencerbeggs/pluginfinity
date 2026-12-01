import * as Effect from "effect/Effect";
import * as Schema from "effect/Schema";

const S = Schema.Struct({ a: Schema.String, b: Schema.optionalKey(Schema.Number) });
const v = Schema.decodeUnknownSync(S)({ a: "x" });
Effect.runPromise(Effect.succeed(v.a)).then((s) => process.stdout.write(s));
