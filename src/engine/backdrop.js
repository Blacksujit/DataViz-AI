// Backdrop behind the ad. Generated or photographic pixels never carry a figure.
const SPACE = "black-forest-labs/FLUX.1-schnell";
const CLIENT = "https://cdn.jsdelivr.net/npm/@gradio/client@1/+esm";
const SIZES = { "9:16": [768, 1344], "16:9": [1344, 768], "1:1": [1024, 1024] };

// Source rectangle that fills a w×h frame (CSS "cover"), zoomed in by `zoom`.
export function coverRect(imageW, imageH, w, h, zoom = 1) {
  const scale = Math.max(w / imageW, h / imageH) * zoom;
  const sw = w / scale, sh = h / scale;
  return [(imageW - sw) / 2, (imageH - sh) / 2, sw, sh];
}

// Only the description leaves the browser. Uses the visitor's free ZeroGPU quota.
export async function generateBackdrop(description, format) {
  const { Client } = await import(/* @vite-ignore */ CLIENT);
  const [width, height] = SIZES[format] ?? SIZES["9:16"];
  try {
    const app = await Client.connect(SPACE);
    const prompt = `${description}. Advertising photograph, soft studio light, shallow depth of field, clean empty space, no text`;
    const { data } = await app.predict("/infer", { prompt, seed: 0, randomize_seed: true, width, height, num_inference_steps: 4 });
    const response = await fetch(data[0].url);
    if (!response.ok) throw new Error("the image could not be downloaded");
    return await createImageBitmap(await response.blob());
  } catch (error) {
    const reason = error?.message || error?.title || "the service did not answer";
    throw new Error(`Backdrop not generated: ${reason}. The free daily GPU quota may be used up; you can upload a photo instead.`);
  }
}
