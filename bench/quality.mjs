// Spec 024 level Q: how good the videos look, measured on the scene recorder. node bench/quality.mjs [--json]
// Draws every scene of the 30 benchmark shops in every style and video shape, sampling each scene every 0.1 s.
import { buildStory } from "../src/engine/story.js";
import { planAd, drawAd, SEASON_STYLES } from "../src/engine/ad.js";
import { FORMATS } from "../src/engine/render.js";
import { recorder, required } from "../src/engine/checks.js";
import { FILES } from "./shops.mjs";

export const LIMITS = { holdSeconds: 1.2, keySize: 0.06, maxTexts: 8, motion: 0.5 };
// Meta's Reels guidance: keep key text below the top 14%, above the bottom 35% and 6% in from each side
export const SAFE = { top: 0.14, bottom: 0.35, side: 0.06 };

const STEP = 0.1;

function frame(story, scene, style, w, h, t) {
  const r = recorder();
  r.ctx.canvas = { width: w, height: h };
  drawAd(r.ctx, story, [scene], "aurora", { style, transitions: false, color: "#ffb020" }, t);
  return r;
}

// the texts that carry what the scene must say; for a scene with nothing required, the largest on screen
function keyTexts(texts, parts) {
  if (parts.length) return texts.filter((t) => parts.some((p) => t.text.toLowerCase().includes(String(p).toLowerCase())));
  const top = Math.max(0, ...texts.map((t) => t.size));
  return texts.filter((t) => t.size >= top * 0.8);
}

export function measureScene(story, scene, style, w, h) {
  const f = story.season, parts = required(scene.type, f).map(String);
  const frames = [];
  for (let t = 0; t < scene.seconds - 0.01; t += STEP) frames.push({ t, ...frame(story, scene, style, w, h, t) });
  const end = frame(story, scene, style, w, h, scene.seconds - 0.05);
  const has = (r) => {
    const said = r.texts.map((x) => x.text).join(" ").toLowerCase();
    return parts.length ? parts.every((p) => said.includes(p.toLowerCase())) : r.texts.length > 0;
  };
  const ready = frames.find(has);
  const hold = ready ? scene.seconds - ready.t : 0;
  const keys = keyTexts(end.texts, parts);
  const short = Math.min(w, h);
  // the end card's "every number from your rows" is a footnote by design: its size is judged by the headline
  const message = parts.filter((p) => !p.toLowerCase().startsWith("every number from"));
  const sized = keyTexts(end.texts, message);
  const keySize = sized.length ? Math.max(...sized.map((k) => k.h)) / short : 0;
  let unsafe = [];
  if (h > w) {
    const box = { x0: w * SAFE.side, x1: w * (1 - SAFE.side), y0: h * SAFE.top, y1: h * (1 - SAFE.bottom) };
    const inside = (k) => k.x >= box.x0 && k.x + k.w <= box.x1 && k.y >= box.y0 && k.y + k.h <= box.y1;
    // each thing the scene must say has to be readable inside the band at least once (a chart label may repeat it lower)
    unsafe = parts.length
      ? parts.filter((p) => !keys.some((k) => inside(k) && k.text.toLowerCase().includes(p.toLowerCase())))
      : keys.filter((k) => !inside(k)).map((k) => k.text);
  }
  const sig = (r) => JSON.stringify([r.texts.map((x) => [x.text, Math.round(x.x), Math.round(x.y), Math.round(x.size)]), r.boxes.map((b) => [Math.round(b.x), Math.round(b.y), Math.round(b.w), Math.round(b.h)])]);
  const early = frames.filter((x) => x.t <= scene.seconds * 0.6);
  let moved = 0;
  for (let i = 1; i < early.length; i++) moved += sig(early[i]) !== sig(early[i - 1]);
  const motion = early.length > 1 ? moved / (early.length - 1) : 0;
  // an axis or a month grid (four or more short labels of one size) reads as one thing, not twelve
  const rows = new Map();
  for (const x of end.texts) if (x.text.trim().length <= 3) {
    const k = Math.round(x.size);
    rows.set(k, (rows.get(k) ?? 0) + 1);
  }
  const axisLabels = [...rows.values()].filter((n) => n >= 4).reduce((a, n) => a + n, 0);
  const axes = [...rows.values()].filter((n) => n >= 4).length;
  return { hold, keySize, unsafe, texts: end.texts.length - axisLabels + axes, rawTexts: end.texts.length, motion };
}

export function run() {
  const rows = [];
  FILES.forEach((csv, file) => {
    const story = buildStory(csv);
    if (!story.season) return;
    const scenes = planAd(story, {});
    for (const style of Object.keys(SEASON_STYLES)) for (const [shape, [w, h]] of Object.entries(FORMATS)) {
      for (const scene of scenes) rows.push({ file, style, shape, scene: scene.type, ...measureScene(story, scene, style, w, h) });
    }
  });
  return rows;
}

export function summarize(rows) {
  const tall = rows.filter((r) => r.shape === "9:16");
  const checks = {
    Q1_safe_zone: { pass: tall.filter((r) => !r.unsafe.length).length, of: tall.length, fails: tall.filter((r) => r.unsafe.length) },
    Q2_time_to_read: { pass: rows.filter((r) => r.hold >= LIMITS.holdSeconds).length, of: rows.length, fails: rows.filter((r) => r.hold < LIMITS.holdSeconds) },
    Q3_key_size: { pass: rows.filter((r) => r.keySize >= LIMITS.keySize).length, of: rows.length, fails: rows.filter((r) => r.keySize < LIMITS.keySize) },
    Q4_crowding: { pass: rows.filter((r) => r.texts <= LIMITS.maxTexts).length, of: rows.length, fails: rows.filter((r) => r.texts > LIMITS.maxTexts) },
    Q5_motion: { pass: rows.filter((r) => r.motion >= LIMITS.motion).length, of: rows.length, fails: rows.filter((r) => r.motion < LIMITS.motion) },
  };
  // where each check fails most: count by scene type and by style
  const where = (fails, key) => Object.entries(fails.reduce((m, r) => ((m[r[key]] = (m[r[key]] ?? 0) + 1), m), {})).sort((a, b) => b[1] - a[1]).slice(0, 5);
  return Object.fromEntries(Object.entries(checks).map(([name, c]) => [name, {
    rate: +(c.pass / c.of).toFixed(3), pass: c.pass, of: c.of,
    byScene: where(c.fails, "scene"), byStyle: where(c.fails, "style"),
    example: c.fails[0] && { ...c.fails[0], hold: +c.fails[0].hold.toFixed(2), keySize: +c.fails[0].keySize.toFixed(3), motion: +c.fails[0].motion.toFixed(2) },
  }]));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const result = summarize(run());
  if (process.argv.includes("--json")) console.log(JSON.stringify(result, null, 2));
  else for (const [name, r] of Object.entries(result)) {
    console.log(`${name.padEnd(16)} ${(r.rate * 100).toFixed(1).padStart(5)}%  (${r.pass}/${r.of})`);
    if (r.pass < r.of) console.log(`  by scene: ${r.byScene.map(([k, n]) => `${k} ${n}`).join(", ")}\n  by style: ${r.byStyle.map(([k, n]) => `${k} ${n}`).join(", ")}\n  e.g. ${JSON.stringify(r.example)}`);
  }
}
