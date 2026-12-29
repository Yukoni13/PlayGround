// Rendu des armes, du ragdoll joueur, des objets et des effets
import { WEAPONS, RARITY, ORIGINAL_IDS, PLAYER_BASE } from './config.js';
import { clamp, lerp, hash, groundY } from './world.js';
import { TAU, css, rgba, circle, ellipse, poly, rr, glow, noGlow, capsule, limb, star, lighten, darken } from './render-common.js';
import {
  PELVIS, CHEST, HEAD, ELBOW_R, HAND_R, ELBOW_L, HAND_L, KNEE_L, FOOT_L, KNEE_R, FOOT_R,
} from './player.js';
import { PROJ_COLORS } from './entities.js';

// ─────────────────────────── ARMES ───────────────────────────
export function drawWeapon(ctx, w, x, y, angle, opts = {}) {
  if (!w || w.kind === 'fist') return;
  const len = w.reach;
  const s = opts.scale || 1;
  const glowCol = w.glow || w.col;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(s, s);
  const doGlow = opts.glow !== false && (w.glow || opts.forceGlow);
  if (doGlow) { ctx.shadowColor = glowCol; ctx.shadowBlur = 14; }

  if (w.kind === 'sword') {
    // poignée
    ctx.fillStyle = w.col2; rr(ctx, -11, -2.8, 13, 5.6, 2.4); ctx.fill();
    ctx.fillStyle = w.col; circle(ctx, -12, 0, 3.4); ctx.fill();
    // garde
    ctx.fillStyle = w.col2; rr(ctx, 2, -8.5, 5.5, 17, 2.5); ctx.fill();
    ctx.fillStyle = w.col; rr(ctx, 4, -8.5, 1.8, 17, 1); ctx.fill();
    // lame
    const g = ctx.createLinearGradient(8, 0, len, 0);
    g.addColorStop(0, w.col2); g.addColorStop(0.35, w.col); g.addColorStop(0.8, lighten(w.col, 0.45)); g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g;
    poly(ctx, [[7, -4.4], [len - 11, -3.8], [len, 0], [len - 11, 3.8], [7, 4.4], [11, 0]]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(10, -1.6); ctx.lineTo(len - 8, -1.2); ctx.stroke();
  } else if (w.kind === 'axe') {
    // hampe
    ctx.fillStyle = w.col2; rr(ctx, -11, -2.4, len + 3, 4.8, 2.2); ctx.fill();
    ctx.strokeStyle = w.col; ctx.lineWidth = 2;
    for (const bx of [-4, 6, 20]) { ctx.beginPath(); ctx.moveTo(bx, -2.4); ctx.lineTo(bx, 2.4); ctx.stroke(); }
    // fer de hache
    const hx = len * 0.7;
    const g = ctx.createLinearGradient(hx, -4, hx + 14, 34);
    g.addColorStop(0, w.col2); g.addColorStop(0.5, w.col); g.addColorStop(1, lighten(w.col, 0.5));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(hx - 10, -3); ctx.quadraticCurveTo(hx + 4, -9, hx + 14, -2);
    ctx.quadraticCurveTo(hx + 34, 6, hx + 26, 28);
    ctx.quadraticCurveTo(hx + 12, 18, hx - 2, 20);
    ctx.quadraticCurveTo(hx - 12, 10, hx - 10, -3);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(hx + 14, -2); ctx.quadraticCurveTo(hx + 34, 6, hx + 26, 28); ctx.stroke();
    // pointe arrière
    ctx.fillStyle = w.col2; poly(ctx, [[hx - 8, -1], [hx - 20, -7], [hx - 8, 4]]); ctx.fill();
  } else if (w.kind === 'hammer') {
    ctx.fillStyle = w.col2; rr(ctx, -11, -2.8, len * 0.86 + 12, 5.6, 2.4); ctx.fill();
    const hx = len * 0.78;
    const g = ctx.createLinearGradient(0, -16, 0, 16);
    g.addColorStop(0, lighten(w.col, 0.35)); g.addColorStop(0.5, w.col); g.addColorStop(1, darken(w.col, 0.3));
    ctx.fillStyle = g; rr(ctx, hx, -15, 22, 30, 5); ctx.fill();
    ctx.fillStyle = w.col2; rr(ctx, hx + 2, -15, 4, 30, 1.5); ctx.fill(); rr(ctx, hx + 16, -15, 4, 30, 1.5); ctx.fill();
    ctx.fillStyle = w.glow || '#ffd98a'; circle(ctx, hx + 11, 0, 4.6); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.4; circle(ctx, hx + 11, 0, 7); ctx.stroke();
  } else if (w.kind === 'scythe') {
    ctx.fillStyle = w.col2; rr(ctx, -12, -2.6, len * 0.92 + 12, 5.2, 2.4); ctx.fill();
    const hx = len * 0.84;
    const g = ctx.createLinearGradient(hx, -44, hx + 20, 0);
    g.addColorStop(0, lighten(w.col, 0.55)); g.addColorStop(0.5, w.col); g.addColorStop(1, w.col2);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(hx - 4, -1);
    ctx.bezierCurveTo(hx + 6, -12, hx + 12, -36, hx - 4, -46);
    ctx.bezierCurveTo(hx + 4, -30, hx + 2, -12, hx + 10, -1);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(hx - 4, -46); ctx.bezierCurveTo(hx + 12, -36, hx + 6, -12, hx - 4, -1); ctx.stroke();
    ctx.fillStyle = w.col; star(ctx, hx - 2, 0, 6, 4, 0.35, 0); ctx.fill();
  } else if (w.kind === 'spear') {
    ctx.fillStyle = w.col2; rr(ctx, -13, -2.2, len + 10, 4.4, 2); ctx.fill();
    ctx.strokeStyle = w.col; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(len - 14, -2.2); ctx.lineTo(len - 14, 2.2); ctx.stroke();
    ctx.fillStyle = lighten(w.col, 0.2);
    poly(ctx, [[len - 16, -5.5], [len + 2, 0], [len - 16, 5.5], [len - 10, 0]]); ctx.fill();
    ctx.fillStyle = w.col;
    poly(ctx, [[len - 18, 0], [len - 28, 6], [len - 24, 1], [len - 30, -3]]); ctx.fill(); // ruban
  }
  noGlow(ctx);
  ctx.restore();
}

// ─────────────────────────── JOUEUR (RAGDOLL) ───────────────────────────
const PC = {
  tunic: '#3d7fa0', tunicD: '#285772', trim: '#ffcf6a', pants: '#343d60', pantsD: '#242b48',
  boot: '#6b452a', bootD: '#4a2e1c', skin: '#f4cba4', skinD: '#c7976e', hair: '#5a3320',
  scarf: '#ff6b4a', scarfD: '#bf3a2a', outline: '#1a1420',
};

export function drawPlayer(ctx, game, time) {
  const p = game.player;
  const P = p.parts;
  const f = p.facing;
  const w = p.currentWeapon();

  // Rémanences de dash
  if (game.afterimages && game.afterimages.length) {
    for (const g of game.afterimages) {
      const a = clamp(g.life / g.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = a * 0.4;
      drawGhost(ctx, g.parts, g.facing);
      ctx.restore();
    }
  }

  ctx.save();
  if (p.invuln > 0 && p.hurtFlash > 0.12 && Math.floor(time * 30) % 2 === 0) ctx.globalAlpha = 0.55;

  const pelvis = P[PELVIS], chest = P[CHEST], head = P[HEAD];
  const shL = { x: chest.x - f * 6, y: chest.y + 3 };
  const shR = { x: chest.x + f * 6, y: chest.y + 2 };

  // Écharpe (derrière)
  ctx.save();
  const sPts = [{ x: chest.x - f * 2, y: chest.y - 21 }, ...p.scarf];
  const left = [], right = [];
  for (let i = 0; i < sPts.length; i++) {
    const a = sPts[Math.max(0, i - 1)], b = sPts[Math.min(sPts.length - 1, i + 1)];
    let nx = -(b.y - a.y), ny = b.x - a.x;
    const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
    const hw = 7.5 * (1 - (i / (sPts.length - 1)) * 0.72) + 1.2;
    left.push([sPts[i].x + nx * hw, sPts[i].y + ny * hw]);
    right.push([sPts[i].x - nx * hw, sPts[i].y - ny * hw]);
  }
  ctx.beginPath();
  ctx.moveTo(left[0][0], left[0][1]);
  for (let i = 1; i < left.length; i++) ctx.lineTo(left[i][0], left[i][1]);
  for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1]);
  ctx.closePath();
  ctx.fillStyle = PC.scarf; ctx.fill();
  ctx.strokeStyle = PC.outline; ctx.lineWidth = 2.2; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,180,0.35)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(left[0][0] - 1, left[0][1] + 1);
  for (let i = 1; i < left.length - 1; i++) ctx.lineTo(left[i][0] - 1, left[i][1] + 1);
  ctx.stroke();
  ctx.restore();

  // Jambe arrière (gauche)
  ctx.lineJoin = 'round';
  limb(ctx, pelvis, P[KNEE_L], P[FOOT_L], 10.5, PC.pantsD, PC.pantsD, PC.outline);
  drawBoot(ctx, P[KNEE_L], P[FOOT_L], f, true);
  // Bras arrière (gauche)
  limb(ctx, shL, P[ELBOW_L], P[HAND_L], 8.5, PC.tunicD, PC.skinD, PC.outline);
  ctx.fillStyle = PC.skinD; ctx.strokeStyle = PC.outline; ctx.lineWidth = 2;
  circle(ctx, P[HAND_L].x, P[HAND_L].y, 4.8); ctx.fill(); ctx.stroke();

  // Torse
  drawTorso(ctx, pelvis, chest, f, time, p);

  // Jambe avant (droite)
  limb(ctx, pelvis, P[KNEE_R], P[FOOT_R], 11, PC.pants, PC.pantsD, PC.outline);
  drawBoot(ctx, P[KNEE_R], P[FOOT_R], f, false);

  // Tête
  drawHead(ctx, chest, head, f, p, w);

  // Bras armé (droit)
  limb(ctx, shR, P[ELBOW_R], P[HAND_R], 9.5, PC.tunic, PC.skin, PC.outline);
  // épaulette
  ctx.fillStyle = PC.tunic; ctx.strokeStyle = PC.outline; ctx.lineWidth = 2.2;
  circle(ctx, shR.x, shR.y, 6.4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = PC.trim; circle(ctx, shR.x, shR.y, 2.2); ctx.fill();

  // Arme
  const hand = P[HAND_R];
  const ang = Math.atan2(p.weaponDir.y, p.weaponDir.x);
  if (w.kind === 'fist') {
    // poing
    ctx.fillStyle = PC.skin; ctx.strokeStyle = PC.outline; ctx.lineWidth = 2.2;
    circle(ctx, hand.x + p.weaponDir.x * 3, hand.y + p.weaponDir.y * 3, 6.4); ctx.fill(); ctx.stroke();
    if (p.attackT >= 0) {
      ctx.save(); ctx.strokeStyle = 'rgba(255,240,220,0.65)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(shR.x, shR.y, 44, ang - 0.5, ang + 0.5); ctx.stroke(); ctx.restore();
    }
  } else {
    // main par-dessus la poignée
    ctx.fillStyle = PC.skin; ctx.strokeStyle = PC.outline; ctx.lineWidth = 2.2;
    circle(ctx, hand.x, hand.y, 5.4); ctx.fill(); ctx.stroke();
    drawWeapon(ctx, w, hand.x, hand.y, ang);
  }

  // Lueur d'arme originelle
  if (w.original !== undefined) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(hand.x, hand.y, 2, hand.x, hand.y, 42);
    const col = w.glow || w.col;
    g.addColorStop(0, rgba(col, 0.28)); g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hand.x, hand.y, 42, 0, TAU); ctx.fill();
    ctx.restore();
  }
  // Flash de dégât
  if (p.hurtFlash > 0.1) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(255,80,80,${p.hurtFlash * 1.6})`; ctx.lineWidth = 2.5;
    circle(ctx, chest.x, chest.y, 28 + (0.35 - p.hurtFlash) * 60); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawTorso(ctx, pelvis, chest, f, time, p) {
  let ux = chest.x - pelvis.x, uy = chest.y - pelvis.y;
  const ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
  const nx = -uy, ny = ux;
  const wB = 9.5, wT = 12;
  const pts = [
    [pelvis.x + nx * wB, pelvis.y + ny * wB],
    [lerp(pelvis.x, chest.x, 0.5) + nx * (wB + 1.5), lerp(pelvis.y, chest.y, 0.5) + ny * (wB + 1.5)],
    [chest.x + nx * wT, chest.y + ny * wT],
    [chest.x + ux * 6 + nx * (wT - 1), chest.y + uy * 6 + ny * (wT - 1)],
    [chest.x + ux * 6 - nx * (wT - 1), chest.y + uy * 6 - ny * (wT - 1)],
    [chest.x - nx * wT, chest.y - ny * wT],
    [lerp(pelvis.x, chest.x, 0.5) - nx * (wB + 1.5), lerp(pelvis.y, chest.y, 0.5) - ny * (wB + 1.5)],
    [pelvis.x - nx * wB, pelvis.y - ny * wB],
  ];
  // jupe / basque
  ctx.fillStyle = PC.tunicD;
  ctx.beginPath();
  ctx.moveTo(pelvis.x + nx * wB, pelvis.y + ny * wB);
  ctx.lineTo(pelvis.x - ux * 12 + nx * (wB + 2), pelvis.y - uy * 12 + ny * (wB + 2));
  ctx.lineTo(pelvis.x - ux * 13 - nx * (wB + 2), pelvis.y - uy * 13 - ny * (wB + 2));
  ctx.lineTo(pelvis.x - nx * wB, pelvis.y - ny * wB);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = PC.outline; ctx.lineWidth = 2.2; ctx.lineJoin = 'round'; ctx.stroke();

  // torse principal
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  const g = ctx.createLinearGradient(pelvis.x, pelvis.y, chest.x, chest.y);
  g.addColorStop(0, PC.tunicD); g.addColorStop(0.55, PC.tunic); g.addColorStop(1, lighten(PC.tunic, 0.18));
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = PC.outline; ctx.lineWidth = 2.4; ctx.stroke();

  // ceinture
  ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 4.5; ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.moveTo(pelvis.x + nx * (wB + 1), pelvis.y + ny * (wB + 1) + uy * 2); ctx.lineTo(pelvis.x - nx * (wB + 1), pelvis.y - ny * (wB + 1) + uy * 2); ctx.stroke();
  ctx.fillStyle = PC.trim;
  ctx.save(); ctx.translate(pelvis.x, pelvis.y + 2); ctx.rotate(Math.atan2(uy, ux) - Math.PI / 2 + 0); rr(ctx, -3.5, -3, 7, 7, 1.5); ctx.fill(); ctx.restore();
  // motif poitrine
  ctx.fillStyle = PC.trim;
  star(ctx, chest.x - ux * 4 + nx * (f * 2), chest.y - uy * 4 + ny * (f * 2), 4.6, 4, 0.35, 0); ctx.fill();
  // col
  ctx.fillStyle = PC.scarf; ctx.strokeStyle = PC.outline; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.ellipse(chest.x + ux * 7, chest.y + uy * 7, 9, 4.5, Math.atan2(uy, ux) - Math.PI / 2, 0, TAU); ctx.fill(); ctx.stroke();
}

function drawBoot(ctx, knee, foot, f, back) {
  ctx.save();
  ctx.fillStyle = back ? PC.bootD : PC.boot; ctx.strokeStyle = PC.outline; ctx.lineWidth = 2.2; ctx.lineJoin = 'round';
  // tige
  ctx.beginPath();
  ctx.ellipse(foot.x, foot.y - 1, 7.5, 6.5, 0, 0, TAU); ctx.fill(); ctx.stroke();
  // pied vers l'avant
  ctx.beginPath();
  ctx.moveTo(foot.x - f * 4, foot.y - 5);
  ctx.quadraticCurveTo(foot.x + f * 6, foot.y - 6, foot.x + f * 11, foot.y + 1);
  ctx.quadraticCurveTo(foot.x + f * 10, foot.y + 5, foot.x + f * 2, foot.y + 5);
  ctx.lineTo(foot.x - f * 6, foot.y + 4);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drawHead(ctx, chest, head, f, p, w) {
  // cou
  ctx.strokeStyle = PC.skinD; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(chest.x, chest.y - 4); ctx.lineTo(head.x, head.y + 6); ctx.stroke();
  // inclinaison
  let tilt = clamp((head.x - chest.x) / 30, -0.7, 0.7);
  ctx.save();
  ctx.translate(head.x, head.y);
  ctx.rotate(tilt * 0.5);
  // visage
  ctx.fillStyle = PC.skin; ctx.strokeStyle = PC.outline; ctx.lineWidth = 2.4;
  circle(ctx, 0, 0, 11.2); ctx.fill(); ctx.stroke();
  // cheveux
  ctx.fillStyle = PC.hair;
  ctx.beginPath();
  ctx.arc(0, -1.5, 11.6, Math.PI * 0.95, Math.PI * 2.05);
  ctx.quadraticCurveTo(-f * 2, -2, -f * 9, 5);
  ctx.quadraticCurveTo(-f * 10, -8, 0, -12.5);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = PC.outline; ctx.lineWidth = 2; ctx.stroke();
  // mèche / visière
  if (w.original !== undefined) {
    ctx.strokeStyle = w.glow || PC.trim; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-8, -6); ctx.quadraticCurveTo(0, -10, 8, -6); ctx.stroke();
  }
  // œil
  const look = clamp((p.aim.x - head.x) / 120, -1, 1);
  const ex = f * 4.6 + look * 1.6;
  ctx.fillStyle = '#ffffff'; ellipse(ctx, ex, 0.5, 3.2, 3.6); ctx.fill();
  ctx.fillStyle = '#231a26'; circle(ctx, ex + look * 1.2, 0.8, 1.8); ctx.fill();
  ctx.fillStyle = '#ffffff'; circle(ctx, ex + look * 1.2 + 0.6, 0.1, 0.6); ctx.fill();
  // sourcil
  ctx.strokeStyle = PC.hair; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ex - 3.2, -4.2); ctx.lineTo(ex + 3.4, -4.8 * (p.attackT >= 0 ? 1.5 : 1) + (p.stunT > 0 ? 1.8 : 0)); ctx.stroke();
  // bouche
  ctx.strokeStyle = '#8a4a3c'; ctx.lineWidth = 1.5;
  ctx.beginPath();
  if (p.stunT > 0 || p.hp < p.maxHp * 0.3) { circle(ctx, f * 4.2, 6.2, 1.8); ctx.stroke(); }
  else { ctx.moveTo(f * 2.6, 6.2); ctx.lineTo(f * 6.4, 5.8); ctx.stroke(); }
  ctx.restore();
}

function drawGhost(ctx, parts, facing) {
  const P = parts;
  if (!P || P.length < 11) return;
  ctx.strokeStyle = '#8fe6ff'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(P[PELVIS].x, P[PELVIS].y); ctx.lineTo(P[CHEST].x, P[CHEST].y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(P[PELVIS].x, P[PELVIS].y); ctx.lineTo(P[KNEE_R].x, P[KNEE_R].y); ctx.lineTo(P[FOOT_R].x, P[FOOT_R].y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(P[PELVIS].x, P[PELVIS].y); ctx.lineTo(P[KNEE_L].x, P[KNEE_L].y); ctx.lineTo(P[FOOT_L].x, P[FOOT_L].y); ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(P[CHEST].x, P[CHEST].y); ctx.lineTo(P[ELBOW_R].x, P[ELBOW_R].y); ctx.lineTo(P[HAND_R].x, P[HAND_R].y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(P[CHEST].x, P[CHEST].y); ctx.lineTo(P[ELBOW_L].x, P[ELBOW_L].y); ctx.lineTo(P[HAND_L].x, P[HAND_L].y); ctx.stroke();
  ctx.fillStyle = '#8fe6ff'; circle(ctx, P[HEAD].x, P[HEAD].y, 9); ctx.fill();
}

// ─────────────────────────── OBJETS DU MONDE ───────────────────────────
export function drawChest(ctx, x, gy, opened, time, isNear) {
  ctx.save();
  ctx.translate(x, gy);
  // ombre
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(ctx, 0, 2, 28, 6); ctx.fill();
  if (!opened) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(0, -20, 4, 0, -20, 62);
    g.addColorStop(0, `rgba(255,215,120,${0.25 + 0.1 * Math.sin(time * 3)})`); g.addColorStop(1, 'rgba(255,215,120,0)');
    ctx.fillStyle = g; ctx.fillRect(-62, -82, 124, 124);
    ctx.restore();
  }
  // coffre
  const wood = '#7a4e2c', woodD = '#553419', gold = '#ffcf6a';
  ctx.fillStyle = woodD; rr(ctx, -22, -24, 44, 24, 3); ctx.fill();
  ctx.fillStyle = wood; rr(ctx, -21, -23, 41, 20, 2); ctx.fill();
  ctx.fillStyle = gold; rr(ctx, -21, -15, 42, 4, 1); ctx.fill(); ctx.fillRect(-15, -23, 4, 21); ctx.fillRect(11, -23, 4, 21);
  if (opened) {
    // couvercle ouvert
    ctx.fillStyle = woodD;
    ctx.save(); ctx.translate(-21, -24); ctx.rotate(-1.05); rr(ctx, 0, -15, 44, 15, 4); ctx.fill();
    ctx.fillStyle = gold; rr(ctx, 2, -13, 40, 3, 1); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#24160e'; rr(ctx, -19, -30, 38, 7, 2); ctx.fill();
  } else {
    ctx.fillStyle = woodD;
    ctx.beginPath(); ctx.moveTo(-22, -24); ctx.quadraticCurveTo(-22, -41, 0, -42); ctx.quadraticCurveTo(22, -41, 22, -24); ctx.closePath(); ctx.fill();
    ctx.fillStyle = wood;
    ctx.beginPath(); ctx.moveTo(-20, -25); ctx.quadraticCurveTo(-20, -38, 0, -39); ctx.quadraticCurveTo(20, -38, 20, -25); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = gold; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(-15, -25); ctx.quadraticCurveTo(-15, -38, 0, -39); ctx.quadraticCurveTo(15, -38, 15, -25); ctx.stroke();
    ctx.fillStyle = gold; rr(ctx, -5, -25, 10, 11, 2); ctx.fill();
    ctx.fillStyle = '#5a3a1a'; circle(ctx, 0, -19.5, 2.2); ctx.fill();
  }
  ctx.restore();
}

export function drawShrine(ctx, s, x, gy, active, time) {
  ctx.save();
  ctx.translate(x, gy);
  // lueur
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const rad = active ? 150 : 70;
  const g = ctx.createRadialGradient(0, -80, 4, 0, -80, rad);
  g.addColorStop(0, active ? 'rgba(140,230,255,0.35)' : 'rgba(140,200,255,0.18)'); g.addColorStop(1, 'rgba(140,220,255,0)');
  ctx.fillStyle = g; ctx.fillRect(-rad, -80 - rad, rad * 2, rad * 2);
  ctx.restore();
  // marches
  ctx.fillStyle = '#3f4a5a'; rr(ctx, -30, -10, 60, 10, 2); ctx.fill();
  ctx.fillStyle = '#566378'; rr(ctx, -23, -19, 46, 10, 2); ctx.fill();
  // obélisque
  const og = ctx.createLinearGradient(-13, 0, 13, 0);
  og.addColorStop(0, '#4a566b'); og.addColorStop(0.5, '#8b9bb5'); og.addColorStop(1, '#3d485c');
  ctx.fillStyle = og;
  poly(ctx, [[-12, -19], [-9, -78], [0, -92], [9, -78], [12, -19]]); ctx.fill();
  ctx.strokeStyle = 'rgba(10,14,24,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  // runes
  ctx.fillStyle = active ? `rgba(150,240,255,${0.75 + 0.25 * Math.sin(time * 3)})` : 'rgba(140,190,230,0.45)';
  for (let i = 0; i < 3; i++) { star(ctx, 0, -64 + i * 15, 4.5, 4, 0.3, 0); ctx.fill(); }
  // cristal flottant
  const by = -112 + Math.sin(time * 1.8 + x * 0.01) * 5;
  ctx.save();
  ctx.translate(0, by);
  glow(ctx, '#8fe6ff', active ? 24 : 12);
  const cg = ctx.createLinearGradient(0, -14, 0, 14);
  cg.addColorStop(0, '#ffffff'); cg.addColorStop(0.5, '#8fe6ff'); cg.addColorStop(1, '#4a9bd6');
  ctx.fillStyle = cg;
  poly(ctx, [[0, -15], [9, 0], [0, 15], [-9, 0]]); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.5; ctx.stroke();
  noGlow(ctx);
  ctx.restore();
  if (active) {
    // colonne de lumière
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const lg = ctx.createLinearGradient(0, -112 - 260, 0, -100);
    lg.addColorStop(0, 'rgba(140,230,255,0)'); lg.addColorStop(0.7, 'rgba(140,230,255,0.16)'); lg.addColorStop(1, 'rgba(200,245,255,0.3)');
    ctx.fillStyle = lg;
    poly(ctx, [[-10, -100], [10, -100], [30, -380], [-30, -380]]); ctx.fill();
    for (let i = 0; i < 5; i++) {
      const t = (time * 0.3 + i * 0.2) % 1;
      ctx.fillStyle = `rgba(200,245,255,${(1 - t) * 0.7})`;
      star(ctx, Math.sin(t * 9 + i * 2) * 16, -112 - t * 90, 3, 4, 0.35, t * 4); ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

export function drawPedestal(ctx, x, gy, state, weaponId, time) {
  const w = WEAPONS[weaponId];
  ctx.save();
  ctx.translate(x, gy);
  // autel
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(ctx, 0, 2, 40, 8); ctx.fill();
  ctx.fillStyle = '#3a3348'; rr(ctx, -34, -12, 68, 12, 3); ctx.fill();
  ctx.fillStyle = '#514866'; rr(ctx, -26, -24, 52, 12, 3); ctx.fill();
  ctx.fillStyle = '#40394f'; rr(ctx, -16, -58, 32, 34, 2); ctx.fill();
  ctx.fillStyle = '#5a5170'; rr(ctx, -22, -64, 44, 8, 2); ctx.fill();
  if (state === 'locked') {
    ctx.strokeStyle = 'rgba(255,90,90,0.55)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -38, 11, 0, Math.PI); ctx.stroke();
    ctx.fillStyle = 'rgba(70,40,60,0.9)'; rr(ctx, -12, -38, 24, 18, 3); ctx.fill();
    ctx.fillStyle = '#ff6b6b'; circle(ctx, 0, -29, 3); ctx.fill();
    ctx.fillStyle = 'rgba(255,90,90,0.85)'; ctx.font = 'bold 11px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('SCELLÉ', 0, -74);
  } else if (state === 'ready') {
    const rar = RARITY[w.rarity];
    const by = -118 + Math.sin(time * 2 + x) * 6;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const lg = ctx.createLinearGradient(0, by - 50, 0, -60);
    lg.addColorStop(0, rgba(w.glow || w.col, 0)); lg.addColorStop(0.6, rgba(w.glow || w.col, 0.25)); lg.addColorStop(1, rgba(w.glow || w.col, 0.4));
    ctx.fillStyle = lg; poly(ctx, [[-8, -62], [8, -62], [22, by - 46], [-22, by - 46]]); ctx.fill();
    const rg = ctx.createRadialGradient(0, by, 4, 0, by, 70);
    rg.addColorStop(0, rgba(w.glow || w.col, 0.4)); rg.addColorStop(1, rgba(w.glow || w.col, 0));
    ctx.fillStyle = rg; ctx.fillRect(-70, by - 70, 140, 140);
    ctx.restore();
    const ang = Math.sin(time * 1.3) * 0.25 - 0.55;
    drawWeapon(ctx, w, -4, by, ang, { scale: 0.95, forceGlow: true });
    for (let i = 0; i < 5; i++) {
      const a = time * 1.4 + i * 1.25;
      ctx.fillStyle = rgba(rar.color, 0.85);
      star(ctx, Math.cos(a) * 30, by + Math.sin(a * 1.3) * 26, 3.4, 4, 0.35, a); ctx.fill();
    }
  } else {
    // vide
    ctx.fillStyle = 'rgba(255,255,255,0.08)'; ellipse(ctx, 0, -64, 14, 4); ctx.fill();
  }
  ctx.restore();
}

export function drawNPC(ctx, n, x, gy, time, near) {
  ctx.save();
  ctx.translate(x, gy);
  const bob = Math.sin(time * 1.8 + x) * 1.5;
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(ctx, 0, 2, 22, 5); ctx.fill();
  ctx.save(); ctx.translate(0, bob);
  if (n.kind === 'elder') {
    // robe
    const g = ctx.createLinearGradient(0, -62, 0, 0);
    g.addColorStop(0, n.region === 1 ? '#6f7fb8' : n.region === 2 ? '#7a4a4e' : n.region === 3 ? '#8a7a6a' : n.region === 4 ? '#c9b8f0' : '#4f7a6e');
    g.addColorStop(1, n.region === 1 ? '#3f4c7a' : n.region === 2 ? '#44262c' : n.region === 3 ? '#4f4338' : n.region === 4 ? '#6a5a9c' : '#2c4a44');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-17, 0); ctx.quadraticCurveTo(-13, -34, -10, -52); ctx.quadraticCurveTo(0, -60, 10, -52); ctx.quadraticCurveTo(13, -34, 17, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#1a1420'; ctx.lineWidth = 2.2; ctx.stroke();
    // capuche + visage
    ctx.fillStyle = '#d9b78e'; circle(ctx, 0, -58, 9); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e8e2d6'; // barbe
    ctx.beginPath(); ctx.moveTo(-7, -53); ctx.quadraticCurveTo(0, -34, 7, -53); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3a3048';
    ctx.beginPath(); ctx.arc(0, -58, 11, Math.PI * 0.9, Math.PI * 2.1); ctx.lineTo(9, -52); ctx.lineTo(-9, -52); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1a1420'; circle(ctx, -3, -59, 1.4); ctx.fill(); circle(ctx, 3, -59, 1.4); ctx.fill();
    // bâton
    ctx.strokeStyle = '#6b4a2e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(20, -74); ctx.stroke();
    ctx.fillStyle = '#8fe6ff'; glow(ctx, '#8fe6ff', 12); circle(ctx, 20, -78, 5.5); ctx.fill(); noGlow(ctx);
  } else {
    // forgeron
    ctx.fillStyle = '#3f3a4a';
    rr(ctx, -17, -44, 34, 44, 6); ctx.fill(); ctx.strokeStyle = '#1a1420'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.fillStyle = '#7a5236'; rr(ctx, -11, -40, 22, 34, 4); ctx.fill(); // tablier
    ctx.fillStyle = '#d9a06e'; circle(ctx, 0, -56, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3a2a22'; ctx.beginPath(); ctx.arc(0, -58, 11, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#241a18'; rr(ctx, -5, -54, 10, 4, 2); ctx.fill(); // barbe courte
    ctx.fillStyle = '#1a1420'; circle(ctx, -3.2, -59, 1.4); ctx.fill(); circle(ctx, 3.2, -59, 1.4); ctx.fill();
    // marteau
    ctx.strokeStyle = '#6b4a2e'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(17, -8); ctx.lineTo(26, -42); ctx.stroke();
    ctx.fillStyle = '#9aa4b2'; rr(ctx, 19, -52, 17, 10, 2); ctx.fill(); ctx.strokeStyle = '#1a1420'; ctx.lineWidth = 1.8; ctx.stroke();
  }
  ctx.restore();
  // icône de dialogue
  ctx.fillStyle = '#ffe6b0'; ctx.strokeStyle = '#2a1d14'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(-9, -108 + bob, 18, 15, 6); ctx.fill(); ctx.stroke();
  poly(ctx, [[-3, -94 + bob], [3, -94 + bob], [0, -88 + bob]]); ctx.fill();
  ctx.fillStyle = '#3a2718'; ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('…', 0, -100 + bob);
  ctx.restore();
}

// ─────────────────────────── PROJECTILES, PARTICULES, TEXTES ───────────────────────────
export function drawProjectile(ctx, pr, time) {
  const col = PROJ_COLORS[pr.kind] || '#ffffff';
  ctx.save();
  ctx.translate(pr.x, pr.y);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(0, 0, 1, 0, 0, pr.r * 3);
  g.addColorStop(0, rgba(col, 0.6)); g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, pr.r * 3, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.shadowColor = col; ctx.shadowBlur = 12;
  if (pr.kind === 'ice') {
    const a = Math.atan2(pr.vy, pr.vx);
    ctx.rotate(a);
    const ig = ctx.createLinearGradient(-14, 0, 12, 0); ig.addColorStop(0, '#6aa6d8'); ig.addColorStop(1, '#ffffff');
    ctx.fillStyle = ig; poly(ctx, [[-15, 0], [0, -7], [13, 0], [0, 7]]); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.4; ctx.stroke();
  } else if (pr.kind === 'fire') {
    const f = 0.85 + 0.25 * Math.sin(time * 22 + pr.uid);
    ctx.fillStyle = '#ff7a2a'; circle(ctx, 0, 0, pr.r * f); ctx.fill();
    ctx.fillStyle = '#ffd86a'; circle(ctx, 0, 0, pr.r * 0.62 * f); ctx.fill();
    ctx.fillStyle = '#fff6d8'; circle(ctx, -2, -2, pr.r * 0.3); ctx.fill();
    // traînée
    const a = Math.atan2(pr.vy, pr.vx);
    ctx.fillStyle = 'rgba(255,120,40,0.5)';
    poly(ctx, [[-Math.cos(a) * pr.r, -Math.sin(a) * pr.r - 5], [-Math.cos(a) * pr.r * 3, -Math.sin(a) * pr.r * 3], [-Math.cos(a) * pr.r, -Math.sin(a) * pr.r + 5]]); ctx.fill();
  } else if (pr.kind === 'seed') {
    ctx.rotate(pr.t * 5);
    ctx.fillStyle = '#7fbf4a'; ellipse(ctx, 0, 0, pr.r * 1.1, pr.r * 0.8); ctx.fill();
    ctx.fillStyle = '#d8ff8a'; ellipse(ctx, -2, -2, pr.r * 0.45, pr.r * 0.3, -0.5); ctx.fill();
    ctx.fillStyle = '#5a9a3a'; poly(ctx, [[0, -pr.r * 0.7], [pr.r * 0.8, -pr.r * 1.4], [pr.r * 0.5, -pr.r * 0.5]]); ctx.fill();
  } else if (pr.kind === 'rock') {
    ctx.rotate(pr.t * 4);
    ctx.fillStyle = '#8a8378'; poly(ctx, [[-pr.r, 0], [-pr.r * 0.7, -pr.r * 0.9], [pr.r * 0.2, -pr.r], [pr.r, -pr.r * 0.2], [pr.r * 0.6, pr.r * 0.8], [-pr.r * 0.5, pr.r * 0.8]]); ctx.fill();
    ctx.fillStyle = '#b8b0a2'; poly(ctx, [[-pr.r * 0.5, -pr.r * 0.5], [0, -pr.r * 0.85], [pr.r * 0.4, -pr.r * 0.4]]); ctx.fill();
  } else if (pr.kind === 'light') {
    const pulse = 0.9 + 0.15 * Math.sin(time * 14 + pr.uid);
    ctx.fillStyle = '#fff3c4'; circle(ctx, 0, 0, pr.r * pulse); ctx.fill();
    ctx.fillStyle = '#ffe07a'; star(ctx, 0, 0, pr.r * 1.8 * pulse, 4, 0.32, pr.t * 3); ctx.fill();
    ctx.fillStyle = '#ffffff'; circle(ctx, 0, 0, pr.r * 0.45); ctx.fill();
  } else {
    // vent
    ctx.strokeStyle = '#a7e6f0'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, pr.r, time * 10, time * 10 + 4.2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, 0, pr.r * 0.5, -time * 12, -time * 12 + 3.6); ctx.stroke();
  }
  noGlow(ctx);
  ctx.restore();
}

export function drawParticles(ctx, game) {
  const ps = game.particles;
  for (let i = 0; i < ps.length; i++) {
    const p = ps[i];
    const a = clamp(p.life / p.maxLife, 0, 1);
    ctx.globalAlpha = a * (p.alpha ?? 1);
    if (p.kind === 'ring') {
      ctx.strokeStyle = p.color; ctx.lineWidth = p.size * (0.4 + a * 0.8);
      ctx.globalAlpha = a * 0.8;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * (1.15 - a * 0.5), p.r * 0.32 * (1.15 - a * 0.5), 0, 0, TAU); ctx.stroke();
    } else if (p.kind === 'line') {
      ctx.strokeStyle = p.color; ctx.lineWidth = p.size; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035); ctx.stroke();
    } else if (p.kind === 'bolt') {
      ctx.strokeStyle = p.color; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
      ctx.shadowColor = p.color; ctx.shadowBlur = 12;
      ctx.beginPath();
      const segs = 7;
      for (let s = 0; s <= segs; s++) {
        const t = s / segs;
        const off = s === 0 || s === segs ? 0 : (hash(p.seed + s * 7.1) - 0.5) * 22;
        const x = p.x + (p.x2 - p.x) * t + (p.y2 - p.y) / (p.len || 1) * off;
        const y = p.y + (p.y2 - p.y) * t - (p.x2 - p.x) / (p.len || 1) * off;
        if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke(); ctx.shadowBlur = 0;
    } else if (p.kind === 'star') {
      ctx.fillStyle = p.color; ctx.shadowColor = p.color; ctx.shadowBlur = 8;
      star(ctx, p.x, p.y, p.size * (0.5 + a * 0.8), 4, 0.32, p.rot + p.life * 3); ctx.fill(); ctx.shadowBlur = 0;
    } else {
      ctx.fillStyle = p.color;
      if (p.glow) { ctx.shadowColor = p.color; ctx.shadowBlur = 10; }
      circle(ctx, p.x, p.y, p.size * (p.shrink ? a : 1)); ctx.fill();
      ctx.shadowBlur = 0;
    }
  }
  ctx.globalAlpha = 1;
}

export function drawFloatingTexts(ctx, game) {
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const f of game.floaters) {
    const a = clamp(f.life / f.maxLife, 0, 1);
    ctx.globalAlpha = Math.min(1, a * 2.2);
    ctx.font = `900 ${f.size}px "Segoe UI", system-ui, sans-serif`;
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(16,10,22,0.85)';
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y);
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

export function drawPrompt(ctx, x, y, label, time) {
  ctx.save();
  ctx.font = '700 13px "Segoe UI", system-ui, sans-serif';
  const tw = ctx.measureText(label).width;
  const W = tw + 46, H = 28;
  const bx = x - W / 2, by = y - H + Math.sin(time * 3) * 2;
  ctx.fillStyle = 'rgba(14,11,22,0.86)'; ctx.strokeStyle = 'rgba(255,215,140,0.65)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(bx, by, W, H, 9); ctx.fill(); ctx.stroke();
  // touche E
  ctx.fillStyle = '#ffd479'; ctx.beginPath(); ctx.roundRect(bx + 7, by + 5, 21, 18, 5); ctx.fill();
  ctx.fillStyle = '#22140a'; ctx.font = '900 12px "Segoe UI", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('E', bx + 17.5, by + 14.5);
  ctx.fillStyle = '#fff3de'; ctx.font = '700 13px "Segoe UI", system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(label, bx + 35, by + 14.5);
  ctx.restore();
}

export function drawHpBar(ctx, e) {
  if (e.boss) return;
  if (e.hp >= e.maxHp && !e.elite) return;
  const W = clamp(e.w * 0.95, 40, 110);
  const x = e.x - W / 2, y = e.y - e.h - 18;
  ctx.fillStyle = 'rgba(10,8,16,0.75)'; rr(ctx, x - 2, y - 2, W + 4, 9, 4); ctx.fill();
  const frac = clamp(e.hp / e.maxHp, 0, 1);
  ctx.fillStyle = e.elite ? '#ffcf6a' : '#ff5d73';
  rr(ctx, x, y, Math.max(2, W * frac), 5, 2.5); ctx.fill();
  if (e.elite) {
    ctx.fillStyle = '#ffe6a8'; ctx.font = 'bold 11px "Segoe UI", system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`Élite · Nv.${e.level}`, e.x, y - 7);
  }
}
