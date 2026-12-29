import test from "node:test";
import assert from "node:assert/strict";
import { buildStory, numbersAreGrounded, parseCSV, parseInput, tween } from "../src/engine/story.js";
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

test("narration tells the story and only claims what the data shows", () => {
  const lines = (csv) => planAd(buildStory(csv)).map((x) => x.voice).join(" ");
  const up = lines("month,revenue\nJan,100\nFeb,150\nMar,260");
  assert.match(up, /more than doubled/);
  assert.match(up, /not slipped once/);
  assert.doesNotMatch(lines("month,revenue\nJan,100\nFeb,90\nMar,120"), /not slipped|doubled/);
  assert.match(lines("brand,share\nA,60\nB,20\nC,20"), /more than B and C put together/);
  assert.doesNotMatch(lines("brand,share\nA,40\nB,35\nC,25"), /double|put together/);
  assert.match(lines("brand,units\nA,5\nB,5"), /all level/);
});

test("an export of orders is totalled by category, not charted row by row", () => {
  const rows = Array.from({ length: 30 }, (_, i) => `${10100 + i},${20 + i},${i % 3 ? 100 : 500},${["Cars", "Planes", "Ships"][i % 3]},${2003 + (i % 2)}`);
  const story = buildStory(["ORDERNUMBER,QUANTITYORDERED,SALES,PRODUCTLINE,YEAR_ID", ...rows].join("\n"));
  assert.deepEqual(story.items.map((d) => [d.label, d.value]), [["Cars", 5000], ["Planes", 1000], ["Ships", 1000]]);
  assert.equal(story.name, "Sales");
  assert.match(story.note, /Sales by product line, 30 rows/);
});

test("a rank column is not the figure to chart", () => {
  const story = buildStory("Overall rank,Country,Score\n1,Finland,7.7\n2,Denmark,7.6\n3,Norway,7.5");
  assert.equal(story.name, "Score");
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
test("reads money and magnitude suffixes and keeps the currency", () => {
  const s = buildStory("region,revenue\nNorth,$1.2M\nSouth,$900k\nEast,\"$450,000\"");
  assert.equal(s.title, "North leads at $1.2M");
  assert.equal(s.takeaway, "$750,000 between North and East");
});
test("reads unquoted Indian amounts", () => {
  assert.equal(buildStory("city,sales\nPune,₹2,00,000\nMumbai,₹5,50,000").title, "Mumbai leads at ₹5,50,000");
});
test("states the amount, not a percentage, when a trend starts below zero", () => {
  assert.equal(buildStory("month,profit\nJan,-200\nFeb,-50\nApr,-10").title, "Profit rose by 190");
});
test("does not round a figure below a million", () => {
  assert.equal(buildStory("item,sales\nA,123456\nB,10").title, "A leads at 123,456");
});
test("reads a change written as a sentence", () => {
  assert.equal(buildStory("Sales grew from 200 in 2024 to 450 in 2025").title, "Sales rose 125%");
});
test("words equal values plainly", () => {
  assert.equal(buildStory("item,sales\nA,0\nB,0").takeaway, "Each one is 0");
});
test("counting up shows no extra decimals", () => {
  assert.equal(tween(123456, 0.19), 23457);
  assert.equal(tween(12.5, 0.5), 6.3);
  assert.equal(tween(7, 1), 7);
});
