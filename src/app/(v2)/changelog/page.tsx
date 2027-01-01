import { readFileSync } from "node:fs";
import { join } from "node:path";
import Changelog from "../../../components/app/Changelog.jsx";
import { parseChangelog } from "../../../components/app/changelog.js";

// Built from CHANGELOG.md at the repo root when the site is built (issue 139).
export const metadata = {
  title: "Changelog",
  description: "What changed on DataViz AI, release by release.",
  openGraph: { title: "Changelog · DataViz AI", description: "What changed on DataViz AI, release by release.", images: [{ url: "/og/home.jpg", width: 1200, height: 630, alt: "A DataViz AI video frame" }] },
};

export default function Page() {
  return <Changelog releases={parseChangelog(readFileSync(join(process.cwd(), "CHANGELOG.md"), "utf8"))} />;
}
