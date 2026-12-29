import type { Metadata } from "next"
import Listen from "../../../components/app/Listen.jsx"

export const metadata: Metadata = { title: "Listening test", robots: { index: false } }

export default function Page() {
  return <Listen />
}
