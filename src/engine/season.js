// The sales-year story: facts and script computed from a dated sales export. No model writes a figure.
import { fmt } from "./story.js";
import { hindiText } from "./hindi.js";

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
// Month i of the story's twelve. The twelve can start in April (an Indian financial year) or any month.
export const mn = (f, i) => MONTHS[((((f.start ?? 0) + i) % 12) + 12) % 12];
// The calendar year that month i of the twelve falls in.
export const yearAt = (f, i) => (f.years ? f.years[((i % 12) + 12) % 12] : f.year);

const DATE_HEADER = /date|day|time|month/i;
const AMOUNT = [/sales|revenue|amount|\bamt\b|turnover|total|net|gross/i, /value|paid|income/i];
const NOT_AMOUNT = /price|msrp|number|code|\bid\b|_id|line|rank|year|qtr|quarter|zip|postal|phone|date|month|tax|discount/i;
export const CATEGORY = [/product.?line|category|segment|department/i, /(?:^product)|item|brand|channel|type/i, /region|territory|country|state|city/i];

// currency written as letters before or after the amount: "Rs. 1,200", "AED 450", "450 GBP"
const CODE = /^\s*(?:rs\.?|inr|aed|usd|eur|gbp)\s*|\s*(?:inr|aed|usd|eur|gbp)\s*$/gi;
const CODES = { rs: "₹", "rs.": "₹", inr: "₹", aed: "AED", usd: "$", eur: "€", gbp: "£" };
// the currency a column of amounts is in, from its symbols or its letters, or from its header ("Sales (AED)")
export function currencyOf(cells, header = "") {
  const symbol = cells.match(/[$₹€£₨]/)?.[0];
  if (symbol) return symbol === "₨" ? "₹" : symbol;
  const code = cells.match(/(?:^|\s)(rs\.?|inr|aed|usd|eur|gbp)\s*-?\d|\d\s*(inr|aed|usd|eur|gbp)\b/i);
  if (code) return CODES[(code[1] ?? code[2]).toLowerCase()];
  const named = String(header).match(/[$₹€£₨]|\b(rs\.?|inr|aed|usd|eur|gbp)\b/i);
  return named ? (named[1] ? CODES[named[1].toLowerCase()] : named[0] === "₨" ? "₹" : named[0]) : "";
}

