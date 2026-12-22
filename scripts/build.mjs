// Builds the static site: content/site.json + src/ + public/  ->  dist/
// node scripts/build.mjs        (no dependencies; Node 18+)
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DRAWING, THREAD, icon, ring, eyesGrid, gauge } from "./drawings.mjs";
import { retina, plate } from "./specimens.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "dist");
const read = (...p) => readFileSync(join(ROOT, ...p), "utf8");
const C = JSON.parse(read("content/site.json"));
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
const field = (title, body) => `<div class="field"><h4>${h(title)}</h4>${body}</div>`;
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
// name-s.webp, when it exists, is the closer crop for phones
const shot = (s) => {
  const small = existsSync(join(ROOT, "public/img", `${s.img}-s.webp`)), [w, ht] = small ? webp(`${s.img}-s`) : [];
  return `<picture>${small ? `<source media="(max-width: 43.74em)" srcset="/img/${s.img}-s.webp" width="${w}" height="${ht}">` : ""}${img(s.img, s.alt)}</picture>`;
};

// ---------- numbered steps: both tools and "How it goes" share this one list. --i says when its piece of the line draws
const flow = (steps, label) => `<ol class="flow" role="list" aria-label="${h(label)}">${steps.map(([t, d], i) => `<li style="--i:${i}"><span class="dot" aria-hidden="true">${i + 1}</span><b>${h(t)}</b><span>${h(d)}</span></li>`).join("")}</ol>`;

// ---------- sections
const NAV = [["Work", "#work"], ["Services", "#services"], ["Experience", "#experience"], ["Education", "#education"], ["Contact", "#contact"]];
const MENU = [...NAV.slice(0, 3), ["More builds", "#more"], NAV[3], ["Questions", "#questions"], NAV[4], ["Résumé", "/resume"]];
const header = `
<header class="top">
  <a class="name" href="#top">${h(person.name)}</a>
  <nav class="links" aria-label="Main" data-links><ul role="list">${NAV.map(([t, u]) => `<li><a href="${u}">${t}</a></li>`).join("")}</ul></nav>
  <button class="ask-open" type="button" aria-haspopup="dialog" data-ask>${img("ask-head", "", "")}<span>${h(C.ask.button)}</span></button>
  <details class="menu" data-menu><summary>Menu</summary><nav class="glass" aria-label="Menu"><ul role="list">${MENU.map(([t, u]) => `<li><a href="${u}">${t}</a></li>`).join("")}</ul></nav></details>
</header>`;

const H = C.hero;
const hero = `
<section class="hero" aria-labelledby="hero-h">
  <div class="wrap">
    <div class="say">
      <h1 id="hero-h">${tie(rich(H.headline))}</h1>
      <p>${h(H.lede)}</p>
      <div class="acts">${link("See my work", "#work", "btn go")}${HAS_PDF ? link("Download résumé", PDF, "btn") : link("Read my résumé", "/resume", "btn")}<a class="txt" href="#services">${h(H.problem)}</a></div>
    </div>
    <div class="me">
      ${lit("day", `<picture><source media="(min-width: 43.75em)" srcset="/img/uzair-cut-960.webp" width="960" height="960">${img("uzair-cut-640", `Portrait of ${person.name}`, 'fetchpriority="high"')}</picture>`)}
      <div class="slide glass">
        <p class="end"><b>${h(H.open)}</b> ${h(H.side)}${person.availableFrom ? ` Available from ${h(person.availableFrom)}.` : ""}</p>
        <ul role="list">${H.slide.map((x) => `<li>${mark(x, "-s").replace('loading="lazy" ', "")}<span><b>${h(x.name)}</b><span>${h(x.org)}</span></span></li>`).join("")}</ul>
      </div>
    </div>
  </div>
</section>
<section class="proof" aria-label="In short"><dl class="wrap">${C.proof.map(([t, d]) => `<div><dt>${h(t)}</dt><dd>${h(d)}</dd></div>`).join("")}</dl></section>`;

