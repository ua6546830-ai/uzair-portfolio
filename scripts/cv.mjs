// The CV, from content/cv.json. web() is the first page of the site; paper() is the two-page A4 sheet that print.mjs saves as the PDF.
const HOSPITAL = '<svg class="ward" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21V6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5V21M2.5 21h19M12 8v6M9 11h6M10 21v-3.5h4V21"/></svg>';
// the real medal: a photo of its face on both sides of a gold disc, in front of its black stand, inside a glass case. It spins as you scroll to it, or when pressed
const trophy = (G, { h, img }) => `<div class="podium"><div class="gold"><button type="button" class="trophy" data-medal aria-label="${h(G.spin)}"><span class="case back"></span>${img("medal-stand", "")}<span class="disc">${Array.from({ length: 9 }, (_, i) => `<i style="--z:${i - 4}"></i>`).join("")}${img("medal-disc", "")}${img("medal-disc", "")}</span><span class="case"></span></button>
  <div class="gold-say"><h3>${h(G.name)}</h3><p class="first">${h(G.what)}</p><p class="when">${h(G.from)}</p></div><figure>${img("gold-day", G.photo)}</figure></div></div>`;
// drawings that move with the scroll, each in its own way. All of them are complete when nothing moves
const polar = (cx, cy, r, deg) => [cx + r * Math.cos(deg * Math.PI / 180), cy + r * Math.sin(deg * Math.PI / 180)].map((n) => n.toFixed(1));
const ART = {
  // AMR Pulse: bacteria back away from the antibiotic disc in the middle of the dish
  dish: () => `<svg class="petri" viewBox="0 0 200 200" aria-hidden="true"><circle class="agar" cx="100" cy="100" r="97"/>${Array.from({ length: 110 }, (_, i) => { const a = i * 137.508, r = 46 + 44 * Math.sqrt((i + .5) / 110), [x, y] = polar(100, 100, r, a), [nx, ny] = polar(0, 0, -(r * .62), a); return `<g transform="translate(${x} ${y})"><rect class="germ" style="--dx:${nx}px;--dy:${ny}px" x="-4" y="-1.6" width="8" height="3.200" rx="1.6" transform="rotate(${Math.round(i * 61 % 180)})"/></g>`; }).join("")}<circle class="abx" cx="100" cy="100" r="13"/></svg>`,
  // BP Passport: the needle climbs while the pulse draws itself
  pressure: (lit) => `<div class="set motif">${lit("cobalt")}<svg viewBox="0 0 400 300" aria-hidden="true"><g class="dial"><circle class="face" cx="200" cy="128" r="98"/>${Array.from({ length: 31 }, (_, i) => { const a = 150 + i * 8, [x1, y1] = polar(200, 128, 86, a), [x2, y2] = polar(200, 128, i % 5 ? 79 : 71, a); return `<path class="tick" d="M${x1} ${y1}L${x2} ${y2}"/>`; }).join("")}<g class="needle"><path d="M200 140V54"/></g><circle class="hub" cx="200" cy="128" r="8"/></g><path class="beat" pathLength="1" d="M0 262h92l10-14 12 14h20l9 9 15-62 17 76 11-23h44l11-14 13 14h20l9 9 15-62 17 76 11-23h74"/></svg></div>`,
  // AstraVitals: a capsule goes round the planet
  orbit: (lit) => `<div class="set motif">${lit("night")}<svg viewBox="0 0 400 300" aria-hidden="true">${Array.from({ length: 46 }, (_, i) => `<circle class="star" cx="${(i * 97.3) % 400 | 0}" cy="${(i * 61.7) % 300 | 0}" r="${i % 7 ? .8 : 1.7}"/>`).join("")}<g class="lean"><path class="path-dash" d="M60 150a140 46 0 0 1 280 0"/><circle class="planet" cx="200" cy="150" r="66"/><clipPath id="globe"><circle cx="200" cy="150" r="63"/></clipPath><g clip-path="url(#globe)"><path class="land" d="M110 130c30-20 60 6 90-8s60-12 90-2M110 166c30 14 60-10 90 4s60 12 90-4"/></g><path class="path-dash" d="M60 150a140 46 0 0 0 280 0"/><g class="craft"><rect x="-17" y="-9" width="34" height="18" rx="9"/><path d="M0-9h8a9 9 0 0 1 0 18H0z"/></g></g></svg></div>`,
};
const bold = (html) => html.replace(/&lt;(\/?)b&gt;/g, "<$1b>");
const BELT = (V) => [...new Map([...V.jobs, V.leader, ...V.education, ...V.certificates.flatMap((g) => g.items)].filter((x) => x.logo).map((x) => [x.logo, x])).values()];
const short = (u) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

