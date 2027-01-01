import * as THREE from '../vendor/three.module.min.js';
import { createThor, createMjolnir, animateCape } from './models.js';
import { clamp, lerp, damp, dampAngle, angleDiff, TAU, rand, easeOutQuad, easeOutCubic, easeInOut } from './utils.js';
import { surfaceHeight } from './world.js';
import { WATER_LEVEL, START, VILLAGE } from './config.js';

const _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _p = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
const normAngle = a => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };

const CD_MAX = { bolt: 1.6, sky: 5.5, slam: 3.8, overcharge: 11, slow: 13, teleport: 1.5, dash: 0.9, ult: 0 };

export class Player {
  constructor(game, x = START.x, z = START.z) {
    this.game = game;
    this.rig = createThor();
    this.group = this.rig.root;
    game.scene.add(this.group);
    this.hammerRig = createMjolnir();
    this.hammerMesh = this.hammerRig.group;
    this.rig.hammerMount.add(this.hammerMesh);
    this.auraLight = new THREE.PointLight('#7fd8ff', 0, 19, 1.8);
    this.auraLight.position.set(0, 1.7, 0);
    this.group.add(this.auraLight);

    this.radius = 0.55;
    this.camYaw = 1.52; this.camPitch = 0.34; this.camDist = 8.8; this.camZoom = 8.8;
    this.hp = 100; this.energy = 100; this.honor = 100; this.awakening = 0;
    this.transformed = false; this.transformT = 0; this.transformPow = 1; this.overchargeT = 0; this.slowT = 0; this.ultT = 0; this.ultTick = 0;
    this.charging = false; this.chargeP = 0;
    this.overchargeCharging = false; this.overchargeP = 0; this.overchargePow = 1;
    this.aimTarget = null;
    this.throwAiming = false; this.throwCharge = 0; this.aimZoom = 0;
    this.cd = { bolt: 0, sky: 0, slam: 0, overcharge: 0, slow: 0, teleport: 0, dash: 0 };
    this.action = null; this.combo = 0; this.comboT = 0;
    this.grounded = true; this.flying = false;
    this.invulnT = 0; this.hitStun = 0; this.dashT = 0; this.dashVX = 0; this.dashVZ = 0; this.dashDirX = 0; this.dashDirZ = 1;
    this.parryT = 0; this.parryCd = 0; this.parryBlocked = 0;
    this.stepT = 0; this.walkPhase = 0; this.animT = 0; this.fxAcc = 0; this.moveSpeed = 0;
    this.hammer = { state: 'held', pos: new THREE.Vector3(), vel: new THREE.Vector3(), target: null, hitSet: new Set(), bouncesLeft: 0, groundBounce: 0, travel: 0, timer: 0, autoReturn: 0, spin: 0 };
    this.deadT = 0;
    this.resetAt(x, z);
  }

  /* ------------------------------ getters ----------------------------- */
  get alive() { return this.hp > 0; }
  get unworthy() { return this.honor < 35; }
  get maxHp() { return 100 + 12 * this.skillRank('mobilite', 'guard'); }
  get maxEnergy() { return 100; }
  get hammerInHand() { return this.hammer.state === 'held' && !this.unworthy; }
  get forward() { return { x: Math.sin(this.yaw), z: Math.cos(this.yaw) }; }
  get camForward() { return { x: -Math.sin(this.camYaw), z: -Math.cos(this.camYaw) }; }
  skillRank(cat, id) { return this.game.skillRank(cat, id); }
  cdMax(name) {
    const r = this.skillRank.bind(this);
    switch (name) {
      case 'bolt': return (1.6 - 0.12 * r('foudre', 'sky')) * (this.overchargeT > 0 ? 0.65 : 1);
      case 'sky': return (5.5 - 0.45 * r('foudre', 'sky')) * (this.overchargeT > 0 ? 0.7 : 1);
      case 'slam': return 3.8;
      case 'overcharge': return 11;
      case 'slow': return 13 - 0.8 * r('mobilite', 'slow');
      case 'teleport': return CD_MAX.teleport;
      case 'dash': return 0.9 - 0.06 * r('mobilite', 'guard');
      default: return CD_MAX[name] || 1;
    }
  }
  cdRatio(name) { const m = this.cdMax(name); return m > 0 ? clamp(1 - this.cd[name] / m, 0, 1) : 1; }
  // called by game when honour changes
  get transformPowerMul() { return 1.35 + 0.65 * clamp(this.transformPow, 0, 1); }
  get damageMult() { return (1 + 0.18 * this.skillRank('marteau', 'power')) * (this.transformed ? this.transformPowerMul : 1); }
  get overchargeDamageMul() { return this.overchargeT > 0 ? 1.15 + 0.15 * clamp(this.overchargePow, 0, 1) : 1; }
  get overchargeHammerMul() { return this.overchargeT > 0 ? 1.07 + 0.08 * clamp(this.overchargePow, 0, 1) : 1; }
  get currentSpeed() { return Math.hypot(this.vx, this.vz); }

  resetAt(x, z) {
    this.x = x; this.z = z; this.y = surfaceHeight(x, z);
    this.vx = this.vy = this.vz = 0; this.yaw = Math.PI + 0.2;
    this.action = null; this.combo = 0; this.comboT = 0; this.charging = false; this.chargeP = 0;
    this.overchargeCharging = false; this.overchargeP = 0; this.overchargePow = 1;
    this.throwAiming = false; this.throwCharge = 0; this.aimZoom = 0;
    this.grounded = true; this.flying = false; this.invulnT = 1.2; this.hitStun = 0; this.dashT = 0; this.parryT = 0; this.parryCd = 0;
    this.transformed = false; this.transformT = 0; this.transformPow = 1; this.overchargeT = 0; this.slowT = 0; this.ultT = 0;
    this.aimTarget = null;
    this.deadT = 0;
    if (this.hammer.state !== 'held' && !this.unworthy) {
      this.game.scene.remove(this.hammerMesh); this.rig.hammerMount.add(this.hammerMesh);
      this.hammerMesh.position.set(0, 0, 0); this.hammerMesh.rotation.set(0, 0, 0);
      this.hammer.state = 'held';
    }
    this.syncGroup();
  }

  /* --------------------------- camera / base -------------------------- */
  updateCameraInput(dt) {
    const inp = this.game.input;
    const c = inp.consumeCamera();
    const sens = 1 - 0.32 * clamp(this.aimZoom, 0, 1);
    this.camYaw -= c.dx * 0.95 * sens;
    this.camPitch = clamp(this.camPitch + c.dy * 0.72 * sens, 0.06, 1.08);
    const k = inp.getCamKeys(dt);
    this.camYaw -= k.yaw; this.camPitch = clamp(this.camPitch + k.pitch, 0.06, 1.08);
    this.camZoom = clamp(this.camZoom + inp.consumeZoom(), 4.8, 14.5);
  }

  faceAim() { this.yaw = normAngle(this.camYaw + Math.PI); }
  updateAimTarget() {
    if (!this.throwAiming || !this.alive || this.unworthy || this.hammer.state !== 'held' || this.game.over) { this.aimTarget = null; return; }
    const cf = this.camForward;
    const range = 34 + 16 * this.throwCharge;
    this.aimTarget = this.game.findTargetInCone(this.x, this.z, cf.x, cf.z, range, 0.8 + 0.08 * this.throwCharge, true) || null;
  }
  syncGroup() {
    this.group.position.set(this.x, this.y, this.z);
    this.group.rotation.y = this.yaw;
  }

