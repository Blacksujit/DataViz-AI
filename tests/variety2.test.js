// Spec 023 phase 2: festival, top seller, rising star, streak, milestone, the owner's pick of facts and the end card.
import test from "node:test";
import assert from "node:assert/strict";
import { buildStory } from "../src/engine/story.js";
import { planAd, drawAd, SEASON_STYLES } from "../src/engine/ad.js";
import { checkScene } from "../src/engine/checks.js";
import { factCandidates, seasonScript, unknownFigures } from "../src/engine/season.js";

const iso = (y, m, d) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
// a year of days for a sweet shop: Diwali week (around 21 October 2025) sells far more
function sweetDays() {
  const rows = ["Date,Sales,Product"];
  for (let i = 0; i < 365; i++) {
    const d = new Date(Date.UTC(2025, 0, 1) + i * 864e5), m = d.getUTCMonth(), day = d.getUTCDate();
    const diwali = m === 9 && day >= 17 && day <= 23;
    const v = diwali ? 6000 : 1000 + (m === 9 ? 300 : 0);
    rows.push(`${d.toISOString().slice(0, 10)},${Math.round(v * 0.5)},Kaju katli`, `${d.toISOString().slice(0, 10)},${Math.round(v * 0.3)},Ladoo`, `${d.toISOString().slice(0, 10)},${Math.round(v * 0.2)},Barfi`);
  }
  return rows.join("\n");
}
// a café whose cold coffee climbs all year, with a run of strong summer months
function cafe() {
  const rows = ["Month,Sales,Item"];
  const base = [300, 310, 320, 900, 950, 1000, 980, 400, 350, 340, 330, 360];
  base.forEach((v, i) => {
    const d = iso(2025, i + 1, 1);
    rows.push(`${d},${v},Tea`, `${d},${200},Sandwich`, `${d},${40 + i * 35},Cold coffee`, `${d},${150},Cake`);
  });
  return rows.join("\n");
}
// a boutique that crossed ₹10 lakh for the first time, with one return
function boutique() {
  const rows = ["Invoice Date,Net Amount,Category"];
  const before = [50, 52, 48, 55, 60, 58, 62, 64, 70, 150, 120, 70], now = before.map((v) => v * 1.25);
  [...before, ...now].forEach((v, i) => {
    const y = 2024 + Math.floor(i / 12), m = (i % 12) + 1;
    rows.push(`10/${String(m).padStart(2, "0")}/${y},"Rs. ${(v * 600).toLocaleString("en-IN")}",Kurta sets`, `12/${String(m).padStart(2, "0")}/${y},"Rs. ${(v * 400).toLocaleString("en-IN")}",Sarees`);
  });
  rows.push(`20/11/2025,"-12000",Sarees`);
  return rows.join("\n");
}

test("a festival week that sold more is found and told", () => {
  const f = buildStory(sweetDays()).season;
  assert.equal(f.festival.name, "Diwali");
  assert.equal(f.festival.month, 9);
  assert.ok(f.festival.multiple >= 3);
  assert.match(seasonScript(f, {}, ["fact-festival"])["fact-festival"], /Diwali fell in October, your best month\. Diwali week sold [\d.]+ times a normal week\./);
});
test("the item that grew most is the rising star, and a summer run is a streak", () => {
  const f = buildStory(cafe()).season;
  assert.equal(f.rising.label, "Cold coffee");
  assert.ok(f.rising.race.some((r) => r.label === "Cold coffee"));
  assert.deepEqual([f.streak.from, f.streak.length], [3, 4]);
});
test("a first ₹10 lakh year is a milestone, and a return is kept out of the peak", () => {
  const f = buildStory(boutique()).season;
  assert.deepEqual([f.milestone.label, f.milestone.first], ["₹10 lakh", true]);
  assert.equal(f.returns, 12000);
  assert.ok(f.months.every((v) => v > 0));
  assert.match(seasonScript(f, {}, ["fact-milestone"])["fact-milestone"], /^Your first ₹10 lakh year/);
});
test("the owner's pick of facts decides the middle of the video", () => {
  const story = buildStory(cafe());
  const found = factCandidates(story.season).map(([t]) => t);
  assert.ok(found.length >= 3);
  const pick = [found.at(-1), found[0]];
  assert.deepEqual(planAd(story, { facts: pick }).map((s) => s.type).slice(2, 4), pick);
  // a fact the file does not support is ignored
  assert.equal(planAd(story, { facts: ["fact-weekday"] }).length, 3);
});
test("every video ends on the card that says where the numbers came from", () => {
  for (const csv of [sweetDays(), cafe(), boutique()]) assert.equal(planAd(buildStory(csv), {}).at(-1).type, "fact-action");
});
test("every phase 2 scene, in every style and shape, passes the scene checks", () => {
  for (const csv of [sweetDays(), cafe(), boutique()]) {
    const story = buildStory(csv), f = story.season;
    const all = factCandidates(f).map(([t]) => t).concat(f.category ? ["fact-top-seller"] : []);
    const scenes = planAd(story, { facts: [...new Set(all)].slice(0, 3) });
    const more = planAd(story, { facts: [...new Set(all)].slice(3, 6) });
    for (const list of [scenes, more]) {
      for (const line of list.map((s) => s.voice)) assert.deepEqual(unknownFigures(line, f), [], line);
      for (const style of Object.keys(SEASON_STYLES)) for (const [w, h] of [[540, 960], [720, 720], [960, 540]]) {
        let at = 0;
        for (const scene of list) {
          const start = at; at += scene.seconds;
          if (!scene.type.startsWith("fact-") && !scene.type.startsWith("hook-")) continue;
          const draw = (ctx, t) => { ctx.canvas = { width: w, height: h }; drawAd(ctx, story, list, "aurora", { color: "#ffb000", style }, start + t); };
          const failures = checkScene(draw, { w, h, seconds: scene.seconds, facts: f, scene: scene.type }).filter((x) => x.rule !== "shape_hidden");
          assert.deepEqual(failures, [], `${style} ${w}x${h} ${scene.type}`);
        }
      }
    }
  }
});
test("a year with missing months says which months are missing", () => {
  const rows = ["Date,Sales"];
  for (let m = 0; m < 12; m++) if (m !== 2 && m !== 6) rows.push(`2025-${String(m + 1).padStart(2, "0")}-10,${m === 10 ? 900 : 200}`);
  const story = buildStory(rows.join("\n"));
  assert.equal(story.season, undefined);
  assert.deepEqual(story.missing, ["March 2025", "July 2025"]);
});
