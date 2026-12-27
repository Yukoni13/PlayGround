/* Moteur — ennemis : dégâts, poise, IA, attaques télégraphiées, mort, victoire */
(function () {
  const SF = window.SF;
  const G = SF.Game;
  const clamp = G.clamp, angleDiff = G.angleDiff;
  const TAU = Math.PI * 2;

  // Distance idéale de combat par monstre (px)
  const PREF = {
    slime: 82, gobelin: 88, guepe: 120, squelette: 94, bandit: 104, mage: 252, momie: 98,
    chevalier: 104, sanglier: 190, golem: 132, bete: 104, sorciere: 224, chevalier_noir: 112,
    ogre: 114, golem_basalte: 124, dragon_cendre: 166, archimage: 286, roi: 138,
    dragon_orage: 286, titan: 142,
  };
  const BOSS_ENCH = { dragon_cendre: 'impact', archimage: 'electricity', roi: 'acceleration', dragon_orage: 'magnetism', titan: 'boomerang' };
  const BLINK = { name: 'Téléportation', kind: 'blink', cd: 2.7, minRange: 0, maxRange: 190, windup: 0.3, active: 0.08, recover: 0.36, dmg: 0, kb: 0, shape: 'circle', r: 54 };

  function moveDef(name) { return name === 'blink' ? BLINK : SF.MOVES[name]; }
  function playerCenter() { const p = G.player; return { x: p.x, y: p.y - 18 }; }
  function enemyOrigin(e) { return { x: e.x, y: e.y - e.h * 0.06 }; }
  function attackColor(e) { return e.enraged ? '#ff9b63' : e.def.tier === 'boss' ? '#ff5f8a' : e.def.tier === 'mini' ? '#ffb347' : '#ff7d8f'; }

  G.enemyDamage = (e, base) => {
    const ri = G.stage ? (G.stage.region || 0) : 0;
    let m = 1 + ri * 0.075;
    if (e && e.enraged) m *= 1.15;
    if (e && e.phase2 && e.def.tier === 'boss') m *= 1.08;
    return Math.max(1, base * m);
  };

  function defaultActive(m) {
    switch (m.kind) {
      case 'proj': case 'volley': return 0.12;
      case 'beam': return m.active || 0.22;
      case 'flame': return m.active || 0.95;
      case 'strikes': return (m.count || 1) * (m.interval || 0.28) + 0.12;
      case 'waves': return 0.2;
      case 'blink': return 0.08;
      case 'melee': case 'slam': return m.active || 0.14;
      case 'lunge': case 'leap': return m.active || 0.34;
      default: return 0.2;
    }
  }

  // ------------------------------------------------------------ ÉTOURDI / ENRAGÉ
  G.staggerEnemy = (e, dir) => {
    if (!e || !e.alive) return;
    const factor = e.def.aggro >= 4 ? 0.68 : 1;
    const base = e.def.tier === 'boss' ? 0.5 : e.def.tier === 'mini' ? 0.72 : 0.95;
    const dur = base * factor;
    e.downTimer = Math.max(e.downTimer || 0, dur);
    e.downMax = dur;
    e.fallDir = dir >= 0 ? 1 : -1;
    e.attack = null;
    e.flyingAttack = false;
    e.laneHit = false;
    e.poise = e.maxPoise;
    e.poiseTimer = 3.2;
    e.hitLean = 0;
    e.vx += (dir >= 0 ? 1 : -1) * 150 * (e.def.tier === 'boss' ? 0.3 : 1);
    if (e.fly) e.groundedT = Math.max(e.groundedT || 0, 1.2);
    G.addFloater(e.def.tier === 'boss' ? 'ÉBRANLÉ !' : 'DÉSÉQUILIBRÉ !', e.x, e.y - e.h * 0.55, '#ffe66d', e.def.tier === 'boss' ? 19 : 16);
    G.addRing(e.x, e.y, 14, Math.max(52, e.h * 0.7), 0.32, '#ffe66d', 4);
    G.sparks(e.x, e.y, 8, '#ffe66d', 1);
    G.shakeScreen(e.def.tier === 'boss' ? 9 : 5);
    SF.sound.heavy();
  };

  G.triggerEnrage = (e) => {
    if (!e || !e.alive || e.enraged) return;
    e.enraged = true;
    e.phase2 = true;
    for (const k of Object.keys(e.moveCd || {})) e.moveCd[k] *= 0.62;
    e.globalCd = Math.min(e.globalCd || 0, 0.35);
    G.addFloater('RAGE !', e.x, e.y - e.h * 0.62, '#ff6b6b', 24);
    G.addRing(e.x, e.y, 18, Math.max(110, e.h), 0.5, '#ff5f7a', 6);
    G.addRing(e.x, e.y, 10, 70, 0.35, '#ffe66d', 3);
    G.sparks(e.x, e.y, 18, '#ff7d6b', 1.4);
    G.shakeScreen(14);
    SF.sound.heavy();
    SF.sound.boom();
    G.toast('RAGE DE ' + e.def.name.toUpperCase() + ' !');
  };

  // ------------------------------------------------------------ DÉGÂTS À L'ENNEMI
  G.damageEnemy = (e, amount, opts = {}) => {
    if (!e || !e.alive || !(amount > 0) || G.victory) return 0;
    if ((e.invuln || 0) > 0) return 0;
    let dmg = amount;
    if (e.def.id === 'titan') dmg *= 1.2; // berserker : néglige sa défense
    if (opts.crit) dmg *= 1.12;
    dmg = Math.max(1, dmg);
    const before = e.hp;
    e.hp = Math.max(0, e.hp - dmg);
    const dealt = Math.min(dmg, before);
    e.hitFlash = Math.max(e.hitFlash || 0, opts.softHit ? 0.07 : 0.13);
    e.wasHit = true;
    e.provoked = true;
    e.lastHitT = G.time;
    e.poiseTimer = 2.4;
    if (e.aggroBase <= 1) e.aggro = Math.max(e.aggro, 2);
    const p = G.player;
    const dir = Math.sign(opts.dir || (p ? p.x - e.x : 1)) || 1;
    if (p) e.facing = p.x >= e.x ? 1 : -1;
    const massFactor = e.def.tier === 'boss' ? 0.3 : e.def.tier === 'mini' ? 0.58 : 1;
    const kb = (opts.knock || 0) * massFactor;
    e.vx += dir * kb;
    e.hitLean = clamp(dir * kb * 0.0022, -0.38, 0.38);

    const src = opts.source || '';
    if (src !== 'arme' && src !== 'arme lancée') {
      G.damageNumbers(e, e.x, e.y - e.h * 0.26, dmg, opts.crit, opts.color || (opts.crit ? '#ffe66d' : '#ffffff'));
    }
    if (!opts.noPoise && (e.downTimer || 0) <= 0) {
      e.poise -= (opts.poise ?? dmg * 0.18);
      if (e.poise <= 0) G.staggerEnemy(e, dir);
    }
    G.trainDamage(dealt, e.def.tier);
    if (G.hits) {
      G.hits.push({ t: G.time, dmg: dealt, src });
      if (G.hits.length > 160) G.hits.shift();
    }
    // boss : phase 2 puis rage
    if (e.def.tier === 'boss' && !e.phase2 && e.hp > 0 && e.hp <= e.maxHp * 0.5) {
      e.phase2 = true;
      if (e.def.enrage && e.hp > e.maxHp * 0.35) {
        G.addFloater('PHASE 2', e.x, e.y - e.h * 0.62, e.def.accent || '#ffb347', 20);
        G.addRing(e.x, e.y, 16, 90, 0.4, e.def.accent || '#ffb347', 4);
        SF.sound.heavy();
      }
    }
    if (e.def.enrage && !e.enraged && e.hp > 0) {
      if (e.hp <= e.maxHp * 0.35 || dmg >= e.maxHp * 0.12) G.triggerEnrage(e);
    }
    if (e.hp <= 0) killEnemy(e, dir, opts);
    return dealt;
  };

  function killEnemy(e, dir, opts) {
    e.alive = false;
    e.dead = true;
    e.hp = 0;
    e.deathDir = dir || 1;
    e.fallDir = dir >= 0 ? 1 : -1;
    e.attack = null;
    e.flyingAttack = false;
    e.deadDelay = 2.7;
    e.victoryReady = false;
    G.hazards.length = 0;
    G.orb = null;
    G.strikes.length = 0;
    G.waves.length = 0;
    G.telegraphs = [];
    G.addFloater('VAINCU !', e.x, e.y - e.h * 0.55, '#ffd166', 28);
    G.addRing(e.x, e.y, 10, Math.max(120, e.h * 1.1), 0.6, e.def.accent || '#ffd166', 6);
    G.sparks(e.x, e.y, e.def.tier === 'boss' ? 30 : 14, e.def.accent || '#ffd166', 1.5);
    G.dust(e.x, 0, 10, '#d9dcec', -e.fallDir);
    G.shakeScreen(e.def.tier === 'boss' ? 18 : 10);
    SF.sound.heavy();
    if (e.def.tier === 'boss') SF.sound.boom();
    G.grantKillRewards(e);
    // l'arme du monstre tombe au sol
    if (e.def.weapon) {
      const def = SF.getWeapon(e.def.weapon);
      const w = G.spawnGroundWeapon(def, clamp(e.x, 70, G.worldW - 70), -24, { dropped: true, rest: true, angle: 0 });
      w.vx = (Math.random() - 0.5) * 170;
      w.vy = -220;
      w.va = (Math.random() - 0.5) * 9;
      w.rest = false; w.isGround = true;
      G.addFloater('ARME AU SOL', clamp(e.x, 80, G.worldW - 80), -86, '#ffd166', 17);
      G.toast('Arme tombée : ' + def.name + ' — PRISE pour la ramasser !');
    } else {
      G.toast('Ennemi vaincu !');
    }
    void opts;
  }

  function finishKillVictory(e) {
    if (G.victory || !G.stage) return;
    const S = SF.Save.data;
    const sw = G.stageRewards.weaponDrop;
    if (G.stage.type === 'fight' && e.def.weapon && !sw) S.drops[G.stageId] = e.def.weapon;
    if (sw) delete S.drops[G.stageId];
    let unlocked = null;
    const en = BOSS_ENCH[e.def.id];
    if (en && !S.unlockedEnch.includes(en)) {
      S.unlockedEnch.push(en);
      unlocked = Object.assign({ id: en }, SF.ENCHANTMENTS[en]);
      G.addFloater('ENCHANTEMENT : ' + SF.ENCHANTMENTS[en].name, G.player.x, G.player.y - 96, SF.ENCHANTMENTS[en].color, 18);
    }
    G.triggerVictory({
      type: 'fight', enemyId: e.def.id, enemyName: e.def.name, enemyTier: e.def.tier,
      unlockedEnch: unlocked, weaponId: e.def.weapon || null,
    });
  }

  G.triggerVictory = (detail = {}) => {
    if (G.victory || !G.stage) return;
    G.victory = true;
    G.winTimer = detail.delay ?? 0.85;
    const S = SF.Save.data;
    const st = G.stage;
    S.cleared[G.stageId] = true;
    G.hazards = [];
    G.orb = null;
    G.telegraphs = [];
    G.strikes.length = 0;
    G.waves.length = 0;
    if (G.enemy) G.enemy.attack = null;
    if (G.player) G.player.invuln = Math.max(G.player.invuln || 0, 6);
    const stats = Object.assign({ force: 0, speed: 0, damage: 0 }, G.stageRewards.stats || {});
    G.pendingResult = {
      type: detail.type || st.type,
      stageId: st.id, stageTitle: st.title,
      regionName: (SF.REGIONS[st.region] || {}).name || '',
      regionIndex: st.region, theme: st.theme,
      enemy: detail.enemyName || null, tier: detail.enemyTier || null,
      unlockedEnch: detail.unlockedEnch || null,
      stats, kill: G.stageRewards.kill || null,
      weaponDrop: G.stageRewards.weaponDrop || null,
      weaponLeft: (st.type === 'fight' && detail.enemyId && S.drops[st.id]) ? S.drops[st.id] : null,
      relic: G.stageRewards.relic || detail.weapon || null,
      time: G.time,
      hpLeft: G.player ? Math.max(0, G.player.hp) : 0,
      maxHp: G.player ? (G.player.maxHp || G.maxHpFor(S.max)) : 0,
      totalCleared: SF.STAGES.filter((s) => S.cleared[s.id]).length,
      totalStages: SF.STAGES.length,
      ownedCount: S.owned.length,
      allCleared: SF.STAGES.every((s) => S.cleared[s.id]),
    };
    SF.Save.save();
    SF.sound.win();
  };

  // ------------------------------------------------------------ PHYSIQUE ENNEMI
  function integrate(e, dt) {
    if (e.fly) {
      if (e.groundedT > 0) {
        e.restY = -e.h / 2;
        e.vy += SF.GRAVITY * dt;
        e.y += e.vy * dt;
        if (e.y >= e.restY) { e.y = e.restY; e.vy = 0; e.onGround = true; } else e.onGround = false;
      } else {
        if (e.baseRestY !== undefined) e.restY = e.baseRestY;
        const targetY = e.restY + Math.sin(G.time * 2.2 + (e.animT || 0)) * 6;
        e.y += (targetY - e.y) * Math.min(1, dt * 4);
        e.vy = 0; e.onGround = false;
      }
      e.x += e.vx * dt;
    } else {
      e.vy += SF.GRAVITY * dt;
      e.y += e.vy * dt;
      e.x += e.vx * dt;
      if (e.y >= e.restY) { e.y = e.restY; e.vy = 0; e.onGround = true; } else e.onGround = false;
    }
    e.x = clamp(e.x, e.r + 14, G.worldW - e.r - 14);
    e.walkPhase = (e.walkPhase || 0) + Math.abs(e.vx) * dt * 0.05;
    e.bob = (e.fly && e.groundedT <= 0) ? Math.sin(G.time * 3 + (e.animT || 0)) * 3 : 0;
  }

  function shoveProps(x, radius, power, dir) {
    for (const q of G.props) {
      if (q.carried) continue;
      const dx = q.x - x, d = Math.abs(dx), r = radius + q.r;
      if (d < r) {
        const f = 1 - d / r;
        const s = Math.sign(dx) || dir || 1;
        q.vx += s * power * f; q.vy -= power * 0.45 * f; q.va += s * 4 * f;
      }
    }
  }

  function spawnEnemyProjectile(e, m, angle, proj, opts = {}) {
    const orig = enemyOrigin(e);
    const pr = proj || m.proj || {};
    const speed = pr.speed || 420;
    const r = pr.r || 11;
    const dmg = G.enemyDamage(e, opts.dmg ?? m.dmg ?? 10);
    const ox = orig.x + Math.cos(angle) * (e.r * 0.55 + 12);
    const oy = orig.y + Math.sin(angle) * (e.r * 0.3 + 8);
    return G.addHazard({
      from: 'enemy', kind: pr.type || 'orb', x: ox, y: oy,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      r, gravity: pr.gravity || 0, color: pr.color || '#ff9fb5', damage: dmg,
      kb: m.kb || 180, life: pr.homing ? 4.6 : 4.0, homing: pr.homing || 0,
      aoe: pr.type === 'cannon' ? 62 : 0, spin: Math.random() * 6,
    });
  }

  function spawnWaves(e, m, cfg = {}) {
    const cnt = cfg.count || 1;
    const speed = cfg.speed || m.waveSpeed || 340;
    const life = cfg.life || m.waveLife || 1.1;
    const r = Math.max(32, Math.min(54, (m.r || 42) * 0.72));
    const dmg = G.enemyDamage(e, m.dmg || 20);
    const kb = m.kb || 280;
    const colors = { titan: '#ff8ab0', golem_basalte: '#ff7a3d', dragon_orage: '#ffe66d', roi: '#ffcf6b' };
    const color = colors[e.def.id] || (e.enraged ? '#ff9b63' : '#ffb347');
    for (const s of [-1, 1]) {
      for (let i = 0; i < cnt; i++) {
        G.addWave({
          x: clamp(e.x + s * (e.r * 0.4), 26, G.worldW - 26), vx: s * speed, r, life,
          delay: i * 0.18, dmg, kb, color,
        });
      }
    }
  }

  // ------------------------------------------------------------ ATTAQUES
  function updateAim(e, a) {
    const m = a.m, p = G.player, orig = enemyOrigin(e), pc = playerCenter();
    const dx = pc.x - orig.x, dy = pc.y - orig.y;
    a.dir = dx >= 0 ? 1 : -1;
    if (m.kind === 'lunge' && !e.fly) a.angle = a.dir >= 0 ? 0 : Math.PI;
    else a.angle = Math.atan2(dy, dx);
    if (m.kind === 'lunge' || m.kind === 'leap') {
      const dist = Math.hypot(dx, Math.min(Math.abs(dy), 140));
      a.laneLen = clamp(dist + (e.fly ? 80 : 160), 180, (m.maxRange || 420) + 120);
      a.laneW = Math.max(46, (m.r || 50) * 1.05);
    }
    if (m.kind === 'beam') {
      a.beamLen = clamp(Math.hypot(dx, dy) + 150, 220, 640);
    }
  }

  function pushTelegraph(e, a) {
    const m = a.m, prog = clamp(a.t / a.windup, 0, 1), orig = enemyOrigin(e), color = attackColor(e);
    if (!G.telegraphs) return;
    if (m.kind === 'blink') {
      G.telegraphs.push({ shape: 'circle', x: e.x, r: 54, progress: prog, color: '#b18cff' }); return;
    }
    if (m.kind === 'strikes') {
      const px = clamp(G.player.x, 36, G.worldW - 36);
      G.telegraphs.push({ shape: 'strike', x: px, r: m.r || 60, progress: prog, color });
      return;
    }
    if (m.kind === 'slam') {
      G.telegraphs.push({ shape: 'circle', x: e.x, r: m.r, progress: prog, color }); return;
    }
    if (m.kind === 'melee') {
      G.telegraphs.push({ shape: 'arc', x: orig.x, y: orig.y, r: m.r, angle: a.angle, arc: m.arc || 1.6, progress: prog, color }); return;
    }
    if (m.kind === 'flame') {
      G.telegraphs.push({ shape: 'cone', x: orig.x, y: orig.y, len: m.range || 235, angle: a.angle, arc: m.arc || 0.62, progress: prog, color: '#ff8a4c' }); return;
    }
    if (m.kind === 'beam') {
      G.telegraphs.push({ shape: 'lane', x: orig.x, y: orig.y, angle: a.angle, len: a.beamLen || 320, w: m.width || 30, progress: prog, color: '#c08bff' }); return;
    }
    if (m.kind === 'lunge' || m.kind === 'leap') {
      G.telegraphs.push({ shape: 'lane', x: orig.x, y: orig.y, angle: a.angle, len: a.laneLen || 230, w: a.laneW || 48, progress: prog, color }); return;
    }
    if (m.kind === 'waves') {
      G.telegraphs.push({ shape: 'circle', x: e.x, r: Math.max(46, e.r + 20), progress: prog, color: '#ffb347' }); return;
    }
    // projectiles
    const tl = clamp(Math.hypot(G.player.x - orig.x, (G.player.y - 18) - orig.y) + 90, 150, 420);
    G.telegraphs.push({ shape: 'lane', x: orig.x, y: orig.y, angle: a.angle, len: tl, w: 16, progress: prog, color });
  }

  function startAttack(e, name, m) {
    const p = G.player;
    e.facing = p.x >= e.x ? 1 : -1;
    const windup = Math.max(0.18, (m.windup || 0.4) * (e.enraged ? 0.82 : 1));
    const a = {
      name, m, t: 0, phase: 'windup', windup, active: defaultActive(m), recover: m.recover || 0.5,
      angle: 0, dir: e.facing, laneLen: m.maxRange || 220, laneW: 48, beamLen: 320,
      spawned: false, hit: false, tickT: 0, strikeT: 0.02, strikesLeft: 0, activeDone: false, isBlink: name === 'blink',
    };
    updateAim(e, a);
    e.attack = a;
    const rate = (e.enraged ? 0.72 : 1) * (e.phase2 && e.def.tier === 'boss' ? 0.9 : 1);
    e.moveCd[name] = (m.cd || 1.2) * rate;
    e.globalCd = (a.windup + a.active + a.recover + 0.28) * (e.enraged ? 0.84 : 1) + Math.random() * 0.2;
    e.laneHit = false;
    if (m.kind === 'proj' || m.kind === 'volley' || m.kind === 'beam') SF.sound.swing();
  }

  function tryHitPlayer(e, m, opts = {}) {
    const p = G.player; if (!p || p.hp <= 0) return false;
    const dmg = G.enemyDamage(e, m.dmg || 10);
    const dir = opts.dir ?? (Math.sign(p.x - e.x) || e.facing || 1);
    return G.hitPlayer(dmg, opts.kb ?? m.kb ?? 180, dir, opts.hitOpts || {});
  }

  function beginActive(e, a) {
    const m = a.m, p = G.player, orig = enemyOrigin(e), color = attackColor(e);
    a.spawned = true; a.t = 0;
    if (m.kind === 'melee') {
      const pc = playerCenter();
      const ang = Math.atan2(pc.y - orig.y, pc.x - orig.x);
      const dist = Math.hypot(pc.x - orig.x, pc.y - orig.y);
      let hit = false;
      if (dist < (m.r || 110) + 22 && Math.abs(angleDiff(ang, a.angle)) <= (m.arc || 1.6) / 2 + 0.14) {
        hit = tryHitPlayer(e, m, { dir: Math.sign(Math.cos(a.angle)) || a.dir });
      }
      G.addSlash(orig.x, orig.y, (m.r || 110) * 0.86, a.angle, m.arc || 1.6, 0.22, e.def.accent || '#ffd166', 9);
      if (!hit) SF.sound.swing();
    } else if (m.kind === 'slam') {
      const r = m.r || 130;
      const pGrounded = p && (p.y + 36) > -56;
      if (pGrounded && Math.abs(p.x - e.x) < r + 6) {
        tryHitPlayer(e, m, { dir: Math.sign(p.x - e.x) || e.facing });
      }
      if (m.shockProps) shoveProps(e.x, r, Math.min(560, 180 + (e.def.force || 40) * 2.2), e.facing);
      G.addRing(e.x, -4, 14, r, 0.32, color, 6);
      G.addRing(e.x, -4, 8, r * 0.62, 0.24, '#ffe66d', 3);
      G.dust(e.x, 0, 10, '#d9dcec');
      G.sparks(e.x, -4, 12, e.def.accent || '#ffb347', 1.2);
      G.shakeScreen(clamp(4 + r / 22, 5, 15));
      SF.sound.heavy();
      if (m.waves) spawnWaves(e, m, m.waves);
    } else if (m.kind === 'lunge') {
      const speed = m.speed || 460;
      if (e.fly) {
        e.vx = Math.cos(a.angle) * speed; e.vy = Math.sin(a.angle) * speed;
        e.flyingAttack = true;
      } else {
        e.vx = a.dir * speed; e.vy = 0; e.flyingAttack = false;
      }
      e.laneHit = false;
      G.dust(e.x, 0, 5, '#d9dcec', -a.dir);
      SF.sound.swing();
    } else if (m.kind === 'leap') {
      e.vx = a.dir * (m.leapVx || 250);
      e.vy = -(m.leapVy || 390);
      e.laneHit = false;
      e.onGround = false;
      G.dust(e.x, 0, 6, '#d9dcec', -a.dir);
    } else if (m.kind === 'proj') {
      spawnEnemyProjectile(e, m, a.angle, m.proj);
      G.sparks(orig.x + Math.cos(a.angle) * 20, orig.y + Math.sin(a.angle) * 20, 6, m.proj.color || '#ffb347', 0.9);
      if (m.proj && (m.proj.type === 'cannon' || m.proj.type === 'boulder')) { SF.sound.boom(); G.shakeScreen(5); } else SF.sound.shoot();
    } else if (m.kind === 'volley') {
      const count = m.count || 3, half = m.spread || 0.3;
      for (let i = 0; i < count; i++) {
        const off = count > 1 ? (i / (count - 1) - 0.5) * 2 * half : 0;
        spawnEnemyProjectile(e, m, a.angle + off, m.proj, { dmg: m.dmg });
      }
      SF.sound.shoot();
      G.sparks(orig.x + Math.cos(a.angle) * 22, orig.y + Math.sin(a.angle) * 22, 8, m.proj.color || '#ffb347', 1);
    } else if (m.kind === 'flame') {
      a.tickT = 0.12;
      SF.sound.shoot();
    } else if (m.kind === 'beam') {
      const len = a.beamLen || 340;
      const ex = orig.x + Math.cos(a.angle) * len, ey = orig.y + Math.sin(a.angle) * len;
      const pc = playerCenter();
      // distance point -> segment
      const vx = Math.cos(a.angle), vy = Math.sin(a.angle);
      const t = clamp((pc.x - orig.x) * vx + (pc.y - orig.y) * vy, 0, len);
      const hx = orig.x + vx * t, hy = orig.y + vy * t;
      const d = Math.hypot(pc.x - hx, pc.y - hy);
      if (d < (m.width || 30) / 2 + 18) tryHitPlayer(e, m, { dir: Math.sign(vx) || a.dir });
      G.addBolt(orig.x, orig.y, ex, ey, '#c08bff', 0.24, (m.width || 30) * 0.72, 9);
      G.addBolt(orig.x, orig.y, ex, ey, '#ffffff', 0.18, 4, 5);
      G.addRing(orig.x, orig.y, 12, 52, 0.25, '#c08bff', 4);
      G.sparks(ex, ey, 10, '#c08bff', 1.1);
      G.shakeScreen(8);
      SF.sound.zap();
    } else if (m.kind === 'strikes') {
      a.strikesLeft = m.count || 3; a.strikeT = 0.02;
      SF.sound.swing();
    } else if (m.kind === 'waves') {
      spawnWaves(e, m, m.waves || m);
      G.addRing(e.x, -4, 12, Math.max(90, e.r * 2.4), 0.35, color, 4);
      G.shakeScreen(6);
      SF.sound.heavy();
    } else if (m.kind === 'blink') {
      const pc = playerCenter();
      const origX = e.x;
      let side = Math.random() < 0.55 ? -1 : 1;
      if (pc.x + side * 220 < 90 || pc.x + side * 220 > G.worldW - 90) side = -side;
      let nx = pc.x + side * (190 + Math.random() * 90);
      nx = clamp(nx, e.r + 24, G.worldW - e.r - 24);
      if (Math.abs(nx - pc.x) < 140) nx = clamp(pc.x - side * 230, e.r + 24, G.worldW - e.r - 24);
      G.addRing(origX, e.y, 12, 58, 0.28, '#b18cff', 4);
      G.sparks(origX, e.y, 12, '#b18cff', 1.1);
      e.x = nx; e.vx = 0; e.vy = 0;
      e.facing = pc.x >= e.x ? 1 : -1;
      G.addRing(e.x, e.y, 10, 62, 0.3, '#b18cff', 4);
      G.sparks(e.x, e.y, 12, '#d6b3ff', 1.1);
      SF.sound.zap();
    }
  }

  function endActive(e, a) {
    const m = a.m;
    if (m.kind === 'lunge') {
      if (e.fly) { e.flyingAttack = false; e.vx *= 0.35; e.vy = 0; }
      else e.vx *= 0.25;
    }
    if (m.kind === 'leap') { e.vx *= 0.45; }
    if (m.kind === 'melee' || m.kind === 'slam' || m.kind === 'waves') e.hit = true;
  }

  function runActive(e, a, dt) {
    const m = a.m, p = G.player;
    if (!p) return;
    if (m.kind === 'flame') {
      const orig = enemyOrigin(e);
      if (Math.random() < dt * 60) {
        const ang = a.angle + (Math.random() - 0.5) * (m.arc || 0.62);
        const sp = 230 + Math.random() * 230;
        G.addParticle({
          x: orig.x + Math.cos(ang) * e.r * 0.4, y: orig.y + Math.sin(ang) * e.r * 0.3 + 4,
          vx: Math.cos(ang) * sp + e.vx * 0.2, vy: Math.sin(ang) * sp - 20,
          life: 0.24 + Math.random() * 0.2, r: 6 + Math.random() * 7,
          color: Math.random() < 0.5 ? '#ffb347' : '#ff6b3d', glow: true, gravity: -90,
        });
      }
      a.tickT -= dt;
      if (a.tickT <= 0) {
        a.tickT = m.tick || 0.22;
        const pc = playerCenter();
        const dx = pc.x - orig.x, dy = pc.y - orig.y, d = Math.hypot(dx, dy);
        if (d < (m.range || 235) + 18 && Math.abs(angleDiff(Math.atan2(dy, dx), a.angle)) < (m.arc || 0.62) / 2 + 0.09) {
          const dmg = G.enemyDamage(e, m.dmg || 6);
          G.hitPlayer(dmg, m.kb || 120, Math.sign(dx) || a.dir, { invuln: 0.22 });
        }
      }
      e.vx += (0 - e.vx) * Math.min(1, dt * 8);
      integrate(e, dt);
      return;
    }
    if (m.kind === 'strikes') {
      a.strikeT -= dt;
      while ((a.strikesLeft || 0) > 0 && a.strikeT <= 0) {
        const px = clamp(p.x, 40, G.worldW - 40);
        G.addStrike({
          x: px, r: m.r || 60, delay: 0.36, dmg: G.enemyDamage(e, m.dmg || 20),
          kb: m.kb || 300, color: e.enraged ? '#ffb347' : '#ffe66d',
        });
        a.strikesLeft--;
        a.strikeT += (m.interval || 0.28);
      }
      e.vx += (0 - e.vx) * Math.min(1, dt * 8);
      integrate(e, dt);
      return;
    }
    if (m.kind === 'lunge' || m.kind === 'leap') {
      if (m.kind === 'lunge') {
        if (e.fly) {
          e.x += e.vx * dt; e.y = clamp(e.y + e.vy * dt, -520, -8);
        } else {
          e.x += e.vx * dt; e.y = e.restY;
        }
        e.facing = Math.sign(e.vx) || e.facing;
        if (Math.random() < dt * 45) G.dust(e.x, 0, 1, '#d9dcec', -(Math.sign(e.vx) || 1));
      } else {
        e.vy += SF.GRAVITY * dt;
        e.x += e.vx * dt; e.y += e.vy * dt;
        if (e.y >= e.restY && e.vy > 0) {
          e.y = e.restY; e.vy = 0; e.onGround = true;
          if (a.t > 0.05) a.activeDone = true;
        }
      }
      if (e.x < e.r + 14 || e.x > G.worldW - e.r - 14) {
        e.x = clamp(e.x, e.r + 14, G.worldW - e.r - 14);
        if (!e.fly && m.kind === 'lunge') { a.activeDone = true; e.vx = 0; }
      }
      if (!e.laneHit) {
        const pc = playerCenter();
        const dx = pc.x - e.x, dy = pc.y - (e.y - e.h * 0.03);
        const hit = Math.abs(dx) < (m.kind === 'leap' ? (m.r || 60) + 12 : Math.max(e.r + 16, m.r || 50) + 12)
          && Math.abs(dy) < Math.max(56, e.h * 0.56);
        if (hit) {
          const dmg = G.enemyDamage(e, m.dmg || 15);
          const ok = G.hitPlayer(dmg, m.kb || 250, Math.sign(dx) || a.dir, { invuln: 0.55 });
          if (ok) {
            e.laneHit = true;
            G.sparks(pc.x, pc.y, 8, e.def.accent || '#ffb347', 1.1);
            G.addSlash(pc.x, pc.y, 40, Math.atan2(dy, dx), 2.2, 0.18, e.def.accent || '#ffb347', 7);
            SF.sound.hit(1);
          }
        }
      }
      if (a.activeDone && a.t > 0.1) a.t = Math.max(a.t, a.active);
      return;
    }
    // attaques instantanées : l'ennemi reste globalement sur place
    e.vx += (0 - e.vx) * Math.min(1, dt * 9);
    integrate(e, dt);
  }

  function updateAttack(e, dt) {
    const a = e.attack; if (!a) return;
    const p = G.player; if (!p) { e.attack = null; return; }
    a.t += dt;
    if (a.phase === 'windup') {
      if (a.t < a.windup * 0.64) updateAim(e, a);
      pushTelegraph(e, a);
      e.facing = a.dir || e.facing;
      e.vx += (0 - e.vx) * Math.min(1, dt * 10);
      integrate(e, dt);
      if (a.t >= a.windup) {
        a.phase = 'active'; a.t = 0;
        beginActive(e, a);
      }
      return;
    }
    if (a.phase === 'active') {
      runActive(e, a, dt);
      if (a.t >= a.active) {
        a.phase = 'recover'; a.t = 0;
        endActive(e, a);
      }
      return;
    }
    // recover
    e.vx += (0 - e.vx) * Math.min(1, dt * 7);
    if (!e.flyingAttack) integrate(e, dt);
    if (a.t >= a.recover) {
      e.attack = null;
      e.globalCd = Math.max(e.globalCd || 0, 0.16 + Math.random() * 0.2);
    }
  }

  // ------------------------------------------------------------ CERVEAU
  function brain(e, dt) {
    const p = G.player, def = e.def;
    if (!p) return;
    const dx = p.x - e.x, dist = Math.abs(dx), dir = dx >= 0 ? 1 : -1;
    e.facing = dir;
    const aggroActive = e.provoked || e.aggro >= 2;
    const speed = def.speed * (e.enraged ? 1.16 : 1) * (e.phase2 && def.tier === 'boss' ? 1.08 : 1);
    const hasRanged = def.moves.some((n) => {
      const m = moveDef(n); return m && ['proj', 'volley', 'beam', 'strikes', 'waves', 'flame'].includes(m.kind);
    });
    const fleeing = e.aggroBase === 2 && e.hp < e.maxHp * 0.22 && hasRanged;
    let desired = 0;
    if (!aggroActive) desired = 0;
    else if (fleeing) desired = dist < 440 ? -dir : 0;
    else {
      const pref = PREF[def.id] || 100;
      if (dist > pref + 18) desired = dir;
      else if (dist < pref - 26) desired = -dir;
    }
    const targetVx = desired * speed * (e.fly ? 1.04 : 1);
    const accel = e.fly || e.onGround ? 7 : 3;
    e.vx += (targetVx - e.vx) * Math.min(1, dt * accel);

    if (aggroActive && (e.globalCd || 0) <= 0 && (e.introT || 0) <= 0) {
      const choices = [];
      for (const name of def.moves) {
        const m = moveDef(name); if (!m) continue;
        if ((e.moveCd[name] || 0) > 0) continue;
        if (m.kind === 'blink') { if (dist < 200) choices.push({ name, m }); continue; }
        const minR = m.minRange || 0, maxR = m.maxRange || 200;
        if (dist < minR || dist > maxR) continue;
        if (fleeing && !['proj', 'volley', 'beam', 'strikes', 'waves'].includes(m.kind)) continue;
        choices.push({ name, m });
      }
      if (choices.length) {
        const pick = choices[Math.floor(Math.random() * choices.length)];
        startAttack(e, pick.name, pick.m);
      }
    }
    integrate(e, dt);
  }

  // ------------------------------------------------------------ UPDATE ENNEMI
  G.updateEnemy = (dt) => {
    const e = G.enemy, p = G.player;
    if (!e) return;
    if (!p) { e.attack = null; return; }
    // ennemi vaincu : fenêtre de ramassage puis victoire
    if (!e.alive) {
      if (!e.victoryReady) {
        e.deadDelay = (e.deadDelay ?? 0) - dt;
        if (e.deadDelay <= 0) { e.victoryReady = true; finishKillVictory(e); }
      }
      return;
    }
    if (G.victory || p.hp <= 0 || G.loseTimer > 0) { e.attack = null; return; }
    if (!e._ready) {
      e._ready = true;
      e.baseRestY = e.restY;
      e.introT = 0.95;
      e.moveCd = e.moveCd || {};
      e.poise = e.maxPoise;
      e.downTimer = 0;
      e.groundedT = 0;
      e.flyingAttack = false;
      e.lastHitT = -99;
      e.animT = Math.random() * 9;
      e.globalCd = 0.6;
    }
    if (e.invuln > 0) e.invuln -= dt;
    if (e.hitFlash > 0) e.hitFlash -= dt;
    if (e.hitLean) e.hitLean += (0 - e.hitLean) * Math.min(1, dt * 8);
    if (e.introT > 0) e.introT -= dt;
    if (e.groundedT > 0) e.groundedT = Math.max(0, e.groundedT - dt);
    if (e.globalCd > 0) e.globalCd -= dt;
    for (const k of Object.keys(e.moveCd)) if (e.moveCd[k] > 0) e.moveCd[k] = Math.max(0, e.moveCd[k] - dt);
    if (e.poiseTimer > 0) e.poiseTimer -= dt;
    else if (e.downTimer <= 0 && e.poise < e.maxPoise) e.poise = Math.min(e.maxPoise, e.poise + e.maxPoise * 0.24 * dt);

    if (e.downTimer > 0) {
      e.downTimer -= dt;
      if (e.downTimer <= 0) {
        e.downTimer = 0;
        e.invuln = Math.max(e.invuln || 0, 0.35);
        e.poise = e.maxPoise;
      }
      e.vx *= Math.pow(0.2, dt);
      integrate(e, dt);
      return;
    }
    if (e.attack) { updateAttack(e, dt); return; }
    if (e.introT > 0) {
      e.vx += (0 - e.vx) * Math.min(1, dt * 6);
      integrate(e, dt);
      return;
    }
    brain(e, dt);
  };
})();
