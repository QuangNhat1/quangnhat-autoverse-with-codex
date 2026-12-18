// Compare projected geometry, independently of studio settings or browser/GPU.
import assert from "node:assert/strict";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { MeshoptDecoder } from "meshoptimizer";
import { join } from "node:path";

const dir = process.argv[2];
if (!dir) throw Error("node tests/geometry.mjs /path/to/four/GLBs");
await MeshoptDecoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.decoder": MeshoptDecoder });
const width = 1024,
  height = 540;
// 218 pixels per scene unit, orthographic, pixel-center sampling.
function raster(mask, xy, indices) {
  for (let i = 0; i < indices.length; i += 3) {
    const a = 2 * indices[i],
      b = 2 * indices[i + 1],
      c = 2 * indices[i + 2];
    const ax = xy[a],
      ay = xy[a + 1],
      bx = xy[b],
      by = xy[b + 1],
      cx = xy[c],
      cy = xy[c + 1];
    const top = Math.max(0, Math.ceil(Math.min(ay, by, cy))),
      bottom = Math.min(height - 1, Math.floor(Math.max(ay, by, cy)));
    if (top > bottom) continue;
    const l = Math.max(0, Math.ceil(Math.min(ax, bx, cx))),
      r = Math.min(width - 1, Math.floor(Math.max(ax, bx, cx)));
    for (let y = top; y <= bottom; y++)
      for (let x = l; x <= r; x++) {
        const ab = (bx - ax) * (y - ay) - (by - ay) * (x - ax);
        const bc = (cx - bx) * (y - by) - (cy - by) * (x - bx);
        const ca = (ax - cx) * (y - cy) - (ay - cy) * (x - cx);
        if ((ab >= 0 && bc >= 0 && ca >= 0) || (ab <= 0 && bc <= 0 && ca <= 0))
          mask[y * width + x] = 1;
      }
  }
}
async function project(quality) {
  const baseline = quality === "obj";
  const doc = await io.read(
    baseline ? process.argv[3] : join(dir, quality + ".glb"),
  );
  let triangles = 0;
  const masks = [0, Math.PI / 4, Math.PI / 2].map((angle) => ({
    cos: Math.cos(angle),
    sin: Math.sin(angle),
    mask: new Uint8Array(width * height),
  }));
  const root = doc.getRoot();
  assert.equal(root.listMeshes().length, baseline ? 7 : 11);
  assert.equal(root.listMaterials().length, baseline ? 19 : 20);
  if (!baseline) {
    assert.equal(root.listTextures().length, 3);
    const mat = (name) =>
      root.listMaterials().find((m) => m.getName() === name);
    assert.ok(
      mat("AV_FrontPlaqueImage").getBaseColorTexture().getImage().length,
    );
    assert.ok(mat("AV_stand").getBaseColorTexture().getImage().length);
    assert.ok(mat("AV_Sidewall").getNormalTexture().getImage().length);
    assert.equal(mat("AV_Tyres").getNormalTexture(), null);
    const pivots = root
      .listNodes()
      .filter((n) => n.getName().startsWith("Pivot"));
    assert.equal(pivots.length, 4);
    for (const pivot of pivots) {
      const [x, y, z] = pivot.getTranslation();
      assert.ok(Math.abs(Math.abs(x) - (z > 0 ? 0.763 : 0.7755)) < 0.001);
      assert.ok(Math.abs(y - (z > 0 ? 0.327 : 0.324)) < 0.001);
      assert.ok(Math.abs(z - (z > 0 ? 1.092 : -1.332)) < 0.001);
      const wheel = pivot.listChildren()[0].getMesh();
      assert.deepEqual(
        wheel
          .listPrimitives()
          .map((p) => p.getMaterial().getName())
          .sort(),
        ["AV_McLaren.black", "AV_Metal-brake_discs", "AV_Rims", "AV_Sidewall"],
      );
      const rubber = wheel
        .listPrimitives()
        .find((p) => p.getMaterial() === mat("AV_Sidewall"));
      const uv = rubber.getAttribute("TEXCOORD_0");
      assert.ok(uv.getMax([]).every((v, i) => v - uv.getMin([])[i] > 0.9));
    }
    const brakes = root.listNodes().find((n) => n.getName() === "FixedBrakes");
    assert.deepEqual(
      brakes
        .getMesh()
        .listPrimitives()
        .map((p) => p.getMaterial().getName()),
      ["AV_Calipers"],
    );
  }
  for (const node of doc.getRoot().listNodes()) {
    if (!node.getMesh()) continue;
    const m = node.getWorldMatrix();
    for (const prim of node.getMesh().listPrimitives()) {
      const pos = prim.getAttribute("POSITION"),
        normal = prim.getAttribute("NORMAL"),
        indices = prim.getIndices().getArray();
      triangles += indices.length / 3;
      const projected = masks.map(() => new Float32Array(pos.getCount() * 2));
      const p = [],
        n = [];
      for (let i = 0; i < pos.getCount(); i++) {
        pos.getElement(i, p);
        normal.getElement(i, n);
        assert.ok(Math.abs(Math.hypot(...n) - 1) < 0.02);
        const x = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12];
        const y = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13];
        const z = m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14];
        assert.ok(
          Math.abs(x) < 1 && y > -0.001 && y < 1.14 && Math.abs(z) < 2.07,
        );
        for (let j = 0; j < masks.length; j++) {
          projected[j][2 * i] =
            width / 2 + 218 * (x * masks[j].cos - z * masks[j].sin) - 0.5;
          projected[j][2 * i + 1] = height / 2 + 218 * (y - 0.567) - 0.5;
        }
      }
      for (let j = 0; j < masks.length; j++)
        raster(masks[j].mask, projected[j], indices);
    }
  }
  console.log(quality, triangles);
  return { masks, triangles };
}
const original = await project("ultra");
for (const level of [
  "high",
  "medium",
  "low",
  ...(process.argv[3] ? ["obj"] : []),
]) {
  const { masks, triangles } = await project(level);
  if (level === "high" || level === "obj")
    assert.equal(triangles, original.triangles);
  else assert.ok(triangles < original.triangles);
  const scores = masks.map(({ mask }, j) => {
    const other = original.masks[j].mask;
    let intersection = 0,
      union = 0;
    for (let i = 0; i < mask.length; i++) {
      intersection += mask[i] & other[i];
      union += mask[i] | other[i];
    }
    return intersection / union;
  });
  console.log("front / diagonal / side IoU", scores);
  assert.ok(scores.every((n) => n > 0.99));
}
