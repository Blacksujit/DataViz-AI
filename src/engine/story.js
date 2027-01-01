// Story engine: turns text or CSV into facts and scenes. Every number is computed here.
import { seasonFacts, missingMonths, monthOf, dayOf, MONTHS } from "./season.js";
import { trendStory } from "./trends.js";
import { fromOrderExport } from "./orders.js";
const TIME = /^(q[1-4]\b.*|(19|20)\d{2}([-/]\d{1,2}([-/]\d{1,2})?)?|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?(\s*\d{2,4})?$/i;

const TIME_HEADER = /\b(year|date|month|quarter|period|week)\b/i;

export function parseCSV(text) {
  const first = text.split(/\r?\n/, 10).join("\n"); // title lines may sit above the header
  const sep = [",", "\t", ";"].sort((a, b) => first.split(b).length - first.split(a).length)[0];
  const rows = [];
  let row = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"' && cell === "") quoted = true;
    else if (c === sep) { row.push(cell.trim()); cell = ""; }
    else if (c === "\n") { row.push(cell.trim()); rows.push(row); row = []; cell = ""; }
    else if (c !== "\r") cell += c;
  }
  row.push(cell.trim());
  rows.push(row);
  return rows.filter((r) => r.some(Boolean));
}

const SCALE = { k: 1e3, m: 1e6, b: 1e9, bn: 1e9, lakh: 1e5, lakhs: 1e5, cr: 1e7, crore: 1e7, crores: 1e7, thousand: 1e3, million: 1e6, billion: 1e9 };
// currency written as letters
const CODES = { rs: "₹", inr: "₹", usd: "$", eur: "€", gbp: "£" };
const CODE = /^(-?)\s*(rs|inr|usd|eur|gbp)\b\.?\s*/i;
const MISSING = /^(|-|—|n\/?a|null|none)$/i;

// "$1.2M", "₹2,00,000", "450k", "3.5 crore", "12%"
const toNumber = (s) => {
  const raw = String(s).trim().replace(/^\((.+)\)$/, "-$1").replace(CODE, "$1"); // "(500)" is -500 in accounts
  const t = raw.replace(/[,$₹€£%\s]/g, "").match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+))([a-z]*)$/i);
  if (!t) return null;
  const scale = t[2] ? SCALE[t[2].toLowerCase()] : 1;
  return scale ? Math.round(Number(t[1]) * scale * 1e6) / 1e6 : null;
};

// Two columns, but "₹2,00,000" typed without quotes splits into several cells: put the amount back together.
function joinThousands(rows) {
  if (rows[0]?.length !== 2) return rows;
  return rows.map((r) => {
    const amount = r.slice(1);
    const grouped = amount.length > 1 && /^-?[$₹€£]?\s?\d{1,3}$/.test(amount[0].replace(CODE, "$1")) &&
      amount.slice(1, -1).every((c) => /^\d{2,3}$/.test(c)) && /^\d{3}(\.\d+)?$/.test(amount.at(-1));
    return grouped ? [r[0], amount.join(",")] : r;
  });
}

// "Sales grew from 200 in 2024 to 450 in 2025"
function parseChange(text) {
  const m = text.match(/^(.*?)\s*\b(?:grew|rose|increased|fell|dropped|decreased|went)\b\s+from\s+([$₹€£]?[\d.,]+[a-z%]*)\s+in\s+([\w'-]+)\s+to\s+([$₹€£]?[\d.,]+[a-z%]*)\s+in\s+([\w'-]+)\.?$/i);
  if (!m) return null;
  const values = [m[2], m[4]].map((v) => toNumber(v.replace(/[.,]$/, "")));
  if (values.includes(null)) return null;
  const unit = /%$/.test(m[4]) ? "%" : (m[4].match(/^[$₹€£]/)?.[0] ?? "");
  return { items: [{ label: m[3], value: values[0] }, { label: m[5], value: values[1] }], unit, name: m[1] || "Value", time: true };
}

