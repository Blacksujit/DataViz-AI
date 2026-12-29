import { useEffect, useState } from "react";
import { Check, Download, Share2, Image as Img } from "lucide-react";
import { Button } from "@/ui/button";
import { SidebarTrigger } from "@/ui/sidebar";
import { download } from "../studio/samples.js";

export default function Ready({ s, restart }) {
  const { blob, extension, seconds } = s.result;
  const [url, setUrl] = useState(null);
  useEffect(() => {
    const next = URL.createObjectURL(blob);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [blob]);
  const file = new File([blob], `dataviz-ad.${extension}`, { type: blob.type });
  const canShare = navigator.canShare?.({ files: [file] });
  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3"><SidebarTrigger /><div className="flex-1" /><Button variant="ghost" size="sm" onClick={s.clearResult}>Back to editing</Button></header>
      <main className={"mx-auto flex w-full max-w-3xl flex-col items-center gap-8 p-6 md:py-12 " + (s.draft.format === "16:9" ? "" : "md:flex-row")}>
        {url && <video src={url} controls playsInline className="max-h-[65svh] min-w-0 max-w-full rounded-lg border" />}
        <div className="flex w-full flex-col gap-3 md:max-w-xs">
          <h1 className="flex items-center gap-2 text-2xl font-bold"><Check className="text-primary" />Your video is ready</h1>
          <p className="text-sm text-muted-foreground">{s.draft.format}, {Math.round(seconds)} seconds. A copy is in your downloads.</p>
          <Button size="lg" onClick={() => download(blob, file.name)}><Download />Download video</Button>
          {canShare && <Button size="lg" variant="outline" onClick={() => navigator.share({ files: [file] }).catch(() => {})}><Share2 />Share</Button>}
          <Button size="lg" variant="outline" onClick={s.poster}><Img />Save as an image</Button>
          <Button variant="ghost" onClick={restart}>Make another</Button>
        </div>
      </main>
    </>
  );
}
