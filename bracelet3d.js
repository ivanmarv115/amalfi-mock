// Realistic 3D bracelet (WebGL / three.js). builder.js uses it when available and
// falls back to its CSS version otherwise (no WebGL, or the CDN could not load).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const METAL = { plata: 0xc4c6ca, oro: 0xe3b45a };
// Real Italian charm links: 10 mm along the bracelet × 9 mm across × ~3.5 mm thick.
const LW = 1, LH = 0.9, LD = 0.32;
const GAP = 1.018;                    // spacing between links (1 = touching)
const FOV = 26;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a, b, t) => a + (b - a) * t;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Link anatomy, copied from the supplier photos (10 × 9 mm):
//  - two mirror-polished rounded rails on the top and bottom edges (they make the bright reflections)
//  - a slightly recessed satin plate in the middle, where the charm sits
//  - a core behind, with "ITALY / Stainless Steel" engraved on the inside face
const RAIL_H = 0.16;
const railGeo = new RoundedBoxGeometry(LW * 0.995, RAIL_H, LD, 4, 0.075);
const coreGeo = new THREE.BoxGeometry(LW * 0.97, LH - 2 * RAIL_H + 0.02, LD * 0.9);
const PLATE_W = LW * 0.9, PLATE_H = LH - 2 * RAIL_H - 0.02, PLATE_D = 0.05;
const plateGeo = new RoundedBoxGeometry(PLATE_W, PLATE_H, PLATE_D, 2, 0.008);
const PLATE_Z = LD / 2 - 0.015 - PLATE_D / 2;   // plate front sits just behind the rails
const FRONT = PLATE_Z + PLATE_D / 2;
const backGeo = new THREE.PlaneGeometry(PLATE_W, PLATE_H);
const hingeGeo = new THREE.CylinderGeometry(0.06, 0.06, LH * 0.55, 16); // spring hinge between links
const FACE_W = 0.84, FACE_H = PLATE_H - 0.05;
const bezelGeo = new THREE.PlaneGeometry(FACE_W + 0.04, FACE_H + 0.04);
const faceGeo = new THREE.PlaneGeometry(FACE_W, FACE_H);
const TEX_W = 320, TEX_H = Math.round((320 * FACE_H) / FACE_W);

// Real charm photos, turned into a 3D charm face.
// A plain link looks the same all along each row (rails and plate are horizontal bands), so each row's most
// common colour is its bare metal and whatever differs from it is the decoration. With that mask:
//  - on the rails the bare metal is cut away, so the live 3D mirror rails show through and the decoration
//    overlaps them like the real thing (detection is reliable there: rails are clean bands)
//  - on the plate the photo stays, but the bare plate is shaded as live metal and the decoration gets
//    its own finish (metal outlines shine, enamel stays glossy colour).
//    Where the mask is wrong (pale enamel looks like metal) only the shading changes, nothing disappears.
//  - the decoration is raised for real: a finely divided surface pushed up by a height map (displacement),
//    so at an angle you see it stand off the link, with side walls, and it casts a shadow.
const photoGeo = new THREE.PlaneGeometry(LW * 0.995, LH, 1, 1);
const raisedGeo = new THREE.PlaneGeometry(LW * 0.995, LH, 200, 180);
const RAISE = 0.075; // decoration height: ~0.75 mm on a 10 mm link
const PH_W = 480, PH_H = Math.round((480 * LH) / LW);
const photoCache = new Map();

function boxBlur(src, w, h, r, passes = 2) {
  let a = Float32Array.from(src), b = new Float32Array(a.length);
  for (let p = 0; p < passes; p++) {
    for (let y = 0; y < h; y++) {                      // horizontal
      let acc = 0; const row = y * w;
      for (let x = -r; x <= r; x++) acc += a[row + Math.min(w - 1, Math.max(0, x))];
      for (let x = 0; x < w; x++) {
        b[row + x] = acc / (2 * r + 1);
        acc += a[row + Math.min(w - 1, x + r + 1)] - a[row + Math.max(0, x - r)];
      }
    }
    for (let x = 0; x < w; x++) {                      // vertical
      let acc = 0;
      for (let y = -r; y <= r; y++) acc += b[Math.min(h - 1, Math.max(0, y)) * w + x];
      for (let y = 0; y < h; y++) {
        a[y * w + x] = acc / (2 * r + 1);
        acc += b[Math.min(h - 1, y + r + 1) * w + x] - b[Math.max(0, y - r) * w + x];
      }
    }
  }
  return a;
}

