// Ready-made takes on the same data: hook style × look. One click applies one, for A/B testing.
import { useEffect, useRef } from "react";
import { planAd, drawAd } from "../../engine/ad.js";
import { hookOptions } from "../../engine/copy.js";
import { fontsReady } from "../../engine/season-render.js";
import { whenIdle } from "../../lib/idle.js";

const LOOKS = ["aurora", "ember", "midnight", "citrus"];

function Thumb({ story, hook, theme, brand, size }) {
  const ref = useRef(null);
  useEffect(() => {
    const draw = () => {
      const full = document.createElement("canvas");
      [full.width, full.height] = size;
      const scenes = planAd(story, { ...brand, hook });
      drawAd(full.getContext("2d"), story, scenes, theme, brand, 1.8);
      ref.current?.getContext("2d").drawImage(full, 0, 0, ref.current.width, ref.current.height);
    };
    // one full-size draw per thumbnail, after the font is in and in a spare moment, so the thumbnails never hold up
    // the preview's first frame
    let live = true, cancel = () => {};
    fontsReady().then(() => { if (live) cancel = whenIdle(draw); });
    return () => { live = false; cancel(); };
  }, [story, hook, theme, brand.color, brand.name, brand.backdrop, brand.product, size]);
  return <canvas ref={ref} width={size[0] / 4} height={size[1] / 4} />;
}

export default function Variants({ s }) {
  const brand = { name: s.draft.brand.trim(), color: s.draft.color, backdrop: s.backdrop, product: s.product };
  return (
    <div className="variants" aria-label="Variants">
      {hookOptions(s.story).map(({ style, text }, i) => (
        <button type="button" key={style} disabled={s.busy} title={text} aria-pressed={s.script.hook === text && s.draft.theme === LOOKS[i]}
          onClick={() => { s.setScript({ ...s.script, hook: text }); s.set({ theme: LOOKS[i] }); s.pause(); s.seek(1.8); }}>
          <Thumb story={s.story} hook={text} theme={LOOKS[i]} brand={brand} size={s.size} />
          {style}
        </button>
      ))}
    </div>
  );
}
