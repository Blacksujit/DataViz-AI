// The speed budget's arithmetic (issue 54): what counts toward the studio's first load, and where it fails.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { firstLoad, verdict } from "../scripts/speed.mjs";

const site = (extra = "") => {
  const dir = mkdtempSync(join(tmpdir(), "speed-"));
  mkdirSync(join(dir, "_next/static/chunks"), { recursive: true });
  writeFileSync(join(dir, "_next/static/chunks/app.js"), "console.log('studio');".repeat(200));
  writeFileSync(join(dir, "_next/static/chunks/old.js"), randomBytes(50_000));
  writeFileSync(join(dir, "_next/static/chunks/style.css"), "body{margin:0}".repeat(100));
  writeFileSync(join(dir, "studio.html"), `<html><head><link rel="stylesheet" href="/_next/static/chunks/style.css"/>
<link rel="preload" as="script" href="/_next/static/chunks/app.js"/><script src="/_next/static/chunks/app.js" async></script>
<script src="/_next/static/chunks/old.js" noModule=""></script><SCRIPT SRC="/_next/static/chunks/app.js"></SCRIPT>${extra}</head></html>`);
  return dir;
};

test("the first load counts each named script and style once and skips the legacy polyfill", () => {
  const { assets, kb } = firstLoad(site());
  assert.equal(assets, 2);
  assert.ok(kb < 5, `${kb} KB should leave out the 50 KB noModule file`);
});

test("a deliberate 200 KB addition to the studio fails the budget", () => {
  const before = firstLoad(site());
  const dir = site('<script src="/_next/static/chunks/big.js"></script>');
  writeFileSync(join(dir, "_next/static/chunks/big.js"), randomBytes(200 * 1024));
  const after = firstLoad(dir);
  assert.ok(after.kb - before.kb > 190);
  // against the real budget of 164.5 KB, 200 KB more is far past 10%
  assert.equal(verdict(164.5 + (after.kb - before.kb), 164.5, 0.1).state, "fail");
});

test("growth within 10% passes, and time warns before it fails", () => {
  assert.equal(verdict(170, 164.5, 0.1).state, "pass");
  assert.equal(verdict(182, 164.5, 0.1).state, "fail");
  assert.equal(verdict(1100, 982, 0.5, 0.1).state, "warn");
  assert.equal(verdict(1500, 982, 0.5, 0.1).state, "fail");
});
