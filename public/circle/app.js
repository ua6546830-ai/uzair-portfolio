import * as L from "./logic.js";
import * as G from "./guide.js";
import * as Script from "./script.js";
import { ICONS } from "./steps.js";
const $ = (q, r = document) => r.querySelector(q), KEY = "circle-demo-1";
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const nice = (d, o = { weekday: "short", day: "numeric", month: "short" }) => L.date(d).toLocaleDateString("en-GB", o);
const count = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`;
const ICON = {
  call: '<path d="M6.6 3.5 9.4 4l1.3 4-2 1.6a12 12 0 0 0 5.7 5.7l1.6-2 4 1.3.5 2.8a2 2 0 0 1-2 2.3A16 16 0 0 1 4.3 5.5a2 2 0 0 1 2.3-2Z"/>',
  day: '<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10.5h16M8.5 3.5v4M15.5 3.5v4"/>', doc: '<path d="M12 5v14M5 12h14"/>', sum: '<path d="M5 20v-6M12 20V5M19 20v-9"/>',
  ring: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8v4l2.5 2.5"/>', help: '<path d="M9 9.2a3 3 0 1 1 4.2 2.8c-.8.4-1.2 1-1.2 2M12 17.5h.01"/><circle cx="12" cy="12" r="9"/>', page: '<path d="M7 3.5h7l4 4V20.5H7zM10 12h5M10 16h5"/>', swap: '<path d="M7 4 4 7l3 3M4 7h13M17 14l3 3-3 3M20 17H7"/>',
  back: '<path d="m14 6-6 6 6 6"/>', dots: '<path d="M5 12h.01M12 12h.01M19 12h.01"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
};
const icon = (k) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;

// ---------- the ring: five parts, one for each step. The missing part is the reason for the call
const ring = (done, next, cls = "") => { const r = 44, c = 2 * Math.PI * r, part = c / 5, gap = 11; return `<svg class="ring ${cls}" viewBox="0 0 100 100" role="img" aria-label="${done} of 5 steps finished">${L.STEPS.map((_, i) => `<circle cx="50" cy="50" r="${r}" class="${i < done ? "on" : i === next ? "next" : ""}" stroke-dasharray="${part - gap} ${c - part + gap}" stroke-dashoffset="${-(i * part + gap / 2)}"/>`).join("")}</svg>`; };
const doneOf = (p) => (p.list === "start" ? 2 : 4) + (p.status === "done");

// ---------- what the tool remembers. It stays in this browser
let S, undo = null, role = "", view = "home", list = "start", pick = null, step = null, urdu = false, search = "", began = 0, talk = 0, tick;
const real = L.iso(new Date()), now = () => { const h = new Date().getHours(); return h < 12 ? "Morning" : h < 17 ? "Afternoon" : "Evening"; };
try { S = JSON.parse(localStorage.getItem(KEY)); } catch {}
if (S?.v !== 1 || S.day < real) S = L.sample(real);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const change = (fn, text) => { const before = JSON.stringify(S), at = { role, view, pick, list }; let out; try { out = fn(); } catch (e) { S = JSON.parse(before); toast(e.message); return null; } undo = { before, at }; save(); if (text) toast(typeof text === "function" ? text(out) : text, true); return out; };
let gone; const toast = (text, canUndo) => { $("#toast").innerHTML = `<span>${esc(text)}</span>${canUndo ? '<button data-do="undo">Undo</button>' : ""}`; $("#toast").classList.add("up"); clearTimeout(gone); gone = setTimeout(() => $("#toast").classList.remove("up"), canUndo ? 9000 : 5000); };

// ---------- the words the caller says
const SAY = {
  ask: ["Hello. Is this {n}?", "السلام علیکم۔ کیا میری بات {n} سے ہو رہی ہے؟"],
  them: ["I am calling from the health centre about your appointment. Is this a good time to talk?", "یہ کال ہیلتھ سینٹر سے ہے، آپ کی اپائنٹمنٹ کے بارے میں۔ کیا ابھی بات ہو سکتی ہے؟"],
  other: ["Thank you. I will call again another time.", "شکریہ۔ ہم کسی اور وقت دوبارہ کال کریں گے۔"],
  why: ["What makes it hard for you to come?", "آپ کو آنے میں کیا مشکل ہے؟"],
  book: ["Which day would be easiest for you?", "آپ کے لیے کون سا دن آسان رہے گا؟"],
};
const say = (k, p) => { const t = esc(SAY[k][+urdu]).replace("{n}", `<bdi>${esc(p.name.split(" ")[0])}</bdi>`); return `<div class="say"><p class="small">Say this</p><p class="words" ${urdu ? 'lang="ur" dir="rtl"' : ""}>${t}</p><button class="lang" data-do="urdu" lang="${urdu ? "en" : "ur"}">${urdu ? "English" : "اردو"}</button>${urdu ? '<p class="small">Draft Urdu. A clinician should check it before real use.</p>' : ""}</div>`; };

// ---------- the front door and its four entries
const ROLES = {
  patient: ["Patient", "مریض", "See my next step, or ask the clinic to call me", ICONS[2]],
  staff: ["Clinic staff", "کلینک کا عملہ", "Call people who have not come back", ICON.call],
  doctor: ["Doctor", "ڈاکٹر", "Answer medical questions and pause calls", ICON.doc],
  ferozsons: ["Ferozsons", "فیروز سنز", "See totals only, never names", ICON.sum],
};
const TABS = { call: ["Calls", "call"], visits: ["Visits", "day"], doctor: ["Decide", "doc"], totals: ["Totals", "sum"], script: ["Script", "page"] };
const mine = { "": ["home"], patient: ["steps", "dates", "asks"], staff: ["call", "visits", "script", "totals"], doctor: ["doctor", "visits", "totals"], ferozsons: ["totals"] };
const waiting = () => ({ call: L.today(S, "start").length + L.today(S, "cure").length, visits: S.people.filter((p) => p.status === "booked" && p.visit.day <= S.day).length, doctor: S.people.filter((p) => p.status === "doctor").length });
const wheel = () => { const pt = (i, r) => { const t = (i * 72 - 90) * Math.PI / 180; return [150 + r * Math.cos(t), 150 + r * Math.sin(t)].map((v) => v.toFixed(1)); }; return `<svg class="wheel" viewBox="0 0 300 300" role="img" aria-label="Five steps: first test, second test, start treatment, finish treatment, last test. Starting treatment is the one many people miss."><circle cx="150" cy="150" r="108" class="path"/>${ICONS.map((d, i) => { const [x, y] = pt(i, 108); return `<g class="${i === 2 ? "miss" : ""}"><circle cx="${x}" cy="${y}" r="35"/><g transform="translate(${x - 18} ${y - 18}) scale(1.5)">${d}</g></g>`; }).join("")}<text x="150" y="146">Start</text><text x="150" y="172">treatment</text></svg>`; };
function home() {
  const n = waiting(), more = { staff: n.call ? `${n.call} to call` : "", doctor: n.doctor ? `${n.doctor} waiting` : "" };
  return `<div class="front"><section><h1 tabindex="-1"><span lang="ur" dir="rtl">دائرہ پورا کریں</span>Complete the Circle</h1><p class="lead">Some people test positive for hepatitis C and never start treatment. This helps the clinic bring them back.</p>${wheel()}</section>
  <section class="sheet doors" aria-labelledby="who"><h2 id="who">Who are you?</h2><ul>${Object.entries(ROLES).map(([k, [t, u, d, i]]) => `<li><a href="#${k}"><span class="disc"><svg class="i" viewBox="0 0 24 24" aria-hidden="true">${i}</svg></span><span class="what"><b>${t} <span lang="ur" dir="rtl">${u}</span></b><small>${d}</small></span>${more[k] ? `<em>${more[k]}</em>` : ""}</a></li>`).join("")}</ul>
  <p class="hint">All four share one list. When a patient asks for a call, staff see it at once.</p><button class="line" data-do="tour">Take the one-minute tour</button></section></div>
  <section class="credit"><div class="by"><img src="/img/uzair-cut-640.webp" width="96" height="96" alt="Uzair Ahmad" loading="lazy"><p><b>Idea, research and build: Uzair Ahmad, Pharm.D</b><br>Brand management diploma, IBA Karachi. <a href="/portfolio">See my work</a></p></div>
  <div class="for"><p><b>A proposal prepared for</b></p><img src="/circle/ferozsons-white.webp" width="640" height="126" alt="Ferozsons Laboratories Limited" loading="lazy"><p>This is my own independent idea. Ferozsons has not approved or endorsed it.</p></div></section>`;
}
function bar() {
  const n = waiting(), pat = role === "patient", tabs = pat ? G.TABS.map(([k, t, i]) => [k, G.words.tab(t), i]) : (mine[role].length > 1 ? mine[role] : []).filter((k) => k !== "home").map((k) => [k, ...TABS[k]]);
  document.documentElement.lang = pat ? G.lang() : "en-GB"; document.documentElement.dir = pat && G.lang() === "ur" ? "rtl" : "ltr"; document.title = pat ? (G.lang() === "ur" ? "میرا اگلا قدم" : "My next step") : role ? `${ROLES[role][0]}: Complete the Circle` : "Complete the Circle";
  $("#bar").innerHTML = role ? `<div class="glass"><a class="name" href="#" aria-label="${pat && G.lang() === "ur" ? "پہلا صفحہ" : "Front page"}">${ring(2, 2, "mini")}<span class="full">${pat && G.lang() === "ur" ? "دائرہ پورا کریں" : "Complete the Circle"}</span></a><a class="switch" href="#">${pat && G.lang() === "ur" ? ROLES.patient[1] : ROLES[role][0]}${icon("swap")}<span class="sr">Change</span></a>
  ${tabs.length ? `<nav aria-label="Pages">${tabs.map(([k, t, i]) => `<button data-view="${k}" ${view === k ? 'aria-current="page"' : ""}>${icon(i)}<span>${t}</span>${n[k] ? `<b aria-label="${n[k]} waiting">${n[k]}</b>` : ""}</button>`).join("")}</nav>` : ""}
  ${pat ? `<button class="tongue" data-g="tongue" lang="${G.lang() === "ur" ? "en" : "ur"}">${G.lang() === "ur" ? "English" : "اردو"}</button><button class="quick" data-g="leave">${G.words.leave()}</button>` : `<button class="dots" data-do="menu" aria-label="Demo menu">${icon("dots")}</button>`}</div>` : "";
  $("#foot").innerHTML = pat ? `<p>${G.words.foot()}</p>` : "<p>Prototype by <a href=\"/portfolio\">Uzair Ahmad, Pharm.D</a>. © 2026, all rights reserved. Every person here is invented, and no real call is made. Do not enter real patients. It gives no medical advice.</p>";
  const why = L.paused(S);
  $("#notice").innerHTML = why && (role === "staff" || role === "doctor") ? `<div class="stop"><p><b>${why === "privacy" ? "All calls are paused." : "Calls about starting treatment are paused."}</b> ${why === "privacy" ? "A privacy problem was reported. Only the doctor can start calls again." : "The clinic has no medicine in stock."}</p>${role === "doctor" ? `<button data-do="resume" data-k="${why}">${why === "privacy" ? "Problem solved, start calls" : "Medicine is back"}</button>` : ""}</div>` : "";
}

// ---------- calls
const waitText = (p) => p.list === "start" ? `Confirmed ${count(L.daysBetween(p.since, S.day), "day")} ago` : `Finished treatment ${count(Math.round(L.daysBetween(p.since, S.day) / 7), "week")} ago`;
const tryText = (p) => (p.tries ? `Try ${p.tries + 1} of ${L.MAX_TRIES}` : "First call");
function calls() {
  const all = L.today(S, list, now()), rows = all.filter((p) => p.name.toLowerCase().includes(search.toLowerCase())), p = S.people.find((q) => q.id === pick);
  const doneToday = new Set(S.log.filter((l) => l.on === S.day && ["reached", "missed"].includes(l.what)).map((l) => l.id)).size;
  return `<div class="desk ${p ? "open" : ""}"><section class="left sheet" aria-label="Today's list"><p class="when">${nice(S.day, { weekday: "long", day: "numeric", month: "long" })}</p>
  <h1>${all.length ? `${count(all.length, "person", "people")} to call` : "Nobody left to call"}</h1>
  <div class="tabs" role="group" aria-label="Which list">${[["start", "Start treatment"], ["cure", "Cure test"]].map(([k, t]) => `<button data-list="${k}" aria-pressed="${list === k}">${t} <b>${L.today(S, k).length}</b></button>`).join("")}</div>
  <p class="hint">${list === "start" ? "They have a confirmed infection and have not come to the first visit." : "They finished treatment and have not come back for the cure test."}</p>
  <div class="tools"><input id="search" type="search" placeholder="Find a name" aria-label="Find a name" value="${esc(search)}"><button class="line" data-do="add">Add a person</button></div>
  <ul class="rows">${rows.map((q) => `<li><button data-pick="${q.id}" ${q.id === pick ? 'aria-current="true"' : ""}>${ring(doneOf(q), doneOf(q), "row")}<span><b>${esc(q.name)}</b><small>${q.asked ? "Asked for a call" : waitText(q)}</small></span><span class="end"><em class="${q.time === now() ? "good" : ""}">${q.time}</em><small>${tryText(q)}</small></span></button></li>`).join("")}</ul>
  ${rows.length ? "" : `<p class="empty">${search ? "No name matches. Clear the search to see everyone." : "Every call on this list is done. New people appear after three working days."}</p>`}
  ${doneToday ? `<p class="hint">${count(doneToday, "person", "people")} called today.</p>` : ""}</section>
  <section class="stage" aria-label="Call" id="stage">${p ? stage(p) : `<div class="idle">${ring(2, 2, "big")}<h2>One missing step</h2><p>Choose a person. The yellow part of the ring is the step they have not reached.</p>${rows[0] ? `<button class="go" data-pick="${rows[0].id}">Start with ${esc(rows[0].name)}</button>` : ""}</div>`}</section></div>`;
}
const top = (p, small) => `<button class="back" data-do="back">${icon("back")}List</button><div class="who ${small ? "small" : ""}">${ring(doneOf(p), doneOf(p), small ? "mid" : "big")}<div><h2 tabindex="-1">${esc(p.name)}</h2><p>${waitText(p)}</p>${small ? "" : `<p class="need">Missing step: ${L.STEPS[doneOf(p)].toLowerCase()}</p>`}${p.asked ? `<p class="need">They said: ${L.REASONS[p.reason][0].toLowerCase()}</p>` : ""}</div></div>`;
const days = () => { const o = []; for (let d = S.day; o.length < 6;) o.push(d = L.work(d, 1)); return o; };
function stage(p) {
  if (step === "closed") return `<div class="idle done">${ring(doneOf(p), 9, "big close")}<h2 tabindex="-1">${p.list === "start" ? "Treatment started" : "The circle is complete"}</h2><p>${esc(p.name)} ${p.list === "start" ? "has started treatment." : "came for the cure test. The doctor will explain the result."}</p><button class="go" data-do="back">Back to the list</button></div>`;
  const stop = L.paused(S, p), clock = `<p class="clock" id="clock">0:00</p>`;
  if (!step) return `${top(p)}<dl class="facts"><div><dt>Best time</dt><dd>${p.time}</dd></div><div><dt>You may mention</dt><dd>${p.say === "test" ? "The appointment and the test" : "The appointment only"}</dd></div><div><dt>Tries</dt><dd>${tryText(p)}</dd></div></dl>
    ${p.time !== now() ? `<p class="warn">It is ${now().toLowerCase()} now. This person asked for calls in the ${p.time.toLowerCase()}.</p>` : ""}
    ${stop ? `<p class="warn">Calls are paused.</p>` : `<button class="go" data-do="start">${icon("call")}Start call</button><p class="small">Practice only. No real call is made.</p>`}
    <details><summary>Phone and safe times</summary><form class="safe" id="safe"><label>Phone<input id="s-phone" inputmode="tel" value="${esc(p.phone)}"></label><label>Best time<select id="s-time">${L.TIMES.map((t) => `<option ${t === p.time ? "selected" : ""}>${t}</option>`).join("")}</select></label><button class="ghost">Save</button></form></details>
    <details><summary>History</summary><ol class="hist">${p.history.map((h) => `<li><b>${nice(h.on)}</b> ${esc(h.text)}</li>`).join("")}</ol></details>
    <button class="text" data-do="report">Report a privacy problem</button>`;
  if (step === "ask") return `${top(p, 1)}${clock}${say("ask", p)}<div class="picks"><button class="go" data-do="them">Yes, it is them</button><button class="ghost" data-do="other">Someone else</button><button class="ghost" data-do="none">No answer</button></div>`;
  if (step === "other") return `${top(p, 1)}${clock}${say("other", p)}<p class="warn">Do not say why you called, even if they ask.</p><button class="go" data-do="saveother">End call and save</button>`;
  if (step === "them") return `${top(p, 1)}${clock}${say("them", p)}<div class="picks"><button class="go" data-do="why">Yes, we can talk</button><button class="ghost" data-then="later">Not now</button><button class="ghost" data-then="stop">Do not call me again</button></div>`;
  if (step === "why") return `${top(p, 1)}${clock}${say("why", p)}<div class="reasons">${Object.entries(L.REASONS).map(([k, [t]]) => `<button data-reason="${k}">${t}</button>`).join("")}</div>`;
  return `${top(p, 1)}${clock}<p class="tip"><b>${L.REASONS[step.reason][0]}.</b> ${L.REASONS[step.reason][1]}</p>${say("book", p)}
    <fieldset><legend>Day</legend><div class="chips">${days().map((d) => `<button data-day="${d}" aria-pressed="${step.day === d}">${nice(d)}</button>`).join("")}</div></fieldset>
    <fieldset><legend>Time</legend><div class="chips">${L.TIMES.map((t) => `<button data-slot="${t}" aria-pressed="${step.slot === t}">${t}</button>`).join("")}</div></fieldset>
    <button class="go" data-then="book" ${step.day && step.slot ? "" : "disabled"}>${step.day && step.slot ? `Book ${nice(step.day)}, ${step.slot.toLowerCase()}` : "Choose a day and a time"}</button>
    <div class="picks"><button class="ghost" data-then="doctor">Ask the doctor to call</button><button class="ghost" data-then="later">Call another day</button></div>`;
}

// ---------- visits, doctor, totals
const card = (p, line, buttons) => `<li class="card">${ring(doneOf(p), doneOf(p), "row")}<div><b>${esc(p.name)}</b><p>${line}</p></div><div class="acts">${buttons}</div></li>`;
function visits() {
  const b = S.people.filter((p) => p.status === "booked").sort((x, y) => x.visit.day.localeCompare(y.visit.day)), due = b.filter((p) => p.visit.day <= S.day), next = b.filter((p) => p.visit.day > S.day);
  const line = (p) => `${p.visit.day === S.day ? "Today" : nice(p.visit.day)}, ${p.visit.slot.toLowerCase()}. ${L.STEPS[doneOf(p)]}.`;
  return `<div class="page sheet"><h1>${due.length ? `${count(due.length, "visit")} to check` : "No visits to check"}</h1><p class="hint">Record what happened. Anyone who did not come goes back on the call list.</p>
  <ul class="cards">${due.map((p) => card(p, line(p), `<button class="solid" data-visit="done" data-id="${p.id}">${p.list === "start" ? "Started treatment" : "Had the cure test"}</button>${p.list === "start" ? `<button class="line" data-visit="came" data-id="${p.id}">Came, not started</button>` : ""}<button class="line" data-visit="missed" data-id="${p.id}">Did not come</button>`)).join("")}</ul>
  <h2>Coming up</h2>${next.length ? `<ul class="cards">${next.map((p) => card(p, line(p), "")).join("")}</ul>` : '<p class="empty">No visits are booked after today. Book one from a call.</p>'}</div>`;
}
function doctor() {
  const q = S.people.filter((p) => p.status === "doctor"), T = { question: "Has a question for the doctor.", tries: "Three tries and no answer.", notstarted: "Came to the clinic but did not start." };
  return `<div class="page sheet"><h1>${q.length ? `${count(q.length, "person", "people")} for you to decide` : "Nothing to decide"}</h1><p class="hint">Medical questions come here. The caller never answers them.</p>
  <ul class="cards">${q.map((p) => card(p, `${T[p.ask]} ${p.reason ? L.REASONS[p.reason][0] + "." : ""}`, role === "doctor" ? `<button class="solid" data-decide="1" data-id="${p.id}">Put back on the call list</button><button class="line" data-decide="" data-id="${p.id}">No more calls</button>` : "")).join("")}</ul>
  <h2>Medicine in the clinic</h2><p class="hint">Do not call people in if there is nothing to give them.</p><div class="tabs" role="group" aria-label="Medicine in stock"><button data-stock="" aria-pressed="${!S.pause.stock}">In stock</button><button data-stock="1" aria-pressed="${S.pause.stock}">Out of stock</button></div></div>`;
}
const gate = (t, v, unit, text, state) => `<li class="gate ${state}"><p>${t}</p><b>${v ?? "None yet"}<small>${unit}</small></b><p>${state === "ok" ? "" : "<strong>Goal missed.</strong> "}${text}</p></li>`;
function sums() {
  const t = L.totals(S), J = [["Called", t.called], ["Reached", t.reached], ["Visit booked", t.booked], ["Came", t.came], ["Started or tested", t.started + t.tested]], max = Math.max(1, t.called), most = Math.max(1, ...t.reasons.map((r) => r.n || L.SMALL));
  return `<div class="page sheet"><h1>${t.reached} of ${t.called} people reached</h1><p class="hint">${role === "ferozsons" ? `${icon("lock")} This is everything Ferozsons can see: totals, with no names, phone numbers or single patients.` : "The same page Ferozsons sees. It has no names."} These numbers are invented and prove nothing.</p>
  <ul class="gates">${gate("Reached within 3 tries", t.reach, t.reach === null ? "" : "%", `Goal: ${L.GATE.reach}% or more. Leaves out people still being tried`, t.reach === null || t.reach >= L.GATE.reach ? "ok" : "bad")}${gate("Staff time on calls", t.minutes, " min a day", `Goal: ${L.GATE.minutes} minutes or less`, t.minutes <= L.GATE.minutes ? "ok" : "bad")}${gate("Privacy problems", t.privacy, "", "Goal: none. One stops all calls", t.privacy ? "bad" : "ok")}</ul>
  <div class="two"><section><h2>From call to clinic</h2><ul class="bars">${J.map(([n, v]) => `<li><span>${n}</span><i style="width:${100 * v / max}%"></i><b>${v}</b></li>`).join("")}</ul></section>
  <section><h2>What stops people</h2><ul class="bars why">${t.reasons.map((r) => `<li><span>${L.REASONS[r.k][0]}</span><i class="${r.n ? "" : "few"}" style="width:${r.n ? 100 * r.n / most : 12}%"></i><b>${r.n ?? `Under ${L.SMALL}`}</b></li>`).join("")}</ul><p class="hint">Small groups stay hidden, so nobody can guess who they are.</p></section></div>
  <button class="line" data-do="copy">Copy this report</button>${role === "ferozsons" ? `<section class="fit"><img src="/circle/ferozsons-grey.webp" width="640" height="160" alt="Ferozsons Laboratories Limited" loading="lazy"><div><h2>Where this fits</h2><p>Ferozsons lists two ongoing hepatitis C projects: <a href="https://ferozsons-labs.com/csr">Hepatitis Free Pakistan and awareness at schools</a>. Awareness helps people get tested. This helps those who test positive to start treatment.</p><p class="hint">An independent proposal by <a href="/portfolio">Uzair Ahmad, Pharm.D</a>. Ferozsons has not approved or endorsed it.</p></div></section>` : ""}</div>`;
}

// ---------- boxes: add a person, demo menu, report a problem
const box = (html) => { $("#box").innerHTML = html; $("#box").showModal(); }, shut = () => $("#box").close();
const field = (id, label, input) => `<div class="field"><label for="${id}">${label}</label>${input}<p class="err" id="${id}-e"></p></div>`;
const addBox = () => box(`<form id="add" novalidate><h2 id="boxh">Add a person</h2><p class="hint">Practice only. Please invent the details.</p>
  ${field("f-name", "Short name", '<input id="f-name" autocomplete="off" placeholder="Ayesha K.">')}${field("f-phone", "Safe phone number", '<input id="f-phone" inputmode="tel" autocomplete="off" placeholder="0300 0000000">')}
  <div class="pair">${field("f-list", "What is missing?", `<select id="f-list"><option value="start">Start treatment</option><option value="cure" ${list === "cure" ? "selected" : ""}>Cure test</option></select>`)}${field("f-since", "Confirmed or finished on", `<input id="f-since" type="date" max="${S.day}" value="${S.day}">`)}</div>
  <div class="pair">${field("f-time", "Best time to call", `<select id="f-time">${L.TIMES.map((t) => `<option>${t}</option>`).join("")}</select>`)}${field("f-say", "What may we mention?", '<select id="f-say"><option value="visit">The appointment only</option><option value="test">The appointment and the test</option></select>')}</div>
  <fieldset class="field"><legend>Did they agree to be called?</legend><label class="radio"><input type="radio" name="consent" value="yes">Yes</label><label class="radio"><input type="radio" name="consent" value="no">No, do not call</label><p class="err" id="f-consent-e"></p></fieldset>
  <div class="acts"><button class="solid">Add</button><button type="button" class="line" data-do="shut">Cancel</button></div></form>`);
const menuBox = () => box(`<h2 id="boxh">Demo menu</h2><ul class="menu"><li><button data-do="tour"><b>One-minute tour</b><span>Walks through the idea, step by step</span></button></li><li><button data-do="tomorrow"><b>Go to the next working day</b><span>See booked visits arrive and new calls appear</span></button></li><li><button data-do="fresh"><b>Start again</b><span>Brings back the first list of invented people</span></button></li></ul><button class="line" data-do="shut">Close</button>`);
const reportBox = () => box(`<h2 id="boxh">Report a privacy problem</h2><p>Use this if the wrong person learned about someone's illness. It pauses every call until the doctor starts them again.</p><div class="acts"><button class="solid red" data-do="privacy">Pause all calls</button><button class="line" data-do="shut">Cancel</button></div>`);