export const number = (s) => {
  const t = String(s ?? "").replace(CODE, "").replace(/[,$₹€£₨\s]/g, "").replace(/^\((.+)\)$/, "-$1");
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
        return [...row, a === null || b === null ? "" : `${currencyOf(String(r[price]), header[price])}${cents(a * b)}`.replace(/^AED/, "AED ")];
      });
    }
  }
  if (amountCol < 0) return null;
  const currencies = new Set(body.map((r) => String(r[amountCol] ?? "")).filter((c) => /[$₹€£₨]|[a-z]{2}/i.test(c)).map((c) => currencyOf(c)).filter(Boolean));
  if (currencies.size > 1) throw new Error(`The amounts mix ${[...currencies].join(" and ")}. Use one currency.`);
  const cells = body.map((r) => r[amountCol]).join(" ");
  // Rs., ₨ and INR are rupees too
  const unit = currencyOf(cells, header[amountCol]);
  // how many were sold, when the file says so alongside the money
  const quantityCol = header.findIndex((h, i) => i !== amountCol && /quantity|\bqty\b|units|pieces|pcs/i.test(h) && numbers(i));
  // an order or invoice number, when each order can span several rows
  const orderCol = header.findIndex((h, i) => i !== amountCol && i !== dateCol && /(order|invoice|bill|receipt|voucher)\s*(no|num|number|id|#)?\.?$/i.test(h.trim()));
  return { header, body, dateCol, dayFirst, amountCol, unit, quantityCol, orderCol };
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

// Months with no rows inside a file that would otherwise cover a year, e.g. ["March 2025"]. Saying which months are
// missing beats guessing them. Empty when nothing is missing or the file is not a dated sales export.
export function missingMonths(rawHeader, rawBody) {
  let read;
  try { read = readDated(rawHeader, rawBody); } catch { return []; }
  if (!read) return [];
  const keys = new Set();
  for (const r of read.body) { const when = monthOf(r[read.dateCol], read.dayFirst); if (when && number(r[read.amountCol]) !== null) keys.add(when[0] * 12 + when[1]); }
  const sorted = [...keys].sort((a, b) => a - b);
  if (sorted.length < 8 || sorted.at(-1) - sorted[0] < 11) return [];
  const totals = new Map(sorted.map((k) => [k, 1]));
  if (window12(totals) !== null) return [];
  // the latest twelve months that the file spans
  const from = sorted.at(-1) - 11;
  const gaps = Array.from({ length: 12 }, (_, i) => from + i).filter((k) => !keys.has(k));
  return gaps.length && gaps.length <= 4 ? gaps.map((k) => `${MONTHS[k % 12]} ${Math.floor(k / 12)}`) : [];
}

export function seasonFacts(rawHeader, rawBody) {
  // 12 monthly totals from an Excel summary are enough
  if (rawBody.length < 12) return null;
  const read = readDated(rawHeader, rawBody);
  if (!read) return null;
  const { header, body, dateCol, dayFirst, amountCol, unit, quantityCol, orderCol } = read;

  const totals = new Map(); // year * 12 + month -> total
  const days = new Map(); // "y-m-d" -> total, only when the file has days
  let rows = 0, returns = 0;
  for (const r of body) {
    const when = monthOf(r[dateCol], dayFirst), value = number(r[amountCol]);
    if (!when || value === null) continue;
    // a negative row is a return: it is counted on its own and kept out of the peaks
    if (value < 0) { returns += -value; rows++; continue; }
    const key = when[0] * 12 + when[1];
    totals.set(key, (totals.get(key) ?? 0) + value);
    const d = dayOf(r[dateCol], dayFirst);
    if (d) days.set(`${key}-${d}`, (days.get(`${key}-${d}`) ?? 0) + value);
    rows++;
  }
  const k = window12(totals);
  if (k === null) return null;
  const inside = (key) => key >= k && key < k + 12;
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
    category = { items, name: header[col], col, top: items[0].label, share: Math.round((items[0].value / all) * 100) };
    // each item's twelve months, for the rising star
    const byMonth = new Map(items.map((it) => [it.label, Array(12).fill(0)]));
    for (const r of body) {
      const v = number(r[amountCol]), when = monthOf(r[dateCol], dayFirst);
      if (v === null || v < 0 || !when || !byMonth.has(r[col])) continue;
      const key = when[0] * 12 + when[1];
      if (inside(key)) byMonth.get(r[col])[key - k] += v;
    }
    category.months = Object.fromEntries([...byMonth].map(([label, list]) => [label, list.map(cents)]));
    break;
  }

  // Facts from single days, when the file has them: needs at least eight weeks of days inside the twelve months.
  let bestDay = null, weekday = null, bestWeek = null;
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
    bestWeek = bestWeekOf(inWindow, k);
    const byWeekday = Array(7).fill(0);
    for (const [kk, v] of inWindow) { const [mm, dd] = kk.split("-").map(Number); byWeekday[new Date(Date.UTC(Math.floor(mm / 12), mm % 12, dd)).getUTCDay()] += v; }
    const all = sum(byWeekday), best = byWeekday.indexOf(Math.max(...byWeekday));
    const share = Math.round((byWeekday[best] / all) * 100);
    if (all > 0 && share >= 20) weekday = { day: best, share, shares: byWeekday.map((v) => Math.round((v / all) * 100)) };
  }
  // no big month and not steady, but the days tell a story: lead with them
  if (!shape && (bestDay || weekday)) shape = "days";
  if (!shape) return null;
  const total = sum(months);
  const change = before && sum(before) > 0 ? Math.round(((sum(months) - sum(before)) / sum(before)) * 100) : null;

  return {
    year, start, years, period, months, before, peak, value, unit, rows, category, shape,
    // one decimal, rounded down, so "3.3 times" is never an overstatement
    multiple: Math.floor((value / others) * 10) / 10,
    repeats: Boolean(before) && before.indexOf(Math.max(...before)) === peak,
    second: second === null ? null : { index: second, value: months[second] },
    low: Math.min(...months), high: value,
    bestDay, weekday, bestWeek, change: change !== null && Math.abs(change) >= 5 ? change : null,
    name: header[amountCol], total: cents(total), returns: returns > 0 ? cents(returns) : null,
    festival: festivalOf(k, months, peak, second, days, inWindow),
    daily: dailyRate(body, { dateCol, dayFirst, quantityCol, k, inside, category }),
    order: biggestOrder(body, { dateCol, dayFirst, amountCol, orderCol, inside, k }),
    rising: risingStar(category, total),
    streak: streakOf(months, total / 12),
    milestone: milestoneOf(total, before && sum(before), unit),
  };
}

