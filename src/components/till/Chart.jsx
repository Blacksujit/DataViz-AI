// The finding as the title, the peak in the accent, every other bar in grey, labels on the bars (no legend).
export default function Chart({ title, note, values, labels, peak, peakLabel, height = 170 }) {
  const top = Math.max(...values);
  return (
    <figure className="m-0">
      <figcaption className="mb-8"><span className="block text-lg font-semibold text-[var(--head)]">{title}</span>{note && <span className="text-sm text-muted-foreground">{note}</span>}</figcaption>
      <div className="flex items-end gap-1" style={{ height }} role="img" aria-label={title}>
        {values.map((v, i) => (
          <div key={i} className="relative flex-1" style={{ height: `${(100 * v) / top}%`, background: i === peak ? "var(--mark)" : "var(--bar-rest)" }}>
            {i === peak && peakLabel && <span className="fig absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-sm font-semibold">{peakLabel}</span>}
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex gap-1 text-center text-xs text-muted-foreground fig" aria-hidden="true">
        {labels.map((m, i) => <span key={i} className={"flex-1 " + (i === peak ? "text-[var(--head)] font-semibold" : "")}>{m}</span>)}
      </div>
    </figure>
  );
}
