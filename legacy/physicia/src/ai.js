// PHYSICIA — intelligence des monstres : déplacement, frappes physiques, télégraphes, capacités de boss.
import { Game, GRAVITY, FIXED_DT } from './game.js';
import { clamp, wrapAngle, angleDelta, approachAngle } from './physics.js';

Object.assign(Game.prototype, {
  enemyAimAt(e, lead = 0.1) {
    const p = this.player;
    const px = p.body.pos.x + p.body.vel.x * lead;
    const py = (p.body.pos.y - p.legs * 0.42) + p.body.vel.y * lead * 0.25;
    return Math.atan2(py - e.hand.y, px - e.hand.x);
  },

  enemyBeginRecover(e, recover, cd) {
    e.attackPhase = 'recover'; e.attackTimer = recover;
    e.attackCd = Math.max(e.attackCd || 0, cd);
    e.strikeIntent = false; e.actionLabel = 'Récupère';
  },

  enemyStartSwing(e, baseAngle, quick = false) {
    if (!e.heldBody || !e.heldBody.weapon) { this.enemyStartBrawl(e, baseAngle, quick); return; }
    const w = e.heldBody.weapon;
    const side = e.nextSwingSide || 1;
    e.nextSwingSide = -side;
    e.swingSide = side;
    e.attackType = 'swing';
    const speedFactor = clamp(e.def.aggression / 3, 0.8, 1.4);
    const wind = clamp(0.17 + Math.sqrt(w.mass) * 0.026 + w.length * 0.0008, 0.2, 0.62) / speedFactor;
    e.attackTimer = wind * (quick ? 0.62 : 1);
    e.attackAim = baseAngle;
    e.followThrough = clamp(0.78 + (1 - Math.min(1, w.mass / 200)) * 0.22, 0.72, 1.05);
    e.swingWindupAngle = baseAngle - side * (0.9 + Math.min(0.35, w.mass / 500));
    e.attackPhase = 'windup';
    e.strikeKick = false;
    e.actionLabel = 'Prépare son coup';
  },

  enemyStartBrawl(e, baseAngle, quick = false) {
    e.attackType = 'brawl';
    e.attackPhase = 'windup';
    e.attackTimer = (quick ? 0.12 : 0.24);
    e.attackAim = baseAngle;
    e.swingSide = e.nextSwingSide || 1; e.nextSwingSide = -(e.nextSwingSide || 1);
    e.followThrough = 0;
    e.strikeDur = 0.16; e.strikeKick = false;
    e.actionLabel = e.def.dragon ? 'Morsure' : 'Frappe';
  },

  enemyBeginCombo(e, baseAngle) {
    e.comboLeft = Math.max(0, (e.def.combo || 1) - 1);
    e.nextSwingSide = e.nextSwingSide || 1;
    if (e.heldBody && e.heldBody.weapon) this.enemyStartSwing(e, baseAngle, false);
    else this.enemyStartBrawl(e, baseAngle, false);
  },

  enemyStartGunAim(e, baseAngle) {
    const w = e.heldBody && e.heldBody.weapon;
    const cannon = w && w.kind === 'cannon';
    e.attackPhase = 'aim'; e.attackType = 'gun';
    e.attackTimer = cannon ? 0.56 : 0.36;
    e.aimAngle = baseAngle; e.aimBase = baseAngle;
    e.actionLabel = cannon ? 'Pointe son canon' : 'Vise';
  },

  enemyStartRock(e, baseAngle) {
    e.attackPhase = 'rock-windup'; e.attackType = 'rock';
    e.attackTimer = 0.38; e.aimAngle = baseAngle; e.rockCd = 1.7 + Math.random() * 0.9;
    e.actionLabel = 'Ramasse une pierre';
  },

  enemyStartIntegratedGun(e, baseAngle) {
    e.attackPhase = 'gun-windup'; e.attackType = 'integrated-gun';
    e.attackTimer = 0.42; e.aimAngle = baseAngle; e.gunTimer = 2.1 + Math.random() * 0.8;
    e.actionLabel = 'Vise';
  },

  enemyStartBreath(e, baseAngle) {
    e.attackPhase = 'breath-windup'; e.attackType = 'breath';
    e.attackTimer = 0.48; e.aimAngle = baseAngle;
    e.breathRange = 300 + e.radius * 1.4 + (e.def.dragon ? e.def.size * 14 : 0);
    e.breathCone = 0.34;
    e.telegraph = { kind: 'cone', angle: baseAngle, range: e.breathRange, half: e.breathCone, t: 0.48, dur: 0.48 };
    e.actionLabel = 'Prépare son souffle';
  },

  enemyStartLeap(e) {
    const p = this.player;
    const W = this.world ? this.world.halfWidth : 1200;
    const tx = clamp(p.body.pos.x + p.body.vel.x * 0.22, -W + 80, W - 80);
    e.attackPhase = 'leap-windup'; e.attackType = 'leap';
    e.attackTimer = 0.5;
    e.leapTargetX = tx;
    e.leapDur = 0.58;
    e.leapRadius = 140 + e.radius * 1.15;
    e.swingSide = tx >= e.body.pos.x ? 1 : -1;
    e.aimAngle = e.swingSide > 0 ? -1.0 : Math.PI + 1.0;
    e.telegraph = { kind: 'ring', x: tx, radius: e.leapRadius, t: 0.5, dur: 0.5 };
    e.specialCd = (e.def.kind === 'boss' ? 4.6 : 5.4) + Math.random() * 1.4;
    e.actionLabel = 'Prépare un saut';
  },

  enemyStartLunge(e, baseAngle, dx) {
    e.attackPhase = 'lunge-windup'; e.attackType = 'lunge';
    e.attackTimer = e.def.kind === 'boss' ? 0.34 : 0.42;
    e.lungeDir = Math.sign(dx) || e.facing;
    e.aimAngle = baseAngle; e.attackAim = baseAngle;
    e.telegraph = { kind: 'line', x: e.body.pos.x, dir: e.lungeDir, len: 420, t: e.attackTimer, dur: e.attackTimer };
    e.specialCd = (e.def.kind === 'boss' ? 3.2 : 4.2) + Math.random() * 1.2;
    e.actionLabel = 'Prépare une ruée';
  },

  enemyMove(e, dt, dir, speedMult = 1) {
    if (!dir || speedMult <= 0) {
      if (e.body.onGround) {
        const brake = 2400 * dt;
        if (Math.abs(e.body.vel.x) <= brake) e.body.vel.x = 0; else e.body.vel.x -= Math.sign(e.body.vel.x) * brake;
      }
      e.stuck = 0;
      return;
    }
    const maxSp = e.def.speed * speedMult;
    const target = dir * maxSp;
    if (e.body.onGround) {
      const accel = 1900 + e.def.speed * 6;
      e.body.vel.x += clamp(target - e.body.vel.x, -accel * dt, accel * dt);
    } else {
      e.body.vel.x += clamp(target - e.body.vel.x, -340 * dt, 340 * dt);
    }
    // Sauter par-dessus un obstacle ou pour suivre le joueur en l'air
    if (e.body.onGround && Math.abs(e.body.vel.x) < Math.max(20, maxSp * 0.2) && Math.sign(e.body.vel.x || dir) === dir) e.stuck = (e.stuck || 0) + dt;
    else e.stuck = Math.max(0, (e.stuck || 0) - dt * 3);
    const p = this.player;
    const wantJump = (e.stuck > 0.42) || (p && p.body.pos.y < e.body.pos.y - 100 && Math.abs(p.body.pos.x - e.body.pos.x) < 190 && (e.jumpCd || 0) <= 0 && speedMult > 0.4);
    if (e.body.onGround && (e.jumpCd || 0) <= 0 && wantJump) {
      e.body.vel.y = -(620 + Math.min(120, e.def.force * 0.12));
      e.jumpCd = 1.25; e.stuck = 0; e.body.wake();
      if (this.spawnParticle) this.burst(e.body.pos.x, 0, 4, { angle: -Math.PI / 2, spread: 1.8, speed: 90, life: 0.32, size: 3, color: '#d6c4a8', type: 'dust', gravity: 200 });
    }
  },

  enemyPursueWeapon(e, dt) {
    if (e.def.dragon || e.def.id === 'chevalier_apocalypse') return false;
    let best = null, bd = 360;
    for (const b of this.bodies) {
      if (!b || b.kind !== 'weapon' || b.heldBy || b.isStatic || !b.weapon) continue;
      if (this.liftReqOf(b) > e.force) continue;
      const dx = b.pos.x - e.body.pos.x;
      if (Math.abs(dx) < bd && Math.abs(b.pos.y - e.body.pos.y) < 190) { bd = Math.abs(dx); best = b; }
    }
    if (!best) return false;
    const dx = best.pos.x - e.body.pos.x;
    e.aimAngle = Math.atan2(best.pos.y - e.hand.y, best.pos.x - e.hand.x);
    e.actionLabel = 'Récupère une arme';
    if (Math.abs(dx) < 58 && Math.abs(best.pos.y - e.body.pos.y) < 130) {
      if (this.pickupBody(e, best)) {
        e.attackCd = Math.max(e.attackCd || 0, 0.35);
        this.spawnFloatText(e.body.pos.x, this.headY(e) - 10, 'REPREND SON ARME', { color: '#ffd27a', size: 14 });
        return true;
      }
    }
    this.enemyMove(e, dt, Math.sign(dx) || 1, 1.18);
    return true;
  },

  enemyThink(e, dt, dist, dx, baseAngle) {
    const p = this.player, def = e.def, arch = def.archetype;
    const wb = e.heldBody, w = wb && wb.weapon;
    const dirToP = Math.sign(dx) || e.facing;
    const groundDist = Math.abs(dx);
    const meleeRange = (w ? w.length * 0.62 + Math.min(80, e.radius * 0.4) : 24) + p.radius + 26;
    const windupTotal = w ? clamp(0.17 + Math.sqrt(w.mass) * 0.026 + w.length * 0.0008, 0.2, 0.62) : 0.24;
    const canStart = (e.attackCd || 0) <= 0 && Math.abs(dx) < meleeRange && Math.abs((p.body.pos.y - p.legs * 0.4) - (e.body.pos.y - e.legs * 0.55)) < 140;

    if (!wb) {
      if (this.enemyPursueWeapon(e, dt)) return;
    }

    if (arch === 'dragon') {
      const ig = (def.integrated || []).find((i) => i.mode === 'gun');
      if ((e.breathCd || 0) <= 0 && dist < 500 && dist > 64) { this.enemyStartBreath(e, baseAngle); return; }
      if (ig && (e.gunTimer || 0) <= 0 && dist > 230 && dist < 900) { this.enemyStartIntegratedGun(e, baseAngle); return; }
      if (canStart) { this.enemyBeginCombo(e, baseAngle); return; }
      if (wb) {
        if (dist > meleeRange * 0.72) this.enemyMove(e, dt, dirToP, 1);
        else this.enemyMove(e, dt, 0, 0);
      } else {
        // Dragon sans arme en main : avance et mord.
        if (dist > meleeRange * 0.6) this.enemyMove(e, dt, dirToP, 1);
        else this.enemyMove(e, dt, 0, 0);
      }
      e.actionLabel = 'Observe';
      return;
    }

    if (arch === 'gunner' && w && w.ranged && (wb.userData.ammo || 0) > 0) {
      const pref = def.preferredRange || 440;
      if (dist < 95 && canStart) { this.enemyBeginCombo(e, baseAngle); return; }
      if ((e.attackCd || 0) <= 0 && (e.gunCd || 0) <= 0 && dist < (def.rangedRange || 760)) { this.enemyStartGunAim(e, baseAngle); return; }
      if (dist < pref - 95) this.enemyMove(e, dt, -dirToP, 0.92);
      else if (dist > pref + 85) this.enemyMove(e, dt, dirToP, 0.95);
      else {
        e.strafeTimer = (e.strafeTimer || 0) - dt;
        if (e.strafeTimer <= 0) { e.strafeTimer = 1.4 + Math.random() * 1.6; e.strafeDir = Math.random() < 0.5 ? -1 : 1; }
        this.enemyMove(e, dt, e.strafeDir * 0.45, 0.6);
      }
      e.actionLabel = 'Vise';
      return;
    }

    if (arch === 'skirmisher') {
      if ((e.rockCd || 0) <= 0 && dist > 190 && dist < 700 && (e.attackCd || 0) <= 0.6) { this.enemyStartRock(e, baseAngle); return; }
      if (canStart) { this.enemyBeginCombo(e, baseAngle); return; }
      if (dist > 340) this.enemyMove(e, dt, dirToP, 0.95);
      else if (dist < 165) this.enemyMove(e, dt, -dirToP, 0.85);
      else {
        e.strafeTimer = (e.strafeTimer || 0) - dt;
        if (e.strafeTimer <= 0) { e.strafeTimer = 1.2 + Math.random() * 1.4; e.strafeDir = Math.random() < 0.5 ? -1 : 1; }
        this.enemyMove(e, dt, e.strafeDir * 0.5, 0.55);
      }
      e.actionLabel = 'Tourne autour';
      return;
    }

    const heavyBoss = def.kind === 'mini' || def.kind === 'boss';
    if (arch === 'brute' && (e.specialCd || 0) <= 0 && e.body.onGround && dist > 175 && dist < 480) {
      this.enemyStartLeap(e); return;
    }
    if ((arch === 'duelist' || arch === 'reaper') && (e.specialCd || 0) <= 0 && e.body.onGround && dist > 190 && dist < 600 && (e.attackCd || 0) < 0.4) {
      this.enemyStartLunge(e, baseAngle, dx); return;
    }
    if (canStart) { this.enemyBeginCombo(e, baseAngle); return; }

    // Approche / garde / repli
    if (dist > meleeRange * 0.7) {
      const speedMult = heavyBoss ? 1 : 1;
      this.enemyMove(e, dt, dirToP, speedMult);
      e.actionLabel = 'Avance';
    } else if (dist < meleeRange * 0.42 && (e.attackCd || 0) > 0.18) {
      this.enemyMove(e, dt, -dirToP, 0.72);
      e.actionLabel = 'Recule';
    } else {
      e.strafeTimer = (e.strafeTimer || 0) - dt;
      if (e.strafeTimer <= 0) { e.strafeTimer = 0.9 + Math.random() * 1.2; e.strafeDir = Math.random() < 0.5 ? -1 : 1; }
      this.enemyMove(e, dt, e.strafeDir * 0.35, 0.42);
      e.actionLabel = 'Cherche l’ouverture';
    }
  },

  updateEnemyAI(dt) {
    const e = this.enemy, p = this.player;
    if (!e) return;
    // Comptes à rebours
    e.attackCd = Math.max(0, (e.attackCd || 0) - dt);
    e.specialCd = Math.max(0, (e.specialCd || 0) - dt);
    e.gunTimer = Math.max(0, (e.gunTimer || 0) - dt);
    e.breathCd = Math.max(0, (e.breathCd || 0) - dt);
    e.rockCd = Math.max(0, (e.rockCd || 0) - dt);
    e.jumpCd = Math.max(0, (e.jumpCd || 0) - dt);
    e.whooshCd = Math.max(0, (e.whooshCd || 0) - dt);
    if (!e._aiInit) {
      e._aiInit = true;
      e.specialCd = Math.max(e.specialCd || 0, 1.8 + Math.random() * 1.4);
      e.gunTimer = Math.max(e.gunTimer || 0, 1.7 + Math.random() * 0.8);
      e.breathCd = Math.max(e.breathCd || 0, 1.9 + Math.random() * 0.9);
      e.rockCd = Math.max(e.rockCd || 0, 1.2 + Math.random() * 0.9);
      e.attackCd = 0.7 + Math.random() * 0.5;
      e.attackPhase = 'idle';
    }
    e.strikeIntent = false;
    if (e.telegraph) { e.telegraph.t -= dt; if (e.telegraph.t <= 0) e.telegraph = null; }
    this.updateActorHand(e);
    if (!e.alive || !p || !p.alive || this.outcome === 'victory') {
      e.strikeIntent = false;
      if (e.body && e.body.onGround) { e.body.vel.x *= Math.max(0, 1 - 8 * dt); }
      return;
    }
    if (e.stun > 0) {
      e.actionLabel = 'Étourdi';
      e.strikeIntent = false;
      e.body.vel.x *= Math.max(0, 1 - 5 * dt);
      return;
    }
    if (!p.alive) return;

    const dx = p.body.pos.x - e.body.pos.x;
    const dy = (p.body.pos.y - p.legs * 0.4) - (e.body.pos.y - e.legs * 0.55);
    const dist = Math.hypot(dx, dy) || 1;
    e.facing = dx >= 0 ? 1 : -1;
    const baseAngle = this.enemyAimAt(e, 0.12);
    const phase = e.attackPhase || 'idle';

    // ── Déroulement des phases ──
    if (phase === 'dead') return;

    if (phase === 'recover') {
      e.attackTimer -= dt;
      e.aimAngle = approachAngle(e.aimAngle, e.heldBody ? baseAngle : e.aimAngle, 2.2 * dt);
      if (e.def.kind === 'mini' || e.def.kind === 'boss') this.enemyMove(e, dt, 0, 0);
      else this.enemyMove(e, dt, -e.facing * 0.25, 0.4);
      if (e.attackTimer <= 0) e.attackPhase = 'idle';
      return;
    }

    if (phase === 'windup') {
      e.attackTimer -= dt;
      e.aimAngle = approachAngle(e.aimAngle, e.attackType === 'swing' ? e.swingWindupAngle : baseAngle, 5.5 * dt);
      if (e.heldBody) this.enemyMove(e, dt, 0, 0);
      else if (e.attackTimer > 0.08) this.enemyMove(e, dt, Math.sign(dx) || 0, 0.35);
      if (e.attackTimer <= 0) {
        if (e.attackType === 'brawl') {
          e.attackPhase = 'strike'; e.attackTimer = e.strikeDur || 0.16; e.strikeKick = false;
        } else {
          if (!e.heldBody || !e.heldBody.weapon) {
            // Désarmé pendant la préparation : il bascule sur un coup à mains nues.
            this.enemyStartBrawl(e, this.enemyAimAt(e, 0.08), true);
            return;
          }
          e.attackAim = this.enemyAimAt(e, 0.08);
          e.attackPhase = 'strike'; e.attackTimer = e.strikeDur || 0.24; e.strikeKick = false;
          e.strikeDur = clamp(0.16 + Math.sqrt(e.heldBody.weapon.mass) * 0.018, 0.17, 0.42) / clamp(e.def.aggression / 3, 0.8, 1.4);
        }
      }
      return;
    }

    if (phase === 'strike') {
      e.attackTimer -= dt;
      e.strikeIntent = true;
      if (e.attackType === 'brawl') {
        e.aimAngle = e.attackAim;
        e.actionLabel = e.def.dragon ? 'Mord' : 'Frappe';
        if (!e.strikeKick) {
          e.strikeKick = true;
          const hx = e.body.pos.x + e.facing * (e.radius + 30), hy = e.body.pos.y - e.legs - e.radius * 0.4;
          if (p.alive && Math.hypot(p.body.pos.x - hx, (p.body.pos.y - p.legs * 0.5) - hy) < 86 + p.radius) {
            const base = e.def.dragon ? 12 + e.def.force * 0.055 : 9 + e.def.force * 0.2;
            this.damageActor(p, base * this.actorOffenseForImpact(e), {
              x: hx, y: hy, dir: { x: e.facing, y: -0.25 }, kb: 240 + e.def.force * 0.4, attacker: e, damageType: 'punch',
            });
          }
          this.audio.play('hit_light', 0.1);
        }
      } else {
        e.aimAngle = e.attackAim + e.swingSide * e.followThrough;
        e.actionLabel = 'Frappe';
        const wb = e.heldBody, w = wb && wb.weapon;
        if (!e.strikeKick && wb && w) {
          e.strikeKick = true;
          const delta = wrapAngle(e.aimAngle - wb.angle);
          const boost = clamp(2.6 + 12 / Math.sqrt(Math.max(0.3, w.mass)), 2.6, 11) * clamp(e.def.aggression / 3, 0.8, 1.4);
          wb.wake(); wb.angVel += Math.sign(delta || e.swingSide) * boost;
          if ((e.whooshCd || 0) <= 0) { this.audio.play('throw', 0.16); e.whooshCd = 0.12; }
        }
      }
      if (e.attackTimer <= 0) {
        e.strikeIntent = false;
        if (e.comboLeft > 0) {
          e.comboLeft--;
          const nextAim = this.enemyAimAt(e, 0.12);
          if (e.heldBody && e.heldBody.weapon && e.attackType === 'swing') this.enemyStartSwing(e, nextAim, true);
          else this.enemyStartBrawl(e, nextAim, true);
        } else {
          const w = e.heldBody && e.heldBody.weapon;
          const rec = clamp((e.def.attackCooldown || 1) * 0.46 + Math.min(0.4, (w ? w.mass : 4) / 280), 0.24, 1.05);
          this.enemyBeginRecover(e, rec, Math.max(0.14, (e.def.attackCooldown || 1) - rec * 0.55));
        }
      }
      return;
    }

    if (phase === 'aim') {
      e.attackTimer -= dt;
      e.aimAngle = approachAngle(e.aimAngle, baseAngle, 6.5 * dt);
      this.enemyMove(e, dt, 0, 0);
      e.actionLabel = 'Vise';
      if (e.attackTimer <= 0) {
        if (e.heldBody && e.heldBody.weapon && e.heldBody.weapon.ranged) this.attemptFireGun(e, e.heldBody);
        this.enemyBeginRecover(e, 0.2, Math.max(0.2, (e.def.attackCooldown || 1) * 0.86));
      }
      return;
    }

    if (phase === 'rock-windup') {
      e.attackTimer -= dt;
      e.aimAngle = approachAngle(e.aimAngle, baseAngle, 5 * dt);
      this.enemyMove(e, dt, 0, 0);
      e.actionLabel = 'Vise son lancer';
      if (e.attackTimer <= 0) {
        this.enemyThrowRock(e);
        this.enemyBeginRecover(e, 0.22, 0.3);
      }
      return;
    }

    if (phase === 'gun-windup') {
      e.attackTimer -= dt;
      e.aimAngle = approachAngle(e.aimAngle, baseAngle, 5 * dt);
      this.enemyMove(e, dt, 0, 0);
      e.actionLabel = 'Vise';
      if (e.attackTimer <= 0) {
        const ig = (e.def.integrated || []).find((i) => i.mode === 'gun');
        if (ig) {
          const w = ig.weapon;
          const mouth = { x: e.body.pos.x + e.facing * e.radius * 1.05, y: e.body.pos.y - e.legs - e.radius * 0.35 };
          this.fireWeaponProjectile(e, w, mouth, baseAngle, { spread: 0.03, baseDamage: 26 + e.def.force * 0.035 });
          e.body.vel.x -= Math.cos(baseAngle) * 140;
          this.audio.play('gun', 0.08);
          this.spawnParticle({ x: mouth.x, y: mouth.y, vx: Math.cos(baseAngle) * 120, vy: Math.sin(baseAngle) * 120, life: 0.12, size: 20, color: '#ffe6a8', type: 'glow', gravity: 0, add: true });
          this.burst(mouth.x, mouth.y, 8, { angle: baseAngle, spread: 0.5, speed: 280, life: 0.24, size: 3, color: ['#fff2c2', '#ffb347'], gravity: 120 });
        }
        this.enemyBeginRecover(e, 0.24, 0.22);
      }
      return;
    }

    if (phase === 'lunge-windup') {
      e.attackTimer -= dt;
      e.aimAngle = approachAngle(e.aimAngle, baseAngle - e.lungeDir * 0.5, 6 * dt);
      this.enemyMove(e, dt, 0, 0);
      e.actionLabel = 'Prépare une ruée';
      if (e.attackTimer <= 0) {
        e.attackPhase = 'lunge'; e.attackTimer = 0.3; e.strikeKick = false;
        const speed = 720 + e.def.speed * 0.45;
        e.body.vel.x = e.lungeDir * speed; e.body.vel.y = Math.min(e.body.vel.y, -40); e.body.wake();
        e.attackAim = baseAngle; e.swingSide = e.lungeDir; e.followThrough = 0.4;
        const wb = e.heldBody, w = wb && wb.weapon;
        if (wb && w) {
          const delta = wrapAngle(baseAngle - wb.angle);
          wb.wake(); wb.angVel += Math.sign(delta || e.lungeDir) * clamp(4 + 12 / Math.sqrt(Math.max(1, w.mass)), 4, 12);
        }
        this.audio.play('dash', 0.1);
        this.burst(e.body.pos.x, -4, 8, { angle: Math.PI, spread: 1.2, speed: 190, life: 0.32, size: 3, color: ['#ffd27a', '#fff2cf'], gravity: 150, type: 'dust', add: false });
      }
      return;
    }

    if (phase === 'lunge') {
      e.attackTimer -= dt;
      e.strikeIntent = true;
      e.aimAngle = approachAngle(e.aimAngle, baseAngle, 5 * dt);
      e.actionLabel = 'Ruée';
      if (e.body.onGround) e.body.vel.x += clamp(e.lungeDir * 620 - e.body.vel.x, -900 * dt, 900 * dt);
      if (e.attackTimer <= 0) {
        e.strikeIntent = false;
        this.enemyBeginRecover(e, 0.5, 0.45);
      }
      return;
    }

    if (phase === 'leap-windup') {
      e.attackTimer -= dt;
      e.aimAngle = approachAngle(e.aimAngle, e.swingSide > 0 ? -1.15 : Math.PI + 1.15, 6 * dt);
      this.enemyMove(e, dt, 0, 0);
      e.actionLabel = 'Prépare un saut';
      if (e.attackTimer <= 0) {
        const time = e.leapDur || 0.58;
        const ddx = e.leapTargetX - e.body.pos.x;
        e.body.vel.x = ddx / time;
        e.body.vel.y = -(0.5 * GRAVITY * time + 30);
        e.body.wake();
        e.attackPhase = 'leap-air';
        e._leapTime = 0;
        e.comboLeft = 0;
        this.audio.play('jump', 0.1);
        this.burst(e.body.pos.x, -4, 10, { angle: -Math.PI / 2, spread: 2.2, speed: 150, life: 0.4, size: 3.4, color: '#d6c4a8', type: 'dust', gravity: 220, add: false });
      }
      return;
    }

    if (phase === 'leap-air') {
      e._leapTime = (e._leapTime || 0) + dt;
      e.strikeIntent = true;
      e.aimAngle = approachAngle(e.aimAngle, e.facing > 0 ? 1.25 : Math.PI - 1.25, 9 * dt);
      e.actionLabel = 'Saut sismique';
      if (e._leapTime > 0.14 && e.body.onGround) {
        this.enemyLeapImpact(e);
        this.enemyBeginRecover(e, 0.62, 0.3);
      } else if (e._leapTime > 2.5) {
        this.enemyBeginRecover(e, 0.3, 0.2);
      }
      return;
    }

    if (phase === 'breath-windup') {
      e.attackTimer -= dt;
      e.aimAngle = approachAngle(e.aimAngle, baseAngle, 2.4 * dt);
      if (e.telegraph) e.telegraph.angle = e.aimAngle;
      this.enemyMove(e, dt, 0, 0);
      e.actionLabel = 'Prépare son souffle';
      if (e.attackTimer <= 0) {
        e.attackPhase = 'breath'; e.attackTimer = 0.92 + (e.def.kind === 'boss' ? 0.22 : 0);
        e.breathTick = 0; e.breathCd = 3.4 + Math.random() * 1.1;
        this.audio.play('thrust', 0.1);
      }
      return;
    }

    if (phase === 'breath') {
      e.attackTimer -= dt;
      e.aimAngle = approachAngle(e.aimAngle, baseAngle, 1.25 * dt);
      e.actionLabel = 'Souffle';
      this.enemyMove(e, dt, 0, 0);
      this.enemyBreathUpdate(e, dt);
      if (e.attackTimer <= 0) this.enemyBeginRecover(e, 0.46, 0.25);
      return;
    }

    // ── Phase idle ──
    e.attackPhase = 'idle';
    this.enemyThink(e, dt, dist, dx, baseAngle);
  },

  enemyBreathUpdate(e, dt) {
    const def = e.def;
    const range = e.breathRange || (300 + e.radius * 1.4 + (def.dragon ? def.size * 14 : 0));
    const cone = e.breathCone || 0.34;
    const ang = e.aimAngle;
    const fac = e.facing;
    const mouth = { x: e.body.pos.x + fac * e.radius * 0.9, y: e.body.pos.y - e.legs - e.radius * 0.5 };
    // flammes
    const count = Math.random() < dt * 90 ? 1 : 0;
    for (let i = 0; i < 2 + count; i++) {
      if (Math.random() > dt * 75) continue;
      const a = ang + (Math.random() - 0.5) * 2 * cone;
      const sp = 360 + Math.random() * 360;
      this.spawnParticle({
        x: mouth.x + Math.cos(ang) * 8, y: mouth.y + Math.sin(ang) * 8,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, life: 0.32 + Math.random() * 0.26,
        size: 8 + Math.random() * 9 + def.size * 0.8, color: ['#ffe07a', '#ff9a3c', '#ff5a2a', '#ffc04a'][Math.floor(Math.random() * 4)],
        type: 'flame', gravity: -90, drag: 1.2, add: true, shrink: false,
      });
    }
    e.breathTick = (e.breathTick || 0) - dt;
    if (e.breathTick <= 0) {
      e.breathTick = 0.17;
      const p = this.player;
      if (p && p.alive) {
        const tx = p.body.pos.x - mouth.x, ty = (p.body.pos.y - p.legs * 0.5) - mouth.y;
        const d = Math.hypot(tx, ty);
        if (d < range + p.radius && Math.abs(angleDelta(Math.atan2(ty, tx), ang)) < cone + Math.atan2(p.radius, Math.max(50, d))) {
          const base = 7 + def.force * 0.02;
          this.damageActor(p, base * this.actorOffenseForImpact(e), {
            x: p.body.pos.x, y: p.body.pos.y - p.legs * 0.5, dir: { x: Math.cos(ang), y: Math.sin(ang) * 0.4 - 0.25 },
            kb: 70, attacker: e, damageType: 'fire', burn: true, burnTime: 0.85,
          });
        }
      }
      for (const o of this.bodies.slice()) {
        if (!o || o.kind !== 'prop' || o.heldBy || o.userData?.destroyed) continue;
        const tx = o.pos.x - mouth.x, ty = o.pos.y - mouth.y;
        const d = Math.hypot(tx, ty);
        if (d < range + o.boundsRadius() && Math.abs(angleDelta(Math.atan2(ty, tx), ang)) < cone + 0.14) {
          this.damageProp(o, (9 + def.force * 0.035) * this.actorOffenseForImpact(e), { attacker: e, fire: true, silent: true });
        }
      }
    }
  },

  enemyLeapImpact(e) {
    const radius = e.leapRadius || (140 + e.radius * 1.15);
    const off = this.actorOffenseForImpact(e);
    const baseDmg = (18 + e.def.force * 0.18) * off * 1.15;
    this.screenShake(10);
    this.hitstopFor(0.045);
    this.audio.play('hit_heavy', 0.04);
    this.audio.play('explosion', 0.12);
    this.spawnRing(e.body.pos.x, 0, 14, radius, 0.42, '#ffb36b', 5.5);
    this.spawnRing(e.body.pos.x, 0, 8, radius * 0.62, 0.32, '#fff0cf', 3);
    this.burst(e.body.pos.x, -4, 22, { angle: -Math.PI / 2, spread: 2.9, speed: 320, life: 0.55, size: 4, color: ['#d9c7ab', '#ffd08a', '#b9a488'], type: 'dust', gravity: 700, add: false });
    this.spawnParticle({ x: e.body.pos.x, y: -8, vx: 0, vy: 0, life: 0.18, size: radius * 0.55, color: '#ffd9a0', type: 'glow', gravity: 0, drag: 0, add: true });
    const p = this.player;
    if (p && p.alive) {
      const dx = p.body.pos.x - e.body.pos.x;
      if (Math.abs(dx) < radius + p.radius && p.body.pos.y > -170) {
        const fall = clamp(1 - 0.5 * Math.abs(dx) / radius, 0.48, 1);
        this.damageActor(p, baseDmg * fall, {
          x: p.body.pos.x, y: p.body.pos.y, dir: { x: Math.sign(dx) || 1, y: -0.8 }, kb: 430 * fall,
          attacker: e, damageType: 'quake', poise: 58 * fall,
        });
        if (p.alive && fall > 0.78 && p.dashInvuln <= 0 && p.invuln <= 0 && p.down <= 0) this.knockdownActor(p, 0.72);
      }
    }
    for (const o of this.bodies.slice()) {
      if (!o || o.kind !== 'prop' || o.userData?.destroyed) continue;
      const dx = o.pos.x - e.body.pos.x;
      if (Math.abs(dx) < radius + o.boundsRadius() && o.pos.y > -220) {
        o.wake(); o.vel.y -= 160; o.vel.x += Math.sign(dx || 1) * 180;
        this.damageProp(o, baseDmg * 0.62, { attacker: e, silent: true });
      }
    }
  },
});
