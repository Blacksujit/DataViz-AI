// Optional headline rewrite with the browser's built-in model (runs on the device).
import { numbersAreGrounded } from "./story.js";

export async function localModelAvailable() {
  try {
    return "LanguageModel" in self && (await self.LanguageModel.availability()) !== "unavailable";
  } catch {
    return false;
  }
}

export async function rewriteHeadline(story) {
  const session = await self.LanguageModel.create();
  try {
    const facts = story.items.map((d) => `${d.label}: ${d.value}${story.unit}`).join("; ");
    const reply = await session.prompt(
      `Write one headline of at most 10 words. Use only these facts and add no new numbers.\nFacts: ${facts}\nCurrent headline: ${story.title}`,
    );
    const headline = reply.trim().split("\n")[0].replace(/^["'*]+|["'*]+$/g, "");
    if (!headline || headline.length > 90 || !numbersAreGrounded(headline, story)) {
      throw new Error("The model's headline did not match your data, so it was rejected.");
    }
    return headline;
  } finally {
    session.destroy();
  }
}
