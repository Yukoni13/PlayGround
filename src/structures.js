import * as THREE from '../vendor/three.module.min.js';
import { mat, glowMat } from './models.js';

export function add(parent, geo, material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.set(sx, sy, sz);
  parent.add(m); return m;
}
export function shadow(group, cast = true, receive = true) {
  group.traverse(o => { if (o.isMesh) { o.castShadow = cast; o.receiveShadow = receive; } });
  return group;
}
export function mergeGeos(items) {
  let total = 0;
  const parts = items.map(({ geo, matrix }) => {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (matrix) g.applyMatrix4(matrix);
    total += g.attributes.position.count;
    return g;
  });
  const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), uv = new Float32Array(total * 2);
  let po = 0, uo = 0;
  for (const g of parts) {
    pos.set(g.attributes.position.array, po);
    if (g.attributes.normal) nor.set(g.attributes.normal.array, po);
    if (g.attributes.uv) uv.set(g.attributes.uv.array, uo);
    po += g.attributes.position.count * 3; uo += g.attributes.position.count * 2;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return out;
}
const M = {
  wood: mat('#4a3527', 0.95), woodDark: mat('#2c2019', 0.95), woodLight: mat('#6a4c34', 0.92),
  stone: mat('#666d6c', 0.95), stoneDark: mat('#454c4d', 0.95), stoneLight: mat('#858b87', 0.92),
  roof: mat('#3c4235', 0.98), roofRed: mat('#5b2c28', 0.95), roofBlue: mat('#2c3e50', 0.95),
  gold: mat('#c9a354', 0.36, 0.85), iron: mat('#3b3e44', 0.5, 0.75), ironLight: mat('#7a838a', 0.42, 0.8),
  straw: mat('#a98b52', 0.98), canvas: mat('#6f5c43', 0.98), canvasRed: mat('#63332d', 0.98),
};
export const C = { fire: '#ff9a4d', rune: '#62d8ff', runeGold: '#ffd37a' };

/* ---------------------------- LONGHOUSE ---------------------------- */
export function createHouse({ w = 6, d = 8, wh = 2.8, roofH = 2.2, roofMat = M.roof, banner = null } = {}) {
  const g = new THREE.Group();
  const base = 0.55;
  add(g, new THREE.BoxGeometry(w + 0.5, base, d + 0.5), M.stone, 0, base / 2, 0);
  add(g, new THREE.BoxGeometry(w, wh, d), M.wood, 0, base + wh / 2, 0);
  // timber frame
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(g, new THREE.BoxGeometry(0.22, wh + 0.05, 0.22), M.woodDark, sx * (w / 2), base + wh / 2, sz * (d / 2));
  for (const sx of [-1, 0, 1]) for (const sz of [-1, 1]) if (sx !== 0) add(g, new THREE.BoxGeometry(0.15, wh, 0.14), M.woodDark, sx * (w / 2), base + wh / 2, sz * (d / 2 + 0.02));
  for (const sz of [-1, 1]) add(g, new THREE.BoxGeometry(w + 0.08, 0.16, 0.16), M.woodDark, 0, base + wh - 0.08, sz * (d / 2 + 0.02));
  for (const sx of [-1, 1]) add(g, new THREE.BoxGeometry(0.16, 0.16, d + 0.08), M.woodDark, sx * (w / 2 + 0.02), base + wh - 0.08, 0);
  // gables
  const tri = new THREE.Shape(); tri.moveTo(-w / 2, 0); tri.lineTo(w / 2, 0); tri.lineTo(0, roofH); tri.closePath();
  const gGeo = new THREE.ShapeGeometry(tri);
  add(g, gGeo, M.woodLight, 0, base + wh, d / 2 + 0.01);
  add(g, gGeo, M.wood, 0, base + wh, -d / 2 - 0.01, 0, Math.PI, 0);
  // roof slopes
  const half = w / 2 + 0.65, eave = base + wh, slope = Math.hypot(half, roofH), ang = Math.atan2(roofH, half);
  add(g, new THREE.BoxGeometry(slope + 0.25, 0.22, d + 1.2), roofMat, -half / 2, eave + roofH / 2 + 0.02, 0, 0, 0, ang);
  add(g, new THREE.BoxGeometry(slope + 0.25, 0.22, d + 1.2), roofMat, half / 2, eave + roofH / 2 + 0.02, 0, 0, 0, -ang);
  add(g, new THREE.BoxGeometry(0.3, 0.26, d + 1.35), M.woodDark, 0, eave + roofH + 0.12, 0);
  if (roofMat === M.roof) {
    for (const sx of [-1, 1]) add(g, new THREE.BoxGeometry(slope * 0.8, 0.06, d * 0.55), mat('#4c563f', 0.98), sx * half * 0.47, eave + roofH * 0.53 + 0.16, 0, 0, 0, sx * ang);
  }
  // door (front +Z)
  add(g, new THREE.BoxGeometry(1.45, 2.35, 0.16), M.woodDark, 0, base + 1.18, d / 2 + 0.05);
  add(g, new THREE.BoxGeometry(1.12, 2.08, 0.12), mat('#5b3d26', 0.92), 0, base + 1.04, d / 2 + 0.11);
  add(g, new THREE.BoxGeometry(0.1, 2.1, 0.16), M.gold, 0, base + 1.04, d / 2 + 0.12);
  add(g, new THREE.SphereGeometry(0.06, 6, 5), M.gold, 0.32, base + 1.05, d / 2 + 0.2);
  // glowing windows
  const winMat = glowMat('#ffb65e', 1.9);
  const frame = M.woodDark;
  function windowAt(x, y, z, ry = 0, ww = 0.85, hh = 0.95) {
    const wg = new THREE.Group(); wg.position.set(x, y, z); wg.rotation.y = ry; g.add(wg);
    add(wg, new THREE.BoxGeometry(ww, hh, 0.05), winMat);
    add(wg, new THREE.BoxGeometry(ww + 0.16, 0.09, 0.12), frame, 0, hh / 2 + 0.03, 0.02);
    add(wg, new THREE.BoxGeometry(ww + 0.16, 0.09, 0.12), frame, 0, -hh / 2 - 0.03, 0.02);
    add(wg, new THREE.BoxGeometry(0.07, hh, 0.1), frame, 0, 0, 0.04);
    add(wg, new THREE.BoxGeometry(ww, 0.07, 0.1), frame, 0, 0, 0.04);
  }
  for (const sx of [-1, 1]) windowAt(sx * w * 0.3, base + wh * 0.58, d / 2 + 0.04, 0);
  for (const sx of [-1, 1]) { windowAt(sx * (w / 2 + 0.04), base + wh * 0.58, -d * 0.16, sx * Math.PI / 2); windowAt(sx * (w / 2 + 0.04), base + wh * 0.58, d * 0.18, sx * Math.PI / 2); }
  // round shields on gable
  const shieldCols = ['#7a2e2a', '#2f4c63', '#8a6a36'];
  for (let i = 0; i < 2; i++) {
    const sx = i === 0 ? -1 : 1;
    const sg = new THREE.Group(); sg.position.set(sx * w * 0.22, base + wh + roofH * 0.36, d / 2 + 0.14); g.add(sg);
    add(sg, new THREE.CylinderGeometry(0.42, 0.42, 0.07, 12), mat(shieldCols[i], 0.8), 0, 0, 0, Math.PI / 2);
    add(sg, new THREE.TorusGeometry(0.43, 0.045, 5, 14), M.ironLight, 0, 0, 0.04);
    add(sg, new THREE.SphereGeometry(0.11, 7, 5), M.gold, 0, 0, 0.08, 0, 0, 0, 1, 1, 0.6);
  }
  // side lean-to / chimney
  add(g, new THREE.BoxGeometry(0.65, 1.5, 0.65), M.stoneDark, w * 0.28, eave + roofH * 0.72, -d * 0.24);
  if (banner) {
    const b = createBanner(banner, 2.2, 0.75);
    b.position.set(-w / 2 - 0.25, base, d / 2 - 0.3); g.add(b);
  }
  shadow(g);
  return { group: g, radius: Math.max(w, d) * 0.58, w, d, h: base + wh + roofH };
}

