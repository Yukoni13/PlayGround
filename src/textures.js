import * as THREE from '../vendor/three.module.min.js';
import { TAU } from './utils.js';

export function makeCanvas(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  draw(ctx, w, h);
  return c;
}

export function canvasTexture(canvas, { repeat = null, srgb = true, aniso = 4 } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  t.needsUpdate = true;
  return t;
}

function noiseBlotches(ctx, w, h, colors, count, minR, maxR, alpha = 0.3) {
  for (let i = 0; i < count; i++) {
    const x = Math.random() * w, y = Math.random() * h;
    const r = minR + Math.random() * (maxR - minR);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const col = colors[Math.floor(Math.random() * colors.length)];
    g.addColorStop(0, col.replace('A', String(alpha)));
    g.addColorStop(1, col.replace('A', '0'));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
}

export function makeGroundTexture() {
  const c = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#c9cbb8'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      const g = 150 + Math.floor(Math.random() * 95);
      ctx.fillStyle = `rgba(${g - 8},${g},${g - 22},${0.1 + Math.random() * 0.22})`;
      const r = 1 + Math.random() * 5;
      ctx.beginPath(); ctx.arc(Math.random() * w, Math.random() * h, r, 0, TAU); ctx.fill();
    }
    noiseBlotches(ctx, w, h, ['rgba(96,104,72,A)', 'rgba(214,205,168,A)', 'rgba(82,88,62,A)'], 26, 12, 42, 0.2);
    // grass blades
    for (let i = 0; i < 480; i++) {
      const x = Math.random() * w, y = Math.random() * h;
      const g = 120 + Math.floor(Math.random() * 90);
      ctx.strokeStyle = `rgba(${g - 25},${g},${g - 45},${0.22 + Math.random() * 0.3})`;
      ctx.lineWidth = 0.8 + Math.random();
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (Math.random() - 0.5) * 5, y - 2 - Math.random() * 6); ctx.stroke();
    }
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = `rgba(${110 + Math.random() * 40},${104 + Math.random() * 35},${88 + Math.random() * 30},0.5)`;
      ctx.beginPath(); ctx.ellipse(Math.random() * w, Math.random() * h, 1 + Math.random() * 2.5, 1 + Math.random() * 1.5, Math.random() * 3, 0, TAU); ctx.fill();
    }
  });
  return canvasTexture(c, { repeat: [72, 72], aniso: 8 });
}

export function makeWoodTexture() {
  const c = makeCanvas(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#7b5435'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      const y = Math.random() * h;
      ctx.strokeStyle = `rgba(${40 + Math.random() * 40},${24 + Math.random() * 25},${12 + Math.random() * 15},${0.2 + Math.random() * 0.35})`;
      ctx.lineWidth = 0.6 + Math.random() * 1.8;
      ctx.beginPath(); ctx.moveTo(0, y);
      ctx.bezierCurveTo(w * 0.3, y + (Math.random() - 0.5) * 7, w * 0.7, y + (Math.random() - 0.5) * 7, w, y);
      ctx.stroke();
    }
    for (let i = 0; i < 4; i++) {
      const x = Math.random() * w, y = Math.random() * h;
      ctx.strokeStyle = 'rgba(35,20,10,0.45)'; ctx.lineWidth = 1.5;
      for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.ellipse(x, y, k * 2.4, k * 1.3, 0.4, 0, TAU); ctx.stroke(); }
    }
    ctx.fillStyle = 'rgba(30,18,10,0.35)';
    for (let x = 0; x < w; x += 32) ctx.fillRect(x, 0, 1.5, h);
  });
  return canvasTexture(c, { repeat: [1, 1] });
}

