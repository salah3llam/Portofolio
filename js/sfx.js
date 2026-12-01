/* SALAH ALLAM® | VISUALS — sound design.
   Everything is synthesized live with the Web Audio API (no audio files, nothing added to the page weight).
   Film-trailer language: air that moves (deep whooshes made of filtered noise that swell, pass across the stereo field
   and fall away), sub-bass drops, low impacts and reverse swells, all in a soft room — and no pitched "bloops", which is
   what makes synthesized sound feel like a cartoon. UI sounds stay tiny. Off until the visitor turns it on; remembered. */
(() => {
  const SA = (window.SA = window.SA || {});
  const AC = window.AudioContext || window.webkitAudioContext;
  const store = {
    get() { try { return localStorage.getItem("sa-sound"); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem("sa-sound", v); } catch (e) {} }
  };
  const VOL = 0.42;
  let ctx = null, out = null, verb = null, pink = null, brown = null, airGain = null, airBand = null, fl = null;
  let on = store.get() === "1";

  /* noise beds (stereo, 3 s): pink is air, brown is weight */
  function noiseBuffer(kind) {
    const len = ctx.sampleRate * 3, b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        if (kind === "pink") {
          b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
          b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
          d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
        } else { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
      }
    }
    return b;
  }
  /* a large, dark room: decaying stereo noise as the impulse response */
  function impulse(sec = 3.2, decay = 3.0) {
    const len = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch);
      for (let i = 0; i < len; i++) { const t = i / len; d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay) * Math.min(1, i / 160); }
    }
    return b;
  }
  const src = (buf, loop) => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = !!loop; return s; };

  /* iPhone: web audio counts as "ambient" sound, which the ring/silent switch mutes completely. Declaring it media
     playback (Safari 17+) makes it play like a video does, switch or not */
  const session = type => { try { if (navigator.audioSession && navigator.audioSession.type !== type) navigator.audioSession.type = type; } catch (e) {} };
  /* Safari starts the sound a moment after the tap; sounds asked for in that moment are kept and play once it runs */
  let resuming = false;
  const resume = () => {
    if (!ctx || ctx.state === "running" || resuming) return;
    resuming = true;
    const done = () => { resuming = false; };
    try { const p = ctx.resume(); p && p.then ? p.then(done, done) : done(); } catch (e) { done(); }
  };
  function boot() {
    if (ctx) return true;
    if (!AC) return false;
    session("playback");
    try { ctx = new AC(); } catch (e) { return false; }
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20; comp.knee.value = 18; comp.ratio.value = 3; comp.attack.value = 0.006; comp.release.value = 0.35;
    const shelf = ctx.createBiquadFilter(); shelf.type = "highshelf"; shelf.frequency.value = 6500; shelf.gain.value = -5;
    out = ctx.createGain(); out.gain.value = 0;
    out.connect(shelf); shelf.connect(comp); comp.connect(ctx.destination);
    const conv = ctx.createConvolver(); conv.buffer = impulse();
    const damp = ctx.createBiquadFilter(); damp.type = "lowpass"; damp.frequency.value = 2600;
    verb = ctx.createGain(); verb.gain.value = 1;
    verb.connect(conv); conv.connect(damp); damp.connect(out);
    pink = noiseBuffer("pink"); brown = noiseBuffer("brown");
    const air = src(pink, true);
    airBand = ctx.createBiquadFilter(); airBand.type = "lowpass"; airBand.frequency.value = 600; airBand.Q.value = 0.5;
    airGain = ctx.createGain(); airGain.gain.value = 0;
    air.connect(airBand); airBand.connect(airGain); airGain.connect(out); air.start();
    fl = flightVoice();
    return true;
  }
  const now = () => ctx.currentTime;
  function env(g, t, a, peak, dcy) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + dcy);
  }
  function route(node, p0, p1, t, dur, rv) {
    let n = node;
    if (ctx.createStereoPanner && (p0 || p1)) {
      const p = ctx.createStereoPanner(); p.pan.setValueAtTime(p0, t); p.pan.linearRampToValueAtTime(p1, t + dur);
      node.connect(p); n = p;
    }
    n.connect(out);
    if (rv > 0) { const s = ctx.createGain(); s.gain.value = rv; n.connect(s); s.connect(verb); }
  }
  /* short filtered noise (ticks, snips, transients) */
  function hiss({ t = now(), dur = 0.2, type = "bandpass", f0 = 1000, f1 = f0, q = 1, a = 0.005, peak = 0.2, p0 = 0, p1 = p0, rv = 0.15, buf = pink }) {
    const s = src(buf, true);
    const bq = ctx.createBiquadFilter(); bq.type = type; bq.Q.value = q;
    bq.frequency.setValueAtTime(f0, t); bq.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = ctx.createGain(); env(g, t, a, peak, Math.max(0.01, dur - a));
    s.connect(bq); bq.connect(g); route(g, p0, p1, t, dur, rv);
    s.start(t, Math.random() * 2); s.stop(t + dur + 0.1);
  }
  function tone({ t = now(), dur = 0.2, type = "sine", f0 = 440, f1 = f0, a = 0.005, peak = 0.2, p0 = 0, rv = 0.15 }) {
    const o = ctx.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(10, f1), t + dur);
    const g = ctx.createGain(); env(g, t, a, peak, Math.max(0.01, dur - a));
    o.connect(g); route(g, p0, p0, t, dur, rv);
    o.start(t); o.stop(t + dur + 0.1);
  }
  /* the whoosh: a body of brown noise and a layer of pink air, each through a gentle lowpass that opens as it swells
     (peak at `at` of the way through) and closes as it falls away, travelling from p0 to p1. No pitch at all. */
  function woosh({ t = now(), dur = 1, peak = 0.1, open = 2400, low = 110, p0 = -0.6, p1 = 0.6, at = 0.6, air = 0.5, rv = 0.45 }) {
    const top = t + dur * at;
    [[brown, 1, low, Math.max(low * 1.5, open * 0.3)], [pink, air, low * 2.5, open]].forEach(([buf, k, f0, fTop]) => {
      if (k <= 0) return;
      const s = src(buf, true), lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.Q.value = 0.5;
      lp.frequency.setValueAtTime(f0, t); lp.frequency.exponentialRampToValueAtTime(fTop, top); lp.frequency.exponentialRampToValueAtTime(f0, t + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak * k, top); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(lp); lp.connect(g); route(g, p0, p1, t, dur, rv);
      s.start(t, Math.random() * 2); s.stop(t + dur + 0.1);
    });
  }
  /* a sub-bass drop (felt more than heard) */
  const sub = ({ t = now(), f0 = 58, f1 = 30, dur = 2.4, peak = 0.3, rv = 0.25 }) => tone({ t, dur, f0, f1, a: 0.012, peak, rv });
  /* a low impact: boom + body + a soft transient, into the room */
  function impact({ t = now(), peak = 0.3, tail = 2.6 }) {
    sub({ t, f0: 62, f1: 28, dur: tail, peak });
    hiss({ t, dur: 0.9, type: "lowpass", f0: 1100, f1: 60, q: 0.5, a: 0.006, peak: peak * 0.35, rv: 0.55, buf: brown });
    hiss({ t, dur: 0.22, type: "lowpass", f0: 2600, f1: 400, q: 0.5, a: 0.002, peak: peak * 0.1, rv: 0.4 });
  }
  /* a reverse swell: air and weight rising together, cut right where the hit lands */
  function riser({ t = now(), dur = 1.2, peak = 0.05, to = 5000 }) {
    [[pink, peak, 250, to], [brown, peak * 1.6, 80, 520]].forEach(([buf, pk, f0, f1]) => {
      const s = src(buf, true), lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.Q.value = 0.5;
      lp.frequency.setValueAtTime(f0, t); lp.frequency.exponentialRampToValueAtTime(f1, t + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(pk, t + dur); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.07);
      s.connect(lp); lp.connect(g); route(g, 0, 0, t, dur, 0.4);
      s.start(t, Math.random() * 2); s.stop(t + dur + 0.2);
    });
  }
  const clampPan = v => Math.max(-0.8, Math.min(0.8, v || 0));

  /* the flight into the line: a continuous voice that follows the scroll — a deep rumble, air rushing past that
     opens up as the line gets close, a second, darker rumble for tension, and a sub that rises with it */
  function flightVoice() {
    const n1 = src(brown, true), lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 120; lp.Q.value = 0.6;
    const gA = ctx.createGain(); gA.gain.value = 0; n1.connect(lp); lp.connect(gA); gA.connect(out);
    const n2 = src(pink, true), bp = ctx.createBiquadFilter(); bp.type = "lowpass"; bp.frequency.value = 300; bp.Q.value = 0.5;
    const gB = ctx.createGain(); gB.gain.value = 0; n2.connect(bp); bp.connect(gB); gB.connect(out);
    const rvB = ctx.createGain(); rvB.gain.value = 0.45; gB.connect(rvB); rvB.connect(verb);
    const sb = ctx.createOscillator(); sb.type = "sine"; sb.frequency.value = 38;
    const gC = ctx.createGain(); gC.gain.value = 0; sb.connect(gC); gC.connect(out);
    const n3 = src(brown, true), lpD = ctx.createBiquadFilter(); lpD.type = "bandpass"; lpD.frequency.value = 90; lpD.Q.value = 1.2;
    const gD = ctx.createGain(); gD.gain.value = 0; n3.connect(lpD); lpD.connect(gD); gD.connect(out);
    const rvD = ctx.createGain(); rvD.gain.value = 0.5; gD.connect(rvD); rvD.connect(verb);
    n1.start(); n2.start(0, 1.1); sb.start(); n3.start(0, 2.2);
    return { lp, bp, gA, gB, gC, sub: sb, lpD, gD, level: 0, p: -1, at: -1 };
  }

  let lastTick = 0, lastType = 0, airAt = -1;
  const SND = {
    /* ---- UI: tiny and dry ---- */
    tick() {
      const t = now(); if (t - lastTick < 0.05) return; lastTick = t;
      hiss({ t, dur: 0.026, f0: 3800 + Math.random() * 1600, q: 6, a: 0.001, peak: 0.04, rv: 0.04 });
    },
    cut() {                                                     // the razor on the logo: a snip with a low thump
      const t = now();
      hiss({ t, dur: 0.06, type: "highpass", f0: 3000, f1: 6500, q: 0.7, a: 0.001, peak: 0.11, rv: 0.12 });
      sub({ t, f0: 90, f1: 42, dur: 0.5, peak: 0.12, rv: 0.3 });
    },
    whoosh(dir = 1) { woosh({ dur: 0.75, peak: 0.08, open: 2000, low: 100, p0: -0.5 * dir, p1: 0.5 * dir, at: 0.5, air: 0.6, rv: 0.3 }); },
    hit(s = 1) {                                                // arriving: the air opening up, a low settle
      const t = now();
      woosh({ t, dur: 1.5, peak: 0.06 * s, open: 1800, low: 70, p0: 0, p1: 0, at: 0.18, air: 0.4, rv: 0.55 });
      sub({ t, f0: 50, f1: 32, dur: 1.8, peak: 0.16 * s });
    },
    open() { const t = now(); woosh({ t, dur: 0.6, peak: 0.05, open: 2400, low: 110, p0: 0, p1: 0, at: 0.75, air: 0.5, rv: 0.35 }); sub({ t: t + 0.42, f0: 70, f1: 40, dur: 0.6, peak: 0.08 }); },
    close() { woosh({ dur: 0.5, peak: 0.04, open: 2000, low: 110, p0: 0, p1: 0, at: 0.25, air: 0.5, rv: 0.3 }); },
    rewind() {
      const t = now();
      const o = ctx.createOscillator(); o.type = "sawtooth";
      o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(1500, t + 1.15);
      const bq = ctx.createBiquadFilter(); bq.type = "bandpass"; bq.frequency.value = 1300; bq.Q.value = 2.2;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.025, t + 0.08);
      g.gain.setValueAtTime(0.025, t + 1.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
      const lfo = ctx.createOscillator(); lfo.frequency.value = 26;
      const lg = ctx.createGain(); lg.gain.value = 0.012; lfo.connect(lg); lg.connect(g.gain);
      o.connect(bq); bq.connect(g); route(g, 0, 0, t, 1.3, 0.2);
      o.start(t); o.stop(t + 1.35); lfo.start(t); lfo.stop(t + 1.35);
      woosh({ t, dur: 1.3, peak: 0.04, open: 3000, low: 150, p0: 0.4, p1: -0.4, at: 0.7, air: 0.7, rv: 0.3 });
    },
    blip(up = true) { const t = now(); tone({ t, dur: 0.07, f0: up ? 660 : 990, peak: 0.04, rv: 0.2 }); tone({ t: t + 0.075, dur: 0.1, f0: up ? 990 : 660, peak: 0.04, rv: 0.2 }); },
    type() {
      const t = now(); if (t - lastType < 0.04) return; lastType = t;
      hiss({ t, dur: 0.02, f0: 1700 + Math.random() * 2400, q: 4, a: 0.001, peak: 0.028, rv: 0.04 });
    },
    flash() { hiss({ dur: 0.045, f0: 2200 + Math.random() * 600, q: 3, a: 0.001, peak: 0.035, rv: 0.1 }); },

    /* ---- the portal ---- */
    portalIn() {                                                // pulled into the monitor, then the drop on the other side
      const t = now();
      riser({ t, dur: 0.85, peak: 0.045, to: 4200 });
      woosh({ t: t + 0.2, dur: 1.6, peak: 0.1, open: 2600, low: 70, p0: -0.4, p1: 0.4, at: 0.42, air: 0.5, rv: 0.5 });
      impact({ t: t + 0.85, peak: 0.26, tail: 3.0 });
    },
    portalOut() {                                               // the red world closes: a deep pass, then the bass falls away
      const t = now();
      woosh({ t, dur: 1.7, peak: 0.1, open: 2200, low: 70, p0: 0.6, p1: -0.6, at: 0.55, air: 0.45, rv: 0.55 });
      sub({ t: t + 0.85, f0: 52, f1: 28, dur: 3.0, peak: 0.24 });
      hiss({ t: t + 0.85, dur: 1.3, type: "lowpass", f0: 700, f1: 60, q: 0.5, a: 0.02, peak: 0.07, rv: 0.6, buf: brown });
    },
    portalBreath() {                                            // the hero's gate opens: a reverse swell into a soft boom
      const t = now();
      riser({ t, dur: 0.9, peak: 0.04, to: 3800 });
      impact({ t: t + 0.9, peak: 0.18, tail: 2.6 });
    },

    /* ---- the intro: the edit assembling, as a film opening ---- */
    introDrone() {                                              // a dark bed that slowly opens, a sub creeping up, a swell into the hit
      const t = now(), D = 2.75;
      const b = src(brown, true), lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.Q.value = 0.6;
      lp.frequency.setValueAtTime(70, t); lp.frequency.exponentialRampToValueAtTime(380, t + D);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.15, t + D * 0.92); g.gain.exponentialRampToValueAtTime(0.0001, t + D + 0.15);
      b.connect(lp); lp.connect(g); route(g, 0, 0, t, D, 0.4); b.start(t, Math.random() * 2); b.stop(t + D + 0.3);
      tone({ t, dur: D + 0.1, f0: 34, f1: 40, a: D * 0.85, peak: 0.12, rv: 0.2 });
      riser({ t: t + 0.85, dur: D - 0.9, peak: 0.05, to: 5200 });
    },
    introRail(k = 0) { woosh({ dur: 0.75, peak: 0.14, open: 1500, low: 80, p0: -0.75, p1: 0.25 + k * 0.1, at: 0.5, air: 0.35, rv: 0.45 }); },
    introLand(i = 0, pan = 0) {                                 // each clip flies in on a deep whoosh and lands with a low thump
      const t = now(), p = clampPan(pan);
      woosh({ t, dur: 0.5, peak: 0.09, open: 1200, low: 80, p0: clampPan(p - 0.35), p1: p, at: 0.72, air: 0.25, rv: 0.35 });
      sub({ t: t + 0.36, f0: 72, f1: 38, dur: 0.55, peak: 0.07, rv: 0.3 });
    },
    introSweep() { woosh({ dur: 0.95, peak: 0.2, open: 2800, low: 100, p0: -0.8, p1: 0.8, at: 0.55, air: 0.55, rv: 0.45 }); },
    introTick() {},                                             // (the clip flashes stay silent: the sweep carries them)
    introSnap(i = 0) {                                          // the pieces pulled in to the centre, together
      if (i) return;
      const t = now();
      woosh({ t, dur: 0.5, peak: 0.16, open: 2200, low: 80, p0: -0.8, p1: 0, at: 0.74, air: 0.4, rv: 0.4 });
      woosh({ t: t + 0.02, dur: 0.48, peak: 0.16, open: 2200, low: 80, p0: 0.8, p1: 0, at: 0.74, air: 0.4, rv: 0.4 });
    },
    introPark() {                                               // the logo locks: the title hit
      const t = now();
      impact({ t, peak: 0.34, tail: 3.4 });
      /* a dark horn-like weight under it, kept very low and closed so it never buzzes */
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.Q.value = 0.7;
      lp.frequency.setValueAtTime(120, t); lp.frequency.linearRampToValueAtTime(380, t + 0.25); lp.frequency.exponentialRampToValueAtTime(90, t + 3);
      const g = ctx.createGain(); env(g, t, 0.06, 0.06, 3.0);
      lp.connect(g); route(g, 0, 0, t, 3.1, 0.5);
      [41.2, 41.5, 55, 82.4].forEach(f => { const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = f; o.connect(lp); o.start(t); o.stop(t + 3.2); });
      hiss({ t: t + 0.05, dur: 3.0, f0: 4200, f1: 7000, q: 0.5, a: 1.2, peak: 0.006, rv: 0.7 });
    },
    braam() { SND.introPark(); },

    /* ---- the portrait possession: two dry crackles with the flicker, then a dark low hit and a cold air ---- */
    possess() {
      const t = now();
      [0, 0.09].forEach(dt => hiss({ t: t + dt, dur: 0.05, type: "highpass", f0: 2500, f1: 6000, q: 0.6, a: 0.002, peak: 0.045, rv: 0.15 }));
      impact({ t: t + 0.18, peak: 0.24, tail: 2.6 });
      woosh({ t: t + 0.18, dur: 1.6, peak: 0.05, open: 900, low: 60, p0: 0, p1: 0, at: 0.2, air: 0.3, rv: 0.6 });
      hiss({ t: t + 0.3, dur: 1.8, f0: 5000, f1: 8000, q: 0.6, a: 0.5, peak: 0.007, rv: 0.7 });
    },
    flip() { SND.possess(); }
  };

  let raised = false;                                       // the master level is up
  function setOn(v) {
    on = !!v; store.set(on ? "1" : "0");
    if (on && boot()) { session("playback"); resume(); if (!raised) { raised = true; out.gain.setTargetAtTime(VOL, now(), 0.08); } }
    else if (ctx) { raised = false; out.gain.setTargetAtTime(0, now(), 0.05); session("auto"); }
    window.dispatchEvent(new CustomEvent("sa:sound", { detail: { on } }));
  }
  /* browsers only allow audio after a tap, click or key press, so the saved choice resumes on the first one. On an
     iPhone only a finished tap counts (touchend / click), not the moment the finger lands */
  const unlock = () => { if (on && boot()) { session("playback"); resume(); if (!raised) { raised = true; out.gain.setTargetAtTime(VOL, now(), 0.08); } } };
  addEventListener("pointerdown", unlock, { passive: true });
  addEventListener("touchend", unlock, { passive: true });
  addEventListener("click", unlock);
  addEventListener("keydown", unlock);
  /* back from another app or a call (Safari then pauses the sound) */
  document.addEventListener("visibilitychange", () => { if (!document.hidden && on && ctx && ctx.state !== "running") resume(); });

  SA.sfx = {
    get on() { return on; },
    available: !!AC,
    set: setOn,
    toggle() { setOn(!on); if (on) SND.blip(true); },
    play(name, ...args) {
      if (!on || !ctx || !SND[name] || (ctx.state !== "running" && !resuming)) return;
      try { SND[name](...args); } catch (e) {}
    },
    /* every frame: scroll velocity (px/frame) → a faint air everywhere (kept down in the hero, where the flight takes over) */
    scroll(v) {
      if (!on || !ctx || ctx.state !== "running") return;
      /* the levels glide (80-120 ms), so 20 updates a second sound the same as 60 and cost a third */
      if (now() - airAt < 0.045) return; airAt = now();
      const hp = SA.heroP || 0, inHero = hp > 0.002 && hp < 0.995;
      const s = Math.min(1, Math.abs(v) / 60);
      airGain.gain.setTargetAtTime(s > 0.06 ? s * 0.016 * (inHero ? 0.25 : 1) : 0, now(), 0.1);
      airBand.frequency.setTargetAtTime(400 + s * 1800, now(), 0.12);
    },
    /* every frame: hero progress (0..1) and scroll velocity → the flight voice */
    flight(p, v) {
      if (!on || !ctx || ctx.state !== "running" || !fl) return;
      const zone = p > 0.002 && p < 0.995 ? 1 : 0;
      const speed = Math.min(1, Math.abs(v) / 28);
      const target = zone * (0.12 + 0.88 * speed) * (0.35 + 0.65 * Math.min(1, p / 0.7)) * (1 - Math.max(0, (p - 0.9) / 0.1) * 0.7);
      fl.level += (target - fl.level) * (target > fl.level ? 0.12 : 0.03);
      if (fl.level < 0.0005 && target === 0 && fl.p === -2) return;
      const quiet = fl.level < 0.0005 && target === 0, t = now();
      if (!quiet && t - fl.at < 0.045) return;                 // 20 updates a second; each one glides 80-200 ms
      fl.at = t;
      fl.p = quiet ? -2 : p;
      const L = fl.level, pp = p * p;
      fl.gA.gain.setTargetAtTime(L * 0.5, t, 0.08);
      fl.lp.frequency.setTargetAtTime(90 + 480 * pp + 180 * speed, t, 0.15);
      fl.gB.gain.setTargetAtTime(L * 0.06 * (0.3 + 0.7 * p), t, 0.1);
      fl.bp.frequency.setTargetAtTime(400 + 2600 * pp, t, 0.15);
      fl.gC.gain.setTargetAtTime(L * 0.15 * (0.3 + 0.7 * p), t, 0.1);
      fl.sub.frequency.setTargetAtTime(36 + 18 * p, t, 0.2);
      fl.gD.gain.setTargetAtTime(L * 0.25 * (0.2 + 0.8 * p), t, 0.15);
      fl.lpD.frequency.setTargetAtTime(70 + 90 * p, t, 0.2);
    }
  };
})();
