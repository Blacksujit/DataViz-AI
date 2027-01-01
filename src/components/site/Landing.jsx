"use client";
// Landing page. Every video on it is drawn live by the same engine that records the user's own.
// Layout and tokens: DESIGN.md and the Figma mockup "Landing · desktop".
import { useMemo, useRef, useState } from "react";
import { ArrowRight, Check, FileSpreadsheet, Lock, Mail, ShieldCheck, Upload, Wallet } from "lucide-react";
import { SHOPS } from "./shops.js";
import { AdCanvas, useShop, useCount, useReveal, inr } from "./live.js";
import { fileToText, handOver } from "./pending.js";
import { Nav, Footer, useRegion, PRICES, CONTACT_EMAIL } from "./chrome.jsx";

const FORMATS = [
  { id: "9:16", label: "Reel", w: 540, h: 960 },
  { id: "1:1", label: "Feed", w: 720, h: 720 },
  { id: "16:9", label: "YouTube", w: 960, h: 540 },
];

function DropZone() {
  const [over, setOver] = useState(false);
  const [state, setState] = useState(null); // { name } while reading, { error }
  const input = useRef(null);
  async function take(file) {
    if (!file) return;
    setState({ name: file.name });
    try {
      handOver(await fileToText(file), file.name);
      location.href = "/studio";
    } catch (e) { setState({ error: e.message }); }
  }
  return (
    <div>
      <label
        className={"press group flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-dashed bg-[var(--surface)] p-4 sm:p-5 " + (over ? "border-solid border-[var(--marigold)] bg-[var(--accent)]" : "border-border hover:border-foreground/30")}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files[0]); }}>
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border bg-background"><FileSpreadsheet className="size-6" /></span>
        <span className="min-w-0 flex-1">
          {state?.name && !state.error
            ? <span className="surface-enter block"><span className="block font-semibold">Reading {state.name}</span><span className="block text-sm text-muted-foreground">On this device. Opening the studio…</span></span>
            : <><span className="block font-semibold">Drop your sales file here</span><span className="block text-sm text-muted-foreground">CSV or Excel with a date and an amount for each sale</span></>}
        </span>
        <span className="press hidden shrink-0 items-center gap-2 rounded-lg bg-[var(--marigold)] px-4 py-2.5 text-sm font-semibold text-[#111] group-hover:brightness-95 sm:inline-flex"><Upload className="size-4" />Choose file</span>
        <input ref={input} type="file" accept=".csv,.tsv,.txt,.xlsx" className="sr-only" onChange={(e) => { take(e.target.files[0]); e.target.value = ""; }} />
      </label>
      {state?.error && <p role="alert" className="flag-nudge mt-2 text-sm text-[var(--flag)]">{state.error}</p>}
    </div>
  );
}

