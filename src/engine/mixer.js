// The DJ mixer: composes a music track from the user's own numbers and mixes it with effects and voice.
// Everything is synthesised here, so there are no samples or songs to license.
import { sceneCues, VOICES } from "./sfx.js";
import { KITS } from "./samples.js";

export const RATE = 44100;
const TAU = 2 * Math.PI;
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
const noise = (i) => { const x = Math.sin(i * 78.233) * 43758.5453; return 2 * (x - Math.floor(x)) - 1; };
const median = (v) => [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)];
const total = (v) => v.reduce((a, b) => a + b, 0);

const MAJOR = { scale: [0, 2, 4, 7, 9], chords: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]] };
const MINOR = { scale: [0, 3, 5, 7, 10], chords: [[0, 3, 7], [8, 12, 15], [3, 7, 10], [10, 14, 17]] };

// What the data sounds like. A sharper peak plays faster, a better year plays major, and the melody is the
// series itself: one note per value, higher for more.
export function scoreFor({ values, before }) {
  const up = before ? total(values) >= total(before) : values.at(-1) >= values[0];
  const lift = Math.max(...values) / Math.max(median(values), 1e-9);
  const low = Math.min(...values), span = Math.max(...values) - low || 1;
  const mode = up ? MAJOR : MINOR;
  const root = [45, 43, 48, 50, 41][Math.abs(Math.round(total(values))) % 5];
  const melody = values.map((v) => {
    const step = Math.round(((v - low) / span) * 9);
    return root + 24 + 12 * Math.floor(step / 5) + mode.scale[step % 5];
  });
  const bpm = Math.round(92 + Math.min(34, Math.max(0, lift - 1) * 10));
  return { bpm, up, root, mode, melody, kit: !up ? "deep" : bpm >= 115 ? "club" : "bright" };
}

const INSTRUMENTS = {
  kick: [0.32, (x) => Math.sin(TAU * (46 * x + 3.4 * (1 - Math.exp(-x * 30)))) * Math.exp(-x * 11)],
  clap: [0.22, (x, i, s) => { const n = noise(i); s.low += (n - s.low) * 0.35; return (s.low - n * 0.15) * (Math.exp(-x * 24) + (x < 0.03 ? Math.exp(-((x % 0.01) * 400)) : 0)); }],
  hat: [0.07, (x, i, s) => { const n = noise(i), high = n - s.last; s.last = n; return 0.5 * high * Math.exp(-x * 70); }],
  bass: [0.5, (x, i, s, f) => { s.low += (((x * f) % 1) * 2 - 1 - s.low) * 0.06; return (s.low + 0.8 * Math.sin(TAU * f * x)) * Math.min(1, x * 200) * Math.exp(-x * 5); }],
  pluck: [0.6, (x, i, s, f) => (Math.sin(TAU * f * x + 2.2 * Math.exp(-x * 14) * Math.sin(TAU * 2 * f * x))) * Math.min(1, x * 400) * Math.exp(-x * 7)],
  pad: [3, (x, i, s, f, length) => {
    const raw = [0.996, 1, 1.004].reduce((a, d) => a + ((x * f * d) % 1) * 2 - 1, 0) / 3;
    s.low += (raw - s.low) * 0.05;
    return s.low * Math.min(1, x / 0.35, Math.max(0, length - x) / 0.35);
  }],
  riser: [1.6, (x, i, s, f, length) => { const k = (x / length) ** 2; s.low += (noise(i) - s.low) * (0.02 + 0.5 * k); return (s.low + 0.15 * Math.sin(TAU * (200 + 500 * k) * x)) * k; }],
};

// a recording played as an instrument voice; speed changes its pitch
const recorded = (data, speed = 1) => [data.length / speed / RATE, (x) => {
  const at = x * speed * RATE, i = Math.floor(at);
  return (data[i] ?? 0) + ((data[i + 1] ?? 0) - (data[i] ?? 0)) * (at - i);
}];

// Picks the recorded instrument for an event, falling back to the synthesised one.
function voiceFor(name, freq, kit, samples) {
  if (!samples) return INSTRUMENTS[name];
  if (name === "kick") return recorded(samples[kit.kick]);
  if (name === "clap") return recorded(samples[kit.snare]);
  if (name === "hat") return recorded(samples[kit.hat]);
  if (name === "pluck") return recorded(samples.tbd_highkey_c4, freq / hz(60));
  return INSTRUMENTS[name];
}

function bus(length) {
  return [new Float32Array(length), new Float32Array(length)];
}
function play(out, [seconds, sample], at, gain, { pan = 0, freq = 0, length = seconds } = {}) {
  const from = Math.round(at * RATE), state = { low: 0, last: 0 };
  const left = gain * Math.cos(((pan + 1) * Math.PI) / 4), right = gain * Math.sin(((pan + 1) * Math.PI) / 4);
  const count = Math.floor(Math.min(length, seconds) * RATE), release = Math.min(count, Math.round(0.02 * RATE));
  for (let i = 0; i < count && from + i < out[0].length; i++) {
    const v = sample(i / RATE, i, state, freq, length) * Math.min(1, i / 90, (count - i) / release);
    out[0][from + i] += v * left;
    out[1][from + i] += v * right;
  }
}

