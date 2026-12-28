export const SAMPLES = {
  "Market share": "20% of users own an iPhone, 50% own a Samsung, and the rest own a variety of brands",
  Trend: "month,revenue\nJan,12000\nFeb,15500\nMar,14800\nApr,21000\nMay,26400\nJun,31000",
  Ranking: "region,sales\nNorth,420\nSouth,310\nEast,515\nWest,260",
};
export const NAMES = { hook: "Hook", stat: "Big number", chart: "Chart", insight: "Takeaway", cta: "Call to action" };
export const DEFAULTS = { data: SAMPLES["Market share"], theme: "aurora", format: "9:16", voice: "", brand: "", cta: "", color: "#35e0a1", music: true, captions: true };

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