  /* ============================== UPDATE ============================== */
  update(dt, time) {
    const g = this.game, inp = g.input, r = this.rig;
    this.updateCameraInput(dt);
    this.aimZoom = damp(this.aimZoom, this.throwAiming ? 1 : 0, 11, dt);
    // cooldowns & timers
    for (const k in this.cd) this.cd[k] = Math.max(0, this.cd[k] - dt);
    this.comboT -= dt; if (this.comboT <= 0) this.combo = 0;
    this.invulnT = Math.max(0, this.invulnT - dt); this.hitStun = Math.max(0, this.hitStun - dt);
    this.parryCd = Math.max(0, this.parryCd - dt); this.parryT = Math.max(0, this.parryT - dt);
    if (this.transformed) { this.transformT -= dt; if (this.transformT <= 0) this.endTransform(false); }
    if (this.overchargeT > 0) { this.overchargeT -= dt; if (this.overchargeT <= 0) { this.overchargeT = 0; g.say('La surcharge retombe.'); } }
    if (this.slowT > 0) this.slowT = Math.max(0, this.slowT - dt);
    if (this.ultT > 0) {
      this.ultT -= dt; this.ultTick -= dt;
      if (this.ultTick <= 0) { this.ultTick = 0.36; this.ultimateStrike(); }
      if (this.ultT <= 0) { this.ultT = 0; g.say('La tempête s’apaise.'); }
    }
    if (this.chargeP > 0 && !this.charging) this.chargeP = 0;
    if (this.overchargeP > 0 && !this.overchargeCharging) this.overchargeP = 0;

    // Mjölnir : maintenir pour viser comme en FPS et charger le lancer ; relâcher pour lancer.
    if (this.throwAiming) {
      if (!this.alive || this.unworthy || this.hammer.state !== 'held') { this.cancelThrowAim(); }
      else {
        this.throwCharge = Math.min(1, this.throwCharge + dt / 1.25);
        this.faceAim();
        this.fxAcc += dt;
      }
    }
    this.updateAimTarget();

    // movement intent
    const mv = inp.getMove();
    const fx = -Math.sin(this.camYaw), fz = -Math.cos(this.camYaw);
    const rx = Math.cos(this.camYaw), rz = -Math.sin(this.camYaw);
    let ix = fx * mv.y + rx * mv.x, iz = fz * mv.y + rz * mv.x;
    const il = Math.hypot(ix, iz); if (il > 1) { ix /= il; iz /= il; }
    const hasInput = il > 0.08;

    // charging awakening (hold X)
    if (this.charging) {
      this.chargeP = Math.min(1, this.chargeP + dt / 1.15);
      this.fxAcc += dt;
      if (this.chargeP >= 1) this.releaseCharge(true);
    }
    if (this.overchargeCharging) {
      this.overchargeP = Math.min(1, this.overchargeP + dt / 1.1);
      this.fxAcc += dt;
      if (this.overchargeP >= 1) this.releaseOverchargeCharge(true);
    }

    // action progression
    if (this.action) {
      const a = this.action;
      const rate = (a.type === 'light' && this.transformed ? 1.22 : 1) * (a.type === 'light' && this.overchargeT > 0 ? 1.08 : 1);
      a.t += dt * rate;
      if (!a.didHit && a.t >= a.hitT) { a.didHit = true; this.resolveAction(a); }
      if (a.t >= a.dur) this.action = null;
    }

    // dash
    if (this.dashT > 0) {
      this.dashT -= dt;
      this.vx = this.dashDirX * 25; this.vz = this.dashDirZ * 25;
      if (Math.random() < dt * 50) g.fx.trail({ x: this.x, y: this.y + 1.1, z: this.z }, '#9fe6ff', 1, 0.7);
    }

    // horizontal movement
    const sprint = inp.keys.has('ShiftLeft') || inp.keys.has('Shift') || inp.keys.has('ShiftRight');
    let maxSp = 7.0;
    if (sprint) maxSp = 10.2;
    if (this.transformed) maxSp *= 1.06;
    if (this.flying) maxSp = 11.2 * (1 + 0.18 * this.skillRank('mobilite', 'flight'));
    const inWater = !this.flying && this.y < WATER_LEVEL - 0.18;
    if (inWater) maxSp *= 0.6;
    if (this.action) {
      if (this.action.type === 'slam') maxSp = 0;
      else if (this.action.type === 'heavy') maxSp *= 0.25;
      else if (this.action.type === 'light') maxSp *= 0.5;
      else if (this.action.type === 'throw') maxSp *= 0.65;
    }
    if (this.charging || this.overchargeCharging) maxSp *= 0.4;
    if (this.throwAiming) maxSp *= 0.55;
    if (this.hitStun > 0) maxSp = 0;
    if (this.dashT > 0) { /* dash overrides */ }
    else if (this.hitStun > 0) { const k = Math.exp(-4 * dt); this.vx *= k; this.vz *= k; }
    else {
      const lambda = this.grounded || this.flying ? 12 : 3.4;
      this.vx = damp(this.vx, ix * maxSp, lambda, dt);
      this.vz = damp(this.vz, iz * maxSp, lambda, dt);
    }
    // facing
    if (this.dashT <= 0 && !this.action && this.hitStun <= 0 && hasInput && !this.charging && !this.overchargeCharging && !this.throwAiming) {
      this.yaw = dampAngle(this.yaw, Math.atan2(ix, iz), 12, dt);
    } else if (this.charging || this.overchargeCharging || this.throwAiming) {
      this.yaw = dampAngle(this.yaw, normAngle(this.camYaw + Math.PI), 8, dt);
    }

    // vertical / jump / flight
    const ascend = inp.keys.has('Space') || g.inputAscend;
    const descend = inp.keys.has('ShiftLeft') || inp.keys.has('KeyC') && false || inp.keys.has('Shift');
    if (this.flying) {
      const fl = this.skillRank('mobilite', 'flight');
      let targetVy = 0;
      if (ascend) targetVy = 6.2 * (1 + 0.08 * fl);
      else if (descend) targetVy = -7.0;
      this.vy = damp(this.vy, targetVy, 6, dt);
      this.energy = Math.max(0, this.energy - dt * 5.2 * (1 - 0.15 * fl) * (this.transformed ? 0.5 : 1));
      if (this.energy <= 0) { this.flying = false; g.say('Énergie épuisée — la chute commence.'); }
      this.y = Math.min(46, this.y + this.vy * dt);
      if (Math.random() < dt * 22) g.fx.trail({ x: this.x + rand(-0.4, 0.4), y: this.y + 0.6, z: this.z + rand(-0.4, 0.4) }, this.transformed ? '#bfe9ff' : '#9fb6c4', 1, 0.45);
    } else if (this.grounded) {
      if (hasInput || inWater) {
        const gh = surfaceHeight(this.x, this.z);
        if (gh > this.y + 1.15) { /* wall-ish: blocked by ground snapping below */ }
        this.y = damp(this.y, gh, 24, dt);
      }
    } else {
      this.vy -= 25 * dt;
      this.y += this.vy * dt;
    }

    // integrate horizontal
    const prevX = this.x, prevZ = this.z;
    this.x += this.vx * dt; this.z += this.vz * dt;
    // static world collision
    const [nx, nz] = g.world.resolveCircle(this.x, this.z, this.radius);
    if (Math.hypot(nx - this.x, nz - this.z) > 0.001 && this.flying) { /* allow flying over low colliders */ }
    if (!this.flying || this.y < surfaceHeight(this.x, this.z) + 2.0) { this.x = nx; this.z = nz; }
    g.applyBarriers(this);

    // ground resolution
    const ground = surfaceHeight(this.x, this.z);
    if (this.flying) {
      if (this.y <= ground + 0.02) { this.y = ground; this.vy = 0; this.flying = false; this.grounded = true; g.fx.dustBurst({ x: this.x, y: this.y, z: this.z }, 5); }
    } else if (this.grounded) {
      if (this.y - ground > 0.55 || ground - this.y > 2.2) { this.grounded = false; this.vy = 0; }
      else if (Math.abs(ground - this.y) < 0.9) this.y = ground;
    } else {
      if (this.y <= ground) {
        const impactV = this.vy;
        this.y = ground; this.vy = 0; this.grounded = true;
        if (impactV < -8) { g.fx.dustBurst({ x: this.x, y: this.y, z: this.z }, 8); g.addShake(clamp(-impactV / 60, 0.1, 0.4)); g.audio.step(); }
      }
    }
    // sprint & step dust / sound
    const hSpeed = Math.hypot(this.vx, this.vz);
    this.moveSpeed = hSpeed;
    if (this.grounded && !this.flying && hSpeed > 1.2) {
      this.stepT -= dt * (0.9 + hSpeed / 7);
      if (this.stepT <= 0) {
        this.stepT = 0.42;
        g.audio.step(inWater);
        if (inWater) { g.fx.dustBurst({ x: this.x, y: WATER_LEVEL, z: this.z }, 3, { color: '#cfe4e2', speed: 1.6, size: 0.5, life: 0.5 }); }
        else if (sprint) g.fx.dustBurst({ x: this.x, y: this.y + 0.05, z: this.z - 0.2 }, 1, { size: 0.5, life: 0.5, speed: 0.8, radius: 0.2 });
      }
    }
    // water splash on entry
    if (inWater && prevX && !this._wasInWater && this.vy < -3) { g.audio.splash(); g.fx.dustBurst({ x: this.x, y: WATER_LEVEL, z: this.z }, 10, { color: '#d5e9e7', speed: 3.2, size: 0.7 }); }
    this._wasInWater = inWater;

    // animations
    this.animT += dt;
    this.animate(dt, time, hSpeed);
    this.updateHammer(dt, time);
    this.ambientFx(dt, time);
    this.syncGroup();
    // glows
    const chargeAmt = this.charging ? this.chargeP : this.overchargeP;
    const auraOn = this.transformed || this.overchargeT > 0 || this.ultT > 0 || this.charging || this.overchargeCharging;
    this.auraLight.intensity = damp(this.auraLight.intensity, this.ultT > 0 ? 26 : this.transformed ? 10 + 8 * this.transformPow : this.overchargeT > 0 ? 8 : (this.charging || this.overchargeCharging) ? 4 + chargeAmt * 8 : 0, 8, dt);
    this.auraLight.color.set(this.ultT > 0 ? '#ffe2a0' : this.transformed ? '#7fd8ff' : '#a5e8ff');
    this.hammerRig.glowMat.emissiveIntensity = this.transformed || this.ultT > 0 ? 3.2 : 1.4 + 0.3 * Math.sin(time * 3);
    this.hammerRig.glowMat.emissive.set(this.transformed || this.ultT > 0 ? '#e6f8ff' : '#66d6ff');
    if (auraOn && Math.random() < 0.6) this.auraLight.intensity *= 0.9 + Math.random() * 0.2;
    g.audio.charging = this.charging || this.overchargeCharging; g.audio.chargeP = chargeAmt;
  }

  updateIdle(dt, time) {
    this.animT += dt;
    this.animate(dt, time, 0);
    this.y = surfaceHeight(this.x, this.z);
    this.syncGroup();
  }

