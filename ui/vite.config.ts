import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

// A NODE_ENV of the shell must not make a development build: that one carries the paths of this machine.
process.env.NODE_ENV = "production";

export default defineConfig({
  root: resolve(import.meta.dirname, "src"),
  base: "./",
  plugins: [react()],
  resolve: {
    // One copy of the OSDK client for the app and the generated SDK in ../osdk/sdk.
    dedupe: ["react", "react-dom", "@osdk/client", "@osdk/api", "@osdk/react"],
    alias: {
      "@hataraku/osdk": resolve(import.meta.dirname, "../osdk/sdk/index.ts"),
      "@awai/ui/react": resolve(import.meta.dirname, "./vendor/awai-ui/react/index.js"),
    },
  },
  build: {
    outDir: resolve(import.meta.dirname, "dist"),
    emptyOutDir: true,
    sourcemap: false,
    assetsInlineLimit: 0,
    cssCodeSplit: false,
    chunkSizeWarningLimit: 2000,
    rolldownOptions: {
      input: resolve(import.meta.dirname, "src/index.html"),
      output: { codeSplitting: false, entryFileNames: "app.js", assetFileNames: (a) => ((a.names?.[0] ?? "").endsWith(".css") ? "style.css" : "assets/[name]-[hash][extname]") },
    },
  },
});
