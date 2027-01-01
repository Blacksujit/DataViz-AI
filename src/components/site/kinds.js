// Pages for each kind of business (issue 137): who it's for, the sample that shows it, and what the engine finds.
// Only what the product does today. Pharmacies join when their sample shop lands (issue 16).
export const KINDS = [
  { slug: "sweet-shops", shop: "sweets", name: "Sweet shops", title: "Sales videos for sweet shops",
    lead: "Turn your sales file into a Reel about your festive season, the month that paid for your year, and the sweet that sold most.",
    search: "sweet shop sales video" },
  { slug: "grocery", shop: "grocery", name: "Grocery stores", title: "Sales videos for grocery stores",
    lead: "A steady shop still has a story: your best month, your longest run above average, and which aisle carries the till.",
    search: "grocery store sales video" },
  { slug: "clothing-shops", shop: "boutique", name: "Clothing shops", title: "Sales videos for clothing shops and boutiques",
    lead: "Show your two seasons, the festival week that made them, and the line your customers came back for.",
    search: "boutique sales video" },
  { slug: "agencies", shop: "agency", name: "Agencies", title: "Monthly report videos for agencies' clients",
    lead: "Send each client a short video of their month and their year, made from their own sales file, with every figure checked against it.",
    search: "client report video" },
];

// what a scene in the sample's video tells the shop, in words for the page
export const FINDS = {
  "season-peak": "The month that carried the year, and how far above an average month it was",
  "fact-two-peaks": "Your two seasons, and how much of the year each one brought in",
  "fact-top-seller": "Your top seller and its share of sales",
  "fact-yoy": "This year against the year before",
  "fact-festival": "The festival week inside your best month, against a normal week",
  "fact-streak": "Your longest run of months above average",
  "fact-milestone": "The round number your year crossed",
  "fact-best-day": "Your best single day",
  "fact-weekday": "The day of the week that brings in the most",
  "fact-action": "One thing to do next, from your own numbers",
};
