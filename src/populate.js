import * as THREE from 'three';
import { POI_BY_ID, CAMP_DEFS, CAMP_DEFS as CAMPS } from './data.js';
import { heightAt, POI_H } from './terrain.js';
import {
  MAT, createHouse, createTent, createBonfire, createBanner, createTotem, createRuneStone, createColumn,
  createCrate, createBarrel, createDryingRack, createCart, createCrystal,
} from './structures.js';
import { rand, mulberry32, TAU } from './utils.js';

const PI = Math.PI;
const VILLAGER_NAMES = ['Astrid', 'Bjorn', 'Hilda', 'Eirik', 'Sigrid', 'Halfdan', 'Leif', 'Freya', 'Ulf', 'Ragna', 'Sven', 'Mira', 'Torvald', 'Ylva', 'Gunnar', 'Solveig'];
const PALETTES = [
  { tunic: 0x7b4e36, cloak: 0x40556b, hair: 0x8a5a34, apron: 0xb9a37c, hat: 'hood' },
  { tunic: 0x556b47, cloak: 0x6b4a3a, hair: 0x3d2c22, apron: 0xc2ad86, hat: 'straw' },
  { tunic: 0x6a4b62, cloak: 0x3f4a63, hair: 0xc5a05a, apron: 0xa8957c, hat: 'hood', female: true },
  { tunic: 0x7d5a3a, cloak: 0x4f3b2e, hair: 0x6b4a2e, apron: 0xcdb68e, hat: 'helmet' },
  { tunic: 0x4d6273, cloak: 0x5a3a3f, hair: 0x9a7440, apron: 0xb7a181, hat: 'straw', female: true },
  { tunic: 0x6e5a44, cloak: 0x3b4c48, hair: 0x4a372a, apron: 0xb9a37c, hat: 'hood', old: true },
];
let nameIdx = 0;
const nextName = () => VILLAGER_NAMES[nameIdx++ % VILLAGER_NAMES.length];

function addCollider(world, x, z, r, y, top, kind, player = true) {
  world.colliders.push({ x, z, r, y, top, kind, player });
}

export function addBannerAt(world, x, z, ry, color, opts = {}) {
  const y = heightAt(x, z);
  const b = createBanner({ color, ...opts });
  b.group.position.set(x, y, z); b.group.rotation.y = ry;
  world.scene.add(b.group); world.banners.push(b); return b;
}
export function addBonfireAt(world, x, z, opts = {}) {
  const y = heightAt(x, z);
  const bf = createBonfire(opts);
  bf.group.position.set(x, y, z); world.scene.add(bf.group);
  bf.x = x; bf.z = z; bf.y = y; world.bonfires.push(bf);
  addCollider(world, x, z, 1.25 * (opts.scale || 1), y - 0.3, y + 2.0, 'fire', true);
  return bf;
}
export function spawnProp(world, kind, x, z, ry = 0, scale = 1) {
  const g = kind === 'barrel' ? createBarrel() : kind === 'crate' ? createCrate() : createBarrel();
  const y = heightAt(x, z);
  g.scale.setScalar(scale); g.rotation.y = ry;
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
  world.scene.add(g);
  const rest = (kind === 'barrel' ? 0.48 : 0.47) * scale;
  const pos = new THREE.Vector3(x, y + rest, z);
  g.position.copy(pos);
  const prop = { mesh: g, pos, home: pos.clone(), vel: new THREE.Vector3(), angVel: new THREE.Vector3(), yaw: ry, spin: 0, radius: 0.55 * scale, rest, kind, mass: 1 };
  world.props.push(prop); return prop;
}

function addHouseAt(world, cx, cz, ang, dist, o) {
  const x = cx + Math.sin(ang) * dist, z = cz + Math.cos(ang) * dist;
  const y = heightAt(x, z);
  const h = createHouse(o);
  h.group.position.set(x, y, z);
  h.group.rotation.y = ang + PI; // face the village centre
  world.scene.add(h.group);
  const r = Math.hypot(h.w, h.d) * 0.37;
  addCollider(world, x, z, r, y - 0.5, y + h.height, 'house', true);
  return { x, z, y, w: h.w, d: h.d, ry: ang + PI };
}

function addNpcSpawn(world, o) {
  const y = heightAt(o.x, o.z);
  world.npcSpawns.push({ ...o, y, home: { x: o.x, z: o.z } });
}

