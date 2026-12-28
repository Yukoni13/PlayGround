// Rendu du décor : sol, lave, végétation et structures procédurales
import { REGIONS, WORLD_WIDTH } from './config.js';
import {
  clamp, hash, groundY, getProps, LAVA_POOLS, VILLAGES, ARENAS, LANDMARKS, OASIS, FROZEN_LAKES, regionIndexAt,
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
    if (reg === 2) {
      // dunes : ondulations sableuses
      ctx.strokeStyle = `rgba(255,224,150,${0.12 + h * 0.18})`;
      ctx.beginPath(); ctx.moveTo(cx - 18, gy + d + 4); ctx.quadraticCurveTo(cx, gy + d - 10, cx + 22, gy + d + 6); ctx.stroke();
    } else if (reg === 4) {
      // fissures de lave du volcan
      ctx.strokeStyle = `rgba(255,${90 + Math.floor(h * 60)},40,${0.12 + h * 0.2})`;
      ctx.beginPath(); ctx.moveTo(cx - 14, gy + d); ctx.lineTo(cx + 4, gy + d + 8); ctx.lineTo(cx + 20, gy + d - 4); ctx.stroke();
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
      if (h > 0.45) {
        ctx.strokeStyle = 'rgba(255,224,150,0.55)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(cx - 9, gy - 1); ctx.quadraticCurveTo(cx, gy - 7, cx + 10, gy - 2); ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(255,232,170,0.5)';
        circle(ctx, cx, gy - 4, 1.2 + h * 1.4); ctx.fill();
      }
    } else if (reg === 3) {
      ctx.fillStyle = 'rgba(235,244,255,0.85)';
      ellipse(ctx, cx, gy - 4, 10 + h * 12, 4 + h * 2); ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255,150,70,0.85)';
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
    case 'giant_tree': drawGiantTree(ctx, sw); break;
    case 'ancient': drawAncient(ctx, sw, time); break;
    case 'bush_big': drawBush(ctx, 0, 0, 1.15, ['#2a6a3e', '#3b8a4c', '#5eb35e']); break;
    case 'rock': drawRock(ctx, 26, 18, '#77838a', '#586269', '#9aa8ad', p.seed); break;
    case 'pine': drawPine(ctx, sw, false, false); break;
    case 'pine_snow': drawPine(ctx, sw, true, false); break;
    case 'pine_dark': drawPine(ctx, sw, false, true); break;
    case 'ice_cliff': drawIceCliff(ctx, sw, time); break;
    case 'ice_spike': drawIceSpike(ctx, sw, 1); break;
    case 'dead_tree': drawDeadTree(ctx, sw, false); break;
    case 'dead_tree2': drawDeadTree(ctx, sw, true); break;
    case 'snow_rock': drawRock(ctx, 26, 18, '#9fb3cc', '#6e86a6', '#ffffff', p.seed); break;
    // Désert
    case 'cactus': drawCactus(ctx, sw, false, false); break;
    case 'cactus_tall': drawCactus(ctx, sw, true, false); break;
    case 'cactus_small': drawCactus(ctx, sw, false, true); break;
    case 'sandstone_spire': drawSandstoneSpire(ctx, sw, time); break;
    case 'desert_mesa': drawDesertMesa(ctx, sw, time); break;
    case 'desert_arch': drawDesertArch(ctx, time); break;
    case 'desert_rock': drawRock(ctx, 28, 20, '#d99a55', '#9a622e', '#f4c880', p.seed); break;
    case 'palm': drawPalm(ctx, sw, time); break;
    // Montagnes
    case 'rock_spire': drawRockSpire(ctx, p.seed); break;
    case 'rock_arch': drawRockArch(ctx, time); break;
    case 'boulder_big': drawRock(ctx, 44, 32, '#7b8492', '#525b69', '#a7b0bc', p.seed); break;
    case 'alpine_rock': drawRock(ctx, 24, 16, '#8d98a6', '#5b6674', '#e8f2fa', p.seed); break;
    // Volcan
    case 'basalt_spire': drawBasalt(ctx, sw, time); break;
    case 'lavarock': drawLavaRock(ctx, p.seed, time); break;
    case 'obsidian_spike': drawObsidianSpike(ctx, sw, time); break;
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
    case 'dune_grass': drawGrass(ctx, sw, '#d9a34f', '#ffe08a', 4, 15); break;
    case 'dry_bush': drawDryBush(ctx, sw); break;
    case 'desert_bone': drawBone(ctx, p.seed); break;
    case 'charred_bush': drawCharredBush(ctx, sw, time, false); break;
    case 'ember_rock': drawCharredBush(ctx, sw, time, true); break;
    case 'bone': drawBone(ctx, p.seed); break;
    case 'vent': drawVent(ctx, time, p.seed); break;
    case 'alpine_grass': drawGrass(ctx, sw, '#8ea0a8', '#e8f1f8', 4, 16); break;
    case 'flower_blue': drawFlower(ctx, sw, '#7fb4ff', '#fff0a0'); break;
    case 'snow_patch': ellipse(ctx, 0, -2, 20, 5); ctx.fillStyle = 'rgba(245,251,255,0.9)'; ctx.fill(); break;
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

function drawGiantTree(ctx, sw) {
  ctx.fillStyle = '#4a3122';
  ctx.beginPath(); ctx.moveTo(-28, 0); ctx.quadraticCurveTo(-18, -90, -16, -210); ctx.lineTo(18, -210); ctx.quadraticCurveTo(20, -90, 30, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath(); ctx.moveTo(4, 0); ctx.quadraticCurveTo(6, -90, 8, -210); ctx.lineTo(18, -210); ctx.quadraticCurveTo(20, -90, 30, 0); ctx.fill();
  ctx.strokeStyle = '#4a3122'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-18, -4); ctx.quadraticCurveTo(-42, 2, -56, 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(18, -4); ctx.quadraticCurveTo(42, 2, 56, 8); ctx.stroke();
  ctx.save(); ctx.translate(0, -218); ctx.rotate(sw * 0.03);
  const cols = ['#1c4b32', '#29663f', '#3a8448', '#59a858', '#86cf6a'];
  const blobs = [[-70, -6, 54, 0], [68, -10, 56, 0], [0, -70, 72, 0], [-42, -56, 52, 1], [44, -60, 50, 1], [0, -10, 50, 1], [-48, -32, 34, 2], [50, -36, 32, 2], [0, -88, 42, 2], [-24, -72, 22, 3], [26, -58, 20, 3], [-60, 2, 16, 3], [58, -2, 15, 3]];
  for (const [bx, by, br, ci] of blobs) { ctx.fillStyle = cols[ci]; circle(ctx, bx, by, br); ctx.fill(); }
  ctx.restore();
}

function drawIceCliff(ctx, sw, time) {
  const g = ctx.createLinearGradient(0, 0, 0, -150);
  g.addColorStop(0, '#7fa6cf'); g.addColorStop(0.6, '#cfe6fa'); g.addColorStop(1, '#f4fbff');
  ctx.fillStyle = g;
  poly(ctx, [[-52, 0], [-44, -70], [-30, -128], [-6, -156], [22, -140], [42, -92], [54, 0]]); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-28, -10); ctx.lineTo(-22, -100); ctx.moveTo(-6, -22); ctx.lineTo(0, -140); ctx.moveTo(20, -14); ctx.lineTo(26, -110); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  poly(ctx, [[-30, -128], [-6, -156], [8, -146], [-12, -128], [-26, -112]]); ctx.fill();
  ctx.fillStyle = `rgba(230,248,255,${0.25 + 0.15 * Math.sin(time * 1.5 + sw)})`;
  poly(ctx, [[8, -20], [20, -120], [34, -60], [38, -8]]); ctx.fill();
}

function drawCactus(ctx, sw, tall, small) {
  const h = small ? 30 : tall ? 86 : 62;
  const col = '#4f8a4a', col2 = '#3c6f3c', accent = '#8fc46a';
  ctx.strokeStyle = col2; ctx.lineWidth = small ? 9 : 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -h); ctx.stroke();
  if (!small) {
    ctx.beginPath(); ctx.moveTo(-2, -h * 0.36); ctx.quadraticCurveTo(-22, -h * 0.38, -22, -h * 0.62); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(2, -h * 0.5); ctx.quadraticCurveTo(22, -h * 0.52, 22, -h * 0.78); ctx.stroke();
  }
  ctx.strokeStyle = col; ctx.lineWidth = small ? 6 : 10;
  ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(0, -h + 4); ctx.stroke();
  if (!small) {
    ctx.beginPath(); ctx.moveTo(-2, -h * 0.36); ctx.quadraticCurveTo(-20, -h * 0.38, -20, -h * 0.62); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(2, -h * 0.5); ctx.quadraticCurveTo(20, -h * 0.52, 20, -h * 0.78); ctx.stroke();
  }
  ctx.strokeStyle = accent; ctx.lineWidth = 1.4;
  for (let i = 0; i < (small ? 3 : 5); i++) {
    const y = -h * (0.18 + i * 0.16);
    ctx.beginPath(); ctx.moveTo(-4, y); ctx.lineTo(-8, y - 2); ctx.moveTo(4, y); ctx.lineTo(8, y - 2); ctx.stroke();
  }
}

