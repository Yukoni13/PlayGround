// PHYSICIA — rendu de l'arène, des décors, des effets et des fonds animés.
import { TAU, clamp } from './physics.js';
import { ZONES, BONUS_DEFS, ENCHANT_DEFS, TIERS } from './data.js';
import {
  FONT, DISPLAY, hash, lerp, rgba, mix, rr, lin, rad, glowSpot, poly, seg, drawWeapon, drawPropShape, drawBonusGlyph,
} from './render-draw.js';
import { drawActor, drawActorOverhead, drawTelegraphs } from './render-actors.js';

const mod = (v, m) => ((v % m) + m) % m;

// ─────────────────────────── Ciel & atmosphère ───────────────────────────
function drawSky(ctx, zone, w, h, groundY, time) {
  const g = ctx.createLinearGradient(0, 0, 0, groundY);
  g.addColorStop(0, zone.sky[0]);
  g.addColorStop(0.52, zone.sky[1]);
  g.addColorStop(1, zone.sky[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, groundY + 2);

  // Halo d'horizon
  const hz = ctx.createLinearGradient(0, groundY - h * 0.34, 0, groundY);
  hz.addColorStop(0, rgba(zone.accent, 0));
  hz.addColorStop(1, rgba(zone.accent, 0.16));
  ctx.fillStyle = hz;
  ctx.fillRect(0, groundY - h * 0.34, w, h * 0.34 + 2);

  // Astre / fournaise lointaine
  const sunX = w * 0.71;
  const sunY = groundY - h * 0.27;
  const pulse = 0.92 + 0.08 * Math.sin(time * 0.7);
  const halo = rad(ctx, sunX, sunY, 4, h * 0.46, [
    [0, rgba(zone.sun, 0.42 * pulse)], [0.25, rgba(zone.sun, 0.17 * pulse)],
    [0.62, rgba(zone.accent2, 0.06)], [1, rgba(zone.accent2, 0)],
  ]);
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - h * 0.5, sunY - h * 0.5, h, h);
  ctx.beginPath(); ctx.arc(sunX, sunY, h * 0.062, 0, TAU);
  ctx.fillStyle = rgba(zone.sun, 0.82); ctx.fill();
  glowSpot(ctx, sunX, sunY, h * 0.15, zone.sun, 0.55 * pulse);

  // Brumes horizontales déterministes
  ctx.save();
  for (let i = 0; i < 5; i++) {
    const seed = zone.index * 31 + i * 7.3;
    const y = groundY - h * (0.06 + hash(seed) * 0.34);
    const x = mod(hash(seed + 1) * (w + 500) + time * (4 + i * 2.5) * (i % 2 ? -1 : 1), w + 500) - 250;
    const rw = w * (0.22 + hash(seed + 2) * 0.25);
    const rh = h * (0.018 + hash(seed + 3) * 0.03);
    const cg = rad(ctx, x, y, 0, rw, [[0, rgba(zone.sun, 0.055)], [0.6, rgba(zone.accent2, 0.03)], [1, rgba(zone.accent2, 0)]]);
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.ellipse(x, y, rw, rh * 2.2, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

function ridge(ctx, groundY, amp, seed, color, w, camX, step = 48) {
  ctx.beginPath();
  ctx.moveTo(-20, groundY + 2);
  for (let x = -20, i = 0; x <= w + 20; x += step, i++) {
    const hgt = amp * (0.35 + hash(seed + i * 1.87) * 0.65) + Math.sin(i * 0.6 + seed) * amp * 0.12;
    ctx.lineTo(x, groundY - hgt);
  }
  ctx.lineTo(w + 20, groundY + 2);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function archPath(ctx, x, y, w, h) {
  // Arche plein-cintre, base à y, sommet à y-h
  const r = w / 2;
  ctx.beginPath();
  ctx.moveTo(x - r, y);
  ctx.lineTo(x - r, y - h + r);
  ctx.arc(x, y - h + r, r, Math.PI, 0);
  ctx.lineTo(x + r, y);
  ctx.closePath();
}

function gearPath(ctx, x, y, r, teeth, rot) {
  ctx.beginPath();
  const n = teeth * 2;
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * TAU;
    const rr2 = i % 2 === 0 ? r : r * 0.8;
    const px = x + Math.cos(a) * rr2, py = y + Math.sin(a) * rr2;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawBackdrop(ctx, zone, w, groundY, camX, time) {
  const theme = zone.theme;
  const farCol = mix(zone.sky[2], '#0a0912', 0.52);
  const midCol = mix(zone.sky[2], '#08070d', 0.76);
  const nearCol = mix(zone.ground[0], '#07060b', 0.52);
  const glowCol = zone.accent;
  const sh = (k) => -camX * k;

  // Relief lointain commun
  ridge(ctx, groundY, 120, zone.index * 17 + 2.4, farCol, w, camX * 0.03, 58);

  ctx.save();
  if (theme === 'quarry') {
    // Mesas et terrasses de carrière
    const s = sh(0.06);
    for (let i = 0; i < 6; i++) {
      const bx = mod(i * (w / 5) + s + 180, w + 420) - 210;
      const mh = 120 + hash(i * 9.1 + 2) * 150;
      const mw = 150 + hash(i * 4.3 + 5) * 160;
      const top = groundY - mh;
      ctx.beginPath();
      ctx.moveTo(bx - mw * 0.62, groundY + 2);
      ctx.lineTo(bx - mw * 0.42, top + 14);
      ctx.lineTo(bx - mw * 0.3, top);
      ctx.lineTo(bx + mw * 0.32, top + 4);
      ctx.lineTo(bx + mw * 0.46, top + 18);
      ctx.lineTo(bx + mw * 0.64, groundY + 2);
      ctx.closePath();
      ctx.fillStyle = mix(farCol, '#0d0a12', 0.22 + (i % 2) * 0.1);
      ctx.fill();
      // strates claires
      ctx.strokeStyle = rgba(zone.sun, 0.06); ctx.lineWidth = 2;
      for (let k = 1; k <= 3; k++) {
        ctx.beginPath(); ctx.moveTo(bx - mw * 0.4 + k * 6, top + 18 + k * (mh / 4)); ctx.lineTo(bx + mw * 0.4 - k * 4, top + 20 + k * (mh / 4)); ctx.stroke();
      }
    }
    // Grues de bois
    const s2 = sh(0.14);
    for (const cx of [w * 0.16 + s2, w * 0.84 + s2]) {
      const c = nearCol;
      const baseY = groundY;
      const topY = baseY - 250;
      ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      seg(ctx, { x: cx, y: baseY }, { x: cx, y: topY }, c, 10, 'butt');
      seg(ctx, { x: cx - 30, y: topY + 6 }, { x: cx + 170, y: topY }, c, 8, 'butt');
      seg(ctx, { x: cx, y: topY - 24 }, { x: cx + 110, y: topY }, c, 5, 'butt');
      seg(ctx, { x: cx, y: topY }, { x: cx, y: topY - 30 }, c, 5, 'butt');
      seg(ctx, { x: cx + 150, y: topY }, { x: cx + 150, y: topY + 96 }, rgba(zone.sky[2], 0.8), 2.5);
      // caisse suspendue
      ctx.fillStyle = c; ctx.fillRect(cx + 134, topY + 96, 32, 30);
      ctx.strokeStyle = rgba(zone.accent, 0.22); ctx.lineWidth = 2; ctx.strokeRect(cx + 134, topY + 96, 32, 30);
    }
  } else if (theme === 'bastion') {
    // Remparts crénelés et tours
    const s = sh(0.08);
    const wallTop = groundY - 150;
    ctx.fillStyle = mix(farCol, '#0c1018', 0.2);
    ctx.fillRect(-40, wallTop, w + 80, 160);
    for (let x = -20 + mod(s, 44); x < w + 40; x += 44) ctx.fillRect(x, wallTop - 22, 24, 24);
    // Tours
    for (const tx of [w * 0.14 + s * 1.7, w * 0.62 + s * 1.7, w * 0.9 + s * 1.7]) {
      const tw = 96, th = 280;
      ctx.fillStyle = midCol;
      ctx.fillRect(tx - tw / 2, groundY - th, tw, th);
      for (let k = -2; k <= 2; k++) ctx.fillRect(tx + k * 21 - 10, groundY - th - 20, 20, 22);
      // toit conique
      ctx.beginPath(); ctx.moveTo(tx - tw * 0.62, groundY - th - 18); ctx.lineTo(tx, groundY - th - 140); ctx.lineTo(tx + tw * 0.62, groundY - th - 18); ctx.closePath();
      ctx.fillStyle = mix(midCol, '#090b12', 0.35); ctx.fill();
      // drapeau
      const wave = Math.sin(time * 2.6 + tx) * 5;
      seg(ctx, { x: tx, y: groundY - th - 140 }, { x: tx, y: groundY - th - 188 }, nearCol, 4, 'butt');
      ctx.beginPath(); ctx.moveTo(tx, groundY - th - 186); ctx.quadraticCurveTo(tx + 26, groundY - th - 180 + wave, tx + 46, groundY - th - 168 + wave); ctx.quadraticCurveTo(tx + 24, groundY - th - 162, tx, groundY - th - 154); ctx.closePath();
      ctx.fillStyle = rgba(zone.accent, 0.55); ctx.fill();
      // fenêtres lueur
      for (let k = 0; k < 3; k++) {
        const wy = groundY - th + 64 + k * 66;
        archPath(ctx, tx, wy, 20, 34);
        ctx.fillStyle = rgba(zone.accent, 0.22 + 0.1 * Math.sin(time * 2 + k + tx)); ctx.fill();
      }
    }
    // Rempart proche
    ctx.fillStyle = nearCol;
    ctx.fillRect(-40, groundY - 74, w + 80, 78);
    for (let x = -20 + mod(sh(0.14), 50); x < w + 50; x += 50) ctx.fillRect(x, groundY - 94, 28, 24);
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    for (let x = 30; x < w; x += 120) ctx.fillRect(x, groundY - 58, 34, 8);
  } else if (theme === 'forge') {
    // Fourneaux, cheminées et engrenages
    const s = sh(0.07);
    const glow = ctx.createLinearGradient(0, groundY - 230, 0, groundY);
    glow.addColorStop(0, 'rgba(255,120,50,0)');
    glow.addColorStop(1, 'rgba(255,120,50,0.22)');
    ctx.fillStyle = glow; ctx.fillRect(0, groundY - 230, w, 232);

    for (let i = 0; i < 4; i++) {
      const bx = mod(i * (w / 3) + s + 90, w + 260) - 130;
      const ch = 150 + hash(i * 5.7 + 1) * 170;
      const cw = 38 + hash(i * 2.2) * 26;
      ctx.fillStyle = mix(midCol, '#0b0709', i * 0.08);
      ctx.beginPath();
      ctx.moveTo(bx - cw * 0.62, groundY + 2);
      ctx.lineTo(bx - cw * 0.38, groundY - ch);
      ctx.lineTo(bx + cw * 0.38, groundY - ch);
      ctx.lineTo(bx + cw * 0.62, groundY + 2);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(bx - cw * 0.48, groundY - ch - 12, cw * 0.96, 14);
      glowSpot(ctx, bx, groundY - ch - 14, 34, '#ff8a3c', 0.6 + 0.2 * Math.sin(time * 3 + i));
      const sm = ctx.createLinearGradient(0, groundY - ch - 140, 0, groundY - ch - 10);
      sm.addColorStop(0, 'rgba(255,140,70,0)');
      sm.addColorStop(1, 'rgba(255,140,70,0.09)');
      ctx.fillStyle = sm;
      ctx.beginPath(); ctx.ellipse(bx + Math.sin(time * 0.8 + i) * 18, groundY - ch - 76, 28 + i * 4, 66, 0, 0, TAU); ctx.fill();
    }
    // Grande voûte de forge
    const dx = w * 0.46 + s * 1.4;
    ctx.fillStyle = nearCol;
    ctx.beginPath(); ctx.moveTo(dx - 190, groundY + 2); ctx.quadraticCurveTo(dx - 170, groundY - 200, dx, groundY - 225); ctx.quadraticCurveTo(dx + 170, groundY - 200, dx + 190, groundY + 2); ctx.closePath(); ctx.fill();
    archPath(ctx, dx, groundY - 2, 110, 128);
    const fg = rad(ctx, dx, groundY - 34, 4, 74, [[0, 'rgba(255,236,170,0.85)'], [0.4, 'rgba(255,140,60,0.7)'], [1, 'rgba(255,80,40,0.05)']]);
    ctx.fillStyle = fg; ctx.fill();
    glowSpot(ctx, dx, groundY - 46, 130, '#ff8a3c', 0.45);
    // Engrenages
    const gx = w * 0.8 + s * 1.1, gy = groundY - 132;
    gearPath(ctx, gx, gy, 92, 12, time * 0.25);
    ctx.fillStyle = mix(midCol, '#26150f', 0.4); ctx.fill();
    ctx.beginPath(); ctx.arc(gx, gy, 26, 0, TAU); ctx.fillStyle = rgba(zone.sky[2], 0.85); ctx.fill();
    gearPath(ctx, gx - 106, gy + 52, 54, 9, -time * 0.42);
    ctx.fillStyle = midCol; ctx.fill();
    ctx.beginPath(); ctx.arc(gx - 106, gy + 52, 15, 0, TAU); ctx.fillStyle = rgba(zone.accent, 0.16); ctx.fill();
    // Tuyaux
    ctx.strokeStyle = nearCol; ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-20, groundY - 66); ctx.lineTo(w * 0.22 + s, groundY - 66); ctx.lineTo(w * 0.26 + s, groundY - 130); ctx.lineTo(w * 0.4 + s, groundY - 130); ctx.stroke();
    ctx.strokeStyle = rgba(zone.accent, 0.14); ctx.lineWidth = 2; ctx.stroke();
  } else if (theme === 'colisee') {
    // Colisée à arcades
    const s = sh(0.07);
    const cx = w * 0.5 + s;
    const bw = Math.max(w * 0.86, 760), top = groundY - 214;
    ctx.fillStyle = midCol;
    // façade à sommet irrégulier
    ctx.beginPath();
    ctx.moveTo(cx - bw / 2, groundY + 2);
    ctx.lineTo(cx - bw / 2 + 16, top + 18);
    for (let i = 0; i <= 16; i++) {
      const x = cx - bw / 2 + 16 + (i / 16) * (bw - 32);
      const notch = (i % 5 === 0 ? 0 : i % 3 === 0 ? 24 : 10) + hash(i * 4.1 + 3) * 14;
      ctx.lineTo(x, top + notch * 0.35);
    }
    ctx.lineTo(cx + bw / 2 - 16, top + 18);
    ctx.lineTo(cx + bw / 2, groundY + 2);
    ctx.closePath(); ctx.fill();
    // Courbe supérieure plus claire
    ctx.strokeStyle = rgba(zone.accent, 0.22); ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx - bw / 2 + 18, top + 22); ctx.lineTo(cx + bw / 2 - 18, top + 22); ctx.stroke();
    // Arcades sur deux rangées
    const cols = 10;
    const bay = (bw - 80) / cols;
    for (let row = 0; row < 2; row++) {
      const base = row === 0 ? groundY - 24 : groundY - 122;
      const ah = row === 0 ? 82 : 72;
      for (let i = 0; i < cols; i++) {
        const ax = cx - (bw - 80) / 2 + bay * (i + 0.5);
        const archW = Math.min(40, bay * 0.62);
        archPath(ctx, ax, base, archW, ah);
        ctx.fillStyle = row === 0 ? 'rgba(6,5,10,0.62)' : 'rgba(9,7,14,0.46)';
        ctx.fill();
        if ((i + row) % 3 === 1) {
          ctx.fillStyle = rgba(zone.sun, 0.07 + 0.03 * Math.sin(time * 1.6 + i));
          ctx.fill();
        }
        // colonne
        ctx.fillStyle = rgba(zone.accent, 0.1);
        ctx.fillRect(ax + bay / 2 - 2, base - ah, 4, ah);
      }
      ctx.fillStyle = nearCol;
      ctx.fillRect(cx - bw / 2 + 10, row === 0 ? groundY - 36 : groundY - 132, bw - 20, 12);
    }
    // Fanions suspendus
    for (const bx of [cx - bw * 0.32, cx + bw * 0.06, cx + bw * 0.33]) {
      const wave = Math.sin(time * 2.2 + bx * 0.01) * 4;
      ctx.fillStyle = rgba(zone.index === 3 ? '#a33a5e' : zone.accent2, 0.72);
      ctx.beginPath();
      ctx.moveTo(bx - 20, top + 26); ctx.lineTo(bx + 20, top + 26);
      ctx.lineTo(bx + 20 + wave, top + 86); ctx.lineTo(bx + wave, top + 108); ctx.lineTo(bx - 20 + wave, top + 86); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = rgba(zone.sun, 0.5);
      ctx.beginPath(); ctx.arc(bx + wave * 0.4, top + 58, 6, 0, TAU); ctx.fill();
    }
    // Piliers proches
    ctx.fillStyle = nearCol;
    for (const px of [w * 0.08 + s * 1.5, w * 0.92 + s * 1.5]) {
      ctx.fillRect(px - 24, groundY - 190, 48, 192);
      ctx.fillRect(px - 32, groundY - 204, 64, 16);
      ctx.fillRect(px - 30, groundY - 12, 60, 14);
      ctx.fillStyle = rgba(zone.accent, 0.22); ctx.fillRect(px - 2, groundY - 104, 4, 90);
      ctx.fillStyle = nearCol;
    }
  } else {
    // nid : montagnes déchiquetées, côtes de dragon, silhouette ailée
    const s = sh(0.06);
    // Volcan / pics
    for (let i = 0; i < 5; i++) {
      const bx = mod(i * (w / 4) + s + 100, w + 360) - 180;
      const ph = 140 + hash(i * 7.3 + 2) * 230;
      const pw = 180 + hash(i * 3.1) * 180;
      ctx.beginPath();
      ctx.moveTo(bx - pw * 0.62, groundY + 2);
      ctx.lineTo(bx - pw * 0.14, groundY - ph * 0.66);
      ctx.lineTo(bx - pw * 0.04, groundY - ph);
      ctx.lineTo(bx + pw * 0.08, groundY - ph * 0.92);
      ctx.lineTo(bx + pw * 0.2, groundY - ph * 0.7);
      ctx.lineTo(bx + pw * 0.64, groundY + 2);
      ctx.closePath();
      ctx.fillStyle = mix(farCol, '#120a12', 0.28 + (i % 2) * 0.1);
      ctx.fill();
      ctx.fillStyle = rgba('#ff7a3c', 0.22);
      ctx.beginPath(); ctx.moveTo(bx - pw * 0.06, groundY - ph + 6); ctx.lineTo(bx + pw * 0.06, groundY - ph * 0.92); ctx.lineTo(bx + pw * 0.04, groundY - ph * 0.76); ctx.closePath(); ctx.fill();
    }
    // Dragon lointain : ailes et cou
    const dx = w * 0.6 + sh(0.035), dy = groundY - 236;
    ctx.save();
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = mix(farCol, '#1a0c12', 0.35);
    const flap = Math.sin(time * 0.9) * 10;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dx, dy);
      ctx.quadraticCurveTo(dx + dir * 110, dy - 78 - flap, dx + dir * 260, dy - 34 - flap * 0.5);
      ctx.quadraticCurveTo(dx + dir * 170, dy - 8, dx + dir * 188, dy + 44);
      ctx.quadraticCurveTo(dx + dir * 108, dy + 20, dx + dir * 82, dy + 66);
      ctx.quadraticCurveTo(dx + dir * 48, dy + 32, dx, dy + 28);
      ctx.closePath(); ctx.fill();
    }
    // cou et tête
    ctx.beginPath();
    ctx.moveTo(dx - 14, dy + 22); ctx.quadraticCurveTo(dx - 46, dy - 66, dx - 24, dy - 108);
    ctx.quadraticCurveTo(dx - 6, dy - 130, dx + 30, dy - 112);
    ctx.lineTo(dx + 64, dy - 96); ctx.lineTo(dx + 26, dy - 88);
    ctx.quadraticCurveTo(dx + 8, dy - 56, dx + 16, dy + 24); ctx.closePath(); ctx.fill();
    ctx.restore();
    // Côtes et ossements proches
    const sn = sh(0.16);
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const bx = w * (0.1 + i * 0.17) + sn;
      const lean = i % 2 ? 1 : -1;
      const rw = 46 + hash(i * 6.1) * 34;
      const rh = 100 + hash(i * 2.7) * 90;
      ctx.strokeStyle = 'rgba(214,192,156,0.2)';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(bx, groundY + 4);
      ctx.quadraticCurveTo(bx + lean * rw, groundY - rh * 0.75, bx + lean * rw * 0.3, groundY - rh);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,240,210,0.1)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(bx - lean * 2, groundY); ctx.quadraticCurveTo(bx + lean * (rw - 2), groundY - rh * 0.75, bx + lean * rw * 0.3 - 1, groundY - rh); ctx.stroke();
    }
  }
  ctx.restore();

  // Crête proche
  ridge(ctx, groundY, 42, zone.index * 29 + 5.1, nearCol, w, camX * 0.16, 36);
}

