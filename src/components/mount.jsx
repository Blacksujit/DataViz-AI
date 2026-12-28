import { createRoot } from "react-dom/client";
import "../styles.css";

export const mount = (page) => createRoot(document.getElementById("root")).render(page);
