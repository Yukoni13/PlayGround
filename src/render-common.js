// Utilitaires de rendu : couleurs, palette par région, ciel, parallaxe, météo
import { REGIONS, REALM_X1 } from './config.js';
import { clamp, lerp, smooth, hash, hash2, fbm, groundY, regionIndexAt } from './world.js';

export const TAU = Math.PI * 2;
// Forêt, Neige, Désert, Montagnes, Volcan, Demeure de GOD
const SUN_COL = ['#fff3c4', '#ffffff', '#ffd27a', '#ffd9a8', '#ff9a5a', '#fff0c0'];

export function hexRgb(h) {
  const v = parseInt(h.slice(1), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}
export function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
export function css(c, a = 1) { return `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`; }
export function rgba(hex, a) { const c = hexRgb(hex); return css(c, a); }
export function shadeCss(c, f) { return `rgb(${Math.round(c[0] * f)},${Math.round(c[1] * f)},${Math.round(c[2] * f)})`; }
export function lighten(hex, t) { const c = hexRgb(hex); return css(mix(c, [255, 255, 255], t)); }
export function darken(hex, t) { const c = hexRgb(hex); return css(mix(c, [10, 8, 16], t)); }

const PAL_KEYS = ['skyTop', 'skyMid', 'skyBot', 'far', 'mid', 'near', 'ground', 'groundDeep', 'groundTop', 'grass', 'accent', 'accent2'];
const REG_RGB = REGIONS.map((r, i) => {
  const o = {};
  for (const k of PAL_KEYS) o[k] = hexRgb(r[k]);
  o.sun = hexRgb(SUN_COL[i] || r.accent);
  return o;
});

export function weightsAt(x) {
  x = clamp(x, 0, REGIONS[REGIONS.length - 1].x1 - 1);
  const r = regionIndexAt(x), R = REGIONS[r];
  // Les donjons ont leur propre palette souterraine, sans fondu avec l'extérieur.
  if (R.dungeon || r === 5) return [[r, 1]];
  if (r > 0 && x - R.x0 < 380) { const t = smooth((x - R.x0) / 380); return [[r - 1, 1 - t], [r, t]]; }
  if (r < 5 && R.x1 - x < 380) { const t = smooth((R.x1 - x) / 380); return [[r + 1, 1 - t], [r, t]]; }
  return [[r, 1]];
}

let _pal = null, _palKey = '';
export function paletteAt(x) {
  const w = weightsAt(x);
  const key = w.map(e => e[0] + ':' + e[1].toFixed(3)).join('|');
  if (_pal && _palKey === key) return _pal;
  const rgb = {};
  for (const k of [...PAL_KEYS, 'sun']) {
    let acc = [0, 0, 0];
    for (const [r, ww] of w) { const c = REG_RGB[r][k]; acc[0] += c[0] * ww; acc[1] += c[1] * ww; acc[2] += c[2] * ww; }
    rgb[k] = acc;
  }
  const out = { rgb, weights: w };
  for (const k of [...PAL_KEYS, 'sun']) out[k] = css(rgb[k]);
  _pal = out; _palKey = key;
  return out;
}

// ─────────────────────────── Formes utilitaires ───────────────────────────
export function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function circle(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); }
export function ellipse(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); }
export function poly(ctx, pts, close = true) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  if (close) ctx.closePath();
}
export function glow(ctx, color, blur) { ctx.shadowColor = color; ctx.shadowBlur = blur; }
export function noGlow(ctx) { ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; }
export function capsule(ctx, ax, ay, bx, by, w, color, outline = null) {
  ctx.lineCap = 'round';
  if (outline) {
    ctx.strokeStyle = outline; ctx.lineWidth = w + 3;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  }
  ctx.strokeStyle = color; ctx.lineWidth = w;
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
}
export function limb(ctx, a, b, c, w, color, endColor = color, outline = '#1a1420') {
  ctx.lineCap = 'round';
  ctx.strokeStyle = outline; ctx.lineWidth = w + 3;
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = w;
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  ctx.strokeStyle = endColor; ctx.lineWidth = w * 0.88;
  ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.stroke();
}
export function star(ctx, x, y, r, n = 5, inner = 0.45, rot = 0) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (i / (n * 2)) * TAU;
    const rr2 = i % 2 === 0 ? r : r * inner;
    const px = x + Math.cos(a - Math.PI / 2) * rr2, py = y + Math.sin(a - Math.PI / 2) * rr2;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
}
export function spike(ctx, x, y, w, h, color, outline = null) {
  poly(ctx, [[x - w / 2, y], [x, y - h], [x + w / 2, y]]);
  ctx.fillStyle = color; ctx.fill();
  if (outline) { ctx.strokeStyle = outline; ctx.lineWidth = 1.5; ctx.stroke(); }
}

