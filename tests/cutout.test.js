import test from "node:test";
import assert from "node:assert/strict";
import { cutBackground } from "../src/engine/cutout.js";

const W = 20, H = 20, WHITE = [250, 250, 250, 255], RED = [200, 30, 30, 255];
const image = (colourAt) => {
  const d = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) d.set(colourAt(x, y), (y * W + x) * 4);
  return d;
};
const inside = (x, y) => x >= 5 && x < 15 && y >= 4 && y < 16;
const alpha = (d, x, y) => d[(y * W + x) * 4 + 3];

test("removes a plain background and leaves product pixels as they were", () => {
  // a white label enclosed by the product must survive
  const d = image((x, y) => (inside(x, y) ? (x >= 8 && x < 12 && y >= 8 && y < 12 ? WHITE : RED) : WHITE));
  assert.deepEqual(cutBackground(d, W, H), { x: 5, y: 4, width: 10, height: 12 });
  assert.equal(alpha(d, 0, 0), 0);
  assert.equal(alpha(d, 9, 9), 255);
  assert.deepEqual([...d.slice((5 * W + 6) * 4, (5 * W + 6) * 4 + 4)], RED);
});
test("keeps a transparent PNG as it is", () => {
  const d = image((x, y) => (inside(x, y) ? RED : [0, 0, 0, 0]));
  assert.equal(cutBackground(d, W, H).width, 10);
});
test("refuses a busy background", () => {
  assert.throws(() => cutBackground(image((x, y) => [(x * 83 + y * 47) % 256, (x * 31) % 256, (y * 97) % 256, 255]), W, H), /plain background/);
});
test("refuses a product it cannot tell from the background", () => {
  assert.throws(() => cutBackground(image(() => WHITE), W, H), /No product/);
});
