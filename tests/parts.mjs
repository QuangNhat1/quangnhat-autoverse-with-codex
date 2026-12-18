// Offline browser-to-CLI round trip. Only temporary synthetic data is used.
import { chromium, expect } from "@playwright/test";
import { randomBytes, createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import {
  mkdtempSync,
  writeFileSync,
  readFileSync,
  existsSync,
  statSync,
  rmSync,
} from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const dir = mkdtempSync(join(tmpdir(), "av-parts-"));
const file = join(dir, "tệp thử.rar");
const chunk = 30 * 1024 ** 2;
const bytes = randomBytes(chunk * 2 + 199);
const hash = (data) => createHash("sha256").update(data).digest("hex");
const original = hash(bytes);
writeFileSync(file, bytes);
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
});
try {
  const p = await browser.newPage({ offline: true, acceptDownloads: true });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  // Serve only this local page from memory. Managed Chrome blocks file: URLs.
  const url = "http://localhost/chia-tep.html";
  await p.route(url, (route) =>
    route.fulfill({
      path: "scripts/chia-tep.html",
      contentType: "text/html; charset=utf-8",
    }),
  );
  p.on("request", (r) => {
    if (r.url() !== url && /^https?:/.test(r.url())) errors.push(r.url());
  });
  await p.goto(url);
  await p.setInputFiles("#source", file);
  if (await p.locator("#individual").isVisible()) await p.click("#individual");
  const links = p.locator("#links a");
  await expect(links).toHaveCount(3);
  const parts = [];
  for (let i = 0; i < 3; i++) {
    const download = p.waitForEvent("download", { timeout: 10000 });
    await links.nth(i).click();
    const zip = await download;
    const name = join(dir, zip.suggestedFilename());
    await zip.saveAs(name);
    expect(statSync(name).size).toBeLessThan(32 * 1024 ** 2);
    parts.push(name);
  }
  const out = join(dir, "result.rar");
  const run = (files) =>
    spawnSync("python3", ["scripts/join_parts.py", out, ...files], {
      encoding: "utf8",
    });
  const [a, b, c] = parts;
  expect(run([c, a]).stderr).toContain("Missing part 2");
  expect(run([a, a, c]).stderr).toContain("Duplicate part 1");
  const broken = join(dir, "bad.zip");
  const corrupted = readFileSync(c);
  const mixed = Buffer.from(corrupted);
  const pos = mixed.indexOf('"set":"') + 7;
  mixed[pos] = mixed[pos] === 48 ? 49 : 48;
  writeFileSync(broken, mixed);
  expect(run([a, b, broken]).stderr).toContain("Mixed sets");
  corrupted[40] ^= 1;
  writeFileSync(broken, corrupted);
  expect(run([a, b, broken]).stderr).toContain("CRC");
  corrupted[40] ^= 1;
  corrupted[corrupted.length - 3] =
    corrupted[corrupted.length - 3] === 48 ? 49 : 48;
  writeFileSync(broken, corrupted);
  expect(run([a, b, broken]).stderr).toContain("SHA-256 mismatch");
  expect(existsSync(out)).toBe(false);
  const result = run([b, c, a]);
  expect(result.status, result.stderr).toBe(0);
  expect(result.stdout).toContain(original);
  expect(readFileSync(out).equals(bytes)).toBe(true);
  expect(run(parts).stderr).toContain("File exists");
  expect(hash(readFileSync(file))).toBe(original);
  console.log(
    "PASS",
    browser.version(),
    bytes.length,
    parts.map((path) => statSync(path).size),
    original,
  );
  // Use Chromium's private file system for a real writable directory handle
  // without needing an OS-level picker dialog in a headless test.
  await p.setInputFiles("#source", file);
  if (await p.locator("#save").isVisible()) {
    await p.evaluate(() => {
      window.showDirectoryPicker = () => navigator.storage.getDirectory();
    });
    await p.click("#save");
    await expect(p.locator("#status")).toContainText("Đã lưu 3 tệp ZIP", {
      timeout: 30000,
    });
    const written = await p.evaluate(async () => {
      const root = await navigator.storage.getDirectory();
      const files = [];
      for await (const folder of root.values())
        for await (const item of folder.values()) {
          const blob = await item.getFile();
          files.push([item.name, blob.size]);
        }
      return files.sort();
    });
    expect(written.length).toBe(3);
    expect(written.map((x) => x[1])).toEqual(
      parts.map((path) => statSync(path).size),
    );
    console.log("PASS directory writes", written);
  }
  expect(errors).toEqual([]);
} finally {
  await browser.close();
  rmSync(dir, { recursive: true, force: true });
}
