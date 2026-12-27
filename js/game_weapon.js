/* Moteur — armes : maniement, impacts, ramassage, lancers, tirs, enchantements */
(function () {
  const SF = window.SF;
  const G = (SF.Game = SF.Game || {});
  const HAND = 29;
  const clamp = G.clamp, norm = G.norm, angleDiff = G.angleDiff;
  const wrapAngle = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };

  G.getEnchant = (weaponId) => {
    const e = SF.Save.data.enchant[weaponId];
    if (!e || !SF.ENCHANTMENTS[e]) return null;
    if (!SF.Save.data.unlockedEnch.includes(e)) return null;
    const def = SF.getWeapon(weaponId);
    if (SF.ENCHANTMENTS[e].incompat.includes(weaponId)) return null;
    return e;
  };
  G.enchantCompatible = (def, ench) => {
    if (!def || def.id === 'fists') return false;
    if (!SF.ENCHANTMENTS[ench]) return false;
    return !SF.ENCHANTMENTS[ench].incompat.includes(def.id);
  };

  function shoulderOf(p) { return { x: p.x, y: p.y - 12 }; }
  G.makeActiveWeapon = (def) => {
    const p = G.player;
    const ang = p ? (p.face >= 0 ? 0.55 : Math.PI - 0.55) : 0.55;
    const w = {
      def, held: true, x: p ? p.x + 40 : 0, y: p ? p.y - 12 : 0, vx: 0, vy: 0, angle: ang, va: 0,
      samples: null, samplesPrev: null, _prevValid: false, _prevTime: 0, speed: 0, tipSpeed: 0,
      contacts: new Map(), groundCd: 0, groundHits: 0, thrownAt: -9, flightTime: 0, returning: false, returnAt: 0,
      boomerang: false, selfPropelAt: 0, autoPropelUntil: 0, isGround: false, rest: true, r: Math.max(16, Math.min(28, def.len * 0.2)),
      fxReady: {}, isThrown: false,
    };
    return w;
  };

  // ------------------------------------------------------------ BRAS & MANIEMENT
  G.restAngle = (face) => (face >= 0 ? 0.55 : Math.PI - 0.55);
  G.updateArm = (dt, eff, control) => {
    const p = G.player, inp = G.input, w = G.weapon;
    if (!p) return;
    if (!w || !w.held || !control) {
      const rest = G.restAngle(p.face);
      p.armVel += (angleDiff(rest, p.armAngle) * 5 - p.armVel) * Math.min(1, dt * 4);
      p.armAngle += p.armVel * dt;
      p.staggerTilt += (0 - p.staggerTilt) * Math.min(1, dt * 8);
      return;
    }
    const def = w.def;
    const base = SF.HANDLING[def.handling].speed;
    const req = G.weaponReq(def);
    const ctrl = clamp(eff.force / req, 0.22, 1);
    const ench = G.getEnchant(def.id);
    const speedMul = (ench === 'acceleration' ? 1.25 : 1) * (eff.bonus === 'electric' ? 1.1 : 1);
    const maxAng = base * (0.32 + 0.68 * ctrl) * speedMul;
    p.control = ctrl; p.maxAng = maxAng;
    if (inp.mode === 0) {
      let target, strength;
      if (inp.rightActive) {
        target = Math.atan2(inp.rightY || 0.0001, inp.rightX || 0.0001);
        strength = clamp(Math.hypot(inp.rightX, inp.rightY), 0, 1);
      } else {
        target = G.restAngle(p.face); strength = 0.6;
      }
      const diff = angleDiff(target, p.armAngle);
      const desired = clamp(diff * 13, -maxAng * strength, maxAng * strength);
      const accel = maxAng * 11 * Math.max(0.45, strength);
      p.armVel += clamp(desired - p.armVel, -accel * dt, accel * dt);
    } else {
      // modes simplifié et direct : le joystick gauche oriente et fait osciller l’arme
      const mag = Math.hypot(inp.leftX, inp.leftY);
      if (mag > 0.18 && !G.victory) {
        const ax = inp.leftX, ay = inp.leftY * 0.7;
        const aim = Math.atan2(ay, ax || p.face);
        p.swingPhase += dt * maxAng * 0.62;
        const target = aim + Math.sin(p.swingPhase) * 0.95 * clamp(mag, 0.45, 1);
        const diff = angleDiff(target, p.armAngle);
        const desired = clamp(diff * 16, -maxAng, maxAng);
        const accel = maxAng * 15;
        p.armVel += clamp(desired - p.armVel, -accel * dt, accel * dt);
      } else {
        const target = G.restAngle(p.face);
        const diff = angleDiff(target, p.armAngle);
        const desired = clamp(diff * 9, -maxAng * 0.7, maxAng * 0.7);
        const accel = maxAng * 10;
        p.armVel += clamp(desired - p.armVel, -accel * dt, accel * dt);
      }
    }
    p.armAngle = wrapAngle(p.armAngle + p.armVel * dt);

    // Déséquilibre : une arme mal maîtrisée entraîne le corps
    const instability = clamp((0.78 - ctrl) / 0.78, 0, 1);
    if (instability > 0.02 && Math.abs(p.armVel) > maxAng * 0.42 && p.dashTimer <= 0 && control) {
      const react = p.armVel * instability * (0.55 + def.mass / 24);
      p.vx -= Math.sin(p.armAngle) * react * 6.5 * dt;
      if (!p.onGround) p.vy += Math.cos(p.armAngle) * react * 4.5 * dt;
      p.staggerTilt += (clamp(-p.armVel * 0.022 * instability, -0.28, 0.28) - p.staggerTilt) * Math.min(1, dt * 8);
    } else {
      p.staggerTilt += (0 - p.staggerTilt) * Math.min(1, dt * 8);
    }
  };

  // ------------------------------------------------------------ GÉOMÉTRIE & ÉCHANTILLONS
  const OFFS = [-0.42, -0.21, 0, 0.21, 0.42];
  G.computeWeaponGeometry = (w, held) => {
    const p = G.player, def = w.def, L = def.len;
    let cx, cy, ang;
    if (held) {
      const sh = shoulderOf(p);
      const hx = sh.x + Math.cos(p.armAngle) * HAND, hy = sh.y + Math.sin(p.armAngle) * HAND;
      ang = p.armAngle;
      cx = hx + Math.cos(ang) * L * 0.5; cy = hy + Math.sin(ang) * L * 0.5;
      w.x = cx; w.y = cy; w.angle = ang;
    } else {
      cx = w.x; cy = w.y; ang = w.angle;
    }
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const now = G.time;
    const hasPrev = w._prevValid && w.samplesPrev && (now - w._prevTime) < 0.08 && !!w._prevHeld === !!held;
    const samples = [];
    for (let i = 0; i < OFFS.length; i++) {
      const off = OFFS[i] * L;
      const px = cx + cos * off, py = cy + sin * off;
      let vx = 0, vy = 0;
      if (hasPrev) {
        const dt = Math.max(0.004, now - w._prevTime);
        vx = (px - w.samplesPrev[i].x) / dt; vy = (py - w.samplesPrev[i].y) / dt;
      }
      samples.push({ x: px, y: py, vx, vy, speed: Math.hypot(vx, vy), off });
    }
    w.samplesPrev = samples; w._prevValid = true; w._prevTime = now; w._prevHeld = !!held;
    w.samples = samples;
    let best = 0, tip = 0;
    for (const s of samples) { if (s.speed > best) best = s.speed; }
    tip = samples[4].speed;
    w.speed = best; w.tipSpeed = tip; w.tipX = samples[4].x; w.tipY = samples[4].y;
    return samples;
  };

  G.updateWeapon = (dt) => {
    const w = G.weapon; if (!w) return;
    if (w.groundCd > 0) w.groundCd -= dt;
    if (!w.held) return; // les armes libres sont mises à jour par updateGroundWeapons (si G.weapon) 
    const samples = G.computeWeaponGeometry(w, true);
    // traînée
    if (w.tipSpeed > 250) {
      const tc = w.def.accent || '#ffffff';
      G.weaponTrail.push({ x: w.tipX, y: w.tipY, life: 0.14, maxLife: 0.14, color: tc });
      if (G.weaponTrail.length > 28) G.weaponTrail.shift();
    }
    G.weaponCollide(w, true, dt);
  };

  // ------------------------------------------------------------ COLLISIONS D'ARME
  G.calcWeaponDamage = (def, speed, held) => {
    const eff = G.getEff();
    return def.coeff * Math.pow(Math.max(0, speed) / 100, 2) * eff.damageMult;
  };
  G.fxReady = (w, key, cd) => {
    if (!w.fxReady) w.fxReady = {};
    if (G.time - (w.fxReady[key] ?? -99) < cd) return false;
    w.fxReady[key] = G.time; return true;
  };
  G.damageNumbers = (enemy, x, y, dmg, crit, color) => {
    G.addFloater(String(Math.round(dmg)), x + (Math.random() - 0.5) * 18, y - 22, color || (crit ? '#ffe66d' : '#ffffff'), crit ? 26 : 20);
  };

  G.weaponCollide = (w, held, dt) => {
    const p = G.player, def = w.def, eff = G.getEff();
    const samples = w.samples || [];
    if (!samples.length) return;
    const e = G.enemy;
    const minSpeed = held ? 110 : 80;
    // --- ennemi
    if (e && e.alive) {
      let bestS = null;
      for (const s of samples) {
        if (s.speed < minSpeed) continue;
        const dx = s.x - e.x, dy = s.y - e.y;
        if (dx * dx + dy * dy < (e.r + 11) * (e.r + 11)) {
          if (!bestS || s.speed > bestS.speed) bestS = s;
        }
      }
      if (bestS) {
        const last = w.contacts.get('enemy') ?? -9;
        if (G.time - last > (held ? 0.33 : 0.4)) {
          w.contacts.set('enemy', G.time);
          G.weaponHitEnemy(w, bestS, held);
        }
      }
    }
    // --- objets
    for (const q of G.props) {
      if (q.carried) continue;
      let hit = null;
      for (const s of samples) {
        if (s.speed < minSpeed * 0.7) continue;
        const dx = s.x - q.x, dy = s.y - q.y;
        if (dx * dx + dy * dy < (q.r + 9) * (q.r + 9)) { if (!hit || s.speed > hit.speed) hit = s; }
      }
      if (!hit) continue;
      const key = q.uid;
      if (G.time - (w.contacts.get(key) ?? -9) < 0.24) continue;
      w.contacts.set(key, G.time);
      const dir = norm(hit.vx, hit.vy);
      const nx = dir.m === 1 ? dir.x : Math.sign(q.x - w.x) || 1;
      const imp = clamp((def.mass * hit.speed) / 95 * (0.65 + eff.force / 150), 30, 640) / Math.max(0.55, Math.sqrt(q.mass / 8));
      q.vx += dir.x * imp * 0.85;
      q.vy -= Math.max(30, imp * 0.16);
      q.va += (nx >= 0 ? 1 : -1) * imp * 0.01;
      G.sparks(hit.x, hit.y, 5, '#ffd166', 0.7);
      SF.sound.hit(0.6);
      if (!held) { w.vx *= 0.7; w.vy = -Math.abs(w.vy) * 0.25 - 30; }
    }
    // --- projectiles ennemis parés
    for (let i = G.hazards.length - 1; i >= 0; i--) {
      const h = G.hazards[i]; if (h.from !== 'enemy') continue;
      if (held && w.speed > 170) {
        for (const s of samples) {
          if (s.speed < 170) continue;
          if (Math.hypot(s.x - h.x, s.y - h.y) < (h.r || 12) + 10) {
            G.sparks(h.x, h.y, 8, '#8be8ff', 1.1);
            G.addFloater('PARÉ', h.x, h.y - 24, '#8be8ff', 16);
            G.hazards.splice(i, 1);
            G.shakeScreen(3);
            w.armVel *= 0.72;
            SF.sound.zap();
            break;
          }
        }
      }
    }
    // --- sol
    if (w.groundCd <= 0) {
      let deep = null;
      for (const s of samples) if (s.y > 4) { if (!deep || s.y > deep.y) deep = s; }
      if (deep && (deep.vy > 120 || deep.speed > 160)) {
        w.groundCd = 0.27;
        G.weaponGroundHit(w, held, deep);
      }
    }
  };

  G.weaponHitEnemy = (w, sample, held) => {
    const def = w.def, e = G.enemy, eff = G.getEff();
    if (!e || !e.alive) return;
    const speed = sample.speed;
    const dmg = G.calcWeaponDamage(def, speed, held);
    const dir = norm(sample.vx, sample.vy);
    let dx = dir.m > 1 ? dir.x : (Math.sign(e.x - G.player.x) || 1);
    if (Math.abs(dx) < 0.15 && dir.m > 1) dx = dir.x;
    const knock = clamp((speed / 100) * (def.mass / Math.max(8, e.def.mass)) * 80 * (0.6 + eff.force / 100), 25, 660);
    const poise = (speed / 100) * Math.sqrt(def.mass) * (0.32 + eff.force / 130) * (held ? 1 : 1.15);
    const crit = speed > 820;
    G.damageEnemy(e, dmg, { dir: dx, knock, poise, source: held ? 'arme' : 'arme lancée', crit });
    G.damageNumbers(e, sample.x, sample.y, dmg, crit, crit ? '#ffe66d' : held ? '#ffffff' : '#9cf4ff');
    G.addSlash(sample.x, sample.y, 27, Math.atan2(dir.m > 1 ? dir.y : -0.3, dx), 2.4, 0.16, crit ? '#ffe66d' : (def.accent || '#ffffff'), held ? 7 : 10);
    G.sparks(sample.x, sample.y, crit ? 14 : 8, def.accent || '#ffd166', 1 + Math.min(1, speed / 900));
    G.shakeScreen(clamp(speed / 170 + def.mass / 40, 2, 15));
    SF.sound.hit(clamp(speed / 700 + def.mass / 80, 0.35, 1.4));
    if (held) G.player.armVel *= 0.84;
    G.weaponOnImpact(w, sample, speed, held, e, dmg);
    if (!held) {
      // rebonds et retours
      const boomerang = G.getEnchant(def.id) === 'boomerang' || def.special === 'eaxe';
      if (boomerang) { w.returning = true; w.vx *= 0.25; w.vy = -Math.abs(w.vy) * 0.2 - 60; }
      else { w.vx = -w.vx * 0.28 + dx * 60; w.vy = -Math.abs(w.vy) * 0.3 - 70; w.va *= 0.5; }
      w._prevValid = false;
    }
  };

  G.weaponOnImpact = (w, point, speed, held, enemy, dmg) => {
    const def = w.def, eff = G.getEff();
    const x = point.x, y = point.y;
    // Batte électrique : onde de choc à chaque collision
    if (def.special === 'shockwave' && speed > 140 && G.fxReady(w, 'shock', 0.3)) {
      G.electricShockwave(x, y, speed, w, held, enemy);
    }
    const ench = def.id === 'fists' ? null : G.getEnchant(def.id);
    if (ench === 'electricity' && speed > 140 && G.fxReady(w, 'elec', 0.35)) {
      G.chainLightningFrom(x, y, speed, def, held, enemy);
    }
    if (ench === 'impact' && speed > 170 && G.fxReady(w, 'imp', 0.35)) {
      G.kineticWave(x, y, speed, w, held, enemy, dmg);
    }
  };

  G.electricShockwave = (x, y, speed, w, held, primary) => {
    const def = w.def, eff = G.getEff();
    const radius = 108 + Math.min(56, speed * 0.045);
    const dmg = G.calcWeaponDamage(def, speed * 0.6, held) * 0.4;
    G.addRing(x, y, 18, radius, 0.32, '#75e8ff', 5);
    G.addRing(x, y, 8, radius * 0.72, 0.24, '#ffffff', 2);
    for (let i = 0; i < 4; i++) {
      const a = Math.random() * Math.PI * 2;
      G.addBolt(x, y, x + Math.cos(a) * radius * (0.7 + Math.random() * 0.3), y + Math.sin(a) * radius * 0.55, '#75e8ff', 0.18, 3, 18);
    }
    G.sparks(x, y, 12, '#75e8ff', 1.3);
    G.shakeScreen(6); SF.sound.zap();
    const e = G.enemy;
    if (e && e.alive && Math.hypot(e.x - x, e.y - y) < radius + e.r) {
      const dir = Math.sign(e.x - x) || 1;
      G.damageEnemy(e, dmg, { dir, knock: 120 + speed * 0.12, poise: 8 + speed * 0.015, source: 'onde', noEnchant: true, softHit: true });
    }
    for (const q of G.props) {
      if (q.carried) continue;
      const dx = q.x - x, dy = q.y - y, d = Math.hypot(dx, dy);
      if (d < radius + q.r) {
        const f = 1 - d / (radius + q.r);
        q.vx += (dx / (d || 1)) * 260 * f; q.vy -= 150 * f; q.va += (dx > 0 ? 1 : -1) * f * 5;
      }
    }
  };

  G.chainLightningFrom = (x, y, speed, def, held, primary) => {
    const eff = G.getEff();
    const e = G.enemy;
    const targets = [];
    if (e && e.alive) targets.push(e);
    // arcs vers des objets proches (visuel + petite impulsion)
    let arcProp = null, best = 1e9;
    for (const q of G.props) { const d = Math.hypot(q.x - x, q.y - y); if (d < 260 && d < best) { best = d; arcProp = q; } }
    const baseDmg = G.calcWeaponDamage(def, speed * 0.72, held) * 0.35;
    const maxTargets = 2;
    let count = 0;
    for (const t of targets) {
      if (count >= maxTargets) break; count++;
      G.addBolt(x, y, t.x, t.y - t.h * 0.1, '#9b8cff', 0.2, 3.5, 20);
      if (t !== primary || true) {
        G.damageEnemy(t, baseDmg, { dir: Math.sign(t.x - x) || 1, knock: 60, poise: 4, source: 'électricité', noEnchant: true, softHit: true });
      }
    }
    if (arcProp) {
      G.addBolt(x, y, arcProp.x, arcProp.y, '#9b8cff', 0.18, 2.5, 16);
      arcProp.vx += Math.sign(arcProp.x - x) * 50; arcProp.vy -= 40;
    }
    G.addBolt(x, y, x + (Math.random() - 0.5) * 120, y - 60 - Math.random() * 40, '#c5b3ff', 0.16, 2.4, 16);
    SF.sound.zap();
  };

  G.kineticWave = (x, y, speed, w, held, primary, dmg) => {
    const radius = 80 + Math.min(45, speed * 0.035);
    const e = G.enemy;
    G.addRing(x, y, 12, radius, 0.28, '#ff9b63', 4);
    G.dust(x, 0, 5, '#ffd0b0');
    G.shakeScreen(5);
    if (e && e.alive && e !== primary && Math.hypot(e.x - x, e.y - y) < radius + e.r) {
      G.damageEnemy(e, dmg * 0.2, { dir: Math.sign(e.x - x) || 1, knock: 160, poise: 5, source: 'impact', noEnchant: true, softHit: true });
    }
    for (const q of G.props) {
      if (q.carried) continue;
      const dx = q.x - x, dy = q.y - y, d = Math.hypot(dx, dy);
      if (d < radius + q.r) { const f = 1 - d / (radius + q.r); q.vx += (dx / (d || 1)) * 230 * f; q.vy -= 130 * f; }
    }
  };

  G.weaponGroundHit = (w, held, sample) => {
    const def = w.def, eff = G.getEff();
    const speed = sample.speed;
    const left = Math.abs(w.x) < 1 ? 1 : Math.sign(sample.x - w.x) || 1;
    if (held) {
      const p = G.player;
      G.dust(sample.x, 2, 5 + Math.min(6, Math.floor(speed / 250)), '#c7cde0');
      G.addRing(sample.x, 0, 6, 26 + Math.min(40, speed * 0.04), 0.22, '#ffffff', 2, 'vertical');
      if (speed > 250) G.shakeScreen(Math.min(8, speed / 180));
      SF.sound.hit(clamp(speed / 1000, 0.25, 0.8));
      const launch = clamp(speed * Math.min(1.3, def.mass / (eff.force * 0.85 + 24)) * 0.82, 0, 480);
      if (def.mass >= 12 && launch > 90) {
        p.vy = Math.min(p.vy, -launch);
        p.onGround = false; p.jumpCd = 0.15;
        p.armVel = -Math.abs(p.armVel) * 0.3;
        if (launch > 190) {
          G.addFloater('RÉACTION !', p.x, p.y - 76, '#ffd166', 19);
          G.sparks(p.x, 0, 9, '#ffd166', 1.1); SF.sound.heavy();
        }
        G.trainForceFromMass(def.mass, 'push');
      } else {
        p.armVel *= -0.3;
      }
    } else {
      G.sparks(sample.x, 2, 4, '#cfd5e8', 0.6);
      SF.sound.hit(0.35);
    }
    if (speed > 170) G.weaponOnImpact(w, { x: sample.x, y: 2 }, speed, held, null, 0);
  };

  // ------------------------------------------------------------ ARMES LIBRES / AU SOL
  G.ensureCurrentAsGround = () => {
    const w = G.weapon;
    if (!w) return;
    if (w.held && w.def.id !== 'fists') {
      // dépose l’arme tenue au sol
      G.spawnGroundWeapon(w.def, G.player.x - G.player.face * 26, -18, { rest: false, angle: 0 });
      const nw = G.groundWeapons[G.groundWeapons.length - 1];
      nw.vx = -G.player.face * 40; nw.vy = -80;
    } else if (!w.held && w.def.id !== 'fists') {
      if (!G.groundWeapons.includes(w)) { w.isGround = true; G.groundWeapons.push(w); }
    }
    G.weapon = null;
  };

  G.makeActiveFromGround = (w) => {
    const idx = G.groundWeapons.indexOf(w); if (idx >= 0) G.groundWeapons.splice(idx, 1);
    if (G.weapon && G.weapon !== w) G.ensureCurrentAsGround();
    w.held = true; w.isGround = false; w.rest = false; w.returning = false; w.returnAt = 0; w.boomerang = false;
    w.vx = 0; w.vy = 0; w.va = 0; w.contacts = new Map(); w.fxReady = {}; w._prevValid = false; w.samplesPrev = null; w.groundCd = 0;
    w.isThrown = false; w.autoPropelUntil = 0;
    G.weapon = w;
    const p = G.player; p.armAngle = G.restAngle(p.face); p.armVel = 0;
  };

  G.pickupGroundWeapon = (w) => {
    const def = w.def;
    G.makeActiveFromGround(w);
    const S = SF.Save.data;
    if (!S.owned.includes(def.id)) S.owned.push(def.id);
    S.currentWeapon = def.id;
    if (G.stage && S.drops[G.stage.id] === def.id) delete S.drops[G.stage.id];
    if (G.stageRewards) G.stageRewards.weaponDrop = def.id;
    w.dropped = false;
    SF.Save.save();
    SF.sound.pickup();
    G.addFloater('ÉQUIPÉE : ' + def.name, G.player.x, G.player.y - 82, def.accent || '#ffd166', 17);
    if (G.enemy && G.enemy.alive) G.toast('Arme récupérée : ' + def.name + ' — l’ennemi continue d’agir !');
  };

  G.pickRelic = () => {
    const rl = G.relic; if (!rl || rl.taken) return;
    const def = rl.def;
    const p = G.player;
    rl.taken = true;
    const w = G.spawnGroundWeapon(def, p.x, -24, { rest: true });
    G.groundWeapons.pop();
    G.makeActiveFromGround(w);
    const S = SF.Save.data;
    if (!S.owned.includes(def.id)) S.owned.push(def.id);
    S.currentWeapon = def.id;
    if (G.stage) S.cleared[G.stage.id] = true;
    if (G.stageRewards) G.stageRewards.relic = def.id;
    SF.Save.save();
    SF.sound.pickup(); SF.sound.buff();
    G.addRing(rl.x, -34, 16, 120, 0.6, def.accent, 5);
    G.sparks(rl.x, -80, 20, def.accent, 1.4);
    G.addFloater('RELIQUE : ' + def.name, p.x, p.y - 84, def.accent, 18);
    G.triggerVictory({ type: 'relic', weapon: def.id });
  };

  G.throwCarriedProp = (aim) => {
    const q = G.carriedProp; if (!q) return;
    const p = G.player, eff = G.getEff();
    G.carriedProp = null; q.carried = false;
    q.x = p.x + aim.x * 44; q.y = p.y - 30 + aim.y * 30;
    const sp = clamp(430 + eff.force * 1.1 - q.mass * 0.5, 260, 1020);
    q.vx = aim.x * sp + p.vx * 0.35; q.vy = aim.y * sp - 80 + p.vy * 0.2; q.va = (aim.x >= 0 ? 1 : -1) * 5;
    G.trainForceFromMass(q.mass, 'throw');
    SF.sound.throwW();
    G.addFloater('LANCÉ', q.x, q.y - 22, '#ffd166', 15);
  };
  G.dropCarriedProp = (reason) => {
    const q = G.carriedProp; if (!q) return;
    G.carriedProp = null; q.carried = false; q.x = G.player.x; q.y = G.player.y - 44; q.vx = -G.player.face * 60; q.vy = -80; q.va = 2;
    if (reason) G.toast(reason);
  };
  G.liftProp = (q) => {
    q.carried = true; q.vx = 0; q.vy = 0; q.va = 0; G.carriedProp = q;
    if (!q.trained) { q.trained = true; G.trainForceFromMass(q.mass, 'pickup'); }
    SF.sound.pickup();
  };
  G.dropHeldWeapon = (reason) => {
    const w = G.weapon;
    if (!w || w.def.id === 'fists') return;
    if (!w.held) {
      if (!G.groundWeapons.includes(w)) { w.isGround = true; G.groundWeapons.push(w); }
    } else {
      const p = G.player;
      G.spawnGroundWeapon(w.def, p.x - p.face * 28, -18, { rest: false, angle: 0 });
      const nw = G.groundWeapons[G.groundWeapons.length - 1]; nw.vx = -p.face * 50; nw.vy = -70;
    }
    G.weapon = G.makeActiveWeapon(SF.UNARMED);
    SF.Save.data.currentWeapon = 'fists'; SF.Save.save();
    if (reason) G.toast(reason);
    SF.sound.pickup();
  };
  G.dropCurrentWeaponForSwitch = () => {
    const w = G.weapon;
    if (w && w.def.id !== 'fists') G.ensureCurrentAsGround();
  };

  G.findPickup = () => {
    const p = G.player; if (!p) return null;
    const pcx = p.x, pcy = p.y - 8;
    let best = null, bestD = 1e9;
    if (G.relic && !G.relic.taken) {
      const d = Math.hypot(p.x - G.relic.x, p.y - 10 - (-30));
      if (Math.abs(p.x - G.relic.x) < 86) return { kind: 'relic', obj: G.relic, dist: d };
    }
    for (const w of G.getAllWeaponsOnGround()) {
      if (w.returning) continue;
      const sp = Math.hypot(w.vx || 0, w.vy || 0);
      if (sp > 160) continue;
      const d = Math.hypot(w.x - pcx, (w.y + 26) - pcy * 0.2) + Math.abs(w.x - pcx) * 0.6;
      const dist = Math.hypot(w.x - pcx, w.y - pcy);
      if (Math.abs(w.x - p.x) < 84 && dist < bestD + 26) { bestD = Math.min(bestD, dist); best = { kind: 'weapon', obj: w, dist }; }
    }
    if (best) return best;
    for (const q of G.props) {
      if (q.carried) continue;
      const dist = Math.hypot(q.x - p.x, q.y - p.y);
      if (Math.abs(q.x - p.x) < 78 && dist < bestD) { bestD = dist; best = { kind: 'prop', obj: q, dist }; }
    }
    return best;
  };

  G.toastForce = (mass, verb) => {
    const eff = G.getEff();
    if (mass <= eff.dragCap) G.toast('Trop lourd pour être soulevé — pousser ou traîner');
    else G.toast('Force insuffisante pour ' + verb + ' (' + Math.ceil(mass / 1.15) + ' FOR pour soulever)');
  };

  // ------------------------------------------------------------ PRISE / LANCER / TRAÎNER
  G.grabDown = (fromDirect = false) => {
    if (!G.playing || G.victory || !G.player || G.player.downTimer > 0) return;
    const p = G.player, eff = G.getEff();
    const aim = G.getAimDir();
    if (G.carriedProp) { G.throwCarriedProp(aim); return; }
    const t = G.findPickup();
    if (t) {
      const mass = t.kind === 'relic' ? t.obj.def.mass : t.kind === 'weapon' ? t.obj.def.mass : t.obj.mass;
      if (t.kind === 'relic') {
        if (mass <= eff.liftCap) { G.pickRelic(); return; }
        G.toastForce(mass, 'soulever la relique'); return;
      }
      if (mass <= eff.liftCap) {
        if (t.kind === 'prop') G.liftProp(t.obj); else G.pickupGroundWeapon(t.obj);
        return;
      }
      if (mass <= eff.dragCap) {
        G.drag = { kind: t.kind, obj: t.obj, side: t.obj.x >= p.x ? 1 : -1 };
        if (t.kind === 'weapon') { t.obj.rest = true; }
        SF.sound.pickup();
        if (fromDirect) G.toast('Traîner : déplacez le joystick, retouchez pour relâcher');
        return;
      }
      G.toastForce(mass, 'déplacer'); return;
    }
    const w = G.weapon;
    if (w && w.held && w.def.id !== 'fists') { G.throwWeapon(aim); return; }
    if (w && !w.held && w.returning) return;
    // rien à faire
    if (fromDirect) {
      // peut-être un objet un peu plus loin à traîner ? findPickup couvre déjà 78px
    }
  };
  G.grabUp = () => {
    if (G.drag && !G.directDrag) { G.releaseDrag(); }
  };
  G.directTap = () => {
    if (!G.playing || G.victory || !G.player || G.player.downTimer > 0) return;
    if (G.drag) { G.releaseDrag(); return; }
    G.grabDown(true);
    G.directDrag = false;
    if (G.drag) G.directDrag = true; // reste actif après le relâchement du tap
  };
  G.releaseDrag = () => {
    if (!G.drag) return;
    if (G.drag.kind === 'weapon') { G.drag.obj.rest = true; }
    G.drag = null; G.directDrag = false;
  };
  G.updateDrag = (dt) => {
    if (!G.drag) return;
    const p = G.player, eff = G.getEff(), d = G.drag, obj = d.obj;
    if (!p || p.downTimer > 0 || G.victory) { G.releaseDrag(); return; }
    const mass = d.kind === 'prop' ? obj.mass : obj.def.mass;
    if (mass > eff.dragCap || (d.kind === 'prop' && obj.carried)) { G.releaseDrag(); G.toast('Objet relâché'); return; }
    const off = d.kind === 'prop' ? 19 + obj.r : 56;
    const desiredX = p.x + d.side * off;
    const desiredVx = clamp((desiredX - obj.x) * 11, -240, 240);
    const ease = clamp(1 - (mass / eff.dragCap) * 0.5, 0.33, 1);
    obj.vx += (desiredVx * ease - obj.vx) * Math.min(1, dt * 10);
    if (d.kind === 'weapon') {
      obj.rest = true; obj.vy = 0; obj.vx *= Math.pow(0.3, dt);
      obj.x += (desiredX - obj.x) * Math.min(1, dt * 6 * ease);
      obj.x = clamp(obj.x, 30, G.worldW - 30);
      obj.y = -Math.max(7, Math.abs(Math.sin(obj.angle)) * obj.def.len * 0.32 + 6);
      obj.angle += angleDiff(0, obj.angle) * Math.min(1, dt * 4);
    } else if (Math.abs(obj.x - p.x) > 230 && Math.abs(obj.x - desiredX) > 70) {
      G.releaseDrag();
    }
    d.trainT = (d.trainT || 0) + dt;
    if (d.trainT > 0.4) { d.trainT = 0; G.trainForceFromMass(mass, 'drag'); }
  };

  // ------------------------------------------------------------ LANCERS
  G.getAimDir = () => {
    const p = G.player, inp = G.input, e = G.enemy;
    if (inp.mode === 0) {
      if (inp.rightActive && Math.hypot(inp.rightX, inp.rightY) > 0.15) return norm(inp.rightX, inp.rightY);
      return norm(Math.cos(p.armAngle), Math.sin(p.armAngle));
    }
    if (inp.mode === 2 && inp.rightActive && Math.hypot(inp.rightX, inp.rightY) > 0.2) return norm(inp.rightX, inp.rightY);
    if (e && e.alive) {
      const dx = e.x - p.x, dy = (e.y - 4) - (p.y - 16);
      const d = Math.hypot(dx, dy);
      if (d < 680) return norm(dx, dy);
    }
    return p.face >= 0 ? { x: 0.94, y: -0.05, m: 1 } : { x: -0.94, y: -0.05, m: 1 };
  };

  G.throwWeapon = (aim) => {
    const w = G.weapon, p = G.player;
    if (!w || !w.held || w.def.id === 'fists') return;
    const def = w.def, eff = G.getEff();
    if (def.id === 'carte') { G.throwCard(aim); return; }
    if (G.time - (w.contacts.get('enemy') ?? -99) < 0.1) return;
    const sp = clamp(440 + eff.force * 1.12 - def.mass * 0.68 + def.handling * 8, 360, 1180);
    const sh = shoulderOf(p);
    w.x = p.x + aim.x * 52; w.y = sh.y + aim.y * 52;
    w.angle = Math.atan2(aim.y, aim.x);
    w.vx = aim.x * sp + p.vx * 0.35; w.vy = aim.y * sp - 70 + p.vy * 0.25;
    w.va = clamp(p.armVel * 0.6, -7, 7) + (aim.x >= 0 ? 1 : -1) * 3.6;
    w.held = false; w.isThrown = true; w.rest = false; w.returning = false; w.returnAt = 0; w.groundCd = 0; w.groundHits = 0;
    w._prevValid = false; w.samplesPrev = null; w.contacts = new Map(); w.fxReady = {};
    w.thrownAt = G.time; w.flightTime = 0; w.trainedPickup = false;
    if (def.special === 'eaxe') w.returnAt = G.time + 0.42;
    if (G.getEnchant(def.id) === 'boomerang') w.boomerangReturnAt = G.time + 0.55;
    if (def.special === 'propel') { w.autoPropelUntil = G.time + 1.6; w.selfPropelAt = G.time + 0.16; }
    p.armVel *= -0.15;
    p.vx -= aim.x * 50;
    G.trainForceFromMass(def.mass, 'throw');
    SF.Save.data.stats.throws = (SF.Save.data.stats.throws || 0) + 1;
    SF.sound.throwW();
    G.addFloater('LANCER', p.x + aim.x * 40, p.y - 64, '#ffd166', 14);
  };

  G.updateGroundWeapons = (dt) => {
    const p = G.player, eff = G.getEff();
    // liste unifiée : armes au sol + arme active si lâchée
    const arr = G.groundWeapons.slice();
    if (G.weapon && !G.weapon.held) arr.push(G.weapon);
    for (const w of arr) {
      if (w.isGround && w.rest && Math.abs(w.vx) < 6 && Math.abs(w.vy) < 6) {
        // arme posée : simple stabilité
        w.vx = 0; w.vy = 0; w.va = 0;
        continue;
      }
      w.flightTime = (w.flightTime || 0) + dt;
      if (w.groundCd > 0) w.groundCd -= dt;
      if (w.hitCd > 0) w.hitCd -= dt;
      const def = w.def;
      const isActive = w === G.weapon;

      // propulsion autonome de l’épée propulsive
      if (def.special === 'propel' && !w.held && !w.rest) {
        if (w.autoPropelUntil && G.time < w.autoPropelUntil && G.time >= (w.selfPropelAt || 0)) {
          w.selfPropelAt = G.time + 0.55;
          w.vx += Math.cos(w.angle) * 190; w.vy += Math.sin(w.angle) * 190;
          G.propelFx(w.x, w.y, w.angle);
        }
      }

      // retour automatique (hache) ou boomerang enchanté
      const autoAxe = def.special === 'eaxe';
      const boom = G.getEnchant(def.id) === 'boomerang';
      if (!w.held && !w.returning) {
        if (autoAxe && w.returnAt && G.time >= w.returnAt) w.returning = true;
        if (boom && (w.boomerangReturnAt && G.time >= w.boomerangReturnAt)) w.returning = true;
      }
      if (w.returning && !w.held) {
        const px = p.x, py = p.y - 28;
        const dx = px - w.x, dy = py - w.y, d = Math.hypot(dx, dy) || 1;
        const speedTarget = 560 + Math.min(300, eff.force * 1.2);
        w.vx += ((dx / d) * speedTarget - w.vx) * Math.min(1, dt * 9);
        w.vy += ((dy / d) * speedTarget - w.vy) * Math.min(1, dt * 9);
        w.vy += SF.GRAVITY * dt * 0.12;
        w.va *= Math.pow(0.4, dt);
      } else if (!w.rest) {
        w.vy += SF.GRAVITY * dt;
        // accélération de l’enchantement
        if (G.getEnchant(def.id) === 'acceleration' && G.time - (w.thrownAt || -99) < 1.1) {
          const n = norm(w.vx, w.vy);
          if (n.m > 60) { w.vx += n.x * 210 * dt; w.vy += n.y * 210 * dt; }
        }
        // magnétisme
        if (G.getEnchant(def.id) === 'magnetism') {
          const e = G.enemy;
          if (e && e.alive) {
            const dx = e.x - w.x, dy = e.y - w.y, d = Math.hypot(dx, dy) || 1;
            if (d < 240) { w.vx += (dx / d) * 330 * dt; w.vy += (dy / d) * 250 * dt; }
          }
          for (const q of G.props) {
            if (q.carried || !q.metal) continue;
            const dx = w.x - q.x, dy = w.y - q.y, d = Math.hypot(dx, dy) || 1;
            if (d < 190 && q.mass <= eff.pushCap) { q.vx += (dx / d) * 210 * dt; q.vy += (dy / d) * 130 * dt; }
          }
        }
      } else {
        w.vx *= Math.pow(0.15, dt);
      }

      if (w.returning) {
        // vol guidé
        w.x += w.vx * dt; w.y += w.vy * dt; w.angle += w.va * dt;
        if (isActive && Math.hypot(p.x - w.x, (p.y - 28) - w.y) < 56) {
          // retour dans la main
          w.held = true; w.isThrown = false; w.returning = false; w.rest = true; w.returnAt = 0;
          w.vx = 0; w.vy = 0; w.wa = 0; w.contacts = new Map(); w._prevValid = false;
          p.armAngle = clamp(p.armAngle, -2.5, 2.5); p.armVel = 0;
          G.addRing(p.x, p.y - 28, 10, 46, 0.25, def.accent || '#75e8ff', 3);
          G.sparks(p.x, p.y - 28, 6, def.accent || '#75e8ff', 0.7);
          SF.sound.pickup();
          G.addFloater(autoAxe ? 'RETOUR' : 'BOOMERANG', p.x, p.y - 78, def.accent || '#75e8ff', 15);
          continue;
        }
      } else if (!w.rest) {
        w.x += w.vx * dt; w.y += w.vy * dt; w.angle += w.va * dt;
      } else {
        // glissement au sol
        w.x += w.vx * dt; w.vx *= Math.pow(0.08, dt); w.angle += w.va * dt; w.va *= Math.pow(0.05, dt);
        if (Math.abs(w.vx) < 6) w.vx = 0;
        if (Math.abs(w.va) < 0.1) { w.va = 0; w.angle += angleDiff(0, w.angle) * Math.min(1, dt * 8); }
      }
      // murs
      if (w.x < 30) { w.x = 30; w.vx = Math.abs(w.vx) * 0.35; }
      if (w.x > G.worldW - 30) { w.x = G.worldW - 30; w.vx = -Math.abs(w.vx) * 0.35; }

      // échantillons & collisions
      if (!w.rest || Math.abs(w.vx) > 30) {
        const samples = G.computeWeaponGeometry(w, false);
        // sol : test d’échantillons
        let deep = null;
        for (const s of samples) if (s.y > 4) { if (!deep || s.y > deep.y) deep = s; }
        if (deep) {
          const speed = deep.speed;
          w.y -= (deep.y - 4);
          w.x -= (deep.vx || 0) * 0.001;
          if (!w.returning) {
            if (w.groundCd <= 0 && speed > 130) {
              w.groundCd = 0.25;
              w.groundHits = (w.groundHits || 0) + 1;
              G.weaponGroundHit(w, false, deep);
              if (speed > 220) G.addRing(deep.x, 0, 5, 30 + Math.min(40, speed * 0.04), 0.22, '#ffffff', 2, 'vertical');
            }
            if (w.vy > 70) {
              w.vy = -w.vy * 0.3; w.vx *= 0.68; w.va *= 0.55;
              if ((w.groundHits || 0) >= 3 || Math.abs(w.vy) < 60) { w.vy = 0; w.rest = true; }
            } else { w.vy = 0; }
            w.vx *= Math.pow(0.22, dt);
            w.va *= Math.pow(0.35, dt);
            if (Math.abs(w.vx) < 10 && Math.abs(w.va) < 0.2) { w.vx = 0; w.va = 0; w.rest = true; }
            // les armes à retour automatique ne restent pas au sol
            if ((autoAxe && w.returnAt && G.time >= w.returnAt) && !w.returning) w.returning = true;
          }
        }
        G.weaponCollide(w, false, dt);
        // si l’arme libre touche l’ennemi, elle peut déclencher un retour
        if (autoAxe && !w.returning && w.returnAt && G.time >= w.returnAt) w.returning = true;
        if (w.rest) { w.vx = 0; w.vy = 0; w.va = 0; w.samplesPrev = samples; }
      } else {
        // posée au sol : rester posée
        w.vy = 0; w.rest = true; w.isGround = isActive ? false : true;
        if (isActive) w.rest = true;
      }
    }
  };

  G.propelFx = (x, y, angle) => {
    for (let i = 0; i < 5; i++) {
      G.addParticle({ x: x - Math.cos(angle) * 20 + (Math.random() - 0.5) * 10, y: y - Math.sin(angle) * 20 + (Math.random() - 0.5) * 10, vx: -Math.cos(angle) * (80 + Math.random() * 180) + (Math.random() - 0.5) * 80, vy: -Math.sin(angle) * (80 + Math.random() * 160) - 30, life: 0.26, r: 4 + Math.random() * 4, color: Math.random() < 0.5 ? '#ffd166' : '#ff9b63', glow: true, gravity: 40 });
    }
  };

  // ------------------------------------------------------------ CARTE JOKER
  G.rollCardEffect = () => {
    const table = SF.CARD_EFFECTS;
    let total = table.reduce((a, b) => a + b.chance, 0), r = Math.random() * total;
    for (const eff of table) { r -= eff.chance; if (r <= 0) return eff; }
    return table[0];
  };
  G.throwCard = (aim) => {
    const p = G.player, w = G.weapon;
    if (!w || w.def.id !== 'carte') return;
    if (G.cardCd > 0) return;
    G.cardCd = 0.34;
    const eff = G.getEff(), def = w.def;
    const effDef = G.rollCardEffect();
    const ox = p.x + aim.x * 34, oy = p.y - 16 + aim.y * 30;
    G.addFloater(effDef.name.toUpperCase(), p.x, p.y - 84, effDef.color, 16);
    SF.sound.throwW();
    const make = (o) => G.addHazard(Object.assign({ from: 'player', kind: 'card', x: ox, y: oy, r: 12, life: 1.6, gravity: 0, color: effDef.color, cardEffect: effDef.id, cardName: effDef.name, damageFactor: 1 }, o));
    const cardSpeed = 640 + Math.min(260, eff.force * 0.6);
    if (effDef.id === 'fan') {
      for (const a of [-0.22, 0, 0.22]) {
        const d = rotate(aim, a);
        make({ vx: d.x * cardSpeed, vy: d.y * cardSpeed - 20, damageFactor: 0.62, fan: true });
      }
    } else if (effDef.id === 'explosive') {
      make({ vx: aim.x * cardSpeed, vy: aim.y * cardSpeed, damageFactor: 1.0, explosive: true, color: '#ff7a4c' });
    } else if (effDef.id === 'lightning') {
      make({ vx: aim.x * (cardSpeed + 260), vy: aim.y * (cardSpeed + 260), damageFactor: 1.3, kind: 'lightningCard', lightning: true, color: '#8be8ff' });
    } else if (effDef.id === 'boomerang') {
      make({ vx: aim.x * (cardSpeed - 90), vy: aim.y * (cardSpeed - 90) - 40, damageFactor: 0.92, boomerang: true, color: '#b8a1ff', life: 1.9 });
    } else if (effDef.id === 'ricochet') {
      make({ vx: aim.x * cardSpeed, vy: aim.y * cardSpeed, damageFactor: 0.82, ricochet: true, bounces: 3, color: '#9bf07a', life: 2.1 });
    } else if (effDef.id === 'heal') {
      const heal = Math.round(p.maxHp * 0.1 + 4);
      p.hp = Math.min(p.maxHp, p.hp + heal);
      G.addFloater('+' + heal + ' PV', p.x, p.y - 70, '#9bf07a', 20);
      G.addRing(p.x, p.y - 30, 30, 75, 0.45, '#9bf07a', 4);
      G.addParticle({ x: p.x, y: p.y - 30, vx: 0, vy: -80, life: 0.6, r: 8, color: '#9bf07a', glow: true, gravity: 0 });
      make({ vx: p.face * 160, vy: -120, damageFactor: 0, healCard: true, color: '#9bf07a', life: 0.45 });
    }
  };
  function rotate(v, a) { const c = Math.cos(a), s = Math.sin(a); return { x: v.x * c - v.y * s, y: v.x * s + v.y * c }; }

  // ------------------------------------------------------------ ARMES À DISTANCE
  G.tryShootRanged = (def, fromDirect) => {
    const p = G.player, eff = G.getEff();
    if (!p || p.downTimer > 0 || G.victory) return;
    if (G.time - (G._rangedLast || -9) < def.ranged.cd) return;
    G._rangedLast = G.time;
    const aim = G.getAimDir();
    const baseDmg = def.ranged.dmg * 18 * (0.7 + eff.damage / 55);
    const hx = p.x + aim.x * 38, hy = p.y - 16 + aim.y * 32;
    const t = def.ranged.type;
    if (t === 'flame') {
      for (let i = 0; i < 2; i++) {
        const a = Math.atan2(aim.y, aim.x) + (Math.random() - 0.5) * 0.36;
        G.addHazard({ from: 'player', kind: 'flame', x: hx, y: hy, vx: Math.cos(a) * (430 + Math.random() * 110), vy: Math.sin(a) * (430 + Math.random() * 110) - 30, r: 10 + Math.random() * 6, life: 0.22 + Math.random() * 0.12, gravity: -40, damage: baseDmg * (0.55 + Math.random() * 0.25), kb: 40, pierce: false, color: '#ff9b63' });
      }
      if (Math.random() < 0.5) G.addParticle({ x: hx, y: hy, vx: aim.x * 120, vy: aim.y * 120 - 40, life: 0.3, r: 9, color: '#ffb347', glow: true, gravity: -120 });
    } else if (t === 'bolt') {
      G.addHazard({ from: 'player', kind: 'playerBolt', x: hx, y: hy, vx: aim.x * 680, vy: aim.y * 680, r: 10, life: 1.35, gravity: 0, damage: baseDmg, kb: 140, color: '#b9a6ff', pierce: true });
      SF.sound.shoot(); G.sparks(hx, hy, 5, '#c5b3ff', 0.7);
    } else if (t === 'storm') {
      G.addHazard({ from: 'player', kind: 'playerStorm', x: hx, y: hy, vx: aim.x * 560, vy: aim.y * 560, r: 13, life: 1.5, gravity: 0, damage: baseDmg, kb: 220, color: '#d6a8ff', aoe: 82 });
      SF.sound.shoot(); G.sparks(hx, hy, 7, '#d6a8ff', 0.9);
    } else if (t === 'cannon') {
      G.addHazard({ from: 'player', kind: 'playerCannon', x: hx, y: hy, vx: aim.x * 800, vy: aim.y * 800 - 20, r: 16, life: 1.6, gravity: 110, damage: baseDmg, kb: 420, color: '#ffe66d', aoe: 98 });
      SF.sound.boom(); G.shakeScreen(7);
      G.sparks(hx, hy, 12, '#ffb347', 1.3);
      const recoil = def.ranged.recoil * 55 / (eff.force + 45);
      p.vx -= aim.x * recoil; p.vy -= aim.y * recoil * 0.7;
      if (aim.y < -0.2) { p.onGround = false; }
      G.addRing(hx, hy, 8, 46, 0.2, '#ffe66d', 4);
    }
  };

  // ------------------------------------------------------------ ÉCLAIR & BOULE (hache)
  G.castLightning = () => {
    const w = G.weapon, p = G.player;
    if (!G.playing || G.victory || !w || w.def.id !== 'hache_electrique' || !w.held) return false;
    if (G.lightningCd > 0) return false;
    const e = G.enemy;
    if (!e || !e.alive) return false;
    const eff = G.getEff();
    const dist = Math.hypot(e.x - p.x, e.y - p.y);
    if (dist > 560) { G.toast('Éclair hors de portée'); return false; }
    G.lightningCd = 0.8;
    const def = w.def;
    const dmg = (32 + def.coeff * 2.2) * (0.7 + eff.damage / 80);
    const sx = p.x + Math.cos(p.armAngle) * 40, sy = p.y - 20 + Math.sin(p.armAngle) * 30;
    G.addBolt(sx, sy, e.x, e.y - e.h * 0.05, '#8be8ff', 0.22, 4.5, 22);
    G.addBolt(sx, sy, e.x + (Math.random() - 0.5) * 30, e.y + 10, '#ffffff', 0.16, 1.8, 14);
    // arcs secondaires sur les objets métalliques / caisses
    let arcs = 0;
    for (const q of G.props) {
      if (arcs >= 2) break;
      const d = Math.hypot(q.x - e.x, q.y - e.y);
      if (d < 190) {
        G.addBolt(e.x, e.y, q.x, q.y, '#8be8ff', 0.18, 2.6, 16);
        q.vx += Math.sign(q.x - e.x) * 70; q.vy -= 60; arcs++;
      }
    }
    G.sparks(e.x, e.y, 10, '#8be8ff', 1.1);
    G.addRing(e.x, e.y, 12, 64, 0.28, '#75e8ff', 3);
    G.damageEnemy(e, dmg, { dir: Math.sign(e.x - p.x) || 1, knock: 70, poise: 11, source: 'éclair', softHit: false });
    G.addFloater('ÉCLAIR', e.x, e.y - e.h * 0.35 - 32, '#8be8ff', 16);
    G.shakeScreen(5); SF.sound.zap();
    return true;
  };

  G.fireDown = () => {
    if (!G.playing || G.victory || !G.player || G.player.downTimer > 0) return;
    const w = G.weapon; if (!w) return;
    const def = w.def;
    G.fireHeld = true; G.fireHoldT = 0;
    if (G.input.mode === 2) {
      // Mode direct : le bouton TIR ne sert qu'aux armes à feu ; la hache passe par le joystick droit
      if (def.ranged && def.id !== 'hache_electrique' && def.ranged.type !== 'flame') G.tryShootRanged(def, true);
      return;
    }
    if (def.id === 'hache_electrique') {
      if (w.held) G.firePending = true; // relâchement court = éclair ; maintien = charge
    } else if (def.ranged) {
      if (def.ranged.type !== 'flame') G.tryShootRanged(def, false);
    } else if (def.special === 'propel') {
      G.propulsiveBurst();
    } else if (def.id === 'fists') {
      // rien
    }
  };
  G.fireUp = () => {
    if (!G.fireHeld) return;
    const heldFor = G.fireHoldT;
    G.fireHeld = false;
    const w = G.weapon;
    if (!w) return;
    if (G.input.mode !== 2 && w.def.id === 'hache_electrique' && w.held) {
      if (G.orb && G.orb.state === 'charging' && G.orb.controlMode === 'fire') {
        G.launchOrb();
        G.firePending = false;
        return;
      }
      if (G.firePending && heldFor < 0.36) G.castLightning();
      G.firePending = false;
    } else if (G.input.mode !== 2 && w.def.special === 'propel' && heldFor < 0.2) {
      // l'impulsion a déjà été déclenchée au toucher
    }
    G.firePending = false;
  };
  G.propulsiveBurst = () => {
    const p = G.player, eff = G.getEff();
    const w = G.weapon;
    if (!w || !w.held || w.def.special !== 'propel') return;
    if (G.propelCd > 0) return;
    G.propelCd = 1.05; p.propelCd = G.propelCd;
    const ang = p.armAngle;
    const power = 470 + 130 * Math.min(1.6, eff.force / 90) + Math.min(90, eff.speed * 0.12);
    p.vx += Math.cos(ang) * power; p.vy += Math.sin(ang) * power * 0.86 - 40;
    p.onGround = false; p.dashTimer = 0.01; p.dashCd = Math.max(p.dashCd, 0.25);
    G.propelFx(p.x + Math.cos(ang) * 24, p.y - 12 + Math.sin(ang) * 24, ang);
    G.addRing(p.x, p.y - 24, 10, 42, 0.25, '#ff9b63', 3);
    G.trainSpeedAction(0.035); SF.sound.dash(); SF.sound.throwW();
  };
})();
