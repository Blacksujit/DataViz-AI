// Sample shops for the landing page. The figures are made up and every place that shows them says so.
// Each one is a year of monthly sales split by product, built the same way as the toy-shop sample.
import { SAMPLES } from "../studio/samples.js";

const year = (name, months, lines, y = 2025) => ["DATE,SALES,PRODUCT", ...months.flatMap((total, m) =>
  lines.map(([line, share]) => `${y}-${String(m + 1).padStart(2, "0")}-15,${Math.round(total * share * 1000)},${line}`))].join("\n");

export const SHOPS = [
  { id: "toys", label: "Toy shop", name: "Little Wheels", style: "kinetic", color: "#e0201b", real: true, csv: SAMPLES["Toy vehicle sales"] },
  { id: "sweets", label: "Sweet shop", name: "Mithaas Sweets", style: "cinematic", color: "#ffb000",
    csv: year("sweets", [212, 198, 236, 224, 251, 209, 218, 263, 241, 498, 734, 286],
      [["Kaju katli", 0.34], ["Gift boxes", 0.27], ["Rasgulla", 0.16], ["Ladoo", 0.14], ["Namkeen", 0.09]]) },
  { id: "cafe", label: "Café", name: "Kettle & Co.", style: "daylight", color: "#1e4d3b",
    csv: year("cafe", [182, 176, 164, 151, 148, 233, 389, 352, 241, 196, 188, 205],
      [["Masala chai", 0.31], ["Cold coffee", 0.22], ["Vada pav", 0.2], ["Sandwiches", 0.16], ["Cakes", 0.11]]) },
  { id: "boutique", label: "Boutique", name: "Threadline", style: "blueprint", color: "#7a1f5c",
    csv: year("boutique", [143, 128, 171, 139, 133, 120, 126, 158, 221, 368, 412, 517],
      [["Kurta sets", 0.41], ["Sarees", 0.24], ["Dupattas", 0.15], ["Jewellery", 0.12], ["Bags", 0.08]]) },
];
