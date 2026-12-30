import * as THREE from '../vendor/three.module.min.js';

const matCache = new Map();
export function mat(color, rough = 0.82, metal = 0.0, extra = {}) {
  const key = `${color}|${rough}|${metal}|${JSON.stringify(extra)}`;
  if (!matCache.has(key)) {
    matCache.set(key, new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, flatShading: true, ...extra }));
  }
  return matCache.get(key);
}
export function glowMat(color, intensity = 1.6, extra = {}) {
  return new THREE.MeshStandardMaterial({ color: '#0a0f12', emissive: color, emissiveIntensity: intensity, roughness: 0.4, metalness: 0.2, ...extra });
}
function add(parent, geo, material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.set(sx, sy, sz);
  parent.add(m); return m;
}
function grp(parent, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }
function shadowAll(root, cast = true) {
  root.traverse(o => { if (o.isMesh) { o.castShadow = cast; o.receiveShadow = false; } });
  return root;
}
function roundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/* ------------------------------------------------------------------ */
/*  MJÖLNIR                                                           */
/* ------------------------------------------------------------------ */
export function createMjolnir() {
  const g = new THREE.Group();
  const silver = new THREE.MeshStandardMaterial({ color: '#aebbc2', roughness: 0.26, metalness: 0.95, flatShading: true });
  const darkSilver = new THREE.MeshStandardMaterial({ color: '#5d6971', roughness: 0.4, metalness: 0.9, flatShading: true });
  const gold = mat('#c9a354', 0.32, 0.9);
  const leather = mat('#4b2e1f', 0.95, 0.0);
  const leatherDark = mat('#2b1b15', 0.95, 0.0);
  const glow = new THREE.MeshStandardMaterial({ color: '#081018', emissive: '#66d6ff', emissiveIntensity: 1.4, roughness: 0.3, metalness: 0.4 });
  // handle
  add(g, new THREE.CylinderGeometry(0.046, 0.052, 0.66, 8), leather, 0, -0.12, 0);
  for (let i = 0; i < 5; i++) add(g, new THREE.TorusGeometry(0.054, 0.014, 5, 10), leatherDark, 0, -0.36 + i * 0.11, 0, Math.PI / 2);
  add(g, new THREE.CylinderGeometry(0.07, 0.062, 0.06, 8), gold, 0, 0.225, 0);
  add(g, new THREE.SphereGeometry(0.075, 8, 6), gold, 0, -0.47, 0);
  add(g, new THREE.TorusGeometry(0.075, 0.018, 5, 10), leatherDark, 0.07, -0.56, 0, 0.2, 0.3);
  // head
  const shape = roundedRectShape(0.78, 0.42, 0.065);
  const headGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.3, bevelEnabled: true, bevelSegments: 2, bevelSize: 0.055, bevelThickness: 0.055, curveSegments: 4 });
  headGeo.translate(0, 0, -0.15);
  const head = add(g, headGeo, silver, 0, 0.37, 0);
  // dark steel end caps + gold inlays
  for (const sx of [-1, 1]) {
    add(g, new THREE.BoxGeometry(0.07, 0.49, 0.385), darkSilver, sx * 0.39, 0.37, 0);
    add(g, new THREE.BoxGeometry(0.045, 0.4, 0.37), gold, sx * 0.335, 0.37, 0);
  }
  for (const sz of [-1, 1]) {
    add(g, new THREE.BoxGeometry(0.56, 0.035, 0.03), gold, 0, 0.545, sz * 0.2);
    add(g, new THREE.BoxGeometry(0.56, 0.035, 0.03), gold, 0, 0.195, sz * 0.2);
    add(g, new THREE.BoxGeometry(0.03, 0.23, 0.035), glow, -0.16, 0.37, sz * 0.215);
    add(g, new THREE.BoxGeometry(0.14, 0.03, 0.035), glow, -0.09, 0.44, sz * 0.215);
    add(g, new THREE.BoxGeometry(0.14, 0.03, 0.035), glow, -0.09, 0.30, sz * 0.215);
    add(g, new THREE.BoxGeometry(0.03, 0.23, 0.035), glow, 0.16, 0.37, sz * 0.215);
  }
  shadowAll(g);
  return { group: g, head, glowMat: glow, silverMat: silver, goldMat: gold };
}

