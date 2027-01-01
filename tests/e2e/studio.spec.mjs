// The studio as a shop owner uses it: a sample file in, the findings, the script, the figure check and a recorded video.
import { test, expect } from "@playwright/test";

// The voice model is a 90 MB download from a CDN; these tests record with music only.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("dataviz", JSON.stringify({ voice: "" })));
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
  await expect(page.getByRole("heading", { name: /carried your year/ })).toBeVisible();
  await page.getByRole("button", { name: "Make my video" }).click();
  await expect(page.getByLabel("Year on year")).toBeVisible();
  await expect(exportButton(page)).toBeEnabled();
});

test("a figure that is not in the file blocks the export until it is fixed", async ({ page }) => {
  await page.goto("/studio?sample=sweets");
  await page.getByRole("button", { name: "Make my video" }).click();
  const line = page.getByLabel("Year on year");
  const original = await line.inputValue();
  await line.fill(original.replace("up", "down"));
  await expect(page.getByRole("alert")).toContainText("not in your file");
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
