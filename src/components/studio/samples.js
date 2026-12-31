// Monthly totals (thousands) and product-line shares of the public "Sample Sales Data" toy-vehicle export.
const TOYS = { 2003: [130, 141, 175, 202, 193, 168, 188, 198, 264, 568, 1030, 262], 2004: [317, 311, 206, 206, 273, 287, 327, 462, 321, 553, 1089, 373] };
const LINES = [["Classic Cars", 0.39], ["Vintage Cars", 0.19], ["Motorcycles", 0.12], ["Trucks and Buses", 0.11], ["Planes", 0.1], ["Ships", 0.07], ["Trains", 0.02]];
const toys = ["ORDERDATE,SALES,PRODUCTLINE", ...Object.entries(TOYS).flatMap(([year, months]) =>
  months.flatMap((total, m) => LINES.map(([line, share]) => `${year}-${String(m + 1).padStart(2, "0")}-15,${Math.round(total * share * 1000)},${line}`)))].join("\n");

export const SAMPLES = {
  "Toy vehicle sales": toys,
  "Market share": "20% of users own an iPhone, 50% own a Samsung, and the rest own a variety of brands",
  Trend: "month,revenue\nJan,12000\nFeb,15500\nMar,14800\nApr,21000\nMay,26400\nJun,31000",
  Ranking: "region,sales\nNorth,420\nSouth,310\nEast,515\nWest,260",
};
export const NAMES = { "fact-best-week": "Best week", "hook-total": "Opening", "hook-question": "Opening", "fact-daily": "Daily rate", "fact-order": "Biggest order", "fact-top-seller": "Top seller", "fact-festival": "Festival", "fact-rising": "Rising star", "fact-streak": "Streak", "fact-milestone": "Milestone", "fact-hook": "Opening", "fact-two-peaks": "Two seasons", "fact-steady": "Steady", "fact-yoy": "Year on year", "fact-best-day": "Best day", "fact-weekday": "Weekday", "fact-action": "Action", "season-hook": "Opening", "season-peak": "Peak", "season-share": "Leader", "season-action": "Action", hook: "Hook", stat: "Big number", chart: "Chart", insight: "Takeaway", cta: "Call to action" };
export const DEFAULTS = { data: SAMPLES["Market share"], theme: "aurora", format: "9:16", voice: "af_heart", brand: "", cta: "", color: "#35e0a1", music: true, captions: true, sound: { level: 1, kit: "", tempo: 0, drums: true, melody: true } };

export const loadDraft = () => {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem("dataviz")) }; } catch { return DEFAULTS; }
};
export const saveDraft = (draft) => { try { localStorage.setItem("dataviz", JSON.stringify(draft)); } catch {} };

export function download(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