/* ------------------------------------------------------------------ */
/*  THOR                                                              */
/* ------------------------------------------------------------------ */
export function createThor() {
  const root = new THREE.Group();
  const tilt = grp(root, 0, 1.08, 0);
  const body = grp(tilt, 0, -1.08, 0);
  const skin = mat('#d7a57d', 0.82);
  const steel = new THREE.MeshStandardMaterial({ color: '#3a4a59', roughness: 0.42, metalness: 0.82, flatShading: true });
  const steelLight = new THREE.MeshStandardMaterial({ color: '#73828e', roughness: 0.34, metalness: 0.88, flatShading: true });
  const leather = mat('#3b2a20', 0.95);
  const leatherLight = mat('#5b3e2a', 0.9);
  const gold = new THREE.MeshStandardMaterial({ color: '#c9a253', roughness: 0.32, metalness: 0.88, flatShading: true });
  const cloth = mat('#2d3138', 0.95);
  const boot = mat('#4b3425', 0.95);
  const hair = mat('#c39b55', 0.9);
  const capeTex = (() => {
    const c = document.createElement('canvas'); c.width = 128; c.height = 256;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#6d1a20'); g.addColorStop(0.55, '#7c1d24'); g.addColorStop(1, '#57141a');
    x.fillStyle = g; x.fillRect(0, 0, 128, 256);
    // woven folds
    for (let i = 0; i < 9; i++) {
      const fx = 10 + i * 13;
      const fg = x.createLinearGradient(fx - 6, 0, fx + 6, 0);
      fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(0.5, i % 2 ? 'rgba(0,0,0,.22)' : 'rgba(255,150,130,.08)'); fg.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = fg; x.fillRect(fx - 6, 0, 12, 256);
    }
    // gold hem
    x.strokeStyle = '#c9a253'; x.lineWidth = 5;
    x.beginPath(); x.moveTo(4, 0); x.lineTo(4, 250); x.lineTo(124, 250); x.lineTo(124, 0); x.stroke();
    x.strokeStyle = 'rgba(255,230,170,.45)'; x.lineWidth = 1.5;
    x.beginPath(); x.moveTo(10, 0); x.lineTo(10, 240); x.lineTo(118, 240); x.lineTo(118, 0); x.stroke();
    // elder-futhark style rune medallion
    x.save(); x.translate(64, 74); x.strokeStyle = '#d8b566'; x.lineWidth = 3.5; x.lineJoin = 'round';
    x.beginPath(); x.moveTo(0, -24); x.lineTo(0, 24); x.moveTo(0, -16); x.lineTo(15, -4); x.moveTo(0, -4); x.lineTo(-15, 8); x.moveTo(0, 8); x.lineTo(15, 20); x.stroke();
    x.restore();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  })();
  const capeMat = new THREE.MeshStandardMaterial({ map: capeTex, color: '#ffffff', roughness: 0.9, metalness: 0.0, side: THREE.DoubleSide, flatShading: false });

  // --- Pelvis & torso
  add(body, new THREE.BoxGeometry(0.44, 0.2, 0.3), leather, 0, 1.02, 0);
  add(body, new THREE.BoxGeometry(0.5, 0.09, 0.35), gold, 0, 1.1, 0);
  add(body, new THREE.BoxGeometry(0.15, 0.15, 0.05), gold, 0, 1.1, 0.18);
  add(body, new THREE.CylinderGeometry(0.44, 0.31, 0.64, 9), steel, 0, 1.44, 0, 0, 0, 0, 1, 1, 0.7);
  // chest plates & rune medallion
  add(body, new THREE.BoxGeometry(0.5, 0.2, 0.08), steelLight, 0, 1.57, 0.23, 0.18);
  add(body, new THREE.CylinderGeometry(0.075, 0.075, 0.045, 10), gold, 0, 1.5, 0.285, Math.PI / 2);
  add(body, new THREE.BoxGeometry(0.06, 0.5, 0.05), leather, 0.08, 1.46, 0.27, 0, 0, 0.55);
  // abdominal leather bands
  for (let i = 0; i < 3; i++) add(body, new THREE.BoxGeometry(0.38 - i * 0.02, 0.035, 0.06), gold, 0, 1.22 + i * 0.07, 0.2 - i * 0.015);

  // --- Head
  const head = grp(body, 0, 1.84, 0);
  add(head, new THREE.CylinderGeometry(0.1, 0.12, 0.16, 8), skin, 0, -0.04, 0);
  add(head, new THREE.SphereGeometry(0.175, 12, 10), skin, 0, 0.12, 0.01, 0, 0, 0, 0.94, 1.06, 0.98);
  // eyes
  add(head, new THREE.BoxGeometry(0.05, 0.022, 0.02), mat('#1c2430', 0.4), -0.065, 0.135, 0.165);
  add(head, new THREE.BoxGeometry(0.05, 0.022, 0.02), mat('#1c2430', 0.4), 0.065, 0.135, 0.165);
  // hair & beard
  add(head, new THREE.SphereGeometry(0.185, 10, 8), hair, 0, 0.16, -0.035, 0.2, 0, 0, 0.98, 1.0, 0.95);
  add(head, new THREE.BoxGeometry(0.3, 0.2, 0.16), hair, 0, -0.02, 0.11, 0.12);
  add(head, new THREE.ConeGeometry(0.17, 0.3, 7), hair, 0, -0.2, 0.12, 0.22, 0, 0, 1, 1, 0.72);
  for (const sx of [-1, 1]) {
    add(head, new THREE.CylinderGeometry(0.035, 0.028, 0.16, 6), hair, sx * 0.115, -0.24, 0.09, 0.25, 0, sx * 0.12);
    add(head, new THREE.BoxGeometry(0.06, 0.2, 0.1), hair, sx * 0.16, 0.06, 0.02);
  }
  // helmet
  const helmMat = new THREE.MeshStandardMaterial({ color: '#8795a0', roughness: 0.3, metalness: 0.9, flatShading: true });
  add(head, new THREE.SphereGeometry(0.2, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), helmMat, 0, 0.19, -0.01, 0, 0, 0, 1, 0.95, 1.03);
  add(head, new THREE.CylinderGeometry(0.205, 0.21, 0.06, 14), gold, 0, 0.215, -0.01);
  add(head, new THREE.BoxGeometry(0.035, 0.2, 0.05), gold, 0, 0.31, 0.18, -0.28);
  add(head, new THREE.BoxGeometry(0.05, 0.26, 0.14), helmMat, -0.19, 0.06, 0, 0, 0, 0.1);
  add(head, new THREE.BoxGeometry(0.05, 0.26, 0.14), helmMat, 0.19, 0.06, 0, 0, 0, -0.1);
  // wings
  for (const sx of [-1, 1]) {
    for (let w = 0; w < 3; w++) {
      add(head, new THREE.ConeGeometry(0.05, 0.34 - w * 0.06, 4), mat('#e6edf1', 0.5, 0.4), sx * (0.22 + w * 0.035), 0.33 + w * 0.06, -0.05 - w * 0.05, -0.5 - w * 0.25, 0, sx * (-0.65 - w * 0.3), 0.45, 1, 1);
    }
  }

  // --- Cape
  const capePivot = grp(body, 0, 1.7, -0.2);
  const capeGeo = new THREE.PlaneGeometry(0.96, 1.62, 8, 12);
  capeGeo.translate(0, -0.81, 0);
  // taper: gathered at the clasps, flaring toward the hem, slight backward bow
  {
    const p = capeGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const py = p.getY(i), t = -py / 1.62;
      p.setX(i, p.getX(i) * (0.72 + t * 0.42));
      p.setZ(i, -0.045 * Math.sin(t * Math.PI) - t * t * 0.06);
    }
    p.needsUpdate = true; capeGeo.computeVertexNormals();
  }
  const cape = new THREE.Mesh(capeGeo, capeMat);
  cape.castShadow = true;
  capePivot.add(cape);
  const capeBase = Float32Array.from(capeGeo.attributes.position.array);
  add(body, new THREE.BoxGeometry(1.0, 0.07, 0.08), gold, 0, 1.68, -0.19);

  // --- Arms
  function arm(side) {
    const sx = side === 'L' ? -1 : 1;
    const shoulder = grp(body, sx * 0.5, 1.6, 0);
    add(shoulder, new THREE.SphereGeometry(0.2, 9, 7), steelLight, 0, 0.02, 0, 0, 0, 0, 1.05, 0.75, 1.08);
    add(shoulder, new THREE.TorusGeometry(0.17, 0.025, 5, 12), gold, 0, 0.02, 0, Math.PI / 2, 0, 0);
    add(shoulder, new THREE.CylinderGeometry(0.115, 0.1, 0.4, 8), skin, 0, -0.22, 0);
    add(shoulder, new THREE.CylinderGeometry(0.135, 0.12, 0.16, 8), steel, 0, -0.13, 0);
    const elbow = grp(shoulder, 0, -0.43, 0);
    add(elbow, new THREE.SphereGeometry(0.105, 8, 6), steel, 0, 0, 0);
    add(elbow, new THREE.CylinderGeometry(0.1, 0.088, 0.34, 8), skin, 0, -0.19, 0);
    add(elbow, new THREE.CylinderGeometry(0.12, 0.108, 0.22, 8), leatherLight, 0, -0.24, 0);
    add(elbow, new THREE.TorusGeometry(0.115, 0.022, 5, 10), gold, 0, -0.14, 0, Math.PI / 2);
    const hand = grp(elbow, 0, -0.41, 0);
    add(hand, new THREE.SphereGeometry(0.105, 8, 6), skin, 0, 0, 0.01);
    return { shoulder, elbow, hand };
  }
  const armL = arm('L'), armR = arm('R');
  const hammerMount = grp(armR.hand, 0, -0.02, 0.05);
  hammerMount.rotation.x = Math.PI / 2;

  // --- Legs
  function leg(side) {
    const sx = side === 'L' ? -1 : 1;
    const hip = grp(body, sx * 0.19, 1.02, 0);
    add(hip, new THREE.CylinderGeometry(0.145, 0.125, 0.48, 8), cloth, 0, -0.24, 0);
    add(hip, new THREE.CylinderGeometry(0.15, 0.13, 0.2, 8), leather, 0, -0.14, 0);
    const knee = grp(hip, 0, -0.48, 0);
    add(knee, new THREE.SphereGeometry(0.125, 8, 6), steelLight, 0, 0, 0.02);
    add(knee, new THREE.CylinderGeometry(0.12, 0.1, 0.4, 8), leatherLight, 0, -0.21, 0);
    add(knee, new THREE.CylinderGeometry(0.13, 0.115, 0.2, 8), steel, 0, -0.24, 0.01);
    add(knee, new THREE.BoxGeometry(0.23, 0.16, 0.36), boot, 0, -0.45, 0.065);
    add(knee, new THREE.BoxGeometry(0.25, 0.05, 0.38), steel, 0, -0.5, 0.065);
    return { hip, knee };
  }
  const legL = leg('L'), legR = leg('R');

  shadowAll(root);
  return {
    root, tilt, body, head, cape, capePivot, capeBase,
    armL: armL.shoulder, armR: armR.shoulder, elbowL: armL.elbow, elbowR: armR.elbow,
    handL: armL.hand, handR: armR.hand, hammerMount,
    legL: legL.hip, legR: legR.hip, kneeL: legL.knee, kneeR: legR.knee,
    capeMat,
  };
}

