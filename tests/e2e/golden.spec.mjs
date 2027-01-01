// Golden frames (issue 52): the last frame of every scene of the toy shop's video, in every style at 9:16, and in its
// own style at 1:1 and 16:9, drawn in real Chromium at half size and compared with the frames in tests/golden/. The
// layout checks measure positions and sizes; this catches what they can't see: a font, colour or clipping change.
// Update the baselines on purpose with UPDATE_GOLDEN=1 (the "golden update" workflow does it on Linux CI, because
// text renders differently on other systems).
import { test, expect } from "@playwright/test";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const GOLDEN = path.join(ROOT, "tests/golden");
const UPDATE = process.env.UPDATE_GOLDEN === "1";
// a pixel counts as changed when a channel moves by more than 16 of 255; a frame fails past 0.05% changed pixels
const CHANNEL = 16, SHARE = 0.0005;
// frames are kept as lossy WebP to keep the repository small (45 PNGs were 12 MB). Both sides of every comparison go
// through the same encoder, so an unchanged frame still compares as identical
const QUALITY = 0.85;
const ORIGIN = "http://golden.test";
const TYPES = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".html": "text/html" };

const PAGE = `<!doctype html><meta charset="utf-8">
<link rel="stylesheet" href="/node_modules/@fontsource-variable/archivo/index.css">
<body style="margin:0;background:#000"><script type="module">
  import { buildStory } from "/src/engine/story.js";
  import { planAd, drawAd, SEASON_STYLES } from "/src/engine/ad.js";
  import { fontsReady } from "/src/engine/season-render.js";
  import { SHOPS } from "/src/components/site/shops.js";
  window.golden = async ({ shift = 0 } = {}) => {
    if (!(await fontsReady())) throw new Error("Archivo did not load");
    const shop = SHOPS.find((s) => s.id === "toys");
    const story = buildStory(shop.csv);
    const scenes = planAd(story, {});
    const cases = [];
    for (const style of Object.keys(SEASON_STYLES)) cases.push([style, "9:16", 360, 640]);
    cases.push([shop.style, "1:1", 540, 540], [shop.style, "16:9", 640, 360]);
    const out = [], QUALITY = ${QUALITY};
    for (const [style, shape, w, h] of cases) for (const scene of scenes) {
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      const ctx = c.getContext("2d");
      ctx.translate(shift, 0);
      drawAd(ctx, story, [scene], "aurora", { style, transitions: false, color: shop.color, captions: true }, scene.seconds - 0.01);
      out.push({ name: \`toys-\${style}-\${shape.replace(":", "x")}-\${scene.type}\`, png: c.toDataURL("image/webp", QUALITY) });
    }
    return out;
  };
  window.compare = async (a, b) => {
    const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
    const [x, y] = await Promise.all([load(a), load(b)]);
    if (x.width !== y.width || x.height !== y.height) return { changed: 1, size: true };
    const pixels = (img) => { const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
      const g = c.getContext("2d"); g.drawImage(img, 0, 0); return g.getImageData(0, 0, img.width, img.height).data; };
    const p = pixels(x), q = pixels(y);
    let n = 0;
    for (let i = 0; i < p.length; i += 4) {
      if (Math.abs(p[i] - q[i]) > ${CHANNEL} || Math.abs(p[i + 1] - q[i + 1]) > ${CHANNEL} || Math.abs(p[i + 2] - q[i + 2]) > ${CHANNEL}) n++;
    }
    return { changed: n / (p.length / 4) };
  };
  window.ready = true;
</script>`;

async function open(page) {
  await page.route(`${ORIGIN}/**`, (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === "/") return route.fulfill({ contentType: "text/html", body: PAGE });
    const file = path.join(ROOT, decodeURIComponent(url.pathname));
    if (!file.startsWith(ROOT + path.sep) || !existsSync(file)) return route.fulfill({ status: 404, body: "" });
    return route.fulfill({ contentType: TYPES[path.extname(file)] ?? "application/octet-stream", body: readFileSync(file) });
  });
  await page.goto(`${ORIGIN}/`);
  await page.waitForFunction(() => window.ready === true);
}

const png = (dataUrl) => Buffer.from(dataUrl.split(",")[1], "base64");
const dataUrl = (buf) => `data:image/webp;base64,${buf.toString("base64")}`;

test.describe("golden frames", () => {
  test.skip(({ browserName }) => browserName !== "chromium", "baselines are drawn in Chromium");

  test("the same build draws the same frames, and a one-pixel shift is caught", async ({ page }) => {
    await open(page);
    const [a, b, moved] = [await page.evaluate(() => golden()), await page.evaluate(() => golden()), await page.evaluate(() => golden({ shift: 1 }))];
    for (let i = 0; i < a.length; i++) {
      expect((await page.evaluate(([x, y]) => compare(x, y), [a[i].png, b[i].png])).changed, `${a[i].name} redrawn`).toBe(0);
    }
    const hero = a.findIndex((f) => f.name.includes("9x16"));
    const shifted = await page.evaluate(([x, y]) => compare(x, y), [a[hero].png, moved[hero].png]);
    expect(shifted.changed, "a one-pixel shift").toBeGreaterThan(SHARE);
  });

  test("every frame matches its baseline", async ({ page }, info) => {
    await open(page);
    const frames = await page.evaluate(() => golden());
    expect(frames.length).toBeGreaterThan(20);
    mkdirSync(GOLDEN, { recursive: true });
    const any = frames.some((f) => existsSync(path.join(GOLDEN, `${f.name}.webp`)));
    test.skip(!UPDATE && !any, "no baselines yet: run the golden update workflow on this branch");
    const failed = [];
    for (const f of frames) {
      const file = path.join(GOLDEN, `${f.name}.webp`);
      if (UPDATE) { writeFileSync(file, png(f.png)); continue; }
      if (!existsSync(file)) { failed.push(`${f.name}: no baseline (run the golden update workflow)`); continue; }
      const { changed } = await page.evaluate(([x, y]) => compare(x, y), [dataUrl(readFileSync(file)), f.png]);
      if (changed > SHARE) {
        failed.push(`${f.name}: ${(changed * 100).toFixed(2)}% of pixels changed`);
        await info.attach(`${f.name}.now.webp`, { body: png(f.png), contentType: "image/webp" });
        await info.attach(`${f.name}.baseline.webp`, { body: readFileSync(file), contentType: "image/webp" });
      }
    }
    expect(failed, "frames that differ from tests/golden/").toEqual([]);
  });
});
