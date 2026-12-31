// Spec 023 phase 1: real-world files get a correct story, and different shapes of year get different videos.
import test from "node:test";
import assert from "node:assert/strict";
import { buildStory } from "../src/engine/story.js";
import { planAd, drawAd, SEASON_STYLES } from "../src/engine/ad.js";
import { checkScene } from "../src/engine/checks.js";
import { factCandidates, seasonScript, unknownFigures } from "../src/engine/season.js";

const NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const months = (values, { year = 2025, start = 1 } = {}) => ["Date,Sales,Product", ...values.flatMap((v, i) => {
  const m = ((start - 1 + i) % 12) + 1, y = year + Math.floor((start - 1 + i) / 12), d = `${y}-${String(m).padStart(2, "0")}-10`;
  return [`${d},${Math.round(v * 0.6)},Ladoo`, `${d},${Math.round(v * 0.4)},Barfi`];
})].join("\n");
const types = (csv) => planAd(buildStory(csv), {}).map((s) => s.type);

test("12 monthly totals from an Excel summary get the year story", () => {
  const csv = "Month,Total Sales\n" + NAMES.map((m, i) => `${m} 2025,${[200, 210, 190, 220, 230, 240, 250, 260, 270, 800, 300, 280][i]}`).join("\n");
  const f = buildStory(csv).season;
  assert.equal(f.peak, 9);
  assert.equal(f.shape, "peak");
});
test("an April-to-March year is read as one year", () => {
  const f = buildStory(months([100, 110, 95, 105, 100, 180, 320, 150, 120, 110, 100, 105], { start: 4 })).season;
  assert.equal(f.period, "April 2025 to March 2026");
  assert.equal(f.start, 3);
  const voice = seasonScript(f)["season-peak"];
  assert.match(voice, /In 2025, October brought in/);
});
test("day-first dates with Rs. and lakh amounts find the October peak", () => {
  const csv = "Invoice Date,Net Amount\n" + NAMES.map((_, i) => `15/${String(i + 1).padStart(2, "0")}/2025,"Rs. ${i === 9 ? "3,45,000" : "1,20,000"}"`).join("\n");
  const f = buildStory(csv).season;
  assert.deepEqual([f.peak, f.value], [9, 345000]);
});
test("two big months tell a two-season story", () => {
  assert.equal(types(months([100, 100, 400, 100, 100, 100, 100, 100, 100, 410, 100, 100]))[1], "fact-two-peaks");
});
test("a flat year is told as steady, never as a fall", () => {
  const t = types(months([100, 102, 98, 101, 99, 103, 100, 97, 102, 100, 101, 99]));
  assert.equal(t[1], "fact-steady");
});
test("a year of days finds the best day and the busiest weekday", () => {
  const rows = ["Date,Sales"];
  for (let i = 0; i < 365; i++) {
    const d = new Date(Date.UTC(2025, 0, 1) + i * 864e5), wd = d.getUTCDay();
    rows.push(`${d.toISOString().slice(0, 10)},${d.getUTCMonth() === 9 && d.getUTCDate() === 20 ? 9000 : 1000 + (wd === 6 ? 900 : 0)}`);
  }
  const f = buildStory(rows.join("\n")).season;
  assert.deepEqual([f.bestDay.month, f.bestDay.day], [9, 20]);
  assert.equal(f.weekday.day, 6);
  assert.ok(types(rows.join("\n")).includes("fact-weekday"));
});
test("a month of days keeps every day and leads with the spike", () => {
  const csv = "Date,Sales\n" + Array.from({ length: 30 }, (_, i) => `2025-11-${String(i + 1).padStart(2, "0")},${i === 22 ? 900 : 100 + i}`).join("\n");
  const s = buildStory(csv);
  assert.equal(s.items.length, 30);
  assert.match(s.title, /peaked at 900 in 23 Nov/);
});
test("two years of data add the year-on-year fact", () => {
  const year = [100, 110, 90, 120, 105, 100, 130, 140, 120, 300, 620, 180];
  const f = buildStory(months([...year, ...year.map((v) => v * 1.2)])).season;
  assert.equal(f.change, 20);
  assert.ok(factCandidates(f).some(([type]) => type === "fact-yoy"));
});
test("different shapes of year get different videos", () => {
  const files = [
    months([100, 110, 90, 120, 105, 100, 130, 140, 120, 300, 620, 180]),
    months([100, 100, 400, 100, 100, 100, 100, 100, 100, 410, 100, 100]),
    months([100, 102, 98, 101, 99, 103, 100, 97, 102, 100, 101, 99]),
  ];
  assert.equal(new Set(files.map((f) => types(f).join(">"))).size, files.length);
});
test("every new scene, in every style and shape, passes the scene checks and says no figure that is not in the data", () => {
  const files = [months([100, 100, 400, 100, 100, 100, 100, 100, 100, 410, 100, 100]), months([100, 102, 98, 101, 99, 103, 100, 97, 102, 100, 101, 99]),
    months([...[100, 110, 90, 120, 105, 100, 130, 140, 120, 300, 620, 180], ...[120, 130, 100, 140, 120, 110, 150, 160, 140, 380, 700, 210]])];
  for (const csv of files) {
    const story = buildStory(csv), scenes = planAd(story, {});
    for (const line of Object.values(seasonScript(story.season))) assert.deepEqual(unknownFigures(line, story.season), [], line);
    for (const style of Object.keys(SEASON_STYLES)) for (const [w, h] of [[540, 960], [720, 720], [960, 540]]) {
      let at = 0;
      for (const scene of scenes) {
        const start = at; at += scene.seconds;
        if (!scene.type.startsWith("fact-") && !scene.type.startsWith("hook-")) continue;
        const draw = (ctx, t) => { ctx.canvas = { width: w, height: h }; drawAd(ctx, story, scenes, "aurora", { color: "#ffb000", style }, start + t); };
        const failures = checkScene(draw, { w, h, seconds: scene.seconds, facts: story.season, scene: scene.type }).filter((f) => f.rule !== "shape_hidden");
        assert.deepEqual(failures, [], `${style} ${w}x${h} ${scene.type}`);
      }
    }
  }
});
