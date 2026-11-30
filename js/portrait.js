/* SALAH ALLAM® | VISUALS — portrait
   A black & white photo with the other him underneath. Where the cursor passes, the top turns to ink
   (a click possesses the whole face for a moment): it is dragged along the stroke,
   curls like ink dropped in water and breaks into grains that drift off into the dark — then it flows back
   together on its own. Plain WebGL2, no libraries. The photo is 1100 × 1639 px (y down). */
(() => {
  const wrap = document.getElementById("portraitWrap");
  const canvas = document.getElementById("portraitCanvas");
  if (!wrap || !canvas) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fail = why => { if (why) console.warn("portrait effect off:", why); wrap.classList.remove("is-live"); wrap.classList.add("is-static"); };
  if (reduced) return fail();                       // reduced motion: just the photo

  /* ===== tuning knobs ===== */
  const T = {
    brush: 0.06,      // stroke size (share of the portrait's height)
    strength: 1.0,    // how much ink one pass leaves
    heal: 0.982,      // how fast it flows back together (closer to 1 = slower)
    eyes: 0,          // 1 = the version underneath has white, burning eyes
    show: 0           // preview only: 1 = show the version underneath, fully
  };

  const VS = `#version 300 es
  in vec2 aQ; out vec2 vUv;
  void main(){ vUv = vec2(aQ.x*0.5+0.5, 0.5-aQ.y*0.5); gl_Position = vec4(aQ,0.,1.); }`;

  /* pass 1 — the ink layer (quarter resolution): r = how much ink, gb = which way it flows */
  const FS_INK = `#version 300 es
  precision highp float;
  in vec2 vUv; out vec4 o;
  uniform sampler2D uPrev;
  uniform vec2 uRes, uA, uB, uVel;
  uniform float uAspect, uR, uAmt, uDecay, uSub;
  void main(){
    vec2 st = gl_FragCoord.xy / uRes, e = 1.0 / uRes;
    vec2 f = texture(uPrev, st).gb * 2.0 - 1.0;
    vec2 b = st - vec2(f.x, -f.y) * 0.006;                            // ink drifts along its own flow
    vec4 c = texture(uPrev, b);
    float nb = max(max(texture(uPrev, b + vec2(e.x, 0.0)).r, texture(uPrev, b - vec2(e.x, 0.0)).r),
                   max(texture(uPrev, b + vec2(0.0, e.y)).r, texture(uPrev, b - vec2(0.0, e.y)).r));
    float ink = max(0.0, mix(c.r, max(c.r, nb), 0.3) * uDecay - uSub);  // it bleeds outward a little as it fades
    vec2 flow = ink > 0.0 ? (c.gb * 2.0 - 1.0) * 0.985 : vec2(0.0);
    vec2 asp = vec2(uAspect, 1.0), p = vUv * asp, a = uA * asp, ab = uB * asp - a;
    float t = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0);
    float d = length(p - a - ab * t) / uR;
    float s = exp(-d * d) * uAmt;
    ink = min(1.0, ink + s);
    flow = mix(flow, clamp(uVel, -1.0, 1.0), clamp(s * 2.0, 0.0, 1.0));
    o = vec4(ink, flow * 0.5 + 0.5, 1.0);
  }`;

  /* pass 2 — the portrait */
  const FS_VIEW = `#version 300 es
  precision highp float;
  in vec2 vUv; out vec4 o;
  uniform sampler2D uTex, uInk, uAlt;
  uniform float uT, uReveal, uAspect;
  uniform vec2 uPar, uFlipC;
  uniform float uEyes, uShow, uFlip, uHasAlt, uAll, uPush, uAb;
  const vec2 SIZE = vec2(1100.0, 1639.0);
  const vec3 RED = vec3(1.0, 0.18, 0.12);

  float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; } return v; }
  float g(vec2 p, vec2 c, vec2 s){ vec2 d = (p - c) / s; return exp(-dot(d, d)); }

  /* the deepest shadows of the photo lean violet; warm them before lifting */
  vec3 grade(vec3 c){ float l = dot(c, vec3(0.3, 0.59, 0.11)); return mix(l * vec3(1.22, 0.96, 0.80), c, smoothstep(0.08, 0.38, l)); }

  vec2 px(vec2 v){ return vec2(v.x * SIZE.x, 40.0 + v.y * 1400.0); }          // view → photo pixels (head + shoulders crop)
  vec4 photo(vec2 v){
    vec2 uv = px(v) / SIZE;
    vec4 t = texture(uTex, uv);
    return vec4(t.rgb, t.a * step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0));
  }

  vec3 layer(vec2 v){
    vec4 ph = photo(v);
    vec3 col = grade(ph.rgb);
    vec2 p = px(v);
    float L = g(p, vec2(385.0, 590.0), vec2(215.0, 260.0)) * 0.42 + g(p, vec2(400.0, 520.0), vec2(170.0, 62.0)) * 0.38;
    col = col * (1.0 + 1.15 * L) + vec3(0.034, 0.015, 0.008) * L * smoothstep(0.0, 0.12, col.r + 0.02);
    float rim = clamp(ph.a - photo(v + vec2(9.0, -6.0) / vec2(1100.0, 1400.0)).a, 0.0, 1.0);
    col += vec3(1.0, 0.62, 0.42) * rim * 0.16;
    vec2 bd = (p - vec2(470.0, 520.0)) / vec2(500.0, 590.0);
    float h = exp(-dot(bd, bd) * 1.55);
    vec3 bg = vec3(0.027) + vec3(0.50, 0.085, 0.040) * h + vec3(0.42, 0.20, 0.11) * pow(h, 3.2);
    return mix(bg, col, ph.a);
  }

  float almond(vec2 p, vec2 c, float ang, vec2 hs, float soft){
    float cs = cos(ang), sn = sin(ang);
    vec2 q = mat2(cs, -sn, sn, cs) * (p - c);
    float nx = q.x / hs.x, arch = max(1.0 - nx * nx, 0.0);
    float top = -hs.y * pow(arch, 0.75), bot = hs.y * 0.82 * pow(arch, 0.9);
    return smoothstep(top - soft, top + soft, q.y) * (1.0 - smoothstep(bot - soft, bot + soft, q.y)) * (1.0 - smoothstep(0.55, 1.15, abs(nx)));
  }
  /* the eyes give off light rather than being painted on: a soft hot centre, a wide halo, a bloom that fades into the red */
  vec3 eyes(vec2 p){
    vec2 n0 = vec2(340.0, 512.0), n1 = vec2(312.0, 552.0), ld = n1 - n0;
    float nose = smoothstep(1.0, 6.0, (ld.x * (p.y - n0.y) - ld.y * (p.x - n0.x)) / length(ld));
    vec2 cL = vec2(311.5, 526.0), cR = vec2(487.0, 514.0);
    float core = almond(p, cL, -0.52, vec2(15.0, 10.0), 9.0) * nose + almond(p, cR, -0.17, vec2(23.0, 9.0), 9.0);
    float hot = g(p, cL, vec2(14.0, 10.0)) * nose + g(p, cR, vec2(19.0, 10.0));
    float halo = g(p, cL, vec2(48.0, 34.0)) * (0.5 + 0.5 * nose) + g(p, cR, vec2(62.0, 36.0));
    float bloom = g(p, cL, vec2(120.0, 90.0)) + g(p, cR, vec2(150.0, 95.0));
    return vec3(1.0, 0.95, 0.92) * (core * 0.32 + hot * 0.95) + mix(RED, vec3(1.0, 0.88, 0.82), 0.55) * halo * 0.85 + RED * bloom * 0.4;
  }

  /* the other him (the full-frame image lines up with the photo) — lifted a touch so the face reads under the ink */
  vec3 altTex(vec2 v){ return pow(texture(uAlt, px(v) / SIZE).rgb, vec3(0.92)) * 1.1; }

  void main(){
    vec4 tr = texture(uInk, vec2(vUv.x, 1.0 - vUv.y));
    float m = smoothstep(0.02, 1.0, tr.r);                  // how much ink is here
    vec2 flow = tr.gb * 2.0 - 1.0, asp = vec2(uAspect, 1.0);

    vec2 d = vec2(0.0);
    float keep = 1.0, drop = 0.0;
    if (m > 0.001) {
      /* the picture is dragged along the stroke and curls like ink in water */
      vec2 q = vUv * asp * 3.0;
      vec2 swirl = vec2(fbm(q + vec2(0.0, uT * 0.22)), fbm(q + vec2(5.2, 1.3) - uT * 0.19)) - 0.5;
      d = (swirl * 0.18 + flow * 0.06) * m;
      /* ink blots with fractal edges eat into it */
      float grain = fbm(vUv * asp * 9.0 + swirl * 3.0 - uT * 0.25) * 0.75 + noise(vUv * asp * 40.0) * 0.25;
      keep = smoothstep(m * 0.9 - 0.12, m * 0.9 + 0.02, grain);
      drop = smoothstep(0.8, 0.86, noise((vUv - d * 3.0) * asp * 64.0));
    }
    const vec3 W = vec3(0.3, 0.59, 0.11);
    /* on top: black & white (it is the top that swirls and tears) */
    float l = dot(layer(vUv - d), W);
    l = pow(clamp(l * 1.3, 0.0, 1.0), 0.88); l = mix(l, l * l * (3.0 - 2.0 * l), 0.45);
    vec3 bw = vec3(l) * vec3(1.0, 0.985, 0.97);
    /* underneath: the other him, a touch offset so it sits deeper (the click pushes in on it and splits its colour) */
    vec3 under;
    if (uHasAlt > 0.5) {
      vec2 au = uFlipC + (vUv + uPar - uFlipC) / uPush;
      if (uAb > 0.001) { vec2 dd = (au - uFlipC) * 0.014 * uAb; under = vec3(altTex(au + dd).r, altTex(au).g, altTex(au - dd).b); }
      else under = altTex(au);
      vec2 vb = (px(vUv) - vec2(470.0, 560.0)) / vec2(560.0, 700.0);
      under *= 0.28 + 0.72 * exp(-dot(vb, vb) * 1.3);      // the red glows behind his head and falls off into the dark
    } else {                                   // no image: the same shot graded in the brand red
      float lu = dot(layer(vUv + uPar), W);
      under = mix(vec3(0.03, 0.0, 0.0), RED * 0.95, smoothstep(0.02, 0.42, lu));
      under = mix(under, vec3(1.0, 0.82, 0.72), smoothstep(0.45, 0.95, lu) * 0.8);
      under += eyes(px(vUv + uPar)) * uEyes;
    }
    /* the ink eats through the top and shows the other him; a hot wet edge where it tears; drops thrown around the stroke */
    float reveal = (1.0 - keep) * smoothstep(0.04, 0.3, m);
    /* after a click the photo closes back in: a circle shrinking from the edges to where you clicked */
    float ring = 0.0;
    if (uFlip > 0.0) {
      float fd = length((vUv - uFlipC) * asp) + (fbm(vUv * asp * 7.0 + uT * 0.4) - 0.5) * 0.08;
      reveal = max(reveal, 1.0 - smoothstep(uFlip - 0.035, uFlip, fd));
      ring = 1.0 - smoothstep(0.0, 0.025, abs(fd - uFlip));
    }
    reveal = max(reveal, max(uAll, uShow));
    vec3 c = mix(bw, under, reveal);
    c += mix(RED, vec3(1.0), 0.4) * ring * 0.55;
    c += mix(RED, vec3(1.0), 0.35) * keep * (1.0 - keep) * 4.0 * smoothstep(0.05, 0.4, m) * 0.45;
    c = mix(c, under, drop * m * (1.0 - m) * 3.5);

    /* fade the bottom of the crop and the side edges into the page */
    float fade = smoothstep(0.80, 1.0, vUv.y);
    fade = max(fade, smoothstep(0.90, 1.0, vUv.x));
    fade = max(fade, smoothstep(0.07, 0.0, vUv.x));
    fade = max(fade, smoothstep(0.07, 0.0, vUv.y));
    c = mix(c, vec3(0.027), fade);

    /* first appearance: a playhead wipes the portrait in */
    float e = uReveal * 1.12 - 0.06;
    c = mix(vec3(0.027), c, smoothstep(e + 0.004, e - 0.05, vUv.x));
    c += RED * exp(-pow((vUv.x - e) * 330.0, 2.0)) * step(uReveal, 0.999) * step(0.001, uReveal);

    /* dither so the dark gradients never band */
    c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
    o = vec4(c, 1.0);
  }`;

  function init(img, alt) {
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, preserveDrawingBuffer: false });
    if (window.SA_LOG) SA_LOG("portrait-webgl", { ok: !!gl });   // temporary diagnostics
    if (!gl) return fail("no webgl2");
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const vs = sh(gl.VERTEX_SHADER, VS);
    const program = (src, names) => {
      const p = gl.createProgram();
      gl.attachShader(p, vs); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, src));
      gl.bindAttribLocation(p, 0, "aQ"); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const u = {}; names.forEach(n => (u[n] = gl.getUniformLocation(p, n)));
      return { p, u };
    };
    const pInk = program(FS_INK, ["uPrev", "uRes", "uA", "uB", "uVel", "uAspect", "uR", "uAmt", "uDecay", "uSub"]);
    const pView = program(FS_VIEW, ["uTex", "uInk", "uAlt", "uT", "uReveal", "uAspect", "uPar", "uEyes", "uShow", "uFlip", "uFlipC", "uHasAlt", "uAll", "uPush", "uAb"]);

    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const photoTex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, photoTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    let altTexObj = null;
    if (alt) {
      altTexObj = gl.createTexture();
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, altTexObj);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, alt);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }

    /* the ink layer: two small textures we ping-pong between */
    const inkTex = [gl.createTexture(), gl.createTexture()], inkFb = [gl.createFramebuffer(), gl.createFramebuffer()];
    let cur = 0, iw = 0, ih = 0;
    const sizeInk = () => {
      const w = Math.max(32, Math.round(canvas.width / 4)), h = Math.max(32, Math.round(canvas.height / 4));
      if (w === iw && h === ih) return;
      iw = w; ih = h;
      for (let i = 0; i < 2; i++) {
        gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, inkTex[i]);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.bindFramebuffer(gl.FRAMEBUFFER, inkFb[i]);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, inkTex[i], 0);
        gl.viewport(0, 0, w, h); gl.clearColor(0, 0.5, 0.5, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      }
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    };
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      sizeInk();
    };

    /* ---------- input: only strokes over the portrait leave ink ---------- */
    const P = { x: 0, y: 0, px: 0, py: 0, on: false, moved: false };
    const PAR = { x: 0, y: 0 };                                   // the layer underneath drifts against the cursor: depth
    let visible = false, running = false, busyUntil = 0, revealAt = null, reveal = 0;
    const t0 = performance.now();
    let prev = t0;
    const kick = ms => {
      busyUntil = Math.max(busyUntil, performance.now() + ms);
      if (!running && visible && !document.hidden) { running = true; prev = performance.now(); requestAnimationFrame(frame); }
    };
    const track = e => {
      if (!visible) return;
      const r = canvas.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      if (x < -0.05 || x > 1.05 || y < -0.05 || y > 1.05) { P.on = false; return; }
      if (!P.on) { P.px = x; P.py = y; P.on = true; }
      P.x = x; P.y = y; P.moved = true;
      kick(3600);
    };
    addEventListener("pointermove", track, { passive: true });
    const F = { t: -1, x: 0.5, y: 0.5 };                           // the click flip
    wrap.addEventListener("pointerdown", e => {
      track(e); F.t = performance.now(); F.x = P.x; F.y = P.y; kick(3200);
      if (window.SA && SA.sfx) SA.sfx.play("possess");
    }, { passive: true });
    const lift = e => { if (e.pointerType !== "mouse") P.on = false; };   // a new touch starts a new stroke
    addEventListener("pointerup", lift, { passive: true });
    addEventListener("pointercancel", lift, { passive: true });

    function frame(now) {
      const revealing = revealAt !== null && reveal < 1;
      if (!visible || document.hidden || (now > busyUntil && !revealing)) { running = false; return; }   // idle: the last frame stays up
      requestAnimationFrame(frame);
      const dt = Math.min(3, Math.max(0.25, (now - prev) / 16.667)); prev = now;
      resize();
      if (revealAt !== null) reveal = Math.min(1, (now - revealAt) / 1500);
      if (T.show) reveal = 1;
      const aspect = canvas.width / canvas.height;

      /* the stroke since the last frame: faster = more ink, a wider brush, a stronger pull */
      let amt = 0, rad = T.brush, vx = 0, vy = 0;
      const ax = P.px, ay = P.py;
      if (P.on && P.moved) {
        const dx = P.x - P.px, dy = P.y - P.py, dist = Math.hypot(dx * aspect, dy);
        amt = Math.min(0.45, 0.06 + dist * 5) * T.strength;
        rad = T.brush + Math.min(0.05, dist * 0.8);
        vx = dx * 24 / dt; vy = dy * 24 / dt;
        P.px = P.x; P.py = P.y; P.moved = false;
      }

      /* pass 1: the ink layer */
      const nxt = 1 - cur;
      gl.bindFramebuffer(gl.FRAMEBUFFER, inkFb[nxt]); gl.viewport(0, 0, iw, ih);
      gl.useProgram(pInk.p);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, inkTex[cur]);
      gl.uniform1i(pInk.u.uPrev, 0);
      gl.uniform2f(pInk.u.uRes, iw, ih);
      gl.uniform2f(pInk.u.uA, ax, ay); gl.uniform2f(pInk.u.uB, P.x, P.y);
      gl.uniform2f(pInk.u.uVel, vx, vy);
      gl.uniform1f(pInk.u.uAspect, aspect);
      gl.uniform1f(pInk.u.uR, rad); gl.uniform1f(pInk.u.uAmt, amt);
      gl.uniform1f(pInk.u.uDecay, Math.pow(T.heal, dt)); gl.uniform1f(pInk.u.uSub, 0.0022 * dt);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      cur = nxt;

      /* pass 2: the portrait */
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(pView.p);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, photoTex);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, inkTex[cur]);
      gl.uniform1i(pView.u.uTex, 0); gl.uniform1i(pView.u.uInk, 1);
      gl.uniform1f(pView.u.uT, (now - t0) / 1000);
      gl.uniform1f(pView.u.uReveal, 1 - Math.pow(1 - reveal, 3));
      gl.uniform1f(pView.u.uAspect, aspect);
      PAR.x += ((P.on ? (0.5 - P.x) * 0.014 : 0) - PAR.x) * 0.12; PAR.y += ((P.on ? (0.5 - P.y) * 0.012 : 0) - PAR.y) * 0.12;
      gl.uniform2f(pView.u.uPar, PAR.x, PAR.y);
      /* the click: two flickers like a failing projector, then the other him holds (a slow push-in, a colour
         split that settles), then the photo closes back in from the edges to where you clicked */
      let flipR = 0, all = 0, push = 1, ab = 0;
      if (F.t >= 0) {
        const e = (now - F.t) / 1000, far = Math.hypot(Math.max(F.x, 1 - F.x) * aspect, Math.max(F.y, 1 - F.y)) + 0.1;
        if (e < 0.05 || (e >= 0.09 && e < 0.15) || (e >= 0.18 && e < 1.1)) all = 1;
        if (e < 0.18) ab = 0.7;
        else if (e < 1.1) { const k = (e - 0.18) / 0.92; push = 1 + 0.04 * (1 - Math.pow(1 - k, 2)); ab = Math.max(0, 1 - (e - 0.18) / 0.35); }
        else if (e < 1.85) { const r = (e - 1.1) / 0.75; flipR = far * Math.pow(1 - r, 1.8); push = 1.04 - 0.04 * r; }
        else F.t = -1;
      }
      gl.uniform1f(pView.u.uFlip, flipR); gl.uniform2f(pView.u.uFlipC, F.x, F.y);
      gl.uniform1f(pView.u.uAll, all); gl.uniform1f(pView.u.uPush, push); gl.uniform1f(pView.u.uAb, ab);
      gl.uniform1f(pView.u.uHasAlt, altTexObj ? 1 : 0);
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, altTexObj); gl.uniform1i(pView.u.uAlt, 3);
      gl.uniform1f(pView.u.uEyes, T.eyes); gl.uniform1f(pView.u.uShow, Math.max(0, T.show));   // show -1: just skip the wipe-in (previews)
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    resize();
    new ResizeObserver(() => kick(80)).observe(wrap);
    new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) kick(80); }, { rootMargin: "150px" }).observe(wrap);
    document.addEventListener("visibilitychange", () => kick(80));
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { revealAt = performance.now(); kick(1600); o.disconnect(); } }, { threshold: 0.2 }).observe(wrap);
    canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); fail("context lost"); });
    wrap.classList.add("is-live");
    window.SA_portrait = { tune: T, redraw: () => kick(400) };
  }

  if (/[?&]noportrait/.test(location.search)) return fail("switched off for a test");   // temporary diagnostics
  const load = s => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = s; });
  const script = s => new Promise((res, rej) => { const el = document.createElement("script"); el.src = s; el.onload = res; el.onerror = rej; document.head.appendChild(el); });
  /* nothing is fetched or built until the portrait is about a screen away: the two photos (their data files), the
     WebGL context and the textures would otherwise sit in memory from the first second */
  const start = () => (window.SA_IMG ? Promise.resolve() : script("assets/img-data.js"))
    .then(() => (window.SA_IMG && !window.SA_IMG.alter ? script("assets/img-alter.js").catch(() => null) : null))
    .then(() => {
      const src = window.SA_IMG && window.SA_IMG.cutout, altSrc = window.SA_IMG && window.SA_IMG.alter;
      if (!src) return fail("no image data");
      return Promise.all([load(src), altSrc ? load(altSrc).catch(() => null) : null])
        .then(([img, alt]) => { try { init(img, alt); } catch (e) { fail(e); } }, () => fail("image failed"));
    }, () => fail("image data failed"));
  if (!("IntersectionObserver" in window)) start();
  else new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); start(); } }, { rootMargin: "120% 0px" }).observe(wrap);
})();
