/* SALAH ALLAM® | VISUALS — core
   one shared animation loop · smooth scroll (Lenis on desktop, native on touch) · intro gate · cursor ·
   reveals · header · timeline dock · lightbox. Everything respects prefers-reduced-motion. */
(() => {
  const SA = (window.SA = window.SA || {});
  const D = window.SA_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const pad2 = n => String(n).padStart(2, "0");
  const tc = f => { f = Math.max(0, Math.floor(f)); return [Math.floor(f / 90000), Math.floor(f / 1500) % 60, Math.floor(f / 25) % 60, f % 25].map(pad2).join(":"); };
  const sfx = (n, ...a) => SA.sfx && SA.sfx.play(n, ...a);
  Object.assign(SA, { $, $$, reduced, fine, clamp, pad2, tc, play: sfx });
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  scrollTo(0, 0);

  /* ---------------- one loop for the whole site ---------------- */
  const subs = new Set();
  SA.tick = fn => { subs.add(fn); return () => subs.delete(fn); };
  let last = performance.now(), lenis = null;
  const scroll = (SA.scroll = { y: 0, v: 0, dir: 1, max: 1 });
  let prevY = scrollY;
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (lenis) lenis.raf(now);
    const y = scrollY, v = y - prevY; prevY = y;
    scroll.v += (v - scroll.v) * 0.3;
    if (Math.abs(v) > 0.5) scroll.dir = v > 0 ? 1 : -1;
    scroll.y = y;
    if (SA.sfx) { SA.sfx.scroll(scroll.v); SA.sfx.flight(SA.heroP || 0, scroll.v); }
    subs.forEach(fn => fn(now, dt));
  }
  requestAnimationFrame(loop);

  /* ---------------- smooth scroll ---------------- */
  let locked = false;
  SA.initSmooth = () => {
    if (lenis || reduced || !fine || !window.Lenis) return;
    lenis = SA.lenis = new window.Lenis({ lerp: 0.095, wheelMultiplier: 0.95, smoothWheel: true });
    document.documentElement.classList.add("smooth-on");
    if (locked) lenis.stop();
  };
  if (window.Lenis) SA.initSmooth();
  SA.lock = on => {
    locked = on;
    document.documentElement.classList.toggle("is-locked", on);
    if (lenis) on ? lenis.stop() : lenis.start();
  };
  SA.scrollTo = (target, o = {}) => {
    const y = typeof target === "number" ? target : target.getBoundingClientRect().top + scrollY - (o.offset || 0);
    if (lenis) lenis.scrollTo(y, { duration: o.duration || 1.5, easing: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), immediate: !!o.immediate, force: true });
    else scrollTo({ top: y, behavior: reduced || o.immediate ? "instant" : "smooth" });
  };

  /* cached document positions, so nothing reads layout every frame */
  const ranges = new Map();
  /* AVIF (sharper and lighter images) when the browser can show it; posters fall back to JPEG */
  SA.imgExt = "";
  /* ?noavif = temporary test switch: JPEG posters, no AVIF at all */
  SA.avif = /[?&]noavif/.test(location.search) ? Promise.resolve(false) : new Promise(res => { const i = new Image(); i.onload = () => res(i.naturalWidth > 0); i.onerror = () => res(false); i.src = "data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAAD5bWV0YQAAAAAAAAAvaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAFBpY3R1cmVIYW5kbGVyAAAAAA5waXRtAAAAAAABAAAAHmlsb2MAAAAARAAAAQABAAAAAQAAASEAAAAdAAAAKGlpbmYAAAAAAAEAAAAaaW5mZQIAAAAAAQAAYXYwMUNvbG9yAAAAAGppcHJwAAAAS2lwY28AAAAUaXNwZQAAAAAAAAAQAAAAEAAAABBwaXhpAAAAAAMICAgAAAAMYXYxQ4EADAAAAAATY29scm5jbHgAAgACAAIAAAAAF2lwbWEAAAAAAAAAAQABBAECgwQAAAAlbWRhdAoKAgAABUz/xq+QBDIPEACXgBBAggAAEABcExAp"; });

  SA.range = el => {
    if (!ranges.has(el)) ranges.set(el, { top: 0, h: 1 });
    return ranges.get(el);
  };
  const measure = () => {
    scroll.max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    ranges.forEach((r, el) => { const b = el.getBoundingClientRect(); r.top = b.top + scrollY; r.h = b.height; });
    window.dispatchEvent(new Event("sa:measure"));
  };
  SA.measure = measure;
  addEventListener("resize", () => requestAnimationFrame(measure));
  addEventListener("load", measure);
  if (window.ResizeObserver) new ResizeObserver(() => requestAnimationFrame(measure)).observe(document.body);
  if (document.fonts) document.fonts.ready.then(measure);

  /* in-page links glide (and whoosh) */
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute("href"); if (id.length < 2) return;
    const el = $(id); if (!el) return;
    e.preventDefault();
    document.body.classList.remove("menu-open");
    SA.scrollTo(id === "#top" ? 0 : el);
    sfx("whoosh", el.getBoundingClientRect().top < 0 ? -1 : 1);
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    setTimeout(() => el.focus({ preventScroll: true }), 900);
  });

  /* ---------------- contact data ---------------- */
  $$(".js-ig").forEach(a => (a.href = D.contact.instagram));
  $$(".js-in").forEach(a => (a.href = D.contact.linkedin));
  const mailto = `mailto:${D.contact.email}?subject=New%20project%20with%20SALAH%20ALLAM%C2%AE`;
  $$(".js-mail").forEach(a => (a.href = mailto));
  /* start a project: WhatsApp with a ready message (falls back to email until a number is set), Instagram DM */
  const wa = String(D.contact.whatsapp || "").replace(/\D/g, "");
  $$(".js-wa").forEach(a => {
    if (wa) a.href = `https://wa.me/${wa}?text=${encodeURIComponent("Hi Salah, I'd like to start a project with you.")}`;
    else { a.href = mailto; a.removeAttribute("target"); a.textContent = "Start a project →"; }
  });
  $$(".js-igdm").forEach(a => (a.href = D.contact.instagramDm || D.contact.instagram));
  $$(".js-email").forEach(e => (e.textContent = D.contact.email));
  $("#year").textContent = new Date().getFullYear();

  /* ---------------- sound toggles (header + intro) ---------------- */
  const soundBtn = $("#soundBtn"), chip = $("#enterSound");
  const syncSound = on => {
    soundBtn.setAttribute("aria-pressed", on); soundBtn.setAttribute("aria-label", on ? "Sound on" : "Sound off");
    document.documentElement.classList.toggle("sound-on", on);
  };
  syncSound(!!(SA.sfx && SA.sfx.on));
  addEventListener("sa:sound", e => syncSound(e.detail.on));
  soundBtn.addEventListener("click", () => SA.sfx && SA.sfx.toggle());
  if (!SA.sfx || !SA.sfx.available) { soundBtn.hidden = true; chip.hidden = true; }
  let chipOn = (() => { try { return localStorage.getItem("sa-sound") !== "0"; } catch (e) { return true; } })();
  const syncChip = () => { chip.setAttribute("aria-pressed", chipOn); chip.querySelector("b").textContent = chipOn ? "On" : "Off"; };
  syncChip();
  chip.addEventListener("click", e => { e.stopPropagation(); chipOn = !chipOn; syncChip(); });

  /* ---------------- intro: you enter, then the edit assembles the logo (with sound) and the site opens ----------------
     Browsers only allow sound after a click, so the click comes first and the assembly plays after it. */
  const seen = (() => { try { return sessionStorage.getItem("sa-seen") === "1"; } catch (e) { return false; } })();
  SA.introQuick = seen || reduced;
  const intro = $("#intro"), enterBtn = $("#enterBtn"), introTc = $("#introTc"), introSeq = $("#introSeq");
  let entered = false, ready = false, started = false;
  SA.lock(true);
  const t0 = performance.now();
  const stopIntroTc = SA.tick(now => { introTc.textContent = tc((now - t0) / 40); });
  SA.enter = withSound => {
    if (entered) return; entered = true;
    if (window.SA_LOG) SA_LOG("site-open");                            // temporary diagnostics
    try { sessionStorage.setItem("sa-seen", "1"); } catch (e) {}
    if (withSound != null && SA.sfx) SA.sfx.set(withSound);
    sfx("hit", 0.35);                                        // after the title hit: just air and a low settle
    document.body.classList.remove("is-gate");
    document.body.classList.add("is-entered");
    SA.lock(false);
    stopIntroTc();
    window.dispatchEvent(new Event("sa:enter"));
    setTimeout(() => { document.body.classList.remove("is-intro"); intro.remove(); measure(); }, 1300);
  };
  const start = withSound => {
    if (started) return; started = true; SA.introStarted = true;
    if (window.SA_LOG) SA_LOG("enter-tapped");                         // temporary diagnostics
    if (withSound != null && SA.sfx) SA.sfx.set(withSound);
    document.body.classList.remove("is-gate");
    introSeq.textContent = "SEQ 01 — Assembling";
    window.dispatchEvent(new Event("sa:intro-start"));
    if (ready) SA.enter(null);
    else setTimeout(() => window.dispatchEvent(new Event("sa:intro-ready")), 7000);   // safety net if the 3D never reports in
  };
  addEventListener("sa:intro-ready", () => {
    if (ready) return; ready = true;
    introSeq.textContent = "SEQ 01 — Ready";
    if (started) SA.enter(null);
  });
  enterBtn.addEventListener("click", e => { e.stopPropagation(); start(chipOn); });
  intro.addEventListener("click", () => { if (!started) start(chipOn); else if (!ready) window.dispatchEvent(new Event("sa:intro-skip")); });
  addEventListener("keydown", e => {
    if (entered) return;
    if (!started) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); start(chipOn); } return; }
    if (!ready) window.dispatchEvent(new Event("sa:intro-skip"));
  });
  if (SA.introQuick) start(null);
  else {
    document.body.classList.add("is-gate");
    introSeq.textContent = "SEQ 01 — Standby";
    requestAnimationFrame(() => enterBtn.focus({ preventScroll: true }));
  }

  /* ---------------- cursor: ring + dot, stretches with speed, labels over media ---------------- */
  const mouse = (SA.mouse = { x: innerWidth / 2, y: innerHeight / 2, active: false });
  if (fine) {
    const ring = $("#cursor"), dot = $("#cursorDot"), lab = $("#cursorLabel"), spot = $("#spot");
    let rx = mouse.x, ry = mouse.y, sx = mouse.x, sy = mouse.y, hoverEl = null;
    addEventListener("pointermove", e => {
      mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true;
      dot.style.transform = `translate3d(${mouse.x}px,${mouse.y}px,0)`;
    }, { passive: true });
    document.addEventListener("pointerleave", () => document.documentElement.classList.add("cursor-out"));
    document.addEventListener("pointerenter", () => document.documentElement.classList.remove("cursor-out"));
    document.addEventListener("pointerover", e => {
      const l = e.target.closest("[data-cursor]"), h = e.target.closest("a,button,[data-hover],.tile,.clip,.rc");
      ring.classList.toggle("is-label", !!l && !h);
      lab.textContent = l && !h ? l.dataset.cursor : "";
      const hl = h && h.closest(".clip,.rc");
      if (hl) { ring.classList.add("is-label"); lab.textContent = "Play"; }
      ring.classList.toggle("is-hover", !!h && !hl);
      if (h && h !== hoverEl) sfx("tick");
      hoverEl = h;
    });
    SA.tick((now, dt) => {
      const k = 1 - Math.exp(-dt * 22), ks = 1 - Math.exp(-dt * 6);
      const vx = (mouse.x - rx) * k, vy = (mouse.y - ry) * k;
      rx += vx; ry += vy; sx += (mouse.x - sx) * ks; sy += (mouse.y - sy) * ks;
      const sp = Math.min(Math.hypot(vx, vy), 30) / 30;
      const stretch = ring.classList.contains("is-label") || reduced ? "" : ` rotate(${Math.atan2(vy, vx)}rad) scale(${1 + sp * 0.5},${1 - sp * 0.28})`;
      ring.style.transform = `translate3d(${rx}px,${ry}px,0)${stretch}`;
      spot.style.transform = `translate3d(${sx}px,${sy}px,0)`;
    });
    /* magnetic controls */
    $$("[data-magnetic]").forEach(el => {
      let r = null;
      el.addEventListener("pointerenter", () => { r = el.getBoundingClientRect(); });
      el.addEventListener("pointermove", e => { if (!r || reduced) return; el.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.3}px ${(e.clientY - r.top - r.height / 2) * 0.4}px`; });
      el.addEventListener("pointerleave", () => { r = null; el.style.translate = ""; });
    });
    /* mono labels decode on hover */
    const GL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/%+<>";
    const scramble = el => {
      if (el._scr || reduced) return;
      const txt = el.dataset.text || (el.dataset.text = el.textContent);
      if (!el.getAttribute("aria-label")) el.setAttribute("aria-label", txt.trim());
      el._scr = true; let f = 0; const total = 14 + txt.length;
      (function step() {
        f++;
        const done = (f / total) * txt.length * 1.2;
        el.textContent = [...txt].map((c, i) => (c === " " || i < done ? c : GL[(Math.random() * GL.length) | 0])).join("");
        if (f < total) requestAnimationFrame(step); else { el.textContent = txt; el._scr = false; }
      })();
    };
    document.addEventListener("pointerover", e => {
      const s = e.target.closest("[data-scramble]");
      if (s && !(e.relatedTarget && s.contains(e.relatedTarget))) scramble(s);
    });
  }

  /* ---------------- click anywhere = a razor CUT ---------------- */
  let cutN = 0;
  SA.cutFx = (x, y) => {
    sfx("cut");
    if (reduced) return;
    const l = document.createElement("div"); l.className = "cutfx"; l.style.left = x + "px";
    l.innerHTML = `<span class="mono" style="top:${y}px">CUT ${pad2(++cutN)} · ${tc(performance.now() / 40)}</span>`;
    document.body.appendChild(l); setTimeout(() => l.remove(), 900);
  };
  addEventListener("pointerdown", e => {
    if (e.button !== 0 || !entered) return;
    if (e.target.closest("a,button,input,textarea,.lb,.strip__stage,.cliprow,#heroCanvas,.about__portrait,.dock,.tile,.svc li,.tl,.intro")) return;
    SA.cutFx(e.clientX, e.clientY);
  });

  /* ---------------- reveals ---------------- */
  /* a wipe starts fully clipped, which browsers count as invisible — so those are watched through their parent */
  const proxy = new Map();
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    (proxy.get(e.target) || [e.target]).forEach(el => el.classList.add("in"));
    io.unobserve(e.target);
  }), { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });
  SA.reveal = el => {
    if (el.dataset.reveal === "wipe" && el.parentElement) {
      const p = el.parentElement;
      proxy.set(p, (proxy.get(p) || []).concat(el));
      io.observe(p);
    } else io.observe(el);
  };
  $$("[data-reveal]").forEach(SA.reveal);
  $$("[data-stagger]").forEach(el => { [...el.children].forEach((c, i) => c.style.setProperty("--i", i)); SA.reveal(el); });
  /* section titles cut in word by word */
  $$("[data-words]").forEach(h => {
    let n = 0;
    h.innerHTML = [...h.childNodes].map(node => node.textContent.trim().split(/\s+/).filter(Boolean)
      .map(w => `<span class="tw"><span style="--wd:${n++ * 80}ms">${node.nodeName === "EM" ? `<em>${w}</em>` : w}</span></span>`).join(" ")).join(" ");
    SA.reveal(h);
  });
  /* big display lines split into letters */
  $$("[data-split]").forEach(el => {
    el.innerHTML = [...el.textContent].map((c, i) => `<span class="chw"><span class="ch" style="--d:${i * 32}ms">${c === " " || c === " " ? "&nbsp;" : c}</span></span>`).join("");
  });
  $$(".contact [data-split], .ftr [data-split]").forEach(SA.reveal);

  /* ---------------- header ---------------- */
  const hdr = $("#hdr"), navLinks = $$(".hdr__nav a");
  let lastY = 0;
  SA.tick(() => {
    const y = scroll.y;
    hdr.classList.toggle("solid", y > 40);
    if (!document.body.classList.contains("menu-open")) {
      if (y > lastY + 6 && y > innerHeight * 0.8) hdr.classList.add("away");
      else if (y < lastY - 6 || y <= innerHeight * 0.8) hdr.classList.remove("away");
    }
    lastY = y;
  });
  hdr.addEventListener("focusin", () => hdr.classList.remove("away"));
  const menuBtn = $("#menuBtn");
  menuBtn.addEventListener("click", () => {
    const open = document.body.classList.toggle("menu-open");
    menuBtn.setAttribute("aria-expanded", open);
    SA.lock(open);
    sfx("whoosh", open ? 1 : -1);
  });
  $$("#mnav a[href^='#']").forEach(a => a.addEventListener("click", () => { menuBtn.setAttribute("aria-expanded", false); SA.lock(false); }));
  const clocks = [$("#clock"), $("#clock2")];
  const clock = () => {
    const t = new Date().toLocaleTimeString("en-GB", { timeZone: "Africa/Cairo", hour: "2-digit", minute: "2-digit" });
    clocks.forEach(c => c && (c.textContent = t + " GMT+2"));
  };
  clock(); setInterval(clock, 15000);

  /* ---------------- the page is a timeline: scrub it from the dock ---------------- */
  const marks = [["#top", "Intro"], ["#reel", "Reel"], ["#work", "Work"], ["#inside", "Inside"], ["#clients", "Clients"], ["#about", "About"], ["#services", "Services"], ["#contact", "Contact"]]
    .map(([sel, label]) => ({ el: $(sel), sel, label })).filter(m => m.el);
  marks.forEach(m => SA.range(m.el));
  const dock = document.createElement("nav");
  dock.className = "dock mono"; dock.setAttribute("aria-label", "Page timeline");
  dock.innerHTML = `<span class="dock__name" aria-hidden="true">Intro</span>
    <div class="dock__track"><span class="dock__fill" aria-hidden="true"></span>
      ${marks.map((m, i) => `<button type="button" class="dock__mark" data-i="${i}" aria-label="Go to ${m.label}"><span>${m.label}</span></button>`).join("")}
      <span class="dock__head" aria-hidden="true"></span></div>
    <span class="dock__tc" aria-hidden="true">00:00:00:00</span>`;
  document.body.appendChild(dock);
  const track = $(".dock__track", dock), fill = $(".dock__fill", dock), head = $(".dock__head", dock),
    dName = $(".dock__name", dock), dTc = $(".dock__tc", dock), mBtns = $$(".dock__mark", dock);
  const placeMarks = () => mBtns.forEach((b, i) => (b.style.left = `${clamp(SA.range(marks[i].el).top / scroll.max) * 100}%`));
  addEventListener("sa:measure", placeMarks);
  let scrub = null;
  const toRatio = x => { const r = track.getBoundingClientRect(); return clamp((x - r.left) / r.width); };
  track.addEventListener("pointerdown", e => { const b = e.target.closest(".dock__mark"); scrub = { x: e.clientX, moved: false, mark: b ? +b.dataset.i : -1 }; track.setPointerCapture(e.pointerId); e.stopPropagation(); });
  track.addEventListener("pointermove", e => {
    if (!scrub) return;
    if (Math.abs(e.clientX - scrub.x) > 4) scrub.moved = true;
    if (scrub.moved) SA.scrollTo(toRatio(e.clientX) * scroll.max, { immediate: true });
  });
  track.addEventListener("pointerup", e => {
    if (!scrub) return;
    if (!scrub.moved) { SA.scrollTo(scrub.mark >= 0 ? SA.range(marks[scrub.mark].el).top : toRatio(e.clientX) * scroll.max); sfx("whoosh", 1); }
    scrub = null;
  });
  track.addEventListener("pointercancel", () => (scrub = null));
  mBtns.forEach((b, i) => b.addEventListener("click", e => { if (e.detail === 0) SA.scrollTo(SA.range(marks[i].el).top); }));
  const navFor = { "#reel": "#work", "#work": "#work", "#inside": "#work", "#clients": "#work", "#about": "#about", "#services": "#about", "#contact": "#contact" };
  let curMark = -1;
  SA.tick(() => {
    const y = scroll.y, p = clamp(y / scroll.max);
    fill.style.transform = `scaleX(${p})`;
    head.style.left = `${p * 100}%`;
    dTc.textContent = tc(y / 6);
    dock.classList.toggle("show", y > innerHeight * 0.6 && entered);
    let cur = 0;
    marks.forEach((m, i) => { if (SA.range(m.el).top <= y + innerHeight * 0.45) cur = i; });
    if (p > 0.995) cur = marks.length - 1;
    if (cur !== curMark) {
      curMark = cur;
      dName.textContent = marks[cur].label;
      mBtns.forEach((b, i) => { b.classList.toggle("on", i === cur); b.classList.toggle("past", i < cur); });
      navLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === navFor[marks[cur].sel]));
    }
  });
  dock.addEventListener("pointerdown", e => e.stopPropagation());

  /* ---------------- lightbox: the card flies to centre stage, then the player loads ---------------- */
  const lb = $("#lb"), lbFrame = $("#lbFrame"), lbPoster = $("#lbPoster"), lbPlayer = $("#lbPlayer"), lbTitle = $("#lbTitle"), lbStage = $("#lbStage");
  let lbList = [], lbIdx = 0, lbFrom = null, lbOpen = false, lbTimer = 0, lastFocus = null;
  const flip = (el, from, dur, ease) => {
    const a = from.getBoundingClientRect(), b = el.getBoundingClientRect();
    el.style.transition = "none";
    el.style.transform = `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})`;
    el.getBoundingClientRect();
    el.style.transition = `transform ${dur}ms ${ease}`;
    el.style.transform = "none";
  };
  function fitFrame(ar) {
    const sw = Math.max(200, lbStage.clientWidth - 32), sh = Math.max(200, lbStage.clientHeight - 32);
    let w = sw, h = w / ar; if (h > sh) { h = sh; w = h * ar; }
    lbFrame.style.width = Math.round(w) + "px"; lbFrame.style.height = Math.round(h) + "px";
  }
  function setItem(i, delay) {
    lbIdx = (i + lbList.length) % lbList.length;
    const it = lbList[lbIdx], meta = D.posters[it.id] || [9, 16, "#111111"];
    lbTitle.textContent = `${it.cat.label} — ${pad2(it.n)}  ·  ${lbIdx + 1}/${lbList.length}`;
    lbFrame.style.background = meta[2];
    lbPoster.src = D.poster(it.id);
    lbPlayer.innerHTML = "";
    lbFrame.classList.remove("playing");
    fitFrame(meta[0] / meta[1]);
    clearTimeout(lbTimer);
    lbTimer = setTimeout(() => {
      lbPlayer.innerHTML = `<iframe src="${D.embed(it.id)}&autoplay=true" allow="autoplay; fullscreen" allowfullscreen title="${it.cat.label} ${pad2(it.n)}"></iframe>`;
      const f = lbPlayer.firstChild; f.addEventListener("load", () => lbFrame.classList.add("playing"));
    }, delay);
  }
  SA.openVideo = (list, i, fromEl) => {
    lbList = list; lastFocus = document.activeElement; lbFrom = fromEl || null;
    lb.hidden = false; lbOpen = true; SA.lock(true);
    setItem(i, fromEl && !reduced ? 650 : 100);
    if (fromEl && !reduced) flip(lbFrame, fromEl, 720, "cubic-bezier(.16,1,.3,1)");
    requestAnimationFrame(() => lb.classList.add("open"));
    sfx("open");
    $("#lbClose").focus({ preventScroll: true });
  };
  function closeLb() {
    if (!lbOpen) return; lbOpen = false;
    clearTimeout(lbTimer); lbPlayer.innerHTML = ""; lbFrame.classList.remove("playing");
    sfx("close");
    lb.classList.remove("open");
    let back = false;
    if (lbFrom && lbFrom.isConnected && !reduced) {
      const r = lbFrom.getBoundingClientRect();
      back = r.bottom > 0 && r.top < innerHeight && r.width > 0;
      if (back) {
        const b = lbFrame.getBoundingClientRect();
        lbFrame.style.transition = "transform 480ms cubic-bezier(.77,0,.175,1)";
        lbFrame.style.transform = `translate(${r.left - b.left}px,${r.top - b.top}px) scale(${r.width / b.width},${r.height / b.height})`;
      }
    }
    setTimeout(() => {
      lb.hidden = true; lbFrame.style.transition = "none"; lbFrame.style.transform = "";
      SA.lock(false); if (lastFocus) lastFocus.focus({ preventScroll: true });
    }, back ? 470 : 260);
  }
  $("#lbClose").addEventListener("click", closeLb);
  $("#lbNext").addEventListener("click", () => { setItem(lbIdx + 1, 120); sfx("tick"); });
  $("#lbPrev").addEventListener("click", () => { setItem(lbIdx - 1, 120); sfx("tick"); });
  lb.addEventListener("click", e => { if (e.target === lb || e.target === lbStage) closeLb(); });
  addEventListener("keydown", e => {
    if (!lbOpen) return;
    if (e.key === "Escape") closeLb();
    else if (e.key === "ArrowRight") { setItem(lbIdx + 1, 120); sfx("tick"); }
    else if (e.key === "ArrowLeft") { setItem(lbIdx - 1, 120); sfx("tick"); }
    else if (e.key === "Tab") {           // keep focus inside the dialog
      const f = $$("button", lb); const i = f.indexOf(document.activeElement);
      e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  addEventListener("resize", () => { if (lbOpen) { const m = D.posters[lbList[lbIdx].id] || [9, 16]; fitFrame(m[0] / m[1]); } });

  /* ---------------- small things ---------------- */
  const baseTitle = document.title;
  document.addEventListener("visibilitychange", () => { document.title = document.hidden ? "❚❚ Paused — SALAH ALLAM®" : baseTitle; });
  addEventListener("keydown", e => {
    if (e.target.closest("input,textarea") || !entered || lbOpen) return;
    if (e.key === "m" || e.key === "M") SA.sfx && SA.sfx.toggle();
  });
  try { console.log("%cSALAH ALLAM® | VISUALS", "font:900 22px Archivo,Arial,sans-serif;color:#FF2E1F", "\nCut frame by frame. Let's make something → " + D.contact.email); } catch (e) {}
})();
