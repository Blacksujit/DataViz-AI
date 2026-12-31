import { Composition } from "remotion";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/jetbrains-mono";
import Launch, { LENGTH, FPS } from "./Launch.jsx";

export default function Root() {
  return (
    <>
      <Composition id="Launch" component={Launch} durationInFrames={LENGTH} fps={FPS} width={1920} height={1080} />
      <Composition id="LaunchVertical" component={Launch} durationInFrames={LENGTH} fps={FPS} width={1080} height={1920} />
    </>
  );
}
