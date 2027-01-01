// Data-story ad: a timed sequence of scenes. Every figure on screen comes from buildStory().
import { fmt, tween } from "./story.js";
import { coverRect } from "./backdrop.js";
import { planSeason } from "./season.js";
import { drawFact, MADE_WITH } from "./fact-render.js";
import { drawSeason as cinematic } from "./season-cinematic.js";
import { drawSeason as kinetic, drawDaylight, drawLedger, drawBlueprint, drawFestive } from "./season-kinetic.js";
import { drawSeason as classic } from "./season-render.js";
import { pulseAt } from "./mixer.js";
import { CHARTS, THEMES, background, block, fit, ease, font } from "./render.js";

// What the voice says: a turn in the story for each scene, not a reading of the chart. Every claim is checked
// against the values, and comparisons are spoken in words so that no new figure can slip in.
function narrate(story, spoken) {
  const { items, takeaway } = story;
  const top = items[story.highlight];
  if (story.chart === "line") {
    const first = items[0], last = items.at(-1);
    const climbed = items.length > 2 && items.every((d, i) => !i || d.value > items[i - 1].value);
    const doubled = first.value > 0 && last.value > 2 * first.value;
    const stat = last.value > first.value && top === last ? `${top.label} is the best so far.` : `The high point came in ${top.label}.`;
    const end = doubled ? `By ${last.label}, that had more than doubled.`
      : last.value > first.value ? `By ${last.label}, it was up to ${spoken(last.value)}.`
      : last.value < first.value ? `By ${last.label}, it was down to ${spoken(last.value)}.`
      : `By ${last.label}, it was back where it began.`;
    return { stat, chart: `It started at ${spoken(first.value)} in ${first.label}. ${end}`,
      insight: climbed ? "And it has not slipped once along the way." : takeaway };
  }
  // "Others" is a remainder, not a rival
  const rivals = items.filter((d) => d !== top && !/^others?$/i.test(d.label)).sort((a, b) => b.value - a.value);
  const [second = items.find((d) => d !== top), third] = rivals;
  if (top.value === items.reduce((low, d) => Math.min(low, d.value), top.value)) {
    return { stat: "Nobody is ahead.", chart: `They are all level, at ${spoken(top.value)}.`, insight: takeaway };
  }
  const double = second.value > 0 && top.value > 2 * second.value;
  const close = second.value >= 0.9 * top.value && top.value > 0;
  const stat = second.value === top.value ? "There is a tie at the top."
    : double ? `One name stands out: ${top.label}.` : close ? `It is a close race, with ${top.label} just ahead.` : `${top.label} is out in front.`;
  const beatsPair = third && third.value > 0 && top.value > second.value + third.value;
  const chart = beatsPair ? `That is more than ${second.label} and ${third.label} put together.`
    : double ? `More than double ${second.label}.` : `${second.label} is next, at ${spoken(second.value)}.`;
  const low = items.reduce((a, d) => (d.value < a.value ? d : a));
  // the same figure, formatted the same way, as the takeaway on screen (story.js), so the two never disagree
  const points = fmt(top.value - low.value, story.unit === "%" ? " points" : story.unit);
  return { stat, chart, insight: `From first place to last, the gap is ${points}.` };
}

export function planAd(story, brand = {}) {
  if (story.season) return planSeason(story.season, brand.lines, brand.facts, brand.lang, brand.review);
  const top = story.items[story.highlight];
  const spoken = (v) => (story.unit === "%" ? `${fmt(v)} percent` : fmt(v, story.unit));
  const name = (brand.name || "").trim();
  const cta = (brand.cta || "").trim() || "See the full story";
  const insight = (brand.insight || "").trim() || story.takeaway;
  const voice = story.voice ?? narrate(story, spoken);
  const scenes = [
    { type: "hook", seconds: 2.4, text: (brand.hook || "").trim() || story.title },
    { type: "stat", seconds: 3, text: top.label, voice: voice.stat },
    { type: "chart", seconds: 5, text: story.title, voice: voice.chart },
    // a takeaway the user wrote is spoken as written
    { type: "insight", seconds: 2.6, text: insight, voice: insight === story.takeaway ? voice.insight : insight },
    { type: "cta", seconds: 2.6, text: cta, voice: name ? `${cta}. ${name}.` : `${cta}.` },
  ];
  return scenes.map((s) => ({ ...s, voice: s.voice ?? s.text }));
}

export const adLength = (scenes) => scenes.reduce((sum, s) => sum + s.seconds, 0);

