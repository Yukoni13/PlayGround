// GOD — le maître de PHYSICIA : six formes, attaques létales, téléportation,
// invocations, et un cœur exposé durant la sixième forme (un seul essai).
import {
  GOD_X, GOD_FORMS, GOD_HEART_WINDOW, GOD_ARENA, REALM_X0, REALM_X1, REGION_MONSTERS, MONSTERS,
} from './config.js';
import { clamp, groundY, lerp } from './world.js';
import { TAU, rgba, circle, ellipse, poly, rr, star, glow, noGlow, capsule } from './render-common.js';
import { Ragdoll, R, solveJoint } from './ragdoll.js';

const rand = (a, b) => a + Math.random() * (b - a);
const A = GOD_ARENA;

export class GodBattle {
  constructor(game) {
    this.game = game;
    this.defeated = false;
    this.introDone = false;
    this.heartR = 48;
    this.reset();
  }

  reset() {
    this.active = false;
    this.over = false;
    this.won = false;
    this.failCause = null;
    this.form = 1;
    this.formT = 0;
    this.formDur = GOD_FORMS[0].dur;
    this.x = GOD_X;
    this.y = A.y;
    this.facing = -1;
    this.t = 0;
    this.flash = 0;
    this.hintCd = 0;
    this.teleFx = 0;
    this.sweepT = 0;
    this.sweepDir = 0;
    this.shots = [];
    this.atkT = 1.4;
    this.teleT = 2.6;
    // Corps ragdoll divin : squelette PBD à 11 points (torse, tête, bras, jambes).
    this.rig = new Ragdoll('biped', this.x, this.y, this.facing, 150, 210, { god: true });
  }

  collapse(dirX = 1) {
    this.won = true;
    if (this.rig) {
      this.rig.collapse();
      this.rig.kick(dirX, 20, 0.55);
    }
  }

  currentForm() { return GOD_FORMS[this.form - 1]; }

  heartPos() {
    return { x: this.x + this.facing * 10, y: this.y - 112 };
  }

  begin(game) {
    this.reset();
    this.active = true;
    this.over = false;
    this.won = false;
    this.failCause = null;
    this.form = 1;
    this.formT = 0;
    this.formDur = GOD_FORMS[0].dur;
    const p = game.player;
    p.x = A.x0 + 430; p.y = groundY(p.x); p.vx = 0; p.vy = 0; p.onGround = true;
    p.hp = p.maxHp; p.invuln = 0; p.stunT = 0; p.dead = false;
    p.attackT = -1; p.dashT = 0;
    p.initRagdoll();
    this.x = Math.min(GOD_X, A.x1 - 520);
    this.y = A.y;
    this.facing = -1;
    this.atkT = 1.5;
    this.teleT = 3.0;
    game.clearMinions('a_god', true);
    game.projectiles = [];
    const f = GOD_FORMS[0];
    game.emitBanner('GOD', `Forme I — ${f.name}`);
    game.emitToast("Survivez aux six formes de GOD, puis frappez son cœur. Un seul essai !", 'boss');
    game.audio.play('boss');
    game.shake(13);
    game.emitShock(this.x, this.y, 260, f.color);
  }

  nextForm(game, n) {
    this.form = n;
    this.formT = 0;
    this.formDur = n === 6 ? GOD_HEART_WINDOW : GOD_FORMS[n - 1].dur;
    this.atkT = n === 6 ? 1.6 : 1.05;
    this.teleT = 2.5;
    this.shots.length = 0;
    this.sweepT = 0;
    game.clearMinions('a_god', true);
    game.projectiles = [];
    const f = GOD_FORMS[n - 1];
    // GOD se téléporte au centre de l'arène pour révéler sa nouvelle forme
    this.teleportTo(game, n === 6 ? clamp(this.x, A.x0 + 700, A.x1 - 700) : clamp(GOD_X, A.x0 + 300, A.x1 - 300), true);
    this.facing = game.player.x >= this.x ? 1 : -1;
    game.emitBanner(`GOD — Forme ${n} / 6`, f.name);
    game.audio.play('boss');
    game.shake(11);
    game.emitShock(this.x, this.y, 250, f.color);
    game.burst(this.x, this.y - 110, f.color, 36, 300, 0.8);
    game.burst(this.x, this.y - 110, '#ffffff', 16, 200, 0.6);
    if (n === 6) {
      game.emitToast("Le cœur de GOD est exposé ! Frappez-le directement — vous n'aurez qu'un seul essai.", 'relic');
    } else {
      game.emitToast(`GOD révèle sa ${f.title}.`, 'boss');
    }
  }

  teleportTo(game, nx, silent = false) {
    nx = clamp(nx, A.x0 + 120, A.x1 - 120);
    const f = this.currentForm();
    if (!silent) {
      game.burst(this.x, this.y - 110, f.color, 20, 250, 0.5);
      game.burst(this.x, this.y - 110, '#ffffff', 8, 160, 0.4);
    }
    const oldX = this.x;
    this.x = nx;
    this.y = groundY(nx);
    if (this.y > A.y + 20) this.y = A.y;
    if (this.rig) {
      this.rig.place(this.x, this.y, this.facing);
      this.rig.kick(Math.sign(oldX - nx) || 1, 11, 0.35);
    }
    this.teleFx = 0.35;
    game.burst(nx, this.y - 110, f.color, silent ? 12 : 22, 250, 0.55);
    if (!silent) game.audio.play('dash');
  }

