// Studio state. React owns the form; the canvas is redrawn every frame from a ref.
import { useEffect, useMemo, useRef, useState } from "react";
import { buildStory } from "../../engine/story.js";
import { speakable, canReview } from "../../engine/season.js";
import { arrange } from "../../engine/mixer.js";
import { FORMATS } from "../../engine/render.js";
import { fontsReady } from "../../engine/season-render.js";
import { planAd, adLength, drawAd, endCard } from "../../engine/ad.js";
import { figureProblems } from "../../engine/checks.js";
import { synthesize, playSoundtrack, audioContext, loadInstruments } from "../../engine/audio.js";
import { recordVideo } from "../../engine/export.js";
import { localModelAvailable, rewriteHeadline } from "../../engine/ai.js";
import { generateBackdrop } from "../../engine/backdrop.js";
import { cutoutProduct } from "../../engine/cutout.js";
import { drawPoster, POSTER_SIZE } from "../../engine/poster.js";
import { zip } from "../../engine/zip.js";
import { saveVideo } from "../../engine/library.js";
import { exportsLeft, recordExport, limitMessage } from "../../engine/quota.js";
import { DEFAULTS, loadDraft, saveDraft, download } from "./samples.js";

// A muted looping <video> can be drawn on the canvas like an image.
async function loadVideo(file) {
  const video = Object.assign(document.createElement("video"), { muted: true, loop: true, playsInline: true, src: URL.createObjectURL(file) });
  await new Promise((resolve, reject) => { video.onloadeddata = resolve; video.onerror = reject; });
  Object.assign(video, { width: video.videoWidth, height: video.videoHeight });
  await video.play();
  return video;
}

const tryStory = (text) => {
  try { return { story: buildStory(text) }; } catch (error) { return { error: error.message }; }
};

