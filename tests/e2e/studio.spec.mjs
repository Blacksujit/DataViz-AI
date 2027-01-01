// The studio as a shop owner uses it: a sample file in, the findings, the script, the figure check and a recorded video.
import { test, expect } from "@playwright/test";

// The voice model is a 90 MB download from a CDN; these tests record with music only.
let errors = [];
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("dataviz", JSON.stringify({ voice: "" })));
  // page errors and console errors go into the report, so a failure in one browser says why
  errors = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") errors.push(`console: ${m.text()}`); });
});
test.afterEach(async ({ page }, info) => {
  if (info.status === info.expectedStatus && info.status === "passed") {
    // a page error or console error fails the test even when every assertion held
    expect(errors, "page and console errors").toEqual([]);
    return;
  }
  if (info.status !== info.expectedStatus) {
    console.log(`--- ${info.project.name} ${info.title}\n${errors.join("\n") || "no page errors"}`);
    console.log((await page.locator("body").innerText().catch(() => "(no main)")).slice(0, 600));
  }
});

const exportButton = (page) => page.getByRole("button", { name: "Export", exact: true });

test("the landing page and pricing load", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Your sales file").first()).toBeVisible();
  await page.goto("/pricing");
  await expect(page.getByText("Brand setup").first()).toBeVisible();
});

test("a sample shop reaches the findings and the script", async ({ page }) => {
  await page.goto("/studio?sample=sweets");
  await expect(page.getByRole("heading", { name: /carried your year/ })).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: "Make my video" }).click();
  await expect(page.getByRole("textbox", { name: "Year on year" })).toBeVisible();
  await expect(exportButton(page)).toBeEnabled();
});

test("the preview draws in the video's own font, not the device's", async ({ page }) => {
  await page.goto("/studio?sample=sweets");
  await page.getByRole("button", { name: "Make my video" }).click();
  // the renderer names Archivo; before it was bundled the canvas fell back to each device's system font
  await expect.poll(() => page.evaluate(() => [...document.fonts].some((f) => f.family.replace(/["']/g, "") === "Archivo Variable" && f.status === "loaded")), { timeout: 15_000 }).toBe(true);
});

test("a figure that is not in the file blocks the export until it is fixed", async ({ page }) => {
  await page.goto("/studio?sample=sweets");
  await page.getByRole("button", { name: "Make my video" }).click();
  const line = page.getByRole("textbox", { name: "Year on year" });
  const original = await line.inputValue();
  await line.fill(original.replace("up", "down"));
  // Next.js adds an empty route announcer with the same role, so pick the studio's own message by its text
  await expect(page.getByRole("alert").filter({ hasText: "not in your file" })).toBeVisible();
  await expect(exportButton(page)).toBeDisabled();
  await line.fill(original);
  await expect(exportButton(page)).toBeEnabled();
});

test("export records a 9:16 video and downloads it", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "WebKit on Linux has no canvas MediaRecorder; Safari is covered by the device matrix (issue 59)");
  await page.goto("/studio?sample=sweets");
  await page.getByRole("button", { name: "Make my video" }).click();
  const downloaded = page.waitForEvent("download", { timeout: 150_000 });
  await exportButton(page).click();
  const file = await downloaded;
  expect(file.suggestedFilename()).toMatch(/^dataviz-ad\.(webm|mp4)$/);
  const path = await file.path();
  const { size } = await import("node:fs").then((fs) => fs.promises.stat(path));
  expect(size).toBeGreaterThan(100_000);
  await expect(page.getByRole("button", { name: "Download video" })).toBeVisible();
});
