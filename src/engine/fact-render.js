// Scenes for the facts of spec 023: two seasons, a steady year, year on year, the best day, the best weekday, the
// festival, the top seller, the rising star, the streak, the milestone and the end card.
// Each fact has its own picture, so two files with different facts get different videos. Every figure drawn here
// comes from the season facts; nothing is typed in.
import { mn, shortFigure, weekSpan, WEEKDAYS } from "./season.js";
import { fmt } from "./story.js";
import { box, caption, clamp, ease, font, isTall, layout, wrap, write } from "./season-render.js";
import { DARK, LIGHT, LEDGER, BLUEPRINT, FESTIVE, garland, readable, lifted, span, pop } from "./season-kinetic.js";

const PALETTES = { cinematic: DARK, kinetic: DARK, classic: DARK, daylight: LIGHT, ledger: LEDGER, blueprint: BLUEPRINT, festive: FESTIVE };

function backdrop(ctx, C, w, h, u, accent, t = 0) {
  ctx.fillStyle = C.sky; // a plain fill first, so text contrast can be measured against it
  ctx.fillRect(0, 0, w, h);
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, C.sky);
  bg.addColorStop(1, C.edge);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  if (C.ruled) {
    ctx.globalAlpha = C.ruled;
    ctx.strokeStyle = C.grid;
    ctx.lineWidth = Math.max(1, u * 0.12);
    for (let y = 6 * u; y < h; y += 6 * u) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  const glow = ctx.createRadialGradient(w * 0.82, h * 0.12, 0, w * 0.82, h * 0.12, Math.max(w, h) * 0.6);
  glow.addColorStop(0, accent + (C.light ? "1c" : "30"));
  glow.addColorStop(1, accent + "00");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
  if (C.garland) garland(ctx, w, u, t);
}

// Words that rise in one after another, as in the other styles.
function lines(ctx, C, parts, { x, y, w }, size, t, accent, delay = 0.15) {
  let at = y;
  parts.forEach(([text, hot], i) => {
    const p = ease((t - delay - i * 0.3) / 0.55);
    ctx.font = font(size);
    for (const row of wrap(ctx, text, w)) {
      ctx.globalAlpha = p;
      write(ctx, row, x, at + (1 - p) * size * 0.45, size, { color: hot ? accent : C.text, max: w });
      at += size * 1.08;
    }
  });
  ctx.globalAlpha = 1;
  return at;
}

const kicker = (ctx, text, head, u, accent) => write(ctx, text.toUpperCase(), head.x, head.y - 11 * u, 3.4 * u, { color: accent, max: head.w });

// The twelve months as a line that draws itself from left to right.
function spark(ctx, C, f, v, u, t, accent) {
  const max = Math.max(...f.months), min = Math.min(0, ...f.months);
  const x = (i) => v.x + (i / 11) * v.w, y = (val) => v.y + v.h - ((val - min) / (max - min || 1)) * v.h;
  const p = ease(span(t, 0.4, 1.8));
  ctx.strokeStyle = C.bar;
  ctx.lineWidth = 1.2 * u;
  ctx.lineJoin = "round";
  ctx.beginPath();
  f.months.forEach((val, i) => { if (i / 11 <= p) (i ? ctx.lineTo : ctx.moveTo).call(ctx, x(i), y(val)); });
  ctx.stroke();
  f.months.forEach((val, i) => {
    if (i / 11 > p) return;
    const hot = i === f.peak || i === f.second?.index;
    box(ctx, x(i) - 1.4 * u, y(val) - 1.4 * u, 2.8 * u, 2.8 * u, 1.4 * u, hot ? accent : C.bar);
  });
}

function twoPeaks(ctx, C, f, v, u, t, accent) {
  const max = Math.max(...f.months), slot = v.w / 12, base = v.y + v.h;
  f.months.forEach((val, i) => {
    const hot = i === f.peak || i === f.second.index;
    const grow = ease(span(t, 0.3 + i * 0.04, 0.7)), h = ((val / max) * (v.h - 6 * u)) * grow;
    const lift = hot ? pop(span(t, 1.6 + (i === f.peak ? 0 : 0.4), 0.6)) : 0;
    box(ctx, v.x + i * slot + slot * 0.14, base - 5 * u - h - lift * 1.5 * u, slot * 0.72, h, u, hot ? accent : C.bar);
    write(ctx, mn(f, i)[0], v.x + i * slot + slot / 2, base, 3.2 * u, { align: "center", color: hot ? accent : C.off, weight: 700 });
  });
}