function drawSandstoneSpire(ctx, sw, time) {
  const g = ctx.createLinearGradient(0, 0, 0, -170);
  g.addColorStop(0, '#8a5426'); g.addColorStop(0.5, '#c9893f'); g.addColorStop(1, '#f0bf74');
  ctx.fillStyle = g;
  poly(ctx, [[-26, 0], [-22, -54], [-10, -92], [-16, -128], [-4, -168], [12, -150], [16, -104], [28, -70], [26, 0]]); ctx.fill();
  ctx.fillStyle = 'rgba(80,40,15,0.28)';
  poly(ctx, [[4, 0], [6, -88], [12, -150], [16, -104], [28, -70], [26, 0]]); ctx.fill();
  ctx.strokeStyle = 'rgba(255,225,160,0.5)'; ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(-22, -i * 34); ctx.lineTo(24, -i * 34 + 4); ctx.stroke(); }
}

function drawDesertMesa(ctx, sw, time) {
  const g = ctx.createLinearGradient(0, 0, 0, -120);
  g.addColorStop(0, '#7c4a22'); g.addColorStop(0.45, '#b87436'); g.addColorStop(0.8, '#de9b4b'); g.addColorStop(1, '#f2c47c');
  ctx.fillStyle = g;
  poly(ctx, [[-92, 0], [-84, -52], [-66, -88], [-48, -108], [34, -112], [56, -92], [78, -54], [94, 0]]); ctx.fill();
  ctx.strokeStyle = 'rgba(90,45,18,0.3)'; ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) { const y = -18 - i * 22; ctx.beginPath(); ctx.moveTo(-86 + i * 6, y); ctx.lineTo(88 - i * 7, y + 3); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,225,160,0.2)';
  poly(ctx, [[-48, -108], [34, -112], [22, -84], [-36, -82]]); ctx.fill();
}