// ─────────────────────────── Météo procédurale ───────────────────────────
function drawWeather(ctx, zone, w, h, groundY, time, strength = 1) {
  const kind = zone.weather;
  const n = Math.round(clamp(w / 28, 22, 58) * strength);
  ctx.save();
  if (kind === 'embers') {
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const sd = i * 17.37 + 3;
      const sp = 0.5 + hash(sd + 1) * 1.1;
      const x = mod(hash(sd + 2) * (w + 120) + Math.sin(time * sp + i) * 46 - time * 22 * sp, w + 120) - 60;
      const y = groundY - mod(hash(sd + 3) * (groundY + 80) + time * (46 + 64 * sp), groundY + 80);
      const fl = 0.45 + 0.55 * Math.sin(time * 3.4 * sp + i * 1.7);
      const a = (0.22 + 0.48 * hash(sd + 4)) * fl;
      const r = 1.2 + hash(sd + 5) * 2.4;
      const col = i % 4 === 0 ? '#fff0b0' : i % 2 ? '#ffb347' : '#ff7a3c';
      glowSpot(ctx, x, y, r * 4.2, col, a);
      ctx.fillStyle = rgba('#fff1c4', a * 0.85);
      ctx.beginPath(); ctx.arc(x, y, r * 0.62, 0, TAU); ctx.fill();
    }
  } else if (kind === 'sand') {
    for (let i = 0; i < n; i++) {
      const sd = i * 11.91 + 7;
      const sp = 0.6 + hash(sd + 1) * 1.3;
      const x = mod(hash(sd + 2) * (w + 220) + time * (170 + 240 * sp), w + 220) - 110;
      const y = groundY - hash(sd + 3) * h * 0.4 + Math.sin(time * 1.6 + i) * 10;
      const len = 18 + hash(sd + 4) * 54;
      const a = (0.1 + 0.2 * hash(sd + 5)) * strength;
      const g = ctx.createLinearGradient(x - len, y, x, y);
      g.addColorStop(0, rgba(zone.sun, 0)); g.addColorStop(0.5, rgba(zone.sun, a)); g.addColorStop(1, rgba(zone.sun, 0));
      ctx.strokeStyle = g; ctx.lineWidth = 1.2 + hash(sd + 6) * 1.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - len, y); ctx.lineTo(x, y); ctx.stroke();
    }
  } else {
    // poussières flottantes
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const sd = i * 13.13 + 5;
      const sp = 0.35 + hash(sd + 1) * 0.8;
      const x = mod(hash(sd + 2) * (w + 80) + Math.sin(time * sp + i * 0.7) * 34 + time * 26 * sp, w + 80) - 40;
      const y = groundY - mod(hash(sd + 3) * (groundY + 40) + Math.sin(time * sp * 1.3 + i) * 22, groundY + 40);
      const a = (0.12 + 0.24 * hash(sd + 4)) * (0.6 + 0.4 * Math.sin(time * 1.8 + i));
      glowSpot(ctx, x, y, 5 + hash(sd + 5) * 7, zone.sun, a * 0.7);
    }
  }
  ctx.restore();
}

