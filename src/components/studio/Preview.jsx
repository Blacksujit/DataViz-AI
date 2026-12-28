import { adLength } from "../../engine/ad.js";
import { NAMES } from "./samples.js";

export default function Preview({ s }) {
  return (
    <section className="stage">
      <div className="screen"><canvas ref={s.canvas} width={s.size[0]} height={s.size[1]} aria-label="Video preview" /></div>
      <div className="transport">
        <button type="button" disabled={s.busy} onClick={s.toggle}>{s.playing ? "Pause" : "Play"}</button>
        <input type="range" min="0" max={s.total || 1} step="0.05" value={s.time} disabled={s.busy} aria-label="Seek" onChange={(e) => s.seek(Number(e.target.value))} />
        <output>{s.time.toFixed(1)} / {s.total.toFixed(1)} s</output>
      </div>
      <div className="timeline">
        {s.scenes.map((scene, i) => (
          <button type="button" key={scene.type} disabled={s.busy} style={{ flex: `${scene.seconds} 1 0` }}
            onClick={() => s.seek(adLength(s.scenes.slice(0, i)) + Math.min(1.8, scene.seconds - 0.1))}>
            {NAMES[scene.type]}
          </button>
        ))}
      </div>
    </section>
  );
}
