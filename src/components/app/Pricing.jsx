"use client"
import { useEffect, useState } from "react"
import { Check } from "lucide-react"
import { Button } from "@/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/ui/card"
import { Slider } from "@/ui/slider"
import { ToggleGroup, ToggleGroupItem } from "@/ui/toggle-group"
import { FREE_EXPORTS } from "../../engine/quota.js"
import Top from "./Top.jsx"

// Plans and prices: docs/specs/021-pricing-and-free-cap.md. India gets its own rupee prices.
const CONTACT = "https://sujit.top"
const REGIONS = {
  in: {
    label: "India (₹)", perAd: 499, minimum: 3999, money: (n) => `₹${n.toLocaleString("en-IN")}`,
    brandSetup: { price: "₹2,999", href: "https://nirmalsujit.gumroad.com/l/dataviz-brand-setup-india" },
    creator: "₹499", doneForYou: "₹9,980",
  },
  intl: {
    label: "International ($)", perAd: 12.45, minimum: 99, money: (n) => `$${n.toLocaleString("en")}`,
    brandSetup: { price: "$149", href: "https://nirmalsujit.gumroad.com/l/dataviz-brand-setup" },
    creator: "$12", doneForYou: "$249",
  },
}

const plans = (r) => [
  { name: "Free", price: r.money(0), unit: "", points: [`${FREE_EXPORTS} video exports a month`, "The full studio, voice-over and music", "Unlimited previews and infographic PNGs", "Runs on your device, file never uploaded"], action: "Start now", href: "/studio" },
  { name: "Creator", soon: true, price: r.creator, unit: "a month", points: ["30 video exports a month", "Everything in Free", "New styles and voices first"], action: "Tell me when it opens", href: CONTACT },
  { name: "Brand setup", hot: true, price: r.brandSetup.price, unit: "once", points: ["Your colours, logo and tone", "3 finished ads made for you from your data", "One round of changes", "50% now, 50% on delivery"], action: "Order on Gumroad", href: r.brandSetup.href },
  { name: "Done for you", price: r.doneForYou, unit: "a month", points: ["20 ads a month from your data", "Vertical, square or landscape", "One round of changes each"], action: "Get in touch", href: CONTACT },
  { name: "Distribution partner", price: "$2,500", unit: "+ 30% of sales", points: ["Localisation for one market", "Hosted under your brand", "Scope agreed before work starts"], action: "Get in touch", href: CONTACT },
]

export default function Pricing() {
  const [ads, setAds] = useState(20)
  const [region, setRegion] = useState("intl")
  // the page is static, so the visitor's region is guessed after it loads
  useEffect(() => {
    try { if (/^Asia\/(Kolkata|Calcutta)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone)) setRegion("in") } catch {}
  }, [])
  const r = REGIONS[region]
  return (
    <>
      <Top><Button size="sm" asChild><a href="/studio">Open studio</a></Button></Top>
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-semibold">Pricing</h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Make {FREE_EXPORTS} videos a month free in the studio, or have us make them for you. Brand setup is ordered on Gumroad; other paid plans are agreed directly.</p>
          </div>
          <ToggleGroup type="single" variant="outline" size="sm" value={region} onValueChange={(v) => v && setRegion(v)} aria-label="Prices for">
            {Object.entries(REGIONS).map(([k, v]) => <ToggleGroupItem key={k} value={k}>{v.label}</ToggleGroupItem>)}
          </ToggleGroup>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {plans(r).map((p) => (
            <Card key={p.name} className={p.hot ? "border-primary" : ""}>
              <CardHeader>
                <CardDescription className="flex items-center gap-2">{p.name}{p.soon && <span className="rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-wide">Soon</span>}{p.hot && <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] uppercase tracking-wide text-primary-foreground">Popular</span>}</CardDescription>
                <CardTitle className="font-mono text-3xl">{p.price}</CardTitle>
                <p className="min-h-5 text-xs text-muted-foreground">{p.unit}</p>
              </CardHeader>
              <CardContent className="flex-1"><ul className="space-y-2 text-sm">{p.points.map((x) => <li key={x} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-primary" />{x}</li>)}</ul></CardContent>
              <CardFooter><Button asChild className="w-full" variant={p.hot ? "default" : "outline"}><a href={p.href}>{p.action}</a></Button></CardFooter>
            </Card>
          ))}
        </div>
        <Card>
          <CardHeader><CardTitle>Estimate a done-for-you month</CardTitle><CardDescription>{r.money(r.perAd)} per ad, with a {r.money(r.minimum)} monthly minimum</CardDescription></CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Slider value={[ads]} min={5} max={100} step={5} onValueChange={([v]) => setAds(v)} aria-label="Ads per month" />
            <p className="text-lg">{ads} ads a month: <b>{r.money(Math.max(r.minimum, Math.round(ads * r.perAd)))}</b></p>
          </CardContent>
        </Card>
        <p className="text-xs text-muted-foreground">The free allowance is counted in this browser. The code is MIT licensed, so you can also run it yourself; paid plans pay for our time making, checking and localising videos.</p>
      </main>
    </>
  )
}