// the case study has its own file. Without content/case-study.json, the section and every link to it are left out
const CASE = join(ROOT, "content/case-study.json"), K = existsSync(CASE) ? JSON.parse(readFileSync(CASE, "utf8")) : null;
const caseStudy = !K ? "" : `
<article class="case brand" id="${K.id}" aria-labelledby="${K.id}-h">
  <div class="intro"><p class="stage"><b>${h(K.label)}</b></p><h3 id="${K.id}-h">${h(K.name)}</h3><p class="first">${h(K.line)}</p></div>
  <div class="view">
    ${lit("cobalt", THREAD)}
    <ol class="tray" role="list" aria-label="How the evidence became material">${K.flow.map(([t, d, art], i) => `<li class="slide glass" style="--i:${i}"><p class="end"><span class="dot" aria-hidden="true">${i + 1}</span><b>${h(t)}</b></p><span class="art">${DRAWING[art]}</span><p>${h(d)}</p></li>`).join("")}</ol>
  </div>
  <div class="pair">${field("My role", `<p>${h(K.role)}</p><p class="quiet">${h(K.note)}</p>`)}${field("What I did", list(K.did))}</div>
</article>`;

// what stands behind the screens of each tool. The caption says it is a drawing
const SCENE = {
  nigahban: ["night", `<div class="eye">${retina()}<span class="lens"><svg viewBox="0 0 1000 1000" aria-hidden="true"><use href="#retina"/></svg></span></div>`],
  amrshield: ["amber", plate()],
};
const tool = (p) => `
<article class="case tool ${p.id}" id="${p.id}" aria-labelledby="${p.id}-h">
  <div class="intro">${stage(p.stage, true)}<h3 id="${p.id}-h">${h(p.name)}</h3><p class="first">${h(p.line)}</p>
    <div class="try">${link("Open the demo", p.url, "btn", ` of ${p.name}`)}<p>${h(C.demoWarning)}</p></div></div>
  <div class="hold"><figure class="scene" data-play><div class="view">${lit(...SCENE[p.id])}<div class="screens">${p.shots.map(shot).join("")}</div></div><figcaption>${h(p.caption)}</figcaption></figure></div>
  <div class="told">${field("The problem", `<p>${rich(p.problem)}</p>`)}${field("My role", `<p>${h(p.role)}</p>`)}${field("What it does", `<p>${h(p.does)}</p>`)}</div>
  ${flow(p.flow, `How ${p.name} works`)}
  <div class="pair">${field("Evidence", `<p>${h(p.evidence)}</p>`)}${field("Limits", `<p>${h(p.limits)}</p>`)}</div>
  ${p.eyes ? `<figure class="eyes" data-play><figcaption>${h(p.eyes.title)}</figcaption>${eyesGrid(p.eyes.caught)}<ul role="list"><li>${icon("caught")}${h(p.eyes.caughtText)}</li><li>${icon("missed")}${h(p.eyes.missedText)}</li></ul><p>${h(p.eyes.note)}</p></figure>` : ""}
</article>`;

const work = `
<section class="sec" id="work" aria-labelledby="work-h">
  <div class="wrap"><h2 id="work-h">${h(K ? K.workHeading : C.work.heading)}</h2>${caseStudy}${C.featured.map(tool).join("")}</div>
</section>`;

const S = C.services;
const cell = (label, text) => `<td role="cell"><span class="label" aria-hidden="true">${h(label)}</span>${h(text)}</td>`;
const services = `
<section class="sec tint" id="services" aria-labelledby="services-h">
  <div class="wrap">
    <div class="intro wide"><h2 id="services-h">${h(S.heading)}</h2><p class="first">${h(S.lede)}</p></div>
    <div class="board" data-board><table role="table"><thead role="rowgroup"><tr role="row">${S.columns.map((c) => `<th role="columnheader" scope="col">${h(c)}</th>`).join("")}</tr></thead>
    <tbody role="rowgroup">${S.rows.map(([a, b, c], i) => `<tr role="row"><th role="rowheader" scope="row">${i ? h(a) : `<span class="svc">${h(a)} <span class="lead">${h(S.lead)}</span></span>`}</th>${cell(S.columns[1], b)}${cell(S.columns[2], c)}</tr>`).join("")}</tbody></table></div>
    <h3>${h(S.processHeading)}</h3>
    ${flow(S.process, S.processHeading)}
    ${S.startHere ? `<p class="start">${h(S.startHere)}</p>` : ""}
    <div class="acts">${link("WhatsApp me", "whatsapp", "btn go", " about a healthcare problem")}${link("Email me", "email", "btn", " about a healthcare problem")}</div>
  </div>
</section>`;

