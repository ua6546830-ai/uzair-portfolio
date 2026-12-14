// Builds the static site: content/site.json + src/ + public/  ->  dist/
// node scripts/build.mjs        (no dependencies; Node 18+)
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "dist");
const C = JSON.parse(readFileSync(join(ROOT, "content/site.json"), "utf8"));
const { site, person } = C;
// The public address: SITE_URL if set, else Vercel's production domain (set automatically at build time), else site.url.
// This keeps share previews (WhatsApp, LinkedIn, X) and the canonical link pointing at the real site.
const URL_ = (process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : site.url)).replace(/\/$/, "");
const HAS_PDF = existsSync(join(ROOT, "public", "uzair-ahmad-resume.pdf"));

// text helpers: h() escapes; rich() also allows <em> for the italic accent phrase
const h = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const rich = (s = "") => h(s).replace(/&lt;(\/?)em&gt;/g, "<$1em>");
const plain = (s = "") => String(s).replace(/<[^>]+>/g, "");
const ext = (u) => /^https?:/.test(u) ? ' target="_blank" rel="noopener"' : "";
const btn = (b, kind) => `<a class="btn ${kind}" href="${h(b.href)}"${ext(b.href)}>${h(b.label)}</a>`;
const label = (s) => `<p class="label">${h(s)}</p>`;
const rows = (list) => list.map(([a, b, c]) => `<li class="row"><span class="row-k">${h(a)}</span><span class="row-d">${h(b)}</span><span class="row-v">${h(c)}</span></li>`).join("");
const facts = (list) => `<dl class="facts">${list.map(([k, v]) => `<div><dt>${h(k)}</dt><dd>${h(v)}</dd></div>`).join("")}</dl>`;
const letters = (w) => [...w].map((c) => `<span>${c === " " ? "&nbsp;" : h(c)}</span>`).join("");

// outline icons (lucide geometry), drawn in currentColor
const ICON = {
  top: '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
  work: '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
  LinkedIn: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/>',
  GitHub: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
  Instagram: '<rect width="20" height="20" x="2" y="2" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><path d="M17.5 6.5h.01"/>',
  WhatsApp: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"/>',
  Resume: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M12 18v-6"/><path d="m9 15 3 3 3-3"/>',
  SoundOn: '<path d="M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6A1.4 1.4 0 0 1 5.4 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.4 3.4a.7.7 0 0 0 1.2-.5z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.4 18.4a9 9 0 0 0 0-12.8"/>',
  SoundOff: '<path d="M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6A1.4 1.4 0 0 1 5.4 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.4 3.4a.7.7 0 0 0 1.2-.5z"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/>',
  Email: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
};
const icon = (k, s = 22) => !ICON[k] ? "" : `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
const CROSS = '<svg viewBox="0 0 64 64" width="20" height="20" aria-hidden="true"><path d="M24 8h16v16h16v16H40v16H24V40H8V24h16z" fill="currentColor"/></svg>';

const NAV = [["About", "#about"], ["Work", "#work"], ["Experience", "#experience"], ["Education", "#education"], ["Contact", "#contact"]];
const nav = `
<header class="nav" id="top">
  <div class="wrap nav-in">
    <a class="brand" href="#top" aria-label="${h(person.name)}, back to top"><span class="pill-logo">${CROSS}</span><span class="brand-t">${h(person.name)}<i>.</i></span></a>
    <nav class="pillnav" aria-label="Sections"><ul>${NAV.map(([t, u]) => `<li><a class="pill" href="${u}" data-sec="${u}"><span class="pill-c" aria-hidden="true"></span><span class="pill-s"><span class="pill-l">${t}</span><span class="pill-h" aria-hidden="true">${t}</span></span></a></li>`).join("")}</ul></nav>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu">Menu</button>
    <nav id="menu" class="menu" aria-label="Main">
      ${NAV.map(([t, u]) => `<a href="${u}">${t}</a>`).join("")}
      <a class="btn solid sm" href="mailto:${h(person.email)}">Email me</a>
    </nav>
    <div class="nav-r"><button type="button" class="snd" aria-pressed="false" aria-label="Sound effects"><span class="snd-off">${icon("SoundOff", 16)}</span><span class="snd-on">${icon("SoundOn", 16)}</span><span class="snd-t">Sound</span></button>
    <a class="btn solid sm nav-cta" href="mailto:${h(person.email)}">Email me</a></div>
  </div>
  <span class="progress" aria-hidden="true"></span>
