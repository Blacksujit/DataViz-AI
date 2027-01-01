import Examples from "../../../components/app/Examples.jsx";

export const metadata = {
  title: "Examples",
  description: "One DataViz AI video per kind of business, each with the sales file that made it.",
  openGraph: { title: "Examples · DataViz AI", description: "One video per kind of business, each with the sales file that made it.", images: [{ url: "/og/home.jpg", width: 1200, height: 630, alt: "A DataViz AI video frame" }] },
};
export default function Page() {
  return <Examples />;
}
