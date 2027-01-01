import "./theme.css";
import Offline from "../../components/app/Offline.jsx";

export const metadata = {
  title: { default: "DataViz AI · Your sales file, turned into a Reel", template: "%s · DataViz AI" },
  description: "Turn a sales export into a narrated video. Figures stay exact and your file stays on your device.",
  icons: { icon: "/icons/192.png", apple: "/icons/192.png" },
  metadataBase: new URL("https://dataviz.sujit.top"),
  // link previews (issue 134): a real frame of a sample video, redrawn with the golden frames (tests/e2e/og.spec.mjs)
  openGraph: {
    type: "website", siteName: "DataViz AI", title: "DataViz AI · Your sales file, turned into a Reel",
    description: "Drop in a sales file and get a narrated Reel of its best story. Every figure comes from your rows.",
    images: [{ url: "/og/home.jpg", width: 1200, height: 630, alt: "A DataViz AI video frame: a toy shop's best month" }],
  },
  twitter: { card: "summary_large_image" },
};
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#ffffff" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}<Offline /></body>
    </html>
  );
}
