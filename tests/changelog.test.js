// The public changelog (issue 139)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseChangelog } from "../src/components/app/changelog.js";

const releases = parseChangelog(readFileSync(new URL("../CHANGELOG.md", import.meta.url), "utf8"));

test("every day has a real date, newest first, and at least one change", () => {
  assert.ok(releases.length >= 3);
  const dates = releases.map((r) => Date.parse(r.date));
  assert.ok(dates.every((d) => !Number.isNaN(d)), releases.map((r) => r.date).join(", "));
  assert.deepEqual([...dates].sort((a, b) => b - a), dates);
  for (const r of releases) assert.ok(r.changes.length > 0, r.date);
});

test("a change keeps its bold lead apart from the rest", () => {
  assert.deepEqual(parseChangelog("## 2 January 2027\n- **New** thing `x`.")[0].changes[0], { lead: "New", gap: " ", rest: "thing `x`." });
  // no space is added before punctuation that follows the lead
  assert.deepEqual(parseChangelog("## 2 January 2027\n- **This**, then.")[0].changes[0], { lead: "This", gap: "", rest: ", then." });
});