function band(ctx, C, f, v, u, t, accent) {
  const low = f.low * 0.9, high = f.high * 1.1, y = (val) => v.y + v.h - ((val - low) / (high - low)) * v.h;
  const p = ease(span(t, 0.3, 0.8));
  ctx.globalAlpha = 0.25 * p;
  box(ctx, v.x, y(f.high), v.w * p, y(f.low) - y(f.high), 2 * u, accent);
  ctx.globalAlpha = 1;
  const slot = v.w / 12;
  f.months.forEach((val, i) => {
    const q = pop(span(t, 0.9 + i * 0.08, 0.5));
    if (q > 0) box(ctx, v.x + i * slot + slot / 2 - 1.8 * u * q, y(val) - 1.8 * u * q, 3.6 * u * q, 3.6 * u * q, 1.8 * u, C.text);
  });
}

function versus(ctx, C, f, v, u, t, accent) {
  const before = f.before.reduce((a, b) => a + b, 0), now = f.months.reduce((a, b) => a + b, 0);
  const max = Math.max(before, now), colW = v.w * 0.32, base = v.y + v.h - 5 * u;
  [[before, "Year before", C.bar, 0.3], [now, "This year", accent, 0.9]].forEach(([val, label, color, at], i) => {
    const h = (val / max) * (v.h - 12 * u) * ease(span(t, at, 0.9));
    const x = v.x + v.w * (i ? 0.58 : 0.1);
    box(ctx, x, base - h, colW, h, 1.5 * u, color);
    write(ctx, label, x + colW / 2, base + 4.2 * u, 3.2 * u, { align: "center", color: C.soft, weight: 700, max: colW + 6 * u });
  });
}

function monthGrid(ctx, C, f, v, u, t, accent) {
  const { days, first, day } = f.bestDay, rows = Math.ceil((first + days.length) / 7);
  const cell = Math.min(v.w / 7, v.h / (rows + 0.6)) * 0.9, gap = cell * 0.12;
  const x0 = v.x + (v.w - 7 * cell) / 2, y0 = v.y + cell * 0.6;
  const max = Math.max(...days);
  ["S", "M", "T", "W", "T", "F", "S"].forEach((d, i) => write(ctx, d, x0 + i * cell + cell / 2, y0 - gap * 2, 3 * u, { align: "center", color: C.off, weight: 700 }));
  days.forEach((val, i) => {
    const pos = first + i, cx = x0 + (pos % 7) * cell, cy = y0 + Math.floor(pos / 7) * cell;
    const p = ease(span(t, 0.3 + i * 0.03, 0.4));
    const hot = i + 1 === day;
    ctx.globalAlpha = p * (hot ? 1 : 0.25 + 0.65 * (val / max));
    const s = hot ? 1 + 0.25 * pop(span(t, 2, 0.6)) - 0.25 * span(t, 2.6, 0.4) : 1;
    box(ctx, cx + gap / 2 - (cell * (s - 1)) / 2, cy + gap / 2 - (cell * (s - 1)) / 2, (cell - gap) * s, (cell - gap) * s, cell * 0.18, hot ? accent : C.bar);
    ctx.globalAlpha = 1;
  });
}

function ring(ctx, C, f, v, u, t, accent) {
  const r = Math.min(v.w, v.h) * 0.42, cx = v.x + v.w / 2, cy = v.y + v.h / 2, p = ease(span(t, 0.3, 1.6));
  let at = -Math.PI / 2;
  f.weekday.shares.forEach((share, i) => {
    const sweep = (share / 100) * Math.PI * 2 * p;
    ctx.beginPath();
    ctx.arc(cx, cy, r, at, at + Math.max(0, sweep - 0.04));
    ctx.strokeStyle = i === f.weekday.day ? accent : C.bar;
    ctx.globalAlpha = i === f.weekday.day ? 1 : 0.55;
    ctx.lineWidth = (i === f.weekday.day ? 9 : 6) * u;
    ctx.stroke();
    ctx.globalAlpha = 1;
    at += sweep;
  });
  write(ctx, WEEKDAYS[f.weekday.day].slice(0, 3).toUpperCase(), cx, cy + 2 * u, 7 * u, { align: "center", color: C.text });
}

