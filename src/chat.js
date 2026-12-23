// The chat. You type, it looks through this site's own words (chat.json), and writes back what it finds, word by word, with the place it
// came from. Everything happens in your browser: nothing you type is sent anywhere. If the site has no answer it says so.
import { play } from "./sound.js";
const $ = (q, r = document) => r.querySelector(q), make = (tag, p = {}, ...kids) => { const n = Object.assign(document.createElement(tag), p); n.append(...kids); return n; };
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const { notes, starters, whatsapp } = await fetch("/chat.json").then((r) => { if (!r.ok) throw 0; return r.json(); });
const box = $("#ask"), log = $("[data-log]", box), form = $("[data-form]", box), input = $("input", form), chips = $("[data-chips]", box), said = $("[data-said]", box), send = $("button", form);

// ---------- finding the answer: each note is scored by how rare the words it shares with the question are (BM25)
const STOP = new Set("a r u ur im ive an the is are was were be been am i me my you your yours he his him it its of to in on at for and or but with from by as that this these those do does did have has had can could would will shall may what which when how why so if any some there tell please about give show know want need get got just more much many let us we our they them also like".split(" "));
const SAME = { cv: "resume", "résumé": "resume", resumes: "resume", employment: "job", vacancies: "job", salary: "cost", price: "cost", pharmacist: "pharmacist", retina: "eye", sight: "eye", vision: "eye", sugar: "diabetes", bp: "pressure", hypertension: "pressure", rx: "prescription", ngo: "company", univ: "university", uni: "university", fps: "society", certs: "certificate", chatbot: "ai", kaam: "work", taleem: "study", rabta: "contact" };
const stem = (w) => { w = SAME[w] || w; return w.length > 4 ? w.replace(/(ations?|ings?|ied|ies|ed|es|s)$/, (e) => (e === "ies" || e === "ied" ? "y" : "")).replace(/e$/, "") : w.replace(/s$/, ""); };
const words = (s) => s.toLowerCase().normalize("NFKC").replace(/[’']s\b/g, "").replace(/[’']/g, "").split(/[^\p{L}\p{N}]+/u).filter((w) => w && !STOP.has(w)).map(stem);
const docs = notes.map((n) => { const f = {}; for (const [text, w] of [[n.t, 3], [n.k, 2], [n.a.join(" "), 1]]) for (const t of new Set(words(text))) f[t] = (f[t] || 0) + w; return f; });
const seen = {}; for (const d of docs) for (const t in d) seen[t] = (seen[t] || 0) + 1;
const rare = (t) => Math.log(1 + (docs.length - (seen[t] || 0) + .5) / ((seen[t] || 0) + .5));
// one slip of the finger is forgiven in longer words
const near = (a, b) => { if (Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false; let i = 0, j = 0, off = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++off > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else if (a[i + 1] === b[j] && a[i] === b[j + 1]) { i += 2; j += 2; } else { i++; j++; } } return off + (a.length - i) + (b.length - j) <= 1; };
const known = Object.keys(seen);
const fix = (t) => (seen[t] || t.length < 6 ? t : known.find((k) => k.length > 5 && near(t, k)) || t);
let topic = "";
export function find(question) {
  const exact = notes.find((n) => n.t.toLowerCase() === question.trim().toLowerCase());
  if (exact) return [exact];
  let q = [...new Set(words(question).map(fix))];
  if (!q.length) return [];
  const all = q.reduce((s, t) => s + rare(t), 0);
  const list = docs.map((d, i) => { let s = 0, hit = 0; for (const t of q) if (d[t]) { s += rare(t) * d[t] / (d[t] + 1.1); hit += rare(t); } return { n: notes[i], s, share: hit / all }; }).filter((x) => x.share >= .5).sort((a, b) => b.s - a.s);
  return list.map((x) => x.n);
}
// "how does it work?" after a question about Nigahban means Nigahban
const PROJECT = /^(nigahban|amrshield)/;
const follow = (text) => (topic && /\b(it|its|that|this|they)\b/i.test(text) ? `${topic} ${text}` : text);

