import * as THREE from '../vendor/three.module.min.js';

export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
export const damp = (current, target, lambda, dt) => lerp(current, target, 1 - Math.exp(-lambda * dt));
export const rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
export const randInt = (a, b) => Math.floor(rand(a, b + 1));
export const pick = arr => arr[Math.floor(Math.random() * arr.length)];

export function angleDiff(a, b) {
  let d = (b - a) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
}
export function angleDamp(current, target, lambda, dt) {
  return current + angleDiff(current, target) * (1 - Math.exp(-lambda * dt));
}
export function normalizeAngle(a) {
  a = a % TAU;
  if (a > Math.PI) a -= TAU;
  if (a < -Math.PI) a += TAU;
  return a;
}
export function dampVec(current, target, lambda, dt) {
  const t = 1 - Math.exp(-lambda * dt);
  current.x = lerp(current.x, target.x, t);
  current.y = lerp(current.y, target.y, t);
  current.z = lerp(current.z, target.z, t);
  return current;
}
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Random point in a disc, using Math.random (gameplay events)
export function randDisc(radius) {
  const r = Math.sqrt(Math.random()) * radius;
  const a = Math.random() * TAU;
  return [Math.cos(a) * r, Math.sin(a) * r];
}

// Camera-facing text/emoji sprite
export function makeTextSprite(text, { color = '#fff', bg = 'rgba(0,0,0,0)', size = 128, font = 'bold 78px Georgia', stroke = 'rgba(0,0,0,0.8)' } = {}) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  if (bg !== 'rgba(0,0,0,0)') { ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(size / 2, size / 2, size * 0.46, 0, TAU); ctx.fill(); }
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = size * 0.06;
  ctx.strokeStyle = stroke;
  ctx.strokeText(text, size / 2, size / 2 + size * 0.03);
  ctx.fillStyle = color;
  ctx.fillText(text, size / 2, size / 2 + size * 0.03);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: true });
  const sprite = new THREE.Sprite(mat);
  return sprite;
}

// Project a world position to CSS pixels
export function projectToScreen(pos, camera, w, h, out = {}) {
  _v.copy(pos).project(camera);
  out.x = (_v.x * 0.5 + 0.5) * w;
  out.y = (-_v.y * 0.5 + 0.5) * h;
  out.visible = _v.z > -1 && _v.z < 1 && out.x > -80 && out.x < w + 80 && out.y > -80 && out.y < h + 80;
  out.behind = _v.z > 1;
  return out;
}
const _v = new THREE.Vector3();

// Ray-sphere intersection helper: returns t or -1
export function raySphere(origin, dir, center, radius) {
  const ox = origin.x - center.x, oy = origin.y - center.y, oz = origin.z - center.z;
  const b = ox * dir.x + oy * dir.y + oz * dir.z;
  const c = ox * ox + oy * oy + oz * oz - radius * radius;
  const h = b * b - c;
  if (h < 0) return -1;
  return -b - Math.sqrt(h);
}

export function formatTime(hours) {
  const h = Math.floor(((hours % 24) + 24) % 24);
  const m = Math.floor((hours - Math.floor(hours)) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