function drawDesertArch(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, -160);
  g.addColorStop(0, '#9a5f2c'); g.addColorStop(0.5, '#d99a4b'); g.addColorStop(1, '#f6cf8a');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-58, 0); ctx.lineTo(-52, -112);
  ctx.quadraticCurveTo(0, -190, 52, -112);
  ctx.lineTo(58, 0); ctx.lineTo(32, 0); ctx.lineTo(30, -108);
  ctx.quadraticCurveTo(0, -150, -30, -108);
  ctx.lineTo(-32, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(80,40,15,0.25)';
  poly(ctx, [[-58, 0], [-52, -112], [-30, -108], [-32, 0]]); ctx.fill();
  ctx.strokeStyle = 'rgba(255,225,160,0.55)'; ctx.lineWidth = 2;
  for (const [x0, y0, x1, y1] of [[-44, -40, -36, -40], [36, -64, 46, -64], [-12, -142, 14, -146]]) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
}

function drawPalm(ctx, sw, time) {
  ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-8 + sw * 8, -70, 10 + sw * 14, -132); ctx.stroke();
  ctx.strokeStyle = '#b98548'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, -2); ctx.quadraticCurveTo(-8 + sw * 8, -70, 10 + sw * 14, -132); ctx.stroke();
  const topX = 10 + sw * 14, topY = -132;
  const leafCols = ['#2f7a3e', '#3f9448', '#58ad58', '#7ac262'];
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI + (i / 6) * Math.PI + sw * 0.08;
    const len = 54 + (i % 2) * 12;
    const ex = topX + Math.cos(a) * len, ey = topY + Math.sin(a) * len * 0.62 - 10;
    ctx.strokeStyle = leafCols[i % leafCols.length]; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(topX, topY); ctx.quadraticCurveTo(topX + Math.cos(a) * len * 0.55, topY + Math.sin(a) * len * 0.5 - 28, ex, ey); ctx.stroke();
  }
  ctx.fillStyle = '#6b4a22'; circle(ctx, topX, topY + 4, 5); ctx.fill();
}

