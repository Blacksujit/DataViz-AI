// Sample shops for the landing page. The figures are made up and every place that shows them says so.
// Each one is a year of monthly sales split by product, built the same way as the toy-shop sample.
import { SAMPLES } from "../studio/samples.js";

const year = (name, months, lines, y = 2025) => ["DATE,SALES,PRODUCT", ...months.flatMap((total, m) =>
  lines.map(([line, share]) => `${y}-${String(m + 1).padStart(2, "0")}-15,${Math.round(total * share * 1000)},${line}`))].join("\n");

// A year of days for the café: weekends are busier and one festival day stands out.
const days = (lines) => {
  const out = ["DATE,SALES,PRODUCT"], start = Date.UTC(2025, 0, 1);
  for (let i = 0; i < 365; i++) {
    const d = new Date(start + i * 864e5), wd = d.getUTCDay(), m = d.getUTCMonth();
    let v = 5200 + (wd === 6 ? 4300 : wd === 0 ? 2600 : 0) + (m === 6 || m === 7 ? 900 : 0) + ((i * 37) % 600);
    if (m === 7 && d.getUTCDate() === 27) v = 21800; // Ganesh Chaturthi
    const iso = d.toISOString().slice(0, 10);
    for (const [line, share] of lines) out.push(`${iso},${Math.round(v * share)},${line}`);
  }
  return out.join("\n");
};

export const SHOPS = [
  { id: "toys", label: "Toy shop", name: "Little Wheels", style: "kinetic", color: "#e0201b", real: true, csv: SAMPLES["Toy vehicle sales"] },
  { id: "sweets", label: "Sweet shop", name: "Mithaas Sweets", style: "cinematic", color: "#ffb000",
    csv: [year("sweets", [198, 187, 221, 209, 236, 196, 204, 247, 226, 431, 652, 268],
      [["Kaju katli", 0.34], ["Gift boxes", 0.27], ["Rasgulla", 0.16], ["Ladoo", 0.14], ["Namkeen", 0.09]], 2024),
      year("sweets", [212, 198, 236, 224, 251, 209, 218, 263, 241, 498, 734, 286],
      [["Kaju katli", 0.34], ["Gift boxes", 0.27], ["Rasgulla", 0.16], ["Ladoo", 0.14], ["Namkeen", 0.09]]).split("\n").slice(1).join("\n")].join("\n") },
  { id: "cafe", label: "Café", name: "Kettle & Co.", style: "daylight", color: "#1e4d3b",
    csv: days([["Masala chai", 0.31], ["Cold coffee", 0.22], ["Vada pav", 0.2], ["Sandwiches", 0.16], ["Cakes", 0.11]]) },
  { id: "boutique", label: "Boutique", name: "Threadline", style: "blueprint", color: "#7a1f5c",
    csv: year("boutique", [143, 128, 402, 139, 133, 120, 126, 158, 151, 238, 437, 162],
      [["Kurta sets", 0.41], ["Sarees", 0.24], ["Dupattas", 0.15], ["Jewellery", 0.12], ["Bags", 0.08]]) },
  { id: "pharmacy", label: "Pharmacy", name: "Monsoon Pharmacy", style: "classic", color: "#287b70",
    csv: year("pharmacy", [145, 138, 152, 148, 160, 175, 310, 480, 360, 190, 205, 170],
      [["Cough Syrup", 0.32], ["Vitamins", 0.25], ["Baby Care", 0.18], ["Personal Care", 0.15], ["First Aid", 0.10]]) },
];
