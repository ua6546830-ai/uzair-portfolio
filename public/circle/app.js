import * as L from "./logic.js";
const $ = (q, r = document) => r.querySelector(q), KEY = "circle-demo-1";
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const nice = (d, o = { weekday: "short", day: "numeric", month: "short" }) => L.date(d).toLocaleDateString("en-GB", o);
const count = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`;
const ICON = {
  call: '<path d="M6.6 3.5 9.4 4l1.3 4-2 1.6a12 12 0 0 0 5.7 5.7l1.6-2 4 1.3.5 2.8a2 2 0 0 1-2 2.3A16 16 0 0 1 4.3 5.5a2 2 0 0 1 2.3-2Z"/>',
  day: '<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10.5h16M8.5 3.5v4M15.5 3.5v4"/>', doc: '<path d="M12 5v14M5 12h14"/>', sum: '<path d="M5 20v-6M12 20V5M19 20v-9"/>',
  back: '<path d="m14 6-6 6 6 6"/>', dots: '<path d="M5 12h.01M12 12h.01M19 12h.01"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
};
const icon = (k) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;

// ---------- the ring: five parts, one for each step. The missing part is the reason for the call
const ring = (done, next, cls = "") => { const r = 44, c = 2 * Math.PI * r, part = c / 5, gap = 11; return `<svg class="ring ${cls}" viewBox="0 0 100 100" role="img" aria-label="${done} of 5 steps finished">${L.STEPS.map((_, i) => `<circle cx="50" cy="50" r="${r}" class="${i < done ? "on" : i === next ? "next" : ""}" stroke-dasharray="${part - gap} ${c - part + gap}" stroke-dashoffset="${-(i * part + gap / 2)}"/>`).join("")}</svg>`; };
const doneOf = (p) => (p.list === "start" ? 2 : 4) + (p.status === "done");

// ---------- what the tool remembers. It stays in this browser
let S, undo = null, view = "call", list = "start", pick = null, step = null, role = "caller", urdu = false, search = "", began = 0, talk = 0, tick;
const real = L.iso(new Date()), now = () => { const h = new Date().getHours(); return h < 12 ? "Morning" : h < 17 ? "Afternoon" : "Evening"; };
try { S = JSON.parse(localStorage.getItem(KEY)); } catch {}
if (S?.v !== 1 || S.day < real) S = L.sample(real);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const change = (fn, text) => { const before = JSON.stringify(S), at = { view, pick, list }; let out; try { out = fn(); } catch (e) { S = JSON.parse(before); toast(e.message); return null; } undo = { before, at }; save(); if (text) toast(typeof text === "function" ? text(out) : text, true); return out; };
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

// ---------- top bar
const TABS = [["call", "Calls", "call"], ["visits", "Visits", "day"], ["doctor", "Doctor", "doc"], ["totals", "Totals", "sum"]];
const mine = { caller: ["call", "visits", "totals"], doctor: ["doctor", "visits", "call", "totals"], sponsor: ["totals"] };
const waiting = () => ({ call: L.today(S, "start").length + L.today(S, "cure").length, visits: S.people.filter((p) => p.status === "booked" && p.visit.day <= S.day).length, doctor: S.people.filter((p) => p.status === "doctor").length });
function bar() {
  const n = waiting();
  $("#bar").innerHTML = `<div class="glass"><a class="name" href="/circle" data-do="home">${ring(2, 2, "mini")}<span>Complete the Circle</span></a>
  <nav aria-label="Pages">${TABS.filter(([k]) => mine[role].includes(k)).map(([k, t, i]) => `<button data-view="${k}" ${view === k ? 'aria-current="page"' : ""}>${icon(i)}<span>${t}</span>${n[k] ? `<b aria-label="${n[k]} waiting">${n[k]}</b>` : ""}</button>`).join("")}</nav>
  <label class="role"><span>View as</span><select id="role">${[["caller", "Caller"], ["doctor", "Doctor"], ["sponsor", "Sponsor"]].map(([k, t]) => `<option value="${k}" ${role === k ? "selected" : ""}>${t}</option>`).join("")}</select></label>
  <button class="dots" data-do="menu" aria-label="Demo menu">${icon("dots")}</button></div>`;
  const why = L.paused(S);
  $("#notice").innerHTML = why && role !== "sponsor" ? `<div class="stop"><p><b>${why === "privacy" ? "All calls are paused." : "Calls about starting treatment are paused."}</b> ${why === "privacy" ? "A privacy problem was reported. Only the doctor can start calls again." : "The clinic has no medicine in stock."}</p>${role === "doctor" ? `<button data-do="resume" data-k="${why}">${why === "privacy" ? "Problem solved, start calls" : "Medicine is back"}</button>` : ""}</div>` : "";
}

// ---------- calls
const waitText = (p) => p.list === "start" ? `Confirmed ${count(L.daysBetween(p.since, S.day), "day")} ago` : `Finished treatment ${count(Math.round(L.daysBetween(p.since, S.day) / 7), "week")} ago`;
const tryText = (p) => (p.tries ? `Try ${p.tries + 1} of ${L.MAX_TRIES}` : "First call");
function calls() {
  const all = L.today(S, list, now()), rows = all.filter((p) => p.name.toLowerCase().includes(search.toLowerCase())), p = S.people.find((q) => q.id === pick);
  const doneToday = new Set(S.log.filter((l) => l.on === S.day && ["reached", "missed"].includes(l.what)).map((l) => l.id)).size;
  return `<div class="desk ${p ? "open" : ""}"><section class="left" aria-label="Today's list"><p class="when">${nice(S.day, { weekday: "long", day: "numeric", month: "long" })}</p>
  <h1>${all.length ? `${count(all.length, "person", "people")} to call` : "Nobody left to call"}</h1>
  <div class="tabs" role="group" aria-label="Which list">${[["start", "Start treatment"], ["cure", "Cure test"]].map(([k, t]) => `<button data-list="${k}" aria-pressed="${list === k}">${t} <b>${L.today(S, k).length}</b></button>`).join("")}</div>
  <p class="hint">${list === "start" ? "They have a confirmed infection and have not come to the first visit." : "They finished treatment and have not come back for the cure test."}</p>
  <div class="tools"><input id="search" type="search" placeholder="Find a name" aria-label="Find a name" value="${esc(search)}"><button class="line" data-do="add">Add a person</button></div>
  <ul class="rows">${rows.map((q) => `<li><button data-pick="${q.id}" ${q.id === pick ? 'aria-current="true"' : ""}>${ring(doneOf(q), doneOf(q), "row")}<span><b>${esc(q.name)}</b><small>${waitText(q)}</small></span><span class="end"><em class="${q.time === now() ? "good" : ""}">${q.time}</em><small>${tryText(q)}</small></span></button></li>`).join("")}</ul>
  ${rows.length ? "" : `<p class="empty">${search ? "No name matches. Clear the search to see everyone." : "Every call on this list is done. New people appear after three working days."}</p>`}
  ${doneToday ? `<p class="hint">${count(doneToday, "person", "people")} called today.</p>` : ""}</section>
  <section class="stage" aria-label="Call" id="stage">${p ? stage(p) : `<div class="idle">${ring(2, 2, "big")}<h2>One missing step</h2><p>Choose a person. The yellow part of the ring is the step they have not reached.</p>${rows[0] ? `<button class="go" data-pick="${rows[0].id}">Start with ${esc(rows[0].name)}</button>` : ""}</div>`}</section></div>`;
}
const top = (p, small) => `<button class="back" data-do="back">${icon("back")}List</button><div class="who ${small ? "small" : ""}">${ring(doneOf(p), doneOf(p), small ? "mid" : "big")}<div><h2 tabindex="-1">${esc(p.name)}</h2><p>${waitText(p)}</p>${small ? "" : `<p class="need">Missing step: ${L.STEPS[doneOf(p)].toLowerCase()}</p>`}</div></div>`;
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
  return `<div class="page"><h1>${due.length ? `${count(due.length, "visit")} to check` : "No visits to check"}</h1><p class="hint">Record what happened. Anyone who did not come goes back on the call list.</p>
  <ul class="cards">${due.map((p) => card(p, line(p), `<button class="solid" data-visit="done" data-id="${p.id}">${p.list === "start" ? "Started treatment" : "Had the cure test"}</button>${p.list === "start" ? `<button class="line" data-visit="came" data-id="${p.id}">Came, not started</button>` : ""}<button class="line" data-visit="missed" data-id="${p.id}">Did not come</button>`)).join("")}</ul>
  <h2>Coming up</h2>${next.length ? `<ul class="cards">${next.map((p) => card(p, line(p), "")).join("")}</ul>` : '<p class="empty">No visits are booked after today. Book one from a call.</p>'}</div>`;
}
function doctor() {
  const q = S.people.filter((p) => p.status === "doctor"), T = { question: "Has a question for the doctor.", tries: "Three tries and no answer.", notstarted: "Came to the clinic but did not start." };
  return `<div class="page"><h1>${q.length ? `${count(q.length, "person", "people")} for you to decide` : "Nothing to decide"}</h1><p class="hint">Medical questions come here. The caller never answers them.</p>
  <ul class="cards">${q.map((p) => card(p, `${T[p.ask]} ${p.reason ? L.REASONS[p.reason][0] + "." : ""}`, role === "doctor" ? `<button class="solid" data-decide="1" data-id="${p.id}">Put back on the call list</button><button class="line" data-decide="" data-id="${p.id}">No more calls</button>` : "")).join("")}</ul>
  <h2>Medicine in the clinic</h2><p class="hint">Do not call people in if there is nothing to give them.</p><div class="tabs" role="group" aria-label="Medicine in stock"><button data-stock="" aria-pressed="${!S.pause.stock}">In stock</button><button data-stock="1" aria-pressed="${S.pause.stock}">Out of stock</button></div></div>`;
}
const gate = (t, v, unit, text, state) => `<li class="gate ${state}"><p>${t}</p><b>${v ?? "None yet"}<small>${unit}</small></b><p>${text}</p></li>`;
function sums() {
  const t = L.totals(S), J = [["Called", t.called], ["Reached", t.reached], ["Visit booked", t.booked], ["Came", t.came], ["Started or tested", t.started + t.tested]], max = Math.max(1, t.called), most = Math.max(1, ...t.reasons.map((r) => r.n || L.SMALL));
  return `<div class="page"><h1>${t.reached} of ${t.called} people reached</h1><p class="hint">${role === "sponsor" ? `${icon("lock")} This is everything a sponsor can see: totals, with no names, phone numbers or single patients.` : "The same page a sponsor sees. It has no names."} These numbers are invented and prove nothing.</p>
  <ul class="gates">${gate("Reached within 3 tries", t.reach, t.reach === null ? "" : "%", `Goal: ${L.GATE.reach}% or more. Leaves out people still being tried`, t.reach === null || t.reach >= L.GATE.reach ? "ok" : "bad")}${gate("Staff time on calls", t.minutes, " min a day", `Goal: ${L.GATE.minutes} minutes or less`, t.minutes <= L.GATE.minutes ? "ok" : "bad")}${gate("Privacy problems", t.privacy, "", "Goal: none. One stops all calls", t.privacy ? "bad" : "ok")}</ul>
  <div class="two"><section><h2>From call to clinic</h2><ul class="bars">${J.map(([n, v]) => `<li><span>${n}</span><i style="width:${100 * v / max}%"></i><b>${v}</b></li>`).join("")}</ul></section>
  <section><h2>What stops people</h2><ul class="bars why">${t.reasons.map((r) => `<li><span>${L.REASONS[r.k][0]}</span><i class="${r.n ? "" : "few"}" style="width:${r.n ? 100 * r.n / most : 12}%"></i><b>${r.n ?? `Under ${L.SMALL}`}</b></li>`).join("")}</ul><p class="hint">Small groups stay hidden, so nobody can guess who they are.</p></section></div>
  <button class="line" data-do="copy">Copy this report</button></div>`;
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
const menuBox = () => box(`<h2 id="boxh">Demo menu</h2><ul class="menu"><li><button data-do="tour"><b>One-minute tour</b><span>Walks through the idea, step by step</span></button></li><li><button data-do="tomorrow"><b>Go to the next working day</b><span>See booked visits arrive and new calls appear</span></button></li><li><button data-do="fresh"><b>Start again</b><span>Brings back the first list of invented people</span></button></li><li><a href="/circle/guide"><b>The patient guide</b><span>What the patient sees, in Urdu and English</span></a></li><li><a href="/circle/script"><b>Easy call script</b><span>One page to print for the caller</span></a></li></ul><button class="line" data-do="shut">Close</button>`);
const reportBox = () => box(`<h2 id="boxh">Report a privacy problem</h2><p>Use this if the wrong person learned about someone's illness. It pauses every call until the doctor starts them again.</p><div class="acts"><button class="solid red" data-do="privacy">Pause all calls</button><button class="line" data-do="shut">Cancel</button></div>`);

