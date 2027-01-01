// Shopify and WooCommerce order exports (issue 75): one row per line item, order totals on the first row only.
import test from "node:test";
import assert from "node:assert/strict";
import { buildStory } from "../src/engine/story.js";
import { fromOrderExport } from "../src/engine/orders.js";

const q = (v) => (/[",]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
const csv = (rows) => rows.map((r) => r.map(q).join(",")).join("\n");
const PRODUCTS = [["Kurta set", 1800], ["Silk dupatta", 950], ["Cotton saree", 2400]];

// A made-up year of orders: 2 to 3 items each, more in November; one cancelled and one refunded order a month.
function year(make) {
  const rows = [];
  let expected = 0, top = new Map(), refunds = 0, n = 1000;
  for (let m = 0; m < 12; m++) {
    const count = m === 10 ? 30 : 8 + (m % 3);
    for (let k = 0; k < count; k++) {
      const id = `#${n++}`, day = String(1 + (k % 27)).padStart(2, "0"), when = `2025-${String(m + 1).padStart(2, "0")}-${day} 11:20:00 +0530`;
      const lines = PRODUCTS.slice(0, 2 + (k % 2)).map(([name, price], i) => ({ name, price, qty: 1 + ((k + i) % 2) }));
      const cancelled = k === 1, refunded = k === 2 ? 500 : 0;
      if (!cancelled) {
        for (const l of lines) { expected += l.qty * l.price; top.set(l.name, (top.get(l.name) ?? 0) + l.qty * l.price); }
        refunds += refunded;
      }
      rows.push(...make({ id, when, lines, cancelled, refunded }));
    }
  }
  return { rows, expected, refunds, top: [...top].sort((a, b) => b[1] - a[1])[0][0] };
}

const SHOPIFY = ["Name", "Email", "Financial Status", "Paid at", "Currency", "Subtotal", "Shipping", "Taxes", "Total", "Created at", "Lineitem quantity", "Lineitem name", "Lineitem price", "Lineitem discount", "Cancelled at", "Refunded Amount"];
const shopify = year(({ id, when, lines, cancelled, refunded }) => lines.map((l, i) => {
  const sub = lines.reduce((s, x) => s + x.qty * x.price, 0);
  // order-level cells only on the first row, as Shopify writes them
  return i === 0
    ? [id, "buyer@example.com", refunded ? "partially_refunded" : "paid", when, "INR", sub, 99, 0, sub + 99, when, l.qty, l.name, l.price, 0, cancelled ? when : "", refunded]
    : [id, "", "", "", "", "", "", "", "", when, l.qty, l.name, l.price, 0, "", ""];
}));

const WOO = ["Order Number", "Order Status", "Order Date", "Item Name", "Quantity (- Refund)", "Item Cost", "Order Shipping Amount", "Order Refund Amount", "Order Total Amount"];
const woo = year(({ id, when, lines, cancelled, refunded }) => lines.map((l) => {
  const total = lines.reduce((s, x) => s + x.qty * x.price, 0) + 99;
  // the plugin repeats the order's cells on every item row
  return [id.slice(1), cancelled ? "Cancelled" : "Completed", when.slice(0, 16), l.name, l.qty, l.price, 99, refunded, total];
}));

for (const [name, file, header] of [["Shopify", shopify, SHOPIFY], ["WooCommerce", woo, WOO]]) {
  test(`a ${name} export gives the sales-year story with the right product total`, () => {
    const story = buildStory(csv([header, ...file.rows]));
    const f = story.season;
    assert.ok(f, "a sales-year story");
    assert.equal(f.total, file.expected, "line items only: no shipping, no cancelled orders, no double counting");
    assert.equal(f.months.indexOf(Math.max(...f.months)), 10, "November is the peak");
    assert.equal(f.category?.top, file.top);
    assert.equal(f.unit, name === "Shopify" ? "₹" : "");
    assert.equal(f.returns, file.refunds, "refunds counted as returns");
  });
}

test("a plain sales file is left as it is", () => {
  assert.equal(fromOrderExport(["Date", "Sales", "Product"], [["2025-01-01", "100", "Tea"]]), null);
});
