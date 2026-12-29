// The fixed test set for the scene coder: 100 sales years, none from a business type used in training. Seeded, so it never changes.
import { writeFileSync } from "node:fs";

const SHOPS = { "umbrella maker": ["Folding umbrellas", "Raincoats", "Ponchos"], florist: ["Roses", "Bouquets", "Garlands"], cafe: ["Cold coffee", "Sandwiches", "Tea"] };
let seed = 13;
const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const pick = (list) => list[Math.floor(rand() * list.length)];

const briefs = Array.from({ length: 100 }, (_, id) => {
  const business = pick(Object.keys(SHOPS));
  const base = pick([900, 4000, 25000, 160000, 700000]), peak = Math.floor(rand() * 12);
  const months = Array.from({ length: 12 }, () => Math.round(base * (0.7 + rand() * 0.5)));
  months[peak] = Math.round(base * (1.8 + rand() * 2.7));
  const others = (months.reduce((a, b) => a + b, 0) - months[peak]) / 11;
  const repeats = rand() < 0.6;
  // last year: either peaks in the same month or clearly does not
  const before = months.map((v) => Math.round(v * (0.75 + rand() * 0.2)));
  if (!repeats) before[(peak + 1 + Math.floor(rand() * 11)) % 12] = months[peak] * 2;
  return { id, business, facts: { year: 2023 + Math.floor(rand() * 4), months, before, peak, value: months[peak], unit: pick(["", "$", "₹"]),
    multiple: Math.floor((months[peak] / others) * 10) / 10, repeats,
    category: { name: "PRODUCTLINE", top: pick(SHOPS[business]), share: 22 + Math.floor(rand() * 43), items: [] } } };
});
writeFileSync(new URL("briefs.json", import.meta.url), JSON.stringify(briefs));
