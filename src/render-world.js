// Rendu du décor : sol, lave, végétation et structures procédurales
import {
  REGIONS, PORTAL_X, ORIGINAL_COLORS, WORLD_WIDTH, REALM_X0, REALM_X1, REALM_EXIT_X, WEAPONS,
  DUNGEONS, dungeonAt,
} from './config.js';
import {
  clamp, lerp, hash, hash2, groundY, getProps, LAVA_POOLS, VILLAGES, ARENAS, SHRINES, CHESTS, NPCS,
  PORTALS, regionIndexAt, lavaAt,
} from './world.js';
import { TAU, css, rgba, circle, ellipse, poly, rr, glow, noGlow, capsule, star } from './render-common.js';

// ─────────────────────────── SOL & LAVE ───────────────────────────
export function drawGround(ctx, view, pal, cam, time) {
  const yBottom = Math.max(view.y1 + 400, 1400);
  ctx.save();
  // remplissage principal
  ctx.beginPath();
  ctx.moveTo(view.x0 - 60, yBottom);
  for (let x = view.x0 - 60; x <= view.x1 + 60; x += 10) ctx.lineTo(x, groundY(x));
  ctx.lineTo(view.x1 + 60, yBottom);
  ctx.closePath();
  const gy0 = cam.y - 80, gy1 = cam.y + 520;
  const g = ctx.createLinearGradient(0, gy0, 0, gy1);
  g.addColorStop(0, pal.ground);
  g.addColorStop(0.55, css(mixC(pal.rgb.ground, pal.rgb.groundDeep, 0.55)));
  g.addColorStop(1, pal.groundDeep);
  ctx.fillStyle = g;
  ctx.fill();

  // strates de sol
  const reg = regionIndexAt(cam.x);
  ctx.lineWidth = 2;
  for (let c = Math.floor(view.x0 / 90); c <= Math.floor(view.x1 / 90); c++) {
    const cx = c * 90 + hash(c * 1.7) * 50;
    const gy = groundY(cx);
    const d = 26 + hash(c * 3.1) * 120;
    if (gy + d > yBottom) continue;
    const h = hash(c * 5.3);
    if (reg === 4) {
      // volcan : fissures incandescentes dans la roche sombre
      ctx.strokeStyle = `rgba(255,${90 + Math.floor(h * 60)},40,${0.16 + h * 0.26})`;
      ctx.beginPath(); ctx.moveTo(cx - 14, gy + d); ctx.lineTo(cx + 4, gy + d + 8); ctx.lineTo(cx + 20, gy + d - 4); ctx.stroke();
    } else if (reg === 2) {
      // désert : ondulations de grès et de sable
      ctx.strokeStyle = `rgba(255,224,150,${0.14 + h * 0.2})`;
      ctx.beginPath(); ctx.moveTo(cx - 18, gy + d + 4); ctx.quadraticCurveTo(cx, gy + d - 10, cx + 22, gy + d + 6); ctx.stroke();
    } else if (reg === 5) {
      // demeure de GOD : veines de marbre doré
      ctx.strokeStyle = `rgba(255,232,160,${0.16 + h * 0.2})`;
      ctx.beginPath(); ctx.moveTo(cx - 16, gy + d + 6); ctx.quadraticCurveTo(cx, gy + d - 8, cx + 18, gy + d + 4); ctx.stroke();
    } else {
      ctx.fillStyle = reg === 1 ? `rgba(255,255,255,${0.1 + h * 0.1})` : 'rgba(0,0,0,0.14)';
      ellipse(ctx, cx, gy + d, 8 + h * 16, 3 + h * 4); ctx.fill();
    }
  }

  // bandes de surface
  const trace = () => {
    ctx.beginPath();
    for (let x = view.x0 - 60; x <= view.x1 + 60; x += 8) {
      const y = groundY(x);
      if (x === view.x0 - 60) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
  };
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  trace(); ctx.strokeStyle = pal.ground; ctx.lineWidth = 30; ctx.stroke();
  trace(); ctx.strokeStyle = pal.groundTop; ctx.lineWidth = 13; ctx.stroke();
  trace(); ctx.strokeStyle = pal.grass; ctx.lineWidth = 4.5; ctx.stroke();

  // petits détails de surface (brins, éclats)
  for (let c = Math.floor(view.x0 / 46); c <= Math.floor(view.x1 / 46); c++) {
    const cx = c * 46 + hash(c * 7.7) * 30;
    const gy = groundY(cx);
    const h = hash(c * 9.1);
    if (reg === 0) {
      ctx.strokeStyle = h > 0.5 ? '#a8ec74' : '#5ea64e';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(cx, gy - 1); ctx.quadraticCurveTo(cx + (h - 0.5) * 8, gy - 8, cx + (h - 0.5) * 14, gy - 12 - h * 6); ctx.stroke();
    } else if (reg === 1) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ellipse(ctx, cx, gy - 3, 9 + h * 9, 3.5 + h * 2); ctx.fill();
    } else if (reg === 2) {
      ctx.fillStyle = h > 0.5 ? 'rgba(244,195,93,0.85)' : 'rgba(255,227,154,0.7)';
      ellipse(ctx, cx, gy - 2, 8 + h * 12, 2.4 + h * 1.6); ctx.fill();
    } else if (reg === 3) {
      ctx.fillStyle = 'rgba(235,244,255,0.85)';
      ellipse(ctx, cx, gy - 4, 10 + h * 12, 4 + h * 2); ctx.fill();
    } else if (reg === 4) {
      if (h > 0.35) {
        ctx.strokeStyle = 'rgba(255,140,60,0.6)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(cx - 8, gy + 8); ctx.lineTo(cx + 3, gy + 2); ctx.lineTo(cx + 10, gy + 10); ctx.stroke();
      }
      if (h > 0.72) {
        ctx.fillStyle = 'rgba(255,170,80,0.7)';
        circle(ctx, cx + 6, gy - 4, 1.8); ctx.fill();
      }
    } else {
      ctx.fillStyle = 'rgba(255,232,170,0.8)';
      circle(ctx, cx, gy - 4, 1.6 + h * 1.6); ctx.fill();
    }
  }
  ctx.restore();
}
function mixC(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }

export function drawLava(ctx, view, time) {
  for (const p of LAVA_POOLS) {
    if (p.x1 < view.x0 - 60 || p.x0 > view.x1 + 60) continue;
    const w = p.x1 - p.x0;
    const gyMid = groundY(p.cx);
    ctx.save();
    // halo
    const gl = ctx.createRadialGradient(p.cx, gyMid - 10, 10, p.cx, gyMid - 10, w * 0.95);
    gl.addColorStop(0, 'rgba(255,130,40,0.42)');
    gl.addColorStop(0.5, 'rgba(255,90,30,0.18)');
    gl.addColorStop(1, 'rgba(255,90,30,0)');
    ctx.fillStyle = gl;
    ctx.fillRect(p.x0 - w * 0.6, gyMid - w * 0.8, w * 2.2, w * 1.6);
    // surface ondulée
    ctx.beginPath();
    ctx.moveTo(p.x0, gyMid + 44);
    for (let x = p.x0; x <= p.x1; x += 12) {
      const surf = gyMid - 3 + Math.sin(x * 0.06 + time * 3) * 3 + Math.sin(x * 0.025 - time * 2) * 2;
      ctx.lineTo(x, surf);
    }
    ctx.lineTo(p.x1, gyMid + 44);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, gyMid - 8, 0, gyMid + 44);
    g.addColorStop(0, '#fff0a0');
    g.addColorStop(0.18, '#ffb040');
    g.addColorStop(0.55, '#f2521c');
    g.addColorStop(1, '#5a140e');
    ctx.fillStyle = g;
    glow(ctx, '#ff7a2a', 18);
    ctx.fill();
    noGlow(ctx);
    // croûte sombre
    for (let i = 0; i < 4; i++) {
      const bx = p.x0 + w * (0.12 + i * 0.24) + Math.sin(time * 0.8 + i) * 8;
      ctx.fillStyle = 'rgba(40,14,12,0.75)';
      ellipse(ctx, bx, gyMid + 6 + Math.sin(time * 1.7 + i) * 2, 9 + (i % 2) * 5, 2.6); ctx.fill();
      ctx.fillStyle = 'rgba(255,230,140,0.85)';
      circle(ctx, bx + 12, gyMid + 2 + Math.sin(time * 2 + i * 2) * 2, 1.8); ctx.fill();
    }
    // braises
    for (let i = 0; i < 8; i++) {
      const t = (time * (0.35 + i * 0.04) + i * 0.37) % 1;
      const ex = p.x0 + hash(i * 3.1 + p.cx) * w + Math.sin(t * 6 + i) * 12;
      ctx.fillStyle = `rgba(255,${140 + i * 8},60,${(1 - t) * 0.8})`;
      circle(ctx, ex, gyMid - 6 - t * 54, 1.2 + (1 - t) * 1.6); ctx.fill();
    }
    ctx.restore();
  }
}

// ─────────────────────────── VÉGÉTATION & ROCHERS ───────────────────────────
export function drawPropsRange(ctx, x0, x1, time, back) {
  const props = getProps(x0, x1);
  for (let i = 0; i < props.length; i++) {
    const p = props[i];
    if (p.back !== back) continue;
    drawProp(ctx, p, time);
  }
}

