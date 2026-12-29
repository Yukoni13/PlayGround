// PHYSICIA — dessin des combattants (stickmen, dragons), télégraphes et barres au-dessus des têtes.
import { TAU, clamp } from './physics.js';
import { hash, lerp, rgba, mix, rr, lin, rad, glowSpot, starPath, FONT, DISPLAY } from './render-draw.js';

const OUTLINE = 'rgba(8,7,12,0.94)';

export function actorHeadInfo(actor) {
  const legs = actor.legs || 38, R = actor.radius || 20;
  const def = actor.def;
  if (def && def.dragon) {
    const top = actor.body.pos.y - actor.legs - R * 0.5 - R * 1.45 - 10;
    return { top, headR: R * 0.62, legs, R };
  }
  const headR = actor.isPlayer ? 14 : clamp(R * 0.66, 11, 26);
  const torsoLen = legs * 1.04;
  const top = actor.body.pos.y - torsoLen - headR * 2.15 - legs * 0.08 - 4;
  return { top, headR, legs, R };
}

// ─────────────────────────── TÉLÉGRAPHES ───────────────────────────
export function drawTelegraphs(ctx, game, time) {
  const e = game.enemy;
  if (!e || !e.alive) return;
  const R = e.radius || 20, legs = e.legs || 38, pos = e.body.pos;
  const hand = e.hand || { x: pos.x, y: pos.y - legs };
  ctx.save();
  // Télégraphes persistants (souffle, saut, ruée)
  const tg = e.telegraph;
  if (tg) {
    const k = clamp(1 - tg.t / Math.max(0.01, tg.dur || 1), 0, 1);
    const pulse = 0.62 + 0.38 * Math.sin(time * 22 + k * 6);
    if (tg.kind === 'cone') {
      const ox = pos.x + (e.facing || 1) * R * 0.9, oy = pos.y - legs - R * 0.5;
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.arc(ox, oy, tg.range, tg.angle - tg.half, tg.angle + tg.half); ctx.closePath();
      const g = rad(ctx, ox, oy, R, tg.range, [[0, rgba('#ff7a3c', 0.04)], [0.55, rgba('#ff7a3c', 0.09 + 0.05 * pulse)], [1, rgba('#ffcf5a', 0.2 + 0.1 * pulse)]]);
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = rgba('#ffcf7a', 0.55 + 0.3 * pulse); ctx.lineWidth = 2.5; ctx.setLineDash([12, 9]); ctx.stroke(); ctx.setLineDash([]);
      // cône de progression
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.arc(ox, oy, tg.range * (0.35 + 0.65 * k), tg.angle - tg.half * 0.85, tg.angle + tg.half * 0.85); ctx.closePath();
      ctx.fillStyle = rgba('#ffb347', 0.1 + 0.08 * pulse); ctx.fill();
    } else if (tg.kind === 'ring') {
      const rx = tg.radius, ry = Math.max(16, tg.radius * 0.3);
      ctx.save(); ctx.translate(tg.x, -4);
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.fillStyle = rgba('#ff7a4a', 0.09 + 0.07 * pulse); ctx.fill();
      ctx.strokeStyle = rgba('#ffb36b', 0.65 + 0.3 * pulse); ctx.lineWidth = 3.5; ctx.setLineDash([14, 9]); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.ellipse(0, 0, rx * clamp(1 - k, 0.06, 1), ry * clamp(1 - k, 0.06, 1), 0, 0, TAU);
      ctx.strokeStyle = rgba('#ffe1a0', 0.85); ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = rgba('#ffb36b', 0.08 + 0.12 * k); ctx.fill();
      ctx.restore();
    } else if (tg.kind === 'line') {
      const dir = tg.dir || e.facing || 1, len = tg.len || 420;
      const x0 = dir > 0 ? tg.x : tg.x - len;
      const g = lin(ctx, 0, -84, 0, 0, [[0, rgba('#ff6b5a', 0)], [0.45, rgba('#ff7a5a', 0.12 + 0.08 * pulse)], [1, rgba('#ffb36b', 0.3 + 0.12 * pulse)]]);
      rr(ctx, x0, -84, len, 80, 8); ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = rgba('#ffb36b', 0.65 + 0.3 * pulse); ctx.lineWidth = 2.4; ctx.setLineDash([18, 12]); ctx.lineDashOffset = -time * 160; ctx.stroke(); ctx.setLineDash([]); ctx.lineDashOffset = 0;
      // chevrons
      ctx.strokeStyle = rgba('#ffe1a0', 0.55 + 0.3 * pulse); ctx.lineWidth = 3;
      for (let i = 0; i < 5; i++) {
        const px = tg.x + dir * (40 + i * 74 + ((time * 90) % 74));
        if ((px - tg.x) * dir > len) continue;
        ctx.beginPath(); ctx.moveTo(px - dir * 12, -64); ctx.lineTo(px + dir * 4, -44); ctx.lineTo(px - dir * 12, -24); ctx.stroke();
      }
    }
  }
  // Windup de coup au corps à corps / arme
  if (e.attackPhase === 'windup' && (e.attackType === 'swing' || e.attackType === 'brawl')) {
    const pulse = 0.6 + 0.4 * Math.sin(time * 26);
    const w = e.heldBody && e.heldBody.weapon;
    if (e.attackType === 'swing' && w) {
      const side = e.swingSide || 1;
      const a0 = e.swingWindupAngle ?? (e.attackAim || Math.PI);
      const a1 = (e.attackAim ?? Math.PI) + side * (e.followThrough || 0.8);
      const lo = Math.min(a0, a1), hi = Math.max(a0, a1);
      const radOut = Math.max(64, w.length * 0.96), radIn = Math.max(16, w.length * 0.24);
      ctx.beginPath(); ctx.arc(hand.x, hand.y, radOut, lo, hi); ctx.arc(hand.x, hand.y, radIn, hi, lo, true); ctx.closePath();
      const g = rad(ctx, hand.x, hand.y, radIn, radOut, [[0, rgba('#ff5d73', 0.02)], [0.65, rgba('#ff5d73', 0.08 + 0.05 * pulse)], [1, rgba('#ffb36b', 0.24 + 0.1 * pulse)]]);
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = rgba('#ffcf8a', 0.55 + 0.3 * pulse); ctx.lineWidth = 2.4; ctx.stroke();
      // ligne d'attaque imminente
      const aim = e.attackAim ?? Math.PI;
      ctx.strokeStyle = rgba('#fff0c8', 0.45 + 0.35 * pulse); ctx.lineWidth = 2; ctx.setLineDash([9, 7]);
      ctx.beginPath(); ctx.moveTo(hand.x + Math.cos(aim) * radIn, hand.y + Math.sin(aim) * radIn); ctx.lineTo(hand.x + Math.cos(aim) * radOut, hand.y + Math.sin(aim) * radOut); ctx.stroke();
      ctx.setLineDash([]);
    } else if (e.attackType === 'brawl') {
      const cx = pos.x + (e.facing || 1) * (R + 38), cy = pos.y - legs * 0.62;
      const br = (e.def && e.def.dragon ? 30 : 24) + R * 0.55;
      ctx.beginPath(); ctx.arc(cx, cy, br, 0, TAU);
      ctx.fillStyle = rgba('#ff5d73', 0.08 + 0.07 * pulse); ctx.fill();
      ctx.strokeStyle = rgba('#ff9d8a', 0.55 + 0.3 * pulse); ctx.lineWidth = 2.6; ctx.setLineDash([10, 8]); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  // Ligne de visée des armes à feu
  if (e.attackPhase === 'aim' || e.attackPhase === 'gun-windup') {
    const wb = e.heldBody;
    const w = wb && wb.weapon;
    const start = e.attackPhase === 'gun-windup' ? { x: pos.x + (e.facing || 1) * R * 1.05, y: pos.y - legs - R * 0.35 } : (w ? wb.localToWorld(w.length * 0.48, 0) : hand);
    const dist = 980, ex = start.x + Math.cos(e.aimAngle || 0) * dist, ey = start.y + Math.sin(e.aimAngle || 0) * dist;
    const pulse = 0.55 + 0.35 * Math.sin(time * 24);
    ctx.save();
    ctx.strokeStyle = rgba('#ff7a70', 0.35 + 0.35 * pulse); ctx.lineWidth = 1.8; ctx.setLineDash([7, 10]); ctx.lineDashOffset = -time * 90;
    ctx.beginPath(); ctx.moveTo(start.x, start.y); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.setLineDash([]); ctx.restore();
    glowSpot(ctx, start.x, start.y, 18, '#ff8a70', 0.55 + 0.25 * pulse);
  }
  if (e.attackPhase === 'leap-windup' && e.leapTargetX !== undefined) {
    const rr2 = (e.leapRadius || 180), k = clamp(1 - e.attackTimer / 0.5, 0, 1);
    ctx.save(); ctx.translate(e.leapTargetX, -4);
    ctx.beginPath(); ctx.ellipse(0, 0, rr2, rr2 * 0.3, 0, 0, TAU); ctx.strokeStyle = rgba('#ffb36b', 0.7); ctx.lineWidth = 3; ctx.setLineDash([12, 8]); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = rgba('#ff9a5a', 0.08 + 0.1 * k); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// ─────────────────────────── STICKMAN ───────────────────────────
function drawHumanoid(ctx, actor, game, time) {
  const def = actor.def;
  const pos = actor.body.pos;
  const facing = actor.facing || 1;
  const legs = actor.legs || 38, R = actor.radius || 20;
  const downed = !actor.alive || actor.down > 0;
  const lie = downed ? 1 : (actor.getup > 0 ? clamp(actor.getup / 0.42, 0, 1) : 0);
  const dead = !actor.alive;
  const stun = (actor.stun || 0) > 0 && actor.alive;
  const hit = (actor.hitFlash || 0) > 0;
  const vx = actor.body.vel.x, vy = actor.body.vel.y;
  const onGround = actor.body.onGround;
  const player = !!actor.isPlayer;

  let main, cloth, acc, trim, headFill;
  if (player) {
    main = '#e4f3ff'; cloth = '#243c52'; acc = '#6fe7ff'; trim = '#ffb454'; headFill = '#edf8ff';
    if (actor.neonActive) { acc = '#ff74de'; trim = '#6ff7ff'; }
  } else {
    const p = (def && def.palette) || ['#d8c9b2', '#8e7a64', '#ffb45c'];
    main = p[0]; cloth = p[1]; acc = p[2]; trim = p[2]; headFill = p[0];
    if (dead) { main = mix(p[0], '#2c2933', 0.42); cloth = mix(p[1], '#15131b', 0.4); acc = mix(p[2], '#4b4654', 0.55); trim = acc; headFill = main; }
  }
  if (hit) { main = '#ffffff'; cloth = '#ffece2'; acc = '#ffffff'; trim = '#ffffff'; headFill = '#ffffff'; }

  ctx.save();
  ctx.translate(pos.x, pos.y);
  if (lie > 0) {
    ctx.rotate(facing * Math.PI * 0.48 * lie);
    ctx.translate(legs * 0.8 * lie, legs * 0.06 * lie);
  }
  if (dead) ctx.globalAlpha = 0.94;

  // Allure
  const sp = Math.abs(vx);
  const walkAmt = onGround && !downed ? clamp(sp / Math.max(110, player ? 130 : 150), 0, 1) : 0;
  const phase = (actor.animT || time) * (5.4 + Math.min(8.5, sp * 0.032)) + (player ? 0 : 1.7 + (actor.id || '').length * 0.13);
  const stride = Math.sin(phase) * walkAmt * legs * 0.46;
  const liftA = Math.max(0, Math.cos(phase)) * walkAmt * legs * 0.27;
  const liftB = Math.max(0, -Math.cos(phase)) * walkAmt * legs * 0.27;
  const breath = Math.sin(time * 2.1 + (player ? 0 : 1.2)) * legs * 0.012;
  const stunWob = stun ? Math.sin(time * 24) * legs * 0.1 : 0;
  const leanT = downed ? 0 : clamp(vx * 0.019, -legs * 0.22, legs * 0.22) * (onGround ? 1 : 0.6);
  const lean = leanT + (downed ? 0 : facing * walkAmt * legs * 0.05) + stunWob;
  const torsoLen = legs * 1.04;
  const hip = { x: 0, y: 0 };
  const shoulder = { x: lean, y: -torsoLen + breath };
  const headR = player ? 14 : clamp(R * 0.66, 11, 26);
  const head = { x: shoulder.x + facing * headR * 0.22, y: shoulder.y - headR * 1.02 - legs * 0.08 };

  // Jambes
  let footA, footB;
  if (downed) {
    footA = { x: facing * legs * 0.18, y: legs * 0.98 };
    footB = { x: -facing * legs * 0.16, y: legs * 0.92 };
  } else if (!onGround) {
    const up = clamp(vy * 0.02, -legs * 0.12, legs * 0.16);
    footA = { x: facing * legs * 0.34, y: legs * 0.8 + up };
    footB = { x: -facing * legs * 0.24, y: legs * 0.94 + up * 0.4 };
  } else if (actor.pushing || actor.dragging) {
    footA = { x: facing * legs * 0.24 + stride * 0.4, y: legs - liftA * 0.4 };
    footB = { x: -facing * legs * 0.3 - stride * 0.3, y: legs - liftB * 0.4 };
  } else {
    footA = { x: stride + facing * legs * 0.06, y: legs - liftA };
    footB = { x: -stride - facing * legs * 0.06, y: legs - liftB };
  }
  const kneeFor = (foot, lift) => ({
    x: (hip.x + foot.x) * 0.5 + facing * legs * (0.14 + (lift / legs) * 0.5),
    y: (hip.y + foot.y) * 0.5 - legs * 0.02,
  });
  const kneeA = kneeFor(footA, liftA), kneeB = kneeFor(footB, liftB);

  const legW = clamp(legs * 0.165, 5, 11.5) * (def && (def.kind === 'boss' || def.kind === 'mini') ? 1.12 : 1);
  const armW = legW * 0.82;
  const torsoW = clamp(legs * 0.26, 9, 25) * (player ? 0.96 : def && (def.archetype === 'brute' ? 1.18 : 1));

  const limb = (pts, color, w) => {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = w + 3.4;
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y); ctx.stroke();
    ctx.strokeStyle = color; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y); ctx.stroke();
  };

  // Cape / queue de manteau derrière
  const arch = def ? def.archetype : 'player';
  const clothBack = !player && (arch === 'reaper' || arch === 'duelist' || (def && def.kind === 'boss') || arch === 'gunner');
  if (clothBack && !downed) {
    const wave = Math.sin(time * 5 + phase * 0.3) * legs * 0.08 + clamp(-vx * 0.035, -legs * 0.35, legs * 0.2);
    const back = -facing;
    ctx.beginPath();
    ctx.moveTo(shoulder.x + back * R * 0.3, shoulder.y - 2);
    ctx.quadraticCurveTo(shoulder.x + back * (legs * 0.42 + R * 0.3), shoulder.y + torsoLen * 0.35, hip.x + back * (legs * 0.5) + wave, hip.y + torsoLen * 0.78 + wave * 0.3);
    ctx.quadraticCurveTo(hip.x - facing * legs * 0.08 + wave * 0.6, hip.y + torsoLen * 0.45, hip.x + facing * legs * 0.12, hip.y + torsoLen * 0.1);
    ctx.closePath();
    ctx.fillStyle = lin(ctx, shoulder.x, shoulder.y, hip.x + back * legs * 0.5, hip.y + torsoLen * 0.8, [[0, mix(cloth, '#000000', 0.15)], [0.55, cloth], [1, mix(cloth, '#000000', 0.38)]]);
    ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.8; ctx.stroke();
    if (arch === 'reaper' || (def && def.kind === 'boss')) {
      ctx.strokeStyle = rgba(acc, 0.6); ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(shoulder.x + back * R * 0.2, shoulder.y + 4); ctx.quadraticCurveTo(hip.x + back * legs * 0.35 + wave, shoulder.y + torsoLen * 0.5, hip.x + back * legs * 0.42 + wave, hip.y + torsoLen * 0.7); ctx.stroke();
    }
  }

  // Bras secondaire
  const handWorld = actor.hand || { x: pos.x + facing * R * 0.3, y: pos.y - legs * 0.4 };
  let hand = { x: handWorld.x - pos.x, y: handWorld.y - pos.y };
  if (!actor.heldBody && (actor.strikePulse || 0) > 0 && !downed) {
    const reach = actor.strikePulse * legs * 2.3;
    hand = { x: hand.x + Math.cos(actor.aimAngle || 0) * reach, y: hand.y + Math.sin(actor.aimAngle || 0) * reach };
  }
  if (downed) hand = { x: shoulder.x + facing * legs * 0.55, y: shoulder.y + legs * 0.15 };
  let off;
  const aiming = actor.aimAngle || 0;
  if (actor.pushing || actor.dragging) {
    off = { x: shoulder.x + facing * legs * 0.62, y: shoulder.y + torsoLen * 0.52 };
  } else if (stun) {
    const s = Math.sin(time * 21);
    off = { x: shoulder.x - facing * legs * 0.42, y: shoulder.y - torsoLen * 0.15 + s * legs * 0.18 };
  } else if (actor.heldBody) {
    off = { x: hand.x - facing * legs * 0.26 - Math.cos(aiming) * legs * 0.1, y: hand.y + legs * 0.16 + Math.sin(phase) * legs * 0.02 };
  } else if (!onGround) {
    off = { x: shoulder.x - facing * legs * 0.36, y: shoulder.y + torsoLen * 0.22 };
  } else {
    off = { x: shoulder.x - facing * legs * 0.2 - stride * 0.62, y: shoulder.y + torsoLen * 0.62 - Math.sin(phase + Math.PI) * legs * 0.12 * walkAmt };
  }
  const elbow = (sh, hd, bend, bias = 0) => {
    const dx = hd.x - sh.x, dy = hd.y - sh.y;
    const len = Math.hypot(dx, dy) || 1;
    let px = -dy / len, py = dx / len;
    if (py < 0 || (Math.abs(py) < 0.2 && px * -facing < 0)) { px = -px; py = -py; }
    return { x: (sh.x + hd.x) * 0.5 + px * (legs * 0.15 + bend) + bias, y: (sh.y + hd.y) * 0.5 + py * (legs * 0.15 + bend) };
  };
  const elbowOff = elbow(shoulder, off, legs * 0.06);
  const elbowMain = elbow(shoulder, hand, legs * 0.08);
  limb([shoulder, elbowOff, off], mix(main, '#1b1b22', 0.32), armW);
  // main secondaire
  ctx.fillStyle = OUTLINE; ctx.beginPath(); ctx.arc(off.x, off.y, armW * 0.62 + 1.8, 0, TAU); ctx.fill();
  ctx.fillStyle = mix(main, '#1b1b22', 0.2); ctx.beginPath(); ctx.arc(off.x, off.y, armW * 0.62, 0, TAU); ctx.fill();

  // Jambes
  limb([hip, kneeB, footB], mix(main, '#14131b', 0.26), legW);
  ctx.strokeStyle = mix(main, '#14131b', 0.26); ctx.lineWidth = legW * 0.82; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(footB.x, footB.y); ctx.lineTo(footB.x + facing * legW * 1.35, footB.y + 0.5); ctx.stroke();
  limb([hip, kneeA, footA], main, legW);
  ctx.strokeStyle = main; ctx.lineWidth = legW * 0.82;
  ctx.beginPath(); ctx.moveTo(footA.x, footA.y); ctx.lineTo(footA.x + facing * legW * 1.35, footA.y + 0.5); ctx.stroke();

  // Torse
  ctx.lineCap = 'round';
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = torsoW + 3.8;
  ctx.beginPath(); ctx.moveTo(hip.x, hip.y - 1); ctx.lineTo(shoulder.x, shoulder.y + torsoW * 0.15); ctx.stroke();
  const torsoG = lin(ctx, hip.x, hip.y, shoulder.x, shoulder.y, player
    ? [[0, '#182c3d'], [0.5, cloth], [1, '#3b6784']]
    : [[0, mix(cloth, '#000000', 0.35)], [0.55, cloth], [1, mix(cloth, main, 0.28)]]);
  ctx.strokeStyle = torsoG; ctx.lineWidth = torsoW;
  ctx.beginPath(); ctx.moveTo(hip.x, hip.y - 1); ctx.lineTo(shoulder.x, shoulder.y + torsoW * 0.15); ctx.stroke();

  // Détails de torse
  const tx = shoulder.x - hip.x, ty = shoulder.y - hip.y;
  const belt = { x: hip.x + tx * 0.26, y: hip.y + ty * 0.26 };
  ctx.strokeStyle = player ? trim : rgba(acc, 0.85); ctx.lineWidth = Math.max(2.4, torsoW * 0.24);
  ctx.beginPath(); ctx.moveTo(belt.x + facing * torsoW * 0.5, belt.y - 1); ctx.lineTo(belt.x - facing * torsoW * 0.38, belt.y + 3); ctx.stroke();
  if (player) {
    // lignes énergétiques de la veste
    ctx.strokeStyle = rgba(acc, 0.85); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(shoulder.x + facing * torsoW * 0.18, shoulder.y + torsoLen * 0.2); ctx.lineTo(belt.x + facing * torsoW * 0.15, belt.y - 4); ctx.stroke();
    ctx.strokeStyle = rgba('#ffffff', 0.22); ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(shoulder.x - facing * torsoW * 0.2, shoulder.y + torsoLen * 0.16); ctx.lineTo(hip.x - facing * torsoW * 0.15, hip.y - torsoLen * 0.2); ctx.stroke();
  } else {
    const p = (def && def.palette) || ['#d8c9b2', '#8e7a64', '#ffb45c'];
    if (arch === 'brute' || (def && (def.kind === 'boss' || def.kind === 'mini'))) {
      // plastron
      const cx = hip.x + tx * 0.62, cy = hip.y + ty * 0.62;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.atan2(ty, tx) + Math.PI / 2);
      rr(ctx, -torsoW * 0.68, -torsoLen * 0.26, torsoW * 1.36, torsoLen * 0.5, torsoW * 0.32);
      ctx.fillStyle = lin(ctx, -torsoW, 0, torsoW, 0, [[0, mix(p[1], '#000', 0.3)], [0.45, p[0]], [1, mix(p[1], '#000', 0.4)]]); ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = rgba(p[2], 0.9); ctx.beginPath(); ctx.arc(0, 0, torsoW * 0.16, 0, TAU); ctx.fill();
      ctx.restore();
      // épaulières
      for (const s of [-1, 1]) {
        ctx.fillStyle = OUTLINE; ctx.beginPath(); ctx.arc(shoulder.x + s * torsoW * 0.42 * facing, shoulder.y + 2, torsoW * 0.36 + 2, 0, TAU); ctx.fill();
        ctx.fillStyle = mix(p[0], p[1], 0.3); ctx.beginPath(); ctx.arc(shoulder.x + s * torsoW * 0.42 * facing, shoulder.y + 2, torsoW * 0.36, 0, TAU); ctx.fill();
        ctx.fillStyle = rgba(p[2], 0.8); ctx.beginPath(); ctx.arc(shoulder.x + s * torsoW * 0.42 * facing, shoulder.y + 2, torsoW * 0.12, 0, TAU); ctx.fill();
      }
    } else if (arch === 'reaper') {
      ctx.strokeStyle = rgba(acc, 0.7); ctx.lineWidth = 1.6;
      for (let i = 0; i < 3; i++) {
        const k = 0.3 + i * 0.2;
        ctx.beginPath(); ctx.moveTo(hip.x + tx * k - torsoW * 0.34, hip.y + ty * k - 1); ctx.quadraticCurveTo(hip.x + tx * k, hip.y + ty * k + 4, hip.x + tx * k + torsoW * 0.34, hip.y + ty * k - 1); ctx.stroke();
      }
    } else {
      // ceinture / baudrier
      ctx.strokeStyle = rgba(acc, 0.6); ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(shoulder.x + facing * torsoW * 0.3, shoulder.y + torsoLen * 0.16); ctx.lineTo(hip.x - facing * torsoW * 0.22, hip.y - torsoLen * 0.18); ctx.stroke();
    }
  }

  // Bras principal
  limb([shoulder, elbowMain, hand], main, armW);
  ctx.fillStyle = OUTLINE; ctx.beginPath(); ctx.arc(hand.x, hand.y, armW * 0.64 + 1.8, 0, TAU); ctx.fill();
  ctx.fillStyle = player ? mix(acc, '#ffffff', 0.42) : main; ctx.beginPath(); ctx.arc(hand.x, hand.y, armW * 0.64, 0, TAU); ctx.fill();

  // Écharpe du joueur (derrière la tête, devant le torse)
  if (player && !downed) {
    const wave = Math.sin(time * 6.2 + phase * 0.25) * legs * 0.07;
    const nx = shoulder.x, ny = shoulder.y + 2;
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(nx - facing * 3, ny); ctx.quadraticCurveTo(nx - facing * legs * 0.36, ny + 4 + wave, nx - facing * legs * 0.72, ny + legs * 0.1 + wave * 1.8); ctx.stroke();
    ctx.strokeStyle = trim; ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.moveTo(nx - facing * 3, ny); ctx.quadraticCurveTo(nx - facing * legs * 0.36, ny + 4 + wave, nx - facing * legs * 0.72, ny + legs * 0.1 + wave * 1.8); ctx.stroke();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(nx, ny + 1, headR * 0.86, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.strokeStyle = trim; ctx.lineWidth = 4.6;
    ctx.beginPath(); ctx.moveTo(nx - facing * headR * 0.82, ny + 2); ctx.quadraticCurveTo(nx, ny + headR * 0.95, nx + facing * headR * 0.82, ny + 2); ctx.stroke();
  } else if (!player && !downed && (arch === 'skirmisher' || arch === 'reaper')) {
    // écharpe / lambeaux
    const wave = Math.sin(time * 4.8 + phase * 0.3) * legs * 0.08;
    const col = arch === 'reaper' ? cloth : main;
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 5.5; ctx.beginPath(); ctx.moveTo(shoulder.x - facing * headR * 0.5, shoulder.y + 2); ctx.quadraticCurveTo(shoulder.x - facing * legs * 0.38, shoulder.y + 8 + wave, shoulder.x - facing * legs * 0.62, shoulder.y + torsoLen * 0.3 + wave * 1.6); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(shoulder.x - facing * headR * 0.5, shoulder.y + 2); ctx.quadraticCurveTo(shoulder.x - facing * legs * 0.38, shoulder.y + 8 + wave, shoulder.x - facing * legs * 0.62, shoulder.y + torsoLen * 0.3 + wave * 1.6); ctx.stroke();
  }

  // Tête
  const hx = head.x, hy = head.y;
  ctx.fillStyle = OUTLINE; ctx.beginPath(); ctx.arc(hx, hy, headR + 2.7, 0, TAU); ctx.fill();
  const hg = rad(ctx, hx - facing * headR * 0.28, hy - headR * 0.3, headR * 0.15, headR * 1.45, [[0, mix(headFill, '#ffffff', 0.35)], [0.55, headFill], [1, mix(headFill, cloth, 0.5)]]);
  ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(hx, hy, headR, 0, TAU); ctx.fill();

  const faceX = hx + facing * headR * 0.32;
  if (player) {
    // visière
    ctx.fillStyle = '#122230';
    if (facing > 0) rr(ctx, hx - headR * 0.18, hy - headR * 0.34, headR * 1.02, headR * 0.62, headR * 0.22);
    else rr(ctx, hx - headR * 0.84, hy - headR * 0.34, headR * 1.02, headR * 0.62, headR * 0.22);
    ctx.fill();
    ctx.save(); ctx.shadowColor = acc; ctx.shadowBlur = 8; ctx.fillStyle = acc;
    ctx.beginPath(); ctx.arc(hx + facing * headR * 0.45, hy - headR * 0.04, headR * 0.16, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = rgba('#ffffff', 0.65); ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(hx, hy, headR * 0.78, Math.PI * 1.15, Math.PI * 1.72); ctx.stroke();
    // petite crête
    ctx.fillStyle = trim; ctx.beginPath(); ctx.moveTo(hx - facing * headR * 0.2, hy - headR * 0.92); ctx.quadraticCurveTo(hx - facing * headR * 0.7, hy - headR * 1.36, hx - facing * headR * 1.05, hy - headR * 0.98); ctx.quadraticCurveTo(hx - facing * headR * 0.55, hy - headR * 0.94, hx - facing * headR * 0.2, hy - headR * 0.72); ctx.closePath(); ctx.fill();
  } else if (arch === 'reaper') {
    // capuche
    ctx.fillStyle = mix(cloth, '#000000', 0.32);
    ctx.beginPath(); ctx.arc(hx - facing * headR * 0.1, hy - headR * 0.1, headR * 1.22, Math.PI * 0.72, Math.PI * 2.18); ctx.lineTo(hx - facing * headR * 0.1, hy + headR * 0.75); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = '#090810'; ctx.beginPath(); ctx.ellipse(faceX, hy + headR * 0.08, headR * 0.62, headR * 0.7, 0, 0, TAU); ctx.fill();
    ctx.save(); ctx.shadowColor = acc; ctx.shadowBlur = 10; ctx.fillStyle = acc;
    ctx.beginPath(); ctx.arc(hx + facing * headR * 0.2, hy, headR * 0.14, 0, TAU); ctx.arc(hx + facing * headR * 0.56, hy, headR * 0.14, 0, TAU); ctx.fill(); ctx.restore();
  } else if (arch === 'brute' || (def && (def.kind === 'boss' || def.kind === 'mini'))) {
    // casque à cornes
    const horn = headR * (def.kind === 'boss' ? 1.15 : 0.9);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(hx + s * headR * 0.62 * facing, hy - headR * 0.5);
      ctx.quadraticCurveTo(hx + s * headR * 1.35 * facing, hy - headR * 1.1, hx + s * headR * 1.05 * facing, hy - headR * 1.65);
      ctx.quadraticCurveTo(hx + s * headR * 0.95 * facing, hy - headR * 0.95, hx + s * headR * 0.44 * facing, hy - headR * 0.66);
      ctx.closePath();
      ctx.fillStyle = mix(headFill, '#f6ead4', 0.45); ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.6; ctx.stroke();
    }
    ctx.fillStyle = mix(cloth, '#000000', 0.3);
    rr(ctx, hx - headR * 0.9, hy - headR * 0.42, headR * 1.8, headR * 0.46, headR * 0.18); ctx.fill();
    ctx.strokeStyle = rgba(acc, 0.85); ctx.lineWidth = 1.6; ctx.stroke();
    ctx.save(); ctx.shadowColor = acc; ctx.shadowBlur = 8; ctx.fillStyle = acc;
    rr(ctx, hx + (facing > 0 ? headR * 0.05 : -headR * 0.95), hy - headR * 0.02, headR * 0.9, headR * 0.22, headR * 0.1); ctx.fill(); ctx.restore();
    if (def && def.kind === 'boss') {
      ctx.fillStyle = '#ffd479';
      for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(hx + i * headR * 0.42, hy - headR * 0.86); ctx.lineTo(hx + i * headR * 0.42 - 3.4, hy - headR * 1.36); ctx.lineTo(hx + i * headR * 0.42 + 3.4, hy - headR * 1.36); ctx.closePath(); ctx.fill(); }
    }
  } else if (arch === 'duelist') {
    // plume + masque doré
    ctx.strokeStyle = acc; ctx.lineWidth = Math.max(3.5, headR * 0.3); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(hx - facing * headR * 0.1, hy - headR * 0.86); ctx.quadraticCurveTo(hx - facing * headR * 0.9, hy - headR * 1.7, hx - facing * headR * 1.75, hy - headR * 1.1); ctx.stroke();
    ctx.strokeStyle = rgba('#ffffff', 0.4); ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(hx - facing * headR * 0.25, hy - headR * 1.0); ctx.quadraticCurveTo(hx - facing * headR * 0.9, hy - headR * 1.48, hx - facing * headR * 1.5, hy - headR * 1.12); ctx.stroke();
    ctx.fillStyle = '#ffd479'; ctx.beginPath(); ctx.arc(hx + facing * headR * 0.08, hy - headR * 0.66, headR * 0.62, Math.PI, TAU); ctx.fill();
    ctx.fillStyle = '#0c0b12'; rr(ctx, hx + (facing > 0 ? headR * 0.0 : -headR * 0.95), hy - headR * 0.2, headR * 0.95, headR * 0.32, 2); ctx.fill();
    ctx.save(); ctx.shadowColor = acc; ctx.shadowBlur = 8; ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(hx + facing * headR * 0.42, hy - headR * 0.04, headR * 0.13, 0, TAU); ctx.fill(); ctx.restore();
  } else if (arch === 'gunner') {
    // chapeau à larges bords
    ctx.fillStyle = mix(cloth, '#000000', 0.25);
    ctx.beginPath(); ctx.ellipse(hx, hy - headR * 0.55, headR * 1.62, headR * 0.3, -facing * 0.08, 0, TAU); ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.6; ctx.stroke();
    rr(ctx, hx - headR * 0.68, hy - headR * 1.36, headR * 1.36, headR * 0.86, 4); ctx.fillStyle = mix(cloth, '#000000', 0.12); ctx.fill(); ctx.stroke();
    rr(ctx, hx - headR * 0.66, hy - headR * 0.82, headR * 1.32, headR * 0.24, 2); ctx.fillStyle = acc; ctx.fill();
    ctx.fillStyle = '#0c0b12'; rr(ctx, hx + (facing > 0 ? headR * 0.08 : -headR * 0.92), hy - headR * 0.05, headR * 0.86, headR * 0.28, 2); ctx.fill();
    ctx.save(); ctx.shadowColor = acc; ctx.shadowBlur = 7; ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(hx + facing * headR * 0.42, hy + headR * 0.08, headR * 0.13, 0, TAU); ctx.fill(); ctx.restore();
  } else if (arch === 'skirmisher') {
    // bandana
    ctx.fillStyle = acc; rr(ctx, hx - headR, hy - headR * 0.62, headR * 2, headR * 0.42, headR * 0.12); ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx - facing * headR * 0.92, hy - headR * 0.4);
    ctx.quadraticCurveTo(hx - facing * headR * 1.6, hy - headR * 0.2 + Math.sin(time * 7) * 3, hx - facing * headR * 2.0, hy + headR * 0.2);
    ctx.lineWidth = Math.max(2.6, headR * 0.22); ctx.strokeStyle = acc; ctx.stroke();
    ctx.fillStyle = '#0c0b12'; rr(ctx, hx + (facing > 0 ? headR * 0.12 : -headR * 0.92), hy + headR * 0.02, headR * 0.8, headR * 0.26, 2); ctx.fill();
    ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(faceX, hy + headR * 0.15, headR * 0.12, 0, TAU); ctx.fill();
  } else {
    // demi-heaume / visière
    ctx.fillStyle = mix(cloth, main, 0.3);
    ctx.beginPath(); ctx.arc(hx, hy - headR * 0.08, headR * 0.98, Math.PI * 1.04, Math.PI * 1.96); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = '#0c0b12'; rr(ctx, hx + (facing > 0 ? headR * 0.02 : -headR * 0.94), hy - headR * 0.08, headR * 0.92, headR * 0.3, 2); ctx.fill();
    ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(hx + facing * headR * 0.44, hy + headR * 0.06, headR * 0.13, 0, TAU); ctx.fill();
  }

  // Étoiles d'étourdissement
  if (stun && !dead) {
    for (let i = 0; i < 3; i++) {
      const a = time * 6.5 + i * (TAU / 3);
      const sx = head.x + Math.cos(a) * headR * 1.15, sy = head.y - headR * 1.5 + Math.sin(a) * headR * 0.32;
      ctx.save(); ctx.shadowColor = '#ffe36b'; ctx.shadowBlur = 8; ctx.fillStyle = '#ffe36b';
      starPath(ctx, sx, sy, 5.5, 2.4, 5, time * 3); ctx.fill(); ctx.restore();
    }
  }
  // Traces de dash / néon
  if (player && actor.dodgeGlow > 0 && !downed) {
    const a = clamp(actor.dodgeGlow * 2.4, 0, 0.7);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 1; i <= 3; i++) {
      const offX = -Math.sign(vx || 1) * i * 16 * clamp(sp / 400, 0.3, 1);
      ctx.globalAlpha = a * (0.4 - i * 0.09);
      ctx.strokeStyle = '#9fe8ff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(shoulder.x + offX, shoulder.y); ctx.lineTo(hip.x + offX, hip.y); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

// ─────────────────────────── DRAGON ───────────────────────────
function bezierPoint(p0, p1, p2, p3, t) {
  const u = 1 - t;
  return {
    x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
    y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
  };
}

function drawDragon(ctx, actor, game, time) {
  const def = actor.def;
  const pos = actor.body.pos;
  const facing = actor.facing || 1;
  const R = actor.radius || 44, legs = actor.legs || 64;
  const size = def.size || 4;
  const pal = def.palette || ['#b97745', '#3d241b', '#ffb347'];
  const dead = !actor.alive, hit = (actor.hitFlash || 0) > 0;
  const P = (c) => hit ? '#ffffff' : dead ? mix(c, '#2a2730', 0.45) : c;
  const vx = actor.body.vel.x, vy = actor.body.vel.y;
  const onGround = actor.body.onGround;
  const phase = (actor.animT || time) * 2.4;
  const walkAmt = onGround ? clamp(Math.abs(vx) / 150, 0, 1) : 0;
  const step = Math.sin(phase * 2.1) * R * 0.22 * walkAmt;
  const bob = onGround ? Math.sin(time * 2.1 + R) * R * 0.035 : 0;
  const flap = onGround ? Math.sin(time * 1.9 + R * 0.1) * 0.18 : Math.sin((actor.animT || time) * 7.5) * 0.4;
  const breathing = actor.attackPhase === 'breath-windup' || actor.attackPhase === 'breath' || actor.attackPhase === 'brawl' && actor.strikeIntent;
  const jaw = breathing ? clamp(1 - (actor.attackTimer || 0) / 0.5, 0.25, 1) : 0;
  const aimLocal = Math.atan2(Math.sin(actor.aimAngle || 0), Math.cos(actor.aimAngle || 0) * facing);
  const wk = clamp(0.74 + size * 0.19, 0.95, 2.4);

  ctx.save();
  ctx.translate(pos.x, pos.y);
  ctx.scale(facing, 1);
  if (dead) {
    ctx.translate(0, legs * 0.88);
    ctx.rotate(0.16);
  }
  ctx.translate(0, bob);
  if (dead) ctx.globalAlpha = 0.92;

  const drawLimb = (pts, color, w, outline = 5) => {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = w + outline;
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y); ctx.stroke();
    ctx.strokeStyle = color; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y); ctx.stroke();
  };

  // Aile lointaine
  const drawWing = (back, k, alpha, colorMul) => {
    const armLen = R * 2.25 * wk * k;
    const lift = R * 1.62 * wk * k;
    const ox = back ? -R * 0.32 : R * 0.22, oy = -R * (back ? 0.72 : 0.52);
    const fl = flap * (back ? 0.85 : 1);
    const A = { x: ox + R * 0.28, y: oy + R * 0.22 };
    const B = { x: ox - R * 0.12 + fl * armLen * 0.12, y: oy - lift * 0.48 - fl * lift * 0.16 };
    const F1 = { x: B.x - armLen * 0.42, y: B.y - lift * 0.46 - fl * lift * 0.24 };
    const F2 = { x: B.x - armLen * 0.86, y: B.y - lift * 0.22 - fl * lift * 0.34 };
    const F3 = { x: B.x - armLen * 1.16, y: B.y + lift * 0.2 - fl * lift * 0.3 };
    const C = { x: ox - R * 1.05, y: oy + R * 0.82 };
    ctx.save();
    ctx.globalAlpha = alpha * (dead ? 0.92 : 1);
    ctx.beginPath();
    ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.lineTo(F1.x, F1.y);
    ctx.quadraticCurveTo(B.x - armLen * 0.36, B.y - lift * 0.04, F2.x, F2.y);
    ctx.quadraticCurveTo(B.x - armLen * 0.42, B.y + lift * 0.16, F3.x, F3.y);
    ctx.quadraticCurveTo(B.x - armLen * 0.5, B.y + lift * 0.38, C.x, C.y);
    ctx.closePath();
    ctx.fillStyle = lin(ctx, B.x, B.y - lift * 0.5, C.x, C.y, [[0, P(mix(pal[0], pal[1], 0.35 + colorMul))], [0.55, P(mix(pal[1], '#000000', 0.05 * colorMul))], [1, P(mix(pal[1], '#000000', 0.35))]]);
    ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = rgba(hit ? '#ffffff' : pal[0], 0.65); ctx.lineWidth = Math.max(3, R * 0.12); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.lineTo(F1.x, F1.y); ctx.moveTo(B.x, B.y); ctx.lineTo(F2.x, F2.y); ctx.moveTo(B.x, B.y); ctx.lineTo(F3.x, F3.y); ctx.stroke();
    // griffes aux articulations
    ctx.fillStyle = P(mix(pal[0], '#ffffff', 0.25));
    for (const p of [B, F1, F2, F3]) { ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(3, R * 0.13), 0, TAU); ctx.fill(); }
    ctx.restore();
  };
  drawWing(true, 0.9, 0.86, 0.25);

  // Queue
  const tailLen = R * (2.3 + Math.min(1.5, size * 0.14));
  const wag = Math.sin(time * 2.2 + (actor.animT || time) * 1.8) * R * 0.22;
  const tailPts = [
    { x: -R * 0.9, y: R * 0.06 }, { x: -tailLen * 0.5, y: R * 0.42 + wag }, { x: -tailLen * 0.8, y: R * 0.05 - wag * 0.7 }, { x: -tailLen, y: -R * 0.3 + wag * 0.4 },
  ];
  ctx.save();
  for (let i = 0; i < 12; i++) {
    const pA = bezierPoint(tailPts[0], tailPts[1], tailPts[2], tailPts[3], i / 12);
    const pB = bezierPoint(tailPts[0], tailPts[1], tailPts[2], tailPts[3], (i + 1) / 12);
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = Math.max(4, R * 0.46 * (1 - i / 15)) + 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(pA.x, pA.y); ctx.lineTo(pB.x, pB.y); ctx.stroke();
  }
  for (let i = 0; i < 12; i++) {
    const pA = bezierPoint(tailPts[0], tailPts[1], tailPts[2], tailPts[3], i / 12);
    const pB = bezierPoint(tailPts[0], tailPts[1], tailPts[2], tailPts[3], (i + 1) / 12);
    ctx.strokeStyle = P(mix(pal[1], pal[0], 0.2 + 0.3 * (i / 12))); ctx.lineWidth = Math.max(3, R * 0.46 * (1 - i / 15)); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(pA.x, pA.y); ctx.lineTo(pB.x, pB.y); ctx.stroke();
  }
  // pointe de queue
  const tailTip = bezierPoint(tailPts[0], tailPts[1], tailPts[2], tailPts[3], 1);
  ctx.fillStyle = P(pal[2]);
  ctx.beginPath(); ctx.moveTo(tailTip.x + R * 0.15, tailTip.y - R * 0.12); ctx.lineTo(tailTip.x - R * 0.55, tailTip.y - R * 0.1); ctx.lineTo(tailTip.x - R * 0.08, tailTip.y + R * 0.32); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.restore();

  // Pattes arrière (lointaine puis proche)
  const hipX = -R * 0.62, hipY = R * 0.26;
  const hind = (dx, dark) => {
    const footX = hipX + dx + step * (dx > 0 ? 1 : -1), footY = legs - Math.max(0, step * (dx > 0 ? 1 : -1)) * 0.35;
    const knee = { x: hipX + dx * 0.4 - R * 0.34, y: (hipY + footY) * 0.5 + R * 0.05 };
    const col = dark ? mix(pal[1], '#000000', 0.32) : mix(pal[0], pal[1], 0.42);
    drawLimb([{ x: hipX, y: hipY }, knee, { x: footX, y: footY }], P(col), Math.max(11, R * 0.34), 5.5);
    // griffes
    ctx.strokeStyle = P(mix(pal[0], '#ffffff', 0.32)); ctx.lineWidth = Math.max(3.2, R * 0.11); ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(footX + (i - 1) * R * 0.14, footY); ctx.lineTo(footX + R * 0.12 + i * R * 0.22, footY + 2); ctx.stroke(); }
  };
  hind(R * 0.28, true);

  // Corps
  ctx.save();
  ctx.translate(0, R * 0.02);
  ctx.rotate(onGround ? 0 : clamp(vy * 0.00035, -0.22, 0.22));
  const bodyGrad = lin(ctx, 0, -R, 0, R, [[0, P(mix(pal[0], pal[1], 0.12))], [0.38, P(pal[0])], [0.72, P(mix(pal[0], pal[1], 0.62))], [1, P(mix(pal[1], '#000000', 0.25))]]);
  ctx.beginPath(); ctx.ellipse(0, 0, R * 1.58, R * 1.02, 0, 0, TAU);
  ctx.fillStyle = bodyGrad; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 5; ctx.stroke();
  // Plaques ventrales
  ctx.strokeStyle = rgba(hit ? '#ffffff' : mix(pal[0], '#ffe6b8', 0.5), 0.45); ctx.lineWidth = Math.max(2.2, R * 0.075); ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(i * R * 0.42 - R * 0.2, R * 0.5); ctx.quadraticCurveTo(i * R * 0.42, R * 0.88, i * R * 0.42 + R * 0.26, R * 0.5); ctx.stroke();
  }
  // Écailles
  ctx.strokeStyle = rgba(P(pal[2]), 0.3); ctx.lineWidth = Math.max(1.6, R * 0.045);
  for (let i = 0; i < 8; i++) {
    const sx = (hash(i * 3.1 + 7) - 0.5) * R * 2.3, sy = (hash(i * 5.7 + 2) - 0.5) * R * 1.1;
    ctx.beginPath(); ctx.arc(sx, sy, R * 0.16, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  // Épines dorsales
  ctx.fillStyle = P(mix(pal[2], pal[1], 0.3)); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.4;
  for (let i = -3; i <= 3; i++) {
    const sx = i * R * 0.36, sy = -Math.sqrt(Math.max(0, 1 - (sx / (R * 1.6)) ** 2)) * R * 1.0 + 2;
    const hgt = R * (0.3 + hash(i * 2.3 + 9) * 0.24) * (i === 0 ? 1.15 : 1);
    ctx.beginPath(); ctx.moveTo(sx - R * 0.14, sy); ctx.lineTo(sx - R * 0.06, sy - hgt); ctx.lineTo(sx + R * 0.15, sy + R * 0.02); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();

  // Patte avant (bras)
  const shX = R * 0.82, shY = R * 0.16;
  {
    const clawX = shX + R * 0.38 + step * 0.5, clawY = legs * 0.84;
    const elbowP = { x: shX + R * 0.38, y: (shY + clawY) * 0.52 };
    drawLimb([{ x: shX, y: shY }, elbowP, { x: clawX, y: clawY }], P(mix(pal[0], pal[1], 0.32)), Math.max(9, R * 0.25), 5);
    ctx.strokeStyle = P(mix(pal[0], '#ffffff', 0.3)); ctx.lineWidth = Math.max(3, R * 0.095); ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(clawX, clawY); ctx.lineTo(clawX + R * 0.18 + i * R * 0.16, clawY + R * 0.1 - i * R * 0.06); ctx.stroke(); }
  }
  // Patte arrière proche
  hind(-R * 0.14, false);

  // Aile proche
  drawWing(false, 1, 1, 0);

  // Cou
  const neckStart = { x: R * 0.86, y: -R * 0.46 };
  const headBase = { x: R * 0.36, y: -(legs + R * 0.56) };
  const nPts = [neckStart, { x: R * 1.42, y: -(legs * 0.36 + R * 0.42) }, { x: R * 0.1, y: -(legs * 0.74 + R * 0.5) }, headBase];
  const drawNeck = (extra, color, scale) => {
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const N = 14;
    for (let i = 0; i < N; i++) {
      const a = bezierPoint(...nPts, i / N), b = bezierPoint(...nPts, (i + 1) / N);
      const w = lerp(R * 0.74, R * 0.42, Math.pow(i / N, 0.8)) * scale + extra;
      ctx.strokeStyle = color; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    ctx.restore();
  };
  drawNeck(8, OUTLINE, 1);
  drawNeck(0, P(mix(pal[1], pal[0], 0.35)), 1);
  drawNeck(-R * 0.18, P(mix(pal[0], pal[1], 0.25)), 1);
  // crête du cou
  ctx.fillStyle = P(mix(pal[2], pal[1], 0.25)); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
  for (let i = 1; i <= 5; i++) {
    const p = bezierPoint(...nPts, i / 6.2);
    ctx.beginPath(); ctx.moveTo(p.x - R * 0.15, p.y - R * 0.18); ctx.lineTo(p.x - R * 0.42, p.y - R * 0.65 - i * R * 0.03); ctx.lineTo(p.x + R * 0.18, p.y - R * 0.28); ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  // Tête
  ctx.save();
  ctx.translate(headBase.x + R * 0.2, headBase.y + R * 0.02);
  ctx.rotate(clamp(aimLocal * 0.32, -0.38, 0.42) + Math.sin(time * 1.8 + R) * 0.03);
  // mâchoire inférieure
  const jawAngle = 0.24 + jaw * 0.48 + (actor.attackPhase === 'brawl' || actor.attackPhase === 'strike' ? 0.2 : 0);
  ctx.save(); ctx.rotate(jawAngle * 0.52);
  ctx.beginPath(); ctx.moveTo(-R * 0.18, R * 0.02); ctx.lineTo(R * 0.82, R * 0.04); ctx.lineTo(R * 0.7, R * 0.3); ctx.quadraticCurveTo(R * 0.2, R * 0.4, -R * 0.24, R * 0.24); ctx.closePath();
  ctx.fillStyle = P(mix(pal[1], pal[0], 0.28)); ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 4; ctx.stroke();
  // dents bas
  ctx.fillStyle = '#fff8e8';
  for (let i = 0; i < 4; i++) { const tx = R * 0.16 + i * R * 0.16; ctx.beginPath(); ctx.moveTo(tx, R * 0.02); ctx.lineTo(tx + R * 0.055, -R * 0.13); ctx.lineTo(tx + R * 0.11, R * 0.02); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  // crâne
  ctx.beginPath();
  ctx.moveTo(-R * 0.36, -R * 0.26); ctx.quadraticCurveTo(-R * 0.28, -R * 0.64, R * 0.2, -R * 0.5);
  ctx.quadraticCurveTo(R * 0.62, -R * 0.42, R * 0.96, -R * 0.18); ctx.lineTo(R * 1.02, R * 0.02);
  ctx.lineTo(R * 0.74, R * 0.08); ctx.lineTo(R * 0.2, R * 0.06); ctx.quadraticCurveTo(-R * 0.2, R * 0.14, -R * 0.42, R * 0.08); ctx.closePath();
  ctx.fillStyle = lin(ctx, 0, -R * 0.62, 0, R * 0.14, [[0, P(mix(pal[0], pal[1], 0.15))], [0.55, P(pal[0])], [1, P(mix(pal[0], pal[1], 0.55))]]);
  ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 4.5; ctx.stroke();
  // dents hautes
  ctx.fillStyle = '#fff8e8';
  for (let i = 0; i < 4; i++) {
    const tx = R * 0.34 + i * R * 0.16;
    ctx.beginPath(); ctx.moveTo(tx, R * 0.03); ctx.lineTo(tx + R * 0.06, R * 0.2 + (i === 1 ? R * 0.08 : 0)); ctx.lineTo(tx + R * 0.12, R * 0.03); ctx.closePath(); ctx.fill();
  }
  // cornes
  for (const s of [0, 1]) {
    ctx.beginPath();
    ctx.moveTo(-R * (0.12 + s * 0.26), -R * (0.46 + s * 0.02));
    ctx.quadraticCurveTo(-R * (0.72 + s * 0.35), -R * (1.0 + s * 0.12), -R * (1.28 + s * 0.3), -R * (0.7 + s * 0.28));
    ctx.quadraticCurveTo(-R * (0.66 + s * 0.24), -R * (0.68 + s * 0.05), -R * (0.26 + s * 0.2), -R * (0.26 + s * 0.02));
    ctx.closePath();
    ctx.fillStyle = s ? P(mix(pal[0], '#ffe9c9', 0.5)) : P(mix(pal[0], '#ffe9c9', 0.72));
    ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3.4; ctx.stroke();
  }
  if (def.kind === 'boss') {
    ctx.fillStyle = '#ffd479'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-R * 0.5, -R * 0.52); ctx.lineTo(-R * 0.36, -R * 0.9); ctx.lineTo(-R * 0.16, -R * 0.62); ctx.lineTo(0, -R * 1.0); ctx.lineTo(R * 0.16, -R * 0.6); ctx.lineTo(R * 0.34, -R * 0.84); ctx.lineTo(R * 0.42, -R * 0.44); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // œil
  ctx.save(); ctx.shadowColor = pal[2]; ctx.shadowBlur = 14; ctx.fillStyle = hit ? '#ffffff' : pal[2];
  ctx.beginPath(); ctx.ellipse(R * 0.2, -R * 0.2, R * 0.13, R * 0.075, -0.32, 0, TAU); ctx.fill(); ctx.restore();
  ctx.fillStyle = '#1a0d08'; ctx.beginPath(); ctx.ellipse(R * 0.21, -R * 0.2, R * 0.04, R * 0.062, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = Math.max(2.6, R * 0.085); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(R * 0.03, -R * 0.31); ctx.lineTo(R * 0.4, -R * 0.17); ctx.stroke();
  // narine
  ctx.fillStyle = rgba('#1a0d08', 0.85); ctx.beginPath(); ctx.ellipse(R * 0.84, -R * 0.08, R * 0.05, R * 0.035, 0.4, 0, TAU); ctx.fill();
  // lueur de souffle
  if (breathing) {
    const pulse = 0.7 + 0.3 * Math.sin(time * 28);
    glowSpot(ctx, R * 0.86, R * 0.04, R * (0.42 + jaw * 0.35), '#ff9a3c', 0.75 * pulse);
    glowSpot(ctx, R * 0.82, R * 0.02, R * 0.2, '#fff3b0', 0.9 * pulse);
  }
  ctx.restore();

  // Étourdissement (étoiles au-dessus de la tête)
  if ((actor.stun || 0) > 0 && actor.alive) {
    for (let i = 0; i < 3; i++) {
      const a = time * 6 + i * (TAU / 3);
      const sx = headBase.x + Math.cos(a) * R * 0.9, sy = headBase.y - R * 0.95 + Math.sin(a) * R * 0.26;
      ctx.save(); ctx.shadowColor = '#ffe36b'; ctx.shadowBlur = 10; ctx.fillStyle = '#ffe36b';
      starPath(ctx, sx, sy, Math.max(7, R * 0.16), Math.max(3, R * 0.07), 5, time * 3); ctx.fill(); ctx.restore();
    }
  }
  ctx.restore();
}

export function drawActor(ctx, actor, game, time) {
  if (!actor || !actor.body) return;
  const def = actor.def;
  if (def && def.dragon) drawDragon(ctx, actor, game, time);
  else drawHumanoid(ctx, actor, game, time);
}

// ─────────────────────────── BARRE AU-DESSUS DE L'ENNEMI ───────────────────────────
export function drawActorOverhead(ctx, actor, game, time) {
  if (!actor || actor.isPlayer || !actor.def) return;
  const info = actorHeadInfo(actor);
  const R = actor.radius || 20;
  const w = actor.def.kind === 'boss' ? Math.max(112, R * 3.1) : Math.max(66, R * 2.7);
  const h = actor.def.kind === 'boss' ? 9 : 7;
  const x = actor.body.pos.x - w / 2, y = info.top - 24;
  const hpK = clamp(actor.hp / Math.max(1, actor.maxHp), 0, 1);
  const poiseK = clamp((actor.poise ?? 0) / Math.max(1, actor.maxPoise || 1), 0, 1);
  // nom
  ctx.save();
  ctx.font = `800 ${actor.def.kind === 'boss' ? 15 : 12.5}px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(6,5,10,0.85)'; ctx.lineJoin = 'round';
  ctx.strokeText(actor.def.name, actor.body.pos.x, y - 5);
  ctx.fillStyle = actor.def.kind === 'boss' ? '#ffd9b0' : actor.def.kind === 'mini' ? '#ffe4a4' : '#efe4d2';
  ctx.fillText(actor.def.name, actor.body.pos.x, y - 5);
  // fond
  rr(ctx, x - 2, y - 2, w + 4, h + 4, (h + 4) / 2); ctx.fillStyle = 'rgba(8,7,13,0.78)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1; ctx.stroke();
  // vie
  if (hpK > 0) {
    rr(ctx, x, y, w * hpK, h, h / 2);
    ctx.fillStyle = actor.def.kind === 'boss'
      ? lin(ctx, x, 0, x + w, 0, [[0, '#ff7d4a'], [0.55, '#ff4d5a'], [1, '#ff2d5a']])
      : lin(ctx, x, 0, x + w, 0, [[0, '#ffb454'], [1, '#ff6b4a']]);
    ctx.fill();
  }
  // garde (poise)
  if (actor.alive && actor.maxPoise) {
    const pw = w * 0.94;
    rr(ctx, actor.body.pos.x - pw / 2, y + h + 4, pw, 3, 1.5); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fill();
    if (poiseK > 0) { rr(ctx, actor.body.pos.x - pw / 2, y + h + 4, pw * poiseK, 3, 1.5); ctx.fillStyle = actor.stun > 0 ? '#fff3b0' : '#ffd479'; ctx.fill(); }
  }
  // états
  let status = '';
  if (!actor.alive) status = 'VAINCU';
  else if (actor.stun > 0) status = 'ÉTOURDI';
  else if (actor.burning > 0) status = 'BRÛLE';
  if (status) {
    ctx.font = `800 10.5px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(6,5,10,0.85)';
    ctx.strokeText(status, actor.body.pos.x, y + h + 9);
    ctx.fillStyle = actor.stun > 0 ? '#ffe36b' : actor.burning > 0 ? '#ff9d5c' : '#ff9aa5';
    ctx.fillText(status, actor.body.pos.x, y + h + 9);
  }
  ctx.restore();
}