</header>`;

const hero = `
<section class="hero" aria-labelledby="hero-h">
  <div class="wrap hero-in">
    <div class="hero-copy">
      <p class="status"><span class="pulse" aria-hidden="true"></span>${h(C.hero.status)}</p>
      ${label(C.hero.kicker)}
      <h1 id="hero-h">${rich(C.hero.headline)}</h1>
      <p class="lede">${h(C.hero.lede)}</p>
      <div class="actions">${btn(C.hero.primary, "solid")}${btn(C.hero.secondary, "line")}</div>
      <p class="readout"><span>Karachi</span><i aria-hidden="true"></i><span><time data-clock>PKT</time> local time</span><i aria-hidden="true"></i><span>UTC+5</span></p>
    </div>
    <ul class="specs">${C.hero.specs.map(([k, v]) => `<li><span>${h(k)}</span><b>${h(v)}</b></li>`).join("")}</ul>
  </div>
  <div class="wordmark hero-mark" aria-hidden="true">${letters(person.wordmark)}</div>
</section>`;

const tick = (C.ticker || []).map((t, i) => `<span class="${i % 2 ? "t-it" : "t-st"}">${h(t)}</span><span class="t-star">✦</span>`).join("");
const ticker = `
<div class="ticker" aria-hidden="true"><div class="t-lane"><div class="t-run">${tick}</div><div class="t-run">${tick}</div></div></div>`;

const argument = `
<section class="sec argument" id="about" aria-labelledby="arg-h">
  <div class="wrap split">
    <div class="split-a">
      ${label(C.argument.label)}
      <h2 id="arg-h">${rich(C.argument.heading)}</h2>
      <p class="lede">${h(C.argument.lede)}</p>
    </div>
    <ul class="rows split-b" data-reveal>${rows(C.argument.rows)}</ul>
  </div>
</section>`;


const featured = C.featured.map((p, i) => `
  <article class="feat${i % 2 ? " flip" : ""}" id="${h(p.id)}" data-reveal>
    <a class="shot" href="${h(p.url)}" target="_blank" rel="noopener" aria-label="Open ${h(p.name)}">
      <img src="/img/${h(p.img)}.webp" srcset="/img/${h(p.img)}-sm.webp 800w, /img/${h(p.img)}.webp 1440w" sizes="(max-width: 900px) 100vw, 56vw" alt="${h(p.name)} home screen" width="1440" height="900" loading="lazy" decoding="async">
    </a>
    <div class="feat-copy">
      <p class="label"><span class="num">0${i + 1}</span> ${h(p.kind)}</p>
      <h3>${h(p.name)}</h3>
      <p class="tagline">${h(p.line)}</p>
      <p class="body">${h(p.body)}</p>
      ${facts(p.facts)}
      <a class="go" href="${h(p.url)}" target="_blank" rel="noopener">Open ${h(p.name)} <span aria-hidden="true">↗</span></a>
    </div>
  </article>`).join("");

const S = C.samjha;
const samjha = `
  <article class="feat samjha flip" id="samjha" data-reveal>
    <figure class="tilt phone-tilt" data-tilt data-caption="Samjha Rx · live at samjha-rx.vercel.app"><div class="tilt-in"><div class="phone-shot"><img src="/img/samjha.webp" alt="Samjha Rx home screen with a handwritten slip being decoded" width="860" height="1864" loading="lazy" decoding="async"></div></div><figcaption class="tilt-tip" aria-hidden="true"></figcaption></figure>
    <div class="feat-copy">
      <p class="label"><span class="num">0${C.featured.length + 1}</span> ${h(S.kind)}</p>
      <h3>${h(S.name)}</h3>
      <p class="tagline">${h(S.line)}</p>
      <p class="body">${h(S.body)}</p>
      ${facts(S.facts)}
      <a class="go" href="${h(S.url)}" target="_blank" rel="noopener">Open ${h(S.name)} <span aria-hidden="true">↗</span></a>
    </div>
  </article>`;

const work = `
<section class="sec work" id="work" aria-labelledby="work-h">
  <div class="wrap">
    <div class="sec-head">
      ${label("Selected work")}
      <h2 id="work-h">Six clinical tools, <em>built end to end</em>.</h2>
    </div>
    ${featured}
    ${samjha}
  </div>
