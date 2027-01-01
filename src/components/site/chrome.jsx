"use client";
// Site header, footer and the visitor's region, shared by the landing and pricing pages.
import { useEffect, useState } from "react";
import { KINDS } from "./kinds.js";

export const CONTACT_EMAIL = "nirmalsujit981@gmail.com";
export const REPO = "https://github.com/Blacksujit/DataViz-AI";
export const PRICES = { in: { brandSetup: "₹2,999" }, intl: { brandSetup: "$149" } };

// The site is static, so the region is guessed from the time zone after the page loads.
export function useRegion() {
  const [region, setRegion] = useState("intl");
  useEffect(() => {
    try { if (/^Asia\/(Kolkata|Calcutta)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone)) setRegion("in"); } catch {}
  }, []);
  return [region, setRegion];
}

export function Logo() {
  return (
    <a href="/" className="flex items-center gap-2 font-bold tracking-tight">
      <svg viewBox="0 0 20 20" className="size-5" aria-hidden><rect x="2" y="11" width="4" height="7" rx="1" fill="#111" /><rect x="8" y="7" width="4" height="11" rx="1" fill="#111" /><rect x="14" y="2" width="4" height="16" rx="1" fill="#ffb000" /></svg>
      DataViz AI
    </a>
  );
}

export function Nav({ current }) {
  const link = (href, label) => <a href={href} aria-current={current === href ? "page" : undefined} className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground aria-[current=page]:text-foreground">{label}</a>;
  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4">
        <div className="flex-1"><Logo /></div>
        <nav className="hidden items-center sm:flex">{link("/#how", "How it works")}{link("/examples", "Examples")}{link("/pricing", "Pricing")}</nav>
        <a href="/studio" className="press rounded-lg bg-foreground px-4 py-2 text-sm font-semibold text-background hover:bg-black">Make my video</a>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-8 text-sm text-muted-foreground">
        <span className="font-semibold text-foreground">DataViz AI</span>
        <span>Open source, MIT-based licence</span>
        <a href={REPO} className="hover:text-foreground">GitHub</a>
        <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-foreground">{CONTACT_EMAIL}</a>
        <a href="/examples" className="hover:text-foreground">Examples</a>
        <a href="/pricing" className="hover:text-foreground">Pricing</a>
        <a href="/changelog" className="hover:text-foreground">Changelog</a>
        {KINDS.map((k) => <a key={k.slug} href={`/for/${k.slug}`} className="hover:text-foreground">For {k.name.toLowerCase()}</a>)}
      </div>
    </footer>
  );
}
