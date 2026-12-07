// CircularGallery, ported from the React/OGL component: every product on a curved WebGL shelf.
// Input stays inside the container (drag, arrow keys); page scroll adds a gentle drift. No wheel hijack.
import { Camera, Mesh, Plane, Program, Renderer, Texture, Transform } from "/vendor/ogl.min.mjs";

const stage = document.querySelector("[data-shelf]");
const motion = document.documentElement.classList.contains("motion");
const lerp = (a, b, t) => a + (b - a) * t;

const fallback = (items) => {
  stage.classList.add("flat");
  stage.innerHTML = `<ul class="shelf-flat">${items.map((it) => `<li><img src="${it.image}" alt="" loading="lazy"><span>${it.text}</span></li>`).join("")}</ul>`;
};

const titleTexture = (gl, text) => {
  const c = document.createElement("canvas"), x = c.getContext("2d");
  const font = "500 64px Newsreader, Georgia, serif";
  x.font = font; const w = Math.ceil(x.measureText(text).width) + 40, h = 96;
  c.width = w; c.height = h;
  x.font = font; x.fillStyle = "#141C2B"; x.textBaseline = "middle"; x.textAlign = "center";
  x.fillText(text, w / 2, h / 2);
  const t = new Texture(gl, { generateMipmaps: false }); t.image = c;
  return { t, w, h };
};

