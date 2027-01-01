// The video font (issue 130's sibling, PR 131 review): a page asks for Archivo once, and if it doesn't arrive in
// time every later frame uses the device's font, so no video switches font partway through.
import { test } from "node:test";
import assert from "node:assert/strict";

test("a font that never arrives settles the page on the device's font for good", async () => {
  let asks = 0;
  globalThis.document = { fonts: { load: () => { asks++; return new Promise(() => {}); } } };
  const { fontsReady, font } = await import("../src/engine/season-render.js?slow");
  assert.match(font(40), /Archivo/);
  assert.equal(await fontsReady(20), false);
  assert.equal(await fontsReady(20), false);
  assert.equal(asks, 1, "asked once per page");
  assert.doesNotMatch(font(40), /Archivo/);
  assert.match(font(40), /system-ui/);
  delete globalThis.document;
});

test("a font that arrives keeps Archivo", async () => {
  globalThis.document = { fonts: { load: () => Promise.resolve([{}]) } };
  const { fontsReady, font } = await import("../src/engine/season-render.js?fast");
  assert.equal(await fontsReady(20), true);
  assert.match(font(40), /Archivo Variable/);
  delete globalThis.document;
});
