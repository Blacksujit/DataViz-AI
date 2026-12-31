import Figure from "./Figure.jsx";

// Label, dotted leader, figure: the unit every list on the site is made of.
export default function LineItem({ label, children, checked, strong, peak }) {
  return (
    <li className={"flex items-baseline gap-2 " + (strong ? "font-semibold" : "")}>
      <span className="shrink-0">{label}</span>
      <span className="leader" aria-hidden="true" />
      <Figure checked={checked} className={"text-right " + (peak ? "text-[var(--mark)] font-semibold" : "")}>{children}</Figure>
    </li>
  );
}
