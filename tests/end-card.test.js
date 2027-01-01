// The "Made with DataViz AI" card on free exports (issue 133).
import test from "node:test";
import assert from "node:assert/strict";
import { buildStory } from "../src/engine/story.js";
import { planAd, endCard, adLength } from "../src/engine/ad.js";
import { figureProblems } from "../src/engine/checks.js";
import { SHOPS } from "../src/components/site/shops.js";

const story = buildStory(SHOPS[0].csv);
const scenes = planAd(story, {});

test("a free export ends on the card, two seconds after the video", () => {
  const out = endCard(story, scenes);
  assert.equal(out.at(-1).type, "made-with");
  assert.equal(out.length, scenes.length + 1);
  assert.equal(adLength(out), adLength(scenes) + 2);
  assert.equal(out.at(-2).type, scenes.at(-1).type, "the card comes after the 'every number from your rows' scene");
});

test("a paid export has no card, and the preview never does", () => {
  assert.deepEqual(endCard(story, scenes, { paid: true }), scenes);
  assert.ok(!scenes.some((s) => s.type === "made-with"));
});

test("the card adds nothing to the figure check", () => {
  const out = endCard(story, scenes);
  assert.deepEqual(figureProblems(story, out, { generated: scenes }), []);
});

test("videos of the shorter chart stories have no card yet", () => {
  const short = buildStory("region,sales\nNorth,420\nSouth,310\nEast,515\nWest,260");
  const plan = planAd(short, {});
  assert.deepEqual(endCard(short, plan), plan);
});
