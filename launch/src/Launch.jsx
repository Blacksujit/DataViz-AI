// DataViz AI launch video, in the site's look (DESIGN.md). Every figure and every scene comes from the sample shop
// files through the real engine; nothing on screen is typed in except the words around it.
import { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Loop, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import "../../node_modules/@fontsource-variable/hanken-grotesk/index.css";
import { buildStory } from "../../src/engine/story.js";
import { planAd, drawAd } from "../../src/engine/ad.js";
import { factCandidates, mainBeat, mn, seasonScript, shortFigure } from "../../src/engine/season.js";
import { SHOPS } from "../../src/components/site/shops.js";

export const FPS = 30;
const S = { open: 0, read: 120, facts: 270, ads: 570, check: 960, formats: 1140, end: 1320 };
export const LENGTH = 1530;

// DESIGN.md colour tokens
const T = { bg: "#ffffff", ink: "#111111", soft: "#5c5a55", rule: "#e7e4dc", surface: "#faf8f3", marigold: "#ffb000", marigoldSoft: "#fff4d6", match: "#15803d", matchSoft: "#e9f7ee", flag: "#b91c1c", flagSoft: "#fdecec" };
const SANS = "'Hanken Grotesk Variable', 'Hanken Grotesk', sans-serif";
const MONO = "'JetBrains Mono Variable', monospace";

const shops = SHOPS.map((shop) => {
  const story = buildStory(shop.csv), f = story.season;
  const scenes = planAd(story, {});
  const main = mainBeat(f), lines = seasonScript(f);
  const extra = scenes.slice(2, -1).map((s) => s.type);
  return { ...shop, story, f, scenes, main: lines[main], extra, brand: { color: shop.color, style: shop.style, name: shop.name } };
});
const toy = shops.find((s) => s.id === "toys");
const NAMES = { "season-share": "Top seller", "fact-top-seller": "Top seller", "fact-yoy": "Year on year", "fact-best-day": "Best day", "fact-weekday": "Busiest weekday",
  "fact-festival": "Festival", "fact-rising": "Rising star", "fact-streak": "Streak", "fact-milestone": "Milestone", "fact-daily": "Daily rate", "fact-order": "Biggest order" };
const n = (v) => v.toLocaleString("en-IN");

const useV = () => { const { width, height } = useVideoConfig(); return { v: height > width, u: Math.min(width, height) / 1080 }; };
// motion tokens: enter 240ms ease-out, emphasis spring
const rise = (frame, at, len = 8) => interpolate(frame, [at, at + len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const In = ({ frame, at, children, style }) => {
  const p = rise(frame, at);
  return <div style={{ opacity: p, transform: `translateY(${(1 - p) * 18}px)`, ...style }}>{children}</div>;
};
const H = ({ size, children, style }) => <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1.04, letterSpacing: "-0.03em", color: T.ink, ...style }}>{children}</div>;
const Tick = ({ size, color = T.match }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="3.2" strokeLinecap="round" style={{ flex: "none" }}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);

function AdCanvas({ shop, format = "9:16", t, height }) {
  const ref = useRef(null);
  const [cw, ch] = { "9:16": [720, 1280], "1:1": [1080, 1080], "16:9": [1280, 720], "4:5": [1080, 1350] }[format];
  useLayoutEffect(() => { drawAd(ref.current.getContext("2d"), shop.story, shop.scenes, "aurora", shop.brand, t); }, [t, shop]);
  return <canvas ref={ref} width={cw} height={ch} style={{ height, width: (height * cw) / ch, borderRadius: height * 0.04, display: "block", boxShadow: "0 18px 50px rgba(17,17,17,.14)" }} />;
}

// 1. The promise, with a file arriving
function Open() {
  const frame = useCurrentFrame(); const { v, u } = useV(); const { fps } = useVideoConfig();
  const drop = spring({ frame: frame - 40, fps, config: { damping: 14 } });
  const line = rise(frame, 28, 16);
  return (
    <AbsoluteFill style={{ background: T.bg, justifyContent: "center", padding: v ? 90 * u : 160 * u }}>
      <H size={(v ? 118 : 128) * u}>
        <In frame={frame} at={4}>Your sales file,</In>
        <In frame={frame} at={12}><span style={{ position: "relative" }}>turned into a Reel.<span style={{ position: "absolute", left: 0, bottom: -10 * u, height: 14 * u, width: `${line * 100}%`, background: T.marigold, borderRadius: 7 * u }} /></span></In>
      </H>
      <div style={{ marginTop: 70 * u, display: "flex", alignItems: "center", gap: 22 * u, opacity: drop, transform: `translateY(${(1 - drop) * -80}px)` }}>
        <div style={{ fontFamily: MONO, fontSize: 36 * u, padding: `${18 * u}px ${28 * u}px`, border: `3px dashed ${T.ink}`, borderRadius: 18 * u, background: T.surface }}>sales-2025.csv</div>
        <div style={{ fontFamily: SANS, fontSize: 34 * u, color: T.soft, opacity: rise(frame, 70) }}>Drop it in. That's it.</div>
      </div>
    </AbsoluteFill>
  );
}

// 2. Read on the device: rows count up, columns are found
function Read() {
  const frame = useCurrentFrame(); const { v, u } = useV();
  const rows = toy.f.rows, shown = Math.round(rows * rise(frame, 10, 40));
  const cols = [["Date", "ORDERDATE"], ["Sales", "SALES"], ["Product line", "PRODUCTLINE"]];
  return (
    <AbsoluteFill style={{ background: T.surface, justifyContent: "center", padding: v ? 90 * u : 160 * u, gap: 40 * u }}>
      <In frame={frame} at={0}><H size={(v ? 84 : 92) * u}>Read on your device.<br /><span style={{ color: T.soft }}>Never uploaded.</span></H></In>
      <div style={{ display: "flex", flexDirection: v ? "column" : "row", gap: 60 * u, alignItems: v ? "flex-start" : "center" }}>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 120 * u, color: T.ink }}>{n(shown)}<span style={{ fontSize: 40 * u, color: T.soft, fontWeight: 500 }}> rows</span></div>
        <div style={{ display: "grid", gap: 18 * u }}>
          {cols.map(([label, col], i) => (
            <In key={label} frame={frame} at={40 + i * 14} style={{ display: "flex", alignItems: "center", gap: 18 * u, fontFamily: SANS, fontSize: 40 * u }}>
              <Tick size={44 * u} /><b>{label}</b><span style={{ fontFamily: MONO, fontSize: 28 * u, color: T.soft }}>{col}</span>
            </In>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
}

// 3. Four shops, four different stories, straight from the engine
function Facts() {
  const frame = useCurrentFrame(); const { v, u } = useV();
  return (
    <AbsoluteFill style={{ background: T.bg, justifyContent: "center", padding: v ? 70 * u : 110 * u, gap: 44 * u }}>
      <In frame={frame} at={0}><H size={(v ? 84 : 86) * u}>Four shops. Four different stories.</H></In>
      <div style={{ display: "grid", gridTemplateColumns: v ? "1fr" : "1fr 1fr", gap: 26 * u }}>
        {shops.map((shop, i) => (
          <In key={shop.id} frame={frame} at={24 + i * 22} style={{ border: `2px solid ${T.rule}`, borderRadius: 22 * u, padding: 30 * u, background: T.bg, display: "grid", gap: 14 * u }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: SANS, fontSize: 30 * u }}>
              <b>{shop.label}</b><span style={{ fontSize: 22 * u, color: T.soft, border: `1.5px solid ${T.rule}`, borderRadius: 99, padding: `${4 * u}px ${14 * u}px` }}>{shop.real ? "public sample data" : "made-up sample"}</span>
            </div>
            <div style={{ fontFamily: SANS, fontSize: (v ? 32 : 36) * u, lineHeight: 1.3, color: T.ink }}>{shop.main}</div>
            <div style={{ display: "flex", gap: 10 * u, flexWrap: "wrap" }}>
              {shop.extra.map((type, k) => <span key={type} style={{ fontFamily: SANS, fontWeight: 700, fontSize: 22 * u, background: T.marigoldSoft, borderRadius: 99, padding: `${6 * u}px ${16 * u}px`, opacity: rise(frame, 50 + i * 22 + k * 8) }}>{NAMES[type] ?? type}</span>)}
            </div>
          </In>
        ))}
      </div>
    </AbsoluteFill>
  );
}

// 4. The real videos, playing
function Ads() {
  const frame = useCurrentFrame(); const { v, u } = useV();
  const picks = shops.filter((s) => s.id !== "toys"), t = frame / FPS;
  const height = (v ? 620 : 760) * u;
  return (
    <AbsoluteFill style={{ background: T.surface, alignItems: "center", justifyContent: "center", gap: 46 * u, padding: 60 * u }}>
      <In frame={frame} at={0}><H size={(v ? 76 : 80) * u} style={{ textAlign: "center" }}>Each video is built from its own file.</H></In>
      <div style={{ display: "flex", flexDirection: "row", flexWrap: v ? "wrap" : "nowrap", justifyContent: "center", gap: 40 * u }}>
        {picks.map((shop, i) => (
          <In key={shop.id} frame={frame} at={10 + i * 10} style={{ display: "grid", justifyItems: "center", gap: 16 * u }}>
            <AdCanvas shop={shop} t={2 + t + i * 4} height={v && i === 2 ? height * 0.9 : height} />
            <span style={{ fontFamily: SANS, fontSize: 28 * u, color: T.soft }}>{shop.label} · {shop.style}</span>
          </In>
        ))}
      </div>
    </AbsoluteFill>
  );
}

// 5. Every number is checked; one that is not in the file stops the export
function Check() {
  const frame = useCurrentFrame(); const { v, u } = useV();
  const f = toy.f, typed = rise(frame, 40, 14), flagged = frame > 62;
  return (
    <AbsoluteFill style={{ background: T.bg, justifyContent: "center", padding: v ? 80 * u : 160 * u, gap: 44 * u }}>
      <In frame={frame} at={0} style={{ display: "flex", alignItems: "center", gap: 24 * u }}><Tick size={86 * u} /><H size={(v ? 80 : 88) * u}>Every number from your {n(f.rows)} rows.</H></In>
      <In frame={frame} at={16} style={{ borderLeft: `8px solid ${flagged ? T.flag : T.marigold}`, paddingLeft: 32 * u, fontFamily: SANS, fontSize: (v ? 46 : 56) * u, lineHeight: 1.5 }}>
        {mn(f, f.peak)} brought in <span style={{ fontFamily: MONO, fontWeight: 700 }}>{shortFigure(f.value, f.unit)}</span>, that's{" "}
        <span style={{ fontFamily: MONO, fontWeight: 700, color: flagged ? T.flag : T.ink, background: flagged ? T.flagSoft : "transparent", opacity: typed, padding: "0 .2em", borderRadius: 6 }}>4.5×</span> a normal month.
      </In>
      <In frame={frame} at={66} style={{ display: "flex", alignItems: "center", gap: 24 * u, fontFamily: SANS, fontSize: 34 * u, color: T.flag }}>
        <span style={{ fontWeight: 700, padding: `${14 * u}px ${28 * u}px`, background: T.rule, color: T.soft, borderRadius: 12 * u }}>Export</span>
        Not in your file: 4.5. Fix it and the export opens.
      </In>
    </AbsoluteFill>
  );
}

// 6. Every shape, and five cards for a carousel
function Formats() {
  const frame = useCurrentFrame(); const { v, u } = useV();
  const shop = shops.find((s) => s.id === "sweets"), t = 6 + frame / FPS, size = (v ? 360 : 420) * u;
  return (
    <AbsoluteFill style={{ background: T.surface, alignItems: "center", justifyContent: "center", gap: 44 * u, padding: 60 * u }}>
      <In frame={frame} at={0}><H size={(v ? 72 : 78) * u} style={{ textAlign: "center" }}>Reel, square or wide. Or five cards.</H></In>
      <div style={{ display: "flex", flexDirection: v ? "column" : "row", alignItems: "center", gap: 34 * u }}>
        {["9:16", "1:1", "16:9"].map((fm, i) => <In key={fm} frame={frame} at={8 + i * 8}><AdCanvas shop={shop} format={fm} t={t} height={fm === "16:9" ? size * 0.56 : fm === "1:1" ? size * 0.78 : size} /></In>)}
      </div>
      <div style={{ display: "flex", gap: 16 * u }}>
        {shop.scenes.slice(1, 6).map((scene, i) => {
          const start = shop.scenes.slice(0, shop.scenes.indexOf(scene)).reduce((a, s) => a + s.seconds, 0);
          return <In key={i} frame={frame} at={40 + i * 6}><AdCanvas shop={{ ...shop, brand: { ...shop.brand, captions: false } }} format="4:5" t={start + scene.seconds - 0.05} height={(v ? 150 : 170) * u} /></In>;
        })}
      </div>
    </AbsoluteFill>
  );
}

// 7. The offer and where to find it
function End() {
  const frame = useCurrentFrame(); const { v, u } = useV();
  return (
    <AbsoluteFill style={{ background: T.ink, justifyContent: "center", padding: v ? 90 * u : 160 * u, gap: 34 * u }}>
      <In frame={frame} at={0}><H size={(v ? 120 : 124) * u} style={{ color: "#fff" }}>3 free videos a month.</H></In>
      <In frame={frame} at={16}><div style={{ fontFamily: SANS, fontSize: 44 * u, color: "#c9c5bc" }}>Or we make three for your brand: ₹2,999 in India, $149 elsewhere.</div></In>
      <In frame={frame} at={40} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 30 * u, marginTop: 20 * u }}>
        <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 66 * u, color: "#fff", letterSpacing: "-0.03em" }}>DataViz AI</span>
        <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 44 * u, background: T.marigold, color: T.ink, padding: `${12 * u}px ${26 * u}px`, borderRadius: 14 * u }}>dataviz.sujit.top</span>
      </In>
      <In frame={frame} at={60}><div style={{ fontFamily: MONO, fontSize: 30 * u, color: "#9a9893" }}>Open source · github.com/Blacksujit/DataViz-AI</div></In>
    </AbsoluteFill>
  );
}

