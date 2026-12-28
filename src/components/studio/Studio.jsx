import Nav from "../Nav.jsx";
import DataPanel from "./DataPanel.jsx";
import Preview from "./Preview.jsx";
import Inspector from "./Inspector.jsx";
import { useStudio } from "./useStudio.js";

export default function Studio() {
  const s = useStudio();
  return (
    <>
      <Nav />
      <main className="app">
        <DataPanel s={s} />
        <Preview s={s} />
        <Inspector s={s} />
      </main>
    </>
  );
}
