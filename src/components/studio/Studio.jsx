import Nav from "../Nav.jsx";
import DataPanel from "./DataPanel.jsx";
import Preview from "./Preview.jsx";
import Inspector from "./Inspector.jsx";
import Variants from "./Variants.jsx";
import { useStudio } from "./useStudio.js";

export default function Studio() {
  const s = useStudio();
  return (
    <>
      <Nav />
      <main className="app">
        <DataPanel s={s} />
        <div className="center">
          <Preview s={s} />
          {s.story && <Variants s={s} />}
        </div>
        <Inspector s={s} />
      </main>
    </>
  );
}
