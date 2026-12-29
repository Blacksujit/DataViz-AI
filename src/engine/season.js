// The sales-year story: facts and script computed from a dated sales export. No model writes a figure.
import { fmt } from "./story.js";

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const DATE_HEADER = /date|day|time|month/i;
const AMOUNT = [/sales|revenue|amount|\bamt\b|turnover|total|net|gross/i, /value|paid|income/i];
const NOT_AMOUNT = /price|msrp|number|code|\bid\b|_id|line|rank|year|qtr|quarter|zip|postal|phone|date|month|tax|discount/i;
export const CATEGORY = [/product.?line|category|segment|department/i, /^product|item|brand|channel|type/i, /region|territory|country|state|city/i];

export const number = (s) => {
  const t = String(s ?? "").replace(/[,$₹€£\s]/g, "").replace(/^\((.+)\)$/, "-$1");
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null;
};

// Returns [year, monthIndex] or null. dayFirst is decided once for the whole column.
export function monthOf(cell, dayFirst) {
  const s = String(cell ?? "").trim();
  // Excel stores a date as days since 1899-12-30; this range is 2000 to 2099
  if (/^\d{5}$/.test(s) && +s >= 36526 && +s <= 73050) {
    const d = new Date((+s - 25569) * 864e5);
    return [d.getUTCFullYear(), d.getUTCMonth()];
  }
  let m = s.match(/^(\d{4})[-/](\d{1,2})(?:[-/]\d{1,2})?(?:$|[T\s])/);
  if (m) return valid(+m[1], +m[2]);
  m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d{2})(?:$|\s)/);
  if (m) return valid(m[3].length === 2 ? 2000 + +m[3] : +m[3], +m[dayFirst ? 2 : 1]);
  m = s.match(/^(?:(\d{1,2})[-\s])?([a-z]{3,9})\.?[-\s,]+(?:(\d{1,2}),?\s+)?(\d{4}|(?<=-)\d{2}(?!\d))/i);
  if (m) {
    const month = MONTHS.findIndex((name) => name.toLowerCase().startsWith(m[2].toLowerCase()));
    return month < 0 ? null : [m[4].length === 2 ? 2000 + +m[4] : +m[4], month];
  }
  return null;
}
// The day of the month, or null when the cell names only a month.
export function dayOf(cell, dayFirst) {
  const s = String(cell ?? "").trim();
  if (/^\d{5}$/.test(s)) return new Date((+s - 25569) * 864e5).getUTCDate();
  let m = s.match(/^\d{4}[-/]\d{1,2}[-/](\d{1,2})/);
  if (m) return +m[1];
  m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.]\d{2,4}/);
  if (m) return +m[dayFirst ? 1 : 2];
  m = s.match(/^(\d{1,2})[-\s][a-z]{3}/i) ?? s.match(/^[a-z]{3,9}\.?[-\s](\d{1,2})(?!\d)/i);
  return m ? +m[1] : null;
}
const valid = (year, month) => (month >= 1 && month <= 12 ? [year, month - 1] : null);

// 03/04/2025 can be read two ways. A day above 12 settles it, as does a column where one part never changes
// (month starts). Otherwise the user is asked, because guessing would move sales into the wrong month.
function dayFirstOf(cells) {
  const parts = cells.map((c) => String(c ?? "").trim().match(/^(\d{1,2})([-/.])(\d{1,2})[-/.]\d{2,4}/)).filter(Boolean);
  if (!parts.length) return false;
  if (parts.some((m) => +m[1] > 12)) return true;
  if (parts.some((m) => +m[3] > 12) || parts.every((m) => +m[1] === +m[3])) return false;
  if (new Set(parts.map((m) => +m[1])).size === 1) return true;
  if (new Set(parts.map((m) => +m[3])).size === 1) return false;
  if (parts.every((m) => m[2] === ".")) return true;
  throw new Error("These dates could be day/month or month/day. Write them as 2025-03-31.");
}

const sum = (list) => list.reduce((a, b) => a + b, 0);
const cents = (v) => Math.round(v * 100) / 100;

