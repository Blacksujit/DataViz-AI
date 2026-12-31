// Plain questions and answers, all open: nothing to click to read.
export default function Questions({ items }) {
  return (
    <dl className="grid gap-x-12 gap-y-7 md:grid-cols-2">
      {items.map(([q, a]) => (
        <div key={q} className="border-t pt-4"><dt className="font-semibold text-[var(--head)]">{q}</dt><dd className="m-0 mt-1.5 text-muted-foreground">{a}</dd></div>
      ))}
    </dl>
  );
}
