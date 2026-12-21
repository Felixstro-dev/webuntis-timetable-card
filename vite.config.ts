import { defineConfig } from "vite";

export default defineConfig({
  build: {
    target: "es2022",
    sourcemap: false,
    minify: true,
    lib: {
      entry: "src/index.ts",
      formats: ["es"],
      fileName: () => "webuntis-timetable-card.js",
    },
    rollupOptions: {
      output: {
        codeSplitting: false,
      },
    },
    outDir: "dist",
    emptyOutDir: true,
  },
});