// Festivals that move shop sales in India. Dates checked on 2027-01-01: Diwali (Lakshmi Puja) from testbook.com's
// table of Diwali dates, Eid al-Fitr from officeholidays.com's India page. Christmas is fixed. [month, day], months
// from 0. A festival counts from two days before to two days after, the shopping days around it.
const FESTIVALS = {
  Diwali: { 2023: [10, 12], 2024: [10, 1], 2025: [9, 21], 2026: [10, 8], 2027: [9, 29], 2028: [9, 17], 2029: [10, 5], 2030: [9, 26] },
  Eid: { 2023: [3, 21], 2024: [3, 10], 2025: [2, 31], 2026: [2, 20], 2027: [2, 10] },
  Christmas: Object.fromEntries(Array.from({ length: 12 }, (_, i) => [2020 + i, [11, 25]])),
};

// The festival inside the best month (or the second season), and how its week compared with a normal week.
function festivalOf(k, months, peak, second, days, inWindow) {
  for (const index of [peak, second].filter((i) => i !== null)) {
    const key = k + index, year = Math.floor(key / 12), month = key % 12;
    for (const [name, dates] of Object.entries(FESTIVALS)) {
      const date = dates[year];
      if (!date) continue;
      const at = Date.UTC(year, date[0], date[1]);
      const window = Array.from({ length: 5 }, (_, i) => new Date(at + (i - 2) * 864e5));
      if (!window.some((d) => d.getUTCFullYear() === year && d.getUTCMonth() === month)) continue;
      let multiple = null;
      if (inWindow.length >= 56) {
        const typical = median(inWindow.map(([, v]) => v));
        const week = Array.from({ length: 7 }, (_, i) => new Date(at + (i - 4) * 864e5))
          .reduce((n, d) => n + (days.get(`${d.getUTCFullYear() * 12 + d.getUTCMonth()}-${d.getUTCDate()}`) ?? 0), 0);
        const m = typical > 0 ? Math.floor((week / (7 * typical)) * 10) / 10 : 0;
        if (m >= 1.5) multiple = m;
      }
      const length = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
      const marks = window.filter((d) => d.getUTCMonth() === month).map((d) => d.getUTCDate());
      const values = inWindow.length >= 56 ? Array.from({ length }, (_, i) => cents(days.get(`${key}-${i + 1}`) ?? 0)) : null;
      return { name, month: index, multiple, marks, length, first: new Date(Date.UTC(year, month, 1)).getUTCDay(), values };
    }
  }
  return null;
}

