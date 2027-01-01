import * as THREE from '../vendor/three.module.min.js';

const matCache = new Map();
export function mat(color, rough = 0.82, metal = 0.0, extra = {}) {
  const key = `${color}|${rough}|${metal}|${JSON.stringify(extra)}`;
  if (!matCache.has(key)) {
    matCache.set(key, new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, flatShading: true, ...extra }));
  }
  return matCache.get(key);
}
const smoothCache = new Map();
export function smat(color, rough = 0.82, metal = 0.0, extra = {}) {
  const key = `${color}|${rough}|${metal}|${JSON.stringify(extra)}`;
  if (!smoothCache.has(key)) {
    smoothCache.set(key, new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra }));
  }
  return smoothCache.get(key);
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
/* Smooth organic limb: pivots at its top (y = 0) and tapers down to -len. */
function limb(parent, rTop, rBottom, len, material, x = 0, y = 0, z = 0, sx = 1, sz = 1, radial = 12) {
  const rb = Math.min(rBottom, len * 0.48), rt = Math.min(rTop, len * 0.48);
  const pts = [
    new THREE.Vector2(0.001, -len),
    new THREE.Vector2(rb * 0.58, -len + rb * 0.16),
    new THREE.Vector2(rb, -len + rb * 0.48),
    new THREE.Vector2((rt + rb) * 0.51, -len * 0.5),
    new THREE.Vector2(rt, -rt * 0.55),
    new THREE.Vector2(rt * 0.8, -rt * 0.14),
    new THREE.Vector2(0.001, 0),
  ];
  const geo = new THREE.LatheGeometry(pts, radial);
  return add(parent, geo, material, x, y, z, 0, 0, 0, sx, 1, sz);
}
/* Smooth lathe from [radius, y] pairs ordered bottom → top. */
function profile(parent, pts, material, x = 0, y = 0, z = 0, sx = 1, sz = 1, radial = 16) {
  const geo = new THREE.LatheGeometry(pts.map(([r, py]) => new THREE.Vector2(Math.max(0.001, r), py)), radial);
  return add(parent, geo, material, x, y, z, 0, 0, 0, sx, 1, sz);
}
function orb(parent, r, material, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, ws = 16, hs = 12) {
  return add(parent, new THREE.SphereGeometry(r, ws, hs), material, x, y, z, 0, 0, 0, sx, sy, sz);
}
function cap(parent, r, len, material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, radial = 10) {
  return add(parent, new THREE.CapsuleGeometry(r, Math.max(0.005, len), 5, radial), material, x, y, z, rx, ry, rz, sx, sy, sz);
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

/* Realistic facial features shared by the humanoid characters. */
function addEyes(parent, { y = 0.13, z = 0.138, spacing = 0.06, color = '#33414d', brow = null, size = 1 } = {}) {
  const white = smat('#e6ddcf', 0.45), iris = smat(color, 0.3), pupil = smat('#0b0e11', 0.22);
  // Eyelids sit slightly recessed into the brow ridge, giving a calmer, less bulging gaze.
  for (const sx of [-1, 1]) {
    orb(parent, 0.026 * size, white, sx * spacing, y, z, 0.92, 0.64, 0.36, 12, 8);
    orb(parent, 0.0145 * size, iris, sx * spacing, y - 0.001 * size, z + 0.008 * size, 0.95, 0.95, 0.42, 12, 8);
    orb(parent, 0.007 * size, pupil, sx * spacing, y - 0.001 * size, z + 0.014 * size, 1, 1, 0.4, 8, 6);
    // upper lid and brow
    cap(parent, 0.009 * size, 0.038 * size, white, sx * spacing, y + 0.019 * size, z + 0.004, 0, 0, sx * 0.05, 1, 0.75, 0.9, 6);
    if (brow) cap(parent, 0.0105 * size, 0.062 * size, brow, sx * spacing, y + 0.034 * size, z + 0.007, 0, 0, sx * -0.12, 1, 1, 0.62, 6);
  }
}
function addNose(parent, skin, { y = 0.085, z = 0.15, size = 1 } = {}) {
  // Soft bridge and rounded tip instead of a sharp cone.
  cap(parent, 0.015 * size, 0.055 * size, skin, 0, y + 0.012 * size, z - 0.004 * size, -0.28, 0, 0, 1, 0.9, 0.95, 8);
  orb(parent, 0.028 * size, skin, 0, y - 0.022 * size, z + 0.005 * size, 0.95, 0.82, 0.88, 12, 8);
  for (const sx of [-1, 1]) orb(parent, 0.014 * size, skin, sx * 0.017 * size, y - 0.027 * size, z + 0.0 * size, 0.9, 0.75, 0.8, 8, 6);
}
function addEars(parent, skin, { y = 0.105, x = 0.158, z = 0, size = 1 } = {}) {
  for (const sx of [-1, 1]) orb(parent, 0.036 * size, skin, sx * x, y, z, 0.5, 0.95, 0.72, 10, 8);
}
function addMouth(parent, { y = 0.032, z = 0.146, width = 0.062, color = '#6e4038' } = {}) {
  add(parent, new THREE.BoxGeometry(width, 0.009, 0.014), smat(color, 0.7), 0, y, z);
}
function addFingers(parent, material, { y = -0.02, z = 0.02, scale = 1, side = 1 } = {}) {
  for (let i = 0; i < 4; i++) {
    cap(parent, 0.018 * scale, 0.038 * scale, material, (-0.03 + i * 0.02) * side * scale, y - 0.008 * scale, z, 0.18, 0, (-0.08 + i * 0.05) * side, 1, 1, 1, 6);
  }
  cap(parent, 0.019 * scale, 0.036 * scale, material, -0.05 * side * scale, y + 0.008 * scale, z + 0.012 * scale, 0.2, 0, side * 0.72, 1, 1, 1, 6);
}

/* ------------------------------------------------------------------ */
/*  MJÖLNIR                                                           */
/* ------------------------------------------------------------------ */
export function createMjolnir() {
  const g = new THREE.Group();
  const silver = new THREE.MeshStandardMaterial({ color: '#aebbc2', roughness: 0.26, metalness: 0.95, flatShading: false });
  const darkSilver = new THREE.MeshStandardMaterial({ color: '#5d6971', roughness: 0.4, metalness: 0.9, flatShading: false });
  const gold = smat('#c9a354', 0.32, 0.9);
  const leather = smat('#4b2e1f', 0.95, 0.0);
  const leatherDark = smat('#2b1b15', 0.95, 0.0);
  const glow = new THREE.MeshStandardMaterial({ color: '#081018', emissive: '#66d6ff', emissiveIntensity: 1.4, roughness: 0.3, metalness: 0.4 });
  // handle
  add(g, new THREE.CylinderGeometry(0.046, 0.052, 0.66, 12), leather, 0, -0.12, 0);
  for (let i = 0; i < 5; i++) add(g, new THREE.TorusGeometry(0.054, 0.014, 6, 14), leatherDark, 0, -0.36 + i * 0.11, 0, Math.PI / 2);
  add(g, new THREE.CylinderGeometry(0.07, 0.062, 0.06, 12), gold, 0, 0.225, 0);
  orb(g, 0.075, gold, 0, -0.47, 0, 1, 1, 1, 12, 8);
  add(g, new THREE.TorusGeometry(0.075, 0.018, 6, 14), leatherDark, 0.07, -0.56, 0, 0.2, 0.3);
  // head
  const shape = roundedRectShape(0.78, 0.42, 0.065);
  const headGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.3, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.055, bevelThickness: 0.055, curveSegments: 6 });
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
  const skin = smat('#d8a47d', 0.72);
  const skinShade = smat('#c28e69', 0.78);
  const steel = smat('#4f6577', 0.44, 0.68);
  const steelDark = smat('#334656', 0.48, 0.6);
  const steelLight = smat('#a8b7c1', 0.34, 0.74);
  const leather = smat('#3a2a21', 0.9);
  const leatherLight = smat('#5c402c', 0.86);
  const gold = smat('#c9a253', 0.3, 0.9);
  const cloth = smat('#2c3037', 0.95);
  const boot = smat('#493325', 0.92);
  const hair = smat('#c59c58', 0.86);
  const hairDark = smat('#9e7a41', 0.88);
  const capeTex = (() => {
    const c = document.createElement('canvas'); c.width = 128; c.height = 256;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#6d1a20'); g.addColorStop(0.55, '#7c1d24'); g.addColorStop(1, '#57141a');
    x.fillStyle = g; x.fillRect(0, 0, 128, 256);
    for (let i = 0; i < 9; i++) {
      const fx = 10 + i * 13;
      const fg = x.createLinearGradient(fx - 6, 0, fx + 6, 0);
      fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(0.5, i % 2 ? 'rgba(0,0,0,.22)' : 'rgba(255,150,130,.08)'); fg.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = fg; x.fillRect(fx - 6, 0, 12, 256);
    }
    x.strokeStyle = '#c9a253'; x.lineWidth = 5;
    x.beginPath(); x.moveTo(4, 0); x.lineTo(4, 250); x.lineTo(124, 250); x.lineTo(124, 0); x.stroke();
    x.strokeStyle = 'rgba(255,230,170,.45)'; x.lineWidth = 1.5;
    x.beginPath(); x.moveTo(10, 0); x.lineTo(10, 240); x.lineTo(118, 240); x.lineTo(118, 0); x.stroke();
    x.save(); x.translate(64, 74); x.strokeStyle = '#d8b566'; x.lineWidth = 3.5; x.lineJoin = 'round';
    x.beginPath(); x.moveTo(0, -24); x.lineTo(0, 24); x.moveTo(0, -16); x.lineTo(15, -4); x.moveTo(0, -4); x.lineTo(-15, 8); x.moveTo(0, 8); x.lineTo(15, 20); x.stroke();
    x.restore();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  })();
  const capeMat = new THREE.MeshStandardMaterial({ map: capeTex, color: '#ffffff', roughness: 0.9, metalness: 0.0, side: THREE.DoubleSide });

  // --- Hips & sculpted torso (broad chest, tapered waist)
  profile(body, [[0.25, 0.92], [0.29, 1.0], [0.275, 1.08], [0.3, 1.18], [0.37, 1.38], [0.425, 1.54], [0.41, 1.63], [0.32, 1.69], [0.17, 1.73]], steel, 0, 0, 0, 1, 0.68, 20);
  // under-tunic and belt
  profile(body, [[0.27, 0.9], [0.285, 0.96], [0.25, 1.0]], leather, 0, 0, 0, 1, 0.7, 18);
  add(body, new THREE.TorusGeometry(0.275, 0.032, 8, 20), leatherLight, 0, 1.0, 0, Math.PI / 2, 0, 0, 1, 0.68, 1);
  add(body, new THREE.CylinderGeometry(0.295, 0.3, 0.075, 20), leather, 0, 1.045, 0, 0, 0, 0, 1, 1, 0.69);
  add(body, new THREE.BoxGeometry(0.14, 0.12, 0.055), gold, 0, 1.045, 0.2);
  orb(body, 0.036, smat('#7fd8ff', 0.25, 0.3, { emissive: '#3fb5e0', emissiveIntensity: 0.8 }), 0, 1.045, 0.235, 0.9, 0.9, 0.5, 10, 8);
  // pectoral armour plates with a raised gold border
  for (const sx of [-1, 1]) {
    orb(body, 0.21, steelLight, sx * 0.16, 1.535, 0.19, 0.94, 0.56, 0.24, 16, 10);
    add(body, new THREE.TorusGeometry(0.19, 0.016, 6, 16, Math.PI), gold, sx * 0.16, 1.555, 0.232, 0.2, 0, 0, 1, 0.58, 0.7);
  }
  // abdominal scale bands
  for (let i = 0; i < 3; i++) {
    add(body, new THREE.TorusGeometry(0.31 + i * 0.025, 0.018, 6, 18, Math.PI), steelDark, 0, 1.16 + i * 0.09, 0.145 - i * 0.012, 0.22, 0, 0, 1, 1, 0.62);
  }
  // chest medallion and leather strap
  add(body, new THREE.TorusGeometry(0.085, 0.022, 8, 18), gold, 0, 1.55, 0.275, 0, 0, 0);
  orb(body, 0.067, smat('#6f7d86', 0.35, 0.85), 0, 1.55, 0.282, 1, 1, 0.42, 14, 10);
  add(body, new THREE.CylinderGeometry(0.024, 0.024, 0.72, 8), leather, -0.02, 1.43, 0.255, 0, 0, 0.64);
  // shoulder cape clasps
  for (const sx of [-1, 1]) orb(body, 0.05, gold, sx * 0.36, 1.65, 0.18, 1, 1, 0.6, 12, 8);

  // --- Head
  const head = grp(body, 0, 1.84, 0);
  limb(head, 0.105, 0.12, 0.18, skinShade, 0, 0.03, 0, 1, 0.95, 12);
  orb(head, 0.168, skin, 0, 0.12, 0.015, 0.92, 1.08, 0.96, 22, 16);
  orb(head, 0.1, skin, 0, 0.035, 0.075, 1.08, 0.78, 0.92, 16, 12); // jaw
  orb(head, 0.06, skin, -0.085, 0.09, 0.09, 0.85, 0.8, 0.8, 12, 8); // cheeks
  orb(head, 0.06, skin, 0.085, 0.09, 0.09, 0.85, 0.8, 0.8, 12, 8);
  addNose(head, skin, { y: 0.094, z: 0.153, size: 0.98 });
  addEyes(head, { y: 0.133, z: 0.159, spacing: 0.061, color: '#4c8fb2', brow: hairDark, size: 0.88 });
  addEars(head, skin, { y: 0.11, x: 0.16, size: 1.05 });
  addMouth(head, { y: 0.035, z: 0.158, width: 0.043, color: '#7c463b' });
  // hair, beard and braids
  orb(head, 0.176, hair, 0, 0.17, -0.035, 1.0, 0.98, 0.96, 18, 12);
  orb(head, 0.094, hair, -0.132, 0.065, 0.025, 0.56, 1.28, 0.74, 12, 10);
  orb(head, 0.094, hair, 0.132, 0.065, 0.025, 0.56, 1.28, 0.74, 12, 10);
  // full beard sculpted in overlapping masses
  orb(head, 0.098, hair, 0, 0.012, 0.094, 1.12, 0.84, 0.52, 16, 10);
  orb(head, 0.074, hair, 0, -0.072, 0.11, 1.18, 0.95, 0.62, 14, 10);
  orb(head, 0.036, hair, 0, -0.135, 0.122, 1.1, 1.25, 0.6, 12, 8);
  // moustache follows the jaw instead of crossing the cheeks
  for (const sx of [-1, 1]) cap(head, 0.0135, 0.048, hair, sx * 0.03, 0.054, 0.151, 0.18, 0, sx * 0.58, 1, 1, 0.68, 8);
  cap(head, 0.025, 0.085, hair, -0.112, -0.135, 0.086, 0.2, 0, 0.16, 0.9, 1, 0.86, 8);
  cap(head, 0.025, 0.085, hair, 0.112, -0.135, 0.086, 0.2, 0, -0.16, 0.9, 1, 0.86, 8);
  add(head, new THREE.TorusGeometry(0.028, 0.011, 6, 12), gold, -0.122, -0.195, 0.098, Math.PI / 2);
  add(head, new THREE.TorusGeometry(0.028, 0.011, 6, 12), gold, 0.122, -0.195, 0.098, Math.PI / 2);
  // winged helmet
  const helmMat = smat('#9eacb6', 0.3, 0.82);
  add(head, new THREE.SphereGeometry(0.196, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), helmMat, 0, 0.19, -0.012, 0, 0, 0, 1, 0.98, 1.04);
  add(head, new THREE.CylinderGeometry(0.202, 0.207, 0.045, 22), gold, 0, 0.222, -0.012, 0, 0, 0, 1, 1, 1.03);
  add(head, new THREE.BoxGeometry(0.032, 0.18, 0.045), gold, 0, 0.315, 0.176, -0.26);
  for (const sx of [-1, 1]) {
    add(head, new THREE.BoxGeometry(0.045, 0.24, 0.13), helmMat, sx * 0.19, 0.085, 0, 0, 0, sx * -0.1);
    for (let w = 0; w < 3; w++) {
      add(head, new THREE.ConeGeometry(0.052, 0.36 - w * 0.065, 8), smat('#e8eef1', 0.45, 0.5), sx * (0.225 + w * 0.035), 0.33 + w * 0.06, -0.045 - w * 0.055, -0.5 - w * 0.25, 0, sx * (-0.68 - w * 0.3), 0.42, 1, 1);
    }
  }

  // --- Cape
  const capePivot = grp(body, 0, 1.7, -0.21);
  const capeGeo = new THREE.PlaneGeometry(0.96, 1.62, 8, 12);
  capeGeo.translate(0, -0.81, 0);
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
  add(body, new THREE.BoxGeometry(1.0, 0.07, 0.08), gold, 0, 1.68, -0.2);

  // --- Arms
  function arm(side) {
    const sx = side === 'L' ? -1 : 1;
    const shoulder = grp(body, sx * 0.5, 1.6, 0);
    // layered pauldron
    orb(shoulder, 0.18, steelLight, sx * 0.035, 0.035, 0, 1.1, 0.78, 1.06, 16, 12);
    add(shoulder, new THREE.TorusGeometry(0.16, 0.022, 8, 18), gold, sx * 0.035, 0.005, 0, Math.PI / 2, 0, 0, 1, 1, 1);
    orb(shoulder, 0.122, steel, sx * 0.07, -0.1, 0, 1.04, 0.66, 1.02, 14, 10);
    // upper arm
    limb(shoulder, 0.118, 0.1, 0.42, skin, 0, -0.02, 0, 1, 0.94, 14);
    orb(shoulder, 0.105, skin, sx * 0.015, -0.21, 0.022, 0.95, 1.15, 0.95, 14, 10);
    add(shoulder, new THREE.CylinderGeometry(0.123, 0.115, 0.085, 16), leather, 0, -0.25, 0, 0, 0, 0, 1, 1, 0.95);
    add(shoulder, new THREE.TorusGeometry(0.12, 0.015, 6, 18), gold, 0, -0.207, 0, Math.PI / 2, 0, 0, 1, 0.96, 1);
    const elbow = grp(shoulder, 0, -0.43, 0);
    orb(elbow, 0.1, steel, 0, 0, 0, 1, 0.92, 1, 14, 10);
    orb(elbow, 0.068, steelLight, sx * 0.025, 0, 0.065, 0.95, 0.95, 0.65, 12, 8);
    limb(elbow, 0.097, 0.077, 0.37, skin, 0, -0.02, 0, 1, 0.92, 14);
    // leather bracer with steel splint
    profile(elbow, [[0.083, -0.39], [0.095, -0.35], [0.101, -0.25], [0.112, -0.12], [0.11, -0.09]], leatherLight, 0, 0, 0, 1, 0.95, 14);
    add(elbow, new THREE.TorusGeometry(0.105, 0.016, 6, 16), gold, 0, -0.115, 0, Math.PI / 2, 0, 0, 1, 0.94, 1);
    add(elbow, new THREE.TorusGeometry(0.105, 0.016, 6, 16), steelLight, 0, -0.3, 0, Math.PI / 2, 0, 0, 1, 0.94, 1);
    add(elbow, new THREE.BoxGeometry(0.045, 0.2, 0.04), steelLight, sx * 0.045, -0.23, 0.075, 0, 0, 0);
    const hand = grp(elbow, 0, -0.41, 0);
    orb(hand, 0.075, skin, 0, -0.025, 0.012, 0.82, 1.0, 0.68, 12, 10);
    addFingers(hand, skin, { y: -0.075, z: 0.025, scale: 1.05, side: sx });
    return { shoulder, elbow, hand };
  }
  const armL = arm('L'), armR = arm('R');
  const hammerMount = grp(armR.hand, 0, -0.06, 0.07);
  hammerMount.rotation.x = Math.PI / 2;

  // --- Legs
  function leg(side) {
    const sx = side === 'L' ? -1 : 1;
    const hip = grp(body, sx * 0.2, 1.02, 0);
    // thigh with cloth and leather cuisse
    limb(hip, 0.155, 0.12, 0.48, cloth, 0, 0, 0, 1, 0.94, 14);
    limb(hip, 0.15, 0.128, 0.22, leather, 0, -0.02, 0.008, 1, 0.96, 14);
    add(hip, new THREE.TorusGeometry(0.14, 0.016, 6, 16), leatherLight, 0, -0.15, 0, Math.PI / 2, 0, 0, 1, 0.94, 1);
    orb(hip, 0.075, skinShade, 0, -0.43, 0, 1, 0.85, 1, 12, 8);
    const knee = grp(hip, 0, -0.48, 0);
    orb(knee, 0.12, steelLight, 0, 0, 0.022, 0.95, 0.95, 0.85, 16, 10);
    orb(knee, 0.08, steel, 0, 0, 0.085, 0.9, 1.0, 0.55, 12, 8);
    limb(knee, 0.115, 0.09, 0.42, leatherLight, 0, 0, 0, 1, 0.94, 14);
    // steel greave wrapping the shin
    profile(knee, [[0.094, -0.4], [0.107, -0.34], [0.125, -0.2], [0.128, -0.08], [0.12, -0.04]], steel, 0, 0, 0.008, 1, 0.93, 14);
    add(knee, new THREE.TorusGeometry(0.118, 0.016, 6, 16), gold, 0, -0.09, 0.005, Math.PI / 2, 0, 0, 1, 0.94, 1);
    add(knee, new THREE.TorusGeometry(0.095, 0.014, 6, 16), gold, 0, -0.37, 0.005, Math.PI / 2, 0, 0, 1, 0.94, 1);
    // boot: rounded foot, toe cap and sole
    cap(knee, 0.105, 0.2, boot, 0, -0.47, 0.07, Math.PI / 2, 0, 0, 0.98, 0.82, 1, 12);
    orb(knee, 0.092, steel, 0, -0.475, 0.165, 0.92, 0.68, 0.8, 12, 8);
    add(knee, new THREE.BoxGeometry(0.21, 0.045, 0.37), smat('#221914', 0.95), 0, -0.525, 0.07);
    return { hip, knee };
  }
  const legL = leg('L'), legR = leg('R');

  shadowAll(root);
  return {
    root, tilt, body, bodyBaseY: -1.08, head, cape, capePivot, capeBase,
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
    const t = -by / 1.62;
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
  { tunic: '#405a50', trim: '#b98f4e', pants: '#3b332c', hair: '#6e4b2f', skin: '#d3a27b' },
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
  const skin = smat(isElder ? '#d2b59c' : pal.skin, 0.76);
  const skinShade = smat(isElder ? '#bfa086' : pal.skin, 0.8);
  const tunicM = smat(isElder ? '#4f5560' : isPrisoner ? '#6b5d4d' : pal.tunic, 0.93);
  const tunicDark = smat(isElder ? '#3e434d' : isPrisoner ? '#554a3d' : pal.tunic, 0.95);
  const trim = smat(isPrisoner ? '#8b7a64' : pal.trim, 0.65, 0.15);
  const pants = smat(isPrisoner ? '#4d4339' : pal.pants, 0.94);
  const hairM = smat(isElder ? '#c9c7c3' : pal.hair, 0.88);
  const browM = smat(isElder ? '#a7a5a2' : pal.hair, 0.9);
  const bootM = smat('#3a2a1f', 0.92);
  const shape = seed % 3; // subtle build variations
  const shoulderW = 0.295 + shape * 0.012;
  const torsoW = 0.97 + (shape === 1 ? 0.06 : 0) + (shape === 2 ? -0.03 : 0);

  // legs
  const legs = [];
  for (const sx of [-1, 1]) {
    const hip = grp(body, sx * 0.12, 0.86, 0);
    limb(hip, 0.093, 0.072, 0.46, pants, 0, 0, 0, 1, 0.95, 12);
    const knee = grp(hip, 0, -0.46, 0);
    orb(knee, 0.075, pants, 0, 0, 0, 1, 0.95, 1, 12, 8);
    limb(knee, 0.076, 0.058, 0.34, pants, 0, 0, 0, 1, 0.95, 12);
    // ankle boot
    cap(knee, 0.075, 0.14, bootM, 0, -0.38, 0.045, Math.PI / 2, 0, 0, 1, 0.84, 1, 10);
    add(knee, new THREE.BoxGeometry(0.145, 0.035, 0.27), smat('#241a14', 0.95), 0, -0.415, 0.05);
    legs.push({ hip, knee });
  }

  // torso, tunic / robe
  profile(body, [[0.22, 0.9], [0.225, 1.02], [0.255, 1.18], [0.3, 1.31], [0.295, 1.4], [0.2, 1.46], [0.1, 1.49]], tunicM, 0, 0, 0, torsoW, 0.7, 16);
  if (isElder) {
    profile(body, [[0.46, 0.14], [0.43, 0.3], [0.37, 0.62], [0.31, 0.88], [0.29, 1.05]], tunicM, 0, 0, 0, 1, 0.86, 18);
    profile(body, [[0.34, 0.18], [0.32, 0.3], [0.3, 0.42]], tunicDark, 0, 0, 0.02, 1, 0.8, 16);
    add(body, new THREE.TorusGeometry(0.3, 0.03, 6, 18), trim, 0, 1.02, 0, Math.PI / 2, 0, 0, 1, 0.72, 1);
    add(body, new THREE.TorusGeometry(0.27, 0.055, 7, 18), tunicDark, 0, 1.43, -0.01, Math.PI / 2, 0, 0, 1, 0.76, 1);
  } else {
    // tunic skirt flaring over the hips and belt
    profile(body, [[0.3, 0.66], [0.295, 0.78], [0.255, 0.9], [0.245, 1.0]], tunicM, 0, 0, 0, torsoW, 0.8, 16);
    add(body, new THREE.CylinderGeometry(0.252 * torsoW, 0.26 * torsoW, 0.07, 18), smat('#4a3523', 0.9), 0, 0.96, 0, 0, 0, 0, 1, 1, 0.74);
    add(body, new THREE.BoxGeometry(0.085, 0.085, 0.04), trim, 0, 0.96, 0.19);
  }
  // neckline trim V
  for (const sx of [-1, 1]) add(body, new THREE.BoxGeometry(0.025, 0.23, 0.02), trim, sx * 0.055, 1.31, 0.205, 0, 0, sx * 0.34);
  // shoulders and arms
  const arms = [];
  for (const sx of [-1, 1]) {
    const shoulder = grp(body, sx * shoulderW, 1.38, 0);
    orb(shoulder, 0.098, tunicM, 0, 0.01, 0, 1.02, 0.92, 1.02, 14, 10);
    const sleeveLong = isElder || isPrisoner || seed % 2 === 1;
    limb(shoulder, 0.085, 0.068, 0.33, sleeveLong ? tunicM : skin, 0, -0.01, 0, 1, 0.92, 12);
    if (sleeveLong) add(shoulder, new THREE.TorusGeometry(0.07, 0.015, 5, 14), trim, 0, -0.3, 0, Math.PI / 2);
    const elbow = grp(shoulder, 0, -0.33, 0);
    orb(elbow, 0.069, tunicM, 0, 0, 0, 1, 0.95, 1, 12, 8);
    limb(elbow, 0.068, 0.052, 0.29, sleeveLong ? tunicM : skin, 0, -0.01, 0, 1, 0.94, 12);
    const hand = grp(elbow, 0, -0.32, 0);
    orb(hand, 0.055, skin, 0, -0.015, 0.008, 0.82, 1.0, 0.68, 12, 8);
    addFingers(hand, skin, { y: -0.055, z: 0.018, scale: 0.82, side: sx });
    arms.push({ shoulder, elbow, hand });
  }
  if (isTraveler) {
    // travelling cloak, cowl and pack
    profile(body, [[0.37, 0.42], [0.35, 0.7], [0.32, 1.02], [0.34, 1.3], [0.29, 1.42]], smat('#4a3b2b', 0.95), 0, 0, -0.04, 1, 0.7, 16);
    add(body, new THREE.TorusGeometry(0.245, 0.06, 7, 18), smat('#574633', 0.94), 0, 1.44, -0.01, Math.PI / 2, 0, 0, 1, 0.78, 1);
    orb(body, 0.17, smat('#4b3b2a', 0.95), 0, 1.2, -0.28, 1.0, 1.2, 0.7, 14, 10);
    add(body, new THREE.CylinderGeometry(0.04, 0.04, 0.34, 8), smat('#7a6043', 0.9), 0, 1.38, -0.27, Math.PI / 2, 0, 0);
  }
  if (isElder) {
    // staff held by the right arm
    add(arms[1].hand, new THREE.CylinderGeometry(0.028, 0.034, 1.55, 10), smat('#6b5739', 0.88), 0, 0.12, 0.04, 0.06, 0, -0.03);
    add(arms[1].hand, new THREE.TorusGeometry(0.075, 0.022, 7, 14), trim, 0, 0.7, 0.04, 0, 0, 0.2);
    orb(arms[1].hand, 0.05, smat('#8fe6ff', 0.25, 0.2, { emissive: '#55c8f0', emissiveIntensity: 0.9 }), 0, 0.76, 0.04, 1, 1, 1, 12, 8);
    arms[1].elbow.rotation.x = -0.9;
  }
  if (kind === 'hungry') {
    arms[1].shoulder.rotation.x = -1.1; arms[1].elbow.rotation.x = -0.9;
    add(arms[1].elbow, new THREE.CylinderGeometry(0.09, 0.055, 0.075, 12), smat('#8b6b45', 0.9), 0, -0.37, 0.11, 0.6);
  }

  // head
  const head = grp(body, 0, 1.56, 0);
  limb(head, 0.072, 0.088, 0.14, skinShade, 0, 0.04, 0, 1, 0.95, 12);
  orb(head, 0.152, skin, 0, 0.115, 0.012, 0.92, 1.08, 0.96, 20, 14);
  orb(head, 0.09, skin, 0, 0.038, 0.068, 1.08, 0.78, 0.9, 14, 10);
  orb(head, 0.052, skin, -0.075, 0.088, 0.085, 0.86, 0.8, 0.78, 12, 8);
  orb(head, 0.052, skin, 0.075, 0.088, 0.085, 0.86, 0.8, 0.78, 12, 8);
  addNose(head, skin, { y: 0.086, z: 0.143, size: 0.9 });
  addEyes(head, { y: 0.12, z: 0.142, spacing: 0.056, color: seed % 2 ? '#5b6f7b' : '#4d6f8e', brow: browM, size: 0.88 });
  addEars(head, skin, { y: 0.1, x: 0.145, size: 0.95 });
  addMouth(head, { y: 0.032, z: 0.147, width: 0.045, color: '#7c463b' });

  if (isElder) {
    // deep hood with an open face, silver hair and long beard
    add(head, new THREE.SphereGeometry(0.198, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), tunicDark, 0, 0.16, -0.04, 0.08, 0, 0, 1.02, 1.06, 1.04);
    // side cowls framing the face
    for (const sx of [-1, 1]) orb(head, 0.105, tunicDark, sx * 0.15, 0.07, -0.015, 0.55, 1.35, 0.95, 12, 10);
    add(head, new THREE.TorusGeometry(0.196, 0.032, 8, 22, Math.PI), trim, 0, 0.16, -0.025, Math.PI * 0.5 - 0.08, 0, 0, 1, 1, 1);
    // long beard sculpted from cheeks to chest
    orb(head, 0.088, hairM, 0, 0.012, 0.103, 1.2, 0.9, 0.6, 14, 10);
    profile(head, [[0.072, -0.4], [0.088, -0.3], [0.098, -0.17], [0.102, -0.06], [0.088, 0.0]], hairM, 0, 0.0, 0.098, 1, 0.62, 14);
    for (const sx of [-1, 1]) {
      orb(head, 0.082, hairM, sx * 0.126, 0.045, 0.015, 0.55, 1.2, 0.74, 12, 10);
      cap(head, 0.014, 0.055, hairM, sx * 0.032, 0.052, 0.15, 0.2, 0, sx * 0.58, 1, 1, 0.68, 8);
    }
    for (const sx of [-1, 1]) cap(head, 0.018, 0.07, hairM, sx * 0.045, -0.25, 0.105, 0.18, 0, sx * -0.12, 0.9, 1, 0.85, 8);
  } else if (kind === 'prisoner') {
    orb(head, 0.16, hairM, 0, 0.165, -0.03, 1.0, 0.92, 0.98, 16, 10);
    orb(head, 0.075, hairM, 0, 0.02, 0.095, 1.15, 0.9, 0.72, 12, 8);
    for (const sx of [-1, 1]) {
      orb(head, 0.06, hairM, sx * 0.13, 0.06, 0.01, 0.65, 1.15, 0.8, 12, 8);
      cap(head, 0.022, 0.09, hairM, sx * 0.08, -0.135, 0.08, 0.22, 0, 0.15, 0.9, 1, 0.9, 6);
    }
    add(head, new THREE.BoxGeometry(0.11, 0.02, 0.03), smat('#6b5d4d', 0.9), 0.05, 0.04, 0.14, 0, 0, 0.2);
  } else {
    // varied hair / headwear per villager
    orb(head, 0.165, hairM, 0, 0.155, -0.035, 1.0, 0.95, 0.98, 18, 12);
    orb(head, 0.125, hairM, 0, 0.06, -0.065, 1.18, 1.15, 0.86, 16, 10);
    if (shape === 0) {
      // long braids
      for (const sx of [-1, 1]) {
        limb(head, 0.04, 0.025, 0.38, hairM, sx * 0.125, 0.05, 0.01, 1, 0.82, 10);
        add(head, new THREE.TorusGeometry(0.029, 0.011, 6, 12), trim, sx * 0.125, -0.29, 0.01, Math.PI / 2);
      }
    } else if (shape === 1) {
      // short hair and full beard
      orb(head, 0.105, hairM, 0, -0.005, 0.075, 1.15, 0.95, 0.72, 14, 10);
      orb(head, 0.078, hairM, 0, -0.09, 0.105, 1.2, 0.9, 0.72, 12, 8);
      for (const sx of [-1, 1]) cap(head, 0.026, 0.09, hairM, sx * 0.045, 0.046, 0.14, 0.25, 0, sx * 0.32, 1, 1, 0.75, 8);
    } else {
      // bun and side locks
      orb(head, 0.075, hairM, 0, 0.245, -0.085, 1.0, 0.9, 0.9, 14, 10);
      for (const sx of [-1, 1]) orb(head, 0.055, hairM, sx * 0.14, 0.045, 0.03, 0.55, 1.15, 0.8, 12, 8);
    }
    if (seed % 2 === 0) {
      // cloth cap / kerchief
      add(head, new THREE.SphereGeometry(0.17, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), trim, 0, 0.175, -0.015, 0.05, 0, 0, 1.02, 0.86, 1.04);
    } else if (isTraveler) {
      // hood
      add(head, new THREE.SphereGeometry(0.185, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), smat('#4a3b2b', 0.95), 0, 0.155, -0.025, 0.12, 0, 0, 1.02, 1.06, 1.06);
    }
  }
  shadowAll(root);
  return {
    root, body, head, legL: legs[0].hip, legR: legs[1].hip, kneeL: legs[0].knee, kneeR: legs[1].knee,
    armL: arms[0].shoulder, armR: arms[1].shoulder, elbowL: arms[0].elbow, elbowR: arms[1].elbow, kind,
  };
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
  const armor = smat(isArcher ? '#3b3a34' : '#34373d', 0.48, isBrute ? 0.76 : 0.6);
  const armorDark = smat('#24272c', 0.55, 0.65);
  const armorLight = smat(isBrute ? '#676b73' : '#5c6068', 0.38, 0.78);
  const leather = smat('#2f241d', 0.9);
  const leatherLight = smat('#4a382a', 0.88);
  const cloth = smat(isArcher ? '#3e4b39' : '#4b2925', 0.95);
  const clothDark = smat(isArcher ? '#2d382c' : '#321b1a', 0.95);
  const fur = smat(isBrute ? '#6d5d4b' : '#463a2f', 0.98);
  const furLight = smat(isBrute ? '#88755d' : '#5a4b3d', 0.96);
  const skin = smat('#8d9b91', 0.78);
  const skinDark = smat('#6e7b73', 0.82);
  const eyeMat = glowMat(isBrute ? '#ff7b3a' : '#ffae55', 2.2);
  const bone = smat('#d6caad', 0.7);

  // legs
  const legs = [];
  for (const sx of [-1, 1]) {
    const hip = grp(body, sx * (isBrute ? 0.22 : 0.19), 0.98, 0);
    limb(hip, isBrute ? 0.18 : 0.155, isBrute ? 0.15 : 0.128, 0.48, leather, 0, 0, 0, 1, 0.95, 12);
    // cuisse plate
    limb(hip, isBrute ? 0.175 : 0.155, isBrute ? 0.15 : 0.135, 0.25, armor, 0, -0.01, 0.012, 1, 0.95, 12);
    add(hip, new THREE.TorusGeometry(isBrute ? 0.16 : 0.138, 0.018, 6, 16), smat('#8a6a36', 0.5, 0.7), 0, -0.23, 0.012, Math.PI / 2, 0, 0, 1, 0.95, 1);
    const knee = grp(hip, 0, -0.48, 0);
    orb(knee, isBrute ? 0.15 : 0.13, armorLight, 0, 0, 0.035, 0.95, 0.95, 0.85, 14, 10);
    orb(knee, isBrute ? 0.095 : 0.08, armor, 0, 0, 0.105, 0.85, 1.0, 0.5, 10, 8);
    limb(knee, isBrute ? 0.145 : 0.125, isBrute ? 0.115 : 0.1, 0.41, armorDark, 0, 0, 0, 1, 0.94, 12);
    // steel shin plate
    profile(knee, [[isBrute ? 0.122 : 0.105, -0.39], [isBrute ? 0.134 : 0.115, -0.33], [isBrute ? 0.152 : 0.13, -0.16], [isBrute ? 0.158 : 0.135, -0.06]], armor, 0, 0, 0.012, 1, 0.95, 12);
    // heavy fur boot
    cap(knee, isBrute ? 0.125 : 0.108, 0.17, fur, 0, -0.045, 0.02, 0, 0, 0, 1, 0.95, 0.92, 10);
    cap(knee, isBrute ? 0.115 : 0.098, 0.18, leather, 0, -0.455, 0.06, Math.PI / 2, 0, 0, 1, 0.84, 1, 10);
    add(knee, new THREE.BoxGeometry(isBrute ? 0.25 : 0.21, 0.05, 0.39), smat('#201813', 0.95), 0, -0.505, 0.07);
    orb(knee, 0.085, armor, 0, -0.455, 0.17, 0.9, 0.66, 0.72, 10, 8);
    legs.push({ hip, knee });
  }

  // torso
  profile(body, [[0.27, 0.9], [0.29, 1.0], [0.33, 1.12], [0.39, 1.34], [isBrute ? 0.52 : 0.43, 1.52], [isBrute ? 0.5 : 0.41, 1.63], [0.28, 1.7], [0.13, 1.75]], leather, 0, 0, 0, 1, 0.72, 18);
  profile(body, [[0.29, 1.08], [0.37, 1.32], [isBrute ? 0.51 : 0.42, 1.5], [isBrute ? 0.49 : 0.4, 1.62], [0.25, 1.68]], armor, 0, 0, 0, 1, 0.74, 18);
  // rounded breastplate
  orb(body, isBrute ? 0.33 : 0.255, armorLight, 0, 1.52, 0.2, 1.06, 0.72, 0.36, 18, 10);
  add(body, new THREE.TorusGeometry(isBrute ? 0.35 : 0.27, 0.02, 6, 18), smat('#8a6a36', 0.48, 0.7), 0, 1.5, 0.21, 0, 0, 0, 1, 0.74, 0.4);
  // belt with big buckle
  add(body, new THREE.CylinderGeometry(0.31, 0.31, 0.1, 20), armorDark, 0, 1.07, 0, 0, 0, 0, 1, 1, 0.76);
  add(body, new THREE.CylinderGeometry(0.34, 0.34, 0.055, 20), smat('#a5823f', 0.42, 0.8), 0, 1.075, 0, 0, 0, 0, 1, 1, 0.78);
  orb(body, isBrute ? 0.115 : 0.09, smat('#b6914a', 0.36, 0.85), 0, 1.075, 0.245, 1, 1, 0.55, 14, 10);
  // fur mantle
  add(body, new THREE.TorusGeometry(isBrute ? 0.47 : 0.37, isBrute ? 0.14 : 0.11, 8, 18), fur, 0, 1.68, -0.015, Math.PI / 2, 0, 0, 1, 0.82, 1);
  for (let i = 0; i < 9; i++) {
    const a = -1.5 + i * 0.375;
    orb(body, isBrute ? 0.12 : 0.095, i % 2 ? furLight : fur, Math.sin(a) * (isBrute ? 0.47 : 0.36), 1.69 + Math.cos(a * 1.5) * 0.035, Math.cos(a) * 0.24 - 0.01, 1.05, 0.8, 0.9, 10, 8);
  }
  if (isArcher) profile(body, [[0.34, 0.78], [0.35, 1.0], [0.34, 1.3], [0.35, 1.5]], cloth, 0, 0, -0.12, 1, 0.6, 14);
  // skull trophy for brute
  if (isBrute) {
    orb(body, 0.1, bone, -0.25, 1.38, 0.27, 1, 1.1, 0.7, 12, 8);
    add(body, new THREE.BoxGeometry(0.1, 0.07, 0.06), bone, -0.25, 1.26, 0.29);
    add(body, new THREE.ConeGeometry(0.035, 0.16, 6), bone, -0.33, 1.47, 0.25, 0, 0, 0.6);
    add(body, new THREE.ConeGeometry(0.035, 0.16, 6), bone, -0.17, 1.47, 0.25, 0, 0, -0.6);
  }

  // head
  const head = grp(body, 0, 1.87, 0);
  limb(head, 0.095, 0.115, 0.16, skinDark, 0, 0.04, 0, 1, 0.95, 12);
  orb(head, 0.18, skin, 0, 0.13, 0.01, 0.95, 1.06, 0.98, 20, 14);
  orb(head, 0.105, skin, 0, 0.035, 0.07, 1.05, 0.8, 0.92, 14, 10);
  orb(head, 0.056, skin, -0.085, 0.09, 0.105, 0.9, 0.75, 0.8, 12, 8);
  orb(head, 0.056, skin, 0.085, 0.09, 0.105, 0.9, 0.75, 0.8, 12, 8);
  addNose(head, skin, { y: 0.088, z: 0.17, size: 1.02 });
  for (const sx of [-1, 1]) {
    orb(head, 0.033, eyeMat, sx * 0.068, 0.15, 0.158, 1.15, 0.62, 0.5, 10, 8);
    cap(head, 0.013, 0.075, armorDark, sx * 0.068, 0.185, 0.15, 0, 0, sx * 0.26, 1, 1, 0.65, 6);
  }
  addEars(head, skinDark, { y: 0.11, x: 0.17, size: 1.05 });
  addMouth(head, { y: 0.035, z: 0.156, width: 0.065, color: '#4d2c27' });
  if (isArcher) {
    // deep hood and cloth half-mask
    add(head, new THREE.SphereGeometry(0.215, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), clothDark, 0, 0.17, -0.03, 0.06, 0, 0, 1.0, 1.12, 1.05);
    add(head, new THREE.ConeGeometry(0.16, 0.32, 14), clothDark, 0, 0.31, -0.13, -0.5);
    add(head, new THREE.TorusGeometry(0.208, 0.032, 7, 18, Math.PI * 1.3), smat('#a5823f', 0.5, 0.65), 0, 0.165, 0, 0.05, 0, 0.16, 1, 1, 1);
    add(head, new THREE.SphereGeometry(0.17, 16, 10, 0, Math.PI, Math.PI * 0.42, Math.PI * 0.58), clothDark, 0, 0.06, 0.06, 0, Math.PI, 0, 0.96, 0.72, 0.9);
  } else {
    // forged helm
    add(head, new THREE.SphereGeometry(0.21, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), armorLight, 0, 0.18, -0.005, 0, 0, 0, 1, 1.0, 1.02);
    add(head, new THREE.CylinderGeometry(0.212, 0.218, 0.07, 20), smat('#8a6a36', 0.5, 0.7), 0, 0.19, 0);
    add(head, new THREE.BoxGeometry(0.06, 0.24, 0.07), armor, 0, 0.08, 0.185, -0.06);
    add(head, new THREE.BoxGeometry(0.045, 0.2, 0.06), armorLight, 0, 0.31, 0.14, -0.42);
    for (const sx of [-1, 1]) orb(head, 0.07, armor, sx * 0.18, 0.06, 0.01, 0.72, 1.15, 0.92, 12, 8);
    if (isBrute) {
      for (const sx of [-1, 1]) {
        add(head, new THREE.ConeGeometry(0.075, 0.52, 10), smat('#3a2e24', 0.68), sx * 0.23, 0.44, 0, 0, 0, sx * -0.62);
        add(head, new THREE.ConeGeometry(0.055, 0.32, 8), bone, sx * 0.34, 0.6, 0, 0, 0, sx * -0.35);
      }
    } else {
      for (const sx of [-1, 1]) add(head, new THREE.ConeGeometry(0.055, 0.28, 8), bone, sx * 0.22, 0.29, 0.03, -0.2, 0, sx * -0.78);
    }
  }
  if (!isArcher) orb(head, 0.16, fur, 0, 0.005, 0.085, 1.1, 0.72, 0.6, 14, 8);

  // arms
  const arms = [];
  for (const sx of [-1, 1]) {
    const shoulder = grp(body, sx * (isBrute ? 0.54 : 0.43), 1.62, 0);
    // heavy pauldron
    orb(shoulder, isBrute ? 0.285 : 0.225, armorLight, sx * 0.03, 0.025, 0, 1.12, 0.84, 1.1, 16, 12);
    add(shoulder, new THREE.TorusGeometry(isBrute ? 0.24 : 0.19, 0.03, 7, 18), smat('#8a6a36', 0.5, 0.7), sx * 0.03, 0.005, 0, Math.PI / 2);
    orb(shoulder, isBrute ? 0.21 : 0.165, armor, sx * 0.08, -0.1, 0, 1.05, 0.7, 1.04, 14, 10);
    if (isBrute) for (let s = 0; s < 3; s++) add(shoulder, new THREE.ConeGeometry(0.075, 0.42 + s * 0.08, 8), armor, sx * (0.15 + s * 0.11), 0.25, -0.13 + s * 0.13, -0.2, 0, sx * -0.55);
    const sleeve = isArcher ? cloth : skin;
    limb(shoulder, isBrute ? 0.17 : 0.13, isBrute ? 0.145 : 0.112, 0.38, sleeve, 0, -0.02, 0, 1, 0.94, 14);
    if (!isArcher) orb(shoulder, isBrute ? 0.135 : 0.105, skin, 0, -0.19, 0.02, 0.95, 1.12, 0.95, 14, 10);
    const elbow = grp(shoulder, 0, -0.4, 0);
    orb(elbow, isBrute ? 0.145 : 0.115, armor, 0, 0, 0, 1, 0.95, 1, 14, 10);
    orb(elbow, 0.075, armorLight, sx * 0.045, 0, 0.055, 0.85, 0.95, 0.55, 10, 8);
    limb(elbow, isBrute ? 0.14 : 0.11, isBrute ? 0.11 : 0.09, 0.34, isArcher ? leather : armorDark, 0, -0.02, 0, 1, 0.94, 14);
    // bracer bands
    add(elbow, new THREE.CylinderGeometry(isBrute ? 0.15 : 0.118, isBrute ? 0.14 : 0.108, 0.18, 16), isArcher ? leather : armor, 0, -0.19, 0, 0, 0, 0, 1, 1, 0.94);
    add(elbow, new THREE.TorusGeometry(isBrute ? 0.145 : 0.114, 0.018, 6, 16), smat('#8a6a36', 0.5, 0.7), 0, -0.11, 0, Math.PI / 2, 0, 0, 1, 0.94, 1);
    add(elbow, new THREE.TorusGeometry(isBrute ? 0.135 : 0.105, 0.016, 6, 16), armorLight, 0, -0.27, 0, Math.PI / 2, 0, 0, 1, 0.94, 1);
    const hand = grp(elbow, 0, -0.4, 0);
    orb(hand, isBrute ? 0.125 : 0.098, skinDark, 0, -0.02, 0.01, 0.85, 1.0, 0.72, 12, 8);
    addFingers(hand, skinDark, { y: -0.08, z: 0.025, scale: isBrute ? 1.25 : 1.05, side: sx });
    arms.push({ shoulder, elbow, hand });
  }
  // weapon: right hand
  const weaponMount = grp(arms[1].hand, 0, -0.06, 0.05);
  if (isArcher) {
    // recurve bow in left hand
    const bow = grp(arms[0].hand, 0, -0.05, 0.06);
    add(bow, new THREE.TorusGeometry(0.5, 0.028, 8, 20, Math.PI * 0.88), smat('#6b4b2e', 0.8), 0, 0.05, 0, 0, 0, Math.PI * 0.06);
    add(bow, new THREE.BoxGeometry(0.012, 0.9, 0.012), smat('#d8d2c0', 0.8), -0.11, -0.05, 0);
    add(arms[1].elbow, new THREE.CylinderGeometry(0.022, 0.026, 0.72, 8), smat('#58422c', 0.9), 0, 0.2, -0.18, 0.25);
    for (let i = 0; i < 3; i++) add(arms[1].elbow, new THREE.ConeGeometry(0.03, 0.1, 6), cloth, 0.04, 0.58, -0.35 + i * 0.05, 0.25);
    arms[0].elbow.userData.bow = bow;
  } else if (isBrute) {
    // massive two-handed maul
    const shaft = grp(weaponMount); shaft.rotation.x = 0.25;
    add(shaft, new THREE.CylinderGeometry(0.065, 0.078, 2.15, 10), smat('#4e3726', 0.92), 0, 0.2, 0.65, Math.PI / 2);
    add(shaft, new THREE.CylinderGeometry(0.1, 0.1, 0.14, 10), smat('#8a6a36', 0.45, 0.75), 0, 0.2, 0.2, Math.PI / 2);
    const headRock = add(shaft, new THREE.DodecahedronGeometry(0.42, 1), smat('#4b4e55', 0.62, 0.55), 0, 0.2, 1.78, 0.2, 0.4, 0, 1.0, 0.9, 0.85);
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + 0.4;
      add(shaft, new THREE.ConeGeometry(0.08, 0.3, 7), armorLight, Math.cos(a) * 0.36, 0.2 + Math.sin(a) * 0.33, 1.78, 0, 0, -a);
    }
    add(shaft, new THREE.TorusGeometry(0.35, 0.04, 6, 16), smat('#8a6a36', 0.45, 0.75), 0, 0.2, 1.55, 0, 0, 0);
  } else {
    // bearded axe
    const axe = grp(weaponMount); axe.rotation.x = Math.PI / 2;
    add(axe, new THREE.CylinderGeometry(0.036, 0.044, 1.05, 10), smat('#5d4229', 0.9), 0, 0.0, 0.36);
    add(axe, new THREE.TorusGeometry(0.055, 0.018, 6, 12), smat('#8a6a36', 0.5, 0.7), 0, 0, 0.82, Math.PI / 2);
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(0, -0.16); bladeShape.quadraticCurveTo(0.26, -0.26, 0.36, -0.05); bladeShape.quadraticCurveTo(0.42, 0.12, 0.34, 0.3); bladeShape.quadraticCurveTo(0.2, 0.22, 0, 0.16); bladeShape.lineTo(-0.04, 0);
    const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.035, bevelEnabled: true, bevelSegments: 2, bevelSize: 0.018, bevelThickness: 0.018 });
    bladeGeo.translate(0, 0, -0.0175);
    add(axe, bladeGeo, smat('#8c989d', 0.3, 0.88), 0.03, 0.74, 0.0, 0, Math.PI / 2, 0, 1, 1, 1);
    add(axe, new THREE.ConeGeometry(0.04, 0.16, 6), smat('#8c989d', 0.3, 0.88), 0, 1.0, 0, 0, 0, 0);
  }
  // round shield strapped to left forearm
  let shield = null;
  if (!isArcher) {
    shield = grp(arms[0].elbow, -0.04, -0.2, 0.13);
    shield.rotation.set(0.15, 0.32, 0);
    // domed wooden shield with steel rim and boss
    const dome = add(shield, new THREE.SphereGeometry(0.5, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), smat(isBrute ? '#39363d' : '#5c2d29', 0.8), 0, 0, -0.08, Math.PI / 2, 0, 0, 1, 0.24, 1);
    add(shield, new THREE.CylinderGeometry(0.5, 0.5, 0.045, 28), smat(isBrute ? '#39363d' : '#5c2d29', 0.82), 0, 0, -0.06, Math.PI / 2);
    add(shield, new THREE.TorusGeometry(0.5, 0.042, 8, 28), armorLight, 0, 0, 0.02);
    add(shield, new THREE.TorusGeometry(0.27, 0.018, 6, 24), smat('#8a6a36', 0.5, 0.7), 0, 0, 0.05);
    orb(shield, 0.12, smat('#9aa5aa', 0.32, 0.86), 0, 0, 0.06, 1, 1, 0.62, 14, 10);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; orb(shield, 0.028, armorDark, Math.cos(a) * 0.41, Math.sin(a) * 0.41, 0.035, 1, 1, 0.6, 8, 6); }
    shield.userData.isShield = true;
  }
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
  add(g, new THREE.CylinderGeometry(0.022, 0.022, 0.85, 7), smat('#6b5033', 0.9), 0, 0, 0, Math.PI / 2);
  add(g, new THREE.ConeGeometry(0.055, 0.16, 8), smat('#bfc8cc', 0.4, 0.7), 0, 0, 0.5, Math.PI / 2);
  for (let i = 0; i < 3; i++) add(g, new THREE.BoxGeometry(0.012, 0.13, 0.17), smat('#d8d2c8', 0.9), 0, 0, -0.35, 0, 0, i * Math.PI / 3);
  return g;
}

