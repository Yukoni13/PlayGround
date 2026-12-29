// Monstres, boss, projectiles et objets ramassables
import { MONSTERS, BOSSES, REGION_MONSTERS, GRAVITY, boundsAt } from './config.js';
import { clamp, lerp, groundY, regionIndexAt } from './world.js';
import { Ragdoll, rigTypeFor, solveJoint, R, rigBodyHit } from './ragdoll.js';

const PROJ_SPEED = { seed: 330, ice: 390, fire: 360, rock: 400, light: 380, wind: 370 };

export class Enemy {
  static _uid = 0;
  constructor(kind, x, level = 1, opts = {}) {
    this.uid = ++Enemy._uid;
    this.kind = kind;
    this.boss = !!opts.boss;
    this.elite = !!opts.elite;
    this.level = this.boss ? 1 : level;
    const def = this.boss ? BOSSES[kind] : MONSTERS[kind];
    this.def = def;
    this.name = def.name;
    if (this.boss) {
      this.maxHp = def.hp; this.dmg = def.dmg;
      this.arena = opts.arena; this.weaponId = opts.weapon || null;
      this.active = false;
    } else {
      const eliteMul = this.elite ? 1.65 : 1;
      this.maxHp = Math.round(def.hp * (1 + (level - 1) * 0.17) * eliteMul);
      this.dmg = def.dmg * (1 + (level - 1) * 0.1) * (this.elite ? 1.25 : 1);
      this.aggro = false;
      this.eliteName = this.elite ? 'Élite ' : '';
    }
    this.hp = this.maxHp;
    this.w = def.w * (this.elite && !this.boss ? 1.18 : 1);
    this.h = def.h * (this.elite && !this.boss ? 1.18 : 1);
    this.hitR = this.w * (this.boss ? 0.4 : 0.46);
    this.fly = !!def.flying;
    this.hover = this.boss ? (kind === 'god_king' ? 100 : 125) : (this.kind === 'harpy' ? 105 : 125);
    this.homeX = x;
    this.x = x;
    this.y = this.fly ? groundY(x) - this.hover : groundY(x);
    this.vx = 0; this.vy = 0;
    this.onGround = !this.fly;
    this.facing = -1;
    this.state = this.boss ? 'chase' : 'idle';
    this.t = 0; this.stateT = 0; this.moveT = 0; this.moveCd = 1.2 + Math.random() * 0.9;
    this.cooldown = 0.6 + Math.random() * 0.8;
    this.attackCd = 0; this.contactCd = 0; this.hitDone = false;
    this.slowT = 0; this.burnT = 0; this.burnDps = 0; this.burnAcc = 0;
    this.flash = 0; this.aggroT = 0; this.dead = false;
    this.phase = 1; this.curMove = null; this.attackDir = 1; this.summoned = false;
    this.diveVx = 0; this.diveVy = 0; this.seed = Math.random() * 10;
    this.hitY = this.y - this.h * 0.55;

    // Corps ragdoll (PBD) : chaque monstre, gardien et invocation possède son squelette physique.
    this.rigType = rigTypeFor(kind);
    this.rig = new Ragdoll(this.rigType, x, this.y, this.facing, this.w, this.h, { boss: this.boss, fly: this.fly });
    this.rigPhase = this.seed;
    this.rigStun = 0;
    this.lastHitDir = 1;
    this.corpse = false; this.deathT = 0;
    this.corpseDur = this.boss ? 3.6 : 2.3;
  }
  syncHit() { this.hitY = this.y - this.h * 0.55; }
  // Hitbox corporelle : le corps ragdoll simulé (et non un simple cercle).
  bodyHit(x, y, extra = 0) {
    return this.rig ? rigBodyHit(this.rig, x, y, extra) : Math.hypot(x - this.x, y - this.hitY) < this.hitR + extra;
  }

  applySlow(sec) { this.slowT = Math.max(this.slowT, sec * (this.boss ? 0.35 : 1)); }
  applyBurn(dps, sec) { this.burnDps = Math.max(this.burnDps, dps * (this.boss ? 0.5 : 1)); this.burnT = Math.max(this.burnT, sec); }

  takeHit(dmg, dirX, kb, game) {
    if (this.dead) return;
    this.hp -= dmg;
    this.flash = 0.12;
    if (!this.boss) this.aggro = true;
    const mass = this.boss ? (this.kind === 'god_king' ? 9 : 7) : this.elite ? 1.9 : Math.max(0.75, this.maxHp / 48);
    const k = kb / mass;
    const damp = this.boss && (this.state === 'windup' || this.state === 'attack') ? 0.25 : 1;
    this.vx += dirX * k * damp * (this.fly ? 1.25 : 1);
    if (!this.boss && !this.fly && kb > 320 && this.onGround) { this.vy = -190; this.onGround = false; }
    // Le choc déforme le ragdoll : les membres et le torse encaissent le coup.
    if (this.rig) {
      this.lastHitDir = dirX;
      this.rigStun = Math.max(this.rigStun, this.boss ? 0.12 : 0.22);
      const f = clamp(k * (this.boss ? 0.075 : 0.085), 3, this.boss ? 20 : 36);
      this.rig.kick(dirX, f * damp, this.boss ? 0.15 : 0.55);
      if (this.rigType === 'blob') this.rig.blast(this.rig.points[0].x, this.rig.points[0].y + 10, this.w * 1.2, 6);
    }
    if (this.boss && this.phase === 1 && this.hp > 0 && this.hp < this.maxHp * 0.5) {
      game.onBossEnrage(this);
    }
    if (this.hp <= 0) { this.hp = 0; game.killEnemy(this); }
  }

  update(dt, game) {
    if (this.dead) return;
    this.t += dt; this.stateT += dt;
    if (this.flash > 0) this.flash -= dt;
    if (this.slowT > 0) this.slowT -= dt;
    if (this.rigStun > 0) this.rigStun = Math.max(0, this.rigStun - dt);
    this.attackCd = Math.max(0, this.attackCd - dt);
    this.contactCd = Math.max(0, this.contactCd - dt);
    if (this.burnT > 0) {
      this.burnT -= dt;
      this.burnAcc += dt;
      if (this.burnAcc >= 0.5) {
        const d = this.burnDps * 0.5;
        this.burnAcc = 0;
        this.hp -= d;
        game.floatText(this.x + (Math.random() - 0.5) * 20, this.y - this.h - 10, `${Math.max(1, Math.round(d))}`, '#ff9a4a', 0.7, 13);
        if (this.hp <= 0) { this.hp = 0; game.killEnemy(this); return; }
      }
    }
    this.syncHit();
    if (this.boss) this.updateBoss(dt, game);
    else this.updateRegular(dt, game);
    this.syncHit();
    if (!this.dead) this.updateRig(dt, game);
  }

