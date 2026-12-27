// Bull Run in 3D. Bundled with three.js into /bullrun-3d.js (see _build/objects/README.md).
// The game itself still runs in the page: this layer reads where the bulls, bear and candles are on every frame and draws
// real models in the same place. If WebGL is missing or too slow it steps aside and the drawn version shows instead.
import { WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, InstancedMesh, BufferGeometry, BufferAttribute, PlaneGeometry, ConeGeometry, CylinderGeometry, BoxGeometry, IcosahedronGeometry, CircleGeometry, MeshStandardMaterial, MeshLambertMaterial, MeshBasicMaterial, DirectionalLight, HemisphereLight, Fog, Color, Object3D, CanvasTexture, PMREMGenerator, SphereGeometry, BackSide, ACESFilmicToneMapping, SRGBColorSpace, PCFShadowMap, Vector3, DoubleSide } from "three";
import MODELS from "./models.json";

const still = matchMedia("(prefers-reduced-motion: reduce)").matches, FORCE = /[?&]3d=1/.test(location.search);
const FOV = 30, TAN = Math.tan(FOV * Math.PI / 360);
let R, scene, cam, land, bw = null, mode = "", W = 0, H = 0, D = 0, env, sun, coins, raf = 0, last = 0, n = 0, t0 = 0, t1 = 0, dpr = 1, off = false, mx = 0, key = "", lvl = 0, tk = 0;
const QUAL = [1.5, 1.2, 1, .8], PIX = 2.3e6; // sharpness steps, and the most pixels it may ever draw
const actors = new Map(), bars = new Map(), $ = (s, e) => (e || document).querySelector(s);

/* ---------- small helpers ---------- */
function rng(a) { return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const G = []; { const r = rng(77); for (let i = 0; i < 4096; i++) G.push(r() * 2 - 1); }
function noise(x, y) { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, f = t => t * t * (3 - 2 * t), g = (a, b) => G[((a & 63) + (b & 63) * 64)]; const a = f(u), b = f(v); return (g(X, Y) * (1 - a) + g(X + 1, Y) * a) * (1 - b) + (g(X, Y + 1) * (1 - a) + g(X + 1, Y + 1) * a) * b; }
function fbm(x, y, n) { let s = 0, a = .5; for (let i = 0; i < n; i++) { s += a * noise(x, y); x = x * 2.03 + 7.1; y = y * 2.03 + 3.7; a *= .5; } return s; }
function ridge(x, y) { let s = 0, a = .55; for (let i = 0; i < 4; i++) { s += a * (1 - Math.abs(noise(x, y))); x = x * 2.1 + 5.3; y = y * 2.1 + 1.9; a *= .5; } return s; }
const dark = () => document.documentElement.dataset.theme === "dark";
const PAL = {
  day: { fog: "#c9dbe6", sun: "#ffe2b0", sunI: 4.6, sky: "#a9cdf2", gnd: "#4d6350", hemi: .72, grass: "#6c9a45", grass2: "#2f6b41", rock: "#86807c", rock2: "#4c5868", far: "#6f93b8", snow: "#ffffff", tree: ["#1f5a40", "#174a39", "#2f6b42"], cloud: "#ffffff", exp: .92 },
  night: { fog: "#33507c", sun: "#bcd0ff", sunI: 1.9, sky: "#5f80b8", gnd: "#16253a", hemi: .8, grass: "#2f5a50", grass2: "#1c3d3e", rock: "#5b6880", rock2: "#34435c", far: "#2f4c7c", snow: "#dfe9ff", tree: ["#1b3f41", "#15343a", "#234b47"], cloud: "#6f86b0", exp: 1.0 }
};
const pal = () => PAL[dark() ? "night" : "day"];

/* ---------- renderer ---------- */
function boot() {
  const c = document.createElement("canvas"); c.className = "bw-3d"; c.setAttribute("aria-hidden", "true");
  try { R = new WebGLRenderer({ canvas: c, alpha: true, antialias: true, powerPreference: "high-performance", failIfMajorPerformanceCaveat: !FORCE }); } catch (e) { return false; }
  R.outputColorSpace = SRGBColorSpace; R.toneMapping = ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = PCFShadowMap;
  c.addEventListener("webglcontextlost", e => { e.preventDefault(); stop(true); });
  scene = new Scene(); cam = new PerspectiveCamera(FOV, 1, 10, 30000); try { lvl = Math.min(3, parseInt(localStorage.getItem("bxt-3d-level")) || 0); } catch (e) {}
  // a soft studio around the models, so the metal has something to reflect
  const pm = new PMREMGenerator(R), rs = new Scene(), room = new Mesh(new SphereGeometry(10, 24, 16), new MeshBasicMaterial({ side: BackSide, vertexColors: true })), p = room.geometry.attributes.position, col = [];
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 10, k = Math.max(0, Math.min(1, y * .5 + .5)), s = .25 + k * k * 1.15; col.push(s * (1.02 - k * .06), s * .98, s * (.86 + k * .2)); }
  room.geometry.setAttribute("color", new BufferAttribute(new Float32Array(col), 3)); rs.add(room);
  for (const [x, y, z, w, h, i] of [[-5, 6, 5, 5, 3, 9], [6, 3, 4, 2, 5, 4], [0, 8, -4, 8, 2, 5]]) { const q = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(i, i * .96, i * .88), side: DoubleSide })); q.position.set(x, y, z); q.lookAt(0, 0, 0); rs.add(q); }
  env = pm.fromScene(rs, .03).texture; scene.environment = env; scene.environmentIntensity = .62;
  sun = new DirectionalLight("#fff", 3); scene.add(sun, sun.target); scene.userData.hemi = new HemisphereLight("#fff", "#888", 1); scene.add(scene.userData.hemi);
  addEventListener("pointermove", e => { if (e.pointerType === "mouse") mx = e.clientX / innerWidth - .5; }, { passive: true });
  addEventListener("themechange", () => { key = ""; }); document.addEventListener("visibilitychange", () => { if (!document.hidden) go(); });
  return true;
}

