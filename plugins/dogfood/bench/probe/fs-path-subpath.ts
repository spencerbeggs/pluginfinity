import * as NodeFileSystem from "@effect/platform-node/NodeFileSystem";
import * as NodePath from "@effect/platform-node/NodePath";
import * as Effect from "effect/Effect";
import * as FileSystem from "effect/FileSystem";
import * as Layer from "effect/Layer";

Effect.runPromise(
	Effect.flatMap(FileSystem.FileSystem, (fs) => fs.exists("/tmp")).pipe(
		Effect.as("ok"),
		Effect.provide(Layer.mergeAll(NodeFileSystem.layer, NodePath.layer)),
	),
).then((s) => process.stdout.write(s));
