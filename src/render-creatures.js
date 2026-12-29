// Rendu des créatures à partir de leur squelette ragdoll PBD (monstres, gardiens, cadavres).
// Chaque membre, tête, torse, queue et aile est dessiné aux points physiques simulés :
// les coups, chutes et effondrements déforment donc visiblement tous les personnages.
import {
  TAU, rgba, circle, ellipse, poly, rr, glow, noGlow, capsule, star, lighten, darken, mix, css, hexRgb,
} from './render-common.js';
import { clamp, lerp, groundY } from './world.js';
import { R } from './ragdoll.js';

const OUTLINE = '#1a1420';

function mixc(e, c) { return e.flash > 0 && !e.corpse ? '#ffffff' : c; }

function chain(ctx, pts, w, col, outline = OUTLINE, lw = 2.6) {
  if (!pts.length) return;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (outline) {
    ctx.strokeStyle = outline; ctx.lineWidth = w + lw;
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
  }
  ctx.strokeStyle = col; ctx.lineWidth = w;
  ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.stroke();
}

function tailChain(ctx, pts, w0, w1, col, outline = OUTLINE) {
  if (pts.length < 2) return;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const n = pts.length - 1;
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < n; i++) {
      const k = i / n;
      const w = lerp(w0, w1, k) + (pass === 0 ? 3 : 0);
      ctx.strokeStyle = pass === 0 ? outline : col;
      ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[i + 1].x, pts[i + 1].y); ctx.stroke();
    }
  }
}

function torsoPoly(ctx, a, b, wa, wb, fill, stroke = OUTLINE, lw = 2.4) {
  let dx = b.x - a.x, dy = b.y - a.y;
  const d = Math.hypot(dx, dy) || 0.0001;
  dx /= d; dy /= d;
  const nx = -dy, ny = dx;
  ctx.beginPath();
  ctx.moveTo(a.x + nx * wa, a.y + ny * wa);
  ctx.lineTo(b.x + nx * wb, b.y + ny * wb);
  ctx.quadraticCurveTo(b.x + dx * wb * 0.85, b.y + dy * wb * 0.85, b.x - nx * wb, b.y - ny * wb);
  ctx.lineTo(a.x - nx * wa, a.y - ny * wa);
  ctx.quadraticCurveTo(a.x - dx * wa * 0.65, a.y - dy * wa * 0.65, a.x + nx * wa, a.y + ny * wa);
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
}

function endPoint(a, b, extra) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const d = Math.hypot(dx, dy) || 1;
  return { x: b.x + (dx / d) * extra, y: b.y + (dy / d) * extra, dx: dx / d, dy: dy / d };
}

function drawEye(ctx, x, y, r, col, glowCol, limp) {
  if (limp) {
    ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r);
    ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r);
    ctx.stroke();
    return;
  }
  if (glowCol) glow(ctx, glowCol, 9);
  ctx.fillStyle = col; circle(ctx, x, y, r); ctx.fill();
  if (glowCol) noGlow(ctx);
  ctx.fillStyle = '#1a1420'; circle(ctx, x + r * 0.25, y, r * 0.48); ctx.fill();
}

export function enemyHeadRadius(e) {
  if (e.rigType === 'quadruped') return clamp(e.h * 0.24, 5, 22);
  if (e.rigType === 'wyvern') return clamp(e.h * 0.12, 8, 22);
  if (e.rigType === 'blob') return e.h * 0.4;
  return clamp(e.h * 0.115, 5.5, e.boss ? 17 : 12);
}