</section>
<section class="sec more" id="more" aria-labelledby="more-h">
  <div class="wrap">
    <div class="sec-head">
      ${label("More builds")}
      <h2 id="more-h">Wellness, education, hospitality and <em>AI tools</em>.</h2>
    </div>
    <ol class="plist" data-plist data-stagger>${C.more.map((m, i) => `
      <li><a class="prow" href="${h(m.url)}" target="_blank" rel="noopener">
        <span class="p-n">${String(i + 6).padStart(2, "0")}</span>
        <span class="p-t"><b>${h(m.name)}</b><small>${h(m.kind)}</small></span>
        <span class="p-d">${h(m.line)}</span>
        <span class="p-img" aria-hidden="true"><img src="/img/${h(m.img)}-sm.webp" alt="" width="1440" height="900" loading="lazy" decoding="async"></span>
        <span class="p-go" aria-hidden="true">↗</span>
      </a></li>`).join("")}
    </ol>
  </div>
  <div class="view-dot" aria-hidden="true">View <span>↗</span></div>
</section>`;


const E = C.experience;
const experience = `
<section class="sec experience" id="experience" aria-labelledby="exp-h">
  <div class="wrap">
    <div class="exp-grid">
    <div>
    <div class="sec-head">${label(E.label)}<h2 id="exp-h">${rich(E.heading)}</h2></div>
    <ol class="timeline" data-stagger>${E.items.map((x) => `
      <li><span class="when">${h(x.when)}</span>
        <div><h3>${h(x.role)}</h3><p class="org">${h(x.org)}</p><ul>${x.points.map((p) => `<li>${h(p)}</li>`).join("")}</ul></div></li>`).join("")}
    </ol>
    </div>
    <aside class="exp-side"><figure class="tilt portrait-tilt" data-tilt data-caption="${h(person.name)} · ${h(person.city)}"><div class="tilt-in"><img src="/img/portrait.webp" alt="Portrait of ${h(person.name)}" width="900" height="900" loading="lazy" decoding="async"><span class="tilt-badge">Pharm.D · Karachi</span></div><figcaption class="tilt-tip" aria-hidden="true"></figcaption></figure></aside>
    </div>
    <div class="brand-proj">${label(C.brandProjects.label)}<ul class="rows">${rows(C.brandProjects.items)}</ul></div>
  </div>
</section>`;

const W_ = C.wall;
const wall = `
<section class="sec wall" id="field" aria-labelledby="wall-h">
  <div class="wrap">
    <div class="sec-head">${label(W_.label)}<h2 id="wall-h">${rich(W_.heading)}</h2></div>
    <div class="masonry" data-masonry>${W_.items.map((it, i) => `<${it.url ? `a href="${h(it.url)}" target="_blank" rel="noopener"` : "div"} class="m-item" data-h="${it.h}" style="--i:${i}"><img src="/img/${h(it.img)}.webp" alt="${h(it.title)}" loading="lazy" decoding="async"><span class="m-tint" aria-hidden="true"></span><span class="m-cap">${h(it.title)}</span></${it.url ? "a" : "div"}>`).join("")}</div>
  </div>
</section>`;

const ED = C.education;
const education = `
<section class="sec education" id="education" aria-labelledby="edu-h">
  <div class="wrap">
    <div class="edu-head"><div class="sec-head">${label(ED.label)}<h2 id="edu-h">${rich(ED.heading)}</h2></div>
    <div class="folders">${ED.folders.map((f) => `<button type="button" class="folder" style="--fc:${h(f.color)}" aria-expanded="false" aria-label="${h(f.label)}: ${f.papers.map(h).join(", ")}"><span class="f-back"><span class="f-tab"></span>${f.papers.map((pp, i) => `<span class="paper p${i}">${h(pp)}</span>`).join("")}<span class="flap fl"></span><span class="flap fr"><b>${h(f.label)}</b></span></span></button>`).join("")}</div></div>
    <ul class="measures" data-stagger>${ED.rows.map(([a, b, fig, note]) => `<li><span class="m-t"><b>${h(a)}</b><small>${h(b)}</small></span><span class="m-n">${h(note)}</span><span class="m-f">${h(fig)}</span></li>`).join("")}</ul>
  </div>
