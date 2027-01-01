#!/usr/bin/env node
// The command-line renderer (spec 034, issue 70): a sales file in, an MP4 out, with the studio's own engine and the
// same figure check that gates every download. Frames are drawn with @napi-rs/canvas and encoded by ffmpeg.
import { readFileSync, existsSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { spawn, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { parseArgs } from "node:util";
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";

// the engine makes a second canvas for cuts between scenes; give it one before it loads
globalThis.OffscreenCanvas ??= class { constructor(w, h) { return createCanvas(w, h); } };
const { buildStory } = await import("../src/engine/story.js");
const { planAd, adLength, drawAd, endCard, SEASON_STYLES } = await import("../src/engine/ad.js");
const { FORMATS, THEMES } = await import("../src/engine/render.js");
const { figureProblems } = await import("../src/engine/checks.js");

export const STYLES = Object.keys(SEASON_STYLES), SHAPES = Object.keys(FORMATS);

const HELP = `Usage: dataviz render <sales.csv> [options]

  --style <name>    ${Object.keys(SEASON_STYLES).join(", ")} (default kinetic)
  --shape <ratio>   ${Object.keys(FORMATS).join(", ")} (default 9:16)
  --out <file>      where to write the MP4 (default video.mp4)
  --brand <name>    your shop's name, spoken on the last scene
  --color <hex>     your brand colour (default #35e0a1)
  --lang <code>     en or hi (default en)
  --review          "Your year in one Reel", when the file has a year
  --fps <n>         frames a second (default 30)

The file is read on this computer; nothing is uploaded. Needs ffmpeg on the PATH, or its path in FFMPEG.
Exit codes: 0 made, 1 bad input, 2 a figure check failed, 3 ffmpeg failed.`;

// the video's own typeface, so text measures and wraps as it does in the studio
function loadFonts() {
  const require = createRequire(import.meta.url);
  let files;
  try { files = join(dirname(require.resolve("@fontsource-variable/archivo/package.json")), "files"); } catch { return; }
  for (const part of ["latin", "latin-ext", "vietnamese"]) {
    const file = join(files, `archivo-${part}-wght-normal.woff2`);
    if (existsSync(file)) GlobalFonts.registerFromPath(file, "Archivo Variable");
  }
}

export function plan(text, opts = {}) {
  let story;
  try { story = buildStory(text); } catch (e) { throw Object.assign(new Error(e.message), { code: 1 }); }
  if (!story) throw Object.assign(new Error("No story found in that file. It needs a date column and an amount column."), { code: 1 });
  const brand = { style: opts.style ?? "kinetic", name: opts.brand ?? "", cta: "", lines: {}, hook: "", insight: "", lang: opts.lang ?? "en", review: Boolean(opts.review), color: opts.color ?? "#35e0a1", captions: true };
  const scenes = endCard(story, planAd(story, brand), { paid: false });
  const problems = figureProblems(story, scenes, { generated: planAd(story, brand) });
  return { story, brand, scenes, problems, seconds: adLength(scenes) };
}

function ffmpegPath() {
  const path = process.env.FFMPEG || "ffmpeg";
  return spawnSync(path, ["-version"], { stdio: "ignore" }).status === 0 ? path : null;
}

export async function render(text, opts = {}) {
  const shape = opts.shape ?? "9:16", fps = Number(opts.fps ?? 30), out = opts.out ?? "video.mp4";
  if (!FORMATS[shape]) throw Object.assign(new Error(`Unknown shape ${shape}. Use ${Object.keys(FORMATS).join(", ")}.`), { code: 1 });
  if (!SEASON_STYLES[opts.style ?? "kinetic"]) throw Object.assign(new Error(`Unknown style ${opts.style}. Use ${Object.keys(SEASON_STYLES).join(", ")}.`), { code: 1 });
  if (!(fps >= 1 && fps <= 60)) throw Object.assign(new Error("--fps must be between 1 and 60."), { code: 1 });
  const { story, brand, scenes, problems, seconds } = plan(text, opts);
  if (problems.length) throw Object.assign(new Error(`Figure check failed: ${[...new Set(problems)].join(", ")} is not in your file.`), { code: 2 });
  const ffmpeg = ffmpegPath();
  if (!ffmpeg) throw Object.assign(new Error("ffmpeg was not found. Install it (https://ffmpeg.org/download.html) or set FFMPEG to its path."), { code: 3 });
  loadFonts();
  const [w, h] = FORMATS[shape];
  const canvas = createCanvas(w, h), ctx = canvas.getContext("2d");
  const enc = spawn(ffmpeg, ["-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${w}x${h}`, "-r", String(fps), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out], { stdio: ["pipe", "ignore", "pipe"] });
  let stderr = "";
  enc.stderr.on("data", (d) => { stderr += d; });
  const done = new Promise((resolve) => enc.on("close", resolve));
  // ffmpeg can stop early (a folder that doesn't exist, a full disk): stop drawing and report its own message
  let closed = false;
  enc.stdin.on("error", () => { closed = true; });
  enc.on("close", () => { closed = true; });
  const frames = Math.ceil(seconds * fps);
  for (let i = 0; i < frames && !closed; i++) {
    drawAd(ctx, story, scenes, THEMES[opts.theme] ? opts.theme : "aurora", brand, i / fps);
    const raw = Buffer.from(ctx.getImageData(0, 0, w, h).data.buffer);
    if (!enc.stdin.write(raw)) await new Promise((r) => { enc.stdin.once("drain", r); enc.once("close", r); });
  }
  enc.stdin.end();
  if ((await done) !== 0) throw Object.assign(new Error(`ffmpeg failed: ${stderr.trim().slice(0, 300)}`), { code: 3 });
  return { out, seconds, frames, scenes: scenes.length, rows: story.season?.rows ?? story.rows };
}

async function main(argv) {
  const { values, positionals } = parseArgs({ args: argv, allowPositionals: true, options: {
    style: { type: "string" }, shape: { type: "string" }, out: { type: "string" }, brand: { type: "string" }, color: { type: "string" },
    lang: { type: "string" }, review: { type: "boolean" }, fps: { type: "string" }, theme: { type: "string" }, help: { type: "boolean", short: "h" },
  } });
  const [command, file] = positionals;
  if (values.help || command !== "render" || !file) { console.log(HELP); return values.help ? 0 : 1; }
  if (!existsSync(file)) { console.error(`No file at ${file}.`); return 1; }
  if (/\.xlsx$/i.test(file)) { console.error("Save the sheet as CSV first; the command line reads CSV and TSV files."); return 1; }
  try {
    const made = await render(readFileSync(file, "utf8"), values);
    console.log(`Made ${made.out}: ${made.seconds.toFixed(1)} s, ${made.scenes} scenes. Every number is from your file.`);
    return 0;
  } catch (e) {
    console.error(e.message);
    return e.code ?? 1;
  }
}

// run as a command (directly or through npx's link), not when a test imports it
const self = () => { try { return realpathSync(process.argv[1]) === fileURLToPath(import.meta.url); } catch { return false; } };
if (self()) process.exitCode = await main(process.argv.slice(2));