export function makeThatchTexture() {
  const c = makeCanvas(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#a88a52'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 440; i++) {
      const x = Math.random() * w, y = Math.random() * h;
      const dark = Math.random() < 0.55;
      ctx.strokeStyle = dark ? `rgba(70,48,20,${0.15 + Math.random() * 0.3})` : `rgba(220,190,118,${0.15 + Math.random() * 0.28})`;
      ctx.lineWidth = 0.8 + Math.random() * 1.6;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (Math.random() - 0.5) * 8, y + 8 + Math.random() * 17); ctx.stroke();
    }
    for (let y = 24; y < h; y += 26) { ctx.fillStyle = 'rgba(55,35,15,0.26)'; ctx.fillRect(0, y, w, 3); }
  });
  return canvasTexture(c, { repeat: [1, 1] });
}

export function makeStoneTexture() {
  const c = makeCanvas(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#9a9b96'; ctx.fillRect(0, 0, w, h);
    noiseBlotches(ctx, w, h, ['rgba(60,64,62,A)', 'rgba(215,212,200,A)', 'rgba(88,96,82,A)'], 34, 8, 28, 0.3);
    ctx.strokeStyle = 'rgba(45,47,45,0.5)'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 10; i++) {
      let x = Math.random() * w, y = Math.random() * h;
      ctx.beginPath(); ctx.moveTo(x, y);
      for (let k = 0; k < 5; k++) { x += (Math.random() - 0.5) * 28; y += (Math.random() - 0.5) * 28; ctx.lineTo(x, y); }
      ctx.stroke();
    }
    for (let i = 0; i < 14; i++) {
      ctx.strokeStyle = `rgba(34,36,34,${0.15 + Math.random() * 0.2})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, i * 9.5 + 4); ctx.lineTo(w, i * 9.5 + 4 + Math.random() * 3); ctx.stroke();
    }
  });
  return canvasTexture(c, { repeat: [1, 1] });
}

export function makeGlowTexture() {
  const c = makeCanvas(128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.22, 'rgba(255,255,255,0.85)');
    g.addColorStop(0.55, 'rgba(255,255,255,0.22)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function makeDustTexture() {
  const c = makeCanvas(96, 96, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,0.68)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.3)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) {
      const x = w / 2 + (Math.random() - 0.5) * 38, y = h / 2 + (Math.random() - 0.5) * 38;
      const g2 = ctx.createRadialGradient(x, y, 0, x, y, 13);
      g2.addColorStop(0, 'rgba(255,255,255,0.14)'); g2.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(x, y, 13, 0, TAU); ctx.fill();
    }
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function makeRainTexture() {
  const c = makeCanvas(16, 64, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.35, 'rgba(220,238,255,0.65)');
    g.addColorStop(0.85, 'rgba(255,255,255,0.95)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(w / 2 - 1.5, 0, 3, h);
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function makeCrackTexture() {
  const c = makeCanvas(256, 256, (ctx, w, h) => {
    const cx = w / 2, cy = h / 2;
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 108);
    g.addColorStop(0, 'rgba(12,10,8,0.92)');
    g.addColorStop(0.32, 'rgba(22,17,12,0.72)');
    g.addColorStop(0.7, 'rgba(30,24,16,0.25)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 112, 0, TAU); ctx.fill();
    // radial cracks
    for (let i = 0; i < 13; i++) {
      const a = (i / 13) * TAU + Math.random() * 0.3;
      let x = cx + Math.cos(a) * 12, y = cy + Math.sin(a) * 12;
      ctx.strokeStyle = `rgba(10,8,6,${0.55 + Math.random() * 0.35})`;
      ctx.lineWidth = 3.6 - (i % 3) * 0.7;
      ctx.beginPath(); ctx.moveTo(x, y);
      for (let k = 0; k < 5; k++) {
        const len = 14 + Math.random() * 20;
        const aa = a + (Math.random() - 0.5) * 0.65;
        x += Math.cos(aa) * len; y += Math.sin(aa) * len;
        ctx.lineTo(x, y);
        if (Math.random() < 0.35) {
          ctx.moveTo(x, y);
          const ba = aa + (Math.random() < 0.5 ? 0.7 : -0.7);
          ctx.lineTo(x + Math.cos(ba) * (9 + Math.random() * 14), y + Math.sin(ba) * (9 + Math.random() * 14));
          ctx.moveTo(x, y);
        }
      }
      ctx.stroke();
    }
    // scorch specks
    for (let i = 0; i < 70; i++) {
      const a = Math.random() * TAU, r = 14 + Math.random() * 92;
      ctx.fillStyle = `rgba(8,7,6,${0.2 + Math.random() * 0.45})`;
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0.7 + Math.random() * 2.8, 0, TAU); ctx.fill();
    }
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function drawRune(ctx, x, y, s, seed) {
  const patterns = [
    [[0, -1, 0, 1], [0, -0.6, 0.7, -0.1], [0, 0.1, -0.6, 0.6]],
    [[0, -1, 0, 1], [0, -0.7, 0.65, -0.2], [0, -0.2, 0.65, 0.3]],
    [[-0.5, -1, 0.5, 1], [0.5, -1, -0.5, 1], [0, -0.5, 0, 0.5]],
    [[0, -1, 0, 1], [0, -0.5, 0.7, 0], [0, 0.5, -0.7, 0]],
    [[-0.6, -1, 0.6, 0], [-0.6, 0, 0.6, -1], [0, 0, 0, 1]],
    [[-0.6, 1, 0, -1], [0, -1, 0.6, 1]],
    [[-0.6, -1, 0.6, -0.2], [0.6, -0.2, -0.6, 0.5], [-0.6, 0.5, 0.6, 1]],
    [[0, -1, 0, 1], [0.55, -0.6, 0.55, 0.6]]
  ];
  const p = patterns[seed % patterns.length];
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = 'currentColor'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const seg of p) { ctx.beginPath(); ctx.moveTo(seg[0] * s, seg[1] * s); ctx.lineTo(seg[2] * s, seg[3] * s); ctx.stroke(); }
  ctx.restore();
}

export function makeRuneRingTexture() {
  const c = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2;
    ctx.strokeStyle = '#fff'; ctx.fillStyle = '#fff';
    ctx.shadowColor = '#fff'; ctx.shadowBlur = 9;
    ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, 238, 0, TAU); ctx.stroke();
    ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(cx, cy, 216, 0, TAU); ctx.stroke();
    ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, 158, 0, TAU); ctx.stroke();
    ctx.lineWidth = 1.5; ctx.setLineDash([7, 11]); ctx.beginPath(); ctx.arc(cx, cy, 183, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    ctx.lineWidth = 4.5;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      ctx.save(); ctx.translate(cx + Math.cos(a) * 198, cy + Math.sin(a) * 198); ctx.rotate(a + Math.PI / 2);
      drawRune(ctx, 0, 0, 17, i); ctx.restore();
    }
    // inner triangles
    ctx.lineWidth = 3;
    for (let k = 0; k < 2; k++) {
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU + k * Math.PI / 3 - Math.PI / 2;
        const x = cx + Math.cos(a) * 154, y = cy + Math.sin(a) * 154;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.stroke();
    }
    // cardinal diamonds
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      const x = cx + Math.cos(a) * 216, y = cy + Math.sin(a) * 216;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 4);
      ctx.fillRect(-10, -10, 20, 20); ctx.restore();
    }
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function makeRuneFaceTexture() {
  const c = makeCanvas(256, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = '#fff'; ctx.fillStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 5;
    ctx.lineWidth = 5; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.lineWidth = 2; ctx.strokeRect(20, 20, w - 40, h - 40);
    for (let i = 0; i < 7; i++) {
      ctx.save(); ctx.translate(40 + i * 29, h / 2); ctx.rotate(i % 2 ? 0 : Math.PI / 2);
      ctx.lineWidth = 5.5; drawRune(ctx, 0, 0, 21, i + 1); ctx.restore();
    }
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function makeShieldTexture() {
  const c = makeCanvas(256, 256, (ctx, w, h) => {
    const cx = 128, cy = 128;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#4b2a20'; ctx.beginPath(); ctx.arc(cx, cy, 122, 0, TAU); ctx.fill();
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(92,55,38,0.8)' : 'rgba(58,30,22,0.85)';
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 122, i / 14 * TAU, (i + 1) / 14 * TAU); ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = '#77736b'; ctx.lineWidth = 18; ctx.beginPath(); ctx.arc(cx, cy, 113, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#b08a48'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, 98, 0, TAU); ctx.stroke();
    // rune
    ctx.strokeStyle = '#ffb066'; ctx.lineCap = 'round'; ctx.lineWidth = 14;
    ctx.save(); ctx.translate(cx, cy); drawRune(ctx, 0, 0, 55, 2); ctx.restore();
    ctx.fillStyle = '#8c8880'; ctx.beginPath(); ctx.arc(cx, cy, 27, 0, TAU); ctx.fill();
    ctx.fillStyle = '#5a5752'; ctx.beginPath(); ctx.arc(cx, cy, 16, 0, TAU); ctx.fill();
    // dents
    ctx.strokeStyle = 'rgba(18,10,8,0.6)'; ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const a = i * 1.31, r = 70 + i * 6;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.lineTo(cx + Math.cos(a + 0.4) * (r + 14), cy + Math.sin(a + 0.4) * (r + 14)); ctx.stroke();
    }
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function makeBannerTexture(color = '#8c1f22', sigil = 'ϟ') {
  const c = makeCanvas(128, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, color); g.addColorStop(0.5, '#c74434'); g.addColorStop(1, color);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(0, 0, w, 18);
    ctx.strokeStyle = '#d8b26a'; ctx.lineWidth = 6; ctx.strokeRect(9, 14, w - 18, h - 48);
    ctx.fillStyle = '#f3d28a'; ctx.font = 'bold 110px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = '#000'; ctx.shadowBlur = 8;
    ctx.fillText(sigil, w / 2, h * 0.45);
    // swallow tail cut
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(w / 2, h - 52); ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function makeFlameTexture() {
  const c = makeCanvas(128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h * 0.68, 3, w / 2, h * 0.58, w * 0.46);
    g.addColorStop(0, 'rgba(255,255,225,1)');
    g.addColorStop(0.23, 'rgba(255,224,120,0.95)');
    g.addColorStop(0.5, 'rgba(255,132,36,0.72)');
    g.addColorStop(0.8, 'rgba(200,52,12,0.22)');
    g.addColorStop(1, 'rgba(120,20,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.04);
    ctx.bezierCurveTo(w * 0.66, h * 0.33, w * 0.94, h * 0.5, w * 0.82, h * 0.8);
    ctx.bezierCurveTo(w * 0.72, h * 0.98, w * 0.28, h * 0.98, w * 0.18, h * 0.8);
    ctx.bezierCurveTo(w * 0.06, h * 0.5, w * 0.36, h * 0.34, w * 0.5, h * 0.04);
    ctx.fill();
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// Detect whether a canvas pixel is opaque-ish (for rune circle 2D drawing)
export function makeMapParchmentTexture() {
  const c = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#d6c292'; ctx.fillRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w / 2, h / 2, 30, w / 2, h / 2, w * 0.72);
    g.addColorStop(0, 'rgba(255,238,196,0.35)'); g.addColorStop(0.7, 'rgba(110,82,40,0.18)'); g.addColorStop(1, 'rgba(45,30,12,0.65)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 22; i++) noiseBlotches(ctx, w, h, ['rgba(80,54,24,A)', 'rgba(250,232,188,A)'], 1, 10, 44, 0.16);
  });
  return canvasTexture(c);
}
