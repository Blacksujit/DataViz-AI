"use client";
// The studio: upload, findings, editor, ready. All logic lives in useStudio.
import { useState } from "react";
import { Film, Plus, Tag } from "lucide-react";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, useSidebar } from "@/ui/sidebar";
import { TooltipProvider } from "@/ui/tooltip";
import { useStudio } from "../studio/useStudio.js";
import Github from "./Github.jsx";
import Start from "./Start.jsx";
import Findings from "./Findings.jsx";
import Editor from "./Editor.jsx";
import Ready from "./Ready.jsx";
import Saved from "./Saved.jsx";

// On a phone the menu is a sheet, so a choice has to close it.
function Menu({ busy, saved, onNew, onSaved }) {
  const { setOpenMobile } = useSidebar();
  const go = (act) => () => { setOpenMobile(false); act(); };
  return (
    <SidebarGroup><SidebarGroupContent><SidebarMenu>
      <SidebarMenuItem><SidebarMenuButton isActive={!saved} disabled={busy} onClick={go(onNew)}><Plus /><span>New video</span></SidebarMenuButton></SidebarMenuItem>
      <SidebarMenuItem><SidebarMenuButton isActive={saved} disabled={busy} onClick={go(onSaved)}><Film /><span>My videos</span></SidebarMenuButton></SidebarMenuItem>
      <SidebarMenuItem><SidebarMenuButton asChild><a href="/pricing"><Tag /><span>Pricing</span></a></SidebarMenuButton></SidebarMenuItem>
      <SidebarMenuItem><SidebarMenuButton asChild><a href="https://github.com/Blacksujit/DataViz-AI"><Github /><span>Star on GitHub</span></a></SidebarMenuButton></SidebarMenuItem>
    </SidebarMenu></SidebarGroupContent></SidebarGroup>
  );
}

export default function Studio() {
  const s = useStudio();
  const [screen, setScreen] = useState("start");
  const restart = () => { s.pause(); s.clearResult(); setScreen("start"); };
  const ready = screen === "editor" && s.result;
  return (
    <TooltipProvider>
      <SidebarProvider>
        <Sidebar collapsible="icon">
          <SidebarHeader><a href="/" className="truncate px-2 py-1 font-bold">DataViz AI</a></SidebarHeader>
          <SidebarContent>
            <Menu busy={s.busy} saved={screen === "saved"} onNew={restart} onSaved={() => { s.pause(); s.clearResult(); setScreen("saved"); }} />
          </SidebarContent>
          <SidebarFooter><div className="truncate px-2 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">Your file stays on this device</div></SidebarFooter>
        </Sidebar>
        <SidebarInset className={"min-w-0 " + (screen === "editor" && !ready ? "lg:h-svh lg:overflow-hidden" : "")}>
          {screen === "start" && <Start s={s} next={() => setScreen("findings")} />}
          {screen === "findings" && <Findings s={s} next={() => setScreen("editor")} back={restart} />}
          {/* always mounted: the engine draws on its canvas */}
          <div className={screen === "editor" && !ready ? "flex min-h-0 flex-1 flex-col" : "hidden"}><Editor s={s} restart={restart} /></div>
          {screen === "saved" && <Saved onNew={restart} onEdit={(entry) => { if (s.reopen(entry)) setScreen("editor"); }} />}
          {ready && <Ready s={s} restart={restart} />}
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
