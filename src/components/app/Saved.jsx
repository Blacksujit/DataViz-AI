// My videos: the last few exports, stored in this browser.
import { useEffect, useState } from "react";
import { Download, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/ui/button";
import { SidebarTrigger } from "@/ui/sidebar";
import { listVideos, removeVideo } from "../../engine/library.js";
import { download } from "../studio/samples.js";

function Video({ entry, onEdit, onRemove }) {
  const [url, setUrl] = useState(null);
  const [sure, setSure] = useState(false);
  useEffect(() => {
    const next = URL.createObjectURL(entry.blob);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [entry]);
  return (
    <li className="flex flex-col gap-2 rounded-xl border bg-card p-3">
      {url && <video src={`${url}#t=1`} controls playsInline preload="auto" className="aspect-square w-full rounded-lg bg-background object-contain" />}
      <h2 className="line-clamp-2 text-sm font-medium">{entry.title}</h2>
      <p className="font-mono text-xs text-muted-foreground">{new Date(entry.id).toLocaleDateString(undefined, { day: "numeric", month: "short" })} · {entry.draft.format} · {Math.round(entry.seconds)} s</p>
      <div className="flex gap-2">
        <Button size="sm" variant="outline" className="flex-1" onClick={() => onEdit(entry)}><Pencil />Edit</Button>
        <Button size="sm" variant="outline" aria-label="Download" onClick={() => download(entry.blob, `dataviz-ad.${entry.extension}`)}><Download /></Button>
        <Button size="sm" variant={sure ? "default" : "outline"} aria-label={sure ? "Confirm delete" : "Delete"} onClick={() => (sure ? onRemove(entry) : setSure(true))} onBlur={() => setSure(false)}><Trash2 />{sure && "Delete?"}</Button>
      </div>
    </li>
  );
}

export default function Saved({ onEdit, onNew }) {
  const [videos, setVideos] = useState(null);
  const load = () => listVideos().then(setVideos, () => setVideos([]));
  useEffect(() => { load(); }, []);
  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3 font-medium"><SidebarTrigger />My videos</header>
      <main className="mx-auto w-full max-w-5xl p-4 md:py-10">
        {videos?.length === 0 && (
          <div className="flex flex-col items-start gap-3">
            <h1 className="text-2xl font-semibold">No videos yet</h1>
            <p className="text-sm text-muted-foreground">Videos you export appear here, saved on this device only.</p>
            <Button onClick={onNew}>Make a video</Button>
          </div>
        )}
        {videos?.length > 0 && (
          <>
            <p className="mb-4 text-sm text-muted-foreground">Your last {videos.length === 1 ? "export" : `${videos.length} exports`}, saved on this device only.</p>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{videos.map((v) => <Video key={v.id} entry={v} onEdit={onEdit} onRemove={(e) => removeVideo(e.id).then(load)} />)}</ul>
          </>
        )}
      </main>
    </>
  );
}
