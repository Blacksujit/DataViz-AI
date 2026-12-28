// Records the canvas in real time with MediaRecorder. Nothing is uploaded.
const TYPES = ["video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm"];

export async function recordVideo(canvas, seconds, draw) {
  const type = TYPES.find((t) => window.MediaRecorder?.isTypeSupported(t));
  if (!type) throw new Error("This browser cannot record video. Try Chrome, Edge or Safari.");
  const stream = canvas.captureStream(30);
  const recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 8e6 });
  const chunks = [];
  recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const done = new Promise((resolve) => (recorder.onstop = resolve));
  draw(0);
  recorder.start();
  const start = performance.now();
  await new Promise((resolve) => {
    const tick = (now) => {
      const t = Math.max(0, (now - start) / 1000);
      draw(Math.min(t, seconds));
      t < seconds ? requestAnimationFrame(tick) : resolve();
    };
    requestAnimationFrame(tick);
  });
  recorder.stop();
  await done;
  stream.getTracks().forEach((track) => track.stop());
  return { blob: new Blob(chunks, { type }), extension: type.includes("mp4") ? "mp4" : "webm" };
}