function drawProp(ctx, p, time) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(p.s * (p.back ? 1 : 1), p.s * (p.back ? 1 : 1));
  const sw = Math.sin(time * 0.9 + p.sway);
  switch (p.type) {
    case 'tree': drawTree(ctx, sw, '#5a3c28', ['#275f39', '#37804a', '#4f9f55', '#74c261'], 1); break;
    case 'tree2': drawBirch(ctx, sw); break;
    case 'ancient': drawAncient(ctx, sw, time); break;
    case 'bush_big': drawBush(ctx, 0, 0, 1.15, ['#2a6a3e', '#3b8a4c', '#5eb35e']); break;
    case 'rock': drawRock(ctx, 26, 18, '#77838a', '#586269', '#9aa8ad', p.seed); break;
    case 'pine': drawPine(ctx, sw, false, false); break;
    case 'pine_snow': drawPine(ctx, sw, true, false); break;
    case 'pine_dark': drawPine(ctx, sw, false, true); break;
    case 'ice_spike': drawIceSpike(ctx, sw, 1); break;
    case 'dead_tree': drawDeadTree(ctx, sw, false); break;
    case 'dead_tree2': drawDeadTree(ctx, sw, true); break;
    // Désert
    case 'cactus': drawCactus(ctx, sw, p.seed); break;
    case 'palm': drawPalm(ctx, sw, p.seed); break;
    case 'sandstone_arch': drawSandstoneArch(ctx, sw, time); break;
    case 'sandstone_spire': drawSandstoneSpire(ctx, p.seed); break;
    case 'desert_rock': drawDesertRock(ctx, p.seed); break;
    case 'snow_rock': drawRock(ctx, 26, 18, '#9fb3cc', '#6e86a6', '#ffffff', p.seed); break;
    case 'basalt_spire': drawBasalt(ctx, sw, time); break;
    case 'lavarock': drawLavaRock(ctx, p.seed, time); break;
    case 'rock_spire': drawRockSpire(ctx, p.seed); break;
    case 'boulder_big': drawRock(ctx, 44, 32, '#7b8492', '#525b69', '#a7b0bc', p.seed); break;
    case 'gold_pillar': drawGoldPillar(ctx, time, p.seed); break;
    case 'celestial_tree': drawCelestialTree(ctx, sw, time); break;
    case 'marble_arch': drawMarbleArch(ctx, time); break;
    // premier plan
    case 'grass': drawGrass(ctx, sw, '#6fbf58', '#a8ec74', 5, 18); break;
    case 'flower': drawFlower(ctx, sw, '#ff8fb0', '#ffe27a'); break;
    case 'mushroom': drawMushroom(ctx, '#e2574a', '#fff0dc', true); break;
    case 'fern': drawFern(ctx, sw, '#4f9a4a'); break;
    case 'rock_small': drawRock(ctx, 14, 10, '#7a8790', '#5a656c', '#a8b4ba', p.seed); break;
    case 'snow_grass': drawGrass(ctx, sw, '#cfe2f5', '#ffffff', 4, 15); break;
    case 'snow_rock': drawRock(ctx, 15, 10, '#e8f2ff', '#9fb7d4', '#ffffff', p.seed); break;
    case 'frozen_bush': drawFrozenBush(ctx, sw); break;
    case 'ice_shard': drawSmallShard(ctx, '#c9efff'); break;
    case 'charred_bush': drawCharredBush(ctx, sw, time, false); break;
    case 'ember_rock': drawCharredBush(ctx, sw, time, true); break;
    case 'bone': drawBone(ctx, p.seed); break;
    case 'vent': drawVent(ctx, time, p.seed); break;
    case 'alpine_grass': drawGrass(ctx, sw, '#8ea0a8', '#e8f1f8', 4, 16); break;
    case 'flower_blue': drawFlower(ctx, sw, '#7fb4ff', '#fff0a0'); break;
    case 'snow_patch': ellipse(ctx, 0, -2, 20, 5); ctx.fillStyle = 'rgba(245,251,255,0.9)'; ctx.fill(); break;
    case 'sand_grass': drawGrass(ctx, sw, '#c98a3a', '#ffe39a', 5, 16); break;
    case 'sand_rock': drawRock(ctx, 15, 10, '#e0aa5c', '#a56b32', '#ffe0a0', p.seed); break;
    case 'desert_flower': drawFlower(ctx, sw, '#ff9a5a', '#fff0c0'); break;
    case 'dry_bush': drawDryBush(ctx, sw); break;
    case 'skull_bone': drawSkullBone(ctx, p.seed); break;
    case 'gold_flower': drawFlower(ctx, sw, '#ffe07a', '#ffffff'); break;
    case 'marble_rock': drawRock(ctx, 15, 11, '#f0e6ff', '#b8a4d8', '#fff8e0', p.seed); break;
    case 'gold_grass': drawGrass(ctx, sw, '#d9b65a', '#fff0b0', 4, 17); break;
    default: break;
  }
  ctx.restore();
}

function drawTree(ctx, sw, trunk, cols, k) {
  // tronc
  ctx.fillStyle = trunk;
  ctx.beginPath();
  ctx.moveTo(-11, 0); ctx.quadraticCurveTo(-7, -45, -6, -112);
  ctx.lineTo(7, -112); ctx.quadraticCurveTo(7, -45, 12, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.moveTo(2, 0); ctx.quadraticCurveTo(3, -50, 4, -112); ctx.lineTo(7, -112); ctx.quadraticCurveTo(7, -45, 12, 0); ctx.fill();
  // branches
  ctx.strokeStyle = trunk; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -84); ctx.quadraticCurveTo(-22, -100, -34, -124); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, -90); ctx.quadraticCurveTo(22, -102, 32, -128); ctx.stroke();
  // feuillage
  ctx.save();
  ctx.translate(0, -118); ctx.rotate(sw * 0.045);
  const blobs = [
    [-34, -10, 36, cols[0]], [32, -12, 38, cols[0]], [0, -44, 46, cols[0]],
    [-22, -36, 36, cols[1]], [24, -40, 34, cols[1]], [0, -60, 34, cols[1]],
    [-12, -50, 22, cols[2]], [16, -20, 24, cols[2]], [-26, -18, 18, cols[2]],
    [-18, -56, 12, cols[3]], [14, -46, 10, cols[3]], [28, -6, 8, cols[3]],
  ];
  for (const [bx, by, br, c] of blobs) { ctx.fillStyle = c; circle(ctx, bx, by, br); ctx.fill(); }
  ctx.restore();
  // racines
  ctx.strokeStyle = trunk; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-8, -2); ctx.quadraticCurveTo(-20, 2, -26, 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -2); ctx.quadraticCurveTo(20, 2, 26, 6); ctx.stroke();
}

function drawBirch(ctx, sw) {
  const trunk = '#ddd6c4';
  ctx.fillStyle = trunk;
  ctx.beginPath();
  ctx.moveTo(-7, 0); ctx.quadraticCurveTo(-4, -80, -3, -165); ctx.lineTo(4, -165); ctx.quadraticCurveTo(4, -80, 8, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5b5346';
  for (let i = 0; i < 6; i++) { rr(ctx, -6 + (i % 2) * 3, -24 - i * 22, 6, 3, 1.5); ctx.fill(); }
  ctx.save(); ctx.translate(0, -170); ctx.rotate(sw * 0.05);
  for (const [bx, by, br] of [[0, -34, 34], [-22, -6, 30], [22, -8, 28], [0, 4, 28], [-12, 22, 22], [16, 24, 20]]) {
    ctx.fillStyle = '#3f7a46'; circle(ctx, bx, by, br); ctx.fill();
  }
  for (const [bx, by, br] of [[-8, -42, 22], [12, -14, 18], [-14, 8, 14]]) {
    ctx.fillStyle = '#6aa658'; circle(ctx, bx, by, br); ctx.fill();
  }
  for (const [bx, by, br] of [[-4, -50, 10], [14, -22, 8]]) { ctx.fillStyle = '#9cc96e'; circle(ctx, bx, by, br); ctx.fill(); }
  ctx.restore();
}

function drawAncient(ctx, sw, time) {
  // tronc massif
  ctx.fillStyle = '#4b3324';
  ctx.beginPath();
  ctx.moveTo(-24, 0); ctx.quadraticCurveTo(-16, -70, -14, -150); ctx.lineTo(15, -150);
  ctx.quadraticCurveTo(17, -70, 26, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath(); ctx.moveTo(4, 0); ctx.quadraticCurveTo(6, -70, 8, -150); ctx.lineTo(15, -150); ctx.quadraticCurveTo(17, -70, 26, 0); ctx.fill();
  // racines
  ctx.strokeStyle = '#4b3324'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-16, -4); ctx.quadraticCurveTo(-36, 4, -46, 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(16, -4); ctx.quadraticCurveTo(36, 4, 48, 8); ctx.stroke();
  // creux lumineux
  ctx.fillStyle = '#d9ff9a'; ctx.globalAlpha = 0.8; ellipse(ctx, 0, -84, 7, 13); ctx.fill(); ctx.globalAlpha = 1;
  // branches
  ctx.strokeStyle = '#4b3324'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(-10, -120); ctx.quadraticCurveTo(-44, -140, -66, -176); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -126); ctx.quadraticCurveTo(46, -142, 68, -184); ctx.stroke();
  // houppier
  ctx.save(); ctx.translate(0, -168); ctx.rotate(sw * 0.035);
  const cols = ['#1f5134', '#2c6d42', '#3e8a4c', '#5aa858', '#8ad06a'];
  const blobs = [
    [-58, -12, 46, 0], [56, -16, 48, 0], [0, -62, 62, 0],
    [-34, -52, 46, 1], [36, -56, 44, 1], [0, -4, 44, 1],
    [-42, -30, 30, 2], [42, -34, 28, 2], [0, -76, 36, 2],
    [-20, -64, 18, 3], [22, -50, 16, 3], [-50, 2, 14, 3], [48, -2, 13, 3],
  ];
  for (const [bx, by, br, ci] of blobs) { ctx.fillStyle = cols[ci]; circle(ctx, bx, by, br); ctx.fill(); }
  // lucioles
  for (let i = 0; i < 5; i++) {
    const a = time * 0.8 + i * 1.3;
    ctx.fillStyle = 'rgba(220,255,150,0.8)';
    circle(ctx, Math.cos(a) * (55 + i * 8), -40 + Math.sin(a * 1.3) * 34, 2.2); ctx.fill();
  }
  ctx.restore();
  // champignons luisants
  for (const mx of [-30, 34]) {
    ctx.fillStyle = '#e8f2d8'; ctx.fillRect(mx - 2, -12, 4, 10);
    ctx.fillStyle = '#9be86a'; ctx.beginPath(); ctx.ellipse(mx, -13, 8, 5, 0, Math.PI, 0); ctx.fill();
  }
}

function drawBush(ctx, x, y, s, cols) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const [bx, by, br, c] of [[-16, -14, 17, cols[0]], [15, -12, 18, cols[0]], [0, -25, 21, cols[1]], [-9, -30, 14, cols[2]], [12, -24, 13, cols[2]]]) {
    ctx.fillStyle = c; circle(ctx, bx, by, br); ctx.fill();
  }
  ctx.restore();
}