class Media {
  constructor({ gl, geometry, scene, image, text, index, length, bend, screen, viewport }) {
    Object.assign(this, { gl, geometry, scene, index, length, bend, extra: 0 });
    const texture = new Texture(gl, { generateMipmaps: true });
    this.program = new Program(gl, {
      depthTest: false, depthWrite: false,
      vertex: `precision highp float;
        attribute vec3 position; attribute vec2 uv;
        uniform mat4 modelViewMatrix; uniform mat4 projectionMatrix;
        uniform float uTime; uniform float uSpeed;
        varying vec2 vUv;
        void main() {
          vUv = uv; vec3 p = position;
          p.z = (sin(p.x * 4.0 + uTime) * 1.5 + cos(p.y * 2.0 + uTime) * 1.5) * (0.1 + uSpeed * 0.5);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }`,
      fragment: `precision highp float;
        uniform vec2 uImageSizes; uniform vec2 uPlaneSizes; uniform sampler2D tMap;
        varying vec2 vUv;
        void main() {
          vec2 ratio = vec2(
            min((uPlaneSizes.x / uPlaneSizes.y) / (uImageSizes.x / uImageSizes.y), 1.0),
            min((uPlaneSizes.y / uPlaneSizes.x) / (uImageSizes.y / uImageSizes.x), 1.0));
          vec2 uv = vec2(vUv.x * ratio.x + (1.0 - ratio.x) * 0.5, vUv.y * ratio.y + (1.0 - ratio.y));
          vec4 c = texture2D(tMap, uv);
          // a hairline ink frame, matching the site's bordered screenshots
          vec2 e = min(vUv, 1.0 - vUv) * uPlaneSizes;
          float f = step(min(e.x, e.y), 0.012);
          gl_FragColor = vec4(mix(c.rgb, vec3(0.078, 0.11, 0.169), f), 1.0);
        }`,
      uniforms: { tMap: { value: texture }, uPlaneSizes: { value: [0, 0] }, uImageSizes: { value: [0, 0] }, uSpeed: { value: 0 }, uTime: { value: 100 * Math.random() } },
      transparent: true,
    });
    const img = new Image(); img.decoding = "async"; img.src = image;
    img.onload = () => { texture.image = img; this.program.uniforms.uImageSizes.value = [img.naturalWidth, img.naturalHeight]; };
    this.plane = new Mesh(gl, { geometry, program: this.program }); this.plane.setParent(scene);
    const { t, w, h } = titleTexture(gl, text);
    this.titleAspect = w / h;
    const tp = new Program(gl, {
      vertex: `attribute vec3 position; attribute vec2 uv; uniform mat4 modelViewMatrix; uniform mat4 projectionMatrix; varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragment: `precision highp float; uniform sampler2D tMap; varying vec2 vUv; void main(){ vec4 c = texture2D(tMap, vUv); if (c.a < 0.1) discard; gl_FragColor = c; }`,
      uniforms: { tMap: { value: t } }, transparent: true,
    });
    this.title = new Mesh(gl, { geometry: new Plane(gl), program: tp }); this.title.setParent(this.plane);
    this.resize({ screen, viewport });
  }
  update(scroll, dir) {
    this.plane.position.x = this.x - scroll.current - this.extra;
    const x = this.plane.position.x, H = this.viewport.width / 2;
    if (this.bend === 0) { this.plane.position.y = 0; this.plane.rotation.z = 0; }
    else {
      const B = Math.abs(this.bend), R = (H * H + B * B) / (2 * B), ex = Math.min(Math.abs(x), H);
      const arc = R - Math.sqrt(R * R - ex * ex);
      this.plane.position.y = this.bend > 0 ? -arc : arc;
      this.plane.rotation.z = (this.bend > 0 ? -1 : 1) * Math.sign(x) * Math.asin(ex / R);
    }
    this.speed = scroll.current - scroll.last;
    this.program.uniforms.uTime.value += .04;
    this.program.uniforms.uSpeed.value = this.speed;
    const po = this.plane.scale.x / 2, vo = this.viewport.width / 2;
    if (dir === "right" && this.plane.position.x + po < -vo) this.extra -= this.widthTotal;
    if (dir === "left" && this.plane.position.x - po > vo) this.extra += this.widthTotal;
  }
  resize({ screen, viewport }) {
    this.screen = screen; this.viewport = viewport;
    const s = Math.min(screen.height / 1500, screen.width / 1700);
    this.bend = viewport.width * .045; // the same curve at every width
    this.plane.scale.y = (viewport.height * (820 * s)) / screen.height;
    this.plane.scale.x = this.plane.scale.y * 1.6; // the screenshots are 16:10
    this.program.uniforms.uPlaneSizes.value = [this.plane.scale.x, this.plane.scale.y];
    const th = .13; // title height as a share of the plane (the title is the plane's child)
    this.title.scale.set(th * this.titleAspect * this.plane.scale.y / this.plane.scale.x, th, 1);
    this.title.position.y = -.5 - th / 2 - .06;
    this.width = this.plane.scale.x + 1.4;
    this.widthTotal = this.width * this.length;
    this.x = this.width * this.index;
  }
}

const start = async (items) => {
  const renderer = new Renderer({ alpha: true, antialias: true, dpr: Math.min(devicePixelRatio || 1, 2) });
  const gl = renderer.gl; if (!gl) return fallback(items);
  gl.clearColor(0, 0, 0, 0);
  gl.canvas.setAttribute("aria-hidden", "true");
  stage.appendChild(gl.canvas);
  try { await document.fonts.load('500 64px "Newsreader"'); } catch (e) { /* the serif fallback is fine */ }
  const camera = new Camera(gl, { fov: 45 }); camera.position.z = 20;
  const scene = new Transform();
  const geometry = new Plane(gl, { heightSegments: 50, widthSegments: 100 });
  let screen, viewport;
  const all = items.concat(items);
  const sizes = () => {
    screen = { width: stage.clientWidth, height: stage.clientHeight };
    renderer.setSize(screen.width, screen.height);
    camera.perspective({ aspect: screen.width / screen.height });
    const h = 2 * Math.tan((camera.fov * Math.PI / 180) / 2) * camera.position.z;
    viewport = { width: h * camera.aspect, height: h };
  };
  sizes();
  const medias = all.map((it, index) => new Media({ gl, geometry, scene, image: it.image, text: it.text, index, length: all.length, bend: 2.4, screen, viewport }));
  const scroll = { ease: .06, current: 0, target: 0, last: 0 };
  let down = false, sx = 0, st = 0, lastY = scrollY, visible = false, raf = 0;

  stage.tabIndex = 0;
  stage.setAttribute("role", "region");
  stage.setAttribute("aria-label", "Product shelf. Drag, or use the arrow keys, to turn it.");
  stage.addEventListener("pointerdown", (e) => { down = true; sx = e.clientX; st = scroll.target; stage.setPointerCapture(e.pointerId); stage.classList.add("grab"); });
  stage.addEventListener("pointermove", (e) => { if (down) scroll.target = st + (sx - e.clientX) * .03; });
  const up = () => { down = false; stage.classList.remove("grab"); const w = medias[0].width; scroll.target = Math.round(scroll.target / w) * w; };
  stage.addEventListener("pointerup", up); stage.addEventListener("pointercancel", up);
  stage.addEventListener("keydown", (e) => {
    const w = medias[0].width;
    if (e.key === "ArrowRight") { scroll.target += w; e.preventDefault(); }
    if (e.key === "ArrowLeft") { scroll.target -= w; e.preventDefault(); }
  });
  addEventListener("scroll", () => { if (visible && motion && !down) scroll.target += (scrollY - lastY) * .012; lastY = scrollY; }, { passive: true });
  addEventListener("resize", () => { sizes(); medias.forEach((m) => m.resize({ screen, viewport })); });

  const frame = () => {
    if (motion && !down) scroll.target += .004; // an idle drift, slow enough to read
    scroll.current = lerp(scroll.current, scroll.target, motion ? scroll.ease : 1);
    const dir = scroll.current > scroll.last ? "right" : "left";
    medias.forEach((m) => m.update(scroll, dir));
    renderer.render({ scene, camera });
    scroll.last = scroll.current;
    raf = visible ? requestAnimationFrame(frame) : 0;
  };
  const vis = () => { const r = stage.getBoundingClientRect(); return r.bottom > -100 && r.top < innerHeight + 100; };
  const wake = () => { visible = vis(); if (visible && !raf) raf = requestAnimationFrame(frame); };
  stage._io = new IntersectionObserver(wake, { rootMargin: "100px" });
  stage._io.observe(stage);
  addEventListener("scroll", wake, { passive: true });
  frame();
  stage.classList.add("live");
};

if (stage) {
  const items = JSON.parse(stage.dataset.items || "[]");
  const ok = (() => { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; } })();
  if (!ok) fallback(items);
  else {
    const go = () => start(items).catch(() => fallback(items));
    if ("IntersectionObserver" in window) { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); go(); } }, { rootMargin: "600px" }); io.observe(stage); }
    else go();
  }
}
