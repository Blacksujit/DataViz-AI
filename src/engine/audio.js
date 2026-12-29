// Narration (Kokoro-82M, runs in the browser) and music composed from the data by the mixer. No files are uploaded.
import { mix } from "./mixer.js";
import { loadSamples } from "./samples.js";

let samples;
// call before playing; without the recordings the mixer falls back to synthesised instruments
export const loadInstruments = async () => { try { samples ??= await loadSamples(); } catch {} };
let worker, context;
const spoken = new Map(); // voice + line -> clip, so editing one line regenerates only that line

export const audioContext = () => (context ??= new AudioContext());

export async function synthesize(lines, voice, onStatus) {
  const missing = lines.filter((line) => !spoken.has(`${voice}|${line}`));
  if (missing.length) {
    const clips = await generate(missing, voice, onStatus);
    missing.forEach((line, i) => spoken.set(`${voice}|${line}`, clips[i]));
  }
  return lines.map((line) => spoken.get(`${voice}|${line}`));
}

function generate(lines, voice, onStatus) {
  worker ??= new Worker(new URL("./tts-worker.js", import.meta.url), { type: "module" });
  return new Promise((resolve, reject) => {
    const fail = (message) => {
      worker.terminate();
      worker = null;
      reject(new Error(message));
    };
    worker.onerror = () => fail("the voice model could not load");
    worker.onmessage = ({ data }) => {
      if (data.status) return onStatus(data.status);
      if (data.error) return fail(data.error);
      resolve(data.clips.map(({ samples, rate }) => {
        const buffer = audioContext().createBuffer(1, samples.length, rate);
        buffer.copyToChannel(samples, 0);
        return buffer;
      }));
    };
    worker.postMessage({ lines, voice });
  });
}

// Schedules music and narration; returns the audio track for recording and a stop function.
export function playSoundtrack(scenes, voices, { music = true, audible = true, data, sound = {} } = {}) {
  const ac = audioContext();
  ac.resume();
  const master = ac.createGain();
  const tape = ac.createMediaStreamDestination();
  master.connect(tape);
  if (audible) master.connect(ac.destination);
  const bed = ac.createGain(); // music runs through here so it can drop under the voice
  bed.connect(master);
  const nodes = [];
  const t0 = ac.currentTime + 0.05;
  if (music && data) {
    // the studio's pictures have their own timing, so it takes the music without the style 2 effects
    const { left, right, rate } = mix(scenes, data, { effects: false, samples, tempo: sound.tempo, kit: sound.kit, drums: sound.drums, melody: sound.melody });
    const buffer = ac.createBuffer(2, left.length, rate), src = ac.createBufferSource(), level = ac.createGain();
    buffer.copyToChannel(left, 0);
    buffer.copyToChannel(right, 1);
    src.buffer = buffer;
    level.gain.value = 0.5 * (sound.level ?? 1);
    src.connect(level).connect(bed);
    src.start(t0);
    nodes.push(src);
  }
  let start = 0;
  scenes.forEach((scene, i) => {
    if (voices?.[i]) {
      const src = ac.createBufferSource();
      src.buffer = voices[i];
      src.connect(master);
      src.start(t0 + start + 0.25);
      const from = t0 + start + 0.1, to = t0 + start + 0.25 + voices[i].duration;
      bed.gain.setValueAtTime(1, from);
      bed.gain.linearRampToValueAtTime(0.3, from + 0.15);
      bed.gain.setValueAtTime(0.3, to);
      bed.gain.linearRampToValueAtTime(1, to + 0.3);
      nodes.push(src);
    }
    start += scene.seconds;
  });
  return {
    track: tape.stream.getAudioTracks()[0],
    stop: () => { nodes.forEach((n) => { try { n.stop(); } catch {} }); master.disconnect(); },
  };
}