  // ─────────────────────────── Ragdoll de tous les personnages ───────────────────────────
  goLimp(dirX = null, force = null) {
    if (!this.rig) return;
    const dir = dirX ?? this.lastHitDir ?? (this.player && this.x < this.player.x ? 1 : -1);
    this.corpse = true; this.deathT = 0;
    this.rig.collapse();
    const f = force ?? (this.boss ? 26 : 30);
    this.rig.kick(dir, f, this.boss ? 0.7 : 1.15);
  }

  updateCorpse(dt) {
    this.deathT += dt;
    this.flash = 0;
    if (this.rig) {
      this.rig.step(dt, null, { limp: true, gravity: this.fly ? 1 : 1.05, damping: 0.986 });
      // le cadavre suit lentement son bassin pour rester dans le monde
      const p0 = this.rig.points[this.rigType === 'blob' ? R.CORE : R.PELVIS];
      if (p0) this.x = p0.x;
    }
  }

  updateRig(dt) {
    const rig = this.rig;
    if (!rig) return;
    const speed = Math.abs(this.vx) / Math.max(1, this.def.speed || 100);
    const moving = Math.abs(this.vx) > 10;
    if (moving) this.rigPhase += dt * (4.5 + 11 * Math.min(speed, 1.3));
    else this.rigPhase += dt * 1.2;

    let targets;
    let gravity = 1;
    if (this.rigType === 'blob') { targets = this._blobTargets(); gravity = 0.55; }
    else if (this.rigType === 'quadruped') targets = this._quadTargets();
    else if (this.rigType === 'wyvern') { targets = this._wyvernTargets(); gravity = 0.42; }
    else { targets = this._bipedTargets(); gravity = this.fly ? 0.55 : 1; }

    if (this.rigStun > 0) {
      for (const t of targets) if (t) t.f *= 0.3;
    }
    rig.step(dt, targets, { gravity, damping: this.fly ? 0.972 : 0.962 });
  }

  _bipedTargets() {
    const rig = this.rig, f = this.facing, h = this.h, w = this.w, t = this.t, phase = this.rigPhase;
    const speedN = Math.min(1.3, Math.abs(this.vx) / Math.max(1, this.def.speed || 100));
    const fly = this.fly;
    const kind = this.kind, boss = this.boss;
    const wraith = kind === 'snow_wraith' || kind === 'dune_wraith';
    const harpy = kind === 'harpy';
    const windup = this.state === 'windup';
    const attack = this.state === 'attack' || this.state === 'dive';
    const bob = fly ? Math.sin(t * 2.2 + this.seed) * Math.min(9, h * 0.06)
      : (Math.abs(this.vx) > 12 ? Math.abs(Math.sin(phase * 2)) * 1.8 : Math.sin(t * 2 + this.seed) * 1.3);
    const leanX = f * (h * 0.02 + speedN * h * 0.035) + (windup ? -f * h * 0.04 : attack ? f * h * 0.05 : 0);
    const px = this.x - f * h * 0.01;
    const py = this.y - h * 0.44 + bob;
    const cx = px + leanX;
    const cy = this.y - h * 0.72 + bob * 0.65 - (windup ? h * 0.015 : 0);
    const hx = cx + f * h * 0.03 + (this.boss ? 0 : f * h * 0.015) + Math.sin(t * 1.7 + this.seed) * h * 0.012;
    const hy = this.y - h * 0.95 + bob * 0.8;

    // Jambes
    const lU = rig.meta.legU, lF = rig.meta.legF;
    let flx, fly2, frx, fry;
    if (!fly) {
      if (speedN > 0.06) {
        const stride = h * (0.035 + 0.085 * speedN);
        const lift = h * 0.09 * Math.min(1, speedN * 1.2);
        const cL = Math.cos(phase), cR = Math.cos(phase + Math.PI);
        flx = this.x + f * stride * cL; frx = this.x + f * stride * cR;
        fly2 = groundY(flx) - 1.5 - Math.max(0, Math.sin(phase)) * lift;
        fry = groundY(frx) - 1.5 - Math.max(0, Math.sin(phase + Math.PI)) * lift;
      } else {
        flx = this.x - f * h * 0.025; frx = this.x + f * h * 0.045;
        fly2 = groundY(flx) - 1.5; fry = groundY(frx) - 1.5;
      }
    } else if (wraith) {
      const sw = Math.sin(t * 2 + this.seed) * h * 0.05;
      flx = px - f * h * 0.09 + sw; frx = px + f * h * 0.07 + sw;
      fly2 = this.y - h * 0.12 + Math.sin(t * 2.4 + 1) * h * 0.03;
      fry = this.y - h * 0.08 + Math.cos(t * 2.1) * h * 0.03;
    } else if (harpy) {
      flx = px - f * h * 0.07; frx = px + f * h * 0.04;
      fly2 = this.y - h * 0.10 + Math.sin(t * 3) * 2;
      fry = this.y - h * 0.06 + Math.cos(t * 3) * 2;
    } else {
      flx = px - f * h * 0.06; frx = px + f * h * 0.06;
      fly2 = this.y - h * 0.08; fry = this.y - h * 0.05;
    }
    const kL = solveJoint(px, py, flx, fly2, lU, lF, f, 1);
    const kR = solveJoint(px, py, frx, fry, lU, lF, f, 1);

    // Bras / ailes
    const sL = { x: cx - f * h * 0.05, y: cy + h * 0.025 };
    const sR = { x: cx + f * h * 0.05, y: cy + h * 0.025 };
    let hlx, hly, hrx, hry, prefLx = -f, prefRx = f;
    if (harpy) {
      const flap = Math.sin(t * 11 + this.seed) * 0.55;
      hlx = cx - f * h * 0.34; hly = cy - h * 0.44 + flap * h * 0.18;
      hrx = cx + f * h * 0.18; hry = cy - h * 0.72 + flap * h * 0.30;
      prefLx = -f; prefRx = f;
    } else if (wraith) {
      const sw = Math.sin(t * 2.3 + this.seed) * h * 0.05;
      if (windup) {
        hlx = cx - f * h * 0.10; hly = cy - h * 0.18 + sw;
        hrx = cx + f * h * 0.20; hry = cy - h * 0.22 + sw;
      } else if (attack) {
        hlx = cx - f * h * 0.12; hly = cy + h * 0.05;
        hrx = cx + f * h * 0.42; hry = cy + h * 0.02;
      } else {
        hlx = cx - f * h * 0.06 + sw; hly = cy + h * 0.17;
        hrx = cx + f * h * 0.30; hry = cy + h * 0.10 + sw * 0.5;
      }
    } else if (boss) {
      const mv = this.curMove;
      if (windup) {
        if (mv === 'charge') {
          hlx = cx - f * h * 0.24; hly = cy + h * 0.22;
          hrx = cx + f * h * 0.14; hry = cy + h * 0.26;
        } else if (mv === 'fan') {
          hlx = cx - f * h * 0.14; hly = cy - h * 0.32;
          hrx = cx + f * h * 0.26; hry = cy - h * 0.36;
        } else { // slam
          hlx = cx - f * h * 0.12; hly = cy - h * 0.52;
          hrx = cx + f * h * 0.20; hry = cy - h * 0.56;
        }
      } else if (attack) {
        if (mv === 'charge') {
          hlx = cx - f * h * 0.30; hly = cy + h * 0.12;
          hrx = cx + f * h * 0.34; hry = cy + h * 0.10;
        } else { // slam / fan: bras vers l'avant et le bas
          hlx = cx + f * h * 0.10; hly = cy + h * 0.26;
          hrx = cx + f * h * 0.42; hry = cy + h * 0.30;
        }
      } else {
        hlx = cx - f * h * 0.10 + f * Math.sin(phase) * h * 0.07 * speedN;
        hly = cy + h * 0.23 + Math.cos(phase) * h * 0.035 * speedN;
        hrx = cx + f * h * 0.20 - f * Math.sin(phase) * h * 0.07 * speedN;
        hry = cy + h * 0.23 - Math.cos(phase) * h * 0.035 * speedN;
      }
    } else if (windup) {
      if (this.def.ai === 'ranged') {
        hlx = cx - f * h * 0.10; hly = cy + h * 0.08;
        hrx = cx + f * h * 0.34; hry = cy - h * 0.12;
      } else {
        hlx = cx - f * h * 0.14; hly = cy + h * 0.08;
        hrx = cx + f * h * 0.10; hry = cy - h * 0.36;
      }
    } else if (attack) {
      if (this.def.ai === 'heavy') {
        hlx = cx + f * h * 0.26; hly = cy + h * 0.30;
        hrx = cx + f * h * 0.42; hry = cy + h * 0.28;
      } else {
        hlx = cx - f * h * 0.16; hly = cy + h * 0.16;
        hrx = cx + f * h * 0.40; hry = cy + h * 0.06;
      }
    } else {
      const sw = Math.sin(phase) * h * 0.11 * speedN;
      hlx = cx - f * h * 0.12 - f * sw; hly = cy + h * 0.20 + Math.cos(phase) * h * 0.02 * speedN;
      hrx = cx + f * h * 0.12 + f * sw; hry = cy + h * 0.20 - Math.cos(phase) * h * 0.02 * speedN;
    }
    const armU = rig.meta.armU, armF = rig.meta.armF;
    const eL = solveJoint(sL.x, sL.y, hlx, hly, armU, armF, prefLx, 1);
    const eR = solveJoint(sR.x, sR.y, hrx, hry, armU, armF, prefRx, 1);

    const T = new Array(rig.points.length);
    T[R.PELVIS] = { x: px, y: py, f: 0.48 };
    T[R.CHEST] = { x: cx, y: cy, f: 0.43 };
    T[R.HEAD] = { x: hx, y: hy, f: 0.40 };
    T[R.ELBOW_L] = { x: eL.x, y: eL.y, f: 0.40 };
    T[R.HAND_L] = { x: hlx, y: hly, f: 0.45 };
    T[R.ELBOW_R] = { x: eR.x, y: eR.y, f: 0.40 };
    T[R.HAND_R] = { x: hrx, y: hry, f: 0.45 };
    T[R.KNEE_L] = { x: kL.x, y: kL.y, f: 0.38 };
    T[R.FOOT_L] = { x: flx, y: fly2, f: 0.46 };
    T[R.KNEE_R] = { x: kR.x, y: kR.y, f: 0.38 };
    T[R.FOOT_R] = { x: frx, y: fry, f: 0.46 };
    return T;
  }

