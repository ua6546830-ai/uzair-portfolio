// The end of the page: the order builder, the contact form, the rating and Share. The form and the rating post to /api/message, which emails
// Uzair. If that is not set up or fails, the same words are handed to WhatsApp or email, so nothing a visitor wrote is ever lost
import { play } from "./sound.js";
const $ = (q, root = document) => root.querySelector(q), $$ = (q, root = document) => [...root.querySelectorAll(q)];
const WA = $('.dock a[href^="https://wa.me/"]').href.split("?")[0], MAIL = $('.dock a[href^="mailto:"]').href;
const aim = (box, text, subject) => { $('[data-by="wa"]', box).href = `${WA}?text=${encodeURIComponent(text)}`; const m = $('[data-by="mail"]', box); if (m) m.href = `${MAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`; };
let door; // is the inbox set up? Asked once, when someone starts to write
const ready = () => (door ||= fetch("/api/message").then((r) => r.ok && r.json()).then((d) => !!d?.ready).catch(() => false));
const post = (body) => fetch("/api/message", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(12000) }).then((r) => r.ok, () => false);
const born = Date.now();

// ---------- order one like this
const order = $("[data-order]");
if (order) {
  const low = (t) => t[0].toLowerCase() + t.slice(1), out = $("[data-out]", order);
  const list = (a) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}`);
  const draw = () => {
    const f = new FormData(order), parts = f.getAll("parts").map(low);
    const text = [order.dataset.open, `It is for ${low(f.get("for"))}.`, parts.length && `I’d like ${list(parts)}.`, `Timing: ${low(f.get("when"))}.`, order.dataset.closeLine].filter(Boolean).join(" ");
    out.textContent = text; aim(order, `Hello Uzair. ${text}`, "A website like yours");
  };
  order.addEventListener("change", draw); order.addEventListener("submit", (e) => e.preventDefault()); draw();
}

// ---------- write to me
const write = $("[data-write]");
if (write) {
  const words = JSON.parse(write.dataset.words), said = $("[data-said]", write), other = $("[data-other]", write), go = $("button[type=submit]", write);
  write.hidden = false; write.noValidate = true; write.addEventListener("focusin", ready, { once: true });
  const hand = (line, v) => { said.textContent = line; aim(other, `Hello Uzair, this is ${v.name} (${v.reach}). ${v.text}`, `A message from ${v.name}`); other.hidden = false; };
  write.addEventListener("input", (e) => { e.target.removeAttribute("aria-invalid"); other.hidden = true; if (said.textContent) said.textContent = ""; });
  write.addEventListener("submit", async (e) => {
    e.preventDefault(); if (go.disabled) return;
    const v = Object.fromEntries([...new FormData(write)].map(([k, x]) => [k, x.trim()])), empty = ["name", "reach", "text"].filter((k) => !v[k]);
    for (const k of ["name", "reach", "text"]) write.elements[k].toggleAttribute("aria-invalid", empty.includes(k)), empty.includes(k) && write.elements[k].setAttribute("aria-invalid", "true");
    if (empty.length) { said.textContent = words.missing; write.elements[empty[0]].focus(); return; }
    go.disabled = true; write.setAttribute("aria-busy", "true");
    const open = await ready(), ok = open && await post({ kind: "message", ...v, took: Date.now() - born });
    go.disabled = false; write.removeAttribute("aria-busy");
    if (ok) { said.textContent = words.sent; write.reset(); play("ding"); } else hand(open ? words.failed : words.ready, v);
  });
}

// ---------- rate the site
const rate = $("[data-rate]");
if (rate) {
  const names = rate.dataset.names.split("|"), said = $("[data-said]", rate), send = $("button", rate), wa = $("[data-by]", rate), boxes = $$("input", rate); rate.hidden = false;
  const kept = +(() => { try { return localStorage.getItem("ua-stars"); } catch {} })(); if (kept) { boxes[kept - 1].checked = true; paint(kept); }
  function paint(n) { rate.style.setProperty("--n", n); boxes.forEach((b, i) => b.parentNode.classList.toggle("lit", i < n)); }
  rate.addEventListener("change", async (e) => {
    const n = +e.target.value; paint(n); said.textContent = names[n - 1]; play("chime", n - 1);
    wa.href = `${WA}?text=${encodeURIComponent(`Hello Uzair. I rate your website ${n} out of 5: ${names[n - 1].toLowerCase()}.`)}`;
    const open = await ready(); send.hidden = !open; wa.hidden = open;
  });
  rate.addEventListener("submit", async (e) => {
    e.preventDefault(); const n = +new FormData(rate).get("stars"); if (!n || send.disabled) return; send.disabled = true;
    const ok = await post({ kind: "rating", stars: n, took: Date.now() - born }); send.disabled = false;
    if (ok) { try { localStorage.setItem("ua-stars", n); } catch {} said.textContent = rate.dataset.sent; send.hidden = true; play("ding"); } else { send.hidden = true; wa.hidden = false; }
  });
}

// ---------- share: the phone's own share sheet, or a copied link
for (const b of $$("[data-share]")) { b.hidden = false; b.addEventListener("click", async () => {
  const it = { title: document.title, url: $("link[rel=canonical]")?.href || location.href };
  try { if (navigator.share) await navigator.share(it); else { await navigator.clipboard.writeText(it.url); b.textContent = "Link copied"; setTimeout(() => (b.textContent = "Share"), 2500); } } catch {}
}); }