  /* ============================ ANIMATION ============================= */
  animate(dt, time, hSpeed) {
    const r = this.rig;
    const flying = this.flying, grounded = this.grounded;
    // reset pose — body stays at -1.08 inside the waist-pivot tilt group so the boots rest at root height
    const bodyBaseY = r.bodyBaseY ?? -1.08;
    r.tilt.rotation.set(0, 0, 0);
    r.body.position.set(0, bodyBaseY, 0); r.body.rotation.set(0, 0, 0);
    r.head.rotation.set(0, 0, 0);
    for (const k of ['armL', 'armR', 'elbowL', 'elbowR', 'legL', 'legR', 'kneeL', 'kneeR']) r[k].rotation.set(0, 0, 0);
    r.body.position.y = bodyBaseY + Math.sin(time * 1.7) * 0.012;

    const moving = grounded && hSpeed > 0.5;
    this.walkPhase += dt * (moving ? 4.2 + hSpeed * 1.05 : 0);
    const amp = moving ? clamp(hSpeed / 7, 0.4, 1.25) : 0;
    const s = Math.sin(this.walkPhase), c = Math.cos(this.walkPhase);

    if (flying) {
      r.tilt.rotation.x = 0.38 + clamp(this.vy * 0.02, -0.16, 0.16);
      r.legL.rotation.x = 0.15 + Math.sin(time * 3.2) * 0.06; r.legR.rotation.x = -0.12 - Math.sin(time * 3.2) * 0.05;
      r.kneeL.rotation.x = 0.25; r.kneeR.rotation.x = 0.45;
      r.armL.rotation.x = -0.45; r.armR.rotation.x = -0.35; r.armL.rotation.z = -0.45; r.armR.rotation.z = 0.4;
      r.elbowL.rotation.x = -0.3; r.elbowR.rotation.x = -0.25;
    } else if (!grounded) {
      const k = clamp(this.vy * 0.035, -0.3, 0.3);
      r.body.rotation.x = 0.08 - k * 0.5;
      r.legL.rotation.x = -0.5 - k; r.kneeL.rotation.x = 0.8; r.legR.rotation.x = 0.28; r.kneeR.rotation.x = 0.5;
      r.armL.rotation.x = -0.35; r.armL.rotation.z = -0.65; r.armR.rotation.x = -0.4; r.armR.rotation.z = 0.65;
      r.elbowL.rotation.x = -0.35; r.elbowR.rotation.x = -0.35;
    } else {
      r.legL.rotation.x = s * 0.72 * amp; r.legR.rotation.x = -s * 0.72 * amp;
      r.kneeL.rotation.x = Math.max(0, -c) * 1.05 * amp; r.kneeR.rotation.x = Math.max(0, c) * 1.05 * amp;
      r.body.position.y += Math.abs(Math.sin(this.walkPhase)) * 0.055 * amp;
      r.body.rotation.x = 0.085 * amp; r.body.rotation.y = s * 0.085 * amp;
      r.armL.rotation.x = -s * 0.58 * amp; r.armR.rotation.x = s * 0.42 * amp;
      r.armL.rotation.z = -0.07 - 0.03 * amp; r.armR.rotation.z = 0.08 + 0.03 * amp;
      r.elbowL.rotation.x = -0.1 - 0.24 * amp; r.elbowR.rotation.x = -0.14 - 0.32 * amp;
      r.head.rotation.x = -0.03 * amp;
    }

    // parry pose
    if (this.parryT > 0) {
      r.armR.rotation.x = -1.65; r.armR.rotation.z = 0.5; r.elbowR.rotation.x = -1.05;
      r.armL.rotation.x = -1.35; r.armL.rotation.z = -0.25; r.elbowL.rotation.x = -1.0;
      r.body.rotation.y = 0.25; r.body.position.y -= 0.06;
      r.legL.rotation.x = -0.25; r.legR.rotation.x = 0.28; r.kneeL.rotation.x = 0.35; r.kneeR.rotation.x = 0.3;
    }
    // charging pose
    if (this.charging || this.overchargeCharging) {
      const cp = this.charging ? this.chargeP : this.overchargeP;
      const sh = Math.sin(time * 38) * 0.035 * cp;
      r.body.position.y = bodyBaseY - 0.12; r.body.rotation.x = -0.08 + sh;
      r.armR.rotation.x = -2.35 + sh; r.armR.rotation.z = 0.45; r.armL.rotation.x = -2.05 - sh; r.armL.rotation.z = -0.5;
      r.elbowR.rotation.x = -0.5; r.elbowL.rotation.x = -0.65;
      r.legL.rotation.x = -0.3; r.legR.rotation.x = 0.32; r.kneeL.rotation.x = 0.5; r.kneeR.rotation.x = 0.48;
      r.head.rotation.x = -0.25;
    }
    // action overrides
    const a = this.action;
    if (a) {
      const p = clamp(a.t / a.dur, 0, 1), ph = clamp(a.hitT / a.dur, 0.05, 0.95);
      const followP = clamp((p - ph) / (1 - ph), 0, 1);
      let sw;
      if (p < ph) { const k = p / ph; sw = k < 0.5 ? lerp(0, 1, easeOutQuad(k / 0.5)) : lerp(1, -1, easeOutCubic((k - 0.5) / 0.5)); }
      else sw = lerp(-1, -0.55, easeOutQuad(followP));
      if (a.type === 'light') {
        const R = a.combo === 2 ? -1 : 1;
        if (a.combo === 3) {
          r.armR.rotation.x = -1.15 - 1.35 * sw; r.armL.rotation.x = -1.15 - 1.25 * sw;
          r.armR.rotation.z = 0.2; r.armL.rotation.z = -0.2; r.elbowR.rotation.x = -0.5 * Math.max(0, sw); r.elbowL.rotation.x = -0.45 * Math.max(0, sw);
          r.body.rotation.x = 0.1 - 0.32 * sw; r.body.position.y = bodyBaseY + 0.04 + 0.06 * Math.max(0, sw);
          r.legL.rotation.x = -0.25; r.legR.rotation.x = 0.25; r.kneeL.rotation.x = 0.25; r.kneeR.rotation.x = 0.25;
        } else {
          r.armR.rotation.x = -1.32 - 0.12 * Math.max(0, sw); r.armR.rotation.z = 0.32; r.armR.rotation.y = R * sw * 1.05;
          r.elbowR.rotation.x = -0.3 - 0.25 * Math.max(0, sw);
          r.armL.rotation.x = -0.55; r.armL.rotation.z = -0.45; r.elbowL.rotation.x = -0.7;
          r.body.rotation.y = R * sw * 0.42; r.body.rotation.x = 0.1;
          r.legL.rotation.x = -0.2; r.legR.rotation.x = 0.25; r.kneeL.rotation.x = 0.22; r.kneeR.rotation.x = 0.2;
        }
      } else if (a.type === 'heavy') {
        r.armR.rotation.x = -1.1 - 1.45 * sw; r.armL.rotation.x = -1.1 - 1.3 * sw;
        r.armR.rotation.z = 0.18; r.armL.rotation.z = -0.18;
        r.elbowR.rotation.x = -0.55 * Math.max(0, sw); r.elbowL.rotation.x = -0.5 * Math.max(0, sw);
        r.body.rotation.x = 0.2 - 0.55 * sw; r.body.position.y = bodyBaseY + 0.03 + 0.09 * Math.max(0, sw);
        r.legL.rotation.x = -0.3; r.legR.rotation.x = 0.3; r.kneeL.rotation.x = 0.35; r.kneeR.rotation.x = 0.3;
      } else if (a.type === 'slam') {
        r.armR.rotation.x = -1.0 - 1.6 * sw; r.armL.rotation.x = -1.0 - 1.45 * sw;
        r.armR.rotation.z = 0.22; r.armL.rotation.z = -0.22; r.elbowR.rotation.x = -0.5 * Math.max(0, sw); r.elbowL.rotation.x = -0.45 * Math.max(0, sw);
        r.body.rotation.x = 0.3 - 0.62 * sw; r.body.position.y = bodyBaseY + 0.42 * Math.max(0, sw);
        r.legL.rotation.x = -0.55 * Math.max(0, sw); r.legR.rotation.x = 0.4 * Math.max(0, sw); r.kneeL.rotation.x = 0.85 * Math.max(0, sw); r.kneeR.rotation.x = 0.7 * Math.max(0, sw);
      } else if (a.type === 'throw') {
        r.armR.rotation.x = -1.1 - 1.25 * sw; r.armR.rotation.z = 0.25; r.elbowR.rotation.x = -0.55 * Math.max(0, sw);
        r.armL.rotation.x = -0.7; r.armL.rotation.z = -0.35; r.elbowL.rotation.x = -0.6;
        r.body.rotation.y = sw * 0.45; r.body.rotation.x = 0.12 - 0.15 * sw;
        r.legL.rotation.x = -0.3; r.legR.rotation.x = 0.35; r.kneeL.rotation.x = 0.3; r.kneeR.rotation.x = 0.25;
      }
    }
    // visée Mjölnir : bras armé, corps tourné vers la cible
    if (this.throwAiming && !a) {
      const cp = this.throwCharge, sh = Math.sin(time * 36) * 0.03 * cp;
      r.body.rotation.y = 0.34 + 0.18 * cp; r.body.rotation.x = 0.06 - 0.05 * cp;
      r.armR.rotation.x = -1.65 - 0.55 * cp + sh; r.armR.rotation.z = 0.34; r.armR.rotation.y = 0.12;
      r.elbowR.rotation.x = -0.75 - 0.25 * cp;
      r.armL.rotation.x = -0.72; r.armL.rotation.z = -0.42; r.elbowL.rotation.x = -0.55;
      r.legL.rotation.x = -0.26; r.legR.rotation.x = 0.3; r.kneeL.rotation.x = 0.32; r.kneeR.rotation.x = 0.28;
      r.head.rotation.x = -0.04;
    }
    // passive aura poses
    if (!a && !this.charging && !this.overchargeCharging && !this.parryT && !flying) {
      if (this.transformed || this.ultT > 0) {
        const t = this.ultT > 0 ? 1 : 0.55;
        r.armR.rotation.z += 0.26 * t; r.armL.rotation.z -= 0.26 * t; r.head.rotation.x = -0.08 * t;
      }
    }
    animateCape(r, time, clamp(hSpeed / 11 + (flying ? 0.65 : 0) + (this.transformed ? 0.3 : 0) + (this.ultT > 0 ? 0.35 : 0), 0, 1.4), this.game.world.wind || 0.45);
  }

