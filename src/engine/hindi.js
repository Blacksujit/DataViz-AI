// Hindi lines for the sales-year video (issue 19). Every figure comes from the same computed facts as the English
// lines, written with the same digits, so the figure check reads them exactly as it reads English.
import { shortFigure } from "./season.js";

export const MONTHS_HI = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"];
export const WEEKDAYS_HI = ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"];
const FESTIVALS_HI = { Diwali: "दिवाली", Eid: "ईद", Christmas: "क्रिसमस" };
// दिवाली and ईद take the feminine verb, क्रिसमस the masculine
const FELL = { Diwali: "पड़ी", Eid: "पड़ी", Christmas: "पड़ा" };

const mh = (f, i) => MONTHS_HI[((((f.start ?? 0) + i) % 12) + 12) % 12];
const year = (f, i) => (f.years ? f.years[((i % 12) + 12) % 12] : f.year);
const period = (f) => (f.start ? `${mh(f, 0)} ${f.years[0]} से ${mh(f, 11)} ${f.years[11]}` : String(f.year));
const fig = (v, f) => shortFigure(v, f.unit);
const label = (s) => s.replace(/\blakh\b/, "लाख").replace(/\bcrore\b/, "करोड़");
const times = (n) => (n >= 3 ? "तीन गुना से भी ज़्यादा" : n >= 2 ? "दोगुने से भी ज़्यादा" : "काफ़ी ज़्यादा");
const quarter = (f, from) => `${mh(f, from)} से ${mh(f, from + 2)}`;
const week = (f) => {
  const { from, to } = f.bestWeek;
  return from.month === to.month ? `${from.day} से ${to.day} ${mh(f, from.month)}` : `${from.day} ${mh(f, from.month)} से ${to.day} ${mh(f, to.month)}`;
};

const HOOKS = {
  peak: ["साल भर बिक्री सामान्य चलती है। फिर एक महीना सब बदल देता है।", "आपकी बिक्री की फ़ाइल में एक कहानी है। यह एक महीने की कहानी है।", "हर दुकान का एक महीना होता है जो पूरे साल का ख़र्च निकाल देता है। यह रहा आपका।"],
  "two-peaks": ["आपके साल में दो सीज़न हैं। ये रहे।", "एक बड़ा महीना नहीं, दो।"],
  steady: ["कुछ दुकानें एक बड़े महीने पर चलती हैं। आपकी नहीं।", "कोई बड़ा उतार-चढ़ाव नहीं। बस एक स्थिर साल।"],
  days: ["आपका साल, एक-एक दिन करके।", "कुछ दिन बाक़ी दिनों से ज़्यादा मायने रखते हैं। ये रहे आपके।"],
};
const QUESTIONS = {
  peak: "किस महीने ने आपके पूरे साल का ख़र्च निकाला?", "two-peaks": "आपकी दुकान असल में कब कमाती है?",
  steady: "क्या आपकी दुकान का कोई बड़ा महीना है?", days: "कौन-से दिन आपकी दुकान चलाते हैं?",
};

