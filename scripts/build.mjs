// Builds the static site: content/site.json + src/ + public/  ->  dist/
// node scripts/build.mjs        (no dependencies; Node 18+)
import { articles, markdown } from "./writing.mjs";
import { knowledge } from "./knowledge.mjs";
import { web, paper as cvPaper } from "./cv.mjs";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DRAWING, icon, ring, eyesGrid, gauge } from "./drawings.mjs";
import { retina, plate } from "./specimens.mjs";
import { toRig } from "./rig.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "dist");
const read = (...p) => readFileSync(join(ROOT, ...p), "utf8");
const C = JSON.parse(read("content/site.json")), CASES = JSON.parse(read("content/cases.json"));
const { site, person } = C;

// The public address: SITE_URL if set, else Vercel's own production domain, else site.url.
// Share previews, the canonical link and the sitemap all use it.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const URL_ = (process.env.SITE_URL || (vercel ? `https://${vercel}` : site.url)).replace(/\/$/, "");
const PDF = "/uzair-ahmad-resume.pdf";
const HAS_PDF = existsSync(join(ROOT, "public", PDF));

// ---------- counts: worked out here from the projects themselves, so no two places can disagree
const builds = [...C.featured, ...C.more.items];
const WORDS = "zero one two three four five six seven eight nine ten eleven twelve".split(" ");
const COUNT = { builds: builds.length, health: builds.filter((b) => b.health).length, more: C.more.items.length };
const fill = (s) => String(s ?? "").replace(/\{(\w+)\}/g, (all, k) => {
  const n = COUNT[k.toLowerCase()];
  if (n === undefined) return all;
  const word = WORDS[n] || String(n);
  return /^[A-Z]/.test(k) ? word[0].toUpperCase() + word.slice(1) : n;
});
for (const b of builds) if (!C.stages[b.stage]) throw new Error(`${b.name}: "${b.stage}" is not one of ${Object.keys(C.stages).join(", ")}`);

// ---------- text helpers
const smart = (s) => s.replace(/(^|[\s(])"/g, "$1“").replace(/"/g, "”").replace(/'/g, "’");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const h = (s) => esc(smart(fill(s)));
const rich = (s) => h(s)
  .replace(/&lt;(\/?)em&gt;/g, "<$1em>")
  .replace(/\[([^\]]+)\]\((https:[^)\s]+)\)/g, (_, t, u) => `<a href="${u}" target="_blank" rel="noopener">${t}${NEW_TAB}</a>`);
