"use client"
import { useState } from "react"
import { Check, Mail } from "lucide-react"
import { Button } from "@/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/ui/card"
import { Slider } from "@/ui/slider"
import { ToggleGroup, ToggleGroupItem } from "@/ui/toggle-group"
import { FREE_EXPORTS } from "../../engine/quota.js"
import { Nav, Footer, useRegion } from "../site/chrome.jsx"

// Plans and prices: docs/specs/021-pricing-and-free-cap.md. India gets its own rupee prices.
export { CONTACT_EMAIL } from "../site/chrome.jsx"
import { CONTACT_EMAIL } from "../site/chrome.jsx"
const mail = (subject) => `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`DataViz AI: ${subject}`)}`

const REGIONS = {
  in: {
    label: "India (₹)", perAd: 499, minimum: 3999, money: (n) => `₹${n.toLocaleString("en-IN")}`,
    brandSetup: { price: "₹2,999", each: "about ₹1,000 a video", href: "https://nirmalsujit.gumroad.com/l/dataviz-brand-setup-india" },
    creator: "₹499", doneForYou: "₹9,980", doneEach: "₹499 a video",
  },
  intl: {
    label: "International ($)", perAd: 12.45, minimum: 99, money: (n) => `$${n.toLocaleString("en")}`,
    brandSetup: { price: "$149", each: "about $50 a video", href: "https://nirmalsujit.gumroad.com/l/dataviz-brand-setup" },
    creator: "$12", doneForYou: "$249", doneEach: "$12.45 a video",
  },
}

const main = (r) => [
  { name: "Free", tagline: "Make it yourself", videos: FREE_EXPORTS, price: r.money(0), unit: "forever", each: `${FREE_EXPORTS} videos a month`, points: [`${FREE_EXPORTS} video exports a month`, "The full studio, voice-over and music", "Unlimited previews and infographic PNGs", "Runs on your device, file never uploaded"], action: "Start now", href: "/studio" },
  { name: "Brand setup", tagline: "We make your first 3", hot: true, videos: 3, price: r.brandSetup.price, unit: "one time", each: r.brandSetup.each, points: ["3 finished ads made from your sales data", "Your colours, logo and tone", "Voice-over, music, captions", "One round of changes", "50% now, 50% on delivery"], action: "Order on Gumroad", href: r.brandSetup.href },
  { name: "Done for you", tagline: "A steady stream of ads", videos: 20, price: r.doneForYou, unit: "a month", each: r.doneEach, points: ["20 ads a month from your data", "Vertical, square or landscape", "One round of changes each", "Cancel any month"], action: "Email us", href: mail("Done for you") },
]

const side = (r) => [
  { name: "Creator", badge: "Coming soon", price: `${r.creator} a month`, text: "30 exports a month in the studio, new styles and voices first.", action: "Get notified", href: mail("Creator plan waitlist") },
  { name: "Distribution partner", price: "$2,500 + 30% of sales", text: "Localisation for one market, hosted under your brand. Scope agreed before work starts.", action: "Talk to us", href: mail("Distribution partner") },
]

const STEPS = [
  ["Order", "Pay the 50% deposit on Gumroad. It takes a minute."],
  ["Send your file", "We email you within one business day for your sales export, logo and colours."],
  ["Get your ads", "Three finished videos with one round of changes, delivered on your order."],
]

const FAQ = [
  ["What counts as a free video?", `Each finished export uses one of your ${FREE_EXPORTS} a month. Previews, edits and infographic PNGs are free and unlimited. The count resets on the 1st.`],
  ["Can a video get a figure wrong?", "No figure is written by a model. Code adds up every number from your rows, and the editor refuses to export a figure that is not in your file."],
  ["Why two prices?", "Businesses in India pay in rupees at a local price. Everyone else pays the international price in dollars."],
  ["Who makes the done-for-you videos?", "We do, with the same studio you can use for free, and every video is checked by hand before delivery."],
]

