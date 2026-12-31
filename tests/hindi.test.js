// Issue 19: Hindi script and captions. Same scenes, same figures, Hindi words.
import test from "node:test";
import assert from "node:assert/strict";
import { buildStory } from "../src/engine/story.js";
import { planAd, drawAd } from "../src/engine/ad.js";
import { checkScene } from "../src/engine/checks.js";
import { factCandidates, seasonScript, unknownFigures, spoken } from "../src/engine/season.js";
import { SHOPS } from "../src/components/site/shops.js";

const files = SHOPS.map((s) => s.csv);

test("Hindi keeps the same scenes as English, with Hindi words", () => {
  for (const csv of files) {
    const story = buildStory(csv);
    const en = planAd(story, {}), hi = planAd(story, { lang: "hi" });
    assert.deepEqual(hi.map((s) => s.type), en.map((s) => s.type));
    for (const s of hi) assert.match(s.voice, /[\u0900-\u097F]/, s.voice);
  }
});
test("every Hindi line of every fact says only figures from the file", () => {
  for (const csv of files) {
    const f = buildStory(csv).season;
    const all = factCandidates(f).map(([t]) => t);
    for (const pick of [all.slice(0, 3), all.slice(3, 6)]) {
      for (const line of Object.values(seasonScript(f, {}, pick, "hi"))) assert.deepEqual(unknownFigures(line, f), [], line);
    }
  }
});
test("the figures in a Hindi line are the English line's figures", () => {
  const f = buildStory(files[0]).season;
  const nums = (s) => (s.match(/\d+(?:[.,]\d+)*/g) ?? []).sort();
  const en = seasonScript(f), hi = seasonScript(f, {}, undefined, "hi");
  for (const type of Object.keys(en)) if (!/hook/.test(type)) assert.deepEqual(nums(hi[type]), nums(en[type]), type);
});
test("a Hindi line is split into sentences at the danda", () => {
  assert.deepEqual(spoken("पहला वाक्य। दूसरा वाक्य।"), ["पहला वाक्य।", "दूसरा वाक्य।"]);
});
test("Hindi captions pass the scene checks", () => {
  for (const csv of files) {
    const story = buildStory(csv), list = planAd(story, { lang: "hi" });
    for (const [w, h] of [[540, 960], [720, 720], [960, 540]]) {
      let at = 0;
      for (const scene of list) {
        const start = at; at += scene.seconds;
        const draw = (ctx, t) => { ctx.canvas = { width: w, height: h }; drawAd(ctx, story, list, "aurora", { color: "#ffb000", style: "kinetic", captions: true }, start + t); };
        const failures = checkScene(draw, { w, h, seconds: scene.seconds, facts: story.season, scene: scene.type }).filter((x) => x.rule !== "shape_hidden");
        assert.deepEqual(failures, [], `${w}x${h} ${scene.type}`);
      }
    }
  }
});
