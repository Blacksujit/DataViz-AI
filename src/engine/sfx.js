// Sound effects for style 2, synthesised so there is nothing to license. Times match season-cinematic.js.
import { sentences } from "./season-render.js";

const RATE = 44100;
const noise = (i) => { const x = Math.sin(i * 12.9898) * 43758.5453; return 2 * (x - Math.floor(x)) - 1; };

// each voice: seconds long, and the sample at time x
const VOICES = {
  whoosh: [0.5, (x, i, s) => { s.low += (noise(i) - s.low) * (0.02 + 0.3 * Math.sin((Math.PI * x) / 0.5) ** 2); return 0.9 * s.low * Math.sin((Math.PI * x) / 0.5); }],
  boom: [0.7, (x, i) => 0.7 * Math.sin(2 * Math.PI * (48 * x + 9 * (1 - Math.exp(-x * 14)))) * Math.exp(-x * 6) + 0.25 * noise(i) * Math.exp(-x * 45)],
  tick: [0.04, (x) => 0.18 * Math.sin(2 * Math.PI * 1800 * x) * Math.exp(-x * 130)],
  pop: [0.12, (x) => 0.35 * Math.sin(2 * Math.PI * (500 * x + 2200 * x * x)) * Math.exp(-x * 32)],
  brick: [0.09, (x, i) => 0.3 * (Math.sin(2 * Math.PI * 210 * x) + 0.5 * noise(i)) * Math.exp(-x * 60)],
};

// When each sound starts, in seconds from the start of the scene.
export function sceneCues(scene) {
  const spoken = scene.spokenFor ?? scene.seconds - 0.6, parts = sentences(scene.voice);
  const total = parts.reduce((n, p) => n + p.length, 0);
  let next = 0.25;
  const at = parts.map((p) => { const start = next; next += (p.length / total) * spoken; return start; });
  const run = (name, from, count, gap) => Array.from({ length: count }, (_, i) => [name, from + i * gap]);
  if (scene.type === "season-hook") return [...run("tick", 0.55, 12, 0.05), ["boom", (at[1] ?? 2.4) + 0.35]];
  if (scene.type === "season-peak") return [["whoosh", 0], ...run("tick", 0.6, 14, 0.09), ["boom", 1.9], ["pop", at[1] ?? 2.5]];
  if (scene.type === "season-share") return [["whoosh", 0], ["whoosh", 0.4], ...run("tick", 1.45, 10, 0.09)];
  return [["whoosh", 0], ...[0, 1, 2].flatMap((c) => run("brick", 0.92 + c * 0.3, 6, 0.13)), ["boom", 2.2], ["pop", at[1] ?? 2.2]];
}

export function soundtrack(scenes) {
  const out = new Float32Array(Math.ceil(scenes.reduce((n, s) => n + s.seconds, 0) * RATE));
  let start = 0;
  for (const scene of scenes) {
    for (const [name, at] of sceneCues(scene)) {
      const [length, sample] = VOICES[name], state = { low: 0 }, from = Math.round((start + at) * RATE);
      for (let i = 0; i < length * RATE && from + i < out.length; i++) out[from + i] += sample(i / RATE, i, state);
    }
    start += scene.seconds;
  }
  for (let i = 0; i < out.length; i++) out[i] = Math.tanh(out[i]);
  return { samples: out, rate: RATE };
}