// 100 squares, one for each rupee (or dollar) of sales; the leader's share lights up in order.
function unitGrid(ctx, C, f, v, u, t, accent) {
  const side = Math.min(v.w, v.h), cell = side / 10, gap = cell * 0.14;
  const x0 = v.x + (v.w - side) / 2, y0 = v.y + (v.h - side) / 2;
  for (let i = 0; i < 100; i++) {
    const hot = i < f.category.share;
    // the squares fill over at least 1.2 s however small the share: each grows into place, one after another
    const share = f.category.share, step = Math.max(0.025, 0.95 / share), last = Math.max(0.25, 1.2 - (share - 1) * step);
    const p = hot ? ease(span(t, 0.5 + i * step, last)) : 1;
    const col = i % 10, row = Math.floor(i / 10), side = (cell - gap) * (hot ? 0.35 + 0.65 * p : 1), inset = (cell - side) / 2;
    ctx.globalAlpha = hot ? 1 : 0.35;
    box(ctx, x0 + col * cell + inset, y0 + row * cell + inset, side, side, cell * 0.2, hot && p > 0.5 ? accent : C.bar);
    ctx.globalAlpha = 1;
  }
}

// The month that held the festival, with the festival's days ringed and the shop's own days shaded.
function festivalGrid(ctx, C, f, v, u, t, accent) {
  const { length, first, marks, values } = f.festival, rows = Math.ceil((first + length) / 7);
  const cell = Math.min(v.w / 7, v.h / (rows + 0.6)) * 0.9, gap = cell * 0.12;
  const x0 = v.x + (v.w - 7 * cell) / 2, y0 = v.y + cell * 0.6;
  const max = values ? Math.max(...values) || 1 : 1;
  ["S", "M", "T", "W", "T", "F", "S"].forEach((d, i) => write(ctx, d, x0 + i * cell + cell / 2, y0 - gap * 2, 3 * u, { align: "center", color: C.off, weight: 700 }));
  for (let i = 0; i < length; i++) {
    const pos = first + i, cx = x0 + (pos % 7) * cell, cy = y0 + Math.floor(pos / 7) * cell;
    const hot = marks.includes(i + 1), p = ease(span(t, 0.3 + i * 0.025, 0.4));
    const lit = hot && t > 1.6;
    ctx.globalAlpha = p * (lit ? 1 : values ? 0.2 + 0.6 * (values[i] / max) : 0.35);
    box(ctx, cx + gap / 2, cy + gap / 2, cell - gap, cell - gap, cell * 0.18, lit ? accent : C.bar);
    ctx.globalAlpha = 1;
  }
}

// The four biggest items as bars that run from their first three months to their last three, and reorder.
function race(ctx, C, f, v, u, t, accent) {
  const p = ease(span(t, 0.8, 2.2));
  // three rows keep the frame readable (spec 024, Q4): the two biggest at the end, and the rising one if not among them
  const byLast = [...f.rising.race].sort((a, b) => b.last - a.last);
  const hotRow = f.rising.race.find((r) => r.label === f.rising.label);
  const picked = byLast.slice(0, 3).includes(hotRow) ? byLast.slice(0, 3) : [...byLast.slice(0, 2), hotRow];
  const rows = picked.map((r) => ({ ...r, now: r.first + (r.last - r.first) * p }));
  const max = Math.max(...rows.flatMap((r) => [r.first, r.last])) || 1;
  const order = [...rows].sort((a, b) => b.now - a.now);
  const slot = v.h / 3, label = 3.6 * u;
  // the names come in after the headline, so the headline is the first place the rising one is named
  const named = clamp(ease(span(t, 0.7, 0.4)));
  rows.forEach((r) => {
    const rank = order.indexOf(r), y = v.y + rank * slot;
    const hot = r.label === f.rising.label;
    const wBar = Math.max(2 * u, (r.now / max) * v.w * 0.98);
    box(ctx, v.x, y + label * 1.5, wBar, slot - label * 2.6, 1.2 * u, hot ? accent : C.bar);
    ctx.globalAlpha = named;
    write(ctx, r.label, v.x, y + label * 1.05, label, { color: hot ? accent : C.soft, weight: 700, max: v.w });
    ctx.globalAlpha = 1;
  });
}

