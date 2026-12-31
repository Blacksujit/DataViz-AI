import { useState } from "react";
import BackdropField from "./BackdropField.jsx";
import Variants from "./Variants.jsx";
import { SAMPLES } from "./samples.js";
import { THEMES } from "../../engine/render.js";
import { numbersAreGrounded } from "../../engine/story.js";
import { MONTHS, shortFigure, seasonScript, unknownFigures } from "../../engine/season.js";
import { FREE_EXPORTS } from "../../engine/quota.js";

const Text = ({ label, value, onChange, ...props }) => (
  <label>{label}<input type="text" value={value} onChange={(e) => onChange(e.target.value)} {...props} /></label>
);

export function DataStep({ s, next }) {
  const [typed, setTyped] = useState("");
  const [over, setOver] = useState(false);
  const use = async (result) => { if (await result) next(); };
  return (
    <>
      <h1>What did your sales do?</h1>
      <p className="lede">Add the export and get a narrated video about it.</p>
      <div className={over ? "drop over" : "drop"}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); use(s.openFile(e.dataTransfer.files[0])); }}>
        <strong>Drop a CSV here</strong>
        <label className="btn primary">Choose file<input type="file" className="sr" accept=".csv,.tsv,.txt" disabled={s.busy} onChange={(e) => use(s.openFile(e.target.files[0]))} /></label>
        <small className="muted">A date column and an amount column give you the sales-year story. A product or category column adds a share scene. Read in your browser, never uploaded.</small>
      </div>
      <div className="row center-row">
        {Object.entries(SAMPLES).map(([name, text]) => <button type="button" key={name} disabled={s.busy} onClick={() => use(s.build(text))}>Sample: {name.toLowerCase()}</button>)}
      </div>
      <details>
        <summary>Or type a figure or paste a table</summary>
        <label>Sentence or CSV<textarea rows="5" spellCheck="false" value={typed} placeholder="Sales grew from 200 in 2024 to 450 in 2025" onChange={(e) => setTyped(e.target.value)} /></label>
        <button type="button" disabled={s.busy || !typed.trim()} onClick={() => use(s.build(typed))}>Use this</button>
      </details>
    </>
  );
}

function Findings({ f }) {
  const cards = [
    [`Peak month: ${MONTHS[f.peak]}`, `${shortFigure(f.value, f.unit)} in ${f.year}, ${f.multiple} times an average other month`],
    f.repeats && ["It repeats", `${MONTHS[f.peak]} ${f.year - 1} was also the peak`],
    f.category && [`Leader: ${f.category.top}`, `${f.category.share}% of all sales`],
  ].filter(Boolean);
  return (
    <>
      <ul className="facts">{cards.map(([title, detail]) => <li key={title}><strong>{title}</strong><span>{detail}</span></li>)}</ul>
      <small className="muted">Computed from {f.rows.toLocaleString("en")} rows of your file.</small>
    </>
  );
}

const BEATS = { "fact-best-week": "Best week", "hook-total": "Opening", "hook-question": "Opening", "fact-daily": "Daily rate", "fact-order": "Biggest order", "fact-top-seller": "Top seller", "fact-festival": "Festival", "fact-rising": "Rising star", "fact-streak": "Streak", "fact-milestone": "Milestone", "fact-hook": "Opening", "fact-two-peaks": "Two seasons", "fact-steady": "Steady year", "fact-yoy": "Year on year", "fact-best-day": "Best day", "fact-weekday": "Busiest weekday", "fact-action": "What to do", "season-hook": "Opening", "season-peak": "Peak month", "season-share": "Leader", "season-action": "What to do" };

export function StoryStep({ s, next }) {
  const { story, script, setScript, draft, set, busy } = s;
  const season = story.season;
  return (
    <>
      <h2>{season ? "What we found" : "Your story"}</h2>
      {season ? (
        <>
          <Findings f={season} />
          <h2>Voice script</h2>
          {Object.entries(seasonScript(season, script.lines)).map(([type, line]) => {
            const unknown = unknownFigures(line, season);
            return (
              <label key={type}>{BEATS[type]}
                <textarea rows="3" disabled={busy} value={script.lines?.[type] ?? line} onChange={(e) => setScript({ ...script, lines: { ...script.lines, [type]: e.target.value } })} />
                {unknown.length > 0 && <small className="error">Not in your data: {unknown.join(", ")}</small>}
                <select aria-label={`${BEATS[type]} length`} value={draft.longer?.[type] ?? 0} disabled={busy} onChange={(e) => set({ longer: { ...draft.longer, [type]: Number(e.target.value) } })}>
                  <option value="0">Normal length</option><option value="1">1 second longer</option><option value="2">2 seconds longer</option>
                </select>
              </label>
            );
          })}
        </>
      ) : (
        <>
          <Text label="Hook" value={script.hook} maxLength={90} disabled={busy} onChange={(hook) => setScript({ ...script, hook })} />
          <Text label="Takeaway" value={script.insight} maxLength={90} disabled={busy} onChange={(insight) => setScript({ ...script, insight })} />
          {s.canRewrite && <button type="button" disabled={busy} onClick={s.rewrite}>Rewrite hook with on-device AI</button>}
          <Variants s={s} />
        </>
      )}
      <Text label="Call to action" value={draft.cta} maxLength={40} disabled={busy} placeholder="See your own peak month" onChange={(cta) => set({ cta })} />
      <button type="button" className="primary" disabled={busy} onClick={next}>Next: style</button>
    </>
  );
}