export default function Pricing() {
  const [ads, setAds] = useState(20)
  const [region, setRegion] = useRegion()
  const r = REGIONS[region]
  return (
    <>
      <Nav current="/pricing" />
      <main className="relative mx-auto flex max-w-6xl flex-col gap-14 px-4 py-14">

        <section className="flex flex-col items-center gap-4 text-center">
          <span className="rounded-full bg-[var(--accent)] px-3 py-1 text-sm font-medium">Pricing</span>
          <h1 className="max-w-3xl text-4xl font-bold tracking-[-0.03em] sm:text-5xl">Make {FREE_EXPORTS} videos a month free, or have us make them for you.</h1>
          <p className="max-w-2xl text-lg text-muted-foreground">Every figure in every video comes from your own sales file.</p>
          <ToggleGroup type="single" variant="outline" size="sm" value={region} onValueChange={(v) => v && setRegion(v)} aria-label="Prices for" className="mt-2">
            {Object.entries(REGIONS).map(([k, v]) => <ToggleGroupItem key={k} value={k} className="px-4">{v.label}</ToggleGroupItem>)}
          </ToggleGroup>
        </section>

        <section className="grid items-stretch gap-5 md:grid-cols-3">
          {main(r).map((p) => (
            <Card key={p.name} className={"relative flex flex-col rounded-2xl " + (p.hot ? "border-2 border-[var(--marigold)] shadow-[0_24px_50px_-24px_rgb(17_17_17/0.35)] md:-my-3 md:py-9" : "")}>
              {p.hot && <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[var(--marigold)] px-3 py-1 text-xs font-semibold text-[#111]">Best place to start</span>}
              <CardHeader className="gap-1">
                <CardTitle className="text-lg">{p.name}</CardTitle>
                <CardDescription>{p.tagline}</CardDescription>
                <div className="mt-4 flex items-baseline gap-2"><span className="font-mono text-4xl font-semibold text-foreground">{p.price}</span><span className="text-sm text-muted-foreground">{p.unit}</span></div>
                <p className="text-sm text-muted-foreground">{p.each}</p>
                <Videos n={p.videos} hot={p.hot} />
              </CardHeader>
              <CardContent className="flex-1"><ul className="space-y-2.5 text-sm">{p.points.map((x) => <li key={x} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-[var(--match)]" />{x}</li>)}</ul></CardContent>
              <CardFooter><Button asChild size="lg" className={"press w-full " + (p.hot ? "bg-[var(--marigold)] text-[#111] hover:bg-[var(--marigold)] hover:brightness-95" : "")} variant={p.hot ? "default" : "outline"}><a href={p.href}>{p.action}</a></Button></CardFooter>
            </Card>
          ))}
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          {side(r).map((p) => (
            <Card key={p.name} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center">
              <div className="flex-1">
                <div className="flex items-center gap-2"><h3 className="font-semibold">{p.name}</h3>{p.badge && <span className="rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">{p.badge}</span>}</div>
                <p className="mt-1 font-mono text-sm text-foreground">{p.price}</p>
                <p className="mt-1 text-sm text-muted-foreground">{p.text}</p>
              </div>
              <Button asChild variant="outline"><a href={p.href}>{p.action}</a></Button>
            </Card>
          ))}
        </section>

        <section className="flex flex-col gap-6">
          <h2 className="text-center text-2xl font-semibold">How a Brand setup order works</h2>
          <ol className="grid gap-4 md:grid-cols-3">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="rounded-xl border bg-card p-5">
                <span className="fig flex size-8 items-center justify-center rounded-full bg-[var(--marigold)] text-sm font-bold text-[#111]">{i + 1}</span>
                <h3 className="mt-3 font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <Card>
          <CardHeader><CardTitle>Estimate a done-for-you month</CardTitle><CardDescription>{r.money(r.perAd)} per ad, with a {r.money(r.minimum)} monthly minimum</CardDescription></CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Slider value={[ads]} min={5} max={100} step={5} onValueChange={([v]) => setAds(v)} aria-label="Ads per month" />
            <p className="text-lg">{ads} ads a month: <b className="font-mono text-foreground">{r.money(Math.max(r.minimum, Math.round(ads * r.perAd)))}</b></p>
          </CardContent>
        </Card>

        <section className="mx-auto flex w-full max-w-3xl flex-col gap-3">
          <h2 className="mb-2 text-center text-2xl font-semibold">Questions</h2>
          {FAQ.map(([q, a]) => (
            <details key={q} className="group rounded-xl border bg-card px-5 py-4">
              <summary className="cursor-pointer list-none font-medium text-foreground marker:hidden">{q}<span className="float-right text-muted-foreground transition-transform group-open:rotate-45">+</span></summary>
              <p className="mt-2 text-sm text-muted-foreground">{a}</p>
            </details>
          ))}
        </section>

        <section className="flex flex-col items-center gap-3 rounded-3xl bg-[var(--surface)] p-8 text-center">
          <h2 className="text-2xl font-semibold">Not sure which plan fits?</h2>
          <p className="text-sm text-muted-foreground">Email us your sales file or a question and we'll reply within one business day.</p>
          <Button asChild size="lg"><a href={mail("Which plan fits?")}><Mail />{CONTACT_EMAIL}</a></Button>
        </section>

        <p className="text-center text-xs text-muted-foreground">The free allowance is counted in this browser. The code is under an MIT-based licence, so you can also run it yourself; paid plans pay for our time making, checking and localising videos.</p>
      </main>
      <Footer />
    </>
  )
}

// one mark per video the plan includes, so the plans compare at a glance
function Videos({ n, hot }) {
  if (!n) return null
  return (
    <div className="mt-3 flex flex-wrap gap-1" aria-label={`${n} videos`}>
      {Array.from({ length: n }, (_, i) => <span key={i} className={"h-4 w-2.5 rounded-[3px] " + (hot ? "bg-[var(--marigold)]" : "bg-foreground")} style={{ animation: `pop var(--motion-surface-enter) ${i * 25}ms both` }} />)}
    </div>
  )
}
