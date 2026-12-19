// Browser checks with the actual private Cycles exports.
import { chromium, expect } from "@playwright/test";
import { createHash } from "node:crypto";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({
    viewport: { width: 1366, height: 768 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(150000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  const requests = [];
  p.on("response", (r) => {
    if (r.url().includes("/models/"))
      requests.push([r.url().split("/").pop(), r.status()]);
  });
  const shot = async (name) => {
    await p.evaluate(
      () =>
        new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(() => r())),
        ),
    );
    const screen = await p.screenshot({
      fullPage: true,
      path: process.env.SHOTS
        ? process.env.SHOTS + "/" + name + ".png"
        : undefined,
    });
    console.log(name, screen.length);
    return createHash("sha256").update(screen).digest("hex");
  };
  const nav = p.locator("nav button");
  const quality = p.getByLabel("Quality");
  const light = p.getByLabel("Lighting");
  const camera = p.getByLabel("Camera", { exact: true });
  await p.goto("http://127.0.0.1:3000");
  await p.locator("canvas").waitFor();
  await nav.nth(1).click();
  await quality.selectOption("high");
  await expect(quality).toHaveValue("high", { timeout: 150000 });
  await nav.nth(0).click();
  await shot("Showroom");
  await nav.nth(2).click();
  await p.getByText("Source paint", { exact: true }).click();
  await expect(p.getByText("Cycles orange")).toBeVisible();
  await light.selectOption("market");
  await shot("Cycles");
  const angle = p.getByRole("slider");
  await angle.press("PageUp");
  await expect(angle).toHaveValue("36");
  await p.locator(".signal").click();
  await expect(p.locator(".signal")).toHaveAttribute("aria-pressed", "true");
  await p.locator(".signal").click();
  await p.getByTitle("Burton Blue").click();
  await light.selectOption("esplanade");
  await shot("Configurator");
  await light.selectOption("studio");
  await nav.nth(1).click();
  await camera.selectOption({ label: "Front wheel" });
  const after = await shot("Wheel36");
  await nav.nth(2).click();
  await angle.press("Home");
  await nav.nth(1).click();
  await camera.selectOption({ label: "Front wheel" });
  const before = await shot("Wheel");
  expect(before).not.toBe(after);
  await camera.selectOption({ label: "Nose badge" });
  await shot("Nose");
  await camera.selectOption({ label: "Rear plate" });
  await shot("Plate");
  await quality.selectOption("medium");
  await expect(quality).toHaveValue("medium", { timeout: 150000 });
  await camera.selectOption({ label: "Rear ¾" });
  await p.getByTitle("Studio", { exact: true }).click();
  await p.getByTitle("Tail lights").click();
  await shot("Rear");
  for (const file of ["high.glb", "medium.glb", "market.hdr", "esplanade.hdr"])
    expect(requests).toContainEqual(["v4-" + file, 200]);
  console.log(requests);
  expect(errors).toEqual([]);
  console.log("PASS");
} finally {
  await b.close();
}