/* ------------------------------ FIRE ------------------------------- */
export function createFire(scale = 1, color = C.fire, withLight = true) {
  const g = new THREE.Group();
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2;
    add(g, new THREE.DodecahedronGeometry(0.24 + (i % 3) * 0.05, 0), i % 2 ? M.stone : M.stoneDark, Math.cos(a) * 0.62, 0.1, Math.sin(a) * 0.62, i, i * 2, 0);
  }
  for (let i = 0; i < 4; i++) add(g, new THREE.CylinderGeometry(0.09, 0.1, 1.25, 6), M.woodDark, 0, 0.26, 0, Math.PI / 2 - 0.35, i * Math.PI / 2 + 0.4, 0);
  add(g, new THREE.CircleGeometry(0.72, 10), mat('#261812', 1), 0, 0.03, 0, -Math.PI / 2);
  const flameMat = new THREE.MeshStandardMaterial({ color: '#4a1a05', emissive: color, emissiveIntensity: 0.92, roughness: 0.7, flatShading: true });
  const coreMat = new THREE.MeshStandardMaterial({ color: '#5a2a06', emissive: '#ffb03a', emissiveIntensity: 1.2, roughness: 0.7, flatShading: true });
  const flame = new THREE.Group(); flame.position.y = 0.25; g.add(flame);
  add(flame, new THREE.ConeGeometry(0.5, 1.25, 6), flameMat, 0, 0.6, 0);
  add(flame, new THREE.ConeGeometry(0.32, 1.0, 5), flameMat, 0.22, 0.48, 0.12, 0, 0, -0.28);
  add(flame, new THREE.ConeGeometry(0.28, 0.95, 5), flameMat, -0.2, 0.45, -0.1, 0.12, 0, 0.25);
  add(flame, new THREE.ConeGeometry(0.24, 0.85, 5), coreMat, 0, 0.42, 0);
  flame.scale.setScalar(scale);
  g.scale.setScalar(Math.max(0.8, scale));
  let light = null;
  if (withLight) { light = new THREE.PointLight(color, 26 * scale, 26 * scale, 1.8); light.position.set(0, 1.2 * scale, 0); g.add(light); }
  shadow(g);
  flame.traverse(o => { if (o.isMesh) o.castShadow = false; });
  return { group: g, flame, flameMat, coreMat, light, intensity: light ? light.intensity : 0, baseColor: color, scale };
}

/* ----------------------------- BANNER ------------------------------ */
export function createBanner(color = '#7d2c29', height = 4.5, width = 1.3, emblem = true) {
  const g = new THREE.Group();
  add(g, new THREE.CylinderGeometry(0.055, 0.075, height, 6), M.woodDark, 0, height / 2, 0);
  add(g, new THREE.SphereGeometry(0.1, 6, 5), M.gold, 0, height + 0.04, 0);
  add(g, new THREE.CylinderGeometry(0.035, 0.035, width + 0.2, 5), M.gold, 0, height - 0.28, 0, 0, 0, Math.PI / 2);
  const clothMat = new THREE.MeshStandardMaterial({ color, roughness: 0.95, side: THREE.DoubleSide });
  const cloth = add(g, new THREE.PlaneGeometry(width, height * 0.46, 4, 6), clothMat, width * 0.17, height - 0.3 - height * 0.23, 0.01);
  // swallow-tail cut via vertex displacement (bottom center up)
  const p = cloth.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { if (p.getY(i) < -height * 0.2) p.setY(i, p.getY(i) + (1 - Math.abs(p.getX(i)) / (width * 0.5)) * 0.45 * -1 + 0.0); }
  p.needsUpdate = true;
  // simpler offset cloth anchor: shift so top edge hangs from bar
  cloth.position.y = height - 0.32; cloth.geometry.translate(0, -height * 0.23, 0);
  if (emblem) add(g, new THREE.TorusGeometry(width * 0.2, 0.045, 5, 12), M.gold, width * 0.17, height - 0.3 - height * 0.18, 0.04);
  return Object.assign(g, { userData: { cloth, clothMat } });
}

