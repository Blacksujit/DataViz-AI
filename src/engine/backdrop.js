// Backdrop behind the ad. Generated or photographic pixels never carry a figure.
// Plain REST calls: the Gradio JS client sends credentials, which the Space's CORS policy rejects.
const API = "https://black-forest-labs-flux-1-schnell.hf.space/gradio_api/call/infer";
const SIZES = { "9:16": [768, 1344], "16:9": [1344, 768], "1:1": [1024, 1024] };

// Source rectangle that fills a w×h frame (CSS "cover"), zoomed in by `zoom`.
export function coverRect(imageW, imageH, w, h, zoom = 1) {
  const scale = Math.max(w / imageW, h / imageH) * zoom;
  const sw = w / scale, sh = h / scale;
  return [(imageW - sw) / 2, (imageH - sh) / 2, sw, sh];
}

// Only the description leaves the browser. Uses the visitor's free ZeroGPU quota.
export async function generateBackdrop(description, format) {
  const [width, height] = SIZES[format] ?? SIZES["9:16"];
  const prompt = `${description}. Advertising photograph, soft studio light, shallow depth of field, clean empty space, no text`;
  try {
    const queued = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: [prompt, 0, true, width, height, 4] }),
    });
    if (!queued.ok) throw new Error(`the service answered ${queued.status}`);
    const { event_id } = await queued.json();
    const url = resultUrl(await (await fetch(`${API}/${event_id}`)).text());
    const response = await fetch(url);
    if (!response.ok) throw new Error("the image could not be downloaded");
    return await createImageBitmap(await response.blob());
  } catch (error) {
    throw new Error(`Backdrop not generated: ${error.message}. The free daily GPU quota may be used up; you can upload a photo instead.`);
  }
}

// The result arrives as server-sent events; "complete" carries the image, "error" the reason.
export function resultUrl(stream) {
  const match = stream.match(/event: complete\r?\ndata: (.+)/);
  const url = match && JSON.parse(match[1])[0]?.url;
  if (!url) throw new Error("the model returned no image");
  return url;
}
