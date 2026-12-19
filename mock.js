(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const money = new Intl.NumberFormat(STORE.locale, { style: "currency", currency: STORE.currency });
  const fmt = (n) => money.format(n);
  const byId = new Map(PRODUCTS.map((p) => [p.id, p]));
  const catBySlug = new Map(CATEGORIES.map((c) => [c.slug, c]));
  // A charm's main category, plus any it is "also" listed in (no category = only under Todos).
  const inCat = (p, slug) => p.category === slug || (p.also || []).includes(slug);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Selected color per product (card + modal share it)
  const selected = {};
  const firstAvailable = (p) => (p.variants.find((v) => v.units > 0) || p.variants[0]).color;
  const sel = (p) => (selected[p.id] ??= firstAvailable(p));
  const variant = (p, color) => p.variants.find((v) => v.color === color);

  // ---------- cart (key = productId|color) ----------
  const CART_KEY = "amalfi-mock-cart";
  let cart = (() => { try { return JSON.parse(localStorage.getItem(CART_KEY)) || {}; } catch { return {}; } })();
  const save = () => localStorage.setItem(CART_KEY, JSON.stringify(cart));
  const inCart = (id, color) => cart[`${id}|${color}`] || 0;
  const left = (p, color) => (variant(p, color)?.units || 0) - inCart(p.id, color);

  function add(p, color, qty = 1) {
    const can = Math.min(qty, left(p, color));
    if (can <= 0) return toast("No quedan más unidades de este color");
    const k = `${p.id}|${color}`;
    cart[k] = (cart[k] || 0) + can;
    save(); renderCartCount(true); renderCart(); refreshStock(p);
    toast(`Añadido: ${p.name} · ${COLORS[color]}`);
  }
  function setQty(key, q) {
    const [id, color] = key.split("|");
    const p = byId.get(id);
    const max = variant(p, color)?.units || 0;
    q = Math.max(0, Math.min(q, max));
    if (q === 0) delete cart[key]; else cart[key] = q;
    if (!lines().length) { builds = []; saveBuilds(); }
    save(); renderCartCount(); renderCart(); refreshStock(p);
  }
  const lines = () => Object.entries(cart).filter(([k]) => byId.has(k.split("|")[0]));
  const subtotal = () => lines().reduce((s, [k, q]) => s + byId.get(k.split("|")[0]).price * q, 0);
  // Every 6 charms in the cart make one base bracelet free (a set counts as its 3 charms).
  const CHARM_COUNT = { link: 1, dangle: 1, double: 1, set: 3 };
  function gift() {
    let charms = 0; const bases = [];
    lines().forEach(([k, q]) => { const p = byId.get(k.split("|")[0]); charms += (CHARM_COUNT[p.shape] || 0) * q; if (p.shape === "bracelet") for (let i = 0; i < q; i++) bases.push(p.price); });
    bases.sort((a, b) => a - b);
    const free = Math.min(bases.length, Math.floor(charms / 6));
    return { free, off: bases.slice(0, free).reduce((s, v) => s + v, 0), need: bases.length > free ? (free + 1) * 6 - charms : 0 };
  }
  const total = () => subtotal() - gift().off;

  // Product photo for the chosen color (falls back to any photo the product has).
  const photoOf = (p, color) => (p.images && (p.images[color] || Object.values(p.images)[0])) || "";
  const pimg = (p, color, eager) => `<img src="${photoOf(p, color)}" alt="${esc(p.name)}" ${eager ? "" : "loading=\"lazy\""} decoding="async">`;

  // ---------- header: categories ----------
  function catCircle(c, active) {
    return `<a class="cat ${active ? "active" : ""}" href="#/c/${c.slug}">
      <span class="cat-img"><img src="${c.image}" alt=""></span><span class="cat-name">${esc(c.name)}</span></a>`;
  }
  // After a click in the strip, the chosen category slides (instead of jumping) to the middle.
  let slideNext = false;
  // A category picked from the menu (or the nav) bursts from its circle in the strip once that is
  // centred, instead of from the menu link, which on phones sits at the edge of the screen.
  let pendingBurst = null;
  const burstFromCircle = (slug, href) => Themes.burst(slug, ...center($(`#cats a[href="${href}"] .cat-img`)), () => $(`#cats a[href="${href}"] .cat-img`));
  const center = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  function renderCats(activeSlug) {
    const strip = $("#cats"), keep = strip.scrollLeft;
    strip.innerHTML = CATEGORIES.filter((c) => !c.hidden).map((c) => catCircle(c, c.slug === activeSlug)).join("");
    fitCats();
    strip.scrollTo({ left: keep, behavior: "instant" });
    const act = $(".cat.active", strip);
    // The category's corner scene (stops by itself on pages that are not a category).
    if (window.Themes) Themes.scene(activeSlug, { circle: () => $(`#cats a[href="#/c/${activeSlug}"] .cat-img`) });
    const smooth = slideNext; slideNext = false;
    const pend = pendingBurst; pendingBurst = null;
    if (act) requestAnimationFrame(() => {
      const a = act.getBoundingClientRect(), s = strip.getBoundingClientRect();
      strip.scrollTo({ left: strip.scrollLeft + (a.left - s.left) - (s.width - a.width) / 2, behavior: smooth ? "smooth" : "instant" });
      if (pend && act.getAttribute("href") === pend.href) burstFromCircle(pend.slug, pend.href);
    });
    else if (pend) Themes.burst(pend.slug, ...pend.at);
  }
  $("#dropdown-menu").innerHTML = `<a href="#/charms">Todos</a>` + CATEGORIES.filter((c) => !c.hidden).map((c) => `<a href="#/c/${c.slug}">${esc(c.name)}</a>`).join("");
  // The menu opens on hover/focus (CSS). After picking a category, close it and keep it closed
  // until the pointer leaves it or the "Charms" button is used again.
  const dropdown = $(".dropdown");
  $("#dropdown-menu").addEventListener("click", (e) => {
    if (!e.target.closest("a")) return;
    dropdown.classList.add("closed");
    document.activeElement?.blur();
  });
  dropdown.addEventListener("mouseleave", () => dropdown.classList.remove("closed"));
  $(".dropdown-toggle").addEventListener("pointerdown", () => dropdown.classList.remove("closed"));
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#/c/"], a[href="#/charms"]');
    if (!a || !window.Themes) return;
    const slug = a.getAttribute("href") === "#/charms" ? "todos" : a.getAttribute("href").slice(4);
    const href = a.getAttribute("href"), at = center(a.querySelector(".cat-img") || a);
    if (a.closest("#cats")) {
      // In the strip the burst starts now and follows the circle as it slides to the middle
      // (the strip is redrawn, so the circle is looked up again each frame).
      slideNext = true;
      Themes.burst(slug, ...at, () => $(`#cats a[href="${href}"] .cat-img`));
    } else if ($(`#cats a[href="${href}"]`)) {
      if (location.hash === href) burstFromCircle(slug, href); // already open: nothing re-renders
      else pendingBurst = { slug, href, at };
    } else Themes.burst(slug, ...at);
  });
  // The circles always fill the whole width: as many whole ones as fit (all of them when there is room), stretched
  // evenly, so the row never ends in a gap or a cut-off circle. The arrows move one screenful.
  function fitCats() {
    const strip = $("#cats"), n = strip.children.length; if (!n) return;
    const phone = innerWidth <= 720, min = phone ? 68 : 104, gap = parseFloat(getComputedStyle(strip).columnGap) || 0;
    const w = strip.clientWidth - parseFloat(getComputedStyle(strip).paddingLeft) - parseFloat(getComputedStyle(strip).paddingRight);
    const k = Math.max(1, Math.min(n, Math.floor((w + gap) / (min + gap))));
    strip.style.setProperty("--cat-w", (w - gap * (k - 1)) / k + "px");
    strip.dataset.page = k;
  }
  addEventListener("resize", fitCats);
  const catPage = () => { const s = $("#cats"), c = s.firstElementChild; return c ? (c.offsetWidth + (parseFloat(getComputedStyle(s).columnGap) || 0)) * (+s.dataset.page || 1) : 400; };
  $("#cats-left").onclick = () => $("#cats").scrollBy({ left: -catPage() });
  $("#cats-right").onclick = () => $("#cats").scrollBy({ left: catPage() });

  // ---------- product card ----------
  function stockText(p, color) {
    const n = left(p, color);
    const total = variant(p, color)?.units || 0;
    let cls = "", text;
    if (total === 0) { cls = "out"; text = "agotado"; }
    else if (n <= 0) { cls = "low"; text = "ya tienes todas en tu carrito"; }
    else if (n === 1) { cls = "low"; text = "¡solo queda 1 unidad!"; }
    else if (n <= 3) { cls = "low"; text = `¡solo quedan ${n} unidades!`; }
    else text = `${n} unidades disponibles`;
    return { cls, html: `<span class="stock-color">${COLORS[color]}</span><span class="stock-sep">·</span>${text}` };
  }
  let flashPid = null; // product whose color was just changed
  function swatches(p, color) {
    return p.variants.map((v) => `<button class="swatch ${v.color === color ? "selected" : ""} ${v.units === 0 ? "soldout" : ""}"
      data-color="${v.color}" data-pid="${p.id}" title="${COLORS[v.color]}${v.units === 0 ? " (agotado)" : ""}" aria-label="${COLORS[v.color]}"></button>`).join("");
  }
  function card(p) {
    const color = sel(p);
    const st = stockText(p, color);
    const allOut = p.variants.every((v) => v.units === 0);
    return `<article class="card" data-pid="${p.id}">
      <div class="card-img" data-open="${p.id}">
        ${p.compareAt ? `<span class="badge-sale">-${Math.round((1 - p.price / p.compareAt) * 100)}%</span>` : ""}
        ${pimg(p, color)}
        ${allOut ? `<span class="badge-out">AGOTADO</span>` : ""}
      </div>
      <h3 class="card-name" data-open="${p.id}">${esc(p.name)}</h3>
      <div class="price">${fmt(p.price)} ${p.compareAt ? `<s>${fmt(p.compareAt)}</s>` : ""}</div>
      <div class="swatches">${swatches(p, color)}</div>
      <div class="stock ${st.cls} ${flashPid === p.id ? "flash" : ""}">${st.html}</div>
      <button class="btn-add" data-add="${p.id}" ${left(p, color) <= 0 ? "disabled" : ""}>${variant(p, color).units === 0 ? "Agotado" : "Añadir"}</button>
    </article>`;
  }
  function refreshStock(p) {
    document.querySelectorAll(`.card[data-pid="${p.id}"]`).forEach((el) => { el.outerHTML = card(p); });
    if (modalPid === p.id) openModal(p.id, true);
  }

  // ---------- views ----------
  function viewGrid(title, sub, list) {
    const sort = sortMode;
    const sorted = [...list].sort((a, b) =>
      sort === "price-asc" ? a.price - b.price : sort === "price-desc" ? b.price - a.price :
      sort === "name" ? a.name.localeCompare(b.name) : 0);
    $("#view").innerHTML = `
      <h1 class="page-title">${esc(title)}</h1>
      ${sub ? `<p class="page-sub">${esc(sub)}</p>` : ""}
      <div class="toolbar"><span>${list.length} productos</span>
        <label>Ordenar: <select id="sort">
          <option value="">Destacados</option><option value="price-asc">Precio: menor a mayor</option>
          <option value="price-desc">Precio: mayor a menor</option><option value="name">Nombre A–Z</option>
        </select></label></div>
      ${list.length ? `<section class="grid">${sorted.map(card).join("")}</section>` : `<p class="empty">No hay productos en esta categoría todavía.</p>`}`;
    const s = $("#sort");
    if (s) { s.value = sort; s.onchange = () => { sortMode = s.value; route(); }; }
  }
  let sortMode = "";
  let afterSwatch = null; // set by views that show swatches outside product cards

  // ---------- home (5 sections) ----------
  // Photo slots: placeholders until Jazmín sends real photos.
  const pic = (file, alt, cls = "") => `<div class="photo real ${cls}"><img src="img/${file}" alt="${alt}" loading="lazy"></div>`;
  const photo = (inner, label, cls = "") => `<div class="photo ${cls}">${inner}<span class="photo-tag">${label}</span></div>`;

  function viewHome() {
    $("#view").innerHTML = `
      <section class="hero">
        <div class="hero-text">
          <span class="hero-kicker">Navidad en Amalfi</span>
          <h1>Por cada 6 charms,<br>la pulsera es de regalo</h1>
          <p>Elegí tus favoritos y armá una pulsera única.</p>
          <a class="btn-rect light" href="#/arma">Armá tu pulsera</a>
        </div>
        <div class="hero-photos">
          ${pic("pulsera-dorada.jpg", "Pulsera italiana gold")}
          ${pic("pulsera-plateada.jpg", "Pulsera italiana silver")}
        </div>
      </section>

      <section class="how">
        <div class="how-text">
          <h2 class="kicker-title">Pulseras italianas y charms: cómo funcionan</h2>
          <p>Una pulsera italiana está hecha de pequeños eslabones de acero inoxidable de 9 mm unidos entre sí. Cada eslabón se abre y se cierra, así que podés reemplazar cualquiera por un charm con el diseño que más te guste.</p>
          <p>Combiná charms de colores, letras, animales o fechas especiales en silver o gold. Todos nuestros charms son compatibles con las pulseras italianas estándar.</p>
          <p>¿Es tu primera pulsera? Elegí una base, sumá tus charms y ajustá el largo agregando o quitando eslabones.</p>
        </div>
        <div class="how-photos">
          ${pic("charm-reloj.jpg", "Charm reloj sobre eslabón")}
          ${pic("charm-corona-navidad.jpg", "Charm corona navideña")}
          ${pic("charm-rosa-colgante.jpg", "Charm colgante rosa")}
        </div>
      </section>

      <section class="build">
        <div class="steps">
          <h2 class="serif-title">Así se arma tu pulsera</h2>
          <div class="steps-row">
            <div class="step"><div class="arch">${pic("pulsera-plateada.jpg", "")}</div><h3>Elegí la base</h3><p>Silver o gold.</p></div>
            <div class="step"><div class="arch">${pic("charm-doble-cristales.jpg", "")}</div><h3>Sumá tus charms</h3><p>Flores, letras, animales y más.</p></div>
            <div class="step"><div class="arch">${pic("charm-rosa-colgante.jpg", "")}</div><h3>Combiná y usala</h3><p>Cambiala cuando quieras.</p></div>
          </div>
          <a class="btn-rect" href="#/arma">Armá tu pulsera</a>
        </div>
        <div class="build-preview" id="home-builder"></div>
      </section>

      <section class="collections">
        <h2 class="serif-title">Productos y colecciones</h2>
        <div class="coll-row">
          <a class="coll" href="#/c/sets">${pic("set-musica.jpg", "Set de charms")}<span class="btn-rect">Sets</span></a>
          <a class="coll" href="#/c/herramientas">${pic("herramienta.jpg", "Herramienta para abrir eslabones")}<span class="btn-rect">Herramientas</span></a>
        </div>
      </section>`;

    // Sample bracelet on the home page: a few real charms in the middle.
    const demo = Object.fromEntries(PRODUCTS.filter((p) => p.face && p.variants[0].color === "plata").slice(0, 4)
      .map((p, k) => [7 + k, { pid: p.id, img: photoOf(p, "plata"), face: p.face, color: "plata", name: p.name }]));
    // Beach banner on top (body.home shows it and hides the header logo). With "reduce motion" on, it stays on its first frame.
    document.body.classList.add("home");
    const banner = $(".banner video");
    if (banner && !matchMedia("(prefers-reduced-motion: reduce)").matches) banner.play().catch(() => {});
    pastBanner();
    Builder.mount($("#home-builder"), { compact: true, slots: demo, metals: METALS, onLinkClick: () => (location.hash = "#/arma") });
  }

  // ---------- bracelet builder page ----------
  const BUILDS_KEY = "amalfi-mock-builds";
  let builds = (() => { try { return JSON.parse(localStorage.getItem(BUILDS_KEY)) || []; } catch { return []; } })();
  const saveBuilds = () => localStorage.setItem(BUILDS_KEY, JSON.stringify(builds));
  const BASE_COLOR = { plata: "silver", oro: "gold" };
  // One bracelet base product per metal (Silver and Gold are sold separately).
  const BASES = Object.fromEntries(PRODUCTS.filter((p) => p.shape === "bracelet").map((p) => [p.variants[0].color, p]));
  const METALS = Object.keys(BASES);
  // Charms that can go on the 3D bracelet: links with a straight-on photo (a crop of the link front).
  const PICKABLE = PRODUCTS.filter((p) => p.shape === "link" && p.face);
  let pickCat = "";

  function viewBuilder() {
    $("#view").innerHTML = `
      <h1 class="page-title">Armá tu pulsera</h1>
      <p class="page-sub">Elegí la base, tocá un charm para sumarlo · tocá un eslabón libre para elegir dónde va · tocá un charm de la pulsera para verlo de cerca o quitarlo</p>
      <div class="arma">
        <div class="arma-left">
          <div id="arma-builder"></div>
          <div class="arma-sum" id="arma-sum"></div>
        </div>
        <div class="arma-right">
          <div class="chips" id="pick-chips"></div>
          <div class="pick-grid" id="pick-grid"></div>
        </div>
      </div>`;

    const used = (p, color) => bld.slots.filter((s) => s && s.pid === p.id && s.color === color).length;
    const avail = (p, color) => left(p, color) - used(p, color);

    function renderSum() {
      const charms = bld.slots.filter(Boolean), BASE = BASES[bld.metal];
      const free = charms.length >= 6; // with 6 charms the base is a gift
      const sum = (free ? 0 : BASE.price) + charms.reduce((t, s) => t + byId.get(s.pid).price, 0);
      $("#arma-sum").innerHTML = `
        <div class="sum-line"><span>Base ${BASE_COLOR[bld.metal]} · ${bld.links} eslabones</span><span>${free ? "De regalo" : fmt(BASE.price)}</span></div>
        <div class="sum-line"><span>${charms.length} ${charms.length === 1 ? "charm" : "charms"}</span><span>${fmt(sum - (free ? 0 : BASE.price))}</span></div>
        ${free ? "" : `<div class="sum-line"><span>Con ${6 - charms.length} ${6 - charms.length === 1 ? "charm" : "charms"} más, la base es de regalo</span><span></span></div>`}
        <div class="sum-line total"><span>Total</span><span>${fmt(sum)}</span></div>
        <button class="btn-add" id="arma-add" ${left(BASE, bld.metal) <= 0 ? "disabled" : ""}>${left(BASE, bld.metal) <= 0 ? "Base agotada en este color" : "Añadir al carrito"}</button>`;
      $("#arma-add").onclick = addBuild;
    }

    function renderPicker() {
      const cats = CATEGORIES.filter((c) => PICKABLE.some((p) => inCat(p, c.slug)));
      $("#pick-chips").innerHTML = [`<button class="chip ${pickCat ? "" : "on"}" data-cat="">Todos</button>`,
        ...cats.map((c) => `<button class="chip ${pickCat === c.slug ? "on" : ""}" data-cat="${c.slug}">${esc(c.name)}</button>`)].join("");
      $("#pick-grid").innerHTML = PICKABLE.filter((p) => !pickCat || inCat(p, pickCat)).map((p) => {
        const color = sel(p), n = avail(p, color);
        return `<div class="pick" data-pid="${p.id}">
          <button class="pick-img" data-pick="${p.id}" ${n <= 0 ? "disabled" : ""} aria-label="Sumar ${esc(p.name)}">${pimg(p, color)}<span class="pick-plus">+</span></button>
          <div class="pick-name">${esc(p.name.replace(/^Charm /, ""))}</div>
          <div class="pick-price">${fmt(p.price)}</div>
          <div class="swatches">${swatches(p, color)}</div>
          <div class="pick-left ${n <= 3 ? "low" : ""}">${n <= 0 ? "sin unidades" : `quedan ${n}`}</div>
        </div>`;
      }).join("");
    }

    let ready = false;
    const bld = Builder.mount($("#arma-builder"), {
      metals: METALS,
      onChange: () => { if (ready) { renderSum(); renderPicker(); } },
      onLinkClick: (i, api) => {
        if (api.slots[i]) { const s = api.slots[i]; api.setSlot(i, null); toast(`Quitado: ${s.name}`); }
        else api.setTarget(i);
      },
    });
    ready = true;
    renderSum(); renderPicker();
    afterSwatch = () => renderPicker();

    $("#pick-chips").onclick = (e) => { const c = e.target.closest(".chip"); if (c) { pickCat = c.dataset.cat; renderPicker(); } };
    $("#pick-grid").onclick = (e) => {
      const b = e.target.closest("[data-pick]");
      if (!b) return;
      const p = byId.get(b.dataset.pick), color = sel(p);
      if (avail(p, color) <= 0) return toast("No quedan más unidades de este color");
      const i = bld.nextFree();
      if (i < 0) return toast("Tu pulsera ya está completa");
      bld.setSlot(i, { pid: p.id, img: photoOf(p, color), face: p.face, color, name: p.name.replace(/^Charm /, "") });
    };

    function addBuild() {
      const BASE = BASES[bld.metal];
      if (left(BASE, bld.metal) <= 0) return toast("La base no tiene unidades en este color");
      const charms = bld.slots.filter(Boolean);
      const k = `${BASE.id}|${bld.metal}`;
      cart[k] = (cart[k] || 0) + 1;
      charms.forEach((s) => { const ck = `${s.pid}|${s.color}`; cart[ck] = (cart[ck] || 0) + 1; });
      const order = bld.slots.map((s, i) => s && `#${i + 1} ${s.name} (${COLORS[s.color]})`).filter(Boolean);
      builds.push(`base ${BASE_COLOR[bld.metal]}, ${bld.links} eslabones${order.length ? `; charms de izquierda a derecha: ${order.join(", ")}` : ""}`);
      save(); saveBuilds(); renderCartCount(true); renderCart();
      bld.clear();
      toast("Pulsera añadida al carrito");
    }
  }

  function route() {
    const h = location.hash.replace(/^#\/?/, "");
    const [kind, arg] = h.split("/");
    document.querySelectorAll(".nav > a, .nav-split > a").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#/${h}` || (h === "" && a.getAttribute("href") === "#/")));
    const q = $("#search-input").value.trim().toLowerCase();
    afterSwatch = null;
    // viewHome() turns these back on. While a page opened from the video glides into place, the video stays (see below).
    if (!document.body.dataset.leaving) { document.body.classList.remove("home"); $(".banner video").pause(); }

    if (q) {
      renderCats(null);
      return viewGrid(`Resultados: “${$("#search-input").value.trim()}”`, "", PRODUCTS.filter((p) => p.name.toLowerCase().includes(q)));
    }
    if (kind === "c" && catBySlug.has(arg)) {
      renderCats(arg);
      return viewGrid(catBySlug.get(arg).name, "", PRODUCTS.filter((p) => inCat(p, arg)));
    }
    if (kind === "nosotros") {
      renderCats(null);
      $("#view").innerHTML = `<h1 class="page-title">Sobre nosotros</h1><div class="text-page"><p>Texto de ejemplo: aquí va la historia de la tienda, quién está detrás y por qué amamos los charms italianos.</p></div>`;
      return;
    }
    if (kind === "contacto") {
      renderCats(null);
      $("#view").innerHTML = `<h1 class="page-title">Contacto</h1><div class="text-page"><p>Escríbenos por WhatsApp y te respondemos lo antes posible.</p><p><a class="btn-add" style="display:inline-block;width:auto;padding:13px 28px" href="https://wa.me/${STORE.whatsapp}" target="_blank" rel="noopener">Escribir por WhatsApp</a></p></div>`;
      return;
    }
    if (kind === "charms") {
      renderCats(null);
      return viewGrid("Todos los charms", "Charms italianos de acero inoxidable · Armá tu pulsera", PRODUCTS);
    }
    if (kind === "arma") { renderCats(null); return viewBuilder(); }
    renderCats(null);
    viewHome();
  }
  // Home layout. The default is the full-screen, YSL-style one; the earlier examples stay reachable by link:
  // ?banner=vidrio (frosted menu over a shorter banner), ?menu=blanco (the same with a solid white menu) and
  // ?banner=abajo (the banner under the categories). ?banner=completo still opens the default.
  const opt = new URLSearchParams(location.search), layout = opt.get("menu") === "blanco" ? "blanco" : opt.get("banner");
  if (layout === "blanco") document.body.classList.add("menu-white");
  else if (layout === "abajo") { document.body.classList.add("banner-below"); $(".cats-wrap").after($(".banner")); }
  else if (layout !== "vidrio") document.body.classList.add("full");
  // Full-screen version: on desktop the links sit on both sides of a centred logo (like YSL); on phones the usual
  // search · logo · cart row with the links underneath.
  if (document.body.classList.contains("full")) {
    const top = $(".header-top"), nav = $(".header .nav"), logo = $(".header-top .logo"), search = $("#search-toggle"), cart = $("#cart-open");
    const links = [...nav.children], wide = matchMedia("(min-width: 900px)");
    const left = Object.assign(document.createElement("nav"), { className: "nav-split left" }), right = Object.assign(document.createElement("nav"), { className: "nav-split right" });
    left.setAttribute("aria-label", "Principal"); right.setAttribute("aria-label", "Más");
    const layout = () => {
      if (wide.matches) { left.replaceChildren(...links.slice(0, 3)); right.replaceChildren(...links.slice(3), search, cart); top.replaceChildren(left, logo, right); top.classList.add("split"); nav.replaceChildren(); }
      else { top.replaceChildren(search, logo, cart); top.classList.remove("split"); nav.replaceChildren(...links); }
      if (typeof pastBanner === "function") pastBanner();
    };
    layout(); wide.addEventListener("change", layout);
  }
  function pastBanner() {
    const b = document.body, full = b.classList.contains("full"), hh = $(".header").offsetHeight;
    const ch = $(".cats-wrap").offsetHeight;
    if (full) { b.style.setProperty("--cats-h", ch + "px"); b.style.setProperty("--header-h", hh + "px"); } // the categories sit over the bottom of the video, then stick under the menu
    // Full-screen version: the menu turns white once the categories reach it and stick (the last of the video goes under them).
    const past = full ? $(".cats-wrap").getBoundingClientRect().top <= hh + 1 : $("#view").getBoundingClientRect().top < hh;
    b.classList.toggle("past-banner", b.classList.contains("home") && past);
  }
  addEventListener("scroll", pastBanner, { passive: true }); addEventListener("resize", pastBanner); pastBanner();

  // Full-screen version, like YSL: the page never rests halfway through the video. A scroll down from the video
  // glides to where the categories meet the menu; a scroll up from there glides back to the top.
  if (document.body.classList.contains("full")) {
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let busy = false, timer = 0, prev = scrollY, lastDir = 0;
    const stop = () => { const b = $(".banner"); return b.offsetHeight - $(".cats-wrap").offsetHeight - $(".header").offsetHeight; }; // where the categories stick
    const active = () => document.body.classList.contains("home") && !document.querySelector("#overlay:not(.hidden), .modal:not(.hidden)");
    const glide = (to, then) => {
      busy = true;
      const from = scrollY, t0 = performance.now(), ms = still.matches ? 0 : 250;
      const step = (now) => {
        const k = ms ? Math.min(1, (now - t0) / ms) : 1, e = 1 - Math.pow(1 - k, 3);
        window.scrollTo({ top: from + (to - from) * e, behavior: "instant" });
        if (k < 1) requestAnimationFrame(step); else { if (then) then(); setTimeout(() => { busy = false; }, 120); }
      };
      requestAnimationFrame(step);
    };
    // Where a move in direction dir (1 down, -1 up) should land, or null to scroll normally.
    const target = (dir) => {
      const T = stop(), y = scrollY;
      if (dir > 0 && y < T - 1) return T;
      if (dir < 0 && y > 0 && y <= T + 1) return 0;
      return null;
    };
    addEventListener("wheel", (e) => {
      if (!active() || e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      if (busy) { e.preventDefault(); return; } // swallow the trackpad's momentum while gliding
      const dir = Math.sign(e.deltaY), T = stop();
      // scrolling up from the page: once the next step would reach into the video, go all the way up
      const to = target(dir) ?? (dir < 0 && scrollY > T && scrollY + e.deltaY < T ? 0 : null);
      if (to !== null) { e.preventDefault(); glide(to); }
    }, { passive: false });
    addEventListener("keydown", (e) => {
      if (!active() || e.target.closest("input, textarea, select, [contenteditable]")) return;
      const dir = ["ArrowDown", "PageDown", " "].includes(e.key) && !e.shiftKey ? 1 : ["ArrowUp", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey) ? -1 : 0;
      if (!dir) return;
      if (busy) { e.preventDefault(); return; }
      const to = target(dir);
      if (to !== null) { e.preventDefault(); glide(to); }
    });
    // A link from the video (a category, the menu, the dropdown) first glides down to where the categories meet the
    // menu, which is exactly how the next page starts, and only then opens it, so it slides instead of jumping.
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="#/"]');
      if (!a || a.getAttribute("href") === "#/" || e.ctrlKey || e.metaKey || e.shiftKey || !active() || busy || scrollY >= stop() - 1) return;
      e.preventDefault();
      // The new page renders at once under the video and slides up with it; once the categories meet the menu the
      // video is dropped and the page sits at its top, which looks the same.
      const b = document.body;
      b.dataset.leaving = "1";
      location.hash = a.getAttribute("href");
      glide(stop(), () => {
        delete b.dataset.leaving;
        if (location.hash === "#/" || location.hash === "") return; // went back home meanwhile
        b.classList.remove("home"); $(".banner video").pause();
        window.scrollTo({ top: 0, behavior: "instant" }); pastBanner();
      });
    });
    // Touch, scrollbar and anything else: when scrolling stops halfway, finish the move in the direction it went.
    addEventListener("scroll", () => {
      const y = scrollY; if (y !== prev) lastDir = Math.sign(y - prev); prev = y;
      if (busy) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        const y = scrollY, T = stop();
        if (active() && y > 1 && y < T - 1 && !busy) glide(lastDir > 0 ? T : 0);
      }, 140);
    }, { passive: true });
  }
  // Leaving the home page changes the layout (the video goes away), so the new page starts at the top at once.
  window.addEventListener("hashchange", () => { const fromHome = document.body.classList.contains("home"); $("#search-input").value = ""; route(); if (!document.body.dataset.leaving) window.scrollTo({ top: 0, behavior: fromHome ? "instant" : "smooth" }); });

  // ---------- events (delegated) ----------
  document.addEventListener("click", (e) => {
    const sw = e.target.closest(".swatch[data-pid]");
    if (sw) {
      const p = byId.get(sw.dataset.pid);
      selected[p.id] = sw.dataset.color;
      flashPid = p.id;
      refreshStock(p);
      flashPid = null;
      if (afterSwatch) afterSwatch(p);
      return;
    }
    const addBtn = e.target.closest("[data-add]");
    if (addBtn) {
      const p = byId.get(addBtn.dataset.add);
      const qty = addBtn.dataset.qty ? Number(addBtn.dataset.qty) : 1;
      add(p, sel(p), qty);
      return;
    }
    const open = e.target.closest("[data-open]");
    if (open) return openModal(open.dataset.open);
    if (e.target.closest("[data-close]")) return closeModal();
  });

  // ---------- big product view ----------
  let modalPid = null, modalQty = 1;
  function openModal(id, keepQty) {
    const p = byId.get(id);
    if (!keepQty) modalQty = 1;
    modalPid = id;
    const color = sel(p);
    const st = stockText(p, color);
    const max = Math.max(1, left(p, color));
    modalQty = Math.min(modalQty, max);
    $("#modal-card").innerHTML = `
      <button class="icon-btn modal-close" data-close aria-label="Cerrar">✕</button>
      <div class="modal-img">${pimg(p, color, true)}</div>
      <div class="modal-info">
        ${p.category ? `<span class="modal-cat">${esc(catBySlug.get(p.category).name)}</span>` : ""}
        <h2>${esc(p.name)}</h2>
        <div class="price">${fmt(p.price)} ${p.compareAt ? `<s>${fmt(p.compareAt)}</s>` : ""}</div>
        <div class="swatches">${swatches(p, color)}</div>
        <div class="stock ${st.cls} ${flashPid === p.id ? "flash" : ""}">${st.html}</div>
        <p class="modal-desc">${esc(p.description)}</p>
        <div class="qty-row">
          <div class="qty"><button id="mq-minus" aria-label="Menos">−</button><span>${modalQty}</span><button id="mq-plus" aria-label="Más">+</button></div>
        </div>
        <button class="btn-add" data-add="${p.id}" data-qty="${modalQty}" ${left(p, color) <= 0 ? "disabled" : ""}>Añadir al carrito</button>
      </div>`;
    $("#mq-minus").onclick = () => { modalQty = Math.max(1, modalQty - 1); openModal(id, true); };
    $("#mq-plus").onclick = () => { modalQty = Math.min(max, modalQty + 1); openModal(id, true); };
    $("#modal").classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    modalPid = null;
    $("#modal").classList.add("hidden");
    document.body.style.overflow = "";
  }

  // ---------- cart drawer ----------
  function renderCartCount(bump) {
    const n = lines().reduce((s, [, q]) => s + q, 0);
    const el = $("#cart-count");
    el.textContent = n;
    if (bump) { el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); }
  }
  function renderCart() {
    const ls = lines();
    $("#cart-total").textContent = fmt(total());
    $("#checkout").disabled = ls.length === 0;
    if (!ls.length) { $("#cart-items").innerHTML = `<p class="empty">Tu carrito está vacío.</p>`; return; }
    const g = gift();
    const giftLine = (g.off ? `<p class="promo">${g.free === 1 ? "Pulsera de regalo" : `${g.free} pulseras de regalo`} por cada 6 charms: −${fmt(g.off)}</p>` : "")
      + (g.need ? `<p class="promo">Sumá ${g.need === 1 ? "1 charm más" : `${g.need} charms más`} y tu pulsera es de regalo.</p>` : "");
    $("#cart-items").innerHTML = giftLine + (builds.length ? `<p class="promo">Incluye ${builds.length === 1 ? "1 pulsera armada" : `${builds.length} pulseras armadas`}: el orden de los charms va en tu mensaje.</p>` : "") + ls.map(([k, q]) => {
      const [id, color] = k.split("|");
      const p = byId.get(id);
      return `<div class="line">
        <div class="line-img">${pimg(p, color)}</div>
        <div><div class="line-name">${esc(p.name)}</div><div class="line-sub">${COLORS[color]} · ${fmt(p.price)}</div>
          <button class="line-remove" data-key="${k}" data-rm>Quitar</button></div>
        <div class="qty"><button data-key="${k}" data-d="-1">−</button><span>${q}</span><button data-key="${k}" data-d="1">+</button></div>
      </div>`;
    }).join("");
  }
  $("#cart-items").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-key]");
    if (!b) return;
    const k = b.dataset.key;
    if (b.hasAttribute("data-rm")) return setQty(k, 0);
    const d = Number(b.dataset.d);
    const [id, color] = k.split("|");
    if (d > 0 && left(byId.get(id), color) <= 0) return toast("No quedan más unidades de este color");
    setQty(k, (cart[k] || 0) + d);
  });
  const openCart = () => { renderCart(); $("#overlay").classList.remove("hidden"); $("#drawer").classList.remove("hidden"); };
  const closeCart = () => { $("#overlay").classList.add("hidden"); $("#drawer").classList.add("hidden"); };
  $("#cart-open").onclick = openCart;
  $("#cart-close").onclick = closeCart;
  $("#overlay").onclick = closeCart;
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeModal(); closeCart(); } });

  $("#checkout").onclick = () => {
    const ls = lines();
    if (!ls.length) return;
    const name = $("#cust-name").value.trim();
    const msg = [
      `¡Hola ${STORE.name}! Quiero hacer este pedido:`, "",
      ...ls.map(([k, q]) => {
        const [id, color] = k.split("|");
        const p = byId.get(id);
        return `• ${q} × ${p.name} (${COLORS[color]}) — ${fmt(p.price * q)}`;
      }),
      ...(builds.length ? ["", ...builds.map((b, i) => `Pulsera armada ${i + 1}: ${b}`)] : []),
      ...(gift().off ? ["", `Pulsera de regalo por cada 6 charms: −${fmt(gift().off)}`] : []),
      "", `Total: ${fmt(total())}`,
      ...(name ? [`Nombre: ${name}`] : []),
    ].join("\n");
    window.open(`https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  };

  // ---------- search ----------
  $("#search-toggle").onclick = () => { $("#search-bar").classList.toggle("hidden"); $("#search-input").focus(); };
  $("#search-input").addEventListener("input", route);

  // ---------- toast ----------
  let tt;
  function toast(m) {
    const t = $("#toast");
    t.textContent = m; t.classList.remove("hidden");
    clearTimeout(tt); tt = setTimeout(() => t.classList.add("hidden"), 1800);
  }

  renderCartCount();
  route();
})();
