import * as THREE from 'three';
import { clamp, lerp, smoothstep, saturate, damp, TAU, runeTexture } from './utils.js';

const PI = Math.PI;
const _matCache = new Map();
export function std(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (_matCache.has(key)) return _matCache.get(key);
  const m = new THREE.MeshStandardMaterial({ color, roughness: opts.roughness ?? 0.75, metalness: opts.metalness ?? 0.05, emissive: opts.emissive ?? 0x000000, emissiveIntensity: opts.emissiveIntensity ?? 1, flatShading: opts.flat ?? false, side: opts.side ?? THREE.FrontSide, transparent: opts.transparent ?? false, opacity: opts.opacity ?? 1 });
  _matCache.set(key, m); return m;
}
function add(parent, geo, material, x = 0, y = 0, z = 0, opts = {}) {
  const m = new THREE.Mesh(geo, material); m.position.set(x, y, z);
  if (opts.rx) m.rotation.x = opts.rx; if (opts.ry) m.rotation.y = opts.ry; if (opts.rz) m.rotation.z = opts.rz;
  if (opts.sx || opts.sy || opts.sz) m.scale.set(opts.sx ?? 1, opts.sy ?? 1, opts.sz ?? 1);
  m.castShadow = opts.cast ?? true; m.receiveShadow = opts.recv ?? false;
  parent.add(m); return m;
}
function grp(parent, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }

/* ============================ THOR ============================ */
export class ThorRig {
  constructor() {
    this.root = new THREE.Group();
    this.model = grp(this.root);
    this.phase = 0; this.runBlend = 0; this.fly = 0; this.chan = 0; this.guard = 0;
    const steel = std(0x59636f, { metalness: 0.85, roughness: 0.34 });
    const darkSteel = std(0x343b46, { metalness: 0.75, roughness: 0.42 });
    const gold = std(0xd6a84a, { metalness: 0.85, roughness: 0.28 });
    const leather = std(0x4a2f20, { roughness: 0.85 });
    const leatherDark = std(0x2a1c16, { roughness: 0.9 });
    const skin = std(0xd6a07a, { roughness: 0.72 });
    const hair = std(0xa66b35, { roughness: 0.86 });
    const cloth = std(0x7d1d22, { roughness: 0.9 });
    const clothDark = std(0x2a2f3b, { roughness: 0.9 });
    this.mats = { steel, gold, skin };

    // legs
    this.legL = grp(this.model, -0.25, 1.12, 0);
    this.legR = grp(this.model, 0.25, 1.12, 0);
    for (const leg of [this.legL, this.legR]) {
      add(leg, new THREE.CylinderGeometry(0.21, 0.18, 0.56, 7), clothDark, 0, -0.27, 0);
      add(leg, new THREE.SphereGeometry(0.19, 7, 5), gold, 0, -0.56, 0.04, { sy: 0.8 });
      add(leg, new THREE.CylinderGeometry(0.19, 0.16, 0.46, 7), leather, 0, -0.8, 0);
      add(leg, new THREE.BoxGeometry(0.33, 0.28, 0.5), leatherDark, 0, -1.03, 0.08);
      add(leg, new THREE.BoxGeometry(0.35, 0.08, 0.54), steel, 0, -1.17, 0.08);
    }
    // torso
    this.torso = grp(this.model, 0, 1.12, 0);
    add(this.torso, new THREE.CylinderGeometry(0.3, 0.29, 0.2, 8), leatherDark, 0, 0.02, 0);
    add(this.torso, new THREE.CylinderGeometry(0.57, 0.39, 0.94, 8), steel, 0, 0.48, 0, { sz: 0.72 });
    // chest discs and harness
    const discGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.07, 8);
    for (const [x, y, r] of [[-0.22, 0.7, 0.15], [0.22, 0.7, 0.15], [0, 0.44, 0.17], [-0.18, 0.3, 0.1], [0.18, 0.3, 0.1]]) {
      add(this.torso, discGeo, y > 0.5 ? gold : darkSteel, x, y, 0.39 + (y < 0.5 ? 0.02 : 0), { rx: PI / 2, sx: r / 0.16, sy: 1, sz: r / 0.16 });
    }
    add(this.torso, new THREE.CylinderGeometry(0.42, 0.42, 0.15, 8), leather, 0, 0.02, 0, { sz: 0.78 });
    add(this.torso, new THREE.CylinderGeometry(0.12, 0.12, 0.1, 6), gold, 0, 0.02, 0.34, { rx: PI / 2 });
    // pauldrons
    for (const s of [-1, 1]) {
      add(this.torso, new THREE.SphereGeometry(0.36, 8, 6), steel, s * 0.62, 0.9, 0, { sy: 0.62, sz: 1.05 });
      add(this.torso, new THREE.TorusGeometry(0.27, 0.035, 5, 12), gold, s * 0.64, 0.85, 0, { rx: PI / 2, rz: 0.25 * s });
    }
    // head
    this.head = grp(this.torso, 0, 1.1, 0.02);
    add(this.head, new THREE.CylinderGeometry(0.15, 0.17, 0.2, 7), skin, 0, 0.0, 0);
    add(this.head, new THREE.SphereGeometry(0.29, 10, 8), skin, 0, 0.2, 0, { sy: 1.05 });
    // hair & beard
    add(this.head, new THREE.SphereGeometry(0.305, 8, 6, 0, TAU, 0, PI * 0.62), hair, 0, 0.21, -0.035, { rx: -0.2 });
    add(this.head, new THREE.BoxGeometry(0.5, 0.3, 0.22), hair, 0, 0.1, -0.2);
    add(this.head, new THREE.ConeGeometry(0.255, 0.5, 7), hair, 0, -0.04, 0.15, { rx: PI + 0.18 });
    add(this.head, new THREE.BoxGeometry(0.3, 0.07, 0.08), hair, 0, 0.08, 0.275);
    for (const s of [-1, 1]) add(this.head, new THREE.BoxGeometry(0.17, 0.06, 0.08), hair, s * 0.12, 0.105, 0.285, { rz: s * 0.28 });
    add(this.head, new THREE.BoxGeometry(0.08, 0.13, 0.12), skin, 0, 0.2, 0.29);
    for (const s of [-1, 1]) {
      this.eyeMat = std(0xc7efff, { emissive: 0x7cd7ff, emissiveIntensity: 0.9, roughness: 0.3 });
      add(this.head, new THREE.SphereGeometry(0.036, 6, 5), this.eyeMat, s * 0.11, 0.25, 0.265, { cast: false });
      add(this.head, new THREE.BoxGeometry(0.13, 0.035, 0.05), hair, s * 0.115, 0.315, 0.275, { rz: s * -0.16 });
    }
    // helmet
    add(this.head, new THREE.SphereGeometry(0.325, 10, 6, 0, TAU, 0, PI / 2), steel, 0, 0.29, 0);
    add(this.head, new THREE.TorusGeometry(0.315, 0.04, 6, 16), gold, 0, 0.29, 0, { rx: PI / 2 });
    add(this.head, new THREE.BoxGeometry(0.06, 0.11, 0.6), gold, 0, 0.62, -0.02);
    for (const s of [-1, 1]) {
      add(this.head, new THREE.ConeGeometry(0.13, 0.62, 4), gold, s * 0.4, 0.52, -0.08, { rz: s * -1.02, rx: -0.35, sz: 0.42 });
      add(this.head, new THREE.SphereGeometry(0.09, 6, 5), gold, s * 0.31, 0.35, 0.0);
    }
    // cape
    this.cape = new THREE.Group(); this.cape.position.set(0, 0.93, -0.3); this.torso.add(this.cape);
    this.capeCols = 7; this.capeRows = 11;
    const cg = new THREE.BufferGeometry();
    const cv = []; const cu = [];
    for (let j = 0; j < this.capeRows; j++) for (let i = 0; i < this.capeCols; i++) { cu.push(i / (this.capeCols - 1), j / (this.capeRows - 1)); cv.push(0, 0, 0); }
    cg.setAttribute('position', new THREE.Float32BufferAttribute(cv, 3));
    cg.setAttribute('uv', new THREE.Float32BufferAttribute(cu, 2));
    const ci = [];
    for (let j = 0; j < this.capeRows - 1; j++) for (let i = 0; i < this.capeCols - 1; i++) { const a = j * this.capeCols + i, b = a + 1, c = a + this.capeCols, d = c + 1; ci.push(a, c, b, b, c, d); }
    cg.setIndex(ci);
    this.capeGeo = cg;
    this.capeMat = new THREE.MeshStandardMaterial({ color: 0x9b1c22, roughness: 0.86, metalness: 0.02, side: THREE.DoubleSide, emissive: 0x230306, emissiveIntensity: 1 });
    this.capeMesh = new THREE.Mesh(cg, this.capeMat); this.capeMesh.castShadow = true; this.capeMesh.frustumCulled = false; this.cape.add(this.capeMesh);
    this.capeFlow = 0;