// "60% use phones and 40% use laptops", "20% of users own an iPhone ... and the rest own other brands"
function parseSentence(text) {
  const items = [];
  const re = /(\d+(?:\.\d+)?)\s*%\s*([^,;.%\d]+?)(?=\s*(?:,|;|\.|\band\b|\d+(?:\.\d+)?\s*%|$))/gi;
  for (const m of text.matchAll(re)) {
    const label = m[2]
      .replace(/^\s*(of\s+)?(the\s+)?((our\s+)?(users|people|customers|buyers)\s+)?((use|uses|own|owns|are|prefer|prefers|have|has|chose|choose|buy|buys)\s+)?((an?|the)\s+)?/i, "")
      .trim();
    if (label) items.push({ label, value: Number(m[1]) });
  }
  const used = items.reduce((sum, d) => sum + d.value, 0);
  if (items.length && used < 100 && /\b(rest|remaining|remainder|others)\b/i.test(text)) {
    items.push({ label: "Others", value: Math.round((100 - used) * 10) / 10 });
  }
  return { items, unit: "%", name: "Share", time: false };
}

// "Chrome: 65%, Safari: 19%" or "Android holds 71% and iOS holds 28%": the name comes before its figure
function parseNamed(text) {
  const re = /(?:^|[,;]|\band\b)\s*([A-Za-z][\w .&+-]*?)\s*(?::|\bholds?\b|\bhas\b|\bat\b)\s*(\d+(?:\.\d+)?)\s*%/gi;
  const items = [...text.matchAll(re)].map((m) => ({ label: m[1].trim(), value: Number(m[2]) }));
  // only when it accounts for every percentage in the text
  return items.length >= 2 && items.length === text.split("%").length - 1 ? { items, unit: "%", name: "Share", time: false } : null;
}

