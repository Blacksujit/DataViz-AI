import { notFound } from "next/navigation";
import Kind from "../../../../components/app/Kind.jsx";
import { KINDS } from "../../../../components/site/kinds.js";

export const dynamicParams = false;
export function generateStaticParams() {
  return KINDS.map((k) => ({ kind: k.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  const k = KINDS.find((x) => x.slug === kind);
  if (!k) return {};
  return { title: k.title, description: k.lead, openGraph: { title: `${k.title} · DataViz AI`, description: k.lead, images: [{ url: "/og/home.jpg", width: 1200, height: 630, alt: "A DataViz AI video frame" }] } };
}
export default async function Page({ params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  if (!KINDS.some((x) => x.slug === kind)) notFound();
  return <Kind slug={kind} />;
}
