import * as THREE from '../vendor/three.module.min.js';
import { clamp, lerp, smoothstep, fbm, hash2, mulberry32, TAU, damp } from './utils.js';
import {
  WORLD_RADIUS, WATER_LEVEL, VILLAGE, ASGARD, BOSS_ARENA, RUINS, CAMPS, CRYSTALS, FOOD_BASKETS, RESCUES, HUNGRY, HAMLET_RAID, FIRE,
} from './config.js';
import {
  add, shadow, mergeGeos, C, SM, createHouse, createFire, createBanner, createCage, createTent, createCrystal,
  createStoneCircle, createTemple, createArena, createAsgard, createBarrel, createCrate, createBasket, createWell, createStall,
  createWatchtower, createBoat, createPalisade, createRuneStone, createShieldProp, createFence, createLogPile, createCampTable,
} from './structures.js';
import { makeGlowTexture, makeCloudTexture, makeGroundTexture, makePathTexture, makeWaterTexture } from './textures.js';
import { glowMat, mat } from './models.js';

export function riverX(z) { return 34 + 20 * Math.sin(z * 0.018 + 0.4) + 7 * Math.sin(z * 0.055 + 1.7); }
const BRIDGE = { x: riverX(24), z: 24, halfL: 13.5, halfW: 2.35, y: 0.46 };
const FLATS = [
  { x: VILLAGE.x, z: VILLAGE.z, r: 24, f: 17, h: VILLAGE.h },
  { x: ASGARD.x, z: ASGARD.z, r: 17, f: 16, h: ASGARD.h },
  { x: BOSS_ARENA.x, z: BOSS_ARENA.z, r: 27, f: 17, h: BOSS_ARENA.h },
  ...CAMPS.map(c => ({ x: c.x, z: c.z, r: 11, f: 12, h: c.h })),
  ...RUINS.map(r => ({ x: r.x, z: r.z, r: 7.5, f: 10, h: r.h })),
  ...CRYSTALS.map(c => ({ x: c.x, z: c.z, r: 3.6, f: 7, h: c.h })),
];
export function terrainHeight(x, z) {
  let h = (fbm(x * 0.008 + 10, z * 0.008 + 5, 4) - 0.5) * 28;
  h += (fbm(x * 0.028 + 3, z * 0.028 + 8, 3) - 0.5) * 6;
  h += (fbm(x * 0.09 + 1, z * 0.09 + 2, 2) - 0.5) * 1.3;
  const r = Math.hypot(x, z);
  const m = smoothstep(150, 258, r);
  h += m * m * 105 + m * 32 * (fbm(x * 0.02 + 3, z * 0.02 + 9, 3) - 0.25);
  const rd = Math.abs(x - riverX(z));
  const rw = 1 - smoothstep(2.4, 15.5, rd);
  h = lerp(h, -2.7, rw);
  for (const f of FLATS) {
    const d = Math.hypot(x - f.x, z - f.z);
    if (d < f.r + f.f) { const w = 1 - smoothstep(f.r, f.r + f.f, d); h = lerp(h, f.h, w); }
  }
  return h;
}
export function surfaceHeight(x, z) {
  if (Math.abs(x - BRIDGE.x) < BRIDGE.halfL && Math.abs(z - BRIDGE.z) < BRIDGE.halfW) return BRIDGE.y;
  return terrainHeight(x, z);
}
export function onBridge(x, z) { return Math.abs(x - BRIDGE.x) < BRIDGE.halfL && Math.abs(z - BRIDGE.z) < BRIDGE.halfW; }
export { BRIDGE };

const RAW_PATHS = [
  { w: 3.6, pts: [[-18, 39], [-9, 35], [4, 30], [22, 27], [BRIDGE.x - 14, 24], [BRIDGE.x - 7, 24], [BRIDGE.x + 7, 24], [BRIDGE.x + 14, 24], [63, 15], [73, 8]] },
  { w: 3.1, pts: [[-31, 17], [-45, 10], [-59, 3], [-70, -7], [-84, -15], [-98, -18.5]] },
  { w: 3.3, pts: [[-19, 24], [-5, 13], [9, 0], [21, -18], [32, -37], [39, -52], [51, -70], [61, -82], [58, -99], [38, -115], [10, -131], [-14, -145], [-30, -151]] },
  { w: 2.8, pts: [[-37, 41], [-50, 50], [-62, 58], [-73, 67], [-82, 77]] },
  { w: 2.6, pts: [[-8, 37], [2, 48], [8, 60], [5, 70]] },
];

function distToPolyline(pts, x, z) {
  let best = 1e9;
  for (let i = 0; i < pts.length - 1; i++) {
    const ax = pts[i][0], az = pts[i][1], bx = pts[i + 1][0], bz = pts[i + 1][1];
    const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1;
    const t = clamp(((x - ax) * dx + (z - az) * dz) / l2, 0, 1);
    const d = Math.hypot(x - (ax + dx * t), z - (az + dz * t));
    if (d < best) best = d;
  }
  return best;
}

export class World {
  constructor(scene, lowFx = false) {
    this.scene = scene; this.lowFx = lowFx;
    this.group = new THREE.Group(); scene.add(this.group);
    this.colliders = [];
    this.fires = []; this.crystals = []; this.camps = []; this.props = []; this.banners = [];
    this.time = 0; this.wind = 0.5; this.waterAnim = 0;
    this.skyTop = new THREE.Color(); this.skyHorizon = new THREE.Color(); this._sunDir = new THREE.Vector3();
    this._c = { a: new THREE.Color(), b: new THREE.Color(), c: new THREE.Color(), d: new THREE.Color() };
    scene.fog = new THREE.FogExp2(0x7d8f8e, 0.0045);
    this.bridge = BRIDGE;
    this.buildPaths();
    this.buildTerrain();
    this.buildWater();
    this.buildBridge();
    this.buildSky();
    this.buildLights();
    this.buildVegetation();
    this.buildVillage();
    this.buildCamps();
    this.buildCrystals();
    this.buildRuins();
    this.buildAsgard();
    this.buildArena();
    this.buildDecor();
    this.buildMap();
  }

  addCollider(x, z, r, h = 3, type = 'prop') { this.colliders.push({ x, z, r, h, type }); }
  resolveCircle(x, z, r) {
    for (const c of this.colliders) {
      const dx = x - c.x, dz = z - c.z, min = r + c.r, d2 = dx * dx + dz * dz;
      if (d2 < min * min) {
        if (d2 > 1e-8) { const d = Math.sqrt(d2); x = c.x + dx / d * min; z = c.z + dz / d * min; }
        else { x = c.x + min; z = c.z; }
      }
    }
    const rr = Math.hypot(x, z), lim = WORLD_RADIUS;
    if (rr > lim) { x *= lim / rr; z *= lim / rr; }
    return [x, z];
  }