  update(dt, game) {
    this.t += dt;
    if (this.flash > 0) this.flash -= dt;
    if (this.hintCd > 0) this.hintCd -= dt;
    if (this.teleFx > 0) this.teleFx -= dt;
    if (this.sweepT > 0) this.sweepT -= dt;

    if (!this.active || this.over) {
      // Idle : GOD flotte au centre de sa demeure
      this.y = groundY(this.x);
      if (this.defeated) { this.facing = game.player && game.player.x < this.x ? -1 : 1; }
      this.updateRig(dt, game, false);
      return;
    }

    const p = game.player;
    this.y = A.y;
    this.facing = p.x >= this.x ? 1 : -1;
    this.formT += dt;
    this.updateRig(dt, game, true);

    if (this.formT >= this.formDur) {
      if (this.form < 6) this.nextForm(game, this.form + 1);
      else game.onGodFailure('missed');
      return;
    }

    // Téléportations incessantes (formes I à V)
    if (this.form < 6) {
      this.teleT -= dt;
      if (this.teleT <= 0) {
        this.teleT = Math.max(1.05, rand(2.2, 3.2) - this.form * 0.13);
        if (this.sweepT <= 0) {
          const side = Math.random() < 0.5 ? 1 : -1;
          let nx = p.x + side * rand(300, 520);
          nx = clamp(nx, A.x0 + 150, A.x1 - 150);
          if (Math.abs(nx - p.x) < 250) nx = clamp(p.x + (nx >= p.x ? 1 : -1) * 330, A.x0 + 150, A.x1 - 150);
          this.teleportTo(game, nx);
        }
      }
    }

    this.atkT -= dt;
    if (this.atkT <= 0) this.attack(game);
    if (this.over) return;

    // Contact mortel avec le corps de GOD (sauf durant la forme VI, où seul son cœur est touchable)
    if (this.form < 6) {
      const bx = this.x, by = this.y - 110;
      if (Math.hypot(p.x - bx, (p.y - 58) - by) < 66) {
        game.onPlayerGodHit('GOD', Math.sign(p.x - this.x) || 1);
        return;
      }
    }

    // Les invocations restent dans l'arène
    for (const e of game.enemies) {
      if (!e.dead && e.isMinion && e.minionArena && e.minionArena.id === 'a_god') {
        e.x = clamp(e.x, A.x0 + 50, A.x1 - 50);
      }
    }

    this.updateShots(dt, game);
  }

  // ─────────────────────────── Attaques ───────────────────────────
  fan(game, n, spread, speed, color) {
    const p = game.player;
    const oy = this.y - 118;
    const base = Math.atan2((p.y - 58) - oy, p.x - this.x);
    for (let i = 0; i < n; i++) {
      const a = base + (n === 1 ? 0 : (i - (n - 1) / 2) * (spread / (n - 1)));
      this.shots.push({
        type: 'orb', x: this.x + Math.cos(base) * 34, y: oy + Math.sin(base) * 34,
        vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, r: 15, t: 0, life: 4.2, color,
      });
    }
    game.burst(this.x, oy, color, 12, 130, 0.3);
    game.audio.play('shoot');
  }
  pillars(game, xs, warn, w, color) {
    for (const raw of xs) {
      const x = clamp(raw, A.x0 + 30, A.x1 - 30);
      this.shots.push({ type: 'pillar', x, t: 0, warn, w, active: 0.26, color });
    }
    game.audio.play('shoot');
  }
  meteors(game, xs, warn, r, color) {
    for (const raw of xs) {
      const x = clamp(raw, A.x0 + 40, A.x1 - 40);
      this.shots.push({ type: 'meteor', x, t: 0, warn, blast: 0.24, r, color, seed: Math.random() * 10 });
    }
    game.audio.play('heavy');
  }
  waves(game, dirs, color) {
    for (const dir of dirs) {
      this.shots.push({
        type: 'wave', x: this.x + dir * 54, gy: this.y, dir, t: 0, warn: 0.45,
        speed: 445, life: 2.4, h: 58, color,
      });
    }
    game.audio.play('shoot');
  }
  sweep(game, color, warn = 0.66, reach = 285) {
    const p = game.player;
    let side = Math.random() < 0.5 ? -1 : 1;
    let nx = clamp(p.x + side * 175, A.x0 + 90, A.x1 - 90);
    if (Math.abs(nx - p.x) < 120) nx = clamp(p.x - side * 175, A.x0 + 90, A.x1 - 90);
    this.teleportTo(game, nx);
    const dir = p.x >= this.x ? 1 : -1;
    const gy = groundY(p.x);
    const xa = this.x + dir * 26, xb = this.x + dir * (26 + reach);
    this.sweepT = warn + 0.26;
    this.sweepDir = dir;
    this.shots.push({
      type: 'sweep', x0: Math.min(xa, xb), x1: Math.max(xa, xb), gy,
      t: 0, warn, active: 0.26, color, dir,
    });
    game.audio.play('boss');
  }

