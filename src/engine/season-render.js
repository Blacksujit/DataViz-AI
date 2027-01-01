// Canvas scenes for the sales-year story. Laid out from the frame size, so 9:16, 1:1 and 16:9 all work.
import { mn, yearAt, shortFigure } from "./season.js";

export const clamp = (v) => Math.min(1, Math.max(0, v));
export const ease = (v) => 1 - Math.pow(1 - clamp(v), 3);
const ARCHIVO = '"Archivo Variable", Archivo, system-ui, sans-serif', DEVICE = "system-ui, sans-serif";
let family = ARCHIVO;
export const font = (size, weight = 800) => `${weight} ${size}px ${family}`;
// A canvas draws a web font only once the browser has it, and drawing text is not a reliable way to fetch it in every
// browser. Await this before any canvas draws text: previews, stills, posters and recordings. It resolves true once
// Archivo is loaded. If the font fails or takes longer than `ms` (a slow or blocked network) it resolves false and the
// page switches to the device's font for good, so nothing is ever drawn half in one font and half in the other, even
// when Archivo arrives later. It is asked once per page, so every caller gets the same answer. Outside a browser it
// resolves true at once.
let asked;
export function fontsReady(ms = 3000) {
  if (typeof document === "undefined" || !document.fonts?.load) return Promise.resolve(true);
  asked ??= Promise.race([
    document.fonts.load(`40px ${ARCHIVO}`).then((faces) => faces.length > 0, () => false),
    new Promise((done) => setTimeout(() => done(false), ms)),
  ]).then((ok) => { if (!ok) family = DEVICE; return ok; });
  return asked;
}
export const INK = "#0b0d16", TEXT = "#f5f6fb", MUTED = "#8f96b3", BLUE = "#7c8cff", CELL = "#1b1f33";

export function write(ctx, text, x, y, size, { color = TEXT, weight = 800, align = "left", max } = {}) {
  ctx.font = font(size, weight);
  if (max && ctx.measureText(text).width > max) ctx.font = font((size * max) / ctx.measureText(text).width, weight);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
}

export function box(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, Math.max(0, h), Math.min(r, w / 2, Math.max(0, h) / 2));
  ctx.fill();
}

export function wrap(ctx, text, width) {
  const lines = [""];
  for (const word of text.split(/\s+/)) {
    const next = lines.at(-1) ? `${lines.at(-1)} ${word}` : word;
    if (ctx.measureText(next).width > width && lines.at(-1)) lines.push(word);
    else lines[lines.length - 1] = next;
  }
  return lines;
}

// Reels, Shorts and Status shapes (9:16 and narrower), where the apps draw their own bars over the video.
export const isTall = (w, h) => h / w >= 1.6;

// head: where the words go. viz: where the picture goes. u: 1% of the short side.
export function layout(w, h) {
  const u = Math.min(w, h) / 100;
  if (w > h) return { u, head: { x: 6 * u, y: 24 * u, w: w * 0.4 }, viz: { x: w * 0.52, y: 10 * u, w: w * 0.43, h: h - 30 * u } };
  if (w === h) return { u, head: { x: 7 * u, y: 16.5 * u, w: w - 14 * u }, viz: { x: 7 * u, y: 42 * u, w: w - 14 * u, h: h - 60 * u } };
  // 9:16: the words start under the top 14% that Reels, Shorts and Status cover with their own bar (spec 024, Q1)
  const top = isTall(w, h) ? 40 : 28;
  return { u, head: { x: 8 * u, y: top * u, w: w - 16 * u }, viz: { x: 8 * u, y: h * 0.4, w: w - 16 * u, h: h * 0.38 } };
}

// Words that rise in one after another. Returns the y under the last line.
function title(ctx, parts, { x, y, w }, size, t, accent) {
  let line = y;
  parts.forEach(([text, hot], i) => {
    const p = ease((t - 0.15 - i * 0.35) / 0.6);
    ctx.font = font(size);
    for (const row of wrap(ctx, text, w)) {
      ctx.globalAlpha = p;
      write(ctx, row, x, line + (1 - p) * size * 0.5, size, { color: hot ? accent : TEXT, max: w });
      line += size * 1.08;
    }
  });
  ctx.globalAlpha = 1;
  return line;
}

