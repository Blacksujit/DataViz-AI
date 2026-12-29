"use client"
import { Clapperboard, FileSpreadsheet, Palette, Music, Type, Plus, FolderOpen, Settings, Play, Download, Upload, Check, Mic, Image as Img } from "lucide-react"
import { Button } from "@/ui/button"
import { Badge } from "@/ui/badge"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "@/ui/toggle-group"
import { Slider } from "@/ui/slider"
import { Switch } from "@/ui/switch"
import { Textarea } from "@/ui/textarea"
import { Label } from "@/ui/label"
import { Separator } from "@/ui/separator"
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger } from "@/ui/sidebar"

const scenes = [
  { n: "Opening", s: "5s", img: "/design/frame1.png", line: "Most of the year, sales tick along. Then one month changes everything." },
  { n: "Peak month", s: "9s", img: "/design/frame.png", line: "In 2004, November brought in 1.09M. That is more than three times an average other month." },
  { n: "Leader", s: "5.5s", img: "/design/frame2.png", line: "Leading the way: Classic Cars, with 39 percent of all sales." },
]
const months = [34, 33, 22, 22, 29, 31, 35, 49, 34, 59, 100, 40]

function Nav() {
  const items = [[Plus, "New video"], [Clapperboard, "My videos"], [Palette, "Brand kit"], [Settings, "Settings"]] as const
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader><div className="px-2 py-1 font-bold truncate">DataViz AI</div></SidebarHeader>
      <SidebarContent>
        <SidebarGroup><SidebarGroupContent><SidebarMenu>
          {items.map(([I, t], i) => <SidebarMenuItem key={t}><SidebarMenuButton isActive={i === 0}><I /><span>{t}</span></SidebarMenuButton></SidebarMenuItem>)}
        </SidebarMenu></SidebarGroupContent></SidebarGroup>
        <SidebarGroup><SidebarGroupLabel>Recent</SidebarGroupLabel><SidebarGroupContent><SidebarMenu>
          {["Sales 2004", "Q3 store report"].map((t) => <SidebarMenuItem key={t}><SidebarMenuButton><FolderOpen /><span>{t}</span></SidebarMenuButton></SidebarMenuItem>)}
        </SidebarMenu></SidebarGroupContent></SidebarGroup>
      </SidebarContent>
      <SidebarFooter><div className="px-2 text-xs text-muted-foreground">Your file stays on this device</div></SidebarFooter>
    </Sidebar>
  )
}

function Panel() {
  return (
    <Tabs defaultValue="script" className="gap-4">
      <TabsList className="w-full">
        <TabsTrigger value="script">Script</TabsTrigger><TabsTrigger value="look">Look</TabsTrigger>
        <TabsTrigger value="sound">Sound</TabsTrigger><TabsTrigger value="brand">Brand</TabsTrigger>
      </TabsList>
      <TabsContent value="script" className="flex flex-col gap-4">
        <div className="grid gap-2"><Label>Words for Peak month</Label><Textarea rows={3} defaultValue={scenes[1].line} /></div>
        <div className="grid gap-3"><div className="flex justify-between text-sm"><Label>Scene length</Label><span className="text-muted-foreground">9 seconds</span></div><Slider defaultValue={[55]} /></div>
        <Separator />
        <div className="flex items-center justify-between"><Label><Mic className="size-4" />Voice-over</Label><Switch defaultChecked /></div>
        <div className="flex items-center justify-between"><Label>Captions</Label><Switch defaultChecked /></div>
      </TabsContent>
    </Tabs>
  )
}

function Editor() {
  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3">
        <SidebarTrigger /><div className="min-w-0 flex-1 truncate font-medium">Sales 2004</div>
        <ToggleGroup type="single" defaultValue="9:16" variant="outline" size="sm" className="hidden sm:flex">
          {["9:16", "1:1", "16:9"].map((v) => <ToggleGroupItem key={v} value={v}>{v}</ToggleGroupItem>)}
        </ToggleGroup>
        <Button size="sm"><Download />Export</Button>
      </header>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:flex-row">
        <main className="flex min-w-0 flex-1 flex-col items-center gap-3 bg-muted/60 p-4">
          <img src="/design/frame.png" alt="Video preview" className="h-[380px] rounded-lg border shadow lg:h-0 lg:min-h-0 lg:flex-1" />
          <div className="flex w-full max-w-xl items-center gap-3"><Button size="icon" variant="outline" aria-label="Play"><Play /></Button><Slider defaultValue={[36]} /><span className="text-xs tabular-nums text-muted-foreground whitespace-nowrap">0:09 / 0:25</span></div>
          <div className="grid w-full max-w-xl grid-cols-3 gap-2">
            {scenes.map((s, i) => <button key={s.n} className={"flex min-w-0 flex-1 items-center gap-2 rounded-md border bg-card p-1.5 text-left " + (i === 1 ? "ring-2 ring-primary" : "")}><img src={s.img} alt="" className="hidden h-11 rounded-sm sm:block" /><span className="min-w-0"><span className="block truncate text-xs font-medium">{s.n}</span><span className="block text-xs text-muted-foreground">{s.s}</span></span></button>)}
          </div>
        </main>
        <aside className="min-w-0 shrink-0 border-t bg-card p-4 lg:w-[340px] lg:border-t-0 lg:border-l"><Panel /></aside>
      </div>
    </>
  )
}

function Home() {
  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3"><SidebarTrigger /><div className="flex-1 font-medium">New video</div><Button variant="outline" size="sm"><Upload />Another file</Button></header>
      <main className="mx-auto grid w-full max-w-5xl gap-4 p-4 lg:grid-cols-[1.35fr_1fr] lg:p-8">
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground"><FileSpreadsheet className="size-4" />sales_data_sample.csv<Badge variant="secondary"><Check />Read</Badge></div>
          <h1 className="text-3xl font-bold tracking-tight">November carried your year.</h1>
          <Card>
            <CardHeader><CardTitle>Sales by month, 2004</CardTitle><CardDescription>November is 3.2 times an average other month</CardDescription></CardHeader>
            <CardContent><div className="flex h-40 items-end gap-1.5">{months.map((v, i) => <div key={i} className={"flex-1 rounded-t-sm " + (i === 10 ? "bg-primary" : "bg-muted-foreground/30")} style={{ height: v + "%" }} />)}</div>
              <div className="mt-1 flex gap-1.5 text-center text-xs text-muted-foreground">{"JFMAMJJASOND".split("").map((m, i) => <span key={i} className="flex-1">{m}</span>)}</div></CardContent>
          </Card>
          <div className="grid grid-cols-2 gap-4">
            <Card><CardHeader><CardDescription>Best month</CardDescription><CardTitle className="text-2xl">1.09M</CardTitle></CardHeader></Card>
            <Card><CardHeader><CardDescription>Classic Cars share</CardDescription><CardTitle className="text-2xl">39%</CardTitle></CardHeader></Card>
          </div>
        </div>
        <Card className="self-start">
          <CardHeader><CardTitle>Your video</CardTitle><CardDescription>25 seconds, vertical, with voice-over</CardDescription></CardHeader>
          <CardContent className="flex flex-col items-center gap-4"><img src="/design/frame.png" alt="First look at your video" className="h-80 rounded-lg border shadow" /></CardContent>
          <CardFooter className="flex-col gap-2"><Button size="lg" className="w-full"><Clapperboard />Make my video</Button><Button variant="ghost" className="w-full">Fix the columns</Button></CardFooter>
        </Card>
      </main>
    </>
  )
}

export { Nav, Editor, Home }
