// Spec 023 variety benchmark: 30 made-up shop files of different kinds. No two may get the same sequence of scenes,
// at least eight different layouts must appear across them, and no line may say a figure the file does not hold.
import test from "node:test";
import assert from "node:assert/strict";
import { buildStory } from "../src/engine/story.js";
import { planAd } from "../src/engine/ad.js";
import { unknownFigures } from "../src/engine/season.js";
import { FILES } from "../bench/shops.mjs";

const plans = FILES.map((csv) => { const story = buildStory(csv); return { story, scenes: story.season ? planAd(story, {}) : [] }; });

test("all 30 shop files get the sales-year story", () => {
  assert.deepEqual(plans.map((p, i) => (p.story.season ? null : i)).filter((x) => x !== null), []);
});
test("no two of the 30 files get the same sequence of scenes", () => {
  const seen = new Map();
  plans.forEach((p, i) => { const key = p.scenes.map((s) => s.type).join(">"); seen.set(key, [...(seen.get(key) ?? []), i]); });
  const twins = [...seen].filter(([, list]) => list.length > 1);
  assert.deepEqual(twins, [], twins.map(([k, l]) => `${l.join(",")}: ${k}`).join("\n"));
});
test("at least eight different layouts appear across the 30 files", () => {
  const layouts = new Set(plans.flatMap((p) => p.scenes.map((s) => s.type)));
  assert.ok(layouts.size >= 8, [...layouts].join(", "));
});
test("no line in any of the 30 videos says a figure that is not in its file", () => {
  for (const { story, scenes } of plans) for (const s of scenes) assert.deepEqual(unknownFigures(s.voice, story.season), [], s.voice);
});