  _quadTargets() {
    const rig = this.rig, f = this.facing, w = this.w, h = this.h, t = this.t, phase = this.rigPhase;
    const kind = this.kind;
    const scorp = kind === 'sand_scorpion';
    const salam = kind === 'salamander';
    const speedN = Math.min(1.3, Math.abs(this.vx) / Math.max(1, this.def.speed || 100));
    const attack = this.state === 'attack' || this.state === 'dive';
    const windup = this.state === 'windup';
    const bob = Math.abs(this.vx) > 10 ? Math.abs(Math.sin(phase * 2)) * h * 0.035 : Math.sin(t * 2 + this.seed) * h * 0.025;
    const px = this.x - f * w * 0.24;
    const py = this.y - h * 0.60 + bob;
    const cx = this.x + f * w * 0.10;
    const cy = this.y - h * 0.60 + bob * 0.8 + (windup ? h * 0.05 : 0);
    const hx = this.x + f * w * 0.40 + (attack ? f * w * 0.06 : 0);
    const hy = this.y - (salam ? h * 0.62 : h * 0.78) + bob * 0.7 + (windup ? h * 0.08 : 0) + (attack ? h * 0.05 : 0);

    const stride = w * (0.05 + 0.08 * speedN);
    const lift = h * 0.10 * Math.min(1, speedN * 1.3);
    const legU = rig.meta.legU, legF = rig.meta.legF;
    // Pattes avant (ou pinces du scorpion)
    const fOffs = [-Math.PI * 0.5, Math.PI * 0.5];
    const flx = scorp ? cx + f * w * 0.26 : this.x + f * w * 0.12 + f * stride * Math.cos(phase) * Math.min(1, speedN * 2);
    const flYtarget = scorp ? cy - h * (0.08 + 0.06 * Math.sin(t * 5)) : groundY(flx) - 1.5 - Math.max(0, Math.sin(phase)) * lift;
    const frx = scorp ? cx + f * w * 0.30 : this.x + f * w * 0.17 + f * stride * Math.cos(phase + Math.PI) * Math.min(1, speedN * 2);
    const frYtarget = scorp ? cy - h * (0.02 + 0.06 * Math.cos(t * 5)) : groundY(frx) - 1.5 - Math.max(0, Math.sin(phase + Math.PI)) * lift;
    const rlx = this.x - f * w * 0.26 + f * stride * Math.cos(phase + Math.PI) * Math.min(1, speedN * 2);
    const rly = groundY(rlx) - 1.5 - Math.max(0, Math.sin(phase + Math.PI)) * lift;
    const rrx = this.x - f * w * 0.19 + f * stride * Math.cos(phase) * Math.min(1, speedN * 2);
    const rry = groundY(rrx) - 1.5 - Math.max(0, Math.sin(phase)) * lift;

    const flE = solveJoint(cx, cy, flx, flYtarget, legU, legF, f, 1);
    const frE = solveJoint(cx, cy, frx, frYtarget, legU, legF, f, 1);
    const rlE = solveJoint(px, py, rlx, rly, legU, legF, -f, 1);
    const rrE = solveJoint(px, py, rrx, rry, legU, legF, -f, 1);

    // Queue : ondulation physique ; le scorpion l'enroule au-dessus du dos.
    const tail = [];
    for (let i = 0; i < 4; i++) {
      let tx, ty;
      if (scorp) {
        const ang = -0.9 - i * 0.55 + Math.sin(t * 3 + this.seed) * 0.12;
        const rad = w * (0.28 + i * 0.16);
        tx = px + f * Math.cos(ang + Math.PI) * rad * 0.75 + f * w * 0.12;
        ty = py - Math.sin(ang + Math.PI) * rad * 0.9 - h * 0.12;
        if (windup || attack) ty -= h * 0.15;
      } else if (salam) {
        tx = px - f * w * (0.12 + i * 0.11);
        ty = py + h * 0.04 + Math.sin(t * 4 - i * 0.8 + this.seed) * h * 0.12;
      } else {
        tx = px - f * w * (0.11 + i * 0.095);
        ty = py - h * (0.06 + i * 0.045) + Math.sin(t * 3.2 - i * 0.7 + this.seed) * h * 0.08;
      }
      tail.push({ x: tx, y: ty, f: 0.34 + i * 0.03 });
    }

    const T = new Array(rig.points.length);
    T[R.PELVIS] = { x: px, y: py, f: 0.48 };
    T[R.CHEST] = { x: cx, y: cy, f: 0.46 };
    T[R.HEAD] = { x: hx, y: hy, f: 0.42 };
    T[R.ELBOW_L] = { x: flE.x, y: flE.y, f: 0.42 };
    T[R.HAND_L] = { x: flx, y: flYtarget, f: 0.46 };
    T[R.ELBOW_R] = { x: frE.x, y: frE.y, f: 0.42 };
    T[R.HAND_R] = { x: frx, y: frYtarget, f: 0.46 };
    T[R.KNEE_L] = { x: rlE.x, y: rlE.y, f: 0.42 };
    T[R.FOOT_L] = { x: rlx, y: rly, f: 0.46 };
    T[R.KNEE_R] = { x: rrE.x, y: rrE.y, f: 0.42 };
    T[R.FOOT_R] = { x: rrx, y: rry, f: 0.46 };
    T[R.TAIL1] = tail[0]; T[R.TAIL2] = tail[1]; T[R.TAIL3] = tail[2]; T[R.TAIL4] = tail[3];
    return T;
  }

