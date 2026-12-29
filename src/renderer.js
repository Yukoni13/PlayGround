// Assemblage du rendu : caméra, calques du monde, HUD dessiné sur toile, mini-carte et carte
import {
  WEAPONS, ORIGINAL_IDS, WORLD_WIDTH, REALM_X0, REALM_X1, REALM_EXIT_X, GOD_X, GOD_ARENA,
  GOD_FORMS, PORTAL_X, ORIGINAL_COLORS, REGIONS, DUNGEONS, dungeonAt,
} from './config.js';
import {
  clamp, lerp, hash, groundY, SHRINES, CHESTS, NPCS, VILLAGES, ARENAS, LAVA_POOLS, PORTALS, regionIndexAt,
} from './world.js';
import { paletteAt, drawSky, drawParallax, drawWeather, TAU, css, rgba, circle, ellipse, poly, rr } from './render-common.js';
import { drawGround, drawLava, drawPropsRange, drawStructuresBack, drawArenaSeals, drawWorldMapStatic } from './render-world.js';
import {
  drawPlayer, drawWeapon, drawChest, drawShrine, drawPedestal, drawNPC, drawProjectile, drawParticles,
  drawFloatingTexts, drawPrompt,
} from './render-actors.js';
import { drawEnemy, drawTelegraphs } from './render-enemies.js';
import { drawRagdollNPC } from './render-creatures.js';
import { drawGod } from './god.js';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.dpr = 1; this.w = 1; this.h = 1;
    this.trail = [];
    this.mapBase = null;
    this.time = 0;
    this.menuBlur = 0;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const cw = Math.max(320, window.innerWidth), ch = Math.max(320, window.innerHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = cw; this.h = ch;
    this.canvas.width = Math.floor(cw * this.dpr);
    this.canvas.height = Math.floor(ch * this.dpr);
    this.canvas.style.width = cw + 'px';
    this.canvas.style.height = ch + 'px';
  }

  // Voûte rocheuse et obscurité de donjon : donne aux salles souterraines
  // une vraie profondeur de caverne plutôt qu'un ciel ouvert.
  drawDungeonCavern(ctx, w, h, R, time) {
    const accent = R.accent;
    ctx.save();
    // assombrissement général
    const shade = ctx.createLinearGradient(0, 0, 0, h);
    shade.addColorStop(0, 'rgba(3,2,7,0.92)');
    shade.addColorStop(0.22, 'rgba(4,3,9,0.52)');
    shade.addColorStop(0.55, 'rgba(5,4,12,0.14)');
    shade.addColorStop(0.86, 'rgba(4,3,9,0.34)');
    shade.addColorStop(1, 'rgba(2,1,5,0.72)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, w, h);
    // plafond rocheux dentelé (stalactites)
    const roofH = Math.max(56, h * 0.13);
    ctx.fillStyle = 'rgba(7,5,12,0.96)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w, 0);
    ctx.lineTo(w, roofH * 0.55);
    const teeth = Math.ceil(w / 58) + 2;
    for (let i = teeth; i >= 0; i--) {
      const x = (i / teeth) * w;
      const spike = roofH * (0.45 + hash(i * 3.7 + 1.2) * 1.15);
      const midX = x - 29;
      ctx.lineTo(x, roofH * 0.55);
      ctx.lineTo(midX + 12, roofH * 0.7);
      ctx.lineTo(midX, roofH * 0.55 + spike);
      ctx.lineTo(midX - 12, roofH * 0.7);
    }
    ctx.lineTo(0, roofH * 0.55);
    ctx.closePath();
    ctx.fill();
    // reflets colorés sur la roche + lanternes suspendues
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) {
      const lx = ((i + 0.5) / 5) * w + Math.sin(time * 0.4 + i * 1.7) * 10;
      const ly = roofH * 0.62 + Math.sin(time * 1.6 + i * 2.1) * 5;
      const flick = 0.6 + 0.4 * Math.sin(time * 3.1 + i * 1.9);
      const gl = ctx.createRadialGradient(lx, ly, 2, lx, ly, 95);
      gl.addColorStop(0, rgba(accent, 0.5 * flick));
      gl.addColorStop(0.35, rgba(accent, 0.16 * flick));
      gl.addColorStop(1, rgba(accent, 0));
      ctx.fillStyle = gl;
      ctx.beginPath(); ctx.arc(lx, ly, 95, 0, TAU); ctx.fill();
      ctx.fillStyle = rgba(accent, 0.95);
      ctx.beginPath(); ctx.arc(lx, ly, 3.5 + Math.sin(time * 5 + i) * 0.8, 0, TAU); ctx.fill();
    }
    ctx.restore();
    // poussière/vignettage latéral
    ctx.save();
    const vg = ctx.createLinearGradient(0, 0, w, 0);
    vg.addColorStop(0, 'rgba(2,1,5,0.55)'); vg.addColorStop(0.12, 'rgba(2,1,5,0)');
    vg.addColorStop(0.88, 'rgba(2,1,5,0)'); vg.addColorStop(1, 'rgba(2,1,5,0.55)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  zoomFor(w, h) {
    // Vue ~1120 px de large sur desktop, jamais trop étroite
    return clamp(Math.min(h / 720, w / 1120), 0.62, 1.9);
  }

  render(game, dt) {
    const ctx = this.ctx, w = this.w, h = this.h;
    this.time += dt;
    const time = this.time;
    const cam = game.camera;
    const pal = paletteAt(cam.x);
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    drawSky(ctx, w, h, pal, cam, time);
    drawParallax(ctx, w, h, pal, cam, time);
    drawWeather(ctx, w, h, pal, cam, time);
    const curReg = regionIndexAt(cam.x);
    if (curReg >= 6) this.drawDungeonCavern(ctx, w, h, REGIONS[curReg], time);

    // Secousse d'écran
    let shx = 0, shy = 0;
    if (game.shakeT > 0) {
      const k = game.shakeMag * Math.min(1, game.shakeT / 0.25);
      shx = (Math.random() - 0.5) * 2 * k; shy = (Math.random() - 0.5) * 2 * k;
    }

    const zoom = cam.zoom;
    const groundAnchor = h * 0.6;
    ctx.save();
    ctx.translate(w / 2 + shx, groundAnchor + shy);
    ctx.scale(zoom, zoom);
    ctx.translate(-cam.x, -cam.y);
    const vw = w / zoom, vh = h / zoom;
    const view = {
      x0: cam.x - (w / 2) / zoom - 60, x1: cam.x + (w / 2) / zoom + 60,
      y0: cam.y - groundAnchor / zoom, y1: cam.y + (h - groundAnchor) / zoom,
    };

    drawGround(ctx, view, pal, cam, time);
    drawArenaSeals(ctx, view, time, game);
    drawLava(ctx, view, time);
    drawStructuresBack(ctx, view, time, game);
    drawPropsRange(ctx, view.x0, view.x1, time, true);
    // GOD trône dans sa demeure (télégraphes et projectiles dessinés avec lui)
    if (view.x1 > REALM_X0 - 200 && view.x0 < REALM_X1 + 200) {
      drawGod(ctx, game, time);
    }

    // Objets interactifs du monde
    for (const s of SHRINES) {
      if (s.x < view.x0 - 120 || s.x > view.x1 + 120) continue;
      drawShrine(ctx, s, s.x, groundY(s.x), game.shrines.has(s.id), time);
    }
    for (const c of CHESTS) {
      if (c.x < view.x0 - 100 || c.x > view.x1 + 100) continue;
      const g = groundY(c.x);
      drawChest(ctx, c.x, g, game.openedChests.has(c.id), time, game.nearInteract && game.nearInteract.id === c.id);
    }
    for (const a of ARENAS) {
      if (a.weapon && a.x + 300 > view.x0 && a.x - 300 < view.x1) {
        const px = a.x + 260;
        const gy = groundY(px);
        const done = game.bossDefeated.has(a.id);
        const taken = game.takenPedestals.has(a.id);
        drawPedestal(ctx, px, gy, taken ? 'taken' : done ? 'ready' : 'locked', a.weapon, time);
      }
    }
    const npcList = (game.npcs && game.npcs.length) ? game.npcs : NPCS;
    for (const n of npcList) {
      if (n.x < view.x0 - 140 || n.x > view.x1 + 140) continue;
      const near = !!(game.nearInteract && game.nearInteract.id === n.id);
      if (n.rig) drawRagdollNPC(ctx, n, time, near);
      else drawNPC(ctx, n, n.x, groundY(n.x), time, near);
    }
    // Objets au sol
    for (const pk of game.pickups) {
      if (pk.x < view.x0 - 60 || pk.x > view.x1 + 60) continue;
      drawPickup(ctx, pk, time);
    }

    // Télégraphes d'attaque
    drawTelegraphs(ctx, game, time);

    // Projectiles
    for (const pr of game.projectiles) {
      if (pr.x < view.x0 - 60 || pr.x > view.x1 + 60) continue;
      drawProjectile(ctx, pr, time);
    }

    // Ennemis
    for (const e of game.enemies) {
      if (e.dead || e.x < view.x0 - 240 || e.x > view.x1 + 240) continue;
      drawEnemy(ctx, e, time);
    }
    // Cadavres ragdoll (corps inertes simulés quelques secondes)
    if (game.corpses) {
      for (const c of game.corpses) {
        if (c.x < view.x0 - 260 || c.x > view.x1 + 260) continue;
        drawEnemy(ctx, c, time, true);
      }
    }

    // Traînée d'arme puis joueur
    this.updateAndDrawTrail(ctx, game, dt, zoom);
    drawPlayer(ctx, game, time);

    // Particules & textes
    drawParticles(ctx, game);
    drawFloatingTexts(ctx, game);

    // Prompt d'interaction
    if (game.nearInteract && game.state === 'playing') {
      const it = game.nearInteract;
      drawPrompt(ctx, it.px ?? it.x, it.py ?? (groundY(it.x) - 128), it.prompt, time);
    }

    // Premier plan
    drawPropsRange(ctx, view.x0, view.x1, time, false);

    ctx.restore();

    // ── Espace écran ──
    this.drawVignettes(ctx, game, w, h, time);
    if (game.state === 'playing' && !game.input.isTouch) this.drawCrosshair(ctx, game);
    if (game.state === 'playing' && game.input.isTouch) this.drawAimStick(ctx, game);
    // Fondu de mort / rechargement
    if (game.fade > 0.01) {
      ctx.fillStyle = `rgba(8,6,12,${clamp(game.fade, 0, 1)})`;
      ctx.fillRect(0, 0, w, h);
    }
  }

  updateAndDrawTrail(ctx, game, dt, zoom) {
    const p = game.player;
    const w = p.currentWeapon();
    // vieillissement
    for (const t of this.trail) t.life -= dt;
    while (this.trail.length && this.trail[0].life <= 0) this.trail.shift();
    if (p.attackT >= 0) {
      const prog = p.attackT / p.attackDur;
      // La traînée ne suit que la frappe utile (armement -> suivi), pas tout le retour.
      if (prog > 0.12 && prog < 0.82) {
        const hand = p.parts[4];
        this.trail.push({
          x: p.weaponTip.x, y: p.weaponTip.y, hx: hand.x, hy: hand.y,
          life: 0.16, max: 0.16, dirx: p.weaponDir.x, diry: p.weaponDir.y,
          sp: p.swingSpeed || 0,
        });
        if (this.trail.length > 34) this.trail.shift();
      }
    }
    if (this.trail.length < 2) return;
    const col = w.glow || (w.kind === 'fist' ? '#fff0d0' : '#ffffff');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const n = this.trail.length;
    for (let i = 1; i < n; i++) {
      const a = this.trail[i - 1], b = this.trail[i];
      const al = clamp(b.life / b.max, 0, 1);
      const load = 1 - al;
      const speedK = clamp((b.sp || 0) / 1650, 0.3, 1.15);
      // croissant : bord externe = pointe de l'arme, bord interne = 55% de l'allonge
      const iax = lerp(b.hx, b.x, 0.52), iay = lerp(b.hy, b.y, 0.52);
      const iax0 = lerp(a.hx, a.x, 0.52), iay0 = lerp(a.hy, a.y, 0.52);
      ctx.fillStyle = rgba(col, (0.1 + al * 0.22) * speedK);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(iax, iay); ctx.lineTo(iax0, iay0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = rgba(load > 0.5 ? '#ffffff' : col, (0.22 + al * 0.62) * speedK);
      ctx.lineWidth = 1.2 + al * (3.8 + speedK * 2.4);
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.strokeStyle = rgba(col, 0.14 + al * 0.26); ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(iax0, iay0); ctx.lineTo(iax, iay); ctx.stroke();
    }
    ctx.restore();
  }

  drawVignettes(ctx, game, w, h, time) {
    const p = game.player;
    // vignette permanente légère
    const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.42, w / 2, h / 2, Math.max(w, h) * 0.72);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(6,4,12,0.42)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);

    const low = p.hp / p.maxHp < 0.3 ? (0.16 + 0.1 * Math.sin(time * 5)) : 0;
    const hurt = p.hurtFlash > 0 ? p.hurtFlash * 1.8 : 0;
    const lava = game.lavaAt && game.lavaAt(p.x) ? 0.12 : 0;
    const strength = clamp(Math.max(low, hurt, lava), 0, 0.75);
    if (strength > 0.01) {
      const rg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.72);
      rg.addColorStop(0, 'rgba(255,40,50,0)');
      rg.addColorStop(1, `rgba(220,30,40,${strength})`);
      ctx.fillStyle = rg; ctx.fillRect(0, 0, w, h);
    }
    if (game.godMode) {
      ctx.fillStyle = 'rgba(255,220,120,0.85)'; ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText('MODE INVULNÉRABLE', 14, h - 14);
    }
  }

  drawAimStick(ctx, game) {
    const s = game.input.aimStick;
    const p = game.player;
    // Repère visuel de visée autour du joueur (le pad droit reste la commande tactile)
    const z = game.camera.zoom;
    const sx = this.w / 2 + (p.x - game.camera.x) * z;
    const sy = this.h * 0.6 + ((p.y - 58) - game.camera.y) * z;
    const active = !!(s && s.active);
    ctx.save();
    ctx.strokeStyle = active ? 'rgba(143,230,255,0.52)' : 'rgba(255,224,150,0.16)';
    ctx.lineWidth = active ? 2 : 1.5;
    ctx.beginPath(); ctx.arc(sx, sy, 38, 0, TAU); ctx.stroke();
    if (active) {
      const mag = Math.hypot(s.x, s.y) || 1;
      const ux = s.x / mag, uy = s.y / mag;
      const len = 38 * Math.min(1, mag);
      // Ligne de visée + pointe lumineuse : on voit immédiatement où le bras frappera.
      ctx.strokeStyle = 'rgba(255,232,170,0.85)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + ux * len, sy + uy * len); ctx.stroke();
      ctx.fillStyle = 'rgba(143,230,255,0.95)';
      ctx.beginPath(); ctx.arc(sx + ux * len, sy + uy * len, 5, 0, TAU); ctx.fill();
      // Stick virtuel sous le doigt uniquement quand le doigt est posé hors des pads.
      if (s.source === 'canvas') {
        const bx = s.ox, by = s.oy;
        ctx.strokeStyle = 'rgba(255,224,150,0.42)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(bx, by, 46, 0, TAU); ctx.stroke();
        const kx = bx + s.x * 46, ky = by + s.y * 46;
        ctx.fillStyle = 'rgba(255,232,170,0.9)';
        ctx.beginPath(); ctx.arc(kx, ky, 16, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(80,45,10,0.9)';
        ctx.beginPath(); ctx.arc(kx, ky, 6, 0, TAU); ctx.fill();
      }
    }
    ctx.restore();
  }

  drawCrosshair(ctx, game) {
    const m = game.input.mouse;
    const x = m.x, y = m.y;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,224,150,0.9)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(x, y, 9, 0, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(255,240,200,0.95)'; ctx.beginPath(); ctx.arc(x, y, 2, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,224,150,0.55)'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + Math.PI / 4;
      ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 12, y + Math.sin(a) * 12); ctx.lineTo(x + Math.cos(a) * 17, y + Math.sin(a) * 17); ctx.stroke();
    }
    ctx.restore();
  }

  // ─────────────── Mini-carte (HUD) ───────────────
  drawMinimap(canvas, game) {
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const p = game.player;
    const span = 2600;
    const x0 = p.x - span / 2, x1 = p.x + span / 2;
    const mx = (x) => ((x - x0) / span) * W;
    ctx.clearRect(0, 0, W, H);
    // fond régions (5 régions, demeure de GOD et donjons)
    for (let r = 0; r < REGIONS.length; r++) {
      const R = REGIONS[r];
      if (R.x1 < x0 || R.x0 > x1) continue;
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, R.skyTop); g.addColorStop(1, R.groundDeep);
      ctx.fillStyle = g;
      ctx.fillRect(mx(R.x0), 0, mx(R.x1) - mx(R.x0), H);
    }
    // relief
    const yMap = (gy) => H * 0.42 + ((clamp(gy, 280, 800) - 280) / 520) * H * 0.4;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let sx = 0; sx <= W; sx += 6) {
      const wx = x0 + (sx / W) * span;
      ctx.lineTo(sx, yMap(groundY(wx)));
    }
    ctx.lineTo(W, H); ctx.closePath();
    const pal = paletteAt(p.x);
    ctx.fillStyle = pal.ground; ctx.fill();
    ctx.strokeStyle = pal.grass; ctx.lineWidth = 1.6; ctx.stroke();
    // lave
    for (const pool of LAVA_POOLS) {
      if (pool.x1 < x0 || pool.x0 > x1) continue;
      ctx.fillStyle = 'rgba(255,120,50,0.95)';
      ctx.fillRect(mx(pool.x0), yMap(groundY(pool.cx)) - 1, Math.max(2, mx(pool.x1) - mx(pool.x0)), 3);
    }
    // arènes
    for (const a of ARENAS) {
      if (a.x + a.hw < x0 || a.x - a.hw > x1) continue;
      const ax = mx(a.x), ay = yMap(a.y);
      ctx.strokeStyle = game.bossDefeated.has(a.id) ? 'rgba(140,240,170,0.8)' : 'rgba(255,130,110,0.85)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(ax, ay, Math.max(4, (a.hw / span) * W), 4, 0, 0, TAU); ctx.stroke();
      ctx.fillStyle = game.bossDefeated.has(a.id) ? '#8fe3b0' : '#ff7a6a';
      ctx.beginPath(); ctx.arc(ax, ay - 4, 2.6, 0, TAU); ctx.fill();
    }
    // villages
    for (const v of VILLAGES) {
      if (v.x < x0 - 40 || v.x > x1 + 40) continue;
      const vx = mx(v.x), vy = yMap(v.y);
      ctx.fillStyle = '#ffe6b0';
      ctx.beginPath(); ctx.moveTo(vx - 4, vy); ctx.lineTo(vx - 4, vy - 4); ctx.lineTo(vx, vy - 8); ctx.lineTo(vx + 4, vy - 4); ctx.lineTo(vx + 4, vy); ctx.closePath(); ctx.fill();
    }
    // portails de donjons
    for (const pt of PORTALS) {
      if (pt.x < x0 - 30 || pt.x > x1 + 30) continue;
      const ppx = mx(pt.x), ppy = yMap(groundY(pt.x));
      ctx.strokeStyle = pt.dungeon.accent; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(ppx, ppy - 11); ctx.lineTo(ppx + 5, ppy - 5); ctx.lineTo(ppx, ppy + 1); ctx.lineTo(ppx - 5, ppy - 5); ctx.closePath(); ctx.stroke();
    }
    // portail de sortie de donjon
    const curDun = dungeonAt(p.x);
    if (curDun) {
      const ex = mx(curDun.exitX), ey = yMap(groundY(curDun.exitX));
      ctx.fillStyle = '#8fe6ff';
      ctx.fillRect(ex - 1.5, ey - 12, 3, 12);
    }
    // portail de GOD / demeure divine
    if (PORTAL_X > x0 && PORTAL_X < x1) {
      ctx.fillStyle = game.gateOpen() ? '#ffe07a' : '#c79bff';
      ctx.fillRect(mx(PORTAL_X) - 1.5, 2, 3, H - 4);
    }
    if (GOD_X > x0 - 400 && GOD_X < x1 + 400) {
      const gx = mx(GOD_X), gy = yMap(groundY(GOD_X));
      ctx.save();
      ctx.fillStyle = game.godDefeated ? 'rgba(143,227,176,0.9)' : '#ffe07a';
      ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU - Math.PI / 2, rr2 = i % 2 ? 3 : 6.5;
        const px = gx + Math.cos(a) * rr2, py = gy - 4 + Math.sin(a) * rr2;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    // sanctuaires
    for (const s of SHRINES) {
      if (s.x < x0 || s.x > x1) continue;
      ctx.fillStyle = game.shrines.has(s.id) ? '#8fe6ff' : 'rgba(160,200,230,0.6)';
      ctx.save(); ctx.translate(mx(s.x), yMap(groundY(s.x))); ctx.rotate(Math.PI / 4); ctx.fillRect(-2.4, -2.4, 4.8, 4.8); ctx.restore();
    }
    // coffres non ouverts
    for (const c of CHESTS) {
      if (c.x < x0 || c.x > x1 || game.openedChests.has(c.id)) continue;
      ctx.fillStyle = '#ffd479';
      ctx.fillRect(mx(c.x) - 2, yMap(groundY(c.x)) - 5, 4, 4);
    }
    // ennemis
    for (const e of game.enemies) {
      if (e.dead || e.x < x0 - 100 || e.x > x1 + 100) continue;
      const ex = mx(e.x), ey = yMap(groundY(e.x));
      ctx.fillStyle = e.boss ? '#ff4a5a' : e.elite ? '#ffcf6a' : 'rgba(255,110,110,0.85)';
      ctx.beginPath(); ctx.arc(ex, ey - 3, e.boss ? 3.6 : 1.8, 0, TAU); ctx.fill();
    }
    // joueur
    const px = mx(p.x), py = yMap(groundY(p.x));
    ctx.save();
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#1a1420'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(px, py - 8); ctx.lineTo(px + 5, py - 1); ctx.lineTo(px, py - 3); ctx.lineTo(px - 5, py - 1); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // ─────────────── Grande carte (Tab / M) ───────────────
  drawWorldMap(canvas, game) {
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    if (!this.mapBase) {
      this.mapBase = document.createElement('canvas');
      this.mapBase.width = W; this.mapBase.height = H;
      drawWorldMapStatic(this.mapBase);
    }
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(this.mapBase, 0, 0, W, H);
    const TOTAL = REALM_X1;
    const mapX = (x) => (x / TOTAL) * W;
    const mapY = (gy) => 34 + ((clamp(gy, 270, 830) - 270) / 560) * (H - 68) * 0.62 + 24;
    // coffres non ouverts
    for (const c of CHESTS) {
      if (game.openedChests.has(c.id)) continue;
      const cx = mapX(c.x), cy = mapY(groundY(c.x));
      ctx.fillStyle = '#ffd479'; ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 1;
      ctx.fillRect(cx - 3, cy - 6, 6, 5); ctx.strokeRect(cx - 3, cy - 6, 6, 5);
    }
    // sanctuaires
    for (const s of SHRINES) {
      const sx = mapX(s.x), sy = mapY(groundY(s.x));
      ctx.fillStyle = game.shrines.has(s.id) ? '#8fe6ff' : 'rgba(200,220,240,0.5)';
      ctx.beginPath(); ctx.moveTo(sx, sy - 5); ctx.lineTo(sx + 4, sy); ctx.lineTo(sx, sy + 5); ctx.lineTo(sx - 4, sy); ctx.closePath(); ctx.fill();
    }
    // arènes + armes originelles
    for (const a of ARENAS) {
      const ax = mapX(a.x), ay = mapY(groundY(a.x));
      const done = game.bossDefeated.has(a.id);
      ctx.save();
      ctx.translate(ax, ay - 16);
      if (!done) {
        // tête de boss stylisée
        ctx.fillStyle = '#ff5d6e'; ctx.strokeStyle = '#2a0e14'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(0, 0, 9, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2a0e14'; ctx.beginPath(); ctx.arc(-3.2, -1, 2, 0, TAU); ctx.arc(3.2, -1, 2, 0, TAU); ctx.fill();
        ctx.fillRect(-2, 3.5, 4, 2.4);
      } else {
        const taken = a.weapon ? game.takenPedestals.has(a.id) : false;
        ctx.fillStyle = taken ? '#8fe3b0' : '#ffd479'; ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2a1a10'; ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(taken ? '✓' : '!', 0, 1);
      }
      ctx.restore();
    }
    // Demeure de GOD : état du combat final
    {
      const gx = mapX(GOD_X), gy = mapY(groundY(GOD_X));
      ctx.save();
      ctx.translate(gx, gy - 24);
      ctx.fillStyle = game.godDefeated ? '#8fe3b0' : '#ff7a9a';
      ctx.strokeStyle = '#2a1020'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU - Math.PI / 2, r2 = i % 2 ? 5 : 10;
        const qx = Math.cos(a) * r2, qy = Math.sin(a) * r2;
        if (i === 0) ctx.moveTo(qx, qy); else ctx.lineTo(qx, qy);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2a1020'; ctx.font = 'bold 10px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(game.godDefeated ? '✓' : '!', 0, 1);
      ctx.restore();
    }
    // joueur
    const px = mapX(game.player.x), py = mapY(groundY(game.player.x));
    const pulse = 1 + 0.25 * Math.sin(this.time * 5);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(px, py - 9, 11 * pulse, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#1a1420'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(px, py - 19); ctx.lineTo(px + 7, py - 4); ctx.lineTo(px, py - 7); ctx.lineTo(px - 7, py - 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
}

function drawPickup(ctx, pk, time) {
  const bob = Math.sin(time * 3 + pk.t * 2) * 3;
  ctx.save();
  ctx.translate(pk.x, pk.y + bob);
  if (pk.type === 'shard') {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 16); g.addColorStop(0, 'rgba(140,230,255,0.5)'); g.addColorStop(1, 'rgba(140,230,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 16, 0, TAU); ctx.fill(); ctx.restore();
    ctx.shadowColor = '#8fe6ff'; ctx.shadowBlur = 8;
    ctx.fillStyle = '#c8f4ff'; poly(ctx, [[0, -8], [5, 0], [0, 8], [-5, 0]]); ctx.fill();
    ctx.fillStyle = '#ffffff'; poly(ctx, [[0, -8], [5, 0], [0, 0]]); ctx.fill();
    ctx.shadowBlur = 0;
  } else if (pk.type === 'heart') {
    ctx.shadowColor = '#ff6b7a'; ctx.shadowBlur = 10;
    ctx.fillStyle = '#ff6b7a';
    ctx.beginPath(); ctx.arc(-4.5, -3, 5, 0, TAU); ctx.arc(4.5, -3, 5, 0, TAU);
    ctx.moveTo(-9, -1); ctx.lineTo(0, 9); ctx.lineTo(9, -1); ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.arc(-4, -4, 1.8, 0, TAU); ctx.fill();
  } else {
    // potion
    ctx.fillStyle = '#d9e6ee'; rr(ctx, -4, -13, 8, 5, 2); ctx.fill();
    ctx.fillStyle = '#4a7a4a'; rr(ctx, -7, -9, 14, 16, 5); ctx.fill();
    ctx.fillStyle = '#8fe3b0'; rr(ctx, -5, -4, 10, 10, 4); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; rr(ctx, -4, -7, 3, 9, 1.5); ctx.fill();
  }
  ctx.restore();
}
