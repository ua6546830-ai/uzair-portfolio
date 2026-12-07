// Uzair Ahmad portfolio: motion and interaction. No dependencies.
(() => {
  const motion = document.documentElement.classList.contains("motion");
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (t) => t * t * (3 - 2 * t);

  // ---------- mobile menu
  const btn = $(".menu-btn"), menu = $("#menu");
  if (btn && menu) {
    const set = (open) => { menu.classList.toggle("open", open); $(".nav").classList.toggle("menu-open", open); btn.setAttribute("aria-expanded", String(open)); btn.textContent = open ? "Close" : "Menu"; document.body.style.overflow = open ? "hidden" : ""; };
    btn.addEventListener("click", () => set(btn.getAttribute("aria-expanded") !== "true"));
    $$("a", menu).forEach((a) => a.addEventListener("click", () => set(false)));
    addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
  }

  // ---------- wordmark letters get an index for the load reveal
  $$(".wordmark").forEach((w) => $$("span", w).forEach((s, i) => s.style.setProperty("--i", i)));

  // ---------- entry reveals: fire once, never un-reveal
  const reveal = $$("[data-reveal]");
  if (motion && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
    reveal.forEach((el) => io.observe(el));
  } else reveal.forEach((el) => el.classList.add("in"));

  // ---------- the travelling mascot + wordmark spread, both bound to scroll position (reversible)
  const trav = $(".traveller"), hero = $(".hero"), arg = $("#about"), work = $("#work");
  const mark = $$(".hero-mark span");
  let stops = [], wide = true;
  const layout = () => {
    const vh = innerHeight, top = (el) => el.getBoundingClientRect().top + scrollY;
    wide = innerWidth >= 900;
    stops = [];
    if (!wide) return;
    const a = top(arg) - 58, w = top(work);
    const lede = $(".argument .lede"), H = trav.offsetHeight, k = .46;
    const seat = lede.getBoundingClientRect().bottom + scrollY + 48 + H * k; // page y where the mascot stands in "What I do"
    // x: fraction of viewport width. y: bottom edge as a fraction of the viewport, or py: a page position (it then scrolls with the page)
    stops = [
      { s: 0, x: .76, y: .93, r: 0, k: 1, o: 1 },
      { s: a * .16, x: .74, y: 1.02, r: 4, k: .82, o: 1 },
      { s: a * .42, x: .7, y: 1.75, r: 10, k: .6, o: 1 },
      { s: a * .5, x: .22, y: 1.75, r: -6, k, o: 1 },
      { s: a * .95, x: .22, py: seat, r: -5, k, o: 1 },
      { s: w - vh * .9, x: .22, py: seat, r: -5, k, o: 1 },
      { s: w - vh * .55, x: .16, py: seat + 60, r: -12, k: .4, o: 0 },
    ];
  };
  const vy = (st, sy, vh) => st.py !== undefined ? (st.py - sy) / vh : st.y;
  const frame = () => {
    const sy = scrollY, vw = innerWidth, vh = innerHeight;
    if (trav && motion && stops.length) {
      let i = 0; while (i < stops.length - 2 && sy > stops[i + 1].s) i++;
      const A = stops[i], B = stops[i + 1];
      const t = smooth(clamp((sy - A.s) / Math.max(1, B.s - A.s)));
      const L = (p) => A[p] + (B[p] - A[p]) * t;
      const Y = vy(A, sy, vh) + (vy(B, sy, vh) - vy(A, sy, vh)) * t;
      const o = sy >= stops[stops.length - 1].s ? 0 : L("o");
      const h = trav.offsetHeight, w = trav.offsetWidth;
      trav.style.transform = `translate(${L("x") * vw - w / 2}px, ${Y * vh - h}px) rotate(${L("r")}deg) scale(${L("k")})`;
      trav.style.opacity = o;
      trav.style.visibility = o <= 0.01 ? "hidden" : "visible";
    } else if (trav) trav.style.visibility = "hidden";
    if (motion && hero && mark.length) {
      const p = clamp(sy / hero.offsetHeight), mid = (mark.length - 1) / 2;
      mark.forEach((s, i) => { s.style.transform = p > 0 ? `translate(${(i - mid) * p * 1.6}vw, ${p * 34}%)` : ""; });
    }
  };
  let ticking = false;
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { frame(); ticking = false; }); } };
  if (trav && motion) {
    const go = () => { layout(); frame(); };
    if (trav.complete) go(); else trav.addEventListener("load", go);
    addEventListener("resize", go);
    addEventListener("load", go);
    addEventListener("scroll", onScroll, { passive: true });
  }

})();

// Second layer: nav state, progress, hero drift, counters, local clock, staggered reveals, heading wipes, card parallax
(() => {
  const motion = document.documentElement.classList.contains("motion");
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const nav = $(".nav"), bar = $(".progress"), heroCopy = $(".hero-copy"), hero = $(".hero");
  const pars = $$("[data-par]");

  // Karachi clock: a recruiter abroad sees at a glance whether it is a sensible hour to call
  const clock = $("[data-clock]");
  if (clock) {
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Karachi" });
    const tick = () => { clock.textContent = fmt.format(new Date()); clock.dateTime = new Date().toISOString(); };
    tick(); setInterval(tick, 30000);
  }

  // count the hero figures up once (keeps prefix, suffix and decimals: "+86.77%", "127+", "3.7")
  if (motion) $$(".specs b").forEach((b, n) => {
    const m = b.textContent.match(/^([^\d]*)([\d.]+)(.*)$/); if (!m) return;
    const [, pre, num, post] = m, end = parseFloat(num), dec = (num.split(".")[1] || "").length;
    b.style.minWidth = b.offsetWidth + "px";
    const t0 = performance.now() + 500 + n * 120, D = 1400;
    const step = (t) => {
      const p = Math.min(1, Math.max(0, (t - t0) / D)), e = 1 - Math.pow(1 - p, 4);
      b.textContent = pre + (end * e).toFixed(dec) + post;
      if (p < 1) requestAnimationFrame(step);
    };
    b.textContent = pre + (0).toFixed(dec) + post; requestAnimationFrame(step);
  });

  // staggered children and heading wipes, fired once
  $$("[data-stagger]").forEach((list) => [...list.children].forEach((c, i) => c.style.setProperty("--d", `${Math.min(i, 8) * 70}ms`)));
  const targets = [...$$("[data-stagger]"), ...$$(".sec-head h2, .close h2")];
  if (motion && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -10% 0px" });
    targets.forEach((el) => io.observe(el));
  } else targets.forEach((el) => el.classList.add("in"));

  let ticking = false;
  const frame = () => {
    ticking = false;
    const sy = scrollY, vh = innerHeight, max = document.documentElement.scrollHeight - vh;
    if (nav) nav.classList.toggle("scrolled", sy > 24);
    if (bar) bar.style.transform = `scaleX(${max > 0 ? sy / max : 0})`;
    if (!motion) return;
    if (heroCopy && hero && sy < hero.offsetHeight) {
      heroCopy.style.transform = sy > 0 ? `translateY(${-sy * .18}px)` : "";
      heroCopy.style.opacity = String(Math.max(0, 1 - sy / (hero.offsetHeight * .75)));
    }
    pars.forEach((el) => {
      const r = el.getBoundingClientRect(); if (r.bottom < -200 || r.top > vh + 200) return;
      const k = ((r.top + r.height / 2) - vh / 2) / vh; // -1..1 around the centre of the screen
      el.style.transform = innerWidth > 900 ? `translateY(${(k * 60 * +el.dataset.par).toFixed(1)}px)` : "";
    });
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll); frame();
})();
