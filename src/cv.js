// The CV page: "What are you hiring for?" puts the best matching jobs first, and the numbers count up once.
// The page is complete without this file. A choice stays in the address (/?for=brand), so a link can open with it made.
import { play } from "./sound.js";
const $$ = (q, r = document) => [...r.querySelectorAll(q)], calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const lens = document.querySelector("[data-lens]"), jobs = document.querySelector(".jobs"), byDate = $$("[data-job]", jobs), picks = $$("button", lens), said = document.querySelector("[data-lens-said]");

function choose(b, move) {
  const first = (b.dataset.jobs || "").split(" ").filter(Boolean), skills = (b.dataset.skills || "").split("|"), was = new Map(byDate.map((li) => [li, li.getBoundingClientRect().top]));
  for (const p of picks) p.setAttribute("aria-pressed", p === b);
  const best = first.map((id) => byDate.find((li) => li.dataset.job === id));
  jobs.append(...best, ...byDate.filter((li) => !best.includes(li)));
  for (const li of byDate) li.classList.toggle("fit", best.includes(li));
  for (const d of $$("[data-skill]")) d.classList.toggle("fit", skills.includes(d.dataset.skill));
  if (!move) return;
  said.textContent = best.length ? `${best.length === 1 ? "1 job matches and is" : `${best.length} jobs match and are`} now first.` : "Jobs are in date order.";
  const url = new URL(location); if (b.dataset.for) url.searchParams.set("for", b.dataset.for); else url.searchParams.delete("for"); history.replaceState(history.state, "", url);
  // every job travels from where it was to its new place; the matches pass in front and the others fade back in behind them
  if (!calm) $$("[data-job]", jobs).forEach((li, i) => { li.getAnimations().forEach((a) => a.cancel()); const d = was.get(li) - li.getBoundingClientRect().top; if (Math.abs(d) > 1) li.animate([{ translate: `0 ${d}px`, opacity: best.includes(li) ? 1 : 0 }, { opacity: best.includes(li) ? 1 : 0, offset: .3 }, { translate: "0 0", opacity: 1 }], { duration: 620, delay: i * 25, easing: "cubic-bezier(.22, 1, .36, 1)", fill: "backwards" }); });
}
lens.hidden = false;
lens.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { play("tick"); choose(b, true); } });
const asked = new URLSearchParams(location.search).get("for"), start = asked && picks.find((b) => b.dataset.for === asked);
if (start) choose(start, false);

const medal = document.querySelector("[data-medal]");
medal.addEventListener("click", () => { play("tick"); if (!calm) medal.querySelector(".disc").animate([{ transform: "rotateY(0)" }, { transform: "translateY(-14%) rotateX(10deg) rotateY(540deg)", offset: .5 }, { transform: "rotateY(1080deg)" }], { duration: 1900, easing: "cubic-bezier(.3, .1, .2, 1)" }); });

if (!calm) {
  const run = (el) => {
    const [, n, tail] = el.dataset.end.match(/^(\d+)(.*)$/), t0 = performance.now(), ms = 1500;
    const step = (t) => { const k = Math.min(1, Math.max(0, (t - t0) / ms)); el.textContent = Math.round(n * (1 - (1 - k) ** 3)) + tail; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const seen = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { seen.unobserve(e.target); run(e.target); } }, { rootMargin: "0px 0px -20%" });
  // with a mouse: the portrait leans a little towards it
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const face = document.querySelector(".cv-face");
    face.addEventListener("pointermove", (e) => { const b = face.getBoundingClientRect(); face.style.transform = `perspective(1100px) rotateY(${((e.clientX - b.left) / b.width - .5) * 7}deg) rotateX(${(.5 - (e.clientY - b.top) / b.height) * 6}deg)`; }, { passive: true });
    face.addEventListener("pointerleave", () => { face.style.transform = ""; });
  }
  for (const el of $$("[data-count]")) { el.dataset.end = el.textContent; if (el.getBoundingClientRect().top > innerHeight) seen.observe(el); }
}