// How long a cut between two scenes takes, and a second canvas for the frame being left, made once per size.
const TRANSITION = 0.35;
let spareSheet = null;
function spare(w, h) {
  if (spareSheet?.width === w && spareSheet?.height === h) return spareSheet;
  if (typeof OffscreenCanvas !== "undefined") spareSheet = new OffscreenCanvas(w, h);
  else if (typeof document !== "undefined") spareSheet = Object.assign(document.createElement("canvas"), { width: w, height: h });
  else return null;
  return spareSheet;
}

export function sceneAt(scenes, t) {
  let start = 0;
  for (const scene of scenes) {
    if (t < start + scene.seconds || scene === scenes.at(-1)) return { scene, local: t - start, start };
    start += scene.seconds;
  }
}

function headline(ctx, text, theme, { w, cy, size, t, accent, cx = w / 2 }) {
  const fitted = block(ctx, text, w * 0.84, size);
  const { lines } = fitted;
  size = fitted.size;
  ctx.textAlign = "center";
  lines.forEach((l, i) => {
    const p = ease((t - i * 0.18) / 0.55);
    ctx.globalAlpha = p;
    ctx.fillStyle = i === lines.length - 1 && lines.length > 1 ? accent : theme.text;
    ctx.fillText(fit(ctx, l, w * 0.9), cx, cy + (i - (lines.length - 1) / 2) * size * 1.18 + (1 - p) * size);
  });
  ctx.globalAlpha = 1;
}