  _blobTargets() {
    const rig = this.rig, w = this.w, h = this.h, t = this.t, f = this.facing;
    const speedN = Math.min(1.25, Math.abs(this.vx) / Math.max(1, this.def.speed || 70));
    const squash = this.onGround ? 1 + Math.sin(t * 7 + this.seed) * 0.055 : 1.12;
    const stretch = 1 + clamp(Math.abs(this.vy) / 900, 0, 0.25);
    const rx = w * 0.45 / Math.sqrt(stretch) * (this.onGround ? 1 / Math.sqrt(squash) : 1);
    const ry = h * 0.43 * stretch * squash;
    const cx = this.x - f * clamp(this.vx * 0.018, -w * 0.16, w * 0.16);
    const cy = this.y - ry - 1;
    const T = new Array(rig.points.length);
    T[R.CORE] = { x: cx, y: cy, f: 0.46 };
    const count = 8;
    for (let i = 0; i < count; i++) {
      const a = -Math.PI / 2 + (i / count) * Math.PI * 2;
      T[i + 1] = { x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry, f: 0.32 + 0.08 * Math.sin(t * 6 + i) };
    }
    return T;
  }

  _wyvernTargets() {
    const rig = this.rig, f = this.facing, w = this.w, h = this.h, t = this.t;
    const speedN = Math.min(1.2, Math.abs(this.vx) / Math.max(1, this.def.speed || 160));
    const windup = this.state === 'windup', attack = this.state === 'attack' || this.state === 'dive';
    const bob = Math.sin(t * 2 + this.seed) * h * 0.06;
    const flap = Math.sin(t * 4.2 + this.seed) * 0.5;
    const px = this.x - f * w * 0.14;
    const py = this.y - h * 0.48 + bob;
    const cx = this.x + f * w * 0.06;
    const cy = this.y - h * 0.52 + bob * 0.8;
    const hx = this.x + f * w * 0.34 + (attack ? f * w * 0.10 : 0);
    const hy = this.y - h * 0.80 + bob * 0.6 + (windup ? h * 0.08 : 0) + (attack ? h * 0.08 : 0);
    const windBack = windup || attack;
    const wlE = { x: cx - f * w * (windBack ? 0.08 : 0.02), y: cy - h * (0.22 + (windBack ? 0.10 : 0) + flap * 0.06), f: 0.40 };
    const wlT = { x: cx - f * w * (windBack ? 0.30 : 0.18), y: cy - h * (windBack ? 0.74 : 0.60) - flap * h * 0.24, f: 0.42 };
    const wrE = { x: cx + f * w * 0.02, y: cy - h * (0.24 + (windBack ? 0.10 : 0) + flap * 0.06), f: 0.40 };
    const wrT = { x: cx + f * w * (windBack ? 0.12 : 0.02), y: cy - h * (windBack ? 0.82 : 0.68) - flap * h * 0.28, f: 0.42 };
    // Pattes repliées ; tendues vers l'avant pendant le piqué
    const legU = rig.meta.legU, legF = rig.meta.legF;
    const lkx = px - f * w * (attack ? -0.02 : 0.06), lky = py + h * 0.22;
    const lfx = px - f * w * (attack ? -0.10 : 0.12), lfy = py + h * (attack ? 0.42 : 0.32);
    const rkx = px + f * w * 0.02, rky = py + h * 0.22;
    const rfx = px + f * w * (attack ? 0.04 : 0.06), rfy = py + h * (attack ? 0.40 : 0.3);
    const lE = solveJoint(px, py, lfx, lfy, legU, legF, -f, 1);
    const rE = solveJoint(px, py, rfx, rfy, legU, legF, f, 1);
    const tail = [];
    for (let i = 0; i < 4; i++) {
      tail.push({
        x: px - f * w * (0.14 + i * 0.13) + Math.sin(t * 2.6 - i * 0.6) * w * 0.04,
        y: py + h * (0.02 + i * 0.015) + Math.sin(t * 2.4 - i * 0.55 + 1) * h * 0.10,
        f: 0.36,
      });
    }
    const T = new Array(rig.points.length);
    T[R.PELVIS] = { x: px, y: py, f: 0.46 };
    T[R.CHEST] = { x: cx, y: cy, f: 0.44 };
    T[R.HEAD] = { x: hx, y: hy, f: 0.42 };
    T[R.ELBOW_L] = wlE; T[R.HAND_L] = wlT;
    T[R.ELBOW_R] = wrE; T[R.HAND_R] = wrT;
    T[R.KNEE_L] = { x: lE.x, y: lE.y, f: 0.38 };
    T[R.FOOT_L] = { x: lfx, y: lfy, f: 0.42 };
    T[R.KNEE_R] = { x: rE.x, y: rE.y, f: 0.38 };
    T[R.FOOT_R] = { x: rfx, y: rfy, f: 0.42 };
    T[R.TAIL1] = tail[0]; T[R.TAIL2] = tail[1]; T[R.TAIL3] = tail[2]; T[R.TAIL4] = tail[3];
    return T;
  }

