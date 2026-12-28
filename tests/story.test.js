import test from "node:test";
import assert from "node:assert/strict";
import { buildStory, numbersAreGrounded, parseCSV, parseInput } from "../src/engine/story.js";
import { planAd } from "../src/engine/ad.js";

test("reads a plain sentence", () => {
  assert.deepEqual(parseInput("60% use phones and 40% use laptops").items, [
    { label: "phones", value: 60 }, { label: "laptops", value: 40 },
  ]);
});
test("handles quoted CSV cells", () => {
  assert.deepEqual(parseCSV('a,b\n"x, y","1,200"')[1], ["x, y", "1,200"]);
});
test("detects a trend and computes the change", () => {
  const s = buildStory("month,revenue\nJan,100\nFeb,120\nMar,150");
  assert.equal(s.chart, "line");
  assert.equal(s.title, "Revenue rose 50%");
});
test("ranks categories", () => {
  const s = buildStory("region,sales\nNorth,4\nSouth,9\nEast,5");
  assert.equal(s.title, "South leads at 9");
  assert.equal(s.takeaway, "5 between South and North");
});
test("uses a donut only for parts of 100%", () => {
  assert.equal(buildStory("60% phones and 40% laptops").chart, "donut");
  assert.equal(buildStory("20% iPhone, 30% Samsung").chart, "bars");
});
test("says when rows are hidden", () => {
  const s = buildStory("k,v\n" + Array.from({ length: 12 }, (_, i) => `item${i},${i}`).join("\n"));
  assert.equal(s.note, "Showing top 8 of 12");
});
test("rejects invented numbers", () => {
  const s = buildStory("region,sales\nNorth,4\nSouth,9");
  assert.ok(numbersAreGrounded("South tops the table with 9", s));
  assert.ok(!numbersAreGrounded("South grows 300%", s));
});
test("explains unusable input", () => {
  assert.throws(() => buildStory("hello"), /at least two values/);
});
test("solves the problem-statement example", () => {
  const s = buildStory("20% of users own an iPhone, 50% own a Samsung, and the rest own a variety of brands");
  assert.deepEqual(s.items.map((d) => [d.label, d.value]), [["Samsung", 50], ["Others", 30], ["iPhone", 20]]);
  assert.equal(s.chart, "donut");
});
test("ad narration only uses figures from the data", () => {
  const s = buildStory("region,sales\nNorth,4\nSouth,9");
  const scenes = planAd(s, { name: "Acme" });
  assert.deepEqual(scenes.map((x) => x.type), ["hook", "stat", "chart", "insight", "cta"]);
  assert.ok(scenes.every((x) => numbersAreGrounded(x.voice, s)));
});

test("a backdrop covers the frame without distortion", async () => {
  const { coverRect } = await import("../src/engine/backdrop.js");
  const [x, y, w, h] = coverRect(2000, 1000, 720, 1280);
  assert.ok(x > 0 && y === 0 && Math.abs(w / h - 720 / 1280) < 1e-9);
});

test("reads the image address from the model's event stream", async () => {
  const { resultUrl } = await import("../src/engine/backdrop.js");
  assert.equal(resultUrl('event: complete\ndata: [[{"image":{"url":"https://x/y.png"}}],"1",1]\n\n'), "https://x/y.png");
  assert.throws(() => resultUrl("event: error\ndata: null\n\n"), /no image/);
});

test("years and quarters are labels, never values", () => {
  for (const header of ["period", "fy"]) {
    const story = buildStory(`${header},sales\n2022,13750\n2023,18893\n2024,20198`);
    assert.equal(story.chart, "line");
    assert.deepEqual(story.items.map((d) => [d.label, d.value]), [["2022", 13750], ["2023", 18893], ["2024", 20198]]);
  }
});
