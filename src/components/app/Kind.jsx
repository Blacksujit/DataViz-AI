"use client";
// One page per kind of business (issue 137): its sample video, what the engine finds in that kind of file, and a
// button that opens the studio with the same file.
import { Nav, Footer } from "../site/chrome.jsx";
import { EXAMPLES } from "../site/shops.js";
import { KINDS, FINDS } from "../site/kinds.js";
import { AdCanvas, useShop } from "../site/live.js";

export default function Kind({ slug }) {
  const kind = KINDS.find((k) => k.slug === slug);
  const shop = EXAMPLES.find((s) => s.id === kind.shop);
  const d = useShop(shop);
  const finds = [...new Set(d.scenes.map((s) => FINDS[s.type]).filter(Boolean))];
  return (
    <>
      <Nav />
      <main className="mx-auto grid max-w-6xl items-start gap-10 px-4 py-14 md:grid-cols-[1fr_340px]">
        <section className="flex flex-col gap-5">
          <span className="w-fit rounded-full bg-[var(--accent)] px-3 py-1 text-sm font-medium">For {kind.name.toLowerCase()}</span>
          <h1 className="text-4xl font-bold tracking-[-0.03em] sm:text-5xl">{kind.title}</h1>
          <p className="text-lg text-muted-foreground">{kind.lead}</p>
          <div>
            <h2 className="text-lg font-semibold">What it finds in your file</h2>
            <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 text-muted-foreground">{finds.map((f) => <li key={f}>{f}</li>)}</ul>
          </div>
          <p className="text-muted-foreground">Every figure is computed from your rows and checked before the video downloads. Your file is read on your device and never uploaded.</p>
          <div className="flex flex-wrap gap-3">
            <a href={`/studio?sample=${shop.id}`} className="press rounded-lg bg-foreground px-4 py-3 font-semibold text-background">Try it with this sample</a>
            <a href="/studio" className="press rounded-lg border px-4 py-3 font-medium">Use my own file</a>
          </div>
        </section>
        <figure className="flex flex-col gap-2">
          <AdCanvas shop={shop} className="aspect-[9/16] w-full rounded-2xl bg-black" label={`Sample video for ${shop.name}, a made-up ${shop.label.toLowerCase()}: ${d.line}`} />
          <figcaption className="text-sm text-muted-foreground">{shop.name} is a made-up {shop.label.toLowerCase()}. {d.line}.</figcaption>
        </figure>
      </main>
      <Footer />
    </>
  );
}
