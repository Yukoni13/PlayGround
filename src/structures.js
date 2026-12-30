import * as THREE from 'three';
import { makeCanvasTexture, glowTexture, TAU, rand } from './utils.js';

const PI = Math.PI;
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: o.roughness ?? 0.82, metalness: o.metalness ?? 0.05, emissive: o.emissive ?? 0x000000, emissiveIntensity: o.emissiveIntensity ?? 1, flatShading: o.flat ?? false, side: o.side ?? THREE.FrontSide, transparent: o.transparent ?? false, opacity: o.opacity ?? 1 });
function mesh(parent, geo, mat, x = 0, y = 0, z = 0, o = {}) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz;
  if (o.sx || o.sy || o.sz) m.scale.set(o.sx ?? 1, o.sy ?? 1, o.sz ?? 1);
  m.castShadow = o.cast ?? true; m.receiveShadow = o.recv ?? true; parent.add(m); return m;
}
function group(parent, x = 0, y = 0, z = 0, ry = 0) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; if (parent) parent.add(g); return g; }

export const MAT = {
  wood: std(0x4b3425, { roughness: 0.9 }),
  woodLight: std(0x7a5838, { roughness: 0.88 }),
  woodGrey: std(0x77706a, { roughness: 0.95 }),
  stone: std(0x74757a, { roughness: 0.94, flat: true }),
  stoneDark: std(0x4f5259, { roughness: 0.95, flat: true }),
  stoneWarm: std(0x8e877c, { roughness: 0.95, flat: true }),
  plaster: std(0xc9b696, { roughness: 0.95 }),
  plasterWarm: std(0xa9805d, { roughness: 0.95 }),
  plasterDark: std(0x6d5647, { roughness: 0.95 }),
  roofSlate: std(0x3e3a40, { roughness: 0.9, flat: true, side: THREE.DoubleSide }),
  roofThath: std(0x8a6a3e, { roughness: 0.96, flat: true, side: THREE.DoubleSide }),
  roofRed: std(0x62332e, { roughness: 0.92, flat: true, side: THREE.DoubleSide }),
  gold: std(0xd2a64c, { metalness: 0.8, roughness: 0.35 }),
  iron: std(0x33383f, { metalness: 0.75, roughness: 0.45 }),
  bone: std(0xd4c8ae, { roughness: 0.72 }),
  tentDark: std(0x2d2626, { roughness: 0.96, flat: true, side: THREE.DoubleSide }),
  tentDark2: std(0x452527, { roughness: 0.96, flat: true, side: THREE.DoubleSide }),
  tentCanvas: std(0xbba57d, { roughness: 0.96, flat: true, side: THREE.DoubleSide }),
  tentCanvas2: std(0x8e7254, { roughness: 0.96, flat: true, side: THREE.DoubleSide }),
  black: std(0x15171b, { roughness: 0.85 }),
  window: new THREE.MeshStandardMaterial({ color: 0x3b2a17, emissive: 0xffb347, emissiveIntensity: 0.5, roughness: 0.4 }),
  flameOuter: new THREE.MeshBasicMaterial({ color: 0xff7a22, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }),
  flameInner: new THREE.MeshBasicMaterial({ color: 0xffe28a, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }),
};

/* -------- gable roof -------- */
function gableGeo(w, d, rh) {
  const hw = w / 2, hd = d / 2;
  const A = [-hw, 0, -hd], B = [-hw, 0, hd], C = [hw, 0, -hd], D = [hw, 0, hd], F = [0, rh, hd], R = [0, rh, -hd];
  const v = [...A, ...B, ...F, ...A, ...F, ...R, ...D, ...C, ...R, ...D, ...R, ...F, ...B, ...D, ...F, ...C, ...A, ...R];
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g;
}

