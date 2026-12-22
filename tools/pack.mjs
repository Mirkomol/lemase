import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { meshopt } from "@gltf-transform/functions";
import { MeshoptEncoder, MeshoptDecoder } from "meshoptimizer";
import { readdir } from "node:fs/promises";
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready]);
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({
    "meshopt.encoder": MeshoptEncoder,
    "meshopt.decoder": MeshoptDecoder,
  });
for (const f of await readdir("public/models")) {
  if (!f.endsWith(".glb")) continue;
  const path = "public/models/" + f;
  const doc = await io.read(path);
  if (
    doc
      .getRoot()
      .listExtensionsUsed()
      .some((e) => e.extensionName === "EXT_meshopt_compression")
  )
    continue;
  await doc.transform(meshopt({ encoder: MeshoptEncoder, level: "medium" }));
  await io.write(path, doc);
  console.log(
    f,
    doc
      .getRoot()
      .listNodes()
      .map((n) => n.getName()),
  );
}
