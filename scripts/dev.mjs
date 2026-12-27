// Local preview with rebuild on save:  npm run dev  ->  http://localhost:4173
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { watch } from "node:fs";
import { execFileSync } from "node:child_process";
import { extname, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");
const build = () => { try { execFileSync(process.execPath, [join(ROOT, "scripts/build.mjs")], { stdio: "inherit" }); } catch {} };
build();
let t;
for (const d of ["content", "src", "public"]) watch(join(ROOT, d), { recursive: true }, () => { clearTimeout(t); t = setTimeout(build, 120); });

const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".wav": "audio/wav", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8", ".webmanifest": "application/manifest+json" };
const port = Number(process.env.PORT) || 4173;
createServer(async (req, res) => {
  if (req.url.split("?")[0] === "/api/message") {
    const api = await import("../api/message.js"), parts = []; for await (const c of req) parts.push(c);
    const r = await (api[req.method] || (() => new Response(null, { status: 405 })))(new Request(`http://${req.headers.host}${req.url}`, { method: req.method, headers: req.headers, ...(req.method === "POST" && { body: Buffer.concat(parts) }) }));
    res.writeHead(r.status, { "content-type": "application/json" }).end(await r.text()); return;
  }
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p === "/resume" || p === "/cv") { res.writeHead(308, { location: `/${new URL(req.url, "http://x").search}` }).end(); return; } // as in vercel.json
  if (p.endsWith("/")) p += "index.html";
  let file = join(DIST, p);
  if (!file.startsWith(DIST)) { res.writeHead(403).end(); return; }
  if (!extname(file)) try { await stat(`${file}.html`); file += ".html"; } catch {}
  try { if ((await stat(file)).isDirectory()) file = join(file, "index.html"); res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" }).end(await readFile(file)); }
  catch { res.writeHead(404, { "content-type": TYPES[".html"] }).end(await readFile(join(DIST, "404.html"))); }
}).listen(port, () => console.log(`preview: http://localhost:${port}`));