/* ------------------------------------------------------------------ */
/*  BOSS — SKÖLL                                                      */
/* ------------------------------------------------------------------ */
export function createBossModel() {
  const root = new THREE.Group();
  const tilt = grp(root, 0, 2.5, 0);
  const body = grp(tilt, 0, -2.5, 0);
  const skin = smat('#405c69', 0.8);
  const skinDark = smat('#283d49', 0.86);
  const skinLight = smat('#526f7c', 0.78);
  const iron = smat('#3a3c43', 0.48, 0.78);
  const ironDark = smat('#25272d', 0.52, 0.72);
  const ironLight = smat('#686a73', 0.4, 0.82);
  const bone = smat('#d6cbae', 0.72);
  const gold = smat('#b88e44', 0.38, 0.85);
  const fur = smat('#584939', 0.98);
  const furLight = smat('#75634d', 0.96);
  const furDark = smat('#3b3028', 0.98);
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#1a0c04', emissive: '#ffb347', emissiveIntensity: 3.2, roughness: 0.4 });

  // legs
  const legs = [];
  for (const sx of [-1, 1]) {
    const hip = grp(body, sx * 0.6, 2.45, 0);
    limb(hip, 0.47, 0.39, 1.25, skinDark, 0, 0, 0, 1, 0.92, 16);
    orb(hip, 0.38, skinDark, sx * 0.03, -0.62, 0.13, 0.92, 1.15, 0.92, 16, 12);
    // thigh armour
    profile(hip, [[0.42, -0.96], [0.45, -0.8], [0.5, -0.55], [0.52, -0.28], [0.48, -0.2]], iron, 0, 0, 0.012, 1, 0.92, 18);
    add(hip, new THREE.TorusGeometry(0.48, 0.055, 8, 20), gold, 0, -0.35, 0.01, Math.PI / 2, 0, 0, 1, 0.92, 1);
    const knee = grp(hip, 0, -1.24, 0);
    orb(knee, 0.4, ironLight, 0, 0, 0.085, 0.95, 0.95, 0.85, 18, 12);
    add(knee, new THREE.ConeGeometry(0.15, 0.42, 10), ironLight, 0, 0.08, 0.36, Math.PI / 2 - 0.25);
    limb(knee, 0.37, 0.3, 1.02, ironDark, 0, 0, 0, 1, 0.92, 16);
    // shin plate
    profile(knee, [[0.31, -0.98], [0.34, -0.88], [0.39, -0.52], [0.41, -0.16], [0.38, -0.08]], iron, 0, 0, 0.02, 1, 0.94, 16);
    add(knee, new THREE.TorusGeometry(0.39, 0.05, 8, 20), gold, 0, -0.2, 0.015, Math.PI / 2, 0, 0, 1, 0.94, 1);
    // fur boot and claws
    limb(knee, 0.42, 0.38, 0.36, fur, 0, -0.9, 0.12, 1, 1.4, 12);
    orb(knee, 0.34, furDark, 0, -1.08, 0.2, 1.0, 0.62, 1.3, 16, 10);
    for (const cx of [-0.22, -0.07, 0.08, 0.23]) add(knee, new THREE.ConeGeometry(0.065, 0.3, 8), bone, cx, -1.12, 0.62, Math.PI / 2 - 0.18, 0, cx * 0.5);
    legs.push({ hip, knee });
  }

  // torso
  profile(body, [[0.92, 2.42], [1.0, 2.8], [1.2, 3.36], [1.34, 3.95], [1.32, 4.25], [1.1, 4.5], [0.62, 4.66]], skin, 0, 0, 0, 1, 0.72, 22);
  // abdominal muscles
  for (let i = 0; i < 3; i++) {
    for (const sx of [-1, 1]) orb(body, 0.27 - i * 0.02, skinLight, sx * 0.26, 3.0 + i * 0.3, 0.6 - i * 0.07, 0.95, 0.62, 0.36, 14, 10);
  }
  // heavy cuirass covering chest and upper back
  profile(body, [[1.02, 3.42], [1.25, 3.62], [1.5, 3.92], [1.52, 4.22], [1.32, 4.42]], iron, 0, 0, -0.02, 1, 0.75, 22);
  orb(body, 0.68, ironLight, -0.45, 4.02, 0.62, 0.9, 0.78, 0.36, 18, 12);
  orb(body, 0.68, ironLight, 0.45, 4.02, 0.62, 0.9, 0.78, 0.36, 18, 12);
  orb(body, 0.48, iron, 0, 4.06, 0.78, 0.95, 0.95, 0.32, 18, 12);
  // gold chest sigil and ribs/plates
  add(body, new THREE.TorusGeometry(0.31, 0.06, 8, 20), gold, 0, 4.02, 0.95);
  orb(body, 0.22, smat('#8c1f1a', 0.35, 0.4, { emissive: '#ff5a2a', emissiveIntensity: 0.7 }), 0, 4.02, 0.97, 1, 1, 0.42, 16, 10);
  for (let i = 0; i < 3; i++) add(body, new THREE.TorusGeometry(1.16 - i * 0.05, 0.035, 6, 22, Math.PI), ironLight, 0, 3.58 + i * 0.18, 0.82 - i * 0.05, 0.24, 0, 0, 1, 1, 0.56);
  // belt and skull trophy
  add(body, new THREE.CylinderGeometry(1.0, 1.04, 0.34, 24), fur, 0, 2.62, 0, 0, 0, 0, 1, 1, 0.76);
  add(body, new THREE.TorusGeometry(1.03, 0.075, 8, 22), iron, 0, 2.78, 0, Math.PI / 2, 0, 0, 1, 0.76, 1);
  orb(body, 0.4, gold, 0, 2.72, 0.75, 1, 1.05, 0.55, 16, 12);
  orb(body, 0.32, bone, 0, 2.7, 0.86, 0.86, 1.05, 0.62, 16, 10);
  for (const sx of [-1, 1]) orb(body, 0.085, smat('#18100b', 0.5), sx * 0.12, 2.74, 1.08, 0.9, 0.8, 0.45, 10, 8);
  // thick fur mantle
  add(body, new THREE.TorusGeometry(1.25, 0.32, 10, 22), fur, 0, 4.32, -0.02, Math.PI / 2, 0, 0, 1, 0.82, 1);
  for (let i = 0; i < 15; i++) {
    const a = i / 15 * Math.PI * 2;
    orb(body, 0.27, i % 3 === 0 ? furLight : fur, Math.sin(a) * 1.2, 4.34 + (i % 2) * 0.07, Math.cos(a) * 0.42 - 0.02, 1.05, 0.85, 0.95, 12, 8);
  }
  // jagged back spines
  for (let i = 0; i < 5; i++) add(body, new THREE.ConeGeometry(0.13, 0.55 - i * 0.04, 8), ironDark, 0, 4.0 + i * 0.15, -0.68 - i * 0.02, -0.4 - i * 0.05);

  // head — wolfish maw
  const head = grp(body, 0, 4.72, 0.06);
  limb(head, 0.38, 0.46, 0.4, skinDark, 0, 0.12, 0, 1, 0.95, 16);
  orb(head, 0.47, skin, 0, 0.26, 0.02, 0.95, 1.04, 0.96, 22, 16);
  // muzzle, snout and lower jaw
  orb(head, 0.33, skin, 0, 0.13, 0.33, 0.9, 0.74, 1.1, 18, 12);
  orb(head, 0.24, skinLight, 0, 0.14, 0.58, 0.85, 0.62, 0.95, 16, 10);
  orb(head, 0.11, smat('#14181c', 0.35), 0, 0.17, 0.82, 1.0, 0.72, 0.78, 12, 8);
  orb(head, 0.27, skinDark, 0, -0.015, 0.36, 0.95, 0.45, 1.05, 16, 10);
  // fangs
  for (const sx of [-1, 1]) {
    add(head, new THREE.ConeGeometry(0.065, 0.25, 8), bone, sx * 0.16, 0.02, 0.68, 0.1, 0, sx * 0.05);
    add(head, new THREE.ConeGeometry(0.05, 0.18, 8), bone, sx * 0.09, 0.1, 0.73, Math.PI - 0.15, 0, 0);
    for (let i = 0; i < 3; i++) add(head, new THREE.ConeGeometry(0.035, 0.12, 6), bone, sx * (0.13 + i * 0.055), 0.055, 0.64 - i * 0.07, 0.08, 0, 0);
  }
  add(head, new THREE.BoxGeometry(0.22, 0.045, 0.26), smat('#2a0d0c', 0.8), 0, 0.02, 0.55);
  // glowing eyes under heavy brows
  for (const sx of [-1, 1]) {
    orb(head, 0.105, eyeMat, sx * 0.19, 0.34, 0.4, 1.15, 0.62, 0.6, 14, 10);
    cap(head, 0.06, 0.24, skinDark, sx * 0.2, 0.45, 0.39, 0.2, 0, sx * 0.42, 1, 1, 1, 10);
  }
  orb(head, 0.11, fur, 0, 0.035, 0.38, 1.5, 0.55, 0.9, 14, 8); // chin fur
  // ears
  for (const sx of [-1, 1]) {
    add(head, new THREE.ConeGeometry(0.16, 0.52, 10), skinDark, sx * 0.37, 0.59, -0.03, -0.12, 0, sx * -0.35);
    add(head, new THREE.ConeGeometry(0.085, 0.32, 8), furDark, sx * 0.37, 0.54, 0.005, -0.12, 0, sx * -0.35);
  }
  // crown & horns
  add(head, new THREE.CylinderGeometry(0.49, 0.51, 0.14, 24), iron, 0, 0.55, 0);
  add(head, new THREE.TorusGeometry(0.49, 0.055, 8, 24), gold, 0, 0.62, 0, Math.PI / 2);
  for (let i = 0; i < 5; i++) { const a = -0.95 + i * 0.475; add(head, new THREE.ConeGeometry(0.07, 0.38, 8), gold, Math.sin(a) * 0.49, 0.79, Math.cos(a) * 0.49 - 0.05, 0, 0, -a * 0.48); }
  for (const sx of [-1, 1]) {
    add(head, new THREE.ConeGeometry(0.19, 1.05, 12), bone, sx * 0.62, 0.68, 0, 0, 0, sx * -0.92);
    add(head, new THREE.ConeGeometry(0.13, 0.72, 10), bone, sx * 0.9, 1.0, 0, 0.1, 0, sx * -0.32);
    add(head, new THREE.ConeGeometry(0.075, 0.42, 8), bone, sx * 1.06, 1.24, 0.03, 0.25, 0, sx * 0.25);
  }

  // arms
  const arms = [];
  for (const sx of [-1, 1]) {
    const shoulder = grp(body, sx * 1.36, 4.22, 0);
    // huge spiked pauldron
    orb(shoulder, 0.63, ironLight, sx * 0.05, 0.05, 0, 1.1, 0.86, 1.08, 20, 14);
    add(shoulder, new THREE.TorusGeometry(0.58, 0.085, 8, 22), gold, sx * 0.05, 0.02, 0, Math.PI / 2, 0, 0);
    orb(shoulder, 0.46, iron, sx * 0.12, -0.22, 0, 1.06, 0.74, 1.05, 18, 12);
    for (let s = 0; s < 3; s++) add(shoulder, new THREE.ConeGeometry(0.15, 0.66 + s * 0.12, 10), iron, sx * (0.2 + s * 0.2), 0.4, -0.15 + s * 0.16, -0.2, 0, sx * -0.55);
    // massive arm
    limb(shoulder, 0.38, 0.33, 1.22, skin, 0, -0.04, 0, 1, 0.92, 18);
    orb(shoulder, 0.31, skinLight, sx * 0.04, -0.62, 0.13, 0.95, 1.15, 0.88, 16, 12);
    profile(shoulder, [[0.35, -0.84], [0.39, -0.72], [0.43, -0.5], [0.44, -0.32], [0.39, -0.26]], iron, 0, 0, 0.01, 1, 0.93, 18);
    add(shoulder, new THREE.TorusGeometry(0.4, 0.055, 8, 20), gold, 0, -0.42, 0.015, Math.PI / 2, 0, 0, 1, 0.93, 1);
    const elbow = grp(shoulder, 0, -1.28, 0);
    orb(elbow, 0.37, iron, 0, 0, 0, 1, 0.94, 1, 18, 12);
    add(elbow, new THREE.ConeGeometry(0.13, 0.46, 10), ironLight, sx * 0.12, 0.02, -0.34, -0.9);
    limb(elbow, 0.35, 0.29, 1.08, skinDark, 0, -0.02, 0, 1, 0.93, 18);
    orb(elbow, 0.28, skin, 0, -0.55, 0.08, 0.95, 1.14, 0.9, 16, 12);
    // bracer with bronze bands
    profile(elbow, [[0.3, -0.98], [0.33, -0.9], [0.37, -0.66], [0.38, -0.44], [0.34, -0.38]], iron, 0, 0, 0.01, 1, 0.94, 18);
    add(elbow, new THREE.TorusGeometry(0.355, 0.05, 8, 20), gold, 0, -0.52, 0.01, Math.PI / 2, 0, 0, 1, 0.94, 1);
    add(elbow, new THREE.TorusGeometry(0.31, 0.045, 8, 20), ironLight, 0, -0.88, 0.01, Math.PI / 2, 0, 0, 1, 0.94, 1);
    const hand = grp(elbow, 0, -1.2, 0.02);
    orb(hand, 0.34, skin, 0, -0.04, 0.01, 0.88, 1.02, 0.72, 16, 12);
    // claws
    for (let i = 0; i < 4; i++) {
      const fx = (-0.22 + i * 0.145);
      cap(hand, 0.07, 0.2, skinDark, fx, -0.28, 0.12, 0.25, 0, (i - 1.5) * 0.12, 1, 1, 1, 8);
      add(hand, new THREE.ConeGeometry(0.06, 0.24, 8), bone, fx, -0.47, 0.19, 0.75, 0, 0);
    }
    arms.push({ shoulder, elbow, hand });
  }
  // club in right hand
  const clubMount = grp(arms[1].hand, 0, -0.16, 0.1);
  const club = grp(clubMount); club.rotation.x = 0.2;
  add(club, new THREE.CylinderGeometry(0.12, 0.17, 3.25, 12), smat('#4c3423', 0.93), 0, 0.0, 1.35, Math.PI / 2);
  add(club, new THREE.CylinderGeometry(0.55, 0.47, 1.45, 18), smat('#444952', 0.68, 0.5), 0, 0.0, 3.15, Math.PI / 2);
  // dark metal spikes around the head
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5;
    const yy = Math.sin(a) * 0.55, xx = Math.cos(a) * 0.55;
    add(club, new THREE.ConeGeometry(0.17, 0.42, 9), ironLight, xx, yy, 3.15, 0, 0, -a + Math.PI / 2);
  }
  for (let i = 0; i < 3; i++) add(club, new THREE.TorusGeometry(0.56, 0.07, 8, 20), ironLight, 0, 0, 2.55 + i * 0.32, 0, 0, 0);
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2;
    add(club, new THREE.ConeGeometry(0.12, 0.46, 8), bone, Math.sin(a) * 0.6, Math.cos(a) * 0.55, 3.15, Math.cos(a) * 1.1, 0, -Math.sin(a) * 1.1);
  }
  root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return {
    root, tilt, body, head, legL: legs[0].hip, legR: legs[1].hip, kneeL: legs[0].knee, kneeR: legs[1].knee,
    armL: arms[0].shoulder, armR: arms[1].shoulder, elbowL: arms[0].elbow, elbowR: arms[1].elbow,
    clubMount, eyeMat,
  };
}
