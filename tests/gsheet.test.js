// Google Sheet links (issue 74)
import test from "node:test";
import assert from "node:assert/strict";
import { sheetCSVUrl, fetchSheet, PRIVATE } from "../src/engine/gsheet.js";

const ID = "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms";

test("a shared sheet link becomes its CSV export, keeping the tab", () => {
  assert.equal(sheetCSVUrl(`https://docs.google.com/spreadsheets/d/${ID}/edit?usp=sharing`), `https://docs.google.com/spreadsheets/d/${ID}/export?format=csv`);
  assert.equal(sheetCSVUrl(`https://docs.google.com/spreadsheets/d/${ID}/edit#gid=1829`), `https://docs.google.com/spreadsheets/d/${ID}/export?format=csv&gid=1829`);
});

test("a published sheet link becomes its published CSV", () => {
  const key = "2PACX-1vQ" + "a".repeat(40);
  assert.equal(sheetCSVUrl(`https://docs.google.com/spreadsheets/d/e/${key}/pubhtml?gid=7&single=true`), `https://docs.google.com/spreadsheets/d/e/${key}/pub?output=csv&gid=7&single=true`);
});

test("anything that isn't a Google Sheet link is refused", () => {
  for (const link of ["", "hello", `http://docs.google.com/spreadsheets/d/${ID}/edit`, `https://evil.example/docs.google.com/spreadsheets/d/${ID}`, `https://docs.google.com.evil.example/spreadsheets/d/${ID}`, "https://docs.google.com/document/d/abc/edit"]) {
    assert.equal(sheetCSVUrl(link), null, link);
  }
});

const reply = (status, body) => async () => ({ status, ok: status >= 200 && status < 300, text: async () => body });

test("a public sheet is read as CSV", async () => {
  assert.equal(await fetchSheet(`https://docs.google.com/spreadsheets/d/${ID}/edit`, reply(200, "Date,Sales\n2025-01-01,10")), "Date,Sales\n2025-01-01,10");
});

test("a private sheet says how to share it", async () => {
  await assert.rejects(fetchSheet(`https://docs.google.com/spreadsheets/d/${ID}/edit`, reply(200, "<!doctype html><title>Sign in</title>")), { message: PRIVATE });
  await assert.rejects(fetchSheet(`https://docs.google.com/spreadsheets/d/${ID}/edit`, reply(403, "")), { message: PRIVATE });
});

test("a missing sheet and a dropped connection say so in plain words", async () => {
  await assert.rejects(fetchSheet(`https://docs.google.com/spreadsheets/d/${ID}/edit`, reply(404, "")), /no sheet at that link/);
  await assert.rejects(fetchSheet(`https://docs.google.com/spreadsheets/d/${ID}/edit`, async () => { throw new TypeError("network"); }), /could not be reached/);
});