// ─────────────────────────── Ciel & parallaxe ───────────────────────────
export function drawSky(ctx, w, h, pal, cam, time) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, pal.skyTop);
  g.addColorStop(0.55, pal.skyMid);
  g.addColorStop(1, pal.skyBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Étoiles (volcan, demeure de GOD)
  const starW = (pal.weights.find(e => e[0] === 4)?.[1] || 0) + (pal.weights.find(e => e[0] === 5)?.[1] || 0);
  if (starW > 0.02) {
    ctx.save();
    for (let i = 0; i < 90; i++) {
      const sx = hash(i * 3.17) * w;
      const sy = hash(i * 7.31 + 2) * h * 0.55;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(time * (1 + hash(i) * 2) + i));
      ctx.globalAlpha = starW * tw * 0.9;
      ctx.fillStyle = i % 5 === 0 ? '#ffe6b0' : '#ffffff';
      const r = 0.7 + hash(i * 1.7) * 1.4;
      ctx.beginPath(); ctx.arc(sx, sy, r, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  // Soleil / astre
  const sunX = w * 0.72 - ((cam.x * 0.03) % 300);
  const sunY = h * 0.2;
  const sr = Math.max(46, h * 0.09);
  ctx.save();
  const sg = ctx.createRadialGradient(sunX, sunY, sr * 0.2, sunX, sunY, sr * 4.2);
  sg.addColorStop(0, css(pal.rgb.sun, 0.95));
  sg.addColorStop(0.22, css(pal.rgb.sun, 0.55));
  sg.addColorStop(1, css(pal.rgb.sun, 0));
  ctx.fillStyle = sg;
  ctx.fillRect(sunX - sr * 4.2, sunY - sr * 4.2, sr * 8.4, sr * 8.4);
  ctx.fillStyle = css(mix(pal.rgb.sun, [255, 255, 255], 0.45), 0.95);
  ctx.beginPath(); ctx.arc(sunX, sunY, sr, 0, TAU); ctx.fill();
  ctx.restore();

  // Nuages (plus rares au-dessus du désert, du volcan et de la demeure)
  const dryW = (pal.weights.find(e => e[0] === 2)?.[1] || 0) + (pal.weights.find(e => e[0] === 4)?.[1] || 0) + (pal.weights.find(e => e[0] === 5)?.[1] || 0);
  const cloudFade = Math.max(0.12, 1 - dryW * 0.82);
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const speed = 4 + i * 1.6;
    const span = w + 500;
    const cx = (((i * 367 + time * speed - cam.x * (0.04 + i * 0.012)) % span) + span) % span - 250;
    const cy = h * (0.12 + 0.065 * ((i * 3) % 5)) + Math.sin(time * 0.15 + i) * 6;
    const cw = 130 + (i % 3) * 55;
    ctx.globalAlpha = (0.13 + (i % 2) * 0.05) * cloudFade;
    ctx.fillStyle = pal.accent2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, cw, 20 + (i % 3) * 7, 0, 0, TAU);
    ctx.ellipse(cx + cw * 0.45, cy - 10, cw * 0.55, 18, 0, 0, TAU);
    ctx.ellipse(cx - cw * 0.5, cy + 4, cw * 0.5, 15, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();

  // Rochers volcaniques lointains
  const volW = pal.weights.find(e => e[0] === 4)?.[1] || 0;
  if (volW > 0.02) drawVolcanoSilhouette(ctx, w, h, cam, pal, volW, time);

  // Îles flottantes & rayons divins
  const godW = pal.weights.find(e => e[0] === 5)?.[1] || 0;
  if (godW > 0.02) drawGodsSky(ctx, w, h, cam, pal, godW, time);
}

function drawVolcanoSilhouette(ctx, w, h, cam, pal, alpha, time) {
  ctx.save();
  ctx.globalAlpha = alpha * 0.85;
  const par = 0.14;
  for (let k = 0; k < 2; k++) {
    const span = 1800;
    const ox = -(((cam.x * par + k * 860) % span) + span) % span;
    for (let n = 0; n < 3; n++) {
      const bx = ox + n * span * 0.8 + 200;
      const by = h * (0.58 + k * 0.04);
      const bw = 330 - k * 60, bh = 210 - k * 45;
      if (bx + bw < -100 || bx - bw > w + 100) continue;
      ctx.fillStyle = k === 0 ? css(mix(pal.rgb.far, pal.rgb.skyMid, 0.25)) : css(mix(pal.rgb.mid, pal.rgb.skyMid, 0.15));
      poly(ctx, [[bx - bw, by], [bx - bw * 0.18, by - bh], [bx - bw * 0.08, by - bh * 0.93], [bx + bw * 0.08, by - bh * 0.93], [bx + bw * 0.2, by - bh], [bx + bw, by]]);
      ctx.fill();
      // cratère luisant
      ctx.fillStyle = 'rgba(255,130,60,0.55)';
      poly(ctx, [[bx - bw * 0.06, by - bh * 0.94], [bx, by - bh * 0.9], [bx + bw * 0.06, by - bh * 0.94]]);
      ctx.fill();
      // panache de fumée
      for (let s = 0; s < 5; s++) {
        const t = (time * 0.25 + s * 0.2 + n * 0.3) % 1;
        ctx.fillStyle = `rgba(40,24,28,${0.35 * (1 - t)})`;
        ctx.beginPath();
        ctx.arc(bx + Math.sin(t * 4 + s) * 26, by - bh - 10 - t * 150, 16 + t * 46, 0, TAU);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

function drawGodsSky(ctx, w, h, cam, pal, alpha, time) {
  ctx.save();
  ctx.globalAlpha = alpha;
  // rayons
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const sx = w * 0.5, sy = h * 0.28;
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * 0.5 + (i - 4) * 0.21 + Math.sin(time * 0.2 + i) * 0.04;
    const len = h * 1.3;
    const rg = ctx.createLinearGradient(sx, sy, sx + Math.cos(a) * len, sy + Math.sin(a) * len);
    rg.addColorStop(0, 'rgba(255,230,160,0.3)');
    rg.addColorStop(1, 'rgba(255,230,160,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + Math.cos(a - 0.035) * len, sy + Math.sin(a - 0.035) * len);
    ctx.lineTo(sx + Math.cos(a + 0.035) * len, sy + Math.sin(a + 0.035) * len);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  // Îles flottantes
  const par = 0.2;
  for (let i = 0; i < 6; i++) {
    const span = w + 900;
    const ix = (((i * 431 - cam.x * par + time * 5) % span) + span) % span - 450;
    const iy = h * (0.16 + 0.1 * ((i * 2) % 4)) + Math.sin(time * 0.5 + i) * 8;
    const iw = 70 + (i % 3) * 42;
    ctx.save();
    ctx.translate(ix, iy);
    // ombre dessous
    ctx.fillStyle = 'rgba(60,40,120,0.55)';
    poly(ctx, [[-iw, 2], [iw, 2], [iw * 0.5, 22], [iw * 0.1, 46 + (i % 2) * 16], [-iw * 0.35, 30], [-iw * 0.75, 18]]);
    ctx.fill();
    ctx.fillStyle = '#8f74d6';
    poly(ctx, [[-iw * 0.8, 2], [iw * 0.85, 2], [iw * 0.45, 16], [-iw * 0.1, 24], [-iw * 0.5, 14]]);
    ctx.fill();
    // dessus doré
    ctx.fillStyle = '#ffe2a0';
    ctx.beginPath(); ctx.ellipse(0, 0, iw, 9, 0, 0, TAU); ctx.fill();
    // colonne / arbre
    ctx.fillStyle = '#fff3d0';
    ctx.fillRect(-4, -34, 8, 34);
    ctx.fillStyle = '#ffd479';
    ctx.beginPath(); ctx.arc(0, -42, 19, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath(); ctx.arc(-6, -47, 9, 0, TAU); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// ─────────────────────────── Parallaxe (reliefs) ───────────────────────────
export function drawParallax(ctx, w, h, pal, cam, time) {
  const layers = [
    { par: 0.1, amp: 170, base: 0.57, key: 'far', freq: 0.0010, seed: 11, step: 26 },
    { par: 0.24, amp: 125, base: 0.62, key: 'mid', freq: 0.0017, seed: 37, step: 22 },
    { par: 0.46, amp: 85, base: 0.67, key: 'near', freq: 0.0027, seed: 71, step: 18 },
  ];
  const zoom = cam.zoom;
  for (let li = 0; li < layers.length; li++) {
    const L = layers[li];
    const baseY = h * L.base - (cam.y - 470) * zoom * L.par * 0.35;
    ctx.beginPath();
    ctx.moveTo(-10, h + 10);
    const topPts = [];
    for (let px = -20; px <= w + 20; px += L.step) {
      const rx = cam.x * L.par + (px - w / 2) / zoom;
      const reg = regionIndexAt(rx);
      let n = fbm(rx * L.freq + L.seed, 4);
      if (reg === 0) n = n * 0.92 + 0.06; // forêt : collines douces et denses
      if (reg === 1) n = Math.pow(n, 1.18) * 1.12 + Math.abs(Math.sin(rx * 0.0021 + L.seed)) * 0.16; // neige : crêtes acérées
      if (reg === 2) n = n * 0.55 + Math.abs(Math.sin(rx * 0.0032 + L.seed)) * 0.34 + 0.04; // désert : dunes ondulées
      if (reg === 3) n = Math.pow(n, 1.45) * 1.32; // montagnes : pics déchiquetés
      if (reg === 4) n = Math.pow(n, 0.08 + 0.92 * (1 - (L.par - 0.1) * 0.8)) * 0.62 + Math.abs(Math.sin(rx * 0.006 + L.seed)) * 0.22; // volcan : aiguilles sombres
      if (reg === 5) n = n * 0.45 + 0.3; // demeure de GOD : plateaux célestes
      if (reg >= 6) n = n * 0.62 + 0.12; // donjons : voûtes rocheuses basses
      const y = baseY - n * L.amp * zoom;
      topPts.push([px, y]);
      ctx.lineTo(px, y);
    }
    ctx.lineTo(w + 20, h + 10); ctx.closePath();
    const p = paletteAt(cam.x);
    const cTop = p.rgb[L.key];
    const cBot = mix(cTop, p.rgb.skyMid, 0.35);
    const g = ctx.createLinearGradient(0, baseY - L.amp * zoom, 0, baseY + 160);
    g.addColorStop(0, css(mix(cTop, [255, 255, 255], li === 0 ? 0.12 : 0.04)));
    g.addColorStop(1, css(cBot));
    ctx.fillStyle = g;
    ctx.fill();
    // ligne de crête lumineuse
    ctx.strokeStyle = css(mix(cTop, p.rgb.sun, 0.22), 0.5);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    topPts.forEach(([px, y], i) => i === 0 ? ctx.moveTo(px, y) : ctx.lineTo(px, y));
    ctx.stroke();
  }

  // Brume / bandes de sol
  const fog = ctx.createLinearGradient(0, h * 0.55, 0, h);
  fog.addColorStop(0, css(pal.rgb.skyBot, 0));
  fog.addColorStop(1, css(pal.rgb.skyBot, 0.2));
  ctx.fillStyle = fog;
  ctx.fillRect(0, h * 0.55, w, h * 0.45);
}

// ─────────────────────────── Météo ambiante ───────────────────────────
export function drawWeather(ctx, w, h, pal, cam, time) {
  const wrap = (v, span) => ((v % span) + span) % span;
  for (const [ridx, wgt] of pal.weights) {
    if (wgt < 0.03) continue;
    // Les donjons reprennent l'ambiance météo de leur région d'origine.
    const r = ridx >= 6 ? REGIONS[ridx].music : ridx;
    ctx.save();
    ctx.globalAlpha = wgt;
    const sp = cam.x * 0.35;
    if (r === 0) {
      // lucioles
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 34; i++) {
        const span = w + 200;
        const raw = hash(i * 2.1) * span - sp * (0.4 + hash(i) * 0.4) + Math.sin(time * 0.6 + i) * 40;
        const x = ((raw % span) + span) % span - 100;
        const y = h * (0.3 + hash(i * 5.7) * 0.55) + Math.sin(time * 0.9 + i * 2) * 24;
        const a = 0.25 + 0.55 * Math.abs(Math.sin(time * 1.6 + i * 1.7));
        ctx.fillStyle = `rgba(214,255,140,${a})`;
        ctx.shadowColor = '#c8ff7a'; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(x, y, 1.8 + hash(i * 9.1) * 1.5, 0, TAU); ctx.fill();
      }
    } else if (r === 1) {
      // neige
      ctx.shadowBlur = 0;
      for (let i = 0; i < 90; i++) {
        const layer = 0.4 + hash(i * 1.9) * 0.9;
        const x = wrap(hash(i * 3.7) * (w + 160) - sp * layer + Math.sin(time * 0.8 + i) * 26, w + 160) - 80;
        const y = ((hash(i * 6.3) * h + time * (24 + layer * 46)) % (h + 20)) - 10;
        const r2 = 1 + layer * 2.2;
        ctx.fillStyle = `rgba(255,255,255,${0.35 + layer * 0.4})`;
        ctx.beginPath(); ctx.arc(x, y, r2, 0, TAU); ctx.fill();
      }
    } else if (r === 2) {
      // désert : vent de sable et poussières ocre
      ctx.shadowBlur = 0;
      for (let i = 0; i < 40; i++) {
        const layer = 0.35 + hash(i * 2.3) * 0.9;
        const x = wrap(hash(i * 4.1) * (w + 200) + time * (95 + layer * 130) - sp * layer, w + 200) - 100;
        const y = h * (0.34 + hash(i * 8.9) * 0.6) + Math.sin(time * 1.4 + i * 2.3) * 16;
        const len = 12 + layer * 30;
        ctx.strokeStyle = `rgba(255,214,140,${0.16 + layer * 0.22})`;
        ctx.lineWidth = 1 + layer;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - len, y + 2 + Math.sin(i) * 2); ctx.stroke();
      }
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 22; i++) {
        const layer = 0.4 + hash(i * 3.3);
        const x = wrap(hash(i * 6.7) * (w + 120) + time * (40 + layer * 50) - sp * layer * 0.6, w + 120) - 60;
        const y = h * (0.5 + hash(i * 9.1) * 0.45) + Math.sin(time * 1.1 + i) * 14;
        ctx.fillStyle = `rgba(255,226,150,${0.22 + layer * 0.3})`;
        ctx.beginPath(); ctx.arc(x, y, 0.9 + layer * 1.4, 0, TAU); ctx.fill();
      }
    } else if (r === 3) {
      // montagnes : rafales et feuilles emportées par le vent
      for (let i = 0; i < 28; i++) {
        const layer = 0.5 + hash(i * 2.9);
        const x = wrap(hash(i * 3.3) * (w + 200) + time * (80 + layer * 90) - sp * layer, w + 200) - 100;
        const y = h * (0.18 + hash(i * 7.1) * 0.62) + Math.sin(time * 2 + i) * 18;
        ctx.strokeStyle = `rgba(255,235,210,${0.2 + layer * 0.25})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 18 - layer * 18, y + 5); ctx.stroke();
        ctx.fillStyle = `rgba(255,196,130,${0.35 + layer * 0.3})`;
        ctx.beginPath(); ctx.ellipse(x, y, 3.2, 1.6, 0.4, 0, TAU); ctx.fill();
      }
    } else if (r === 4) {
      // volcan : braises montantes, étincelles et cendres
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 48; i++) {
        const layer = 0.4 + hash(i * 2.3);
        const x = wrap(hash(i * 4.1) * (w + 120) + Math.sin(time * 1.1 + i * 2.3) * 30 - sp * layer * 0.5, w + 120) - 60;
        const y = h - ((hash(i * 8.9) * (h + 100) + time * (26 + layer * 64)) % (h + 100));
        const flick = 0.3 + 0.7 * Math.abs(Math.sin(time * 4 + i));
        ctx.fillStyle = `rgba(255,${120 + Math.floor(hash(i) * 90)},50,${(0.35 + layer * 0.5) * flick})`;
        ctx.shadowColor = '#ff7a2a'; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(x, y, 1 + layer * 2, 0, TAU); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 26; i++) {
        const x = wrap(hash(i * 5.3) * (w + 80) + time * 18 - sp * 0.5, w + 80) - 40;
        const y = (hash(i * 9.7) * h + time * 14) % h;
        ctx.fillStyle = 'rgba(60,45,45,0.45)';
        ctx.beginPath(); ctx.arc(x, y, 1.2 + hash(i) * 1.6, 0, TAU); ctx.fill();
      }
    } else {
      // demeure de GOD : particules dorées ascendantes
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 46; i++) {
        const layer = 0.3 + hash(i * 2.7) * 0.9;
        const x = wrap(hash(i * 5.3) * (w + 100) + Math.sin(time * 0.5 + i * 1.3) * 36 - sp * layer * 0.4, w + 100) - 50;
        const y = h - ((hash(i * 7.9) * (h + 120) + time * (12 + layer * 36)) % (h + 120));
        const a = 0.25 + 0.6 * Math.abs(Math.sin(time * 1.3 + i * 2.1));
        ctx.fillStyle = `rgba(255,226,150,${a})`;
        ctx.shadowColor = '#ffe08a'; ctx.shadowBlur = 9;
        ctx.beginPath(); ctx.arc(x, y, 1.2 + layer * 2, 0, TAU); ctx.fill();
      }
    }
    ctx.restore();
  }
}
