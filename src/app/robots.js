export const dynamic = "force-static";

export default function robots() {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/listen", "/classic"] }, sitemap: "https://dataviz.sujit.top/sitemap.xml" };
}
