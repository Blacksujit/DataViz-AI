import { test } from "node:test";
import assert from "node:assert/strict";
import { buildStory, numbersAreGrounded } from "../src/engine/story.js";
import { hookOptions } from "../src/engine/copy.js";

test("hook options never introduce a figure that is not in the data", () => {
  for (const text of [
    "20% of users own an iPhone, 50% own a Samsung, and the rest own a variety of brands",
    "month,revenue\nJan,12000\nFeb,15500\nMar,148000",
    "region,sales\nNorth,420\nSouth,310\nEast,515",
  ]) {
    const story = buildStory(text);
    const options = hookOptions(story);
    assert.equal(options.length, 4);
    assert.equal(options.some((o) => o.style === "Journey"), story.chart === "line");
    for (const { text: hook } of options) assert.ok(numbersAreGrounded(hook, story), hook);
  }
});

test("the remainder is never pitched as a rival", () => {
  const story = buildStory("20% of users own an iPhone, 50% own a Samsung, and the rest own a variety of brands");
  for (const { text } of hookOptions(story)) assert.doesNotMatch(text, /Others/);
});