// The item whose last three months grew most on its first three: at least half as much again, and a real part of sales.
function risingStar(category, total) {
  if (!category?.months || category.items.length < 3) return null;
  // the shop's own growth over the same months: a rising star has to outgrow it, not just ride the season
  const lists = Object.values(category.months);
  const allFirst = sum(lists.map((l) => sum(l.slice(0, 3)))), allLast = sum(lists.map((l) => sum(l.slice(9))));
  const overall = allFirst > 0 ? allLast / allFirst : 1;
  let best = null;
  for (const [label, list] of Object.entries(category.months)) {
    const first = sum(list.slice(0, 3)), last = sum(list.slice(9));
    if (first <= 0 || sum(list) < total * 0.03) continue;
    const growth = Math.floor((last / first) * 10) / 10;
    if (growth >= 1.5 && last / first >= 1.5 * overall && (!best || growth > best.growth)) best = { label, growth, first: cents(first), last: cents(last) };
  }
  if (!best) return null;
  // the race: the four biggest items, with the rising one always in it
  const four = category.items.slice(0, 4).map((it) => it.label);
  if (!four.includes(best.label)) four[3] = best.label;
  best.race = four.map((label) => ({ label, first: cents(sum(category.months[label].slice(0, 3))), last: cents(sum(category.months[label].slice(9))) }));
  return best;
}

// How many a day, on average, of the top seller (or of everything): from a quantity column, over the twelve months.
function dailyRate(body, { dateCol, dayFirst, quantityCol, k, inside, category }) {
  if (quantityCol < 0) return null;
  // no category column: count everything (a null here once read as "has a column" and crashed on category.top)
  const col = category ? category.col : undefined;
  let all = 0, top = 0;
  for (const r of body) {
    const when = monthOf(r[dateCol], dayFirst), q = number(r[quantityCol]);
    if (!when || q === null || q < 0 || !inside(when[0] * 12 + when[1])) continue;
    all += q;
    if (col != null && r[col] === category.top) top += q;
  }
  const length = Math.round((Date.UTC(Math.floor((k + 12) / 12), (k + 12) % 12, 1) - Date.UTC(Math.floor(k / 12), k % 12, 1)) / 864e5);
  const perDay = (n) => Math.round(n / length);
  if (top && perDay(top) >= 2) return { label: category.top, value: perDay(top), days: length };
  return perDay(all) >= 2 ? { label: null, value: perDay(all), days: length } : null;
}

// The largest single order, when the file has order numbers: at least 20 orders, and three times a typical one.
function biggestOrder(body, { dateCol, dayFirst, amountCol, orderCol, inside, k }) {
  if (orderCol < 0) return null;
  const orders = new Map(), when0 = new Map();
  for (const r of body) {
    const when = monthOf(r[dateCol], dayFirst), v = number(r[amountCol]), id = String(r[orderCol] ?? "").trim();
    if (!when || v === null || v < 0 || !id || !inside(when[0] * 12 + when[1])) continue;
    orders.set(id, (orders.get(id) ?? 0) + v);
    if (!when0.has(id)) when0.set(id, [when[0] * 12 + when[1] - k, dayOf(r[dateCol], dayFirst)]);
  }
  if (orders.size < 20) return null;
  const values = [...orders.values()], typical = median(values), value = Math.max(...values);
  const multiple = typical > 0 ? Math.floor((value / typical) * 10) / 10 : 0;
  const id = [...orders].find(([, v]) => v === value)[0], [month, day] = when0.get(id);
  return multiple >= 3 ? { value: cents(value), typical: cents(typical), multiple, count: orders.size, month, day } : null;
}

// The best Monday-to-Sunday week, when the file has days: at least 1.8 times a typical week. Weeks that run past either
// end of the twelve months are left out, so every week compared is whole.
function bestWeekOf(inWindow, k) {
  const DAY = 864e5, byDate = new Map();
  for (const [key, v] of inWindow) {
    const [m, d] = key.split("-").map(Number);
    byDate.set(Date.UTC(Math.floor(m / 12), m % 12, d), v);
  }
  const startAt = Date.UTC(Math.floor(k / 12), k % 12, 1), endAt = Date.UTC(Math.floor((k + 12) / 12), (k + 12) % 12, 1);
  let monday = startAt + ((8 - new Date(startAt).getUTCDay()) % 7) * DAY;
  const weeks = [];
  for (; monday + 7 * DAY <= endAt; monday += 7 * DAY) {
    weeks.push({ at: monday, value: Array.from({ length: 7 }, (_, i) => byDate.get(monday + i * DAY) ?? 0).reduce((a, b) => a + b, 0) });
  }
  if (weeks.length < 8) return null;
  const typical = median(weeks.map((w) => w.value)), top = weeks.reduce((a, b) => (b.value > a.value ? b : a));
  const multiple = typical > 0 ? Math.floor((top.value / typical) * 10) / 10 : 0;
  if (multiple < 1.8) return null;
  const from = new Date(top.at), to = new Date(top.at + 6 * DAY);
  const monthIndex = (d) => d.getUTCFullYear() * 12 + d.getUTCMonth() - k;
  return {
    value: cents(top.value), multiple, index: weeks.indexOf(top), weeks: weeks.map((w) => cents(w.value)),
    from: { month: monthIndex(from), day: from.getUTCDate() }, to: { month: monthIndex(to), day: to.getUTCDate() },
  };
}

