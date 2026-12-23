// Living mascot. Bends Uzair's own drawings on a fine mesh (head, arms, hair, breath), and blinks, looks, smiles and
// lights them in the shader. The art itself is never redrawn. One engine for the website guide and the 24-pose film.
(function (G) {
  'use strict';
  var PI = Math.PI, NX = 26, NY = 46;
  var cl = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var ss = function (a, b, v) { v = cl((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  var bump = function (t, a, b) { return t <= a || t >= b ? 0 : Math.sin(PI * (t - a) / (b - a)); };
  var hold = function (t, a, b, e) { e = e || 0.16; return ss(a, a + e, t) * (1 - ss(b - e, b, t)); };
  var osc = function (t, hz, p) { return Math.sin(2 * PI * hz * t + (p || 0)); };
  // springy settle: 0 -> 1 with one soft overshoot
  var pop = function (t, a, d) { t = (t - a) / d; return t <= 0 ? 0 : t >= 1.6 ? 1 : 1 - Math.exp(-5.2 * t) * Math.cos(7.2 * t); };

  function seg(px, py, a, b) {
    var dx = b[0] - a[0], dy = b[1] - a[1], k = cl(((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - a[0] - k * dx, py - a[1] - k * dy);
  }
  function weights(rig, asp) {
    var n = (NX + 1) * (NY + 1), W = { x: new Float32Array(n), y: new Float32Array(n), head: new Float32Array(n), hair: new Float32Array(n), arm: [] };
    rig.a.forEach(function () { W.arm.push(new Float32Array(n)); });
    for (var j = 0, i = 0; j <= NY; j++) for (var k = 0; k <= NX; k++, i++) {
      var x = k / NX * asp, y = j / NY; W.x[i] = x; W.y[i] = y;
      var c = rig.c, ex = (x - c[0]) / c[2], ey = (y - c[1]) / c[3], d = Math.sqrt(ex * ex + ey * ey);
      var h = (1 - ss(1.06, 1.42, d)) * (1 - ss(rig.n[1] - 0.035, rig.n[1] + 0.03, y)), used = 0;
      rig.a.forEach(function (a, q) {
        var m = 9; for (var s = 0; s < a.p.length - 1; s++) m = Math.min(m, seg(x, y, a.p[s], a.p[s + 1]));
        var w = 1 - ss(a.r * 0.85, a.r * 1.5, m);
        if (!a.free) w *= ss(a.r * 0.15, a.r * 1.25, Math.hypot(x - a.v[0], y - a.v[1]));
        W.arm[q][i] = w; used = Math.max(used, w);
      });
      W.head[i] = h * (1 - used); W.hair[i] = h * (1 - used) * Math.pow(cl((rig.n[1] - y) / rig.n[1], 0, 1), 2);
    }
    return W;
  }
  function blank() { return { x: 0, y: 0, rot: 0, sq: 0, turn: 1, bend: 0, br: 0, hr: 0, hx: 0, hy: 0, hair: 0, bl: 0, brr: 0, lx: 0, ly: 0, sm: 0, a: [{}, {}, {}], l: [] }; }

  // ---- how each pose lives. t: seconds since it landed, T: free-running time for breath
  var ACT = {
    think: function (t, p) { p.lx = 0.5 * hold(t, 0.12, 0.5) - 0.65 * hold(t, 0.52, 0.98); p.hr = 0.02 * osc(t, 0.8) + 0.035 * bump(t, 0.55, 0.95); p.hy = 0.012 * bump(t, 0.6, 0.9); blink(p, t, 0.5); p.sm = 0.5 * ss(0.6, 0.9, t); },
    idea: function (t, p) { var u = pop(t, 0.02, 0.34); p.a[0] = { r: 0.62 * (1 - u) + 0.05 * osc(t, 3) * (1 - u), y: -0.012 * bump(t, 0.3, 0.55) }; p.hr = -0.05 * (1 - u) + 0.03 * bump(t, 0.35, 0.9); p.y = 0.03 * bump(t, 0.14, 0.42); p.sq = 0.03 * bump(t, 0.14, 0.4) - 0.03 * bump(t, 0.4, 0.55); p.sm = 0.6; blink(p, t, 0.68); },
    laptop: function (t, p) { p.a[0] = { y: 0.011 * osc(t, 6.5), x: 0.012 * osc(t, 3.1), r: 0.05 * osc(t, 4.3) }; p.hr = 0.03 * osc(t, 0.9); p.hy = 0.006 * osc(t, 1.7); p.lx = 0.35 * osc(t, 1.3); p.l = [[0.3, 0.75, 1, 0.16 + 0.1 * Math.abs(osc(t, 2.6))], [0.5, 0.9, 1, 0.35 + 0.3 * osc(t, 1.2)]]; blink(p, t, 0.6); p.sm = 0.4; },
    ai: function (t, p) { var b = 0.5 + 0.5 * osc(t, 1.5); p.a[0] = { y: -0.014 - 0.018 * osc(t, 0.9), s: 1 + 0.035 * b, r: 0.03 * osc(t, 0.7) }; p.a[1] = { r: 0.05 * osc(t, 0.9, 0.5) }; p.l = [[0.25, 0.75, 1, 0.12 + 0.3 * b]]; p.hr = -0.035 * hold(t, 0.1, 0.95, 0.3); p.lx = -0.35 * hold(t, 0.1, 0.8); blink(p, t, 0.86); p.sm = 0.5; },
    cool: function (t, p) { p.a[0] = { y: -0.014 * bump(t, 0.1, 0.42), r: 0.03 * bump(t, 0.1, 0.42) }; p.hr = -0.045 * ss(0.05, 0.4, t) + 0.02 * osc(t, 0.7); p.hy = 0.01 * bump(t, 0.45, 0.75); p.sm = ss(0.35, 0.6, t); var g = cl((t - 0.38) / 0.34, 0, 1); p.l = [[1, 1, 1, 0.95 * Math.sin(PI * g), -0.11 + 0.36 * g, 0.02 - 0.06 * g]]; },
    walk: function (t, p) { var s = osc(t, 2), c = Math.abs(osc(t, 1, 0.3)); p.y = 0.022 * c; p.rot = 0.028 * s; p.bend = 0.03 * s; p.hr = -0.03 * s; p.a[0] = { y: -0.03 * Math.max(0, s), s: 1 + 0.1 * s, r: 0.03 * s }; p.a[1] = { r: 0.13 * s }; p.hair = 0.03 * osc(t, 4); blink(p, t, 0.55); p.sm = 0.5; },
    back: function (t, p) { p.rot = 0.02 * osc(t, 1.6); p.hr = 0.06 * osc(t, 0.9, 0.4); p.a[0] = { r: 0.06 * osc(t, 1.6) }; p.a[1] = { r: 0.06 * osc(t, 1.6) }; p.bend = 0.02 * osc(t, 1.1); },
    side: function (t, p) { p.a[0] = { r: 0.13 * osc(t, 1.4) }; p.hr = 0.04 * osc(t, 1); p.bend = -0.02 * bump(t, 0, 0.8); blink(p, t, 0.45); p.sm = 0.4 * ss(0.4, 0.8, t); },
    'three-quarter': function (t, p) { p.hr = 0.045 * osc(t, 0.9, 0.3); p.a[0] = { r: 0.07 * osc(t, 1.3) }; p.lx = 0.45 * hold(t, 0.1, 0.5) - 0.3 * hold(t, 0.5, 0.9); blink(p, t, 0.5); p.sm = ss(0.45, 0.8, t); },
    front: function (t, p) { p.br = 0.5 * bump(t, 0.1, 0.9); p.a[0] = { r: 0.05 * osc(t, 0.8) }; p.a[1] = { r: -0.05 * osc(t, 0.8) }; blink(p, t, 0.34); blink(p, t, 0.62); p.hr = 0.03 * osc(t, 0.7); p.sm = ss(0.35, 0.7, t); },
    'edition-casual': function (t, p) { p.hr = 0.045 * bump(t, 0.1, 0.55) - 0.025 * bump(t, 0.55, 0.95); p.br = 0.4 * bump(t, 0.2, 0.9); p.bend = 0.022 * osc(t, 0.8); blink(p, t, 0.55); p.sm = 0.7; p.lx = 0.3 * hold(t, 0.2, 0.7); },
    'edition-innovator': function (t, p) { var b = 0.5 - 0.5 * Math.cos(2 * PI * 1.6 * t); p.l = [[0.1, 0.8, 1, 0.75 * b], [0.1, 0.8, 1, 0.75 * b], [0.1, 0.7, 1, 0.45 * b]]; p.hr = -0.04 * bump(t, 0.15, 0.7); p.bend = -0.02 * osc(t, 0.8); p.hy = 0.01 * bump(t, 0.5, 0.8); blink(p, t, 0.42); p.sm = 0.6; },
    master: function (t, p) { p.hy = 0.016 * bump(t, 0.22, 0.46) + 0.011 * bump(t, 0.5, 0.72); p.hr = 0.03 * bump(t, 0.15, 0.8); p.br = 0.5 * bump(t, 0.1, 0.9); blink(p, t, 0.36); p.sm = ss(0.3, 0.6, t); p.bend = 0.012 * osc(t, 0.7); },
    'edition-pharmacy': function (t, p) { p.l = [[0.35, 0.65, 1, 0.95 * bump(t, 0.2, 0.75)]]; p.hr = 0.05 * bump(t, 0.1, 0.8); p.y = 0.01 * bump(t, 0.2, 0.5); p.br = 0.4 * bump(t, 0.1, 0.9); p.sm = 0.8; p.bend = -0.015 * osc(t, 0.8); },
    pill: function (t, p) { p.a[0] = { r: 0.2 * (1 - pop(t, 0, 0.4)) + 0.07 * osc(t, 1.7), y: -0.02 * bump(t, 0.2, 0.7) }; var g = cl((t - 0.3) / 0.4, 0, 1); p.l = [[1, 1, 1, 0.75 * Math.sin(PI * g), 0.02 * g, -0.1 + 0.2 * g]]; p.lx = -0.5 * hold(t, 0.12, 0.72); p.hr = -0.03 * hold(t, 0.1, 0.8); blink(p, t, 0.76); p.sm = 0.7 * ss(0.3, 0.6, t); },
    tablet: function (t, p) { p.a[0] = { x: 0.02 * (bump(t, 0.22, 0.4) + bump(t, 0.52, 0.7)), r: -0.12 * (bump(t, 0.22, 0.4) + bump(t, 0.52, 0.7)) }; p.l = [[0.35, 0.7, 1, 0.16 + 0.35 * (bump(t, 0.3, 0.55) + bump(t, 0.6, 0.85))]]; p.lx = 0.35 * hold(t, 0.05, 0.6); p.ly = 0.3 * hold(t, 0.05, 0.6); p.hr = 0.03 * osc(t, 0.8); blink(p, t, 0.7); p.sm = 0.6 * ss(0.6, 0.85, t); },
    'point-right': function (t, p) { var u = pop(t, 0, 0.36); p.a[0] = { r: 0.5 * (1 - u) - 0.03 * osc(t, 2.2), x: -0.05 * (1 - u) + 0.015 * bump(t, 0.4, 0.66) }; p.bend = 0.035 * u - 0.01 * osc(t, 1); p.lx = 0.55 * hold(t, 0.1, 0.92); p.hr = 0.03 * u; blink(p, t, 0.55); p.sm = 0.6; },
    present: function (t, p) { var u = pop(t, 0, 0.4), w = 0.035 * osc(t, 1.3); p.a[0] = { r: 0.55 * (1 - u) + w }; p.a[1] = { r: -0.55 * (1 - u) - w }; p.br = 0.4 * bump(t, 0.2, 0.9); p.hr = 0.035 * osc(t, 0.8); p.y = 0.012 * bump(t, 0.1, 0.4); blink(p, t, 0.6); p.sm = 0.9 * ss(0.1, 0.4, t); },
    'edition-speaker': function (t, p) { p.hr = 0.04 * osc(t, 0.9); p.hy = 0.012 * bump(t, 0.3, 0.55); p.br = 0.5 * bump(t, 0.1, 0.9); blink(p, t, 0.5); p.sm = ss(0.3, 0.6, t); p.bend = 0.015 * osc(t, 0.7); p.lx = -0.3 * hold(t, 0.1, 0.5) + 0.3 * hold(t, 0.5, 0.95); },
    clap: function (t, p) { var o = Math.max(0, Math.cos(2 * PI * 2.6 * (t - 0.1))); o = Math.pow(1 - o, 1.4); p.a[0] = { x: -0.034 * o, r: -0.1 * o }; p.a[1] = { x: 0.034 * o, r: 0.1 * o }; p.y = 0.012 * (1 - o); p.hr = 0.03 * osc(t, 1.3); p.sm = 0.9; p.hair = 0.012 * osc(t, 2.6); blink(p, t, 0.62); },
    'thumbs-up': function (t, p) { var u = pop(t, 0, 0.36); p.a[0] = { r: -0.2 * (1 - u) + 0.045 * osc(t, 2.4), y: 0.05 * (1 - u) - 0.018 * bump(t, 0.4, 0.65), s: 1 + 0.07 * bump(t, 0.36, 0.62) }; p.hr = -0.04 * u + 0.025 * osc(t, 1); p.y = 0.014 * bump(t, 0.3, 0.55); p.sm = 0.8; },
    celebrate: function (t, p) { var j = Math.abs(Math.sin(PI * cl(t, 0, 9) * 1.35)); p.y = 0.05 + 0.12 * j; p.sq = 0.05 * (j - 0.4); p.a[0] = { r: 0.16 * osc(t, 2.2) }; p.a[1] = { r: -0.16 * osc(t, 2.2, 0.3) }; p.a[2] = { r: 0.12 * osc(t, 1.35) }; p.hr = 0.05 * osc(t, 1.35); p.hair = -0.035 * osc(t, 2.7); p.sm = 1; },
    wave: function (t, p) { p.a[0] = { r: 0.27 * osc(t, 2.1) * ss(0, 0.12, t) }; p.hr = -0.045 * osc(t, 1.05); p.bend = -0.012 * osc(t, 1.05); p.sm = 0.9; p.y = 0.008 * bump(t, 0.05, 0.4); blink(p, t, 0.66); },
    wink: function (t, p) { p.a[0] = { y: -0.014 * bump(t, 0.1, 0.4), r: 0.05 * osc(t, 1.6) }; p.hr = 0.045 * hold(t, 0.05, 0.85, 0.25); p.hy = 0.01 * bump(t, 0.2, 0.5); p.sm = ss(0.05, 0.4, t); }
  };
  function blink(p, t, at) { var b = ss(at - 0.07, at, t) * (1 - ss(at + 0.03, at + 0.13, t)); p.bl = Math.max(p.bl, b); p.brr = Math.max(p.brr, b); }
  function live(name, t, T) {
    var p = blank(); if (ACT[name]) ACT[name](t, p);
    p.br += 0.45 * osc(T, 10 / 24); p.hair += 0.006 * osc(T, 22 / 24); p.hr += 0.006 * osc(T, 9 / 24, 1); return p;
  }

  var VS = 'attribute vec2 p,q;uniform vec4 v;varying vec2 u;void main(){u=q;gl_Position=vec4(p.x*v.x+v.z,p.y*v.y+v.w,0.,1.);}';
  var FS = 'precision highp float;varying vec2 u;uniform sampler2D s;uniform float asp,al,sm;uniform vec4 e0,e1,l0,l1,l2,c0,c1,c2;uniform vec2 bk,lk,mo;' +
    'vec2 look(vec2 p,vec4 e){if(e.z<=0.)return vec2(0.);vec2 d=(p-e.xy)/e.zw;return -lk*e.z*.34*(1.-smoothstep(.35,1.02,length(d)));}' +
    'vec4 lid(vec4 c,vec2 p,vec4 e,float b){if(e.z<=0.||b<=.01)return c;vec2 d=(p-e.xy)/e.zw;float r=length(d*vec2(.93,.95));if(r>1.12)return c;' +
    'vec4 sk=texture2D(s,vec2(e.x/asp,(e.y+e.w*1.5)));float y=d.y-.12*(1.-d.x*d.x)*1.6;float line=mix(-1.25,.42,b);float cov=(1.-smoothstep(line-.06,line+.06,y))*(1.-smoothstep(.9,1.1,r));' +
    'vec3 k=mix(sk.rgb*.9,sk.rgb,smoothstep(-1.,.4,d.y));c.rgb=mix(c.rgb,k*c.a,cov);if(b>.55){float w=1.-smoothstep(.08,.2,abs(y-.42));float t=1.-smoothstep(.86,1.,abs(d.x));c.rgb=mix(c.rgb,vec3(.09,.05,.05)*c.a,w*t*smoothstep(.55,.9,b));float un=smoothstep(.5,.62,y)*(1.-smoothstep(.92,1.1,r));c.rgb=mix(c.rgb,sk.rgb*c.a,un*smoothstep(.6,.95,b));}return c;}' +
    'vec3 glow(vec2 p,vec4 l,vec4 c){if(l.z<=0.)return vec3(0.);float d=length(p-l.xy)/l.z;return c.rgb*c.a*pow(max(0.,1.-d),1.6);}' +
    'void main(){vec2 p=vec2(u.x*asp,u.y),o=look(p,e0)+look(p,e1);vec2 md=p-mo;float mw=exp(-dot(md,md)/.0022);o.y+=sm*.011*mw*(min(1.,abs(md.x)*26.)-.35);p+=o;' +
    'vec4 c=texture2D(s,vec2(p.x/asp,p.y));c=lid(c,p,e0,bk.x);c=lid(c,p,e1,bk.y);c.rgb+=(glow(p,l0,c0)+glow(p,l1,c1)+glow(p,l2,c2))*c.a;gl_FragColor=c*al;}';

  function Stage(canvas, opt) {
    opt = opt || {};
    var gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: !!opt.keep });
    if (!gl) return null;
    var sh = function (k, s) { var o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(o)); return o; };
    var P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); gl.useProgram(P);
    var U = {}; 'v s asp al sm e0 e1 l0 l1 l2 c0 c1 c2 bk lk mo'.split(' ').forEach(function (k) { U[k] = gl.getUniformLocation(P, k); });
    var n = (NX + 1) * (NY + 1), pos = new Float32Array(n * 2), uv = new Float32Array(n * 2), ix = [], i = 0, j, k;
    for (j = 0; j <= NY; j++) for (k = 0; k <= NX; k++, i++) { uv[i * 2] = k / NX; uv[i * 2 + 1] = j / NY; if (j < NY && k < NX) ix.push(i, i + 1, i + NX + 1, i + 1, i + NX + 2, i + NX + 1); }
    var bp = gl.createBuffer(), bu = gl.createBuffer(), bi = gl.createBuffer(), ap = gl.getAttribLocation(P, 'p'), aq = gl.getAttribLocation(P, 'q');
    gl.bindBuffer(gl.ARRAY_BUFFER, bu); gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW); gl.enableVertexAttribArray(aq); gl.vertexAttribPointer(aq, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bi); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    var poses = {};
    return {
      gl: gl, poses: poses,
      add: function (name, img, rig) {
        var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        var asp = (img.naturalWidth || img.width) / (img.naturalHeight || img.height); poses[name] = { t: t, asp: asp, rig: rig, w: weights(rig, asp) };
      },
      clear: function () { gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); },
      // at: {x, y, h} in canvas pixels, the point under the feet (or the bottom of a bust) and the pose height
      draw: function (name, q, at, alpha) {
        var o = poses[name]; if (!o) return; var r = o.rig, w = o.w, asp = o.asp, ax = r.f ? r.f[0] : asp / 2, sy = 1 + q.sq, sx = (1 - q.sq * 0.8) * q.turn, cr = Math.cos(q.rot), sr = Math.sin(q.rot);
        var ch = Math.cos(q.hr), shh = Math.sin(q.hr), arms = r.a.map(function (a, z) { var m = q.a[z] || {}; return { c: Math.cos(m.r || 0), s: Math.sin(m.r || 0), k: m.s || 1, x: m.x || 0, y: m.y || 0, v: a.v, w: w.arm[z] }; });
        for (var i = 0; i < n; i++) {
          var x = w.x[i], y = w.y[i], X = x, Y = y, h = w.head[i], z, a, dx, dy, u;
          var ch1 = q.br * 0.012 * Math.exp(-Math.pow((y - r.n[1] - 0.13) / 0.12, 2)); X += (x - ax) * ch1;
          var lift = q.br * -0.0035 * (1 - ss(r.n[1], r.n[1] + 0.32, y)); Y += lift;
          for (z = 0; z < arms.length; z++) { a = arms[z]; u = a.w[i]; if (u > 0) { dx = x - a.v[0]; dy = y - a.v[1]; X += u * (a.v[0] + (dx * a.c - dy * a.s) * a.k + a.x - x); Y += u * (a.v[1] + (dx * a.s + dy * a.c) * a.k + a.y - y); } }
          if (h > 0) { dx = x - r.n[0]; dy = y - r.n[1]; X += h * (r.n[0] + dx * ch - dy * shh + q.hx - x); Y += h * (r.n[1] + dx * shh + dy * ch + q.hy - y); X += w.hair[i] * q.hair; }
          var up = 1 - Y; X += q.bend * up * up;
          var fx = (X - ax) * sx, fy = up * sy, rx = fx * cr + fy * sr, ry = fy * cr - fx * sr;
          pos[i * 2] = at.x + (rx + q.x) * at.h; pos[i * 2 + 1] = at.y - (ry + q.y) * at.h;
        }
        gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW); gl.bindTexture(gl.TEXTURE_2D, o.t);
        gl.uniform4f(U.v, 2 / canvas.width, -2 / canvas.height, -1, 1); gl.uniform1f(U.asp, asp); gl.uniform1f(U.al, alpha == null ? 1 : alpha); gl.uniform1f(U.sm, r.m ? q.sm : 0); gl.uniform2f(U.mo, r.m ? r.m[0] : 9, r.m ? r.m[1] : 9);
        gl.uniform2f(U.bk, q.bl, q.brr); gl.uniform2f(U.lk, q.lx, q.ly);
        [0, 1].forEach(function (z) { var e = r.e[z] || [0, 0, 0, 0]; gl.uniform4f(U['e' + z], e[0], e[1], e[2], e[3]); });
        [0, 1, 2].forEach(function (z) { var l = r.l[z], m = q.l[z]; if (l && m) { gl.uniform4f(U['l' + z], l[0] + (m[4] || 0), l[1] + (m[5] || 0), l[2], 0); gl.uniform4f(U['c' + z], m[0], m[1], m[2], m[3]); } else gl.uniform4f(U['l' + z], 0, 0, 0, 0); });
        gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0);
      }
    };
  }
  G.Mascot = { Stage: Stage, live: live, ss: ss, bump: bump, pop: pop, blank: blank };
})(typeof window !== 'undefined' ? window : globalThis);
