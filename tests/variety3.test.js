// Spec 023 phase 3: daily rate, biggest order and the five-card image pack, plus the openers.
import test from "node:test";
import assert from "node:assert/strict";
import { buildStory } from "../src/engine/story.js";
import { planAd, drawAd, SEASON_STYLES } from "../src/engine/ad.js";
import { checkScene } from "../src/engine/checks.js";
import { seasonScript, unknownFigures } from "../src/engine/season.js";
import { zip, crc32 } from "../src/engine/zip.js";

// a bakery's order lines: invoice numbers, quantities, and one big wedding order in November
function bakery() {
  const rows = ["Invoice No,Invoice Date,Item Name,Qty,Total Amount"];
  let n = 1;
  for (let m = 0; m < 12; m++) for (let d = 1; d <= 28; d += 3) {
    const date = `${String(d).padStart(2, "0")}/${String(m + 1).padStart(2, "0")}/2025`, busy = m === 10 ? 3 : 1;
    rows.push(`B-${n},${date},Bread,${12 * busy},${480 * busy}`, `B-${n},${date},Cake,${8 * busy},${900 * busy}`);
    n++;
    rows.push(`B-${n},${date},Cookies,${6},${300}`);
    n++;
  }
  rows.push(`B-${n},20/11/2025,Cake,40,"₹48,000"`);
  return rows.join("\n");
}

