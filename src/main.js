// The page works without this file. It adds the Ask Uzair panel, the Copy button and the bottom bar, closes the phone menu for you,
// moves the highlights that follow you, and then loads the light (light.js) and the living mascot (guide.js) when everything else is done.
import { play, mood, sound } from "./sound.js";
const $ = (q, root = document) => root.querySelector(q);
const $$ = (q, root = document) => [...root.querySelectorAll(q)];
const make = (tag, props = {}) => Object.assign(document.createElement(tag), props);
const place = (node, at, size, name) => {
  // the first time, it appears in place; after that it travels
  const show = () => node.classList.add("on");
  node.style.setProperty("--at", `${at}px`);
  node.style.setProperty(name, `${size}px`);
  if (!node.classList.contains("on")) node.offsetWidth;
  show();
};
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
document.documentElement.classList.add("js");
const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;

// ---------- phone menu: a native <details>, so it opens on its own
const menu = $("[data-menu]");
const shut = () => { menu.open = false; };
menu.addEventListener("click", (e) => { if (e.target.closest("a")) shut(); });
document.addEventListener("click", (e) => { if (!menu.contains(e.target)) shut(); });
menu.addEventListener("focusout", (e) => { if (e.relatedTarget && !menu.contains(e.relatedTarget)) shut(); }); // tabbing past the last link closes it
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.open) { shut(); $("summary", menu).focus(); } });

// ---------- top bar: a lighter pill of glass marks the section you are in
const links = $("[data-links]"), here = make("i", { className: "here" });
links.append(here);
const bar = $(".top"), dock = $("[data-dock]"), sheets = $$(".sheet");
const spy = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    const now = target.id && $(`a[href="/#${target.id}"]`, links);
    for (const a of $$("a", links)) if (a === now) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
    if (now) place(here, now.offsetLeft, now.offsetWidth, "--w"); else here.classList.remove("on");
    mood(target.matches(".navy, .last"));
    document.body.dataset.at = target.id;
    dispatchEvent(new CustomEvent("sheet", { detail: target }));
  }
}, { rootMargin: "-45% 0px -54%" });
sheets.forEach((s) => spy.observe(s));
// over the navy sheets the bar itself turns dark, as real glass would
const dark = new Set();
const nights = new IntersectionObserver((list) => { for (const e of list) dark[e.isIntersecting ? "add" : "delete"](e.target); bar.classList.toggle("night", dark.size > 0); }, { rootMargin: "-40px 0px -99%" });
$$(".sheet.navy").forEach((s) => nights.observe(s));

// ---------- the bottom bar: up when you scroll up, away when you read on. Not over the first screen or the contact section, which has the same links
let last = scrollY, turn = scrollY;
const end = $(".sheet.last");
const dockNow = () => {
  const y = scrollY, up = y < last;
  if ((y > last) !== (last > turn)) turn = last;
  if (y < innerHeight * .6 || end?.getBoundingClientRect().top < innerHeight * .8) dock.classList.remove("up");
  else if (up && turn - y > 12) dock.classList.add("up");
  else if (!up && y - turn > 24 && !dock.contains(document.activeElement)) dock.classList.remove("up");
  last = y;
};
addEventListener("scroll", dockNow, { passive: true });
document.addEventListener("focusin", (e) => { if (dock.contains(e.target)) dock.classList.add("up"); });
$("[data-top]").addEventListener("click", () => setTimeout(() => $(".name").focus({ preventScroll: true }), 0));
// with a mouse the icons swell as it passes, on small springs
if (mouse && !calm) {
  const icons = $$("a, button", dock).map((el) => ({ el, v: 1, s: 0, t: 1 }));
  let live = false;
  const step = () => {
    let busy = false;
    for (const i of icons) { i.s = (i.s + (i.t - i.v) * .14) * .7; i.v += i.s; if (Math.abs(i.s) + Math.abs(i.t - i.v) > .002) busy = true; else i.v = i.t; i.el.style.setProperty("--k", i.v.toFixed(3)); }
    live = busy; if (busy) requestAnimationFrame(step);
  };
  const go = () => { if (!live) { live = true; requestAnimationFrame(step); } };
  dock.addEventListener("pointermove", (e) => { for (const i of icons) { const b = i.el.getBoundingClientRect(), d = Math.abs(e.clientX - (b.left + b.width / 2)); i.t = 1 + .42 * Math.max(0, 1 - d / 130) ** 1.4; } go(); });
  dock.addEventListener("pointerleave", () => { for (const i of icons) i.t = 1; go(); });
 }

