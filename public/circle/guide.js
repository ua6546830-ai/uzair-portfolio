// The patient's side. app.js draws it and passes on every press (data-g).
import { STEPS, NAMES, FAQ, DATES, WHY, WHEN, ICONS, lastTest } from "./steps.js";
import * as L from "./logic.js";
const KEY = "circle-guide-1", c = 2 * Math.PI * 44, part = c / 5, $ = (q) => document.querySelector(q);
let en = false, path = ["first"], D = {}, sure = false, H = {};
try { D = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch {} };
const w = (p) => p[+en], esc = (t) => String(t).replace(/[&<>"']/g, (x) => `&#${x.charCodeAt(0)};`);
const long = (d) => new Date(d + "T12:00:00Z").toLocaleDateString(en ? "en-GB" : "ur-PK-u-nu-latn", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const lang = () => (en ? "en" : "ur"), setLang = (l) => { en = l === "en"; }, setPath = (p) => { path = p; H = {}; };
export const TABS = [["steps", ["میرا قدم", "My step"], "ring"], ["dates", ["تاریخیں", "My dates"], "day"], ["asks", ["سوالات", "Questions"], "help"]];
export const words = { leave: () => w(["فوراً بند کریں", "Leave quickly"]), foot: () => w(["ابتدائی مسودہ۔ ابھی کسی ڈاکٹر نے اسے منظور نہیں کیا۔ یہ ڈاکٹر کے مشورے کا بدل نہیں۔", "Early draft. No doctor has approved it yet. It does not replace medical advice."]), tab: w };

const ring = (at) => `<div class="turn"><svg class="ring big ${at > 4 ? "close" : ""}" viewBox="0 0 100 100" aria-hidden="true">${NAMES.map((_, i) => `<circle cx="50" cy="50" r="44" class="${i < at ? "on" : i === at ? "next" : ""}" stroke-dasharray="${part - 11} ${c - part + 11}" stroke-dashoffset="${-(i * part + 5.5)}"/>`).join("")}</svg><svg class="mark" viewBox="0 0 24 24" aria-hidden="true">${at > 4 ? '<path d="M4 13l5 5L20 6"/>' : ICONS[at]}</svg></div>
  <p class="num">${at > 4 ? w(["پانچوں قدم مکمل", "All five steps done"]) : w([`قدم ${at + 1} از 5`, `Step ${at + 1} of 5`])}</p>`;
const due = () => (D.end ? `<p class="due">${w(["ٹیسٹ اس دن یا اس کے بعد:", "Test on or after:"])} <b>${long(L.workingDay(lastTest(D.end)))}</b></p>` : "");
// What the clinic knows about the demo patient, in the patient's words
function clinic(S) {
  const p = L.me(S); if (!p) return "";
  const t = p.status === "booked" ? [`آپ کی ملاقات: ${long(p.visit.day)}، ${WHEN[p.visit.slot][0]}`, `Your visit: ${long(p.visit.day)}, ${WHEN[p.visit.slot][1].toLowerCase()}`] : p.status === "doctor" ? ["ڈاکٹر آپ کی بات دیکھ رہے ہیں۔", "The doctor is looking at your question."] : p.status === "done" ? ["مرکز نے لکھ لیا ہے کہ آپ کا علاج شروع ہو گیا۔", "The clinic has recorded that you started treatment."] : p.status === "stop" ? ["مرکز آپ کو کال نہیں کرے گا۔", "The clinic will not call you."] : [`مرکز آپ کو ${WHEN[p.time][0]} کے وقت کال کرے گا۔`, `The clinic will call you in the ${WHEN[p.time][1].toLowerCase()}.`];
  return `<div class="news" role="status"><p>${w(t)}</p>${p.status === "call" ? `<button class="text" data-g="withdraw">${w(["مجھے کال نہ کریں", "Do not call me"])}</button>` : p.status === "done" ? `<button class="text" data-g="to" data-to="take">${w(["اگلا قدم", "Next step"])}</button>` : ""}</div>`;
}
function steps(S) {
  const k = path.at(-1), s = STEPS[k], p = L.me(S), waiting = p && ["call", "booked", "doctor", "done"].includes(p.status);
  const pick = (o, key) => `<div class="chips">${Object.entries(o).map(([v, t]) => `<button data-g="pick" data-k="${key}" data-v="${v}" aria-pressed="${H[key] === v}">${w(t)}</button>`).join("")}</div>`;
  const help = !s.help ? "" : waiting ? clinic(S) : `${pick(WHY, "reason")}<p class="q">${w(["کس وقت کال کریں؟", "When should they call?"])}</p>${pick(WHEN, "time")}<button class="solid wide" data-g="ask" ${H.reason && H.time ? "" : "disabled"}>${w(["مجھے کال کریں", "Ask for a call"])}</button><p class="hint">${w(["یہ نمونہ ہے: مرکز کو فرضی نام Sana D. نظر آئے گا۔", "This is a demo: the clinic will see an invented name, Sana D."])}</p>`;
  return `<div class="walk"><div>${ring(s.at)}</div><section class="sheet card1"><h1 tabindex="-1">${w(s.title)}</h1><p class="lead">${s.help && waiting ? w(["آپ کی درخواست مرکز تک پہنچ گئی ہے۔", "The clinic has your request."]) : w(s.text)}</p>
  ${k === "start" ? clinic(S) : ""}${help}
  ${s.date ? `<label class="date"><span class="sr">${w(DATES[3][1])}</span><input type="date" data-d="end" value="${esc(D.end || "")}"></label><div id="due">${due()}</div>` : ""}
  <div class="answers">${(s.answers || []).map(([t, to]) => `<button class="solid" data-g="to" data-to="${to}">${w(t)}</button>`).join("")}</div>
  ${path.length > 1 ? `<div class="under"><button class="text" data-g="back">${w(["پیچھے", "Back"])}</button><button class="text" data-g="again">${w(["شروع سے", "Start again"])}</button></div>` : ""}</section></div>`;
}
const dates = () => `<div class="page sheet"><h1 tabindex="-1">${w(["میری تاریخیں", "My dates"])}</h1><p class="hint">${w(["یہ صرف اسی فون میں رہتی ہیں۔ اگر گھر میں کوئی اور یہ فون استعمال کرتا ہے تو یہاں کچھ نہ لکھیں۔", "These stay on this phone only. If someone else uses this phone, do not write anything here."])}</p>
  <div class="grid">${DATES.map(([k, t]) => `<label>${w(t)}<input type="date" data-d="${k}" value="${esc(D[k] || "")}"></label>`).join("")}</div><div id="due">${due()}</div>
  <label class="note">${w(["ڈاکٹر سے کیا پوچھنا ہے؟", "What do I want to ask the doctor?"])}<textarea rows="4" data-d="note">${esc(D.note || "")}</textarea></label>
  <div class="acts"><button class="solid" data-g="copy">${w(["کاپی کریں", "Copy"])}</button><button class="line" data-g="wipe">${sure ? w(["ہاں، سب مٹا دیں", "Yes, delete everything"]) : w(["سب مٹائیں", "Delete everything"])}</button></div><p id="msg" role="status"></p></div>`;
const asks = () => `<div class="page sheet"><h1 tabindex="-1">${w(["عام سوالات", "Common questions"])}</h1><div class="faq">${FAQ.map(([q, a]) => `<details><summary>${w(q)}</summary><p>${w(a)}</p></details>`).join("")}</div><p class="hint">${w(["ماخذ:", "Source:"])} <a href="https://www.who.int/news-room/fact-sheets/detail/hepatitis-c" lang="en" dir="ltr">World Health Organization</a></p></div>`;
export const html = (S, tab) => ({ steps, dates, asks })[tab](S);

// Returns true when the clinic's list changed and must be saved.
export async function press(d, S, draw) {
  if (d.g !== "wipe") sure = false;
  if (d.g === "to") { path.push(d.to); draw(true); }
  else if (d.g === "back") { path.pop(); draw(true); }
  else if (d.g === "again") { path = ["first"]; H = {}; draw(true); }
  else if (d.g === "tongue") { en = !en; draw(); $("[data-g=tongue]").focus(); }
  else if (d.g === "leave") { document.body.hidden = true; location.replace("https://www.google.com"); }
  else if (d.g === "pick") { H[d.k] = d.v; draw(`[data-v="${d.v}"]`); }
  else if (d.g === "ask") { L.ask(S, H); draw(true); return true; }
  else if (d.g === "withdraw") { L.withdraw(S); draw(true); return true; }
  else if (d.g === "copy") { const t = [...DATES.map(([k, n]) => `${w(n)}: ${D[k] ? long(D[k]) : "-"}`), D.note || ""].join("\n"); let m; try { await navigator.clipboard.writeText(t); m = ["کاپی ہو گیا۔", "Copied."]; } catch { m = ["کاپی نہیں ہوا۔ تصویر لے لیں۔", "Could not copy. Take a screenshot."]; } if ($("#msg")) $("#msg").textContent = w(m); }
  else if (d.g === "wipe") { if (!sure) { sure = true; draw("[data-g=wipe]"); return; } sure = false; D = {}; try { localStorage.removeItem(KEY); } catch {} draw(true); $("#msg").textContent = w(["سب مٹا دیا گیا۔", "Everything is deleted."]); }
}
export function type(el) { const k = el.dataset.d; D[k] = el.value; keep(); if (k === "end") $("#due").innerHTML = due(); }
