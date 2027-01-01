// The time half of the speed budget (issue 54): how long a shop owner waits from opening the studio with a file to
// seeing the first frame of their video. scripts/speed.mjs compares the median with bench/speed.json.
import { test, expect } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";

const RUNS = 5;

test("a sample file reaches its first preview frame within the speed budget", async ({ browser, browserName }) => {
  test.skip(browserName !== "chromium", "timed in one browser so the number compares from run to run");
  const runs = [];
  for (let i = 0; i < RUNS; i++) {
    // a fresh context each time: no cached files and no service worker, as on a first visit
    const context = await browser.newContext({ serviceWorkers: "block" });
    const page = await context.newPage();
    await page.addInitScript(() => localStorage.setItem("dataviz", JSON.stringify({ voice: "" })));
    const start = Date.now();
    await page.goto("/studio?sample=sweets");
    await page.getByRole("button", { name: "Make my video" }).click({ timeout: 30_000 });
    // the sample's own script is on screen, so the frame below is the sample's and not an earlier draft's
    await page.getByRole("textbox", { name: "Year on year" }).waitFor({ timeout: 30_000 });
    // drawn means the preview holds more than one colour; a blank canvas is a single colour
    await page.waitForFunction(() => {
      const c = document.querySelector('canvas[aria-label="Video preview"]');
      if (!c || !c.width || !c.getBoundingClientRect().width) return false;
      const small = document.createElement("canvas");
      small.width = 36; small.height = 64;
      const ctx = small.getContext("2d");
      ctx.drawImage(c, 0, 0, 36, 64);
      const d = ctx.getImageData(0, 0, 36, 64).data;
      for (let p = 4; p < d.length; p += 4) if (d[p] !== d[0] || d[p + 1] !== d[1] || d[p + 2] !== d[2] || d[p + 3] !== d[3]) return true;
      return false;
    }, null, { timeout: 30_000, polling: 50 });
    runs.push(Date.now() - start);
    await context.close();
  }
  const sorted = [...runs].sort((a, b) => a - b);
  const medianMs = sorted[Math.floor(RUNS / 2)];
  mkdirSync(".speed", { recursive: true });
  writeFileSync(".speed/first-preview.json", JSON.stringify({ medianMs, runs }, null, 2));
  console.log(`first preview: median ${medianMs} ms over ${RUNS} runs (${runs.join(", ")})`);
  expect(medianMs).toBeGreaterThan(0);
});
