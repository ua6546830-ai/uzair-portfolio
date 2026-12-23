// Recorded sounds (public/sounds, all CC0). Nothing is downloaded until sound is switched on.
const FILES = { tap: ["tap", .5], tick: ["tick", .1], pop: ["pop", .26], open: ["open", .4], sheet: ["swish", .09], glass: ["glass", .7], bell: ["bell", .5] };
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
export function play(name) {
  if (!on || !ctx || !ready[name] || document.hidden) return;
  const t = ctx.currentTime;
  if (name === "sheet" && t - before < .35) return;
  if (name === "sheet") before = t;
  const s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = ready[name]; g.gain.value = FILES[name][1]; s.connect(g).connect(ctx.destination); s.start();
}