function canvasTex(c, srgb) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function photoMaps(src, face) {
  const key = `${src}|${face}`;
  if (photoCache.has(key)) return photoCache.get(key);
  const mk = () => { const c = document.createElement("canvas"); c.width = PH_W; c.height = PH_H; return c; };
  const cColor = mk(), cNormal = mk(), cMetal = mk(), cShadow = mk(), cHeight = mk();
  const maps = { map: canvasTex(cColor, true), normal: canvasTex(cNormal), metal: canvasTex(cMetal), shadow: canvasTex(cShadow), height: canvasTex(cHeight) };
  const img = new Image();
  img.onload = () => {
    const W = PH_W, H = PH_H, N = W * H;
    const g = cColor.getContext("2d", { willReadFrequently: true });
    const [x, y, w, h] = face || [0, 0, 1, 1];
    g.drawImage(img, x * img.naturalWidth, y * img.naturalHeight, w * img.naturalWidth, h * img.naturalHeight, 0, 0, W, H);
    const im = g.getImageData(0, 0, W, H), d = im.data;

    // Bare-metal colour of each row: its most common colour (the decoration is many colours, the metal one),
    // smoothed between rows.
    const ref = new Float32Array(H * 3), bins = new Uint16Array(4096), sums = new Float32Array(4096 * 3);
    for (let yy = 0; yy < H; yy++) {
      bins.fill(0); sums.fill(0);
      let best = 0;
      for (let xx = 0; xx < W; xx++) {
        const k = (yy * W + xx) * 4, bin = ((d[k] >> 4) << 8) | ((d[k + 1] >> 4) << 4) | (d[k + 2] >> 4);
        bins[bin]++; sums[bin * 3] += d[k]; sums[bin * 3 + 1] += d[k + 1]; sums[bin * 3 + 2] += d[k + 2];
        if (bins[bin] > bins[best]) best = bin;
      }
      for (let ch = 0; ch < 3; ch++) ref[yy * 3 + ch] = sums[best * 3 + ch] / bins[best];
    }
    const refS = new Float32Array(H * 3);
    for (let yy = 0; yy < H; yy++) for (let ch = 0; ch < 3; ch++) {
      let acc = 0, n = 0;
      for (let k = -2; k <= 2; k++) { const r = yy + k; if (r >= 0 && r < H) { acc += ref[r * 3 + ch]; n++; } }
      refS[yy * 3 + ch] = acc / n;
    }

    // Decoration mask: how far each pixel is from its row's bare metal.
    const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    let alpha = new Float32Array(N);
    for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) {
      const i = yy * W + xx, k = i * 4;
      const dr = d[k] - refS[yy * 3], dg = d[k + 1] - refS[yy * 3 + 1], db = d[k + 2] - refS[yy * 3 + 2];
      alpha[i] = smooth(26, 52, Math.sqrt(dr * dr + dg * dg + db * db));
    }
    // Clean up: an opening (shrink, then grow back) wipes thin lines left by the rails' and plate's edges
    // and specks, while the decoration keeps its shape and soft edge.
    const solid = new Float32Array(N);
    for (let i = 0; i < N; i++) solid[i] = alpha[i] > 0.5 ? 1 : 0;
    const shrunk = boxBlur(solid, W, H, 3, 1);
    for (let i = 0; i < N; i++) shrunk[i] = shrunk[i] > 0.97 ? 1 : 0;
    const grown = boxBlur(shrunk, W, H, 4, 1);
    for (let i = 0; i < N; i++) alpha[i] *= smooth(0.0, 0.12, grown[i]);
    const deco = Float32Array.from(alpha);
    // The plate band (between the rails) stays solid.
    const railFrac = RAIL_H / LH - 0.003;
    for (let yy = Math.round(H * railFrac); yy < H * (1 - railFrac); yy++)
      for (let xx = Math.round(W * 0.06); xx < W * 0.94; xx++) alpha[yy * W + xx] = 1;
    // The photo's rail ends (rounded corners) never belong to the decoration.
    for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) {
      const e = Math.min(xx, W - 1 - xx) / W;
      if (e < 0.075) { const i = yy * W + xx; alpha[i] *= smooth(0.05, 0.075, e); deco[i] = Math.min(deco[i], alpha[i]); }
    }

    // Height: domed from the edges in, plus a little texture from the photo's own shading.
    const lum = new Float32Array(N);
    for (let i = 0; i < N; i++) lum[i] = (0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2]) / 255;
    // Height: a flat-topped piece with steep, slightly rounded sides, gently domed in the middle,
    // plus a little texture from the photo's own shading (facets of crystals, ridges of enamel).
    const wall = boxBlur(deco, W, H, 2, 2);
    const dome = boxBlur(deco, W, H, 12, 2);
    const detail = boxBlur(lum, W, H, 1, 1);
    const height = new Float32Array(N);
    // Near the link ends the height ramps down gently, so enamel that fills the whole plate has no smeared wall there.
    for (let i = 0; i < N; i++) {
      const e = Math.min(i % W, W - 1 - (i % W)) / W;
      height[i] = Math.min(1, wall[i] * (0.72 + 0.28 * dome[i]) + (detail[i] - 0.5) * deco[i] * 0.05) * smooth(0.06, 0.16, e);
    }
    const hI = cHeight.getContext("2d").createImageData(W, H), hd = hI.data;

    const nI = cNormal.getContext("2d").createImageData(W, H), nd = nI.data;
    const mI = cMetal.getContext("2d").createImageData(W, H), md = mI.data;
    const sI = cShadow.getContext("2d").createImageData(W, H), sd = sI.data;
    const shadow = boxBlur(deco, W, H, 6, 2);
    const S = 14; // shading strength of the relief
    for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) {
      const i = yy * W + xx, k = i * 4;
      const hx = height[yy * W + Math.min(W - 1, xx + 1)] - height[yy * W + Math.max(0, xx - 1)];
      const hy = height[Math.max(0, yy - 1) * W + xx] - height[Math.min(H - 1, yy + 1) * W + xx]; // image rows go down, texture v goes up
      let nx = -hx * S, ny = -hy * S, nz = 1;
      const len = Math.hypot(nx, ny, nz); nx /= len; ny /= len; nz /= len;
      nd[k] = (nx * 0.5 + 0.5) * 255; nd[k + 1] = (ny * 0.5 + 0.5) * 255; nd[k + 2] = (nz * 0.5 + 0.5) * 255; nd[k + 3] = 255;

      // Metal outlines: grey or gold, not too dark or too white. Enamel: saturated colour, or white.
      const r = d[k] / 255, gg = d[k + 1] / 255, b = d[k + 2] / 255;
      const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), sat = mx ? (mx - mn) / mx : 0;
      const golden = r > gg && gg > b && sat > 0.25 && sat < 0.62 && (r - gg) < 0.22;
      const metal = (sat < 0.12 && mx > 0.3 && mx < 0.86) || golden ? 1 : 0;
      // G = roughness, B = metalness. Bare plate: satin metal. Decoration: shiny metal outlines or glossy enamel.
      if (deco[i] < 0.5) { md[k + 1] = 105; md[k + 2] = 255; }
      else { md[k + 1] = metal ? 70 : 60; md[k + 2] = metal ? 255 : 0; }
      md[k] = 0; md[k + 3] = 255;

      const sv = shadow[i] * 255;
      sd[k] = sd[k + 1] = sd[k + 2] = sv; sd[k + 3] = 255;
      hd[k] = hd[k + 1] = hd[k + 2] = Math.max(0, height[i]) * 255; hd[k + 3] = 255;

      // Contact shadow baked into the plate around the decoration.
      if (deco[i] < 0.5) { const o = 1 - 0.38 * shadow[i]; d[k] *= o; d[k + 1] *= o; d[k + 2] *= o; }

      d[k + 3] = alpha[i] * 255;
    }
    g.putImageData(im, 0, 0);
    cNormal.getContext("2d").putImageData(nI, 0, 0);
    cMetal.getContext("2d").putImageData(mI, 0, 0);
    cShadow.getContext("2d").putImageData(sI, 0, 0);
    cHeight.getContext("2d").putImageData(hI, 0, 0);
    Object.values(maps).forEach((t) => (t.needsUpdate = true));
  };
  img.src = src;
  photoCache.set(key, maps);
  return maps;
}

