// The page works without this file. It adds the Ask Uzair panel and the Copy button, closes the phone menu for you, moves
// the highlights that follow you, plays each drawing once, and then loads the moving light (light.js) when everything else is done.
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
const spy = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    const now = target.id && $(`a[href="#${target.id}"]`, links);
    for (const a of $$("a", links)) if (a === now) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
    if (now) place(here, now.offsetLeft, now.offsetWidth, "--w"); else here.classList.remove("on");
  }
}, { rootMargin: "-40% 0px -55%" });
$$("main > section").forEach((s) => spy.observe(s));
// and over the navy section the bar itself turns dark, as real glass would
const bar = $(".top");
new IntersectionObserver(([navy]) => bar.classList.toggle("night", navy.isIntersecting), { rootMargin: "-40px 0px -99%" }).observe($("#contact"));

// ---------- with a mouse: light follows it across the glass, and one highlight slides between the services
if (mouse) {
  addEventListener("pointermove", (e) => {
    const pane = e.target.closest?.(".glass");
    if (!pane) return;
    const box = pane.getBoundingClientRect();
    pane.style.setProperty("--x", `${e.clientX - box.left}px`);
    pane.style.setProperty("--y", `${e.clientY - box.top}px`);
  }, { passive: true });
  const board = $("[data-board]"), glow = make("i", { className: "glow" });
  board.prepend(glow);
  board.addEventListener("pointerover", (e) => {
    const row = e.target.closest("tbody tr");
    if (row) place(glow, row.offsetTop, row.offsetHeight, "--h");
  });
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
if (navigator.clipboard) {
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

// ---------- Ask Uzair: a native <dialog>, so focus, Escape and screen readers are handled by the browser
const ask = $("#ask"), bubble = $("[data-bubble]", ask), pose = $("[data-pose]", ask);
const answers = JSON.parse($("#ask-data").textContent);
$("[data-ask]").addEventListener("click", () => { shut(); ask.showModal(); });
ask.addEventListener("click", (e) => {
  if (e.target === ask && !inside(e) || e.target.closest("[data-close]")) return ask.close();
  if (e.target.closest("a[href^='#']")) return ask.close();
  const button = e.target.closest("[data-q]");
  if (!button) return;
  const { q, a, links: more, pose: p } = answers[button.dataset.q];
  const row = make("p"), title = make("p");
  title.append(make("b", { textContent: q }));
  for (const [text, href] of more) row.append(make("a", { textContent: text, href, ...(/^https?:/.test(href) ? { target: "_blank", rel: "noopener" } : href.endsWith(".pdf") ? { download: "" } : {}) }));
  bubble.replaceChildren(title, make("p", { textContent: a }), ...(more.length ? [row] : []));
  for (const b of $$("[data-q]", ask)) b.setAttribute("aria-pressed", b === button);
  const next = make("img", { src: `/img/ask-${p}.webp` });
  next.decode().then(() => { pose.src = next.src; pose.width = next.width; pose.height = next.height; }).catch(() => {});
  ask.scrollTop = 0;
});
// a press on the dimmed page counts as a press on the dialog itself, so check where it landed
function inside({ clientX: x, clientY: y }) {
  const { left, right, top, bottom } = ask.getBoundingClientRect();
  return x > left && x < right && y > top && y < bottom;
}

// ---------- the moving light comes last. Not for people who prefer less motion or are saving data
if (!calm && !navigator.connection?.saveData) {
  const begin = () => (window.requestIdleCallback || setTimeout)(() => import("./light.js").then((m) => m.start()));
  if (document.readyState === "complete") begin(); else addEventListener("load", begin, { once: true });
}
