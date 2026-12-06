/* Mellora Cakes: page logic. Reads everything from shop.js (window.SHOP).
   Parts: text fill, flavour-switch hero, nav, strip, reveals, bestsellers, menu, designs,
   the 6-step order form with live price, WhatsApp message, FAQ, owner panel (Google Sheet). */
(() => {
  "use strict";
  const S = window.SHOP;
  const B = S.builder;
  const SIGNBOARD = "94728728483";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const rs = n => "Rs " + Math.round(n).toLocaleString("en-US");
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const img = (p, w) => `${p}.webp`;
  const h = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const arrow = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9M8.5 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  /* ---------- text from shop.js ---------- */
  const inTown = S.town ? ` in ${S.town}` : "";
  const T = {
    name: S.name, short: S.short, heroTitle: S.hero.title, heroLead: S.hero.lead, hours: S.hours,
    eyebrow: `Home bakery${inTown}`, leadDays: `Order ${S.leadDays} days ahead`,
    deliveryShort: S.town ? `Delivery in ${S.town}` : "Delivery in town", deliveryArea: S.deliveryArea, deliveryNote: S.deliveryNote,
    leadLong: `At least ${S.leadDays} days. Wedding and tiered cakes, 2 weeks.`,
    advanceStep: `We reply to confirm, and a ${S.advance} advance books your date.`,
    footerLine: `Home-made cakes, baked to order${inTown}`
  };
  $$("[data-t]").forEach(el => { if (T[el.dataset.t] != null) el.textContent = T[el.dataset.t]; });

  /* ---------- Facebook ---------- */
  $$("[data-fb]").forEach(a => { if (S.facebook) { a.href = S.facebook; a.target = "_blank"; a.rel = "noopener"; } else a.hidden = true; });

  /* ---------- the seller ---------- */
  if (S.baker) {
    const k = S.baker;
    const p1 = $('[data-baker="photo"]'), p2 = $('[data-baker="photo2"]');
    p1.src = k.photo + ".webp"; p1.alt = k.alt || "";
    if (k.photo2) { p2.src = k.photo2 + ".webp"; p2.alt = k.alt2 || ""; } else p2.closest("figure").remove();
    $('[data-baker="title"]').textContent = k.title;
    $('[data-baker="story"]').innerHTML = k.story.map(t => `<p>${esc(t)}</p>`).join("");
  }

  const waLink = text => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(text)}`;
  $$("[data-wa-chat]").forEach(a => { a.href = waLink(`Hello ${S.name}, I have a question about a cake.`); a.target = "_blank"; a.rel = "noopener"; });
  $$("[data-signboard]").forEach(a => { a.href = `https://wa.me/${SIGNBOARD}?text=${encodeURIComponent("Hi Signboard, I saw the " + S.name + " website. I'd like one for my business.")}`; a.target = "_blank"; a.rel = "noopener"; });

  /* ---------- toast ---------- */
  const toastEl = $(".toast"); let toastT;
  const toast = msg => { toastEl.textContent = msg; toastEl.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove("show"), 2600); };

  /* =====================================================================================
     SOUNDS: made in the browser (no sound files). Only after a tap, never on their own.
     ===================================================================================== */
  const Snd = (() => {
    let ctx = null, on = S.sounds !== false;
    try { const v = localStorage.getItem("ml-sound"); if (v != null) on = v === "1"; } catch (e) {}
    const btns = $$(".sound");
    const paint = () => btns.forEach(btn => { btn.setAttribute("aria-pressed", String(on)); btn.setAttribute("aria-label", on ? "Sounds on. Turn sounds off" : "Sounds off. Turn sounds on"); });
    if (S.sounds === false) btns.forEach(b => b.remove()); else paint();
    const ac = () => {
      if (!on) return null;
      if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); }
      if (ctx.state === "suspended") ctx.resume();
      return ctx;
    };
    const env = (c, node, t, peak, dur) => { const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); node.connect(g); g.connect(c.destination); return g; };
    const tone = (freq, dur, type = "sine", peak = 0.08, delay = 0, to = null) => {
      const c = ac(); if (!c) return; const t = c.currentTime + delay;
      const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
      env(c, o, t, peak, dur); o.start(t); o.stop(t + dur + 0.05);
    };
    return {
      tick() { tone(1250, 0.05, "sine", 0.035); },
      boop() { tone(520, 0.16, "triangle", 0.06, 0, 780); },
      chime() { [784, 988, 1319, 1568].forEach((f, i) => tone(f, 0.5, "triangle", 0.07, i * 0.09)); },
      toggle() { on = !on; try { localStorage.setItem("ml-sound", on ? "1" : "0"); } catch (e) {} paint(); if (on) { tone(660, 0.12, "triangle", 0.06); tone(990, 0.16, "triangle", 0.06, 0.08); } }
    };
  })();
  $$(".sound").forEach(b => b.addEventListener("click", () => Snd.toggle()));

  /* =====================================================================================
     HERO: flavour scenes
     ===================================================================================== */
  const hero = $(".hero");
  const stage = $(".hero__stage");
  const wordEl = $(".hero__word");
  const cakeBox = $(".hero__cake");
  const floatBox = $(".hero__floats");
  const flavBox = $(".flavours");
  const scenes = S.hero.scenes;
  let cur = -1, timer = null, paused = false, hovering = false, visible = true, busy = false;
  hero.style.setProperty("--sec", S.hero.seconds + "s");
  if (reduce) hero.classList.add("is-still");

  const floats = [1, 2, 3, 4, 5].map(i => {
    const f = h(`<div class="f f${i}"><div class="f__bob"><img alt="" width="320" height="320" decoding="async"></div></div>`);
    floatBox.append(f); return f.querySelector("img");
  });

  scenes.forEach((sc, i) => {
    const b = h(`<button class="flavour" type="button" aria-pressed="false" style="--sw:${sc.ink}"><span class="flavour__dot"></span>${esc(sc.flavour)}</button>`);
    b.addEventListener("click", () => { if (i !== cur) Snd.boop(); show(i); restart(); });
    flavBox.append(b);
  });

  function fitWord() {
    const r = stage.getBoundingClientRect();
    wordEl.style.fontSize = "200px";
    const w = wordEl.scrollWidth || 1;
    const phone = r.width < 900;
    const target = r.width * (phone ? 0.94 : 0.9);
    const maxH = r.height * (phone ? 0.34 : 0.4);
    wordEl.style.fontSize = Math.min(200 * target / w, maxH / 0.9) + "px";
  }

  function letters(word) {
    wordEl.innerHTML = [...word].map(c => `<span class="l">${esc(c)}</span>`).join("");
    fitWord();
    return $$(".l", wordEl);
  }

  function setScene(sc) {
    const root = document.documentElement.style;
    root.setProperty("--scene-bg", sc.bg); root.setProperty("--scene-ink", sc.ink);
    $('meta[name="theme-color"]').content = sc.bg;
    $("[data-hero-flavour]").textContent = sc.flavour;
    $("[data-hero-from]").textContent = rs(sc.from);
    const ob = $("[data-hero-order]");
    ob.textContent = `Order a ${sc.flavour.toLowerCase()} cake`;
    $$(".flavour", flavBox).forEach((b, k) => b.setAttribute("aria-pressed", String(k === cur)));
    // restart the progress line on the active pill
    const a = $$(".flavour", flavBox)[cur]; if (a) { a.style.animation = "none"; void a.offsetWidth; a.style.animation = ""; }
  }

  function show(i) {
    if (i === cur || busy) return;
    const first = cur === -1;
    const prev = cur; cur = i;
    const sc = scenes[i];
    setScene(sc);

    // cake
    const old = cakeBox.querySelector("img");
    const im = new Image();
    im.alt = ""; im.decoding = "async";
    im.srcset = `${sc.cake}-560.webp 560w, ${sc.cake}.webp 900w`;
    im.sizes = "(max-width: 899px) 86vw, 44vw";
    im.src = `${sc.cake}.webp`;
    cakeBox.append(im);

    if (reduce || first) {
      if (old) old.remove();
      letters(sc.word);
      floats.forEach((f, k) => { f.src = img(sc.floats[k % sc.floats.length]); });
      if (first && !reduce) intro();
      return;
    }
    busy = true;
    const dir = i > prev || (prev === scenes.length - 1 && i === 0) ? 1 : -1;
    if (old) old.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: `translateX(${-28 * dir}%) rotate(${-16 * dir}deg) scale(.72)` }],
      { duration: 520, easing: "cubic-bezier(.5,0,.75,0)", fill: "forwards" }).finished.then(() => old.remove());
    im.animate([{ opacity: 0, transform: `translateX(${30 * dir}%) rotate(${18 * dir}deg) scale(.7)` }, { opacity: 1, transform: "none" }],
      { duration: 950, delay: 180, easing: "cubic-bezier(.34,1.32,.5,1)", fill: "backwards" });

    // word: old letters lift out, new letters roll in
    const outL = $$(".l", wordEl);
    const outs = outL.map((l, k) => l.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-35%) rotate(-6deg)" }],
      { duration: 300, delay: k * 18, easing: "cubic-bezier(.5,0,.75,0)", fill: "forwards" }).finished);
    Promise.all(outs).then(() => {
      letters(sc.word).forEach((l, k) => l.animate([{ opacity: 0, transform: "translateY(55%) rotate(8deg)" }, { opacity: 1, transform: "none" }],
        { duration: 720, delay: k * 38, easing: "cubic-bezier(.34,1.4,.5,1)", fill: "backwards" }));
      setTimeout(() => { busy = false; }, 500);
    });

    // floating ingredients pop out and back in with the new flavour
    floats.forEach((f, k) => {
      f.animate([{ transform: "none", opacity: 1 }, { transform: "scale(0) rotate(-80deg)", opacity: 0 }], { duration: 260, delay: k * 30, easing: "ease-in", fill: "forwards" })
        .finished.then(() => {
          f.src = img(sc.floats[k % sc.floats.length]);
          f.animate([{ transform: "scale(0) rotate(80deg)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 760, delay: 120 + k * 70, easing: "cubic-bezier(.34,1.5,.5,1)", fill: "both" });
        });
    });
  }

  function intro() {
    const im = cakeBox.querySelector("img");
    im.animate([{ opacity: 0, transform: "translateY(18%) scale(.86) rotate(-4deg)" }, { opacity: 1, transform: "none" }], { duration: 1100, delay: 250, easing: "cubic-bezier(.34,1.25,.5,1)", fill: "backwards" });
    $$(".l", wordEl).forEach((l, k) => l.animate([{ opacity: 0, transform: "translateY(60%) rotate(8deg)" }, { opacity: 1, transform: "none" }], { duration: 800, delay: 80 + k * 45, easing: "cubic-bezier(.34,1.4,.5,1)", fill: "backwards" }));
    floats.forEach((f, k) => f.animate([{ opacity: 0, transform: "scale(0)" }, { opacity: 1, transform: "none" }], { duration: 800, delay: 600 + k * 90, easing: "cubic-bezier(.34,1.5,.5,1)", fill: "backwards" }));
    $$(".hero__copy > *, .hero__switch").forEach((el, k) => el.animate([{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }], { duration: 800, delay: 200 + k * 90, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }));
  }

  const running = () => !reduce && !paused && !hovering && visible && !document.hidden;
  function restart() {
    clearTimeout(timer);
    hero.classList.toggle("is-paused", !running() && !reduce);
    if (running()) timer = setTimeout(() => { show((cur + 1) % scenes.length); restart(); }, S.hero.seconds * 1000);
  }
  const pauseBtn = $(".hero__pause");
  pauseBtn.addEventListener("click", () => {
    paused = reduce ? false : !paused;
    if (reduce) { show((cur + 1) % scenes.length); return; }
    pauseBtn.setAttribute("aria-pressed", String(paused));
    pauseBtn.setAttribute("aria-label", paused ? "Play the flavour slideshow" : "Pause the flavour slideshow");
    restart();
  });
  const ui = $(".hero__switch");
  ui.addEventListener("pointerenter", () => { hovering = true; restart(); });
  ui.addEventListener("pointerleave", () => { hovering = false; restart(); });
  ui.addEventListener("focusin", () => { hovering = true; restart(); });
  ui.addEventListener("focusout", () => { hovering = false; restart(); });
  document.addEventListener("visibilitychange", restart);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; restart(); }, { threshold: 0.2 }).observe(hero);

  // swipe between flavours on phones
  let sx = null;
  stage.parentElement.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
  stage.parentElement.addEventListener("touchend", e => {
    if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 50 && e.target.closest(".hero__stage, .hero")) { show((cur + (dx < 0 ? 1 : scenes.length - 1)) % scenes.length); restart(); }
  }, { passive: true });

  // depth: floats and cake follow the pointer a little
  if (finePointer && !reduce) {
    let raf = 0;
    hero.addEventListener("pointermove", e => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = hero.getBoundingClientRect();
        stage.style.setProperty("--mx", ((e.clientX - r.left) / r.width - .5).toFixed(3));
        stage.style.setProperty("--my", ((e.clientY - r.top) / r.height - .5).toFixed(3));
      });
    });
    hero.addEventListener("pointerleave", () => { stage.style.setProperty("--mx", 0); stage.style.setProperty("--my", 0); });
  }

  $("[data-hero-order]").addEventListener("click", e => {
    e.preventDefault();
    const fi = B.flavours.findIndex(f => f.label === scenes[cur].flavour);
    resetOrder(); if (fi >= 0) st.flavour = fi;
    go(0, true); scrollToOrder();
    toast(`${scenes[cur].flavour} flavour picked. Choose what you want.`);
  });

  show(0);
  addEventListener("resize", () => { fitWord(); }, { passive: true });
  document.fonts && document.fonts.ready.then(fitWord);
  // warm the cache for the other scenes
  (window.requestIdleCallback || setTimeout)(() => scenes.forEach(sc => { [sc.cake + (innerWidth < 900 ? "-560" : ""), ...new Set(sc.floats)].forEach(p => { const i = new Image(); i.src = p + ".webp"; }); }));
  setTimeout(restart, 600);

  /* ---------- nav ---------- */
  const nav = $("#nav");
  const waFloat = $(".wa-float");
  const onScroll = () => {
    const past = scrollY > hero.offsetTop + hero.offsetHeight - nav.offsetHeight - 40;
    nav.classList.toggle("is-scrolled", past);
    waFloat.classList.toggle("away", scrollY < hero.offsetHeight * 0.6);   // the hero has its own order button
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  const toggle = $(".nav__toggle"), sheet = $("#sheet");
  const setSheet = open => { toggle.setAttribute("aria-expanded", String(open)); toggle.setAttribute("aria-label", open ? "Close the menu" : "Open the menu"); sheet.hidden = !open; document.body.style.overflow = open ? "hidden" : ""; if (open) nav.classList.add("is-scrolled"); else onScroll(); };
  toggle.addEventListener("click", () => setSheet(toggle.getAttribute("aria-expanded") !== "true"));
  $$("a", sheet).forEach(a => a.addEventListener("click", () => setSheet(false)));
  addEventListener("keydown", e => { if (e.key === "Escape" && !sheet.hidden) setSheet(false); });

  /* ---------- trust strip: two copies for a seamless loop ---------- */
  const track = $(".strip__track"); const list = $(".strip__list", track);
  const copy = list.cloneNode(true); copy.setAttribute("aria-hidden", "true"); track.append(copy);

  /* ---------- how-it-works line sits on the number circles ---------- */
  const howLine = $(".how__line"), howList = $(".how__steps");
  const placeLine = () => { howLine.style.top = (howList.offsetTop + 22) + "px"; };
  placeLine(); addEventListener("resize", placeLine, { passive: true }); document.fonts && document.fonts.ready.then(placeLine);

  /* ---------- reveals ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
  const watch = () => $$("[data-reveal]:not(.in), .how__line:not(.in)").forEach(el => io.observe(el));

  /* =====================================================================================
     MENU, BESTSELLERS, DESIGNS
     ===================================================================================== */
  let MENU = S.menu.slice();
  const unit = m => m.fixed ? "" : m.cupcakes ? ` <small>box of ${m.cupcakes}</small>` : ` <small>/ kg</small>`;

  function cakeCard(m, i, extra = "") {
    const c = h(`<article class="card ${extra}" style="--i:${i}">
      <div class="card__media">${m.collections && m.collections[0] ? `<span class="tag">${esc(m.collections[0])}</span>` : ""}
        <img src="${img(m.photo)}" alt="${esc(m.name)}" width="800" height="800" loading="lazy" decoding="async"></div>
      <div class="card__body">
        <h3 class="card__name">${esc(m.name)}</h3>
        <p class="card__about">${esc(m.about || "")}</p>
        <div class="card__foot"><span class="price">${rs(m.price)}${unit(m)}</span>
          <button class="link-btn" type="button">Order this cake ${arrow}</button></div>
      </div></article>`);
    $("button", c).addEventListener("click", () => { Snd.tick(); orderMenu(m); });
    return c;
  }

  function renderBest() {
    const g = $(".best__grid"); g.innerHTML = "";
    MENU.filter(m => m.bestseller).sort((a, b) => a.bestseller - b.bestseller).slice(0, 3).forEach((m, i) => {
      const c = cakeCard(m, i, "best__card");
      c.setAttribute("data-reveal", ""); c.style.setProperty("--dl", i * 110 + "ms");
      $(".card__media", c).insertAdjacentHTML("beforeend", `<span class="best__rank" aria-hidden="true">0${i + 1}</span>`);
      g.append(c);
    });
    watch();
  }

  function tabs(box, onPick) {
    const names = ["All", ...S.collections];
    box.innerHTML = `<span class="tabs__pill" aria-hidden="true"></span>`;
    const pill = $(".tabs__pill", box);
    const move = b => { pill.style.width = b.offsetWidth + "px"; pill.style.transform = `translateX(${b.offsetLeft}px)`; };
    names.forEach((n, i) => {
      const b = h(`<button class="tab" type="button" role="tab" aria-selected="${i === 0}">${esc(n)}</button>`);
      b.addEventListener("click", () => {
        $$(".tab", box).forEach(t => t.setAttribute("aria-selected", String(t === b)));
        move(b); b.scrollIntoView({ block: "nearest", inline: "center", behavior: reduce ? "auto" : "smooth" });
        Snd.tick(); onPick(n);
      });
      box.append(b);
    });
    const sel = () => move($('.tab[aria-selected="true"]', box));
    requestAnimationFrame(sel); document.fonts && document.fonts.ready.then(sel);
    addEventListener("resize", sel, { passive: true });
  }

  /* menu rail: the cards glide slowly to the right in a loop. Touch, hover, focus or a drag stops it;
     it starts again a few seconds after the visitor lets go. Few cards: it stays still. */
  const rail = $("#menu-rail"), railTrack = $("#menu-grid");
  let railItems = [], railRaf = 0, railHold = false, railIdle = 0, railLoop = false, railSet = 0, railLast = 0, railVisible = false;
  const SPEED = 28;                                     // pixels a second
  function renderMenu(col = "All") {
    railItems = MENU.filter(m => col === "All" || (m.collections || []).includes(col));
    railTrack.innerHTML = "";
    railItems.forEach((m, i) => railTrack.append(cakeCard(m, i)));
    requestAnimationFrame(() => {
      railSet = railTrack.scrollWidth;
      railLoop = !reduce && railSet > rail.clientWidth * 1.15;
      rail.classList.toggle("is-static", !railLoop);
      if (railLoop) {                                   // three copies: we scroll inside the middle one
        for (let c = 0; c < 2; c++) railItems.forEach((m, i) => { const k = cakeCard(m, i); k.setAttribute("aria-hidden", "true"); $$("button, a", k).forEach(b => b.tabIndex = -1); railTrack.append(k); });
        const kids = railTrack.children;                  // one set = distance from card 1 to its copy
        railSet = kids[railItems.length].offsetLeft - kids[0].offsetLeft;
        rail.scrollLeft = railSet;
      } else rail.scrollLeft = 0;
    });
  }
  function railTick(t) {
    const dt = railLast ? Math.min(64, t - railLast) : 16; railLast = t;
    if (railLoop && !railHold && railVisible && performance.now() > railIdle) {
      rail.scrollLeft -= SPEED * dt / 1000;               // moving content to the right
    }
    if (railLoop) {
      if (rail.scrollLeft < railSet * 0.5) rail.scrollLeft += railSet;
      else if (rail.scrollLeft > railSet * 1.5) rail.scrollLeft -= railSet;
    }
    railRaf = requestAnimationFrame(railTick);
  }
  const holdOn = () => { railHold = true; };
  const holdOff = () => { railHold = false; railIdle = performance.now() + 2500; };
  rail.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") holdOn(); });
  rail.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") holdOff(); });
  rail.addEventListener("touchstart", holdOn, { passive: true });
  rail.addEventListener("touchend", holdOff, { passive: true });
  rail.addEventListener("focusin", holdOn); rail.addEventListener("focusout", holdOff);
  // drag with the mouse
  let dragX = null, dragS = 0, moved = false;
  rail.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") return; dragX = e.clientX; dragS = rail.scrollLeft; moved = false; });
  addEventListener("pointermove", e => { if (dragX == null) return; const d = e.clientX - dragX; if (Math.abs(d) > 4) { moved = true; rail.classList.add("is-drag"); } rail.scrollLeft = dragS - d; });
  addEventListener("pointerup", () => { if (dragX == null) return; dragX = null; setTimeout(() => rail.classList.remove("is-drag"), 0); });
  rail.addEventListener("click", e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  new IntersectionObserver(([e]) => { railVisible = e.isIntersecting; }).observe(rail);
  if (!reduce) railRaf = requestAnimationFrame(railTick);
  let railW = innerWidth;
  addEventListener("resize", () => { if (innerWidth === railW) return; railW = innerWidth; if (railItems.length) { const c = $('[data-tabs="menu"] .tab[aria-selected="true"]'); renderMenu(c ? c.textContent : "All"); } }, { passive: true });

  /* ---------- reviews ---------- */
  const star = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/></svg>`;
  const fbSmall = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21z"/></svg>`;
  if (S.reviews && S.reviews.length) {
    $(".reviews__sample").hidden = !S.reviewsSample;
    $(".reviews__grid").innerHTML = S.reviews.map((r, i) => `<figure class="rev" style="--dl:${(i % 3) * 110}ms">
      ${r.photo ? `<div class="rev__photo"><img src="${img(r.photo)}" alt="" loading="lazy" decoding="async" width="800" height="800"></div>` : ""}
      <div class="rev__body"><div class="rev__stars" role="img" aria-label="${r.stars} out of 5 stars">${star.repeat(r.stars)}</div>
      <blockquote class="rev__text" style="margin:0">${esc(r.text)}</blockquote>
      <figcaption class="rev__who"><span class="rev__av" aria-hidden="true">${esc(r.name.trim()[0])}</span><b>${esc(r.name)}</b>${S.facebook ? `<span class="rev__fb" title="Review on Facebook">${fbSmall}</span>` : ""}</figcaption></div></figure>`).join("");
    $$(".rev").forEach(el => io.observe(el));
  } else $("#reviews").remove();

  function renderDesigns(col = "All") {
    const g = $("#designs-grid"); g.innerHTML = "";
    S.designs.filter(d => col === "All" || d.collection === col).forEach((d, i) => {
      const c = h(`<article class="design" style="--i:${i}">
        <img src="${img(d.photo)}" alt="Design ${esc(d.code)}, ${esc(d.name)}" width="800" height="800" loading="lazy" decoding="async">
        <span class="design__code">${esc(d.code)}</span>
        <div class="design__body"><h3 class="design__name">${esc(d.name)}</h3><span class="design__add">${esc(d.collection)} · design + ${rs(d.add)}</span>
          <button class="design__use" type="button">Use this design</button></div></article>`);
      $("button", c).addEventListener("click", () => { Snd.tick(); useDesign(d); });
      g.append(c);
    });
  }

  tabs($('[data-tabs="menu"]'), renderMenu);
  tabs($('[data-tabs="designs"]'), renderDesigns);
  renderBest(); renderMenu(); renderDesigns();

  /* ---------- owner panel: published Google Sheet CSV ---------- */
  function parseCSV(t) {
    const rows = []; let row = [], f = "", q = false;
    for (let i = 0; i < t.length; i++) { const c = t[i];
      if (q) { if (c === '"' && t[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; }
      else if (c === '"') q = true; else if (c === ",") { row.push(f); f = ""; } else if (c === "\n") { row.push(f); rows.push(row); row = []; f = ""; } else if (c !== "\r") f += c; }
    if (f || row.length) { row.push(f); rows.push(row); }
    const [head, ...body] = rows; const k = head.map(x => x.trim().toLowerCase());
    return body.map(r => Object.fromEntries(k.map((key, i) => [key, (r[i] || "").trim()])));
  }
  if (S.sheetCsv) fetch(S.sheetCsv).then(r => r.text()).then(t => {
    const rows = parseCSV(t).filter(r => r.name && !/^no$/i.test(r.available));
    if (!rows.length) return;
    MENU = rows.map((r, i) => ({ id: "s" + i, name: r.name, price: +r.price.replace(/[^\d]/g, "") || 0, about: r.about, photo: r.photo.replace(/\.webp$/, ""), collections: (r.collections || "").split("|").map(x => x.trim()).filter(Boolean), bestseller: i < 3 ? i + 1 : 0, flavour: "" }));
    renderBest(); renderMenu();
  }).catch(() => {});

  /* =====================================================================================
     ORDER FORM
     ===================================================================================== */
  const STEPS = [
    { id: "what", label: "What" }, { id: "design", label: "Design" }, { id: "size", label: "Size" },
    { id: "flavour", label: "Flavour" }, { id: "extras", label: "Extras" }, { id: "when", label: "Date and name" }
  ];
  let st, step = 0;
  function resetOrder() {
    st = { what: "cake", cakes: 1, cups: 12, cupsOther: false, menu: null,
      occasion: "", modes: { designs: false, describe: false, photo: false }, design: null, describe: "",
      size: 0, shape: 0, flavour: 0, icing: 0, eggless: false, allergy: "",
      toppings: new Set(), extras: new Set(), message: "",
      date: "", time: "", method: "Pickup", area: "", name: "", note: "" };
  }
  resetOrder();

  const hasCake = () => st.what !== "cupcakes";
  const hasCups = () => st.what !== "cake";
  const skip = id => (id === "size" && (!hasCake() || (st.menu && st.menu.fixed)));
  const visibleSteps = () => STEPS.map((s, i) => i).filter(i => !skip(STEPS[i].id));

  function price() {
    let total = 0;
    const fl = B.flavours[st.flavour], ic = B.icings[st.icing], sz = B.sizes[st.size], sh = B.shapes[st.shape];
    const m = st.menu;
    if (hasCake()) {
      let one;
      if (m && m.fixed) one = m.price;
      else if (m) one = m.price * sz.kg + sh.price;
      else one = sz.price + sh.price + (fl.perKg + ic.perKg) * sz.kg;
      total += one * st.cakes;
    }
    if (hasCups()) {
      const per = m && m.cupcakes ? m.price / m.cupcakes : B.cupcakeBase + fl.cupAdd;
      total += per * st.cups;
    }
    if (!m && st.modes.designs && st.design) total += st.design.add;
    [...st.toppings].forEach(i => total += B.toppings[i].price);
    [...st.extras].forEach(i => total += B.extras[i].price);
    return Math.round(total / 10) * 10;
  }
  const isFrom = () => !st.menu && (st.modes.describe || st.modes.photo);

  /* ---- small builders ---- */
  const chip = (key, label, on, sub = "", stack = false) => `<button type="button" class="chip${stack ? " chip--stack" : ""}" data-k="${key}" aria-pressed="${on}">${esc(label)}${sub ? ` <small>${sub}</small>` : ""}</button>`;
  const ICON = {
    cake: `<svg viewBox="0 0 40 40"><path d="M7 22h26v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z"/><path d="M7 22c2.5 2 5 2 7.5 0 2.5 2 5 2 7.5 0 2.5 2 5 2 7.5 0 1.3 1 2.4 1.4 3.5 1.2M7 22v-5a2 2 0 0 1 2-2h22a2 2 0 0 1 2 2v5"/><path d="M20 15V9M20 5c1.4 1.2 1.4 2.6 0 3.6-1.4-1-1.4-2.4 0-3.6z"/></svg>`,
    cups: `<svg viewBox="0 0 40 40"><path d="M10 20h20l-3 14H13z"/><path d="M15 20v14M20 20v14M25 20v14"/><path d="M9 20c0-5 4-8 7-8 1-3 3-5 4-5s3 2 4 5c3 0 7 3 7 8"/></svg>`,
    both: `<svg viewBox="0 0 40 40"><path d="M4 24h18v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M4 24v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4"/><path d="M26 26h10l-2 8h-6z"/><path d="M25 26c0-3 2-5 4-5 .6-2 1.4-3 2-3s1.4 1 2 3c2 0 4 2 4 5"/></svg>`,
    book: `<svg viewBox="0 0 40 40"><rect x="7" y="7" width="11" height="11" rx="2"/><rect x="22" y="7" width="11" height="11" rx="2"/><rect x="7" y="22" width="11" height="11" rx="2"/><rect x="22" y="22" width="11" height="11" rx="2"/></svg>`,
    pen: `<svg viewBox="0 0 40 40"><path d="M8 32l2-7L26 9a3 3 0 0 1 5 5L15 30z"/><path d="M23 12l5 5M8 32h24"/></svg>`,
    photo: `<svg viewBox="0 0 40 40"><rect x="5" y="10" width="30" height="22" rx="3"/><circle cx="20" cy="21" r="6"/><path d="M14 10l2-4h8l2 4"/></svg>`
  };
  const tile = (key, icon, title, sub, on) => `<button type="button" class="tile" data-k="${key}" aria-pressed="${on}">${ICON[icon]}<b>${title}</b><span>${sub}</span></button>`;
  const infoIcon = `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>`;

  function minDate() {
    const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Colombo" }));
    now.setDate(now.getDate() + S.leadDays);
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  }

  /* ---- each step's HTML ---- */
  const VIEW = {
    what() {
      const m = st.menu;
      return `<h3 class="step__title">What would you like?<small>A cake, cupcakes, or both together.</small></h3>
      ${m ? `<div class="locked">Ordering the <b>${esc(m.name)}</b>. <button type="button" class="summary__reset" style="color:var(--rose-deep)" data-act="custom">Make a custom order instead</button></div>` : `
      <div class="tiles" role="group" aria-label="What would you like">
        ${tile("what:cake", "cake", "Cake only", "One cake, or a few of the same", st.what === "cake")}
        ${tile("what:cupcakes", "cups", "Cupcakes only", "A box of 6, 12, 24 or more", st.what === "cupcakes")}
        ${tile("what:both", "both", "Cake and cupcakes", "Matching cake with cupcakes", st.what === "both")}
      </div>`}
      ${hasCake() && !(m && m.cupcakes) ? `<div class="q"><span class="q__label">How many cakes?</span><span class="q__hint">Same cake, same design.</span>
        <div class="stepper"><button type="button" data-act="cakes-" aria-label="One cake less">−</button><output aria-live="polite">${st.cakes}</output><button type="button" data-act="cakes+" aria-label="One cake more">+</button></div></div>` : ""}
      ${hasCups() ? `<fieldset class="q"><legend>How many cupcakes?</legend><div class="chips">
        ${B.cupcakeCounts.map(n => chip("cups:" + n, n + " cupcakes", !st.cupsOther && st.cups === n)).join("")}
        ${chip("cups:other", "Other", st.cupsOther)}</div>
        ${st.cupsOther ? `<div class="field" style="max-width:220px"><label for="f-cups">Number of cupcakes</label><input id="f-cups" type="number" inputmode="numeric" min="6" step="1" value="${st.cups}" data-in="cups"></div>` : ""}</fieldset>` : ""}`;
    },
    design() {
      const m = st.menu;
      const occ = `<fieldset class="q"><legend>What's the occasion?</legend><div class="chips">${B.occasions.map(o => chip("occ:" + o, o, st.occasion === o)).join("")}</div></fieldset>`;
      if (m) return `<h3 class="step__title">Your cake<small>Made as in the photo. Add the occasion and anything to change in the next steps.</small></h3>
        <div class="picked"><img src="${img(m.photo)}" alt=""><div><b>${esc(m.name)}</b><span>${rs(m.price)}${m.fixed ? "" : m.cupcakes ? " a box" : " a kg"}</span></div>
        <button type="button" class="link-btn" data-act="custom">Custom cake instead</button></div>${occ}`;
      const d = st.design;
      const order = S.designs.slice().sort((a, b) => (b.collection === colFor(st.occasion)) - (a.collection === colFor(st.occasion)));
      return `<h3 class="step__title">Occasion and design<small>Choose from our designs, describe it, or send a photo. You can combine them.</small></h3>
      ${occ}
      <div class="q"><span class="q__label">How should it look?</span>
      <div class="tiles" role="group" aria-label="Design options">
        ${tile("mode:designs", "book", "Choose a design", "From our design book", st.modes.designs)}
        ${tile("mode:describe", "pen", "Describe it", "Tell us what you want", st.modes.describe)}
        ${tile("mode:photo", "photo", "I have a photo", "Send it on WhatsApp", st.modes.photo)}
      </div></div>
      ${st.modes.designs ? (d ? `<div class="picked"><img src="${img(d.photo)}" alt=""><div><b>${esc(d.code)} · ${esc(d.name)}</b><span>Design + ${rs(d.add)}</span></div>
          <button type="button" class="link-btn" data-act="change">Change design</button></div>`
        : `<div class="q"><span class="q__label">Pick a design</span><div class="mini">${order.map(x => `<button type="button" data-design="${x.code}" aria-label="${esc(x.code)}, ${esc(x.name)}, design plus ${rs(x.add)}"><img src="${img(x.photo)}" alt="" loading="lazy"><span>${x.code}</span></button>`).join("")}</div></div>`) : ""}
      ${st.modes.describe ? `<div class="field"><label for="f-desc">Describe your cake</label><div class="hints">${B.describeHints.map(t => `<button type="button" data-hint="${esc(t)}">+ ${esc(t)}</button>`).join("")}</div>
        <textarea id="f-desc" data-in="describe" placeholder="For example: a pink unicorn theme, gold stars, the name Amaya on top">${esc(st.describe)}</textarea></div>` : ""}
      ${st.modes.photo ? `<div class="note-box">${infoIcon}<span>After you send the order, WhatsApp opens. Send your design photo in the same chat right after it.</span></div>` : ""}
      ${isFrom() ? `<p class="q__hint" style="margin:0">A described or photo design starts at the price shown. We confirm the final price on WhatsApp.</p>` : ""}`;
    },
    size() {
      const m = st.menu;
      return `<h3 class="step__title">Size and shape<small>${m ? `The ${esc(m.name)} in the size you need.` : "Pick by how many people it should serve."}</small></h3>
      <fieldset class="q"><legend>Size</legend><div class="chips">${B.sizes.map((s, i) => chip("size:" + i, s.label, st.size === i, `serves ${s.serves}`, true)).join("")}</div></fieldset>
      <fieldset class="q"><legend>Shape</legend><div class="chips">${B.shapes.map((s, i) => chip("shape:" + i, s.label, st.shape === i, s.price ? "+ " + rs(s.price) : "")).join("")}</div></fieldset>`;
    },
    flavour() {
      const m = st.menu;
      const per = hasCake() ? "/kg" : "each";
      return `<h3 class="step__title">Flavour and icing<small>${hasCake() && hasCups() ? "The cupcakes come in the same flavour as the cake." : "Prices change with the flavour."}</small></h3>
      ${m ? `<div class="locked">Flavour and icing as in the menu: <b>${esc(m.about || m.name)}</b>.</div>` : `
      <fieldset class="q"><legend>Flavour</legend><div class="chips">${B.flavours.map((f, i) => { const add = hasCake() ? f.perKg : f.cupAdd; return chip("fl:" + i, f.label, st.flavour === i, add ? `+ ${rs(add)}${per}` : ""); }).join("")}</div></fieldset>
      ${hasCake() ? `<fieldset class="q"><legend>Icing</legend><div class="chips">${B.icings.map((f, i) => chip("ic:" + i, f.label, st.icing === i, f.perKg ? `+ ${rs(f.perKg)}/kg` : "")).join("")}</div></fieldset>` : ""}`}
      <label class="switch"><input type="checkbox" data-in="eggless" ${st.eggless ? "checked" : ""}><span>Eggless<small>Made without eggs, same price</small></span></label>
      <div class="field"><label for="f-allergy">Any allergies? <span style="font-weight:400;color:var(--muted)">(optional)</span></label><input id="f-allergy" data-in="allergy" placeholder="For example: no nuts" value="${esc(st.allergy)}"></div>`;
    },
    extras() {
      return `<h3 class="step__title">Toppings and extras<small>All optional. Skip if you don't need any.</small></h3>
      <fieldset class="q"><legend>Toppings</legend><div class="chips">${B.toppings.map((t, i) => chip("top:" + i, t.label, st.toppings.has(i), "+ " + rs(t.price))).join("")}</div></fieldset>
      <fieldset class="q"><legend>Extras</legend><div class="chips">${B.extras.map((t, i) => chip("ex:" + i, t.label, st.extras.has(i), "+ " + rs(t.price))).join("")}</div></fieldset>
      ${hasCake() ? `<div class="field"><label for="f-msg">Message on the cake</label><input id="f-msg" data-in="message" maxlength="${B.messageMax}" placeholder="Happy birthday Amaya" value="${esc(st.message)}"><span class="field__count"><span data-count>${st.message.length}</span>/${B.messageMax}</span></div>` : ""}`;
    },
    when() {
      return `<h3 class="step__title">Date and your name<small>The earliest date is ${S.leadDays} days from today.</small></h3>
      <div class="row2">
        <div class="field"><label for="f-date">Date</label><input id="f-date" type="date" min="${minDate()}" value="${st.date}" data-in="date"></div>
        <div class="field"><label for="f-name">Your name</label><input id="f-name" autocomplete="name" value="${esc(st.name)}" data-in="name"></div>
      </div>
      <fieldset class="q"><legend>Time</legend><div class="chips">${B.times.map(t => chip("time:" + t, t, st.time === t)).join("")}</div></fieldset>
      <fieldset class="q"><legend>Pickup or delivery</legend><div class="chips">${chip("method:Pickup", "Pickup", st.method === "Pickup")}${chip("method:Delivery", "Delivery", st.method === "Delivery", "charge on WhatsApp")}</div></fieldset>
      ${st.method === "Delivery" ? `<div class="field"><label for="f-area">Delivery area</label><input id="f-area" autocomplete="address-level2" placeholder="For example: main road, near the hospital" value="${esc(st.area)}" data-in="area"></div>` : ""}
      <div class="field"><label for="f-note">Extra note <span style="font-weight:400;color:var(--muted)">(optional)</span></label><textarea id="f-note" data-in="note" placeholder="Anything else we should know">${esc(st.note)}</textarea></div>`;
    }
  };
  const colFor = o => ({ Birthday: "Birthday", Wedding: "Wedding", Engagement: "Wedding", Anniversary: "Celebration", "Kids' party": "Kids" }[o] || "");

  const stepsBox = $(".builder__steps"), errEl = $(".builder__err"), progress = $(".progress");
  const backBtn = $("[data-back]"), nextBtn = $("[data-next]"), payBtn = $("[data-paybar]");

  function render(dir = "") {
    const keep = document.activeElement && document.activeElement.dataset ? (document.activeElement.dataset.k || document.activeElement.dataset.act) : null;
    const id = STEPS[step].id;
    stepsBox.innerHTML = `<div class="step" ${dir ? `data-dir="${dir}"` : 'style="animation:none"'}>${VIEW[id]()}</div>`;
    if (keep) { const el = stepsBox.querySelector(`[data-k="${keep}"], [data-act="${keep}"]`); if (el) el.focus({ preventScroll: true }); }
    const vis = visibleSteps(); const pos = vis.indexOf(step);
    progress.innerHTML = STEPS.map((s, i) => `<li class="${i === step ? "now" : vis.indexOf(i) < pos ? "done" : ""}${skip(s.id) ? " skip" : ""}" data-go="${i}"><span>${i === step ? `${pos + 1}/${vis.length} · ` : ""}${s.label}</span></li>`).join("");
    backBtn.disabled = pos === 0;
    const last = pos === vis.length - 1;
    nextBtn.textContent = last ? "Review and send" : "Next";
    payBtn.textContent = last ? "Review order" : "Next";
    errEl.textContent = "";
    summary();
  }

  function go(i, quiet) {
    const dir = i > step ? "" : "back";
    step = i; render(quiet ? "" : (dir || "fwd"));
  }
  function move(d) {
    const vis = visibleSteps(); const pos = vis.indexOf(step);
    if (d > 0 && !check()) return;
    if (d > 0 && pos === vis.length - 1) { send(); return; }
    const n = vis[Math.max(0, Math.min(vis.length - 1, pos + d))];
    step = n; render(d > 0 ? "fwd" : "back");
    const top = $("#order .builder").getBoundingClientRect().top;
    if (top < 0 || top > innerHeight * .5) $("#order .builder").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }

  function check(id = STEPS[step].id) {
    let e = "";
    if (id === "what" && hasCups() && (!st.cups || st.cups < 6)) e = "Cupcakes come in 6 or more.";
    if (id === "design" && !st.menu) {
      if (!st.modes.designs && !st.modes.describe && !st.modes.photo) e = "Choose how the cake should look: a design, a description or a photo.";
      else if (st.modes.designs && !st.design) e = "Pick a design from the book, or turn off \"Choose a design\".";
      else if (st.modes.describe && st.describe.trim().length < 5) e = "Tell us a little about the cake you want.";
    }
    if (id === "when") {
      if (!st.date) e = "Choose the date you need it.";
      else if (st.date < minDate()) e = `Please pick a date at least ${S.leadDays} days from today.`;
      else if (!st.time) e = "Choose a time for pickup or delivery.";
      else if (!st.name.trim()) e = "Add your name so we know who is ordering.";
      else if (st.method === "Delivery" && !st.area.trim()) e = "Add the delivery area.";
    }
    errEl.textContent = e;
    if (e) errEl.animate && errEl.animate([{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(0)" }], { duration: 300 });
    return !e;
  }

  /* ---- summary ---- */
  let shown = 0, tween = 0;
  function animateTotal(to) {
    const els = $$("[data-total]");
    if (reduce || !shown) { shown = to; els.forEach(e => e.textContent = rs(to)); return; }
    if (to === shown) return;
    const from = shown, t0 = performance.now(); cancelAnimationFrame(tween);
    const tick = t => { const k = Math.min(1, (t - t0) / 420), v = from + (to - from) * (1 - Math.pow(1 - k, 3)); els.forEach(e => e.textContent = rs(v)); if (k < 1) tween = requestAnimationFrame(tick); else shown = to; };
    tween = requestAnimationFrame(tick);
    const p = $(".summary__price"); p.classList.remove("bump"); void p.offsetWidth; p.classList.add("bump");
  }

  function rows() {
    const r = [], m = st.menu, fl = B.flavours[st.flavour], sz = B.sizes[st.size];
    const what = [hasCake() && !(m && m.cupcakes) ? `${st.cakes} cake${st.cakes > 1 ? "s" : ""}` : "", hasCups() ? `${st.cups} cupcakes` : ""].filter(Boolean).join(" and ");
    r.push(["Order", what]);
    if (m) r.push(["Cake", m.name]);
    if (st.occasion) r.push(["Occasion", st.occasion]);
    if (!m) {
      const d = [];
      if (st.modes.designs && st.design) d.push(`${st.design.code} ${st.design.name}`);
      if (st.modes.describe && st.describe.trim()) d.push("Described below");
      if (st.modes.photo) d.push("Photo to follow on WhatsApp");
      if (d.length) r.push(["Design", d.join(", ")]);
      if (st.modes.describe && st.describe.trim()) r.push(["Description", st.describe.trim()]);
    }
    if (hasCake() && !(m && (m.fixed || m.cupcakes))) r.push(["Size", `${sz.label}, ${B.shapes[st.shape].label.toLowerCase()}`]);
    if (!m) r.push(["Flavour", fl.label + (hasCake() ? `, ${B.icings[st.icing].label.toLowerCase()}` : "")]);
    if (st.eggless) r.push(["Eggless", "Yes"]);
    if (st.allergy.trim()) r.push(["Allergies", st.allergy.trim()]);
    const tx = [...st.toppings].map(i => B.toppings[i].label).concat([...st.extras].map(i => B.extras[i].label));
    if (tx.length) r.push(["Extras", tx.join(", ")]);
    if (st.message.trim()) r.push(["Message", `"${st.message.trim()}"`]);
    if (st.date) r.push(["Date", new Date(st.date + "T12:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long" }) + (st.time ? `, ${st.time.toLowerCase()}` : "")]);
    r.push([st.method, st.method === "Delivery" ? (st.area.trim() || "Area to add") : `From our kitchen${inTown}`]);
    if (st.name.trim()) r.push(["Name", st.name.trim()]);
    if (st.note.trim()) r.push(["Note", st.note.trim()]);
    return r;
  }
  let lastRows = "";
  function summary() {
    const r = rows(), key = JSON.stringify(r);
    if (key !== lastRows) {
      const old = new Set(JSON.parse(lastRows || "[]").map(x => x.join("|")));
      $(".summary__rows").innerHTML = r.map(([k, v]) => `<div class="summary__row"${old.has(k + "|" + v) ? ' style="animation:none"' : ""}><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");
      lastRows = key;
    }
    animateTotal(price());
    $("[data-total-note]").textContent = isFrom() ? "Starting price. We confirm the final price on WhatsApp." : `A ${S.advance} advance confirms the order.`;
  }

  /* ---- review the order on the site first, then send to WhatsApp ---- */
  const STEP_OF = { Order: "what", Cake: "design", Occasion: "design", Design: "design", Description: "design", Size: "size", Flavour: "flavour",
    Eggless: "flavour", Allergies: "flavour", Extras: "extras", Message: "extras", Date: "when", Pickup: "when", Delivery: "when", Name: "when", Note: "when" };
  const dlg = $(".review");
  function send() {
    for (const id of visibleSteps().map(i => STEPS[i].id)) {
      if (!check(id)) { step = STEPS.findIndex(s => s.id === id); render("back"); check(id); $("#order .builder").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); return; }
    }
    $(".review__rows", dlg).innerHTML = rows().map(([k, v], i) => `<div class="review__row" style="--i:${i}"><dt>${esc(k)}</dt><dd>${esc(v)}</dd>
      ${STEP_OF[k] ? `<button type="button" class="review__edit" data-edit="${STEP_OF[k]}" aria-label="Change ${esc(k.toLowerCase())}">Change</button>` : "<span></span>"}</div>`).join("");
    $("[data-review-total]", dlg).textContent = rs(price());
    $("[data-review-note]", dlg).textContent = (isFrom() ? "Starting price. We confirm the final price on WhatsApp. " : "") + `A ${S.advance} advance confirms the order.` + (st.modes.photo && !st.menu ? " Send your design photo in the WhatsApp chat right after." : "");
    if (dlg.showModal) dlg.showModal(); else sendNow();
  }
  dlg.addEventListener("click", e => {
    if (e.target === dlg || e.target.closest("[data-review-close]")) { dlg.close(); return; }
    const ed = e.target.closest("[data-edit]");
    if (ed) { dlg.close(); step = STEPS.findIndex(s => s.id === ed.dataset.edit); render("back"); $("#order .builder").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); return; }
    if (e.target.closest("[data-review-send]")) { dlg.close(); sendNow(); }
  });
  function sendNow() {
    const lines = rows().map(([k, v]) => `• ${k}: ${v}`);
    let msg = `Hello ${S.name}! I'd like to order:\n\n${lines.join("\n")}\n\nTotal: ${rs(price())}${isFrom() ? " (starting price, please confirm)" : ""}`;
    if (st.modes.photo && !st.menu) msg += `\n\n📷 I'll send my design photo next.`;
    Snd.chime();
    window.open(waLink(msg), "_blank", "noopener");
    toast("WhatsApp is opening with your order. Press send there.");
  }

  /* ---- events (one listener for the whole form) ---- */
  const form = $(".builder__panel");
  form.addEventListener("submit", e => e.preventDefault());
  form.addEventListener("click", e => {
    const g = e.target.closest("[data-go]");
    if (g) { const i = +g.dataset.go; const vis = visibleSteps(); if (vis.indexOf(i) < vis.indexOf(step) || [...vis.slice(0, vis.indexOf(i))].every(x => check(STEPS[x].id))) { step = i; render(i > step ? "" : "back"); } return; }
    const b = e.target.closest("[data-k], [data-act], [data-design], [data-hint]");
    if (!b) return;
    Snd.tick();
    if (b.dataset.hint) { const ta = $("#f-desc"); ta.value = (ta.value.trim() ? ta.value.trimEnd() + "\n" : "") + b.dataset.hint + ": "; st.describe = ta.value; ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); summary(); return; }
    if (b.dataset.design) { st.design = S.designs.find(d => d.code === b.dataset.design); render(); return; }
    const a = b.dataset.act;
    if (a === "cakes+") { st.cakes = Math.min(10, st.cakes + 1); render(); return; }
    if (a === "cakes-") { st.cakes = Math.max(1, st.cakes - 1); render(); return; }
    if (a === "custom") { st.menu = null; st.what = "cake"; render(); return; }
    if (a === "change") { st.design = null; render(); return; }
    const [k, v] = (b.dataset.k || "").split(":");
    const tog = (set, i) => set.has(i) ? set.delete(i) : set.add(i);
    switch (k) {
      case "what": st.what = v; break;
      case "cups": if (v === "other") { st.cupsOther = true; } else { st.cupsOther = false; st.cups = +v; } break;
      case "occ": st.occasion = st.occasion === v ? "" : v; break;
      case "mode": st.modes[v] = !st.modes[v]; break;
      case "size": st.size = +v; break;
      case "shape": st.shape = +v; break;
      case "fl": st.flavour = +v; break;
      case "ic": st.icing = +v; break;
      case "top": tog(st.toppings, +v); break;
      case "ex": tog(st.extras, +v); break;
      case "time": st.time = v; break;
      case "method": st.method = v; break;
      default: return;
    }
    render();
  });
  form.addEventListener("input", e => {
    const k = e.target.dataset.in; if (!k) return;
    if (k === "eggless") st.eggless = e.target.checked;
    else if (k === "cups") st.cups = Math.max(0, Math.floor(+e.target.value || 0));
    else st[k] = e.target.value;
    if (k === "message") { const c = $("[data-count]"); if (c) c.textContent = st.message.length; }
    summary();
  });
  form.addEventListener("change", e => { if (e.target.dataset.in === "eggless") { st.eggless = e.target.checked; summary(); } });
  nextBtn.addEventListener("click", () => { Snd.tick(); move(1); });
  backBtn.addEventListener("click", () => { Snd.tick(); move(-1); });
  payBtn.addEventListener("click", () => { Snd.tick(); move(1); });
  $("[data-send]").addEventListener("click", send);
  $("[data-reset]").addEventListener("click", () => { resetOrder(); go(0); toast("Order cleared."); });

  // phone total bar, only while the form is on screen
  const paybar = $(".paybar");
  new IntersectionObserver(([e]) => { paybar.classList.toggle("show", e.isIntersecting); document.body.classList.toggle("paybar-on", e.isIntersecting && getComputedStyle(paybar).display !== "none"); }, { threshold: 0, rootMargin: "-30% 0px -20% 0px" }).observe($("#order .builder"));

  function scrollToOrder() { $("#order .builder").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); }
  function orderMenu(m) {
    resetOrder(); st.menu = m;
    if (m.cupcakes) { st.what = "cupcakes"; st.cups = m.cupcakes; }
    const fi = B.flavours.findIndex(f => f.label === m.flavour); if (fi >= 0) st.flavour = fi;
    go(1, true); scrollToOrder(); toast(`${m.name} added. Pick the occasion next.`);
  }
  function useDesign(d) {
    const keep = st.menu ? null : st;
    if (!keep) resetOrder();
    st.menu = null; st.modes.designs = true; st.design = d;
    if (!st.occasion) st.occasion = { Kids: "Kids' party", Wedding: "Wedding", Birthday: "Birthday" }[d.collection] || "";
    go(1, true); scrollToOrder(); toast(`Design ${d.code} added to your order.`);
  }

  render();

  /* ---------- FAQ ---------- */
  $(".faq__list").innerHTML = S.faq.map((f, i) => `<details class="qa"${i === 0 ? " open" : ""}><summary>${esc(f.q)}<i aria-hidden="true"></i></summary><div class="qa__a"><div><p>${esc(f.a)}</p></div></div></details>`).join("");

  /* ---------- final band floats ---------- */
  const fin = $(".final");
  [["a", "img/ing-strawberry-1"], ["b", "img/ing-pistachio-2"], ["c", "img/ing-chocolate-2"], ["d", "img/ing-vanilla-2"]].forEach(([c, p], i) =>
    fin.insertAdjacentHTML("afterbegin", `<div class="final__float ${c}" aria-hidden="true"><div class="f__bob" style="--t:${4 + i * .6}s;--r:${[-14, 18, 8, -20][i]}deg"><img src="${p}.webp" alt="" loading="lazy" width="320" height="320"></div></div>`));

  watch();
})();
