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
