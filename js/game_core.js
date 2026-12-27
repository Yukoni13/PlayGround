/* Moteur — noyau : sauvegarde, progression, arène, héros, objets */
(function () {
  const SF = window.SF;
  const G = (SF.Game = SF.Game || {});
  const D = SF;

  G.time = 0;
  G.playing = false;
  G.player = null;
  G.enemy = null;
  G.props = [];
  G.groundWeapons = [];
  G.relic = null;
  G.weapon = null;
  G.carriedProp = null;
  G.drag = null;
  G.hazards = [];
  G.particles = [];
  G.floaters = [];
  G.rings = [];
  G.slashes = [];
  G.bolts = [];
  G.weaponTrail = [];
  G.telegraphs = [];
  G.strikes = [];
  G.waves = [];
  G.orb = null;
  G.bonuses = { electric: { active: 0, cd: 0 }, fire: { active: 0, cd: 0 }, force: { active: 0, cd: 0 } };
  G.activeBonus = null;
  G.shake = 0;
  G.camX = 0;
  G.worldW = 1600;
  G.theme = 'forest';
  G.input = { leftX: 0, leftY: 0, rightX: 0, rightY: 0, rightActive: false, mode: 0 };
  G.fireHeld = false;
  G.fireHoldT = 0;
  G.firePending = false;
  G.pendingLightning = 0;
  G.lightningCd = 0;
  G.propelCd = 0;
  G.cardCd = 0;
  G.winTimer = 0;
  G.loseTimer = 0;
  G.victory = false;
  G.stage = null;
  G.stageId = null;

  // ------------------------------------------------------------ SAUVEGARDE
  const KEY = 'stickfall_arena_save_v1';
  function defaultSave() {
    return {
      v: 1,
      max: { force: SF.STAT_START.force, speed: SF.STAT_START.speed, damage: SF.STAT_START.damage },
      active: { force: SF.STAT_START.force, speed: SF.STAT_START.speed, damage: SF.STAT_START.damage },
      owned: [],
      currentWeapon: 'fists',
      enchant: {},
      unlockedEnch: [],
      cleared: {},
      drops: {},
      mode: 0,
      sound: true,
      introSeen: false,
      stats: { kills: 0, deaths: 0, throws: 0, stages: 0 },
    };
  }
  const Save = (SF.Save = {
    data: null,
    load() {
      let d = null;
      try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { d = null; }
      const base = defaultSave();
      if (!d || d.v !== 1) d = base;
      // fusion défensive
      Save.data = Object.assign(base, d);
      Save.data.max = Object.assign(base.max, d.max || {});
      Save.data.active = Object.assign({ ...Save.data.max }, d.active || {});
      Save.data.owned = Array.isArray(d.owned) ? d.owned.filter((id) => SF.WEAPONS_BY_ID[id]) : [];
      Save.data.enchant = d.enchant && typeof d.enchant === 'object' ? d.enchant : {};
      Save.data.unlockedEnch = Array.isArray(d.unlockedEnch) ? d.unlockedEnch : [];
      Save.data.cleared = d.cleared && typeof d.cleared === 'object' ? d.cleared : {};
      Save.data.drops = d.drops && typeof d.drops === 'object' ? d.drops : {};
      Save.data.stats = Object.assign({ kills: 0, deaths: 0, throws: 0, stages: 0 }, d.stats || {});
      for (const k of ['force', 'speed', 'damage']) {
        Save.data.max[k] = Math.max(SF.STAT_START[k], Number(Save.data.max[k]) || SF.STAT_START[k]);
        Save.data.active[k] = clamp(Number(Save.data.active[k]) || Save.data.max[k], 1, Save.data.max[k]);
      }
      if (Save.data.currentWeapon !== 'fists' && !Save.data.owned.includes(Save.data.currentWeapon)) Save.data.currentWeapon = 'fists';
      Save.data.mode = clamp(Number(Save.data.mode) || 0, 0, 2);
      return Save.data;
    },
    save() {
      try { localStorage.setItem(KEY, JSON.stringify(Save.data)); } catch (e) { /* stockage indisponible */ }
    },
    reset() { Save.data = defaultSave(); Save.save(); },
  });
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  G.clamp = clamp;
  function angleDiff(a, b) { let d = a - b; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; }
  G.angleDiff = angleDiff;
  function norm(x, y) { const m = Math.hypot(x, y) || 1; return { x: x / m, y: y / m, m }; }
  G.norm = norm;

  // ------------------------------------------------------------ STATISTIQUES
  G.maxHpFor = (m) => Math.round(100 + m.force * 0.42 + m.speed * 0.30 + m.damage * 0.07);
  G.getActiveBonus = () => {
    for (const k of ['electric', 'fire', 'force']) if (G.bonuses[k].active > 0) return k;
    return null;
  };
  G.getEff = () => {
    const S = Save.data;
    const bk = G.getActiveBonus();
    const b = bk ? SF.BONUSES[bk] : null;
    const katana = G.isKatanaMoving();
    const force = S.active.force * (b ? b.forceMul : 1);
    let speed = S.active.speed * (b ? b.speedMul : 1);
    if (katana) speed *= 1.25;
    const damage = S.active.damage * (b ? b.damageMul : 1);
    return {
      force, speed, damage, bonus: bk, katana,
      liftCap: force * 1.15, pushCap: force * 2.4, dragCap: force * 3.5,
      maxHp: G.maxHpFor(S.max),
      moveSpeed: G.moveSpeedFor(speed),
      damageMult: 0.65 + damage / 80,
    };
  };
  G.isKatanaMoving = () => {
    const w = G.weapon, p = G.player;
    if (!w || w.def.id !== 'katana' || !p) return false;
    if (w.held) return Math.abs(p.armVel || 0) > 1.5 || w.speed > 380;
    return Math.hypot(w.vx || 0, w.vy || 0) > 170;
  };
  G.moveSpeedFor = (speed) => 182 + 520 * (1 - Math.exp(-speed / 240));
  G.weaponReq = (def) => Math.max(5, def.mass * 0.65 + def.handling * 6);
  G.weaponControl = (def, force) => clamp(force / G.weaponReq(def), 0.22, 1);

  const KILL_REWARD = { normal: { force: 1.6, speed: 1.4, damage: 2.0 }, mini: { force: 4.5, speed: 4.0, damage: 6.0 }, boss: { force: 10, speed: 9, damage: 14 } };
  const EXPECT = { normal: 24, mini: 52, boss: 92 };
  const STAT_LABEL = { force: 'FOR', speed: 'VIT', damage: 'DMG' };
  G.KILL_REWARD = KILL_REWARD;

  G.addMaxStat = (name, delta) => {
    if (!(delta > 0)) return;
    const S = Save.data;
    const oldMaxHp = G.maxHpFor(S.max);
    const atMax = S.active[name] >= S.max[name] - 0.01;
    S.max[name] += delta;
    if (atMax) S.active[name] = Math.min(S.max[name], S.active[name] + delta);
    const newMaxHp = G.maxHpFor(S.max);
    if (G.player) {
      G.player.maxHp = newMaxHp;
      G.player.hp = Math.min(newMaxHp, G.player.hp + Math.max(0, newMaxHp - oldMaxHp));
    }
    G.statPulse = G.statPulse || {};
    G.statPulse[name] = 1;
    if (G.stageRewards && G.stageRewards.stats) G.stageRewards.stats[name] = (G.stageRewards.stats[name] || 0) + delta;
  };
  G.relevance = (name, tier) => {
    const cur = Math.max(1, Save.data.max[name]);
    return clamp(Math.pow(EXPECT[tier] / cur, 1.35), 0.08, 1.25);
  };
  G.trainForceFromMass = (mass, kind, dt) => {
    const S = Save.data;
    const eff = G.getEff();
    const req = kind === 'pickup' ? mass / 1.15 : kind === 'throw' ? mass / 1.15 : kind === 'drag' ? mass / 3.5 : mass / 2.4;
    const ratio = req / Math.max(1, S.max.force);
    if (ratio < 0.12) return;
    const relevance = clamp(Math.pow(ratio, 1.45), 0, 1.3);
    const base = kind === 'pickup' ? 0.55 : kind === 'throw' ? 0.8 : kind === 'drag' ? 0.55 : 0.35;
    const amount = base * relevance * (dt ? Math.min(1, dt * 1.0) : 1);
    G.addMaxStat('force', amount);
  };
  G.trainSpeedAction = (base) => {
    const e = G.enemy;
    if (!e || !e.alive) return;
    const relevance = G.relevance('speed', e.def.tier);
    G.addMaxStat('speed', base * relevance);
  };
  G.trainDamage = (dealt, tier) => {
    const e = G.enemy;
    if (!e) return;
    const rel = G.relevance('damage', tier);
    const gain = ((dealt / Math.max(1, e.maxHp)) * 1.25 + 0.018) * rel;
    G.addMaxStat('damage', gain);
  };
  G.grantKillRewards = (e) => {
    const r = KILL_REWARD[e.def.tier];
    const gained = {};
    for (const name of ['force', 'speed', 'damage']) {
      const amount = r[name] * G.relevance(name, e.def.tier);
      gained[name] = amount;
      G.addMaxStat(name, amount);
    }
    if (G.stageRewards) G.stageRewards.kill = gained;
    return gained;
  };

  G.setActiveStat = (name, value) => {
    const S = Save.data;
    if (!['force', 'speed', 'damage'].includes(name)) return;
    S.active[name] = clamp(Number(value) || 1, 1, S.max[name]);
    Save.save();
    G.enforceCapacity();
  };
  G.resetActiveMax = () => {
    const S = Save.data;
    for (const k of ['force', 'speed', 'damage']) S.active[k] = S.max[k];
    Save.save();
    G.enforceCapacity();
  };
  G.enforceCapacity = () => {
    if (!G.playing) return;
    const eff = G.getEff();
    if (G.weapon && G.weapon.held && G.weapon.def.mass > eff.liftCap) {
      G.dropHeldWeapon('Arme trop lourde : Force insuffisante');
    }
    if (G.carriedProp && G.carriedProp.mass > eff.liftCap) {
      G.dropCarriedProp('Objet trop lourd : Force insuffisante');
    }
    if (G.drag) {
      const mass = G.drag.kind === 'prop' ? G.drag.obj.mass : G.drag.obj.def.mass;
      if (mass > eff.dragCap) G.releaseDrag();
    }
  };

  G.activateBonus = (key) => {
    if (!G.playing || G.victory || !SF.BONUSES[key]) return;
    if (G.enemy && !G.enemy.alive) { /* autorisé hors combat */ }
    const b = G.bonuses[key];
    if (b.cd > 0) { G.toast('Bonus en recharge'); return; }
    const prev = G.getActiveBonus();
    if (prev && prev !== key) G.bonuses[prev].active = 0;
    const def = SF.BONUSES[key];
    b.active = def.duration;
    b.cd = def.cooldown;
    G.activeBonus = key;
    G.toast(def.icon + ' BONUS ' + def.name.toUpperCase());
    SF.sound.buff();
    G.addRing(G.player.x, G.player.y - 34, 30, 90, 0.4, def.color, 4);
    G.addFloater('+' + def.name, G.player.x, G.player.y - 78, def.color, 18);
    if (prev === 'force' && prev !== key) G.enforceCapacity();
  };
  G.updateBonuses = (dt) => {
    let changed = false;
    for (const k of Object.keys(G.bonuses)) {
      const b = G.bonuses[k];
      if (b.cd > 0) b.cd = Math.max(0, b.cd - dt);
      if (b.active > 0) {
        b.active -= dt;
        if (b.active <= 0) { b.active = 0; changed = true; }
      }
    }
    if (changed) {
      const active = G.getActiveBonus();
      if (G.activeBonus && !active) { G.toast('Bonus terminé'); G.enforceCapacity(); }
      else if (active && active !== G.activeBonus) { SF.sound.buff(); G.enforceCapacity(); }
      G.activeBonus = active;
    }
  };

  // ------------------------------------------------------------ HELPERS FX
  G.addParticle = (o) => {
    if (G.particles.length > 420) G.particles.splice(0, 30);
    G.particles.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, life: 0.5, lifeMax: 0.5, r: 4, color: '#fff', gravity: 600, shape: 'circle', glow: false, rot: 0 }, o, { lifeMax: o.life || 0.5 }));
  };
  G.sparks = (x, y, n = 8, color = '#ffd166', power = 1) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = (90 + Math.random() * 260) * power;
      G.addParticle({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 50, life: 0.25 + Math.random() * 0.35, r: 2 + Math.random() * 3, color, glow: true, gravity: 500, shape: Math.random() < 0.3 ? 'square' : 'circle' });
    }
  };
  G.dust = (x, y, n = 5, color = '#c7cde0', dir = 0) => {
    for (let i = 0; i < n; i++) {
      G.addParticle({ x: x + (Math.random() - 0.5) * 20, y: y + (Math.random() - 0.5) * 6, vx: dir * (20 + Math.random() * 90) + (Math.random() - 0.5) * 60, vy: -20 - Math.random() * 70, life: 0.35 + Math.random() * 0.35, r: 4 + Math.random() * 6, color, gravity: 80, glow: false });
    }
  };
  G.addFloater = (text, x, y, color = '#fff', size = 18) => {
    if (G.floaters.length > 40) G.floaters.shift();
    G.floaters.push({ text, x, y, color, size, life: 0.9, lifeMax: 0.9, vy: 70 });
  };
  G.addRing = (x, y, r, maxR, life, color, width = 4, kind = 'ring', alpha = 0.9) => {
    if (G.rings.length > 40) G.rings.shift();
    G.rings.push({ x, y, r, maxR, life, lifeMax: life, color, width, kind, alpha });
  };
  G.addSlash = (x, y, r, angle, arc, life, color, width = 10) => {
    if (G.slashes.length > 30) G.slashes.shift();
    G.slashes.push({ x, y, r, angle, arc, life, lifeMax: life, color, width });
  };
  G.addBolt = (x1, y1, x2, y2, color = '#8be8ff', life = 0.18, width = 3.5, jitter = 14) => {
    if (G.bolts.length > 40) G.bolts.shift();
    G.bolts.push({ x1, y1, x2, y2, color, life, lifeMax: life, width, jitter, seed: Math.random() * 10 });
  };
  G.shakeScreen = (v) => { G.shake = Math.min(26, Math.max(G.shake, v)); };
  G.toast = (text) => { if (SF.UI && SF.UI.toast) SF.UI.toast(text); };

  // ------------------------------------------------------------ ARÈNE / DEMARRAGE
  G.init = () => {
    Save.load();
    G.input.mode = Save.data.mode;
    if (SF.sound) SF.sound.enabled = Save.data.sound !== false;
    G.time = 0;
  };

  G.worldWidthForView = () => {
    const R = SF.Render;
    const z = R.zoom();
    return clamp(Math.round((R.W / z) * 2.15), 1280, 2500);
  };

  G.startStage = (stageId) => {
    const S = Save.data;
    const stage = SF.STAGE_BY_ID[stageId];
    if (!stage) return false;
    G.stage = stage;
    G.stageId = stageId;
    G.theme = stage.theme;
    G.time = 0;
    G.worldW = G.worldWidthForView();
    const R = SF.Render;
    R.baseY = R.W < R.H ? R.H * 0.60 : R.H * 0.80;
    const groundY = 0;
    const ww = G.worldW;

    // joueur
    const maxHp = G.maxHpFor(S.max);
    G.player = {
      x: ww * 0.2, y: -36, vx: 0, vy: 0, onGround: true, face: 1, r: 19, hp: maxHp, maxHp,
      armAngle: 0.55, armVel: 0, swingPhase: 0, invuln: 0, hurtFlash: 0, dashCd: 0, dashTimer: 0,
      dashVx: 0, dashVy: 0, dashDirX: 0, dashDirY: 0, downTimer: 0, jumpCd: 0, fallDir: 1,
      staggerTilt: 0, hitFlash: 0, trail: [], trailT: 0, groundBounceCd: 0, propelCd: 0, control: 1,
    };
    // tableau & listes
    G.props = []; G.groundWeapons = []; G.hazards = []; G.particles = []; G.floaters = []; G.rings = [];
    G.slashes = []; G.bolts = []; G.weaponTrail = []; G.telegraphs = []; G.strikes = []; G.waves = [];
    G.orb = null; G.carriedProp = null; G.drag = null; G.relic = null;
    G.fireHeld = false; G.firePending = false; G.fireHoldT = 0; G.pendingLightning = 0;
    G.lightningCd = 0; G.propelCd = 0; G.cardCd = 0;
    G.winTimer = 0; G.loseTimer = 0; G.victory = false; G.endShown = false;
    G.stageRewards = { stats: { force: 0, speed: 0, damage: 0 }, kill: null, weaponDrop: null, relic: null };
    G.bonuses = { electric: { active: 0, cd: 0 }, fire: { active: 0, cd: 0 }, force: { active: 0, cd: 0 } };
    G.activeBonus = null;
    G._upLatch = false; G._lastRightTapUp = -9; G._lastRightTapDuration = 0;
    G.hits = []; // compteurs de coups pour les stats de résultat
    G.camX = G.player.x + 40;
    G.shake = 0;

    // arme équipée
    const def = SF.getWeapon(S.currentWeapon);
    const ang = 0.55;
    G.weapon = { def, held: def.id !== 'fists' ? true : true, x: G.player.x + 50, y: G.player.y - 12, vx: 0, vy: 0, angle: ang, va: 0, samples: null, samplesPrev: null, speed: 0, tipSpeed: 0, contacts: new Map(), groundCd: 0, groundHits: 0, thrownAt: -9, flightTime: 0, returning: false, returnAt: 0, returnDelay: 0, boomerang: false, selfPropelAt: 0, manuallyPropelAt: -9, lastHitBy: '', isThrown: false, rested: true };
    if (def.id === 'fists') { G.weapon.held = true; G.weapon.isFists = true; }

    // ennemi
    if (stage.enemy) {
      G.enemy = G.buildEnemy(SF.ENEMIES_BY_ID[stage.enemy]);
      G.enemy.x = Math.min(ww * 0.76, ww - 110);
      G.enemy.restY = -G.enemy.h / 2 - (G.enemy.fly ? (G.enemy.def.hover || 0) : 0);
      G.enemy.y = G.enemy.restY - (G.enemy.fly ? 90 : 0); // entrée en scène
      G.hudEnemySpawn = 0.6;
    } else {
      G.enemy = null;
    }

    // décor
    stage.props.forEach((sp, i) => {
      const tpl = SF.PROPS[sp.type];
      const x = clamp(sp.x * ww, tpl.r + 20, ww - tpl.r - 20);
      G.props.push(G.makeProp(tpl, x, i));
    });

    // relique
    if (stage.type === 'relic') {
      const defR = SF.getWeapon(stage.relic);
      G.relic = { def: defR, x: ww * 0.62, y: 0, taken: false };
    }

    // arme abandonnée d’un monstre non récupérée
    if (stage.type === 'fight' && S.drops[stageId]) {
      const dropId = S.drops[stageId];
      const wdef = SF.getWeapon(dropId);
      G.spawnGroundWeapon(wdef, ww * 0.62, -wdef.len * 0.12 - 6, { dropped: true, rest: true });
    }

    G.input.leftX = 0; G.input.leftY = 0; G.input.rightX = 0; G.input.rightY = 0; G.input.rightActive = false;
    G.playing = true;
    G.entryHintT = 6;
    G.moveTrainT = 0;
    SF.UI.onStageStart(stage);
    return true;
  };

  G.buildEnemy = (def) => {
    const e = {
      def, id: def.id, x: 0, y: 0, vx: 0, vy: 0, facing: -1, h: def.h, r: def.r, restY: -def.h / 2,
      hp: def.hp, maxHp: def.hp, fly: !!def.fly, onGround: !def.fly, alive: true, dead: false,
      aggroBase: def.aggro, aggro: def.aggro, provoked: def.aggro > 1, enraged: false, enrageTimer: 0, enrageCd: 0,
      action: def.aggro > 1 ? 'poursuite' : 'observation', attack: null, moveCd: {}, globalCd: 0.9,
      poise: def.poise, maxPoise: def.poise, poiseTimer: 0, downTimer: 0, getupTimer: 0, invuln: 0.3,
      hitFlash: 0, hitLean: 0, fallDir: 1, walkPhase: 0, bob: 0, anim: 0, laneHit: false, hitBy: {}, touchCd: 0,
      slamCd: 0, phase2: false, introT: 0, wasHit: false,
    };
    return e;
  };

  G.makeProp = (tpl, x, i) => ({
    uid: 'p' + i + '_' + Math.floor(Math.random() * 9999), type: Object.keys(SF.PROPS).find((k) => SF.PROPS[k] === tpl) || 'crate',
    name: tpl.name, mass: tpl.mass, r: tpl.r, shape: tpl.shape, color: tpl.color, metal: tpl.metal,
    x, y: -tpl.r, vx: 0, vy: 0, angle: 0, va: 0, carried: false, hitCd: 0, pushTrain: 0, trained: false, touched: false,
  });
  G.spawnProp = (type, x) => {
    const tpl = SF.PROPS[type]; if (!tpl) return null;
    const p = G.makeProp(tpl, clamp(x, tpl.r + 20, G.worldW - tpl.r - 20), G.props.length + 99);
    G.props.push(p); return p;
  };
  G.spawnGroundWeapon = (def, x, y = -16, opts = {}) => {
    const w = {
      def, held: false, x: clamp(x, 40, G.worldW - 40), y: opts.rest ? Math.min(-8, y) : y, vx: 0, vy: 0, angle: opts.angle || 0, va: 0,
      samples: null, samplesPrev: null, speed: 0, tipSpeed: 0, contacts: new Map(), groundCd: 0, groundHits: 0,
      thrownAt: -9, flightTime: 0, returning: false, returnAt: 0, returnDelay: 0, boomerang: false,
      dropped: !!opts.dropped, rest: !!opts.rest, isGround: true, touched: false, r: Math.max(16, Math.min(28, def.len * 0.2)),
    };
    w.y = opts.rest ? -Math.abs(Math.sin(w.angle)) * def.len * 0.45 - 8 : y;
    G.groundWeapons.push(w);
    return w;
  };
  G.getAllWeaponsOnGround = () => {
    const arr = G.groundWeapons.slice();
    if (G.weapon && !G.weapon.held) arr.push(G.weapon);
    return arr;
  };
  G.centerOf = (w) => ({ x: w.x, y: w.y });

  // ------------------------------------------------------------ HIT PLAYER
  G.hitPlayer = (dmg, kb, dirX, opts = {}) => {
    if (!G.playing || G.victory || !G.player) return false;
    const p = G.player;
    if (p.invuln > 0 || p.downTimer > 0) return false;
    const eff = G.getEff();
    const d = Math.round(dmg);
    p.hp = Math.max(0, p.hp - d);
    p.invuln = opts.invuln || 0.72;
    p.hurtFlash = 0.5;
    p.hitFlash = 0.12;
    const kbScale = clamp(80 / (eff.force + 60), 0.3, 1.15);
    const kbx = (dirX || (p.x >= (G.enemy ? G.enemy.x : 0) ? 1 : -1)) * kb * kbScale;
    p.vx += kbx;
    if (kb >= 230) { p.vy = Math.min(p.vy, -Math.min(320, kb * 0.42 * kbScale)); p.onGround = false; }
    if (kb >= 420) { p.downTimer = Math.max(p.downTimer || 0, 0.55); p.fallDir = kbx >= 0 ? 1 : -1; p.attackCancel?.(); }
    G.addFloater('-' + d, p.x, p.y - 58, '#ff7d92', 22);
    G.sparks(p.x, p.y - 30, 7, '#ff7d92', 0.8);
    G.shakeScreen(Math.min(16, 4 + kb / 60));
    SF.sound.hurt();
    if (p.hp <= 0) {
      p.hp = 0;
      G.victory = false;
      G.loseTimer = 1.15;
      G.playing = true;
      p.downTimer = 999;
      SF.sound.lose();
      SF.UI.onHurt();
    }
    return true;
  };

  G.startLoseFinish = () => {
    if (G.endShown) return;
    G.endShown = true;
    G.playing = false;
    Save.data.stats.deaths = (Save.data.stats.deaths || 0) + 1;
    Save.save();
    if (SF.UI && SF.UI.showDefeat) SF.UI.showDefeat();
  };

  G.startWinFinish = () => {
    if (G.endShown) return;
    G.endShown = true;
    G.playing = false;
    Save.data.stats.stages = (Save.data.stats.stages || 0) + 1;
    Save.save();
    if (SF.UI && SF.UI.showVictory) SF.UI.showVictory(G.pendingResult || {});
  };

  // ------------------------------------------------------------ UPDATE PRINCIPAL
  G.update = (dt) => {
    if (!G.playing) return;
    dt = clamp(dt, 0, 0.034);
    G.time += dt;
    G.telegraphs = [];
    if (G.shake) G.shake *= Math.pow(0.001, dt);
    if (G.shake < 0.15) G.shake = 0;
    G.updateBonuses(dt);
    G.updateFireHold(dt);
    if (G.pendingLightning > 0) {
      G.pendingLightning -= dt;
      if (G.pendingLightning <= 0) { G.pendingLightning = 0; G.castLightning(); }
    }
    G.updatePlayer(dt);
    G.updateWeapon(dt);
    G.updateDrag(dt);
    G.updateProps(dt);
    G.resolvePlayerProps(dt);
    G.updateEnemy(dt);
    G.updateGroundWeapons(dt);
    G.updateHazards(dt);
    G.updateOrb(dt);
    G.updateStrikes(dt);
    G.updateWaves(dt);
    G.updateFX(dt);
    G.updateCamera(dt);

    if (G.loseTimer > 0) {
      G.loseTimer -= dt;
      if (G.loseTimer <= 0) { G.startLoseFinish(); return; }
    }
    if (G.winTimer > 0) {
      G.winTimer -= dt;
      if (G.winTimer <= 0) { G.startWinFinish(); return; }
    }
  };

  // ------------------------------------------------------------ HÉROS
  G.updatePlayer = (dt) => {
    const p = G.player, inp = G.input, eff = G.getEff();
    p.invuln = Math.max(0, p.invuln - dt);
    p.hurtFlash = Math.max(0, p.hurtFlash - dt);
    p.hitFlash = Math.max(0, p.hitFlash - dt);
    p.dashCd = Math.max(0, p.dashCd - dt);
    p.jumpCd = Math.max(0, p.jumpCd - dt);
    p.groundBounceCd = Math.max(0, p.groundBounceCd - dt);
    p.propelCd = Math.max(0, p.propelCd - dt);
    G.propelCd = Math.max(0, G.propelCd - dt);
    G.lightningCd = Math.max(0, G.lightningCd - dt);
    G.cardCd = Math.max(0, G.cardCd - dt);
    G.entryHintT = Math.max(0, (G.entryHintT || 0) - dt);
    if (G.statPulse) for (const k of Object.keys(G.statPulse)) G.statPulse[k] = Math.max(0, G.statPulse[k] - dt * 1.3);
    if (p.maxHp !== eff.maxHp) p.maxHp = eff.maxHp;

    // reprise après chute
    if (p.downTimer > 0) {
      p.downTimer -= dt;
      if (p.downTimer <= 0) {
        if (p.hp > 0) { p.invuln = Math.max(p.invuln, 0.45); p.downTimer = 0; p.fallDir = 1; }
        else p.downTimer = 999;
      }
    }
    const control = p.downTimer <= 0 && !G.victory && p.hp > 0;
    const dragging = !!G.drag;
    let dragSlow = 1;
    if (dragging) {
      const mass = G.drag.kind === 'prop' ? G.drag.obj.mass : G.drag.obj.def.mass;
      dragSlow = clamp(1 - mass / (eff.dragCap * 1.7), 0.42, 0.94);
    }
    const carrySlow = G.carriedProp ? 0.94 : 1;
    const maxMove = eff.moveSpeed * dragSlow * carrySlow;

    if (control) {
      if (p.dashTimer > 0) {
        p.dashTimer -= dt;
        p.vx = p.dashVx; p.vy = p.dashVy;
        p.trailT -= dt;
        if (p.trailT <= 0) {
          p.trailT = 0.022;
          p.trail.push({ x: p.x + 14, y: p.y + 36, life: 0.26 });
          if (p.trail.length > 9) p.trail.shift();
        }
      } else {
        const targetVx = (inp.leftX || 0) * maxMove;
        const accel = p.onGround ? 13 : 5.5;
        p.vx += (targetVx - p.vx) * Math.min(1, dt * accel);
      }
      // saut (poussée vers le haut du joystick gauche)
      if (inp.leftY < -0.72 && !G._upLatch && p.onGround && p.dashTimer <= 0 && p.jumpCd <= 0) {
        p.vy = -560 - Math.min(60, eff.speed * 0.12);
        p.onGround = false; p.jumpCd = 0.22; G._upLatch = true;
        G.dust(p.x, 0, 5, '#bfc6dc'); SF.sound.wind ? SF.sound.wind() : null;
      }
      if (inp.leftY > -0.38) G._upLatch = false;
      // gravité
      const fastFall = inp.leftY > 0.78 && !p.onGround;
      if (p.dashTimer > 0 && Math.abs(p.dashDirY) < 0.55) p.vy += SF.GRAVITY * dt * 0.14;
      else p.vy += SF.GRAVITY * dt * (fastFall ? 1.55 : 1);
      p.x += p.vx * dt; p.y += p.vy * dt;
      // sol
      if (p.y >= -36) {
        if (!p.onGround && p.vy > 240) { G.dust(p.x, 0, 7, '#c7cde0'); if (p.vy > 650) G.shakeScreen(4); }
        p.y = -36; p.vy = 0; p.onGround = true; p.trail.length = 0;
      } else p.onGround = false;
      p.x = clamp(p.x, 22, G.worldW - 22);
      // orientation
      if (inp.mode === 0) {
        if (inp.rightActive && Math.abs(inp.rightX) > 0.12) p.face = inp.rightX >= 0 ? 1 : -1;
        else if (Math.abs(inp.leftX) > 0.16) p.face = inp.leftX >= 0 ? 1 : -1;
      } else if (Math.abs(inp.leftX) > 0.12) p.face = inp.leftX >= 0 ? 1 : -1;
    } else {
      // chute / défaite : physique seule
      p.dashTimer = 0;
      p.vy += SF.GRAVITY * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vx *= Math.pow(0.06, dt);
      if (p.y >= -36) { p.y = -36; p.vy = 0; p.onGround = true; }
      p.x = clamp(p.x, 22, G.worldW - 22);
    }
    // traînée de dash
    for (let i = p.trail.length - 1; i >= 0; i--) { p.trail[i].life -= dt; if (p.trail[i].life <= 0) p.trail.splice(i, 1); }

    // contrôle du bras / arme
    G.updateArm(dt, eff, control);

    // entraînement à la vitesse (déplacement soutenu en combat)
    if (control && G.enemy && G.enemy.alive && Math.abs(p.vx) > maxMove * 0.72 && p.onGround) {
      G.moveTrainT = (G.moveTrainT || 0) + dt;
      if (G.moveTrainT >= 0.5) {
        G.moveTrainT -= 0.5;
        const e = G.enemy;
        G.addMaxStat('speed', 0.018 * G.relevance('speed', e.def.tier));
      }
    }
  };

  G.pressDash = () => {
    if (!G.playing || G.victory || !G.player) return;
    const p = G.player;
    if (p.downTimer > 0 || p.dashCd > 0) return;
    const eff = G.getEff();
    let dx = G.input.leftX, dy = G.input.leftY;
    if (Math.hypot(dx, dy) < 0.22) { dx = p.face; dy = 0; }
    const n = norm(dx, dy); dx = n.x; dy = n.y;
    const spd = 500 + 560 * (1 - Math.exp(-eff.speed / 220)) + 90 * (1 - Math.exp(-eff.force / 240));
    p.vx = dx * spd + p.vx * 0.15;
    p.vy = dy * spd * 0.82 - (dy > -0.2 ? 30 : 0) + p.vy * 0.2;
    p.onGround = false;
    p.dashTimer = 0.165;
    p.dashVx = p.vx; p.dashVy = p.vy; p.dashDirX = dx; p.dashDirY = dy;
    p.dashCd = 0.58; p.trailT = 0; p.trail.length = 0;
    SF.sound.dash();
    G.dust(p.x, p.y + 36, 5, '#aeb9d8', -dx);
    G.addRing(p.x, p.y - 18, 8, 36, 0.22, '#8be8ff', 3);
    G.trainSpeedAction(0.07);
  };

  // ------------------------------------------------------------ OBJETS PHYSIQUES
  G.updateProps = (dt) => {
    const arr = G.props;
    for (const q of arr) {
      if (q.carried) continue;
      if (q.hitCd > 0) q.hitCd -= dt;
      q.vy += SF.GRAVITY * dt;
      q.x += q.vx * dt; q.y += q.vy * dt; q.angle += q.va * dt;
      // sol
      if (q.y >= -q.r) {
        const impact = q.vy;
        q.y = -q.r;
        if (impact > 90) {
          q.vy = -impact * 0.22;
          if (impact > 320) { G.dust(q.x, 0, 4, '#aab0c4'); if (impact > 600) G.shakeScreen(4); }
        } else q.vy = 0;
        q.vx *= Math.pow(0.05, dt);
        q.va *= Math.pow(0.03, dt);
        if (Math.abs(q.vx) < 4) q.vx = 0;
        if (Math.abs(q.va) < 0.06) { q.va = 0; q.angle += angleDiff(Math.round(q.angle / Math.PI) * Math.PI, q.angle) * Math.min(1, dt * 8); }
      } else { q.vx *= Math.pow(0.55, dt); }
      // murs
      if (q.x < q.r) { q.x = q.r; q.vx = Math.abs(q.vx) * 0.35; }
      if (q.x > G.worldW - q.r) { q.x = G.worldW - q.r; q.vx = -Math.abs(q.vx) * 0.35; }
    }
    // collisions objet-objet
    for (let i = 0; i < arr.length; i++) {
      const a = arr[i]; if (a.carried) continue;
      for (let j = i + 1; j < arr.length; j++) {
        const b = arr[j]; if (b.carried) continue;
        const dx = b.x - a.x, dy = b.y - a.y; const min = a.r + b.r;
        const d = Math.hypot(dx, dy);
        if (d > 0 && d < min) {
          const nx = dx / d, ny = dy / d, overlap = min - d;
          const ma = a.mass, mb = b.mass, total = ma + mb;
          a.x -= nx * overlap * (mb / total); a.y -= ny * overlap * (mb / total) * 0.5;
          b.x += nx * overlap * (ma / total); b.y += ny * overlap * (ma / total) * 0.5;
          const rvx = b.vx - a.vx, rvy = b.vy - a.vy;
          const vn = rvx * nx + rvy * ny;
          if (vn < 0) {
            const imp = -(1.45) * vn / (1 / ma + 1 / mb);
            a.vx -= (imp / ma) * nx; a.vy -= (imp / ma) * ny;
            b.vx += (imp / mb) * nx; b.vy += (imp / mb) * ny;
            if (Math.abs(imp) > 260) { G.sparks((a.x + b.x) / 2, (a.y + b.y) / 2, 5, '#d7d9e8', 0.7); }
          }
        }
      }
    }
    // collisions objet-ennemi
    const e = G.enemy;
    if (e && e.alive) {
      for (const q of arr) {
        if (q.carried) continue;
        const dx = q.x - e.x, dy = q.y - e.y; const d = Math.hypot(dx, dy);
        const minD = q.r + e.r + 2;
        if (d < minD) {
          const nx = dx / (d || 1), ny = dy / (d || 1), overlap = minD - d;
          const eMass = Math.max(8, e.def.mass || 50);
          q.x += nx * overlap * 0.75; q.y += ny * overlap * 0.4;
          e.x -= nx * overlap * 0.22;
          const rvx = q.vx - e.vx, rvy = q.vy - (e.vy || 0);
          const vn = rvx * nx + rvy * ny;
          const speed = Math.hypot(q.vx, q.vy);
          if (vn < -40 || (speed > 240 && !q.hitCd)) {
            if (q.hitCd <= 0) {
              const power = Math.max(1, speed);
              const dmg = Math.min(420, 0.15 * q.mass * Math.pow(power / 100, 2) * (0.75 + G.getEff().damage / 110));
              const dir = Math.sign(q.vx) || Math.sign(q.x - e.x) || 1;
              G.damageEnemy(e, dmg, { dir, knock: clamp(60 + power * (q.mass / (eMass + q.mass)) * 0.9, 60, 520), poise: Math.max(8, power * q.mass / 55), source: 'prop' });
              q.hitCd = 0.35;
              q.vx = -q.vx * 0.35; q.vy = -Math.abs(q.vy) * 0.25 - 60;
              G.sparks(q.x, q.y, 8, '#ffd166', 1.1);
              if (dmg > 30) SF.sound.hit(1);
              if (!e.alive) break;
            }
          }
          if (vn < 0) {
            const imp = -(1 + 0.35 * Math.min(1, q.mass / eMass)) * vn;
            const f = clamp(q.mass / (q.mass + eMass), 0.05, 0.8);
            q.vx -= f * (rvx - vn * nx) + imp * (1 / (1 + eMass / q.mass)) * nx;
            q.vy -= f * (rvy - vn * ny) * 0.3;
            e.vx += nx * (-vn) * (q.mass / (q.mass + eMass)) * 0.55;
            if (ny < -0.5) e.vy -= Math.abs(vn) * (q.mass / (q.mass + eMass)) * 0.2;
          }
        }
      }
    }
  };

  G.isPushableEntity = (obj, kind) => {
    const mass = kind === 'prop' ? obj.mass : obj.def.mass;
    return mass <= G.getEff().pushCap;
  };

  G.resolvePlayerProps = (dt) => {
    if (!G.player) return;
    const p = G.player, eff = G.getEff();
    if (p.downTimer > 0) return;
    const verticalOverlap = (obj, kind) => {
      const r = kind === 'prop' ? obj.r : (obj.r || 18);
      const oy = kind === 'prop' ? obj.y : (obj.y ?? -10);
      return Math.abs((p.y - 12) - oy) < 46 + r * 0.85;
    };
    const candidates = [];
    for (const q of G.props) if (!q.carried) candidates.push({ kind: 'prop', obj: q, mass: q.mass, r: q.r });
    for (const w of G.getAllWeaponsOnGround()) {
      if (w === G.weapon && !w.held && Math.hypot(w.vx, w.vy) > 95) continue;
      if (w.rest || Math.hypot(w.vx, w.vy) < 90) candidates.push({ kind: 'weapon', obj: w, mass: w.def.mass, r: w.r || Math.max(16, w.def.len * 0.2) });
    }
    for (const c of candidates) {
      if (G.drag && G.drag.obj === c.obj) continue;
      if (!verticalOverlap(c.obj, c.kind)) continue;
      const q = c.obj;
      const dx = q.x - p.x, minD = 19 + c.r;
      if (Math.abs(dx) >= minD) continue;
      const dir = dx >= 0 ? 1 : -1;
      const overlap = minD - Math.abs(dx);
      if (c.mass <= eff.pushCap) {
        // poussée
        const ease = clamp(1 - c.mass / eff.pushCap * 0.55, 0.25, 1);
        if (c.kind === 'prop') {
          q.vx += dir * 920 * ease * dt * (1 + eff.force / 180);
          q.x += dir * overlap * 0.55;
          if (!q.touched) { q.touched = true; G.trainForceFromMass(c.mass, 'push'); }
          q.pushTrain = (q.pushTrain || 0) + dt;
          if (q.pushTrain > 0.45) { q.pushTrain = 0; G.trainForceFromMass(c.mass, 'push'); }
        } else {
          q.x += dir * overlap * 0.6; q.vx += dir * 120 * ease * dt;
          q.vy = 0; q.rest = true;
          q.pushTrain = (q.pushTrain || 0) + dt;
          if (q.pushTrain > 0.5) { q.pushTrain = 0; G.trainForceFromMass(c.mass, 'push'); }
        }
        p.x -= dir * overlap * 0.45;
        p.vx *= clamp(1 - (c.mass / eff.pushCap) * 0.35, 0.55, 1);
      } else {
        p.x -= dir * overlap;
        if (dir * p.vx > 0) p.vx = 0;
        if (!c.blockMsg || G.time - c.blockMsg > 1.4) {
          c.blockMsg = G.time;
          const reqPush = Math.ceil(c.mass / 2.4);
          if (c.mass <= eff.dragCap) G.toast('Trop lourd pour pousser — maintenir PRISE pour traîner');
          else G.toast('Objet trop lourd (Force ' + reqPush + ' pour pousser, ' + Math.ceil(c.mass / 3.5) + ' pour traîner)');
        }
      }
    }
  };

  // ------------------------------------------------------------ CAMÉRA
  G.updateCamera = () => {
    const p = G.player; if (!p) return;
    const R = SF.Render;
    const z = R.zoom();
    const viewW = R.W / z;
    const half = viewW / 2;
    let target = p.x + p.face * 36;
    if (G.enemy && G.enemy.alive) target = p.x * 0.72 + G.enemy.x * 0.28;
    target = clamp(target, Math.min(half, G.worldW / 2), Math.max(G.worldW - half, G.worldW / 2));
    G.camX += (target - G.camX) * Math.min(1, (G.time ? 0.09 : 1) + 0.06);
    if (!isFinite(G.camX)) G.camX = target;
  };

  // ------------------------------------------------------------ FX UPDATE
  G.updateFX = (dt) => {
    for (let i = G.particles.length - 1; i >= 0; i--) {
      const p = G.particles[i]; p.vy += (p.gravity ?? 600) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot = (p.rot || 0) + dt * 6; p.life -= dt;
      if (p.life <= 0) G.particles.splice(i, 1);
    }
    for (let i = G.floaters.length - 1; i >= 0; i--) {
      const f = G.floaters[i]; f.y -= f.vy * dt; f.vy *= Math.pow(0.3, dt); f.life -= dt;
      if (f.life <= 0) G.floaters.splice(i, 1);
    }
    for (let i = G.rings.length - 1; i >= 0; i--) { G.rings[i].life -= dt; if (G.rings[i].life <= 0) G.rings.splice(i, 1); }
    for (let i = G.slashes.length - 1; i >= 0; i--) { G.slashes[i].life -= dt; if (G.slashes[i].life <= 0) G.slashes.splice(i, 1); }
    for (let i = G.bolts.length - 1; i >= 0; i--) { G.bolts[i].life -= dt; if (G.bolts[i].life <= 0) G.bolts.splice(i, 1); }
    for (let i = G.weaponTrail.length - 1; i >= 0; i--) { G.weaponTrail[i].life -= dt; if (G.weaponTrail[i].life <= 0) G.weaponTrail.splice(i, 1); }
  };

  // fin de mise à jour / init
  G.updateFireHold = (dt) => {
    if (G.victory || !G.player || G.player.downTimer > 0) return;
    G.fireHoldT += dt;
    const w = G.weapon; if (!w) return;
    const def = w.def;
    if (G.fireHeld && def.ranged && def.id !== 'hache_electrique') {
      if (def.ranged.type === 'flame') { if (G.input.mode !== 2 || true) G.tryShootRanged(def, false); }
      else if (G.input.mode !== 2 && G.fireHoldT > 0.05) G.tryShootRanged(def, false);
    }
  };
})();