export function drawRagdollEnemy(ctx, e, time, limp = false) {
  const rig = e.rig;
  if (!rig) return;
  const P = rig.points;
  const type = e.rigType;
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (type === 'blob') drawBlob(ctx, e, P, time, limp);
  else if (type === 'quadruped') drawQuadruped(ctx, e, P, time, limp);
  else if (type === 'wyvern') drawWyvern(ctx, e, P, time, limp);
  else drawBiped(ctx, e, P, time, limp);

  // Couronne d'élite (tous les squelettes)
  if (e.elite && !e.boss) {
    let hx, hy;
    if (type === 'blob') { hx = P[0].x; hy = P[0].y - e.h * 0.55; }
    else { hx = P[R.HEAD].x; hy = P[R.HEAD].y - enemyHeadRadius(e) - 10; }
    ctx.save();
    ctx.fillStyle = '#ffd479'; ctx.strokeStyle = '#5a3a10'; ctx.lineWidth = 1.4;
    poly(ctx, [[hx - 11, hy], [hx - 11, hy - 12], [hx - 5, hy - 6], [hx, hy - 15], [hx + 5, hy - 6], [hx + 11, hy - 12], [hx + 11, hy]]);
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

// ─────────────────────────── SLIME (blob) ───────────────────────────
function drawBlob(ctx, e, P, time, limp) {
  const c1 = mixc(e, e.def.color), c2 = mixc(e, e.def.color2 || '#3d7a3a');
  const core = P[0];
  const cx = core.x, cy = core.y;
  const ring = [];
  for (let i = 1; i <= 8; i++) ring.push(P[i]);
  // Contour lisse passant par les 8 points de l'anneau ragdoll
  ctx.beginPath();
  let prev = ring[7];
  ctx.moveTo((prev.x + ring[0].x) / 2, (prev.y + ring[0].y) / 2);
  for (let i = 0; i < 8; i++) {
    const cur = ring[i], next = ring[(i + 1) % 8];
    ctx.quadraticCurveTo(cur.x, cur.y, (cur.x + next.x) / 2, (cur.y + next.y) / 2);
  }
  ctx.closePath();
  const g = ctx.createRadialGradient(cx - e.w * 0.16, cy - e.h * 0.24, 2, cx, cy, e.w * 0.72);
  g.addColorStop(0, lighten(c1, 0.45)); g.addColorStop(0.55, c1); g.addColorStop(1, c2);
  ctx.fillStyle = e.flash > 0 ? '#fff' : g; ctx.fill();
  ctx.strokeStyle = 'rgba(20,40,20,0.68)'; ctx.lineWidth = 2; ctx.stroke();
  // Reflet gélatineux
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ellipse(ctx, cx - e.facing * e.w * 0.14, cy - e.h * 0.18, e.w * 0.16, e.h * 0.1, -0.45); ctx.fill();
  // Noyau visible (physique)
  ctx.fillStyle = rgba(c2, 0.45); circle(ctx, cx, cy + e.h * 0.06, e.h * 0.13); ctx.fill();
  // Yeux
  const ex = cx + e.facing * e.w * 0.14;
  drawEye(ctx, ex - e.w * 0.09, cy - 1, 2.2, '#16241a', null, limp);
  drawEye(ctx, ex + e.w * 0.13, cy - 1, 2.1, '#16241a', null, limp);
  if (!limp) {
    ctx.fillStyle = '#fff';
    circle(ctx, ex - e.w * 0.12, cy - 3, 3.6); ctx.fill();
    circle(ctx, ex + e.w * 0.1, cy - 3, 3.4); ctx.fill();
    ctx.fillStyle = '#16241a';
    circle(ctx, ex - e.w * 0.09, cy - 1, 2.2); ctx.fill();
    circle(ctx, ex + e.w * 0.13, cy - 1, 2.1); ctx.fill();
  }
  // Bouche
  ctx.strokeStyle = '#16241a'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(ex + e.w * 0.02, cy + 4, 4, 0.15, Math.PI - 0.15); ctx.stroke();
  // Petits éclats lumineux
  if (!limp) {
    ctx.fillStyle = rgba(e.def.accent || '#c8ff9a', 0.55 + 0.25 * Math.sin(time * 5));
    star(ctx, cx - e.facing * e.w * 0.22, cy + e.h * 0.2, 3, 4, 0.3, time); ctx.fill();
  }
}

// ─────────────────────────── QUADRUPÈDES ───────────────────────────
function drawQuadruped(ctx, e, P, time, limp) {
  const k = e.kind, def = e.def;
  const scorp = k === 'sand_scorpion', salam = k === 'salamander', icy = k === 'frost_wolf';
  const c1 = mixc(e, def.color), c2 = mixc(e, def.color2), ac = mixc(e, def.accent || lighten(def.color, 0.35));
  const f = e.facing;
  const h = e.h, w = e.w;
  const pelvis = P[R.PELVIS], chest = P[R.CHEST], head = P[R.HEAD];
  const legW = clamp(h * 0.2, 3.5, 8);

  // Queue articulée (4 points ragdoll)
  const tail = [pelvis, P[R.TAIL1], P[R.TAIL2], P[R.TAIL3], P[R.TAIL4]];
  if (salam) {
    tailChain(ctx, tail, h * 0.3, h * 0.12, c2);
    // Flamme au bout de la queue
    const tip = P[R.TAIL4];
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const fg = ctx.createRadialGradient(tip.x, tip.y, 1, tip.x, tip.y, 16);
    fg.addColorStop(0, 'rgba(255,240,180,0.9)'); fg.addColorStop(0.5, 'rgba(255,140,60,0.6)'); fg.addColorStop(1, 'rgba(255,80,30,0)');
    ctx.fillStyle = fg; circle(ctx, tip.x, tip.y, 16); ctx.fill(); ctx.restore();
  } else if (scorp) {
    tailChain(ctx, tail, h * 0.28, h * 0.17, c1);
    // Dard
    const t3 = P[R.TAIL3], t4 = P[R.TAIL4];
    const ddx = t4.x - t3.x, ddy = t4.y - t3.y, dl = Math.hypot(ddx, ddy) || 1;
    const ux = ddx / dl, uy = ddy / dl;
    ctx.fillStyle = ac; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.8;
    poly(ctx, [[t4.x + ux * 11, t4.y + uy * 11], [t4.x - uy * 4, t4.y + ux * 4], [t4.x + uy * 4, t4.y - ux * 4]]);
    ctx.fill(); ctx.stroke();
  } else {
    const tailCol = icy ? lighten(c1, 0.35) : c1;
    tailChain(ctx, tail, h * 0.36, h * 0.18, tailCol);
  }

  // Pattes arrière (squelette : PELVIS -> KNEE -> FOOT)
  const backLeg = (knee, foot, col) => chain(ctx, [pelvis, knee, foot], legW, col);
  backLeg(P[R.KNEE_L], P[R.FOOT_L], mixc(e, darken(def.color2, 0.15)));
  backLeg(P[R.KNEE_R], P[R.FOOT_R], c2);
  // Pattes avant (squelette : CHEST -> ELBOW -> HAND)
  const frontLeg = (elb, hand, col) => {
    if (scorp) {
      chain(ctx, [chest, elb, hand], legW + 1, col);
      // Pince
      ctx.fillStyle = ac; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.8;
      const a = endPoint(elb, hand, h * 0.16);
      ctx.save(); ctx.translate(hand.x, hand.y); ctx.rotate(Math.atan2(a.dy, a.dx));
      ctx.beginPath(); ctx.moveTo(-2, -h * 0.08); ctx.quadraticCurveTo(h * 0.24, -h * 0.2, h * 0.34, -h * 0.04);
      ctx.quadraticCurveTo(h * 0.18, -h * 0.03, h * 0.12, 0); ctx.quadraticCurveTo(h * 0.18, h * 0.03, h * 0.34, h * 0.04);
      ctx.quadraticCurveTo(h * 0.24, h * 0.2, -2, h * 0.08); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    } else {
      chain(ctx, [chest, elb, hand], legW, col);
      // Patte / pied
      ctx.fillStyle = '#2a2228';
      const foot = endPoint(elb, hand, 2);
      rr(ctx, hand.x - 4 + foot.dx * 2, hand.y - 2, 9, 4, 2); ctx.fill();
    }
  };
  frontLeg(P[R.ELBOW_L], P[R.HAND_L], mixc(e, darken(def.color2, 0.15)));
  frontLeg(P[R.ELBOW_R], P[R.HAND_R], c2);

  // Corps : ellipse orientée entre bassin et poitrail + remplissage ragdoll
  const mx = (pelvis.x + chest.x) / 2, my = (pelvis.y + chest.y) / 2;
  const ang = Math.atan2(chest.y - pelvis.y, chest.x - pelvis.x);
  const bodyLen = Math.hypot(chest.x - pelvis.x, chest.y - pelvis.y);
  const rx = bodyLen * 0.62 + h * 0.22, ry = h * 0.34;
  ctx.save(); ctx.translate(mx, my); ctx.rotate(ang);
  const g = ctx.createLinearGradient(0, -ry, 0, ry);
  g.addColorStop(0, lighten(c1, 0.25)); g.addColorStop(1, c2);
  ctx.fillStyle = e.flash > 0 ? '#fff' : g;
  ellipse(ctx, 0, 0, rx, ry); ctx.fill();
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.2; ctx.stroke();
  if (salam) {
    // Épines dorsales luisantes le long du dos (axe torse)
    ctx.fillStyle = mixc(e, '#ffe27a'); glow(ctx, '#ff9a3a', 10);
    for (let i = -3; i <= 2; i++) {
      const px = i * (w * 0.12);
      poly(ctx, [[px - 4, -ry * 0.75], [px, -ry - 10 - (i % 2 ? 4 : 0)], [px + 4, -ry * 0.75]]); ctx.fill();
    }
    noGlow(ctx);
    ctx.fillStyle = rgba(ac, 0.55 + 0.2 * Math.sin(time * 6));
    ellipse(ctx, rx * 0.2, ry * 0.1, rx * 0.45, ry * 0.32); ctx.fill();
  } else if (scorp) {
    // Segments d'exosquelette
    ctx.strokeStyle = rgba(def.color2, 0.65); ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      const lx = i * rx * 0.34;
      ctx.beginPath(); ctx.moveTo(lx, -ry * 0.75); ctx.quadraticCurveTo(lx + 4, 0, lx, ry * 0.75); ctx.stroke();
    }
  } else {
    // Fourrure / garrot
    ctx.strokeStyle = rgba(lighten(c1, 0.3), 0.75); ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const lx = -rx * 0.5 + i * rx * 0.32;
      ctx.beginPath(); ctx.moveTo(lx, -ry * 0.75); ctx.lineTo(lx + 4, -ry * 0.35); ctx.stroke();
    }
    if (icy) {
      ctx.fillStyle = 'rgba(232,248,255,0.85)';
      poly(ctx, [[-rx * 0.4, -ry * 0.7], [-rx * 0.24, -ry * 1.25], [-rx * 0.08, -ry * 0.75], [rx * 0.06, -ry * 1.18], [rx * 0.2, -ry * 0.7]]); ctx.fill();
    }
  }
  ctx.restore();

  // Tête
  const hr = enemyHeadRadius(e);
  ctx.save();
  ctx.translate(head.x, head.y);
  ctx.scale(f, 1);
  if (salam) {
    ctx.fillStyle = e.flash > 0 ? '#fff' : c1; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.2;
    ellipse(ctx, 0, 0, hr * 1.35, hr * 0.9); ctx.fill(); ctx.stroke();
    drawEye(ctx, hr * 0.5, -hr * 0.25, 2.4, '#1a1420', '#ffe27a', limp);
    if (!limp && (e.state === 'windup' || e.state === 'attack')) {
      ctx.fillStyle = 'rgba(255,150,60,0.85)'; glow(ctx, '#ff8a3d', 14);
      circle(ctx, hr * 1.5, hr * 0.3, 5 + (e.state === 'attack' ? 4 : 0)); ctx.fill(); noGlow(ctx);
    }
  } else if (scorp) {
    ctx.fillStyle = e.flash > 0 ? '#fff' : c2; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.2;
    circle(ctx, 0, 0, hr * 0.85); ctx.fill(); ctx.stroke();
    drawEye(ctx, hr * 0.4, -hr * 0.2, 2.2, '#1a1420', '#ffe27a', limp);
    drawEye(ctx, -hr * 0.1, -hr * 0.35, 1.8, '#1a1420', '#ffe27a', limp);
  } else {
    // Loup / loup de givre
    ctx.fillStyle = e.flash > 0 ? '#fff' : c1; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.2;
    circle(ctx, 0, 0, hr); ctx.fill(); ctx.stroke();
    // Museau
    poly(ctx, [[hr * 0.55, -hr * 0.22], [hr * 1.65, hr * 0.08], [hr * 0.55, hr * 0.42]]); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1e1a24'; circle(ctx, hr * 1.62, hr * 0.08, 2.2); ctx.fill();
    // Oreilles
    ctx.fillStyle = c2;
    poly(ctx, [[-hr * 0.55, -hr * 0.5], [-hr * 0.35, -hr * 1.7], [0, -hr * 0.85]]); ctx.fill(); ctx.stroke();
    poly(ctx, [[hr * 0.1, -hr * 0.85], [hr * 0.42, -hr * 1.62], [hr * 0.68, -hr * 0.55]]); ctx.fill(); ctx.stroke();
    if (icy) {
      ctx.fillStyle = 'rgba(220,245,255,0.85)';
      poly(ctx, [[-hr * 0.3, -hr * 0.75], [-hr * 0.18, -hr * 1.25], [-hr * 0.02, -hr * 0.8]]); ctx.fill();
    }
    drawEye(ctx, hr * 0.42, -hr * 0.15, 2.3, icy ? '#8fe6ff' : '#ffcf5a', icy ? '#8fe6ff' : '#ffcf5a', limp);
    if (!limp && e.state === 'windup') {
      ctx.fillStyle = 'rgba(255,90,70,0.28)'; circle(ctx, hr * 0.3, 0, 9); ctx.fill();
    }
  }
  ctx.restore();
}

