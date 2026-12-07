// Interface components, ported to plain JavaScript for this site:
// PillNav, MagnificationDock, project list reveal, mascot companion (Ask Uzair), MasonryGallery,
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


  // ---------- UI sound: synthesised with Web Audio (no files). Off until the visitor turns it on; the choice is remembered.
  const SFX = (() => {
    let ctx = null, on = false, last = 0;
    try { on = localStorage.getItem("ua-sound") === "on"; } catch (e) { /* private mode */ }
    const ac = () => { if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); } if (ctx.state === "suspended") ctx.resume(); return ctx; };
    const tone = (f1, f2, dur, type = "sine", vol = .05, delay = 0) => {
      const a = ac(); if (!a) return;
      const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.setValueAtTime(f1, t); if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
    };
    const swish = (dur = .16, vol = .05) => {
      const a = ac(); if (!a) return;
      const n = a.createBuffer(1, a.sampleRate * dur, a.sampleRate), d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      f.type = "bandpass"; f.frequency.setValueAtTime(900, a.currentTime); f.frequency.exponentialRampToValueAtTime(3200, a.currentTime + dur); f.Q.value = .8;
      g.gain.value = vol; src.buffer = n; src.connect(f).connect(g).connect(a.destination); src.start();
    };
    const SOUNDS = {
      hover: () => tone(2200, 2000, .03, "sine", .012),
      tap: () => { tone(620, 880, .06, "triangle", .045); },
      pop: () => tone(420, 980, .1, "sine", .05),
      open: () => { tone(880, 880, .22, "sine", .04); tone(1320, 1320, .3, "sine", .03, .07); },
      close: () => tone(700, 420, .12, "sine", .035),
      msg: () => { tone(1040, 1040, .07, "sine", .03); tone(1560, 1560, .09, "sine", .02, .05); },
      paper: () => swish(.18, .06),
      on: () => { tone(660, 660, .1, "sine", .04); tone(990, 990, .14, "sine", .04, .08); tone(1320, 1320, .2, "sine", .03, .16); },
    };
    const play = (k) => { if (!on || !SOUNDS[k]) return; if (k === "hover") { const t = performance.now(); if (t - last < 70) return; last = t; } SOUNDS[k](); };
    const set = (v) => { on = v; try { localStorage.setItem("ua-sound", v ? "on" : "off"); } catch (e) { /* ignore */ } $$(".snd").forEach((b) => b.setAttribute("aria-pressed", String(v))); if (v) { ac(); SOUNDS.on(); } };
    $$(".snd").forEach((b) => { b.setAttribute("aria-pressed", String(on)); b.addEventListener("click", () => set(!on)); });
    // event-wide hooks: soft tick on hover, tap on press
    const hov = ".btn, .beam, .pill, .prow, .dock-i, .list-row, .go, .contact-rows a, .ask-q button, .ask-links a, .path-links a, .folder, .buddy-btn, .m-item";
    if (fine) document.addEventListener("pointerover", (e) => { const el = e.target.closest(hov); if (el && !el.contains(e.relatedTarget)) play("hover"); });
    document.addEventListener("click", (e) => { if (e.target.closest(".snd")) return; if (e.target.closest("a, button, summary")) play("tap"); });
    return { play };
  })();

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
    let lastY = scrollY;
    // reading down hides it, scrolling up brings it back: it never sits on the text being read
    const show = () => {
      const y = scrollY, up = y < lastY - 2, down = y > lastY + 2; lastY = y;
      const past = y > (hero ? hero.offsetHeight * .7 : 400);
      const atEnd = close && close.getBoundingClientRect().top < innerHeight * .75;
      if (!past || atEnd) dock.classList.remove("show");
      else if (up) dock.classList.add("show");
      else if (down) dock.classList.remove("show");
    };
    addEventListener("scroll", show, { passive: true }); show();
  }

  // ---------- Project list: clip-path image reveal on hover (CSS) + a "View" circle that follows the pointer
  const plist = $("[data-plist]"), dot = $(".view-dot");
  if (plist && dot && fine && motion) {
    let x = 0, y = 0, cx = 0, cy = 0, raf = 0;
    const loop = () => { cx += (x - cx) * .18; cy += (y - cy) * .18; dot.style.transform = `translate(${cx}px, ${cy}px)`; raf = Math.abs(x - cx) + Math.abs(y - cy) > .3 ? requestAnimationFrame(loop) : 0; };
    plist.addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; if (!dot.classList.contains("on")) { cx = x; cy = y; } dot.classList.add("on"); if (!raf) raf = requestAnimationFrame(loop); });
    plist.addEventListener("pointerleave", () => dot.classList.remove("on"));
  }

  // ---------- Mascot companion: follows the reader through every section, changes pose, opens "Ask Uzair"
  const buddy = $("[data-buddy]");
  if (buddy) {
    const btnB = $(".buddy-btn", buddy), img = $(".buddy-img", buddy), say = $(".buddy-say", buddy), panel = $("#ask", buddy);
    const log = $(".ask-log", buddy), data = JSON.parse(($("#ask-data") || {}).textContent || "[]");
    const POSES = {
      about: ["present", "Ask me anything"], work: ["laptop", "Want a demo?"], more: ["idea", "More builds here"],
      experience: ["thumbs-up", "Need the résumé?"], field: ["present", "Ask Uzair"], education: ["idea", "Ask about training"],
      faq: ["idea", "Got a question?"], contact: ["wave", "Say salaam!"],
    };
    let pose = "master";
    const setPose = (k, line) => {
      if (line) say.textContent = line;
      if (k === pose) return; pose = k;
      img.src = `/img/buddy-${k}.webp`;
      if (motion) { buddy.classList.remove("pop"); void buddy.offsetWidth; buddy.classList.add("pop"); }
      SFX.play("pop");
    };
    // preload the poses so a swap never flashes
    Object.values(POSES).forEach(([k]) => { const im = new Image(); im.src = `/img/buddy-${k}.webp`; });
    if (!buddy.hasAttribute("data-static")) {
      const secs = Object.keys(POSES).map((id) => [id, document.getElementById(id) || ($(`#${id}-h`) || { closest: () => null }).closest("section")]).filter(([, el]) => el);
      const hero = $(".hero"), trav = $(".traveller");
      const onScroll = () => {
        const mid = innerHeight * .5;
        let cur = null; secs.forEach(([id, el]) => { const r = el.getBoundingClientRect(); if (r.top < mid && r.bottom > mid) cur = id; });
        if (cur && panel.hidden) setPose(POSES[cur][0], POSES[cur][1]);
        // on wide screens the big travelling mascot owns the top of the page; the companion takes over after it
        const travOn = !!trav && getComputedStyle(trav).display !== "none" && trav.style.visibility === "visible";
        const want = !panel.hidden || (scrollY > (hero ? hero.offsetHeight * .6 : 300) && !travOn);
        // on phones the mascot steps aside while reading down, and returns on scroll up or at the contact section
        const y = scrollY, down = y > (buddy._y || 0) + 2, up = y < (buddy._y || 0) - 2; buddy._y = y;
        const atEnd = (document.getElementById("contact") || { getBoundingClientRect: () => ({ top: 1e9 }) }).getBoundingClientRect().top < innerHeight * .8;
        if (innerWidth < 900 && panel.hidden && want && !atEnd) { if (down) buddy.classList.add("aside"); else if (up) buddy.classList.remove("aside"); } else buddy.classList.remove("aside");
        buddy.classList.toggle("show", want);
      };
      // run after main.js has moved the big mascot for this frame, so the hand-over never misses a jump
      let q = 0; const later = () => { if (!q) q = requestAnimationFrame(() => requestAnimationFrame(() => { q = 0; onScroll(); })); };
      addEventListener("scroll", later, { passive: true }); addEventListener("load", later); later();
    } else { buddy.classList.add("show"); setPose("wave", "Ask Uzair"); }

    // the chat panel: answers come from the site's own content, typed after a short pause
    const add = (cls, html) => { const p = document.createElement("div"); p.className = "msg " + cls; p.innerHTML = html; log.appendChild(p); log.scrollTop = log.scrollHeight; return p; };
    const esc = (t) => String(t).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
    const open = (v) => {
      panel.hidden = !v; btnB.setAttribute("aria-expanded", String(v)); buddy.classList.toggle("open", v); SFX.play(v ? "open" : "close");
      if (v) { buddy.classList.add("show"); setPose("wave", "Ask Uzair"); ($("button[data-q]", panel) || panel).focus(); } else btnB.focus();
    };
    btnB.addEventListener("click", () => open(panel.hidden));
    $(".ask-x", panel).addEventListener("click", () => open(false));
    addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) open(false); });
    $$("button[data-q]", panel).forEach((b) => b.addEventListener("click", () => {
      const [q, a, links] = data[+b.dataset.q];
      add("out", esc(q));
      const t = add("in typing", "<i></i><i></i><i></i>");
      setTimeout(() => {
        t.classList.remove("typing"); SFX.play("msg");
        t.innerHTML = esc(a) + (links && links.length ? `<span class="msg-links">${links.map(([l, u]) => `<a href="${esc(u)}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ""}>${esc(l)} →</a>`).join("")}</span>` : "");
        log.scrollTop = log.scrollHeight;
        $$("a[href^='#']", t).forEach((a2) => a2.addEventListener("click", () => open(false)));
      }, motion ? 650 : 0);
    }));
    if (/[?&]ask=1/.test(location.search)) open(true);
  }

  // ---------- MasonryGallery: shortest-column placement, blur to focus on first view
  const mas = $("[data-masonry]");
  if (mas) {
    const items = $$(".m-item", mas);
    const cols = () => { const w = mas.clientWidth; return w >= 1100 ? 4 : w >= 760 ? 3 : 2; };
    const lay = () => {
      const n = cols(), gap = mas.clientWidth < 500 ? 10 : 16, cw = (mas.clientWidth - gap * (n - 1)) / n, hs = Array(n).fill(0);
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
    const set = (open) => { SFX.play("paper"); f.classList.toggle("open", open); f.setAttribute("aria-expanded", String(open)); if (!open) papers.forEach((p) => p.style.removeProperty("--m")); };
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
