"use client";
// Shared helpers for the landing page: a live engine canvas, a count-up and reveal-on-scroll.
import { useEffect, useMemo, useRef, useState } from "react";
import { buildStory } from "../../engine/story.js";
import { planAd, adLength, drawAd } from "../../engine/ad.js";
import { mn } from "../../engine/season.js";
import { fontsReady } from "../../engine/season-render.js";

export const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

// story, scenes and the figures we show beside the video, from the shop's own rows
export function useShop(shop, review = false) {
  return useMemo(() => {
    const story = buildStory(shop.csv);
    const scenes = planAd(story, { review });
    const s = story.season;
    // the still frame is the main fact, the second scene, whatever kind it is
    const still = scenes[0].seconds + Math.min(3.2, scenes[1].seconds - 0.5);
    const month = mn(s, s.peak);
    // one line about what this file's video says, in the gallery under each video
    const line = s.shape === "two-peaks" ? `${month} and ${mn(s, s.second.index)} carried the year`
      : s.shape === "days" && s.bestDay ? `Best day ${s.bestDay.day} ${mn(s, s.bestDay.month).slice(0, 3)}: ${s.bestDay.multiple}× a normal day`
      : s.shape === "steady" ? "Steady all year" : `${month} was ${s.multiple}× an average month`;
    const extra = s.change ? `${s.change > 0 ? "up" : "down"} ${Math.abs(s.change)}% on the year before`
      : s.weekday ? `${["Sundays", "Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays"][s.weekday.day]} bring ${s.weekday.share}%` : s.category ? `led by ${s.category.top}` : "";
    return { story, scenes, length: adLength(scenes), still, value: s.value, month, year: s.year, multiple: s.multiple, rows: s.rows, top: s.category?.top, share: s.category?.share, line, extra, shape: s.shape };
  }, [shop, review]);
}

// Draws the shop's ad with the same engine that records the user's video.
// It only runs while on screen and while `playing`; otherwise it shows the peak frame.
export function AdCanvas({ shop, playing = true, width = 540, height = 960, className, label, review = false }) {
  const ref = useRef(null);
  const d = useShop(shop, review);
  useEffect(() => {
    const canvas = ref.current, ctx = canvas.getContext("2d");
    const brand = { color: shop.color, style: shop.style, name: shop.name, review };
    const still = !playing || reduced();
    let id, visible = true, began;
    const frame = (t) => drawAd(ctx, d.story, d.scenes, "aurora", brand, t);
    if (still) { let live = true; fontsReady().then(() => live && frame(d.still)); return () => { live = false; }; }
    const loop = (now) => { if (visible) frame(((now - began) / 1000) % d.length); id = requestAnimationFrame(loop); };
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    seen.observe(canvas);
    // the sample starts from its first frame once the font is settled, so it never changes font while it plays
    let live = true;
    fontsReady().then(() => { if (!live) return; began = performance.now(); id = requestAnimationFrame(loop); });
    return () => { live = false; cancelAnimationFrame(id); seen.disconnect(); };
  }, [d, shop, playing, review]);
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
