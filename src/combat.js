// PHYSICIA — boucle de simulation, dégâts, impacts, caméra, victoire/défaite.
import { Game, GRAVITY, FIXED_DT, DAMAGE_SCALE, HIT_MIN_SPEED, SPEED_DAMAGE_CAP } from './game.js';
import { V, clamp, wrapAngle, angleDelta, TAU } from './physics.js';
import { WEAPON_BY_ID, MONSTER_BY_ID, ZONES, BONUS_DEFS, ENCHANT_DEFS } from './data.js';
import './ai.js';
import './hazards.js';

function expSmooth(rate, dt) { return 1 - Math.exp(-rate * dt); }

Object.assign(Game.prototype, {
  // ───────────── Boucle ─────────────
  tick(dt) {
    if (this.state !== 'arena' || this.paused || !this.world) return;
    for (const k of Object.keys(this.cooldowns)) this.cooldowns[k] = Math.max(0, this.cooldowns[k] - dt);
    if (this.hitstop > 0) {
      this.hitstop = Math.max(0, this.hitstop - dt);
      this.updateEffects(dt * 0.35, dt);
      this.updateCamera(dt, false);
      return;
    }
    let ts = 1;
    if (this.slowmo > 0) { this.slowmo = Math.max(0, this.slowmo - dt); ts = 0.42; if (this.outcome === 'defeat') ts = 0.55; }
    this.timeScale = ts;
    const d = dt * ts;
    this.time += d;

    if (this.player) this.handlePlayerInput(d);
    if (this.enemy) this.updateEnemyAI(d);
    if (this.player) this.updateHeldControl(this.player, d);
    if (this.enemy) this.updateHeldControl(this.enemy, d);
    if (this.player) this.updateHeldSpecials(this.player, d);

    this.world.step(d);
    this.processImpacts(this.world.impacts, d);
    this.autoAttackSimplified(d);

    if (this.player) this.updateActorState(this.player, d);
    if (this.enemy) this.updateActorState(this.enemy, d);
    this.updateFlyingWeapons(d);
    this.updateProjectiles(d);
    this.updateOrbs(d);
    this.updateProps(d);
    this.updateBonusPickups(d);
    this.updatePortal(d);
    this.updateEffects(d, dt);
    this.updateCamera(dt, false);

    if (this.outcome && !this.outcomeShown) {
      this.outcomeTimer += dt;
      if (this.outcomeTimer >= 1.15) {
        this.outcomeShown = true;
        if (this.callbacks.onOutcome) this.callbacks.onOutcome(this.lastResult);
      }
    }
    this.lastAutoSave += dt;
    if (this.lastAutoSave > 4) { this.lastAutoSave = 0; this.saveNow(); }
  },

  resize(w, h) {
    this.screen = { w: Math.max(320, w), h: Math.max(320, h) };
    const base = clamp(Math.min(this.screen.w / 940, this.screen.h / 660), 0.62, 1.5);
    this.view = { w: this.screen.w, h: this.screen.h, base };
    this.camera.zoom = this.camera.zoom || 1;
    this.updateCamera(FIXED_DT, true);
  },

  updateCamera(dt, snap = false) {
    const view = this.view || { w: this.screen.w, h: this.screen.h, base: 1 };
    const w = view.w, h = view.h, base = view.base;
    const p = this.player, e = this.enemy;
    const halfW = this.currentZone ? this.currentZone.arenaWidth / 2 : 1160;
    let tx = 0, tz = 1;
    if (p) {
      const ex = e ? e.body.pos.x : p.body.pos.x + p.facing * 300;
      const dist = e ? Math.abs(e.body.pos.x - p.body.pos.x) : 350;
      tx = p.body.pos.x * 0.6 + ex * 0.4 + clamp(p.body.vel.x * 0.06, -46, 46);
      tz = clamp(1.08 - Math.min(dist, 900) / 6800, 1.0, 1.075);
      if (this.outcome === 'victory' && this.portal) tx = tx * 0.8 + this.portal.x * 0.2;
    }
    this.camera.zoom = snap ? tz : this.camera.zoom + (tz - this.camera.zoom) * expSmooth(2.4, dt);
    const scale = base * this.camera.zoom;
    const halfViewW = w / (2 * scale);
    let minX = -halfW + halfViewW - 24, maxX = halfW - halfViewW + 24;
    if (minX > maxX) { minX = 0; maxX = 0; }
    tx = clamp(tx, minX, maxX);
    this.camera.x = snap ? tx : this.camera.x + (tx - this.camera.x) * expSmooth(5.0, dt);
    // Le sol est ancré à ~77 % de la hauteur d'écran.
    this.camera.y = -0.27 * h / scale;
    this.camera.targetX = tx; this.camera.targetZoom = tz; this.camera.scale = scale;
  },

  worldToScreen(x, y) {
    const v = this.view || { w: this.screen.w, h: this.screen.h, base: 1 };
    const s = v.base * (this.camera.zoom || 1);
    return { x: (x - this.camera.x) * s + v.w / 2, y: (y - this.camera.y) * s + v.h / 2 };
  },
  screenToWorld(sx, sy) {
    const v = this.view || { w: this.screen.w, h: this.screen.h, base: 1 };
    const s = v.base * (this.camera.zoom || 1);
    return { x: (sx - v.w / 2) / s + this.camera.x, y: (sy - v.h / 2) / s + this.camera.y };
  },

  headY(actor) {
    const r = actor.radius || actor.body.r || 20;
    return actor.body.pos.y - actor.legs - r * 2.25 - 6;
  },

  // ───────────── États des acteurs ─────────────
  updateActorState(actor, dt) {
    actor.animT = (actor.animT || 0) + dt;
    actor.swingKickCd = Math.max(0, (actor.swingKickCd || 0) - dt);
    actor.gunCd = Math.max(0, (actor.gunCd || 0) - dt);
    actor.lightningCd = Math.max(0, (actor.lightningCd || 0) - dt);
    actor.quakeCd = Math.max(0, (actor.quakeCd || 0) - dt);
    actor.hitFlash = Math.max(0, (actor.hitFlash || 0) - dt);
    actor.hurtSfxCd = Math.max(0, (actor.hurtSfxCd || 0) - dt);
    actor.invuln = Math.max(0, (actor.invuln || 0) - dt);
    if (actor.stun > 0) actor.stun = Math.max(0, actor.stun - dt);
    if (actor.balanceDelay > 0) actor.balanceDelay = Math.max(0, actor.balanceDelay - dt);
    else if (actor.balance !== undefined && actor.maxBalance) actor.balance = Math.min(actor.maxBalance, actor.balance + (actor.isPlayer ? 26 : 14) * dt);
    if (!actor.isPlayer) {
      if (actor.poiseDelay > 0) actor.poiseDelay = Math.max(0, actor.poiseDelay - dt);
      else if (actor.poise < actor.maxPoise) actor.poise = Math.min(actor.maxPoise, actor.poise + (actor.def.kind === 'boss' ? 8 : 15) * dt);
    }
    if (actor.isPlayer) {
      if (actor.down > 0) {
        actor.down = Math.max(0, actor.down - dt);
        if (actor.down <= 0) { actor.getup = 0.42; actor.invuln = Math.max(actor.invuln, 0.6); }
      } else if (actor.getup > 0) {
        actor.getup = Math.max(0, actor.getup - dt);
      }
    }
    // Brûlure (feu)
    if (actor.burning > 0) {
      actor.burning = Math.max(0, actor.burning - dt);
      actor.burnTick = (actor.burnTick || 0) + dt;
      if (Math.random() < dt * 22) {
        this.spawnParticle({ x: actor.body.pos.x + (Math.random() - 0.5) * actor.radius * 1.6, y: this.headY(actor) + Math.random() * actor.legs * 1.4, vx: (Math.random() - 0.5) * 40, vy: -90 - Math.random() * 110, life: 0.4, size: 5 + Math.random() * 5, color: Math.random() < 0.5 ? '#ffb347' : '#ff6b3c', type: 'flame', gravity: -160, drag: 1.4, add: true, shrink: false });
      }
      if (actor.burnTick >= 0.38) {
        actor.burnTick = 0;
        const tickDmg = 3 + (actor.maxHp || 100) * 0.004;
        this.damageActor(actor, tickDmg, { damageType: 'fire', dot: true, silent: true });
      }
    }
    // Flash i-frame visuel
    if (actor.isPlayer) actor.dodgeGlow = Math.max(0, (actor.dodgeGlow || 0) - dt);
  },

  // ───────────── Dégâts ─────────────
  damageActor(target, amount, opts = {}) {
    if (!target || !target.alive) return 0;
    if (target.isPlayer) {
      if (this.debug.invincible) return 0;
      if (target.dashInvuln > 0) {
        if (!opts.dot && (this.cooldowns.dodgeText || 0) <= 0) {
          this.spawnFloatText(this.player.body.pos.x, this.headY(this.player) - 10, 'ESQUIVE', { color: '#9fe8ff', size: 16 });
          this.cooldowns.dodgeText = 0.35;
        }
        return 0;
      }
      if (target.invuln > 0 || target.down > 0 || target.getup > 0) return 0;
    }
    let dmg = Number(amount) || 0;
    if (dmg <= 0) return 0;
    const def = target.def;
    if (opts.damageType === 'fire' && def && def.dragon) dmg *= 0.45;
    if (def && def.kind === 'boss' && opts.damageType === 'lightning') dmg *= 0.82;
    dmg = Math.max(1, Math.round(dmg));

    target.hp = Math.max(0, target.hp - dmg);
    target.hitFlash = Math.max(target.hitFlash || 0, opts.dot ? 0.06 : 0.16);
    if (target.isPlayer) {
      this.dmgFlash.p = 1;
      target.lastHurtAt = this.time;
    } else {
      this.dmgFlash.e = 1;
    }

    // Texte flottant
    if (!opts.dot || dmg >= 5) {
      const col = opts.color || (target.isPlayer ? '#ff8a74' : opts.damageType === 'fire' ? '#ffb05c' : opts.damageType === 'lightning' ? '#8fe9ff' : opts.crit ? '#ffe36b' : '#fff3dc');
      this.spawnFloatText(target.body.pos.x, this.headY(target), dmg, { color: col, size: opts.dot ? 14 : opts.crit ? 26 : clamp(16 + dmg * 0.14, 17, 30), crit: !!opts.crit, vy: opts.dot ? -64 : -96 });
    }

    const hp = opts.x ?? target.body.pos.x, hp2 = opts.y ?? (this.headY(target) + 26);
    if (!opts.dot) {
      const dir = opts.dir || { x: 0, y: -1 };
      const heavy = dmg >= 26 || opts.crit;
      // Particules d'impact
      this.burst(hp, hp2, heavy ? 12 : 6, {
        angle: Math.atan2(-dir.y, -dir.x), spread: 1.9, speed: heavy ? 280 : 190, life: 0.3,
        size: opts.damageType === 'lightning' ? 2.6 : 3.2,
        color: opts.damageType === 'lightning' ? ['#9ff3ff', '#fff3a0'] : opts.damageType === 'fire' ? ['#ffd27a', '#ff7a3c'] : ['#fff0cf', '#ffc46b', '#ffffff'],
        gravity: 220, type: 'spark',
      });
      if (heavy) this.spawnRing(hp, hp2, 6, 34 + Math.min(30, dmg), 0.24, opts.damageType === 'lightning' ? '#9ff3ff' : '#ffe3ae', 2.5);
      this.audio.play(heavy ? 'hit_heavy' : 'hit_light', 0.04);
      if (heavy) this.hitstopFor(opts.crit ? 0.055 : 0.032);
      this.screenShake(Math.min(11, (heavy ? 2.4 : 1.1) + dmg * 0.045));
      // Recul
      if (opts.dir && (opts.kb || 0) > 0) {
        const massFactor = target.isPlayer ? clamp(72 / Math.max(35, target.mass || 72), 0.4, 1.3) : clamp(86 / Math.max(20, target.mass || 70), 0.14, 1.5);
        const kb = opts.kb * massFactor * (opts.kbMult || 1);
        target.body.wake();
        target.body.vel.x += opts.dir.x * kb;
        target.body.vel.y += opts.dir.y * kb * 0.5 - Math.min(70, kb * 0.09);
      }
    }

    // Équilibre (joueur) / garde (monstres)
    if (!opts.dot) {
      const poiseDmg = opts.poise ?? (dmg * 0.36 + (opts.kb || 0) * 0.075);
      if (target.isPlayer) {
        target.balance -= poiseDmg; target.balanceDelay = 1.7;
        if (target.balance <= 0) {
          target.balance = target.maxBalance;
          target.balanceDelay = 2.4;
          if (opts.knockdown) this.knockdownActor(target, 0.95);
          else {
            target.stun = Math.max(target.stun || 0, 0.5);
            this.spawnFloatText(target.body.pos.x, this.headY(target) - 12, 'ÉTOURDI', { color: '#ffd27a', size: 17 });
            this.audio.play('stagger');
          }
        }
        const sfx = target.hurtSfxCd <= 0 ? 'hurt' : null;
        if (sfx) { this.audio.play(sfx, 0.12); target.hurtSfxCd = 0.24; }
      } else {
        const bossGuard = def && def.kind === 'boss' ? 0.74 : 1;
        target.poise -= poiseDmg * bossGuard; target.poiseDelay = 2.5;
        if (target.stun <= 0 && target.poise <= 0) {
          target.poise = target.maxPoise; target.poiseDelay = 3.6;
          const baseDur = def.kind === 'boss' ? 0.42 : def.kind === 'mini' ? 0.62 : 0.8;
          target.stun = Math.max(target.stun || 0, baseDur + (opts.crit ? 0.18 : 0));
          target.staggerCount = (target.staggerCount || 0) + 1;
          this.spawnFloatText(target.body.pos.x, this.headY(target) - 16, 'DÉSÉQUILIBRÉ', { color: '#ffe36b', size: 19, crit: true });
          this.spawnRing(target.body.pos.x, target.body.pos.y, 12, 84, 0.35, '#ffe36b', 3.5);
          this.audio.play('stagger');
          if (target.heldBody && (def.kind !== 'boss' || (opts.kb || 0) > 420)) this.disarmActor(target);
        }
      }
    }

    if (target.isPlayer) {
      if (opts.damageType === 'fire' && (opts.burn ?? false)) target.burning = Math.max(target.burning || 0, opts.burnTime || 1.2);
      if (target.hp <= 0) { this.killActor(target, opts); return dmg; }
    } else {
      if (opts.damageType === 'fire' && opts.burn !== false && (opts.burnTime || 0) > 0) target.burning = Math.max(target.burning || 0, opts.burnTime);
      if (target.hp <= 0) { this.killActor(target, opts); return dmg; }
      if (opts.attacker && opts.attacker.isPlayer) {
        this.save.totals.damage += dmg;
        const rel = opts.relativeThreat ?? this.relativeThreat(def);
        this.awardEffort('damage', dmg * 0.03 * clamp(rel, 0.1, 1.3), { pulse: false });
        this.combo.count++; this.combo.timer = 1.9; this.combo.damage += dmg;
        this.registerPlayerHitEffects(target, dmg, opts);
      }
    }
    return dmg;
  },

  registerPlayerHitEffects(target, dmg, opts) {
    // Enchantement Électricité : arc vers un autre ennemi / conducteur proche.
    const source = opts.sourceWeapon;
    if (source && source.weapon) {
      const ench = this.enchantForBody(source);
      if (ench === 'electricite' && (target.lastElecArc || -9) + 0.8 <= this.time) {
        target.lastElecArc = this.time;
        this.chainLightningFrom(target, dmg * 0.35, source);
        if (opts.onHit) opts.onHit({ electricite: true });
      }
    }
  },

  chainLightningFrom(target, amount, source) {
    let best = null, bestD = 140;
    for (const b of this.bodies) {
      if (!b || b === target.body || b === source) continue;
      if (b.heldBy) continue;
      let ok = false;
      if (b.kind === 'prop' && b.propDef && (b.propDef.material === 'iron' || b.propDef.explosive)) ok = true;
      if (b.actor && b.actor === this.enemy && b !== target.body) ok = true;
      if (!ok) continue;
      const d = Math.hypot(b.pos.x - target.body.pos.x, b.pos.y - target.body.pos.y);
      if (d < bestD) { bestD = d; best = b; }
    }
    const from = { x: target.body.pos.x, y: target.body.pos.y };
    const to = best ? { x: best.pos.x, y: best.pos.y } : { x: from.x + (Math.random() - 0.5) * 220, y: from.y - 60 - Math.random() * 80 };
    this.lightningBeam(from.x, from.y, to.x, to.y, '#9ff3ff', 3);
    this.audio.play('lightning', 0.1);
    if (best) {
      if (best.kind === 'prop') this.damageProp(best, Math.max(18, amount * 0.9), { attacker: this.player, silent: true, lightning: true });
      else if (best.actor) this.damageActor(best.actor, amount, { attacker: this.player, damageType: 'lightning', x: best.pos.x, y: best.pos.y, kb: 110, dir: { x: 0, y: -1 } });
    }
  },

  disarmActor(actor) {
    if (!actor || !actor.heldBody) return;
    const name = this.bodyName(actor.heldBody);
    this.dropHeld(actor, false);
    if (actor.heldBody && actor.heldBody.weapon) actor.heldBody.userData.lastOwner = actor;
    this.spawnFloatText(actor.body.pos.x, this.headY(actor) - 26, 'DÉSARMÉ', { color: '#ffcf6b', size: 16 });
    if (actor.isPlayer) this.toast(`${name} vous échappe !`, 'danger', 1400);
  },

  knockdownActor(actor, duration) {
    actor.down = duration; actor.getup = 0; actor.stun = 0;
    if (actor.pushing) this.cancelPush(actor);
    if (actor.dragging) this.cancelDrag(actor);
    if (actor.heldBody && actor.isPlayer) this.dropHeld(actor, true, true);
    actor.body.vel.x *= 0.45;
    actor.body.vel.y = Math.min(actor.body.vel.y, -170);
    actor.body.wake();
    this.spawnFloatText(actor.body.pos.x, this.headY(actor) - 10, 'À TERRE', { color: '#ffb15e', size: 20, crit: true });
    this.burst(actor.body.pos.x, -4, 10, { angle: -Math.PI / 2, spread: 2.4, speed: 170, life: 0.4, size: 3.4, color: '#d9c7ab', type: 'dust', gravity: 260 });
    this.audio.play('hit_heavy');
    this.screenShake(8);
  },

  killActor(target, opts = {}) {
    if (target.isPlayer) {
      this.player.alive = false; this.player.hp = 0;
      this.player.down = 99; this.player.getup = 0;
      if (this.player.heldBody) this.dropHeld(this.player, true);
      this.outcome = 'defeat'; this.outcomeTimer = 0; this.outcomeShown = false;
      this.slowmo = 1.4; this.screenShake(14);
      this.audio.play('defeat');
      this.lastResult = {
        victory: false, monsterId: this.encounterId, def: this.currentMonsterDef, time: this.time,
        statGain: { ...this.statGain }, effortGain: this.effortGainSinceStart(), loot: [],
      };
      this.saveNow();
      return;
    }
    const e = target.def;
    target.alive = false; target.hp = 0; target.stun = 0; target.strikeIntent = false;
    target.attackPhase = 'dead';
    const droppedIds = new Set();
    if (target.heldBody) {
      if (target.heldBody.weapon) droppedIds.add(target.heldBody.weapon.id);
      this.dropHeld(target, true);
    }
    const loot = [];
    const dropNames = [];
    // Armes intégrées : elles tombent intactes.
    let idx = 0;
    for (const integ of e.integrated || []) {
      if (droppedIds.has(integ.weaponId)) continue;
      droppedIds.add(integ.weaponId);
      const w = WEAPON_BY_ID[integ.weaponId];
      if (!w) continue;
      const wb = this.spawnWeaponBody(w, {
        x: target.body.pos.x + (idx - 1) * 34, y: -target.legs - 46 - idx * 10, angle: (Math.random() - 0.5) * 1.2,
        vx: (Math.random() - 0.5) * 200 + (idx - 0.5) * 80, vy: -300 - Math.random() * 90, angVel: (Math.random() - 0.5) * 6,
        friendly: false, source: 'loot',
      });
      wb.userData.lastOwner = null; wb.userData.thrower = null; wb.userData.loot = true;
      this.world.add(wb);
      loot.push(w); dropNames.push(w.name); idx++;
    }
    // Butin : petite récompense sonore / visuelle, portail.
    this.burst(target.body.pos.x, target.body.pos.y - target.legs * 0.5, 26, { speed: 300, life: 0.6, size: 4, color: ['#ffe36b', '#ffb347', '#ffffff', '#9ff3ff'], gravity: 300 });
    this.spawnRing(target.body.pos.x, target.body.pos.y - target.legs, 20, 170, 0.55, '#ffe36b', 4);
    if (this.portal) {
      this.portal.active = true; this.portal.anim = 0; this.portalHold = 0;
      this.audio.play('portal');
      this.spawnRing(this.portal.x, this.portal.y, 16, 120, 0.7, '#9fe8ff', 4);
    }

    const zone = this.currentZone;
    const firstClear = !this.save.cleared.includes(e.id);
    if (firstClear) this.save.cleared.push(e.id);
    this.save.defeated[e.id] = (this.save.defeated[e.id] || 0) + 1;
    let unlockedEnchant = null, unlockedZone = false;
    if (zone && e.id === zone.encounters[3] && firstClear) {
      if (!this.save.unlockedEnchants.includes(zone.enchantId)) {
        this.save.unlockedEnchants.push(zone.enchantId); unlockedEnchant = zone.enchantId;
      }
      const targetZones = Math.min(ZONES.length, zone.index + 2);
      if (this.save.zonesUnlocked < targetZones) { this.save.zonesUnlocked = targetZones; unlockedZone = true; }
    }
    this.addKillEffort(e);
    this.save.totals.wins = (this.save.totals.wins || 0) + 1;
    this.saveNow();
    this.outcome = 'victory'; this.outcomeTimer = 0; this.outcomeShown = false;
    this.slowmo = 1.15; this.screenShake(10);
    this.audio.play('victory');
    this.lastResult = {
      victory: true, monsterId: e.id, def: e, time: this.time, firstClear, unlockedEnchant, unlockedZone,
      statGain: { ...this.statGain }, effortGain: this.effortGainSinceStart(),
      loot: loot.map((w) => ({ id: w.id, name: w.name, special: !!w.special })),
      enemiesLeft: 0,
    };
    if (firstClear && e.kind === 'boss' && zone && zone.enchantId) {
      const ed = ENCHANT_DEFS[zone.enchantId];
      if (ed) this.toast(`Enchantement débloqué : ${ed.name}`, 'gold', 3000);
    }
  },

  effortGainSinceStart() {
    const s = this.startEffort || this.save.effort;
    return {
      force: Math.max(0, this.save.effort.force - s.force),
      speed: Math.max(0, this.save.effort.speed - s.speed),
      damage: Math.max(0, this.save.effort.damage - s.damage),
    };
  },

  // ───────────── Effets ─────────────
  updateEffects(dt, realDt) {
    const p = this.particles;
    for (let i = p.length - 1; i >= 0; i--) {
      const q = p[i];
      q.life -= dt;
      if (q.life <= 0) { p.splice(i, 1); continue; }
      q.vy += q.gravity * dt;
      if (q.drag) { const k = Math.max(0, 1 - q.drag * dt); q.vx *= k; q.vy *= k; }
      q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vrot * dt;
      if (q.type === 'flame') q.size += dt * 12;
    }
    for (let i = this.floatTexts.length - 1; i >= 0; i--) {
      const f = this.floatTexts[i];
      f.life -= dt; if (f.life <= 0) { this.floatTexts.splice(i, 1); continue; }
      f.y += f.vy * dt; f.vy *= Math.max(0, 1 - 2.4 * dt); f.x += f.drift * dt;
    }
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i]; r.life -= dt; if (r.life <= 0) this.rings.splice(i, 1);
    }
    for (let i = this.beams.length - 1; i >= 0; i--) {
      const b = this.beams[i]; b.life -= dt; if (b.life <= 0) this.beams.splice(i, 1);
    }
    this.shake *= Math.exp(-8.5 * realDt);
    if (this.shake < 0.06) this.shake = 0;
    this.dmgFlash.p = Math.max(0, this.dmgFlash.p - realDt * 2.6);
    this.dmgFlash.e = Math.max(0, this.dmgFlash.e - realDt * 2.6);
    if (this.combo && this.combo.timer > 0) {
      this.combo.timer -= realDt;
      if (this.combo.timer <= 0) { this.combo.count = 0; this.combo.damage = 0; }
    }
    if (this.portal) this.portal.anim += realDt;
    if (this.cooldowns.dodgeText) this.cooldowns.dodgeText = Math.max(0, this.cooldowns.dodgeText - realDt);
  },

  // ───────────── Impacts physiques ─────────────
  processImpacts(impacts, dt) {
    if (!impacts || !impacts.length) return;
    for (const imp of impacts) {
      const speed = Math.abs(imp.speed || 0);
      if (imp.type === 'floor' || imp.type === 'wall') {
        const b = imp.a;
        if (!b) continue;
        if (b.kind === 'weapon') this.onWeaponEnvironmentImpact(b, imp, speed);
        else if (b.kind === 'prop') this.onPropEnvironmentImpact(b, imp, speed);
      } else if (imp.type === 'body') {
        const { a, b } = imp;
        if (!a || !b) continue;
        if (a.kind === 'weapon' && b.kind === 'character' && b.actor) this.handleWeaponActorImpact(a, b.actor, imp);
        else if (b.kind === 'weapon' && a.kind === 'character' && a.actor) this.handleWeaponActorImpact(b, a.actor, imp);
        if (a.kind === 'weapon' && b.kind === 'prop') this.handleWeaponPropImpact(a, b, imp);
        else if (b.kind === 'weapon' && a.kind === 'prop') this.handleWeaponPropImpact(b, a, imp);
        if (a.kind === 'prop' && b.kind === 'character' && b.actor) this.handlePropActorImpact(a, b.actor, imp);
        else if (b.kind === 'prop' && a.kind === 'character' && a.actor) this.handlePropActorImpact(b, a.actor, imp);
      }
    }
  },

  weaponOwner(b) {
    const ud = b.userData || {};
    return b.heldBy || ud.thrower || ud.lastOwner || null;
  },

  weaponImpactDamage(w, speed, attacker) {
    const v = clamp(speed, HIT_MIN_SPEED, SPEED_DAMAGE_CAP);
    return DAMAGE_SCALE * w.coeff * Math.pow(v / 100, 1.75) * this.actorOffenseForImpact(attacker);
  },

  actorOffenseForImpact(actor) {
    if (!actor) return 1;
    if (actor.isPlayer) {
      const e = this.playerEffective();
      return (1 + e.damage / 100) * (1 + e.force / 1500);
    }
    return (1 + actor.force / 1400) * (0.55 + (actor.aggression || 1) * 0.045) * 1.12;
  },

  handleWeaponActorImpact(weaponBody, target, imp) {
    const w = weaponBody.weapon; if (!w || !target.alive) return;
    const ud = weaponBody.userData || {};
    const attacker = this.weaponOwner(weaponBody);
    if (!attacker || attacker === target || attacker.isPlayer === target.isPlayer) return;
    if (weaponBody.ignoreActor === target && weaponBody.ignoreTimer > 0) return;
    const point = imp.point || weaponBody.pos;
    const wv = weaponBody.velocityAt(point.x, point.y);
    const tv = target.body.vel;
    const rel = Math.hypot(wv.x - tv.x, wv.y - tv.y);
    const speed = Math.max(Math.abs(imp.speed || 0), rel, Math.hypot(weaponBody.vel.x - tv.x, weaponBody.vel.y - tv.y));
    if (speed < HIT_MIN_SPEED) return;
    const last = ud.hitMap ? (ud.hitMap.get(target.id) || -99) : -99;
    const cd = weaponBody.heldBy ? 0.26 : 0.2;
    if (this.time - last < cd) return;
    ud.hitMap.set(target.id, this.time);
    let dmg = this.weaponImpactDamage(w, speed, attacker);
    const dir = { x: Math.sign(wv.x || weaponBody.vel.x || (target.body.pos.x - weaponBody.pos.x)) || 1, y: -0.16 };
    const kb = 120 + Math.min(520, speed * 0.42) * clamp(w.mass / 12, 0.35, 2.6) + (w.special === 'propulsive' ? 160 : 0);
    const opts = {
      x: point.x, y: point.y, dir, kb, speed, attacker, damageType: 'weapon', sourceWeapon: weaponBody,
      crit: false, poise: undefined,
    };
    // Effets de carte
    if (w.special === 'card' && ud.friendly && attacker.isPlayer) {
      const eff = ud.cardEffect;
      ud.cardResolved = true;
      if (eff) {
        dmg *= eff.mult || 1;
        if (eff.id === 'crit') opts.crit = true;
        if (eff.id === 'pierce' && eff.kb) opts.kbMult = eff.kb;
        if (eff.id === 'bolt') {
          this.lightningBeam(point.x, point.y, target.body.pos.x, target.body.pos.y - target.legs, '#ffe36b', 4);
          this.chainLightningFrom(target, dmg * 0.55, weaponBody);
          this.audio.play('lightning', 0.08);
        }
        if (eff.id === 'blast') { opts.onHit = () => this.explodeAt(point.x, point.y, dmg * 0.6, { radius: 105, source: 'card', attacker }); }
      }
    }
    const dealt = this.damageActor(target, dmg, opts);
    if (dealt > 0 && attacker.isPlayer) {
      // Batte électrique : onde de choc
      if (w.special === 'bat' && (attacker.specialCd || 0) <= 0) {
        attacker.specialCd = 0.7;
        this.electricDischarge(attacker, point, target, dealt);
      }
      // Enchantement Onde de choc
      if (this.enchantForBody(weaponBody) === 'impact' && speed > 350 && (attacker.impactCd || 0) <= 0) {
        attacker.impactCd = 0.6;
        this.spawnRing(point.x, point.y, 12, 86, 0.3, '#ffb070', 4);
        this.burst(point.x, point.y, 14, { speed: 300, life: 0.35, size: 3, color: ['#ffd9a0', '#ff9d6c'], gravity: 120 });
        this.screenShake(4);
        if (target.alive) this.damageActor(target, dealt * 0.35, { attacker, dir: { x: dir.x, y: -0.6 }, kb: 260, damageType: 'impact', silent: true, dot: true });
        for (const o of this.bodies.slice()) {
          if (!o || o === target.body || o === weaponBody || o.kind !== 'prop' || o.heldBy) continue;
          if (Math.hypot(o.pos.x - point.x, o.pos.y - point.y) < 80) this.damageProp(o, Math.max(14, dealt * 0.3), { attacker, silent: true });
        }
      }
      if (opts.onHit && w.special === 'card') opts.onHit();
    } else if (dealt > 0 && opts.onHit) opts.onHit();
  },

  electricDischarge(attacker, point, target, dealt) {
    const radius = 120;
    this.audio.play('lightning', 0.06);
    this.screenShake(4);
    this.spawnRing(point.x, point.y, 16, radius, 0.3, '#ffe36b', 4);
    this.burst(point.x, point.y, 14, { speed: 300, life: 0.3, size: 2.8, color: ['#ffe36b', '#9ff3ff', '#ffffff'], gravity: 80 });
    if (target && target.alive) {
      this.lightningBeam(point.x, point.y, target.body.pos.x, target.body.pos.y - target.legs, '#ffe36b', 4);
      this.damageActor(target, dealt * 0.45, { attacker, dir: { x: Math.sign(target.body.pos.x - point.x) || 1, y: -0.4 }, kb: 210, damageType: 'lightning', dot: true, silent: true, noElectricChain: true });
    }
    for (const o of this.bodies.slice()) {
      if (!o || o.kind !== 'prop' || o.heldBy) continue;
      if (Math.hypot(o.pos.x - point.x, o.pos.y - point.y) <= radius) {
        this.lightningBeam(point.x, point.y, o.pos.x, o.pos.y, '#ffe36b', 3);
        this.damageProp(o, dealt * 0.45, { attacker, lightning: true, silent: true });
      }
    }
  },

  // ───────────── Portail & bonus ─────────────
  updatePortal(dt) {
    if (!this.portal) return;
    if (!this.portal.active) { this.portalHold = 0; return; }
    const p = this.player;
    if (!p || !p.alive) return;
    const dx = Math.abs(p.body.pos.x - this.portal.x);
    const near = dx < 46 && p.body.pos.y > -140;
    if (near) {
      this.portalHold = (this.portalHold || 0) + dt;
      if (this.portalHold >= 0.85) {
        this.portalHold = 0;
        this.exitArena('portal');
      }
    } else {
      this.portalHold = Math.max(0, (this.portalHold || 0) - dt * 2.5);
    }
  },

  updateBonusPickups(dt) {
    const p = this.player;
    for (const pk of this.bonusPickups) {
      if (pk.taken) {
        pk.respawn -= dt;
        if (pk.respawn <= 0) { pk.taken = false; pk.bob = Math.random() * 6; }
        continue;
      }
      pk.bob += dt;
      if (!p || !p.alive) continue;
      const cy = pk.y + Math.sin(pk.bob * 2.2) * 7;
      if (Math.hypot(p.body.pos.x - pk.x, p.body.pos.y - 30 - cy) < 40 + p.radius) {
        const def = BONUS_DEFS[pk.type];
        if (!def) continue;
        p.bonus = pk.type; p.bonusTimer = def.duration; p.bonusElapsed = 0;
        pk.taken = true; pk.respawn = 26;
        this.audio.play('bonus');
        this.spawnRing(pk.x, cy, 10, 78, 0.4, def.color, 3.5);
        this.burst(pk.x, cy, 18, { speed: 220, life: 0.5, size: 3.2, color: [def.color, '#ffffff'], gravity: -60 });
        this.spawnFloatText(p.body.pos.x, this.headY(p) - 14, def.name, { color: def.color, size: 18 });
        this.toast(`${def.name} — ${def.effects} (${def.duration} s)`, 'info', 2400);
      }
    }
  },

  exitArena(reason = 'map') {
    if (this.state !== 'arena') return;
    this.saveNow();
    this.state = 'campaign';
    this.paused = false;
    this.pendingExit = false;
    if (this.currentZone) this.previewZone = this.currentZone;
    if (this.callbacks.onExitArena) this.callbacks.onExitArena(reason);
  },

  // ───────────── Attaque auto (mode tactile simplifié) ─────────────
  autoAttackSimplified(dt) {
    const p = this.player, inp = this.input, w = p && p.heldBody && p.heldBody.weapon;
    if (!p || !p.alive || this.input.mode !== 'touch' || this.input.touchMode !== 'simplified') return;
    if (!w || !this.enemy || !this.enemy.alive) return;
    if (w.special === 'propulsive' || w.special === 'axe') return;
    p.autoAttackT = (p.autoAttackT || 0) - dt;
    const dx = this.enemy.body.pos.x - p.body.pos.x;
    const dist = Math.abs(dx);
    const reach = w.ranged ? 520 : w.length * 0.6 + 90;
    if (p.autoAttackT <= 0 && inp.primaryHeld && dist < reach) {
      const enemyAbove = this.enemy.body.pos.y < p.body.pos.y - 90;
      if (w.ranged || w.flame || w.special === 'card') {
        if (this.enemy.body.pos.y < p.body.pos.y - 120) return;
        this.attemptFireGun ? null : null;
        if (w.ranged) this.attemptFireGun(p, p.heldBody);
        else if (w.flame) this.sprayFlame(p, p.heldBody, dt);
        else this.throwHeld(p);
        p.autoAttackT = w.ranged ? w.ranged.cooldown : w.flame ? 0.15 : 0.45;
      } else {
        this.applySwingKick(p, p.heldBody);
        p.strikePulse = 0.24;
        p.autoAttackT = 0.38 + Math.min(0.3, Math.sqrt(w.mass) * 0.045);
      }
    }
  },
});
