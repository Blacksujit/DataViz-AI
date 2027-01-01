// One known set of orders, written the messy ways real exports are. A file passes when the story has the true
// year, peak month and total, or when the right answer is to refuse and it refuses.
// bench/ledger.jsonl is the learning ledger: a new failure is added as open, and an open one that passes is closed. All files are made up: no user data.
import { readFileSync, writeFileSync } from "node:fs";
import { buildStory } from "../src/engine/story.js";

const SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const ITEMS = ["Bike", "Truck", "Car", "Plane"];
const two = (n) => String(n).padStart(2, "0");
const orders = [];
for (const year of [2024, 2025]) for (let month = 0; month < 12; month++) for (let i = 0; i < 4; i++)
  orders.push({ year, month, day: [3, 9, 17, 26][i], item: ITEMS[i], value: (month === 9 ? 900 : 200) + i * 25 + month + (year - 2024) * 10 });
const truth = (list) => {
  const months = Array(12).fill(0);
  for (const o of list) if (o.year === 2025) months[o.month] += o.value;
  return { year: 2025, peak: months.indexOf(Math.max(...months)), value: Math.max(...months) };
};

const iso = (o) => `${o.year}-${two(o.month + 1)}-${two(o.day)}`;
const table = (header, row, list = orders, sep = ",") => [header, ...list.map(row)].map((r) => (Array.isArray(r) ? r.join(sep) : r)).join("\n");
const plain = (date) => table(["Order Date", "Product", "Sales"], (o) => [date(o), o.item, o.value]);
const early = orders.map((o, i) => ({ ...o, day: [1, 4, 8, 11][i % 4] }));

const cases = {
  "iso dates": plain(iso),
  "US month/day/year": plain((o) => `${o.month + 1}/${o.day}/${o.year}`),
  "Indian day/month/year": plain((o) => `${two(o.day)}/${two(o.month + 1)}/${o.year}`),
  "day/month, no day above 12": [table(["Order Date", "Product", "Sales"], (o) => [`${two(o.day)}/${two(o.month + 1)}/${o.year}`, o.item, o.value], early), "error"],
  "12 Jan 2025": plain((o) => `${o.day} ${SHORT[o.month]} ${o.year}`),
  "12-Jan-25": plain((o) => `${o.day}-${SHORT[o.month]}-${String(o.year).slice(2)}`),
  "date with time": plain((o) => `${iso(o)} 08:26:00`),
  "Excel serial dates": plain((o) => Math.round(Date.UTC(o.year, o.month, o.day) / 864e5) + 25569),
  "rupees with Indian commas": table(["Order Date", "Product", "Amount"], (o) => [iso(o), o.item, `"₹${o.value.toLocaleString("en-IN")}"`]),
  "semicolons, comma decimals": table(["Order Date", "Product", "Sales"], (o) => [iso(o), o.item, `${o.value},00`], orders, ";"),
  "tab separated": table(["Order Date", "Product", "Sales"], (o) => [iso(o), o.item, o.value], orders, "\t"),
  "byte order mark": "\ufeff" + plain(iso),
  "title lines above the header": "Acme Toys\nSales report\n\n" + plain(iso),
  "total row at the end": plain(iso) + `\nTotal,,${orders.reduce((s, o) => s + o.value, 0)}`,
  "header repeated mid file": plain(iso).split("\n").flatMap((l, i) => (i === 50 ? ["Order Date,Product,Sales", l] : [l])).join("\n"),
  "quantity and unit price only": table(["InvoiceDate", "Description", "Quantity", "UnitPrice"], (o) => [iso(o), o.item, o.value / 25, 25]),
  "Bill Date and Bill Amt": table(["Bill Date", "Item", "Bill Amt"], (o) => [iso(o), o.item, o.value]),
  "subtotal, tax and total": table(["Order Date", "Product", "Subtotal", "Tax", "Total"], (o) => [iso(o), o.item, o.value - 18, 18, o.value]),
  "cancelled orders in a status column": table(["Order Date", "Product", "Sales", "Status"], (o) => [iso(o), o.item, o.value, "Completed"])
    + "\n" + [0, 1, 2].map(() => "2025-03-05,Car,5000,Cancelled").join("\n"),
  "two currencies": [table(["Order Date", "Product", "Sales"], (o) => [iso(o), o.item, (o.item === "Car" ? "€" : "$") + o.value]), "error"],
  "only ten months": [table(["Order Date", "Product", "Sales"], (o) => [iso(o), o.item, o.value], orders.filter((o) => o.year === 2025 && o.month < 10)), "refuse"],
  "monthly summary, Jan-2025": table(["Month", "Sales"], (o) => [`${SHORT[o.month]}-${o.year}`, o.value], orders.filter((o) => o.item === "Bike")),
};
cases["monthly summary, Jan-2025"] = [cases["monthly summary, Jan-2025"], truth(orders.filter((o) => o.item === "Bike"))];

// statistical exports: periods such as 2025.06, the scale in its own column, one series or many
const periods = (ref, scale) => [2024, 2025].flatMap((y) => ["03", "06", "09", "12"].map((m, q) => `${ref},${y}.${m},${100 + q * 10 + (y - 2024)},${scale}`));
const stats = (lines) => ["Series_reference,Period,Data_value,Magnitude", ...lines].join("\n");
cases["periods, figures in millions"] = [stats(periods("A", 6)), (story) => story?.items.at(-1).value === 131e6 && story.items[0].label === "Dec 2024"];
cases["several series mixed"] = [stats([...periods("A", 0), ...periods("B", 0)]), (story, error) => /several series/.test(error ?? "")];

const results = Object.entries(cases).map(([name, spec]) => {
  const [text, want] = Array.isArray(spec) ? spec : [spec, truth(orders)];
  let story, error;
  try { story = buildStory(text); } catch (e) { error = e.message; }
  const season = story?.season;
  let outcome;
  if (typeof want === "function") outcome = want(story, error) ? "pass" : "wrong";
  else if (want === "error") outcome = error && /day\/month|currency/.test(error) ? "pass" : "wrong";
  else if (want === "refuse") outcome = season ? "wrong" : "pass";
  else if (!season) outcome = "no story";
  else outcome = season.year === want.year && season.peak === want.peak && Math.abs(season.value - want.value) < 0.01 ? "pass" : "wrong";
  return { name, outcome, want, got: season ? { year: season.year, peak: season.peak, value: season.value } : error ?? "plain chart" };
});

const count = (o) => results.filter((r) => r.outcome === o).length;
for (const r of results) if (r.outcome !== "pass") console.log(r.outcome.padEnd(9), r.name, JSON.stringify(r.got));
console.log(`${count("pass")}/${results.length} pass, ${count("wrong")} wrong figures, ${count("no story")} no story`);
const path = new URL("ledger.jsonl", import.meta.url);
const read = () => { try { return readFileSync(path, "utf8"); } catch (e) { if (e.code === "ENOENT") return ""; throw e; } };
const ledger = read().trim().split("\n").filter(Boolean).map((l) => JSON.parse(l));
const today = new Date().toISOString().slice(0, 10);
for (const r of results) {
  const known = ledger.find((e) => e.track === "csv" && e.case === r.name);
  if (r.outcome === "pass") { if (known) known.status = "fixed"; }
  else if (known) known.status = "open";
  else ledger.push({ track: "csv", case: r.name, mistake: `${r.outcome}: ${JSON.stringify(r.got)}`, fix: "", found: today, status: "open" });
}
writeFileSync(path, ledger.map((e) => JSON.stringify(e) + "\n").join(""));
if (count("pass") < results.length) process.exitCode = 1;