  /* --------------------------- PATH RIBBONS -------------------------- */
  buildPaths() {
    this.paths = [];
    const tex = makePathTexture();
    const mat = new THREE.MeshStandardMaterial({ color: '#94805d', roughness: 0.98, alphaMap: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    for (const def of RAW_PATHS) {
      const curve = new THREE.CatmullRomCurve3(def.pts.map(p => new THREE.Vector3(p[0], 0, p[1])));
      const len = curve.getLength();
      const n = Math.max(8, Math.ceil(len / 2.2));
      const pts = curve.getSpacedPoints(n).map(v => [v.x, v.z]);
      this.paths.push(pts);
      const pos = [], uvs = [], idx = [];
      for (let i = 0; i <= n; i++) {
        const p = pts[i];
        const pa = pts[Math.max(0, i - 1)], pb = pts[Math.min(n, i + 1)];
        const tx = pb[0] - pa[0], tz = pb[1] - pa[1], tl = Math.hypot(tx, tz) || 1;
        const nx = -tz / tl, nz = tx / tl, hw = def.w / 2;
        for (const s of [-1, 1]) {
          const px = p[0] + nx * hw * s, pz = p[1] + nz * hw * s;
          pos.push(px, surfaceHeight(px, pz) + 0.07, pz); uvs.push(s === -1 ? 0 : 1, i * 0.45);
        }
        if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      g.setIndex(idx); g.computeVertexNormals();
      const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.renderOrder = 1; this.group.add(m);
    }
  }
  nearPath(x, z, d = 3.2) { for (const p of this.paths) if (distToPolyline(p, x, z) < d) return true; return false; }

  /* ------------------------------ TERRAIN ---------------------------- */
  buildTerrain() {
    const size = 520, seg = this.lowFx ? 120 : 168;
    const geo = new THREE.PlaneGeometry(size, size, seg, seg);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position, colors = new Float32Array(pos.count * 3);
    const cGrass1 = new THREE.Color('#4c6045'), cGrass2 = new THREE.Color('#3b5341'), cGrass3 = new THREE.Color('#6a6e4a');
    const cRock = new THREE.Color('#656b69'), cRockDark = new THREE.Color('#484f50'), cSand = new THREE.Color('#958b6c'), cSnow = new THREE.Color('#d9e1e4'), cMoss = new THREE.Color('#3f5a44');
    const col = new THREE.Color(), tmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const h = terrainHeight(x, z); pos.setY(i, h);
      const e = 1.2, hx = terrainHeight(x + e, z) - terrainHeight(x - e, z), hz = terrainHeight(x, z + e) - terrainHeight(x, z - e);
      const slope = Math.hypot(hx, hz) / (2 * e);
      const n1 = fbm(x * 0.035 + 1, z * 0.035 + 6, 3), n2 = fbm(x * 0.11 + 9, z * 0.11 + 2, 2);
      col.copy(cGrass1).lerp(cGrass2, n1).lerp(cGrass3, smoothstep(0.55, 0.9, n2) * 0.55);
      const rd = Math.abs(x - riverX(z));
      col.lerp(cSand, (1 - smoothstep(11, 19, rd)) * 0.85);
      col.lerp(cMoss, (1 - smoothstep(0, 10, Math.hypot(x - VILLAGE.x, z - VILLAGE.z))) * 0.25);
      col.lerp(cRock.lerp(cRockDark, n2), smoothstep(0.42, 0.95, slope) * 0.95 + smoothstep(26, 46, h) * 0.55);
      col.lerp(cSnow, smoothstep(62, 92, h + n1 * 14));
      col.multiplyScalar(0.88 + n2 * 0.22);
      colors[i * 3] = col.r; colors[i * 3 + 1] = col.g; colors[i * 3 + 2] = col.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const tex = makeGroundTexture();
    const mat = new THREE.MeshStandardMaterial({ map: tex, vertexColors: true, roughness: 0.97, metalness: 0.0 });
    const mesh = new THREE.Mesh(geo, mat); mesh.receiveShadow = true; mesh.castShadow = false; this.group.add(mesh);
    this.terrain = mesh;
  }
  buildWater() {
    const tex = makeWaterTexture();
    const geo = new THREE.PlaneGeometry(540, 540, 1, 1); geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshStandardMaterial({ map: tex, color: '#c4dcda', roughness: 0.16, metalness: 0.45, transparent: true, opacity: 0.86 });
    const mesh = new THREE.Mesh(geo, mat); mesh.position.y = WATER_LEVEL; mesh.receiveShadow = false; this.group.add(mesh);
    this.water = mesh; this.waterTex = tex;
  }
  buildBridge() {
    const g = new THREE.Group(); g.position.set(BRIDGE.x, 0, BRIDGE.z); this.group.add(g);
    const wood = SM.wood, woodL = SM.woodLight, woodD = SM.woodDark, iron = SM.iron;
    for (let x = -13; x <= 13; x += 0.66) {
      add(g, new THREE.BoxGeometry(0.56, 0.11, 4.5), Math.round(x * 10) % 2 ? woodL : wood, x, BRIDGE.y - 0.06 + (hash2(x, 3) - 0.5) * 0.025, (hash2(x, 9) - 0.5) * 0.08, 0, (hash2(x, 4) - 0.5) * 0.03, 0);
    }
    for (const sz of [-1, 1]) {
      add(g, new THREE.BoxGeometry(27.4, 0.22, 0.28), woodD, 0, BRIDGE.y - 0.2, sz * 1.5);
      add(g, new THREE.BoxGeometry(27.6, 0.11, 0.13), wood, 0, BRIDGE.y + 1.05, sz * 2.15);
      add(g, new THREE.BoxGeometry(27.6, 0.08, 0.1), woodD, 0, BRIDGE.y + 0.55, sz * 2.15);
      for (let x = -13; x <= 13; x += 3.25) {
        add(g, new THREE.BoxGeometry(0.16, 1.18, 0.16), woodD, x, BRIDGE.y + 0.47, sz * 2.15);
        add(g, new THREE.SphereGeometry(0.11, 6, 5), iron, x, BRIDGE.y + 1.12, sz * 2.15);
      }
    }
    for (const sx of [-5.4, 5.4]) for (const sz of [-1.9, 1.9]) add(g, new THREE.CylinderGeometry(0.22, 0.26, 3.6, 7), woodD, sx, -1.2, sz);
    for (const sx of [-1, 1]) {
      add(g, new THREE.CylinderGeometry(0.11, 0.14, 2.7, 6), woodD, sx * 13.7, 1.3, 2.25);
      add(g, new THREE.BoxGeometry(0.7, 0.08, 0.08), woodD, sx * 13.7, 2.55, 2.25);
      const lm = glowMat('#ffbf66', 2.2);
      add(g, new THREE.BoxGeometry(0.28, 0.36, 0.28), lm, sx * 13.7, 2.25, 2.25).castShadow = false;
    }
    shadow(g, true, true);
  }

  /* ------------------------------- SKY ------------------------------- */
  buildSky() {
    const skyGeo = new THREE.SphereGeometry(820, 32, 16);
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {
        topColor: { value: new THREE.Color('#345d80') }, horizonColor: { value: new THREE.Color('#b3c6c4') }, groundColor: { value: new THREE.Color('#5f6b5c') },
        sunColor: { value: new THREE.Color('#fff1d6') }, sunDir: { value: new THREE.Vector3(0, 0.5, 0.5) }, sunVis: { value: 1 },
        moonDir: { value: new THREE.Vector3(0, -0.5, -0.5) }, moonVis: { value: 0 }, cloudTint: { value: new THREE.Color('#dfe7ea') },
      },
      vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform vec3 topColor; uniform vec3 horizonColor; uniform vec3 groundColor; uniform vec3 sunColor; uniform vec3 sunDir; uniform float sunVis;
        uniform vec3 moonDir; uniform float moonVis; varying vec3 vDir;
        void main(){
          vec3 d = normalize(vDir);
          float h = d.y;
          vec3 col = mix(horizonColor, topColor, pow(clamp(h, 0.0, 1.0), 0.52));
          col = mix(col, groundColor, smoothstep(0.0, -0.22, h));
          float s = max(dot(d, normalize(sunDir)), 0.0);
          col += sunColor * (pow(s, 520.0) * 4.0 + pow(s, 26.0) * 0.45 + pow(s, 4.0) * 0.08) * sunVis;
          float mo = max(dot(d, normalize(moonDir)), 0.0);
          col += vec3(0.68, 0.8, 1.0) * (smoothstep(0.99955, 0.9998, mo) * 2.4 + pow(mo, 180.0) * 0.35 + pow(mo, 16.0) * 0.06) * moonVis;
          gl_FragColor = vec4(col, 1.0);
        }`,
    });
    this.sky = new THREE.Mesh(skyGeo, this.skyMat); this.sky.renderOrder = -10; this.sky.frustumCulled = false; this.scene.add(this.sky);
    // stars
    const N = this.lowFx ? 420 : 700, sp = new Float32Array(N * 3), srng = mulberry32(42);
    for (let i = 0; i < N; i++) {
      const a = srng() * TAU, y = 0.06 + srng() * 0.94, rr = Math.sqrt(1 - y * y);
      sp[i * 3] = Math.cos(a) * rr * 780; sp[i * 3 + 1] = y * 780; sp[i * 3 + 2] = Math.sin(a) * rr * 780;
    }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    this.starMat = new THREE.PointsMaterial({ color: 0xdfeaff, size: 1.7, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false });
    this.stars = new THREE.Points(sg, this.starMat); this.stars.frustumCulled = false; this.scene.add(this.stars);
    // clouds
    const ctex = makeCloudTexture();
    this.clouds = [];
    const crng = mulberry32(77);
    const cloudCount = this.lowFx ? 14 : 26;
    for (let i = 0; i < cloudCount; i++) {
      const m = new THREE.SpriteMaterial({ map: ctex, transparent: true, opacity: 0.4, depthWrite: false, fog: false });
      const s = new THREE.Sprite(m);
      const sc = 80 + crng() * 95;
      s.scale.set(sc, sc * (0.36 + crng() * 0.14), 1);
      s.position.set((crng() - 0.5) * 700, 95 + crng() * 75, (crng() - 0.5) * 700);
      s.userData.speed = 0.5 + crng() * 0.8;
      this.clouds.push(s); this.scene.add(s);
    }
    this.glowTex = makeGlowTexture();
  }
  buildLights() {
    this.hemi = new THREE.HemisphereLight(0xbcd8e8, 0x4d4b40, 0.9); this.scene.add(this.hemi);
    const sun = new THREE.DirectionalLight(0xfff0d8, 2.4);
    sun.castShadow = true;
    const sm = this.lowFx ? 1024 : 2048;
    sun.shadow.mapSize.set(sm, sm);
    sun.shadow.camera.near = 1; sun.shadow.camera.far = 240; sun.shadow.camera.left = -52; sun.shadow.camera.right = 52; sun.shadow.camera.top = 52; sun.shadow.camera.bottom = -52;
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05;
    this.scene.add(sun); this.scene.add(sun.target);
    this.sun = sun;
  }

  /* --------------------------- VEGETATION ---------------------------- */
  isFreeForNature(x, z, tree = true) {
    if (Math.hypot(x, z) > 196) return false;
    for (const f of FLATS) if (Math.hypot(x - f.x, z - f.z) < f.r + (tree ? 3 : 1.5)) return false;
    if (Math.abs(x - riverX(z)) < (tree ? 17 : 12)) return false;
    if (this.nearPath(x, z, tree ? 4.2 : 3.4)) return false;
    if (Math.hypot(x - BRIDGE.x, z - BRIDGE.z) < 24) return false;
    for (const ev of [HAMLET_RAID, ...RESCUES, ...HUNGRY]) if (Math.hypot(x - ev.x, z - ev.z) < 6) return false;
    return true;
  }
  buildVegetation() {
    const rng = mulberry32(2024);
    // ---- pine / golden tree lists
    const pines = [], golden = [];
    let tries = 0;
    while (pines.length + golden.length < (this.lowFx ? 230 : 330) && tries++ < 6000) {
      const a = rng() * TAU, r = Math.sqrt(rng()) * 198;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (!this.isFreeForNature(x, z, true)) continue;
      if (this.clusterOk(x, z, 3.4)) {
        const isGolden = rng() < 0.2; const s = 0.85 + rng() * 0.75;
        (isGolden ? golden : pines).push({ x, z, s, yaw: rng() * TAU, rot: (rng() - 0.5) * 0.08 });
      }
    }
    // a few hand-placed framing trees near village (outside flat)
    for (const [x, z, s, g] of [[-66, 38, 1.35, 0], [16, 50, 1.2, 1], [-8, 52, 1.05, 0], [-58, 52, 1.3, 0], [-48, 58, 1.1, 1], [14, 8, 1.15, 0]]) {
      (g ? golden : pines).push({ x, z, s, yaw: rng() * TAU, rot: 0 });
    }
    const trunkGeo = new THREE.CylinderGeometry(0.24, 0.42, 3.6, 6); trunkGeo.translate(0, 1.8, 0);
    const pineGeo = mergeGeos([
      { geo: new THREE.ConeGeometry(2.25, 3.5, 7), matrix: new THREE.Matrix4().makeTranslation(0, 3.3, 0) },
      { geo: new THREE.ConeGeometry(1.8, 3.1, 7), matrix: new THREE.Matrix4().makeTranslation(0, 4.95, 0) },
      { geo: new THREE.ConeGeometry(1.28, 2.7, 7), matrix: new THREE.Matrix4().makeTranslation(0, 6.4, 0) },
    ]);
    const goldGeo = mergeGeos([
      { geo: new THREE.IcosahedronGeometry(1.85, 0), matrix: new THREE.Matrix4().makeTranslation(0, 3.55, 0) },
      { geo: new THREE.IcosahedronGeometry(1.4, 0), matrix: new THREE.Matrix4().makeTranslation(0.85, 4.5, 0.2) },
      { geo: new THREE.IcosahedronGeometry(1.3, 0), matrix: new THREE.Matrix4().makeTranslation(-0.7, 4.65, -0.3) },
      { geo: new THREE.IcosahedronGeometry(1.15, 0), matrix: new THREE.Matrix4().makeTranslation(0.1, 5.35, -0.1) },
    ]);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, flatShading: true });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.97, flatShading: true });
    const dummy = new THREE.Object3D(), col = new THREE.Color();
    const pineCols = ['#223d33', '#2a493b', '#1d3630', '#31503f', '#274438'];
    const goldCols = ['#b4883e', '#c69a48', '#a67633', '#d2a34f', '#bb8a3d'];
    const trunkCols = ['#4a3628', '#57402e', '#3e2d22'];
    const makeInst = (list, geo, material, colors, isTrunk) => {
      const im = new THREE.InstancedMesh(geo, material, list.length);
      list.forEach((t, i) => {
        const y = terrainHeight(t.x, t.z) - 0.12;
        dummy.position.set(t.x, y, t.z); dummy.rotation.set(t.rot, t.yaw, t.rot); dummy.scale.setScalar(t.s);
        dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
        im.setColorAt(i, col.set(colors[Math.floor(rng() * colors.length)]));
      });
      im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.castShadow = true; im.receiveShadow = false; this.group.add(im); return im;
    };
    makeInst(pines, trunkGeo, trunkMat, trunkCols, true); makeInst(pines, pineGeo, leafMat, pineCols, false);
    makeInst(golden, trunkGeo, trunkMat, trunkCols, true); makeInst(golden, goldGeo, leafMat, goldCols, false);
    for (const t of [...pines, ...golden]) this.addCollider(t.x, t.z, 0.48 * t.s, 5 * t.s, 'tree');
    this.treeCount = pines.length + golden.length;

    // ---- rocks
    const rocks = [];
    tries = 0;
    while (rocks.length < (this.lowFx ? 80 : 125) && tries++ < 3000) {
      const a = rng() * TAU, r = Math.sqrt(rng()) * 196, x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (!this.isFreeForNature(x, z, false)) continue;
      const s = 0.55 + rng() * rng() * 2.3;
      rocks.push({ x, z, s, rx: rng() * 0.5, ry: rng() * TAU, rz: rng() * 0.5, c: ['#5c6260', '#717774', '#4c5354', '#68625a'][Math.floor(rng() * 4)] });
    }
    for (const [x, z, s] of [[BRIDGE.x - 17, 31, 2.6], [BRIDGE.x + 17.5, 17, 2.3], [BRIDGE.x - 16, 10, 1.9], [2, 37, 1.7], [-46, 25, 1.9], [18, -6, 2.4], [-8, 68, 2.0]]) rocks.push({ x, z, s, rx: 0.2, ry: rng() * 6, rz: 0.1, c: '#666c6a' });
    const rockGeo = new THREE.DodecahedronGeometry(1, 0);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.94, flatShading: true });
    const rim = new THREE.InstancedMesh(rockGeo, rockMat, rocks.length);
    rocks.forEach((rk, i) => {
      dummy.position.set(rk.x, terrainHeight(rk.x, rk.z) + rk.s * 0.32, rk.z); dummy.rotation.set(rk.rx, rk.ry, rk.rz); dummy.scale.set(rk.s * 1.15, rk.s * 0.8, rk.s);
      dummy.updateMatrix(); rim.setMatrixAt(i, dummy.matrix); rim.setColorAt(i, col.set(rk.c));
      if (rk.s > 1.05) this.addCollider(rk.x, rk.z, rk.s * 0.72, rk.s * 1.3, 'rock');
    });
    rim.instanceMatrix.needsUpdate = true; if (rim.instanceColor) rim.instanceColor.needsUpdate = true; rim.castShadow = true; rim.receiveShadow = true; this.group.add(rim);
    this.rocks = rocks;

    // ---- grass tufts
    const tuft = mergeGeos([
      { geo: new THREE.ConeGeometry(0.15, 0.8, 3), matrix: new THREE.Matrix4().makeTranslation(0, 0.4, 0) },
      { geo: new THREE.ConeGeometry(0.12, 0.62, 3), matrix: new THREE.Matrix4().makeTranslation(0.14, 0.31, 0.05) },
      { geo: new THREE.ConeGeometry(0.12, 0.7, 3), matrix: new THREE.Matrix4().makeTranslation(-0.12, 0.35, -0.06) },
    ]);
    const gCount = this.lowFx ? 500 : 1150;
    const gim = new THREE.InstancedMesh(tuft, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true }), gCount);
    const gCols = ['#63764b', '#7a8252', '#4f6a48', '#8f8656', '#5a7347'];
    let placed = 0; tries = 0;
    while (placed < gCount && tries++ < 6000) {
      const a = rng() * TAU, r = Math.sqrt(rng()) * 150, x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (terrainHeight(x, z) < -0.75 || Math.abs(x - riverX(z)) < 8) continue;
      if (this.nearPath(x, z, 2.3)) continue;
      let blocked = false;
      for (const f of FLATS) if (Math.hypot(x - f.x, z - f.z) < f.r - 2 && false) blocked = true;
      dummy.position.set(x, terrainHeight(x, z), z); dummy.rotation.set(0, rng() * TAU, 0); dummy.scale.setScalar(0.7 + rng() * 0.9);
      dummy.updateMatrix(); gim.setMatrixAt(placed, dummy.matrix); gim.setColorAt(placed, col.set(gCols[Math.floor(rng() * gCols.length)])); placed++;
    }
    gim.count = placed; gim.instanceMatrix.needsUpdate = true; if (gim.instanceColor) gim.instanceColor.needsUpdate = true; gim.castShadow = false; this.group.add(gim);
  }
  clusterOk(x, z, minDist) {
    if (!this._treePts) this._treePts = [];
    for (const p of this._treePts) if (Math.hypot(p[0] - x, p[1] - z) < minDist) return false;
    this._treePts.push([x, z]); return true;
  }

  /* ------------------------------ VILLAGE ---------------------------- */
  buildVillage() {
    const g = new THREE.Group(); g.position.set(VILLAGE.x, VILLAGE.h, VILLAGE.z); this.group.add(g);
    const cx = VILLAGE.x, cz = VILLAGE.z;
    const houses = [
      { x: -37, z: 25, w: 7, d: 10, wh: 3.2, roofH: 2.6, roofMat: SM.roofBlue, banner: '#2f4c63' },
      { x: -20.5, z: 22.5, w: 5.2, d: 6.8, wh: 2.6, roofH: 2.0, roofMat: SM.roofRed },
      { x: -11.5, z: 40.5, w: 5, d: 6.5, wh: 2.5, roofH: 2.0, roofMat: SM.roofBlue },
      { x: -36, z: 43, w: 5.4, d: 7, wh: 2.7, roofH: 2.1, roofMat: SM.roof, banner: '#7a2e2a' },
      { x: -43.5, z: 34, w: 4.6, d: 6, wh: 2.4, roofH: 1.9, roofMat: SM.roofRed },
      { x: -26.5, z: 46.5, w: 5, d: 6.4, wh: 2.6, roofH: 2.0, roofMat: SM.roof },
    ];
    for (const hd of houses) {
      const h = createHouse(hd);
      h.group.position.set(hd.x - cx, 0, hd.z - cz);
      h.group.rotation.y = Math.atan2(cx - hd.x, cz - hd.z);
      g.add(h.group);
      this.addCollider(hd.x, hd.z, h.radius, h.h, 'house');
      // second collider behind house for elongated buildings
      const dx = Math.sin(h.group.rotation.y), dz = Math.cos(h.group.rotation.y);
      this.addCollider(hd.x - dx * 2.2, hd.z - dz * 2.2, h.radius * 0.72, h.h, 'house');
      this.addCollider(hd.x + dx * 2.2, hd.z + dz * 2.2, h.radius * 0.72, h.h, 'house');
    }
    // central fire
    const fire = createFire(1.35, C.fire, true);
    fire.group.position.set(FIRE.x - cx, 0.02, FIRE.z - cz); g.add(fire.group);
    fire.worldX = FIRE.x; fire.worldZ = FIRE.z; fire.worldY = VILLAGE.h; this.fires.push(fire); this.villageFire = fire;
    this.addCollider(FIRE.x, FIRE.z, 0.75, 0.7, 'fire');
    // well, stalls, banners, fences
    const well = createWell(); well.position.set(-23, 0, 39.8); g.add(well); this.addCollider(-23, 39.8, 1.45, 3, 'prop');
    const st1 = createStall('#7a3c33'); st1.position.set(-29.8, 0, 26.4); st1.rotation.y = 0.55; g.add(st1); this.addCollider(-29.8, 26.4, 1.5, 2.6, 'prop');
    const st2 = createStall('#3c5a66'); st2.position.set(-20.2, 0, 35.6); st2.rotation.y = -0.6; g.add(st2); this.addCollider(-20.2, 35.6, 1.5, 2.6, 'prop');
    const bn = createBanner('#2f4c63', 6.2, 1.7); bn.position.set(-19.6, 0, 30.6); g.add(bn); this.addCollider(-19.6, 30.6, 0.3, 3, 'prop');
    const bn2 = createBanner('#9b752f', 5.2, 1.4); bn2.position.set(-33.2, 0, 29.0); g.add(bn2);
    // food baskets
    for (const b of FOOD_BASKETS) {
      const bk = createBasket(); bk.position.set(b.x - cx, 0, b.z - cz); g.add(bk);
      this.addCollider(b.x, b.z, 0.5, 0.7, 'prop');
    }
    for (let i = 0; i < 4; i++) {
      const f = createFence(5.2); const a = 0.6 + i * 0.42; const rr = 21.5;
      f.position.set(Math.cos(a) * rr, 0, Math.sin(a) * rr); f.rotation.y = -a + Math.PI / 2; g.add(f);
    }
    const lp = createLogPile(); lp.position.set(-32.6, 0, 38.6); lp.rotation.y = 0.5; g.add(lp); this.addCollider(-32.6, 38.6, 1.2, 1.2, 'prop');
    // rune stones flanking path out of village
    for (const [x, z, ry] of [[-9.8, 33.2, 0.2], [-7.6, 27.4, -0.3]]) {
      const rs = createRuneStone(); rs.position.set(x - cx, 0, z - cz); rs.rotation.y = ry; g.add(rs); this.addCollider(x, z, 0.55, 2.6, 'ruin');
    }
    // village props (dynamic)
    this.addProp('barrel', -26.5, 27.0, { yaw: 0.4 }); this.addProp('barrel', -25.6, 27.3, { yaw: 1.2 });
    this.addProp('crate', -33.0, 27.6, { yaw: 0.3 }); this.addProp('crate', -19.0, 26.3, { yaw: 0.9 });
    this.addProp('barrel', -21.5, 37.6, { yaw: 0.2 }); this.addProp('crate', -36.6, 40.4, { yaw: -0.3 });
    this.villageGroup = g;
  }

  /* ------------------------------- CAMPS ----------------------------- */
  buildCamps() {
    CAMPS.forEach((def, idx) => {
      const g = new THREE.Group(); g.position.set(def.x, def.h, def.z); this.group.add(g);
      const nx = VILLAGE.x - def.x, nz = VILLAGE.z - def.z; const gap = Math.atan2(nz, nx);
      const pal = createPalisade(10.8, gap, 11 + idx * 7);
      g.add(pal.group);
      for (const c of pal.colliders) this.addCollider(def.x + c.x, def.z + c.z, c.r, c.h, c.type);
      // tents
      const tents = [[-5.2, 3.4, 0.7, SM.canvasRed], [4.8, 4.3, -0.5, SM.canvas], [5.4, -4.2, 2.5, SM.canvasRed]];
      for (const [tx, tz, ry, cm] of tents) {
        const t = createTent(cm, 0.92); t.position.set(tx, 0, tz); t.rotation.y = ry; g.add(t);
        this.addCollider(def.x + tx, def.z + tz, 1.85, 2.5, 'prop');
      }
      // campfire
      const fire = createFire(0.95, '#ff8c3a', true);
      fire.group.position.set(0.5, 0.02, 1.6); g.add(fire.group);
      fire.worldX = def.x + 0.5; fire.worldZ = def.z + 1.6; fire.worldY = def.h; fire.camp = idx; this.fires.push(fire);
      this.addCollider(def.x + 0.5, def.z + 1.6, 0.65, 0.6, 'fire');
      // banner
      const banner = createBanner('#7d2c29', 5.6, 1.6); banner.position.set(-7.6, 0, -2.2); banner.rotation.y = 0.6; g.add(banner);
      // watchtower
      const wt = createWatchtower(); wt.position.set(6.0, 0, -6.1); wt.rotation.y = 0.5 + idx; g.add(wt); this.addCollider(def.x + 6.0, def.z - 6.1, 1.7, 7, 'wood');
      // cage at back
      const cage = createCage(); const cxL = -3.4, czL = -6.1; cage.group.position.set(cxL, 0, czL); g.add(cage.group);
      this.addCollider(def.x + cxL, def.z + czL, 1.15, 2.7, 'wood');
      // table & clutter
      const table = createCampTable(); table.position.set(-2.4, 0, -2.8); table.rotation.y = 0.5; g.add(table); this.addCollider(def.x - 2.4, def.z - 2.8, 1.1, 1.1, 'prop');
      const chest = createCrate(0.85); chest.position.set(6.8, 0, 2.0); chest.rotation.y = 0.4; g.add(chest); this.addCollider(def.x + 6.8, def.z + 2.0, 0.55, 0.8, 'prop');
      // dynamic props
      this.addProp('barrel', def.x - 6.6, def.z + 4.8, { y: def.h, yaw: 0.2 }, true);
      this.addProp('barrel', def.x - 5.8, def.z + 5.4, { y: def.h, yaw: 0.9 }, true);
      this.addProp('crate', def.x + 6.6, def.z + 3.6, { y: def.h, yaw: 0.5 }, true);
      this.addProp('crate', def.x - 1.6, def.z - 4.9, { y: def.h, yaw: 0.1 }, true);
      const bd = { def, index: idx, group: g, fire, banner, cage, gap, cleared: false, prisonerWorld: { x: def.x + cxL, z: def.z + czL, y: def.h } };
      this.camps.push(bd);
    });
  }

  /* ------------------------------ CRYSTALS --------------------------- */
  buildCrystals() {
    for (const def of CRYSTALS) {
      const c = createCrystal(); c.group.position.set(def.x, def.h, def.z); c.group.rotation.y = hash2(def.x, def.z) * 6; this.group.add(c.group);
      this.addCollider(def.x, def.z, 1.6, 1.6, 'ruin');
      c.def = def; c.active = false; c.worldY = def.h;
      this.crystals.push(c);
    }
  }

  /* ------------------------------- RUINS ----------------------------- */
  buildRuins() {
    this.ruinData = [];
    RUINS.forEach((def, i) => {
      const built = i === 0 ? createStoneCircle(mulberry32(9)) : createTemple();
      built.group.position.set(def.x, def.h - 0.06, def.z); this.group.add(built.group);
      for (const c of built.colliders) this.addCollider(def.x + c.x, def.z + c.z, c.r, c.h, c.type);
      this.ruinData.push({ def, built });
    });
  }

  /* ------------------------------ ASGARD ----------------------------- */
  buildAsgard() {
    const built = createAsgard();
    // The golden plaza's inner floor sits at local y = 1.06; keep it flush with surfaceHeight(ASGARD).
    built.group.position.set(ASGARD.x, ASGARD.h - 1.06, ASGARD.z);
    this.group.add(built.group);
    for (const c of built.colliders) this.addCollider(ASGARD.x + c.x, ASGARD.z + c.z, c.r, c.h, c.type);
    this.asgard = { built, center: { x: ASGARD.x, z: ASGARD.z, y: ASGARD.h } };
  }

  /* ------------------------------- ARENA ----------------------------- */
  buildArena() {
    const built = createArena(); built.group.position.set(BOSS_ARENA.x, BOSS_ARENA.h - 0.05, BOSS_ARENA.z); this.group.add(built.group);
    for (const c of built.colliders) this.addCollider(BOSS_ARENA.x + c.x, BOSS_ARENA.z + c.z, c.r, c.h, c.type);
    this.arena = { built, center: { x: BOSS_ARENA.x, z: BOSS_ARENA.z, y: BOSS_ARENA.h }, braziers: built.braziers.map(b => ({ ...b, x: BOSS_ARENA.x + b.x, z: BOSS_ARENA.z + b.z })) };
    this.arenaLight = new THREE.PointLight('#5fd0ff', 35, 55, 1.7); this.arenaLight.position.set(BOSS_ARENA.x, BOSS_ARENA.h + 7, BOSS_ARENA.z + 4); this.group.add(this.arenaLight);
    // bones on the approach
    for (let i = 0; i < 6; i++) {
      const a = 0.7 + i * 0.28; const rr = 16 + (i % 2) * 2;
      add(this.group, new THREE.TorusGeometry(2.6, 0.24, 5, 10, Math.PI), mat('#c4bca8', 0.92), BOSS_ARENA.x + Math.cos(a) * rr, BOSS_ARENA.h + 1.2, BOSS_ARENA.z + Math.sin(a) * rr, 0.4, a, -0.8, 1, 1, 0.5).castShadow = true;
    }
  }

  buildDecor() {
    // rune stones along paths & near landmarks
    const spots = [[-52, 14, 0.5], [-74, -10, -0.4], [30, -28, 0.3], [44, -64, 0.8], [14, -120, -0.2], [-56, 50, 0.4], [-2, 56, -0.5], [64, 22, 0.6], [-88, -30, 0.2], [50, 92, -0.6]];
    for (const [x, z, ry] of spots) { if (this.colliders.some(c => Math.hypot(c.x - x, c.z - z) < 3)) continue; const s = createRuneStone(); s.position.set(x, terrainHeight(x, z), z); s.rotation.y = ry; this.group.add(s); this.addCollider(x, z, 0.55, 2.6, 'ruin'); }
    // boat by the river
    const bx = riverX(35) - 16, bz = 35; const boat = createBoat(); boat.position.set(bx, surfaceHeight(bx, bz) - 0.1, bz); boat.rotation.y = 1.1; boat.rotation.z = 0.12; this.group.add(boat);
    // shield racks / log piles near camps
    this.addProp('barrel', 62, 17, {}); this.addProp('crate', 64.2, 16.2, { yaw: 0.6 }); this.addProp('crate', 65, 17.1, { yaw: 0.2, scale: 0.8 });
    this.addProp('barrel', -95, -26, {}); this.addProp('crate', -93.5, -26.8, { yaw: 0.5 });
    // distant mountain silhouettes (extra peaks behind terrain rim)
    const peakMat = new THREE.MeshStandardMaterial({ color: '#69777e', roughness: 1, flatShading: true });
    const snowMat = new THREE.MeshStandardMaterial({ color: '#d7e0e4', roughness: 0.95, flatShading: true });
    const prng = mulberry32(404);
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU + prng() * 0.2, rr = 285 + prng() * 45, h = 120 + prng() * 80, r = 52 + prng() * 34;
      const x = Math.cos(a) * rr, z = Math.sin(a) * rr;
      const peak = add(this.group, new THREE.ConeGeometry(r, h, 6, 2), peakMat, x, h / 2 - 12, z, 0, prng() * 3, 0);
      add(this.group, new THREE.ConeGeometry(r * 0.42, h * 0.42, 6, 1), snowMat, x, h * 0.8 - 12, z, 0, peak.rotation.y, 0);
      peak.castShadow = false;
    }
  }

  /* --------------------------- DYNAMIC PROPS ------------------------- */
  addProp(kind, x, z, opts = {}, fixedY = false) {
    const mesh = kind === 'barrel' ? createBarrel() : createCrate(opts.scale || 1);
    const halfH = kind === 'barrel' ? 0.48 : 0.43 * (opts.scale || 1);
    const outer = new THREE.Group(); mesh.position.y = -halfH; mesh.rotation.y = opts.yaw || 0; outer.add(mesh);
    const ground = fixedY ? opts.y : surfaceHeight(x, z);
    outer.position.set(x, ground + halfH, z); this.group.add(outer);
    const p = { kind, outer, halfH, radius: kind === 'barrel' ? 0.5 : 0.55 * (opts.scale || 1), x, y: ground + halfH, z, vx: 0, vy: 0, vz: 0, ax: 0, az: 0, resting: true };
    this.props.push(p); return p;
  }
  pushProps(cx, cz, radius, force, up = 0.4, fromX = cx, fromZ = cz) {
    let hit = 0;
    for (const p of this.props) {
      const dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz);
      if (d < radius) {
        const fx = d > 0.05 ? dx / d : Math.cos(p.x), fz = d > 0.05 ? dz / d : Math.sin(p.z);
        const f = force * (1 - (d / radius) * 0.5);
        p.vx += fx * f; p.vz += fz * f; p.vy += up * force * (0.6 + Math.random() * 0.5);
        p.ax = (Math.random() - 0.5) * 12 * force * 0.2; p.az = (Math.random() - 0.5) * 12 * force * 0.2; p.resting = false; hit++;
      }
    }
    return hit;
  }
  updateProps(dt) {
    for (const p of this.props) {
      if (p.resting) continue;
      p.vy -= 24 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      const g = surfaceHeight(p.x, p.z) + p.halfH * 0.86;
      if (p.y < g) {
        p.y = g;
        if (p.vy < -2.4) { p.vy = -p.vy * 0.32; p.vx *= 0.72; p.vz *= 0.72; } else { p.vy = 0; p.vx *= Math.exp(-5 * dt); p.vz *= Math.exp(-5 * dt); }
      }
      p.outer.rotation.x += p.az * dt; p.outer.rotation.z += p.ax * dt;
      p.az *= Math.exp(-1.8 * dt); p.ax *= Math.exp(-1.8 * dt);
      if (p.y <= g + 0.02 && Math.abs(p.vy) < 0.05 && Math.hypot(p.vx, p.vz) < 0.12) { p.resting = true; p.vx = p.vy = p.vz = 0; p.ax = p.az = 0; }
      const rr = Math.hypot(p.x, p.z); if (rr > WORLD_RADIUS) { p.x *= WORLD_RADIUS / rr; p.z *= WORLD_RADIUS / rr; p.vx *= -0.4; p.vz *= -0.4; }
      p.outer.position.set(p.x, p.y, p.z);
    }
  }

  /* ----------------------------- ENVIRONMENT ------------------------- */
  updateSky(hour, weather, playerPos, cameraPos, renderer) {
    const a = (hour - 6) / 24 * TAU;
    const sunDir = this._sunDir.set(Math.cos(a) * 0.82, Math.sin(a), -0.38).normalize();
    const el = sunDir.y;
    const day = smoothstep(-0.12, 0.22, el);
    const dusk = Math.max(0, 1 - Math.abs(el) / 0.34) * smoothstep(-0.3, -0.05, el) * 0.9 + Math.max(0, 1 - Math.abs(el) / 0.22) * 0.35 * smoothstep(-0.1, 0.08, el);
    const storm = clamp((weather.storm || 0), 0, 1);
    const flash = weather.flash || 0;
    const { a: top, b: horizon, c: ground, d: sunCol } = this._c;
    top.set('#060b1b').lerp(_c1.set('#346691'), day).lerp(_c2.set('#3c4a7a'), Math.min(1, dusk) * 0.55).lerp(_c3.set('#121a23'), storm * 0.9);
    horizon.set('#15263b').lerp(_c1.set('#abc4c8'), day).lerp(_c2.set('#e9a36b'), Math.min(1, dusk) * 0.85).lerp(_c3.set('#3a464e'), storm * 0.86);
    ground.set('#0c121c').lerp(_c1.set('#67735e'), day).lerp(_c3.set('#293137'), storm * 0.75);
    const lum = horizon.r * 0.3 + horizon.g * 0.59 + horizon.b * 0.11;
    top.lerp(horizon, flash * 0.6); horizon.lerp(_c1.setRGB(0.75, 0.85, 0.95), flash * 0.55); ground.lerp(_c1.setRGB(0.45, 0.55, 0.65), flash * 0.4);
    const u = this.skyMat.uniforms;
    u.topColor.value.copy(top); u.horizonColor.value.copy(horizon); u.groundColor.value.copy(ground);
    u.sunDir.value.copy(sunDir); u.sunVis.value = day; u.moonDir.value.copy(sunDir).negate(); u.moonVis.value = (1 - day) * (1 - storm * 0.85);
    // fog
    this.scene.fog.color.copy(horizon);
    const targetDensity = lerp(0.0031, 0.0092, storm) + (1 - day) * 0.0011;
    this.scene.fog.density = damp(this.scene.fog.density, targetDensity, 2.5, 1 / 60);
    // sun / moon light
    const useSun = el > -0.04;
    if (useSun) {
      this._lightDir = this._lightDir || new THREE.Vector3();
      this._lightDir.copy(sunDir);
      sunCol.set('#fff1dc').lerp(_c1.set('#ffb16e'), Math.min(1, dusk) * 0.95);
      this.sun.color.copy(sunCol);
      this.sun.intensity = (day * 2.55 + 0.55) * (1 - storm * 0.74) + flash * 1.4;
    } else {
      this._lightDir = this._lightDir || new THREE.Vector3(); this._lightDir.copy(sunDir).negate();
      this.sun.color.set('#8fb4e6');
      this.sun.intensity = 0.62 * (1 - day) * (1 - storm * 0.55) + flash * 1.1;
    }
    if (playerPos) {
      this.sun.target.position.copy(playerPos);
      this.sun.position.copy(playerPos).addScaledVector(this._lightDir, 95);
      this.sun.target.updateMatrixWorld();
    }
    this.hemi.intensity = lerp(0.56, 1.24, day) * (1 - storm * 0.3) + flash * 1.1;
    this.hemi.color.set('#c4dcf0').lerp(_c1.set('#9db6c4'), storm);
    this.hemi.groundColor.set('#4f4d42').lerp(_c1.set('#232b2b'), storm);
    if (renderer) renderer.toneMappingExposure = lerp(0.98, 1.12, day) * (1 - storm * 0.08);
    // stars & sky follow camera
    if (cameraPos) { this.sky.position.copy(cameraPos); this.stars.position.copy(cameraPos); }
    this.starMat.opacity = (1 - day) * (1 - storm * 0.95) * (1 - flash * 0.7) * 0.95;
    // clouds
    const cloudOp = clamp(0.22 + (weather.cloud ?? 0.45) * 0.35 + storm * 0.5, 0, 0.96);
    _c1.set('#ffffff').lerp(_c2.set('#f4d9c0'), Math.min(1, dusk) * 0.6).lerp(_c3.set('#6a747c'), storm * 0.88).multiplyScalar(lerp(0.28, 1, day) + flash * 0.6);
    for (const c of this.clouds) { c.material.opacity = cloudOp * (0.55 + 0.45 * c.userData.speed); c.material.color.copy(_c1); }
    // water tint
    this.water.material.color.set('#c6dedc').lerp(_c1.set('#4c6686'), 1 - day).lerp(_c2.set('#8b9a9e'), storm * 0.7);
    this.envState = { day, storm, dusk, sunEl: el, flash };
  }

  /* ------------------------------- UPDATE ---------------------------- */
  update(dt, time, playerPos, weather) {
    this.time = time; this.wind = weather.wind || 0.4;
    const wind = this.wind;
    this.waterTex.offset.x += dt * (0.0035 + wind * 0.008);
    this.waterTex.offset.y += dt * 0.0018;
    // clouds drift & wrap around player
    if (playerPos) for (const c of this.clouds) {
      c.position.x += dt * (1.5 + wind * 6) * c.userData.speed;
      c.position.z += dt * (0.4 + wind * 1.2) * c.userData.speed;
      c.position.x = playerPos.x + ((((c.position.x - playerPos.x) + 350) % 700 + 700) % 700) - 350;
      c.position.z = playerPos.z + ((((c.position.z - playerPos.z) + 350) % 700 + 700) % 700) - 350;
    }
    // fires
    for (const f of this.fires) {
      if (!f.light || f.light.intensity <= 0.01) continue;
      const fx = f.worldX * 0.7 + time * 8.5;
      const fl = 0.82 + 0.18 * Math.sin(fx) + 0.08 * Math.sin(fx * 2.7 + 1.3);
      f.flame.scale.y = (f.scale || 1) * (0.9 + fl * 0.22);
      f.flame.scale.x = f.flame.scale.z = (f.scale || 1) * (0.92 + 0.1 * Math.sin(fx * 1.7));
      f.flame.rotation.y = time * 1.4 + f.worldX;
      f.light.intensity = f.intensity * fl;
    }
    // crystals
    for (const c of this.crystals) {
      c.main.rotation.y += dt * (c.active ? 1.2 : 0.5);
      c.main.position.y = 2.6 + Math.sin(time * 1.6 + c.def.x) * 0.16;
      for (let i = 1; i < c.shards.length; i++) {
        const s = c.shards[i]; s.userData.orbit += dt * (c.active ? 0.9 : 0.35) * (i % 2 ? 1 : -1);
        s.position.x = Math.cos(s.userData.orbit) * s.userData.r; s.position.z = Math.sin(s.userData.orbit) * s.userData.r;
        s.position.y = s.userData.baseY + Math.sin(time * 1.8 + i * 2) * 0.14;
        s.rotation.y += dt * 0.8;
      }
      c.mat.emissiveIntensity = (c.active ? 2.4 : 1.8) + Math.sin(time * 3 + c.def.z) * 0.35;
      if (c.ring) { c.ring.rotation.z = time * 0.4; c.halo.opacity = c.active ? 0.42 : 0.22; }
      if (c.beam.visible) c.beamMat.opacity = 0.2 + 0.06 * Math.sin(time * 3);
    }
    // arena braziers & monolith glow
    if (this.arena) {
      for (const b of this.arena.braziers) {
        b.flame.scale.y = 0.9 + 0.2 * Math.sin(time * 7 + b.x) + 0.08 * Math.sin(time * 13 + b.z);
        b.flame.rotation.y = time * 1.2 + b.x;
      }
      this.arenaLight.intensity = 30 + Math.sin(time * 2.2) * 8;
    }
    this.updateProps(dt);
  }

  /* ------------------------------ MINIMAP ---------------------------- */
  buildMap() {
    const N = 160, cv = document.createElement('canvas'); cv.width = cv.height = N; const x = cv.getContext('2d');
    const col = new THREE.Color();
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const wx = (i / (N - 1) - 0.5) * 440, wz = (j / (N - 1) - 0.5) * 440;
      const h = terrainHeight(wx, wz), n = fbm(wx * 0.04, wz * 0.04, 2);
      if (h < WATER_LEVEL + 0.15) col.set('#2f5f73').lerp(new THREE.Color('#3f7d8e'), clamp((h + 2.7) / 2, 0, 1) * 0.5);
      else if (h > 60) col.set('#d6dee2');
      else if (h > 26) col.set('#6c7372').lerp(new THREE.Color('#8b9292'), n);
      else col.set('#3d5747').lerp(new THREE.Color('#647352'), smoothstep(0.25, 0.72, n));
      if (h >= WATER_LEVEL + 0.15 && Math.abs(wx - riverX(wz)) < 16.5) col.lerp(new THREE.Color('#8a8166'), 0.55);
      const lum = 0.82 + (h - 2) * 0.006 + n * 0.16; col.multiplyScalar(clamp(lum, 0.6, 1.15));
      x.fillStyle = '#' + col.getHexString(); x.fillRect(i, j, 1, 1);
    }
    // paths
    x.strokeStyle = 'rgba(208,188,144,0.7)'; x.lineWidth = 1.4; x.lineCap = 'round';
    for (const p of this.paths) { x.beginPath(); p.forEach((pt, i) => { const u = (pt[0] / 440 + 0.5) * N, v = (pt[1] / 440 + 0.5) * N; i ? x.lineTo(u, v) : x.moveTo(u, v); }); x.stroke(); }
    this.mapCanvas = cv; this.mapSize = 440;
  }
  worldToMap(x, z, size) { return [(x / this.mapSize + 0.5) * size, (z / this.mapSize + 0.5) * size]; }
}
const _c1 = new THREE.Color(), _c2 = new THREE.Color(), _c3 = new THREE.Color();