// ─────────────────────────── Sol & arène ───────────────────────────
function drawGround(ctx, game, zone, time) {
  const W = game.world.halfWidth;
  const g = lin(ctx, 0, 0, 0, 720, [[0, zone.ground[0]], [0.35, mix(zone.ground[0], zone.ground[1], 0.5)], [1, zone.ground[1]]]);
  ctx.fillStyle = g;
  ctx.fillRect(-W - 160, 0, W * 2 + 320, 1100);

  // Liseré de surface
  const top = lin(ctx, -W, 0, W, 0, [[0, rgba(zone.accent, 0.18)], [0.5, rgba(zone.accent, 0.6)], [1, rgba(zone.accent, 0.18)]]);
  ctx.fillStyle = top; ctx.fillRect(-W, 0, W * 2, 3);
  ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(-W, 3, W * 2, 2);

  ctx.save();
  if (zone.theme === 'bastion') {
    ctx.strokeStyle = rgba(zone.accent, 0.08); ctx.lineWidth = 2;
    for (let x = -W + 60; x < W; x += 128) { ctx.beginPath(); ctx.moveTo(x, 4); ctx.lineTo(x + (x - 0) * 0.18, 560); ctx.stroke(); }
    for (const y of [46, 110, 196, 310, 470]) { ctx.beginPath(); ctx.moveTo(-W, y); ctx.lineTo(W, y); ctx.stroke(); }
  } else if (zone.theme === 'colisee') {
    ctx.strokeStyle = rgba(zone.sun, 0.075); ctx.lineWidth = 2.2;
    for (let i = 0; i < 16; i++) {
      const y = 28 + i * 34;
      const x0 = -W + hash(i * 3.1) * 500;
      for (let k = 0; k < 3; k++) {
        const sx = x0 + k * 720 + i * 44;
        ctx.beginPath(); ctx.moveTo(sx, y); ctx.quadraticCurveTo(sx + 90, y - 7, sx + 190, y + 1); ctx.stroke();
      }
    }
  } else if (zone.theme === 'forge') {
    for (let i = 0; i < 22; i++) {
      const x = -W + hash(i * 9.7 + 1) * W * 2;
      const y = 34 + hash(i * 4.3 + 2) * 360;
      const len = 46 + hash(i * 2.2) * 110;
      const pts = [{ x, y }];
      for (let k = 1; k <= 4; k++) pts.push({ x: x + (k / 4) * len + (hash(i * 7 + k) - 0.5) * 26, y: y + (hash(i * 5 + k) - 0.5) * 24 + k * 3 });
      ctx.strokeStyle = rgba('#ff7a3c', 0.14 + 0.08 * Math.sin(time * 2 + i));
      ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k].x, pts[k].y); ctx.stroke();
    }
  } else if (zone.theme === 'nid') {
    ctx.strokeStyle = rgba('#ff7a3c', 0.09); ctx.lineWidth = 2.6;
    for (let i = 0; i < 14; i++) {
      const x = -W + hash(i * 8.1) * W * 2, y = 40 + hash(i * 3.7) * 300;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 40 + hash(i) * 50, y + 18); ctx.lineTo(x + 100 + hash(i + 3) * 60, y + 6); ctx.stroke();
    }
  } else {
    // carrières : pierres et sillons
    for (let i = 0; i < 46; i++) {
      const x = -W + hash(i * 7.3 + 2) * W * 2, y = 18 + hash(i * 3.1 + 5) * 380;
      const rw = 6 + hash(i * 2.2) * 20;
      ctx.fillStyle = rgba('#000000', 0.12 + hash(i) * 0.1);
      ctx.beginPath(); ctx.ellipse(x, y, rw, rw * 0.32, 0, 0, TAU); ctx.fill();
    }
  }
  // Mouchetures communes
  for (let i = 0; i < 40; i++) {
    const x = -W + hash(i * 5.1 + 9) * W * 2, y = 12 + hash(i * 2.9 + 3) * 440;
    ctx.fillStyle = rgba(zone.sun, 0.04 + hash(i * 1.3) * 0.05);
    ctx.fillRect(x, y, 2 + hash(i) * 3, 1.5);
  }
  // Assombrissement vers le bas
  const fade = lin(ctx, 0, 260, 0, 620, [[0, 'rgba(4,3,8,0)'], [1, 'rgba(4,3,8,0.55)']]);
  ctx.fillStyle = fade; ctx.fillRect(-W - 160, 260, W * 2 + 320, 500);
  ctx.restore();
}