// ---------- sound: off until you switch it on, and remembered
const speakers = $$("[data-sound]");
const show = () => speakers.forEach((b) => b.setAttribute("aria-pressed", sound.on));
show();
for (const b of speakers) b.addEventListener("click", () => { sound.set(!sound.on); show(); });

// ---------- cards: the picture you press travels to the top of its page. And the page is fetched as soon as you point at it
const warm = (e) => {
  const a = e.target.closest?.("a[data-morph]");
  if (a && !a.dataset.warm) { a.dataset.warm = 1; document.head.append(make("link", { rel: "prefetch", href: a.href })); }
};
document.addEventListener("pointerover", warm, { passive: true });
document.addEventListener("focusin", warm);
document.addEventListener("click", (e) => { const a = e.target.closest("a[data-morph]"); if (a) { for (const old of $$("[data-shot]")) old.style.viewTransitionName = ""; const set = $(".set", a); set.dataset.shot = ""; set.style.viewTransitionName = "shot"; const top = $(".open-pic .set"); if (top) top.style.viewTransitionName = "none"; } });
addEventListener("pageshow", (e) => { if (e.persisted) { const top = $(".open-pic .set"); if (top) top.style.viewTransitionName = ""; } });

// ---------- the strip of builds: tabbing to a card brings it into view, whichever way the strip moves
const track = $("[data-track]");
if (track) {
  const run = $(".run"), list = $("ul", track), dose = $(".dose i"), pinned = () => getComputedStyle(run).getPropertyValue("--pinned").trim() === "1";
  const fill = () => { if (!pinned()) dose.style.scale = `${Math.max(1 / 9, (track.scrollLeft + track.clientWidth) / track.scrollWidth)} 1`; else dose.style.scale = ""; };
  track.addEventListener("scroll", fill, { passive: true }); addEventListener("resize", fill, { passive: true }); fill();
  const tab = () => { track.tabIndex = pinned() ? -1 : 0; }; tab(); addEventListener("resize", tab, { passive: true });
  track.addEventListener("focusin", (e) => {
    if (!pinned() || !e.target.matches("a:focus-visible")) return;
    track.scrollLeft = 0;
    const li = e.target.closest("li"), k = Math.min(1, (li.offsetLeft - list.firstElementChild.offsetLeft) / Math.max(1, list.offsetWidth - track.clientWidth));
    requestAnimationFrame(() => scrollTo({ top: run.offsetTop + (run.offsetHeight - innerHeight) * (.04 + .86 * k), behavior: "instant" })); // the strip moves between 4% and 90% of its section (motion.css)
  });
}

// ---------- with a mouse: light follows it across the glass
if (mouse) {
  addEventListener("pointermove", (e) => {
    const pane = e.target.closest?.(".glass");
    if (!pane) return;
    const box = pane.getBoundingClientRect();
    pane.style.setProperty("--x", `${e.clientX - box.left}px`);
    pane.style.setProperty("--y", `${e.clientY - box.top}px`);
  }, { passive: true });
}

// ---------- drawings that play once, when about a third of the screen has reached them. Ones already on screen stay as drawn
if (!calm) {
  const once = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting, boundingClientRect: box } of entries) {
      if (isIntersecting) { once.unobserve(target); target.classList.replace("wait", "play"); }
      else if (box.top > innerHeight) target.classList.add("wait");
    }
  }, { rootMargin: "0px 0px -30%" });
  $$("[data-play]").forEach((drawing) => once.observe(drawing));
}

