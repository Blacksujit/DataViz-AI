import { useState } from "react";

export default function BackdropField({ s }) {
  const [description, setDescription] = useState("");
  return (
    <>
      <h2>Product</h2>
      <label>Product photo (plain background or transparent PNG)<input type="file" accept="image/*" disabled={s.busy} onChange={(e) => s.setProductFile(e.target.files[0])} /></label>
      {s.product && <button type="button" disabled={s.busy} onClick={s.clearProduct}>Remove product</button>}
      <small className="muted">Cut out in your browser and never uploaded. Its pixels are not redrawn by AI, so it stays the same product.</small>
      <h2>Backdrop</h2>
      <label>Your photo or video clip<input type="file" accept="image/*,video/mp4,video/webm" disabled={s.busy} onChange={(e) => s.setBackdropFile(e.target.files[0])} /></label>
      <label>Or describe a scene
        <input type="text" maxLength="200" value={description} disabled={s.busy} placeholder="Phones on a marble desk, morning light" onChange={(e) => setDescription(e.target.value)} />
      </label>
      <button type="button" disabled={s.busy || !description.trim()} onClick={() => s.generate(description.trim())}>Generate with AI</button>
      {s.backdrop && <button type="button" disabled={s.busy} onClick={s.clearBackdrop}>Remove backdrop</button>}
      <small className="muted">The description is sent to Hugging Face (Z-Image-Turbo). Your data and files are not. A clip from any video model works; your figures are drawn on top.</small>
    </>
  );
}
