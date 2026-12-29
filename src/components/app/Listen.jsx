"use client"
// Blind listening test for the voice-over: the same two lines in each voice, names hidden until every one is rated.
import { useEffect, useState } from "react"
import { Play, Copy } from "lucide-react"
import { Button } from "@/ui/button"
import { audioContext, synthesize } from "../../engine/audio.js"
import Top from "./Top.jsx"

const VOICES = [["af_heart", "Heart (female, US)"], ["am_michael", "Michael (male, US)"], ["bf_emma", "Emma (female, UK)"], ["af_bella", "Bella (female, US)"], ["am_fenrir", "Fenrir (male, US)"]]
const LINES = ["In 2004, November brought in 1.09M.", "So be ready by October."]

export default function Listen() {
  const [order, setOrder] = useState(VOICES)
  const [scores, setScores] = useState({})
  const [status, setStatus] = useState("")
  const [busy, setBusy] = useState(false)
  // shuffled after the first paint, so the built page and the browser agree
  useEffect(() => { setOrder([...VOICES].map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v)) }, [])
  const done = order.every(([id]) => scores[id])
  const result = VOICES.map(([id, name]) => `${name}: ${scores[id] ?? "-"}`).join("\n")

  async function play(id) {
    setBusy(true)
    try {
      await audioContext().resume()
      const clips = await synthesize(LINES, id, setStatus)
      let at = audioContext().currentTime
      for (const clip of clips) {
        const source = audioContext().createBufferSource()
        source.buffer = clip
        source.connect(audioContext().destination)
        source.start(at)
        at += clip.duration + 0.3
      }
      setStatus("")
    } catch (error) {
      setStatus(`The voice could not load: ${error.message}`)
    }
    setBusy(false)
  }

  return (
    <>
      <Top><Button size="sm" asChild><a href="/studio">Open studio</a></Button></Top>
      <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-10">
        <h1 className="text-3xl font-semibold">Which voice sounds best?</h1>
        <p className="text-muted-foreground">Play each one and give it a score from 1 (hard to listen to) to 5 (sounds like a person). Names appear when all are scored. The first play downloads the voice model.</p>
        <ul className="divide-y border-y">
          {order.map(([id, name], i) => (
            <li key={id} className="flex flex-wrap items-center gap-3 py-3">
              <Button variant="outline" size="sm" disabled={busy} onClick={() => play(id)}><Play />Voice {i + 1}</Button>
              <div className="flex gap-1" role="group" aria-label={`Score for voice ${i + 1}`}>
                {[1, 2, 3, 4, 5].map((n) => <Button key={n} size="sm" variant={scores[id] === n ? "default" : "ghost"} aria-pressed={scores[id] === n} onClick={() => setScores({ ...scores, [id]: n })}>{n}</Button>)}
              </div>
              {done && <span className="text-sm text-muted-foreground">{name}</span>}
            </li>
          ))}
        </ul>
        <p className="min-h-5 text-sm text-muted-foreground" role="status">{status}</p>
        {done && <Button className="self-start" onClick={() => navigator.clipboard.writeText(result).then(() => setStatus("Copied. Send it to the person who shared this page."), () => setStatus(result))}><Copy />Copy my scores</Button>}
      </main>
    </>
  )
}