const E = C.experience;
const experience = `
<section class="sec" id="experience" aria-labelledby="experience-h">
  <div class="wrap side"><div><h2 id="experience-h">${h(E.heading)}</h2>${link("Read my résumé", "/resume", "btn")}</div>
    <ol class="jobs" role="list">${E.items.map((x) => `<li><p class="when"><b>${h(x.when)}</b> ${h(x.org)}</p><h3>${h(x.role)}</h3>${list(x.points)}</li>`).join("")}</ol>
  </div>
</section>`;

const M = C.more;
const used = Object.keys(C.stages).filter((s) => builds.some((b) => b.stage === s));
const card = (b) => `<li id="${b.id || b.img}"><div class="pic">${b.img ? `<picture><source media="(max-width: 43.74em)" srcset="/img/card-${b.img}-s.webp" width="330" height="220">${img(`card-${b.img}`, "")}</picture>` : `<span class="tile">${gauge}<small>${h(b.drawing)}</small></span>`}</div><div><h3>${b.url ? link(b.name, b.url) : h(b.name)}</h3>${stage(b.stage)}<p>${h(b.line)}</p></div></li>`;
const more = `
<section class="sec" id="more" aria-labelledby="more-h">
  <div class="wrap">
    <div class="intro wide"><h2 id="more-h">${h(M.heading)}</h2><div><p class="first">${h(M.lede)}</p>
    <dl class="legend">${used.map((s) => `<div><dt>${ring(s)}${h(s)}</dt><dd>${h(C.stages[s])}</dd></div>`).join("")}</dl>
    <p class="warn">${h(C.demoWarning)}</p></div></div>
    <ul class="builds" role="list">${M.items.map(card).join("")}</ul>
  </div>
</section>`;

const T = C.training;
const when = (x) => [x.when, x.cgpa ? `CGPA ${x.cgpa}` : "", x.note].filter(Boolean);
const paper = (x) => `<li>${mark(x)}<div><b>${h(x.name)}</b><span>${h(x.org)}, ${h(when(x)[0].replace(/^Graduated/, "graduated"))}</span>${when(x).slice(1).map((t) => `<span>${h(t)}</span>`).join("")}</div></li>`;
const training = `
<section class="sec tint" id="education" aria-labelledby="education-h">
  <div class="wrap"><h2 id="education-h">${h(T.heading)}</h2>
    <div class="papers">
      <div><h3>Education</h3><ul role="list">${T.degrees.map(paper).join("")}</ul></div>
      <div><h3>Certificates</h3><ul role="list">${T.certificates.map(paper).join("")}</ul></div>
    </div>
    <h3>Tools I use</h3><dl class="tools">${T.tools.map(([k, v]) => `<div><dt>${h(k)}</dt><dd>${h(v)}</dd></div>`).join("")}</dl>
  </div>
</section>`;

const questions = `
<section class="sec" id="questions" aria-labelledby="questions-h">
  <div class="wrap side"><h2 id="questions-h">${h(C.faq.heading)}</h2>
    <div class="faq">${C.faq.items.map(([q, a]) => `<details><summary>${h(q)}</summary><p>${h(a)}</p></details>`).join("")}</div>
  </div>
</section>`;

const W = C.contact;
const contact = `
<section class="sec navy" id="contact" aria-labelledby="contact-h">
  ${lit("navy")}
  <div class="wrap">
    <div class="intro"><h2 id="contact-h">${h(W.heading)}</h2><p class="first">${h(W.line)}</p></div>
    <div class="halves">
      <div class="glass blue"><h3>${h(W.hiring[0])}</h3><p>${h(W.hiring[1])}</p><div class="acts">${HAS_PDF ? link("Download résumé", PDF, "btn go") : link("Read my résumé", "/resume", "btn go")}${link("Email me", "email", "btn", " about a role")}</div></div>
      <div class="glass blue"><h3>${h(W.freelance[0])}</h3><p>${h(W.freelance[1])}</p><div class="acts">${link("WhatsApp me", "whatsapp", "btn go", " about a project")}${link("Email me", "email", "btn", " about a project")}</div></div>
    </div>
    <address><span data-mail><a href="mailto:${esc(person.email)}">${h(person.email)}</a></span><span><a href="tel:${person.phone.replace(/\s/g, "")}">${h(person.phone)}</a></span>${person.links.map((l) => link(l.label, l.url)).join("")}</address>
  </div>
</section>`;
const footer = `
<footer class="navy"><div class="wrap"><p>© ${site.updated.slice(0, 4)} ${h(person.name)}, ${h(person.city)}</p><p><a href="/resume">Résumé</a><a href="#top">Back to top</a></p></div></footer>`;

