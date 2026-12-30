import * as THREE from '../vendor/three.module.min.js';
import {
  WORLD_SIZE, WORLD_HALF, GRID, PLAY_RADIUS, WATER_LEVEL, LOCATIONS, CAMP_KEYS, CRYSTAL_KEYS,
  ZONE_KEYS, PATHS
} from './config.js';
import {
  TAU, clamp, lerp, smoothstep, mulberry32
} from './utils.js';
import {
  makeGroundTexture, makeWoodTexture, makeStoneTexture, makeGlowTexture, makeBannerTexture
} from './textures.js';
import { createHouse, createTent, createShieldProp, sharedTextures } from './models.js';

// ---------------------------------------------------------------------------
// Noise & height field
// ---------------------------------------------------------------------------
function hash2(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}
function vnoise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy), b = hash2(ix + 1, iy), c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1);
  return lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
}
function fbm(x, y, oct = 4) {
  let v = 0, amp = 0.5, f = 1, norm = 0;
  for (let i = 0; i < oct; i++) { v += vnoise(x * f, y * f) * amp; norm += amp; amp *= 0.5; f *= 2.03; }
  return v / norm;
}

export function riverX(z) {
  return 48 + 16 * Math.sin(z * 0.027 + 0.4) + 7 * Math.sin(z * 0.063);
}

function rawBaseHeight(x, z) {
  const n = fbm(x * 0.016 + 11.3, z * 0.016 - 7.7, 4);
  const n2 = fbm(x * 0.052 - 3.1, z * 0.052 + 4.4, 3);
  let h = (n - 0.5) * 19 + (n2 - 0.5) * 4.2 + 2.4;
  const ridge = 1 - Math.abs(fbm(x * 0.011 + 40, z * 0.011 - 22, 4) * 2 - 1);
  h += Math.pow(ridge, 2.6) * 10.5 - 1.6;
  // gentle bowl around the central village valley
  const dv = Math.hypot(x + 40, z - 5);
  h -= (1 - smoothstep(40, 110, dv)) * 2.2;
  // boundary mountain ring
  const d = Math.hypot(x, z);
  if (d > 170) {
    const t = (d - 170) / 86;
    h += t * t * 82 + t * 8;
  }
  return h;
}

const ZONES = Object.values(LOCATIONS);
for (const k of CRYSTAL_KEYS) {
  const l = LOCATIONS[k];
  l.h = Math.max(1.2, rawBaseHeight(l.x, l.z));
}

function computeRawHeight(x, z) {
  let h = rawBaseHeight(x, z);
  // flatten zone cores (and blend surroundings)
  for (const l of ZONES) {
    const inner = l.type === 'crystal' ? l.r * 0.85 : l.r * 0.64;
    const outer = l.type === 'crystal' ? l.r * 3.6 : l.r * 1.82;
    const d = Math.hypot(x - l.x, z - l.z);
    if (d < outer) {
      const t = 1 - smoothstep(inner, outer, d);
      h = lerp(h, l.h, t);
    }
  }
  // carve the river after flattening
  const rd = Math.abs(x - riverX(z));
  if (rd < 18.5) {
    const bed = -4.6 + Math.pow(rd / 17, 2) * 6.5;
    const k = 1 - smoothstep(10.5, 19.5, rd);
    h = lerp(h, Math.min(h, bed), k);
  }
  return h;
}

// Precomputed bilinear heightfield (used both for geometry & runtime queries)
const grid = new Float32Array((GRID + 1) * (GRID + 1));
for (let iz = 0; iz <= GRID; iz++) {
  const z = -WORLD_HALF + (iz / GRID) * WORLD_SIZE;
  for (let ix = 0; ix <= GRID; ix++) {
    const x = -WORLD_HALF + (ix / GRID) * WORLD_SIZE;
    grid[iz * (GRID + 1) + ix] = computeRawHeight(x, z);
  }
}

export function heightAt(x, z) {
  let fx = ((x + WORLD_HALF) / WORLD_SIZE) * GRID;
  let fz = ((z + WORLD_HALF) / WORLD_SIZE) * GRID;
  fx = clamp(fx, 0, GRID - 0.001); fz = clamp(fz, 0, GRID - 0.001);
  const ix = Math.floor(fx), iz = Math.floor(fz);
  const tx = fx - ix, tz = fz - iz, w = GRID + 1;
  const a = grid[iz * w + ix], b = grid[iz * w + ix + 1], c = grid[(iz + 1) * w + ix], d = grid[(iz + 1) * w + ix + 1];
  return lerp(lerp(a, b, tx), lerp(c, d, tx), tz);
}

export function normalAt(x, z, out = new THREE.Vector3()) {
  const e = 1.4;
  const hl = heightAt(x - e, z), hr = heightAt(x + e, z), hd = heightAt(x, z - e), hu = heightAt(x, z + e);
  return out.set(hl - hr, 2 * e, hd - hu).normalize();
}

function distToSeg(px, pz, ax, az, bx, bz) {
  const vx = bx - ax, vz = bz - az;
  const t = clamp(((px - ax) * vx + (pz - az) * vz) / (vx * vx + vz * vz), 0, 1);
  return Math.hypot(px - (ax + vx * t), pz - (az + vz * t));
}
function distToPaths(x, z) {
  let best = 999;
  for (const path of PATHS) {
    for (let i = 0; i < path.length - 1; i++) {
      const d = distToSeg(x, z, path[i][0], path[i][1], path[i + 1][0], path[i + 1][1]);
      if (d < best) best = d;
    }
  }
  return best;
}

// ---------------------------------------------------------------------------
// Palette for terrain vertex colours
// ---------------------------------------------------------------------------
const C = {
  grassLow: new THREE.Color(0x49633a), grass: new THREE.Color(0x5c7643), grassLight: new THREE.Color(0x76864d),
  dry: new THREE.Color(0x8c8756), rock: new THREE.Color(0x77766d), rockDark: new THREE.Color(0x565a58),
  snow: new THREE.Color(0xe3eaee), sand: new THREE.Color(0x8e8265), dirt: new THREE.Color(0x8d7353),
  path: new THREE.Color(0x9a7f5b), shore: new THREE.Color(0x62665e), obsidian: new THREE.Color(0x4b4a54),
  moss: new THREE.Color(0x4d6340)
};

