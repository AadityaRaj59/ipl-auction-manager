import { defineConfig } from "vite";
// Relative base so the built game works from any folder (GitHub Pages, a file server, an artifact).
export default defineConfig({ base: "./", build: { outDir: "dist", assetsInlineLimit: 0 } });
