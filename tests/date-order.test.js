// A file listed newest first, or in any order, tells the same story as the same rows in date order.
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildStory } from "../src/engine/story.js";
import { planAd } from "../src/engine/ad.js";

const story = (rows, head = "Date,Amount") => buildStory(`${head}\n${rows.map((r) => r.join(",")).join("\n")}`);
const said = (s) => planAd(s, {}).map((x) => x.voice);
const shuffle = (rows, k) => rows.map((r, i) => [((i * 7 + k) * 13) % 97, r]).sort((a, b) => a[0] - b[0]).map(([, r]) => r);

test("five rising months say rose whether the file lists them oldest or newest first", () => {
  const rows = [["2026-01-10", 1000], ["2026-02-10", 1300], ["2026-03-10", 1700], ["2026-04-10", 2000], ["2026-05-10", 2400]];
  const forward = story(rows), back = story([...rows].reverse());
  assert.match(forward.title, /rose 140%/);
  assert.equal(back.title, forward.title);
  assert.deepEqual(said(back), said(forward));
});

test("several orders in a month are added up, in any order", () => {
  const rows = [["2026-10-24", 9000], ["2026-10-05", 1000], ["2026-11-10", 1000], ["2026-11-20", 1000], ["2026-12-28", 3000], ["2026-12-03", 8000]];
  const sorted = story([...rows].sort());
  assert.deepEqual(sorted.items.map((d) => [d.label, d.value]), [["Oct", 10000], ["Nov", 2000], ["Dec", 11000]]);
  for (let k = 0; k < 5; k++) assert.deepEqual(said(story(shuffle(rows, k))), said(sorted));
});

test("a month of days keeps its days, in date order", () => {
  const rows = Array.from({ length: 20 }, (_, d) => [`2026-03-${String(d + 1).padStart(2, "0")}`, 100 + d * 10]);
  const s = story([...rows].reverse());
  assert.equal(s.items[0].label, "1 Mar");
  assert.equal(s.items.at(-1).label, "20 Mar");
  assert.match(s.title, /rose/);
});

test("a twelve-month file reads the same season in any order", () => {
  const rows = Array.from({ length: 24 }, (_, i) => [`2026-${String((i % 12) + 1).padStart(2, "0")}-${i < 12 ? "05" : "20"}`, i % 12 === 9 ? 9000 : 2000 + i * 30]);
  assert.deepEqual(said(story(shuffle(rows, 3))), said(story(rows)));
});