/* ------------------------------ CAGE ------------------------------- */
export function createCage() {
  const g = new THREE.Group();
  add(g, new THREE.CylinderGeometry(1.35, 1.45, 0.18, 10), M.stoneDark, 0, 0.09, 0);
  add(g, new THREE.TorusGeometry(1.25, 0.07, 6, 16), M.iron, 0, 0.3, 0, Math.PI / 2);
  add(g, new THREE.TorusGeometry(1.1, 0.07, 6, 16), M.iron, 0, 2.65, 0, Math.PI / 2);
  const bars = [];
  for (let i = 0; i < 11; i++) {
    const a = i / 11 * Math.PI * 2;
    bars.push(add(g, new THREE.CylinderGeometry(0.05, 0.055, 2.45, 5), M.iron, Math.cos(a) * 1.17, 1.47, Math.sin(a) * 1.17));
  }
  for (let i = 0; i < 4; i++) {
    const a = i / 4 * Math.PI * 2 + Math.PI / 4;
    add(g, new THREE.BoxGeometry(0.08, 0.08, 1.25), M.iron, Math.cos(a) * 0.56, 2.72, Math.sin(a) * 0.56, 0, -a + Math.PI / 2, 0, 1, 1, 1);
  }
  add(g, new THREE.BoxGeometry(0.32, 0.36, 0.14), M.gold, -0.55, 1.2, 1.04, 0, 0.5, 0);
  const ring = add(g, new THREE.TorusGeometry(0.12, 0.035, 5, 10), M.gold, -0.42, 1.1, 1.12, 0, 0.5, 0);
  shadow(g);
  return { group: g, bars, ring };
}

/* ------------------------------ TENT ------------------------------- */
export function createTent(color = M.canvasRed, scale = 1) {
  const g = new THREE.Group();
  const w = 3.2, d = 3.6, h = 2.5;
  add(g, new THREE.BoxGeometry(w + 0.3, 0.12, d + 0.3), M.woodDark, 0, 0.06, 0);
  const tri = new THREE.Shape(); tri.moveTo(-w / 2, 0); tri.lineTo(w / 2, 0); tri.lineTo(0, h); tri.closePath();
  const gable = new THREE.ShapeGeometry(tri);
  add(g, gable, color, 0, 0.12, d / 2);
  add(g, gable, color, 0, 0.12, -d / 2, 0, Math.PI, 0);
  const slope = Math.hypot(w / 2, h), ang = Math.atan2(h, w / 2);
  add(g, new THREE.BoxGeometry(slope + 0.15, 0.1, d + 0.35), color, -w / 4, 0.12 + h / 2, 0, 0, 0, ang);
  add(g, new THREE.BoxGeometry(slope + 0.15, 0.1, d + 0.35), color, w / 4, 0.12 + h / 2, 0, 0, 0, -ang);
  add(g, new THREE.CylinderGeometry(0.055, 0.055, h + 0.6, 6), M.woodDark, 0, h / 2 + 0.35, d / 2 + 0.06);
  add(g, new THREE.CylinderGeometry(0.055, 0.055, h + 0.6, 6), M.woodDark, 0, h / 2 + 0.35, -d / 2 - 0.06);
  add(g, new THREE.CylinderGeometry(0.055, 0.055, d + 0.7, 6), M.woodDark, 0, h + 0.6, 0, Math.PI / 2);
  const dark = mat('#1a1310', 1);
  const opening = add(g, new THREE.CircleGeometry(0.75, 3), dark, 0, 0.85, d / 2 + 0.02);
  opening.scale.set(0.8, 1.25, 1);
  add(g, new THREE.BoxGeometry(0.05, 1.9, 0.07), M.gold, -0.5, 0.95, d / 2 + 0.06, 0, 0, 0.28);
  add(g, new THREE.BoxGeometry(0.05, 1.9, 0.07), M.gold, 0.5, 0.95, d / 2 + 0.06, 0, 0, -0.28);
  g.scale.setScalar(scale);
  shadow(g);
  return g;
}