// The longest run of months above the monthly average: four or more, but not the whole year.
function streakOf(months, mean) {
  let best = { from: 0, length: 0 }, from = 0, length = 0;
  months.forEach((v, i) => {
    if (v > mean) { if (!length) from = i; length++; if (length > best.length) best = { from, length }; } else length = 0;
  });
  return best.length >= 4 && best.length < 12 ? { ...best, mean: cents(mean) } : null;
}

// The largest round figure the year's total passed, and whether the year before stayed under it.
const ROUND = { "₹": [[1e7, 10, "crore"], [5e6, 50, "lakh"], [2.5e6, 25, "lakh"], [1e6, 10, "lakh"], [5e5, 5, "lakh"], [1e5, 1, "lakh"]] };
function milestoneOf(total, before, unit) {
  const steps = ROUND[unit] ?? [1e7, 5e6, 1e6, 5e5, 2.5e5, 1e5, 5e4, 1e4].map((v) => [v]);
  // crore figures above ten
  const list = unit === "₹" && total >= 2e7 ? [[Math.floor(total / 1e7) * 1e7, Math.floor(total / 1e7), "crore"], ...steps] : steps;
  const hit = list.find(([v]) => total >= v && total < v * 1.6);
  if (!hit) return null;
  const [value, n, word] = hit;
  const label = word ? `₹${n} ${word}` : shortFigure(value, unit);
  return { value, label, first: before !== null && before !== undefined && before < value };
}

export const shortFigure = (v, unit) => {
  const [size, suffix] = Math.abs(v) >= 1e9 ? [1e9, "B"] : Math.abs(v) >= 1e6 ? [1e6, "M"] : Math.abs(v) >= 1e4 ? [1e3, "K"] : [1, ""];
  if (unit === "₹" || size === 1) return fmt(v, unit);
  const n = (v / size).toFixed(size === 1e3 ? 0 : 2);
  return unit && unit !== "%" ? `${unit}${unit.length > 1 ? " " : ""}${n}${suffix}` : `${n}${suffix}`;
};

const times = (n) => (n >= 3 ? "more than three times" : n >= 2 ? "more than double" : "well above");

// A small stable number from the figures, so the same file always gets the same video and two files rarely match.
const seed = (f) => f.months.reduce((h, v) => (h * 31 + Math.round(v)) >>> 0, 7 + f.start);

const ON_DAY = (f) => f.bestDay && `${f.bestDay.day} ${mn(f, f.bestDay.month)}`;

// The scenes of a sales-year video, chosen from the facts the file supports. Order: opener, main fact, up to two
// more facts of different kinds, then what to do next.
export const mainBeat = (f) => (f.shape === "two-peaks" ? "fact-two-peaks" : f.shape === "steady" ? "fact-steady"
  : f.shape === "days" ? (f.bestDay ? "fact-best-day" : "fact-weekday") : "season-peak");