// An export of orders (many rows, many columns) is not a chart yet: total the money or unit column by the
// column that groups the rows.
const MEASURES = [/sales|revenue|amount|turnover|total/i, /profit|income|spend|cost/i, /units|quantity|qty|orders|visits/i];
const NOT_MEASURE = /price|msrp|number|code|\bid\b|_id|line|rank|year|month|qtr|quarter|zip|postal|phone|date/i;
const GROUPS = [/product.?line|category|segment|department/i, /(?:^product)|brand|channel|type/i, /region|territory|country|state|city/i, /(?:^year)|year.?id/i];
const readable = (h) => {
  const words = h.replace(/_/g, " ").replace(/productline/i, "product line").trim().toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

function summarise(header, body, numeric) {
  if (body.length < 12 || header.length < 4) return null;
  const find = (patterns, ok) => patterns.map((re) => header.findIndex((h, i) => re.test(h) && ok(h, i))).find((i) => i >= 0);
  const measure = find(MEASURES, (h, i) => numeric[i] && !NOT_MEASURE.test(h));
  if (measure === undefined) return null;
  const group = find(GROUPS, (h, i) => {
    const distinct = new Set(body.map((r) => r[i]).filter(Boolean)).size;
    return i !== measure && distinct >= 2 && distinct <= body.length / 3;
  });
  if (group === undefined) return null;
  const sums = new Map();
  for (const r of body) {
    const value = toNumber(r[measure] ?? "");
    if (value !== null && r[group]) sums.set(r[group], (sums.get(r[group]) ?? 0) + value);
  }
  const items = [...sums].map(([label, value]) => ({ label, value: Math.round(value * 100) / 100 }));
  const time = /year/i.test(header[group]);
  if (time) items.sort((a, b) => a.label - b.label);
  const unit = body.map((r) => r[measure]).join(" ").match(/[$₹€£]/)?.[0] ?? "";
  const name = readable(header[measure]);
  return { items, unit, name, time, summary: `${name} by ${readable(header[group]).toLowerCase()}, ${body.length.toLocaleString("en")} rows added up` };
}

// Statistical exports write periods as 2011.06, which looks like a number, and keep the scale in its own column.
const PERIOD = /^(?:19|20)\d\d\.(?:0[1-9]|1[0-2])$/;
const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function parsePeriods(header, body) {
  const col = header.findIndex((_, i) => {
    const cells = body.map((r) => r[i]).filter(Boolean);
    return cells.length >= body.length * 0.9 && cells.every((c) => PERIOD.test(c));
  });
  if (col < 0) return null;
  const value = header.findIndex((h) => /(^|_|\s)value$/i.test(h));
  if (value < 0) return null;
  if (new Set(body.map((r) => r[col])).size < body.length)
    throw new Error("Each period is on several rows, so this file mixes several series. Keep the rows for one series and add it again.");
  const scale = header.findIndex((h) => /^magnitude$/i.test(h));
  const items = body
    .map((r) => {
      const v = toNumber(r[value] ?? "");
      const [year, month] = String(r[col]).split(".");
      return { order: r[col], label: `${SHORT_MONTHS[month - 1]} ${year}`, value: v === null ? null : v * 10 ** Number(r[scale] || 0) };
    })
    .filter((d) => d.value !== null)
    .sort((a, b) => a.order.localeCompare(b.order))
    .map(({ label, value }) => ({ label, value }));
  const titles = header.map((h, i) => (/series.?title/i.test(h) && new Set(body.map((r) => r[i])).size === 1 ? body[0][i] : "")).filter(Boolean);
  // start on the same month as the latest figure, so the change shown is not just the season
  const last = items.at(-1)?.label.slice(0, 3);
  const from = items.findIndex((d, i) => i >= items.length - 24 && d.label.startsWith(last));
  const window = from >= 0 && from < items.length - 1 ? items.slice(from) : items;
  const summary = `${window[0]?.label} to ${window.at(-1)?.label}`;
  return { items: window, unit: "", name: titles.slice(0, 2).join(", ") || readable(header[value]), time: true, summary };
}

function parseTable(rows) {
  let [header, ...body] = rows;
  // a Shopify or WooCommerce order export becomes one row per line item first (issue 75)
  ({ header, body } = fromOrderExport(header, body) ?? { header, body });
  const periods = parsePeriods(header, body);
  if (periods) return periods;
  // "1.200,50": a column whose commas are all followed by one or two digits uses the comma as its decimal mark
  header.forEach((_, i) => {
    const cells = body.map((r) => r[i] ?? "").filter((c) => c.includes(","));
    if (cells.length && cells.every((c) => /\d,\d{1,2}\D*$/.test(c)))
      body.forEach((r) => { if (r[i]) r[i] = r[i].replace(/\./g, "").replace(",", "."); });
  });
  const numeric = header.map((_, i) => {
    const cells = body.map((r) => r[i] ?? "").filter((c) => !MISSING.test(c));
    return cells.length > 0 && cells.filter((c) => toNumber(c) !== null).length >= cells.length * 0.8;
  });
  // a dated sales export with a standout month gets the sales-year story, unless it is only the end of a steady climb
  const season = seasonFacts(header, body);
  const trend = trendStory(header, body);
  // a steady climb or fall is the trend's story, not a peak at one end of the year
  const end = trend && ((trend.pattern === "growth" && season?.peak === 11) || (trend.pattern === "fall" && season?.peak <= 1));
  if (season && !end) {
    const items = season.category?.items ?? season.months.map((value, i) => ({ label: String(i + 1), value }));
    const summary = `${readable(season.name)} from ${season.rows.toLocaleString("en")} dated rows`;
    return { items, unit: season.unit, name: readable(season.name), time: !season.category, summary, season };
  }
  if (trend) return trend;
  const summary = summarise(header, body, numeric);
  if (summary) return summary;
  let labelCol = header.findIndex((h, i) => !numeric[i] || TIME_HEADER.test(h));
  // All columns numeric (e.g. "fy,sales" with years): a first column of dates is the labels, never the values.
  if (labelCol < 0 && header.length > 1 && body.every((r) => TIME.test(r[0] ?? ""))) labelCol = 0;
  // a row number or id is not the figure to chart, unless it is the only number there is
  const candidates = header.map((_, i) => i).filter((i) => numeric[i] && i !== labelCol);
  const valueCol = candidates.find((i) => !/^(id|#|s\.?\s?no\.?|sr\.?\s?no\.?|index)$|(\b|_)rank\b/i.test(header[i])) ?? candidates[0] ?? -1;
  if (valueCol < 0) throw new Error("No numeric column found.");
  const li = Math.max(labelCol, 0);
  const items = body
    .map((r, n) => ({ label: labelCol < 0 ? `Row ${n + 1}` : r[li] ?? "", value: toNumber(r[valueCol] ?? "") }))
    .filter((d) => d.value !== null);
  // a total row would double count: drop it only when it really is the sum of the others
  const total = items.findIndex((d) => /^(grand\s+)?total$/i.test(d.label));
  if (total >= 0 && Math.abs(items.reduce((sum, d) => sum + d.value, 0) - 2 * items[total].value) < 1e-6) items.splice(total, 1);
  const cells = body.map((r) => String(r[valueCol] ?? ""));
  const code = cells.map((c) => c.match(CODE)?.[2].toLowerCase()).find(Boolean);
  const unit = cells.some((c) => c.includes("%")) ? "%" : (cells.join(" ").match(/[$₹€£]/)?.[0] ?? CODES[code] ?? "");
  const time = TIME_HEADER.test(header[li]) || items.every((d) => TIME.test(d.label));
  return { items, unit, name: header[valueCol], time };
}

export function parseInput(text) {
  const source = text.trim();
  if (!source) throw new Error("Add some data first.");
  let rows = joinThousands(parseCSV(source));
  // report titles above the header: drop leading one-cell lines when a clean table follows
  const start = rows.findIndex((r) => r.filter(Boolean).length > 1);
  if (start > 0 && rows.length - start >= 3 && rows.slice(start).every((r) => r.length === rows[start].length)) rows = rows.slice(start);
  const looksTabular = rows.length >= 3 && rows[0].length >= 2 && rows.every((r) => r.length === rows[0].length);
  const data = looksTabular ? parseTable(rows) : parseChange(source) ?? parseNamed(source) ?? parseSentence(source);
  if (looksTabular) Object.defineProperty(data, "table", { value: [rows[0], rows.slice(1)], enumerable: false });
  if (data.items.length < 2) throw new Error("Need at least two values. Try a CSV, or “60% phones and 40% laptops”.");
  return data;
}

const CURRENCY = /^([$₹€£]|AED)$/;

// Figures are written out in full below a million, so none is silently rounded.
export const fmt = (v, unit = "") => {
  const money = CURRENCY.test(unit);
  const locale = unit === "₹" ? "en-IN" : "en";
  const compact = unit !== "₹" && Math.abs(v) >= 1e6;
  const digits = new Intl.NumberFormat(locale, { maximumFractionDigits: 2, notation: compact ? "compact" : "standard" }).format(Math.abs(v));
  const sign = v < 0 && /[1-9]/.test(digits) ? "-" : "";
  return money ? sign + unit + (unit.length > 1 ? " " : "") + digits : sign + digits + unit;
};

// Rows in date order, whatever order the file lists them in: many exports put the newest first, and a story told
// backwards says sales fell when they rose. Rows on the same day are added up, and when the rows span more than one
// month each month is added up, so the first and last points compare like with like. Dates are shown as people say
// them: "23 Nov", "Oct 2025", never 15/10/2025.
function inDateOrder(items) {
  const labels = items.map((d) => String(d.label));
  const dayFirst = labels.some((l) => +(l.match(/^(\d{1,2})[-/.]\d{1,2}[-/.]\d{2,4}/)?.[1] ?? 0) > 12);
  const parsed = labels.map((l) => { const m = monthOf(l, dayFirst); return m && { m, d: dayOf(l, dayFirst) }; });
  if (!parsed.every(Boolean)) return items;
  const months = new Set(parsed.map((p) => p.m[0] * 12 + p.m[1]));
  const byDay = months.size === 1 && new Set(parsed.map((p) => p.d)).size > 1;
  const oneYear = new Set(parsed.map((p) => p.m[0])).size === 1;
  const sums = new Map();
  items.forEach((it, i) => {
    const { m: [y, mo], d } = parsed[i];
    const key = (y * 12 + mo) * 32 + (byDay ? d ?? 0 : 0);
    const short = MONTHS[mo].slice(0, 3);
    const label = byDay && d ? `${d} ${short}${oneYear ? "" : ` ${y}`}` : `${short}${oneYear ? "" : ` ${y}`}`;
    const had = sums.get(key);
    sums.set(key, had ? { ...had, value: Math.round((had.value + it.value) * 100) / 100 } : { ...it, label });
  });
  return [...sums].sort((a, b) => a[0] - b[0]).map(([, it]) => it);
}

export function buildStory(text) {
  const data = parseInput(text);
  const { unit, name, time } = data;
  let items = data.items;
  if (!time) items = [...items].sort((a, b) => b.value - a.value);
  if (time) items = inDateOrder(items);
  // a month of days fits, so a spike on any day of it stays in the chart
  const hidden = Math.max(0, items.length - (time ? 31 : 8));
  const shown = time ? items.slice(hidden) : items.slice(0, items.length - hidden);
  const top = shown.reduce((a, b) => (b.value > a.value ? b : a));
  const low = shown.reduce((a, b) => (b.value < a.value ? b : a));
  const first = shown[0], last = shown[shown.length - 1];
  let title, takeaway, chart;
  if (data.pattern) {
    ({ title, takeaway, chart } = data);
  } else if (time) {
    const diff = last.value - first.value;
    const verb = diff > 0 ? "rose" : diff < 0 ? "fell" : "held";
    // a percentage change means nothing from zero or a negative start, so state the amount instead
    const by = unit === "%" ? `${fmt(Math.abs(diff))} points`
      : first.value > 0 && last.value >= 0 ? `${fmt(Math.round(Math.abs((diff / first.value) * 1000)) / 10)}%` : `by ${fmt(Math.abs(diff), unit)}`;
    // one point far above the rest is the story, whatever the first and last points did
    const typical = [...shown].map((d) => d.value).sort((a, b) => a - b)[Math.floor(shown.length / 2)];
    const spike = shown.length >= 6 && typical > 0 && top.value >= 2 * typical && top !== last;
    title = spike ? `${name} peaked at ${fmt(top.value, unit)} in ${top.label}`
      : diff === 0 ? `${name} held at ${fmt(last.value, unit)}` : `${name} ${verb} ${by}`;
    takeaway = `Peak: ${fmt(top.value, unit)} in ${top.label}`;
    chart = "line";
  } else {
    title = top.value === low.value ? `${name} is level across the board` : `${top.label} leads at ${fmt(top.value, unit)}`;
    takeaway = top.value === low.value ? `Each one is ${fmt(top.value, unit)}`
      : `${fmt(top.value - low.value, unit === "%" ? " points" : unit)} between ${top.label} and ${low.label}`;
    const total = shown.reduce((s, d) => s + d.value, 0);
    chart = unit === "%" && !hidden && shown.length <= 5 && Math.abs(total - 100) < 1 && low.value >= 0 ? "donut" : "bars";
  }
  const cut = hidden ? `Showing ${time ? "latest" : "top"} ${shown.length} of ${items.length}` : "";
  const note = [data.summary, cut].filter(Boolean).join(". ");
  title = title.charAt(0).toUpperCase() + title.slice(1);
  // a year with holes gets no sales-year story; say which months are missing instead of guessing them
  const missing = data.season || !data.table ? [] : missingMonths(...data.table);
  return { items: shown, unit, name, chart, title, takeaway, note, highlight: data.highlight ?? shown.indexOf(top), duration: 8, ...(data.season && { season: data.season }),
    ...(missing.length && { missing }),
    ...(data.pattern && { pattern: data.pattern, voice: data.voice }) };
}

// A counting-up figure never shows more decimals than the final one, so no invented precision appears on screen.
export const tween = (value, p) => {
  const decimals = String(value).split(".")[1]?.length ?? 0;
  return p >= 1 ? value : Number((value * p).toFixed(decimals));
};

// Guard for AI rewrites: every number in the new text must already exist in the story.
export function numbersAreGrounded(rewrite, story) {
  const extract = (s) => (String(s).match(/\d+(?:[.,]\d+)*/g) ?? []).map((n) => n.replace(/,/g, ""));
  const known = new Set(extract([story.title, story.takeaway, ...story.items.flatMap((d) => [d.label, d.value, fmt(d.value), fmt(d.value, story.unit)])].join(" ")));
  return extract(rewrite).every((n) => known.has(n));
}
