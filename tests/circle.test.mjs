// Checks the rules of the call list at /circle.   node --test tests/circle.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import * as L from "../public/circle/logic.js";
const day = "2026-12-30"; // a Wednesday
const s = () => L.sample(day), form = (x) => ({ name: "Test A.", phone: "0312 3456789", since: day, list: "start", consent: "yes", time: "Morning", say: "visit", ...x });

test("working days skip Sunday", () => { assert.equal(L.work("2027-01-02", 1), "2027-01-04"); assert.equal(L.work("2027-01-04", -1), "2027-01-02"); assert.equal(L.workBetween("2027-01-01", "2027-01-04"), 2); });
test("a new person is called after three working days", () => { const a = s(), { p } = L.add(a, form()); assert.equal(p.next, "2027-01-02"); assert.ok(!L.today(a, "start").includes(p)); a.day = p.next; assert.ok(L.today(a, "start").includes(p)); });
test("no consent means no calls, ever", () => { const a = s(), { p } = L.add(a, form({ consent: "no" })); a.day = "2027-06-01"; assert.equal(p.status, "stop"); assert.ok(!L.today(a, "start").includes(p)); });
test("the form refuses bad entries", () => { const a = s(), n = a.people.length; const { bad } = L.add(a, form({ name: "", phone: "123", since: "2027-02-01", consent: "" })); assert.deepEqual(Object.keys(bad), ["name", "phone", "since", "consent"]); assert.ok(L.add(a, form({ phone: a.people[0].phone })).bad.phone); assert.equal(a.people.length, n); });
test("three tries without an answer go to the doctor", () => { const a = s(), { p } = L.add(a, form()); for (let i = 0; i < 2; i++) { L.noAnswer(a, p.id, 20); assert.equal(p.status, "call"); } L.noAnswer(a, p.id, 20, true); assert.equal(p.status, "doctor"); assert.equal(p.ask, "tries"); });
test("booking, coming and starting closes the gap", () => { const a = s(), { p } = L.add(a, form()), b = L.totals(a); L.reached(a, p.id, 60, { reason: "work", then: "book", day: "2027-01-02", slot: "Evening" }); assert.equal(p.status, "booked"); L.visit(a, p.id, "done"); assert.equal(p.status, "done"); assert.equal(L.totals(a).started, b.started + 1); });
test("a visit cannot be today, in the past or on Sunday", () => { for (const d of [day, "2026-12-01", "2027-01-03", undefined]) { const a = s(); assert.throws(() => L.reached(a, "p1", 60, { reason: "work", then: "book", day: d })); } });
test("a missed visit goes back on today's list", () => { const a = s(), p = a.people.find((q) => q.status === "booked"); L.visit(a, p.id, "missed"); assert.ok(L.today(a, p.list).includes(p)); });
test("asking us to stop is final", () => { const a = s(); L.reached(a, "p1", 60, { reason: "other", then: "stop" }); a.day = "2027-06-01"; assert.ok(!L.today(a, "start").some((p) => p.id === "p1")); });
test("a privacy problem pauses all calls, missing medicine only pauses starts", () => { const a = s(), st = a.people[0], cu = a.people.find((p) => p.list === "cure"); a.pause.stock = true; assert.equal(L.paused(a, st), "stock"); assert.equal(L.paused(a, cu), null); a.pause.privacy = true; assert.equal(L.paused(a, cu), "privacy"); });
test("totals hold no names or numbers and hide small groups", () => { const a = s(), t = L.totals(a), text = JSON.stringify(t); for (const p of a.people) assert.ok(!text.includes(p.name) && !text.includes(p.phone)); assert.ok(t.reasons.some((r) => r.n === null)); assert.ok(t.reasons.every((r) => r.n === null || r.n >= L.SMALL)); assert.ok(t.reached <= t.called && t.booked <= t.reached && t.came <= t.booked && t.started + t.tested <= t.came); });
test("people who like this time of day come first", () => { assert.equal(L.today(s(), "start", "Evening")[0].time, "Evening"); });
import * as G from "../public/circle/steps.js";
test("the patient guide: every answer leads somewhere, every page can be reached, both languages are there", () => { const seen = new Set(["first"]); for (const k of seen) { const x = G.STEPS[k]; assert.ok(x, k); assert.ok(x.title[0] && x.title[1] && x.text[0] && x.text[1], k); assert.ok(x.end || x.answers?.length, k); for (const [t, to] of x.answers || []) { assert.equal(t.length, 2); seen.add(to); } } assert.equal(seen.size, Object.keys(G.STEPS).length); });
test("the last test is 12 weeks after the medicine ends", () => { assert.equal(G.lastTest("2026-12-29"), "2027-03-23"); assert.equal(G.lastTest("2027-12-10"), "2028-03-03"); });