// Every middle fact the file supports, strongest first, with a score from 0 to 1. The leader is told either as bars
// or as a grid of 100 squares, picked by the file, so it is never told twice.
export function factCandidates(f) {
  const main = mainBeat(f), s = seed(f);
  const list = [
    f.category && [s % 2 ? "fact-top-seller" : "season-share", 0.35 + f.category.share / 200],
    f.change !== null && f.change !== undefined && ["fact-yoy", Math.min(1, Math.abs(f.change) / 40)],
    // a best day inside a festival week that is told already would say the same thing twice
    f.bestDay && !(f.festival?.multiple && f.festival.month === f.bestDay.month && f.festival.marks.some((d) => Math.abs(d - f.bestDay.day) <= 4))
      // nor a best day that was one big order, told as the biggest order
      && !(f.order && f.order.month === f.bestDay.month && f.order.day === f.bestDay.day)
      && ["fact-best-day", Math.min(1, f.bestDay.multiple / 6)],
    f.weekday && ["fact-weekday", Math.min(1, (f.weekday.share - 14) / 20)],
    // a best week that is the festival week, or one big day, would repeat a fact already told
    f.bestWeek && !(f.festival?.multiple && f.festival.month === f.bestWeek.from.month)
      && !(f.bestDay && f.bestDay.value >= 0.5 * f.bestWeek.value) && ["fact-best-week", Math.min(1, f.bestWeek.multiple / 5)],
    // a festival in the best month is only a coincidence of dates unless its week also sold more
    f.festival && ["fact-festival", f.festival.multiple ? Math.min(1, 0.2 + f.festival.multiple / 4) : 0.4],
    f.rising && ["fact-rising", Math.min(1, f.rising.growth / 4)],
    f.streak && ["fact-streak", Math.min(0.9, f.streak.length / 10)],
    f.milestone && ["fact-milestone", f.milestone.first ? 0.85 : 0.4],
    f.daily && ["fact-daily", 0.45],
    f.order && ["fact-order", Math.min(0.95, f.order.multiple / 12)],
  ].filter((e) => e && e[0] !== main);
  // a seeded nudge breaks near ties differently for different files
  const nudge = (type) => ((s >> type.length) % 7) / 30;
  return list.sort((a, b) => (b[1] + nudge(b[0])) - (a[1] + nudge(a[0])));
}

// The scenes of a sales-year video: opener, main fact, two or three more facts of different kinds, then what to do.
// pick is the list of middle facts the owner chose in the studio; without it the strongest two are used.
// Year in review (spec 030, day 2): the same facts, framed as the year's recap. It opens on the year's total, keeps
// the facts people share at the turn of the year first, and ends with thanks instead of a plan for the peak.
const REVIEW_ORDER = ["fact-top-seller", "fact-best-week", "fact-festival", "fact-yoy", "fact-best-day", "fact-milestone", "fact-rising", "fact-streak"];
export const canReview = (f) => f.total !== undefined && f.months?.filter((v) => v > 0).length >= 6;

export function seasonBeats(f, pick, review = false) {
  const scored = factCandidates(f), found = scored.map(([type]) => type);
  if (review && canReview(f)) {
    const middle = Array.isArray(pick) ? pick.filter((type) => found.includes(type)).slice(0, 3)
      : [...REVIEW_ORDER.filter((type) => found.includes(type)), ...found.filter((type) => !REVIEW_ORDER.includes(type))].slice(0, 3);
    return ["review-hook", mainBeat(f), ...middle, "review-action"];
  }
  // a third fact when the file has a strong one to spare
  const count = scored.length >= 4 && scored[2][1] >= 0.45 ? 3 : 2;
  const middle = Array.isArray(pick) ? pick.filter((type) => found.includes(type)).slice(0, 3) : found.slice(0, count);
  // three kinds of opener, picked by the file: words over the year's line, the year's total, or a question
  const hook = [f.shape === "peak" ? "season-hook" : "fact-hook", "hook-total", "hook-question"][seed(f) % 3];
  return [hook, mainBeat(f), ...middle, "fact-action"];
}

