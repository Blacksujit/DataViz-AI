// Scores a canvas scene without rendering pixels: the scene draws on a recorder, and the rules read what it drew.
// The same result is a pass/fail gate for the studio and a reward for a model that writes drawing code.
import { unknownFigures } from "./season.js";

const INK = "#0b0d16";

// Text width is estimated from the font size; Archivo at heavy weights averages a little under 0.6 em a character.
export function recorder() {
  const texts = [], boxes = [];
  let path = null;
  const ctx = {
    font: "800 10px x", fillStyle: INK, strokeStyle: INK, textAlign: "left", globalAlpha: 1, lineWidth: 1,
    get size() { return Number(this.font.match(/([\d.]+)px/)[1]); },
    measureText(s) { return { width: s.length * this.size * 0.56 }; },
    fillText(s, x, y) {
      if (this.globalAlpha < 0.6 || !String(s).trim()) return;
      const width = this.measureText(String(s)).width;
      const left = this.textAlign === "center" ? x - width / 2 : this.textAlign === "right" ? x - width : x;
      texts.push({ text: String(s), x: left, y: y - this.size * 0.74, w: width, h: this.size * 0.92, size: this.size, color: this.fillStyle, under: boxes.length });
    },
    fillRect(x, y, w, h) { this.add(x, y, w, h); },
    add(x, y, w, h) { if (this.globalAlpha >= 0.6 && typeof this.fillStyle === "string") boxes.push({ x, y, w, h, color: this.fillStyle }); },
    beginPath() { path = null; },
    roundRect(x, y, w, h) { path = [x, y, w, h]; },
    rect(x, y, w, h) { path = [x, y, w, h]; },
    fill() { if (path) this.add(...path); },
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
    strokeRect() {}, setLineDash() {}, drawImage() {}, save() {}, restore() {},
  };
  return { ctx, texts, boxes };
}

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const overlap = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

// True when some set of boxes standing on one baseline has heights in proportion to the values.
function chartsValues(boxes, values) {
  const groups = new Map();
  for (const b of boxes) {
    const key = `${Math.round(b.w)}:${Math.round(b.y + b.h)}`;
    groups.set(key, [...(groups.get(key) ?? []), b]);
  }
  return [...groups.values()].some((group) => {
    if (group.length !== values.length) return false;
    const ordered = [...group].sort((a, b) => a.x - b.x);
    const top = Math.max(...values), tallest = Math.max(...ordered.map((b) => b.h));
    return tallest > 0 && ordered.every((b, i) => Math.abs(b.h / tallest - values[i] / top) <= 0.02);
  });
}

// draw(ctx, t) is one scene. series: values the scene must chart truthfully, if it charts them.
export function checkScene(draw, { w, h, seconds, facts, series }) {
  const at = (t) => { const r = recorder(); draw(r.ctx, t); return r; };
  const end = at(seconds - 0.05), failures = [];
  const fail = (rule, detail) => failures.push({ rule, detail });
  const short = Math.min(w, h);

  for (const t of end.texts) {
    const unknown = unknownFigures(t.text, facts);
    if (unknown.length) fail("figure_not_in_data", `"${t.text}": ${unknown.join(", ")}`);
    if (t.x < -1 || t.y < -1 || t.x + t.w > w + 1 || t.y + t.h > h + 1) fail("off_frame", t.text);
    if (t.size < short * 0.028) fail("too_small", `${t.text} (${((t.size / short) * 100).toFixed(1)}% of the short side)`);
    const behind = end.boxes.slice(0, t.under).reverse().find((b) => t.x + t.w / 2 >= b.x && t.x + t.w / 2 <= b.x + b.w && t.y + t.h / 2 >= b.y && t.y + t.h / 2 <= b.y + b.h);
    const color = behind && /^#[0-9a-f]{6}$/i.test(behind.color) ? behind.color : INK;
    if (/^#[0-9a-f]{6}$/i.test(t.color)) {
      const ratio = contrast(t.color, color);
      if (ratio < 3) fail("low_contrast", `${t.text} ${ratio.toFixed(1)}:1`);
    }
  }
  end.texts.forEach((a, i) => end.texts.slice(i + 1).forEach((b) => {
    if (overlap(a, b) > 0.08 * Math.min(a.w * a.h, b.w * b.h)) fail("text_overlap", `"${a.text}" and "${b.text}"`);
  }));
  // a much larger shape drawn later over a small one hides it: a caption over the chart, say
  const area = (b) => b.w * b.h;
  const hidden = end.boxes.filter((a, i) => end.boxes.slice(i + 1).some((b) => area(b) > 6 * area(a) && overlap(a, b) > 0.25 * area(a)));
  if (hidden.length) fail("shape_hidden", `${hidden.length} shapes are covered by a later one`);
  if (series && !chartsValues(end.boxes, series)) fail("chart_not_to_scale", "no bars in proportion to the data");
  const shape = (r) => JSON.stringify([r.texts.map((t) => [t.text, Math.round(t.y)]), r.boxes.map((b) => [Math.round(b.x), Math.round(b.h)])]);
  if (shape(at(0.4)) === shape(end)) fail("no_motion", "the frame at 0.4s matches the last frame");
  return failures;
}

export const score = (failures, rules = 8) => 1 - new Set(failures.map((f) => f.rule)).size / rules;
