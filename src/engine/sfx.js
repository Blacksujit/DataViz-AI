// Sound effects for style 2, synthesised so there is nothing to license. Times match season-cinematic.js.
import { sentences } from "./season-render.js";

const noise = (i) => { const x = Math.sin(i * 12.9898) * 43758.5453; return 2 * (x - Math.floor(x)) - 1; };

// each voice: seconds long, and the sample at time x
export const VOICES = {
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
  if (scene.type === "fact-hook") return [...run("tick", 0.4, 10, 0.12), ["pop", (at[1] ?? 2) + 0.2]];
  if (scene.type === "fact-yoy" || scene.type === "fact-weekday") return [["whoosh", 0], ...run("tick", 0.8, 12, 0.1), ["pop", 2.1]];
  if (scene.type === "fact-best-day") return [["whoosh", 0], ...run("brick", 0.3, 10, 0.08), ["boom", 2.05]];
  if (scene.type === "fact-two-peaks") return [["whoosh", 0], ["boom", 1.6], ["boom", 2.0]];
  if (scene.type === "fact-best-week") return [["whoosh", 0], ...run("tick", 0.3, 12, 0.08), ["boom", 1.7]];
  if (scene.type === "fact-daily") return [["whoosh", 0], ...run("tick", 0.4, 16, 0.12)];
  if (scene.type === "fact-order") return [["whoosh", 0], ...run("brick", 0.3, 10, 0.14), ["pop", 1.9]];
  if (scene.type === "fact-top-seller") return [["whoosh", 0], ...run("tick", 0.5, 12, 0.2)];
  if (scene.type === "fact-festival") return [["whoosh", 0], ...run("brick", 0.3, 8, 0.1), ["boom", 1.6]];
  if (scene.type === "fact-rising") return [["whoosh", 0], ["whoosh", 0.8], ["pop", 2.9]];
  if (scene.type === "fact-streak") return [["whoosh", 0], ...run("pop", 0.8, 6, 0.18)];
  if (scene.type === "fact-milestone") return [["whoosh", 0], ...run("tick", 0.4, 14, 0.12), ["boom", 2.0]];
  if (scene.type === "fact-steady") return [["whoosh", 0], ...run("tick", 0.9, 12, 0.08)];
  return [["whoosh", 0], ...[0, 1, 2].flatMap((c) => run("brick", 0.92 + c * 0.3, 6, 0.13)), ["boom", 2.2], ["pop", at[1] ?? 2.2]];
}
