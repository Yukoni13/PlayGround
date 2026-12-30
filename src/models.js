import * as THREE from '../vendor/three.module.min.js';
import { TAU, clamp } from './utils.js';
import {
  makeWoodTexture, makeThatchTexture, makeStoneTexture, makeRuneFaceTexture,
  makeShieldTexture, makeRuneRingTexture
} from './textures.js';

// ---------------------------------------------------------------------------
// Shared textures & materials
// ---------------------------------------------------------------------------
let TEX = null;
export function sharedTextures() {
  if (!TEX) {
    TEX = {
      wood: makeWoodTexture(), thatch: makeThatchTexture(), stone: makeStoneTexture(),
      runeFace: makeRuneFaceTexture(), shield: makeShieldTexture(), runeRing: makeRuneRingTexture()
    };
  }
  return TEX;
}

const std = (color, opts = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0.08, ...opts });
function mesh(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
function bx(w, h, d) { return new THREE.BoxGeometry(w, h, d); }

// ---------------------------------------------------------------------------
// THOR
// ---------------------------------------------------------------------------
export function createThor() {
  const M = {
    skin: std(0xd99b73, { roughness: 0.82 }),
    skinShade: std(0xb97c58, { roughness: 0.85 }),
    armor: std(0x343b48, { metalness: 0.78, roughness: 0.36 }),
    armorLight: std(0x707b8b, { metalness: 0.85, roughness: 0.3 }),
    silver: std(0xaab4c2, { metalness: 0.9, roughness: 0.24 }),
    darkSteel: std(0x20242d, { metalness: 0.7, roughness: 0.42 }),
    leather: std(0x53331f, { roughness: 0.85 }),
    leatherDark: std(0x2e1c13, { roughness: 0.9 }),
    gold: std(0xd1a54b, { metalness: 0.85, roughness: 0.3 }),
    cape: new THREE.MeshStandardMaterial({ color: 0x9b1d1f, roughness: 0.88, metalness: 0.02, side: THREE.DoubleSide }),
    cloth: std(0x28364d, { roughness: 0.9 }),
    hair: std(0xe7c36a, { roughness: 0.72 }),
    eye: new THREE.MeshStandardMaterial({ color: 0x9fe8ff, emissive: 0x7fdcff, emissiveIntensity: 1.8, roughness: 0.3 }),
    boot: std(0x3b2619, { roughness: 0.88 }),
    bracer: std(0x777f8c, { metalness: 0.8, roughness: 0.32 })
  };
  const root = new THREE.Group();
  const visual = new THREE.Group();
  root.add(visual);

  // pelvis / skirt
  visual.add(mesh(bx(0.62, 0.26, 0.38), M.leather, 0, 1.06, 0));
  const skirt = mesh(new THREE.CylinderGeometry(0.38, 0.5, 0.56, 4, 1), M.cloth, 0, 0.88, 0);
  skirt.rotation.y = Math.PI / 4; skirt.scale.z = 0.72; visual.add(skirt);
  visual.add(mesh(bx(0.7, 0.11, 0.44), M.leatherDark, 0, 1.16, 0));
  visual.add(mesh(bx(0.17, 0.13, 0.07), M.gold, 0, 1.16, 0.24));

  // torso
  const torso = new THREE.Group(); torso.position.set(0, 1.22, 0); visual.add(torso);
  torso.add(mesh(bx(0.72, 0.62, 0.43), M.armor, 0, 0.26, 0));
  torso.add(mesh(bx(0.56, 0.34, 0.06), M.armorLight, 0, 0.34, 0.22));
  // round chest discs
  for (const sx of [-1, 1]) {
    const disc = mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.06, 18), M.silver, sx * 0.19, 0.36, 0.245);
    disc.rotation.x = Math.PI / 2; torso.add(disc);
    const inner = mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.075, 14), M.darkSteel, sx * 0.19, 0.36, 0.25);
    inner.rotation.x = Math.PI / 2; torso.add(inner);
  }
  torso.add(mesh(bx(0.13, 0.5, 0.05), M.leather, 0, 0.27, 0.235));
  // rune pendant
  const pendant = mesh(new THREE.OctahedronGeometry(0.06, 0), new THREE.MeshStandardMaterial({ color: 0x8fdcff, emissive: 0x58c8ff, emissiveIntensity: 2.2, metalness: 0.5, roughness: 0.2 }), 0, 0.14, 0.275);
  torso.add(pendant);
  // neck
  torso.add(mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.16, 8), M.skinShade, 0, 0.63, 0.01));

  // head
  const head = new THREE.Group(); head.position.set(0, 2.02, 0); visual.add(head);
  const skull = mesh(new THREE.SphereGeometry(0.225, 14, 12), M.skin, 0, 0, 0.01); skull.scale.set(0.94, 1.07, 0.96); head.add(skull);
  // hair cap & back hair
  const hairCap = mesh(new THREE.SphereGeometry(0.245, 14, 9, 0, TAU, 0, Math.PI * 0.56), M.hair, 0, 0.025, -0.015);
  hairCap.rotation.x = -0.12; head.add(hairCap);
  head.add(mesh(bx(0.38, 0.4, 0.14), M.hair, 0, -0.12, -0.19));
  for (const sx of [-1, 1]) {
    const lock = mesh(bx(0.085, 0.36, 0.13), M.hair, sx * 0.2, -0.1, -0.04); lock.rotation.z = sx * 0.1; head.add(lock);
    const eye = mesh(new THREE.SphereGeometry(0.026, 8, 6), M.eye, sx * 0.085, 0.025, 0.205); eye.castShadow = false; head.add(eye);
    const brow = mesh(bx(0.095, 0.028, 0.04), M.hair, sx * 0.083, 0.085, 0.208); brow.rotation.z = sx * -0.14; brow.castShadow = false; head.add(brow);
  }
  // nose
  head.add(mesh(bx(0.06, 0.11, 0.085), M.skinShade, 0, -0.02, 0.235));
  // beard (pointed)
  const beard = mesh(new THREE.ConeGeometry(0.19, 0.43, 6), M.hair, 0, -0.24, 0.11);
  beard.rotation.x = Math.PI; beard.rotation.y = Math.PI / 6; beard.scale.z = 0.7; head.add(beard);
  const stache = mesh(bx(0.22, 0.055, 0.055), M.hair, 0, -0.115, 0.21); head.add(stache);
  // circlet
  const circ = mesh(new THREE.TorusGeometry(0.232, 0.024, 6, 20), M.silver, 0, 0.085, 0.005);
  circ.rotation.x = Math.PI / 2; head.add(circ);
  for (const sx of [-1, 1]) {
    const wing = mesh(new THREE.ConeGeometry(0.045, 0.23, 4), M.silver, sx * 0.24, 0.17, 0);
    wing.rotation.z = sx * -0.52; wing.rotation.x = 0.1; head.add(wing);
  }

  // cape
  const capePivot = new THREE.Group(); capePivot.position.set(0, 1.77, -0.23); visual.add(capePivot);
  const capeGeo = new THREE.PlaneGeometry(0.92, 1.46, 6, 9);
  capeGeo.translate(0, -0.73, 0);
  const cape = new THREE.Mesh(capeGeo, M.cape);
  cape.castShadow = true; cape.receiveShadow = true;
  capePivot.add(cape);
  capePivot.rotation.x = 0.16;
  const capeBase = capeGeo.attributes.position.array.slice();
  // fur mantle over shoulders/back
  visual.add(mesh(bx(0.88, 0.18, 0.2), M.leatherDark, 0, 1.82, -0.18));

  // arms
  function makeArm(side) {
    const sx = side === 'R' ? 1 : -1;
    const arm = new THREE.Group(); arm.position.set(sx * 0.49, 1.72, 0);
    arm.rotation.z = sx * 0.14;
    visual.add(arm);
    // pauldron
    const pad = mesh(new THREE.SphereGeometry(0.23, 10, 8), M.silver, sx * 0.04, 0.06, 0);
    pad.scale.set(1.1, 0.68, 1.05); arm.add(pad);
    arm.add(mesh(bx(0.26, 0.115, 0.36), M.gold, sx * 0.07, 0.015, 0));
    arm.add(mesh(bx(0.2, 0.4, 0.22), M.skinShade, 0, -0.2, 0));
    const elbow = new THREE.Group(); elbow.position.set(0, -0.4, 0); arm.add(elbow);
    elbow.rotation.x = -0.15;
    elbow.add(mesh(bx(0.205, 0.34, 0.225), M.armor, 0, -0.18, 0));
    elbow.add(mesh(bx(0.23, 0.15, 0.25), M.bracer, 0, -0.3, 0));
    const hand = mesh(new THREE.SphereGeometry(0.105, 8, 6), M.skin, 0, -0.43, 0.02); hand.scale.set(0.95, 1.12, 0.95); elbow.add(hand);
    const anchor = new THREE.Object3D(); anchor.position.set(0, -0.45, 0.07); elbow.add(anchor);
    return { arm, elbow, hand, anchor, pad };
  }
  const armR = makeArm('R'), armL = makeArm('L');

  // legs
  function makeLeg(side) {
    const sx = side === 'R' ? 1 : -1;
    const leg = new THREE.Group(); leg.position.set(sx * 0.2, 0.98, 0); visual.add(leg);
    leg.add(mesh(bx(0.27, 0.46, 0.3), M.cloth, 0, -0.24, 0));
    // thigh armor plate
    leg.add(mesh(bx(0.25, 0.3, 0.07), M.leatherDark, 0, -0.22, 0.16));
    const knee = new THREE.Group(); knee.position.set(0, -0.46, 0); leg.add(knee);
    knee.add(mesh(bx(0.23, 0.38, 0.26), M.leatherDark, 0, -0.19, 0));
    knee.add(mesh(bx(0.255, 0.2, 0.29), M.armor, 0, -0.12, 0.01));
    const boot = mesh(bx(0.255, 0.22, 0.42), M.boot, 0, -0.416, 0.075); knee.add(boot);
    const toe = mesh(bx(0.27, 0.15, 0.16), M.armor, 0, -0.44, 0.27); knee.add(toe);
    return { leg, knee };
  }
  const legR = makeLeg('R'), legL = makeLeg('L');

  return {
    root, visual, torso, head, cape, capePivot, capeBase, pendant,
    armR: armR.arm, armL: armL.arm, elbowR: armR.elbow, elbowL: armL.elbow,
    handAnchorR: armR.anchor, handAnchorL: armL.anchor, padR: armR.pad, padL: armL.pad,
    legR: legR.leg, legL: legL.leg, kneeR: legR.knee, kneeL: legL.knee,
    mats: M, height: 2.24
  };
}

