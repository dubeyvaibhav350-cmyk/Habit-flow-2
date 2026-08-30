import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "/", // app is served from the domain root on Vercel — do not change unless deploying under a sub-path
  build: {
    outDir: "dist",
    sourcemap: false,
  },
});
