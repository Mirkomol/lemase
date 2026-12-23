import { build } from "vite";
import { cp, mkdir } from "node:fs/promises";
await build({ build: { outDir: "dist/client" } });
await build({
  configFile: false,
  publicDir: false,
  build: {
    ssr: "server/worker.js",
    outDir: "dist/server",
    rolldownOptions: { output: { entryFileNames: "index.js" } },
  },
});
await mkdir("dist/.openai", { recursive: true });
await cp(".openai/hosting.json", "dist/.openai/hosting.json");
await cp("drizzle", "dist/drizzle", { recursive: true });
