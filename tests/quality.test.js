// Spec 024 level Q: every scene of the 30 benchmark shops and the shorter chart stories, in every style, video shape
// and caption setting, meets the look thresholds.
import test from "node:test";
import assert from "node:assert/strict";
import { run, summarize, says, latticeDiscount, SHORT_STORIES, CAPTIONS } from "../bench/quality.mjs";
import { FORMATS } from "../src/engine/render.js";
import { SEASON_STYLES } from "../src/engine/ad.js";

const rows = run();
const result = summarize(rows);

test("the benchmark measured every shop, style, shape and caption setting, and the shorter stories", () => {
  const shops = rows.filter((r) => r.set === "shops"), short = rows.filter((r) => r.set === "short");
  assert.equal(new Set(shops.map((r) => r.file)).size, 30);
  assert.deepEqual(new Set(shops.map((r) => r.style)), new Set(Object.keys(SEASON_STYLES)));
  assert.deepEqual(new Set(rows.map((r) => r.shape)), new Set(Object.keys(FORMATS)));
  assert.deepEqual(new Set(rows.map((r) => r.captions)), new Set(CAPTIONS));
  assert.ok(SHORT_STORIES.length >= 20, `only ${SHORT_STORIES.length} shorter stories`);
  assert.equal(new Set(short.map((r) => r.file)).size, SHORT_STORIES.length);
  for (const r of Object.values(result)) assert.ok(r.of > 1000, `a check measured only ${r.of} scenes`);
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
});
