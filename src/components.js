// Interface components, ported to plain JavaScript for this site:
// PillNav, MagnificationDock, CardSwap (GSAP), MagicBento marquee, MasonryGallery,
// InteractiveFolder, TiltedCard and GlowingEdgeCard. Every one degrades to a still, readable
// layout when motion is reduced or JavaScript is off.
(() => {
  const motion = document.documentElement.classList.contains("motion");
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const onView = (el, fn, opts = { threshold: .25 }) => {
    if (!("IntersectionObserver" in window)) return fn();
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); fn(); } }, opts);
    io.observe(el);
  };

  // ---------- PillNav: the hover circle and label swap are CSS; here only the active section dot
  const pills = $$(".pill[data-sec]");
  if (pills.length && "IntersectionObserver" in window) {
    const map = new Map(pills.map((p) => [$(p.dataset.sec), p]).filter(([s]) => s));
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      const p = map.get(e.target); if (!p) return;
      if (e.isIntersecting) { pills.forEach((x) => { x.classList.remove("on"); x.removeAttribute("aria-current"); }); p.classList.add("on"); p.setAttribute("aria-current", "true"); }
    }), { rootMargin: "-45% 0px -50% 0px" });
    map.forEach((_, s) => io.observe(s));
  }

  // ---------- MagnificationDock: icons grow with pointer distance, eased by a spring each frame
  const dock = $("[data-dock]");
  if (dock) {
    const items = $$(".dock-i", dock), base = 46, mag = 68, dist = 150;
    const st = items.map(() => ({ v: base, vel: 0, t: base }));
    let mx = Infinity, running = false;
    const tick = () => {
      let moving = false;
      items.forEach((el, i) => {
        const s = st[i];
        if (mx === Infinity) s.t = base;
        else { const r = el.getBoundingClientRect(), d = Math.abs(mx - (r.left + r.width / 2)); s.t = d > dist ? base : base + (mag - base) * Math.cos((d / dist) * Math.PI / 2); }
        // spring: stiffness 0.12, damping 0.72
        s.vel = (s.vel + (s.t - s.v) * .12) * .72; s.v += s.vel;
        if (Math.abs(s.t - s.v) > .1 || Math.abs(s.vel) > .1) moving = true;
        el.style.width = el.style.height = s.v.toFixed(2) + "px";
      });
      running = moving; if (moving) requestAnimationFrame(tick);
    };
    const kick = () => { if (!running) { running = true; requestAnimationFrame(tick); } };
    if (motion && fine) {
      dock.addEventListener("pointermove", (e) => { mx = e.clientX; kick(); });
      dock.addEventListener("pointerleave", () => { mx = Infinity; kick(); });
    }
    const hero = $(".hero"), close = $("#contact");
    const show = () => {
      const past = scrollY > (hero ? hero.offsetHeight * .7 : 400);
      const atEnd = close && close.getBoundingClientRect().top < innerHeight * .75;
      dock.classList.toggle("show", past && !atEnd);
    };
    addEventListener("scroll", show, { passive: true }); show();
  }

  // ---------- CardSwap: an elastic stack of screenshots; the front card drops and goes to the back
  const stack = $("[data-swap-stack]");
  if (stack) {
    const cards = $$(".swap-card", stack), n = cards.length, dx = 46, dy = 40, skew = 5;
    const slot = (i) => ({ x: i * dx, y: -i * dy, z: -i * dx * 1.5, zIndex: n - i });
    let order = cards.map((_, i) => i);
    const place = (el, s) => { el.style.zIndex = s.zIndex; el.style.transform = `translate(-50%,-50%) translate3d(${s.x}px,${s.y}px,${s.z}px) skewY(${skew}deg)`; };
    cards.forEach((c, i) => place(c, slot(i)));
    const G = window.gsap;
    if (motion && G) {
      cards.forEach((c, i) => { c.style.transform = ""; G.set(c, { xPercent: -50, yPercent: -50, skewY: skew, transformOrigin: "50% 50%", force3D: true, ...slot(i) }); });
      let tl = null, timer = null, hover = false;
      const swap = () => {
        if (order.length < 2) return;
        const [front, ...rest] = order;
        const el = cards[front];
        tl = G.timeline();
        tl.to(el, { y: "+=520", duration: 2, ease: "elastic.out(0.6,0.9)" });
        tl.addLabel("promote", "-=1.8");
        rest.forEach((idx, i) => {
          const s = slot(i);
          tl.set(cards[idx], { zIndex: s.zIndex }, "promote");
          tl.to(cards[idx], { x: s.x, y: s.y, z: s.z, duration: 2, ease: "elastic.out(0.6,0.9)" }, `promote+=${i * .15}`);
        });
        const back = slot(n - 1);
        tl.addLabel("return", "promote+=0.1");
        tl.call(() => G.set(el, { zIndex: back.zIndex }), null, "return");
        tl.to(el, { x: back.x, y: back.y, z: back.z, duration: 2, ease: "elastic.out(0.6,0.9)" }, "return");
        tl.call(() => { order = [...rest, front]; });
      };
      const start = () => { clearInterval(timer); timer = setInterval(() => { if (!hover && !document.hidden) swap(); }, 4200); };
      const box = stack.closest(".more-grid") || stack;
      box.addEventListener("pointerenter", () => { hover = true; tl && tl.pause(); });
      box.addEventListener("pointerleave", () => { hover = false; tl && tl.play(); });
      onView(stack, () => { swap(); start(); });
      // hovering a row in the list brings its card to the front
      $$("[data-swap]").forEach((row) => row.addEventListener("pointerenter", () => {
        const want = +row.dataset.swap; if (order[0] === want || (tl && tl.isActive())) return;
        order = [want, ...order.filter((x) => x !== want)];
        order.forEach((idx, i) => G.to(cards[idx], { ...slot(i), duration: .9, ease: "elastic.out(0.6,0.9)", onStart: () => G.set(cards[idx], { zIndex: slot(i).zIndex }) }));
      }));
    }
  }

  // ---------- MagicBento marquee: endless slow drift with masked edges; spotlight, edge glow, particles, ripple
  const mq = $("[data-marquee]");
  if (mq) {
    const cards = $$(".bcard", mq);
    if (fine) {
      mq.addEventListener("pointermove", (e) => {
        cards.forEach((c) => {
          const r = c.getBoundingClientRect();
          if (r.right < 0 || r.left > innerWidth) return;
          const x = e.clientX - r.left, y = e.clientY - r.top;
          const d = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom));
          c.style.setProperty("--mx", `${(x / r.width) * 100}%`); c.style.setProperty("--my", `${(y / r.height) * 100}%`);
          c.style.setProperty("--gi", clamp(1 - d / 300, 0, 1).toFixed(3));
        });
      });
      mq.addEventListener("pointerleave", () => cards.forEach((c) => c.style.setProperty("--gi", 0)));
      if (motion) cards.forEach((c) => {
        let live = [], iv = null;
        c.addEventListener("pointerenter", () => {
          clearInterval(iv);
          iv = setInterval(() => {
            if (live.length > 10) return;
            const p = document.createElement("span"); p.className = "b-part";
            p.style.left = Math.random() * 100 + "%"; p.style.top = Math.random() * 100 + "%";
            p.style.setProperty("--px", (Math.random() - .5) * 120 + "px"); p.style.setProperty("--py", (Math.random() - .5) * 120 + "px");
            c.appendChild(p); live.push(p);
            p.addEventListener("animationend", () => { p.remove(); live = live.filter((q) => q !== p); });
          }, 110);
        });
        c.addEventListener("pointerleave", () => clearInterval(iv));
        c.addEventListener("click", (e) => {
          const r = c.getBoundingClientRect(), R = Math.hypot(Math.max(e.clientX - r.left, r.right - e.clientX), Math.max(e.clientY - r.top, r.bottom - e.clientY));
          const w = document.createElement("span"); w.className = "b-ripple";
          Object.assign(w.style, { width: R * 2 + "px", height: R * 2 + "px", left: e.clientX - r.left - R + "px", top: e.clientY - r.top - R + "px" });
          c.appendChild(w); w.addEventListener("animationend", () => w.remove());
        });
      });
    }
    // only drift while on screen
    if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => mq.classList.toggle("paused", !e.isIntersecting)).observe(mq);
  }

  // ---------- MasonryGallery: shortest-column placement, blur to focus on first view
  const mas = $("[data-masonry]");
  if (mas) {
    const items = $$(".m-item", mas);
    const cols = () => { const w = mas.clientWidth; return w >= 1100 ? 4 : w >= 760 ? 3 : w >= 420 ? 2 : 1; };
    const lay = () => {
      const n = cols(), gap = 16, cw = (mas.clientWidth - gap * (n - 1)) / n, hs = Array(n).fill(0);
      items.forEach((it) => {
        const c = hs.indexOf(Math.min(...hs)), h = (+it.dataset.h || 300) * cw / 400;
        Object.assign(it.style, { width: cw + "px", height: h + "px", transform: `translate(${c * (cw + gap)}px, ${hs[c]}px)` });
        hs[c] += h + gap;
      });
      mas.style.height = Math.max(...hs) - gap + "px";
    };
    mas.classList.add("js"); lay();
    let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(lay, 120); });
    if (motion) onView(mas, () => mas.classList.add("seen"), { threshold: .1 }); else mas.classList.add("seen");
  }

  // ---------- InteractiveFolder: click to open and fan the papers; papers follow the pointer a little
  $$(".folder").forEach((f) => {
    const papers = $$(".paper", f);
    const set = (open) => { f.classList.toggle("open", open); f.setAttribute("aria-expanded", String(open)); if (!open) papers.forEach((p) => p.style.removeProperty("--m")); };
    f.addEventListener("click", (e) => { e.stopPropagation(); set(!f.classList.contains("open")); });
    if (motion && fine) f.addEventListener("pointermove", (e) => {
      if (!f.classList.contains("open")) return;
      papers.forEach((p) => { const r = p.getBoundingClientRect(); p.style.setProperty("--m", `translate(${((e.clientX - (r.left + r.width / 2)) * .15).toFixed(1)}px, ${((e.clientY - (r.top + r.height / 2)) * .15).toFixed(1)}px)`); });
    });
    f.addEventListener("pointerleave", () => papers.forEach((p) => p.style.removeProperty("--m")));
  });
  document.addEventListener("click", () => $$(".folder.open").forEach((f) => { f.classList.remove("open"); f.setAttribute("aria-expanded", "false"); }));
  addEventListener("keydown", (e) => { if (e.key === "Escape") $$(".folder.open").forEach((f) => f.click()); });

  // ---------- TiltedCard: rotates toward the pointer, a caption follows it
  if (motion && fine) $$("[data-tilt]").forEach((card) => {
    const inner = $(".tilt-in", card), tip = $(".tilt-tip", card), amp = 12;
    tip.textContent = card.dataset.caption || "";
    let raf = 0, tx = 0, ty = 0, cx = 0, cy = 0, sc = 1, ts = 1;
    const loop = () => {
      cx += (tx - cx) * .12; cy += (ty - cy) * .12; sc += (ts - sc) * .12;
      inner.style.transform = `perspective(900px) rotateX(${cx.toFixed(2)}deg) rotateY(${cy.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) + Math.abs(ts - sc) > .01 ? requestAnimationFrame(loop) : 0;
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(loop); };
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect(), ox = e.clientX - r.left - r.width / 2, oy = e.clientY - r.top - r.height / 2;
      tx = (oy / (r.height / 2)) * -amp; ty = (ox / (r.width / 2)) * amp; ts = 1.05;
      tip.style.transform = `translate(${e.clientX - r.left}px, ${e.clientY - r.top}px)`; card.classList.add("hot"); go();
    });
    card.addEventListener("pointerleave", () => { tx = ty = 0; ts = 1; card.classList.remove("hot"); go(); });
  });

  // ---------- GlowingEdgeCard: the lit edge follows the pointer; one sweep when it first comes into view
  $$("[data-glow]").forEach((card) => {
    const set = (deg, prox) => { card.style.setProperty("--pd", deg.toFixed(1) + "deg"); card.style.setProperty("--pe", prox.toFixed(1)); };
    const fromEvent = (e) => {
      const r = card.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, cx = r.width / 2, cy = r.height / 2;
      const dx = x - cx, dy = y - cy;
      let k = Infinity; if (dx) k = cx / Math.abs(dx); if (dy) k = Math.min(k, cy / Math.abs(dy));
      const edge = clamp(1 / k, 0, 1);
      let deg = Math.atan2(dy, dx) * 180 / Math.PI + 90; if (deg < 0) deg += 360;
      card.style.setProperty("--px", (x / r.width * 100).toFixed(1) + "%"); card.style.setProperty("--py", (y / r.height * 100).toFixed(1) + "%");
      set(deg, edge * 100);
    };
    if (fine) { card.addEventListener("pointermove", fromEvent); card.addEventListener("pointerleave", () => card.style.setProperty("--pe", 0)); }
    if (motion) onView(card, () => {
      card.classList.add("sweeping");
      const t0 = performance.now(), D = 2600;
      const step = (t) => {
        const p = clamp((t - t0) / D, 0, 1), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        set(110 + e * 360, Math.sin(p * Math.PI) * 100);
        if (p < 1) requestAnimationFrame(step); else { card.classList.remove("sweeping"); card.style.setProperty("--pe", 0); }
      };
      requestAnimationFrame(step);
    }, { threshold: .35 });
  });
})();