  // ─────────────────────────── IA normale ───────────────────────────
  updateRegular(dt, game) {
    const p = game.player, def = this.def;
    const dx = p.x - this.x, adx = Math.abs(dx);
    const pcy = p.y - 55, mcy = this.y - this.h * 0.55;
    const dcy = pcy - mcy;
    const dir = dx >= 0 ? 1 : -1;

    if (!this.aggro) {
      // errance / repos
      if (adx < def.aggro && Math.abs(dcy) < 420 && Math.abs(p.x - this.homeX) < def.aggro + 200) {
        this.aggro = true; this.state = 'chase'; this.facing = dir;
      } else {
        this.idleWander(dt, game);
        return;
      }
    } else if (!this.boss && adx > 1500) {
      this.aggro = false; this.state = 'idle'; this.vx = 0;
      return;
    }
    this.facing = dir;
    const slowF = this.slowT > 0 ? 0.45 : 1;
    const ai = def.ai;

    if (ai === 'hopper') {
      if (!this.fly) {
        if (this.onGround) {
          this.vx *= Math.pow(0.02, dt);
          if (this.cooldown <= 0) {
            this.cooldown = 0.85 + Math.random() * 0.45;
            this.vy = -370; this.vx = dir * 190 * slowF; this.onGround = false;
          }
        }
        // contact
        if (adx < this.w * 0.5 + 26 && Math.abs(dcy) < 52 && this.contactCd <= 0) {
          this.contactCd = 0.95;
          if (p.takeDamage(this.dmg, dir, game, def.name)) game.audio.play('hit');
        }
      }
      this.cooldown = Math.max(0, this.cooldown - dt * slowF);
      this.integrateGround(dt, game);
      return;
    }

    if (ai === 'ranged' || (ai === 'flyer' && false)) {
      // distance de tir
      let want = 0;
      if (adx > 380) want = dir; else if (adx < 175) want = -dir;
      this.vx = lerp(this.vx, want * def.speed * slowF, 0.08);
      this.x += this.vx * dt;
      this.constrainMeleeArena(game);
      if (this.fly) {
        const targetY = groundY(this.x) - this.hover + Math.sin(this.t * 2.2 + this.seed) * 10;
        this.y = lerp(this.y, targetY, 0.06);
      } else {
        this.y = groundY(this.x);
        if (Math.abs(dcy) > 360) this.vx = lerp(this.vx, dir * def.speed * slowF, 0.06);
      }
      this.cooldown -= dt * slowF;
      if (this.state === 'windup') {
        this.stateT += 0; // déjà compté
        if (this.t - this.stateStart > 0.42) {
          this.shootAtPlayer(game);
          this.state = 'chase'; this.cooldown = (def.shootCd || 2) + Math.random() * 0.5;
        }
      } else if (this.cooldown <= 0 && adx < 640 && Math.abs(dcy) < 320) {
        this.state = 'windup'; this.stateStart = this.t;
        this.cooldown = 0.45;
      }
      return;
    }

    if (ai === 'flyer') {
      this.cooldown = Math.max(0, this.cooldown - dt * slowF);
      if (this.state === 'windup') {
        // monte avant de plonger
        this.y = lerp(this.y, groundY(this.x) - this.hover - 40, 0.12);
        this.vx = lerp(this.vx, 0, 0.2);
        if (this.t - this.stateStart > 0.34) {
          const d = Math.hypot(p.x - this.x, pcy - mcy) || 1;
          this.diveVx = ((p.x - this.x) / d) * 520 * slowF;
          this.diveVy = ((pcy - mcy) / d) * 520 * slowF;
          this.state = 'dive'; this.stateStart = this.t; this.hitDone = false;
        }
      } else if (this.state === 'dive') {
        this.x += this.diveVx * dt; this.y += this.diveVy * dt;
        if (!this.hitDone && Math.hypot(p.x - this.x, pcy - (this.y - this.h * 0.5)) < this.hitR + 30) {
          this.hitDone = true;
          if (p.takeDamage(this.dmg, Math.sign(this.diveVx) || dir, game, def.name)) game.audio.play('hit');
        }
        const gy = groundY(this.x) - this.h * 0.3;
        if (this.y > gy) this.y = gy;
        if (this.t - this.stateStart > 0.42) { this.state = 'chase'; this.cooldown = 1.25 + Math.random() * 0.5; this.vx = 0; this.vy = 0; }
      } else {
        const desiredX = p.x - dir * 70;
        this.vx = lerp(this.vx, clamp((desiredX - this.x) * 3, -def.speed, def.speed) * slowF, 0.08);
        this.x += this.vx * dt;
        const targetY = groundY(this.x) - this.hover + Math.sin(this.t * 2.4 + this.seed) * 12;
        this.y = lerp(this.y, targetY, 0.05);
        if (this.cooldown <= 0 && adx < 260 && Math.abs(dcy) < 220) {
          this.state = 'windup'; this.stateStart = this.t; this.cooldown = 1.5;
        }
      }
      this.x = clamp(this.x, 60, 63900);
      return;
    }

    // chaser / heavy
    const heavy = ai === 'heavy';
    this.cooldown -= dt * slowF;
    if (this.state === 'windup') {
      this.vx = lerp(this.vx, 0, 0.2);
      if (this.t - this.stateStart > (heavy ? 0.58 : 0.3)) {
        this.state = 'attack'; this.stateStart = this.t; this.hitDone = false;
        this.vx = dir * (heavy ? 200 : 330) * slowF;
        if (heavy) {
          const cx = this.x + dir * 34;
          game.emitShock(cx, this.y, 96, def.color2);
          game.shake(6);
          if (Math.abs(p.x - cx) < 100 && Math.abs((p.y - 55) - (this.y - 40)) < 120) {
            if (p.takeDamage(this.dmg, dir, game, def.name)) game.audio.play('heavy');
          }
          if (def.burnHit) p.burnT = 2;
        }
      }
    } else if (this.state === 'attack') {
      if (!this.hitDone && !heavy) {
        const ext = def.reach + 30 + (this.elite ? 8 : 0);
        if (Math.abs(p.x - this.x) < ext && Math.abs(dcy) < 72) {
          this.hitDone = true;
          if (p.takeDamage(this.dmg, dir, game, def.name)) game.audio.play('hit');
        }
      }
      if (this.t - this.stateStart > 0.22) {
        this.state = 'recover'; this.stateStart = this.t;
        this.cooldown = (heavy ? 1.25 : 0.8) + Math.random() * 0.45;
      }
    } else {
      // approche
      const range = heavy ? 46 : 30;
      let want = 0;
      if (adx > range) want = dir;
      this.vx = lerp(this.vx, want * def.speed * slowF, 0.1);
      if (this.state === 'recover' && this.t - this.stateStart > 0.22) this.state = 'chase';
      if (this.cooldown <= 0 && adx < def.reach + 14 && Math.abs(dcy) < 78) {
        this.state = 'windup'; this.stateStart = this.t;
      }
    }
    this.x += this.vx * dt;
    this.integrateGround(dt, game);
  }

