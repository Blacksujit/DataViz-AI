"use client";
import { Nav, Footer } from "../site/chrome.jsx";

// Inline code in an entry (`like this`) shows as code; everything else is plain text.
const words = (text) => text.split(/(`[^`]+`)/).map((part, i) => (part.startsWith("`") ? <code key={i} className="rounded bg-[var(--surface)] px-1 font-mono text-[0.9em]">{part.slice(1, -1)}</code> : part));

export default function Changelog({ releases }) {
  return (
    <>
      <Nav current="/changelog" />
      <main className="mx-auto flex max-w-3xl flex-col gap-10 px-4 py-14">
        <section className="flex flex-col gap-3">
          <span className="w-fit rounded-full bg-[var(--accent)] px-3 py-1 text-sm font-medium">Changelog</span>
          <h1 className="text-4xl font-bold tracking-[-0.03em] sm:text-5xl">What changed, release by release.</h1>
          <p className="text-lg text-muted-foreground">Every change to this site, by day, in plain words. The code is on GitHub.</p>
        </section>
        {releases.map((r) => (
          <section key={r.date} className="flex flex-col gap-3 border-t pt-6">
            <h2 className="text-xl font-semibold"><time>{r.date}</time></h2>
            <ul className="flex flex-col gap-2">
              {r.changes.map((c, i) => <li key={i} className="leading-relaxed">{c.lead && <strong>{c.lead}</strong>}{c.gap}<span className="text-muted-foreground">{words(c.rest)}</span></li>)}
            </ul>
          </section>
        ))}
      </main>
      <Footer />
    </>
  );
}
