export const dynamic = "force-static";

export default function manifest() {
  return {
    name: "DataViz AI",
    short_name: "DataViz",
    description: "Your sales file, told as a video.",
    start_url: "/studio",
    display: "standalone",
    background_color: "#f4f6fa",
    theme_color: "#141b34",
    icons: [192, 512].map((size) => ({ src: `/icons/${size}.png`, sizes: `${size}x${size}`, type: "image/png", purpose: "any" })),
  };
}
