import { STEPS, NAMES, FAQ, DATES, lastTest } from "./steps.js";
const $ = (q) => document.querySelector(q), KEY = "circle-guide-1", c = 2 * Math.PI * 44, part = c / 5;
const T = { steps: ["میرا قدم", "My step"], dates: ["تاریخیں", "My dates"], asks: ["سوالات", "Questions"], back: ["پیچھے", "Back"], again: ["شروع سے", "Start again"], leave: ["فوراً بند کریں", "Leave quickly"], of: ["قدم {n} از 5", "Step {n} of 5"] };
let en = new URLSearchParams(location.search).get("lang") === "en", tab = "steps", path = ["first"], D = {}, sure = false;
try { D = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch {} };
const w = (p) => p[+en], esc = (t) => String(t).replace(/[&<>"']/g, (x) => `&#${x.charCodeAt(0)};`);
const long = (d) => new Date(d + "T12:00:00Z").toLocaleDateString(en ? "en-GB" : "ur-PK-u-nu-latn", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const ring = (at) => `<svg class="ring big ${at > 4 ? "close" : ""}" viewBox="0 0 100 100" role="img" aria-label="${esc(at > 4 ? w(STEPS.done.title) : w(T.of).replace("{n}", at + 1))}">${NAMES.map((_, i) => `<circle cx="50" cy="50" r="44" class="${i < at ? "on" : i === at ? "next" : ""}" stroke-dasharray="${part - 11} ${c - part + 11}" stroke-dashoffset="${-(i * part + 5.5)}"/>`).join("")}</svg>`;
const due = () => (D.end ? `<p class="due">${w(["ٹیسٹ اس دن یا اس کے بعد:", "Test on or after:"])} <b>${long(lastTest(D.end))}</b></p>` : "");

function steps() {
  const s = STEPS[path.at(-1)];
  return `<section class="stage">
  <div class="turn">${ring(s.at)}<p class="num">${s.at > 4 ? "" : `<b dir="ltr">${s.at + 1}</b><span>${w(NAMES[s.at])}</span>`}</p></div>
  <div class="ask"><h1 tabindex="-1">${w(s.title)}</h1><p class="lead">${w(s.text)}</p>
  ${s.date ? `<label class="date"><span class="sr">${w(DATES[3][1])}</span><input type="date" data-d="end" value="${esc(D.end || "")}"></label><div id="due">${due()}</div>` : ""}
  <div class="answers">${(s.answers || []).map(([t, to], i) => `<button class="${i ? "ghost" : "go"}" data-to="${to}">${w(t)}</button>`).join("")}</div>
  ${path.length > 1 ? `<div class="picks"><button class="text" data-do="back">${w(T.back)}</button><button class="text" data-do="again">${w(T.again)}</button></div>` : ""}</div></section>`;
}
const dates = () => `<div class="page"><h1 tabindex="-1">${w(["میری تاریخیں", "My dates"])}</h1><p class="hint">${w(["یہ صرف اسی فون میں رہتی ہیں۔ اگر گھر میں کوئی اور یہ فون استعمال کرتا ہے تو یہاں کچھ نہ لکھیں۔", "These stay on this phone only. If someone else uses this phone, do not write anything here."])}</p>
  <div class="grid">${DATES.map(([k, t]) => `<label>${w(t)}<input type="date" data-d="${k}" value="${esc(D[k] || "")}"></label>`).join("")}</div><div id="due">${due()}</div>
  <label class="wide">${w(["ڈاکٹر سے کیا پوچھنا ہے؟", "What do I want to ask the doctor?"])}<textarea rows="4" data-d="note">${esc(D.note || "")}</textarea></label>
  <div class="acts"><button class="solid" data-do="copy">${w(["کاپی کریں", "Copy"])}</button><button class="line" data-do="wipe">${sure ? w(["ہاں، سب مٹا دیں", "Yes, delete everything"]) : w(["سب مٹائیں", "Delete everything"])}</button></div><p id="msg" role="status"></p></div>`;
const asks = () => `<div class="page"><h1 tabindex="-1">${w(["عام سوالات", "Common questions"])}</h1><div class="faq">${FAQ.map(([q, a]) => `<details><summary>${w(q)}</summary><p>${w(a)}</p></details>`).join("")}</div>
  <p class="hint">${w(["ماخذ:", "Source:"])} <a href="https://www.who.int/news-room/fact-sheets/detail/hepatitis-c" lang="en" dir="ltr">World Health Organization</a></p></div>`;

function draw(focus) {
  document.documentElement.lang = en ? "en" : "ur"; document.documentElement.dir = en ? "ltr" : "rtl"; document.title = en ? "My next step" : "میرا اگلا قدم";
  $("#bar").innerHTML = `<div class="glass"><nav aria-label="${w(["صفحے", "Pages"])}">${["steps", "dates", "asks"].map((k) => `<button data-tab="${k}" ${tab === k ? 'aria-current="page"' : ""}>${w(T[k])}</button>`).join("")}</nav><button class="tongue" data-do="tongue" lang="${en ? "ur" : "en"}">${en ? "اردو" : "English"}</button><button class="quick" data-do="leave">${w(T.leave)}</button></div>`;
  $("#main").innerHTML = { steps, dates, asks }[tab]();
  $("#foot").innerHTML = `<p>${w(["ابتدائی مسودہ۔ ابھی کسی ڈاکٹر نے اسے منظور نہیں کیا۔ یہ ڈاکٹر کے مشورے کا بدل نہیں۔", "Early draft. No doctor has approved it yet. It does not replace medical advice."])} <a href="/circle">${w(["کلینک کا صفحہ", "The clinic's side"])}</a></p>`;
  if (focus) { $("#main h1")?.focus({ preventScroll: true }); scrollTo(0, 0); }
}
const DO = {
  back: () => { path.pop(); draw(true); }, again: () => { path = ["first"]; draw(true); },
  tongue: () => { en = !en; draw(); $(".tongue").focus(); },
  leave: () => { document.body.hidden = true; location.replace("https://www.google.com"); },
  copy: async () => { const t = [...DATES.map(([k, n]) => `${w(n)}: ${D[k] ? long(D[k]) : "-"}`), D.note || ""].join("\n"); try { await navigator.clipboard.writeText(t); $("#msg").textContent = w(["کاپی ہو گیا۔", "Copied."]); } catch { $("#msg").textContent = w(["کاپی نہیں ہوا۔ تصویر لے لیں۔", "Could not copy. Take a screenshot."]); } },
  wipe: () => { if (!sure) { sure = true; draw(); $("[data-do=wipe]").focus(); return; } sure = false; D = {}; try { localStorage.removeItem(KEY); } catch {} draw(true); $("#msg").textContent = w(["سب مٹا دیا گیا۔", "Everything is deleted."]); },
};
document.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; const d = b.dataset; if (d.do !== "wipe") sure = false; if (d.to) { path.push(d.to); draw(true); } else if (d.tab) { tab = d.tab; draw(true); } else if (d.do) DO[d.do](); });
document.addEventListener("input", (e) => { const k = e.target.dataset?.d; if (!k) return; D[k] = e.target.value; keep(); if (k === "end") $("#due").innerHTML = due(); });
draw();
