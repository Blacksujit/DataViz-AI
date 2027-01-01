"use client";
import { useEffect, useRef, useState } from "react";
import Nav from "./Nav.jsx";
import Frame from "./Frame.jsx";
import { buildStory } from "../engine/story.js";
import { planAd, adLength, drawAd } from "../engine/ad.js";
import { SAMPLES, NAMES } from "./studio/samples.js";
import { fontsReady } from "../engine/season-render.js";

const story = buildStory(SAMPLES["Toy vehicle sales"]);
const scenes = planAd(story, {});
const brand = { color: "#ffa826" };

// The hero is the product: the video playing, with its scenes to jump between.
function Player() {
  const ref = useRef(null);
  const still = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clock = useRef(performance.now());
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    const ctx = ref.current.getContext("2d");
    let id;
    const loop = (now) => {
      const t = still ? 9 : ((now - clock.current) / 1000 + adLength(scenes)) % adLength(scenes);
      drawAd(ctx, story, scenes, "aurora", brand, t);
      let end = 0;
      setCurrent(scenes.findIndex((s) => t < (end += s.seconds)));
      id = requestAnimationFrame(loop);
    };
    // the hero starts from its first frame once the font is settled, so it never changes font while it plays
    let live = true;
    fontsReady().then(() => { if (!live) return; clock.current = performance.now(); id = requestAnimationFrame(loop); });
    return () => { live = false; cancelAnimationFrame(id); };
  }, []);
  return (
    <div className="player">
      <canvas ref={ref} width="720" height="1280" aria-label="Example video made from a sales export" />
      <ol className="film">
        {scenes.map((scene, i) => (
          <li key={scene.type} style={{ flexGrow: 1 }}>
            <button type="button" aria-current={i === current || undefined} onClick={() => { clock.current = performance.now() - adLength(scenes.slice(0, i)) * 1000; }}>
              <Frame story={story} scenes={scenes} index={i} format="9:16" brand={brand} />
              <span><strong>{NAMES[scene.type]}</strong></span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function Landing() {
  return (
    <>
      <Nav cta />
      <main className="wrap">
        <section className="hero">
          <div>
            <h1>Your sales file, told as a video</h1>
            <p>DataViz AI finds the month that carries your year, writes the voice-over, and animates the story. Every figure comes from your file.</p>
            <div className="actions"><a className="btn primary" href="/studio">Make my video</a><a className="btn" href="/pricing">Have us make it</a></div>
            <p className="fine">Free in your browser. No account, and your file is never uploaded.</p>
          </div>
          <Player />
        </section>
        <section>
          <h2>One file, ready for where you post</h2>
          <div className="shapes">
            {[["9:16", "Reels and Shorts"], ["1:1", "Feed ads"], ["16:9", "Decks and web pages"]].map(([format, name]) => (
              <figure key={format}><Frame story={story} scenes={scenes} index={2} format={format} brand={brand} label={name} /><figcaption>{name}, {format}</figcaption></figure>
            ))}
          </div>
        </section>
        <section>
          <h2>From export to post</h2>
          <ol className="how">
            <li><strong>Add the CSV.</strong> A date column and an amount column are enough for the sales-year story.</li>
            <li><strong>Read the script.</strong> Change any line. A figure that is not in your data is flagged.</li>
            <li><strong>Add your brand.</strong> Name, colour, logo, voice and captions.</li>
            <li><strong>Record it.</strong> Download the video, or a single infographic image.</li>
          </ol>
          <p className="muted">It makes motion graphics from data. It does not generate photorealistic footage.</p>
        </section>
      </main>
    </>
  );
}
