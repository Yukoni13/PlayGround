// Rendu des monstres, des boss et de leurs télégraphes d'attaque
import { BOSSES } from './config.js';
import { clamp, hash, groundY } from './world.js';
import { TAU, css, rgba, circle, ellipse, poly, rr, glow, noGlow, capsule, star, lighten, darken } from './render-common.js';
import { drawHpBar } from './render-actors.js';
import { drawRagdollEnemy } from './render-creatures.js';

export function drawEnemy(ctx, e, time, corpse = false) {
  if (e.dead && !corpse) return;
  const gy = groundY(e.x);
  ctx.save();
  ctx.fillStyle = corpse ? 'rgba(0,0,0,0.16)' : 'rgba(0,0,0,0.22)';
  ellipse(ctx, e.x, gy + 3, e.w * (e.boss ? 0.5 : 0.44), 6 + (e.fly ? 2 : 0)); ctx.fill();
  if (e.boss && e.phase === 2 && !corpse) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(e.x, e.y - e.h * 0.5, 10, e.x, e.y - e.h * 0.5, e.h * 0.95);
    g.addColorStop(0, rgba(e.def.accent, 0.22 + 0.08 * Math.sin(time * 6))); g.addColorStop(1, rgba(e.def.accent, 0));
    ctx.fillStyle = g; ctx.fillRect(e.x - e.h, e.y - e.h * 1.6, e.h * 2, e.h * 2); ctx.restore();
  }
  if (e.rig) {
    // Rendu commun piloté par le squelette ragdoll PBD (membres, tête et torse simulés).
    drawRagdollEnemy(ctx, e, time, corpse);
  } else {
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.scale(e.facing, 1);
    ctx.lineJoin = 'round';
    const windup = e.state === 'windup';
    const attack = e.state === 'attack' || e.state === 'dive';
    if (e.boss) drawBoss(ctx, e, time, windup, attack);
    else drawMonster(ctx, e, time, windup, attack);
    // Couronne d'élite
    if (e.elite && !e.boss) {
      ctx.fillStyle = '#ffd479'; ctx.strokeStyle = '#5a3a10'; ctx.lineWidth = 1.4;
      poly(ctx, [[-11, -e.h - 14], [-11, -e.h - 26], [-5, -e.h - 20], [0, -e.h - 29], [5, -e.h - 20], [11, -e.h - 26], [11, -e.h - 14]]);
      ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
  if (!e.boss && !corpse) drawHpBar(ctx, e);
}

function mixc(e, c) { return e.flash > 0 ? '#ffffff' : c; }

function drawMonster(ctx, e, time, windup, attack) {
  const w = e.w, h = e.h, C = (c) => mixc(e, c), c1 = C(e.def.color), c2 = C(e.def.color2);
  const moving = Math.abs(e.vx) > 18;
  const lp = e.t * (7 + Math.abs(e.vx) * 0.04);
  ctx.strokeStyle = '#1a1420'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  switch (e.kind) {
    case 'slime': {
      const sq = e.onGround ? 1 + Math.sin(e.t * 7 + e.seed) * 0.07 : 0.84;
      const rx = w * 0.52 * (1 / Math.sqrt(sq)), ry = h * 0.48 * sq;
      const cy = -ry - 1;
      const g = ctx.createRadialGradient(-rx * 0.3, cy - ry * 0.4, 2, 0, cy, rx * 1.2);
      g.addColorStop(0, lighten(c1, 0.45)); g.addColorStop(0.5, c1); g.addColorStop(1, c2);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(0, cy, rx, ry, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(20,40,20,0.65)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; ellipse(ctx, -rx * 0.35, cy - ry * 0.4, rx * 0.22, ry * 0.14, -0.5); ctx.fill();
      // yeux
      ctx.fillStyle = '#fff'; circle(ctx, rx * 0.12, cy - 1, 4.4); ctx.fill(); circle(ctx, rx * 0.52, cy - 1, 4.2); ctx.fill();
      ctx.fillStyle = '#16241a'; circle(ctx, rx * 0.2, cy, 2.2); ctx.fill(); circle(ctx, rx * 0.6, cy, 2.2); ctx.fill();
      ctx.strokeStyle = '#16241a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(rx * 0.38, cy + 3, 4, 0.15, Math.PI - 0.15); ctx.stroke();
      break;
    }
    case 'wolf': case 'frost_wolf': {
      const icy = e.kind === 'frost_wolf';
      // queue
      ctx.strokeStyle = c2; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-w * 0.36, -h * 0.72);
      ctx.quadraticCurveTo(-w * 0.62, -h * 0.95 + Math.sin(lp) * 5, -w * 0.68, -h * 1.05); ctx.stroke();
      // pattes
      for (const [lx, off] of [[-w * 0.28, 0], [-w * 0.16, Math.PI], [w * 0.18, Math.PI], [w * 0.3, 0]]) {
        const sw = moving ? Math.sin(lp + off) * 8 : 0;
        const lift = moving ? Math.max(0, Math.cos(lp + off)) * 5 : 0;
        ctx.strokeStyle = C(e.def.color2); ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(lx, -h * 0.5); ctx.lineTo(lx + sw, -lift); ctx.stroke();
        ctx.fillStyle = '#1e1a24'; rr(ctx, lx + sw - 4, -lift - 2, 9, 4, 2); ctx.fill();
      }
      // corps
      const g = ctx.createLinearGradient(0, -h * 1.1, 0, -h * 0.2);
      g.addColorStop(0, lighten(c1, 0.25)); g.addColorStop(1, c2);
      ctx.fillStyle = g; ellipse(ctx, 0, -h * 0.68, w * 0.42, h * 0.3); ctx.fill();
      ctx.strokeStyle = '#1a1420'; ctx.lineWidth = 2; ctx.stroke();
      if (icy) { ctx.fillStyle = 'rgba(230,248,255,0.75)'; poly(ctx, [[-w * 0.25, -h * 0.95], [-w * 0.12, -h * 1.16], [0, -h * 1.0], [w * 0.1, -h * 1.12], [w * 0.2, -h * 0.94]]); ctx.fill(); }
      // tête
      const hx = w * 0.36 + (attack ? 5 : 0), hy = -h * 0.82 + (windup ? 4 : 0);
      ctx.fillStyle = c1; circle(ctx, hx, hy, h * 0.25); ctx.fill(); ctx.stroke();
      ctx.fillStyle = c1; poly(ctx, [[hx + h * 0.1, hy - 3], [hx + h * 0.44, hy + 3], [hx + h * 0.14, hy + 7]]); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1e1a24'; circle(ctx, hx + h * 0.44, hy + 3, 2.2); ctx.fill();
      // oreilles
      ctx.fillStyle = c2; poly(ctx, [[hx - 8, hy - 6], [hx - 5, hy - 20], [hx + 2, hy - 9]]); ctx.fill(); ctx.stroke();
      poly(ctx, [[hx + 1, hy - 8], [hx + 7, hy - 19], [hx + 9, hy - 7]]); ctx.fill(); ctx.stroke();
      // œil
      ctx.fillStyle = icy ? '#8fe6ff' : '#ffcf5a'; circle(ctx, hx + 3, hy - 2, 2.1); ctx.fill();
      if (windup) { ctx.fillStyle = 'rgba(255,90,70,0.5)'; circle(ctx, hx + 3, hy - 2, 5); ctx.fill(); }
      break;
    }
    case 'goblin': {
      // jambes
      ctx.strokeStyle = c2; ctx.lineWidth = 6;
      for (const lx of [-6, 7]) { const sw = moving ? Math.sin(lp + lx) * 7 : 0; ctx.beginPath(); ctx.moveTo(lx * 0.6, -h * 0.32); ctx.lineTo(lx + sw, -2); ctx.stroke(); }
      // corps
      ctx.fillStyle = C('#6b4a34'); rr(ctx, -w * 0.34, -h * 0.68, w * 0.68, h * 0.4, 7); ctx.fill(); ctx.stroke();
      // tête
      const hy = -h * 0.82 + (windup ? 3 : 0);
      ctx.fillStyle = c1; circle(ctx, 2, hy, h * 0.22); ctx.fill(); ctx.stroke();
      // oreilles pointues
      ctx.fillStyle = c1; poly(ctx, [[-6, hy - 4], [-24, hy - 13], [-9, hy + 3]]); ctx.fill(); ctx.stroke();
      poly(ctx, [[8, hy - 5], [25, hy - 14], [11, hy + 3]]); ctx.fill(); ctx.stroke();
      // yeux + nez
      ctx.fillStyle = '#ffe27a'; circle(ctx, 3, hy - 1, 2.6); ctx.fill(); circle(ctx, 12, hy - 1, 2.4); ctx.fill();
      ctx.fillStyle = '#1a1420'; circle(ctx, 4, hy - 1, 1.1); ctx.fill(); circle(ctx, 13, hy - 1, 1.1); ctx.fill();
      ctx.strokeStyle = '#1a1420'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(6, hy + 5); ctx.lineTo(11, hy + 6); ctx.stroke();
      // dague
      const ax = w * 0.42 + (attack ? 10 : 0), ay = -h * 0.48 + (attack ? -4 : 0);
      if (windup) { ctx.strokeStyle = '#d8dee8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax - 4, ay - 26); ctx.stroke(); }
      else { ctx.strokeStyle = '#d8dee8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + 18, ay - 2); ctx.stroke(); }
      ctx.strokeStyle = c1; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(w * 0.3, -h * 0.6); ctx.lineTo(ax, ay); ctx.stroke();
      break;
    }
    case 'yeti': {
      // jambes
      ctx.fillStyle = c2; rr(ctx, -w * 0.3, -h * 0.3, w * 0.24, h * 0.3, 7); ctx.fill(); ctx.stroke();
      rr(ctx, w * 0.08, -h * 0.3, w * 0.24, h * 0.3, 7); ctx.fill(); ctx.stroke();
      // corps massif
      const g = ctx.createLinearGradient(0, -h, 0, -h * 0.2); g.addColorStop(0, '#ffffff'); g.addColorStop(1, c2);
      ctx.fillStyle = e.flash > 0 ? '#fff' : g;
      ellipse(ctx, 0, -h * 0.58, w * 0.44, h * 0.38); ctx.fill(); ctx.stroke();
      // fourrure (pointes)
      ctx.fillStyle = c1;
      for (let i = 0; i < 5; i++) { poly(ctx, [[-w * 0.35 + i * w * 0.16, -h * 0.82], [-w * 0.3 + i * w * 0.16, -h * 0.98], [-w * 0.22 + i * w * 0.16, -h * 0.82]]); ctx.fill(); }
      // tête
      ctx.fillStyle = c1; circle(ctx, w * 0.18, -h * 0.86, h * 0.17); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#9fd0ff'; ctx.fillStyle = C('#8ec5ff'); poly(ctx, [[w * 0.08, -h * 0.98], [w * 0.04, -h * 1.12], [w * 0.16, -h * 1.0]]); ctx.fill(); ctx.stroke();
      poly(ctx, [[w * 0.24, -h * 1.0], [w * 0.34, -h * 1.12], [w * 0.34, -h * 0.96]]); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1a2a4a'; circle(ctx, w * 0.14, -h * 0.87, 2.6); ctx.fill(); circle(ctx, w * 0.28, -h * 0.87, 2.6); ctx.fill();
      ctx.fillStyle = '#ffffff'; poly(ctx, [[w * 0.12, -h * 0.79], [w * 0.16, -h * 0.74], [w * 0.2, -h * 0.79]]); ctx.fill();
      // bras
      const swing = windup ? -0.9 : attack ? 0.6 : Math.sin(e.t * 2) * 0.12;
      ctx.save(); ctx.translate(w * 0.32, -h * 0.66); ctx.rotate(swing);
      ctx.strokeStyle = '#1a1420'; ctx.lineWidth = 17; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(20, 4); ctx.stroke();
      ctx.strokeStyle = c1; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(20, 4); ctx.stroke();
      ctx.fillStyle = C('#bfd7ee'); circle(ctx, 23, 5, 9); ctx.fill();
      ctx.restore();
      break;
    }
    case 'snow_wraith': {
      const fl = Math.sin(e.t * 2.5 + e.seed) * 4;
      ctx.save(); ctx.translate(0, fl);
      // traîne
      const g = ctx.createLinearGradient(0, -h, 0, 0);
      g.addColorStop(0, rgba('#e8f6ff', 0.85)); g.addColorStop(1, rgba('#7fb4e6', 0.05));
      ctx.fillStyle = e.flash > 0 ? '#fff' : g;
      ctx.beginPath();
      ctx.moveTo(-w * 0.5, -h * 0.5);
      ctx.quadraticCurveTo(-w * 0.55, -h * 0.95, 0, -h * 0.98);
      ctx.quadraticCurveTo(w * 0.55, -h * 0.95, w * 0.5, -h * 0.5);
      ctx.quadraticCurveTo(w * 0.45, -h * 0.16, w * 0.2, -h * 0.08);
      ctx.quadraticCurveTo(w * 0.08, -h * 0.2, 0, -h * 0.06);
      ctx.quadraticCurveTo(-w * 0.1, -h * 0.22, -w * 0.24, -h * 0.1);
      ctx.quadraticCurveTo(-w * 0.48, -h * 0.2, -w * 0.5, -h * 0.5);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(160,220,255,0.6)'; ctx.lineWidth = 1.6; ctx.stroke();
      // capuche
      ctx.fillStyle = C('#3a5a8c');
      ctx.beginPath(); ctx.ellipse(0, -h * 0.72, w * 0.32, h * 0.24, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#12203a'; ellipse(ctx, w * 0.08, -h * 0.68, w * 0.2, h * 0.13); ctx.fill();
      // yeux
      glow(ctx, '#9fe8ff', 12); ctx.fillStyle = '#c8f4ff';
      circle(ctx, w * 0.03, -h * 0.69, 2.8); ctx.fill(); circle(ctx, w * 0.2, -h * 0.69, 2.6); ctx.fill(); noGlow(ctx);
      // mains spectrales
      ctx.fillStyle = rgba('#c8f4ff', 0.8);
      circle(ctx, w * 0.42, -h * 0.46, 5); ctx.fill(); circle(ctx, -w * 0.4, -h * 0.42, 4.4); ctx.fill();
      ctx.restore();
      break;
    }
    case 'imp': {
      // ailes
      const flap = Math.sin(e.t * 14) * 0.5;
      ctx.fillStyle = C('#5a1c22');
      ctx.save(); ctx.translate(-4, -h * 0.66); ctx.rotate(-0.5 + flap);
      poly(ctx, [[0, 0], [-w * 0.6, -h * 0.42], [-w * 0.32, -h * 0.16], [-w * 0.5, -h * 0.04], [0, 2]]); ctx.fill(); ctx.stroke();
      ctx.restore();
      // jambes
      ctx.strokeStyle = c2; ctx.lineWidth = 5;
      for (const lx of [-5, 6]) { const sw = moving ? Math.sin(lp + lx) * 6 : 0; ctx.beginPath(); ctx.moveTo(lx, -h * 0.3); ctx.lineTo(lx + sw, -2); ctx.stroke(); }
      // corps
      ctx.fillStyle = C('#c8442a'); ellipse(ctx, 0, -h * 0.48, w * 0.32, h * 0.26); ctx.fill(); ctx.stroke();
      // tête
      ctx.fillStyle = c1; circle(ctx, w * 0.08, -h * 0.8, h * 0.21); ctx.fill(); ctx.stroke();
      // cornes
      ctx.fillStyle = '#f2e2c8';
      poly(ctx, [[-3, -h * 0.95], [-9, -h * 1.14], [2, -h * 1.0]]); ctx.fill(); ctx.stroke();
      poly(ctx, [[10, -h * 0.98], [16, -h * 1.16], [15, -h * 0.94]]); ctx.fill(); ctx.stroke();
      // yeux
      ctx.fillStyle = '#ffe27a'; circle(ctx, 6, -h * 0.82, 2.6); ctx.fill(); circle(ctx, 16, -h * 0.82, 2.4); ctx.fill();
      ctx.fillStyle = '#1a1420'; circle(ctx, 7, -h * 0.82, 1.1); ctx.fill(); circle(ctx, 17, -h * 0.82, 1.1); ctx.fill();
      // queue
      ctx.strokeStyle = c2; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-w * 0.26, -h * 0.4); ctx.quadraticCurveTo(-w * 0.6, -h * 0.5, -w * 0.5, -h * 0.78); ctx.stroke();
      ctx.fillStyle = '#ff8a4a'; poly(ctx, [[-w * 0.5, -h * 0.8], [-w * 0.62, -h * 0.92], [-w * 0.42, -h * 0.9]]); ctx.fill();
      // griffes
      const cx2 = w * 0.36 + (attack ? 10 : 0);
      ctx.strokeStyle = c1; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(w * 0.2, -h * 0.52); ctx.lineTo(cx2, -h * 0.46); ctx.stroke();
      if (windup) { glow(ctx, '#ff7a3a', 12); circle(ctx, cx2, -h * 0.46, 5); ctx.fillStyle = '#ffd06a'; ctx.fill(); noGlow(ctx); }
      break;
    }
    case 'lava_golem': {
      // jambes
      ctx.fillStyle = C('#2a181c'); rr(ctx, -w * 0.32, -h * 0.3, w * 0.24, h * 0.3, 5); ctx.fill(); ctx.stroke();
      rr(ctx, w * 0.08, -h * 0.3, w * 0.24, h * 0.3, 5); ctx.fill(); ctx.stroke();
      // torse
      const g = ctx.createLinearGradient(0, -h, 0, -h * 0.2); g.addColorStop(0, '#6b3a32'); g.addColorStop(1, '#2a161a');
      ctx.fillStyle = e.flash > 0 ? '#fff' : g; rr(ctx, -w * 0.42, -h * 0.86, w * 0.84, h * 0.58, 10); ctx.fill(); ctx.stroke();
      // fissures
      ctx.strokeStyle = C('#ff7a3a'); ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      glow(ctx, '#ff6a2a', 10);
      ctx.beginPath(); ctx.moveTo(-w * 0.28, -h * 0.74); ctx.lineTo(-w * 0.1, -h * 0.62); ctx.lineTo(-w * 0.2, -h * 0.48); ctx.lineTo(0, -h * 0.38); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(w * 0.3, -h * 0.78); ctx.lineTo(w * 0.16, -h * 0.6); ctx.lineTo(w * 0.28, -h * 0.48); ctx.stroke();
      noGlow(ctx);
      // cœur
      const pulse = 0.8 + 0.2 * Math.sin(e.t * 6);
      ctx.fillStyle = C('#ffb040'); glow(ctx, '#ff7a2a', 16); circle(ctx, 0, -h * 0.56, 8 * pulse); ctx.fill(); noGlow(ctx);
      ctx.fillStyle = '#fff0b0'; circle(ctx, -1, -h * 0.59, 3 * pulse); ctx.fill();
      // tête
      ctx.fillStyle = C('#3d2226'); rr(ctx, -w * 0.18, -h * 1.04, w * 0.42, h * 0.2, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = C('#ffcf5a'); rr(ctx, -w * 0.08, -h * 1.0, w * 0.1, 5, 2); ctx.fill(); rr(ctx, w * 0.08, -h * 1.0, w * 0.1, 5, 2); ctx.fill();
      // bras
      const swing = windup ? -0.95 : attack ? 0.7 : Math.sin(e.t * 1.6) * 0.1;
      ctx.save(); ctx.translate(w * 0.38, -h * 0.7); ctx.rotate(swing);
      ctx.fillStyle = C('#3d2226'); rr(ctx, -4, -8, 20, h * 0.42, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = C('#5a2e2a'); circle(ctx, 6, h * 0.36, 13); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = C('#ff8a3d'); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(6, 18); ctx.lineTo(2, 26); ctx.stroke();
      ctx.restore();
      break;
    }
    case 'salamander': {
      // queue
      ctx.strokeStyle = c2; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-w * 0.3, -h * 0.4); ctx.quadraticCurveTo(-w * 0.64, -h * 0.42 + Math.sin(lp * 0.6) * 6, -w * 0.78, -h * 0.18); ctx.stroke();
      // pattes
      ctx.strokeStyle = c2; ctx.lineWidth = 5;
      for (const lx of [-w * 0.24, -w * 0.05, w * 0.18, w * 0.3]) {
        const sw = moving ? Math.sin(lp + lx) * 5 : 0;
        ctx.beginPath(); ctx.moveTo(lx, -h * 0.34); ctx.lineTo(lx + 2 + sw, -2); ctx.stroke();
      }
      // corps
      const g = ctx.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, '#ffb054'); g.addColorStop(0.6, c1); g.addColorStop(1, c2);
      ctx.fillStyle = e.flash > 0 ? '#fff' : g;
      ellipse(ctx, 0, -h * 0.46, w * 0.46, h * 0.26); ctx.fill(); ctx.stroke();
      // épines dorsales luisantes
      ctx.fillStyle = C('#ffe27a'); glow(ctx, '#ff9a3a', 10);
      for (let i = -3; i <= 1; i++) { poly(ctx, [[i * 9 - 4, -h * 0.66], [i * 9, -h * 0.9 - (i % 2) * 4], [i * 9 + 4, -h * 0.66]]); ctx.fill(); }
      noGlow(ctx);
      // tête
      ctx.fillStyle = c1; ellipse(ctx, w * 0.42, -h * 0.56, w * 0.2, h * 0.18); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe27a'; circle(ctx, w * 0.5, -h * 0.62, 2.6); ctx.fill();
      ctx.fillStyle = '#1a1420'; circle(ctx, w * 0.52, -h * 0.62, 1.2); ctx.fill();
      if (windup || attack) { ctx.fillStyle = `rgba(255,${140 + Math.floor(hash(time * 9) * 80)},60,0.85)`; glow(ctx, '#ff8a3d', 14); circle(ctx, w * 0.6, -h * 0.52, 5 + (attack ? 4 : 0)); ctx.fill(); noGlow(ctx); }
      break;
    }
    case 'harpy': {
      const flap = Math.sin(e.t * 11) * 0.55;
      // aile arrière
      ctx.fillStyle = C(e.def.color2);
      ctx.save(); ctx.translate(-4, -h * 0.62); ctx.rotate(-0.5 - flap * 0.7);
      poly(ctx, [[0, 0], [-w * 0.5, -h * 0.62], [-w * 0.9, -h * 0.3], [-w * 0.5, -h * 0.26], [-w * 0.72, -h * 0.02], [0, 8]]); ctx.fill(); ctx.stroke();
      ctx.restore();
      // serres
      ctx.strokeStyle = '#d8a24e'; ctx.lineWidth = 4;
      const tuck = e.state === 'dive' ? 6 : 12;
      ctx.beginPath(); ctx.moveTo(-2, -h * 0.3); ctx.lineTo(-6, -tuck); ctx.lineTo(0, -2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(6, -h * 0.3); ctx.lineTo(8, -tuck); ctx.lineTo(13, -2); ctx.stroke();
      // corps
      const g = ctx.createLinearGradient(0, -h, 0, -h * 0.2); g.addColorStop(0, c1); g.addColorStop(1, c2);
      ctx.fillStyle = e.flash > 0 ? '#fff' : g;
      ellipse(ctx, 0, -h * 0.52, w * 0.26, h * 0.28); ctx.fill(); ctx.stroke();
      // tête
      ctx.fillStyle = c1; circle(ctx, w * 0.16, -h * 0.86, h * 0.2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f2b24a'; poly(ctx, [[w * 0.28, -h * 0.88], [w * 0.52, -h * 0.78], [w * 0.26, -h * 0.76]]); ctx.fill(); ctx.stroke();
      // crête de plumes
      ctx.fillStyle = C(e.def.color2);
      poly(ctx, [[w * 0.06, -h * 1.0], [-w * 0.16, -h * 1.22], [w * 0.02, -h * 1.08], [-w * 0.1, -h * 1.18], [w * 0.14, -h * 0.98]]); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe27a'; circle(ctx, w * 0.22, -h * 0.9, 2.4); ctx.fill();
      ctx.fillStyle = '#1a1420'; circle(ctx, w * 0.24, -h * 0.9, 1.1); ctx.fill();
      // aile avant
      ctx.fillStyle = C(e.def.color);
      ctx.save(); ctx.translate(2, -h * 0.62); ctx.rotate(-0.25 + flap);
      poly(ctx, [[0, 0], [-w * 0.4, -h * 0.74], [-w * 0.92, -h * 0.52], [-w * 0.52, -h * 0.34], [-w * 0.84, -h * 0.06], [0, 10]]); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-8, -6); ctx.lineTo(-w * 0.78, -h * 0.46); ctx.stroke();
      ctx.restore();
      break;
    }
    case 'gargoyle': {
      // ailes repliées
      ctx.fillStyle = C('#4a5361');
      poly(ctx, [[-8, -h * 0.74], [-w * 0.64, -h * 1.08], [-w * 0.44, -h * 0.56], [-w * 0.56, -h * 0.32], [-8, -h * 0.4]]); ctx.fill(); ctx.stroke();
      // jambes
      ctx.fillStyle = C('#5a6472'); rr(ctx, -w * 0.3, -h * 0.3, w * 0.24, h * 0.3, 4); ctx.fill(); ctx.stroke();
      rr(ctx, w * 0.08, -h * 0.3, w * 0.24, h * 0.3, 4); ctx.fill(); ctx.stroke();
      // torse
      const g = ctx.createLinearGradient(0, -h, 0, -h * 0.2); g.addColorStop(0, '#8a94a2'); g.addColorStop(1, c2);
      ctx.fillStyle = e.flash > 0 ? '#fff' : g; rr(ctx, -w * 0.36, -h * 0.78, w * 0.76, h * 0.5, 9); ctx.fill(); ctx.stroke();
      // tête cornue
      ctx.fillStyle = c1; circle(ctx, w * 0.12, -h * 0.86, h * 0.18); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#3a424e';
      poly(ctx, [[0, -h * 0.98], [-8, -h * 1.18], [8, -h * 1.0]]); ctx.fill(); ctx.stroke();
      poly(ctx, [[14, -h * 1.0], [24, -h * 1.2], [22, -h * 0.96]]); ctx.fill(); ctx.stroke();
      ctx.fillStyle = attack || windup ? '#ff8a3a' : '#ffcf5a'; glow(ctx, '#ff9a3a', 8);
      circle(ctx, 13, -h * 0.88, 2.8); ctx.fill(); circle(ctx, 24, -h * 0.88, 2.6); ctx.fill(); noGlow(ctx);
      // poings
      const swing = windup ? -0.8 : attack ? 0.6 : 0;
      ctx.save(); ctx.translate(w * 0.34, -h * 0.62); ctx.rotate(swing);
      ctx.fillStyle = C('#6b7584'); rr(ctx, -2, 0, 20, h * 0.36, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = c1; circle(ctx, 8, h * 0.38, 11); ctx.fill(); ctx.stroke();
      ctx.restore();
      break;
    }
    case 'wind_shaman': {
      const fl = Math.sin(e.t * 2.2) * 3;
      ctx.save(); ctx.translate(0, fl);
      // robe
      const g = ctx.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, c1); g.addColorStop(1, rgba(e.def.color2, 0.85));
      ctx.fillStyle = e.flash > 0 ? '#fff' : g;
      ctx.beginPath(); ctx.moveTo(-w * 0.42, 0); ctx.quadraticCurveTo(-w * 0.3, -h * 0.5, -w * 0.2, -h * 0.72);
      ctx.quadraticCurveTo(0, -h * 0.86, w * 0.2, -h * 0.72); ctx.quadraticCurveTo(w * 0.3, -h * 0.5, w * 0.42, 0);
      ctx.quadraticCurveTo(0, -h * 0.08, -w * 0.42, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      // capuche
      ctx.fillStyle = C(e.def.color2);
      ctx.beginPath(); ctx.ellipse(w * 0.04, -h * 0.78, w * 0.24, h * 0.16, 0, Math.PI, 0); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0f2630'; ellipse(w * 0.06, -h * 0.75, w * 0.15, h * 0.09); ctx.fill();
      ctx.fillStyle = '#a7f0ff'; glow(ctx, '#a7f0ff', 8); circle(ctx, w * 0.04, -h * 0.76, 2.2); ctx.fill(); circle(ctx, w * 0.13, -h * 0.76, 2); ctx.fill(); noGlow(ctx);
      // bâton + orbe de vent
      ctx.strokeStyle = '#6b5236'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(w * 0.46, 0); ctx.lineTo(w * 0.5, -h * 0.98); ctx.stroke();
      const ox = w * 0.5, oy = -h * 1.04;
      ctx.save(); ctx.translate(ox, oy);
      const pulse = 1 + (windup ? 0.5 * Math.sin(time * 20) : 0.08 * Math.sin(time * 5));
      ctx.strokeStyle = '#a7f0ff'; ctx.lineWidth = 2.4; glow(ctx, '#a7f0ff', 10);
      ctx.beginPath(); ctx.arc(0, 0, 9 * pulse, time * 5, time * 5 + 4.4); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 5 * pulse, -time * 6, -time * 6 + 3.6); ctx.stroke();
      ctx.fillStyle = 'rgba(200,248,255,0.7)'; circle(ctx, 0, 0, 3); ctx.fill(); noGlow(ctx);
      ctx.restore();
      ctx.restore();
      break;
    }
    case 'fallen_seraph': {
      const flap = Math.sin(e.t * 9) * 0.45;
      // ailes
      for (const side of [-1, 1]) {
        ctx.save(); ctx.translate(-6, -h * 0.64); ctx.scale(side, 1); ctx.rotate(-0.2 - flap * 0.6 + (side < 0 ? 0.2 : 0));
        const g = ctx.createLinearGradient(0, 0, -w * 0.8, -h * 0.5); g.addColorStop(0, '#fff3d0'); g.addColorStop(1, '#b98a4e');
        ctx.fillStyle = C('#ffe9b8'); ctx.strokeStyle = '#5a3a1e'; ctx.lineWidth = 2;
        poly(ctx, [[0, 0], [-w * 0.36, -h * 0.6], [-w * 0.86, -h * 0.5], [-w * 0.5, -h * 0.3], [-w * 0.78, -h * 0.06], [0, 8]]); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      // robe
      const g = ctx.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, c1); g.addColorStop(1, c2);
      ctx.fillStyle = e.flash > 0 ? '#fff' : g;
      ctx.beginPath(); ctx.moveTo(-w * 0.24, -h * 0.72); ctx.quadraticCurveTo(-w * 0.34, -h * 0.3, -w * 0.16, 0);
      ctx.lineTo(w * 0.16, 0); ctx.quadraticCurveTo(w * 0.34, -h * 0.3, w * 0.24, -h * 0.72); ctx.closePath(); ctx.fill(); ctx.stroke();
      // tête + auréole sombre
      ctx.fillStyle = '#f8e8c8'; circle(ctx, w * 0.06, -h * 0.84, h * 0.16); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = C('#ffb85a'); ctx.lineWidth = 2.6; glow(ctx, '#ffb85a', 10);
      ellipse(ctx, w * 0.06, -h * 1.04, w * 0.2, h * 0.05); ctx.stroke(); noGlow(ctx);
      ctx.fillStyle = windup ? '#ff8a4a' : '#ffe27a'; circle(ctx, w * 0.12, -h * 0.85, 2.6); ctx.fill();
      // lance de lumière
      ctx.strokeStyle = '#ffe8b0'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; glow(ctx, '#ffd479', 8);
      ctx.beginPath(); ctx.moveTo(w * 0.3, -h * 0.5); ctx.lineTo(w * 0.62 + (attack ? 18 : 0), -h * 0.9 + (windup ? 14 : 0) - (attack ? 16 : 0)); ctx.stroke(); noGlow(ctx);
      break;
    }
    case 'celestial_colossus': {
      // jambes imposantes
      ctx.fillStyle = C('#d8c9a8'); rr(ctx, -w * 0.32, -h * 0.32, w * 0.26, h * 0.32, 6); ctx.fill(); ctx.stroke();
      rr(ctx, w * 0.06, -h * 0.32, w * 0.26, h * 0.32, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#b08a4a'; rr(ctx, -w * 0.34, -h * 0.12, w * 0.3, h * 0.09, 3); ctx.fill(); rr(ctx, w * 0.04, -h * 0.12, w * 0.3, h * 0.09, 3); ctx.fill();
      // torse
      const g = ctx.createLinearGradient(0, -h, 0, -h * 0.2); g.addColorStop(0, '#fff6dc'); g.addColorStop(1, '#c8a868');
      ctx.fillStyle = e.flash > 0 ? '#fff' : g; rr(ctx, -w * 0.4, -h * 0.8, w * 0.8, h * 0.52, 12); ctx.fill(); ctx.stroke();
      // plastron
      ctx.fillStyle = C('#e8c272'); poly(ctx, [[0, -h * 0.78], [w * 0.22, -h * 0.62], [0, -h * 0.44], [-w * 0.22, -h * 0.62]]); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff6d0'; star(ctx, 0, -h * 0.61, 7, 4, 0.35, 0); ctx.fill();
      // épaulières
      ctx.fillStyle = C('#ffe9b8'); circle(ctx, -w * 0.36, -h * 0.74, 12); ctx.fill(); ctx.stroke();
      circle(ctx, w * 0.36, -h * 0.74, 12); ctx.fill(); ctx.stroke();
      // tête / casque
      ctx.fillStyle = C('#fff0c8'); rr(ctx, -w * 0.14, -h * 1.02, w * 0.32, h * 0.2, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#3a2a14'; rr(ctx, -w * 0.02, -h * 0.95, w * 0.18, 6, 3); ctx.fill();
      ctx.fillStyle = '#ffe27a'; glow(ctx, '#ffe07a', 8); rr(ctx, 0, -h * 0.94, w * 0.07, 4, 2); ctx.fill(); noGlow(ctx);
      ctx.fillStyle = C('#b08a4a'); poly(ctx, [[-w * 0.08, -h * 1.02], [-w * 0.04, -h * 1.18], [w * 0.06, -h * 1.16], [w * 0.1, -h * 1.02]]); ctx.fill(); ctx.stroke();
      // marteau céleste
      const swing = windup ? -0.9 : attack ? 0.65 : 0.1;
      ctx.save(); ctx.translate(-w * 0.36, -h * 0.58); ctx.rotate(swing);
      ctx.strokeStyle = '#6b5236'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(2, -h * 0.5); ctx.stroke();
      ctx.fillStyle = C('#ffe2a0'); rr(ctx, -16, -h * 0.56, 36, 20, 5); ctx.fill(); ctx.stroke();
      ctx.restore();
      break;
    }
    case 'oracle': {
      const fl = Math.sin(e.t * 2) * 5;
      ctx.save(); ctx.translate(0, fl);
      // voile / robe
      const g = ctx.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, '#fff3d6'); g.addColorStop(0.6, '#c9b6f0'); g.addColorStop(1, rgba('#6a5ac9', 0.75));
      ctx.fillStyle = e.flash > 0 ? '#fff' : g;
      ctx.beginPath(); ctx.moveTo(-w * 0.42, -8); ctx.quadraticCurveTo(-w * 0.26, -h * 0.45, -w * 0.2, -h * 0.78);
      ctx.quadraticCurveTo(0, -h * 0.96, w * 0.2, -h * 0.78); ctx.quadraticCurveTo(w * 0.26, -h * 0.45, w * 0.42, -8);
      ctx.quadraticCurveTo(0, 6, -w * 0.42, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
      // capuche
      ctx.fillStyle = C('#fff3d6'); ctx.beginPath(); ctx.ellipse(w * 0.04, -h * 0.8, w * 0.26, h * 0.2, 0, Math.PI, 0); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#22163a'; ellipse(w * 0.05, -h * 0.78, w * 0.17, h * 0.12); ctx.fill();
      ctx.fillStyle = '#ffe27a'; glow(ctx, '#ffe07a', 10);
      circle(ctx, w * 0.0, -h * 0.79, 2.4); ctx.fill(); circle(ctx, w * 0.1, -h * 0.79, 2.2); ctx.fill(); noGlow(ctx);
      // auréole
      ctx.strokeStyle = '#ffe6a0'; ctx.lineWidth = 3; glow(ctx, '#ffe07a', 10);
      ellipse(ctx, w * 0.04, -h * 1.03, w * 0.26, h * 0.06); ctx.stroke(); noGlow(ctx);
      // orbe
      const oy = -h * 0.5, ox = w * 0.38 + (windup ? 6 : 0);
      ctx.fillStyle = rgba('#ffe9a8', 0.9); glow(ctx, '#ffe07a', 18);
      const orbR = 8 + (windup ? 5 * Math.abs(Math.sin(time * 16)) : 1.5 * Math.sin(time * 4));
      circle(ctx, ox, oy, orbR); ctx.fill(); noGlow(ctx);
      ctx.fillStyle = '#ffffff'; circle(ctx, ox - 2, oy - 2, orbR * 0.35); ctx.fill();
      // anneaux orbitaux
      ctx.strokeStyle = 'rgba(255,230,160,0.65)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(ox, oy, orbR * 1.9, orbR * 0.7, time * 1.4, 0, TAU); ctx.stroke();
      ctx.restore();
      break;
    }
    default: {
      ctx.fillStyle = c1; circle(ctx, 0, -h * 0.5, w * 0.4); ctx.fill(); ctx.stroke();
    }
  }
}

// ─────────────────────────── BOSS ───────────────────────────
function drawBoss(ctx, e, time, windup, attack) {
  const w = e.w, h = e.h, C = (c) => mixc(e, c);
  const k = e.kind, def = e.def;
  const C1 = C(def.color), C2 = C(def.color2), AC = C(def.accent);
  const pulse = 0.85 + 0.15 * Math.sin(time * 5);
  const lean = windup ? -0.06 : attack ? 0.08 : Math.sin(time * 1.4) * 0.015;
  ctx.rotate(lean);
  ctx.strokeStyle = '#160f1c'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';

  if (k === 'treant') {
    // racines-pieds
    ctx.fillStyle = C('#4a3222');
    for (const sx of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(sx * w * 0.14, -h * 0.24); ctx.quadraticCurveTo(sx * w * 0.34, -h * 0.14, sx * w * 0.5, 0);
      ctx.lineTo(sx * w * 0.2, 0); ctx.quadraticCurveTo(sx * w * 0.1, -h * 0.1, 0, -h * 0.2); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    // tronc
    const g = ctx.createLinearGradient(-w * 0.4, 0, w * 0.4, 0);
    g.addColorStop(0, '#3a271c'); g.addColorStop(0.45, '#6b4a32'); g.addColorStop(1, '#3e2a1e');
    ctx.fillStyle = e.flash > 0 ? '#fff' : g;
    ctx.beginPath(); ctx.moveTo(-w * 0.3, 0); ctx.quadraticCurveTo(-w * 0.34, -h * 0.42, -w * 0.26, -h * 0.66);
    ctx.lineTo(w * 0.26, -h * 0.66); ctx.quadraticCurveTo(w * 0.34, -h * 0.42, w * 0.3, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    // écorce
    ctx.strokeStyle = 'rgba(20,12,10,0.45)'; ctx.lineWidth = 3;
    for (const lx of [-w * 0.16, -w * 0.02, w * 0.14]) { ctx.beginPath(); ctx.moveTo(lx, -h * 0.06); ctx.quadraticCurveTo(lx + 8, -h * 0.32, lx - 2, -h * 0.62); ctx.stroke(); }
    // visage
    ctx.fillStyle = '#140d0c'; ellipse(ctx, -w * 0.12, -h * 0.52, w * 0.07, h * 0.045); ctx.fill(); ellipse(ctx, w * 0.12, -h * 0.52, w * 0.07, h * 0.045); ctx.fill();
    ctx.fillStyle = AC; glow(ctx, def.accent, 14);
    ellipse(ctx, -w * 0.11, -h * 0.52, w * 0.035, h * 0.02); ctx.fill(); ellipse(ctx, w * 0.13, -h * 0.52, w * 0.035, h * 0.02); ctx.fill(); noGlow(ctx);
    ctx.fillStyle = '#140d0c'; ellipse(ctx, 0, -h * 0.4, w * 0.1, h * 0.035); ctx.fill();
    // couronne de feuillage
    ctx.save(); ctx.translate(0, -h * 0.68);
    const blobs = [[-w * 0.34, -h * 0.06, h * 0.2, '#1f5134'], [w * 0.34, -h * 0.08, h * 0.21, '#1f5134'], [0, -h * 0.2, h * 0.26, '#275f3c'],
      [-w * 0.2, -h * 0.2, h * 0.17, '#377a46'], [w * 0.22, -h * 0.22, h * 0.16, '#377a46'], [0, -h * 0.28, h * 0.16, '#4f9a53'], [-w * 0.24, -h * 0.1, h * 0.1, '#6ab85e'], [w * 0.2, -h * 0.12, h * 0.09, '#6ab85e']];
    for (const [bx, by, br, c] of blobs) { ctx.fillStyle = C(c); circle(ctx, bx, by + Math.sin(time * 1.2 + bx) * 2, br); ctx.fill(); }
    // fleurs / lueurs
    for (let i = 0; i < 5; i++) { ctx.fillStyle = rgba(def.accent, 0.75); circle(ctx, Math.cos(i * 1.4) * w * 0.3, -h * 0.12 + Math.sin(i * 2.1) * h * 0.12, 3.4); ctx.fill(); }
    ctx.restore();
    // bras-branches
    const swing = windup ? -1.05 : attack ? 0.75 : Math.sin(time * 1.5) * 0.12 + 0.15;
    for (const sx of [-1, 1]) {
      ctx.save(); ctx.translate(sx * w * 0.28, -h * 0.6); ctx.rotate(sx > 0 ? swing : -swing * 0.8 - 0.2); ctx.scale(sx, 1);
      ctx.strokeStyle = '#160f1c'; ctx.lineWidth = 20; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w * 0.36, h * 0.06); ctx.lineTo(w * 0.58, -h * 0.08); ctx.stroke();
      ctx.strokeStyle = C('#5a3d28'); ctx.lineWidth = 14;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w * 0.36, h * 0.06); ctx.lineTo(w * 0.58, -h * 0.08); ctx.stroke();
      ctx.strokeStyle = C('#4a3222'); ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(w * 0.36, h * 0.06); ctx.lineTo(w * 0.5, h * 0.16); ctx.moveTo(w * 0.44, h * 0.03); ctx.lineTo(w * 0.62, h * 0.04); ctx.stroke();
      ctx.fillStyle = C('#3f8a4a'); circle(ctx, w * 0.58, -h * 0.09, 12); ctx.fill();
      ctx.fillStyle = C('#67b85c'); circle(ctx, w * 0.62, -h * 0.13, 6); ctx.fill();
      ctx.restore();
    }
  } else if (k === 'ice_colossus') {
    // jambes cristal
    for (const sx of [-1, 1]) {
      const g = ctx.createLinearGradient(0, -h * 0.4, 0, 0); g.addColorStop(0, C('#bfe4ff')); g.addColorStop(1, C('#4d78b0'));
      ctx.fillStyle = g;
      poly(ctx, [[sx * w * 0.08, -h * 0.34], [sx * w * 0.36, -h * 0.34], [sx * w * 0.42, 0], [sx * w * 0.12, 0]]); ctx.fill(); ctx.stroke();
    }
    // torse facetté
    const g = ctx.createLinearGradient(-w * 0.4, -h, w * 0.4, -h * 0.2);
    g.addColorStop(0, C('#dff2ff')); g.addColorStop(0.5, C('#9cc8f0')); g.addColorStop(1, C('#4d78b0'));
    ctx.fillStyle = e.flash > 0 ? '#fff' : g;
    poly(ctx, [[-w * 0.38, -h * 0.78], [-w * 0.2, -h * 0.9], [w * 0.22, -h * 0.88], [w * 0.4, -h * 0.74], [w * 0.32, -h * 0.32], [0, -h * 0.22], [-w * 0.32, -h * 0.32]]);
    ctx.fill(); ctx.stroke();
    // facettes
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-w * 0.2, -h * 0.82); ctx.lineTo(0, -h * 0.6); ctx.lineTo(w * 0.24, -h * 0.8); ctx.moveTo(0, -h * 0.6); ctx.lineTo(w * 0.14, -h * 0.34); ctx.stroke();
    // cœur
    const cg = ctx.createRadialGradient(0, -h * 0.56, 2, 0, -h * 0.56, 34);
    cg.addColorStop(0, '#ffffff'); cg.addColorStop(0.35, AC); cg.addColorStop(1, 'rgba(120,200,255,0)');
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = cg; circle(ctx, 0, -h * 0.56, 34 * pulse); ctx.fill(); ctx.restore();
    // tête
    ctx.fillStyle = C('#e8f6ff'); poly(ctx, [[-w * 0.16, -h * 0.86], [-w * 0.1, -h * 1.04], [0, -h * 1.1], [w * 0.12, -h * 1.03], [w * 0.18, -h * 0.86], [0, -h * 0.82]]); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1c4a80'; poly(ctx, [[-w * 0.07, -h * 0.95], [0, -h * 0.99], [w * 0.09, -h * 0.95], [0, -h * 0.9]]); ctx.fill();
    ctx.fillStyle = AC; glow(ctx, def.accent, 10); circle(ctx, 0, -h * 0.95, 4.4); ctx.fill(); noGlow(ctx);
    // épaulières & pointes
    for (const sx of [-1, 1]) {
      ctx.fillStyle = C('#bfe0fc');
      poly(ctx, [[sx * w * 0.28, -h * 0.76], [sx * w * 0.46, -h * 0.9], [sx * w * 0.52, -h * 0.7], [sx * w * 0.38, -h * 0.62]]); ctx.fill(); ctx.stroke();
      ctx.fillStyle = C('#e8f6ff');
      poly(ctx, [[sx * w * 0.36, -h * 0.82], [sx * w * 0.52, -h * 1.04], [sx * w * 0.44, -h * 0.78]]); ctx.fill(); ctx.stroke();
      poly(ctx, [[sx * w * 0.46, -h * 0.8], [sx * w * 0.6, -h * 0.9], [sx * w * 0.5, -h * 0.72]]); ctx.fill(); ctx.stroke();
    }
    // bras
    const swing = windup ? -1.15 : attack ? 0.7 : Math.sin(time * 1.3) * 0.1 + 0.1;
    for (const sx of [-1, 1]) {
      ctx.save(); ctx.translate(sx * w * 0.42, -h * 0.66); ctx.rotate(sx > 0 ? swing : -swing * 0.9 - 0.1); ctx.scale(sx, 1);
      const ag = ctx.createLinearGradient(0, 0, w * 0.3, h * 0.4); ag.addColorStop(0, C('#cfe9ff')); ag.addColorStop(1, C('#5a86be'));
      ctx.fillStyle = ag; poly(ctx, [[-8, -10], [w * 0.16, -6], [w * 0.26, h * 0.28], [w * 0.1, h * 0.44], [-6, h * 0.34], [-12, h * 0.1]]); ctx.fill(); ctx.stroke();
      ctx.fillStyle = C('#e8f6ff'); poly(ctx, [[w * 0.06, h * 0.36], [w * 0.1, h * 0.58], [w * 0.22, h * 0.4]]); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  } else if (k === 'ash_dragon') {
    const flap = Math.sin(time * 4.2 + e.seed) * 0.45;
    // queue
    ctx.strokeStyle = C('#3d1416'); ctx.lineWidth = 16; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-w * 0.28, -h * 0.42); ctx.quadraticCurveTo(-w * 0.62, -h * 0.36 + Math.sin(time * 2.5) * 12, -w * 0.74, -h * 0.68 + Math.sin(time * 2.5 + 1) * 8); ctx.stroke();
    ctx.fillStyle = AC; poly(ctx, [[-w * 0.74, -h * 0.68], [-w * 0.88, -h * 0.82], [-w * 0.68, -h * 0.8]]); ctx.fill();
    // ailes
    for (const sx of [-1, 1]) {
      ctx.save(); ctx.translate(-w * 0.04, -h * 0.64); ctx.scale(sx, 1); ctx.rotate(-0.45 - flap * 0.55);
      ctx.fillStyle = C('#4a1a1c'); ctx.strokeStyle = '#160f1c'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-w * 0.3, -h * 0.86, -w * 0.78, -h * 0.8);
      ctx.quadraticCurveTo(-w * 0.66, -h * 0.5, -w * 0.56, -h * 0.42); ctx.quadraticCurveTo(-w * 0.62, -h * 0.24, -w * 0.44, -h * 0.16);
      ctx.quadraticCurveTo(-w * 0.4, -h * 0.02, -w * 0.22, -h * 0.04); ctx.lineTo(0, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = C('#7a2a24'); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-w * 0.08, -h * 0.16); ctx.lineTo(-w * 0.62, -h * 0.66); ctx.moveTo(-w * 0.16, -h * 0.16); ctx.lineTo(-w * 0.5, -h * 0.36); ctx.stroke();
      ctx.restore();
    }
    // corps / poitrail
    const g = ctx.createLinearGradient(0, -h * 0.9, 0, -h * 0.1); g.addColorStop(0, C('#5a1c1c')); g.addColorStop(0.55, C1); g.addColorStop(1, C('#3d1416'));
    ctx.fillStyle = e.flash > 0 ? '#fff' : g;
    ellipse(ctx, 0, -h * 0.46, w * 0.3, h * 0.27); ctx.fill(); ctx.stroke();
    // ventre luisant
    ctx.fillStyle = rgba(def.accent, 0.5 + 0.25 * Math.sin(time * 4)); ellipse(ctx, w * 0.06, -h * 0.38, w * 0.15, h * 0.14); ctx.fill();
    // pattes
    ctx.strokeStyle = C('#3d1416'); ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(w * 0.12, -h * 0.28); ctx.lineTo(w * 0.22, -h * 0.06); ctx.lineTo(w * 0.3, -h * 0.02); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-w * 0.1, -h * 0.28); ctx.lineTo(-w * 0.06, -h * 0.04); ctx.lineTo(0, 0); ctx.stroke();
    ctx.fillStyle = '#f2e2c8'; for (const cx of [-w * 0.06, w * 0.22, w * 0.3]) { poly(ctx, [[cx, -h * 0.03], [cx + 8, -1], [cx + 2, -8]]); ctx.fill(); }
    // cou + tête
    const hx = w * 0.34, hy = -h * 0.78;
    ctx.strokeStyle = '#160f1c'; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(w * 0.16, -h * 0.56); ctx.quadraticCurveTo(w * 0.3, -h * 0.56, hx, hy); ctx.stroke();
    ctx.strokeStyle = C('#7a2a22'); ctx.lineWidth = 19; ctx.beginPath(); ctx.moveTo(w * 0.16, -h * 0.56); ctx.quadraticCurveTo(w * 0.3, -h * 0.56, hx, hy); ctx.stroke();
    ctx.fillStyle = C('#8a3324'); ctx.strokeStyle = '#160f1c'; ctx.lineWidth = 2.6;
    ctx.save(); ctx.translate(hx, hy);
    poly(ctx, [[-w * 0.1, -h * 0.06], [w * 0.1, -h * 0.08], [w * 0.26, h * 0.0], [w * 0.22, h * 0.06], [w * 0.18, h * 0.05], [w * 0.2, h * 0.09], [0, h * 0.09], [-w * 0.1, h * 0.05]]); ctx.fill(); ctx.stroke();
    // cornes
    ctx.fillStyle = '#e8d8c0';
    poly(ctx, [[-w * 0.04, -h * 0.07], [-w * 0.14, -h * 0.26], [w * 0.04, -h * 0.09]]); ctx.fill(); ctx.stroke();
    poly(ctx, [[w * 0.04, -h * 0.08], [w * 0.0, -h * 0.24], [w * 0.12, -h * 0.07]]); ctx.fill(); ctx.stroke();
    // œil
    ctx.fillStyle = '#ffcf5a'; glow(ctx, '#ffcf5a', 8); ellipse(ctx, w * 0.08, -h * 0.03, 5.4, 3); ctx.fill(); noGlow(ctx);
    ctx.fillStyle = '#160f1c'; ellipse(ctx, w * 0.09, -h * 0.03, 1.4, 3); ctx.fill();
    // gueule luisante
    if (windup || attack || true) {
      const m = windup ? 1 : 0.45;
      ctx.fillStyle = `rgba(255,${110 + Math.floor(Math.sin(time * 20) * 30)},40,${windup ? 0.9 : 0.5})`;
      glow(ctx, '#ff7a2a', windup ? 18 : 8);
      ctx.beginPath(); ctx.moveTo(w * 0.08, h * 0.045); ctx.lineTo(w * 0.25, h * 0.02 + m * 4); ctx.lineTo(w * 0.2, h * 0.075); ctx.lineTo(w * 0.08, h * 0.075); ctx.closePath(); ctx.fill();
      noGlow(ctx);
    }
    ctx.restore();
  } else if (k === 'mountain_titan') {
    // jambes
    for (const sx of [-1, 1]) {
      const g = ctx.createLinearGradient(0, -h * 0.36, 0, 0); g.addColorStop(0, C('#7c8798')); g.addColorStop(1, C('#3a4350'));
      ctx.fillStyle = g; poly(ctx, [[sx * w * 0.06, -h * 0.36], [sx * w * 0.34, -h * 0.34], [sx * w * 0.4, 0], [sx * w * 0.1, 0]]); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(240,248,255,0.9)'; poly(ctx, [[sx * w * 0.08, -h * 0.36], [sx * w * 0.34, -h * 0.34], [sx * w * 0.3, -h * 0.27], [sx * w * 0.12, -h * 0.29]]); ctx.fill();
    }
    // torse massif
    const g = ctx.createLinearGradient(0, -h * 0.9, 0, -h * 0.2); g.addColorStop(0, C('#8f9aab')); g.addColorStop(0.6, C('#5d6879')); g.addColorStop(1, C('#343c48'));
    ctx.fillStyle = e.flash > 0 ? '#fff' : g;
    poly(ctx, [[-w * 0.4, -h * 0.8], [-w * 0.22, -h * 0.92], [w * 0.22, -h * 0.92], [w * 0.42, -h * 0.78], [w * 0.34, -h * 0.36], [0, -h * 0.26], [-w * 0.34, -h * 0.36]]); ctx.fill(); ctx.stroke();
    // neige sur les épaules
    ctx.fillStyle = 'rgba(245,251,255,0.95)';
    poly(ctx, [[-w * 0.42, -h * 0.78], [-w * 0.26, -h * 0.92], [-w * 0.14, -h * 0.86], [-w * 0.2, -h * 0.8], [-w * 0.32, -h * 0.74]]); ctx.fill();
    poly(ctx, [[w * 0.2, -h * 0.92], [w * 0.4, -h * 0.8], [w * 0.34, -h * 0.74], [w * 0.24, -h * 0.82]]); ctx.fill();
    // veines dorées
    ctx.strokeStyle = rgba(def.accent, 0.7 + 0.3 * Math.sin(time * 3)); ctx.lineWidth = 3; glow(ctx, def.accent, 10);
    ctx.beginPath(); ctx.moveTo(-w * 0.14, -h * 0.8); ctx.lineTo(-w * 0.04, -h * 0.62); ctx.lineTo(-w * 0.14, -h * 0.5); ctx.lineTo(0, -h * 0.4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w * 0.22, -h * 0.66); ctx.lineTo(w * 0.1, -h * 0.54); ctx.lineTo(w * 0.18, -h * 0.44); ctx.stroke(); noGlow(ctx);
    // tête encastrée
    ctx.fillStyle = C('#6b7686'); rr(ctx, -w * 0.12, -h * 1.02, w * 0.28, h * 0.12, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = AC; glow(ctx, def.accent, 10);
    rr(ctx, -w * 0.04, -h * 0.98, w * 0.07, 6, 2); ctx.fill(); rr(ctx, w * 0.08, -h * 0.98, w * 0.07, 6, 2); ctx.fill(); noGlow(ctx);
    // bras / poings
    const swing = windup ? -1.05 : attack ? 0.8 : Math.sin(time * 1.2) * 0.08 + 0.12;
    for (const sx of [-1, 1]) {
      ctx.save(); ctx.translate(sx * w * 0.38, -h * 0.68); ctx.rotate(sx > 0 ? swing : -swing * 0.85 - 0.15); ctx.scale(sx, 1);
      ctx.fillStyle = C('#76818f');
      poly(ctx, [[-12, -14], [w * 0.16, -10], [w * 0.24, h * 0.26], [w * 0.08, h * 0.42], [-12, h * 0.32], [-16, h * 0.06]]); ctx.fill(); ctx.stroke();
      ctx.fillStyle = C('#5a6472'); circle(ctx, w * 0.08, h * 0.4, 22); ctx.fill(); ctx.stroke();
      ctx.fillStyle = rgba(def.accent, 0.75); circle(ctx, w * 0.1, h * 0.4, 6); ctx.fill();
      ctx.restore();
    }
  } else if (k === 'god_king') {
    const fl = Math.sin(time * 2) * 6;
    ctx.save(); ctx.translate(0, fl);
    // ailes de lumière
    const wings = 3;
    for (let wi = 0; wi < wings; wi++) {
      for (const sx of [-1, 1]) {
        ctx.save(); ctx.translate(sx * w * 0.1, -h * 0.66 - wi * h * 0.08);
        ctx.rotate((sx > 0 ? 1 : -1) * (0.4 + wi * 0.34 + Math.sin(time * 2.4 + wi) * 0.12));
        ctx.globalCompositeOperation = 'lighter';
        const wg = ctx.createLinearGradient(0, 0, w * 0.9, 0);
        wg.addColorStop(0, rgba(def.accent, 0.6)); wg.addColorStop(1, rgba('#b58cff', 0));
        ctx.fillStyle = wg;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(w * 0.35, -h * 0.12, w * (0.9 - wi * 0.12), -h * 0.06); ctx.quadraticCurveTo(w * 0.4, h * 0.02, 0, h * 0.05); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }
    ctx.globalCompositeOperation = 'source-over';
    // robe
    const rg = ctx.createLinearGradient(0, -h * 0.72, 0, 10);
    rg.addColorStop(0, C('#5a3fb0')); rg.addColorStop(0.5, C('#7a5bc9')); rg.addColorStop(1, C('#2a1b5a'));
    ctx.fillStyle = e.flash > 0 ? '#fff' : rg;
    ctx.beginPath(); ctx.moveTo(-w * 0.2, -h * 0.72); ctx.quadraticCurveTo(-w * 0.44, -h * 0.3, -w * 0.34, 8);
    ctx.quadraticCurveTo(-w * 0.12, 16, 0, 6); ctx.quadraticCurveTo(w * 0.12, 16, w * 0.34, 8);
    ctx.quadraticCurveTo(w * 0.44, -h * 0.3, w * 0.2, -h * 0.72); ctx.closePath(); ctx.fill(); ctx.stroke();
    // bordure dorée & étole
    ctx.strokeStyle = C('#ffe2a0'); ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-w * 0.34, 4); ctx.quadraticCurveTo(-w * 0.12, 12, 0, 2); ctx.quadraticCurveTo(w * 0.12, 12, w * 0.34, 4); ctx.stroke();
    ctx.fillStyle = C('#ffe2a0'); poly(ctx, [[-w * 0.08, -h * 0.7], [w * 0.08, -h * 0.7], [w * 0.04, -h * 0.36], [0, -h * 0.28], [-w * 0.04, -h * 0.36]]); ctx.fill();
    // plastron
    ctx.fillStyle = C('#ffe9b0'); poly(ctx, [[-w * 0.24, -h * 0.72], [w * 0.24, -h * 0.72], [w * 0.16, -h * 0.56], [0, -h * 0.48], [-w * 0.16, -h * 0.56]]); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C('#8a5ad0'); star(ctx, 0, -h * 0.6, 8, 4, 0.35, 0); ctx.fill();
    // tête
    ctx.fillStyle = C('#fbeed0'); circle(ctx, 0, -h * 0.8, h * 0.09); ctx.fill(); ctx.stroke();
    // couronne
    ctx.fillStyle = C('#ffe07a'); glow(ctx, def.accent, 12);
    poly(ctx, [[-w * 0.13, -h * 0.87], [-w * 0.16, -h * 1.0], [-w * 0.07, -h * 0.92], [0, -h * 1.04], [w * 0.07, -h * 0.92], [w * 0.16, -h * 1.0], [w * 0.13, -h * 0.87]]); ctx.fill(); ctx.stroke();
    // halo
    ctx.strokeStyle = C('#ffe9a8'); ctx.lineWidth = 3;
    ellipse(ctx, 0, -h * 0.86, w * 0.3, h * 0.04); ctx.stroke(); noGlow(ctx);
    // yeux
    ctx.fillStyle = '#ffd479'; glow(ctx, '#ffe07a', 10); rr(ctx, -w * 0.06, -h * 0.82, w * 0.045, 4.5, 2); ctx.fill(); rr(ctx, w * 0.02, -h * 0.82, w * 0.045, 4.5, 2); ctx.fill(); noGlow(ctx);
    // épée de lumière
    const swing = windup ? -0.9 : attack ? 0.7 : 0.25 + Math.sin(time * 1.6) * 0.08;
    ctx.save(); ctx.translate(w * 0.26, -h * 0.56); ctx.rotate(swing);
    ctx.strokeStyle = '#6b4a2e'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, -14); ctx.stroke();
    const sg = ctx.createLinearGradient(0, -14, 0, -h * 0.9); sg.addColorStop(0, C('#ffe9a8')); sg.addColorStop(1, '#ffffff');
    ctx.fillStyle = sg; glow(ctx, def.accent, 18);
    poly(ctx, [[-6, -14], [6, -14], [4, -h * 0.72], [0, -h * 0.86], [-4, -h * 0.72]]); ctx.fill(); noGlow(ctx);
    ctx.fillStyle = C('#ffe2a0'); rr(ctx, -13, -18, 26, 6, 3); ctx.fill();
    ctx.restore();
    ctx.restore();
  }
}

// ─────────────────────────── TÉLÉGRAPHES ───────────────────────────
export function drawTelegraphs(ctx, game, time) {
  for (const e of game.enemies) {
    if (e.dead) continue;
    const gy = groundY(e.x);
    const pulse = 0.5 + 0.5 * Math.sin(time * 16);
    if (e.state === 'windup') {
      if (e.boss) {
        const rad = 155 + (e.phase === 2 ? 24 : 0);
        const acc = e.def.accent;
        if (e.curMove === 'slam') {
          const cx = e.x + e.facing * 34;
          ctx.save();
          ctx.fillStyle = rgba(acc, 0.1 + 0.12 * pulse); ctx.strokeStyle = rgba(acc, 0.55 + 0.35 * pulse); ctx.lineWidth = 4;
          ellipse(ctx, cx, gy + 2, rad, rad * 0.2); ctx.fill(); ctx.stroke();
          ctx.lineWidth = 2; ellipse(ctx, cx, gy + 2, rad * 0.55, rad * 0.11); ctx.stroke();
          ctx.restore();
        } else if (e.curMove === 'charge') {
          const dir = e.facing, len = 430;
          ctx.save();
          ctx.fillStyle = rgba(acc, 0.1 + 0.12 * pulse);
          const x0 = e.x + dir * 60, x1 = e.x + dir * len;
          ctx.beginPath(); ctx.moveTo(x0, gy - 34); ctx.lineTo(x1, gy - 22); ctx.lineTo(x1 + dir * 34, gy); ctx.lineTo(x1, gy + 6); ctx.lineTo(x0, gy + 4); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = rgba(acc, 0.5); ctx.lineWidth = 3; ctx.setLineDash([14, 10]); ctx.lineDashOffset = -time * 80;
          ctx.beginPath(); ctx.moveTo(x0, gy - 12); ctx.lineTo(x1 - dir * 10, gy - 8); ctx.stroke();
          ctx.restore();
        } else if (e.curMove === 'fan' || e.curMove === 'dive' || e.curMove === 'teleport' || e.curMove === 'summon') {
          const mx = e.x + e.facing * e.w * 0.24, my = e.y - e.h * 0.62;
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          const g = ctx.createRadialGradient(mx, my, 2, mx, my, 46 + pulse * 18);
          g.addColorStop(0, rgba(acc, 0.65)); g.addColorStop(1, rgba(acc, 0));
          ctx.fillStyle = g; circle(ctx, mx, my, 64); ctx.fill();
          ctx.restore();
        }
      } else {
        const heavy = e.def.ai === 'heavy';
        if (heavy) {
          const cx = e.x + e.facing * 34, rad = 100;
          ctx.save(); ctx.fillStyle = 'rgba(255,90,70,0.1)'; ctx.strokeStyle = `rgba(255,120,90,${0.5 + 0.3 * pulse})`; ctx.lineWidth = 3;
          ellipse(ctx, cx, gy + 2, rad, rad * 0.2); ctx.fill(); ctx.stroke(); ctx.restore();
        } else {
          // arc d'attaque
          ctx.save(); ctx.strokeStyle = `rgba(255,120,90,${0.45 + 0.35 * pulse})`; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(e.x, e.y - e.h * 0.5, e.def.reach + 10, e.facing > 0 ? -0.6 : Math.PI - 0.6, e.facing > 0 ? 0.6 : Math.PI + 0.6); ctx.stroke(); ctx.restore();
        }
      }
      // marque d'alerte
      ctx.save();
      ctx.fillStyle = `rgba(255,225,130,${0.55 + 0.45 * pulse})`;
      ctx.strokeStyle = 'rgba(30,18,10,0.8)'; ctx.lineWidth = 1.6;
      star(ctx, e.x, e.y - e.h - (e.boss ? 46 : 30), e.boss ? 11 : 7, 4, 0.32, time * 3);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    } else if (e.boss && e.state === 'attack' && e.curMove === 'slam') {
      const rad = 155 + (e.phase === 2 ? 24 : 0);
      const cx = e.x + e.facing * 34;
      ctx.save();
      ctx.strokeStyle = rgba(e.def.accent, Math.max(0, e.moveT * 2)); ctx.lineWidth = 6;
      ellipse(ctx, cx, gy + 2, rad, rad * 0.2); ctx.stroke();
      ctx.restore();
    }
  }
}