function calendar(ctx, f, v, u, t, accent) {
  const wide = v.w / v.h > 1.4;
  const cols = wide ? 4 : 3, rows = 12 / cols, gap = 2 * u;
  const cw = (v.w - gap * (cols - 1)) / cols, ch = Math.min(cw, (v.h - gap * (rows - 1)) / rows);
  const max = Math.max(...f.months);
  f.months.forEach((value, i) => {
    const x = v.x + (i % cols) * (cw + gap), y = v.y + Math.floor(i / cols) * (ch + gap);
    const p = ease((t - 0.7 - i * 0.07) / 0.5);
    const lit = i === f.peak ? ease((t - 2.4) / 0.6) : 0;
    ctx.globalAlpha = p;
    box(ctx, x, y, cw, ch, 2 * u, CELL);
    box(ctx, x, y + ch * (1 - (value / max) * p), cw, ch * (value / max) * p, 2 * u, "#2c3352");
    if (lit) {
      ctx.globalAlpha = lit;
      box(ctx, x, y, cw, ch, 2 * u, accent);
    }
    ctx.globalAlpha = p;
    write(ctx, mn(f, i).slice(0, 3).toUpperCase(), x + cw / 2, y + ch / 2 + 1.4 * u, 4 * u, { align: "center", color: lit > 0.5 ? INK : MUTED });
  });
  ctx.globalAlpha = 1;
}

function bars(ctx, f, v, u, t, accent) {
  const max = Math.max(...f.months, ...(f.before ?? [0]));
  const slot = v.w / 12, base = v.y + v.h - 6 * u;
  const height = (value) => (value / max) * (v.h - 10 * u);
  f.months.forEach((value, i) => {
    const p = ease((t - 0.8 - i * 0.08) / 0.9);
    const x = v.x + i * slot;
    box(ctx, x + slot * 0.14, base - height(value) * p, slot * 0.72, height(value) * p, u, i === f.peak ? accent : "#343b5e");
    // last year is drawn on top, so the repeat stays visible
    if (f.before && f.repeats) {
      ctx.globalAlpha = ease((t - 3) / 0.8);
      ctx.strokeStyle = BLUE;
      ctx.lineWidth = 0.5 * u;
      ctx.setLineDash([1.2 * u, 0.9 * u]);
      ctx.strokeRect(x + slot * 0.22, base - height(f.before[i]), slot * 0.56, height(f.before[i]));
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    }
    write(ctx, mn(f, i)[0], x + slot / 2, base + 4.5 * u, 3.2 * u, { align: "center", color: i === f.peak ? accent : MUTED, weight: 600 });
  });
  if (f.before && f.repeats) {
    ctx.globalAlpha = ease((t - 3) / 0.8);
    write(ctx, `dashed: ${f.start ? "the year before" : f.year - 1}`, v.x, v.y, 3.2 * u, { color: BLUE, weight: 600 });
    ctx.globalAlpha = 1;
  }
}

function waffle(ctx, f, v, u, t, accent) {
  const side = Math.min(v.w, v.h), gap = side / 10;
  const x = v.x + (v.w - side) / 2, lit = Math.round(f.category.share * ease((t - 0.8) / 1.6));
  for (let i = 0; i < 100; i++) box(ctx, x + (i % 10) * gap, v.y + Math.floor(i / 10) * gap, gap * 0.82, gap * 0.82, gap * 0.18, i < lit ? accent : CELL);
}

function steps(ctx, f, v, u, t, accent, cta) {
  const names = ["Plan", "Get ready", "Sell"];
  const h = Math.min(13 * u, (v.h - 16 * u) / 3);
  names.forEach((name, i) => {
    const p = ease((t - 0.6 - i * 0.35) / 0.6);
    const y = v.y + i * (h + 2 * u), hot = i === 2;
    ctx.globalAlpha = p;
    box(ctx, v.x + (1 - p) * 6 * u, y, v.w, h, 2.5 * u, hot ? accent : CELL);
    write(ctx, mn(f, (f.peak + 10 + i) % 12), v.x + 4 * u, y + h / 2 + 1.8 * u, 5 * u, { color: hot ? INK : TEXT, max: v.w * 0.5 });
    write(ctx, name, v.x + v.w - 4 * u, y + h / 2 + 1.4 * u, 3.8 * u, { align: "right", color: hot ? INK : MUTED, weight: 600 });
  });
  const pop = ease((t - 2) / 0.5);
  const y = v.y + 3 * (h + 2 * u) + 2 * u;
  ctx.globalAlpha = pop;
  ctx.font = font(4.4 * u);
  const width = Math.min(v.w, ctx.measureText(cta).width + 10 * u);
  box(ctx, v.x + (v.w - width) / 2, y, width, 10 * u, 5 * u, TEXT);
  write(ctx, cta, v.x + v.w / 2, y + 6.6 * u, 4.4 * u, { align: "center", color: INK, max: width - 6 * u });
  ctx.globalAlpha = 1;
}

