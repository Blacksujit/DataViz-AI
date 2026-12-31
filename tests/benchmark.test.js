// Spec 023 variety benchmark: 30 made-up shop files of different kinds. No two may get the same sequence of scenes,
// at least eight different layouts must appear across them, and no line may say a figure the file does not hold.
import test from "node:test";
import assert from "node:assert/strict";
import { buildStory } from "../src/engine/story.js";
import { planAd } from "../src/engine/ad.js";
import { unknownFigures } from "../src/engine/season.js";

// a small seeded random number generator, so the files are the same on every run
const rng = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
const pad = (n) => String(n).padStart(2, "0");

function shop(i) {
  const r = rng(1000 + i * 7919);
  const kind = ["peak", "two-peaks", "steady", "days", "climb"][i % 5];
  const items = ["Tea", "Coffee", "Cake", "Sandwich", "Juice", "Kurta", "Saree", "Bag", "Toy car", "Puzzle", "Ladoo", "Barfi"].filter(() => r() > 0.35).slice(0, 2 + (i % 4));
  const peak = Math.floor(r() * 12), second = (peak + 4 + Math.floor(r() * 4)) % 12;
  const years = i % 3 === 0 ? [2024, 2025] : [2025];
  const rupees = i % 2 === 0, april = i % 7 === 3, withQty = i % 4 === 1, withOrders = i % 6 === 2;
  const head = ["Date", "Sales", items.length ? "Product" : null, withQty ? "Qty" : null, withOrders ? "Order No" : null].filter(Boolean);
  const rows = [head.join(",")];
  let order = 1000;
  const monthValue = (m, y) => {
    const base = 100 + r() * 30;
    const growth = y === 2025 && years.length > 1 ? 1 + (i % 5) * 0.08 : 1;
    if (kind === "peak") return (m === peak ? base * (2.5 + r() * 2) : base) * growth;
    if (kind === "two-peaks") return (m === peak || m === second ? base * (3 + r()) : base) * growth;
    if (kind === "steady") return (100 + r() * 12) * growth;
    if (kind === "climb") return (base + m * (8 + r() * 10) + (m >= 5 && m <= 9 ? 60 : 0)) * growth;
    return base * growth;
  };
  for (const y of years) for (let mm = 0; mm < 12; mm++) {
    const m = april ? (mm + 3) % 12 : mm, yy = april && mm >= 9 ? y + 1 : y;
    const total = monthValue(m, y) * (rupees ? 1000 : 10);
    const dayCount = kind === "days" ? new Date(Date.UTC(yy, m + 1, 0)).getUTCDate() : 1;
    for (let d = 1; d <= dayCount; d++) {
      const date = `${yy}-${pad(m + 1)}-${pad(kind === "days" ? d : 15)}`;
      const wd = new Date(Date.UTC(yy, m, d)).getUTCDay();
      const spike = kind === "days" && m === peak && d === 10 + (i % 15) ? 6 : 1;
      const dayTotal = kind === "days" ? (total / dayCount) * (wd === (i % 7) ? 1.9 : 1) * spike : total;
      const parts = items.length ? items : [null];
      parts.forEach((item, k) => {
        const rise = k === parts.length - 1 && i % 3 === 1 ? 0.4 + mm * 0.18 : 1;
        const share = (parts.length - k) / ((parts.length * (parts.length + 1)) / 2);
        const value = Math.round(dayTotal * share * rise);
        const cells = [date, rupees ? `₹${value}` : `$${value}`];
        if (item) cells.push(item);
        if (withQty) cells.push(String(Math.max(1, Math.round(value / (rupees ? 400 : 4)))));
        if (withOrders) cells.push(`INV-${order++}`);
        rows.push(cells.join(","));
      });
      // a big wholesale order now and then, for files with order numbers
      if (withOrders && mm === peak % 12) rows.push([date, rupees ? `₹${Math.round(total * 0.6)}` : `$${Math.round(total * 0.6)}`, items[0] ?? null, withQty ? "50" : null, `INV-${order++}`].filter((c) => c !== null).join(","));
    }
  }
  return rows.join("\n");
}

const FILES = Array.from({ length: 30 }, (_, i) => shop(i));
const plans = FILES.map((csv) => { const story = buildStory(csv); return { story, scenes: story.season ? planAd(story, {}) : [] }; });

test("all 30 shop files get the sales-year story", () => {
  assert.deepEqual(plans.map((p, i) => (p.story.season ? null : i)).filter((x) => x !== null), []);
});
test("no two of the 30 files get the same sequence of scenes", () => {
  const seen = new Map();
  plans.forEach((p, i) => { const key = p.scenes.map((s) => s.type).join(">"); seen.set(key, [...(seen.get(key) ?? []), i]); });
  const twins = [...seen].filter(([, list]) => list.length > 1);
  assert.deepEqual(twins, [], twins.map(([k, l]) => `${l.join(",")}: ${k}`).join("\n"));
});
test("at least eight different layouts appear across the 30 files", () => {
  const layouts = new Set(plans.flatMap((p) => p.scenes.map((s) => s.type)));
  assert.ok(layouts.size >= 8, [...layouts].join(", "));
});
test("no line in any of the 30 videos says a figure that is not in its file", () => {
  for (const { story, scenes } of plans) for (const s of scenes) assert.deepEqual(unknownFigures(s.voice, story.season), [], s.voice);
});
