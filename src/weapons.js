// PHYSICIA — actions primaires, lancers, armes spéciales, armes à feu, carte, hache.
import { Game, GRAVITY, FIXED_DT, DAMAGE_SCALE } from './game.js';
import { V, clamp, wrapAngle, angleDelta, TAU } from './physics.js';
import { WEAPON_BY_ID, BONUS_KEYS, BONUS_DEFS, PROP_DEFS } from './data.js';

export function actorOffense(game, actor) {
  if (!actor) return 1;
  if (actor.isPlayer) {
    const e = game.playerEffective();
    return (1 + e.damage / 100) * (1 + e.force / 1500);
  }
  return (1 + actor.force / 1400) * (0.55 + (actor.aggression || 1) * 0.045) * 0.62;
}

Object.assign(Game.prototype, {
  tickPrimitiveTimers(dt, canAct) {
    const p = this.player;
    p.strikeIntent = false; p.primaryHeldTime = 0;
    p.thrusting = false; p.flaming = false;
    if (!canAct) { if (p.axe && p.axe.phase === 'charging') this.cancelOrbCharge(p); }
  },

  processPrimaryInput(dt, canAct) {
    const p = this.player, inp = this.input;
    const b = p.heldBody, w = b ? b.weapon : null;
    if (!canAct) { this.tickPrimitiveTimers(dt, false); return; }
    const eff = this.playerEffective();
    // Bonus d'intention de frappe : bouton principal, stick droit tactile, ou oscillation auto en mode simplifié.
    const rs = inp.rightStick;
    const rsActive = inp.mode === 'touch' && inp.touchMode !== 'simplified' && inp.rightStickActive && Math.hypot(rs.x, rs.y) > 0.3;
    let simplifiedThreat = false;
    if (inp.mode === 'touch' && inp.touchMode === 'simplified' && this.enemy && this.enemy.alive) {
      simplifiedThreat = Math.abs(this.enemy.body.pos.x - p.body.pos.x) < 430;
    }
    p.strikeIntent = !!inp.primaryHeld || rsActive || simplifiedThreat;
    if (inp.primaryJust) { p.primaryDownAt = 0; p.primaryHeldTime = 0; p.primaryDown = true; }
    if (inp.primaryHeld) p.primaryHeldTime = (p.primaryHeldTime || 0) + dt;

    // 1) Tape sémantique (mode direct / clic rapide unifié)
    if (inp.primaryTap) this.quickAction(w, b);

    // 2) Démarrage de charge explicite (mode direct, double appui)
    if (inp.forceCharge && w && w.special === 'axe') this.startAxeCharge();

    // 3) Appui brut (souris, F, bouton tactile standard)
    if (inp.primaryJust) {
      if (w && w.special === 'axe') { /* attendre seuil ou relâchement */ }
      else if (w && w.special === 'card') this.throwHeld(p);
      else if (w && w.ranged) this.attemptFireGun(p, b);
      else if (w && w.flame) this.sprayFlame(p, b, dt);
      else if (w && w.special === 'propulsive') { p.thrusting = true; }
      else if (w) { this.applySwingKick(p, b); p.strikePulse = 0.24; }
      else this.doPunch(p);
    }
    if (inp.primaryHeld) {
      if (w && w.special === 'axe') {
        if (p.axe.phase !== 'charging' && p.primaryHeldTime >= 0.28) this.startAxeCharge();
      } else if (w && w.ranged) {
        if (!inp.primaryJust) this.attemptFireGun(p, b);
      } else if (w && w.flame) {
        if (!inp.primaryJust) this.sprayFlame(p, b, dt);
      } else if (w && w.special === 'propulsive') {
        p.thrusting = true;
      } else if (w && w.special === 'card') {
        // relance automatique tant que le bouton reste enfoncé et qu'une carte est revenue en main
        if (!inp.primaryJust) this.throwHeld(p);
      }
    }
    if (inp.primaryReleased) {
      if (w && w.special === 'axe') {
        if (p.axe.phase === 'charging') this.launchAxeOrb();
        else if ((p.primaryHeldTime || 0) < 0.30) this.tryAxeLightning();
      }
      if (w && w.special === 'propulsive') p.thrusting = false;
      p.primaryDown = false; p.primaryHeldTime = 0;
    }
    // Recharge du réservoir de lance-flammes quand on ne crache pas
    if (w && w.flame && b) {
      if (!p.flaming) b.userData.fuel = Math.min(w.ammoMax, (b.userData.fuel || 0) + w.flame.regen * dt);
    }
    // Avancement de la charge de boule (indépendant du déplacement)
    if (p.axe.phase === 'charging') {
      if (!(w && w.special === 'axe')) { this.cancelOrbCharge(p); }
      else {
        const ax = p.axe;
        ax.t += dt;
        ax.charge = clamp(0.12 + 0.88 * (ax.t / 1.2), 0.12, 1);
        ax.dir.x = Math.cos(p.aimAngle); ax.dir.y = Math.sin(p.aimAngle);
        if (ax.charge >= 1 && !ax.fullAnnounced) {
          ax.fullAnnounced = true; this.audio.play('charge');
          this.spawnRing(this.player.body.pos.x, this.player.body.pos.y, 20, 70, 0.3, '#9ff3ff', 3);
        }
        if (Math.random() < dt * 32) {
          const c = this.orbHoldPos(p, ax);
          this.spawnParticle({ x: c.x + (Math.random() - 0.5) * (18 + 22 * ax.charge), y: c.y + (Math.random() - 0.5) * (18 + 22 * ax.charge), vx: (Math.random() - 0.5) * 80, vy: (Math.random() - 0.5) * 80, life: 0.28, size: 2.6 + ax.charge * 2, color: Math.random() < 0.5 ? '#6fe7ff' : '#fff3b0', type: 'glow', gravity: 0, add: true });
        }
      }
    }
  },

  orbHoldPos(p, ax) {
    const dist = 62 + 26 * (ax.charge || 0);
    return { x: p.hand.x + ax.dir.x * dist, y: p.hand.y + ax.dir.y * dist };
  },

  quickAction(w, b) {
    const p = this.player;
    if (w && w.special === 'axe') this.tryAxeLightning();
    else if (w && w.ranged) this.attemptFireGun(p, b);
    else if (w && w.special === 'card') this.throwHeld(p);
    else if (w && w.flame) this.sprayFlame(p, b, FIXED_DT);
    else if (w && w.special === 'propulsive') { p.thrusting = true; }
    else if (w) { p.strikePulse = 0.24; p.strikeIntent = true; this.applySwingKick(p, b); }
    else this.doPunch(p);
  },

  /** Impulsion angulaire de frappe : petite préparation à contre-sens, puis le couple physique ramène l'arme vers la visée. */
  applySwingKick(actor, body) {
    if (!body || !body.weapon) return;
    if ((actor.swingKickCd || 0) > 0) return;
    const w = body.weapon;
    const Jn = body.mass * Math.pow(w.length / 100, 2);
    const kick = 9.5 * Math.pow(1 + Jn, -0.35);
    const diff = wrapAngle(actor.aimAngle - body.angle);
    let sign = Math.abs(diff) > 0.15 ? -Math.sign(diff) : -((actor.swingSide || 1));
    actor.swingSide = -(actor.swingSide || 1);
    body.wake();
    body.angVel += sign * kick;
    actor.swingKickCd = 0.17;
  },

  // ───────────── Lancement ─────────────
  throwHeld(actor) {
    const p = actor;
    const b = actor.heldBody;
    if (!b) return false;
    if ((actor.interactCd || 0) > 0 && actor.isPlayer) return false;
    const def = b.weapon || b.propDef;
    const isWeapon = !!b.weapon;
    const eff = this.playerEffective();
    const req = this.liftReqOf(b);
    let speed = (520 * Math.pow(Math.max(1, eff.force) / Math.max(1, req), 0.35)) / (1 + Math.sqrt(b.mass) / 11);
    speed = clamp(speed, 130, 1450) * eff.throwMult;
    const w = b.weapon;
    if (w) {
      const enchant = this.enchantForBody(b);
      if (enchant === 'acceleration') speed *= 1.15;
    }
    const dir = { x: Math.cos(actor.aimAngle), y: Math.sin(actor.aimAngle) };
    // Libération
    if (actor.dragging) this.cancelDrag(actor);
    if (actor.pushing) this.cancelPush(actor);
    b.heldBy = null; actor.heldBody = null;
    b.gravityFactor = 1; b.wake();
    b.ignoreActor = actor; b.ignoreTimer = 0.14;
    b.userData.friendly = !!actor.isPlayer; b.userData.thrower = actor; b.userData.throwTime = this.time; b.userData.lastOwner = actor;
    b.userData.thrown = true; b.userData.hasHitSinceThrow = false;
    if (b.userData.hitMap) b.userData.hitMap.clear();
    if (b.userData.hitCount) b.userData.hitCount.clear();
    if (b.userData.hitTimes) b.userData.hitTimes.clear();
    if (!isWeapon) { b.userData.lastThrower = actor; b.userData.thrownAt = this.time; }
    b.userData.willReturn = false; b.userData.returning = false; b.userData.returnAt = 0; b.userData.returnSince = 0;
    b.userData.willReturn = false;
    delete b.userData.boomerang;
    // Vitesse de lancer + héritage d'une partie de l'élan du porteur.
    b.vel.x = dir.x * speed + actor.body.vel.x * 0.35;
    b.vel.y = dir.y * speed + actor.body.vel.y * 0.25;
    const spinMag = isWeapon ? clamp(210 / Math.sqrt(Math.max(0.2, b.mass)) + (b.mass < 2 ? 8 : 0), 1.2, 20) : clamp(120 / Math.sqrt(b.mass), 1.5, 11);
    b.angVel = spinMag * (Math.cos(actor.aimAngle) >= 0 ? 1 : -1);
    // Arme spéciale Hache : retour automatique inconditionnel (A)
    if (w && w.special === 'axe') {
      b.userData.willReturn = true; b.userData.axeReturn = true; b.userData.returnAt = this.time + 0.45;
    }
    // Enchantement Boomerang
    const enchant = isWeapon ? this.enchantForBody(b) : null;
    if (enchant === 'boomerang' && !(w && w.special === 'axe')) {
      b.userData.willReturn = true; b.userData.boomerang = true; b.userData.returnAt = this.time + 0.55;
    }
    // Carte : effet aléatoire + réapparition
    if (w && w.special === 'card') {
      let r = Math.random() * 100, acc = 0, effect = w.cardEffects[0];
      for (const e of w.cardEffects) { acc += e.weight; if (r <= acc) { effect = e; break; } }
      b.userData.cardEffect = effect; b.userData.cardResolved = false; b.userData.hasHitSinceThrow = false;
      actor.cardHeldId = null;
      if (effect.returns) {
        b.userData.willReturn = true; b.userData.boomerang = true; b.userData.returnAt = this.time + 0.38;
        actor.cardRespawn = 0; actor.cardAutoId = null;
      } else {
        actor.cardRespawn = 0.45; actor.cardAutoId = 'carte';
      }
      this.floatTexts.push({ x: b.pos.x, y: b.pos.y - 26, vy: -68, life: 0.85, maxLife: 0.85, text: effect.label, color: effect.color, size: 16, weight: 900, crit: false, drift: 0 });
      this.audio.play('card');
    } else {
      this.audio.play('throw');
    }
    actor.heldGrip = 0; actor.heldStrain = 0;
    if (actor.isPlayer) {
      actor.primaryHeldTime = 0;
      if (actor.axe.phase === 'charging') actor.axe.phase = 'idle';
      this.save.totals.throws++;
      const relObj = clamp(req / Math.max(1, eff.force), 0.05, 1.3);
      this.awardEffort('force', (0.7 + 0.45 * Math.sqrt(b.mass)) * relObj, { pulse: false });
      this.awardEffort('speed', 0.35 + 0.25 * relObj, { pulse: false });
      this.spawnRing(actor.hand.x, actor.hand.y, 8, 34, 0.25, '#ffe6b0', 2);
      this.burst(actor.hand.x + dir.x * 14, actor.hand.y + dir.y * 14, 5, { angle: Math.atan2(dir.y, dir.x), spread: 0.9, speed: 160, life: 0.28, size: 2.6, color: ['#ffe6b0', '#ffd08a'], gravity: 120 });
    }
    return true;
  },

  /** Retour automatique (hache, boomerang), réapparition des cartes, expiration. */
  updateFlyingWeapons(dt) {
    const p = this.player;
    if (!p) return;
    // Réapparition de la Carte
    if (p.cardAutoId && p.cardRespawn > 0) {
      p.cardRespawn -= dt;
      if (p.cardRespawn <= 0 && p.alive && !p.heldBody && !p.pushing && !p.dragging && p.down <= 0) {
        const def = WEAPON_BY_ID.carte;
        const nb = this.spawnWeaponBody(def, { x: p.hand.x, y: p.hand.y, angle: p.aimAngle, friendly: true, source: 'card-summon' });
        this.world.add(nb); p.cardAutoId = null; p.cardRespawn = 0;
        this.attachHeld(p, nb, true);
        this.burst(nb.pos.x, nb.pos.y, 8, { speed: 110, life: 0.3, size: 2.4, color: ['#fff3d6', '#ff8f8f'], gravity: 0 });
        this.spawnRing(nb.pos.x, nb.pos.y, 4, 28, 0.28, '#ffe6b0', 2);
      }
    }
    for (let i = this.bodies.length - 1; i >= 0; i--) {
      const b = this.bodies[i];
      if (!b || !b.userData) continue;
      const ud = b.userData;
      // Cartes : disparition après impact / expiration
      if (b.weapon && b.weapon.id === 'carte' && ud.thrown && ud.friendly) {
        ud.age = (ud.age || 0) + dt;
        if ((ud.cardResolved && ud.age > 0.15) || ud.age > 2.4) {
          this.burst(b.pos.x, b.pos.y, 5, { speed: 70, life: 0.3, size: 2.2, color: ['#fff3d6', '#ffd68a'], gravity: 0 });
          this.world.remove(b);
        }
        continue;
      }
      if (!ud.willReturn && !ud.returning) continue;
      // Retour
      if (ud.willReturn && !ud.returning && (this.time >= ud.returnAt || ud.hasHitSinceThrow)) {
        ud.returning = true; ud.returnSince = this.time; ud.gravityFactor = 0.04; b.wake();
      }
      if (!ud.returning) continue;
      if (this.time - ud.returnSince > 4.5) {
        ud.returning = false; ud.willReturn = false; b.gravityFactor = 1; b.ignoreActor = null; ud.boomerang = false;
        continue;
      }
      if (b.heldBy) continue;
      b.gravityFactor = 0.04; b.ignoreActor = p; b.ignoreTimer = 0.1; b.wake();
      const tx = p.hand.x, ty = p.hand.y;
      const dx = tx - b.pos.x, dy = ty - b.pos.y, dist = Math.hypot(dx, dy) || 1;
      const ax = dx * 26 - b.vel.x * 5.2, ay = dy * 26 - b.vel.y * 5.2;
      b.vel.x += clamp(ax, -4200, 4200) * dt; b.vel.y += clamp(ay, -4200, 4200) * dt;
      b.angVel += (ud.axeReturn ? 6 : 12) * dt;
      if (Math.random() < dt * 45) this.spawnParticle({ x: b.pos.x, y: b.pos.y, vx: (Math.random() - 0.5) * 80, vy: (Math.random() - 0.5) * 80, life: 0.24, size: 2.6, color: (b.weapon && b.weapon.special === 'axe') ? '#7de9ff' : '#d9f7a8', type: 'glow', gravity: 0, add: true });
      const req = this.liftReqOf(b);
      if (dist < 54 && p.alive && !p.heldBody && !p.pushing && !p.dragging && p.down <= 0 && this.playerEffective().force >= req) {
        ud.returning = false; ud.willReturn = false; ud.axeReturn = false; ud.boomerang = false; ud.thrown = false;
        b.gravityFactor = 1; b.ignoreActor = null; b.ignoreTimer = 0;
        b.vel.x *= 0.2; b.vel.y *= 0.2;
        this.attachHeld(p, b, true);
        this.audio.play('pickup');
        this.spawnRing(b.pos.x, b.pos.y, 6, 36, 0.28, (b.weapon && b.weapon.special === 'axe') ? '#7de9ff' : '#d9f7a8', 2);
        if (b.weapon && b.weapon.special === 'card') { p.cardAutoId = null; p.cardRespawn = 0; }
      }
    }
  },
});

