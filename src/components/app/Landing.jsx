"use client"
import { Clapperboard } from "lucide-react"
import { Button } from "@/ui/button"
import Top from "./Top.jsx"
import Player from "./Player.jsx"

export default function Landing() {
  return (
    <>
      <Top><Button variant="ghost" size="sm" asChild><a href="/pricing">Pricing</a></Button><Button size="sm" asChild><a href="/studio">Open studio</a></Button></Top>
      <main className="mx-auto grid max-w-5xl items-center gap-10 px-4 py-10 md:grid-cols-[1.2fr_1fr] md:py-16">
        <div className="flex flex-col items-start gap-5">
          <h1 className="text-4xl font-bold tracking-tight md:text-5xl">Your sales file, told as a video</h1>
          <p className="max-w-md text-muted-foreground">It finds the month that carried your year, writes the voice-over and animates the story. Every figure comes from your file.</p>
          <div className="flex flex-wrap gap-3"><Button size="lg" asChild><a href="/studio"><Clapperboard />Make my video</a></Button><Button size="lg" variant="outline" asChild><a href="/pricing">Have us make it</a></Button></div>
          <p className="text-sm text-muted-foreground">Free in your browser. No account, and your file is never uploaded.</p>
        </div>
        <div className="flex justify-center"><Player className="h-[520px] w-auto max-w-full rounded-lg border" /></div>
      </main>
    </>
  )
}

