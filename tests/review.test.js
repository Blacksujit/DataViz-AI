// Year in review (spec 030, day 2): the sales-year story framed as the year's recap, with the same figure check.
import test from "node:test";
import assert from "node:assert/strict";
import { buildStory } from "../src/engine/story.js";
import { planAd } from "../src/engine/ad.js";
import { canReview } from "../src/engine/season.js";
import { figureProblems } from "../src/engine/checks.js";
import { FILES } from "../bench/shops.mjs";
import { SHOPS } from "../src/components/site/shops.js";

const files = [...FILES, ...SHOPS.map((s) => s.csv)];

test("every sample and benchmark shop gets a year-in-review video that opens on the year and ends with thanks", () => {
  for (const csv of files) {
    const story = buildStory(csv), f = story.season;
    const scenes = planAd(story, { review: true });
    assert.equal(scenes[0].type, "review-hook");
    assert.equal(scenes.at(-1).type, "review-action");
    assert.ok(scenes[0].voice.includes(`Your ${f.period ?? f.year} in one Reel`));
    assert.ok(scenes.length >= 4 && scenes.length <= 6, `${scenes.length} scenes`);
    assert.equal(new Set(scenes.map((s) => s.type)).size, scenes.length, "no scene twice");
  }
});

test("the year-in-review script passes the figure check on every file", () => {
  for (const csv of files) {
    const story = buildStory(csv);
    const scenes = planAd(story, { review: true });
    assert.deepEqual(figureProblems(story, scenes, { generated: scenes }), [], scenes.map((s) => s.voice).join(" | "));
  }
});

test("the year in review doesn't name a year the file doesn't have", () => {
  for (const csv of files) {
    const story = buildStory(csv), f = story.season;
    const years = planAd(story, { review: true }).flatMap((s) => s.voice.match(/\b(19|20)\d\d\b/g) ?? []);
    for (const y of years) assert.ok(String(f.period ?? f.year).includes(y) || String(f.year - 1) === y, `year ${y}`);
  }
});

test("without review, nothing changes", () => {
  for (const csv of files) {
    const story = buildStory(csv);
    assert.ok(!planAd(story, {}).some((s) => s.type.startsWith("review-")));
  }
});

test("a year with fewer than six months of sales is not framed as a year in review", () => {
  assert.equal(canReview({ total: 100, months: [10, 20, 30, 0, 0, 0, 0, 0, 0, 0, 0, 0] }), false);
  assert.equal(canReview({ total: 100, months: [10, 20, 30, 10, 10, 10, 0, 0, 0, 0, 0, 0] }), true);
});

test("Hindi keeps the year-in-review scenes", () => {
  const story = buildStory(SHOPS[0].csv);
  const scenes = planAd(story, { review: true, lang: "hi" });
  assert.equal(scenes[0].type, "review-hook");
  assert.ok(scenes.every((s) => s.voice && s.voice.length > 0));
});
