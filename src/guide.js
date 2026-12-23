// The living mascot. One small canvas moves to the place you are reading: over the edge of each sheet, in the margin on wide
// screens, or behind the glass in the contact section. He breathes, blinks and acts, and leans with your scrolling. The still picture
// under him stays if this file, WebGL or motion is not available.
import "./mascot.js";
import { play } from "./sound.js";
const { Stage, live, ss } = globalThis.Mascot;
const $ = (q, r = document) => r.querySelector(q), make = (tag, p = {}) => Object.assign(document.createElement(tag), p);
const [rig, lines] = await Promise.all(["/rig.json", "/guide.json"].map((u) => fetch(u).then((r) => r.json())));
const canvas = make("canvas"), side = $("[data-follow]"), wide = matchMedia("(min-width: 84.5em) and (min-height: 38em)");
canvas.setAttribute("aria-hidden", "true");
const S = Stage(canvas), dpr = Math.min(2, devicePixelRatio || 1);
const KIN = { "wave-l": "wave" }, BEAT = { laptop: 1.6, ai: 2.4, wave: 2.6, celebrate: 1.6 };
let slot, key, name, since = 0, was = null, seen = true, lean = 0, lastY = scrollY, big = false;
const got = {};
const fetchPose = (n) => (got[n] ||= (async () => { const im = make("img", { src: `/img/pose-${n}.webp` }); await im.decode(); S.add(n, im, rig[KIN[n] || n]); })());

// the margin: a button with a line above him
const bubble = make("span", { className: "say-so" }), him = make("span", { className: "him" }), still = make("img", { alt: "" });
if (!S) him.append(still);
const press = make("button", { type: "button" }); press.dataset.ask = ""; bubble.setAttribute("aria-hidden", "true"); press.append(bubble, him); side.append(press);

const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); });
async function stand(to, k, pose) {
  if (to === slot && k === key) return;
  key = k;
  if (S) { try { await fetchPose(pose); } catch { return; } if (key !== k) return; }
  if (S && to !== slot) {
    slot?.classList.remove("live"); slot = to; to.append(canvas); big = to.hasAttribute("data-host"); was = null;
    const w = canvas.clientWidth, h = canvas.clientHeight; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    watch.disconnect(); watch.observe(to);
  } else if (S && name && name !== pose) was = name;
  name = pose; since = performance.now(); play(k === "contact" ? "bell" : "pop");
  if (S) { frame(since, true); slot.classList.add("live"); wake(); }
}
function goTo(sheet) {
  const k = sheet.dataset.guide;
  if (k === "contact") return stand($("[data-host]"), k, "wave-l");
  if (!k) return;
  if (wide.matches) { bubble.textContent = lines[k][1]; press.setAttribute("aria-label", `${lines[k][1]} Ask Uzair`); if (!S) still.src = `/img/pose-${lines[k][0]}.webp`; return stand(him, k, lines[k][0]); }
  const place = $(".peek .him", sheet);
  if (place) stand(place, k, lines[k][0]);
}
let now;
// one of him at a time: he leaves the margin as soon as the last section, where he waves, comes up
const last = $(".sheet.last");
new IntersectionObserver(([e]) => side.classList.toggle("away", !wide.matches || e.isIntersecting), { rootMargin: "0px 0px -12%" }).observe(last);
addEventListener("sheet", (e) => { now = e.detail; goTo(now); });
wide.addEventListener("change", () => { key = ""; side.classList.toggle("away", !wide.matches || last.getBoundingClientRect().top < innerHeight * .88); if (now) goTo(now); });
now = document.getElementById(document.body.dataset.at) || $(".sheet"); goTo(now);
// on phones he should be up before his sheet reaches the middle of the screen
const early = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting && !wide.matches) { const sh = e.target.closest("[data-guide]"); stand($(".him", e.target), sh.dataset.guide, lines[sh.dataset.guide][0]); } }, { threshold: .6 });
document.querySelectorAll(".peek").forEach((p) => early.observe(p));

// ---------- drawing. 30 pictures a second is enough, and none while he is out of sight
let running = false, prev = 0;
const wake = () => { if (S && !running && !document.hidden) { running = true; requestAnimationFrame(tick); } };
document.addEventListener("visibilitychange", wake);
canvas.addEventListener("webglcontextlost", () => { slot?.classList.remove("live"); running = false; name = ""; seen = false; });
function tick(t) {
  if (!seen || document.hidden || !name) { running = false; return; }
  requestAnimationFrame(tick);
  if (t - prev < 31) return;
  prev = t; frame(t);
}
function frame(t) {
  if (!canvas.width) return;
  const v = scrollY - lastY; lastY = scrollY; lean += (Math.max(-1, Math.min(1, v / 70)) - lean) * .22;
  const u = (t - since) / 1000, W = canvas.width, H = canvas.height, half = !big && slot !== him; // half: only his top half shows
  S.clear();
  // the hand-over in the margin: he crouches, turns, and pops up in the next pose
  const T = .34, swap = was && u < T ? u / T : 1, n = swap < .5 ? was : name, r = S.poses[n].rig, asp = S.poses[n].asp;
  const kin = KIN[n] || n, beat = BEAT[kin] || 3.4, a = u < 1 ? u : 0, again = u < 1 ? 0 : (u - 1) % beat, act = u < 1 ? a : again < 1.02 ? again : .999;
  const q = live(kin, act, t / 1000);
  if (u >= 1 && kin !== "wave" && kin !== "laptop" && kin !== "celebrate" && kin !== "ai") { // later beats start and end at the settled pose, so nothing jumps
    const still_ = live(kin, .999, t / 1000), k = ss(0, .22, again) * (1 - ss(.86, 1.02, again));
    for (const f of ["y", "sq", "bend", "hr", "hy", "bl", "brr", "lx", "ly", "sm"]) q[f] = still_[f] + (q[f] - still_[f]) * k;
    q.a = q.a.map((m, i) => { const o = still_.a[i], out = {}; for (const f of ["r", "x", "y"]) out[f] = (o[f] || 0) + ((m[f] || 0) - (o[f] || 0)) * k * (kin === "idea" || kin === "present" || kin === "point-right" || kin === "thumbs-up" || kin === "pill" ? ss(.3, .5, again) : 1); return out; });
  }
  let up = 0;
  if (half) up = 1 - (1 - Math.exp(-6 * u) * Math.cos(9 * u)); // he pops up from behind the sheet
  if (swap < 1) { q.sq -= .12 * Math.sin(Math.PI * swap); q.turn = 1 - .5 * Math.sin(Math.PI * swap); q.y += .03 * Math.sin(Math.PI * swap); }
  q.bend += lean * .05; q.hair -= lean * .04; q.sq += Math.abs(lean) * .015;
  const flip = kin === "point-right"; if (flip) q.turn *= -1; // he points at the page, not away from it
  const head = r.c[2] * 2, tall = half ? Math.min(W * .74 / head, H * 1.86) : Math.min(H * .93, W * .95 / asp, W * .78 / head);
  const ax = r.f[0], shift = (ax - (half ? r.c[0] : asp / 2)) * tall * (flip ? -1 : 1);
  S.draw(n, q, { x: W / 2 + shift, y: half ? tall * 1.02 + H * .02 + up * H * 1.05 : H * .985, h: tall });
}
