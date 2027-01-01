// The speed budget's arithmetic (issue 54): what counts toward the studio's first load, and where it fails.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { firstLoad, verdict, latinFonts } from "../scripts/speed.mjs";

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
  assert.equal(verdict(276.2 + (after.kb - before.kb), 276.2, 0.1).state, "fail");
});

test("growth within 10% passes, and time warns before it fails", () => {
  assert.equal(verdict(170, 164.5, 0.1).state, "pass");
  assert.equal(verdict(182, 164.5, 0.1).state, "fail");
  assert.equal(verdict(1100, 982, 0.5, 0.1).state, "warn");
  assert.equal(verdict(1500, 982, 0.5, 0.1).state, "fail");
});

test("a missing or broken budget number fails, never passes", () => {
  assert.equal(verdict(170, undefined, 0.1).state, "fail");
  assert.equal(verdict(NaN, 164.5, 0.1).state, "fail");
  assert.equal(verdict(170, 0, 0.1).state, "fail");
});

test("the first load counts the Latin web fonts, not the other scripts' subsets", () => {
  const css = "@font-face{font-family:A;src:url(../media/a-cyrillic.woff2)format(\"woff2\");unicode-range:U+460-52F}"
    + "@font-face{font-family:A;src:url(../media/a-latin.woff2)format(\"woff2\");unicode-range:U+??,U+131}"
    + "@font-face{font-family:B;src:url(../media/b-latin.woff2);unicode-range:U+D,U+20-7E,U+A0-FF}";
  assert.deepEqual(latinFonts(css, "/_next/static/chunks/s.css"), ["/_next/static/media/a-latin.woff2", "/_next/static/media/b-latin.woff2"]);
});

test("the first load adds the bytes of the Latin fonts its stylesheets declare", () => {
  const dir = site();
  mkdirSync(join(dir, "_next/static/media"), { recursive: true });
  writeFileSync(join(dir, "_next/static/chunks/style.css"), "body{margin:0}@font-face{font-family:A;src:url(../media/a.woff2)format(\"woff2\");unicode-range:U+??}");
  writeFileSync(join(dir, "_next/static/media/a.woff2"), "x");
  const without = firstLoad(dir);
  assert.equal(without.fonts, 1);
  writeFileSync(join(dir, "_next/static/media/a.woff2"), randomBytes(40 * 1024));
  const withFont = firstLoad(dir);
  assert.ok(withFont.kb - without.kb > 39, `${withFont.kb - without.kb} KB should be the 40 KB font`);
});