const plain = (s) => fill(s).replace(/<[^>]+>/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
const NEW_TAB = '<span class="sr"> (opens in a new tab)</span>';
// "whatsapp" and "email" become real links. With a topic ("about a role"), the message starts with it, so you know at once what it is about
const href = (u, topic = "") => u === "whatsapp" ? person.whatsapp + (topic && `?text=${encodeURIComponent(smart(`${C.contact.hello} ${topic}. `))}`)
  : u === "email" ? `mailto:${person.email}` + (topic && `?subject=${encodeURIComponent(topic[0].toUpperCase() + topic.slice(1))}`) : u;
// arrows and other small icons, drawn at 24 x 24
const I = (d, cls = "i") => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const link = (label, url, cls = "", more = "") => {
  const u = href(url, more.trim()), out = /^https?:/.test(u);
  return `<a${cls ? ` class="${cls}"` : ""} href="${esc(u)}"${out ? ' target="_blank" rel="noopener"' : ""}${u.endsWith(".pdf") ? " download" : ""}>${h(label)}${more ? `<span class="sr">${h(more)}</span>` : ""}${out ? NEW_TAB : ""}</a>`;
};
const list = (items) => `<ul>${items.map((t) => `<li>${rich(t)}</li>`).join("")}</ul>`;
// "a" and "I" never end a line of a heading
const tie = (html) => html.replace(/(^|[\s>])(a|I) (?=[\w<])/g, "$1$2&nbsp;");
// short words with a hyphen stay on one line: "full-time" never breaks after "full-"
const whole = (html) => html.replace(/>[^<>]*\w-\w[^<>]*</g, (text) => text.replace(/[\w’]+(?:-[\w’]+)+/g, (w) => (w.length > 15 ? w : `<span class="nb">${w}</span>`)));
// a panel of moving light. The canvas is filled by light.js; the still picture behind it is in the CSS
const lit = (look, body = "") => `<div class="lit ${look}"><canvas data-light="${look}" width="1" height="1" aria-hidden="true"></canvas>${body}</div>`;
// an institute's logo, or its initials when no clean logo file is to hand. The name is always written beside it
const mark = (x, small = "") => `<span class="mark${x.logo ? "" : " letters"}" aria-hidden="true">${x.logo ? img(`logo-${x.logo}${small}`, "") : h(x.letters)}</span>`;
const stage = (s, meaning = false) => `<p class="stage">${ring(s)}<b>${h(s)}</b>${meaning ? `<span>${h(C.stages[s])}</span>` : ""}</p>`;

// ---------- pictures: the size comes from the file, so width and height are always right (no layout jump)
const webp = (name) => {
  const b = readFileSync(join(ROOT, "public/img", `${name}.webp`)), kind = b.toString("latin1", 12, 16);
  if (kind === "VP8X") return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (kind === "VP8L") { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
};
const img = (name, alt, attrs = 'loading="lazy" decoding="async"') => {
  const [w, ht] = webp(name);
  return `<img src="/img/${name}.webp" width="${w}" height="${ht}" alt="${h(alt)}" ${attrs}>`;
};

// ---------- numbered steps. --i says when its piece of the line draws
const flow = (steps, label) => `<ol class="flow" role="list" aria-label="${h(label)}">${steps.map(([t, d], i) => `<li style="--i:${i}"><span class="dot" aria-hidden="true">${i + 1}</span><b>${h(t)}</b>${d ? `<span>${h(d)}</span>` : ""}</li>`).join("")}</ol>`;

// ---------- the mascot. Every section has a place for him: he looks over its top edge with one short line. The still is there from the
// start; guide.js puts the one moving picture in the place you are reading. On very wide screens he stands in the margin instead
const G = C.guide;
const peek = (key) => `<div class="peek" data-peek="${key}"><button type="button" data-ask aria-label="${h(G[key][1])} ${h(C.ask.button)}"><span class="say-so" aria-hidden="true">${h(G[key][1])}</span><span class="him">${img(`pose-${G[key][0]}`, "")}</span></button></div>`;
const sheet = (id, cls, body, key = id) => `
<section class="sheet ${cls}" id="${id}" aria-labelledby="${id}-h" data-guide="${key}">
  ${G[key] && key !== "hero" && key !== "contact" ? peek(key) : ""}<div class="inner">${body}</div>
</section>`;

// ---------- the bars: top, phone menu, and the glass bar at the bottom
const NAV = [["Work", "/portfolio#work"], ["Services", "/portfolio#services"], ["Strengths", "/portfolio#skills"], ["Experience", "/portfolio#experience"], ["Education", "/portfolio#education"], ["Contact", "/portfolio#contact"]];
const MENU = [...NAV.slice(0, 4), ["More builds", "/portfolio#more"], NAV[4], ["Questions", "/portfolio#questions"], NAV[5], ["Writing", "/writing"], ["CV", "/"]];
const SOUND = `${I('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path class="wave" d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/><path class="mute" d="M16 9.5l5 5M21 9.5l-5 5"/>')}`;
// on the CV, Experience and Education point to its own sections
const here = (path, u) => (path === "/" ? u.replace("/portfolio#experience", "#cv-work").replace("/portfolio#education", "#cv-learn") : u);
const header = (path) => `
<header class="top">
  <a class="name" href="/">${h(person.name)}</a>
  <nav class="links" aria-label="Main" data-links><ul role="list">${NAV.map(([t, u]) => `<li><a href="${here(path, u)}">${t}</a></li>`).join("")}</ul></nav>
  <button class="ask-open" type="button" aria-haspopup="dialog" data-ask>${img("ask-head", "", "")}<span>${h(C.ask.button)}</span></button>
  <details class="menu" data-menu><summary>Menu</summary><nav class="glass" aria-label="Menu"><ul role="list">${MENU.map(([t, u]) => `<li><a href="${here(path, u)}">${t}</a></li>`).join("")}</ul></nav></details>
  <i class="read" aria-hidden="true"></i>
</header>`;
const DOCK = [
  ["LinkedIn", person.links[0].url, '<rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><path d="M8 10.5V16.5M8 7.6v.01M11.5 16.5v-6M11.5 13c0-1.6 1-2.6 2.4-2.6s2.3.9 2.3 2.7v3.4"/>'],
  ["GitHub", person.links[1].url, '<path d="M9.5 20.5v-3.2c-3 .7-4-1.2-4.6-2.3M14.5 20.5v-3.6c0-1 .1-1.5-.5-2.1 2.7-.3 5.3-1.3 5.3-5.5a4.4 4.4 0 0 0-1.2-3.1 4 4 0 0 0-.1-3s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6.2 0C6 2.9 5 3.2 5 3.2a4 4 0 0 0-.1 3A4.4 4.4 0 0 0 3.7 9.3c0 4.2 2.6 5.2 5.3 5.5-.5.5-.6 1.1-.5 1.9"/>'],
  ["Instagram", person.links[2].url, '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M16.9 7.1v.01"/>'],
  ["WhatsApp", person.whatsapp, '<path d="M4 20l1.2-4A8.2 8.2 0 1 1 8.3 19z"/><path d="M9 8.6c-.5 1.5.8 3.7 2.5 5s3.6 1.7 4.3.4c.3-.6-.2-1-1-1.4s-1.2-.2-1.7.4c-1.2-.5-2.2-1.4-2.8-2.6.6-.5.8-.9.5-1.7S9.4 7.5 9 8.6z"/>'],
  ["Email", `mailto:${person.email}`, '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7.5l8 6 8-6"/>'],
];
const dock = `
<nav class="dock" aria-label="Find me" data-dock><ul class="glass" role="list">
${DOCK.map(([t, u, d]) => `<li><a href="${esc(u)}"${u.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>${I(d)}<span class="tip">${t}</span>${u.startsWith("http") ? NEW_TAB : ""}</a></li>`).join("")}
<li class="roomy"><a href="/">${I('<path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v4h4M9 12h6M9 15.5h6"/>')}<span class="tip">CV</span></a></li>
<li class="cut"><button type="button" aria-pressed="false" data-sound>${SOUND}<span class="tip">Sound</span></button></li>
<li><button type="button" aria-pressed="true" data-motion="dock">${I('<path d="M3 8h9M3 12h6M3 16h9"/><circle cx="17" cy="12" r="4"/>')}<span class="tip">Motion</span></button></li>
<li><a href="#top" data-top>${I('<path d="M12 19V5.5M6 11l6-6 6 6"/>')}<span class="tip">Back to top</span></a></li>
</ul></nav>`;

const H = C.hero;
const hero = `
<div class="sheet first-sheet" data-guide="hero"><div class="inner">
<section class="hero" aria-labelledby="hero-h">
  <div class="wrap">
    <div class="say">
      <h1 id="hero-h">${tie(rich(H.headline))}</h1>
      <p>${h(H.short)}</p>
      <div class="acts">${link("See my work", "/portfolio#work", "btn go")}${HAS_PDF ? link("Download CV", PDF, "btn") : link("See my CV", "/", "btn")}<a class="txt" href="/portfolio#services">${h(H.problem)}</a></div>
    </div>
    <div class="me">
      ${lit("day", `<picture><source media="(min-width: 43.75em)" srcset="/img/uzair-cut-960.webp" width="960" height="960">${img("uzair-cut-640", `Portrait of ${person.name}`, 'fetchpriority="high"')}</picture>`)}
      <button class="glass hear" type="button" aria-pressed="false" data-sound>${SOUND}<span>Sound</span></button>
      <div class="slide glass">
        <p class="end"><b>${h(H.open)}</b> ${h(H.side)}${person.availableFrom ? ` Available from ${h(person.availableFrom)}.` : ""}</p>
        <ul role="list">${H.slide.map((x) => `<li>${mark(x, "-s").replace('loading="lazy" ', "")}<span><b>${h(x.name)}</b><span>${h(x.org)}</span></span></li>`).join("")}</ul>
      </div>
    </div>
  </div>
</section>
<section class="proof" aria-label="In short"><dl class="wrap">${C.proof.map(([t, d]) => `<div><dt>${h(t)}</dt><dd>${h(d)}</dd></div>`).join("")}</dl></section>
</div></div>`;

// ---------- the clear cross: a glass pharmacy cross slides over a handwritten prescription, and the words under it turn plain
const HAND = JSON.parse(read("content/handwriting.json")), Z = C.scene;
const ink = (k) => `<svg viewBox="0 0 ${HAND[k].w} ${HAND[k].h}" aria-hidden="true"><path d="${HAND[k].d}"/></svg>`;
// the button on the two scenes that hold still while you scroll: it says to keep going, shows how far you are, and moves you one step
const cue = (id) => `<button class="cue" type="button" hidden data-cue="${id}" data-say="${esc(C.cue[id].map((x) => smart(x)).join("|"))}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17"/><circle class="far" cx="20" cy="20" r="17" pathLength="1"/><path d="M13.5 17l6.5 6.5 6.5-6.5"/></svg><b>${h(C.cue[id][0])}</b><span></span></button>`;
const plainWords = `
<section class="sheet navy rx" id="plain" aria-labelledby="plain-h" data-guide="plain">
  ${peek("plain")}<div class="inner"><div class="hold"><div class="wrap">
    <h2 id="plain-h">${h(Z.heading)}</h2>
    <p class="sr">A handwritten prescription says ${h(Z.a[0])} and ${h(Z.b[0])}. Under the glass cross, the same marks read: ${h(Z.a.slice(1).join(" ").toLowerCase())}, ${h(Z.b.slice(1).join(" ").toLowerCase())}.</p>
    <div class="slip" aria-hidden="true"><div class="pen">${ink("a")}${ink("b")}</div>
      <div class="told"></div>${img("glass-cross", "")}<div class="plain"><p>${h(Z.a[1])}<br>${h(Z.a[2])}</p><p>${h(Z.b[1])}<br>${h(Z.b[2])}</p></div></div>
  </div>${cue("plain")}
  </div></div>
</section>`;

// ---------- the two tools. The same picture stands on the card and at the top of its page, and travels between them
const SCENE = {
  nigahban: ["night", `<div class="eye">${retina()}<span class="lens"><svg viewBox="0 0 1000 1000"><use href="#retina"/></svg></span></div>`],
  amrshield: ["amber", plate()],
};
const set = (p, alt = false) => `<div class="set ${p.id}">${lit(...SCENE[p.id])}<div class="screens">${p.shots.map((s) => `<span>${img(s.img, alt ? s.alt : "")}</span>`).join("")}</div></div>`;
const duo = (p) => `
<article class="card" id="${p.id}"><a class="whole" href="/work/${p.slug}" data-morph>${set(p)}
  <div class="slab glass">${stage(p.stage).replace(/<(\/?)p/g, "<$1div")}<h3 id="${p.id}-h">${h(p.name)}</h3><p>${h(p.short)}</p><p class="limit">${h(p.limit)}</p><span class="go-on" id="${p.id}-go">Read the case study</span></div></a>
  ${link("Try the demo", p.url, "txt", ` of ${p.name}`)}
</article>`;
const turn = (name, where) => `<i class="turn ${name} ${where}" aria-hidden="true"></i>`; // a 3D piece that turns as you scroll: 24 pictures in one row (public/img/turn-NAME.webp)
const work = sheet("work", "", `<div class="wrap">${turn("tablet", "far")}<h2 id="work-h">${h(C.work.heading)}</h2><div class="duo">${C.featured.map(duo).join("")}</div></div>`);

const S = C.services;
const services = sheet("services", "tint", `<div class="wrap">${turn("capsule", "far")}
    <div class="intro wide"><h2 id="services-h">${h(S.heading)}</h2><p class="first">${h(S.short)}</p></div>
    <dl class="offer">${S.rows.map(([a, , c]) => `<div><dt>${h(a)}</dt><dd>${h(c)}</dd></div>`).join("")}</dl>
    <h3 class="sr">${h(S.processHeading)}</h3>${flow(S.process.map(([t]) => [t]), S.processHeading)}
    <div class="acts">${link("WhatsApp me", "whatsapp", "btn go", " about a healthcare problem")}${link("Email me", "email", "btn", " about a healthcare problem")}</div>
  </div>`);

// ---------- strengths: twelve keys. Each shows one line of proof. Without JavaScript the proof sits under every name
const GLYPH = {
  flag: '<path d="M6 21V4M6 4.5c4-2 7 2 12 0v8.5c-5 2-8-2-12 0"/>', plan: '<path d="M4 6h9M8 12h9M12 18h8"/><circle cx="16.5" cy="6" r="1.6"/><circle cx="4.6" cy="12" r="1.6"/><circle cx="8.6" cy="18" r="1.6"/>',
  pulse: '<path d="M3 12.5h4l2.4-6.5 4.2 12 2.6-7.5 1.3 2H21"/>', shift: '<path d="M4 8.5h13M13.5 4.5l4 4-4 4M20 15.5H7M10.5 11.5l-4 4 4 4"/>',
  merge: '<path d="M4 5c5 0 5 7 10 7h6M4 19c5 0 5-7 10-7M4 12h9M17 8.5l3.5 3.5-3.5 3.5"/>', rings: '<circle cx="12" cy="8.5" r="4.7"/><circle cx="8.3" cy="15" r="4.7"/><circle cx="15.7" cy="15" r="4.7"/>',
  lens: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M7.5 12.5l2.2-2.6 1.9 1.5 2.2-3"/>', key: '<circle cx="8" cy="8" r="4.5"/><path d="M11.3 11.3L20 20M16.5 16.5l2.3-2.3M14 14l1.8-1.8"/>',
  spark: '<path d="M11 4c.8 4.6 2.4 6.2 7 7-4.600.8-6.2 2.4-7 7-.8-4.6-2.4-6.2-7-7 4.6-.8 6.2-2.4 7-7zM18.5 3.5v4M16.5 5.5h4"/>', talk: '<path d="M4 5.5h12v8.5H9l-3.5 3v-3H4zM19 9.5h1.5V17H19v2.5L16 17h-4.5"/>',
  link: '<path d="M9.5 14.5l5-5M11 6.5l1.7-1.7a4.3 4.3 0 0 1 6.1 6.1L17 12.7M13 17.5l-1.7 1.7a4.3 4.3 0 0 1-6.1-6.1L7 11.3"/>', scale: '<path d="M12 4v16M7.5 20h9M5 7.5l7-1.5 7 1.5M5 7.5L2.5 14h5zM19 7.5L16.5 14h5z"/>',
};
const K = C.skills;
const skills = sheet("skills", "navy keys", `<div class="wrap"><div class="intro row"><h2 id="skills-h">${h(K.heading)}</h2><p class="press">${h(K.lede)}</p></div>
    <div class="board"><ul class="pads" role="list" data-pads>${K.items.map((x) => `<li><button type="button" aria-pressed="false">${I(GLYPH[x.icon])}<b>${h(x.name.replace("Interd", "Inter\u00ADd"))}</b></button><div class="why"><p>${h(x.proof)}</p>${link(x.link[0], x.link[1], "go-on")}</div></li>`).join("")}</ul>
    <div class="glass proof-card" data-proof hidden></div></div></div>`);

// ---------- jobs: equal cards that stack as you read
const E = C.experience;
const art = (c) => (c.img ? `<div class="set pic-set">${lit(c.look)}<span class="poster">${img(c.img, "")}</span></div>` : `<div class="set">${lit(c.look)}<span class="slide glass">${DRAWING[c.art]}</span></div>`);
const job = (x, i) => { const c = CASES[x.slug]; return `<li style="--i:${i}"><a class="whole" href="/work/${x.slug}" data-morph><div class="words"><p class="when"><b>${h(x.when)}</b> ${h(x.org)}</p><p class="role" id="j${i}-r">${h(x.role)}</p><h3 id="j${i}-t">${h(c.title)}</h3><span class="go-on" id="j${i}-go">Read the story</span></div>${art(c)}</a></li>`; };
const experience = sheet("experience", "", `<div class="wrap"><div class="intro row"><h2 id="experience-h">${h(E.heading)}</h2>${link("See my CV", "/", "btn")}</div><ol class="stack" role="list">${E.items.map(job).join("")}</ol></div>`);

// ---------- more builds: a strip that moves sideways as you scroll down; on phones you swipe it
const M = C.more;
const used = Object.keys(C.stages).filter((s) => builds.some((b) => b.stage === s));
const strip = (b) => `<li id="${b.id || b.img}"><a class="whole" href="${b.url}" target="_blank" rel="noopener"><span class="pic">${b.img ? img(`card-${b.img}`, "") : `<span class="tile">${gauge}<small>${h(b.drawing)}</small></span>`}</span><span class="line"><b>${h(b.name)}</b><span class="stage">${ring(b.stage)}${h(b.stage)}</span></span><span class="about">${h(b.short)}</span>${NEW_TAB}</a></li>`;
const more = `
<section class="sheet navy run" id="more" aria-labelledby="more-h" data-guide="more" style="--n:${M.items.length}">
  ${peek("more")}<div class="inner"><div class="hold"><div class="wrap">
    <div class="intro row"><h2 id="more-h">${h(M.heading)}</h2><p>${h(C.demoWarning)}</p></div></div>
    <div class="track" data-track tabindex="0" role="region" aria-label="Builds, side by side"><ul class="builds" role="list">${M.items.map(strip).join("")}</ul></div>
    <div class="wrap foot"><dl class="legend">${used.map((s) => `<div><dt>${ring(s)}${h(s)}</dt><dd>${h(C.stages[s])}</dd></div>`).join("")}</dl><i class="dose" aria-hidden="true"><i></i></i>${cue("more")}</div>
  </div></div>
</section>`;

const T = C.training;
const when = (x) => [x.when, x.cgpa ? `CGPA ${x.cgpa}` : "", x.note].filter(Boolean);
const paper = (x) => `<li>${mark(x)}<div><b>${h(x.name)}</b><span>${h(x.org)}, ${h(when(x)[0].replace(/^Graduated/, "graduated"))}</span>${when(x).slice(1).map((t) => `<span>${h(t)}</span>`).join("")}</div></li>`;
const training = sheet("education", "tint", `<div class="wrap">${turn("molecule", "far")}<h2 id="education-h">${h(T.heading)}</h2></div>
    <div class="belts">${T.tools.map(([k, v]) => `<dl><dt class="sr">${h(k)}</dt><dd>${v.split(", ").map((t) => `<span>${h(t)}</span>`).join('<span class="sr">, </span>')}</dd></dl>`).join("")}</div>
    <div class="wrap"><div class="papers">
      <div><h3>Education</h3><ul role="list">${T.degrees.map(paper).join("")}</ul></div>
      <div><h3>Certificates</h3><ul role="list">${T.certificates.map(paper).join("")}</ul></div>
    </div></div>`);

// the fun part: what he would like at work, written as a prescription
const WANT = {
  cup: '<path d="M4.5 9h12v6.5a4.5 4.5 0 0 1-4.5 4.5H9a4.5 4.5 0 0 1-4.5-4.5zM16.5 10.5h1.5a2.5 2.5 0 0 1 0 5h-1.5M8 3c-1 1.3 1 2 0 3.3M12.5 3c-1 1.3 1 2 0 3.3"/>'.replace(/00(?=\D)/g, ""), laptop: '<rect x="5" y="5" width="14" height="10" rx="1.6"/><path d="M2.5 18.5h19"/>', phones: '<path d="M4.5 16v-3.5a7.5 7.5 0 0 1 15 0V16"/><rect x="3.5" y="14" width="4" height="6" rx="1.8"/><rect x="16.5" y="14" width="4" height="6" rx="1.8"/>'.replace("16.5", "16.5"),
  spark: GLYPH.spark, free: '<path d="M12 12c-2.5-7-9-6.5-9-2.5 0 3 3.5 4.5 9 2.5zM12 12c2.5-7 9-6.5 9-2.5 0 3-3.5 4.5-9 2.5zM12 12c-3 5-1 7.5 0 8 1-.5 3-3 0-8z"/>'.replace(/(\.\d)00/g, "$1"),
};
const wants = `<div class="wants"><div class="rx-slip"><h3>${h(C.wants.heading)}</h3><p class="hand" aria-hidden="true">${h(C.wants.hand)}</p><ul role="list">${C.wants.items.map(([g, t], i) => `<li style="--i:${i}">${I(WANT[g])}<span>${h(t)}</span></li>`).join("")}</ul></div>${img("pose-laptop", "")}</div>`;
const questions = sheet("questions", "", `<div class="wrap side"><div><h2 id="questions-h">${h(C.faq.heading)}</h2>${turn("capsule", "under")}</div>
    <div class="faq">${C.faq.items.map(([q, a]) => `<details><summary>${h(q)}</summary><p>${h(a)}</p></details>`).join("")}</div></div><div class="wrap">${wants}</div>`);

// ---------- order one: the visitor picks, the page writes the message (end.js), WhatsApp or email sends it
const O = C.order, FORM = C.form, RATE = C.rate;
const order = sheet("order", "tint", `<div class="wrap"><div class="intro wide"><h2 id="order-h">${h(O.heading)}</h2><p class="first">${h(O.line)}</p></div>
  <form class="order" data-order data-open="${h(O.open)}" data-close-line="${h(O.close)}"><div class="picks">${O.ask.map(([key, label, type, items]) => `<fieldset><legend>${h(label)}</legend>${items.map((t, i) => `<label class="pick"><input type="${type}" name="${key}" value="${h(t)}"${type === "radio" && !i || type === "checkbox" && i < 2 ? " checked" : ""}><span>${h(t)}</span></label>`).join("")}</fieldset>`).join("")}</div>
  <div class="note-out"><p class="tag" id="yours">${h(O.yours)}</p><p class="msg me-says" data-out aria-live="polite" aria-labelledby="yours">${h(O.open)} ${h(O.close)}</p>
  <div class="acts"><a class="btn go" data-by="wa" href="${esc(person.whatsapp)}?text=${encodeURIComponent(smart(`${O.open} ${O.close}`))}" target="_blank" rel="noopener">Send on WhatsApp${NEW_TAB}</a><a class="btn" data-by="mail" href="mailto:${person.email}?subject=${encodeURIComponent("A website like yours")}&amp;body=${encodeURIComponent(smart(`${O.open} ${O.close}`))}">Send by email</a></div></div></form></div>`);

const W = C.contact;
const contact = `
<section class="sheet navy last" id="contact" aria-labelledby="contact-h" data-guide="contact">
  ${lit("navy")}
  <div class="wrap">
    <div class="intro"><h2 id="contact-h">${h(W.heading)}</h2><p class="first">${h(W.line)}</p></div>
    <div class="host" data-host aria-hidden="true">${img("pose-wave-l", "")}</div>
    <div class="halves">
      <div class="glass blue"><h3>${h(W.hiring[0])}</h3><p>${h(W.hiring[1])}</p><div class="acts">${HAS_PDF ? link("Download CV", PDF, "btn go") : link("See my CV", "/", "btn go")}${link("Email me", "email", "btn", " about a role")}</div></div>
      <div class="glass blue"><h3>${h(W.freelance[0])}</h3><p>${h(W.freelance[1])}</p><div class="acts">${link("WhatsApp me", "whatsapp", "btn go", " about a project")}${link("Email me", "email", "btn", " about a project")}</div></div>
    </div>
    <form class="glass blue write" data-write hidden data-words="${esc(JSON.stringify(Object.fromEntries(["sent", "missing", "ready", "failed"].map((k) => [k, smart(FORM[k])]))))}"><h3>${h(FORM.heading)}</h3>
      <div class="boxes"><label>${h(FORM.name)}<input name="name" type="text" autocomplete="name" maxlength="80" required></label><label>${h(FORM.reach)}<input name="reach" type="text" autocomplete="email" maxlength="120" required></label>
      <label class="long">${h(FORM.text)}<textarea name="text" rows="4" maxlength="2000" required></textarea></label><label class="trap" aria-hidden="true">Leave this empty<input name="company" type="text" tabindex="-1" autocomplete="off"></label></div>
      <div class="acts"><button class="btn go" type="submit">${h(FORM.send)}</button><p>${h(FORM.note)} <a href="/privacy">Privacy</a></p></div><p class="said" data-said role="status"></p>
      <div class="acts" data-other hidden><a class="btn go" data-by="wa" href="${esc(person.whatsapp)}" target="_blank" rel="noopener">Send on WhatsApp${NEW_TAB}</a><a class="btn" data-by="mail" href="mailto:${person.email}">Send by email</a></div></form>
    <address><span data-mail><a href="mailto:${esc(person.email)}">${h(person.email)}</a></span><span><a href="tel:${person.phone.replace(/\s/g, "")}">${h(person.phone)}</a></span>${person.links.map((l) => link(l.label, l.url)).join("")}<a href="/uzair-ahmad.vcf" download>Save my contact</a></address>
    <form class="rate" data-rate hidden data-names="${h(RATE.names.join("|"))}" data-sent="${h(RATE.sent)}"><fieldset><legend>${h(RATE.heading)}</legend><div class="stars">${RATE.names.map((t, i) => `<label><input type="radio" name="stars" value="${i + 1}"><span class="sr">${i + 1} of 5, ${h(t)}</span>${I('<path d="M12 3.6l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.8 1-5.9L3.5 9.8l5.9-.8z"/>')}</label>`).join("")}</div></fieldset>
      <p class="said" data-said role="status">${h(RATE.note)}</p><button class="btn" type="submit" hidden>${h(RATE.send)}</button><a class="btn" data-by="wa" href="${esc(person.whatsapp)}" target="_blank" rel="noopener" hidden>${h(RATE.send)}${NEW_TAB}</a></form>
  </div>
</section>`;
const footer = `
<footer class="navy"><div class="wrap"><p>© ${site.updated.slice(0, 4)} ${h(person.name)}, ${h(person.city)}</p><p><a href="/">CV</a><a href="/writing">Writing</a><a href="/privacy">Privacy</a><button type="button" data-share hidden>Share</button><a href="#top">Back to top</a></p></div></footer>`;

// ---------- case pages, one for each tool and each job
const field = (title, body) => `<div class="field"><h3>${h(title)}</h3>${body}</div>`;
const slides = (items) => `<ol class="tray n${items.length}" role="list">${items.map(([t, d, a], i) => `<li class="slide glass" style="--i:${i}"><p class="end"><b>${h(t)}</b></p><span class="art">${DRAWING[a]}</span><p>${h(d)}</p></li>`).join("")}</ol>`;
const ORDER = [...C.featured.map((p) => p.slug), ...E.items.map((x) => x.slug)];
const nameOf = (slug) => { const p = C.featured.find((f) => f.slug === slug), x = E.items.find((j) => j.slug === slug); return p ? { title: p.name, small: p.short, pic: set(p) } : { title: CASES[slug].title, small: x.org, pic: art(CASES[slug]) }; };
const facts = (rows) => `<dl class="facts">${rows.map(([k, v]) => `<div><dt>${h(k)}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
const byName = (n) => { const b = builds.find((x) => x.name === n); if (!b) throw new Error(`no build called ${n}`); return b; };
const casePage = (slug) => {
  const p = C.featured.find((f) => f.slug === slug), x = E.items.find((j) => j.slug === slug), c = CASES[slug], next = ORDER[(ORDER.indexOf(slug) + 1) % ORDER.length], n = nameOf(next);
  const openers = p
    ? [`<h1 id="case-h">${h(p.name)}</h1><p class="first">${h(p.line)}</p>`, facts([["Stage", `${ring(p.stage)}${h(p.stage)}`], ["My role", h(p.role)]]), `<div class="acts">${link("Try the demo", p.url, "btn go", ` of ${p.name}`)}<p class="limit">${h(C.demoWarning)}</p></div>`, set(p, true), h(p.caption)]
    : [`<h1 id="case-h">${tie(h(c.title))}</h1><p class="first">${h(c.line)}</p>`, facts([["Role", h(x.role)], ["Where", h(x.org)], ["When", h(x.when)]]), "", art(c).replace('alt=""', `alt="${h(c.alt || "")}"`), ""];
  const body = p ? `
<section class="sheet navy big" aria-label="The problem"><div class="inner"><div class="wrap"><h2 class="sr">The problem</h2><p class="loud">${rich(p.problem)}</p></div></div></section>
<section class="sheet tint" aria-labelledby="how-h"><div class="inner"><div class="wrap"><div class="intro wide"><h2 id="how-h">How it works</h2><p class="first">${h(p.does)}</p></div>${flow(p.flow, `How ${p.name} works`)}</div></div></section>
<section class="sheet" aria-labelledby="proof-h"><div class="inner"><div class="wrap"><h2 id="proof-h">What it has shown, and what it hasn't</h2><div class="pair">${field("Evidence", `<p>${h(p.evidence)}</p>`)}${field("Limits", `<p>${h(p.limits)}</p>`)}</div>
  ${p.eyes ? `<figure class="eyes" data-play><figcaption>${h(p.eyes.title)}</figcaption>${eyesGrid(p.eyes.caught)}<ul role="list"><li>${icon("caught")}${h(p.eyes.caughtText)}</li><li>${icon("missed")}${h(p.eyes.missedText)}</li></ul><p>${h(p.eyes.note)}</p></figure>` : ""}</div></div></section>` : `
<section class="sheet navy big" aria-label="The problem"><div class="inner"><div class="wrap"><h2 class="sr">The problem</h2><p class="loud">${h(c.problemTitle)}</p></div></div></section>
<section class="sheet tint" aria-labelledby="did-h"><div class="inner"><div class="wrap"><h2 id="did-h">${h(c.didTitle)}</h2>${slides(c.did)}${c.note ? `<p class="quiet">${h(c.note)}</p>` : ""}</div></div></section>
${c.numbers || c.builds ? `<section class="sheet" aria-labelledby="out-h"><div class="inner"><div class="wrap"><h2 id="out-h">${c.numbers ? "In numbers" : "Built along the way"}</h2>${c.numbers ? `<dl class="sums">${c.numbers.map(([a, b]) => `<div><dt>${h(a)}</dt><dd>${h(b)}</dd></div>`).join("")}</dl>` : ""}
  ${c.builds ? `${c.numbers ? '<h3 class="made">Built along the way</h3>' : ""}<ul class="builds still" role="list">${c.builds.map((b) => strip(byName(b)).replace(/<li id="[^"]*"/, "<li")).join("")}</ul>` : ""}</div></div></section>` : ""}`;
  return { title: p ? `${p.name}: case study by ${person.name}` : `${c.title}: ${person.name}`, description: p ? `${p.short} ${p.limit}` : `${c.line} ${x.role}, ${x.org.replace(/, Karachi$/, "")}.`, html: `
<section class="sheet first-sheet opener" aria-labelledby="case-h" data-guide="case"><div class="inner"><div class="wrap">
  <p class="back"><a href="/portfolio#${p ? "work" : "experience"}">${p ? "All work" : "All experience"}</a><button class="glass hear" type="button" aria-pressed="false" data-sound>${SOUND}<span>Sound</span></button></p>
  <div class="open-say">${openers[0]}${openers[1]}${openers[2]}</div><div class="open-pic">${openers[3]}${openers[4] ? `<p class="cap">${openers[4]}</p>` : ""}</div>
</div></div></section>${body}
<section class="sheet navy last next" id="next" aria-labelledby="next-h"><div class="wrap"><a class="whole" href="/work/${next}" data-morph><div><p>Next</p><h2 id="next-h">${h(n.title)}</h2><p>${h(n.small)}</p></div>${n.pic}</a>
  <div class="acts"><a class="btn go" href="/portfolio#contact">Get in touch</a>${link("See my CV", "/", "btn")}</div></div></section>` };
};

// Ask Uzair: opens from the top bar or from the mascot. Every answer is text that is already on the site.
const ask = `
<dialog class="ask" id="ask" aria-labelledby="ask-h">
  <header class="ask-bar"><button type="button" class="x" data-close aria-label="Close the chat">${I('<path d="M15 5l-7 7 7 7"/>')}</button><div class="who">${img("ask-head", "", "")}<h2 id="ask-h">${h(C.ask.name)}</h2><p>${h(C.ask.about)}</p></div></header>
  <div class="log" data-log tabindex="0" role="region" aria-label="Messages"><p class="msg them">${h(C.ask.greeting)}</p></div>
  <p class="sr" role="status" data-said></p>
  <div class="ask-foot"><ul class="chips" role="list" aria-label="Questions you can ask" data-chips></ul>
  <form data-form><label class="sr" for="ask-in">Your question</label><input id="ask-in" type="text" maxlength="300" autocomplete="off" enterkeyhint="send" placeholder="Ask about my work"><button type="submit" aria-label="Send">${I('<path d="M12 19V5.5M6 11l6-6 6 6"/>')}</button></form></div>
</dialog>`;

// ---------- structured data for search engines
const thing = (type, name) => ({ "@type": type, name });
const ld = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Person", "@id": `${URL_}/#person`, name: person.name, honorificSuffix: "Pharm.D", url: `${URL_}/`, image: `${URL_}/img/uzair-cut-960.webp`,
      email: `mailto:${person.email}`, telephone: person.phone.replace(/\s/g, ""), jobTitle: E.items[0].role, description: plain(site.description),
      address: { "@type": "PostalAddress", addressLocality: "Karachi", addressCountry: "PK" },
      alumniOf: T.degrees.slice(0, 2).map((g) => thing("CollegeOrUniversity", g.org)),
      hasCredential: [...T.degrees.slice(0, 2), T.certificates[0]].map((g) => ({ "@type": "EducationalOccupationalCredential", name: g.name, recognizedBy: thing(g === T.certificates[0] ? "Organization" : "CollegeOrUniversity", g.org) })),
      knowsAbout: ["Pharmaceutical marketing", "Brand planning", "Healthcare marketing", "Digital health", "Generative AI", "Drug-drug interactions", "Antimicrobial resistance"],
      award: ["Gold medal for extracurricular activities, Federal Urdu University, 2026", "1st position, project presentation (AMR Pulse), Microorganisms International Day 2026", "National finalist (BP Passport), Alibaba Cloud AI Hackathon Pakistan 2026"],
      subjectOf: { "@type": "ScholarlyArticle", name: "A Study of Drug-Drug Interactions Among Patients Receiving Multidrug Therapy in the Internal Medicine Unit", url: "https://doi.org/10.62019/tfknsv74", datePublished: "2025-06-21", isPartOf: { "@type": "Periodical", name: "Journal of Medical & Health Sciences Review" } },
      sameAs: person.links.map((l) => l.url) },
    { "@type": "ProfilePage", "@id": `${URL_}/#profile`, url: `${URL_}/`, name: site.title, description: site.description, inLanguage: site.lang, dateModified: site.updated, mainEntity: { "@id": `${URL_}/#person` } },
    { "@type": "WebSite", "@id": `${URL_}/#site`, url: `${URL_}/`, name: person.name, inLanguage: site.lang, publisher: { "@id": `${URL_}/#person` } },
    { "@type": "FAQPage", "@id": `${URL_}/#faq`, mainEntity: C.faq.items.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: plain(a) } })) },
    { "@type": "ItemList", name: `Builds by ${person.name}`, numberOfItems: builds.length, itemListElement: builds.map((b, i) => ({ "@type": "ListItem", position: i + 1,
      item: { "@type": "CreativeWork", name: b.name, description: plain(b.line), creativeWorkStatus: b.stage, ...(b.url ? { url: b.url } : {}), creator: { "@id": `${URL_}/#person` } } })) },
  ],
};

