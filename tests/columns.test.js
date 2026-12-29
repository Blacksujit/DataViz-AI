import test from "node:test";
import assert from "node:assert/strict";
import { table, guessColumns, mappedCSV, sheetToCSV } from "../src/engine/columns.js";
import { buildStory } from "../src/engine/story.js";

const months = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"));
// headers the engine cannot guess
const odd = "When,Kitna,Kind\n" + months.flatMap((m) => [`2025-${m}-02,${m === "11" ? 900 : 100},Tea`, `2025-${m}-09,50,Coffee`]).join("\n");

test("columns the user points at give a sales-year story", () => {
  assert.equal(buildStory(odd).season, undefined);
  const t = table(odd);
  assert.deepEqual(guessColumns(t), { date: 0, amount: 1, category: -1 });
  const story = buildStory(mappedCSV(t, { date: 0, amount: 1, category: 2 }));
  assert.equal(story.season.peak, 10);
  assert.equal(story.season.value, 950);
  assert.equal(story.season.category.top, "Tea");
});

test("cancelled orders stay out after mapping", () => {
  const t = table("When,Kitna,Order status\n" + months.flatMap((m) => [`2025-${m}-02,${m === "11" ? 900 : 100},Shipped`, `2025-${m}-09,5000,Cancelled`]).join("\n"));
  assert.equal(buildStory(mappedCSV(t, { date: 0, amount: 1, category: -1 })).season.value, 900);
});

test("an Excel sheet becomes CSV with plain dates and quoted commas", () => {
  assert.equal(sheetToCSV([["Date", "Item"], [new Date("2025-03-31T00:00:00Z"), "Tea, green"], [null, 5]]), 'Date,Item\n2025-03-31,"Tea, green"\n,5');
});