export function animateCape(rig, time, strength, wind = 1) {
  const cape = rig.cape;
  if (!cape) return;
  const pos = cape.geometry.attributes.position;
  const base = rig.capeBase;
  const amp = 0.06 + strength * 0.2 * wind;
  for (let i = 0; i < pos.count; i++) {
    const bx = base[i * 3], by = base[i * 3 + 1];
    const t = -by / 1.62; // 0 at shoulders → 1 at bottom
    const wave = Math.sin(time * (2.6 + strength * 5) - t * 5.2) * amp * t * (0.5 + strength);
    const flutter = Math.sin(time * 7.3 + bx * 5 + t * 8) * 0.025 * t * strength;
    pos.setZ(i, -t * t * (0.22 + strength * 1.15) - Math.abs(wave) * 0.8 - 0.04);
    pos.setX(i, bx * (1 + t * 0.25 * strength) + flutter);
    pos.setY(i, by * (1 - t * 0.12 * strength) + Math.abs(wave) * 0.25 * t);
  }
  pos.needsUpdate = true;
  cape.geometry.computeVertexNormals();
}

/* ------------------------------------------------------------------ */
/*  NPCs                                                              */
/* ------------------------------------------------------------------ */
const NPC_PALETTES = [
  { tunic: '#3f5a50', trim: '#b98f4e', pants: '#3b332c', hair: '#6e4b2f', skin: '#d3a27b' },
  { tunic: '#5a4535', trim: '#c2a060', pants: '#2e3138', hair: '#2b2521', skin: '#c8956e' },
  { tunic: '#4e4a68', trim: '#d0b173', pants: '#35302d', hair: '#9a6b3a', skin: '#e0b18b' },
  { tunic: '#6a5140', trim: '#9e7a4c', pants: '#30332f', hair: '#c7a36a', skin: '#b98461' },
  { tunic: '#566062', trim: '#bca16e', pants: '#3a3028', hair: '#3a2a20', skin: '#d6a986' },
];