export function createHouse(o = {}) {
  const { w = 4.8, d = 6.0, wallH = 2.9, roofH = 2.3, wallMat = MAT.plaster, roofMat = MAT.roofSlate, doorSide = 1 } = o;
  const g = new THREE.Group();
  // stone footing
  mesh(g, new THREE.BoxGeometry(w + 0.36, 0.55, d + 0.36), MAT.stoneWarm, 0, 0.27, 0);
  // walls
  mesh(g, new THREE.BoxGeometry(w, wallH, d), wallMat, 0, 0.55 + wallH / 2, 0);
  // timber frame
  const wx = w / 2 + 0.03, wz = d / 2 + 0.03, wy = 0.55 + wallH / 2;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(g, new THREE.BoxGeometry(0.2, wallH, 0.2), MAT.wood, sx * wx, wy, sz * wz);
  for (const sz of [-1, 1]) {
    mesh(g, new THREE.BoxGeometry(w + 0.12, 0.18, 0.14), MAT.wood, 0, 0.55 + wallH - 0.06, sz * wz);
    mesh(g, new THREE.BoxGeometry(w + 0.1, 0.14, 0.14), MAT.wood, 0, 1.3, sz * wz);
    mesh(g, new THREE.BoxGeometry(0.15, wallH, 0.14), MAT.wood, 0, wy, sz * wz);
  }
  for (const sx of [-1, 1]) {
    mesh(g, new THREE.BoxGeometry(0.14, 0.18, d + 0.12), MAT.wood, sx * wx, 0.55 + wallH - 0.06, 0);
    mesh(g, new THREE.BoxGeometry(0.14, wallH * 0.9, 0.16), MAT.wood, sx * wx, wy, 0, { rz: 0.0 });
    mesh(g, new THREE.BoxGeometry(0.16, 0.15, d * 0.62), MAT.wood, sx * wx, 1.75, 0, { rx: 0.62 * -sx * 0 });
  }
  // roof
  const ry = 0.55 + wallH;
  const roof = mesh(g, gableGeo(w + 1.0, d + 0.9, roofH), roofMat, 0, ry, 0);
  mesh(g, new THREE.BoxGeometry(0.2, 0.2, d + 1.0), MAT.wood, 0, ry + roofH + 0.02, 0);
  for (const sz of [-1, 1]) mesh(g, new THREE.BoxGeometry(1.1, 0.2, 0.22), MAT.wood, 0, ry + roofH * 0.45, sz * (d / 2 + 0.44), { rz: 0 });
  // door (front = +Z)
  const dz = d / 2 + 0.06;
  mesh(g, new THREE.BoxGeometry(1.05, 1.95, 0.14), MAT.wood, 0, 0.55 + 0.98, dz);
  mesh(g, new THREE.BoxGeometry(0.82, 1.74, 0.1), MAT.woodLight, 0, 0.55 + 0.9, dz + 0.05);
  mesh(g, new THREE.SphereGeometry(0.06, 6, 5), MAT.gold, 0.28, 0.55 + 0.92, dz + 0.13);
  mesh(g, new THREE.SphereGeometry(0.09, 6, 5), MAT.iron, 0.28, 0.55 + 0.92, dz + 0.11);
  // windows
  const winY = 0.55 + wallH * 0.62;
  for (const sx of [-1, 1]) {
    if (w > 4.2) mesh(g, new THREE.BoxGeometry(0.62, 0.62, 0.08), MAT.window, sx * (w / 2 - 0.95), winY, dz + 0.01, { cast: false });
    mesh(g, new THREE.BoxGeometry(0.08, 0.62, 0.62), MAT.window, sx * (w / 2 + 0.01), winY, doorSide * (d * 0.18), { cast: false });
  }
  // chimney
  const cx = w * 0.24, cz = -d * 0.18;
  mesh(g, new THREE.BoxGeometry(0.62, 1.6, 0.62), MAT.stone, cx, ry + roofH * 0.6 + 0.3, cz);
  mesh(g, new THREE.BoxGeometry(0.74, 0.18, 0.74), MAT.stoneDark, cx, ry + roofH * 0.6 + 1.12, cz);
  // little round shield on gable
  mesh(g, new THREE.CylinderGeometry(0.42, 0.42, 0.08, 10), MAT.roofRed, 0, ry + roofH * 0.48, d / 2 + 0.06, { rx: PI / 2 });
  mesh(g, new THREE.SphereGeometry(0.13, 6, 5), MAT.gold, 0, ry + roofH * 0.48, d / 2 + 0.14, { sz: 0.5 });
  g.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
  return { group: g, w, d, height: 0.55 + wallH + roofH };
}