function drawDryBush(ctx, sw) {
  ctx.strokeStyle = '#8a5e32'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(i * 6 + sw, -10, i * 11 + sw * 3, -20 + Math.abs(i) * 3); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(230,180,100,0.6)';
  for (let i = -1; i <= 1; i++) { circle(ctx, i * 7, -18, 2); ctx.fill(); }
}

function drawRockArch(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, -150);
  g.addColorStop(0, '#4a5563'); g.addColorStop(0.6, '#75818f'); g.addColorStop(1, '#aab7c6');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-54, 0); ctx.lineTo(-48, -96); ctx.quadraticCurveTo(0, -172, 48, -96); ctx.lineTo(54, 0); ctx.lineTo(26, 0); ctx.lineTo(24, -88);
  ctx.quadraticCurveTo(0, -132, -24, -88); ctx.lineTo(-26, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(245,251,255,0.85)';
  poly(ctx, [[-30, -128], [0, -166], [30, -128], [16, -120], [0, -138], [-16, -120]]); ctx.fill();
}

function drawObsidianSpike(ctx, sw, time) {
  const g = ctx.createLinearGradient(0, 0, 0, -150);
  g.addColorStop(0, '#120c14'); g.addColorStop(0.6, '#2c1c2e'); g.addColorStop(1, '#5a3a54');
  ctx.fillStyle = g;
  poly(ctx, [[-22, 0], [-16, -58], [-6, -132], [8, -154], [16, -92], [24, 0]]); ctx.fill();
  ctx.strokeStyle = `rgba(255,120,60,${0.5 + 0.25 * Math.sin(time * 2 + sw)})`; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-4, -12); ctx.lineTo(2, -70); ctx.lineTo(-4, -112); ctx.stroke();
  ctx.fillStyle = 'rgba(255,180,120,0.35)';
  poly(ctx, [[-6, -132], [8, -154], [6, -110], [-2, -118]]); ctx.fill();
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

// ─────────────────────────── REPÈRES & SITES ───────────────────────────
function landmarkVisible(x, view, margin) {
  return x + margin >= view.x0 && x - margin <= view.x1;
}

