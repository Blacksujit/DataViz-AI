import { useState } from "react";

export default function BackdropField({ s }) {
  const [description, setDescription] = useState("");
  return (
    <>
      <h2>Backdrop</h2>
      <label>Your photo<input type="file" accept="image/*" disabled={s.busy} onChange={(e) => s.setBackdropFile(e.target.files[0])} /></label>
      <label>Or describe a scene
        <input type="text" maxLength="200" value={description} disabled={s.busy} placeholder="Phones on a marble desk, morning light" onChange={(e) => setDescription(e.target.value)} />
      </label>
      <button type="button" disabled={s.busy || !description.trim()} onClick={() => s.generate(description.trim())}>Generate with AI</button>
      {s.backdrop && <button type="button" disabled={s.busy} onClick={s.clearBackdrop}>Remove backdrop</button>}
      <small className="muted">The description is sent to Hugging Face (FLUX.1-schnell). Your data and photos are not.</small>
    </>
  );
}
