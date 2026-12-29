import "./theme.css";

export const metadata = { title: "Design preview", robots: { index: false } };
export const viewport = { width: "device-width", initialScale: 1, themeColor: "#121113" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}