function Hero() {
  const [pick, setPick] = useState(0);
  const [format, setFormat] = useState(FORMATS[0]);
  const shop = SHOPS[pick];
  const d = useShop(shop);
  const shown = useCount(d.value, true, 900);
  const next = SHOPS[(pick + 1) % SHOPS.length];
  const vertical = format.id === "9:16";
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-8 md:grid-cols-[1.1fr_1fr] md:pb-16 md:pt-10">
        <div className="reveal flex flex-col items-start gap-5">
          <span className="rounded-full bg-[var(--accent)] px-3 py-1 text-sm font-medium">For shops, cafés and online sellers</span>
          <h1 className="text-[2.5rem] font-bold leading-[1.04] tracking-[-0.035em] sm:text-[3.4rem]">Your sales file, turned into a Reel your customers stop for.</h1>
          <p className="max-w-xl text-lg text-muted-foreground">Drop in last month's sales. You get a 20-second video with your best story, a voice-over and music, ready for Instagram and WhatsApp Status. Every figure in it comes from your rows.</p>
          <div className="w-full max-w-xl"><DropZone /></div>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted-foreground">No file to hand? Try a sample shop:</span>
            {SHOPS.map((s, i) => (
              <button key={s.id} type="button" aria-pressed={i === pick} onClick={() => setPick(i)}
                className={"press rounded-full border px-3 py-1.5 font-medium " + (i === pick ? "border-foreground bg-foreground text-background" : "bg-background hover:border-foreground/40")}>{s.label}</button>
            ))}
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            {["3 free videos a month", "No sign-up", "Your file never leaves your device"].map((t) => <li key={t} className="flex items-center gap-1.5"><Check className="size-4 text-[var(--match)]" />{t}</li>)}
          </ul>
        </div>

        <div className="relative flex min-h-[520px] items-center justify-center md:min-h-[560px]">
          {/* the next sample waits behind, tilted, so the stack reads as more than one shop */}
          {vertical && (
            <div aria-hidden className="absolute left-[2%] top-[14%] hidden w-[190px] -rotate-6 rounded-[32px] bg-[#111] p-2 shadow-xl sm:block">
              <AdCanvas key={next.id} shop={next} playing={false} width={360} height={640} className="block w-full rounded-[26px]" />
            </div>
          )}
          <div className={"relative z-10 bg-[#111] p-2 shadow-[0_30px_60px_-20px_rgb(17_17_17/0.45)] transition-[width] duration-300 " + (vertical ? "w-[260px] rounded-[36px] lg:w-[272px]" : format.id === "1:1" ? "w-[360px] max-w-full rounded-3xl" : "w-[460px] max-w-full rounded-3xl")}>
            <AdCanvas key={shop.id + format.id} shop={shop} width={format.w} height={format.h} className={"swap block h-auto w-full " + (vertical ? "rounded-[30px]" : "rounded-2xl")} />
          </div>
          <div key={shop.id} className="surface-enter absolute bottom-6 left-0 z-20 flex items-center gap-3 rounded-2xl border bg-background/95 px-4 py-3 shadow-lg backdrop-blur sm:left-2">
            <span className="flex size-8 items-center justify-center rounded-full bg-[var(--match)] text-white"><svg viewBox="0 0 24 24" className="tick size-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
            <span>
              <span className="fig block text-[15px] font-bold">{inr(shown)} in {d.month}</span>
              <span className="block text-xs text-muted-foreground">Matches the file · {d.rows} rows read on this device</span>
            </span>
          </div>
          <div className="absolute -bottom-2 right-0 z-20 flex gap-1 rounded-full border bg-background p-1 text-xs font-medium shadow-sm sm:right-4" role="group" aria-label="Video format">
            {FORMATS.map((f) => (
              <button key={f.id} type="button" aria-pressed={f.id === format.id} onClick={() => setFormat(f)}
                className={"press rounded-full px-3 py-1.5 " + (f.id === format.id ? "bg-foreground text-background" : "hover:bg-muted")}>{f.label} <span className="fig opacity-60">{f.id}</span></button>
            ))}
          </div>
        </div>
      </div>
      <Rows shop={shop} />
    </section>
  );
}

// The selected shop's own rows drift past under the hero: the file is the raw material.
function Rows({ shop }) {
  const lines = useMemo(() => shop.csv.split("\n").slice(1).filter((_, i) => i % 3 === 0).slice(0, 40), [shop]);
  return (
    <div className="border-y bg-[var(--surface)] py-3" aria-label={`Sample rows from ${shop.name}${shop.real ? "" : ", a sample shop"}`}>
      <div className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
        <div key={shop.id} className="marquee fig flex w-max gap-8 whitespace-nowrap text-[13px] text-muted-foreground">
          {[...lines, ...lines].map((l, i) => <span key={i}>{l.replaceAll(",", "  ·  ")}</span>)}
        </div>
      </div>
    </div>
  );
}

// Year in review (spec 030, day 2): timely for the first weeks of the year
function Review() {
  const shop = SHOPS.find((s) => s.id === "sweets") ?? SHOPS[0];
  const [playing, setPlaying] = useState(false);
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 md:grid-cols-[1fr_320px] md:py-24">
      <div data-reveal>
        <p className="text-sm font-semibold text-[var(--accent-strong,#b45309)]">New for the new year</p>
        <h2 className="mt-2 text-3xl font-bold md:text-4xl">Your year in one Reel</h2>
        <p className="mt-3 max-w-xl text-muted-foreground">Drop last year's sales and post your year's story: the total, your best month, your top seller, and a thank-you to your customers at the end. Every figure comes from your rows.</p>
        <a href="/studio?mode=review" className="press mt-6 inline-flex items-center gap-1.5 rounded-lg bg-foreground px-4 py-2.5 text-sm font-semibold text-background">Make my year in one Reel<ArrowRight className="size-4" /></a>
      </div>
      <div data-reveal className="overflow-hidden rounded-2xl bg-[#111] shadow-sm" onMouseEnter={() => setPlaying(true)} onMouseLeave={() => setPlaying(false)} onTouchStart={() => setPlaying(!playing)}>
        <AdCanvas shop={shop} review playing={playing} width={360} height={640} className="block h-auto w-full" label={`Sample year-in-review video for ${shop.name}`} />
      </div>
    </section>
  );
}

