// Split the evaluated, axis-aligned wheel mesh without resampling the geometry.
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { compactPrimitive, prune } from "@gltf-transform/functions";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import assert from "node:assert/strict";

const dir = process.argv[2];
if (!dir) throw Error("node scripts/prepare.mjs /path/to/export");
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(join(dir, "vehicle.glb"));
const root = doc.getRoot();
const scene = root.listScenes()[0];
const source = scene.listChildren().find((n) => n.getName() === "Wheels");
assert.deepEqual(source.getTranslation(), [0, 0, 0]);
assert.deepEqual(source.getRotation(), [0, 0, 0, 1]);
assert.deepEqual(source.getScale(), [1, 1, 1]);
const parts = source.getMesh().listPrimitives();
const fixed = parts.find((p) => p.getMaterial().getName() === "AV_Calipers");
assert.ok(fixed);
source.setName("FixedBrakes").getMesh().setName("FixedBrakes");

// A bump input in Cycles must become a tangent-space normal in glTF.
// Keep the height map's aspect ratio and a flat border at bead and tread.
const {
  data,
  info: { width, height },
} = await sharp(join(dir, "sidewall.png"))
  .resize({ width: 4096 })
  .removeAlpha()
  .greyscale()
  .raw()
  .toBuffer({ resolveWithObject: true });
const rgb = Buffer.alloc(width * height * 3);
for (let i = 0; i < data.length; i++) {
  const border =
    i < width * 3 ||
    i >= data.length - width * 3 ||
    i % width < 1 ||
    i % width === width - 1;
  const x = border ? 0 : (data[i - 1] - data[i + 1]) / 130;
  const y = border ? 0 : (data[i + width] - data[i - width]) / 130;
  const scale = 127 / Math.hypot(x, y, 1);
  rgb[i * 3] = Math.round(128 + x * scale);
  rgb[i * 3 + 1] = Math.round(128 + y * scale);
  rgb[i * 3 + 2] = Math.round(128 + scale);
}
const normal = doc
  .createTexture("Sidewall")
  .setMimeType("image/png")
  .setImage(
    await sharp(rgb, { raw: { width, height, channels: 3 } })
      .png()
      .toBuffer(),
  );
const rubber = parts.find((p) => p.getMaterial().getName() === "AV_Tyres");
const tyre = rubber
  .getMaterial()
  .clone()
  .setName("AV_Sidewall")
  .setNormalTexture(normal)
  .setNormalScale(0.52);
rubber.setMaterial(tyre);

// The source has four disconnected quadrants. Assert this for every face.
// Separate parent pivots keep quantization transforms off the rotation axis.
const wheels = ["FrontLeft", "FrontRight", "RearLeft", "RearRight"].map(
  (label) => {
    const pivot = doc.createNode("Pivot" + label);
    const child = doc
      .createNode("Wheel" + label)
      .setMesh(doc.createMesh("Wheel" + label));
    scene.addChild(pivot.addChild(child));
    return { pivot, child };
  },
);
for (const prim of parts) {
  if (prim === fixed) continue;
  const xyz = prim.getAttribute("POSITION").getArray();
  const index = prim.getIndices().getArray();
  const group = (i) => (xyz[3 * i] > 0 ? 0 : 1) + (xyz[3 * i + 2] > 0 ? 0 : 2);
  const sizes = new Uint32Array(4);
  for (let i = 0; i < index.length; i += 3) {
    const k = group(index[i]);
    assert.equal(k, group(index[i + 1]));
    assert.equal(k, group(index[i + 2]));
    sizes[k] += 3;
  }
  const indices = Array.from(sizes, (n) => new Uint32Array(n));
  sizes.fill(0);
  for (const i of index) {
    const k = group(i);
    indices[k][sizes[k]++] = i;
  }
  for (const [k, { child, pivot }] of wheels.entries()) {
    assert.ok(sizes[k] > 0);
    const copy = prim
      .clone()
      .setIndices(prim.getIndices().clone().setArray(indices[k]));
    compactPrimitive(copy);
    child.getMesh().addPrimitive(copy);
    if (prim === rubber) {
      const pos = copy.getAttribute("POSITION");
      const min = pos.getMin([]),
        max = pos.getMax([]);
      const center = min.map((v, i) => (v + max[i]) / 2);
      assert.ok(Math.abs(max[1] - min[1] - (max[2] - min[2])) < 0.001);
      pivot.setTranslation(center);
      child.setTranslation(center.map((x) => -x));
      console.log(pivot.getName(), center);
    }
  }
  source.getMesh().removePrimitive(prim);
  prim.dispose();
}
await doc.transform(prune({ keepAttributes: true, keepIndices: true }));
await writeFile(join(dir, "ultra.glb"), await io.writeBinary(doc), {
  flag: "wx",
});