function addFenceArc(world, cx, cz, radius, a0, a1, posts = 10) {
  const rx = mulberry32(Math.floor(cx * 13 + cz * 7 + 99));
  const roots = new THREE.Group();
  const prev = new THREE.Vector3();
  for (let i = 0; i <= posts; i++) {
    const a = a0 + (a1 - a0) * (i / posts);
    const x = cx + Math.sin(a) * radius, z = cz + Math.cos(a) * radius, y = heightAt(x, z);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 1.5, 5), MAT.wood);
    post.position.set(x, y + 0.7, z); post.rotation.z = (rx() - 0.5) * 0.2; post.castShadow = true; roots.add(post);
    const top = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.32, 5), MAT.wood);
    top.position.set(x, y + 1.58, z); roots.add(top);
    if (i > 0) {
      const p = new THREE.Vector3(x, y, z);
      const mid = p.clone().add(prev).multiplyScalar(0.5); const len = p.distanceTo(prev);
      const yaw = Math.atan2(p.x - prev.x, p.z - prev.z);
      for (const hgt of [0.55, 1.05]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, len), MAT.woodLight);
        rail.position.set(mid.x, (p.y + prev.y) * 0.5 + hgt, mid.z); rail.rotation.y = yaw; rail.rotation.x = -Math.atan2(p.y - prev.y, len) * 0; rail.castShadow = true; roots.add(rail);
      }
    }
    prev.set(x, y, z);
  }
  world.scene.add(roots);
}