// ---------- pages. CSS goes inside the page: one request less before the first screen shows
const data = (all, name) => `url(data:image/webp;base64,${readFileSync(join(ROOT, "public/img", `${name}.webp`)).toString("base64")})`;
const css = (...files) => files.map((f) => read("src", f)).join("\n").replace(/url\(\/img\/(light-\w+)\.webp\)/g, data).replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "").replace(/\s*([{};])\s*/g, "$1")
  // move.js reads these copies in browsers that drop the originals
  .replace(/(?<![(\w-])(animation-timeline|animation-range|view-timeline):\s*([^;}]+)/g, (all, k, v) => `${all};${{ "animation-timeline": "--tl", "animation-range": "--rg", "view-timeline": "--vt" }[k]}:${v}`);
const head = ({ title, description, path, type = "profile", index = true, styles, share, say }) => `<!doctype html>
<html lang="${site.lang}" id="top">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${h(title)}</title>
${index ? `<meta name="description" content="${h(description)}">
<link rel="canonical" href="${URL_}${path}">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="${h(person.name)}">
<meta property="og:locale" content="en_GB">
<meta property="og:title" content="${h(title)}">
<meta property="og:description" content="${h(description)}">
<meta property="og:url" content="${URL_}${path}">
<meta property="og:image" content="${URL_}${share || "/og.jpg"}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${h(say || `${person.name}, a pharmacist who plans brands and ships the software behind them`)}">
<meta name="twitter:card" content="summary_large_image">` : '<meta name="robots" content="noindex">'}
<meta name="theme-color" content="${site.themeColor}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/fonts/newsreader-display.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/source-sans-3-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<style>${css(...styles)}</style>`;

