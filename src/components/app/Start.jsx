import { useState } from "react";
import { Upload, FileSpreadsheet } from "lucide-react";
import { Button } from "@/ui/button";
import { Textarea } from "@/ui/textarea";
import { SidebarTrigger } from "@/ui/sidebar";
import { SAMPLES } from "../studio/samples.js";
import { buildStory } from "../../engine/story.js";
import { table, guessColumns, mappedCSV, sheetToCSV } from "../../engine/columns.js";
import Columns from "./Columns.jsx";

const read = (text) => { try { return buildStory(text); } catch { return null; } };

export default function Start({ s, next }) {
  const [typed, setTyped] = useState("");
  const [over, setOver] = useState(false);
  const [ask, setAsk] = useState(null);
  const [problem, setProblem] = useState("");
  const use = async (result) => { if (await result) next(); };

  async function open(file) {
    if (!file) return;
    setProblem(""); setAsk(null);
    if (file.size > 1e7) return setProblem("Please use a file under 10 MB.");
    let text;
    try {
      if (/\.xlsx$/i.test(file.name)) {
        const { readSheet } = await import("read-excel-file/browser");
        text = sheetToCSV(await readSheet(file));
      } else text = await file.text();
    } catch { return setProblem("That file could not be read. Save it as .xlsx or .csv and try again."); }
    const built = read(text), found = table(text);
    // many rows but no sales-year story: ask which columns are which instead of guessing
    if (!built?.season && !built?.pattern && found && found.header.length >= 2 && found.body.length >= 24) return setAsk({ text, table: found, cols: guessColumns(found), simple: Boolean(built) });
    use(s.build(text));
  }

  function readColumns() {
    try {
      const csv = mappedCSV(ask.table, ask.cols);
      const made = buildStory(csv);
      if (!made.season && !made.pattern) throw new Error("These columns do not give a story yet. It needs a full year with one stand-out month, or six months in a row that rose, fell or changed leader.");
      use(s.build(csv));
    } catch (e) { setProblem(e.message); }
  }
  const [first, ...others] = Object.entries(SAMPLES);
  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3 font-medium"><SidebarTrigger />New video</header>
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4 md:py-12">
        <h1 className="sign m-0 text-4xl md:text-5xl">Drop in your sales file.</h1>
        <p className="m-0 text-muted-foreground">A CSV or Excel export with a date and an amount for each sale. It is read on this device and never uploaded.</p>
        <label className={"tear flex cursor-pointer flex-col items-center gap-3 border-2 border-b-0 border-dashed bg-card p-10 text-center focus-within:border-[var(--mark)] " + (over ? "border-[var(--mark)]" : "")}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); open(e.dataTransfer.files[0]); }}>
          <Upload className="size-8 text-[var(--mark)]" /><span className="font-medium">Choose a CSV or Excel file, or drop it here</span>
          <span className="text-sm text-muted-foreground">It needs a date column and an amount column</span>
          <input type="file" accept=".csv,.tsv,.txt,.xlsx" className="sr-only" onChange={(e) => { open(e.target.files[0]); e.target.value = ""; }} />
        </label>
        {s.status.error && <p role="alert" className="text-sm text-destructive">{s.status.text}</p>}
        {problem && !ask && <p role="alert" className="text-sm text-destructive">{problem}</p>}
        {ask && <Columns table={ask.table} cols={ask.cols} problem={problem} onChange={(cols) => { setProblem(""); setAsk({ ...ask, cols }); }} onDone={readColumns} asIs={ask.simple ? () => use(s.build(ask.text)) : null} />}
        <Button variant="outline" size="lg" onClick={() => use(s.build(first[1]))}><FileSpreadsheet />Try sample sales</Button>
        <div className="flex flex-wrap justify-center gap-2">
          {others.map(([name, text]) => <Button key={name} variant="ghost" size="sm" onClick={() => use(s.build(text))}>{name} sample</Button>)}
        </div>
        <details className="rounded-lg border p-3 text-sm">
          <summary className="cursor-pointer">Or type a figure or paste a table</summary>
          <div className="mt-3 flex flex-col gap-2">
            <Textarea rows={4} spellCheck={false} aria-label="Sentence or table" value={typed} placeholder="Sales grew from 200 in 2024 to 450 in 2025" onChange={(e) => setTyped(e.target.value)} />
            <Button variant="outline" disabled={!typed.trim()} onClick={() => use(s.build(typed))}>Use this</Button>
          </div>
        </details>
        <p className="text-center text-sm text-muted-foreground">Your file is read on this device and never uploaded.</p>
      </main>
    </>
  );
}
