// Bracelet builder: a ring of links you can view in 3D ("Pulsera") or laid out flat ("Recta").
// Each slot is null (plain link in the base color) or a charm { pid, img, face, color, name }:
// img is the product photo and face the crop of the link front in it ([x, y, w, h], fractions).
(function () {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function mount(el, opts = {}) {
    const N = opts.links || 18;
    const METALS = opts.metals || ["plata", "oro"];
    const st = {
      metal: opts.metal || "plata",
      mode: "ring",
      slots: Array.from({ length: N }, (_, i) => (opts.slots && opts.slots[i]) || null),
      target: null,          // slot chosen by the user for the next charm
      angle: -10,            // ring rotation (deg)
      paused: false,
    };

    el.innerHTML = `
      <div class="bld ${opts.compact ? "compact" : ""}">
        <div class="bld-top">
          <div class="bld-toggle" role="group" aria-label="Vista">
            <button type="button" data-mode="ring" class="on">Pulsera</button>
            <button type="button" data-mode="flat">Recta</button>
          </div>
          ${opts.compact ? "" : `<button type="button" class="bld-clear">Vaciar</button>`}
        </div>
        <div class="bld-stage"><div class="bld-ring"></div>
          ${opts.compact ? "" : `<div class="bld-zoom" hidden><button type="button" data-zoom="1" aria-label="Acercar">+</button><button type="button" data-zoom="-1" aria-label="Alejar">−</button></div>
          <div class="bld-focus" hidden><span class="bld-focus-name"></span><button type="button" class="bld-focus-del">Quitar</button><button type="button" class="bld-focus-x" aria-label="Volver a la pulsera">×</button></div>`}
        </div>
        <div class="bld-bottom">
          <span class="bld-label">Base</span>
          <div class="bld-metals">${METALS.map((m) => `<button type="button" class="swatch bld-metal" data-color="${m}" data-metal="${m}" aria-label="${(window.COLORS || {})[m] || m}"></button>`).join("")}</div>
          <span class="bld-count"></span>
        </div>
      </div>`;

    const root = el.querySelector(".bld");
    const stage = el.querySelector(".bld-stage");
    const ring = el.querySelector(".bld-ring");
    let W = 44, R = 130, scaleFlat = 1;
    let engine = null; // WebGL renderer (bracelet3d.js) when available

    function useEngine() {
      if (engine || !window.Bracelet3D || !el.isConnected) return;
      try {
        engine = Bracelet3D.create(stage, {
          links: N,
          zoom: !opts.compact,
          onPick: (i) => {
            // Full builder: tapping a charm shows it up close (with a button to remove it).
            if (!opts.compact && st.slots[i]) return showFocus(i);
            if (opts.onLinkClick) opts.onLinkClick(i, api);
          },
          onZoom: (z) => { if (z < 0.5) hideFocus(); },
        });
      } catch (e) { console.warn("3D no disponible, uso la versión simple", e); return; }
      root.classList.add("webgl");
      const zb = el.querySelector(".bld-zoom");
      if (zb) zb.hidden = false;
      engine.setMode(st.mode, true);
      engine.update(st.slots, st.metal, st.target);
      layout();
    }

    let focused = -1;
    function showFocus(i) {
      const bar = el.querySelector(".bld-focus");
      if (!bar) return;
      focused = i;
      bar.querySelector(".bld-focus-name").textContent = st.slots[i].name;
      bar.hidden = false;
      engine.focus(i);
    }
    function hideFocus() {
      const bar = el.querySelector(".bld-focus");
      if (bar) bar.hidden = true;
      focused = -1;
    }

    function layout() {
      if (!el.isConnected) return window.removeEventListener("resize", layout);
      const w = stage.clientWidth || 400;
      W = Math.max(26, Math.min(46, (w * 0.6 * Math.PI) / N));
      R = (N * W) / (2 * Math.PI) * 1.03;
      scaleFlat = Math.min(1, (w - 24) / (N * W));
      el.style.setProperty("--w", `${W}px`);
      stage.style.height = engine
        ? `${Math.round(Math.min(opts.compact ? 300 : 380, Math.max(230, w * 0.72)))}px`
        : `${Math.round(R * 1.15 + W * 1.6)}px`;
      place();
    }

    // Simple (non-3D) view: show the cropped link front from the product photo.
    function photoFace(s) {
      const [x, y, w, h] = s.face || [0, 0, 1, 1];
      const pos = (v, size) => (size >= 1 ? 0 : (v / (1 - size)) * 100);
      return `<span class="photo-face" style="background-image:url('${s.img}');background-size:${100 / w}% ${100 / h}%;background-position:${pos(x, w)}% ${pos(y, h)}%"></span>`;
    }
    function linkHtml(i) {
      const s = st.slots[i];
      const svg = s ? photoFace(s) : Charms.svg("liso", st.metal, "tile");
      const cls = `bld-link ${s ? "has" : ""} ${st.target === i ? "target" : ""}`;
      return `<div class="${cls}" data-i="${i}" title="${s ? s.name : "Eslabón liso"}"><div class="face">${svg}</div><div class="back" data-color="${st.metal}"></div></div>`;
    }
    function render() {
      if (engine) engine.update(st.slots, st.metal, st.target);
      else ring.innerHTML = st.slots.map((_, i) => linkHtml(i)).join("");
      el.querySelectorAll(".bld-metal").forEach((b) => b.classList.toggle("selected", b.dataset.metal === st.metal));
      const n = st.slots.filter(Boolean).length;
      el.querySelector(".bld-count").textContent = `${n} ${n === 1 ? "charm" : "charms"} · ${N} eslabones`;
      place();
      opts.onChange && opts.onChange(api);
    }

    function place() {
      const flat = st.mode === "flat";
      ring.querySelectorAll(".bld-link").forEach((l) => {
        const k = Number(l.dataset.i) - (N - 1) / 2;
        l.style.transform = flat
          ? `rotateY(0deg) translateZ(0px) translateX(${k * W}px)`
          : `rotateY(${(k * 360) / N}deg) translateZ(${R}px) translateX(0px)`;
      });
      ring.style.transform = flat
        ? `rotateX(0deg) rotateY(${st.angle}deg) scale(${scaleFlat})`
        : `rotateX(-22deg) rotateY(${st.angle}deg) scale(1)`;
    }

    // Morph between ring and flat with a CSS transition.
    let morphTimer;
    function setMode(mode) {
      if (mode === st.mode) return;
      st.mode = mode;
      el.querySelectorAll(".bld-toggle button").forEach((b) => b.classList.toggle("on", b.dataset.mode === mode));
      if (engine) return engine.setMode(mode);
      st.angle = Math.round(st.angle / 360) * 360; // unroll from the front
      root.classList.add("morph");
      place();
      clearTimeout(morphTimer);
      morphTimer = setTimeout(() => root.classList.remove("morph"), 950);
    }

    // Auto-rotate + drag to rotate (ring view only).
    let last = 0, dragging = false, dragX = 0, resumeTimer;
    function tick(t) {
      if (!el.isConnected || engine) return; // view was replaced, or WebGL took over
      const dt = last ? Math.min(50, t - last) : 0;
      last = t;
      if (st.mode === "ring" && !st.paused && !dragging && !reduceMotion && !root.classList.contains("morph")) {
        st.angle += dt * 0.012;
        ring.style.transform = `rotateX(-22deg) rotateY(${st.angle}deg) scale(1)`;
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    stage.addEventListener("pointerdown", (e) => {
      if (st.mode !== "ring" || engine) return;
      dragging = true; dragX = e.clientX; stage.setPointerCapture(e.pointerId); clearTimeout(resumeTimer);
    });
    stage.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      st.angle += (e.clientX - dragX) * 0.5; dragX = e.clientX;
      ring.style.transform = `rotateX(-22deg) rotateY(${st.angle}deg) scale(1)`;
    });
    const endDrag = () => { if (!dragging) return; dragging = false; st.paused = true; resumeTimer = setTimeout(() => (st.paused = false), 2500); };
    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointercancel", endDrag);

    el.addEventListener("click", (e) => {
      const m = e.target.closest(".bld-toggle button");
      if (m) return setMode(m.dataset.mode);
      const metal = e.target.closest(".bld-metal");
      if (metal) { st.metal = metal.dataset.metal; return render(); }
      if (e.target.closest(".bld-clear")) { st.slots.fill(null); st.target = null; return render(); }
      const zb = e.target.closest("[data-zoom]");
      if (zb && engine) return engine.zoomBy(Number(zb.dataset.zoom) * 0.34);
      if (e.target.closest(".bld-focus-x") && engine) { hideFocus(); return engine.resetView(); }
      if (e.target.closest(".bld-focus-del")) {
        const i = focused;
        hideFocus();
        if (engine) engine.resetView();
        if (i >= 0 && opts.onLinkClick) opts.onLinkClick(i, api);
        return;
      }
      const l = e.target.closest(".bld-link");
      if (l && opts.onLinkClick) opts.onLinkClick(Number(l.dataset.i), api);
    });

    // Next slot to fill: the one the user picked, else from the middle outwards.
    function nextFree() {
      if (st.target !== null && !st.slots[st.target]) return st.target;
      const mid = Math.floor((N - 1) / 2);
      for (let d = 0; d < N; d++) {
        for (const i of [mid - d, mid + 1 + d]) if (i >= 0 && i < N && !st.slots[i]) return i;
      }
      return -1;
    }

    const api = {
      get slots() { return st.slots; },
      get metal() { return st.metal; },
      get target() { return st.target; },
      links: N,
      setSlot(i, charm) { st.slots[i] = charm; if (st.target === i) st.target = null; render(); },
      setTarget(i) { st.target = st.target === i ? null : i; render(); },
      nextFree,
      clear() { st.slots.fill(null); st.target = null; render(); },
    };

    window.addEventListener("resize", layout);
    render();
    requestAnimationFrame(layout);
    if (window.Bracelet3D) requestAnimationFrame(useEngine);
    else window.addEventListener("bracelet3d:ready", () => requestAnimationFrame(useEngine), { once: true });
    return api;
  }

  window.Builder = { mount };
})();
