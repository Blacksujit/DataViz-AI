import Client from "./Client.jsx";

export const metadata = {
  title: "Studio",
  openGraph: { title: "Studio · DataViz AI", description: "Make a narrated Reel from your sales file, on your device. Three free videos a month.", images: [{ url: "/og/studio.jpg", width: 1200, height: 630, alt: "A DataViz AI video frame: a sweet shop's best month" }] },
};
export default function Page() {
  return <Client />;
}
