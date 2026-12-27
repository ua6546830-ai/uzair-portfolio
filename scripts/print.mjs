// Makes the files that are pictures of the site: the PDF CV, the card shown when the link is shared, and the still
// pictures of the light (what people see before light.js starts, or if it never does).     npm run print
// The PDF is drawn from content/cv.json and the card from content/site.json, so they always say what the site says.
// Needs Playwright with Chromium (npm i -D playwright && npx playwright install chromium). The site itself needs nothing.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const build = (env = {}) => execFileSync(process.execPath, [join(ROOT, "scripts/build.mjs")], { stdio: "inherit", env: { ...process.env, ...env } });
let chromium;
try { ({ chromium } = createRequire(import.meta.url)("playwright")); } catch { console.error("Playwright not found: npm i -D playwright && npx playwright install chromium"); process.exit(1); }

const { person, hero } = JSON.parse(readFileSync(join(ROOT, "content/site.json"), "utf8"));
const css = readFileSync(join(ROOT, "src/tokens.css"), "utf8") + readFileSync(join(ROOT, "src/site.css"), "utf8").match(/h1 em \{[^}]+\}/)[0];
const card = (light) => `<!doctype html><html lang="en"><meta charset="utf-8"><style>${css}
body { width: 1200px; height: 630px; display: grid; grid-template-columns: 1fr 474px; overflow: hidden; }
h1 { align-self: center; padding: 0 30px 0 60px; font-size: 67px; line-height: 1.05; letter-spacing: -.028em; text-wrap: balance; }
section { position: relative; overflow: hidden; background: url(${light}) 50% / 100% 100%; } section > img { position: absolute; left: 50%; bottom: 0; height: 590px; translate: -50%; max-width: none; }
.glass { --clear: linear-gradient(165deg, rgba(255, 255, 255, .5), rgba(255, 255, 255, .1)), rgba(238, 243, 255, .8); position: absolute; left: 680px; bottom: 40px; padding: 22px 32px 24px; font-size: 29px; line-height: 1.3; }
.glass b { display: block; }
</style><h1>${hero.headline.replace(" a ", " a&nbsp;")}</h1><section><img src="/img/uzair-cut-960.webp" alt=""></section><p class="glass"><b>${hero.open}</b>${person.city}</p></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
// serve dist/ straight from disk: no server, no network
await page.route("**/*", (r) => {
  const p = new URL(r.request().url()).pathname;
  if (p === "/blank") return r.fulfill({ contentType: "text/html", body: "<!doctype html>" });
  if (p === "/light.js") return r.fulfill({ path: join(ROOT, "src/light.js") });
  if (p === "/card") return r.fulfill({ contentType: "text/html", body: card(large) });
  const file = join(ROOT, "dist", extname(p) ? p : join(p, "index.html"));
  return existsSync(file) ? r.fulfill({ path: file }) : r.abort();
});
// the light first, because the build puts these stills inside the page
await page.goto("http://site.local/blank");
const [stills, large] = await page.evaluate(async () => {
  const { LOOKS, light } = await import("/light.js"), wide = { cobalt: [128, 56], night: [128, 64], navy: [128, 72], amber: [96, 96], day: [84, 112] };
  const draw = (name, [w, h], ...type) => {
    const c = Object.assign(document.createElement("canvas"), { width: w, height: h });
    light(c, name, true)(0);
    return c.toDataURL(...type);
  };
  return [Object.keys(LOOKS).map((name) => [name, draw(name, wide[name], "image/webp", 0.97).split(",")[1]]), draw("day", [474, 630])];
});
for (const [name, bytes] of stills) writeFileSync(join(ROOT, `public/img/light-${name}.webp`), Buffer.from(bytes, "base64"));
build({ PAPER: "1" });
const ready = () => page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]).then(() => [...document.fonts].filter((f) => f.status === "error").length));
for (const [path, save] of [
  ["/card", () => page.screenshot({ path: join(ROOT, "public/og.jpg"), type: "jpeg", quality: 88 })],
  ["/paper.html", () => page.pdf({ path: join(ROOT, "public/uzair-ahmad-resume.pdf"), preferCSSPageSize: true, printBackground: true, tagged: true, outline: true })],
]) {
  await page.goto(`http://site.local${path}`);
  if (await ready()) throw new Error(`a font did not load on ${path}`);
  await save();
}
await browser.close();
build();
console.log("wrote public/og.jpg and public/uzair-ahmad-resume.pdf");