  /* ============================ HAMMER =============================== */
  attachHammer() {
    this.hammerMesh.position.set(0, 0, 0); this.hammerMesh.rotation.set(0, 0, 0);
    this.rig.hammerMount.add(this.hammerMesh); this.hammer.state = 'held';
  }
  detachHammer() {
    this.hammerMesh.getWorldPosition(_p);
    this.game.scene.add(this.hammerMesh);
    this.hammerMesh.position.copy(_p);
    this.hammer.pos.copy(_p);
    this.hammer.vel.set(0, 0, 0);
  }
  dropHammer() {
    this.cancelThrowAim();
    if (this.hammer.state === 'held') this.detachHammer();
    else if (this.hammer.state === 'flying' || this.hammer.state === 'returning') {
      this.game.scene.add(this.hammerMesh); this.hammer.pos.copy(this.hammerMesh.position);
    }
    const h = this.hammer; h.state = 'ground'; h.target = null; h.autoReturn = 0; h.vel.set(0, 0, 0);
    const gx = this.x + Math.cos(this.yaw) * 0.9, gz = this.z - Math.sin(this.yaw) * 0.9;
    h.pos.set(gx, surfaceHeight(gx, gz) + 0.32, gz); h.vel.set(0, 0, 0); h.bouncesLeft = 0;
    this.hammerMesh.position.copy(h.pos); this.hammerMesh.rotation.set(0.1, rand(TAU), Math.PI / 2);
  }
  restoreHammer() {
    const h = this.hammer; if (h.state !== 'ground') return;
    this.game.fx.bolt({ x: h.pos.x, y: h.pos.y + 50, z: h.pos.z }, { x: h.pos.x, y: h.pos.y, z: h.pos.z }, { color: '#cfeaff', life: 0.3, branches: 2, flash: 120 });
    h.state = 'returning'; h.target = null; h.hitSet.clear();
    h.pos.set(this.x + 2.2, this.y + 1.6, this.z + 1.8); this.hammerMesh.position.copy(h.pos);
    this.game.audio.thunder(0.5); this.game.fx.spark(h.pos, 16, { color: '#bfe9ff', speed: 6 });
  }
  startThrowAim() {
    const g = this.game, h = this.hammer;
    if (this.unworthy) { g.audio.fail(); g.say('Mjölnir reste sourd à vos appels.'); return; }
    if (h.state !== 'held') { this.recallHammer(); return; }
    if (this.throwAiming) return;
    if (this.action && this.action.type !== 'light') return;
    if (this.action && !this.action.didHit) return;
    if (this.parryT > 0) return;
    this.cancelCharges();
    this.throwAiming = true; this.throwCharge = 0;
    this.faceAim();
    g.audio.chargeStrike(0.12);
  }
  releaseThrowAim() {
    if (!this.throwAiming) return;
    const charge = this.throwCharge;
    this.throwAiming = false; this.throwCharge = 0;
    if (this.hammer.state === 'held') this.throwHammer(charge);
  }
  cancelThrowAim() {
    this.throwAiming = false; this.throwCharge = 0;
  }
  throwHammer(power = 0) {
    const g = this.game, h = this.hammer;
    if (this.unworthy) { g.audio.fail(); g.say('Mjölnir reste sourd à vos appels.'); return; }
    if (h.state !== 'held') { this.recallHammer(); return; }
    if (this.action && this.action.type !== 'light') return;
    if (this.action && !this.action.didHit) return;
    this.faceAim();
    const cp = clamp(power, 0, 1);
    const cf = this.camForward;
    const range = 34 + 16 * cp;
    const aim = (this.aimTarget && !this.aimTarget.dead) ? this.aimTarget : g.findTargetInCone(this.x, this.z, cf.x, cf.z, range, 0.8 + 0.08 * cp, true);
    const ox = this.x + cf.x * 0.8 + Math.cos(this.yaw) * 0.35, oy = this.y + 1.55, oz = this.z + cf.z * 0.8 - Math.sin(this.yaw) * 0.35;
    this.detachHammer();
    h.state = 'flying'; h.target = aim; h.hitSet.clear(); h.bouncesLeft = 1 + this.skillRank('marteau', 'bounce'); h.groundBounce = 0; h.travel = 0; h.timer = 0; h.autoReturn = 0; h.charge = cp;
    h.pos.set(ox, oy, oz); h.spin = 0;
    const speed = 37 + 23 * cp;
    if (aim) { _v.set(aim.x - ox, (aim.y + (aim.isBoss ? 2.8 : 1.25)) - oy, aim.z - oz).normalize(); }
    else { _v.set(cf.x, 0.05 + (0.16 + 0.06 * cp) * Math.max(0, this.camPitch - 0.3), cf.z).normalize(); }
    h.vel.copy(_v).multiplyScalar(speed);
    this.hammerMesh.position.copy(h.pos);
    this.action = { type: 'throw', t: 0, dur: 0.42, hitT: 99, didHit: true, hitSet: new Set(), combo: 0 };
    this.charging = false; this.chargeP = 0;
    g.audio.whoosh(); g.audio.chargeStrike(0.25 + 0.4 * cp);
    g.audio.zwhoosh && g.audio.zwhoosh();
    if (cp > 0.35) { g.fx.ringDust({ x: this.x, y: this.y + 0.2, z: this.z }, 1.0 + 1.4 * cp, '#bfe9ff', Math.round(4 + 6 * cp)); g.addShake(0.08 + 0.16 * cp); }
  }
  recallHammer() {
    const g = this.game, h = this.hammer;
    if (this.unworthy) { g.audio.fail(); return; }
    if (h.state !== 'flying' && h.state !== 'ground') return;
    const fromGround = h.state === 'ground';
    h.state = 'returning'; h.target = null; h.bouncesLeft = 0; h.autoReturn = 0; h._retT = 0;
    g.audio.whoosh();
    g.fx.ringDust({ x: h.pos.x, y: h.pos.y, z: h.pos.z }, fromGround ? 1.8 : 1.2, '#bfe9ff', 6);
    g.fx.spark(h.pos, fromGround ? 12 : 8, { color: '#bfe9ff', speed: 4 });
    if (fromGround) {
      g.fx.bolt({ x: h.pos.x, y: h.pos.y + 18, z: h.pos.z }, { x: h.pos.x, y: h.pos.y + 0.3, z: h.pos.z }, { color: '#bfe9ff', life: 0.2, branches: 1, flash: 60 });
      g.audio.thunder(0.25);
    }
  }
  updateHammer(dt, time) {
    const g = this.game, h = this.hammer;
    if (h.state === 'held') return;
    if (h.state === 'ground') {
      this.hammerMesh.position.y = h.pos.y + Math.sin(time * 2) * 0.04;
      if (!this.unworthy && Math.random() < dt * 6) g.fx.spark({ x: h.pos.x, y: h.pos.y + 0.15, z: h.pos.z }, 1, { color: '#8fe6ff', speed: 1.2, life: 0.5 });
      return;
    }
    const prev = _v2.copy(h.pos);
    if (h.state === 'flying') {
      h.timer += dt;
      // retarget if target died
      if (h.target && h.target.dead) h.target = null;
      if (h.target) {
        const ty = h.target.y + (h.target.isBoss ? 2.9 : 1.25);
        _v.set(h.target.x - h.pos.x, ty - h.pos.y, h.target.z - h.pos.z);
        const dist = _v.length();
        if (dist > 0.01) _v.multiplyScalar(42 / dist);
        h.vel.lerp(_v, 1 - Math.exp(-10 * dt));
      } else {
        h.vel.y -= 10.5 * dt;
        h.vel.multiplyScalar(Math.exp(-0.35 * dt));
      }
      h.pos.addScaledVector(h.vel, dt);
      h.travel += h.vel.length() * dt;
      h.spin += dt * 22;
      this.hammerMesh.position.copy(h.pos);
      this.hammerMesh.rotation.set(h.spin * 0.4, h.spin * 0.25, h.spin);
      if (Math.random() < dt * 60) g.fx.trail({ x: h.pos.x, y: h.pos.y, z: h.pos.z }, this.transformed ? '#e6f8ff' : '#8fe0ff', 1, 0.75);
      // enemy hits
      let hit = null;
      for (const e of g.enemies) {
        if (e.dead || h.hitSet.has(e)) continue;
        if (this._segHit(prev, h.pos, e.x, e.y + 1.35, e.z, e.radius + 0.95)) { hit = e; break; }
      }
      if (!hit && g.boss && g.boss.aggro && !g.boss.dead && !h.hitSet.has(g.boss)) {
        const b = g.boss;
        if (this._segHit(prev, h.pos, b.x, b.y + 2.8, b.z, b.radius + 1.25)) hit = b;
      }
      if (hit) {
        h.hitSet.add(hit);
        const chargeMul = 1 + 0.8 * clamp(h.charge || 0, 0, 1);
        const dmg = Math.round(30 * chargeMul * (1 + 0.12 * this.skillRank('marteau', 'bounce')) * (this.transformed ? this.transformPowerMul : 1) * this.overchargeHammerMul);
        const nx = hit.x - prev.x || 1, nz = hit.z - prev.z || 1, nl = Math.hypot(nx, nz) || 1;
        hit.takeDamage(dmg, { heavy: true, breakGuard: true, knock: 8, stagger: 0.6, fromX: h.pos.x, fromZ: h.pos.z, dirX: nx / nl, dirZ: nz / nl, color: '#ffe0a0', lightning: this.transformed, cls: hit.isBoss ? 'crit' : '', label: '' });
        this.addAwakening(5);
        g.fx.spark({ x: h.pos.x, y: h.pos.y, z: h.pos.z }, 16, { color: '#ffe0a0', speed: 8 });
        g.audio.impact(0.9); g.audio.clang(); g.addShake(hit.isBoss ? 0.35 : 0.2);
        // find next bounce target
        let next = null, best = 17;
        if (h.bouncesLeft > 0) {
          for (const e of g.enemies) {
            if (e.dead || h.hitSet.has(e)) continue;
            const d = Math.hypot(e.x - hit.x, e.z - hit.z); if (d < best) { best = d; next = e; }
          }
          if (!next && g.boss && g.boss.aggro && !g.boss.dead && !h.hitSet.has(g.boss)) {
            const d = Math.hypot(g.boss.x - hit.x, g.boss.z - hit.z); if (d < best + 6) next = g.boss;
          }
        }
        if (next) { h.target = next; h.bouncesLeft--; h.vel.multiplyScalar(0.92); }
        else { h.target = null; }
        if (h.bouncesLeft < 0) h.bouncesLeft = 0;
      }
      // ground collision: one last bounce, then Mjölnir stays planted until recalled by the player
      const gy = surfaceHeight(h.pos.x, h.pos.z) + 0.3;
      if (h.pos.y <= gy) {
        h.pos.y = gy;
        if (h.groundBounce < 1 && h.travel < 38 + 24 * (h.charge || 0)) {
          h.groundBounce++; h.vel.y = Math.abs(h.vel.y) * 0.45 + 4.5; h.vel.x *= 0.6; h.vel.z *= 0.6;
          g.fx.dustBurst({ x: h.pos.x, y: gy - 0.25, z: h.pos.z }, 7, { radius: 0.9, speed: 3 });
          g.fx.shockwave({ x: h.pos.x, y: gy - 0.3, z: h.pos.z }, 2.4, '#8fe6ff', { life: 0.35 });
          g.audio.impact(0.55);
        } else {
          h.state = 'ground'; h.target = null; h.vel.set(0, 0, 0);
          this.hammerMesh.position.copy(h.pos); this.hammerMesh.rotation.set(0.1, rand(TAU), Math.PI / 2);
          g.fx.dustBurst({ x: h.pos.x, y: gy - 0.25, z: h.pos.z }, 5, { radius: 0.7, speed: 2 });
          g.audio.impact(0.35);
        }
      }
      // No automatic return: Mjölnir lies where it lands or flies until C / RAPPEL is pressed again.
      if (h.timer > 2.6) { h.target = null; const k = Math.exp(-2.4 * dt); h.vel.x *= k; h.vel.z *= k; }
      if (h.state === 'flying' && h.timer > 12) {
        h.pos.y = surfaceHeight(h.pos.x, h.pos.z) + 0.3; h.vel.set(0, 0, 0); h.state = 'ground'; h.target = null;
        this.hammerMesh.position.copy(h.pos); this.hammerMesh.rotation.set(0.1, rand(TAU), Math.PI / 2);
      }
    } else if (h.state === 'returning') {
      const tx = this.x, ty = this.y + 1.45, tz = this.z;
      _v.set(tx - h.pos.x, ty - h.pos.y, tz - h.pos.z);
      const dist = _v.length();
      const sp = 26 + Math.min(22, h.travel * 0.2) + (h._retT || 0) * 16;
      h._retT = (h._retT || 0) + dt;
      if (dist < 1.35 || h._retT > 8) {
        h._retT = 0;
        this.attachHammer(); this.addAwakening(4);
        g.audio.catchSound(); g.fx.spark({ x: tx, y: ty, z: tz }, 12, { color: '#bfe9ff', speed: 5 });
        g.world.pushProps(this.x, this.z, 2.2, 2.2, 0.3);
      } else {
        _v.multiplyScalar(sp / dist);
        h.vel.lerp(_v, 1 - Math.exp(-11 * dt));
        h.pos.addScaledVector(h.vel, dt);
        h.spin += dt * 26;
        this.hammerMesh.position.copy(h.pos); this.hammerMesh.rotation.set(h.spin * 0.5, h.spin * 0.3, h.spin);
        if (Math.random() < dt * 55) g.fx.trail({ x: h.pos.x, y: h.pos.y, z: h.pos.z }, '#bfe9ff', 1, 0.65);
      }
    }
  }
  _segHit(a, b, cx, cy, cz, r) {
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
    const l2 = dx * dx + dy * dy + dz * dz || 1;
    const t = clamp(((cx - a.x) * dx + (cy - a.y) * dy + (cz - a.z) * dz) / l2, 0, 1);
    const px = a.x + dx * t, py = a.y + dy * t, pz = a.z + dz * t;
    return (px - cx) ** 2 + (py - cy) ** 2 + (pz - cz) ** 2 < r * r;
  }