// Needs one full calendar year and a month that clearly stands out; otherwise null and the ordinary ad is used.
// The date and money columns of a sales export, or null. Shared with the trend stories.
export function readDated(header, body) {
  if (body.length < 6) return null;
  // orders that never happened are not sales
  const status = header.findIndex((h) => /status/i.test(h));
  if (status >= 0) body = body.filter((r) => !/cancel|void|declined|failed/i.test(r[status] ?? ""));
  const dateCol = header.findIndex((h, i) => {
    if (!DATE_HEADER.test(h)) return false;
    const dayFirst = body.some((r) => +(String(r[i] ?? "").match(/^(\d{1,2})[-/.]\d{1,2}[-/.]/)?.[1] ?? 0) > 12);
    return body.filter((r) => monthOf(r[i], dayFirst)).length >= body.length * 0.9;
  });
  if (dateCol < 0) return null;
  const dayFirst = dayFirstOf(body.map((r) => r[dateCol]));
  const numbers = (i) => body.filter((r) => number(r[i]) !== null).length >= body.length * 0.9;
  let amountCol = -1;
  for (const pattern of AMOUNT) {
    const found = header.map((_, i) => i).filter((i) => pattern.test(header[i]) && !NOT_AMOUNT.test(header[i]) && numbers(i));
    // a total includes what a subtotal leaves out
    amountCol = found.find((i) => !/sub.?total/i.test(header[i])) ?? found[0] ?? -1;
    if (amountCol >= 0) break;
  }
  if (amountCol < 0) {
    // order lines often carry only how many and at what price
    const quantity = header.findIndex((h, i) => /quantity|\bqty\b|units/i.test(h) && numbers(i));
    const price = header.findIndex((h, i) => /unit.?price|price.?each|^price$|\brate\b/i.test(h) && numbers(i));
    if (quantity >= 0 && price >= 0) {
      amountCol = header.length;
      header = [...header, "Sales"];
      body = body.map((r) => {
        const a = number(r[quantity]), b = number(r[price]);
        const row = header.slice(0, -1).map((_, i) => r[i] ?? "");
        return [...row, a === null || b === null ? "" : `${String(r[price]).match(/[$₹€£]/)?.[0] ?? ""}${cents(a * b)}`];
      });
    }
  }
  if (amountCol < 0) return null;
  const currencies = new Set(body.flatMap((r) => String(r[amountCol] ?? "").match(/[$₹€£]/g) ?? []));
  if (currencies.size > 1) throw new Error(`The amounts mix ${[...currencies].join(" and ")}. Use one currency.`);
  const unit = body.map((r) => r[amountCol]).join(" ").match(/[$₹€£]/)?.[0] ?? "";
  return { header, body, dateCol, dayFirst, amountCol, unit };
}

export function seasonFacts(rawHeader, rawBody) {
  if (rawBody.length < 24) return null;
  const read = readDated(rawHeader, rawBody);
  if (!read) return null;
  const { header, body, dateCol, dayFirst, amountCol, unit } = read;

  const years = new Map(); // year -> 12 monthly totals, null where the month has no rows
  let rows = 0;
  for (const r of body) {
    const when = monthOf(r[dateCol], dayFirst), value = number(r[amountCol]);
    if (!when || value === null) continue;
    const [year, month] = when;
    if (!years.has(year)) years.set(year, Array(12).fill(null));
    years.get(year)[month] = (years.get(year)[month] ?? 0) + value;
    rows++;
  }
  const full = [...years.keys()].filter((y) => years.get(y).every((v) => v !== null)).sort((a, b) => a - b);
  if (!full.length) return null;
  const year = full.at(-1);
  const months = years.get(year).map(cents);
  const value = Math.max(...months);
  const peak = months.indexOf(value);
  const others = (sum(months) - value) / 11;
  if (!(others > 0) || value < 1.3 * others) return null;
  const before = full.includes(year - 1) ? years.get(year - 1).map(cents) : null;

  let category = null;
  for (const pattern of CATEGORY) {
    const col = header.findIndex((h, i) => i !== dateCol && i !== amountCol && pattern.test(h) && !/code|\bid\b/i.test(h));
    if (col < 0) continue;
    const totals = new Map();
    for (const r of body) {
      const v = number(r[amountCol]);
      if (v !== null && r[col] && monthOf(r[dateCol], dayFirst)) totals.set(r[col], (totals.get(r[col]) ?? 0) + v);
    }
    const all = sum([...totals.values()]);
    if (totals.size < 2 || totals.size > 40 || !(all > 0)) continue;
    const items = [...totals].map(([label, v]) => ({ label, value: cents(v) })).sort((a, b) => b.value - a.value);
    category = { items, name: header[col], top: items[0].label, share: Math.round((items[0].value / all) * 100) };
    break;
  }
  return {
    year, months, before, peak, value, unit, rows, category,
    // one decimal, rounded down, so "3.3 times" is never an overstatement
    multiple: Math.floor((value / others) * 10) / 10,
    repeats: Boolean(before) && before.indexOf(Math.max(...before)) === peak,
    name: header[amountCol],
  };
}

