// Spec 024 level Q: every scene of the 30 benchmark shops, in every style and video shape, meets the look thresholds.
import test from "node:test";
import assert from "node:assert/strict";
import { run, summarize } from "../bench/quality.mjs";

const result = summarize(run());
for (const [name, r] of Object.entries(result)) {
  test(`${name}: every scene passes`, () => assert.equal(r.pass, r.of, `${r.of - r.pass} fail, e.g. ${JSON.stringify(r.example)}`));
}