// a few ways of asking that share no words with the answer
const ALSO = [[/\b(do|did|work\w*|role|job)\b.*\bzen\b/i, "zen-vacation-homes"], [/\bwhat (do|would|r|are) (you|u) (want|need|like|expect)|\b(perks?|demands?|dream job)\b/i, "wants"], [/\b(relocat\w*|visa|abroad|move to)\b/i, "remote"], [/\bwhy (should|would) (we|i|you) (hire|pick|choose)|\bwhy (hire )?you\b/i, "strengths"]];
const HELLO = /^\W*(hi+|hey+|hello+|salam|salaam|assalam\S*(\s*(o|u)?\s*alaikum)?|aoa|good (morning|evening|afternoon))\b[\s!.,]*(uzair|there)?\W*$/i, THANKS = /\b(thanks?|thank you|shukriya|jazak\w*|great|nice|cool|ok(ay)?)\b/i;
const HEALTH = /\b(should i (take|stop|use|give)|can i (take|use|stop|mix|give)|how (much|many) .*\b(mg|ml|tablets?|pills?|medicine|dose|insulin)|dosage|side effects?|overdose|i (have|feel|am having|got) (a |an )?(pain|fever|headache|chest|cough|dizz\w+|sick|infection|bleeding|high (bp|blood|sugar))|my (medicine|dose|blood pressure|bp|sugar|eye|eyes|chest|pain|symptoms?|prescription|baby|child|mother|father)|symptoms?|suicid\w*|kill myself|emergency help)\b/i;
const BOT = /\b(are you (a |an )?(bot|robot|ai|real|human)|chatgpt|is this (ai|a bot|real)|am i talking)\b/i;
function reply(text) {
  const rest = text.replace(new RegExp(THANKS, "gi"), " ").trim() || text; // "Great, tell me about Nigahban" is a question about Nigahban
  if (HELLO.test(text)) return { a: ["Walaikum Assalam! What would you like to know?"], n: starters };
  if (HEALTH.test(text)) return { a: ["I can't give medical advice here. Please ask your doctor or pharmacist.", "If it feels urgent, go to the nearest emergency department now."], n: ["What have you built?"] };
  if (BOT.test(text)) return { a: ["I'm an automatic guide, not Uzair typing.", "I look through what is written on this site and show you where each answer came from. For anything else, message Uzair himself."], l: [["WhatsApp Uzair", whatsapp]], n: starters };
  if (THANKS.test(text) && text.length < 40 && !text.includes("?") && !find(rest).length) return { a: ["You're welcome!"], n: starters.slice(0, 2) };
  const also = ALSO.find(([re]) => re.test(text)), found = also ? [notes.find((x) => x.id === also[1])] : find(follow(rest)), n = found[0];
  if (n) { if (PROJECT.test(n.id)) topic = n.id.replace(/-.*/, ""); else if (n.t.startsWith("What is ")) topic = n.t.slice(8, -1); const asked = [...n.n, ...found.slice(1, 3).map((x) => x.t)]; return { a: n.a, l: n.l, h: n.h, n: [...new Set(asked)].filter((q) => q !== n.t && notes.some((x) => x.t === q)).slice(0, 3) }; }
  return { a: ["I can't find that on this site, and I won't guess.", "Ask Uzair directly. Your question is already in the message."], l: [["Send it on WhatsApp", `${whatsapp}?text=${encodeURIComponent(text)}`]], n: starters.slice(0, 3) };
}

// ---------- writing it out
let turn = 0;
const down = () => log.scrollTo({ top: log.scrollHeight, behavior: calm ? "instant" : "smooth" });
const put = (who, ...kids) => { const b = make("p", { className: `msg ${who}` }, ...kids); log.append(b); down(); return b; };
const dots = () => { const d = make("p", { className: "msg them dots" }, make("i"), make("i"), make("i")); d.setAttribute("aria-hidden", "true"); return d; };
const anchor = ([text, href]) => { const out = /^https?:/.test(href), a = make("a", { textContent: text, href }); if (out) { a.target = "_blank"; a.rel = "noopener"; a.append(make("span", { className: "sr", textContent: " (opens in a new tab)" })); } if (href.endsWith(".pdf")) a.download = ""; return a; };
const offer = (list) => { chips.replaceChildren(...list.map((q) => make("li", {}, make("button", { type: "button", textContent: q })))); chips.scrollLeft = 0; };
async function write(text, mine) {
  const b = put("them");
  if (calm) { b.textContent = text; return; }
  let n = 0;
  for (const w of text.split(/(?<=\s)/)) {
    if (mine !== turn) { b.textContent = text; return; } // you asked something else: finish this one at once
    b.append(w); if (n++ % 2 === 0) play("keys", "soft");
    if (log.scrollHeight - log.scrollTop - log.clientHeight < 160) log.scrollTop = log.scrollHeight;
    await wait(/[.!?:]\s*$/.test(w) ? 190 : 34 + Math.random() * 44);
  }
}
export async function say(text) {
  text = text.trim().slice(0, 300);
  if (!text) return;
  const mine = ++turn, r = reply(text);
  for (const d of log.querySelectorAll(".dots")) d.remove();
  put("me-says", text); play("send"); offer([]);
  said.textContent = "";
  if (!calm) { await wait(320); if (mine !== turn) return; const d = dots(); log.append(d); down(); await wait(620 + Math.min(700, r.a.join(" ").length * 3)); d.remove(); if (mine !== turn) return; }
  for (const [i, a] of r.a.entries()) { if (i && !calm) { await wait(260); } if (mine !== turn) return; if (!i) play("ding"); else play("pop"); await write(a, mine); if (mine !== turn) return; }
  if (r.l?.length) log.append(make("p", { className: "acts-in" }, ...r.l.map(anchor)));
  if (r.h) log.append(make("p", { className: "from" }, "Found in ", anchor(r.h)));
  down(); offer(r.n || []);
  said.textContent = r.a.join(" ");
}
form.addEventListener("submit", (e) => { e.preventDefault(); const t = input.value; input.value = ""; ready(); say(t); });
chips.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; const next = b.textContent; (mouse ? input : log).focus({ preventScroll: true }); say(next); });
const ready = () => { send.disabled = !input.value.trim(); }; input.addEventListener("input", () => { ready(); play("keys"); }); ready();
const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
offer(starters);
if (mouse) input.focus();
// keep the writing line above a phone's keyboard
const view = window.visualViewport, fit = () => { const kb = innerHeight - view.height; box.style.setProperty("--kb", `${kb > 80 ? kb : 0}px`); if (kb > 80) down(); };
view?.addEventListener("resize", fit);