export function createTent(o = {}) {
  const { r = 2.4, h = 3.0, mat = MAT.tentCanvas, dark = false } = o;
  const g = new THREE.Group();
  mesh(g, new THREE.ConeGeometry(r, h, 7, 1, true), mat, 0, h / 2, 0);
  // second layer for trim
  mesh(g, new THREE.ConeGeometry(r * 1.035, 0.4, 7, 1, true), dark ? MAT.tentDark2 : MAT.tentCanvas2, 0, 0.22, 0);
  // poles
  mesh(g, new THREE.CylinderGeometry(0.07, 0.09, h + 0.7, 5), MAT.wood, 0, (h + 0.7) / 2, 0);
  mesh(g, new THREE.CylinderGeometry(0.04, 0.05, 0.6, 5), MAT.wood, 0.26, h + 0.32, 0, { rz: -0.7 });
  // dark entrance flap facing +Z
  const flapMat = dark ? MAT.black : MAT.wood;
  mesh(g, new THREE.ConeGeometry(0.72, 1.9, 4), dark ? MAT.black : MAT.wood, 0, 0.9, r * 0.82, { rx: 0.12, sz: 0.35 });
  // rope pegs
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * TAU + 0.3; const px = Math.cos(a) * r * 1.12, pz = Math.sin(a) * r * 1.12;
    mesh(g, new THREE.CylinderGeometry(0.035, 0.045, 0.65, 4), MAT.wood, px, 0.3, pz, { rz: Math.cos(a) * 0.4, rx: -Math.sin(a) * 0.4 });
  }
  if (dark) {
    // spikes along the ridge
    for (let i = 0; i < 3; i++) mesh(g, new THREE.ConeGeometry(0.16, 0.8, 4), MAT.bone, 0.2 * (i - 1), h * 0.82 - i * 0.3, 0.1, { rz: 0.5 * (i - 1) });
  }
  g.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
  return { group: g, r };
}

export function createBonfire(o = {}) {
  const { color = 0xff7a22, scale = 1, dark = false } = o;
  const g = new THREE.Group();
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; mesh(g, new THREE.DodecahedronGeometry(0.34 + (i % 3) * 0.06, 0), MAT.stone, Math.cos(a) * 1.1, 0.18, Math.sin(a) * 1.1, { ry: a, sx: 1.2, sy: 0.8 }); }
  for (let i = 0; i < 4; i++) mesh(g, new THREE.CylinderGeometry(0.15, 0.17, 1.8, 6), MAT.wood, 0, 0.28, 0, { rz: PI / 2 - 0.25, ry: i * PI / 4 });
  const flameMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const flames = [];
  for (let i = 0; i < 3; i++) {
    const f = mesh(g, new THREE.ConeGeometry(0.42 - i * 0.08, 1.5 - i * 0.25, 6), i === 0 ? MAT.flameOuter : i === 1 ? MAT.flameInner : flameMat, (i - 1) * 0.24, 0.9 + i * 0.12, (i % 2) * 0.1 - 0.05, { cast: false, recv: false });
    f.renderOrder = 4; flames.push(f);
  }
  const glowMat = new THREE.SpriteMaterial({ map: glowTexture(128), color, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
  const glow = new THREE.Sprite(glowMat); glow.scale.setScalar(5.2 * scale); glow.position.y = 1.1; g.add(glow);
  const light = new THREE.PointLight(color, 28 * scale, 24 * scale, 2); light.position.set(0, 1.6, 0); g.add(light);
  g.scale.setScalar(scale);
  g.traverse(o => { if (o.isMesh && o.castShadow !== false) o.frustumCulled = false; });
  return { group: g, light, flames, glow, baseIntensity: 28 * scale, color, dark };
}

export function createBanner(o = {}) {
  const { color = 0x8a1f24, height = 4.6, width = 0.95, drop = 1.7, trim = 0xd2a64c } = o;
  const g = new THREE.Group();
  mesh(g, new THREE.CylinderGeometry(0.07, 0.1, height, 6), MAT.wood, 0, height / 2, 0);
  mesh(g, new THREE.BoxGeometry(width + 0.24, 0.09, 0.09), MAT.wood, (width + 0.24) / 2 - 0.06, height - 0.25, 0);
  mesh(g, new THREE.ConeGeometry(0.13, 0.36, 5), MAT.gold, 0, height + 0.18, 0);
  mesh(g, new THREE.SphereGeometry(0.11, 6, 5), MAT.gold, 0, height + 0.02, 0);
  const geo = new THREE.PlaneGeometry(width, drop, 3, 8); geo.translate(width / 2 + 0.06, height - 0.3 - drop / 2, 0.03);
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.9, side: THREE.DoubleSide });
  const cloth = new THREE.Mesh(geo, mat); cloth.castShadow = true; cloth.frustumCulled = false; g.add(cloth);
  // emblem stripe
  const stripe = mesh(g, new THREE.BoxGeometry(width * 0.62, drop * 0.14, 0.02), MAT.gold, width / 2 + 0.06, height - 0.3 - drop * 0.45, 0.04, { cast: false });
  stripe.userData.bannerStripe = true;
  return { group: g, cloth, stripe, geo, base: geo.attributes.position.array.slice(), width, height, drop };
}

