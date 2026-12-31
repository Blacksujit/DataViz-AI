"use client"
import { useEffect, useState } from "react"
import { Slider } from "@/ui/slider"
import { ToggleGroup, ToggleGroupItem } from "@/ui/toggle-group"
import { FREE_EXPORTS } from "../../engine/quota.js"
import SiteTop from "../till/SiteTop.jsx"
import Receipt from "../till/Receipt.jsx"
import LineItem from "../till/LineItem.jsx"
import Questions from "../till/Questions.jsx"
import Footer from "../till/Footer.jsx"

// Plans and prices: docs/specs/021-pricing-and-free-cap.md. India gets its own rupee prices.
import { CONTACT_EMAIL } from "../till/contact.js"
export { CONTACT_EMAIL }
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
  { name: "Free", tagline: "Make it yourself", price: r.money(0), unit: "forever", each: `${FREE_EXPORTS} videos a month`, points: [`${FREE_EXPORTS} video exports a month`, "The full studio, voice-over and music", "Unlimited previews and infographic PNGs", "Runs on your device, file never uploaded"], action: "Start now", href: "/studio" },
  { name: "Brand setup", tagline: "We make your first 3", hot: true, price: r.brandSetup.price, unit: "one time", each: r.brandSetup.each, points: ["3 finished ads made from your sales data", "Your colours, logo and tone", "Voice-over, music, captions", "One round of changes", "50% now, 50% on delivery"], action: "Order on Gumroad", href: r.brandSetup.href },
  { name: "Done for you", tagline: "A steady stream of ads", price: r.doneForYou, unit: "a month", each: r.doneEach, points: ["20 ads a month from your data", "Vertical, square or landscape", "One round of changes each", "Cancel any month"], action: "Email us", href: mail("Done for you") },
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
  const [region, setRegion] = useState("intl")
  // the page is static, so the visitor's region is guessed after it loads
  useEffect(() => {
    try { if (/^Asia\/(Kolkata|Calcutta)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone)) setRegion("in") } catch {}
  }, [])
  const r = REGIONS[region]
  const plans = main(r)
  return (
    <div className="paper min-h-screen">
      <SiteTop action={{ href: "/studio", label: "Open studio" }} extra={<a href={mail("Question")} className="hidden text-sm hover:underline md:inline">Email us</a>} />
      <main className="mx-auto flex max-w-6xl flex-col gap-16 px-4 py-12 md:py-16">
        <section className="flex flex-col items-start gap-5">
          <p className="fig m-0 text-sm text-muted-foreground">Rate card</p>
          <h1 className="sign m-0 max-w-4xl text-5xl sm:text-6xl">Make {FREE_EXPORTS} videos a month yourself, or have us make them.</h1>
          <p className="m-0 max-w-2xl text-lg text-muted-foreground">Every plan uses the same studio, and every figure in every video comes from your own file.</p>
          <ToggleGroup type="single" variant="outline" size="sm" value={region} onValueChange={(v) => v && setRegion(v)} aria-label="Prices for">
            {Object.entries(REGIONS).map(([k, v]) => <ToggleGroupItem key={k} value={k} className="px-4">{v.label}</ToggleGroupItem>)}
          </ToggleGroup>
        </section>

        <section className="grid items-start gap-6 md:grid-cols-[1fr_1.15fr_1fr]">
          {plans.map((p) => (
            <div key={p.name} className={"flex flex-col gap-4 " + (p.hot ? "md:-mt-4" : "")}>
              <Receipt title={p.tagline} className={p.hot ? "border-2 border-b-0 border-[var(--ink)]" : ""}
                total={<div className="flex flex-col gap-1"><div className="flex items-baseline justify-between gap-3"><span className="font-semibold">{p.name}</span><span className={"fig text-3xl font-semibold " + (p.hot ? "text-[var(--mark)]" : "")}>{p.price}</span></div><span className="text-right text-sm text-muted-foreground">{p.unit} · {p.each}</span></div>}>
                {p.hot && <li className="mb-1"><span className="stamp">RECOMMENDED</span></li>}
                {p.points.map((x) => <li key={x} className="flex gap-2 text-[15px]"><span aria-hidden="true" className="fig text-muted-foreground">·</span>{x}</li>)}
              </Receipt>
              <a href={p.href} className={"inline-flex h-12 items-center justify-center rounded-sm px-5 font-semibold " + (p.hot ? "bg-primary text-primary-foreground hover:brightness-110" : "border-2 border-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--paper)]")}>{p.action}</a>
            </div>
          ))}
        </section>

        <section className="grid gap-x-12 gap-y-6 border-t pt-8 md:grid-cols-2">
          {side(r).map((p) => (
            <div key={p.name} className="flex flex-col gap-2">
              <ul className="m-0 p-0"><LineItem label={<span className="font-semibold">{p.name}{p.badge && <span className="stamp ml-3">{p.badge.toUpperCase()}</span>}</span>}>{p.price}</LineItem></ul>
              <p className="m-0 text-muted-foreground">{p.text}</p>
              <a href={p.href} className="self-start text-sm font-semibold underline underline-offset-4">{p.action}</a>
            </div>
          ))}
        </section>

        <section className="grid gap-10 md:grid-cols-[1fr_1fr]">
          <div>
            <h2 className="sign m-0 mb-6 text-3xl">How a Brand setup order works</h2>
            <ul className="m-0 flex flex-col gap-4 p-0 text-lg">
              {STEPS.map(([title, text]) => <li key={title} className="flex flex-col"><span className="font-semibold">{title}</span><span className="text-base text-muted-foreground">{text}</span></li>)}
            </ul>
          </div>
          <Receipt title="Done for you, estimate" className="self-start" total={<ul className="m-0 p-0"><LineItem label="A month" strong peak>{r.money(Math.max(r.minimum, Math.round(ads * r.perAd)))}</LineItem></ul>}>
            <LineItem label="Per ad">{r.money(r.perAd)}</LineItem>
            <LineItem label="Monthly minimum">{r.money(r.minimum)}</LineItem>
            <LineItem label="Ads a month">{ads}</LineItem>
            <li className="pt-2"><Slider value={[ads]} min={5} max={100} step={5} onValueChange={([v]) => setAds(v)} aria-label="Ads per month" /></li>
          </Receipt>
        </section>

        <section>
          <h2 className="sign m-0 mb-8 text-3xl">Questions</h2>
          <Questions items={FAQ} />
        </section>

        <section className="flex flex-wrap items-end justify-between gap-6 bg-[var(--ink)] px-6 py-10 text-[var(--paper)]">
          <div>
            <p className="sign m-0 text-3xl text-[var(--paper)]">Not sure which plan fits?</p>
            <p className="m-0 mt-2 text-[#c9c5bc]">Send your sales file or a question. We reply within one business day.</p>
          </div>
          <a href={mail("Which plan fits?")} className="fig inline-flex h-12 items-center rounded-sm bg-primary px-5 font-semibold text-primary-foreground hover:brightness-110">{CONTACT_EMAIL}</a>
        </section>

        <p className="m-0 text-sm text-muted-foreground">The free allowance is counted in this browser. The code is MIT licensed, so you can also run it yourself; paid plans pay for our time making, checking and localising videos.</p>
      </main>
      <Footer />
    </div>
  )
}
