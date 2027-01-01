// The four tool tabs. Every control the old studio had is here.
import { useState } from "react";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { Slider } from "@/ui/slider";
import { Switch } from "@/ui/switch";
import { Textarea } from "@/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { THEMES } from "../../engine/render.js";
import { seasonScript, unknownFigures, canReview } from "../../engine/season.js";
import Variants from "../studio/Variants.jsx";
import Styles from "./Styles.jsx";
import { adLength } from "../../engine/ad.js";

const BEATS = { "fact-best-week": "Best week", "hook-total": "Opening", "hook-question": "Opening", "fact-daily": "Daily rate", "fact-order": "Biggest order", "fact-top-seller": "Top seller", "fact-festival": "Festival", "fact-rising": "Rising star", "fact-streak": "Streak", "fact-milestone": "Milestone", "fact-hook": "Opening", "fact-two-peaks": "Two seasons", "fact-steady": "Steady year", "fact-yoy": "Year on year", "fact-best-day": "Best day", "fact-weekday": "Busiest weekday", "fact-action": "What to do", "season-hook": "Opening", "season-peak": "Peak month", "season-share": "Leader", "season-action": "What to do" };

const Field = ({ label, children }) => <label className="grid gap-2 text-sm font-medium">{label}{children}</label>;
const Pick = ({ label, value, onChange, options, disabled }) => (
  <Field label={label}>
    <select className="h-9 rounded-md border bg-background px-2 font-normal" value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)}>
      {options.map(([v, name]) => <option key={v} value={v}>{name}</option>)}
    </select>
  </Field>
);
const Toggle = ({ label, checked, onChange, disabled }) => (
  <div className="flex items-center justify-between gap-3"><Label>{label}</Label><Switch aria-label={label} checked={checked} disabled={disabled} onCheckedChange={onChange} /></div>
);
const File = ({ label, onPick, accept, disabled }) => (
  <Field label={label}><Input type="file" accept={accept} disabled={disabled} onChange={(e) => onPick(e.target.files[0])} /></Field>
);

