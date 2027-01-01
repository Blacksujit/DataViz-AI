// Online-shop order exports (issue 75): Shopify's orders CSV and the common WooCommerce order-export plugins put one
// row per line item, with the order's date, status and total only on some rows. Read as-is, the order total would be
// counted once per item, or most rows would have no date. This rewrites such a file as one row per line item:
// date, sales (quantity × price, less the item's discount), product and status, plus one negative row per refunded
// order, which the engine counts as a return. Shipping and taxes are left out, so the story is about what sold.
const find = (header, pattern) => header.findIndex((h) => pattern.test(String(h).trim()));
const amount = (s) => {
  const v = String(s ?? "").replace(/[^\d.-]/g, "");
  return v === "" || v === "-" || Number.isNaN(Number(v)) ? null : Number(v);
};
const SYMBOL = { INR: "₹", USD: "$", EUR: "€", GBP: "£" };

export function fromOrderExport(header, body) {
  const order = find(header, /^(name|order|order ?(id|number|no\.?|#))$/i);
  const item = find(header, /^(lineitem name|item name|product name)$/i);
  const quantity = find(header, /^(lineitem quantity|quantity|qty)\b/i);
  const price = find(header, /^(lineitem price|item cost|item price|unit price)$/i);
  const date = find(header, /^(created at|order date|date created)$/i);
  if ([order, item, quantity, price, date].some((i) => i < 0)) return null;
  const discount = find(header, /^lineitem discount$/i);
  const refund = find(header, /^(refunded amount|order refund amount|refund amount)$/i);
  const status = find(header, /^(financial status|order status|status)$/i);
  const cancelled = find(header, /^cancelled at$/i);
  const currency = find(header, /^currency$/i);

  // order-level cells sit on the order's first row; carry them to its other rows
  const orders = new Map();
  for (const r of body) {
    const id = String(r[order] ?? "").trim();
    if (!id) continue;
    const o = orders.get(id) ?? { date: "", status: "", refund: 0, cancelled: false, currency: "", lines: [] };
    o.date ||= String(r[date] ?? "").trim();
    if (status >= 0) o.status ||= String(r[status] ?? "").trim();
    if (refund >= 0) o.refund = Math.max(o.refund, amount(r[refund]) ?? 0);
    if (cancelled >= 0 && String(r[cancelled] ?? "").trim()) o.cancelled = true;
    if (currency >= 0) o.currency ||= String(r[currency] ?? "").trim().toUpperCase();
    const q = amount(r[quantity]), p = amount(r[price]);
    if (q !== null && p !== null && String(r[item] ?? "").trim()) {
      o.lines.push({ name: String(r[item]).trim(), value: q * p - (discount >= 0 ? amount(r[discount]) ?? 0 : 0) });
    }
    orders.set(id, o);
  }
  const currencies = new Set([...orders.values()].map((o) => o.currency).filter(Boolean));
  const sign = currencies.size === 1 ? SYMBOL[[...currencies][0]] ?? "" : "";
  const money = (v) => `${v < 0 ? "-" : ""}${sign}${Math.abs(Math.round(v * 100) / 100)}`;
  const rows = [];
  for (const o of orders.values()) {
    if (o.cancelled || !o.date) continue;
    for (const line of o.lines) rows.push([o.date, money(line.value), line.name, o.status]);
    if (o.refund > 0) rows.push([o.date, money(-o.refund), "", o.status]);
  }
  if (rows.length < 6) return null;
  return { header: ["Date", "Sales", "Product", "Status"], body: rows };
}
