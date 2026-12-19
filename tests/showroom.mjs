// Requires either the staged, verified GLBs or a private offline bundle.
import { chromium, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
const w = Number(process.env.WIDTH || 390);
const offline = process.env.OFFLINE;
const errors = [];
const url = "http://127.0.0.1:3000/";
try {
  const page = await browser.newPage({
    viewport: { width: w, height: w > 700 ? 768 : 844 },
    reducedMotion: "reduce",
    offline: !!offline,
  });
  page.setDefaultTimeout(90000);
  page.on("pageerror", (e) => {
    console.error(e.message);
    errors.push(e.message);
  });
  page.on("console", (m) => {
    if (m.type() === "error") console.error(m.text());
  });
  if (offline) {
    await page.route(url, (r) =>
      r.fulfill({
        body: readFileSync(offline),
        contentType: "text/html;charset=utf-8",
      }),
    );
    page.on("request", (req) => {
      if (req.url() !== url && req.url().startsWith("http"))
        errors.push(req.url());
    });
  }
  const start = Date.now();
  await page.goto(url);
  await page.locator("canvas").waitFor();
  await page.locator(".prompt").waitFor({ state: "hidden" });
  const shot = async (id) => {
    if (process.env.SHOTS)
      await page.screenshot({
        path: process.env.SHOTS + "/" + w + "-" + id + ".png",
        fullPage: true,
        timeout: 90000,
      });
    console.log(id, Date.now() - start);
  };
  const colors = async () =>
    page.evaluate(() => {
      const canvas = document.querySelector("canvas");
      const ctx = document.createElement("canvas").getContext("2d");
      ctx.drawImage(canvas, 0, 0, 200, 120);
      const data = ctx.getImageData(0, 0, 200, 120).data;
      let orange = 0,
        blue = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i] > data[i + 2] + 65 && data[i] > 100) orange++;
        if (data[i + 2] > data[i] + 60 && data[i + 2] > 85) blue++;
      }
      return { orange, blue };
    });
  await expect
    .poll(async () => (await colors()).orange, { timeout: 90000 })
    .toBeGreaterThan(300);
  await shot("home");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    w,
  );
  const nav = page.locator("nav button");
  await nav.nth(2).click();
  await page.getByTitle("Burton Blue").click();
  await expect
    .poll(async () => (await colors()).blue, { timeout: 90000 })
    .toBeGreaterThan(300);
  console.log(
    browser.version(),
    w,
    await page.getByLabel("Quality").inputValue(),
    await colors(),
  );
  await shot("config");
  const heading = page.locator(".config .heading");
  expect(await heading.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await page
    .getByLabel("Camera", { exact: true })
    .selectOption({ label: "Front wheel" });
  await page.getByRole("slider").press("PageUp");
  await expect(page.locator(".config output")).toHaveText("36°");
  await expect(page.locator(".focus")).toHaveCount(0);
  await shot("wheel-config");
  await page.getByLabel("Camera", { exact: true }).selectOption("0");
  await page.getByText("Matte", { exact: true }).click();
  await expect(page.getByText("Matte", { exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await nav.nth(1).click();
  await page.getByTitle("Hotspots").click();
  await page.locator(".markers button").first().click();
  await expect(page.locator(".focus h3")).toHaveText("Headlight");
  await page.getByTitle("Headlights", { exact: true }).click();
  await shot("focus");
  await page.getByTitle("Photo", { exact: true }).click();
  await nav.nth(4).click();
  const link = page.locator("a[download]").first();
  await link.waitFor();
  const downloading = page.waitForEvent("download");
  await link.click();
  const download = await downloading;
  const png = readFileSync(await download.path());
  expect(png.subarray(1, 4).toString()).toBe("PNG");
  expect(png.length).toBeGreaterThan(10000);
  expect(errors).toEqual([]);
  console.log("PASS PNG", png.length);
} finally {
  await browser.close();
}