function drawRock(ctx, rx, ry, c1, c2, c3, seed) {
  ctx.fillStyle = c2;
  poly(ctx, [[-rx, 0], [-rx * 0.85, -ry * 0.9], [-rx * 0.2, -ry * 1.25], [rx * 0.55, -ry * 1.05], [rx, -ry * 0.25], [rx * 0.8, 0]]); ctx.fill();
  ctx.fillStyle = c1;
  poly(ctx, [[-rx * 0.8, -ry * 0.3], [-rx * 0.65, -ry * 0.95], [-rx * 0.1, -ry * 1.18], [rx * 0.45, -ry * 0.95], [rx * 0.55, -ry * 0.35], [-rx * 0.1, -ry * 0.15]]); ctx.fill();
  ctx.fillStyle = c3; ctx.globalAlpha = 0.65;
  poly(ctx, [[-rx * 0.5, -ry * 0.85], [-rx * 0.1, -ry * 1.12], [rx * 0.3, -ry * 0.92], [-rx * 0.15, -ry * 0.7]]); ctx.fill();
  ctx.globalAlpha = 1;
}

function drawPine(ctx, sw, snow, dark) {
  ctx.fillStyle = dark ? '#3a2b26' : '#5a3d2a';
  ctx.fillRect(-5, -28, 10, 28);
  ctx.save(); ctx.translate(0, 0); ctx.rotate(sw * 0.03);
  const cols = dark ? ['#153a32', '#1c4a3e', '#245a4a'] : ['#1e5a3e', '#2a7248', '#3a8c55'];
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const y = -18 - i * 34;
    const w = 46 - i * 8;
    ctx.fillStyle = cols[i % 3];
    poly(ctx, [[-w, y], [0, y - 60 + i * 4], [w, y]]); ctx.fill();
    if (snow) {
      ctx.fillStyle = 'rgba(248,252,255,0.95)';
      poly(ctx, [[-w * 0.72, y - 4], [0, y - 60 + i * 4], [w * 0.72, y - 4], [w * 0.3, y - 12], [0, y - 2], [-w * 0.3, y - 12]]); ctx.fill();
    }
  }
  ctx.restore();
}

function drawIceSpike(ctx, sw, k) {
  ctx.save(); ctx.rotate(sw * 0.02);
  for (const [x, w, h, a] of [[-14, 18, 58, 0.8], [8, 22, 84, 0.9], [24, 14, 46, 0.75]]) {
    const g = ctx.createLinearGradient(x, 0, x, -h);
    g.addColorStop(0, `rgba(120,170,220,${a})`);
    g.addColorStop(1, `rgba(240,250,255,${a})`);
    ctx.fillStyle = g;
    poly(ctx, [[x - w / 2, 0], [x - w * 0.15, -h * 0.8], [x + w * 0.1, -h], [x + w / 2, 0]]); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x - w * 0.1, -4); ctx.lineTo(x - w * 0.05, -h * 0.7); ctx.stroke();
  }
  ctx.restore();
}

function drawDeadTree(ctx, sw, ember) {
  const col = ember ? '#2a1b1d' : '#5a4a42';
  ctx.strokeStyle = col; ctx.lineCap = 'round';
  ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-8, -50, 3, -100); ctx.stroke();
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -62); ctx.quadraticCurveTo(-24, -78, -34, -112); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1, -80); ctx.quadraticCurveTo(24, -94, 36, -124); ctx.stroke();
  ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-24, -88); ctx.lineTo(-42, -90); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(24, -102); ctx.lineTo(20, -130); ctx.stroke();
  if (ember) {
    ctx.fillStyle = '#ff8a3d';
    for (const [x, y] of [[3, -100], [-34, -112], [36, -124], [20, -130]]) { circle(ctx, x, y, 2.4); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,120,50,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-3, -20); ctx.lineTo(2, -44); ctx.lineTo(-1, -66); ctx.stroke();
  }
}

// ─────────────────────────── DÉCOR DU DÉSERT ───────────────────────────
function drawCactus(ctx, sw, seed) {
  const g = ctx.createLinearGradient(-14, 0, 16, 0);
  g.addColorStop(0, '#2f6a3c'); g.addColorStop(0.5, '#4f9a52'); g.addColorStop(1, '#2c5e38');
  const h = 72 + seed * 26;
  // tronc
  ctx.fillStyle = g;
  rr(ctx, -10, -h, 20, h, 10); ctx.fill();
  // bras
  ctx.save(); ctx.translate(-10, -h * 0.62); ctx.rotate(Math.sin(sw * 0.5) * 0.02);
  rr(ctx, -22, 0, 22, 11, 5); ctx.fill();
  rr(ctx, -24, -26, 12, 36, 6); ctx.fill();
  ctx.restore();
  ctx.save(); ctx.translate(10, -h * 0.48); ctx.rotate(-Math.sin(sw * 0.5) * 0.02);
  rr(ctx, 0, 0, 22, 11, 5); ctx.fill();
  rr(ctx, 12, -22, 12, 32, 6); ctx.fill();
  ctx.restore();
  // côtes
  ctx.strokeStyle = 'rgba(20,50,30,0.35)'; ctx.lineWidth = 1.6;
  for (const fx of [-4, 0, 4]) { ctx.beginPath(); ctx.moveTo(fx, -h + 8); ctx.lineTo(fx, -4); ctx.stroke(); }
  // fleur
  ctx.fillStyle = '#ff8fb0';
  circle(ctx, 0, -h - 2, 4); ctx.fill();
  ctx.fillStyle = '#ffe27a';
  circle(ctx, 0, -h - 2, 1.8); ctx.fill();
}

function drawPalm(ctx, sw, seed) {
  // tronc courbé
  const lean = (seed - 0.5) * 34;
  ctx.strokeStyle = '#8a5a2e'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(lean * 0.4, -70, lean, -150); ctx.stroke();
  ctx.strokeStyle = '#6b4420'; ctx.lineWidth = 3;
  for (let i = 1; i <= 6; i++) {
    const t = i / 7;
    const px = lean * t * t, py = -150 * t;
    ctx.beginPath(); ctx.moveTo(px - 6, py); ctx.lineTo(px + 6, py - 2); ctx.stroke();
  }
  // palmes
  ctx.save(); ctx.translate(lean, -152); ctx.rotate(sw * 0.06);
  const cols = ['#2f7a3e', '#3f964a', '#58b25a'];
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI * 0.95 + (i / 6) * Math.PI * 0.9 + Math.sin(i * 2.1 + seed * 6) * 0.12;
    const len = 62 + (i % 2) * 16;
    const ex = Math.cos(a) * len, ey = Math.sin(a) * len * 0.72 + 10;
    ctx.fillStyle = cols[i % 3];
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(Math.cos(a) * len * 0.5, Math.sin(a) * len * 0.3 - 16, ex, ey);
    ctx.quadraticCurveTo(Math.cos(a) * len * 0.55, Math.sin(a) * len * 0.45 + 8, 0, 4);
    ctx.closePath(); ctx.fill();
  }
  // noix de coco
  ctx.fillStyle = '#5a3a1c';
  circle(ctx, -5, 4, 5); ctx.fill(); circle(ctx, 6, 5, 4.4); ctx.fill();
  ctx.restore();
}

function drawSandstoneSpire(ctx, seed) {
  const h = 92 + seed * 60;
  const layers = ['#a55b28', '#c97a36', '#e09a4c', '#f0b968'];
  const steps = 4;
  for (let i = 0; i < steps; i++) {
    const t = i / steps;
    const w = 30 - t * 18;
    const sx = (hash(seed * 9.1 + i * 3.3) - 0.5) * 12;
    ctx.fillStyle = layers[(i + Math.floor(seed * 4)) % layers.length];
    rr(ctx, sx - w / 2, -h * ((i + 1) / steps), w, h / steps + 4, 5); ctx.fill();
  }
  // chapeau de grès
  ctx.fillStyle = '#c97a36';
  rr(ctx, -15, -h - 10, 30, 12, 4); ctx.fill();
  // ombre portée
  ctx.fillStyle = 'rgba(80,40,14,0.22)';
  rr(ctx, 2, -h * 0.7, 12, h * 0.7, 4); ctx.fill();
}

function drawSandstoneArch(ctx, sw, time) {
  const g = ctx.createLinearGradient(0, 0, 0, -170);
  g.addColorStop(0, '#9a5226'); g.addColorStop(0.5, '#cf7f38'); g.addColorStop(1, '#f0b764');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-92, 0); ctx.lineTo(-80, -120);
  ctx.quadraticCurveTo(-62, -168, 0, -176);
  ctx.quadraticCurveTo(62, -168, 80, -120);
  ctx.lineTo(92, 0); ctx.lineTo(62, 0); ctx.lineTo(54, -112);
  ctx.quadraticCurveTo(40, -142, 0, -146);
  ctx.quadraticCurveTo(-40, -142, -54, -112);
  ctx.lineTo(-62, 0); ctx.closePath(); ctx.fill();
  // strates
  ctx.strokeStyle = 'rgba(120,60,24,0.35)'; ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const y = -24 - i * 26;
    ctx.beginPath(); ctx.moveTo(-86 + i * 3, y); ctx.lineTo(-64 + i * 2, y + 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(86 - i * 3, y); ctx.lineTo(64 - i * 2, y + 4); ctx.stroke();
  }
  // lumière dorée sous l'arche
  const gl = ctx.createRadialGradient(0, -70, 4, 0, -70, 80);
  gl.addColorStop(0, `rgba(255,224,150,${0.16 + 0.05 * Math.sin(time * 1.2)})`); gl.addColorStop(1, 'rgba(255,224,150,0)');
  ctx.fillStyle = gl; ellipse(ctx, 0, -76, 56, 62); ctx.fill();
}