const QUESTIONS = {
  peak: "Which month paid for your year?", "two-peaks": "When does your shop really make its money?",
  steady: "Does your shop have a big month?", days: "Which days carry your shop?",
};
const HOOKS = {
  peak: ["Most of the year, sales tick along. Then one month changes everything.", "Your sales file has a story. It is about one month.", "Every shop has a month that pays for the year. Here is yours."],
  "two-peaks": ["Your year has two seasons. Here they are.", "Not one big month, but two."],
  steady: ["Some shops live on one big month. Yours does not.", "No wild swings here. Just a steady year."],
  days: ["Your year, one day at a time.", "Some days matter more than others. Here are yours."],
};

// "20 to 26 October", or "28 October to 3 November" across a month end
export const weekSpan = (f) => {
  const { from, to } = f.bestWeek;
  return from.month === to.month ? `${from.day} to ${to.day} ${mn(f, from.month)}` : `${from.day} ${mn(f, from.month)} to ${to.day} ${mn(f, to.month)}`;
};
const UNIT_WORD = { "₹": "rupees", $: "dollars", "€": "euros", "£": "pounds" };
const quarter = (f, from) => `${mn(f, from)} to ${mn(f, from + 2)}`;

export function seasonScript(f, lines = {}, pick, lang = "en", review = false) {
  const peak = mn(f, f.peak), ready = mn(f, f.peak - 1);
  const figure = shortFigure(f.value, f.unit);
  const hooks = HOOKS[f.shape ?? "peak"];
  const text = {
    "season-hook": hooks[seed(f) % hooks.length],
    "fact-hook": hooks[seed(f) % hooks.length],
    "hook-total": `${f.period ?? f.year}: ${shortFigure(f.total, f.unit)} in sales. Here is what was inside it.`,
    "hook-question": QUESTIONS[f.shape ?? "peak"],
    "season-peak": `In ${yearAt(f, f.peak)}, ${peak} brought in ${figure}. That is ${times(f.multiple)} an average other month.`
      + (f.repeats ? ` And it peaked in ${peak} the year before, too.` : ""),
    "fact-two-peaks": f.second && `${mn(f, f.peak)} and ${mn(f, f.second.index)} carried your year, with ${figure} and ${shortFigure(f.second.value, f.unit)}.`,
    "fact-steady": `Steady all year: every month brought in between ${shortFigure(f.low, f.unit)} and ${shortFigure(f.high, f.unit)}.`,
    "season-share": f.category && `Leading the way: ${f.category.top}, with ${f.category.share} percent of all sales.`,
    "fact-yoy": f.change !== null && f.change !== undefined && `Sales were ${f.change > 0 ? "up" : "down"} ${Math.abs(f.change)} percent on the twelve months before.`,
    "fact-best-day": f.bestDay && `Your best day was ${ON_DAY(f)}: ${shortFigure(f.bestDay.value, f.unit)}, ${f.bestDay.multiple} times a normal day.`,
    "fact-weekday": f.weekday && `${WEEKDAYS[f.weekday.day]}s bring in ${f.weekday.share} percent of your sales.`,
    "fact-top-seller": f.category && `${f.category.top} took ${f.category.share} of every 100 ${UNIT_WORD[f.unit] ?? "in sales"}.`,
    "fact-festival": f.festival && `${f.festival.name} fell in ${mn(f, f.festival.month)}`
      + (f.festival.month === f.peak ? ", your best month." : ", your second season.")
      + (f.festival.multiple ? ` ${f.festival.name} week sold ${f.festival.multiple} times a normal week.` : ""),
    "fact-rising": f.rising && `${f.rising.label} is your rising star. It sold ${f.rising.growth} times as much in ${quarter(f, 9)} as in ${quarter(f, 0)}.`,
    "fact-streak": f.streak && `${f.streak.length} months in a row above your monthly average of ${shortFigure(f.streak.mean, f.unit)}, from ${mn(f, f.streak.from)} to ${mn(f, f.streak.from + f.streak.length - 1)}.`,
    "fact-milestone": f.milestone && (f.milestone.first
      ? `Your first ${f.milestone.label} year: ${shortFigure(f.total, f.unit)} in all.`
      : `Your year passed ${f.milestone.label}: ${shortFigure(f.total, f.unit)} in all.`),
    "fact-best-week": f.bestWeek && `Your best week was ${weekSpan(f)}: ${shortFigure(f.bestWeek.value, f.unit)}, ${f.bestWeek.multiple} times a normal week.`,
    "fact-daily": f.daily && (f.daily.label ? `${f.daily.label}: ${f.daily.value} sold a day, on average.` : `You sold ${f.daily.value} a day, on average.`),
    "fact-order": f.order && `Your biggest single order: ${shortFigure(f.order.value, f.unit)}, ${f.order.multiple} times a typical order.`,
    "review-hook": `Your ${f.period ?? f.year} in one Reel: ${shortFigure(f.total, f.unit)} in sales.`,
    "review-action": `Thank you for ${f.period ?? f.year}. Here's to the year ahead.`,
    "fact-action": f.shape === "days" ? "Plan for your busiest days. See what your own file says."
      : f.shape === "steady" ? "Keep the steady months coming. See what your own file says."
      : `So be ready by ${ready}. See your own peak month.`,
  };
  // Hindi keeps the same scenes and the same figures; only the words change
  const words = lang === "hi" ? hindiText(f, seed(f)) : text;
  return Object.fromEntries(seasonBeats(f, pick, review).map((type) => [type, lines[type]?.trim() || words[type]]));
}

