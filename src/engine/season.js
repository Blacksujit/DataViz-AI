// The sales-year story: facts and script computed from a dated sales export. No model writes a figure.
import { fmt } from "./story.js";

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
// Month i of the story's twelve. The twelve can start in April (an Indian financial year) or any month.
export const mn = (f, i) => MONTHS[((((f.start ?? 0) + i) % 12) + 12) % 12];
// The calendar year that month i of the twelve falls in.
export const yearAt = (f, i) => (f.years ? f.years[((i % 12) + 12) % 12] : f.year);

const DATE_HEADER = /date|day|time|month/i;
const AMOUNT = [/sales|revenue|amount|\bamt\b|turnover|total|net|gross/i, /value|paid|income/i];
const NOT_AMOUNT = /price|msrp|number|code|\bid\b|_id|line|rank|year|qtr|quarter|zip|postal|phone|date|month|tax|discount/i;
export const CATEGORY = [/product.?line|category|segment|department/i, /^product|item|brand|channel|type/i, /region|territory|country|state|city/i];

export const number = (s) => {
  const t = String(s ?? "").replace(/^\s*(?:rs\.?|inr)\s*/i, "").replace(/[,$₹€£\s]/g, "").replace(/^\((.+)\)$/, "-$1");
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

// Twelve consecutive complete months, newest first choice: a calendar year or an April-to-March year if there is one.
function window12(totals) {
  const keys = [...totals.keys()].sort((a, b) => a - b);
  const runs = keys.filter((k) => Array.from({ length: 12 }, (_, i) => totals.has(k + i)).every(Boolean));
  if (!runs.length) return null;
  const aligned = runs.filter((k) => k % 12 === 0 || k % 12 === 3);
  return (aligned.length && aligned.at(-1) >= runs.at(-1) - 2 ? aligned : runs).at(-1);
}

const median = (list) => { const s = [...list].sort((a, b) => a - b); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };

export function seasonFacts(rawHeader, rawBody) {
  // 12 monthly totals from an Excel summary are enough
  if (rawBody.length < 12) return null;
  const read = readDated(rawHeader, rawBody);
  if (!read) return null;
  const { header, body, dateCol, dayFirst, amountCol, unit } = read;

  const totals = new Map(); // year * 12 + month -> total
  const days = new Map(); // "y-m-d" -> total, only when the file has days
  let rows = 0;
  for (const r of body) {
    const when = monthOf(r[dateCol], dayFirst), value = number(r[amountCol]);
    if (!when || value === null) continue;
    const key = when[0] * 12 + when[1];
    totals.set(key, (totals.get(key) ?? 0) + value);
    const d = dayOf(r[dateCol], dayFirst);
    if (d) days.set(`${key}-${d}`, (days.get(`${key}-${d}`) ?? 0) + value);
    rows++;
  }
  const k = window12(totals);
  if (k === null) return null;
  const start = k % 12, years = Array.from({ length: 12 }, (_, i) => Math.floor((k + i) / 12));
  const year = years[11];
  const period = start === 0 ? String(year) : `${MONTHS[start]} ${years[0]} to ${MONTHS[(start + 11) % 12]} ${years[11]}`;
  const months = Array.from({ length: 12 }, (_, i) => cents(totals.get(k + i)));
  const value = Math.max(...months);
  const peak = months.indexOf(value);
  const others = (sum(months) - value) / 11;
  const before = Array.from({ length: 12 }, (_, i) => totals.get(k - 12 + i)).every((v) => v !== undefined)
    ? Array.from({ length: 12 }, (_, i) => cents(totals.get(k - 12 + i))) : null;

  // What shape the year has: one big month, two seasons, or steady.
  let shape = null, second = null;
  const order = months.map((v, i) => i).sort((a, b) => months[b] - months[a]);
  const restTwo = (sum(months) - months[order[0]] - months[order[1]]) / 10;
  const mean = sum(months) / 12;
  if (others > 0 && value >= 1.3 * others) {
    const [a, b] = order;
    const apart = Math.min(Math.abs(a - b), 12 - Math.abs(a - b)) >= 2;
    shape = restTwo > 0 && months[b] >= 1.3 * restTwo && months[b] >= 0.7 * value && apart ? "two-peaks" : "peak";
    if (shape === "two-peaks") second = b;
  } else if (mean > 0 && Math.min(...months) > 0 && (value - Math.min(...months)) / mean <= 0.3) shape = "steady";

  let category = null;
  for (const pattern of CATEGORY) {
    const col = header.findIndex((h, i) => i !== dateCol && i !== amountCol && pattern.test(h) && !/code|\bid\b/i.test(h));
    if (col < 0) continue;
    const totalsBy = new Map();
    for (const r of body) {
      const v = number(r[amountCol]);
      if (v !== null && r[col] && monthOf(r[dateCol], dayFirst)) totalsBy.set(r[col], (totalsBy.get(r[col]) ?? 0) + v);
    }
    const all = sum([...totalsBy.values()]);
    if (totalsBy.size < 2 || totalsBy.size > 40 || !(all > 0)) continue;
    const items = [...totalsBy].map(([label, v]) => ({ label, value: cents(v) })).sort((a, b) => b.value - a.value);
    category = { items, name: header[col], top: items[0].label, share: Math.round((items[0].value / all) * 100) };
    break;
  }

  // Facts from single days, when the file has them: needs at least eight weeks of days inside the twelve months.
  let bestDay = null, weekday = null;
  const inWindow = [...days].filter(([key]) => { const m = +key.split("-")[0]; return m >= k && m < k + 12; });
  if (inWindow.length >= 56) {
    const values = inWindow.map(([, v]) => v), typical = median(values);
    const [key, top] = inWindow.reduce((a, b) => (b[1] > a[1] ? b : a));
    const [m, d] = key.split("-").map(Number);
    if (typical > 0 && top >= 2 * typical) {
      const length = new Date(Date.UTC(Math.floor(m / 12), (m % 12) + 1, 0)).getUTCDate();
      const first = new Date(Date.UTC(Math.floor(m / 12), m % 12, 1)).getUTCDay();
      const daysOfMonth = Array.from({ length }, (_, i) => cents(days.get(`${m}-${i + 1}`) ?? 0));
      bestDay = { month: m - k, day: d, value: cents(top), multiple: Math.floor((top / typical) * 10) / 10, days: daysOfMonth, first };
    }
    const byWeekday = Array(7).fill(0);
    for (const [kk, v] of inWindow) { const [mm, dd] = kk.split("-").map(Number); byWeekday[new Date(Date.UTC(Math.floor(mm / 12), mm % 12, dd)).getUTCDay()] += v; }
    const all = sum(byWeekday), best = byWeekday.indexOf(Math.max(...byWeekday));
    const share = Math.round((byWeekday[best] / all) * 100);
    if (all > 0 && share >= 20) weekday = { day: best, share, shares: byWeekday.map((v) => Math.round((v / all) * 100)) };
  }
  // no big month and not steady, but the days tell a story: lead with them
  if (!shape && (bestDay || weekday)) shape = "days";
  if (!shape) return null;
  const change = before && sum(before) > 0 ? Math.round(((sum(months) - sum(before)) / sum(before)) * 100) : null;

  return {
    year, start, years, period, months, before, peak, value, unit, rows, category, shape,
    // one decimal, rounded down, so "3.3 times" is never an overstatement
    multiple: Math.floor((value / others) * 10) / 10,
    repeats: Boolean(before) && before.indexOf(Math.max(...before)) === peak,
    second: second === null ? null : { index: second, value: months[second] },
    low: Math.min(...months), high: value,
    bestDay, weekday, change: change !== null && Math.abs(change) >= 5 ? change : null,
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

// A small stable number from the figures, so the same file always gets the same video and two files rarely match.
const seed = (f) => f.months.reduce((h, v) => (h * 31 + Math.round(v)) >>> 0, 7 + f.start);

const ON_DAY = (f) => f.bestDay && `${f.bestDay.day} ${mn(f, f.bestDay.month)}`;

// The scenes of a sales-year video, chosen from the facts the file supports. Order: opener, main fact, up to two
// more facts of different kinds, then what to do next.
export function seasonBeats(f) {
  const main = f.shape === "two-peaks" ? "fact-two-peaks" : f.shape === "steady" ? "fact-steady"
    : f.shape === "days" ? (f.bestDay ? "fact-best-day" : "fact-weekday") : "season-peak";
  const extra = [
    f.category && ["season-share", 0.6],
    f.change !== null && f.change !== undefined && ["fact-yoy", Math.min(1, Math.abs(f.change) / 40)],
    f.bestDay && ["fact-best-day", Math.min(1, f.bestDay.multiple / 6)],
    f.weekday && ["fact-weekday", Math.min(1, (f.weekday.share - 14) / 20)],
  ].filter((e) => e && e[0] !== main);
  // strongest first; a seeded nudge breaks near ties differently for different files
  const s = seed(f);
  extra.sort((a, b) => (b[1] + ((s >> a[0].length) % 7) / 50) - (a[1] + ((s >> b[0].length) % 7) / 50));
  const hook = f.shape === "peak" ? "season-hook" : "fact-hook";
  const action = f.shape === "steady" || f.shape === "days" ? "fact-action" : "season-action";
  return [hook, main, ...extra.slice(0, 2).map(([type]) => type), action];
}

const HOOKS = {
  peak: ["Most of the year, sales tick along. Then one month changes everything.", "Your sales file has a story. It is about one month.", "Every shop has a month that pays for the year. Here is yours."],
  "two-peaks": ["Your year has two seasons. Here they are.", "Not one big month, but two."],
  steady: ["Some shops live on one big month. Yours does not.", "No wild swings here. Just a steady year."],
  days: ["Your year, one day at a time.", "Some days matter more than others. Here are yours."],
};

export function seasonScript(f, lines = {}) {
  const peak = mn(f, f.peak), ready = mn(f, f.peak - 1);
  const figure = shortFigure(f.value, f.unit);
  const hooks = HOOKS[f.shape ?? "peak"];
  const text = {
    "season-hook": hooks[seed(f) % hooks.length],
    "fact-hook": hooks[seed(f) % hooks.length],
    "season-peak": `In ${yearAt(f, f.peak)}, ${peak} brought in ${figure}. That is ${times(f.multiple)} an average other month.`
      + (f.repeats ? ` And it peaked in ${peak} the year before, too.` : ""),
    "fact-two-peaks": f.second && `${mn(f, f.peak)} and ${mn(f, f.second.index)} carried your year, with ${figure} and ${shortFigure(f.second.value, f.unit)}.`,
    "fact-steady": `Steady all year: every month brought in between ${shortFigure(f.low, f.unit)} and ${shortFigure(f.high, f.unit)}.`,
    "season-share": f.category && `Leading the way: ${f.category.top}, with ${f.category.share} percent of all sales.`,
    "fact-yoy": f.change !== null && f.change !== undefined && `Sales were ${f.change > 0 ? "up" : "down"} ${Math.abs(f.change)} percent on the twelve months before.`,
    "fact-best-day": f.bestDay && `Your best day was ${ON_DAY(f)}: ${shortFigure(f.bestDay.value, f.unit)}, ${f.bestDay.multiple} times a normal day.`,
    "fact-weekday": f.weekday && `${WEEKDAYS[f.weekday.day]}s bring in ${f.weekday.share} percent of your sales.`,
    "season-action": `So be ready by ${ready}. See your own peak month.`,
    "fact-action": f.shape === "days" ? "Plan for your busiest days. See what your own file says." : "Keep the steady months coming. See what your own file says.",
  };
  return Object.fromEntries(seasonBeats(f).map((type) => [type, lines[type]?.trim() || text[type]]));
}

const SECONDS = { "season-hook": 5, "fact-hook": 4.5, "season-peak": 9, "fact-two-peaks": 8, "fact-steady": 7, "season-share": 5.5, "fact-yoy": 6, "fact-best-day": 6.5, "fact-weekday": 6, "season-action": 5.5, "fact-action": 5 };

export const planSeason = (f, lines) => Object.entries(seasonScript(f, lines)).map(([type, voice]) => ({ type, voice, text: voice, seconds: SECONDS[type] }));

// Figures in a typed line that the data does not contain.
export function unknownFigures(line, f) {
  const norm = (n) => n.replace(/,/g, "");
  const found = (s) => (String(s).match(/\d+(?:[.,]\d+)*/g) ?? []).map(norm);
  const known = new Set(found([
    f.year, f.year - 1, ...(f.years ?? []), f.period, shortFigure(f.value, f.unit), fmt(f.value), fmt(f.value, f.unit), f.multiple, f.category?.share,
    ...f.months.flatMap((v) => [fmt(v), shortFigure(v, f.unit)]), f.category?.top,
    f.second && shortFigure(f.second.value, f.unit), shortFigure(f.low, f.unit), shortFigure(f.high, f.unit),
    f.change !== null && f.change !== undefined && Math.abs(f.change),
    f.bestDay && [f.bestDay.day, shortFigure(f.bestDay.value, f.unit), fmt(f.bestDay.value), f.bestDay.multiple].join(" "),
    f.weekday && f.weekday.share, f.weekday && f.weekday.shares.join(" "),
  ].filter((x) => x !== null && x !== undefined && x !== false).join(" ")));
  return found(line).filter((n) => !known.has(n));
}

// One clip per sentence leaves a breath between ideas. A dot inside a number is not an end.
export const spoken = (line) => line.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);

// The voice model reads "1.09M" badly, so it is given words.
export const speakable = (s) => s
  .replace(/([$₹€£])(\d[\d,.]*)\s?([KMB])?\b/g, (_, c, n, k) => `${n}${k ?? ""} ${{ $: "dollars", "₹": "rupees", "€": "euros", "£": "pounds" }[c]}`)
  .replace(/(\d)\s?K\b/g, "$1 thousand").replace(/(\d)\s?M\b/g, "$1 million").replace(/(\d)\s?B\b/g, "$1 billion")
  .replace(/%/g, " percent");
