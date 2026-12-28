export default function Nav({ current, cta }) {
  return (
    <header className="nav">
      <a className="brand" href="/">DataViz<span>AI</span></a>
      <nav>
        <a href="/pricing.html" aria-current={current === "pricing" ? "page" : undefined}>Pricing</a>
        <a href="https://github.com/Blacksujit/DataViz-AI">GitHub</a>
        <a href="https://github.com/Blacksujit/DataViz-AI/issues/new">Feedback</a>
        {cta && <a className="btn primary" href="/studio.html">Open studio</a>}
      </nav>
    </header>
  );
}
