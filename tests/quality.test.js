// Spec 024 level Q: every scene of the 30 benchmark shops and the shorter chart stories, in every style, video shape
// and caption setting, meets the look thresholds.
import test from "node:test";
import assert from "node:assert/strict";
import { run, summarize, says, latticeDiscount, SHORT_STORIES, CAPTIONS } from "../bench/quality.mjs";
import { buildStory } from "../src/engine/story.js";
import { planAd } from "../src/engine/ad.js";
import { FILES } from "../bench/shops.mjs";
import { FORMATS } from "../src/engine/render.js";
import { SEASON_STYLES } from "../src/engine/ad.js";

const rows = run();
const result = summarize(rows);

test("the benchmark measured every scene of every shop, style, shape and caption setting, and of all 33 shorter stories", () => {
  const seen = new Map();
  for (const r of rows) { const k = [r.set, r.file, r.style, r.shape, r.captions].join("|"); seen.set(k, (seen.get(k) ?? 0) + 1); }
  assert.equal(SHORT_STORIES.length, 33);
  FILES.forEach((csv, file) => {
    const scenes = planAd(buildStory(csv), {}).length;
    for (const style of Object.keys(SEASON_STYLES)) for (const shape of Object.keys(FORMATS)) for (const captions of CAPTIONS) {
      assert.equal(seen.get(["shops", file, style, shape, captions].join("|")), scenes, `shop ${file} ${style} ${shape} captions ${captions}`);
    }
  });
  SHORT_STORIES.forEach((story, file) => {
    const scenes = planAd(story, {}).length;
    for (const shape of Object.keys(FORMATS)) for (const captions of CAPTIONS) assert.equal(seen.get(["short", file, "chart", shape, captions].join("|")), scenes, `story ${file} ${shape}`);
  });
});

for (const [name, r] of Object.entries(result)) {
  test(`${name}: every scene passes`, () => assert.equal(r.pass, r.of, `${r.of - r.pass} fail, e.g. ${JSON.stringify(r.example)}`));
}

test("a figure is found only as a whole token", () => {
  assert.ok(says("67 of every 100", "67"));
  assert.ok(!says("In 2025", "5"));
  assert.ok(!says("25 of every 100", "5"));
  assert.ok(!says("4.3× a month", "4"));
  assert.ok(says("Tea.", "Tea"));
});

test("an axis or month grid counts once, unrelated short labels do not", () => {
  const at = (text, x, y) => ({ text, x, y, w: 10, h: 10, size: 12 });
  const axis = "JFMAMJJASOND".split("").map((c, i) => at(c, i * 20, 100));
  assert.equal(latticeDiscount(axis), 11);
  const grid = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN"].map((m, i) => at(m, (i % 3) * 50, 100 + Math.floor(i / 3) * 40));
  assert.equal(latticeDiscount(grid), 5);
  const scattered = ["Tea", "Pen", "Cup", "Bag"].map((s, i) => at(s, i * 37, i * 53));
  assert.equal(latticeDiscount(scattered), 0);
  // a stray label on the axis row but off its rhythm still counts
  assert.equal(latticeDiscount([...axis, at("New", 400, 100)]), 11);
});
