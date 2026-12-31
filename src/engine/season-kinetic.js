// Style 1 of spec 016: the reference ad's motion on the canvas renderer. Figures come from the same facts.
import { mn, yearAt, shortFigure } from "./season.js";
import { INK, box, caption, clamp, ease, font, layout, sentences, wrap, write } from "./season-render.js";

export const DARK = { sky: "#1b2140", edge: "#07080d", grid: "#8aa0ff", text: "#f4f1ea", cell: "#141828", off: "#69708c", soft: "#aab0c4", bar: "#4350a8", empty: "#1b1f33", step1: "#323b8f", step2: "#5663d6", outline: "#ffffff", onAccent: INK, onStep: "#f4f1ea" };
export const LIGHT = { light: true, sky: "#ffffff", edge: "#eef0f6", grid: "#3b4a9c", text: "#10131f", cell: "#e2e5f0", off: "#6a7090", soft: "#565d7a", bar: "#8b97dc", empty: "#dde0ec", step1: "#c3caf0", step2: "#8b97dc", outline: "#10131f", onAccent: "#ffffff", onStep: "#10131f" };
// Accounting paper: pale green, ruled, dark green ink.
export const LEDGER = { sky: "#f4f9ef", edge: "#e3efdc", grid: "#2f7d4f", text: "#12261a", cell: "#d5e6cf", off: "#4f6b57", soft: "#3f5c49", bar: "#86b596", empty: "#d5e6cf", step1: "#bcd9bf", step2: "#86b596", outline: "#12261a", onAccent: "#ffffff", onStep: "#12261a", light: true, ruled: 0.16 };
// A drawing office sheet: deep blue with a white grid.
export const BLUEPRINT = { sky: "#14509e", edge: "#0a2c61", grid: "#ffffff", text: "#ffffff", cell: "#1b5296", off: "#a9c4ea", soft: "#d3e2f7", bar: "#6f9bd8", empty: "#1b5296", step1: "#2d66ac", step2: "#4a82c6", outline: "#ffffff", onAccent: INK, onStep: "#ffffff", ruled: 0.14 };
// Festive: deep sindoor red with marigold, and a toran of marigold flowers along the top, for festival-season ads.
export const FESTIVE = { sky: "#6e1118", edge: "#2a0507", grid: "#ffb000", text: "#fff4e0", cell: "#4d0b11", off: "#e7b39c", soft: "#f4d3c1", bar: "#c75a3f", empty: "#4d0b11", step1: "#8f2b22", step2: "#b6452f", outline: "#fff4e0", onAccent: INK, onStep: "#fff4e0", ruled: 0.05, garland: true };
let C = DARK; // set at the start of each frame

// Contrast between two #rrggbb colours, as WCAG defines it.
const luminance = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
export const contrast = (a, b) => { const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };

// A brand colour picked for a dark frame is darkened until it can be read on the light one.
export function readable(accent, on = LIGHT.edge) {
  let hex = accent;
  while (contrast(hex, on) < 3) hex = "#" + [1, 3, 5].map((i) => Math.floor(parseInt(hex.slice(i, i + 2), 16) * 0.9).toString(16).padStart(2, "0")).join("");
  return hex;
}

// The other way round: a brand colour is lightened until it shows on a dark blue sheet.
export function lifted(accent, on) {
  let hex = accent;
  while (contrast(hex, on) < 3 && hex !== "#ffffff") hex = "#" + [1, 3, 5].map((i) => Math.min(255, Math.ceil(parseInt(hex.slice(i, i + 2), 16) * 0.9 + 25.5)).toString(16).padStart(2, "0")).join("");
  return hex;
}

export const span = (t, at, dur) => clamp((t - at) / dur);
// past the target, then settle
export const pop = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2);
export const spring = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 - 2 ** (-9 * p) * Math.cos(p * 11));

// When each sentence of the voice line starts, matching the captions.
export function beats(line, spokenFor) {
  const parts = sentences(line), total = parts.reduce((n, s) => n + s.length, 0);
  let at = 0.25;
  return parts.map((part) => { const start = at; at += (part.length / total) * spokenFor; return start; });
}

