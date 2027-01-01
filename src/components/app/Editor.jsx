import { Download, Pause, Play } from "lucide-react";
import { Button } from "@/ui/button";
import { Progress } from "@/ui/progress";
import { Slider } from "@/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/ui/toggle-group";
import { SidebarTrigger } from "@/ui/sidebar";
import { unknownFigures } from "../../engine/season.js";
import { numbersAreGrounded } from "../../engine/story.js";
import { adLength } from "../../engine/ad.js";
import { NAMES } from "../studio/samples.js";
import Frame from "../Frame.jsx";
import Panel from "./Panel.jsx";
import { FREE_EXPORTS } from "../../engine/quota.js";

const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

export default function Editor({ s, restart }) {
  const { story, script, draft, set, busy } = s;
  // Check everything the video will say or show: every recorded line (the chosen facts, in the chosen language, with
  // any edits) and the button text, which can carry a claim like "Save 20%". The shop's name is left out: a name such
  // as "Studio 54" is not a figure about the data.
  const said = [...s.scenes.flatMap((scene) => [scene.voice, scene.text]), draft.cta].filter(Boolean);
  const unknown = !story ? [] : story.season
    ? said.flatMap((line) => unknownFigures(line, story.season))
    : said.filter((line) => !numbersAreGrounded(line, story));
  const brand = { style: draft.style, name: draft.brand.trim(), color: draft.color, logo: s.logo, backdrop: s.backdrop, product: s.product, hook: script.hook, insight: script.insight, cta: draft.cta, captions: false };
  const exporting = s.progress !== null;
  const shapes = (
    <ToggleGroup type="single" variant="outline" size="sm" value={draft.format} disabled={busy} onValueChange={(v) => v && set({ format: v })} aria-label="Video shape">
      {["9:16", "1:1", "16:9"].map((v) => <ToggleGroupItem key={v} value={v}>{v}</ToggleGroupItem>)}
    </ToggleGroup>
  );
  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3">
        <SidebarTrigger /><div className="min-w-0 flex-1 truncate font-medium">Your video</div>
        <div className="hidden sm:block">{shapes}</div>
        <Button variant="ghost" size="sm" className="hidden md:inline-flex" disabled={busy} onClick={restart}>New video</Button>
        {s.freeLeft !== null && <a href="/pricing" className="hidden whitespace-nowrap text-xs text-muted-foreground hover:underline lg:inline">{s.freeLeft} of {FREE_EXPORTS} free videos left this month</a>}
        <Button size="sm" id="export" disabled={busy || unknown.length > 0 || s.freeLeft === 0} onClick={s.exportVideo}><Download />Export</Button>
      </header>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:flex-row">
        <main className="flex min-w-0 flex-1 flex-col items-center gap-3 bg-muted/40 p-4">
          <div className="sm:hidden">{shapes}</div>
          <div className="flex w-full items-center justify-center lg:min-h-0 lg:flex-1">
            <canvas ref={s.canvas} width={s.size[0]} height={s.size[1]} aria-label="Video preview" className="h-auto max-h-[55svh] w-auto max-w-full rounded-lg border lg:max-h-full" />
          </div>
          {exporting ? (
            <div className="w-full max-w-xl space-y-2" role="status"><Progress value={s.progress * 100} aria-label="Export progress" /><p className="text-sm">Making your video, {Math.round(s.progress * 100)}% done. Keep this screen open.</p><Button variant="outline" size="sm" onClick={s.cancelExport}>Cancel</Button></div>
          ) : (
            <div className="flex w-full max-w-xl items-center gap-3">
              <Button size="icon" variant="outline" aria-label={s.playing ? "Pause" : "Play"} disabled={busy} onClick={s.toggle}>{s.playing ? <Pause /> : <Play />}</Button>
              <Slider aria-label="Seek" min={0} max={s.total || 1} step={0.05} value={[s.time]} disabled={busy} onValueChange={([t]) => s.seek(t)} />
              <span className="whitespace-nowrap font-mono text-xs tabular-nums text-muted-foreground">{clock(s.time)} / {clock(s.total)}</span>
            </div>
          )}
          {s.status.text && !exporting && <p role="status" className={"text-center text-sm " + (s.status.error ? "text-destructive" : "text-muted-foreground")}>{s.status.text}</p>}
          {s.freeLeft === 0 && !exporting && <p role="alert" className="text-center text-sm">You've made your {FREE_EXPORTS} free videos this month. More open on the 1st, or <a href="/pricing" className="underline">see Pricing</a> to have us make them.</p>}
          {unknown.length > 0 && <p role="alert" className="flag-nudge rounded-md bg-[var(--flag-soft)] px-3 py-2 text-sm text-[var(--flag)]">The script has a figure that is not in your file. Fix it to download.</p>}
          <ol className="flex w-full max-w-xl gap-2 overflow-x-auto p-1">
            {story && s.scenes.map((scene, i) => {
              const from = adLength(s.scenes.slice(0, i));
              const current = s.time >= from && s.time < from + scene.seconds;
              return (
                <li key={scene.type} className="min-w-0 flex-1 sm:min-w-20">
                  <button type="button" disabled={busy} aria-current={current || undefined} onClick={() => s.seek(from + Math.min(1.8, scene.seconds - 0.1))}
                    className={"flex w-full items-center gap-2 sm:flex-col sm:gap-1 sm:text-center rounded-md border bg-card p-1.5 text-left [&_canvas]:hidden [&_canvas]:h-11 [&_canvas]:w-auto [&_canvas]:rounded-sm sm:[&_canvas]:block " + (current ? "ring-2 ring-primary" : "")}>
                    <Frame story={story} scenes={s.scenes} index={i} format={draft.format} theme={draft.theme} brand={brand} />
                    <span className="min-w-0"><span className="block truncate text-xs font-medium">{NAMES[scene.type]}</span><span className="block whitespace-nowrap text-xs text-muted-foreground">{scene.seconds.toFixed(1)} s</span></span>
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="flex gap-2 sm:hidden"><Button variant="ghost" size="sm" disabled={busy} onClick={restart}>New video</Button></div>
        </main>
        <aside className="min-w-0 shrink-0 overflow-y-auto border-t bg-card p-4 lg:w-[340px] lg:border-t-0 lg:border-l">{story && <Panel s={s} />}</aside>
      </div>
    </>
  );
}
