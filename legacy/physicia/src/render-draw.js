// PHYSICIA — primitives de dessin : armes, décors, icônes (Canvas 2D).
import { TAU, clamp } from './physics.js';
import { ENCHANT_DEFS, PROP_DEFS } from './data.js';

export const FONT = '"Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif';
export const DISPLAY = '"Palatino Linotype", "Book Antiqua", Palatino, Georgia, serif';
export const INK = '#f5f0e6';

export function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
export function lerp(a, b, t) { return a + (b - a) * t; }
export function hexToRgb(hex) {
  if (typeof hex !== 'string') return [255, 255, 255];
  let h = hex.replace('#', '');
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  if (h.length !== 6) return [255, 255, 255];
  const n = parseInt(h, 16);
  if (Number.isNaN(n)) return [255, 255, 255];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function rgba(hex, a) { const [r, g, b] = hexToRgb(hex); return `rgba(${r},${g},${b},${a})`; }
export function mix(hexA, hexB, t) {
  const a = hexToRgb(hexA), b = hexToRgb(hexB);
  return `rgb(${Math.round(lerp(a[0], b[0], t))},${Math.round(lerp(a[1], b[1], t))},${Math.round(lerp(a[2], b[2], t))})`;
}
export function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
export function lin(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [p, c] of stops) g.addColorStop(p, c);
  return g;
}
export function rad(ctx, x, y, r0, r1, stops) {
  const g = ctx.createRadialGradient(x, y, Math.max(0, r0), x, y, Math.max(0.01, r1));
  for (const [p, c] of stops) g.addColorStop(p, c);
  return g;
}
export function glowSpot(ctx, x, y, r, color, alpha = 1) {
  if (r <= 0 || alpha <= 0) return;
  const g = rad(ctx, x, y, 0, r, [[0, rgba(color, 0.75 * alpha)], [0.45, rgba(color, 0.28 * alpha)], [1, rgba(color, 0)]]);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.restore();
}
export function poly(ctx, pts, fill, stroke = null, lw = 1) {
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
export function seg(ctx, a, b, color, lw, cap = 'round') {
  ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = cap; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
}
export function starPath(ctx, x, y, r1, r2, n, rot = 0) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 === 0 ? r1 : r2;
    const a = rot + (i * Math.PI) / n;
    const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

// ─────────────────────────── ARMES ───────────────────────────
// Repère local : l'arme est centrée sur (0,0), la lame pointe vers +x, le manche vers -x.
export function drawWeapon(ctx, w, opts = {}) {
  if (!w) return;
  const L = w.length, W = w.width;
  const pal = w.palette || ['#dfe7ee', '#4a4f57', '#ffb454'];
  const steel = pal[0], dark = pal[1], acc = pal[2];
  const ench = opts.enchant && ENCHANT_DEFS[opts.enchant] ? ENCHANT_DEFS[opts.enchant].color : null;
  const glowCol = opts.auraCol || ench || (w.special ? acc : null);
  const t = opts.time || 0;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (glowCol && (opts.held || opts.aura || opts.specialGlow !== false)) {
    ctx.shadowColor = glowCol; ctx.shadowBlur = opts.held ? 10 : 14;
  }
  const bob = Math.sin(t * 2.2 + (opts.seed || 0)) * (opts.bob ?? 0);
  ctx.translate(0, bob);

  const metal = (h, light = steel) => lin(ctx, 0, -h, 0, h, [[0, dark], [0.28, light], [0.5, '#ffffff'], [0.7, light], [1, dark]]);
  const wood = lin(ctx, 0, -W * 0.4, 0, W * 0.4, [[0, mix(pal[1], '#000000', 0.25)], [0.45, pal[0]], [1, pal[1]]]);
  const blade = (x0, x1, h, tipLen, ridge = true) => {
    const xm = x1 - tipLen;
    ctx.beginPath();
    ctx.moveTo(x0, -h); ctx.lineTo(xm, -h); ctx.lineTo(x1, 0); ctx.lineTo(xm, h); ctx.lineTo(x0, h); ctx.closePath();
    ctx.fillStyle = metal(h);
    ctx.fill();
    ctx.strokeStyle = rgba(dark, 0.9); ctx.lineWidth = Math.max(1.2, h * 0.12); ctx.stroke();
    if (ridge) {
      ctx.strokeStyle = rgba('#ffffff', 0.55); ctx.lineWidth = Math.max(1, h * 0.12);
      ctx.beginPath(); ctx.moveTo(x0 + h, 0); ctx.lineTo(xm - tipLen * 0.2, 0); ctx.stroke();
    }
  };
  const handle = (x0, x1, lw, color = dark) => {
    seg(ctx, { x: x0, y: 0 }, { x: x1, y: 0 }, mix(color, '#000000', 0.35), lw + 2.4);
    seg(ctx, { x: x0, y: 0 }, { x: x1, y: 0 }, color, lw);
  };

  switch (w.kind) {
    case 'dagger': {
      const gx = -L / 2 + L * 0.3;
      handle(-L / 2 + 2, gx - 3, Math.max(3.2, W * 0.42), dark);
      ctx.strokeStyle = rgba(steel, 0.55); ctx.lineWidth = 1;
      for (let x = -L / 2 + 5; x < gx - 4; x += 4) { ctx.beginPath(); ctx.moveTo(x, -W * 0.18); ctx.lineTo(x + 2.4, W * 0.18); ctx.stroke(); }
      ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(-L / 2 + 2, 0, Math.max(2.4, W * 0.24), 0, TAU); ctx.fill();
      rr(ctx, gx - 1.6, -W * 0.55, 3.4, W * 1.1, 1.5); ctx.fillStyle = mix(acc, dark, 0.25); ctx.fill();
      blade(gx, L / 2, Math.max(2.2, W * 0.42), L * 0.22);
      break;
    }
    case 'sword':
    case 'greatsword': {
      const big = w.kind === 'greatsword';
      const gx = -L / 2 + L * (big ? 0.2 : 0.24);
      handle(-L / 2 + 3, gx - 3, Math.max(3.2, W * (big ? 0.42 : 0.38)), dark);
      ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(-L / 2 + 2, 0, Math.max(2.6, W * (big ? 0.32 : 0.26)), 0, TAU); ctx.fill();
      rr(ctx, gx - 2.5, -W * (big ? 1.05 : 0.9), 5, W * (big ? 2.1 : 1.8), 2); ctx.fillStyle = mix(steel, dark, 0.35); ctx.fill();
      ctx.strokeStyle = rgba(dark, 0.9); ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(gx, 0, Math.max(2, W * 0.2), 0, TAU); ctx.fill();
      const h = Math.max(2.6, W * (big ? 0.5 : 0.46));
      blade(gx + 2, L / 2, h, L * (big ? 0.11 : 0.15));
      if (big) {
        ctx.strokeStyle = rgba(dark, 0.6); ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(gx + 8, -h * 0.35); ctx.lineTo(L * 0.4, -h * 0.35); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(gx + 8, h * 0.35); ctx.lineTo(L * 0.4, h * 0.35); ctx.stroke();
      }
      break;
    }
    case 'katana': {
      const gx = -L / 2 + L * 0.25;
      handle(-L / 2 + 2, gx - 4, Math.max(3.4, W * 0.4), dark);
      ctx.strokeStyle = rgba(acc, 0.85); ctx.lineWidth = 1.2;
      for (let i = 0; i < 5; i++) {
        const x = -L / 2 + 7 + i * ((gx - 10 + L / 2) / 5);
        ctx.beginPath(); ctx.moveTo(x, -W * 0.16); ctx.lineTo(x + 4, 0); ctx.lineTo(x, W * 0.16); ctx.stroke();
      }
      ctx.save(); ctx.translate(gx, 0);
      ctx.fillStyle = mix(acc, '#ffffff', 0.35); ctx.shadowColor = acc; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.ellipse(0, 0, 3, W * 0.7, 0, 0, TAU); ctx.fill();
      ctx.restore();
      const h = Math.max(2.4, W * 0.42);
      const curve = L * 0.07;
      ctx.beginPath();
      ctx.moveTo(gx + 2, -h);
      ctx.quadraticCurveTo(gx + L * 0.28, -h - curve, L / 2, -curve - h * 0.3);
      ctx.lineTo(L / 2 - 2, -curve + h * 0.25);
      ctx.quadraticCurveTo(gx + L * 0.26, h * 0.55 - curve * 0.2, gx + 2, h);
      ctx.closePath();
      ctx.fillStyle = lin(ctx, gx, -h, L / 2, h, [[0, '#f6fdff'], [0.45, pal[0]], [0.75, '#ff7ae0'], [1, '#6ff7ff']]);
      ctx.fill(); ctx.strokeStyle = rgba(dark, 0.9); ctx.lineWidth = 1.3; ctx.stroke();
      ctx.strokeStyle = rgba('#ffffff', 0.85); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(gx + 6, -h * 0.5); ctx.quadraticCurveTo(gx + L * 0.28, -h * 0.5 - curve, L / 2 - 8, -curve - h * 0.1); ctx.stroke();
      break;
    }
    case 'propulsive': {
      const gx = -L / 2 + L * 0.27;
      handle(-L / 2 + 3, gx - 8, Math.max(3.6, W * 0.34), dark);
      rr(ctx, gx - 9, -W * 0.56, 18, W * 1.12, 5); ctx.fillStyle = lin(ctx, 0, -W * 0.56, 0, W * 0.56, [[0, dark], [0.5, steel], [1, dark]]); ctx.fill();
      ctx.strokeStyle = rgba(acc, 0.9); ctx.lineWidth = 1.6; ctx.stroke();
      ctx.save(); ctx.fillStyle = rgba(acc, 0.85); ctx.shadowColor = acc; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.ellipse(gx - 10, 0, 3.2, W * 0.34, 0, 0, TAU); ctx.fill(); ctx.restore();
      blade(gx + 9, L / 2, Math.max(2.6, W * 0.44), L * 0.16);
      ctx.strokeStyle = rgba(acc, 0.85); ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(gx + 14, 0); ctx.lineTo(L * 0.4, 0); ctx.stroke();
      if (opts.thrusting) {
        const fl = 14 + Math.random() * 16;
        const fg = lin(ctx, gx - 12, 0, gx - 12 - fl, 0, [[0, rgba('#fff3c4', 0.95)], [0.4, rgba(acc, 0.8)], [1, rgba(acc, 0)]]);
        ctx.fillStyle = fg; ctx.beginPath();
        ctx.moveTo(gx - 11, -W * 0.34); ctx.lineTo(gx - 11 - fl, 0); ctx.lineTo(gx - 11, W * 0.34); ctx.closePath(); ctx.fill();
      }
      break;
    }
    case 'axe':
    case 'thunderaxe': {
      const thunder = w.kind === 'thunderaxe';
      const headX = L * 0.26;
      handle(-L / 2 + 2, headX + L * 0.06, Math.max(3.6, W * (thunder ? 0.22 : 0.18)), thunder ? mix(dark, acc, 0.2) : dark);
      if (thunder) {
        ctx.strokeStyle = rgba(acc, 0.85); ctx.lineWidth = 1.4;
        for (let i = 0; i < 4; i++) {
          const x = -L * 0.34 + i * L * 0.13;
          ctx.beginPath(); ctx.moveTo(x, -W * 0.1); ctx.lineTo(x + 6, 0); ctx.lineTo(x, W * 0.1); ctx.stroke();
        }
      }
      const aL = Math.max(18, L * 0.25);
      const hh = W * (thunder ? 1.25 : 1.08);
      const drawBit = (dir) => {
        ctx.beginPath();
        ctx.moveTo(headX - aL * 0.45, dir * W * 0.16);
        ctx.quadraticCurveTo(headX - aL * 0.2, dir * hh * 0.65, headX + aL * 0.22, dir * hh * 0.95);
        ctx.quadraticCurveTo(headX + aL * 0.72, dir * hh * 1.02, headX + aL * 0.62, dir * hh * 0.52);
        ctx.quadraticCurveTo(headX + aL * 0.34, dir * hh * 0.18, headX + aL * 0.16, dir * W * 0.12);
        ctx.closePath();
        ctx.fillStyle = thunder
          ? lin(ctx, 0, dir * W * 0.1, 0, dir * hh, [[0, steel], [0.55, '#8fd8e8'], [1, acc]])
          : lin(ctx, 0, dir * W * 0.1, 0, dir * hh, [[0, dark], [0.45, steel], [0.75, '#ffffff'], [1, steel]]);
        ctx.fill();
        ctx.strokeStyle = rgba(dark, 0.9); ctx.lineWidth = 1.4; ctx.stroke();
        if (thunder) {
          ctx.save(); ctx.shadowColor = acc; ctx.shadowBlur = 12; ctx.strokeStyle = '#dffbff'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.moveTo(headX + aL * 0.28, dir * hh * 0.82); ctx.quadraticCurveTo(headX + aL * 0.56, dir * hh * 0.72, headX + aL * 0.54, dir * hh * 0.45); ctx.stroke();
          ctx.restore();
        }
      };
      drawBit(-1); drawBit(1);
      if (thunder) {
        ctx.save(); ctx.shadowColor = acc; ctx.shadowBlur = 10;
        ctx.fillStyle = '#bff6ff'; ctx.beginPath(); ctx.arc(headX, 0, W * 0.26, 0, TAU); ctx.fill(); ctx.restore();
        ctx.strokeStyle = rgba(dark, 0.8); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(headX, 0, W * 0.3, 0, TAU); ctx.stroke();
        const sp = Math.sin(t * 14) * W * 0.2;
        ctx.strokeStyle = rgba('#dffbff', 0.8); ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(headX, -W * 0.3); ctx.lineTo(headX + sp, -W * 0.62); ctx.lineTo(headX - sp * 0.4, -W * 0.78); ctx.stroke();
      }
      break;
    }
    case 'scythe': {
      const shaftTop = L * 0.3;
      handle(-L / 2 + 2, shaftTop, Math.max(3.6, W * 0.4), dark);
      ctx.strokeStyle = rgba(acc, 0.55); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-L * 0.25, 0); ctx.lineTo(L * 0.12, 0); ctx.stroke();
      if (w.id === 'faux_os') {
        ctx.fillStyle = pal[0]; ctx.strokeStyle = dark; ctx.lineWidth = 1.4;
        for (const s of [-1, 1]) {
          ctx.beginPath(); ctx.arc(-L / 2 + 2 + (s < 0 ? 0 : 5), s * 3.4, 5, 0, TAU); ctx.fill(); ctx.stroke();
        }
        ctx.beginPath(); ctx.ellipse(-L / 2 + 2, 0, 7, 6, 0, 0, TAU); ctx.fillStyle = pal[0]; ctx.fill(); ctx.stroke();
      } else {
        rr(ctx, -L / 2, -W * 0.36, 8, W * 0.72, 3); ctx.fillStyle = mix(acc, dark, 0.3); ctx.fill();
      }
      const sweepX = L * 0.5, drop = L * 0.24;
      ctx.beginPath();
      ctx.moveTo(shaftTop - 2, -W * 0.42);
      ctx.quadraticCurveTo(L * 0.37, -drop * 1.15, sweepX, -drop * 0.55);
      ctx.quadraticCurveTo(L * 0.36, -drop * 0.48, shaftTop + 1, W * 0.5);
      ctx.closePath();
      ctx.fillStyle = lin(ctx, shaftTop, 0, sweepX, -drop, [[0, dark], [0.4, steel], [0.72, '#ffffff'], [1, mix(steel, acc, 0.45)]]);
      ctx.fill();
      ctx.strokeStyle = rgba(dark, 0.9); ctx.lineWidth = 1.4; ctx.stroke();
      ctx.save(); ctx.strokeStyle = rgba(acc, 0.9); ctx.lineWidth = 1.8; ctx.shadowColor = acc; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.moveTo(shaftTop + 2, -W * 0.3); ctx.quadraticCurveTo(L * 0.38, -drop * 1.02, sweepX - 1, -drop * 0.58); ctx.stroke();
      ctx.restore();
      break;
    }
    case 'spear': {
      handle(-L / 2 + 2, L * 0.33, Math.max(3.2, W * 0.46), pal[1]);
      ctx.strokeStyle = rgba(pal[0], 0.5); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-L * 0.4, -W * 0.1); ctx.lineTo(L * 0.24, -W * 0.1); ctx.stroke();
      rr(ctx, -L / 2, -W * 0.36, 8, W * 0.72, 3); ctx.fillStyle = mix(acc, dark, 0.25); ctx.fill();
      const ty0 = L * 0.28, ty1 = L / 2;
      ctx.beginPath(); ctx.moveTo(ty0, -W * 0.1); ctx.lineTo(ty0 + L * 0.07, -W * 0.95); ctx.lineTo(ty1, 0); ctx.lineTo(ty0 + L * 0.07, W * 0.95); ctx.lineTo(ty0, W * 0.1); ctx.closePath();
      ctx.fillStyle = metal(W); ctx.fill(); ctx.strokeStyle = rgba(dark, 0.9); ctx.lineWidth = 1.3; ctx.stroke();
      rr(ctx, ty0 - 2, -W * 0.55, 5, W * 1.1, 2); ctx.fillStyle = acc; ctx.fill();
      break;
    }
    case 'flail': {
      handle(-L / 2 + 2, L * 0.06, Math.max(3.6, W * 0.34), dark);
      ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(-L / 2 + 2, 0, W * 0.22, 0, TAU); ctx.fill();
      rr(ctx, L * 0.02, -W * 0.3, W * 0.34, W * 0.6, 3); ctx.fillStyle = steel; ctx.fill();
      const bx = L * 0.27, by = -W * 0.95, br = Math.max(7, W * 0.48);
      ctx.strokeStyle = mix(steel, dark, 0.5); ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(L * 0.08, 0); ctx.quadraticCurveTo(L * 0.2, by * 0.25, bx, by + br * 0.6); ctx.stroke();
      ctx.strokeStyle = rgba('#ffffff', 0.4); ctx.lineWidth = 1; ctx.stroke();
      ctx.save(); ctx.translate(bx, by); ctx.rotate(t * 2.4);
      ctx.fillStyle = mix(steel, dark, 0.3); ctx.strokeStyle = dark; ctx.lineWidth = 1.2;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        ctx.beginPath(); ctx.moveTo(Math.cos(a) * br * 0.7, Math.sin(a) * br * 0.7);
        ctx.lineTo(Math.cos(a + 0.22) * br * 1.45, Math.sin(a + 0.22) * br * 1.45);
        ctx.lineTo(Math.cos(a + 0.44) * br * 0.7, Math.sin(a + 0.44) * br * 0.7); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(0, 0, br, 0, TAU); ctx.fillStyle = metal(br); ctx.fill(); ctx.stroke();
      ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(-br * 0.25, -br * 0.25, br * 0.22, 0, TAU); ctx.fill();
      ctx.restore();
      break;
    }
    case 'hammer': {
      const headX = L * 0.3;
      handle(-L / 2 + 2, headX, Math.max(3.8, W * 0.2), pal[1]);
      const headW = Math.max(18, W * 1.02), headH = W * 1.62;
      rr(ctx, headX - headW / 2, -headH / 2, headW, headH, Math.min(7, headW * 0.25));
      ctx.fillStyle = lin(ctx, headX - headW / 2, -headH / 2, headX + headW / 2, headH / 2, [[0, dark], [0.3, steel], [0.52, '#ffffff'], [0.78, steel], [1, dark]]);
      ctx.fill(); ctx.strokeStyle = rgba(dark, 0.95); ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = rgba(acc, 0.85); rr(ctx, headX - headW * 0.12, -headH / 2, headW * 0.24, headH, 2); ctx.fill();
      ctx.strokeStyle = rgba(dark, 0.5); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(headX - headW * 0.32, -headH / 2 + 3); ctx.lineTo(headX - headW * 0.32, headH / 2 - 3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(headX + headW * 0.32, -headH / 2 + 3); ctx.lineTo(headX + headW * 0.32, headH / 2 - 3); ctx.stroke();
      if (w.id === 'maillet_sismique') {
        ctx.save(); ctx.shadowColor = acc; ctx.shadowBlur = 10; ctx.strokeStyle = acc; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(headX - headW * 0.25, -headH * 0.15); ctx.lineTo(headX - headW * 0.05, -headH * 0.32); ctx.lineTo(headX + headW * 0.08, -headH * 0.12); ctx.lineTo(headX + headW * 0.28, -headH * 0.3); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(headX - headW * 0.26, headH * 0.2); ctx.lineTo(headX, headH * 0.04); ctx.lineTo(headX + headW * 0.24, headH * 0.24); ctx.stroke();
        ctx.restore();
      }
      break;
    }
    case 'mace': {
      const headX = L * 0.31;
      handle(-L / 2 + 2, headX, Math.max(4, W * 0.17), pal[1]);
      const hw = W * 0.72, hh = W * 1.05;
      ctx.fillStyle = lin(ctx, -hw, -hh, hw, hh, [[0, dark], [0.4, '#b9b2a4'], [0.65, '#f1eadb'], [1, pal[1]]]);
      ctx.strokeStyle = rgba('#0b0910', 0.9); ctx.lineWidth = 1.8;
      for (const [dx, dy, r] of [[0, 0, hh], [-1, 0, hh * 0.8], [1, 0, hh * 0.8], [0, -1, hw], [0, 1, hw]]) {
        ctx.save(); ctx.translate(headX + dx * hw * 0.5, dy * hh * 0.45); ctx.rotate(Math.atan2(dy, dx) + Math.PI / 2);
        starPath(ctx, 0, 0, r, r * 0.62, 6, 0.3); ctx.fill(); ctx.stroke(); ctx.restore();
      }
      ctx.beginPath(); ctx.arc(headX, 0, hw * 0.78, 0, TAU); ctx.fillStyle = lin(ctx, headX - hw, -hh, headX + hw, hh, [[0, dark], [0.45, steel], [0.62, '#fff5e6'], [1, steel]]); ctx.fill(); ctx.stroke();
      ctx.fillStyle = rgba(acc, 0.8); ctx.beginPath(); ctx.arc(headX, 0, hw * 0.26, 0, TAU); ctx.fill();
      break;
    }
    case 'pillar': {
      const x0 = -L / 2 + 3, x1 = L / 2 - 3, h = W * 0.5;
      rr(ctx, x0, -h, x1 - x0, h * 2, 4); ctx.fillStyle = lin(ctx, 0, -h, 0, h, [[0, '#565b57'], [0.22, '#c6cbc4'], [0.5, '#f0f1ea'], [0.8, '#a5aaa3'], [1, '#3e423f']]); ctx.fill();
      ctx.strokeStyle = rgba('#0e0d12', 0.9); ctx.lineWidth = 2; ctx.stroke();
      ctx.strokeStyle = rgba('#2e332f', 0.55); ctx.lineWidth = 2;
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x0 + 7, i * h * 0.32); ctx.lineTo(x1 - 7, i * h * 0.32); ctx.stroke(); }
      for (const ex of [x0, x1]) {
        rr(ctx, ex - 5, -h * 1.13, 10 + (ex === x0 ? 0 : 0), h * 2.26, 3);
        ctx.fillStyle = lin(ctx, 0, -h * 1.13, 0, h * 1.13, [[0, '#777c74'], [0.5, '#dedfd7'], [1, '#4a4e49']]); ctx.fill();
        ctx.strokeStyle = rgba('#0e0d12', 0.9); ctx.lineWidth = 1.8; ctx.stroke();
      }
      ctx.save(); ctx.shadowColor = acc; ctx.shadowBlur = 10; ctx.strokeStyle = acc; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x0 + 22, -h * 0.55); ctx.lineTo(x0 + 44, -h * 0.2); ctx.lineTo(x0 + 34, h * 0.08); ctx.lineTo(x0 + 64, h * 0.5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x0 + 69, -h * 0.5); ctx.lineTo(x0 + 88, -h * 0.15); ctx.lineTo(x0 + 80, h * 0.16); ctx.stroke();
      ctx.restore();
      break;
    }
    case 'gun': {
      // Crosse en bois
      ctx.beginPath();
      ctx.moveTo(-L / 2, -W * 0.12); ctx.lineTo(-L * 0.12, -W * 0.3); ctx.lineTo(-L * 0.06, W * 0.16); ctx.lineTo(-L * 0.34, W * 0.62); ctx.lineTo(-L / 2, W * 0.58); ctx.lineTo(-L * 0.38, W * 0.18); ctx.closePath();
      ctx.fillStyle = wood; ctx.fill(); ctx.strokeStyle = rgba(dark, 0.95); ctx.lineWidth = 1.6; ctx.stroke();
      // Canon
      rr(ctx, -L * 0.1, -W * 0.32, L * 0.58, W * 0.34, 2.5); ctx.fillStyle = lin(ctx, 0, -W * 0.32, 0, 0, [[0, '#f4f6f7'], [0.45, steel], [1, '#2b2d30']]); ctx.fill(); ctx.stroke();
      rr(ctx, L * 0.42, -W * 0.4, L * 0.07, W * 0.5, 2); ctx.fillStyle = mix(steel, dark, 0.35); ctx.fill();
      // Chien / platine
      ctx.fillStyle = acc; ctx.beginPath(); ctx.moveTo(-L * 0.06, -W * 0.32); ctx.lineTo(-L * 0.13, -W * 0.78); ctx.lineTo(-L * 0.02, -W * 0.82); ctx.lineTo(L * 0.03, -W * 0.32); ctx.closePath(); ctx.fill(); ctx.strokeStyle = rgba(dark, 0.9); ctx.lineWidth = 1.2; ctx.stroke();
      ctx.strokeStyle = rgba(steel, 0.9); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(L * 0.09, W * 0.14, W * 0.2, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      rr(ctx, -L * 0.11, -W * 0.03, W * 0.18, W * 0.52, 2); ctx.fillStyle = dark; ctx.fill();
      if (opts.ammo === 0) { ctx.fillStyle = rgba('#ff5d73', 0.8); ctx.beginPath(); ctx.arc(L * 0.1, -W * 0.16, 2.2, 0, TAU); ctx.fill(); }
      break;
    }
    case 'cannon': {
      handle(-L * 0.36, -L * 0.15, W * 0.24, dark);
      ctx.beginPath();
      ctx.moveTo(-L * 0.36, -W * 0.26); ctx.lineTo(L * 0.34, -W * 0.46); ctx.lineTo(L * 0.48, -W * 0.5); ctx.lineTo(L * 0.48, W * 0.5); ctx.lineTo(L * 0.34, W * 0.46); ctx.lineTo(-L * 0.36, W * 0.36); ctx.closePath();
      ctx.fillStyle = lin(ctx, 0, -W * 0.5, 0, W * 0.5, [[0, '#3a3f44'], [0.25, steel], [0.48, '#f6f8fa'], [0.72, '#5b636a'], [1, '#202327']]); ctx.fill();
      ctx.strokeStyle = rgba('#0b0910', 0.95); ctx.lineWidth = 2; ctx.stroke();
      rr(ctx, L * 0.3, -W * 0.56, W * 0.24, W * 1.12, 3); ctx.fillStyle = lin(ctx, 0, -W * 0.56, 0, W * 0.56, [[0, '#5e646b'], [0.5, '#eef2f5'], [1, '#2f3338']]); ctx.fill(); ctx.stroke();
      rr(ctx, -L * 0.28, -W * 0.4, W * 0.16, W * 0.82, 2); ctx.fillStyle = acc; ctx.fill();
      // Mèche
      ctx.strokeStyle = rgba(acc, 0.95); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-L * 0.34, -W * 0.34); ctx.quadraticCurveTo(-L * 0.42, -W * 0.75, -L * 0.3, -W * 0.82); ctx.stroke();
      glowSpot(ctx, -L * 0.3, -W * 0.82, 7, '#ffb15e', 0.9);
      ctx.fillStyle = rgba('#0b0910', 0.95); ctx.beginPath(); ctx.ellipse(L * 0.49, 0, 3, W * 0.32, 0, 0, TAU); ctx.fill();
      break;
    }
    case 'flamethrower': {
      // Crosse
      ctx.beginPath(); ctx.moveTo(-L / 2, -W * 0.1); ctx.lineTo(-L * 0.26, -W * 0.32); ctx.lineTo(-L * 0.1, W * 0.12); ctx.lineTo(-L * 0.24, W * 0.58); ctx.lineTo(-L / 2, W * 0.5); ctx.closePath();
      ctx.fillStyle = wood; ctx.fill(); ctx.strokeStyle = rgba(dark, 0.95); ctx.lineWidth = 1.5; ctx.stroke();
      // Tuyau + lance
      rr(ctx, -L * 0.22, -W * 0.36, L * 0.58, W * 0.26, 4); ctx.fillStyle = lin(ctx, 0, -W * 0.36, 0, -W * 0.1, [[0, '#f2f4f0'], [0.5, steel], [1, '#31322f']]); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(L * 0.32, -W * 0.56); ctx.lineTo(L * 0.5, -W * 0.72); ctx.lineTo(L * 0.5, W * 0.02); ctx.lineTo(L * 0.32, -W * 0.1); ctx.closePath();
      ctx.fillStyle = lin(ctx, 0, -W * 0.72, 0, W * 0.02, [[0, dark], [0.5, steel], [1, dark]]); ctx.fill(); ctx.stroke();
      ctx.fillStyle = rgba('#0b0910', 0.9); ctx.beginPath(); ctx.ellipse(L * 0.5, -W * 0.35, 2.4, W * 0.32, 0, 0, TAU); ctx.fill();
      // Réservoir
      const tankG = lin(ctx, 0, W * 0.1, 0, W * 0.92, [[0, '#ffd27a'], [0.35, acc], [0.8, '#a4441c'], [1, '#3d1c0d']]);
      rr(ctx, -L * 0.28, W * 0.14, L * 0.44, W * 0.68, W * 0.3); ctx.fillStyle = tankG; ctx.fill(); ctx.strokeStyle = rgba('#160b08', 0.95); ctx.lineWidth = 1.6; ctx.stroke();
      rr(ctx, -L * 0.2, W * 0.14, 4, W * 0.68, 2); ctx.fillStyle = rgba('#2a1710', 0.75); ctx.fill();
      rr(ctx, -L * 0.03, W * 0.14, 4, W * 0.68, 2); ctx.fillStyle = rgba('#2a1710', 0.75); ctx.fill();
      const fuel = opts.fuel ?? 1;
      ctx.fillStyle = rgba('#3a1d12', 0.7); rr(ctx, -L * 0.22, W * 0.38, L * 0.32, 4, 2); ctx.fill();
      ctx.fillStyle = '#ffe2a0'; rr(ctx, -L * 0.22, W * 0.38, L * 0.32 * clamp(fuel, 0, 1), 4, 2); ctx.fill();
      if (opts.flaming) {
        glowSpot(ctx, L * 0.52, -W * 0.35, 22, '#ff9a3c', 0.85);
      }
      break;
    }
    case 'card': {
      const cw = Math.max(20, L * 0.86), ch = Math.max(30, W * 6.2);
      ctx.save(); ctx.shadowColor = 'rgba(255,246,225,0.65)'; ctx.shadowBlur = 10;
      rr(ctx, -cw / 2, -ch / 2, cw, ch, 4); ctx.fillStyle = lin(ctx, -cw / 2, -ch / 2, cw / 2, ch / 2, [[0, '#fffaf0'], [0.55, '#f1e3cc'], [1, '#d8c3a5']]); ctx.fill();
      ctx.shadowBlur = 0; ctx.strokeStyle = '#2b2b38'; ctx.lineWidth = 1.2; ctx.stroke();
      rr(ctx, -cw / 2 + 2.5, -ch / 2 + 2.5, cw - 5, ch - 5, 2.5); ctx.strokeStyle = rgba('#b3243b', 0.9); ctx.lineWidth = 1; ctx.stroke();
      ctx.restore();
      // Motif trèfle
      const sy = -ch * 0.06, sr = cw * 0.16;
      ctx.fillStyle = '#b3243b';
      for (const [dx, dy] of [[0, -sr * 0.85], [-sr * 0.85, 0], [sr * 0.85, 0]]) { ctx.beginPath(); ctx.arc(dx, sy + dy, sr, 0, TAU); ctx.fill(); }
      ctx.beginPath(); ctx.moveTo(0, sy + sr * 0.4); ctx.lineTo(-sr * 0.45, sy + sr * 1.75); ctx.lineTo(sr * 0.45, sy + sr * 1.75); ctx.closePath(); ctx.fill();
      ctx.fillStyle = rgba('#b3243b', 0.85); ctx.font = `700 ${Math.max(6, cw * 0.28)}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('A', -cw * 0.25, -ch * 0.34); ctx.fillText('A', cw * 0.25, ch * 0.34);
      break;
    }
    case 'bat': {
      handle(-L / 2 + 2, -L * 0.12, Math.max(3.2, W * 0.24), dark);
      ctx.beginPath();
      ctx.moveTo(-L * 0.16, -W * 0.16); ctx.quadraticCurveTo(L * 0.18, -W * 0.34, L / 2, -W * 0.36);
      ctx.quadraticCurveTo(L * 0.54, 0, L / 2, W * 0.36); ctx.quadraticCurveTo(L * 0.18, W * 0.34, -L * 0.16, W * 0.16); ctx.closePath();
      ctx.fillStyle = lin(ctx, 0, -W * 0.4, 0, W * 0.4, [[0, '#6b4e30'], [0.3, pal[0]], [0.55, '#ffe9be'], [0.82, pal[0]], [1, '#4c341f']]); ctx.fill();
      ctx.strokeStyle = rgba('#1b120a', 0.95); ctx.lineWidth = 1.6; ctx.stroke();
      ctx.strokeStyle = rgba('#3b2715', 0.55); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-L * 0.1, -W * 0.08); ctx.quadraticCurveTo(L * 0.2, -W * 0.16, L * 0.46, -W * 0.14); ctx.stroke();
      for (const bx of [-L * 0.08, L * 0.14, L * 0.34]) {
        seg(ctx, { x: bx, y: -W * 0.3 }, { x: bx, y: W * 0.3 }, '#c5d1d8', 2.4);
      }
      ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(-L / 2 + 2, 0, Math.max(2.4, W * 0.16), 0, TAU); ctx.fill();
      // Éclairille
      ctx.save(); ctx.shadowColor = acc; ctx.shadowBlur = 12; ctx.strokeStyle = '#fff6c0'; ctx.lineWidth = 1.7;
      const sx = L * 0.26, sy = -W * 0.16;
      ctx.beginPath(); ctx.moveTo(sx - 5, sy - 7); ctx.lineTo(sx + 2, sy - 2); ctx.lineTo(sx - 2, sy + 2); ctx.lineTo(sx + 5, sy + 8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx + 9, sy - 5); ctx.lineTo(sx + 3, sy + 1); ctx.lineTo(sx + 8, sy + 5); ctx.stroke();
      ctx.restore();
      break;
    }
    default: {
      const gx = -L / 2 + L * 0.26;
      handle(-L / 2 + 2, gx - 2, Math.max(3.2, W * 0.4), dark);
      blade(gx, L / 2, Math.max(2.4, W * 0.46), L * 0.18);
    }
  }

  // Enchantement : petit sceau à la garde
  if (ench) {
    ctx.shadowBlur = 0;
    const gx = -L / 2 + Math.max(8, L * 0.22);
    ctx.save(); ctx.translate(gx, 0); ctx.rotate(t * 1.2);
    ctx.strokeStyle = rgba(ench, 0.85); ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(0, 0, Math.max(5, W * 0.42), 0, TAU); ctx.stroke();
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 4, Math.sin(a) * 4); ctx.lineTo(Math.cos(a) * 8, Math.sin(a) * 8); ctx.stroke(); }
    ctx.restore();
  }
  ctx.restore();
}

/** Aperçu d'arme pour la fiche Arsenal (canvas dédié). */
export function drawWeaponPreview(canvas, w) {
  if (!canvas || !w) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cw = Math.max(220, Math.round(canvas.clientWidth || 340));
  const ch = Math.max(110, Math.round(canvas.clientHeight || 132));
  canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cw, ch);
  const pal = w.palette || ['#dfe7ee', '#4a4f57', '#ffb454'];
  const tierGlow = w.tier ? (w.rarity === 'special' ? '#6fe7ff' : pal[0]) : pal[0];
  const g = rad(ctx, cw * 0.5, ch * 0.5, 8, cw * 0.55, [[0, rgba(tierGlow, 0.24)], [0.55, rgba(tierGlow, 0.07)], [1, 'rgba(0,0,0,0)']]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
  // motifs de fond
  ctx.strokeStyle = rgba('#ffffff', 0.06); ctx.lineWidth = 1;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(cw * 0.5, ch * 0.5, 24 + i * 18, 0, TAU); ctx.stroke(); }
  const pad = 30;
  const scale = Math.min((cw - pad * 2 - 44) / Math.max(30, w.length), (ch - 26) / Math.max(40, w.width * 2.4), 2.4);
  ctx.save();
  ctx.translate(cw * 0.5, ch * 0.5 + 2);
  ctx.rotate(-0.36);
  ctx.scale(scale, scale);
  ctx.globalAlpha = 0.4; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(2, 8, w.length * 0.48, Math.max(7, w.width * 0.5), 0, 0, TAU); ctx.fill();
  ctx.globalAlpha = 1;
  drawWeapon(ctx, w, { held: true, time: 0, aura: !w.ordinary, enhantPreview: true });
  ctx.restore();
  if (w.rarity === 'special') {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 8; i++) {
      const a = i * 1.7 + 0.5, r = 30 + (i % 3) * 22;
      glowSpot(ctx, cw * 0.5 + Math.cos(a) * r * 1.6, ch * 0.5 + Math.sin(a) * r * 0.6, 5, pal[2], 0.5);
    }
    ctx.restore();
  }
}

// ─────────────────────────── DÉCORS ───────────────────────────
// Dessine un prop dans son repère local (centre du corps, rotation appliquée par l'appelant).
export function drawPropShape(ctx, def, ud, b, time = 0) {
  const id = def.id;
  if (id === 'small_rock' || id === 'rock') {
    const r = def.r, seed = (ud && ud.seed) || 1;
    const n = id === 'rock' ? 9 : 7;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      const rr2 = r * (0.82 + hash(seed * 13 + i) * 0.28);
      const px = Math.cos(a) * rr2, py = Math.sin(a) * rr2;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = rad(ctx, -r * 0.32, -r * 0.38, r * 0.1, r * 1.5, [[0, mix(def.color, '#ffffff', 0.34)], [0.45, def.color], [1, mix(def.color, '#1a1512', 0.62)]]);
    ctx.fill();
    ctx.strokeStyle = rgba('#15110e', 0.9); ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = rgba('#2a221c', 0.55); ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-r * 0.3, -r * 0.1); ctx.lineTo(r * 0.05, r * 0.12); ctx.lineTo(r * 0.36, r * 0.02); ctx.stroke();
    ctx.fillStyle = rgba('#ffffff', 0.14); ctx.beginPath(); ctx.ellipse(-r * 0.32, -r * 0.38, r * 0.28, r * 0.16, -0.5, 0, TAU); ctx.fill();
    return;
  }
  if (id === 'barrel') {
    const hw = def.hw, hh = def.hh;
    const hurt = ud && ud.maxHp ? clamp(1 - ud.hp / Math.max(1, def.hp), 0, 1) : 0;
    const fuse = ud && ud.fuse >= 0;
    rr(ctx, -hw, -hh, hw * 2, hh * 2, 7);
    ctx.fillStyle = lin(ctx, -hw, 0, hw, 0, [[0, '#531a17'], [0.28, '#a53f32'], [0.55, '#e46b4f'], [0.8, '#8e2e25'], [1, '#431310']]);
    ctx.fill();
    ctx.strokeStyle = rgba('#170908', 0.95); ctx.lineWidth = 2; ctx.stroke();
    // Planches
    ctx.strokeStyle = rgba('#34100d', 0.65); ctx.lineWidth = 1.4;
    for (const x of [-hw * 0.45, 0, hw * 0.45]) { ctx.beginPath(); ctx.moveTo(x, -hh + 3); ctx.lineTo(x, hh - 3); ctx.stroke(); }
    // Cercles métalliques
    for (const y of [-hh * 0.62, hh * 0.62]) {
      rr(ctx, -hw - 1.5, y - 3.2, hw * 2 + 3, 6.4, 2.5);
      ctx.fillStyle = lin(ctx, 0, y - 3.2, 0, y + 3.2, [[0, '#5b5f63'], [0.5, '#d5d9dc'], [1, '#34373a']]); ctx.fill();
      ctx.strokeStyle = rgba('#15110e', 0.85); ctx.lineWidth = 1.1; ctx.stroke();
    }
    // Tête de mort stylisée
    ctx.fillStyle = rgba('#f2e3cf', 0.92);
    ctx.beginPath(); ctx.arc(0, -2, hw * 0.36, 0, TAU); ctx.fill();
    rr(ctx, -hw * 0.22, 4, hw * 0.44, hh * 0.24, 2); ctx.fill();
    ctx.fillStyle = '#3a0e0c';
    ctx.beginPath(); ctx.arc(-hw * 0.15, -4, 2.5, 0, TAU); ctx.arc(hw * 0.15, -4, 2.5, 0, TAU); ctx.fill();
    ctx.fillRect(-hw * 0.07, 0, 2, 3); ctx.fillRect(hw * 0.05, 0, 2, 3);
    if (hurt > 0.4) {
      ctx.strokeStyle = rgba('#1b0806', 0.85); ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-hw * 0.6, -hh * 0.3); ctx.lineTo(-hw * 0.2, 0); ctx.lineTo(-hw * 0.42, hh * 0.34); ctx.stroke();
    }
    if (fuse) {
      const k = 0.5 + 0.5 * Math.sin(time * 34);
      glowSpot(ctx, 0, -hh - 6, 18 + k * 10, '#ffb347', 0.9);
      ctx.strokeStyle = '#d9c7a2'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, -hh + 6); ctx.quadraticCurveTo(8, -hh - 4, 3, -hh - 11); ctx.stroke();
      ctx.fillStyle = k > 0.5 ? '#fff3b0' : '#ff8a3c'; ctx.beginPath(); ctx.arc(3, -hh - 11, 3.2 + k * 1.5, 0, TAU); ctx.fill();
    }
    if (ud && ud.hitFlash > 0) { rr(ctx, -hw, -hh, hw * 2, hh * 2, 7); ctx.fillStyle = rgba('#ffffff', Math.min(0.5, ud.hitFlash * 3.5)); ctx.fill(); }
    return;
  }
  if (id === 'crate' || id === 'heavy_crate') {
    const hw = def.hw, hh = def.hh, heavy = id === 'heavy_crate';
    rr(ctx, -hw, -hh, hw * 2, hh * 2, 5);
    ctx.fillStyle = lin(ctx, -hw, -hh, hw, hh, [[0, heavy ? '#c5955c' : '#c99a63'], [0.45, heavy ? '#9a6b3c' : '#ad7d4c'], [1, heavy ? '#5d3d22' : '#6f4b2c']]);
    ctx.fill();
    ctx.strokeStyle = rgba('#23150c', 0.95); ctx.lineWidth = 2.2; ctx.stroke();
    // Planches
    ctx.strokeStyle = rgba('#4f321b', 0.72); ctx.lineWidth = 1.6;
    for (let i = 1; i < 3; i++) { const y = -hh + (i * hh * 2) / 3; ctx.beginPath(); ctx.moveTo(-hw + 3, y); ctx.lineTo(hw - 3, y); ctx.stroke(); }
    // Cadre + diagonale
    ctx.strokeStyle = rgba('#e1bd8b', 0.55); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-hw + 5, -hh + 5); ctx.lineTo(hw - 5, hh - 5); ctx.stroke();
    ctx.strokeStyle = rgba('#3a2412', 0.8); ctx.lineWidth = 2.4;
    ctx.strokeRect(-hw + 4, -hh + 4, hw * 2 - 8, hh * 2 - 8);
    if (heavy) {
      for (const y of [-hh * 0.72, hh * 0.72]) {
        ctx.fillStyle = lin(ctx, 0, y - 4, 0, y + 4, [[0, '#596067'], [0.5, '#d8dde1'], [1, '#33373c']]);
        rr(ctx, -hw - 2, y - 4.5, hw * 2 + 4, 9, 2.5); ctx.fill();
        ctx.strokeStyle = rgba('#15110e', 0.9); ctx.lineWidth = 1.1; ctx.stroke();
        for (const x of [-hw * 0.68, 0, hw * 0.68]) { ctx.fillStyle = '#2b2e32'; ctx.beginPath(); ctx.arc(x, y, 1.8, 0, TAU); ctx.fill(); }
      }
    }
    // Éclats / dommages
    const hurt = ud && ud.maxHp ? clamp(1 - (ud.hp || def.hp) / def.hp, 0, 1) : 0;
    if (hurt > 0.25) {
      ctx.strokeStyle = rgba('#1e120a', 0.85); ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(hw * 0.35, -hh * 0.7); ctx.lineTo(hw * 0.08, -hh * 0.28); ctx.lineTo(hw * 0.32, hh * 0.02); ctx.lineTo(hw * 0.12, hh * 0.42); ctx.stroke();
    }
    if (hurt > 0.6) {
      ctx.fillStyle = rgba('#1a100a', 0.45); ctx.beginPath(); ctx.moveTo(-hw, hh); ctx.lineTo(-hw * 0.6, -hh * 0.2); ctx.lineTo(-hw * 0.1, hh); ctx.closePath(); ctx.fill();
    }
    if (ud && ud.hitFlash > 0) { rr(ctx, -hw, -hh, hw * 2, hh * 2, 5); ctx.fillStyle = rgba('#ffffff', Math.min(0.5, ud.hitFlash * 3.5)); ctx.fill(); }
    return;
  }
  if (id === 'cabinet') {
    const hw = def.hw, hh = def.hh;
    rr(ctx, -hw, -hh, hw * 2, hh * 2, 4);
    ctx.fillStyle = lin(ctx, -hw, 0, hw, 0, [[0, '#4b3220'], [0.3, '#865f3f'], [0.58, '#a87a52'], [0.85, '#6e4a30'], [1, '#3c2818']]);
    ctx.fill(); ctx.strokeStyle = rgba('#1c110a', 0.95); ctx.lineWidth = 2.2; ctx.stroke();
    rr(ctx, -hw - 3, -hh - 2, hw * 2 + 6, 8, 2); ctx.fillStyle = '#5a3b25'; ctx.fill(); ctx.stroke();
    rr(ctx, -hw - 2, hh - 8, hw * 2 + 4, 9, 2); ctx.fillStyle = '#4c311e'; ctx.fill(); ctx.stroke();
    // Portes
    ctx.strokeStyle = rgba('#2c1a0e', 0.9); ctx.lineWidth = 1.6;
    ctx.strokeRect(-hw + 5, -hh + 12, hw - 7, hh * 1.25); ctx.strokeRect(2, -hh + 12, hw - 7, hh * 1.25);
    ctx.strokeRect(-hw + 9, -hh + 17, hw - 15, hh * 0.55); ctx.strokeRect(6, -hh + 17, hw - 15, hh * 0.55);
    ctx.strokeRect(-hw + 9, -hh * 0.2, hw - 15, hh * 0.42); ctx.strokeRect(6, -hh * 0.2, hw - 15, hh * 0.42);
    ctx.fillStyle = '#e0b25e';
    for (const x of [-3, 3]) { ctx.beginPath(); ctx.arc(x, -hh + 14, 2.2, 0, TAU); ctx.fill(); }
    // Tiroirs bas
    ctx.strokeRect(-hw + 5, hh * 0.66, hw * 2 - 10, hh * 0.24);
    ctx.fillStyle = '#d8a954'; ctx.beginPath(); ctx.arc(0, hh * 0.78, 2.2, 0, TAU); ctx.fill();
    if (ud && ud.hitFlash > 0) { rr(ctx, -hw, -hh, hw * 2, hh * 2, 4); ctx.fillStyle = rgba('#ffffff', Math.min(0.45, ud.hitFlash * 3.2)); ctx.fill(); }
    return;
  }
  if (id === 'anvil') {
    const hw = def.hw, hh = def.hh;
    // Enclume : base, taille, table, corne
    ctx.beginPath();
    ctx.moveTo(-hw * 0.86, hh); ctx.lineTo(hw * 0.86, hh); ctx.lineTo(hw * 0.66, hh * 0.35); ctx.lineTo(hw * 0.42, hh * 0.05);
    ctx.lineTo(hw * 0.86, -hh * 0.35); ctx.lineTo(hw * 0.86, -hh); ctx.lineTo(-hw * 0.62, -hh); ctx.lineTo(-hw * 0.62, -hh * 0.35);
    ctx.lineTo(-hw * 0.96, -hh * 0.62); ctx.lineTo(-hw * 0.9, -hh * 0.12); ctx.lineTo(-hw * 0.42, hh * 0.05); ctx.lineTo(-hw * 0.66, hh * 0.35); ctx.closePath();
    ctx.fillStyle = lin(ctx, 0, -hh, 0, hh, [[0, '#aeb6bf'], [0.35, '#687079'], [0.6, '#3d444b'], [1, '#22272c']]);
    ctx.fill(); ctx.strokeStyle = rgba('#0e1013', 0.95); ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = rgba('#e8eef2', 0.45); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-hw * 0.55, -hh + 2); ctx.lineTo(hw * 0.72, -hh + 2); ctx.stroke();
    ctx.fillStyle = rgba('#ffffff', 0.12); ctx.beginPath(); ctx.ellipse(-hw * 0.2, -hh * 0.55, hw * 0.3, 3, 0, 0, TAU); ctx.fill();
    if (ud && ud.hitFlash > 0) { ctx.fillStyle = rgba('#ffffff', Math.min(0.45, ud.hitFlash * 3.2)); ctx.fill(); }
    return;
  }
  if (id === 'block') {
    const hw = def.hw, hh = def.hh;
    rr(ctx, -hw, -hh, hw * 2, hh * 2, 4);
    ctx.fillStyle = lin(ctx, -hw, -hh, hw, hh, [[0, '#a5aaa7'], [0.4, '#7e8481'], [0.72, '#5e6361'], [1, '#3d4140']]);
    ctx.fill(); ctx.strokeStyle = rgba('#151716', 0.95); ctx.lineWidth = 2.4; ctx.stroke();
    ctx.strokeStyle = rgba('#2a2d2c', 0.6); ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-hw + 4, -hh * 0.25); ctx.lineTo(hw - 5, -hh * 0.22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-hw + 5, hh * 0.28); ctx.lineTo(hw - 4, hh * 0.24); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-hw * 0.15, -hh + 4); ctx.lineTo(-hw * 0.08, -hh * 0.25); ctx.moveTo(hw * 0.3, -hh + 4); ctx.lineTo(hw * 0.24, -hh * 0.25); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-hw * 0.35, hh * 0.28); ctx.lineTo(-hw * 0.28, hh - 4); ctx.moveTo(hw * 0.16, hh * 0.28); ctx.lineTo(hw * 0.22, hh - 4); ctx.stroke();
    ctx.fillStyle = rgba('#6f7e5a', 0.5); ctx.beginPath(); ctx.ellipse(-hw * 0.5, -hh * 0.8, hw * 0.32, hh * 0.12, -0.1, 0, TAU); ctx.fill();
    ctx.fillStyle = rgba('#ffffff', 0.1); ctx.beginPath(); ctx.ellipse(-hw * 0.25, -hh * 0.72, hw * 0.4, 4, 0, 0, TAU); ctx.fill();
    if (ud && ud.hitFlash > 0) { rr(ctx, -hw, -hh, hw * 2, hh * 2, 4); ctx.fillStyle = rgba('#ffffff', Math.min(0.45, ud.hitFlash * 3.2)); ctx.fill(); }
    return;
  }
  // fallback
  ctx.fillStyle = def.color || '#888';
  ctx.fillRect(-def.hw, -def.hh, def.hw * 2, def.hh * 2);
}

// Icônes simples pour les bonus (dessinées dans un cercle déjà stylé par l'appelant).
export function drawBonusGlyph(ctx, type, x, y, s, color) {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = Math.max(1.8, s * 0.16); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (type === 'electric') {
    ctx.beginPath(); ctx.moveTo(s * 0.18, -s * 0.65); ctx.lineTo(-s * 0.34, 0.05); ctx.lineTo(0, 0.05); ctx.lineTo(-s * 0.16, s * 0.65); ctx.lineTo(s * 0.38, -0.12); ctx.lineTo(s * 0.04, -0.12); ctx.closePath(); ctx.fill();
  } else if (type === 'fire') {
    ctx.beginPath(); ctx.moveTo(0, -s * 0.68); ctx.quadraticCurveTo(s * 0.52, -s * 0.12, s * 0.34, s * 0.38); ctx.quadraticCurveTo(s * 0.18, s * 0.68, 0, s * 0.66); ctx.quadraticCurveTo(-s * 0.42, s * 0.6, -s * 0.36, s * 0.18); ctx.quadraticCurveTo(-s * 0.3, -s * 0.12, -s * 0.12, -s * 0.24); ctx.quadraticCurveTo(-s * 0.08, 0.06, 0, -s * 0.68); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(0, s * 0.34, s * 0.16, s * 0.22, 0, 0, TAU); ctx.fill();
  } else {
    // force : chevron double vers le haut
    ctx.beginPath(); ctx.moveTo(-s * 0.45, s * 0.02); ctx.lineTo(0, -s * 0.5); ctx.lineTo(s * 0.45, s * 0.02); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.45, s * 0.48); ctx.lineTo(0, -s * 0.04); ctx.lineTo(s * 0.45, s * 0.48); ctx.stroke();
  }
  ctx.restore();
}

export { PROP_DEFS };