// ---------- a Copy button beside the email address, for computers with no mail app set up
if (navigator.clipboard && $("[data-mail]")) {
  const mail = $("[data-mail]"), copy = make("button", { type: "button", className: "copy" }), word = new Text("Copy"), said = make("span", { className: "sr" });
  copy.append(word, make("span", { className: "sr", textContent: " email address" }));
  said.setAttribute("role", "status");
  mail.append(copy, said);
  copy.addEventListener("click", async () => {
    await navigator.clipboard.writeText($("a", mail).textContent);
    word.data = "Copied";
    said.textContent = "Email address copied";
    setTimeout(() => { word.data = "Copy"; said.textContent = ""; }, 2400);
  });
}

// ---------- the guide on the two scenes that hold still: what to do, how far you are, and one step on when pressed
for (const b of $$("[data-cue]")) {
  const sheet = b.closest(".sheet"), say = b.dataset.say.split("|"), n = $$(".builds li", sheet).length, words = $("b", b), count = $("span", b);
  // where each step has arrived, as a share of the scene: two readings on the slip, or one stop for each build
  const stops = n ? Array.from({ length: n }, (_, i) => .04 + .86 * i / (n - 1)) : [.28, .8];
  const at = () => { const r = sheet.getBoundingClientRect(), room = Math.max(1, r.height - innerHeight); return { top: r.top + scrollY, room, p: -r.top / room }; };
  const seen = (p) => stops.filter((s) => p >= s - (n ? .43 / (n - 1) : .06)).length;
  const draw = () => {
    const { p } = at(); if (p < -1 || p > 2) return;
    const k = n ? Math.max(1, seen(p)) : seen(p), line = n ? say[+(k === n)] : say[k];
    b.style.setProperty("--p", n ? k / n : Math.min(1, Math.max(0, p / stops[1])));
    if (words.textContent !== line) words.textContent = line;
    count.textContent = n && k < n ? `${k} of ${n}` : "";
  };
  b.hidden = false; draw(); addEventListener("scroll", draw, { passive: true }); addEventListener("resize", draw, { passive: true });
  b.addEventListener("click", () => {
    const { top, room, p } = at(), next = stops[n ? Math.max(1, seen(p)) : seen(p)];
    if (next) scrollTo({ top: top + room * next }); else sheet.nextElementSibling.scrollIntoView();
  });
  if (!n) continue;
  // swiping sideways: the strip follows the finger (or a dragged mouse), and one swipe moves one build, however hard the flick
  const track = $(".track", sheet), list = $("ul", track), held = () => getComputedStyle(sheet).getPropertyValue("--pinned").trim() === "1";
  let grab = null, ride = 0, rest = 0, dragged = -1e4;
  const jump = (y) => scrollTo({ top: y, behavior: "instant" });
  const settle = (y) => { // about a third of a second, easing out; a new touch or the wheel takes over at once
    const from = scrollY, t0 = performance.now(); cancelAnimationFrame(ride);
    const step = (t) => { const k = Math.min(1, Math.max(0, (t - t0) / 340)); jump(from + (y - from) * (1 - (1 - k) ** 3)); if (k < 1) ride = requestAnimationFrame(step); };
    ride = requestAnimationFrame(step);
  };
  const go = (k) => { if (k !== here()) play("tick"); const { top, room } = at(); settle(top + room * stops[Math.min(n - 1, Math.max(0, k))]); };
  const here = () => Math.max(1, seen(at().p)) - 1;
  addEventListener("wheel", (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) cancelAnimationFrame(ride); }, { passive: true });
  track.addEventListener("click", (e) => { if (performance.now() - dragged < 60) { e.preventDefault(); e.stopPropagation(); } }, true); // letting go of a drag is not a press
  track.addEventListener("dragstart", (e) => { if (held()) e.preventDefault(); });
  track.addEventListener("pointerdown", (e) => {
    if (!held() || e.button || !e.isPrimary) return;
    cancelAnimationFrame(ride); const { room } = at();
    grab = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, from: scrollY, k: here(), rate: room * .86 / Math.max(1, list.offsetWidth - track.clientWidth), card: list.firstElementChild.offsetWidth, on: false };
  });
  addEventListener("pointermove", (e) => {
    if (!grab || e.pointerId !== grab.id) return;
    const dx = e.clientX - grab.x;
    if (!grab.on) { if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(e.clientY - grab.y)) return; grab.on = true; track.setPointerCapture(grab.id); track.classList.add("held"); }
    jump(grab.from - Math.max(-grab.card, Math.min(grab.card, dx)) * grab.rate);
  }, { passive: true });
  const drop = (e) => {
    if (!grab || e.pointerId !== grab.id) return;
    const g = grab, dx = e.clientX - g.x, fast = Math.abs(dx) / Math.max(1, e.timeStamp - g.t) > .35; grab = null; track.classList.remove("held");
    if (!g.on) return;
    go(g.k + (e.type === "pointerup" && (fast || Math.abs(dx) > g.card * .22) ? -Math.sign(dx) : 0));
    dragged = performance.now();
  };
  addEventListener("pointerup", drop); addEventListener("pointercancel", drop);
  track.addEventListener("wheel", (e) => { // a sideways trackpad swipe: one build, then a short pause
    if (!held() || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault(); const busy = e.timeStamp - rest < 180; rest = e.timeStamp;
    if (!busy && Math.abs(e.deltaX) > 3) go(here() + Math.sign(e.deltaX));
  }, { passive: false });
}