export function updateThorCape(thor, time, speed, wind = 0, flying = false) {
  const pos = thor.cape.geometry.attributes.position;
  const base = thor.capeBase;
  const back = flying ? 0.95 : 0.06 + speed * 0.035 + wind * 0.14;
  for (let i = 0; i < pos.count; i++) {
    const x = base[i * 3], y = base[i * 3 + 1];
    const w = Math.min(1.2, Math.pow(-y / 1.46, 1.35) * 1.3);
    const wave = Math.sin(time * (2.6 + speed * 0.7) + y * 4.2 + x * 3.1) * (0.075 + speed * 0.035 + wind * 0.07);
    const wave2 = Math.sin(time * 6.4 + y * 8 + x * 5) * 0.025 * (1 + speed * 3);
    pos.setZ(i, -(w * back + w * wave + wave2));
    pos.setX(i, x * (1 + w * 0.06));
  }
  pos.needsUpdate = true;
  thor.capePivot.rotation.x = flying ? 0.72 : 0.16 + speed * 0.035;
}

// ---------------------------------------------------------------------------
// MJOLNIR
// ---------------------------------------------------------------------------
export function createMjolnir() {
  const T = sharedTextures();
  const M = {
    steel: std(0xb3bcc8, { metalness: 0.93, roughness: 0.27 }),
    dark: std(0x555e6c, { metalness: 0.88, roughness: 0.38 }),
    etched: std(0x2a303a, { metalness: 0.82, roughness: 0.45 }),
    gold: std(0xd8b35c, { metalness: 0.88, roughness: 0.3 }),
    leather: std(0x5a301c, { roughness: 0.9 }),
    leatherDark: std(0x2a1710, { roughness: 0.95 })
  };
  const group = new THREE.Group();
  // --- head: chamfered octagonal block extruded along Z
  const shape = new THREE.Shape();
  const W = 0.43, H = 0.285, CH = 0.075;
  shape.moveTo(-W + CH, -H); shape.lineTo(W - CH, -H); shape.lineTo(W, -H + CH); shape.lineTo(W, H - CH);
  shape.lineTo(W - CH, H); shape.lineTo(-W + CH, H); shape.lineTo(-W, H - CH); shape.lineTo(-W, -H + CH); shape.closePath();
  const headGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.42, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.035, bevelSegments: 2 });
  headGeo.translate(0, 0, -0.21);
  const head = mesh(headGeo, M.steel, 0, 1.0, 0); group.add(head);
  // darker inlaid faces
  const faceShape = new THREE.Shape();
  const fw = 0.335, fh = 0.205, fc = 0.05;
  faceShape.moveTo(-fw + fc, -fh); faceShape.lineTo(fw - fc, -fh); faceShape.lineTo(fw, -fh + fc); faceShape.lineTo(fw, fh - fc);
  faceShape.lineTo(fw - fc, fh); faceShape.lineTo(-fw + fc, fh); faceShape.lineTo(-fw, fh - fc); faceShape.lineTo(-fw, -fh + fc); faceShape.closePath();
  const faceGeo = new THREE.ExtrudeGeometry(faceShape, { depth: 0.025, bevelEnabled: false });
  for (const s of [-1, 1]) {
    const f = mesh(faceGeo, M.etched, 0, 1.0, s > 0 ? 0.255 : -0.28);
    if (s < 0) f.scale.z = 1; group.add(f);
  }
  // rune faces (emissive glow)
  const runeMats = [];
  for (const s of [-1, 1]) {
    const mat = new THREE.MeshBasicMaterial({ map: T.runeFace, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: 0x7ee6ff, opacity: 0.9 });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.31), mat);
    plane.position.set(0, 1.0, s * 0.287);
    if (s < 0) plane.rotation.y = Math.PI;
    group.add(plane); runeMats.push(mat);
  }
  // gold rim bands top & bottom
  for (const y of [0.735, 1.265]) {
    const band = mesh(bx(0.76, 0.035, 0.52), M.gold, 0, y, 0); group.add(band);
  }
  for (const s of [-1, 1]) {
    const edge = mesh(bx(0.045, 0.57, 0.52), M.gold, s * 0.435, 1.0, 0); group.add(edge);
  }
  // central collar
  group.add(mesh(bx(0.22, 0.37, 0.54), M.dark, 0, 0.705, 0));
  group.add(mesh(bx(0.24, 0.06, 0.56), M.gold, 0, 0.61, 0));
  // handle
  const handle = mesh(new THREE.CylinderGeometry(0.048, 0.058, 0.94, 10), M.leather, 0, 0.15, 0); group.add(handle);
  for (let i = 0; i < 7; i++) {
    const ring = mesh(new THREE.TorusGeometry(0.054, 0.013, 5, 12), i % 2 ? M.leatherDark : M.steel, 0, -0.24 + i * 0.12, 0);
    ring.rotation.x = Math.PI / 2; group.add(ring);
  }
  // pommel & strap
  group.add(mesh(new THREE.CylinderGeometry(0.078, 0.065, 0.09, 10), M.steel, 0, -0.34, 0));
  const strap = mesh(new THREE.TorusGeometry(0.085, 0.022, 6, 14), M.leather, 0, -0.44, 0);
  strap.rotation.y = 0.5; group.add(strap);
  group.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  function setRune(v, color) {
    const c = clamp(v, 0, 2);
    for (const m of runeMats) { m.opacity = 0.15 + c * 0.85; if (color) m.color.set(color); }
  }
  return { group, mats: M, runeMats, setRune, head };
}

