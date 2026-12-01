/* SALAH ALLAM® | VISUALS — sections
   hero scroll scene · marquee · showreel strip · work bins · the portal ("inside the cut") · clients ·
   experience timeline · services · contact · rewind. All motion runs on the shared loop in core.js. */
(() => {
  const SA = window.SA, D = window.SA_DATA;
  const { $, $$, reduced, fine, clamp, pad2, tc, scroll } = SA;
  const sfx = SA.play;
  const meta = id => D.posters[id] || [540, 960, "#141414"];
  const easeIO = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const expo = t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const visible = (el, margin = "120px") => { const s = { on: false }; new IntersectionObserver(es => (s.on = es[0].isIntersecting), { rootMargin: margin }).observe(el); return s; };
  const imgReady = root => $$("img", root).forEach(img => { const done = () => img.classList.add("ready"); img.complete && img.naturalWidth ? done() : img.addEventListener("load", done, { once: true }); });
  const setText = (el, s) => { if (el._t !== s) el.textContent = el._t = s; };   // only touch the text when it changes

  /* ---------- fit one-line display type to the width ---------- */
  const fitEls = $$(".hero__title, .ftr__big");
  const fit = () => fitEls.forEach(el => {
    el.style.fontSize = "";
    const over = el.scrollWidth / el.clientWidth;
    if (over > 1) el.style.fontSize = parseFloat(getComputedStyle(el).fontSize) / over * 0.99 + "px";
  });
  fit(); addEventListener("resize", fit);
  if (document.fonts) document.fonts.ready.then(fit);

  /* =====================================================================
     HERO — pinned for a beat: scrolling flies the camera through the logo
     ===================================================================== */
  const hero = $("#top"), heroR = SA.range(hero);
  const hTitle = $(".hero__title"), hUi = $("#heroUi");
  const heroTc = $("#heroTc"), heroSplit = $(".hero [data-split]");
  SA.heroP = 0;
  const titleOrigin = () => { hTitle.style.transformOrigin = `50% ${Math.round(innerHeight * 0.5 - hTitle.offsetTop)}px`; };   // the screen's centre
  titleOrigin(); addEventListener("sa:measure", titleOrigin); addEventListener("resize", titleOrigin);
  addEventListener("sa:enter", () => setTimeout(() => heroSplit.classList.add("in"), 120));
  let lastHeroFrame = -1;
  SA.tick(now => {
    const span = Math.max(1, heroR.h - innerHeight);
    const p = reduced ? 0 : clamp((scroll.y - heroR.top) / span);
    SA.heroP = p;
    const through = p > 0.9;                                                 // past the gate: let clicks reach the showreel behind
    if (through !== hero._through) { hero._through = through; hero.classList.toggle("is-through", through); }
    const f = Math.floor(now / 40);
    if (f !== lastHeroFrame && p < 1) { lastHeroFrame = f; heroTc.textContent = tc(f); }
    if (p >= 1 && hero._p === 1) return;
    hero._p = p;
    /* the title sits between you and the logo: as you fly in it grows past you from the vanishing point and blurs */
    const zt = 1 / Math.max(0.18, 1 - 1.25 * p), op = 1 - smooth(0.1, 0.5, p), shown = op > 0.001;
    hTitle.style.visibility = shown ? "" : "hidden";                     // gone once faded, so its big layer is dropped
    hTitle.style.transform = p && shown ? `scale(${zt.toFixed(3)})` : "";
    hTitle.style.opacity = op.toFixed(3);
    hTitle.style.filter = shown && p > 0.02 ? `blur(${Math.min(18, (zt - 1) * 7).toFixed(1)}px)` : "";
    hUi.style.opacity = (1 - smooth(0, 0.3, p)).toFixed(3);
  });

  /* letters lean toward the cursor (variable weight/width) — hero, contact, footer */
  if (fine && !reduced) {
    const groups = $$(".hero__title, .contact__title, .ftr__big").map(el => ({ el, vis: visible(el, "0px"), hot: false }));
    SA.tick(() => {
      groups.forEach(g => {
        if (!g.vis.on) return;
        const r = g.el.getBoundingClientRect();
        const near = SA.mouse.x > r.left - 260 && SA.mouse.x < r.right + 260 && SA.mouse.y > r.top - 260 && SA.mouse.y < r.bottom + 260;
        if (!near && !g.hot) return;
        const chs = $$(".ch", g.el);
        const rects = chs.map(c => c.getBoundingClientRect());
        chs.forEach((ch, i) => {
          const b = rects[i];
          const d = Math.hypot(SA.mouse.x - (b.left + b.width / 2), SA.mouse.y - (b.top + b.height / 2));
          const k = near ? Math.max(0, 1 - d / 260) : 0;
          ch.style.fontVariationSettings = k > 0.001 ? `"wght" ${Math.round(900 - 620 * k)}, "wdth" ${Math.round(112 + 13 * k)}` : "";
          ch.style.translate = k > 0.001 ? `0 ${(-k * 0.08).toFixed(3)}em` : "";
          ch.classList.toggle("hot", k > 0.62);
        });
        g.hot = near;
      });
    });
  }

  /* =====================================================================
     MARQUEE — speed and skew follow how fast you scroll
     ===================================================================== */
  const mq = $("#marquee");
  mq.innerHTML += mq.innerHTML;
  let mqX = 0, mqDir = -1, mqW = 1;
  const mqVis = visible(mq.parentElement);
  const mqMeasure = () => (mqW = Math.max(1, mq.scrollWidth / 2));
  addEventListener("sa:measure", mqMeasure); mqMeasure();
  SA.tick((now, dt) => {
    if (!mqVis.on) return;
    const v = scroll.v;
    if (Math.abs(v) > 1) mqDir = v > 0 ? -1 : 1;
    if (!reduced) mqX += mqDir * (42 + Math.min(Math.abs(v) * 16, 1100)) * dt;
    if (mqX <= -mqW) mqX += mqW; if (mqX > 0) mqX -= mqW;
    mq.style.transform = `translate3d(${mqX.toFixed(1)}px,0,0) skewX(${reduced ? 0 : clamp(-v * 0.22, -9, 9).toFixed(2)}deg)`;
  });

  /* =====================================================================
     CLIPS THAT PLAY AS CUTS — each card cuts between a few real frames of its own video, like an edit.
     Only cards on screen run, and every next shot is decoded before it is cut in, so nothing stutters.
     ===================================================================== */
  /* Images load only when you get near them, so opening the site loads almost nothing: every poster starts as
     data-v="<id>" with no src and gets one when it is about a screen away. The showreel sits under the hero, so
     its posters also wait until the hero is a third of the way open (before that they'd all count as on screen). */
  const imgAttr = id => `data-v="${id}"`;
  const pendingReel = new Set();
  const loadImg = img => {
    if (!img.dataset.v) return;
    img.src = D.poster(img.dataset.v); img.removeAttribute("data-v");
    lazyIO.unobserve(img); pendingReel.delete(img);
    if (img.dataset.reel) watchReel(img);
  };
  const lazyIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    if (e.target.closest("#reel") && (SA.heroP || 0) < 0.3) { pendingReel.add(e.target); return; }
    loadImg(e.target);
  }), { rootMargin: "100% 50%" });
  const lazyIn = root => $$("img[data-v]", root).forEach(img => lazyIO.observe(img));
  /* …and then one at a time, the card nearest the middle of the strip first, so their decodes don't all land on the
     same frame of the flight */
  let reelNextAt = 0, reelDist = null;
  SA.tick(now => {
    if (!pendingReel.size || (SA.heroP || 0) < 0.3 || now < reelNextAt) return;
    let best = null, bd = Infinity;
    pendingReel.forEach(img => { const d = reelDist ? reelDist(img) : 0; if (d < bd) { bd = d; best = img; } });
    loadImg(best); reelNextAt = now + 60;
  });
  const FR = D.frames || {};
  const reels = new Map();
  const reelIO = new IntersectionObserver(es => es.forEach(e => { const s = reels.get(e.target); if (s) s.on = e.isIntersecting; }), { rootMargin: "80px" });
  const watchReel = img => {
    const id = img.dataset.reel;
    if (reduced || !FR[id] || reels.has(img)) return;
    const tcEl = img.closest(".rc,.clip")?.querySelector(".rc__tc,.clip__tc");
    reels.set(img, { img, tcEl, tc0: tcEl ? tcEl.textContent : "", k: 0, at: performance.now() + 500 + Math.random() * 1500, next: null, on: false,
      inReel: !!img.closest("#reel"),
      urls: [D.poster(id)].concat(FR[id].map((_, n) => D.frame(id, n + 1))), times: [null].concat(FR[id]) });
    reelIO.observe(img);
  };
  const unwatchIn = root => reels.forEach((s, img) => { if (root.contains(img)) { reelIO.unobserve(img); reels.delete(img); } });
  /* Every decoded frame costs memory (a 1280×720 frame ≈ 3.7 MB), and iPhones close a tab that holds too many.
     So: the showreel's cards wait until the hero has opened onto them (they sit underneath it until then), only the
     cards on screen cut (up to 8; a phone screen never shows more than about 4, so every visible card still cuts),
     and a card that stops goes back to its poster so its frames can be let go. */
  const MAX_CUTTING = fine ? 8 : 4;
  const park = s => {
    if (!s.k && !s.next) return;
    s.k = 0; s.next = null; s.img.src = s.urls[0];
    if (s.tcEl) s.tcEl.textContent = s.tc0;
    s.at = performance.now() + 600;
  };
  SA.tick(now => {
    if (!reels.size || document.hidden) return;
    const heroOpen = (SA.heroP || 0) > 0.85;
    let live = [];
    reels.forEach(s => { if (s.on && (heroOpen || !s.inReel)) live.push(s); else park(s); });
    if (live.length > MAX_CUTTING) {
      const cx = innerWidth / 2, cy = innerHeight / 2;
      live.forEach(s => { const r = s.img.getBoundingClientRect(); s.d = Math.hypot(r.left + r.width / 2 - cx, r.top + r.height / 2 - cy); });
      live.sort((a, b) => a.d - b.d);
      live.slice(MAX_CUTTING).forEach(park);
      live = live.slice(0, MAX_CUTTING);
    }
    live.forEach(s => {
      if (!s.next) {                                                      // decode the next shot ahead of the cut
        const nx = s.next = { k: (s.k + 1) % s.urls.length, ok: false }, im = new Image();
        im.decoding = "async"; im.src = s.urls[nx.k];
        (im.decode ? im.decode() : Promise.resolve()).then(() => (nx.ok = true), () => { if (s.next === nx) { s.next = null; s.at = now + 5000; } });
        return;
      }
      if (now < s.at || !s.next.ok) return;
      s.k = s.next.k; s.next = null;
      s.img.src = s.urls[s.k];                                            // hard cut…
      s.img.style.animationName = s.img.style.animationName === "shotA" ? "shotB" : "shotA";   // …and the new shot pushes in a touch
      if (s.tcEl) s.tcEl.textContent = s.times[s.k] == null ? s.tc0 : tc(Math.round(s.times[s.k] * 25));
      s.at = now + 780 + Math.random() * 420;
    });
  });
  Promise.resolve().then(() => lazyIn(document));                        // once every section below has built its cards

  /* =====================================================================
     01 SHOWREEL — endless curved film strip (posters; the player opens on click)
     drag to scrub (with inertia) · hover slows · edges jog · J/K/L shuttle
     ===================================================================== */
  const reelItems = [];
  D.categories.forEach(c => c.ids.slice(0, ["events", "products", "teasers"].includes(c.key) ? 3 : 2).forEach((id, i) => reelItems.push({ id, cat: c, n: i + 1 })));
  const stage = $("#stripStage"), strip = $("#strip"), rails = $$(".strip__rail").map(r => { r.innerHTML = "<i></i>"; return r.firstChild; });
  let railX = -1;
  /* the strip shows every clip as a 3:4 frame (the player opens at the real aspect ratio) */
  const STRIP_AR = 3 / 4;
  stage.innerHTML = reelItems.map((it, i) => {
    const m = meta(it.id);
    return `<div class="rc" data-i="${i}" style="aspect-ratio:3/4;--c:${m[2]}">
      <div class="rc__media"><img ${imgAttr(it.id)} data-reel="${it.id}" alt="${it.cat.label} ${pad2(it.n)}" width="${m[0]}" height="${m[1]}" loading="lazy" decoding="async" draggable="false" /></div>
      <div class="rc__tag mono"><span>${it.cat.label}</span><b>${it.cat.code}-${pad2(it.n)}</b></div>
      <div class="rc__tc mono">${tc(i * 25 * 7)}</div>
    </div>`;
  }).join("");
  const cards = $$(".rc", stage);
  imgReady(stage);
  const BASE = -1.1;
  let off = 0, vel = BASE, shuttle = 1, hoverStrip = false, dragS = null, hovered = -1, tiltX = 0, tiltY = 0, enterAt = null;
  const stripVis = visible(strip, "200px");
  stage.addEventListener("pointerenter", () => (hoverStrip = true));
  stage.addEventListener("pointerleave", () => { hoverStrip = false; hovered = -1; });
  stage.addEventListener("pointerdown", e => { dragS = { x: e.clientX, last: e.clientX, moved: 0, v: 0 }; stage.setPointerCapture(e.pointerId); stage.classList.add("dragging"); });
  stage.addEventListener("pointermove", e => {
    if (dragS) { const dx = e.clientX - dragS.last; dragS.last = e.clientX; dragS.moved += Math.abs(dx); dragS.v = dx; off += dx; }
    const c = e.target.closest(".rc"); const h = c ? +c.dataset.i : -1;
    if (h !== hovered && h >= 0 && !dragS) sfx("tick");
    hovered = h;
  });
  const endDrag = e => {
    if (!dragS) return;
    stage.classList.remove("dragging");
    if (dragS.moved < 6 && e.type === "pointerup") {
      const c = document.elementFromPoint(e.clientX, e.clientY)?.closest(".rc");
      if (c) SA.openVideo(reelItems, +c.dataset.i, $(".rc__media", c));
    } else vel = dragS.v;
    dragS = null;
  };
  stage.addEventListener("pointerup", endDrag); stage.addEventListener("pointercancel", endDrag);
  stage.addEventListener("wheel", e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); off -= e.deltaX; } }, { passive: false });
  stage.addEventListener("keydown", e => { if (e.key === "Enter") { const c = e.target.closest(".rc"); if (c) SA.openVideo(reelItems, +c.dataset.i, $(".rc__media", c)); } });
  cards.forEach(c => { c.tabIndex = 0; c.setAttribute("role", "button"); c.setAttribute("aria-label", `Play ${$("img", c).alt}`); });
  addEventListener("keydown", e => {
    if (!stripVis.on || e.target.closest("input,textarea") || !$("#lb").hidden) return;
    const k = e.key.toLowerCase();
    if (k === "l") { shuttle = shuttle > 0 ? Math.min(shuttle * 2, 8) : 1; sfx("tick"); }
    else if (k === "j") { shuttle = shuttle < 0 ? Math.max(shuttle * 2, -8) : -1; sfx("tick"); }
    else if (k === "k") { shuttle = 0; sfx("tick"); }
  });
  if (fine) addEventListener("pointermove", e => {
    if (!stripVis.on) return;
    tiltY = (e.clientX / innerWidth - 0.5) * 2; tiltX = (e.clientY / innerHeight - 0.5) * 2;
  }, { passive: true });
  const hudS = $("#hudShuttle"), hudTc = $("#hudTc");
  let stageW = 1, H = 1, gap = 18, xs = [], ws = [], total = 1, maxW = 1;
  const measureStrip = () => {
    stageW = stage.clientWidth; H = stage.clientHeight; gap = Math.max(12, stageW * 0.012);
    let x = 0; maxW = 0;
    reelItems.forEach((it, i) => { ws[i] = H * STRIP_AR; xs[i] = x; x += ws[i] + gap; maxW = Math.max(maxW, ws[i]); });
    total = x;
  };
  measureStrip(); addEventListener("sa:measure", measureStrip);
  reelDist = img => {                                                    // how far a card is from the middle of the strip
    const i = +img.closest(".rc").dataset.i, x = ((xs[i] + off + maxW) % total + total) % total - maxW;
    return Math.abs(x + ws[i] / 2 - stageW / 2);
  };
  SA.tick(now => {
    if (!stripVis.on) return;
    let tgt = BASE * shuttle;
    if (hoverStrip && !dragS && fine) {
      const r = stage.getBoundingClientRect(), nx = (SA.mouse.x - r.left) / r.width;
      tgt = nx < 0.14 ? (0.14 - nx) / 0.14 * 14 : nx > 0.86 ? -(nx - 0.86) / 0.14 * 14 : BASE * shuttle * 0.12;
    }
    if (!dragS) { vel += (tgt - vel) * 0.05; off += reduced ? 0 : vel; off -= scroll.v * 0.6; }
    const en = enterAt === null ? 0 : (now - enterAt);
    cards.forEach((c, i) => {
      const x = ((xs[i] + off + maxW) % total + total) % total - maxW;
      const center = x + ws[i] / 2 - stageW / 2;
      const t = clamp(center / (stageW * 0.55), -1.6, 1.6);
      let ry = -t * 24, z = -Math.pow(Math.abs(t), 1.7) * 240 + (i === hovered ? 70 : 0), o = Math.abs(t) > 1.45 ? Math.max(0, (1.6 - Math.abs(t)) / 0.15) : 1;
      if (!reduced) {                                                  /* the strip unrolls the first time you reach it */
        const k = expo(clamp((en - Math.abs(t) * 260) / 1100));
        ry += (1 - k) * 75 * (t < 0 ? -1 : 1); z -= (1 - k) * 900; o *= k;
      }
      c.style.transform = `translate3d(${x.toFixed(1)}px,0,${z.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg)`;
      c.style.opacity = o.toFixed(3);
      /* a card you can't see is hidden outright, so the browser can free its layers (an invisible 3D card still
         costs graphics memory, and phones close a tab that holds too much) */
      const hide = o < 0.01;
      if (c._hid !== hide) { c._hid = hide; c.style.visibility = hide ? "hidden" : "visible"; }
      c.classList.toggle("center", Math.abs(center) < ws[i] / 2);
      c.classList.toggle("on", i === hovered);
    });
    stage.classList.toggle("has-hover", hovered >= 0 && !dragS);
    stage.style.transform = `rotateX(${(-tiltX * 4).toFixed(2)}deg) rotateY(${(tiltY * 5).toFixed(2)}deg)`;
    const rx = ((Math.round(off) % 36) + 36) % 36;                     // the holes repeat every 36px
    if (rx !== railX) { railX = rx; rails.forEach(r => (r.style.transform = `translate3d(${rx}px,0,0)`)); }
    const sp = -vel / -BASE;
    setText(hudS, Math.abs(vel) < 0.05 ? "❚❚ Pause" : `${sp >= 0 ? "▶" : "◀"} ${Math.abs(sp).toFixed(1)}×`);
    setText(hudTc, tc(Math.abs(off) / 3));
  });

  /* the showreel waits right behind the hero: the playhead splits into a gate of light, and the film unrolls
     as the gate opens (with a whoosh as you go through) */
  let gateOpen = false;
  SA.tick(() => {
    if (reduced) return;
    const p = SA.heroP;
    if (enterAt === null && p > 0.74) enterAt = performance.now();
    if (!gateOpen && p > 0.7) { gateOpen = true; sfx("portalBreath"); } else if (gateOpen && p < 0.62) gateOpen = false;   // the deep flight itself follows the scroll (sfx.flight)
  });

  /* =====================================================================
     02 WORK — Premiere-style bins + one draggable row of clips at their real aspect ratio
     ===================================================================== */
  const items = [];
  D.categories.forEach(c => c.ids.forEach((id, i) => items.push({ id, cat: c, n: i + 1 })));
  const binsEl = $("#bins"), row = $("#cliprow"), binName = $("#binName"), binCount = $("#binCount"), binTc = $("#binTc"), binProg = $("#binProg");
  const bins = [{ key: "all", label: "All", code: "ALL" }].concat(D.categories.map(c => ({ key: c.key, label: c.label, code: c.code })));
  binsEl.innerHTML = bins.map(b => {
    const n = b.key === "all" ? items.length : items.filter(it => it.cat.key === b.key).length;
    return `<button class="bin" role="tab" type="button" data-k="${b.key}"><i class="bin__ico" aria-hidden="true"></i><span class="bin__label">${b.label}</span><span class="bin__code mono">${pad2(n)}</span></button>`;
  }).join("");
  let current = [];
  function renderBin(key, withSound) {
    $$(".bin", binsEl).forEach(b => { const on = b.dataset.k === key; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
    current = key === "all" ? items : items.filter(it => it.cat.key === key);
    unwatchIn(row);
    binName.textContent = (bins.find(b => b.key === key) || bins[0]).label;
    binCount.textContent = `${current.length} clips`;
    row.innerHTML = current.map((it, i) => {
      const m = meta(it.id);
      return `<article class="clip" data-i="${i}" style="aspect-ratio:${m[0]}/${m[1]};--ar:${(m[0] / m[1]).toFixed(4)};--c:${m[2]};--d:${Math.min(i, 9) * 45}ms">
        <div class="clip__media"><img ${imgAttr(it.id)} data-reel="${it.id}" alt="" width="${m[0]}" height="${m[1]}" loading="lazy" decoding="async" draggable="false" /></div>
        <span class="clip__tc mono">${tc(i * 25 * 9 + 50)}</span>
        <div class="clip__meta mono"><span>${it.cat.label}</span><b>${it.cat.code}-${pad2(it.n)}</b></div>
        <button class="clip__hit" type="button" aria-label="Play ${it.cat.label} ${pad2(it.n)}"></button>
      </article>`;
    }).join("");
    imgReady(row);
    lazyIn(row);
    row.scrollLeft = 0;
    updateRow();
    $$(".clip.far", row).forEach(c => (c.style.animationName = "none"));   // only the clips you can see fly in
    row.classList.remove("enter"); void row.offsetWidth; row.classList.add("enter");
    if (withSound) sfx("whoosh", 1);
  }
  binsEl.addEventListener("click", e => { const b = e.target.closest(".bin"); if (b && !b.classList.contains("on")) renderBin(b.dataset.k, true); });
  let rd = null, rowV = 0, rowPointer = "";
  row.addEventListener("pointerdown", e => { rowPointer = e.pointerType; if (e.pointerType === "touch") return; rd = { x: e.clientX, last: e.clientX, moved: 0 }; row.setPointerCapture(e.pointerId); row.classList.add("dragging"); rowV = 0; });
  row.addEventListener("pointermove", e => {
    if (rd) { const dx = e.clientX - rd.last; rd.last = e.clientX; rd.moved += Math.abs(dx); rowV = dx; row.scrollLeft -= dx; return; }
    const c = e.target.closest(".clip"); if (!c || !fine || reduced) return;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    c.style.setProperty("--hy", `${(x * 14).toFixed(2)}deg`); c.style.setProperty("--hx", `${(-y * 12).toFixed(2)}deg`);
    c.style.setProperty("--mx", `${(-x * 14).toFixed(1)}px`); c.style.setProperty("--my", `${(-y * 14).toFixed(1)}px`);
  });
  row.addEventListener("pointerout", e => { const c = e.target.closest(".clip"); if (c && !c.contains(e.relatedTarget)) ["--hy", "--hx", "--mx", "--my"].forEach(p => c.style.removeProperty(p)); });
  const rowUp = e => {
    if (!rd) return; row.classList.remove("dragging");
    if (rd.moved < 6) { const c = document.elementFromPoint(e.clientX, e.clientY)?.closest(".clip"); if (c) SA.openVideo(current, +c.dataset.i, $(".clip__media", c)); }
    else (function glide() { if (Math.abs(rowV) < 0.5) return; row.scrollLeft -= rowV; rowV *= 0.93; requestAnimationFrame(glide); })();
    rd = null;
  };
  row.addEventListener("pointerup", rowUp); row.addEventListener("pointercancel", () => { rd = null; row.classList.remove("dragging"); });
  /* a tap (or Enter on the keyboard) opens the clip; a mouse click already opened it on pointerup. iPhone's Safari
     sends a tap as a plain click with no pointer type, so the tap is recognised by the pointerdown before it */
  row.addEventListener("click", e => {
    if (e.detail === 0 || e.pointerType === "touch" || rowPointer === "touch" || !rowPointer) { const c = e.target.closest(".clip"); if (c) SA.openVideo(current, +c.dataset.i, $(".clip__media", c)); }
  });
  $("#binPrev").addEventListener("click", () => { row.scrollBy({ left: -row.clientWidth * 0.8, behavior: "smooth" }); sfx("whoosh", -1); });
  $("#binNext").addEventListener("click", () => { row.scrollBy({ left: row.clientWidth * 0.8, behavior: "smooth" }); sfx("whoosh", 1); });
  /* the clips curve away as they move off-centre. Only the clips in view (or next to it) sit in 3D; the rest lie flat
     (.far) until the row brings them near, a few hundred pixels before they show — a clip in 3D is a graphics layer
     of its own, and a bin of 74 in 3D held most of the page's memory */
  const thaw = new Set();
  function updateRow() {
    const max = row.scrollWidth - row.clientWidth, p = max > 0 ? row.scrollLeft / max : 0;
    binProg.style.transform = `scaleX(${Math.max(0.04, p)})`;
    setText(binTc, tc(row.scrollLeft / 4));
    const r = row.getBoundingClientRect(), clips = $$(".clip", row);
    const ts = clips.map(c => { const cr = c.getBoundingClientRect(); return ((cr.left + cr.width / 2) - (r.left + r.width / 2)) / r.width; });   // read all, then write
    clips.forEach((c, i) => {
      const t = ts[i], far = Math.abs(t) > 1.5;
      if (far !== c._far) {
        c._far = far; c.classList.toggle("far", far);
        if (!far) { c.style.transition = "none"; thaw.add(c); }          // straight into its tilt, no easing in from flat
      }
      if (!far) c.style.setProperty("--ry", `${(-t * 10).toFixed(2)}deg`);
    });
    if (thaw.size) requestAnimationFrame(() => { thaw.forEach(c => (c.style.transition = "")); thaw.clear(); });
  }
  row.addEventListener("scroll", () => requestAnimationFrame(updateRow), { passive: true });
  addEventListener("resize", updateRow);
  renderBin("all");

  /* =====================================================================
     03 INSIDE THE CUT — scroll into the monitor, travel through a red world, cut back out
     ===================================================================== */
  const portal = $("#inside"), pR = SA.range(portal), pin = $("#portalPin"), mon = $("#portalMonitor"), world = $("#portalWorld"),
    floor = $("#worldFloor"), pIntro = $(".portal__intro"), feed = $("#portalFeed"), pTc = $("#portalTc"), wTc = $("#worldTc");
  /* each line types itself out as it comes at you, then gets razor-cut in two as it passes */
  const GLYPH = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%/<>";
  const splitTyping = el => {
    const chars = []; let num = null;
    const walk = (node, into) => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { into.appendChild(document.createTextNode(" ")); return; }
          const w = document.createElement("span"); w.className = "ww";
          [...part].forEach(c => { const sp = document.createElement("span"); sp.className = "wc"; sp.textContent = c; sp.dataset.c = c; w.appendChild(sp); chars.push(sp); });
          into.appendChild(w);
        });
      } else if (n.nodeType === 1) {
        if (n.hasAttribute("data-count")) { const b = n.cloneNode(true); into.appendChild(b); num = { el: b, to: +n.dataset.count, len: String(n.dataset.count).length }; return; }
        const c = n.cloneNode(false); into.appendChild(c); walk(n, c);
      }
    });
    const original = el.innerHTML;
    const a = document.createElement("span"); a.className = "wl wl--a";
    walk(el, a);
    el.innerHTML = ""; el.appendChild(a);
    el.insertAdjacentHTML("beforeend", `<span class="wl wl--b" aria-hidden="true">${original}</span>`);
    return { chars, num, a, b: el.lastElementChild };
  };
  const words = $$(".world__w", world).map(el => Object.assign({ el, x: +el.dataset.x, y: +el.dataset.y, z: +el.dataset.z, n: -1, cut: false }, reduced ? { chars: [] } : splitTyping(el)));
  floor.innerHTML = `<i class="world__grid"></i>`;                       // the grid moves as one layer (see .world__grid)
  const grid = floor.firstChild;
  let gridY = -1;
  /* the monitor plays a teaser: fast cuts through the best shots of the work, in a rhythm that builds and breathes.
     Real frames, each decoded before it cuts in; it only runs while the monitor is on screen */
  feed.innerHTML = `<img alt="" decoding="async" /><i class="portal__flash"></i>`;
  const feedImg = $("img", feed), feedFlash = $(".portal__flash", feed);
  const shotUrl = k => (/-\d$/.test(k) ? D.frame(k.slice(0, -2), k.slice(-1)) : D.poster(k));
  const RHYTHM = [0.55, 0.45, 0.4, 0.34, 0.3, 0.26, 0.24, 0.22, 0.22, 0.26, 0.3, 0.5];
  let tzList = null, tzI = -1, tzAt = 0, tzNext = null, tzBeat = 0;
  const tzPrep = () => {
    const nx = tzNext = { k: (tzI + 1) % tzList.length, ok: false }, im = new Image();
    im.decoding = "async"; im.src = shotUrl(tzList[nx.k]);
    (im.decode ? im.decode() : Promise.resolve()).then(() => (nx.ok = true), () => (nx.ok = true));
  };
  const teaser = (now, on) => {
    if (!on) return;
    if (!tzList) {
      tzList = D.teaser || [];
      if (!tzList.length) tzList = Object.keys(D.posters).slice(0, 8);
    }
    if (!tzNext) return tzPrep();
    if (now < tzAt || !tzNext.ok) return;
    tzI = tzNext.k; feedImg.src = shotUrl(tzList[tzI]);
    feedImg.style.animationName = feedImg.style.animationName === "shotA" ? "shotB" : "shotA";
    tzBeat++; tzAt = now + RHYTHM[tzBeat % RHYTHM.length] * 1000;
    if (tzBeat % RHYTHM.length === 0) feedFlash.style.animationName = feedFlash.style.animationName === "tzFlashA" ? "tzFlashB" : "tzFlashA";
    tzPrep();
  };
  const portalVis = visible(portal, "300px");
  let mr = { x: 0, y: 0, w: 1, h: 1 }, crossedIn = false, crossedOut = false, wasStatic = null;
  const measurePortal = () => { mr = { x: mon.offsetLeft, y: mon.offsetTop, w: mon.offsetWidth, h: mon.offsetHeight }; };
  addEventListener("sa:measure", measurePortal); measurePortal();
  const lerp = (a, b, t) => a + (b - a) * t;
  SA.tick(now => {
    const isStatic = reduced;
    if (isStatic !== wasStatic) { portal.classList.toggle("is-static", isStatic); wasStatic = isStatic; }
    if (isStatic) { if (!feedImg.src) feedImg.src = shotUrl((D.teaser || [Object.keys(D.posters)[0]])[0]); return; }
    if (!portalVis.on) return;
    const p = clamp((scroll.y - pR.top) / Math.max(1, pR.h - innerHeight));
    const vw = pin.clientWidth, vh = pin.clientHeight;
    const enter = easeIO(clamp((p - 0.077) / 0.215));          // go into the monitor
    const inside = clamp((p - 0.25) / 0.603);                   // travel through the red world, one line at a time
    const out = easeIO(clamp((p - 0.87) / 0.11));               // cut back out
    /* the monitor grows until its screen is the whole viewport */
    const cover = Math.max(vw / mr.w, vh / mr.h) * 1.02;
    const s = lerp(1, cover, enter);
    const cx = lerp(0, vw / 2 - (mr.x + mr.w / 2), enter), cy = lerp(0, vh / 2 - (mr.y + mr.h / 2), enter);
    const mx = fine ? (SA.mouse.x / innerWidth - 0.5) : 0, my = fine ? (SA.mouse.y / innerHeight - 0.5) : 0;
    const rest = 1 - enter;
    mon.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0) scale(${s.toFixed(4)}) rotateX(${(-my * 10 * rest).toFixed(2)}deg) rotateY(${(mx * 14 * rest + 8 * rest).toFixed(2)}deg)`;
    mon.style.opacity = enter < 0.98 ? 1 : 0;
    pIntro.style.opacity = (1 - clamp(enter * 1.8)).toFixed(3);
    pIntro.style.transform = `translate3d(${(-enter * 10).toFixed(2)}vw,0,0)`;
    /* the red world lives "inside" the monitor: clip it to the monitor's screen until we're through */
    const L = mr.x + mr.w / 2 + cx - (mr.w * s) / 2, T = mr.y + mr.h / 2 + cy - (mr.h * s) / 2;
    let iL = Math.max(0, L), iT = Math.max(0, T), iR = Math.max(0, vw - (L + mr.w * s)), iB = Math.max(0, vh - (T + mr.h * s));
    if (out > 0) { const half = vw / 2 - 1; iL = lerp(0, half, out); iR = lerp(0, half, out); iT = iB = 0; }
    world.style.clipPath = `inset(${iT.toFixed(1)}px ${iR.toFixed(1)}px ${iB.toFixed(1)}px ${iL.toFixed(1)}px round ${((1 - enter) * 8).toFixed(1)}px)`;
    const wo = smooth(0.12, 0.5, enter) * (1 - smooth(0.92, 1, out));
    world.style.opacity = wo.toFixed(3);
    const wShow = wo > 0.001;                                            // hidden while it can't be seen, so its layers are let go
    if (wShow !== world._show) { world._show = wShow; world.style.visibility = wShow ? "visible" : "hidden"; }
    world.classList.toggle("is-cutting", out > 0 && out < 1);
    teaser(now, enter < 0.98);
    if (out > 0.35 && SA.showClients) SA.showClients();                // the red world closes onto "Trusted by"
    /* travel: words come at you out of the depth and pass by */
    /* lines sit 1700 apart: one types, holds, gets cut and is gone before the next one starts (a short beat of empty red between) */
    const camZ = inside * 11500;
    words.forEach(w => {
      const rel = w.z + camZ;
      const on = rel > -1060 && rel < 250;
      w.el.style.visibility = on ? "inherit" : "hidden";                // inherit: hidden along with the world
      if (!on) return;
      w.el.style.transform = `translate3d(calc(-50% + ${w.x}vw), calc(-50% + ${w.y}vh), ${rel.toFixed(0)}px)`;
      w.el.style.opacity = (1 - smooth(120, 240, rel)).toFixed(3);
      /* typing: far away the line is just a cursor; it types itself once the line before it has been cut away */
      const k = clamp((rel + 1000) / 420);
      const n = Math.min(w.chars.length, Math.floor(k * (w.chars.length + 0.999)));
      if (n !== w.n) {
        if (n > w.n && w.n >= 0) sfx("type");
        w.chars.forEach((c, i) => {
          c.classList.toggle("h", i > n);
          c.classList.toggle("cur", i === n && n < w.chars.length);
          if (i !== n && c.textContent !== c.dataset.c) c.textContent = c.dataset.c;
        });
        w.n = n;
      }
      if (n < w.chars.length && w.chars[n]) w.chars[n].textContent = GLYPH[(Math.random() * GLYPH.length) | 0];
      /* numbers roll like a counter as they approach */
      if (w.num) {
        w.num.el.style.visibility = k > 0 ? "" : "hidden";
        w.num.el.textContent = String(Math.round(w.num.to * easeOut(k))).padStart(w.num.len, "0");
      }
      /* passing: the line is cut in two and the halves slide apart */
      const ck = smooth(-90, 210, rel);
      if (ck > 0) {
        if (!w.cut) { w.cut = true; w.el.classList.add("is-cut"); sfx("flash"); }
        w.a.style.transform = `translate3d(${(-ck * 10).toFixed(2)}vw,${(-ck * 0.25).toFixed(3)}em,0)`;
        w.b.style.transform = `translate3d(${(ck * 10).toFixed(2)}vw,${(ck * 0.25).toFixed(3)}em,0)`;
      } else if (w.cut) { w.cut = false; w.el.classList.remove("is-cut"); w.a.style.transform = w.b.style.transform = ""; }
    });
    const gy = Math.round(camZ * 0.35) % 90;                             // the grid repeats every 90px
    if (gy !== gridY) { gridY = gy; grid.style.transform = `translate3d(0,${gy}px,0)`; }
    setText(pTc, tc(p * 900)); setText(wTc, tc(inside * 1500));
    /* sound marks the doorways (both directions) */
    if (!crossedIn && enter > 0.55) { crossedIn = true; sfx("portalIn"); }
    else if (crossedIn && enter < 0.45) { crossedIn = false; sfx("portalOut"); }
    if (!crossedOut && out > 0.3) { crossedOut = true; sfx("portalOut"); }
    else if (crossedOut && out < 0.2) { crossedOut = false; sfx("portalIn"); }
    portal.classList.toggle("is-live", p > 0 && p < 1);
  });

  /* =====================================================================
     04 CLIENTS — the brands orbit "Trusted by" in 3D. The biggest names ride the inner ring and come out of the
     depth first when the portal closes onto the section; the logo passing in front lights up and gets a caption.
     Hovering a logo stops its ring; dragging (or scrolling) spins the rings. With reduced motion, or without 3D
     support, the brands sit on a flat wall of tiles instead.
     ===================================================================== */
  const clientsSec = $("#clients"), wall = $("#wall"), TAU = Math.PI * 2;
  const orbitOn = !reduced && !!(window.CSS && CSS.supports && CSS.supports("transform-style", "preserve-3d"));
  /* the counts follow the list */
  const more = Math.max(0, 250 - D.clients.length);
  const headCount = $(".clients .sec-head > .mono:last-child"), moreEl = $(".wall__more span");
  if (headCount) headCount.textContent = `[ ${D.clients.length} of 250+ brands ]`;
  if (moreEl) moreEl.textContent = `+ ${more} more brands`;
  /* even out the logos so every brand carries about the same visual weight: wide wordmarks get less height than square
     marks, and thin, airy marks get more room than solid ones ("ink" = how much of its box a logo fills, read once from
     its alpha). Returns the logo's width as a share of a reference width (a wall tile, or the orbit's unit). */
  const inkOf = img => {
    try {
      const w = 96, h = Math.max(6, Math.round(w * img.naturalHeight / img.naturalWidth));
      const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
      const cx = cv.getContext("2d", { willReadFrequently: true }); cx.drawImage(img, 0, 0, w, h);
      const px = cx.getImageData(0, 0, w, h).data; let a = 0;
      for (let k = 3; k < px.length; k += 4) a += px[k];
      return a / (255 * w * h) || 0.28;
    } catch (e) { return 0.28; }
  };
  const logoShare = img => {
    const r = img.naturalWidth / img.naturalHeight || 1;
    const area = 0.084 * clamp(Math.sqrt(0.28 / inkOf(img)), 0.7, 1.6);  // the logo's box, as a share of width²
    const h = Math.min(Math.sqrt(area / r), 0.36);                         // tall marks stop here
    return Math.min(h * r, 0.74);                                           // wide marks stop at 74% of the width
  };
  /* the logos load only when the clients section is about a screen and a half away (not with the page) */
  let logosNear = false; const logoQueue = [];
  new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); logosNear = true; logoQueue.splice(0).forEach(go => go()); } }, { rootMargin: "150% 0px" }).observe(clientsSec);
  /* a logo is decoded off the main thread, then measured and placed — two a frame, so 36 arriving together (that
     happens while you travel through the portal) don't stall a frame */
  const logoReady = [];
  SA.tick(() => { for (let k = 0; k < 2 && logoReady.length; k++) logoReady.shift()(); });
  const loadLogo = (c, done) => {
    if (c.logo === false) return;
    const tryExt = exts => {
      if (!exts.length) return;
      const img = new Image(); img.alt = c.name; img.decoding = "async"; img.draggable = false;
      img.onload = () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(() => logoReady.push(() => done(img)));
      img.onerror = () => tryExt(exts.slice(1));
      img.src = `assets/clients/${c.slug}.${exts[0]}`;
    };
    const go = () => tryExt(["png", "svg"]);
    if (logosNear) go(); else logoQueue.push(go);
  };
  /* "Trusted by" types itself as the portal closes onto it */
  const cTitle = $(".clients h2"), cChars = [];
  if (!reduced) {
    const split = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
          const w = document.createElement("span"); w.className = "ww";
          [...part].forEach(ch => { const c = document.createElement("span"); c.className = "wc h"; c.textContent = ch; c.dataset.c = ch; w.appendChild(c); cChars.push(c); });
          frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) split(n);
    });
    split(cTitle);
  }
  let clientsShown = false, onShow = () => {};
  SA.showClients = () => {
    if (clientsShown) return; clientsShown = true;
    clientsSec.classList.add("is-shown"); onShow();
    cChars.forEach((c, i) => setTimeout(() => {
      c.classList.remove("h"); c.classList.add("cur"); c.textContent = GLYPH[(Math.random() * GLYPH.length) | 0]; sfx("type");
      setTimeout(() => { c.textContent = c.dataset.c; c.classList.remove("cur"); }, 75);
    }, 80 + i * 60));
  };
  /* opened below the portal (a reload, a jump from the menu)? reveal as soon as the section is uncovered */
  const offClientsWatch = SA.tick(() => {
    if (clientsShown) { offClientsWatch(); return; }
    const cr = clientsSec.getBoundingClientRect();
    if (cr.top > innerHeight * 0.7 || cr.bottom < innerHeight * 0.3) return;
    if (!portal || portal.getBoundingClientRect().bottom < innerHeight * 0.55) SA.showClients();
  });

  if (orbitOn) {
    clientsSec.classList.add("is-orbit");
    const oStage = document.createElement("div"); oStage.className = "orbit";
    oStage.innerHTML = `<div class="orbit__glow"></div><svg class="orbit__paths" aria-hidden="true"></svg>
      <div class="orbit__world"><ul class="orbit__list" aria-label="Clients"></ul></div>
      <p class="orbit__cap mono" aria-hidden="true"><b></b><span></span></p>`;
    wall.replaceWith(oStage);
    const oWorld = $(".orbit__world", oStage), oList = $(".orbit__list", oStage), oPaths = $(".orbit__paths", oStage);
    const oCap = $(".orbit__cap", oStage), capNum = $("b", oCap), capTxt = $("span", oCap);
    cTitle.classList.add("orbit__title"); oWorld.prepend(cTitle);
    const capName = c => (c.ar && c.sub ? c.sub : c.name);
    /* each logo is laid out at the largest size it ever shows (KM = the perspective's biggest magnification, at the
       front of the outer ring) and only ever scaled down from there, so it stays sharp at every size and the browser
       can keep its drawing instead of redrawing it as it changes size every frame */
    let U = 0, KM = 1, hovered = null;
    const sizeItem = it => {
      if (!U) return;
      if (it.img) it.img.style.width = `${(it.share * U * KM).toFixed(1)}px`;
      else it.face.firstChild.style.fontSize = `${(U * (it.c.ar ? 0.1 : 0.085) * KM).toFixed(1)}px`;
    };
    const oItems = D.clients.map((c, i) => {
      const li = document.createElement("li"); li.className = "orbit__it";
      const face = document.createElement("div"); face.className = "orbit__face";
      const name = document.createElement("span"); name.className = `orbit__name${c.ar ? " ar" : ""}`; name.textContent = c.name;
      face.appendChild(name); li.appendChild(face); oList.appendChild(li);
      const it = { c, i, li, face, share: 0.5, img: null, ring: i < 12 ? 0 : 1, pe: true };
      loadLogo(c, img => { it.share = logoShare(img); it.img = img; face.replaceChildren(img); sizeItem(it); });
      li.addEventListener("pointerenter", () => { if (fine) hovered = it; });
      li.addEventListener("pointerleave", () => { if (hovered === it) hovered = null; });
      return it;
    });

    /* two tilted rings: the 12 biggest names inside, everyone else outside (slower, as orbits go) */
    const oRings = [{ ang: 0, push: 0, hold: 0, items: [] }, { ang: 0, push: 0, hold: 0, items: [] }];
    let W = 0, H = 0, P = 2000, CY = 0;
    const oLayout = () => {
      W = oStage.clientWidth; H = oStage.clientHeight;
      if (!W || !H) return;
      const m = W < 820, Wf = Math.min(W, 1900);
      P = clamp(Wf * (m ? 2.8 : 1.4), 1000, 3200);
      U = clamp(Wf * (m ? 0.28 : 0.14), 90, 205);
      CY = H * (m ? 0.44 : 0.46);
      oStage.style.setProperty("--cy", `${CY.toFixed(1)}px`);           // (the camera P looks from here; see the tick)
      const spec = [
        { from: 0, to: 12, R: Wf * (m ? 0.5 : 0.34), tilt: m ? 17 : 11, w: TAU / 70 },
        { from: 12, to: oItems.length, R: Wf * (m ? 0.88 : 0.435), tilt: m ? 25 : 16.5, w: TAU / 125 }
      ];
      /* on short screens flatten the rings, so the front logos never run into the caption */
      const frontY = g => { const t = g.tilt * Math.PI / 180; return g.R * Math.sin(t) * P / (P - g.R * Math.cos(t)); };
      const k = clamp((H - CY - U * 0.42 - 44) / frontY(spec[1]), 0.4, 1);
      spec.forEach((g, n) => Object.assign(oRings[n], { items: oItems.slice(g.from, g.to), R: g.R, tilt: g.tilt * k * Math.PI / 180, w: g.w }));
      KM = Math.max(...oRings.map(g => P / (P - g.R * Math.cos(g.tilt))));
      oItems.forEach(sizeItem);
      /* faint dotted orbit paths, projected with the same camera */
      oPaths.setAttribute("viewBox", `0 0 ${W} ${H}`);
      oPaths.innerHTML = oRings.map(g => {
        let d = "";
        for (let s = 0; s <= 120; s++) {
          const a = s / 120 * TAU, zr = g.R * Math.cos(a), z = zr * Math.cos(g.tilt), f = P / (P - z);
          d += `${s ? "L" : "M"}${(W / 2 + g.R * Math.sin(a) * f).toFixed(1)},${(CY + zr * Math.sin(g.tilt) * f).toFixed(1)}`;
        }
        return `<path d="${d}"/>`;
      }).join("");
    };

    /* the logo in front (or under the cursor) lights up and is captioned */
    let capFor = null;
    const setCap = it => {
      if (it === capFor) return;
      if (capFor) capFor.li.classList.remove("on");
      capFor = it; oCap.classList.toggle("on", !!it);
      if (!it) return;
      it.li.classList.add("on");
      capNum.textContent = pad2(it.i + 1); capTxt.textContent = `${capName(it.c)} — ${it.c.tag}`;
      if (oCap.animate) oCap.animate([{ opacity: 0, transform: "translate(-50%,6px)" }, { opacity: 0.9, transform: "translate(-50%,0)" }], { duration: 420, easing: "cubic-bezier(.16,1,.3,1)" });
    };

    /* drag to spin (the front logos follow the pointer), with a little inertia on release */
    let dragX = null, dragT = 0;
    oStage.addEventListener("pointerdown", e => { if (e.button === 0) { dragX = e.clientX; dragT = performance.now(); } });
    addEventListener("pointermove", e => {
      if (dragX === null) return;
      const t = performance.now(), dx = e.clientX - dragX, dts = Math.max(0.008, (t - dragT) / 1000);
      dragX = e.clientX; dragT = t;
      oRings.forEach(g => { if (!g.R) return; g.ang -= dx / g.R; g.push = clamp((-dx / g.R) / dts * 0.5, -2.5, 2.5); });
    }, { passive: true });
    const endDrag = () => (dragX = null);
    addEventListener("pointerup", endDrag); addEventListener("pointercancel", endDrag);

    /* the reveal: every brand flies in out of the depth, biggest names first, while the rings swirl into place */
    const LAND = 2.4, ease3 = t => 1 - Math.pow(1 - clamp(t), 3);
    let revealAt = null, lastNow = 0;
    onShow = () => { if (!W) oLayout(); revealAt = performance.now(); oRings.forEach(g => (g.ang = -(g.w || 0) * LAND)); };
    const oVis = visible(oStage, "60px");
    addEventListener("resize", () => (W = 0));
    SA.tick(now => {
      const dt = lastNow ? Math.min(0.05, (now - lastNow) / 1000) : 0.016; lastNow = now;
      if (!oVis.on) return;
      if (!W) { oLayout(); if (!W) return; }
      if (revealAt === null) return;                                     // still under the portal: nothing to draw yet
      const tr = (now - revealAt) / 1000;
      const swirl = 1.15 * Math.exp(-1.5 * tr);
      let auto = null, best = -2;
      oRings.forEach((g, k) => {
        g.hold += ((dragX !== null || (hovered && hovered.ring === k) ? 1 : 0) - g.hold) * Math.min(1, dt * 5);
        if (dragX === null) g.push = clamp(g.push + scroll.v * 0.00022, -2.5, 2.5) * Math.exp(-dt * 2.2);
        g.ang += (g.w * (1 - g.hold) + (dragX === null ? g.push : 0)) * dt;
        const n = g.items.length, sT = Math.sin(g.tilt), cT = Math.cos(g.tilt), spin = g.ang - swirl;
        g.items.forEach((it, j) => {
          const a = j * TAU / n - spin, s = Math.sin(a), c = Math.cos(a), zr = g.R * c;
          const e = ease3((tr - 0.15 - it.i * 0.035) / 1.35), f = 0.12 + 0.88 * e;
          /* bright in front, fading and shrinking a little as they swing round the sides, faint behind the title */
          const o = (0.05 + 0.95 * Math.pow((c + 1) / 2, 3)) * clamp(e * 1.7);
          /* the camera's perspective, worked out here (a logo at depth z shows k times its size, k times as far
             from the centre) instead of by the browser's 3D: the same picture without a 3D scene to sort and
             composite every frame, which was most of the orbit's cost */
          const z = zr * cT * e - (1 - e) * 2800, kp = P / (P - z);
          it.z = z;
          it.li.style.transform = `translate3d(${(g.R * s * f * kp).toFixed(1)}px,${(zr * sT * f * kp).toFixed(1)}px,0) scale(${((1 - 0.16 * s * s) * kp / KM).toFixed(4)})`;
          it.li.style.opacity = o.toFixed(3);
          const pe = o > 0.3; if (pe !== it.pe) { it.pe = pe; it.li.style.pointerEvents = pe ? "" : "none"; }
          if (k === 0 && e > 0.98 && c > best) { best = c; auto = it; }
        });
      });
      /* nearer logos in front of farther ones, and the ones behind the centre behind the title (z-index 0) */
      const order = oItems.slice().sort((p, q) => p.z - q.z), back = order.reduce((nb, it) => nb + (it.z < 0 ? 1 : 0), 0);
      order.forEach((it, i) => { const zi = i < back ? i - back : i - back + 1; if (it.zi !== zi) { it.zi = zi; it.li.style.zIndex = zi; } });
      setCap(hovered || (best > 0.97 ? auto : null));
    });
  } else {
    /* the flat wall: tiles flip in from the centre out, then light up around the cursor */
    wall.innerHTML = D.clients.map((c, i) => `
      <div class="tile${c.ar ? " ar" : ""}" data-i="${i}">
        <i class="tile__c"></i><i class="tile__c"></i><i class="tile__c"></i><i class="tile__c"></i>
        <div class="tile__logo"><span class="tile__name">${c.name}</span>${c.sub ? `<small>${c.sub}</small>` : ""}</div>
        <span class="tile__idx mono">C-${pad2(i + 1)}</span>
        <span class="tile__tag mono">${c.tag}</span>
      </div>`).join("");
    const tiles = $$(".tile", wall);
    /* a quiet filler completes the last row on any column count */
    const fill = document.createElement("div"); fill.className = "wall__fill mono"; fill.textContent = `+ ${more} more`;
    const cols = () => (innerWidth <= 820 ? 3 : 5);
    const fillRow = () => { const n = cols(), rem = D.clients.length % n;
      if (!rem) { fill.remove(); return; } fill.style.gridColumn = `span ${n - rem}`; if (!fill.isConnected) wall.appendChild(fill); };
    fillRow(); addEventListener("resize", fillRow);
    const stagger = () => { const n = cols(), cc = (n - 1) / 2, rr = (Math.ceil(tiles.length / n) - 1) / 2; tiles.forEach((t, i) => t.style.setProperty("--d", `${Math.round(Math.hypot(i % n - cc, Math.floor(i / n) - rr) * 70)}ms`)); };
    stagger(); addEventListener("resize", stagger);
    onShow = () => wall.classList.add("in");
    if (reduced) SA.reveal(wall);
    D.clients.forEach((c, i) => loadLogo(c, img => {
      img.style.setProperty("--lw", logoShare(img).toFixed(4)); img.classList.add("sized");
      const holder = $(".tile__logo", tiles[i]); holder.innerHTML = ""; holder.appendChild(img); tiles[i].classList.add("has-logo");
    }));
    const wallVis = visible(wall);
    if (fine && !reduced) {
      SA.tick(() => {
        if (!wallVis.on) return;
        tiles.forEach(t => {
          const r = t.getBoundingClientRect();
          const d = Math.hypot(SA.mouse.x - (r.left + r.width / 2), SA.mouse.y - (r.top + r.height / 2));
          const f = Math.max(0, 1 - d / 420);
          t.style.setProperty("--lit", (0.22 + 0.78 * f * f).toFixed(3));
          if (SA.mouse.x > r.left && SA.mouse.x < r.right && SA.mouse.y > r.top && SA.mouse.y < r.bottom) {
            const x = (SA.mouse.x - r.left) / r.width - 0.5, y = (SA.mouse.y - r.top) / r.height - 0.5;
            t.style.transform = `perspective(700px) rotateX(${(-y * 12).toFixed(2)}deg) rotateY(${(x * 12).toFixed(2)}deg)`;
          } else if (t.style.transform) t.style.transform = "";
        });
      });
    } else {
      setInterval(() => { if (!wallVis.on) return; tiles.forEach(t => t.classList.remove("auto")); tiles[(Math.random() * tiles.length) | 0].classList.add("auto"); }, 1100);
    }
  }

  /* =====================================================================
     05 ABOUT — experience as an edit timeline (scrub it with the mouse)
     ===================================================================== */
  const START = new Date(2022, 0, 1), END = new Date(2027, 0, 1), NOW = new Date();
  const pos = d => ((d - START) / (END - START)) * 100;
  const jobs = [
    { name: "Osama Zitoon", from: new Date(2022, 5), to: null },
    { name: "Camouflé Marketing", from: new Date(2022, 8), to: null },
    { name: "Why Not Media", from: new Date(2025, 1), to: new Date(2026, 3) },
    { name: "YM11 Solutions", from: new Date(2026, 3), to: null }
  ];
  const mfmt = d => d.toLocaleDateString("en-GB", { month: "short", year: "numeric" }).toUpperCase();
  $("#tlRuler").innerHTML = [2022, 2023, 2024, 2025, 2026].map(y => `<span style="left:${pos(new Date(y, 0, 1))}%">${y}</span>`).join("");
  $("#tlTracks").innerHTML = jobs.map((j, i) => {
    const l = pos(j.from), r = pos(j.to || NOW);
    return `<div class="tl__track"><div class="tl__lab">V${jobs.length - i}</div><div class="tl__lane">
      <div class="tl__clip ${j.to ? "" : "live"}" data-from="${+j.from}" data-to="${+(j.to || NOW)}" style="left:${l}%;width:${r - l}%;transition-delay:${i * 150}ms">
        <b>${j.name}</b><small>${mfmt(j.from)} — ${j.to ? mfmt(j.to) : "PRESENT"}</small></div></div></div>`;
  }).join("");
  const tlEl = $("#timeline"), ph = $("#tlPlayhead"), phLab = $("span", ph), tlClips = $$(".tl__clip");
  let scrubbing = false, lastMonth = "";
  const placePlayhead = (date, label) => {
    const lane = $(".tl__lane"); if (!lane) return;
    const tl = tlEl.getBoundingClientRect(), lr = lane.getBoundingClientRect(), x = lr.left - tl.left + lr.width * pos(date) / 100;
    ph.style.left = `${x}px`;
    ph.classList.toggle("end", x > tl.width - 34);                      // at the right edge the label sits left of the line
    phLab.textContent = label;
    tlClips.forEach(c => c.classList.toggle("active", +c.dataset.from <= +date && +date <= +c.dataset.to));
  };
  ph.style.left = "0px";
  /* a clip too short for its name (on phones) shows the name just before it, in the empty part of its lane */
  const fitLabels = () => tlClips.forEach(c => { c.classList.remove("out"); c.classList.toggle("out", $("b", c).scrollWidth > c.clientWidth - 16); });
  fitLabels(); if (document.fonts) document.fonts.ready.then(fitLabels);
  addEventListener("resize", fitLabels);
  SA.reveal(tlEl);
  new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { placePlayhead(NOW, "NOW"); o.disconnect(); } }), { threshold: 0.3 }).observe(tlEl);
  tlEl.addEventListener("pointermove", e => {
    const lane = $(".tl__lane").getBoundingClientRect();
    const p = (e.clientX - lane.left) / lane.width; if (p < 0 || p > 1) return;
    scrubbing = true; ph.classList.add("scrub");
    const d = new Date(+START + p * (END - START)), label = d > NOW ? "NOW" : mfmt(d);
    placePlayhead(d > NOW ? NOW : d, label);
    if (label !== lastMonth) { lastMonth = label; sfx("flash"); }
  });
  tlEl.addEventListener("pointerleave", () => { scrubbing = false; ph.classList.remove("scrub"); placePlayhead(NOW, "NOW"); });
  addEventListener("resize", () => { if (tlEl.classList.contains("in") && !scrubbing) placePlayhead(NOW, "NOW"); });

  /* the portrait frame leans with the cursor */
  const pw = $("#portraitWrap");
  if (fine && !reduced) {
    let pr = null;
    pw.addEventListener("pointerenter", () => (pr = pw.getBoundingClientRect()));
    pw.addEventListener("pointermove", e => { if (!pr) return; const x = (e.clientX - pr.left) / pr.width - 0.5, y = (e.clientY - pr.top) / pr.height - 0.5; pw.style.setProperty("--ty", `${(x * 6).toFixed(2)}deg`); pw.style.setProperty("--tx", `${(-y * 5).toFixed(2)}deg`); });
    pw.addEventListener("pointerleave", () => { pr = null; pw.style.removeProperty("--ty"); pw.style.removeProperty("--tx"); });
  }

  /* =====================================================================
     06 SERVICES — every row demonstrates itself
     ===================================================================== */
  const rows = $$(".svc li");
  const draw = [
    (c, w, h, t, ink, acc) => {
      const off2 = (t * 38) % 190;
      [[0.08, [52, 30, 74, 34]], [0.40, [34, 66, 28, 62]], [0.72, [80, 40, 40, 30]]].forEach(([yy, lens], k) => {
        let x = -off2 - k * 23;
        for (let i = 0; x < w; i++) { const l = lens[i % 4]; c.fillStyle = ink; c.globalAlpha = (i + k) % 2 ? 0.85 : 0.45; c.fillRect(x, yy * h, l - 3, h * 0.2); x += l; }
      });
      c.globalAlpha = 1; c.fillStyle = acc; c.fillRect(w * 0.5, 0, 2, h);
    },
    (c, w, h, t, ink, acc) => {
      const P = u => { const v = 1 - u; return [10 + (w - 20) * (3 * v * v * u * 0.65 + 3 * v * u * u * 0.35 + u * u * u), h - 10 - (h - 20) * (3 * v * u * u + u * u * u)]; };
      c.strokeStyle = ink; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i <= 60; i++) { const [x, y] = P(i / 60); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
      const dia = (x, y, s, f) => { c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.fillStyle = f; c.fillRect(-s / 2, -s / 2, s, s); c.restore(); };
      dia(...P(0), 8, ink); dia(...P(1), 8, ink);
      dia(...P(Math.min(1, (t * 0.55) % 1.25)), 12, acc);
    },
    (c, w, h, t, ink) => {
      const R = Math.min(h * 0.38, w / 8);
      ["Shadow", "Mid", "High"].forEach((label, i) => {
        const x = w * (0.2 + i * 0.3), y = h * 0.44;
        const g = c.createConicGradient(0, x, y);
        ["#ff4d3d", "#ffd23d", "#4dff7a", "#3de0ff", "#5a5dff", "#ff4de1", "#ff4d3d"].forEach((col, k) => g.addColorStop(k / 6, col));
        c.strokeStyle = g; c.lineWidth = 4; c.beginPath(); c.arc(x, y, R, 0, 7); c.stroke();
        const px = x + Math.cos(t * 0.9 + i * 2.1) * R * 0.45, py = y + Math.sin(t * 1.3 + i) * R * 0.45;
        c.strokeStyle = ink; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.lineTo(px, py); c.stroke();
        c.fillStyle = ink; c.beginPath(); c.arc(px, py, 3.5, 0, 7); c.fill();
        c.font = "9px JetBrains Mono, monospace"; c.textAlign = "center"; c.fillText(label.toUpperCase(), x, h - 3);
      });
    },
    (c, w, h, t, ink, acc) => {
      const n = Math.floor(w / 5);
      for (let i = 0; i < n; i++) {
        const s = i * 0.31 + t * 4.2, beat = Math.pow(Math.max(0, Math.sin(s * 0.42)), 10);
        const a = (0.1 + Math.abs(Math.sin(s) * Math.sin(s * 0.37 + 1.3)) * 0.55 + beat * 0.4) * (h - 6);
        c.fillStyle = beat > 0.5 ? acc : ink; c.fillRect(i * 5, (h - a) / 2, 2.5, a);
      }
    },
    (c, w, h, t, ink, acc) => {
      c.strokeStyle = ink; c.lineWidth = 1.5;
      const L = 14; [[4, 4, 1, 1], [w - 4, 4, -1, 1], [4, h - 4, 1, -1], [w - 4, h - 4, -1, -1]].forEach(([x, y, sx, sy]) => { c.beginPath(); c.moveTo(x + L * sx, y); c.lineTo(x, y); c.lineTo(x, y + L * sy); c.stroke(); });
      if (t % 1 < 0.6) { c.fillStyle = acc; c.beginPath(); c.arc(22, h * 0.34, 5, 0, 7); c.fill(); }
      c.fillStyle = ink; c.font = "11px JetBrains Mono, monospace"; c.textAlign = "left"; c.fillText("LIVE  " + tc(t * 25), 34, h * 0.34 + 4);
      const p = (t * 0.28) % 1.2; c.globalAlpha = 0.3; c.fillRect(18, h * 0.64, w - 36, 4); c.globalAlpha = 1; c.fillRect(18, h * 0.64, (w - 36) * Math.min(1, p), 4);
      c.font = "9px JetBrains Mono, monospace"; c.fillText(p >= 1 ? "DELIVERED ✓" : "SAME-DAY EXPORT", 18, h * 0.64 + 18);
    }
  ];
  const services = rows.map((li, i) => {
    const cv = document.createElement("canvas"); cv.className = "svc__viz"; cv.setAttribute("aria-hidden", "true");
    li.insertBefore(cv, $("p", li));
    li.style.setProperty("--i", i);
    const s = { li, cv, ctx: cv.getContext("2d"), fn: draw[i % draw.length], vis: false, hot: false, t: 1.7 + i };
    li.addEventListener("pointerenter", () => (s.hot = true));
    li.addEventListener("pointerleave", () => (s.hot = false));
    return s;
  });
  SA.reveal($(".svc"));
  const sio = new IntersectionObserver(es => es.forEach(e => { const s = services.find(x => x.li === e.target); s.vis = e.isIntersecting; }));
  services.forEach(s => sio.observe(s.li));
  SA.tick((now, dt) => {
    services.forEach(s => {
      if (!s.vis) return;
      const dpr = Math.min(devicePixelRatio || 1, 2), w = s.cv.clientWidth, h = s.cv.clientHeight;
      if (!w) return;
      if (s.cv.width !== Math.round(w * dpr)) { s.cv.width = Math.round(w * dpr); s.cv.height = Math.round(h * dpr); }
      if (!reduced) s.t += dt * (s.hot ? 1 : 0.28);
      const c = s.ctx; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h); c.globalAlpha = 1;
      s.fn(c, w, h, s.t, s.hot ? "#0a0a0a" : "#6e6d69", s.hot ? "#fff" : "#FF2E1F");
    });
  });

  /* =====================================================================
     07 CONTACT + FOOTER
     ===================================================================== */
  $("#copyEmail").addEventListener("click", async () => {
    const s = $("#copyState");
    try { await navigator.clipboard.writeText(D.contact.email); s.textContent = "Copied ✓"; sfx("blip", true); } catch (e) { s.textContent = "Select & copy"; }
    setTimeout(() => (s.textContent = "Copy"), 1800);
  });
  /* back to top = a tape rewind */
  const rw = $("#rw"), rwTc = $("#rwTc");
  $("#rewindBtn").addEventListener("click", () => {
    sfx("rewind");
    if (reduced) { SA.scrollTo(0, { immediate: true }); return; }
    const y0 = scroll.y, t1 = performance.now(), dur = 1500;
    rw.classList.add("on");
    SA.scrollTo(0, { duration: dur / 1000 });
    const stop = SA.tick(now => {
      const k = clamp((now - t1) / dur);
      rwTc.textContent = tc((1 - k) * y0 / 6);
      if (k >= 1) { stop(); rw.classList.remove("on"); }
    });
  });

  SA.measure();
})();
