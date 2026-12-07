// Builds the static site: content/site.json + src/ + public/  ->  dist/
// node scripts/build.mjs        (no dependencies; Node 18+)
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "dist");
const C = JSON.parse(readFileSync(join(ROOT, "content/site.json"), "utf8"));
const { site, person } = C;
const URL_ = site.url.replace(/\/$/, "");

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

const nav = `
<header class="nav" id="top">
  <div class="wrap nav-in">
    <a class="brand" href="#top" aria-label="${h(person.name)}, back to top">${h(person.name)}<i>.</i></a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu">Menu</button>
    <nav id="menu" class="menu" aria-label="Main">
      <a href="#work">Work</a><a href="#experience">Experience</a><a href="#education">Education</a><a href="#contact">Contact</a>
      <a class="btn solid sm" href="mailto:${h(person.email)}">Email me</a>
    </nav>
  </div>
</header>`;

const hero = `
<section class="hero" aria-labelledby="hero-h">
  <div class="wrap hero-in">
    <div class="hero-copy">
      ${label(C.hero.kicker)}
      <h1 id="hero-h">${rich(C.hero.headline)}</h1>
      <p class="lede">${h(C.hero.lede)}</p>
      <div class="actions">${btn(C.hero.primary, "solid")}${btn(C.hero.secondary, "line")}</div>
    </div>
    <ul class="specs">${C.hero.specs.map(([k, v]) => `<li><span>${h(k)}</span><b>${h(v)}</b></li>`).join("")}</ul>
  </div>
  <div class="wordmark hero-mark" aria-hidden="true">${letters(person.wordmark)}</div>
</section>`;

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
      <img src="/img/${h(p.img)}.webp" alt="${h(p.name)} home screen" width="1440" height="900" loading="lazy" decoding="async">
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
    <div class="phone-shot"><img src="/img/samjha.webp" alt="Samjha Rx prescription confirmation screen" width="860" height="1864" loading="lazy" decoding="async"></div>
    <div class="feat-copy">
      <p class="label"><span class="num">05</span> ${h(S.kind)}</p>
      <h3>${h(S.name)}</h3>
      <p class="tagline">${h(S.line)}</p>
      <p class="body">${h(S.body)}</p>
      ${facts(S.facts)}
      <a class="go" href="mailto:${h(person.email)}?subject=Samjha%20Rx%20demo">Ask for a demo <span aria-hidden="true">→</span></a>
    </div>
  </article>`;

const work = `
<section class="sec work" id="work" aria-labelledby="work-h">
  <div class="wrap">
    <div class="sec-head">
      ${label("Selected work")}
      <h2 id="work-h">Five clinical tools, <em>built end to end</em>.</h2>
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
    <ol class="list">${C.more.map((m, i) => `
      <li><a class="list-row" href="${h(m.url)}" target="_blank" rel="noopener">
        <span class="thumb"><img src="/img/${h(m.img)}-sm.webp" alt="" width="480" height="300" loading="lazy" decoding="async"></span>
        <span class="list-n">${String(i + 6).padStart(2, "0")}</span>
        <span class="list-t"><b>${h(m.name)}</b><small>${h(m.kind)}</small></span>
        <span class="list-d">${h(m.line)}</span>
        <span class="list-go" aria-hidden="true">↗</span>
      </a></li>`).join("")}
    </ol>
  </div>