    // arms
    this.armL = grp(this.torso, -0.66, 0.92, 0);
    this.armR = grp(this.torso, 0.66, 0.92, 0);
    for (const [arm, s] of [[this.armL, -1], [this.armR, 1]]) {
      add(arm, new THREE.CylinderGeometry(0.2, 0.17, 0.54, 7), darkSteel, 0, -0.28, 0);
      add(arm, new THREE.SphereGeometry(0.18, 7, 5), steel, 0, -0.57, 0);
      add(arm, new THREE.CylinderGeometry(0.185, 0.155, 0.46, 7), steel, 0, -0.82, 0);
      add(arm, new THREE.TorusGeometry(0.17, 0.035, 5, 10), gold, 0, -0.64, 0, { rx: PI / 2 });
      add(arm, new THREE.TorusGeometry(0.16, 0.03, 5, 10), gold, 0, -0.99, 0, { rx: PI / 2 });
      add(arm, new THREE.SphereGeometry(0.18, 8, 6), skin, 0, -1.12, 0);
    }
    this.handR = grp(this.armR, 0, -1.12, 0.06);

    this._updateCape(0, 0, 0, 0);
    this.root.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
  }
  _updateCape(time, flow, lift, side) {
    const pos = this.capeGeo.attributes.position;
    const wind = this.wind ?? 0.2;
    for (let j = 0; j < this.capeRows; j++) for (let i = 0; i < this.capeCols; i++) {
      const idx = j * this.capeCols + i; const u = i / (this.capeCols - 1) * 2 - 1; const v = j / (this.capeRows - 1);
      const wTop = 0.55, wBot = 0.84; const x = u * lerp(wTop, wBot, v);
      const wave = Math.sin(time * 2.2 + v * 5.5 + u * 2.1) * (0.04 + 0.16 * v) * (0.35 + flow + wind * 0.5);
      const y = -v * 1.8 * (1 - 0.28 * flow) - lift * 0.35 * v;
      const z = -0.06 - v * (0.28 + lift * 0.55) - Math.abs(u) * 0.1 - wave * (0.25 + flow) - flow * 0.22 * Math.sin(v * 2.6);
      pos.setXYZ(idx, x + side * v * 0.15, y, z);
    }
    pos.needsUpdate = true; this.capeGeo.computeVertexNormals();
  }
  update(dt, st) {
    const t = st.time;
    this.wind = st.wind ?? 0.2;
    const speed = st.speed || 0;
    const runT = st.grounded ? clamp(speed / 5.5, 0, 1.4) : 0;
    this.runBlend = damp(this.runBlend, runT, 10, dt);
    this.fly = damp(this.fly, st.flying ? 1 : 0, 5.5, dt);
    this.chan = damp(this.chan, st.channeling ? 1 : 0, 8, dt);
    this.guard = damp(this.guard, st.guarding ? 1 : 0, 14, dt);
    const run = this.runBlend, fb = this.fly, cb = this.chan, gb = this.guard;
    if (run > 0.03) this.phase += dt * (6.5 + speed * 1.15);
    const ph = this.phase;
    let legLx = Math.sin(ph) * 0.9 * run, legRx = -Math.sin(ph) * 0.9 * run;
    let armLx = -0.1 - Math.sin(ph) * 0.65 * run, armRx = -0.06 + Math.sin(ph) * 0.5 * run;
    let armLz = -0.16, armRz = 0.17, torsoX = 0.03 + 0.14 * run + Math.sin(t * 1.6) * 0.012, torsoY = Math.sin(ph) * 0.1 * run, torsoZ = 0;
    let modelY = Math.abs(Math.sin(ph)) * 0.075 * run, modelZ = 0, modelRX = 0, modelRY = 0, headX = 0, headY = -torsoY * 0.5;
    if (!st.grounded && !fb) { legLx = 0.5; legRx = -0.3; armLx = -0.45; armLz = -0.55; armRz = 0.5; armRx = -0.25; torsoX = 0.08; }
    // flight pose
    if (fb > 0.001) {
      legLx = lerp(legLx, -0.08, fb); legRx = lerp(legRx, -0.22, fb);
      armRx = lerp(armRx, -3.02, fb); armRz = lerp(armRz, 0.06, fb); armLx = lerp(armLx, 0.62, fb); armLz = lerp(armLz, -0.3, fb);
      torsoX = lerp(torsoX, -0.05, fb); torsoY = lerp(torsoY, 0, fb);
      modelRX = 1.16 * fb; modelY += 1.02 * fb + Math.sin(t * 2.2) * 0.08 * fb; modelZ = -1.12 * fb;
      headX = -0.72 * fb; torsoZ = Math.sin(t * 2.2) * 0.02 * fb;
    }
    // channel pose
    if (cb > 0.001) {
      armRx = lerp(armRx, -3.06, cb); armRz = lerp(armRz, 0.08, cb); armLx = lerp(armLx, 0.25, cb); armLz = lerp(armLz, -0.6, cb);
      torsoX = lerp(torsoX, -0.16, cb); torsoY = lerp(torsoY, 0, cb); headX = lerp(headX, -0.36, cb);
      legLx = lerp(legLx, 0.16, cb); legRx = lerp(legRx, -0.16, cb); modelY += Math.sin(t * 9) * 0.012 * cb;
      torsoZ = Math.sin(t * 7) * 0.012 * cb;
    }
    // guard pose
    if (gb > 0.001) {
      armRx = lerp(armRx, -1.35, gb); armRz = lerp(armRz, -0.62, gb); armLx = lerp(armLx, -1.25, gb); armLz = lerp(armLz, 0.62, gb);
      torsoX = lerp(torsoX, 0.1, gb); legLx = lerp(legLx, 0.2, gb); legRx = lerp(legRx, -0.24, gb); modelY -= 0.04 * gb;
    }
    // attack override
    if (st.attack) {
      const a = st.attack; const p = saturate(a.t / a.dur); const k = a.kind;
      const aw = saturate(p / 0.14) * (1 - smoothstep(0.86, 1, p));
      let aRx = armRx, aRz = armRz, aLx = armLx, aLz = armLz, tY = torsoY, tX = torsoX, mY = 0;
      const wind = smoothstep(0, 0.4, p), hit = smoothstep(0.42, 0.68, p), rec = smoothstep(0.76, 0.98, p);
      if (k === 'light1') {
        aRx = lerp(lerp(-2.35, -0.35, hit), -0.1, rec); aRz = lerp(lerp(0.25, -0.45, wind), 0.7, hit); tY = lerp(lerp(0, -0.5, wind), 0.55, hit) * (1 - rec); tX = 0.08 + 0.14 * hit * (1 - rec);
      } else if (k === 'light2') {
        aRx = lerp(lerp(-1.9, -0.5, hit), -0.1, rec); aRz = lerp(lerp(0.65, 0.6, wind), -0.65, hit); tY = lerp(lerp(0, 0.55, wind), -0.6, hit) * (1 - rec); tX = 0.1 + 0.12 * hit * (1 - rec);
      } else if (k === 'light3') {
        aRx = lerp(lerp(-2.8, -0.25, hit), -0.1, rec); aRz = lerp(0.2, 0.05, hit); aLx = lerp(lerp(-2.3, -0.4, hit), -0.1, rec); aLz = 0.25; tX = 0.08 + 0.28 * hit * (1 - rec); tY = 0.12 * hit * (1 - rec); mY = Math.sin(p * PI) * 0.22;
      } else if (k === 'heavy') {
        aRx = lerp(lerp(-2.9, -0.22, hit), -0.1, rec); aLx = lerp(lerp(-2.8, -0.3, hit), -0.1, rec); aRz = 0.28; aLz = -0.28; tX = 0.05 + 0.38 * hit * (1 - rec); mY = Math.sin(p * PI) * 0.18;
      } else if (k === 'slam') {
        aRx = lerp(lerp(-3.05, -0.15, hit), -0.1, rec); aLx = lerp(lerp(-3.0, -0.22, hit), -0.1, rec); aRz = 0.2; aLz = -0.2; tX = 0.06 + 0.42 * hit * (1 - rec); mY = Math.sin(Math.min(1, p / 0.55) * PI) * 0.55;
      } else if (k === 'throw') {
        aRx = lerp(lerp(-2.6, -1.0, hit), -0.1, rec); aRz = lerp(0.4, 0.05, hit); tY = lerp(lerp(0, -0.55, wind), 0.55, hit) * (1 - rec); tX = 0.06 + 0.12 * hit * (1 - rec); aLx = lerp(-0.2, 0.3, hit) * (1 - rec);
      } else if (k === 'cast') {
        aRx = lerp(armRx, -2.3, aw); aRz = lerp(armRz, -0.15, aw); aLx = lerp(armLx, -0.6, aw); tX = lerp(torsoX, -0.06, aw);
      } else if (k === 'ult') {
        aRx = lerp(armRx, -3.08, aw); aRz = 0.06; aLx = lerp(armLx, -0.35, aw); aLz = -0.85; tX = -0.14; mY = Math.sin(p * PI) * 0.45;
      }
      armRx = lerp(armRx, aRx, aw); armRz = lerp(armRz, aRz, aw); armLx = lerp(armLx, aLx, aw); armLz = lerp(armLz, aLz, aw);
      torsoY = lerp(torsoY, tY, aw); torsoX = lerp(torsoX, tX, aw); modelY += mY * aw;
    }
    // apply
    this.legL.rotation.x = legLx; this.legR.rotation.x = legRx;
    this.armL.rotation.x = armLx; this.armR.rotation.x = armRx; this.armL.rotation.z = armLz; this.armR.rotation.z = armRz;
    this.torso.rotation.x = torsoX; this.torso.rotation.y = torsoY; this.torso.rotation.z = torsoZ;
    this.head.rotation.x = headX; this.head.rotation.y = headY;
    this.model.position.set(0, modelY, modelZ); this.model.rotation.set(modelRX, modelRY, 0);
    // hand grip counter-rotation so Mjölnir swings with the arm yet points skyward overhead
    this.handR.rotation.x = -armRx * 0.86 + 0.82;
    this.handR.rotation.z = -armRz * 0.55;
    // cape flow
    const targetFlow = clamp(this.fly + this.runBlend * 0.75 + (st.sprinting ? 0.25 : 0), 0, 1.2);
    this.capeFlow = damp(this.capeFlow, targetFlow, 5, dt);
    this._updateCape(t, this.capeFlow, this.fly + 0.4 * this.runBlend, torsoY);
    // lightning-eyes brightness
    this.eyeMat.emissiveIntensity = (st.glowing ? 2.2 : 0.75) + Math.sin(t * 5) * 0.15;
    this.capeMat.emissiveIntensity = st.transformed ? 1.7 : 1;
    this.capeMat.color.setHex(st.transformed ? 0xc22028 : 0x9b1c22);
  }
}

