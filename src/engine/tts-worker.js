// Runs the voice model off the main thread so the page stays responsive.
import { spoken } from "./season.js";
import { isPhone } from "./device.js";

const PAUSE = 0.28; // seconds between sentences

// loaded from the CDN at run time; the bundler must leave the address alone
const KOKORO = "https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm";

let model;

onmessage = async ({ data: { lines, voice, speed = 1 } }) => {
  try {
    if (!model) {
      const { KokoroTTS } = await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ KOKORO);
      postMessage({ status: "Downloading the voice model (about 90 MB, first time only)…" });
      // the graphics chip is many times faster but needs the full-precision weights (about 330 MB),
      // too big a download for a phone, which gets the 8-bit model on its processor instead
      const gpu = isPhone(navigator.userAgent) ? null : await navigator.gpu?.requestAdapter().catch(() => null);
      if (gpu) postMessage({ status: "Downloading the voice model for your graphics chip (about 330 MB, first time only)…" });
      const load = (device, dtype) => KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", { device, dtype });
      model = gpu ? await load("webgpu", "fp32").catch(() => load("wasm", "q8")) : await load("wasm", "q8");
    }
    const clips = [];
    for (const [i, line] of lines.entries()) {
      postMessage({ status: `Generating voice line ${i + 1} of ${lines.length} on your device. The first time can take a few minutes…` });
      const parts = [];
      for (const sentence of spoken(line)) parts.push(await model.generate(sentence, { voice, speed }));
      if (!parts.length) parts.push(await model.generate(line, { voice, speed }));
      const rate = parts[0].sampling_rate, gap = Math.round(PAUSE * rate);
      const samples = new Float32Array(parts.reduce((n, p) => n + p.audio.length, gap * (parts.length - 1)));
      parts.reduce((at, p) => { samples.set(p.audio, at); return at + p.audio.length + gap; }, 0);
      clips.push({ samples, rate });
    }
    postMessage({ clips });
  } catch (error) {
    postMessage({ error: error.message });
  }
};
