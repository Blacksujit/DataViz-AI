"use client"
// The landing page, set as the till roll a shop already has (spec 022). Every figure on it is computed from the sample file.
import Github from "./Github.jsx"
import Player from "./Player.jsx"
import SiteTop, { REPO } from "../till/SiteTop.jsx"
import Receipt from "../till/Receipt.jsx"
import LineItem from "../till/LineItem.jsx"
import Chart from "../till/Chart.jsx"
import Questions from "../till/Questions.jsx"
import Footer from "../till/Footer.jsx"
import { buildStory } from "../../engine/story.js"
import { planAd, adLength } from "../../engine/ad.js"
import { MONTHS } from "../../engine/season.js"
import { SAMPLES } from "../studio/samples.js"
import { FREE_EXPORTS } from "../../engine/quota.js"
import { useRegion, BRAND_SETUP } from "../till/region.js"

const story = buildStory(SAMPLES["Toy vehicle sales"])
const f = story.season
const seconds = Math.round(adLength(planAd(story, {})))
const total = f.months.reduce((a, b) => a + b, 0)
const n = (v) => v.toLocaleString("en")

const QUESTIONS = [
  ["Is my file uploaded?", "No. It is read and turned into a video in your browser. Videos you keep under My videos stay on this device too."],
  ["What file do I need?", "A CSV or Excel export with a date and an amount for each sale. A full year with one stand-out month gets the year story. Six months or more can show a fall, a new best seller or steady growth."],
  ["Can it get a figure wrong?", "Code adds up every figure from your rows. No model writes numbers. If you type one that is not in your file, the editor flags it and will not export."],
  ["Does it work without a connection?", "The page and the music open offline after one visit. The AI voice downloads once, on first use."],
]

export default function Landing() {
  const [region] = useRegion()
  const setup = BRAND_SETUP[region]
  return (
    <div className="paper min-h-screen">
      <SiteTop action={{ href: "/studio", label: "Make my video" }} />

      <main className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-12 md:grid-cols-[1.25fr_1fr] md:py-20">
        <div className="flex flex-col items-start gap-6">
          <p className="fig m-0 text-sm text-muted-foreground">From {n(f.rows)} rows of a toy shop's {f.year} sales:</p>
          <h1 className="sign m-0 text-5xl sm:text-6xl lg:text-7xl">{MONTHS[f.peak]} carried the whole year.</h1>
          <p className="m-0 max-w-[34rem] text-lg text-muted-foreground">DataViz AI reads your sales file, finds a story like this one, writes the voice-over and turns it into a video ad you can post. Every figure is checked against your file.</p>
          <div className="flex flex-wrap items-center gap-4">
            <a href="/studio" className="inline-flex h-12 items-center rounded-sm bg-primary px-6 font-semibold text-primary-foreground hover:brightness-110">Make my video</a>
            <a href="/pricing" className="inline-flex h-12 items-center rounded-sm border-2 border-[var(--ink)] px-6 font-semibold hover:bg-[var(--ink)] hover:text-[var(--paper)]">Have us make it</a>
          </div>
          <p className="m-0 text-sm text-muted-foreground">{FREE_EXPORTS} free videos a month in your browser. No account, and your file never leaves your device.</p>
        </div>
        <div className="rounded-[10px] bg-[var(--screen)] p-4 text-[var(--screen-ink)]">
          <Player className="mx-auto block h-[min(70vh,560px)] w-auto max-w-full rounded-md" />
          <p className="fig m-0 mt-3 flex justify-between text-xs text-[var(--screen-soft)]"><span>Made from that file</span><span>{seconds} s · 9:16</span></p>
        </div>
      </main>

      <section className="border-t bg-[#f4f3ef]">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="sign m-0 mb-10 text-3xl md:text-4xl">What it found in that file</h2>
            <Chart title={`${MONTHS[f.peak]} sold ${f.multiple}× an average month`} note={`Sales by month, ${f.year}`} values={f.months} labels={MONTHS.map((m) => m[0])} peak={f.peak} peakLabel={n(f.value)} />
          </div>
          <Receipt title={`Sales file, ${f.year}`} className="self-start" total={<ul className="m-0 p-0"><LineItem label="Year total" strong>{n(total)}</LineItem></ul>}>
            <LineItem label="Rows read">{n(f.rows)}</LineItem>
            <LineItem label="Best month">{MONTHS[f.peak]}</LineItem>
            <LineItem label={`${MONTHS[f.peak]} sales`} peak checked>{n(f.value)}</LineItem>
            <LineItem label="Against an average month" checked>{f.multiple}×</LineItem>
            {f.category && <LineItem label={`Top line: ${f.category.top}`}>{f.category.share}%</LineItem>}
          </Receipt>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="sign m-0 mb-8 text-3xl md:text-4xl">How it works</h2>
        <ul className="m-0 flex max-w-3xl flex-col gap-5 p-0 text-lg">
          <LineItem label="You drop in a sales export">CSV or Excel</LineItem>
          <LineItem label="It is read on your device">never uploaded</LineItem>
          <LineItem label="Code finds the story and adds up every figure">no model writes a number</LineItem>
          <LineItem label="You change the script, voice, music and brand">in the studio</LineItem>
          <LineItem label="You download the video">vertical, square or wide</LineItem>
        </ul>
      </section>

      <section className="border-y bg-[var(--ink)] text-[var(--paper)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-6 px-4 py-12">
          <div>
            <p className="sign m-0 text-3xl text-[var(--paper)] md:text-4xl">{FREE_EXPORTS} videos a month, free.</p>
            <p className="m-0 mt-2 text-[#c9c5bc]">Or we make three for your brand for {setup.price}, about {setup.each} a video.</p>
          </div>
          <a href="/pricing" className="inline-flex h-12 items-center rounded-sm bg-primary px-6 font-semibold text-primary-foreground hover:brightness-110">See pricing</a>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="sign m-0 mb-8 text-3xl md:text-4xl">Questions</h2>
        <Questions items={QUESTIONS} />
        <div className="mt-12 flex flex-wrap items-center gap-4">
          <p className="m-0 max-w-md text-muted-foreground">The code is open. If it is useful to you, a star helps other people find it.</p>
          <a href={REPO} className="inline-flex h-10 items-center gap-2 rounded-sm border-2 border-[var(--ink)] px-4 text-sm font-semibold"><Github className="size-4" />Star on GitHub</a>
        </div>
      </section>
      <Footer />
    </div>
  )
}
