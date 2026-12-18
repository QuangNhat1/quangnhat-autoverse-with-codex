// Medium: only reduce dense wheel components and grille lattice. Keep all body panels,
// badges, trim, glazing, and lighting geometry at the source triangle count.
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { simplifyPrimitive, meshopt } from "@gltf-transform/functions";
import { MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";
import { writeFile } from "node:fs/promises";

const [input, output, option] = process.argv.slice(2);
if (!input || !output)
  throw Error("node scripts/lod.mjs ultra.glb output.glb [--low]");
await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder });
const doc = await io.read(input);
const low = option === "--low";
for (const mesh of doc.getRoot().listMeshes()) {
  for (const p of mesh.listPrimitives()) {
    const before = p.getIndices().getCount() / 3;
    const wheel = mesh.getName().startsWith("Wheel");
    const dense = wheel || ["FixedBrakes", "Grilles"].includes(mesh.getName());
    if (before < (wheel ? 12500 : 50000) || (!dense && !low)) continue;
    // Low: keep open panel edges fixed. Thin badges, lenses and small
    // components remain unchanged. Stop early if the error limit is hit.
    simplifyPrimitive(p, {
      simplifier: MeshoptSimplifier,
      ratio: low ? (dense ? 0.05 : 0.33) : 0.16,
      error: low && dense ? 0.00042 : 0.00018,
      lockBorder: !low || !dense,
    });
    console.log(
      mesh.getName(),
      p.getMaterial().getName(),
      before,
      p.getIndices().getCount() / 3,
    );
  }
}
await doc.transform(
  meshopt({
    encoder: MeshoptEncoder,
    level: "high",
    quantizationVolume: "scene",
    quantizePosition: 16,
    quantizeTexcoord: 14,
  }),
);
await writeFile(output, await io.writeBinary(doc), { flag: "wx" });
