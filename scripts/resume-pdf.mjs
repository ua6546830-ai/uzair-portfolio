// Prints dist/resume/ to public/uzair-ahmad-resume.pdf (real, selectable text, so ATS parsers read it).
// Run after a build:  node scripts/build.mjs && node scripts/resume-pdf.mjs && node scripts/build.mjs
// Needs Playwright with Chromium (npx playwright install chromium). The site itself stays dependency-free.
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".woff2": "font/woff2", ".webp": "image/webp", ".svg": "image/svg+xml" };
let chromium;
try { ({ chromium } = createRequire(import.meta.url)("playwright")); } catch { console.error("Playwright not found: npm i -D playwright && npx playwright install chromium"); process.exit(1); }

const server = createServer((req, res) => {
  let f = join(DIST, decodeURIComponent(req.url.split("?")[0]));
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, "index.html");
  if (!existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream" }); res.end(readFileSync(f));
}).listen(0, "127.0.0.1", async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto(`http://127.0.0.1:${server.address().port}/resume/`, { waitUntil: "networkidle" });
  await p.pdf({ path: join(ROOT, "public", "uzair-ahmad-resume.pdf"), format: "A4", printBackground: false, preferCSSPageSize: true });
  await b.close(); server.close();
  console.log("wrote public/uzair-ahmad-resume.pdf");
});