function drawDesertRock(ctx, seed) {
  ctx.fillStyle = '#9a5c2c';
  poly(ctx, [[-26, 0], [-22, -16], [-8, -28], [12, -24], [26, -10], [24, 0]]); ctx.fill();
  ctx.fillStyle = '#c98340';
  poly(ctx, [[-19, -4], [-15, -16], [-4, -24], [10, -20], [16, -8], [2, -2]]); ctx.fill();
  ctx.fillStyle = '#e8b264'; ctx.globalAlpha = 0.65;
  poly(ctx, [[-12, -14], [-5, -21], [5, -19], [-2, -12]]); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(110,58,24,0.4)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-14, -9); ctx.lineTo(12, -7); ctx.stroke();
}

function drawDryBush(ctx, sw) {
  ctx.strokeStyle = '#8a6a36'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(i * 6, -10, i * 13 + sw * 2, -20 + Math.abs(i) * 3);
    ctx.stroke();
  }
  ctx.fillStyle = '#c99a4a';
  for (let i = -1; i <= 1; i++) { circle(ctx, i * 8 + sw * 2, -18, 1.8); ctx.fill(); }
}

function drawSkullBone(ctx, seed) {
  ctx.strokeStyle = '#efe4c8'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-14, -2); ctx.lineTo(14, -7); ctx.stroke();
  ctx.fillStyle = '#f5ecd4';
  ellipse(ctx, 16, -9, 9, 7); ctx.fill();
  ctx.fillStyle = '#4a3a28';
  circle(ctx, 13, -10, 2); ctx.fill(); circle(ctx, 19, -9, 1.8); ctx.fill();
  ctx.strokeStyle = '#b8a888'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(21, -14); ctx.lineTo(24, -20); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(16, -15); ctx.lineTo(17, -21); ctx.stroke();
}

function drawBasalt(ctx, sw, time) {
  const g = ctx.createLinearGradient(0, 0, 0, -190);
  g.addColorStop(0, '#241318'); g.addColorStop(1, '#4a2b30');
  ctx.fillStyle = g;
  poly(ctx, [[-26, 0], [-20, -110], [-10, -178], [4, -196], [16, -160], [24, -90], [26, 0]]); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  poly(ctx, [[2, 0], [2, -110], [6, -190], [16, -160], [24, -90], [26, 0]]); ctx.fill();
  ctx.strokeStyle = `rgba(255,${110 + Math.floor(Math.sin(time * 2 + sw) * 30)},50,0.75)`; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-8, -30); ctx.lineTo(2, -62); ctx.lineTo(-4, -92); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -110); ctx.lineTo(0, -140); ctx.stroke();
}

function drawLavaRock(ctx, seed, time) {
  ctx.fillStyle = '#2b181c';
  poly(ctx, [[-28, 0], [-24, -24], [-8, -36], [14, -32], [28, -14], [26, 0]]); ctx.fill();
  ctx.fillStyle = '#3e2226';
  poly(ctx, [[-20, -6], [-16, -24], [-2, -32], [10, -26], [16, -10], [0, -4]]); ctx.fill();
  ctx.strokeStyle = `rgba(255,120,50,${0.6 + 0.3 * Math.sin(time * 3 + seed * 9)})`; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-12, -10); ctx.lineTo(-2, -20); ctx.lineTo(8, -14); ctx.lineTo(16, -22); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-2, -20); ctx.lineTo(0, -30); ctx.stroke();
}

function drawRockSpire(ctx, seed) {
  ctx.fillStyle = '#4c5563';
  poly(ctx, [[-24, 0], [-18, -70], [-6, -140], [6, -118], [16, -180], [24, -80], [28, 0]]); ctx.fill();
  ctx.fillStyle = '#6b7584';
  poly(ctx, [[-16, -10], [-12, -62], [-4, -124], [2, -96], [8, -130], [16, -70], [18, -8]]); ctx.fill();
  ctx.fillStyle = 'rgba(240,247,255,0.85)';
  poly(ctx, [[-6, -140], [6, -118], [-2, -112], [-10, -120]]); ctx.fill();
  poly(ctx, [[16, -180], [24, -132], [12, -122]]); ctx.fill();
}

function drawGoldPillar(ctx, time, seed) {
  const gl = 0.4 + 0.25 * Math.sin(time * 1.6 + seed * 9);
  ctx.save();
  glow(ctx, 'rgba(255,220,140,0.8)', 14);
  ctx.fillStyle = '#efe4ff'; rr(ctx, -12, -4, 24, 10, 3); ctx.fill();
  ctx.restore();
  const g = ctx.createLinearGradient(-11, 0, 11, 0);
  g.addColorStop(0, '#cbb8e8'); g.addColorStop(0.5, '#fff8ea'); g.addColorStop(1, '#b39cd8');
  ctx.fillStyle = g; ctx.fillRect(-11, -148, 22, 146);
  ctx.strokeStyle = 'rgba(150,120,200,0.35)'; ctx.lineWidth = 1.5;
  for (const fx of [-5, 0, 5]) { ctx.beginPath(); ctx.moveTo(fx, -142); ctx.lineTo(fx, -8); ctx.stroke(); }
  ctx.fillStyle = '#ffdf8f'; rr(ctx, -17, -160, 34, 12, 3); ctx.fill();
  rr(ctx, -15, -168, 30, 8, 2); ctx.fill();
  ctx.fillStyle = '#fff3c8'; ctx.fillRect(-3, -184, 6, 16);
  ctx.fillStyle = `rgba(255,224,140,${0.5 + gl * 0.5})`;
  star(ctx, 0, -190, 8, 4, 0.35, time * 0.5); ctx.fill();
}

function drawCelestialTree(ctx, sw, time) {
  ctx.fillStyle = '#f4ead4';
  ctx.beginPath(); ctx.moveTo(-10, 0); ctx.quadraticCurveTo(-4, -60, -5, -128); ctx.lineTo(6, -128); ctx.quadraticCurveTo(5, -60, 11, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(180,150,210,0.4)';
  ctx.beginPath(); ctx.moveTo(2, 0); ctx.quadraticCurveTo(3, -60, 4, -128); ctx.lineTo(6, -128); ctx.quadraticCurveTo(5, -60, 11, 0); ctx.fill();
  ctx.save(); ctx.translate(0, -140); ctx.rotate(sw * 0.04);
  const cols = ['#b06ad6', '#e287c8', '#ffb98a', '#ffe08a', '#fff3c8'];
  const blobs = [[-34, -8, 34, 0], [34, -10, 36, 0], [0, -42, 44, 0], [-20, -34, 32, 1], [24, -36, 30, 1], [0, -58, 30, 2], [-12, -48, 18, 3], [14, -18, 20, 2], [24, -58, 10, 4], [-26, -52, 9, 4]];
  for (const [bx, by, br, ci] of blobs) { ctx.fillStyle = cols[ci]; circle(ctx, bx, by, br); ctx.fill(); }
  for (let i = 0; i < 4; i++) {
    const a = time * 0.7 + i * 1.6;
    ctx.fillStyle = 'rgba(255,245,200,0.9)';
    star(ctx, Math.cos(a) * (40 + i * 6), -20 + Math.sin(a * 1.4) * 30, 3.2, 4, 0.3, a * 2); ctx.fill();
  }
  ctx.restore();
}

function drawMarbleArch(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, -160);
  g.addColorStop(0, '#c9b6e6'); g.addColorStop(1, '#fff9ee');
  ctx.fillStyle = g;
  ctx.fillRect(-52, -124, 18, 124); ctx.fillRect(34, -124, 18, 124);
  ctx.beginPath(); ctx.arc(0, -124, 52, Math.PI, 0); ctx.arc(0, -124, 34, 0, Math.PI, true); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffdf8f';
  ctx.fillRect(-56, -8, 26, 8); ctx.fillRect(30, -8, 26, 8);
  ctx.beginPath(); ctx.arc(0, -124, 55, Math.PI, Math.PI * 1.25); ctx.arc(0, -124, 51, Math.PI * 1.25, Math.PI, true); ctx.fill();
  ctx.fillStyle = 'rgba(255,240,180,0.85)';
  star(ctx, 0, -142, 8, 4, 0.3, time * 0.4); ctx.fill();
}

function drawGrass(ctx, sw, c1, c2, n, h) {
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * 4.5;
    const hh = h * (0.6 + hash(i * 3.7 + x) * 0.6);
    ctx.strokeStyle = i % 2 ? c1 : c2; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.quadraticCurveTo(x + sw * 3, -hh * 0.6, x + (i - n / 2) * 2 + sw * 6, -hh); ctx.stroke();
  }
}

function drawFlower(ctx, sw, c1, c2) {
  ctx.strokeStyle = '#4f9a4a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(sw * 3, -10, sw * 5, -20); ctx.stroke();
  const fx = sw * 5, fy = -21;
  ctx.fillStyle = c1;
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; circle(ctx, fx + Math.cos(a) * 4.5, fy + Math.sin(a) * 4.5, 3.4); ctx.fill(); }
  ctx.fillStyle = c2; circle(ctx, fx, fy, 3); ctx.fill();
}

function drawMushroom(ctx, cap, stem, glowIt) {
  ctx.fillStyle = stem; rr(ctx, -3, -12, 6, 12, 2); ctx.fill();
  ctx.fillStyle = cap;
  ctx.beginPath(); ctx.ellipse(0, -12, 11, 8, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#fff6e6';
  circle(ctx, -4, -15, 1.8); ctx.fill(); circle(ctx, 4, -16, 1.4); ctx.fill(); circle(ctx, 0, -11, 1.2); ctx.fill();
}

function drawFern(ctx, sw, c) {
  ctx.strokeStyle = c; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(i * 9, -14, i * 15 + sw * 4, -8 - Math.abs(i) * -3); ctx.stroke();
  }
}

