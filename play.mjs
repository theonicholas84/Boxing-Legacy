// Offline launcher using only Node built-ins. Serve the packaged dist directory.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
const types = {
  ".js": "text/javascript",
  ".css": "text/css",
  ".html": "text/html",
  ".webmanifest": "application/manifest+json",
  ".wav": "audio/wav",
  ".woff2": "font/woff2",
  ".png": "image/png",
};
createServer(async (req, res) => {
  const file = req.url.split("?")[0].slice(1) || "index.html";
  if (!/^(assets\/)?[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+$/.test(file)) {
    res.writeHead(404).end();
    return;
  }
  try {
    const data = await readFile(new URL("./dist/" + file, import.meta.url));
    res.writeHead(200, {
      "Content-Type": types[extname(file)] || "application/octet-stream",
      "Cache-Control": "no-cache",
    });
    res.end(data);
  } catch {
    res.writeHead(404).end();
  }
}).listen(4182, "127.0.0.1", () =>
  console.log(
    "BOXING LEGACY V0.5 — Living Boxing World • http://127.0.0.1:4182  • Ctrl+C untuk keluar",
  ),
);