  attack(game) {
    const p = game.player;
    const f = GOD_FORMS[this.form - 1];
    const col = f.color, acc = f.accent;
    const px = clamp(p.x, A.x0 + 70, A.x1 - 70);
    switch (this.form) {
      case 1: {
        const r = Math.random();
        if (r < 0.4) { this.fan(game, 5, 0.92, 330, col); this.atkT = 1.95; }
        else if (r < 0.76) { this.pillars(game, [px - 195, px + 195, px + (Math.random() < 0.5 ? -390 : 390)], 0.95, 56, col); this.atkT = 2.05; }
        else { this.sweep(game, acc, 0.72, 280); this.atkT = 2.15; }
        break;
      }
      case 2: {
        const r = Math.random();
        if (r < 0.4) { this.waves(game, [1, -1], col); this.atkT = 1.8; }
        else if (r < 0.78) { this.meteors(game, [px - 175, px, px + 175], 0.98, 66, col); this.atkT = 2.05; }
        else { this.fan(game, 6, 1.1, 350, col); this.atkT = 1.85; }
        break;
      }
      case 3: {
        const r = Math.random();
        if (r < 0.42) { this.pillars(game, [px - 330, px - 165, px, px + 165, px + 330], 0.76, 50, col); this.atkT = 1.8; }
        else if (r < 0.72) { this.fan(game, 5, 0.75, 400, col); this.atkT = 1.6; }
        else { this.sweep(game, acc, 0.6, 300); this.atkT = 1.9; }
        break;
      }
      case 4: {
        const minions = game.enemies.filter(e => !e.dead && e.isMinion && e.minionArena && e.minionArena.id === 'a_god').length;
        if (Math.random() < 0.56 && minions < 4) {
          const kinds = REGION_MONSTERS.flat();
          const n = minions === 0 ? 2 : 1;
          for (let i = 0; i < n; i++) {
            const kind = kinds[Math.floor(Math.random() * kinds.length)];
            let sx = clamp(this.x + (i % 2 ? 1 : -1) * rand(130, 220), A.x0 + 90, A.x1 - 90);
            if (Math.abs(sx - p.x) < 90) sx = clamp(sx + Math.sign(sx - p.x || 1) * 150, A.x0 + 90, A.x1 - 90);
            const e = game.spawnMinion(kind, sx, 9, { id: 'a_god' });
            game.floatText(e.x, e.y - 80, MONSTERS[kind].name, f.accent, 1.0, 15);
          }
          game.emitShock(this.x, this.y, 160, col);
          game.audio.play('boss');
          this.atkT = 2.2;
        } else {
          this.meteors(game, [px - 225, px - 75, px + 75, px + 225], 0.98, 62, col);
          this.atkT = 2.05;
        }
        break;
      }
      case 5: {
        const r = Math.random();
        if (r < 0.4) {
          this.pillars(game, [px - 340, px - 170, px, px + 170, px + 340], 0.72, 48, col);
          this.atkT = 1.6;
        } else if (r < 0.72) {
          this.sweep(game, acc, 0.58, 300);
          this.meteors(game, [px - 230, px + 230], 0.92, 64, col);
          this.atkT = 1.7;
        } else {
          this.fan(game, 7, 1.25, 400, col);
          this.atkT = 1.55;
        }
        break;
      }
      default: { // Forme VI — le Cœur
        const r = Math.random();
        if (r < 0.3) { this.pillars(game, [px - 210, px, px + 210], 0.98, 52, col); this.atkT = 2.35; }
        else if (r < 0.55) { this.fan(game, 3, 0.55, 300, col); this.atkT = 2.15; }
        else if (r < 0.8) { this.waves(game, [p.x >= this.x ? 1 : -1], col); this.atkT = 2.25; }
        else { this.meteors(game, [px - 140, px + 140], 0.98, 64, col); this.atkT = 2.25; }
        break;
      }
    }
  }