</section>`;

const D = C.demo;
const demo = `
<section class="sec demo" id="demo" aria-labelledby="demo-h">
  <div class="wrap">
    <div class="sec-head">
      ${label(D.label)}
      <h2 id="demo-h">${rich(D.heading)}</h2>
      <p class="lede">${h(D.lede)}</p>
    </div>
    <div class="picker" role="group" aria-label="Choose a product">
      ${D.variants.map((v, i) => `<button type="button" class="pick" data-v="${i}" aria-pressed="${i === 0}">${h(v.name)}</button>`).join("")}
    </div>
    <figure class="panel" data-reveal>
      <svg viewBox="0 0 600 240" role="img" aria-label="Signal drawn for the chosen product" preserveAspectRatio="xMidYMid meet">
        <g class="grid">${Array.from({ length: 11 }, (_, i) => `<line x1="${i * 60}" y1="0" x2="${i * 60}" y2="240"/>`).join("")}${Array.from({ length: 5 }, (_, i) => `<line x1="0" y1="${i * 60}" x2="600" y2="${i * 60}"/>`).join("")}</g>
        <path class="trace" d="${h(D.variants[0].path)}" stroke-width="${D.variants[0].width}"/>
      </svg>
    </figure>
    <dl class="facts demo-facts">${D.variants[0].facts.map(([k, v]) => `<div><dt>${h(k)}</dt><dd>${h(v)}</dd></div>`).join("")}</dl>
  </div>
  <script type="application/json" id="demo-data">${JSON.stringify(D.variants).replace(/</g, "\\u003c")}</script>
</section>`;

const steps = `
<section class="sec steps" aria-labelledby="steps-h">
  <div class="wrap">
    <div class="sec-head">${label(C.steps.label)}<h2 id="steps-h">${rich(C.steps.heading)}</h2></div>
    <ol class="step-list">${C.steps.items.map(([t, d], i) => `<li><span class="big">0${i + 1}</span><h3>${h(t)}</h3><p>${h(d)}</p></li>`).join("")}</ol>
  </div>
</section>`;

const E = C.experience;
const experience = `
<section class="sec experience" id="experience" aria-labelledby="exp-h">
  <div class="wrap">
    <div class="sec-head">${label(E.label)}<h2 id="exp-h">${rich(E.heading)}</h2></div>
    <ol class="timeline">${E.items.map((x) => `
      <li><span class="when">${h(x.when)}</span>
        <div><h3>${h(x.role)}</h3><p class="org">${h(x.org)}</p><ul>${x.points.map((p) => `<li>${h(p)}</li>`).join("")}</ul></div></li>`).join("")}
    </ol>
    <div class="brand-proj">${label(C.brandProjects.label)}<ul class="rows">${rows(C.brandProjects.items)}</ul></div>
  </div>
</section>`;

const ED = C.education;
const education = `
<section class="sec education" id="education" aria-labelledby="edu-h">
  <div class="wrap">
    <div class="sec-head">${label(ED.label)}<h2 id="edu-h">${rich(ED.heading)}</h2></div>
    <ul class="measures">${ED.rows.map(([a, b, fig, note]) => `<li><span class="m-t"><b>${h(a)}</b><small>${h(b)}</small></span><span class="m-n">${h(note)}</span><span class="m-f">${h(fig)}</span></li>`).join("")}</ul>
  </div>
</section>`;

const faq = `
<section class="sec faq" aria-labelledby="faq-h">
  <div class="wrap split">
    <div class="split-a">${label(C.faq.label)}<h2 id="faq-h">What people <em>usually ask</em>.</h2></div>
    <div class="split-b acc">${C.faq.items.map(([q, a]) => `<details><summary>${h(q)}<span class="plus" aria-hidden="true"></span></summary><div class="acc-b"><p>${h(a)}</p></div></details>`).join("")}</div>
  </div>
</section>`;

const close = `
<footer class="close" id="contact">
  <div class="wrap">
    <div class="close-in">
      <div><h2>${rich(C.close.heading)}</h2><p class="fine">${h(C.close.fine)}</p></div>
      <div class="actions">${btn(C.close.primary, "solid")}${btn(C.close.secondary, "line")}</div>
    </div>
    <ul class="contact-rows">${person.links.map((l) => `<li><a href="${h(l.url)}"${ext(l.url)}><span>${h(l.label)}</span><b>${h(l.handle)}</b><i aria-hidden="true">↗</i></a></li>`).join("")}</ul>
    <div class="foot"><span>© ${new Date().getFullYear()} ${h(person.name)} · ${h(person.city)}</span><span>Hand-built in HTML, CSS and JavaScript</span><a href="#top">Back to top ↑</a></div>
  </div>
  <div class="wordmark close-mark" aria-hidden="true">${letters(person.wordmark)}</div>
