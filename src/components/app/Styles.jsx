// Ready-made styles, each drawn with the user's own figures.
import { SEASON_STYLES } from "../../engine/ad.js";
import Frame from "../Frame.jsx";

export default function Styles({ s }) {
  const { story, scenes, draft, set, busy } = s;
  const current = draft.style ?? "cinematic";
  const brand = { name: draft.brand.trim(), color: draft.color, logo: s.logo };
  return (
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Video style">
      {Object.entries(SEASON_STYLES).map(([id, [name, , hint]]) => (
        <button type="button" key={id} disabled={busy} aria-pressed={current === id} onClick={() => set({ style: id })}
          className={"flex flex-col items-center gap-1 rounded-lg border p-1.5 text-xs [&_canvas]:h-auto [&_canvas]:w-full [&_canvas]:rounded-md " + (current === id ? "ring-2 ring-primary" : "")}>
          <Frame story={story} scenes={scenes} index={Math.min(1, scenes.length - 1)} format={draft.format} brand={{ ...brand, style: id }} />
          {name}
          <span className="text-muted-foreground">{hint}</span>
        </button>
      ))}
    </div>
  );
}
