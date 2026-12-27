/* Moteur — projectiles, zones, orbe électrique, vagues et frappes */
(function () {
  const SF = window.SF;
  const G = SF.Game;
  const clamp = G.clamp;
  const TAU = Math.PI * 2;

  function playerCenter() { const p = G.player; return { x: p.x, y: p.y - 16 }; }

  G.addHazard = (o) => {
    const h = Object.assign({
      from: 'enemy', kind: 'orb', x: 0, y: 0, vx: 0, vy: 0, r: 10, life: 4, lifeMax: 0,
      gravity: 0, color: '#ff9fb5', damage: 0, kb: 180, pierce: false, spin: 0, rot: 0,
      bornAt: G.time, hitCd: 0, bounces: 0, aoe: 0, homing: 0, angle: 0,
    }, o);
    if (!h.lifeMax) h.lifeMax = h.life;
    if (h.from === 'player' && h.kind === 'card' && o.damage === undefined) {
      const eff = G.getEff();
      const factor = o.damageFactor === undefined ? 1 : o.damageFactor;
      h.damage = (23 + eff.damage * 0.34) * factor;
      h.cardColor = o.color || '#ffd166';
    }
    if (h.kind === 'cannon' && h.from === 'enemy' && !h.aoe) h.aoe = 62;
    if (G.hazards.length > 140) G.hazards.splice(0, 10);
    G.hazards.push(h);
    return h;
  };

  // ------------------------------------------------------------ EXPLOSIONS
  function explodePlayer(x, y, radius, damage, color, opts = {}) {
    const e = G.enemy;
    G.addRing(x, y, 12, radius, 0.3, color || '#ffb347', 5);
    G.addRing(x, y, 6, radius * 0.62, 0.2, '#ffffff', 2);
    G.sparks(x, y, 12, color || '#ffb347', 1.2);
    G.dust(x, 0, 6, '#e6cdb8');
    G.shakeScreen(opts.shake ?? 6);
    if (opts.sound === 'boom') SF.sound.boom(); else if (SF.sound.zap) SF.sound.zap();
    if (opts.sound !== 'silent' && opts.sound !== 'boom') SF.sound.hit(0.8);
    if (e && e.alive) {
      const d = Math.hypot(e.x - x, e.y - y);
      if (d < radius + e.r) {
        G.damageEnemy(e, damage, {
          dir: Math.sign(e.x - x) || 1, knock: opts.knock ?? 260, poise: opts.poise ?? 12,
          source: opts.source || 'explosion',
        });
      }
    }
    for (const q of G.props) {
      if (q.carried) continue;
      const dx = q.x - x, dy = q.y - y, d = Math.hypot(dx, dy);
      if (d < radius + q.r) {
        const f = 1 - d / (radius + q.r);
        q.vx += (dx / (d || 1)) * 340 * f; q.vy -= 200 * f; q.va += (dx > 0 ? 1 : -1) * 5 * f;
      }
    }
  }

  function explodeEnemy(x, y, radius, h) {
    const p = G.player; if (!p) return;
    const col = h.color || '#ffb347';
    if (radius > 20) {
      G.addRing(x, -4, 10, radius, 0.3, col, 4);
      G.sparks(x, -4, 9, col, 1);
      G.dust(x, 0, 6, '#ffd9a8');
      G.shakeScreen(6);
      SF.sound.boom();
    }
    if (p.hp <= 0) return;
    const pc = playerCenter();
    const d = Math.hypot(pc.x - x, (pc.y + 14) - y);
    if (d < radius + 16) G.hitPlayer(h.damage, h.kb, Math.sign(p.x - x) || 1, { invuln: 0.45 });
  }

  function cardLightning(h, x, y) {
    const e = G.enemy;
    if (e && e.alive) {
      G.addBolt(x, -420, e.x, e.y - e.h * 0.05, '#8be8ff', 0.24, 5.5, 26);
      G.addBolt(x, -380, e.x, e.y, '#ffffff', 0.18, 2.2, 16);
      G.addRing(e.x, e.y, 14, 78, 0.3, '#8be8ff', 4);
      G.sparks(e.x, e.y, 14, '#8be8ff', 1.4);
      G.damageEnemy(e, h.damage * 1.15, { dir: Math.sign(e.x - x) || 1, knock: 220, poise: 16, source: 'carte éclair' });
    } else {
      G.addBolt(x, -420, x, y, '#8be8ff', 0.22, 4.5, 22);
    }
    G.shakeScreen(7); SF.sound.zap();
  }

  function hitEnemyWithPlayerHazard(h, e, x, y) {
    const dir = Math.sign(e.x - h.x) || 1;
    const kind = h.kind;
    const isCard = kind === 'card';
    if (isCard) {
      if (h.healCard || h.damage <= 0) return false;
      if (h.explosive) {
        explodePlayer(x, y, 88, h.damage, '#ff7a4c', { source: 'carte explosive', knock: 300, poise: 16, sound: 'boom', shake: 8 });
        return true;
      }
      if (h.lightning) { cardLightning(h, x, y); return true; }
      G.damageEnemy(e, h.damage, { dir, knock: 190, poise: 9, source: 'carte joker' });
      G.sparks(x, y, 8, h.color, 0.9);
      SF.sound.hit(0.55);
      return true;
    }
    if (kind === 'playerStorm' || kind === 'playerCannon') {
      explodePlayer(x, y, h.aoe || 80, h.damage, h.color || '#ffcf6b', {
        source: kind === 'playerCannon' ? 'canon' : 'tempête', knock: 300, poise: 16, sound: 'boom', shake: 8,
      });
      return true;
    }
    G.damageEnemy(e, h.damage, {
      dir: Math.sign(h.vx) || dir, knock: h.kb || 160,
      poise: kind === 'flame' ? 4 : kind === 'playerBolt' ? 10 : 8,
      source: kind === 'flame' ? 'flammes' : kind === 'playerBolt' ? 'trait' : 'projectile',
    });
    G.sparks(x, y, kind === 'flame' ? 4 : 7, h.color || '#ffd166', 0.9);
    if (kind !== 'flame') SF.sound.hit(0.55);
    return true;
  }

  // ------------------------------------------------------------ PROJECTILES
  G.updateHazards = (dt) => {
    const p = G.player, e = G.enemy;
    for (let i = G.hazards.length - 1; i >= 0; i--) {
      const h = G.hazards[i];
      if (h.hitCd > 0) h.hitCd -= dt;
      if (h.delay > 0) { h.delay -= dt; continue; }
      const isCard = h.kind === 'card';

      // carte boomerang : revient vers le joueur
      if (h.boomerang && h.from === 'player' && p && G.time - h.bornAt > 0.5) {
        const dx = p.x - h.x, dy = (p.y - 20) - h.y, d = Math.hypot(dx, dy) || 1;
        const sp = Math.max(520, Math.hypot(h.vx, h.vy) || 520);
        h.vx += ((dx / d) * sp - h.vx) * Math.min(1, dt * 6);
        h.vy += ((dy / d) * sp - h.vy) * Math.min(1, dt * 6);
        if (d < 40) {
          G.sparks(h.x, h.y, 5, h.color, 0.6); SF.sound.pickup();
          G.hazards.splice(i, 1); continue;
        }
      } else if (h.homing && h.from === 'enemy' && p) {
        const dx = p.x - h.x, dy = (p.y - 22) - h.y, d = Math.hypot(dx, dy) || 1;
        const sp = Math.hypot(h.vx, h.vy) || 1;
        const k = Math.min(1, dt * (h.homing || 1) * 1.2);
        h.vx += ((dx / d) * sp - h.vx) * k;
        h.vy += ((dy / d) * sp - h.vy) * k;
      }

      h.vy += (h.gravity || 0) * dt;
      h.x += h.vx * dt; h.y += h.vy * dt;
      if (isCard) h.angle = (h.angle || 0) + dt * (h.boomerang ? 14 : 9);
      if (h.kind === 'rock' || h.kind === 'boulder' || h.kind === 'ember') h.spin = (h.spin || 0) + dt * 6;
      h.life -= dt;

      let removed = false;
      // murs
      const minX = Math.max(6, h.r * 0.4), maxX = G.worldW - Math.max(6, h.r * 0.4);
      if (h.x < minX || h.x > maxX) {
        if (h.ricochet && h.bounces > 0) {
          h.x = clamp(h.x, minX, maxX); h.vx = -h.vx * 0.82; h.bounces--;
          G.sparks(h.x, h.y, 4, h.color, 0.6);
        } else if (h.boomerang && h.from === 'player') {
          h.x = clamp(h.x, minX, maxX); h.vx = -h.vx * 0.5;
        } else {
          if (h.from === 'player') {
            if (isCard && h.explosive) explodePlayer(h.x, h.y, 86, h.damage, '#ff7a4c', { source: 'carte explosive', sound: 'boom' });
            else if (h.kind === 'playerStorm' || h.kind === 'playerCannon') explodePlayer(h.x, h.y, h.aoe || 80, h.damage, h.color, { source: h.kind, sound: 'boom' });
            else G.sparks(h.x, h.y, 4, h.color || '#fff', 0.5);
          } else if (h.aoe) explodeEnemy(h.x, h.y, h.aoe, h);
          else G.sparks(h.x, h.y, 4, h.color || '#fff', 0.5);
          G.hazards.splice(i, 1); continue;
        }
      }
      // sol
      const groundY = -Math.max(2, h.r * 0.32);
      if (h.y >= groundY && h.vy > 0) {
        if (h.ricochet && h.bounces > 0) {
          const n = h.bounces > 0 ? 1 : 0;
          if (n && h.bounces > 0) {
            h.y = groundY; h.vy = -Math.abs(h.vy) * 0.82 - 140; h.bounces--;
            G.sparks(h.x, -3, 5, h.color, 0.7); G.dust(h.x, 0, 3);
          } else { G.hazards.splice(i, 1); continue; }
        } else if (h.kind === 'flame' && h.from === 'player') {
          // les flammes grimpent : pas de collision sol
        } else if (h.boomerang && h.from === 'player') {
          h.y = groundY; h.vy = -Math.abs(h.vy) * 0.6 - 120;
        } else {
          if (h.from === 'player') {
            if (isCard && h.explosive) explodePlayer(h.x, -2, 86, h.damage, '#ff7a4c', { source: 'carte explosive', sound: 'boom' });
            else if (isCard && h.lightning) cardLightning(h, h.x, -2);
            else if (h.kind === 'playerStorm' || h.kind === 'playerCannon') explodePlayer(h.x, -8, h.aoe || 80, h.damage, h.color, { source: h.kind, sound: 'boom' });
            else { G.sparks(h.x, -2, 4, h.color || '#fff', 0.6); G.dust(h.x, 0, 3); }
          } else {
            if (h.aoe) explodeEnemy(h.x, 0, h.aoe, h);
            else { G.sparks(h.x, -2, 5, h.color || '#fff', 0.6); G.dust(h.x, 0, 3); if (h.kind === 'ember') SF.sound.fizz(); else SF.sound.hit(0.35); }
          }
          G.hazards.splice(i, 1); continue;
        }
      }

      // collision avec l'ennemi (projectiles du joueur)
      if (h.from === 'player' && e && e.alive && h.damage > 0) {
        const ey = e.y - e.h * 0.04;
        const dx = h.x - e.x, dy = h.y - ey;
        const rad = h.r + e.r + 4;
        if (dx * dx + dy * dy < rad * rad) {
          if (isCard) {
            if (h.hitCd <= 0) {
              const hit = hitEnemyWithPlayerHazard(h, e, h.x, h.y);
              if (h.explosive || h.lightning) { G.hazards.splice(i, 1); continue; }
              if (h.ricochet) {
                h.hitCd = 0.22; h.bounces--;
                h.vx = -h.vx * 0.82; h.vy = -Math.abs(h.vy) * 0.5 - 170; h.y -= 8;
                if (h.bounces < 0) { G.hazards.splice(i, 1); continue; }
              } else if (h.boomerang) {
                h.hitCd = 0.3;
              } else if (hit) { G.hazards.splice(i, 1); continue; }
            }
          } else if (h.kind === 'playerBolt') {
            if (!h.hitEnemy) { h.hitEnemy = true; hitEnemyWithPlayerHazard(h, e, h.x, h.y); }
          } else if (h.kind === 'playerStorm' || h.kind === 'playerCannon') {
            hitEnemyWithPlayerHazard(h, e, h.x, h.y);
            G.hazards.splice(i, 1); continue;
          } else if (h.kind === 'flame') {
            hitEnemyWithPlayerHazard(h, e, h.x, h.y);
            G.hazards.splice(i, 1); continue;
          } else if (h.pierce) {
            if (!h.hitEnemy) { h.hitEnemy = true; hitEnemyWithPlayerHazard(h, e, h.x, h.y); }
          } else {
            hitEnemyWithPlayerHazard(h, e, h.x, h.y);
            G.hazards.splice(i, 1); continue;
          }
        }
      }

      // collision avec le joueur (projectiles ennemis)
      if (h.from === 'enemy' && p && p.hp > 0) {
        const pc = playerCenter();
        const dx = h.x - pc.x, dy = h.y - (pc.y - 4);
        const rad = h.r + 19;
        if (dx * dx + dy * dy < rad * rad) {
          if (h.aoe) {
            explodeEnemy(h.x, h.y, h.aoe, h);
            G.hazards.splice(i, 1); continue;
          }
          const ok = G.hitPlayer(h.damage, h.kb, Math.sign(h.vx) || 1, { invuln: 0.45 });
          if (ok) {
            G.sparks(h.x, h.y, 6, h.color || '#ffb347', 0.8);
            G.hazards.splice(i, 1); continue;
          }
        }
      }

      if (h.life <= 0) {
        if (h.from === 'player') {
          if (isCard && h.explosive) explodePlayer(h.x, h.y, 86, h.damage, '#ff7a4c', { source: 'carte explosive', sound: 'boom' });
          else if (h.kind === 'playerStorm' || h.kind === 'playerCannon') explodePlayer(h.x, h.y, h.aoe || 80, h.damage, h.color, { source: h.kind, sound: 'boom' });
        } else if (h.aoe) explodeEnemy(h.x, h.y, h.aoe, h);
        G.hazards.splice(i, 1);
      }
      void removed;
    }
  };

  // ------------------------------------------------------------ VAGUES AU SOL
  G.addWave = (o) => {
    const w = Object.assign({
      x: 0, y: -8, vx: 300, r: 34, life: 1.1, delay: 0, dmg: 20, kb: 280,
      hit: false, color: '#ffb347', kind: 'wave', tick: 0,
    }, o);
    w.lifeMax = o.life || 1.1; w.delayMax = o.delay || 0;
    G.waves.push(w);
    return w;
  };

  G.updateWaves = (dt) => {
    const p = G.player;
    for (let i = G.waves.length - 1; i >= 0; i--) {
      const w = G.waves[i];
      if (w.delay > 0) { w.delay -= dt; continue; }
      w.life -= dt;
      w.x += w.vx * dt; w.y = -8;
      w.tick = (w.tick || 0) + dt;
      if (w.tick > 0.055) {
        w.tick = 0;
        G.addParticle({
          x: w.x + (Math.random() - 0.5) * w.r, y: -4 - Math.random() * 12,
          vx: (Math.random() - 0.5) * 60, vy: -40 - Math.random() * 110,
          life: 0.25 + Math.random() * 0.2, r: 2.5 + Math.random() * 3,
          color: w.color || '#ffb347', glow: true, gravity: -40,
        });
      }
      if (!w.hit && p && p.hp > 0 && (p.y + 36) > -30 && Math.abs(p.x - w.x) < w.r + 13) {
        if (G.hitPlayer(w.dmg, w.kb, Math.sign(w.vx) || 1, { invuln: 0.5 })) w.hit = true;
      }
      if (w.life <= 0 || w.x < -90 || w.x > G.worldW + 90) G.waves.splice(i, 1);
    }
  };

  // ------------------------------------------------------------ FROUDRE (ZONES)
  G.addStrike = (o) => {
    const s = Object.assign({
      x: 0, r: 60, delay: 0.38, dmg: 20, kb: 250, color: '#ffe66d', hit: false,
    }, o);
    s.delayMax = o.delay || 0.38;
    G.strikes.push(s);
    return s;
  };

  G.updateStrikes = (dt) => {
    for (let i = G.strikes.length - 1; i >= 0; i--) {
      const s = G.strikes[i];
      s.delay -= dt;
      if (s.delay > 0) {
        const prog = clamp(1 - s.delay / s.delayMax, 0, 1);
        if (G.telegraphs) G.telegraphs.push({ shape: 'strike', x: s.x, r: s.r, progress: prog, color: s.color });
        continue;
      }
      G.addBolt(s.x + (Math.random() - 0.5) * 70, -450, s.x + (Math.random() - 0.5) * 14, 0, s.color, 0.24, 5.5, 26);
      G.addBolt(s.x + (Math.random() - 0.5) * 60, -430, s.x, 0, '#ffffff', 0.18, 2.4, 18);
      G.addRing(s.x, 0, 10, s.r, 0.3, s.color, 4);
      G.addRing(s.x, 0, 6, s.r * 0.55, 0.22, '#ffffff', 2);
      G.sparks(s.x, -4, 14, s.color, 1.3);
      G.dust(s.x, 0, 7, '#ffe6a0');
      G.shakeScreen(6);
      SF.sound.zap();
      const p = G.player;
      if (p && p.hp > 0 && (p.y + 36) > -42 && Math.abs(p.x - s.x) < s.r + 8) {
        G.hitPlayer(s.dmg, s.kb, Math.sign(p.x - s.x) || 1, { invuln: 0.5 });
      }
      G.strikes.splice(i, 1);
    }
  };

  // ------------------------------------------------------------ ORBE DE LA HACHE
  G.beginOrbDirect = () => {
    const w = G.weapon, p = G.player;
    if (!G.playing || G.victory || !p || p.downTimer > 0) return false;
    if (!w || w.def.id !== 'hache_electrique' || !w.held || G.orb) return false;
    G.orb = {
      state: 'charging', controlMode: 'direct', charge: 0.12, r: 15,
      x: p.x + p.face * 38, y: p.y - 30, vx: 0, vy: 0, life: 0, bornAt: G.time,
      aimX: p.face, aimY: 0,
    };
    G.addRing(p.x, p.y - 30, 10, 44, 0.25, '#75e8ff', 3);
    G.sparks(p.x + p.face * 30, p.y - 30, 6, '#75e8ff', 0.8);
    SF.sound.zap();
    G.addFloater('BOULE — MAINTIENS POUR VISER', p.x, p.y - 84, '#75e8ff', 14);
    return true;
  };

  G.launchOrb = (aimOverride) => {
    const orb = G.orb, p = G.player, eff = G.getEff();
    if (!orb || orb.state !== 'charging' || !p) return;
    let aim = aimOverride;
    if (!aim && orb.controlMode === 'direct') aim = { x: orb.aimX ?? p.face, y: orb.aimY ?? 0 };
    if (!aim) aim = G.getAimDir();
    const m = Math.hypot(aim.x, aim.y) || 1;
    aim = { x: aim.x / m, y: aim.y / m };
    const sp = 430 + Math.min(420, eff.force * 0.9);
    orb.state = 'flying';
    orb.vx = aim.x * sp; orb.vy = aim.y * sp - 20;
    orb.x = p.x + aim.x * 34; orb.y = p.y - 30 + aim.y * 18;
    orb.r = 12 + Math.min(8, (orb.charge || 0) * 5);
    orb.damage = 30 + (orb.charge || 0) * 38 + eff.damage * 0.28;
    orb.life = 1.9; orb.bornAt = G.time;
    G.sparks(orb.x, orb.y, 8, '#75e8ff', 1.1);
    G.addRing(orb.x, orb.y, 8, 38, 0.22, '#75e8ff', 4);
    SF.sound.zap(); SF.sound.throwW();
  };

  G.updateOrb = (dt) => {
    const p = G.player, w = G.weapon, orb = G.orb;
    if (!p) { G.orb = null; return; }
    if (!orb) {
      if (G.fireHeld && G.firePending && w && w.held && w.def.id === 'hache_electrique' && G.fireHoldT > 0.36) {
        G.orb = {
          state: 'charging', controlMode: 'fire', charge: 0.12, r: 14,
          x: p.x + p.face * 38, y: p.y - 30, vx: 0, vy: 0, life: 0, bornAt: G.time,
        };
        G.addRing(p.x, p.y - 30, 10, 44, 0.25, '#75e8ff', 3);
        SF.sound.zap();
      }
      return;
    }
    if (orb.state === 'charging') {
      if (!w || !w.held || w.def.id !== 'hache_electrique') { G.orb = null; return; }
      orb.charge = Math.min(1.35, (orb.charge || 0) + dt * 1.05);
      if (orb.controlMode === 'direct') {
        // Mode direct : la boule orbite autour du héros, pilotée par le joystick droit,
        // pendant que le joystick gauche continue de déplacer le personnage.
        let ax = orb.aimX ?? p.face, ay = orb.aimY ?? 0;
        if (G.input.rightActive && Math.hypot(G.input.rightX, G.input.rightY) > 0.18) {
          const n = G.norm(G.input.rightX, G.input.rightY);
          ax = n.x; ay = n.y; orb.aimX = ax; orb.aimY = ay;
        }
        const dist = 48 + orb.charge * 7;
        orb.x = G.clamp(p.x + ax * dist, 18, G.worldW - 18);
        orb.y = Math.min(-orb.r - 4, p.y - 28 + ay * dist);
        orb.r = 13 + orb.charge * 5.5;
      } else {
        const aim = G.getAimDir();
        orb.x = p.x + aim.x * 38; orb.y = p.y - 30 + aim.y * 24;
        orb.r = 13 + orb.charge * 3;
        if (!G.fireHeld && orb.charge > 0.2) { G.launchOrb(); return; }
      }
      if (Math.random() < dt * 22) {
        G.addParticle({
          x: orb.x + (Math.random() - 0.5) * 22, y: orb.y + (Math.random() - 0.5) * 22,
          vx: (Math.random() - 0.5) * 70, vy: -30 - Math.random() * 70,
          life: 0.24, r: 2.5, color: '#8be8ff', glow: true, gravity: 0,
        });
      }
      return;
    }
    // en vol, légèrement pilotable avec la visée
    orb.life -= dt;
    const aim = G.getAimDir();
    const sp = Math.hypot(orb.vx, orb.vy) || 1;
    const k = Math.min(1, dt * 2.6);
    orb.vx += (aim.x * sp - orb.vx) * k;
    orb.vy += (aim.y * sp - orb.vy) * k;
    orb.x += orb.vx * dt; orb.y += orb.vy * dt;
    if (Math.random() < dt * 30) {
      G.addParticle({
        x: orb.x + (Math.random() - 0.5) * 14, y: orb.y + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 80, vy: (Math.random() - 0.5) * 80,
        life: 0.22, r: 2.2, color: Math.random() < 0.5 ? '#8be8ff' : '#ffffff', glow: true, gravity: 0,
      });
    }
    let boom = orb.life <= 0 || orb.y > -orb.r || orb.x < 10 || orb.x > G.worldW - 10;
    const e = G.enemy;
    if (e && e.alive && Math.hypot(e.x - orb.x, e.y - orb.y) < orb.r + e.r + 10) boom = true;
    if (boom) {
      const radius = 64 + (orb.charge || 0) * 10;
      const dmg = orb.damage || 40;
      G.addRing(orb.x, orb.y, 14, radius, 0.32, '#75e8ff', 5);
      G.addRing(orb.x, orb.y, 8, radius * 0.65, 0.24, '#ffffff', 2);
      for (let j = 0; j < 6; j++) {
        const a = Math.random() * TAU;
        G.addBolt(orb.x, orb.y, orb.x + Math.cos(a) * radius * (0.6 + Math.random() * 0.4), orb.y + Math.sin(a) * radius * (0.5 + Math.random() * 0.4), '#8be8ff', 0.2, 3.2, 16);
      }
      G.sparks(orb.x, orb.y, 16, '#8be8ff', 1.4);
      G.shakeScreen(8); SF.sound.boom(); SF.sound.zap();
      if (e && e.alive && Math.hypot(e.x - orb.x, e.y - orb.y) < radius + e.r) {
        G.damageEnemy(e, dmg, { dir: Math.sign(e.x - orb.x) || 1, knock: 280, poise: 20, source: 'boule électrique' });
      }
      for (const q of G.props) {
        if (q.carried) continue;
        const dx = q.x - orb.x, dy = q.y - orb.y, d = Math.hypot(dx, dy);
        if (d < radius + q.r) {
          const f = 1 - d / (radius + q.r);
          q.vx += (dx / (d || 1)) * 360 * f; q.vy -= 210 * f; q.va += 4 * f;
        }
      }
      G.orb = null;
    }
  };
})();
