// PHYSICIA — armes tenues : inertie, couple de contrôle, propulsion, auras d'enchantement.
import { Game, GRAVITY, FIXED_DT } from './game.js';
import { V, clamp, wrapAngle, angleDelta, TAU } from './physics.js';
import { HANDLINGS, ENCHANT_DEFS } from './data.js';

Object.assign(Game.prototype, {
  updateHeldControl(actor, dt) {
    const b = actor.heldBody;
    if (!b) return;
    const def = b.weapon || b.propDef;
    if (!def) return;
    const eff = this.actorForce(actor);
    const req = b.weapon ? def.liftReq : def.liftReq;
    if (eff < req) { this.dropHeld(actor, true); return; }
    const isWeapon = !!b.weapon;
    const h = isWeapon ? HANDLINGS[def.handling] : { alpha: 0.78, omega: 0.58 };
    let Jn;
    if (isWeapon) Jn = b.mass * Math.pow(def.length / 100, 2);
    else {
      const ext = b.shape === 'circle' ? b.r : Math.max(b.hw, b.hh);
      Jn = b.mass * Math.pow(ext * 2 / 100, 2) * 1.35;
    }
    const q = clamp(eff / (req * 1.8), 0.35, 1);
    const enchant = actor.isPlayer && isWeapon ? this.enchantForBody(b) : null;
    const accelMult = enchant === 'acceleration' ? 1.25 : 1;
    let control = 1;
    if (actor.stun > 0 || actor.down > 0 || actor.getup > 0) control *= 0.35;
    const strikeMult = actor.strikeIntent ? 1.18 : 1;
    let targetAngle;
    if (isWeapon) targetAngle = actor.aimAngle + (actor.aimOffset || 0);
    else {
      const sign = Math.cos(actor.aimAngle) >= 0 ? 0 : Math.PI;
      targetAngle = sign + clamp(wrapAngle(actor.aimAngle - sign), -0.9, 0.9) * 0.35;
    }
    // Couple de rotation : plus l'arme est lourde/inerte, plus alpha et omega sont limités.
    const jPow = Math.pow(Jn, 0.35);
    const omegaCap = h.omega * 48 * q * control * strikeMult * accelMult / (1 + jPow * 0.5);
    const alphaCap = h.alpha * 500 * q * control * accelMult / (1 + jPow * 0.9);
    const diff = wrapAngle(targetAngle - b.angle);
    const omegaDes = clamp(diff * 10.5, -omegaCap, omegaCap);
    const alpha = clamp((omegaDes - b.angVel) * 14, -alphaCap, alphaCap);
    if (!b.fixedRotation) b.angVel += alpha * dt;
    // Liaison de position : ressort amorti à capacité limitée (la masse se ressent).
    const gripLocal = isWeapon ? def.gripOffset : 0;
    const anchor = b.localToWorld(gripLocal, 0);
    const av = b.velocityAt(anchor.x, anchor.y);
    const errX = actor.hand.x - anchor.x, errY = actor.hand.y - anchor.y;
    const tvx = actor.body.vel.x, tvy = actor.body.vel.y;
    let ax = errX * 330 + (tvx - av.x) * 21;
    let ay = errY * 330 + (tvy - av.y) * 21 - GRAVITY * 0.10;
    const aMax = 620 + 3600 * q * control / (1 + Math.pow(Jn, 0.4) * 0.35);
    const amag = Math.hypot(ax, ay);
    if (amag > aMax) { ax = ax / amag * aMax; ay = ay / amag * aMax; }
    b.vel.x += ax * dt; b.vel.y += ay * dt;
    b.gravityFactor = 0.28; b.wake();
    // Si l'arme est arrachée / bloquée trop loin, elle finit par échapper des mains.
    const dist = Math.hypot(errX, errY);
    if (dist > 120) actor.heldStrain += dt; else actor.heldStrain = Math.max(0, actor.heldStrain - dt * 2);
    if ((dist > 170 && actor.heldStrain > 0.18) || actor.heldStrain > 0.7) {
      this.dropHeld(actor, true);
      if (actor.isPlayer) this.toast(`${def.name} vous échappe des mains !`, 'danger', 1500);
    }
  },

  updateHeldSpecials(actor, dt) {
    const p = this.player;
    if (!p) return;
    const b = p.heldBody, w = b && b.weapon;
    // ── Katana néon : bonus +25 % Vitesse si la lame bouge assez vite ──
    if (w && w.special === 'neon' && w.id === 'katana_neon') {
      const tip = b.localToWorld(w.length * 0.5, 0);
      const tv = b.velocityAt(tip.x, tip.y);
      const tipSpeed = Math.hypot(tv.x, tv.y);
      if (tipSpeed >= 180) p.neonTime = Math.min(0.12, p.neonTime + dt); else p.neonTime = Math.max(0, p.neonTime - dt * 3);
      if (p.neonTime >= 0.08) p.neonHold = 0.35;
      p.neonActive = p.neonHold > 0;
      if (p.neonHold > 0) {
        p.neonHold = Math.max(0, p.neonHold - dt);
        if (Math.random() < dt * 55) {
          this.spawnParticle({ x: tip.x, y: tip.y, vx: tv.x * 0.12 + (Math.random() - 0.5) * 50, vy: tv.y * 0.12 + (Math.random() - 0.5) * 50, life: 0.26, size: 3.2, color: Math.random() < 0.5 ? '#ff58da' : '#63f4ff', type: 'glow', gravity: -40, add: true });
        }
      }
    } else { p.neonActive = false; p.neonTime = 0; p.neonHold = 0; }
    // ── Épée propulsive : poussée autonome dans la direction de la lame ──
    const thrustingHeld = !!(w && w.special === 'propulsive' && w.id === 'epee_propulsive' && p.alive && p.down <= 0 && p.getup <= 0 && p.stun <= 0);
    if (thrustingHeld) {
      if (p.overheat > 0) { p.overheat = Math.max(0, p.overheat - dt); p.thrustHeat = Math.max(0, p.thrustHeat - 26 * dt); p.thrusting = false; }
      else if (this.input.primaryHeld && p.thrusting) {
        if (p.thrustHeat <= 0) { p.thrustHeat = Math.max(p.thrustHeat, 0.001); this.audio.play('thrust', 0.4); }
        p.thrustHeat += 26 * dt;
        if (p.thrustHeat >= 100) { p.thrustHeat = 100; p.overheat = 1.25; p.thrusting = false; this.audio.play('break_fail'); this.toast('Épée propulsive en surchauffe !', 'danger', 1400); this.burst(b.pos.x, b.pos.y, 14, { speed: 200, color: ['#ffb85c', '#ff6b4a'], life: 0.4 }); }
        else {
          const eff = this.playerEffective();
          const q = clamp(eff.force / (w.liftReq * 1.8), 0.35, 1);
          const dir = { x: Math.cos(p.aimAngle), y: Math.sin(p.aimAngle) };
          const maxThrustSpeed = 470 + 0.62 * eff.speed;
          const proj = b.vel.x * dir.x + b.vel.y * dir.y;
          if (proj < maxThrustSpeed) {
            const accel = 1150 * q * eff.thrustMult;
            b.vel.x += dir.x * accel * dt; b.vel.y += dir.y * accel * dt;
            // Une partie de la poussée est transmise au corps pour un ressenti immédiat.
            const pj = p.body.vel.x * dir.x + p.body.vel.y * dir.y;
            if (pj < maxThrustSpeed) { p.body.vel.x += dir.x * accel * 0.35 * dt; p.body.vel.y += dir.y * accel * 0.35 * dt; }
            if (Math.random() < dt * 50) this.spawnParticle({ x: b.localToWorld(-w.length * 0.5, 0).x, y: b.localToWorld(-w.length * 0.5, 0).y, vx: -dir.x * 260 + (Math.random() - 0.5) * 90, vy: -dir.y * 260 + (Math.random() - 0.5) * 90, life: 0.28, size: 4.2, color: Math.random() < 0.5 ? '#ffb85c' : '#fff1c4', type: 'glow', gravity: -30, add: true });
          }
        }
      } else {
        p.thrusting = false;
        if (p.overheat <= 0) p.thrustHeat = Math.max(0, p.thrustHeat - 20 * dt);
      }
    } else {
      p.thrusting = false; p.overheat = Math.max(0, p.overheat - dt);
      p.thrustHeat = Math.max(0, p.thrustHeat - 24 * dt);
    }
    // ── Magnétisme : rassemble les armes métalliques et enclumes autour du porteur ──
    if (w && this.enchantForBody(b) === 'magnetisme' && p.alive) {
      const eff = this.playerEffective();
      const origin = p.hand;
      let idx = 0;
      for (const o of this.bodies) {
        if (!o || o === b || o.heldBy || o.isStatic || o.ignoreActor === p) continue;
        if (o.kind !== 'weapon' && !(o.kind === 'prop' && o.propDef && o.propDef.material === 'iron')) continue;
        if (o.weapon && !o.weapon.metal) continue;
        if (this.liftReqOf(o) > eff.force * 1.05) continue;
        const dx = o.pos.x - origin.x, dy = o.pos.y - origin.y; const d = Math.hypot(dx, dy);
        if (d > 190 || d < 1) continue;
        const ang = Math.atan2(dy, dx) + dt * 0.6;
        const orbitR = 66 + (idx % 3) * 12; idx++;
        const tx = origin.x + Math.cos(ang) * orbitR, ty = origin.y + Math.sin(ang) * orbitR + 22;
        const ax = (tx - o.pos.x) * 12 - o.vel.x * 2.2, ay = (ty - o.pos.y) * 12 - o.vel.y * 2.2;
        const mag = Math.hypot(ax, ay) || 1, cap = 1500;
        o.wake();
        o.vel.x += Math.min(cap, Math.max(-cap, ax)) * dt; o.vel.y += Math.min(cap, Math.max(-cap, ay)) * dt;
        if (Math.random() < dt * 12) {
          this.spawnParticle({ x: o.pos.x + (Math.random() - 0.5) * 30, y: o.pos.y + (Math.random() - 0.5) * 30, vx: (origin.x - o.pos.x) * 1.2, vy: (origin.y - o.pos.y) * 1.2, life: 0.24, size: 2.4, color: '#c7a8ff', type: 'glow', gravity: 0, add: true });
        }
      }
    }
  },
});
