// The two specimens that stand behind the clinical tools: the back of an eye, and a culture plate.
// Drawn in code and labelled as drawings on the page. They are not patient pictures.
// Every line is made by the same seeded "random" numbers, so each build draws exactly the same thing.
const seeded = (s) => () => (((s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x6d2b79f5) | 0) >>> 0) / 4294967296);
const R = Math.round;

// ---------- the eye. Vessels leave the optic nerve in four arcs, bend round the centre of sight and split as they go.
// --t on each vessel is when it starts to grow: the further from the nerve, the later.
export function retina() {
  const rnd = seeded(23), nerve = [735, 505], fovea = [392, 530], lines = { artery: [], vein: [] };
  const inside = ([x, y]) => (x - 500) ** 2 + (y - 500) ** 2 < 462 ** 2;
  const clear = ([x, y]) => (x - fovea[0]) ** 2 + (y - fovea[1]) ** 2 > 104 ** 2;

  // a smooth line through the points, in whole numbers relative to the last one: short to send, exact enough at any size
  const draw = (pts, width, kind, at) => {
    let [px, py] = pts[0].map(R), d = `M${px} ${py}`;
    const rel = (x, y) => `${R(x) - px} ${R(y) - py}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const end = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2];
      d += `q${rel(...pts[i])} ${rel(...end)}`;
      [px, py] = end.map(R);
    }
    lines[kind].push(`<path pathLength="1" stroke-width="${+width.toFixed(1)}"${at ? ` style="--t:${+at.toFixed(2)}s"` : ""} d="${d.replace(/ -/g, "-")}"/>`);
  };

  // one branch: it curves steadily one way, tapers, and splits again at a narrow angle
  const grow = (from, angle, length, width, bend, depth, kind, at) => {
    const pts = [from], step = 26, n = Math.max(3, R(length / step));
    let a = angle, p = from;
    for (let i = 0; i < n; i++) {
      a += bend / n + (rnd() - 0.5) * 0.16;
      p = [p[0] + Math.cos(a) * step, p[1] + Math.sin(a) * step];
      if (!inside(p) || !clear(p)) break;
      pts.push(p);
    }
    if (pts.length < 4) return;
    draw(pts, width, kind, at);
    if (!depth) return;
    for (let i = 2, side = rnd() < 0.5 ? 1 : -1; i < pts.length - 2; i += 2 + R(rnd() * 2), side = -side) {
      const dir = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]);
      grow(pts[i], dir + side * (0.42 + rnd() * 0.3), length * (0.4 + rnd() * 0.2), width * 0.6, -side * 0.35, depth - 1, kind, at + i * 0.05 + 0.1);
    }
  };

  const bezier = ([a, b, c, d], t) => [0, 1].map((i) => (1 - t) ** 3 * a[i] + 3 * (1 - t) ** 2 * t * b[i] + 3 * (1 - t) * t * t * c[i] + t ** 3 * d[i]);
  const arcs = [
    [[730, 496], [664, 276], [420, 176], [140, 306]], [[726, 520], [656, 756], [410, 840], [150, 726]],
    [[742, 494], [764, 366], [824, 270], [896, 226]], [[742, 520], [768, 654], [830, 748], [894, 800]],
  ];
  arcs.forEach((arc, k) => {
    const down = k % 2 ? 1 : -1, temporal = k < 2;
    for (const [kind, gap, width] of [["vein", 0, 9], ["artery", temporal ? 24 : 18, 6.4]]) {
      const shifted = arc.map(([x, y], i) => (i ? [x + (temporal ? 8 : -gap), y - down * gap] : [x, y]));
      const pts = [];
      for (let i = 0; i <= 26; i++) { const p = bezier(shifted, i / 26); if (!inside(p)) break; pts.push(p); }
      draw(pts, width, kind, 0);
      for (let i = 4, side = temporal ? down : -down; i < pts.length - 2; i += temporal ? 3 : 4, side = -side) {
        const dir = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]);
        const inward = temporal && Math.sin(dir + side) * -down > 0;   // towards the centre of sight: shorter
        grow(pts[i], dir + side * (0.5 + rnd() * 0.25), (inward ? 150 : 205) * (0.8 + rnd() * 0.45), width * 0.5, side * -0.4, inward ? 1 : 2, kind, i * 0.05 + 0.12);
      }
    }
  });

  // the small marks diabetes can leave: red dots and blots, and a loose half-ring of yellow specks beside a vessel.
  // They are hardly visible until the lens is over them, which is the point of the tool
  const fine = (n) => +n.toFixed(1);
  const mark = (x, y, r) => {
    let last = [fine(x), fine(y)], d = `M${last}`;
    for (let i = 0, a = rnd() * 6; i < 6; i++) {
      a += 0.8 + rnd() * 0.45;
      const at = [x + Math.cos(a) * r * (0.7 + rnd() * 0.6), y + Math.sin(a) * r * (0.7 + rnd() * 0.6)].map(fine);
      d += i ? `l${fine(at[0] - last[0])} ${fine(at[1] - last[1])}` : `M${at}`;
      last = at;
    }
    return (d + "z").replace(/^M[^M]+(?=M)/, "").replace(/ -/g, "-");
  };
  const many = (n, make) => Array.from({ length: n }, (_, i) => mark(...make(i / n))).join("");
  const specks = many(30, (k) => { const a = 0.5 + k * 3.9, r = 37 + (rnd() - 0.5) * 20; return [430 + r * Math.cos(a) * 1.15, 356 + r * Math.sin(a), 0.7 + rnd() ** 2 * 3]; });
  const reds = many(5, () => [400 + rnd() * 96, 316 + rnd() * 74, 3 + rnd() * 2.6]) + many(15, () => [364 + rnd() * 160, 296 + rnd() * 116, 1 + rnd() * 1.3]) + many(16, () => [240 + rnd() * 420, 260 + rnd() * 460, 1.2 + rnd() * 1.6]);

  return `<svg viewBox="0 0 1000 1000" aria-hidden="true" class="retina"><defs><symbol id="retina" viewBox="0 0 1000 1000">
<radialGradient id="re" cx=".44" cy=".5" r=".57"><stop offset="0" stop-color="#F2A862"/><stop offset=".45" stop-color="#E38C48"/><stop offset=".8" stop-color="#B4552A"/><stop offset="1" stop-color="#571F12"/></radialGradient>
<radialGradient id="rn"><stop offset="0" stop-color="#FFF8E2"/><stop offset=".48" stop-color="#FFE2A6"/><stop offset=".76" stop-color="#F7B768" stop-opacity=".7"/><stop offset="1" stop-color="#F0A35C" stop-opacity="0"/></radialGradient>
<radialGradient id="rf"><stop offset="0" stop-color="#7A2F16" stop-opacity=".7"/><stop offset=".55" stop-color="#8E3B1C" stop-opacity=".32"/><stop offset="1" stop-color="#B85A2A" stop-opacity="0"/></radialGradient>
<circle cx="500" cy="500" r="484" fill="url(#re)"/><circle cx="${fovea[0]}" cy="${fovea[1]}" r="160" fill="url(#rf)"/>
<g class="vessels"><g stroke="#B04428">${lines.artery.join("")}</g><g stroke="#7E211B">${lines.vein.join("")}</g></g>
<ellipse cx="${nerve[0]}" cy="${nerve[1]}" rx="84" ry="94" fill="url(#rn)"/><path fill="#7A1712" stroke="#7A1712" stroke-width="1.4" d="${reds}"/><path fill="#FFE9AC" stroke="#FFE9AC" stroke-width="1.2" d="${specks}"/></symbol></defs><use href="#retina"/></svg>`;
}

// ---------- the culture plate. Each white disc holds an antibiotic; the clear ring round it is where bacteria could not grow.
// A wide ring means the antibiotic works. No ring means the bacteria resist it.
export function plate() {
  const rnd = seeded(7), discs = [[326, 290, 156], [684, 280, 108], [772, 600, 60], [476, 760, 134], [226, 604, 0]];
  const colonies = Array.from({ length: 64 }, () => {
    const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 424;
    return `<circle cx="${R(500 + r * Math.cos(a))}" cy="${R(500 + r * Math.sin(a))}" r="${R(3 + rnd() * 8)}"/>`;
  }).join("");
  return `<svg viewBox="0 0 1000 1000" aria-hidden="true" class="plate"><defs>
<radialGradient id="pa" cx=".42" cy=".36" r=".72"><stop offset="0" stop-color="#F8E9BF"/><stop offset=".6" stop-color="#E7C98A"/><stop offset="1" stop-color="#BE8B45"/></radialGradient>
<radialGradient id="pz"><stop offset="0" stop-color="#FFFAEA"/><stop offset=".86" stop-color="#FBEFCB"/><stop offset="1" stop-color="#F3DDA6"/></radialGradient></defs>
<g class="dish"><circle cx="500" cy="500" r="490" fill="#fff" fill-opacity=".38" stroke="#fff" stroke-width="5"/><circle cx="500" cy="500" r="452" fill="url(#pa)" stroke="#8A5A22" stroke-opacity=".35" stroke-width="2"/>
<g fill="#A97B3A" fill-opacity=".22">${colonies}</g>
${discs.map(([x, y, r], i) => `${r ? `<circle class="zone" style="--i:${i}" cx="${x}" cy="${y}" r="${r}" fill="url(#pz)" stroke="#B98A44" stroke-opacity=".5" stroke-width="2"/>` : ""}<circle cx="${x}" cy="${y}" r="31" fill="#fff" stroke="#8A6A3A" stroke-opacity=".55" stroke-width="2"/>`).join("")}</g>
<path d="M152 322A396 396 0 0 1 318 150" stroke="#fff" stroke-width="22" stroke-opacity=".6"/></svg>`;
}