  updateShots(dt, game) {
    const p = game.player;
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const s = this.shots[i];
      s.t += dt;
      let dead = false;
      if (s.type === 'orb') {
        s.x += s.vx * dt; s.y += s.vy * dt;
        if (s.t > s.life || s.x < A.x0 - 140 || s.x > A.x1 + 140 || s.y > A.y + 24 || s.y < 10) dead = true;
        else if (Math.hypot(s.x - p.x, s.y - (p.y - 55)) < s.r + 22) {
          dead = true;
          this.strike(game, Math.sign(s.vx) || 1, 'GOD');
          if (this.over) return;
        }
      } else if (s.type === 'pillar') {
        if (s.t >= s.warn && s.t <= s.warn + s.active) {
          if (Math.abs(p.x - s.x) < s.w / 2 + 10) {
            this.strike(game, Math.sign(p.x - s.x) || 1, 'GOD');
            if (this.over) return;
          }
        }
        if (s.t > s.warn + s.active + 0.2) dead = true;
      } else if (s.type === 'meteor') {
        const gy = groundY(s.x);
        if (s.t >= s.warn && s.t <= s.warn + s.blast) {
          if (Math.abs(p.x - s.x) < s.r + 8 && p.y > gy - 320) {
            this.strike(game, Math.sign(p.x - s.x) || 1, 'GOD');
            if (this.over) return;
          }
        }
        if (s.t > s.warn + s.blast + 0.35) dead = true;
      } else if (s.type === 'wave') {
        if (s.t > s.warn) {
          s.x += s.dir * s.speed * dt;
          const gy = groundY(s.x);
          if (Math.abs(p.x - s.x) < 28 && p.y > gy - 42) {
            this.strike(game, s.dir, 'GOD');
            if (this.over) return;
          }
          if (s.x < A.x0 - 80 || s.x > A.x1 + 80 || s.t > s.warn + s.life) dead = true;
        }
      } else if (s.type === 'sweep') {
        if (s.t >= s.warn && s.t <= s.warn + s.active) {
          if (p.x > s.x0 && p.x < s.x1 && p.y > s.gy - 190) {
            this.strike(game, Math.sign(p.x - (s.x0 + s.x1) / 2) || 1, 'GOD');
            if (this.over) return;
          }
        }
        if (s.t > s.warn + s.active + 0.16) dead = true;
      }
      if (dead) this.shots.splice(i, 1);
    }
  }

  strike(game, dirX, cause) {
    game.onPlayerGodHit(cause, dirX);
  }

  // ─────────────────────────── Coup porté par le joueur ───────────────────────────
  tryHit(pts, radius, w, game) {
    if (!this.active || this.over) return false;
    if (this.form === 6) {
      const hp = this.heartPos();
      let hitHeart = false;
      for (const pt of pts) {
        if (Math.hypot(pt.x - hp.x, pt.y - hp.y) <= radius + this.heartR) { hitHeart = true; break; }
      }
      if (hitHeart) { game.onGodVictory(); return true; }
      // Le corps reste invulnérable : seul le cœur compte
      for (const pt of pts) {
        if (Math.hypot(pt.x - this.x, pt.y - (this.y - 108)) < radius + 58) {
          this.hint(game, 'Le cœur est la seule cible !', game.player.y - 140);
          return false;
        }
      }
      return false;
    }
    // Formes I à V : GOD est invulnérable
    let touched = false;
    for (const pt of pts) {
      if (Math.hypot(pt.x - this.x, pt.y - (this.y - 108)) < radius + 62) { touched = true; break; }
    }
    if (touched) this.hint(game, 'Invulnérable', this.y - 232);
    return false;
  }

  hint(game, text, y) {
    if (this.hintCd > 0) return;
    this.hintCd = 0.5;
    const f = this.currentForm();
    game.floatText(this.x, y ?? (this.y - 220), text, '#fff0c0', 0.9, 19);
    game.spark(this.x, this.y - 110, f.color, 8, 190, 0.3);
    game.spark(this.x, this.y - 110, '#ffffff', 5, 140, 0.25);
    game.audio.play('hit');
    this.flash = 0.1;
    if (this.rig) this.rig.kick(-(game.player ? game.player.facing : 1), 7, 0.32);
  }

  // ─────────────────────────── Ragdoll divin ───────────────────────────
  updateRig(dt, game, active) {
    const rig = this.rig;
    if (!rig) return;
    const P = rig.points;
    const f = this.facing || -1;
    const limp = this.won;
    if (limp) {
      rig.collapse();
      rig.step(dt, null, { limp: true, gravity: 1.12, damping: 0.988 });
      return;
    }
    const float = Math.sin(this.t * 1.8) * 5;
    const px = this.x;
    const pelvis = { x: px, y: this.y - 92 + float };
    const chest = { x: px + f * 1.5, y: this.y - 151 + float * 0.82 };
    const head = { x: chest.x + f * 1.5, y: this.y - 200 + float * 0.9 };

    // Jambes : pendantes sous la robe, retenues au sol par la gravité du ragdoll.
    const footL = { x: px - f * 6, y: this.y - 2 };
    const footR = { x: px + f * 7, y: this.y - 2 };
    const legU = rig.meta.legU, legF = rig.meta.legF;
    const kL = solveJoint(pelvis.x, pelvis.y, footL.x, footL.y, legU, legF, f, 1);
    const kR = solveJoint(pelvis.x, pelvis.y, footR.x, footR.y, legU, legF, f, 1);

    // Bras : posés le long du corps, ou tendus vers l'avant lorsqu'il lance un sort / balaye.
    const casting = active && (this.sweepT > 0 || this.atkT < 0.55);
    const sweepArm = this.sweepT > 0 ? Math.sign(this.sweepDir || 1) : 0;
    let handR, handL;
    if (casting) {
      const reach = sweepArm ? 54 : 46;
      handR = { x: chest.x + f * reach, y: chest.y - 14 + Math.sin(this.t * 9) * 3 };
      handL = sweepArm ? { x: chest.x + f * (reach - 10), y: chest.y + 8 } : { x: chest.x + f * (reach - 18), y: chest.y + 12 + Math.cos(this.t * 8) * 3 };
    } else {
      const sw = Math.sin(this.t * 1.9);
      handR = { x: chest.x + f * 36 + sw * 3, y: chest.y + 44 + Math.cos(this.t * 1.7) * 5 };
      handL = { x: chest.x - f * 30 - sw * 2, y: chest.y + 46 + Math.sin(this.t * 1.6 + 1) * 5 };
    }
    const rr = rig.rest;
    const armU = Math.hypot(rr[R.ELBOW_R].lx - rr[R.CHEST].lx, rr[R.ELBOW_R].ly - rr[R.CHEST].ly);
    const armF = Math.hypot(rr[R.HAND_R].lx - rr[R.ELBOW_R].lx, rr[R.HAND_R].ly - rr[R.ELBOW_R].ly);
    const shR = { x: chest.x + f * 8, y: chest.y + 3 };
    const shL = { x: chest.x - f * 8, y: chest.y + 3 };
    const elbR = solveJoint(shR.x, shR.y, handR.x, handR.y, armU, armF, f, 1);
    const elbL = solveJoint(shL.x, shL.y, handL.x, handL.y, armU, armF, -f, 1);

    const T = new Array(P.length);
    T[R.PELVIS] = { x: pelvis.x, y: pelvis.y, f: 0.5 };
    T[R.CHEST] = { x: chest.x, y: chest.y, f: 0.5 };
    T[R.HEAD] = { x: head.x, y: head.y, f: 0.48 };
    T[R.ELBOW_R] = { x: elbR.x, y: elbR.y, f: 0.42 };
    T[R.HAND_R] = { x: handR.x, y: handR.y, f: 0.46 };
    T[R.ELBOW_L] = { x: elbL.x, y: elbL.y, f: 0.42 };
    T[R.HAND_L] = { x: handL.x, y: handL.y, f: 0.46 };
    T[R.KNEE_L] = { x: kL.x, y: kL.y, f: 0.36 };
    T[R.FOOT_L] = { x: footL.x, y: footL.y, f: 0.4 };
    T[R.KNEE_R] = { x: kR.x, y: kR.y, f: 0.36 };
    T[R.FOOT_R] = { x: footR.x, y: footR.y, f: 0.4 };
    rig.step(dt, T, { gravity: 0.16, damping: 0.968 });
  }

  // ─────────────────────────── Rendu (espace monde) ───────────────────────────
  draw(ctx, game, time) {
    const form = this.defeated && !this.active ? GOD_FORMS[0] : this.currentForm();
    const x = this.x, y = this.y;
    const active = this.active && !this.over;
    const fdir = this.facing || -1;
    const P = this.rig.points;
    const pelvis = P[R.PELVIS], chest = P[R.CHEST], headP = P[R.HEAD];
    const gy = groundY(x);

    // ── Télégraphes au sol (sous GOD) ──
    for (const s of this.shots) this.drawShot(ctx, s, time, false);

    // ── Ombre & aura (centrées sur le torse ragdoll) ──
    ctx.save();
    ctx.fillStyle = 'rgba(20,10,30,0.28)';
    ellipse(ctx, x, gy + 5, 62, 11); ctx.fill();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const pulse = 0.82 + 0.18 * Math.sin(time * 3.4 + this.form);
    const ag = ctx.createRadialGradient(chest.x, chest.y + 20, 12, chest.x, chest.y + 20, 190);
    ag.addColorStop(0, rgba(form.color, 0.34 * pulse));
    ag.addColorStop(0.55, rgba(form.color, 0.12 * pulse));
    ag.addColorStop(1, rgba(form.color, 0));
    ctx.fillStyle = ag;
    ctx.fillRect(chest.x - 200, chest.y - 150, 400, 420);
    ctx.restore();

    const beat = this.form === 6 ? 1.16 : 1;

    // ── Ailes de lumière (3 paires) ancrées au torse ragdoll ──
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let k = 2; k >= 0; k--) {
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(chest.x, chest.y + 20 - k * 10);
        ctx.rotate(side * (0.5 + k * 0.3 + Math.sin(time * 2 + k * 1.3 + side) * 0.07));
        ctx.scale(side, 1);
        const wg = ctx.createLinearGradient(0, 0, 170 - k * 26, 0);
        wg.addColorStop(0, rgba(form.color, 0.42 - k * 0.08));
        wg.addColorStop(1, rgba(form.accent, 0));
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(70, -64 - k * 8, 168 - k * 28, -34 + k * 18);
        ctx.quadraticCurveTo(96, -12 + k * 10, 120 - k * 22, 16 + k * 10);
        ctx.quadraticCurveTo(62, 4, 0, 16);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();

    // ── Bras éthérés secondaires (ragdoll divin) ──
    ctx.lineCap = 'round';
    for (let k = 0; k < 2; k++) {
      for (const side of [-1, 1]) {
        const ang = Math.sin(time * 1.7 + k * 1.9 + (side > 0 ? 0 : 1.2)) * 0.35 + side * (0.65 + k * 0.4);
        const sx = chest.x + side * 22, sy = chest.y - 22 + k * 12;
        const ex = sx + Math.sin(ang) * 34, ey = sy + Math.cos(ang) * 34;
        const hx = ex + Math.sin(ang * 1.5 + 0.4) * 34, hy = ey + Math.cos(ang * 1.5 + 0.4) * 34;
        ctx.save(); ctx.globalAlpha = 0.35 - k * 0.1;
        capsule(ctx, sx, sy, ex, ey, 7, form.color);
        capsule(ctx, ex, ey, hx, hy, 6, form.accent);
        ctx.fillStyle = form.accent; circle(ctx, hx, hy, 5); ctx.fill();
        ctx.restore();
      }
    }

    // ── Bras arrière (gauche) derrière la robe ──
    this.drawGodArm(ctx, chest, P[R.ELBOW_L], P[R.HAND_L], form, 0.85);

    // ── Robe / corps ancré au bassin et au torse du ragdoll ──
    const tilt = Math.atan2(chest.x - pelvis.x, pelvis.y - chest.y);
    const torsoLen = Math.hypot(chest.x - pelvis.x, chest.y - pelvis.y);
    ctx.save();
    ctx.translate(pelvis.x, pelvis.y);
    ctx.rotate(tilt);
    const topY = -torsoLen - 17;
    const hemY = (y - pelvis.y) + 1;
    const sway = Math.sin(time * 2.2) * 6;
    const robe = ctx.createLinearGradient(0, topY, 0, hemY + 6);
    robe.addColorStop(0, form.color);
    robe.addColorStop(0.45, form.color2);
    robe.addColorStop(1, '#120a20');
    ctx.fillStyle = this.flash > 0 ? '#ffffff' : robe;
    ctx.strokeStyle = '#160f22'; ctx.lineWidth = 2.6; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-24, topY);
    ctx.quadraticCurveTo(-46, topY + 72, -58 + sway, hemY);
    ctx.quadraticCurveTo(-26, hemY + 8, 0, hemY);
    ctx.quadraticCurveTo(26, hemY + 8, 58 + sway, hemY);
    ctx.quadraticCurveTo(46, topY + 72, 24, topY);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // bordure lumineuse de la robe
    ctx.strokeStyle = rgba(form.accent, 0.85); ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-56 + sway, hemY - 2); ctx.quadraticCurveTo(-26, hemY + 6, 0, hemY - 2); ctx.quadraticCurveTo(26, hemY + 6, 56 + sway, hemY - 2);
    ctx.stroke();
    // étole / plastron
    ctx.fillStyle = rgba(form.accent, 0.9);
    poly(ctx, [[-10, topY], [10, topY], [6, topY + 54], [0, topY + 68], [-6, topY + 54]]); ctx.fill();
    ctx.fillStyle = rgba(form.color2, 0.9);
    poly(ctx, [[-26, topY + 8], [26, topY + 8], [16, topY + 36], [0, topY + 44], [-16, topY + 36]]); ctx.fill();
    // runes de forme sur la robe
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = rgba(form.accent, 0.55 + 0.3 * Math.sin(time * 3 + i));
      star(ctx, -22 + i * 22 + sway * 0.3, topY + 100 - (i === 1 ? 18 : 0), 6, 4, 0.32, time * 0.4 + i); ctx.fill();
    }
    ctx.restore();

    // ── Bras avant (droit) par-dessus la robe ──
    this.drawGodArm(ctx, chest, P[R.ELBOW_R], P[R.HAND_R], form, 1);

    // ── Tête, visage et couronne (ancrés au ragdoll) ──
    ctx.save();
    ctx.translate(headP.x, headP.y);
    const headTilt = Math.atan2(headP.x - chest.x, chest.y - headP.y) * 0.8;
    ctx.rotate(headTilt);
    ctx.fillStyle = '#fbeed0'; ctx.strokeStyle = '#160f22'; ctx.lineWidth = 2.4;
    circle(ctx, 0, 0, 23); ctx.fill(); ctx.stroke();
    // capuche / chevelure
    ctx.fillStyle = form.color2;
    ctx.beginPath(); ctx.arc(0, -2, 25, Math.PI * 0.92, Math.PI * 2.08); ctx.quadraticCurveTo(14, 12, 0, 10); ctx.quadraticCurveTo(-14, 12, -25, -2); ctx.closePath(); ctx.fill();
    // yeux
    const eyeCol = form.accent;
    ctx.fillStyle = eyeCol; glow(ctx, eyeCol, 12);
    const dir = fdir >= 0 ? 1 : -1;
    ctx.beginPath(); ctx.ellipse(-9 * dir, -1, 4.6, 2.4, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(9 * dir, -1, 4.6, 2.4, 0, 0, TAU); ctx.fill();
    noGlow(ctx);
    // couronne de rayons
    ctx.fillStyle = form.color; glow(ctx, form.accent, 14);
    poly(ctx, [[-16, -19], [-20, -40], [-8, -28], [0, -46], [8, -28], [20, -40], [16, -19]]);
    ctx.fill(); noGlow(ctx);
    // halo
    ctx.strokeStyle = rgba(form.accent, 0.8); ctx.lineWidth = 2.6;
    ctx.save(); ctx.translate(0, -34); ctx.rotate(Math.sin(time * 0.8) * 0.15);
    ellipse(ctx, 0, 0, 38 * beat, 9); ctx.stroke(); ctx.restore();
    ctx.restore();

    // ── Forme VI : le cœur exposé ──
    if (this.form === 6 && active) {
      const hp = this.heartPos();
      const beatS = 1 + 0.1 * Math.sin(time * 8);
      ctx.save();
      ctx.translate(hp.x, hp.y);
      // cavité ouverte
      ctx.fillStyle = 'rgba(20,6,20,0.92)';
      ellipse(ctx, 0, 0, 38, 44); ctx.fill();
      ctx.strokeStyle = form.accent; ctx.lineWidth = 3;
      ellipse(ctx, 0, 0, 38, 44); ctx.stroke();
      // côtes / crochets
      ctx.strokeStyle = rgba(form.color, 0.9); ctx.lineWidth = 4;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(-42, i * 13);
        ctx.quadraticCurveTo(-24, i * 16 - 6, -15, i * 12);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(42, i * 13);
        ctx.quadraticCurveTo(24, i * 16 - 6, 15, i * 12);
        ctx.stroke();
      }
      // halo du cœur
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const hg = ctx.createRadialGradient(0, 0, 3, 0, 0, 64 * beatS);
      hg.addColorStop(0, 'rgba(255,255,255,0.95)');
      hg.addColorStop(0.3, 'rgba(255,120,160,0.8)');
      hg.addColorStop(1, 'rgba(255,90,140,0)');
      ctx.fillStyle = hg; circle(ctx, 0, 0, 64 * beatS); ctx.fill();
      ctx.restore();
      // le cœur lui-même
      ctx.save();
      ctx.scale(beatS, beatS);
      ctx.shadowColor = '#ff7a9a'; ctx.shadowBlur = 20;
      const cg = ctx.createRadialGradient(-6, -6, 2, 0, 0, 26);
      cg.addColorStop(0, '#fff6f8'); cg.addColorStop(0.35, '#ff9ab4'); cg.addColorStop(1, '#d6285a');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(-9, -8, 12.5, 0, TAU); ctx.arc(9, -8, 12.5, 0, TAU);
      ctx.moveTo(-21, -2); ctx.quadraticCurveTo(-16, 12, 0, 25); ctx.quadraticCurveTo(16, 12, 21, -2); ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(-8, -9, 5, Math.PI * 1.05, Math.PI * 1.7); ctx.stroke();
      ctx.restore();
      // réticule
      ctx.save(); ctx.rotate(time * 0.9);
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath(); ctx.moveTo(0, -this.heartR - 10); ctx.lineTo(0, -this.heartR - 2); ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = 'rgba(255,246,214,0.95)'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('CŒUR', 0, -this.heartR - 18);
      ctx.restore();
    }

    // Éclat de téléportation
    if (this.teleFx > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = rgba(form.accent, this.teleFx * 2.2); ctx.lineWidth = 4;
      circle(ctx, x, this.y - 108, 40 + (0.35 - this.teleFx) * 240); ctx.stroke();
      ctx.restore();
    }

    // ── Effets actifs (au-dessus de GOD) ──
    for (const s of this.shots) this.drawShot(ctx, s, time, true);
  }

  drawGodArm(ctx, chest, elbow, hand, form, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(22,15,34,0.35)'; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(chest.x, chest.y + 2); ctx.lineTo(elbow.x, elbow.y); ctx.lineTo(hand.x, hand.y); ctx.stroke();
    capsule(ctx, chest.x, chest.y + 2, elbow.x, elbow.y, 10, form.color);
    capsule(ctx, elbow.x, elbow.y, hand.x, hand.y, 9, form.color);
    capsule(ctx, elbow.x, elbow.y, hand.x, hand.y, 7, form.accent);
    // jointures
    ctx.fillStyle = form.accent; ctx.strokeStyle = '#160f22'; ctx.lineWidth = 2;
    circle(ctx, elbow.x, elbow.y, 5.4); ctx.fill(); ctx.stroke();
    circle(ctx, hand.x, hand.y, 6); ctx.fill(); ctx.stroke();
    // main ouverte dans l'axe de l'avant-bras
    ctx.strokeStyle = form.accent; ctx.lineWidth = 2.2;
    const a0 = Math.atan2(hand.y - elbow.y, hand.x - elbow.x);
    for (let d = -1; d <= 1; d++) {
      const a = a0 + d * 0.35;
      ctx.beginPath(); ctx.moveTo(hand.x, hand.y); ctx.lineTo(hand.x + Math.cos(a) * 10, hand.y + Math.sin(a) * 10); ctx.stroke();
    }
    ctx.restore();
  }

  drawShot(ctx, s, time, front) {
    if (!front) {
      // Télégraphes / avertissements au sol
      if (s.type === 'pillar') {
        const gy = groundY(s.x);
        if (s.t < s.warn) {
          const k = s.t / s.warn;
          ctx.save();
          const lg = ctx.createLinearGradient(0, gy - 520, 0, gy);
          lg.addColorStop(0, rgba(s.color, 0)); lg.addColorStop(1, rgba(s.color, 0.08 + 0.2 * k));
          ctx.fillStyle = lg;
          ctx.fillRect(s.x - s.w / 2, gy - 520, s.w, 520);
          ctx.strokeStyle = rgba(s.color, 0.4 + 0.45 * k + 0.2 * Math.sin(time * 22));
          ctx.lineWidth = 2.5;
          ctx.strokeRect(s.x - s.w / 2, gy - 520, s.w, 520);
          ellipse(ctx, s.x, gy + 3, s.w * (0.7 + 0.3 * k), 11); ctx.stroke();
          ctx.restore();
        }
      } else if (s.type === 'meteor') {
        const gy = groundY(s.x);
        if (s.t < s.warn) {
          const k = clamp(s.t / s.warn, 0, 1);
          ctx.save();
          ctx.fillStyle = rgba(s.color, 0.08 + 0.14 * k);
          ellipse(ctx, s.x, gy + 2, s.r * (0.55 + 0.45 * k) + 16, (s.r * (0.55 + 0.45 * k) + 16) * 0.28); ctx.fill();
          ctx.strokeStyle = rgba(s.color, 0.55 + 0.35 * Math.sin(time * 20));
          ctx.lineWidth = 3;
          ellipse(ctx, s.x, gy + 2, s.r + 16, (s.r + 16) * 0.28); ctx.stroke();
          ellipse(ctx, s.x, gy + 2, s.r * 0.55, s.r * 0.55 * 0.28); ctx.stroke();
          // trajectoire
          ctx.strokeStyle = rgba(s.color, 0.22 + 0.2 * k); ctx.lineWidth = 2; ctx.setLineDash([10, 10]);
          ctx.beginPath(); ctx.moveTo(s.x - 22, gy - 520); ctx.lineTo(s.x, gy); ctx.stroke();
          ctx.restore();
        }
      } else if (s.type === 'wave') {
        const gy = s.gy;
        if (s.t < s.warn) {
          const k = s.t / s.warn;
          ctx.save(); ctx.strokeStyle = rgba(s.color, 0.5 + 0.4 * Math.sin(time * 26));
          ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(s.x - 26, gy); ctx.lineTo(s.x + 26, gy); ctx.stroke();
          ellipse(ctx, s.x, gy + 2, 42 * (0.5 + k * 0.5), 9); ctx.stroke();
          ctx.restore();
        }
      } else if (s.type === 'sweep') {
        const gy = s.gy;
        ctx.save();
        if (s.t < s.warn) {
          const k = s.t / s.warn;
          ctx.fillStyle = rgba(s.color, 0.08 + 0.16 * k);
          ctx.fillRect(s.x0, gy - 185, s.x1 - s.x0, 185);
          ctx.strokeStyle = rgba(s.color, 0.5 + 0.4 * Math.sin(time * 24));
          ctx.lineWidth = 3;
          ctx.strokeRect(s.x0, gy - 185, s.x1 - s.x0, 185);
          ctx.fillStyle = rgba(s.color, 0.16 + 0.14 * k);
          ellipse(ctx, (s.x0 + s.x1) / 2, gy + 2, (s.x1 - s.x0) / 2, 12); ctx.fill();
        }
        ctx.restore();
      }
      return;
    }

    // Effets actifs / projectiles
    if (s.type === 'orb') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(s.x, s.y, 2, s.x, s.y, s.r * 2.6);
      g.addColorStop(0, 'rgba(255,255,255,0.95)');
      g.addColorStop(0.35, rgba(s.color, 0.85));
      g.addColorStop(1, rgba(s.color, 0));
      ctx.fillStyle = g; circle(ctx, s.x, s.y, s.r * 2.6); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#ffffff'; circle(ctx, s.x, s.y, s.r * 0.42); ctx.fill();
      ctx.strokeStyle = rgba(s.color, 0.9); ctx.lineWidth = 2.5;
      circle(ctx, s.x, s.y, s.r * 0.72); ctx.stroke();
      ctx.restore();
    } else if (s.type === 'pillar') {
      const gy = groundY(s.x);
      if (s.t >= s.warn && s.t <= s.warn + s.active + 0.2) {
        const fade = s.t <= s.warn + s.active ? 1 : Math.max(0, 1 - (s.t - s.warn - s.active) / 0.2);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const w = s.w * (0.55 + 0.45 * Math.min(1, (s.t - s.warn) / 0.06));
        const lg = ctx.createLinearGradient(s.x - w, 0, s.x + w, 0);
        lg.addColorStop(0, rgba(s.color, 0)); lg.addColorStop(0.35, rgba(s.color, 0.75 * fade));
        lg.addColorStop(0.5, `rgba(255,255,255,${0.95 * fade})`);
        lg.addColorStop(0.65, rgba(s.color, 0.75 * fade)); lg.addColorStop(1, rgba(s.color, 0));
        ctx.fillStyle = lg;
        ctx.fillRect(s.x - w, gy - 560, w * 2, 560);
        ctx.fillStyle = rgba(s.color, 0.5 * fade);
        ellipse(ctx, s.x, gy + 3, w * 1.7, 15); ctx.fill();
        ctx.restore();
      }
    } else if (s.type === 'meteor') {
      const gy = groundY(s.x);
      const tl = s.t;
      if (tl > s.warn - 0.28 && tl < s.warn) {
        const k = clamp((tl - (s.warn - 0.28)) / 0.28, 0, 1);
        const my = lerp(gy - 560, gy - 10, k * k);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(s.x, my, 2, s.x, my, s.r * 1.9);
        g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.4, rgba(s.color, 0.85)); g.addColorStop(1, rgba(s.color, 0));
        ctx.fillStyle = g; circle(ctx, s.x, my, s.r * 1.9); ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.fillStyle = s.color; ctx.strokeStyle = '#160f22'; ctx.lineWidth = 2.4;
        poly(ctx, [[s.x - s.r * 0.55, my], [s.x - s.r * 0.2, my - s.r * 0.55], [s.x + s.r * 0.4, my - s.r * 0.42], [s.x + s.r * 0.55, my + s.r * 0.1], [s.x + s.r * 0.1, my + s.r * 0.55], [s.x - s.r * 0.42, my + s.r * 0.4]]);
        ctx.fill(); ctx.stroke();
        ctx.restore();
      } else if (tl >= s.warn && tl <= s.warn + s.blast + 0.35) {
        const k = clamp((tl - s.warn) / (s.blast + 0.35), 0, 1);
        const rr2 = s.r * (0.7 + k * 1.25);
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(s.x, gy - 8, 3, s.x, gy - 8, rr2 * 1.7);
        g.addColorStop(0, `rgba(255,255,255,${(1 - k) * 0.95})`);
        g.addColorStop(0.35, rgba(s.color, (1 - k) * 0.8));
        g.addColorStop(1, rgba(s.color, 0));
        ctx.fillStyle = g; circle(ctx, s.x, gy - 8, rr2 * 1.7); ctx.fill();
        ctx.restore();
        ctx.save(); ctx.globalAlpha = 1 - k;
        ctx.strokeStyle = s.color; ctx.lineWidth = 5;
        ellipse(ctx, s.x, gy + 1, rr2, rr2 * 0.3); ctx.stroke();
        ctx.restore();
      }
    } else if (s.type === 'wave') {
      if (s.t >= s.warn) {
        const gy = groundY(s.x);
        const h = s.h;
        const born = clamp((s.t - s.warn) / 0.12, 0, 1);
        ctx.save();
        ctx.translate(s.x, gy);
        // mur d'énergie
        const wg = ctx.createLinearGradient(0, -h * (0.4 + 0.6 * born), 0, 0);
        wg.addColorStop(0, rgba(s.color, 0)); wg.addColorStop(0.45, rgba(s.color, 0.75)); wg.addColorStop(1, 'rgba(255,255,255,0.95)');
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.moveTo(-s.dir * 18, 2);
        ctx.quadraticCurveTo(s.dir * 26, -h * 1.2 * born, s.dir * 46, -h * 0.35 * born);
        ctx.quadraticCurveTo(s.dir * 26, -h * 0.2, s.dir * 26, 2);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = rgba(s.color, 0.9); ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-s.dir * 14, 2);
        ctx.quadraticCurveTo(s.dir * 24, -h * 1.2 * born, s.dir * 46, -h * 0.35 * born);
        ctx.stroke();
        ctx.fillStyle = rgba(s.color, 0.5);
        ellipse(ctx, s.dir * 10, 3, 42, 9); ctx.fill();
        ctx.restore();
      }
    } else if (s.type === 'sweep') {
      const gy = s.gy;
      if (s.t >= s.warn && s.t <= s.warn + s.active + 0.16) {
        const fade = s.t <= s.warn + s.active ? 1 : Math.max(0, 1 - (s.t - s.warn - s.active) / 0.16);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const wg = ctx.createLinearGradient(0, gy - 185, 0, gy);
        wg.addColorStop(0, rgba(s.color, 0));
        wg.addColorStop(0.4, rgba(s.color, 0.55 * fade));
        wg.addColorStop(1, `rgba(255,255,255,${0.92 * fade})`);
        ctx.fillStyle = wg;
        ctx.fillRect(s.x0, gy - 185, s.x1 - s.x0, 185);
        ctx.strokeStyle = `rgba(255,255,255,${0.9 * fade})`; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(s.x0, gy - 185); ctx.lineTo(s.x1, gy - 185); ctx.stroke();
        ctx.restore();
      }
    }
  }
}

export function drawGod(ctx, game, time) {
  game.godBattle.draw(ctx, game, time);
}
