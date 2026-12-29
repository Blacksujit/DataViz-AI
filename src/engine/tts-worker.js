// Runs the voice model off the main thread so the page stays responsive.
import { KokoroTTS } from "https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm";

let model;

onmessage = async ({ data: { lines, voice } }) => {
  try {
    if (!model) {
      postMessage({ status: "Downloading the voice model (about 90 MB, first time only)…" });
      model = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", { dtype: "q8", device: "wasm" });
    }
    const clips = [];
    for (const [i, line] of lines.entries()) {
      postMessage({ status: `Generating voice line ${i + 1} of ${lines.length} on your device. The first time can take a few minutes…` });
      const out = await model.generate(line, { voice });
      clips.push({ samples: out.audio, rate: out.sampling_rate });
    }
    postMessage({ clips });
  } catch (error) {
    postMessage({ error: error.message });
  }
};
