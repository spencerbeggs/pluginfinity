import { NodeFileSystem, NodePath } from "@effect/platform-node";
import { Effect, FileSystem, Layer } from "effect";

Effect.runPromise(
	Effect.flatMap(FileSystem.FileSystem, (fs) => fs.exists("/tmp")).pipe(
		Effect.map(() => '{"x":"deny"}'),
		Effect.provide(Layer.mergeAll(NodeFileSystem.layer, NodePath.layer)),
	),
).then((s) => process.stdout.write(s));