/* ----------------------------- CRYSTAL ----------------------------- */
export function createCrystal() {
  const g = new THREE.Group();
  add(g, new THREE.CylinderGeometry(1.55, 2.0, 0.5, 9), M.stoneDark, 0, 0.25, 0);
  add(g, new THREE.CylinderGeometry(1.15, 1.5, 0.45, 8), M.stone, 0, 0.68, 0);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3; add(g, new THREE.BoxGeometry(0.5, 0.36, 0.5), M.stoneLight, Math.cos(a) * 1.4, 0.72 + (i % 2) * 0.25, Math.sin(a) * 1.4, 0.3, a, 0.2); }
  const matCrystal = new THREE.MeshStandardMaterial({ color: '#0d2a38', emissive: '#43cfff', emissiveIntensity: 2.1, roughness: 0.18, metalness: 0.3, flatShading: true });
  const shards = [];
  const main = add(g, new THREE.OctahedronGeometry(0.95, 0), matCrystal, 0, 2.6, 0, 0, 0, 0, 0.62, 1.35, 0.62);
  shards.push(main);
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * Math.PI * 2;
    const s = add(g, new THREE.OctahedronGeometry(0.5, 0), matCrystal, Math.cos(a) * 1.05, 1.7 + i * 0.22, Math.sin(a) * 1.05, 0.2, a, 0.15, 0.55, 1.2, 0.55);
    s.userData.orbit = a; s.userData.baseY = s.position.y; s.userData.r = 1.05;
    shards.push(s);
  }
  const beamMat = new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const beam = add(g, new THREE.CylinderGeometry(0.55, 1.1, 46, 10, 1, true), beamMat, 0, 25, 0);
  beam.visible = false;
  const halo = new THREE.MeshBasicMaterial({ color: '#5fd8ff', transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const ring = add(g, new THREE.TorusGeometry(1.75, 0.05, 6, 32), halo, 0, 1.0, 0, Math.PI / 2);
  shadow(g);
  shards.forEach(s => { s.castShadow = false; });
  return { group: g, shards, mat: matCrystal, beam, beamMat, ring, halo, main };
}

/* --------------------------- RUINS: CIRCLE -------------------------- */
export function createStoneCircle(seeded) {
  const g = new THREE.Group();
  const rng = seeded;
  const rune = glowMat(C.rune, 1.5);
  const n = 9;
  for (let i = 0; i < n; i++) {
    if (i === 2) continue; // broken gap
    const a = i / n * Math.PI * 2;
    const h = 4.2 + rng() * 1.8, w = 1.25 + rng() * 0.35;
    const stone = add(g, new THREE.BoxGeometry(w, h, 0.85), i % 2 ? M.stone : M.stoneDark, Math.cos(a) * 7.2, h / 2 - 0.1, Math.sin(a) * 7.2, (rng() - 0.5) * 0.12, -a + Math.PI / 2, (rng() - 0.5) * 0.12);
    for (let r = 0; r < 3; r++) add(stone, new THREE.BoxGeometry(0.09, 0.5, 0.06), rune, -0.18 + (r % 2) * 0.36, 0.5 + r * 0.62, 0.45, 0, 0, (r - 1) * 0.5);
  }
  // fallen stone
  add(g, new THREE.BoxGeometry(1.3, 0.8, 3.6), M.stone, 4.2, 0.35, 4.4, 0.1, 0.9, 0.05);
  // central altar
  add(g, new THREE.CylinderGeometry(2.7, 3.0, 0.35, 10), M.stoneDark, 0, 0.17, 0);
  add(g, new THREE.BoxGeometry(2.2, 0.85, 1.3), M.stone, 0, 0.75, 0);
  add(g, new THREE.BoxGeometry(2.5, 0.18, 1.6), M.stoneLight, 0, 1.25, 0);
  add(g, new THREE.TorusGeometry(0.42, 0.07, 6, 16), rune, 0, 1.38, 0, Math.PI / 2);
  add(g, new THREE.OctahedronGeometry(0.22, 0), rune, 0, 1.72, 0, 0, 0, 0, 0.7, 1.3, 0.7);
  // broken lintel arch near gap
  add(g, new THREE.BoxGeometry(0.95, 5.4, 0.95), M.stone, -1.35, 2.65, -7.4, 0, 0, 0.04);
  add(g, new THREE.BoxGeometry(0.95, 5.1, 0.95), M.stoneDark, 1.5, 2.5, -7.4, 0, 0, -0.05);
  add(g, new THREE.BoxGeometry(3.3, 0.8, 1.1), M.stoneLight, 0.2, 5.45, -7.4, 0, 0, 0.06);
  shadow(g);
  const colliders = [];
  for (let i = 0; i < n; i++) { if (i === 2) continue; const a = i / n * Math.PI * 2; colliders.push({ x: Math.cos(a) * 7.2, z: Math.sin(a) * 7.2, r: 0.95, h: 5, type: 'ruin' }); }
  colliders.push({ x: 4.2, z: 4.4, r: 1.3, h: 1.2, type: 'ruin' }, { x: 0, z: 0, r: 1.8, h: 1.6, type: 'ruin' }, { x: -1.35, z: -7.4, r: 0.85, h: 5.5, type: 'ruin' }, { x: 1.5, z: -7.4, r: 0.85, h: 5.5, type: 'ruin' });
  return { group: g, colliders };
}

/* --------------------------- RUINS: TEMPLE -------------------------- */
export function createTemple() {
  const g = new THREE.Group();
  const rune = glowMat(C.rune, 1.7);
  add(g, new THREE.CylinderGeometry(8.2, 8.8, 0.5, 10), M.stoneDark, 0, 0.25, 0);
  add(g, new THREE.CylinderGeometry(6.6, 6.9, 0.5, 10), M.stone, 0, 0.75, 0);
  add(g, new THREE.CylinderGeometry(4.9, 5.2, 0.5, 10), M.stoneLight, 0, 1.25, 0);
  const pcs = [];
  for (let i = 0; i < 3; i++) add(g, new THREE.BoxGeometry(2.8 - i * 0.35, 0.45, 0.8), M.stoneLight, 0, 0.2 + i * 0.45, 9.0 - i * 0.55);
  // columns
  const cols = [];
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2 + 0.25;
    if (i === 5) continue;
    const h = i === 0 || i === 6 ? 5.8 : 3.2 + (i % 3) * 0.8;
    const x = Math.cos(a) * 6.6, z = Math.sin(a) * 6.6;
    add(g, new THREE.CylinderGeometry(0.62, 0.72, 0.45, 9), M.stoneLight, x, 1.2, z);
    add(g, new THREE.CylinderGeometry(0.46, 0.52, h, 9), M.stone, x, 1.42 + h / 2, z, (i % 2 ? 0.03 : -0.03), 0, 0.02);
    for (let k = 0; k < 4; k++) add(g, new THREE.CylinderGeometry(0.49, 0.5, 0.12, 9), M.stoneDark, x, 1.8 + k * (h / 4.3), z);
    if (i === 0 || i === 6) add(g, new THREE.BoxGeometry(1.25, 0.4, 1.25), M.stoneLight, x, 1.42 + h + 0.18, z);
    pcs.push({ x, z, r: 0.8, h: h + 1, type: 'ruin' });
  }
  // lintel between the two tall columns (they are at i=0 and i=6 → adjacent around the 7-ring; just bridge them with a beam)
  const a0 = 0.25, a1 = 6 / 7 * Math.PI * 2 + 0.25;
  const x0 = Math.cos(a0) * 6.6, z0 = Math.sin(a0) * 6.6, x1 = Math.cos(a1) * 6.6, z1 = Math.sin(a1) * 6.6;
  const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, len = Math.hypot(x1 - x0, z1 - z0);
  add(g, new THREE.BoxGeometry(len + 1.6, 0.75, 1.15), M.stoneLight, mx, 1.42 + 5.8 + 0.62, mz, 0, Math.atan2(-(z1 - z0), x1 - x0), 0);
  // altar with glowing rune basin
  add(g, new THREE.BoxGeometry(2.6, 1.1, 2.0), M.stoneDark, 0, 2.05, 0);
  add(g, new THREE.BoxGeometry(3.0, 0.25, 2.4), M.stoneLight, 0, 2.72, 0);
  add(g, new THREE.CylinderGeometry(0.62, 0.45, 0.35, 8), M.iron, 0, 3.0, 0);
  const orb = add(g, new THREE.IcosahedronGeometry(0.36, 0), rune, 0, 3.55, 0);
  add(g, new THREE.TorusGeometry(1.4, 0.06, 6, 24), rune, 0, 1.56, 0, Math.PI / 2);
  pcs.push({ x: 0, z: 0, r: 1.9, h: 2.6, type: 'ruin' });
  shadow(g);
  orb.castShadow = false;
  return { group: g, colliders: pcs, orb };
}

