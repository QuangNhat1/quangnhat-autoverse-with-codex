// Build a private copy for the asset owner. Keep the result outside the repo.
import { build } from "esbuild";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
const dest = process.argv[2];
if (!dest?.endsWith(".html") || resolve(dest).startsWith(process.cwd() + "/"))
  throw Error("Choose a new .html file outside the checkout");
const js = await build({
  stdin: {
    contents: `import {createRoot} from 'react-dom/client';import Page from './app/page';createRoot(document.getElementById('app')).render(<Page/>);`,
    loader: "tsx",
    resolveDir: process.cwd(),
  },
  define: { "process.env.NODE_ENV": '"production"' },
  jsx: "automatic",
  bundle: true,
  minify: true,
  metafile: true,
  write: false,
  legalComments: "inline",
  platform: "browser",
  target: "es2022",
});
const dir = ".next/static/css/";
const css = readdirSync(dir)
  .filter((f) => f.endsWith(".css"))
  .map((f) => readFileSync(dir + f, "utf8"))
  .join("\n");
const { angles, finishes } = JSON.parse(
  readFileSync("data/gallery.json", "utf8"),
);
const views = [...new Set([...angles.map(([key]) => key), ...finishes])];
const scripts = [
  "/models/v4-high.glb",
  "/models/v4-medium.glb",
  "/models/v4-low.glb",
  "/studio.exr",
  ...views.map((name) => "/models/views/" + name + ".webp"),
  "/models/v4-market.hdr",
  "/models/v4-esplanade.hdr",
]
  .map(
    (path) =>
      `<script type="application/octet-stream" id="${path}">${readFileSync("public" + path, "base64")}</script>`,
  )
  .join("");
const packages = new Set(
  Object.keys(js.metafile.inputs)
    .map((x) => x.match(/^node_modules\/(?:@[^/]+\/)?[^/]+/)?.[0])
    .filter(Boolean),
);
packages.add("node_modules/meshoptimizer");
packages.add("node_modules/tailwindcss");
const notices = [
  "Studio HDRI • Greg Zaal / Poly Haven • CC0",
  "Private preview. Vehicle, decals, sidewall and other environments from the supplied Blender scenes. Redistribution rights have not been verified.",
];
for (const pkg of packages) {
  const license = readdirSync(pkg).find((file) =>
    /^licen[cs]e(\.(txt|md))?$/i.test(file),
  );
  if (license)
    notices.push(pkg + "\n" + readFileSync(pkg + "/" + license, "utf8"));
  else if (pkg === "node_modules/@react-three/fiber")
    notices.push(pkg + "\n" + readFileSync("docs/R3F-LICENSE.txt", "utf8"));
  else throw Error("Check license: " + pkg);
}
const escapeScript = (text) => text.replace(/<\/script/gi, "<\\/script");
writeFileSync(
  dest,
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AutoVerse • McLaren 720S</title><link rel="icon" href="data:,"><style>${css}</style></head><body><div id="app"></div>${scripts}<script type="text/plain" id="credits">${escapeScript(notices.join("\n\n"))}</script><script>${escapeScript(js.outputFiles[0].text)}</script></body></html>`,
  { flag: "wx" },
);