// ─────────────────────────── WYVERN (dragon) ───────────────────────────
function drawWyvern(ctx, e, P, time, limp) {
  const def = e.def, f = e.facing, h = e.h, w = e.w;
  const c1 = mixc(e, def.color), c2 = mixc(e, def.color2), ac = mixc(e, def.accent);
  const pelvis = P[R.PELVIS], chest = P[R.CHEST], head = P[R.HEAD];
  const windup = e.state === 'windup', attack = e.state === 'attack' || e.state === 'dive';

  // Queue
  const tail = [pelvis, P[R.TAIL1], P[R.TAIL2], P[R.TAIL3], P[R.TAIL4]];
  tailChain(ctx, tail, h * 0.16, h * 0.05, c2);
  const tip = P[R.TAIL4];
  ctx.fillStyle = ac; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
  poly(ctx, [[tip.x - f * 8, tip.y], [tip.x + f * 6, tip.y - 8], [tip.x + f * 10, tip.y + 4]]); ctx.fill(); ctx.stroke();

  // Ailes : membrames articulées sur CHEST -> ELBOW -> HAND (points ragdoll)
  const drawWing = (elb, hand, alpha, dark) => {
    ctx.save(); ctx.globalAlpha = alpha;
    const hingeX = chest.x - f * w * 0.04, hingeY = chest.y - h * 0.02;
    ctx.beginPath();
    ctx.moveTo(hingeX, hingeY);
    ctx.lineTo(elb.x, elb.y);
    ctx.lineTo(hand.x, hand.y);
    const mid1x = lerp(hand.x, pelvis.x, 0.35) + f * w * 0.03, mid1y = lerp(hand.y, pelvis.y, 0.35) + h * 0.2;
    const mid2x = lerp(hand.x, pelvis.x, 0.72) - f * w * 0.03, mid2y = lerp(hand.y, pelvis.y, 0.72) + h * 0.1;
    ctx.quadraticCurveTo(mid1x, mid1y, lerp(hand.x, pelvis.x, 0.56), lerp(hand.y, pelvis.y, 0.56) + h * 0.12);
    ctx.quadraticCurveTo(mid2x, mid2y, pelvis.x, pelvis.y - h * 0.04);
    ctx.closePath();
    const wg = ctx.createLinearGradient(chest.x, chest.y, hand.x, hand.y);
    wg.addColorStop(0, dark ? '#3a1214' : '#5a1c1c'); wg.addColorStop(1, dark ? '#2a0c10' : '#4a1818');
    ctx.fillStyle = e.flash > 0 ? '#fff' : wg; ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.4; ctx.stroke();
    // Doigts d'aile
    ctx.strokeStyle = mixc(e, '#7a2a24'); ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(elb.x, elb.y); ctx.lineTo(hand.x, hand.y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hand.x, hand.y); ctx.quadraticCurveTo(mid1x, mid1y, lerp(hand.x, pelvis.x, 0.56), lerp(hand.y, pelvis.y, 0.56) + h * 0.12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hand.x, hand.y); ctx.quadraticCurveTo(mid2x, mid2y, pelvis.x, pelvis.y); ctx.stroke();
    ctx.restore();
  };
  drawWing(P[R.ELBOW_L], P[R.HAND_L], 0.82, true);
  drawWing(P[R.ELBOW_R], P[R.HAND_R], 0.95, false);

  // Pattes
  const legW = clamp(h * 0.1, 5, 12);
  chain(ctx, [pelvis, P[R.KNEE_L], P[R.FOOT_L]], legW, mixc(e, c2));
  chain(ctx, [pelvis, P[R.KNEE_R], P[R.FOOT_R]], legW + 1, mixc(e, c1));
  for (const idx of [R.FOOT_L, R.FOOT_R]) {
    const ft = P[idx];
    ctx.fillStyle = '#f2e2c8';
    for (let i = -1; i <= 1; i++) {
      poly(ctx, [[ft.x + f * 2, ft.y], [ft.x + f * 10 + i * 3, ft.y + 4 + i], [ft.x + f * 5 + i * 3, ft.y - 2]]); ctx.fill();
    }
  }

  // Corps
  const ang = Math.atan2(chest.y - pelvis.y, chest.x - pelvis.x);
  const bodyR = torsoPoly(ctx, pelvis, chest, h * 0.2, h * 0.27, '#3d1416');
  const mx = (pelvis.x + chest.x) / 2, my = (pelvis.y + chest.y) / 2;
  const bl = Math.hypot(chest.x - pelvis.x, chest.y - pelvis.y);
  ctx.save(); ctx.translate(mx, my); ctx.rotate(ang);
  const bg = ctx.createLinearGradient(0, -h * 0.3, 0, h * 0.3);
  bg.addColorStop(0, mixc(e, '#5a1c1c')); bg.addColorStop(0.55, c1); bg.addColorStop(1, '#3d1416');
  ctx.fillStyle = e.flash > 0 ? '#fff' : bg;
  ellipse(ctx, 0, 0, bl * 0.62 + h * 0.1, h * 0.26); ctx.fill();
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.4; ctx.stroke();
  // Ventre luisant
  ctx.fillStyle = rgba(def.accent, 0.42 + 0.22 * Math.sin(time * 4));
  ellipse(ctx, bl * 0.12, h * 0.1, h * 0.16, h * 0.11); ctx.fill();
  ctx.restore();

  // Cou + tête
  const neck = { x: chest.x + f * w * 0.1, y: chest.y - h * 0.1 };
  chain(ctx, [chest, neck, head], clamp(h * 0.16, 8, 20), mixc(e, '#7a2a22'), OUTLINE, 2.6);
  const hr = enemyHeadRadius(e);
  ctx.save(); ctx.translate(head.x, head.y); ctx.scale(f, 1);
  ctx.fillStyle = e.flash > 0 ? '#fff' : mixc(e, '#8a3324'); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.4;
  // Crâne + museau
  ctx.beginPath();
  ctx.moveTo(-hr * 1.1, -hr * 0.4);
  ctx.lineTo(hr * 0.4, -hr * 0.75);
  ctx.lineTo(hr * 1.9, -hr * 0.05);
  ctx.lineTo(hr * 1.7, hr * 0.45);
  ctx.lineTo(hr * 0.3, hr * 0.62);
  ctx.lineTo(-hr * 1.1, hr * 0.4);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // Cornes
  ctx.fillStyle = '#e8d8c0';
  poly(ctx, [[-hr * 0.55, -hr * 0.55], [-hr * 1.5, -hr * 1.85], [-hr * 0.05, -hr * 0.72]]); ctx.fill(); ctx.stroke();
  poly(ctx, [[hr * 0.15, -hr * 0.68], [hr * 0.15, -hr * 1.8], [hr * 0.75, -hr * 0.55]]); ctx.fill(); ctx.stroke();
  // Œil
  drawEye(ctx, hr * 0.55, -hr * 0.2, 3, '#ffcf5a', '#ffcf5a', limp);
  // Gueule luisante
  if (!limp) {
    const m = windup ? 1 : 0.45;
    ctx.fillStyle = `rgba(255,${110 + Math.floor(Math.sin(time * 20) * 30)},40,${windup ? 0.9 : 0.45})`;
    glow(ctx, '#ff7a2a', windup ? 18 : 8);
    ctx.beginPath(); ctx.moveTo(hr * 0.5, hr * 0.32); ctx.lineTo(hr * 1.85, hr * 0.12 + m * 4);
    ctx.lineTo(hr * 1.5, hr * 0.52); ctx.lineTo(hr * 0.5, hr * 0.55); ctx.closePath(); ctx.fill();
    noGlow(ctx);
  }
  ctx.restore();
  if (!limp && (windup || attack)) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(head.x + f * hr * 1.6, head.y + hr * 0.4, 1, head.x + f * hr * 1.6, head.y + hr * 0.4, 26);
    g.addColorStop(0, rgba(def.accent, 0.7)); g.addColorStop(1, rgba(def.color, 0));
    ctx.fillStyle = g; circle(ctx, head.x + f * hr * 1.6, head.y + hr * 0.4, 26); ctx.fill();
    ctx.restore();
  }
}

// ─────────────────────────── BIPÈDES (monstres + gardiens) ───────────────────────────
const ROBED = new Set(['snow_wraith', 'dune_wraith', 'wind_shaman', 'fallen_seraph', 'oracle', 'god_king']);
const SKIN = {
  goblin: '#8bc45a', imp: '#ff8a4a', harpy: '#d8c8f2', fallen_seraph: '#f8e8c8',
  celestial_colossus: '#fff0c8', oracle: '#f2e2c2', god_king: '#fbeed0', mummy: '#e8d3a0',
  treant: '#6b4a32', ice_colossus: '#dff2ff', sand_colossus: '#e8b45a', mountain_titan: '#7c8798',
  yeti: '#f2f7ff', gargoyle: '#8d97a5', wind_shaman: null, lava_golem: '#3d2226',
};

