// Deterministic canvas renderer: the same (story, time) always draws the same frame.
import { fmt, tween } from "./story.js";

export const FORMATS = { "16:9": [1280, 720], "9:16": [720, 1280], "1:1": [1080, 1080] };
export const THEMES = {
  aurora: { bg: ["#070b1a", "#10243a"], glow: ["#35e0a1", "#5b7cff"], text: "#f4f7ff", muted: "#93a4c3", series: ["#35e0a1", "#5b7cff", "#b46bff", "#ff7a9c", "#ffc857"] },
  ember: { bg: ["#140a08", "#2a1410"], glow: ["#ff7a3d", "#ffc857"], text: "#fff6ee", muted: "#c4a294", series: ["#ff7a3d", "#ffc857", "#ff5270", "#d98cff", "#6fd3c1"] },
  midnight: { bg: ["#0c0620", "#211046"], glow: ["#b46bff", "#3ad0ff"], text: "#f6f1ff", muted: "#a99bc9", series: ["#b46bff", "#3ad0ff", "#ff7ac6", "#ffc857", "#35e0a1"] },
  forest: { bg: ["#04140f", "#0b2b20"], glow: ["#9be15d", "#00c2a8"], text: "#f1fbf4", muted: "#94b5a4", series: ["#9be15d", "#00c2a8", "#ffd166", "#ff8c61", "#7aa2ff"] },
  citrus: { light: true, bg: ["#fffbea", "#ffefc2"], glow: ["#ffd23f", "#ff9f6e"], text: "#1d1a10", muted: "#6b6450", series: ["#d9480f", "#1c6e8c", "#5f8d1e", "#8a3ffc", "#b02a5b"] },
  paper: { light: true, bg: ["#f7f4ee", "#ebe5da"], glow: ["#ffb38a", "#9db8ff"], text: "#14161c", muted: "#62666f", series: ["#1f4fd8", "#e4572e", "#17826b", "#8a4fbf", "#b7791f"] },
};

const clamp = (v) => Math.min(1, Math.max(0, v));
const ease = (v) => 1 - Math.pow(1 - clamp(v), 3);
const font = (size, weight = 600) => `${weight} ${size}px Inter, system-ui, sans-serif`;

function background(ctx, w, h, theme, t) {
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, theme.bg[0]);
  g.addColorStop(1, theme.bg[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  theme.glow.forEach((color, i) => {
    const x = w * (i ? 0.85 : 0.12) + Math.sin(t * 0.5 + i * 2) * w * 0.05;
    const y = h * (i ? 0.85 : 0.1) + Math.cos(t * 0.4 + i) * h * 0.05;
    const r = Math.max(w, h) * 0.5;
    const light = ctx.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, color + "40");
    light.addColorStop(1, color + "00");
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, w, h);
  });
}