/* ============================ MJOLNIR ============================ */
export function createMjolnir() {
  const g = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: 0x9aa5b1, metalness: 0.95, roughness: 0.22, emissive: 0x0a1a22, emissiveIntensity: 0.4 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x3b424e, metalness: 0.85, roughness: 0.4 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xd9ad55, metalness: 0.9, roughness: 0.25 });
  const grip = new THREE.MeshStandardMaterial({ color: 0x5b3823, roughness: 0.92 });
  // handle, origin at grip
  add(g, new THREE.CylinderGeometry(0.055, 0.07, 1.02, 10), grip, 0, -0.1, 0);
  for (let i = 0; i < 5; i++) add(g, new THREE.TorusGeometry(0.066, 0.018, 5, 10), gold, 0, -0.44 + i * 0.1, 0, { rx: PI / 2 });
  add(g, new THREE.TorusGeometry(0.1, 0.035, 6, 12), gold, 0, -0.66, 0);
  add(g, new THREE.SphereGeometry(0.085, 8, 6), dark, 0, -0.62, 0);
  add(g, new THREE.CylinderGeometry(0.11, 0.085, 0.8, 8), dark, 0, 0.08, 0);
  add(g, new THREE.TorusGeometry(0.125, 0.045, 6, 12), gold, 0, 0.38, 0, { rx: PI / 2 });
  // head: central block plus beveled end caps
  const head = grp(g, 0, 0.58, 0);
  add(head, new THREE.BoxGeometry(0.76, 0.46, 0.5), steel, 0, 0, 0);
  add(head, new THREE.BoxGeometry(0.86, 0.36, 0.42), steel, 0, 0, 0);
  add(head, new THREE.BoxGeometry(0.9, 0.14, 0.46), gold, 0, 0.21, 0);
  add(head, new THREE.BoxGeometry(0.9, 0.14, 0.46), gold, 0, -0.21, 0);
  for (const s of [-1, 1]) {
    add(head, new THREE.BoxGeometry(0.12, 0.52, 0.55), dark, s * 0.48, 0, 0);
    add(head, new THREE.BoxGeometry(0.14, 0.3, 0.36), steel, s * 0.5, 0, 0);
    add(head, new THREE.BoxGeometry(0.08, 0.12, 0.22), gold, s * 0.16, 0.0, 0.3);
    add(head, new THREE.BoxGeometry(0.08, 0.12, 0.22), gold, s * 0.16, 0.0, -0.3);
  }
  // rune engravings (glow planes)
  const rt = runeTexture();
  const runeMat = new THREE.MeshBasicMaterial({ map: rt, transparent: true, opacity: 0.55, color: 0x7fdcff, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const runeGeo = new THREE.PlaneGeometry(0.66, 0.33);
  for (const s of [1, -1]) {
    const rm = new THREE.Mesh(runeGeo, runeMat); rm.position.set(0, 0.0, s * 0.315); rm.rotation.y = s < 0 ? PI : 0; head.add(rm);
  }
  const topRune = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.36), runeMat);
  topRune.rotation.x = -PI / 2; topRune.position.set(0, 0.29, 0); head.add(topRune);
  // glow sprite
  const glowTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(170,235,255,.7)'); gr.addColorStop(0.65, 'rgba(80,180,255,.18)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 128, 128); const tx = new THREE.CanvasTexture(c); return tx;
  })();
  const glowMat = new THREE.SpriteMaterial({ map: glowTex, color: 0x67d8ff, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
  const glow = new THREE.Sprite(glowMat); glow.scale.setScalar(2.1); glow.position.set(0, 0.58, 0); g.add(glow);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
  // power visual state: 0 unworthy .. 1 normal .. 2 overcharged/transformed, 3 ready-to-reclaim
  g.userData.setPower = (level, palette = 'blue') => {
    const c = palette === 'gold' ? new THREE.Color(0xffc768) : palette === 'white' ? new THREE.Color(0xd9f7ff) : new THREE.Color(0x7fdcff);
    runeMat.color.copy(c); glowMat.color.copy(c);
    const norm = clamp(level / 2, 0, 1.5);
    runeMat.opacity = 0.12 + 0.88 * Math.min(1, norm);
    glowMat.opacity = 0.08 + 0.62 * Math.min(1, norm);
    glow.scale.setScalar(1.4 + 1.4 * Math.min(1.2, norm));
    steel.emissive.copy(c).multiplyScalar(0.14 * Math.min(1.5, norm));
    gold.emissive.copy(c).multiplyScalar(0.05 * Math.min(1.5, norm));
  };
  g.userData.setPower(1);
  return g;
}

/* ============================ VILLAGERS / NPC ============================ */
export function createVillager(opts = {}) {
  const { tunic = 0x7b4e36, cloak = 0x40556b, hair = 0x8a5a34, apron = 0xb9a37c, female = false, hat = 'hood', old = false } = opts;
  const root = new THREE.Group(); const body = grp(root);
  const skin = std(0xd2a07d, { roughness: 0.8 });
  const tMat = std(tunic), cMat = std(cloak), hMat = std(hair), aMat = std(apron), boot = std(0x33251b);
  // legs / skirt
  if (female) {
    add(body, new THREE.CylinderGeometry(0.3, 0.56, 1.28, 8), tMat, 0, 0.65, 0);
    add(body, new THREE.CylinderGeometry(0.29, 0.34, 0.5, 8), aMat, 0, 0.82, 0, { sz: 0.35 });
  } else {
    for (const s of [-1, 1]) { add(body, new THREE.CylinderGeometry(0.16, 0.14, 0.58, 6), std(0x4b4037), s * 0.17, 0.34, 0); add(body, new THREE.BoxGeometry(0.24, 0.18, 0.36), boot, s * 0.17, 0.09, 0.06); }
    add(body, new THREE.CylinderGeometry(0.34, 0.44, 0.92, 7), tMat, 0, 0.98, 0);
    add(body, new THREE.CylinderGeometry(0.3, 0.32, 0.6, 7), aMat, 0, 0.98, 0.03, { sz: 0.7 });
  }
  add(body, new THREE.CylinderGeometry(0.33, 0.31, 0.16, 7), std(0x3c2b21), 0, 1.36, 0, { sx: 1.02 });
  // shoulders / cloak
  add(body, new THREE.SphereGeometry(0.38, 7, 5), cMat, 0, 1.44, 0, { sy: 0.55, sz: 0.8 });
  add(body, new THREE.BoxGeometry(0.72, 1.02, 0.12), cMat, 0, 1.02, -0.28, { rx: 0.18 });
  // head
  const head = grp(body, 0, 1.72, 0.01);
  add(head, new THREE.SphereGeometry(0.23, 8, 6), skin, 0, 0, 0, { sy: 1.05 });
  add(head, new THREE.SphereGeometry(0.24, 8, 5, 0, TAU, 0, PI * 0.6), hMat, 0, 0.03, -0.02);
  add(head, new THREE.BoxGeometry(0.07, 0.1, 0.08), skin, 0, -0.02, 0.22);
  if (old) add(head, new THREE.ConeGeometry(0.16, 0.34, 6), std(0xc9c0b2), 0, -0.22, 0.12, { rx: PI });
  if (hat === 'hood') add(head, new THREE.ConeGeometry(0.33, 0.42, 7), cMat, 0, 0.2, -0.08, { rx: -0.2 });
  else if (hat === 'straw') { add(head, new THREE.CylinderGeometry(0.42, 0.46, 0.05, 10), std(0xbf9a58), 0, 0.16, 0); add(head, new THREE.CylinderGeometry(0.22, 0.28, 0.22, 8), std(0xbf9a58), 0, 0.28, 0); }
  else if (hat === 'helmet') { add(head, new THREE.SphereGeometry(0.26, 8, 5, 0, TAU, 0, PI / 2), std(0x6e7680, { metalness: 0.7, roughness: 0.4 }), 0, 0.06, 0); }
  const armL = grp(body, -0.4, 1.42, 0), armR = grp(body, 0.4, 1.42, 0);
  for (const arm of [armL, armR]) { add(arm, new THREE.CylinderGeometry(0.115, 0.095, 0.66, 6), tMat, 0, -0.3, 0); add(arm, new THREE.SphereGeometry(0.1, 6, 5), skin, 0, -0.66, 0); }
  armL.rotation.z = -0.12; armR.rotation.z = 0.12;
  // optional props
  const prop = grp(armR, 0, -0.66, 0.05);
  if (opts.staff) add(armR, new THREE.CylinderGeometry(0.035, 0.045, 1.8, 5), std(0x5c4029), 0, -1.15, 0.18, { rx: 0.06 });
  if (opts.pitchfork) { add(prop, new THREE.CylinderGeometry(0.035, 0.04, 1.9, 5), std(0x6a4a2e), 0, -0.45, 0.12, { rx: 0.25 }); }
  if (opts.basket) add(armL, new THREE.CylinderGeometry(0.24, 0.18, 0.3, 8), std(0x9c7a43), 0, -0.74, 0.18);
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
  const rig = {
    root, body, head, armL, armR, phase: Math.random() * TAU, cower: 0, dead: 0,
    update(dt, st) {
      const t = st.time, moving = st.moving;
      if (moving) this.phase += dt * 6.5;
      this.cower = damp(this.cower, st.cower ? 1 : 0, 7, dt);
      this.dead = damp(this.dead, st.dead ? 1 : 0, 4, dt);
      const cw = this.cower, c = Math.cos(this.phase);
      body.position.y = moving ? Math.abs(Math.sin(this.phase)) * 0.06 : Math.sin(t * 1.5 + this.phase) * 0.018;
      body.rotation.x = cw * 0.55 + this.dead * 1.2;
      body.position.z = cw * -0.2 + this.dead * 0.5;
      armL.rotation.x = moving ? c * 0.55 : -0.05 + cw * -1.4 - this.dead * 0.8;
      armR.rotation.x = moving ? -c * 0.55 : 0.05 - cw * 1.7 - this.dead * 0.5;
      armL.rotation.z = -0.12 - cw * 0.25; armR.rotation.z = 0.12 + cw * 0.25;
      head.rotation.x = cw * 0.5 + Math.sin(t * 0.8 + this.phase) * 0.05;
      head.rotation.y = st.look || Math.sin(t * 0.5 + this.phase) * 0.25;
      root.visible = this.dead < 0.98;
    }
  };
  return rig;
}

/* ============================ ENEMIES ============================ */
export function createEnemyModel(type) {
  if (type === 'wolf') return createWolfModel(1.0, 0x2a2e38, 0xff5a2a);
  const root = new THREE.Group(); const model = grp(root);
  const isArcher = type === 'archer'; const isBrute = type === 'brute';
  const sc = isBrute ? 1.32 : isArcher ? 0.97 : 1.03;
  model.scale.setScalar(sc);
  const mk = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: o.roughness ?? 0.72, metalness: o.metalness ?? 0.25, emissive: 0x000000, flatShading: o.flat ?? false });
  const mats = { armor: mk(isBrute ? 0x4c4852 : 0x2e3440, { metalness: 0.65, roughness: 0.48 }), leather: mk(0x3a2b24), cloth: mk(isArcher ? 0x30443a : isBrute ? 0x5a1717 : 0x6e1e22, { roughness: 0.92 }), bone: mk(0xcfc3a8, { roughness: 0.65 }), skin: mk(isArcher ? 0x8f806f : 0x7a8a7a, { roughness: 0.85 }), glow: mk(0xff8a2a, { roughness: 0.3 }), dark: mk(0x171a21, { metalness: 0.5, roughness: 0.55 }) };
  mats.glow.emissive.setHex(isArcher ? 0xff9a30 : 0xff6a22); mats.glow.emissiveIntensity = 2.3;
  const list = Object.values(mats);
  // legs
  const legL = grp(model, -0.2, 0.95, 0), legR = grp(model, 0.2, 0.95, 0);
  for (const leg of [legL, legR]) {
    add(leg, new THREE.CylinderGeometry(0.17, 0.14, 0.56, 6), mats.dark, 0, -0.28, 0);
    add(leg, new THREE.CylinderGeometry(0.16, 0.14, 0.38, 6), mats.armor, 0, -0.74, 0.02);
    add(leg, new THREE.BoxGeometry(0.26, 0.18, 0.42), mats.leather, 0, -1.0, 0.08);
  }
  const torso = grp(model, 0, 0.95, 0);
  add(torso, new THREE.CylinderGeometry(0.48, 0.34, 0.9, 7), isArcher ? mats.cloth : mats.armor, 0, 0.48, 0, { sz: 0.72 });
  add(torso, new THREE.CylinderGeometry(0.36, 0.37, 0.16, 7), mats.leather, 0, 0.02, 0, { sz: 0.78 });
  // ragged skirt strips
  for (let i = 0; i < 4; i++) add(torso, new THREE.BoxGeometry(0.18, 0.45, 0.04), mats.cloth, -0.27 + i * 0.18, -0.18, 0.25 - Math.abs(i - 1.5) * 0.06, { rz: (Math.random() - 0.5) * 0.25 });
  add(torso, new THREE.BoxGeometry(0.56, 1.0, 0.08), mats.cloth, 0, 0.2, -0.34, { rx: 0.16 });
  // fur / bone collar
  add(torso, new THREE.TorusGeometry(0.36, 0.09, 5, 10), mats.bone, 0, 0.9, 0, { rx: PI / 2, sy: 0.8 });
  for (const s of [-1, 1]) add(torso, new THREE.SphereGeometry(0.27, 6, 5), mats.armor, s * 0.54, 0.86, 0, { sy: 0.65, sz: 1.05 });
  // head
  const head = grp(torso, 0, 1.16, 0.02);
  add(head, new THREE.SphereGeometry(0.25, 8, 6), mats.skin, 0, 0.05, 0, { sy: 1.05 });
  add(head, new THREE.SphereGeometry(0.275, 8, 5, 0, TAU, 0, PI * 0.58), isArcher ? mats.cloth : mats.armor, 0, 0.09, -0.01);
  add(head, new THREE.ConeGeometry(0.28, 0.28, 5), isArcher ? mats.cloth : mats.dark, 0, 0.35, -0.06);
  if (!isArcher) for (const s of [-1, 1]) add(head, new THREE.ConeGeometry(0.085, 0.55, 5), mats.bone, s * 0.3, 0.3, 0, { rz: s * -0.85 });
  add(head, new THREE.BoxGeometry(0.18, 0.06, 0.07), mats.dark, 0, -0.1, 0.22);
  for (const s of [-1, 1]) add(head, new THREE.SphereGeometry(0.045, 6, 5), mats.glow, s * 0.1, 0.07, 0.225, { cast: false });
  // arms
  const armL = grp(torso, -0.56, 0.84, 0), armR = grp(torso, 0.56, 0.84, 0);
  for (const arm of [armL, armR]) {
    add(arm, new THREE.CylinderGeometry(0.17, 0.14, 0.52, 6), mats.cloth, 0, -0.26, 0);
    add(arm, new THREE.CylinderGeometry(0.155, 0.13, 0.44, 6), mats.armor, 0, -0.72, 0);
    add(arm, new THREE.SphereGeometry(0.14, 6, 5), mats.skin, 0, -1.0, 0);
  }
  armL.rotation.z = -0.14; armR.rotation.z = 0.14;
  let weaponAnchor = null;
  if (isArcher) {
    // gnarled staff and glowing orb
    add(armL, new THREE.CylinderGeometry(0.035, 0.05, 1.95, 5), mats.leather, 0, -0.7, 0.16, { rx: 0.12 });
    add(armL, new THREE.SphereGeometry(0.13, 8, 6), mats.glow, 0, 0.28, 0.27, { cast: false });
  } else {
    weaponAnchor = grp(armR, 0, -1.0, 0.06);
    if (isBrute) {
      add(weaponAnchor, new THREE.CylinderGeometry(0.06, 0.07, 1.4, 6), mats.leather, 0, 0.35, 0);
      add(weaponAnchor, new THREE.BoxGeometry(0.52, 0.5, 0.46), mats.dark, 0, 1.08, 0);
      for (const s of [-1, 1]) add(weaponAnchor, new THREE.ConeGeometry(0.1, 0.3, 5), mats.bone, s * 0.32, 1.12, 0, { rz: s * -PI / 2 });
    } else {
      add(weaponAnchor, new THREE.CylinderGeometry(0.045, 0.05, 0.36, 5), mats.leather, 0, 0.0, 0);
      add(weaponAnchor, new THREE.BoxGeometry(0.32, 0.07, 0.09), mats.dark, 0, 0.21, 0);
      add(weaponAnchor, new THREE.BoxGeometry(0.12, 1.05, 0.045), mats.armor, 0, 0.76, 0);
      add(weaponAnchor, new THREE.ConeGeometry(0.085, 0.25, 4), mats.armor, 0, 1.4, 0, { sz: 0.5 });
    }
  }
  // brute shield on left arm
  if (isBrute) {
    add(armL, new THREE.CylinderGeometry(0.62, 0.62, 0.12, 12), mats.leather, 0, -0.78, 0.25, { rx: PI / 2 });
    add(armL, new THREE.CylinderGeometry(0.65, 0.65, 0.07, 12), mats.armor, 0, -0.78, 0.29, { rx: PI / 2 });
    add(armL, new THREE.SphereGeometry(0.18, 8, 6), mats.bone, 0, -0.78, 0.4, { sz: 0.5 });
  }
  // 3D health bar
  const bar = grp(root, 0, 2.55 * sc + 0.28, 0);
  const bgMat = new THREE.MeshBasicMaterial({ color: 0x120c0c, transparent: true, opacity: 0.72, depthTest: false, fog: false });
  const fgMat = new THREE.MeshBasicMaterial({ color: 0xff5b36, depthTest: false, fog: false });
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 0.14), bgMat); bg.renderOrder = 30; bar.add(bg);
  const fg = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.075), fgMat); fg.position.z = 0.002; fg.renderOrder = 31; bar.add(fg);
  bar.visible = false;
  root.traverse(o => { if (o.isMesh && o !== bg && o !== fg) { o.castShadow = true; o.frustumCulled = false; } });
  const phase = Math.random() * TAU;
  const rig = {
    root, model, torso, head, armL, armR, legL, legR, weaponAnchor, mats, list, bar, barFg: fg, barW: 1.25,
    height: 2.55 * sc, type,
    update(dt, st) {
      const t = st.time; const moving = st.moving; const atk = st.attackState; const ap = clamp(st.attackT, 0, 1);
      if (moving) this.phase = (this.phase || 0) + dt * (st.runSpeed || 6.5); const c = Math.sin(this.phase || 0);
      let armRx = 0.12 + (moving ? c * 0.45 : Math.sin(t * 1.7 + phase) * 0.05);
      let armLx = 0.1 - (moving ? c * 0.4 : Math.sin(t * 1.5 + phase) * 0.04);
      let torsoX = 0.06 + Math.sin(t * 1.5 + phase) * 0.02, armRz = 0.14, armLz = -0.14, modelY = moving ? Math.abs(c) * 0.055 : Math.sin(t * 1.4 + phase) * 0.015;
      let headX = 0;
      if (atk === 'windup') {
        const w = smoothstep(0, 0.55, ap);
        if (isArcher) { armLx = lerp(armLx, -2.5, w); armRx = lerp(armRx, -1.2, w); torsoX = lerp(torsoX, -0.1, w); }
        else { armRx = lerp(armRx, isBrute ? -2.9 : -2.65, w); armRz = lerp(armRz, 0.25, w); torsoX = lerp(torsoX, -0.14, w); torsoY = lerp(0, 0.32, w); armLx = lerp(armLx, -1.1, w); }
      } else if (atk === 'strike') {
        const s = smoothstep(0, 0.36, ap);
        if (isArcher) { armLx = lerp(-2.5, -0.7, s); armRx = lerp(-1.2, -1.65, s); torsoX = lerp(-0.1, 0.22, s); }
        else { armRx = lerp(isBrute ? -2.9 : -2.65, isBrute ? -0.25 : -0.35, s); torsoX = lerp(-0.14, 0.36, s); torsoY = lerp(0.32, -0.35, s); armLx = lerp(-1.1, -0.2, s); }
      } else if (atk === 'stunned') {
        torsoX = -0.25; headX = -0.3; armRx = -0.6; armLx = -0.45; armRz = 0.5; armLz = -0.5; modelY -= 0.08;
      }
      this.legL.rotation.x = moving ? c * 0.75 : 0; this.legR.rotation.x = moving ? -c * 0.7 : 0;
      this.armL.rotation.x = armLx; this.armR.rotation.x = armRx; this.armL.rotation.z = armLz; this.armR.rotation.z = armRz;
      this.torso.rotation.x = torsoX; this.torso.rotation.y = (this.torso.rotation.y || 0) + ((atk === 'windup' ? 0.32 : atk === 'strike' && !isArcher ? -0.35 : 0) - (this.torso.rotation.y || 0)) * Math.min(1, dt * 14);
      this.head.rotation.x = headX;
      this.model.position.y = modelY - (st.deadT ? Math.min(1, st.deadT * 1.5) * 0.9 : 0);
      if (st.deadT) { this.model.rotation.x = -Math.min(1.35, st.deadT * 2.4); this.model.rotation.z = Math.min(0.4, st.deadT); }
      if (weaponAnchor) weaponAnchor.rotation.x = -armRx * 0.82 + 0.25;
      // flash emissive
      const fl = st.flash || 0;
      for (const m of list) { if (m === mats.glow) continue; m.emissive.setRGB(fl * 0.9, fl * 0.8, fl * 0.75); }
      if (bar.visible) {
        bar.position.y = this.height + 0.34; bar.quaternion.copy(st.camera.quaternion);
        const r = clamp(st.hpRatio, 0, 1); fg.scale.x = Math.max(0.001, r); fg.position.x = -(1 - r) * 1.25 / 2;
      }
    }
  };
  return rig;
}

