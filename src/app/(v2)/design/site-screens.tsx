"use client"
import { useState } from "react"
import { Clapperboard, Download, Share2, Image as Img, Upload, Check, FileSpreadsheet } from "lucide-react"
import { Button } from "@/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/ui/card"
import { Progress } from "@/ui/progress"
import { Slider } from "@/ui/slider"
import { SidebarTrigger } from "@/ui/sidebar"

const Top = ({ children }: { children?: React.ReactNode }) => (
  <header className="flex h-14 items-center gap-2 border-b px-4"><div className="flex-1 font-bold">DataViz AI</div>{children}</header>
)
const Video = ({ className = "h-[420px]" }) => <img src="/design/frame.png" alt="Video made from a sales file" className={"rounded-lg border " + className} />

export function Landing() {
  return (
    <>
      <Top><Button variant="ghost" size="sm" asChild><a href="?screen=pricing">Pricing</a></Button><Button size="sm" asChild><a href="?screen=start">Open studio</a></Button></Top>
      <main className="mx-auto grid max-w-5xl items-center gap-10 px-4 py-10 md:grid-cols-[1.2fr_1fr] md:py-16">
        <div className="flex flex-col items-start gap-5">
          <h1 className="text-4xl font-bold tracking-tight md:text-5xl">Your sales file, told as a video</h1>
          <p className="max-w-md text-muted-foreground">It finds the month that carried your year, writes the voice-over and animates the story. Every figure comes from your file.</p>
          <div className="flex flex-wrap gap-3"><Button size="lg" asChild><a href="?screen=start"><Clapperboard />Make my video</a></Button><Button size="lg" variant="outline" asChild><a href="?screen=pricing">Have us make it</a></Button></div>
          <p className="text-sm text-muted-foreground">Free in your browser. No account, and your file is never uploaded.</p>
        </div>
        <div className="flex justify-center"><Video className="h-[520px]" /></div>
      </main>
    </>
  )
}

export function Start() {
  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3 font-medium"><SidebarTrigger />New video</header>
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4 md:py-12">
        <h1 className="text-3xl font-bold tracking-tight">Add your sales file</h1>
        <label className="flex cursor-pointer flex-col items-center gap-3 rounded-xl border-2 border-dashed p-10 text-center focus-within:border-primary">
          <Upload className="size-8 text-primary" /><span className="font-medium">Choose a CSV file</span>
          <span className="text-sm text-muted-foreground">It needs a date column and an amount column</span>
          <input type="file" accept=".csv" className="sr-only" />
        </label>
        <Button variant="outline" size="lg"><FileSpreadsheet />Try sample sales</Button>
        <p className="text-center text-sm text-muted-foreground">Your file is read on this device and never uploaded.</p>
      </main>
    </>
  )
}

export function Exporting() {
  return (
    <>
      <Top />
      <main className="mx-auto flex max-w-sm flex-col items-center gap-5 p-6">
        <h1 className="text-2xl font-bold">Making your video</h1>
        <Video />
        <Progress value={68} aria-label="Export progress" />
        <p className="text-sm text-muted-foreground">68% done. Keep this screen open until it finishes.</p>
        <Button variant="outline" className="w-full">Cancel</Button>
      </main>
    </>
  )
}

export function Done() {
  return (
    <>
      <Top><Button variant="ghost" size="sm">Back to editing</Button></Top>
      <main className="mx-auto flex max-w-3xl flex-col items-center gap-8 p-6 md:flex-row md:py-14">
        <Video className="h-[420px] md:h-[520px]" />
        <div className="flex w-full flex-col gap-3 md:max-w-xs">
          <h1 className="flex items-center gap-2 text-2xl font-bold"><Check className="text-primary" />Your video is ready</h1>
          <p className="text-sm text-muted-foreground">Vertical, 25 seconds</p>
          <Button size="lg"><Download />Download video</Button>
          <Button size="lg" variant="outline"><Share2 />Share</Button>
          <Button size="lg" variant="outline"><Img />Save as an image</Button>
          <Button variant="ghost">Make another</Button>
        </div>
      </main>
    </>
  )
}

// Prices are the ones on the current pricing page.
const PLANS = [
  ["Self-serve", "$0", "", ["The full studio", "AI voice-over and music", "Unlimited exports on your device"], "Start now"],
  ["Brand setup", "$149", "once", ["Your colours, logo and tone", "3 finished ads from your data", "One round of changes"], "Get in touch"],
  ["Done for you", "$249", "a month", ["20 ads a month from your data", "Vertical, square or landscape", "One round of changes each"], "Get in touch"],
  ["Distribution partner", "$2,500", "+ 30% of sales", ["Localisation for one market", "Hosted under your brand", "Scope agreed before work starts"], "Get in touch"],
] as const

export function Pricing() {
  const [ads, setAds] = useState(20)
  return (
    <>
      <Top><Button size="sm" asChild><a href="?screen=start">Open studio</a></Button></Top>
      <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10">
        <div><h1 className="text-3xl font-bold">Pricing</h1><p className="mt-2 text-sm text-muted-foreground">Early-access prices in US dollars. There is no online checkout yet; paid work is agreed directly.</p></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PLANS.map(([name, price, unit, points, action]) => (
            <Card key={name} className={name === "Done for you" ? "border-primary" : ""}>
              <CardHeader><CardDescription>{name}</CardDescription><CardTitle className="text-3xl">{price}</CardTitle><p className="min-h-5 text-xs text-muted-foreground">{unit}</p></CardHeader>
              <CardContent className="flex-1"><ul className="space-y-2 text-sm">{points.map((x) => <li key={x} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-primary" />{x}</li>)}</ul></CardContent>
              <CardFooter><Button className="w-full" variant={name === "Done for you" ? "default" : "outline"}>{action}</Button></CardFooter>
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