/* ------------------------------ ARENA ------------------------------ */
export function createArena() {
  const g = new THREE.Group();
  const rune = glowMat('#6fe0ff', 1.8);
  const gold = glowMat('#ffbf5e', 1.4);
  // stone floor disc + rings
  const floorTex = makeArenaTexture();
  const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, color: '#9aa0a0', roughness: 0.92, metalness: 0.05 });
  const floor = add(g, new THREE.CircleGeometry(21, 48), floorMat, 0, 0.08, 0, -Math.PI / 2);
  floor.receiveShadow = true;
  // monoliths
  const cols = [];
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * Math.PI * 2 + 0.15;
    const x = Math.cos(a) * 23, z = Math.sin(a) * 23;
    const h = 7.0 + (i % 3) * 1.4, w = 2.2;
    const stone = add(g, new THREE.BoxGeometry(w, h, 1.5), i % 2 ? M.stoneDark : M.stone, x, h / 2, z, (i % 2 ? 0.05 : -0.04), -a + Math.PI / 2, (i % 3 - 1) * 0.05);
    for (let k = 0; k < 4; k++) add(stone, new THREE.BoxGeometry(0.14, 0.8, 0.08), k % 2 ? rune : gold, (k % 2 ? 0.32 : -0.32), -h * 0.32 + k * h * 0.21, 0.8, 0, 0, (k - 1.5) * 0.35);
    // top horn stones
    add(g, new THREE.ConeGeometry(0.5, 2.0, 5), M.stone, x + Math.cos(a) * 0.4, h + 0.8, z + Math.sin(a) * 0.4, 0, -a, 0.25);
    cols.push({ x, z, r: 1.5, h, type: 'ruin' });
  }
  // inner rune ring
  add(g, new THREE.TorusGeometry(15.5, 0.1, 6, 64), rune, 0, 0.16, 0, Math.PI / 2).castShadow = false;
  add(g, new THREE.TorusGeometry(9.5, 0.07, 5, 48), gold, 0, 0.16, 0, Math.PI / 2).castShadow = false;
  // braziers (four) with blue flames
  const braziers = [];
  for (let i = 0; i < 4; i++) {
    const a = i / 4 * Math.PI * 2 + Math.PI / 4;
    const x = Math.cos(a) * 18, z = Math.sin(a) * 18;
    add(g, new THREE.CylinderGeometry(0.75, 1.0, 0.35, 8), M.iron, x, 0.24, z);
    add(g, new THREE.CylinderGeometry(0.3, 0.55, 1.3, 7), M.stoneDark, x, 0.95, z);
    add(g, new THREE.CylinderGeometry(1.0, 0.55, 0.5, 8), M.iron, x, 1.85, z);
    const bm = new THREE.MeshStandardMaterial({ color: '#06171c', emissive: '#55d6ff', emissiveIntensity: 2.3, roughness: 0.6, flatShading: true });
    const fl = add(g, new THREE.ConeGeometry(0.55, 1.5, 6), bm, x, 2.65, z);
    fl.castShadow = false;
    const b = add(g, new THREE.ConeGeometry(0.3, 1.0, 5), bm, x + 0.2, 2.5, z, 0, 0, -0.3); b.castShadow = false;
    braziers.push({ x, z, flame: fl, mat: bm });
    cols.push({ x, z, r: 0.9, h: 2.2, type: 'ruin' });
  }
  // giant ribs & skull for atmosphere
  for (let i = 0; i < 5; i++) {
    const sx = i < 3 ? -1 : 1, off = i < 3 ? i : i - 3;
    add(g, new THREE.TorusGeometry(3.2 + off * 0.4, 0.3, 6, 12, Math.PI * 0.8), mat('#bfb7a3', 0.9), sx * (27 + off * 1.6), 1.5, -12 + off * 4, 0, sx * 0.35, -Math.PI * 0.4, 1, 1, 0.5);
  }
  const skull = new THREE.Group(); skull.position.set(25, 1.6, 13); skull.rotation.y = -0.8; g.add(skull);
  add(skull, new THREE.SphereGeometry(2.3, 9, 7), mat('#c7bfab', 0.92), 0, 0, 0, 0, 0, 0, 1, 0.9, 1.15);
  add(skull, new THREE.BoxGeometry(2.2, 1.2, 2.2), mat('#c7bfab', 0.92), 0, -1.2, 0.9);
  for (const sx of [-1, 1]) { add(skull, new THREE.SphereGeometry(0.55, 7, 5), mat('#14191d', 1), sx * 0.85, 0.15, 1.85); add(skull, new THREE.ConeGeometry(0.35, 2.6, 6), mat('#c7bfab', 0.92), sx * 1.2, 1.5, -0.2, 0.2, 0, sx * -0.8); }
  shadow(g, true, false);
  floor.castShadow = false;
  return { group: g, colliders: cols, braziers, rune };
}
function makeArenaTexture() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const x = cv.getContext('2d');
  x.fillStyle = '#777d7d'; x.fillRect(0, 0, 512, 512);
  const rng = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  for (let i = 0; i < 420; i++) { x.fillStyle = `rgba(${20 + rng() * 60},${24 + rng() * 60},${26 + rng() * 55},${0.05 + rng() * 0.14})`; const s = 8 + rng() * 38; x.fillRect(rng() * 512, rng() * 512, s, s * (0.5 + rng())); }
  x.strokeStyle = 'rgba(20,28,32,0.65)'; x.lineWidth = 3;
  for (let i = 0; i < 28; i++) { x.beginPath(); let px = rng() * 512, py = rng() * 512; x.moveTo(px, py); for (let j = 0; j < 5; j++) { px += (rng() - 0.5) * 70; py += (rng() - 0.5) * 70; x.lineTo(px, py); } x.stroke(); }
  x.strokeStyle = 'rgba(130,220,255,0.55)'; x.lineWidth = 5; x.beginPath(); x.arc(256, 256, 196, 0, Math.PI * 2); x.stroke();
  x.strokeStyle = 'rgba(255,196,110,0.5)'; x.lineWidth = 3; x.beginPath(); x.arc(256, 256, 118, 0, Math.PI * 2); x.stroke();
  x.save(); x.translate(256, 256);
  for (let i = 0; i < 12; i++) { x.rotate(Math.PI / 6); x.fillStyle = i % 2 ? 'rgba(120,215,255,0.5)' : 'rgba(255,195,105,0.45)'; x.fillRect(-3, -186, 6, 42); x.fillRect(-6, -171, 12, 5); }
  x.restore();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