</section>`;

const PA = C.paths;
const paths = `
<section class="sec paths" id="paths" aria-labelledby="paths-h">
  <div class="wrap">
    <div class="sec-head">${label(PA.label)}<h2 id="paths-h">${rich(PA.heading)}</h2></div>
    <div class="path-grid">${PA.cards.map((c, i) => `
      <div class="path-par" data-par="${i ? -1 : 1}"><article class="path p${i}" data-reveal>
        <div class="path-top"><span class="path-ic" aria-hidden="true">${i ? "↗" : "✚"}</span><span class="path-tag">${h(c.tag)}</span></div>
        <div><h3>${h(c.title)}</h3><p>${h(c.body)}</p></div>
        <div class="path-links">${c.links.filter(([, u]) => u !== "/uzair-ahmad-resume.pdf" || HAS_PDF).map(([l, u]) => `<a href="${h(u)}"${ext(u)}${u.endsWith(".pdf") ? " download" : ""}>${h(l)} <span aria-hidden="true">→</span></a>`).join("")}</div>
      </article></div>`).join("")}
    </div>
  </div>
</section>`;

const AURORA = `<div class="aurora" aria-hidden="true"><span class="a1"></span><span class="a2"></span><span class="a3"></span>
  <svg class="face" viewBox="0 0 200 200" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M58 74 C66 56 86 54 94 66"/><path d="M110 66 C118 54 138 56 146 74"/>
    <circle cx="78" cy="92" r="4.6" fill="#fff" stroke="none"/><circle cx="126" cy="92" r="4.6" fill="#fff" stroke="none"/>
    <path d="M104 84 L98 124 L112 124"/><path d="M86 146 L118 146"/></svg></div>`;
const faq = `
<section class="sec faq" aria-labelledby="faq-h">
  <div class="wrap">
    <div class="glow-card" data-glow>
      <span class="gc-border" aria-hidden="true"></span><span class="gc-bg" aria-hidden="true"></span><span class="gc-glow" aria-hidden="true"></span>
      <div class="gc-in split">
        <div class="split-a">${AURORA}${label(C.faq.label)}<h2 id="faq-h">${rich(C.faq.heading)}</h2><p class="lede">${h(C.faq.assistant)}</p></div>
        <div class="split-b acc">${C.faq.items.map(([q, a]) => `<details><summary>${h(q)}<span class="plus" aria-hidden="true"></span></summary><div class="acc-b"><p>${h(a)}</p></div></details>`).join("")}</div>
      </div>
    </div>
  </div>
</section>`;

const ASK = C.ask;
const buddy = (open = true) => `
<div class="buddy" data-buddy${open ? "" : ' data-static'}>
  <div class="ask" id="ask" role="dialog" aria-modal="false" aria-labelledby="ask-h" hidden>
    <div class="ask-top"><img src="/img/buddy-wave.webp" alt="" width="54" height="80"><div><p id="ask-h">Ask Uzair</p><small><span class="pulse" aria-hidden="true"></span>Answers from this site</small></div><button type="button" class="ask-x" aria-label="Close">×</button></div>
    <div class="ask-log" aria-live="polite"><p class="msg in">${h(ASK.greeting)}</p></div>
    <div class="ask-q">${ASK.items.map(([q], i) => `<button type="button" data-q="${i}">${h(q)}</button>`).join("")}</div>
    <div class="ask-links">${person.links.map((l) => `<a href="${h(l.url)}"${ext(l.url)} aria-label="${h(l.label)}">${icon(l.label, 18)}</a>`).join("")}<a href="/resume/" aria-label="Résumé">${icon("Resume", 18)}</a></div>
    <script type="application/json" id="ask-data">${JSON.stringify(ASK.items).replace(/</g, "\\u003c")}</script>
  </div>
  <button type="button" class="buddy-btn" aria-expanded="false" aria-controls="ask"><span class="buddy-say">Ask Uzair</span><img class="buddy-img" src="/img/buddy-master.webp" alt="" width="130" height="320"><span class="sr">Open Ask Uzair</span></button>
