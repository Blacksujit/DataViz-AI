// Spec 024 level Q: how good the videos look, measured on the scene recorder. node bench/quality.mjs [--json]
// Draws every scene of the 30 benchmark shops in every style, video shape and caption setting, plus the shorter chart
// stories from the reading benchmark, sampling each scene every 0.1 s.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { buildStory } from "../src/engine/story.js";
import { planAd, drawAd, endCard, SEASON_STYLES } from "../src/engine/ad.js";
import { FORMATS } from "../src/engine/render.js";
import { recorder, required } from "../src/engine/checks.js";
import { isTall } from "../src/engine/season-render.js";
import { FILES } from "./shops.mjs";

export const LIMITS = { holdSeconds: 1.2, keySize: 0.06, maxTexts: 8, motionSeconds: 1 };
// Meta's Reels guidance: keep key text below the top 14%, above the bottom 35% and 6% in from each side
export const SAFE = { top: 0.14, bottom: 0.35, side: 0.06 };
export const CAPTIONS = [true, false];

const STEP = 0.1;

// The shorter chart stories: every input of the reading benchmark. The ones it expects to be refused are listed, and
// any other input that gives no story stops the benchmark, so none drops out unnoticed.
export const REFUSED = ["sentence-08", "sentence-09", "sentence-10", "reject-01", "reject-02", "reject-03", "reject-04"];
const READING = readFileSync(new URL("data.jsonl", import.meta.url), "utf8").trim().split("\n").map((l) => JSON.parse(l));
export const SHORT_STORIES = READING.filter((x) => !REFUSED.includes(x.id)).map((x) => {
  const story = buildStory(x.input);
  if (!story || story.season || !story.items?.length) throw new Error(`reading input ${x.id} gave no shorter story`);
  return story;
});