export const shortFigure = (v, unit) => {
  const [size, suffix] = Math.abs(v) >= 1e9 ? [1e9, "B"] : Math.abs(v) >= 1e6 ? [1e6, "M"] : Math.abs(v) >= 1e4 ? [1e3, "K"] : [1, ""];
  if (unit === "₹" || size === 1) return fmt(v, unit);
  const n = (v / size).toFixed(size === 1e3 ? 0 : 2);
  return unit && unit !== "%" ? `${unit}${n}${suffix}` : `${n}${suffix}`;
};

const times = (n) => (n >= 3 ? "more than three times" : n >= 2 ? "more than double" : "well above");

export function seasonScript(f, lines = {}) {
  const peak = MONTHS[f.peak], ready = MONTHS[(f.peak + 11) % 12];
  const figure = shortFigure(f.value, f.unit);
  const own = {
    "season-hook": "Most of the year, sales tick along. Then one month changes everything.",
    "season-peak": `In ${f.year}, ${peak} brought in ${figure}. That is ${times(f.multiple)} an average other month.`
      + (f.repeats ? ` And it peaked in ${peak} the year before, too.` : ""),
    "season-share": f.category && `Leading the way: ${f.category.top}, with ${f.category.share} percent of all sales.`,
    "season-action": `So be ready by ${ready}. See your own peak month.`,
  };
  if (!f.category) delete own["season-share"];
  return Object.fromEntries(Object.entries(own).map(([type, text]) => [type, lines[type]?.trim() || text]));
}

const SECONDS = { "season-hook": 5, "season-peak": 9, "season-share": 5.5, "season-action": 5.5 };

export const planSeason = (f, lines) => Object.entries(seasonScript(f, lines)).map(([type, voice]) => ({ type, voice, text: voice, seconds: SECONDS[type] }));

// Figures in a typed line that the data does not contain.
export function unknownFigures(line, f) {
  const norm = (n) => n.replace(/,/g, "");
  const found = (s) => (String(s).match(/\d+(?:[.,]\d+)*/g) ?? []).map(norm);
  const known = new Set(found([
    f.year, f.year - 1, shortFigure(f.value, f.unit), fmt(f.value), fmt(f.value, f.unit), f.multiple, f.category?.share,
    ...f.months.flatMap((v) => [fmt(v), shortFigure(v, f.unit)]), f.category?.top,
  ].join(" ")));
  return found(line).filter((n) => !known.has(n));
}

// One clip per sentence leaves a breath between ideas. A dot inside a number is not an end.
export const spoken = (line) => line.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);

// The voice model reads "1.09M" badly, so it is given words.
export const speakable = (s) => s
  .replace(/([$₹€£])(\d[\d,.]*)\s?([KMB])?\b/g, (_, c, n, k) => `${n}${k ?? ""} ${{ $: "dollars", "₹": "rupees", "€": "euros", "£": "pounds" }[c]}`)
  .replace(/(\d)\s?K\b/g, "$1 thousand").replace(/(\d)\s?M\b/g, "$1 million").replace(/(\d)\s?B\b/g, "$1 billion")
  .replace(/%/g, " percent");
