// Pages for each kind of business (issue 137)
import test from "node:test";
import assert from "node:assert/strict";
import { KINDS, FINDS } from "../src/components/site/kinds.js";
import { EXAMPLES } from "../src/components/site/shops.js";
import { buildStory } from "../src/engine/story.js";
import { planAd } from "../src/engine/ad.js";

test("every kind page has its own sample, and says at least three things its video finds", () => {
  assert.equal(new Set(KINDS.map((k) => k.slug)).size, KINDS.length);
  for (const k of KINDS) {
    const shop = EXAMPLES.find((s) => s.id === k.shop);
    assert.ok(shop, k.slug);
    const found = new Set(planAd(buildStory(shop.csv), {}).map((s) => FINDS[s.type]).filter(Boolean));
    assert.ok(found.size >= 3, `${k.slug}: ${[...found].join("; ")}`);
  }
});
