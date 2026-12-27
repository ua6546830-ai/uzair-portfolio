// Decides whether the page moves, before anything else runs, and makes the scroll scenes work in every browser.
// 1. A visitor's own choice (the Motion button) wins over the phone's "remove animations" setting. window.still is true when nothing should move.
// 2. Browsers without scroll-driven animations drop those rules. The build leaves a copy of each timeline in --tl, --rg and --vt, so this file can
//    put the rules back and move each animation to where the scroll is.
(() => {
  let choice = null; try { choice = localStorage.getItem("ua-motion"); } catch {}
  const asks = matchMedia("(prefers-reduced-motion: reduce)").matches, still = window.still = choice ? choice === "off" : asks;
  const root = document.documentElement; root.classList.toggle("still", still);
  const rules = (at, f) => { for (let i = at.cssRules.length - 1; i >= 0; i--) { const r = at.cssRules[i]; if (r.cssRules?.length && !(r instanceof CSSKeyframesRule)) rules(r, f); f(r, at, i); } };
  const sheets = () => [...document.styleSheets].filter((s) => { try { return s.cssRules; } catch { return false; } });
  if (still !== asks) for (const s of sheets()) rules(s, (r) => { const m = r.media?.mediaText || ""; if (m.includes("prefers-reduced-motion")) r.media.mediaText = m.includes("no-preference") !== still ? "all" : "not all"; });
  addEventListener("click", (e) => {
    if (!e.target.closest?.("[data-motion]")) return;
    try { localStorage.setItem("ua-motion", still ? "on" : "off"); sessionStorage.removeItem("ua-in"); } catch {}
    scrollTo({ top: 0, behavior: "instant" }); location.reload();
  });
  addEventListener("DOMContentLoaded", () => { for (const b of document.querySelectorAll("[data-motion]")) { b.setAttribute("aria-pressed", !still); if (b.dataset.motion === "ask") b.hidden = !still; } });
  if (still || CSS.supports("animation-timeline: view()")) return;

  for (const s of sheets()) {
    rules(s, (r, at, i) => { if (r instanceof CSSSupportsRule && r.conditionText.includes("animation-timeline")) at.insertRule(`@media all{${[...r.cssRules].map((x) => x.cssText).join("")}}`, i + 1); });
    s.insertRule("*,*::before,*::after{--tl:none;--rg:none;--vt:none}", 0);
  }
  const list = (v) => v.split(/,(?![^(]*\))/).map((x) => x.trim()), prop = (el, n, p) => getComputedStyle(el, p || null).getPropertyValue(n).trim();
  const sum = (t) => t.replace(/calc|[()%]/g, "").split("+").reduce((a, x) => a + x.split("*").reduce((b, y) => b * parseFloat(y), 1), 0) / 100;
  const box = (el) => {
    let host = el; while (!(host instanceof HTMLElement)) host = host.parentElement;
    let top = 0; const h = host.offsetHeight; for (let n = host; n; n = n.offsetParent) top += n.offsetTop;
    return [top, h];
  };
  // where a named point of the journey through the screen is, as a scroll position
  const spot = (name, k, [t, h], a, b) => {
    const p = { cover: [t - b, t + h - a], entry: [t - b, Math.min(t + h - b, t - a)], contain: [Math.min(t + h - b, t - a), Math.max(t + h - b, t - a)], exit: [Math.max(t + h - b, t - a), t + h - a], "entry-crossing": [t - b, t + h - b], "exit-crossing": [t - a, t + h - a] }[name];
    return p[0] + (p[1] - p[0]) * k;
  };
  let all = [], queued = false;
  const move = () => { queued = false; const y = scrollY; for (const x of all) { const p = Math.min(1, Math.max(0, (y - x.from) / (x.to - x.from || 1))); if (p !== x.p) { x.p = p; x.a.currentTime = p * 1000; } } };
  const later = () => { if (!queued) { queued = true; requestAnimationFrame(move); } };
  const measure = () => {
    all = []; const vh = innerHeight;
    // a sticky box is measured where it starts, not where it is held right now
    const held = [...document.querySelectorAll("main *")].filter((n) => getComputedStyle(n).position === "sticky"); for (const n of held) n.style.position = "static";
    for (const a of document.getAnimations()) {
      const el = a.effect?.target, pseudo = a.effect?.pseudoElement; if (!a.animationName || !el) continue;
      const cs = getComputedStyle(el, pseudo || null), i = cs.animationName.split(", ").indexOf(a.animationName), tls = list(cs.getPropertyValue("--tl")), tl = tls[i % tls.length];
      if (i < 0 || !tl || tl === "none" || tl === "auto") continue;
      let from, to;
      if (tl.startsWith("scroll(")) { from = 0; to = document.documentElement.scrollHeight - vh; }
      else {
        let on = el, top = 0, bottom = vh; const inset = tl.match(/([\d.]+)% ([\d.]+)%/);
        if (inset) { top = vh * inset[1] / 100; bottom = vh * (1 - inset[2] / 100); }
        if (tl.startsWith("--")) { while (on && !list(prop(on, "--vt")).includes(tl)) on = on.parentElement; if (!on) continue; }
        const rgs = list(cs.getPropertyValue("--rg")), rg = rgs[i % rgs.length], w = [...(/none|normal/.test(rg) ? "cover" : rg).matchAll(/([a-z]+(?:-crossing)?)(?:\s+(calc\(.*?\)(?=\s|$)|-?[\d.]+%))?/g)].filter((m) => !m[1].startsWith("calc")), b = box(on);
        from = spot(w[0][1], w[0][2] ? sum(w[0][2]) : 0, b, top, bottom); const z = w[1] || w[0]; to = spot(z[1], w[1] && z[2] ? sum(z[2]) : 1, b, top, bottom);
      }
      if (a.playState !== "paused") a.pause();
      a.effect.updateTiming({ duration: 1000, delay: 0, iterations: 1, fill: "both" }); all.push({ a, from, to });
    }
    for (const n of held) n.style.position = "";
    move();
  };
  let wait; const again = () => { clearTimeout(wait); wait = setTimeout(measure, 120); };
  addEventListener("scroll", later, { passive: true }); addEventListener("load", measure); addEventListener("resize", again);
  addEventListener("DOMContentLoaded", () => { measure(); new ResizeObserver(again).observe(document.body); });
  addEventListener("animationstart", again);
})();
