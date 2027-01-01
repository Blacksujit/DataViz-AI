import { useEffect, useState } from "react";
import { Check, Copy, Download, Share2, Image as Img, GalleryHorizontal } from "lucide-react";
import { Textarea } from "@/ui/textarea";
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
  // words to post with the video, taken from the script so no figure is new
  const lines = s.scenes.filter((scene) => ["review-hook", "season-peak", "season-action", "fact-action", "review-action", "hook", "insight"].includes(scene.type)).map((scene) => scene.voice);
  const [caption, setCaption] = useState(() => lines.join(" "));
  const [copied, setCopied] = useState(false);
  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3"><SidebarTrigger /><div className="flex-1" /><Button variant="ghost" size="sm" onClick={s.clearResult}>Back to editing</Button></header>
      <main className={"mx-auto flex w-full max-w-3xl flex-col items-center gap-8 p-6 md:py-12 " + (s.draft.format === "16:9" ? "" : "md:flex-row")}>
        {url && <video src={url} controls playsInline className="max-h-[65svh] min-w-0 max-w-full rounded-lg border" />}
        <div className="flex w-full flex-col gap-3 md:max-w-xs">
          <h1 className="flex items-center gap-2 text-2xl font-bold"><Check className="text-primary" />Your video is ready</h1>
          <p className="text-sm text-muted-foreground">{s.draft.format}, {Math.round(seconds)} seconds. A copy is in your downloads.</p>
          {/* on a phone, one tap opens the share sheet (WhatsApp, Instagram); the caption goes with it where the app takes text */}
          {canShare && <Button size="lg" onClick={() => navigator.share({ files: [file], text: caption }).catch(() => {})}><Share2 />Share to WhatsApp or Instagram</Button>}
          <Button size="lg" variant={canShare ? "outline" : "default"} onClick={() => download(blob, file.name)}><Download />Download video</Button>
          {s.story.season ? (
            <>
              <Button size="lg" variant="outline" disabled={s.problems?.length > 0} onClick={canShare ? s.shareCards : s.saveCards}><GalleryHorizontal />{canShare ? "Share 5 cards" : "Save 5 cards (zip)"}</Button>
              <p className="-mt-1 text-xs text-muted-foreground">Square-ish 4:5 images for an Instagram carousel or a WhatsApp status, one fact on each.</p>
            </>
          ) : <Button size="lg" variant="outline" disabled={s.problems?.length > 0 || !s.fontSettled} onClick={s.poster}><Img />Save as an image</Button>}
          <label className="grid gap-1 text-sm">Caption to post with it
            <Textarea rows={4} value={caption} onChange={(e) => { setCaption(e.target.value); setCopied(false); }} />
          </label>
          <Button variant="outline" onClick={() => navigator.clipboard?.writeText(caption).then(() => setCopied(true), () => {})}><Copy />{copied ? "Caption copied" : "Copy caption"}</Button>
          <Button variant="ghost" onClick={restart}>Make another</Button>
        </div>
      </main>
    </>
  );
}
