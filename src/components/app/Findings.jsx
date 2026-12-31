import { Clapperboard, Upload } from "lucide-react";
import { Button } from "@/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/ui/card";
import { SidebarTrigger } from "@/ui/sidebar";
import { MONTHS, shortFigure } from "../../engine/season.js";
import Frame from "../Frame.jsx";
import Styles from "./Styles.jsx";
import Chart from "../till/Chart.jsx";
import Receipt from "../till/Receipt.jsx";
import LineItem from "../till/LineItem.jsx";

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
          <h1 className="sign m-0 text-4xl md:text-5xl">{f ? `${MONTHS[f.peak]} carried your year.` : story.title}</h1>
          {f ? (
            <>
              <Card><CardContent className="pt-6">
                <Chart title={`${MONTHS[f.peak]} sold ${f.multiple}× an average other month`} note={`Sales by month, ${f.year}`} values={f.months} labels={MONTHS.map((m) => m[0])} peak={f.peak} peakLabel={shortFigure(f.value, f.unit)} height={160} />
              </CardContent></Card>
              <Receipt title={`Your file, ${f.year}`}>
                <LineItem label="Best month">{MONTHS[f.peak]}</LineItem>
                <LineItem label={`${MONTHS[f.peak]} sales`} peak checked>{shortFigure(f.value, f.unit)}</LineItem>
                <LineItem label="Against an average other month" checked>{f.multiple}×</LineItem>
                {f.category && <LineItem label={`${f.category.top} share`}>{f.category.share}%</LineItem>}
              </Receipt>
              <p className="text-sm text-muted-foreground">Worked out from {f.rows.toLocaleString("en")} rows of your file.</p>
            </>
          ) : (
            <Card>
              <CardHeader><CardTitle>{story.takeaway}</CardTitle><CardDescription>{story.pattern ? story.note : `${story.items.length} values, shown as a ${story.chart} chart`}</CardDescription></CardHeader>
              <CardContent><ul className="space-y-1 text-sm">{story.items.slice(-12).map((d, i) => <li key={i} className="flex justify-between gap-3 border-b py-1"><span className="truncate">{d.label}</span><span className="font-mono tabular-nums">{d.value.toLocaleString("en")}</span></li>)}</ul></CardContent>
            </Card>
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
          <CardFooter><Button size="lg" className="w-full" onClick={() => { s.resume(0); next(); }}><Clapperboard />Make my video</Button></CardFooter>
        </Card>
      </main>
    </>
  );
}
