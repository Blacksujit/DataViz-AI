"use client"
import { useState } from "react"
import { Check } from "lucide-react"
import { Button } from "@/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/ui/card"
import { Slider } from "@/ui/slider"
import Top from "./Top.jsx"

// Prices are the ones on the current pricing page.
const BRAND_SETUP_ORDER = "https://nirmalsujit.gumroad.com/l/dataviz-brand-setup"
const hrefFor = (action) => action === "Start now" ? "/studio" : action === "Order on Gumroad" ? BRAND_SETUP_ORDER : "https://sujit.top"
const PLANS = [
  ["Self-serve", "$0", "", ["The full studio", "AI voice-over and music", "Unlimited exports on your device"], "Start now"],
  ["Brand setup", "$149", "once", ["Your colours, logo and tone", "3 finished ads from your data", "One round of changes"], "Order on Gumroad"],
  ["Done for you", "$249", "a month", ["20 ads a month from your data", "Vertical, square or landscape", "One round of changes each"], "Get in touch"],
  ["Distribution partner", "$2,500", "+ 30% of sales", ["Localisation for one market", "Hosted under your brand", "Scope agreed before work starts"], "Get in touch"],
] 

export default function Pricing() {
  const [ads, setAds] = useState(20)
  return (
    <>
      <Top><Button size="sm" asChild><a href="/studio">Open studio</a></Button></Top>
      <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10">
        <div><h1 className="text-4xl font-semibold">Pricing</h1><p className="mt-2 text-sm text-muted-foreground">Early-access prices in US dollars. Brand setup can be ordered on Gumroad, with 50% paid upfront and 50% on delivery. Businesses in India can <a className="underline" href="https://nirmalsujit.gumroad.com/l/dataviz-brand-setup-india">order it for ₹2,999</a>. Other paid plans are agreed directly.</p></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PLANS.map(([name, price, unit, points, action]) => (
            <Card key={name} className={name === "Done for you" ? "border-primary" : ""}>
              <CardHeader><CardDescription>{name}</CardDescription><CardTitle className="font-mono text-3xl">{price}</CardTitle><p className="min-h-5 text-xs text-muted-foreground">{unit}</p></CardHeader>
              <CardContent className="flex-1"><ul className="space-y-2 text-sm">{points.map((x) => <li key={x} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-primary" />{x}</li>)}</ul></CardContent>
              <CardFooter><Button asChild className="w-full" variant={name === "Done for you" ? "default" : "outline"}><a href={hrefFor(action)}>{action}</a></Button></CardFooter>
            </Card>
          ))}
        </div>
        <Card>
          <CardHeader><CardTitle>Estimate a monthly plan</CardTitle><CardDescription>$12.45 per ad, with a $99 monthly minimum</CardDescription></CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Slider value={[ads]} min={5} max={100} step={5} onValueChange={([v]) => setAds(v)} aria-label="Ads per month" />
            <p className="text-lg">{ads} ads a month: <b>${Math.max(99, Math.round(ads * 12.45)).toLocaleString("en")}</b></p>
          </CardContent>
        </Card>
      </main>
    </>
  )
}