// ---------- tour
const TOUR = [
  ["patient", "steps", "It starts with the patient. A simple guide in Urdu or English shows their next step.", ".card1", () => { G.setLang("en"); G.setPath(["first", "second", "start"]); }],
  ["patient", "steps", "If going is hard, they say why and ask for a call. The guide needs no account and nothing to install.", ".card1", () => G.setPath(["first", "second", "start", "hard"])],
  ["staff", "call", "Clinic staff open one short list. It shows people with a confirmed infection who have not started treatment.", ".left", () => { list = "start"; }],
  ["staff", "call", "The yellow part of the ring is the missing step. The caller checks who is speaking, and the words are ready in Urdu and English.", ".stage", () => { pick = L.today(S, "start", now())[0]?.id; step = pick ? "ask" : null; began = Date.now(); }],
  ["doctor", "doctor", "Medical questions go to the doctor. If medicine runs out, the doctor pauses the calls.", ".page"],
  ["ferozsons", "totals", "Ferozsons sees totals only. No names, no numbers, no single patients.", ".page"],
];
let at = -1;
function tour(i) {
  hush(); at = i; const t = TOUR[i], el = $("#tour");
  if (!t) { el.hidden = true; document.body.classList.remove("touring"); at = -1; pick = step = null; G.setPath(["first"]); go(""); return; }
  pick = step = null; search = ""; [role, view] = t; t[4]?.(); history.replaceState(null, "", "#" + role); draw(); document.body.classList.add("touring"); el.hidden = false;
  el.innerHTML = `<p aria-live="polite">${t[2]}</p><div><span>${i + 1} of ${TOUR.length}</span><button class="text" data-tour="-1">Close</button>${i ? `<button class="line" data-tour="${i - 1}">Back</button>` : ""}<button class="solid" data-tour="${i + 1}">${i + 1 < TOUR.length ? "Next" : "Try it"}</button></div>`;
  $(t[3])?.classList.add("lit"); scrollTo(0, 0); el.querySelector(".solid").focus({ preventScroll: true });
}