export function web(V, { person, h, img, lit, link, sheet, pdf }) {
  const b = (s) => bold(h(s)), points = (x) => `<ul>${x.points.map((p) => `<li>${b(p)}</li>`).join("")}</ul>`;
  const tile = (x, cls = "") => `<span class="tile ${cls}" aria-hidden="true">${x.logo ? img(x.logo, "") : x.letters ? `<i>${h(x.letters)}</i>` : HOSPITAL}</span>`;
  const story = (x) => `<p class="story"><a href="/work/${x.story}">Read the story<span class="sr"> of ${h(x.role)}, ${h(x.org)}</span></a></p>`;
  // a number that counts up on screen; screen readers and search engines get the finished one
  const count = (n) => `<span class="sr">${h(n)}</span><span aria-hidden="true" data-count>${h(n)}</span>`;
  // each word of the headline rises out of its own line; the words stay plain text
  const rise = (t) => h(t).split(" ").map((w, i) => `<span class="up"><span style="--i:${i}">${w}</span></span>`).join(" ");
  const badge = (x) => `<li>${tile(x)}<div><h4>${h(x.name)}</h4><p>${h(x.org)}${x.when ? `<br>${h(x.when)}` : ""}</p></div></li>`;
  const P = V.paper, cols = 20, dots = Array.from({ length: P.of }, (_, i) => `<circle${i < P.found ? ' class="hit"' : ""} style="--t:${(i / P.of * 1.4).toFixed(2)}s;--dx:${Math.round(Math.sin(i * 12.9898) * 42)}px;--dy:${Math.round(Math.cos(i * 78.233) * 26)}px" cx="${i % cols * 10 + 5}" cy="${Math.floor(i / cols) * 10 + 5}" r="3.5"/>`).join("");
  const shot = (t) => `<div class="set">${lit(t.look)}<span class="pane">${img(t.img, "")}</span></div>`;
  return `
<section class="sheet first-sheet cv-top" aria-labelledby="cv-h" data-guide="cv"><div class="inner"><div class="wrap">
  <div class="cv-say"><h1 id="cv-h">${rise(V.headline)}</h1><p class="first">${h(V.lede)}</p>
    <ul class="reach" role="list"><li>${h(person.city)}</li><li><a href="tel:${person.phone.replace(/\s/g, "")}">${h(person.phone)}</a></li><li><a href="mailto:${person.email}">${h(person.email)}</a></li><li><a href="${person.links[0].url}" target="_blank" rel="noopener">${short(person.links[0].url)}<span class="sr"> (opens in a new tab)</span></a></li></ul>
    <div class="acts">${link("Download PDF", pdf, "btn go")}${link("See my portfolio", "/portfolio", "btn")}${link("Email me", "email", "txt", " about a role")}</div><button type="button" class="btn play-motion" data-motion="ask" hidden>${h(V.motion)}</button></div>
  <div class="cv-face"><span class="float a" aria-hidden="true"><i class="turn capsule"></i></span><span class="float b" aria-hidden="true"><i class="turn molecule"></i></span><span class="float c" aria-hidden="true"><i class="turn tablet"></i></span>${lit("day", `<picture><source media="(min-width: 43.75em)" srcset="/img/uzair-cut-960.webp" width="960" height="960">${img("uzair-cut-640", `Portrait of ${person.name}`, 'fetchpriority="high"')}</picture>`)}</div>
  <ul class="cv-creds" role="list">${V.top.map((x, i) => badge(x).replace("<li>", `<li style="--i:${i}">`)).join("")}</ul>
</div>
<div class="logo-belt" aria-hidden="true"><div>${[0, 1].map(() => `<p>${BELT(V).map((x) => tile(x)).join("")}</p>`).join("")}</div></div></div></section>
${sheet("cv-work", "", `<div class="wrap"><h2 id="cv-work-h">Experience</h2>
  <div class="lens-row" data-lens hidden><p id="lens-h">${h(V.lens.heading)}</p><div class="picks" role="group" aria-labelledby="lens-h"><button type="button" aria-pressed="true" data-for="">${h(V.lens.all)}</button>${V.lens.items.map((l) => `<button type="button" aria-pressed="false" data-for="${l.id}" data-jobs="${l.jobs.join(" ")}" data-skills="${h(l.skills.join("|"))}">${h(l.label)}</button>`).join("")}</div><p class="sr" role="status" data-lens-said></p></div>
  <div class="cv-cols"><ol class="jobs" role="list">${V.jobs.map((x) => `<li data-job="${x.id}">${tile(x)}<div class="job"><div class="job-top"><h3>${h(x.role)}</h3><p class="when">${h(x.when)}</p></div><p class="org">${h(x.org)}</p>${points(x)}${story(x)}</div></li>`).join("")}<li class="ride" aria-hidden="true"><i></i></li></ol>
  <aside class="cv-skills" aria-labelledby="skills-h"><h3 id="skills-h">Skills</h3><dl>${V.skills.map(([k, v]) => `<div data-skill="${h(k)}"><dt>${h(k)}</dt><dd>${h(v)}</dd></div>`).join("")}</dl></aside></div></div>`, "cvwork")}
${sheet("cv-lead", "navy", `<div class="wrap"><div class="lead-top">${tile(V.leader, "round")}<div><h2 id="cv-lead-h">${h(V.leader.role)}, FUUAST Pharmacy Society</h2><p class="when">${h(V.leader.when)}</p></div></div>
  ${trophy(V.gold, { h, img })}
  <dl class="sums">${V.numbers.slice(0, 3).map(([n, t]) => `<div><dt>${count(n)}</dt><dd>${h(t)}</dd></div>`).join("")}</dl>
  <div class="lead-points">${points(V.leader)}</div>${story(V.leader)}</div>`, "cvlead")}
${sheet("cv-paper", "tint", `<div class="wrap paper-cols"><div><h2 id="cv-paper-h">Published research</h2><p class="first">${h(P.title)}</p><p class="org">${h(P.where)}</p><p class="story"><a href="${P.doi}" target="_blank" rel="noopener">${short(P.doi)}<span class="sr"> (opens in a new tab)</span></a></p></div>
  <figure class="patients" data-play><svg viewBox="0 0 ${cols * 10} ${Math.ceil(P.of / cols) * 10}" role="img" aria-label="${P.of} dots, one for each patient. ${P.found} are filled.">${dots}</svg><figcaption><b>${count(String(P.found))} of ${P.of} patients</b> had a possible drug interaction (${h(P.share)}). Each dot is one patient.</figcaption></figure></div>`, "cvpaper")}
${sheet("cv-made", "", `<div class="wrap"><h2 id="cv-made-h">Projects</h2>
  <h3 class="sub">Awards and hackathons</h3><ul class="prizes" role="list">${V.awards.map((a) => `<li${a.img ? ' class="win"' : ""}>${a.img ? `<div class="with-dish">${shot({ look: "day", img: a.img })}${ART.dish()}</div>` : ART[a.art](lit)}<div><p class="prize">${h(a.prize)}</p><h4>${a.url ? `<a href="${a.url}" target="_blank" rel="noopener">${h(a.name)}<span class="sr"> (opens in a new tab)</span></a>` : h(a.name)}</h4><p class="for">${h(a.event)}</p>${a.facts ? `<dl class="sums">${a.facts.map(([n, t]) => `<div><dt>${count(n)}</dt><dd>${h(t)}</dd></div>`).join("")}</dl>` : ""}<p>${h(a.line)}</p><p class="part">${h(a.part)}</p></div></li>`).join("")}</ul>
  <h3 class="sub">Digital health</h3><ul class="cv-tools" role="list">${V.tools.map((t) => `<li><a class="whole" href="${t.page || t.url}"${t.page ? " data-morph" : ' target="_blank" rel="noopener"'}>${shot(t)}<h4>${h(t.name)} <span class="st">${h(t.stage)}</span>${t.page ? "" : '<span class="sr"> (opens in a new tab)</span>'}</h4><p>${h(t.line)}</p></a></li>`).join("")}</ul><p class="org">${h(V.note)} <a href="/portfolio#more">See all ${h("{builds}")} builds</a></p>
  <h3 class="sub">Brand planning</h3><ol class="plans" role="list">${V.brands.map(([when, name, part, what]) => `<li><p class="when">${h(when)}</p><h4>${h(name)}</h4><p>${h(part)}. ${b(what)}</p></li>`).join("")}</ol></div>`, "cvmade")}
${sheet("cv-learn", "tint", `<div class="wrap"><h2 id="cv-learn-h">Education</h2><ul class="badges three" role="list">${V.education.map(badge).join("")}</ul><p class="org">${h(V.registration)}.</p>
  <h2 class="certs-h">Certificates</h2><div class="certs">${V.certificates.map((g) => `<section><h3>${h(g.group)}</h3><ul class="badges" role="list">${g.items.map(badge).join("")}</ul></section>`).join("")}</div></div>`, "education")}
<section class="sheet navy last cv-end" id="cv-end" aria-labelledby="cv-end-h"><div class="wrap"><h2 id="cv-end-h">${h(V.end)}</h2><div class="acts">${link("Message me on WhatsApp", "whatsapp", "btn go", " about a role")}${link("Email me", "email", "btn", " about a role")}${link("Download PDF", pdf, "btn")}</div></div></section>`;
}