// The twelve months as dots; the run above the average fills in one after another.
function dots(ctx, C, f, v, u, t, accent) {
  const { from, length } = f.streak, cols = v.w > v.h * 1.5 ? 12 : 6, rowsN = 12 / cols;
  const cell = Math.min(v.w / cols, v.h / (rowsN * 1.7)), r = cell * 0.36;
  const x0 = v.x + (v.w - cols * cell) / 2, y0 = v.y + (v.h - rowsN * cell * 1.7) / 2;
  for (let i = 0; i < 12; i++) {
    const cx = x0 + (i % cols) * cell + cell / 2, cy = y0 + Math.floor(i / cols) * cell * 1.7 + cell / 2;
    const run = i >= from && i < from + length, p = run ? pop(span(t, 0.8 + (i - from) * 0.18, 0.4)) : 1;
    ctx.globalAlpha = run ? 1 : 0.4;
    const s = r * (run ? 0.6 + 0.4 * clamp(p) : 0.8);
    box(ctx, cx - s, cy - s, 2 * s, 2 * s, s, run && p > 0.3 ? accent : C.bar);
    ctx.globalAlpha = 1;
    write(ctx, mn(f, i).slice(0, 1), cx, cy + r + 4.4 * u, 3 * u, { align: "center", color: run ? accent : C.off, weight: 700 });
  }
}

// A column that climbs to the year's total and passes the round figure's line.
function climb(ctx, C, f, v, u, t, accent) {
  const top = Math.max(f.total, f.milestone.value) * 1.12, base = v.y + v.h;
  const lineY = base - (f.milestone.value / top) * v.h;
  const colW = Math.min(v.w * 0.34, 30 * u), x = v.x + (v.w - colW) / 2;
  const h = (f.total / top) * v.h * ease(span(t, 0.4, 1.8));
  box(ctx, x, base - h, colW, h, 1.5 * u, base - h <= lineY ? accent : C.bar);
  ctx.globalAlpha = 0.9;
  box(ctx, v.x, lineY - 0.3 * u, v.w, 0.6 * u, 0, C.text);
  ctx.globalAlpha = 1;
  write(ctx, f.milestone.label, v.x, lineY - 2 * u, 3.6 * u, { color: C.text, weight: 700, max: v.w * 0.3 });
}

// A day as 24 hour marks around a circle that fill in, under the count that ticks up.
function clockface(ctx, C, f, v, u, t, accent) {
  const r = Math.min(v.w, v.h) * 0.4, cx = v.x + v.w / 2, cy = v.y + v.h / 2, p = ease(span(t, 0.4, 2));
  for (let i = 0; i < 24; i++) {
    const a = -Math.PI / 2 + (i / 24) * Math.PI * 2, lit = i / 24 < p;
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, s = (lit ? 2.2 : 1.6) * u;
    ctx.globalAlpha = lit ? 1 : 0.4;
    box(ctx, x - s, y - s, 2 * s, 2 * s, s, lit ? accent : C.bar);
  }
  ctx.globalAlpha = 1;
  write(ctx, "a day", cx, cy + 2 * u, 5 * u, { align: "center", color: C.soft, weight: 700 });
}

// A receipt that prints out, ending on the order's total.
function receipt(ctx, C, f, v, u, t, accent) {
  const wR = Math.min(v.w * 0.7, 48 * u), x = v.x + (v.w - wR) / 2, full = v.h * 0.92;
  const h = full * ease(span(t, 0.3, 1.1));
  box(ctx, x, v.y, wR, h, 1.2 * u, C.light ? "#ffffff" : "#f4f1ea");
  const ink = "#1a1a1a", rowsN = 6, gap = full / (rowsN + 3);
  for (let i = 0; i < rowsN; i++) {
    const y = v.y + gap * (i + 1);
    if (y + gap > v.y + h) break;
    ctx.globalAlpha = 0.25;
    box(ctx, x + 4 * u, y, wR * (0.35 + ((i * 37) % 30) / 100), 1.6 * u, 0.8 * u, ink);
    box(ctx, x + wR - 4 * u - wR * 0.18, y, wR * 0.18, 1.6 * u, 0.8 * u, ink);
    ctx.globalAlpha = 1;
  }
  if (t > 1.4) {
    const y = v.y + gap * (rowsN + 1.6);
    write(ctx, "TOTAL", x + 4 * u, y, 3.4 * u, { color: ink, weight: 800 });
    write(ctx, shortFigure(f.order.value, f.unit), x + wR - 4 * u, y, 4.4 * u, { color: ink, align: "right", max: wR * 0.6 });
  }
}