function frame(story, scene, style, w, h, t, captions) {
  const r = recorder();
  r.ctx.canvas = { width: w, height: h };
  drawAd(r.ctx, story, [scene], "aurora", { style, transitions: false, color: "#ffb020", captions }, t);
  return r;
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// a required part counts only as a whole token: "5" is not found inside "25" or "2025", "4" not inside "4.3"
export function says(text, part) {
  const re = new RegExp(`(?<![\\p{L}\\p{N}]|\\p{N}[.,])${escape(String(part))}(?![\\p{L}\\p{N}]|[.,]\\p{N})`, "iu");
  return re.test(text);
}

// The texts that carry a part. A part wrapped over two lines has no single carrier, so its pieces carry it.
function carrying(texts, part) {
  const whole = texts.filter((t) => says(t.text, part));
  if (whole.length) return whole;
  const p = String(part).toLowerCase();
  const pieces = texts.filter((t) => t.text.trim().length >= 4 && p.includes(t.text.trim().toLowerCase()));
  return says(pieces.map((t) => t.text).join(" "), part) ? pieces : [];
}

// Four or more short labels of one size that line up as an axis (one row of four or more) or a grid (rows of three or
// more that share columns) read as one item. Returns how many texts to take off the count.
// Only labels that are evenly spaced along their row count as one axis: a separate label that happens to share the
// size and baseline sits off the rhythm and still counts.
function evenRun(row) {
  const xs = [...row].sort((a, b) => a.x - b.x), mid = (t) => t.x + t.w / 2;
  let best = xs.slice(0, 1);
  for (let i = 0; i < xs.length - 1; i++) {
    const gap = mid(xs[i + 1]) - mid(xs[i]), run = [xs[i], xs[i + 1]];
    for (let j = i + 2; j < xs.length && Math.abs(mid(xs[j]) - mid(run.at(-1)) - gap) <= gap * 0.15; j++) run.push(xs[j]);
    if (gap > 0 && run.length > best.length) best = run;
  }
  return best;
}
export function latticeDiscount(texts) {
  const groups = new Map();
  for (const t of texts) if (t.text.trim().length <= 3) groups.set(Math.round(t.size), [...(groups.get(Math.round(t.size)) ?? []), t]);
  let discount = 0;
  for (const labels of groups.values()) {
    const rows = new Map();
    for (const t of labels) rows.set(Math.round(t.y), [...(rows.get(Math.round(t.y)) ?? []), t]);
    const runs = [...rows.values()].map(evenRun).filter((r) => r.length >= 3);
    const cols = (r) => new Set(r.map((t) => Math.round(t.x + t.w / 2)));
    const axis = runs.filter((r) => r.length >= 4);
    // a grid: rows of three or more, each sharing at least two columns with the first
    const grid = runs.length >= 2 && runs.slice(1).every((r) => [...cols(r)].filter((x) => cols(runs[0]).has(x)).length >= 2) ? runs : [];
    const members = new Set([...axis.flat(), ...grid.flat()]);
    if (members.size >= 4) discount += members.size - 1;
  }
  return discount;
}

export function measureScene(story, scene, style, w, h, captions = true) {
  const f = story.season;
  const frames = [];
  for (let t = 0; t < scene.seconds - 0.01; t += STEP) frames.push({ t, ...frame(story, scene, style, w, h, t, captions) });
  const end = frame(story, scene, style, w, h, scene.seconds - 0.05, captions);
  frames.push({ t: scene.seconds - 0.05, ...end });
  // the parts a scene must show; for a scene with nothing required, the largest texts on its last frame
  const needed = f ? required(scene.type, f).map(String) : [];
  const top = Math.max(0, ...end.texts.map((x) => x.size));
  const parts = needed.length ? needed : end.texts.filter((x) => x.size >= top * 0.8).map((x) => x.text);
  const ready = (r) => parts.length > 0 && parts.every((p) => carrying(r.texts, p).length);

  // Q2: the longest stretch in which every part stays on screen; a stretch that lasts to the end runs to the scene's end
  let hold = 0, from = null;
  frames.forEach((x, i) => {
    if (ready(x)) { from ??= x.t; if (i === frames.length - 1) hold = Math.max(hold, scene.seconds - from); }
    else if (from !== null) { hold = Math.max(hold, x.t - from); from = null; }
  });

  // Q3: the largest text carrying the message; the end card's "every number from your rows" is a footnote by design
  const short = Math.min(w, h);
  const message = needed.filter((p) => !p.toLowerCase().startsWith("every number from"));
  const sized = message.length ? message.flatMap((p) => carrying(end.texts, p)) : end.texts.filter((x) => x.size >= top * 0.8);
  const keySize = sized.length ? Math.max(...sized.map((k) => k.h)) / short : 0;

  // Q1: on every sampled frame where a part is shown, one copy of it is inside the band (a chart label may repeat it
  // lower down). Every frame is checked, so text that starts under a bar and moves into the band still fails.
  let unsafe = [];
  if (isTall(w, h)) {
    const box = { x0: w * SAFE.side, x1: w * (1 - SAFE.side), y0: h * SAFE.top, y1: h * (1 - SAFE.bottom) };
    const inside = (k) => k.x >= box.x0 && k.x + k.w <= box.x1 && k.y >= box.y0 && k.y + k.h <= box.y1;
    const bad = new Set();
    for (const x of frames) for (const p of parts) {
      const copies = carrying(x.texts, p);
      // a part wrapped over lines is a set of pieces, and every piece has to be inside
      const whole = copies.filter((k) => says(k.text, p));
      const ok = whole.length ? whole.some(inside) : copies.every(inside);
      if (copies.length && !ok) bad.add(p);
    }
    unsafe = [...bad];
  }

  // Q4: texts on the last frame, with an axis or month grid counted once
  const texts = end.texts.length - latticeDiscount(end.texts);

  // Q5: for how long the picture changes in the first 60% of the scene. The picture is every mark but text, less the
  // progress bar along the bottom edge; a scene with no marks but text (a headline card) is judged by its text.
  // Left out: marks under 10% opacity (they cannot be seen), full-frame fills and lines that cross the whole frame
  // (the background and its drifting grid), and the progress bar.
  const span = (k) => { const xs = k.g.filter((_, i) => i % 2 === 0), ys = k.g.filter((_, i) => i % 2 === 1); return [Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)]; };
  const background = (k) => (k.kind === "rect" && k.g[2] >= w * 0.9 && k.g[3] >= h * 0.9) || (k.kind === "stroke" && k.g.length >= 4 && (span(k)[0] >= w * 0.9 || span(k)[1] >= h * 0.9));
  const picture = (r) => r.marks.filter((k) => k.alpha >= 0.1 && !background(k) && !(k.kind === "rect" && k.g[1] >= h - 9 && k.g[3] <= 8));
  // to half a pixel: a slow push-in moves text less than a pixel a step, and the eye still sees it move
  const half = (n) => Math.round(n * 2) / 2;
  const words = (r) => JSON.stringify(r.texts.map((x) => [x.text, half(x.x), half(x.y), half(x.size)]));
  const early = frames.filter((x) => x.t <= scene.seconds * 0.6);
  const hasPicture = early.some((x) => picture(x).length);
  const sig = (r) => (hasPicture ? JSON.stringify(picture(r)) : words(r));
  let moved = 0;
  for (let i = 1; i < early.length; i++) moved += sig(early[i]) !== sig(early[i - 1]);
  const motion = moved * STEP;
  return { hold, keySize, unsafe, texts, rawTexts: end.texts.length, motion };
}