  idleWander(dt, game) {
    const def = this.def;
    if (this.fly) {
      const targetY = groundY(this.x) - this.hover + Math.sin(this.t * 1.6 + this.seed) * 10;
      this.y = lerp(this.y, targetY, 0.05);
      const targetX = this.homeX + Math.sin(this.t * 0.6 + this.seed) * 34;
      this.vx = lerp(this.vx, clamp((targetX - this.x) * 1.5, -def.speed * 0.5, def.speed * 0.5), 0.05);
      this.x += this.vx * dt;
      this.facing = Math.sin(this.t * 0.6 + this.seed) >= 0 ? 1 : -1;
    } else if (def.ai === 'hopper' && this.onGround && this.cooldown <= 0) {
      this.cooldown = 1.6 + Math.random() * 1.4;
      this.vy = -260; this.vx = (Math.random() < 0.5 ? -1 : 1) * 70; this.onGround = false;
    } else {
      this.vx *= Math.pow(0.01, dt);
      this.x += this.vx * dt;
      this.integrateGround(dt, game);
    }
  }

  integrateGround(dt, game) {
    if (this.fly) return;
    if (!this.onGround) {
      this.vy += GRAVITY * dt;
      this.y += this.vy * dt;
      const gy = groundY(this.x);
      if (this.y >= gy) { this.y = gy; this.vy = 0; this.onGround = true; }
    } else {
      this.y = groundY(this.x);
    }
    const b = boundsAt(this.x);
    this.x = clamp(this.x, b.minX + 14, b.maxX - 14);
  }

  constrainMeleeArena(game) {
    const b = boundsAt(this.x);
    let minX = b.minX + 14, maxX = b.maxX - 14;
    const ar = game.arenaAtX && game.arenaAtX(this.x);
    if (ar) { minX = ar.x - ar.hw + 70; maxX = ar.x + ar.hw - 70; }
    this.x = clamp(this.x, minX, maxX);
  }

  shootAtPlayer(game) {
    const p = game.player, def = this.def;
    const kind = def.projectile || 'wind';
    const sx = this.x + this.facing * this.w * 0.35;
    const sy = this.y - this.h * 0.68;
    const tx = p.x, ty = p.y - 58;
    const d = Math.hypot(tx - sx, ty - sy) || 1;
    const spd = PROJ_SPEED[kind] || 360;
    const g = kind === 'rock' ? 420 : 0;
    game.spawnProjectile(kind, sx, sy, ((tx - sx) / d) * spd, ((ty - sy) / d) * spd, this.dmg * 0.85, g, this);
    game.audio.play('shoot');
    game.burst(sx, sy, def.color, 6, 70, 0.25);
  }

  // ─────────────────────────── BOSS ───────────────────────────
  updateBoss(dt, game) {
    const p = game.player, def = this.def, a = this.arena;
    const dx = p.x - this.x, adx = Math.abs(dx);
    const dir = dx >= 0 ? 1 : -1;
    const pcy = p.y - 55, mcy = this.y - this.h * 0.55;

    if (!this.active) {
      this.facing = dir;
      this.vx = 0;
      if (this.fly) this.y = lerp(this.y, groundY(this.x) - this.hover, 0.1);
      return;
    }
    this.facing = dir;
    const enraged = this.hp < this.maxHp * 0.5;
    this.phase = enraged ? 2 : 1;
    this.moveCd -= dt * (enraged ? 1.28 : 1);
    const slowF = this.slowT > 0 ? 0.55 : 1;
    const speed = def.speed * (enraged ? 1.22 : 1) * slowF;
    const cx = this.x, cy = this.y - this.h * 0.55;
    const touch = (rad, mult = 1) => {
      if (this.contactCd > 0) return;
      if (Math.hypot(p.x - cx, p.y - 55 - cy) < rad + 26) {
        this.contactCd = 0.7;
        if (p.takeDamage(this.dmg * mult, Math.sign(p.x - this.x) || dir, game, def.name)) game.audio.play('hit');
      }
    };

    switch (this.state) {
      case 'chase': {
        const desired = this.fly ? (this.kind === 'god_king' ? 230 : 210) : 150;
        if (adx > desired) this.vx = lerp(this.vx, dir * speed, 0.07);
        else this.vx = lerp(this.vx, 0, 0.12);
        if (this.moveCd <= 0) this.chooseBossMove(adx, game);
        break;
      }
      case 'windup': {
        this.vx = lerp(this.vx, 0, 0.18);
        if (this.curMove === 'charge' || this.curMove === 'dive') this.vx = lerp(this.vx, dir * speed * 0.25, 0.08);
        this.moveT -= dt;
        if (this.moveT <= 0) this.executeBossMove(dir, game, dx, enraged);
        break;
      }
      case 'attack': {
        this.moveT -= dt;
        if (this.curMove === 'charge') {
          this.vx = this.attackDir * speed * 3.5;
          touch(this.hitR + 6, 1);
          if (this.contactCd <= 0 && Math.random() < dt * 16) game.burst(this.x, this.y - 10, def.accent, 3, 120, 0.4);
          if (this.moveT <= 0) this.endBossMove(enraged);
        } else if (this.curMove === 'dive') {
          this.vx = this.diveVx; this.vy = this.diveVy;
          touch(this.hitR + 4, 1);
          if (this.moveT <= 0) this.endBossMove(enraged);
        } else {
          if (this.moveT <= 0) this.endBossMove(enraged);
        }
        break;
      }
      case 'recover': {
        this.moveT -= dt;
        this.vx = lerp(this.vx, 0, 0.15);
        if (this.moveT <= 0) { this.state = 'chase'; this.curMove = null; }
        break;
      }
      default: this.state = 'chase';
    }

    // Physique
    this.x += this.vx * dt;
    const minX = a.x - a.hw + 90, maxX = a.x + a.hw - 90;
    if (this.x < minX) { this.x = minX; this.vx = Math.abs(this.vx) * 0.2; if (this.state === 'attack' && this.curMove === 'charge') this.moveT = Math.min(this.moveT, 0.05); }
    if (this.x > maxX) { this.x = maxX; this.vx = -Math.abs(this.vx) * 0.2; if (this.state === 'attack' && this.curMove === 'charge') this.moveT = Math.min(this.moveT, 0.05); }

    const gy = groundY(this.x);
    if (this.fly) {
      if (this.state === 'attack' && this.curMove === 'dive') {
        this.y += this.vy * dt;
        if (this.y > gy - 30) { this.y = gy - 30; this.vy = 0; }
      } else {
        const targetY = gy - this.hover + Math.sin(this.t * 2 + this.seed) * 10;
        this.y = lerp(this.y, targetY, 0.08);
      }
    } else {
      this.y = gy;
    }
    this.syncHit();
  }

