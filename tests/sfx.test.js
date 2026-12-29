import { test } from "node:test";
import assert from "node:assert/strict";
import { sceneCues, soundtrack } from "../src/engine/sfx.js";

const scenes = ["season-hook", "season-peak", "season-share", "season-action"].map((type) => ({ type, seconds: 5, voice: "One line. And another." }));

test("every cue starts inside its scene and the mix stays in range", () => {
  for (const scene of scenes) for (const [, at] of sceneCues(scene)) assert.ok(at >= 0 && at < scene.seconds, `${scene.type} ${at}`);
  const { samples, rate } = soundtrack(scenes);
  assert.equal(samples.length, 20 * rate);
  assert.ok(samples.some((v) => Math.abs(v) > 0.3));
  assert.ok(samples.every((v) => Math.abs(v) <= 1));
});