function buildTerrain(scene) {
  const geo = new THREE.PlaneGeometry(WORLD_SIZE, WORLD_SIZE, GRID, GRID);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    pos.setY(i, heightAt(x, z));
  }
  geo.computeVertexNormals();
  const normals = geo.attributes.normal;
  const colors = new Float32Array(pos.count * 3);
  const col = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const slope = 1 - normals.getY(i);
    const nn = fbm(x * 0.035 + 13, z * 0.035 - 8, 3);
    const nn2 = fbm(x * 0.14, z * 0.14, 2);
    // base grass variations
    col.copy(C.grassLow).lerp(C.grass, smoothstep(0.25, 0.65, nn)).lerp(C.grassLight, smoothstep(0.62, 0.9, nn2) * 0.55);
    // dry highlands
    col.lerp(C.dry, smoothstep(7, 15, y) * 0.75);
    // rock by height and slope
    col.lerp(C.rock, smoothstep(12, 21, y) * 0.85);
    col.lerp(C.rockDark, smoothstep(0.2, 0.5, slope) * 0.8);
    col.lerp(C.snow, smoothstep(24, 32, y + nn * 4) * (1 - smoothstep(0.48, 0.78, slope) * 0.5));
    // riverbank & river bed
    const rd = Math.abs(x - riverX(z));
    if (rd < 19) {
      const k = 1 - smoothstep(9, 17.5, rd + (nn - 0.5) * 2.5);
      col.lerp(C.sand, smoothstep(0.4, -1.2, y) * k);
      col.lerp(C.shore, smoothstep(-1.0, -2.4, y) * k);
      col.lerp(C.rockDark, smoothstep(-2.2, -4, y) * k * 0.8);
    }
    // zone ground treatment
    for (const l of ZONES) {
      if (l.type === 'crystal') continue;
      const d = Math.hypot(x - l.x, z - l.z);
      if (d < l.r * 1.15) {
        const k = 1 - smoothstep(l.r * 0.72, l.r * 1.15, d + (nn - 0.5) * 5);
        if (l.type === 'village' || l.type === 'camp') col.lerp(C.dirt, k * (0.45 + nn2 * 0.3));
        else if (l.type === 'ruins') col.lerp(C.moss, k * 0.55).lerp(C.rock, k * 0.3);
        else if (l.type === 'boss') col.lerp(C.obsidian, k * 0.7);
      }
    }
    // paths
    const pd = distToPaths(x, z);
    if (pd < 3.2) {
      const k = (1 - smoothstep(1.0, 3.0, pd + (nn2 - 0.5) * 1.6)) * 0.78;
      col.lerp(C.path, k);
    }
    colors[i * 3] = col.r; colors[i * 3 + 1] = col.g; colors[i * 3 + 2] = col.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const tex = makeGroundTexture();
  const mat = new THREE.MeshStandardMaterial({ map: tex, vertexColors: true, roughness: 0.97, metalness: 0.0 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.name = 'terrain';
  scene.add(mesh);
  return mesh;
}

// ---------------------------------------------------------------------------
// Water
// ---------------------------------------------------------------------------
function buildWater(scene) {
  const geo = new THREE.PlaneGeometry(WORLD_SIZE * 1.15, WORLD_SIZE * 1.15, 56, 56);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: {
      uTime: { value: 0 }, uDeep: { value: new THREE.Color(0x0d3c4a) }, uShallow: { value: new THREE.Color(0x2f8292) },
      uSky: { value: new THREE.Color(0x9fd3e8) }, uFoam: { value: new THREE.Color(0xe6f6ff) }
    },
    vertexShader: `
      uniform float uTime; varying vec3 vWorld;
      void main(){
        vec3 p = position;
        float w = sin(p.x*0.32 + uTime*1.3)*0.5 + sin(p.y*0.27 - uTime*1.05)*0.5;
        p.z += w * 0.075;
        vec4 wp = modelMatrix * vec4(p,1.0);
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: `
      uniform float uTime; uniform vec3 uDeep; uniform vec3 uShallow; uniform vec3 uSky; uniform vec3 uFoam;
      varying vec3 vWorld;
      void main(){
        float a = sin(vWorld.x*0.55 + uTime*1.4) * sin(vWorld.z*0.42 - uTime*1.05);
        float b = sin(vWorld.x*1.6 - vWorld.z*0.9 + uTime*2.1);
        float wave = smoothstep(-0.35, 0.55, a*0.75 + b*0.25);
        vec3 col = mix(uDeep, uShallow, wave);
        col = mix(col, uSky, 0.22 + wave*0.25);
        float spark = smoothstep(0.955, 0.998, sin(vWorld.x*2.3 + uTime*2.8)*sin(vWorld.z*2.0 - uTime*2.1)*0.5+0.5);
        col = mix(col, uFoam, spark*0.65);
        float foamLine = smoothstep(0.06, 0.0, abs(fract(vWorld.x*0.07 + vWorld.z*0.045 + sin(vWorld.z*0.2+uTime*0.4)*0.2) - 0.5) - 0.018);
        col = mix(col, uFoam, foamLine*0.16);
        gl_FragColor = vec4(col, 0.82 + spark*0.15);
      }`
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = WATER_LEVEL;
  mesh.renderOrder = 1;
  scene.add(mesh);
  return { mesh, mat };
}

// ---------------------------------------------------------------------------
// Shared instanced props
// ---------------------------------------------------------------------------
function makeInstanced(geo, mat, items, { cast = true, receive = true } = {}) {
  const im = new THREE.InstancedMesh(geo, mat, items.length);
  const dummy = new THREE.Object3D();
  items.forEach((it, i) => {
    dummy.position.set(it.x, it.y, it.z);
    dummy.rotation.set(it.rx || 0, it.ry || 0, it.rz || 0);
    if (Array.isArray(it.s)) dummy.scale.set(it.s[0], it.s[1], it.s[2]); else dummy.scale.setScalar(it.s || 1);
    dummy.updateMatrix();
    im.setMatrixAt(i, dummy.matrix);
    if (it.c) im.setColorAt(i, it.c);
  });
  im.instanceMatrix.needsUpdate = true;
  if (im.instanceColor) im.instanceColor.needsUpdate = true;
  im.castShadow = cast; im.receiveShadow = receive;
  im.frustumCulled = false;
  return im;
}

function addPineForest(scene, pines, broads, rocks, grass, reeds) {
  const rnd = mulberry32(9281);
  const dummyColor = () => new THREE.Color();
  // --- pines
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, flatShading: true });
  const trunkGeo = new THREE.CylinderGeometry(0.15, 0.28, 2.5, 6); trunkGeo.translate(0, 1.25, 0);
  const l1 = new THREE.ConeGeometry(1.55, 2.45, 7); l1.translate(0, 3.0, 0);
  const l2 = new THREE.ConeGeometry(1.18, 2.15, 7); l2.translate(0, 4.35, 0);
  const l3 = new THREE.ConeGeometry(0.8, 1.9, 7); l3.translate(0, 5.6, 0);
  const tItems = pines.map(p => ({ ...p, c: new THREE.Color().setHSL(0.075, 0.32, 0.2 + p.tint * 0.08) }));
  const fItems = pines.map(p => ({ ...p, c: new THREE.Color().setHSL(0.31 + p.tint * 0.04, 0.32 + p.tint * 0.1, 0.2 + p.tint * 0.07) }));
  // separate material wrappers for color support
  const mkInst = (geo, mat, items) => {
    const im = new THREE.InstancedMesh(geo, mat, items.length);
    const d = new THREE.Object3D();
    items.forEach((t, i) => { d.position.set(t.x, t.y, t.z); d.rotation.set(0, t.ry, 0); d.scale.set(t.sx || t.s, t.sy || t.s, t.sx || t.s); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, t.c); });
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; scene.add(im);
  };
  mkInst(trunkGeo, trunkMat, tItems);
  mkInst(l1, leafMat, fItems); mkInst(l2, leafMat, fItems); mkInst(l3, leafMat, fItems);

  // --- broadleaf (golden / green)
  const bTrunkGeo = new THREE.CylinderGeometry(0.2, 0.36, 2.9, 6); bTrunkGeo.translate(0, 1.45, 0);
  const bCan1 = new THREE.IcosahedronGeometry(1.75, 1); bCan1.translate(0, 4.1, 0); bCan1.scale(1.08, 0.86, 1.08);
  const bCan2 = new THREE.IcosahedronGeometry(1.15, 1); bCan2.translate(0.85, 3.55, 0.35);
  const bTrunkItems = broads.map(p => ({ ...p, c: new THREE.Color().setHSL(0.07, 0.28, 0.19 + p.tint * 0.06) }));
  const bLeafItems = broads.map(p => ({ ...p, c: new THREE.Color().setHSL(0.16 + p.tint * 0.1, 0.38 + p.tint * 0.16, 0.26 + p.tint * 0.1) }));
  const bMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, flatShading: true });
  const bTrunkMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
  mkInst(bTrunkGeo, bTrunkMat, bTrunkItems);
  mkInst(bCan1, bMat, bLeafItems); mkInst(bCan2, bMat, bLeafItems);

  // --- rocks
  const rockGeo = new THREE.DodecahedronGeometry(1, 0);
  const rockMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, flatShading: true });
  mkInst(rockGeo, rockMat, rocks.map(r => ({ x: r.x, y: r.y, z: r.z, s: 1, sx: r.sx, sy: r.sy, rz: r.rz || 0, ry: r.ry, c: r.c })));

  // --- grass tufts
  const tuftGeo = new THREE.ConeGeometry(0.1, 0.62, 3); tuftGeo.translate(0, 0.31, 0);
  const grassMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, side: THREE.DoubleSide });
  const gm = makeInstanced(tuftGeo, grassMat, grass, { cast: false, receive: true });
  scene.add(gm);

  // --- reeds
  const reedGeo = new THREE.ConeGeometry(0.06, 1.7, 4); reedGeo.translate(0, 0.85, 0);
  const reedMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
  scene.add(makeInstanced(reedGeo, reedMat, reeds, { cast: false, receive: false }));
}

// ---------------------------------------------------------------------------
// Builders for camps, ruins, village bits
// ---------------------------------------------------------------------------
function createFlame(sceneRef, parent, x, z, y, scale, color, lightColor, lightIntensity, lightDist) {
  const glow = makeGlowTexture();
  const flames = [];
  const specs = [[color, 1.0, 0.95], [0xffd27a, 0.62, 0.85], [0xfff4cc, 0.34, 0.8]];
  for (const [c, s, op] of specs) {
    const mat = new THREE.SpriteMaterial({ map: glow, color: c, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false });
    const sp = new THREE.Sprite(mat); sp.position.set(x, y + 0.85 * scale, z); sp.scale.setScalar(2.7 * scale * s);
    parent.add(sp); flames.push(sp);
  }
  // logs
  const logMat = new THREE.MeshStandardMaterial({ color: 0x3a2417, roughness: 0.95 });
  for (let i = 0; i < 4; i++) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.5 * scale, 6), logMat);
    log.rotation.z = Math.PI / 2 - 0.28; log.rotation.y = i * 0.78 + 0.2;
    log.position.set(x, y + 0.28 * scale, z); log.castShadow = true; parent.add(log);
  }
  // stones
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x66645f, roughness: 0.95, flatShading: true });
  for (let i = 0; i < 8; i++) {
    const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.25 * scale, 0), stoneMat);
    const a = i / 8 * TAU;
    st.position.set(x + Math.cos(a) * 0.95 * scale, y + 0.12 * scale, z + Math.sin(a) * 0.95 * scale);
    st.rotation.set(Math.random() * 3, Math.random() * 3, 0); st.scale.set(1.25, 0.72, 1); st.castShadow = true; parent.add(st);
  }
  let light = null;
  if (lightIntensity > 0) {
    light = new THREE.PointLight(lightColor, lightIntensity, lightDist, 1.8);
    light.position.set(x, y + 1.7 * scale, z); parent.add(light);
  }
  const rec = { flames, light, baseIntensity: lightIntensity, baseScale: scale, x, y: y + 0.85 * scale, z, phase: Math.random() * 10, parent };
  sceneRef.fires.push(rec);
  return rec;
}

function buildCage(parent, x, z, y, colliders, worldX, worldZ, key) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const iron = new THREE.MeshStandardMaterial({ color: 0x33343a, metalness: 0.8, roughness: 0.45 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x4a301f, roughness: 0.9 });
  // base
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.34, 1.45, 0.24, 12), wood); base.position.y = 0.12; base.receiveShadow = true; g.add(base);
  const top = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.09, 6, 16), iron); top.rotation.x = Math.PI / 2; top.position.y = 2.65; top.castShadow = true; g.add(top);
  const mid = new THREE.Mesh(new THREE.TorusGeometry(1.28, 0.055, 6, 16), iron); mid.rotation.x = Math.PI / 2; mid.position.y = 1.45; g.add(mid);
  const botRing = new THREE.Mesh(new THREE.TorusGeometry(1.28, 0.07, 6, 16), iron); botRing.rotation.x = Math.PI / 2; botRing.position.y = 0.3; g.add(botRing);
  const barGeo = new THREE.CylinderGeometry(0.055, 0.065, 2.5, 6);
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * TAU;
    const bar = new THREE.Mesh(barGeo, iron); bar.position.set(Math.cos(a) * 1.25, 1.45, Math.sin(a) * 1.25); bar.castShadow = true; g.add(bar);
  }
  // door on +Z side (hinged, separate so it can swing open)
  const door = new THREE.Group(); door.position.set(0.45, 0, 1.18); g.add(door);
  const bar2 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.4, 6), iron); bar2.position.set(-0.38, 1.42, 0.06); door.add(bar2);
  const bar3 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.4, 6), iron); bar3.position.set(0.05, 1.42, 0.06); door.add(bar3);
  const bar4 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.4, 6), iron); bar4.position.set(0.48, 1.42, 0.06); door.add(bar4);
  const lock = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.16), new THREE.MeshStandardMaterial({ color: 0x8f7242, metalness: 0.8, roughness: 0.35 })); lock.position.set(0.05, 1.3, 0.13); door.add(lock);
  door.userData.closed = true;
  colliders.push({ x: worldX + x, y: y + 1.3, z: worldZ + z, r: 1.55 });
  return { group: g, door, key };
}

function buildBanner(parent, banners, x, z, yBase, color, sigil, scale = 1, poleH = 4.6) {
  const tex = makeBannerTexture(color, sigil);
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.86, side: THREE.DoubleSide, alphaTest: 0.35, transparent: false });
  // make swallow-tail via alpha test: use transparent + alphaTest
  mat.transparent = true; mat.alphaTest = 0.25;
  const geo = new THREE.PlaneGeometry(1.22 * scale, 2.7 * scale, 1, 5);
  geo.translate(0.62 * scale, -1.36 * scale, 0);
  const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = true;
  const pivot = new THREE.Group(); pivot.position.set(x, yBase + poleH - 0.12, z); parent.add(pivot);
  mesh.rotation.y = 0.15; pivot.add(mesh);
  // pole
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, poleH, 6), new THREE.MeshStandardMaterial({ color: 0x3a281b, roughness: 0.9 }));
  pole.position.set(x, yBase + poleH / 2, z); pole.castShadow = true; parent.add(pole);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 6), new THREE.MeshStandardMaterial({ color: 0xb79650, metalness: 0.8, roughness: 0.35 }));
  tip.position.set(x, yBase + poleH + 0.14, z); parent.add(tip);
  banners.push({ pivot, mesh, mat, tex, phase: Math.random() * 10 });
  return { pivot, mesh, mat };
}

function addCrate(parent, breakables, x, z, y, kind = 'crate', rx = 0, ry = 0, rz = 0) {
  const T = sharedTextures();
  let g;
  const woodMat = new THREE.MeshStandardMaterial({ map: T.wood, color: kind === 'barrel' ? 0x9d7a55 : 0xb48c62, roughness: 0.85 });
  const bandMat = new THREE.MeshStandardMaterial({ color: 0x55575c, metalness: 0.78, roughness: 0.4 });
  if (kind === 'crate') {
    g = new THREE.Group();
    const s = 0.9;
    g.add(new THREE.Mesh(new THREE.BoxGeometry(s, s, s), woodMat));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.11, s + 0.05, 0.11), new THREE.MeshStandardMaterial({ color: 0x50341f, roughness: 0.9 }));
      beam.position.set(sx * s * 0.44, 0, sz * s * 0.44); g.add(beam);
    }
    for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(s + 0.06, 0.1, 0.1), new THREE.MeshStandardMaterial({ color: 0x50341f, roughness: 0.9 }));
      beam.position.set(0, sy * s * 0.43, sz * s * 0.46); g.add(beam);
    }
    g.position.set(x, y + 0.46, z);
  } else if (kind === 'barrel') {
    g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.36, 1.03, 12), woodMat); g.add(body);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 8), woodMat); belly.scale.y = 1.0; g.add(belly);
    for (const yy of [-0.34, 0.3]) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.415, 0.035, 5, 14), bandMat); b.rotation.x = Math.PI / 2; b.position.y = yy; g.add(b); }
    g.position.set(x, y + 0.53, z);
  } else {
    g = new THREE.Group();
    const clay = new THREE.MeshStandardMaterial({ color: 0x9a5a3a, roughness: 0.82 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.44, 12, 10), clay); body.scale.set(1, 1.15, 1); body.position.y = 0.45; g.add(body);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 0.3, 10), clay); neck.position.y = 0.95; g.add(neck);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.045, 6, 12), clay); rim.rotation.x = Math.PI / 2; rim.position.y = 1.09; g.add(rim);
    g.position.set(x, y, z);
  }
  g.rotation.set(rx, ry, rz);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  parent.add(g);
  breakables.push({ group: g, kind, radius: kind === 'crate' ? 0.72 : 0.58, home: g.position.clone(), alive: true, vel: new THREE.Vector3(), angVel: new THREE.Vector3(), hp: kind === 'crate' ? 28 : 20, spin: 0 });
}

function buildCamp(scene, key, world, variant = 0) {
  const loc = LOCATIONS[key];
  const root = new THREE.Group(); root.position.set(loc.x, loc.h, loc.z); scene.add(root);
  const col = (lx, lz, r, y0 = 0, h = 3) => world.colliders.push({ x: loc.x + lx, y: loc.h + y0 + h * 0.5, z: loc.z + lz, r });
  // --- palisade
  const gapAngle = { camp_shadow: -2.27, camp_crows: -0.93, camp_shore: -1.48 }[key] ?? 0;
  const stakeGeo = new THREE.CylinderGeometry(0.26, 0.36, 3.3, 5); stakeGeo.translate(0, 1.65, 0);
  const tipGeo = new THREE.ConeGeometry(0.28, 0.6, 5); tipGeo.translate(0, 3.6, 0);
  const stakes = [], tips = [];
  const nStakes = key === 'camp_shore' ? 42 : 32;
  for (let i = 0; i < nStakes; i++) {
    const a = (i / nStakes) * TAU;
    let da = Math.abs(Math.atan2(Math.sin(a - gapAngle), Math.cos(a - gapAngle)));
    if (da < 0.42) continue; // entrance gap
    const r = 14.9 + (i % 2) * 0.3 + Math.sin(i * 1.7) * 0.25;
    const h = 0.82 + ((i * 37) % 10) / 20;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    stakes.push({ x, y: 0, z, s: [1, h, 1], ry: a + Math.PI / 2 });
    tips.push({ x, y: (h - 1) * 3.3, z, s: [1, 1, 1], ry: a + Math.PI / 2 });
  }
  const stakeMat = new THREE.MeshStandardMaterial({ color: 0x5c422c, roughness: 0.96, flatShading: true });
  const tipMat = new THREE.MeshStandardMaterial({ color: 0x755739, roughness: 0.95, flatShading: true });
  root.add(makeInstanced(stakeGeo, stakeMat, stakes));
  root.add(makeInstanced(tipGeo, tipMat, tips));

  // --- tents
  const tentDefs = variant === 0
    ? [[-6, -4.5, 0.9, 0.6], [5.5, -6, 0.95, -0.4], [-2.5, 7.8, 0.82, 2.9], [6.5, 5.5, 0.74, -1.9]]
    : variant === 1
      ? [[-7, -4, 0.9, 0.9], [5, -6, 0.95, -0.5], [-4, 8, 0.8, 2.9], [7.5, 4, 0.8, -2.1], [0.5, -9.5, 0.8, 0.1]]
      : [[-8, -4, 0.95, 0.8], [5.5, -7, 0.95, -0.45], [-5, 8.5, 0.85, 2.8], [8, 4.5, 0.85, -1.8], [0, -10.2, 0.9, 0.05], [10.5, -2, 0.75, -1.3]];
  const tentCols = [0x5d3428, 0x4a3029, 0x653a2c];
  tentDefs.forEach(([tx, tz, ts, rot], i) => {
    const tent = createTent(tentCols[(i + variant) % tentCols.length], ts);
    tent.position.set(tx, 0, tz); tent.rotation.y = rot; root.add(tent);
    col(tx, tz, 2.15 * ts, 0, 3);
  });
  // --- fire & banners & totem
  const fire = createFlame(world, root, 0.2, 1.2, 0, 1.1, 0xff7a30, 0xff8a45, 26, 18);
  col(0.2, 1.2, 0.85, 0, 1);
  buildBanner(root, world.banners, -3.4, 3.3, 0, '#771d1b', 'ᛉ', 0.95, 4.8);
  buildBanner(root, world.banners, 4.9, 1.6, 0, '#5f1d18', 'ᛏ', 0.82, 4.3);
  col(-3.4, 3.3, 0.35, 0, 4.8); col(4.9, 1.6, 0.35, 0, 4.3);
  // spike barricades near entrance
  const entranceX = Math.cos(gapAngle) * 12.6, entranceZ = Math.sin(gapAngle) * 12.6;
  for (const s of [-1, 1]) {
    const px = Math.cos(gapAngle + s * 0.36) * 13.4, pz = Math.sin(gapAngle + s * 0.36) * 13.4;
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.9, 5), new THREE.MeshStandardMaterial({ color: 0x523a27, roughness: 0.95, flatShading: true }));
    sp.position.set(px, 0.95, pz); sp.rotation.z = s * 0.35; sp.castShadow = true; root.add(sp);
  }
  // skull totem
  const totem = new THREE.Group(); totem.position.set(-1.2, 0, -5.8); root.add(totem);
  const tpole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.17, 4.2, 6), new THREE.MeshStandardMaterial({ color: 0x47301f, roughness: 0.95 })); tpole.position.y = 2.1; tpole.castShadow = true; totem.add(tpole);
  for (let i = 0; i < 3; i++) {
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 7), new THREE.MeshStandardMaterial({ color: 0xcfc7b5, roughness: 0.8 }));
    skull.scale.set(0.9, 1.05, 1.1); skull.position.set(i % 2 ? 0.14 : -0.1, 2.7 + i * 0.42, 0.06); totem.add(skull);
  }
  const horns = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.5, 5), new THREE.MeshStandardMaterial({ color: 0x4c3a2c, roughness: 0.9 })); horns.position.y = 4.25; horns.castShadow = true; totem.add(horns);
  col(-1.2, -5.8, 0.35, 0, 4.2);

  // --- cage
  const cageX = variant === 0 ? 7.8 : variant === 1 ? 4.6 : -7.2;
  const cageZ = variant === 0 ? 8.6 : variant === 1 ? 8.8 : 8.4;
  const cage = buildCage(root, cageX, cageZ, loc.h, world.colliders, loc.x, loc.z, key);
  cage.localX = cageX; cage.localZ = cageZ;
  world.cages[key] = cage;
  loc.cage = { x: cageX, z: cageZ, worldX: loc.x + cageX, worldZ: loc.z + cageZ, y: loc.h };

  // --- crates & barrels (breakables)
  addCrate(root, world.breakables, -4.2, 0.2, 0, 'barrel', 0, 0.4, 0);
  addCrate(root, world.breakables, -3.3, 0.9, 0, 'crate', 0, 0.2, 0);
  addCrate(root, world.breakables, 4.3, -2.8, 0, 'crate', 0, -0.3, 0);
  addCrate(root, world.breakables, -8.5, 3.6, 0, 'pot', 0, 0, 0);
  if (variant >= 1) addCrate(root, world.breakables, 8.8, 1.2, 0, 'barrel', 0, 0.7, 0);
  if (variant === 2) addCrate(root, world.breakables, 10.2, -5.4, 0, 'crate', 0, 0.6, 0);

  world.camps[key] = { root, loc, fire, banners: world.banners.slice(-2), cleared: false };
  return root;
}

function buildVillage(scene, world) {
  const loc = LOCATIONS.village;
  const root = new THREE.Group(); root.position.set(loc.x, loc.h, loc.z); scene.add(root);
  const vl = (lx, lz, r, h, y0 = 0) => world.colliders.push({ x: loc.x + lx, y: loc.h + y0 + h * 0.5, z: loc.z + lz, r });
  // --- houses
  const houses = [
    { x: -10.5, z: -7.5, ry: 0.55, w: 8.4, h: 4.0, d: 6.2, roofH: 2.7, wall: 0x8c6a48, roof: 0xa67f49, wf: 2, label: 'Mead hall' },
    { x: 11.5, z: -6.5, ry: -0.42, w: 5.4, h: 3.0, d: 4.4, roofH: 2.1, wall: 0xa17c56, roof: 0x987b52, wf: 2 },
    { x: 13.2, z: 9.5, ry: -2.15, w: 5.8, h: 3.2, d: 4.6, roofH: 2.15, wall: 0x977454, roof: 0xa88a57, wf: 2 },
    { x: -11.8, z: 12.6, ry: 2.32, w: 5.5, h: 3.1, d: 4.4, roofH: 2.0, wall: 0x8f6d4d, roof: 0x94764e, wf: 2 },
    { x: -17.2, z: 1.2, ry: 1.48, w: 5.2, h: 2.9, d: 4.2, roofH: 1.95, wall: 0x9c7752, roof: 0xa68450, wf: 2 },
    { x: 4.0, z: -17.2, ry: 0.1, w: 5.6, h: 3.0, d: 4.4, roofH: 2.05, wall: 0x8e6c4b, roof: 0x9b7c52, wf: 2 },
    { x: 20.5, z: -1.2, ry: 1.68, w: 4.8, h: 2.8, d: 4.0, roofH: 1.9, wall: 0x967452, roof: 0xa38355, wf: 2 }
  ];
  for (const hdef of houses) {
    const house = createHouse({ w: hdef.w, h: hdef.h, d: hdef.d, roofH: hdef.roofH, wall: hdef.wall, roof: hdef.roof, windowsFront: hdef.wf });
    house.group.position.set(hdef.x, 0, hdef.z); house.group.rotation.y = hdef.ry; root.add(house.group);
    world.windowMats.push(...house.windowMats);
    vl(hdef.x, hdef.z, Math.max(hdef.w, hdef.d) * 0.53 + 0.15, hdef.h, 0);
  }
  // --- bonfire at the crossroad
  const fx = 0.4, fz = 4.2;
  createFlame(world, root, fx, fz, 0, 1.28, 0xff8a36, 0xff9a4a, 34, 26);
  vl(fx, fz, 1.0, 1, 0);
  // wooden benches around fire
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x4c3422, roughness: 0.92 });
  for (const a of [0.4, 2.4, 4.3, 5.6]) {
    const bench = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 2.3, 7), barkMat);
    bench.rotation.z = Math.PI / 2; bench.rotation.y = a + 0.9; bench.position.set(fx + Math.cos(a) * 2.8, 0.27, fz + Math.sin(a) * 2.8); bench.castShadow = true; root.add(bench);
  }
  // --- well
  (function () {
    const wx = -4.6, wz = -4.6;
    const stone = new THREE.MeshStandardMaterial({ map: makeStoneTexture(), color: 0xb0ada3, roughness: 0.95 });
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 0.95, 12, 1, true), stone); ring.position.set(wx, 0.48, wz); ring.castShadow = true; root.add(ring);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.03, 0.13, 6, 16), stone); rim.rotation.x = Math.PI / 2; rim.position.set(wx, 0.95, wz); root.add(rim);
    const dark = new THREE.Mesh(new THREE.CircleGeometry(0.95, 16), new THREE.MeshBasicMaterial({ color: 0x0b1d24 })); dark.rotation.x = -Math.PI / 2; dark.position.set(wx, 0.5, wz); root.add(dark);
    for (const sx of [-1, 1]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.5, 0.16), barkMat); post.position.set(wx + sx * 0.95, 1.25, wz); post.castShadow = true; root.add(post); }
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.16, 0.2), barkMat); top.position.set(wx, 2.45, wz); top.castShadow = true; root.add(top);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.6, 0.85, 4), new THREE.MeshStandardMaterial({ color: 0x9a7b50, roughness: 0.95, flatShading: true })); roof.rotation.y = Math.PI / 4; roof.position.set(wx, 2.95, wz); roof.castShadow = true; root.add(roof);
    const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.32, 8), barkMat); bucket.position.set(wx + 0.35, 1.45, wz + 0.5); root.add(bucket);
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.05, 5), new THREE.MeshStandardMaterial({ color: 0xb49b70 })); rope.position.set(wx, 1.92, wz); root.add(rope);
    vl(wx, wz, 1.35, 1, 1.0);
  })();
  // --- market stalls
  function stall(x, z, ry, c1, c2) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; root.add(g);
    const counter = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.95, 1.15), new THREE.MeshStandardMaterial({ map: sharedTextures().wood, color: 0xa17b55, roughness: 0.88 })); counter.position.y = 0.48; counter.castShadow = true; counter.receiveShadow = true; g.add(counter);
    for (const sx of [-1, 1]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.13, 2.55, 0.13), barkMat); post.position.set(sx * 1.2, 1.27, -0.45); post.castShadow = true; g.add(post); }
    for (let i = 0; i < 6; i++) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 2.05), new THREE.MeshStandardMaterial({ color: i % 2 ? c1 : c2, roughness: 0.9, side: THREE.DoubleSide }));
      strip.position.set(-1.15 + i * 0.46, 2.5, 0.03); strip.rotation.x = 0.22; strip.castShadow = true; g.add(strip);
    }
    // goods
    const goodsCols = [0xb63a2e, 0xd9a441, 0x6d8c45, 0x9b5b34];
    for (let i = 0; i < 6; i++) {
      const item = new THREE.Mesh(new THREE.SphereGeometry(0.13, 7, 6), new THREE.MeshStandardMaterial({ color: goodsCols[i % 4], roughness: 0.7 }));
      item.position.set(-0.9 + i * 0.35, 1.06, 0.2 + (i % 2) * 0.15); item.castShadow = true; g.add(item);
    }
    return g;
  }
  stall(6.4, 5.2, -0.55, 0x9e2c25, 0xd5b36a);
  stall(-6.8, 8.6, 0.5, 0x7d2a22, 0xd5b36a);
  vl(6.4, 5.2, 1.55, 1, 1.0); vl(-6.8, 8.6, 1.55, 1, 1.0);
  // crates & barrels (breakable, physics-driven)
  addCrate(root, world.breakables, 8.6, 5.9, 0, 'barrel', 0, 0.3, 0);
  addCrate(root, world.breakables, 5.0, 7.1, 0, 'crate', 0, 0.25, 0);
  addCrate(root, world.breakables, -8.2, 6.8, 0, 'crate', 0, -0.2, 0);
  addCrate(root, world.breakables, -5.5, 7.5, 0, 'barrel', 0, 0.9, 0);
  addCrate(root, world.breakables, 2.8, 10.6, 0, 'pot', 0, 0, 0);
  addCrate(root, world.breakables, -2.4, -1.2, 0, 'barrel', 0, 0.2, 0);
  // --- torches along the square
  for (const [tx, tz] of [[-2.8, 0.8], [3.6, 0.2], [0.2, 9.0]]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 2.25, 6), barkMat); pole.position.set(tx, 1.12, tz); pole.castShadow = true; root.add(pole);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.1, 0.32, 7), barkMat); head.position.set(tx, 2.26, tz); root.add(head);
    const glowMat = new THREE.SpriteMaterial({ map: makeGlowTexture(), color: 0xffa64a, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
    const sp = new THREE.Sprite(glowMat); sp.position.set(tx, 2.58, tz); sp.scale.setScalar(1.5); root.add(sp);
    world.fires.push({ flames: [sp], light: null, baseIntensity: 0, baseScale: 0.55, x: tx, y: 2.58, z: tz, phase: Math.random() * 10, parent: root });
  }
  // --- banners by the mead hall
  buildBanner(root, world.banners, -5.3, -4.4, 0, '#7c1d1f', 'ϟ', 1.12, 5.6);
  buildBanner(root, world.banners, -6.4, 15.9, 0, '#24456e', 'ᚦ', 0.9, 4.8);
  world.village = { root, loc, fireX: fx, fireZ: fz };
  loc.fire = { x: fx, z: fz, worldX: loc.x + fx, worldZ: loc.z + fz };
  return root;
}

function buildRuins(scene, world) {
  const loc = LOCATIONS.ruins;
  const root = new THREE.Group(); root.position.set(loc.x, loc.h, loc.z); scene.add(root);
  const col = (lx, lz, r, h, y0 = 0) => world.colliders.push({ x: loc.x + lx, y: loc.h + y0 + h * 0.5, z: loc.z + lz, r });
  const T = sharedTextures();
  const stoneTex = T.stone.clone(); stoneTex.repeat.set(2, 3); stoneTex.needsUpdate = true;
  const stoneMat = new THREE.MeshStandardMaterial({ map: stoneTex, color: 0xa4a39d, roughness: 0.95 });
  const mossMat = new THREE.MeshStandardMaterial({ map: stoneTex, color: 0x7c8b74, roughness: 0.97 });
  // low circular dais
  const dais = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 12.2, 0.45, 20), mossMat); dais.position.y = 0.1; dais.receiveShadow = true; root.add(dais);
  const dais2 = new THREE.Mesh(new THREE.CylinderGeometry(6.0, 6.3, 0.55, 16), stoneMat); dais2.position.y = 0.15; dais2.receiveShadow = true; root.add(dais2);
  // columns ring
  const rnd = mulberry32(4242);
  const colGeo = new THREE.CylinderGeometry(0.72, 0.86, 1, 10); colGeo.translate(0, 0.5, 0);
  const baseGeo = new THREE.CylinderGeometry(1.05, 1.15, 0.5, 8); baseGeo.translate(0, 0.25, 0);
  const capGeo = new THREE.BoxGeometry(1.95, 0.48, 1.95);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + 0.35;
    const r = 10.2, x = Math.cos(a) * r, z = Math.sin(a) * r;
    const broken = i % 3 === 1;
    const h = broken ? 2.4 + rnd() * 2.1 : 5.6 + rnd() * 0.8;
    const base = new THREE.Mesh(baseGeo, stoneMat); base.position.set(x, 0.35, z); base.castShadow = true; base.receiveShadow = true; root.add(base);
    const shaft = new THREE.Mesh(colGeo, broken ? mossMat : stoneMat); shaft.position.set(x, 0.6, z); shaft.scale.set(1, h, 1); shaft.castShadow = true; shaft.receiveShadow = true; root.add(shaft);
    if (!broken) {
      const cap = new THREE.Mesh(capGeo, stoneMat); cap.position.set(x, 0.6 + h + 0.2, z); cap.rotation.y = a; cap.castShadow = true; root.add(cap);
    } else {
      // fallen drum
      const drum = new THREE.Mesh(colGeo, mossMat); drum.scale.set(1, 1.2, 1); drum.rotation.z = 1.35; drum.rotation.y = a + 0.7; drum.position.set(x + Math.cos(a) * 2.2, 0.9, z + Math.sin(a) * 2.2); drum.castShadow = true; root.add(drum);
    }
    col(x, z, 1.05, h, 0.5);
  }
  // great broken arch
  for (const sx of [-1, 1]) {
    const x = sx * 3.0, z = -2.6;
    const base = new THREE.Mesh(baseGeo, stoneMat); base.position.set(x, 0.4, z); base.castShadow = true; root.add(base);
    const pillar = new THREE.Mesh(colGeo, stoneMat); pillar.position.set(x, 0.65, z); pillar.scale.set(1.15, 6.5, 1.15); pillar.castShadow = true; root.add(pillar);
    col(x, z, 1.15, 6.5, 0.4);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.55, 2.1), stoneMat); cap.position.set(x, 7.3, z); cap.castShadow = true; root.add(cap);
  }
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.85, 1.9), mossMat); lintel.position.set(0.7, 8.0, -2.6); lintel.rotation.z = -0.045; lintel.castShadow = true; root.add(lintel);
  // fallen blocks
  for (let i = 0; i < 11; i++) {
    const a = rnd() * TAU, r = 5 + rnd() * 8;
    const bx = new THREE.Mesh(new THREE.BoxGeometry(0.8 + rnd() * 1.4, 0.5 + rnd() * 0.8, 0.8 + rnd() * 1.5), i % 2 ? mossMat : stoneMat);
    bx.position.set(Math.cos(a) * r, 0.45, Math.sin(a) * r); bx.rotation.set(rnd() * 0.4, rnd() * 3, rnd() * 0.4); bx.castShadow = true; bx.receiveShadow = true; root.add(bx);
  }
  // rune obelisk
  const obMat = new THREE.MeshStandardMaterial({ color: 0x4f5257, roughness: 0.82, metalness: 0.12 });
  const ob = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.85, 4.3, 4), obMat); ob.rotation.y = Math.PI / 4; ob.position.y = 2.45; ob.castShadow = true; root.add(ob);
  const obCap = new THREE.Mesh(new THREE.ConeGeometry(0.58, 1.1, 4), obMat); obCap.rotation.y = Math.PI / 4; obCap.position.y = 5.15; obCap.castShadow = true; root.add(obCap);
  const runeTex = makeBannerTexture('#1d2a36', 'ᛉ');
  const runeMat = new THREE.MeshBasicMaterial({ map: runeTex, color: 0x7fe6ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  for (let i = 0; i < 4; i++) {
    const rp = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 1.9), runeMat); const a = i * Math.PI / 2;
    rp.position.set(Math.sin(a) * 0.57, 2.85, Math.cos(a) * 0.57); rp.rotation.y = a; root.add(rp);
  }
  const obGlow = new THREE.PointLight(0x66dfff, 30, 22, 1.8); obGlow.position.set(0, 4.3, 0); root.add(obGlow);
  world.runeLights = world.runeLights || []; world.runeLights.push(obGlow);
  col(0, 0, 1.05, 4.6, 0.2);
  // rune ground ring
  const ringGeo = new THREE.CircleGeometry(5.2, 48);
  const ringMat = new THREE.MeshBasicMaterial({ map: T.runeRing, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, color: 0x6fdcff });
  const ring = new THREE.Mesh(ringGeo, ringMat); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.46 + 0.03; root.add(ring);
  world.ruinRing = ring;
  world.ruins = { root, loc };
  // some pots
  addCrate(root, world.breakables, 4.2, 6.9, 0.35, 'pot', 0, 0, 0);
  addCrate(root, world.breakables, -5.4, 5.8, 0.35, 'crate', 0, 0.3, 0);
  return root;
}

function buildBossArena(scene, world) {
  const loc = LOCATIONS.boss;
  const root = new THREE.Group(); root.position.set(loc.x, loc.h, loc.z); scene.add(root);
  const col = (lx, lz, r, h, y0 = 0) => world.colliders.push({ x: loc.x + lx, y: loc.h + y0 + h * 0.5, z: loc.z + lz, r });
  const stoneTex = sharedTextures().stone.clone(); stoneTex.repeat.set(2, 4); stoneTex.needsUpdate = true;
  const darkStone = new THREE.MeshStandardMaterial({ map: stoneTex, color: 0x66656f, roughness: 0.92 });
  const runeMat = new THREE.MeshBasicMaterial({ map: sharedTextures().runeRing, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false, color: 0xff9a4a });
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(20.5, 21.4, 0.42, 36), new THREE.MeshStandardMaterial({ map: stoneTex, color: 0x7c786f, roughness: 0.94 }));
  floor.position.y = 0.08; floor.receiveShadow = true; root.add(floor);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(11.6, 12.1, 0.5, 30), new THREE.MeshStandardMaterial({ map: stoneTex, color: 0x6b6870, roughness: 0.9 }));
  inner.position.y = 0.12; inner.receiveShadow = true; root.add(inner);
  const floorRing = new THREE.Mesh(new THREE.CircleGeometry(15.5, 64), runeMat); floorRing.rotation.x = -Math.PI / 2; floorRing.position.y = 0.4; root.add(floorRing);
  world.bossRing = floorRing;
  // monoliths ring with gap toward incoming path (+Z)
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU + 0.3;
    // skip near +Z gap (angle ~PI/2 in x=cos,z=sin coords)
    let da = Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2)));
    if (da < 0.38) continue;
    const r = 19.0, x = Math.cos(a) * r, z = Math.sin(a) * r;
    const h = 5.2 + ((i * 7) % 5) * 0.7;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.5, h, 5), darkStone); m.position.set(x, h / 2 + 0.3, z); m.rotation.y = -a; m.castShadow = true; m.receiveShadow = true; root.add(m);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.05, 1.1, 5), darkStone); cap.position.set(x, h + 0.85, z); cap.rotation.y = -a; cap.castShadow = true; root.add(cap);
    // glowing rune strip on inward face
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.5, h * 0.55), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xff9247 : 0x6fdcff, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
    strip.position.set(Math.cos(a) * (r - 1.12), h * 0.52 + 0.4, Math.sin(a) * (r - 1.12)); strip.lookAt(0, h * 0.52, 0); root.add(strip);
    col(x, z, 1.45, h, 0.2);
  }
  // braziers
  for (const sx of [-1, 1]) {
    const bx = sx * 11.5, bz = 8.5;
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 0.65, 0.7, 10), darkStone); bowl.position.set(bx, 1.25, bz); bowl.castShadow = true; root.add(bowl);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.65, 1.0, 8), darkStone); stem.position.set(bx, 0.55, bz); stem.castShadow = true; root.add(stem);
    createFlame(world, root, bx, bz, 1.3, 1.55, sx < 0 ? 0x6fdcff : 0xff8340, sx < 0 ? 0x66ccff : 0xff8a44, 24, 24);
    col(bx, bz, 1.0, 1.6, 0);
  }
  world.bossArena = { root, loc, floorRing };
  return root;
}

function buildCrystal(scene, world, key, index) {
  const loc = LOCATIONS[key];
  const root = new THREE.Group(); root.position.set(loc.x, loc.h, loc.z); scene.add(root);
  const stoneTex = sharedTextures().stone.clone(); stoneTex.repeat.set(1, 1); stoneTex.needsUpdate = true;
  const stoneMat = new THREE.MeshStandardMaterial({ map: stoneTex, color: 0x8a8984, roughness: 0.95 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.55, 0.55, 8), stoneMat); base.position.y = 0.2; base.castShadow = true; base.receiveShadow = true; root.add(base);
  const step = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.55, 0.42, 8), stoneMat); step.position.y = 0.63; step.castShadow = true; root.add(step);
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * TAU + 0.4;
    const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), stoneMat); st.position.set(Math.cos(a) * 2.0, 0.38, Math.sin(a) * 2.0); st.scale.set(1, 1.45, 0.7); st.rotation.y = a; st.castShadow = true; root.add(st);
  }
  const crystalMat = new THREE.MeshStandardMaterial({ color: 0x7d78d6, emissive: 0x5a43c8, emissiveIntensity: 1.3, roughness: 0.22, metalness: 0.25, flatShading: true });
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.82, 0), crystalMat); crystal.scale.set(1, 1.85, 1); crystal.position.y = 2.65; crystal.castShadow = true; root.add(crystal);
  // small orbiting shards
  const shards = [];
  for (let i = 0; i < 3; i++) {
    const sm = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), crystalMat); sm.scale.set(1, 1.7, 1); root.add(sm); shards.push(sm);
  }
  // ring decal
  const ringMat = new THREE.MeshBasicMaterial({ map: sharedTextures().runeRing, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, color: 0x9a7dff });
  const ring = new THREE.Mesh(new THREE.CircleGeometry(4.2, 40), ringMat); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; root.add(ring);
  // light beam
  const beamMat = new THREE.MeshBasicMaterial({ color: 0x7f6af0, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.95, 46, 10, 1, true), beamMat); beam.position.y = 23; root.add(beam);
  const light = new THREE.PointLight(0x7b66ff, 18, 15, 1.8); light.position.set(0, 2.8, 0); root.add(light);
  const rec = { key, index, loc, root, crystal, crystalMat, shards, ring, ringMat, beam, beamMat, light, active: false, phase: index * 1.7, baseY: 2.65 };
  world.crystals.push(rec);
  world.crystalByKey[key] = rec;
  world.colliders.push({ x: loc.x, y: loc.h + 1.2, z: loc.z, r: 1.5 });
  return rec;
}

export function setCrystalVisual(rec, active, instant = false) {
  rec.active = active;
  if (active) {
    rec.crystalMat.color.setHex(0x9ff4ff); rec.crystalMat.emissive.setHex(0x27c9ff); rec.crystalMat.emissiveIntensity = 3.0;
    rec.ringMat.color.setHex(0x7fe8ff); rec.beamMat.color.setHex(0x59d8ff); rec.beamMat.opacity = 0.34; rec.light.color.setHex(0x5fdcff); rec.light.intensity = 46;
  } else {
    rec.crystalMat.color.setHex(0x7d78d6); rec.crystalMat.emissive.setHex(0x5a43c8); rec.crystalMat.emissiveIntensity = 1.3;
    rec.ringMat.color.setHex(0x9a7dff); rec.beamMat.color.setHex(0x7f6af0); rec.beamMat.opacity = 0.1; rec.light.color.setHex(0x7b66ff); rec.light.intensity = 18;
  }
}

// ---------------------------------------------------------------------------
// Main world builder
// ---------------------------------------------------------------------------
export function buildWorld(scene) {
  const world = {
    colliders: [], fires: [], banners: [], windowMats: [], breakables: [], crystals: [], crystalByKey: {},
    cages: {}, camps: {}, caves: []
  };
  for (const k of ZONE_KEYS) if (LOCATIONS[k].type === 'boss') { /* flat already */ }
  world.terrain = buildTerrain(scene);
  world.water = buildWater(scene);
  // raised platforms (gameplay ground offset inside ruins & boss arena)
  const _v3 = new THREE.Vector3();
  world.platformOffset = (x, z) => {
    let off = 0;
    const r = LOCATIONS.ruins, dr = Math.hypot(x - r.x, z - r.z);
    if (dr < 6.0) off = Math.max(off, 0.425); else if (dr < 11.5) off = Math.max(off, 0.325);
    const b = LOCATIONS.boss, db = Math.hypot(x - b.x, z - b.z);
    if (db < 11.6) off = Math.max(off, 0.37); else if (db < 20.5) off = Math.max(off, 0.29);
    return off;
  };
  world.groundAt = (x, z) => heightAt(x, z) + world.platformOffset(x, z);

  buildVillage(scene, world);
  buildCamp(scene, 'camp_shadow', world, 0);
  buildCamp(scene, 'camp_crows', world, 1);
  buildCamp(scene, 'camp_shore', world, 2);
  buildRuins(scene, world);
  buildBossArena(scene, world);
  CRYSTAL_KEYS.forEach((k, i) => buildCrystal(scene, world, k, i));

  // Reparent breakable props to the scene so physics can run in world space
  for (const b of world.breakables) {
    b.group.updateWorldMatrix(true, false);
    b.group.getWorldPosition(_v3);
    scene.attach(b.group);
    b.home.copy(_v3);
    b.homeY = _v3.y - (b.kind === 'crate' ? 0.46 : b.kind === 'barrel' ? 0.53 : 0);
  }

  // --- big boulders with colliders
  const rnd = mulberry32(555);
  const boulderMat = new THREE.MeshStandardMaterial({ color: 0x7b7b74, roughness: 0.96, flatShading: true });
  const boulderDefs = [
    [-36, -58, 4.2], [24, -44, 3.4], [84, 28, 3.8], [-26, 82, 4.5], [-95, 52, 3.6], [128, 118, 5.0],
    [-152, -128, 5.2], [62, -98, 3.6], [-88, -94, 4.0], [162, -48, 5.2], [-160, 22, 4.6], [32, 148, 4.2],
    [86, -124, 4.4], [-60, 148, 4.8]
  ];
  for (const [x, z, s] of boulderDefs) {
    if (distToPaths(x, z) < s + 2.5) continue;
    if (Math.abs(x - riverX(z)) < s + 10) continue;
    const geo = new THREE.DodecahedronGeometry(s, 1);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const n = 0.86 + hash2(p.getX(i) * 1.7 + x, p.getZ(i) * 1.3 + z) * 0.28;
      p.setXYZ(i, p.getX(i) * n, p.getY(i) * n * 0.85, p.getZ(i) * n);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, boulderMat);
    const y = heightAt(x, z); m.position.set(x, y + s * 0.45, z); m.rotation.y = rnd() * 6; m.castShadow = true; m.receiveShadow = true; scene.add(m);
    world.colliders.push({ x, y: y + s * 0.45, z, r: s * 0.82 });
  }

  // --- collect forest / rock / grass placements
  const pines = [], broads = [], rocks = [], grass = [], reeds = [];
  const colIsClear = (x, z, pad = 0) => world.colliders.every(c => Math.hypot(x - c.x, z - c.z) > c.r + pad);
  const zoneClear = (x, z, pad = 0) => ZONES.every(l => {
    if (l.type === 'crystal') return Math.hypot(x - l.x, z - l.z) > l.r * 2.7 + pad;
    return Math.hypot(x - l.x, z - l.z) > l.r * 1.08 + pad;
  });
  let guard = 0;
  while (pines.length < 300 && guard++ < 9000) {
    const a = rnd() * TAU, r = Math.sqrt(rnd()) * 192;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    const h = heightAt(x, z);
    if (h < WATER_LEVEL + 1.0 || h > 25) continue;
    if (Math.abs(x - riverX(z)) < 13.5) continue;
    if (!zoneClear(x, z, 1.2) || !colIsClear(x, z, 1.6) || distToPaths(x, z) < 4.2) continue;
    if (rnd() < 0.22 && pines.length > 80) continue; // thin out slightly
    const s = 0.78 + rnd() * 0.7;
    pines.push({ x, y: h - 0.1, z, s, ry: rnd() * TAU, tint: rnd() });
  }
  guard = 0;
  while (broads.length < 90 && guard++ < 5000) {
    const a = rnd() * TAU, r = Math.sqrt(rnd()) * 176;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    const h = heightAt(x, z);
    if (h < WATER_LEVEL + 1.2 || h > 17) continue;
    if (Math.abs(x - riverX(z)) < 15) continue;
    if (!zoneClear(x, z, 1.2) || !colIsClear(x, z, 1.8) || distToPaths(x, z) < 4.5) continue;
    broads.push({ x, y: h - 0.1, z, s: 0.72 + rnd() * 0.62, ry: rnd() * TAU, tint: rnd() });
  }
  guard = 0;
  while (rocks.length < 190 && guard++ < 6000) {
    const a = rnd() * TAU, r = Math.sqrt(rnd()) * 205;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    const h = heightAt(x, z);
    if (Math.abs(x - riverX(z)) < 12) continue;
    if (!colIsClear(x, z, 0.8) || distToPaths(x, z) < 2.2) continue;
    if (h < WATER_LEVEL - 1.5) continue;
    const s = 0.35 + rnd() * 1.15;
    rocks.push({ x, y: h + s * 0.25, z, ry: rnd() * TAU, rz: (rnd() - 0.5) * 0.5, sx: s * (0.8 + rnd() * 0.5), sy: s * (0.55 + rnd() * 0.55), c: new THREE.Color().setHSL(0.09, 0.06 + rnd() * 0.08, 0.32 + rnd() * 0.18) });
  }
  guard = 0;
  while (grass.length < 1500 && guard++ < 12000) {
    const a = rnd() * TAU, r = Math.sqrt(rnd()) * 195;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    const h = heightAt(x, z);
    if (h < WATER_LEVEL + 0.5 || h > 22) continue;
    if (Math.abs(x - riverX(z)) < 13) continue;
    if (!colIsClear(x, z, 0.2)) continue;
    // fewer tufts on paths and dense village centre
    const d = distToPaths(x, z); if (d < 1.6) continue;
    if (Math.hypot(x - LOCATIONS.village.x, z - LOCATIONS.village.z) < 5) continue;
    grass.push({ x, y: h, z, s: 0.7 + rnd() * 1.15, ry: rnd() * TAU, c: new THREE.Color().setHSL(0.23 + rnd() * 0.08, 0.34 + rnd() * 0.2, 0.25 + rnd() * 0.12) });
  }
  guard = 0;
  while (reeds.length < 260 && guard++ < 5000) {
    const z = (rnd() * 2 - 1) * 180, side = rnd() < 0.5 ? -1 : 1;
    const x = riverX(z) + side * (11.2 + rnd() * 4.2);
    const h = heightAt(x, z);
    if (h < WATER_LEVEL - 0.45 || h > WATER_LEVEL + 2.4) continue;
    reeds.push({ x, y: h - 0.2, z, s: 0.65 + rnd() * 0.8, ry: rnd() * TAU, c: new THREE.Color().setHSL(0.16 + rnd() * 0.05, 0.34, 0.32 + rnd() * 0.1) });
  }
  addPineForest(scene, pines, broads, rocks, grass, reeds);

  // --- pre-render stylised map canvas
  world.mapCanvas = renderMapCanvas(world);

  // --- environment update
  world.update = (dt, t, env) => {
    world.water.mat.uniforms.uTime.value = t;
    // water palette reacts to sky/time
    world.water.mat.uniforms.uDeep.value.copy(env.waterDeep);
    world.water.mat.uniforms.uShallow.value.copy(env.waterShallow);
    world.water.mat.uniforms.uSky.value.copy(env.waterSky);
    for (const f of world.fires) {
      const fl = 0.86 + Math.sin(t * 11 + f.phase) * 0.09 + Math.sin(t * 23.7 + f.phase * 2) * 0.05;
      f.flames.forEach((s, i) => { const base = (i === 0 ? 2.7 : i === 1 ? 1.68 : 0.92) * f.baseScale; s.scale.set(base * fl * (i === 0 ? 1 : 0.95), base * fl * (i === 0 ? 1.05 : 1.1), 1); });
      if (f.light) f.light.intensity = f.baseIntensity * (0.82 + fl * 0.22);
    }
    for (const b of world.banners) {
      b.pivot.rotation.y = Math.sin(t * 1.8 + b.phase) * 0.17 + Math.sin(t * 3.7 + b.phase) * 0.05 + env.wind * 0.12;
      b.mesh.rotation.x = Math.sin(t * 2.5 + b.phase) * 0.06 + env.wind * 0.08;
    }
    for (const rec of world.crystals) {
      const sp = rec.active ? 1.5 : 0.45;
      rec.crystal.rotation.y += dt * sp;
      rec.crystal.position.y = rec.baseY + Math.sin(t * 1.4 + rec.phase) * 0.16;
      rec.ring.rotation.z += dt * (rec.active ? 0.22 : 0.06);
      rec.shards.forEach((s, i) => {
        const a = t * (rec.active ? 1.7 : 0.7) + i * TAU / 3 + rec.phase;
        const rr = 1.45 + Math.sin(t * 1.1 + i) * 0.15;
        s.position.set(Math.cos(a) * rr, 2.2 + Math.sin(a * 1.3 + i) * 0.55, Math.sin(a) * rr);
        s.rotation.y = a * 2; s.rotation.z = 0.3;
      });
      rec.beam.rotation.y += dt * 0.3;
      rec.light.intensity = (rec.active ? 46 : 18) * (0.88 + Math.sin(t * 3 + rec.phase) * 0.1);
    }
    if (world.ruinRing) { world.ruinRing.rotation.z += dt * 0.05; world.runeLights.forEach(l => l.intensity = 26 + Math.sin(t * 2.2) * 6); }
    if (world.bossRing) { world.bossRing.rotation.z -= dt * 0.035; world.bossRing.material.opacity = 0.28 + Math.sin(t * 1.8) * 0.08 + env.storm * 0.18; }
    const wi = env.night > 0.35 ? 2.6 : 0.65;
    for (const m of world.windowMats) m.emissiveIntensity = wi * (0.9 + Math.sin(t * 7 + m.id) * 0.07);
  };

  world.setCrystalActive = (key, active) => {
    const rec = world.crystalByKey[key]; if (rec) setCrystalVisual(rec, active);
  };
  return world;
}

function renderMapCanvas(world) {
  const size = 512;
  const c = document.createElement('canvas'); c.width = c.height = size;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  const half = WORLD_SIZE * 0.56;
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const x = ((px / (size - 1)) - 0.5) * 2 * half;
      const z = ((py / (size - 1)) - 0.5) * 2 * half;
      const h = heightAt(x, z);
      let r, g, b;
      // parchment-ish topographic palette
      const n = vnoise(x * 0.05, z * 0.05);
      if (h < WATER_LEVEL + 0.1) { const t = clamp((h + 5) / 3.5, 0, 1); r = 72 - t * 40; g = 125 - t * 45; b = 138 - t * 30; }
      else if (h < 1.2) { r = 163; g = 147; b = 110; }
      else {
        const t = smoothstep(1.2, 24, h);
        r = lerp(112, 168, t) + n * 22 - 11; g = lerp(124, 150, t) + n * 20 - 10; b = lerp(80, 124, t) + n * 16 - 8;
        const e = 0.6; const hx = heightAt(x + e, z), hz = heightAt(x, z + e);
        const shade = clamp(1 + (hx - h) * 0.65 + (hz - h) * 0.65, 0.6, 1.48);
        r *= shade; g *= shade; b *= shade;
        if (h > 25) { const s = smoothstep(25, 34, h); r = lerp(r, 226, s); g = lerp(g, 228, s); b = lerp(b, 228, s); }
      }
      const i = (py * size + px) * 4;
      img.data[i] = clamp(r, 0, 255); img.data[i + 1] = clamp(g, 0, 255); img.data[i + 2] = clamp(b, 0, 255); img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  // subtle contour-ish noise overlay
  const vg = ctx.createRadialGradient(size / 2, size / 2, size * 0.22, size / 2, size / 2, size * 0.72);
  vg.addColorStop(0, 'rgba(255,240,205,0.06)'); vg.addColorStop(0.72, 'rgba(40,26,10,0.14)'); vg.addColorStop(1, 'rgba(18,10,4,0.72)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, size, size);
  // paths
  const toPx = (x, z) => [((x / half) * 0.5 + 0.5) * size, ((z / half) * 0.5 + 0.5) * size];
  ctx.lineWidth = 2.2; ctx.strokeStyle = 'rgba(232,206,152,0.62)'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const path of PATHS) {
    ctx.beginPath();
    path.forEach(([x, z], i) => { const [px, py] = toPx(x, z); if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); });
    ctx.stroke();
  }
  // compass rose
  ctx.save(); ctx.translate(size - 54, 54); ctx.globalAlpha = 0.8;
  ctx.strokeStyle = '#f1dca8'; ctx.fillStyle = '#f1dca8'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(0, 0, 24, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(6, 0); ctx.lineTo(0, 30); ctx.lineTo(-6, 0); ctx.closePath(); ctx.fill();
  ctx.font = 'bold 13px Georgia'; ctx.textAlign = 'center'; ctx.fillText('N', 0, -34);
  ctx.restore();
  return c;
}

export function mapWorldToPx(x, z, size = 512) {
  const half = WORLD_SIZE * 0.56;
  return [((x / half) * 0.5 + 0.5) * size, ((z / half) * 0.5 + 0.5) * size];
}
export function mapPxToWorld(px, py, size = 512) {
  const half = WORLD_SIZE * 0.56;
  return [((px / size) - 0.5) * 2 * half, ((py / size) - 0.5) * 2 * half];
}