// ---------- on paper: A4, two pages, everything in millimetres and points
export function paper(V, { person, h, site }) {
  const b = (s) => bold(h(s)), pic = (n) => `<img src="/img/${n}.webp" alt="">`;
  const job = (x) => `<div class="job"><div class="lg">${x.logo ? pic(x.logo) : HOSPITAL}</div><div><span class="w">${h(x.when)}</span><h3>${h(x.role)}</h3><span class="soft">${h(x.org)}</span><ul>${x.points.map((p) => `<li>${b(p)}</li>`).join("")}</ul></div></div>`;
  const ed = (x) => x.logo ? `<div class="ed">${pic(x.logo)}<div><b>${h(x.name)}</b><br>${h(x.org)}${x.when ? `<br>${h(x.when)}` : ""}</div></div>` : `<div class="sk"><b>${h(x.name)}</b>${h(x.org)}</div>`;
  const P = V.paper, mail = `<a href="mailto:${person.email}">${h(person.email)}</a>`, li = person.links[0].url;
  return `<!doctype html><html lang="${site.lang}"><head><meta charset="utf-8"><title>${h(person.name)}, Pharm.D: CV</title><style>${PAPER}</style></head><body>
<div class="pg"><div class="head"><div class="t"><h1>${h(V.headline).replace("health tools", "health&nbsp;tools")}</h1><p class="lede">${h(V.lede)}</p>
<div class="con"><span>${h(person.city)}</span>${mail}<span>${h(person.phone)}</span><a href="${li}">${short(li)}</a></div></div><div class="face"><img src="/img/uzair-cut-960.webp" alt="${h(person.name)}"></div></div>
<div class="creds">${V.top.map((x, i) => `<div class="cred">${pic(x.logo)}<div><b>${h(x.name)}</b><br>${h(x.org)}${i ? "" : `<br><span class="soft">${h(V.registration)}</span>`}</div></div>`).join("")}</div>
<div class="body"><main><h2>Experience</h2>${V.jobs.map(job).join("")}</main><div class="side"><section><h2>In numbers</h2><div class="nm">${V.numbers.map(([n, t]) => `<b>${h(n)}</b><span>${h(t)}</span>`).join("")}</div></section>
<section class="end"><h2>Skills</h2>${V.skills.map(([k, v]) => `<div class="sk"><b>${h(k)}</b>${h(v)}</div>`).join("")}</section></div></div></div>
<div class="pg p2"><div class="top2"><span>${h(person.name)}, Pharm.D</span><span class="soft">Page 2 of 2</span></div><div class="body"><main><h2>Leadership</h2>${job(V.leader)}
<h2 class="gap">Awards</h2><div class="aw"><b>${h(V.gold.name)}</b><p>${h(V.gold.paper)}.</p>${V.awards.filter((a) => !a.web).map((a) => `<b>${h(a.prize)}</b><p><b>${h(a.name)}</b>, ${h(a.paper)}.</p>`).join("")}</div>
<h2 class="gap">Publication</h2><div class="pub"><p><b>${h(P.title)}</b></p><p>${h(P.where)} The study found potential interactions in <b>${P.found} of ${P.of} patients</b> (${h(P.share)}).</p><a class="soft" href="${P.doi}">${short(P.doi)}</a></div>
<h2 class="gap">Brand planning projects</h2><div class="bpj">${V.brands.map(([when, name, part, what]) => `<span class="w2">${h(when)}</span><p><b>${h(name)}</b>, ${h(part)}. ${b(what)}</p>`).join("")}</div>
<h2 class="gap">Digital health projects</h2>${V.tools.filter((t) => !t.web).map((t) => `<div class="pj"><div class="th" style="background:${t.tint}">${pic(t.img)}</div><div><h3>${h(t.name)} <span class="st">${h(t.stage)}</span></h3><p>${h(t.line)}</p><a class="soft" href="${t.url}">${short(t.url)}</a></div></div>`).join("")}<p class="soft nt">${h(V.note)}</p></main>
<div class="side"><section><h2>Education</h2>${V.education.map(ed).join("")}<p class="soft">${h(V.registration)}.</p></section><section><h2>Certificates</h2>${V.certificates.flatMap((g) => g.items).filter((c) => c.pdf).map((c) => ed({ ...c, org: [c.org, c.when].filter(Boolean).join(", "), when: "" })).join("")}<p class="soft">All ${V.certificates.flatMap((g) => g.items).length} are on my portfolio.</p></section>
<section class="end"><h2>Contact</h2><p>${h(person.phone)}<br>${mail}</p><img class="qr" src="/img/cv-qr.svg" alt="QR code for ${h(site.url)}"><p class="soft">Scan for my portfolio</p></section></div></div></div></body></html>`;
}