// the opening screen: a capsule that fills while the page settles. Once per visit, under a second and a half, and never with reduced motion (boot.js)
const veil = `<div class="veil" aria-hidden="true"><div><i class="cap"><i></i></i><p>${h(person.name)}</p></div></div>
`;
const page = ({ path, title, description, type, styles, main, more: extra = "", share, say }) => `${head({ title, description, path, type, share, say, styles: ["tokens.css", "site.css", ...styles, "motion.css", "print.css"] })}
<noscript><style>.ask-open, .dock { display: none; }</style></noscript>
${extra}
<script src="/move.js"></script>${path === "/" ? '<script src="/boot.js"></script>' : ""}
</head>
<body>
${path === "/" ? veil : ""}<a class="skip" href="#main">Skip to content</a>
${header(path)}
<main id="main">${whole(main)}
</main>${footer}${dock}
<aside class="guide" data-follow aria-label="Guide"></aside>${ask}
<script src="/main.js" type="module"></script>
</body>
</html>
`;
const ldTag = (x) => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, "\\u003c")}</script>`;
const [who, profile, website, ...rest] = ld["@graph"];
const home = page({ path: "/portfolio", title: `Work and services: ${person.name}`, description: site.description, styles: ["home.css"], more: ldTag({ ...ld, "@graph": rest }), main: hero + plainWords + work + services + skills + experience + more + training + questions + order + contact });
const cases = ORDER.map((slug) => { const c = casePage(slug); return [slug, page({ path: `/work/${slug}`, title: c.title, description: c.description, type: "article", styles: ["home.css", "case.css"], main: c.html,
  more: ldTag({ "@context": "https://schema.org", "@graph": [{ "@type": "Article", headline: plain(c.title), description: plain(c.description), url: `${URL_}/work/${slug}`, mainEntityOfPage: `${URL_}/work/${slug}`, image: `${URL_}/og.jpg`, inLanguage: site.lang, dateModified: site.updated, author: { "@type": "Person", "@id": `${URL_}/#person`, name: person.name, url: `${URL_}/` } },
    { "@type": "BreadcrumbList", itemListElement: [["Home", "/"], ["Work", "/portfolio"], [plain(c.title), `/work/${slug}`]].map(([name, u], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${URL_}${u}` })) }] }) })]; });

// the CV: its words are in content/cv.json, its two layouts (screen and paper) in cv.mjs
const V = JSON.parse(read("content/cv.json")), kit = { person, site, h, img, lit, link, sheet, tie, pdf: PDF };
for (const l of V.lens.items) for (const [list, all] of [[l.jobs, V.jobs.map((j) => j.id)], [l.skills, V.skills.map(([k]) => k)]]) for (const x of list) if (!all.includes(x)) throw new Error(`cv.json: "${l.label}" points to "${x}", which is not there`);
const cv = page({ path: "/", title: site.title, description: V.about, styles: ["home.css", "case.css", "cv.css"], more: ldTag({ ...ld, "@graph": [who, { ...profile, description: V.about }, website] }) + '<script src="/cv.js" type="module"></script>', main: web(V, kit) });

// ---------- articles
const READS = articles(join(ROOT, "content/writing")), day = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const author = { "@type": "Person", "@id": `${URL_}/#person`, name: person.name, url: `${URL_}/`, sameAs: person.links.map((l) => l.url) };
const crumbs = (...list) => ({ "@type": "BreadcrumbList", itemListElement: [["Home", "/"], ...list].map(([name, u], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${URL_}${u}` })) });
const titleOf = (u) => { const a = READS.find((x) => u === `/writing/${x.slug}`); if (a) return a.title; if (u === "/portfolio") return "All my work and services"; const s = u.replace("/work/", ""); if (!ORDER.includes(s)) throw new Error(`writing: nothing at ${u}`); return `${nameOf(s).title}: case study`; };
const cardOf = (a) => (existsSync(join(ROOT, `public/og/${a.slug}.jpg`)) ? `/og/${a.slug}.jpg` : "/og.jpg"); // scripts/cards.mjs makes them
const reads = READS.map((a) => [a.slug, page({ share: cardOf(a), say: a.title, path: `/writing/${a.slug}`, title: a.search, description: a.short, type: "article", styles: ["home.css", "case.css", "writing.css"],
  more: ldTag({ "@context": "https://schema.org", "@graph": [{ "@type": "Article", "@id": `${URL_}/writing/${a.slug}#article`, headline: a.title, description: a.short, articleSection: a.topic, wordCount: a.words, inLanguage: site.lang, datePublished: a.date, dateModified: a.updated || a.date, image: URL_ + cardOf(a), mainEntityOfPage: `${URL_}/writing/${a.slug}`, author, publisher: author }, crumbs(["Writing", "/writing"], [a.title, `/writing/${a.slug}`])] }),
  main: `
<section class="sheet first-sheet" aria-labelledby="art-h" data-guide="article"><div class="inner"><div class="wrap"><p class="back"><a href="/writing">All writing</a></p><div class="art-top"><h1 id="art-h">${tie(h(a.title))}</h1><p class="first">${h(a.short)}</p><p class="by">By <a href="/">${h(person.name)}</a>, Pharm.D. <time datetime="${a.date}">${day(a.date)}</time>. ${Math.max(2, Math.round(a.words / 220))} minute read.</p></div></div></div></section>
<section class="sheet tint" aria-label="Article"><div class="inner"><div class="wrap"><article class="prose">${markdown(a.body, h)}</article></div></div></section>
<section class="sheet navy last" aria-labelledby="also-h"><div class="wrap"><h2 id="also-h">Read next</h2><p class="also">${a.links.map((u) => `<a href="${u}">${h(titleOf(u))}</a>`).join("")}</p><div class="acts">${link("See my CV", "/", "btn go")}<a class="btn" href="/portfolio#contact">Get in touch</a></div></div></section>` })]);
const shelf = page({ path: "/writing", title: `Writing on pharma marketing and health AI: ${person.name}`, description: "Case studies and articles on pharma marketing, drug interactions and safe health AI, by a Pharm.D graduate in Karachi.", type: "website", styles: ["home.css", "case.css", "writing.css"],
  more: ldTag({ "@context": "https://schema.org", "@graph": [{ "@type": "CollectionPage", "@id": `${URL_}/writing#page`, name: `Writing by ${person.name}`, url: `${URL_}/writing`, author, hasPart: READS.map((a) => ({ "@type": "Article", headline: a.title, url: `${URL_}/writing/${a.slug}` })) }, crumbs(["Writing", "/writing"])] }),
  main: `
<section class="sheet first-sheet" aria-labelledby="writing-h" data-guide="writing"><div class="inner"><div class="wrap"><p class="back"><a href="/">Home</a></p><div class="art-top"><h1 id="writing-h">Writing</h1><p class="first">Pharma marketing, patient safety and health tools, with the limits left in.</p></div>
  <ul class="reads" role="list">${READS.map((a) => `<li><a href="/writing/${a.slug}"><p class="kind">${h(a.topic)}</p><h2>${h(a.title)}</h2><p>${h(a.short)}</p></a></li>`).join("")}</ul></div></div></section>` });

const privacy = page({ path: "/privacy", title: `Privacy: ${person.name}`, description: C.privacy.line, type: "website", styles: ["home.css", "case.css"], main: `
<section class="sheet first-sheet" aria-labelledby="privacy-h"><div class="inner"><div class="wrap priv"><p class="back"><a href="/">Home</a></p><h1 id="privacy-h">${h(C.privacy.heading)}</h1><p class="first">${h(C.privacy.line)}</p>${C.privacy.items.map(([a, b]) => `<h2>${h(a)}</h2><p>${h(b)}</p>`).join("")}</div></div></section>` });
const lost = `${head({ title: `Page not found: ${person.name}`, index: false, styles: ["tokens.css", "site.css"] })}
</head>
<body class="lost"><main class="wrap"><h1>That page is not here.</h1><p>The link may be old. Start again from my CV or my work.</p><div class="acts">${link("Go to my CV", "/", "btn go")}${link("See my work", "/portfolio", "btn")}</div></main></body>
</html>
`;

// ---------- write dist
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(join(ROOT, "public"), OUT, { recursive: true });
const write = (name, text) => writeFileSync(join(OUT, name), text);
for (const f of ["main.js", "light.js", "guide.js", "mascot.js", "sound.js", "chat.js", "end.js", "boot.js", "cv.js", "move.js"]) write(f, read("src", f));
const POSES = [...new Set(Object.values(G).map(([p]) => p))];
write("rig.json", JSON.stringify(Object.fromEntries(POSES.map((p) => [p, toRig(p)]))));
write("chat.json", JSON.stringify(knowledge(C, CASES, { plain, smart, href, count: { Builds: fill("{Builds}"), health: COUNT.health } })));
write("guide.json", JSON.stringify(G));
write("index.html", cv);
write("portfolio.html", home);
mkdirSync(join(OUT, "work"), { recursive: true });
for (const [slug, html] of cases) write(`work/${slug}.html`, html);
if (process.env.PAPER) write("paper.html", cvPaper(V, kit)); // only for print.mjs
write("privacy.html", privacy);
write("writing.html", shelf);
mkdirSync(join(OUT, "writing"), { recursive: true });
for (const [slug, html] of reads) write(`writing/${slug}.html`, html);
write("uzair-ahmad.vcf", ["BEGIN:VCARD", "VERSION:3.0", `N:${person.name.split(" ").reverse().join(";")};;;`, `FN:${person.name}`, "TITLE:Pharm.D", `EMAIL;TYPE=INTERNET:${person.email}`, `TEL;TYPE=CELL:${person.phone.replace(/\s/g, "")}`, `URL:${URL_}`, `URL:${person.links[0].url}`, "ADR;TYPE=WORK:;;;Karachi;;;Pakistan", "END:VCARD", ""].join("\r\n"));
write("404.html", lost);
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${URL_}/</loc><lastmod>${site.updated}</lastmod></url>
${["/portfolio", "/writing", ...READS.map((a) => `/writing/${a.slug}`), ...ORDER.map((x) => `/work/${x}`), "/privacy"].map((u) => `  <url><loc>${URL_}${u}</loc><lastmod>${site.updated}</lastmod></url>`).join("\n")}
</urlset>
`);
write("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${URL_}/sitemap.xml\n`);
write("llms.txt", `# ${person.name}

> ${plain(site.description)}

${plain(H.lede)}

## Work
${builds.map((b) => `- ${b.name} (${b.stage}): ${plain(b.line)}${b.evidence ? ` Evidence: ${plain(b.evidence)} Limits: ${plain(b.limits)}` : ""}${b.url ? ` ${b.url}` : ""}`).join("\n")}

## Writing
${READS.map((a) => `- ${a.title}: ${a.short} ${URL_}/writing/${a.slug}`).join("\n")}

## Experience
${E.items.map((x) => `- ${x.role}, ${x.org} (${x.when}): ${x.points.join(" ")} Story: ${URL_}/work/${x.slug}`).join("\n")}

## Education
${T.degrees.map((g) => `- ${g.name}, ${g.org}. ${when(g).join(". ")}`).join("\n")}
${T.certificates.map((c) => `- ${c.name} (${c.org}, ${c.when})`).join("\n")}

## Contact
- Email: ${person.email}
- Phone and WhatsApp: ${person.phone}
${person.links.map((l) => `- ${l.label}: ${l.url}`).join("\n")}
- CV: ${URL_}/
- Work and services: ${URL_}/portfolio
`);
write("site.webmanifest", JSON.stringify({ name: person.name, short_name: "Uzair", start_url: "/", display: "browser", background_color: site.themeColor, theme_color: site.themeColor, icons: [{ src: "/favicon.svg", sizes: "any", type: "image/svg+xml" }, { src: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }] }, null, 2));

const left = [home, cv, lost, shelf, ...cases.map((c) => c[1]), ...reads.map((c) => c[1])].flatMap((p) => p.match(/\{(builds|health|more)\}/gi) || []);
if (left.length) throw new Error(`unfilled counts: ${left}`);
console.log(`built dist/ (${COUNT.builds} builds, ${COUNT.health} for health; home page ${(home.length / 1024).toFixed(0)} KB; ${cases.length} case pages)`);

// ---------- tell Bing and the search engines that share its list (IndexNow) that the pages changed. Only when Vercel publishes the real site
if (process.env.VERCEL_ENV === "production") {
  const key = readdirSync(join(ROOT, "public")).find((f) => /^[0-9a-f]{32}\.txt$/.test(f))?.slice(0, -4), urlList = readFileSync(join(OUT, "sitemap.xml"), "utf8").match(/(?<=<loc>)[^<]+/g);
  let said; try { said = (await fetch("https://api.indexnow.org/indexnow", { method: "POST", headers: { "content-type": "application/json; charset=utf-8" }, body: JSON.stringify({ host: new URL(URL_).host, key, keyLocation: `${URL_}/${key}.txt`, urlList }), signal: AbortSignal.timeout(8000) })).status; } catch (e) { said = e.name; }
  write("indexnow.txt", `${new Date().toISOString()} sent ${urlList.length} pages, answer ${said}\n`); // 200 or 202 means accepted
}