/* ---------- the animals ---------- */
let PARTS = null;
function parts() {
  if (PARTS) return PARTS; const bin = Uint8Array.from(atob(MODELS.b), c => c.charCodeAt(0)), dv = new DataView(bin.buffer); let o = 0; PARTS = {};
  for (const k in MODELS.m) PARTS[k] = MODELS.m[k].map(([g, m, piv, nv, nt]) => {
    const P = new Float32Array(nt * 9), V = []; for (let i = 0; i < nv; i++, o += 6) V.push([dv.getInt16(o, true) * 3 / 32767, dv.getInt16(o + 2, true) * 3 / 32767, dv.getInt16(o + 4, true) * 3 / 32767]);
    for (let i = 0; i < nt * 3; i++, o += 2) { const v = V[dv.getUint16(o, true)]; P[i * 3] = v[0] - piv[0]; P[i * 3 + 1] = v[2] - piv[2]; P[i * 3 + 2] = -(v[1] - piv[1]); }
    const geo = new BufferGeometry(); geo.setAttribute("position", new BufferAttribute(P, 3)); geo.computeVertexNormals(); return { g, m, piv: [piv[0], piv[2], -piv[1]], geo };
  });
  return PARTS;
}
const COATS = { me: ["#7d4520", .5, .42], slate: ["#5b7797", .5, .38], cream: ["#d8bd8a", .35, .42], russet: ["#a8482a", .5, .36], moss: ["#5f8350", .45, .4], ink: ["#3a3c48", .6, .34], sand: ["#c08a3e", .6, .34], plum: ["#8a4a5c", .5, .38], bear: ["#4b4249", .5, .42] };
const MATS = {};
function mat(m, coat) {
  const k = m === "hide" || m === "fur" ? coat : m; if (MATS[k]) return MATS[k];
  const [c, met, r] = COATS[k] || { horn: ["#ecc873", .85, .24], dark: ["#1d1614", .4, .4], eye: ["#0a0707", .1, .06], gold: ["#ffc53d", 1, .18], tan: ["#9b8274", .3, .5], red: ["#8a2f2a", .1, .5] }[k];
  return MATS[k] = new MeshStandardMaterial({ color: c, metalness: met, roughness: r });
}
function beast(kind, coat) {
  const g = new Group(), J = {}; g.userData = { J, run: 0, t: Math.random() * 9, yaw: 0 };
  for (const p of parts()[kind]) {
    let j = J[p.g]; if (!j) { j = J[p.g] = new Group(); j.position.set(...p.piv); g.add(j); }
    const q = new Mesh(p.geo, mat(p.m, coat)); if (p.piv[0] !== j.position.x || p.piv[1] !== j.position.y || p.piv[2] !== j.position.z) q.position.set(p.piv[0] - j.position.x, p.piv[1] - j.position.y, p.piv[2] - j.position.z); j.add(q);
  }
  const sh = new Mesh(new CircleGeometry(1, 28), new MeshBasicMaterial({ map: blob(), transparent: true, depthWrite: false, opacity: .5 })); sh.scale.set(1.75, .3, 1); sh.position.set(0, .0, -.75); const w = new Group(); w.add(g, sh); w.userData = { g, sh, kind }; return w;
}
let blobT; function blob() { if (blobT) return blobT; const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, "rgba(6,16,26,1)"); g.addColorStop(.55, "rgba(6,16,26,.5)"); g.addColorStop(1, "rgba(6,16,26,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return blobT = new CanvasTexture(c); }

/* ---------- the land ---------- */
// a matt surface with a little soft light of its own, standing in for the studio reflections (which cost far more to draw)
function matt(o) { const m = new MeshLambertMaterial(o); m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * " + (dark() ? "vec3(.40,.44,.52)" : "vec3(.27,.28,.29)") + ";"); }; m.customProgramCacheKey = () => "matt" + dark(); return m; }
function coat(o) { o.castShadow = o.receiveShadow = true; return o; }
function build() {
  if (land) { scene.remove(land); land.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.dispose) o.material.dispose(); }); }
  land = new Group(); scene.add(land); const p = pal(), S = H, pen = mode === "pen", r = rng(12), wide = W / H, C = k => new Color(p[k]);
  scene.fog = new Fog(p.fog, S * (pen ? 3.4 : 4.2), S * (pen ? 12 : 13.5)); sun.color.set(p.sun); sun.intensity = p.sunI; scene.userData.hemi.color.set(p.sky); scene.userData.hemi.groundColor.set(p.gnd); scene.userData.hemi.intensity = p.hemi; R.toneMappingExposure = p.exp;
  const base = -S * (pen ? .5 : .3), px = S * (wide > 1 ? .52 * wide : .18), pz = -S * 3.1, PH = S * (wide > 1 ? 1.5 : 1.25), PR = S * (wide > 1 ? 1.8 : 1.5);
  // height of the ground at any point (0 = eye level at the bottom of the climb)
  const hgt = (x, z) => {
    const u = x / S, v = z / S, dist = Math.hypot(x - px, (z - pz) * 1.05) / PR; let h = base + fbm(u * .9 + 3, v * .9, 3) * S * .16;
    if (pen) h = base + (v < 0 ? -v * S * .185 : 0) + fbm(u * 2, v * 2, 2) * S * .012 * Math.min(1, -v * 2);
    const far = Math.max(0, (-v - 4.6) / 3); h += far * S * (.35 + ridge(u * .55 + 9, v * .55) * 1.05) * Math.min(1, far * 1.6) * (pen ? .6 : .8);
    if (!pen && dist < 1) { const e = Math.pow(1 - dist, 1.34), a = Math.atan2(z - pz, x - px); h = Math.max(h, base + PH * e * (.74 + .34 * ridge(u * 2.1, v * 2.1)) + PH * .06 * Math.sin(a * 5 + dist * 7) * e); if (dist < .1) h += PH * .1 * (1 - dist / .1); }
    return h;
  };
  const sx = innerWidth < 900 ? 84 : 132, sz = innerWidth < 900 ? 78 : 104, tw = S * (wide > 1 ? 9.5 : 6.5), td = S * 10.4, g = new PlaneGeometry(tw, td, sx, sz); g.rotateX(-Math.PI / 2); const q = g.attributes.position, jx = tw / sx * .33, jz = td / sz * .33;
  for (let i = 0; i < q.count; i++) { const x = q.getX(i) + (r() - .5) * 2 * jx, z = q.getZ(i) - td / 2 + S * 1.35 + (r() - .5) * 2 * jz; q.setXYZ(i, x, hgt(x, z), z); }
  const f = g.toNonIndexed(); g.dispose(); f.computeVertexNormals(); const v = f.attributes.position, nn = f.attributes.normal, cols = new Float32Array(v.count * 3), c = new Color(), gr = C("grass"), g2 = C("grass2"), ro = C("rock"), r2 = C("rock2"), sn = C("snow"), fa = C("far");
  for (let i = 0; i < v.count; i += 3) {
    const y = (v.getY(i) + v.getY(i + 1) + v.getY(i + 2)) / 3, x = v.getX(i), z = v.getZ(i), up = nn.getY(i), k = (y - base) / S, j = r();
    c.copy(gr).lerp(g2, Math.min(1, Math.max(0, .5 + fbm(x / S * 2, z / S * 2, 2) * 1.6 + j * .18)));
    const rk = Math.max(0, Math.min(1, (k - .17) / .13 + (up < .72 && k > .1 ? .5 : 0))); if (!pen || z < -S * 4.6) { const fz = Math.max(0, Math.min(1, (-z / S - 4.3) / 1.2)); c.lerp(ro.clone().lerp(r2, Math.max(0, Math.min(1, .5 + fbm(x / S * 3.2, y / S * 6, 2) * 1.9 + (up < .6 ? .25 : 0)))), rk); if (fz) c.lerp(fa, fz * .8); const line = .66 + noise(x / S * 5, z / S * 5) * .13 + (up < .5 ? .09 : 0) + fz * .22; if (k > line) c.copy(sn).multiplyScalar(.97 + j * .03); }
    c.offsetHSL(0, 0, (j - .5) * .022); for (let a = 0; a < 3; a++) c.toArray(cols, (i + a) * 3);
  }
  f.setAttribute("color", new BufferAttribute(cols, 3)); land.add(coat(new Mesh(f, matt({ vertexColors: true }))));
  // pines
  const tiers = [[.30, .5, .33], [.24, .45, .60], [.17, .42, .86]], N = innerWidth < 900 ? 230 : 420, o = new Object3D(), tree = p.tree.map(k => matt({ color: k, flatShading: true })), spots = [];
  for (let i = 0; i < N * 6 && spots.length < N; i++) {
    const z = pen ? -S * (2.55 + r() * 1.9) : -S * (.25 + Math.pow(r(), .75) * 3.6), x = (r() - .5) * tw * .92; if (!pen && fbm(x / S * 1.3 + 20, z / S * 1.3, 2) < -.07) continue;
    const y = hgt(x, z); if ((y - base) / S > (pen ? .9 : .25)) continue; if (!pen && z > -S * .6 && Math.abs(x) < W * .28) continue; spots.push([x, y, z, S * (.1 + r() * .1) * (z > -S * .9 ? 1.25 : 1), r() * 6]);
  }
  tiers.forEach(([rad, hh, yy]) => { const cg = new ConeGeometry(rad, hh, 7); cg.translate(0, yy, 0); tree.forEach((m, t) => { const L = spots.filter((_, i) => i % 3 === t), im = new InstancedMesh(cg, m, L.length); L.forEach(([x, y, z, s, a], i) => { o.position.set(x, y - s * .05, z); o.scale.set(s * 1.25, s * 1.5, s * 1.25); o.rotation.set(0, a, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); land.add(coat(im)); }); });
  if (pen) { // the paddock fence, following the ground
    const wood = matt({ color: dark() ? "#4d3d36" : "#b98a5c", flatShading: true }), zf = -S * 2.35, gap = S * .3, n = Math.ceil(tw / gap), y = hgt(0, zf), post = new InstancedMesh(new BoxGeometry(S * .032, S * .26, S * .032), wood, n);
    for (let i = 0; i < n; i++) { o.scale.set(1, 1, 1); o.rotation.set(0, 0, (r() - .5) * .04); o.position.set((i - n / 2) * gap, y + S * .11, zf); o.updateMatrix(); post.setMatrixAt(i, o.matrix); } land.add(coat(post));
    for (const k of [.075, .165]) { const b = coat(new Mesh(new BoxGeometry(tw, S * .024, S * .016), wood)); b.position.set(0, y + S * k, zf + S * .02); land.add(b); }
  }
  // clouds: soft clusters that drift
  const cm = new MeshLambertMaterial({ color: p.cloud, flatShading: true, emissive: p.cloud, emissiveIntensity: dark() ? .12 : .4 }), clouds = new Group(); clouds.name = "clouds"; land.add(clouds);
  for (let i = 0; i < (innerWidth < 900 ? 9 : 14); i++) {
    const s = S * (.07 + r() * .06), pt = []; for (let k = 0; k < 6; k++) { const b = new Object3D(), t = k / 5 - .5; b.position.set(t * 3.4 * s, (r() * .3 - Math.abs(t) * .5) * s, (r() - .5) * s); b.scale.set(s * (1 - Math.abs(t) * .75), s * (.62 - Math.abs(t) * .4), s * .7); b.rotation.set(r() * 3, r() * 3, r() * 3); b.updateMatrix(); const ig = new IcosahedronGeometry(1, 1); ig.applyMatrix4(b.matrix); pt.push(...ig.attributes.position.array); ig.dispose(); }
    const cg = new BufferGeometry(); cg.setAttribute("position", new BufferAttribute(new Float32Array(pt), 3)); cg.computeVertexNormals(); const cl = new Mesh(cg, cm);
    cl.position.set((r() - .5) * tw * .9, S * (pen ? .75 + r() * .4 : .75 + i * .24 + r() * .2), -S * (i % 3 ? 4.4 + r() * 2 : 1.8 + r())); cl.userData.v = (.4 + r()) * S * .006; cl.userData.w = tw * .5; clouds.add(cl);
  }
  // sunlight, with real shadows worked out once
  const lx = -S * 2.6, ly = S * 2.3, lz = S * 1.1; sun.position.set(lx, ly + base, lz - S * 2); sun.target.position.set(0, base, -S * 2.4); sun.castShadow = true; const sc = sun.shadow.camera; sc.left = -S * 4; sc.right = S * 4; sc.top = S * 3.4; sc.bottom = -S * 3; sc.near = S * .1; sc.far = S * 9; sc.updateProjectionMatrix(); sun.shadow.mapSize.set(innerWidth < 900 ? 1024 : 2048, innerWidth < 900 ? 1024 : 2048); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } sun.shadow.bias = -.0008; sun.shadow.normalBias = S * .004; R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true;
  const disc = new Mesh(new CircleGeometry(S * .3, 48), new MeshBasicMaterial({ color: dark() ? "#eef3ff" : "#fff8e0", fog: false, toneMapped: false })); disc.position.set(-tw * .3, S * (wide > 1 ? 1.35 : 1.05), -S * 9); const glow = new Mesh(new CircleGeometry(S * 1.7, 48), new MeshBasicMaterial({ map: halo(), transparent: true, depthWrite: false, fog: false, toneMapped: false, opacity: dark() ? .5 : .85 })); glow.position.copy(disc.position); glow.position.z -= 20; land.add(glow, disc); disc.name = "sun";
  if (!coins) { coins = new InstancedMesh(new CylinderGeometry(1, 1, .22, 18).rotateX(Math.PI / 2), new MeshStandardMaterial({ color: "#ffca45", metalness: 1, roughness: .2 }), 60); coins.count = 0; coins.frustumCulled = false; coins.userData.L = []; scene.add(coins); }
}
let haloT; function halo() { if (haloT) return haloT; const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"), g = x.createRadialGradient(128, 128, 18, 128, 128, 127); g.addColorStop(0, "rgba(255,244,205,.95)"); g.addColorStop(.35, "rgba(255,226,160,.32)"); g.addColorStop(1, "rgba(255,226,160,0)"); x.fillStyle = g; x.fillRect(0, 0, 256, 256); haloT = new CanvasTexture(c); haloT.colorSpace = SRGBColorSpace; return haloT; }

/* ---------- candles ---------- */
const CM = {}; function candleMat(up, wick) { const k = up + "" + wick; return CM[k] || (CM[k] = new MeshStandardMaterial({ color: up ? (wick ? "#1b7a51" : "#25a06c") : (wick ? "#9c2f26" : "#d24a3c"), metalness: .25, roughness: .22 })); }
const boxG = (() => { // a box with softened edges
  const b = new BoxGeometry(1, 1, 1, 1, 1, 1); return b; })();
function bar(up) { const g = new Group(), a = new Mesh(boxG, candleMat(up, 0)), w = new Mesh(new CylinderGeometry(1, 1, 1, 10), candleMat(up, 1)); g.add(a, w); g.userData = { a, w }; g.rotation.y = -.5; return g; }

/* ---------- every frame ---------- */
const place = (x, y) => [x - W / 2, H / 2 - y];
function burst(x, y, big) { const L = coins.userData.L; for (let i = 0; i < (big ? 26 : 12) && L.length < 60; i++) { const a = Math.random() * 6.28; L.push({ x, y: y + 30, z: 20, vx: Math.cos(a) * (60 + Math.random() * 190), vy: 210 + Math.random() * 260, vz: Math.sin(a) * 150, r: Math.random() * 6, w: 4 + Math.random() * 9, t: 0, s: 5 + Math.random() * 4 }); } }
function sync(dt, t) {
  const B = bw.getBoundingClientRect(), seen = new Set(), camEl = $(".bw-cam", bw), cy = mode === "climb" ? -(camEl.getBoundingClientRect().top - B.top) : 0, Hw = camEl.offsetHeight || H, climb = mode === "climb" ? Math.max(0, Hw - H - cy) : 0;
  cam.position.set(0, climb, D); cam.updateMatrixWorld();
  const put = (el, key, kind, coat, face, px, x, y, big) => {
    seen.add(el); let a = actors.get(el); if (!a) { a = beast(kind, coat); actors.set(el, a); scene.add(a); }
    const u = a.userData, g = u.g, s = px / 3.15, [X, Y] = place(x, y); a.position.set(X, Y + climb, 0); a.scale.setScalar(s); a.visible = x > -px && x < W + px;
    const d = g.userData, vx = Math.abs(X - (d.px === undefined ? X : d.px)) / Math.max(dt, .001), hop = !!(el.closest(".hop")), hit = !!(el.closest(".hit")); d.px = X; if (hop && !d.hop && kind === "bull" && !still) burst(X, Y + climb, big); d.hop = hop;
    const want = hop || vx > 18 ? 1 : mode === "pen" ? .12 : .0; d.run += (want - d.run) * Math.min(1, dt * 7); d.t += dt * (still ? 0 : 1.2 + d.run * 13);
    const J = d.J, w = d.run * .75 + (still ? 0 : .035), T = d.t; if (J.fl) J.fl.rotation.z = Math.sin(T) * w; if (J.fr) J.fr.rotation.z = Math.sin(T + (kind === "bear" ? 1 : 2.6)) * (kind === "bear" ? w * .5 + .12 : w); if (J.bl) J.bl.rotation.z = Math.sin(T + 3.4) * w; if (J.br) J.br.rotation.z = Math.sin(T + .7) * w;
    J.head.rotation.z = Math.sin(T * .5) * .05 - d.run * .12; J.head.rotation.y = Math.sin(T * .31) * .06; J.tail.rotation.x = Math.sin(T * .8) * .3; if (J.body) J.body.scale.y = 1 + Math.sin(T * .9) * .008;
    g.position.y = Math.abs(Math.sin(T)) * d.run * .12; g.rotation.z = hit ? Math.sin(t * 40) * .12 : -Math.sin(T) * d.run * .05;
    const yaw = (face < 0 ? Math.PI : 0) + (face < 0 ? 1 : -1) * (big ? .52 : .46); d.yaw += (yaw - d.yaw) * (d.set ? Math.min(1, dt * 6) : 1); d.set = 1; g.rotation.y = d.yaw;
  };
  bw.querySelectorAll(".bw-bull").forEach(b => { const e = $(".bw-e", b); if (!e || !$("svg", e)) return; const r = e.getBoundingClientRect(); if (!e.offsetWidth) return; const bear = !!$(".bear", e); put(e, 0, bear ? "bear" : "bull", bear ? "bear" : b.classList.contains("me") || !b.dataset.coat ? "me" : b.dataset.coat, b.classList.contains("flip") ? -1 : 1, e.offsetWidth * 1.3, r.left + r.width / 2 - B.left, r.bottom - B.top, b.classList.contains("me")); });
  const be = $(".bw-bear", bw), br = be && be.getBoundingClientRect(); if (br && br.width && br.left < B.right && mode === "climb") put(be, 0, "bear", "bear", -1, be.offsetWidth * 1.15, br.left + br.width / 2 - B.left, br.bottom - B.top, true);
  bw.querySelectorAll(".dl-side").forEach((s, i) => { const e = $(".dl-e", s), r = e.getBoundingClientRect(); put(e, 0, i ? "bear" : "bull", i ? "bear" : "me", i ? -1 : 1, e.offsetWidth * 1.08, r.left + r.width / 2 - B.left, r.bottom - B.top, true); });
  actors.forEach((a, el) => { if (!seen.has(el)) { scene.remove(a); actors.delete(el); } });
  const cs = new Set(); bw.querySelectorAll(".bw-c,.dl-c").forEach((el, i) => {
    const up = !el.classList.contains("dn"), id = el.classList.contains("dl-c") ? "d" + up : i + "" + up, r = el.getBoundingClientRect(); if (!r.height) return; cs.add(id); let b = bars.get(id); if (!b) { b = bar(up); bars.set(id, b); scene.add(b); }
    const [X, Y] = place(r.left + r.width / 2 - B.left, r.top + r.height / 2 - B.top), w = r.width * .92; b.position.set(X, Y + climb, -w * 1.2); b.userData.a.scale.set(w, r.height, w); b.userData.w.scale.set(w * .075, r.height + w * .9, w * .075);
  }); bars.forEach((b, id) => { if (!cs.has(id)) { scene.remove(b); bars.delete(id); } });
  if (!still) { $c(land, "clouds").children.forEach(c => { c.position.x += c.userData.v * dt; if (c.position.x > c.userData.w) c.position.x = -c.userData.w; }); land.rotation.y += ((mx * .05 + Math.sin(t * .12) * .012) - land.rotation.y) * Math.min(1, dt * 2.5); }
  const L = coins.userData.L, o = new Object3D(); coins.count = 0; for (let i = L.length - 1; i >= 0; i--) { const c = L[i]; c.t += dt; if (c.t > 1.5) { L.splice(i, 1); continue; } c.vy -= 760 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; o.position.set(c.x, c.y, c.z); o.rotation.set(c.r + c.t * c.w, c.t * c.w * .7, 0); o.scale.setScalar(c.s * Math.min(1, (1.5 - c.t) * 3)); o.updateMatrix(); coins.setMatrixAt(coins.count++, o.matrix); } coins.instanceMatrix.needsUpdate = true;
}
const $c = (g, n) => g.children.find(x => x.name === n);
function size() { W = bw.clientWidth; H = bw.clientHeight; D = H / 2 / TAN; dpr = Math.min(devicePixelRatio || 1, QUAL[lvl], Math.sqrt(PIX / (W * H))); R.setPixelRatio(dpr); R.setSize(W, H, false); cam.aspect = W / H; cam.near = D * .2; cam.far = D + H * 14; cam.updateProjectionMatrix(); }
// Is anything really moving? If not, half the frames are enough: clouds drift just as nicely and the computer stays cool.
function keep(v) { try { localStorage.setItem("bxt-3d-level", v); } catch (e) {} }
function busy() { if (coins && coins.userData.L.length) return true; for (const a of actors.values()) if (a.userData.g.userData.run > .2) return true; const c = $(".bw-cam", bw), y = c ? c.getBoundingClientRect().top : 0, m = Math.abs(y - tick.y) > .3; tick.y = y; if (m) tick.m = 20; return --tick.m > 0; }
tick.y = 0; tick.m = 0;
function tick(now) {
  raf = 0; if (off || !bw || !bw.isConnected || document.hidden) return; go();
  const gap = now - tk; tk = now;
  // Keep it smooth. Once a second: too slow, lower the sharpness a step and remember it; hopeless, hand back to the drawn version.
  if (!FORCE) {
    if (gap > 600) { t0 = now + 300; n = 0; } else if (now > t0) {
      if (++n === 1) t1 = now; const el = now - t1;
      if (el > 1000) { const ms = el / (n - 1); n = 0; if (ms > 23) { if (lvl < 3 && ms < 70) { lvl++; size(); t0 = now + 200; keep(lvl); } else if (ms > 34) { keep("off" + Date.now()); return stop(true); } } }
    }
  }
  if (now - last < 30 && !busy()) return;
  const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
  const k = mode + bw.clientWidth + "x" + bw.clientHeight + dark(); if (k !== key) { key = k; size(); build(); t0 = performance.now() + 700; n = 0; }
  sync(dt, now / 1000); R.render(scene, cam); if (!bw.classList.contains("is3d")) bw.classList.add("is3d");
}
function go() { if (!raf && bw && !off) raf = requestAnimationFrame(tick); }
function stop(final) { off = !!final; cancelAnimationFrame(raf); raf = 0; if (bw) bw.classList.remove("is3d"); if (R && R.domElement.parentNode) R.domElement.remove(); }
window.BR3D = {
  attach(el, m) { if (off) return; if (!R && !boot()) { off = true; return; } actors.forEach(a => scene.remove(a)); actors.clear(); bars.forEach(b => scene.remove(b)); bars.clear(); if (coins) coins.userData.L.length = 0; bw = el; mode = m; el.insertBefore(R.domElement, el.querySelector(".bw-cam")); last = tk = performance.now(); t0 = last + 700; n = 0; if (land) el.classList.add("is3d"); go(); },
  get on() { return !!R && !off; }
};
const cur = document.querySelector("#brWorld .bw"); if (cur) window.BR3D.attach(cur, (cur.className.match(/bw-(climb|pen|duel)/) || [])[1]);