  /* ============================ COMBAT =============================== */
  startAction(type, dur, hitT, combo = 0) {
    this.action = { type, t: 0, dur, hitT, didHit: false, hitSet: new Set(), combo };
    this.charging = false; this.chargeP = 0; this.overchargeCharging = false; this.overchargeP = 0; this.game.audio.charging = false;
    this.cancelThrowAim();
  }
  lightAttack() {
    if (this.unworthy && false) return;
    if (this.charging || this.overchargeCharging) this.cancelCharges();
    if (this.action) {
      if (this.action.type === 'light' && this.action.didHit && this.action.t < this.action.dur && this.combo < 3) { this.startLight(this.combo + 1); }
      return;
    }
    if (this.parryT > 0) return;
    const next = this.comboT > 0 && this.combo < 3 ? this.combo + 1 : 1;
    this.startLight(next);
  }
  startLight(combo) {
    this.faceAim();
    const dur = combo === 3 ? 0.56 : 0.42;
    const hitT = combo === 3 ? 0.2 : 0.12;
    this.combo = combo; this.comboT = 0.95;
    this.startAction('light', dur, hitT, combo);
    this.game.audio.whoosh();
    if (combo === 3) { this.vx += Math.sin(this.yaw) * 2.4; this.vz += Math.cos(this.yaw) * 2.4; }
  }
  heavyAttack() {
    if (this.action) return;
    if (this.parryT > 0) return;
    this.faceAim();
    this.startAction('heavy', 0.8, 0.38, 0);
    this.combo = 0; this.comboT = 0.6;
    this.vx += Math.sin(this.yaw) * 2.0; this.vz += Math.cos(this.yaw) * 2.0;
    this.game.audio.whoosh();
  }
  slamAttack() {
    const g = this.game;
    if (this.unworthy || this.hammer.state !== 'held') { g.audio.fail(); g.say(this.unworthy ? 'Sans Mjölnir, aucun tonnerre ne répond.' : 'Mjölnir doit être en main.'); return; }
    if (this.cd.slam > 0 || this.action) return;
    this.faceAim();
    this.cd.slam = this.cdMax('slam');
    this.startAction('slam', 0.68, 0.34, 0);
    this.vy = 6.4; this.grounded = false; this.flying = false;
    this.vx = Math.sin(this.yaw) * 8.5; this.vz = Math.cos(this.yaw) * 8.5;
    g.audio.whoosh();
  }
  resolveAction(a) {
    const g = this.game;
    if (a.type === 'slam') { this.resolveSlam(); return; }
    if (a.type === 'throw') return;
    const armed = this.hammerInHand;
    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
    const range = (armed ? 3.15 : 2.3) + (a.type === 'heavy' ? 0.35 : 0.25);
    let list = [];
    for (const e of g.enemies) {
      if (e.dead) continue;
      if (this._inArc(e.x, e.z, fx, fz, range + e.radius * 0.75, a.type === 'heavy' ? 1.0 : 1.15)) list.push(e);
    }
    const b = g.boss;
    if (b && b.aggro && !b.dead && this._inArc(b.x, b.z, fx, fz, range + b.radius * 0.8, 1.05)) list.push(b);
    let hitAny = false;
    for (const target of list) {
      if (target.isBoss) {
        const base = a.type === 'heavy' ? 52 : a.combo === 3 ? 40 : a.combo === 2 ? 26 : 22;
        const dmg = Math.round(base * (armed ? this.damageMult : (a.type === 'heavy' ? 0.55 : 0.42)));
        target.takeDamage(dmg, { heavy: a.type === 'heavy' || a.combo === 3, stagger: a.type === 'heavy' ? 0.7 : 0.15, color: armed ? '#ffe0a0' : '#ffd9b0', cls: 'crit', label: '' });
        g.fx.spark({ x: target.x + rand(-0.8, 0.8), y: target.y + 2.5, z: target.z + 1.0 }, a.type === 'heavy' ? 16 : 9, { color: '#ffe0a0', speed: 8 });
        hitAny = true;
      } else {
        const base = a.type === 'heavy' ? 46 : a.combo === 3 ? 36 : a.combo === 2 ? 24 : 20;
        const dmg = Math.round(base * (armed ? this.damageMult : (a.type === 'heavy' ? 0.55 : 0.42)));
        const res = target.takeDamage(dmg, {
          heavy: a.type === 'heavy' || a.combo === 3, breakGuard: a.type === 'heavy' || a.combo === 3,
          stagger: a.type === 'heavy' ? 0.9 : a.combo === 3 ? 0.7 : 0.18,
          launch: a.combo === 3 ? 5.4 : a.type === 'heavy' ? 3.4 : 0,
          knock: a.type === 'heavy' ? 10 : a.combo === 3 ? 9 : 4.5,
          fromX: this.x, fromZ: this.z, color: armed ? '#ffd48a' : '#ffe3c4', label: armed ? '' : 'Poing ',
        });
        if (!res.blocked) hitAny = true;
      }
      if (hitAny) g.audio.impact(a.type === 'heavy' || a.combo === 3 ? 1.15 : 0.7);
    }
    // shockwave after heavy with skill
    const af = this.skillRank('marteau', 'aftershock');
    if (a.type === 'heavy' && af > 0 && armed) {
      const px = this.x + fx * 2.2, pz = this.z + fz * 2.2, py = surfaceHeight(px, pz);
      const rad = 2.4 + 0.65 * af;
      g.fx.shockwave({ x: px, y: py, z: pz }, rad * 1.45, '#ffc57a', { life: 0.4 });
      g.fx.ringDust({ x: px, y: py, z: pz }, rad, '#b7a58d', 9);
      for (const e of g.enemies) { if (!e.dead && !list.includes(e) && Math.hypot(e.x - px, e.z - pz) < rad + e.radius) e.takeDamage(Math.round((11 + 5 * af) * this.damageMult), { knock: 5, stagger: 0.3, fromX: px, fromZ: pz, color: '#ffc57a' }); }
      const bb = g.boss; if (bb && bb.aggro && !bb.dead && !list.includes(bb) && Math.hypot(bb.x - px, bb.z - pz) < rad + 2) bb.takeDamage(Math.round((10 + 4 * af) * this.damageMult), { color: '#ffc57a', cls: 'crit' });
      g.world.pushProps(px, pz, rad, 6.5, 0.5); g.addShake(0.32); g.audio.impact(0.8);
    }
    // innocent NPCs can be hurt
    for (const n of g.npcs) {
      if (!n.alive) continue;
      if (this._inArc(n.x, n.z, fx, fz, (armed ? 2.6 : 1.9), 1.25)) {
        let already = false; for (const x of a.hitSet) if (x === n) already = true; if (already) continue; a.hitSet.add(n);
        const d = a.type === 'heavy' ? 22 : 10;
        n.takeDamage(d, this);
        g.fx.dmg({ x: n.x, y: n.y + 2.2, z: n.z }, 'INNOCENT !', 'innocent');
        g.changeHonor(-14, 'innocent');
        g.addShake(0.3);
      }
    }
    // hammer impact push on world props
    if (armed && hitAny) {
      g.world.pushProps(this.x + fx * 2, this.z + fz * 2, 2.6, a.type === 'heavy' ? 5 : 2.6, 0.4);
    }
  }
  _inArc(tx, tz, fx, fz, range, halfAngle) {
    const dx = tx - this.x, dz = tz - this.z, d = Math.hypot(dx, dz);
    if (d > range) return false;
    if (d < 1.9) return true;
    return (dx * fx + dz * fz) / d > Math.cos(halfAngle);
  }
  resolveSlam() {
    const g = this.game, fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
    const cx = this.x + fx * 2.1, cz = this.z + fz * 2.1;
    const sw = this.skillRank('marteau', 'shockwave');
    const radius = 6.2 * (1 + 0.15 * sw);
    const cy = surfaceHeight(cx, cz);
    g.fx.shockwave({ x: cx, y: cy, z: cz }, radius * 1.15, '#ffd27a', { life: 0.65 });
    g.fx.shockwave({ x: cx, y: cy, z: cz }, radius * 0.75, '#8fe6ff', { life: 0.5, delay: 0.08 });
    g.fx.ringDust({ x: cx, y: cy, z: cz }, radius * 0.85, '#c4b39a', 24);
    g.fx.crater({ x: cx, y: cy, z: cz }, 2.2);
    g.fx.column({ x: cx, y: cy, z: cz }, { height: 26, radius: 1.3, color: '#ffe0a0', life: 0.4 });
    g.fx.bolt({ x: cx + 2, y: cy + 55, z: cz - 1 }, { x: cx, y: cy + 0.2, z: cz }, { color: '#ffe5b5', life: 0.28, branches: 2, flash: 140 });
    const dmg = Math.round(36 * (1 + 0.15 * sw) * this.damageMult * 1.1);
    for (const e of g.enemies) { if (!e.dead && Math.hypot(e.x - cx, e.z - cz) < radius + e.radius) { e.takeDamage(dmg, { heavy: true, breakGuard: true, launch: 5.5, stagger: 1.0, knock: 11, fromX: cx, fromZ: cz, color: '#ffd27a' }); this.addAwakening(3); } }
    const b = g.boss;
    if (b && b.aggro && !b.dead && Math.hypot(b.x - cx, b.z - cz) < radius + b.radius) b.takeDamage(Math.round(dmg * 1.1), { heavy: true, stagger: 0.8, lightning: true, color: '#ffd27a', cls: 'crit' });
    g.world.pushProps(cx, cz, radius, 11, 0.55);
    g.addShake(0.75); g.audio.impact(1.5); g.audio.boom(); g.audio.thunder(0.55);
  }

