import { Effect } from "effect";

Effect.runPromise(Effect.succeed('{"x":"deny"}')).then((s) => process.stdout.write(s));