export function animateBanner(b, time, wind) {
  const pos = b.geo.attributes.position; const arr = pos.array;
  for (let i = 0; i < pos.count; i++) {
    const bx = b.base[i * 3], by = b.base[i * 3 + 1], bz = b.base[i * 3 + 2];
    const k = Math.max(0, (bx - 0.06) / b.width);
    const wave = Math.sin(time * (2.2 + wind * 2.4) - k * 4.2 + by * 0.8) * (0.08 + 0.18 * wind) * k + Math.sin(time * 1.3 + by * 1.7) * 0.04 * k;
    arr[i * 3 + 2] = bz - Math.abs(wave) * 0.8 - k * 0.12 * wind;
    arr[i * 3] = bx + k * 0.08 * Math.sin(time * 1.7 + by);
  }
  pos.needsUpdate = true;
}

export function createTotem(o = {}) {
  const g = new THREE.Group();
  mesh(g, new THREE.CylinderGeometry(0.15, 0.22, 4.2, 6), MAT.wood, 0, 2.1, 0);
  mesh(g, new THREE.BoxGeometry(2.0, 0.14, 0.14), MAT.wood, 0, 3.3, 0);
  // skull
  mesh(g, new THREE.SphereGeometry(0.46, 8, 6), MAT.bone, 0, 4.35, 0.05, { sy: 1.05, sz: 0.95 });
  mesh(g, new THREE.BoxGeometry(0.36, 0.3, 0.42), MAT.bone, 0, 4.02, 0.22);
  for (const s of [-1, 1]) {
    mesh(g, new THREE.ConeGeometry(0.14, 1.1, 5), MAT.bone, s * 0.55, 4.75, 0, { rz: s * -0.95, rx: 0.15 });
    mesh(g, new THREE.SphereGeometry(0.08, 6, 5), new THREE.MeshBasicMaterial({ color: 0xff6a22 }), s * 0.17, 4.42, 0.42, { cast: false });
  }
  // tattered banner
  mesh(g, new THREE.PlaneGeometry(1.15, 1.6, 2, 4), MAT.tentDark2, 0.12, 2.55, -0.1, { ry: 0.15 });
  return { group: g, colliderR: 0.5 };
}

const runeTex = makeCanvasTexture((g, w, h) => {
  g.clearRect(0, 0, w, h); g.strokeStyle = '#dff8ff'; g.lineWidth = 11; g.lineCap = 'round'; g.shadowColor = '#59d8ff'; g.shadowBlur = 18;
  const glyph = (x, y, s, idx) => {
    g.save(); g.translate(x, y); g.scale(s, s); g.beginPath();
    switch (idx % 4) {
      case 0: g.moveTo(0, -40); g.lineTo(0, 40); g.moveTo(0, -25); g.lineTo(26, 0); g.moveTo(0, 15); g.lineTo(26, 0); break;
      case 1: g.moveTo(0, 40); g.lineTo(0, -40); g.lineTo(28, -5); g.lineTo(0, 20); break;
      case 2: g.moveTo(-26, -40); g.lineTo(0, 0); g.lineTo(26, -40); g.moveTo(0, 0); g.lineTo(0, 40); break;
      default: g.moveTo(0, -40); g.lineTo(0, 40); g.moveTo(-24, -15); g.lineTo(24, 18); g.moveTo(24, -15); g.lineTo(-24, 18);
    }
    g.stroke(); g.restore();
  };
  for (let i = 0; i < 4; i++) glyph(40 + i * 58, 92, 0.9, i);
  // border
  g.lineWidth = 5; g.strokeRect(12, 52, 232, 78);
});
export const runeMatBase = new THREE.MeshBasicMaterial({ map: runeTex, color: 0x7fdcff, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });

