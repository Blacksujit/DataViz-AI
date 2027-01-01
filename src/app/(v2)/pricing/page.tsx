import Pricing from "../../../components/app/Pricing.jsx";

export const metadata = {
  title: "Pricing",
  openGraph: { title: "Pricing · DataViz AI", description: "Free for three videos a month, or we make three for your brand.", images: [{ url: "/og/pricing.jpg", width: 1200, height: 630, alt: "A DataViz AI video frame: a boutique's two seasons" }] },
};
export default function Page() {
  return <Pricing />;
}
