// The examples gallery (issue 135): every card's video and line come from the file it offers
import test from "node:test";
import assert from "node:assert/strict";
import { EXAMPLES } from "../src/components/site/shops.js";
import { buildStory } from "../src/engine/story.js";
import { planAd } from "../src/engine/ad.js";
import { figureProblems } from "../src/engine/checks.js";

test("every example tells a year story whose figures all come from its own file", () => {
  assert.ok(EXAMPLES.length >= 6);
  for (const shop of EXAMPLES) {
    const story = buildStory(shop.csv);
    assert.ok(story.season, shop.id);
    const scenes = planAd(story, { style: shop.style });
    assert.deepEqual(figureProblems(story, scenes, { generated: scenes }), [], shop.id);
  }
});

test("example ids are unique, so each studio link opens its own file", () => {
  assert.equal(new Set(EXAMPLES.map((s) => s.id)).size, EXAMPLES.length);
});