/* ============================== VILLAGES ============================== */
export function buildVillages(world) {
  // ---------- BRANN ----------
  {
    const c = POI_BY_ID.brann, { x: cx, z: cz } = c;
    addBonfireAt(world, cx, cz, { scale: 1.15, color: 0xff7c2a });
    const houses = [
      [2.55, 15.2, { w: 6.0, d: 9.4, wallH: 3.1, roofH: 2.6, wallMat: MAT.plasterWarm, roofMat: MAT.roofSlate }],
      [3.38, 13.8, { w: 4.9, d: 6.1, wallH: 2.9, roofH: 2.3, wallMat: MAT.plaster, roofMat: MAT.roofThath }],
      [4.18, 15.6, { w: 5.2, d: 6.4, wallH: 2.8, roofH: 2.4, wallMat: MAT.plasterDark, roofMat: MAT.roofSlate }],
      [4.98, 13.4, { w: 4.5, d: 5.5, wallH: 2.7, roofH: 2.2, wallMat: MAT.plaster, roofMat: MAT.roofThath }],
      [5.82, 14.6, { w: 4.9, d: 6.0, wallH: 2.9, roofH: 2.3, wallMat: MAT.plasterWarm, roofMat: MAT.roofRed, doorSide: -1 }],
      [1.24, 14.2, { w: 4.7, d: 5.7, wallH: 2.8, roofH: 2.3, wallMat: MAT.plaster, roofMat: MAT.roofSlate }],
      [1.98, 15.8, { w: 5.2, d: 6.3, wallH: 3.0, roofH: 2.4, wallMat: MAT.plasterWarm, roofMat: MAT.roofRed }],
    ];
    for (const [a, d, o] of houses) addHouseAt(world, cx, cz, a, d, o);
    // banners & props
    for (const [a, color] of [[0.18, 0x8a1f24], [1.62, 0xc79b3c], [3.05, 0x8a1f24], [4.55, 0x2f5b74], [5.72, 0xc79b3c]]) {
      addBannerAt(world, cx + Math.sin(a) * 6.2, cz + Math.cos(a) * 6.2, a + 0.9, color, { height: 4.8, drop: 1.8 });
    }
    addFenceArc(world, cx, cz, 22.5, 1.5, 5.1, 18);
    const rack = createDryingRack(); rack.position.set(cx + 9.2, heightAt(cx + 9.2, cz + 1.5), cz + 1.5); rack.rotation.y = 0.6; world.scene.add(rack);
    const cart = createCart(); const carX = cx + Math.sin(0.25) * 10.4, carZ = cz + Math.cos(0.25) * 10.4; cart.position.set(carX, heightAt(carX, carZ), carZ); cart.rotation.y = 0.55; world.scene.add(cart);
    addCollider(world, carX, carZ, 1.25, heightAt(carX, carZ), heightAt(carX, carZ) + 2.1, 'cart', true);
    spawnProp(world, 'crate', cx + 3.8, cz + 2.3, 0.4); spawnProp(world, 'crate', cx + 4.4, cz + 1.5, 1.1, 0.85); spawnProp(world, 'barrel', cx - 4.1, cz + 2.6, 0.2); spawnProp(world, 'barrel', cx - 4.9, cz + 1.8, 1.4, 0.9); spawnProp(world, 'barrel', cx + 2.4, cz - 4.6, 0.7);
    // NPCs
    const villagers = [
      [0.95, 7.4, 'villageois', 0], [2.3, 5.2, 'villageoise', 2], [3.55, 8.0, 'forgeron', 3], [4.85, 6.0, 'villageoise', 4], [5.45, 9.0, 'ancien', 5], [1.65, 10.2, 'villageois', 1],
    ];
    for (const [a, d, role, pi] of villagers) {
      const x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d;
      addNpcSpawn(world, { id: 'n_' + nextName().toLowerCase(), name: nextName(), role, x, z, village: 'brann', palette: PALETTES[pi], stride: rand(3, 6.5) });
    }
    addNpcSpawn(world, { id: 'hungry_brann', name: 'Halvard', role: 'Affamé', x: cx - 4.6, z: cz - 3.4, village: 'brann', palette: { tunic: 0x5e5448, cloak: 0x4a4038, hair: 0xb8b0a0, apron: 0x9b8c74, hat: 'hood', old: true }, stride: 1.5, hungry: true, hungrySpot: { x: cx - 4.6, z: cz - 3.4 } });
  }
  // ---------- SKALDEVIK ----------
  {
    const c = POI_BY_ID.skaldvik, { x: cx, z: cz } = c;
    addBonfireAt(world, cx, cz, { scale: 1.0, color: 0xff8a36 });
    const slots = [
      [0.25, 12.8, { w: 4.6, d: 5.8, wallH: 2.8, roofH: 2.2, wallMat: MAT.plaster, roofMat: MAT.roofSlate }],
      [1.02, 14.2, { w: 5.0, d: 6.2, wallH: 2.9, roofH: 2.3, wallMat: MAT.plasterWarm, roofMat: MAT.roofThath }],
      [1.82, 12.4, { w: 4.5, d: 5.4, wallH: 2.7, roofH: 2.1, wallMat: MAT.plasterDark, roofMat: MAT.roofRed }],
      [2.62, 14.6, { w: 4.9, d: 6.0, wallH: 2.9, roofH: 2.3, wallMat: MAT.plaster, roofMat: MAT.roofThath }],
      [3.42, 12.6, { w: 4.7, d: 5.6, wallH: 2.8, roofH: 2.2, wallMat: MAT.plasterWarm, roofMat: MAT.roofSlate }],
      [5.25, 12.2, { w: 4.4, d: 5.4, wallH: 2.7, roofH: 2.1, wallMat: MAT.plaster, roofMat: MAT.roofSlate, doorSide: -1 }],
    ];
    for (const [a, d, o] of slots) addHouseAt(world, cx, cz, a, d, o);
    for (const [a, color] of [[0.7, 0x2f5b74], [2.2, 0xc79b3c], [3.9, 0x2f5b74], [5.55, 0xc79b3c]]) addBannerAt(world, cx + Math.sin(a) * 5.6, cz + Math.cos(a) * 5.6, a + 0.8, color, { height: 4.2, drop: 1.5 });
    const rack = createDryingRack(); const rx = cx + 5.6, rz = cz + 2.2; rack.position.set(rx, heightAt(rx, rz), rz); rack.rotation.y = 0.3; world.scene.add(rack);
    addCollider(world, rx, rz, 1.0, heightAt(rx, rz) - 0.2, heightAt(rx, rz) + 2.4, 'rack', true);
    const rack2 = createDryingRack(); const rx2 = cx - 3.2, rz2 = cz + 5.8; rack2.position.set(rx2, heightAt(rx2, rz2), rz2); rack2.rotation.y = 1.35; world.scene.add(rack2);
    spawnProp(world, 'barrel', cx + 2.6, cz + 2.8, 0.5); spawnProp(world, 'barrel', cx - 2.8, cz + 3.4, 1.0); spawnProp(world, 'crate', cx + 3.2, cz - 2.3, 0.2, 0.9); spawnProp(world, 'crate', cx - 3.6, cz - 2.0, 0.9);
    const cart = createCart(); const carX = cx - 6.2, carZ = cz - 2.4; cart.position.set(carX, heightAt(carX, carZ), carZ); cart.rotation.y = -1.0; world.scene.add(cart);
    addCollider(world, carX, carZ, 1.25, heightAt(carX, carZ), heightAt(carX, carZ) + 2.1, 'cart');
    const vs = [[0.8, 6.2, 'pêcheur', 1], [2.05, 6.8, 'tisserande', 2], [3.5, 6.4, 'pêcheur', 0], [4.45, 8.0, 'villageoise', 4], [5.85, 6.3, 'pêcheur', 3]];
    for (const [a, d, role, pi] of vs) addNpcSpawn(world, { id: 'n_' + nextName().toLowerCase(), name: nextName(), role, x: cx + Math.sin(a) * d, z: cz + Math.cos(a) * d, village: 'skaldvik', palette: PALETTES[pi], stride: rand(3, 6) });
    addNpcSpawn(world, { id: 'hungry_skaldvik', name: 'Tove', role: 'Affamée', x: cx + 4.4, z: cz + 3.1, village: 'skaldvik', palette: { tunic: 0x6e5b45, cloak: 0x4a4a5a, hair: 0xbfb09a, apron: 0x9b8c74, hat: 'hood', old: true, female: true }, stride: 1.2, hungry: true, hungrySpot: { x: cx + 4.4, z: cz + 3.1 } });
  }
  // ---------- CAMP DES VOYAGEURS ----------
  {
    const c = POI_BY_ID.nomads, { x: cx, z: cz } = c;
    addBonfireAt(world, cx, cz, { scale: 1.0, color: 0xff8a36 });
    const tents = [[0.25, 9.2, MAT.tentCanvas], [1.2, 9.8, MAT.tentCanvas2], [3.55, 9.4, MAT.tentCanvas], [4.4, 9.7, MAT.tentCanvas2], [5.35, 9.3, MAT.tentCanvas]];
    for (const [a, d, mat] of tents) {
      const x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d, y = heightAt(x, z);
      const t = createTent({ r: 2.65, h: 3.25, mat });
      t.group.position.set(x, y, z); t.group.rotation.y = a + 0.4; world.scene.add(t.group);
      addCollider(world, x, z, 2.15, y - 0.4, y + 3.1, 'tent', true);
    }
    for (const [a, color] of [[0.72, 0xb98a3a], [2.4, 0x3f6a53], [4.0, 0xb98a3a], [5.85, 0x7a4a3d]]) addBannerAt(world, cx + Math.sin(a) * 5.5, cz + Math.cos(a) * 5.5, a + 0.8, color, { height: 4.0, drop: 1.4 });
    const cart = createCart(); const carX = cx + Math.sin(2.62) * 6.8, carZ = cz + Math.cos(2.62) * 6.8; cart.position.set(carX, heightAt(carX, carZ), carZ); cart.rotation.y = 2.4; world.scene.add(cart);
    addCollider(world, carX, carZ, 1.25, heightAt(carX, carZ), heightAt(carX, carZ) + 2.1, 'cart');
    spawnProp(world, 'crate', cx + 3.0, cz + 2.8, 0.4); spawnProp(world, 'barrel', cx - 2.6, cz + 3.2, 0.1); spawnProp(world, 'crate', cx - 3.2, cz - 2.2, 1.2, 0.85); spawnProp(world, 'barrel', cx + 2.3, cz - 3.4, 0.8);
    const vs = [[0.9, 5.8, 'voyageuse', 2], [1.9, 6.4, 'conteur', 5], [3.9, 6.1, 'voyageur', 3], [5.65, 6.3, 'marchande', 4, true]];
    for (const [a, d, role, pi, staff] of vs) addNpcSpawn(world, { id: 'n_' + nextName().toLowerCase(), name: nextName(), role, x: cx + Math.sin(a) * d, z: cz + Math.cos(a) * d, village: 'nomads', palette: PALETTES[pi], stride: rand(2, 5), staff });
    addNpcSpawn(world, { id: 'hungry_nomads', name: 'Orm', role: 'Affamé', x: cx - 2.4, z: cz + 4.0, village: 'nomads', palette: { tunic: 0x66594a, cloak: 0x54443b, hair: 0xa59c8c, apron: 0x94856f, hat: 'hood', old: true }, stride: 1.2, hungry: true, hungrySpot: { x: cx - 2.4, z: cz + 4.0 } });
  }
}

