// Themed particle burst: when a category is clicked, particles of its theme burst out of it
// (snowflakes from Navidad, bats from Halloween, bubbles from Playa...) and fade away in about two seconds.
// Drawn on one transparent canvas over the page that ignores clicks; does nothing for people who ask
// their system for less motion.
(function () {
  const TAU = Math.PI * 2;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Particle examples to compare, picked with the page address: ?p=sutil (same particles, far fewer and smaller)
  // or ?p=uniforme (every category: a few small enamel charms of its theme plus gold sparkles), or ?p=ninguna
  // (no particles at all, only the corner scenes). Default: current.
  const variant = (new URLSearchParams(location.search).get("p") || "").toLowerCase();
  const BG = variant === "fondo-sutil" ? "sutil" : variant === "fondo-uniforme" ? "uniforme" : null; // background examples
  const SUBTLE = variant === "sutil" ? { n: 0.4, size: 0.75, speed: 0.6, life: 0.75, alpha: 0.8 } : null;

  // ---------- shapes (drawn around 0,0) ----------
  function heart(g, s) {
    g.beginPath();
    g.moveTo(0, s * 0.35);
    g.bezierCurveTo(-s * 1.1, -s * 0.35, -s * 0.45, -s * 1.05, 0, -s * 0.45);
    g.bezierCurveTo(s * 0.45, -s * 1.05, s * 1.1, -s * 0.35, 0, s * 0.35);
    g.fill();
  }
  function star(g, s, points, inner) {
    g.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 ? s * inner : s, a = -Math.PI / 2 + (i * Math.PI) / points;
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath(); g.fill();
  }
  const sparkle = (g, s) => star(g, s, 4, 0.22);
  const star5 = (g, s) => star(g, s, 5, 0.45);
  function snowflake(g, s, lw) {
    g.lineWidth = lw ?? Math.max(1.2, s * 0.16); g.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      g.save(); g.rotate((i * TAU) / 6);
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -s);
      g.moveTo(0, -s * 0.55); g.lineTo(-s * 0.28, -s * 0.8);
      g.moveTo(0, -s * 0.55); g.lineTo(s * 0.28, -s * 0.8);
      g.stroke(); g.restore();
    }
  }
  function bat(g, s, flap) {
    const w = 0.5 + 0.5 * Math.abs(Math.sin(flap));
    g.beginPath();
    g.moveTo(0, -s * 0.15);
    g.quadraticCurveTo(-s * 0.5, -s * 0.75 * w, -s * 1.2, -s * 0.3 * w);
    g.quadraticCurveTo(-s * 0.9, -s * 0.05, -s * 0.75, s * 0.2);
    g.quadraticCurveTo(-s * 0.45, 0, -s * 0.2, s * 0.25);
    g.lineTo(0, s * 0.1);
    g.lineTo(s * 0.2, s * 0.25);
    g.quadraticCurveTo(s * 0.45, 0, s * 0.75, s * 0.2);
    g.quadraticCurveTo(s * 0.9, -s * 0.05, s * 1.2, -s * 0.3 * w);
    g.quadraticCurveTo(s * 0.5, -s * 0.75 * w, 0, -s * 0.15);
    g.fill();
    g.beginPath(); g.arc(0, -s * 0.12, s * 0.2, 0, TAU); g.fill();
  }
  function petal(g, s) {
    g.beginPath();
    g.moveTo(0, -s);
    g.bezierCurveTo(s * 0.75, -s * 0.5, s * 0.55, s * 0.6, 0, s);
    g.bezierCurveTo(-s * 0.55, s * 0.6, -s * 0.75, -s * 0.5, 0, -s);
    g.fill();
  }
  function note(g, s, double) {
    g.lineWidth = s * 0.16;
    const head = (x) => { g.save(); g.translate(x, s * 0.7); g.rotate(-0.4); g.beginPath(); g.ellipse(0, 0, s * 0.34, s * 0.24, 0, 0, TAU); g.fill(); g.restore(); };
    head(0);
    g.beginPath(); g.moveTo(s * 0.3, s * 0.65); g.lineTo(s * 0.3, -s * 0.8);
    if (double) {
      head(s * 0.9);
      g.moveTo(s * 1.2, s * 0.65); g.lineTo(s * 1.2, -s * 0.55);
      g.stroke();
      g.beginPath(); g.moveTo(s * 0.3, -s * 0.8); g.lineTo(s * 1.2, -s * 0.55); g.lineTo(s * 1.2, -s * 0.3); g.lineTo(s * 0.3, -s * 0.55); g.fill();
    } else {
      g.quadraticCurveTo(s * 0.9, -s * 0.5, s * 0.75, s * 0.05);
      g.stroke();
    }
  }
  function paw(g, s) {
    g.beginPath(); g.ellipse(0, s * 0.25, s * 0.42, s * 0.36, 0, 0, TAU); g.fill();
    [[-0.5, -0.25], [-0.18, -0.55], [0.18, -0.55], [0.5, -0.25]].forEach(([x, y]) => {
      g.beginPath(); g.ellipse(x * s, y * s, s * 0.16, s * 0.21, x * 0.6, 0, TAU); g.fill();
    });
  }
  function ball(g, s) {
    g.fillStyle = "#fff"; g.beginPath(); g.arc(0, 0, s, 0, TAU); g.fill();
    g.strokeStyle = "#1c1c1e"; g.lineWidth = Math.max(1, s * 0.08); g.stroke();
    g.fillStyle = "#1c1c1e"; star5(g, s * 0.42);
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * TAU) / 5;
      g.beginPath(); g.moveTo(Math.cos(a) * s * 0.42, Math.sin(a) * s * 0.42); g.lineTo(Math.cos(a) * s, Math.sin(a) * s); g.stroke();
    }
  }
  function bubble(g, s) {
    g.strokeStyle = "rgba(60,160,195,.85)"; g.lineWidth = 1.4;
    g.fillStyle = "rgba(160,220,240,.25)";
    g.beginPath(); g.arc(0, 0, s, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = "rgba(255,255,255,.9)";
    g.beginPath(); g.arc(-s * 0.35, -s * 0.35, s * 0.25, 0, TAU); g.fill();
  }
  function link(g, s) {
    const w = s * 2, h = s * 1.8;
    g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, s * 0.2); g.fill();
    g.fillStyle = "rgba(255,255,255,.55)"; g.fillRect(-w / 2 + s * 0.15, -h / 2 + s * 0.12, w - s * 0.3, s * 0.24);
    g.fillStyle = "rgba(0,0,0,.15)"; g.fillRect(-w / 2 + s * 0.15, h / 2 - s * 0.36, w - s * 0.3, s * 0.24);
  }
  function wrench(g, s) {
    g.lineWidth = s * 0.32; g.lineCap = "round";
    g.beginPath(); g.moveTo(-s * 0.7, s * 0.7); g.lineTo(s * 0.25, -s * 0.25); g.stroke();
    g.lineWidth = s * 0.28;
    g.beginPath(); g.arc(s * 0.45, -s * 0.45, s * 0.4, 0.9, TAU - 0.9); g.stroke();
  }
  function blob(g, s, shape) {
    g.beginPath();
    shape.forEach((r, i) => { const a = (i * TAU) / shape.length; g.lineTo(Math.cos(a) * s * r, Math.sin(a) * s * r); });
    g.closePath(); g.fill();
  }
  // A tiny Italian charm link (front view) in a metal colour.
  function miniLink(g, s, metal) {
    const w = s * 1.25, h = s * 1.1;
    g.fillStyle = metal; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, s * 0.12); g.fill();
    g.fillStyle = "rgba(255,255,255,.6)"; g.fillRect(-w / 2 + s * 0.08, -h / 2 + s * 0.06, w - s * 0.16, s * 0.16);
    g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(-w / 2 + s * 0.08, h / 2 - s * 0.22, w - s * 0.16, s * 0.16);
  }
  function drop(g, s) { // crystal teardrop with a sparkle
    g.beginPath(); g.moveTo(0, -s); g.bezierCurveTo(s * 0.9, 0, s * 0.7, s, 0, s); g.bezierCurveTo(-s * 0.7, s, -s * 0.9, 0, 0, -s); g.fill();
    g.fillStyle = "rgba(255,255,255,.75)"; g.beginPath(); g.ellipse(-s * 0.22, -s * 0.05, s * 0.14, s * 0.3, 0.3, 0, TAU); g.fill();
  }
  function flower(g, s) {
    for (let i = 0; i < 5; i++) { g.save(); g.rotate((i * TAU) / 5); g.beginPath(); g.ellipse(0, -s * 0.55, s * 0.36, s * 0.5, 0, 0, TAU); g.fill(); g.restore(); }
    g.fillStyle = "#f6d77a"; g.beginPath(); g.arc(0, 0, s * 0.3, 0, TAU); g.fill();
  }
  // Dangle charm: link on top, jump ring, and a pendant swinging by angle p.th.
  function dangle(g, p) {
    const s = p.s;
    miniLink(g, s, p.metal);
    g.translate(0, s * 0.62);
    g.rotate(p.th);
    g.strokeStyle = p.metal; g.lineWidth = Math.max(1.2, s * 0.13);
    g.beginPath(); g.arc(0, s * 0.22, s * 0.2, 0, TAU); g.stroke();
    g.translate(0, s * 0.42 + s * 0.85);
    g.fillStyle = p.c;
    p.f(g, s * 0.8);
    g.strokeStyle = "rgba(0,0,0,.12)"; g.lineWidth = 1;
  }
  function soccer(g, s) {
    g.fillStyle = "#fff"; g.beginPath(); g.arc(0, 0, s, 0, TAU); g.fill();
    g.save(); g.clip();
    g.fillStyle = "#1c1c1e";
    const pent = (x, y, r, a) => { g.beginPath(); for (let i = 0; i < 5; i++) { const t = a + (i * TAU) / 5; g.lineTo(x + Math.cos(t) * r, y + Math.sin(t) * r); } g.closePath(); g.fill(); };
    pent(0, 0, s * 0.36, -Math.PI / 2);
    for (let i = 0; i < 5; i++) { const t = -Math.PI / 2 + (i * TAU) / 5; pent(Math.cos(t) * s * 0.98, Math.sin(t) * s * 0.98, s * 0.3, t + Math.PI / 2); }
    g.strokeStyle = "#1c1c1e"; g.lineWidth = Math.max(1, s * 0.06);
    for (let i = 0; i < 5; i++) { const t = -Math.PI / 2 + (i * TAU) / 5; g.beginPath(); g.moveTo(Math.cos(t) * s * 0.36, Math.sin(t) * s * 0.36); g.lineTo(Math.cos(t) * s * 0.7, Math.sin(t) * s * 0.7); g.stroke(); }
    g.restore();
    g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, s, 0, TAU); g.stroke();
  }
  function basketball(g, s) {
    g.fillStyle = "#e8792b"; g.beginPath(); g.arc(0, 0, s, 0, TAU); g.fill();
    g.strokeStyle = "#3b1d0a"; g.lineWidth = Math.max(1, s * 0.08);
    g.beginPath(); g.moveTo(-s, 0); g.lineTo(s, 0); g.moveTo(0, -s); g.lineTo(0, s); g.stroke();
    g.beginPath(); g.arc(-s * 1.15, 0, s * 0.8, -0.9, 0.9); g.stroke();
    g.beginPath(); g.arc(s * 1.15, 0, s * 0.8, Math.PI - 0.9, Math.PI + 0.9); g.stroke();
  }
  function tennis(g, s) {
    g.fillStyle = "#d4e63c"; g.beginPath(); g.arc(0, 0, s, 0, TAU); g.fill();
    g.strokeStyle = "#fff"; g.lineWidth = Math.max(1, s * 0.12);
    g.beginPath(); g.arc(-s * 1.05, 0, s * 0.75, -1.1, 1.1); g.stroke();
    g.beginPath(); g.arc(s * 1.05, 0, s * 0.75, Math.PI - 1.1, Math.PI + 1.1); g.stroke();
  }
  // ---------- beach ----------
  function waterDrop(g, s, vx, vy, p) { // teardrop whose tail trails behind its motion
    const v = Math.hypot(vx, vy) || 1;
    g.rotate(Math.atan2(-vx / v, vy / v));
    const stretch = 1 + Math.min(1.2, v / 500);
    g.scale(1, stretch);
    if (!p.gr) {
      p.gr = g.createLinearGradient(-s, 0, s, 0);
      p.gr.addColorStop(0, "#5fc3e4"); p.gr.addColorStop(1, "#2b8fc4");
    }
    g.fillStyle = p.gr;
    g.beginPath(); g.moveTo(0, -s * 1.3); g.bezierCurveTo(s * 0.9, -s * 0.1, s * 0.75, s, 0, s); g.bezierCurveTo(-s * 0.75, s, -s * 0.9, -s * 0.1, 0, -s * 1.3); g.fill();
    g.fillStyle = "rgba(255,255,255,.8)"; g.beginPath(); g.ellipse(-s * 0.25, s * 0.15, s * 0.14, s * 0.28, 0.3, 0, TAU); g.fill();
  }
  function shell(g, s, c) { // scallop shell: ribbed fan on a small hinge
    const ribs = 7, top = -s, bot = s * 0.55;
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(-s * 0.22, bot); g.lineTo(-s * 0.35, bot + s * 0.32); g.lineTo(s * 0.35, bot + s * 0.32); g.lineTo(s * 0.22, bot); g.fill();
    g.beginPath(); g.moveTo(0, bot);
    for (let i = 0; i <= ribs; i++) {
      const a = Math.PI + (i / ribs) * Math.PI, a2 = Math.PI + ((i + 0.5) / ribs) * Math.PI;
      const x = Math.cos(a) * s, y = bot + Math.sin(a) * (bot - top);
      if (i === 0) g.lineTo(x, y);
      else g.quadraticCurveTo(Math.cos(a2 - Math.PI / ribs) * s * 1.12, bot + Math.sin(a2 - Math.PI / ribs) * (bot - top) * 1.08, x, y);
    }
    g.closePath(); g.fill();
    g.strokeStyle = "rgba(120,60,40,.35)"; g.lineWidth = Math.max(1, s * 0.07);
    for (let i = 1; i < ribs; i++) {
      const a = Math.PI + (i / ribs) * Math.PI;
      g.beginPath(); g.moveTo(0, bot); g.lineTo(Math.cos(a) * s * 0.92, bot + Math.sin(a) * (bot - top) * 0.92); g.stroke();
    }
  }
  function starfish(g, s, c) { // chubby five-arm starfish with little bumps
    g.fillStyle = c; g.strokeStyle = c; g.lineJoin = "round"; g.lineWidth = s * 0.35;
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? s * 0.42 : s * 0.88, a = -Math.PI / 2 + (i * Math.PI) / 5;
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "rgba(255,255,255,.55)";
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * TAU) / 5;
      [0.3, 0.55].forEach((k) => { g.beginPath(); g.arc(Math.cos(a) * s * k, Math.sin(a) * s * k, s * 0.07, 0, TAU); g.fill(); });
    }
  }
  function fish(g, s, c, stripe, wag) { // tropical fish, facing right, tail wagging
    g.fillStyle = c;
    g.save(); g.translate(-s * 0.85, 0); g.rotate(Math.sin(wag) * 0.35);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(-s * 0.6, -s * 0.45); g.lineTo(-s * 0.6, s * 0.45); g.closePath(); g.fill();
    g.restore();
    g.beginPath(); g.ellipse(0, 0, s, s * 0.55, 0, 0, TAU); g.fill();
    g.save(); g.beginPath(); g.ellipse(0, 0, s, s * 0.55, 0, 0, TAU); g.clip();
    g.fillStyle = stripe; g.fillRect(-s * 0.25, -s, s * 0.22, s * 2); g.fillRect(s * 0.25, -s, s * 0.16, s * 2);
    g.restore();
    g.fillStyle = "#fff"; g.beginPath(); g.arc(s * 0.55, -s * 0.12, s * 0.16, 0, TAU); g.fill();
    g.fillStyle = "#1c1c1e"; g.beginPath(); g.arc(s * 0.6, -s * 0.12, s * 0.08, 0, TAU); g.fill();
  }
  const confetti = (g, p) => { g.rotate(p.rot); g.scale(Math.cos(p.ph * 3), 1); g.fillStyle = p.c; g.fillRect(-p.s, -p.s * 0.45, p.s * 2, p.s * 0.9); };

  // ---------- more shapes for the upgraded themes ----------
  const easeBack = (t) => { const c = 1.70158; t = Math.min(1, t) - 1; return 1 + (c + 1) * t * t * t + c * t * t; };
  function glint(g, w, h, t) { // diagonal shine sweeping across a w×h box
    g.save(); g.beginPath(); g.rect(-w / 2, -h / 2, w, h); g.clip();
    const x = ((t % 1.4) / 1.4) * (w * 2.6) - w * 1.3;
    g.fillStyle = "rgba(255,255,255,.8)";
    g.beginPath(); g.moveTo(x - w * 0.1, -h / 2); g.lineTo(x + w * 0.1, -h / 2); g.lineTo(x + w * 0.1 - h * 0.45, h / 2); g.lineTo(x - w * 0.1 - h * 0.45, h / 2); g.closePath(); g.fill();
    g.restore();
  }
  function gem(g, s, c) { // faceted crystal
    g.fillStyle = c;
    g.beginPath(); g.moveTo(-s, -s * 0.3); g.lineTo(-s * 0.55, -s * 0.8); g.lineTo(s * 0.55, -s * 0.8); g.lineTo(s, -s * 0.3); g.lineTo(0, s); g.closePath(); g.fill();
    g.fillStyle = "rgba(255,255,255,.55)";
    g.beginPath(); g.moveTo(-s * 0.55, -s * 0.8); g.lineTo(-s * 0.2, -s * 0.3); g.lineTo(-s, -s * 0.3); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-s * 0.2, -s * 0.3); g.lineTo(s * 0.2, -s * 0.3); g.lineTo(0, s); g.closePath(); g.fill();
  }
  // Charm link with an optional little decoration on it, and a shine passing over it.
  function charmTile(g, s, metal, deco, decoColor, t) {
    miniLink(g, s, metal);
    if (deco) { g.fillStyle = decoColor; deco(g, s * 0.36, decoColor); }
    glint(g, s * 1.25, s * 1.1, t);
  }
  function opener(g, s) { // Italian charm link opener: flat steel tool with a slotted round head
    g.fillStyle = "#b5bcc4";
    g.beginPath(); g.roundRect(-s * 0.2, -s * 0.15, s * 0.4, s * 1.35, s * 0.18); g.fill();
    g.beginPath(); g.arc(0, -s * 0.45, s * 0.55, 0, TAU); g.fill();
    g.fillStyle = "#6b737c"; g.beginPath(); g.roundRect(-s * 0.32, -s * 0.52, s * 0.64, s * 0.16, s * 0.06); g.fill();
    g.fillStyle = "rgba(255,255,255,.6)"; g.fillRect(-s * 0.12, s * 0.05, s * 0.08, s * 1.0);
    g.beginPath(); g.arc(-s * 0.2, -s * 0.75, s * 0.12, 0, TAU); g.fill();
  }
  function openingLink(g, s, metal, a) { // a link hinging open from the bottom
    const w = s * 0.62, h = s * 1.1;
    [-1, 1].forEach((side) => {
      g.save(); g.translate(0, h / 2); g.rotate(side * a); g.translate(side * w / 2, -h / 2);
      g.fillStyle = metal; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, s * 0.1); g.fill();
      g.fillStyle = "rgba(255,255,255,.6)"; g.fillRect(-w / 2 + s * 0.06, -h / 2 + s * 0.06, w - s * 0.12, s * 0.15);
      g.restore();
    });
  }
  function rose(g, s, c, c2) { // black rose seen from above
    g.fillStyle = c;
    for (let i = 0; i < 6; i++) { g.save(); g.rotate((i * TAU) / 6); g.beginPath(); g.ellipse(0, -s * 0.5, s * 0.42, s * 0.55, 0, 0, TAU); g.fill(); g.restore(); }
    g.fillStyle = c2; g.beginPath(); g.arc(0, 0, s * 0.48, 0, TAU); g.fill();
    g.strokeStyle = c; g.lineWidth = Math.max(1, s * 0.11);
    g.beginPath(); g.arc(0, 0, s * 0.3, 0.3, 4.6); g.stroke();
    g.beginPath(); g.arc(s * 0.04, -s * 0.02, s * 0.14, 1.5, 6); g.stroke();
  }
  function crescent(g, s, c) {
    g.save();
    g.beginPath(); g.rect(-s * 2, -s * 2, s * 4, s * 4); g.arc(s * 0.45, -s * 0.15, s * 0.85, 0, TAU); g.clip("evenodd");
    g.fillStyle = c; g.shadowColor = c; g.shadowBlur = s * 0.6;
    g.beginPath(); g.arc(0, 0, s, 0, TAU); g.fill();
    g.restore();
  }
  function puff(g, p, rgb) { // soft mist: gradient made once per particle
    if (!p.gr) { p.gr = g.createRadialGradient(0, 0, 0, 0, 0, p.s); p.gr.addColorStop(0, `rgba(${rgb},.32)`); p.gr.addColorStop(1, `rgba(${rgb},0)`); }
    g.fillStyle = p.gr; g.beginPath(); g.arc(0, 0, p.s, 0, TAU); g.fill();
  }
  function pumpkin(g, s) {
    g.fillStyle = "#e8761e";
    [[-0.45, 0.8], [0.45, 0.8], [0, 0.95]].forEach(([x, w]) => { g.beginPath(); g.ellipse(x * s, 0, s * 0.6 * w, s * 0.8, 0, 0, TAU); g.fill(); });
    g.fillStyle = "#3e6b2a"; g.fillRect(-s * 0.1, -s * 1.05, s * 0.2, s * 0.32);
    g.fillStyle = "#4a2208";
    [-1, 1].forEach((d) => { g.beginPath(); g.moveTo(d * s * 0.42, -s * 0.28); g.lineTo(d * s * 0.2, -s * 0.02); g.lineTo(d * s * 0.6, -s * 0.02); g.closePath(); g.fill(); });
    g.beginPath(); g.moveTo(-s * 0.5, s * 0.25); g.lineTo(-s * 0.25, s * 0.4); g.lineTo(0, s * 0.28); g.lineTo(s * 0.25, s * 0.4); g.lineTo(s * 0.5, s * 0.25); g.lineTo(s * 0.3, s * 0.55); g.lineTo(-s * 0.3, s * 0.55); g.closePath(); g.fill();
  }
  function ghost(g, s, t) {
    g.fillStyle = "#f6f6fa"; g.strokeStyle = "#b9b9c8"; g.lineWidth = 1.2;
    g.beginPath(); g.arc(0, -s * 0.2, s * 0.7, Math.PI, 0);
    g.lineTo(s * 0.7, s * 0.7);
    for (let i = 0; i <= 4; i++) { const x = s * 0.7 - (i * s * 1.4) / 4; g.lineTo(x, s * 0.7 + Math.sin(t * 8 + i * 1.7) * s * 0.14 + (i % 2 ? -s * 0.12 : 0)); }
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#2a2a35";
    g.beginPath(); g.ellipse(-s * 0.25, -s * 0.2, s * 0.1, s * 0.16, 0, 0, TAU); g.ellipse(s * 0.25, -s * 0.2, s * 0.1, s * 0.16, 0, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(0, s * 0.15, s * 0.12, s * 0.09, 0, 0, TAU); g.fill();
  }
  function ornament(g, s, c) {
    g.fillStyle = c; g.beginPath(); g.arc(0, 0, s, 0, TAU); g.fill();
    g.fillStyle = "rgba(255,255,255,.45)"; g.fillRect(-s, -s * 0.12, s * 2, s * 0.24);
    g.fillStyle = "#d4a83c"; g.fillRect(-s * 0.3, -s * 1.25, s * 0.6, s * 0.32);
    g.strokeStyle = "#d4a83c"; g.lineWidth = Math.max(1, s * 0.1); g.beginPath(); g.arc(0, -s * 1.4, s * 0.18, 0, TAU); g.stroke();
    g.fillStyle = "rgba(255,255,255,.8)"; g.beginPath(); g.ellipse(-s * 0.4, -s * 0.45, s * 0.16, s * 0.28, 0.5, 0, TAU); g.fill();
  }
  function gift(g, s, c, ribbon, lid = true) {
    g.fillStyle = c; g.fillRect(-s, -s * 0.7, s * 2, s * 1.7);
    g.fillStyle = ribbon; g.fillRect(-s * 0.15, -s * 0.7, s * 0.3, s * 1.7);
    if (lid) giftLid(g, s, c, ribbon);
  }
  function giftLid(g, s, c, ribbon) {
    g.fillStyle = c; g.fillRect(-s * 1.12, -s * 1.05, s * 2.24, s * 0.4);
    g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(-s * 1.12, -s * 0.7, s * 2.24, s * 0.06);
    g.fillStyle = ribbon; g.fillRect(-s * 0.15, -s * 1.05, s * 0.3, s * 0.4);
    g.beginPath(); g.ellipse(-s * 0.35, -s * 1.22, s * 0.35, s * 0.2, -0.5, 0, TAU); g.ellipse(s * 0.35, -s * 1.22, s * 0.35, s * 0.2, 0.5, 0, TAU); g.fill();
  }
  function balloon(g, s, c, t) {
    g.strokeStyle = "rgba(0,0,0,.3)"; g.lineWidth = 1;
    g.beginPath(); g.moveTo(0, s * 1.2);
    for (let i = 1; i <= 6; i++) g.lineTo(Math.sin(t * 5 + i) * s * 0.18, s * 1.2 + i * s * 0.4);
    g.stroke();
    g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, s * 0.85, s * 1.1, 0, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(-s * 0.15, s * 1.25); g.lineTo(s * 0.15, s * 1.25); g.lineTo(0, s * 1.05); g.closePath(); g.fill();
    g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.ellipse(-s * 0.32, -s * 0.4, s * 0.16, s * 0.3, 0.4, 0, TAU); g.fill();
  }
  function streamer(g, s, c, t) {
    g.strokeStyle = c; g.lineWidth = Math.max(1.5, s * 0.32); g.lineCap = "round";
    g.beginPath();
    for (let i = 0; i <= 12; i++) { const x = -s * 1.6 + (i * s * 3.2) / 12; g.lineTo(x, Math.sin(i * 0.9 + t * 6) * s * 0.45); }
    g.stroke();
  }
  function leaf(g, s) {
    g.fillStyle = "#6aa84f"; petal(g, s);
    g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = Math.max(1, s * 0.08);
    g.beginPath(); g.moveTo(0, -s * 0.8); g.lineTo(0, s * 0.8); g.stroke();
  }
  function daisy(g, s, c, center) {
    g.fillStyle = c;
    for (let i = 0; i < 8; i++) { g.save(); g.rotate((i * TAU) / 8); g.beginPath(); g.ellipse(0, -s * 0.6, s * 0.22, s * 0.5, 0, 0, TAU); g.fill(); g.restore(); }
    g.fillStyle = center; g.beginPath(); g.arc(0, 0, s * 0.32, 0, TAU); g.fill();
  }
  function catFace(g, s) {
    g.fillStyle = "#3a3a40";
    [-1, 1].forEach((d) => { g.beginPath(); g.moveTo(d * s * 0.85, -s * 0.2); g.lineTo(d * s * 0.7, -s * 1.05); g.lineTo(d * s * 0.2, -s * 0.7); g.closePath(); g.fill(); });
    g.beginPath(); g.ellipse(0, 0, s, s * 0.85, 0, 0, TAU); g.fill();
    g.fillStyle = "#f2a5b8"; [-1, 1].forEach((d) => { g.beginPath(); g.moveTo(d * s * 0.72, -s * 0.35); g.lineTo(d * s * 0.66, -s * 0.85); g.lineTo(d * s * 0.36, -s * 0.62); g.closePath(); g.fill(); });
    g.fillStyle = "#b8e05a"; [-1, 1].forEach((d) => { g.beginPath(); g.ellipse(d * s * 0.38, -s * 0.1, s * 0.17, s * 0.22, 0, 0, TAU); g.fill(); });
    g.fillStyle = "#111"; [-1, 1].forEach((d) => { g.beginPath(); g.ellipse(d * s * 0.38, -s * 0.1, s * 0.06, s * 0.18, 0, 0, TAU); g.fill(); });
    g.fillStyle = "#f2a5b8"; g.beginPath(); g.moveTo(-s * 0.1, s * 0.18); g.lineTo(s * 0.1, s * 0.18); g.lineTo(0, s * 0.3); g.closePath(); g.fill();
    g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = 1;
    [-1, 1].forEach((d) => { [-0.05, 0.1].forEach((y) => { g.beginPath(); g.moveTo(d * s * 0.3, s * (0.28 + y)); g.lineTo(d * s * 1.05, s * (0.18 + y * 2)); g.stroke(); }); });
  }
  function dogFace(g, s) {
    g.fillStyle = "#c58a4e"; g.beginPath(); g.ellipse(0, 0, s * 0.9, s * 0.85, 0, 0, TAU); g.fill();
    g.fillStyle = "#7a4e26"; [-1, 1].forEach((d) => { g.beginPath(); g.ellipse(d * s * 0.85, s * 0.05, s * 0.3, s * 0.62, d * 0.35, 0, TAU); g.fill(); });
    g.fillStyle = "#f1dcc0"; g.beginPath(); g.ellipse(0, s * 0.35, s * 0.5, s * 0.38, 0, 0, TAU); g.fill();
    g.fillStyle = "#1c1c1e"; [-1, 1].forEach((d) => { g.beginPath(); g.arc(d * s * 0.33, -s * 0.15, s * 0.11, 0, TAU); g.fill(); });
    g.beginPath(); g.ellipse(0, s * 0.18, s * 0.17, s * 0.12, 0, 0, TAU); g.fill();
    g.fillStyle = "#ef6f8a"; g.beginPath(); g.ellipse(0, s * 0.6, s * 0.13, s * 0.18, 0, 0, TAU); g.fill();
  }
  function paintDrop(g, s, c, vx, vy) {
    const v = Math.hypot(vx, vy) || 1;
    g.rotate(Math.atan2(-vx / v, vy / v)); g.scale(1, 1 + Math.min(1, v / 600));
    g.fillStyle = c;
    g.beginPath(); g.moveTo(0, -s * 1.3); g.bezierCurveTo(s * 0.9, -s * 0.1, s * 0.75, s, 0, s); g.bezierCurveTo(-s * 0.75, s, -s * 0.9, -s * 0.1, 0, -s * 1.3); g.fill();
  }
  function splat(g, s, c, shape, dots) {
    g.fillStyle = c;
    g.beginPath();
    shape.forEach((r, i) => { const a = (i * TAU) / shape.length; g.lineTo(Math.cos(a) * s * r, Math.sin(a) * s * r * 0.55); });
    g.closePath(); g.fill();
    dots.forEach(([a, d, r]) => { g.beginPath(); g.arc(Math.cos(a) * s * d, Math.sin(a) * s * d * 0.55, s * r, 0, TAU); g.fill(); });
  }
  function soundRing(g, r, c) { g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); }
  function chain(g, s, metal, t, n) { // short bracelet chain that flexes
    const w = s * 1.25;
    g.translate(-((n - 1) * w * 1.02) / 2, 0);
    for (let i = 0; i < n; i++) {
      g.rotate(Math.sin(t * 4 + i * 0.9) * 0.18);
      miniLink(g, s, metal);
      g.translate(w * 1.02, 0);
    }
  }

  // ---------- themes ----------
  // n: how many particles; speed: [min, max] px/s; dir: [from, to] angle (0 = right, -π/2 = up);
  // gravity px/s² (negative floats up); drag: how fast they slow down; life: [min, max] s;
  // init(p): size/colour; draw(g, p).
  const UP = [-Math.PI * 0.95, -Math.PI * 0.05], ALL = [0, TAU], FAN = [-Math.PI * 0.88, -Math.PI * 0.12];
  // Optional: delay(i) s before particle i appears; step(p, dt) custom motion instead of the physics
  // (p.ox/p.oy = where the burst started); land: [min, max] px below the start where it stops (p.landed).
  const METALS = ["#e3b45a", "#c4c6ca", "#dba08a"];
  const T = {
    navidad: [
      // Snowflakes, Christmas ornaments and wrapped gifts tossed out, gold stars twinkling.
      { n: 20, speed: [140, 340], dir: ALL, gravity: 45, drag: 2.4, life: [1.6, 2.4], wobble: 30,
        init(p) { p.s = rnd(5, 10); p.c = pick(["#7fb8de", "#a9d2ec", "#5d9cc9"]); },
        draw(g, p) { g.rotate(p.rot); g.strokeStyle = p.c; snowflake(g, p.s); } },
      { n: 5, speed: [200, 340], dir: FAN, gravity: 560, drag: 1, life: [1.5, 2],
        init(p) { p.s = rnd(6, 8); p.c = pick(["#c0392b", "#2e7d4f", "#d4a83c", "#2b5fa8"]); p.vr = rnd(-3, 3); },
        draw(g, p) { g.rotate(p.rot); ornament(g, p.s, p.c); } },
      { n: 3, speed: [200, 320], dir: FAN, gravity: 560, drag: 1, life: [1.5, 2],
        init(p) { p.s = rnd(6, 8); [p.c, p.r] = pick([["#c0392b", "#f2d16b"], ["#2e7d4f", "#f2f2f2"], ["#d4a83c", "#c0392b"]]); p.vr = rnd(-3, 3); },
        draw(g, p) { g.rotate(p.rot); gift(g, p.s, p.c, p.r); } },
      { n: 6, speed: [120, 260], dir: ALL, gravity: 30, drag: 2.5, life: [1, 1.8],
        init(p) { p.s = rnd(4, 7); }, draw(g, p) { g.fillStyle = "#e3b45a"; star5(g, p.s * (0.7 + 0.3 * Math.sin(p.ph * 4))); } },
    ],
    halloween: [
      // Bats flying off, jack-o'-lanterns tossed out, little ghosts floating up, orange sparks.
      { n: 6, speed: [160, 320], dir: UP, gravity: -40, drag: 0.9, life: [1.6, 2.3], wobble: 40,
        init(p) { p.s = rnd(9, 15); }, draw(g, p) { g.fillStyle = "#2b1a3a"; g.scale(p.vx < 0 ? -1 : 1, 1); bat(g, p.s, p.ph * 9); } },
      { n: 4, speed: [200, 340], dir: FAN, gravity: 600, drag: 0.9, life: [1.5, 2],
        init(p) { p.s = rnd(8, 11); p.vr = rnd(-3, 3); }, draw(g, p) { g.rotate(p.rot); pumpkin(g, p.s); } },
      { n: 3, speed: [60, 140], dir: UP, gravity: -60, drag: 1, life: [1.6, 2.2], wobble: 35,
        init(p) { p.s = rnd(10, 13); p.vr = 0; p.rot = 0; }, draw(g, p) { ghost(g, p.s, p.age); } },
      { n: 12, speed: [100, 260], dir: ALL, gravity: 60, drag: 2.5, life: [0.8, 1.5],
        init(p) { p.s = rnd(1.5, 3); p.c = pick(["#ff8c2a", "#ffb347", "#7b3fa0"]); },
        draw(g, p) { g.fillStyle = p.c; g.beginPath(); g.arc(0, 0, p.s, 0, TAU); g.fill(); } },
    ],
    gotico: [
      // Mist spreading out, a pale crescent moon rising, skulls and little spiders tossed out, a few black roses.
      { n: 4, speed: [40, 90], dir: ALL, gravity: -10, drag: 1, life: [1.6, 2.2],
        init(p) { p.s = rnd(26, 40); p.grow = rnd(1.4, 2); }, draw(g, p) { g.scale(1 + p.age * 0.5 * p.grow, 0.7 + p.age * 0.3); puff(g, p, "110,100,118"); } },
      { n: 1, speed: [70, 70], dir: [-Math.PI * 0.62, -Math.PI * 0.62], gravity: 0, drag: 0.6, life: [2.2, 2.2],
        init(p) { p.s = 14; p.vr = 0; p.rot = -0.3; }, draw(g, p) { g.rotate(p.rot); crescent(g, p.s, "#d9d3c4"); } },
      { n: 6, speed: [200, 340], dir: FAN, gravity: 520, drag: 1, life: [1.5, 2.1],
        init(p) { p.s = rnd(7, 10); p.vr = rnd(-4, 4); }, draw(g, p) { g.rotate(p.rot); skull(g, p.s); } },
      { n: 7, speed: [150, 320], dir: ALL, gravity: 200, drag: 1.4, life: [1.3, 2],
        init(p) { p.s = rnd(10, 14); p.vr = rnd(-1.5, 1.5); }, draw(g, p) { g.rotate(p.rot); spider(g, p.s, p.age * 20, 0); } },
      { n: 3, speed: [180, 300], dir: FAN, gravity: 450, drag: 1, life: [1.5, 2],
        init(p) { p.s = rnd(6, 8); p.vr = rnd(-3, 3); }, draw(g, p) { g.rotate(p.rot); rose(g, p.s, "#1d1a1f", "#4a0f19"); } },
    ],
    playa: [
      // A little beach splash: water drops thrown up, shells and starfish tossed out,
      // tropical fish swimming away and bubbles rising.
      { n: 22, speed: [260, 460], dir: [-Math.PI * 0.92, -Math.PI * 0.08], gravity: 900, drag: 0.9, life: [0.8, 1.3],
        init(p) { p.s = rnd(3, 5.5); }, draw(g, p) { waterDrop(g, p.s, p.vx, p.vy, p); } },
      { n: 5, speed: [220, 360], dir: [-Math.PI * 0.85, -Math.PI * 0.15], gravity: 650, drag: 0.8, life: [1.5, 2.1],
        init(p) { p.s = rnd(8, 12); p.c = pick(["#f6c8a8", "#f4a6bd", "#f3e1c7", "#e9a77c"]); p.vr = rnd(-5, 5); },
        draw(g, p) { g.rotate(p.rot); shell(g, p.s, p.c); } },
      { n: 4, speed: [220, 360], dir: [-Math.PI * 0.85, -Math.PI * 0.15], gravity: 650, drag: 0.8, life: [1.5, 2.1],
        init(p) { p.s = rnd(9, 13); p.c = pick(["#f28c5a", "#ef6f6c", "#f6b04a"]); p.vr = rnd(-4, 4); },
        draw(g, p) { g.rotate(p.rot); starfish(g, p.s, p.c); } },
      { n: 4, speed: [130, 210], dir: [-0.35, 0.35], gravity: -15, drag: 0.4, life: [1.8, 2.4], wobble: 20, mirror: true,
        init(p) { if (Math.random() < 0.5) { p.vx = -p.vx; } p.s = rnd(11, 15); [p.c, p.k] = pick([["#ff8a3d", "#fff"], ["#3fb6d9", "#ffd23f"], ["#f7c948", "#3a6ea5"], ["#ef6f9a", "#fff"]]); },
        draw(g, p) { g.scale(p.vx < 0 ? -1 : 1, 1); g.rotate(Math.atan2(p.vy, Math.abs(p.vx)) * 0.6); fish(g, p.s, p.c, p.k, p.ph * 9); } },
      { n: 14, speed: [60, 180], dir: ALL, gravity: -160, drag: 2, life: [1.4, 2.2], wobble: 30,
        init(p) { p.s = rnd(3, 7); }, draw(g, p) { bubble(g, p.s); } },
    ],
    flores: [
      // Petals fluttering, whole little flowers spinning out and green leaves drifting.
      { n: 18, speed: [150, 340], dir: ALL, gravity: 110, drag: 2, life: [1.5, 2.3], wobble: 40,
        init(p) { p.s = rnd(5, 9); p.c = pick(["#f4a6bd", "#e98aa9", "#f7c6d4", "#f6b48f", "#c98fd6"]); },
        draw(g, p) { g.rotate(p.rot); g.scale(1, 0.5 + 0.5 * Math.cos(p.ph * 3)); g.fillStyle = p.c; petal(g, p.s); } },
      { n: 6, speed: [180, 320], dir: FAN, gravity: 380, drag: 1.2, life: [1.5, 2.1],
        init(p) { p.s = rnd(7, 10); [p.c, p.cc] = pick([["#ffd9e4", "#f6c445"], ["#f4a6bd", "#fff1a8"], ["#c98fd6", "#f6d77a"], ["#f6b48f", "#fff6d6"], ["#e86a92", "#ffe08a"]]); p.vr = rnd(-4, 4); },
        draw(g, p) { g.rotate(p.rot); daisy(g, p.s, p.c, p.cc); } },
      { n: 6, speed: [150, 300], dir: ALL, gravity: 120, drag: 1.8, life: [1.4, 2], wobble: 30,
        init(p) { p.s = rnd(5, 8); }, draw(g, p) { g.rotate(p.rot); g.scale(1, 0.6 + 0.4 * Math.cos(p.ph * 3)); leaf(g, p.s); } },
    ],
    musica: [
      // A melody: notes come out one after another and travel in a wave to both sides, while sound rings pulse.
      { n: 16, speed: [0, 0], dir: [0, 0], gravity: 0, drag: 0, life: [1.6, 1.9], delay: (i) => (i >> 1) * 0.14,
        init(p, i) { p.side = i % 2 ? 1 : -1; p.s = rnd(8, 12); p.d = Math.random() < 0.35; p.c = pick(["#6d4ad1", "#a77de8", "#e06aa0", "#3d2a7a"]); p.k = i; },
        step(p) { const t = p.age; p.x = p.ox + p.side * (24 + t * 200); p.y = p.oy - 10 - t * 50 + Math.sin(t * 6 + p.k * 0.8) * 20; p.rot = Math.cos(t * 7 + p.k * 0.5) * 0.3; },
        draw(g, p) { g.rotate(p.rot); g.fillStyle = g.strokeStyle = p.c; note(g, p.s, p.d); } },
      { n: 3, speed: [0, 0], dir: [0, 0], gravity: 0, drag: 0, life: [0.9, 0.9], delay: (i) => i * 0.18,
        init(p) { p.s = 1; }, step() {}, draw(g, p) { soundRing(g, 14 + p.age * 90, "rgba(109,74,209,.45)"); } },
    ],
    circo: [
      // Confetti shower, curly streamers and balloons floating up.
      { n: 32, speed: [220, 460], dir: UP, gravity: 520, drag: 1.4, life: [1.4, 2.1],
        init(p) { p.s = rnd(3, 6); p.c = pick(["#e63946", "#f4a261", "#2a9d8f", "#e9c46a", "#7b5ea7", "#3a86ff"]); },
        draw(g, p) { confetti(g, p); } },
      { n: 6, speed: [220, 400], dir: FAN, gravity: 380, drag: 1.3, life: [1.3, 1.9],
        init(p) { p.s = rnd(7, 10); p.c = pick(["#e63946", "#f4a261", "#3a86ff", "#e9c46a"]); p.vr = rnd(-3, 3); },
        draw(g, p) { g.rotate(p.rot); streamer(g, p.s, p.c, p.age); } },
      { n: 4, speed: [220, 360], dir: FAN, gravity: 560, drag: 0.9, life: [1.6, 2.2],
        init(p) { p.s = rnd(15, 19); p.vr = rnd(-2, 2); }, draw(g, p) { g.rotate(p.rot); unicycle(g, p.s, p.age * 14); } },
    ],
    animales: [
      // A cat and a dog pop out of the circle, paw prints walk away from it and little hearts float up.
      { n: 2, speed: [0, 0], dir: [0, 0], gravity: 0, drag: 0, life: [1.7, 1.7],
        init(p, i) { p.side = i ? 1 : -1; p.s = 15; p.f = i ? dogFace : catFace; },
        step(p) { const k = easeBack(p.age / 0.4); p.x = p.ox + p.side * 48 * k; p.y = p.oy - 30 * k; p.rot = Math.sin(p.age * 9) * 0.12 * Math.max(0, 1 - p.age); },
        draw(g, p) { g.rotate(p.rot); const k = easeBack(p.age / 0.35); g.scale(k, k); p.f(g, p.s); } },
      { n: 14, speed: [0, 0], dir: [0, 0], gravity: 0, drag: 0, life: [0.9, 0.9], delay: (i) => 0.15 + (i % 7) * 0.12,
        init(p, i) {
          const trail = i < 7 ? 0 : 1, k = i % 7, side = k % 2 ? 7 : -7, d = 40 + k * 24;
          p.a = trail ? -0.25 : Math.PI + 0.25; p.s = 7; p.c = trail ? "#8a6440" : "#5e4128";
          p.dx = Math.cos(p.a) * d - Math.sin(p.a) * side; p.dy = Math.sin(p.a) * d + Math.cos(p.a) * side + 34;
        },
        step(p) { p.x = p.ox + p.dx; p.y = p.oy + p.dy; },
        draw(g, p) { g.rotate(p.a + Math.PI / 2); g.fillStyle = p.c; paw(g, p.s); } },
      { n: 6, speed: [80, 180], dir: UP, gravity: -60, drag: 1.5, life: [1.2, 1.8], wobble: 25,
        init(p) { p.s = rnd(4, 6); p.vr = 0; p.rot = rnd(-0.3, 0.3); }, draw(g, p) { g.rotate(p.rot); g.fillStyle = "#ef6f8a"; heart(g, p.s); } },
    ],
    deportes: [
      // Soccer, basketball and tennis balls kicked up; they bounce (with a little squash) and roll away.
      { n: 8, speed: [260, 420], dir: [-Math.PI * 0.85, -Math.PI * 0.15], gravity: 1100, drag: 0.4, life: [1.8, 2.4], bounce: 230,
        init(p) { p.f = pick([soccer, soccer, basketball, tennis]); p.s = p.f === tennis ? rnd(6, 8) : rnd(9, 13); p.vr = 0; },
        draw(g, p) { g.translate(0, p.s * (1 - (p.sq || 1)) ); g.scale(1 / (p.sq || 1), p.sq || 1); g.rotate(p.rot); p.f(g, p.s); } },
      { n: 14, speed: [180, 360], dir: [-Math.PI * 0.9, -Math.PI * 0.1], gravity: 420, drag: 1.5, life: [1, 1.6],
        init(p) { p.s = rnd(2.5, 4.5); p.c = pick(["#2e7d32", "#ffffff", "#f9c80e", "#1c1c1e"]); }, draw(g, p) { confetti(g, p); } },
    ],
    oro: [
      // Gold charm links tumbling out, each catching the light, with crystals and gold dust.
      { n: 9, speed: [220, 380], dir: FAN, gravity: 520, drag: 1, life: [1.5, 2.1],
        init(p) { p.s = rnd(9, 13); p.vr = rnd(-3, 3); [p.d, p.dc] = pick([[null, ""], [heart, "#d9343f"], [star5, "#fff4c9"], [gem, "#ffffff"], [heart, "#f4a6bd"]]); },
        draw(g, p) { g.rotate(p.rot); charmTile(g, p.s, "#e3b45a", p.d, p.dc, p.age + p.ph); } },
      { n: 5, speed: [160, 320], dir: ALL, gravity: 300, drag: 1.4, life: [1.2, 1.8],
        init(p) { p.s = rnd(4, 6); p.c = pick(["#fff7d6", "#ffe08a", "#f7c6d4"]); p.vr = rnd(-6, 6); },
        draw(g, p) { g.rotate(p.rot); gem(g, p.s, p.c); g.fillStyle = "#fff"; sparkle(g, p.s * 0.8 * Math.max(0, Math.sin(p.ph * 6))); } },
      { n: 18, speed: [80, 260], dir: ALL, gravity: 40, drag: 2.6, life: [0.8, 1.6],
        init(p) { p.s = rnd(3, 6); p.c = pick(["#e3b45a", "#f5d27a", "#c8962e"]); },
        draw(g, p) { g.fillStyle = p.c; sparkle(g, p.s * (0.5 + 0.5 * Math.sin(p.ph * 5))); } },
    ],
    plata: [
      // Silver charm links tumbling out, each catching the light, with icy crystals and silver sparkles.
      { n: 9, speed: [220, 380], dir: FAN, gravity: 520, drag: 1, life: [1.5, 2.1],
        init(p) { p.s = rnd(9, 13); p.vr = rnd(-3, 3); [p.d, p.dc] = pick([[null, ""], [heart, "#7cc7e0"], [gem, "#bfe8ff"], [star5, "#9aa9ff"], [heart, "#e86a92"]]); },
        draw(g, p) { g.rotate(p.rot); charmTile(g, p.s, "#d6d8dc", p.d, p.dc, p.age + p.ph); } },
      { n: 5, speed: [160, 320], dir: ALL, gravity: 300, drag: 1.4, life: [1.2, 1.8],
        init(p) { p.s = rnd(4, 6); p.c = pick(["#bfe8ff", "#e1d7ff", "#cdeff7"]); p.vr = rnd(-6, 6); },
        draw(g, p) { g.rotate(p.rot); gem(g, p.s, p.c); g.fillStyle = "#fff"; sparkle(g, p.s * 0.8 * Math.max(0, Math.sin(p.ph * 6))); } },
      { n: 18, speed: [80, 260], dir: ALL, gravity: 40, drag: 2.6, life: [0.8, 1.6],
        init(p) { p.s = rnd(3.5, 6.5); p.c = pick(["#8e98a3", "#aab2bb", "#6f7882"]); },
        draw(g, p) { const k = 0.5 + 0.5 * Math.sin(p.ph * 5); g.fillStyle = p.c; sparkle(g, p.s * k); g.fillStyle = "#fff"; sparkle(g, p.s * k * 0.45); } },
    ],
    arte: [
      // Paint drops flung out that land and splat, and brush strokes that paint themselves.
      { n: 12, speed: [130, 240], dir: FAN, gravity: 900, drag: 0.6, life: [1.5, 2], land: [30, 110],
        init(p) {
          p.s = rnd(4, 6.5); p.c = pick(["#ef476f", "#ffd166", "#06d6a0", "#118ab2", "#9b5de5", "#f78c6b"]); p.vr = 0;
          p.shape = Array.from({ length: 12 }, (_, i) => (i % 2 ? rnd(0.55, 0.8) : rnd(0.9, 1.3)));
          p.dots = Array.from({ length: 4 }, () => [rnd(0, TAU), rnd(1.5, 2.3), rnd(0.12, 0.25)]);
        },
        draw(g, p) { if (p.landed) splat(g, p.s * 2 * easeBack(p.landAge * 6), p.c, p.shape, p.dots); else paintDrop(g, p.s, p.c, p.vx, p.vy); } },
    ],
    "charms-colgantes": [
      // Little dangle charms (link + ring + pendant) tossed up; each pendant swings with the motion.
      { n: 12, speed: [200, 340], dir: [-Math.PI * 0.85, -Math.PI * 0.15], gravity: 520, drag: 1.1, life: [1.6, 2.2], swing: true,
        init(p) {
          p.s = rnd(8, 12); p.metal = pick(["#d6d8dc", "#e3b45a"]); p.vr = rnd(-1.5, 1.5); p.rot = rnd(-0.3, 0.3);
          [p.f, p.c] = pick([[heart, "#e86a92"], [star5, "#f2c14e"], [drop, "#7cc7e0"], [drop, "#c49bf0"], [flower, "#f4a6bd"], [heart, "#d9343f"]]);
          p.th = rnd(-0.6, 0.6); p.w = 0;
        },
        draw(g, p) { g.rotate(p.rot * 0.5); dangle(g, p); } },
      { n: 12, speed: [100, 260], dir: ALL, gravity: 40, drag: 2.5, life: [0.8, 1.4],
        init(p) { p.s = rnd(3, 6); p.c = pick(["#e3b45a", "#c4c6ca", "#f4a6bd"]); }, draw(g, p) { g.fillStyle = p.c; sparkle(g, p.s); } },
    ],
    dobles: [
      // Double charms (two links joined by one design) that split into two single links mid-air.
      { n: 6, speed: [200, 340], dir: FAN, gravity: 420, drag: 1, life: [1.6, 2.2],
        init(p) { p.s = rnd(9, 12); p.metal = pick(["#d6d8dc", "#e3b45a"]); [p.c1, p.c2] = pick([["#e86a92", "#f2c14e"], ["#7cc7e0", "#c49bf0"], ["#d9343f", "#f2c14e"]]); p.vr = rnd(-1.5, 1.5); p.at = rnd(0.3, 0.5); },
        draw(g, p) {
          g.rotate(p.rot * 0.5);
          const split = Math.max(0, p.age - p.at), gap = split * p.s * 2.2, w = p.s * 1.25;
          [[-1, heart, p.c1], [1, star5, p.c2]].forEach(([d, f, c]) => {
            g.save(); g.translate(d * (w / 2 + gap), 0); g.rotate(d * split * 1.2);
            miniLink(g, p.s, p.metal); g.fillStyle = c; f(g, p.s * 0.38); g.restore();
          });
          if (!split) { g.fillStyle = "rgba(255,255,255,.9)"; g.beginPath(); g.roundRect(-w * 0.22, -p.s * 0.05, w * 0.44, p.s * 0.1, p.s * 0.05); g.fill(); }
          else if (split < 0.35) { g.globalAlpha *= 1 - split / 0.35; g.fillStyle = "#ffe9a8"; sparkle(g, p.s * (0.6 + split * 2)); }
        } },
      { n: 10, speed: [100, 260], dir: ALL, gravity: 40, drag: 2.5, life: [0.8, 1.4],
        init(p) { p.s = rnd(3, 6); p.c = pick(["#f28aa8", "#8fb3ff", "#e3b45a"]); }, draw(g, p) { g.fillStyle = p.c; sparkle(g, p.s); } },
    ],
    sets: [
      // A gift box shakes, its lid pops off and a set of charms spills out.
      { n: 1, speed: [0, 0], dir: [0, 0], gravity: 0, drag: 0, life: [1.5, 1.5],
        init(p) { p.s = 13; }, step(p) { const sh = p.age < 0.3 ? Math.sin(p.age * 60) * 3 : 0; p.x = p.ox + sh; p.y = p.oy + 30; p.rot = sh * 0.03; },
        draw(g, p) { g.rotate(p.rot); gift(g, p.s, "#1c1c1e", "#e3b45a", p.age < 0.3); } },
      { n: 1, speed: [280, 280], dir: [-Math.PI * 0.56, -Math.PI * 0.56], gravity: 700, drag: 0.6, life: [1.2, 1.2], delay: () => 0.3,
        init(p) { p.y += 30; p.s = 13; p.vr = 4; p.rot = 0; },
        draw(g, p) { g.rotate(p.rot); g.translate(0, p.s * 0.85); giftLid(g, p.s, "#1c1c1e", "#e3b45a"); } },
      { n: 8, speed: [220, 380], dir: FAN, gravity: 620, drag: 0.9, life: [1.3, 1.8], delay: () => rnd(0.32, 0.45),
        init(p) { p.y += 20; p.s = rnd(7, 9); p.metal = pick(["#d6d8dc", "#e3b45a", "#dba08a"]); [p.d, p.dc] = pick([[heart, "#e86a92"], [star5, "#f2c14e"], [gem, "#bfe8ff"], [heart, "#d9343f"]]); p.vr = rnd(-4, 4); },
        draw(g, p) { g.rotate(p.rot); charmTile(g, p.s, p.metal, p.d, p.dc, p.age + p.ph); } },
      { n: 12, speed: [100, 280], dir: ALL, gravity: 30, drag: 2.5, life: [0.8, 1.4], delay: () => 0.3,
        init(p) { p.y += 20; p.s = rnd(3, 6); p.c = pick(METALS); }, draw(g, p) { g.fillStyle = p.c; sparkle(g, p.s); } },
    ],
    pulseras: [
      // Short pieces of bracelet chain thrown out, flexing link by link, plus single links catching the light.
      { n: 4, speed: [200, 340], dir: FAN, gravity: 520, drag: 1, life: [1.5, 2],
        init(p) { p.s = rnd(7, 9); p.metal = pick(["#d6d8dc", "#e3b45a", "#dba08a"]); p.k = pick([3, 4, 5]); p.vr = rnd(-2, 2); },
        draw(g, p) { g.rotate(p.rot); chain(g, p.s, p.metal, p.age + p.ph, p.k); } },
      { n: 6, speed: [160, 320], dir: FAN, gravity: 520, drag: 1.2, life: [1.2, 1.8],
        init(p) { p.s = rnd(7, 10); p.metal = pick(["#d6d8dc", "#e3b45a", "#dba08a"]); p.vr = rnd(-5, 5); },
        draw(g, p) { g.rotate(p.rot); charmTile(g, p.s, p.metal, null, "", p.age + p.ph); } },
      { n: 10, speed: [100, 260], dir: ALL, gravity: 20, drag: 2.5, life: [0.8, 1.4],
        init(p) { p.s = rnd(3, 6); }, draw(g, p) { g.fillStyle = "#aab2bb"; sparkle(g, p.s); } },
    ],
    herramientas: [
      // The link opener tool, links popping open as if being worked on, and steel sparkles.
      { n: 4, speed: [220, 360], dir: FAN, gravity: 600, drag: 0.9, life: [1.4, 1.9],
        init(p) { p.s = rnd(11, 14); p.vr = rnd(-5, 5); }, draw(g, p) { g.rotate(p.rot); opener(g, p.s); } },
      { n: 6, speed: [180, 320], dir: FAN, gravity: 500, drag: 1.1, life: [1.3, 1.8],
        init(p) { p.s = rnd(8, 11); p.metal = pick(["#d6d8dc", "#e3b45a"]); p.vr = rnd(-3, 3); },
        draw(g, p) { g.rotate(p.rot); openingLink(g, p.s, p.metal, Math.min(0.55, Math.max(0, p.age - 0.15) * 1.4)); } },
      { n: 12, speed: [100, 280], dir: ALL, gravity: 60, drag: 2.5, life: [0.6, 1.2],
        init(p) { p.s = rnd(3, 5); }, draw(g, p) { g.fillStyle = "#9aa3ad"; sparkle(g, p.s); g.fillStyle = "#fff"; sparkle(g, p.s * 0.4); } },
    ],
    todos: [
      // A sampler of the store: charm links with little designs, hearts and sparkles.
      { n: 8, speed: [200, 360], dir: FAN, gravity: 500, drag: 1, life: [1.4, 2],
        init(p) { p.s = rnd(8, 11); p.metal = pick(["#d6d8dc", "#e3b45a", "#dba08a"]); [p.d, p.dc] = pick([[heart, "#e86a92"], [star5, "#f2c14e"], [gem, "#bfe8ff"], [flower, "#f4a6bd"], [null, ""]]); p.vr = rnd(-4, 4); },
        draw(g, p) { g.rotate(p.rot); charmTile(g, p.s, p.metal, p.d, p.dc, p.age + p.ph); } },
      { n: 10, speed: [140, 320], dir: ALL, gravity: 90, drag: 2, life: [1.3, 2], wobble: 25,
        init(p) { p.s = rnd(4, 7); p.c = pick(["#f4a6bd", ...METALS]); }, draw(g, p) { g.rotate(p.rot * 0.3); g.fillStyle = p.c; heart(g, p.s); } },
      { n: 14, speed: [100, 300], dir: ALL, gravity: 20, drag: 2.5, life: [0.9, 1.7],
        init(p) { p.s = rnd(4, 8); p.c = pick(METALS); }, draw(g, p) { g.fillStyle = p.c; sparkle(g, p.s * (0.6 + 0.4 * Math.sin(p.ph * 5))); } },
    ],

  };

  // ---------- engine ----------
  let cv = null, g = null, W = 0, H = 0, running = false, last = 0;
  const parts = [];
  function ensureCanvas() {
    if (cv && cv.isConnected) return;
    cv = document.createElement("canvas");
    cv.className = "burst-layer";
    cv.setAttribute("aria-hidden", "true");
    document.body.appendChild(cv);
    g = cv.getContext("2d");
    size();
    addEventListener("resize", size);
  }
  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // anchor (optional): function returning the element the burst comes from. While it moves (the
  // category strip sliding, the page scrolling up) the whole burst travels with it for a moment.
  const groups = [];
  // ---------- uniform example: small enamel charm icons ----------
  const fillAs = (c, f) => (g, s) => { g.fillStyle = c; f(g, s); };
  const tile = (metal, deco, dc) => (g, s) => charmTile(g, s * 0.9, metal, deco, dc, 0);
  const balloonIcon = (c) => (g, s) => { g.fillStyle = c; g.beginPath(); g.ellipse(0, -s * 0.15, s * 0.7, s * 0.85, 0, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(-s * 0.14, s * 0.8); g.lineTo(s * 0.14, s * 0.8); g.lineTo(0, s * 0.66); g.fill();
    g.fillStyle = "rgba(255,255,255,.5)"; g.beginPath(); g.ellipse(-s * 0.25, -s * 0.45, s * 0.12, s * 0.22, 0.4, 0, TAU); g.fill(); };
  const noteIcon = (c, d) => (g, s) => { g.fillStyle = g.strokeStyle = c; g.translate(d ? -s * 0.45 : -s * 0.2, 0); note(g, s, d); };
  const G = "gold", Sv = "silver";
  const ICONS = {
    navidad: [[(g, s) => ornament(g, s * 0.8, "#d62f36"), G], [fillAs("#f2c14e", star5), G], [(g, s) => { g.strokeStyle = "#cfe3f5"; snowflake(g, s); }, Sv]],
    halloween: [[pumpkin, G], [(g, s) => ghost(g, s, 0), Sv], [(g, s) => { g.fillStyle = "#2b1a3a"; bat(g, s, 1.2); }, Sv]],
    gotico: [[skull, Sv], [(g, s) => rose(g, s, "#1d1a1f", "#4a0f19"), Sv], [(g, s) => crescent(g, s, "#d9d3c4"), Sv]],
    playa: [[(g, s) => shell(g, s, "#f6c6b0"), G], [(g, s) => starfish(g, s, "#f39a5b"), G], [(g, s) => fish(g, s, "#2ec4c4", "#ffffff", 0), Sv]],
    flores: [[(g, s) => daisy(g, s, "#ffffff", "#f6c445"), Sv], [(g, s) => daisy(g, s, "#f4a6bd", "#fff3b0"), G], [leaf, Sv]],
    musica: [[noteIcon("#6d4ad1", false), G], [noteIcon("#d52b1e", true), G], [noteIcon("#0038a8", false), Sv]],
    circo: [[balloonIcon("#e63946"), G], [balloonIcon("#2a9d8f"), Sv], [fillAs("#f2c14e", star5), G]],
    animales: [[fillAs("#3a2f2b", paw), G], [fillAs("#ef6f8a", heart), G], [fillAs("#3a2f2b", paw), Sv]],
    deportes: [[soccer, Sv], [basketball, G], [tennis, Sv]],
    arte: ["#ef476f", "#ffd166", "#06d6a0", "#118ab2"].map((c, i) => [(g, s) => paintDrop(g, s * 0.75, c, 0, 1), i % 2 ? Sv : G]),
    "charms-colgantes": [[fillAs("#d64560", heart), G], [fillAs("#e3b45a", star5), Sv], [fillAs("#bfe8ff", (g, s) => gem(g, s * 0.8, "#bfe8ff")), Sv]],
    oro: [[tile("#e3b45a", heart, "#e86a92"), G], [tile("#e3b45a", star5, "#ffffff"), G], [fillAs("#e3b45a", star5), G]],
    plata: [[tile("#d6d8dc", heart, "#e86a92"), Sv], [tile("#d6d8dc", gem, "#bfe8ff"), Sv], [fillAs("#d6d8dc", star5), Sv]],
    sets: [[(g, s) => gift(g, s * 0.6, "#1c1c1e", "#e3b45a"), G], [tile("#e3b45a", heart, "#e86a92"), G], [tile("#d6d8dc", star5, "#f2c14e"), Sv]],
    pulseras: [[tile("#e3b45a", null, ""), G], [tile("#d6d8dc", null, ""), Sv], [fillAs("#e3b45a", heart), G]],
    dobles: [[tile("#e3b45a", heart, "#f28aa8"), G], [tile("#d6d8dc", star5, "#8fb3ff"), Sv]],
    herramientas: [[tile("#d6d8dc", null, ""), Sv], [tile("#e3b45a", null, ""), G]],
    todos: [[tile("#e3b45a", heart, "#e86a92"), G], [tile("#d6d8dc", star5, "#f2c14e"), Sv], [tile("#dba08a", gem, "#bfe8ff"), G]],
  };
  const iconCache = new Map(), ICON_S = 9, ICON_BOX = 36, ICON_RES = 3;
  function iconSprites(slug) {
    const key = ICONS[slug] ? slug : "todos";
    if (!iconCache.has(key)) iconCache.set(key, ICONS[key].map(([draw, metal], i) => {
      const c = document.createElement("canvas"); c.width = c.height = ICON_BOX * ICON_RES;
      const x = c.getContext("2d"); x.setTransform(ICON_RES, 0, 0, ICON_RES, (ICON_BOX / 2) * ICON_RES, (ICON_BOX / 2) * ICON_RES);
      charm(x, "icon", -14, -14, 28, 28, (g) => draw(g, ICON_S), metal, 1.5, false);
      return c;
    }));
    return iconCache.get(key);
  }
  function uniformLayers(slug) {
    const icons = iconSprites(slug);
    return [
      { n: 7, speed: [90, 160], dir: FAN, gravity: 220, drag: 1.6, life: [0.9, 1.3],
        init(p) { p.s = rnd(6.5, 8.5); p.rot = rnd(-0.4, 0.4); p.vr = rnd(-1.2, 1.2); p.ic = pick(icons); },
        draw(g, p) { g.rotate(p.rot); const w = (p.s * ICON_BOX) / ICON_S; g.drawImage(p.ic, -w / 2, -w / 2, w, w); } },
      { n: 6, speed: [40, 120], dir: ALL, gravity: 20, drag: 2.5, life: [0.5, 0.9],
        init(p) { p.s = rnd(2, 3.5); p.c = pick(["#e3b45a", "#fff2c4", "#c4c6ca"]); },
        draw(g, p) { g.fillStyle = p.c; sparkle(g, p.s * (0.6 + 0.4 * Math.sin(p.ph * 5))); } },
    ];
  }

  function burst(slug, x, y, anchor) {
    if (reduceMotion || BG || variant === "ninguna" || (slug === "charms-colgantes" && variant !== "uniforme")) return; // Colgantes has its chain scene instead
    ensureCanvas();
    if (!anchor) x = Math.min(Math.max(x, Math.min(110, W / 2)), W - Math.min(110, W / 2)); // keep the burst on screen
    const grp = anchor ? { anchor, x, y, age: 0 } : null;
    if (grp) groups.push(grp);
    const layers = variant === "uniforme" ? uniformLayers(slug) : T[slug] || T.todos;
    const scale = W < 640 ? 0.85 : 1.15; // a bit smaller on phones
    const reach = W < 640 ? 1.3 : 1.7;  // how far the burst spreads
    // subtle: about 40% of the particles, and never more than ~10 in total (busy themes like Navidad had 34)
    const fewer = SUBTLE ? Math.min(SUBTLE.n, 10 / layers.reduce((a, L) => a + L.n, 0)) : 1;
    layers.forEach((L) => {
      const count = SUBTLE ? Math.max(1, Math.round(L.n * fewer)) : L.n;
      for (let i = 0; i < count; i++) {
        const a = rnd(L.dir[0], L.dir[1]), sp = rnd(L.speed[0], L.speed[1]) * reach * (SUBTLE ? SUBTLE.speed : 1);
        const p = {
          L, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, age: 0, max: rnd(L.life[0], L.life[1]),
          rot: rnd(0, TAU), vr: rnd(-4, 4), ph: rnd(0, TAU),
        };
        p.vx0 = p.vx; p.vy0 = p.vy; p.ox = x; p.oy = y; p.grp = grp;
        p.wait = L.delay ? L.delay(i) : 0;
        if (L.bounce) p.floor = y + L.bounce * (W < 640 ? 0.8 : 1);
        if (L.land) p.floor = y + rnd(L.land[0], L.land[1]) * (W < 640 ? 0.8 : 1);
        L.init(p, i);
        p.s *= scale * (SUBTLE ? SUBTLE.size : 1);
        if (SUBTLE) p.max *= SUBTLE.life;
        parts.push(p);
      }
    });
    if (!running) { running = true; last = 0; requestAnimationFrame(frame); }
  }

  // Free the layer's memory between bursts (a full-screen canvas can hold 5-30 MB).
  function release() {
    running = false;
    removeEventListener("resize", size);
    if (cv) { cv.width = cv.height = 0; cv.remove(); }
    cv = g = null;
  }
  // Drawing cost per frame (ms), for checking performance: Themes.stats
  const stats = { frames: 0, total: 0, max: 0 };

  function drawPart(p) {
    const pop = Math.min(1, p.age / 0.12), fade = Math.min(1, (p.max - p.age) / 0.5);
    g.save();
    g.globalAlpha = fade * (SUBTLE ? SUBTLE.alpha : 1);
    g.translate(p.x, p.y);
    g.scale(pop, pop);
    p.L.draw(g, p);
    g.restore();
  }

  function frame(now) {
    const t0 = performance.now();
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    g.clearRect(0, 0, W, H);
    // Move each anchored burst by how far its element moved since last frame (for up to 1.2 s).
    for (let j = groups.length - 1; j >= 0; j--) {
      const gr = groups[j], el = gr.anchor();
      gr.dx = gr.dy = 0; gr.age += dt;
      if (el) {
        const r = el.getBoundingClientRect(), nx = r.left + r.width / 2, ny = r.top + r.height / 2;
        if (r.width) { gr.dx = nx - gr.x; gr.dy = ny - gr.y; gr.x = nx; gr.y = ny; }
      }
      if (gr.age > 1.2) groups.splice(j, 1);
    }
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i], L = p.L;
      if (p.grp && (p.grp.dx || p.grp.dy)) {
        const { dx, dy } = p.grp;
        p.x += dx; p.y += dy; p.ox += dx; p.oy += dy;
        if (p.floor !== undefined) p.floor += dy;
      }
      if (p.wait > 0) { p.wait -= dt; continue; } // not launched yet
      p.age += dt;
      if (p.age >= p.max) { parts.splice(i, 1); continue; }
      if (L.step) { L.step(p, dt); p.ph += dt * 2; drawPart(p); continue; }
      if (p.landed) { p.landAge += dt; drawPart(p); continue; }
      const k = Math.exp(-L.drag * dt);
      p.vx *= k; p.vy = p.vy * k + L.gravity * dt;
      p.ph += dt * 2;
      const ax = (p.vx - (p.pvx ?? p.vx)) / Math.max(dt, 1e-3);
      p.pvx = p.vx;
      p.x += (p.vx + (L.wobble ? Math.sin(p.ph * 2) * L.wobble : 0)) * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      if (L.land && p.y > p.floor && p.vy > 0) { p.y = p.floor; p.landed = true; p.landAge = 0; }
      if (L.bounce && p.y > p.floor && p.vy > 0) {
        p.y = p.floor; p.vy *= -0.55; p.vx *= 0.85; p.sq = 0.7;
        if (Math.abs(p.vy) < 90) p.vy = 0;
      }
      if (L.bounce) { p.sq = 1 + ((p.sq ?? 1) - 1) * Math.exp(-14 * dt); p.vr = p.vx / p.s; }
      if (L.swing) {
        // Pendulum hanging from the link: pulled straight down, pushed sideways when the charm speeds up or slows.
        const len = p.s * 2.2;
        p.w += (-(900 / len) * Math.sin(p.th) - (ax / len) * Math.cos(p.th) * 0.35 - 2.2 * p.w) * dt;
        p.th += p.w * dt;
      }
      drawPart(p);
    }
    stats.frames++; const ms = performance.now() - t0; stats.total += ms; stats.max = Math.max(stats.max, ms);
    if (parts.length) requestAnimationFrame(frame);
    else { groups.length = 0; release(); }
  }


  // =====================================================================
  // Corner scenes: a small animation that keeps playing (mostly in the bottom-right corner or along
  // the bottom edge) while a category is open. Drawn on its own canvas under the menus and the cart.
  // Each scene: init(st, E) once, then draw(g, st, E) every frame. E = { W, H, k (size: smaller on
  // phones), t (seconds since start), dt, circle() → {x, y, r} of the category's circle or null }.
  // =====================================================================
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp01 = (t) => Math.max(0, Math.min(1, t));
  const ease = (t) => { t = clamp01(t); return t * t * (3 - 2 * t); };

  // Charm look: a character is drawn off screen, then put back with a polished metal rim around its outline and
  // a soft enamel shine, so every scene looks like the charms in the store. box = bx, by, bw, bh in the
  // current coordinates (must contain the whole drawing). metal: "gold" or "silver".
  const charmBufs = new Map();
  const CHARM_METALS = { gold: ["#f5d77e", "#c48f2a", "#e6bd58", "#93641a"], silver: ["#d3d9df", "#7b848e", "#b4bcc4", "#56606a"] };
  function charm(g, key, bx, by, bw, bh, draw, metal = "silver", rim = 1.8, glintAt) {
    const m = g.getTransform(), res = Math.min(3, Math.max(0.5, Math.hypot(m.a, m.b)));
    const pad = rim + 2, W = Math.ceil((bw + pad * 2) * res), H = Math.ceil((bh + pad * 2) * res);
    if (!(W > 1 && H > 1 && W < 2000 && H < 2000)) { draw(g); return; }
    let b = charmBufs.get(key);
    if (!b || b.a.width < W || b.a.height < H) {
      const cw = Math.max(W, b ? b.a.width : 0), ch = Math.max(H, b ? b.a.height : 0);
      const mk = () => Object.assign(document.createElement("canvas"), { width: cw, height: ch });
      const a = mk(), o = mk(); b = { a, o, ag: a.getContext("2d"), og: o.getContext("2d") }; charmBufs.set(key, b);
    }
    const { ag, og } = b, rp = rim * res;
    ag.setTransform(1, 0, 0, 1, 0, 0); ag.clearRect(0, 0, W + 2, H + 2);
    ag.globalAlpha = 1; ag.globalCompositeOperation = "source-over";
    ag.setTransform(res, 0, 0, res, (pad - bx) * res, (pad - by) * res);
    ag.save(); draw(ag); ag.restore();
    og.setTransform(1, 0, 0, 1, 0, 0); og.globalCompositeOperation = "source-over"; og.clearRect(0, 0, W + 2, H + 2);
    for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12; og.drawImage(b.a, 0, 0, W, H, Math.cos(a) * rp, Math.sin(a) * rp, W, H); }
    og.globalCompositeOperation = "source-in";
    const mg = og.createLinearGradient(0, 0, W * 0.3, H);
    CHARM_METALS[metal].forEach((c, i) => mg.addColorStop([0, 0.42, 0.58, 1][i], c));
    og.fillStyle = mg; og.fillRect(0, 0, W, H);
    og.globalCompositeOperation = "source-over"; og.drawImage(b.a, 0, 0, W, H, 0, 0, W, H);
    og.globalCompositeOperation = "source-atop";
    const sh = og.createLinearGradient(0, 0, W * 0.7, H * 0.7);
    sh.addColorStop(0, "rgba(255,255,255,.28)"); sh.addColorStop(0.45, "rgba(255,255,255,0)");
    og.fillStyle = sh; og.fillRect(0, 0, W, H);
    og.globalCompositeOperation = "source-over";
    g.drawImage(b.o, 0, 0, W, H, bx - pad, by - pad, W / res, H / res);
    if (glintAt !== false) charmPoint(g, glintAt ? glintAt[0] : bx + bw * 0.32, glintAt ? glintAt[1] : by + bh * 0.28);
  }
  // remembers where a charm is on screen, for the glint when the scene settles
  function charmPoint(g, x, y) { if (!sc) return; const p = g.getTransform().transformPoint(new DOMPoint(x, y)); sc.pts.push([p.x, p.y]); }

  // --- Sets: a gift in the corner shaking harder and harder, as if about to burst open ---
  function sceneSets() {
    return {
      settle: 5.25, // calm, right after its second shake
      init(st) { st.sparks = []; },
      draw(g, st, E) {
        const s = 29 * E.k, x = E.W - 62 * E.k, y = E.H - s - 14 * E.k;
        const cyc = E.t % 2.6, shaking = cyc > 1.1, p = shaking ? (cyc - 1.1) / 1.5 : 0; // 0..1 during a shake
        const amp = shaking ? 1.5 + p * p * 5 : 0;
        const dx = Math.sin(E.t * 55) * amp * E.k, rot = Math.sin(E.t * 47) * amp * 0.012;
        const lift = shaking ? Math.max(0, Math.sin(E.t * 30)) * p * 6 * E.k : 0;
        const rise = ease(E.t / 0.5); // pops up at the start
        g.save(); g.translate(x + dx, y + (1 - rise) * 60 * E.k); g.rotate(rot);
        g.fillStyle = "rgba(0,0,0,.12)"; g.beginPath(); g.ellipse(0, s * 1.02, s * 1.1, s * 0.12, 0, 0, TAU); g.fill();
        charm(g, "gift", -s * 1.5, -s * 1.75, s * 3, s * 2.8, (g) => {
          gift(g, s, "#1c1c1e", "#e3b45a", false);
          // light leaking out of the gap under the lid while it shakes
          if (shaking) { g.fillStyle = `rgba(255,230,150,${0.25 + p * 0.6})`; g.fillRect(-s, -s * 0.72 - lift, s * 2, lift + s * 0.04); }
          g.translate(0, -lift); g.rotate(Math.sin(E.t * 38) * amp * 0.02);
          giftLid(g, s, "#1c1c1e", "#e3b45a");
        }, "gold", 1.8 * E.k);
        g.restore();
        // sparkles escape near the end of each shake
        if (shaking && p > 0.5 && Math.random() < 0.35) st.sparks.push({ x: x + rnd(-s, s), y: y - s * 0.75, vx: rnd(-40, 40), vy: rnd(-90, -40), a: 0, c: pick(["#e3b45a", "#fff2c4", "#c4c6ca"]) });
        for (let i = st.sparks.length - 1; i >= 0; i--) {
          const q = st.sparks[i]; q.a += E.rdt; if (q.a > 0.8) { st.sparks.splice(i, 1); continue; }
          q.x += q.vx * E.rdt; q.y += q.vy * E.rdt; q.vy += 60 * E.rdt;
          g.save(); g.globalAlpha = 1 - q.a / 0.8; g.translate(q.x, q.y); g.fillStyle = q.c; sparkle(g, 4 * E.k); g.restore();
        }
      },
    };
  }

  // --- Flores: lilies and tulips grow and bloom in the corner, then sway ---
  function tulip(g, s, c, b) { // b: 0 bud .. 1 open
    const spread = 0.12 + b * 0.38;
    g.fillStyle = c;
    [-1, 1].forEach((d) => { g.save(); g.rotate(d * spread); g.beginPath(); g.ellipse(d * s * 0.18, -s * 0.55, s * 0.32, s * 0.6, 0, 0, TAU); g.fill(); g.restore(); });
    g.fillStyle = "rgba(0,0,0,.12)"; g.beginPath(); g.ellipse(0, -s * 0.5, s * 0.3, s * 0.55, 0, 0, TAU); g.fill();
    g.fillStyle = c; g.beginPath(); g.ellipse(0, -s * 0.55, s * 0.28, s * 0.58, 0, 0, TAU); g.fill();
    g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.ellipse(-s * 0.08, -s * 0.7, s * 0.07, s * 0.25, 0, 0, TAU); g.fill();
  }
  function lily(g, s, c, streak, b, spot) { // open Lilium seen from the front: six pointed petals, spots, long stamens
    const L = s * 1.55;
    if (b < 0.3) { // closed bud
      const bl = L * lerp(0.55, 0.9, b / 0.3);
      g.fillStyle = "#cfe3b0"; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-s * 0.32, -bl * 0.35, -s * 0.18, -bl * 0.9, 0, -bl); g.bezierCurveTo(s * 0.18, -bl * 0.9, s * 0.32, -bl * 0.35, 0, 0); g.fill();
      g.fillStyle = c; g.globalAlpha *= b / 0.3; g.fill(); g.globalAlpha = 1;
      g.strokeStyle = "rgba(90,130,60,.5)"; g.lineWidth = 0.8; g.beginPath(); g.moveTo(0, -bl * 0.1); g.lineTo(0, -bl * 0.95); g.stroke();
      return;
    }
    const o = ease((b - 0.3) / 0.7);
    g.save(); g.translate(0, -s * 0.5); g.scale(1, 0.86); // tipped slightly toward the viewer
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, L);
    grad.addColorStop(0, streak); grad.addColorStop(0.45, streak); grad.addColorStop(0.8, c); grad.addColorStop(1, c);
    const petal = (a, w, back) => {
      g.save(); g.rotate(a * o + (1 - o) * a * 0.15); const l = L * lerp(0.6, 1, o);
      g.fillStyle = back ? "rgba(0,0,0,.06)" : grad;
      g.beginPath(); g.moveTo(0, 0);
      g.bezierCurveTo(-l * w, -l * 0.25, -l * w * 0.9, -l * 0.7, -l * 0.04, -l * 0.97);
      g.quadraticCurveTo(0, -l * 1.05, l * 0.06, -l * 0.96); // pointed, slightly curled tip
      g.bezierCurveTo(l * w * 0.9, -l * 0.7, l * w, -l * 0.25, 0, 0); g.fill();
      if (back) { g.restore(); return; }
      g.strokeStyle = "rgba(120,60,70,.22)"; g.lineWidth = 0.8; g.stroke();
      g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = Math.max(0.8, l * 0.035); // midrib
      g.beginPath(); g.moveTo(0, -l * 0.12); g.quadraticCurveTo(l * 0.03, -l * 0.5, 0, -l * 0.9); g.stroke();
      g.fillStyle = spot; // freckles on the lower half
      [[-0.07, 0.22], [0.08, 0.28], [-0.05, 0.36], [0.06, 0.42], [-0.09, 0.48], [0.03, 0.33]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x * l, -y * l, l * 0.022, l * 0.032, 0, 0, TAU); g.fill(); });
      g.restore();
    };
    for (let i = 0; i < 3; i++) petal((i * TAU) / 3, 0.3, false); // outer petals
    for (let i = 0; i < 3; i++) petal((i * TAU) / 3 + Math.PI / 3, 0.36, true);
    for (let i = 0; i < 3; i++) petal((i * TAU) / 3 + Math.PI / 3, 0.36, false); // inner, wider petals
    g.fillStyle = "#c9dc7a"; star(g, L * 0.16, 6, 0.5); // green throat
    if (o > 0.4) { // six stamens and the pistil
      const so = (o - 0.4) / 0.6;
      g.strokeStyle = "#d9e6a8"; g.lineWidth = Math.max(0.8, L * 0.025);
      for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.32, r = L * 0.62 * so, x = Math.cos(a) * r, y = Math.sin(a) * r * 0.8;
        g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(x * 0.5, y * 0.4, x, y); g.stroke();
        g.fillStyle = "#9a4a1e"; g.beginPath(); g.ellipse(x, y, L * 0.07, L * 0.025, a + Math.PI / 2, 0, TAU); g.fill(); }
      g.strokeStyle = "#b9d27a"; g.lineWidth = Math.max(1, L * 0.03); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -L * 0.72 * so); g.stroke();
      g.fillStyle = "#7fa63e"; g.beginPath(); g.arc(0, -L * 0.72 * so, L * 0.05, 0, TAU); g.fill();
    }
    g.restore();
  }
  function sceneFlores() {
    const plants = [ // x offset, stem height, flower, colour, delay
      { x: -78, h: 54, f: "tulip", c: "#e8506a", d: 0.1, lean: -0.12 },
      { x: -52, h: 74, f: "lily", c: "#fff6f8", s2: "#e8679a", sp: "#a8285c", d: 0.35, lean: -0.04 },
      { x: -30, h: 60, f: "tulip", c: "#f6c445", d: 0.6, lean: 0.06 },
      { x: -10, h: 82, f: "lily", c: "#ffbe72", s2: "#f08a2c", sp: "#6e2a10", d: 0.85, lean: 0.1 },
      { x: 10, h: 50, f: "tulip", c: "#c98fd6", d: 1.1, lean: 0.16 },
    ];
    return {
      settle: 3.6, // all in bloom
      draw(g, st, E) {
        const k = E.k, bx = E.W - 34 * k, by = E.H - 6 * k;
        g.fillStyle = "#6f9a46"; g.beginPath(); g.ellipse(bx - 34 * k, by, 64 * k, 9 * k, 0, Math.PI, 0); g.fill();
        plants.forEach((pl, i) => {
          const grow = ease((E.t - pl.d) / 0.9), bloom = ease((E.t - pl.d - 0.8) / 0.8);
          if (grow <= 0) return;
          const sway = Math.sin(E.t * 1.6 + i * 1.3) * 0.05 + pl.lean;
          g.save(); g.translate(bx + pl.x * k, by); g.rotate(sway);
          charm(g, "plant" + i, -30 * k, -(pl.h + 36) * k, 60 * k, (pl.h + 40) * k, (g) => {
          const h = pl.h * k * grow;
          g.strokeStyle = "#4f8a3a"; g.lineWidth = 2.4 * k; g.lineCap = "round";
          g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(4 * k, -h * 0.5, 0, -h); g.stroke();
          // leaves unfold
          g.fillStyle = "#5e9c45";
          [[-1, 0.35], [1, 0.55]].forEach(([d, at]) => { g.save(); g.translate(0, -h * at); g.rotate(d * (0.3 + 0.6 * grow)); g.beginPath(); g.ellipse(d * 7 * k, -6 * k, 3.4 * k, 11 * k * grow, 0, 0, TAU); g.fill(); g.restore(); });
          g.translate(0, -h);
          const s = 13 * k * Math.max(0.35, grow);
          if (pl.f === "tulip") tulip(g, s, pl.c, bloom); else lily(g, s, pl.c, pl.s2, bloom, pl.sp);
          }, "silver", 1.6 * k, [0, -(pl.h + 14) * k]);
          g.restore();
        });
      },
    };
  }

  // --- Playa: a crab walking sideways along the bottom, jellyfish drifting and pulsing ---
  function crab(g, s, t, walking, snap) {
    const step = walking ? t * 14 : 0;
    g.strokeStyle = "#c2412d"; g.lineWidth = Math.max(1.2, s * 0.12); g.lineCap = "round";
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++) {
      const ph = step + i * 2.1 + (d > 0 ? Math.PI : 0), lift = Math.max(0, Math.sin(ph)) * s * 0.18;
      const x0 = d * s * (0.35 + i * 0.18), x1 = d * s * (0.95 + i * 0.12) + Math.cos(ph) * s * 0.08;
      g.beginPath(); g.moveTo(x0, s * 0.1); g.lineTo(d * s * (0.8 + i * 0.12), -s * 0.05 - lift); g.lineTo(x1, s * 0.5 - lift * 0.4); g.stroke();
    }
    for (const d of [-1, 1]) { // claws
      const open = 0.25 + Math.max(0, Math.sin(snap * 18)) * 0.35;
      g.save(); g.translate(d * s * 0.7, -s * 0.35); g.rotate(d * -0.5);
      g.beginPath(); g.moveTo(-d * s * 0.2, s * 0.25); g.lineTo(0, 0); g.stroke();
      g.fillStyle = "#e0553d";
      g.save(); g.rotate(d * -open); g.beginPath(); g.ellipse(d * s * 0.12, -s * 0.18, s * 0.13, s * 0.26, d * 0.3, 0, TAU); g.fill(); g.restore();
      g.save(); g.rotate(d * open * 0.6); g.beginPath(); g.ellipse(d * s * 0.2, -s * 0.06, s * 0.1, s * 0.2, d * 0.9, 0, TAU); g.fill(); g.restore();
      g.restore();
    }
    g.fillStyle = "#e0553d"; g.beginPath(); g.ellipse(0, 0, s * 0.62, s * 0.42, 0, 0, TAU); g.fill();
    g.fillStyle = "rgba(255,255,255,.22)"; g.beginPath(); g.ellipse(-s * 0.15, -s * 0.15, s * 0.3, s * 0.13, -0.2, 0, TAU); g.fill();
    for (const d of [-1, 1]) {
      g.strokeStyle = "#c2412d"; g.lineWidth = Math.max(1, s * 0.07); g.beginPath(); g.moveTo(d * s * 0.16, -s * 0.32); g.lineTo(d * s * 0.2, -s * 0.62); g.stroke();
      g.fillStyle = "#fff"; g.beginPath(); g.arc(d * s * 0.2, -s * 0.66, s * 0.11, 0, TAU); g.fill();
      g.fillStyle = "#1c1c1e"; g.beginPath(); g.arc(d * s * 0.22, -s * 0.67, s * 0.055, 0, TAU); g.fill();
    }
    g.strokeStyle = "#8e2a1c"; g.lineWidth = 1; g.beginPath(); g.arc(0, s * 0.02, s * 0.16, 0.3, Math.PI - 0.3); g.stroke();
  }
  function jelly(g, s, t, c) {
    const pulse = 1 + Math.sin(t * 4) * 0.08;
    g.strokeStyle = c; g.globalAlpha *= 0.85; g.lineWidth = Math.max(1, s * 0.07); g.lineCap = "round";
    for (let i = 0; i < 5; i++) {
      const x0 = (i - 2) * s * 0.22;
      g.beginPath(); g.moveTo(x0, 0);
      for (let j = 1; j <= 6; j++) g.lineTo(x0 + Math.sin(t * 3 + j * 0.9 + i) * s * 0.12, j * s * 0.22);
      g.stroke();
    }
    g.fillStyle = c; g.globalAlpha *= 0.85;
    g.beginPath(); g.ellipse(0, 0, s * 0.62 * pulse, s * 0.5 / pulse, 0, Math.PI, 0);
    for (let i = 0; i <= 6; i++) g.lineTo(s * 0.62 * pulse - (i * s * 1.24 * pulse) / 6, (i % 2) * s * 0.08);
    g.fill();
    g.fillStyle = "rgba(255,255,255,.5)"; g.beginPath(); g.ellipse(-s * 0.2, -s * 0.28, s * 0.14, s * 0.08, -0.4, 0, TAU); g.fill();
    g.fillStyle = "#3a2a3a"; [-1, 1].forEach((d) => { g.beginPath(); g.arc(d * s * 0.16, -s * 0.12, s * 0.05, 0, TAU); g.fill(); });
  }
  function scenePlaya() {
    return {
      settle: 4.5,
      init(st, E) { const k = E.k, s = 32 * k; st.cx = E.W - s * 0.35; st.dir = -1; st.pause = 0; st.snap = 0; st.jx = 64 * k; },
      draw(g, st, E) {
        const k = E.k, s = 32 * k, js = 30 * k, ground = E.H - 8 * k;
        // one turquoise jellyfish floating on the left
        const jx = Math.max(js, 64 * k) + Math.sin(E.t * 0.5) * 10 * k, jy = E.H - 120 * k + Math.sin(E.t * 1.3) * 14 * k;
        g.save(); g.globalAlpha = ease(E.t / 0.5); g.translate(jx, jy); g.rotate(Math.sin(E.t * 1.1) * 0.12); charm(g, "jelly", -js * 0.85, -js * 0.65, js * 1.7, js * 2.2, (g) => jelly(g, js, E.t, "#2ec4c4"), "silver", 1.8 * k, [-js * 0.25, -js * 0.3]); g.restore();
        // crab: already half on screen, walks across, stops now and then to snap its claws, turns at the edges
        if (st.pause > 0) { st.pause -= E.dt; st.snap += E.dt; }
        else { st.cx += st.dir * 44 * k * E.dt; if (E.t > 2 && Math.random() < E.dt * 0.25) { st.pause = 1.1; st.snap = 0; } }
        if (st.cx < s) st.dir = 1; if (st.cx > E.W - s) st.dir = -1;
        if (st.cx > E.W - s * 0.35) st.cx = E.W - s * 0.35; // after a resize, stay partly visible
        g.save(); g.translate(st.cx, ground - s * 0.5);
        g.fillStyle = "rgba(0,0,0,.12)"; g.beginPath(); g.ellipse(0, s * 0.55, s * 0.9, s * 0.1, 0, 0, TAU); g.fill();
        charm(g, "crab", -s * 1.4, -s * 1.0, s * 2.8, s * 1.6, (g) => crab(g, s, E.t, st.pause <= 0, st.pause > 0 ? st.snap : 0), "gold", 1.8 * k, [-s * 0.2, -s * 0.2]); g.restore();
      },
    };
  }

  // --- Animales: a puppy in the bottom-left corner and a kitten in the bottom-right one ---
  // ---------- charm style: flat enamel cells inside a polished metal rim ----------
  function metalGrad(g, y0, y1, gold) {
    const gr = g.createLinearGradient(0, y0, 0, y1);
    const c = gold ? ["#f5d77e", "#c48f2a", "#e6bd58", "#93641a"] : ["#e9edf1", "#959ea8", "#cdd3d9", "#6b737d"];
    gr.addColorStop(0, c[0]); gr.addColorStop(0.42, c[1]); gr.addColorStop(0.58, c[2]); gr.addColorStop(1, c[3]);
    return gr;
  }
  // parts: {path(g), c: enamel colour, w: stroke width for line parts, cell: thin metal border, noRim}
  function enamel(g, parts, rim, metal) {
    g.lineJoin = "round"; g.lineCap = "round";
    for (const p of parts) { if (p.noRim) continue; g.beginPath(); p.path(g); g.strokeStyle = metal; g.lineWidth = (p.w || 0) + rim * 2; g.stroke(); if (!p.w) { g.fillStyle = metal; g.fill(); } }
    for (const p of parts) {
      g.beginPath(); p.path(g);
      if (p.w) { g.strokeStyle = p.c; g.lineWidth = p.w; g.stroke(); continue; }
      g.fillStyle = p.c; g.fill();
      if (p.cell) { g.strokeStyle = metal; g.lineWidth = rim * 0.75; g.stroke(); }
    }
  }
  function gloss(g, x, y, r, a0, a1, s) { // white enamel shine
    g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = Math.max(1, s * 0.045); g.lineCap = "round";
    g.beginPath(); g.arc(x, y, r, a0, a1); g.stroke();
  }
  function jumpRing(g, x, y, r, metal, rim) {
    g.strokeStyle = metal; g.lineWidth = rim * 1.7; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
  }

  // live: 1 = idle motion on, 0 = settled still pose
  function charmPug(g, s, t, live) {
    const rim = Math.max(1.2, s * 0.05), metal = metalGrad(g, -s * 0.9, s * 0.95, true);
    const wag = Math.sin(t * 12) * 0.25 * live, blink = live > 0.5 && (t % 3.3) < 0.12;
    const fawn = "#ecc89c", cream = "#f8e6cc", dark = "#3a2f2b";
    jumpRing(g, 0, -s * 0.74, s * 0.1, metal, rim);
    const tail = (g) => { g.save(); g.translate(s * 0.42, s * 0.12); g.rotate(wag); g.arc(s * 0.12, -s * 0.05, s * 0.13, Math.PI * 0.9, Math.PI * 2.6); g.restore(); };
    const ear = (d) => (g) => { g.save(); g.translate(d * s * 0.4, -s * 0.5); g.rotate(d * 0.5); g.moveTo(-s * 0.14, 0); g.lineTo(s * 0.14, 0); g.lineTo(d * s * 0.08, s * 0.22); g.closePath(); g.restore(); };
    const leg = (d) => (g) => g.roundRect(d * s * 0.28 - s * 0.11, s * 0.48, s * 0.22, s * 0.4, s * 0.1);
    enamel(g, [
      { path: tail, c: fawn, w: s * 0.13 },
      { path: (g) => g.ellipse(0, s * 0.38, s * 0.56, s * 0.48, 0, 0, TAU), c: fawn },
      { path: (g) => g.ellipse(0, s * 0.45, s * 0.27, s * 0.3, 0, 0, TAU), c: cream, cell: true, noRim: true },
      { path: leg(-1), c: fawn, cell: true }, { path: leg(1), c: fawn, cell: true },
      { path: ear(-1), c: dark }, { path: ear(1), c: dark },
      { path: (g) => g.ellipse(0, -s * 0.22, s * 0.5, s * 0.44, 0, 0, TAU), c: fawn, cell: true },
      { path: (g) => g.ellipse(0, -s * 0.07, s * 0.3, s * 0.24, 0, 0, TAU), c: dark, cell: true, noRim: true },
    ], rim, metal);
    g.strokeStyle = metal; g.lineWidth = rim * 0.7; g.lineCap = "round"; // forehead wrinkles as metal lines
    [-0.46, -0.39].forEach((y) => { g.beginPath(); g.arc(0, y * s + s * 0.2, s * 0.2, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); });
    [-1, 1].forEach((d) => {
      if (blink) { g.strokeStyle = metal; g.lineWidth = rim; g.beginPath(); g.moveTo(d * s * 0.2 - s * 0.08, -s * 0.27); g.lineTo(d * s * 0.2 + s * 0.08, -s * 0.27); g.stroke(); return; }
      g.fillStyle = "#fff"; g.beginPath(); g.arc(d * s * 0.2, -s * 0.27, s * 0.1, 0, TAU); g.fill();
      g.strokeStyle = metal; g.lineWidth = rim * 0.75; g.stroke();
      g.fillStyle = "#2a1d16"; g.beginPath(); g.arc(d * s * 0.21, -s * 0.26, s * 0.065, 0, TAU); g.fill();
      g.fillStyle = "#fff"; g.beginPath(); g.arc(d * s * 0.18, -s * 0.29, s * 0.022, 0, TAU); g.fill();
    });
    g.fillStyle = "#1e1a19"; g.beginPath(); g.ellipse(0, -s * 0.13, s * 0.08, s * 0.05, 0, 0, TAU); g.fill();
    g.fillStyle = "#ef7d95"; g.beginPath(); g.ellipse(0, s * 0.06 + Math.max(0, Math.sin(t * 6)) * s * 0.03 * live, s * 0.06, s * 0.08, 0, 0, TAU); g.fill();
    g.strokeStyle = metal; g.lineWidth = rim * 0.6; g.stroke();
    gloss(g, 0, -s * 0.22, s * 0.38, Math.PI * 1.12, Math.PI * 1.42, s);
    gloss(g, 0, s * 0.38, s * 0.46, Math.PI * 0.62, Math.PI * 0.82, s);
  }

  function charmCat(g, s, t, live) {
    const rim = Math.max(1.2, s * 0.05), metal = metalGrad(g, -s * 0.9, s * 0.95, false);
    const swish = Math.sin(t * 2.2) * 0.5 * live, blink = live > 0.5 && ((t + 1.4) % 4.1) < 0.12;
    const black = "#24212a", soft = "#3b3644", pink = "#f0a9bb", green = "#4fd16a";
    jumpRing(g, 0, -s * 0.62, s * 0.1, metal, rim);
    const tail = (g) => { g.moveTo(-s * 0.45, s * 0.75); g.bezierCurveTo(-s * 0.95, s * 0.65, -s * 0.95 + swish * s * 0.3, s * 0.15, -s * 0.65 + swish * s * 0.4, -s * 0.1); };
    const ear = (d, inner) => (g) => { g.save(); g.translate(d * s * 0.3, -s * 0.4); g.rotate(d * 0.15); const f = inner ? 0.55 : 1;
      g.moveTo(-s * 0.13 * f, s * 0.08); g.lineTo(d * s * 0.03 * f, -s * 0.28 * f); g.lineTo(s * 0.13 * f, s * 0.08); g.closePath(); g.restore(); };
    const paw = (d) => (g) => g.ellipse(d * s * 0.17, s * 0.86, s * 0.12, s * 0.07, 0, 0, TAU);
    enamel(g, [
      { path: tail, c: black, w: s * 0.13 },
      { path: (g) => { g.moveTo(-s * 0.42, s * 0.88); g.quadraticCurveTo(-s * 0.5, s * 0.05, 0, s * 0.02); g.quadraticCurveTo(s * 0.5, s * 0.05, s * 0.42, s * 0.88); g.closePath(); }, c: black },
      { path: (g) => g.ellipse(0, s * 0.5, s * 0.19, s * 0.28, 0, 0, TAU), c: soft, cell: true, noRim: true },
      { path: paw(-1), c: soft, cell: true }, { path: paw(1), c: soft, cell: true },
      { path: ear(-1), c: black }, { path: ear(1), c: black },
      { path: ear(-1, true), c: pink, noRim: true }, { path: ear(1, true), c: pink, noRim: true },
      { path: (g) => g.ellipse(0, -s * 0.18, s * 0.42, s * 0.36, 0, 0, TAU), c: black, cell: true },
      { path: (g) => g.ellipse(0, -s * 0.04, s * 0.19, s * 0.13, 0, 0, TAU), c: soft, cell: true, noRim: true },
    ], rim, metal);
    [-1, 1].forEach((d) => {
      if (blink) { g.strokeStyle = green; g.lineWidth = rim; g.beginPath(); g.arc(d * s * 0.16, -s * 0.22, s * 0.06, 0.2, Math.PI - 0.2); g.stroke(); return; }
      g.fillStyle = green; g.beginPath(); g.ellipse(d * s * 0.16, -s * 0.22, s * 0.085, s * 0.095, 0, 0, TAU); g.fill();
      g.strokeStyle = metal; g.lineWidth = rim * 0.75; g.stroke();
      g.fillStyle = "#111"; g.beginPath(); g.ellipse(d * s * 0.16, -s * 0.22, s * 0.025, s * 0.075, 0, 0, TAU); g.fill();
      g.fillStyle = "#fff"; g.beginPath(); g.arc(d * s * 0.14, -s * 0.25, s * 0.018, 0, TAU); g.fill();
    });
    g.fillStyle = pink; g.beginPath(); g.moveTo(-s * 0.05, -s * 0.1); g.lineTo(s * 0.05, -s * 0.1); g.lineTo(0, -s * 0.04); g.closePath(); g.fill();
    g.strokeStyle = metal; g.lineWidth = Math.max(0.8, rim * 0.55); // whiskers as metal wire
    [-1, 1].forEach((d) => [0, 0.06].forEach((y) => { g.beginPath(); g.moveTo(d * s * 0.12, s * (-0.04 + y)); g.lineTo(d * s * 0.5, s * (-0.1 + y * 2)); g.stroke(); }));
    gloss(g, 0, -s * 0.18, s * 0.33, Math.PI * 1.12, Math.PI * 1.42, s);
    gloss(g, 0, s * 0.45, s * 0.36, Math.PI * 0.6, Math.PI * 0.8, s);
  }

  function sceneAnimales() { // the charms pop up, wobble on their feet like a dropped toy, then settle
    return {
      settle: 4.5,
      draw(g, st, E) {
        const k = E.k, s = 42 * k, t = E.t;
        const up = (d) => (1 - easeBack(clamp01((t - d) / 0.5))) * 70 * k;
        const wob = (d) => { const u = Math.max(0, t - d - 0.5); return 0.2 * Math.exp(-u * 2.2) * Math.sin(u * 9); };
        g.fillStyle = "rgba(0,0,0,.10)";
        g.beginPath(); g.ellipse(58 * k, E.H - 6 * k, s * 0.7, s * 0.09, 0, 0, TAU); g.fill();
        g.beginPath(); g.ellipse(E.W - 58 * k, E.H - 6 * k, s * 0.55, s * 0.09, 0, 0, TAU); g.fill();
        g.save(); g.translate(58 * k, E.H - 6 * k + up(0.2)); g.rotate(wob(0.2)); g.translate(0, -s * 0.9); charmPug(g, s, t, E.live); charmPoint(g, -s * 0.3, -s * 0.5); g.restore();
        g.save(); g.translate(E.W - 58 * k, E.H - 6 * k + up(0.45)); g.rotate(wob(0.45)); g.translate(0, -s * 0.88); charmCat(g, s, t, E.live); charmPoint(g, s * 0.28, -s * 0.42); g.restore();
      },
    };
  }


  // ---------- group 2 shapes ----------
  function skull(g, s) {
    g.fillStyle = "#f3efe6";
    g.beginPath(); g.arc(0, -s * 0.15, s * 0.75, Math.PI * 0.85, Math.PI * 0.15); g.lineTo(s * 0.45, s * 0.55); g.lineTo(-s * 0.45, s * 0.55); g.closePath(); g.fill();
    g.strokeStyle = "rgba(60,40,40,.35)"; g.lineWidth = 1; g.stroke();
    g.fillStyle = "#2a2025";
    [-1, 1].forEach((d) => { g.beginPath(); g.ellipse(d * s * 0.28, -s * 0.12, s * 0.2, s * 0.24, d * -0.2, 0, TAU); g.fill(); });
    g.beginPath(); g.moveTo(0, s * 0.12); g.lineTo(-s * 0.09, s * 0.3); g.lineTo(s * 0.09, s * 0.3); g.closePath(); g.fill();
    g.strokeStyle = "#2a2025"; g.lineWidth = Math.max(1, s * 0.07);
    for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * s * 0.12, s * 0.4); g.lineTo(i * s * 0.12, s * 0.55); g.stroke(); }
  }
  // Spider seen from the front: round body, eight bent legs. walk: leg phase (0 = still); tuck: 0..1 legs pulled in.
  function spider(g, s, walk, tuck = 0) {
    g.strokeStyle = "#1a161c"; g.lineWidth = Math.max(1.2, s * 0.11); g.lineCap = "round"; g.lineJoin = "round";
    for (const d of [-1, 1]) for (let i = 0; i < 4; i++) {
      const ph = walk + i * 1.7 + (d > 0 ? Math.PI : 0), lift = walk ? Math.max(0, Math.sin(ph)) * s * 0.25 : 0;
      const spread = lerp(1, 0.45, tuck), kx = d * s * (0.55 + i * 0.12) * spread, ky = -s * (0.55 - i * 0.12) - lift;
      const fx = d * s * (0.95 + i * 0.18) * spread + (walk ? Math.cos(ph) * s * 0.1 : 0), fy = s * (0.2 + i * 0.12) * lerp(1, 0.4, tuck) - lift * 0.3;
      g.beginPath(); g.moveTo(d * s * 0.2, -s * 0.05 + i * s * 0.06); g.lineTo(kx, ky); g.lineTo(fx, fy); g.stroke();
    }
    g.fillStyle = "#1a161c"; g.beginPath(); g.ellipse(0, -s * 0.12, s * 0.48, s * 0.42, 0, 0, TAU); g.fill();
    g.beginPath(); g.arc(0, s * 0.25, s * 0.26, 0, TAU); g.fill();
    g.fillStyle = "#8c1c2b"; g.beginPath(); g.moveTo(0, -s * 0.36); g.lineTo(s * 0.1, -s * 0.18); g.lineTo(0, -s * 0.1); g.lineTo(-s * 0.1, -s * 0.18); g.closePath(); g.fill();
    g.fillStyle = "#fff"; [-1, 1].forEach((d) => { g.beginPath(); g.arc(d * s * 0.1, s * 0.22, s * 0.075, 0, TAU); g.fill(); });
    g.fillStyle = "#c33"; [-1, 1].forEach((d) => { g.beginPath(); g.arc(d * s * 0.1, s * 0.23, s * 0.035, 0, TAU); g.fill(); });
  }
  function cobweb(g, r, a) { // quarter web in a bottom-right corner (drawn around 0,0 = the corner), in silver wire
    for (const [c, w] of [[`rgba(107,115,125,${0.5 * a})`, 1.5], [`rgba(240,243,246,${a})`, 0.6]]) { g.strokeStyle = c; g.lineWidth = w; cobwebLines(g, r); }
  }
  function cobwebLines(g, r) {
    const n = 6;
    for (let i = 0; i <= n; i++) { const t = Math.PI + (i / n) * Math.PI / 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(t) * r, Math.sin(t) * r); g.stroke(); }
    for (let k = 1; k <= 4; k++) {
      const rr = (r * k) / 4.3; g.beginPath();
      for (let i = 0; i <= n; i++) { const t = Math.PI + (i / n) * Math.PI / 2, sag = i % n ? 0.9 : 1; g.lineTo(Math.cos(t) * rr * sag, Math.sin(t) * rr * sag); }
      g.stroke();
    }
  }
  function unicycle(g, s, spin) {
    g.strokeStyle = "#2b2b30"; g.lineWidth = Math.max(1.4, s * 0.12);
    g.beginPath(); g.arc(0, s * 0.55, s * 0.55, 0, TAU); g.stroke();
    g.lineWidth = 1; g.strokeStyle = "#9aa3ad";
    for (let i = 0; i < 6; i++) { const a = spin + (i * Math.PI) / 3; g.beginPath(); g.moveTo(0, s * 0.55); g.lineTo(Math.cos(a) * s * 0.5, s * 0.55 + Math.sin(a) * s * 0.5); g.stroke(); }
    g.strokeStyle = "#e63946"; g.lineWidth = Math.max(1.4, s * 0.12);
    g.beginPath(); g.moveTo(0, s * 0.55); g.lineTo(0, -s * 0.75); g.stroke();
    g.strokeStyle = "#2b2b30"; g.lineWidth = Math.max(1, s * 0.08);
    const px = Math.cos(spin) * s * 0.25, py = Math.sin(spin) * s * 0.25;
    g.beginPath(); g.moveTo(-px, s * 0.55 - py); g.lineTo(px, s * 0.55 + py); g.stroke();
    g.fillStyle = "#2b2b30"; g.beginPath(); g.ellipse(0, -s * 0.82, s * 0.36, s * 0.13, 0, 0, TAU); g.fill();
  }
  function checkeredFlag(g, s, t) { // pole + waving black/white cloth
    g.strokeStyle = "#6b5640"; g.lineWidth = Math.max(1.5, s * 0.12); g.lineCap = "round";
    g.beginPath(); g.moveTo(0, s * 0.9); g.lineTo(0, -s * 1.1); g.stroke();
    const cols = 6, rows = 4, w = s * 1.6, h = s * 1.05, cw = w / cols, chh = h / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const x = i * cw, y0 = -s * 1.05 + j * chh, w1 = Math.sin(t * 10 - i * 0.9) * s * 0.26 * (i / cols), w2 = Math.sin(t * 10 - (i + 1) * 0.9) * s * 0.26 * ((i + 1) / cols);
      g.fillStyle = (i + j) % 2 ? "#1c1c1e" : "#ffffff";
      g.beginPath(); g.moveTo(x, y0 + w1); g.lineTo(x + cw, y0 + w2); g.lineTo(x + cw, y0 + chh + w2); g.lineTo(x, y0 + chh + w1); g.closePath(); g.fill();
    }
    g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 1; g.strokeRect(0, -s * 1.05, w, h);
  }
  function clown(g, s, t, wave) {
    g.fillStyle = "#f2c14e"; // ruffled collar
    for (let i = -3; i <= 3; i++) { g.beginPath(); g.arc(i * s * 0.2, s * 0.95, s * 0.17, 0, TAU); g.fill(); }
    g.fillStyle = "#3a86ff"; g.beginPath(); g.roundRect(-s * 0.7, s * 1.02, s * 1.4, s * 1.2, s * 0.3); g.fill();
    g.fillStyle = "#ffd166"; [[-0.35, 1.35], [0.3, 1.6], [-0.1, 1.85], [0.4, 1.2]].forEach(([x, y]) => { g.beginPath(); g.arc(x * s, y * s, s * 0.09, 0, TAU); g.fill(); });
    if (wave) { // waving glove
      g.save(); g.translate(s * 0.75, s * 0.95); g.rotate(-0.6 + Math.sin(t * 10) * 0.45);
      g.strokeStyle = "#3a86ff"; g.lineWidth = s * 0.22; g.lineCap = "round"; g.beginPath(); g.moveTo(0, s * 0.25); g.lineTo(s * 0.3, -s * 0.35); g.stroke();
      g.fillStyle = "#fff"; g.beginPath(); g.arc(s * 0.36, -s * 0.48, s * 0.17, 0, TAU); g.fill(); g.restore();
    }
    g.fillStyle = "#ff8c2a"; [-1, 1].forEach((d) => [0, 1].forEach((k) => { g.beginPath(); g.arc(d * s * (0.68 + k * 0.12), s * (0.05 + k * 0.25), s * 0.24, 0, TAU); g.fill(); }));
    g.fillStyle = "#fbf3ea"; g.beginPath(); g.arc(0, s * 0.2, s * 0.62, 0, TAU); g.fill();
    g.strokeStyle = "#1c1c1e"; g.lineWidth = Math.max(1, s * 0.07);
    [-1, 1].forEach((d) => { g.fillStyle = "#7fb8de"; g.beginPath(); g.moveTo(d * s * 0.22, -s * 0.12); g.lineTo(d * s * 0.32, s * 0.05); g.lineTo(d * s * 0.22, s * 0.2); g.lineTo(d * s * 0.12, s * 0.05); g.closePath(); g.fill();
      g.fillStyle = "#1c1c1e"; g.beginPath(); g.arc(d * s * 0.22, s * 0.05, s * 0.05, 0, TAU); g.fill(); });
    g.fillStyle = "#e63946"; g.beginPath(); g.arc(0, s * 0.62 * 0.45, s * 0.14, 0, TAU); g.fill();
    g.strokeStyle = "#e63946"; g.lineWidth = Math.max(1.5, s * 0.1); g.beginPath(); g.arc(0, s * 0.32, s * 0.32, 0.35, Math.PI - 0.35); g.stroke();
    g.fillStyle = "#7b5ea7"; g.beginPath(); g.moveTo(-s * 0.32, -s * 0.32); g.lineTo(s * 0.32, -s * 0.32); g.lineTo(s * 0.06, -s * 1.15); g.closePath(); g.fill();
    g.fillStyle = "#ffd166"; g.beginPath(); g.arc(s * 0.06, -s * 1.18, s * 0.12, 0, TAU); g.fill();
  }
  function circusTent(g, w, h, open, t) { // big top, bottom-left at 0,0; open 0..1 opens the door flaps
    const cx = w / 2, peak = -h * 0.84, eave = -h * 0.5, R = "#c8202e", W = "#fbf3ea", Y = "#f2c14e";
    // flag on top
    g.strokeStyle = "#8a7560"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx, peak); g.lineTo(cx, -h); g.stroke();
    const wv = Math.sin(t * 6) * h * 0.02;
    g.fillStyle = Y; g.beginPath(); g.moveTo(cx, -h); g.quadraticCurveTo(cx + w * 0.09, -h + wv, cx + w * 0.18, -h + h * 0.03 + wv); g.quadraticCurveTo(cx + w * 0.09, -h + h * 0.06 - wv, cx, -h + h * 0.08); g.closePath(); g.fill();
    // walls with curved vertical stripes
    const wall = () => { g.beginPath(); g.moveTo(w * 0.09, eave); g.lineTo(w * 0.91, eave); g.quadraticCurveTo(w * 0.96, -h * 0.2, w * 0.98, 0); g.lineTo(w * 0.02, 0); g.quadraticCurveTo(w * 0.04, -h * 0.2, w * 0.09, eave); g.closePath(); };
    wall(); g.fillStyle = W; g.fill(); g.save(); wall(); g.clip();
    const N = 8;
    for (let i = 0; i < N; i += 2) {
      const tx0 = lerp(w * 0.09, w * 0.91, i / N), tx1 = lerp(w * 0.09, w * 0.91, (i + 1) / N), bx0 = lerp(w * 0.02, w * 0.98, i / N), bx1 = lerp(w * 0.02, w * 0.98, (i + 1) / N);
      g.fillStyle = R; g.beginPath(); g.moveTo(tx0, eave); g.lineTo(tx1, eave); g.quadraticCurveTo((tx1 + bx1) / 2 + (bx1 - tx1) * 0.25, -h * 0.25, bx1, 0); g.lineTo(bx0, 0); g.quadraticCurveTo((tx0 + bx0) / 2 + (bx0 - tx0) * 0.25, -h * 0.25, tx0, eave); g.fill();
    }
    g.restore();
    // door: a dark triangle that opens, flaps tied back with yellow cords
    const top = -h * 0.36, dw = w * 0.16, o = open;
    g.fillStyle = "#3a1a1e"; g.beginPath(); g.moveTo(cx, top); g.lineTo(cx - dw * o, 0); g.lineTo(cx + dw * o, 0); g.closePath(); g.fill();
    [-1, 1].forEach((d) => {
      g.fillStyle = "#a81a26"; g.beginPath(); g.moveTo(cx, top); g.lineTo(cx + d * dw * o, 0); g.lineTo(cx + d * (dw * o + dw * (1 - o) + dw * 0.2), 0); g.closePath(); g.fill();
      if (o > 0.6) { g.fillStyle = Y; g.beginPath(); g.arc(cx + d * dw * 0.95, -h * 0.12, w * 0.018, 0, TAU); g.fill(); }
    });
    g.strokeStyle = "rgba(0,0,0,.25)"; g.lineWidth = 1; g.beginPath(); g.moveTo(cx, top); g.lineTo(cx, o < 0.05 ? 0 : top); g.stroke();
    // roof: red and white wedges from the peak
    const roof = () => { g.beginPath(); g.moveTo(cx, peak); g.quadraticCurveTo(cx - w * 0.14, eave - h * 0.1, w * 0.03, eave); g.lineTo(w * 0.97, eave); g.quadraticCurveTo(cx + w * 0.14, eave - h * 0.1, cx, peak); g.closePath(); };
    roof(); g.fillStyle = W; g.fill(); g.save(); roof(); g.clip();
    for (let i = 0; i < N; i += 2) { g.fillStyle = R; g.beginPath(); g.moveTo(cx, peak); g.lineTo(lerp(w * 0.03, w * 0.97, i / N), eave + 2); g.lineTo(lerp(w * 0.03, w * 0.97, (i + 1) / N), eave + 2); g.closePath(); g.fill(); }
    g.restore();
    // scalloped valance along the eave
    const n = 7, sw = (w * 0.94) / n;
    for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? R : Y; g.beginPath(); g.arc(w * 0.03 + sw * (i + 0.5), eave, sw / 2, 0, Math.PI); g.fill(); }
    g.strokeStyle = "rgba(120,20,30,.35)"; g.lineWidth = 1; g.beginPath(); g.moveTo(w * 0.03, eave); g.lineTo(w * 0.97, eave); g.stroke();
  }
  function easelArt(g, s, p, pal) { // easel with a canvas whose picture paints itself (p: 0..1), returns brush tip position
    g.strokeStyle = "#9a6b3f"; g.lineWidth = Math.max(2, s * 0.09); g.lineCap = "round";
    g.beginPath(); g.moveTo(-s * 0.7, s * 1.1); g.lineTo(-s * 0.1, -s * 1.15); g.moveTo(s * 0.7, s * 1.1); g.lineTo(s * 0.1, -s * 1.15); g.moveTo(0, s * 1.05); g.lineTo(0, -s * 1.05); g.stroke();
    g.fillStyle = "#8a5d34"; g.fillRect(-s * 0.85, s * 0.28, s * 1.7, s * 0.1);
    const cw = s * 1.5, chh = s * 1.15, cx = -cw / 2, cy = s * 0.28 - chh;
    g.fillStyle = "#fffdf8"; g.fillRect(cx, cy, cw, chh); g.strokeStyle = "#c9a26b"; g.lineWidth = 2; g.strokeRect(cx, cy, cw, chh);
    const strokes = [
      (g) => { g.fillStyle = pal.sky; g.fillRect(cx, cy, cw, chh * 0.62); },
      (g) => { g.fillStyle = pal.sun; g.beginPath(); g.arc(cx + cw * 0.74, cy + chh * 0.26, chh * 0.14, 0, TAU); g.fill(); },
      (g) => { g.fillStyle = pal.hill; g.beginPath(); g.moveTo(cx, cy + chh * 0.66); g.quadraticCurveTo(cx + cw * 0.4, cy + chh * 0.38, cx + cw, cy + chh * 0.62); g.lineTo(cx + cw, cy + chh); g.lineTo(cx, cy + chh); g.closePath(); g.fill(); },
      (g) => { g.strokeStyle = "#3f7a33"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx + cw * 0.3, cy + chh * 0.92); g.lineTo(cx + cw * 0.3, cy + chh * 0.64); g.stroke();
        g.fillStyle = pal.flower; for (let i = 0; i < 5; i++) { const a = (i * TAU) / 5; g.beginPath(); g.arc(cx + cw * 0.3 + Math.cos(a) * chh * 0.06, cy + chh * 0.6 + Math.sin(a) * chh * 0.06, chh * 0.05, 0, TAU); g.fill(); }
        g.fillStyle = "#ffd166"; g.beginPath(); g.arc(cx + cw * 0.3, cy + chh * 0.6, chh * 0.04, 0, TAU); g.fill(); },
    ];
    const ys = [0.3, 0.26, 0.75, 0.65], n = strokes.length, done = p * n;
    let tip = null;
    strokes.forEach((f, i) => {
      const fr = clamp01(done - i); if (fr <= 0) return;
      g.save(); g.beginPath(); g.rect(cx, cy, cw * fr, chh); g.clip(); f(g); g.restore();
      if (fr < 1) tip = [cx + cw * fr, cy + chh * ys[i]];
    });
    return tip;
  }
  function brush(g, s, color) { // paint brush, tip at 0,0, handle going up-right
    g.save(); g.rotate(-0.7);
    g.fillStyle = color; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-s * 0.18, -s * 0.3, -s * 0.12, -s * 0.5); g.lineTo(s * 0.12, -s * 0.5); g.quadraticCurveTo(s * 0.18, -s * 0.3, 0, 0); g.fill();
    g.fillStyle = "#b9bec4"; g.fillRect(-s * 0.13, -s * 0.78, s * 0.26, s * 0.3);
    g.fillStyle = "#9a6b3f"; g.beginPath(); g.roundRect(-s * 0.09, -s * 1.9, s * 0.18, s * 1.14, s * 0.08); g.fill();
    g.restore();
  }
  function harp(g, w, h, plucks, t) { // Paraguayan-style harp, bottom-left at 0,0
    const neckY = (x) => -h + Math.sin((x / w) * Math.PI * 1.5) * h * 0.06 + (x / w) * h * 0.1;
    const boxY = (x) => -(x / w) * h * 0.86;
    for (let i = 1; i <= 9; i++) { // strings
      const x = (i / 10) * w, y0 = neckY(x) + 3, y1 = boxY(x) - 2, a = plucks[i] || 0;
      g.strokeStyle = i % 3 === 0 ? "#c0392b" : "#e8e1d6"; g.lineWidth = 1;
      g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + Math.sin(t * 70 + i) * a * 4, (y0 + y1) / 2, x, y1); g.stroke();
    }
    g.strokeStyle = "#8a5a2b"; g.lineCap = "round";
    g.lineWidth = Math.max(4, w * 0.12); g.beginPath(); g.moveTo(w * 0.04, -h * 0.02); g.lineTo(w * 1.02, boxY(w * 1.02)); g.stroke(); // soundbox
    g.lineWidth = Math.max(2, w * 0.06); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -h); g.stroke(); // pillar
    g.lineWidth = Math.max(3, w * 0.08); g.beginPath(); g.moveTo(0, -h);
    for (let i = 1; i <= 10; i++) { const x = (i / 10) * w; g.lineTo(x, neckY(x)); } g.lineTo(w * 1.02, boxY(w * 1.02)); g.stroke(); // neck
    g.fillStyle = "#e3b45a"; g.beginPath(); g.arc(0, -h - 2, w * 0.07, 0, TAU); g.fill();
    g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(w * 0.12, -h * 0.07); g.lineTo(w * 0.95, boxY(w * 0.95) + 2); g.stroke();
  }
  function paraguayFlag(g, w, h, t) { // red, white and blue stripes, simplified round emblem in the middle; waves a little
    const slices = 16, cols = ["#d52b1e", "#ffffff", "#0038a8"];
    for (let i = 0; i < slices; i++) {
      const x = (i / slices) * w, dy = Math.sin(t * 2.5 - i * 0.45) * h * 0.05 * (i / slices);
      cols.forEach((c, j) => { g.fillStyle = c; g.fillRect(x, dy + (j * h) / 3, w / slices + 0.6, h / 3 + 0.6); });
    }
    const my = Math.sin(t * 2.5 - slices * 0.5 * 0.45) * h * 0.05 * 0.5;
    g.strokeStyle = "#2f7d32"; g.lineWidth = Math.max(1, h * 0.03); g.beginPath(); g.arc(w / 2, h / 2 + my, h * 0.14, 0, TAU); g.stroke();
    g.fillStyle = "#f2c14e"; g.save(); g.translate(w / 2, h / 2 + my); star5(g, h * 0.07); g.restore();
    g.strokeStyle = "rgba(0,0,0,.12)"; g.lineWidth = 1; g.strokeRect(0, 0, w, h);
  }

  // --- Gótico: a spider jumps off the circle on a silk thread, lands, walks to the corner web and patrols ---
  function sceneGotico() {
    return {
      settle: 4.3, // resting in its corner
      init(st) { st.phase = "wait"; st.x = 0; st.y = 0; st.dir = -1; st.timer = 0; st.web = 0; },
      draw(g, st, E) {
        const k = E.k, s = 13 * k, ground = E.H - 10 * k, corner = E.W - 34 * k, c = E.circle();
        if (st.web > 0 || st.phase === "walk" || st.phase === "patrol" || st.phase === "idle") { st.web = Math.min(1, st.web + E.dt); g.save(); g.translate(E.W, E.H); cobweb(g, 125 * k, st.web); g.restore(); }
        if (st.phase === "wait" && E.t > 0.5) {
          st.phase = "jump"; st.timer = 0;
          st.from = c ? [c.x, c.y + c.r] : [E.W * 0.6, -20];
          st.to = [E.W - 150 * k, ground - s * 0.6];
        }
        let walk = 0, tuck = 0, rot = 0;
        if (st.phase === "jump") {
          st.timer += E.dt; const p = clamp01(st.timer / 1.1);
          const peak = Math.min(st.from[1], st.to[1]) - 90 * k;
          st.x = lerp(st.from[0], st.to[0], p); st.y = (1 - p) * (1 - p) * st.from[1] + 2 * (1 - p) * p * peak + p * p * st.to[1];
          tuck = Math.sin(p * Math.PI); rot = p * TAU;
          g.strokeStyle = "rgba(120,115,125,.6)"; g.lineWidth = 1; g.beginPath(); g.moveTo(st.from[0], st.from[1]); g.lineTo(st.x, st.y); g.stroke();
          if (p >= 1) { st.phase = "walk"; st.thread = 1; st.dir = 1; }
        } else if (st.phase !== "wait") {
          if (st.thread > 0) { st.thread -= E.dt * 1.2; g.strokeStyle = `rgba(120,115,125,${0.6 * Math.max(0, st.thread)})`; g.lineWidth = 1; g.beginPath(); g.moveTo(st.from[0], st.from[1]); g.lineTo(st.x, st.y); g.stroke(); }
          const speed = 55 * k;
          if (st.phase === "walk") { st.x += speed * E.dt; walk = E.t * 16; if (st.x >= corner) { st.x = corner; st.phase = "idle"; st.timer = 1.5; st.next = "patrol"; } }
          else if (st.phase === "patrol") { st.x += st.dir * speed * 0.8 * E.dt; walk = E.t * 14;
            if (st.dir < 0 && st.x < corner - 170 * k) { st.phase = "idle"; st.timer = 1.6; st.next = "back"; }
            if (st.dir > 0 && st.x >= corner) { st.x = corner; st.phase = "idle"; st.timer = 3; st.next = "patrol"; } }
          else if (st.phase === "idle") { st.timer -= E.dt; if (st.timer <= 0) { st.phase = "patrol"; st.dir = st.next === "back" ? 1 : -1; } }
          st.y = ground - s * 0.6;
        }
        if (st.phase === "wait") return;
        g.save(); g.translate(st.x, st.y); g.rotate(rot);
        if (st.phase !== "jump") { g.fillStyle = "rgba(0,0,0,.12)"; g.beginPath(); g.ellipse(0, s * 0.62, s * 1.1, s * 0.12, 0, 0, TAU); g.fill(); }
        charm(g, "spider", -s * 1.6, -s * 1.0, s * 3.2, s * 1.9, (g) => spider(g, s, walk, tuck), "silver", 1.5 * k, [-s * 0.2, -s * 0.35]); g.restore();
      },
    };
  }

  // --- Deportes: a ball bouncing in the corner; every 2 bounces it changes sport, and in the air before
  //     the last bounce of the round it turns into a waving checkered flag for a moment ---
  function f1car(g, s, t) { // side view facing +x, wheels touching y = 0
    const wr = s * 0.36, spin = t * 40;
    g.save(); g.translate(0, -wr);
    g.fillStyle = "#1c1c1e"; // rear wing
    g.fillRect(-s * 1.62, -s * 0.78, s * 0.42, s * 0.12); g.fillRect(-s * 1.48, -s * 0.7, s * 0.08, s * 0.55);
    g.fillStyle = "#d7262e"; // body
    g.beginPath(); g.moveTo(-s * 1.55, s * 0.12); g.lineTo(-s * 1.5, -s * 0.28); g.lineTo(-s * 0.55, -s * 0.36);
    g.quadraticCurveTo(-s * 0.2, -s * 0.62, s * 0.25, -s * 0.36); g.lineTo(s * 1.75, -s * 0.06); g.lineTo(s * 1.8, s * 0.1); g.closePath(); g.fill();
    g.fillStyle = "#ffffff"; g.fillRect(-s * 0.9, -s * 0.18, s * 0.9, s * 0.07); // stripe
    g.fillStyle = "#1c1c1e"; g.fillRect(s * 1.45, s * 0.04, s * 0.5, s * 0.1); // front wing
    g.fillStyle = "#f2c14e"; g.beginPath(); g.arc(-s * 0.18, -s * 0.5, s * 0.16, Math.PI, 0); g.fill(); // helmet
    g.strokeStyle = "#1c1c1e"; g.lineWidth = Math.max(1, s * 0.05); g.beginPath(); g.moveTo(-s * 0.48, -s * 0.42); g.quadraticCurveTo(-s * 0.15, -s * 0.78, s * 0.2, -s * 0.38); g.stroke(); // halo
    [-s * 1.05, s * 1.1].forEach((wx) => { // wheels
      g.fillStyle = "#1c1c1e"; g.beginPath(); g.arc(wx, s * 0.0 + wr - wr, wr, 0, TAU); g.fill();
      g.fillStyle = "#9aa3ad"; g.beginPath(); g.arc(wx, 0, wr * 0.45, 0, TAU); g.fill();
      g.strokeStyle = "#1c1c1e"; g.lineWidth = 1; for (let i = 0; i < 3; i++) { const a = spin + (i * TAU) / 3; g.beginPath(); g.moveTo(wx, 0); g.lineTo(wx + Math.cos(a) * wr * 0.45, Math.sin(a) * wr * 0.45); g.stroke(); }
    });
    g.restore();
  }
  function sceneDeportes() {
    const sports = [soccer, basketball, tennis], period = 0.85, ballTime = sports.length * 2 * period, motor = 2.8, cycle = ballTime + motor;
    return {
      settle: ballTime + 1.6, // ends on the checkered flag, after the car has gone by
      draw(g, st, E) {
        const k = E.k, x = E.W - 56 * k, ground = E.H - 10 * k, hMax = 78 * k;
        const ct = E.t % cycle;
        if (ct < ballTime) { // ball sports: two bounces each
          const n = Math.floor(ct / period), p = (ct % period) / period, b = sports[Math.floor(n / 2)], bs = (b === tennis ? 10 : 14) * k;
          const hgt = 4 * p * (1 - p) * hMax, squash = p < 0.08 ? 1 - (0.08 - p) * 3 : p > 0.92 ? 1 - (p - 0.92) * 3 : 1;
          g.fillStyle = "rgba(0,0,0,.14)"; g.beginPath(); g.ellipse(x, ground + 2, bs * (1.1 - (hgt / hMax) * 0.5), bs * 0.16, 0, 0, TAU); g.fill();
          g.save(); g.translate(x, ground - bs - hgt); g.scale(1 / squash, squash); g.translate(0, (1 - squash) * bs); g.rotate(E.t * 5); charm(g, "ball", -bs * 1.3, -bs * 1.3, bs * 2.6, bs * 2.6, (g) => b(g, bs), "gold", 1.6 * k); g.restore();
          return;
        }
        // motorsport: a waving checkered flag, and an F1 car races across the bottom under it
        const mt = ct - ballTime, show = Math.min(easeBack(mt / 0.35), clamp01((motor - mt) / 0.3));
        g.save(); g.translate(x - 4 * k, ground - 58 * k); g.scale(show, show); g.rotate(Math.sin(E.t * 6) * 0.14 - 0.05);
        const fs = 24 * k; charm(g, "flag", -fs * 0.3, -fs * 1.45, fs * 2.1, fs * 2.5, (g) => checkeredFlag(g, fs, E.t), "silver", 1.6 * k, [fs * 0.5, -fs * 0.8]); g.restore();
        const cs = 17 * k, cx = E.W + 60 * k - Math.max(0, mt - 0.45) * 900 * k;
        if (cx > -80 * k && cx < E.W + 70 * k) {
          g.strokeStyle = "rgba(120,120,130,.45)"; g.lineWidth = 1.5; g.lineCap = "round"; // speed lines
          for (let i = 0; i < 3; i++) { const y = ground - cs * (0.3 + i * 0.22); g.beginPath(); g.moveTo(cx + cs * 2.1, y); g.lineTo(cx + cs * (3 + i * 0.6), y); g.stroke(); }
          g.fillStyle = "rgba(0,0,0,.14)"; g.beginPath(); g.ellipse(cx, ground + 1, cs * 1.8, cs * 0.12, 0, 0, TAU); g.fill();
          g.save(); g.translate(cx, ground); g.scale(-1, 1); charm(g, "car", -cs * 1.75, -cs * 1.25, cs * 3.8, cs * 1.35, (g) => f1car(g, cs, E.t), "silver", 1.6 * k); g.restore();
        }
      },
    };
  }

  // --- Circo: a little stage with a red curtain in the corner; a clown pops out, waves and goes back in ---
  function clownRider(g, s, ws, t, spin) { // unicycle wheel touching y = 0; clown on the seat holding balloons
    g.save(); g.translate(0, -ws * 1.1); unicycle(g, ws, spin); g.restore();
    const seat = -ws * 1.1 - ws * 0.82, cy = seat - s * 2.22; // clown origin so the body sits on the seat
    const px = Math.cos(spin) * ws * 0.25, py = Math.sin(spin) * ws * 0.25, wc = -ws * 0.55;
    g.strokeStyle = "#3a86ff"; g.lineWidth = s * 0.26; g.lineCap = "round"; // legs to the pedals
    [[-1, px, py], [1, -px, -py]].forEach(([d, x, y]) => { g.beginPath(); g.moveTo(d * s * 0.28, seat - s * 0.1); g.lineTo(x, wc + y); g.stroke();
      g.fillStyle = "#e63946"; g.beginPath(); g.ellipse(x + s * 0.12, wc + y + s * 0.05, s * 0.24, s * 0.12, 0, 0, TAU); g.fill(); });
    g.save(); g.translate(0, cy); clown(g, s, t, false);
    // arm up holding the balloon strings
    const hx = -s * 0.95, hy = s * 0.1;
    g.strokeStyle = "#3a86ff"; g.lineWidth = s * 0.22; g.beginPath(); g.moveTo(-s * 0.6, s * 1.15); g.lineTo(hx, hy + s * 0.2); g.stroke();
    [["#e63946", -0.9, -2.6], ["#ffd166", -1.9, -2.1], ["#2a9d8f", -0.1, -2.2]].forEach(([c, bx, by], i) => {
      const bob = Math.sin(t * 2 + i * 1.7) * s * 0.12, X = hx + bx * s, Y = hy + by * s + bob;
      g.strokeStyle = "rgba(60,60,60,.6)"; g.lineWidth = 0.8; g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo((hx + X) / 2 + s * 0.15, (hy + Y) / 2, X, Y + s * 0.62); g.stroke();
      g.fillStyle = c; g.beginPath(); g.ellipse(X, Y, s * 0.48, s * 0.6, 0, 0, TAU); g.fill();
      g.beginPath(); g.moveTo(X - s * 0.1, Y + s * 0.68); g.lineTo(X + s * 0.1, Y + s * 0.68); g.lineTo(X, Y + s * 0.56); g.fill();
      g.fillStyle = "rgba(255,255,255,.45)"; g.beginPath(); g.ellipse(X - s * 0.17, Y - s * 0.22, s * 0.1, s * 0.18, -0.4, 0, TAU); g.fill();
    });
    g.fillStyle = "#fff"; g.beginPath(); g.arc(hx, hy, s * 0.17, 0, TAU); g.fill();
    g.restore();
  }
  function sceneCirco() {
    return {
      settle: 2.6, // the clown has ridden out and stays beside the tent
      draw(g, st, E) {
        const k = E.k, w = 120 * k, h = 124 * k, x0 = E.W - w - 10 * k, y0 = E.H - 4 * k;
        const c = E.t % 7.5; // curtain opens, the clown rides out, wobbles, rides back in, curtain closes
        const open = c < 0.5 ? ease(c / 0.5) : c < 5.6 ? 1 : c < 6.1 ? 1 - ease((c - 5.6) / 0.5) : 0;
        const appear = ease(E.t / 0.5), mid = x0 + w / 2, out = x0 - 64 * k;
        const ride = c < 0.5 ? 0 : c < 1.9 ? ease((c - 0.5) / 1.4) : c < 4 ? 1 : c < 5.4 ? 1 - ease((c - 4) / 1.4) : 0;
        g.save(); g.translate(x0, y0 + (1 - appear) * 140 * k);
        g.fillStyle = "rgba(0,0,0,.12)"; g.beginPath(); g.ellipse(w / 2, 0, w * 0.55, h * 0.04, 0, 0, TAU); g.fill();
        charm(g, "tent", -4 * k, -h - 4 * k, w + 8 * k, h + 8 * k, (g) => circusTent(g, w, h, open, E.t), "gold", 1.8 * k, [w * 0.3, -h * 0.6]); g.restore();
        if (c > 0.35 && c < 5.75) {
          const rx = lerp(mid, out, ride), moving = (c > 0.5 && c < 1.9) || (c > 4 && c < 5.4);
          const ws = 15 * k, spin = (st.spin = (st.spin || 0) + (moving ? (c < 3 ? -1 : 1) * E.dt * 9 : Math.sin(E.t * 3) * E.dt * 2));
          const rock = moving ? 0 : Math.sin(E.t * 3) * 0.07;
          g.save(); g.translate(rx, y0); g.rotate(rock); charm(g, "clown", -44 * k, -98 * k, 62 * k, 101 * k, (g) => clownRider(g, 11 * k, ws, E.t, spin), "silver", 1.6 * k, [-6 * k, -50 * k]); g.restore();
        }
      },
    };
  }

  // --- Arte: a brush paints a coloured ring around the circle and paint drips off it; in the corner an
  //     easel with a small canvas that paints itself, again and again with different colours ---
  function sceneArte() {
    const palettes = [{ sky: "#8fd3f4", sun: "#ffd166", hill: "#7bc67e", flower: "#ef476f" },
      { sky: "#f7c6d4", sun: "#f78c6b", hill: "#9b5de5", flower: "#ffd166" },
      { sky: "#ffe0a8", sun: "#ef476f", hill: "#118ab2", flower: "#06d6a0" }];
    const RING = ["#ef476f", "#ffd166", "#06d6a0", "#118ab2", "#9b5de5", "#f78c6b"];
    return {
      settle: 6.0, // the little canvas is finished
      init(st) { st.drips = []; st.dripped = false; },
      draw(g, st, E) {
        const k = E.k, c = E.circle();
        // the brush paints over the whole circle, a few drips fall, then the paint fades away
        const pr = clamp01((E.t - 0.25) / 1.1), fadeP = 1 - clamp01((E.t - 2.0) / 0.8);
        if (c && pr > 0 && fadeP > 0 && c.y + c.r > 0 && variant !== "ninguna") {
          const r = c.r + 2, N = 5, bw = (2 * r) / N;
          const pts = []; for (let i = 0; i < N; i++) { const y = c.y - r + (i + 0.5) * bw; pts.push(i % 2 ? [c.x + r * 1.05, y] : [c.x - r * 1.05, y], i % 2 ? [c.x - r * 1.05, y] : [c.x + r * 1.05, y]); }
          const total = pts.length - 1, head = pr * total;
          g.save(); g.globalAlpha = fadeP; g.beginPath(); g.arc(c.x, c.y, r, 0, TAU); g.clip();
          g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = bw * 1.35;
          for (let i = 0; i < total && i < head; i++) {
            const f = Math.min(1, head - i), [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
            g.strokeStyle = RING[Math.floor(i / 2) % RING.length];
            g.beginPath(); g.moveTo(x0, y0); g.lineTo(lerp(x0, x1, f), lerp(y0, y1, f)); g.stroke();
          }
          g.restore();
          if (pr < 1) { const i = Math.floor(head), f = head - i, [x0, y0] = pts[i], [x1, y1] = pts[Math.min(total, i + 1)];
            g.save(); g.translate(lerp(x0, x1, f), lerp(y0, y1, f)); brush(g, 18 * k, RING[Math.floor(i / 2) % RING.length]); g.restore(); }
          if (pr >= 1 && !st.dripped) { st.dripped = true;
            for (let i = 0; i < 4; i++) { const dx = (i - 1.5) * r * 0.38 + rnd(-4, 4), dy = Math.sqrt(Math.max(0, r * r - dx * dx));
              st.drips.push({ x: c.x + dx, y: c.y + dy - 2, vy: 0, age: -i * 0.15 - 0.2, col: RING[(i * 2 + 1) % RING.length] }); } }
        }
        for (let i = st.drips.length - 1; i >= 0; i--) {
          const d = st.drips[i]; d.age += E.dt; if (d.age < 0) continue; if (d.age > 1.4) { st.drips.splice(i, 1); continue; }
          const hang = d.age < 0.35; // first it swells and hangs, then falls
          if (!hang) { d.vy += 500 * E.dt; d.y += d.vy * E.dt; }
          g.save(); g.globalAlpha = Math.min(1, (1.4 - d.age) / 0.4); g.translate(d.x, d.y); g.fillStyle = d.col;
          const sz = (hang ? 1.5 + d.age * 7 : 4) * k;
          g.beginPath(); g.moveTo(0, -sz * 1.4); g.bezierCurveTo(sz, -sz * 0.2, sz * 0.8, sz, 0, sz); g.bezierCurveTo(-sz * 0.8, sz, -sz, -sz * 0.2, 0, -sz * 1.4); g.fill(); g.restore();
        }
        // easel in the corner
        const cyc = 8, ct = E.t % cyc, pal = palettes[Math.floor(E.t / cyc) % palettes.length];
        const paint = clamp01((ct - 0.4) / 5.2), fade = ct > 7.3 ? 1 - (ct - 7.3) / 0.7 : 1;
        const s = 50 * k, ex = E.W - 66 * k, ey = E.H - s * 1.1 - 6 * k, appear = ease(E.t / 0.5);
        g.save(); g.translate(ex, ey + (1 - appear) * 120 * k);
        g.fillStyle = "rgba(0,0,0,.1)"; g.beginPath(); g.ellipse(0, s * 1.12, s * 0.9, s * 0.1, 0, 0, TAU); g.fill();
        g.globalAlpha = 1;
        charm(g, "easel", -s * 1.0, -s * 1.5, s * 2.3, s * 2.7, (g) => {
          const tip = easelArt(g, s, paint * fade, pal);
          if (tip && ct < 5.7) { g.save(); g.translate(tip[0], tip[1] + Math.sin(E.t * 18) * 2); brush(g, 19 * k, pal.flower); g.restore(); }
        }, "gold", 1.8 * k, [-s * 0.3, -s * 0.5]);
        g.restore();
      },
    };
  }

  // --- Música: a Paraguayan harp in front of a Paraguayan flag; strings get plucked, sound waves go out,
  //     notes float up and the category circle vibrates with them ---
  function sceneMusica() {
    return {
      settle: 4.5,
      init(st) { st.plucks = {}; st.next = 0.4; st.notes = []; st.rings = []; st.shake = 0; },
      stop(st) { if (st.el) st.el.style.transform = ""; },
      draw(g, st, E) {
        const k = E.k, hw = 52 * k, hh = 84 * k, hx = E.W - hw - 22 * k, hy = E.H - 8 * k;
        const appear = ease(E.t / 0.5), off = (1 - appear) * 140 * k;
        if (E.t > st.next) { // pluck a few strings
          st.next = E.t + rnd(0.45, 0.9);
          const i = 1 + Math.floor(Math.random() * 9); st.plucks[i] = 1; if (Math.random() < 0.5) st.plucks[Math.min(9, i + 2)] = 0.8;
          st.rings.push({ age: 0 }); st.shake = 1;
          if (Math.random() < 0.7) st.notes.push({ x: hx + rnd(0.2, 0.8) * hw, y: hy - hh * 0.6, age: 0, d: Math.random() < 0.3, c: pick(["#d52b1e", "#0038a8", "#6d4ad1", "#e06aa0"]) });
        }
        for (const i in st.plucks) { st.plucks[i] *= Math.exp(-4 * E.rdt); if (st.plucks[i] < 0.02) delete st.plucks[i]; }
        g.save(); g.translate(0, off);
        // flag on a pole just left of the harp, partly behind it
        const fx = hx - 30 * k, fy = hy - hh * 0.62;
        g.save(); g.globalAlpha = 0.9;
        charm(g, "flag", fx - 3 * k, fy - 6 * k, 36 * k, hy - fy + 8 * k, (g) => {
          g.save(); g.translate(fx, fy); paraguayFlag(g, 30 * k, 19 * k, E.t); g.restore();
          g.strokeStyle = "#8a7560"; g.lineWidth = 1.5; g.lineCap = "round"; g.beginPath(); g.moveTo(fx, fy - 3 * k); g.lineTo(fx, hy); g.stroke();
        }, "silver", 1.4 * k, [fx + 8 * k, fy + 5 * k]);
        g.restore();
        g.save(); g.translate(hx, hy);
        charm(g, "harp", -hw * 0.15, -hh - hw * 0.15, hw * 1.3, hh + hw * 0.3, (g) => harp(g, hw, hh, st.plucks, E.t), "gold", 1.8 * k, [hw * 0.25, -hh * 0.75]);
        g.restore();
        g.restore();
        // sound waves from the harp
        for (let i = st.rings.length - 1; i >= 0; i--) {
          const r = st.rings[i]; r.age += E.rdt; if (r.age > 1.2) { st.rings.splice(i, 1); continue; }
          g.strokeStyle = `rgba(109,74,209,${0.4 * (1 - r.age / 1.2)})`; g.lineWidth = 2;
          g.beginPath(); g.arc(hx + hw * 0.4, hy - hh * 0.5 + off, 20 * k + r.age * 90 * k, Math.PI * 0.95, Math.PI * 1.55); g.stroke();
        }
        for (let i = st.notes.length - 1; i >= 0; i--) {
          const n = st.notes[i]; n.age += E.rdt; if (n.age > 2) { st.notes.splice(i, 1); continue; }
          g.save(); g.globalAlpha = Math.min(1, (2 - n.age) / 0.6); g.translate(n.x - n.age * 26 * k + Math.sin(n.age * 5) * 6, n.y - n.age * 55 * k + off);
          g.fillStyle = g.strokeStyle = n.c; note(g, 8 * k, n.d); g.restore();
        }
        // the category circle vibrates, with rings around it
        st.shake *= Math.exp(-5 * E.rdt);
        const el = E.circleEl && E.circleEl();
        if (st.el && st.el !== el) st.el.style.transform = "";
        st.el = el;
        if (el) el.style.transform = `translate(${Math.sin(E.t * 70) * 2.2 * st.shake}px, ${Math.cos(E.t * 60) * 1.4 * st.shake}px) rotate(${Math.sin(E.t * 50) * 2 * st.shake}deg)`;
        const c = E.circle();
        if (c) st.rings.forEach((r) => { g.strokeStyle = `rgba(109,74,209,${0.45 * (1 - r.age / 1.2)})`; g.lineWidth = 1.5; g.beginPath(); g.arc(c.x, c.y, c.r + 4 + r.age * 26, 0, TAU); g.stroke(); });
      },
    };
  }


  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // ---------- group 3 shapes ----------
  function hangingCharm(g, s, t) { // Italian charm link with a red enamel heart, hanging from a jump ring at 0,0
    g.strokeStyle = "#a3a8ae"; g.lineWidth = Math.max(1.2, s * 0.1);
    g.beginPath(); g.arc(0, s * 0.2, s * 0.2, 0, TAU); g.stroke();
    g.translate(0, s * 0.38 + s * 0.55);
    miniLink(g, s, "#cfd2d6");
    g.strokeStyle = "rgba(0,0,0,.18)"; g.lineWidth = 0.8; g.strokeRect(-s * 0.625, -s * 0.55, s * 1.25, s * 1.1);
    g.fillStyle = "#e3b45a"; g.save(); g.translate(0, s * 0.04); heart(g, s * 0.5); g.restore();
    g.fillStyle = "#d64560"; g.save(); g.translate(0, s * 0.02); heart(g, s * 0.36); g.restore();
    glint(g, s * 1.25, s * 1.1, t);
  }
  function chainLinkAt(g, x, y, a, i, s) { // one cable-chain link along direction a; every other one seen edge-on
    g.save(); g.translate(x, y); g.rotate(a);
    if (i % 2) { g.strokeStyle = "#7f858c"; g.lineWidth = Math.max(1.5, s * 0.45); g.beginPath(); g.moveTo(-s * 0.9, 0); g.lineTo(s * 0.9, 0); g.stroke(); }
    else { g.strokeStyle = "#a3a8ae"; g.lineWidth = Math.max(1.2, s * 0.36); g.beginPath(); g.ellipse(0, 0, s, s * 0.55, 0, 0, TAU); g.stroke(); }
    g.restore();
  }
  function witch(g, s, t) { // flying on a broom, facing +x
    // bristles and broomstick
    g.strokeStyle = "#c9a14f"; g.lineWidth = Math.max(1, s * 0.06); g.lineCap = "round";
    for (let i = 0; i < 9; i++) { const f = i / 8 - 0.5; g.beginPath(); g.moveTo(-s * 1.35, s * 0.36); g.lineTo(-s * 2.05, s * (0.38 + f * 0.6) + Math.sin(t * 9 + i) * s * 0.04); g.stroke(); }
    g.fillStyle = "#7a4a8c"; g.fillRect(-s * 1.45, s * 0.26, s * 0.16, s * 0.22);
    g.strokeStyle = "#7a5230"; g.lineWidth = Math.max(2, s * 0.13);
    g.beginPath(); g.moveTo(-s * 1.4, s * 0.37); g.lineTo(s * 1.35, s * 0.12); g.stroke();
    // hair flowing back
    g.strokeStyle = "#3b2440"; g.lineWidth = Math.max(1.5, s * 0.1);
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-s * 0.1, -s * 0.85 + i * s * 0.08);
      g.quadraticCurveTo(-s * 0.5, -s * 0.7 + i * s * 0.1 + Math.sin(t * 7 + i) * s * 0.08, -s * 0.85, -s * 0.55 + i * s * 0.12 + Math.sin(t * 7 + i + 1) * s * 0.1); g.stroke(); }
    // black dress, skirt fluttering back
    const fl = Math.sin(t * 8) * s * 0.08;
    g.fillStyle = "#1c1820"; g.beginPath(); g.moveTo(-s * 0.22, -s * 0.6); g.lineTo(s * 0.2, -s * 0.6);
    g.lineTo(s * 0.4, s * 0.25); g.quadraticCurveTo(-s * 0.2, s * 0.55, -s * 0.95, s * 0.5 + fl); g.lineTo(-s * 0.7, s * 0.3 - fl); g.closePath(); g.fill();
    g.strokeStyle = "#1c1820"; g.lineWidth = Math.max(1.5, s * 0.12); // leg + boot
    g.beginPath(); g.moveTo(s * 0.25, s * 0.25); g.lineTo(s * 0.45, s * 0.62); g.lineTo(s * 0.62, s * 0.58); g.stroke();
    g.lineWidth = Math.max(2, s * 0.16); // arm holding the broom
    g.beginPath(); g.moveTo(s * 0.05, -s * 0.45); g.lineTo(s * 0.55, s * 0.0); g.stroke();
    g.fillStyle = "#7cc36b"; g.beginPath(); g.arc(s * 0.62, s * 0.12, s * 0.11, 0, TAU); g.fill();
    // green face
    g.fillStyle = "#7cc36b"; g.beginPath(); g.arc(0, -s * 0.85, s * 0.27, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(s * 0.22, -s * 0.88); g.lineTo(s * 0.46, -s * 0.78); g.lineTo(s * 0.2, -s * 0.74); g.fill();
    g.fillStyle = "#1c1820"; g.beginPath(); g.arc(s * 0.1, -s * 0.92, s * 0.045, 0, TAU); g.fill();
    g.strokeStyle = "#2c5a24"; g.lineWidth = 1; g.beginPath(); g.arc(s * 0.07, -s * 0.8, s * 0.1, 0.3, 1.6); g.stroke();
    g.fillStyle = "rgba(230,110,140,.5)"; g.beginPath(); g.arc(-s * 0.02, -s * 0.78, s * 0.06, 0, TAU); g.fill();
    // lilac hat, tip bent back
    g.fillStyle = "#b48ad8";
    g.beginPath(); g.ellipse(-s * 0.02, -s * 1.06, s * 0.48, s * 0.1, -0.1, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(-s * 0.26, -s * 1.08); g.lineTo(s * 0.2, -s * 1.12);
    g.quadraticCurveTo(s * 0.02, -s * 1.5, -s * 0.55, -s * 1.78 + Math.sin(t * 6) * s * 0.06); g.quadraticCurveTo(-s * 0.2, -s * 1.45, -s * 0.26, -s * 1.08); g.fill();
    g.fillStyle = "#7a4a8c"; g.beginPath(); g.moveTo(-s * 0.25, -s * 1.12); g.lineTo(s * 0.19, -s * 1.16); g.lineTo(s * 0.15, -s * 1.25); g.lineTo(-s * 0.22, -s * 1.22); g.closePath(); g.fill();
    g.fillStyle = "#e3b45a"; g.fillRect(-s * 0.05, -s * 1.24, s * 0.1, s * 0.1);
  }
  function cauldron(g, s, t) { // bottom at 0,0
    for (let i = 0; i < 3; i++) { // fire
      const fx = (i - 1) * s * 0.25, fh = s * (0.3 + 0.1 * Math.sin(t * 13 + i * 2));
      g.fillStyle = i === 1 ? "#ffb347" : "#ff7b39";
      g.beginPath(); g.moveTo(fx - s * 0.12, -s * 0.02); g.quadraticCurveTo(fx, -fh * 1.6, fx + s * 0.12, -s * 0.02); g.fill();
    }
    g.fillStyle = "#2a262c"; g.fillRect(-s * 0.45, -s * 0.22, s * 0.1, s * 0.22); g.fillRect(s * 0.35, -s * 0.22, s * 0.1, s * 0.22);
    g.fillStyle = "#231f26"; g.beginPath(); g.ellipse(0, -s * 0.62, s * 0.62, s * 0.46, 0, 0, TAU); g.fill();
    g.fillStyle = "rgba(255,255,255,.08)"; g.beginPath(); g.ellipse(-s * 0.25, -s * 0.72, s * 0.14, s * 0.22, 0.4, 0, TAU); g.fill();
    g.fillStyle = "#3a3540"; g.beginPath(); g.ellipse(0, -s * 1.0, s * 0.56, s * 0.13, 0, 0, TAU); g.fill();
    g.fillStyle = "#7ddc5a"; g.beginPath(); g.ellipse(0, -s * 1.0, s * 0.46, s * 0.08, 0, 0, TAU); g.fill();
    for (let i = 0; i < 3; i++) { // bubbles growing and popping
      const p = (t * 0.9 + i * 0.37) % 1, bx = (i - 1) * s * 0.22;
      g.fillStyle = `rgba(160,240,120,${1 - p * 0.6})`; g.beginPath(); g.arc(bx, -s * 1.02 - p * s * 0.08, s * 0.04 + p * s * 0.08, 0, TAU); g.fill();
    }
  }
  function blackCat(g, s, t, walk) { // side view facing +x, feet at y = s*0.7
    const ph = walk ? t * 9 : 0;
    g.strokeStyle = "#1a171c"; g.lineCap = "round"; g.lineWidth = s * 0.16;
    [[-0.45, 0], [-0.3, Math.PI], [0.35, Math.PI], [0.5, 0]].forEach(([x, o]) => {
      const sw = walk ? Math.sin(ph + o) * s * 0.18 : 0;
      g.beginPath(); g.moveTo(x * s, s * 0.1); g.lineTo(x * s + sw, s * 0.68); g.stroke();
    });
    g.lineWidth = s * 0.14; // tail
    g.beginPath(); g.moveTo(-s * 0.65, -s * 0.05); g.quadraticCurveTo(-s * 1.15, -s * 0.2, -s * 1.05 + Math.sin(t * 3) * s * 0.15, -s * 0.85); g.stroke();
    g.fillStyle = "#1a171c";
    g.beginPath(); g.ellipse(0, 0, s * 0.72, s * 0.32, 0, 0, TAU); g.fill();
    const hb = walk ? Math.sin(ph * 2) * s * 0.03 : 0;
    g.beginPath(); g.arc(s * 0.78, -s * 0.38 + hb, s * 0.3, 0, TAU); g.fill();
    [[0.6, -0.6], [0.92, -0.62]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x * s - s * 0.1, y * s + hb); g.lineTo(x * s + s * 0.02, (y - 0.32) * s + hb); g.lineTo(x * s + s * 0.12, y * s + hb); g.fill(); });
    const blink = (t % 3.7) < 0.12;
    g.fillStyle = "#c8e64a";
    if (!blink) { g.beginPath(); g.ellipse(s * 0.88, -s * 0.42 + hb, s * 0.08, s * 0.1, 0, 0, TAU); g.fill();
      g.fillStyle = "#1a171c"; g.fillRect(s * 0.87, -s * 0.5 + hb, s * 0.03, s * 0.16); }
    else { g.strokeStyle = "#c8e64a"; g.lineWidth = 1; g.beginPath(); g.moveTo(s * 0.8, -s * 0.42 + hb); g.lineTo(s * 0.96, -s * 0.42 + hb); g.stroke(); }
    g.fillStyle = "#e88aa0"; g.beginPath(); g.arc(s * 1.06, -s * 0.33 + hb, s * 0.04, 0, TAU); g.fill();
    g.strokeStyle = "rgba(200,200,200,.7)"; g.lineWidth = 0.8;
    [-0.06, 0.02].forEach((d) => { g.beginPath(); g.moveTo(s * 1.0, -s * 0.3 + hb); g.lineTo(s * 1.3, -s * (0.3 + d * 2) + hb); g.stroke(); });
  }
  function sleigh(g, s, t, moving) { // sleigh facing +x with Santa and one reindeer in front; runners at y = s*0.6
    // reindeer
    const rx = s * 2.3, gal = moving ? t * 14 : 0;
    g.strokeStyle = "#7a4a2a"; g.lineCap = "round"; g.lineWidth = s * 0.13;
    [[-0.35, 0], [-0.2, 2], [0.3, 1], [0.45, 3]].forEach(([x, o]) => {
      const sw = moving ? Math.sin(gal + o) * s * 0.25 : 0;
      g.beginPath(); g.moveTo(rx + x * s, -s * 0.05); g.lineTo(rx + x * s + sw, s * 0.45 - (moving ? Math.abs(Math.cos(gal + o)) * s * 0.1 : 0)); g.stroke();
    });
    g.fillStyle = "#9a6038"; g.beginPath(); g.ellipse(rx, -s * 0.15, s * 0.58, s * 0.28, 0, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(rx + s * 0.4, -s * 0.3); g.lineTo(rx + s * 0.62, -s * 0.72); g.lineTo(rx + s * 0.78, -s * 0.6); g.lineTo(rx + s * 0.55, -s * 0.15); g.fill();
    g.beginPath(); g.ellipse(rx + s * 0.8, -s * 0.75, s * 0.24, s * 0.16, 0.3, 0, TAU); g.fill();
    g.strokeStyle = "#6b4426"; g.lineWidth = Math.max(1, s * 0.07);
    g.beginPath(); g.moveTo(rx + s * 0.7, -s * 0.88); g.lineTo(rx + s * 0.55, -s * 1.25); g.moveTo(rx + s * 0.6, -s * 1.08); g.lineTo(rx + s * 0.4, -s * 1.15);
    g.moveTo(rx + s * 0.85, -s * 0.9); g.lineTo(rx + s * 0.9, -s * 1.28); g.moveTo(rx + s * 0.88, -s * 1.1); g.lineTo(rx + s * 1.05, -s * 1.18); g.stroke();
    const glow = 0.6 + 0.4 * Math.sin(t * 5);
    g.fillStyle = `rgba(255,60,60,${0.25 * glow})`; g.beginPath(); g.arc(rx + s * 1.03, -s * 0.72, s * 0.2, 0, TAU); g.fill();
    g.fillStyle = "#e5333a"; g.beginPath(); g.arc(rx + s * 1.03, -s * 0.72, s * 0.08, 0, TAU); g.fill();
    g.fillStyle = "#1a171c"; g.beginPath(); g.arc(rx + s * 0.82, -s * 0.82, s * 0.04, 0, TAU); g.fill();
    g.strokeStyle = "#c0392b"; g.lineWidth = 1; g.beginPath(); g.moveTo(s * 0.1, -s * 0.6); g.quadraticCurveTo(s * 1.1, -s * 0.2, rx + s * 0.5, -s * 0.25); g.stroke();
    // runners
    g.strokeStyle = "#e3b45a"; g.lineWidth = Math.max(1.5, s * 0.1);
    g.beginPath(); g.moveTo(-s * 1.05, s * 0.6); g.lineTo(s * 0.8, s * 0.6); g.quadraticCurveTo(s * 1.15, s * 0.6, s * 1.1, s * 0.3); g.stroke();
    g.beginPath(); g.moveTo(-s * 0.6, s * 0.3); g.lineTo(-s * 0.6, s * 0.6); g.moveTo(s * 0.4, s * 0.3); g.lineTo(s * 0.4, s * 0.6); g.stroke();
    // sack of gifts
    g.fillStyle = "#3f8f4e"; g.beginPath(); g.ellipse(-s * 0.75, -s * 0.55, s * 0.32, s * 0.38, -0.2, 0, TAU); g.fill();
    g.fillStyle = "#e3b45a"; g.fillRect(-s * 0.95, -s * 0.95, s * 0.22, s * 0.2);
    // Santa
    g.fillStyle = "#d62f36"; g.beginPath(); g.arc(-s * 0.15, -s * 0.45, s * 0.36, 0, TAU); g.fill();
    g.fillStyle = "#f6d2b8"; g.beginPath(); g.arc(-s * 0.05, -s * 0.92, s * 0.2, 0, TAU); g.fill();
    g.fillStyle = "#fff"; g.beginPath(); g.arc(-s * 0.02, -s * 0.78, s * 0.2, 0.1, Math.PI - 0.1); g.fill();
    g.fillStyle = "#d62f36"; g.beginPath(); g.moveTo(-s * 0.26, -s * 1.02); g.lineTo(s * 0.16, -s * 1.02); g.lineTo(-s * 0.45, -s * 1.38 + Math.sin(t * 8) * s * 0.05); g.closePath(); g.fill();
    g.fillStyle = "#fff"; g.fillRect(-s * 0.28, -s * 1.08, s * 0.46, s * 0.09);
    g.beginPath(); g.arc(-s * 0.46, -s * 1.38 + Math.sin(t * 8) * s * 0.05, s * 0.08, 0, TAU); g.fill();
    // sleigh body
    g.fillStyle = "#c0272d";
    g.beginPath(); g.moveTo(-s * 1.05, -s * 0.45); g.lineTo(-s * 1.0, s * 0.3); g.lineTo(s * 0.55, s * 0.3);
    g.quadraticCurveTo(s * 0.95, s * 0.25, s * 0.85, -s * 0.2); g.quadraticCurveTo(s * 0.7, -s * 0.05, s * 0.3, -s * 0.05); g.lineTo(-s * 0.55, -s * 0.05); g.closePath(); g.fill();
    g.strokeStyle = "#e3b45a"; g.lineWidth = Math.max(1, s * 0.07); g.stroke();
  }

  // --- Colgantes: a heart charm on a chain wraps the chain once around the circle, then drops and hangs from it ---
  function sceneColgantes() {
    return {
      settle: 5, // the swing has died down
      draw(g, st, E) {
        const k = E.k, c = E.circle();
        if (!c || c.y + c.r < -20 || c.y - c.r > E.H) return;
        const rx = c.r + 8 * k, ry = rx * 0.34, tilt = -0.26, ct = Math.cos(tilt), sn = Math.sin(tilt);
        const P = (th) => { const x = rx * Math.cos(th), y = ry * Math.sin(th); return [c.x + x * ct - y * sn, c.y + x * sn + y * ct, Math.sin(th)]; };
        // ring path sampled by arc length, starting at the lowest front point and going once around
        const pts = [], N = 160; let len = 0;
        for (let i = 0; i <= N; i++) { const p = P(Math.PI / 2 + (i / N) * TAU); if (i) len += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); pts.push([p[0], p[1], p[2], len]); }
        const hang = 54 * k, gap = 5.5 * k;
        const pIn = ease(clamp01((E.t - 0.1) / 1.5)), pDrop = clamp01((E.t - 1.6) / 0.45);
        const head = pIn * len + (pDrop > 0 ? easeBack(pDrop) * hang : 0);
        const swing = pDrop >= 1 ? Math.sin(E.t * 1.9) * 0.35 * Math.exp(-(E.t - 2) * 0.5) : 0;
        const [ax, ay] = pts[0];
        let j = 0;
        const at = (u) => {
          if (u <= len) { while (j < N && pts[j + 1][3] < u) j++; while (j > 0 && pts[j][3] > u) j--;
            const a = pts[j], b = pts[Math.min(N, j + 1)], f = b[3] > a[3] ? (u - a[3]) / (b[3] - a[3]) : 0;
            return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), Math.atan2(b[1] - a[1], b[0] - a[0]), lerp(a[2], b[2], f)]; }
          const d = u - len; return [ax + Math.sin(-swing) * d, ay + Math.cos(swing) * d, Math.PI / 2 - swing, 1];
        };
        const links = [];
        for (let u = 0, i = 0; u < head; u += gap, i++) links.push([...at(u), i]);
        // back half first (only where it peeks out beside the bubble), then the front half over the bubble
        links.forEach(([x, y, a, depth, i]) => { if (depth >= 0) return; if (Math.hypot(x - c.x, y - c.y) < c.r - 1) return;
          g.save(); g.globalAlpha = 0.75; chainLinkAt(g, x, y, a, i, 3 * k); g.restore(); });
        links.forEach(([x, y, a, depth, i]) => { if (depth >= 0) chainLinkAt(g, x, y, a, i, 3 * k); });
        if (head <= 0) return;
        const [hx, hy, , hd] = at(head);
        if (hd < 0 && Math.hypot(hx - c.x, hy - c.y) < c.r - 1) return; // charm is behind the bubble right now
        g.save(); g.translate(hx, hy); g.rotate(pDrop > 0 ? -swing : 0); const sc = ease(E.t / 0.3); g.scale(sc, sc);
        hangingCharm(g, 15 * k, E.t < 4.2 ? E.t : 0); charmPoint(g, -15 * k * 0.3, 15 * k * 0.7); g.restore(); // the shine stops off the charm
      },
    };
  }

  // --- Halloween: a bat flies out of the circle and turns into a witch on her broom, who flies to the corner where
  //     a cauldron is steaming; a black cat sits by it and now and then walks the whole bottom edge ---
  function sceneHalloween() {
    return {
      settle: 4.6, // the witch is parked by the cauldron
      init(st) { st.steam = []; st.trail = []; st.cat = { x: null, mode: "sit", timer: 0, dir: -1 }; st.puffs = []; },
      draw(g, st, E) {
        const k = E.k, ground = E.H - 6 * k, cx = E.W - 66 * k;
        const hover = [E.W - 168 * k, E.H - 95 * k];
        // cauldron with steam
        const pop = easeBack(clamp01(E.t / 0.6));
        if (Math.random() < E.dt * 5) st.steam.push({ x: rnd(-18, 18) * k, age: 0, life: rnd(1.6, 2.4), r: rnd(7, 12) * k, ph: rnd(0, TAU) });
        g.save(); g.translate(cx, ground + (1 - pop) * 80 * k);
        for (let i = st.steam.length - 1; i >= 0; i--) {
          const p = st.steam[i]; p.age += E.rdt; if (p.age > p.life) { st.steam.splice(i, 1); continue; }
          const f = p.age / p.life;
          g.fillStyle = `rgba(190,215,185,${0.32 * (1 - f) * Math.min(1, f * 5)})`;
          g.beginPath(); g.arc(p.x + Math.sin(p.age * 2.5 + p.ph) * 8 * k, -38 * k - f * 80 * k, p.r * (1 + f * 1.6), 0, TAU); g.fill();
        }
        const cs0 = 37 * k; charm(g, "cauldron", -cs0 * 0.7, -cs0 * 1.25, cs0 * 1.4, cs0 * 1.3, (g) => cauldron(g, cs0, E.t), "silver", 1.6 * k); g.restore();
        // cat: sits by the cauldron, then walks the bottom edge right to left and comes back in from the right
        const cat = st.cat, home = E.W - 150 * k, cs = 17 * k;
        if (cat.x === null) cat.x = home;
        if (cat.mode === "sit") { cat.timer += E.dt; if (E.t > 4.6 && cat.timer > 4) { cat.mode = "walk"; cat.timer = 0; } }
        else { cat.x -= 52 * k * E.dt;
          if (cat.x < -40 * k) cat.x = E.W + 40 * k, cat.back = true;
          if (cat.back && cat.x <= home) { cat.x = home; cat.back = false; cat.mode = "sit"; cat.timer = 0; } }
        g.save(); g.translate(cat.x, ground - cs * 0.7 + (1 - pop) * 80 * k); g.scale(-1, 1);
        g.fillStyle = "rgba(0,0,0,.12)"; g.beginPath(); g.ellipse(0, cs * 0.72, cs * 0.9, cs * 0.1, 0, 0, TAU); g.fill();
        charm(g, "cat", -cs * 1.3, -cs * 1.05, cs * 2.75, cs * 1.85, (g) => blackCat(g, cs, E.t, cat.mode === "walk"), "silver", 1.4 * k, [cs * 0.6, -cs * 0.5]); g.restore();
        // bat → witch → corner
        const c = E.circle();
        if (!st.from) st.from = c ? [c.x, c.y] : [E.W / 2, 140];
        const morph = [clamp(st.from[0] - 40 * k, 120 * k, E.W - 120 * k), Math.min(E.H * 0.5, st.from[1] + 150 * k)];
        const tBat = 1.1, tMorph = 0.35, tFly = 2.6;
        let wx, wy, wdir = 1, ws = 0, bs = 0;
        if (E.t < tBat + tMorph) {
          const p = clamp01(E.t / tBat), e = ease(p);
          const bx = lerp(st.from[0], morph[0], e) + Math.sin(p * 9) * 18 * k, by = lerp(st.from[1], morph[1], e) - Math.sin(p * Math.PI) * 30 * k;
          bs = lerp(0.4, 1.7, p) * (1 - clamp01((E.t - tBat) / tMorph));
          wx = bx; wy = by; ws = clamp01((E.t - tBat) / tMorph);
          if (bs > 0.02) { g.save(); g.translate(bx, by); g.fillStyle = "#2a2230"; bat(g, 12 * k * bs, E.t * 18); g.restore(); }
          if (E.t > tBat && !st.poofed) { st.poofed = true; for (let i = 0; i < 14; i++) st.puffs.push({ x: bx, y: by, vx: rnd(-90, 90), vy: rnd(-90, 60), age: 0, c: pick(["#b48ad8", "#7cc36b", "#e3b45a"]), star: Math.random() < 0.5 }); }
        } else {
          const p = clamp01((E.t - tBat - tMorph) / tFly), e = ease(p), q = 1 - e;
          const P1 = [E.W * 0.22, E.H * 0.62], P2 = [E.W * 0.78, E.H * 0.18];
          wx = q * q * q * morph[0] + 3 * q * q * e * P1[0] + 3 * q * e * e * P2[0] + e * e * e * hover[0];
          wy = q * q * q * morph[1] + 3 * q * q * e * P1[1] + 3 * q * e * e * P2[1] + e * e * e * hover[1];
          if (st.lx !== undefined) wdir = wx < st.lx - 0.01 ? -1 : wx > st.lx + 0.01 ? 1 : st.wdir || 1;
          if (p >= 1) wdir = -1; // looks back toward the page once parked
          st.wdir = wdir; ws = 1;
          if (p < 1 && Math.random() < E.dt * 30) st.trail.push({ x: wx - wdir * 30 * k, y: wy + 6 * k, age: 0, c: pick(["#b48ad8", "#7cc36b", "#e3b45a"]) });
          if (p >= 1) wy += Math.sin(E.t * 2.2) * 5 * k;
        }
        st.lx = wx;
        for (const arr of [st.trail, st.puffs]) for (let i = arr.length - 1; i >= 0; i--) {
          const p = arr[i]; p.age += E.rdt; if (p.age > 0.9) { arr.splice(i, 1); continue; }
          if (p.vx !== undefined) { p.x += p.vx * E.rdt; p.y += p.vy * E.rdt; p.vx *= 0.94; p.vy *= 0.94; }
          g.save(); g.globalAlpha = 1 - p.age / 0.9; g.translate(p.x, p.y); g.fillStyle = p.c;
          if (p.star !== false) sparkle(g, 4 * k); else { g.beginPath(); g.arc(0, 0, 7 * k * (1 + p.age), 0, TAU); g.fill(); }
          g.restore();
        }
        if (ws > 0) { const s2 = 23 * k; g.save(); g.translate(wx, wy); g.scale(wdir * ws, ws);
          charm(g, "witch", -s2 * 2.15, -s2 * 1.9, s2 * 3.65, s2 * 2.65, (g) => witch(g, s2, E.t), "silver", 1.6 * k, [0, -s2 * 0.9]); g.restore(); }
      },
    };
  }

  // --- Navidad: snowflakes of mixed sizes drift around the circle; a sleigh leaves the circle, rides around the
  //     screen edges (top, left side, bottom) leaving a sparkly trail, and parks in the bottom-right corner ---
  function sceneNavidad() {
    function buildPath(sx, sy, W, H, m, R, endX, top = 0) {
      const segs = [];
      const line = (x0, y0, x1, y1) => segs.push({ t: "l", x0, y0, x1, y1, len: Math.hypot(x1 - x0, y1 - y0) });
      const arc = (cx, cy, a0, a1) => segs.push({ t: "a", cx, cy, a0, a1, len: Math.abs(a1 - a0) * R });
      const topX = Math.max(m + R, Math.min(W - m - 2 * R, sx));
      const T = top + m;
      line(sx, sy, topX, T + R);
      arc(topX + R, T + R, Math.PI, Math.PI * 1.5);
      line(topX + R, T, W - m - R, T);
      arc(W - m - R, T + R, -Math.PI / 2, 0);
      line(W - m, T + R, W - m, H - m - R);
      arc(W - m - R, H - m - R, 0, Math.PI / 2);
      line(W - m - R, H - m, endX, H - m);
      return { segs, len: segs.reduce((a, s) => a + s.len, 0) };
    }
    function pointAt(path, u, R) {
      for (const s of path.segs) {
        if (u <= s.len || s === path.segs[path.segs.length - 1]) {
          const f = s.len ? Math.min(1, u / s.len) : 0;
          if (s.t === "l") return [lerp(s.x0, s.x1, f), lerp(s.y0, s.y1, f), Math.atan2(s.y1 - s.y0, s.x1 - s.x0)];
          const a = lerp(s.a0, s.a1, f), dir = Math.sign(s.a1 - s.a0);
          return [s.cx + Math.cos(a) * R, s.cy + Math.sin(a) * R, a + dir * Math.PI / 2];
        }
        u -= s.len;
      }
    }
    return {
      settle: (st, E) => st.path ? 0.65 + Math.max(5.5, st.path.len / (380 * E.k)) : Infinity, // parked
      init(st) { st.flakes = []; st.trail = []; },
      draw(g, st, E) {
        const k = E.k, c = E.circle(), s = 17 * k;
        // snowflakes around the circle
        if (c && c.y + c.r > -30) {
          const calm = ["sutil", "uniforme", "fondo-sutil", "fondo-uniforme", "ninguna"].includes(variant); // the particle examples: a lighter snowfall
          while (E.live > 0.99 && st.flakes.length < (calm ? 10 : 26)) st.flakes.push({ x: rnd(-1, 1), y: rnd(-1, 0.6), sz: pick(calm ? [2.5, 3.5, 5] : [2.5, 3.5, 5, 7, 9]) * k, vy: rnd(10, 22), ph: rnd(0, TAU), rot: rnd(0, TAU), age: 0, life: rnd(3, 6) });
          for (let i = st.flakes.length - 1; i >= 0; i--) {
            const f = st.flakes[i]; f.age += E.rdt; f.y += (f.vy * E.rdt) / 90; f.rot += E.rdt * 0.6;
            if (f.age > f.life) { st.flakes.splice(i, 1); continue; }
            const a = Math.min(1, f.age / 0.6, (f.life - f.age) / 0.8);
            const x = c.x + f.x * (c.r + 55 * k) + Math.sin(E.t * 1.2 + f.ph) * 8 * k, y = c.y + f.y * (c.r + 45 * k);
            g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(f.rot);
            const lw = Math.max(1.2, f.sz * 0.16); // silver wire flakes
            g.strokeStyle = "#7d8690"; snowflake(g, f.sz, lw + 1.4); g.strokeStyle = "#f2f5f8"; snowflake(g, f.sz, lw * 0.6); g.restore();
          }
        }
        // sleigh ride
        if (!st.path) {
          const sx = c ? c.x : E.W / 2, sy = c ? c.y : 140;
          st.R = 50 * k; st.path = buildPath(sx, sy, E.W, E.H, 28 * k, st.R, E.W - 150 * k, sceneTop()); st.W = E.W; st.H = E.H;
        }
        const dur = Math.max(5.5, st.path.len / (380 * k)), p = clamp01((E.t - 0.25) / dur);
        const e = p < 1 ? (p < 0.1 ? (p * p) / 0.2 : p > 0.9 ? 1 - ((1 - p) * (1 - p)) / 0.2 : p - 0.05) / 0.9 : 1;
        let [x, y, ang] = pointAt(st.path, e * st.path.len, st.R);
        if (p >= 1) { x = E.W - 150 * k; y = E.H - 28 * k; ang = Math.PI; y += Math.sin(E.t * 2) * 1.5 * k; } // parked (also after a resize)
        if (p < 1 && Math.random() < E.dt * 30) st.trail.push({ x: x - Math.cos(ang) * s * 1.1 + rnd(-4, 4) * k, y: y - Math.sin(ang) * s * 1.1 + rnd(-4, 4) * k, age: 0, sz: rnd(3, 5.5) * k, rot: rnd(0, TAU) });
        for (let i = st.trail.length - 1; i >= 0; i--) {
          const t = st.trail[i]; t.age += E.rdt; if (t.age > 0.9) { st.trail.splice(i, 1); continue; }
          const sz = t.sz * (1 - t.age * 0.5), lw = Math.max(0.8, sz * 0.16); // silver-wire flake, like the ones around the circle
          g.save(); g.globalAlpha = 1 - t.age / 0.9; g.translate(t.x, t.y + t.age * 14); g.rotate(t.rot + t.age * 1.5);
          g.strokeStyle = "#7d8690"; snowflake(g, sz, lw + 1.1); g.strokeStyle = "#f2f5f8"; snowflake(g, sz, lw * 0.6); g.restore();
        }
        const grow = ease((E.t - 0.05) / 0.4);
        if (grow <= 0) return;
        g.save(); g.translate(x, y); g.rotate(ang); g.scale(grow, -grow); g.translate(0, -s * 0.6); // runners against the wall (upright on the bottom)
        charm(g, "sleigh", -s * 1.2, -s * 1.5, s * 4.9, s * 2.25, (g) => sleigh(g, s, E.t, p < 1), "gold", 1.6 * k, [s * 0.2, -s * 0.6]); g.restore();
      },
    };
  }

  const S = { sets: sceneSets, flores: sceneFlores, playa: scenePlaya, animales: sceneAnimales,
    gotico: sceneGotico, deportes: sceneDeportes, circo: sceneCirco, arte: sceneArte, musica: sceneMusica,
    "charms-colgantes": sceneColgantes, halloween: sceneHalloween, navidad: sceneNavidad };

  // Background examples (?p=fondo-sutil, ?p=fondo-uniforme): no burst on click; instead a few pieces of the
  // category's theme drift slowly down behind the page content while the category is open.
  let bg = null;
  function bgFor(slug) {
    if (!BG || reduceMotion || (bg && bg.slug === slug)) return;
    if (bg) { cancelAnimationFrame(bg.raf); bg.cv.width = bg.cv.height = 0; bg.cv.remove(); bg = null; }
    if (!slug) return;
    const cv = document.createElement("canvas");
    cv.className = "bg-layer"; cv.setAttribute("aria-hidden", "true");
    cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none";
    document.body.appendChild(cv);
    bg = { slug, cv, g: cv.getContext("2d"), parts: [], last: 0, t: 0 };
    bg.types = BG === "uniforme" ? iconSprites(slug) : bgTypes(slug);
    bgSize(); bg.raf = requestAnimationFrame(bgFrame);
  }
  function bgTypes(slug) { // the category's own particles, minus the big or scripted ones (mist, moon, rings, paw trails)
    return (T[slug] || T.todos).filter((L) => { if (L.step) return false; const q = { x: 0, y: 0, vx: 1, vy: 0, age: 0, ph: 0, rot: 0 }; L.init(q, 0); return q.s <= 16; });
  }
  function bgSize() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    bg.W = innerWidth; bg.H = innerHeight; bg.dpr = dpr;
    bg.cv.width = Math.round(bg.W * dpr); bg.cv.height = Math.round(bg.H * dpr);
    bg.g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  addEventListener("resize", () => bg && bgSize());
  function bgPart(first) {
    const k = bg.W < 640 ? 0.8 : 1, p = { x: 0, y: 0, vx: 0, vy: 0, age: 0, max: 99, ph: rnd(0, TAU), rot: 0, vr: 0 };
    if (BG === "uniforme") { p.ic = pick(bg.types); p.s = rnd(9, 12) * k; }
    else { p.L = pick(bg.types); p.L.init(p, 0); p.s *= 1.1 * k; }
    Object.assign(p, { x: rnd(0, bg.W), y: first ? rnd(0, bg.H) : -24, vx: rnd(-10, 10), vy: rnd(12, 24) * k,
      rot: rnd(-0.5, 0.5), vr: rnd(-0.4, 0.4), sw: rnd(0, TAU), sway: rnd(8, 20) * k });
    return p;
  }
  function bgFrame(now) {
    if (!bg) return;
    const dt = bg.last ? Math.min(0.05, (now - bg.last) / 1000) : 0.016;
    bg.last = now; bg.t += dt;
    const n = bg.W < 640 ? 10 : 18, first = bg.t < 0.1, g = bg.g, alpha = BG === "uniforme" ? 0.8 : 0.6;
    while (bg.parts.length < n) bg.parts.push(bgPart(first));
    g.clearRect(0, 0, bg.W, bg.H);
    for (let i = bg.parts.length - 1; i >= 0; i--) {
      const p = bg.parts[i]; p.age += dt; p.ph += dt * 2; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.y > bg.H + 30) { bg.parts.splice(i, 1); continue; }
      g.save(); g.globalAlpha = alpha * Math.min(1, p.age / 1.2);
      g.translate(p.x + Math.sin(bg.t * 0.6 + p.sw) * p.sway, p.y);
      if (p.ic) { g.rotate(p.rot); const w = (p.s * ICON_BOX) / ICON_S; g.drawImage(p.ic, -w / 2, -w / 2, w, w); }
      else p.L.draw(g, p);
      g.restore();
    }
    bg.raf = requestAnimationFrame(bgFrame);
  }

  let sc = null;
  function scene(slug, opts = {}) {
    bgFor(slug);
    if (sc && sc.slug === slug) return; // same category re-rendered: keep it playing
    stopScene();
    if (!slug || !S[slug] || reduceMotion) return;
    const cv = document.createElement("canvas");
    cv.className = "scene-layer"; cv.setAttribute("aria-hidden", "true");
    document.body.appendChild(cv);
    sc = { slug, def: S[slug](), st: {}, cv, g: cv.getContext("2d"), t: 0, rt: 0, last: 0, pts: [], idle: false, circle: opts.circle || (() => null) };
    sizeScene();
    addEventListener("resize", sizeScene);
    addEventListener("scroll", wakeScene, { passive: true });
    sc.def.init && sc.def.init(sc.st, sceneEnv(0));
    sc.raf = requestAnimationFrame(sceneFrame);
  }
  function stopScene() {
    if (!sc) return;
    cancelAnimationFrame(sc.raf);
    sc.def.stop && sc.def.stop(sc.st);
    removeEventListener("resize", sizeScene);
    removeEventListener("scroll", wakeScene);
    sc.cv.width = sc.cv.height = 0; sc.cv.remove();
    sc = null; charmBufs.clear();
  }
  function sizeScene() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    sc.W = innerWidth; sc.H = innerHeight;
    sc.cv.width = Math.round(sc.W * dpr); sc.cv.height = Math.round(sc.H * dpr);
    sc.g.setTransform(dpr, 0, 0, dpr, 0, 0); sc.dpr = dpr;
    wakeScene();
  }
  // a settled scene stops redrawing; scrolling or resizing draws it once more (it may follow the circle)
  function wakeScene() { if (sc && sc.idle) { sc.idle = false; sc.last = 0; sc.raf = requestAnimationFrame(sceneFrame); } }
  // Settle: each scene says when its show is over (def.settle, seconds, or a function of its state). From then on
  // its clock slows down smoothly and stops, so everything comes to rest in its final pose. E.t / E.dt are that
  // clock; E.rt / E.rdt are real time (for particles that should still finish fading); E.live goes 1 → 0.
  const SETTLE_D = 0.6;
  function sceneEnv(dt, rdt = dt) {
    const c = sc.circle, T = sc.T ?? Infinity;
    return { W: sc.W, H: sc.H, k: sc.W < 640 ? 0.72 : 1, t: sc.t, dt, rt: sc.rt, rdt, T, live: sc.rt < T ? 1 : Math.exp(-(sc.rt - T) / SETTLE_D), circleEl: c,
      circle() { const el = c(); if (!el) return null; const r = el.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 } : null; } };
  }
  const sceneTop = () => { const h = document.querySelector(".header"); return h ? Math.max(0, h.getBoundingClientRect().bottom) : 0; }; // navbar bottom
  const sceneStats = { frames: 0, total: 0, max: 0 };
  function sceneFrame(now) {
    if (!sc) return;
    const t0 = performance.now();
    const rdt = sc.last ? Math.min(0.05, (now - sc.last) / 1000) : 0.016;
    sc.last = now; sc.rt += rdt;
    const set = sc.def.settle, T = typeof set === "function" ? set(sc.st, sceneEnv(0)) : set ?? Infinity;
    sc.T = T;
    const nt = sc.rt < T ? sc.rt : T + SETTLE_D * (1 - Math.exp(-(sc.rt - T) / SETTLE_D)), dt = nt - sc.t;
    sc.t = nt; sc.pts = [];
    sc.g.clearRect(0, 0, sc.W, sc.H);
    sc.g.save(); sc.def.draw(sc.g, sc.st, sceneEnv(dt, rdt)); sc.g.restore();
    // once settled, each charm catches the light: a sparkle on it, one after another
    const gt = sc.rt - T - 0.45;
    if (gt > 0 && gt < 3) {
      const g = sc.g, k = sc.W < 640 ? 0.72 : 1;
      sc.pts.forEach(([x, y], i) => {
        const u = (gt - i * 0.22) / 0.7; if (u <= 0 || u >= 1) return;
        const r = Math.sin(u * Math.PI) * 9 * k * sc.dpr;
        g.save(); g.setTransform(1, 0, 0, 1, x, y); g.rotate(u * 0.8);
        g.fillStyle = "rgba(255,255,255,.45)"; g.beginPath(); g.arc(0, 0, r * 0.5, 0, TAU); g.fill();
        g.fillStyle = "#fff"; sparkle(g, r); g.strokeStyle = "rgba(190,150,60,.55)"; g.lineWidth = 0.8 * sc.dpr; g.stroke();
        g.restore();
      });
    }
    const ms = performance.now() - t0; sceneStats.frames++; sceneStats.total += ms; sceneStats.max = Math.max(sceneStats.max, ms);
    if (sc.rt > T + 4) { sc.idle = true; return; } // at rest: no more frames until a scroll or resize
    sc.raf = requestAnimationFrame(sceneFrame);
  }

  window.Themes = { burst, stats, scene, sceneStats };
})();
