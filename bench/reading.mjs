// Track A: does the data engine read the right figures? Exact match of every (label, value) pair.
import { readFileSync, writeFileSync } from "node:fs";
import { parseInput } from "../src/engine/story.js";

const set = process.argv[2] ?? "data";
const cases = readFileSync(new URL(`${set}.jsonl`, import.meta.url), "utf8").trim().split("\n").map(JSON.parse);
const same = (items, expect) =>
  items.length === Object.keys(expect).length &&
  Object.entries(expect).every(([label, value]) =>
    items.some((i) => String(i.label).toLowerCase().includes(label.toLowerCase()) && Math.abs(i.value - value) < 1e-6));

const results = cases.map(({ id, category, input, expect }) => {
  try {
    const { items } = parseInput(input);
    // a confident wrong chart is worse than a refusal, so the two are counted apart
    return { id, category, outcome: expect && same(items, expect) ? "pass" : "wrong", got: items.map((i) => [i.label, i.value]) };
  } catch {
    return { id, category, outcome: expect ? "refused" : "pass" };
  }
});
const table = {};
for (const r of results) {
  table[r.category] ??= { pass: 0, wrong: 0, refused: 0 };
  table[r.category][r.outcome] += 1;
}
console.table(table);
const count = (o) => results.filter((r) => r.outcome === o).length;
console.log(`pass ${count("pass")}/${results.length}, wrong ${count("wrong")}, refused ${count("refused")}`);
for (const r of results) if (r.outcome !== "pass") console.log(r.id, r.outcome, JSON.stringify(r.got ?? ""));
writeFileSync(new URL(`results-${set}.json`, import.meta.url), JSON.stringify(results, null, 1) + "\n");
// fail when the set falls below its floor in bench/baseline.json (spec 028)
// the held-out set only reports: it is measured once per release and never gates a change (spec 028)
const floor = set === "heldout" ? null : JSON.parse(readFileSync(new URL("baseline.json", import.meta.url), "utf8")).reading.dev;
if (floor && (count("pass") < floor.pass || count("wrong") > floor.wrong)) {
  console.log(`FAIL: below the floor (pass ${floor.pass}, wrong ${floor.wrong}) in bench/baseline.json`);
  process.exitCode = 1;
}
