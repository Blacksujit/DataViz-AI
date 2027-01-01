// 30 made-up shop files of different kinds, the same on every run. Used by the variety test and the quality benchmark.
// a small seeded random number generator, so the files are the same on every run
const rng = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
const pad = (n) => String(n).padStart(2, "0");

export function shop(i) {
  const r = rng(1000 + i * 7919);
  const kind = ["peak", "two-peaks", "steady", "days", "climb"][i % 5];
  const items = ["Tea", "Coffee", "Cake", "Sandwich", "Juice", "Kurta", "Saree", "Bag", "Toy car", "Puzzle", "Ladoo", "Barfi"].filter(() => r() > 0.35).slice(0, 2 + (i % 4));
  const peak = Math.floor(r() * 12), second = (peak + 4 + Math.floor(r() * 4)) % 12;
  const years = i % 3 === 0 ? [2024, 2025] : [2025];
  const rupees = i % 2 === 0, april = i % 7 === 3, withQty = i % 4 === 1, withOrders = i % 6 === 2;
  const head = ["Date", "Sales", items.length ? "Product" : null, withQty ? "Qty" : null, withOrders ? "Order No" : null].filter(Boolean);
  const rows = [head.join(",")];
  let order = 1000;
  const monthValue = (m, y) => {
    const base = 100 + r() * 30;
    const growth = y === 2025 && years.length > 1 ? 1 + (i % 5) * 0.08 : 1;
    if (kind === "peak") return (m === peak ? base * (2.5 + r() * 2) : base) * growth;
    if (kind === "two-peaks") return (m === peak || m === second ? base * (3 + r()) : base) * growth;
    if (kind === "steady") return (100 + r() * 12) * growth;
    if (kind === "climb") return (base + m * (8 + r() * 10) + (m >= 5 && m <= 9 ? 60 : 0)) * growth;
    return base * growth;
  };
  for (const y of years) for (let mm = 0; mm < 12; mm++) {
    const m = april ? (mm + 3) % 12 : mm, yy = april && mm >= 9 ? y + 1 : y;
    const total = monthValue(m, y) * (rupees ? 1000 : 10);
    const dayCount = kind === "days" ? new Date(Date.UTC(yy, m + 1, 0)).getUTCDate() : 1;
    for (let d = 1; d <= dayCount; d++) {
      const date = `${yy}-${pad(m + 1)}-${pad(kind === "days" ? d : 15)}`;
      const wd = new Date(Date.UTC(yy, m, d)).getUTCDay();
      const spike = kind === "days" && m === peak && d === 10 + (i % 15) ? 6 : 1;
      const dayTotal = kind === "days" ? (total / dayCount) * (wd === (i % 7) ? 1.9 : 1) * spike : total;
      const parts = items.length ? items : [null];
      parts.forEach((item, k) => {
        const rise = k === parts.length - 1 && i % 3 === 1 ? 0.4 + mm * 0.18 : 1;
        const share = (parts.length - k) / ((parts.length * (parts.length + 1)) / 2);
        const value = Math.round(dayTotal * share * rise);
        const cells = [date, rupees ? `₹${value}` : `$${value}`];
        if (item) cells.push(item);
        if (withQty) cells.push(String(Math.max(1, Math.round(value / (rupees ? 400 : 4)))));
        if (withOrders) cells.push(`INV-${order++}`);
        rows.push(cells.join(","));
      });
      // a big wholesale order now and then, for files with order numbers
      if (withOrders && mm === peak % 12) rows.push([date, rupees ? `₹${Math.round(total * 0.6)}` : `$${Math.round(total * 0.6)}`, items[0] ?? null, withQty ? "50" : null, `INV-${order++}`].filter((c) => c !== null).join(","));
    }
  }
  return rows.join("\n");
}

export const FILES = Array.from({ length: 30 }, (_, i) => shop(i));