export function backdrop(ctx, w, h, u, t, accent, heat) {
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.3, 0, w * 0.5, h * 0.3, Math.max(w, h) * 0.75);
  bg.addColorStop(0, C.sky);
  bg.addColorStop(1, C.edge);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = C.grid;
  ctx.lineWidth = 0.1 * u;
  ctx.globalAlpha = C.ruled ?? 0.05;
  const step = 11 * u, drift = (t * 1.4 * u) % step;
  for (let x = 0; x <= w; x += step) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
  for (let y = drift - step; y <= h; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  ctx.globalAlpha = 1;
  const glow = ctx.createRadialGradient(w / 2, h * 0.6, 0, w / 2, h * 0.6, Math.max(w, h) * 0.5);
  const alpha = Math.round(clamp(heat) * 60).toString(16).padStart(2, "0");
  glow.addColorStop(0, accent + alpha);
  glow.addColorStop(1, accent + "00");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
  if (C.garland) garland(ctx, w, u, t);
}

// A toran: marigold flowers on a string that swings a little, kept in the top three percent of the frame, clear of text.
export function garland(ctx, w, u, t) {
  const n = Math.max(12, Math.round(w / (5 * u))), sway = Math.sin(t * 1.6) * 0.25 * u;
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * w, sag = Math.sin((i / n) * Math.PI * 4) ** 2 * 0.9 * u;
    const r = (i % 2 ? 0.8 : 1.05) * u, y = 1.2 * u + sag + sway;
    ctx.fillStyle = i % 3 === 2 ? "#ff6a00" : "#ffb000";
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
}

export function kicker(ctx, text, head, u, t, accent) {
  const p = ease(span(t, 0.1, 0.4));
  ctx.globalAlpha = p;
  write(ctx, text.toUpperCase(), head.x - (1 - p) * 5 * u, head.y - 11 * u, 3.4 * u, { color: accent, max: head.w });
  ctx.globalAlpha = 1;
}

// Lines rise out of a hidden strip, one after another.
export function headline(ctx, parts, { x, y, w }, size, t, at, accent) {
  let line = y, i = 0;
  for (const [text, hot] of parts) {
    ctx.font = font(size, 900);
    for (const row of wrap(ctx, text, w)) {
      const p = ease(span(t, at + i++ * 0.16, 0.6));
      ctx.save();
      ctx.beginPath();
      ctx.rect(x - size, line - size * 0.95, w + 2 * size, size * 1.22);
      ctx.clip();
      write(ctx, row, x, line + (1 - p) * size * 1.2, size, { color: hot ? accent : C.text, weight: 900, max: w });
      ctx.restore();
      line += size * 1.02;
    }
  }
  return line;
}

export function glowing(ctx, accent, blur, paint) {
  ctx.save();
  ctx.shadowColor = accent;
  ctx.shadowBlur = blur;
  paint();
  ctx.restore();
}

// Cells pop in; then the peak month grows and glows while the others dim.
export function calendar(ctx, f, v, u, t, accent, spotAt) {
  const cols = v.w / v.h > 1.4 ? 4 : 3, rows = 12 / cols, gap = 2.2 * u;
  const cw = (v.w - gap * (cols - 1)) / cols, ch = Math.min(cw * 0.72, (v.h - gap * (rows - 1)) / rows);
  const spot = span(t, spotAt, 0.45);
  const order = [...Array(12).keys()].filter((i) => i !== f.peak).concat(f.peak); // the peak is drawn on top
  for (const i of order) {
    const hot = i === f.peak;
    const size = pop(span(t, 0.55 + i * 0.05, 0.4)) * (hot ? 1 + 0.16 * pop(spot) : 1);
    if (!size) continue;
    const cx = v.x + (i % cols) * (cw + gap) + cw / 2, cy = v.y + Math.floor(i / cols) * (ch + gap) + ch / 2;
    const paint = () => box(ctx, cx - (cw * size) / 2, cy - (ch * size) / 2, cw * size, ch * size, 2.6 * u, hot && spot > 0.3 ? accent : C.cell);
    ctx.globalAlpha = hot ? 1 : 1 - 0.65 * ease(spot);
    if (hot && spot > 0.3) glowing(ctx, accent, 7 * u * spot, paint);
    else paint();
    write(ctx, mn(f, i).slice(0, 3).toUpperCase(), cx, cy + 1.5 * u, 4.2 * u * Math.min(1, size), { align: "center", color: hot && spot > 0.3 ? C.onAccent : C.off });
  }
  ctx.globalAlpha = 1;
}