// ---------------------------------------------------------------------------
// ENEMIES
// ---------------------------------------------------------------------------
const PALETTES = {
  draugr: { armor: 0x37424f, cloth: 0x3a2320, skin: 0x7d9382, leather: 0x3a281d, trim: 0x7b5c46, cape: 0x4a1d1d, eye: 0xff6a2a },
  shield: { armor: 0x3c3a42, cloth: 0x4c1f1a, skin: 0x76877d, leather: 0x33241c, trim: 0x9c7b4c, cape: 0x6e1b18, eye: 0xff7a30 },
  archer: { armor: 0x2d3a33, cloth: 0x1f2b26, skin: 0x8b9a8e, leather: 0x2f241c, trim: 0x8a6b3c, cape: 0x22332d, eye: 0xffa24a },
  brute: { armor: 0x3b3330, cloth: 0x4a221b, skin: 0x79857a, leather: 0x3c291e, trim: 0x9a5d32, cape: 0x5a1512, eye: 0xff4b1f },
  boss: { armor: 0x24242c, cloth: 0x201820, skin: 0x5a5d66, leather: 0x291c1a, trim: 0xe08b3a, cape: 0x3b0f12, eye: 0xff8a2a }
};

export function createEnemyModel(type) {
  const cfg = { draugr: { s: 0.98, bulk: 1.0 }, shield: { s: 1.06, bulk: 1.08 }, archer: { s: 0.96, bulk: 0.9 }, brute: { s: 1.32, bulk: 1.2 }, boss: { s: 2.15, bulk: 1.28 } }[type] || { s: 1, bulk: 1 };
  const P = PALETTES[type] || PALETTES.draugr;
  const T = sharedTextures();
  const M = {
    armor: std(P.armor, { metalness: 0.62, roughness: 0.48 }),
    cloth: std(P.cloth, { roughness: 0.92, side: THREE.DoubleSide }),
    skin: std(P.skin, { roughness: 0.82 }),
    leather: std(P.leather, { roughness: 0.88 }),
    trim: std(P.trim, { metalness: 0.72, roughness: 0.4 }),
    dark: std(0x18181c, { metalness: 0.7, roughness: 0.4 }),
    eye: new THREE.MeshStandardMaterial({ color: P.eye, emissive: P.eye, emissiveIntensity: 3.2, roughness: 0.3 }),
    cape: std(P.cape, { roughness: 0.94, side: THREE.DoubleSide })
  };
  if (type === 'boss') { M.armor.emissive = new THREE.Color(0x3a0d00); M.armor.emissiveIntensity = 0.7; }
  const flashMats = [M.armor, M.cloth, M.leather, M.trim];
  const root = new THREE.Group();
  const visual = new THREE.Group(); visual.scale.setScalar(cfg.s); root.add(visual);
  const b = cfg.bulk;

  // legs
  function leg(sx) {
    const g = new THREE.Group(); g.position.set(sx * 0.2 * b, 0.96, 0); visual.add(g);
    g.add(mesh(bx(0.27 * b, 0.48, 0.29 * b), M.leather, 0, -0.24, 0));
    g.add(mesh(bx(0.22 * b, 0.2, 0.08), M.armor, 0, -0.16, 0.16 * b));
    const knee = new THREE.Group(); knee.position.set(0, -0.47, 0); g.add(knee);
    knee.add(mesh(bx(0.24 * b, 0.38, 0.25 * b), M.armor, 0, -0.19, 0));
    const boot = mesh(bx(0.26 * b, 0.2, 0.4 * b), M.dark, 0, -0.4, 0.07); knee.add(boot);
    return { g, knee };
  }
  const legL = leg(-1), legR = leg(1);
  // hips/torso
  visual.add(mesh(bx(0.64 * b, 0.24, 0.38 * b), M.leather, 0, 1.02, 0));
  const sash = mesh(new THREE.PlaneGeometry(0.4 * b, 0.8), M.cloth, 0, 0.78, 0.22 * b); visual.add(sash);
  const torso = new THREE.Group(); torso.position.set(0, 1.2, 0); visual.add(torso);
  torso.add(mesh(bx(0.7 * b, 0.6, 0.42 * b), M.armor, 0, 0.28, 0));
  torso.add(mesh(bx(0.74 * b, 0.1, 0.45 * b), M.trim, 0, 0.03, 0)); // belt
  torso.add(mesh(bx(0.3 * b, 0.32, 0.06), M.dark, 0, 0.34, 0.22 * b));
  if (type === 'boss') {
    // magma core
    const core = mesh(new THREE.OctahedronGeometry(0.15, 0), new THREE.MeshStandardMaterial({ color: 0xffb15c, emissive: 0xff6a1a, emissiveIntensity: 3.0, roughness: 0.3 }), 0, 0.36, 0.26 * b);
    torso.add(core);
    torso.add(mesh(bx(0.9 * b, 0.14, 0.55 * b), M.trim, 0, 0.58, 0));
  }
  // shoulder spikes
  for (const sx of [-1, 1]) {
    const spike = mesh(new THREE.ConeGeometry(0.095 * b, 0.34, 5), M.trim, sx * 0.44 * b, 0.68, 0);
    spike.rotation.z = sx * -0.35; visual.add(spike);
  }
  // head
  const head = new THREE.Group(); head.position.set(0, 1.98, 0.01); visual.add(head);
  const skull = mesh(new THREE.SphereGeometry(0.225, 10, 8), M.skin, 0, 0, 0.02); skull.scale.set(0.95, 1.06, 0.95); head.add(skull);
  // jaw
  head.add(mesh(bx(0.2, 0.1, 0.16), M.skin, 0, -0.17, 0.1));
  for (const sx of [-1, 1]) {
    const eye = mesh(new THREE.SphereGeometry(type === 'boss' ? 0.04 : 0.03, 6, 5), M.eye, sx * 0.083, 0.025, 0.2); eye.castShadow = false; head.add(eye);
  }
  // helmet
  const helm = mesh(new THREE.SphereGeometry(0.255, 10, 7, 0, TAU, 0, Math.PI * 0.58), M.armor, 0, 0.035, -0.005);
  helm.rotation.x = -0.16; head.add(helm);
  head.add(mesh(bx(0.09, 0.24, 0.07), M.armor, 0, 0.04, 0.225)); // nose guard
  const hornMat = type === 'boss' ? M.trim : M.dark;
  const hornN = type === 'boss' ? 4 : 2;
  for (const sx of [-1, 1]) {
    const horn = mesh(new THREE.ConeGeometry((type === 'boss' ? 0.075 : 0.06) * b, (type === 'brute' || type === 'boss' ? 0.46 : 0.3), 6), hornMat, sx * 0.235 * b, 0.21, -0.01);
    horn.rotation.z = sx * -0.82; horn.rotation.x = -0.12; head.add(horn);
    if (hornN > 2) {
      const horn2 = mesh(new THREE.ConeGeometry(0.05 * b, 0.3, 5), hornMat, sx * 0.16 * b, 0.32, -0.06);
      horn2.rotation.z = sx * -0.28; head.add(horn2);
    }
  }
  if (type === 'archer') {
    const hood = mesh(new THREE.ConeGeometry(0.29, 0.52, 7), M.cloth, 0, 0.19, -0.05); head.add(hood);
  }

  // arms
  function arm(sx) {
    const g = new THREE.Group(); g.position.set(sx * 0.48 * b, 1.7, 0); g.rotation.z = sx * 0.16; visual.add(g);
    const pad = mesh(new THREE.SphereGeometry(0.2 * b, 8, 6), M.armor, sx * 0.03, 0.04, 0); pad.scale.set(1.15, 0.72, 1.08); g.add(pad);
    if (type === 'boss' || type === 'brute') {
      const sp = mesh(new THREE.ConeGeometry(0.09 * b, 0.3, 5), M.trim, sx * 0.14 * b, 0.14, 0); sp.rotation.z = sx * -0.5; g.add(sp);
    }
    g.add(mesh(bx(0.2 * b, 0.4, 0.22 * b), M.skin, 0, -0.2, 0));
    const elbow = new THREE.Group(); elbow.position.set(0, -0.4, 0); g.add(elbow); elbow.rotation.x = -0.2;
    elbow.add(mesh(bx(0.21 * b, 0.34, 0.23 * b), M.armor, 0, -0.17, 0));
    elbow.add(mesh(bx(0.24 * b, 0.14, 0.26 * b), M.leather, 0, -0.31, 0));
    const hand = mesh(new THREE.SphereGeometry(0.105 * b, 7, 6), M.skin, 0, -0.43, 0.02); elbow.add(hand);
    return { g, elbow };
  }
  const armL = arm(-1), armR = arm(1);
  armL.g.rotation.x = -0.32; armR.g.rotation.x = -0.32;
  armL.elbow.rotation.x = -0.25; armR.elbow.rotation.x = -0.35;

  // cape for brute/boss
  if (type === 'brute' || type === 'boss') {
    const cape = mesh(new THREE.PlaneGeometry(0.95 * b, 1.35 + (type === 'boss' ? 0.3 : 0)), M.cape, 0, 1.25, -0.25 * b);
    cape.rotation.x = 0.16; visual.add(cape);
  }

  // weapon
  const weapon = new THREE.Group();
  if (type === 'draugr') {
    weapon.add(mesh(bx(0.095, 1.05, 0.035), M.trim, 0, 0.56, 0));
    weapon.add(mesh(bx(0.3, 0.065, 0.09), M.dark, 0, 0.04, 0));
    weapon.add(mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.34, 7), M.leather, 0, -0.15, 0));
    weapon.add(mesh(new THREE.SphereGeometry(0.05, 6, 5), M.trim, 0, -0.32, 0));
    weapon.rotation.x = 1.1; weapon.position.set(0, -0.45, 0.05); armR.elbow.add(weapon);
  } else if (type === 'shield') {
    weapon.add(mesh(bx(0.12, 0.85, 0.07), M.dark, 0, 0.42, 0));
    weapon.add(mesh(bx(0.42, 0.2, 0.08), M.trim, 0.08, 0.78, 0));
    weapon.add(mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.4, 7), M.leather, 0, -0.2, 0));
    weapon.rotation.x = 1.1; weapon.position.set(0, -0.45, 0.05); armR.elbow.add(weapon);
  } else if (type === 'archer') {
    weapon.add(mesh(new THREE.CylinderGeometry(0.035, 0.05, 1.9, 7), M.leather, 0, 0.3, 0));
    const orb = mesh(new THREE.SphereGeometry(0.12, 10, 8), M.eye, 0, 1.28, 0); weapon.add(orb);
    for (let i = 0; i < 3; i++) {
      const claw = mesh(new THREE.ConeGeometry(0.05, 0.26, 5), M.dark, Math.cos(i * 2.1) * 0.12, 1.28 + 0.08, Math.sin(i * 2.1) * 0.12);
      claw.rotation.z = -Math.cos(i * 2.1) * 0.5; claw.rotation.x = Math.sin(i * 2.1) * 0.5; weapon.add(claw);
    }
    weapon.rotation.x = 0.4; weapon.position.set(0, -0.45, 0.06); armR.elbow.add(weapon);
  } else if (type === 'brute' || type === 'boss') {
    const big = type === 'boss' ? 1.3 : 1;
    weapon.add(mesh(new THREE.CylinderGeometry(0.06 * big, 0.075 * big, 1.7 * big, 8), M.leather, 0, 0.25 * big, 0));
    const hg = new THREE.Group(); hg.position.y = 1.15 * big;
    hg.add(mesh(new THREE.BoxGeometry(0.82 * big, 0.52 * big, 0.52 * big), type === 'boss' ? M.armor : M.dark, 0, 0, 0));
    hg.add(mesh(new THREE.BoxGeometry(0.88 * big, 0.12 * big, 0.58 * big), M.trim, 0, 0.22 * big, 0));
    hg.add(mesh(new THREE.BoxGeometry(0.88 * big, 0.12 * big, 0.58 * big), M.trim, 0, -0.22 * big, 0));
    if (type === 'boss') {
      const core = mesh(new THREE.BoxGeometry(0.4 * big, 0.16, 0.56 * big), M.eye, 0, 0, 0); hg.add(core);
    }
    for (const sy of [-1, 1]) {
      const spike = mesh(new THREE.ConeGeometry(0.12 * big, 0.32 * big, 5), M.trim, 0.45 * big, sy * 0.14 * big, 0);
      spike.rotation.z = -Math.PI / 2; hg.add(spike);
    }
    weapon.add(hg);
    weapon.rotation.x = 1.05; weapon.position.set(0, -0.45, 0.05); armR.elbow.add(weapon);
  }

  // shield for shield enemy
  let shield = null;
  if (type === 'shield') {
    shield = new THREE.Group();
    const body = mesh(new THREE.CylinderGeometry(0.63, 0.63, 0.085, 22), std(0x4a2b21, { roughness: 0.85 }), 0, 0, 0);
    body.rotation.x = Math.PI / 2; shield.add(body);
    const front = new THREE.Mesh(new THREE.CircleGeometry(0.625, 28), new THREE.MeshStandardMaterial({ map: T.shield, roughness: 0.62, metalness: 0.28 }));
    front.position.z = 0.048; front.castShadow = true; shield.add(front);
    const rim = mesh(new THREE.TorusGeometry(0.625, 0.032, 6, 24), M.dark, 0, 0, 0.04); shield.add(rim);
    const boss = mesh(new THREE.SphereGeometry(0.16, 10, 6), M.eye, 0, 0, 0.07); boss.scale.z = 0.5; shield.add(boss);
    shield.position.set(-0.4 * b, 1.18, 0.5 * b); shield.rotation.x = -0.06; visual.add(shield);
    armL.g.rotation.x = -0.9; armL.g.rotation.z = -0.34; armL.elbow.rotation.x = -0.75;
    M.eye.emissiveIntensity = 2.2;
  }

  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return {
    root, visual, torso, head, armL: armL.g, armR: armR.g, elbowL: armL.elbow, elbowR: armR.elbow,
    legL: legL.g, legR: legR.g, kneeL: legL.knee, kneeR: legR.knee, weapon, shield,
    mats: M, flashMats, scale: cfg.s, height: 2.16 * cfg.s, restArmR: -0.32, restWeapon: weapon.rotation.x
  };
}

