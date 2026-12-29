// The rules of Complete the Circle. No screen code here, so tests/circle.test.mjs can check every rule.
export const STEPS = ["First test", "Infection confirmed", "Start treatment", "Finish treatment", "Cure test"];
export const TIMES = ["Morning", "Afternoon", "Evening"];
export const MAX_TRIES = 3, WAIT_DAYS = 3, SMALL = 5;
export const GATE = { reach: 70, minutes: 30 };
export const REASONS = {
  work: ["Cannot miss work", "Offer an evening or Saturday visit."],
  travel: ["Travel is hard or costly", "Ask the clinic about travel help before you book."],
  well: ["Feels well", "Say the doctor can explain why this visit matters. Do not explain it yourself."],
  fear: ["Worried or afraid", "Offer a private talk with the doctor first."],
  family: ["Family or privacy", "Ask which day and which number are safe. Update them below the call."],
  forgot: ["Forgot or did not know", "Book a day now and repeat it once."],
  other: ["Another reason", "Listen, then book a day if they want one."],
};

const pad = (n) => String(n).padStart(2, "0");
export const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const date = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d, 12); };
export const plus = (s, n) => { const d = date(s); d.setDate(d.getDate() + n); return iso(d); };
const open = (s) => date(s).getDay() !== 0; // the clinic is closed on Sunday
export const work = (s, n) => { const step = n < 0 ? -1 : 1; for (let left = Math.abs(n); left;) { s = plus(s, step); if (open(s)) left--; } return s; };
export const workingDay = (s) => (open(s) ? s : plus(s, 1));
export const workBetween = (a, b) => { let n = 0; while (a < b) { a = plus(a, 1); if (open(a)) n++; } return n; };
export const daysBetween = (a, b) => Math.round((date(b) - date(a)) / 864e5);
export const phoneOk = (s) => /^03\d{9}$/.test(s.replace(/[\s-]/g, ""));

const find = (s, id) => s.people.find((p) => p.id === id);
const note = (s, p, text) => p.history.unshift({ on: s.day, text });
const log = (s, p, what, sec = 0) => s.log.push({ on: s.day, id: p.id, what, sec });

export const paused = (s, p) => s.pause.privacy ? "privacy" : s.pause.stock && (!p || p.list === "start") ? "stock" : null;

// Who to call today. People who like this part of the day come first, then those who have waited longest.
export const today = (s, list, now) => s.people
  .filter((p) => p.status === "call" && p.list === list && p.next <= s.day)
  .sort((a, b) => !!b.asked - !!a.asked || (b.time === now) - (a.time === now) || a.since.localeCompare(b.since));

export function add(s, f) {
  const phone = f.phone.replace(/[\s-]/g, ""), bad = {};
  if (f.name.trim().length < 2) bad.name = "Write a short name, such as Ayesha K.";
  if (!phoneOk(phone)) bad.phone = "Use 11 digits that start with 03.";
  else if (s.people.some((p) => p.phone === phone)) bad.phone = "This number is already on a list.";
  if (!f.since || f.since > s.day) bad.since = "Choose today or an earlier day.";
  if (!f.consent) bad.consent = "Ask the person first, then choose yes or no.";
  if (Object.keys(bad).length) return { bad };
  const first = f.list === "start" ? work(f.since, WAIT_DAYS) : s.day;
  const p = { id: "p" + (Math.max(0, ...s.people.map((q) => +q.id.slice(1))) + 1), name: f.name.trim(), phone, list: f.list, since: f.since, time: f.time, say: f.say, tries: 0, status: f.consent === "yes" ? "call" : "stop", next: first < s.day ? s.day : first, visit: null, reason: null, history: [] };
  note(s, p, p.status === "call" ? "Added. They agreed to be called." : "Added. They said no to calls.");
  s.people.push(p);
  return { p };
}