function Examples() {
  const [hover, setHover] = useState(null);
  return (
    <section id="examples" className="bg-[var(--surface)] py-20 md:py-24">
      <div className="mx-auto max-w-6xl px-4">
        <div data-reveal className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="text-3xl font-bold md:text-4xl">Made from sales files like yours</h2>
            <p className="mt-2 max-w-xl text-muted-foreground">Each video starts from one finding in the file, then gets your colours, a voice-over and music. Hover or tap one to play it.</p>
          </div>
          <a href="/studio" className="press inline-flex items-center gap-1.5 self-start rounded-lg border bg-background px-4 py-2.5 text-sm font-semibold hover:border-foreground/40 md:self-auto">Make yours<ArrowRight className="size-4" /></a>
        </div>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {SHOPS.map((s, i) => <Example key={s.id} shop={s} i={i} playing={hover === s.id} onPlay={(on) => setHover(on ? s.id : null)} />)}
        </div>
        <p className="mt-6 text-xs text-muted-foreground">Each file gets the story its numbers support: one big month, two seasons, its best days or a steady year. The sweet shop, café and boutique are sample shops with made-up figures; the toy shop uses the public sample sales file that ships with the studio.</p>
      </div>
    </section>
  );
}

function Example({ shop, i, playing, onPlay }) {
  const d = useShop(shop);
  return (
    <a href={`/studio?sample=${shop.id}`} data-reveal style={{ transitionDelay: `${i * 60}ms` }}
      onMouseEnter={() => onPlay(true)} onMouseLeave={() => onPlay(false)} onFocus={() => onPlay(true)} onBlur={() => onPlay(false)}
      onTouchStart={() => onPlay(!playing)}
      className="press group flex flex-col gap-3 rounded-2xl outline-offset-4">
      <div className="overflow-hidden rounded-2xl bg-[#111] shadow-sm transition-shadow group-hover:shadow-xl">
        <AdCanvas shop={shop} playing={playing} width={360} height={640} className="block h-auto w-full transition-transform duration-500 group-hover:scale-[1.02]" />
      </div>
      <div>
        <p className="font-semibold">{shop.label} <span className="font-normal text-muted-foreground">· {shop.name}</span></p>
        <p className="text-sm text-muted-foreground"><span className="font-medium text-foreground">{d.line}</span>{d.extra ? `, ${d.extra}` : ""}</p>
      </div>
    </a>
  );
}

function Steps() {
  const d = useShop(SHOPS[0]);
  const max = Math.max(...d.story.season.months);
  return (
    <section id="how" className="mx-auto max-w-6xl px-4 py-20 md:py-24">
      <h2 data-reveal className="mb-10 text-3xl font-bold md:text-4xl">From file to Reel in three steps</h2>
      <ol className="grid gap-5 md:grid-cols-3">
        <li data-reveal className="flex flex-col gap-4 rounded-2xl border bg-[var(--surface)] p-5">
          <div className="fig h-32 overflow-hidden rounded-xl border bg-background p-3 text-[11px] leading-5 text-muted-foreground">
            {SHOPS[0].csv.split("\n").slice(0, 6).map((l) => <div key={l} className="truncate">{l}</div>)}
          </div>
          <h3 className="text-lg font-semibold">1. Drop your file</h3>
          <p className="text-sm text-muted-foreground">Any export from your billing app or Excel. It is read in your browser and never uploaded.</p>
        </li>
        <li data-reveal style={{ transitionDelay: "60ms" }} className="flex flex-col gap-4 rounded-2xl border bg-[var(--surface)] p-5">
          <div className="flex h-32 flex-col rounded-xl border bg-background p-3">
            <p className="text-xs font-semibold">{d.month} carried your year</p>
            <div className="mt-auto flex h-20 items-end gap-1">
              {d.story.season.months.map((m, k) => (
                <span key={k} className="bar-grow flex-1 rounded-t-sm" style={{ height: `${(m / max) * 100}%`, background: k === d.story.season.peak ? "var(--marigold)" : "#e2ded4", animationDelay: `${k * 40}ms` }} />
              ))}
            </div>
          </div>
          <h3 className="text-lg font-semibold">2. See the story it found</h3>
          <p className="text-sm text-muted-foreground">Your best month, your top seller and what changed. Every figure is added up by code, not written by a model.</p>
        </li>
        <li data-reveal style={{ transitionDelay: "120ms" }} className="flex flex-col gap-4 rounded-2xl border bg-[var(--surface)] p-5">
          <div className="flex h-32 items-end justify-center gap-3 rounded-xl border bg-background p-3">
            <span className="h-full w-12 rounded-md bg-[#e0201b]" /><span className="h-16 w-16 rounded-md bg-[#1f3fb0]" /><span className="h-12 w-20 rounded-md bg-[#1e4d3b]" />
          </div>
          <h3 className="text-lg font-semibold">3. Post the video</h3>
          <p className="text-sm text-muted-foreground">Vertical for Reels and Status, square for the feed, wide for YouTube. Download and post from your phone.</p>
        </li>
      </ol>
    </section>
  );
}