export function setEnemyFlash(model, v) {
  for (const m of model.flashMats) {
    if (m.userData.baseEmissive === undefined) m.userData.baseEmissive = m.emissive.getHex();
    if (v > 0.01) { m.emissive.setRGB(v, v * 0.88, v * 0.7); }
    else m.emissive.setHex(m.userData.baseEmissive);
  }
}

// ---------------------------------------------------------------------------
// BUILDINGS & PROPS
// ---------------------------------------------------------------------------
export function createHouse({ w = 5.4, h = 3.1, d = 4.4, roofH = 2.0, wall = 0x9a7654, roof = 0xb38c55, windowsFront = 2 } = {}) {
  const T = sharedTextures();
  const g = new THREE.Group();
  const windowMats = [];
  const wallTex = T.wood.clone(); wallTex.needsUpdate = true; wallTex.repeat.set(Math.max(1, w / 2.2), Math.max(1, h / 2.2));
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, color: wall, roughness: 0.9 });
  const roofTex = T.thatch.clone(); roofTex.needsUpdate = true; roofTex.repeat.set(2.5, 1.8);
  const roofMat = new THREE.MeshStandardMaterial({ map: roofTex, color: roof, roughness: 0.96 });
  const darkWood = std(0x3a2518, { roughness: 0.9 });
  const stoneTex = T.stone.clone(); stoneTex.needsUpdate = true; stoneTex.repeat.set(2, 1);
  const stoneMat = new THREE.MeshStandardMaterial({ map: stoneTex, color: 0x9c9b93, roughness: 0.95 });

  g.add(mesh(bx(w + 0.35, 0.55, d + 0.35), stoneMat, 0, 0.27, 0));
  g.add(mesh(bx(w, h, d), wallMat, 0, 0.5 + h / 2, 0));
  // timber frame
  const y0 = 0.55, yTop = 0.55 + h;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    g.add(mesh(bx(0.22, h, 0.22), darkWood, sx * (w / 2 - 0.02), y0 + h / 2, sz * (d / 2 - 0.02)));
  }
  for (const sz of [-1, 1]) {
    g.add(mesh(bx(w + 0.14, 0.19, 0.15), darkWood, 0, yTop - 0.05, sz * (d / 2 + 0.02)));
    g.add(mesh(bx(w + 0.14, 0.16, 0.15), darkWood, 0, y0 + 0.1, sz * (d / 2 + 0.02)));
    g.add(mesh(bx(0.16, h, 0.16), darkWood, -w * 0.17, y0 + h / 2, sz * (d / 2 + 0.025)));
    g.add(mesh(bx(0.16, h, 0.16), darkWood, w * 0.17, y0 + h / 2, sz * (d / 2 + 0.025)));
  }
  for (const sx of [-1, 1]) {
    g.add(mesh(bx(0.16, h, 0.16), darkWood, sx * (w / 2 + 0.02), y0 + h / 2, 0));
    g.add(mesh(bx(0.14, 0.18, d + 0.1), darkWood, sx * (w / 2 + 0.02), yTop - 0.05, 0));
  }
  // roof prism
  const rw = w / 2 + 0.55, rd = d + 1.15;
  const shape = new THREE.Shape();
  shape.moveTo(-rw, 0); shape.lineTo(rw, 0); shape.lineTo(0, roofH); shape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(shape, { depth: rd, bevelEnabled: false });
  roofGeo.translate(0, 0, -rd / 2);
  const roofMesh = mesh(roofGeo, roofMat, 0, yTop, 0); g.add(roofMesh);
  // ridge beam & gable beams
  g.add(mesh(bx(0.24, 0.2, rd + 0.25), darkWood, 0, yTop + roofH + 0.02, 0));
  for (const sz of [-1, 1]) {
    g.add(mesh(bx(0.16, roofH * 1.05, 0.16), darkWood, 0, yTop + roofH * 0.5, sz * (d / 2 + 0.14)));
    g.add(mesh(bx(rw * 0.8, 0.14, 0.16), darkWood, -rw * 0.4, yTop + roofH * 0.42, sz * (d / 2 + 0.14)));
    const beam = mesh(bx(rw * 0.8, 0.14, 0.16), darkWood, rw * 0.4, yTop + roofH * 0.42, sz * (d / 2 + 0.14));
    beam.rotation.z = Math.PI; g.add(beam);
  }
  // chimney
  const cx = w * 0.24, cz = -d * 0.12;
  g.add(mesh(bx(0.78, roofH * 1.1 + 0.7, 0.78), stoneMat, cx, yTop + roofH * 0.58 + 0.4, cz));
  g.add(mesh(bx(0.95, 0.15, 0.95), stoneMat, cx, yTop + roofH * 1.08 + 0.72, cz));

  // windows + door on front (+Z)
  function addWindow(x, y, z, rotY, ww = 0.72, wh = 0.82) {
    const wm = new THREE.MeshStandardMaterial({ color: 0x4a3218, emissive: 0xffb04a, emissiveIntensity: 1.7, roughness: 0.4 });
    windowMats.push(wm);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), wm);
    pane.position.set(x, y, z); pane.rotation.y = rotY; g.add(pane);
    const frame = new THREE.Group(); frame.position.copy(pane.position); frame.rotation.y = rotY; g.add(frame);
    const fm = darkWood;
    frame.add(mesh(bx(ww + 0.2, 0.13, 0.1), fm, 0, wh / 2 + 0.04, 0.02));
    frame.add(mesh(bx(ww + 0.2, 0.13, 0.1), fm, 0, -wh / 2 - 0.04, 0.02));
    frame.add(mesh(bx(0.11, wh, 0.1), fm, -ww / 2 - 0.04, 0, 0.02));
    frame.add(mesh(bx(0.11, wh, 0.1), fm, ww / 2 + 0.04, 0, 0.02));
    frame.add(mesh(bx(0.055, wh, 0.07), fm, 0, 0, 0.035));
    frame.add(mesh(bx(ww, 0.055, 0.07), fm, 0, 0, 0.035));
    // sill
    frame.add(mesh(bx(ww + 0.34, 0.1, 0.22), fm, 0, -wh / 2 - 0.13, 0.08));
  }
  const frontZ = d / 2 + 0.035;
  // door
  const doorX = windowsFront >= 2 ? w * 0.17 : 0;
  const door = mesh(bx(1.02, 2.02, 0.13), std(0x4b2d1c, { roughness: 0.86 }), doorX, y0 + 1.02, frontZ + 0.02); g.add(door);
  g.add(mesh(bx(1.3, 0.16, 0.24), darkWood, doorX, y0 + 2.1, frontZ + 0.03));
  for (const s of [-1, 1]) g.add(mesh(bx(0.15, 2.2, 0.22), darkWood, doorX + s * 0.63, y0 + 1.1, frontZ + 0.02));
  g.add(mesh(new THREE.SphereGeometry(0.065, 6, 5), std(0xc6a155, { metalness: 0.85, roughness: 0.3 }), doorX + 0.3, y0 + 1.02, frontZ + 0.11));
  g.add(mesh(bx(1.6, 0.18, 0.72), stoneMat, doorX, 0.42, d / 2 + 0.36));
  // front windows
  if (windowsFront >= 2) {
    addWindow(-w * 0.26, y0 + 1.72, frontZ + 0.01, 0);
    addWindow(w * 0.38, y0 + 1.72, frontZ + 0.01, 0, 0.6, 0.72);
  } else {
    addWindow(-w * 0.28, y0 + 1.72, frontZ + 0.01, 0, 0.62, 0.74);
    addWindow(w * 0.28, y0 + 1.72, frontZ + 0.01, 0, 0.62, 0.74);
  }
  // side & back windows
  addWindow(w / 2 + 0.035, y0 + 1.72, 0.2, Math.PI / 2, 0.62, 0.75);
  addWindow(-w / 2 - 0.035, y0 + 1.72, -0.15, -Math.PI / 2, 0.62, 0.75);
  addWindow(-w * 0.18, y0 + 1.72, -d / 2 - 0.035, Math.PI, 0.7, 0.78);
  // small rune shield on gable
  const shieldMat = new THREE.MeshStandardMaterial({ map: T.shield, roughness: 0.7, metalness: 0.2 });
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.36, 20), shieldMat);
  sh.position.set(0, yTop + roofH * 0.44, d / 2 + 0.2); g.add(sh);
  const shBody = mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.06, 20), darkWood, 0, yTop + roofH * 0.44, d / 2 + 0.165); shBody.rotation.x = Math.PI / 2; g.add(shBody);

  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { group: g, windowMats, radius: Math.max(w, d) * 0.52 + 0.25, height: yTop + roofH };
}