// Every whole week of the year as a thin bar; the best one rises last and lights up.
function weekStrip(ctx, C, f, v, u, t, accent) {
  const { weeks, index } = f.bestWeek, max = Math.max(...weeks) || 1, slot = v.w / weeks.length, base = v.y + v.h - 5 * u;
  weeks.forEach((val, i) => {
    const hot = i === index, grow = ease(span(t, 0.3 + (i / weeks.length) * 0.9, 0.5));
    const h = (val / max) * (v.h - 8 * u) * (hot ? ease(span(t, 1.5, 0.6)) : grow);
    ctx.globalAlpha = hot ? 1 : 0.55;
    box(ctx, v.x + i * slot + slot * 0.15, base - h, Math.max(1, slot * 0.7), h, Math.min(slot * 0.3, u), hot ? accent : C.bar);
  });
  ctx.globalAlpha = 1;
  // the year's first and last month under the strip, as on a timeline
  write(ctx, mn(f, 0).slice(0, 3), v.x, base + 4.2 * u, 3 * u, { color: C.off, weight: 700 });
  write(ctx, mn(f, 11).slice(0, 3), v.x + v.w, base + 4.2 * u, 3 * u, { color: C.off, weight: 700, align: "right" });
}

// The end card on free exports (issue 133): the product's mark and address, in the video's own style, centred inside
// the Reels safe zone. The three bars grow in, so the card moves like every other scene.
export const MADE_WITH = { site: "dataviz.sujit.top", seconds: 2 };
function madeWith(ctx, C, w, h, u, t, accent) {
  const cx = w / 2, cy = isTall(w, h) ? h * 0.42 : h * 0.44;
  const bar = 4.2 * u, gap = 2.4 * u, tall = [0.45, 0.72, 1];
  tall.forEach((k, i) => {
    const grow = ease(span(t, 0.1 + i * 0.25, 0.7));
    const bh = 16 * u * k * grow, x = cx - (bar * 3 + gap * 2) / 2 + i * (bar + gap);
    box(ctx, x, cy - bh, bar, bh, bar * 0.2, accent);
  });
  const p = clamp(span(t, 0.05, 0.25));
  ctx.globalAlpha = p;
  write(ctx, "Made with DataViz AI", cx, cy + 11 * u, 7.5 * u, { color: C.text, align: "center", max: w * 0.8 });
  write(ctx, MADE_WITH.site, cx, cy + 19 * u, 4.6 * u, { color: accent, weight: 700, align: "center", max: w * 0.8 });
  ctx.globalAlpha = 1;
}

// The signature: the end card says where every number came from.
function stamp(ctx, C, f, v, u, t, accent) {
  const p = ease(span(t, 0.9, 0.6));
  if (p <= 0) return;
  const text = `Every number from your ${fmt(f.rows)} rows`;
  ctx.globalAlpha = p;
  const size = 3.8 * u, d = 9 * u, y = v.y + v.h / 2;
  box(ctx, v.x, y - d / 2, d, d, d / 2, accent);
  ctx.strokeStyle = C.onAccent;
  ctx.lineWidth = 1.1 * u;
  // the tick draws itself once the badge is in: the moment the numbers are confirmed
  const q = ease(span(t, 1.5, 0.6));
  if (q > 0) {
    const a = [v.x + d * 0.28, y], b = [v.x + d * 0.45, y + d * 0.17], c = [v.x + d * 0.74, y - d * 0.18];
    const k = Math.min(1, q * 2), m = Math.max(0, q * 2 - 1);
    ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k);
    if (m > 0) ctx.lineTo(b[0] + (c[0] - b[0]) * m, b[1] + (c[1] - b[1]) * m);
    ctx.stroke();
  }
  ctx.font = font(size);
  for (const [i, row] of wrap(ctx, text, v.w - d - 3 * u).entries()) write(ctx, row, v.x + d + 3 * u, y + size * 0.35 + i * size * 1.15, size, { color: C.text, max: v.w - d - 3 * u });
  ctx.globalAlpha = 1;
}