/* ------------------------------ ASGARD ----------------------------- */
export function createAsgard() {
  const g = new THREE.Group();
  const lightGold = mat('#e2bd72', 0.32, 0.82);
  const rune = glowMat(C.runeGold, 1.8);
  const cyan = glowMat('#8fe6ff', 1.9);
  const ember = glowMat('#ffe6b0', 2.4);
  const TAU = Math.PI * 2;
  // stepped golden dais — its inner plaza is flush with the terrain when placed at h - 0.98
  add(g, new THREE.CylinderGeometry(15.2, 16.2, 0.5, 40), M.stoneDark, 0, 0.22, 0);
  add(g, new THREE.CylinderGeometry(13.0, 13.6, 0.34, 40), M.stone, 0, 0.61, 0);
  add(g, new THREE.CylinderGeometry(10.2, 10.5, 0.24, 40), M.stoneLight, 0, 0.88, 0);
  add(g, new THREE.CylinderGeometry(8.6, 8.8, 0.16, 40), lightGold, 0, 0.98, 0);
  // glowing rings & rune spokes
  add(g, new THREE.TorusGeometry(9.5, 0.1, 6, 72), rune, 0, 1.07, 0, Math.PI / 2);
  add(g, new THREE.TorusGeometry(6.1, 0.07, 6, 56), cyan, 0, 1.07, 0, Math.PI / 2);
  add(g, new THREE.TorusGeometry(2.1, 0.06, 6, 36), rune, 0, 1.07, 0, Math.PI / 2);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU;
    add(g, new THREE.BoxGeometry(0.14, 0.035, 3.2), i % 2 ? rune : cyan, Math.cos(a) * 7.6, 1.07, Math.sin(a) * 7.6, 0, Math.PI / 2 - a, 0);
  }
  // colonnade
  const colliders = [];
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * TAU + Math.PI / 8;
    const x = Math.cos(a) * 12.0, z = Math.sin(a) * 12.0;
    add(g, new THREE.CylinderGeometry(0.95, 1.15, 0.5, 10), lightGold, x, 0.9, z);
    add(g, new THREE.CylinderGeometry(0.58, 0.72, 6.2, 10), M.stoneLight, x, 4.15, z);
    for (let k = 0; k < 3; k++) add(g, new THREE.TorusGeometry(0.7, 0.055, 6, 18), rune, x, 1.8 + k * 1.8, z, Math.PI / 2);
    add(g, new THREE.CylinderGeometry(0.95, 0.7, 0.45, 10), lightGold, x, 7.45, z);
    add(g, new THREE.OctahedronGeometry(0.38, 0), ember, x, 8.05, z, 0, 0, 0, 0.8, 1.4, 0.8);
    colliders.push({ x, z, r: 0.9, h: 7.5, type: 'ruin' });
  }
  // floating heart of the Bifröst
  add(g, new THREE.OctahedronGeometry(0.72, 1), ember, 0, 4.4, 0, 0, 0, 0, 0.85, 1.35, 0.85);
  add(g, new THREE.TorusGeometry(1.5, 0.07, 6, 32), rune, 0, 4.4, 0, Math.PI / 2);
  add(g, new THREE.TorusGeometry(2.2, 0.045, 6, 32), cyan, 0, 4.4, 0, 0.35, 0, 0.2);
  // two tall gate pillars framing the Bifröst path (south entrance)
  for (const sx of [-1, 1]) {
    add(g, new THREE.BoxGeometry(1.5, 9.2, 1.5), lightGold, sx * 3.4, 5.45, 11.6);
    add(g, new THREE.BoxGeometry(2.1, 0.55, 2.1), M.stoneLight, sx * 3.4, 10.1, 11.6);
    add(g, new THREE.BoxGeometry(0.6, 4.2, 0.12), cyan, sx * 3.4, 5.4, 12.37);
    colliders.push({ x: sx * 3.4, z: 11.6, r: 1.0, h: 10.4, type: 'ruin' });
  }
  add(g, new THREE.BoxGeometry(8.4, 0.9, 1.6), lightGold, 0, 10.3, 11.6);
  add(g, new THREE.BoxGeometry(4.2, 2.2, 0.25), ember, 0, 9.6, 12.1);
  shadow(g);
  g.traverse(o => { if (o.isMesh && o.material && o.material.emissiveIntensity > 1.5) o.castShadow = false; });
  return { group: g, colliders };
}