// The site's own drum samples, with a hit on each new part
function Beat() {
  return (
    <>
      <Loop durationInFrames={30}>
        <Audio src={staticFile("samples/bd_808.flac")} volume={0.4} />
        <Sequence from={15}><Audio src={staticFile("samples/hat_snap.flac")} volume={0.22} /></Sequence>
      </Loop>
      <Sequence from={S.open + 40}><Audio src={staticFile("samples/misc_cineboom.flac")} volume={0.5} /></Sequence>
      <Sequence from={S.check + 62}><Audio src={staticFile("samples/elec_chime.flac")} volume={0.4} /></Sequence>
      {[S.read, S.facts, S.ads, S.check, S.formats, S.end].map((at) => <Sequence key={at} from={at - 6}><Audio src={staticFile("samples/perc_swoosh.flac")} volume={0.32} /></Sequence>)}
    </>
  );
}

export default function Launch() {
  const parts = [[Open, S.open, S.read], [Read, S.read, S.facts], [Facts, S.facts, S.ads], [Ads, S.ads, S.check], [Check, S.check, S.formats], [Formats, S.formats, S.end], [End, S.end, LENGTH]];
  return (
    <AbsoluteFill style={{ background: T.bg }}>
      {parts.map(([Part, from, to]) => <Sequence key={from} from={from} durationInFrames={to - from}><Part /></Sequence>)}
      <Beat />
    </AbsoluteFill>
  );
}