// ---------- draw
function draw(focus) {
  if (!mine[role].includes(view)) view = mine[role][0]; document.body.dataset.role = role || "home";
  bar(); $("#main").innerHTML = role === "patient" ? G.html(S, view) : { home, call: calls, visits, doctor, totals: sums, script: Script.html }[view](); document.body.dataset.view = view;
  clearInterval(tick); if ($("#clock")) { const f = () => { const s = Math.floor((Date.now() - began) / 1000); $("#clock").textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; }; f(); tick = setInterval(f, 1000); }
  if (focus) { const el = typeof focus === "string" ? $(focus) : $("#stage h2[tabindex]") || $("#main h1[tabindex]") || $("#main"); el?.focus({ preventScroll: true }); if (innerWidth < 900) scrollTo(0, 0); }
}
// each entry has its own address, so the back button and shared links work
const hush = () => { clearTimeout(gone); $("#toast").classList.remove("up"); };
const go = (r) => { if (location.hash.slice(1) === r) route(); else location.hash = r; };
function route() { const h = location.hash.slice(1); if (h === "tour") return tour(0); if (at >= 0) { $("#tour").hidden = true; document.body.classList.remove("touring"); at = -1; } shut(); hush(); const s = h === "script"; role = s ? "staff" : ROLES[h] ? h : ""; view = s ? "script" : mine[role][0]; pick = step = null; search = ""; draw(true); scrollTo(0, 0); }
addEventListener("hashchange", route);
const seconds = () => Math.max(1, Math.round((Date.now() - began) / 1000));
const leave = (text, fn) => { const p = change(fn, text); if (p) { pick = step = null; draw("#main"); } };
const DO = {
  print: () => print(), skip: () => $("#main").focus(), back: () => { const id = pick; pick = step = null; draw(`[data-pick="${id}"]`); if (document.activeElement === document.body) $("#main").focus(); },
  menu: menuBox, add: addBox, report: reportBox, shut, urdu: () => { urdu = !urdu; draw(".lang"); },
  undo: () => { if (!undo) return; S = JSON.parse(undo.before); ({ role, view, pick, list } = undo.at); history.replaceState(null, "", "#" + role); step = null; undo = null; save(); draw(true); toast("Undone"); },
  start: () => { step = "ask"; began = Date.now(); draw(true); }, them: () => { step = "them"; draw(true); }, other: () => { step = "other"; draw(true); }, why: () => { step = "why"; draw(true); },
  none: () => leave((p) => (p.status === "doctor" ? `No answer. Third try, so the doctor will decide.` : `No answer. ${p.name} returns on ${nice(p.next)}.`), () => L.noAnswer(S, pick, seconds())),
  saveother: () => leave((p) => (p.status === "doctor" ? "Saved. Third try, so the doctor will decide." : `Saved. ${p.name} returns on ${nice(p.next)}.`), () => L.noAnswer(S, pick, seconds(), true)),
  tour: () => { shut(); tour(0); }, tomorrow: () => { shut(); change(() => { S.day = L.work(S.day, 1); return S; }, (q) => `It is now ${nice(q.day)}.`); pick = step = null; draw("#main"); },
  fresh: () => { shut(); change(() => (S = L.sample(real)), "Started again with the first list."); G.setPath(["first"]); pick = step = null; go(""); },
  privacy: () => { shut(); change(() => { S.pause.privacy = true; S.privacy++; return S; }, "All calls are paused."); step = null; draw("#main"); },
  copy: () => { const t = L.totals(S), text = `Complete the Circle, totals on ${nice(S.day)} (invented data)\nCalled: ${t.called}\nReached: ${t.reached}\nVisits booked: ${t.booked}\nCame: ${t.came}\nStarted treatment: ${t.started}\nHad the cure test: ${t.tested}\nReached within 3 tries: ${t.reach ?? "none yet"}%\nStaff time: ${t.minutes} minutes a day\nPrivacy problems: ${t.privacy}`; navigator.clipboard ? navigator.clipboard.writeText(text).then(() => toast("Report copied"), () => toast("Your browser blocked copying.")) : toast("Your browser blocked copying."); },
};
document.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b || b.disabled) return; const d = b.dataset;
  if (d.g) { G.press(d, S, draw).then((changed) => { if (changed) { undo = null; save(); } }); return; }
  if (d.do === "resume") { change(() => { S.pause[d.k] = false; return S; }, "Calls can start again."); draw("#main"); }
  else if (d.do) DO[d.do]();
  else if (d.view) { view = d.view; pick = step = null; draw("#main"); }
  else if (d.list) { list = d.list; pick = step = null; search = ""; draw(`[data-list="${list}"]`); }
  else if (d.pick) { pick = d.pick; step = null; draw(true); }
  else if (d.reason) { step = { reason: d.reason }; draw(true); }
  else if (d.day) { step.day = d.day; draw(`[data-day="${d.day}"]`); }
  else if (d.slot) { step.slot = d.slot; draw(`[data-slot="${d.slot}"]`); }
  else if (d.then) { const r = { reason: step.reason || "other", then: d.then, day: step.day, slot: step.slot }; leave((p) => ({ book: () => `${p.name} is booked for ${nice(p.visit.day)}.`, doctor: () => "Sent to the doctor.", later: () => `${p.name} returns on ${nice(p.next)}.`, stop: () => `We will not call ${p.name} again.` })[d.then](), () => L.reached(S, pick, seconds(), r)); }
  else if (d.visit) { const p = change(() => L.visit(S, d.id, d.visit), (q) => (d.visit === "done" ? `${q.name}: ${q.list === "start" ? "treatment started" : "cure test done"}.` : d.visit === "came" ? "Sent to the doctor." : `${q.name} is back on the call list.`)); if (p && d.visit === "done" && role === "staff") { view = "call"; list = p.list; pick = p.id; step = "closed"; draw(true); } else draw("#main"); }
  else if (d.decide !== undefined) { change(() => L.decide(S, d.id, !!d.decide), d.decide ? "Back on the call list." : "No more calls."); draw("#main"); }
  else if (d.stock !== undefined) { change(() => { S.pause.stock = !!d.stock; return S; }, d.stock ? "Calls about starting treatment are paused." : "Calls can start again."); draw(`[data-stock="${d.stock}"]`); }
  else if (d.tour) tour(+d.tour);
});
document.addEventListener("input", (e) => { if (e.target.dataset.d) return G.type(e.target); if (e.target.id === "search") { search = e.target.value; const at = e.target.selectionStart; draw("#search"); try { $("#search").setSelectionRange(at, at); } catch {} } });
document.addEventListener("submit", (e) => {
  e.preventDefault();
  if (e.target.id === "safe") { const phone = $("#s-phone").value.replace(/[\s-]/g, ""); if (!L.phoneOk(phone)) return toast("Use 11 digits that start with 03."); change(() => { const p = S.people.find((q) => q.id === pick); p.phone = phone; p.time = $("#s-time").value; return p; }, "Saved."); return draw(true); }
  const v = (k) => $(`#f-${k}`).value, f = { name: v("name"), phone: v("phone"), list: v("list"), since: v("since"), time: v("time"), say: v("say"), consent: $("[name=consent]:checked")?.value }, before = JSON.stringify(S), r = L.add(S, f);
  for (const k of ["name", "phone", "since", "consent"]) { $(`#f-${k}-e`).textContent = r.bad?.[k] || ""; $(`#f-${k}`)?.setAttribute("aria-invalid", !!r.bad?.[k]); $(`#f-${k}`)?.setAttribute("aria-describedby", `f-${k}-e`); }
  if (r.bad) { const k = Object.keys(r.bad)[0]; return (k === "consent" ? $("[name=consent]") : $(`#f-${k}`)).focus(); }
  undo = { before, at: { role, view, pick, list } }; save(); shut(); list = f.list; pick = step = null; draw("#main");
  toast(r.p.status === "stop" ? `${r.p.name} said no, so they will never appear on a list.` : r.p.next <= S.day ? `${r.p.name} is on today's list.` : `${r.p.name} will appear on ${nice(r.p.next)} if they have not come.`, true);
});
route();