/* ------------------------------ PROPS ------------------------------ */
export function createBarrel() {
  const g = new THREE.Group();
  add(g, new THREE.CylinderGeometry(0.42, 0.42, 0.95, 10), M.woodLight, 0, 0.475, 0);
  add(g, new THREE.CylinderGeometry(0.48, 0.48, 0.12, 10), M.wood, 0, 0.2, 0);
  add(g, new THREE.CylinderGeometry(0.48, 0.48, 0.12, 10), M.wood, 0, 0.75, 0);
  add(g, new THREE.CylinderGeometry(0.46, 0.46, 0.06, 10), M.iron, 0, 0.48, 0);
  shadow(g);
  return g;
}
export function createCrate(s = 1) {
  const g = new THREE.Group();
  add(g, new THREE.BoxGeometry(0.85 * s, 0.85 * s, 0.85 * s), M.woodLight, 0, 0.425 * s, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(g, new THREE.BoxGeometry(0.1 * s, 0.88 * s, 0.1 * s), M.woodDark, sx * 0.39 * s, 0.425 * s, sz * 0.39 * s);
  add(g, new THREE.BoxGeometry(0.9 * s, 0.1 * s, 0.9 * s), M.woodDark, 0, 0.82 * s, 0);
  add(g, new THREE.BoxGeometry(0.9 * s, 0.1 * s, 0.9 * s), M.woodDark, 0, 0.1 * s, 0);
  shadow(g);
  return g;
}
export function createBasket() {
  const g = new THREE.Group();
  add(g, new THREE.CylinderGeometry(0.55, 0.42, 0.5, 9, 1, true), mat('#947449', 0.98, 0, { side: THREE.DoubleSide }), 0, 0.25, 0);
  add(g, new THREE.CylinderGeometry(0.44, 0.44, 0.06, 9), mat('#6d5434', 0.98), 0, 0.06, 0);
  add(g, new THREE.TorusGeometry(0.55, 0.05, 5, 14), mat('#b18f59', 0.9), 0, 0.5, 0, Math.PI / 2);
  const bread = mat('#c98a44', 0.85);
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; add(g, new THREE.SphereGeometry(0.18, 7, 5), bread, Math.cos(a) * 0.22, 0.5, Math.sin(a) * 0.22, 0, a, 0.2, 1.3, 0.75, 0.8); }
  add(g, new THREE.SphereGeometry(0.2, 7, 5), bread, 0, 0.62, 0, 0, 0, 0.3, 1.3, 0.7, 0.8);
  shadow(g);
  return g;
}
export function createWell() {
  const g = new THREE.Group();
  add(g, new THREE.CylinderGeometry(1.15, 1.25, 1.0, 10, 1, true), M.stone, 0, 0.5, 0).material.side = THREE.DoubleSide;
  add(g, new THREE.TorusGeometry(1.2, 0.14, 6, 14), M.stoneLight, 0, 1.0, 0, Math.PI / 2);
  add(g, new THREE.CircleGeometry(1.05, 10), mat('#17323c', 0.3, 0.5), 0, 0.25, 0, -Math.PI / 2);
  for (const sx of [-1, 1]) add(g, new THREE.CylinderGeometry(0.1, 0.12, 2.4, 6), M.woodDark, sx * 1.05, 1.2, 0);
  add(g, new THREE.CylinderGeometry(0.09, 0.09, 2.5, 6), M.wood, 0, 2.25, 0, 0, 0, Math.PI / 2);
  add(g, new THREE.BoxGeometry(3.0, 0.16, 1.7), M.roofRed, 0, 2.72, 0, 0.25, 0, 0);
  add(g, new THREE.BoxGeometry(3.0, 0.16, 1.7), M.roofRed, 0, 2.72, 0, -0.25, 0, 0);
  add(g, new THREE.CylinderGeometry(0.25, 0.22, 0.32, 8), M.woodLight, 0.3, 1.5, 0);
  shadow(g);
  return g;
}
export function createStall(color = '#7a3c33') {
  const g = new THREE.Group();
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(g, new THREE.CylinderGeometry(0.07, 0.08, 2.5, 5), M.woodDark, sx * 1.45, 1.25, sz * 0.75);
  const cMat = new THREE.MeshStandardMaterial({ color, roughness: 0.95, side: THREE.DoubleSide });
  add(g, new THREE.BoxGeometry(3.5, 0.08, 2.1), cMat, 0, 2.56, 0, 0.18, 0, 0);
  add(g, new THREE.BoxGeometry(3.4, 0.9, 0.06), cMat, 0, 2.1, 1.08, 0.05, 0, 0);
  add(g, new THREE.BoxGeometry(3.2, 0.12, 1.3), M.woodLight, 0, 1.0, 0.2);
  for (const sx of [-1, 1]) add(g, new THREE.BoxGeometry(0.12, 1.0, 1.2), M.woodDark, sx * 1.5, 0.5, 0.2);
  for (let i = 0; i < 4; i++) { const c = ['#b8573c', '#d2a04a', '#6d8a5c', '#a15a47'][i]; add(g, new THREE.SphereGeometry(0.16, 6, 5), mat(c, 0.85), -1.05 + i * 0.7, 1.17, 0.2 + (i % 2) * 0.3); }
  shadow(g);
  return g;
}
export function createWatchtower() {
  const g = new THREE.Group();
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(g, new THREE.CylinderGeometry(0.16, 0.22, 5.0, 6), M.woodDark, sx * 1.5, 2.5, sz * 1.5, sx * 0.04, 0, sz * -0.04);
  add(g, new THREE.BoxGeometry(3.9, 0.25, 3.9), M.wood, 0, 5.05, 0);
  for (const s of [-1, 1]) add(g, new THREE.BoxGeometry(4.0, 0.1, 0.1), M.woodLight, 0, 5.85, s * 1.9);
  for (const s of [-1, 1]) add(g, new THREE.BoxGeometry(0.1, 0.1, 4.0), M.woodLight, s * 1.9, 5.85, 0);
  for (const s of [-1, 1]) { add(g, new THREE.BoxGeometry(0.12, 0.9, 0.12), M.woodDark, s * 1.9, 5.45, 1.9); add(g, new THREE.BoxGeometry(0.12, 0.9, 0.12), M.woodDark, s * 1.9, 5.45, -1.9); }
  add(g, new THREE.BoxGeometry(4.3, 0.14, 4.3), mat('#5f3a2c', 0.95), 0, 7.1, 0, 0.15, 0, 0);
  shadow(g);
  return g;
}
export function createBoat() {
  const g = new THREE.Group();
  const hull = new THREE.Shape(); hull.moveTo(-0.8, -2.2); hull.quadraticCurveTo(-1.05, -0.2, -0.7, 1.2); hull.quadraticCurveTo(-0.3, 2.5, 0, 2.75); hull.quadraticCurveTo(0.3, 2.5, 0.7, 1.2); hull.quadraticCurveTo(1.05, -0.2, 0.8, -2.2); hull.quadraticCurveTo(0, -2.5, -0.8, -2.2);
  const geo = new THREE.ExtrudeGeometry(hull, { depth: 0.75, bevelEnabled: false });
  add(g, geo, M.woodLight, 0, 0, 0, Math.PI / 2, 0, 0, 1, 1, 1);
  add(g, new THREE.BoxGeometry(0.2, 0.14, 4.0), M.woodDark, 0, 0.62, 0.1);
  add(g, new THREE.BoxGeometry(1.45, 0.1, 0.35), M.woodDark, 0, 0.52, 1.0);
  add(g, new THREE.BoxGeometry(1.3, 0.1, 0.35), M.woodDark, 0, 0.52, -1.1);
  add(g, new THREE.CylinderGeometry(0.045, 0.05, 2.8, 6), M.wood, 0.55, 0.7, 0.2, 0.2, 0, 0.5);
  shadow(g);
  return g;
}

