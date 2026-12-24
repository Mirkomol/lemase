import { createServer } from "node:http";
import { createReadStream, statSync } from "node:fs";
import { resolve, extname } from "node:path";
import { middleware } from "./local.js";

const root = resolve("dist");
const mime = {
  ".js": "text/javascript",
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".glb": "model/gltf-binary",
  ".woff2": "font/woff2",
  ".stl": "model/stl",
  ".zip": "application/zip",
};
const server = createServer();
let api;
middleware({
  httpServer: server,
  middlewares: {
    use(fn) {
      api = fn;
    },
  },
});
server.on("request", (req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "same-origin");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; font-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; connect-src 'self' blob: data:; worker-src 'self' blob:; script-src 'self' 'wasm-unsafe-eval'",
  );
  res.setHeader(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()",
  );
  if (req.url === "/healthz") return res.end("ok");
  api(req, res, () => {
    try {
      const path = new URL(req.url, "http://localhost").pathname;
      const file = resolve(root, "." + (path === "/" ? "/index.html" : path));
      if (
        !["GET", "HEAD"].includes(req.method) ||
        !file.startsWith(root + "/") ||
        !statSync(file).isFile()
      )
        throw Error();
      res.setHeader(
        "Content-Type",
        mime[extname(file)] || "application/octet-stream",
      );
      res.setHeader(
        "Cache-Control",
        path.startsWith("/assets/")
          ? "public, max-age=31536000, immutable"
          : "no-cache",
      );
      createReadStream(file)
        .on("error", () => res.destroy())
        .pipe(res);
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
});
server.listen(8080, "0.0.0.0");
for (const signal of ["SIGTERM", "SIGINT"])
  process.on(signal, () => server.close());