  /* ============================ POWERS =============================== */
  requireWorthy(needEnergy = 0) {
    const g = this.game;
    if (this.unworthy) { g.audio.fail(); g.say('Indigne… Mjölnir ne répond plus. Re gagnez de l’honneur en aidant les innocents.'); if (Math.random() < 0.5) g.ui.toast('Honneur insuffisant — aidez les habitants', 'danger'); return false; }
    if (needEnergy > 0 && this.energy < needEnergy) { g.audio.fail(); g.say('Énergie insuffisante.'); return false; }
    return true;
  }
  addAwakening(n) {
    const rate = 1 + 0.25 * this.skillRank('foudre', 'ultimate');
    this.awakening = clamp(this.awakening + n * rate, 0, 100);
  }
  boltTargeting() {
    const cf = this.camForward;
    return this.game.findTargetInCone(this.x, this.z, cf.x, cf.z, 26, 0.85, true);
  }
  castBolt() {
    const g = this.game;
    if (this.cd.bolt > 0) return;
    if (!this.requireWorthy(12)) return;
    this.energy -= 12;
    this.cd.bolt = this.cdMax('bolt');
    const target = this.boltTargeting();
    g.audio.zap();
    const from = { x: this.x + Math.sin(this.yaw) * 0.5, y: this.y + 2.2, z: this.z + Math.cos(this.yaw) * 0.5 };
    const dmg = Math.round(27 * (1 + 0.15 * this.skillRank('foudre', 'sky')) * (this.transformed ? this.transformPowerMul : 1) * this.overchargeDamageMul);
    if (!target) {
      const cf = this.camForward, px = this.x + cf.x * 9, pz = this.z + cf.z * 9, py = surfaceHeight(px, pz);
      g.fx.bolt(from, { x: px, y: py + 0.2, z: pz }, { color: '#a9e4ff', life: 0.25, branches: 2, columnHeight: 22, columnRadius: 0.7, sparkCount: 12, flash: 90 });
      g.fx.shockwave({ x: px, y: py, z: pz }, 2.4, '#8fe6ff', { life: 0.35 });
      g.fx.spark({ x: px, y: py + 0.2, z: pz }, 12, { color: '#a9e4ff', speed: 6 });
      this.addAwakening(4);
      return;
    }
    const tp = { x: target.x, y: target.y + (target.isBoss ? 2.8 : 1.25), z: target.z };
    g.fx.bolt({ x: tp.x + rand(-2, 2), y: tp.y + 60, z: tp.z + rand(-2, 2) }, { x: tp.x, y: tp.y, z: tp.z }, { color: '#a9e4ff', life: 0.28, branches: 2, columnHeight: 60, columnRadius: 0.8, sparkCount: 14, flash: 120 });
    g.fx.bolt(from, tp, { color: '#d6f3ff', life: 0.2, column: false, sparks: false, flash: false });
    g.fx.spark(tp, 14, { color: '#a9e4ff', speed: 7 });
    g.audio.thunder(0.45);
    target.takeDamage(dmg, { lightning: true, heavy: false, stagger: 0.3, color: '#a9e4ff', cls: target.isBoss ? 'crit' : '', label: '', fromX: this.x, fromZ: this.z });
    this.addAwakening(7);
    g.addShake(0.18);
    // chain lightning: base 0 extra, +1 per rank (min 1 when overcharged)
    let chains = this.skillRank('foudre', 'chain') + (this.overchargeT > 0 ? 1 : 0);
    const hit = new Set([target]);
    for (let i = 0; i < chains; i++) {
      let next = null, bd = 11;
      const pool = [...g.enemies, ...(g.boss && g.boss.aggro && !g.boss.dead ? [g.boss] : [])];
      for (const e of pool) { if (e.dead || hit.has(e)) continue; const d = Math.hypot(e.x - target.x, e.z - target.z); if (d < bd) { bd = d; next = e; } }
      if (!next) break;
      hit.add(next);
      g.schedule(0.08 + i * 0.07, () => {
        if (next.dead) return;
        const np = { x: next.x, y: next.y + (next.isBoss ? 2.8 : 1.25), z: next.z };
        g.fx.bolt(tp, np, { color: '#c4efff', life: 0.22, branches: 1, columnHeight: 18, columnRadius: 0.55, sparkCount: 8, flash: 50 });
        next.takeDamage(Math.round(dmg * 0.72), { lightning: true, stagger: 0.2, color: '#a9e4ff', cls: next.isBoss ? 'crit' : '', fromX: tp.x, fromZ: tp.z });
        g.audio.zap(); this.addAwakening(3);
      });
    }
  }
  castSkyStrike() {
    const g = this.game;
    if (this.cd.sky > 0) return;
    if (!this.requireWorthy(24)) return;
    this.energy -= 24; this.cd.sky = this.cdMax('sky');
    const target = g.findTargetInCone(this.x, this.z, this.camForward.x, this.camForward.z, 38, 0.95, true);
    let px, pz;
    if (target) { px = target.x; pz = target.z; } else { const cf = this.camForward; px = this.x + cf.x * 12; pz = this.z + cf.z * 12; }
    const py = surfaceHeight(px, pz);
    const radius = 5.2 * (1 + 0.12 * this.skillRank('foudre', 'sky'));
    g.audio.thunder(0.85); g.audio.zap();
    g.fx.telegraph(px, py, pz, radius, 0.36, '#9fe6ff', () => {
      g.fx.bolt({ x: px + rand(-2, 2), y: py + 75, z: pz + rand(-2, 2) }, { x: px, y: py + 0.2, z: pz }, { color: '#c4efff', life: 0.34, branches: 3, columnHeight: 75, columnRadius: 1.4, sparkCount: 26, flash: 180 });
      g.fx.shockwave({ x: px, y: py, z: pz }, radius * 1.1, '#9fe6ff', { life: 0.55 });
      g.fx.crater({ x: px, y: py, z: pz }, 2.0); g.fx.ringDust({ x: px, y: py, z: pz }, radius * 0.7, '#c4b39a', 14);
      const dmg = Math.round(44 * (1 + 0.15 * this.skillRank('foudre', 'sky')) * (this.transformed ? this.transformPowerMul : 1) * this.overchargeDamageMul);
      for (const e of g.enemies) { if (!e.dead && Math.hypot(e.x - px, e.z - pz) < radius + e.radius) { e.takeDamage(dmg, { lightning: true, heavy: true, breakGuard: true, launch: 6, stagger: 1.1, knock: 9, fromX: px, fromZ: pz, color: '#9fe6ff' }); this.addAwakening(7); } }
      const b = g.boss; if (b && b.aggro && !b.dead && Math.hypot(b.x - px, b.z - pz) < radius + b.radius) b.takeDamage(Math.round(dmg * 1.15), { lightning: true, heavy: true, stagger: 0.9, color: '#9fe6ff', cls: 'crit' });
      g.world.pushProps(px, pz, radius, 8, 0.5); g.addShake(0.6); g.audio.impact(1.3);
    }, false);
    this.addAwakening(6);
  }
  startOverchargeCharge() {
    const g = this.game;
    if (!this.alive) return;
    if (this.overchargeCharging) return;
    if (this.cd.overcharge > 0) { g.audio.fail(); return; }
    if (this.overchargeT > 0) { g.say('La surcharge est déjà active.'); return; }
    const r = this.skillRank('foudre', 'overcharge');
    const cost = Math.max(8, 20 - 3 * r);
    if (!this.requireWorthy(cost)) return;
    if (this.charging) { this.charging = false; this.chargeP = 0; }
    if (this.action && this.action.type !== 'slam') this.action = null;
    this.overchargeCharging = true; this.overchargeP = 0; this.flying = false;
    g.audio.charging = true; g.audio.chargeStrike(0.1);
  }
  releaseOverchargeCharge(auto = false) {
    const g = this.game;
    if (!this.overchargeCharging) return;
    const p = this.overchargeP;
    this.overchargeCharging = false; this.overchargeP = 0; g.audio.charging = false;
    if (!auto && p < 0.22) {
      g.audio.fail();
      g.say('Maintenez le bouton pour charger la Surcharge, puis relâchez pour libérer la foudre.');
      if (g.ui) g.ui.toast('Maintenez pour charger la Surcharge', 'energy');
      return;
    }
    this.castOvercharge(Math.max(0.25, p));
  }
  cancelCharges() {
    this.charging = false; this.chargeP = 0;
    this.overchargeCharging = false; this.overchargeP = 0;
    this.cancelThrowAim();
    if (this.game && this.game.audio) this.game.audio.charging = false;
  }
  castOvercharge(charge = 1) {
    const g = this.game;
    if (this.cd.overcharge > 0) return;
    if (this.overchargeT > 0) { g.say('La surcharge est déjà active.'); return; }
    const r = this.skillRank('foudre', 'overcharge');
    const cost = Math.max(8, 20 - 3 * r);
    if (!this.requireWorthy(cost)) return;
    const c = clamp(charge, 0.25, 1);
    this.overchargePow = c;
    this.energy -= cost; this.cd.overcharge = this.cdMax('overcharge');
    // Une charge complète prolonge et renforce la Surcharge ; un relâchement précoce reste utile mais plus bref.
    this.overchargeT = 8 + 2 * r + 4 * c;
    const p = { x: this.x, y: this.y, z: this.z };
    g.fx.bolt({ x: this.x + 3, y: this.y + 40, z: this.z - 2 }, { x: this.x, y: this.y + 1.8, z: this.z }, { color: '#9fe6ff', life: 0.25, branches: 2, columnHeight: 40, columnRadius: 0.9 + 0.4 * c, sparkCount: Math.round(14 + 10 * c), flash: 100 + 70 * c });
    g.fx.shockwave(p, 3.0 + 2.4 * c, '#9fe6ff', { life: 0.45 });
    g.fx.ringDust(p, 1.8 + 1.6 * c, '#bfe9ff', Math.round(8 + 8 * c));
    g.fx.spark({ x: this.x, y: this.y + 1.4, z: this.z }, Math.round(14 + 14 * c), { color: '#9fe6ff', speed: 4 + 2 * c });
    g.audio.zap(); g.audio.thunder(0.35 + 0.35 * c); g.addShake(0.15 + 0.25 * c);
    g.say('Surcharge — la foudre crépite autour de Mjölnir !');
    g.ui.toast(`Surcharge active · ${Math.ceil(this.overchargeT)} s · puissance ${Math.round(c * 100)} %`, 'energy');
    this.addAwakening(5 + 5 * c);
  }
  castSlow() {
    const g = this.game;
    if (this.slowT > 0 || this.cd.slow > 0) return;
    const cost = 16;
    if (!this.requireWorthy(cost)) return;
    this.energy -= cost; this.cd.slow = this.cdMax('slow');
    this.slowT = 4.2 + 1.2 * this.skillRank('mobilite', 'slow');
    g.fx.shockwave({ x: this.x, y: this.y, z: this.z }, 10, '#9fd8ff', { life: 0.7, op: 0.8 });
    g.fx.column({ x: this.x, y: this.y, z: this.z }, { height: 24, radius: 1.4, color: '#bfe9ff', life: 0.6 });
    g.fx.spark({ x: this.x, y: this.y + 1.2, z: this.z }, 18, { color: '#bfe9ff', speed: 6, grav: -1 });
    g.audio.gong(); g.addShake(0.25);
    g.say('Le temps ralentit autour de vous…');
    g.ui.toast('Ralenti temporel activé', 'energy');
  }
  teleportBurst(old, tx, ty, tz) {
    const g = this.game;
    g.fx.column(old, { height: 20, radius: 0.9, color: '#bfe9ff', life: 0.4 });
    g.fx.bolt({ x: old.x, y: old.y + 25, z: old.z }, old, { color: '#bfe9ff', life: 0.22, branches: 1, columnHeight: 25, columnRadius: 0.6, sparkCount: 12, flash: 70 });
    g.fx.spark(old, 14, { color: '#bfe9ff', speed: 6 });
    const nw = { x: tx, y: ty + 1.2, z: tz };
    g.fx.bolt({ x: tx, y: ty + 30, z: tz }, nw, { color: '#d6f3ff', life: 0.26, branches: 2, columnHeight: 30, columnRadius: 0.8, sparkCount: 16, flash: 100 });
    g.fx.shockwave({ x: tx, y: ty, z: tz }, 3.2, '#9fe6ff', { life: 0.4 });
    g.fx.trail(nw, '#bfe9ff', 10, 0.8);
    g.audio.teleport(); g.addShake(0.28);
  }
  castTeleport() {
    const g = this.game;
    if (this.cd.teleport > 0) return;
    const r = this.skillRank('mobilite', 'teleport'), cost = Math.max(4, 14 - 2 * r);
    if (!this.requireWorthy(cost)) return;
    this.energy -= cost; this.cd.teleport = this.cdMax('teleport');
    const cf = this.camForward, dist = 9 + 1.8 * r;
    let tx = this.x + cf.x * dist, tz = this.z + cf.z * dist;
    // don't teleport through seal
    if (g.sealClosed && Math.hypot(tx - g.arenaCenter.x, tz - g.arenaCenter.z) < 29.4) {
      const ax = tx - g.arenaCenter.x, az = tz - g.arenaCenter.z, ad = Math.hypot(ax, az) || 1;
      tx = g.arenaCenter.x + ax / ad * 29.6; tz = g.arenaCenter.z + az / ad * 29.6;
    }
    [tx, tz] = g.world.resolveCircle(tx, tz, this.radius);
    const ty = surfaceHeight(tx, tz);
    const old = { x: this.x, y: this.y + 1.2, z: this.z };
    this.x = tx; this.z = tz; this.y = ty; this.vx = this.vz = this.vy = 0; this.grounded = true; this.flying = false;
    this.invulnT = Math.max(this.invulnT, 0.35); this.action = null;
    this.teleportBurst(old, tx, ty, tz);
    this.addAwakening(3);
    this.syncGroup();
  }
  /* Voyage runique vers une destination choisie dans l'interface. */
  fastTravel(x, z, cost) {
    const g = this.game;
    if (!this.alive || this.unworthy || this.cd.teleport > 0 || this.energy < cost) return false;
    let tx = x, tz = z;
    if (g.sealClosed && Math.hypot(tx - g.arenaCenter.x, tz - g.arenaCenter.z) < 29.4) return false;
    [tx, tz] = g.world.resolveCircle(tx, tz, this.radius);
    const ty = surfaceHeight(tx, tz);
    const old = { x: this.x, y: this.y + 1.2, z: this.z };
    this.energy -= cost; this.cd.teleport = this.cdMax('teleport');
    this.cancelCharges(); this.cancelThrowAim();
    this.vx = this.vz = this.vy = 0; this.grounded = true; this.flying = false; this.dashT = 0; this.hitStun = 0;
    this.x = tx; this.z = tz; this.y = ty; this.invulnT = Math.max(this.invulnT, 0.45); this.action = null;
    this.teleportBurst(old, tx, ty, tz);
    this.addAwakening(3);
    this.syncGroup();
    g._camInit = false;
    return true;
  }
  dash() {
    const g = this.game;
    if (this.cd.dash > 0 || this.dashT > 0) return;
    const mv = g.input.getMove();
    if (mv.x === 0 && mv.y === 0) g.input.joy.x === 0 && g.input.joy.y === 0 ? null : null;
    const cf = this.camForward, f = this.forward;
    let dx = cf.x, dz = cf.z;
    const inp = this.game.input.getMove();
    if (Math.abs(inp.x) + Math.abs(inp.y) > 0.1) { dx = cf.x * inp.y + Math.cos(this.camYaw) * inp.x; dz = cf.z * inp.y - Math.sin(this.camYaw) * inp.x; }
    else { dx = f.x; dz = f.z; }
    const dl = Math.hypot(dx, dz) || 1; dx /= dl; dz /= dl;
    this.dashDirX = dx; this.dashDirZ = dz; this.yaw = Math.atan2(dx, dz);
    this.dashT = 0.2 + 0.04 * this.skillRank('mobilite', 'guard'); this.cd.dash = this.cdMax('dash'); this.invulnT = Math.max(this.invulnT, 0.28);
    this.action = null; this.cancelCharges();
    g.audio.whoosh(); g.fx.dustBurst({ x: this.x, y: this.y + 0.1, z: this.z }, 6, { speed: 2.2 });
    this.addAwakening(1);
  }
  startParry() {
    const g = this.game;
    if (this.parryCd > 0) return;
    this.parryT = 0.42; this.parryCd = 0.85; this.cancelCharges();
    g.audio.chargeStrike(0.1);
    g.fx.spark({ x: this.x + Math.sin(this.yaw) * 0.9, y: this.y + 1.4, z: this.z + Math.cos(this.yaw) * 0.9 }, 5, { color: '#ffe2a0', speed: 2.5, life: 0.25 });
  }
  tryParry(opts) {
    if (this.parryT <= 0) return false;
    let sx = opts.x, sz = opts.z;
    if (opts.projectile) { sx = opts.projectile.x; sz = opts.projectile.z; }
    const dx = sx - this.x, dz = sz - this.z, d = Math.hypot(dx, dz) || 1;
    const facing = (dx * Math.sin(this.yaw) + dz * Math.cos(this.yaw)) / d;
    if (facing < 0.05 && d > 2.0) return false;
    this.parryT = 0; this.parryCd = 0.6; this.parryBlocked++;
    this.energy = Math.min(this.maxEnergy, this.energy + 9); this.addAwakening(8);
    const p = { x: this.x + Math.sin(this.yaw) * 1.0, y: this.y + 1.45, z: this.z + Math.cos(this.yaw) * 1.0 };
    this.game.fx.spark(p, 20, { color: '#ffe2a0', speed: 9, life: 0.5 });
    this.game.fx.shockwave({ x: this.x, y: this.y, z: this.z }, 2.8, '#ffe2a0', { life: 0.35 });
    this.game.fx.dmg({ x: this.x, y: this.y + 2.4, z: this.z }, 'PARADE !', 'parry');
    this.game.audio.clang(); this.game.audio.catchSound(); this.game.addShake(0.22);
    return true;
  }
  parryRequest(x, z) { return this.tryParry({ x, z }) ? 'parry' : null; }
  startCharge() {
    const g = this.game;
    if (this.transformed) { g.say('L’Éveil est déjà actif.'); return; }
    if (!this.requireWorthy(0)) return;
    if (this.charging) return;
    if (this.action && this.action.type !== 'slam') this.action = null;
    if (this.overchargeCharging) { this.overchargeCharging = false; this.overchargeP = 0; }
    this.charging = true; this.chargeP = 0; this.flying = false;
    g.audio.charging = true;
  }
  releaseCharge(auto = false) {
    const g = this.game;
    if (!this.charging) return;
    this.charging = false; g.audio.charging = false;
    const ok = this.chargeP >= 0.35 && this.energy >= 35 && !this.unworthy;
    if (ok) this.activateTransform();
    else if (!auto) { g.audio.fail(); if (this.chargeP < 0.35) g.say('Maintenez pour charger l’Éveil.'); else g.say('Énergie insuffisante pour l’Éveil (35 requis).'); }
    this.chargeP = 0;
  }
  activateTransform() {
    const g = this.game;
    // A longer hold unleashes a stronger, longer Éveil (from 35 % to 100 % power).
    const pow = clamp(this.chargeP, 0.35, 1);
    this.transformPow = pow;
    this.energy = Math.max(0, this.energy - 35);
    this.transformed = true; this.transformT = 10 + 14 * pow; this.invulnT = Math.max(this.invulnT, 0.6 + 0.5 * pow); this.flying = false;
    const p = { x: this.x, y: this.y, z: this.z };
    const burstR = 7.5 + 4.2 * pow;
    g.fx.bolt({ x: this.x + 4, y: this.y + 65, z: this.z - 2 }, { x: this.x, y: this.y + 2, z: this.z }, { color: '#d9f4ff', life: 0.45, branches: 4, columnHeight: 65, columnRadius: 1.5 + pow * 0.7, sparkCount: Math.round(24 + pow * 16), flash: 160 + pow * 90 });
    g.fx.bolt({ x: this.x - 6, y: this.y + 65, z: this.z + 3 }, { x: this.x, y: this.y + 1.5, z: this.z }, { color: '#9fe6ff', life: 0.36, branches: 2, flash: 80 + pow * 40, column: false });
    g.fx.shockwave(p, burstR, '#bfe9ff', { life: 0.75 });
    g.fx.shockwave(p, burstR * 0.68, '#ffe0a0', { life: 0.6, delay: 0.1 });
    g.fx.ringDust(p, burstR * 0.62, '#c9d9e2', Math.round(18 + pow * 14));
    g.fx.crater(p, 1.8 + pow * 1.2);
    const blastDmg = Math.round(12 + 12 * pow);
    for (const e of g.enemies) { if (!e.dead && Math.hypot(e.x - this.x, e.z - this.z) < burstR + e.radius * 0.4) e.takeDamage(blastDmg, { launch: 5 + 2 * pow, stagger: 1.0, knock: 9 + 4 * pow, fromX: this.x, fromZ: this.z, color: '#bfe9ff' }); }
    const b = g.boss; if (b && b.aggro && !b.dead && Math.hypot(b.x - this.x, b.z - this.z) < burstR + 1.0) b.takeDamage(Math.round(18 + 14 * pow), { lightning: true, stagger: 0.5, color: '#bfe9ff', cls: 'crit' });
    g.world.pushProps(this.x, this.z, burstR, 8 + 6 * pow, 0.6);
    g.addShake(0.7 + 0.5 * pow); g.audio.transformBurst();
    g.ui.banner('ÉVEIL DU TONNERRE', `Les runes s’embrasent en vous · ${Math.round(pow * 100)} %`, 'storm');
    g.say(`L’Éveil du Tonnerre — Mjölnir s’embrase à ${Math.round(pow * 100)} % !`);
    this.addAwakening(10);
  }
  endTransform(expired = true) {
    if (!this.transformed) return;
    this.transformed = false; this.transformT = 0; this.transformPow = 1;
    const g = this.game, p = { x: this.x, y: this.y, z: this.z };
    g.fx.shockwave(p, 6, '#bfe9ff', { life: 0.5 });
    g.fx.spark({ x: this.x, y: this.y + 1.4, z: this.z }, 20, { color: '#bfe9ff', speed: 6, grav: -1 });
    g.audio.thunder(0.45);
    if (expired) { g.say('L’Éveil se dissipe…'); g.ui.toast('Éveil terminé', 'energy'); }
  }
  activateUltimate() {
    const g = this.game;
    if (this.ultT > 0) return;
    if (!this.requireWorthy(0)) return;
    if (this.awakening < 100) { g.audio.fail(); g.say(`Jauge d’Éveil incomplète (${Math.floor(this.awakening)} / 100).`); return; }
    this.awakening = 0;
    this.ultT = 5 + this.skillRank('foudre', 'ultimate'); this.ultTick = 0.12; this.invulnT = Math.max(this.invulnT, 1.2); this.flying = false;
    this.energy = Math.min(this.maxEnergy, this.energy + 20);
    const p = { x: this.x, y: this.y, z: this.z };
    g.fx.bolt({ x: this.x + 3, y: this.y + 80, z: this.z }, { x: this.x, y: this.y + 1.8, z: this.z }, { color: '#fff0c9', life: 0.5, branches: 5, columnHeight: 80, columnRadius: 2.2, sparkCount: 40, flash: 240 });
    g.fx.shockwave(p, 14, '#ffe6b0', { life: 0.8 }); g.fx.shockwave(p, 10, '#9fe6ff', { life: 0.65, delay: 0.12 });
    g.fx.ringDust(p, 9, '#d7e2e8', 30); g.fx.crater(p, 2.8);
    g.addShake(1.1); g.audio.transformBurst(); g.audio.gong();
    g.ui.banner('TEMPÊTE DU TONNERRE', 'Le ciel répond à l’appel de Thor', 'storm');
    g.say('Tempête du Tonnerre ! Que la foudre tombe !');
    for (const e of g.enemies) { if (!e.dead && Math.hypot(e.x - this.x, e.z - this.z) < 11) e.takeDamage(34, { lightning: true, launch: 7, stagger: 1.2, knock: 13, fromX: this.x, fromZ: this.z, color: '#ffe6b0' }); }
    const b = g.boss; if (b && b.aggro && !b.dead && Math.hypot(b.x - this.x, b.z - this.z) < 13) b.takeDamage(48, { lightning: true, stagger: 0.8, color: '#ffe6b0', cls: 'crit' });
  }
  ultimateStrike() {
    const g = this.game;
    const pool = [...g.enemies.filter(e => !e.dead && Math.hypot(e.x - this.x, e.z - this.z) < 34), ...(g.boss && g.boss.aggro && !g.boss.dead && Math.hypot(g.boss.x - this.x, g.boss.z - this.z) < 34 ? [g.boss] : [])];
    // prefer those not yet struck this tick (random)
    let targets = pool;
    if (pool.length > 2) { targets = []; while (targets.length < 2 && pool.length) targets.push(...pool.splice(Math.floor(Math.random() * pool.length), 1)); }
    if (!targets.length) {
      const a = rand(TAU), r = rand(5, 11), px = this.x + Math.cos(a) * r, pz = this.z + Math.sin(a) * r, py = surfaceHeight(px, pz);
      if (Math.random() < 0.65) {
        g.fx.bolt({ x: px, y: py + 50, z: pz }, { x: px, y: py + 0.2, z: pz }, { color: '#ffe6b0', life: 0.24, branches: 2, columnHeight: 50, columnRadius: 0.8, sparkCount: 8, flash: 70 });
        g.fx.shockwave({ x: px, y: py, z: pz }, 2.4, '#ffe6b0', { life: 0.35 }); g.audio.thunder(0.3);
      }
      return;
    }
    for (const t of targets) {
      const ty = t.y + (t.isBoss ? 2.9 : 1.25);
      g.fx.bolt({ x: t.x + rand(-3, 3), y: ty + 65, z: t.z + rand(-3, 3) }, { x: t.x, y: ty, z: t.z }, { color: '#ffe6b0', life: 0.3, branches: 2, columnHeight: 65, columnRadius: 1.0, sparkCount: 14, flash: 110 });
      g.fx.shockwave({ x: t.x, y: t.y, z: t.z }, 3.4, '#ffe6b0', { life: 0.4 });
      const dmg = Math.round(28 * (1 + 0.15 * this.skillRank('foudre', 'sky')) * (this.transformed ? 1 + 0.3 * this.transformPow : 1));
      t.takeDamage(dmg, { lightning: true, heavy: true, stagger: 0.5, knock: 6, fromX: t.x, fromZ: t.z + 0.01, color: '#ffe6b0', cls: t.isBoss ? 'crit' : '' });
      g.audio.thunder(0.4); g.addShake(0.2);
    }
  }