export function drawFact(ctx, f, scene, t, { accent: raw, brand, w, h, style }) {
  const C = PALETTES[style] ?? DARK;
  const accent = C.light ? readable(raw, C.sky) : style === "blueprint" || style === "festive" ? lifted(raw, C.sky) : raw;
  const { u, head, viz } = layout(w, h);
  backdrop(ctx, C, w, h, u, accent, t);
  if (scene.type === "made-with") return madeWith(ctx, C, w, h, u, t, accent);
  const wide = w > h, low = w === h ? 7 * u : 0;
  const v = wide ? viz : { ...viz, h: viz.h - low };
  const big = (text, y = head.y + 6 * u, color = C.text) => write(ctx, text, head.x, y, 16 * u, { max: head.w, color });

  if (scene.type === "review-hook") {
    kicker(ctx, brand.name ? `${brand.name} · ${f.period ?? f.year}` : `Your ${f.period ?? f.year}`, head, u, accent);
    const shown = f.total * ease(span(t, 0.3, 1.8));
    big(shortFigure(t > 2.1 ? f.total : Math.round(shown), f.unit), head.y + 6 * u, accent);
    lines(ctx, C, [["in sales."], ["Your year", true], ["in one Reel.", true]], { ...head, y: head.y + 15 * u }, 5.2 * u, t, accent, 1.2);
    spark(ctx, C, f, { ...v, y: v.y + 14 * u, h: v.h - 18 * u }, u, t, accent);
  } else if (scene.type === "hook-total") {
    kicker(ctx, brand.name ? `${brand.name} · ${f.period ?? f.year}` : `${f.period ?? f.year}`, head, u, accent);
    const shown = f.total * ease(span(t, 0.3, 1.8));
    big(shortFigure(t > 2.1 ? f.total : Math.round(shown), f.unit), head.y + 6 * u, accent);
    lines(ctx, C, [["in sales. Here is"], ["what was inside it.", true]], { ...head, y: head.y + 15 * u }, 5.2 * u, t, accent, 1.2);
    spark(ctx, C, f, { ...v, y: v.y + 10 * u, h: v.h - 14 * u }, u, t, accent);
  } else if (scene.type === "hook-question") {
    kicker(ctx, brand.name ? `${brand.name} · ${f.period ?? f.year}` : `Your ${f.period ?? f.year} sales`, head, u, accent);
    const q = { peak: [["Which month"], ["paid for", true], ["your year?", true]], "two-peaks": [["When does your"], ["shop make", true], ["its money?", true]],
      steady: [["Does your shop"], ["have a big", true], ["month?", true]], days: [["Which days"], ["carry", true], ["your shop?", true]] }[f.shape ?? "peak"];
    lines(ctx, C, q, head, 9 * u, t, accent);
    // a big question mark where there is room under the words; the year's line where there is not
    if (w === h) spark(ctx, C, f, { ...v, y: v.y + 10 * u, h: v.h - 10 * u }, u, t, accent);
    else {
      const p = ease(span(t, 1.4, 1)), cy = v.y + v.h * (isTall(w, h) ? 0.55 : 0.7);
      // a ring draws itself round the question mark while it grows
      const ring = ease(span(t, 1.2, 1.4)), r = 19 * u;
      if (ring > 0) {
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.2 * u;
        ctx.globalAlpha = 0.45;
        ctx.beginPath(); ctx.arc(v.x + v.w / 2, cy - 14 * u, r, -Math.PI / 2, -Math.PI / 2 + ring * Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = p;
      write(ctx, "?", v.x + v.w / 2, cy, 40 * u * (0.8 + 0.2 * p), { align: "center", color: accent });
      ctx.globalAlpha = 1;
    }
  } else if (scene.type === "fact-hook") {
    kicker(ctx, brand.name ? `${brand.name} · ${f.period ?? f.year}` : `Your ${f.period ?? f.year} sales`, head, u, accent);
    const words = { steady: [["Steady"], ["all year.", true]], days: [["Your year,"], ["day by day.", true]] }[f.shape] ?? [["Two big"], ["seasons.", true]];
    lines(ctx, C, words, head, 10 * u, t, accent);
    spark(ctx, C, f, { ...v, y: v.y + 4 * u, h: v.h - 8 * u }, u, t, accent);
  } else if (scene.type === "fact-two-peaks") {
    kicker(ctx, "Two seasons", head, u, accent);
    lines(ctx, C, [[`${mn(f, f.peak)}`, true], [`and ${mn(f, f.second.index)}`]], head, 8.5 * u, t, accent);
    write(ctx, `${shortFigure(f.value, f.unit)} and ${shortFigure(f.second.value, f.unit)}`, head.x, head.y + 21 * u, 4.4 * u, { color: C.soft, weight: 700, max: head.w });
    twoPeaks(ctx, C, f, { ...v, y: v.y + 6 * u, h: v.h - 6 * u }, u, t, accent);
  } else if (scene.type === "fact-steady") {
    kicker(ctx, "Every month", head, u, accent);
    // low and high on their own lines, so neither shrinks to fit a narrow column (spec 024, Q3)
    lines(ctx, C, [[`${shortFigure(f.low, f.unit)} to`], [shortFigure(f.high, f.unit), true]], head, 8.5 * u, t, accent);
    lines(ctx, C, [["No month fell out of the band.", false]], { ...head, y: head.y + 21 * u }, 4.6 * u, t, accent, 0.6);
    band(ctx, C, f, { ...v, y: v.y + 8 * u, h: v.h - 10 * u }, u, t, accent);
  } else if (scene.type === "fact-yoy") {
    kicker(ctx, "Against the year before", head, u, accent);
    const shown = Math.round(Math.abs(f.change) * ease(span(t, 0.4, 1.4)));
    big(`${f.change > 0 ? "+" : "−"}${shown}%`, head.y + 6 * u, accent);
    versus(ctx, C, f, { ...v, y: v.y + 4 * u, h: v.h - 4 * u }, u, t, accent);
  } else if (scene.type === "fact-best-day") {
    kicker(ctx, "Your best day", head, u, accent);
    big(`${f.bestDay.day} ${mn(f, f.bestDay.month).slice(0, 3)}`);
    const q = ease(span(t, 1.2, 0.6));
    ctx.globalAlpha = q;
    const note = `${shortFigure(f.bestDay.value, f.unit)} · ${f.bestDay.multiple}× a normal day`;
    ctx.font = font(3.8 * u);
    const width = Math.min(head.w, ctx.measureText(note).width + 6 * u);
    box(ctx, head.x, head.y + 10 * u, width, 7.5 * u, 4 * u, accent);
    write(ctx, note, head.x + 3 * u, head.y + 15 * u, 3.8 * u, { color: C.onAccent, max: width - 6 * u });
    ctx.globalAlpha = 1;
    monthGrid(ctx, C, f, { ...v, y: v.y + 6 * u, h: v.h - 6 * u }, u, t, accent);
  } else if (scene.type === "fact-weekday") {
    kicker(ctx, "Busiest day of the week", head, u, accent);
    big(`${WEEKDAYS[f.weekday.day]}s`);
    write(ctx, `${Math.round(f.weekday.share * ease(span(t, 0.8, 1.2)))}% of all sales`, head.x, head.y + 15 * u, 5 * u, { color: accent, max: head.w });
    ring(ctx, C, f, { ...v, y: v.y + 6 * u, h: v.h - 6 * u }, u, t, accent);
  } else if (scene.type === "fact-top-seller") {
    kicker(ctx, "Top seller", head, u, accent);
    lines(ctx, C, [[f.category.top, true]], head, 8.5 * u, t, accent);
    write(ctx, `${Math.round(f.category.share * ease(span(t, 0.5, 2.5)))} of every 100 in sales`, head.x, head.y + 13 * u, 4.6 * u, { color: C.soft, weight: 700, max: head.w });
    unitGrid(ctx, C, f, { ...v, y: v.y + 6 * u, h: v.h - 6 * u }, u, t, accent);
  } else if (scene.type === "fact-festival") {
    kicker(ctx, `${mn(f, f.festival.month)} ${f.years ? f.years[f.festival.month] : f.year}`, head, u, accent);
    lines(ctx, C, [[f.festival.name, true], ["month"]], head, 9 * u, t, accent);
    if (f.festival.multiple) write(ctx, `${f.festival.multiple}× a normal week`, head.x, head.y + 21 * u, 4.6 * u, { color: C.soft, weight: 700, max: head.w });
    festivalGrid(ctx, C, f, { ...v, y: v.y + 6 * u, h: v.h - 6 * u }, u, t, accent);
  } else if (scene.type === "fact-rising") {
    kicker(ctx, "Rising star", head, u, accent);
    lines(ctx, C, [[f.rising.label, true]], head, 8.5 * u, t, accent);
    write(ctx, `${f.rising.growth}× its ${mn(f, 0).slice(0, 3)} to ${mn(f, 2).slice(0, 3)} sales`, head.x, head.y + 13 * u, 4.6 * u, { color: C.soft, weight: 700, max: head.w });
    race(ctx, C, f, { ...v, y: v.y + 4 * u, h: v.h - 4 * u }, u, t, accent);
  } else if (scene.type === "fact-streak") {
    kicker(ctx, "Above your average", head, u, accent);
    big(`${Math.max(1, Math.round(f.streak.length * ease(span(t, 0.8, 1.4))))} months`);
    write(ctx, `in a row, from ${mn(f, f.streak.from).slice(0, 3)}`, head.x, head.y + 15 * u, 4.6 * u, { color: accent, weight: 700, max: head.w });
    dots(ctx, C, f, { ...v, y: v.y + 6 * u, h: v.h - 6 * u }, u, t, accent);
  } else if (scene.type === "fact-milestone") {
    kicker(ctx, f.milestone.first ? "A first" : "This year", head, u, accent);
    lines(ctx, C, [[f.milestone.first ? "Your first" : "You passed"], [f.milestone.first ? `${f.milestone.label} year` : f.milestone.label, true]], head, 8.5 * u, t, accent);
    climb(ctx, C, f, { ...v, y: v.y + 8 * u, h: v.h - 8 * u }, u, t, accent);
  } else if (scene.type === "fact-best-week") {
    kicker(ctx, "Your best week", head, u, accent);
    // the figure leads, as in every other fact scene (spec 024, Q3); the dates and the multiple follow
    lines(ctx, C, [[shortFigure(f.bestWeek.value, f.unit), true]], head, 8.5 * u, t, accent);
    write(ctx, weekSpan(f), head.x, head.y + 13 * u, 4.6 * u, { color: C.text, weight: 700, max: head.w });
    write(ctx, `${f.bestWeek.multiple}× a normal week`, head.x, head.y + 19 * u, 4.4 * u, { color: C.soft, weight: 700, max: head.w });
    weekStrip(ctx, C, f, { ...v, y: v.y + 6 * u, h: v.h - 6 * u }, u, t, accent);
  } else if (scene.type === "fact-daily") {
    kicker(ctx, f.daily.label ? `${f.daily.label}, every day` : "Every day", head, u, accent);
    big(`${Math.max(1, Math.round(f.daily.value * ease(span(t, 0.4, 2))))}`, head.y + 6 * u, accent);
    write(ctx, "sold a day, on average", head.x, head.y + 15 * u, 4.6 * u, { color: C.soft, weight: 700, max: head.w });
    clockface(ctx, C, f, { ...v, y: v.y + 6 * u, h: v.h - 6 * u }, u, t, accent);
  } else if (scene.type === "fact-order") {
    kicker(ctx, "Biggest single order", head, u, accent);
    big(shortFigure(f.order.value, f.unit));
    write(ctx, `${f.order.multiple}× a typical order`, head.x, head.y + 15 * u, 4.6 * u, { color: accent, weight: 700, max: head.w });
    receipt(ctx, C, f, { ...v, y: v.y + 6 * u, h: v.h - 6 * u }, u, t, accent);
  } else {
    const review = scene.type === "review-action";
    kicker(ctx, review ? `Thank you for ${f.period ?? f.year}` : "What to do", head, u, accent);
    const words = review ? [["Here's to"], ["the year ahead.", true]]
      : f.shape === "days" ? [["Plan for your"], ["busiest days.", true]]
      : f.shape === "steady" ? [["Keep the"], ["steady months", true], ["coming."]]
      : [["Be ready"], [`by ${mn(f, f.peak - 1)}.`, true]];
    const end = lines(ctx, C, words, head, 9 * u, t, accent);
    const cta = brand.cta?.trim() || (review ? "See your own year in one Reel" : "See what your own file says");
    ctx.font = font(4.2 * u);
    const width = Math.min(head.w, ctx.measureText(cta).width + 8 * u);
    const p = pop(span(t, 1.4, 0.6));
    ctx.globalAlpha = clamp(p);
    box(ctx, head.x, end + 4 * u, width, 10 * u, 5 * u, accent);
    write(ctx, cta, head.x + 4 * u, end + 10.6 * u, 4.2 * u, { color: C.onAccent, max: width - 8 * u });
    ctx.globalAlpha = 1;
    if (brand.logo) {
      const s = Math.min((22 * u) / brand.logo.width, (9 * u) / brand.logo.height);
      ctx.drawImage(brand.logo, head.x, head.y - 24 * u, brand.logo.width * s, brand.logo.height * s);
    }
    stamp(ctx, C, f, wide ? v : { ...v, y: v.y + v.h * 0.35, h: v.h * 0.4 }, u, t, accent);
  }
  if (brand.captions) caption(ctx, scene.voice, t, scene.spokenFor ?? scene.seconds - 0.6, w, h, u);
}
