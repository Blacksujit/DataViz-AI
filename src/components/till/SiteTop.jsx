import Github from "../app/Github.jsx";

export const REPO = "https://github.com/Blacksujit/DataViz-AI";

// The site's top bar: name, two quiet links and one red action.
export default function SiteTop({ action = { href: "/studio", label: "Open studio" }, extra }) {
  return (
    <header className="border-b">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-5 px-4">
        <a href="/" className="sign flex-1 text-lg">DataViz<span className="text-[var(--mark)]">.</span>AI</a>
        {extra}
        <a href="/pricing" className="hidden text-sm hover:underline sm:inline">Pricing</a>
        <a href={REPO} className="flex items-center gap-1.5 text-sm hover:underline" aria-label="GitHub"><Github className="size-4" /><span className="hidden sm:inline">GitHub</span></a>
        <a href={action.href} className="inline-flex h-10 items-center rounded-sm bg-primary px-4 text-sm font-semibold text-primary-foreground hover:brightness-110">{action.label}</a>
      </div>
    </header>
  );
}
