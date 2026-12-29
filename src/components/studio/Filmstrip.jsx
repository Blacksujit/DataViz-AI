// The storyboard: every scene as a real frame, sized by how long it runs.
import Frame from "../Frame.jsx";
import { adLength } from "../../engine/ad.js";
import { NAMES } from "./samples.js";

export default function Filmstrip({ s }) {
  const brand = { name: s.draft.brand.trim(), color: s.draft.color, logo: s.logo, backdrop: s.backdrop, product: s.product, hook: s.script.hook, insight: s.script.insight, cta: s.draft.cta, captions: false };
  let start = 0;
  return (
    <ol className="film" aria-label="Scenes">
      {s.scenes.map((scene, i) => {
        const from = start;
        start += scene.seconds;
        const current = s.time >= from && s.time < start;
        return (
          <li key={scene.type} style={{ flexGrow: scene.seconds }}>
            <button type="button" disabled={s.busy} aria-current={current || undefined}
              onClick={() => s.seek(adLength(s.scenes.slice(0, i)) + Math.min(1.8, scene.seconds - 0.1))}>
              <Frame story={s.story} scenes={s.scenes} index={i} format={s.draft.format} theme={s.draft.theme} brand={brand} />
              <span><strong>{NAMES[scene.type]}</strong> {scene.seconds.toFixed(1)} s</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