test("a quantity column gives the daily rate of the top seller", () => {
  const f = buildStory(bakery()).season;
  assert.equal(f.daily.label, "Cake");
  assert.ok(f.daily.value >= 2);
  assert.match(seasonScript(f, {}, ["fact-daily"])["fact-daily"], /^Cake: \d+ sold a day, on average\.$/);
});
test("order numbers give the biggest single order, counted across its rows", () => {
  const f = buildStory(bakery()).season;
  assert.equal(f.order.value, 48000);
  assert.ok(f.order.multiple >= 3);
});
test("the daily rate, biggest order and both new openers pass the scene checks in every style and shape, and as 4:5 cards", () => {
  const story = buildStory(bakery()), f = story.season;
  for (const hook of ["hook-total", "hook-question"]) {
    const list = planAd(story, { facts: ["fact-daily", "fact-order"] }).map((s, i) => (i === 0 ? { ...s, type: hook } : s));
    for (const s of list) if (!s.type.startsWith("hook-")) assert.deepEqual(unknownFigures(s.voice, f), [], s.voice);
    for (const style of Object.keys(SEASON_STYLES)) for (const [w, h] of [[540, 960], [720, 720], [960, 540], [1080, 1350]]) {
      let at = 0;
      for (const scene of list) {
        const start = at; at += scene.seconds;
        if (!/^(fact|hook)-/.test(scene.type)) continue;
        const draw = (ctx, t) => { ctx.canvas = { width: w, height: h }; drawAd(ctx, story, list, "aurora", { color: "#ffb000", style }, start + t); };
        const failures = checkScene(draw, { w, h, seconds: scene.seconds, facts: f, scene: scene.type }).filter((x) => x.rule !== "shape_hidden");
        assert.deepEqual(failures, [], `${style} ${w}x${h} ${scene.type}`);
      }
    }
  }
});
test("the year's-total opener says only figures from the file", () => {
  // thirty files make sure each opener is picked at least once
  const seen = new Set();
  for (let i = 0; i < 30; i++) {
    const csv = bakery().replace(/,300$/gm, `,${300 + i}`);
    const story = buildStory(csv), [first] = planAd(story, {});
    seen.add(first.type);
    assert.deepEqual(unknownFigures(first.voice, story.season), [], first.voice);
  }
  assert.ok(seen.has("hook-total") && seen.has("hook-question"), [...seen].join(", "));
});
test("the card pack zip holds each file whole", () => {
  const files = [{ name: "dataviz-card-1.png", bytes: new Uint8Array([137, 80, 78, 71, 1, 2, 3]) }, { name: "dataviz-card-2.png", bytes: new Uint8Array([9, 9]) }];
  const out = zip(files), view = new DataView(out.buffer);
  assert.equal(view.getUint32(0, true), 0x04034b50);
  assert.equal(view.getUint32(14, true), crc32(files[0].bytes));
  assert.equal(view.getUint16(out.length - 12, true), 2);
});
// a garden shop: a year of days, with one strong week in spring spread over all seven days
function garden() {
  const rows = ["Date,Sales"];
  for (let i = 0; i < 365; i++) {
    const d = new Date(Date.UTC(2025, 0, 1) + i * 864e5), iso = d.toISOString().slice(0, 10);
    const inWeek = iso >= "2025-04-14" && iso <= "2025-04-20";
    rows.push(`${iso},${inWeek ? 3400 : 1000 + ((i * 53) % 300)}`);
  }
  return rows.join("\n");
}
test("a year of days finds the best Monday-to-Sunday week", () => {
  const f = buildStory(garden()).season;
  assert.deepEqual([f.bestWeek.from, f.bestWeek.to], [{ month: 3, day: 14 }, { month: 3, day: 20 }]);
  assert.ok(f.bestWeek.multiple >= 2.5);
  const line = seasonScript(f, {}, ["fact-best-week"])["fact-best-week"];
  assert.match(line, /^Your best week was 14 to 20 April: [\d.,K]+, [\d.]+ times a normal week\.$/);
  assert.deepEqual(unknownFigures(line, f), []);
});
test("the best-week scene passes the scene checks in every style and shape", () => {
  const story = buildStory(garden()), f = story.season, list = planAd(story, { facts: ["fact-best-week"] });
  assert.ok(list.some((s) => s.type === "fact-best-week"));
  for (const style of Object.keys(SEASON_STYLES)) for (const [w, h] of [[540, 960], [720, 720], [960, 540], [1080, 1350]]) {
    let at = 0;
    for (const scene of list) {
      const start = at; at += scene.seconds;
      if (scene.type !== "fact-best-week") continue;
      const draw = (ctx, t) => { ctx.canvas = { width: w, height: h }; drawAd(ctx, story, list, "aurora", { color: "#ffb000", style }, start + t); };
      const failures = checkScene(draw, { w, h, seconds: scene.seconds, facts: f, scene: scene.type }).filter((x) => x.rule !== "shape_hidden");
      assert.deepEqual(failures, [], `${style} ${w}x${h}`);
    }
  }
});
test("the festive style draws every scene of the toy, sweet, café and boutique videos and passes the scene checks", async () => {
  const { SHOPS } = await import("../src/components/site/shops.js");
  for (const shop of SHOPS) {
    const story = buildStory(shop.csv), f = story.season, list = planAd(story, {});
    for (const [w, h] of [[540, 960], [720, 720], [960, 540], [1080, 1350]]) {
      let at = 0;
      for (const scene of list) {
        const start = at; at += scene.seconds;
        const draw = (ctx, t) => { ctx.canvas = { width: w, height: h }; drawAd(ctx, story, list, "aurora", { color: shop.color, style: "festive", name: shop.name }, start + t); };
        const failures = checkScene(draw, { w, h, seconds: scene.seconds, facts: f, scene: scene.type }).filter((x) => x.rule !== "shape_hidden");
        assert.deepEqual(failures, [], `${shop.id} ${w}x${h} ${scene.type}`);
      }
    }
  }
});
test("a cut between scenes fades the last frame out over a third of a second, and only then", async () => {
  const { recorder } = await import("../src/engine/checks.js");
  const story = buildStory(bakery()), list = planAd(story, {});
  const made = [];
  globalThis.OffscreenCanvas = class { constructor(w, h) { this.width = w; this.height = h; made.push(this); } getContext() { const r = recorder(); r.ctx.canvas = this; return r.ctx; } };
  try {
    const drawn = (t) => { const r = recorder(); let images = 0; r.ctx.drawImage = () => { images++; }; r.ctx.canvas = { width: 540, height: 960 }; drawAd(r.ctx, story, list, "aurora", { color: "#ffb000", style: "kinetic" }, t); return images; };
    const second = list[0].seconds;
    assert.equal(drawn(second + 0.1), 1);
    assert.equal(drawn(second + 0.5), 0);
    assert.equal(drawn(0.1), 0);
    assert.equal(drawAdOff(story, list, second + 0.1), 0);
  } finally { delete globalThis.OffscreenCanvas; }
  function drawAdOff(story, list, t) { const r = recorder(); let images = 0; r.ctx.drawImage = () => { images++; }; r.ctx.canvas = { width: 540, height: 960 }; drawAd(r.ctx, story, list, "aurora", { color: "#ffb000", style: "kinetic", transitions: false }, t); return images; }
});
