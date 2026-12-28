import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [react()],
  worker: { format: "es" },
  build: {
    rollupOptions: {
      input: Object.fromEntries(["index", "pricing", "studio"].map((p) => [p, resolve(import.meta.dirname, `${p}.html`)])),
    },
  },
});