export function createNpcModel(kind = 'villager', seed = 0) {
  const pal = NPC_PALETTES[seed % NPC_PALETTES.length];
  const isElder = kind === 'elder', isPrisoner = kind === 'prisoner', isTraveler = kind === 'traveler' || kind === 'hungry';
  const root = new THREE.Group();
  const body = grp(root);
  const skin = mat(isElder ? '#d2b59c' : pal.skin, 0.85);
  const tunicM = mat(isElder ? '#50555f' : isPrisoner ? '#6b5d4d' : pal.tunic, 0.95);
  const trim = mat(isPrisoner ? '#8b7a64' : pal.trim, 0.7);
  const pants = mat(isPrisoner ? '#4d4339' : pal.pants, 0.95);
  const hairM = mat(isElder ? '#c8c6c2' : pal.hair, 0.9);
  // legs
  const legs = [];
  for (const sx of [-1, 1]) {
    const hip = grp(body, sx * 0.13, 0.86, 0);
    add(hip, new THREE.CylinderGeometry(0.095, 0.085, 0.46, 7), pants, 0, -0.23, 0);
    const knee = grp(hip, 0, -0.46, 0);
    add(knee, new THREE.CylinderGeometry(0.085, 0.075, 0.36, 7), pants, 0, -0.18, 0);
    add(knee, new THREE.BoxGeometry(0.17, 0.12, 0.28), mat('#3c2c20', 0.95), 0, -0.39, 0.05);
    legs.push({ hip, knee });
  }
  // robe / torso
  if (isElder) {
    add(body, new THREE.CylinderGeometry(0.26, 0.42, 1.15, 9), tunicM, 0, 0.56, 0);
    add(body, new THREE.CylinderGeometry(0.28, 0.27, 0.12, 9), trim, 0, 0.8, 0);
  } else {
    add(body, new THREE.CylinderGeometry(0.25, 0.28, 0.36, 8), tunicM, 0, 0.76, 0);
  }
  add(body, new THREE.CylinderGeometry(0.3, 0.24, 0.58, 8), tunicM, 0, 1.18, 0, 0, 0, 0, 1, 1, 0.72);
  add(body, new THREE.BoxGeometry(0.52, 0.07, 0.2), trim, 0, 0.93, 0.02);
  if (isTraveler) add(body, new THREE.BoxGeometry(0.42, 0.5, 0.26), mat('#4b3b2a', 0.95), 0, 1.24, -0.3);
  if (isElder) add(body, new THREE.CylinderGeometry(0.075, 0.075, 1.35, 6), mat('#6f5a3b', 0.9), 0.42, 0.82, 0.08, 0, 0, -0.06);
  // arms
  const arms = [];
  for (const sx of [-1, 1]) {
    const shoulder = grp(body, sx * 0.31, 1.4, 0);
    add(shoulder, new THREE.CylinderGeometry(0.085, 0.075, 0.34, 7), tunicM, 0, -0.17, 0);
    const elbow = grp(shoulder, 0, -0.34, 0);
    add(elbow, new THREE.CylinderGeometry(0.07, 0.06, 0.3, 7), isElder ? tunicM : skin, 0, -0.15, 0);
    add(elbow, new THREE.SphereGeometry(0.075, 7, 5), skin, 0, -0.33, 0);
    arms.push({ shoulder, elbow });
  }
  if (isElder) arms[1].elbow.rotation.x = -0.9;
  // head
  const head = grp(body, 0, 1.58, 0);
  add(head, new THREE.CylinderGeometry(0.075, 0.09, 0.12, 7), skin, 0, -0.04, 0);
  add(head, new THREE.SphereGeometry(0.155, 10, 8), skin, 0, 0.11, 0.01, 0, 0, 0, 0.94, 1.06, 0.96);
  add(head, new THREE.BoxGeometry(0.04, 0.02, 0.02), mat('#20242a', 0.4), -0.055, 0.125, 0.15);
  add(head, new THREE.BoxGeometry(0.04, 0.02, 0.02), mat('#20242a', 0.4), 0.055, 0.125, 0.15);
  if (isElder) {
    add(head, new THREE.SphereGeometry(0.2, 10, 8), tunicM, 0, 0.14, -0.03, 0.1, 0, 0, 1, 1.05, 1);
    add(head, new THREE.ConeGeometry(0.12, 0.28, 7), mat('#c8c6c2', 0.9), 0, -0.12, 0.11, 0.15, 0, 0, 1, 1, 0.7);
    add(head, new THREE.TorusGeometry(0.2, 0.03, 5, 12), trim, 0, 0.2, -0.02, Math.PI / 2);
  } else if (kind === 'prisoner') {
    add(head, new THREE.SphereGeometry(0.17, 9, 7), hairM, 0, 0.18, -0.04, 0.2, 0, 0, 1, 0.9, 1);
    add(head, new THREE.ConeGeometry(0.1, 0.22, 6), hairM, 0, -0.06, 0.1, 0.18, 0, 0, 1, 1, 0.7);
  } else {
    add(head, new THREE.SphereGeometry(0.17, 10, 8), hairM, 0, 0.18, -0.04, 0.15, 0, 0, 1, 0.95, 1);
    if (seed % 2 === 0) add(head, new THREE.CylinderGeometry(0.15, 0.23, 0.5, 8, 1, true, 0, Math.PI), hairM, 0, 0.04, -0.03, -0.15, 0, 0, 1, 1, 1.05).material.side = THREE.DoubleSide;
    else add(head, new THREE.CylinderGeometry(0.185, 0.2, 0.08, 10), mat('#7d6a4a', 0.9), 0, 0.2, 0);
  }
  if (kind === 'hungry') {
    arms[1].shoulder.rotation.x = -1.1; arms[1].elbow.rotation.x = -0.9;
    add(arms[1].elbow, new THREE.CylinderGeometry(0.1, 0.06, 0.08, 8), mat('#8b6b45', 0.9), 0, -0.37, 0.1, 0.6);
  }
  shadowAll(root);
  return { root, body, head, legL: legs[0].hip, legR: legs[1].hip, kneeL: legs[0].knee, kneeR: legs[1].knee, armL: arms[0].shoulder, armR: arms[1].shoulder, elbowL: arms[0].elbow, elbowR: arms[1].elbow, kind };
}

