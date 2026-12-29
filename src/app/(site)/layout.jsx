import "@fontsource-variable/archivo";
import "../../styles.css";

const description = "Turn your numbers into short video ads. Figures stay exact and your data stays in your browser.";
export const metadata = {
  title: { default: "DataViz AI · Video ads made from your numbers", template: "%s · DataViz AI" },
  description,
  openGraph: { title: "DataViz AI · Video ads made from your numbers", description, type: "website" },
  icons: { icon: "/icons/192.png", apple: "/icons/192.png" },
};
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#141b34" };

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
