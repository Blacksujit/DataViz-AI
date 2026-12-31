import test from "node:test";
import assert from "node:assert/strict";
import { checkScene, score } from "../src/engine/checks.js";
import { drawSeason } from "../src/engine/season-render.js";
import { drawFact } from "../src/engine/fact-render.js";
import { planSeason } from "../src/engine/season.js";
import { FORMATS } from "../src/engine/render.js";

const months = [317, 311, 206, 206, 273, 287, 327, 462, 321, 553, 1089, 373].map((v) => v * 1000);
const facts = { year: 2004, rows: 2823, shape: "peak", months, before: months.map((v) => v * 0.9), peak: 10, value: 1089000, unit: "", multiple: 3.2, repeats: true,
  category: { name: "PRODUCTLINE", top: "Classic Cars", share: 39, items: [] } };
const brand = { name: "Toy shop", accent: "#ffb020", captions: true };

const check = (scene, [w, h], extra) => checkScene(
  (ctx, t) => { (scene.type.startsWith("fact-") ? drawFact : drawSeason)(ctx, facts, scene, t, { accent: brand.accent, brand, w, h }); extra?.(ctx, w, h); },
  { w, h, seconds: scene.seconds, facts, scene: scene.type, series: scene.type === "season-peak" ? months : undefined });

for (const [format, size] of Object.entries(FORMATS)) {
  test(`the shipped scenes pass every check at ${format}`, () => {
    for (const scene of planSeason(facts)) assert.deepEqual(check(scene, size), [], `${scene.type} ${format}`);
  });
}

test("broken copies are caught", () => {
  const scene = planSeason(facts)[1], size = FORMATS["9:16"];
  const rules = (extra, s = scene) => check(s, size, extra).map((f) => f.rule);
  const say = (text, x, y, px, color = "#f5f6fb") => (ctx) => { ctx.font = `800 ${px}px x`; ctx.fillStyle = color; ctx.textAlign = "left"; ctx.fillText(text, x, y); };
  assert.ok(rules(say("Up 900%", 40, 100, 40)).includes("figure_not_in_data"));
  assert.ok(rules(say("A line that runs far past the edge", 500, 100, 40)).includes("off_frame"));
  assert.ok(rules(say("tiny", 40, 100, 8)).includes("too_small"));
  assert.ok(rules(say("faint", 40, 100, 40, "#1b1f33")).includes("low_contrast"));
  assert.ok(rules((ctx) => { say("First", 40, 100, 40)(ctx); say("Second", 60, 105, 40)(ctx); }).includes("text_overlap"));
  const flat = checkScene((ctx) => say("Still", 40, 100, 40)(ctx), { w: 720, h: 1280, seconds: 5, facts, series: months });
  assert.deepEqual(flat.map((f) => f.rule), ["chart_not_to_scale", "no_motion"]);
  const blank = checkScene(() => {}, { w: 720, h: 1280, seconds: 5, facts, scene: "season-peak", series: months }).map((f) => f.rule);
  assert.deepEqual(blank, ["missing_fact", "chart_not_to_scale", "no_motion"]);
  assert.ok(score(flat) < 1);
});
