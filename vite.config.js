import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { middleware } from "./server/local.js";
export default defineConfig({
  plugins: [
    react(),
    {
      name: "lemase-local",
      configureServer: middleware,
      configurePreviewServer: middleware,
    },
  ],
  base: "./",
});