// ---------- tour
const TOUR = [
  ["call", "caller", "Each morning, the caller opens one short list. These people have a confirmed infection but have not started treatment.", ".left"],
  ["call", "caller", "The ring shows five steps. The yellow part is missing. The screen also says when it is safe to call and what may be said.", ".stage", () => { pick = L.today(S, "start", now())[0]?.id; step = null; list = "start"; }],
  ["call", "caller", "During a call, the words are ready in English and Urdu. The caller first checks who is speaking.", ".stage", () => { step = pick ? "ask" : null; began = Date.now(); }],
  ["call", "caller", "Then the caller asks what is stopping the person, and books a day that suits them.", ".stage", () => { step = pick ? { reason: "work" } : null; }],
  ["doctor", "doctor", "Medical questions go to the doctor. If medicine runs out, the doctor pauses the calls.", ".page"],
  ["totals", "sponsor", "A sponsor sees totals only. No names, no numbers, no single patients.", ".page"],
];
let at = -1;
function tour(i) {
  at = i; const t = TOUR[i], el = $("#tour"); document.querySelectorAll(".lit").forEach((e) => e.classList.remove("lit"));
  if (!t) { el.hidden = true; document.body.classList.remove("touring"); at = -1; role = "caller"; view = "call"; pick = step = null; draw(); $("#main").focus(); return; }
  [view, role] = t; if (view !== "call") pick = step = null; if (i === 0) { pick = step = null; list = "start"; } t[4]?.(); draw(); document.body.classList.add("touring"); el.hidden = false;
  el.innerHTML = `<p aria-live="polite">${t[2]}</p><div><span>${i + 1} of ${TOUR.length}</span><button class="text" data-tour="-1">Close</button>${i ? `<button class="line" data-tour="${i - 1}">Back</button>` : ""}<button class="solid" data-tour="${i + 1}">${i + 1 < TOUR.length ? "Next" : "Try it yourself"}</button></div>`;
  const lit = $(t[3]); lit?.classList.add("lit"); lit?.scrollIntoView({ block: "nearest" }); scrollTo(0, 0); el.querySelector(".solid").focus({ preventScroll: true });
}