// Every other month grows first; the peak springs up when it is named. Last year arrives as a dashed outline.
export function bars(ctx, f, v, u, t, accent, heroAt, againAt) {
  const max = Math.max(...f.months, ...(f.before ?? [0]));
  const slot = v.w / 12, base = v.y + v.h - 6 * u, height = (n) => (n / max) * (v.h - 10 * u);
  f.months.forEach((value, i) => {
    const hot = i === f.peak;
    const p = hot ? spring(span(t, heroAt, 1.1)) : ease(span(t, 0.25 + i * 0.06, 0.6));
    const x = v.x + i * slot;
    const paint = () => box(ctx, x + slot * 0.12, base - height(value) * p, slot * 0.76, height(value) * p, 1.2 * u, hot ? accent : C.bar);
    if (!hot) paint();
    else if (p) glowing(ctx, accent, 6 * u * clamp(p), paint);
    if (f.before && f.repeats) {
      const q = ease(span(t, againAt + i * 0.04, 0.5));
      if (q) {
        ctx.strokeStyle = C.outline;
        ctx.lineWidth = 0.35 * u;
        ctx.globalAlpha = 0.65 * q;
        ctx.setLineDash([1.2 * u, 0.9 * u]);
        ctx.strokeRect(x + slot * 0.2, base - height(f.before[i]) * q, slot * 0.6, height(f.before[i]) * q);
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
      }
    }
    write(ctx, mn(f, i)[0], x + slot / 2, base + 4.5 * u, 3.2 * u, { align: "center", color: hot ? accent : C.off });
  });
  if (f.before && f.repeats) {
    ctx.globalAlpha = ease(span(t, againAt + 0.4, 0.4));
    write(ctx, `dashed: ${f.start ? "the year before" : f.year - 1}`, v.x, v.y, 3.2 * u, { color: C.soft, weight: 600 });
    ctx.globalAlpha = 1;
  }
}

export function pill(ctx, text, x, y, size, u, color, scale, max, ink = C.onAccent) {
  if (!scale) return;
  ctx.font = font(size, 900);
  const width = Math.min(max, ctx.measureText(text).width + 8 * u), height = size * 2.1;
  const cx = x + width / 2, cy = y + height / 2;
  box(ctx, cx - (width * scale) / 2, cy - (height * scale) / 2, width * scale, height * scale, height, color);
  write(ctx, text, cx, cy + size * 0.36 * scale, size * scale, { align: "center", color: ink, weight: 900, max: (width - 6 * u) * scale });
}

function waffle(ctx, f, v, u, t, accent, fillAt) {
  const side = Math.min(v.w, v.h), gap = side / 10, x = v.x + (v.w - side) / 2;
  const lit = f.category.share * span(t, fillAt, 1.4);
  for (let i = 0; i < 100; i++) {
    const s = pop(span(t, 0.3 + i * 0.005, 0.3));
    const cell = gap * 0.84 * s, cx = x + (i % 10) * gap + gap * 0.42, cy = v.y + Math.floor(i / 10) * gap + gap * 0.42;
    if (s) box(ctx, cx - cell / 2, cy - cell / 2, cell, cell, gap * 0.18, i < lit ? accent : C.empty);
  }
}

// The months that lead into the peak, at their real heights.
function stairs(ctx, f, v, u, t, accent, at) {
  const from = Math.max(0, f.peak - 2), shown = f.months.slice(from, f.peak + 1);
  const gap = 3 * u, width = (v.w - gap * 2) / 3, max = Math.max(...shown), left = v.x + (v.w - shown.length * width - (shown.length - 1) * gap) / 2;
  shown.forEach((value, i) => {
    const hot = from + i === f.peak;
    const height = (value / max) * (v.h - 2 * u) * pop(span(t, at + i * 0.35, 0.55));
    const x = left + i * (width + gap), y = v.y + v.h - height;
    const paint = () => box(ctx, x, y, width, height, 2.4 * u, hot ? accent : i ? C.step2 : C.step1);
    if (hot) glowing(ctx, accent, 6 * u * clamp(height / v.h), paint);
    else paint();
    if (height > 7 * u) write(ctx, mn(f, from + i).slice(0, 3).toUpperCase(), x + width / 2, y + 5.5 * u, 4 * u, { align: "center", weight: 900, color: hot ? C.onAccent : C.onStep });
  });
}

