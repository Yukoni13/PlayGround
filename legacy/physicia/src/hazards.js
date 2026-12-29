// PHYSICIA — projectiles, boules électriques, explosifs, impacts d'armes et de décors.
import { Game, FIXED_DT, DAMAGE_SCALE, HIT_MIN_SPEED, SPEED_DAMAGE_CAP } from './game.js';
import { V, clamp, TAU } from './physics.js';
import { PROP_DEFS, BONUS_DEFS } from './data.js';

const PROJECTILE_SCALE = 0.10;

function pointInBody(px, py, r, b) {
  if (b.shape === 'circle') return Math.hypot(px - b.pos.x, py - b.pos.y) <= b.r + r;
  const l = b.worldToLocal(px, py);
  const dx = l.x - clamp(l.x, -b.hw, b.hw), dy = l.y - clamp(l.y, -b.hh, b.hh);
  return dx * dx + dy * dy <= r * r;
}

Object.assign(Game.prototype, {
  // ───────────── Décors & explosifs ─────────────
  updateProps(dt) {
    for (const b of this.bodies.slice()) {
      if (!b || b.kind !== 'prop' || !b.userData) continue;
      const ud = b.userData;
      if (ud.hitFlash > 0) ud.hitFlash = Math.max(0, ud.hitFlash - dt);
      if (ud.blockCd > 0) ud.blockCd = Math.max(0, ud.blockCd - dt);
      if (ud.fuse >= 0) {
        ud.fuse -= dt;
        if (Math.random() < dt * 50) {
          this.spawnParticle({ x: b.pos.x + (Math.random() - 0.5) * 16, y: b.pos.y - b.boundsRadius() * 0.6, vx: (Math.random() - 0.5) * 80, vy: -40 - Math.random() * 70, life: 0.25, size: 3, color: Math.random() < 0.5 ? '#ffe36b' : '#ff7a3c', type: 'glow', gravity: -80, add: true });
        }
        if (ud.fuse <= 0) { ud.fuse = -1; this.explodeProp(b, ud.fuseBy || null); }
      }
    }
  },

  damageProp(prop, amount, opts = {}) {
    if (!prop || prop.kind !== 'prop' || !prop.userData || !prop.propDef) return 0;
    const ud = prop.userData;
    if (ud.destroyed) return 0;
    const def = prop.propDef;
    let dmg = Math.max(1, amount);
    if (opts.fire && def.material === 'wood') dmg *= 1.25;
    ud.hp -= dmg;
    ud.hitFlash = 0.14;
    ud.lastHitByPlayer = opts.attacker && opts.attacker.isPlayer ? this.time : -99;
    if (opts.attacker && opts.attacker.isPlayer && dmg > 10) this.awardEffort('damage', Math.min(1.2, dmg * 0.004), { pulse: false });
    // Étincelles / débris
    const col = def.color || '#c8b08a';
    this.burst(prop.pos.x, prop.pos.y, Math.min(10, 3 + Math.floor(dmg / 14)), { speed: 190, life: 0.32, size: 3, color: [col, '#fff0cf'], gravity: 520, type: 'debris' });
    if (dmg >= 12) this.spawnFloatText(prop.pos.x, prop.pos.y - prop.boundsRadius() - 8, Math.round(dmg), { color: '#f1e3c8', size: 13, vy: -60 });
    if (def.explosive && (ud.fuse < 0)) {
      if (ud.hp <= 0) { ud.fuse = 0.09; ud.fuseBy = opts.attacker || null; }
      else if (opts.fire || opts.lightning) { ud.fuse = 0.26; ud.fuseBy = opts.attacker || null; }
      if (ud.fuse >= 0) { this.audio.play('block', 0.06); this.spawnRing(prop.pos.x, prop.pos.y, 8, 34, 0.25, '#ffb347', 2.5); return dmg; }
    }
    if (ud.hp <= 0) this.breakProp(prop, opts.attacker || null);
    return dmg;
  },

  breakProp(prop, by) {
    const ud = prop.userData;
    if (!ud || ud.destroyed) return;
    if (prop.propDef.explosive && ud.fuse < 0) { ud.fuse = 0.06; ud.fuseBy = by; return; }
    ud.destroyed = true;
    const { x, y } = prop.pos;
    const def = prop.propDef;
    const col = [def.color || '#b98a54', '#6b5038', '#e0c49b'];
    for (let i = 0; i < 14; i++) {
      this.spawnParticle({
        x: x + (Math.random() - 0.5) * prop.boundsRadius(), y: y + (Math.random() - 0.5) * prop.boundsRadius(),
        vx: (Math.random() - 0.5) * 440, vy: -120 - Math.random() * 360, life: 0.55 + Math.random() * 0.4,
        size: 3 + Math.random() * 5, color: col[Math.floor(Math.random() * col.length)], type: 'debris',
        gravity: 1300, drag: 0.2, rot: Math.random() * TAU, vrot: (Math.random() - 0.5) * 16, add: false,
      });
    }
    this.spawnRing(x, y, 8, 36 + prop.boundsRadius(), 0.22, '#e6cfa8', 2.5);
    this.audio.play('break', 0.05);
    if (this.world) this.world.remove(prop);
    const hit = this.player && Math.abs(this.player.body.pos.x - x) < 160;
    if (hit) this.screenShake(2.5);
  },

  explodeProp(prop, by) {
    const ud = prop.userData;
    if (!ud || ud.destroyed) return;
    ud.destroyed = true;
    const { x, y } = prop.pos;
    const def = prop.propDef;
    if (this.world) this.world.remove(prop);
    this.explodeAt(x, y, 120 + (def.mass || 30) * 1.3, { radius: 158, attacker: by, source: 'barrel' });
  },

  explodeAt(x, y, baseDamage, opts = {}) {
    const radius = opts.radius || 140;
    const friendlySafe = !!opts.friendlySafe;
    const by = opts.attacker || null;
    this.audio.play('explosion', 0.03);
    this.screenShake(11);
    this.hitstopFor(0.05);
    this.spawnRing(x, y, 14, radius * 1.05, 0.36, '#ffd07a', 6);
    this.spawnRing(x, y, 6, radius * 0.62, 0.26, '#fff3d0', 3);
    this.burst(x, y, 30, { speed: 520, life: 0.55, size: 4.6, color: ['#ffe36b', '#ffb347', '#ff7a3c', '#ffffff'], gravity: 220, type: 'spark' });
    this.burst(x, y, 16, { speed: 160, life: 0.95, size: 10, color: ['#6b5f55', '#8a7d70', '#4c433c'], gravity: -70, type: 'smoke', drag: 1.3, add: false, shrink: false });
    this.spawnParticle({ x, y, vx: 0, vy: 0, life: 0.16, size: radius * 0.65, color: '#fff0c2', type: 'glow', gravity: 0, drag: 0, add: true });

    const hitActor = (actor, mult) => {
      if (!actor || !actor.alive) return;
      const cx = actor.body.pos.x, cy = actor.body.pos.y - actor.legs * 0.5;
      const d = Math.hypot(cx - x, cy - y);
      if (d > radius + actor.body.r) return;
      const fall = clamp(1 - 0.55 * d / radius, 0.45, 1);
      const dir = { x: Math.sign(cx - x) || (actor.facing || 1), y: -0.55 };
      let dmg = baseDamage * mult * fall;
      if (actor === this.enemy && by && by.isPlayer) dmg *= (1 + this.activeStats().damage / 100) * 1.05;
      this.damageActor(actor, dmg, {
        x: cx, y: cy, dir, kb: 560 * fall, attacker: actor === this.player ? (friendlySafe ? by : null) : by,
        damageType: 'explosion', damageSource: opts.source,
      });
      if (actor === this.player && opsKnockdown(opts)) this.knockdownActor(actor, 0.85);
    };
    // (le joueur ne se blesse pas avec ses propres effets « sûrs » : cartes, boules, canons)
    if (!friendlySafe && this.player && this.player.alive) hitActor(this.player, 0.72);
    if (this.enemy && this.enemy.alive) hitActor(this.enemy, 1);

    for (const o of this.bodies.slice()) {
      if (!o || o.userData?.destroyed) continue;
      if (o.kind === 'prop') {
        const d = Math.hypot(o.pos.x - x, o.pos.y - y);
        if (d > radius + o.boundsRadius()) continue;
        const fall = clamp(1 - 0.5 * d / radius, 0.35, 1);
        const dx = (o.pos.x - x) || 0.01, dy = (o.pos.y - y) || -0.01, dl = Math.hypot(dx, dy);
        o.wake();
        const imp = 460 * fall * clamp(40 / Math.max(8, o.mass), 0.25, 2.6);
        o.vel.x += dx / dl * imp; o.vel.y += dy / dl * imp - 160 * fall;
        if (o.userData) {
          const fuseBy = o.userData.fuseBy || by;
          this.damageProp(o, baseDamage * 0.7 * fall, { attacker: by, fire: true, silent: true });
          if (o.userData.fuse >= 0 && !o.userData.fuseBy) o.userData.fuseBy = fuseBy;
          if (!o.userData.destroyed) o.userData.thrown = false;
        }
      } else if (o.kind === 'weapon' && !o.heldBy) {
        const d = Math.hypot(o.pos.x - x, o.pos.y - y);
        if (d > radius) continue;
        const dx = (o.pos.x - x) || 0.01, dy = (o.pos.y - y) || -0.01, dl = Math.hypot(dx, dy);
        o.wake();
        const imp = 430 * clamp(30 / Math.max(1, o.mass), 0.2, 2.2);
        o.vel.x += dx / dl * imp; o.vel.y += dy / dl * imp - 120; o.angVel += (Math.random() - 0.5) * 6;
      }
    }
    if (opts.after) opts.after();
  },

  // ───────────── Impacts d'environnement ─────────────
  onWeaponEnvironmentImpact(weapon, imp, speed) {
    if (speed < 110) return;
    const ud = weapon.userData || {};
    if (this.time - (ud.sfxCd ?? -9) > 0.055) {
      ud.sfxCd = this.time;
      const w = weapon.weapon;
      const heavy = w && w.mass > 20;
      this.audio.play(heavy || speed > 450 ? 'block' : 'hit_light', 0.05);
      const pt = imp.point || weapon.pos;
      this.burst(pt.x, pt.y, heavy ? 6 : 3, { angle: imp.normal ? Math.atan2(imp.normal.y, imp.normal.x) : -Math.PI / 2, spread: 1.4, speed: 150 + Math.min(260, speed * 0.3), life: 0.28, size: 2.2, color: ['#fff0c2', '#ffcf7a'], gravity: 500 });
    }
    const holder = weapon.heldBy, w = weapon.weapon;
    if (imp.type === 'floor' && holder && w && w.mass >= 35 && speed > 330 && (holder.quakeCd || 0) <= 0) {
      holder.quakeCd = 0.85;
      this.weaponQuake(weapon, holder, imp.point || weapon.pos, speed);
    }
  },

  weaponQuake(weapon, holder, point, speed) {
    const w = weapon.weapon;
    const radius = 62 + Math.min(150, Math.sqrt(w.mass) * 12);
    const quakeDmg = DAMAGE_SCALE * w.coeff * Math.pow(clamp(speed, 300, 1250) / 100, 1.35) * this.actorOffenseForImpact(holder) * 0.34;
    this.screenShake(4 + Math.min(7, w.mass * 0.05));
    this.spawnRing(point.x, 0, 12, radius, 0.36, holder.isPlayer ? '#ffd9a0' : '#ff9a7a', 4);
    this.spawnRing(point.x, 0, 6, radius * 0.6, 0.28, '#fff2d0', 2.5);
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI * (0.08 + Math.random() * 0.84);
      this.spawnParticle({ x: point.x + (Math.random() - 0.5) * 30, y: -3, vx: Math.cos(a) * (120 + Math.random() * 280), vy: Math.sin(a) * (110 + Math.random() * 220), life: 0.4 + Math.random() * 0.3, size: 2 + Math.random() * 3, color: ['#d9c7ab', '#b9a488', '#f3e2c4'][i % 3], type: 'dust', gravity: 700, add: false });
    }
    this.audio.play('hit_heavy', 0.08);
    const target = holder.isPlayer ? this.enemy : this.player;
    if (target && target.alive && target.body.pos.y > -130) {
      const dx = target.body.pos.x - point.x;
      if (Math.abs(dx) <= radius + target.body.r * 0.5) {
        const fall = clamp(1 - 0.5 * Math.abs(dx) / radius, 0.45, 1);
        this.damageActor(target, quakeDmg * fall, {
          x: target.body.pos.x, y: target.body.pos.y, dir: { x: Math.sign(dx) || 1, y: -0.7 }, kb: 250 * fall,
          attacker: holder, damageType: 'quake',
          knockdown: !holder.isPlayer && fall > 0.72 && Math.abs(dx) < radius * 0.62 && (holder.def?.slam || w.mass > 60),
          poise: 34 * fall,
        });
      }
    }
    for (const o of this.bodies.slice()) {
      if (!o || o === weapon || o.kind !== 'prop' || o.userData?.destroyed) continue;
      const dx = o.pos.x - point.x;
      if (Math.abs(dx) <= radius + o.boundsRadius() && o.pos.y > -180) {
        o.wake(); o.vel.y -= 120; o.vel.x += Math.sign(dx || 1) * 90;
        this.damageProp(o, quakeDmg * 0.55, { attacker: holder, silent: true });
      }
    }
  },

  onPropEnvironmentImpact(prop, imp, speed) {
    if (speed < 330 || !prop.userData || prop.userData.destroyed) return;
    const ud = prop.userData;
    if (this.time - (ud.lastGroundReaction || -9) < 0.18) return;
    ud.lastGroundReaction = this.time;
    const def = prop.propDef;
    if (speed > 390) {
      const dmg = (speed - 360) * 0.045 * Math.sqrt(Math.max(1, prop.mass));
      if (dmg >= 4) this.damageProp(prop, dmg, { attacker: ud.thrower || ud.lastThrower || null, silent: true });
    }
    this.burst(prop.pos.x, 0, 5, { angle: -Math.PI / 2, spread: 2.2, speed: 100 + Math.min(200, speed * 0.2), life: 0.3, size: 2.8, color: def.color || '#d9c7ab', type: 'dust', gravity: 420, add: false });
    this.audio.play('land', 0.08);
    if (ud.thrown) { ud.thrown = false; }
  },

  handleWeaponPropImpact(weaponBody, prop, imp) {
    if (!prop.userData || prop.userData.destroyed) return;
    const w = weaponBody.weapon; if (!w) return;
    const attacker = this.weaponOwner(weaponBody);
    if (!attacker) return;
    const point = imp.point || weaponBody.pos;
    const wv = weaponBody.velocityAt(point.x, point.y);
    const rel = Math.hypot(wv.x - prop.vel.x, wv.y - prop.vel.y);
    const speed = Math.max(Math.abs(imp.speed || 0), rel);
    if (speed < HIT_MIN_SPEED) return;
    const key = `p${prop.id}`;
    const ud = weaponBody.userData || {};
    if (!ud.hitMap) ud.hitMap = new Map();
    if (this.time - (ud.hitMap.get(key) ?? -99) < 0.18) return;
    ud.hitMap.set(key, this.time);
    let dmg = this.weaponImpactDamage(w, speed, attacker) * 0.85;
    if (w.special === 'card' && ud.friendly && attacker.isPlayer) {
      ud.cardResolved = true;
      const eff = ud.cardEffect;
      if (eff) {
        dmg *= eff.mult || 1;
        if (eff.id === 'blast') this.explodeAt(point.x, point.y, dmg * 0.6, { radius: 105, attacker, friendlySafe: true, source: 'card' });
        if (eff.id === 'bolt') this.chainLightningFrom({ body: prop }, dmg * 0.55, weaponBody);
      }
    }
    const dir = { x: Math.sign(wv.x || 1), y: -0.2 };
    this.damageProp(prop, dmg, { attacker, dir, fire: w.flame || false, sourceWeapon: weaponBody });
    if (attacker.isPlayer && w.special === 'bat' && (attacker.specialCd || 0) <= 0) {
      attacker.specialCd = 0.7;
      this.electricDischarge(attacker, point, null, dmg);
    }
    if (attacker.isPlayer && this.enchantForBody(weaponBody) === 'impact' && speed > 350 && (attacker.impactCd || 0) <= 0) {
      attacker.impactCd = 0.6;
      this.spawnRing(point.x, point.y, 12, 86, 0.3, '#ffb070', 4);
      this.screenShake(3.5);
      for (const o of this.bodies.slice()) {
        if (!o || o === prop || o === weaponBody || o.kind !== 'prop' || o.heldBy) continue;
        if (Math.hypot(o.pos.x - point.x, o.pos.y - point.y) < 80) this.damageProp(o, Math.max(12, dmg * 0.3), { attacker, silent: true });
      }
    }
  },

  handlePropActorImpact(prop, actor, imp) {
    if (!prop.userData || !actor.alive) return;
    const attacker = prop.userData.thrower || prop.userData.lastThrower || null;
    if (!attacker || attacker === actor || attacker.isPlayer === actor.isPlayer) return;
    const point = imp.point || prop.pos;
    const pv = prop.velocityAt(point.x, point.y);
    const speed = Math.max(Math.abs(imp.speed || 0), Math.hypot(pv.x - actor.body.vel.x, pv.y - actor.body.vel.y));
    if (speed < 170) return;
    const ud = prop.userData;
    if (!ud.hitMap) ud.hitMap = new Map();
    if (this.time - (ud.hitMap.get(actor.id) ?? -99) < 0.28) return;
    ud.hitMap.set(actor.id, this.time);
    const def = prop.propDef;
    const v = clamp(speed, 170, 1500);
    let dmg = DAMAGE_SCALE * def.coeff * Math.pow(v / 100, 1.55) * this.actorOffenseForImpact(attacker) * 0.62;
    if (attacker.isPlayer) dmg *= 1.1;
    const len = Math.hypot(prop.vel.x, prop.vel.y) || 1;
    this.damageActor(actor, dmg, {
      x: point.x, y: point.y, dir: { x: prop.vel.x / len || Math.sign(prop.pos.x - actor.body.pos.x) || 1, y: -0.2 },
      kb: 180 + v * 0.35, attacker, damageType: 'prop',
    });
    if (prop.userData.thrown) prop.userData.thrown = false;
    if (def.explosive && attacker.isPlayer) this.damageProp(prop, dmg * 0.5, { attacker, fire: false });
    this.audio.play('hit_heavy', 0.06);
  },

  // ───────────── Projectiles ─────────────
  spawnProjectile(opts) {
    const p = {
      x: opts.x, y: opts.y, vx: opts.vx, vy: opts.vy, radius: opts.radius || 6, type: opts.type || 'bullet',
      owner: opts.owner || null, friendly: !!opts.friendly, baseDamage: opts.baseDamage || 10, kb: opts.kb || 220,
      life: opts.life || 2.2, age: 0, gravity: opts.gravity || 0, bounces: opts.bounces || 0, maxBounces: opts.bounces || 0,
      hitMap: new Set(), color: opts.color || '#ffe3a0', trail: [], angle: Math.atan2(opts.vy, opts.vx), spin: 0, deflected: false, hitRadius: opts.hitRadius || 0,
    };
    this.projectiles.push(p);
    return p;
  },

  updateProjectiles(dt) {
    const W = this.world ? this.world.halfWidth : 1200;
    const player = this.player;
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.age += dt;
      if (p.age > p.life) { this.projectiles.splice(i, 1); continue; }
      if (p.gravity) p.vy += p.gravity * dt;
      // Déflexion à l'arme (physique) des projectiles ennemis
      if (!p.friendly && player && player.alive && player.heldBody && player.down <= 0 && player.getup <= 0) {
        const wb = player.heldBody;
        if (pointInBody(p.x, p.y, p.radius + 4, wb)) {
          const wv = wb.velocityAt(p.x, p.y);
          const wSpeed = Math.hypot(wv.x, wv.y);
          if (wSpeed > 175) {
            const boost = p.type === 'rock' ? 1.25 : 1.18;
            p.vx = -p.vx * boost + wv.x * 0.85;
            p.vy = -p.vy * boost + wv.y * 0.85 - (p.type === 'rock' ? 60 : 0);
            p.owner = player; p.friendly = true; p.deflected = true; if (p.hitMap) p.hitMap.clear(); else p.hitMap = new Set();
            p.color = '#9ff3ff'; p.life = Math.max(p.life, p.age + 1.6);
            this.audio.play('block', 0.03);
            this.spawnRing(p.x, p.y, 6, 44, 0.24, '#9ff3ff', 3);
            this.burst(p.x, p.y, 8, { speed: 260, life: 0.28, size: 2.6, color: ['#9ff3ff', '#ffffff'], gravity: 100 });
            this.awardEffort('speed', 1.3, { pulse: false });
            this.spawnFloatText(player.body.pos.x, this.headY(player) - 8, 'RENVOI !', { color: '#9ff3ff', size: 16 });
            this.hitstopFor(0.02);
            if (p.type === 'cannon') p.baseDamage *= 1.25;
            p.life = Math.max(p.life, 2.0);
          }
        }
      }
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.angle = Math.atan2(p.vy, p.vx);
      if (p.type === 'rock') p.spin += dt * Math.sign(p.vx || 1) * 9;
      if (p.trail.length > 9) p.trail.shift();
      if (p.age % 1 >= 0) p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 10) p.trail.shift();
      if (p.type === 'bullet' || p.type === 'cannon') {
        if (Math.random() < dt * 40) this.spawnParticle({ x: p.x, y: p.y, vx: -p.vx * 0.05, vy: -p.vy * 0.05, life: 0.16, size: p.type === 'cannon' ? 5 : 2.6, color: p.color, type: 'glow', gravity: 0, add: true });
      }
      let dead = false;
      // Sol
      if (p.y + p.radius >= 0) {
        if (p.vy > 0 && p.bounces > 0) {
          p.y = -p.radius - 0.5; p.vy = -p.vy * 0.55; p.vx *= 0.8; p.bounces--;
          this.burst(p.x, -2, 4, { angle: -Math.PI / 2, spread: 1.8, speed: 150, life: 0.25, size: 2.4, color: p.color, gravity: 300 });
        } else {
          this.burst(p.x, -2, p.type === 'cannon' ? 10 : 4, { angle: -Math.PI / 2, spread: 2, speed: 180, life: 0.25, size: 2.4, color: p.color, gravity: 300 });
          if (p.type === 'cannon') { this.explodeAt(p.x, -6, p.baseDamage * this.actorOffenseForImpact(p.owner) * 0.5, { radius: 90, attacker: p.owner, friendlySafe: p.friendly, source: 'cannon' }); }
          dead = true;
        }
      }
      // Murs
      if (!dead) {
        if (p.x - p.radius < -W) { p.x = -W + p.radius; if (p.bounces > 0) { p.vx = -p.vx * 0.6; p.bounces--; } else dead = true; }
        else if (p.x + p.radius > W) { p.x = W - p.radius; if (p.bounces > 0) { p.vx = -p.vx * 0.6; p.bounces--; } else dead = true; }
      }
      if (dead) { this.projectiles.splice(i, 1); continue; }
      // Acteurs
      const targets = [];
      if (p.friendly && this.enemy && this.enemy.alive) targets.push(this.enemy);
      if (!p.friendly && player && player.alive) targets.push(player);
      let hitSomething = false;
      for (const target of targets) {
        if (p.hitMap.has(target.id)) continue;
        if (Math.hypot(p.x - target.body.pos.x, p.y - (target.body.pos.y - target.legs * 0.25)) > p.radius + target.body.r + 6) continue;
        if (target.isPlayer && (target.dashInvuln > 0 || target.invuln > 0 || target.down > 0)) continue;
        p.hitMap.add(target.id);
        const off = this.actorOffenseForImpact(p.owner);
        const dmg = p.baseDamage * off * (p.type === 'cannon' ? 1.12 : 1);
        const sp = Math.hypot(p.vx, p.vy) || 1;
        this.damageActor(target, dmg, {
          x: p.x, y: p.y, dir: { x: p.vx / sp, y: p.vy / sp }, kb: p.kb + sp * 0.12,
          attacker: p.owner, damageType: p.type === 'cannon' ? 'explosion' : 'projectile',
          crit: p.deflected,
        });
        hitSomething = true;
        if (p.type === 'cannon') {
          this.explodeAt(p.x, p.y, p.baseDamage * off * 0.45, { radius: 96, attacker: p.owner, friendlySafe: p.friendly, source: 'cannon' });
          dead = true;
        } else if (p.type === 'rock' || p.type === 'bullet') {
          dead = true;
        }
        break;
      }
      if (dead) { this.projectiles.splice(i, 1); continue; }
      if (hitSomething) continue;
      // Décors
      for (const b of this.bodies) {
        if (!b || b.kind !== 'prop' || b.heldBy || !b.userData || b.userData.destroyed) continue;
        if (!pointInBody(p.x, p.y, p.radius, b)) continue;
        const off = this.actorOffenseForImpact(p.owner);
        const dir = { x: Math.sign(p.vx) || 1, y: -0.2 };
        this.damageProp(b, p.baseDamage * off * (p.type === 'cannon' ? 0.9 : 0.7), { attacker: p.owner, dir, fire: false });
        if (p.type === 'cannon') {
          this.explodeAt(p.x, p.y, p.baseDamage * off * 0.45, { radius: 96, attacker: p.owner, friendlySafe: p.friendly, source: 'cannon' });
          dead = true;
        } else if (p.type === 'bullet' || p.type === 'rock') dead = true;
        break;
      }
      if (dead) this.projectiles.splice(i, 1);
    }
  },

  // ───────────── Boule électrique de la hache ─────────────
  updateOrbs(dt) {
    const W = this.world ? this.world.halfWidth : 1200;
    for (let i = this.orbs.length - 1; i >= 0; i--) {
      const o = this.orbs[i];
      o.age += dt;
      if (o.age > o.life) { this.orbs.splice(i, 1); continue; }
      o.vy += 130 * dt;
      o.x += o.vx * dt; o.y += o.vy * dt;
      o.trail.push({ x: o.x, y: o.y }); if (o.trail.length > 14) o.trail.shift();
      if (Math.random() < dt * 70) {
        this.spawnParticle({ x: o.x + (Math.random() - 0.5) * o.radius * 1.5, y: o.y + (Math.random() - 0.5) * o.radius * 1.5, vx: (Math.random() - 0.5) * 120, vy: (Math.random() - 0.5) * 120, life: 0.24, size: 2.2 + o.charge * 2.2, color: Math.random() < 0.5 ? '#6fe7ff' : '#fff3b0', type: 'glow', gravity: 0, add: true });
      }
      let exploded = false;
      if (o.x - o.radius < -W) { o.x = -W + o.radius; o.vx = Math.abs(o.vx) * 0.6; }
      else if (o.x + o.radius > W) { o.x = W - o.radius; o.vx = -Math.abs(o.vx) * 0.6; }
      if (o.y + o.radius >= 0) { o.y = -o.radius; exploded = true; }
      if (!exploded && this.enemy && this.enemy.alive) {
        if (Math.hypot(o.x - this.enemy.body.pos.x, o.y - (this.enemy.body.pos.y - this.enemy.legs * 0.3)) < o.radius + this.enemy.body.r) exploded = true;
      }
      if (!exploded) {
        for (const b of this.bodies) {
          if (!b || b.kind !== 'prop' || b.heldBy || b.userData?.destroyed) continue;
          if (pointInBody(o.x, o.y, o.radius, b)) { exploded = true; break; }
        }
      }
      if (exploded) { this.orbs.splice(i, 1); this.explodeOrb(o); }
    }
  },

  explodeOrb(o) {
    const charge = o.charge || 0.5;
    const radius = 90 + 105 * charge;
    const off = this.actorOffenseForImpact(o.owner);
    const base = o.baseDamage * off;
    this.audio.play('explosion', 0.03);
    this.audio.play('lightning', 0.05);
    this.screenShake(5 + charge * 6);
    this.hitstopFor(0.04);
    this.spawnRing(o.x, o.y, 12, radius, 0.36, '#6fe7ff', 5);
    this.spawnRing(o.x, o.y, 6, radius * 0.55, 0.26, '#fff3b0', 3);
    this.burst(o.x, o.y, 26, { speed: 380 + charge * 200, life: 0.45, size: 3.4, color: ['#6fe7ff', '#fff3b0', '#ffffff'], gravity: 100 });
    this.spawnParticle({ x: o.x, y: o.y, vx: 0, vy: 0, life: 0.16, size: radius * 0.6, color: '#c9fbff', type: 'glow', gravity: 0, drag: 0, add: true });
    const e = this.enemy;
    if (e && e.alive) {
      const d = Math.hypot(e.body.pos.x - o.x, (e.body.pos.y - e.legs * 0.4) - o.y);
      if (d <= radius + e.body.r) {
        const fall = clamp(1 - 0.45 * d / radius, 0.5, 1);
        this.lightningBeam(o.x, o.y, e.body.pos.x, e.body.pos.y - e.legs * 0.5, '#6fe7ff', 4 + charge * 2);
        e.stun = Math.max(e.stun || 0, 0.35 + charge * 0.3);
        this.damageActor(e, base * fall, { x: o.x, y: o.y, dir: { x: Math.sign(e.body.pos.x - o.x) || 1, y: -0.5 }, kb: 260 + charge * 220, attacker: o.owner, damageType: 'lightning' });
      }
    }
    for (const b of this.bodies.slice()) {
      if (!b || b.kind !== 'prop' || b.heldBy || b.userData?.destroyed) continue;
      const d = Math.hypot(b.pos.x - o.x, b.pos.y - o.y);
      if (d > radius + b.boundsRadius()) continue;
      const fall = clamp(1 - 0.5 * d / radius, 0.4, 1);
      this.lightningBeam(o.x, o.y, b.pos.x, b.pos.y, '#6fe7ff', 3);
      b.wake(); b.vel.x += (b.pos.x - o.x) / (d || 1) * 260 * fall; b.vel.y -= 120 * fall;
      this.damageProp(b, base * 0.65 * fall, { attacker: o.owner, lightning: true, silent: true });
    }
  },

  // ───────────── Tir (partagé joueur / IA) ─────────────
  fireWeaponProjectile(actor, w, muzzle, aimAngle, opts = {}) {
    const r = w.ranged;
    const spread = opts.spread ?? r.spread;
    const dirAngle = aimAngle + (Math.random() - 0.5) * 2 * spread;
    const dx = Math.cos(dirAngle), dy = Math.sin(dirAngle);
    const speed = r.projectileSpeed;
    const isCannon = w.kind === 'cannon';
    const base = opts.baseDamage ?? (PROJECTILE_SCALE * r.projectileCoeff * Math.pow(speed / 100, 1.7));
    const p = this.spawnProjectile({
      x: muzzle.x + dx * 8, y: muzzle.y + dy * 8,
      vx: dx * speed + actor.body.vel.x * 0.3, vy: dy * speed + actor.body.vel.y * 0.3,
      radius: r.projectileRadius, type: isCannon ? 'cannon' : 'bullet',
      owner: actor, friendly: !!actor.isPlayer, baseDamage: base,
      kb: isCannon ? 300 : 150, life: isCannon ? 2.6 : 2.0,
      gravity: isCannon ? 520 : 0, bounces: isCannon ? 1 : 0,
      color: isCannon ? '#ffb15e' : '#ffe6a8',
    });
    return p;
  },

  // ───────────── IA : rochers ─────────────
  enemyThrowRock(actor) {
    const p = this.player; if (!p) return;
    const sx = actor.hand.x + actor.facing * 14, sy = actor.hand.y - 18;
    const tx = p.body.pos.x + p.body.vel.x * 0.22, ty = p.body.pos.y - p.legs * 0.6;
    const dx = tx - sx, dy = ty - sy;
    const speed = clamp(520 + actor.def.force * 2.2, 520, 900);
    const t = Math.max(0.35, Math.abs(dx) / speed);
    const vx = dx / t;
    const vy = (dy - 0.5 * 900 * t * t) / t;
    const sp = Math.hypot(vx, vy) || 1;
    this.spawnProjectile({
      x: sx, y: sy, vx, vy, radius: 13, type: 'rock', owner: actor, friendly: false,
      baseDamage: 22 + actor.def.force * 0.16, kb: 260, life: 3.2, gravity: 900, bounces: 1, color: '#b9a488',
    });
    this.audio.play('throw', 0.12);
    this.burst(sx, sy, 5, { speed: 140, life: 0.3, size: 2.4, color: ['#c9b79a', '#8d7b63'], gravity: 300, type: 'dust', add: false });
    // Petit geste de lancer
    if (actor.heldBody) actor.heldBody.angVel += actor.facing * 2;
  },
});

function opsKnockdown(opts) { return !!opts && (opts.source === 'barrel' || opts.knockdown); }
