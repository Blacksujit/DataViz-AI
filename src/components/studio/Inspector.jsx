import BackdropField from "./BackdropField.jsx";
import { THEMES } from "../../engine/render.js";

export default function Inspector({ s }) {
  const { draft, set, script, setScript, busy } = s;
  const text = (value, onChange, props) => <input type="text" value={value} disabled={busy} onChange={(e) => onChange(e.target.value)} {...props} />;
  return (
    <section className="side right">
      <h2>2. Script</h2>
      <label>Hook{text(script.hook, (hook) => setScript({ ...script, hook }), { maxLength: 90 })}</label>
      <label>Takeaway{text(script.insight, (insight) => setScript({ ...script, insight }), { maxLength: 90 })}</label>
      <label>Call to action{text(draft.cta, (cta) => set({ cta }), { maxLength: 40, placeholder: "Shop now" })}</label>
      {s.canRewrite && <button type="button" disabled={busy} onClick={s.rewrite}>Rewrite hook with on-device AI</button>}
      <h2>3. Brand</h2>
      <label>Name{text(draft.brand, (brand) => set({ brand }), { maxLength: 30, placeholder: "Brand name" })}</label>
      <div className="row">
        <input type="color" aria-label="Brand colour" value={draft.color} disabled={busy} onChange={(e) => set({ color: e.target.value })} />
        <div className="grow"><input type="file" accept="image/*" aria-label="Logo" disabled={busy} onChange={(e) => s.setLogoFile(e.target.files[0])} /></div>
      </div>
      <div className="row">{Object.keys(THEMES).map((name) => <button type="button" key={name} disabled={busy} aria-pressed={draft.theme === name} onClick={() => set({ theme: name })}>{name}</button>)}</div>
      <label>Format
        <select value={draft.format} disabled={busy} onChange={(e) => set({ format: e.target.value })}>
          <option value="9:16">Vertical 9:16</option><option value="16:9">Landscape 16:9</option><option value="1:1">Square 1:1</option>
        </select>
      </label>
      <BackdropField s={s} />
      <h2>4. Sound and export</h2>
      <label>Voice-over
        <select value={draft.voice} disabled={busy} onChange={(e) => set({ voice: e.target.value })}>
          <option value="">None</option><option value="af_heart">Female, US (AI, on device)</option><option value="am_michael">Male, US (AI, on device)</option><option value="bf_emma">Female, UK (AI, on device)</option>
        </select>
      </label>
      <label className="check"><input type="checkbox" checked={draft.music} disabled={busy} onChange={(e) => set({ music: e.target.checked })} /> Background music</label>
      <label className="check"><input type="checkbox" checked={draft.captions} disabled={busy} onChange={(e) => set({ captions: e.target.checked })} /> Captions on data scenes</label>
      <button type="button" disabled={busy || !s.story} onClick={s.play}>Play with sound</button>
      <button type="button" className="primary" id="export" disabled={busy || !s.story} onClick={s.exportVideo}>Download video</button>
      <button type="button" id="poster" disabled={busy || !s.story} onClick={s.poster}>Download infographic (PNG)</button>
    </section>
  );
}
