// When a file's columns cannot be worked out, the user points at them. The rows are rewritten under plain
// headers and go through the same engine, so every figure is still computed from the file.
import { parseCSV } from "./story.js";

const quote = (v) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
export const toCSV = (rows) => rows.map((r) => r.map((v) => quote(String(v ?? ""))).join(",")).join("\n");

// cells from an Excel sheet; a date cell becomes 2025-03-31
export const sheetToCSV = (rows) => toCSV(rows.map((r) => r.map((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v))));

// A table worth asking about: a header row, at least two columns and a couple of years' worth of rows or months.
export function table(text) {
  const rows = parseCSV(text);
  const at = rows.findIndex((r) => r.filter(Boolean).length >= 2); // title lines may sit above the header
  if (at < 0 || rows.length - at - 1 < 12) return null;
  return { header: rows[at], body: rows.slice(at + 1) };
}

export function guessColumns({ header, body }) {
  const sample = body.slice(0, 50);
  const share = (i, test) => sample.filter((r) => test(String(r[i] ?? "").trim())).length / sample.length;
  const isDate = (s) => /^\d{1,4}[-/.]\d{1,2}([-/.]\d{2,4})?|[a-z]{3,9}[-\s,]+\d/i.test(s);
  const isNumber = (s) => /^-?\(?[$₹€£]?\s?-?\d[\d,]*(\.\d+)?\)?$/.test(s);
  const pick = (name, test) => {
    const fits = header.map((_, i) => i).filter((i) => share(i, test) >= 0.9);
    return fits.find((i) => name.test(header[i])) ?? fits[0] ?? -1;
  };
  const date = pick(/date|day|month|time/i, isDate);
  const amount = pick(/sales|revenue|amount|total|value|paid/i, (s) => isNumber(s) && !isDate(s));
  const category = header.findIndex((h, i) => i !== date && i !== amount && /product|category|item|brand|channel|segment|region|city/i.test(h));
  return { date, amount, category };
}

export function mappedCSV({ header, body }, { date, amount, category }) {
  const known = /product.?line|category|segment|department|product|item|brand|channel|type|region|territory|country|state|city/i;
  const status = header.findIndex((h, i) => /status/i.test(h) && i !== date && i !== amount && i !== category);
  const cols = [[date, "Date"], [amount, "Sales"]];
  if (category >= 0) cols.push([category, known.test(header[category]) ? header[category] : "Category"]);
  if (status >= 0) cols.push([status, "Status"]);
  return toCSV([cols.map(([, name]) => name), ...body.map((r) => cols.map(([i]) => r[i] ?? ""))]);
}