Object.assign(Game.prototype, {
  // ───────────── Armes à feu ─────────────
  attemptFireGun(actor, held) {
    const b = held || actor.heldBody;
    if (!b || !b.weapon || !b.weapon.ranged) return false;
    const w = b.weapon, r = w.ranged, ud = b.userData;
    if ((actor.gunCd || 0) > 0) return false;
    if ((ud.ammo || 0) <= 0) {
      if (actor.isPlayer) {
        actor.gunCd = 0.35;
        if ((this.cooldowns.toastHeavy || 0) <= 0) { this.toast('Chargeur vide — les munitions se rechargent hors de l’arène.', 'info', 1800); this.cooldowns.toastHeavy = 2; this.audio.play('break_fail'); }
      }
      return false;
    }
    ud.ammo -= 1;
    actor.gunCd = r.cooldown;
    const muzzle = b.localToWorld(w.length * 0.48, 0);
    const dirAngle = actor.aimAngle;
    const dx = Math.cos(dirAngle), dy = Math.sin(dirAngle);
    const isCannon = w.kind === 'cannon';
    this.fireWeaponProjectile(actor, w, muzzle, dirAngle);
    // Recul : l'arme recule, le porteur aussi (physique)
    b.wake(); b.vel.x -= dx * r.recoil; b.vel.y -= dy * r.recoil;
    const bodyKick = r.recoil * (actor.isPlayer ? 0.26 : 0.55);
    actor.body.vel.x -= dx * bodyKick; actor.body.vel.y = Math.min(actor.body.vel.y, 0) - dy * 0; if (!actor.body.onGround) actor.body.vel.y -= dy * bodyKick * 0.4;
    this.audio.play(isCannon ? 'cannon' : 'gun');
    this.burst(muzzle.x, muzzle.y, isCannon ? 16 : 8, { angle: dirAngle, spread: 0.5, speed: isCannon ? 420 : 260, life: 0.25, size: isCannon ? 4.5 : 3, color: ['#fff2c2', '#ffb347', '#ff7a3c'], gravity: 160 });
    this.spawnParticle({ x: muzzle.x, y: muzzle.y, vx: dx * 80, vy: dy * 80, life: 0.09, size: isCannon ? 22 : 12, color: '#fff1c4', type: 'glow', gravity: 0, add: true });
    if (isCannon) { this.screenShake(actor.isPlayer ? 7 : 4); this.spawnRing(muzzle.x, muzzle.y, 6, 46, 0.22, '#ffcf8a', 3); }
    // Recul du canon : petite poussée opposée au tir
    return true;
  },

  // ───────────── Lance-flammes draconique (joueur) ─────────────
  sprayFlame(actor, held, dt) {
    const b = held, w = b && b.weapon;
    if (!w || !w.flame) return;
    const ud = b.userData, f = w.flame;
    if ((ud.fuel || 0) <= 0) {
      if (actor.isPlayer && (this.cooldowns.toastHeavy || 0) <= 0) { this.toast('Réservoir vide — il se recharge quand vous ne tirez pas.', 'info', 1600); this.cooldowns.toastHeavy = 2.2; }
      return;
    }
    actor.flaming = true;
    ud.fuel = Math.max(0, ud.fuel - f.drain * dt);
    const muzzle = b.localToWorld(w.length * 0.46, 0);
    const dir = actor.aimAngle;
    // Particules de flamme
    if (Math.random() < dt * 70) {
      const spread = (Math.random() - 0.5) * 2 * f.cone;
      const ang = dir + spread;
      const sp = 420 + Math.random() * 280;
      this.spawnParticle({ x: muzzle.x, y: muzzle.y, vx: Math.cos(ang) * sp + actor.body.vel.x * 0.4, vy: Math.sin(ang) * sp - 60, life: 0.34 + Math.random() * 0.22, size: 7 + Math.random() * 7, color: ['#ffe07a', '#ff9a3c', '#ff5a2a', '#ffc04a'][Math.floor(Math.random() * 4)], type: 'flame', gravity: -140, drag: 1.6, add: true, shrink: false });
    }
    // Dégâts périodiques dans le cône
    actor.flameTick = (actor.flameTick || 0) - dt;
    if (actor.flameTick <= 0) {
      actor.flameTick = f.tick;
      const off = actorOffense(this, actor);
      const base = DAMAGE_SCALE * f.coeff * Math.pow(430 / 100, 2) * off * (actor.isPlayer ? 1 : 0.7);
      const e = this.enemy;
      if (e && e.alive && e !== actor) {
        const tx = e.body.pos.x - muzzle.x, ty = e.body.pos.y - muzzle.y, d = Math.hypot(tx, ty);
        if (d < f.range + e.body.r && Math.abs(angleDelta(Math.atan2(ty, tx), dir)) < f.cone + Math.atan2(e.body.r, Math.max(40, d))) {
          this.damageActor(e, base / 2.2, { x: e.body.pos.x, y: e.body.pos.y, dir: { x: Math.cos(dir), y: Math.sin(dir) }, kb: 40, speed: 430, attacker: actor, damageType: 'fire', hitKey: 'flame' });
          e.burning = 1.4;
        }
      }
      for (const o of this.bodies.slice()) {
        if (!o || o.kind !== 'prop' || o.heldBy || o === held) continue;
        const tx = o.pos.x - muzzle.x, ty = o.pos.y - muzzle.y, d = Math.hypot(tx, ty);
        if (d < f.range * 0.85 && Math.abs(angleDelta(Math.atan2(ty, tx), dir)) < f.cone + 0.15) {
          this.damageProp(o, base * 0.55, { dir: { x: Math.cos(dir), y: Math.sin(dir) }, fire: true, attacker: actor, silent: true });
        }
      }
    }
  },

  // ───────────── Corps à corps à mains nues ─────────────
  doPunch(p) {
    if (p.punchCd > 0 || p.down > 0 || p.getup > 0) return;
    p.punchCd = 0.34; p.strikePulse = 0.22;
    const eff = this.playerEffective();
    const dir = { x: Math.cos(p.aimAngle), y: Math.sin(p.aimAngle) };
    const reach = 62;
    this.audio.play('hit_light', 0.2);
    this.burst(p.hand.x + dir.x * 28, p.hand.y + dir.y * 20, 4, { angle: p.aimAngle, spread: 0.8, speed: 180, life: 0.2, size: 2.4, color: '#fff0cf', gravity: 100 });
    const e = this.enemy;
    const off = actorOffense(this, p);
    const baseDmg = 12 * off;
    const kb = 300 * (1 + eff.force / 300) * eff.kbMult;
    if (e && e.alive) {
      const dx = e.body.pos.x - (p.body.pos.x + dir.x * 34), dy = e.body.pos.y - (p.body.pos.y - 6);
      const d = Math.hypot(dx, dy);
      if (d < reach + e.body.r && (dir.x * (e.body.pos.x - p.body.pos.x) + dir.y * (e.body.pos.y - p.body.pos.y)) > -10) {
        this.damageActor(e, baseDmg, { x: e.body.pos.x - Math.sign(dx || dir.x) * e.body.r * 0.5, y: e.body.pos.y, dir, kb, speed: 320, attacker: p, damageType: 'punch', hitKey: 'punch' });
        this.hitstopFor(0.035);
        return;
      }
    }
    // Frapper un baril / une caisse au passage
    for (const o of this.bodies) {
      if (!o || o.heldBy || (o.kind !== 'prop')) continue;
      const dx = o.pos.x - (p.body.pos.x + dir.x * 42), dy = o.pos.y - p.hand.y;
      if (Math.hypot(dx, dy) < 44 + o.boundsRadius()) {
        this.damageProp(o, baseDmg * 0.8, { dir, fire: false, attacker: p, silent: false });
        o.wake(); o.vel.x += dir.x * kb * 0.9; o.vel.y -= 60;
        break;
      }
    }
  },

  // ───────────── Hache de guerre électrique : B (éclairs) et C (boule) ─────────────
  tryAxeLightning() {
    const p = this.player, b = p.heldBody, w = b && b.weapon;
    if (!w || w.special !== 'axe') return;
    if ((p.lightningCd || 0) > 0) return;
    p.lightningCd = 0.7;
    const eff = this.playerEffective();
    const off = actorOffense(this, p);
    const origin = b.localToWorld(w.length * 0.42, 0);
    const targets = [];
    const e = this.enemy;
    if (e && e.alive) targets.push({ kind: 'enemy', obj: e, x: e.body.pos.x, y: e.body.pos.y });
    // Propage l'arc à des barils / objets métalliques proches (conducteurs)
    let last = targets[0] || { x: origin.x, y: origin.y };
    for (let step = 0; step < 2; step++) {
      let best = null, bestD = 250;
      for (const o of this.bodies) {
        if (!o || o.heldBy || o.kind !== 'prop' || targets.some((t) => t.obj === o)) continue;
        const cond = o.propDef && (o.propDef.explosive || o.propDef.material === 'iron');
        if (!cond) continue;
        const d = Math.hypot(o.pos.x - last.x, o.pos.y - last.y);
        if (d < bestD) { bestD = d; best = o; }
      }
      if (!best) break;
      targets.push({ kind: 'prop', obj: best, x: best.pos.x, y: best.pos.y });
      last = best;
    }
    if (!targets.length) {
      // Pas de cible : petit arc décoratif dans la direction visée
      const ex = origin.x + Math.cos(p.aimAngle) * 160, ey = origin.y + Math.sin(p.aimAngle) * 160;
      this.lightningBeam(origin.x, origin.y, ex, ey, '#7de9ff', 3);
      this.audio.play('lightning');
      return;
    }
    let prev = origin;
    targets.forEach((t, i) => {
      this.lightningBeam(prev.x, prev.y, t.x, t.y, i === 0 ? '#9ff3ff' : '#ffe36b', i === 0 ? 5 : 3.5);
      this.spawnParticle({ x: t.x, y: t.y, vx: 0, vy: 0, life: 0.18, size: 30 + 8 * i, color: '#bff4ff', type: 'glow', gravity: 0, add: true });
      prev = t;
      if (t.kind === 'enemy') {
        const dmg = 65 * off * (i === 0 ? 1 : 0.55);
        t.obj.stun = Math.max(t.obj.stun || 0, 0.5); t.obj.stunBank = Math.max(t.obj.stunBank || 0, 0.05);
        this.damageActor(t.obj, dmg, { x: t.x, y: t.y, dir: { x: Math.sign(t.x - origin.x) || 1, y: -0.05 }, kb: 170, speed: 520, attacker: p, damageType: 'lightning', hitKey: 'axe_lightning', noOffense: true });
      } else {
        this.damageProp(t.obj, 45 * off, { dir: { x: Math.sign(t.x - origin.x) || 1, y: -0.3 }, fire: false, lightning: true, attacker: p, silent: false });
      }
    });
    this.audio.play('lightning');
    this.screenShake(3);
    this.burst(origin.x, origin.y, 12, { speed: 240, life: 0.3, size: 3, color: ['#9ff3ff', '#fff3a0'], gravity: 100 });
  },

  startAxeCharge() {
    const p = this.player, b = p.heldBody, w = b && b.weapon;
    if (!w || w.special !== 'axe' || p.axe.phase === 'charging') return;
    p.axe = { phase: 'charging', t: 0, charge: 0.12, dir: { x: Math.cos(p.aimAngle), y: Math.sin(p.aimAngle) }, fullAnnounced: false };
    this.audio.play('charge');
  },
  cancelOrbCharge(actor = this.player) {
    if (!actor.axe || actor.axe.phase !== 'charging') return;
    const pos = this.orbHoldPos(actor, actor.axe);
    this.burst(pos.x, pos.y, 10, { speed: 130, life: 0.35, size: 3, color: ['#6fe7ff', '#fff3b0'], gravity: 0 });
    actor.axe = { phase: 'idle', t: 0, charge: 0, dir: { x: 1, y: 0 } };
  },
  launchAxeOrb() {
    const p = this.player, b = p.heldBody, w = b && b.weapon;
    if (!w || w.special !== 'axe' || p.axe.phase !== 'charging') return;
    const ax = p.axe, eff = this.playerEffective();
    const charge = clamp(ax.charge, 0.12, 1);
    const dir = { x: Math.cos(p.aimAngle), y: Math.sin(p.aimAngle) };
    const hold = this.orbHoldPos(p, ax);
    const speed = 540 + 300 * charge + Math.min(140, eff.speed * 0.22);
    this.orbs.push({
      x: hold.x, y: hold.y, vx: dir.x * speed + p.body.vel.x * 0.25, vy: dir.y * speed + p.body.vel.y * 0.2,
      radius: 13 + 17 * charge, charge, owner: p, age: 0, life: 3.2, dir, trail: [],
      baseDamage: 72 + 140 * charge, color: '#6fe7ff',
    });
    p.axe = { phase: 'idle', t: 0, charge: 0, dir };
    // Recul et secousse
    p.body.vel.x -= dir.x * 150 * charge; p.body.vel.y -= dir.y * 110 * charge;
    b.angVel -= 5 * (Math.cos(p.aimAngle) >= 0 ? 1 : -1);
    this.audio.play('orb');
    this.screenShake(3 + charge * 5);
    this.spawnRing(hold.x, hold.y, 8, 46 + charge * 50, 0.28, '#7de9ff', 3 + charge * 2);
    this.burst(hold.x, hold.y, 16, { speed: 230 + charge * 160, life: 0.35, size: 3.2, color: ['#6fe7ff', '#fff3b0', '#ffffff'], gravity: 0 });
  },
});
