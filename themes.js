// Themed particle burst: when a category is clicked, particles of its theme burst out of it
// (snowflakes from Navidad, bats from Halloween, bubbles from Playa...) and fade away in about two seconds.
// Drawn on one transparent canvas over the page that ignores clicks; does nothing for people who ask
// their system for less motion.
(function () {
  const TAU = Math.PI * 2;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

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
  function snowflake(g, s) {
    g.lineWidth = Math.max(1.2, s * 0.16); g.lineCap = "round";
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
      // Mist spreading out, a pale crescent moon rising, black roses and dark petals falling, a few bats.
      { n: 4, speed: [40, 90], dir: ALL, gravity: -10, drag: 1, life: [1.6, 2.2],
        init(p) { p.s = rnd(26, 40); p.grow = rnd(1.4, 2); }, draw(g, p) { g.scale(1 + p.age * 0.5 * p.grow, 0.7 + p.age * 0.3); puff(g, p, "110,100,118"); } },
      { n: 1, speed: [70, 70], dir: [-Math.PI * 0.62, -Math.PI * 0.62], gravity: 0, drag: 0.6, life: [2.2, 2.2],
        init(p) { p.s = 14; p.vr = 0; p.rot = -0.3; }, draw(g, p) { g.rotate(p.rot); crescent(g, p.s, "#d9d3c4"); } },
      { n: 5, speed: [180, 320], dir: FAN, gravity: 450, drag: 1, life: [1.5, 2.1],
        init(p) { p.s = rnd(7, 10); p.vr = rnd(-3, 3); }, draw(g, p) { g.rotate(p.rot); rose(g, p.s, "#1d1a1f", "#4a0f19"); } },
      { n: 14, speed: [120, 300], dir: ALL, gravity: 120, drag: 1.8, life: [1.3, 2.1], wobble: 35,
        init(p) { p.s = rnd(4, 7); p.c = pick(["#6b0f1a", "#8c1c2b", "#3d0a10"]); },
        draw(g, p) { g.rotate(p.rot); g.scale(1, 0.55 + 0.45 * Math.cos(p.ph * 3)); g.fillStyle = p.c; petal(g, p.s); } },
      { n: 3, speed: [150, 260], dir: UP, gravity: -30, drag: 0.9, life: [1.5, 2.1], wobble: 40,
        init(p) { p.s = rnd(9, 12); }, draw(g, p) { g.fillStyle = "#151515"; g.scale(p.vx < 0 ? -1 : 1, 1); bat(g, p.s, p.ph * 9); } },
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
      { n: 4, speed: [120, 220], dir: UP, gravity: -90, drag: 1.2, life: [1.8, 2.3], wobble: 25,
        init(p) { p.s = rnd(9, 12); p.c = pick(["#e63946", "#3a86ff", "#e9c46a", "#2a9d8f", "#7b5ea7"]); p.vr = 0; p.rot = rnd(-0.2, 0.2); },
        draw(g, p) { g.rotate(p.rot); balloon(g, p.s, p.c, p.age); } },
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
      { n: 4, speed: [140, 240], dir: ALL, gravity: 0, drag: 2, life: [1.3, 1.8],
        init(p) { p.s = rnd(16, 24); p.c = pick(["#ef476f", "#118ab2", "#ffd166", "#9b5de5"]); p.bend = rnd(-0.8, 0.8); p.vr = rnd(-0.5, 0.5); },
        draw(g, p) {
          g.rotate(p.rot); const k = Math.min(1, p.age / 0.6);
          g.strokeStyle = p.c; g.lineCap = "round"; g.lineWidth = p.s * 0.28; g.setLineDash([p.s * 3 * k, 9999]);
          g.beginPath(); g.moveTo(-p.s, 0); g.quadraticCurveTo(0, p.s * p.bend, p.s, 0); g.stroke();
        } },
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
  function burst(slug, x, y, anchor) {
    if (reduceMotion) return;
    ensureCanvas();
    if (!anchor) x = Math.min(Math.max(x, Math.min(110, W / 2)), W - Math.min(110, W / 2)); // keep the burst on screen
    const grp = anchor ? { anchor, x, y, age: 0 } : null;
    if (grp) groups.push(grp);
    const layers = T[slug] || T.todos;
    const scale = W < 640 ? 0.85 : 1.15; // a bit smaller on phones
    const reach = W < 640 ? 1.3 : 1.7;  // how far the burst spreads
    layers.forEach((L) => {
      for (let i = 0; i < L.n; i++) {
        const a = rnd(L.dir[0], L.dir[1]), sp = rnd(L.speed[0], L.speed[1]) * reach;
        const p = {
          L, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, age: 0, max: rnd(L.life[0], L.life[1]),
          rot: rnd(0, TAU), vr: rnd(-4, 4), ph: rnd(0, TAU),
        };
        p.vx0 = p.vx; p.vy0 = p.vy; p.ox = x; p.oy = y; p.grp = grp;
        p.wait = L.delay ? L.delay(i) : 0;
        if (L.bounce) p.floor = y + L.bounce * (W < 640 ? 0.8 : 1);
        if (L.land) p.floor = y + rnd(L.land[0], L.land[1]) * (W < 640 ? 0.8 : 1);
        L.init(p, i);
        p.s *= scale;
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
    g.globalAlpha = fade;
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

  window.Themes = { burst, stats };
})();
