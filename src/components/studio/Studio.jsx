// Four steps: data, story, style, export. The preview stays mounted so the canvas is never lost between them.
import { useState } from "react";
import Nav from "../Nav.jsx";
import Preview from "./Preview.jsx";
import { DataStep, StoryStep, StyleStep, ExportStep } from "./Steps.jsx";
import { useStudio } from "./useStudio.js";

const STEPS = ["Data", "Story", "Style", "Export"];

export default function Studio() {
  const s = useStudio();
  const [step, setStep] = useState(0);
  const Panel = [DataStep, StoryStep, StyleStep, ExportStep][step];
  return (
    <>
      <Nav />
      <ol className="steps" aria-label="Steps">
        {STEPS.map((name, i) => (
          <li key={name}>
            <button type="button" aria-current={i === step ? "step" : undefined} disabled={s.busy || (i > 0 && !s.story)} onClick={() => setStep(i)}>
              <span>{i + 1}</span>{name}
            </button>
          </li>
        ))}
      </ol>
      <main className={step ? "flow" : "flow start"}>
        <div className="panel">
          <Panel s={s} next={() => setStep(step + 1)} />
          <p id="status" role="status" className={s.status.error ? "error" : ""}>{s.status.text}</p>
          {s.progress !== null && <progress max="1" value={s.progress} />}
        </div>
        <div className="center" hidden={!step}>{s.story && <Preview s={s} />}</div>
      </main>
    </>
  );
}
