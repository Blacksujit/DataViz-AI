// Builds training briefs with the app's own engine, so the model sees exactly the facts the app computes.
import { writeFileSync } from "node:fs";
import { buildStory, fmt } from "../src/engine/story.js";

let seed = 7;
const rand = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
const pick = (a) => a[Math.floor(rand() * a.length)];
const int = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));

const share = [
  ["coffee chain", "how customers order", ["Mobile app", "Counter", "Drive-thru", "Delivery"]],
  ["fitness studio", "why members join", ["Weight loss", "Strength", "Stress relief", "Friends"]],
  ["phone accessories shop", "phones customers own", ["iPhone", "Samsung", "OnePlus", "Xiaomi"]],
  ["online tutor", "when students study", ["Evenings", "Weekends", "Mornings", "Late night"]],
  ["skincare brand", "biggest skin concern", ["Dryness", "Acne", "Dullness", "Sensitivity"]],
  ["travel agency", "how people book holidays", ["Website", "Agent", "Phone", "Partner apps"]],
];
const rank = [
  ["bakery", "weekly orders", ["Sourdough", "Croissants", "Bagels", "Cakes", "Cookies"]],
  ["SaaS startup", "signups by channel", ["Search", "Referrals", "LinkedIn", "YouTube", "Events"]],
  ["bike store", "units sold", ["Commuter", "Mountain", "Road", "Electric", "Kids"]],
  ["food delivery app", "orders by city", ["Pune", "Mumbai", "Bengaluru", "Delhi", "Hyderabad"]],
  ["bookshop", "copies sold", ["Fiction", "Business", "Children", "Science", "Comics"]],
];
const trend = [
  ["solar installer", "rooftops installed"], ["language app", "daily learners"], ["clothing label", "repeat orders"],
  ["cloud kitchen", "monthly orders"], ["gym", "active members"], ["newsletter", "subscribers"], ["clinic software firm", "clinics onboarded"],
];

function brief() {
  const kind = pick(["share", "rank", "trend"]);
  let business, topic, text;
  if (kind === "share") {
    let labels;
    [business, topic, labels] = pick(share);
    const n = int(2, 4), cuts = Array.from({ length: n }, () => int(10, 60));
    const total = cuts.reduce((a, b) => a + b);
    const values = cuts.map((c) => Math.round((c / total) * 100));
    values[0] += 100 - values.reduce((a, b) => a + b);
    text = "option,share\n" + labels.slice(0, n).map((l, i) => `${l},${values[i]}%`).join("\n");
  } else if (kind === "rank") {
    let labels;
    [business, topic, labels] = pick(rank);
    text = `item,${topic}\n` + labels.slice(0, int(3, 5)).map((l) => `${l},${int(40, 9000)}`).join("\n");
  } else {
    [business, topic] = pick(trend);
    let v = int(200, 20000);
    const dir = rand() < 0.75 ? 1 : -1;
    const points = pick([["Q1", "Q2", "Q3", "Q4"], ["Jan", "Feb", "Mar", "Apr", "May", "Jun"], ["2022", "2023", "2024", "2025"]]);
    text = `period,${topic}\n` + points.map((p) => `${p},${(v = Math.max(20, Math.round(v * (1 + dir * rand() * 0.4))))}`).join("\n");
  }
  const s = buildStory(text);
  return {
    business,
    topic,
    headline: s.title,
    takeaway: s.takeaway,
    facts: s.items.map((d) => `${d.label}: ${fmt(d.value, s.unit)}`).join("; "),
    allowed: [s.title, s.takeaway, ...s.items.flatMap((d) => [d.label, d.value, fmt(d.value)])].join(" "),
  };
}

// One business per data shape is never trained on, so the test measures new businesses, not new numbers.
const HELD_OUT = new Set(["travel agency", "bookshop", "clinic software firm"]);
const seen = new Set();
const rows = [];
while (rows.length < 1800) {
  const b = brief();
  const id = `${b.business}|${b.facts}`;
  if (seen.has(id)) continue;
  seen.add(id);
  rows.push({ ...b, split: HELD_OUT.has(b.business) ? "test" : "train" });
}
writeFileSync(new URL("./data/briefs.jsonl", import.meta.url), rows.map((r) => JSON.stringify(r)).join("\n") + "\n");
console.log(rows.length, "briefs");
