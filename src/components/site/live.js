"use client";
// Shared helpers for the landing page: a live engine canvas, a count-up and reveal-on-scroll.
import { useEffect, useMemo, useRef, useState } from "react";
import { buildStory } from "../../engine/story.js";
import { planAd, adLength, drawAd } from "../../engine/ad.js";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

// story, scenes and the figures we show beside the video, from the shop's own rows
export function useShop(shop) {
  return useMemo(() => {
    const story = buildStory(shop.csv);
    const scenes = planAd(story, {});
    const s = story.season;
    let peakAt = 0;
    for (const sc of scenes) { if (sc.type === "season-peak") break; peakAt += sc.seconds; }
    return { story, scenes, length: adLength(scenes), still: peakAt + 3.2, value: s.value, month: MONTHS[s.peak], year: s.year, multiple: s.multiple, rows: s.rows, top: s.category?.top, share: s.category?.share };
  }, [shop]);
}

// Draws the shop's ad with the same engine that records the user's video.
// It only runs while on screen and while `playing`; otherwise it shows the peak frame.
export function AdCanvas({ shop, playing = true, width = 540, height = 960, className, label }) {
  const ref = useRef(null);
  const d = useShop(shop);
  useEffect(() => {
    const canvas = ref.current, ctx = canvas.getContext("2d");
    const brand = { color: shop.color, style: shop.style, name: shop.name };
    const still = !playing || reduced();
    let id, visible = true, began;
    const frame = (t) => drawAd(ctx, d.story, d.scenes, "aurora", brand, t);
    if (still) { frame(d.still); return; }
    const loop = (now) => { if (visible) frame(((now - began) / 1000) % d.length); id = requestAnimationFrame(loop); };
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    seen.observe(canvas);
    began = performance.now();
    id = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(id); seen.disconnect(); };
  }, [d, shop, playing]);
  return <canvas ref={ref} width={width} height={height} className={className} role="img" aria-label={label ?? `Sample video for ${shop.name}: ${d.month} was the best month`} />;
}

// Counts up to the real figure once, then stays. Reduced motion shows it at once.
export function useCount(target, run = true, ms = 700) {
  const [v, setV] = useState(target);
  useEffect(() => {
    if (!run || reduced()) { setV(target); return; }
    let id; const start = performance.now();
    const tick = (now) => { const k = Math.min(1, (now - start) / ms); setV(Math.round(target * (1 - Math.pow(1 - k, 3)))); if (k < 1) id = requestAnimationFrame(tick); };
    setV(0); id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [target, run, ms]);
  return v;
}

// Adds .seen to every [data-reveal] element as it scrolls into view, once.
export function useReveal() {
  useEffect(() => {
    const els = [...document.querySelectorAll("[data-reveal]")];
    if (reduced() || !("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("seen")); return; }
    const io = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("seen"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -10% 0px" });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
}

export const inr = (n) => Math.round(n).toLocaleString("en-IN");