/* ------------------------------ PALISADE --------------------------- */
export function createPalisade(radius, gapAngle, seed = 1) {
  const g = new THREE.Group();
  const cols = [];
  let s = seed;
  const rng = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const N = 46;
  for (let i = 0; i < N; i++) {
    const a = i / N * Math.PI * 2;
    let d = Math.atan2(Math.sin(a - gapAngle), Math.cos(a - gapAngle));
    if (Math.abs(d) < 0.34) continue;
    const h = 2.9 + rng() * 0.7, rr = radius + (rng() - 0.5) * 0.25;
    const x = Math.cos(a) * rr, z = Math.sin(a) * rr;
    add(g, new THREE.CylinderGeometry(0.24, 0.29, h, 6), i % 3 === 0 ? M.woodDark : M.wood, x, h / 2, z, (rng() - 0.5) * 0.06, 0, (rng() - 0.5) * 0.06);
    add(g, new THREE.ConeGeometry(0.25, 0.6, 6), M.woodLight, x, h + 0.26, z);
    if (i % 5 === 0) cols.push({ x, z, r: 0.42, h: h + 0.5, type: 'wood' });
  }
  // horizontal rails as segmented torus arcs
  for (const y of [1.0, 2.2]) {
    const arc = new THREE.TorusGeometry(radius, 0.09, 5, 40, Math.PI * 2 - 0.72);
    add(g, arc, M.woodDark, 0, y, 0, Math.PI / 2, 0, gapAngle + 0.36).castShadow = true;
  }
  shadow(g);
  return { group: g, colliders: cols };
}

/* --------------------------- SMALL DECOR --------------------------- */
export function createRuneStone() {
  const g = new THREE.Group();
  add(g, new THREE.BoxGeometry(0.9, 2.6, 0.45), M.stoneDark, 0, 1.2, 0, 0, 0, 0.04);
  const rune = glowMat('#6fe0ff', 1.3);
  add(g, new THREE.BoxGeometry(0.08, 1.3, 0.04), rune, 0, 1.3, 0.24);
  add(g, new THREE.BoxGeometry(0.42, 0.08, 0.04), rune, 0, 1.55, 0.24, 0, 0, 0.5);
  add(g, new THREE.BoxGeometry(0.42, 0.08, 0.04), rune, 0, 1.15, 0.24, 0, 0, -0.5);
  shadow(g);
  return g;
}
export function createShieldProp(color = '#7b2e2a') {
  const g = new THREE.Group();
  add(g, new THREE.CylinderGeometry(0.48, 0.48, 0.09, 14), mat(color, 0.8), 0, 0, 0, Math.PI / 2);
  add(g, new THREE.TorusGeometry(0.49, 0.055, 6, 16), M.ironLight, 0, 0, 0.04);
  add(g, new THREE.SphereGeometry(0.13, 8, 6), M.ironLight, 0, 0, 0.09, 0, 0, 0, 1, 1, 0.6);
  g.castShadow = true;
  return g;
}
export function createFence(length = 4) {
  const g = new THREE.Group();
  const n = Math.ceil(length / 1.2);
  for (let i = 0; i <= n; i++) add(g, new THREE.BoxGeometry(0.14, 1.15, 0.14), M.woodDark, -length / 2 + i * (length / n), 0.55, 0, 0, 0, (i % 2 ? 0.04 : -0.03));
  for (const y of [0.45, 0.9]) add(g, new THREE.BoxGeometry(length + 0.2, 0.11, 0.1), M.wood, 0, y, 0);
  shadow(g);
  return g;
}
export function createLogPile() {
  const g = new THREE.Group();
  for (let row = 0; row < 3; row++) for (let i = 0; i < 4 - row; i++) add(g, new THREE.CylinderGeometry(0.19, 0.19, 2.6, 7), M.woodLight, -0.6 + i * 0.4 + row * 0.2, 0.2 + row * 0.34, 0, 0, 0, Math.PI / 2);
  shadow(g);
  return g;
}
export function createCampTable() {
  const g = new THREE.Group();
  add(g, new THREE.BoxGeometry(2.6, 0.14, 1.1), M.woodLight, 0, 0.9, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(g, new THREE.BoxGeometry(0.12, 0.85, 0.12), M.woodDark, sx * 1.1, 0.43, sz * 0.4);
  add(g, new THREE.CylinderGeometry(0.09, 0.11, 0.35, 7), M.iron, 0.55, 1.12, 0.1);
  add(g, new THREE.BoxGeometry(0.7, 0.045, 0.15), M.ironLight, 0.2, 1.18, 0.1, 0, 0.4, 0.5);
  shadow(g);
  return g;
}

export { M as SM };
