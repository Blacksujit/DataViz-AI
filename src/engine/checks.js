// Scores a canvas scene without rendering pixels: the scene draws on a recorder, and the rules read what it drew.
// The same result is a pass/fail gate for the studio and a reward for a model that writes drawing code.
import { mn, shortFigure, unknownFigures } from "./season.js";
import { fmt, numbersAreGrounded } from "./story.js";

const INK = "#0b0d16";

// Text width is estimated from the font size; Archivo at heavy weights averages a little under 0.6 em a character.
export function recorder() {
  const texts = [], boxes = [], marks = [];
  let path = null, points = [];
  // translate and scale only: enough for the scene push-in and centred drawing
  let m = { k: 1, x: 0, y: 0 };
  const px = (x) => m.x + x * m.k, py = (y) => m.y + y * m.k;
  const stack = [], STATE = ["font", "fillStyle", "strokeStyle", "textAlign", "globalAlpha", "lineWidth"];
  const mark = (kind, geometry, ctx) => {
    const paint = kind === "stroke" ? ctx.strokeStyle : ctx.fillStyle;
    marks.push({ kind, g: geometry.map((n) => Math.round(n)), alpha: ctx.globalAlpha, a: Math.round(ctx.globalAlpha * 20), w: kind === "stroke" ? Math.round(ctx.lineWidth * 10) : 0, c: typeof paint === "string" ? paint : "gradient" });
  };
  const ctx = {
    font: "800 10px x", fillStyle: INK, strokeStyle: INK, textAlign: "left", globalAlpha: 1, lineWidth: 1,
    get size() { return Number(this.font.match(/([\d.]+)px/)[1]); },
    measureText(s) { return { width: s.length * this.size * 0.56 }; },
    fillText(s, x, y) {
      if (this.globalAlpha < 0.6 || !String(s).trim()) return;
      const width = this.measureText(String(s)).width;
      const left = this.textAlign === "center" ? x - width / 2 : this.textAlign === "right" ? x - width : x;
      const size = this.size * m.k;
      texts.push({ text: String(s), x: px(left), y: py(y) - size * 0.74, w: width * m.k, h: size * 0.92, size, color: this.fillStyle, under: boxes.length });
    },
    fillRect(x, y, w, h) { mark("rect", [px(x), py(y), w * m.k, h * m.k], this); this.add(px(x), py(y), w * m.k, h * m.k); },
    add(x, y, w, h) { if (this.globalAlpha >= 0.6 && typeof this.fillStyle === "string") boxes.push({ x, y, w, h, color: this.fillStyle }); },
    beginPath() { path = null; points = []; },
    roundRect(x, y, w, h) { path = [px(x), py(y), w * m.k, h * m.k]; points.push(...path); },
    rect(x, y, w, h) { path = [px(x), py(y), w * m.k, h * m.k]; points.push(...path); },
    moveTo(x, y) { points.push(px(x), py(y)); },
    lineTo(x, y) { points.push(px(x), py(y)); },
    arc(x, y, r, a0, a1) { points.push(px(x), py(y), r * m.k, a0 * 100, a1 * 100); },
    fill() { mark("fill", points, this); if (path) this.add(...path); },
    stroke() { mark("stroke", points, this); },
    drawImage(img, ...args) { mark("image", args.slice(-4).map((n, i) => (i < 2 ? (i ? py(n) : px(n)) : n * m.k)), this); },
    translate(x, y) { m = { ...m, x: m.x + x * m.k, y: m.y + y * m.k }; },
    scale(k) { m = { ...m, k: m.k * k }; },
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
    strokeRect(x, y, w, h) { mark("stroke", [px(x), py(y), px(x + w), py(y + h)], this); },
    setLineDash() {}, clip() {}, closePath() {},
    save() { stack.push([STATE.map((k) => this[k]), m]); },
    restore() { const top = stack.pop(); if (top) { top[0].forEach((v, i) => { this[STATE[i]] = v; }); m = top[1]; } },
  };
  return { ctx, texts, boxes, marks };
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

// What each scene type has to tell the viewer.
export const required = (scene, f) => ({
  "season-peak": [shortFigure(f.value, f.unit), mn(f, f.peak)],
  "season-share": f.category ? [`${f.category.share}%`, f.category.top] : [],
  "season-action": [mn(f, f.peak - 1)],
  "made-with": ["Made with DataViz AI", "dataviz.sujit.top"],
  "review-hook": [shortFigure(f.total, f.unit), `${f.period ?? f.year}`],
  "review-action": [`every number from your ${fmt(f.rows)} rows`],
  "fact-action": [`every number from your ${fmt(f.rows)} rows`, ...(f.shape === "peak" || f.shape === "two-peaks" ? [mn(f, f.peak - 1)] : [])],
  "fact-top-seller": f.category ? [f.category.top, `${f.category.share}`] : [],
  "fact-festival": f.festival ? [f.festival.name, mn(f, f.festival.month)] : [],
  "fact-rising": f.rising ? [f.rising.label, `${f.rising.growth}`] : [],
  "fact-streak": f.streak ? [`${f.streak.length} months`] : [],
  "fact-milestone": f.milestone ? [f.milestone.label] : [],
  "fact-daily": f.daily ? [`${f.daily.value}`] : [],
  "fact-best-week": f.bestWeek ? [shortFigure(f.bestWeek.value, f.unit)] : [],
  "fact-order": f.order ? [shortFigure(f.order.value, f.unit)] : [],
})[scene] ?? [];

// draw(ctx, t) is one scene. series: values the scene must chart truthfully, if it charts them.
export function checkScene(draw, { w, h, seconds, facts, series, scene }) {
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
    // only #rrggbb can be measured, so any other text colour counts as unreadable
    const ratio = /^#[0-9a-f]{6}$/i.test(t.color) ? contrast(t.color, color) : 0;
    if (ratio < 3) fail("low_contrast", `${t.text} ${ratio.toFixed(1)}:1`);
  }
  // without this a blank scene would pass almost everything
  const said = end.texts.map((t) => t.text).join(" ").toLowerCase();
  const missing = required(scene, facts).filter((part) => !said.includes(String(part).toLowerCase()));
  if (!end.texts.length || missing.length) fail("missing_fact", missing.join(", ") || "no text");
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

export const score = (failures, rules = 9) => 1 - new Set(failures.map((f) => f.rule)).size / rules;

// Numbers written as words, in English and Hindi. Generated lines use a few ("two big seasons"); a word that the
// generated line for the same scene does not have is a figure the engine did not write. "one" is left out because it
// is mostly not a number in prose ("one of my favourites"); "one lakh" is still caught by "lakh".
const NUMBER_WORDS = new RegExp(`(?<![\\p{L}\\p{M}])(${[
  "zero", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen",
  "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty", "thirty", "forty", "fifty", "sixty",
  "seventy", "eighty", "ninety", "hundreds?", "thousands?", "millions?", "billions?", "lakhs?", "crores?", "dozens?",
  "half", "double", "doubled", "twice", "triple", "tripled",
  "दो", "तीन", "चार", "पाँच", "पांच", "छह", "सात", "आठ", "नौ", "दस", "बीस", "तीस", "चालीस", "पचास", "साठ", "सत्तर",
  "अस्सी", "नब्बे", "सौ", "हज़ार", "हजार", "लाख", "करोड़", "आधा", "आधी", "दोगुना", "दोगुनी",
  "ग्यारह", "बारह", "तेरह", "चौदह", "पंद्रह", "सोलह", "सत्रह", "अठारह", "उन्नीस", "पच्चीस", "डेढ़", "ढाई",
].join("|")})(?![\\p{L}\\p{M}])`, "giu");
const words = (line) => (String(line).match(NUMBER_WORDS) ?? []).map((w) => w.toLowerCase());
// A figure with its sign and its unit, normalised: "20 percent" and "20%" are the same, "20 dollars" is "$20", and
// "-20%" is not "20%". So a button saying 20% off does not pass on a line that says sales fell 20%.
const UNIT = { "%": "%", percent: "%", "per cent": "%", "प्रतिशत": "%", "×": "×", x: "×", times: "×", rupees: "₹", rs: "₹", "rs.": "₹", "₹": "₹", dollars: "$", "$": "$", "€": "€", euros: "€", "£": "£", pounds: "£", aed: "AED", dirhams: "AED" };
const FIGURE = /([-−]\s?)?(₹|rs\.?|\$|€|£|aed)?\s?(\d+(?:[.,]\d+)*)\s?(%|×|per cent|percent|प्रतिशत|times|rupees|dollars|euros|pounds|dirhams|x(?![\p{L}]))?/giu;
// a fall said in words counts as a minus: "fell 20%" is not the "20%" of a discount
const FALL = /(fell|falls?|down|dropped|drops?|lower|less|declined?|declines|decreased?|decreases|reduced|shrank|slipped|minus|घट\S*|कम)(\s+(a|an|the))?(\s+(by|of))?\s*$/iu;
// Hindi puts the verb after the figure: "बिक्री 9% घटी"
const FALL_AFTER = /^\s*(की\s+)?(घट\S*|कम\s+(हु\S*|रह\S*))/u;
const tokens = (line) => [...String(line).matchAll(FIGURE)].map((m) => {
  const [, sign, pre, n, post] = m;
  const unit = UNIT[(post ?? pre ?? "").toLowerCase()] ?? "";
  const text = String(line), end = m.index + m[0].length;
  const minus = sign || FALL.test(text.slice(Math.max(0, m.index - 24), m.index)) || FALL_AFTER.test(text.slice(end, end + 16));
  return `${minus ? "-" : ""}${["₹", "$", "€", "£", "AED"].includes(unit) ? unit : ""}${n.replace(/,/g, "")}${unit === "%" || unit === "×" ? unit : ""}`;
});
const bare = (t) => t.replace(/^-/, "").replace(/AED|[₹$€£%×]/g, "");
// Devanagari digits read as the same figures as 0 to 9
const latin = (line) => String(line).replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x0966));

