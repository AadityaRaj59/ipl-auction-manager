import { defineConfig } from "vite";
// Relative base so the built game works from any folder (GitHub Pages, a file server, an artifact).
// Two pages: the cover (index.html) and the auction room (play.html).
export default defineConfig({
  base: "./",
  build: { outDir: "dist", assetsInlineLimit: 0, rollupOptions: { input: { main: "index.html", play: "play.html" } } },
});
