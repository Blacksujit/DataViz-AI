import test from "node:test";
import assert from "node:assert/strict";
import { SAMPLES } from "../src/components/studio/samples.js";
import { buildStory } from "../src/engine/story.js";
import { planAd } from "../src/engine/ad.js";
import { seasonFacts, seasonScript, unknownFigures, speakable } from "../src/engine/season.js";

// monthly totals of the sample toy-vehicle export, in thousands
const header = ["ORDERNUMBER", "SALES", "ORDERDATE", "PRODUCTLINE"];
const rows = (years, format = (y, m) => `${m}/15/${y} 0:00`) =>
  Object.entries(years).flatMap(([y, months]) => months.flatMap((v, i) => [
    ["1", String((v * 1000 * 0.6).toFixed(2)), format(+y, i + 1), "Classic Cars"],
    ["2", String((v * 1000 * 0.4).toFixed(2)), format(+y, i + 1), "Planes"],
  ]));
const data = { 2003: [130, 141, 175, 202, 193, 168, 188, 198, 264, 568, 1030, 262], 2004: [317, 311, 206, 206, 273, 287, 327, 462, 321, 553, 1089, 373] };

test("finds the peak month, the repeat and the leading category", () => {
  const f = seasonFacts(header, rows(data));
  assert.equal(f.year, 2004);
  assert.equal(f.peak, 10);
  assert.equal(f.value, 1089000);
  assert.equal(f.multiple, 3.2);
  assert.equal(f.repeats, true);
  assert.deepEqual([f.category.top, f.category.share], ["Classic Cars", 60]);
});
test("reads day-first and ISO dates the same way", () => {
  for (const format of [(y, m) => `15/${m}/${y}`, (y, m) => `${y}-${String(m).padStart(2, "0")}-15`])
    assert.equal(seasonFacts(header, rows(data, format)).peak, 10);
});
test("ignores a year that is not complete, and tells a flat year as steady", () => {
  assert.equal(seasonFacts(header, rows({ ...data, 2005: [900, 9000] })).year, 2004);
  assert.equal(seasonFacts(header, rows({ 2004: Array(12).fill(100) })).shape, "steady");
});
test("builds four narrated scenes from a CSV", () => {
  const csv = [header, ...rows(data)].map((r) => r.join(",")).join("\n");
  const scenes = planAd(buildStory(csv), {});
  // 2004 is 34% up on 2003, so the year-on-year fact comes first, then the leading category; the end card closes it
  assert.deepEqual(scenes.map((s) => s.type).slice(1), ["season-peak", "fact-yoy", "fact-top-seller", "fact-action"]);
  assert.match(scenes[0].type, /^(season-hook|hook-total|hook-question)$/);
  assert.match(scenes[1].voice, /November brought in 1\.09M.*more than three times/);
});
test("every figure in the written script comes from the data; typed ones that do not are flagged", () => {
  const f = seasonFacts(header, rows(data));
  for (const line of Object.values(seasonScript(f))) assert.deepEqual(unknownFigures(line, f), []);
  assert.deepEqual(unknownFigures("Sales rose 500% in 2004", f), ["500"]);
});
test("figures are spelled out for the voice", () => {
  assert.equal(speakable("$1.09M, 39%"), "1.09 million dollars, 39 percent");
});
test("the bundled sample gets the sales-year story", () => {
  const f = buildStory(SAMPLES["Toy vehicle sales"]).season;
  assert.deepEqual([f.peak, f.category.top, f.category.share], [10, "Classic Cars", 39]);
});

test("a file with a quantity column but no category still reads, instead of crashing (stress case, ee604da)", () => {
  const rows = [];
  for (let m = 1; m <= 12; m++) for (let d = 1; d <= 20; d++) rows.push(`2025-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")},${m === 11 ? 40 : 4},25,${m === 11 ? 1000 : 100}`);
  let story;
  assert.doesNotThrow(() => { story = buildStory(["Date,Quantity,UnitPrice,Sales", ...rows].join("\n")); });
  // with no category, the daily rate counts every unit: 1,680 units over 365 days
  assert.deepEqual(story.season.daily, { label: null, value: 5, days: 365 });
  assert.doesNotThrow(() => buildStory(["InvoiceDate,Description,Quantity,UnitPrice", ...rows.map((r) => r.split(",").slice(0, 3).join(",").replace(",", ",Tea,"))].join("\n")));
});
