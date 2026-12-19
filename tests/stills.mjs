import { chromium, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--disable-webgl"],
});
try {
  for (const width of [1366, 390]) {
    const offline = width === 390 && process.env.OFFLINE;
    const page = await browser.newPage({
      offline: !!offline,
      viewport: { width, height: 844 },
    });
    const url = "http://127.0.0.1:3000/";
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    if (offline) {
      await page.route(url, (r) =>
        r.fulfill({
          body: readFileSync(offline),
          contentType: "text/html;charset=utf-8",
        }),
      );
      page.on("request", (r) => {
        if (r.url() !== url && r.url().startsWith("http")) errors.push(r.url());
      });
    }
    await page.goto(url);
    const nav = page.locator("nav button");
    await page.locator(".stills img").waitFor();
    await page.getByText("VI", { exact: true }).click();
    await expect(page.locator(".still-hint")).toContainText("WebGL 2");
    if (process.env.SHOTS)
      await page.screenshot({
        path: process.env.SHOTS + "/" + width + "-fallback.png",
        fullPage: true,
      });
    await nav.nth(1).click();
    const loaded = async () =>
      page.locator(".stills img").evaluate(async (img) => {
        await img.decode();
        return img.naturalWidth;
      });
    for (let i = 0; i < 8; i++) {
      expect(await loaded()).toBe(1460);
      await page.getByLabel("Tiếp", { exact: true }).click();
    }
    await nav.nth(2).click();
    await page.getByTitle("Burton Blue").click();
    expect(await loaded()).toBe(1460);
    await expect(page.locator(".still-row")).toContainText("Burton Blue");
    await nav.nth(4).click();
    const photos = page.locator(".render-grid img");
    await expect(photos).toHaveCount(13);
    for (const image of await photos.all()) {
      await image.scrollIntoViewIfNeeded();
      await image.evaluate((img) => img.decode());
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    expect(errors).toEqual([]);
    console.log("PASS", width, offline ? "offline" : "web");
    await page.close();
  }
} finally {
  await browser.close();
}
