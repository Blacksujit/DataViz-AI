import { useEffect, useRef } from "react";
import Nav from "./Nav.jsx";
import { buildStory } from "../engine/story.js";
import { planAd, adLength, drawAd } from "../engine/ad.js";

const story = buildStory("20% of users own an iPhone, 50% own a Samsung, and the rest own a variety of brands");
const scenes = planAd(story, {});
const FEATURES = [
  ["Figures you can defend", "Every number is calculated from your data and drawn as text and shapes, so a video model never invents one."],
  ["Your data stays with you", "Parsing, animation, voice and export all run in your browser. No upload, no account."],
  ["Ready for every feed", "Vertical, square and landscape, six looks, your logo, brand colour and product photo."],
];

function Demo() {
  const ref = useRef(null);
  useEffect(() => {
    const ctx = ref.current.getContext("2d");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let id;
    const loop = (now) => {
      drawAd(ctx, story, scenes, "aurora", {}, still ? 9 : (now / 1000) % adLength(scenes));
      if (!still) id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, []);
  return <canvas ref={ref} width="720" height="1280" aria-label="Example data ad" />;
}

export default function Landing() {
  return (
    <>
      <Nav cta />
      <main className="wrap">
        <section className="hero">
          <div>
            <h1>Video ads made from <em>your real numbers.</em></h1>
            <p>Paste a sentence or a CSV. Get a short infographic ad with a hook, a headline figure, a chart, the takeaway and your call to action, with music and an AI voice-over.</p>
            <div className="actions"><a className="btn primary" href="/studio.html">Make an ad</a><a className="btn" href="/pricing.html">See pricing</a></div>
          </div>
          <Demo />
        </section>
        <section className="cards">
          {FEATURES.map(([title, text]) => <article className="card" key={title}><h3>{title}</h3><p>{text}</p></article>)}
        </section>
        <p className="muted">What it is not: a photorealistic video generator. It makes motion-graphic ads from data.</p>
      </main>
    </>
  );
}