// The demo patient. They press "ask the clinic to call me" in the guide, and appear at the top of the staff list.
export const ME = "03000009999";
export const me = (s) => s.people.find((p) => p.phone === ME);
export function ask(s, { reason, time }) {
  let p = me(s);
  if (!REASONS[reason] || !TIMES.includes(time)) throw new Error("Choose a reason and a time.");
  if (!p) s.people.push(p = { id: "p" + (Math.max(0, ...s.people.map((q) => +q.id.slice(1))) + 1), name: "Sana D.", phone: ME, list: "start", since: work(s.day, -4), say: "visit", visit: null, history: [] });
  if (p.status === "booked" || p.status === "done") return p;
  Object.assign(p, { status: "call", ask: null, asked: true, tries: 0, next: s.day, reason, time });
  note(s, p, `Asked for a call from the patient guide. ${REASONS[reason][0]}.`);
  return p;
}
export function withdraw(s) { const p = me(s); Object.assign(p, { status: "stop", asked: false, visit: null }); note(s, p, "Asked in the guide not to be called."); return p; }

export function noAnswer(s, id, sec, someoneElse) {
  const p = find(s, id); p.tries++;
  log(s, p, "missed", sec);
  note(s, p, someoneElse ? "Someone else answered. Nothing was said about the reason." : "No answer.");
  if (p.tries >= MAX_TRIES) { p.status = "doctor"; p.ask = "tries"; } else p.next = work(s.day, 1);
  return p;
}

export function reached(s, id, sec, r) {
  const p = find(s, id); p.reason = r.reason; p.tries = 0; p.asked = false;
  log(s, p, "reached", sec);
  const why = REASONS[r.reason][0];
  if (r.then === "book") {
    if (!(r.day > s.day) || !open(r.day)) throw new Error("Choose a day when the clinic is open.");
    p.status = "booked"; p.visit = { day: r.day, slot: r.slot }; log(s, p, "booked"); note(s, p, `${why}. Visit booked.`);
  } else if (r.then === "doctor") { p.status = "doctor"; p.ask = "question"; note(s, p, `${why}. Has a question for the doctor.`); }
  else if (r.then === "stop") { p.status = "stop"; note(s, p, "Asked us not to call again."); }
  else { p.next = work(s.day, 2); note(s, p, `${why}. Asked for a call another day.`); }
  return p;
}

export function visit(s, id, what) {
  const p = find(s, id); p.visit = null;
  if (what === "done") { p.status = "done"; log(s, p, "came"); log(s, p, p.list === "start" ? "started" : "tested"); note(s, p, p.list === "start" ? "Came and started treatment." : "Came for the cure test."); }
  else if (what === "came") { p.status = "doctor"; p.ask = "notstarted"; log(s, p, "came"); note(s, p, "Came, but did not start."); }
  else { p.status = "call"; p.next = s.day; note(s, p, "Did not come to the visit."); }
  return p;
}

export function decide(s, id, back) {
  const p = find(s, id); p.ask = null; p.tries = 0;
  if (back) { p.status = "call"; p.next = s.day; note(s, p, "Doctor: call again."); } else { p.status = "stop"; note(s, p, "Doctor: no more calls."); }
  return p;
}

// Counts only. This is all that a sponsor can see.
export function totals(s) {
  const has = (w) => new Set(s.log.filter((l) => l.what === w).map((l) => l.id));
  const got = has("reached"), tried = new Set([...got, ...s.people.filter((p) => p.ask === "tries").map((p) => p.id)]);
  const days = new Set(s.log.filter((l) => l.sec).map((l) => l.on)).size || 1;
  const why = {}; for (const p of s.people) if (p.reason) why[p.reason] = (why[p.reason] || 0) + 1;
  return {
    called: new Set(s.log.filter((l) => l.sec || l.what === "missed").map((l) => l.id)).size, reached: got.size, booked: has("booked").size, came: has("came").size, started: has("started").size, tested: has("tested").size,
    finished: tried.size, reach: tried.size ? Math.round(100 * got.size / tried.size) : null,
    minutes: Math.round(s.log.reduce((t, l) => t + l.sec, 0) / 60 / days),
    reasons: Object.keys(REASONS).map((k) => ({ k, n: why[k] || 0 })).filter((r) => r.n).map((r) => (r.n < SMALL ? { k: r.k, n: null } : r)).sort((a, b) => (b.n || 0) - (a.n || 0)),
    privacy: s.privacy,
  };
}