export function createRuneStone(w, h, d, color = 0x7fdcff, intensity = 1) {
  const g = new THREE.Group();
  mesh(g, new THREE.BoxGeometry(w, h, d), MAT.stoneDark, 0, h / 2, 0, { ry: (rand(-1, 1)) * 0.06 });
  const mat = runeMatBase.clone(); mat.color.setHex(color); mat.opacity = 0.8 * intensity;
  const pg = new THREE.PlaneGeometry(w * 0.78, Math.min(d * 0.78, h * 0.5));
  for (const s of [1, -1]) { const r = new THREE.Mesh(pg, mat); r.position.set(0, h * 0.58, s * (d / 2 + 0.02)); r.rotation.y = s < 0 ? PI : 0; g.add(r); }
  // jagged top
  mesh(g, new THREE.ConeGeometry(w * 0.42, h * 0.22, 4), MAT.stoneDark, 0, h + h * 0.1, 0, { ry: PI / 4 });
  return { group: g, mat };
}

export function createColumn(o = {}) {
  const { h = 5.5, broken = false, color = MAT.stone } = o;
  const g = new THREE.Group();
  mesh(g, new THREE.BoxGeometry(1.7, 0.55, 1.7), color, 0, 0.27, 0);
  mesh(g, new THREE.BoxGeometry(1.35, 0.28, 1.35), color, 0, 0.68, 0);
  mesh(g, new THREE.CylinderGeometry(0.52, 0.62, h, 9), MAT.stoneWarm, 0, 0.82 + h / 2, 0);
  for (let i = 0; i < 4; i++) mesh(g, new THREE.CylinderGeometry(0.57, 0.6, 0.08, 9), color, 0, 1.1 + i * (h / 4.2), 0);
  if (!broken) { mesh(g, new THREE.BoxGeometry(1.4, 0.32, 1.4), color, 0, 0.82 + h + 0.16, 0); mesh(g, new THREE.BoxGeometry(1.7, 0.26, 1.7), color, 0, 0.82 + h + 0.45, 0); }
  else { mesh(g, new THREE.ConeGeometry(0.55, 0.9, 7), MAT.stoneWarm, 0.08, 0.82 + h + 0.25, 0, { rz: 0.25 }); }
  return g;
}

