// Only self-contained GLBs are accepted. No sidecar requests.
export function inspect(buffer) {
  const v = new DataView(buffer);
  if (
    v.byteLength < 20 ||
    v.getUint32(0, true) !== 0x46546c67 ||
    v.getUint32(4, true) !== 2 ||
    v.getUint32(8, true) !== buffer.byteLength ||
    v.getUint32(16, true) !== 0x4e4f534a
  )
    throw Error("GLB 2.0");
  const json = JSON.parse(
    new TextDecoder().decode(new Uint8Array(buffer, 20, v.getUint32(12, true))),
  );
  if (
    !json.meshes?.length ||
    [...(json.buffers ?? []), ...(json.images ?? [])].some(
      (x) => x.uri && !x.uri.startsWith("data:"),
    )
  )
    throw Error("Embedded assets required");
  return json;
}
