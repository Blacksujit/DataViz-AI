"use client";
// The sample video, drawn live by the same engine that records yours.
import { useEffect, useRef } from "react";
import { buildStory } from "../../engine/story.js";
import { planAd, adLength, drawAd } from "../../engine/ad.js";
import { SAMPLES } from "../studio/samples.js";
import { fontsReady } from "../../engine/season-render.js";

export default function Player({ className }) {
  const ref = useRef(null);
  useEffect(() => {
    const story = buildStory(SAMPLES["Toy vehicle sales"]);
    const scenes = planAd(story, {});
    const ctx = ref.current.getContext("2d");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let id, began;
    const loop = (now) => {
      drawAd(ctx, story, scenes, "aurora", { color: "#ffa826" }, still ? 9 : ((now - began) / 1000) % adLength(scenes));
      if (!still) id = requestAnimationFrame(loop);
    };
    // a reduced-motion visitor gets one still, drawn after the font is in
    let live = true;
    fontsReady().then(() => { if (!live) return; began = performance.now(); id = requestAnimationFrame(loop); });
    return () => { live = false; cancelAnimationFrame(id); };
  }, []);
  return <canvas ref={ref} width="720" height="1280" className={className} aria-label="Example video made from a sales export" />;
}
