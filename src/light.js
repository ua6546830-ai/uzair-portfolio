// Light moving through cobalt glass. It is one small WebGL picture per panel, at most 170 dots wide: the browser stretches
// it to fill the panel, and that stretching is what makes it soft. It draws about 30 times a second, and only while its
// panel is on screen. The drawing happens in a background thread (a worker that runs this same file), so the light never
// slows the page and a busy page never makes the light stutter. Older browsers draw it in the page instead. Without WebGL,
// or when someone prefers less motion, the still picture behind it stays.
// scripts/print.mjs uses the same file to make those stills, so the first moving frame matches the still exactly.

// top, middle and bottom colour; the glint, how strong it is and where it sits; how bright the moving lines are
export const LOOKS = {
  day: { sky: ["#EFE9DD", "#7FA6FF", "#1C3FC0"], glint: ["#FFF6E6", 0.4, 0.2, 0.74], rays: 0.62 },
  cobalt: { sky: ["#A9C0FF", "#3565F0", "#142A86"], glint: ["#FFF3DE", 0.36, 0.9, 0.95], rays: 0.7 },
  night: { sky: ["#1D3C8C", "#122557", "#080F2B"], glint: ["#4F7BFF", 0.4, 0.3, 0.5], rays: 0.5 },
  amber: { sky: ["#F7ECD6", "#F0CE94", "#C47F38"], glint: ["#FFF3D6", 0.4, 0.85, 0.2], rays: 0.5 },
  navy: { sky: ["#101B3B", "#2C58E0", "#101B3B"], glint: ["#8FB0FF", 0.3, 0.86, 0.5], rays: 0.6 },
};
const START = 8;   // the moment the stills are taken at

const FRAG = `precision highp float;
uniform vec2 size, spot; uniform float time, rays, warm; uniform vec3 top, mid, low, glint;
void main() {
  vec2 u = gl_FragCoord.xy / size, wide = vec2(size.x / size.y, 1.), p = (u - .5) * wide * 3.1;
  p += .45 * sin(p.yx * 1.5 + time * vec2(.21, .16) + 1.7);
  p += .26 * sin(p.yx * 2.7 - time * vec2(.13, .24));
  p += .12 * sin(p.yx * 5.1 + time * vec2(.31, .19));
  float web = .5 * abs(sin(p.x * 1.25 + sin(p.y * 1.6))) + .5 * abs(sin(p.y * 1.4 + sin(p.x * 1.9)));
  float y = u.y + .13 * sin(p.x * 1.1 + .6) + .05 * p.y;
  vec3 c = mix(low, mid, smoothstep(-.05, .52, y));
  c = mix(c, top, smoothstep(.42, 1.08, y));
  c = 1. - (1. - c) * (1. - pow(1. - web, 3.) * mix(mid, vec3(1.), .35) * rays);
  vec2 q = (u - spot) * wide;
  c = 1. - (1. - c) * (1. - glint * exp(-6.5 * dot(q, q)) * warm);
  gl_FragColor = vec4(c, 1.);
}`;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

// Prepares one canvas. Returns draw(seconds, leanX, leanY), or null when WebGL is not there.
export function light(canvas, look, keep = false) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "low-power", preserveDrawingBuffer: keep });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [kind, text] of [[gl.VERTEX_SHADER, "attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }"], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(kind);
    gl.shaderSource(s, text);
    gl.compileShader(s);
    gl.attachShader(program, s);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const at = (name) => gl.getUniformLocation(program, name), { sky, glint, rays } = LOOKS[look];
  gl.uniform2f(at("size"), canvas.width, canvas.height);
  gl.uniform1f(at("rays"), rays);
  gl.uniform1f(at("warm"), glint[1]);
  [["top", sky[0]], ["mid", sky[1]], ["low", sky[2]], ["glint", glint[0]]].forEach(([n, c]) => gl.uniform3f(at(n), ...rgb(c)));
  const time = at("time"), spot = at("spot");
  return (seconds, x = 0, y = 0) => {
    gl.uniform1f(time, START + seconds);
    gl.uniform2f(spot, glint[2] + x, glint[3] + y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

// Keeps every panel that is on screen moving, and returns the function that takes orders for it:
// { id, canvas, look } adds a panel, { id, seen } says if it is on screen, { lean } follows the mouse, { rest } pauses all.
function engine(report) {
  const panels = new Map(), live = new Set();
  let frame = 0, last = 0, rest = false, lean = [0, 0], want = [0, 0];
  const tick = (now) => {
    frame = live.size && !rest ? requestAnimationFrame(tick) : 0;
    if (now - last < 30) return;
    const step = Math.min(now - last, 100) / 1000;
    last = now;
    lean = lean.map((v, i) => v + (want[i] - v) * 0.05);
    for (const panel of live) panel.draw((panel.age += step), ...lean);
  };
  return ({ id, canvas, look, seen, ...all }) => {
    if (all.lean) want = all.lean;
    if ("rest" in all) rest = all.rest;
    const draw = canvas && light(canvas, look);
    if (draw) {
      draw(0);
      panels.set(id, { draw, age: 0 });
      // phones take WebGL away from pages left in the background: go back to the still picture
      canvas.addEventListener("webglcontextlost", () => { live.delete(panels.get(id)); panels.delete(id); report(id, false); });
      report(id, true);
    }
    if (panels.has(id)) live[seen ? "add" : "delete"](panels.get(id));
    if (!frame && live.size && !rest) { last = performance.now(); frame = requestAnimationFrame(tick); }
  };
}

// in the page: hands each canvas to the engine the first time it comes on screen
export function start() {
  const canvases = [...document.querySelectorAll("canvas[data-light]")], given = new Set();
  const report = (id, shown) => canvases[id].classList.toggle("on", shown);
  const apart = "Worker" in window && "transferControlToOffscreen" in canvases[0];
  let order;
  if (apart) {
    const worker = new Worker(import.meta.url, { type: "module" });
    worker.onmessage = ({ data }) => report(...data);
    order = (o) => worker.postMessage(o, o.canvas ? [o.canvas] : []);
  } else order = engine(report);

  const watch = new IntersectionObserver((entries) => {
    for (const { target: c, isIntersecting: seen } of entries) {
      const o = { id: canvases.indexOf(c), seen };
      if (seen && !given.has(c)) {
        given.add(c);
        const { clientWidth: w, clientHeight: h } = c, scale = Math.min(1, 170 / Math.max(w, h));
        c.width = Math.round(w * scale);
        c.height = Math.round(h * scale);
        o.canvas = apart ? c.transferControlToOffscreen() : c;
        o.look = c.dataset.light;
      }
      order(o);
    }
  });
  canvases.forEach((c) => watch.observe(c));

  // with a mouse, the warm glint leans a little towards it
  addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") order({ lean: [(e.clientX / innerWidth - 0.5) * 0.3, (0.5 - e.clientY / innerHeight) * 0.3] }); }, { passive: true });
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  calm.addEventListener("change", () => order({ rest: calm.matches }));
}

// in the worker: there is no page here, only orders
if (typeof document === "undefined") {
  const take = engine((...news) => postMessage(news));
  self.onmessage = ({ data }) => take(data);
}
