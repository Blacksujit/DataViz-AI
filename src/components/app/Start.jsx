import { useEffect, useRef, useState } from "react";
import { Upload, FileSpreadsheet, X } from "lucide-react";
import { Button } from "@/ui/button";
import { Textarea } from "@/ui/textarea";
import { SidebarTrigger } from "@/ui/sidebar";
import { SAMPLES } from "../studio/samples.js";
import { buildStory } from "../../engine/story.js";
import { table, guessColumns, mappedCSV } from "../../engine/columns.js";
import Columns from "./Columns.jsx";
import { SHOPS, EXAMPLES } from "../site/shops.js";
import { fileToText, takeOver } from "../site/pending.js";
import { fetchSheet } from "../../engine/gsheet.js";
import { Input } from "@/ui/input";

// A three-step guide on the first visit (issue 140), gone for good once dismissed.
const GUIDE = "dataviz-guide-seen";
const STEPS = ["Try a sample shop below", "Drop in your own sales file", "Export your Reel"];
function Guide() {
  const [open, setOpen] = useState(false);
  useEffect(() => { try { setOpen(!localStorage.getItem(GUIDE)); } catch { setOpen(false); } }, []);
  if (!open) return null;
  const close = () => { try { localStorage.setItem(GUIDE, "1"); } catch { /* private mode: it shows again next time */ } setOpen(false); };
  return (
    <section aria-labelledby="guide-title" className="relative rounded-xl border bg-[var(--accent)] p-4 pr-12">
      <h2 id="guide-title" className="text-sm font-semibold">Your first video in three steps</h2>
      <ol className="mt-2 grid gap-2 text-sm sm:grid-cols-3">
        {STEPS.map((step, i) => <li key={step} className="flex items-center gap-2"><span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full bg-foreground text-xs font-semibold text-background">{i + 1}</span>{step}</li>)}
      </ol>
      <button type="button" onClick={close} aria-label="Hide the three-step guide" className="press absolute right-2 top-2 grid size-9 place-items-center rounded-md hover:bg-background/60 focus-visible:outline focus-visible:outline-2"><X className="size-4" /></button>
    </section>
  );
}

const read = (text) => { try { return buildStory(text); } catch { return null; } };

export default function Start({ s, next }) {
  const [typed, setTyped] = useState("");
  const [over, setOver] = useState(false);
  const [ask, setAsk] = useState(null);
  const [problem, setProblem] = useState("");
  const [link, setLink] = useState("");
  const [fetching, setFetching] = useState(false);
  // a sheet read still under way is dropped when another import starts or the page closes
  const reading = useRef(null);
  const stopSheet = () => { reading.current?.abort(); reading.current = null; setFetching(false); };
  useEffect(() => () => reading.current?.abort(), []);
  const use = async (result) => { if (await result) next(); };
  const pick = (text) => { stopSheet(); use(s.build(text)); };

  async function open(file) {
    if (!file) return;
    stopSheet(); setProblem(""); setAsk(null);
    let text;
    try { text = await fileToText(file); } catch (e) { return setProblem(e.message); }
    openText(text);
  }

  async function openSheet(e) {
    e.preventDefault();
    stopSheet(); setProblem(""); setAsk(null); setFetching(true);
    const run = new AbortController(); reading.current = run;
    try {
      const text = await fetchSheet(link, fetch, run.signal);
      if (reading.current === run) openText(text);
    } catch (err) {
      if (reading.current === run && err.name !== "AbortError") setProblem(err.message);
    } finally {
      if (reading.current === run) { reading.current = null; setFetching(false); }
    }
  }

  function openText(text) {
    const built = read(text), found = table(text);
    // many rows but no sales-year story: ask which columns are which instead of guessing
    // a year with missing months is read already: the findings page says which months to add
    if (!built?.season && !built?.pattern && !built?.missing && found && found.header.length >= 2 && found.body.length >= 24) return setAsk({ text, table: found, cols: guessColumns(found), simple: Boolean(built) });
    use(s.build(text));
  }

  // a file dropped on the landing page, or a sample shop picked there
  useEffect(() => {
    const handed = takeOver();
    if (handed?.text) return openText(handed.text);
    const query = new URLSearchParams(location.search);
    if (query.get("mode") === "review") s.set({ review: true });
    const id = query.get("sample");
    const shop = EXAMPLES.find((x) => x.id === id);
    if (shop) use(s.build(shop.csv));
    // runs once, when the studio opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function readColumns() {
    try {
      const csv = mappedCSV(ask.table, ask.cols);
      const made = buildStory(csv);
      if (!made.season && !made.pattern && !made.missing) throw new Error("These columns do not give a story yet. It needs a full year with one stand-out month, or six months in a row that rose, fell or changed leader.");
      use(s.build(csv));
    } catch (e) { setProblem(e.message); }
  }
  const [, ...others] = Object.entries(SAMPLES);
  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3 font-medium"><SidebarTrigger />New video</header>
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4 md:py-12">
        <h1 className="text-3xl font-semibold md:text-4xl">Add your sales file</h1>
        <Guide />
        <label className={"flex cursor-pointer flex-col items-center gap-3 press rounded-2xl border-2 border-dashed bg-[var(--surface)] p-10 text-center focus-within:border-[var(--marigold)] " + (over ? "border-solid border-[var(--marigold)] bg-[var(--accent)]" : "")}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); open(e.dataTransfer.files[0]); }}>
          <Upload className="size-8" /><span className="font-medium">Choose a CSV or Excel file, or drop it here</span>
          <span className="text-sm text-muted-foreground">It needs a date column and an amount column</span>
          <input type="file" accept=".csv,.tsv,.txt,.xlsx" className="sr-only" onChange={(e) => { open(e.target.files[0]); e.target.value = ""; }} />
        </label>
        <form className="flex flex-col gap-2 sm:flex-row" onSubmit={openSheet}>
          <Input type="url" inputMode="url" aria-label="Google Sheet link" placeholder="Or paste a Google Sheet link" value={link} onChange={(e) => setLink(e.target.value)} className="bg-[var(--surface)]" />
          <Button type="submit" variant="outline" disabled={!link.trim() || fetching}>{fetching ? "Reading…" : "Use this sheet"}</Button>
        </form>
        {s.status.error && <p role="alert" className="text-sm text-destructive">{s.status.text}</p>}
        {problem && !ask && <p role="alert" className="text-sm text-destructive">{problem}</p>}
        {ask && <Columns table={ask.table} cols={ask.cols} problem={problem} onChange={(cols) => { setProblem(""); setAsk({ ...ask, cols }); }} onDone={readColumns} asIs={ask.simple ? () => use(s.build(ask.text)) : null} />}
        <div className="flex flex-col gap-2 rounded-xl border bg-[var(--surface)] p-3">
          <span className="flex items-center gap-2 text-sm font-medium"><FileSpreadsheet className="size-4" />No file to hand? Start from a sample shop</span>
          <div className="flex flex-wrap gap-2">{SHOPS.map((shop) => <Button key={shop.id} variant="outline" size="sm" className="press rounded-full bg-background" onClick={() => pick(shop.csv)}>{shop.label}</Button>)}</div>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {others.map(([name, text]) => <Button key={name} variant="ghost" size="sm" onClick={() => pick(text)}>{name} sample</Button>)}
        </div>
        <details className="rounded-lg border p-3 text-sm">
          <summary className="cursor-pointer">Or type a figure or paste a table</summary>
          <div className="mt-3 flex flex-col gap-2">
            <Textarea rows={4} spellCheck={false} aria-label="Sentence or table" value={typed} placeholder="Sales grew from 200 in 2024 to 450 in 2025" onChange={(e) => setTyped(e.target.value)} />
            <Button variant="outline" disabled={!typed.trim()} onClick={() => pick(typed)}>Use this</Button>
          </div>
        </details>
        <p className="text-center text-sm text-muted-foreground">Your file is read on this device and never uploaded. A sheet link is read straight from Google into this page.</p>
      </main>
    </>
  );
}
