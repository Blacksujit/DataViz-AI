import { test } from "node:test";
import assert from "node:assert/strict";
import { sceneCues } from "../src/engine/sfx.js";
import { mix, scoreFor, arrange } from "../src/engine/mixer.js";

const scenes = ["season-hook", "season-peak", "season-share", "season-action"].map((type) => ({ type, seconds: 5, voice: "One line. And another." }));
const good = { values: [5, 6, 5, 7, 6, 8, 7, 9, 8, 30, 9, 10], before: [4, 5, 4, 6, 5, 7, 6, 8, 7, 20, 8, 9] };
const bad = { values: [10, 9, 9, 8, 8, 7, 7, 6, 6, 5, 5, 4] };

test("every cue starts inside its scene", () => {
  for (const scene of scenes) for (const [, at] of sceneCues(scene)) assert.ok(at >= 0 && at < scene.seconds, `${scene.type} ${at}`);
});

test("the data decides the music", () => {
  const a = scoreFor(good), b = scoreFor(bad);
  assert.ok(a.up && !b.up);
  assert.ok(a.bpm > b.bpm);
  assert.equal(a.melody.indexOf(Math.max(...a.melody)), 9);
});

test("drums start on the second scene and each cut is a downbeat", () => {
  const { kicks } = arrange(scenes, good);
  assert.ok(Math.min(...kicks) === 5 && kicks.includes(10) && kicks.includes(15));
});

test("the mix is stereo, full length and never clips", () => {
  const { left, right, rate } = mix(scenes, good);
  assert.equal(left.length, 20 * rate);
  for (const side of [left, right]) assert.ok(side.every((v) => Math.abs(v) <= 1) && side.some((v) => Math.abs(v) > 0.3));
});

test("the user's choices override the data", () => {
  const { score, events, kicks } = arrange(scenes, good, { tempo: 90, kit: "deep", drums: false, melody: false });
  assert.equal(score.bpm, 90);
  assert.equal(score.kit, "deep");
  assert.equal(kicks.length, 0);
  assert.ok(!events.some((e) => e.name === "pluck" || e.name === "hat"));
});

test("melody notes never overlap", () => {
  const notes = arrange(scenes, good).events.filter((e) => e.name === "pluck");
  for (let i = 1; i < notes.length; i++) assert.ok(notes[i - 1].at + notes[i - 1].length <= notes[i].at + 0.06, `${notes[i].at}`);
});
