// Generate a private image gallery for clients without WebGL 2, using
// the same model, paint controls and camera presets as the real-time view.
import { chromium, expect } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

const output = process.argv[2];
if (!output) throw Error("Choose a new private directory for render output");
await mkdir(output);
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1460, height: 902 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(120000);
  await page.goto("http://127.0.0.1:3000/");
  await page.locator("canvas").waitFor();
  const nav = page.locator("nav button");
  await nav.nth(1).click();
  const quality = page.getByLabel("Quality");
  await quality.selectOption("medium");
  await expect(quality).toHaveValue("medium", { timeout: 120000 });
  await expect(page.getByLabel("Lighting")).toBeVisible();
  const capture = async (name) => {
    const url = await page.locator("canvas").evaluate(async (canvas) => {
      for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
      return canvas.toDataURL("image/png");
    });
    const frame = sharp(Buffer.from(url.split(",")[1], "base64"));
    const stats = await frame.stats();
    if (stats.channels[0].stdev < 15) throw Error("Blank canvas");
    const bytes = await frame.webp({ quality: 93 }).toBuffer();
    await writeFile(output + "/" + name + ".webp", bytes, { flag: "wx" });
    console.log(name, bytes.length);
  };
  const camera = page.getByLabel("Camera", { exact: true });
  await capture("orange");
  for (const [key, label] of Object.entries({
    side: "Side",
    rear: "Rear ¾",
    wheel: "Front wheel",
    nose: "Nose badge",
    plate: "Rear plate",
    front: "Front",
    top: "Top",
  })) {
    await camera.selectOption({ label });
    await capture(key);
  }
  await camera.selectOption("0");
  for (const [key, label] of Object.entries({
    blue: "Burton Blue",
    white: "Silica White",
    black: "Onyx Black",
    red: "Vermilion Red",
    silver: "Satin Silver",
  })) {
    await nav.nth(2).click();
    await page.getByTitle(label).click();
    await nav.nth(1).click();
    await capture(key);
  }
} finally {
  await browser.close();
}