// ---------- the 3D pieces: their pictures are fetched when you are about a screen away
const soon = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { soon.unobserve(e.target); e.target.classList.add("near"); } }, { rootMargin: "100% 0px" });
$$(".turn").forEach((t) => soon.observe(t));

// ---------- strengths: each key plays its note and shows its proof
const pads = $("[data-pads]"), proof = $("[data-proof]");
if (pads) {
  const keys = $$("button", pads);
  const press = (b) => { for (const k of keys) k.setAttribute("aria-pressed", k === b); const why = b.nextElementSibling.cloneNode(true), title = make("h3", { textContent: $("b", b).textContent.replace("\u00AD", "") }); proof.replaceChildren($("svg", b).cloneNode(true), title, ...why.childNodes); };
  proof.hidden = false; press(keys[0]); proof.setAttribute("role", "status");
  pads.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; const i = keys.indexOf(b); play("chime", i - 6); press(b); });
}

// ---------- the chat: a native <dialog>, so focus, Escape and screen readers are handled by the browser. chat.js is fetched when it is first opened
const ask = $("#ask");
let chat;
const chatReady = () => (chat ||= import("./chat.js").catch(() => {
  chat = null;
  $("[data-log]", ask).append(make("p", { className: "msg them", textContent: "I couldn't load my notes. Please check your connection, or message Uzair on WhatsApp from the Contact section." }));
}));
document.addEventListener("pointerover", (e) => { if (e.target.closest?.("[data-ask]")) chatReady(); }, { passive: true });
document.addEventListener("click", (e) => { if (e.target.closest("[data-ask]") && !ask.open) { shut(); ask.showModal(); play("open"); chatReady(); } });
ask.addEventListener("click", (e) => { if (e.target === ask && !inside(e) || e.target.closest("[data-close]") || e.target.closest("a[href^='/'], a[href^='#']")) ask.close(); });
// a press on the dimmed page counts as a press on the dialog itself, so check where it landed
function inside({ clientX: x, clientY: y }) {
  const { left, right, top, bottom } = ask.getBoundingClientRect();
  return x > left && x < right && y > top && y < bottom;
}

// ---------- the moving light comes last. Not for people who prefer less motion or are saving data
if (!calm && !navigator.connection?.saveData) {
  const begin = () => (window.requestIdleCallback || setTimeout)(() => { if (!end) return; import("./light.js").then((m) => m.start()); import("./guide.js"); });
  if (document.readyState === "complete") begin(); else addEventListener("load", begin, { once: true });
}

// ---------- the order builder, the form, the rating and Share
import("./end.js");