// Ask Uzair: opens from the top bar. Every answer is text that is already on the page.
const answers = C.ask.items.map((x) => (K && x.q === K.ask.question ? { ...x, ...K.ask } : x)).map((x) => ({ q: smart(fill(x.q)), a: smart(fill(x.faq === undefined ? x.a : C.faq.items[x.faq][1])), pose: x.pose, links: (x.links || []).filter(([, u]) => u !== PDF || HAS_PDF).map(([t, u]) => [t, href(u)]) }));
for (const x of answers) webp(`ask-${x.pose}`);   // fails the build if a pose is missing
const ask = `
<dialog class="ask" id="ask" aria-labelledby="ask-h">
  <div class="ask-bar"><h2 id="ask-h">${h(C.ask.button)}</h2><button type="button" class="x" data-close>Close</button></div>
  <div class="ask-now">${img("ask-wave", "", 'loading="lazy" data-pose')}<div class="bubble" aria-live="polite" data-bubble><p>${h(C.ask.greeting)}</p></div></div>
  <ul class="ask-list" role="list">${answers.map((x, i) => `<li><button type="button" data-q="${i}">${esc(x.q)}</button></li>`).join("")}</ul>
  <p class="ask-links">${link("WhatsApp", "whatsapp")}${link("Email", "email")}${link("LinkedIn", person.links[0].url)}</p>
</dialog>
<script type="application/json" id="ask-data">${JSON.stringify(answers).replace(/</g, "\\u003c")}</script>`;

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
      knowsAbout: ["Pharmaceutical marketing", "Brand planning", "Healthcare marketing", "Digital health", "Generative AI"],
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
const css = (...files) => files.map((f) => read("src", f)).join("\n").replace(/url\(\/img\/(light-\w+)\.webp\)/g, data).replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "").replace(/\s*([{};])\s*/g, "$1");
const head = ({ title, description, path, type = "profile", index = true, styles }) => `<!doctype html>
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
<meta property="og:image" content="${URL_}/og.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${h(`${person.name}, a pharmacist who plans brands and ships the software behind them`)}">
<meta name="twitter:card" content="summary_large_image">` : '<meta name="robots" content="noindex">'}
<meta name="theme-color" content="${site.themeColor}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/fonts/newsreader-display.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/source-sans-3-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<style>${css(...styles)}</style>`;

const home = `${head({ title: site.title, description: site.description, path: "/", styles: ["tokens.css", "site.css", "motion.css", "print.css"] })}
<noscript><style>.ask-open{display:none}</style></noscript>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${header}
<main id="main">${whole(hero + work + services + experience + more + training + questions + contact)}
</main>${footer}${ask}
<script src="/main.js" type="module"></script>
</body>
</html>
`;

