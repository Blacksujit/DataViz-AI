// Synthetic export layouts only; no customer data.
import test from "node:test";
import assert from "node:assert/strict";
import { buildStory } from "../src/engine/story.js";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const SALES = [1000, 1100, 950, 1050, 1000, 1800, 1200, 1100, 1000, 1300, 9000, 1050];

function exportCsv(headers, makeRow) {
  return [headers.join(","), ...SALES.map((amount, i) => {
    const month = String(i + 1).padStart(2, "0");
    return makeRow(`2025-${month}-15`, amount, i);
  })].join("\n");
}

test("Tally exports use Voucher Date, Particulars and Gross Total, not Voucher No.", () => {
  const csv = exportCsv(
    ["Voucher Date", "Particulars", "Voucher Type", "Voucher No.", "Gross Total"],
    (date, amount, i) => [date, i % 2 ? "Biscuits" : "Tea", "Sales", 700001 + i, amount].join(","),
  );

  const { season } = buildStory(csv);
  assert.ok(season);
  assert.equal(season.peak, 10);
  assert.equal(season.value, 9000);
  assert.equal(season.name, "Gross Total");
  assert.equal(season.category.name, "Particulars");
});

test("Vyapar exports use Date, Item Name and Total Amount, not Invoice No.", () => {
  const csv = exportCsv(
    ["Date", "Invoice No", "Party Name", "Item Name", "Total Amount"],
    (date, amount, i) => [date, 800001 + i, i % 2 ? "Customer B" : "Customer A", i % 2 ? "Coffee" : "Tea", amount].join(","),
  );

  const { season } = buildStory(csv);
  assert.ok(season);
  assert.equal(season.peak, 10);
  assert.equal(season.value, 9000);
  assert.equal(season.name, "Total Amount");
  assert.equal(season.category.name, "Item Name");
});
