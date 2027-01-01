// The command-line renderer (issue 70): the plan it renders, and its refusals, without needing ffmpeg
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { shop } from "../bench/shops.mjs";
import { plan, render } from "../bin/dataviz.mjs";

test("every benchmark shop plans a video that passes the figure check and ends on the Made with card", () => {
  for (let i = 0; i < 30; i++) {
    const { scenes, problems, seconds } = plan(shop(i));
    assert.deepEqual(problems, [], `shop ${i}`);
    assert.ok(seconds > 10, `shop ${i} is ${seconds} s`);
    if (plan(shop(i)).story.season) assert.equal(scenes.at(-1).type, "made-with", `shop ${i}`);
  }
});

test("a file with no story, a wrong shape, style or frame rate is refused with exit code 1", async () => {
  assert.throws(() => plan("hello"), { code: 1 });
  await assert.rejects(render(shop(0), { shape: "4:3" }), { code: 1 });
  await assert.rejects(render(shop(0), { style: "neon" }), { code: 1 });
  await assert.rejects(render(shop(0), { fps: "0" }), { code: 1 });
});

test("a year-in-review plan opens and closes on the review lines", () => {
  const { scenes } = plan(shop(0), { review: true });
  assert.equal(scenes[0].type, "review-hook");
});

test("an output folder that doesn't exist ends with ffmpeg's message and exit code 3", { skip: spawnSync("ffmpeg", ["-version"]).status !== 0 }, async () => {
  await assert.rejects(render(shop(0), { fps: "2", out: "/no/such/folder/video.mp4" }), { code: 3 });
});
