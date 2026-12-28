// Hook options built only from computed facts, so none of them can introduce a new figure.
import { fmt } from "./story.js";

export function hookOptions(story) {
  const { items, unit, name, title, highlight } = story;
  const time = story.chart === "line";
  const top = items[highlight];
  const first = items[0], last = items.at(-1);
  // "Others" is a remainder, not a competitor
  const second = items.filter((d) => d !== top && !/^others?$/i.test(d.label)).sort((a, b) => b.value - a.value)[0] ?? items.find((d) => d !== top);
  const subject = name === "Share" ? "" : name.replace(/_/g, " ").toLowerCase();
  const options = time
    ? [
        ["Headline", title],
        ["Question", `What happened to ${subject || "the numbers"} since ${first.label}?`],
        ["Journey", `${fmt(first.value, unit)} to ${fmt(last.value, unit)}`],
        ["Now", `${fmt(last.value, unit)} ${subject} in ${last.label}`.replace(/\s+/g, " ")],
      ]
    : [
        ["Headline", title],
        ["Question", `${top.label} or ${second.label}: who leads?`],
        ["Number first", `${fmt(top.value, unit)}: ${top.label}`],
        ["Face-off", `${top.label} ${fmt(top.value, unit)} vs ${second.label} ${fmt(second.value, unit)}`],
      ];
  return options.map(([style, text]) => ({ style, text: text.charAt(0).toUpperCase() + text.slice(1) }));
}
