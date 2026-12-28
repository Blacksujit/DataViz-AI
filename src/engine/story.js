// Story engine: turns text or CSV into facts and scenes. Every number is computed here.
const TIME = /^(q[1-4]\b.*|(19|20)\d{2}([-/]\d{1,2}([-/]\d{1,2})?)?|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?(\s*\d{2,4})?$/i;

const TIME_HEADER = /\b(year|date|month|quarter|period|week)\b/i;

export function parseCSV(text) {
  const first = text.split(/\r?\n/)[0];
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

const toNumber = (s) => {
  const t = String(s).replace(/[,$₹€£%\s]/g, "");
  return t !== "" && Number.isFinite(Number(t)) ? Number(t) : null;
};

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

function parseTable(rows) {
  const [header, ...body] = rows;
  const numeric = header.map((_, i) => body.filter((r) => toNumber(r[i] ?? "") !== null).length >= body.length * 0.8);
  let labelCol = header.findIndex((h, i) => !numeric[i] || TIME_HEADER.test(h));
  // All columns numeric (e.g. "fy,sales" with years): a first column of dates is the labels, never the values.
  if (labelCol < 0 && header.length > 1 && body.every((r) => TIME.test(r[0] ?? ""))) labelCol = 0;
  const valueCol = header.findIndex((_, i) => numeric[i] && i !== labelCol);
  if (valueCol < 0) throw new Error("No numeric column found.");
  const li = Math.max(labelCol, 0);
  const items = body
    .map((r, n) => ({ label: labelCol < 0 ? `Row ${n + 1}` : r[li] ?? "", value: toNumber(r[valueCol] ?? "") }))
    .filter((d) => d.value !== null);
  const percent = body.some((r) => String(r[valueCol]).includes("%"));
  const time = TIME_HEADER.test(header[li]) || items.every((d) => TIME.test(d.label));
  return { items, unit: percent ? "%" : "", name: header[valueCol], time };
}

export function parseInput(text) {
  const source = text.trim();
  if (!source) throw new Error("Add some data first.");
  const rows = parseCSV(source);
  const looksTabular = rows.length >= 3 && rows[0].length >= 2 && rows.every((r) => r.length === rows[0].length);
  const data = looksTabular ? parseTable(rows) : parseSentence(source);
  if (data.items.length < 2) throw new Error("Need at least two values. Try a CSV, or “60% phones and 40% laptops”.");
  return data;
}

export const fmt = (v, unit = "") =>
  new Intl.NumberFormat("en", { maximumFractionDigits: 1, notation: Math.abs(v) >= 1e5 ? "compact" : "standard" }).format(v) + unit;

export function buildStory(text) {
  const data = parseInput(text);
  const { unit, name, time } = data;
  let items = data.items;
  if (!time) items = [...items].sort((a, b) => b.value - a.value);
  const hidden = Math.max(0, items.length - (time ? 24 : 8));
  const shown = time ? items.slice(hidden) : items.slice(0, items.length - hidden);
  const top = shown.reduce((a, b) => (b.value > a.value ? b : a));
  const low = shown.reduce((a, b) => (b.value < a.value ? b : a));
  const first = shown[0], last = shown[shown.length - 1];
  let title, takeaway, chart;
  if (time) {
    const diff = last.value - first.value;
    const verb = diff > 0 ? "rose" : diff < 0 ? "fell" : "held";
    const by = unit === "%" ? `${fmt(Math.abs(diff))} points` : first.value ? `${fmt(Math.abs((diff / first.value) * 100))}%` : fmt(Math.abs(diff));
    title = diff === 0 ? `${name} held at ${fmt(last.value, unit)}` : `${name} ${verb} ${by}`;
    takeaway = `Peak: ${fmt(top.value, unit)} in ${top.label}`;
    chart = "line";
  } else {
    title = top.value === low.value ? `${name} is level across the board` : `${top.label} leads at ${fmt(top.value, unit)}`;
    takeaway = `${fmt(top.value - low.value, unit === "%" ? " points" : "")} between ${top.label} and ${low.label}`;
    const total = shown.reduce((s, d) => s + d.value, 0);
    chart = unit === "%" && !hidden && shown.length <= 5 && Math.abs(total - 100) < 1 && low.value >= 0 ? "donut" : "bars";
  }
  const note = hidden ? `Showing ${time ? "latest" : "top"} ${shown.length} of ${items.length}` : "";
  title = title.charAt(0).toUpperCase() + title.slice(1);
  return { items: shown, unit, name, chart, title, takeaway, note, highlight: shown.indexOf(top), duration: 8 };
}

// Guard for AI rewrites: every number in the new text must already exist in the story.
export function numbersAreGrounded(rewrite, story) {
  const extract = (s) => (String(s).match(/\d+(?:[.,]\d+)*/g) ?? []).map((n) => n.replace(/,/g, ""));
  const known = new Set(extract([story.title, story.takeaway, ...story.items.flatMap((d) => [d.label, d.value, fmt(d.value)])].join(" ")));
  return extract(rewrite).every((n) => known.has(n));
}
