// Recorded sounds (public/sounds, all CC0). Nothing is downloaded until sound is switched on.
const FILES = { tap: ["tap", .5], tick: ["tick", .1], pop: ["pop", .26], open: ["open", .4], sheet: ["swish", .09], bell: ["bell", .5], down: ["down", .2], up: ["up", .15], chime: ["chime", .13], key: ["key", .16], send: ["send", .22] };
const SCALE = [0, 2, 4, 7, 9]; // five notes that sound good in any order
const pitch = (n) => 2 ** ((SCALE[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12);
let ctx, ready = {}, before = 0;
const keep = (v) => { try { localStorage.setItem("ua-sound", v); } catch {} };
const load = async () => {
  ctx ||= new AudioContext();
  if (ctx.state === "suspended") ctx.resume();
  await Promise.all(Object.entries(FILES).map(async ([k, [f]]) => { if (!ready[k]) try { ready[k] = await ctx.decodeAudioData(await (await fetch(`/sounds/${f}.wav`)).arrayBuffer()); } catch {} }));
};
let on = false;
try { on = localStorage.getItem("ua-sound") === "on"; } catch {}
export const sound = { get on() { return on; }, async set(v) { on = v; keep(v ? "on" : "off"); if (v) await load(); } };
// a browser lets a page make sound only after a press, so a visitor who left it on hears it from their first press
if (on) addEventListener("pointerdown", load, { once: true, passive: true });
// note: a step on the scale. later: seconds from now
export function play(name, { note, gain = 1, later = 0 } = {}) {
  if (!on || !ctx || !ready[name] || document.hidden) return;
  const t = ctx.currentTime;
  if (name === "sheet") { if (t - before < .35) return; before = t; }
  const s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = ready[name]; if (note !== undefined) s.playbackRate.value = pitch(note); g.gain.value = FILES[name][1] * gain; s.connect(g).connect(ctx.destination); s.start(t + later);
}
// Scrolling plays the page like an instrument. Down: soft water drops that climb the scale. Up: glass taps that walk back down it.
// Every new section you reach rings two notes, a little higher each time.
let rung = 0, at = 0;
export function scrolled(y, moved) {
  const k = Math.floor(y / 150);
  if (k === rung) return;
  const step = k > rung ? 1 : -1; rung = k;
  if (!ctx || ctx.currentTime - at < .075) return;
  at = ctx.currentTime;
  play(step > 0 ? "down" : "up", { note: (k % 8 + 8) % 8 - (step > 0 ? 2 : 4), gain: Math.min(1, .55 + Math.abs(moved) / 160) });
}
export function arrive(i, first) { play("chime", { note: i - 4 }); if (first) play("chime", { note: i - 2, later: .09, gain: .8 }); }
