import { test } from "node:test";
import assert from "node:assert/strict";
import { FREE_EXPORTS, exportsLeft, recordExport, monthOf } from "../src/engine/quota.js";

const memory = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; };

test("a new browser gets the full free allowance", () => {
  assert.equal(exportsLeft(memory()), FREE_EXPORTS);
});

test("each finished export uses one, and it never goes below zero", () => {
  const store = memory();
  const day = new Date(2027, 0, 10);
  for (let i = FREE_EXPORTS - 1; i >= 0; i--) assert.equal(recordExport(store, day), i);
  assert.equal(exportsLeft(store, day), 0);
  assert.equal(recordExport(store, day), 0);
});

test("the allowance resets on the first of the next month", () => {
  const store = memory();
  const jan = new Date(2027, 0, 31);
  for (let i = 0; i < FREE_EXPORTS; i++) recordExport(store, jan);
  assert.equal(exportsLeft(store, jan), 0);
  assert.equal(exportsLeft(store, new Date(2027, 1, 1)), FREE_EXPORTS);
  assert.equal(monthOf(new Date(2027, 1, 1)), "2027-02");
});

test("corrupt or blocked storage falls back to the full allowance", () => {
  const broken = { getItem: () => "{not json", setItem: () => { throw new Error("quota"); } };
  assert.equal(exportsLeft(broken), FREE_EXPORTS);
  assert.equal(recordExport(broken), FREE_EXPORTS - 1);
  assert.equal(exportsLeft({ getItem: () => JSON.stringify({ month: monthOf(), used: -5 }) }), FREE_EXPORTS);
});