function Script({ s }) {
  const { story, script, setScript, draft, set, busy } = s;
  if (!story.season) {
    return (
      <>
        <Field label="Hook"><Input value={script.hook} maxLength={90} disabled={busy} onChange={(e) => setScript({ ...script, hook: e.target.value })} /></Field>
        <Field label="Takeaway"><Input value={script.insight} maxLength={90} disabled={busy} onChange={(e) => setScript({ ...script, insight: e.target.value })} /></Field>
        {s.canRewrite && <Button variant="outline" disabled={busy} onClick={s.rewrite}>Rewrite hook with on-device AI</Button>}
      </>
    );
  }
  const language = (
    <div key="language" className="grid gap-1">
      <Pick label="Script language" value={draft.lang ?? "en"} disabled={busy} onChange={(lang) => set(lang === "hi" ? { lang, captions: true } : { lang })} options={[["en", "English"], ["hi", "हिन्दी (Hindi)"]]} />
      {draft.lang === "hi" && <p className="text-xs text-muted-foreground">Hindi script and captions, with every figure from your file. A Hindi voice isn't ready yet, so the video has captions and music only.</p>}
    </div>
  );
  const review = canReview(story.season) && (
    <div key="review" className="grid gap-1">
      <Toggle label="Year in review" checked={Boolean(draft.review)} disabled={busy} onChange={(on) => set({ review: on })} />
      <p className="text-xs text-muted-foreground">Opens on your year's total and ends with a thank-you to your customers. The facts and figures stay the same.</p>
    </div>
  );
  return [language, review, ...Object.entries(seasonScript(story.season, script.lines, s.facts, draft.lang, s.review)).map(([type, line]) => {
    const unknown = unknownFigures(line, story.season);
    const longer = draft.longer?.[type] ?? 0;
    const at = s.scenes.findIndex((scene) => scene.type === type);
    const from = adLength(s.scenes.slice(0, at));
    const playingNow = s.time >= from && s.time < from + (s.scenes[at]?.seconds ?? 0);
    return (
      <div key={type} className={"grid gap-2 border-l-2 pl-3 " + (playingNow ? "border-primary" : "border-transparent")}
        onFocus={() => !playingNow && at >= 0 && s.seek(from + 1.8)}>
        <Field label={BEATS[type]}><Textarea rows={3} disabled={busy} aria-invalid={unknown.length > 0} value={script.lines?.[type] ?? line} onChange={(e) => setScript({ ...script, lines: { ...script.lines, [type]: e.target.value } })} /></Field>
        {unknown.length > 0 && <p className="flag-nudge rounded-md bg-[var(--flag-soft)] px-2 py-1 text-sm text-[var(--flag)]">Not in your file: <b className="fig">{unknown.join(", ")}</b></p>}
        <div className="flex items-center gap-3 text-xs text-muted-foreground"><span className="w-24 shrink-0">{longer ? `${longer} s longer` : "Normal length"}</span>
          <Slider aria-label={`${BEATS[type]} extra seconds`} min={0} max={2} step={1} value={[longer]} disabled={busy} onValueChange={([v]) => set({ longer: { ...draft.longer, [type]: v } })} /></div>
      </div>
    );
  })];
}

function Look({ s }) {
  const { story, draft, set, busy } = s;
  const [description, setDescription] = useState("");
  return (
    <>
      <Field label="Accent colour"><Input type="color" className="h-10 p-1" value={draft.color} disabled={busy} onChange={(e) => set({ color: e.target.value })} /></Field>
      {story.season ? <Styles s={s} /> : (
        <>
          <div className="flex flex-wrap gap-2">{Object.keys(THEMES).map((name) => <Button key={name} size="sm" variant={draft.theme === name ? "default" : "outline"} aria-pressed={draft.theme === name} disabled={busy} onClick={() => set({ theme: name })}>{name}</Button>)}</div>
          <div className="[&_canvas]:w-full [&_canvas]:rounded-md [&_button]:rounded-md [&_button]:border [&_button]:p-1 [&_button]:text-xs [&>div]:grid [&>div]:grid-cols-3 [&>div]:gap-2"><Variants s={s} /></div>
          <File label="Product photo (plain background or PNG)" accept="image/*" disabled={busy} onPick={s.setProductFile} />
          {s.product && <Button variant="outline" disabled={busy} onClick={s.clearProduct}>Remove product</Button>}
          <File label="Backdrop photo or clip" accept="image/*,video/mp4,video/webm" disabled={busy} onPick={s.setBackdropFile} />
          <Field label="Or describe a backdrop"><Input maxLength={200} value={description} disabled={busy} placeholder="Phones on a marble desk" onChange={(e) => setDescription(e.target.value)} /></Field>
          <Button variant="outline" disabled={busy || !description.trim()} onClick={() => s.generate(description.trim())}>Generate with AI</Button>
          {s.backdrop && <Button variant="outline" disabled={busy} onClick={s.clearBackdrop}>Remove backdrop</Button>}
          <p className="text-xs text-muted-foreground">A description is sent to Hugging Face. Your data and files are not.</p>
        </>
      )}
    </>
  );
}

function Sound({ s }) {
  const { draft, set, busy } = s;
  const sound = draft.sound ?? {};
  const change = (patch) => set({ sound: { ...sound, ...patch } });
  return (
    <>
      <Pick label="Voice" value={draft.voice} disabled={busy} onChange={(voice) => set({ voice })} options={[["af_heart", "Heart (female, US)"], ["am_michael", "Michael (male, US)"], ["bf_emma", "Emma (female, UK)"], ["af_bella", "Bella (female, US)"], ["am_fenrir", "Fenrir (male, US)"], ["", "No voice"]]} />
      {draft.lang === "hi" && <p className="text-xs text-muted-foreground">Your script is in Hindi. A Hindi voice isn't ready yet, so this video has no voice-over.</p>}
      {draft.voice && <Pick label="Pace" value={String(draft.pace ?? 1)} disabled={busy} onChange={(pace) => set({ pace: Number(pace) })} options={[["0.9", "Calm"], ["1", "Normal"], ["1.12", "Brisk"]]} />}
      {draft.voice && <p className="text-xs text-muted-foreground">The first play downloads the voice once: about 330 MB with a graphics chip, 90 MB without.</p>}
      <Toggle label="Captions" checked={draft.captions} disabled={busy} onChange={(captions) => set({ captions })} />
      <Toggle label="Music" checked={draft.music} disabled={busy} onChange={(music) => set({ music })} />
      {draft.music && (
        <>
          <Field label="Music volume"><Slider aria-label="Music volume" min={0.2} max={1.6} step={0.1} value={[sound.level ?? 1]} disabled={busy} onValueChange={([level]) => change({ level })} /></Field>
          <Pick label="Drum kit" value={sound.kit ?? ""} disabled={busy} onChange={(kit) => change({ kit })} options={[["", "From the data"], ["club", "Club"], ["bright", "Bright"], ["deep", "Deep"]]} />
          <Pick label="Tempo" value={sound.tempo ?? 0} disabled={busy} onChange={(t) => change({ tempo: Number(t) })} options={[[0, "From the data"], [90, "Slow (90)"], [108, "Medium (108)"], [124, "Fast (124)"]]} />
          <Toggle label="Drums" checked={sound.drums ?? true} disabled={busy} onChange={(drums) => change({ drums })} />
          <Toggle label="Melody from your numbers" checked={sound.melody ?? true} disabled={busy} onChange={(melody) => change({ melody })} />
        </>
      )}
      <Button variant="outline" disabled={busy} onClick={s.play}>Play with sound</Button>
    </>
  );
}

function Brand({ s }) {
  const { draft, set, busy } = s;
  return (
    <>
      <Field label="Name"><Input value={draft.brand} maxLength={30} disabled={busy} placeholder="Your company" onChange={(e) => set({ brand: e.target.value })} /></Field>
      <File label="Logo" accept="image/*" disabled={busy} onPick={s.setLogoFile} />
      {s.logo && <Button variant="outline" disabled={busy} onClick={() => s.setLogoFile(null)}>Remove logo</Button>}
      <p className="text-xs text-muted-foreground">Your name, colour and logo are saved on this device for your next video.</p>
      <Field label="Call to action"><Input value={draft.cta} maxLength={40} disabled={busy} placeholder="See your own peak month" onChange={(e) => set({ cta: e.target.value })} /></Field>
    </>
  );
}

export default function Panel({ s }) {
  const tabs = [["Script", Script], ["Look", Look], ["Sound", Sound], ["Brand", Brand]];
  return (
    <Tabs defaultValue="Script" className="gap-4">
      <TabsList className="w-full">{tabs.map(([name]) => <TabsTrigger key={name} value={name}>{name}</TabsTrigger>)}</TabsList>
      {tabs.map(([name, Body]) => <TabsContent key={name} value={name} className="flex flex-col gap-4"><Body s={s} /></TabsContent>)}
    </Tabs>
  );
}