export function createCrystal(c, idx = 0) {
  const g = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x79dcff, emissive: 0x1ca4ee, emissiveIntensity: 0.45, roughness: 0.18, metalness: 0.25, flatShading: true, transparent: true, opacity: 0.94 });
  const darkMat = MAT.stoneDark;
  // base rocks
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + idx; mesh(g, new THREE.DodecahedronGeometry(0.55 + (i % 2) * 0.18, 0), i % 2 ? darkMat : MAT.stone, Math.cos(a) * 0.9, 0.22, Math.sin(a) * 0.9, { ry: a, sy: 0.75, cast: true }); }
  const shards = new THREE.Group(); g.add(shards);
  const main = mesh(shards, new THREE.OctahedronGeometry(0.62, 0), baseMat, 0, 2.1, 0, { sy: 3.0, ry: 0.3, cast: true });
  mesh(shards, new THREE.OctahedronGeometry(0.42, 0), baseMat, 0.72, 1.45, 0.25, { sy: 2.2, rz: -0.38, rx: 0.12 });
  mesh(shards, new THREE.OctahedronGeometry(0.36, 0), baseMat, -0.62, 1.35, -0.3, { sy: 2.0, rz: 0.42, rx: -0.14 });
  mesh(shards, new THREE.OctahedronGeometry(0.28, 0), baseMat, 0.15, 1.15, -0.7, { sy: 1.6, rz: 0.2, rx: 0.35 });
  mesh(shards, new THREE.OctahedronGeometry(0.3, 0), baseMat, -0.2, 1.2, 0.72, { sy: 1.7, rz: -0.25, rx: -0.3 });
  // inner light core
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xd9f8ff, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const core = mesh(shards, new THREE.OctahedronGeometry(0.2, 0), coreMat, 0, 2.2, 0, { sy: 3.4, cast: false, recv: false });
  // additive beam
  const beamMat = new THREE.MeshBasicMaterial({ color: 0x67d8ff, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const beam = mesh(g, new THREE.CylinderGeometry(0.18, 1.1, 34, 10, 1, true), beamMat, 0, 17.5, 0, { cast: false, recv: false });
  beam.renderOrder = 3;
  // halo & ground ring
  const glowMat = new THREE.SpriteMaterial({ map: glowTexture(128), color: 0x62d6ff, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false });
  const glow = new THREE.Sprite(glowMat); glow.position.y = 2.2; glow.scale.setScalar(5.6); g.add(glow);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x70dbff, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const ring = mesh(g, new THREE.TorusGeometry(1.9, 0.07, 5, 36), ringMat, 0, 0.22, 0, { rx: PI / 2, cast: false, recv: false });
  g.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
  return { group: g, shards, core, coreMat, crystalMat: baseMat, beamMat, glowMat, ringMat, beam, glow, ring, blend: 0, phase: idx * 1.3 };
}

export function createCrate() {
  const g = new THREE.Group();
  mesh(g, new THREE.BoxGeometry(0.86, 0.86, 0.86), MAT.wood, 0, 0, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(g, new THREE.BoxGeometry(0.1, 0.9, 0.1), MAT.woodLight, sx * 0.4, 0, sz * 0.4);
  mesh(g, new THREE.BoxGeometry(0.92, 0.1, 0.1), MAT.woodLight, 0, 0.42, 0.43); mesh(g, new THREE.BoxGeometry(0.92, 0.1, 0.1), MAT.woodLight, 0, -0.42, 0.43);
  return g;
}
export function createBarrel() {
  const g = new THREE.Group();
  mesh(g, new THREE.CylinderGeometry(0.38, 0.38, 0.92, 10), MAT.woodLight, 0, 0, 0);
  mesh(g, new THREE.CylinderGeometry(0.3, 0.3, 0.94, 10), MAT.wood, 0, 0, 0);
  for (const y of [-0.32, 0.32]) mesh(g, new THREE.TorusGeometry(0.365, 0.045, 5, 12), MAT.iron, 0, y, 0, { rx: PI / 2 });
  return g;
}

export function makeCliffGeometry(seed = 1) {
  const geo = new THREE.CylinderGeometry(1.1, 2.0, 8, 7, 5);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const a = Math.atan2(z, x); const t = (y + 4) / 8;
    const k = 1 + 0.22 * Math.sin(a * 3 + seed) + 0.14 * Math.sin(a * 5 - seed * 2 + y * 0.8);
    p.setXYZ(i, x * k + Math.sin(y * 0.9 + seed) * 0.2 * (1 - t), y + Math.sin(a * 2 + seed) * 0.35 * (1 - t), z * k + Math.cos(y * 1.1 + seed) * 0.2 * (1 - t));
  }
  geo.computeVertexNormals();
  return geo;
}

export function createDryingRack() {
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    mesh(g, new THREE.CylinderGeometry(0.07, 0.09, 2.6, 5), MAT.wood, s * 1.35, 1.3, 0);
    mesh(g, new THREE.CylinderGeometry(0.06, 0.07, 1.6, 5), MAT.wood, s * 1.35, 0.55, 0, { rz: s * 0.5 });
  }
  mesh(g, new THREE.CylinderGeometry(0.06, 0.06, 3.2, 5), MAT.wood, 0, 2.45, 0, { rz: PI / 2 });
  for (let i = 0; i < 5; i++) { const x = -1.05 + i * 0.52; mesh(g, new THREE.BoxGeometry(0.09, 0.75, 0.16), MAT.bone, x, 2.02, 0, { rz: (i % 2 ? 0.08 : -0.06) }); mesh(g, new THREE.ConeGeometry(0.11, 0.3, 4), MAT.stone, x, 1.58, 0, { rx: PI }); }
  return g;
}

export function createCart() {
  const g = new THREE.Group();
  mesh(g, new THREE.BoxGeometry(2.0, 0.35, 3.0), MAT.wood, 0, 0.85, 0);
  for (const s of [-1, 1]) { mesh(g, new THREE.BoxGeometry(0.14, 0.6, 3.0), MAT.woodLight, s * 0.95, 1.25, 0); mesh(g, new THREE.CylinderGeometry(0.62, 0.62, 0.16, 12), MAT.wood, s * 1.13, 0.62, -0.5, { rz: PI / 2 }); mesh(g, new THREE.CylinderGeometry(0.18, 0.18, 0.2, 8), MAT.iron, s * 1.15, 0.62, -0.5, { rz: PI / 2 }); }
  mesh(g, new THREE.BoxGeometry(0.12, 0.12, 2.2), MAT.wood, 0, 0.9, 2.1, { rx: 0.35 });
  // cargo
  mesh(g, new THREE.BoxGeometry(0.8, 0.65, 0.8), MAT.woodLight, 0.35, 1.35, 0.35); mesh(g, new THREE.CylinderGeometry(0.34, 0.34, 0.8, 9), MAT.wood, -0.35, 1.4, -0.25);
  return g;
}
