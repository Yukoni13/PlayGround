// Monstres, boss, projectiles et objets ramassables
import { MONSTERS, BOSSES, REGION_MONSTERS, GRAVITY } from './config.js';
import { clamp, lerp, groundY, regionIndexAt } from './world.js';

const PROJ_SPEED = { seed: 330, ice: 390, fire: 360, rock: 400, light: 380, wind: 370, sand: 350 };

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
    this.hover = this.boss ? 125 : (this.kind === 'harpy' ? 105 : 125);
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
  }
  syncHit() { this.hitY = this.y - this.h * 0.55; }

  applySlow(sec) { this.slowT = Math.max(this.slowT, sec * (this.boss ? 0.35 : 1)); }
  applyBurn(dps, sec) { this.burnDps = Math.max(this.burnDps, dps * (this.boss ? 0.5 : 1)); this.burnT = Math.max(this.burnT, sec); }

  takeHit(dmg, dirX, kb, game) {
    if (this.dead) return;
    this.hp -= dmg;
    this.flash = 0.12;
    if (!this.boss) this.aggro = true;
    const mass = this.boss ? 7 : this.elite ? 1.9 : Math.max(0.75, this.maxHp / 48);
    const k = kb / mass;
    const damp = this.boss && (this.state === 'windup' || this.state === 'attack') ? 0.25 : 1;
    this.vx += dirX * k * damp * (this.fly ? 1.25 : 1);
    if (!this.boss && !this.fly && kb > 320 && this.onGround) { this.vy = -190; this.onGround = false; }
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
    this.x = clamp(this.x, 50, 63950);
  }

  constrainMeleeArena(game) {
    const r = this.boss ? null : null;
    let minX = 60, maxX = 63940;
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
        const desired = this.fly ? 210 : 150;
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
    else if (k === 'dune_pharaoh') pool = adx < 230 ? ['slam', 'teleport', 'fan'] : ['fan', 'teleport', 'charge', 'fan'];
    else pool = adx < 230 ? ['slam', 'teleport', 'fan'] : ['fan', 'teleport', 'charge', 'fan'];
    if (this.phase === 2 && !this.summoned && k === 'dune_pharaoh') pool = ['summon', ...pool];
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
      } else if (k === 'dune_pharaoh') {
        shootFan(enraged ? 9 : 6, Math.PI * 2, 'sand', true);
      }
    } else if (m === 'fan') {
      this.state = 'recover'; this.moveT = 0.38; this.vx = 0;
      if (k === 'treant') shootFan(enraged ? 4 : 3, 0.55, 'seed');
      else if (k === 'ice_colossus') shootFan(enraged ? 7 : 5, 0.95, 'ice');
      else if (k === 'ash_dragon') shootFan(enraged ? 9 : 7, 1.05, 'fire');
      else if (k === 'mountain_titan') shootFan(enraged ? 4 : 3, 0.7, 'rock');
      else if (k === 'dune_pharaoh') shootFan(enraged ? 8 : 5, 0.95, 'sand');
      else shootFan(enraged ? 8 : 5, 0.95, 'sand');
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
      const projKind = k === 'dune_pharaoh' ? 'sand' : 'light';
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + this.t;
        game.spawnProjectile(projKind, this.x, sy, Math.cos(a) * 350, Math.sin(a) * 350, this.dmg * 0.68, 0, this);
      }
      game.audio.play('shoot');
    } else if (m === 'summon') {
      this.summoned = true;
      this.state = 'recover'; this.moveT = 0.5; this.vx = 0;
      const kinds = k === 'dune_pharaoh' ? ['mummy', 'sand_wraith'] : ['mummy', 'sand_wraith'];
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
    this.r = kind === 'rock' ? 15 : kind === 'seed' ? 9 : kind === 'fire' ? 13 : kind === 'ice' ? 10 : kind === 'sand' ? 11 : 11;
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
    // collision joueur
    const py = p.y - 55;
    if (!p.dead && Math.hypot(p.x - this.x, py - this.y) < this.r + 22) {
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
  seed: '#9ee06a', ice: '#bfe9ff', fire: '#ff8a3d', rock: '#b0a594', light: '#ffe07a', wind: '#a7e6f0', sand: '#e8b25c',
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