function pictogram(ctx, share, theme, accent, { x, y, side, t }) {
  const lit = Math.round(share * ease((t - 0.3) / 1.4));
  const gap = side / 10;
  for (let i = 0; i < 100; i++) {
    ctx.fillStyle = i < lit ? accent : theme.muted + "40";
    ctx.beginPath();
    ctx.arc(x + (i % 10 + 0.5) * gap, y + (Math.floor(i / 10) + 0.5) * gap, gap * 0.34, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function brandTheme(themeName, color) {
  const base = THEMES[themeName] ?? THEMES.aurora;
  const accent = color && !(base.light && color === "#35e0a1") ? color : base.series[0]; // default mint is unreadable on light
  return { accent, theme: { ...base, glow: [accent, base.glow[1]], series: [accent, ...base.series.slice(1)] } };
}

// Burned-in captions for the scenes whose narration is not already on screen.
function caption(ctx, text, theme, { w, h, unit }) {
  ctx.textAlign = "center";
  const { lines, size } = block(ctx, text, w * 0.84, unit * 0.036, { weight: 600 });
  const lh = size * 1.4;
  const top = h - unit * 0.11 - lines.length * lh;
  ctx.globalAlpha = 0.78;
  ctx.fillStyle = theme.bg[0];
  ctx.beginPath();
  ctx.roundRect(w * 0.05, top - unit * 0.015, w * 0.9, lines.length * lh + unit * 0.03, unit * 0.02);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = theme.text;
  lines.forEach((l, i) => ctx.fillText(fit(ctx, l, w * 0.86), w / 2, top + lh * (i + 0.72)));
}

// Where the client's product sits on the two brand scenes.
function product(ctx, image, { w, h, unit, scene, t }) {
  const wide = w > h;
  const box = scene === "cta" ? [w * 0.2, h * 0.12, w * 0.6, h * 0.4]
    : wide ? [w * 0.54, h * 0.14, w * 0.38, h * 0.7] : [w * 0.12, h * 0.42, w * 0.76, h * 0.44];
  const [x, y, bw, bh] = box;
  const s = Math.min(bw / image.width, bh / image.height);
  const pw = image.width * s, ph = image.height * s;
  const p = ease(t / 0.7);
  ctx.save();
  ctx.globalAlpha = p;
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = unit * 0.04;
  ctx.shadowOffsetY = unit * 0.02;
  ctx.drawImage(image, x + (bw - pw) / 2, y + (bh - ph) / 2 + (1 - p) * unit * 0.05, pw, ph);
  ctx.restore();
}

// ready-made styles for the sales-year story; the first is the default
export const SEASON_STYLES = { cinematic: ["Cinematic", cinematic, "Particles"], kinetic: ["Kinetic", kinetic, "Clean motion"], classic: ["Classic", classic, "Simple"], daylight: ["Daylight", drawDaylight, "Light"], ledger: ["Ledger", drawLedger, "Ruled paper"], blueprint: ["Blueprint", drawBlueprint, "Deep blue"], festive: ["Festive", drawFestive, "Marigold and red"] };

// Free exports of a sales-year video end on the "Made with DataViz AI" card; a paid, done-for-you video doesn't
// (issue 133). Videos of the shorter chart stories have no card yet.
export const endCard = (story, scenes, { paid = false } = {}) =>
  paid || !story?.season ? scenes : [...scenes, { type: "made-with", voice: "", text: "", seconds: MADE_WITH.seconds }];

export function drawAd(ctx, story, scenes, themeName, brand, t) {
  const { theme, accent } = brandTheme(themeName, brand.color);
  const { width: w, height: h } = ctx.canvas;
  const unit = Math.min(w, h);
  const { scene, local, start } = sceneAt(scenes, t);
  if (story.season) {
    const paint = (c, sc, lt) => {
      if (sc.type.startsWith("fact-") || sc.type.startsWith("hook-") || sc.type.startsWith("review-") || sc.type === "made-with") drawFact(c, story.season, sc, lt, { accent, brand, w, h, style: brand.style ?? "cinematic" });
      else (SEASON_STYLES[brand.style] ?? SEASON_STYLES.cinematic)[1](c, story.season, sc, lt, { accent, brand, w, h, pulse: brand.kicks ? pulseAt(brand.kicks, t) : 0 });
    };
    paint(ctx, scene, local);
    // the cut: the last frame of the scene before fades out while the accent sweeps across, carrying the eye to the
    // new fact (spec 023, section 4). Only where a second canvas can be made, so tests and the recorder see plain cuts.
    const index = scenes.indexOf(scene);
    if (index > 0 && local < TRANSITION && brand.transitions !== false) {
      const sheet = spare(w, h);
      if (sheet) {
        const before = scenes[index - 1], sctx = sheet.getContext("2d");
        sctx.save(); paint(sctx, before, before.seconds - 0.05); sctx.restore();
        const p = ease(local / TRANSITION);
        ctx.save();
        ctx.globalAlpha = 1 - p;
        ctx.drawImage(sheet, 0, 0);
        ctx.globalAlpha = 0.85 * (1 - p * p);
        ctx.fillStyle = accent;
        ctx.fillRect(-w * 0.2 + p * w * 1.3, 0, unit * 0.05, h);
        ctx.restore();
      }
    }
    ctx.fillStyle = accent;
    ctx.fillRect(0, h - 8, w * Math.min(1, t / adLength(scenes)), 8);
    return;
  }
  ctx.save();
  background(ctx, w, h, theme, t);
  if (brand.backdrop) {
    const zoom = 1.04 + 0.1 * Math.min(1, t / adLength(scenes));
    ctx.drawImage(brand.backdrop, ...coverRect(brand.backdrop.width, brand.backdrop.height, w, h, zoom), 0, 0, w, h);
    // scrim in the theme colour; heavier where figures must be read, lighter so footage shows
    const open = scene.type === "hook" || scene.type === "cta";
    ctx.globalAlpha = open ? (brand.backdrop.play ? 0.3 : 0.5) : 0.82;
    ctx.fillStyle = theme.bg?.[0] ?? theme.bg ?? "#070a12";
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
  }
  if (brand.backdrop && (scene.type === "hook" || scene.type === "cta")) {
    ctx.shadowColor = theme.bg[0]; // keeps the words readable over bright footage
    ctx.shadowBlur = unit * 0.025;
  }
  // small push-in per scene, so no frame is static
  const zoom = 1 + 0.035 * Math.min(1, local / scene.seconds);
  ctx.translate(w / 2, h / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-w / 2, -h / 2);

  if (scene.type === "hook") {
    if (!brand.product) headline(ctx, scene.text, theme, { w, cy: h / 2, size: unit * 0.11, t: local, accent });
    else {
      product(ctx, brand.product, { w, h, unit, scene: "hook", t: local });
      const wide = w > h;
      // wide: headline on the left, product on the right
      headline(ctx, scene.text, theme, { w: wide ? w * 0.52 : w, cx: wide ? w * 0.28 : w / 2, cy: wide ? h / 2 : h * 0.24, size: unit * 0.095, t: local, accent });
    }
  } else if (scene.type === "stat") {
    const item = story.items[story.highlight];
    const share = story.unit === "%" && item.value >= 0 && item.value <= 100;
    const landscape = w > h;
    const cx = share && landscape ? w * 0.3 : w / 2;
    const cy = share ? (landscape ? h * 0.52 : h * 0.27) : h * 0.48;
    ctx.textAlign = "center";
    ctx.fillStyle = accent;
    // sized from the final figure, so the number fits the frame and does not jump while counting
    block(ctx, fmt(item.value, story.unit), landscape && share ? w * 0.45 : w * 0.86, unit * (share ? 0.22 : 0.26), { max: 1 });
    ctx.fillText(fmt(tween(item.value, ease(local / 1.4)), story.unit), cx, cy);
    ctx.fillStyle = theme.text;
    ctx.font = font(unit * 0.065, 700);
    const label = block(ctx, item.label, landscape && share ? w * 0.45 : w * 0.86, unit * 0.065, { weight: 700, max: 2 });
    label.lines.forEach((l, i) => ctx.fillText(l, cx, cy + unit * 0.11 + i * label.size * 1.2));
    if (share) {
      const side = landscape ? h * 0.66 : w * 0.66;
      pictogram(ctx, item.value, theme, accent, { x: landscape ? w * 0.57 : (w - side) / 2, y: landscape ? (h - side) / 2 : h * 0.43, side, t: local });
    }
  } else if (scene.type === "chart") {
    const pad = unit * 0.08;
    ctx.textAlign = "left";
    ctx.fillStyle = theme.text;
    // the title starts below the bar Reels, Shorts and Status draw at the top (spec 024, Q1), at a size a phone can read
    const from = h > w * 1.6 ? h * 0.15 : h * 0.1;
    const { lines } = block(ctx, scene.text, w - pad * 2, unit * 0.072);
    lines.forEach((l, i) => ctx.fillText(l, pad, from + unit * 0.058 + i * unit * 0.085));
    const top = from + unit * 0.085 * lines.length + pad;
    CHARTS[story.chart](ctx, story, theme, { x: pad, y: top, w: w - pad * 2, h: h - top - pad * 2 - (brand.captions ? unit * 0.14 : 0) }, local * 1.3 + 0.8);
  } else if (scene.type === "insight") {
    headline(ctx, scene.text, theme, { w, cy: h / 2, size: unit * 0.085, t: local, accent });
  } else {
    if (brand.product) {
      product(ctx, brand.product, { w, h, unit, scene: "cta", t: local });
      if (brand.logo) { // the brand still signs off, under the button
        const s = Math.min((w * 0.3) / brand.logo.width, (h * 0.1) / brand.logo.height);
        ctx.drawImage(brand.logo, (w - brand.logo.width * s) / 2, h * 0.76, brand.logo.width * s, brand.logo.height * s);
      } else if (brand.name) {
        headline(ctx, brand.name, theme, { w, cy: h * 0.8, size: unit * 0.065, t: local, accent });
      }
    } else if (brand.logo) {
      const s = Math.min((w * 0.45) / brand.logo.width, (h * 0.18) / brand.logo.height);
      ctx.drawImage(brand.logo, (w - brand.logo.width * s) / 2, h * 0.22, brand.logo.width * s, brand.logo.height * s);
    } else if (brand.name) {
      headline(ctx, brand.name, theme, { w, cy: h * 0.34, size: unit * 0.1, t: local, accent });
    }
    ctx.font = font(unit * 0.066, 700);
    const width = Math.min(w * 0.82, ctx.measureText(scene.text).width + unit * 0.14);
    const pop = ease((local - 0.3) / 0.5);
    ctx.globalAlpha = pop;
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect((w - width) / 2, h * 0.56 + (1 - pop) * 40, width, unit * 0.14, unit * 0.07);
    ctx.fill();
    ctx.fillStyle = "#08110d";
    ctx.textAlign = "center";
    ctx.fillText(fit(ctx, scene.text, width - unit * 0.08), w / 2, h * 0.56 + unit * 0.093 + (1 - pop) * 40);
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  if (brand.captions && (scene.type === "chart" || (scene.type === "stat" && w <= h))) caption(ctx, scene.voice, theme, { w, h, unit });
  if (start > 0 && local < 0.3) {
    ctx.fillStyle = accent;
    ctx.fillRect(w * ease(local / 0.3), 0, w, h); // wipe between scenes
  }
  const total = adLength(scenes);
  ctx.fillStyle = accent;
  ctx.fillRect(0, h - 8, w * Math.min(1, t / total), 8);
  ctx.font = font(unit * 0.026, 600);
  ctx.textAlign = "left";
  ctx.fillStyle = theme.muted;
  if (scene.type !== "cta" && brand.name) ctx.fillText(brand.name, unit * 0.06, h - unit * 0.05);
  // the note sits above the progress bar when captions use the space over it
  if (scene.type === "chart" && story.note) ctx.fillText(story.note, unit * 0.06, h - unit * (brand.captions ? 0.02 : 0.09));
}
