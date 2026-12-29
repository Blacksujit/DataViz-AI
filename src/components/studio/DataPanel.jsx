import { SAMPLES } from "./samples.js";

export default function DataPanel({ s }) {
  return (
    <section className="side">
      <h2>1. Data</h2>
      <label>Sentence or CSV<textarea rows="8" spellCheck="false" disabled={s.busy} value={s.draft.data} onChange={(e) => s.set({ data: e.target.value })} /></label>
      <div className="row">{Object.entries(SAMPLES).map(([name, text]) => <button type="button" key={name} disabled={s.busy} onClick={() => s.build(text)}>{name}</button>)}</div>
      <small className="muted">Percent sentences, “grew from 200 in 2024 to 450 in 2025”, or a CSV. $, ₹, €, £, k, M, lakh and crore are read.</small>
      <label>Open a CSV<input type="file" accept=".csv,.tsv,.txt" disabled={s.busy} onChange={(e) => s.openFile(e.target.files[0])} /></label>
      <button type="button" className="primary" disabled={s.busy} onClick={() => s.build()}>Create ad</button>
      <p id="status" role="status" className={s.status.error ? "error" : ""}>{s.status.text}</p>
      {s.progress !== null && <progress max="1" value={s.progress} />}
    </section>
  );
}
