import { Clapperboard, Upload } from "lucide-react";
import { Button } from "@/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/ui/card";
import { SidebarTrigger } from "@/ui/sidebar";
import { mn, shortFigure, factCandidates, seasonBeats, seasonScript } from "../../engine/season.js";
import Frame from "../Frame.jsx";
import Styles from "./Styles.jsx";

const HEADLINE = {
  "two-peaks": (f) => `${mn(f, f.peak)} and ${mn(f, f.second.index)} carried your year.`,
  steady: () => "A steady year, month after month.",
  days: (f) => (f.bestDay ? `${f.bestDay.day} ${mn(f, f.bestDay.month)} was your best day.` : "Your busiest days, found."),
};
const NAMES = { "fact-best-week": "Best week", "fact-daily": "Daily rate", "fact-order": "Biggest order", "season-share": "Top seller", "fact-top-seller": "Top seller", "fact-yoy": "Year on year", "fact-best-day": "Best day", "fact-weekday": "Busiest weekday",
  "fact-festival": "Festival", "fact-rising": "Rising star", "fact-streak": "Streak", "fact-milestone": "Milestone" };

// Every fact the file supports, as cards: the owner keeps up to three in the video and drops the rest.
function FactCards({ s, f }) {
  const found = factCandidates(f).map(([type]) => type);
  if (!found.length) return null;
  const chosen = seasonBeats(f, s.facts, s.review).slice(2, -1);
  const lang = s.draft.lang;
  const lines = seasonScript(f, {}, found.slice(0, 3), lang);
  const text = (type) => lines[type] ?? seasonScript(f, {}, [type], lang)[type];
  const toggle = (type) => s.setFacts(chosen.includes(type) ? chosen.filter((t) => t !== type) : [...chosen, type].slice(-3));
  return (
    <Card className="reveal">
      <CardHeader><CardTitle>Facts in your video</CardTitle><CardDescription>{found.length} found in your file. Keep up to three.</CardDescription></CardHeader>
      <CardContent className="grid gap-2 sm:grid-cols-2">
        {found.map((type) => {
          const on = chosen.includes(type);
          return (
            <button key={type} type="button" aria-pressed={on} disabled={s.busy} onClick={() => toggle(type)}
              className={"press rounded-lg border p-3 text-left text-sm transition-colors " + (on ? "border-[var(--ink)] bg-[var(--marigold-soft,#fff4d6)]" : "border-border bg-background opacity-80 hover:opacity-100")}>
              <span className="flex items-center justify-between font-semibold">{NAMES[type] ?? type}<span className="text-xs font-normal text-muted-foreground">{on ? "In the video" : "Add"}</span></span>
              <span className="mt-1 block text-muted-foreground">{text(type)}</span>
            </button>
          );
        })}
      </CardContent>
    </Card>
  );
}

export default function Findings({ s, next, back }) {
  const { story, scenes, draft } = s;
  const f = story.season;
  const top = f && Math.max(...f.months);
  const brand = { name: draft.brand.trim(), color: draft.color, logo: s.logo, style: draft.style };
  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3"><SidebarTrigger /><div className="flex-1 font-medium">What we found</div><Button variant="outline" size="sm" onClick={back}><Upload />Another file</Button></header>
      <main className="mx-auto grid w-full max-w-5xl gap-4 p-4 lg:grid-cols-[1.35fr_1fr] lg:p-8">
        <div className="flex min-w-0 flex-col gap-4">
          <h1 className="reveal text-3xl font-bold tracking-[-0.03em] md:text-4xl">{f ? HEADLINE[f.shape]?.(f) ?? `${mn(f, f.peak)} carried your year.` : story.title}</h1>
          {f ? (
            <>
              <Card className="reveal">
                <CardHeader><CardTitle>Sales by month, {f.period ?? f.year}</CardTitle><CardDescription>{mn(f, f.peak)} is {f.multiple} times an average other month</CardDescription></CardHeader>
                <CardContent>
                  <div className="flex h-40 items-end gap-1.5">{f.months.map((v, i) => <div key={i} title={`${mn(f, i)}: ${shortFigure(v, f.unit)}`} className={"bar-grow flex-1 rounded-t-sm " + (i === f.peak ? "bg-[var(--marigold)]" : "bg-[#e2ded4]")} style={{ height: (100 * v) / top + "%", animationDelay: `${i * 40}ms` }} />)}</div>
                  <div className="mt-1 flex gap-1.5 text-center text-xs text-muted-foreground">{f.months.map((_, i) => <span key={i} className="flex-1">{mn(f, i)[0]}</span>)}</div>
                </CardContent>
              </Card>
              <div className="grid grid-cols-2 gap-4">
                <Card><CardHeader><CardDescription>Best month</CardDescription><CardTitle className="fig text-3xl">{shortFigure(f.value, f.unit)}</CardTitle></CardHeader></Card>
                {f.category && <Card><CardHeader><CardDescription>{f.category.top} share</CardDescription><CardTitle className="fig text-3xl">{f.category.share}%</CardTitle></CardHeader></Card>}
              </div>
              <FactCards s={s} f={f} />
              {f.returns && <p className="text-sm text-muted-foreground">Returns of {shortFigure(f.returns, f.unit)} are counted on their own and kept out of the monthly totals.</p>}
              <p className="flex items-center gap-2 text-sm text-muted-foreground"><svg viewBox="0 0 24 24" className="tick size-4 text-[var(--match)]" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>Every figure matches your file: worked out from {f.rows.toLocaleString("en-IN")} rows, on this device.</p>
            </>
          ) : (
            <>
            {story.missing?.length > 0 && <p className="flag-nudge rounded-md bg-[var(--flag-soft)] px-3 py-2 text-sm text-[var(--flag)]">Your file has no rows for {story.missing.join(", ")}. Add {story.missing.length > 1 ? "those months" : "that month"} to get the full sales-year story.</p>}
            <Card>
              <CardHeader><CardTitle>{story.takeaway}</CardTitle><CardDescription>{story.pattern ? story.note : `${story.items.length} values, shown as a ${story.chart} chart`}</CardDescription></CardHeader>
              <CardContent><ul className="space-y-1 text-sm">{story.items.slice(-12).map((d, i) => <li key={i} className="flex justify-between gap-3 border-b py-1"><span className="truncate">{d.label}</span><span className="font-mono tabular-nums">{d.value.toLocaleString("en")}</span></li>)}</ul></CardContent>
            </Card>
            </>
          )}
        </div>
        <Card className="self-start">
          <CardHeader><CardTitle>{f ? "Pick a style" : "Your video"}</CardTitle><CardDescription>{Math.round(s.total)} seconds{draft.voice ? ", with voice-over" : ""}</CardDescription></CardHeader>
          <CardContent>
            {f ? <Styles s={s} /> : (
              <div className="flex justify-center [&_canvas]:max-h-80 [&_canvas]:max-w-full [&_canvas]:rounded-lg [&_canvas]:border">
                <Frame story={story} scenes={scenes} index={Math.min(1, scenes.length - 1)} format={draft.format} theme={draft.theme} brand={brand} label="First look at your video" />
              </div>
            )}
          </CardContent>
          <CardFooter><Button size="lg" className="press w-full" onClick={() => { s.resume(0); next(); }}><Clapperboard />Make my video</Button></CardFooter>
        </Card>
      </main>
    </>
  );
}