// Scenes set the arrangement: a sparse opening, the drop on the second scene, a full last scene. The beat grid
// restarts on every cut, so each cut lands on a downbeat.
export function arrange(scenes, data, { tempo, kit, drums = true, melody = true } = {}) {
  const auto = scoreFor(data), score = { ...auto, bpm: tempo || auto.bpm, kit: KITS[kit] ? kit : auto.kit }, beat = 60 / score.bpm, events = [];
  const add = (name, at, gain, options) => events.push({ name, at, gain, ...options });
  let start = 0, bar = 0, note = 0;
  scenes.forEach((scene, n) => {
    const end = start + scene.seconds, intro = n === 0, last = n === scenes.length - 1;
    for (let b = 0; start + b * beat < end - 0.05; b++) {
      const at = start + b * beat, chord = score.mode.chords[bar % 4];
      if (b % 4 === 0) {
        const length = Math.min(4 * beat, end - at);
        for (const [k, step] of chord.entries()) add("pad", at, intro ? 0.2 : 0.14, { freq: hz(score.root + 12 + step), pan: (k - 1) * 0.5, length });
      }
      if (!intro && drums) {
        add("kick", at, 0.75, { length: beat * 0.9 });
        if (b % 2 === 1) add("clap", at, 0.2, { length: beat * 0.9 });
        add("hat", at + beat / 2, 0.11, { pan: 0.3, length: beat * 0.4 });
      }
      if (!intro) add("bass", at + beat / 2, 0.28, { freq: hz(score.root - 12 + chord[0]), length: beat * 0.45 });
      // one note at a time, cut before the next, so the data melody stays clear
      if (melody) {
        add("pluck", at, intro ? 0.24 : 0.14, { freq: hz(score.melody[note % score.melody.length]), pan: note % 2 ? 0.3 : -0.3, length: beat * 0.85 });
        note++;
      }
      if (b % 4 === 3) bar++;
    }
    if (intro) add("riser", Math.max(start, end - 1.6), intro ? 0.4 : 0.22, { length: Math.min(1.6, scene.seconds) });
    start = end;
  });
  return { score, events, kicks: events.filter((e) => e.name === "kick").map((e) => e.at), seconds: start };
}

// 1 on a kick, falling to 0: lets the picture move with the music.
export const pulseAt = (kicks, t) => {
  const last = kicks.findLast((k) => k <= t);
  return last === undefined ? 0 : Math.exp(-(t - last) * 12);
};

// Every track comes out equally loud, whatever instruments the data picked.
function level(out, loudness, ceiling) {
  let power = 0;
  for (const side of out) for (const v of side) power += v * v;
  const gain = loudness / Math.max(Math.sqrt(power / (2 * out[0].length)), 1e-6);
  for (const side of out) for (let i = 0; i < side.length; i++) {
    const v = side[i] * gain, over = Math.abs(v) - 0.6;
    if (over > 0) side[i] = Math.sign(v) * (0.6 + (ceiling - 0.6) * Math.tanh(over / (ceiling - 0.6)));
    else side[i] = v;
  }
}

// voices: [{ at, seconds }] spoken stretches, under which the music drops.
export function mix(scenes, data, { effects = true, voices = [], samples, musicLevel = 1, effectsLevel = 1, ...choices } = {}) {
  const { score, events, kicks, seconds } = arrange(scenes, data, choices);
  const length = Math.ceil(seconds * RATE), music = bus(length), drums = bus(length), fx = bus(length);
  const kit = KITS[score.kit];
  for (const e of events) {
    const voice = voiceFor(e.name, e.freq, kit, samples);
    play(["kick", "clap", "hat"].includes(e.name) ? drums : music, voice, e.at, e.gain, samples && e.name !== "pad" && e.name !== "bass" && e.name !== "riser" ? { pan: e.pan } : e);
  }
  if (effects) {
    let start = 0;
    const real = samples && { whoosh: ["perc_swoosh", 0.35], boom: ["misc_cineboom", 0.4], pop: ["elec_chime", 0.2] };
    for (const scene of scenes) {
      let free = 0; // one effect of a kind at a time; the fast ticks and bricks are left to the drums
      for (const [name, at] of sceneCues(scene).filter(([n]) => n !== "tick" && n !== "brick").sort((a, b) => a[1] - b[1])) {
        if (at < free) continue;
        free = at + 0.45;
        const swap = real?.[name];
        play(fx, swap ? recorded(samples[swap[0]]) : VOICES[name], start + at, swap ? swap[1] : 0.4);
      }
      start += scene.seconds;
    }
  }
  const out = bus(length);
  let kick = -1;
  for (let i = 0; i < length; i++) {
    const t = i / RATE;
    while (kick + 1 < kicks.length && kicks[kick + 1] <= t) kick++;
    const pump = kick < 0 ? 1 : 1 - 0.35 * Math.exp(-(t - kicks[kick]) * 14); // music breathes around the kick
    const spoken = voices.some((v) => t > v.at - 0.15 && t < v.at + v.seconds + 0.2) ? 0.4 : 1;
    const fade = Math.min(1, t / 0.2, (seconds - t) / 0.5);
    for (const side of [0, 1]) out[side][i] = ((music[side][i] * pump + drums[side][i]) * spoken * musicLevel + fx[side][i] * effectsLevel) * fade;
  }
  level(out, 0.16 * Math.min(1.3, musicLevel), 0.89);
  return { left: out[0], right: out[1], rate: RATE, score };
}
