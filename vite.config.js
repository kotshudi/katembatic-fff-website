import { defineConfig } from "vite";
export default defineConfig({
  server: { allowedHosts: ["terminal.local"] },
  build: {
    outDir: "assets/app",
    emptyOutDir: true,
    lib: {
      entry: { public: "src/public.js", admin: "src/admin.js" },
      formats: ["es"],
    },
    rolldownOptions: {
      output: {
        entryFileNames: "[name].js",
        chunkFileNames: "shared-[hash].js",
      },
    },
  },
});
