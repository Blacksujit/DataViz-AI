// Scenes for the facts of spec 023: two seasons, a steady year, year on year, the best day and the best weekday.
// Each fact has its own picture, so two files with different facts get different videos. Every figure drawn here
// comes from the season facts; nothing is typed in.
import { mn, shortFigure, WEEKDAYS } from "./season.js";
import { box, caption, clamp, ease, font, layout, wrap, write } from "./season-render.js";
import { DARK, LIGHT, LEDGER, BLUEPRINT, readable, lifted, span, pop } from "./season-kinetic.js";

const PALETTES = { cinematic: DARK, kinetic: DARK, classic: DARK, daylight: LIGHT, ledger: LEDGER, blueprint: BLUEPRINT };

function backdrop(ctx, C, w, h, u, accent) {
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

export function drawFact(ctx, f, scene, t, { accent: raw, brand, w, h, style }) {
  const C = PALETTES[style] ?? DARK;
  const accent = C.light ? readable(raw, C.sky) : style === "blueprint" ? lifted(raw, C.sky) : raw;
  const { u, head, viz } = layout(w, h);
  backdrop(ctx, C, w, h, u, accent);
  const wide = w > h, low = w === h ? 7 * u : 0;
  const v = wide ? viz : { ...viz, h: viz.h - low };
  const big = (text, y = head.y + 6 * u, color = C.text) => write(ctx, text, head.x, y, 16 * u, { max: head.w, color });

  if (scene.type === "fact-hook") {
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
    write(ctx, `${shortFigure(f.low, f.unit)} to ${shortFigure(f.high, f.unit)}`, head.x, head.y + 4 * u, 9 * u, { max: head.w, color: C.text });
    lines(ctx, C, [["No month fell out of the band.", false]], { ...head, y: head.y + 13 * u }, 4.6 * u, t, accent, 0.6);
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
  } else {
    kicker(ctx, "What to do", head, u, accent);
    const end = lines(ctx, C, f.shape === "days" ? [["Plan for your"], ["busiest days.", true]] : [["Keep the"], ["steady months", true], ["coming."]], head, 9 * u, t, accent);
    const cta = brand.cta?.trim() || "See what your own file says";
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
  }
  if (brand.captions) caption(ctx, scene.voice, t, scene.spokenFor ?? scene.seconds - 0.6, w, h, u);
}
