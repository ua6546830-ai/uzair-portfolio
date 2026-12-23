// Every drawing on the site: plain line art in one ink colour. Decorative, so hidden from screen readers; the words beside each one say the same.
// Classes: p = a sheet of paper, m = a marked area, k = solid ink, t = a thick headline stroke, d = a dashed line. The strokes themselves are set in site.css.
const svg = (box, body, cls = "") => `<svg viewBox="${box}" aria-hidden="true"${cls ? ` class="${cls}"` : ""}>${body}</svg>`;

// ---------- the campaign, step by step. Generic shapes: no real brand, artwork or figures
const evidence = svg("56 10 118 130", `
<path class="p" d="M72 17h88v118H72z" transform="rotate(6 116 76)"/><path class="p" d="M58 14h94v122H58z"/>
<path class="t" d="M69 28h56M69 37h38"/><path class="m" d="M69 48h72v40H69z"/><path d="M75 53v29h60"/>
<path d="M75 57h9v3h11v4h12v3h13v3h13"/><path class="d" d="M75 57h6v6h8v6h11v5h13v3h20"/>
<path d="M69 99h31M69 107h31M69 115h31M69 123h22M110 99h31M110 107h31M110 115h31M110 123h17"/>`);

const detailaid = svg("30 10 160 130", `
<path class="p" d="M32 34 84 22v104L32 138z"/><path class="p" d="M84 22l52 12v104L84 126z"/><path class="p" d="M136 34l52-12v104l-52 12z"/>
<g transform="matrix(1 -.2308 0 1 32 34)"><circle cx="26" cy="38" r="18"/><circle cx="26" cy="38" r="12.5"/><path class="m" d="M15 32a12.5 12.5 0 0 0 17 17c-1-5-3-7-7-9s-7-4-10-8z"/><path class="t" d="M9 74h34M9 83h24"/></g>
<g transform="matrix(1 .2308 0 1 84 22)"><path class="t" d="M9 15h34"/><path d="M9 25h34M9 32h27"/><path class="m" d="M9 42h34v24H9z"/><path d="M9 77h34M9 84h34M9 91h20"/></g>
<g transform="matrix(1 -.2308 0 1 136 34)"><circle cx="13" cy="19" r="4.5"/><circle cx="13" cy="42" r="4.5"/><circle cx="13" cy="65" r="4.5"/><path d="M24 16h19M24 23h13M24 39h19M24 46h15M24 62h19M24 69h11"/><path class="m" d="M9 82h34v9H9z"/></g>`);

