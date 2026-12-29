import test from "node:test";
import assert from "node:assert/strict";
import { buildStory, numbersAreGrounded } from "../src/engine/story.js";
import { planAd } from "../src/engine/ad.js";

const csv = (months, { days = [3, 12, 20, 28], split = () => [["Cakes", 0.6], ["Bread", 0.4]] } = {}) =>
  ["date,amount,category", ...months.flatMap((total, i) => split(i).flatMap(([name, share]) =>
    days.map((d) => `2025-${String(i + 1).padStart(2, "0")}-${String(d).padStart(2, "0")},${(total * share) / days.length},${name}`)))].join("\n");
const lines = (story) => planAd(story, {}).map((s) => s.voice).join(" ");

test("a falling three months is told as a fall", () => {
  const story = buildStory(csv([100, 104, 101, 103, 102, 100, 80, 76, 72]));
  assert.equal(story.pattern, "fall");
  assert.match(story.title, /fell 25%/);
  assert.ok(numbersAreGrounded(lines(story).replace(/2025/g, ""), story), lines(story));
});
test("a half finished month does not count as a fall", () => {
  const whole = csv([100, 101, 100, 102, 101, 100, 101, 100]);
  const story = buildStory(whole + "\n2025-09-02,4,Cakes\n2025-09-05,4,Bread");
  assert.notEqual(story.pattern, "fall");
});
test("a new leader is named", () => {
  const story = buildStory(csv([100, 101, 102, 100, 101, 102, 100, 101, 102], { split: (i) => (i < 6 ? [["Cakes", 0.6], ["Bread", 0.4]] : [["Cakes", 0.3], ["Bread", 0.7]]) }));
  assert.equal(story.pattern, "newSeller");
  assert.equal(story.title, "Bread is your new best seller");
});
test("steady growth, from a monthly report", () => {
  const story = buildStory(csv([100, 108, 115, 121, 130, 138, 150, 161], { days: [1], split: () => [["All", 1]] }));
  assert.equal(story.pattern, "growth");
  assert.equal(planAd(story, {}).length, 5);
});
test("flat sales get no trend story", () => {
  assert.equal(buildStory(csv([100, 101, 99, 100, 101, 99, 100, 101])).pattern, undefined);
});
