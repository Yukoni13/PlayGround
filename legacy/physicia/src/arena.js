// PHYSICIA — mise en place de l'arène, acteurs, corps, effets visuels.
import { Game, GRAVITY, PLAYER_RADIUS, PLAYER_LEGS, PLAYER_MASS, FIXED_DT } from './game.js';
import { V, clamp, wrapAngle, World, Body, TAU, mulberry32 } from './physics.js';
import { WEAPON_BY_ID, MONSTER_BY_ID, ZONE_BY_ID, PROP_DEFS, ZONES, BONUS_DEFS, HANDLINGS, ENCHANT_DEFS, enchantCompatible, maxHpFor } from './data.js';

Object.assign(Game.prototype, {
  // ───────────── Effets ─────────────
  spawnParticle(opts) {
    if (this.particles.length > 760) return;
    const life = opts.life ?? 0.5;
    this.particles.push({
      x: opts.x, y: opts.y, vx: opts.vx ?? 0, vy: opts.vy ?? 0, life, maxLife: life,
      size: opts.size ?? 3, color: opts.color ?? '#fff', type: opts.type ?? 'spark',
      gravity: opts.gravity ?? 700, drag: opts.drag ?? 0, shrink: opts.shrink !== false,
      rot: opts.rot ?? 0, vrot: opts.vrot ?? 0, add: opts.add !== false, seed: Math.random() * 1000,
    });
  },
  burst(x, y, count, opts = {}) {
    for (let i = 0; i < count; i++) {
      const a = (opts.angle ?? 0) + (Math.random() - 0.5) * (opts.spread ?? TAU);
      const sp = (opts.speed ?? 260) * (0.35 + Math.random() * 0.85);
      this.spawnParticle({
        x: x + (Math.random() - 0.5) * (opts.jitter ?? 6), y: y + (Math.random() - 0.5) * (opts.jitter ?? 6),
        vx: Math.cos(a) * sp + (opts.vx ?? 0), vy: Math.sin(a) * sp + (opts.vy ?? 0),
        life: (opts.life ?? 0.45) * (0.6 + Math.random() * 0.8), size: (opts.size ?? 3.4) * (0.6 + Math.random() * 0.8),
        color: Array.isArray(opts.color) ? opts.color[Math.floor(Math.random() * opts.color.length)] : (opts.color ?? '#ffd27a'),
        type: opts.type ?? 'spark', gravity: opts.gravity ?? 650, drag: opts.drag ?? 0.6, shrink: true,
        rot: Math.random() * TAU, vrot: (Math.random() - 0.5) * 14, add: opts.add !== false,
      });
    }
  },
  spawnFloatText(x, y, text, opts = {}) {
    if (this.floatTexts.length > 70) this.floatTexts.shift();
    const life = opts.life ?? 0.9;
    this.floatTexts.push({
      x: x + (Math.random() - 0.5) * 14, y, vy: opts.vy ?? -78, life, maxLife: life, text: String(text),
      color: opts.color ?? '#fff4dd', size: opts.size ?? 18, weight: opts.weight ?? 800, crit: !!opts.crit, drift: (Math.random() - 0.5) * 26,
    });
  },
  spawnRing(x, y, r, maxR, life, color = '#ffe3ae', width = 4, fill = false) {
    this.rings.push({ x, y, r, maxR, life, maxLife: life, color, width, fill });
  },
  spawnBeam(points, opts = {}) {
    const life = opts.life ?? 0.2;
    this.beams.push({ points: points.map((p) => ({ x: p.x, y: p.y })), life, maxLife: life, color: opts.color ?? '#7de9ff', width: opts.width ?? 4, jag: opts.jag ?? 0 });
  },
  lightningPoints(x1, y1, x2, y2, jag = 18, segments = 7) {
    const pts = [{ x: x1, y: y1 }];
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    for (let i = 1; i < segments; i++) {
      const t = i / segments;
      const off = (Math.random() - 0.5) * 2 * jag * Math.sin(t * Math.PI);
      pts.push({ x: x1 + dx * t + nx * off, y: y1 + dy * t + ny * off });
    }
    pts.push({ x: x2, y: y2 });
    return pts;
  },
  lightningBeam(x1, y1, x2, y2, color = '#7de9ff', width = 4) {
    this.spawnBeam(this.lightningPoints(x1, y1, x2, y2, 16 + Math.random() * 12), { color, width, life: 0.2 });
  },
  screenShake(amount) { this.shake = Math.max(this.shake, amount); },
  hitstopFor(seconds) { this.hitstop = Math.max(this.hitstop, seconds); },

  // ───────────── Arène ─────────────
  startEncounter(monsterId) {
    const def = MONSTER_BY_ID[monsterId];
    if (!def) return false;
    const zone = ZONE_BY_ID[def.zone];
    this.currentMonsterDef = def; this.currentZone = zone; this.encounterId = monsterId;
    this.previewZone = zone;
    this.time = 0; this.outcome = null; this.paused = false; this.pendingExit = false;
    this.projectiles = []; this.orbs = []; this.beams = []; this.particles = []; this.floatTexts = []; this.rings = [];
    this.bonusPickups = []; this.portal = null;
    this.hitstop = 0; this.slowmo = 0; this.shake = 0; this.timeScale = 1;
    this.cooldowns = { toastHeavy: 0, card: 0, lightning: 0, orb: 0, thrustSfx: 0, magnetTick: 0 };
    // Les sliders reviennent au maximum acquis au début d'une expédition (pas de perte de progression).
    const max = this.maxStats();
    for (const k of ['force', 'speed', 'damage']) this.save.active[k] = max[k];
    this.activeStatsChanged();
    const halfW = zone.arenaWidth / 2;
    this.world = new World({ gravity: GRAVITY, halfWidth: halfW });
    this.bodies = this.world.bodies;
    this.actors = [];
    this.world.halfWidth = halfW;

    const narrow = clamp((this.screen.w || 1280) / 1100, 0.46, 1);
    const px = -Math.min(380, halfW * 0.32) * narrow;
    const ex = (Math.min(470, halfW * 0.36) + (def.dragon ? Math.min(220, def.size * 22) : 0)) * narrow;
    this.player = this.spawnPlayer(px);
    this.enemy = this.spawnMonster(def, ex);
    this.actors.push(this.player, this.enemy);

    // Loadout : arme équipée, tenue en main si la Force le permet.
    let wdef = WEAPON_BY_ID[this.save.equipped];
    if (!wdef || !this.save.owned.includes(wdef.id) || this.maxStats().force < wdef.liftReq) wdef = WEAPON_BY_ID.lame_brume;
    const wb = this.spawnWeaponBody(wdef, { x: px + 36, y: -PLAYER_LEGS - 10, angle: 0, friendly: true, source: 'loadout' });
    this.world.add(wb);
    this.attachHeld(this.player, wb, true);

    // Arme du monstre : les dragons dont l'arme est intégrée (souffle) ne la tiennent pas en main.
    const integratedMain = def.dragon && (def.integrated || []).some((it) => it.weaponId === def.weaponId);
    if (!integratedMain && def.weapon) {
      const eb = this.spawnWeaponBody(def.weapon, { x: ex - 26, y: -def.legs - 14, angle: Math.PI, friendly: false, source: 'enemy' });
      this.world.add(eb);
      this.attachHeld(this.enemy, eb, true);
      this.enemy.hadWeaponBody = true;
    }

    // Props du décor
    const rng = mulberry32(7919 + zone.index * 131);
    for (const p of zone.props) this.spawnProp(p.type, p.x + (rng() - 0.5) * 18, { stack: p.stack || 0, seed: rng() });
    // Arme spéciale sur son socle
    if (zone.specialId) this.spawnPedestal(WEAPON_BY_ID[zone.specialId], zone.pedestalX);
    // Bonus temporaires
    this.bonusPickups = zone.bonuses.map((b, i) => ({ type: b.type, x: b.x, y: -42 - (b.alt ?? 0), bob: i * 1.7, taken: false, respawn: 0 }));
    // Portail (inactif avant la victoire)
    this.portal = { x: zone.portalX, y: -54, active: false, anim: 0, hold: 0 };

    this.player.maxHp = this.computePlayerMaxHp();
    this.player.hp = this.player.maxHp;
    this.enemy.aggression = this.enemy.aggressionBase;
    this.state = 'arena';
    this.hpShown = { p: 1, e: 1 };
    this.dmgFlash = { p: 0, e: 0 };
    this.combo = { count: 0, timer: 0, damage: 0 };
    this.sessionCredits = { force: 0, speed: 0, damage: 0 };
    this.outcomeTimer = 0; this.outcomeShown = false; this.lastResult = null;
    this.startEffort = { ...this.save.effort };
    this.startMaxStats = { ...max };
    this.statGain = { force: 0, speed: 0, damage: 0 };
    this.portalHold = 0;
    this.timeScale = 1;
    this.updateCamera(FIXED_DT, true);
    this.save.totals.fights++;
    if (this.callbacks.onEncounterStart) this.callbacks.onEncounterStart(def, zone);
    return true;
  },

  spawnPlayer(x) {
    const x0 = clamp(x, -this.world.halfWidth + 60, this.world.halfWidth - 60);
    const body = new Body({ kind: 'character', shape: 'circle', r: PLAYER_RADIUS, groundExtent: PLAYER_LEGS, mass: PLAYER_MASS, x: x0, y: -PLAYER_LEGS, fixedRotation: true, restitution: 0, friction: 0.18, rollDamp: 60 });
    const maxHp = this.computePlayerMaxHp();
    const actor = {
      id: 'player', isPlayer: true, name: 'Vous', body, facing: 1, size: 1, legs: PLAYER_LEGS, radius: PLAYER_RADIUS, mass: PLAYER_MASS,
      aimAngle: 0, gripReach: 6, gripUp: 8, hand: { x: x0 + 6, y: -PLAYER_LEGS - 8 },
      active: this.activeStats(), force: 0, speed: 0, damage: 0, maxHp, hp: maxHp, alive: true,
      heldBody: null, heldGrip: 0, heldStrain: 0, strikeIntent: false, autoSwingT: 0,
      stun: 0, down: 0, downDuration: 1, getup: 0, invuln: 0, dashInvuln: 0, hitFlash: 0, hurtSfxCd: 0,
      balance: 100, maxBalance: 100, balanceDelay: 0,
      dashCd: 0, dashTimer: 0, dashDir: { x: 1, y: 0 }, airDashUsed: false, coyote: 0, jumpBuffer: 0, wasGrounded: true,
      pushing: null, dragging: null, dragPulse: 0, interactCd: 0, autoPickupLock: null,
      bonus: null, bonusTimer: 0, bonusElapsed: 0,
      primaryHeldTime: 0, primaryWasHeld: false, strikePulse: 0, punchCd: 0,
      neonTime: 0, neonHold: 0, neonActive: false, thrustHeat: 0, overheat: 0, thrusting: false,
      axe: { phase: 'idle', t: 0, charge: 0, dir: { x: 1, y: 0 } }, axeOrbReady: true,
      cardRespawn: 0, cardAutoId: null, cardHeldId: null,
      flamethrowerTick: 0, airTime: 0, lastAimX: 1, statPulse: {}, trailCd: 0, weaponTipTrail: [], prevWeaponAngle: 0,
      speedLines: 0, dodgeGlow: 0, lockAim: false, magnetHover: [],
      credits: { force: 0, speed: 0, damage: 0 }, sbCd: 0,
    };
    actor.force = actor.active.force; actor.speed = actor.active.speed; actor.damage = actor.active.damage;
    body.actor = actor;
    this.world.add(body);
    return actor;
  },

  spawnMonster(def, x) {
    const x0 = clamp(x, -this.world.halfWidth + 90, this.world.halfWidth - 90);
    const r = def.radius;
    const body = new Body({ kind: 'character', shape: 'circle', r, groundExtent: def.legs, mass: def.mass, x: x0, y: -def.legs, fixedRotation: true, restitution: 0, friction: 0.2, rollDamp: 60 });
    const actor = {
      id: def.id, isPlayer: false, def, name: def.name, body, facing: -1, size: def.size, legs: def.legs, radius: r, mass: def.mass,
      aimAngle: Math.PI, gripReach: def.dragon ? def.size * 22 : 6 * def.size, gripUp: def.dragon ? def.size * 7 : 6 * def.size + def.legs * 0.05,
      hand: { x: x0 - 10, y: -def.legs - 8 },
      force: def.force, speed: def.speed, damage: 0, maxHp: def.hp, hp: def.hp, alive: true,
      heldBody: null, heldGrip: 0, heldStrain: 0, strikeIntent: false,
      stun: 0, down: 0, downDuration: 1, getup: 0, invuln: 0, hitFlash: 0, hurtSfxCd: 0,
      balance: 70 + (def.kind === 'boss' ? 40 : 0), poise: (def.kind === 'boss' ? 150 : def.kind === 'mini' ? 95 : 45) * (def.dragon ? 2.4 : 1), maxPoise: 0, balanceDelay: 0, poiseDelay: 0, burning: 0, burnTick: 0, animT: 0, gunCd: 0, lightningCd: 0, quakeCd: 0, swingKickCd: 0, swingSide: 1,
      aggressionBase: def.aggression, aggression: def.aggression, action: 'repos', actionLabel: 'À l’affût',
      attackCd: 0.7 + Math.random() * 0.5, attackPhase: 'none', attackTimer: 0, comboLeft: 0, swingSide: 1, attackAim: Math.PI,
      recoverTimer: 0, staggerCount: 0, hitCount: 0, phaseTime: 0, strafeDir: Math.random() < 0.5 ? -1 : 1, strafeTimer: 0,
      jumpCd: 2.5, specialCd: 1.2 + Math.random(), breathTimer: 0, gunTimer: 0, rockCd: 2.2, lastAttackType: null,
      knockdownCooldown: 0, getupGrace: 0, stunBank: 0, chargeGlow: 0, telegraph: 0, downCount: 0,
      thrownRockCd: 0, jumpWindup: 0, leap: null, stuck: 0, movedDir: 0, roarCd: 3, dieTimer: 0,
    };
    actor.maxPoise = actor.poise;
    if (!actor.poise) actor.poise = 45;
    body.actor = actor;
    this.world.add(body);
    return actor;
  },

  spawnWeaponBody(def, opts = {}) {
    const b = new Body({
      kind: 'weapon', shape: 'box', hw: def.length / 2, hh: def.width / 2, mass: def.mass,
      x: opts.x ?? 0, y: opts.y ?? -40, angle: opts.angle ?? 0, vx: opts.vx ?? 0, vy: opts.vy ?? 0, angVel: opts.angVel ?? 0,
      restitution: opts.restitution ?? 0.16, friction: opts.friction ?? 0.44, rollDamp: 2.4, weapon: def,
      fixedRotation: false,
    });
    b.userData = {
      ammo: opts.ammo ?? def.ammoMax, fuel: opts.fuel ?? def.ammoMax, friendly: !!opts.friendly, source: opts.source || 'world',
      hitMap: new Map(), lastHitAt: new Map(), hitCount: new Map(), thrower: null, throwTime: -99, thrown: false,
      returning: false, returnAt: 0, axeReturn: false, card: null, cardResolved: false, cardEffect: null,
      hasHitSinceThrow: false, enchant: null, groundedOnce: false, flameTick: 0, spread: 0, defended: false,
      lastGroundReaction: -99, spin: 0, dropTime: this.time, pedestal: false, hitCooldown: new Map(), speedPeak: 0, sfxCd: 0,
    };
    if (def.ranged) { b.userData.ammo = opts.ammo ?? def.ranged.ammo; }
    return b;
  },

  spawnProp(type, x, opts = {}) {
    const def = PROP_DEFS[type];
    if (!def) return null;
    const seed = opts.seed ?? Math.random();
    const angle = opts.angle ?? 0;
    let restY;
    if (def.shape === 'circle') restY = -def.r;
    else restY = -def.hh;
    let y = opts.y ?? restY;
    if (opts.stack) y -= opts.stack * ((def.hh || def.r) * 2 + 2);
    if (def.explosive && opts.stacked) y -= opts.stack * 4;
    const b = new Body({
      kind: 'prop', shape: def.shape, r: def.r || 0, hw: def.hw || 0, hh: def.hh || 0,
      x: clamp(x, -this.world.halfWidth + 40, this.world.halfWidth - 40), y, angle, mass: def.mass,
      restitution: def.restitution, friction: def.friction, rollDamp: def.shape === 'circle' ? 1.2 : 3.8, propDef: def,
    });
    b.userData = {
      hp: def.hp, maxHp: def.hp, fuse: -1, explodeAt: 0, friendlySource: null, hitMap: new Map(), hitTimes: new Map(),
      lastThrower: null, thrown: false, thrownAt: -99, taken: 0, seed, stack: opts.stack || 0, charred: 0,
      lastHitByPlayer: -99, burning: 0, alpha: 1, breaking: false, blockCd: 0,
    };
    if (!opts.air) { b.sleeping = true; b.onGround = true; }
    this.world.add(b);
    return b;
  },

  spawnPedestal(def, x) {
    const b = new Body({ kind: 'weapon', shape: 'box', hw: def.length / 2, hh: def.width / 2, mass: def.mass, x, y: -112, angle: 0.25, isStatic: true, weapon: def });
    b.userData = {
      ammo: def.ammoMax, fuel: def.ammoMax, friendly: false, source: 'pedestal', hitMap: new Map(), hitCount: new Map(), thrower: null, throwTime: -99, thrown: false,
      returning: false, returnAt: 0, axeReturn: false, card: null, cardResolved: false, hasHitSinceThrow: false, pedestal: true, baseY: -112, phase: Math.random() * TAU,
    };
    this.world.add(b);
    return b;
  },
  makeBodyDynamic(b) {
    b.isStatic = false;
    b.invMass = 1 / b.mass;
    b.invInertia = b.fixedRotation ? 0 : 1 / b.inertia;
    b.sleeping = false; b.sleepTimer = 0;
    if (b.userData) b.userData.pedestal = false;
  },

  attachHeld(actor, body, silent = false) {
    if (!body) return;
    if (actor.heldBody) this.dropHeld(actor, true, true);
    // si l'objet était sur un socle ou en sommeil
    if (body.isStatic) this.makeBodyDynamic(body);
    body.wake();
    body.heldBy = actor; actor.heldBody = body;
    actor.heldGrip = body.weapon ? body.weapon.gripOffset : 0;
    actor.heldStrain = 0;
    body.gravityFactor = 0.28;
    body.angVel *= 0.25;
    if (body.weapon) {
      body.userData.friendly = !!actor.isPlayer;
      body.userData.lastOwner = actor;
      body.userData.thrown = false; body.userData.returning = false; body.userData.hasHitSinceThrow = false;
      if (body.userData.hitMap) body.userData.hitMap.clear();
      if (body.userData.hitCount) body.userData.hitCount.clear();
      if (body.userData.hitTimes) body.userData.hitTimes.clear();
      if (body.weapon.special === 'card') {
        actor.cardHeldId = body.id; body.userData.cardResolved = false;
      }
    }
    if (actor.isPlayer && !silent) {
      // Célébration discrète
      this.spawnRing(body.pos.x, body.pos.y, 8, 36, 0.3, '#ffe7b0', 2);
    }
  },
  dropHeld(actor, quiet = false, noToss = false) {
    const b = actor.heldBody;
    if (!b) return;
    this.cancelDrag(actor, true); this.cancelPush(actor, true);
    b.heldBy = null; actor.heldBody = null;
    b.gravityFactor = 1; b.wake();
    b.ignoreActor = actor; b.ignoreTimer = 0.16;
    b.userData.thrower = actor; b.userData.throwTime = -99; b.userData.thrown = false; b.userData.returning = false;
    b.userData.returnAt = 0; b.userData.axeReturn = false;
    if (b.weapon) { b.userData.friendly = !!actor.isPlayer; b.userData.lastOwner = actor; }
    if (!noToss) {
      b.vel.x = actor.body.vel.x * 0.45 + actor.facing * 26;
      b.vel.y = Math.min(0, actor.body.vel.y * 0.35) - 24;
    }
    if (actor.axe && actor.axe.phase === 'charging') this.cancelOrbCharge(actor);
    if (b.weapon && b.weapon.special === 'card' && actor.isPlayer) actor.cardHeldId = null;
    actor.heldStrain = 0;
  },
});
