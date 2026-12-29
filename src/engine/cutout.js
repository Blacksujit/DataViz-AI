// Product cutout without a model: removes a plain background by flood fill from the edges.
// The product's own colour values are never changed, so it looks the same in every scene.
const TOLERANCE = 28; // per-channel distance from the background colour

const median = (a) => a.sort((x, y) => x - y)[a.length >> 1];

// Clears the background's alpha in place. Returns the box that is left, or throws if the photo cannot be cut.
export function cutBackground(data, w, h) {
  const edge = [];
  for (let x = 0; x < w; x++) edge.push(x, (h - 1) * w + x);
  for (let y = 1; y < h - 1; y++) edge.push(y * w, y * w + w - 1);

  if (edge.filter((p) => data[p * 4 + 3] < 8).length < edge.length / 2) { // not already transparent
    const bg = [0, 1, 2].map((c) => median(edge.map((p) => data[p * 4 + c])));
    const like = (p) => [0, 1, 2].every((c) => Math.abs(data[p * 4 + c] - bg[c]) <= TOLERANCE);
    const plain = edge.filter(like);
    if (plain.length < edge.length * 0.7) throw new Error("Use a photo on a plain background, or a transparent PNG.");
    const seen = new Uint8Array(w * h);
    const stack = [...plain];
    plain.forEach((p) => (seen[p] = 1));
    while (stack.length) {
      const p = stack.pop();
      data[p * 4 + 3] = 0;
      const x = p % w;
      for (const n of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) {
        if (n >= 0 && n < w * h && !seen[n] && like(n)) { seen[n] = 1; stack.push(n); }
      }
    }
  }

  let left = w, top = h, right = -1, bottom = -1, kept = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (data[(y * w + x) * 4 + 3] < 8) continue;
    kept++;
    left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y);
  }
  if (kept < w * h * 0.02) throw new Error("No product found: it may be the same colour as the background.");
  return { x: left, y: top, width: right - left + 1, height: bottom - top + 1 };
}

export async function cutoutProduct(file) {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const box = cutBackground(pixels.data, canvas.width, canvas.height);
  ctx.putImageData(pixels, 0, 0);
  return createImageBitmap(canvas, box.x, box.y, box.width, box.height);
}
