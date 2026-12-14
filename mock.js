(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const money = new Intl.NumberFormat(STORE.locale, { style: "currency", currency: STORE.currency });
  const fmt = (n) => money.format(n);
  const byId = new Map(PRODUCTS.map((p) => [p.id, p]));
  const catBySlug = new Map(CATEGORIES.map((c) => [c.slug, c]));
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
    save(); renderCartCount(); renderCart(); refreshStock(p);
  }
  const lines = () => Object.entries(cart).filter(([k]) => byId.has(k.split("|")[0]));
  const total = () => lines().reduce((s, [k, q]) => s + byId.get(k.split("|")[0]).price * q, 0);

  // ---------- header: categories ----------
  function catCircle(c, active) {
    const [d, m, s] = c.icon;
    return `<a class="cat ${active ? "active" : ""}" href="#/c/${c.slug}">
      <span class="cat-img">${Charms.svg(d, m, s)}</span><span class="cat-name">${esc(c.name)}</span></a>`;
  }
  function renderCats(activeSlug) {
    $("#cats").innerHTML = CATEGORIES.map((c) => catCircle(c, c.slug === activeSlug)).join("");
    const strip = $("#cats"), act = $(".cat.active", strip);
    if (act) requestAnimationFrame(() => {
      const a = act.getBoundingClientRect(), s = strip.getBoundingClientRect();
      strip.scrollTo({ left: strip.scrollLeft + (a.left - s.left) - (s.width - a.width) / 2, behavior: "instant" });
    });
  }
  $("#dropdown-menu").innerHTML = CATEGORIES.map((c) => `<a href="#/c/${c.slug}">${esc(c.name)}</a>`).join("");
  $("#cats-left").onclick = () => $("#cats").scrollBy({ left: -400 });
  $("#cats-right").onclick = () => $("#cats").scrollBy({ left: 400 });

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
        ${Charms.svg(p.design, color, p.shape)}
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

  function route() {
    const h = location.hash.replace(/^#\/?/, "");
    const [kind, arg] = h.split("/");
    document.querySelectorAll(".nav > a").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#/${h}` || (h === "" && a.getAttribute("href") === "#/")));
    const q = $("#search-input").value.trim().toLowerCase();

    if (q) {
      renderCats(null);
      return viewGrid(`Resultados: “${$("#search-input").value.trim()}”`, "", PRODUCTS.filter((p) => p.name.toLowerCase().includes(q)));
    }
    if (kind === "c" && catBySlug.has(arg)) {
      renderCats(arg);
      return viewGrid(catBySlug.get(arg).name, "", PRODUCTS.filter((p) => p.category === arg));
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
    renderCats(null);
    viewGrid("Todos los charms", "Charms italianos de acero inoxidable · Arma tu pulsera", PRODUCTS);
  }
  window.addEventListener("hashchange", () => { $("#search-input").value = ""; route(); window.scrollTo({ top: 0 }); });

  // ---------- events (delegated) ----------
  document.addEventListener("click", (e) => {
    const sw = e.target.closest(".swatch");
    if (sw) {
      const p = byId.get(sw.dataset.pid);
      selected[p.id] = sw.dataset.color;
      flashPid = p.id;
      refreshStock(p);
      flashPid = null;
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
      <div class="modal-img">${Charms.svg(p.design, color, p.shape)}</div>
      <div class="modal-info">
        <span class="modal-cat">${esc(catBySlug.get(p.category).name)}</span>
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
    $("#cart-items").innerHTML = ls.map(([k, q]) => {
      const [id, color] = k.split("|");
      const p = byId.get(id);
      return `<div class="line">
        <div class="line-img">${Charms.svg(p.design, color, p.shape)}</div>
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
    const notes = $("#cust-notes").value.trim();
    const msg = [
      `¡Hola ${STORE.name}! Quiero hacer este pedido:`, "",
      ...ls.map(([k, q]) => {
        const [id, color] = k.split("|");
        const p = byId.get(id);
        return `• ${q} × ${p.name} (${COLORS[color]}) — ${fmt(p.price * q)}`;
      }),
      "", `Total: ${fmt(total())}`,
      ...(name ? [`Nombre: ${name}`] : []),
      ...(notes ? [`Notas: ${notes}`] : []),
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
