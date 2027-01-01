"use client";
// The examples gallery (issue 135): one video per kind of business, drawn live by the engine from the file offered
// for download beside it, so every figure on the card comes from that file.
import { useState } from "react";
import { Download, Play } from "lucide-react";
import { Nav, Footer } from "../site/chrome.jsx";
import { EXAMPLES } from "../site/shops.js";
import { AdCanvas, useShop } from "../site/live.js";

const fileUrl = (csv) => `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`;

function Card({ shop, playing, onPlay }) {
  const d = useShop(shop);
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border bg-[var(--surface)]" onMouseEnter={onPlay} onFocus={onPlay}>
      <AdCanvas shop={shop} playing={playing} className="aspect-[9/16] w-full bg-black" label={`Sample video for ${shop.name}, a made-up ${shop.label.toLowerCase()}: ${d.line}`} />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{shop.label}</span>
        <h2 className="text-lg font-semibold leading-tight">{shop.name}</h2>
        <p className="text-sm text-muted-foreground">{d.line}{d.extra ? `, ${d.extra}` : ""}.</p>
        <div className="mt-auto flex flex-wrap gap-2 pt-2">
          <a href={`/studio?sample=${shop.id}`} className="press inline-flex items-center gap-1 rounded-lg bg-foreground px-3 py-2 text-sm font-semibold text-background"><Play className="size-4" aria-hidden="true" />Make this video</a>
          <a href={fileUrl(shop.csv)} download={`${shop.id}-sales.csv`} className="press inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm font-medium"><Download className="size-4" aria-hidden="true" />The file ({d.rows} rows)</a>
        </div>
      </div>
    </article>
  );
}

export default function Examples() {
  // one video plays at a time, the one last pointed at or focused; the others show their main frame
  const [active, setActive] = useState(EXAMPLES[0].id);
  return (
    <>
      <Nav current="/examples" />
      <main className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-14">
        <section className="flex flex-col gap-3">
          <span className="w-fit rounded-full bg-[var(--accent)] px-3 py-1 text-sm font-medium">Examples</span>
          <h1 className="max-w-3xl text-4xl font-bold tracking-[-0.03em] sm:text-5xl">One video per kind of business, with the file that made it.</h1>
          <p className="max-w-2xl text-lg text-muted-foreground">The shops and their figures are made up. Download any file and drop it into the studio to get the same video.</p>
        </section>
        <section aria-label="Example videos" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {EXAMPLES.map((shop) => <Card key={shop.id} shop={shop} playing={active === shop.id} onPlay={() => setActive(shop.id)} />)}
        </section>
      </main>
      <Footer />
    </>
  );
}