export function createWolfModel(scale = 1, furColor = 0x2c303b, eyeColor = 0xff6a2a, boss = false) {
  const root = new THREE.Group();
  const mats = {
    fur: new THREE.MeshStandardMaterial({ color: furColor, roughness: 0.92, metalness: 0.02, flatShading: true }),
    dark: new THREE.MeshStandardMaterial({ color: 0x15171d, roughness: 0.8, flatShading: true }),
    light: new THREE.MeshStandardMaterial({ color: 0x8a8f9a, roughness: 0.85, flatShading: true }),
    glow: new THREE.MeshStandardMaterial({ color: eyeColor, emissive: eyeColor, emissiveIntensity: 2.2, roughness: 0.3 }),
    teeth: new THREE.MeshStandardMaterial({ color: 0xeee7d5, roughness: 0.5 }),
  };
  const list = [mats.fur, mats.dark, mats.light, mats.teeth];
  const model = grp(root); model.scale.setScalar(scale);
  const body = grp(model, 0, 1.45, 0);
  add(body, new THREE.IcosahedronGeometry(0.85, 1), mats.fur, 0, 0, -0.1, { sx: 0.82, sy: 0.9, sz: 1.7 });
  add(body, new THREE.IcosahedronGeometry(0.74, 1), mats.fur, 0, 0.12, 0.85, { sx: 0.92, sy: 1.0, sz: 0.95 });
  add(body, new THREE.IcosahedronGeometry(0.55, 0), mats.dark, 0, 0.52, 0.3, { sx: 0.75, sy: 0.7, sz: 1.15 });
  for (let i = 0; i < 6; i++) add(body, new THREE.ConeGeometry(0.16, 0.5 + (i % 2) * 0.2, 4), mats.dark, 0, 0.72, 1.0 - i * 0.38, { rx: -0.45 });
  // head
  const head = grp(body, 0, 0.42, 1.5);
  add(head, new THREE.IcosahedronGeometry(0.52, 1), mats.fur, 0, 0.05, 0, { sx: 0.95, sy: 0.9, sz: 1.05 });
  add(head, new THREE.CylinderGeometry(0.29, 0.2, 0.66, 6), mats.dark, 0, -0.06, 0.62, { rx: PI / 2 });
  add(head, new THREE.BoxGeometry(0.26, 0.1, 0.24), mats.dark, 0, 0.06, 0.92);
  const jaw = grp(head, 0, -0.26, 0.42);
  add(jaw, new THREE.BoxGeometry(0.3, 0.13, 0.62), mats.dark, 0, 0, 0.25);
  for (const s of [-1, 1]) {
    add(jaw, new THREE.ConeGeometry(0.045, 0.2, 4), mats.teeth, s * 0.11, 0.13, 0.42);
    add(head, new THREE.ConeGeometry(0.045, 0.19, 4), mats.teeth, s * 0.13, -0.12, 0.68, { rx: PI });
    add(head, new THREE.ConeGeometry(0.16, 0.5, 4), mats.dark, s * 0.3, 0.48, -0.05, { rz: s * -0.25, rx: -0.15 });
    add(head, new THREE.SphereGeometry(0.07, 6, 5), mats.glow, s * 0.24, 0.13, 0.43, { cast: false });
  }
  // legs
  const legs = [];
  for (const [x, z, front] of [[-0.46, 0.82, 1], [0.46, 0.82, 1], [-0.5, -0.9, 0], [0.5, -0.9, 0]]) {
    const leg = grp(model, x, 1.18, z);
    add(leg, new THREE.CylinderGeometry(0.24, 0.17, 0.72, 6), mats.fur, 0, -0.3, 0);
    add(leg, new THREE.CylinderGeometry(0.15, 0.11, 0.58, 6), mats.dark, 0, -0.82, 0.03);
    add(leg, new THREE.BoxGeometry(0.3, 0.17, 0.4), mats.dark, 0, -1.12, 0.11);
    if (front) add(leg, new THREE.SphereGeometry(0.24, 6, 5), mats.fur, 0, -0.1, 0);
    legs.push(leg);
  }
  // tail
  const tail = grp(body, 0, 0.25, -1.3);
  add(tail, new THREE.ConeGeometry(0.24, 1.25, 6), mats.dark, 0, 0.05, -0.55, { rx: -PI / 2 - 0.3 });
  add(tail, new THREE.ConeGeometry(0.16, 0.6, 5), mats.fur, 0, 0.22, -1.12, { rx: -PI / 2 - 0.6 });
  if (boss) {
    // collar, rune chains & bone armour
    add(body, new THREE.TorusGeometry(0.74, 0.13, 6, 14), mats.dark, 0, 0.32, 1.1, { rx: 0.15 });
    const runeMat = new THREE.MeshBasicMaterial({ color: 0x6fe3ff, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    for (let i = 0; i < 7; i++) add(body, new THREE.TorusGeometry(0.22 + (i % 2) * 0.04, 0.035, 5, 10), runeMat, (i % 2 ? 1 : -1) * 0.76, 0.25 + i * 0.1, 0.7 - i * 0.32, { ry: PI / 2, rx: 0.2 }) && 0;
    // multiple jagged shoulder spikes
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) add(body, new THREE.ConeGeometry(0.2, 0.95, 5), mats.dark, s * 0.72, 0.72 - k * 0.06, 0.5 - k * 0.42, { rz: s * -0.65, rx: -0.25 });
    add(head, new THREE.TorusGeometry(0.33, 0.06, 5, 12), mats.glow, 0, -0.15, 1.15, { rx: 0.2 });
  }
  const bar = grp(root, 0, 3.1 * scale, 0);
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.14), new THREE.MeshBasicMaterial({ color: 0x120c0c, transparent: true, opacity: 0.72, depthTest: false, fog: false })); bg.renderOrder = 30; bar.add(bg);
  const fg = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.075), new THREE.MeshBasicMaterial({ color: 0xff5b36, depthTest: false, fog: false })); fg.position.z = 0.002; fg.renderOrder = 31; bar.add(fg);
  bar.visible = false;
  root.traverse(o => { if (o.isMesh && o !== bg && o !== fg) { o.castShadow = true; o.frustumCulled = false; } });
  return {
    root, model, body, head, jaw, tail, legs, mats, list, bar, barFg: fg, barW: 1.4, height: 3.0 * scale, phase: Math.random() * 6,
    update(dt, st) {
      const moving = st.moving; this.phase += dt * (moving ? (st.runSpeed || 8) : 1.6);
      const c = Math.sin(this.phase);
      legs[0].rotation.x = moving ? c * 0.75 : 0; legs[1].rotation.x = moving ? -c * 0.75 : 0;
      legs[2].rotation.x = moving ? -c * 0.7 : 0; legs[3].rotation.x = moving ? c * 0.7 : 0;
      body.position.y = 1.45 + (moving ? Math.abs(c) * 0.09 : Math.sin(this.phase) * 0.025);
      body.rotation.x = (st.attackState === 'windup' ? -0.2 : st.attackState === 'strike' ? 0.22 : 0);
      head.rotation.x = (st.attackState === 'strike' ? 0.32 : st.attackState === 'windup' ? -0.22 : -0.05) + Math.sin(this.phase * 0.5) * 0.03;
      jaw.rotation.x = 0.25 + Math.max(0, Math.sin(this.phase * 0.9)) * 0.25 + (st.attackState === 'strike' ? 0.5 : 0);
      tail.rotation.x = -0.1 + Math.sin(this.phase * 0.8) * 0.16; tail.rotation.y = Math.sin(this.phase * 0.6) * 0.25;
      const fl = st.flash || 0;
      for (const m of list) m.emissive.setRGB(fl * 0.85, fl * 0.75, fl * 0.7);
      if (bar.visible) { bar.position.y = this.height + 0.35; bar.quaternion.copy(st.camera.quaternion); const r = clamp(st.hpRatio, 0, 1); fg.scale.x = Math.max(0.001, r); fg.position.x = -(1 - r) * this.barW / 2; }
    }
  };
}

export { add as addMesh, grp as makeGroup };