</div>`;
const close = `
<footer class="close" id="contact">
  <div class="wrap">
    <div class="close-in">
      <div><h2>${rich(C.close.heading)}</h2><p class="fine">${h(C.close.fine)}</p>
        <a class="big-mail" href="mailto:${h(person.email)}">${h(person.email)}</a></div>
      <div class="actions"><a class="beam" href="${h(C.close.primary.href)}"><span class="beam-ring" aria-hidden="true"></span><span class="beam-in" aria-hidden="true"></span><span class="beam-t">${h(C.close.primary.label)} <span aria-hidden="true">→</span></span></a>${btn(C.close.secondary, "line inv")}</div>
    </div>
    <div class="cv" id="resume">
      <div class="cv-k">${icon("Resume", 26)}<div><b>Résumé</b><small>One page, ATS-friendly, always current with this site</small></div></div>
      <div class="cv-a"><a class="btn line inv" href="/resume/">Read online</a>${HAS_PDF ? `<a class="btn solid inv" href="/uzair-ahmad-resume.pdf" download>Download PDF</a>` : ""}</div>
    </div>
    <ul class="contact-rows" data-stagger>${person.links.map((l) => `<li><a href="${h(l.url)}"${ext(l.url)}><span>${h(l.label)}</span><b>${h(l.handle)}</b><i aria-hidden="true">↗</i></a></li>`).join("")}</ul>
    <div class="foot"><span class="status inv"><span class="pulse" aria-hidden="true"></span>${h(C.hero.status)}</span><span>© ${new Date().getFullYear()} ${h(person.name)} · ${h(person.city)}</span><a href="#top">Back to top ↑</a></div>
  </div>
  <div class="mega" aria-hidden="true"><div class="mega-lane"><span>${h(person.wordmark)}</span><span>${h(person.wordmark)}</span></div></div>
</footer>`;

// structured data for search engines and AI answer engines
const ld = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Person", "@id": `${URL_}/#person`, name: person.name, url: URL_, email: `mailto:${person.email}`, telephone: person.phone,
      jobTitle: "Pharm.D candidate, pharma brand strategist and health-tech builder",
      address: { "@type": "PostalAddress", addressLocality: "Karachi", addressCountry: "PK" },
      alumniOf: [{ "@type": "CollegeOrUniversity", name: "Federal Urdu University of Arts, Science and Technology (FUUAST)" }, { "@type": "CollegeOrUniversity", name: "Institute of Business Administration (IBA) Karachi" }],
      knowsAbout: ["Pharmaceutical marketing", "Brand planning", "Antimicrobial stewardship", "Digital health", "Clinical pharmacy", "Social media marketing", "Generative AI"],
      sameAs: person.links.filter((l) => /^https/.test(l.url)).map((l) => l.url), image: `${URL_}/img/portrait.webp` },
    { "@type": "ProfilePage", "@id": `${URL_}/#profile`, url: `${URL_}/`, name: site.title, description: site.description, inLanguage: site.lang, dateModified: site.updated, mainEntity: { "@id": `${URL_}/#person` } },
    { "@type": "FAQPage", "@id": `${URL_}/#faq`, mainEntity: C.faq.items.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    { "@type": "WebSite", "@id": `${URL_}/#site`, url: URL_, name: person.name, inLanguage: site.lang, publisher: { "@id": `${URL_}/#person` } },
    { "@type": "ItemList", name: "Products by Uzair Ahmad", itemListElement: [...C.featured.map((p) => ({ name: p.name, url: p.url, d: p.line })), ...C.more.map((m) => ({ name: m.name, url: m.url, d: m.line }))]
      .map((p, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "SoftwareApplication", name: p.name, url: p.url, description: p.d, applicationCategory: "WebApplication", operatingSystem: "Web", author: { "@id": `${URL_}/#person` } } })) },
  ],
};