  chooseBossMove(adx, game) {
    const k = this.kind;
    let pool;
    if (k === 'treant') pool = adx < 240 ? ['slam', 'fan', 'slam'] : ['fan', 'charge', 'fan'];
    else if (k === 'ice_colossus') pool = adx < 240 ? ['slam', 'slam', 'fan'] : ['charge', 'fan', 'charge'];
    else if (k === 'ash_dragon') pool = adx < 280 ? ['slam', 'dive', 'dive'] : ['fan', 'dive', 'fan'];
    else if (k === 'mountain_titan') pool = adx < 260 ? ['slam', 'slam', 'fan'] : ['fan', 'charge', 'fan'];
    else pool = adx < 230 ? ['slam', 'teleport', 'fan'] : ['fan', 'teleport', 'charge', 'fan'];
    if (this.phase === 2 && !this.summoned && k === 'god_king') pool = ['summon', ...pool];
    this.curMove = pool[Math.floor(Math.random() * pool.length)];
    const windups = { slam: 0.62, fan: 0.46, charge: 0.52, dive: 0.42, teleport: 0.34, summon: 0.6 };
    this.moveT = windups[this.curMove] * (this.phase === 2 ? 0.82 : 1);
    this.state = 'windup';
    this.attackDir = (game.player.x >= this.x) ? 1 : -1;
  }

  endBossMove(enraged) {
    this.state = 'recover';
    this.moveT = 0.32;
    this.vx *= 0.2;
    if (this.curMove === 'fan') this.moveCd = 1.15;
    else if (this.curMove === 'charge') this.moveCd = 1.25;
    else if (this.curMove === 'teleport') this.moveCd = 1.0;
    else this.moveCd = 1.45;
    if (enraged) this.moveCd *= 0.72;
    // légère variation
    this.moveCd *= 0.85 + Math.random() * 0.3;
  }

  executeBossMove(dir, game, dx, enraged) {
    const p = game.player, k = this.kind, m = this.curMove, def = this.def;
    const cx = this.x + dir * 34;
    const shootFan = (n, spread, kind, ring = false, aimAtPlayer = true) => {
      const spd = PROJ_SPEED[kind] || 380;
      const sy = this.y - this.h * 0.62;
      const sx = this.x + dir * this.w * 0.25;
      const base = Math.atan2((p.y - 55) - sy, p.x - sx);
      for (let i = 0; i < n; i++) {
        let a;
        if (ring) a = (i / n) * Math.PI * 2 + this.t;
        else a = base + (n === 1 ? 0 : (i - (n - 1) / 2) * (spread / (n - 1)));
        const g = kind === 'rock' ? 420 : kind === 'seed' ? 260 : 0;
        const vx = Math.cos(a) * spd, vy = Math.sin(a) * spd - (kind === 'rock' ? 120 : 0);
        game.spawnProjectile(kind, sx, sy, ring ? vx : (kind === 'rock' || kind === 'seed' ? (p.x - sx) / 1.15 : vx), ring ? vy : vy, this.dmg * 0.72, g, this);
      }
      game.burst(sx, sy, def.accent, 12, 140, 0.35);
      game.audio.play('shoot');
    };

    if (m === 'slam') {
      this.state = 'attack'; this.moveT = 0.34; this.vx = 0;
      const rad = 155 + (enraged ? 24 : 0);
      game.emitShock(cx, this.y, rad, def.accent);
      game.shake(13); game.audio.play('heavy');
      if (Math.abs(p.x - cx) < rad && Math.abs((p.y - 45) - (this.y - 45)) < 140) {
        if (p.takeDamage(this.dmg * 1.15, Math.sign(p.x - this.x) || dir, game, def.name)) game.audio.play('hurt');
      }
      if (k === 'ice_colossus') {
        const n = enraged ? 10 : 7;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI;
          game.spawnProjectile('ice', cx, this.y - 30, Math.cos(a) * 330 * (i % 2 ? 1 : -1), -Math.sin(a) * 330 - 60, this.dmg * 0.6, 380, this);
        }
      } else if (k === 'treant') {
        shootFan(enraged ? 6 : 4, Math.PI * 2, 'seed', true);
      } else if (k === 'mountain_titan') {
        shootFan(enraged ? 4 : 3, 0.9, 'rock');
      } else if (k === 'ash_dragon') {
        shootFan(enraged ? 7 : 5, 1.0, 'fire');
      } else if (k === 'god_king') {
        shootFan(enraged ? 10 : 6, Math.PI * 2, 'light', true);
      }
    } else if (m === 'fan') {
      this.state = 'recover'; this.moveT = 0.38; this.vx = 0;
      if (k === 'treant') shootFan(enraged ? 4 : 3, 0.55, 'seed');
      else if (k === 'ice_colossus') shootFan(enraged ? 7 : 5, 0.95, 'ice');
      else if (k === 'ash_dragon') shootFan(enraged ? 9 : 7, 1.05, 'fire');
      else if (k === 'mountain_titan') shootFan(enraged ? 4 : 3, 0.7, 'rock');
      else shootFan(enraged ? 10 : 6, enraged ? Math.PI * 2 : 1.0, 'light', enraged);
    } else if (m === 'charge') {
      this.state = 'attack'; this.moveT = 0.55;
      this.attackDir = Math.sign(p.x - this.x) || dir;
      this.contactCd = 0;
      game.audio.play('boss');
      game.burst(this.x, this.y - 20, def.accent, 14, 160, 0.4);
    } else if (m === 'dive') {
      const c = { x: this.x, y: this.y - this.h * 0.55 };
      const pc = { x: p.x, y: p.y - 55 };
      const d = Math.hypot(pc.x - c.x, pc.y - c.y) || 1;
      this.diveVx = ((pc.x - c.x) / d) * 560;
      this.diveVy = ((pc.y - c.y) / d) * 560;
      this.state = 'attack'; this.moveT = 0.5; this.contactCd = 0;
      game.audio.play('boss');
    } else if (m === 'teleport') {
      const off = (Math.random() < 0.5 ? -1 : 1) * 170;
      const nx = clamp(p.x + off, this.arena.x - this.arena.hw + 100, this.arena.x + this.arena.hw - 100);
      game.burst(this.x, this.y - this.h * 0.55, def.accent, 24, 260, 0.5);
      this.x = nx; this.y = groundY(nx) - this.hover;
      game.burst(this.x, this.y - this.h * 0.55, def.accent, 24, 260, 0.5);
      this.state = 'recover'; this.moveT = 0.42; this.vx = 0;
      const n = enraged ? 9 : 6;
      const sy = this.y - this.h * 0.55;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + this.t;
        game.spawnProjectile('light', this.x, sy, Math.cos(a) * 350, Math.sin(a) * 350, this.dmg * 0.68, 0, this);
      }
      game.audio.play('shoot');
    } else if (m === 'summon') {
      this.summoned = true;
      this.state = 'recover'; this.moveT = 0.5; this.vx = 0;
      const kinds = ['fallen_seraph', 'oracle'];
      for (let i = 0; i < 2; i++) {
        const sx = clamp(this.x + (i ? 140 : -140), this.arena.x - this.arena.hw + 90, this.arena.x + this.arena.hw - 90);
        game.spawnMinion(kinds[i], sx, 11, this.arena);
      }
      game.audio.play('boss');
      game.emitShock(this.x, this.y, 120, def.accent);
    }
  }
}