// résumé: one column, real text, standard headings, so hiring software can read it. Same data as the page above.
const R = C.resume;
const host = (u) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "").replace(".", "<wbr>."); // a long address breaks before its first dot
const block = (title, body) => `<section><h2>${h(title)}</h2>${body}</section>`;
const item = (title, right, sub, rest = "") => `<div class="item"><div class="line"><h3>${h(title)}</h3><p>${h(right)}</p></div>${sub ? `<p class="sub">${h(sub)}</p>` : ""}${rest}</div>`;
const resume = `${head({ title: `${person.name}, Pharm.D: résumé`, description: R.headline + ". Karachi, open to full-time roles.", path: "/resume", styles: ["tokens.css", "resume.css"] })}
</head>
<body>
<header class="bar"><a href="/">Back to the portfolio</a>${HAS_PDF ? link("Download PDF", PDF, "btn go") : ""}</header>
<main class="sheet">${whole(`
<h1>${h(person.name)}</h1>
<p class="role">${h(R.headline)}</p>
<ul class="reach" role="list"><li>${h(person.city)}</li><li><a href="tel:${person.phone.replace(/\s/g, "")}">${h(person.phone)}</a></li><li><a href="mailto:${esc(person.email)}">${h(person.email)}</a></li><li><a href="${URL_}/">${host(URL_)}</a></li>${person.links.slice(0, 2).map((l) => `<li><a href="${l.url}">${host(l.url)}</a></li>`).join("")}</ul>
<p class="now">${[H.open.replace(/\.$/, ""), R.registration, person.availableFrom && `Available from ${person.availableFrom}`, person.relocation].filter(Boolean).map((x) => `${h(x)}.`).join(" ")}</p>
${block("Summary", `<p>${h(R.summary)}</p>`)}
${block("Experience", E.items.map((x) => item(x.role, x.when, x.org, list(x.points))).join(""))}
${block("Projects", `<ul>${builds.map((b) => `<li><b>${h(b.name)}</b> (${h(b.stage)}). ${h(b.line)}${b.url ? ` <a href="${b.url}">${host(b.url)}</a>` : ""}</li>`).join("")}</ul>`)}
${block("Education", T.degrees.map((g) => item(g.name, g.when, [g.org, g.cgpa ? `CGPA ${g.cgpa}` : "", g.note].filter(Boolean).join(". "))).join(""))}
${block("Certificates", `<ul>${T.certificates.map((c) => `<li>${h(c.name)} (${h(c.org)}, ${h(c.when)})</li>`).join("")}</ul>`)}
${block("Skills", R.skills.map(([k, v]) => `<p><b>${h(k)}:</b> ${h(v)}</p>`).join(""))}
${block("Tools", T.tools.map(([k, v]) => `<p><b>${h(k)}:</b> ${h(v)}</p>`).join(""))}`)}
</main>
</body>
</html>
`;

const lost = `${head({ title: `Page not found: ${person.name}`, index: false, styles: ["tokens.css", "site.css"] })}
</head>
<body class="lost"><main class="wrap"><h1>That page is not here.</h1><p>The link may be old. Everything is on the home page.</p><div class="acts">${link("Go to the home page", "/", "btn go")}${link("Read my résumé", "/resume", "btn")}</div></main></body>
</html>
`;

// ---------- write dist
rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, "resume"), { recursive: true });
cpSync(join(ROOT, "public"), OUT, { recursive: true });
const write = (name, text) => writeFileSync(join(OUT, name), text);
for (const f of ["main.js", "light.js"]) write(f, read("src", f));
write("index.html", home);
write("resume/index.html", resume);
write("404.html", lost);
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${URL_}/</loc><lastmod>${site.updated}</lastmod></url>
  <url><loc>${URL_}/resume</loc><lastmod>${site.updated}</lastmod></url>
</urlset>
`);
write("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${URL_}/sitemap.xml\n`);
write("llms.txt", `# ${person.name}

> ${plain(site.description)}

${plain(H.lede)}

## Work
${K ? `- ${K.name} (${K.label}): ${plain(K.line)} ${K.note}\n` : ""}${builds.map((b) => `- ${b.name} (${b.stage}): ${plain(b.line)}${b.evidence ? ` Evidence: ${plain(b.evidence)} Limits: ${plain(b.limits)}` : ""}${b.url ? ` ${b.url}` : ""}`).join("\n")}

## Experience
${E.items.map((x) => `- ${x.role}, ${x.org} (${x.when}): ${x.points.join(" ")}`).join("\n")}

## Education
${T.degrees.map((g) => `- ${g.name}, ${g.org}. ${when(g).join(". ")}`).join("\n")}
${T.certificates.map((c) => `- ${c.name} (${c.org}, ${c.when})`).join("\n")}

## Contact
- Email: ${person.email}
- Phone and WhatsApp: ${person.phone}
${person.links.map((l) => `- ${l.label}: ${l.url}`).join("\n")}
- Résumé: ${URL_}/resume
`);
write("site.webmanifest", JSON.stringify({ name: person.name, short_name: "Uzair", start_url: "/", display: "browser", background_color: site.themeColor, theme_color: site.themeColor, icons: [{ src: "/favicon.svg", sizes: "any", type: "image/svg+xml" }, { src: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }] }, null, 2));

const left = [home, resume, lost].flatMap((p) => p.match(/\{(builds|health|more)\}/gi) || []);
if (left.length) throw new Error(`unfilled counts: ${left}`);
console.log(`built dist/ (${COUNT.builds} builds, ${COUNT.health} for health; home page ${(home.length / 1024).toFixed(0)} KB)`);
