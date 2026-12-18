import { chromium, expect } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
const fixture = join(mkdtempSync(join(tmpdir(), "av-")), "test.glb");
execFileSync("blender", [
  "-b",
  "--factory-startup",
  "-t",
  "2",
  "--python-exit-code",
  "1",
  "--python-expr",
  `import bpy; bpy.ops.export_scene.gltf(filepath=${JSON.stringify(fixture)},export_cameras=False,export_lights=False)`,
]);
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage();
  p.setDefaultTimeout(60000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") console.error(m.text());
  });
  // This test covers only the local import path and runs without private assets.
  await p.route("**/models/*.glb", (r) =>
    r.fulfill({ status: 200, body: "invalid" }),
  );
  const res = await p.goto("http://localhost:3000");
  console.log(
    browser.version(),
    res.status(),
    await p.evaluate(
      () => performance.getEntriesByType("navigation")[0].loadEventEnd,
    ),
  );
  for (const [width, height] of [
    [390, 844],
    [768, 1024],
    [1366, 768],
  ]) {
    await p.setViewportSize({ width, height });
    await expect(p.locator("h1")).toContainText("720S");
    expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(
      width,
    );
    if (process.env.SHOTS)
      await p.screenshot({
        path: process.env.SHOTS + "/" + width + ".png",
        fullPage: true,
      });
  }
  await p.getByText("VI", { exact: true }).click();
  await p.getByText("Khám phá 3D").click();
  const input = p.locator("input[type=file]");
  await input.setInputFiles({
    name: "bad.glb",
    mimeType: "model/gltf-binary",
    buffer: Buffer.from("invalid"),
  });
  await expect(p.getByRole("status")).toContainText("WebGL");
  await input.setInputFiles(fixture);
  await p.locator("select[aria-label=Camera]").selectOption("2");
  await p.getByTitle("Studio", { exact: true }).click();
  await p.getByTitle("Tự xoay").click();
  await p.waitForFunction(() => {
    const c = document.querySelector("canvas"),
      ctx = document.createElement("canvas").getContext("2d");
    ctx.drawImage(c, 0, 0, 100, 100);
    const data = ctx.getImageData(0, 0, 100, 100).data;
    return data[0] > 155 && Math.abs(data[0] - data[20200]) > 10;
  });
  await p.getByTitle("Chụp ảnh").click();
  await p.getByText("Thư viện").click();
  await expect(p.locator("a[download]")).toHaveAttribute(
    "href",
    /^data:image\/png/,
  );
  expect(errors).toEqual([]);
  console.log("PASS");
} finally {
  await browser.close();
}