const SECONDS = { "fact-best-week": 6.5, "hook-total": 4.5, "hook-question": 4, "fact-daily": 5.5, "fact-order": 6.5, "fact-top-seller": 6, "fact-festival": 6.5, "fact-rising": 7, "fact-streak": 6.5, "fact-milestone": 6, "season-hook": 5, "fact-hook": 4.5, "season-peak": 9, "fact-two-peaks": 8, "fact-steady": 7, "season-share": 5.5, "fact-yoy": 6, "fact-best-day": 6.5, "fact-weekday": 6, "season-action": 5.5, "fact-action": 5, "review-hook": 4.5, "review-action": 5 };

export const planSeason = (f, lines, pick, lang, review) => Object.entries(seasonScript(f, lines, pick, lang, review)).map(([type, voice]) => ({ type, voice, text: voice, seconds: SECONDS[type] }));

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
    f.rows, fmt(f.rows), f.total && shortFigure(f.total, f.unit), f.total && fmt(f.total, f.unit), f.returns && shortFigure(f.returns, f.unit),
    f.festival?.multiple, f.rising && [f.rising.growth, f.rising.label].join(" "),
    f.streak && [f.streak.length, shortFigure(f.streak.mean, f.unit)].join(" "),
    f.milestone && [f.milestone.label, shortFigure(f.milestone.value, f.unit)].join(" "),
    f.category && f.category.items.map((it) => it.label).join(" "), 100,
    f.daily && f.daily.value,
    f.bestWeek && [f.bestWeek.from.day, f.bestWeek.to.day, shortFigure(f.bestWeek.value, f.unit), fmt(f.bestWeek.value, f.unit), f.bestWeek.multiple].join(" "), f.order && [shortFigure(f.order.value, f.unit), fmt(f.order.value, f.unit), f.order.multiple, shortFigure(f.order.typical, f.unit)].join(" "),
  ].filter((x) => x !== null && x !== undefined && x !== false).join(" ")));
  return found(line).filter((n) => !known.has(n));
}

// One clip per sentence leaves a breath between ideas. A dot inside a number is not an end.
export const spoken = (line) => line.split(/(?<=[.!?।])\s+/).map((s) => s.trim()).filter(Boolean);

// The voice model reads "1.09M" badly, so it is given words.
export const speakable = (s) => s
  .replace(/([$₹€£])(\d[\d,.]*)\s?([KMB])?\b/g, (_, c, n, k) => `${n}${k ?? ""} ${{ $: "dollars", "₹": "rupees", "€": "euros", "£": "pounds" }[c]}`)
  .replace(/(\d)\s?K\b/g, "$1 thousand").replace(/(\d)\s?M\b/g, "$1 million").replace(/(\d)\s?B\b/g, "$1 billion")
  .replace(/%/g, " percent");