const mark = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/><circle class="k" cx="${x + r * 0.72}" cy="${y - r * 0.72}" r="${r * 0.3}"/>`;
const campaign = svg("36 10 148 130", `
<path class="p" d="M38 13h68v124H38z"/>${mark(72, 47, 19)}<path class="t" d="M49 82h46M49 91h32"/><path d="M49 104h46M49 111h38"/><path class="m" d="M49 119h27v9H49z"/>
<path class="p" d="M118 13h64v57h-64z"/>${mark(138, 43, 12)}<path class="t" d="M157 38h15"/><path d="M157 47h15M157 54h9"/>
<path class="p" d="M118 82h64v55h-64z"/>${mark(150, 104, 11)}<path class="t" d="M133 124h34"/>`);

const seats = [-90, -30, 30, 90, 150, 210].map((a) => {
  const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), at = (r) => `${(110 + r * c).toFixed(1)} ${(75 + r * s).toFixed(1)}`;
  return `<circle class="${a === -90 ? "k" : "p"}" r="10" transform="translate(${at(57)})"/><path class="p" d="M-5-6.5H5v13H-5z" transform="translate(${at(25)}) rotate(${a + 90})"/>`;
}).join("");
const roundtable = svg("48 6 124 138", `<circle class="m" cx="110" cy="75" r="39"/>${seats}`);

export const DRAWING = { evidence, detailaid, campaign, roundtable };

// ---------- the line of light that runs behind the four slides: across on wide screens, down on phones
export const THREAD = `<svg class="thread across" viewBox="0 0 1200 400" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M-20 262C90 262 110 118 230 118S380 292 500 292 660 104 790 104 940 270 1060 270 1160 180 1220 150"/></svg><svg class="thread down" viewBox="0 0 400 700" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M330 -10C330 70 70 80 70 175S330 260 330 350 70 430 70 525 200 640 320 710"/></svg>`;

// ---------- how far along a build is: an empty dashed ring fills up as it gets closer to real use
const FILL = {
  Concept: '<circle cx="8" cy="8" r="6.2" stroke-dasharray="2.6 2.27"/>',
  Demo: '<circle cx="8" cy="8" r="6.2"/><path class="k" d="M8 4.6a3.4 3.4 0 0 1 0 6.8z"/>',
  Prototype: '<circle cx="8" cy="8" r="6.2"/><path class="k" d="M8 8V4.6A3.4 3.4 0 1 1 4.6 8z"/>',
  "In use": '<circle cx="8" cy="8" r="6.2"/><circle class="k" cx="8" cy="8" r="3.4"/>',
};
export const ring = (stage) => svg("0 0 16 16", FILL[stage], "ring");

// ---------- 100 eyes: each solid eye was caught, each outlined eye was missed
const EYE = "M1 6C4 2.2 7 .9 10 .9s6 1.3 9 5.1c-3 3.8-6 5.1-9 5.1S4 9.8 1 6Z";
const eye = { caught: `<path class="k" d="${EYE}"/><circle class="p0" cx="10" cy="6" r="2.6"/>`, missed: `<path d="${EYE}"/>` };
export const icon = (k) => svg("0 0 20 12", eye[k], "eye");
// all 100 are drawn as outlines first; the caught ones fill in on top, left to right, as if a check were passing over them
const spot = (i) => `x="${(i % 20) * 22 + 1}" y="${Math.floor(i / 20) * 18 + 3}"`;
export const eyesGrid = (caught) => svg("0 0 440 88", `<defs><g id="eye-y">${eye.caught}</g><g id="eye-n">${eye.missed}</g></defs>` +
  Array.from({ length: 100 - caught }, (_, i) => `<use href="#eye-n" ${spot(caught + i)}/>`).join("") + `<g class="ghosts">${Array.from({ length: caught }, (_, i) => `<use href="#eye-n" ${spot(i)}/>`).join("")}</g><g class="hits">` +
  Array.from({ length: caught }, (_, i) => `<use href="#eye-y" ${spot(i)} style="--t:${((i % 20) * 0.045 + Math.floor(i / 20) * 0.14).toFixed(2)}s"/>`).join("") + "</g>", "grid");

// ---------- a stand-in picture for the one build without a public demo
// BP Passport has no picture of its own yet, so it gets the dial of a blood pressure cuff: 0 to 300, a long mark every 20
const at = (v, r) => { const a = (210 - v * .8) * Math.PI / 180; return `${(180 + r * Math.cos(a)).toFixed(1)} ${(202 - r * Math.sin(a)).toFixed(1)}`; };
const marks = (list, from, to) => list.map((v) => `M${at(v, from)}L${at(v, to)}`).join("");
const upTo = (n) => Array.from({ length: 300 / n + 1 }, (_, i) => i * n);
export const gauge = svg("0 0 360 240", `<circle class="face" cx="180" cy="202" r="164"/><circle class="rim" cx="180" cy="202" r="164"/><path class="fine" d="${marks(upTo(4), 149, 141)}"/><path d="${marks(upTo(20), 149, 129)}"/><path class="needle" d="M${at(120, 118)}L${at(120, -26)}"/><circle class="hub" cx="180" cy="202" r="11"/><circle class="pin" cx="180" cy="202" r="4"/>`);

// ---------- drawings for the job pages. The curves show how a test works; they are not results
const page = (x, y, w, h, r = 0) => `<path class="p" d="M${x} ${y}h${w}v${h}h${-w}z"${r ? ` transform="rotate(${r} ${x + w / 2} ${y + h / 2})"` : ""}/>`;
const tick = (x, y) => `<path class="c" d="M${x} ${y}l4 4 8-9"/>`;
const person = (x, y, s = 1, k = "p") => `<g transform="translate(${x} ${y}) scale(${s})"><circle class="${k}" cx="0" cy="-15" r="9"/><path class="${k}" d="M-16 14c0-12 7-18 16-18s16 6 16 18z"/></g>`;
const home = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="m" d="M4 20 24 4l20 16v24H4z"/><path d="M0 22 24 3l24 19M6 19v25h36V19M20 44V30h9v14"/></g>`;
Object.assign(DRAWING, {
  phone: svg("40 8 120 134", `<rect class="p" x="66" y="11" width="68" height="128" rx="11"/><path class="t" d="M75 26h26"/><path class="m" d="M75 36h50v44H75z"/>${home(80, 36, .82)}<path class="c" d="M76 92c2-5 9-4 9 1 0 4-9 9-9 9s-9-5-9-9 7-6 9-1z" transform="translate(6 -1)"/><path d="M98 95h27M75 112h50M75 121h34"/>`),
  template: svg("30 10 160 130", `${page(76, 20, 88, 108, 5)}${page(56, 18, 88, 112)}<path class="m" d="M65 27h70v50H65z"/>${home(76, 27, .98)}<path class="t" d="M65 91h50M65 100h32"/><path d="M65 114h40"/><path class="d" d="M50 77h100M65 12v124M135 12v124"/>`),
  grid15: svg("30 10 160 130", Array.from({ length: 15 }, (_, i) => `<g transform="translate(${36 + (i % 5) * 30} ${16 + Math.floor(i / 5) * 41})"><path class="p" d="M0 0h25v34H0z"/><path class="m" d="M3 3h19v14H3z"/><path d="M3 23h19M3 28h12"/></g>`).join("")),
  fan: svg("10 6 200 138", [-16, -8, 0, 8, 16].map((r, i) => `<g transform="rotate(${r} 110 250) translate(${(i - 2) * 16} 0)">${page(74, 22, 72, 96)}<path class="m" d="M81 29h58v44H81z"/>${home(88, 29, .84)}<path class="t" d="M81 86h42"/><path d="M81 97h58M81 105h30"/></g>`).join("")),
  market: svg("30 10 160 130", `<path d="M44 18v108h136"/><path class="m" d="M56 84h18v42H56zM84 68h18v58H84zM112 76h18v50h-18zM140 48h18v78h-18z"/><path class="c" d="M50 72c22-2 30-22 52-22s24 10 40-4 18-20 30-22"/><circle class="k" cx="172" cy="24" r="4"/>`),
  team: svg("20 6 180 138", `<path d="M110 52v20M56 72h108M56 72v14M110 72v14M164 72v14"/>${person(110, 36, 1.1, "m")}${person(56, 116)}${person(110, 116)}${person(164, 116)}`),
  class: svg("20 6 180 138", `<rect class="p" x="48" y="14" width="124" height="74" rx="6"/><path class="t" d="M62 32h48"/><path d="M62 44h70M62 54h58"/><path class="m" d="M62 63h32v13H62z"/>${tick(146, 66)}${[58, 93, 128, 163].map((x) => person(x, 126, .78)).join("")}`),
  podium: svg("20 6 180 138", `<path class="p" d="M78 74h64l-8 62H86z"/><path class="m" d="M72 62h76v13H72z"/><path d="M110 96v22M99 107h22"/>${person(110, 46, 1.15)}<path d="M150 58c4-10 2-14-6-18"/><circle class="k" cx="142" cy="39" r="3.4"/>`),
  heart: svg("20 6 180 138", `<path class="p" d="M110 128S46 92 46 54c0-19 14-31 31-31 15 0 26 9 33 22 7-13 18-22 33-22 17 0 31 12 31 31 0 38-64 74-64 74z"/><path class="c" d="M30 76h46l9-20 13 40 12-30 7 10h73"/>`),
  uv: svg("20 8 180 134", `<path d="M40 16v108h150"/><path class="m" d="M56 124c14-4 22-20 32-62s22-34 32-2 18 40 34 44 24 8 30 20z"/><path class="c" d="M56 122c14-4 22-18 32-60s22-34 32-2 18 40 34 44 20 8 30 16"/><path class="d" d="M104 38v86M40 38h64"/><circle class="k" cx="104" cy="38" r="4"/>`),
  mass: svg("20 8 180 134", `<path d="M40 16v108h150"/>${[[54, 12], [66, 26], [76, 9], [90, 40], [101, 15], [114, 22], [128, 58], [139, 13], [152, 96], [161, 30], [172, 8]].map(([x, h]) => `<path class="${h > 90 ? "c" : "t"}" d="M${x} 124v${-h}"/>`).join("")}<circle class="k" cx="152" cy="22" r="4"/>`),
  release: svg("30 8 160 134", `${page(74, 16, 84, 116, 5)}${page(58, 14, 84, 118)}<path class="t" d="M68 28h44"/><path d="M68 42h46M68 56h46M68 70h46"/>${tick(122, 41)}${tick(122, 55)}${tick(122, 69)}<circle class="m" cx="116" cy="106" r="17"/><path class="c" d="M107 106l7 7 12-14"/><path d="M68 104c6-8 10 6 15-2s6 3 10 1"/>`),
  order: svg("30 8 160 134", `${page(58, 14, 92, 118)}<path class="m" d="M58 14h92v18H58z"/><path class="t" d="M68 23h34"/>${[46, 66, 86].map((y) => `<circle class="p" cx="73" cy="${y}" r="6"/><path d="M86 ${y - 3}h50M86 ${y + 4}h30"/>`).join("")}${tick(68, 46)}${tick(68, 66)}<circle class="p" cx="138" cy="102" r="23"/><path d="M155 119l17 17" class="t"/><path class="c" d="M127 102l8 8 14-16"/>`),
  talk: svg("20 6 180 138", `${person(62, 116, 1.25, "m")}${person(158, 116, 1.25)}<path class="p" d="M42 18h70a8 8 0 0 1 8 8v26a8 8 0 0 1-8 8H78l-12 13V60H42a8 8 0 0 1-8-8V26a8 8 0 0 1 8-8z"/><path class="t" d="M48 34h48"/><path d="M48 45h34"/><path class="p" d="M136 44h42a7 7 0 0 1 7 7v16a7 7 0 0 1-7 7h-10v10l-11-10h-21a7 7 0 0 1-7-7V51a7 7 0 0 1 7-7z"/>${tick(150, 58)}`),
});