// Invented people for the demonstration. Every phone number is made up.
export function sample(day) {
  if (!open(day)) day = plus(day, 1);
  const s = { v: 1, day, people: [], log: [], pause: { privacy: false, stock: false }, privacy: 0 };
  const put = (name, list, ago, time, say, x = {}) => { const id = "p" + (s.people.length + 1), p = { id, name, phone: "0300000" + String(1000 + s.people.length), list, since: work(day, -ago), time, say, tries: 0, status: "call", next: day, visit: null, reason: null, history: [], ...x }; p.history.push({ on: p.since, text: list === "start" ? "Infection confirmed. Agreed to be called." : "Finished treatment. Agreed to be called." }); s.people.push(p); return p; };
  const l = (p, ago, what, sec = 0) => s.log.push({ on: work(day, -ago), id: p.id, what, sec });
  put("Ayesha K.", "start", 5, "Afternoon", "visit");
  put("Imran S.", "start", 9, "Evening", "visit", { tries: 1, history: [{ on: work(day, -1), text: "No answer." }] });
  put("Rukhsana B.", "start", 4, "Morning", "visit");
  put("Bilal A.", "start", 12, "Evening", "test", { tries: 2, history: [{ on: work(day, -1), text: "Someone else answered. Nothing was said about the reason." }, { on: work(day, -3), text: "No answer." }] });
  put("Nasreen J.", "start", 6, "Morning", "visit");
  put("Tariq M.", "start", 4, "Afternoon", "test");
  put("Shabana R.", "cure", 70, "Afternoon", "test");
  put("Yousuf D.", "cure", 82, "Morning", "visit");
  put("Parveen H.", "cure", 76, "Evening", "visit");
  for (const p of s.people) for (let i = p.tries; i; i--) l(p, i, "missed", 35);
  for (const [n, li, r, ago, slot] of [["Kashif N.", "start", "work", 0, "Evening"], ["Saima T.", "start", "travel", 0, "Morning"], ["Javed I.", "start", "work", -1, "Evening"], ["Farah L.", "start", "family", -2, "Morning"], ["Rashid P.", "cure", "well", -3, "Afternoon"]]) {
    const p = put(n, li, li === "start" ? 8 : 74, "Afternoon", "visit", { status: "booked", reason: r, visit: { day: work(day, -ago), slot } }); l(p, 2, "reached", 260); l(p, 2, "booked"); p.history.unshift({ on: work(day, -2), text: `${REASONS[r][0]}. Visit booked.` });
  }
  for (const [n, ask, r] of [["Hina G.", "question", "fear"], ["Akbar Z.", "tries", null]]) {
    const p = put(n, "start", 10, "Morning", "visit", { status: "doctor", ask, reason: r, tries: r ? 0 : 3 }); if (r) l(p, 1, "reached", 340); else for (const a of [6, 4, 1]) l(p, a, "missed", 40);
    p.history.unshift({ on: work(day, -1), text: r ? "Worried or afraid. Has a question for the doctor." : "No answer. Third try." });
  }
  const R = ["work", "work", "travel", "work", "forgot", "travel", "well", "work", "travel", "fear", "work", "forgot", "travel", "work"];
  R.forEach((r, i) => { const li = i % 5 === 4 ? "cure" : "start", a = 3 + (i % 9), p = put(["Zubair", "Mehwish", "Aslam", "Naila", "Waqar", "Sadia", "Noman", "Kiran", "Iqbal", "Fouzia", "Danish", "Rehana", "Usman", "Lubna"][i] + " " + "QWERTYUIOPASDF"[i] + ".", li, li === "start" ? 15 + i : 80 + i, TIMES[i % 3], "visit", { status: "done", reason: r }); l(p, a + 2, "reached", 220 + i * 12); l(p, a + 2, "booked"); l(p, a, "came"); l(p, a, li === "start" ? "started" : "tested"); p.history.unshift({ on: work(day, -a), text: li === "start" ? "Came and started treatment." : "Came for the cure test." }); });
  for (const n of ["Ghulam V.", "Asma C.", "Faisal X."]) { const p = put(n, "start", 20, "Morning", "visit", { status: "stop", ask: "tries" }); for (const a of [9, 8, 7]) l(p, a, "missed", 40); p.history.unshift({ on: work(day, -6), text: "Doctor: no more calls." }); }
  return s;
}
