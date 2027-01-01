import { KINDS } from "../components/site/kinds.js";

export const dynamic = "force-static";
const SITE = "https://dataviz.sujit.top";

export default function sitemap() {
  return ["/", "/studio", "/examples", "/pricing", "/changelog", ...KINDS.map((k) => `/for/${k.slug}`)].map((path) => ({ url: `${SITE}${path}` }));
}