const page = `<!doctype html>
<html lang="${h(site.lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${h(site.title)}</title>
<meta name="description" content="${h(site.description)}">
<link rel="canonical" href="${URL_}/">
<meta name="theme-color" content="${h(site.themeColor)}">
<meta name="author" content="${h(person.name)}">
<meta property="og:type" content="profile">
<meta property="og:title" content="${h(site.title)}">
<meta property="og:description" content="${h(site.description)}">
<meta property="og:url" content="${URL_}/">
<meta property="og:image" content="${URL_}/og.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:site_name" content="${h(person.name)}">
<meta property="og:locale" content="en_GB">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:alt" content="${h(person.name)}: Pharm.D, pharma brand strategist and health-tech builder, Karachi">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${h(site.title)}">
<meta name="twitter:description" content="${h(site.description)}">
<meta name="twitter:image" content="${URL_}/og.jpg">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/fonts/newsreader-latin-500-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/courier-prime-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/styles.css">
<script>if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion')</script>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="gridlines" aria-hidden="true"><div class="wrap"><span></span></div></div>
${nav}
<img class="traveller" src="/img/mascot-master.webp" alt="" width="366" height="900" aria-hidden="true">
<main id="main">
${hero}
${ticker}
${argument}
${work}
${experience}
${wall}
${education}
${paths}
${faq}
</main>
${close}
${buddy()}
<nav class="dock" aria-label="Quick contact" data-dock>
  <div class="dock-panel">
    <a class="dock-i" href="#top" aria-label="Back to top">${icon("top")}<span class="dock-tip">Top</span></a>
    <a class="dock-i" href="#work" aria-label="Work">${icon("work")}<span class="dock-tip">Work</span></a>
    ${person.links.map((l) => `<a class="dock-i" href="${h(l.url)}"${ext(l.url)} aria-label="${h(l.label)}">${icon(l.label)}<span class="dock-tip">${h(l.label)}</span></a>`).join("")}
  </div>
</nav>
<div class="grain" aria-hidden="true"></div>
<script src="/main.js" defer></script>
<script src="/components.js" defer></script>
</body>
</html>
`;


