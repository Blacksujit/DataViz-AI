// The studio's figure check (figureProblems): every recorded line and the button text, never the shop's own name.
import test from "node:test";
import assert from "node:assert/strict";
import { buildStory } from "../src/engine/story.js";
import { planAd } from "../src/engine/ad.js";
import { figureProblems } from "../src/engine/checks.js";
import { FILES } from "../bench/shops.mjs";
import { SHORT_STORIES } from "../bench/quality.mjs";

const year = buildStory(FILES[0]), short = SHORT_STORIES[0];

test("the planned lines pass for both kinds of story", () => {
  for (const story of [year, short]) { const planned = planAd(story, {}); assert.deepEqual(figureProblems(story, planned, { generated: planned }), []); }
});
test("a button that claims a figure not in the data blocks the export", () => {
  assert.notDeepEqual(figureProblems(year, planAd(year, {}), { cta: "Save 73% this week" }), []);
  assert.notDeepEqual(figureProblems(short, planAd(short, {}), { cta: "Save 73% this week" }), []);
});
test("a shop name with a number in it is not a figure", () => {
  for (const story of [year, short]) assert.deepEqual(figureProblems(story, planAd(story, { name: "Studio 54" }), { generated: planAd(story, {}) }), []);
});
test("a button figure must appear, with its unit, in the video's own lines", () => {
  const scenes = planAd(year, {});
  assert.notDeepEqual(figureProblems(year, scenes, { cta: "Save 100% today" }), []);
  assert.notDeepEqual(figureProblems(year, scenes, { cta: "Studio 54 sale: 54% off" }), []);
});
test("numbers written in words are caught unless the engine wrote them", () => {
  const generated = planAd(year, {});
  assert.deepEqual(figureProblems(year, generated, { generated }), []);
  assert.notDeepEqual(figureProblems(year, generated, { cta: "Save seventy-three percent" , generated }), []);
  const edited = generated.map((s, i) => (i === 1 ? { ...s, voice: `${s.voice} Sales rose by forty percent.` } : s));
  assert.notDeepEqual(figureProblems(year, edited, { generated }), []);
});
test("the spoken gap and the on-screen takeaway give the same figure", () => {
  const story = buildStory("region,sales\nNorth,3.005\nSouth,2");
  const scenes = planAd(story, {});
  assert.match(scenes.find((s) => s.type === "insight").voice, /1\.01/);
  assert.deepEqual(figureProblems(story, scenes, { generated: scenes }), []);
});