export function createTent(color = 0x5b3326, scale = 1) {
  const g = new THREE.Group();
  const canvas = std(color, { roughness: 0.96, flatShading: true });
  const dark = std(0x2c1b16, { roughness: 0.94, flatShading: true });
  const tent = mesh(new THREE.ConeGeometry(2.4, 3.2, 4, 1), canvas, 0, 1.6, 0);
  tent.rotation.y = Math.PI / 4; tent.scale.z = 1.35; g.add(tent);
  // door flap
  const flap = mesh(new THREE.ConeGeometry(0.68, 1.8, 3), dark, 0, 0.9, 1.8); flap.rotation.x = -0.18; g.add(flap);
  // poles & pegs
  g.add(mesh(new THREE.CylinderGeometry(0.045, 0.055, 3.8, 7), std(0x3e2a1c, { roughness: 0.9 }), 0, 1.85, 0));
  const peak = mesh(new THREE.SphereGeometry(0.13, 7, 6), std(0x77736a, { metalness: 0.7, roughness: 0.4 }), 0, 3.74, 0); g.add(peak);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const rope = mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.5, 5), std(0x8a765a), sx * 1.75, 0.55, sz * 1.75);
    rope.rotation.z = sx * -0.68; rope.rotation.x = sz * 0.68; rope.castShadow = false; g.add(rope);
  }
  // spikes around camp
  g.scale.setScalar(scale);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