/* ============================== CAMPS ============================== */
export function buildCamps(world) {
  const entrances = { ashes: -1.22, bastion: 0.98, blackrocks: -1.65 };
  for (const poi of Object.values(POI_BY_ID).filter(p => p.type === 'camp')) {
    const { x: cx, z: cz } = poi; const gap = entrances[poi.id] ?? 0;
    addBonfireAt(world, cx, cz, { scale: 1.05, color: 0xff5a24, dark: true });
    const tents = [[0.35, 9.6, MAT.tentDark], [1.95, 9.8, MAT.tentDark2], [3.35, 9.5, MAT.tentDark], [5.05, 9.2, MAT.tentDark2]];
    for (const [a, d, mat] of tents) {
      const x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d, y = heightAt(x, z);
      const t = createTent({ r: 2.75, h: 3.2, mat, dark: true });
      t.group.position.set(x, y, z); t.group.rotation.y = a + 0.3; world.scene.add(t.group);
      addCollider(world, x, z, 2.2, y - 0.4, y + 3.1, 'tent', true);
    }
    // skull totem
    const ta = gap + 1.45, tx = cx + Math.sin(ta) * 6.6, tz = cz + Math.cos(ta) * 6.6, ty = heightAt(tx, tz);
    const totem = createTotem(); totem.group.position.set(tx, ty, tz); totem.group.rotation.y = ta + PI; world.scene.add(totem.group);
    addCollider(world, tx, tz, 0.55, ty - 0.2, ty + 4.5, 'totem', true);
    for (const [da, color] of [[-0.95, 0x5c1518], [0.95, 0x5c1518], [2.4, 0x2e2a30]]) {
      const a = gap + da; addBannerAt(world, cx + Math.sin(a) * 6.2, cz + Math.cos(a) * 6.2, a + 0.8, color, { height: 4.4, drop: 1.7, trim: 0x8f1f24 });
    }
    // palisade with entrance gap
    const gapHalf = 0.4, a0 = gap + gapHalf, arc = TAU - gapHalf * 2, N = 22, R = 13.3;
    for (let i = 0; i <= N; i++) {
      const a = gap + gapHalf + (arc * i) / N;
      const x = cx + Math.sin(a) * R, z = cz + Math.cos(a) * R, y = heightAt(x, z);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 2.7 + (i % 3) * 0.2, 5), i % 2 ? MAT.wood : MAT.woodGrey);
      post.position.set(x, y + 1.25, z); post.rotation.z = (i % 2 ? 1 : -1) * 0.07; post.castShadow = true; world.scene.add(post);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.55, 5), MAT.woodGrey); tip.position.set(x, y + 2.8 + (i % 3) * 0.15, z); world.scene.add(tip);
      if (i % 2 === 1 && i < N - 1) addCollider(world, x, z, 0.55, y - 0.2, y + 2.5, 'palisade', true);
    }
    for (const [yOff, thick] of [[0.85, 0.11], [1.75, 0.12]]) {
      const geo = new THREE.TorusGeometry(R - 0.12, thick, 5, 44, arc); geo.rotateX(PI / 2);
      const rail = new THREE.Mesh(geo, MAT.wood); rail.rotation.y = PI / 2 - a0 - arc; rail.position.y = yOff; rail.castShadow = true;
      const holder = new THREE.Group(); holder.position.set(cx, heightAt(cx, cz), cz); holder.add(rail); world.scene.add(holder);
    }
    // scattered props inside camp
    spawnProp(world, 'crate', cx + 2.8, cz - 2.7, 0.3, 0.9); spawnProp(world, 'barrel', cx - 3.1, cz + 2.4, 0.8, 0.9); spawnProp(world, 'crate', cx - 2.0, cz - 3.3, 1.1, 0.8);
    // spawn points around the fire (avoid tents at ~9.5 and fire at 0)
    const defs = CAMPS[poi.id] || [];
    const spawnPoints = [];
    for (let i = 0; i < defs.length; i++) {
      const a = gap + 0.65 + i * (TAU - 1.3) / defs.length * 0.82 + 0.2;
      const d = 4.4 + (i % 2) * 1.6;
      spawnPoints.push({ type: defs[i][0], x: cx + Math.sin(a) * d, z: cz + Math.cos(a) * d });
    }
    world.campInfo[poi.id] = { x: cx, z: cz, y: heightAt(cx, cz), r: poi.r, gap, spawnPoints };
  }
}