// ─────────────────────────── PROJECTILES ───────────────────────────
export class Projectile {
  static _uid = 0;
  constructor(kind, x, y, vx, vy, dmg, gravity = 0, owner = null) {
    this.uid = ++Projectile._uid;
    this.kind = kind; this.x = x; this.y = y; this.vx = vx; this.vy = vy;
    this.dmg = dmg; this.gravity = gravity;
    this.r = kind === 'rock' ? 15 : kind === 'seed' ? 9 : kind === 'fire' ? 13 : kind === 'ice' ? 10 : 11;
    this.life = 3.4; this.t = 0; this.owner = owner; this.dead = false;
    this.groundHit = true;
  }
  update(dt, game) {
    this.t += dt; this.life -= dt;
    if (this.life <= 0) { this.dead = true; return; }
    this.vy += this.gravity * dt;
    this.x += this.vx * dt; this.y += this.vy * dt;
    if (this.x < 30 || this.x > 63980) { this.dead = true; return; }
    const p = game.player;
    // collision joueur : hitbox corporelle (segments du ragdoll)
    if (!p.dead && p.bodyHit(this.x, this.y, this.r)) {
      if (p.takeDamage(this.dmg, Math.sign(this.vx) || 1, game, 'projectile')) {
        this.burstPoof(game);
        this.dead = true;
        return;
      } else if (p.invuln > 0) {
        // traverser si invulnérable ? détruire quand même pour éviter les dégâts différés
        this.burstPoof(game); this.dead = true; return;
      }
    }
    if (this.groundHit) {
      const gy = groundY(this.x);
      if (this.y > gy - 4) {
        this.burstPoof(game);
        this.dead = true;
      }
    }
  }
  burstPoof(game) {
    const col = PROJ_COLORS[this.kind] || '#fff';
    game.burst(this.x, this.y, col, 6, 90, 0.3);
  }
}
export const PROJ_COLORS = {
  seed: '#9ee06a', ice: '#bfe9ff', fire: '#ff8a3d', rock: '#b0a594', light: '#ffe07a', wind: '#a7e6f0',
};

// ─────────────────────────── PICKUPS ───────────────────────────
export class Pickup {
  constructor(type, x, y, value = 1, vx = 0, vy = 0) {
    this.type = type; this.x = x; this.y = y; this.value = value;
    this.vx = vx; this.vy = vy; this.t = Math.random() * 6; this.dead = false; this.magnet = false;
  }
  update(dt, game) {
    this.t += dt;
    const p = game.player;
    const py = p.y - 50;
    const dx = p.x - this.x, dy = py - this.y;
    const d = Math.hypot(dx, dy) || 1;
    if (type_magnet(this, d)) {
      const pull = this.type === 'shard' ? 680 : 520;
      this.x += (dx / d) * pull * dt; this.y += (dy / d) * pull * dt;
      if (d < 30) { this.collect(game); return; }
    } else {
      this.vy += 1500 * dt;
      this.x += this.vx * dt; this.y += this.vy * dt;
      this.vx *= Math.pow(0.05, dt);
      const gy = groundY(this.x) - 8;
      if (this.y > gy) { this.y = gy; this.vy = this.vy < -60 ? -this.vy * 0.35 : 0; }
    }
    if (this.t > 45 && this.type !== 'shard') this.dead = true;
    if (this.t > 20) this.dead = true;
  }
  collect(game) {
    if (this.dead) return;
    this.dead = true;
    const p = game.player;
    if (this.type === 'shard') { p.shards += this.value; game.audio.play('shard'); }
    else if (this.type === 'heart') { p.heal(this.value); game.audio.play('potion'); game.floatText(p.x, p.y - 120, `+${this.value}`, '#8fe3b0', 0.8); }
    else if (this.type === 'potion') {
      if (p.potions < p.maxPotions) { p.potions++; game.toast('Potion de soin récupérée'); }
      else { p.shards += 12; }
      game.audio.play('pickup');
    }
  }
}
function type_magnet(pickup, d) {
  if (pickup.type === 'shard') return d < 165;
  if (pickup.type === 'heart' || pickup.type === 'potion') return d < 70;
  return false;
}
