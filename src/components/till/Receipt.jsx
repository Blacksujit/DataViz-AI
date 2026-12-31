// A stack of line items on white with a torn bottom edge, optionally ending in a dashed total.
export default function Receipt({ title, children, total, className = "" }) {
  return (
    <div className={"tear bg-card text-card-foreground border border-b-0 px-5 pt-5 " + className}>
      {title && <p className="mb-3 text-sm text-muted-foreground fig">{title}</p>}
      <ul className="flex flex-col gap-2">{children}</ul>
      {total && <div className="dash-top mt-4 pt-3">{total}</div>}
    </div>
  );
}