</footer>`;

// structured data for search engines and AI answer engines
const ld = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Person", "@id": `${URL_}/#person`, name: person.name, url: URL_, email: `mailto:${person.email}`,
      jobTitle: "Pharm.D candidate, pharma brand strategist and health-tech builder",
      address: { "@type": "PostalAddress", addressLocality: "Karachi", addressCountry: "PK" },
      alumniOf: [{ "@type": "CollegeOrUniversity", name: "Federal Urdu University of Arts, Science and Technology (FUUAST)" }, { "@type": "CollegeOrUniversity", name: "Institute of Business Administration (IBA) Karachi" }],
      knowsAbout: ["Pharmaceutical marketing", "Brand planning", "Antimicrobial stewardship", "Digital health", "Clinical pharmacy", "Social media marketing", "Generative AI"],
      sameAs: person.links.filter((l) => /^https/.test(l.url)).map((l) => l.url), image: `${URL_}/img/mascot-master.webp` },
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
<meta name="twitter:card" content="summary_large_image">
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
${nav}
<img class="traveller" src="/img/mascot-master.webp" alt="" width="366" height="900" aria-hidden="true">
<main id="main">
${hero}
${argument}
${work}
${demo}
${steps}
${experience}
${education}
${faq}
</main>
${close}
<div class="grain" aria-hidden="true"></div>
<script src="/main.js" defer></script>
</body>
</html>
`;

// ---------- write dist
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(join(ROOT, "public"), OUT, { recursive: true });
for (const f of readdirSync(join(ROOT, "src"))) cpSync(join(ROOT, "src", f), join(OUT, f));
writeFileSync(join(OUT, "index.html"), page);

writeFileSync(join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url><loc>${URL_}/</loc><lastmod>${site.updated}</lastmod>
${C.featured.map((p) => `    <image:image><image:loc>${URL_}/img/${p.img}.webp</image:loc></image:image>`).join("\n")}
  </url>
</urlset>
`);
writeFileSync(join(OUT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${URL_}/sitemap.xml\n`);
writeFileSync(join(OUT, "llms.txt"), `# ${person.name}

> ${plain(site.description)}

${plain(C.argument.lede)}

## Products
${[...C.featured.map((p) => `- [${p.name}](${p.url}): ${p.kind}. ${p.line} ${p.body}`), `- ${S.name} (mobile, demo on request): ${S.line} ${S.body}`, ...C.more.map((m) => `- [${m.name}](${m.url}): ${m.kind}. ${m.line}`)].join("\n")}

## Experience
${E.items.map((x) => `- ${x.role}, ${x.org} (${x.when}): ${x.points.join(" ")}`).join("\n")}

## Education
${ED.rows.map(([a, b, f, n]) => `- ${a}, ${b} (${n}${/^\d/.test(f) && f !== n ? `, ${f}` : ""})`).join("\n")}

## Contact
${person.links.map((l) => `- ${l.label}: ${l.url.replace("mailto:", "")}`).join("\n")}
`);
writeFileSync(join(OUT, "site.webmanifest"), JSON.stringify({ name: person.name, short_name: "Uzair", start_url: "/", display: "browser", background_color: site.themeColor, theme_color: site.themeColor, icons: [{ src: "/favicon.svg", sizes: "any", type: "image/svg+xml" }] }, null, 2));
writeFileSync(join(OUT, "404.html"), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Page not found · ${h(person.name)}</title><meta name="robots" content="noindex"><link rel="stylesheet" href="/styles.css"></head><body class="nf"><main class="wrap"><p class="label">404</p><h1>This page is <em>not on file</em>.</h1><p class="lede">The link may be old. Everything lives on the home page.</p><div class="actions"><a class="btn solid" href="/">Go to the home page</a></div></main></body></html>`);
console.log("built dist/ ·", (page.length / 1024).toFixed(1), "KB html");
