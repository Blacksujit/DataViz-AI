import { Button } from "@/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/card";

const FIELDS = [["date", "Date of the sale"], ["amount", "Amount"], ["category", "Product or category (optional)"]];

export default function Columns({ table, cols, onChange, onDone, asIs, problem }) {
  return (
    <Card>
      <CardHeader><CardTitle>Which columns should we use?</CardTitle><CardDescription>{table.body.length.toLocaleString("en")} rows. Point us at the date and the amount.</CardDescription></CardHeader>
      <CardContent className="flex flex-col gap-3">
        {FIELDS.map(([key, label]) => (
          <label key={key} className="grid gap-1 text-sm">{label}
            <select className="h-9 w-full rounded-md border bg-background px-2" value={cols[key]} onChange={(e) => onChange({ ...cols, [key]: Number(e.target.value) })}>
              <option value={-1}>{key === "category" ? "None" : "Choose a column"}</option>
              {table.header.map((h, i) => <option key={i} value={i}>{h || `Column ${i + 1}`}{table.body[0]?.[i] ? ` (${table.body[0][i].slice(0, 24)})` : ""}</option>)}
            </select>
          </label>
        ))}
        {problem && <p role="alert" className="text-sm text-destructive">{problem}</p>}
        <Button disabled={cols.date < 0 || cols.amount < 0} onClick={onDone}>Read my sales</Button>
        {asIs && <Button variant="ghost" onClick={asIs}>Use the file as a simple chart instead</Button>}
      </CardContent>
    </Card>
  );
}
