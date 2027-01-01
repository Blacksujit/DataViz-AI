"use client";
// One still of the ad, drawn by the same renderer as the video.
import { useEffect, useRef } from "react";
import { adLength, drawAd } from "../engine/ad.js";
import { FORMATS } from "../engine/render.js";
import { fontsReady } from "../engine/season-render.js";
import { whenIdle } from "../lib/idle.js";

export default function Frame({ story, scenes, index, format, theme = "aurora", brand = {}, label }) {
  const ref = useRef(null);
  const [width, height] = FORMATS[format] ?? FORMATS["9:16"];
  useEffect(() => {
    const draw = () => {
      const full = Object.assign(document.createElement("canvas"), { width, height });
      drawAd(full.getContext("2d"), story, scenes, theme, brand, adLength(scenes.slice(0, index)) + scenes[index].seconds * 0.85);
      ref.current?.getContext("2d").drawImage(full, 0, 0, ref.current.width, ref.current.height);
    };
    // drawn once the font is in (or has failed), so the still never shows the device's own font first, and in a
    // spare moment, so a filmstrip of stills doesn't hold up the preview's first frame
    let live = true, cancel = () => {};
    fontsReady().then(() => { if (live) cancel = whenIdle(draw); });
    return () => { live = false; cancel(); };
  }, [story, scenes, index, width, height, theme, brand.color, brand.name, brand.logo, brand.backdrop, brand.product, brand.style]);
  return <canvas ref={ref} width={width / 3} height={height / 3} aria-label={label} />;
}