/* ============================== RUINS ============================== */
export function buildRuins(world) {
  const p = POI_BY_ID.ruins; const { x: cx, z: cz } = p; const cy = POI_H.ruins; const g = new THREE.Group();
  const platform = new THREE.Mesh(new THREE.CylinderGeometry(17.2, 18.2, 0.55, 28), MAT.stone); platform.position.set(cx, cy - 0.12, cz); platform.receiveShadow = true; g.add(platform);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(12.2, 12.4, 0.14, 28), MAT.stoneDark); inner.position.set(cx, cy + 0.2, cz); inner.receiveShadow = true; g.add(inner);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(12.6, 0.1, 5, 64), new THREE.MeshBasicMaterial({ color: 0x5fdcff, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  ring.rotation.x = PI / 2; ring.position.set(cx, cy + 0.31, cz); g.add(ring); world.ruinRing = ring;
  const hts = [5.8, 3.2, 6.2, 2.2, 5.4, 6.6, 3.8, 5.0, 2.8, 6.0];
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * TAU + 0.2; const x = cx + Math.sin(a) * 13.8, z = cz + Math.cos(a) * 13.8;
    const broken = hts[i] < 4.5;
    const col = createColumn({ h: hts[i], broken, color: i % 2 ? MAT.stone : MAT.stoneDark });
    col.position.set(x, cy + 0.08, z); col.rotation.y = -a; g.add(col);
    addCollider(world, x, z, 1.0, cy - 0.2, cy + 0.8 + hts[i] + 0.6, 'ruin', true);
  }
  // two tall arch columns framing the north side
  for (const s of [-1, 1]) {
    const a = PI + s * 0.28; const x = cx + Math.sin(a) * 13.8, z = cz + Math.cos(a) * 13.8;
    addCollider(world, x, z, 1.05, cy - 0.2, cy + 6.4, 'ruin', true);
  }
  // central altar & rune stones
  const altar = createRuneStone(2.6, 1.5, 2.0, 0x75e2ff, 1.0); altar.group.position.set(cx - 1.2, cy + 0.22, cz - 2.0); altar.group.rotation.y = 0.15; g.add(altar.group);
  world.ruinAltarMat = altar.mat;
  addCollider(world, cx - 1.2, cz - 2.0, 1.45, cy - 0.2, cy + 1.9, 'altar', true);
  const stone2 = createRuneStone(1.7, 4.4, 0.8, 0x75e2ff, 1.0); stone2.group.position.set(cx + 3.6, cy + 0.2, cz - 3.2); stone2.group.rotation.y = -0.4; g.add(stone2.group);
  addCollider(world, cx + 3.6, cz - 3.2, 1.0, cy - 0.2, cy + 4.6, 'ruin', true);
  const stone3 = createRuneStone(1.6, 3.8, 0.8, 0xd9f6ff, 0.85); stone3.group.position.set(cx - 5.1, cy + 0.2, cz + 2.8); stone3.group.rotation.y = 0.7; g.add(stone3.group);
  addCollider(world, cx - 5.1, cz + 2.8, 0.95, cy - 0.2, cy + 4.0, 'ruin', true);
  // fallen drums
  for (const [dx, dz, ry] of [[5.2, 3.4, 0.6], [-3.2, 6.4, 1.8], [6.0, -4.6, 2.3]]) {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 2.4, 9), MAT.stoneWarm); drum.position.set(cx + dx, cy + 0.78, cz + dz); drum.rotation.set(PI / 2, 0, ry); drum.castShadow = true; g.add(drum);
    addCollider(world, cx + dx, cz + dz, 1.2, cy - 0.2, cy + 1.5, 'ruin', true);
  }
  g.traverse(o => { if (o.isMesh) o.frustumCulled = false; }); world.scene.add(g);
  world.ruinCenter = { x: cx, z: cz, y: cy };
}