// The check, live: change the figure and watch it get flagged or pass.
function FigureCheck() {
  const d = useShop(SHOPS[0]);
  const real = `${d.multiple}×`;
  const [typed, setTyped] = useState("4.5×");
  const [tries, setTries] = useState(0);
  const ok = typed.replace(/\s/g, "").replace(/x$/i, "×") === real;
  return (
    <section className="border-y bg-[#111] py-20 text-white md:py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 md:grid-cols-2">
        <div data-reveal>
          <p className="text-sm font-semibold text-[var(--marigold)]">The one thing it won't do</p>
          <h2 className="mt-2 text-3xl font-bold !text-white md:text-4xl">It won't post a number that isn't in your file.</h2>
          <p className="mt-4 max-w-md text-white/70">You can rewrite any line of the voice-over. If a figure you type doesn't match your rows, the studio marks it and won't download until it's fixed. Try it here.</p>
        </div>
        <div data-reveal className="rounded-2xl bg-white p-5 text-[#111] shadow-2xl">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Voice-over, line 2</p>
          <div key={tries} className={"mt-3 rounded-xl border p-4 " + (ok ? "border-[var(--match)]/40 bg-[var(--match-soft)]" : "flag-nudge border-[var(--flag)]/40 bg-[var(--flag-soft)]")}>
            <label className="flex flex-wrap items-center gap-2 text-lg">
              <span>That's</span>
              <input value={typed} onChange={(e) => { setTyped(e.target.value); setTries((n) => n + 1); }} aria-label="Figure in the voice-over" size={5}
                className={"fig w-24 rounded-md border bg-white px-2 py-1 text-center font-bold outline-none focus:ring-2 focus:ring-[var(--ring)] " + (ok ? "text-[var(--match)]" : "text-[var(--flag)]")} />
              <span>an average month.</span>
            </label>
            {ok
              ? <p className="mt-3 flex items-center gap-2 text-sm font-medium text-[var(--match)]"><svg viewBox="0 0 24 24" className="tick size-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>Matches your file. Ready to download.</p>
              : <p className="mt-3 text-sm text-[var(--flag)]"><b className="fig">{typed || "That figure"}</b> is not in your file. <button type="button" className="press font-semibold underline underline-offset-2" onClick={() => { setTyped(real); setTries((n) => n + 1); }}>Use {real}</button></p>}
          </div>
          {ok
            ? <a href="/studio" className="press mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#111] py-3 text-sm font-semibold text-white hover:bg-black">Try it with your own file<ArrowRight className="size-4" /></a>
            : <button type="button" disabled className="mt-4 w-full cursor-not-allowed rounded-lg bg-[#d9d5cc] py-3 text-sm font-semibold text-[#5c5c5c]">Download video</button>}
        </div>
      </div>
    </section>
  );
}

function Trust() {
  const items = [
    [ShieldCheck, "Figures from your file", "No AI writes a number. If a figure isn't in your rows, the video won't download."],
    [Lock, "Your file stays with you", "It's read in your browser and never uploaded to a server."],
    [Wallet, "Pay half up front", "For videos we make for you, you pay 50% to start and 50% on delivery."],
    [Mail, "A person replies", `Questions go to ${CONTACT_EMAIL}, answered within one business day.`],
  ];
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 md:py-24">
      <h2 data-reveal className="mb-10 text-3xl font-bold md:text-4xl">Why shop owners can trust it</h2>
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(([Icon, title, text], i) => (
          <div key={title} data-reveal style={{ transitionDelay: `${i * 60}ms` }}>
            <span className="flex size-10 items-center justify-center rounded-xl bg-[var(--accent)]"><Icon className="size-5" /></span>
            <h3 className="mt-4 font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Cta() {
  const [region] = useRegion();
  return (
    <section className="mx-auto max-w-6xl px-4 pb-20">
      <div data-reveal className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-[var(--marigold)] p-8 md:flex-row md:items-center md:p-12">
        <div>
          <h2 className="text-3xl font-bold md:text-4xl">Make your first video free.</h2>
          <p className="mt-2 text-[#111]/80">Three a month, no sign-up. Or we make three for your brand for <b className="fig">{PRICES[region].brandSetup}</b>.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href="/studio" className="press inline-flex items-center gap-2 rounded-lg bg-[#111] px-5 py-3 font-semibold text-white hover:bg-black">Drop your sales file<ArrowRight className="size-4" /></a>
          <a href="/pricing" className="press inline-flex items-center rounded-lg border border-[#111]/20 bg-white/60 px-5 py-3 font-semibold hover:bg-white">See pricing</a>
        </div>
      </div>
    </section>
  );
}

export default function Landing() {
  useReveal();
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Review />
        <Examples />
        <Steps />
        <FigureCheck />
        <Trust />
        <Cta />
      </main>
      <Footer />
    </>
  );
}