export function drawLandmarks(ctx, view, time) {
  // Montagne immense de la forêt
  if (landmarkVisible(LANDMARKS.forestMountain, view, 720)) {
    const lx = LANDMARKS.forestMountain, gy = groundY(lx) + 70;
    ctx.save(); ctx.translate(lx, gy);
    const g = ctx.createLinearGradient(0, -500, 0, 0);
    g.addColorStop(0, '#6d9a7e'); g.addColorStop(0.35, '#447660'); g.addColorStop(0.72, '#2f5a4a'); g.addColorStop(1, '#1d3c31');
    ctx.fillStyle = g;
    poly(ctx, [[-690, 0], [-470, -120], [-330, -220], [-210, -330], [-70, -475], [40, -390], [150, -430], [280, -270], [420, -170], [540, -70], [690, 0]]); ctx.fill();
    // facette éclairée
    ctx.fillStyle = 'rgba(190,230,180,0.22)';
    poly(ctx, [[-70, -475], [40, -390], [150, -430], [280, -270], [190, -230], [80, -290], [-20, -250], [-110, -330]]); ctx.fill();
    // canopée accrochée aux pentes
    for (let i = 0; i < 26; i++) {
      const t = i / 25;
      const px = -560 + t * 1120, py = -22 - Math.sin(t * Math.PI) * 190;
      ctx.fillStyle = i % 3 === 0 ? '#27513d' : i % 3 === 1 ? '#356a4d' : '#487f59';
      circle(ctx, px + Math.sin(i * 2.1) * 26, py, 30 + (i % 4) * 8); ctx.fill();
    }
    // cascade
    ctx.strokeStyle = `rgba(210,245,250,${0.65 + 0.15 * Math.sin(time * 2)})`; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(72, -395); ctx.quadraticCurveTo(54, -240, 98, -70); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(69, -390); ctx.quadraticCurveTo(50, -240, 92, -76); ctx.stroke();
    // brume
    ctx.fillStyle = 'rgba(215,240,220,0.16)';
    ellipse(ctx, 0, -16, 620, 42); ctx.fill();
    ctx.restore();
  }

  // Massif enneigé
  if (landmarkVisible(LANDMARKS.snowMassif, view, 760)) {
    const lx = LANDMARKS.snowMassif, gy = groundY(lx) + 60;
    ctx.save(); ctx.translate(lx, gy);
    const g = ctx.createLinearGradient(0, -540, 0, 0);
    g.addColorStop(0, '#f4fbff'); g.addColorStop(0.35, '#c6def4'); g.addColorStop(0.72, '#7f9fca'); g.addColorStop(1, '#526c97');
    ctx.fillStyle = g;
    poly(ctx, [[-700, 0], [-520, -120], [-390, -270], [-260, -220], [-120, -470], [24, -360], [150, -530], [300, -330], [420, -190], [560, -90], [700, 0]]); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    poly(ctx, [[-120, -470], [-72, -390], [-120, -410], [-166, -330], [-214, -350], [-260, -220], [-170, -250], [-110, -300], [-30, -240], [24, -360]]); ctx.fill();
    poly(ctx, [[150, -530], [208, -410], [140, -430], [100, -350], [50, -370], [24, -360]]); ctx.fill();
    ctx.fillStyle = 'rgba(70,105,155,0.28)';
    poly(ctx, [[24, -360], [150, -530], [300, -330], [170, -290], [118, -340]]); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let i = 0; i < 12; i++) {
      const px = -520 + i * 94, py = -70 - (i % 3) * 30 + Math.sin(time * 0.6 + i) * 8;
      ellipse(ctx, px, py, 70, 12); ctx.fill();
    }
    ctx.restore();
  }

  // Grande arche du désert
  if (landmarkVisible(LANDMARKS.desertArch, view, 480)) {
    const lx = LANDMARKS.desertArch, gy = groundY(lx) + 55;
    ctx.save(); ctx.translate(lx, gy);
    // halo solaire derrière l'arche
    const sun = ctx.createRadialGradient(0, -210, 20, 0, -210, 360);
    sun.addColorStop(0, 'rgba(255,238,178,0.42)'); sun.addColorStop(1, 'rgba(255,200,100,0)');
    ctx.fillStyle = sun; ctx.fillRect(-380, -570, 760, 720);
    ctx.scale(2.45, 2.35);
    drawDesertArch(ctx, time);
    ctx.restore();
  }

  // Grand massif des Monts Célestes
  if (landmarkVisible(LANDMARKS.mountainMassif, view, 820)) {
    const lx = LANDMARKS.mountainMassif, gy = groundY(lx) + 70;
    ctx.save(); ctx.translate(lx, gy);
    const g = ctx.createLinearGradient(0, -620, 0, 0);
    g.addColorStop(0, '#c3d2e8'); g.addColorStop(0.25, '#7d93b6'); g.addColorStop(0.62, '#4e6488'); g.addColorStop(1, '#2c3c5a');
    ctx.fillStyle = g;
    poly(ctx, [[-760, 0], [-580, -160], [-430, -360], [-300, -310], [-160, -560], [-20, -480], [110, -625], [250, -430], [390, -330], [540, -150], [760, 0]]); ctx.fill();
    ctx.fillStyle = 'rgba(255,244,222,0.72)';
    poly(ctx, [[-160, -560], [-118, -470], [-170, -492], [-210, -410], [-258, -440], [-300, -310], [-220, -350], [-160, -390], [-92, -330], [-20, -480]]); ctx.fill();
    poly(ctx, [[110, -625], [170, -500], [116, -520], [74, -430], [26, -462], [-20, -480]]); ctx.fill();
    ctx.fillStyle = 'rgba(20,32,56,0.28)';
    poly(ctx, [[110, -625], [250, -430], [390, -330], [270, -330], [190, -420], [130, -470]]); ctx.fill();
    poly(ctx, [[-20, -480], [110, -625], [130, -470], [70, -420], [30, -460]]); ctx.fill();
    // neige soufflée par le vent
    ctx.fillStyle = 'rgba(240,248,255,0.2)';
    for (let i = 0; i < 10; i++) {
      const px = -620 + i * 138 + Math.sin(time * 0.8 + i) * 26;
      ellipse(ctx, px, -60 - (i % 4) * 22, 84, 11); ctx.fill();
    }
    ctx.restore();
  }

  // Volcan principal
  if (landmarkVisible(LANDMARKS.volcanoPeak, view, 780)) {
    const lx = LANDMARKS.volcanoPeak, gy = groundY(lx) + 70;
    ctx.save(); ctx.translate(lx, gy);
    const g = ctx.createLinearGradient(0, -540, 0, 0);
    g.addColorStop(0, '#401c20'); g.addColorStop(0.45, '#2c1218'); g.addColorStop(1, '#160a0e');
    ctx.fillStyle = g;
    poly(ctx, [[-760, 0], [-520, -120], [-330, -300], [-160, -500], [-90, -470], [-40, -430], [40, -430], [90, -470], [160, -500], [330, -300], [520, -120], [760, 0]]); ctx.fill();
    // lueur du cratère
    const glowG = ctx.createRadialGradient(0, -500, 10, 0, -430, 520);
    glowG.addColorStop(0, `rgba(255,190,90,${0.62 + 0.15 * Math.sin(time * 3)})`);
    glowG.addColorStop(0.35, 'rgba(255,100,40,0.32)');
    glowG.addColorStop(1, 'rgba(255,70,20,0)');
    ctx.fillStyle = glowG; ctx.fillRect(-520, -900, 1040, 900);
    // coulées de lave
    const lavaCols = ['#ffd06a', '#ff8a3a', '#ff5a22'];
    for (const [sx, len, off] of [[-72, 360, 1.2], [24, 430, 2.4], [104, 330, 3.7]]) {
      const pts = [];
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        pts.push([sx + Math.sin(t * 5 + off + time * 0.5) * (18 + t * 34) * Math.sign(sx || 1), -470 + t * len]);
      }
      for (let i = 0; i < lavaCols.length; i++) {
        ctx.strokeStyle = lavaCols[i]; ctx.globalAlpha = 0.85 - i * 0.18;
        ctx.lineWidth = 13 - i * 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); pts.forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    // cratère
    ctx.fillStyle = '#ffd27a'; ellipse(ctx, 0, -480, 78, 14); ctx.fill();
    ctx.fillStyle = 'rgba(255,120,50,0.85)'; ellipse(ctx, 0, -476, 58, 8); ctx.fill();
    // panache de fumée
    for (let i = 0; i < 9; i++) {
      const t = ((time * 0.12 + i / 9) % 1);
      const px = Math.sin(t * 4 + i * 1.4) * 90 + t * 140;
      const py = -520 - t * 300;
      const r = 28 + t * 85;
      ctx.fillStyle = `rgba(${50 + i * 4},${34 + i * 2},${40 + i * 2},${(1 - t) * 0.42})`;
      circle(ctx, px, py, r); ctx.fill();
      if (i % 2 === 0) {
        ctx.fillStyle = `rgba(255,130,60,${(1 - t) * 0.25})`;
        circle(ctx, px - r * 0.35, py + r * 0.35, r * 0.55); ctx.fill();
      }
    }
    // braises ascensionnelles
    for (let i = 0; i < 14; i++) {
      const t = (time * (0.18 + i * 0.015) + i * 0.23) % 1;
      ctx.fillStyle = `rgba(255,${150 + i * 6},70,${(1 - t) * 0.8})`;
      circle(ctx, Math.sin(i * 2.7 + time) * 120, -480 - t * 300, 1.8 + (1 - t) * 2.4); ctx.fill();
    }
    ctx.restore();
  }
}