// Every figure the video will say or show, checked against the data. Returns the lines or figures that fail.
// - Each recorded line (the chosen facts, in the chosen language, with any edits): its figures must be in the data,
//   and it may not add a number in words that the generated line for that scene does not have.
// - The closing scene of a shorter story speaks the shop's name after the button text; that name is not a claim, so
//   the scene is judged by its button text alone.
// - The button text, which the user writes and which can carry an offer like "Save 20%": every figure in it, with its
//   unit, must appear in one of the video's own lines, and it may hold no number in words.
export function figureProblems(story, scenes, { cta = "", generated = [] } = {}) {
  if (!story) return [];
  scenes = scenes.map((s) => ({ ...s, voice: s.voice && latin(s.voice), text: s.text && latin(s.text) }));
  cta = latin(cta);
  const grounded = story.season ? (line) => unknownFigures(line, story.season) : (line) => (numbersAreGrounded(line, story) ? [] : [line]);
  const byType = new Map(generated.map((g) => [g.type, `${g.voice ?? ""} ${g.text ?? ""}`]));
  // number words that are part of the file's own names, like a product called "Three shops", are the user's data
  const f = story.season;
  const names = story.season ? [f.category?.top, ...(f.category?.items ?? []).map((it) => it.label), f.rising?.label, ...(f.rising?.race ?? []).map((r) => r.label)]
    : [story.title, story.takeaway, ...(story.items ?? []).map((d) => d.label)];
  const fromData = new Set(words(names.filter(Boolean).join(" ")));
  const problems = [];
  for (const scene of scenes) {
    const lines = scene.type === "cta" && !story.season ? [scene.text] : [scene.voice, scene.text];
    const mine = tokens(byType.get(scene.type) ?? "");
    for (const line of lines.filter(Boolean)) {
      problems.push(...grounded(line));
      // a figure the engine wrote, with its sign or unit changed ("up 9%" edited to "down 9%", "9%" to "9×")
      problems.push(...tokens(line).filter((t) => !mine.includes(t) && mine.some((g) => bare(g) === bare(t))));
      const allowed = new Set([...words(byType.get(scene.type) ?? ""), ...fromData]);
      problems.push(...words(line).filter((w) => !allowed.has(w)));
    }
  }
  if (cta.trim()) {
    const said = new Set(scenes.filter((s) => s.type !== "cta").flatMap((s) => tokens(`${s.voice ?? ""} ${s.text ?? ""}`)));
    problems.push(...tokens(cta).filter((t) => !said.has(t)), ...words(cta).filter((w) => !fromData.has(w)));
  }
  return [...new Set(problems)];
}
