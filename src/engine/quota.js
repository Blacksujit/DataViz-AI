// Free-plan export allowance. Videos are made on the viewer's device, so the count lives in
// this browser's storage: it is a fair-use limit, not a lock (see docs/specs/021-pricing-and-free-cap.md).
export const FREE_EXPORTS = 3;
const KEY = "dataviz-quota";

export const monthOf = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

function read(store, month) {
  try {
    const saved = JSON.parse(store.getItem(KEY));
    if (saved && saved.month === month && Number.isInteger(saved.used) && saved.used >= 0) return saved.used;
  } catch {}
  return 0;
}

// How many free exports are left this calendar month.
export function exportsLeft(store, date = new Date()) {
  return Math.max(0, FREE_EXPORTS - read(store, monthOf(date)));
}

// Call after an export finishes. Returns how many are left.
export function recordExport(store, date = new Date()) {
  const month = monthOf(date);
  const used = read(store, month) + 1;
  try { store.setItem(KEY, JSON.stringify({ month, used })); } catch {}
  return Math.max(0, FREE_EXPORTS - used);
}

export const limitMessage = () =>
  `You've made your ${FREE_EXPORTS} free videos this month. More open on the 1st, or see Pricing to have us make them.`;