function wrap(ctx, text, maxWidth) {
  const lines = [""];
  for (const word of String(text).split(/\s+/)) {
    const next = lines.at(-1) ? `${lines.at(-1)} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && lines.at(-1)) lines.push(word);
    else lines[lines.length - 1] = next;
  }
  return lines;
}

// Shrinks the type until the whole text fits in `max` lines, so no word of a headline is dropped.
function block(ctx, text, maxWidth, size, { weight = 800, max = 3 } = {}) {
  let lines;
  for (;;) {
    ctx.font = font(size, weight);
    lines = wrap(ctx, text, maxWidth);
    if (lines.length <= max && lines.every((l) => ctx.measureText(l).width <= maxWidth)) return { lines, size };
    if (size <= 14) return { lines: lines.slice(0, max), size };
    size *= 0.92;
  }
}

function fit(ctx, text, maxWidth) {
  let s = String(text);
  if (ctx.measureText(s).width <= maxWidth) return s;
  while (s && ctx.measureText(s + "…").width > maxWidth) s = s.slice(0, -1);
  return s + "…";
}

function bars(ctx, story, theme, box, t) {
  const { x, y, w, h } = box;
  const max = Math.max(...story.items.map((d) => Math.abs(d.value))) || 1;
  const row = Math.min(h / story.items.length, 150);
  const size = Math.min(30, row * 0.3);
  story.items.forEach((d, i) => {
    const p = ease((t - 1.2 - i * 0.18) / 1.2);
    if (!p) return;
    const top = y + (h - row * story.items.length) / 2 + i * row;
    const color = theme.series[i % theme.series.length];
    const dim = t > 5 && i !== story.highlight ? 0.4 : 1;
    ctx.globalAlpha = p * dim;
    ctx.font = font(size);
    ctx.fillStyle = theme.text;
    ctx.textAlign = "left";
    ctx.fillText(fit(ctx, d.label, w * 0.7), x, top + size);
    ctx.textAlign = "right";
    ctx.fillText(fmt(tween(d.value, p), story.unit), x + w, top + size);
    const bh = Math.min(42, row * 0.38);
    ctx.shadowColor = color;
    ctx.shadowBlur = i === story.highlight ? 30 : 12;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, top + size + 12, d.value ? Math.max(bh, (Math.abs(d.value) / max) * w * p) : 0, bh, bh / 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  });
}

function donut(ctx, story, theme, box, t) {
  const { x, y, w, h } = box;
  const wide = w > h;
  const r = Math.min(wide ? w * 0.22 : w * 0.36, h * (wide ? 0.44 : 0.3));
  const cx = wide ? x + r + 20 : x + w / 2;
  const cy = wide ? y + h / 2 : y + r + 20;
  const sweep = ease((t - 1.2) / 2.2) * Math.PI * 2;
  let start = 0;
  story.items.forEach((d, i) => {
    const angle = (d.value / 100) * Math.PI * 2;
    const visible = Math.min(angle, sweep - start);
    if (visible > 0) {
      ctx.strokeStyle = theme.series[i % theme.series.length];
      ctx.globalAlpha = t > 5 && i !== story.highlight ? 0.35 : 1;
      ctx.lineWidth = r * (i === story.highlight && t > 5 ? 0.42 : 0.32);
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 24;
      ctx.beginPath();
      ctx.arc(cx, cy, r, start - Math.PI / 2, start + visible - Math.PI / 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
      const lx = wide ? cx + r + 90 : x + 20;
      const ly = (wide ? cy - story.items.length * 28 : cy + r + 80) + i * 56;
      ctx.fillStyle = ctx.strokeStyle;
      ctx.fillRect(lx, ly - 20, 22, 22);
      ctx.fillStyle = theme.text;
      ctx.font = font(28);
      ctx.textAlign = "left";
      ctx.fillText(fit(ctx, `${fmt(d.value, "%")}  ${d.label}`, x + w - lx - 40), lx + 36, ly);
      ctx.globalAlpha = 1;
    }
    start += angle;
  });
}

function line(ctx, story, theme, box, t) {
  const { x, y, w, h } = box;
  const values = story.items.map((d) => d.value);
  const max = Math.max(...values), min = Math.min(0, ...values);
  const span = max - min || 1;
  const pts = story.items.map((d, i) => [x + (i / (story.items.length - 1)) * w, y + h - 40 - ((d.value - min) / span) * (h - 90)]);
  const p = ease((t - 1.2) / 3);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 10, y, w * p + 20, h);
  ctx.clip();
  ctx.beginPath();
  pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
  ctx.strokeStyle = theme.series[0];
  ctx.lineWidth = 7;
  ctx.lineJoin = "round";
  ctx.shadowColor = theme.series[0];
  ctx.shadowBlur = 26;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.lineTo(x + w, y + h - 40);
  ctx.lineTo(x, y + h - 40);
  const fill = ctx.createLinearGradient(0, y, 0, y + h);
  fill.addColorStop(0, theme.series[0] + "55");
  fill.addColorStop(1, theme.series[0] + "00");
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
  const every = Math.ceil(story.items.length / (w > 800 ? 10 : 5));
  ctx.textAlign = "center";
  ctx.font = font(20, 500);
  ctx.fillStyle = theme.muted;
  story.items.forEach((d, i) => i % every === 0 && ctx.fillText(d.label, pts[i][0], y + h - 8));
  if (t > 4.5) {
    const [px, py] = pts[story.highlight];
    ctx.globalAlpha = ease((t - 4.5) * 2);
    ctx.fillStyle = theme.text;
    ctx.beginPath();
    ctx.arc(px, py, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = font(30, 700);
    ctx.fillText(fmt(values[story.highlight], story.unit), Math.min(Math.max(px, x + 50), x + w - 50), py - 24);
    ctx.globalAlpha = 1;
  }
}

export const CHARTS = { bars, donut, line };
export { background, block, fit, ease, font };

export function drawFrame(ctx, story, themeName, t) {
  const theme = THEMES[themeName];
  const { width: w, height: h } = ctx.canvas;
  const pad = Math.round(Math.min(w, h) * 0.08);
  ctx.save();
  background(ctx, w, h, theme, t);
  ctx.textAlign = "left";
  const { lines, size } = block(ctx, story.title, w - pad * 2, Math.round(Math.min(w, h) * 0.072));
  const rise = ease(t / 0.9);
  ctx.globalAlpha = rise;
  ctx.fillStyle = theme.text;
  lines.forEach((l, i) => ctx.fillText(l, pad, pad + size + i * size * 1.15 + (1 - rise) * 30));
  ctx.globalAlpha = 1;
  const top = pad + size * 1.15 * lines.length + pad * 0.7;
  const box = { x: pad, y: top, w: w - pad * 2, h: h - top - pad * 1.9 };
  CHARTS[story.chart](ctx, story, theme, box, t);
  ctx.textAlign = "left";
  ctx.globalAlpha = ease((t - 5) / 0.8);
  ctx.font = font(Math.round(size * 0.48));
  ctx.fillStyle = theme.text;
  ctx.fillText(fit(ctx, story.takeaway, w - pad * 2), pad, h - pad * 0.85);
  ctx.globalAlpha = 0.8;
  ctx.font = font(18, 500);
  ctx.fillStyle = theme.muted;
  ctx.fillText(story.note, pad, h - pad * 0.3);
  ctx.restore();
}
