// Link previews (issue 134): each page's Open Graph image is a real frame of a sample shop's video, drawn by the
// engine in Chromium at 1200×630. UPDATE_OG=1 redraws them into public/og/ (the "golden update" workflow does it on
// CI, with the golden frames); a normal run checks they exist at the size the platforms expect.
import { test, expect } from "@playwright/test";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(ROOT, "public/og");
const UPDATE = process.env.UPDATE_OG === "1";
const ORIGIN = "http://og.test";
const TYPES = { ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2" };
// page → the sample shop whose video it shows
const PREVIEWS = { home: "toys", studio: "sweets", pricing: "boutique" };

const PAGE = `<!doctype html><meta charset="utf-8">
<link rel="stylesheet" href="/node_modules/@fontsource-variable/archivo/index.css">
<body><script type="module">
  import { buildStory } from "/src/engine/story.js";
  import { planAd, drawAd } from "/src/engine/ad.js";
  import { fontsReady } from "/src/engine/season-render.js";
  import { SHOPS } from "/src/components/site/shops.js";
  window.preview = async (id) => {
    if (!(await fontsReady())) throw new Error("Archivo did not load");
    const shop = SHOPS.find((s) => s.id === id);
    const story = buildStory(shop.csv);
    const scene = planAd(story, {})[1];
    const c = document.createElement("canvas");
    c.width = 1200; c.height = 630;
    drawAd(c.getContext("2d"), story, [scene], "aurora", { style: shop.style, transitions: false, color: shop.color, name: shop.name, captions: false }, scene.seconds - 0.01);
    return c.toDataURL("image/jpeg", 0.88);
  };
  window.size = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok([i.width, i.height]); i.onerror = no; i.src = src; });
  window.ready = true;
</script>`;

test.skip(({ browserName }) => browserName !== "chromium", "previews are drawn in Chromium");

test("every page has a 1200×630 preview drawn from a sample video", async ({ page }) => {
  await page.route(`${ORIGIN}/**`, (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === "/") return route.fulfill({ contentType: "text/html", body: PAGE });
    const file = path.join(ROOT, decodeURIComponent(url.pathname));
    if (!file.startsWith(ROOT + path.sep) || !existsSync(file)) return route.fulfill({ status: 404, body: "" });
    return route.fulfill({ contentType: TYPES[path.extname(file)] ?? "application/octet-stream", body: readFileSync(file) });
  });
  await page.goto(`${ORIGIN}/`);
  await page.waitForFunction(() => window.ready === true);
  mkdirSync(OUT, { recursive: true });
  test.skip(!UPDATE && !Object.keys(PREVIEWS).some((name) => existsSync(path.join(OUT, `${name}.jpg`))), "no previews yet: run the golden update workflow");
  for (const [name, shop] of Object.entries(PREVIEWS)) {
    const file = path.join(OUT, `${name}.jpg`);
    if (UPDATE) writeFileSync(file, Buffer.from((await page.evaluate((id) => preview(id), shop)).split(",")[1], "base64"));
    expect(existsSync(file), `${file} (run the golden update workflow)`).toBe(true);
    const size = await page.evaluate((src) => size(src), `data:image/jpeg;base64,${readFileSync(file).toString("base64")}`);
    expect(size, name).toEqual([1200, 630]);
  }
});