  /* ============================ DAMAGE ============================== */
  receiveDamage(amount, opts = {}) {
    const g = this.game;
    if (!this.alive) return 'dodged';
    if (this.invulnT > 0 || this.dashT > 0) return 'dodged';
    if ((opts.kind === 'melee' || opts.kind === 'arrow') && this.tryParry(opts)) return 'parried';
    let dmg = amount;
    dmg *= 1 - 0.08 * this.skillRank('mobilite', 'guard');
    if (this.transformed) dmg *= 0.82;
    if (this.overchargeT > 0) dmg *= 0.9;
    if (this.ultT > 0) dmg *= 0.4;
    dmg = Math.max(1, Math.round(dmg));
    this.hp = Math.max(0, this.hp - dmg);
    this.invulnT = 0.6; this.hitStun = 0.26; this.charging = false; this.chargeP = 0; this.overchargeCharging = false; this.overchargeP = 0; g.audio.charging = false;
    if (this.action && this.action.type !== 'slam') this.action = null;
    let dx = this.x - (opts.x ?? this.x - 1), dz = this.z - (opts.z ?? this.z - 1);
    const dl = Math.hypot(dx, dz) || 1; dx /= dl; dz /= dl;
    const knock = opts.knock ?? 5;
    this.vx += dx * knock; this.vz += dz * knock;
    if (opts.kind === 'slam' || opts.kind === 'boulder') { this.vy = Math.max(this.vy, 3.2); this.grounded = false; this.flying = false; }
    this.addAwakening(dmg * 0.25);
    const hp = { x: this.x, y: this.y + 2.3, z: this.z };
    g.fx.dmg(hp, `-${dmg}`, 'hurt');
    g.fx.spark({ x: this.x, y: this.y + 1.3, z: this.z }, 8, { color: '#ff7a6a', speed: 5 });
    g.fx.dustBurst({ x: this.x, y: this.y + 0.3, z: this.z }, 4, { color: '#b09a86' });
    if (this.hp <= 0) {
      this.flying = false; this.transformed = false; this.transformPow = 1; this.overchargeT = 0; this.ultT = 0; this.charging = false; this.overchargeCharging = false; this.overchargeP = 0;
      g.fx.shockwave({ x: this.x, y: this.y, z: this.z }, 5, '#ffb06a', { life: 0.5 });
      g.fx.ringDust({ x: this.x, y: this.y, z: this.z }, 3, '#b7a58d', 12);
    }
    return 'hit';
  }
  reviveAt(x, z) {
    this.x = x; this.z = z; this.y = surfaceHeight(x, z);
    this.hp = this.maxHp; this.energy = this.maxEnergy; this.awakening = Math.max(this.awakening, 20);
    this.transformed = false; this.transformT = 0; this.transformPow = 1; this.overchargeT = 0; this.overchargePow = 1; this.slowT = 0; this.ultT = 0; this.charging = false; this.chargeP = 0; this.overchargeCharging = false; this.overchargeP = 0;
    this.vx = this.vy = this.vz = 0; this.flying = false; this.grounded = true; this.invulnT = 1.8; this.action = null; this.dashT = 0; this.hitStun = 0;
    this.yaw = 2.4; this.camYaw = 1.52; this.camPitch = 0.34;
    if (this.hammer.state === 'flying' || this.hammer.state === 'returning' || (this.hammer.state === 'ground' && !this.unworthy)) { this.attachHammer(); }
    this.syncGroup();
  }