function drawWalls(ctx, game, zone, time) {
  const W = game.world.halfWidth;
  for (const side of [-1, 1]) {
    const x = side * W;
    const ww = 54;
    const x0 = side < 0 ? x - ww : x;
    const face = side < 0
      ? lin(ctx, x0, 0, x, 0, [[0, '#0b0910'], [0.6, mix(zone.ground[0], '#0b0910', 0.45)], [1, mix(zone.ground[0], '#e8dcc6', 0.14)]])
      : lin(ctx, x, 0, x + ww, 0, [[0, mix(zone.ground[0], '#e8dcc6', 0.14)], [0.4, mix(zone.ground[0], '#0b0910', 0.45)], [1, '#0b0910']]);
    ctx.fillStyle = face;
    ctx.fillRect(x0, -1500, ww, 1500);
    // Brique / joints
    ctx.strokeStyle = 'rgba(0,0,0,0.34)'; ctx.lineWidth = 2;
    for (let y = -28; y > -1500; y -= 58) {
      ctx.beginPath(); ctx.moveTo(x0 + 3, y); ctx.lineTo(x0 + ww - 3, y); ctx.stroke();
    }
    // Arête lumineuse intérieure
    ctx.fillStyle = rgba(zone.accent, 0.55);
    ctx.fillRect(side < 0 ? x - 3 : x, -1500, 3, 1500);
    ctx.fillStyle = rgba(zone.accent, 0.12);
    ctx.fillRect(side < 0 ? x - 12 : x, -1500, 12, 1500);
    // Lampes / runes
    for (let k = 0; k < 5; k++) {
      const ly = -120 - k * 250;
      const pulse = 0.6 + 0.4 * Math.sin(time * 2.2 + k * 1.4 + side);
      glowSpot(ctx, x - side * 4, ly, 54, zone.accent, 0.34 * pulse);
      ctx.fillStyle = rgba(zone.sun, 0.65 * pulse);
      ctx.beginPath(); ctx.arc(x - side * 4, ly, 4.2, 0, TAU); ctx.fill();
      // petite niche
      ctx.strokeStyle = rgba('#000000', 0.5); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x - side * 4, ly, 11, 0, TAU); ctx.stroke();
    }
    // Barrière d'énergie discrète
    const beam = lin(ctx, 0, -520, 0, 0, [[0, rgba(zone.accent, 0)], [0.6, rgba(zone.accent, 0.05)], [1, rgba(zone.accent, 0.13)]]);
    ctx.fillStyle = beam;
    ctx.fillRect(side < 0 ? x - 1 : x, -540, 2, 540);
  }
}

// ─────────────────────────── Objets d'arène ───────────────────────────
function drawPedestal(ctx, game, zone, time) {
  const x = zone.pedestalX ?? -150;
  const pedBody = game.bodies.find((b) => b && b.userData && b.userData.pedestal && b.weapon);
  const hasWeapon = !!pedBody;
  ctx.save();
  // Colonne
  const g = lin(ctx, x - 30, 0, x + 30, 0, [[0, '#17131d'], [0.45, mix(zone.ground[0], '#d9c8aa', 0.28)], [1, '#100d16']]);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - 34, 2); ctx.lineTo(x - 26, -16); ctx.lineTo(x - 20, -62); ctx.lineTo(x - 28, -70);
  ctx.lineTo(x + 28, -70); ctx.lineTo(x + 20, -62); ctx.lineTo(x + 26, -16); ctx.lineTo(x + 34, 2); ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  // Rune
  const pulse = 0.55 + 0.45 * Math.sin(time * 2.4);
  ctx.strokeStyle = rgba(zone.accent, 0.6 * pulse); ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(x, -26); ctx.lineTo(x + 9, -42); ctx.lineTo(x, -58); ctx.lineTo(x - 9, -42); ctx.closePath(); ctx.stroke();
  // Faisceau
  if (hasWeapon) {
    const bg = lin(ctx, 0, -70, 0, -200, [[0, rgba(zone.accent, 0.2)], [1, rgba(zone.accent, 0)]]);
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.moveTo(x - 22, -70); ctx.lineTo(x - 46, -210); ctx.lineTo(x + 46, -210); ctx.lineTo(x + 22, -70); ctx.closePath(); ctx.fill();
    glowSpot(ctx, x, -124, 76, zone.accent, 0.32 + 0.1 * pulse);
  } else {
    glowSpot(ctx, x, -42, 34, zone.accent, 0.16);
  }
  ctx.restore();
}

