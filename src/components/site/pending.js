// A file dropped on the landing page is read in the browser and handed to the studio in this tab only.
// It never leaves the device: sessionStorage is cleared as soon as the studio picks it up.
import { sheetToCSV } from "../../engine/columns.js";

const KEY = "dataviz:pending";

export async function fileToText(file) {
  if (file.size > 1e7) throw new Error("Please use a file under 10 MB.");
  try {
    if (/\.xlsx$/i.test(file.name)) {
      const { readSheet } = await import("read-excel-file/browser");
      return sheetToCSV(await readSheet(file));
    }
    return await file.text();
  } catch { throw new Error("That file could not be read. Save it as .xlsx or .csv and try again."); }
}

export function handOver(text, name) {
  sessionStorage.setItem(KEY, JSON.stringify({ text, name }));
}

export function takeOver() {
  try { const v = JSON.parse(sessionStorage.getItem(KEY) || "null"); sessionStorage.removeItem(KEY); return v; } catch { return null; }
}
