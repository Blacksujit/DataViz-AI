"use client"
import { Clapperboard, FileSpreadsheet, ListChecks, Download, Plus, Star } from "lucide-react"
import Github from "./Github.jsx"
import { Button } from "@/ui/button"
import Top from "./Top.jsx"
import Player from "./Player.jsx"

const REPO = "https://github.com/Blacksujit/DataViz-AI"
const QUESTIONS = [
  ["Is my file uploaded?", "No. It is read and turned into a video in your browser. Exports you keep under My videos are stored on this device too."],
  ["What file do I need?", "A CSV or Excel export with a date and an amount for each sale. A full year with one stand-out month gets the year story. Six months or more can show a fall, a new best seller or steady growth."],
  ["Can it get a figure wrong?", "Code adds up every figure from your rows. No model writes numbers. If you type one that is not in your file, the editor flags it and will not export."],
  ["Does it work without a connection?", "The page and the music open offline after one visit. The AI voice has to download once, on first use."],
]
const STEPS = [
  [FileSpreadsheet, "Add your file", "A CSV or Excel export. It is read on your device and never uploaded."],
  [ListChecks, "Check what it found", "Your best month, how far above the others it was, and what sold most. Pick a style."],
  [Download, "Edit and export", "Change the script, voice, music and brand, then save it vertical, square or wide."],
]

export default function Landing() {
  return (
    <>
      <Top><Button variant="ghost" size="sm" asChild><a href={REPO} aria-label="GitHub"><Github /><span className="hidden sm:inline">GitHub</span></a></Button><Button variant="ghost" size="sm" asChild><a href="/pricing">Pricing</a></Button><Button size="sm" asChild><a href="/studio">Open studio</a></Button></Top>
      <main className="mx-auto grid max-w-5xl items-center gap-10 px-4 py-10 md:grid-cols-[1.2fr_1fr] md:py-16">
        <div className="flex flex-col items-start gap-5">
          <h1 className="text-4xl font-semibold leading-[1.05] !tracking-[-0.035em] sm:text-5xl md:text-6xl">Your sales file, told as a video</h1>
          <p className="max-w-md text-lg text-muted-foreground">It finds the story in your numbers, such as the month that carried your year or a new best seller, writes the voice-over and animates it. Every figure comes from your file.</p>
          <div className="flex flex-wrap gap-3"><Button size="lg" asChild><a href="/studio"><Clapperboard />Make my video</a></Button><Button size="lg" variant="outline" asChild><a href="/pricing">Have us make it</a></Button></div>
          <p className="text-sm text-muted-foreground">Free in your browser. No account, and your file is never uploaded.</p>
        </div>
        <div className="flex justify-center"><Player className="h-[520px] w-auto max-w-full rounded-lg border" /></div>
      </main>
      <section className="mx-auto max-w-5xl px-4 pb-16">
        <h2 className="mb-6 text-2xl font-semibold md:text-3xl">How it works</h2>
        <ol className="grid gap-4 md:grid-cols-3">
          {STEPS.map(([Icon, name, text]) => (
            <li key={name} className="flex flex-col gap-2 rounded-xl border bg-card p-5"><Icon className="size-6 text-primary" /><h3 className="font-medium">{name}</h3><p className="text-sm text-muted-foreground">{text}</p></li>
          ))}
        </ol>
        <h2 className="mb-4 mt-14 text-2xl font-semibold md:text-3xl">Questions</h2>
        <div className="max-w-2xl divide-y border-y">
          {QUESTIONS.map(([q, a]) => (
            <details key={q} className="group py-4"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">{q}<Plus className="size-4 shrink-0 text-muted-foreground group-open:rotate-45" /></summary><p className="mt-2 max-w-prose text-muted-foreground">{a}</p></details>
          ))}
        </div>
        <div className="mt-10 flex flex-col items-start gap-3 pt-2">
          <p className="max-w-md text-muted-foreground">DataViz AI is open source under an MIT-based licence with conditions on credit and use. If it is useful to you, a star helps other people find it.</p>
          <Button variant="outline" asChild><a href={REPO}><Github />Star on GitHub</a></Button>
        </div>
      </section>
    </>
  )
}

