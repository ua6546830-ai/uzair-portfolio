// Makes the picture people see when an article's link is shared: public/og/NAME.jpg, 1200 by 630.  Run: node scripts/cards.mjs
import { createRequire } from "node:module";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { articles } from "./writing.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const ROOT = join(dirname(fileURLToPath(import.meta.url)), ".."), OUT = join(ROOT, "public/og");
const data = (f, t) => `data:${t};base64,${readFileSync(join(ROOT, "public", f)).toString("base64")}`;
const pic = (f, css) => `<img src="${data(`img/${f}.webp`, "image/webp")}" style="position:absolute;${css}">`;
const dots = (n, on, cols, size, gap) => `<div style="display:grid;grid-template-columns:repeat(${cols},${size}px);gap:${gap}px">${Array.from({ length: n }, (_, i) => `<i style="width:${size}px;height:${size}px;border-radius:50%;box-sizing:border-box;${i < on ? "background:#2346C9" : "border:3px solid #C24A1E"}"></i>`).join("")}</div>`;
const bars = [[10, 7], [1, .7]].map((p) => `<div style="display:flex;gap:14px;align-items:end;border-bottom:3px solid #141C2B">${p.map((v, i) => `<div style="width:84px;text-align:center"><b>${v}%</b><div style="height:${v * 32}px;margin-top:6px;background:${i ? "#2346C9" : "#9FB0D8"}"></div></div>`).join("")}</div>`).join("");
const LOOK = { // paper, ink, words on the card, drawing
  proof: ["#2346C9", "#fff", "Six problems, what I did, and how you can check it", pic("uzair-cut-960", "width:590px;right:20px;bottom:0")],
  "ai-eye-check-accuracy": ["#EFE9DD", "#141C2B", "My AI eye check misses 24 of every 100 eyes that need help", dots(100, 76, 10, 34, 10)],
  "drug-interactions-235-patients": ["#E3E8F4", "#141C2B", "235 hospital patients. 184 had a possible drug interaction", dots(235, 184, 16, 20, 8)],
  "how-to-build-a-detail-aid": ["#fff", "#141C2B", "Both of these are “30% lower risk”. Show doctors the real rates", `<div style="display:flex;gap:44px;align-items:end;font-size:26px">${bars}</div>`],
  "rules-for-ai-health-tools": ["#101B3B", "#fff", "Seven rules before AI builds anything for health", `<b style="font:500 520px/.8 Newsreader;color:#7EA2FF">7</b>`],
  "restart-a-student-society": ["#101B3B", "#fff", "How an inactive society got to 60+ volunteers", pic("medal-disc", "width:430px;right:70px;top:95px")],
};
mkdirSync(OUT, { recursive: true });
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
for (const a of articles(join(ROOT, "content/writing"))) {
  const [bg, ink, words, art] = LOOK[a.slug] || ["#EFE9DD", "#141C2B", a.title, ""];
  await p.setContent(`<style>@font-face{font-family:Newsreader;src:url(${data("fonts/newsreader-display.woff2", "font/woff2")})}@font-face{font-family:Source;src:url(${data("fonts/source-sans-3-latin-400-normal.woff2", "font/woff2")})}
    *{margin:0}body{width:1200px;height:630px;overflow:hidden;position:relative;background:${bg};color:${ink};font:400 28px Source}h1{position:absolute;left:64px;top:64px;width:${art ? 580 : 1050}px;font:500 66px/1.06 Newsreader;letter-spacing:-.012em;text-wrap:balance}p{position:absolute;left:64px;bottom:56px}main{position:absolute;right:72px;top:0;bottom:0;display:grid;align-items:center}</style>
    <h1>${words}</h1><p>Uzair Ahmad, Pharm.D</p>${art.startsWith("<img") ? art : `<main>${art}</main>`}`);
  await p.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
  await p.screenshot({ path: join(OUT, `${a.slug}.jpg`), type: "jpeg", quality: 86 });
}
await b.close();
console.log("wrote public/og/");
