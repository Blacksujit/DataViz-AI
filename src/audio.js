// Narration (Kokoro-82M, runs in the browser) and a synthesized music bed. No files are uploaded.
const KOKORO = "https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm";
let model, context;

export const audioContext = () => (context ??= new AudioContext());

export async function synthesize(lines, voice, onStatus) {
  if (!model) {
    onStatus("Downloading the voice model (about 90 MB, first time only)…");
    const { KokoroTTS } = await import(KOKORO);
    model = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", { dtype: "q8", device: "wasm" });
  }
  const buffers = [];
  for (const [i, line] of lines.entries()) {
    onStatus(`Recording voice-over ${i + 1} of ${lines.length} on your device…`);
    const out = await model.generate(line, { voice });
    const buffer = audioContext().createBuffer(1, out.audio.length, out.sampling_rate);
    buffer.copyToChannel(out.audio, 0);
    buffers.push(buffer);
  }
  return buffers;
}

// Schedules music and narration; returns the audio track for recording and a stop function.
export function playSoundtrack(scenes, voices, { music = true, audible = true } = {}) {
  const ac = audioContext();
  ac.resume();
  const master = ac.createGain();
  const tape = ac.createMediaStreamDestination();
  master.connect(tape);
  if (audible) master.connect(ac.destination);
  const nodes = [];
  const t0 = ac.currentTime + 0.05;
  const total = scenes.reduce((sum, s) => sum + s.seconds, 0);
  if (music) {
    const chords = [[220, 261.6, 329.6], [174.6, 220, 261.6], [261.6, 329.6, 392], [196, 246.9, 293.7]];
    const level = voices?.length ? 0.025 : 0.055;
    for (let bar = 0; bar * 2 < total; bar++) {
      for (const [n, freq] of chords[bar % chords.length].entries()) {
        const osc = ac.createOscillator(), gain = ac.createGain();
        const at = t0 + bar * 2, end = t0 + Math.min(total, bar * 2 + 2);
        osc.type = n ? "sine" : "triangle";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0, at);
        gain.gain.linearRampToValueAtTime(level, at + 0.15);
        gain.gain.linearRampToValueAtTime(0, end);
        osc.connect(gain).connect(master);
        osc.start(at);
        osc.stop(end);
        nodes.push(osc);
      }
    }
  }
  let start = 0;
  scenes.forEach((scene, i) => {
    if (voices?.[i]) {
      const src = ac.createBufferSource();
      src.buffer = voices[i];
      src.connect(master);
      src.start(t0 + start + 0.25);
      nodes.push(src);
    }
    start += scene.seconds;
  });
  return {
    track: tape.stream.getAudioTracks()[0],
    stop: () => { nodes.forEach((n) => { try { n.stop(); } catch {} }); master.disconnect(); },
  };
}