// ---------- draw
function draw(focus) {
  if (!mine[role].includes(view)) view = mine[role][0];
  bar(); $("#main").innerHTML = { call: calls, visits, doctor, totals: sums }[view](); document.body.dataset.view = view;
  clearInterval(tick); if ($("#clock")) { const f = () => { const s = Math.floor((Date.now() - began) / 1000); $("#clock").textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; }; f(); tick = setInterval(f, 1000); }
  if (focus) { const el = typeof focus === "string" ? $(focus) : $("#stage h2[tabindex]") || $("#main"); el?.focus({ preventScroll: true }); if (innerWidth < 900) scrollTo(0, 0); }
}
const seconds = () => Math.max(1, Math.round((Date.now() - began) / 1000));
const leave = (text, fn) => { const p = change(fn, text); if (p) { pick = step = null; draw("#main"); } };
const DO = {
  home: () => { view = mine[role][0]; pick = step = null; draw("#main"); }, back: () => { const id = pick; pick = step = null; draw(`[data-pick="${id}"]`); if (document.activeElement === document.body) $("#main").focus(); },
  menu: menuBox, add: addBox, report: reportBox, shut, urdu: () => { urdu = !urdu; draw(".lang"); },
  undo: () => { if (!undo) return; S = JSON.parse(undo.before); ({ view, pick, list } = undo.at); step = null; undo = null; save(); draw(true); toast("Undone"); },
  start: () => { step = "ask"; began = Date.now(); draw(true); }, them: () => { step = "them"; draw(true); }, other: () => { step = "other"; draw(true); }, why: () => { step = "why"; draw(true); },
  none: () => leave((p) => (p.status === "doctor" ? `No answer. Third try, so the doctor will decide.` : `No answer. ${p.name} returns on ${nice(p.next)}.`), () => L.noAnswer(S, pick, seconds())),
  saveother: () => leave((p) => (p.status === "doctor" ? "Saved. Third try, so the doctor will decide." : `Saved. ${p.name} returns on ${nice(p.next)}.`), () => L.noAnswer(S, pick, seconds(), true)),
  tour: () => { shut(); tour(0); }, tomorrow: () => { shut(); change(() => { S.day = L.work(S.day, 1); return S; }, (q) => `It is now ${nice(q.day)}.`); pick = step = null; draw("#main"); },
  fresh: () => { shut(); change(() => (S = L.sample(real)), "Started again with the first list."); view = "call"; role = "caller"; pick = step = null; draw("#main"); },
  privacy: () => { shut(); change(() => { S.pause.privacy = true; S.privacy++; return S; }, "All calls are paused."); step = null; draw("#main"); },
  copy: () => { const t = L.totals(S), text = `Complete the Circle, totals on ${nice(S.day)} (invented data)\nCalled: ${t.called}\nReached: ${t.reached}\nVisits booked: ${t.booked}\nCame: ${t.came}\nStarted treatment: ${t.started}\nHad the cure test: ${t.tested}\nReached within 3 tries: ${t.reach ?? "none yet"}%\nStaff time: ${t.minutes} minutes a day\nPrivacy problems: ${t.privacy}`; navigator.clipboard ? navigator.clipboard.writeText(text).then(() => toast("Report copied"), () => toast("Your browser blocked copying.")) : toast("Your browser blocked copying."); },
};
document.addEventListener("click", (e) => {
  const b = e.target.closest("button, a[data-do]"); if (!b || b.disabled) return; const d = b.dataset;
  if (d.do === "resume") { change(() => { S.pause[d.k] = false; return S; }, "Calls can start again."); draw("#main"); }
  else if (d.do) { if (b.tagName === "A") e.preventDefault(); DO[d.do](); }
  else if (d.view) { view = d.view; pick = step = null; draw("#main"); }
  else if (d.list) { list = d.list; pick = step = null; search = ""; draw(`[data-list="${list}"]`); }
  else if (d.pick) { pick = d.pick; step = null; draw(true); }
  else if (d.reason) { step = { reason: d.reason }; draw(true); }
  else if (d.day) { step.day = d.day; draw(`[data-day="${d.day}"]`); }
  else if (d.slot) { step.slot = d.slot; draw(`[data-slot="${d.slot}"]`); }
  else if (d.then) { const r = { reason: step.reason || "other", then: d.then, day: step.day, slot: step.slot }; leave((p) => ({ book: () => `${p.name} is booked for ${nice(p.visit.day)}.`, doctor: () => "Sent to the doctor.", later: () => `${p.name} returns on ${nice(p.next)}.`, stop: () => `We will not call ${p.name} again.` })[d.then](), () => L.reached(S, pick, seconds(), r)); }
  else if (d.visit) { const p = change(() => L.visit(S, d.id, d.visit), (q) => (d.visit === "done" ? `${q.name}: ${q.list === "start" ? "treatment started" : "cure test done"}.` : d.visit === "came" ? "Sent to the doctor." : `${q.name} is back on the call list.`)); if (p && d.visit === "done" && role !== "sponsor") { view = "call"; list = p.list; pick = p.id; step = "closed"; draw(true); } else draw("#main"); }
  else if (d.decide !== undefined) { change(() => L.decide(S, d.id, !!d.decide), d.decide ? "Back on the call list." : "No more calls."); draw("#main"); }
  else if (d.stock !== undefined) { change(() => { S.pause.stock = !!d.stock; return S; }, d.stock ? "Calls about starting treatment are paused." : "Calls can start again."); draw(`[data-stock="${d.stock}"]`); }
  else if (d.tour) tour(+d.tour);
});
document.addEventListener("change", (e) => { if (e.target.id === "role") { role = e.target.value; view = mine[role][0]; pick = step = null; draw("#role"); } });
document.addEventListener("input", (e) => { if (e.target.id === "search") { search = e.target.value; const at = e.target.selectionStart; draw("#search"); try { $("#search").setSelectionRange(at, at); } catch {} } });
document.addEventListener("submit", (e) => {
  e.preventDefault();
  if (e.target.id === "safe") { const phone = $("#s-phone").value.replace(/[\s-]/g, ""); if (!L.phoneOk(phone)) return toast("Use 11 digits that start with 03."); change(() => { const p = S.people.find((q) => q.id === pick); p.phone = phone; p.time = $("#s-time").value; return p; }, "Saved."); return draw(true); }
  const v = (k) => $(`#f-${k}`).value, f = { name: v("name"), phone: v("phone"), list: v("list"), since: v("since"), time: v("time"), say: v("say"), consent: $("[name=consent]:checked")?.value }, before = JSON.stringify(S), r = L.add(S, f);
  for (const k of ["name", "phone", "since", "consent"]) { $(`#f-${k}-e`).textContent = r.bad?.[k] || ""; $(`#f-${k}`)?.setAttribute("aria-invalid", !!r.bad?.[k]); $(`#f-${k}`)?.setAttribute("aria-describedby", `f-${k}-e`); }
  if (r.bad) { const k = Object.keys(r.bad)[0]; return (k === "consent" ? $("[name=consent]") : $(`#f-${k}`)).focus(); }
  undo = { before, at: { view, pick, list } }; save(); shut(); list = f.list; pick = step = null; draw("#main");
  toast(r.p.status === "stop" ? `${r.p.name} said no, so they will never appear on a list.` : r.p.next <= S.day ? `${r.p.name} is on today's list.` : `${r.p.name} will appear on ${nice(r.p.next)} if they have not come.`, true);
});
draw();
if (location.hash === "#tour") tour(0);