export function drawRegionalFeatures(ctx, view, time) {
  // Oasis du désert : bassin, palmiers et roseaux
  for (const o of OASIS) {
    if (o.x + o.hw + 80 < view.x0 || o.x - o.hw - 80 > view.x1) continue;
    const gy = groundY(o.x);
    ctx.save();
    // cuvette sableuse
    ctx.fillStyle = 'rgba(110,64,26,0.55)';
    ellipse(ctx, o.x, gy + 6, o.hw + 28, 24); ctx.fill();
    ctx.fillStyle = 'rgba(232,196,120,0.75)';
    ellipse(ctx, o.x, gy + 2, o.hw + 16, 16); ctx.fill();
    // eau
    const wg = ctx.createLinearGradient(0, gy - 12, 0, gy + 18);
    wg.addColorStop(0, '#8ff0e2'); wg.addColorStop(0.5, '#35b5b0'); wg.addColorStop(1, '#146b7a');
    ctx.fillStyle = wg;
    ellipse(ctx, o.x, gy + 4, o.hw, 14); ctx.fill();
    // reflets
    ctx.strokeStyle = 'rgba(230,255,250,0.65)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const rx = o.x - o.hw * 0.62 + i * o.hw * 0.3 + Math.sin(time * 1.2 + i) * 12;
      const ry = gy + 1 + (i % 2) * 6;
      ctx.beginPath(); ctx.moveTo(rx - 14, ry); ctx.quadraticCurveTo(rx, ry - 3, rx + 14, ry); ctx.stroke();
    }
    // palmiers
    for (const [off, scale, sway] of [[-0.9, 0.95, 0.3], [-0.68, 0.78, 1.1], [0.88, 0.9, 0.7]]) {
      ctx.save(); ctx.translate(o.x + off * o.hw, gy + 4); ctx.scale(scale, scale);
      drawPalm(ctx, Math.sin(time * 1.1 + sway) * 0.6, time);
      ctx.restore();
    }
    // roseaux
    ctx.strokeStyle = '#4f8a4a'; ctx.lineWidth = 2.4;
    for (let i = 0; i < 10; i++) {
      const rx = o.x - o.hw + 18 + i * (o.hw * 2 - 36) / 9;
      const h = 14 + hash(i * 2.3 + o.x) * 18;
      const sw = Math.sin(time * 1.5 + i) * 3;
      ctx.beginPath(); ctx.moveTo(rx, gy + 8); ctx.quadraticCurveTo(rx + sw, gy + 8 - h * 0.6, rx + sw * 1.8, gy + 8 - h); ctx.stroke();
    }
    ctx.restore();
  }

  // Lacs gelés : glace bleutée, fissures et reflets
  for (const l of FROZEN_LAKES) {
    if (l.x + l.hw + 80 < view.x0 || l.x - l.hw - 80 > view.x1) continue;
    const gy = groundY(l.x);
    ctx.save();
    ctx.fillStyle = 'rgba(245,252,255,0.9)';
    ellipse(ctx, l.x, gy + 3, l.hw + 18, 20); ctx.fill();
    const ig = ctx.createLinearGradient(0, gy - 18, 0, gy + 18);
    ig.addColorStop(0, '#d9f4ff'); ig.addColorStop(0.45, '#8fcbe8'); ig.addColorStop(1, '#4f8fbd');
    ctx.fillStyle = ig;
    ellipse(ctx, l.x, gy + 2, l.hw, 15); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2;
    ellipse(ctx, l.x, gy + 2, l.hw, 15); ctx.stroke();
    // fissures
    ctx.strokeStyle = 'rgba(235,250,255,0.55)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 5; i++) {
      const sx = l.x - l.hw * 0.62 + i * l.hw * 0.31;
      const ex = sx + (hash(i * 3.7 + l.x) - 0.5) * 80;
      ctx.beginPath();
      ctx.moveTo(sx, gy + 1 + (i % 2) * 5);
      ctx.lineTo((sx + ex) / 2, gy - 5 + (i % 3) * 4);
      ctx.lineTo(ex, gy + 4 - (i % 2) * 5);
      ctx.stroke();
    }
    // éclat de lumière
    ctx.fillStyle = `rgba(255,255,255,${0.32 + 0.18 * Math.sin(time * 1.7 + l.x)})`;
    ellipse(ctx, l.x - l.hw * 0.28, gy - 2, l.hw * 0.2, 3.2); ctx.fill();
    // blocs de glace sur les berges
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const bx = l.x + side * (l.hw + 8 + i * 10), by = gy + 4 + i * 3;
        const s = 12 - i * 2.5;
        ctx.fillStyle = i % 2 ? '#e8f8ff' : '#bfe4f8';
        poly(ctx, [[bx - s, by], [bx - s * 0.3, by - s * 1.4], [bx + s * 0.5, by - s * 0.7], [bx + s, by]]); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.4; ctx.stroke();
      }
    }
    ctx.restore();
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
}

