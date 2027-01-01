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
  await page.goto("/changelog");
  await expect(page.getByRole("heading", { name: "31 December 2026" })).toBeVisible();
});

test("a sample shop reaches the findings and the script", async ({ page }) => {
  await page.goto("/studio?sample=sweets");
  await expect(page.getByRole("heading", { name: /carried your year/ })).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: "Make my video" }).click();
  await expect(page.getByRole("textbox", { name: "Year on year" })).toBeVisible();
  await expect(exportButton(page)).toBeEnabled();
});

test("the preview draws in the video's own font, not the device's", async ({ page }) => {
  await page.addInitScript(() => {
    window.__previewText = [];
    const fill = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (...args) {
      if (this.canvas?.getAttribute?.("aria-label") === "Video preview") {
        const archivo = /Archivo Variable/.test(this.font);
        const loaded = [...document.fonts].some((f) => f.family.replace(/["']/g, "") === "Archivo Variable" && f.status === "loaded");
        window.__previewText.push({ archivo, loaded });
        if (window.__previewText.length > 500) window.__previewText.splice(0, 250);
      }
      return fill.apply(this, args);
    };
  });
  await page.goto("/studio?sample=sweets");
  await page.getByRole("button", { name: "Make my video" }).click();
  // every text the preview draws names Archivo and is drawn while an Archivo face is declared and loaded; before the
  // font was bundled none was declared, so each device drew the ad in its own system font
  await expect.poll(() => page.evaluate(() => window.__previewText?.some((t) => t.archivo && t.loaded)), { timeout: 15_000 }).toBe(true);
  // from here on, with the font in, every text drawn must be in it; the texts drawn before it arrived are dropped
  await page.evaluate(() => { window.__previewText.length = 0; });
  await expect.poll(() => page.evaluate(() => window.__previewText.length), { timeout: 15_000 }).toBeGreaterThan(20);
  const last = await page.evaluate(() => window.__previewText.slice());
  expect(last.every((t) => t.archivo && t.loaded), JSON.stringify(last.find((t) => !(t.archivo && t.loaded)))).toBe(true);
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
  // a phone that can share files (issue 136): the share sheet gets the video and the caption
  await page.addInitScript(() => {
    navigator.canShare = (data) => Boolean(data?.files?.length);
    navigator.share = async (data) => { window.shared = { files: data.files.map((f) => [f.name, f.type, f.size]), text: data.text }; };
  });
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
  await page.getByRole("button", { name: "Share to WhatsApp or Instagram" }).click();
  const shared = await page.evaluate(() => window.shared);
  expect(shared.files[0][0]).toMatch(/^dataviz-ad\.(webm|mp4)$/);
  expect(shared.files[0][2]).toBeGreaterThan(100_000);
  expect(shared.text).toContain("November");
});

// WebKit's request mocking can't see a request once the studio's service worker controls the page, so these tests
// run without it. The sheet id is made up, so a request that slips past the mock fails instead of reading a real sheet.
test.describe("Google Sheet links", () => {
  test.use({ serviceWorkers: "block" });
  const link = "https://docs.google.com/spreadsheets/d/1TESTtestTESTtestTESTtestTESTtestTESTtest00/edit#gid=0";
  // Google sends its CSV export with an Access-Control-Allow-Origin header; WebKit refuses a cross-origin reply without one
  const google = (page, contentType, body) => page.route("https://docs.google.com/spreadsheets/**", (route) => route.fulfill({ status: 200, contentType, headers: { "access-control-allow-origin": "*" }, body }));
  const open = async (page) => {
    await page.goto("/studio");
    await page.getByRole("textbox", { name: "Google Sheet link" }).fill(link);
    await page.getByRole("button", { name: "Use this sheet" }).click();
  };

  test("a Google Sheet link is read straight from Google", async ({ page }) => {
    const { SHOPS } = await import("../../src/components/site/shops.js");
    await google(page, "text/csv", SHOPS.find((x) => x.id === "sweets").csv);
    await open(page);
    await expect(page.getByRole("heading", { name: /carried your year/ })).toBeVisible({ timeout: 15_000 });
  });

  test("a private Google Sheet says how to share it", async ({ page }) => {
    await google(page, "text/html", "<!doctype html><title>Sign in</title>");
    await open(page);
    await expect(page.getByRole("alert").filter({ hasText: "Anyone with the link" })).toBeVisible();
  });
});

test("the three-step guide shows on a first visit and stays hidden once dismissed", async ({ page }) => {
  await page.goto("/studio");
  const guide = page.getByRole("region", { name: "Your first video in three steps" });
  await expect(guide).toBeVisible();
  await expect(guide.getByRole("listitem")).toHaveCount(3);
  await page.getByRole("button", { name: "Hide the three-step guide" }).focus();
  await page.keyboard.press("Enter");
  await expect(guide).toBeHidden();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Add your sales file" })).toBeVisible();
  await expect(guide).toBeHidden();
});

test("the examples gallery offers each video's file and opens it in the studio", async ({ page }) => {
  await page.goto("/examples");
  const cards = page.getByRole("article");
  await expect(cards).toHaveCount(7);
  await expect(page.getByRole("link", { name: /The file \(\d+ rows\)/ }).first()).toHaveAttribute("download", /-sales\.csv$/);
  await page.getByRole("article").filter({ hasText: "Circuit Point" }).getByRole("link", { name: "Make this video" }).click();
  await expect(page.getByRole("heading", { name: /carried your year/ })).toBeVisible({ timeout: 15_000 });
});

test("each kind-of-business page is in the sitemap and opens its sample in the studio", async ({ page, request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const slug of ["sweet-shops", "grocery", "clothing-shops", "agencies"]) expect(sitemap).toContain(`/for/${slug}`);
  await page.goto("/for/agencies");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("agencies");
  await page.getByRole("link", { name: "Try it with this sample" }).click();
  await expect(page.getByRole("heading", { name: /carried your year/ })).toBeVisible({ timeout: 15_000 });
});