export function run() {
  const rows = [];
  const shapes = Object.entries(FORMATS);
  FILES.forEach((csv, file) => {
    const story = buildStory(csv);
    if (!story.season) throw new Error(`benchmark shop ${file} gave no sales-year story`);
    const scenes = planAd(story, {});
    for (const style of Object.keys(SEASON_STYLES)) for (const [shape, [w, h]] of shapes) for (const captions of CAPTIONS) {
      for (const scene of scenes) rows.push({ set: "shops", file, style, shape, captions, scene: scene.type, ...measureScene(story, scene, style, w, h, captions) });
    }
  });
  // the "Made with DataViz AI" card on free exports (issue 133), after every shop's video
  FILES.forEach((csv, file) => {
    const story = buildStory(csv);
    const scene = endCard(story, []).at(-1);
    for (const style of Object.keys(SEASON_STYLES)) for (const [shape, [w, h]] of shapes) for (const captions of CAPTIONS) {
      rows.push({ set: "end-card", file, style, shape, captions, scene: scene.type, ...measureScene(story, scene, style, w, h, captions) });
    }
  });
  // year in review (spec 030): its own opener and end card, in every style, shape and caption setting
  FILES.forEach((csv, file) => {
    const story = buildStory(csv);
    const scenes = planAd(story, { review: true }).filter((scene) => scene.type.startsWith("review-"));
    for (const style of Object.keys(SEASON_STYLES)) for (const [shape, [w, h]] of shapes) for (const captions of CAPTIONS) {
      for (const scene of scenes) rows.push({ set: "review", file, style, shape, captions, scene: scene.type, ...measureScene(story, scene, style, w, h, captions) });
    }
  });
  SHORT_STORIES.forEach((story, file) => {
    for (const [shape, [w, h]] of shapes) for (const captions of CAPTIONS) for (const scene of planAd(story, {})) {
      rows.push({ set: "short", file, style: "chart", shape, captions, scene: scene.type, ...measureScene(story, scene, "cinematic", w, h, captions) });
    }
  });
  return rows;
}

export function summarize(rows) {
  const tall = rows.filter((r) => r.shape === "9:16");
  const check = (set, ok) => ({ pass: set.filter(ok).length, of: set.length, fails: set.filter((r) => !ok(r)) });
  const checks = {
    // captions are judged apart (spec 024, Q6 in the log): Q1 is about the scene's own text
    Q1_safe_zone: check(tall.filter((r) => !r.captions), (r) => !r.unsafe.length),
    Q2_time_to_read: check(rows, (r) => r.hold >= LIMITS.holdSeconds),
    Q3_key_size: check(rows, (r) => r.keySize >= LIMITS.keySize),
    Q4_crowding: check(rows, (r) => r.texts <= LIMITS.maxTexts),
    // the caption box moves with the voice, not the picture, so motion is judged without captions
    Q5_motion: check(rows.filter((r) => !r.captions), (r) => r.motion >= LIMITS.motionSeconds),
  };
  const where = (fails, key) => Object.entries(fails.reduce((m, r) => ((m[r[key]] = (m[r[key]] ?? 0) + 1), m), {})).sort((a, b) => b[1] - a[1]).slice(0, 5);
  return Object.fromEntries(Object.entries(checks).map(([name, c]) => [name, {
    rate: c.of ? +(c.pass / c.of).toFixed(3) : 0, pass: c.pass, of: c.of,
    byScene: where(c.fails, "scene"), byStyle: where(c.fails, "style"),
    example: c.fails[0] && { ...c.fails[0], hold: +c.fails[0].hold.toFixed(2), keySize: +c.fails[0].keySize.toFixed(3), motion: +c.fails[0].motion.toFixed(2) },
  }]));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const rows = run(), result = summarize(rows);
  // fail when any check falls below its floor in bench/baseline.json (spec 028)
  const floor = JSON.parse(readFileSync(new URL("baseline.json", import.meta.url), "utf8")).look;
  // compared on the exact counts, not the rounded rate
  const low = Object.entries(floor).filter(([name, min]) => !result[name]?.of || result[name].pass / result[name].of < min);
  if (low.length) process.exitCode = 1;
  if (low.length && !process.argv.includes("--json")) console.log(`FAIL: below the floor in bench/baseline.json: ${low.map(([n]) => n).join(", ")}`);
  if (process.argv.includes("--json")) console.log(JSON.stringify(result, null, 2));
  else {
    console.log(`${rows.length} scenes: ${rows.filter((r) => r.set === "shops").length} from the 30 shops, ${rows.filter((r) => r.set === "short").length} from ${SHORT_STORIES.length} shorter stories`);
    for (const [name, r] of Object.entries(result)) {
      console.log(`${name.padEnd(16)} ${(r.rate * 100).toFixed(1).padStart(5)}%  (${r.pass}/${r.of})`);
      if (r.pass < r.of) console.log(`  by scene: ${r.byScene.map(([k, n]) => `${k} ${n}`).join(", ")}\n  by style: ${r.byStyle.map(([k, n]) => `${k} ${n}`).join(", ")}\n  e.g. ${JSON.stringify(r.example)}`);
    }
  }
}