export function drawArenaSeals(ctx, view, time, game) {
  for (const a of ARENAS) {
    if (a.x + a.hw < view.x0 || a.x - a.hw > view.x1) continue;
    const gy = a.y;
    const c = a.region === 0 ? 'rgba(160,240,120,' : a.region === 1 ? 'rgba(150,220,255,' : a.region === 2 ? 'rgba(255,140,70,' : a.region === 3 ? 'rgba(255,215,150,' : 'rgba(255,225,140,';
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
    { wall: '#e9dfc6', beam: '#6b4a30', roof: '#4a7c46', roof2: '#35603a', door: '#6b452a' },
    { wall: '#cfc0b2', beam: '#5c4a3e', roof: '#eef5ff', roof2: '#b9cde6', door: '#6b4a3a' },
    { wall: '#e2bd82', beam: '#8a5a30', roof: '#c98a48', roof2: '#a56832', door: '#6b452a' },
    { wall: '#a5825e', beam: '#4a3628', roof: '#6f5040', roof2: '#4a3428', door: '#3f2a1c' },
    { wall: '#4c343a', beam: '#241419', roof: '#2f1d22', roof2: '#1e1216', door: '#2a161c' },
  ];
  const c = palettes[region] || palettes[0];
  const W = 146, H = 92;
  const base = region === 3 ? 20 : 0;
  // socle
  ctx.fillStyle = region === 3 ? '#6e7784' : region === 4 ? '#3a2529' : region === 2 ? '#b98548' : '#8a7a68';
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
      ctx.fillStyle = region === 4 ? `rgba(255,130,60,${(1 - t) * 0.45})` : `rgba(230,235,245,${(1 - t) * 0.4})`;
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
  const cols = ['#c9b27a', '#d7e6f5', '#d9b06a', '#8b93a2', '#4a3a3c'];
  const glows = ['#b6f07a', '#bfe9ff', '#ffd479', '#ffd9a0', '#ff9a4a'];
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

// ─────────────────────────── CARTE DU MONDE (statique) ───────────────────────────
export function drawWorldMapStatic(canvas) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0d0a17'); bg.addColorStop(1, '#1a1228');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  const top = 34, bottom = H - 34;
  const mapX = (x) => (x / WORLD_WIDTH) * W;
  const mapY = (gy) => top + ((clamp(gy, 270, 830) - 270) / 560) * (bottom - top) * 0.62 + 24;

  // bandes de régions
  for (let r = 0; r < 5; r++) {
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
  for (let r = 0; r < 5; r++) {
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
      const px = mapX(x0 + ((i * 7919 + r * 131) % (x1 - x0)));
      const py = mapY(groundY(px / W * WORLD_WIDTH)) + 6 + (i % 5) * 5;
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
  // oasis et lacs gelés
  for (const o of OASIS) {
    const px = mapX(o.x), py = mapY(groundY(o.x));
    ctx.fillStyle = '#4fd2cf';
    ctx.beginPath(); ctx.ellipse(px, py, Math.max(3, (o.hw / WORLD_WIDTH) * W), 3, 0, 0, TAU); ctx.fill();
  }
  for (const l of FROZEN_LAKES) {
    const px = mapX(l.x), py = mapY(groundY(l.x));
    ctx.fillStyle = 'rgba(190,235,255,0.85)';
    ctx.beginPath(); ctx.ellipse(px, py, Math.max(3, (l.hw / WORLD_WIDTH) * W), 3, 0, 0, TAU); ctx.fill();
  }
  // grands repères régionaux
  for (const [x, col] of [[LANDMARKS.forestMountain, '#5f8d70'], [LANDMARKS.snowMassif, '#d7ebff'], [LANDMARKS.desertArch, '#e0a85c'], [LANDMARKS.mountainMassif, '#9fb2cf'], [LANDMARKS.volcanoPeak, '#ff8a4a']]) {
    const px = mapX(x), py = mapY(groundY(x)) - 4;
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(px - 9, py); ctx.lineTo(px, py - 13); ctx.lineTo(px + 9, py); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(20,14,24,0.45)';
    ctx.beginPath(); ctx.moveTo(px, py - 13); ctx.lineTo(px + 9, py); ctx.lineTo(px + 1, py); ctx.closePath(); ctx.fill();
  }
  // villages, arènes, sanctuaires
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
  // étiquettes des régions
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  for (let r = 0; r < 5; r++) {
    const R = REGIONS[r];
    const cx = mapX((R.x0 + R.x1) / 2);
    ctx.fillStyle = 'rgba(10,8,18,0.55)'; ctx.fillRect(cx - 120, 8, 240, 22);
    ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(`${r + 1}. ${R.name}`, cx, 23);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('← Ouest', 8, H - 14); ctx.textAlign = 'right'; ctx.fillText('Est →', W - 8, H - 14);
}