export function useStudio() {
  const [draft, setDraft] = useState(loadDraft);
  const [{ story, error }, setBuilt] = useState(() => tryStory(loadDraft().data));
  const [script, setScript] = useState(() => ({ hook: story?.title ?? "", insight: story?.takeaway ?? "" }));
  const [logo, setLogo] = useState(null);
  const [backdrop, setBackdrop] = useState(null);
  const [product, setProduct] = useState(null);
  const [voices, setVoices] = useState(null);
  const [status, setStatus] = useState({ text: error ?? "", error: Boolean(error) });
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(null);
  const [playing, setPlaying] = useState(true);
  const [result, setResult] = useState(null);
  const [time, setTime] = useState(0);
  const [canRewrite, setCanRewrite] = useState(false);
  // read after mount: the static page is rendered without a browser
  const [freeLeft, setFreeLeft] = useState(null);
  useEffect(() => { try { setFreeLeft(exportsLeft(localStorage)); } catch {} }, []);
  const canvas = useRef(null);
  const clock = useRef({ began: performance.now(), at: 0, playing: true });
  const sound = useRef(null);
  const stopper = useRef(null);

  // the owner's choice of facts belongs to one file; a new file starts from the strongest facts again
  const factsKey = story?.season ? `${story.season.rows}:${story.season.total}` : null;
  const facts = draft.facts?.key === factsKey ? draft.facts.list : undefined;
  const setFacts = (list) => set({ facts: { key: factsKey, list } });
  const brand = { style: draft.style, name: draft.brand.trim(), cta: draft.cta, hook: script.hook, insight: script.insight, lines: script.lines, facts, lang: draft.lang ?? "en", review: Boolean(draft.review && story?.season && canReview(story.season)), color: draft.color, logo, backdrop, product, captions: draft.captions };
  // there is no Hindi voice yet, so a Hindi video has captions and music only
  const voiceOn = draft.lang === "hi" ? "" : draft.voice;
  const key = (scenes) => JSON.stringify([voiceOn, draft.pace, scenes.map((s) => s.voice)]);
  // Narrated scenes stretch to fit their voice clip.
  const fitVoice = (scenes, clips) => {
    if (clips && voiceOn && clips.key === key(scenes)) scenes.forEach((s, i) => { s.spokenFor = clips.list[i].duration; s.seconds = Math.max(s.seconds, s.spokenFor + 0.6); });
    scenes.forEach((s) => { s.seconds += draft.longer?.[s.type] ?? 0; });
    return scenes;
  };
  const scenes = useMemo(() => (story ? fitVoice(planAd(story, brand), voices) : []), [story, draft, script, voices, logo, backdrop, product]);
  const total = adLength(scenes);
  // What the engine would say with no edits, to tell its own words from the user's (checks.js, figureProblems).
  const generated = useMemo(() => (story ? planAd(story, { ...brand, lines: {}, hook: "", insight: "", cta: "" }) : []), [story, draft.lang, draft.review, facts]);
  // Every download (video, image, cards) waits until no figure is missing from the data.
  const problems = useMemo(() => figureProblems(story, scenes, { cta: draft.cta, generated }), [story, scenes, draft.cta, generated]);
  const blocked = () => { if (!problems.length) return false; say(`Fix the figure that is not in your file first: ${problems[0]}.`, true); return true; };
  // the picture pulses on the same beats the music is built on
  const kicks = useMemo(() => (story?.season && draft.music && scenes.length ? arrange(scenes, { values: story.season.months, before: story.season.before }, draft.sound).kicks : null), [scenes]);
  if (kicks) brand.kicks = kicks;
  const size = FORMATS[draft.format] ?? FORMATS["9:16"];

  const say = (text, isError = false) => setStatus({ text, error: isError });
  const quiet = () => { sound.current?.stop(); sound.current = null; };
  const set = (patch) => setDraft((d) => ({ ...d, ...patch }));
  const pause = () => { quiet(); clock.current.playing = false; setPlaying(false); };
  const resume = (from = clock.current.at) => {
    clock.current = { began: performance.now() - from * 1000, at: from, playing: true };
    setPlaying(true);
  };
  const seek = (t) => { pause(); clock.current.at = t; };

  useEffect(() => saveDraft(draft), [draft]);
  // the logo is kept on this device, so the brand is set up once
  useEffect(() => {
    const saved = localStorage.getItem("dataviz-logo");
    if (saved) fetch(saved).then((r) => r.blob()).then(createImageBitmap).then(setLogo).catch(() => {});
  }, []);
  useEffect(() => { localModelAvailable().then(setCanRewrite); }, []);
  // the preview starts once the font question is settled, so it never switches font while playing
  const [fontSettled, setFontSettled] = useState(false);
  useEffect(() => {
    fontsReady().then(() => {
      // the clock ran while the preview waited; start it again so the story opens at its first frame
      if (clock.current.playing) clock.current.began = performance.now() - clock.current.at * 1000;
      setFontSettled(true);
    });
  }, []);
  useEffect(() => {
    if (!story || !fontSettled || busy && progress !== null) return;
    const ctx = canvas.current.getContext("2d");
    let id, shown = 0;
    const loop = (now) => {
      const c = clock.current;
      if (c.playing) c.at = Math.max(0, (now - c.began) / 1000) % (total + 1); // a frame can be stamped just before play was pressed
      const t = Math.min(c.at, total);
      drawAd(ctx, story, scenes, draft.theme, brand, t);
      if (now - shown > 100) { shown = now; setTime(t); }
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [story, scenes, draft, busy, progress, fontSettled]);

  function build(text = draft.data) {
    pause();
    const next = tryStory(text);
    set({ data: text });
    if (next.error) { say(next.error, true); return false; }
    // the sales-year story is designed around amber on navy
    if (next.story.season && draft.color === DEFAULTS.color) set({ color: "#ffa826" });
    setBuilt(next);
    setScript({ hook: next.story.title, insight: next.story.takeaway });
    say(next.story.season ? "" : `${next.story.items.length} values · ${next.story.chart} chart`);
    resume(0);
    return true;
  }

  function reopen(entry) {
    const next = tryStory(entry.draft.data);
    if (next.error) { say(next.error, true); return false; }
    pause();
    set(entry.draft);
    setBuilt(next);
    setScript(entry.script);
    setResult(null);
    say("");
    resume(0);
    return true;
  }

  // the numbers the mixer turns into music
  const series = () => (story.season ? { values: story.season.months, before: story.season.before, effects: true } : { effects: false, values: story.items.map((d) => d.value) });

  // A browser keeps audio off until a real click, which would cut the recording short.
  async function startAudio() {
    const ac = audioContext();
    await Promise.race([ac.resume(), new Promise((r) => setTimeout(r, 1500))]);
    if (ac.state !== "running") throw new Error("Your browser blocked audio. Click the button again.");
    if (draft.music) await loadInstruments();
  }

  async function narrated() {
    const planned = planAd(story, brand);
    if (!voiceOn) return { list: null, planned };
    let clips = voices;
    if (!clips || clips.key !== key(planned)) {
      clips = { key: key(planned), list: await synthesize(planned.map((s) => speakable(s.voice)), voiceOn, say, draft.pace) };
      setVoices(clips);
    }
    return { list: clips.list, planned: fitVoice(planned, clips) };
  }

  async function run(task) {
    pause();
    setBusy(true);
    try { await task(); } catch (e) { say(e.message, true); quiet(); } finally { setProgress(null); setBusy(false); }
  }

  const play = () => run(async () => {
    await startAudio();
    const { list, planned } = await narrated();
    sound.current = playSoundtrack(planned, list, { music: draft.music, data: series(), sound: draft.sound });
    say("Playing.");
    resume(0);
  });

  const exportVideo = () => run(async () => {
    if (blocked()) return;
    let store = null;
    try { store = localStorage; } catch {}
    if (store && exportsLeft(store) === 0) { setFreeLeft(0); say(limitMessage(), true); return; }
    // made first, so Cancel works while the font is still arriving
    stopper.current = new AbortController();
    const { signal } = stopper.current;
    if (voiceOn || draft.music) await startAudio();
    // the sales-year videos are drawn in Archivo: wait for it before the soundtrack is scheduled, so sound and
    // picture start together; if it cannot load, say so and record in the device's font
    if (!(await fontsReady())) say("The video font could not load, so this video uses your device's font.");
    if (signal.aborted) { say("Export cancelled."); resume(0); return; }
    const narration = await narrated();
    const { list } = narration;
    // free exports end on the "Made with DataViz AI" card; set paid for a done-for-you video (issue 133)
    const planned = endCard(story, narration.planned, { paid: false });
    const seconds = adLength(planned);
    say(`Recording ${Math.round(seconds)} seconds. Keep this tab open and visible.`);
    let track;
    if (list || draft.music) {
      sound.current = playSoundtrack(planned, list, { music: draft.music, data: series(), sound: draft.sound });
      track = sound.current.track;
    }
    setProgress(0);
    if (backdrop?.play) backdrop.currentTime = 0;
    const ctx = canvas.current.getContext("2d");
    let shown = 0;
    const frame = (t) => {
      drawAd(ctx, story, planned, draft.theme, brand, t);
      if (t - shown > 0.25) { shown = t; setProgress(t / seconds); }
    };
    const { blob, extension } = await recordVideo(canvas.current, seconds, frame, { audioTrack: track, signal });
    quiet();
    if (signal.aborted) { say("Export cancelled."); resume(0); return; }
    download(blob, `dataviz-ad.${extension}`);
    if (store) setFreeLeft(recordExport(store));
    setResult({ blob, extension, seconds });
    // a full disk or private window must not lose the video that was just made
    const kept = await saveVideo({ title: story.season ? `${story.season.year} sales` : story.title, blob, extension, seconds, draft, script }).then(() => true, () => false);
    say(`Saved dataviz-ad.${extension}${kept ? "" : ". It could not be added to My videos."}`);
    resume(0);
  });

  // the buttons stay off until the font is settled, so the download starts straight from the click that asked for it
  function poster() {
    if (blocked() || !fontSettled) return;
    const sheet = document.createElement("canvas");
    [sheet.width, sheet.height] = POSTER_SIZE;
    drawPoster(sheet.getContext("2d"), story, draft.theme, brand);
    sheet.toBlob((blob) => download(blob, "dataviz-infographic.png"));
  }

  // Up to five 4:5 cards for an Instagram carousel or a WhatsApp status: the main fact, the chosen facts and the end
  // card, each at the last frame of its scene, so every figure is the finished one.
  async function cards() {
    // drawn only once the font is settled, so saving or sharing starts straight from the click
    if (!story?.season || blocked() || !fontSettled) return [];
    const planned = planAd(story, brand), picks = planned.slice(1).slice(0, 5), cardBrand = { ...brand, captions: false };
    const files = [];
    for (const [i, scene] of picks.entries()) {
      const start = adLength(planned.slice(0, planned.indexOf(scene)));
      const sheet = document.createElement("canvas");
      [sheet.width, sheet.height] = POSTER_SIZE;
      drawAd(sheet.getContext("2d"), story, planned, draft.theme, cardBrand, start + scene.seconds - 0.05);
      const blob = await new Promise((done) => sheet.toBlob(done, "image/png"));
      files.push(new File([blob], `dataviz-card-${i + 1}.png`, { type: "image/png" }));
    }
    return files;
  }
  async function saveCards() {
    const files = await cards();
    if (!files.length) return;
    const bytes = await Promise.all(files.map(async (f) => ({ name: f.name, bytes: new Uint8Array(await f.arrayBuffer()) })));
    download(new Blob([zip(bytes)], { type: "application/zip" }), "dataviz-cards.zip");
    say(`Saved ${files.length} cards in dataviz-cards.zip.`);
  }
  async function shareCards() {
    const files = await cards();
    if (files.length && navigator.canShare?.({ files })) await navigator.share({ files }).catch(() => {});
    else await saveCards();
  }

  const rewrite = async () => {
    say("Asking the on-device model…");
    try {
      const hook = await rewriteHeadline(story);
      setScript((s) => ({ ...s, hook }));
      say("Headline updated.");
    } catch (e) { say(e.message, true); }
  };

  return {
    fontSettled,
    cancelExport: () => stopper.current?.abort(),
    review: brand.review, problems, freeLeft, result, clearResult: () => setResult(null), draft, set, facts, setFacts, script, setScript, story, scenes, total, size, canvas, status, busy, progress, playing, time, canRewrite,
    logo, backdrop, clearBackdrop: () => setBackdrop(null),
    product, clearProduct: () => setProduct(null),
    setProductFile: async (file) => {
      if (!file) return;
      try {
        setProduct(await cutoutProduct(file));
        say("Product added to the opening and closing scenes.");
        pause();
        seek(1.8);
      } catch (e) { say(e.message, true); }
    },
    setBackdropFile: async (file) => {
      if (!file) return;
      try { setBackdrop(await (file.type.startsWith("video/") ? loadVideo(file) : createImageBitmap(file))); }
      catch { say("That file is not a picture or clip the browser can read.", true); }
    },
    generate: (description) => run(async () => {
      say("Generating a backdrop on Hugging Face. This can take a minute…");
      setBackdrop(await generateBackdrop(description, draft.format));
      say("Backdrop added.");
      resume(0);
    }),
    build, reopen, pause, resume, seek, play, exportVideo, poster, saveCards, shareCards, rewrite,
    toggle: () => (playing ? pause() : resume(clock.current.at >= total ? 0 : clock.current.at)),
    setLogoFile: async (file) => {
      if (!file) { setLogo(null); try { localStorage.removeItem("dataviz-logo"); } catch {} return; }
      try {
        const image = await createImageBitmap(file);
        setLogo(image);
        const k = Math.min(1, 400 / Math.max(image.width, image.height));
        const small = Object.assign(document.createElement("canvas"), { width: Math.round(image.width * k), height: Math.round(image.height * k) });
        small.getContext("2d").drawImage(image, 0, 0, small.width, small.height);
        localStorage.setItem("dataviz-logo", small.toDataURL("image/png"));
      } catch { say("That logo could not be read or saved.", true); }
    },
    openFile: async (file) => {
      if (!file) return false;
      if (file.size > 1e7) { say("Please use a CSV under 10 MB.", true); return false; }
      return build(await file.text());
    },
  };
}
