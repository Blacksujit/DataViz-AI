import test from "node:test";
import assert from "node:assert/strict";
import { BLUEPRINT, LEDGER, contrast, lifted, readable } from "../src/engine/season-kinetic.js";

test("any brand colour can be read on ledger and blueprint sheets", () => {
  for (const colour of ["#000000", "#35e0a1", "#ffc857", "#1f4fd8", "#b02a5b", "#ffffff"]) {
    assert.ok(contrast(readable(colour, LEDGER.edge), LEDGER.edge) >= 3, colour);
    assert.ok(contrast(lifted(colour, BLUEPRINT.sky), BLUEPRINT.sky) >= 3, colour);
  }
});