// the mixer picks all of this from the data; anything here overrides it
function SoundControls({ s: { draft, set, busy } }) {
  const sound = draft.sound ?? {};
  const change = (patch) => set({ sound: { ...sound, ...patch } });
  return (
    <details>
      <summary>Adjust the music</summary>
      <label>Volume<input type="range" min="0.2" max="1.6" step="0.1" value={sound.level ?? 1} disabled={busy} onChange={(e) => change({ level: Number(e.target.value) })} /></label>
      <label>Drum kit
        <select value={sound.kit ?? ""} disabled={busy} onChange={(e) => change({ kit: e.target.value })}>
          <option value="">From the data</option><option value="club">Club</option><option value="bright">Bright</option><option value="deep">Deep</option>
        </select>
      </label>
      <label>Tempo
        <select value={sound.tempo ?? 0} disabled={busy} onChange={(e) => change({ tempo: Number(e.target.value) })}>
          <option value="0">From the data</option><option value="90">Slow (90)</option><option value="108">Medium (108)</option><option value="124">Fast (124)</option>
        </select>
      </label>
      <label className="check"><input type="checkbox" checked={sound.drums ?? true} disabled={busy} onChange={(e) => change({ drums: e.target.checked })} /> Drums</label>
      <label className="check"><input type="checkbox" checked={sound.melody ?? true} disabled={busy} onChange={(e) => change({ melody: e.target.checked })} /> Melody made from your numbers</label>
    </details>
  );
}

export function StyleStep({ s, next }) {
  const { draft, set, busy, story } = s;
  return (
    <>
      <h2>Brand</h2>
      <Text label="Name" value={draft.brand} maxLength={30} disabled={busy} placeholder="Your company" onChange={(brand) => set({ brand })} />
      <label>Accent colour<input type="color" value={draft.color} disabled={busy} onChange={(e) => set({ color: e.target.value })} /></label>
      <label>Logo<input type="file" accept="image/*" disabled={busy} onChange={(e) => s.setLogoFile(e.target.files[0])} /></label>
      {!story.season && (
        <>
          <div className="row">{Object.keys(THEMES).map((name) => <button type="button" key={name} disabled={busy} aria-pressed={draft.theme === name} onClick={() => set({ theme: name })}>{name}</button>)}</div>
          <details><summary>Product photo and backdrop</summary><BackdropField s={s} /></details>
        </>
      )}
      <h2>Sound</h2>
      <label>Voice
        <select value={draft.voice} disabled={busy} onChange={(e) => set({ voice: e.target.value })}>
          <option value="af_heart">Heart (female, US)</option><option value="am_michael">Michael (male, US)</option><option value="bf_emma">Emma (female, UK)</option><option value="">No voice</option>
        </select>
      </label>
      <small className="muted">The voice runs on your device. The first play downloads the model once: about 330 MB with a graphics chip, 90 MB without.</small>
      <label className="check"><input type="checkbox" checked={draft.music} disabled={busy} onChange={(e) => set({ music: e.target.checked })} /> Music under the voice</label>
      {draft.music && <SoundControls s={s} />}
      <label className="check"><input type="checkbox" checked={draft.captions} disabled={busy} onChange={(e) => set({ captions: e.target.checked })} /> Captions</label>
      <button type="button" disabled={busy} onClick={s.play}>Play with sound</button>
      <button type="button" className="primary" disabled={busy} onClick={next}>Next: export</button>
    </>
  );
}

export function ExportStep({ s }) {
  const { story, script, draft, set, busy } = s;
  const unknown = story.season
    ? Object.values(seasonScript(story.season, script.lines)).flatMap((line) => unknownFigures(line, story.season))
    : [script.hook, script.insight].filter((line) => !numbersAreGrounded(line, story));
  return (
    <>
      <h2>Check and export</h2>
      <p className={unknown.length ? "check-row error" : "check-row"}>{unknown.length ? "The script has a figure that is not in your data. Fix it in Story." : "Every figure in the script is in your data."}</p>
      <button type="button" className="primary" id="export" disabled={busy || s.freeLeft === 0} onClick={s.exportVideo}>Record video</button>
      {s.freeLeft !== null && <small className="muted">{s.freeLeft === 0 ? <>You've made your {FREE_EXPORTS} free videos this month. More open on the 1st, or <a href="/pricing">see Pricing</a>.</> : `${s.freeLeft} of ${FREE_EXPORTS} free videos left this month.`}</small>}
      <small className="muted">Recorded in your browser in real time. Keep this tab open and visible.</small>
      <button type="button" id="poster" disabled={busy} onClick={s.poster}>Download infographic (PNG)</button>
    </>
  );
}
