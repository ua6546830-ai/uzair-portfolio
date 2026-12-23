// Sound is off until someone presses the switch, and nothing is downloaded before that.
// One calm recording plays in a loop and circles slowly around the listener (best in headphones). It turns deeper on the navy
// sections and brighter on the paper ones. Scrolling makes no sound. Three quiet touches answer a press: opening the chat, sending a
// question and pressing a strength. All recordings are CC0: public/sounds/CREDITS.txt
const TOUCH = { open: .16, send: .1, chime: .07 };
const LEVEL = .5, TURN = 32, EDGE = .25; // music level, seconds for one circle, spare seconds at each end of the file so the loop has no gap
const SCALE = [0, 2, 4, 7, 9]; // five notes that sound good in any order
let ctx, out, tone, ready = {}, loading, rest, dark = false, on = false;
const get = async (f) => ctx.decodeAudioData(await (await fetch(`/sounds/${f}`)).arrayBuffer());
const glide = (p, v, s) => { const t = ctx.currentTime; p.cancelScheduledValues(t); p.setTargetAtTime(v, t, s); };
const shade = () => (dark ? 850 : 5200);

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

async function load() {
  ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination);
  for (const k in TOUCH) get(`${k}.wav`).then((b) => (ready[k] = b), () => {});
  const music = await get("ambient.mp3"), { inp, end } = room(ctx, matchMedia("(prefers-reduced-motion: reduce)").matches);
  tone = new BiquadFilterNode(ctx, { type: "lowpass", frequency: shade(), Q: .3 }); end.connect(tone).connect(out);
  const s = new AudioBufferSourceNode(ctx, { buffer: music, loop: true, loopStart: EDGE, loopEnd: music.duration - EDGE }); s.connect(inp); s.start(0, EDGE);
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
// a browser lets a page make sound only after a press, so a visitor who left it on hears it from their first press
if (on) for (const e of ["pointerup", "keydown"]) addEventListener(e, () => { if (on && !ctx) start(); }, { once: true, passive: true });
document.addEventListener("visibilitychange", () => { if (on && ctx) document.hidden ? stop() : start(); });

export function mood(navy) { dark = navy; if (tone) glide(tone.frequency, shade(), 1.4); }
export function play(name, note) {
  if (!on || !ctx || !ready[name] || document.hidden) return;
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = ready[name]; g.gain.value = TOUCH[name];
  if (note !== undefined) s.playbackRate.value = 2 ** ((SCALE[((note % 5) + 5) % 5] + 12 * Math.floor(note / 5)) / 12);
  s.connect(g).connect(ctx.destination); s.start();
}