function drawPedestalWeapon(ctx, game, b, zone, time) {
  const w = b.weapon;
  if (!w) return;
  const phase = b.userData.phase || 0;
  const bob = Math.sin(time * 1.8 + phase) * 5;
  ctx.save();
  ctx.translate(b.pos.x, b.pos.y + bob);
  ctx.rotate(b.angle + Math.sin(time * 0.9 + phase) * 0.04);
  glowSpot(ctx, 0, 0, Math.max(46, w.length * 0.52), w.palette ? w.palette[2] : zone.accent, 0.28);
  drawWeapon(ctx, w, { time, seed: b.id, held: false, aura: true, auraCol: w.palette ? w.palette[2] : zone.accent });
  ctx.restore();
  // Nom discret au-dessus du socle
  ctx.save();
  ctx.font = `800 12px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(6,5,10,0.8)'; ctx.lineJoin = 'round';
  const label = w.name;
  ctx.strokeText(label, b.pos.x, b.pos.y - 34);
  ctx.fillStyle = '#f4e9d3';
  ctx.fillText(label, b.pos.x, b.pos.y - 34);
  ctx.restore();
}

function drawPortal(ctx, game, portal, zone, time) {
  const x = portal.x, cy = -84;
  const active = portal.active;
  const pulse = 0.6 + 0.4 * Math.sin(time * 3.2);
  ctx.save();
  // Arche de pierre
  ctx.lineWidth = 12;
  ctx.strokeStyle = active ? mix(zone.accent, '#ffffff', 0.2) : '#2a2533';
  ctx.beginPath(); ctx.ellipse(x, cy, 44, 78, 0, 0, TAU); ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = rgba(zone.accent, active ? 0.65 : 0.22);
  ctx.setLineDash([10, 8]); ctx.lineDashOffset = -time * 26;
  ctx.beginPath(); ctx.ellipse(x, cy, 53, 87, 0, 0, TAU); ctx.stroke();
  ctx.setLineDash([]);
  // Base
  ctx.fillStyle = lin(ctx, x - 58, 0, x + 58, 0, [[0, '#100d17'], [0.5, mix(zone.ground[0], '#e8dcc6', 0.18)], [1, '#100d17']]);
  rr(ctx, x - 60, -14, 120, 16, 4); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 1.5; ctx.stroke();

  // Intérieur du vortex
  ctx.save();
  ctx.beginPath(); ctx.ellipse(x, cy, 37, 70, 0, 0, TAU); ctx.clip();
  const bg = rad(ctx, x, cy, 4, 82, active
    ? [[0, '#ffffff'], [0.18, rgba(zone.accent, 0.9)], [0.55, 'rgba(36,80,120,0.92)'], [1, 'rgba(8,8,20,0.98)']]
    : [[0, '#201b2c'], [0.6, '#0e0b17'], [1, '#07060c']]);
  ctx.fillStyle = bg; ctx.fillRect(x - 50, cy - 80, 100, 160);
  if (active) {
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) {
      const rr2 = 12 + i * 10 + Math.sin(time * 4 + i) * 3;
      ctx.strokeStyle = rgba(i % 2 ? '#fff0b8' : zone.accent, 0.5 - i * 0.08);
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      const a0 = time * (1.4 + i * 0.4) * (i % 2 ? -1 : 1);
      ctx.ellipse(x, cy + Math.sin(time * 2 + i) * 6, rr2 * 0.62, rr2, 0.2 * i, a0, a0 + 2.2);
      ctx.stroke();
    }
    for (let i = 0; i < 9; i++) {
      const a = time * (1.6 + (i % 3) * 0.5) + i * 1.7;
      const rr3 = 8 + (i * 13) % 28;
      ctx.fillStyle = rgba('#fff4cf', 0.5 + 0.4 * Math.sin(time * 5 + i));
      ctx.beginPath(); ctx.arc(x + Math.cos(a) * rr3 * 0.55, cy + Math.sin(a * 1.3) * rr3 * 1.3, 1.6, 0, TAU); ctx.fill();
    }
  } else {
    ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(x, cy, 14 + i * 9, 26 + i * 15, 0, time * 0.3 * (i % 2 ? 1 : -1), time * 0.3 * (i % 2 ? 1 : -1) + 2.2); ctx.stroke(); }
  }
  ctx.restore();

  if (active) {
    glowSpot(ctx, x, cy, 130, zone.accent, 0.28 + 0.14 * pulse);
    // Colonne de lumière
    const beam = lin(ctx, 0, cy - 110, 0, cy + 90, [[0, rgba(zone.accent, 0)], [0.5, rgba(zone.accent, 0.14 + 0.06 * pulse)], [1, rgba(zone.accent, 0)]]);
    ctx.fillStyle = beam;
    ctx.fillRect(x - 36, cy - 190, 72, 290);
    // Progression d'entrée
    const hold = clamp((game.portalHold || 0) / 0.85, 0, 1);
    if (hold > 0.01) {
      ctx.strokeStyle = '#ffe6a8'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(x, cy, 69, -Math.PI / 2, -Math.PI / 2 + TAU * hold); ctx.stroke();
    }
    ctx.font = `800 12.5px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(5,4,10,0.85)';
    const label = hold > 0.01 ? 'Entrée…' : 'Portail';
    ctx.strokeText(label, x, cy - 94); ctx.fillStyle = '#fff0c8'; ctx.fillText(label, x, cy - 94);
  }
  ctx.restore();
}