/* ============================== BOSS ARENA ============================== */
export function buildArena(world) {
  const p = POI_BY_ID.fenrir; const { x: cx, z: cz } = p; const cy = POI_H.fenrir;
  const g = new THREE.Group();
  const platform = new THREE.Mesh(new THREE.CylinderGeometry(20.5, 22.0, 0.8, 32), MAT.stoneDark); platform.position.set(cx, cy - 0.22, cz); platform.receiveShadow = true; g.add(platform);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(15.2, 15.4, 0.16, 32), MAT.stone); inner.position.set(cx, cy + 0.2, cz); inner.receiveShadow = true; g.add(inner);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x64dcff, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const runeRing = new THREE.Mesh(new THREE.TorusGeometry(15.5, 0.13, 5, 80), ringMat); runeRing.rotation.x = PI / 2; runeRing.position.set(cx, cy + 0.31, cz); g.add(runeRing);
  const runeRing2 = new THREE.Mesh(new THREE.TorusGeometry(8.2, 0.07, 5, 56), ringMat); runeRing2.rotation.x = PI / 2; runeRing2.position.set(cx, cy + 0.32, cz); g.add(runeRing2);
  world.arenaInfo = { x: cx, z: cz, y: cy, ringMat, center: new THREE.Vector3(cx, cy, cz) };
  // radial rune bars
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU; const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 1.6), ringMat);
    b.position.set(cx + Math.sin(a) * 15.2, cy + 0.33, cz + Math.cos(a) * 15.2); b.rotation.y = a; g.add(b);
  }
  // monolith ring
  for (let i = 0; i < 9; i++) {
    const a = 0.2 + i / 9 * TAU; if (Math.abs(a - 0.0) < 0.3) continue;
    const R = 23.4; const x = cx + Math.sin(a) * R, z = cz + Math.cos(a) * R;
    const h = 6.2 + (i % 3) * 1.8 + ((i * 7) % 5) * 0.4;
    const stone = createRuneStone(2.3 + (i % 2) * 0.7, h, 1.5 + (i % 3) * 0.3, 0x62dcff, 0.55 + (i % 2) * 0.2);
    stone.group.position.set(x, heightAt(x, z) - 0.3, z); stone.group.rotation.y = -a + PI; stone.group.rotation.z = ((i % 3) - 1) * 0.055; g.add(stone.group);
    addCollider(world, x, z, 1.7, heightAt(x, z) - 0.5, heightAt(x, z) + h + 1, 'monolith', true);
  }
  // great gate to the north
  const gz = cz - 23.5, gy = heightAt(cx, gz) - 0.4;
  const gateMat = MAT.stoneDark;
  for (const s of [-1, 1]) {
    const px = cx + s * 6.2;
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(3.0, 13.5, 3.2), gateMat); pillar.position.set(px, gy + 6.75, gz); pillar.rotation.z = s * 0.025; pillar.castShadow = true; g.add(pillar);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.0, 3.8), MAT.stone); cap.position.set(px, gy + 13.5, gz); g.add(cap);
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.6, 3.8, 5), MAT.stone); spike.position.set(px + s * 0.9, gy + 15.6, gz); spike.rotation.z = s * 0.25; g.add(spike);
    addCollider(world, px, gz, 2.1, gy - 0.5, gy + 14.5, 'gate', true);
    // side braziers
    const bx = cx + s * 9.5, bz = gz + 2.4; const bf = addBonfireAt(world, bx, bz, { scale: 0.85, color: 0x4fc8ff, dark: true }); bf.frozen = true;
  }
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(16.5, 2.2, 3.4), gateMat); lintel.position.set(cx, gy + 14.4, gz); lintel.castShadow = true; g.add(lintel);
  // giant wolf skull sigil on the lintel
  const skull = new THREE.Mesh(new THREE.IcosahedronGeometry(2.1, 1), MAT.bone); skull.position.set(cx, gy + 14.3, gz + 1.7); skull.scale.set(1.0, 0.9, 0.65); g.add(skull);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 1.6), MAT.bone); snout.position.set(cx, gy + 13.5, gz + 2.3); g.add(snout);
  for (const s of [-1, 1]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.5, 3.4, 5), MAT.bone); horn.position.set(cx + s * 1.9, gy + 16.2, gz + 1.5); horn.rotation.z = s * -0.55; g.add(horn);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x6fe3ff }); const eye = new THREE.Mesh(new THREE.SphereGeometry(0.25, 6, 5), eyeMat); eye.position.set(cx + s * 0.72, gy + 14.6, gz + 2.9); g.add(eye);
    const fang = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.1, 4), MAT.bone); fang.position.set(cx + s * 0.45, gy + 12.45, gz + 2.9); fang.rotation.x = PI; g.add(fang);
  }
  // mist discs clipped to arena
  g.traverse(o => { if (o.isMesh) o.frustumCulled = false; }); world.scene.add(g);
}
