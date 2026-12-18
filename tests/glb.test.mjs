import test from "node:test";
import assert from "node:assert/strict";
import { inspect } from "../components/glb.mjs";
function wrap(json) {
  const b = new TextEncoder().encode(JSON.stringify(json));
  const a = new ArrayBuffer(20 + b.length);
  new Uint32Array(a, 0, 5).set([
    0x46546c67,
    2,
    a.byteLength,
    b.length,
    0x4e4f534a,
  ]);
  new Uint8Array(a, 20).set(b);
  return a;
}
test("embedded", () =>
  assert.equal(inspect(wrap({ meshes: [{}] })).meshes.length, 1));
test("external texture", () =>
  assert.throws(() =>
    inspect(wrap({ meshes: [{}], images: [{ uri: "https://example.com" }] })),
  ));
test("truncated", () => assert.throws(() => inspect(new ArrayBuffer(10))));
test("empty", () => assert.throws(() => inspect(wrap({}))));
