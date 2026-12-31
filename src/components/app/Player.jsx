"use client";
// The sample video, drawn live by the same engine that records yours.
import { useEffect, useRef } from "react";
import { buildStory } from "../../engine/story.js";
import { planAd, adLength, drawAd } from "../../engine/ad.js";
import { SAMPLES } from "../studio/samples.js";

export default function Player({ className }) {
  const ref = useRef(null);
  useEffect(() => {
    const story = buildStory(SAMPLES["Toy vehicle sales"]);
    const scenes = planAd(story, {});
    const ctx = ref.current.getContext("2d");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const began = performance.now();
    let id;
    const loop = (now) => {
      drawAd(ctx, story, scenes, "aurora", { color: "#e0201b", style: "ledger" }, still ? 9 : ((now - began) / 1000) % adLength(scenes));
      if (!still) id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, []);
  return <canvas ref={ref} width="720" height="1280" className={className} aria-label="Example video made from a sales export" />;
}
