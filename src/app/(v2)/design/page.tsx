"use client"
// Design preview of the new interface. Static screens with sample figures; not wired to the engine.
import { useEffect, useState } from "react"
import { SidebarInset, SidebarProvider } from "@/ui/sidebar"
import { TooltipProvider } from "@/ui/tooltip"
import { Nav, Editor, Home } from "./app-screens"
import { Landing, Start, Exporting, Done, Pricing } from "./site-screens"

const plain = { landing: Landing, pricing: Pricing, export: Exporting, done: Done }
const studio = { start: Start, findings: Home, editor: Editor }

export default function Page() {
  const [screen, setScreen] = useState("")
  useEffect(() => setScreen(new URLSearchParams(location.search).get("screen") || "landing"), [])
  const Plain = plain[screen]
  const Studio = studio[screen]
  if (Plain) return <Plain />
  if (!Studio) return null
  return (
    <TooltipProvider>
      <SidebarProvider>
        <Nav />
        <SidebarInset className={"min-w-0 " + (screen === "editor" ? "lg:h-svh lg:overflow-hidden" : "")}><Studio /></SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