/* ------------------------------------------------------------------ */
/*  ENEMIES                                                           */
/* ------------------------------------------------------------------ */
export function createEnemyModel(type = 'raider') {
  const isArcher = type === 'archer', isBrute = type === 'brute';
  const scale = isBrute ? 1.36 : isArcher ? 0.98 : 1.08;
  const root = new THREE.Group();
  const tilt = grp(root, 0, 1.05 * scale, 0);
  const body = grp(tilt, 0, -1.05 * scale, 0);
  body.scale.setScalar(scale);
  const armor = new THREE.MeshStandardMaterial({ color: isArcher ? '#3d3a32' : '#33343a', roughness: 0.55, metalness: isBrute ? 0.72 : 0.55, flatShading: true });
  const armorLight = new THREE.MeshStandardMaterial({ color: isBrute ? '#5a5d64' : '#55565c', roughness: 0.48, metalness: 0.7, flatShading: true });
  const cloth = mat(isArcher ? '#3f4a38' : '#4b2a26', 0.95);
  const fur = mat(isBrute ? '#6a5a48' : '#4a3c30', 0.98);
  const skin = mat('#8f9b8c', 0.85);
  const leather = mat('#2f241d', 0.95);
  const eyeMat = glowMat(isBrute ? '#ff7b3a' : '#ffae55', 2.2);
  // legs
  const legs = [];
  for (const sx of [-1, 1]) {
    const hip = grp(body, sx * 0.2, 0.98, 0);
    add(hip, new THREE.CylinderGeometry(0.16, 0.14, 0.48, 7), leather, 0, -0.24, 0);
    add(hip, new THREE.CylinderGeometry(0.17, 0.15, 0.2, 7), armor, 0, -0.16, 0.01);
    const knee = grp(hip, 0, -0.48, 0);
    add(knee, new THREE.SphereGeometry(0.14, 7, 5), armorLight, 0, 0, 0.03);
    add(knee, new THREE.CylinderGeometry(0.14, 0.115, 0.4, 7), armor, 0, -0.21, 0);
    add(knee, new THREE.BoxGeometry(0.25, 0.16, 0.36), mat('#2a221c', 0.95), 0, -0.46, 0.06);
    legs.push({ hip, knee });
  }
  // torso
  add(body, new THREE.CylinderGeometry(0.33, 0.3, 0.24, 8), leather, 0, 0.98, 0);
  add(body, new THREE.CylinderGeometry(isBrute ? 0.52 : 0.43, isBrute ? 0.4 : 0.31, isBrute ? 0.72 : 0.64, 8), armor, 0, 1.42, 0, 0, 0, 0, 1, 1, 0.72);
  add(body, new THREE.BoxGeometry(0.48, 0.3, 0.08), armorLight, 0, 1.56, 0.25, 0.12);
  add(body, new THREE.BoxGeometry(0.62, 0.1, 0.5), mat('#c9a354', 0.4, 0.8), 0, 1.08, 0);
  add(body, new THREE.TorusGeometry(0.36, 0.11, 6, 12), fur, 0, 1.72, -0.02, Math.PI / 2, 0, 0, 1, 0.8, 1);
  if (isArcher) add(body, new THREE.BoxGeometry(0.5, 0.55, 0.25), mat('#4d5a3e', 0.95), 0, 1.45, -0.24);
  // head
  const head = grp(body, 0, 1.87, 0);
  add(head, new THREE.CylinderGeometry(0.11, 0.13, 0.14, 7), skin, 0, -0.03, 0);
  add(head, new THREE.SphereGeometry(0.19, 10, 8), skin, 0, 0.13, 0.01, 0, 0, 0, 0.95, 1.05, 0.98);
  add(head, new THREE.BoxGeometry(0.065, 0.03, 0.03), eyeMat, -0.07, 0.15, 0.175);
  add(head, new THREE.BoxGeometry(0.065, 0.03, 0.03), eyeMat, 0.07, 0.15, 0.175);
  add(head, new THREE.BoxGeometry(0.2, 0.055, 0.06), fur, 0, 0.02, 0.15, 0.1);
  if (isArcher) {
    add(head, new THREE.SphereGeometry(0.22, 9, 7), mat('#4a573e', 0.95), 0, 0.16, -0.04, 0.15, 0, 0, 1, 1.1, 1.04);
    add(head, new THREE.ConeGeometry(0.17, 0.34, 7), mat('#4a573e', 0.95), 0, 0.3, -0.12, -0.5);
    add(head, new THREE.TorusGeometry(0.215, 0.035, 5, 12), mat('#b18a4c', 0.7), 0, 0.19, -0.02, Math.PI / 2);
  } else {
    add(head, new THREE.SphereGeometry(0.215, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.6), armorLight, 0, 0.17, 0);
    add(head, new THREE.CylinderGeometry(0.215, 0.22, 0.07, 10), mat('#8a6a36', 0.5, 0.7), 0, 0.19, 0);
    add(head, new THREE.BoxGeometry(0.06, 0.24, 0.16), armor, 0, 0.05, 0.16, -0.05);
    for (const sx of [-1, 1]) {
      add(head, new THREE.ConeGeometry(0.06, 0.32, 6), mat('#d6c9a8', 0.6), sx * 0.24, 0.33, 0, 0, 0, sx * -0.85);
    }
  }
  if (isBrute) for (const sx of [-1, 1]) add(head, new THREE.ConeGeometry(0.08, 0.5, 6), mat('#2c2622', 0.7), sx * 0.26, 0.46, 0, 0, 0, sx * -0.6);
  // arms
  const arms = [];
  for (const sx of [-1, 1]) {
    const shoulder = grp(body, sx * (isBrute ? 0.56 : 0.5), 1.62, 0);
    add(shoulder, new THREE.SphereGeometry(isBrute ? 0.28 : 0.22, 8, 6), armorLight, 0, 0.02, 0, 0, 0, 0, 1.05, 0.8, 1.05);
    if (isBrute) add(shoulder, new THREE.ConeGeometry(0.09, 0.34, 6), armor, sx * 0.1, 0.26, 0, 0, 0, sx * -0.5);
    add(shoulder, new THREE.CylinderGeometry(0.13, 0.115, 0.38, 7), isArcher ? cloth : skin, 0, -0.21, 0);
    const elbow = grp(shoulder, 0, -0.4, 0);
    add(elbow, new THREE.SphereGeometry(0.12, 7, 5), armor, 0, 0, 0);
    add(elbow, new THREE.CylinderGeometry(0.115, 0.1, 0.36, 7), isArcher ? leather : armor, 0, -0.19, 0);
    add(elbow, new THREE.SphereGeometry(0.115, 7, 5), skin, 0, -0.4, 0);
    arms.push({ shoulder, elbow });
  }
  // weapon: right hand
  const weaponMount = grp(arms[1].elbow, 0, -0.4, 0.04);
  if (isArcher) {
    // bow in left hand
    const bow = grp(arms[0].elbow, 0, -0.4, 0.06);
    const arc = new THREE.TorusGeometry(0.48, 0.03, 5, 12, Math.PI * 0.82);
    add(bow, arc, mat('#6b4b2e', 0.8), 0, 0, 0, 0, 0, Math.PI * 0.09);
    const stringMat = mat('#d8d2c0', 0.8);
    add(bow, new THREE.BoxGeometry(0.012, 0.86, 0.012), stringMat, -0.1, 0, 0);
    add(arms[1].elbow, new THREE.CylinderGeometry(0.02, 0.02, 0.7, 5), mat('#58422c', 0.9), 0, 0.2, -0.18, 0.25);
    arms[0].elbow.userData.bow = bow;
  } else if (isBrute) {
    add(weaponMount, new THREE.CylinderGeometry(0.07, 0.08, 2.1, 7), mat('#4e3726', 0.95), 0, 0.55, 0, Math.PI / 2 - 0.2);
    add(weaponMount, new THREE.CylinderGeometry(0.32, 0.36, 0.95, 7), mat('#4b4e55', 0.7, 0.5), 0, 1.42, 0.55, Math.PI / 2 - 0.2, 0, 0, 1, 1, 0.8);
    add(weaponMount, new THREE.CylinderGeometry(0.1, 0.1, 0.1, 8), mat('#c9a354', 0.4, 0.8), 0, 0.95, 0.2, Math.PI / 2);
  } else {
    add(weaponMount, new THREE.CylinderGeometry(0.038, 0.045, 0.95, 6), mat('#5d4229', 0.9), 0, 0, 0.38, Math.PI / 2);
    const blade = add(weaponMount, new THREE.BoxGeometry(0.05, 0.36, 0.3), mat('#8c989d', 0.35, 0.85), 0, 0.0, 0.88);
    add(weaponMount, new THREE.BoxGeometry(0.06, 0.26, 0.12), mat('#8c989d', 0.35, 0.85), 0, 0.1, 0.8, 0.4);
  }
  // round shield: left forearm (raider & brute have no shield except raider)
  let shield = null;
  if (!isArcher) {
    shield = grp(arms[0].elbow, -0.05, -0.22, 0.16);
    shield.rotation.set(0.15, 0.3, 0);
    add(shield, new THREE.CylinderGeometry(0.44, 0.44, 0.075, 14), mat(isBrute ? '#3c3940' : '#5d2a28', 0.8), 0, 0, 0, Math.PI / 2);
    add(shield, new THREE.TorusGeometry(0.44, 0.045, 6, 16), armorLight, 0, 0, 0.04);
    add(shield, new THREE.SphereGeometry(0.12, 8, 6), mat('#9aa5aa', 0.4, 0.8), 0, 0, 0.07, 0, 0, 0, 1, 1, 0.55);
    shield.userData.isShield = true;
  }
  // hit flash support
  const flashParts = [];
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; flashParts.push(o); } });
  return {
    root, tilt, body, head,
    legL: legs[0].hip, legR: legs[1].hip, kneeL: legs[0].knee, kneeR: legs[1].knee,
    armL: arms[0].shoulder, armR: arms[1].shoulder, elbowL: arms[0].elbow, elbowR: arms[1].elbow,
    shield, weaponMount, eyeMat, type, scale, flashParts,
  };
}