export function drawSeason(ctx, f, scene, t, { accent: chosen, brand, w, h, palette = DARK }) {
  C = palette;
  // a dark sheet needs a light accent, a light sheet a dark one
  const accent = C.light ? readable(chosen, C.edge) : C === BLUEPRINT || C === FESTIVE ? lifted(chosen, C.sky) : chosen;
  const { u, head, viz } = layout(w, h);
  const spoken = scene.spokenFor ?? scene.seconds - 0.6, at = beats(scene.voice, spoken);
  const wide = w > h, low = w === h ? 7 * u : 0;
  const heat = scene.type === "season-peak" ? ease(span(t, at[0] + 0.4, 0.4)) : 0.35;
  backdrop(ctx, w, h, u, t, accent, heat);

  if (scene.type === "season-hook") {
    kicker(ctx, brand.name ? `${brand.name} · ${f.period ?? f.year}` : `Your ${f.period ?? f.year} sales`, head, u, t, accent);
    headline(ctx, [["One month"], ["carries it.", true]], head, 11 * u, t, 0.15, accent);
    calendar(ctx, f, viz, u, t, accent, (at[1] ?? 2.4) + 0.2);
  } else if (scene.type === "season-peak") {
    kicker(ctx, `${mn(f, f.peak)} ${yearAt(f, f.peak)}`, head, u, t, accent);
    const heroAt = at[0] + 0.5;
    ctx.globalAlpha = ease(span(t, heroAt - 0.2, 0.4));
    const climbed = f.value * ease(span(t, heroAt, 1.5));
    write(ctx, shortFigure(Number.isInteger(f.value) ? Math.round(climbed) : climbed, f.unit), head.x, head.y + 6 * u, 19 * u, { max: head.w, weight: 900, color: accent });
    ctx.globalAlpha = 1;
    pill(ctx, `${f.multiple}× an average other month`, head.x, head.y + 10 * u, 3.8 * u, u, accent, pop(span(t, at[1] ?? 2.5, 0.45)), head.w);
    bars(ctx, f, wide ? viz : { ...viz, y: viz.y + 2 * u, h: viz.h - low }, u, t, accent, heroAt, at[2] ?? 4);
  } else if (scene.type === "season-share") {
    kicker(ctx, f.category.name.replace(/productline/i, "product line").replace(/_/g, " "), head, u, t, accent);
    const size = pop(span(t, 0.2, 0.5));
    if (size) write(ctx, `${Math.round(f.category.share * ease(span(t, 0.6, 1.5)))}%`, head.x, head.y + 6 * u, 19 * u * size, { color: accent, weight: 900, max: head.w });
    headline(ctx, [[`of all sales come from ${f.category.top}.`]], { ...head, y: head.y + 14 * u }, 5.6 * u, t, 0.45, accent);
    const top = wide ? viz.y : viz.y + 6 * u;
    waffle(ctx, f, { ...viz, y: top, h: viz.h - (top - viz.y) - low }, u, t, accent, 0.9);
  } else {
    kicker(ctx, `Next ${mn(f, f.peak)}`, head, u, t, accent);
    headline(ctx, [["Be ready by"], [`${mn(f, (f.peak + 11) % 12)}.`, true]], head, 10 * u, t, 0.15, accent);
    const area = wide ? viz : { ...viz, y: viz.y + 2 * u, h: viz.h - low - 16 * u };
    const tall = wide ? { ...area, h: area.h - 14 * u } : area;
    stairs(ctx, f, tall, u, t, accent, 0.6);
    const cta = brand.cta?.trim() || "See your own peak month";
    ctx.font = font(4.4 * u, 900);
    const width = Math.min(viz.w, ctx.measureText(cta).width + 8 * u);
    pill(ctx, cta, viz.x + (viz.w - width) / 2, tall.y + tall.h + 3 * u, 4.4 * u, u, C.text, pop(span(t, at[1] ?? 2.2, 0.5)), viz.w, C.edge);
    if (brand.logo) {
      const s = Math.min((22 * u) / brand.logo.width, (9 * u) / brand.logo.height);
      ctx.drawImage(brand.logo, head.x, head.y - 24 * u, brand.logo.width * s, brand.logo.height * s);
    }
  }
  if (brand.captions) caption(ctx, scene.voice, t, spoken, w, h, u);
  // wipe: an accent band leaves the screen as each later scene begins
  if (scene.type !== "season-hook" && t < 0.35) {
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, w, h * (1 - ease(t / 0.35)));
  }
}

// The same motion on other sheets: light for brands where a dark video looks heavy, ledger and blueprint for shops and builders.
// The cinematic style borrows this file's helpers, so the palette goes back to dark afterwards.
const sheet = (palette) => (ctx, f, scene, t, options) => {
  try { drawSeason(ctx, f, scene, t, { ...options, palette }); }
  finally { C = DARK; }
};
export const drawDaylight = sheet(LIGHT), drawLedger = sheet(LEDGER), drawBlueprint = sheet(BLUEPRINT), drawFestive = sheet(FESTIVE);