// A detailed round shield for props / captives etc.
export function createShieldProp(radius = 0.5) {
  const T = sharedTextures();
  const g = new THREE.Group();
  const body = mesh(new THREE.CylinderGeometry(radius, radius, 0.07, 20), std(0x4a2b21, { roughness: 0.85 }), 0, 0, 0);
  body.rotation.x = Math.PI / 2; g.add(body);
  const front = new THREE.Mesh(new THREE.CircleGeometry(radius, 24), new THREE.MeshStandardMaterial({ map: T.shield, roughness: 0.65, metalness: 0.25 }));
  front.position.z = 0.04; g.add(front);
  return g;
}

// ---------------------------------------------------------------------------
// Villagers / travellers / captives
// ---------------------------------------------------------------------------
export function createNpcModel({ tunic = 0x4f6a8c, apron = 0x8a6a48, hair = 0xb56b35, skin = 0xdfa77f, hat = 'none', scale = 1, cloak = null } = {}) {
  const M = {
    tunic: std(tunic, { roughness: 0.92 }), apron: std(apron, { roughness: 0.9 }),
    hair: std(hair, { roughness: 0.85 }), skin: std(skin, { roughness: 0.82 }),
    leather: std(0x4a3121, { roughness: 0.9 }), trim: std(0xc7a05a, { metalness: 0.55, roughness: 0.45 }),
    eye: std(0x1a1410, { roughness: 0.6 }), cloak: std(cloak || tunic, { roughness: 0.94, side: THREE.DoubleSide }),
    white: std(0xe8e1d0, { roughness: 0.85 })
  };
  const root = new THREE.Group(), visual = new THREE.Group(); visual.scale.setScalar(scale); root.add(visual);
  // legs
  const legs = [];
  for (const sx of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(sx * 0.16, 0.86, 0); visual.add(g);
    g.add(mesh(bx(0.2, 0.48, 0.22), M.apron, 0, -0.25, 0));
    g.add(mesh(bx(0.22, 0.2, 0.32), M.leather, 0, -0.62, 0.05));
    legs.push(g);
  }
  // tunic body
  const body = mesh(new THREE.CylinderGeometry(0.32, 0.46, 0.86, 8), M.tunic, 0, 1.24, 0); body.scale.z = 0.72; visual.add(body);
  const skirt = mesh(new THREE.CylinderGeometry(0.42, 0.52, 0.46, 8), M.apron, 0, 0.84, 0); skirt.scale.z = 0.74; visual.add(skirt);
  visual.add(mesh(bx(0.64, 0.09, 0.42), M.leather, 0, 1.14, 0));
  visual.add(mesh(bx(0.12, 0.12, 0.05), M.trim, 0, 1.14, 0.2));
  if (hat === 'apron' || hat === 'none') visual.add(mesh(bx(0.36, 0.55, 0.06), M.apron, 0, 1.25, 0.23));
  // arms
  const arms = [];
  for (const sx of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(sx * 0.4, 1.58, 0); g.rotation.z = sx * 0.13; visual.add(g);
    g.add(mesh(bx(0.16, 0.36, 0.18), M.tunic, 0, -0.18, 0));
    const e = new THREE.Group(); e.position.set(0, -0.36, 0); g.add(e); e.rotation.x = -0.24;
    e.add(mesh(bx(0.145, 0.3, 0.16), M.skin, 0, -0.15, 0));
    e.add(mesh(new THREE.SphereGeometry(0.085, 6, 5), M.skin, 0, -0.32, 0.01));
    arms.push(g);
  }
  // head
  const head = new THREE.Group(); head.position.set(0, 1.86, 0); visual.add(head);
  const skull = mesh(new THREE.SphereGeometry(0.2, 10, 8), M.skin, 0, 0, 0.01); skull.scale.set(0.94, 1.07, 0.95); head.add(skull);
  head.add(mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.14, 7), M.skin, 0, -0.2, 0));
  for (const sx of [-1, 1]) {
    head.add(mesh(new THREE.SphereGeometry(0.022, 6, 5), M.eye, sx * 0.074, 0.015, 0.185));
    const cheek = mesh(new THREE.SphereGeometry(0.045, 6, 5), std(0xd98f75, { roughness: 0.85 }), sx * 0.1, -0.04, 0.165); cheek.castShadow = false; head.add(cheek);
  }
  head.add(mesh(bx(0.05, 0.08, 0.07), M.skin, 0, -0.03, 0.2));
  if (hat === 'hood') {
    const hood = mesh(new THREE.SphereGeometry(0.25, 10, 8, 0, TAU, 0, Math.PI * 0.72), M.tunic, 0, 0.045, -0.035); head.add(hood);
    const drape = mesh(new THREE.ConeGeometry(0.25, 0.42, 8, 1, true), M.tunic, 0, -0.2, -0.1); head.add(drape);
  } else if (hat === 'hat') {
    const brim = mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.045, 12), M.hair, 0, 0.11, 0); head.add(brim);
    const top = mesh(new THREE.CylinderGeometry(0.19, 0.23, 0.23, 10), M.hair, 0, 0.23, 0); head.add(top);
  } else if (hat === 'bun') {
    const cap = mesh(new THREE.SphereGeometry(0.22, 10, 7, 0, TAU, 0, Math.PI * 0.58), M.hair, 0, 0.03, -0.01); cap.rotation.x = -0.12; head.add(cap);
    head.add(mesh(new THREE.SphereGeometry(0.12, 8, 6), M.hair, 0, 0.13, -0.2));
  } else if (hat === 'long') {
    const cap = mesh(new THREE.SphereGeometry(0.225, 10, 7, 0, TAU, 0, Math.PI * 0.6), M.hair, 0, 0.025, -0.015); cap.rotation.x = -0.1; head.add(cap);
    head.add(mesh(bx(0.32, 0.34, 0.12), M.hair, 0, -0.08, -0.17));
  } else {
    const cap = mesh(new THREE.SphereGeometry(0.21, 10, 7, 0, TAU, 0, Math.PI * 0.55), M.hair, 0, 0.03, -0.01); head.add(cap);
  }
  if (cloak) {
    const cl = mesh(new THREE.PlaneGeometry(0.76, 1.15, 1, 3), M.cloak, 0, 1.25, -0.25); cl.rotation.x = 0.17; visual.add(cl);
    visual.add(mesh(bx(0.7, 0.14, 0.2), M.cloak, 0, 1.72, -0.1));
  }
  if (hat === 'hood') {
    // traveller's walking staff
    const staff = new THREE.Group(); staff.position.set(0.45, 1.12, 0.16); visual.add(staff);
    staff.add(mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.75, 6), M.leather, 0, 0.1, 0));
    const lantern = mesh(new THREE.OctahedronGeometry(0.1, 0), new THREE.MeshStandardMaterial({ color: 0xffd27a, emissive: 0xff9a3c, emissiveIntensity: 2.0, roughness: 0.3 }), 0, 1.02, 0.06);
    staff.add(lantern);
  }
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { root, visual, head, armL: arms[0], armR: arms[1], legL: legs[0], legR: legs[1], scale, height: 2.12 * scale };
}
