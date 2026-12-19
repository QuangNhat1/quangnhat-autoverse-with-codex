import { inspect } from "./glb.mjs";
import { car } from "../data/car";

export type Source = "low" | "medium" | "high" | File;
export type Asset = {
  bytes: ArrayBuffer;
  trusted: boolean;
  fromBlend: boolean;
  version?: string;
};

// Offline copies include the exact same binaries as base64 script elements.
export function embedded(path: string) {
  const encoded = document.getElementById(path)?.textContent;
  if (!encoded) return;
  const raw = atob(encoded);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes.buffer;
}

export async function loadAsset(
  source: Source,
  signal: AbortSignal,
  progress: (n: number) => void,
): Promise<Asset> {
  const path =
    typeof source === "string" ? "/models/v4-" + source + ".glb" : "";
  let bytes = path ? embedded(path) : undefined;
  if (!bytes) {
    const input =
      typeof source === "string" ? await fetch(path, { signal }) : source;
    if (input instanceof Response && !input.ok) throw Error("Missing asset");
    const length =
      input instanceof Response
        ? Number(input.headers.get("content-length"))
        : input.size;
    const reader = (
      input instanceof Response ? input.body : input.stream()
    )!.getReader();
    const chunks: Uint8Array<ArrayBuffer>[] = [];
    let size = 0;
    try {
      for (;;) {
        signal.throwIfAborted();
        const { value, done } = await reader.read();
        if (done) break;
        chunks.push(value);
        size += value.length;
        if (length) progress(Math.min(99, Math.floor((size * 100) / length)));
      }
      bytes = await new Blob(chunks).arrayBuffer();
    } finally {
      await reader.cancel().catch(() => {});
    }
  }
  signal.throwIfAborted();
  inspect(bytes);
  progress(100);
  const digest =
    crypto.subtle && (await crypto.subtle.digest("SHA-256", bytes));
  const hash =
    digest &&
    Array.from(new Uint8Array(digest), (c) =>
      c.toString(16).padStart(2, "0"),
    ).join("");
  const version = Object.keys(car.assets).find((k) => car.assets[k] === hash);
  if (typeof source === "string" && source !== version)
    throw Error("Unverified model");
  const previous = Object.keys(car.previous).find(
    (k) => car.previous[k] === hash,
  );
  return {
    bytes,
    version: version || previous,
    trusted: !!(version || previous),
    fromBlend: !!version,
  };
}
