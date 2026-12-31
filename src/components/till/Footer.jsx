import { REPO } from "./SiteTop.jsx";
import { CONTACT_EMAIL } from "./contact.js";

// The end of the roll: licence, source, contact.
export default function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-8 text-sm text-muted-foreground">
        <span className="sign text-base text-[var(--head)]">DataViz<span className="text-[var(--mark)]">.</span>AI</span>
        <span>Open source under the MIT licence.</span>
        <a href={REPO} className="hover:underline">Source on GitHub</a>
        <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("DataViz AI")}`} className="hover:underline">{CONTACT_EMAIL}</a>
        <a href="/pricing" className="hover:underline">Pricing</a>
      </div>
    </footer>
  );
}
