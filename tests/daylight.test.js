import test from "node:test";
import assert from "node:assert/strict";
import { contrast, readable, LIGHT } from "../src/engine/season-kinetic.js";
import { spoken } from "../src/engine/season.js";

test("accent colours stay readable on the light frame", () => {
  for (const accent of ["#ffa826", "#35e0a1", "#ffffff", "#ffee00", "#7c8cff", "#ff5a5f", "#000000"])
    assert.ok(contrast(readable(accent), LIGHT.edge) >= 3, accent);
});

test("speech is split into sentences without breaking a decimal", () => {
  assert.deepEqual(spoken("November brought in 1.09 million. Be ready by October?  Yes!"), ["November brought in 1.09 million.", "Be ready by October?", "Yes!"]);
  assert.deepEqual(spoken("  "), []);
});