function drawFrozenBush(ctx, sw) {
  ctx.strokeStyle = '#8fb6dc'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(i * 7 + sw * 2, -12, i * 12, -22 + Math.abs(i) * 4); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = -1; i <= 1; i++) { circle(ctx, i * 6, -24, 2.4); ctx.fill(); }
}

function drawSmallShard(ctx, c) {
  ctx.fillStyle = c; ctx.globalAlpha = 0.85;
  poly(ctx, [[-7, 0], [-3, -22], [1, -28], [6, -12], [7, 0]]); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-1, -4); ctx.lineTo(0, -22); ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawCharredBush(ctx, sw, time, emberRock) {
  if (emberRock) {
    ctx.fillStyle = '#2b181c';
    poly(ctx, [[-16, 0], [-13, -13], [0, -20], [14, -14], [17, 0]]); ctx.fill();
    ctx.strokeStyle = `rgba(255,120,50,${0.6 + 0.3 * Math.sin(time * 3 + sw)})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-8, -6); ctx.lineTo(0, -13); ctx.lineTo(8, -7); ctx.stroke();
  } else {
    ctx.strokeStyle = '#3a2226'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(i * 6, -10, i * 10 + sw * 2, -18 + Math.abs(i) * 3); ctx.stroke();
    }
    ctx.fillStyle = `rgba(255,130,60,${0.5 + 0.4 * Math.sin(time * 2.5 + sw)})`;
    circle(ctx, 0, -19, 1.8); ctx.fill();
  }
}

function drawBone(ctx, seed) {
  ctx.strokeStyle = '#e8e0d0'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-12, -3); ctx.lineTo(10, -8); ctx.stroke();
  ctx.fillStyle = '#f2ebdc'; circle(ctx, -13, -4, 3.4); ctx.fill(); circle(ctx, 11, -9, 3.2); ctx.fill();
}

function drawVent(ctx, time, seed) {
  ctx.fillStyle = '#1c1014'; ellipse(ctx, 0, -2, 13, 4.5); ctx.fill();
  ctx.fillStyle = 'rgba(255,140,60,0.85)'; ellipse(ctx, 0, -2, 7, 2.4); ctx.fill();
  for (let i = 0; i < 3; i++) {
    const t = (time * 0.45 + i * 0.33 + seed) % 1;
    ctx.fillStyle = `rgba(255,${150 + i * 20},80,${(1 - t) * 0.55})`;
    circle(ctx, Math.sin(t * 5 + i) * 8, -8 - t * 34, 2 + t * 3.5); ctx.fill();
  }
}

// ─────────────────────────── STRUCTURES ───────────────────────────
export function drawStructuresBack(ctx, view, time, game) {
  // Villages : maisons + panneau
  for (const v of VILLAGES) {
    if (v.x + 520 < view.x0 || v.x - 520 > view.x1) continue;
    drawHouse(ctx, v.x - 170, 0, v.region, 1, time);
    drawHouse(ctx, v.x + 360, 0, v.region, 2, time);
    drawSignpost(ctx, v.x + 185, v.name, time);
    drawWell(ctx, v.x - 60, v.region);
  }
  // Arènes : colonnes, bannières, braseros
  for (const a of ARENAS) {
    if (a.x + a.hw + 200 < view.x0 || a.x - a.hw - 200 > view.x1) continue;
    const gy = groundY(a.x);
    const boss = game.bossDefeated.has(a.id);
    drawArenaDecor(ctx, a, gy, time, boss);
  }
  // Portail céleste au sommet du Mont Émeraude (Forêt)
  if (PORTAL_X + 900 > view.x0 && PORTAL_X - 900 < view.x1) {
    drawPortal(ctx, PORTAL_X, game.gateOpen(), game, time);
  }
  // Portails des donjons régionaux
  for (const pt of PORTALS) {
    if (pt.x + 260 < view.x0 || pt.x - 260 > view.x1) continue;
    drawDungeonPortal(ctx, pt.x, pt.dungeon.accent, pt.name, time, false);
  }
  // Demeure de GOD : colonnade, arches et portail de retour
  if (view.x1 > REALM_X0 - 400 && view.x0 < REALM_X1 + 400) {
    drawRealmDecor(ctx, view, time, game);
  }
  // Donjons : portail de sortie vers PHYSICIA
  if (view.x1 > DUNGEONS[0].x0 - 100) {
    for (const d of DUNGEONS) {
      if (d.x1 < view.x0 || d.x0 > view.x1) continue;
      const idx = 6 + DUNGEONS.indexOf(d);
      drawDungeonPortal(ctx, d.exitX, REGIONS[idx].accent, 'SORTIE', time, true);
    }
  }
}

// Passerelle de pierre ouvrant sur un donjon (ou sortie de donjon)
function drawDungeonPortal(ctx, gx, accent, label, time, exit = false) {
  const gy = groundY(gx);
  ctx.save();
  ctx.translate(gx, gy);
  // halo coloré
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const hg = ctx.createRadialGradient(0, -120, 10, 0, -120, 190);
  hg.addColorStop(0, rgba(accent, 0.34)); hg.addColorStop(1, rgba(accent, 0));
  ctx.fillStyle = hg; ctx.fillRect(-210, -330, 420, 360);
  ctx.restore();
  // marches
  ctx.fillStyle = '#3b3348'; rr(ctx, -74, -10, 148, 12, 3); ctx.fill();
  ctx.fillStyle = '#6d6280'; rr(ctx, -62, -19, 124, 11, 3); ctx.fill();
  // piliers de pierre
  const pg = ctx.createLinearGradient(-56, 0, 56, 0);
  pg.addColorStop(0, '#2d2738'); pg.addColorStop(0.5, '#736a86'); pg.addColorStop(1, '#241f30');
  for (const sx of [-1, 1]) {
    ctx.fillStyle = pg; rr(ctx, sx * 46 - 13, -176, 26, 160, 4); ctx.fill();
    ctx.fillStyle = accent; rr(ctx, sx * 46 - 17, -188, 34, 12, 3); ctx.fill();
    ctx.globalAlpha = 0.65; rr(ctx, sx * 46 - 16, -28, 32, 12, 3); ctx.fill(); ctx.globalAlpha = 1;
    // rune lumineuse
    const pulse = 0.55 + 0.45 * Math.sin(time * 2.2 + sx + gx * 0.01);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = rgba(accent, 0.45 + 0.4 * pulse);
    star(ctx, sx * 46, -110, 8, 4, 0.35, time * 0.5); ctx.fill();
    ctx.restore();
  }
  // arche
  ctx.strokeStyle = pg; ctx.lineWidth = 18; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.ellipse(0, -176, 46, 34, 0, Math.PI, 0); ctx.stroke();
  // vortex du portail
  const vg = ctx.createLinearGradient(0, -170, 0, -16);
  vg.addColorStop(0, rgba(accent, 0.85)); vg.addColorStop(0.55, 'rgba(30,22,48,0.92)'); vg.addColorStop(1, 'rgba(10,8,18,0.96)');
  ctx.fillStyle = vg;
  ctx.beginPath();
  ctx.moveTo(-34, -16); ctx.lineTo(-34, -168);
  ctx.quadraticCurveTo(0, -208, 34, -168);
  ctx.lineTo(34, -16); ctx.closePath(); ctx.fill();
  // spirale animée
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = rgba(accent, 0.5); ctx.lineWidth = 2.2;
  for (let k = 0; k < 3; k++) {
    const t = (time * 0.55 + k / 3) % 1;
    ctx.globalAlpha = (1 - t) * 0.8;
    ctx.beginPath();
    ctx.ellipse(0, -92, 8 + t * 24, 16 + t * 62, 0, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
  // écriteau
  ctx.fillStyle = '#1a1424'; rr(ctx, -66, -226, 132, 24, 6); ctx.fill();
  ctx.strokeStyle = rgba(accent, 0.65); ctx.lineWidth = 1.5; rr(ctx, -66, -226, 132, 24, 6); ctx.stroke();
  ctx.fillStyle = '#fff1cf'; ctx.font = 'bold 10.5px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(label.length > 21 ? label.slice(0, 20) + '…' : label, 0, -210);
  if (exit) {
    ctx.fillStyle = rgba(accent, 0.85); ctx.font = 'bold 9px system-ui, sans-serif';
    ctx.fillText('PORTAIL DE SORTIE', 0, -238);
  }
  ctx.restore();
}

function drawRealmDecor(ctx, view, time, game) {
  const gy = groundY((REALM_X0 + REALM_X1) / 2);
  // arches célestes en arrière-plan
  for (const ax of [71560, 72520, 74480, 75360]) {
    if (ax + 260 < view.x0 || ax - 260 > view.x1) continue;
    ctx.save();
    ctx.translate(ax, gy);
    const g = ctx.createLinearGradient(0, -420, 0, 0);
    g.addColorStop(0, 'rgba(255,244,214,0.85)'); g.addColorStop(0.6, 'rgba(199,176,240,0.7)'); g.addColorStop(1, 'rgba(120,92,180,0.55)');
    ctx.fillStyle = g;
    ctx.fillRect(-92, -330, 26, 330); ctx.fillRect(66, -330, 26, 330);
    ctx.beginPath(); ctx.arc(0, -330, 92, Math.PI, 0); ctx.arc(0, -330, 66, 0, Math.PI, true); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe6a8';
    star(ctx, 0, -346, 16, 4, 0.35, time * 0.25); ctx.fill();
    ctx.fillStyle = 'rgba(255,238,190,0.85)';
    ctx.fillRect(-100, -12, 42, 12); ctx.fillRect(58, -12, 42, 12);
    ctx.restore();
  }
  // colonnes dorées
  for (let i = 0; i < 7; i++) {
    const cx = REALM_X0 + 460 + i * 880;
    if (cx < view.x0 - 80 || cx > view.x1 + 80) continue;
    ctx.save(); ctx.translate(cx, groundY(cx));
    const g = ctx.createLinearGradient(-15, 0, 15, 0);
    g.addColorStop(0, '#b9a2e0'); g.addColorStop(0.5, '#fff6e6'); g.addColorStop(1, '#a48ccc');
    ctx.fillStyle = g; ctx.fillRect(-15, -250, 30, 245);
    ctx.fillStyle = '#ffe3a0'; rr(ctx, -22, -266, 44, 16, 4); ctx.fill(); rr(ctx, -22, -18, 44, 18, 4); ctx.fill();
    ctx.fillStyle = `rgba(255,224,140,${0.55 + 0.3 * Math.sin(time * 1.8 + i)})`;
    star(ctx, 0, -292, 9, 4, 0.35, time * 0.4 + i); ctx.fill();
    ctx.restore();
  }
  // Portail de retour vers PHYSICIA
  if (REALM_EXIT_X + 260 > view.x0 && REALM_EXIT_X - 260 < view.x1) {
    const ex = REALM_EXIT_X, ey = groundY(ex);
    ctx.save();
    ctx.translate(ex, ey);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const hg = ctx.createRadialGradient(0, -110, 8, 0, -110, 170);
    hg.addColorStop(0, 'rgba(190,240,255,0.42)'); hg.addColorStop(1, 'rgba(150,210,255,0)');
    ctx.fillStyle = hg; ellipse(ctx, 0, -110, 150, 160); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#e9dcf6'; rr(ctx, -46, -10, 92, 12, 4); ctx.fill();
    ctx.fillStyle = '#b7a6d8'; rr(ctx, -58, -2, 116, 10, 4); ctx.fill();
    const pg = ctx.createLinearGradient(0, -210, 0, 0);
    pg.addColorStop(0, '#fff6e0'); pg.addColorStop(1, '#9f8ad0');
    ctx.strokeStyle = pg; ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.ellipse(0, -112, 32, 96, 0, 0, TAU); ctx.stroke();
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const pg2 = ctx.createLinearGradient(0, -206, 0, -18);
    pg2.addColorStop(0, 'rgba(200,245,255,0.85)'); pg2.addColorStop(0.5, 'rgba(160,170,255,0.55)'); pg2.addColorStop(1, 'rgba(255,225,160,0.8)');
    ctx.fillStyle = pg2; ellipse(ctx, 0, -112, 24, 88); ctx.fill();
    for (let i = 0; i < 5; i++) {
      const t = (time * 0.5 + i * 0.2) % 1;
      ctx.strokeStyle = `rgba(255,255,255,${(1 - t) * 0.6})`; ctx.lineWidth = 2;
      const sx = Math.sin(t * 6 + i * 2) * 16;
      ctx.beginPath(); ctx.moveTo(sx, -24 - t * 160); ctx.lineTo(sx + Math.sin(t * 9 + i) * 6, -40 - t * 160); ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = '#ffe6a8'; ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('Retour', 0, 22);
    ctx.restore();
  }
}

export function drawArenaSeals(ctx, view, time, game) {
  for (const a of ARENAS) {
    if (a.x + a.hw < view.x0 || a.x - a.hw > view.x1) continue;
    const gy = a.y;
    const c = a.region === 0 ? 'rgba(160,240,120,' : a.region === 1 ? 'rgba(150,220,255,' : a.region === 2 ? 'rgba(255,196,96,' : a.region === 3 ? 'rgba(205,225,255,' : 'rgba(255,130,64,';
    ctx.save();
    ctx.strokeStyle = c + '0.35)'; ctx.lineWidth = 4;
    ellipse(ctx, a.x, gy + 4, a.hw * 0.82, 13); ctx.stroke();
    ctx.strokeStyle = c + '0.22)'; ctx.lineWidth = 2;
    ellipse(ctx, a.x, gy + 4, a.hw * 0.6, 8); ctx.stroke();
    ctx.fillStyle = c + '0.3)';
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * TAU + time * 0.15;
      circle(ctx, a.x + Math.cos(ang) * a.hw * 0.71, gy + 4 + Math.sin(ang) * 11, 2.4); ctx.fill();
    }
    ctx.restore();
  }
}

function drawHouse(ctx, x, region, seed, time) {
  const gy = groundY(x);
  ctx.save();
  ctx.translate(x, gy);
  const palettes = [
    { wall: '#e9dfc6', beam: '#6b4a30', roof: '#4a7c46', roof2: '#35603a', door: '#6b452a' }, // Forêt
    { wall: '#cfc0b2', beam: '#5c4a3e', roof: '#eef5ff', roof2: '#b9cde6', door: '#6b4a3a' }, // Neige
    { wall: '#e2b877', beam: '#7a4a24', roof: '#c07a3c', roof2: '#8f5326', door: '#6b4222' }, // Désert
    { wall: '#b4b8c4', beam: '#4a4a56', roof: '#6b7488', roof2: '#464e60', door: '#3f3a34' }, // Montagnes
    { wall: '#5a3a3e', beam: '#2a181e', roof: '#3a2228', roof2: '#241418', door: '#2a161c' }, // Volcan
  ];
  const c = palettes[region] || palettes[0];
  const W = 146, H = 92;
  const base = region === 3 ? 20 : 0;
  // socle
  ctx.fillStyle = region === 3 ? '#6e7784' : region === 4 ? '#3a2228' : region === 2 ? '#9a6a38' : '#8a7a68';
  rr(ctx, -W / 2 - 6, -base - 8, W + 12, base + 10, 3); ctx.fill();
  // murs
  const wg = ctx.createLinearGradient(0, -H - base, 0, 0);
  wg.addColorStop(0, c.wall); wg.addColorStop(1, css(mixC(hexToRgbSimple(c.wall), [20, 16, 26], 0.3)));
  ctx.fillStyle = wg;
  rr(ctx, -W / 2, -H - base, W, H, 2); ctx.fill();
  // colombages
  ctx.strokeStyle = c.beam; ctx.lineWidth = 6; ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.moveTo(-W / 2 + 4, -H - base + 4); ctx.lineTo(-W / 2 + 4, -4); ctx.moveTo(W / 2 - 4, -H - base + 4); ctx.lineTo(W / 2 - 4, -4); ctx.moveTo(-W / 2 + 4, -H - base + 4); ctx.lineTo(W / 2 - 4, -H - base + 4); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-W / 2 + 4, -H - base + 4); ctx.lineTo(-W / 2 + 48, -H - base + 4); ctx.lineTo(-W / 2 + 4, -H - base + 40); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(W / 2 - 4, -H - base + 4); ctx.lineTo(W / 2 - 48, -H - base + 4); ctx.lineTo(W / 2 - 4, -H - base + 40); ctx.stroke();
  // porte
  ctx.fillStyle = c.door; rr(ctx, -18, -58 - base, 36, 58, 16); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; rr(ctx, -18, -58 - base, 36, 58, 16); ctx.fill();
  ctx.fillStyle = '#ffcf6a'; circle(ctx, 10, -30 - base, 2.6); ctx.fill();
  // fenêtre
  ctx.fillStyle = '#ffd98a';
  rr(ctx, 32, -68 - base, 26, 24, 4); ctx.fill();
  glow(ctx, 'rgba(255,200,100,0.8)', 12); ctx.fill(); noGlow(ctx);
  ctx.strokeStyle = c.beam; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(45, -68 - base); ctx.lineTo(45, -44 - base); ctx.moveTo(32, -56 - base); ctx.lineTo(58, -56 - base); ctx.stroke();
  // toit
  const roofH = 62;
  ctx.fillStyle = c.roof2;
  poly(ctx, [[-W / 2 - 22, -H - base + 6], [0, -H - base - roofH], [W / 2 + 22, -H - base + 6]]); ctx.fill();
  ctx.fillStyle = c.roof;
  poly(ctx, [[-W / 2 - 22, -H - base + 6], [0, -H - base - roofH], [W / 2 + 8, -H - base + 6]]); ctx.fill();
  if (region === 1) {
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    poly(ctx, [[-W / 2 - 22, -H - base + 6], [0, -H - base - roofH], [W / 2 + 22, -H - base + 6], [W / 2 + 4, -H - base + 14], [0, -H - base - roofH + 14], [-W / 2 - 2, -H - base + 14]]); ctx.fill();
    ctx.fillStyle = 'rgba(200,225,250,0.9)';
    for (let i = 0; i < 4; i++) { poly(ctx, [[-40 + i * 26, -H - base + 6], [-35 + i * 26, -H - base + 6], [-37 + i * 26, -H - base + 20]]); ctx.fill(); }
  }
  if (region === 3) {
    ctx.fillStyle = 'rgba(245,250,255,0.9)';
    poly(ctx, [[-W / 2 - 10, -H - base - 34], [0, -H - base - roofH], [W / 2 - 2, -H - base - 30], [W / 4, -H - base - 36], [0, -H - base - roofH + 16], [-W / 4, -H - base - 38]]); ctx.fill();
  }
  // cheminée
  ctx.fillStyle = c.beam; rr(ctx, 28, -H - base - roofH + 12, 20, 46, 2); ctx.fill();
  ctx.fillStyle = '#4a3a34'; rr(ctx, 24, -H - base - roofH + 8, 28, 8, 2); ctx.fill();
  if (region === 3 || region === 4) {
    for (let i = 0; i < 3; i++) {
      const t = (time * 0.25 + i * 0.33 + seed * 0.2) % 1;
      ctx.fillStyle = region === 4 ? `rgba(255,130,60,${(1 - t) * 0.5})` : `rgba(230,235,245,${(1 - t) * 0.4})`;
      circle(ctx, 38 + Math.sin(t * 5 + i) * 8, -H - base - roofH - 2 - t * 50, 5 + t * 10); ctx.fill();
    }
  }
  // lanterne
  ctx.strokeStyle = '#3a2a22'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-W / 2 - 2, -76 - base); ctx.lineTo(-W / 2 - 16, -76 - base); ctx.stroke();
  ctx.fillStyle = '#ffd98a'; rr(ctx, -W / 2 - 21, -74 - base, 10, 13, 2); ctx.fill();
  ctx.restore();
}
function hexToRgbSimple(h) { const v = parseInt(h.slice(1), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; }

function drawSignpost(ctx, x, name, time) {
  const gy = groundY(x);
  ctx.save(); ctx.translate(x, gy);
  ctx.fillStyle = '#5a3f2a'; rr(ctx, -4, -74, 8, 74, 2); ctx.fill();
  ctx.fillStyle = '#d9b982'; rr(ctx, -32, -78, 64, 22, 4); ctx.fill();
  ctx.strokeStyle = '#7a5a36'; ctx.lineWidth = 2; rr(ctx, -32, -78, 64, 22, 4); ctx.stroke();
  ctx.fillStyle = '#3a2718'; ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(name, 0, -66);
  ctx.restore();
}

function drawWell(ctx, x, region) {
  const gy = groundY(x);
  ctx.save(); ctx.translate(x, gy);
  ctx.fillStyle = '#6c737c'; rr(ctx, -20, -22, 40, 22, 3); ctx.fill();
  ctx.fillStyle = '#3a4048'; ellipse(ctx, 0, -22, 20, 6); ctx.fill();
  ctx.fillStyle = region === 1 ? '#e8f2ff' : '#4a6a8a'; ellipse(ctx, 0, -20, 16, 4); ctx.fill();
  ctx.strokeStyle = '#5a3f2a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-18, -22); ctx.lineTo(-18, -66); ctx.moveTo(18, -22); ctx.lineTo(18, -66); ctx.stroke();
  ctx.fillStyle = '#4a7c46'; poly(ctx, [[-30, -64], [0, -86], [30, -64]]); ctx.fill();
  ctx.restore();
}

function drawArenaDecor(ctx, a, gy, time, defeated) {
  const cols = ['#c9b27a', '#d7e6f5', '#e2b46a', '#8b93a2', '#4a3238'];
  const glows = ['#b6f07a', '#bfe9ff', '#ffb347', '#ffd9a0', '#ff8a3d'];
  const col = cols[a.region], gl = glows[a.region];
  ctx.save();
  for (const off of [-0.84, -0.55, 0.55, 0.84]) {
    const cx = a.x + off * a.hw;
    const broken = off < 0;
    drawRuinColumn(ctx, cx, a.y, col, gl, broken ? 62 + hash(a.x + off) * 40 : 150, time);
  }
  // bannières
  for (const off of [-0.36, 0.36]) {
    const bx = a.x + off * a.hw;
    ctx.strokeStyle = '#3a2a22'; ctx.lineWidth = 4;
    const top = a.y - 170;
    ctx.beginPath(); ctx.moveTo(bx, a.y); ctx.lineTo(bx, top); ctx.stroke();
    const wv = Math.sin(time * 2 + off * 4) * 10;
    ctx.fillStyle = defeated ? '#55505a' : gl;
    ctx.globalAlpha = defeated ? 0.55 : 0.8;
    ctx.beginPath(); ctx.moveTo(bx + 3, top + 4); ctx.lineTo(bx + 46, top + 10); ctx.quadraticCurveTo(bx + 42 + wv, top + 44, bx + 40, top + 70 + wv * 0.4);
    ctx.lineTo(bx + 3, top + 62); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = defeated ? '#2a2630' : '#1c1420';
    star(ctx, bx + 23, top + 36, 11, 4, 0.35, 0); ctx.fill();
  }
  // braseros
  for (const off of [-0.68, 0.68]) {
    const bx = a.x + off * a.hw;
    ctx.fillStyle = '#3a3238'; rr(ctx, bx - 7, a.y - 46, 14, 46, 2); ctx.fill();
    ctx.fillStyle = '#4a4048'; rr(ctx, bx - 16, a.y - 54, 32, 12, 4); ctx.fill();
    const fh = 22 + Math.sin(time * 9 + off * 10) * 5;
    const fg = ctx.createLinearGradient(0, a.y - 54 - fh, 0, a.y - 54);
    fg.addColorStop(0, 'rgba(255,240,180,0.9)'); fg.addColorStop(0.5, gl); fg.addColorStop(1, 'rgba(255,90,30,0.2)');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.moveTo(bx - 11, a.y - 54); ctx.quadraticCurveTo(bx - 8, a.y - 54 - fh * 0.6, bx, a.y - 54 - fh);
    ctx.quadraticCurveTo(bx + 8, a.y - 54 - fh * 0.6, bx + 11, a.y - 54); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const rg = ctx.createRadialGradient(bx, a.y - 60, 4, bx, a.y - 60, 90);
    rg.addColorStop(0, 'rgba(255,160,80,0.22)'); rg.addColorStop(1, 'rgba(255,160,80,0)');
    ctx.fillStyle = rg; ctx.fillRect(bx - 90, a.y - 150, 180, 180);
    ctx.restore();
  }
  ctx.restore();
}

function drawRuinColumn(ctx, x, gy, col, glowCol, h, time) {
  ctx.save(); ctx.translate(x, gy);
  // ombre / base
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ellipse(ctx, 0, 2, 30, 6); ctx.fill();
  ctx.fillStyle = shadeHex(col, 0.72); rr(ctx, -24, -12, 48, 12, 2); ctx.fill();
  ctx.fillStyle = shadeHex(col, 0.86); rr(ctx, -19, -22, 38, 10, 2); ctx.fill();
  const g = ctx.createLinearGradient(-13, 0, 13, 0);
  g.addColorStop(0, shadeHex(col, 0.75)); g.addColorStop(0.45, col); g.addColorStop(1, shadeHex(col, 0.62));
  ctx.fillStyle = g; ctx.fillRect(-13, -h - 10, 26, h - 10);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2;
  for (const fx of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(fx, -h); ctx.lineTo(fx, -18); ctx.stroke(); }
  // mousse / rune
  ctx.fillStyle = glowCol; ctx.globalAlpha = 0.75 + 0.2 * Math.sin(time * 2 + x);
  star(ctx, 0, -h * 0.58, 8, 4, 0.3, 0); ctx.fill();
  ctx.globalAlpha = 1;
  // chapiteau (ou cassé)
  if (h > 110) {
    ctx.fillStyle = shadeHex(col, 0.92); rr(ctx, -21, -h - 24, 42, 14, 3); ctx.fill();
    ctx.fillStyle = shadeHex(col, 0.8); rr(ctx, -25, -h - 12, 50, 8, 2); ctx.fill();
  } else {
    ctx.fillStyle = shadeHex(col, 0.85);
    poly(ctx, [[-13, -h - 10], [4, -h - 24], [13, -h - 14], [13, -h - 10]]); ctx.fill();
  }
  ctx.restore();
}
function shadeHex(h, f) { const c = hexToRgbSimple(h); return `rgb(${Math.round(c[0] * f)},${Math.round(c[1] * f)},${Math.round(c[2] * f)})`; }

// ─────────────────────────── PORTAIL CÉLESTE (SOMMET DU MONT ÉMERAUDE) ───────────────────────────
function drawPortal(ctx, gx, open, game, time) {
  const gy = groundY(gx);
  ctx.save();
  ctx.translate(gx, gy);
  const H = 430;
  // halo
  if (open) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const hg = ctx.createRadialGradient(0, -210, 20, 0, -210, 330);
    hg.addColorStop(0, 'rgba(255,235,170,0.55)'); hg.addColorStop(0.5, 'rgba(255,210,120,0.18)'); hg.addColorStop(1, 'rgba(255,210,120,0)');
    ctx.fillStyle = hg; ctx.fillRect(-380, -560, 760, 760);
    // colonne de lumière montant vers le ciel
    const beam = ctx.createLinearGradient(0, -H, 0, -H - 720);
    beam.addColorStop(0, 'rgba(255,238,180,0.4)'); beam.addColorStop(1, 'rgba(255,238,180,0)');
    ctx.fillStyle = beam;
    poly(ctx, [[-34, -H + 26], [34, -H + 26], [120, -H - 720], [-120, -H - 720]]); ctx.fill();
    ctx.restore();
  } else {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const hg = ctx.createRadialGradient(0, -200, 20, 0, -200, 250);
    hg.addColorStop(0, 'rgba(170,130,255,0.16)'); hg.addColorStop(1, 'rgba(170,130,255,0)');
    ctx.fillStyle = hg; ctx.fillRect(-280, -500, 560, 560);
    ctx.restore();
  }
  // marches
  ctx.fillStyle = '#b7a6d8'; rr(ctx, -84, -12, 168, 14, 3); ctx.fill();
  ctx.fillStyle = '#e9dcf6'; rr(ctx, -72, -22, 144, 12, 3); ctx.fill();
  // piliers
  const pg = ctx.createLinearGradient(-60, 0, 60, 0);
  pg.addColorStop(0, '#9d87c9'); pg.addColorStop(0.5, '#f4ecff'); pg.addColorStop(1, '#8d76bb');
  for (const sx of [-1, 1]) {
    ctx.fillStyle = pg;
    rr(ctx, sx * 50 - 15, -H, 30, H - 16, 4); ctx.fill();
    // cannelures
    ctx.strokeStyle = 'rgba(120,95,170,0.35)'; ctx.lineWidth = 2;
    for (const fx of [-6, 2, 9]) { ctx.beginPath(); ctx.moveTo(sx * 50 + fx, -H + 24); ctx.lineTo(sx * 50 + fx, -30); ctx.stroke(); }
    // chapiteau
    ctx.fillStyle = '#ffe2a0';
    rr(ctx, sx * 50 - 24, -H - 6, 48, 14, 4); ctx.fill();
    rr(ctx, sx * 50 - 19, -H + 8, 38, 10, 3); ctx.fill();
    // socle
    ctx.fillStyle = '#ffe2a0'; rr(ctx, sx * 50 - 22, -34, 44, 16, 3); ctx.fill();
    // runes
    ctx.fillStyle = `rgba(255,230,150,${open ? 0.95 : 0.35 + 0.15 * Math.sin(time * 2 + sx)})`;
    for (let i = 0; i < 4; i++) { star(ctx, sx * 50, -H + 70 + i * 108, 7, 4, 0.35, time * 0.3); ctx.fill(); }
  }
  // arche
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.moveTo(-66, -H + 2); ctx.quadraticCurveTo(0, -H - 96, 66, -H + 2);
  ctx.lineTo(42, -H + 24); ctx.quadraticCurveTo(0, -H - 42, -42, -H + 24); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe2a0';
  star(ctx, 0, -H - 40, 24, 6, 0.42, time * 0.2); ctx.fill();
  if (open) { glow(ctx, '#ffe08a', 26); circle(ctx, 0, -H - 40, 12); ctx.fill(); noGlow(ctx); }
  // inscription au fronton
  ctx.fillStyle = open ? 'rgba(255,246,214,0.95)' : 'rgba(230,220,245,0.6)';
  ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('PORTAIL DE GOD', 0, -H - 66);

  // vantail / portail
  if (open) {
    const dg = ctx.createLinearGradient(0, -H + 40, 0, -12);
    dg.addColorStop(0, '#fffbe8'); dg.addColorStop(0.4, '#ffe7a6'); dg.addColorStop(0.75, '#c79bff'); dg.addColorStop(1, '#7a5bc9');
    ctx.fillStyle = dg;
    rr(ctx, -39, -H + 30, 78, H - 52, 34); ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) {
      const t = (time * 0.25 + i * 0.143) % 1;
      const sx = -30 + hash(i * 3.1) * 60;
      ctx.strokeStyle = `rgba(255,255,240,${(1 - t) * 0.5})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sx, -16 - t * (H - 100)); ctx.lineTo(sx + Math.sin(t * 8 + i) * 8, -36 - t * (H - 100)); ctx.stroke();
    }
    ctx.restore();
    // étoiles scintillantes
    for (let i = 0; i < 6; i++) {
      const a = time * 0.9 + i * 1.3;
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      star(ctx, Math.cos(a) * 22, -150 - (i * 70) + Math.sin(a * 1.5) * 18, 4, 4, 0.3, a); ctx.fill();
    }
  } else {
    const dg = ctx.createLinearGradient(0, -H + 40, 0, -12);
    dg.addColorStop(0, '#3b2c66'); dg.addColorStop(0.6, '#241a44'); dg.addColorStop(1, '#150e2a');
    ctx.fillStyle = dg;
    rr(ctx, -39, -H + 30, 78, H - 52, 34); ctx.fill();
    ctx.strokeStyle = 'rgba(199,155,255,0.3)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -H + 34); ctx.lineTo(0, -14); ctx.stroke();
    // barrière magique
    ctx.strokeStyle = `rgba(190,150,255,${0.3 + 0.15 * Math.sin(time * 3)})`; ctx.lineWidth = 3;
    rr(ctx, -34, -H + 36, 68, H - 64, 30); ctx.stroke();
    // cadenas / sceaux des cinq Armes Originelles
    for (let i = 0; i < 5; i++) {
      const sy = -58 - i * 70;
      const has = game.originalFlags ? game.originalFlags[i] : false;
      const col = ORIGINAL_COLORS[i];
      ctx.save();
      if (has) { glow(ctx, col, 14); }
      ctx.fillStyle = has ? col : 'rgba(255,255,255,0.08)';
      ctx.strokeStyle = has ? '#ffffff' : 'rgba(255,255,255,0.22)'; ctx.lineWidth = 2;
      poly(ctx, [[0, sy - 15], [12, sy], [0, sy + 15], [-12, sy]]); ctx.fill(); ctx.stroke();
      if (has) { ctx.fillStyle = 'rgba(30,20,40,0.55)'; star(ctx, 0, sy, 6, 4, 0.35, 0); ctx.fill(); }
      ctx.restore();
    }
  }
  ctx.restore();
}

