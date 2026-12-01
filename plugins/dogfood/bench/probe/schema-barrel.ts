import { Effect, Schema } from "effect";

const S = Schema.Struct({ a: Schema.String, b: Schema.optionalKey(Schema.Number) });
const v = Schema.decodeUnknownSync(S)({ a: "x" });
Effect.runPromise(Effect.succeed(v.a)).then((s) => process.stdout.write(s));
