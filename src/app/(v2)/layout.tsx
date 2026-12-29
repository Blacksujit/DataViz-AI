import "@fontsource-variable/archivo";
import "@fontsource-variable/geist";
import "./theme.css";
import Offline from "../../components/app/Offline.jsx";

export const metadata = {
  title: { default: "DataViz AI · Your sales file, told as a video", template: "%s · DataViz AI" },
  description: "Turn a sales export into a narrated video. Figures stay exact and your file stays on your device.",
  icons: { icon: "/icons/192.png", apple: "/icons/192.png" },
};
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#121113" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body>{children}<Offline /></body>
    </html>
  );
}
