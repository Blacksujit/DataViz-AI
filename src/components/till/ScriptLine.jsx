// A voice-over line with each figure marked: checked against the file, or flagged as not in it.
const FIGURE = /([₹$€£]?\d[\d,.]*(?:\s?(?:%|×|x|K|M|B|k))?)/g;

export default function ScriptLine({ line, unknown = [] }) {
  const parts = String(line).split(FIGURE);
  return (
    <p className="m-0 border-l-2 border-[var(--mark)] pl-3 text-sm leading-relaxed">
      {parts.map((part, i) => {
        if (i % 2 === 0) return part;
        const digits = part.replace(/,/g, "");
        const bad = unknown.some((u) => digits.includes(String(u)));
        return bad
          ? <span key={i} className="fig flagged">{part}<span className="sr-only"> (not in your file)</span></span>
          : <span key={i} className="fig rounded-sm bg-[var(--head)] px-1 text-[var(--background)]">{part}</span>;
      })}
    </p>
  );
}
