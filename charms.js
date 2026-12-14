// Placeholder charm drawings (SVG) for the mock. The real site will use her product photos.
(function () {
  let uid = 0;

  const METALS = {
    plata:      ["#fbfbfb", "#c4c4c4", "#9e9e9e", "#ececec"],
    oro:        ["#fff1b8", "#e2b84a", "#b88a1e", "#f6db86"],
  };

  // Each design draws inside a 100 x 100 box. First element is the enamel background.
  const D = {
    ojo: `<rect width="100" height="100" fill="#fff"/><circle cx="50" cy="50" r="38" fill="#1c3f94"/><circle cx="50" cy="50" r="29" fill="#fff"/><circle cx="50" cy="50" r="21" fill="#4fa8e0"/><circle cx="50" cy="50" r="11" fill="#111"/><circle cx="45" cy="45" r="3.5" fill="#fff"/>`,
    estrella: `<rect width="100" height="100" fill="#1d3b6e"/><path d="M50 16l9.5 21.5 23.4 2.2-17.7 15.5 5.2 23L50 66.3 29.6 78.2l5.2-23L17.1 39.7l23.4-2.2z" fill="#f4c542"/>`,
    corazon: `<rect width="100" height="100" fill="#f7dbe1"/><path d="M50 82C22 62 14 47 14 35a18 18 0 0 1 36-4 18 18 0 0 1 36 4c0 12-8 27-36 47z" fill="#c8102e"/>`,
    arbol: `<rect width="100" height="100" fill="#b71c2c"/><path d="M50 18l22 30H60l18 22H22l18-22H28z" fill="#1f7a3d"/><rect x="45" y="70" width="10" height="12" fill="#6b3b1f"/><circle cx="50" cy="16" r="5" fill="#f4c542"/><circle cx="42" cy="52" r="3" fill="#f4c542"/><circle cx="60" cy="60" r="3" fill="#fff"/>`,
    regalo: `<rect width="100" height="100" fill="#1f6b3a"/><rect x="22" y="40" width="56" height="42" fill="#d62839"/><rect x="18" y="32" width="64" height="12" fill="#e63946"/><rect x="45" y="32" width="10" height="50" fill="#f4c542"/><path d="M50 32c-12-16-26-8-16 0zM50 32c12-16 26-8 16 0z" fill="#f4c542"/>`,
    calabaza: `<rect width="100" height="100" fill="#2b1d33"/><ellipse cx="50" cy="58" rx="32" ry="26" fill="#f07f13"/><path d="M50 32v-12" stroke="#3c7a2b" stroke-width="6" stroke-linecap="round"/><path d="M36 52l8 6-8 4zM64 52l-8 6 8 4zM34 70q16 10 32 0-8 4-16 0-8 4-16 0z" fill="#2b1d33"/>`,
    fantasma: `<rect width="100" height="100" fill="#4b2a6b"/><path d="M28 84V46a22 22 0 0 1 44 0v38l-7-6-7 6-8-6-8 6-7-6z" fill="#fff"/><circle cx="42" cy="46" r="4" fill="#222"/><circle cx="58" cy="46" r="4" fill="#222"/><ellipse cx="50" cy="60" rx="5" ry="6" fill="#222"/>`,
    huella: `<rect width="100" height="100" fill="#fff"/><ellipse cx="50" cy="62" rx="18" ry="15" fill="#f2a5b9"/><circle cx="28" cy="40" r="8" fill="#f2a5b9"/><circle cx="42" cy="28" r="8" fill="#f2a5b9"/><circle cx="58" cy="28" r="8" fill="#f2a5b9"/><circle cx="72" cy="40" r="8" fill="#f2a5b9"/>`,
    gato: `<rect width="100" height="100" fill="#f2c94c"/><path d="M30 86c0-20 6-30 14-34l-6-26 12 14h0l12-14-6 26c8 4 14 14 14 34z" fill="#1d1d1d"/><path d="M72 86c10-4 14-14 8-22" fill="none" stroke="#1d1d1d" stroke-width="5" stroke-linecap="round"/><circle cx="44" cy="46" r="2.5" fill="#f2c94c"/><circle cx="56" cy="46" r="2.5" fill="#f2c94c"/>`,
    noche: `<rect width="100" height="100" fill="#23407a"/><path d="M0 60q20-14 40 0t40 0 30-8" fill="none" stroke="#7fb2e6" stroke-width="6"/><path d="M0 40q25-16 50 0t50-4" fill="none" stroke="#a9cdf0" stroke-width="4"/><circle cx="76" cy="22" r="10" fill="#f4d35e"/><circle cx="26" cy="20" r="4" fill="#fff6c7"/><path d="M18 100V64l8-10 8 10v36z" fill="#111d33"/>`,
    paleta: `<rect width="100" height="100" fill="#fbf6ee"/><path d="M50 16c22 0 38 14 38 32 0 12-12 12-18 12-8 0-8 10-2 14 4 4 0 10-10 10-26 0-42-16-42-34s16-34 34-34z" fill="#d9a066"/><circle cx="34" cy="38" r="6" fill="#e63946"/><circle cx="52" cy="28" r="6" fill="#2a9d8f"/><circle cx="70" cy="38" r="6" fill="#f4c542"/><circle cx="30" cy="58" r="6" fill="#457b9d"/>`,
    balon: `<rect width="100" height="100" fill="#3a9d4f"/><circle cx="50" cy="50" r="30" fill="#fff" stroke="#222" stroke-width="2"/><path d="M50 38l11 8-4 13H43l-4-13z" fill="#222"/><path d="M50 38V22M61 46l14-5M57 59l9 12M43 59l-9 12M39 46l-14-5" stroke="#222" stroke-width="2"/>`,
    tenis: `<rect width="100" height="100" fill="#1f4f8a"/><circle cx="50" cy="50" r="28" fill="#d4e157"/><path d="M26 36q24 14 0 30M74 36q-24 14 0 30" fill="none" stroke="#fff" stroke-width="3"/>`,
    nota: `<rect width="100" height="100" fill="#151515"/><path d="M40 70V28l32-8v40" fill="none" stroke="#fff" stroke-width="5"/><ellipse cx="33" cy="72" rx="10" ry="8" fill="#fff"/><ellipse cx="65" cy="62" rx="10" ry="8" fill="#fff"/>`,
    flor: `<rect width="100" height="100" fill="#eaf4e6"/><g fill="#f19cb4"><circle cx="50" cy="30" r="13"/><circle cx="70" cy="45" r="13"/><circle cx="62" cy="68" r="13"/><circle cx="38" cy="68" r="13"/><circle cx="30" cy="45" r="13"/></g><circle cx="50" cy="52" r="9" fill="#f4c542"/>`,
    girasol: `<rect width="100" height="100" fill="#79bde8"/><g fill="#f4c542">${Array.from({ length: 12 }, (_, i) => `<ellipse cx="50" cy="22" rx="7" ry="14" transform="rotate(${i * 30} 50 50)"/>`).join("")}</g><circle cx="50" cy="50" r="15" fill="#6b3b1f"/>`,
    carpa: `<rect width="100" height="100" fill="#fff8ec"/><path d="M50 18L16 56h68z" fill="#d62839"/><path d="M50 18L33 56h17zM50 18l17 38H50z" fill="#fff"/><rect x="20" y="56" width="60" height="28" fill="#d62839"/><path d="M42 84V66a8 8 0 0 1 16 0v18z" fill="#2b1d33"/><path d="M50 18V8l10 4-10 4" fill="#f4c542"/>`,
    globo: `<rect width="100" height="100" fill="#fde9a8"/><ellipse cx="36" cy="36" rx="14" ry="17" fill="#e63946"/><ellipse cx="62" cy="32" rx="14" ry="17" fill="#457b9d"/><ellipse cx="54" cy="56" rx="12" ry="15" fill="#2a9d8f"/><path d="M36 53l12 33M62 49l-12 37M54 71l-4 15" stroke="#555" stroke-width="1.5"/>`,
    ola: `<rect width="100" height="100" fill="#8fd3e8"/><circle cx="68" cy="30" r="13" fill="#f4c542"/><path d="M0 64q12-12 25 0t25 0 25 0 25 0v36H0z" fill="#1d6fa3"/><path d="M0 78q12-10 25 0t25 0 25 0 25 0v22H0z" fill="#f2deb3"/>`,
    concha: `<rect width="100" height="100" fill="#f7e3c9"/><path d="M50 82L18 46a34 34 0 0 1 64 0z" fill="#f2a98a"/><path d="M50 82L30 30M50 82V22M50 82l20-52M50 82L20 44M50 82l30-38" stroke="#d97b5a" stroke-width="2.5"/><rect x="42" y="78" width="16" height="8" rx="2" fill="#d97b5a"/>`,
    calavera: `<rect width="100" height="100" fill="#141414"/><path d="M50 18c-18 0-28 12-28 28 0 10 6 16 10 18v12h36V64c4-2 10-8 10-18 0-16-10-28-28-28z" fill="#f4f1ea"/><circle cx="40" cy="46" r="7" fill="#141414"/><circle cx="60" cy="46" r="7" fill="#141414"/><path d="M47 60l3-6 3 6z" fill="#141414"/><path d="M42 72v6M50 72v6M58 72v6" stroke="#141414" stroke-width="2"/>`,
    luna: `<rect width="100" height="100" fill="#1b1b2f"/><path d="M60 20a30 30 0 1 0 20 50A24 24 0 0 1 60 20z" fill="#e9e3c9"/><circle cx="24" cy="24" r="2.5" fill="#fff"/><circle cx="80" cy="18" r="2" fill="#fff"/><circle cx="30" cy="80" r="2" fill="#fff"/>`,
    rosa: `<rect width="100" height="100" fill="#1a1a1a"/><circle cx="50" cy="40" r="18" fill="#9b1b30"/><path d="M50 26c8 4 8 14 0 16-8-2-8-12 0-16zM38 40q12 14 24 0" fill="none" stroke="#5e0f1d" stroke-width="2.5"/><path d="M50 58v26M50 70l-12-6M50 76l12-6" stroke="#2f6b2f" stroke-width="4" stroke-linecap="round"/>`,
    cristal: `<circle cx="50" cy="50" r="18" fill="#fff" stroke="#d8d8d8" stroke-width="2"/><path d="M50 34l8 8-8 24-8-24z" fill="#e8f4ff"/><circle cx="44" cy="44" r="3" fill="#fff"/>`,
    letra: `<text x="50" y="66" text-anchor="middle" font-family="Georgia, serif" font-size="46" font-weight="600" fill="#6b6b6b" opacity=".75">A</text>`,
    liso: ``,
    trebol: `<rect width="100" height="100" fill="#fff"/><g fill="#2f8f46"><circle cx="50" cy="34" r="13"/><circle cx="34" cy="52" r="13"/><circle cx="66" cy="52" r="13"/></g><path d="M50 52q2 20 10 30" stroke="#2f8f46" stroke-width="4" fill="none"/>`,
  };

  const SETS = { calavera: ["rosa", "calavera", "luna"], arbol: ["regalo", "arbol", "estrella"], concha: ["ola", "concha", "estrella"] };

  function metalGrad(id, metal) {
    const m = METALS[metal] || METALS.plata;
    return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${m[0]}"/><stop offset=".45" stop-color="${m[1]}"/>
      <stop offset=".7" stop-color="${m[2]}"/><stop offset="1" stop-color="${m[3]}"/></linearGradient>`;
  }

  function bgFill(design) {
    const m = /^<rect width="100" height="100" fill="([^"]+)"/.exec(design);
    return m ? m[1] : null;
  }

  function link(g, design, x, y, w, h) {
    // Italian-charm style link: metal frame with ridges, enamel inset.
    const inset = 12;
    const dw = w - inset * 2, dh = h - inset * 2 - 6;
    const s = Math.min(dw, dh) / 100;
    const dx = x + inset + (dw - 100 * s) / 2, dy = y + inset + 3 + (dh - 100 * s) / 2;
    const clip = `c${++uid}`;
    return `
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="url(#${g})" stroke="rgba(0,0,0,.18)"/>
      <rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="7" rx="2" fill="url(#${g})" stroke="rgba(0,0,0,.12)"/>
      <rect x="${x + 3}" y="${y + h - 10}" width="${w - 6}" height="7" rx="2" fill="url(#${g})" stroke="rgba(0,0,0,.12)"/>
      <clipPath id="${clip}"><rect x="${x + inset}" y="${y + inset + 3}" width="${dw}" height="${dh}" rx="3"/></clipPath>
      <rect x="${x + inset}" y="${y + inset + 3}" width="${dw}" height="${dh}" rx="3" fill="url(#${g})"/>
      <g clip-path="url(#${clip})">${bgFill(design) ? `<rect x="${x + inset}" y="${y + inset + 3}" width="${dw}" height="${dh}" fill="${bgFill(design)}"/>` : ""}<g transform="translate(${dx} ${dy}) scale(${s})">${design}</g></g>
      <rect x="${x + inset}" y="${y + inset + 3}" width="${dw}" height="${dh}" rx="3" fill="none" stroke="url(#${g})" stroke-width="3"/>
      <path d="M${x + 6} ${y + 14}h${w - 12}" stroke="rgba(255,255,255,.7)" stroke-width="1"/>`;
  }

  function svg(design = "liso", metal = "plata", shape = "link", aspect = 1) {
    const g = `m${++uid}`;
    const d = D[design] ?? D.liso;

    if (shape === "face") {
      // Just the enamel art (used as a texture by the 3D bracelet).
      const bg = bgFill(d);
      // aspect = width / height of the enamel plate; the art stays centered, the background fills the rest.
      const vw = 100 * aspect, vx = (100 - vw) / 2;
      return `<svg viewBox="${vx} 0 ${vw} 100" width="${Math.round(256 * aspect)}" height="256" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><defs>${metalGrad(g, metal)}</defs><rect x="${vx}" width="${vw}" height="100" fill="${bg || `url(#${g})`}"/>${d}</svg>`;
    }
    let body = "";

    if (shape === "dangle") {
      const clip = `p${++uid}`;
      body = `
        ${link(g, D.liso, 66, 10, 68, 62)}
        <circle cx="100" cy="84" r="10" fill="none" stroke="url(#${g})" stroke-width="4"/>
        <circle cx="100" cy="102" r="7" fill="none" stroke="url(#${g})" stroke-width="3.5"/>
        <circle cx="100" cy="146" r="42" fill="url(#${g})" stroke="rgba(0,0,0,.18)"/>
        <clipPath id="${clip}"><circle cx="100" cy="146" r="35"/></clipPath>
        <g clip-path="url(#${clip})"><g transform="translate(65 111) scale(.7)">${d}</g></g>
        <circle cx="100" cy="146" r="35" fill="none" stroke="url(#${g})" stroke-width="2"/>`;
    } else if (shape === "double") {
      body = link(g, d, 14, 52, 172, 96);
    } else if (shape === "bracelet") {
      // Gentle smile-shaped row of links; the middle one carries the design.
      const n = 5, size = 38, gap = 0;
      const x0 = 100 - (n * size + (n - 1) * gap) / 2;
      body = Array.from({ length: n }, (_, i) => {
        const k = i - (n - 1) / 2;
        const x = x0 + i * (size + gap), y = 96 - k * k * 9;
        const cx = x + size / 2, cy = y + size / 2;
        return `<g transform="rotate(${-k * 12} ${cx} ${cy})">${link(g, k === 0 ? d : D.liso, x, y + 2, size, size * 0.9)}</g>`;
      }).join("");
    } else if (shape === "set") {
      // Three links side by side; companions give each set its theme.
      const trio = SETS[design] || [design, design, design];
      body = trio.map((k, i) => link(g, D[k] ?? D.liso, 10 + i * 61, 66, 58, 68)).join("");
    } else if (shape === "tool") {
      // Small opener tool: rounded handle + flat tip.
      body = `
        <g transform="rotate(-35 100 100)">
          <rect x="88" y="20" width="24" height="96" rx="10" fill="#2b2627"/>
          <rect x="92" y="28" width="16" height="80" rx="7" fill="#463f40"/>
          <path d="M91 114h18l-3 54a6 6 0 0 1-12 0z" fill="url(#${g})" stroke="rgba(0,0,0,.25)"/>
          <path d="M96 168h8" stroke="rgba(0,0,0,.35)" stroke-width="2"/>
        </g>`;
    } else if (shape === "tile") {
      // Edge-to-edge link, used by the bracelet builder.
      body = link(g, d, 1, 10, 198, 180);
    } else {
      body = link(g, d, 28, 37, 144, 130); // 10 × 9 like a real link
    }

    return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>${metalGrad(g, metal)}</defs>${body}</svg>`;
  }

  window.Charms = { svg, designs: Object.keys(D) };
})();
