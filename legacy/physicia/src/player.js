// PHYSICIA — contrôle du joueur : déplacement, dash, saut, interactions (soulever / pousser / traîner).
import { Game, GRAVITY, FIXED_DT } from './game.js';
import { V, clamp, wrapAngle, angleDelta, approachAngle, TAU } from './physics.js';
import { WEAPON_BY_ID, PROP_DEFS, PROGRESSION, BONUS_DEFS } from './data.js';

function toward(cur, target, maxDelta) {
  if (Math.abs(target - cur) <= maxDelta) return target;
  return cur + Math.sign(target - cur) * maxDelta;
}

Object.assign(Game.prototype, {
  actorForce(actor) {
    if (actor && actor.isPlayer) return this.playerEffective().force;
    return actor ? actor.force : 0;
  },
  liftReqOf(b) { return b.weapon ? b.weapon.liftReq : (b.propDef ? b.propDef.liftReq : 99999); },
  pushReqOf(b) { return b.weapon ? b.weapon.pushReq : (b.propDef ? b.propDef.pushReq : 99999); },
  dragReqOf(b) { return b.weapon ? b.weapon.dragReq : (b.propDef ? b.propDef.dragReq : 99999); },
  bodyName(b) { return b.weapon ? b.weapon.name : (b.propDef ? b.propDef.name : 'Objet'); },

  updateActorHand(actor) {
    const p = actor.body.pos;
    if (actor.def && actor.def.dragon) {
      actor.gripReach = actor.size * 24;
      actor.gripUp = actor.size * 6.5 + actor.legs * 0.1;
    } else if (actor.isPlayer) {
      actor.gripReach = 5; actor.gripUp = 7;
    } else {
      actor.gripReach = 6 * actor.size; actor.gripUp = 6 * actor.size + actor.legs * 0.05;
    }
    actor.hand.x = p.x + actor.facing * actor.gripReach;
    actor.hand.y = p.y - actor.gripUp;
  },

  updatePlayerAim(dt, canAct) {
    const p = this.player, inp = this.input;
    const mode = inp.mode;
    if (!canAct) return;
    if (inp.touchMode === 'simplified' && mode === 'touch') {
      const e = this.enemy;
      const m = inp.move;
      let base;
      let oscAmp = 0.42, oscSpeed = 6.0;
      if (e && e.alive) {
        base = Math.atan2(e.body.pos.y - p.body.pos.y, e.body.pos.x - p.body.pos.x);
        const dist = Math.hypot(e.body.pos.x - p.body.pos.x, e.body.pos.y - p.body.pos.y);
        oscAmp = dist < 420 ? 1.08 : 0.32;
        const w = p.heldBody && p.heldBody.weapon ? p.heldBody.weapon : null;
        const heavySlow = w ? clamp(10 / (2 + Math.sqrt(w.mass) * 0.9), 0.32, 1.15) : 1;
        oscSpeed = 6.4 * heavySlow;
        if (p.heldBody && p.heldBody.weapon && (p.heldBody.weapon.special === 'propulsive' || p.heldBody.weapon.ranged)) {
          // Pour les armes à visée (fusils, épée propulsive), pas d'oscillation : on vise l'ennemi.
          oscAmp = 0.06;
        }
      } else {
        base = Math.abs(m.x) > 0.2 ? (m.x > 0 ? 0 : Math.PI) : (p.autoSwingAim ?? 0);
      }
      p.autoSwingT += dt;
      const moving = Math.abs(inp.move.x) > 0.2;
      const amp = moving ? oscAmp : oscAmp * 0.55;
      p.aimAngle = wrapAngle(base + Math.sin(p.autoSwingT * oscSpeed) * amp);
      p.autoSwingAim = base;
      p.facing = (this.enemy && this.enemy.alive && Math.cos(p.aimAngle) !== 0) ? (Math.cos(p.aimAngle) >= 0 ? 1 : -1) : (m.x !== 0 ? Math.sign(m.x) : p.facing);
      return;
    }
    if (mode === 'desktop') {
      if (inp.mouseActive) {
        const w = this.screenToWorld(inp.mouse.x, inp.mouse.y);
        p.aimAngle = Math.atan2(w.y - p.hand.y, w.x - p.hand.x);
      } else if (Math.abs(inp.move.x) > 0.2) {
        p.aimAngle = inp.move.x > 0 ? 0 : Math.PI;
      }
    } else {
      // Tactile avancé / direct : le stick droit oriente l'arme (ou la boule).
      const rs = inp.rightStick;
      if (inp.rightStickActive && Math.hypot(rs.x, rs.y) > 0.22) {
        p.aimAngle = Math.atan2(rs.y, rs.x);
      }
      // sinon on conserve la dernière orientation
    }
    if (Math.abs(Math.cos(p.aimAngle)) > 0.18) p.facing = Math.cos(p.aimAngle) >= 0 ? 1 : -1;
    else if (Math.abs(inp.move.x) > 0.25) p.facing = inp.move.x > 0 ? 1 : -1;
  },

  handlePlayerInput(dt) {
    const p = this.player, inp = this.input;
    if (!p) return;
    // Timers du joueur
    p.invuln = Math.max(0, p.invuln - dt); p.dashInvuln = Math.max(0, p.dashInvuln - dt);
    p.hitFlash = Math.max(0, p.hitFlash - dt); p.hurtSfxCd = Math.max(0, p.hurtSfxCd - dt);
    p.dashCd = Math.max(0, p.dashCd - dt); p.interactCd = Math.max(0, p.interactCd - dt);
    p.punchCd = Math.max(0, p.punchCd - dt); p.strikePulse = Math.max(0, p.strikePulse - dt);
    p.dodgeGlow = Math.max(0, p.dodgeGlow - dt);
    if (p.statPulse) for (const k of Object.keys(p.statPulse)) p.statPulse[k] = Math.max(0, p.statPulse[k] - dt * 1.8);
    // Bonus temporaire
    if (p.bonus && p.bonusTimer > 0) {
      p.bonusTimer -= dt;
      if (p.bonusTimer <= 0) {
        const bd = BONUS_DEFS[p.bonus];
        p.bonus = null; p.bonusTimer = 0;
        if (p.heldBody) {
          const req = this.liftReqOf(p.heldBody);
          if (this.playerEffective().force < req) { this.dropHeld(p, true); this.toast('Le bonus s’estompe : arme trop lourde, lâchée.', 'danger'); }
        }
        this.toast(`Bonus ${bd ? bd.short : ''} terminé.`, 'info', 1500);
      }
    }
    // États bloquants
    if (p.down > 0) {
      p.actionLabel = 'À terre';
      this.tickPrimitiveTimers(dt, false, false);
      inp.clearTransient();
      return;
    }
    if (p.getup > 0) {
      p.actionLabel = 'Relèvement';
      this.tickPrimitiveTimers(dt, false, false);
      inp.clearTransient();
      return;
    }
    const canAct = p.alive && p.stun <= 0;
    this.updatePlayerAim(dt, canAct);
    this.updateActorHand(p);
    // Gestion des entrées "primaires" (tir / frappe / capacité)
    this.processPrimaryInput(dt, canAct);

    if (canAct) {
      // Interactions
      if (inp.dragJust) this.handleDragInput();
      if (inp.actionTap) {
        if (p.pushing || p.dragging) { this.cancelPush(p); this.cancelDrag(p); }
        else if (p.heldBody) this.throwHeld(p);
        else this.interact(p);
      }
      if (inp.interactJust) this.interact(p);
      if (inp.throwJust && p.heldBody) this.throwHeld(p);
      // Saut / dash peuvent annuler poussée et traînée
      if (inp.jumpJust || inp.dashJust) { if (p.pushing) this.cancelPush(p); if (p.dragging) this.cancelDrag(p); }
      const eff = this.playerEffective();
      // Saut
      const grounded = p.body.onGround;
      if (inp.jumpJust && (grounded || p.coyote > 0)) {
        const w = p.heldBody && p.heldBody.weapon ? p.heldBody.weapon : null;
        const load = w ? w.mass / Math.max(1, eff.force * 2.6) : 0;
        const jumpV = (650 + Math.min(110, eff.speed * 0.11)) * clamp(1 - 0.15 * load, 0.8, 1);
        p.body.vel.y = -jumpV; p.coyote = 0; p.body.wake();
        this.audio.play('jump');
        this.burst(p.body.pos.x, 0, 5, { angle: -Math.PI / 2, spread: 1.8, speed: 90, life: 0.35, size: 3, color: '#d9c7ab', type: 'dust', gravity: 200 });
      }
      // Dash directionnel
      if (inp.dashJust && p.dashCd <= 0 && p.dashTimer <= 0) {
        const mv = inp.move; const mag = Math.hypot(mv.x, mv.y);
        let dir;
        if (mag > 0.28) dir = { x: mv.x / mag, y: mv.y / mag };
        else dir = { x: Math.cos(p.aimAngle), y: Math.sin(p.aimAngle) };
        if (!grounded && p.airDashUsed) {
          // pas de second dash aérien
        } else {
          let dashSpeed = (440 + 0.82 * eff.speed) * eff.dashMult * (p.neonActive ? 1.25 : 1);
          p.body.vel.x = dir.x * dashSpeed; p.body.vel.y = dir.y * dashSpeed;
          p.dashDir = dir; p.dashTimer = 0.15; p.dashCd = 0.56 - Math.min(0.16, eff.speed / 9000);
          p.dashInvuln = 0.17; p.dodgeGlow = 0.34;
          if (!grounded) p.airDashUsed = true;
          p.body.wake();
          this.audio.play('dash');
          this.spawnRing(p.body.pos.x, p.body.pos.y, 12, 54, 0.3, '#9fe8ff', 3);
          this.burst(p.body.pos.x, p.body.pos.y + 8, 8, { angle: Math.atan2(-dir.y, -dir.x), spread: 1.1, speed: 190, life: 0.32, size: 3, color: ['#9fe8ff', '#fff2cf'], gravity: 100, type: 'spark' });
          this.save.totals.dashes++;
          this.dashEffortCredit(eff, grounded);
        }
      }
      // Effort de dash (anti-farm : compte surtout près du danger)
      // Déplacement
      if (p.pushing) {
        this.updatePush(p, dt, inp.move.x, canAct);
      } else {
        if (p.dragging) this.updateDrag(p, dt, canAct);
        if (p.dashTimer > 0) {
          // inertie du dash : pas de contrôle au sol, légère correction aérienne
        } else {
          let runSpeed = 102 + 0.95 * eff.speed;
          if (p.neonHold > 0) runSpeed *= 1.25;
          if (p.heldBody) {
            const load = p.heldBody.mass / Math.max(1, eff.force * 2.4);
            runSpeed *= clamp(1 - 0.30 * load, 0.56, 1);
          }
          if (p.dragging) {
            const req = this.dragReqOf(p.dragging.body);
            runSpeed *= clamp(1 - (req / Math.max(1, eff.force)) * 0.42, 0.36, 1);
          }
          const dir = inp.move.x;
          const thrustingProp = !!(p.thrusting && p.heldBody && p.heldBody.weapon && p.heldBody.weapon.special === 'propulsive');
          if (p.body.onGround) {
            // L'épée propulsive domine le freinage au sol : sa poussée ne doit pas être annulée par le contrôle de marche.
            if (!thrustingProp) {
              const target = dir * runSpeed;
              const accel = (p.body.vel.x * target < 0 ? 4200 : 3300);
              p.body.vel.x = toward(p.body.vel.x, target, accel * dt);
            }
          } else {
            if (dir !== 0) {
              const accel = 1150 + eff.speed * 0.65;
              const before = p.body.vel.x;
              if (before * dir < runSpeed) {
                const after = before + dir * accel * dt;
                p.body.vel.x = dir > 0 ? Math.min(runSpeed, after) : Math.max(-runSpeed, after);
              }
            }
          }
        }
        // Facing libre quand aucune arme / pas de visée
        if (!p.heldBody && Math.abs(inp.move.x) > 0.25 && Math.abs(Math.cos(p.aimAngle)) <= 0.18) p.facing = inp.move.x > 0 ? 1 : -1;
      }
      p.actionLabel = p.pushing ? 'Pousse' : p.dragging ? 'Traîne' : 'Prêt';
    } else {
      // Étourdi : inertie, pas de contrôle
      if (p.pushing) this.cancelPush(p); if (p.dragging) this.cancelDrag(p);
      p.actionLabel = 'Étourdi';
    }
    // Coyote / atterrissage
    const groundedNow = p.body.onGround;
    if (groundedNow) { p.coyote = 0.09; p.airDashUsed = false; p.airTime = 0; }
    else { p.coyote = Math.max(0, p.coyote - dt); p.airTime += dt; }
    if (groundedNow && !p.wasGrounded) {
      const vy = p.landVy || 0;
      this.burst(p.body.pos.x, 0, vy > 500 ? 9 : 4, { angle: -Math.PI / 2, spread: 2.6, speed: 100, life: 0.42, size: 3.4, color: '#d6c4a8', type: 'dust', gravity: 160 });
      this.audio.play('land');
    }
    p.landVy = p.body.vel.y;
    p.wasGrounded = groundedNow;
    if (p.dashTimer > 0) p.dashTimer = Math.max(0, p.dashTimer - dt);
    inp.clearTransient();
  },

  dashEffortCredit(eff, grounded) {
    const p = this.player, e = this.enemy;
    let factor = 0.22;
    if (e && e.alive) {
      const d = Math.abs(e.body.pos.x - p.body.pos.x);
      factor = d < 160 ? 1.25 : d < 420 ? 0.85 : 0.35;
      if (!grounded) factor *= 1.25;
    }
    const credits = (2.2 + Math.min(4.5, eff.speed / 200)) * factor;
    this.awardEffort('speed', credits, { pulse: false });
  },

  interact(actor = this.player) {
    if (actor !== this.player || actor.interactCd > 0 || actor.down > 0 || actor.getup > 0) return;
    if (actor.pushing) { this.cancelPush(actor); return; }
    if (actor.dragging) { this.cancelDrag(actor); return; }
    const target = this.nearestInteractable(actor);
    if (actor.heldBody) {
      // Échange ou dépôt (touche E / appui long)
      if (target && target !== actor.heldBody) {
        const eff = this.actorForce(actor);
        if (eff >= this.liftReqOf(target)) {
          this.dropHeld(actor, true, true);
          this.pickupBody(actor, target);
        } else {
          this.dropHeld(actor);
          this.toastTooHeavy(target);
        }
      } else this.dropHeld(actor);
      actor.interactCd = 0.16;
      return;
    }
    if (!target) return;
    this.tryPickOrPush(actor, target);
  },

  toastTooHeavy(target) {
    const eff = this.playerEffective().force;
    this.audio.play('break_fail');
    this.toast(`${this.bodyName(target)} : Force ${this.liftReqOf(target)} pour soulever (vous : ${Math.floor(eff)}).`, 'danger', 1900);
  },

  tryPickOrPush(actor, target) {
    const eff = this.actorForce(actor);
    const req = this.liftReqOf(target), preq = this.pushReqOf(target);
    if (eff >= req) { this.pickupBody(actor, target); return; }
    if (eff >= preq) {
      this.beginPush(actor, target);
      if (actor.isPlayer) this.toast(`${this.bodyName(target)} trop lourd à soulever (Force ${req}) — poussée engagée.`, 'info', 1700);
      return;
    }
    if (actor.isPlayer) {
      this.audio.play('break_fail');
      this.toast(`${this.bodyName(target)} : Force ${req} pour soulever, ${preq} pour pousser.`, 'danger', 2000);
    }
  },

  handleDragInput() {
    const p = this.player;
    if (p.interactCd > 0 || p.down > 0 || p.getup > 0) return;
    if (p.dragging) { this.cancelDrag(p); return; }
    if (p.pushing) this.cancelPush(p);
    const target = this.nearestInteractable(p);
    if (!target) return;
    if (p.heldBody) this.dropHeld(p, true, true);
    this.beginDrag(p, target);
    p.interactCd = 0.16;
  },

  // API pour les boutons contextuels tactiles
  chipLift() { const t = this.nearestInteractable(this.player); if (t) this.tryPickOrPush(this.player, t); },
  chipPush() {
    const p = this.player; if (p.pushing) { this.cancelPush(p); return; }
    const t = this.nearestInteractable(p); if (!t) return;
    const eff = this.playerEffective().force, preq = this.pushReqOf(t);
    if (eff < preq) { this.toast(`Trop lourd à pousser : Force ${preq} requise.`, 'danger'); this.audio.play('break_fail'); return; }
    if (p.heldBody) this.dropHeld(p, true, true); this.cancelDrag(p); this.beginPush(p, t);
  },
  chipDrag() {
    const p = this.player; if (p.dragging) { this.cancelDrag(p); return; }
    if (!p.dragging && p.interactCd > 0) return;
    this.handleDragInput();
  },

  nearestInteractable(actor) {
    const hand = actor.hand;
    let best = null, bestD = 1e9;
    const reach = 96;
    for (const b of this.bodies) {
      if (!b || b === actor.heldBody) continue;
      if (b.kind !== 'weapon' && b.kind !== 'prop') continue;
      if (b.heldBy) continue;
      if (b.ignoreActor === actor && b.ignoreTimer > 0.05) continue;
      if (actor.dragging && actor.dragging.body === b) continue;
      if (actor.pushing && actor.pushing.body === b) continue;
      let d;
      if (b.shape === 'box') {
        const l = b.worldToLocal(hand.x, hand.y);
        const dx = l.x - clamp(l.x, -b.hw, b.hw), dy = l.y - clamp(l.y, -b.hh, b.hh);
        d = Math.hypot(dx, dy);
      } else {
        d = Math.max(0, Math.hypot(hand.x - b.pos.x, hand.y - b.pos.y) - b.r);
      }
      const ledger = Math.abs(b.pos.y - actor.body.pos.y);
      if (ledger > 240) continue;
      // Un objet tenu par le joueur ne doit pas bloquer la sélection d'un autre.
      if (d <= reach && d < bestD) { bestD = d; best = b; }
    }
    return best;
  },

  pickupBody(actor, b) {
    const eff = this.actorForce(actor), req = this.liftReqOf(b);
    if (eff < req) return false;
    if (actor.pushing) this.cancelPush(actor);
    if (actor.dragging) this.cancelDrag(actor);
    if (b.userData && b.userData.pedestal) this.makeBodyDynamic(b);
    if (b.isStatic) this.makeBodyDynamic(b);
    if (b.userData) {
      b.userData.thrown = false; b.userData.returning = false; b.userData.thrower = null; b.userData.throwTime = -99;
      b.userData.returnAt = 0; b.userData.axeReturn = false;
      if (b.userData.hitMap) b.userData.hitMap.clear();
      if (b.userData.hitCount) b.userData.hitCount.clear();
      if (b.userData.hitTimes) b.userData.hitTimes.clear();
    }
    this.attachHeld(actor, b);
    if (b.weapon && actor.isPlayer) this.markOwned(b.weapon.id);
    if (actor.isPlayer) {
      actor.autoPickupLock = null; actor.autoPickupBody = null;
      this.save.totals.lifts++;
      const relObj = clamp(req / Math.max(1, eff), 0.05, 1.3);
      this.awardEffort('force', 0.75 * Math.sqrt(Math.max(1, req)) * relObj, { pulse: false });
      this.audio.play('pickup');
      this.burst(b.pos.x, b.pos.y, 5, { speed: 120, life: 0.3, size: 2.5, color: '#ffe6b0', gravity: 200 });
    }
    return true;
  },

  beginPush(actor, b) {
    if (actor.heldBody) this.dropHeld(actor, true, true);
    this.cancelDrag(actor);
    b.wake();
    const side = Math.sign(actor.body.pos.x - b.pos.x) || -1;
    actor.pushing = { body: b, side, accum: 0, sfx: 0 };
    b.ignoreActor = actor; b.ignoreTimer = 0.12;
    if (b.userData) { b.userData.thrown = false; b.userData.lastThrower = null; }
    if (actor.isPlayer) this.save.totals.pushes++;
  },
  updatePush(actor, dt, mvX, canAct) {
    const p = actor.pushing; const b = p && p.body;
    if (!b || b.heldBy || !this.bodies.includes(b) || b.isStatic || !canAct) { this.cancelPush(actor); return; }
    const eff = this.actorForce(actor), req = this.pushReqOf(b);
    if (eff < req) { this.cancelPush(actor); return; }
    const dxA = actor.body.pos.x - b.pos.x;
    if (Math.abs(dxA) > 300) { this.cancelPush(actor); return; }
    // côté courant : le joueur ne traverse pas l'objet
    if (Math.abs(dxA) > 2) p.side = Math.sign(dxA);
    const ext = b.shape === 'circle' ? b.r : Math.abs(Math.cos(b.angle)) * b.hw + Math.abs(Math.sin(b.angle)) * b.hh;
    const contact = ext + actor.radius + 2;
    const targetX = b.pos.x + p.side * contact;
    const maxSpeed = (100 + 0.20 * eff) * Math.pow(clamp(eff / req, 0.55, 1.6), 0.5);
    const cap = 380;
    const want = mvX * Math.min(cap, maxSpeed);
    // Le corps accélère selon la poussée ; les gros blocs sont plus lents à mettre en branle.
    const accel = (b.mass > 120 ? 1250 : 2100);
    if (b.onGround || Math.abs(want) > 2) b.vel.x = toward(b.vel.x, want, accel * dt);
    else b.vel.x = toward(b.vel.x, 0, 600 * dt);
    b.wake();
    b.ignoreActor = actor; b.ignoreTimer = 0.2;
    // Le joueur reste collé au flanc de l'objet.
    actor.body.vel.x = b.vel.x + clamp((targetX - actor.body.pos.x) * 11, -240, 240);
    if (Math.abs(targetX - actor.body.pos.x) > 70) actor.body.pos.x = toward(actor.body.pos.x, targetX, 360 * dt);
    // Effort de Force (fonction de la difficulté relative de l'objet)
    p.accum = (p.accum || 0) + Math.abs(b.vel.x) * dt;
    if (p.accum > 84) {
      p.accum = 0;
      this.awardEffort('force', Math.sqrt(req) * clamp(req / Math.max(1, eff), 0.07, 1.25) * 0.55, { pulse: false });
    }
  },
  cancelPush(actor, silent = true) {
    if (!actor || !actor.pushing) return;
    const b = actor.pushing.body;
    if (b && b.ignoreActor === actor) { b.ignoreActor = null; b.ignoreTimer = 0; }
    actor.pushing = null;
  },

  beginDrag(actor, b) {
    if (b.isStatic || b.heldBy) return false;
    const eff = this.actorForce(actor), req = this.dragReqOf(b);
    if (eff < req) {
      if (actor.isPlayer) { this.audio.play('break_fail'); this.toast(`${this.bodyName(b)} : Force ${req} requise pour le traîner.`, 'danger', 1900); }
      return false;
    }
    if (b.userData && b.userData.pedestal) this.makeBodyDynamic(b);
    b.wake();
    actor.dragging = { body: b, accum: 0, side: Math.sign(actor.body.pos.x - b.pos.x) || -1 };
    b.ignoreActor = actor; b.ignoreTimer = 0.2;
    if (b.userData) { b.userData.thrown = false; b.userData.lastThrower = null; }
    if (actor.isPlayer) { this.save.totals.drags++; this.audio.play('pickup'); }
    return true;
  },
  updateDrag(actor, dt, canAct) {
    const d = actor.dragging; const b = d && d.body;
    if (!b || b.heldBy || !this.bodies.includes(b) || b.isStatic || !canAct) { this.cancelDrag(actor); return; }
    const eff = this.actorForce(actor), req = this.dragReqOf(b);
    if (eff < req) { this.cancelDrag(actor); return; }
    const px = actor.body.pos.x, py = actor.body.pos.y;
    const dx = b.pos.x - px, dy = b.pos.y - py; const dist = Math.hypot(dx, dy) || 1;
    const rope = 70 + Math.min(80, b.boundsRadius() * 0.5) + actor.radius * 0.5;
    if (dist > rope + 190) { this.cancelDrag(actor); return; }
    b.wake();
    b.ignoreActor = actor; b.ignoreTimer = 0.2;
    if (dist > rope) {
      const nx = dx / dist, ny = dy / dist, stretch = dist - rope;
      const maxAccel = 1450 * clamp(eff / req, 0.55, 2.2);
      let ax = nx * stretch * 34 - b.vel.x * 2.6;
      let ay = ny * Math.min(stretch * 16, 420);
      const amag = Math.hypot(ax, ay);
      if (amag > maxAccel) { ax = ax / amag * maxAccel; ay = ay / amag * maxAccel; }
      // Point d'attache : poignée / bas de l'objet pour créer une rotation naturelle Au sol.
      const anchor = b.weapon ? b.localToWorld(-b.hw * 0.72, 0) : (b.shape === 'box' ? b.localToWorld(-b.hw * 0.65, 0) : b.pos);
      b.applyImpulse(b.mass * ax * dt, b.mass * ay * dt, anchor.x, anchor.y);
    }
    d.accum = (d.accum || 0) + Math.abs(b.vel.x) * dt;
    if (d.accum > 95) {
      d.accum = 0;
      this.awardEffort('force', Math.sqrt(req) * clamp(req / Math.max(1, eff), 0.07, 1.25) * 0.5, { pulse: false });
    }
  },
  cancelDrag(actor, silent = false) {
    if (!actor || !actor.dragging) return;
    const b = actor.dragging.body;
    if (b && b.ignoreActor === actor) { b.ignoreActor = null; b.ignoreTimer = 0; }
    actor.dragging = null;
  },
});
