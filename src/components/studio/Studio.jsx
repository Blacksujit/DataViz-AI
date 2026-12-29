// Start screen, then an editor: tools on the left, the video in the middle, its scenes underneath.
// The editor stays mounted so the canvas is never lost.
import { useMemo, useState } from "react";
import Frame from "../Frame.jsx";
import Preview from "./Preview.jsx";
import { DataStep, StoryStep, StyleStep, ExportStep } from "./Steps.jsx";
import { useStudio } from "./useStudio.js";
import { SAMPLES } from "./samples.js";
import { buildStory } from "../../engine/story.js";
import { planAd } from "../../engine/ad.js";

const TABS = [["Data", DataStep], ["Script", StoryStep], ["Style", StyleStep], ["Export", ExportStep]];
const FORMS = [["9:16", "Reel or Short"], ["1:1", "Feed ad"], ["16:9", "Presentation or web"]];

function Start({ s, open }) {
  const [story, scenes] = useMemo(() => {
    const built = buildStory(SAMPLES["Toy vehicle sales"]);
    return [built, planAd(built, {})];
  }, []);
  const sample = async (format) => {
    s.set({ format });
    if (s.build(SAMPLES["Toy vehicle sales"])) open();
  };
  return (
    <main className="start">
      <div className="start-load">
        <DataStep s={s} next={open} />
        <p id="status" role="status" className={s.status.error ? "error" : ""}>{s.status.error ? s.status.text : ""}</p>
      </div>
      <section aria-labelledby="formats">
        <h2 id="formats">No file handy? Open an example</h2>
        <ul className="formats">
          {FORMS.map(([format, name]) => (
            <li key={format}>
              <button type="button" disabled={s.busy} onClick={() => sample(format)}>
                <Frame story={story} scenes={scenes} index={1} format={format} brand={{ color: "#ffa826" }} />
                <span><strong>{name}</strong> {format}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

export default function Studio() {
  const s = useStudio();
  const [started, setStarted] = useState(false);
  const [tab, setTab] = useState(1);
  const Panel = TABS[tab][1];
  return (
    <div className="app">
      <header className="bar">
        <a className="brand" href="/">DataViz AI</a>
        {started && (
          <>
            <div className="segmented" role="group" aria-label="Video shape">
              {FORMS.map(([format, name]) => <button type="button" key={format} title={name} disabled={s.busy} aria-pressed={s.draft.format === format} onClick={() => s.set({ format })}>{format}</button>)}
            </div>
            <div className="bar-end">
              <button type="button" disabled={s.busy} onClick={() => { s.pause(); setStarted(false); }}>New video</button>
              <button type="button" className="primary" disabled={s.busy} onClick={() => setTab(3)}>Export</button>
            </div>
          </>
        )}
      </header>
      {!started && <Start s={s} open={() => { setTab(1); setStarted(true); }} />}
      <main className="editor" hidden={!started}>
        <nav className="rail" aria-label="Tools">
          {TABS.map(([name], i) => <button type="button" key={name} disabled={s.busy} aria-current={i === tab ? "page" : undefined} onClick={() => setTab(i)}>{name}</button>)}
        </nav>
        <div className="panel">
          {started && <Panel s={s} next={() => setTab(Math.min(tab + 1, 3))} />}
          {started && <p id="status" role="status" className={s.status.error ? "error" : ""}>{s.status.text}</p>}
          {s.progress !== null && <progress max="1" value={s.progress} />}
        </div>
        <div className="center">{s.story && <Preview s={s} />}</div>
      </main>
    </div>
  );
}
