import test from "node:test";
import assert from "node:assert/strict";
import { isPhone } from "../src/engine/device.js";

test("phones get the small voice model, computers the fast one", () => {
  assert.ok(isPhone("Mozilla/5.0 (Linux; Android 14; K) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36"));
  assert.ok(isPhone("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)"));
  assert.ok(!isPhone("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36"));
});