export function createArrow() {
  const g = new THREE.Group();
  add(g, new THREE.CylinderGeometry(0.022, 0.022, 0.85, 5), mat('#6b5033', 0.9), 0, 0, 0, Math.PI / 2);
  add(g, new THREE.ConeGeometry(0.055, 0.16, 5), mat('#bfc8cc', 0.4, 0.7), 0, 0, 0.5, Math.PI / 2);
  add(g, new THREE.BoxGeometry(0.16, 0.01, 0.16), mat('#d8d2c8', 0.9), 0, 0, -0.35);
  return g;
}

/* ------------------------------------------------------------------ */
/*  BOSS — SKÖLL                                                      */
/* ------------------------------------------------------------------ */
export function createBossModel() {
  const root = new THREE.Group();
  const tilt = grp(root, 0, 2.5, 0);
  const body = grp(tilt, 0, -2.5, 0);
  const skin = new THREE.MeshStandardMaterial({ color: '#3e5864', roughness: 0.82, flatShading: true });
  const skinDark = new THREE.MeshStandardMaterial({ color: '#273c47', roughness: 0.88, flatShading: true });
  const iron = new THREE.MeshStandardMaterial({ color: '#3a3b42', roughness: 0.5, metalness: 0.75, flatShading: true });
  const ironLight = new THREE.MeshStandardMaterial({ color: '#65666f', roughness: 0.42, metalness: 0.8, flatShading: true });
  const bone = mat('#d4c9ac', 0.75);
  const gold = mat('#b88e44', 0.38, 0.85);
  const fur = mat('#564739', 0.98);
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#1a0c04', emissive: '#ffb347', emissiveIntensity: 3.2, roughness: 0.4 });
  // legs
  const legs = [];
  for (const sx of [-1, 1]) {
    const hip = grp(body, sx * 0.6, 2.45, 0);
    add(hip, new THREE.CylinderGeometry(0.44, 0.38, 1.25, 8), skinDark, 0, -0.62, 0);
    add(hip, new THREE.CylinderGeometry(0.5, 0.46, 0.42, 8), iron, 0, -0.36, 0.02);
    const knee = grp(hip, 0, -1.24, 0);
    add(knee, new THREE.SphereGeometry(0.38, 8, 6), ironLight, 0, 0, 0.08);
    add(knee, new THREE.CylinderGeometry(0.37, 0.3, 1.02, 8), iron, 0, -0.52, 0);
    add(knee, new THREE.BoxGeometry(0.62, 0.34, 0.95), fur, 0, -1.08, 0.16);
    add(knee, new THREE.ConeGeometry(0.1, 0.3, 5), bone, -0.2, -1.05, 0.6, Math.PI / 2);
    add(knee, new THREE.ConeGeometry(0.1, 0.3, 5), bone, 0.2, -1.05, 0.6, Math.PI / 2);
    legs.push({ hip, knee });
  }
  // torso
  add(body, new THREE.CylinderGeometry(0.92, 0.78, 0.55, 9), fur, 0, 2.6, 0);
  add(body, new THREE.CylinderGeometry(1.32, 0.88, 1.92, 9), skin, 0, 3.55, 0, 0, 0, 0, 1, 1, 0.72);
  add(body, new THREE.BoxGeometry(1.45, 0.95, 0.24), iron, 0, 3.8, 0.66, 0.06);
  add(body, new THREE.BoxGeometry(0.42, 1.3, 0.26), gold, 0, 3.82, 0.7, 0.06);
  add(body, new THREE.TorusGeometry(0.96, 0.13, 6, 14), iron, 0, 2.86, 0, Math.PI / 2, 0, 0, 1, 0.85, 1);
  add(body, new THREE.TorusGeometry(1.18, 0.28, 7, 14), fur, 0, 4.35, -0.02, Math.PI / 2, 0, 0, 1, 0.85, 1);
  add(body, new THREE.SphereGeometry(0.35, 8, 6), bone, 0, 2.92, 0.72, 0, 0, 0, 0.85, 1.05, 0.6);
  // head
  const head = grp(body, 0, 4.72, 0.06);
  add(head, new THREE.CylinderGeometry(0.36, 0.44, 0.34, 8), skinDark, 0, -0.14, 0);
  add(head, new THREE.SphereGeometry(0.46, 12, 9), skin, 0, 0.22, 0.02, 0, 0, 0, 0.95, 1.05, 0.95);
  add(head, new THREE.BoxGeometry(0.5, 0.16, 0.35), skinDark, 0, -0.02, 0.26);
  add(head, new THREE.SphereGeometry(0.085, 8, 6), eyeMat, -0.17, 0.26, 0.4);
  add(head, new THREE.SphereGeometry(0.085, 8, 6), eyeMat, 0.17, 0.26, 0.4);
  add(head, new THREE.ConeGeometry(0.08, 0.3, 6), bone, -0.22, -0.08, 0.42, -0.3);
  add(head, new THREE.ConeGeometry(0.08, 0.3, 6), bone, 0.22, -0.08, 0.42, -0.3);
  // crown & horns
  add(head, new THREE.CylinderGeometry(0.48, 0.5, 0.16, 12), iron, 0, 0.5, 0);
  add(head, new THREE.TorusGeometry(0.48, 0.055, 6, 14), gold, 0, 0.58, 0, Math.PI / 2);
  for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45; add(head, new THREE.ConeGeometry(0.07, 0.34, 5), gold, Math.sin(a) * 0.48, 0.72, Math.cos(a) * 0.48, 0, 0, -a * 0.5); }
  for (const sx of [-1, 1]) {
    add(head, new THREE.ConeGeometry(0.17, 0.95, 7), bone, sx * 0.6, 0.62, 0, 0, 0, sx * -0.9);
    add(head, new THREE.ConeGeometry(0.11, 0.62, 7), bone, sx * 0.86, 0.9, 0, 0, 0, sx * -0.35);
  }
  // arms
  const arms = [];
  for (const sx of [-1, 1]) {
    const shoulder = grp(body, sx * 1.36, 4.22, 0);
    add(shoulder, new THREE.SphereGeometry(0.62, 9, 7), ironLight, 0, 0.04, 0, 0, 0, 0, 1.08, 0.86, 1.08);
    add(shoulder, new THREE.TorusGeometry(0.56, 0.09, 6, 12), gold, 0, 0.04, 0, Math.PI / 2);
    for (let s = 0; s < 3; s++) add(shoulder, new THREE.ConeGeometry(0.14, 0.62 + s * 0.12, 6), iron, sx * (0.2 + s * 0.2), 0.42, -0.15 + s * 0.16, -0.2, 0, sx * -0.55);
    add(shoulder, new THREE.CylinderGeometry(0.38, 0.33, 1.2, 8), skin, 0, -0.66, 0);
    add(shoulder, new THREE.CylinderGeometry(0.42, 0.38, 0.5, 8), iron, 0, -0.48, 0);
    const elbow = grp(shoulder, 0, -1.28, 0);
    add(elbow, new THREE.SphereGeometry(0.36, 8, 6), iron, 0, 0, 0);
    add(elbow, new THREE.CylinderGeometry(0.34, 0.3, 1.1, 8), skinDark, 0, -0.56, 0);
    add(elbow, new THREE.CylinderGeometry(0.38, 0.34, 0.5, 8), iron, 0, -0.72, 0);
    add(elbow, new THREE.SphereGeometry(0.36, 8, 6), skin, 0, -1.2, 0.02);
    arms.push({ shoulder, elbow });
  }
  // club in right hand
  const clubMount = grp(arms[1].elbow, 0, -1.2, 0.06);
  add(clubMount, new THREE.CylinderGeometry(0.13, 0.17, 3.3, 8), mat('#4c3423', 0.95), 0, 0.45, 1.2, Math.PI / 2 - 0.15);
  add(clubMount, new THREE.CylinderGeometry(0.56, 0.46, 1.45, 9), mat('#444952', 0.72, 0.45), 0, 0.95, 2.72, Math.PI / 2 - 0.15);
  for (let i = 0; i < 3; i++) add(clubMount, new THREE.TorusGeometry(0.55, 0.07, 6, 12), ironLight, 0, 0.75 + i * 0.24, 2.53 + i * 0.2, Math.PI / 2 - 0.15);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; add(clubMount, new THREE.ConeGeometry(0.12, 0.42, 5), bone, Math.sin(a) * 0.72, 0.95 + Math.sin(a) * 0.0, 2.72 + Math.cos(a) * 0.5, Math.cos(a) * 1.1, 0, -Math.sin(a) * 1.1); }
  root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return {
    root, tilt, body, head, legL: legs[0].hip, legR: legs[1].hip, kneeL: legs[0].knee, kneeR: legs[1].knee,
    armL: arms[0].shoulder, armR: arms[1].shoulder, elbowL: arms[0].elbow, elbowR: arms[1].elbow,
    clubMount, eyeMat,
  };
}