const PAPER = `
@font-face{font-family:ND;src:url(/fonts/newsreader-display.woff2)}@font-face{font-family:NT;src:url(/fonts/newsreader-text.woff2)}
@font-face{font-family:SS;font-weight:400;src:url(/fonts/source-sans-3-latin-400-normal.woff2)}@font-face{font-family:SS;font-weight:600;src:url(/fonts/source-sans-3-latin-600-normal.woff2)}
@page{size:210mm 297mm;margin:0}*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font:400 9.6pt/1.36 SS,sans-serif;color:#141C2B}a{color:inherit;text-decoration:none}b{font-weight:600}
.pg{width:210mm;height:297mm;background:#fff;padding:12mm 13mm;position:relative;overflow:hidden;break-after:page}.pg:last-child{break-after:auto}
h1{font:500 31pt/1.03 ND,serif;letter-spacing:-.018em}h2{font:500 17pt/1.1 ND,serif;color:#2346C9;margin-bottom:3mm}.p2 main h2{margin-bottom:2.4mm}h3{font:600 10.6pt/1.25 SS}.soft{color:#444D5E}
.head{display:grid;grid-template-columns:1fr 54mm;gap:8mm;height:74mm}.head .t{display:flex;flex-direction:column;justify-content:space-between;padding-top:1mm}
.lede{font:500 12.2pt/1.36 NT,serif;max-width:108mm}.con{display:grid;grid-template-columns:auto 1fr;gap:.5mm 6mm;font-size:9.8pt}.con a{border-bottom:.25mm solid #BCC9F8;justify-self:start}
.face{position:relative;border-radius:5mm;overflow:hidden;background:radial-gradient(120% 80% at 15% 100%,#2346C9 0,#6E8BEB 42%,#BCC9F8 74%,#E4E8F3 100%)}.face img{position:absolute;width:74mm;left:-10mm;bottom:-1mm}
.creds{display:grid;grid-template-columns:repeat(3,auto);justify-content:space-between;margin:5mm 0 5.5mm;padding:3mm 0;border-top:.3mm solid #BCC9F8;border-bottom:.3mm solid #BCC9F8}.cred{display:flex;gap:2.6mm;align-items:center;line-height:1.25}.cred img{width:12.5mm;height:12.5mm;object-fit:contain}
.body{display:grid;grid-template-columns:1fr 55mm;gap:9mm}
.job{display:grid;grid-template-columns:16mm 1fr;gap:4mm;margin-bottom:3.3mm}.lg{height:12mm;display:flex;align-items:center;justify-content:center}.lg img{max-width:16mm;max-height:15mm}.lg svg{width:10mm;height:10mm;stroke:#2346C9;fill:none;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
.w,.w2{color:#444D5E;font-size:9pt;line-height:1.5}.w{float:right}.job ul{list-style:none;margin-top:.8mm}.job li{padding-left:3.4mm;position:relative;margin-bottom:.35mm}.job li:before{content:"";position:absolute;left:0;top:1.85mm;width:1.2mm;height:1.2mm;border-radius:50%;background:#2346C9}
.side section{margin-bottom:5.6mm}.side .end{margin:0!important}.side h2{font-size:15pt;margin-bottom:2.2mm}.sk{margin-bottom:2mm}.sk b{display:block}
.nm{display:grid;grid-template-columns:auto 1fr;gap:.6mm 3mm;align-items:baseline}.nm b{font:500 17pt/1.15 ND;color:#2346C9}
.ed{display:grid;grid-template-columns:11mm 1fr;gap:2.8mm;align-items:center;margin-bottom:3.4mm;line-height:1.28}.ed img{width:11mm;height:11mm;object-fit:contain}
.top2{display:flex;justify-content:space-between;align-items:baseline;border-bottom:.3mm solid #BCC9F8;padding-bottom:3mm;margin-bottom:6.5mm}.top2 span:first-child{font:500 17pt/1.1 ND}.gap{margin-top:5.6mm}.p2 .side section{margin-bottom:8mm}.pub p{margin-bottom:1mm}
.aw{display:grid;grid-template-columns:32mm 1fr;gap:1.4mm 3mm}.aw>b{font:500 12.5pt/1.2 ND;color:#2346C9}.bpj{display:grid;grid-template-columns:16mm 1fr;gap:1.8mm 4mm}.pj{display:grid;grid-template-columns:27mm 1fr;gap:4mm;align-items:center;margin-bottom:3.2mm}.th{height:20mm;border-radius:2.5mm;overflow:hidden;position:relative}.th img{position:absolute;width:23mm;left:2mm;top:2.5mm;border-radius:1mm}
.st{color:#2346C9;font-weight:400;font-size:9pt;margin-left:1mm}.nt{font-size:9pt}.qr{width:24mm;display:block;margin:3mm 0 1mm}`;
