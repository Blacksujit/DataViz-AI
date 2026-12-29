import { useState } from "react";
import { Upload, FileSpreadsheet } from "lucide-react";
import { Button } from "@/ui/button";
import { Textarea } from "@/ui/textarea";
import { SidebarTrigger } from "@/ui/sidebar";
import { SAMPLES } from "../studio/samples.js";

export default function Start({ s, next }) {
  const [typed, setTyped] = useState("");
  const [over, setOver] = useState(false);
  const use = async (result) => { if (await result) next(); };
  const [first, ...others] = Object.entries(SAMPLES);
  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3 font-medium"><SidebarTrigger />New video</header>
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4 md:py-12">
        <h1 className="text-3xl font-bold tracking-tight">Add your sales file</h1>
        <label className={"flex cursor-pointer flex-col items-center gap-3 rounded-xl border-2 border-dashed p-10 text-center focus-within:border-primary " + (over ? "border-primary" : "")}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); use(s.openFile(e.dataTransfer.files[0])); }}>
          <Upload className="size-8 text-primary" /><span className="font-medium">Choose a CSV file or drop it here</span>
          <span className="text-sm text-muted-foreground">It needs a date column and an amount column</span>
          <input type="file" accept=".csv,.tsv,.txt" className="sr-only" onChange={(e) => use(s.openFile(e.target.files[0]))} />
        </label>
        {s.status.error && <p role="alert" className="text-sm text-destructive">{s.status.text}</p>}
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