function drawBiped(ctx, e, P, time, limp) {
  const k = e.kind, def = e.def, f = e.facing, h = e.h, w = e.w;
  const boss = e.boss;
  const c1 = mixc(e, def.color), c2 = mixc(e, def.color2), ac = mixc(e, def.accent || lighten(def.color, 0.35));
  const pelvis = P[R.PELVIS], chest = P[R.CHEST], head = P[R.HEAD];
  const robed = ROBED.has(k);
  const flash = e.flash > 0 && !e.corpse;
  const hp = (i) => P[i];

  const armW = clamp(h * (boss ? 0.085 : 0.13), 4, boss ? 17 : 10);
  const legW = clamp(h * (boss ? 0.095 : 0.15), 4.5, boss ? 19 : 11);
  const torsoW = Math.max(9, w * (boss ? 0.72 : 0.72));
  const dark1 = mixc(e, darken(def.color2, 0.15));

  // ── Ailes / appendices derrière le corps ──
  if (k === 'harpy') {
    const wing = (elb, hand, alpha) => {
      ctx.save(); ctx.globalAlpha = alpha;
      ctx.fillStyle = e.flash > 0 ? '#fff' : mixc(e, c2); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(chest.x, chest.y);
      ctx.lineTo(elb.x, elb.y);
      ctx.lineTo(hand.x, hand.y);
      ctx.quadraticCurveTo(hand.x - f * h * 0.12, hand.y + h * 0.2, chest.x - f * h * 0.1, chest.y + h * 0.34);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = rgba(lighten(def.color, 0.35), 0.6); ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(chest.x, chest.y); ctx.lineTo(hand.x, hand.y); ctx.stroke();
      ctx.restore();
    };
    wing(hp(R.ELBOW_L), hp(R.HAND_L), 0.85);
    wing(hp(R.ELBOW_R), hp(R.HAND_R), 0.95);
  } else if (k === 'imp') {
    const flap = Math.sin(time * 14 + e.seed) * 0.25;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(chest.x - f * w * 0.05, chest.y - h * 0.02);
      ctx.rotate(side * (0.35 + flap));
      ctx.fillStyle = e.flash > 0 ? '#fff' : mixc(e, '#5a1c22'); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.8;
      poly(ctx, [[0, 0], [-f * w * 0.7, -h * 0.34], [-f * w * 0.44, -h * 0.08], [-f * w * 0.62, h * 0.06], [-f * w * 0.1, h * 0.1]]);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  } else if (k === 'gargoyle') {
    ctx.fillStyle = e.flash > 0 ? '#fff' : mixc(e, '#4a5361'); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.2;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(chest.x, chest.y);
      ctx.quadraticCurveTo(chest.x - f * w * 0.55, chest.y - h * 0.35, chest.x - f * w * 0.5, chest.y + h * 0.12 + side * 6);
      ctx.quadraticCurveTo(chest.x - f * w * 0.26, chest.y + h * 0.05, chest.x - f * w * 0.1, chest.y + h * 0.2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      break;
    }
  } else if (k === 'god_king') {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let wi = 0; wi < 3; wi++) {
      for (const side of [-1, 1]) {
        ctx.save(); ctx.translate(chest.x, chest.y - wi * h * 0.07);
        ctx.rotate(side * (0.42 + wi * 0.34 + Math.sin(time * 2.4 + wi) * 0.12));
        const wg = ctx.createLinearGradient(0, 0, w * 0.85, 0);
        wg.addColorStop(0, rgba(def.accent, 0.55)); wg.addColorStop(1, rgba('#b58cff', 0));
        ctx.fillStyle = wg;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(w * 0.35, -h * 0.12, w * (0.86 - wi * 0.12), -h * 0.06);
        ctx.quadraticCurveTo(w * 0.4, h * 0.02, 0, h * 0.05); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
  } else if (k === 'treant') {
    // Couronne de feuillage derrière la tête
    const hy = head.y - h * 0.06;
    const blobs = [[-w * 0.3, 0, h * 0.18, '#1f5134'], [w * 0.3, -h * 0.02, h * 0.19, '#1f5134'], [0, -h * 0.14, h * 0.23, '#275f3c'],
      [-w * 0.18, -h * 0.15, h * 0.15, '#377a46'], [w * 0.2, -h * 0.17, h * 0.14, '#377a46'], [0, -h * 0.22, h * 0.14, '#4f9a53']];
    for (const [bx, by, br, col] of blobs) {
      ctx.fillStyle = flash ? '#fff' : mixc(e, col);
      circle(ctx, head.x + bx, hy + by + Math.sin(time * 1.2 + bx) * 2, br); ctx.fill();
    }
  }

  // ── Bras arrière (gauche) ──
  const armCol = robed ? mixc(e, darken(def.color, 0.22)) : mixc(e, darken(def.color2, 0.1));
  chain(ctx, [chest, hp(R.ELBOW_L), hp(R.HAND_L)], armW, armCol);
  if (boss && (k === 'sand_colossus' || k === 'mountain_titan')) {
    const hl = hp(R.HAND_L);
    ctx.fillStyle = mixc(e, def.color2); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
    circle(ctx, hl.x, hl.y, armW * 0.95); ctx.fill(); ctx.stroke();
  }

  // ── Jambes ──
  const legColL = robed ? mixc(e, darken(def.color2, 0.3)) : mixc(e, darken(def.color2, 0.18));
  const legColR = robed ? mixc(e, darken(def.color2, 0.2)) : mixc(e, def.color2);
  if (robed) {
    // Robe traînante jusqu'aux pieds ragdoll
    const fl = hp(R.FOOT_L), fr = hp(R.FOOT_R);
    const midx = (fl.x + fr.x) / 2, midy = (fl.y + fr.y) / 2;
    const sway = Math.sin(time * 2.2 + e.seed) * 4;
    const hemW = w * 0.44;
    ctx.beginPath();
    ctx.moveTo(pelvis.x - w * 0.2, pelvis.y - h * 0.02);
    ctx.quadraticCurveTo(pelvis.x - w * 0.3, pelvis.y + h * 0.18, midx - hemW + sway, midy);
    ctx.quadraticCurveTo(midx, midy + h * 0.07, midx + hemW + sway, midy);
    ctx.quadraticCurveTo(pelvis.x + w * 0.3, pelvis.y + h * 0.18, pelvis.x + w * 0.2, pelvis.y - h * 0.02);
    ctx.closePath();
    if (k === 'snow_wraith' || k === 'dune_wraith') {
      const wg = ctx.createLinearGradient(0, pelvis.y - h * 0.1, 0, midy + 8);
      wg.addColorStop(0, rgba(def.color, 0.9)); wg.addColorStop(1, rgba(def.color2, 0.08));
      ctx.fillStyle = flash ? '#fff' : wg;
      ctx.strokeStyle = 'rgba(160,220,255,0.5)'; ctx.lineWidth = 1.6; ctx.fill(); ctx.stroke();
    } else {
      const wg = ctx.createLinearGradient(0, pelvis.y - h * 0.1, 0, midy + 8);
      wg.addColorStop(0, c1); wg.addColorStop(1, darken(def.color2, 0.15));
      ctx.fillStyle = flash ? '#fff' : wg;
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.2; ctx.fill(); ctx.stroke();
    }
    // Liseré / plis de la robe
    ctx.strokeStyle = rgba(ac, 0.6); ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(pelvis.x - w * 0.1, pelvis.y + h * 0.1); ctx.quadraticCurveTo(midx - w * 0.12, (pelvis.y + midy) / 2, midx - w * 0.1 + sway, midy - 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(pelvis.x + w * 0.08, pelvis.y + h * 0.12); ctx.quadraticCurveTo(midx + w * 0.14, (pelvis.y + midy) / 2, midx + w * 0.12 + sway, midy - 2); ctx.stroke();
  } else {
    chain(ctx, [pelvis, hp(R.KNEE_L), hp(R.FOOT_L)], legW, legColL);
    chain(ctx, [pelvis, hp(R.KNEE_R), hp(R.FOOT_R)], legW, legColR);
    // Pieds / bottes aux points ragdoll
    for (const idx of [R.FOOT_L, R.FOOT_R]) {
      const ft = hp(idx);
      ctx.fillStyle = k === 'lava_golem' || k === 'gargoyle' || boss ? mixc(e, '#2a2028') : mixc(e, '#4a3020');
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.6;
      rr(ctx, ft.x - 5 + f * 2, ft.y - 4, 12, 6, 3); ctx.fill(); ctx.stroke();
    }
    if (k === 'yeti') {
      // Fourrure aux mollets
      for (const idx of [R.KNEE_L, R.KNEE_R]) {
        const kn = hp(idx);
        ctx.fillStyle = flash ? '#fff' : mixc(e, '#ffffff');
        for (let i = -1; i <= 1; i++) {
          poly(ctx, [[kn.x + i * 5 - 2, kn.y], [kn.x + i * 5, kn.y + 9], [kn.x + i * 5 + 2, kn.y]]); ctx.fill();
        }
      }
    }
    if (k === 'mummy') {
      // Bandelettes
      ctx.strokeStyle = rgba(def.color2, 0.75); ctx.lineWidth = 1.6;
      for (const [a, b] of [[R.PELVIS, R.KNEE_L], [R.KNEE_L, R.FOOT_L], [R.PELVIS, R.KNEE_R], [R.KNEE_R, R.FOOT_R]]) {
        const pa = hp(a), pb = hp(b);
        for (let t = 0.25; t < 1; t += 0.32) {
          const x = lerp(pa.x, pb.x, t), y = lerp(pa.y, pb.y, t);
          ctx.beginPath(); ctx.moveTo(x - 5, y - 2); ctx.lineTo(x + 5, y + 2); ctx.stroke();
        }
      }
    }
    if (boss && (k === 'ice_colossus' || k === 'sand_colossus' || k === 'mountain_titan')) {
      // Jambières / cristaux
      for (const idx of [R.KNEE_L, R.KNEE_R]) {
        const kn = hp(idx);
        ctx.fillStyle = mixc(e, lighten(def.color, 0.3));
        poly(ctx, [[kn.x - 7, kn.y - 4], [kn.x + f * 6, kn.y - 10], [kn.x + 8, kn.y + 3], [kn.x - 4, kn.y + 6]]);
        ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();
      }
    }
  }

  // ── Torse ragdoll ──
  const g = ctx.createLinearGradient(chest.x, chest.y - h * 0.12, pelvis.x, pelvis.y + h * 0.08);
  if (k === 'lava_golem') {
    g.addColorStop(0, mixc(e, '#6b3a32')); g.addColorStop(1, mixc(e, '#2a161a'));
  } else if (k === 'ice_colossus') {
    g.addColorStop(0, mixc(e, '#dff2ff')); g.addColorStop(0.55, mixc(e, '#9cc8f0')); g.addColorStop(1, mixc(e, '#4d78b0'));
  } else if (k === 'sand_colossus') {
    g.addColorStop(0, mixc(e, '#ffe0a0')); g.addColorStop(0.55, c1); g.addColorStop(1, c2);
  } else if (k === 'mountain_titan') {
    g.addColorStop(0, mixc(e, '#8f9aab')); g.addColorStop(0.6, mixc(e, '#5d6879')); g.addColorStop(1, mixc(e, '#343c48'));
  } else if (k === 'god_king') {
    g.addColorStop(0, mixc(e, '#7a5bc9')); g.addColorStop(0.5, mixc(e, '#5a3fb0')); g.addColorStop(1, mixc(e, '#2a1b5a'));
  } else if (k === 'celestial_colossus') {
    g.addColorStop(0, mixc(e, '#fff6dc')); g.addColorStop(1, mixc(e, '#c8a868'));
  } else if (k === 'yeti') {
    g.addColorStop(0, mixc(e, '#ffffff')); g.addColorStop(1, c2);
  } else if (k === 'treant') {
    g.addColorStop(0, mixc(e, '#6b4a32')); g.addColorStop(1, mixc(e, '#3a271c'));
  } else {
    g.addColorStop(0, lighten(c1, 0.22)); g.addColorStop(1, c2);
  }
  torsoPoly(ctx, pelvis, chest, torsoW * 0.36, torsoW * 0.47, flash ? '#fff' : g, OUTLINE, boss ? 2.8 : 2.2);

  // Détails du torse selon l'espèce
  const mx = (pelvis.x + chest.x) / 2, my = (pelvis.y + chest.y) / 2;
  const tAng = Math.atan2(chest.y - pelvis.y, chest.x - pelvis.x);
  if (k === 'lava_golem' || k === 'imp') {
    // Fissures / cœur de lave
    const pulse = 0.8 + 0.2 * Math.sin(time * 6);
    ctx.fillStyle = mixc(e, '#ffb040'); glow(ctx, '#ff7a2a', 14);
    circle(ctx, mx, my - 2, (boss ? 10 : 6) * pulse); ctx.fill(); noGlow(ctx);
    ctx.strokeStyle = rgba('#ff7a3a', 0.85); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(mx - torsoW * 0.2, my - 5); ctx.lineTo(mx - torsoW * 0.05, my + 3); ctx.lineTo(mx - torsoW * 0.12, my + 9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(mx + torsoW * 0.2, my - 7); ctx.lineTo(mx + torsoW * 0.08, my + 2); ctx.lineTo(mx + torsoW * 0.16, my + 8); ctx.stroke();
  } else if (k === 'ice_colossus') {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const cg = ctx.createRadialGradient(mx, my, 2, mx, my, 32);
    cg.addColorStop(0, '#ffffff'); cg.addColorStop(0.35, rgba(def.accent, 0.9)); cg.addColorStop(1, rgba('#78c8ff', 0));
    ctx.fillStyle = cg; circle(ctx, mx, my, 32); ctx.fill(); ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(chest.x - torsoW * 0.2, chest.y + 6); ctx.lineTo(mx, my); ctx.lineTo(chest.x + torsoW * 0.22, chest.y + 10); ctx.stroke();
    // Épaulières / pointes de glace
    ctx.fillStyle = mixc(e, '#e8f6ff'); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
    for (const sx of [-1, 1]) {
      const sxp = chest.x + sx * torsoW * 0.46, syp = chest.y + 4;
      poly(ctx, [[sxp - 9, syp + 6], [sxp + sx * 12, syp - 24], [sxp + 9, syp + 8]]); ctx.fill(); ctx.stroke();
      poly(ctx, [[sxp - 4, syp + 2], [sxp + sx * 18, syp - 6], [sxp + 4, syp + 10]]); ctx.fill(); ctx.stroke();
    }
  } else if (k === 'sand_colossus') {
    // Bandeaux dorés et gemme solaire
    ctx.fillStyle = mixc(e, '#fff0c0'); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(chest.x - torsoW * 0.34, chest.y + 10 + i * 9); ctx.quadraticCurveTo(mx, my + i * 7, pelvis.x + torsoW * 0.3, pelvis.y - 4 + i * 8); ctx.stroke();
    }
    ctx.fillStyle = mixc(e, '#ffd98a'); glow(ctx, def.accent, 12);
    star(ctx, mx, my, 9, 6, 0.5, time * 0.5); ctx.fill(); noGlow(ctx);
    // Épaulières
    for (const sx of [-1, 1]) {
      ctx.fillStyle = mixc(e, '#c98a3a'); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
      circle(ctx, chest.x + sx * torsoW * 0.44, chest.y + 5, 13); ctx.fill(); ctx.stroke();
    }
  } else if (k === 'mountain_titan') {
    // Neige sur les épaules + veines dorées
    ctx.fillStyle = 'rgba(245,251,255,0.95)';
    poly(ctx, [[chest.x - torsoW * 0.48, chest.y + 2], [chest.x - torsoW * 0.3, chest.y - 14], [chest.x - torsoW * 0.08, chest.y - 4], [chest.x - torsoW * 0.24, chest.y + 8]]); ctx.fill();
    poly(ctx, [[chest.x + torsoW * 0.5, chest.y + 2], [chest.x + torsoW * 0.3, chest.y - 13], [chest.x + torsoW * 0.12, chest.y - 4], [chest.x + torsoW * 0.3, chest.y + 8]]); ctx.fill();
    ctx.strokeStyle = rgba(def.accent, 0.7 + 0.3 * Math.sin(time * 3)); ctx.lineWidth = 2.6; glow(ctx, def.accent, 10);
    ctx.beginPath(); ctx.moveTo(chest.x - torsoW * 0.16, chest.y + 8); ctx.lineTo(mx - 3, my); ctx.lineTo(pelvis.x - torsoW * 0.1, pelvis.y - 4); ctx.stroke(); noGlow(ctx);
    for (const sx of [-1, 1]) {
      ctx.fillStyle = mixc(e, '#76818f'); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
      circle(ctx, chest.x + sx * torsoW * 0.44, chest.y + 6, 13); ctx.fill(); ctx.stroke();
    }
  } else if (k === 'treant') {
    // Écorce + fleurs lumineuses
    ctx.strokeStyle = 'rgba(20,12,10,0.5)'; ctx.lineWidth = 2.4;
    for (const lx of [-0.2, 0, 0.2]) {
      ctx.beginPath(); ctx.moveTo(mx + lx * torsoW, chest.y + 6); ctx.quadraticCurveTo(mx + lx * torsoW + 5, my, pelvis.x + lx * torsoW, pelvis.y - 2); ctx.stroke();
    }
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = rgba(def.accent, 0.75); circle(ctx, chest.x + Math.cos(i * 1.7) * torsoW * 0.3, my + Math.sin(i * 2.1) * 8, 3.2); ctx.fill();
    }
  } else if (k === 'god_king') {
    ctx.fillStyle = mixc(e, '#ffe2a0'); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
    poly(ctx, [[chest.x - torsoW * 0.26, chest.y + 4], [chest.x + torsoW * 0.26, chest.y + 4], [mx + torsoW * 0.14, my + 4], [mx, my + 12], [mx - torsoW * 0.14, my + 4]]); ctx.fill(); ctx.stroke();
    ctx.fillStyle = mixc(e, '#ffe2a0');
    star(ctx, mx, chest.y + 18, 8, 4, 0.35, 0); ctx.fill();
    // Bordure dorée de la robe
    ctx.strokeStyle = rgba('#ffe2a0', 0.95); ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(pelvis.x - torsoW * 0.34, pelvis.y + 2); ctx.quadraticCurveTo(pelvis.x, pelvis.y + 8, pelvis.x + torsoW * 0.34, pelvis.y + 2); ctx.stroke();
  } else if (k === 'celestial_colossus') {
    ctx.fillStyle = mixc(e, '#e8c272'); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
    poly(ctx, [[chest.x, chest.y + 4], [mx + torsoW * 0.24, my], [chest.x, my + 8], [mx - torsoW * 0.24, my]]); ctx.fill(); ctx.stroke();
    ctx.fillStyle = mixc(e, '#fff6d0'); star(ctx, chest.x, my, 7, 4, 0.35, 0); ctx.fill();
    for (const sx of [-1, 1]) {
      ctx.fillStyle = mixc(e, '#ffe9b8'); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
      circle(ctx, chest.x + sx * torsoW * 0.42, chest.y + 3, 11); ctx.fill(); ctx.stroke();
    }
  } else if (k === 'oracle' || k === 'fallen_seraph') {
    // Cœur lumineux / étole
    ctx.fillStyle = rgba(ac, 0.85);
    poly(ctx, [[chest.x - 4, chest.y + 4], [chest.x + 4, chest.y + 4], [mx + 3, my], [mx, my + 7], [mx - 3, my]]); ctx.fill();
  } else if (k === 'yeti') {
    // Pointes de fourrure
    ctx.fillStyle = mixc(e, c1);
    for (let i = 0; i < 5; i++) {
      const lx = chest.x - torsoW * 0.36 + i * torsoW * 0.18;
      poly(ctx, [[lx - 5, chest.y - 2], [lx, chest.y - 12], [lx + 5, chest.y - 1]]); ctx.fill();
    }
    ctx.fillStyle = mixc(e, '#8ec5ff');
    poly(ctx, [[chest.x - 8, chest.y - 8], [chest.x - 14, chest.y - 26], [chest.x - 2, chest.y - 12]]); ctx.fill();
    poly(ctx, [[chest.x + 4, chest.y - 12], [chest.x + 14, chest.y - 28], [chest.x + 14, chest.y - 8]]); ctx.fill();
  } else if (k === 'mummy') {
    ctx.strokeStyle = rgba(def.color2, 0.8); ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const t = 0.15 + i * 0.22;
      const cx = lerp(pelvis.x, chest.x, t), cy = lerp(pelvis.y, chest.y, t);
      ctx.beginPath(); ctx.moveTo(cx - torsoW * 0.32, cy - 3); ctx.lineTo(cx, cy + 3); ctx.lineTo(cx + torsoW * 0.32, cy - 2); ctx.stroke();
    }
  } else if (k === 'gargoyle') {
    ctx.fillStyle = mixc(e, '#9aa4b2'); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
    ellipse(ctx, mx, my, torsoW * 0.26, h * 0.1); ctx.fill(); ctx.stroke();
  } else if (k === 'wind_shaman') {
    // Plumes / talisman
    ctx.fillStyle = rgba(ac, 0.8);
    for (let i = -1; i <= 1; i++) { poly(ctx, [[mx + i * 6, my], [mx + i * 8, my + 12], [mx + i * 6 + 3, my + 2]]); ctx.fill(); }
  }

  // ── Bras avant (droit) + arme ──
  chain(ctx, [chest, hp(R.ELBOW_R), hp(R.HAND_R)], armW, robed ? c1 : mixc(e, darken(def.color, 0.05)));
  const hand = hp(R.HAND_R), elbow = hp(R.ELBOW_R);
  const d = endPoint(elbow, hand, 1);
  // Détails de bras / mains par espèce
  if (k === 'treant') {
    // Griffes-branches
    ctx.strokeStyle = mixc(e, '#5a3d28'); ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      const a = Math.atan2(d.dy, d.dx) + i * 0.5;
      ctx.beginPath(); ctx.moveTo(hand.x, hand.y); ctx.lineTo(hand.x + Math.cos(a) * 13, hand.y + Math.sin(a) * 13); ctx.stroke();
    }
    ctx.fillStyle = mixc(e, '#3f8a4a'); circle(ctx, hand.x, hand.y, 8); ctx.fill();
    ctx.fillStyle = mixc(e, '#67b85c'); circle(ctx, hand.x + 2, hand.y - 3, 4); ctx.fill();
  } else if (k === 'lava_golem' || boss) {
    ctx.fillStyle = k === 'ice_colossus' ? mixc(e, '#cfe9ff') : k === 'sand_colossus' ? mixc(e, '#e8b45a') : k === 'mountain_titan' ? mixc(e, '#5a6472') : mixc(e, '#5a2e2a');
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
    circle(ctx, hand.x, hand.y, armW * (boss ? 0.95 : 0.82)); ctx.fill(); ctx.stroke();
    if (k === 'lava_golem') {
      ctx.strokeStyle = '#ff8a3d'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(hand.x - 4, hand.y - 2); ctx.lineTo(hand.x + 2, hand.y + 4); ctx.lineTo(hand.x - 1, hand.y + 7); ctx.stroke();
    } else if (k === 'ice_colossus') {
      ctx.fillStyle = mixc(e, '#e8f6ff');
      poly(ctx, [[hand.x, hand.y], [hand.x + d.dx * 18, hand.y + d.dy * 18], [hand.x + 6, hand.y + 6]]); ctx.fill();
    }
  } else if (k === 'yeti' || k === 'gargoyle' || k === 'celestial_colossus') {
    ctx.fillStyle = k === 'yeti' ? mixc(e, '#bfd7ee') : k === 'gargoyle' ? mixc(e, '#6b7584') : mixc(e, '#ffe9b8');
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
    circle(ctx, hand.x, hand.y, armW * 0.85); ctx.fill(); ctx.stroke();
  } else if (k === 'mummy') {
    ctx.fillStyle = mixc(e, def.color); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.8;
    circle(ctx, hand.x, hand.y, 4.5); ctx.fill(); ctx.stroke();
  } else if (k === 'fallen_seraph' || k === 'oracle') {
    ctx.fillStyle = mixc(e, '#f8e8c8'); circle(ctx, hand.x, hand.y, 5); ctx.fill();
  } else if (k === 'wind_shaman' || k === 'harpy') {
    ctx.fillStyle = mixc(e, k === 'harpy' ? '#d8c8f2' : '#a7d8e6'); circle(ctx, hand.x, hand.y, 4.2); ctx.fill();
  } else if (k === 'imp') {
    ctx.strokeStyle = c1; ctx.lineWidth = 3.4;
    for (let i = -1; i <= 1; i++) {
      const a = Math.atan2(d.dy, d.dx) + i * 0.42;
      ctx.beginPath(); ctx.moveTo(hand.x, hand.y); ctx.lineTo(hand.x + Math.cos(a) * 9, hand.y + Math.sin(a) * 9); ctx.stroke();
    }
    if (!limp && e.state === 'windup') { glow(ctx, '#ff7a3a', 12); ctx.fillStyle = '#ffd06a'; circle(ctx, hand.x, hand.y, 5); ctx.fill(); noGlow(ctx); }
  } else {
    ctx.fillStyle = c1; circle(ctx, hand.x, hand.y, Math.max(2.6, armW * 0.58)); ctx.fill();
  }

  // Armes portées (alignées sur l'avant-bras ragdoll)
  if (k === 'goblin') {
    const tip = endPoint(elbow, hand, 22);
    ctx.strokeStyle = '#d8dee8'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(hand.x - d.dx * 4, hand.y - d.dy * 4); ctx.lineTo(tip.x, tip.y); ctx.stroke();
    ctx.strokeStyle = mixc(e, c1); ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(hand.x - d.dx * 8, hand.y - d.dy * 8); ctx.lineTo(hand.x + d.dx * 2, hand.y + d.dy * 2); ctx.stroke();
  } else if (k === 'wind_shaman') {
    const top = endPoint(elbow, hand, -h * 0.5), bot = endPoint(elbow, hand, h * 0.26);
    ctx.strokeStyle = '#6b5236'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bot.x, bot.y); ctx.lineTo(top.x, top.y); ctx.stroke();
    const pulse = 1 + (e.state === 'windup' ? 0.5 * Math.sin(time * 20) : 0.08 * Math.sin(time * 5));
    ctx.strokeStyle = '#a7f0ff'; ctx.lineWidth = 2.4; glow(ctx, '#a7f0ff', 10);
    ctx.beginPath(); ctx.arc(top.x, top.y, 9 * pulse, time * 5, time * 5 + 4.4); ctx.stroke();
    ctx.beginPath(); ctx.arc(top.x, top.y, 5 * pulse, -time * 6, -time * 6 + 3.6); ctx.stroke();
    ctx.fillStyle = 'rgba(200,248,255,0.75)'; circle(ctx, top.x, top.y, 3); ctx.fill(); noGlow(ctx);
  } else if (k === 'fallen_seraph') {
    const tip = endPoint(elbow, hand, h * 0.85);
    const bx = hand.x - d.dx * h * 0.22, by = hand.y - d.dy * h * 0.22;
    ctx.strokeStyle = '#ffe8b0'; ctx.lineWidth = 3.6; ctx.lineCap = 'round'; glow(ctx, '#ffd479', 9);
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tip.x, tip.y); ctx.stroke();
    noGlow(ctx);
  } else if (k === 'oracle') {
    const ox = hand.x + f * 6, oy = hand.y - 4;
    const orbR = 7 + (e.state === 'windup' ? 4 * Math.abs(Math.sin(time * 16)) : 1.5 * Math.sin(time * 4));
    if (!limp) {
      ctx.fillStyle = rgba('#ffe9a8', 0.92); glow(ctx, '#ffe07a', 16); circle(ctx, ox, oy, orbR); ctx.fill(); noGlow(ctx);
      ctx.fillStyle = '#fff'; circle(ctx, ox - 2, oy - 2, orbR * 0.35); ctx.fill();
      ctx.strokeStyle = 'rgba(255,230,160,0.65)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(ox, oy, orbR * 1.9, orbR * 0.7, time * 1.4, 0, TAU); ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(180,160,130,0.6)'; circle(ctx, ox, oy, 5); ctx.fill();
    }
  } else if (k === 'celestial_colossus') {
    const top = endPoint(elbow, hand, -h * 0.55);
    ctx.strokeStyle = '#6b5236'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(hand.x + d.dx * 8, hand.y + d.dy * 8); ctx.lineTo(top.x, top.y); ctx.stroke();
    ctx.save(); ctx.translate(top.x, top.y); ctx.rotate(Math.atan2(top.y - hand.y, top.x - hand.x) + Math.PI / 2);
    ctx.fillStyle = mixc(e, '#ffe2a0'); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.2;
    rr(ctx, -16, -8, 32, 16, 4); ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (k === 'god_king') {
    const top = endPoint(elbow, hand, -h * 0.62);
    const sg = ctx.createLinearGradient(hand.x, hand.y, top.x, top.y);
    sg.addColorStop(0, mixc(e, '#ffe9a8')); sg.addColorStop(1, '#ffffff');
    ctx.fillStyle = sg; glow(ctx, def.accent, 16);
    const nx = -d.dy, ny = d.dx;
    poly(ctx, [[hand.x + nx * 5, hand.y + ny * 5], [top.x + nx * 3, top.y + ny * 3], [top.x - d.dx * 12, top.y - d.dy * 12], [top.x - nx * 3, top.y - ny * 3], [hand.x - nx * 5, hand.y - ny * 5]]);
    ctx.fill(); noGlow(ctx);
    ctx.fillStyle = mixc(e, '#ffe2a0'); rr(ctx, hand.x - 9, hand.y - 4, 18, 5, 2); ctx.fill();
  }

  // ── Tête ──
  const hr = enemyHeadRadius(e);
  ctx.save();
  ctx.translate(head.x, head.y);
  ctx.scale(f, 1);
  const headCol = SKIN[k] ? mixc(e, SKIN[k]) : (robed ? c2 : c1);
  // Capuche / coiffure derrière la tête
  if (k === 'snow_wraith' || k === 'dune_wraith' || k === 'wind_shaman' || k === 'oracle') {
    ctx.fillStyle = e.flash > 0 ? '#fff' : mixc(e, def.color2);
    ctx.beginPath(); ctx.ellipse(0, -2, hr * 1.45, hr * 1.6, 0, Math.PI * 0.9, Math.PI * 2.1); ctx.quadraticCurveTo(hr * 0.8, hr * 0.7, 0, hr * 0.6); ctx.quadraticCurveTo(-hr * 0.8, hr * 0.7, -hr * 1.4, -2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#12203a'; ellipse(ctx, 0, 0, hr * 0.92, hr * 0.8); ctx.fill();
    drawEye(ctx, hr * 0.28, -hr * 0.1, 2.4, mixc(e, '#c8f4ff'), k === 'dune_wraith' ? '#ffd27a' : '#9fe8ff', limp);
    drawEye(ctx, hr * 0.72, -hr * 0.1, 2.2, mixc(e, '#c8f4ff'), k === 'dune_wraith' ? '#ffd27a' : '#9fe8ff', limp);
  } else {
    // Tête standard
    const shape = (k === 'lava_golem' || k === 'gargoyle' || k === 'ice_colossus' || k === 'celestial_colossus' || k === 'mountain_titan' || k === 'god_king') && boss;
    ctx.fillStyle = e.flash > 0 ? '#fff' : headCol; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.2;
    if (k === 'lava_golem' || k === 'gargoyle' || k === 'treant' || k === 'mountain_titan') {
      rr(ctx, -hr * 0.95, -hr * 0.9, hr * 1.9, hr * 1.8, hr * 0.35); ctx.fill(); ctx.stroke();
    } else {
      circle(ctx, 0, 0, hr); ctx.fill(); ctx.stroke();
    }
    // Coiffures / casques / cornes
    if (k === 'goblin') {
      ctx.fillStyle = headCol;
      poly(ctx, [[-hr * 0.7, -hr * 0.2], [-hr * 2.1, -hr * 0.7], [-hr * 0.75, hr * 0.35]]); ctx.fill(); ctx.stroke();
      poly(ctx, [[hr * 0.7, -hr * 0.2], [hr * 2.0, -hr * 0.75], [hr * 0.8, hr * 0.3]]); ctx.fill(); ctx.stroke();
      drawEye(ctx, hr * 0.15, -hr * 0.1, 2.4, '#ffe27a', null, limp);
      drawEye(ctx, hr * 0.65, -hr * 0.1, 2.2, '#ffe27a', null, limp);
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(hr * 0.3, hr * 0.45); ctx.lineTo(hr * 0.6, hr * 0.5); ctx.stroke();
    } else if (k === 'yeti') {
      // Cornes de glace + yeux
      ctx.fillStyle = mixc(e, '#8ec5ff');
      poly(ctx, [[-hr * 0.7, -hr * 0.55], [-hr * 1.1, -hr * 1.55], [-hr * 0.2, -hr * 0.85]]); ctx.fill(); ctx.stroke();
      poly(ctx, [[hr * 0.35, -hr * 0.9], [hr * 1.05, -hr * 1.6], [hr * 0.85, -hr * 0.55]]); ctx.fill(); ctx.stroke();
      drawEye(ctx, hr * 0.25, -hr * 0.15, 2.5, '#1a2a4a', null, limp);
      drawEye(ctx, hr * 0.68, -hr * 0.15, 2.5, '#1a2a4a', null, limp);
      ctx.fillStyle = '#fff'; poly(ctx, [[hr * 0.35, hr * 0.35], [hr * 0.5, hr * 0.58], [hr * 0.64, hr * 0.35]]); ctx.fill();
    } else if (k === 'lava_golem') {
      ctx.fillStyle = mixc(e, '#ffcf5a'); glow(ctx, '#ff8a3a', 8);
      rr(ctx, -hr * 0.5, -hr * 0.25, hr * 0.72, 4, 2); ctx.fill(); rr(ctx, hr * 0.28, -hr * 0.25, hr * 0.72, 4, 2); ctx.fill(); noGlow(ctx);
      if (limp) drawEye(ctx, -hr * 0.15, -hr * 0.1, 2.4, '#ffcf5a', null, true), drawEye(ctx, hr * 0.62, -hr * 0.1, 2.4, '#ffcf5a', null, true);
    } else if (k === 'imp') {
      ctx.fillStyle = '#f2e2c8'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.8;
      poly(ctx, [[-hr * 0.55, -hr * 0.55], [-hr * 1.1, -hr * 1.7], [-hr * 0.05, -hr * 0.85]]); ctx.fill(); ctx.stroke();
      poly(ctx, [[hr * 0.3, -hr * 0.8], [hr * 1.15, -hr * 1.65], [hr * 0.8, -hr * 0.5]]); ctx.fill(); ctx.stroke();
      drawEye(ctx, hr * 0.2, -hr * 0.12, 2.5, '#ffe27a', null, limp);
      drawEye(ctx, hr * 0.65, -hr * 0.12, 2.3, '#ffe27a', null, limp);
    } else if (k === 'harpy') {
      ctx.fillStyle = mixc(e, def.color2);
      poly(ctx, [[-hr * 0.1, -hr * 0.85], [-hr * 0.9, -hr * 1.8], [hr * 0.05, -hr * 1.1], [-hr * 0.35, -hr * 1.65], [hr * 0.5, -hr * 0.8]]); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f2b24a'; poly(ctx, [[hr * 0.7, -hr * 0.05], [hr * 1.75, hr * 0.22], [hr * 0.7, hr * 0.42]]); ctx.fill(); ctx.stroke();
      drawEye(ctx, hr * 0.4, -hr * 0.2, 2.3, '#ffe27a', null, limp);
    } else if (k === 'gargoyle') {
      ctx.fillStyle = mixc(e, '#3a424e');
      poly(ctx, [[-hr * 0.5, -hr * 0.7], [-hr * 1.0, -hr * 1.9], [hr * 0.05, -hr * 0.95]]); ctx.fill(); ctx.stroke();
      poly(ctx, [[hr * 0.3, -hr * 0.9], [hr * 1.15, -hr * 1.85], [hr * 0.9, -hr * 0.6]]); ctx.fill(); ctx.stroke();
      drawEye(ctx, hr * 0.25, -hr * 0.05, 2.5, e.state === 'windup' || e.state === 'attack' ? '#ff8a3a' : '#ffcf5a', '#ff9a3a', limp);
      drawEye(ctx, hr * 0.7, -hr * 0.05, 2.3, e.state === 'windup' || e.state === 'attack' ? '#ff8a3a' : '#ffcf5a', '#ff9a3a', limp);
    } else if (k === 'fallen_seraph') {
      ctx.strokeStyle = mixc(e, '#ffb85a'); ctx.lineWidth = 2.6; glow(ctx, '#ffb85a', 10);
      ellipse(ctx, 0, -hr * 1.25, hr * 1.35, hr * 0.3); ctx.stroke(); noGlow(ctx);
      drawEye(ctx, hr * 0.3, -hr * 0.1, 2.5, '#ffe27a', null, limp);
    } else if (k === 'celestial_colossus') {
      ctx.fillStyle = mixc(e, '#b08a4a');
      poly(ctx, [[-hr * 0.75, -hr * 0.65], [-hr * 0.45, -hr * 1.65], [hr * 0.1, -hr * 1.45], [hr * 0.7, -hr * 0.75]]); ctx.fill(); ctx.stroke();
      ctx.fillStyle = mixc(e, '#ffe27a'); glow(ctx, '#ffe07a', 8);
      rr(ctx, -hr * 0.5, -hr * 0.15, hr * 1.0, 5, 2); ctx.fill(); noGlow(ctx);
      if (limp) { drawEye(ctx, -hr * 0.15, -hr * 0.05, 2.2, '#ffe27a', null, true); drawEye(ctx, hr * 0.35, -hr * 0.05, 2.2, '#ffe27a', null, true); }
    } else if (k === 'treant') {
      ctx.fillStyle = '#140d0c';
      ellipse(ctx, -hr * 0.35, -hr * 0.05, hr * 0.22, hr * 0.14); ctx.fill();
      ellipse(ctx, hr * 0.35, -hr * 0.05, hr * 0.22, hr * 0.14); ctx.fill();
      if (limp) { drawEye(ctx, -hr * 0.35, -hr * 0.05, 2.2, def.accent, null, true); drawEye(ctx, hr * 0.35, -hr * 0.05, 2.2, def.accent, null, true); }
      else { ctx.fillStyle = mixc(e, def.accent); glow(ctx, def.accent, 12); ellipse(ctx, -hr * 0.3, -hr * 0.05, hr * 0.12, hr * 0.08); ctx.fill(); ellipse(ctx, hr * 0.4, -hr * 0.05, hr * 0.12, hr * 0.08); ctx.fill(); noGlow(ctx); }
      ctx.fillStyle = '#140d0c'; ellipse(ctx, 0, hr * 0.42, hr * 0.3, hr * 0.1); ctx.fill();
    } else if (k === 'ice_colossus') {
      ctx.fillStyle = mixc(e, '#e8f6ff');
      poly(ctx, [[-hr * 0.7, -hr * 0.6], [-hr * 0.45, -hr * 1.95], [0, -hr * 1.25], [hr * 0.5, -hr * 1.9], [hr * 0.75, -hr * 0.6]]); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1c4a80'; poly(ctx, [[-hr * 0.45, -hr * 0.2], [0, -hr * 0.35], [hr * 0.5, -hr * 0.2], [0, -hr * 0.02]]); ctx.fill();
      drawEye(ctx, 0, -hr * 0.18, 3, def.accent, def.accent, limp);
    } else if (k === 'sand_colossus') {
      ctx.fillStyle = mixc(e, '#fff0c0');
      star(ctx, 0, -hr * 1.15, hr * 0.95, 8, 0.42, time * 0.4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = mixc(e, '#3a2410');
      rr(ctx, -hr * 0.55, -hr * 0.12, hr * 0.5, 5, 2); ctx.fill(); rr(ctx, hr * 0.1, -hr * 0.12, hr * 0.5, 5, 2); ctx.fill();
      if (limp) { drawEye(ctx, -hr * 0.3, -hr * 0.05, 2.2, '#ffd98a', null, true); drawEye(ctx, hr * 0.35, -hr * 0.05, 2.2, '#ffd98a', null, true); }
    } else if (k === 'mountain_titan') {
      ctx.fillStyle = 'rgba(245,251,255,0.95)';
      poly(ctx, [[-hr * 0.95, -hr * 0.45], [-hr * 0.2, -hr * 1.1], [hr * 0.2, -hr * 1.1], [hr * 0.95, -hr * 0.45], [hr * 0.4, -hr * 0.62], [0, -hr * 0.75], [-hr * 0.4, -hr * 0.62]]); ctx.fill();
      drawEye(ctx, -hr * 0.3, -hr * 0.05, 2.6, def.accent, def.accent, limp);
      drawEye(ctx, hr * 0.38, -hr * 0.05, 2.6, def.accent, def.accent, limp);
    } else if (k === 'god_king') {
      ctx.fillStyle = mixc(e, '#ffe07a'); glow(ctx, def.accent, 12);
      poly(ctx, [[-hr * 1.0, -hr * 0.55], [-hr * 1.2, -hr * 1.7], [-hr * 0.5, -hr * 1.05], [0, -hr * 1.9], [hr * 0.5, -hr * 1.05], [hr * 1.2, -hr * 1.7], [hr * 1.0, -hr * 0.55]]); ctx.fill(); noGlow(ctx);
      ctx.strokeStyle = mixc(e, '#ffe9a8'); ctx.lineWidth = 2.6;
      ellipse(ctx, 0, -hr * 1.1, hr * 1.55, hr * 0.35); ctx.stroke();
      drawEye(ctx, hr * 0.1, -hr * 0.1, 2.8, '#ffd479', '#ffe07a', limp);
      drawEye(ctx, hr * 0.55, -hr * 0.1, 2.6, '#ffd479', '#ffe07a', limp);
    } else if (k === 'mummy') {
      ctx.strokeStyle = rgba(def.color2, 0.85); ctx.lineWidth = 1.8;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath(); ctx.moveTo(-hr * 0.85, i * hr * 0.35 - 3); ctx.lineTo(0, i * hr * 0.35 + 3); ctx.lineTo(hr * 0.85, i * hr * 0.35 - 3); ctx.stroke();
      }
      drawEye(ctx, hr * 0.2, -hr * 0.12, 2.3, '#ffe27a', null, limp);
      drawEye(ctx, hr * 0.6, -hr * 0.12, 2.2, '#ffe27a', null, limp);
    } else {
      drawEye(ctx, hr * 0.2, -hr * 0.15, 2.4, '#ffe27a', null, limp);
      drawEye(ctx, hr * 0.65, -hr * 0.15, 2.2, '#ffe27a', null, limp);
    }
  }
  ctx.restore();
}


// ─────────────────────────── PNJ (anciens et forgerons) ───────────────────────────
const NPC_ROBE = {
  0: ['#4f7a6e', '#2c4a44'], 1: ['#6f7fb8', '#3f4c7a'], 2: ['#7a4a4e', '#44262c'],
  3: ['#8a7a6a', '#4f4338'], 4: ['#c9b8f0', '#5a4a8c'],
};

export function drawRagdollNPC(ctx, n, time, near) {
  const rig = n.rig;
  if (!rig) return;
  const P = rig.points;
  const pelvis = P[R.PELVIS], chest = P[R.CHEST], head = P[R.HEAD];
  const f = n.facing || 1;
  const gy = groundY(n.x);
  ctx.save();
  // Ombre
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ellipse(ctx, n.x, gy + 2, 22, 5); ctx.fill();

  if (n.kind === 'elder') {
    const cols = NPC_ROBE[n.region] || ['#4f7a6e', '#2c4a44'];
    // Jambes sous la robe
    chain(ctx, [pelvis, P[R.KNEE_L], P[R.FOOT_L]], 5.5, cols[1]);
    chain(ctx, [pelvis, P[R.KNEE_R], P[R.FOOT_R]], 5.5, cols[1]);
    // Robe drapée entre torse, bassin et pieds ragdoll
    const fl = P[R.FOOT_L], fr = P[R.FOOT_R];
    const hemCx = (fl.x + fr.x) / 2, hemY = (fl.y + fr.y) / 2;
    const sway = Math.sin(time * 1.6 + n.phase) * 2.5;
    const rg = ctx.createLinearGradient(0, chest.y, 0, hemY);
    rg.addColorStop(0, cols[0]); rg.addColorStop(1, cols[1]);
    ctx.fillStyle = rg; ctx.strokeStyle = '#1a1420'; ctx.lineWidth = 2.2; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(chest.x - 11, chest.y + 8);
    ctx.quadraticCurveTo(chest.x - 12, pelvis.y + 12, hemCx - 17 + sway, hemY);
    ctx.quadraticCurveTo(hemCx, hemY + 5, hemCx + 17 + sway, hemY);
    ctx.quadraticCurveTo(chest.x + 12, pelvis.y + 12, chest.x + 11, chest.y + 8);
    ctx.quadraticCurveTo(chest.x, chest.y - 2, chest.x - 11, chest.y + 8);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Étole
    ctx.strokeStyle = rgba('#e8e2d6', 0.75); ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(chest.x - 4, chest.y + 8); ctx.lineTo(chest.x + 1 + sway * 0.3, pelvis.y + 16); ctx.stroke();
    // Bras arrière
    chain(ctx, [chest, P[R.ELBOW_L], P[R.HAND_L]], 5.5, cols[1]);
    // Tête, barbe et capuche
    const hr = enemyHeadRadius({ rigType: 'biped', h: 78, boss: false });
    ctx.save(); ctx.translate(head.x, head.y); ctx.scale(f, 1);
    ctx.fillStyle = '#d9b78e'; ctx.strokeStyle = '#1a1420'; ctx.lineWidth = 2.2;
    circle(ctx, 0, 0, hr); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e8e2d6';
    ctx.beginPath(); ctx.moveTo(-hr * 0.78, hr * 0.25); ctx.quadraticCurveTo(0, hr * 2.1, hr * 0.78, hr * 0.25); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3a3048';
    ctx.beginPath(); ctx.arc(0, -hr * 0.1, hr * 1.25, Math.PI * 0.92, Math.PI * 2.08); ctx.lineTo(hr, hr * 0.3); ctx.lineTo(-hr, hr * 0.3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1a1420'; circle(ctx, -hr * 0.3, -hr * 0.05, 1.3); ctx.fill(); circle(ctx, hr * 0.3, -hr * 0.05, 1.3); ctx.fill();
    ctx.restore();
    // Bras avant + bâton maintenu par la main ragdoll
    chain(ctx, [chest, P[R.ELBOW_R], P[R.HAND_R]], 5.5, cols[0]);
    const hand = P[R.HAND_R], elb = P[R.ELBOW_R];
    const hdir = endPoint(elb, hand, 1);
    const topX = hand.x - hdir.dx * 8, topY = hand.y - 66;
    const botX = hand.x - hdir.dx * 6, botY = gy;
    ctx.strokeStyle = '#6b4a2e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(botX, Math.min(botY, hand.y + 8)); ctx.lineTo(topX, topY); ctx.stroke();
    ctx.fillStyle = '#8fe6ff'; glow(ctx, '#8fe6ff', 12); circle(ctx, topX, topY - 4, 5.5); ctx.fill(); noGlow(ctx);
    ctx.fillStyle = '#d9b78e'; circle(ctx, hand.x, hand.y, 3.5); ctx.fill();
  } else {
    // Forgeron : tablier, marteau
    chain(ctx, [pelvis, P[R.KNEE_L], P[R.FOOT_L]], 7, '#33303e');
    chain(ctx, [pelvis, P[R.KNEE_R], P[R.FOOT_R]], 7, '#33303e');
    for (const idx of [R.FOOT_L, R.FOOT_R]) {
      const ft = P[idx];
      ctx.fillStyle = '#2a1d18'; ctx.strokeStyle = '#1a1420'; ctx.lineWidth = 1.8;
      rr(ctx, ft.x - 5 + f * 2, ft.y - 5, 12, 6, 3); ctx.fill(); ctx.stroke();
    }
    torsoPoly(ctx, pelvis, chest, 15, 18, '#3f3a4a', '#1a1420', 2.2);
    // Tablier
    ctx.fillStyle = '#7a5236'; ctx.strokeStyle = '#1a1420'; ctx.lineWidth = 1.8;
    poly(ctx, [[chest.x - 9, chest.y + 9], [chest.x + 9, chest.y + 9], [pelvis.x + 11, pelvis.y + 12], [pelvis.x - 11, pelvis.y + 12]]);
    ctx.fill(); ctx.stroke();
    // Bras arrière
    chain(ctx, [chest, P[R.ELBOW_L], P[R.HAND_L]], 6.5, '#555062');
    // Tête
    const hr = enemyHeadRadius({ rigType: 'biped', h: 80, boss: false });
    ctx.save(); ctx.translate(head.x, head.y); ctx.scale(f, 1);
    ctx.fillStyle = '#d9a06e'; ctx.strokeStyle = '#1a1420'; ctx.lineWidth = 2.2;
    circle(ctx, 0, 0, hr); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3a2a22';
    ctx.beginPath(); ctx.arc(0, -hr * 0.15, hr * 1.08, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#241a18'; rr(ctx, -hr * 0.5, hr * 0.18, hr, hr * 0.42, 2); ctx.fill();
    ctx.fillStyle = '#1a1420'; circle(ctx, -hr * 0.32, -hr * 0.05, 1.4); ctx.fill(); circle(ctx, hr * 0.32, -hr * 0.05, 1.4); ctx.fill();
    ctx.restore();
    // Bras avant + marteau
    chain(ctx, [chest, P[R.ELBOW_R], P[R.HAND_R]], 6.5, '#4a4558');
    const hand = P[R.HAND_R], elb = P[R.ELBOW_R];
    const d = endPoint(elb, hand, 1);
    const hx = hand.x + d.dx * 8, hy = hand.y - 24;
    ctx.strokeStyle = '#6b4a2e'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(hand.x - d.dx * 5, hand.y + 6); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(Math.atan2(hy - hand.y, hx - hand.x) + Math.PI / 2);
    ctx.fillStyle = '#9aa4b2'; ctx.strokeStyle = '#1a1420'; ctx.lineWidth = 2;
    rr(ctx, -11, -6, 22, 11, 2.5); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#d9a06e'; circle(ctx, hand.x, hand.y, 3.8); ctx.fill();
  }

  // Bulle de dialogue
  ctx.save();
  const bob = Math.sin(time * 1.9 + n.phase) * 1.4;
  const bx = head.x, by = head.y - 42 + bob;
  ctx.fillStyle = near ? '#fff2c8' : '#ffe6b0'; ctx.strokeStyle = '#2a1d14'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(bx - 11, by - 11, 22, 18, 6); ctx.fill(); ctx.stroke();
  poly(ctx, [[bx - 4, by + 6], [bx + 4, by + 6], [bx, by + 13]]); ctx.fill();
  ctx.fillStyle = '#3a2718'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('…', bx, by - 1);
  ctx.restore();
  ctx.restore();
}
