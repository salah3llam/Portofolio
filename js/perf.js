/* SALAH ALLAM® | VISUALS — speed test. Loaded only when the address has ?perf (nothing else ever loads it).
   After you tap Enter it records the intro, then scrolls through the whole page by itself at a steady speed and
   measures every part: the gap between frames (smoothness) and how long the page works on each frame. The results
   are shown on screen and sent to the site's log (/api/log), so they can be read without the phone. */
(() => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const stats = a => {
    if (!a.length) return null;
    const s = a.slice().sort((p, q) => p - q), sum = s.reduce((x, y) => x + y, 0);
    return { n: s.length, avg: +(sum / s.length).toFixed(1), p50: +s[Math.floor(s.length * 0.5)].toFixed(1), p90: +s[Math.floor(s.length * 0.9)].toFixed(1), max: +s[s.length - 1].toFixed(1) };
  };
  /* records frames until stop() says so; next() runs once a frame (the scroll step) */
  const record = (next, stop) => new Promise(res => {
    const gaps = [], busy = []; let last = 0, start = 0;
    const ch = new MessageChannel();
    ch.port1.onmessage = () => busy.push(performance.now() - start);   // runs once the frame has been rendered
    const f = now => {
      if (last) gaps.push(now - last);
      last = now; start = performance.now();
      if (stop(now)) {
        const g = stats(gaps), med = g ? g.p50 : 16.7;
        return res({ gap: g, busy: stats(busy), late: gaps.filter(x => x > med * 1.6).length });
      }
      if (next) next();
      ch.port2.postMessage(0);
      requestAnimationFrame(f);
    };
    requestAnimationFrame(() => requestAnimationFrame(f));
  });
  const waitFor = async (cond, ms) => { const t = performance.now(); while (!cond() && performance.now() - t < ms) await sleep(50); };
  /* in the WebKit test runner on a computer: CPU time and memory of the page's and the graphics processes */
  const sample = async () => { try { return await window.webkit.messageHandlers.mark.postMessage(1); } catch (e) { return null; } };
  const withProc = async job => {
    const a = await sample(), r = await job(), b = await sample();
    if (a && b && r.gap) {
      const n = r.gap.n + 1;
      r.proc = { webMsPerFrame: +((b.webCpu - a.webCpu) / n).toFixed(2), gfxMsPerFrame: +((b.gpuCpu - a.gpuCpu) / n).toFixed(2), webMB: Math.round(b.webMB), gfxMB: Math.round(b.gpuMB) };
    }
    return r;
  };
  const entered = () => document.body.classList.contains("is-entered");

  /* o.autoEnter: press Enter by itself (test runners); otherwise it waits for your tap */
  window.SA_PERF_RUN = async (o = {}) => {
    const step = o.step || 16, out = { dpr: devicePixelRatio, w: innerWidth, h: innerHeight, step, parts: [] };
    if (!entered() && !(window.SA && SA.introStarted)) {
      const enter = document.getElementById("enterBtn");
      if (o.autoEnter) await sleep(o.settle || 1500);
      out.parts.push(["intro (3.6 s)", await withProc(() => new Promise(res => {
        const go = () => { const t0 = performance.now(); record(null, now => now - t0 > 3600).then(res); };
        if (o.autoEnter && enter) { go(); enter.click(); } else addEventListener("sa:intro-start", go, { once: true });
      }))]);
    }
    await waitFor(entered, 60000);
    await sleep(1800);
    const T = {};
    document.querySelectorAll("section[id]").forEach(s => { const r = s.getBoundingClientRect(); T[s.id] = [Math.round(r.top + scrollY), Math.round(r.height)]; });
    const ih = innerHeight, sp = id => Math.max(1, T[id][1] - ih), max = document.documentElement.scrollHeight - ih;
    const hero = T.top[0], heroEnd = hero + sp("top"), pin = T.inside[0], pinS = sp("inside");
    const parts = [
      ["hero: title flies past", hero, hero + sp("top") * 0.5],
      ["hero: into the line + gate", hero + sp("top") * 0.5, heroEnd],
      ["showreel", heroEnd, T.work[0]],
      ["work", T.work[0], pin],
      ["portal: into the monitor", pin, pin + pinS * 0.3],
      ["portal: words", pin + pinS * 0.3, pin + pinS * 0.86],
      ["portal: cut out", pin + pinS * 0.86, pin + pinS],
      ["clients orbit", pin + pinS, T.about[0]],
      ["about", T.about[0], T.services[0]],
      ["services + contact", T.services[0], max]
    ];
    for (const [name, a, b] of parts) {
      let y = Math.round(a);
      window.scrollTo(0, y); await sleep(o.pause || 400);
      out.parts.push([name, await withProc(() => record(() => { y += step; window.scrollTo(0, y); }, () => y >= b))]);
    }
    out.wide = document.documentElement.scrollWidth - innerWidth;
    return out;
  };

  /* on the site (?perf): run after your tap, then show the numbers and send them to the log */
  if (!/[?&]perf/.test(location.search)) return;
  const box = document.createElement("pre");
  box.style.cssText = "position:fixed;left:8px;right:8px;top:8px;z-index:9999;margin:0;padding:10px 12px;background:rgba(0,0,0,.88);color:#fff;font:11px/1.45 ui-monospace,monospace;border:1px solid #FF2E1F;border-radius:6px;white-space:pre-wrap;pointer-events:none";
  box.textContent = "SPEED TEST — tap Enter, then don't touch the screen (about a minute).";
  const show = () => document.body.appendChild(box);
  document.body ? show() : addEventListener("DOMContentLoaded", show);
  SA_PERF_RUN({}).then(r => {
    const f = v => (v == null ? "-" : v);
    box.textContent = `SPEED TEST — done · ${r.w}×${r.h} @${r.dpr} · page ${r.wide > 0 ? r.wide + "px too wide" : "fits the screen"}\n` +
      "part · frame gap avg/p90/max ms · work avg/p90 ms · late\n" +
      r.parts.map(([n, p]) => `${n}: ${f(p.gap?.avg)}/${f(p.gap?.p90)}/${f(p.gap?.max)} · ${f(p.busy?.avg)}/${f(p.busy?.p90)} · ${p.late}/${f(p.gap?.n)}`).join("\n");
    box.style.pointerEvents = "auto";
    const compact = { stage: "perf", ua: navigator.userAgent.slice(0, 120), dpr: r.dpr, w: r.w, h: r.h, wide: r.wide,
      p: r.parts.map(([n, p]) => [n.slice(0, 14), p.gap?.avg, p.gap?.p90, p.gap?.max, p.busy?.avg, p.busy?.p90, p.late, p.gap?.n]) };
    try { navigator.sendBeacon("/api/log", JSON.stringify(compact)); } catch (e) {}
  });
})();
