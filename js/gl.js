/* SALAH ALLAM® | VISUALS — the hero, in WebGL2 (no libraries, works offline & from file://)
   INTRO: three timeline tracks draw in, the clips slide onto them, the playhead sweeps across, then the clips
   edit themselves into the S logo and the playhead slams into the cut.
   AFTER: chrome logo with studio reflections · cursor light · drag to spin · click to CUT it apart ·
   scrolling flies the camera through the cut (the page pins for a beat while it happens). */
(() => {
  const SA = window.SA || {};
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ready = () => window.dispatchEvent(new Event("sa:intro-ready"));
  const fail = why => { console.warn("3D off:", why); document.documentElement.classList.add("no-webgl"); setTimeout(ready, 900); };

  /* ---------------- tiny mat4 (column-major) ---------------- */
  const M = {
    I() { const m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; },
    mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
    T(x, y, z) { const m = M.I(); m[12] = x; m[13] = y; m[14] = z; return m; },
    RX(a) { const m = M.I(), c = Math.cos(a), s = Math.sin(a); m[5] = c; m[6] = s; m[9] = -s; m[10] = c; return m; },
    RY(a) { const m = M.I(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[2] = -s; m[8] = s; m[10] = c; return m; },
    RZ(a) { const m = M.I(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[1] = s; m[4] = -s; m[5] = c; return m; },
    S(x, y = x, z = x) { const m = M.I(); m[0] = x; m[5] = y; m[10] = z; return m; },
    P(fovy, asp, n, f) { const t = 1 / Math.tan(fovy / 2), m = new Float32Array(16); m[0] = t / asp; m[5] = t; m[10] = (f + n) / (n - f); m[11] = -1; m[14] = 2 * f * n / (n - f); return m; },
    chain(...ms) { return ms.reduce((a, b) => M.mul(a, b)); },
    pt(m, v) { return [m[0] * v[0] + m[4] * v[1] + m[8] * v[2] + m[12], m[1] * v[0] + m[5] * v[1] + m[9] * v[2] + m[13], m[2] * v[0] + m[6] * v[1] + m[10] * v[2] + m[14]]; },
    dir(m, v) { return [m[0] * v[0] + m[4] * v[1] + m[8] * v[2], m[1] * v[0] + m[5] * v[1] + m[9] * v[2], m[2] * v[0] + m[6] * v[1] + m[10] * v[2]]; },
    inv(a) {
      const o = new Float32Array(16);
      const [a00, a01, a02, a03, a10, a11, a12, a13, a20, a21, a22, a23, a30, a31, a32, a33] = a;
      const b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11,
        b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12, b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30,
        b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32;
      let det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
      if (!det) return M.I(); det = 1 / det;
      o[0] = (a11 * b11 - a12 * b10 + a13 * b09) * det; o[1] = (a02 * b10 - a01 * b11 - a03 * b09) * det;
      o[2] = (a31 * b05 - a32 * b04 + a33 * b03) * det; o[3] = (a22 * b04 - a21 * b05 - a23 * b03) * det;
      o[4] = (a12 * b08 - a10 * b11 - a13 * b07) * det; o[5] = (a00 * b11 - a02 * b08 + a03 * b07) * det;
      o[6] = (a32 * b02 - a30 * b05 - a33 * b01) * det; o[7] = (a20 * b05 - a22 * b02 + a23 * b01) * det;
      o[8] = (a10 * b10 - a11 * b08 + a13 * b06) * det; o[9] = (a01 * b08 - a00 * b10 - a03 * b06) * det;
      o[10] = (a30 * b04 - a31 * b02 + a33 * b00) * det; o[11] = (a21 * b02 - a20 * b04 - a23 * b00) * det;
      o[12] = (a11 * b07 - a10 * b09 - a12 * b06) * det; o[13] = (a00 * b09 - a01 * b07 + a02 * b06) * det;
      o[14] = (a31 * b01 - a30 * b03 - a32 * b00) * det; o[15] = (a20 * b03 - a21 * b01 + a22 * b00) * det;
      return o;
    }
  };
  const norm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const clamp01 = v => Math.min(1, Math.max(0, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const expo = t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
  const inOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeIn = t => t * t * t;
  const sstep = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };

  /* ---------------- GL helpers ---------------- */
  function program(gl, vs, fs) {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const cache = {};
    return { p, u: n => (n in cache ? cache[n] : (cache[n] = gl.getUniformLocation(p, n))) };
  }
  function mesh(gl, prg, attrs, index) {
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    for (const name in attrs) {
      const [data, size] = attrs[name]; const loc = gl.getAttribLocation(prg.p, name); if (loc < 0) continue;
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    }
    let count = 0;
    if (index) { const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW); count = index.length; }
    gl.bindVertexArray(null);
    return { vao, count };
  }
  function roundedBox(w, h, d, r, K = 6) {
    const half = [w / 2, h / 2, d / 2]; r = Math.min(r, ...half) * 0.999;
    const coords = hh => { const a = []; for (let k = 0; k <= K; k++) a.push(-(hh - r) - r * Math.cos(k / K * Math.PI / 2)); for (let k = 0; k <= K; k++) a.push((hh - r) + r * Math.sin(k / K * Math.PI / 2)); return a; };
    const faces = [[2, 1, 0, 1, 1, 1], [2, -1, 0, -1, 1, 1], [0, 1, 2, -1, 1, 1], [0, -1, 2, 1, 1, 1], [1, 1, 0, 1, 2, -1], [1, -1, 0, 1, 2, 1]];
    const pos = [], nrm = [], idx = [];
    for (const [nA, nS, uA, uS, vA, vS] of faces) {
      const cu = coords(half[uA]), cv = coords(half[vA]), n = cu.length, base = pos.length / 3;
      for (let j = 0; j < cv.length; j++) for (let i = 0; i < n; i++) {
        const p = [0, 0, 0]; p[nA] = nS * half[nA]; p[uA] = uS * cu[i]; p[vA] = vS * cv[j];
        const q = p.map((x, ax) => Math.min(half[ax] - r, Math.max(-(half[ax] - r), x)));
        const nn = norm([p[0] - q[0], p[1] - q[1], p[2] - q[2]]);
        pos.push(q[0] + nn[0] * r, q[1] + nn[1] * r, q[2] + nn[2] * r); nrm.push(...nn);
      }
      for (let j = 0; j < cv.length - 1; j++) for (let i = 0; i < n - 1; i++) {
        const a = base + j * n + i, b = a + 1, c = a + n, e = c + 1; idx.push(a, b, e, a, e, c);
      }
    }
    return { pos: new Float32Array(pos), nrm: new Float32Array(nrm), idx: new Uint16Array(idx) };
  }
  function prism(pts, d) {
    let area = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    if (area < 0) pts = pts.slice().reverse();
    const pos = [], nrm = [], idx = []; const z = d / 2;
    const add = (p, n) => { pos.push(...p); nrm.push(...n); return pos.length / 3 - 1; };
    const f = pts.map(p => add([p[0], p[1], z], [0, 0, 1])); for (let i = 1; i < f.length - 1; i++) idx.push(f[0], f[i], f[i + 1]);
    const b = pts.map(p => add([p[0], p[1], -z], [0, 0, -1])); for (let i = 1; i < b.length - 1; i++) idx.push(b[0], b[i + 1], b[i]);
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length]; const n = norm([q[1] - p[1], -(q[0] - p[0]), 0]);
      const a = add([p[0], p[1], z], n), bb = add([q[0], q[1], z], n), c = add([q[0], q[1], -z], n), e = add([p[0], p[1], -z], n);
      idx.push(a, e, c, a, c, bb);
    });
    return { pos: new Float32Array(pos), nrm: new Float32Array(nrm), idx: new Uint16Array(idx) };
  }

  /* ---------------- shaders ---------------- */
  const CHROME_VS = `#version 300 es
  in vec3 aPos; in vec3 aNrm;
  uniform mat4 uModel, uView, uProj;
  out vec3 vW; out vec3 vN;
  void main(){ vec4 w = uModel*vec4(aPos,1.); vW = w.xyz; vN = mat3(uModel)*aNrm; gl_Position = uProj*uView*w; }`;
  const CHROME_FS = `#version 300 es
  precision highp float;
  in vec3 vW; in vec3 vN; out vec4 o;
  uniform vec3 uCam, uBase, uEmis, uLP[3], uLC[3];
  uniform float uRough, uHover;
  uniform mat3 uEnvM;      // the studio's turn and tilt, built once a frame on the CPU (not 20 sines and cosines per pixel)
  vec3 env(vec3 d){
    d = uEnvM * d;
    vec3 col = mix(vec3(0.012), vec3(0.07,0.068,0.066), smoothstep(-0.5,0.7,d.y));
    col += vec3(1.1)*exp(-pow((d.y-0.03)*24.,2.));
    col += vec3(3.2)*smoothstep(0.58,0.7,d.y)*smoothstep(0.95,0.45,abs(d.x));
    col += vec3(2.6)*smoothstep(0.09,0.0,abs(d.x-0.8))*smoothstep(0.8,0.25,abs(d.y));
    col += vec3(3.0,0.28,0.16)*smoothstep(0.11,0.0,abs(d.x+0.75))*smoothstep(0.85,0.2,abs(d.y));
    col += vec3(0.7)*smoothstep(0.4,0.95,-d.z)*smoothstep(0.55,0.0,abs(d.y-0.25));
    col += vec3(0.25,0.03,0.02)*smoothstep(0.0,-0.6,d.y);
    return col;
  }
  vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.,1.); }
  void main(){
    vec3 N = normalize(vN), V = normalize(uCam - vW), R = reflect(-V, N);
    float nv = max(dot(N,V), 0.), q = 1.-nv, q2 = q*q;
    vec3 F = uBase + (1.-uBase)*(q2*q2*q);
    vec3 e = env(R);
    vec3 eb = (env(normalize(R+vec3(uRough,0,0)))+env(normalize(R-vec3(uRough,0,0)))+env(normalize(R+vec3(0,uRough,0)))+env(normalize(R-vec3(0,uRough,0))))*0.25;
    vec3 col = mix(e, eb, 0.55)*F;
    for(int i=0;i<3;i++){
      vec3 L = uLP[i]-vW; float dist = length(L); L /= dist;
      vec3 H = normalize(L+V);
      float att = 1./(1.+0.25*dist*dist);
      col += uLC[i]*(pow(max(dot(N,H),0.),110.)*7.*F + max(dot(N,L),0.)*0.06*uBase)*att;
    }
    if (uHover > 0.) col += vec3(1.,0.13,0.06)*pow(q, 2.5)*uHover*2.2;
    col += uEmis;
    o = vec4(pow(aces(col), vec3(1./2.2)), 1.);
  }`;
  const QUAD_VS = `#version 300 es
  in vec2 aQ; uniform mat4 uView, uProj; uniform vec3 uC; uniform vec2 uS; out vec2 vQ;
  void main(){ vQ = aQ; vec4 v = uView*vec4(uC,1.); v.xy += aQ*uS; gl_Position = uProj*v; }`;
  const GLOW_FS = `#version 300 es
  precision highp float; in vec2 vQ; out vec4 o; uniform vec3 uCol; uniform float uI;
  void main(){ float d = dot(vQ,vQ); float a = exp(-d*3.2)*(1.-smoothstep(0.8,1.,d)); o = vec4(uCol*a*uI, 1.); }`;
  const BG_VS = `#version 300 es
  in vec2 aQ; out vec2 vUv; void main(){ vUv = aQ*0.5+0.5; gl_Position = vec4(aQ,0.,1.); }`;
  const BG_FS = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 o; uniform vec2 uM; uniform float uAsp, uT, uPulse, uFly;
  void main(){
    vec2 p = (vUv-0.5)*vec2(uAsp,1.); vec2 m = (uM-0.5)*vec2(uAsp,1.);
    vec3 col = vec3(0.027);
    if (uFly < 1.) col += vec3(0.42,0.04,0.025)*exp(-dot(p-m,p-m)*2.6)*0.38*(1.-uFly);     // (a term that is 0 is skipped)
    float px = p.x*6.;
    col += vec3(0.55,0.06,0.03)*exp(-px*px)*smoothstep(0.75,-0.2,p.y)*0.10*(1.+uPulse*3.);
    if (uFly > 0.) col += vec3(0.5,0.05,0.03)*exp(-dot(p,p)*(4.-uFly*3.))*uFly*0.26;
    col *= 1. - dot(p,p)*0.35;
    o = vec4(col,1.);
  }`;
  const DUST_VS = `#version 300 es
  in vec3 aP; in float aS;
  uniform mat4 uView, uProj; uniform float uT, uPx, uAsp, uFly, uGate; uniform vec2 uM;
  out float vA; out float vR;
  void main(){
    vec3 p = aP;
    p.x += sin(uT*0.22 + aS*30.)*0.25; p.y += cos(uT*0.17 + aS*21.)*0.22 + mod(uT*0.04*(0.4+aS), 1.)*0.6;
    vec4 c = uProj*uView*vec4(p,1.); vec2 ndc = c.xy/c.w;
    vec2 dv = (ndc - uM)*vec2(uAsp,1.); float d = length(dv); float f = smoothstep(0.38, 0., d)*(1.-uFly);
    p.xy += normalize(dv+1e-4)*f*1.1;
    vec4 v = uView*vec4(p,1.); gl_Position = uProj*v;
    float z = max(-v.z, 0.05);
    gl_PointSize = min(uPx*(0.5+aS)*(1.+f*1.6+uFly*2.5)/z, 46.);
    vA = ((0.18 + 0.45*aS) + f*0.9)*smoothstep(0.05, 0.9, z)*(1. - uGate); vR = step(0.82, aS);
  }`;
  const DUST_FS = `#version 300 es
  precision highp float; in float vA; in float vR; out vec4 o;
  void main(){ vec2 q = gl_PointCoord*2.-1.; float d = dot(q,q); if(d>1.) discard;
    vec3 c = mix(vec3(0.85,0.82,0.78), vec3(1.,0.18,0.1), vR); o = vec4(c*vA*(1.-d), 1.); }`;

  /* the portal: up close the playhead splits open into a rift of light. Its two edges burn white-hot, a few faint
     strands hang beside them, and inside it the canvas turns transparent onto the showreel waiting behind.
     Drawn in screen space (x = where the line is on screen); light is added, the hole lowers the alpha.
     Two light passes instead of one heavy one: the hole (a single smoothstep), then the strands — each side's six,
     drawn only in the band of screen around them, with everything that doesn't change per pixel (where each strand
     sits, how wide, how bright, its colour and shimmer) worked out once a frame on the CPU. The old single pass ran
     all 12 strands' hashes, powers, exps and sines on every pixel of the screen. */
  const HOLE_FS = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 o;
  uniform float uCx, uGap, uHole;
  void main(){ float dx = vUv.x * 2. - 1. - uCx; o = vec4(0., 0., 0., uHole * (1. - smoothstep(uGap * 0.8, uGap + 0.002, abs(dx)))); }`;
  const STRAND_FS = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 o;
  uniform vec4 uS[6];     // per strand: x on screen, width, share of soft bloom, brightness
  uniform vec4 uC[6];     // per strand: colour, shimmer frequency
  uniform float uPh[6];   // per strand: shimmer phase (moves with time)
  void main(){
    float x = vUv.x * 2. - 1., y = vUv.y * 2. - 1.;
    vec3 col = vec3(0.);
    for (int i = 0; i < 6; i++) {
      float d = (x - uS[i].x) / uS[i].y;
      if (abs(d) > 24.) continue;                                             // beyond this it adds nothing visible
      float dd = d * d;
      float a = exp(-dd) + exp(-dd * 0.02) * uS[i].z;                         // core + soft bloom
      col += uC[i].rgb * a * uS[i].w * (0.7 + 0.3 * sin(y * uC[i].w + uPh[i]));
    }
    o = vec4(col, 0.);
  }`;
  /* the strands' fixed character (the same hash the shader used to run per pixel) */
  const h1 = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
  const STRANDS = Array.from({ length: 12 }, (_, i) => {
    const edge = i < 2, k = edge ? 0.6 : h1(i + 7) * 0.35;
    return { i, side: i % 2 ? 1 : -1, slot: i >> 1, f: edge ? 0 : Math.pow(h1(i + 3), 1.3), w: edge ? 0.006 : 0.0015 + h1(i + 9) * 0.004,
      bloom: edge ? 0.22 : 0.06, br: edge ? 1.1 : 0.18 + h1(i + 5) * 0.3, freq: 2 + h1(i) * 5, speed: 1.2 + h1(i + 1) * 1.6,
      col: [1, 0.17 + 0.69 * k, 0.1 + 0.68 * k] };
  });
  const SU = new Float32Array(24), SC = new Float32Array(24), SP = new Float32Array(6);

  /* ---------------- the scene ---------------- */
  function hero() {
    const canvas = document.getElementById("heroCanvas");
    if (/[?&]nogl/.test(location.search)) throw new Error("switched off for a test");   // temporary diagnostics
    /* touch screens skip multisampling: it multiplies the canvas's graphics memory and phones have little to spare */
    const touch = matchMedia("(pointer: coarse)").matches;
    const gl = canvas.getContext("webgl2", { antialias: !touch, alpha: true, premultipliedAlpha: true, powerPreference: touch ? "default" : "high-performance" });
    if (window.SA_LOG) SA_LOG("hero-webgl", { ok: !!gl, cw: canvas.clientWidth, ch: canvas.clientHeight });   // temporary diagnostics
    if (!gl) throw new Error("no webgl2");
    const chrome = program(gl, CHROME_VS, CHROME_FS), glowP = program(gl, QUAD_VS, GLOW_FS), bgP = program(gl, BG_VS, BG_FS), dustP = program(gl, DUST_VS, DUST_FS);

    const U = 0.03, DEPTH = 16;
    const rects = [[0, 0, 20, 60], [24, 0, 36, 20], [64, 0, 36, 20], [24, 40, 36, 20], [64, 40, 12, 20], [80, 40, 20, 60], [0, 80, 60, 20], [64, 80, 12, 20]];
    /* the rough cut: which track each clip sits on, where, and whether it lies flat (the two tall blocks) */
    const ROUGH = [[1.2, -3.3, 1], [1.2, -0.7, 0], [1.2, 1.9, 0], [0, -1.9, 0], [0, 1.6, 0], [-1.2, 3.1, 1], [-1.2, -2.5, 0], [-1.2, 0.7, 0]];
    const pieces = rects.map(([x, y, w, h], i) => {
      const g = roundedBox(w * U, h * U, DEPTH * U, 3.2 * U, 6);
      const home = [(x + w / 2 - 50) * U, (50 - (y + h / 2)) * U, 0];
      const [ty, rx, flat] = ROUGH[i];
      return {
        m: mesh(gl, chrome, { aPos: [g.pos, 3], aNrm: [g.nrm, 3] }, g.idx), half: [w * U / 2, h * U / 2, DEPTH * U / 2], home, ty, rx, flat,
        barHalf: (flat ? h : w) * U / 2,
        burst: norm([home[0] * 2 + (Math.random() - 0.5), home[1] * 2 + (Math.random() - 0.5), Math.random() * 1.5 + 0.3]), spin: (Math.random() - 0.5) * 3,
        hover: 0, slipT: -9, flash: 0, flashed: false, model: M.I()
      };
    });
    const railG = roundedBox(10, 0.045, 0.045, 0.02, 2);
    const rail = mesh(gl, chrome, { aPos: [railG.pos, 3], aNrm: [railG.nrm, 3] }, railG.idx);
    const lineG = roundedBox(2.2 * U, 118 * U, 2.2 * U, 0.9 * U, 3);
    const line = mesh(gl, chrome, { aPos: [lineG.pos, 3], aNrm: [lineG.nrm, 3] }, lineG.idx);
    const headG = prism([[-7, 70], [7, 70], [7, 63], [0, 56], [-7, 63]].map(([x, y]) => [x * U, y * U]), 4 * U);
    const head = mesh(gl, chrome, { aPos: [headG.pos, 3], aNrm: [headG.nrm, 3] }, headG.idx);
    const quad = new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]);
    const glowQ = mesh(gl, glowP, { aQ: [quad, 2] }); glowQ.count = 6;
    const bgQ = mesh(gl, bgP, { aQ: [quad, 2] }); bgQ.count = 6;
    const small = innerWidth < 700;
    const N = small ? 520 : 1100, dp = new Float32Array(N * 3), ds = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      let x = (Math.random() - 0.5) * 22, y = (Math.random() - 0.5) * 13; const z = -Math.random() * 28 + 10;
      if (z > 2.5 && Math.hypot(x, y) < 2.2) { const a = Math.random() * 6.283; x = Math.cos(a) * (2.2 + Math.random() * 6); y = Math.sin(a) * (1.6 + Math.random() * 4); }
      dp[i * 3] = x; dp[i * 3 + 1] = y; dp[i * 3 + 2] = z; ds[i] = Math.random();
    }
    const dust = mesh(gl, dustP, { aP: [dp, 3], aS: [ds, 1] }); dust.count = N;

    const holeP = program(gl, BG_VS, HOLE_FS), strandP = program(gl, BG_VS, STRAND_FS);
    const holeQ = mesh(gl, holeP, { aQ: [quad, 2] }), strandQ = mesh(gl, strandP, { aQ: [quad, 2] });
    const envM = new Float32Array(9);

    const CAMZ = 11;
    const DZ = [1.6, -1.0, 2.6, 3.6, 2.2, -0.6, 0.8, 4.4];                 // how far each clip floats toward you as you fly in
    let size = { w: 1, h: 1, dpr: 1 }, asp = 1, mobile = false;
    const resize = () => {
      /* phones render at 2× (as sharp as desktop) without multisampling, which costs more memory than the pixels do */
      const dpr = Math.min(devicePixelRatio || 1, small && !touch ? 1.5 : 2);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      size = { w, h, dpr }; asp = w / h; mobile = canvas.clientWidth < 700;
    };
    resize(); addEventListener("resize", resize);

    /* ---- input ---- */
    const mouse = { x: 0, y: 0, tx: 0, ty: 0, nx: 0.5, ny: 0.5, inside: false };
    let drag = null, spinY = 0, spinX = 0, velY = 0, velX = 0, cutT = -9, pulse = 0;
    addEventListener("pointermove", e => {
      mouse.tx = e.clientX / innerWidth * 2 - 1; mouse.ty = e.clientY / innerHeight * 2 - 1;
      const r = canvas.getBoundingClientRect();
      mouse.nx = (e.clientX - r.left) / r.width; mouse.ny = 1 - (e.clientY - r.top) / r.height;
      mouse.inside = mouse.ny >= 0 && mouse.ny <= 1;
      if (drag) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
        velY = dx * 0.008; velX = dy * 0.006; spinY += velY; spinX += velX;
      }
    }, { passive: true });
    canvas.addEventListener("pointerdown", e => { if (!entered) return; drag = { x: e.clientX, y: e.clientY, moved: 0 }; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener("pointerup", e => {
      if (drag && drag.moved < 6) {
        const r = canvas.getBoundingClientRect();
        if (pickAt((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height) >= 0) {
          cutT = performance.now() / 1000; pulse = 1;
          if (SA.cutFx) SA.cutFx(e.clientX, e.clientY);
          if (SA.sfx) SA.sfx.play("hit", 0.45);
        }
      }
      drag = null;
    });

    /* ---- timeline of the intro ---- */
    const T_BUILD = 2.95;
    const speed = SA.introQuick ? 2.6 : 1;
    /* the intro waits on the gate (so it can be heard), then runs on the wall clock: the same length on any device */
    let tIntro0 = null;
    let it = reduced ? T_BUILD : 0, skipAdd = 0, readySent = false, entered = false, enterT = -9, parked = false;
    const introTime = () => (tIntro0 === null ? 0 : (performance.now() / 1000 - tIntro0) * speed + skipAdd);
    /* "ready" is sent on time even if the canvas isn't being drawn (e.g. the page opened scrolled down) */
    const sendReady = () => { if (!readySent) { readySent = true; ready(); } };
    const begin = () => { if (tIntro0 !== null) return; tIntro0 = performance.now() / 1000; setTimeout(sendReady, reduced ? 0 : (T_BUILD / speed) * 1000 + 60); };
    if (SA.introStarted) begin();
    addEventListener("sa:intro-start", begin);
    addEventListener("sa:intro-skip", () => {
      if (tIntro0 === null) return;
      const cur = introTime(); if (cur < T_BUILD - 0.6) skipAdd += T_BUILD - 0.6 - cur;
      setTimeout(sendReady, (0.65 / speed) * 1000);
    });
    addEventListener("sa:enter", () => { entered = true; enterT = performance.now() / 1000; pulse = 1; const cur = introTime(); if (cur < T_BUILD) skipAdd += T_BUILD - cur; });
    /* the intro's sound cues (intro seconds): the tracks draw in, each clip lands, the playhead sweeps,
       the clips snap into the S, the playhead parks in the cut */
    const CUES = [];
    CUES.push([0, "introDrone"]);
    [0, 1, 2].forEach(k => CUES.push([0.05 + k * 0.07, "introRail", k]));
    ROUGH.forEach(([, rx], i) => CUES.push([0.14 + i * 0.075, "introLand", i, rx / 4]));   // the whoosh starts early, the thump lands with the clip
    CUES.push([1.0, "introSweep"]);
    rects.forEach(([x, , w], i) => CUES.push([2.3 + i * 0.045, "introSnap", i, (x + w / 2 - 50) / 60]));
    CUES.push([2.67, "introPark"]);
    CUES.sort((a, b) => a[0] - b[0]);
    let cueI = 0, cueLast = 0;

    const t0 = performance.now() / 1000;
    let nextSlip = 3, hoverIdx = -1, camZ = CAMZ, camX = 0, camY = 0, fov = 32 * Math.PI / 180, proj = M.I(), view = M.I();
    const ray = (nx, ny) => {
      const th = Math.tan(fov / 2);
      return { o: [camX, camY, camZ], d: norm([(nx * 2 - 1) * th * asp, (ny * 2 - 1) * th, -1]) };
    };
    function hit(r, model, half) {
      const inv = M.inv(model); const o = M.pt(inv, r.o), d = M.dir(inv, r.d);
      let tmin = -1e9, tmax = 1e9;
      for (let a = 0; a < 3; a++) {
        if (Math.abs(d[a]) < 1e-8) { if (o[a] < -half[a] || o[a] > half[a]) return -1; continue; }
        let t1 = (-half[a] - o[a]) / d[a], t2 = (half[a] - o[a]) / d[a]; if (t1 > t2) [t1, t2] = [t2, t1];
        tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2); if (tmin > tmax) return -1;
      }
      return tmin > 0 ? tmin : -1;
    }
    function pickAt(nx, ny) {
      const r = ray(nx, ny); let best = 1e9, idx = -1;
      pieces.forEach((p, i) => { const d = hit(r, p.model, p.half.map(v => v * 1.25)); if (d > 0 && d < best) { best = d; idx = i; } });
      return idx;
    }
    const curEl = document.getElementById("cursor"), curLab = document.getElementById("cursorLabel");
    let labelByGl = false, running = false, visible = true;

    function frame() {
      if (!visible) { running = false; return; }
      requestAnimationFrame(frame);
      const now = performance.now() / 1000, t = now - t0;
      it = reduced ? T_BUILD : Math.min(introTime(), T_BUILD + 10);
      if (tIntro0 !== null && cueI < CUES.length && SA.sfx) {
        const jump = it - cueLast > 0.35;                    // skipped ahead: don't fire everything at once
        while (cueI < CUES.length && CUES[cueI][0] <= it) { const c = CUES[cueI++]; if (!jump || c[1] === "introPark") SA.sfx.play(c[1], c[2], c[3]); }
      }
      cueLast = it;
      if (it >= T_BUILD) sendReady();
      mouse.x += (mouse.tx - mouse.x) * 0.06; mouse.y += (mouse.ty - mouse.y) * 0.06;
      if (!drag) { velY *= 0.95; velX *= 0.95; spinY += velY; spinX += velX; spinX *= 0.97; }
      pulse *= 0.94;

      /* scroll: fly through the cut */
      const fp = SA.heroP || 0, fly = inOut(sstep(0, 0.6, fp)), form = sstep(0, 0.42, fp);   // fly: lining up with the line · form: the S coming apart
      if (fp > 0.985) {                    // through the gate: nothing left to draw, the showreel behind shows through
        gl.viewport(0, 0, size.w, size.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        if (labelByGl) { curEl.classList.remove("is-label"); curLab.textContent = ""; labelByGl = false; }
        return;
      }
      /* up close the line starts to burn (0.60→), then splits open into the portal (0.66→0.97) */
      const gate = inOut(sstep(0.66, 0.97, fp)), strands = sstep(0.6, 0.8, fp) * (1 - sstep(0.95, 0.985, fp)), lineK = 1 - sstep(0.06, 0.14, gate);
      const rootY = (mobile ? 0.3 : 0.68), rootS0 = mobile ? 0.5 : 0.8;
      const ek = clamp01((now - enterT) / 0.55), punch = entered ? 1 + Math.sin(ek * Math.PI) * 0.07 * (1 - ek) : 1;
      const rootS = rootS0 * punch;
      const ir = 1 - inOut(clamp01((it - 1.55) / 1.2));          // intro tilt → front view
      const calm = 1 - fly;
      const ry = (Math.sin(t * 0.35) * 0.25 + mouse.x * 0.65) * calm + spinY + 0.38 * ir;
      const rx = mouse.y * 0.38 * calm + spinX - 0.62 * ir;
      const root = M.chain(M.T(0, rootY + Math.sin(t * 0.8) * 0.06 * calm, 0), M.RY(ry), M.RX(rx), M.S(rootS));

      /* cut / explode pulse */
      const ct = now - cutT;
      const blast = ct < 0.22 ? expo(ct / 0.22) : ct < 1.4 ? 1 - inOut((ct - 0.22) / 1.18) : 0;
      if (entered && !reduced && t > nextSlip && fly < 0.05) { pieces[(Math.random() * pieces.length) | 0].slipT = t; nextSlip = t + 1.4 + Math.random() * 2; }

      /* the playhead: sweeps the rough cut, then parks in the gap */
      const sw = clamp01((it - 1.0) / 0.72), sweeping = it > 1.0 && it < 1.78;
      const pk = expo(clamp01((it - 2.42) / 0.5));
      let phX = sweeping ? lerp(-5.6, 5.6, inOut(sw)) : it < 1.0 ? -7 : it < 2.42 ? 7 : lerp(6.8, 12 * U, pk);
      if (!parked && pk > 0.97) { parked = true; pulse = 1; }

      /* pieces */
      const r = ray(mouse.nx, mouse.ny); hoverIdx = -1; let best = 1e9;
      pieces.forEach((p, i) => {
        const si = reduced ? 1 : expo(clamp01((it - 0.25 - i * 0.075) / 0.75));
        p.si = si;                                           // 0 = still waiting off-stage (not drawn)
        const as = reduced ? 1 : inOut(clamp01((it - 1.72 - i * 0.045) / 0.72));
        const roughX = lerp(9.5, p.rx, si);
        let x = lerp(roughX, p.home[0], as), y = lerp(p.ty, p.home[1], as), z = Math.sin(as * Math.PI) * 0.55;
        const rz = p.flat ? (Math.PI / 2) * (1 - as) : 0;
        if (sweeping && !p.flashed && phX > p.rx - p.barHalf) { p.flashed = true; p.flash = 1; if (SA.sfx) SA.sfx.play("introTick", p.rx / 4); }
        p.flash *= 0.9;
        const slip = Math.max(0, Math.sin(clamp01((t - p.slipT) / 0.9) * Math.PI)) * 0.14 * (t - p.slipT < 0.9 ? 1 : 0);
        x += slip + p.burst[0] * blast * 1.4;
        y += p.burst[1] * blast * 1.4;
        z += p.burst[2] * blast * 2 + p.hover * 0.45;
        /* flying through: the clips part around the camera */
        const ox = p.home[0] - 12 * U, oy = p.home[1] + U, orr = Math.hypot(ox, oy) || 1;
        x += ox / orr * form * 0.55; y += oy / orr * form * 0.55; z += form * DZ[i];
        p.model = M.chain(root, M.T(x, y, z), M.RZ(rz + p.spin * blast + form * (i % 2 ? 0.35 : -0.35)), M.RY(p.spin * blast * 0.7 + form * (i % 2 ? -0.25 : 0.25)));
        if (entered && mouse.inside && !drag && fly < 0.05) { const d = hit(r, p.model, p.half); if (d > 0 && d < best) { best = d; hoverIdx = i; } }
      });
      pieces.forEach((p, i) => { p.hover += ((i === hoverIdx ? 1 : 0) - p.hover) * 0.15; });
      if (curEl && mouse.inside && entered) {
        if (hoverIdx >= 0) { curEl.classList.add("is-label"); curLab.textContent = "Cut"; labelByGl = true; }
        else if (labelByGl) { curEl.classList.remove("is-label"); curLab.textContent = ""; labelByGl = false; }
      }

      const phZ = DEPTH * U * 0.5 + 0.05 + blast * 0.6;
      const phModel = M.chain(root, M.T(phX, (50 - 51) * U, phZ));
      const headModel = M.chain(root, M.T(phX, 0, phZ - 0.02));
      const phWorld = M.pt(phModel, [0, 0, 0]), headWorld = M.pt(headModel, [0, 64 * U, 0]);

      /* camera: dolly into the red cut line as you scroll */
      camZ = 0.33 + (CAMZ - 0.33) * (Math.exp(-3.2 * fp) - Math.exp(-3.2) * fp);
      camX = lerp(0, phWorld[0], fly); camY = lerp(0, phWorld[1], fly);
      fov = (32 + 6 * sstep(0.75, 1, fp)) * Math.PI / 180;
      proj = M.P(fov, asp, 0.05, 100);
      view = M.T(-camX, -camY, -camZ);

      /* lights: cursor light, the playhead's red, an orbiting fill */
      const th = Math.tan(fov / 2);
      const md = norm([(mouse.nx * 2 - 1) * th * asp, (mouse.ny * 2 - 1) * th, -1]);
      const tl = (2.2 - camZ) / md[2];
      const LP = [camX + md[0] * tl, camY + md[1] * tl, camZ + md[2] * tl, phWorld[0], phWorld[1], phWorld[2] + 0.4, Math.cos(t * 0.5) * 5, 3.5, 3 + Math.sin(t * 0.5) * 2];
      const redI = 3.2 + pulse * 8 + Math.sin(t * 3) * 0.5 + fly * 6;
      const LC = [2.6, 2.6, 2.7, redI, redI * 0.12, redI * 0.07, 1.1, 1.1, 1.2];

      gl.viewport(0, 0, size.w, size.h);
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      gl.useProgram(bgP.p); gl.uniform2f(bgP.u("uM"), mouse.nx, mouse.ny); gl.uniform1f(bgP.u("uAsp"), asp); gl.uniform1f(bgP.u("uT"), t); gl.uniform1f(bgP.u("uPulse"), pulse); gl.uniform1f(bgP.u("uFly"), fly);
      gl.bindVertexArray(bgQ.vao); gl.drawArrays(gl.TRIANGLES, 0, 6);


      gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE);   // light adds up, the alpha (the hole) stays
      gl.useProgram(dustP.p);
      gl.uniform1f(dustP.u("uGate"), gate);
      gl.uniformMatrix4fv(dustP.u("uView"), false, view); gl.uniformMatrix4fv(dustP.u("uProj"), false, proj);
      gl.uniform1f(dustP.u("uT"), t); gl.uniform1f(dustP.u("uPx"), 26 * size.dpr); gl.uniform1f(dustP.u("uAsp"), asp); gl.uniform1f(dustP.u("uFly"), fly);
      gl.uniform2f(dustP.u("uM"), mouse.nx * 2 - 1, mouse.ny * 2 - 1);
      gl.bindVertexArray(dust.vao); gl.drawArrays(gl.POINTS, 0, dust.count);

      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.CULL_FACE);                     // the pieces are closed solids: their far faces never show, so skip them
      gl.useProgram(chrome.p);
      gl.uniformMatrix4fv(chrome.u("uView"), false, view); gl.uniformMatrix4fv(chrome.u("uProj"), false, proj);
      gl.uniform3f(chrome.u("uCam"), camX, camY, camZ);
      gl.uniform3fv(chrome.u("uLP"), LP); gl.uniform3fv(chrome.u("uLC"), LC);
      {                                                                  // the studio's turn, then its tilt, as one matrix
        const er = mouse.x * 1.1 * calm + t * 0.06 + spinY * 0.3, et = mouse.y * 0.4 * calm;
        const c = Math.cos(er), s = Math.sin(er), ct = Math.cos(et), st = Math.sin(et);
        envM[0] = c; envM[1] = -st * s; envM[2] = ct * s; envM[3] = 0; envM[4] = ct; envM[5] = st; envM[6] = -s; envM[7] = -st * c; envM[8] = ct * c;
        gl.uniformMatrix3fv(chrome.u("uEnvM"), false, envM);
      }
      /* the three tracks of the rough cut */
      const rf = 1 - inOut(clamp01((it - 1.85) / 0.6));
      if (rf > 0.001) {
        gl.uniform3f(chrome.u("uBase"), 0.35, 0.34, 0.33); gl.uniform1f(chrome.u("uRough"), 0.3); gl.uniform3f(chrome.u("uEmis"), 0.012, 0.012, 0.012); gl.uniform1f(chrome.u("uHover"), 0);
        gl.bindVertexArray(rail.vao);
        [1.2, 0, -1.2].forEach((y, k) => {
          const rk = expo(clamp01((it - 0.05 - k * 0.07) / 0.6));        // each track draws in from the left
          gl.uniformMatrix4fv(chrome.u("uModel"), false, M.chain(root, M.T(-5 + 5 * rk, y, -0.3), M.S(Math.max(0.001, rk), rf, rf)));
          gl.drawElements(gl.TRIANGLES, rail.count, gl.UNSIGNED_SHORT, 0);
        });
      }
      pieces.forEach(p => {
        if (p.si < 0.002) return;
        gl.uniformMatrix4fv(chrome.u("uModel"), false, p.model);
        gl.uniform3f(chrome.u("uBase"), 0.93, 0.92, 0.9); gl.uniform1f(chrome.u("uRough"), 0.06);
        const fl = p.flash * 2.2;
        gl.uniform3f(chrome.u("uEmis"), fl, fl * 0.16, fl * 0.08); gl.uniform1f(chrome.u("uHover"), p.hover);
        gl.bindVertexArray(p.m.vao); gl.drawElements(gl.TRIANGLES, p.m.count, gl.UNSIGNED_SHORT, 0);
      });
      const phVis = it > 0.95 && lineK > 0.5;
      if (phVis) {
        const em = 1.6 + pulse * 3 + fly * 2;
        [[line, phModel], [head, headModel]].forEach(([m, mod]) => {
          gl.uniformMatrix4fv(chrome.u("uModel"), false, mod);
          gl.uniform3f(chrome.u("uBase"), 1, 0.2, 0.12); gl.uniform1f(chrome.u("uRough"), 0.2);
          gl.uniform3f(chrome.u("uEmis"), em, em * 0.1, em * 0.05); gl.uniform1f(chrome.u("uHover"), 0);
          gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0);
        });
      }

      gl.disable(gl.CULL_FACE);
      /* glows (fake bloom) */
      gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE); gl.depthMask(false);
      gl.useProgram(glowP.p);
      gl.uniformMatrix4fv(glowP.u("uView"), false, view); gl.uniformMatrix4fv(glowP.u("uProj"), false, proj);
      gl.bindVertexArray(glowQ.vao);
      if (it > 0.95 && lineK > 0.01) {
        gl.uniform3f(glowP.u("uCol"), 1, 0.16, 0.08);
        const s = rootS * (1 + pulse * 0.5);
        const near = Math.min(1, Math.max(0.12, (camZ - phWorld[2]) / 2.5));   // up close the halo stays a halo instead of flooding the screen red
        [[phWorld, [0.22 * s, 2.0 * s], 0.55], [phWorld, [0.07 * s, 3.4 * s], 0.9], [headWorld, [0.5 * s, 0.5 * s], 0.75], [phWorld, [1.6 * s, 1.6 * s], 0.12 + pulse * 0.3]]
          .forEach(([c, sz, i]) => { gl.uniform3fv(glowP.u("uC"), c); gl.uniform2f(glowP.u("uS"), sz[0] * near, sz[1] * Math.max(near, 0.5)); gl.uniform1f(glowP.u("uI"), i * lineK * (0.45 + 0.55 * near)); gl.drawArrays(gl.TRIANGLES, 0, 6); });
      }
      if (strands > 0.001 || gate > 0.001) {   // the portal: light along the rift's edges + a hole through to the showreel
        const vz = Math.max(0.02, camZ - phWorld[2]), cx = (1 / Math.tan(fov / 2) / asp) * (phWorld[0] - camX) / vz;
        const gap = 0.004 + gate * 1.1, fan = 0.03 + 0.3 * gate, hole = sstep(0, 0.02, gate);
        gl.disable(gl.DEPTH_TEST);
        gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA);   // light adds, the hole lowers the alpha
        gl.enable(gl.SCISSOR_TEST);
        const band = (lo, hi) => {                                       // only this stretch of the screen (x in -1..1)
          lo = Math.max(-1, lo); hi = Math.min(1, hi); if (hi <= lo) return false;
          const x0 = Math.floor((lo + 1) / 2 * size.w), x1 = Math.ceil((hi + 1) / 2 * size.w);
          gl.scissor(x0, 0, Math.max(1, x1 - x0), size.h); return true;
        };
        if (hole > 0 && band(cx - gap - 0.004, cx + gap + 0.004)) {
          gl.useProgram(holeP.p);
          gl.uniform1f(holeP.u("uCx"), cx); gl.uniform1f(holeP.u("uGap"), gap); gl.uniform1f(holeP.u("uHole"), hole);
          gl.bindVertexArray(holeQ.vao); gl.drawArrays(gl.TRIANGLES, 0, 6);
        }
        if (strands > 0.001) {
          gl.useProgram(strandP.p); gl.bindVertexArray(strandQ.vao);
          for (const side of [-1, 1]) {
            let lo = 9, hi = -9;
            for (const s of STRANDS) {
              if (s.side !== side) continue;
              const j = s.slot, pos = cx + side * (gap + s.f * fan);
              SU[j * 4] = pos; SU[j * 4 + 1] = s.w; SU[j * 4 + 2] = s.bloom; SU[j * 4 + 3] = s.br * strands;
              SC[j * 4] = s.col[0]; SC[j * 4 + 1] = s.col[1]; SC[j * 4 + 2] = s.col[2]; SC[j * 4 + 3] = s.freq;
              SP[j] = (t * s.speed + s.i * 1.7) % (Math.PI * 2);
              lo = Math.min(lo, pos); hi = Math.max(hi, pos);
            }
            if (!band(lo - 0.15, hi + 0.15)) continue;                    // 0.15 = 24 widths of the widest strand
            gl.uniform4fv(strandP.u("uS"), SU); gl.uniform4fv(strandP.u("uC"), SC); gl.uniform1fv(strandP.u("uPh"), SP);
            gl.drawArrays(gl.TRIANGLES, 0, 6);
          }
        }
        gl.disable(gl.SCISSOR_TEST);
        gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE);
        gl.useProgram(glowP.p); gl.bindVertexArray(glowQ.vao);
      }
      if (hoverIdx >= 0) { gl.uniform3f(glowP.u("uCol"), 1, 0.95, 0.9); gl.uniform3fv(glowP.u("uC"), LP.slice(0, 3)); gl.uniform2f(glowP.u("uS"), 0.35, 0.35); gl.uniform1f(glowP.u("uI"), 0.25); gl.drawArrays(gl.TRIANGLES, 0, 6); }
      gl.depthMask(true);
    }
    /* every program drawn once, invisibly (into one corner pixel) with the blending it is drawn with later: a phone
       builds each program's GPU pipeline the first time it is used, and that would stall the frame where it first
       shows (the playhead's glow in the intro, the rift at the line) */
    (() => {
      gl.viewport(0, 0, size.w, size.h);
      gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, 1, 1);
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      gl.useProgram(bgP.p); gl.bindVertexArray(bgQ.vao); gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE);
      gl.useProgram(dustP.p); gl.bindVertexArray(dust.vao); gl.drawArrays(gl.POINTS, 0, 1);
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
      gl.useProgram(chrome.p); gl.bindVertexArray(line.vao); gl.drawElements(gl.TRIANGLES, line.count, gl.UNSIGNED_SHORT, 0);
      gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE); gl.depthMask(false);
      gl.useProgram(glowP.p); gl.bindVertexArray(glowQ.vao); gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.disable(gl.DEPTH_TEST); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(holeP.p); gl.bindVertexArray(holeQ.vao); gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.useProgram(strandP.p); gl.bindVertexArray(strandQ.vao); gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    })();
    const start = () => { if (!running && visible) { running = true; requestAnimationFrame(frame); } };
    new IntersectionObserver(es => { visible = es[0].isIntersecting; start(); }, { rootMargin: "100px" }).observe(canvas);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) start(); });
    canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); fail("context lost"); });
    start();
    window.__SA3D = true;
  }

  try { hero(); } catch (e) { fail(e); }
})();