function drawBonusPickup(ctx, pk, time) {
  const def = BONUS_DEFS[pk.type];
  if (!def) return;
  const cy = pk.y + Math.sin(pk.bob * 2.2) * 7;
  if (pk.taken) {
    // anneau de recharge discret
    const k = clamp(1 - pk.respawn / 26, 0, 1);
    ctx.save();
    ctx.strokeStyle = rgba(def.color, 0.22); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(pk.x, cy, 15, 0, TAU); ctx.stroke();
    ctx.strokeStyle = rgba(def.color, 0.5); ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(pk.x, cy, 15, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke();
    ctx.restore();
    return;
  }
  const pulse = 0.65 + 0.35 * Math.sin(time * 3 + pk.bob * 2);
  ctx.save();
  glowSpot(ctx, pk.x, cy, 48 + 8 * pulse, def.color, 0.5);
  // Halo orbital
  ctx.strokeStyle = rgba(def.color, 0.55); ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(pk.x, cy, 25, 9, Math.sin(time * 1.4 + pk.bob) * 0.4, 0, TAU); ctx.stroke();
  // Orbe
  const orbG = rad(ctx, pk.x - 4, cy - 5, 2, 20, [[0, '#ffffff'], [0.35, rgba(def.color, 0.95)], [0.8, rgba(def.color, 0.5)], [1, 'rgba(8,7,14,0.7)']]);
  ctx.fillStyle = orbG;
  ctx.beginPath(); ctx.arc(pk.x, cy, 17 + pulse * 1.5, 0, TAU); ctx.fill();
  ctx.strokeStyle = rgba('#ffffff', 0.55); ctx.lineWidth = 1.5; ctx.stroke();
  drawBonusGlyph(ctx, pk.type, pk.x, cy, 12, '#fffaf0');
  // Petit satellite
  const a = time * 2.2 + pk.bob;
  ctx.fillStyle = '#fff6dc';
  ctx.beginPath(); ctx.arc(pk.x + Math.cos(a) * 27, cy + Math.sin(a) * 9, 2.4, 0, TAU); ctx.fill();
  ctx.restore();
}

// ─────────────────────────── Corps, armes, effets ───────────────────────────
function drawShadow(ctx, x, width, height, alphaMax = 0.34) {
  const a = clamp(alphaMax - height * 0.00035, 0.05, alphaMax);
  const rx = width * (1 + height * 0.0004);
  ctx.fillStyle = `rgba(3,2,6,${a})`;
  ctx.beginPath(); ctx.ellipse(x, -2, rx, rx * 0.26, 0, 0, TAU); ctx.fill();
}

function drawGroundItem(ctx, game, b, time) {
  if (b.userData && b.userData.destroyed) return;
  if (b.kind === 'prop' && b.propDef) {
    ctx.save();
    ctx.translate(b.pos.x, b.pos.y);
    ctx.rotate(b.angle);
    drawPropShape(ctx, b.propDef, b.userData, b, time);
    ctx.restore();
    if (b.userData && b.userData.fuse >= 0) {
      // clignotement d'alerte
      const k = 0.5 + 0.5 * Math.sin(time * 38);
      ctx.save();
      ctx.strokeStyle = rgba('#ff5d5d', 0.35 + 0.45 * k); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(b.pos.x, b.pos.y, b.boundsRadius() + 8 + k * 4, 0, TAU); ctx.stroke();
      ctx.restore();
    }
  } else if (b.kind === 'weapon' && b.weapon) {
    const w = b.weapon;
    const ud = b.userData || {};
    let auraCol = null;
    let enchant = null;
    if (b.heldBy && b.heldBy.isPlayer) {
      enchant = game.enchantForBody(b);
      if (w.special === 'neon' && b.heldBy.neonActive) auraCol = '#ff5be0';
      if (w.special === 'card' && ud.thrown && ud.cardEffect) auraCol = ud.cardEffect.color;
      if (w.special === 'axe' && ud.thrown) auraCol = '#7de9ff';
    }
    ctx.save();
    ctx.translate(b.pos.x, b.pos.y);
    ctx.rotate(b.angle);
    // Traînée lumineuse pour armes spéciales lancées
    if (ud.thrown && w.special) {
      const col = w.palette ? w.palette[2] : '#9fe8ff';
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = rgba(col, 0.22); ctx.lineWidth = Math.max(6, w.width * 0.8); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-Math.min(120, w.length * 0.8), 0); ctx.stroke();
      ctx.restore();
    }
    drawWeapon(ctx, w, {
      held: !!b.heldBy, enchant, time, seed: b.id * 0.73, auraCol,
      aura: !!w.special || !!enchant, specialGlow: true,
    });
    // Flamme de propulsion
    if (w.special === 'propulsive' && b.heldBy && b.heldBy.isPlayer && b.heldBy.thrusting) {
      const gx = w.gripOffset - 2;
      const flick = 0.75 + 0.25 * Math.sin(time * 58 + b.id);
      const len = (34 + (b.heldBy.thrustHeat || 0) * 0.24) * flick;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const fg = lin(ctx, gx, 0, gx - len, 0, [[0, 'rgba(255,246,200,0.95)'], [0.35, 'rgba(255,170,70,0.8)'], [1, 'rgba(255,80,40,0)']]);
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.moveTo(gx, -7); ctx.quadraticCurveTo(gx - len * 0.5, -10, gx - len, 0); ctx.quadraticCurveTo(gx - len * 0.5, 10, gx, 7); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
}

function drawProjectiles(ctx, game, time) {
  for (const p of game.projectiles) {
    ctx.save();
    // traînée
    if (p.trail && p.trail.length > 1) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (let i = 1; i < p.trail.length; i++) {
        const k = i / p.trail.length;
        ctx.strokeStyle = rgba(p.color, 0.06 + 0.24 * k);
        ctx.lineWidth = p.radius * (0.5 + 0.8 * k);
        ctx.beginPath(); ctx.moveTo(p.trail[i - 1].x, p.trail[i - 1].y); ctx.lineTo(p.trail[i].x, p.trail[i].y); ctx.stroke();
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    if (p.type === 'rock') {
      ctx.translate(p.x, p.y); ctx.rotate(p.spin || 0);
      const r = p.radius * 1.25;
      ctx.beginPath();
      for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; const rr2 = r * (0.78 + hash(i * 3.1 + 2) * 0.34); const px = Math.cos(a) * rr2, py = Math.sin(a) * rr2; if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
      ctx.closePath();
      ctx.fillStyle = rad(ctx, -r * 0.3, -r * 0.34, 1, r * 1.3, [[0, '#cfc4b1'], [0.5, '#93897b'], [1, '#4d4640']]);
      ctx.fill(); ctx.strokeStyle = 'rgba(14,11,9,0.9)'; ctx.lineWidth = 2; ctx.stroke();
    } else if (p.type === 'cannon') {
      const sp = Math.hypot(p.vx, p.vy) || 1;
      const dx = p.vx / sp, dy = p.vy / sp;
      glowSpot(ctx, p.x, p.y, p.radius * 3.2, '#ffb347', 0.5);
      ctx.globalCompositeOperation = 'lighter';
      const trail = lin(ctx, p.x - dx * 76, p.y - dy * 76, p.x, p.y, [[0, 'rgba(255,140,60,0)'], [1, 'rgba(255,190,90,0.48)']]);
      ctx.strokeStyle = trail; ctx.lineWidth = p.radius * 1.7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(p.x - dx * 76, p.y - dy * 76); ctx.lineTo(p.x, p.y); ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = rad(ctx, p.x - 4, p.y - 4, 1, p.radius * 1.2, [[0, '#b7bec4'], [0.5, '#3c4147'], [1, '#15171b']]);
      ctx.beginPath(); ctx.arc(p.x, p.y, p.radius, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#0b0c10'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = 'rgba(255,180,90,0.65)';
      ctx.beginPath(); ctx.arc(p.x - dx * 3, p.y - dy * 3, p.radius * 0.32, 0, TAU); ctx.fill();
    } else {
      // balle
      const sp = Math.hypot(p.vx, p.vy) || 1;
      const dx = p.vx / sp, dy = p.vy / sp;
      glowSpot(ctx, p.x, p.y, p.radius * 3.6, p.color, 0.7);
      ctx.globalCompositeOperation = 'lighter';
      const T = lin(ctx, p.x - dx * 46, p.y - dy * 46, p.x, p.y, [[0, rgba(p.color, 0)], [1, rgba(p.color, 0.75)]]);
      ctx.strokeStyle = T; ctx.lineWidth = p.radius * 1.25; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(p.x - dx * 46, p.y - dy * 46); ctx.lineTo(p.x, p.y); ctx.stroke();
      ctx.fillStyle = '#fffdf2';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.radius * 0.78, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
}

function drawOrbs(ctx, game, time) {
  // Orbe en charge dans la main du joueur
  const p = game.player;
  if (p && p.alive && p.axe && p.axe.phase === 'charging' && p.heldBody && p.heldBody.weapon && p.heldBody.weapon.special === 'axe') {
    const c = game.orbHoldPos(p, p.axe);
    drawEnergyOrb(ctx, c.x, c.y, 8 + 13 * p.axe.charge, p.axe.charge, time, 0.85);
  }
  for (const o of game.orbs) {
    // traînée
    if (o.trail && o.trail.length > 1) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 1; i < o.trail.length; i++) {
        const k = i / o.trail.length;
        ctx.strokeStyle = rgba(o.color || '#6fe7ff', 0.05 + 0.22 * k);
        ctx.lineWidth = (o.radius || 16) * 1.2 * k;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(o.trail[i - 1].x, o.trail[i - 1].y); ctx.lineTo(o.trail[i].x, o.trail[i].y); ctx.stroke();
      }
      ctx.restore();
    }
    drawEnergyOrb(ctx, o.x, o.y, o.radius || 16, o.charge || 0.5, time, 1);
  }
}

function drawEnergyOrb(ctx, x, y, radius, charge, time, alpha) {
  ctx.save();
  glowSpot(ctx, x, y, radius * 3.4, '#6fe7ff', 0.62 * alpha);
  ctx.globalCompositeOperation = 'lighter';
  // arcs
  for (let i = 0; i < 4; i++) {
    const a0 = time * (3.4 + i) + i * 1.6;
    ctx.strokeStyle = rgba(i % 2 ? '#fff6c0' : '#a9f4ff', (0.55 + 0.3 * charge) * alpha);
    ctx.lineWidth = 1.6 + charge;
    ctx.beginPath();
    for (let k = 0; k < 5; k++) {
      const a = a0 + k * 0.55;
      const rr2 = radius * (1 + 0.16 * Math.sin(k * 2.4 + time * 22 + i));
      const px = x + Math.cos(a) * rr2, py = y + Math.sin(a) * rr2;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  const g = rad(ctx, x, y, 1, radius, [[0, 'rgba(255,255,255,0.98)'], [0.35, rgba('#7de9ff', 0.9)], [0.78, rgba('#2b7fc4', 0.5)], [1, rgba('#6fe7ff', 0)]]);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, radius, 0, TAU); ctx.fill();
  ctx.strokeStyle = rgba('#d7fbff', 0.75 * alpha); ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, radius, 0, TAU); ctx.stroke();
  ctx.restore();
}

function drawBeams(ctx, game) {
  for (const b of game.beams) {
    const a = clamp(b.life / b.maxLife, 0, 1);
    if (!b.points || b.points.length < 2) continue;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // halo
    ctx.strokeStyle = rgba(b.color, 0.22 * a); ctx.lineWidth = b.width * 3.4;
    ctx.beginPath(); ctx.moveTo(b.points[0].x, b.points[0].y);
    for (let i = 1; i < b.points.length; i++) ctx.lineTo(b.points[i].x, b.points[i].y);
    ctx.stroke();
    // cœurs
    ctx.strokeStyle = rgba(b.color, 0.85 * a); ctx.lineWidth = b.width;
    ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,255,${0.85 * a})`; ctx.lineWidth = Math.max(1, b.width * 0.38);
    ctx.stroke();
    ctx.restore();
  }
}

function drawRings(ctx, game) {
  for (const r of game.rings) {
    const k = clamp(1 - r.life / Math.max(0.0001, r.maxLife), 0, 1);
    const e = 1 - Math.pow(1 - k, 2.4);
    const radNow = lerp(r.r, r.maxR, e);
    const a = clamp(r.life / Math.max(0.0001, r.maxLife), 0, 1);
    ctx.save();
    if (r.fill) {
      ctx.fillStyle = rgba(r.color, a * 0.16);
      ctx.beginPath(); ctx.arc(r.x, r.y, radNow, 0, TAU); ctx.fill();
    }
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = rgba(r.color, Math.min(1, a * 1.1));
    ctx.lineWidth = Math.max(0.6, (r.width || 3) * (0.35 + 0.65 * a));
    if (Math.abs(r.y) < 14) {
      ctx.beginPath(); ctx.ellipse(r.x, r.y, radNow, radNow * 0.42, 0, 0, TAU); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(r.x, r.y, radNow, 0, TAU); ctx.stroke();
    }
    ctx.restore();
  }
}

function drawParticles(ctx, game, time) {
  const ps = game.particles;
  // Passage 1 : particules opaques (poussière, fumée, débris)
  for (let i = 0; i < ps.length; i++) {
    const q = ps[i];
    if (q.add) continue;
    const a = clamp(q.life / Math.max(0.0001, q.maxLife), 0, 1);
    const size = q.shrink ? q.size * (0.4 + 0.6 * a) : q.size;
    if (q.type === 'debris') {
      ctx.save();
      ctx.translate(q.x, q.y); ctx.rotate(q.rot || 0);
      ctx.fillStyle = rgba(q.color, a);
      ctx.fillRect(-size * 0.5, -size * 0.32, size, size * 0.64);
      ctx.restore();
    } else if (q.type === 'smoke') {
      const r = size * (1.5 - 0.5 * a);
      ctx.fillStyle = rgba(q.color, a * 0.24);
      ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, TAU); ctx.fill();
    } else {
      ctx.fillStyle = rgba(q.color, a * 0.42);
      ctx.beginPath(); ctx.arc(q.x, q.y, size * 0.85, 0, TAU); ctx.fill();
    }
  }
  // Passage 2 : particules additives (étincelles, flammes, lueurs)
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < ps.length; i++) {
    const q = ps[i];
    if (!q.add) continue;
    const a = clamp(q.life / Math.max(0.0001, q.maxLife), 0, 1);
    if (q.type === 'spark') {
      const sp = Math.hypot(q.vx, q.vy) || 1;
      const len = clamp(sp * 0.032, 3, 22);
      const size = q.shrink ? q.size * (0.45 + 0.55 * a) : q.size;
      const dx = (q.vx / sp) * len, dy = (q.vy / sp) * len;
      ctx.strokeStyle = rgba(q.color, a);
      ctx.lineWidth = Math.max(0.7, size * 0.72); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(q.x - dx, q.y - dy); ctx.lineTo(q.x, q.y); ctx.stroke();
    } else if (q.type === 'flame') {
      const size = q.size * (0.6 + 0.4 * a);
      glowSpot(ctx, q.x, q.y, size * 2.2, q.color, a * 0.8);
      ctx.fillStyle = rgba('#fff1b8', a * 0.55);
      ctx.beginPath(); ctx.arc(q.x, q.y, Math.max(1, size * 0.42), 0, TAU); ctx.fill();
    } else if (q.type === 'glow') {
      const size = q.size * (q.shrink ? (0.5 + 0.5 * a) : 1);
      glowSpot(ctx, q.x, q.y, size * 2.8, q.color, a * 0.85);
      ctx.fillStyle = rgba('#ffffff', a * 0.35);
      ctx.beginPath(); ctx.arc(q.x, q.y, Math.max(0.8, size * 0.34), 0, TAU); ctx.fill();
    } else {
      const size = q.shrink ? q.size * (0.4 + 0.6 * a) : q.size;
      ctx.fillStyle = rgba(q.color, a * 0.85);
      ctx.beginPath(); ctx.arc(q.x, q.y, Math.max(0.6, size * 0.8), 0, TAU); ctx.fill();
    }
  }
  ctx.restore();
}

function drawFloatTexts(ctx, game) {
  for (const f of game.floatTexts) {
    const ratio = clamp(f.life / Math.max(0.0001, f.maxLife), 0, 1);
    const a = clamp(ratio * 2.2, 0, 1);
    const age = 1 - ratio;
    const pop = f.crit ? 1 + 0.28 * Math.exp(-age * 9) : 1 + 0.12 * Math.exp(-age * 12);
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(pop, pop);
    ctx.globalAlpha = a;
    ctx.font = `${f.weight || 800} ${f.size || 18}px ${FONT}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(3.2, (f.size || 18) * 0.24);
    ctx.strokeStyle = 'rgba(7,5,12,0.9)';
    ctx.strokeText(f.text, 0, 0);
    ctx.fillStyle = f.color || '#fff4dd';
    ctx.fillText(f.text, 0, 0);
    ctx.restore();
  }
}

function drawScreenOverlays(ctx, game, w, h, zone, time) {
  const cam = game.camera;
  // Flash de dégâts du joueur
  const dmg = game.dmgFlash ? game.dmgFlash.p : 0;
  if (dmg > 0.01) {
    const g = rad(ctx, w / 2, h / 2, Math.min(w, h) * 0.34, Math.max(w, h) * 0.74, [[0, 'rgba(255,50,60,0)'], [1, `rgba(255,46,60,${0.42 * dmg})`]]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  }
  const p = game.player;
  if (p) {
    // Alerte PV bas
    if (p.alive && p.maxHp > 0 && p.hp / p.maxHp < 0.3) {
      const k = (1 - p.hp / p.maxHp) / 0.3;
      const pulse = 0.55 + 0.45 * Math.sin(time * 6);
      const g = rad(ctx, w / 2, h / 2, Math.min(w, h) * 0.36, Math.max(w, h) * 0.72, [[0, 'rgba(255,40,60,0)'], [1, `rgba(255,40,70,${(0.18 + 0.16 * k) * pulse})`]]);
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    }
    // Bonus actif : voile coloré
    if (p.bonus && p.bonusTimer > 0 && BONUS_DEFS[p.bonus]) {
      const col = BONUS_DEFS[p.bonus].color;
      const pulse = 0.5 + 0.5 * Math.sin(time * 3.4);
      const g = rad(ctx, w / 2, h / 2, Math.min(w, h) * 0.38, Math.max(w, h) * 0.72, [[0, rgba(col, 0)], [1, rgba(col, 0.1 + 0.08 * pulse)]]);
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    }
  }
  // Vignette générale
  const vg = rad(ctx, w / 2, h * 0.48, Math.min(w, h) * 0.36, Math.max(w, h) * 0.72, [[0, 'rgba(4,3,8,0)'], [1, 'rgba(4,3,8,0.5)']]);
  ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
  // Teinte d'issue
  if (game.outcome === 'victory') {
    ctx.fillStyle = 'rgba(255,196,90,0.05)'; ctx.fillRect(0, 0, w, h);
  } else if (game.outcome === 'defeat') {
    ctx.fillStyle = 'rgba(120,10,26,0.18)'; ctx.fillRect(0, 0, w, h);
  }
}

// ─────────────────────────── Scène de menu ───────────────────────────
function drawPreviewScene(ctx, game, time, w, h) {
  const zone = game.previewZone || ZONES[0];
  const groundY = h * 0.78;
  const drift = time * 10;
  drawSky(ctx, zone, w, h, groundY, time);
  drawBackdrop(ctx, zone, w, groundY, -drift * 2.2, time);
  drawWeather(ctx, zone, w, h, groundY, time, 0.8);

  // Sol de premier plan
  const g = lin(ctx, 0, groundY, 0, h, [[0, zone.ground[0]], [0.45, mix(zone.ground[0], zone.ground[1], 0.55)], [1, zone.ground[1]]]);
  ctx.fillStyle = g; ctx.fillRect(0, groundY, w, h - groundY + 2);
  const top = lin(ctx, 0, 0, w, 0, [[0, rgba(zone.accent, 0.1)], [0.5, rgba(zone.accent, 0.62)], [1, rgba(zone.accent, 0.1)]]);
  ctx.fillStyle = top; ctx.fillRect(0, groundY - 2, w, 3);
  // reflets / lignes de sol
  ctx.save();
  ctx.strokeStyle = rgba(zone.accent, 0.08); ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const y = groundY + 16 + i * i * 8;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }
  ctx.restore();

  const scale = clamp(Math.min(w / 1240, h / 760), 0.5, 1.24);
  const originX = w * 0.5;
  const toSX = (wx) => originX + wx * scale;

  // Props de la zone
  for (let i = 0; i < zone.props.length; i++) {
    const pr = zone.props[i];
    const def = zone.props[i] && ZONES[zone.index] ? (ZONE_PROP_CACHE[pr.type]) : null;
    if (!def) continue;
    const sx = toSX(pr.x + 60);
    if (sx < -160 || sx > w + 160) continue;
    const lift = (pr.stack || 0) * ((def.hh || def.r) * 2 + 2);
    const cy = groundY - ((def.hh ?? def.r) * scale) - lift * scale;
    ctx.save();
    ctx.fillStyle = 'rgba(3,2,6,0.32)';
    ctx.beginPath(); ctx.ellipse(sx, groundY, Math.max(def.hw || def.r, def.r) * 1.15 * scale, Math.max(8, def.r * 0.28) * scale, 0, 0, TAU); ctx.fill();
    ctx.translate(sx, cy);
    ctx.rotate((hash(i * 7.1 + zone.index) - 0.5) * 0.16);
    ctx.scale(scale, scale);
    drawPropShape(ctx, def, { seed: i * 3.7 + 1, hp: def.hp, maxHp: def.hp, fuse: -1, hitFlash: 0 }, null, time);
    ctx.restore();
  }

  // Socle et arme spéciale de la zone
  const px = toSX(zone.pedestalX ?? -150);
  const pedW = 64 * scale;
  ctx.save();
  ctx.fillStyle = 'rgba(3,2,6,0.36)';
  ctx.beginPath(); ctx.ellipse(px, groundY, pedW * 0.9, 10 * scale, 0, 0, TAU); ctx.fill();
  const pg = lin(ctx, px - pedW * 0.5, 0, px + pedW * 0.5, 0, [[0, '#17131d'], [0.45, mix(zone.ground[0], '#d9c8aa', 0.3)], [1, '#100d16']]);
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.moveTo(px - 36 * scale, groundY + 2); ctx.lineTo(px - 26 * scale, groundY - 66 * scale);
  ctx.lineTo(px + 26 * scale, groundY - 66 * scale); ctx.lineTo(px + 36 * scale, groundY + 2); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  const pulse = 0.6 + 0.4 * Math.sin(time * 2.2);
  ctx.strokeStyle = rgba(zone.accent, 0.7 * pulse); ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(px, groundY - 24 * scale); ctx.lineTo(px + 9 * scale, groundY - 39 * scale); ctx.lineTo(px, groundY - 54 * scale); ctx.lineTo(px - 9 * scale, groundY - 39 * scale); ctx.closePath(); ctx.stroke();
  const beam = lin(ctx, 0, groundY - 66 * scale, 0, groundY - 220 * scale, [[0, rgba(zone.accent, 0.24)], [1, rgba(zone.accent, 0)]]);
  ctx.fillStyle = beam;
  ctx.beginPath(); ctx.moveTo(px - 22 * scale, groundY - 66 * scale); ctx.lineTo(px - 54 * scale, groundY - 230 * scale); ctx.lineTo(px + 54 * scale, groundY - 230 * scale); ctx.lineTo(px + 22 * scale, groundY - 66 * scale); ctx.closePath(); ctx.fill();
  const special = zone.specialId ? ZONE_SPECIAL_CACHE[zone.specialId] : null;
  if (special) {
    const wy = groundY - 124 * scale + Math.sin(time * 1.7) * 5 * scale;
    glowSpot(ctx, px, wy, 90 * scale, zone.accent, 0.35);
    ctx.translate(px, wy);
    ctx.rotate(-0.16 + Math.sin(time * 0.9) * 0.05);
    ctx.scale(scale, scale);
    drawWeapon(ctx, special, { time, seed: 4.2, held: false, aura: true });
  }
  ctx.restore();

  // Brume au sol
  const mist = lin(ctx, 0, groundY - 30, 0, groundY + 140, [[0, 'rgba(0,0,0,0)'], [0.4, rgba(zone.accent2, 0.08)], [1, 'rgba(0,0,0,0)']]);
  ctx.fillStyle = mist; ctx.fillRect(0, groundY - 30, w, 190);
  drawWeather(ctx, zone, w, h, groundY, time, 0.55);

  // Vignettes pour la lisibilité de l'interface
  const bot = lin(ctx, 0, h * 0.42, 0, h, [[0, 'rgba(6,5,11,0)'], [0.55, 'rgba(6,5,11,0.42)'], [1, 'rgba(5,4,9,0.86)']]);
  ctx.fillStyle = bot; ctx.fillRect(0, h * 0.42, w, h * 0.58);
  const topV = lin(ctx, 0, 0, 0, h * 0.22, [[0, 'rgba(5,4,10,0.55)'], [1, 'rgba(5,4,10,0)']]);
  ctx.fillStyle = topV; ctx.fillRect(0, 0, w, h * 0.22);
  glowSpot(ctx, w * 0.5, groundY - 120 * scale, Math.min(w, h) * 0.5, zone.accent, 0.12);
}

// Cache paresseux des définitions pour la scène de menu
import { PROP_DEFS, WEAPON_BY_ID } from './data.js';
const ZONE_PROP_CACHE = PROP_DEFS;
const ZONE_SPECIAL_CACHE = WEAPON_BY_ID;

// ─────────────────────────── Renderer ───────────────────────────
export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.dpr = 1;
    this.w = 1280;
    this.h = 800;
    this.time = 0;
  }

  resize(w, h, dpr = Math.min(2, window.devicePixelRatio || 1)) {
    this.dpr = Math.max(1, dpr);
    this.w = Math.max(320, Math.round(w));
    this.h = Math.max(320, Math.round(h));
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
  }

  render(ctx, game, dt) {
    this.time += dt;
    const time = this.time;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#07060c';
    ctx.fillRect(0, 0, this.w, this.h);
    if (game.state === 'arena' && game.world && game.player && game.enemy) this.drawArena(ctx, game, time);
    else drawPreviewScene(ctx, game, time, this.w, this.h);
  }

  drawArena(ctx, game, time) {
    const w = this.w, h = this.h;
    const v = game.view || { w, h, base: 1 };
    if (v.w !== w || v.h !== h) game.view = { w, h, base: v.base };
    const cam = game.camera;
    const zone = game.currentZone || ZONES[0];
    const s = (game.view ? game.view.base : 1) * (cam.zoom || 1);
    const groundY = h / 2 - cam.y * s;
    const gtime = game.time || 0;

    drawSky(ctx, zone, w, h, groundY, time);
    drawBackdrop(ctx, zone, w, groundY, cam.x || 0, gtime);

    // Secousse d'écran
    const shake = game.shake || 0;
    let shx = 0, shy = 0;
    if (shake > 0.02) {
      shx = (Math.random() - 0.5) * 2 * shake * 0.7;
      shy = (Math.random() - 0.5) * 2 * shake * 0.7;
    }

    ctx.save();
    ctx.translate(w / 2 + shx, h / 2 + shy);
    ctx.scale(s, s);
    ctx.translate(-(cam.x || 0), -cam.y);

    drawGround(ctx, game, zone, gtime);
    drawWalls(ctx, game, zone, gtime);
    drawPedestal(ctx, game, zone, gtime);
    drawPortal(ctx, game, game.portal, zone, gtime);
    for (const pk of game.bonusPickups) drawBonusPickup(ctx, pk, gtime);

    // Ombres portées
    for (const b of game.bodies) {
      if (!b || (b.userData && b.userData.destroyed)) continue;
      if (b.heldBy) continue;
      if (b.kind === 'character') {
        const actor = b.actor;
        if (!actor) continue;
        const height = Math.max(0, -(b.pos.y + (actor.legs || 0)));
        const rx = (actor.radius || b.r || 20) * (actor.def && actor.def.dragon ? 2.1 : 1.45) + (actor.legs || 0) * 0.28;
        drawShadow(ctx, b.pos.x, rx, height, actor.alive === false ? 0.2 : 0.36);
      } else {
        const height = Math.max(0, -(b.pos.y + (b.shape === 'circle' ? b.r : b.hh)));
        const rx = (b.shape === 'circle' ? b.r : Math.max(b.hw, b.hh) * 0.95) * 1.1;
        drawShadow(ctx, b.pos.x, rx, height, 0.3);
      }
    }

    // Props et armes au sol
    for (const b of game.bodies) {
      if (!b || b.heldBy) continue;
      if (b.userData && b.userData.pedestal && b.weapon) continue;
      if (b.kind === 'prop' || (b.kind === 'weapon' && !(b.userData && b.userData.pedestal))) drawGroundItem(ctx, game, b, gtime);
    }
    // Arme spéciale sur socle
    for (const b of game.bodies) {
      if (b && b.userData && b.userData.pedestal && b.weapon) drawPedestalWeapon(ctx, game, b, zone, gtime);
    }

    drawTelegraphs(ctx, game, gtime);
    drawRings(ctx, game, gtime);

    // Acteurs : ennemi puis joueur
    if (game.enemy) drawActor(ctx, game.enemy, game, gtime);
    if (game.player) drawActor(ctx, game.player, game, gtime);

    // Objets tenus
    for (const b of game.bodies) {
      if (!b || !b.heldBy) continue;
      if (b.kind === 'prop' || b.kind === 'weapon') drawGroundItem(ctx, game, b, gtime);
    }

    drawBeams(ctx, game);
    drawProjectiles(ctx, game, gtime);
    drawOrbs(ctx, game, gtime);
    drawParticles(ctx, game, gtime);
    drawFloatTexts(ctx, game);
    if (game.enemy) drawActorOverhead(ctx, game.enemy, game, gtime);

    ctx.restore();

    // Météo de premier plan + overlays écran
    drawWeather(ctx, zone, w, h, groundY, time, 0.45);
    drawScreenOverlays(ctx, game, w, h, zone, time);
  }
}