// Captions show one sentence at a time, timed by its share of the line, in step with the voice. Splitting on sentence ends "1.09M" whole.
export const sentences = (line) => line.split(/(?<=[.!?।])\s+/).filter(Boolean);

export function caption(ctx, line, t, spokenFor, w, h, u) {
  const parts = sentences(line);
  const total = parts.reduce((n, s) => n + s.length, 0);
  let at = 0.25, text = parts.at(-1);
  for (const part of parts) {
    at += (part.length / total) * spokenFor;
    if (t < at) { text = part; break; }
  }
  ctx.font = font(3.8 * u, 600);
  const rows = wrap(ctx, text, Math.min(w - 16 * u, 90 * u));
  const lh = 5.2 * u, top = h - 8 * u - rows.length * lh;
  const width = Math.max(...rows.map((r) => ctx.measureText(r).width)) + 6 * u;
  ctx.globalAlpha = 0.9;
  box(ctx, (w - width) / 2, top - 1.5 * u, width, rows.length * lh + 3 * u, 2 * u, "#000000");
  ctx.globalAlpha = 1;
  rows.forEach((r, i) => write(ctx, r, w / 2, top + lh * (i + 0.72), 3.8 * u, { align: "center", weight: 600 }));
}

export function drawSeason(ctx, f, scene, t, { accent, brand, w, h }) {
  const { u, head, viz } = layout(w, h);
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0b0d16");
  bg.addColorStop(1, "#151a30");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  const glow = ctx.createRadialGradient(w * 0.85, h * 0.1, 0, w * 0.85, h * 0.1, Math.max(w, h) * 0.6);
  glow.addColorStop(0, accent + "2e");
  glow.addColorStop(1, accent + "00");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  const kicker = (text) => write(ctx, text.toUpperCase(), head.x, head.y - 11 * u, 3.4 * u, { color: accent, max: head.w });
  const wide = w > h;
  const low = w === h ? 7 * u : 0; // square frames: keep charts above the caption
  if (scene.type === "season-hook") {
    kicker(brand.name ? `${brand.name} · ${f.period ?? f.year}` : `Your ${f.period ?? f.year} sales`);
    title(ctx, [["One month"], ["carries it.", true]], head, 10 * u, t, accent);
    calendar(ctx, f, viz, u, t, accent);
  } else if (scene.type === "season-peak") {
    kicker(`${mn(f, f.peak)} ${yearAt(f, f.peak)}`);
    write(ctx, shortFigure(f.value * ease((t - 0.3) / 1.6), f.unit), head.x, head.y + 6 * u, 18 * u, { max: head.w });
    const p = ease((t - 1.8) / 0.6);
    ctx.globalAlpha = p;
    const note = `${f.multiple}× an average other month`;
    ctx.font = font(3.8 * u);
    const width = Math.min(head.w, ctx.measureText(note).width + 6 * u);
    box(ctx, head.x, head.y + 10 * u, width, 7.5 * u, 4 * u, accent);
    write(ctx, note, head.x + 3 * u, head.y + 15 * u, 3.8 * u, { color: INK, max: width - 6 * u });
    ctx.globalAlpha = 1;
    bars(ctx, f, wide ? viz : { ...viz, y: viz.y + 2 * u, h: viz.h - low }, u, t, accent);
  } else if (scene.type === "season-share") {
    kicker(f.category.name.replace(/productline/i, "product line").replace(/_/g, " "));
    write(ctx, `${Math.round(f.category.share * ease((t - 0.6) / 1.6))}%`, head.x, head.y + 6 * u, 18 * u, { color: accent });
    title(ctx, [[`of all sales come from ${f.category.top}.`]], { ...head, y: head.y + 14 * u }, 5.4 * u, t, accent);
    const top = wide ? viz.y : viz.y + 6 * u;
    waffle(ctx, f, { ...viz, y: top, h: viz.h - (top - viz.y) - low }, u, t, accent);
  } else {
    kicker(`Next ${mn(f, f.peak)}`);
    title(ctx, [["Be ready by"], [`${mn(f, (f.peak + 11) % 12)}.`, true]], head, 9 * u, t, accent);
    steps(ctx, f, viz, u, t, accent, brand.cta?.trim() || "See your own peak month");
    if (brand.logo) {
      const s = Math.min((22 * u) / brand.logo.width, (9 * u) / brand.logo.height);
      ctx.drawImage(brand.logo, head.x, head.y - 24 * u, brand.logo.width * s, brand.logo.height * s);
    }
  }
  if (brand.captions) caption(ctx, scene.voice, t, scene.spokenFor ?? scene.seconds - 0.6, w, h, u);
}