// ─────────────────────────── CARTE DU MONDE (statique) ───────────────────────────
export function drawWorldMapStatic(canvas) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0d0a17'); bg.addColorStop(1, '#1a1228');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  const top = 34, bottom = H - 34;
  const TOTAL = REALM_X1;
  const mapX = (x) => (x / TOTAL) * W;
  const mapY = (gy) => top + ((clamp(gy, 270, 830) - 270) / 560) * (bottom - top) * 0.62 + 24;

  // bandes de régions (les 5 régions + la Demeure de GOD)
  for (let r = 0; r < 6; r++) {
    const R = REGIONS[r];
    const x0 = mapX(R.x0), x1 = mapX(R.x1);
    const g = ctx.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, rgba(R.skyTop, 0.85)); g.addColorStop(0.55, rgba(R.skyMid, 0.5)); g.addColorStop(1, rgba(R.groundDeep, 0.9));
    ctx.fillStyle = g;
    ctx.fillRect(x0, top, x1 - x0, bottom - top);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x1, top); ctx.lineTo(x1, bottom); ctx.stroke();
  }
  // terrain
  for (let r = 0; r < 6; r++) {
    const R = REGIONS[r];
    const x0 = R.x0, x1 = R.x1;
    ctx.save();
    ctx.beginPath(); ctx.rect(mapX(x0), top, mapX(x1) - mapX(x0), bottom - top); ctx.clip();
    ctx.beginPath();
    ctx.moveTo(mapX(x0), bottom + 20);
    for (let x = x0; x <= x1; x += 40) ctx.lineTo(mapX(x), mapY(groundY(x)));
    ctx.lineTo(mapX(x1), bottom + 20); ctx.closePath();
    const fg = ctx.createLinearGradient(0, top + 100, 0, bottom);
    fg.addColorStop(0, rgba(R.groundTop, 0.9)); fg.addColorStop(0.16, rgba(R.ground, 0.92)); fg.addColorStop(1, rgba(R.groundDeep, 0.97));
    ctx.fillStyle = fg; ctx.fill();
    ctx.strokeStyle = rgba(R.grass, 0.95); ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = x0; x <= x1; x += 40) { const px = mapX(x), py = mapY(groundY(x)); if (x === x0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
    ctx.stroke();
    // petits motifs
    ctx.fillStyle = rgba(R.accent, 0.35);
    for (let i = 0; i < 26; i++) {
      const wx = x0 + ((i * 7919 + r * 131) % Math.max(1, x1 - x0));
      const px = mapX(wx);
      const py = mapY(groundY(wx)) + 6 + (i % 5) * 5;
      ctx.beginPath(); ctx.arc(px, py, 1.5, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
  // lave
  ctx.fillStyle = 'rgba(255,120,50,0.9)';
  for (const p of LAVA_POOLS) {
    const px0 = mapX(p.x0), px1 = mapX(p.x1);
    const py = mapY(groundY(p.cx));
    ctx.fillRect(px0, py - 1, Math.max(2, px1 - px0), 4);
  }
  // villages, arènes
  for (const v of VILLAGES) {
    const px = mapX(v.x), py = mapY(groundY(v.x));
    ctx.fillStyle = '#ffe6b0'; ctx.strokeStyle = '#2a1d14'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(px - 7, py); ctx.lineTo(px - 7, py - 7); ctx.lineTo(px, py - 14); ctx.lineTo(px + 7, py - 7); ctx.lineTo(px + 7, py); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(v.name, px, py + 15);
  }
  for (const a of ARENAS) {
    const px = mapX(a.x), py = mapY(groundY(a.x));
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(px, py, 12, 5, 0, 0, TAU); ctx.stroke();
  }
  // portails de donjons
  for (const pt of PORTALS) {
    const px = mapX(pt.x), py = mapY(groundY(pt.x));
    ctx.save();
    ctx.fillStyle = '#241a34'; ctx.strokeStyle = pt.dungeon.accent; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(px, py - 12); ctx.lineTo(px + 6, py - 4); ctx.lineTo(px, py + 3); ctx.lineTo(px - 6, py - 4); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = pt.dungeon.accent; ctx.beginPath(); ctx.arc(px, py - 4, 2, 0, TAU); ctx.fill();
    ctx.restore();
  }
  // portail céleste (sommet du Mont Émeraude)
  {
    const gxp = mapX(PORTAL_X), gyp = mapY(groundY(PORTAL_X));
    ctx.save();
    ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(gxp, gyp - 34); ctx.lineTo(gxp, gyp + 4); ctx.stroke();
    ctx.fillStyle = '#ffe08a';
    star(ctx, gxp, gyp - 24, 8, 4, 0.35, 0); ctx.fill();
    ctx.font = 'bold 10px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('Portail de GOD', gxp, gyp + 18);
    ctx.restore();
  }
  // GOD dans sa demeure
  {
    const gx2 = mapX(73800), gy2 = mapY(groundY(73800));
    ctx.save();
    ctx.translate(gx2, gy2 - 18);
    ctx.fillStyle = '#ffe07a'; ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 1.5;
    star(ctx, 0, 0, 10, 6, 0.45, Math.PI / 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff7a9a'; circle(ctx, 0, 0, 3.4); ctx.fill();
    ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('GOD', 0, 24);
    ctx.restore();
  }
  // étiquettes des régions
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  for (let r = 0; r < 6; r++) {
    const R = REGIONS[r];
    const cx = mapX((R.x0 + R.x1) / 2);
    const bw = r === 5 ? 116 : Math.min(216, (R.x1 - R.x0) / TOTAL * W - 10);
    ctx.fillStyle = 'rgba(10,8,18,0.62)'; ctx.fillRect(cx - bw / 2, 8, bw, 22);
    ctx.fillStyle = '#fff3d6'; ctx.font = r === 5 ? 'bold 10.5px Georgia, serif' : 'bold 13px Georgia, serif';
    ctx.fillText(r === 5 ? R.name : `${r + 1}. ${R.name}`, cx, 23);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('← Ouest', 8, H - 14); ctx.textAlign = 'right'; ctx.fillText('Est →', W - 8, H - 14);
}