// ---------- résumé: one ATS-friendly page built from the same content (single column, real text, standard headings)
const RS = C.resume;
const degrees = ED.rows.slice(0, 3), certs = ED.rows.slice(3);
const host = (u) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
const resumeHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${h(person.name)} · Résumé · Pharm.D, Pharma Brand Strategist, Health-Tech Builder</title>
<meta name="description" content="Résumé of ${h(person.name)}: final-year Pharm.D (FUUAST, CGPA 3.7), IBA Karachi brand management diploma, pharma brand planning, healthcare digital marketing and clinical software.">
<link rel="canonical" href="${URL_}/resume/">
<meta property="og:type" content="profile"><meta property="og:title" content="${h(person.name)} · Résumé"><meta property="og:description" content="Pharm.D (FUUAST, CGPA 3.7), IBA brand management diploma, pharma brand planning and clinical software.">
<meta property="og:url" content="${URL_}/resume/"><meta property="og:image" content="${URL_}/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="author" content="${h(person.name)}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>
@font-face { font-family: "Newsreader"; src: url("/fonts/newsreader-latin-500-normal.woff2") format("woff2"); font-weight: 500; font-display: swap; }
:root { --ink: #141C2B; --ink2: #3d4657; --blue: #2346C9; --rule: #d9d3c7; --bg: #EFE9DD; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { background: var(--bg); color: var(--ink); font: 400 14px/1.55 "Helvetica Neue", Arial, sans-serif; }
.bar { position: sticky; top: 0; z-index: 2; display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 12px max(16px, calc(50% - 420px)); background: rgba(239,233,221,.92); backdrop-filter: blur(8px); border-bottom: 1px solid var(--rule); font: 700 11px/1 "Courier New", monospace; letter-spacing: .14em; text-transform: uppercase; }
.bar a { color: var(--ink); text-decoration: none; }
.bar .acts { display: flex; gap: 8px; }
.bar .b { display: inline-flex; align-items: center; min-height: 38px; padding: 0 14px; border: 1px solid var(--ink); background: transparent; color: var(--ink); font: inherit; letter-spacing: inherit; cursor: pointer; }
.bar .b.solid { background: var(--ink); color: #fff; }
.sheet { max-width: 840px; margin: 28px auto 80px; background: #fff; padding: 52px 56px; box-shadow: 0 30px 60px -40px rgba(20,28,43,.5); }
h1 { font: 500 38px/1.05 "Newsreader", Georgia, serif; letter-spacing: -.01em; }
.role { margin-top: 6px; font-weight: 700; color: var(--blue); }
.contact { margin-top: 10px; color: var(--ink2); font-size: 13px; }
.contact a { color: inherit; }
h2 { margin-top: 24px; padding-bottom: 4px; border-bottom: 1.5px solid var(--ink); font: 700 13px/1.3 "Helvetica Neue", Arial, sans-serif; letter-spacing: 0; text-transform: uppercase; }
h3 { font-size: 14.5px; font-weight: 700; }
.item { margin-top: 12px; break-inside: avoid; }
.meta { display: flex; justify-content: space-between; gap: 16px; color: var(--ink2); font-size: 13px; }
.meta span:last-child { white-space: nowrap; }
ul { margin: 5px 0 0 18px; } li { margin-top: 2px; }
p.sum { margin-top: 10px; }
.skills p { margin-top: 6px; }
.skills b, .proj b { font-weight: 700; }
a { color: var(--blue); }
.back { position: fixed; right: 18px; bottom: 16px; display: flex; align-items: flex-end; gap: 6px; text-decoration: none; color: var(--ink); font: 700 11px/1 "Courier New", monospace; letter-spacing: .12em; text-transform: uppercase; }
.back span { padding: 8px 10px; background: #fff; border: 1px solid var(--ink); margin-bottom: 30px; }
.back img { height: 110px; width: auto; animation: bob 3s ease-in-out infinite; }
@keyframes bob { 50% { transform: translateY(-6px); } }
@view-transition { navigation: auto; }
::view-transition-old(root) { animation: vo .35s cubic-bezier(.16,1,.3,1) both; } ::view-transition-new(root) { animation: vi .55s cubic-bezier(.16,1,.3,1) both; }
@keyframes vo { to { opacity: 0; transform: translateY(-12px); } } @keyframes vi { from { opacity: 0; transform: translateY(16px); } }
@media (prefers-reduced-motion: reduce) { .back img { animation: none; } ::view-transition-old(root), ::view-transition-new(root) { animation: none; } }
@media (max-width: 640px) { .sheet { margin: 0; padding: 28px 20px 120px; box-shadow: none; } .meta { flex-direction: column; gap: 0; } .bar .hide-s { display: none; } h1 { font-size: 32px; } .back img { height: 80px; } }
@page { size: A4; margin: 11mm 13mm; }
@media print { body { background: #fff; font-size: 9.6pt; line-height: 1.38; } h1 { font-size: 26pt; } h3 { font-size: 10pt; } .meta, .contact { font-size: 9pt; } ul { margin-top: 2px; } li { margin-top: 0; } .bar, .back { display: none; } .sheet { margin: 0; padding: 0; box-shadow: none; max-width: none; } a { color: inherit; text-decoration: none; } h2 { margin-top: 10px; font-size: 10pt; } .item { margin-top: 5px; } p.sum, .skills p { margin-top: 4px; } }
</style>
</head>
<body>
<div class="bar"><a href="/">← Portfolio</a><div class="acts">${HAS_PDF ? `<a class="b solid" href="/uzair-ahmad-resume.pdf" download>Download PDF</a>` : ""}<button class="b hide-s" type="button" onclick="print()">Print</button></div></div>
<main class="sheet">
<header>
<h1>${h(person.name)}</h1>
<p class="role">${h(RS.headline)}</p>
<p class="contact">${h(person.city)} · <a href="tel:${person.phone.replace(/\s/g, "")}">${h(person.phone)}</a> · <a href="mailto:${h(person.email)}">${h(person.email)}</a><br>
<a href="https://www.linkedin.com/in/uzairahmad02">linkedin.com/in/uzairahmad02</a> · <a href="https://github.com/ua6546830-ai">github.com/ua6546830-ai</a> · <a href="${URL_}/">${host(URL_)}</a></p>
</header>

<section><h2>Summary</h2><p class="sum">${h(RS.summary)}</p></section>

<section><h2>Experience</h2>${E.items.map((x) => `
<div class="item"><div class="meta"><h3>${h(x.role)}</h3><span>${h(x.when)}</span></div><div class="meta"><span>${h(x.org)}</span></div>
<ul>${x.points.map((pt) => `<li>${h(pt)}</li>`).join("")}</ul></div>`).join("")}
</section>

<section><h2>Products and Projects</h2><ul class="proj">${[...C.featured.map((pp) => `<li><b>${h(pp.name)}</b> (${h(pp.kind)}): ${h(pp.body.split(". ")[0].replace(/\.$/, ""))}. ${host(pp.url)}</li>`), `<li><b>${h(S.name)}</b> (${h(S.kind)}): ${h(S.body.split(". ")[0])}. ${host(S.url)}</li>`, ...C.more.map((m) => `<li><b>${h(m.name)}</b> (${h(m.kind)}): ${h(m.line)} ${host(m.url)}</li>`)].join("")}</ul></section>

<section><h2>Brand Planning Projects</h2><ul>${C.brandProjects.items.map(([a, b, c]) => `<li><b>${h(a)}</b>: ${h(b)} (${h(c)})</li>`).join("")}</ul></section>

<section><h2>Education</h2>${degrees.map(([a, b, f, n]) => `
<div class="item"><div class="meta"><h3>${h(a)}</h3><span>${h(/^\d{4}$/.test(f) ? n : `CGPA ${f}`)}</span></div><div class="meta"><span>${h(b)}</span></div></div>`).join("")}
</section>

<section><h2>Certifications</h2><ul>${certs.map(([a, b, f, n]) => `<li>${h(a)}, ${h(b)} (${h(n === "Certificate" ? f : `${n}, ${f}`)})</li>`).join("")}</ul></section>

<section class="skills"><h2>Skills</h2>${RS.skills.map(([k, v]) => `<p><b>${h(k)}:</b> ${h(v)}</p>`).join("")}</section>
</main>
<a class="back" href="/?ask=1"><span>Ask Uzair</span><img src="/img/buddy-wave.webp" alt="" width="130" height="320"></a>
</body>
</html>`;

// ---------- write dist
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(join(ROOT, "public"), OUT, { recursive: true });
for (const f of readdirSync(join(ROOT, "src"))) cpSync(join(ROOT, "src", f), join(OUT, f));
writeFileSync(join(OUT, "index.html"), page);
mkdirSync(join(OUT, "resume"), { recursive: true });
writeFileSync(join(OUT, "resume", "index.html"), resumeHtml);

writeFileSync(join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url><loc>${URL_}/</loc><lastmod>${site.updated}</lastmod>
${C.featured.map((p) => `    <image:image><image:loc>${URL_}/img/${p.img}.webp</image:loc></image:image>`).join("\n")}
  </url>
  <url><loc>${URL_}/resume/</loc><lastmod>${site.updated}</lastmod></url>
</urlset>
`);
writeFileSync(join(OUT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${URL_}/sitemap.xml\n`);
writeFileSync(join(OUT, "llms.txt"), `# ${person.name}

> ${plain(site.description)}

${plain(C.argument.lede)}

## Products
${[...C.featured.map((p) => `- [${p.name}](${p.url}): ${p.kind}. ${p.line} ${p.body}`), `- [${S.name}](${S.url}): ${S.kind}. ${S.line} ${S.body}`, ...C.more.map((m) => `- [${m.name}](${m.url}): ${m.kind}. ${m.line}`)].join("\n")}

## Experience
${E.items.map((x) => `- ${x.role}, ${x.org} (${x.when}): ${x.points.join(" ")}`).join("\n")}

## Education
${ED.rows.map(([a, b, f, n]) => `- ${a}, ${b} (${n}${/^\d/.test(f) && f !== n ? `, ${f}` : ""})`).join("\n")}

## Résumé
- ${URL_}/resume/${HAS_PDF ? ` (PDF: ${URL_}/uzair-ahmad-resume.pdf)` : ""}

## Contact
- Phone and WhatsApp: ${person.phone}
${person.links.map((l) => `- ${l.label}: ${l.url.replace("mailto:", "")}`).join("\n")}
`);
writeFileSync(join(OUT, "site.webmanifest"), JSON.stringify({ name: person.name, short_name: "Uzair", start_url: "/", display: "browser", background_color: site.themeColor, theme_color: site.themeColor, icons: [{ src: "/favicon.svg", sizes: "any", type: "image/svg+xml" }] }, null, 2));
writeFileSync(join(OUT, "404.html"), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Page not found · ${h(person.name)}</title><meta name="robots" content="noindex"><link rel="stylesheet" href="/styles.css"></head><body class="nf"><main class="wrap"><p class="label">404</p><h1>This page is <em>not on file</em>.</h1><p class="lede">The link may be old. Everything lives on the home page.</p><div class="actions"><a class="btn solid" href="/">Go to the home page</a><a class="btn line" href="/resume/">Read the résumé</a></div></main>${buddy(false)}<script src="/components.js" defer></script></body></html>`);
console.log("built dist/ ·", (page.length / 1024).toFixed(1), "KB html");
