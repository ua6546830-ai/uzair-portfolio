// Sound is off until someone presses the switch, and nothing is downloaded before that.
// One sunny recording plays in a loop and circles slowly around the listener (best in headphones). It turns a little softer on the
// navy sections, and it carries on from the same place when you open another page. Scrolling makes no sound. Short real recordings
// answer what you do: a tap, your typing, a message sent, a reply being written, a story opening. All CC0: public/sounds/CREDITS.txt
const TOUCH = { tap: .16, open: .16, send: .1, chime: .07, keys: .1, pop: .13, ding: .06, page: .12, tick: .16 };
const LEVEL = .42, TURN = 32, EDGE = .25, LOOP = 56.4706; // music level, seconds for one circle, spare seconds before the loop, its exact length
const SCALE = [0, 2, 4, 7, 9]; // five notes that sound good in any order
let ctx, out, tone, ready = {}, loading, rest, born = 0, dark = false, on = false;
const get = async (f) => ctx.decodeAudioData(await (await fetch(`/sounds/${f}`)).arrayBuffer());
const glide = (p, v, s) => { const t = ctx.currentTime; p.cancelScheduledValues(t); p.setTargetAtTime(v, t, s); };
const shade = () => (dark ? 3200 : 11000);

// the room: left and right become two speakers that circle the listener together, with some of the plain sound kept so phones stay even
export function room(ctx, still) {
  const inp = ctx.createGain(), end = ctx.createGain(), plain = ctx.createGain(), split = ctx.createChannelSplitter(2);
  inp.connect(plain).connect(end); inp.connect(split);
  const test = ctx.createPanner(); if (!test.positionX) return { inp, end };
  plain.gain.value = .32;
  [-.65, .65].forEach((a, side) => {
    const p = new PannerNode(ctx, { panningModel: "HRTF", distanceModel: "linear", refDistance: 2, maxDistance: 9, positionX: 0, positionZ: 0 }), g = ctx.createGain(); g.gain.value = 1.1;
    const s = Math.sin(a) * 2, c = Math.cos(a) * 2;
    for (const [axis, re, im] of [["positionX", s, c], ["positionZ", -c, s]]) {
      const o = new OscillatorNode(ctx, { frequency: still ? 0 : 1 / TURN, periodicWave: new PeriodicWave(ctx, { real: [0, re], imag: [0, im], disableNormalization: true }), type: "custom" });
      o.connect(p[axis]); o.start();
    }
    split.connect(g, side); g.connect(p).connect(end);
  });
  return { inp, end };
}

const place = () => { try { return (+sessionStorage.getItem("ua-song") || 0) % LOOP; } catch { return 0; } };
addEventListener("pagehide", () => { if (born || ctx) try { sessionStorage.setItem("ua-song", String((ctx.currentTime - born) % LOOP)); } catch {} });
async function load() {
  ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination);
  for (const k in TOUCH) get(`${k}.wav`).then((b) => (ready[k] = b), () => {});
  const music = await get("sunny.mp3"), { inp, end } = room(ctx, matchMedia("(prefers-reduced-motion: reduce)").matches);
  tone = new BiquadFilterNode(ctx, { type: "lowpass", frequency: shade(), Q: .3 }); end.connect(tone).connect(out);
  const s = new AudioBufferSourceNode(ctx, { buffer: music, loop: true, loopStart: EDGE, loopEnd: EDGE + LOOP }); s.connect(inp);
  const from = place(); s.start(0, EDGE + from); born = ctx.currentTime - from;
}
async function start() {
  clearTimeout(rest);
  if (!loading) loading = load().catch(() => { loading = null; });
  if (ctx.state !== "running") ctx.resume();
  await loading; if (on && !document.hidden) glide(out.gain, LEVEL, 1.2);
}
function stop() { if (!ctx) return; glide(out.gain, 0, .25); clearTimeout(rest); rest = setTimeout(() => ctx.suspend(), 1500); }

try { on = localStorage.getItem("ua-sound") === "on"; } catch {}
export const sound = { get on() { return on; }, set(v) { on = v; try { localStorage.setItem("ua-sound", v ? "on" : "off"); } catch {} v ? start() : stop(); } };
// left on: the next page carries on at once where the browser allows it, or else from the first press there
if (on) { start(); for (const e of ["pointerup", "keydown"]) addEventListener(e, () => { if (on && ctx?.state !== "running") start(); }, { passive: true }); }
document.addEventListener("visibilitychange", () => { if (on && ctx) document.hidden ? stop() : start(); });

export function mood(navy) { dark = navy; if (tone) glide(tone.frequency, shade(), 1.4); }
const last = {};
export function play(name, note) {
  if (!on || !ctx || !ready[name] || document.hidden || ctx.state !== "running") return;
  const now = ctx.currentTime; if (now - (last[name] ?? -1) < .045) return; last[name] = now; // never two of the same on top of each other
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = ready[name]; g.gain.value = TOUCH[name] * (note === "soft" ? .45 : 1);
  if (typeof note === "number") s.playbackRate.value = 2 ** ((SCALE[((note % 5) + 5) % 5] + 12 * Math.floor(note / 5)) / 12);
  s.connect(g).connect(ctx.destination);
  if (name === "keys") { s.playbackRate.value = .94 + Math.random() * .12; s.start(0, Math.floor(Math.random() * 6) * .1, .1); } else s.start(); // six different strokes in one file
}

// a soft tap under every press. Opening a story has its own sound, and so do the chat and the strengths
document.addEventListener("click", (e) => {
  const el = e.target.closest("a, button, summary, input[type=radio] + label, label.pick"); if (!el || el.closest("[data-ask], .pads, [data-sound], [data-form], .chips")) return;
  play(el.matches('a[href^="/work/"]') ? "page" : "tap");
}, true);
