import { chromium, expect } from "@playwright/test";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader", "--enable-precise-memory-info"],
});
try {
  const p = await browser.newPage({
    viewport: { width: 960, height: 640 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(90000);
  await p.goto("http://127.0.0.1:3000");
  await p.locator("canvas").waitFor();
  await p.locator("nav button").nth(1).click();
  await p.getByTitle("Hide UI").click();
  await expect(p.locator("header")).toHaveCount(0);
  await p.keyboard.press("Escape");
  await p.locator("header").waitFor();
  await p.getByLabel("Fullscreen").click();
  await p.waitForFunction(() => document.fullscreenElement);
  await p.getByLabel("Fullscreen").click();
  await p.waitForFunction(() => !document.fullscreenElement);
  console.log("PASS fullscreen and hide UI");
  await p.getByTitle("Auto rotation").click();
  await p.waitForTimeout(2000);
  const stats = await p.evaluate(async () => {
    const canvas = document.querySelector("canvas");
    const gl = canvas.getContext("webgl2");
    const debug = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = debug
      ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)
      : "unknown";
    const times = [],
      begin = performance.now();
    const startHeap = performance.memory?.usedJSHeapSize;
    // Measure browser frame callbacks during active rotation. No readback in the loop.
    await new Promise((resolve) => {
      function frame() {
        times.push(performance.now());
        if (performance.now() - begin > 15000 && times.length >= 4) resolve();
        else requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
    const elapsed = times.at(-1) - times[0];
    const bufferSize = [canvas.width, canvas.height];
    document.querySelector('[title="Auto rotation"]').click();
    return {
      renderer,
      canvas: bufferSize,
      elapsed,
      intervals: times.length - 1,
      rafHz: (1000 * (times.length - 1)) / elapsed,
      startHeap,
      endHeap: performance.memory?.usedJSHeapSize,
    };
  });
  console.log(
    browser.version(),
    await p.getByLabel("Quality").inputValue(),
    stats,
  );
} finally {
  await browser.close();
}