  /* ============================ AMBIENT FX ========================== */
  ambientFx(dt, time) {
    const g = this.game, fx = g.fx;
    this.fxAcc += dt;
    const step = 0.055;
    while (this.fxAcc > step) {
      this.fxAcc -= step;
      if (this.charging || this.overchargeCharging) {
        const cp = this.charging ? this.chargeP : this.overchargeP;
        const a = rand(TAU), r = rand(1.2, 2.4);
        fx.trail({ x: this.x + Math.cos(a) * r, y: this.y + rand(0.6, 2.4), z: this.z + Math.sin(a) * r }, this.overchargeCharging ? '#c8f3ff' : '#9fe6ff', 1, 0.6);
        if (cp > 0.55 && Math.random() < 0.25 + cp * 0.2) fx.bolt({ x: this.x + rand(-1.2, 1.2), y: this.y + 1.5, z: this.z + rand(-1.2, 1.2) }, { x: this.x + rand(-1.4, 1.4), y: this.y + 2.6, z: this.z + rand(-1.4, 1.4) }, { color: '#bfe9ff', life: 0.12, column: false, sparks: false, flash: false, jag: 0.3 });
      }
      if (this.transformed) {
        const a = rand(TAU), r = rand(0.5, 1.1);
        fx.trail({ x: this.x + Math.cos(a) * r, y: this.y + rand(0.3, 2.2), z: this.z + Math.sin(a) * r }, Math.random() < 0.3 ? '#ffffff' : '#8fe6ff', 1, 0.75);
        if (Math.random() < 0.16) fx.bolt({ x: this.x + rand(-1.3, 1.3), y: this.y + rand(0.8, 2.2), z: this.z + rand(-1.3, 1.3) }, { x: this.x + rand(-1.5, 1.5), y: this.y + rand(1.5, 2.7), z: this.z + rand(-1.5, 1.5) }, { color: '#d9f4ff', life: 0.1, column: false, sparks: false, flash: false, jag: 0.35 });
      }
      if (this.overchargeT > 0 && !this.transformed) {
        const a = rand(TAU), r = rand(0.6, 1.2);
        fx.trail({ x: this.x + Math.cos(a) * r, y: this.y + rand(0.5, 2.0), z: this.z + Math.sin(a) * r }, '#9fe6ff', 1, 0.6);
      }
      if (this.ultT > 0) {
        const a = rand(TAU), r = rand(2, 5);
        fx.trail({ x: this.x + Math.cos(a) * r, y: this.y + rand(0.6, 3.2), z: this.z + Math.sin(a) * r }, '#ffe6b0', 1, 0.9);
      }
      if (this.unworthy && this.hammer.state === 'ground' && Math.random() < 0.3) {
        fx.trail({ x: this.hammer.pos.x, y: this.hammer.pos.y + 0.2, z: this.hammer.pos.z }, '#8aa0b5', 1, 0.4);
      }
    }
  }
}