// The same keys as the English script; pick is the hook index the English script used, so both open alike.
export function hindiText(f, hookIndex) {
  const hooks = HOOKS[f.shape ?? "peak"], hook = hooks[hookIndex % hooks.length];
  const peak = mh(f, f.peak);
  return {
    "season-hook": hook,
    "fact-hook": hook,
    "hook-total": f.total !== undefined && `${period(f)}: ${fig(f.total, f)} की बिक्री। देखिए इसके अंदर क्या था।`,
    "hook-question": QUESTIONS[f.shape ?? "peak"],
    "review-hook": f.total !== undefined && `${period(f)}: ${fig(f.total, f)} की बिक्री। आपका साल, एक रील में।`,
    "review-action": `${period(f)} के लिए धन्यवाद। आने वाले साल के लिए शुभकामनाएँ।`,
    "season-peak": `${year(f, f.peak)} में ${peak} में ${fig(f.value, f)} की बिक्री हुई। यह किसी औसत महीने से ${times(f.multiple)} है।`
      + (f.repeats ? ` पिछले साल भी सबसे ज़्यादा बिक्री ${peak} में ही हुई थी।` : ""),
    "fact-two-peaks": f.second && `${peak} और ${mh(f, f.second.index)} ने आपका साल संभाला, ${fig(f.value, f)} और ${fig(f.second.value, f)} के साथ।`,
    "fact-steady": `पूरे साल स्थिर: हर महीने ${fig(f.low, f)} से ${fig(f.high, f)} के बीच बिक्री हुई।`,
    "season-share": f.category && `सबसे आगे: ${f.category.top}, कुल बिक्री का ${f.category.share} प्रतिशत।`,
    "fact-yoy": f.change !== null && f.change !== undefined && `पिछले बारह महीनों के मुक़ाबले बिक्री ${Math.abs(f.change)} प्रतिशत ${f.change > 0 ? "बढ़ी" : "घटी"}।`,
    "fact-best-day": f.bestDay && `आपका सबसे अच्छा दिन ${f.bestDay.day} ${mh(f, f.bestDay.month)} था: ${fig(f.bestDay.value, f)}, किसी सामान्य दिन का ${f.bestDay.multiple} गुना।`,
    "fact-weekday": f.weekday && `आपकी ${f.weekday.share} प्रतिशत बिक्री ${WEEKDAYS_HI[f.weekday.day]} को होती है।`,
    "fact-top-seller": f.category && `कुल बिक्री के हर 100 में से ${f.category.share} ${f.category.top} से आए।`,
    "fact-festival": f.festival && `${FESTIVALS_HI[f.festival.name] ?? f.festival.name} ${mh(f, f.festival.month)} में ${FELL[f.festival.name] ?? "पड़ा"}, ${f.festival.month === f.peak ? "आपके सबसे अच्छे महीने" : "आपके दूसरे सीज़न"} में।`
      + (f.festival.multiple ? ` ${FESTIVALS_HI[f.festival.name] ?? f.festival.name} वाले हफ़्ते में किसी सामान्य हफ़्ते से ${f.festival.multiple} गुना बिक्री हुई।` : ""),
    "fact-rising": f.rising && `${f.rising.label} आपका उभरता सितारा है। ${quarter(f, 9)} में इसकी बिक्री ${quarter(f, 0)} के मुक़ाबले ${f.rising.growth} गुना रही।`,
    "fact-streak": f.streak && `लगातार ${f.streak.length} महीने बिक्री ${fig(f.streak.mean, f)} के मासिक औसत से ऊपर रही, ${mh(f, f.streak.from)} से ${mh(f, f.streak.from + f.streak.length - 1)} तक।`,
    "fact-milestone": f.milestone && (f.milestone.first
      ? `आपका पहला ${label(f.milestone.label)} वाला साल: कुल ${fig(f.total, f)}।`
      : `आपका साल ${label(f.milestone.label)} पार कर गया: कुल ${fig(f.total, f)}।`),
    "fact-best-week": f.bestWeek && `आपका सबसे अच्छा हफ़्ता ${week(f)} था: ${fig(f.bestWeek.value, f)}, किसी सामान्य हफ़्ते का ${f.bestWeek.multiple} गुना।`,
    "fact-daily": f.daily && (f.daily.label ? `${f.daily.label}: औसतन रोज़ ${f.daily.value} बिके।` : `आपने औसतन रोज़ ${f.daily.value} बेचे।`),
    "fact-order": f.order && `आपका सबसे बड़ा एक ऑर्डर: ${fig(f.order.value, f)}, किसी आम ऑर्डर का ${f.order.multiple} गुना।`,
    "fact-action": f.shape === "days" ? "अपने सबसे व्यस्त दिनों की तैयारी कीजिए। देखिए आपकी फ़ाइल क्या कहती है।"
      : f.shape === "steady" ? "स्थिर महीनों को ऐसे ही बनाए रखिए। देखिए आपकी फ़ाइल क्या कहती है।"
      : `${mh(f, f.peak - 1)} तक तैयार रहिए। अपना सबसे अच्छा महीना देखिए।`,
  };
}
