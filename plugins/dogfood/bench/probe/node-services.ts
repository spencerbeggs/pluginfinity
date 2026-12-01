import { NodeServices } from "@effect/platform-node";
import { Effect, FileSystem } from "effect";

Effect.runPromise(
	Effect.flatMap(FileSystem.FileSystem, (fs) => fs.exists("/tmp")).pipe(
		Effect.map(() => '{"x":"deny"}'),
		Effect.provide(NodeServices.layer),
	),
).then((s) => process.stdout.write(s));