// Engraving on the inside of every link, like the real bracelet.
let engraveTex = null;
function engraving() {
  if (engraveTex) return engraveTex;
  const c = document.createElement("canvas");
  c.width = 320; c.height = Math.round((320 * PLATE_H) / PLATE_W);
  const g = c.getContext("2d");
  g.fillStyle = "#ececec"; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = "#8d8d8d"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "600 46px Montserrat, Arial, sans-serif"; g.fillText("ITALY", c.width / 2, c.height * 0.36);
  g.font = "500 30px Montserrat, Arial, sans-serif"; g.fillText("Stainless Steel", c.width / 2, c.height * 0.7);
  engraveTex = new THREE.CanvasTexture(c);
  engraveTex.colorSpace = THREE.SRGBColorSpace;
  return engraveTex;
}

// Enamel textures from the same SVG art the store uses.
const texCache = new Map();
function faceTexture(design, color) {
  const key = `${design}|${color}`;
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement("canvas");
  c.width = TEX_W; c.height = TEX_H;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const img = new Image();
  img.onload = () => { c.getContext("2d").drawImage(img, 0, 0, TEX_W, TEX_H); tex.needsUpdate = true; };
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(Charms.svg(design, color, "face", FACE_W / FACE_H));
  texCache.set(key, tex);
  return tex;
}

