// Stories for a dated export with no standout month: a fall, a new best seller, or steady growth.
// Every figure is added up here. Nothing is written by a model.
import { CATEGORY, MONTHS, dayOf, monthOf, number, readDated, shortFigure } from "./season.js";

const sum = (list) => list.reduce((a, b) => a + b, 0);
const label = (key) => `${MONTHS[key % 12].slice(0, 3)} ${String(Math.floor(key / 12)).slice(2)}`;
const percent = (now, then) => Math.round((Math.abs(now - then) / then) * 100);

// Month totals for the unbroken run of whole months that ends the file.
export function monthlySales(header, body) {
  const read = readDated(header, body);
  if (!read) return null;
  const { dateCol, dayFirst, amountCol } = read;
  const months = new Map(), days = new Set();
  for (const r of read.body) {
    const when = monthOf(r[dateCol], dayFirst), value = number(r[amountCol]);
    if (!when || value === null) continue;
    const key = when[0] * 12 + when[1], day = dayOf(r[dateCol], dayFirst);
    const month = months.get(key) ?? { key, total: 0, first: 31, last: 1, rows: [] };
    month.total += value;
    month.rows.push(r);
    if (day) { days.add(day); month.first = Math.min(month.first, day); month.last = Math.max(month.last, day); }
    months.set(key, month);
  }
  let run = [...months.values()].sort((a, b) => a.key - b.key);
  // Half a month would look like a collapse. With one date per month (a monthly report) there is nothing to trim.
  if (days.size > 3) {
    if (run.length && run.at(-1).last < 25) run = run.slice(0, -1);
    if (run.length && run[0].first > 7) run = run.slice(1);
  }
  let from = run.length - 1;
  while (from > 0 && run[from - 1].key === run[from].key - 1) from--;
  return { ...read, run: run.slice(Math.max(from, 0)) };
}

export function trendStory(header, body) {
  const data = monthlySales(header, body);
  if (!data || data.run.length < 6) return null;
  const { run, unit, amountCol, dateCol } = data;
  const recent = run.slice(-3), before = run.slice(-6, -3);
  const now = sum(recent.map((m) => m.total)), then = sum(before.map((m) => m.total));
  if (!(then > 0) || !(now > 0)) return null;
  const money = (v) => shortFigure(Math.round(v), unit);
  const window = run.slice(-12);
  const line = window.map((m) => ({ label: label(m.key), value: Math.round(m.total * 100) / 100 }));
  const name = data.header[amountCol];
  const base = { unit, name: "Sales", time: true, items: line, chart: "line", highlight: line.length - 1, summary: `Monthly ${name.toLowerCase()} added up, ${label(window[0].key)} to ${label(window.at(-1).key)}` };

  if (now <= then * 0.9) {
    const fall = percent(now, then);
    return { ...base, pattern: "fall", title: `Sales fell ${fall}% in three months`, takeaway: `${money(now)} now, ${money(then)} the three months before`,
      voice: { stat: "The last three months slowed down.", chart: `Sales fell ${fall} percent against the three months before.`, insight: `That is ${money(now)}, down from ${money(then)}. Time to look at what changed.` } };
  }

  for (const pattern of CATEGORY) {
    const col = data.header.findIndex((h, i) => i !== dateCol && i !== amountCol && pattern.test(h) && !/code|\bid\b/i.test(h));
    if (col < 0) continue;
    const totals = (months) => {
      const map = new Map();
      for (const month of months) for (const r of month.rows) if (r[col]) map.set(r[col], (map.get(r[col]) ?? 0) + number(r[amountCol]));
      return [...map].map(([label, value]) => ({ label, value: Math.round(value * 100) / 100 })).sort((a, b) => b.value - a.value);
    };
    const newer = totals(recent), older = totals(run.slice(0, -3));
    if (newer.length < 2 || newer.length > 40 || older.length < 2) continue;
    const [top] = newer, share = Math.round((top.value / now) * 100);
    const old = older[0].label, oldNow = newer.find((d) => d.label === old)?.value ?? 0;
    // a new name must be clearly ahead, not ahead by a rounding
    if (top.label !== old && top.value >= oldNow * 1.1) {
      return { ...base, pattern: "newSeller", name: data.header[col], items: newer.slice(0, 8), time: false, chart: "bars", highlight: 0,
        title: `${top.label} is your new best seller`, takeaway: `${share}% of the last three months, ahead of ${old}`,
        voice: { stat: `Something changed. ${top.label} took the lead.`, chart: `It moved ahead of ${old} in the last three months.`, insight: `${top.label} now brings in ${share} percent of sales.` } };
    }
    break;
  }

  if (window.length >= 6) {
    const start = sum(window.slice(0, 3).map((m) => m.total));
    const rises = window.slice(1).filter((m, i) => m.total > window[i].total).length;
    if (start > 0 && now >= start * 1.15 && rises >= 0.7 * (window.length - 1)) {
      const growth = percent(now, start);
      return { ...base, pattern: "growth", title: `Sales grew ${growth}%`, takeaway: `${rises} of ${window.length - 1} months beat the month before`,
        voice: { stat: "This one is a steady climb.", chart: `The last three months are ${growth} percent above the first three.`, insight: `${rises} of ${window.length - 1} months beat the month before. Keep doing what works.` } };
    }
  }
  return null;
}
