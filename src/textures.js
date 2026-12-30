import * as THREE from '../vendor/three.module.min.js';

export function canvasTex(canvas, repeatX = 1, repeatY = 1) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  t.anisotropy = 4;
  return t;
}
export function makeGlowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.22, 'rgba(255,255,255,0.72)'); g.addColorStop(0.55, 'rgba(255,255,255,0.2)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function makeCloudTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
  x.clearRect(0, 0, 256, 128);
  const blobs = [[78, 72, 60], [128, 58, 70], [178, 72, 54], [110, 84, 62], [156, 86, 58], [62, 88, 38], [200, 88, 38]];
  for (const [bx, by, r] of blobs) {
    const g = x.createRadialGradient(bx, by, 0, bx, by, r);
    g.addColorStop(0, 'rgba(255,255,255,0.85)'); g.addColorStop(0.5, 'rgba(255,255,255,0.42)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.beginPath(); x.arc(bx, by, r, 0, Math.PI * 2); x.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function makeGroundTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#c6c3b4'; x.fillRect(0, 0, 256, 256);
  let s = 99; const rng = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 9000; i++) {
    const v = 150 + Math.floor(rng() * 105), g = v + Math.floor(rng() * 14);
    x.fillStyle = `rgba(${v - 12},${g},${v - 28},${0.2 + rng() * 0.45})`;
    const w = 1 + rng() * 2.6, h = 1 + rng() * 3.4;
    x.fillRect(rng() * 256, rng() * 256, w, h);
  }
  for (let i = 0; i < 70; i++) {
    x.fillStyle = `rgba(${70 + rng() * 60},${80 + rng() * 50},${50 + rng() * 40},${0.1 + rng() * 0.14})`;
    x.beginPath(); x.ellipse(rng() * 256, rng() * 256, 6 + rng() * 22, 4 + rng() * 14, rng() * 3, 0, Math.PI * 2); x.fill();
  }
  return canvasTex(c, 44, 44);
}
export function makePathTexture() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d');
  x.clearRect(0, 0, 64, 128);
  let s = 31; const rng = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < 128; y++) {
    for (let px = 0; px < 64; px++) {
      const d = Math.abs(px - 31.5) / 31.5;
      const a = (1 - d * d) * (0.72 + 0.28 * Math.sin(y * 0.2 + px * 0.17)) * (0.85 + rng() * 0.15);
      x.fillStyle = `rgba(255,255,255,${Math.max(0, a).toFixed(3)})`;
      x.fillRect(px, y, 1, 1);
    }
  }
  return canvasTex(c, 1, 1);
}
export function makeWaterTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const grd = x.createLinearGradient(0, 0, 0, 256); grd.addColorStop(0, '#4c8191'); grd.addColorStop(0.5, '#3c6f80'); grd.addColorStop(1, '#356477'); x.fillStyle = grd; x.fillRect(0, 0, 256, 256);
  let s = 17; const rng = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 110; i++) {
    const y = rng() * 256, x0 = rng() * 256, len = 18 + rng() * 70;
    x.strokeStyle = rng() > 0.45 ? `rgba(215,240,238,${0.08 + rng() * 0.24})` : `rgba(20,50,66,${0.12 + rng() * 0.2})`;
    x.lineWidth = 0.8 + rng() * 2.2; x.beginPath();
    for (let k = 0; k < 4; k++) { const px = x0 + k * len / 3, py = y + Math.sin(k * 1.4 + i) * 3.5; k ? x.lineTo(px, py) : x.moveTo(px, py); }
    x.stroke();
  }
  return canvasTex(c, 30, 30);
}