// Virtual photo studio for the metal to reflect: dark walls + bright softboxes.
// The contrast between them is what makes polished steel look like steel.
function studioScene() {
  const sc = new THREE.Scene();
  sc.background = new THREE.Color(0x1c1c1e);
  const light = (w, h, power, x, y, z) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1).multiplyScalar(power), side: THREE.DoubleSide })
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    sc.add(m);
  };
  light(10, 5, 5, 0, 8, 1);        // big softbox overhead
  light(2.2, 7, 3.5, -7, 2, 2);     // tall strip light, left
  light(2.2, 7, 3.5, 7, 2, -2);     // tall strip light, right
  light(14, 3, 2.8, 0, 2, 8);     // thin strip behind the camera: highlight band across the faces
  light(4, 4, 1.4, -3, 3, -8);      // fill from the back
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.55, 0.56) })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -4;
  sc.add(floor);
  return sc;
}

function shadowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(64, 64, 10, 64, 64, 64);
  grad.addColorStop(0, "rgba(0,0,0,.55)");
  grad.addColorStop(0.55, "rgba(0,0,0,.22)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function create(stage, { links: N = 18, onPick, onZoom, zoom: zoomable = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.domElement.className = "bld-canvas";
  stage.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(studioScene(), 0.015).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 1;
  const sun = new THREE.DirectionalLight(0xffffff, 0.9);
  sun.position.set(2, 8, 6);
  scene.add(sun);

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200);
  const R = (N * LW * GAP) / (2 * Math.PI);
  const spin = new THREE.Group();
  scene.add(spin);

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false, opacity: 0.8 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -LH / 2 - 0.02;
  scene.add(shadow);

  // Links
  const pickables = [];
  const links = Array.from({ length: N }, (_, i) => {
    const k = i - (N - 1) / 2;
    const phi = (k * 2 * Math.PI) / N;
    const group = new THREE.Group();
    const railMat = new THREE.MeshPhysicalMaterial({ metalness: 1, roughness: 0.05, color: METAL.plata });
    const plateMat = new THREE.MeshPhysicalMaterial({ metalness: 1, roughness: 0.42, anisotropy: 0.5, color: METAL.plata });
    const coreMat = new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.4, color: 0x888888 });
    const backMat = new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.28, color: METAL.plata, map: engraving() });
    const bezelMat = new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.45, color: 0x888888 });
    const faceMat = new THREE.MeshPhysicalMaterial({ roughness: 0.35, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06 });
    const railTop = new THREE.Mesh(railGeo, railMat);
    const railBot = new THREE.Mesh(railGeo, railMat);
    railTop.position.y = LH / 2 - RAIL_H / 2;
    railBot.position.y = -LH / 2 + RAIL_H / 2;
    const core = new THREE.Mesh(coreGeo, coreMat);
    const plate = new THREE.Mesh(plateGeo, plateMat);
    plate.position.z = PLATE_Z;
    const back = new THREE.Mesh(backGeo, backMat);
    back.position.z = -LD * 0.45 - 0.002;
    back.rotation.y = Math.PI;
    const hinge = new THREE.Mesh(hingeGeo, coreMat);
    hinge.position.set(LW / 2, 0, -LD * 0.1);
    const bezel = new THREE.Mesh(bezelGeo, bezelMat);
    bezel.position.z = FRONT + 0.002;
    const face = new THREE.Mesh(faceGeo, faceMat);
    face.position.z = FRONT + 0.004;
    // Charm decoration cut out of the product photo: raised just above the rails, glossy enamel, shiny outlines,
    // with a soft shadow on the plate below. A touch of self-light keeps the photo's colours true.
    const photoMat = new THREE.MeshPhysicalMaterial({
      transparent: true, alphaTest: 0.04, roughness: 1, metalness: 1,
      normalScale: new THREE.Vector2(1, 1), clearcoat: 1, clearcoatRoughness: 0.07, displacementScale: RAISE,
      emissive: 0xffffff, emissiveIntensity: 0.14,
    });
    const photo = new THREE.Mesh(raisedGeo, photoMat);
    photo.position.z = LD / 2 + 0.004;
    photo.visible = false;
    const photoShadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.5, depthWrite: false });
    const photoShadow = new THREE.Mesh(photoGeo, photoShadowMat);
    photoShadow.position.set(0.012, -0.03, LD / 2 + 0.001);
    photoShadow.visible = false;
    group.add(railTop, railBot, core, plate, back, hinge, bezel, face, photoShadow, photo);
    [railTop, railBot, core, plate, back, bezel, face, photo].forEach((m) => { m.userData.i = i; pickables.push(m); });
    spin.add(group);
    return {
      group, railMat, plateMat, coreMat, backMat, bezelMat, faceMat, photoMat, photoShadowMat, bezel, face, photo, photoShadow, design: null,
      ringPos: new THREE.Vector3(R * Math.sin(phi), 0, R * Math.cos(phi)),
      ringQuat: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, phi, 0)),
      flatPos: new THREE.Vector3(k * LW * GAP, 0, 0),
      flatQuat: new THREE.Quaternion(),
    };
  });

  // State
  let mode = "ring", t = 0, from = 0, to = 0, morphStart = 0;
  let angle = -0.15, angleFrom = 0, angleTo = 0;
  let pauseUntil = 0, last = 0, visible = true;
  // Zoom: 0 = whole bracelet, 1 = close-up on the front link. focusX = which link, in the straight view.
  let zoom = 0, zoomTo = 0, focusX = 0, focusXTo = 0, angleTarget = null;
  const FLAT_MAX = ((N - 1) / 2) * LW * GAP;
  const MORPH_MS = 950;

  function fitDistance(w, h, aspect) {
    const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    return Math.max(h, w / aspect) / (2 * tan);
  }
  function placeCamera(e) {
    const aspect = camera.aspect;
    const elRing = THREE.MathUtils.degToRad(16), elFlat = THREE.MathUtils.degToRad(20);
    const el = lerp(elRing, elFlat, e);
    const dRing = fitDistance(2 * R + LD, 2 * R * Math.sin(elRing) + LH * Math.cos(elRing) + LD, aspect) * 1.05 + R * 0.55;
    const dFlat = fitDistance(N * LW * GAP, LH * 1.6, aspect) * 1.03;
    const d = lerp(dRing, dFlat, e);
    // Close-up: about two links across, looking almost straight at the front link.
    const z = ease(zoom);
    const elC = THREE.MathUtils.degToRad(9);
    const dC = fitDistance(LW * 2.3, LH * 2.2, aspect);
    const tx = lerp(0, focusX, e), tz = lerp(R + LD / 2, 0, e);
    camera.position.set(
      lerp(0, tx, z),
      lerp(d * Math.sin(el), 0.16 + dC * Math.sin(elC), z),
      lerp(d * Math.cos(el), tz + dC * Math.cos(elC), z)
    );
    camera.lookAt(lerp(0, tx, z), lerp(lerp(-0.22, 0, e), 0.16, z), lerp(0, tz, z)); // close-up sits above the bottom bar
  }

  function pose(e) {
    links.forEach((l) => {
      l.group.position.lerpVectors(l.ringPos, l.flatPos, e);
      l.group.quaternion.slerpQuaternions(l.ringQuat, l.flatQuat, e);
    });
    const sRing = 2 * R * 1.55, sFlatX = N * LW * GAP * 1.08;
    shadow.scale.set(lerp(sRing, sFlatX, e), lerp(sRing, 1.4, e), 1);
    shadow.position.z = 0;
  }

  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(stage);
  const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting));
  io.observe(stage);
  resize();

  function frame(now) {
    if (!stage.isConnected) return dispose();
    requestAnimationFrame(frame);
    const dt = last ? Math.min(50, now - last) : 0;
    last = now;
    if (!visible) return;

    if (from !== to) {
      const p = Math.min(1, (now - morphStart) / MORPH_MS);
      t = lerp(from, to, p);
      angle = lerp(angleFrom, angleTo, ease(p));
      if (p >= 1) from = to;
    } else if (angleTarget !== null) {
      angle += (angleTarget - angle) * Math.min(1, dt * 0.006);
    } else if (mode === "ring" && !dragging && now > pauseUntil && !reduceMotion && zoomTo < 0.05) {
      angle += dt * 0.00025;
    }
    const k = Math.min(1, dt * 0.007);
    zoom += (zoomTo - zoom) * k;
    focusX += (focusXTo - focusX) * k;
    const e = ease(t);
    pose(e);
    spin.rotation.y = angle;
    placeCamera(e);
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);

  // Drag to rotate (or slide, when zoomed into the straight view), pinch or wheel to zoom, click to pick.
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let dragging = false, downX = 0, lastX = 0, moved = false;
  const touches = new Map();
  let pinchDist = 0;
  function setZoom(v) {
    zoomTo = Math.min(1, Math.max(0, v));
    if (zoomTo < 0.02) { angleTarget = null; focusXTo = 0; pauseUntil = performance.now() + 1500; }
    if (onZoom) onZoom(zoomTo);
  }
  function hit(ev) {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const h = ray.intersectObjects(pickables, false)[0];
    return h ? h.object.userData.i : -1;
  }
  const cv = renderer.domElement;
  cv.addEventListener("pointerdown", (ev) => {
    touches.set(ev.pointerId, ev);
    if (touches.size === 2) {
      const [a, b] = [...touches.values()];
      pinchDist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      moved = true;
      return;
    }
    dragging = true; moved = false; downX = lastX = ev.clientX;
    cv.setPointerCapture(ev.pointerId);
  });
  cv.addEventListener("pointermove", (ev) => {
    if (touches.has(ev.pointerId)) touches.set(ev.pointerId, ev);
    if (touches.size === 2 && zoomable) {
      const [a, b] = [...touches.values()];
      const dist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      setZoom(zoomTo + (dist - pinchDist) * 0.005);
      pinchDist = dist;
      return;
    }
    if (dragging) {
      if (Math.abs(ev.clientX - downX) > 5) moved = true;
      const dx = ev.clientX - lastX;
      if (from === to && mode === "ring") {
        angle += dx * 0.012 * (1 - 0.65 * zoom); angleTarget = null; pauseUntil = performance.now() + 2500;
      } else if (from === to && mode === "flat" && zoom > 0.05) {
        const span = lerp(N * LW * GAP, LW * 2.3, zoom);
        focusXTo = Math.min(FLAT_MAX, Math.max(-FLAT_MAX, focusXTo - (dx / cv.clientWidth) * span));
      }
      lastX = ev.clientX;
      return;
    }
    cv.style.cursor = hit(ev) >= 0 ? "pointer" : mode === "ring" ? "grab" : "default";
  });
  const up = (ev) => {
    touches.delete(ev.pointerId);
    if (!dragging) return;
    dragging = false;
    if (!moved && ev.type === "pointerup") {
      const i = hit(ev);
      if (i >= 0 && onPick) onPick(i);
    }
  };
  cv.addEventListener("pointerup", up);
  cv.addEventListener("pointercancel", up);
  if (zoomable) {
    cv.addEventListener("wheel", (ev) => { ev.preventDefault(); setZoom(zoomTo - ev.deltaY * 0.0016); }, { passive: false });
  }

  // Turn the bracelet so link i is in front and move in close.
  function focus(i) {
    const k = i - (N - 1) / 2;
    const phi = (k * 2 * Math.PI) / N;
    const tgt = -phi;
    angleTarget = tgt + Math.round((angle - tgt) / (2 * Math.PI)) * 2 * Math.PI;
    focusXTo = k * LW * GAP;
    setZoom(1);
  }
  function zoomBy(d) { angleTarget = null; setZoom(zoomTo + d); }
  function resetView() { setZoom(0); }

  function setMode(m, instant) {
    if (m === mode && !instant) return;
    mode = m;
    angleFrom = angle;
    angleTo = Math.round(angle / (2 * Math.PI)) * 2 * Math.PI; // unroll from the front
    from = t;
    to = m === "flat" ? 1 : 0;
    morphStart = performance.now();
    if (instant) { t = from = to; angle = angleTo; }
    if (angleTarget !== null) angleTarget = angleTo + (angleTarget - Math.round(angleTarget / (2 * Math.PI)) * 2 * Math.PI);
  }

  function update(slots, metal, target) {
    links.forEach((l, i) => {
      const s = slots[i];
      const m = METAL[s ? s.color : metal] ?? METAL.plata;
      l.railMat.color.setHex(m);
      l.plateMat.color.setHex(m);
      l.backMat.color.setHex(m);
      l.coreMat.color.setHex(m).multiplyScalar(0.55);
      l.bezelMat.color.setHex(m).multiplyScalar(0.62);
      const isPhoto = !!(s && s.img);
      l.photo.visible = l.photoShadow.visible = isPhoto;
      l.bezel.visible = l.face.visible = !!s && !isPhoto;
      const key = s ? (isPhoto ? `${s.img}|${s.face}` : `${s.design}|${s.color}`) : null;
      if (key && key !== l.design) {
        if (isPhoto) {
          const m = photoMaps(s.img, s.face);
          Object.assign(l.photoMat, { map: m.map, emissiveMap: m.map, normalMap: m.normal, roughnessMap: m.metal, metalnessMap: m.metal, displacementMap: m.height });
          l.photoShadowMat.alphaMap = m.shadow;
          l.photoMat.needsUpdate = l.photoShadowMat.needsUpdate = true;
        } else { l.faceMat.map = faceTexture(s.design, s.color); l.faceMat.needsUpdate = true; }
      }
      l.design = key;
      for (const mat of [l.railMat, l.plateMat]) {
        mat.emissive.setHex(target === i ? 0x7b1e2b : 0x000000);
        mat.emissiveIntensity = target === i ? 0.55 : 0;
      }
    });
  }

  function dispose() {
    ro.disconnect(); io.disconnect();
    links.forEach((l) => { [l.railMat, l.plateMat, l.coreMat, l.backMat, l.bezelMat, l.faceMat, l.photoMat, l.photoShadowMat].forEach((m) => m.dispose()); });
    envTex.dispose(); pmrem.dispose(); renderer.dispose();
  }

  return { setMode, update, focus, zoomBy, resetView };
}

// Only offer the 3D version when WebGL works on this device.
try {
  const c = document.createElement("canvas");
  if (c.getContext("webgl2") || c.getContext("webgl")) {
    window.Bracelet3D = { create };
    window.dispatchEvent(new Event("bracelet3d:ready"));
  }
} catch (e) { /* keep the CSS version */ }
