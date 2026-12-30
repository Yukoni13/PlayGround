import * as THREE from '../vendor/three.module.min.js';
import { clamp, damp, dampAngle, angleDiff, rand, pick, TAU, dist2D } from './utils.js';
import { createNpcModel, createEnemyModel, createBossModel, createArrow, mat, glowMat } from './models.js';
import { surfaceHeight, terrainHeight } from './world.js';
import { WATER_LEVEL } from './config.js';

const NPC_NAMES = ['Astrid', 'Bjorn', 'Freja', 'Leif', 'Yrsa', 'Ulf', 'Runa', 'Knut', 'Solveig', 'Halvar', 'Ingrid', 'Torsten', 'Dagny', 'Eirik'];

/* ================================================================== */
/*  NPC                                                               */
/* ================================================================== */
export class NPC {
  constructor(game, def) {
    this.game = game; this.kind = def.kind || 'villager'; this.name = def.name || pick(NPC_NAMES);
    this.seed = def.seed ?? Math.floor(rand(0, 5)); this.eventId = def.eventId || null; this.campIndex = def.campIndex ?? null;
    this.home = { x: def.home?.[0] ?? def.x, z: def.home?.[1] ?? def.z }; this.homeR = def.homeR ?? (this.kind === 'elder' ? 0 : 7);
    this.modelKind = this.kind === 'elder' ? 'elder' : this.kind === 'prisoner' ? 'prisoner' : this.kind === 'hungry' ? 'hungry' : (this.kind === 'traveler' || this.kind === 'victim') ? 'traveler' : 'villager';
    this.rig = createNpcModel(this.modelKind, this.seed);
    this.group = this.rig.root; game.scene.add(this.group);
    this.x = def.x; this.z = def.z; this.y = surfaceHeight(def.x, def.z); this.radius = 0.5;
    this.yaw = def.yaw ?? rand(TAU); this.state = def.caged ? 'caged' : (def.eventId && def.victim ? 'cower' : 'idle');
    this.hp = 60; this.maxHp = 60; this.koTimer = 0; this.wanderT = rand(1, 4); this.moveT = null; this.walk = 0; this.moving = false;
    this.helpedAt = -99; this.fed = false; this.rescued = false; this.threat = null; this.threatT = 0; this.cowerT = 0; this.tilt = 0; this.speed = 0;
    this.caged = !!def.caged; this.isVictim = !!def.victim; this.elder = this.kind === 'elder'; this.sinking = 0;
    this.group.position.set(this.x, this.y, this.z); this.group.rotation.y = this.yaw;
  }
  get alive() { return this.state !== 'ko'; }
  setCower(on) { if (this.isVictim && this.state !== 'ko' && this.state !== 'caged') this.state = on ? 'cower' : 'idle'; }
  update(dt, time, threat) {
    const rig = this.rig;
    if (this.state === 'ko') {
      this.koTimer -= dt; this.tilt = damp(this.tilt, 1.45, 7, dt);
      if (this.koTimer <= 0) { this.state = 'idle'; this.hp = 35; this.tilt = 0; this.wanderT = 0.5; }
    } else this.tilt = damp(this.tilt, 0, 8, dt);
    this.threat = threat;
    let vx = 0, vz = 0;
    if (this.state === 'caged') {
      this.yaw = dampAngle(this.yaw, Math.atan2(this.group.position.x - this.x, this.group.position.z - this.z), 2, dt);
    } else if (this.state === 'cower') {
      this.state = This_cowerStill(this);
      this.cowerT += dt;
    } else if (threat && !this.elder && this.state !== 'ko' && this.kind !== 'hungry' && this.kind !== 'prisoner') {
      // flee away from threat
      const dx = this.x - threat.x, dz = this.z - threat.z, d = Math.hypot(dx, dz) || 1;
      const tx = this.x + dx / d * 4, tz = this.z + dz / d * 4;
      vx = dx / d * 4.8; vz = dz / d * 4.8;
      this.yaw = dampAngle(this.yaw, Math.atan2(vx, vz), 8, dt); this.moving = true;
    } else {
      // wander around home
      if (this.kind === 'prisoner' && !this.caged) {
        // freed prisoner slowly walks toward camp exit / home
      }
      this.wanderT -= dt;
      if (this.moveT) {
        const dx = this.moveT.x - this.x, dz = this.moveT.z - this.z, d = Math.hypot(dx, dz);
        if (d < 0.35 || this.wanderT < -12) { this.moveT = null; this.wanderT = rand(2, 5.5); this.moving = false; }
        else { const sp = this.homeR === 0 ? 0 : (this.kind === 'prisoner' ? 2.2 : 1.35); vx = dx / d * sp; vz = dz / d * sp; this.yaw = dampAngle(this.yaw, Math.atan2(vx, vz), 5, dt); this.moving = true; }
      } else if (this.wanderT <= 0 && this.homeR > 0) {
        this.wanderT = rand(3, 7); const a = rand(TAU), r = rand(1.5, this.homeR);
        let tx = this.home.x + Math.cos(a) * r, tz = this.home.z + Math.sin(a) * r;
        if (surfaceHeight(tx, tz) < WATER_LEVEL + 0.4) { tx = this.home.x; tz = this.home.z; }
        this.moveT = { x: tx, z: tz };
      } else this.moving = false;
    }
    // integrate
    const sp = Math.hypot(vx, vz);
    if (sp > 0.01) {
      this.x += vx * dt; this.z += vz * dt;
      const [nx, nz] = this.game.world.resolveCircle(this.x, this.z, this.radius); this.x = nx; this.z = nz;
      const hx = this.home.x - this.x, hz = this.home.z - this.z, hd = Math.hypot(hx, hz);
      if (hd > 28) { this.x = this.home.x + hx / hd * 26; this.z = this.home.z + hz / hd * 26; }
    }
    this.speed = damp(this.speed, sp, 8, dt);
    this.y = damp(this.y, surfaceHeight(this.x, this.z), 14, dt);
    this.walk += this.speed * dt * 5.2;
    // apply transforms
    this.group.position.set(this.x, this.y, this.z); this.group.rotation.y = this.yaw; this.group.rotation.z = this.tilt;
    // rig animation
    const s = Math.sin(this.walk), c = Math.cos(this.walk);
    if (this.state === 'ko') {
      rig.legL.rotation.x = rig.legR.rotation.x = 0.15; rig.kneeL.rotation.x = rig.kneeR.rotation.x = 0.2;
      rig.armL.rotation.x = -2.2; rig.armR.rotation.x = -2.4; rig.elbowL.rotation.x = rig.elbowR.rotation.x = -0.3; rig.body.position.y = 0.1;
    } else if (this.state === 'cower') {
      rig.body.position.y = damp(rig.body.position.y, -0.32, 8, dt);
      rig.legL.rotation.x = -0.9; rig.legR.rotation.x = 0.5; rig.kneeL.rotation.x = 1.3; rig.kneeR.rotation.x = 1.4;
      rig.armL.rotation.x = -2.5; rig.armR.rotation.x = -2.35; rig.elbowL.rotation.x = -1.1; rig.elbowR.rotation.x = -1.2;
      rig.body.rotation.x = -0.25; rig.head.rotation.x = -0.3;
    } else {
      rig.body.position.y = damp(rig.body.position.y, 0, 8, dt); rig.body.rotation.x = 0; rig.head.rotation.x = 0;
      if (this.kind === 'hungry') {
        rig.armL.rotation.x = 0.1 + Math.sin(time * 1.3) * 0.05; rig.elbowL.rotation.x = -0.2;
        rig.armR.rotation.x = -1.2 + Math.sin(time * 1.1) * 0.05; rig.elbowR.rotation.x = -1.0;
        rig.legL.rotation.x = 0; rig.legR.rotation.x = 0; rig.kneeL.rotation.x = 0; rig.kneeR.rotation.x = 0;
      } else if (this.kind === 'elder') {
        rig.body.rotation.z = Math.sin(time * 0.9) * 0.025; rig.armL.rotation.x = 0.05 + Math.sin(time * 1.1) * 0.05; rig.armR.rotation.x = -0.68; rig.head.rotation.y = Math.sin(time * 0.5) * 0.25;
        rig.legL.rotation.x = rig.legR.rotation.x = 0; rig.kneeL.rotation.x = rig.kneeR.rotation.x = 0;
      } else if (this.state === 'caged') {
        rig.armL.rotation.x = -0.5; rig.armR.rotation.x = -0.4; rig.elbowL.rotation.x = -0.8; rig.elbowR.rotation.x = -0.7; rig.body.rotation.z = Math.sin(time * 1.4 + this.seed) * 0.04;
        rig.legL.rotation.x = rig.legR.rotation.x = 0.05; rig.kneeL.rotation.x = rig.kneeR.rotation.x = 0.1;
      } else {
        const a = Math.min(1, this.speed / 1.5);
        rig.legL.rotation.x = s * 0.62 * a; rig.legR.rotation.x = -s * 0.62 * a; rig.kneeL.rotation.x = Math.max(0, -c) * 0.85 * a; rig.kneeR.rotation.x = Math.max(0, c) * 0.85 * a;
        rig.armL.rotation.x = -s * 0.45 * a; rig.armR.rotation.x = s * 0.45 * a + (this.kind === 'traveler' ? -0.1 : 0); rig.elbowL.rotation.x = -0.25 * a; rig.elbowR.rotation.x = -0.25 * a;
        rig.body.rotation.z = Math.sin(time * 1.2 + this.seed) * 0.018 * (1 - a);
      }
    }
  }
  takeDamage(amount, attacker) {
    if (this.state === 'ko') return;
    this.hp -= amount; this.state = this.state === 'caged' ? 'caged' : 'cower'; this.cowerT = 0;
    this.game.fx.spark({ x: this.x, y: this.y + 1.2, z: this.z }, 6, { color: '#ffdd9a', speed: 3.5 });
    this.game.fx.dmg({ x: this.x, y: this.y + 2.1, z: this.z }, `-${Math.round(amount)}`, 'innocent');
    if (this.hp <= 0) {
      this.hp = 0; this.state = 'ko'; this.koTimer = 14; this.game.audio.fail();
      this.game.onInnocentDown && this.game.onInnocentDown(this);
    }
  }
  freeFromCage() { this.caged = false; this.state = 'idle'; this.wanderT = 0.4; this.home = { x: this.x, z: this.z }; this.homeR = 6; }
}
function This_cowerStill(npc) { npc.cowerT += 0.016; return npc.cowerT > 0.4 && !npc.isVictim ? 'flee' : 'cower'; }

/* ================================================================== */
/*  ENEMY                                                             */
/* ================================================================== */
const ENEMY_STATS = {
  raider: { hp: 74, dmg: 12, speed: 4.7, aggro: 19, range: 2.55, radius: 0.8, windup: 0.46, cd: 1.55, yaw: 0, shield: true, xp: 40, name: 'Pillard' },
  archer: { hp: 48, dmg: 11, speed: 4.3, aggro: 25, range: 15, radius: 0.75, windup: 0.65, cd: 2.35, shield: false, xp: 45, name: 'Archer' },
  brute: { hp: 142, dmg: 22, speed: 3.1, aggro: 19, range: 3.3, radius: 1.1, windup: 0.86, cd: 2.5, shield: true, xp: 75, name: 'Brute' },
};

export class Enemy {
  constructor(game, def) {
    this.game = game; this.type = def.type || 'raider'; const st = ENEMY_STATS[this.type] || ENEMY_STATS.raider;
    this.stats = st; this.rig = createEnemyModel(this.type); this.group = this.rig.root; game.scene.add(this.group);
    this.x = def.x; this.z = def.z; this.y = surfaceHeight(def.x, def.z); this.home = { x: def.x, z: def.z };
    this.yaw = def.yaw ?? Math.atan2(game.player.x - def.x, game.player.z - def.z);
    this.maxHp = Math.round(st.hp * (def.hpMul || 1)); this.hp = this.maxHp; this.radius = st.radius;
    this.camp = def.camp ?? null; this.eventId = def.eventId || null; this.targetNpc = def.targetNpc || null; this.patrolR = def.patrolR ?? 3.5; this.bossAdd = !!def.bossAdd;
    this.name = st.name; this.xp = st.xp; this.dead = false; this.deathT = 0; this.aggro = !!def.aggro || !!this.targetNpc; this.state = 'idle';
    this.stateT = 0; this.attackCd = rand(0.3, 1.2); this.windT = 0; this.attackKind = null; this.target = null; this.targetIsNpc = false;
    this.vx = 0; this.vz = 0; this.vy = 0; this.grounded = true; this.stagger = 0; this.guarding = st.shield; this.shieldBlocks = 0; this.shieldBroken = 0;
    this.walk = rand(TAU); this.flash = 0; this.lunge = 0; this.homePatrol = { x: def.x, z: def.z }; this.reactT = 0;
    this.group.position.set(this.x, this.y, this.z); this.group.rotation.y = this.yaw;
  }
  get isBoss() { return false; }
  pos() { return { x: this.x, y: this.y, z: this.z }; }
  headPos() { return { x: this.x, y: this.y + 2.15 * this.stats.radius / 0.8, z: this.z }; }
  alert() {
    if (this.dead) return;
    if (!this.aggro) { this.aggro = true; if (this.state === 'idle') { this.state = 'chase'; this.reactT = rand(0.15, 0.45); } }
    if (this.camp !== null) this.game.alertCamp(this.camp, this);
  }
  reset() {
    if (this.dead) return; this.aggro = false; this.state = 'idle'; this.target = null; this.hp = Math.min(this.maxHp, this.hp + 20); this.stateT = 0; this.stagger = 0; this.vx = this.vz = this.vy = 0;
  }
  update(dt, time) {
    const rig = this.rig, st = this.stats;
    if (this.dead) {
      this.deathT += dt; this.tilt = damp(this.tilt || 0, 1.5, 7, dt);
      this.y = damp(this.y, surfaceHeight(this.x, this.z), 10, dt);
      this.group.position.set(this.x, this.y, this.z); this.group.rotation.z = this.tilt;
      if (this.deathT > 7 && this.group.parent) this.game.scene.remove(this.group);
      return;
    }
    this.flash = Math.max(0, this.flash - dt); this.shieldBroken = Math.max(0, this.shieldBroken - dt); this.lunge = Math.max(0, this.lunge - dt * 5);
    if (this.shieldBroken <= 0 && this.shieldBlocks > 0 && this.shieldBroken <= 0) this.shieldBlocks = Math.min(this.shieldBlocks, 2);
    const p = this.game.player;
    // choose target
    this.threatT -= dt;
    if (this.threatT <= 0) {
      this.threatT = 0.2;
      const dPlayer = dist2D(this.x, this.z, p.x, p.z);
      if (this.targetNpc && this.targetNpc.alive) {
        // event enemy: attack NPC until Thor comes close, then turn on Thor; switch back if he flees
        if (this.targetIsNpc) { if (dPlayer < 12 && p.alive) { this.targetIsNpc = false; this.aggro = true; if (this.state === 'idle') this.state = 'chase'; } }
        else if (dPlayer > 25 || !p.alive) this.targetIsNpc = true;
      } else {
        if (!this.aggro && dPlayer < st.aggro && p.alive && Math.abs(this.y - p.y) < 14) this.alert();
        if (this.aggro && (dPlayer > 48 || !p.alive)) { if (!this.game.bossFightActive) this.reset(); }
      }
      this.target = (this.targetNpc && this.targetNpc.alive && this.targetIsNpc) ? this.targetNpc : (p.alive ? p : null);
    }
    // physics knockback
    if (this.stagger > 0) {
      this.stagger -= dt; this.state = 'stagger'; this.guarding = false;
    }
    if (!this.grounded || Math.abs(this.vy) > 0.01 || Math.hypot(this.vx, this.vz) > 0.3) {
      this.x += this.vx * dt; this.z += this.vz * dt; this.y += this.vy * dt;
      const g = surfaceHeight(this.x, this.z);
      if (this.y > g + 0.001) { this.vy -= 27 * dt; this.grounded = false; } else { this.y = g; if (this.vy < -7) { this.stagger = Math.max(this.stagger, 0.45); this.game.fx.dustBurst({ x: this.x, y: this.y, z: this.z }, 4); } this.vy = 0; this.grounded = true; }
      const k = Math.exp(-4.5 * dt); this.vx *= k; this.vz *= k;
      if (this.grounded) { const [nx, nz] = this.game.world.resolveCircle(this.x, this.z, this.radius); this.x = nx; this.z = nz; }
    }
    let vx = 0, vz = 0; let desiredYaw = this.yaw;
    const tgt = this.target;
    if (tgt && this.aggro) {
      const tx = tgt.x, tz = tgt.z, dx = tx - this.x, dz = tz - this.z, d = Math.hypot(dx, dz) || 1;
      if (this.reactT > 0) this.reactT -= dt;
      else if (this.stagger <= 0) {
        const isNpcTarget = tgt === this.targetNpc;
        if (this.state === 'idle') { this.state = 'chase'; }
        if (this.state === 'chase') {
          this.guarding = st.shield && !isNpcTarget; // shields raised against Thor
          desiredYaw = Math.atan2(dx, dz);
          this.attackCd -= dt;
          if (this.type === 'archer') {
            if (d < 8) { vx = -dx / d * st.speed * 1.05; vz = -dz / d * st.speed * 1.05; }
            else if (d > 16) { vx = dx / d * st.speed; vz = dz / d * st.speed; }
            else { vx = -dz / d * st.speed * 0.35 * Math.sin(time + this.walk); vz = dx / d * st.speed * 0.35 * Math.sin(time + this.walk); }
            if (this.attackCd <= 0 && d < 24) this.startAttack('shoot', st.windup);
          } else {
            if (d > st.range * 0.86) { vx = dx / d * st.speed; vz = dz / d * st.speed; }
            else if (this.attackCd <= 0) this.startAttack(this.type === 'brute' ? 'slam' : 'melee', st.windup);
          }
        } else if (this.state === 'windup') {
          this.guarding = false; desiredYaw = Math.atan2(dx, dz);
          this.windT -= dt; this.lunge = Math.min(1, this.lunge + dt * 4);
          if (this.windT <= 0) { this.resolveAttack(tgt, d, dx / d, dz / d); }
        } else if (this.state === 'recover') {
          this.guarding = false; this.stateT -= dt; this.lunge = Math.max(0, this.lunge - dt * 6);
          if (this.stateT <= 0) { this.state = 'chase'; }
        }
      }
    } else if (!this.aggro) {
      // idle patrol sway near home
      this.guarding = false;
      this.walk -= dt;
      if (this.walk < -3) { const a = rand(TAU); this.homePatrol = { x: this.home.x + Math.cos(a) * rand(1, this.patrolR), z: this.home.z + Math.sin(a) * rand(1, this.patrolR) }; this.walk = rand(3.5, 7); }
      const hx = this.homePatrol.x - this.x, hz = this.homePatrol.z - this.z, hd = Math.hypot(hx, hz);
      if (hd > 0.5 && this.walk > 0) { vx = hx / hd * 1.25; vz = hz / hd * 1.25; desiredYaw = Math.atan2(vx, vz); }
    }
    // separation from other enemies
    if (this.game.enemies) for (const o of this.game.enemies) {
      if (o === this || o.dead || !o.group) continue;
      const ox = this.x - o.x, oz = this.z - o.z, od = Math.hypot(ox, oz), min = this.radius + o.radius + 0.2;
      if (od > 0.01 && od < min) { vx += ox / od * (min - od) * 5; vz += oz / od * (min - od) * 5; }
    }
    this.x += vx * dt; this.z += vz * dt;
    if (vx || vz) { const [nx, nz] = this.game.world.resolveCircle(this.x, this.z, this.radius); this.x = nx; this.z = nz; }
    if (this.grounded) this.y = damp(this.y, surfaceHeight(this.x, this.z), 12, dt);
    this.yaw = dampAngle(this.yaw, desiredYaw, 6.5, dt);
    // animation
    const moving = Math.hypot(vx, vz) > 0.3;
    this.walk += dt * (moving ? (this.type === 'brute' ? 5.2 : 8.2) : 1.6);
    const s = Math.sin(this.walk), c = Math.cos(this.walk), mv = moving ? 1 : 0;
    rig.legL.rotation.x = s * 0.75 * mv; rig.legR.rotation.x = -s * 0.75 * mv;
    rig.kneeL.rotation.x = Math.max(0, -c) * 1.0 * mv; rig.kneeR.rotation.x = Math.max(0, c) * 1.0 * mv;
    rig.body.rotation.x = 0.12 * mv; rig.body.position.y = Math.abs(s) * 0.05 * mv;
    // left arm / shield & right arm / weapon
    const shieldUp = this.guarding && st.shield;
    const broken = this.shieldBroken > 0;
    if (this.type === 'archer') {
      if (this.state === 'windup') { rig.armL.rotation.x = -1.45; rig.elbowL.rotation.x = -0.2; rig.armR.rotation.x = -1.3; rig.elbowR.rotation.x = -1.5; }
      else { rig.armL.rotation.x = -1.0 + Math.sin(this.walk) * 0.08; rig.elbowL.rotation.x = -0.35; rig.armR.rotation.x = -0.2 - s * 0.2 * mv; rig.elbowR.rotation.x = -0.4; }
    } else {
      const raise = this.state === 'windup' ? clamp(1 - this.windT / Math.max(0.05, this.attackWindup || st.windup), 0, 1) : 0;
      rig.armL.rotation.x = shieldUp || this.state === 'windup' ? -1.15 : (-0.25 - s * 0.25 * mv);
      rig.elbowL.rotation.x = shieldUp || this.state === 'windup' ? -0.85 : -0.35;
      if (this.state === 'windup') {
        if (this.attackKind === 'slam') { rig.armR.rotation.x = -2.7 * raise; rig.armL.rotation.x = -2.7 * raise; rig.elbowR.rotation.x = -0.5 * raise; }
        else { rig.armR.rotation.x = -2.7 * raise; rig.elbowR.rotation.x = -0.7 * raise; rig.armR.rotation.z = -0.25 * raise; }
      } else if (this.state === 'recover') {
        const k = clamp(this.stateT / 0.32, 0, 1);
        rig.armR.rotation.x = -0.2 + k * 1.2; rig.elbowR.rotation.x = -0.25; rig.armR.rotation.z = damp(rig.armR.rotation.z, 0, 10, dt);
        if (this.attackKind === 'slam') { rig.armL.rotation.x = -0.3 + k * 0.8; }
      } else {
        rig.armR.rotation.x = this.state === 'stagger' ? -1.6 : (0.05 - s * 0.35 * mv); rig.elbowR.rotation.x = -0.45; rig.armR.rotation.z = damp(rig.armR.rotation.z, 0, 10, dt);
      }
      if (broken) rig.armL.rotation.x = 0.35; // shield arm down
    }
    if (this.state === 'stagger' && this.stagger > 0) { rig.body.rotation.x = -0.35; rig.head.rotation.x = -0.25; rig.armL.rotation.z = 0.5; } else { rig.head.rotation.x = 0; rig.armL.rotation.z = 0; }
    // lunge forward in windup/attack
    const lx = Math.sin(this.yaw), lz = Math.cos(this.yaw);
    const off = this.lunge * (this.state === 'windup' ? 0.35 : 0.5);
    this.group.position.set(this.x + lx * off, this.y, this.z + lz * off); this.group.rotation.y = this.yaw;
    const sh = this.flash > 0 ? 1.06 : 1; this.group.scale.setScalar(sh);
  }
  startAttack(kind, windup) {
    this.state = 'windup'; this.attackKind = kind; this.windT = windup; this.attackWindup = windup;
    if (kind === 'slam') this.game.fx.telegraph(this.x, this.y, this.z, 4.3, windup, '#ff9a5a', () => {}, false);
    this.game.audio.whoosh();
  }
  resolveAttack(tgt, d, nx, nz) {
    const st = this.stats, isNpcTarget = tgt === this.targetNpc;
    this.state = 'recover'; this.stateT = 0.34; this.attackCd = st.cd * rand(0.85, 1.15);
    if (this.attackKind === 'shoot') {
      const hx = this.x + Math.sin(this.yaw) * 0.8, hy = this.y + 1.55 * this.rig.scale, hz = this.z + Math.cos(this.yaw) * 0.8;
      const ty = isNpcTarget ? tgt.y + 1.1 : tgt.y + 1.25;
      const dx = tgt.x - hx, dy = ty - hy, dz = tgt.z - hz, dist = Math.hypot(dx, dz) || 1, time = dist / 30;
      this.game.spawnProjectile({ type: 'arrow', x: hx, y: hy, z: hz, vx: dx / dist * 30 + (isNpcTarget ? 0 : (tgt.vx || 0)) * time * 0.5, vy: dy / dist * 30 + 2.2 * time, vz: dz / dist * 30 + (isNpcTarget ? 0 : (tgt.vz || 0)) * time * 0.5, gravity: 5.5, damage: st.dmg, owner: this });
      this.game.audio.whoosh();
    } else if (this.attackKind === 'slam') {
      const R = 4.3;
      this.game.fx.shockwave({ x: this.x, y: this.y, z: this.z }, R, '#ffab6b', { life: 0.45 });
      this.game.fx.dustBurst({ x: this.x, y: this.y, z: this.z }, 12, { radius: 1.8, speed: 5 });
      this.game.audio.impact(1.1);
      if (dist2D(this.x, this.z, this.game.player.x, this.game.player.z) < R + 0.4 && this.game.player.y < this.y + 2.2) this.game.damagePlayer(st.dmg, { x: this.x, z: this.z, kind: 'slam', knock: 8 });
      if (isNpcTarget && dist2D(this.x, this.z, tgt.x, tgt.z) < R) tgt.takeDamage(st.dmg, this);
    } else {
      this.game.audio.whoosh();
      const reach = st.range + 1.0;
      if (isNpcTarget) { if (d < reach) tgt.takeDamage(st.dmg, this); }
      else if (d < reach && Math.abs(angleDiff(this.yaw, Math.atan2(this.game.player.x - this.x, this.game.player.z - this.z))) < 1.15) {
        const res = this.game.damagePlayer(st.dmg, { x: this.x, z: this.z, kind: 'melee', knock: 5 });
        if (res === 'parried') { this.stagger = 2.0; this.state = 'stagger'; this.game.fx.spark(this.headPos(), 14, { color: '#ffe3a0', speed: 7 }); }
      }
      this.game.fx.spark({ x: this.x + nx * st.range, y: this.y + 1.2, z: this.z + nz * st.range }, 3, { color: '#ffd9a0', speed: 3, life: 0.25 });
    }
  }
  takeDamage(amount, opts = {}) {
    if (this.dead) return { dealt: 0, blocked: false };
    const st = this.stats, p = this.game.player;
    // shield block check
    const fromDx = (opts.fromX ?? p.x) - this.x, fromDz = (opts.fromZ ?? p.z) - this.z, fd = Math.hypot(fromDx, fromDz) || 1;
    const facing = Math.sin(this.yaw) * fromDx / fd + Math.cos(this.yaw) * fromDz / fd;
    const canBlock = opts.canBlock !== false && st.shield && facing > 0.12 && this.shieldBroken <= 0 && this.stagger <= 0 && this.state !== 'stagger' && this.state !== 'dead';
    if (canBlock && !opts.heavy) {
      this.shieldBlocks++; this.alert();
      this.vx -= fromDx / fd * 2.5; this.vz -= fromDz / fd * 2.5;
      const hp = this.headPos();
      this.game.fx.spark({ x: this.x + fromDx / fd * 0.7, y: this.y + 1.35, z: this.z + fromDz / fd * 0.7 }, 12, { color: '#ffe0a0', speed: 8, life: 0.45 });
      this.game.fx.dmg(hp, 'BLOQUÉ', 'block');
      this.game.audio.clang();
      if (this.shieldBlocks >= 3) { this.shieldBroken = 3.6; this.shieldBlocks = 0; this.stagger = Math.max(this.stagger, 0.55); this.state = 'stagger'; this.game.fx.dmg(hp, 'GARDE BRISÉE', 'crit'); }
      return { dealt: 0, blocked: true };
    }
    let dmg = amount;
    if (opts.breakGuard && st.shield && facing > 0.12 && this.shieldBroken <= 0) { this.shieldBroken = 3.2; this.shieldBlocks = 0; }
    this.hp -= dmg; this.flash = 0.13; this.alert();
    const hp = this.headPos();
    const dirX = opts.dirX ?? (fromDx / fd), dirZ = opts.dirZ ?? (fromDz / fd);
    const knock = opts.knock ?? 4;
    this.vx += dirX * knock; this.vz += dirZ * knock;
    if (opts.launch) { this.vy = opts.launch; this.grounded = false; this.stagger = Math.max(this.stagger, 0.9); this.state = 'stagger'; }
    if (opts.stagger || opts.heavy) { this.stagger = Math.max(this.stagger, opts.stagger || 0.5); this.state = 'stagger'; }
    this.game.fx.spark(hp, opts.color ? 8 : 5, { color: opts.color || '#ffcf8a', speed: opts.heavy ? 7 : 5, life: 0.35 });
    this.game.fx.dmg(hp, `${opts.label || ''}${Math.round(dmg)}`, opts.cls || '');
    if (opts.onHit) opts.onHit(this);
    if (this.hp <= 0) this.die(opts);
    return { dealt: dmg, blocked: false };
  }
  die(opts = {}) {
    if (this.dead) return; this.dead = true; this.state = 'dead'; this.deathT = 0; this.tilt = 0; this.vx = (opts.dirX || 0) * 5; this.vz = (opts.dirZ || 0) * 5;
    this.group.scale.setScalar(1);
    this.game.onEnemyKilled(this);
  }
}

/* ================================================================== */
/*  BOSS — SKÖLL                                                      */
/* ================================================================== */
export class Boss {
  constructor(game, x, z) {
    this.game = game; this.isBoss = true; this.type = 'boss'; this.name = 'Sköll, Fléau du Crépuscule';
    this.rig = createBossModel(); this.group = this.rig.root; game.scene.add(this.group);
    this.x = x; this.z = z; this.y = surfaceHeight(x, z); this.yaw = Math.PI; this.home = { x, z };
    this.maxHp = 1500; this.hp = this.maxHp; this.radius = 2.2; this.dead = false; this.aggro = false; this.phase = 1;
    this.state = 'dormant'; this.stateT = 0; this.attackCd = 2; this.windT = 0; this.windMax = 1; this.attackKind = null; this.stagger = 0; this.staggerMeter = 0;
    this.walk = 0; this.flash = 0; this.enraged = false; this.attackCount = 0; this.deathT = 0; this.tilt = 0; this.leashT = 0; this.armL = 0; this.armR = 0;
    this.group.position.set(x, this.y, z); this.group.rotation.y = this.yaw;
    this.cult = 1.9;
  }
  pos() { return { x: this.x, y: this.y, z: this.z }; }
  headPos() { return { x: this.x, y: this.y + 3.4, z: this.z }; }
  alert() {
    if (this.dead || this.aggro) return; this.aggro = true; this.state = 'intro'; this.stateT = 1.6; this.attackCd = 1.2;
    this.game.onBossAggro(); this.game.audio.roar();
  }
  reset() {
    if (this.dead) return; this.aggro = false; this.state = 'dormant'; this.hp = this.maxHp; this.phase = 1; this.enraged = false; this.x = this.home.x; this.z = this.home.z; this.stagger = 0; this.staggerMeter = 0; this.game.onBossReset();
  }
  update(dt, time) {
    const rig = this.rig, p = this.game.player;
    if (this.dead) {
      this.deathT += dt; this.tilt = damp(this.tilt, 1.35, 1.5, dt); this.group.position.set(this.x, this.y - Math.min(0.8, this.deathT * 0.25), this.z); this.group.rotation.z = this.tilt; this.group.rotation.x = this.tilt * 0.35;
      return;
    }
    this.flash = Math.max(0, this.flash - dt);
    const dx = p.x - this.x, dz = p.z - this.z, d = Math.hypot(dx, dz) || 1;
    const dy = p.y - this.y;
    if (!this.aggro) {
      // dormant: subtle breathing; wakes when player enters arena
      this.walk += dt * 0.8; rig.body.position.y = Math.sin(this.walk) * 0.03; rig.armL.rotation.x = 0.05; rig.armR.rotation.x = 0.05; rig.head.rotation.x = 0.18 + Math.sin(this.walk * 0.7) * 0.03;
      if (dist2D(this.x, this.z, p.x, p.z) < 25 && p.alive && this.game.started && !this.game.over && (!this.game.canAwakenBoss || this.game.canAwakenBoss())) this.alert();
      return;
    }
    // leash check
    if (dist2D(this.home.x, this.home.z, p.x, p.z) > 44 || !p.alive) { this.leashT += dt; if (this.leashT > 2.2) { this.reset(); return; } } else this.leashT = 0;
    // phase 2
    if (this.phase === 1 && this.hp < this.maxHp * 0.52) {
      this.phase = 2; this.enraged = true; this.state = 'roar'; this.stateT = 1.4; this.attackCd = 1.2; this.rig.eyeMat.emissive.set('#ff5a2a'); this.rig.eyeMat.emissiveIntensity = 4;
      this.game.onBossPhase(this.phase); this.game.audio.roar();
      this.game.arena.braziers.forEach(b => b.mat.emissive.set('#ff7a3a'));
    }
    let vx = 0, vz = 0, desiredYaw = this.yaw, moving = false;
    if (this.stagger > 0) { this.stagger -= dt; if (this.stagger <= 0) { this.state = 'chase'; this.attackCd = 0.7; } }
    else if (this.state === 'intro') {
      this.stateT -= dt; desiredYaw = Math.atan2(dx, dz); rig.armL.rotation.x = -2.2 + Math.sin(time * 20) * 0.15; rig.armR.rotation.x = -2.2 + Math.sin(time * 20) * 0.15; rig.head.rotation.x = -0.45;
      if (this.stateT <= 0) { this.state = 'chase'; rig.head.rotation.x = 0; }
    } else if (this.state === 'roar') {
      this.stateT -= dt; rig.armL.rotation.x = -1.6 + Math.sin(time * 24) * 0.2; rig.armR.rotation.x = -1.6 + Math.sin(time * 24) * 0.2; rig.head.rotation.x = -0.5;
      this.game.fx.ringDust({ x: this.x, y: this.y, z: this.z }, 8, '#9fb4c0', 14);
      if (this.stateT <= 0) { this.state = 'chase'; rig.head.rotation.x = 0; this.summonAdds(); }
    } else if (this.state === 'chase') {
      desiredYaw = Math.atan2(dx, dz); this.attackCd -= dt;
      const speed = this.phase === 2 ? 4.0 : 3.0;
      if (d > 4.6 && !(dy > 7)) { vx = dx / d * speed; vz = dz / d * speed; moving = true; }
      if (this.attackCd <= 0) {
        const roll = Math.random();
        if (dy > 8 || d > 15) { this.startBossAttack(roll < 0.62 ? 'boulder' : 'zones', this.phase === 2 ? 0.55 : 0.7); }
        else if (d < 6.2) { this.startBossAttack(roll < (this.phase === 2 ? 0.62 : 0.55) ? 'slam' : (roll < 0.85 ? 'stomp' : 'boulder'), this.phase === 2 ? 0.75 : 0.95); }
        else if (roll < 0.42) this.startBossAttack('boulder', 0.65);
        else if (roll < 0.72) this.startBossAttack('zones', this.phase === 2 ? 0.6 : 0.75);
        else { vx = dx / d * speed * 1.5; vz = dz / d * speed * 1.5; moving = true; this.attackCd = 0.4; }
      }
    } else if (this.state === 'windup') {
      desiredYaw = dampAngle(this.yaw, Math.atan2(dx, dz), 2.5, dt); this.windT -= dt;
      const k = clamp(1 - this.windT / this.windMax, 0, 1);
      if (this.attackKind === 'slam') { rig.armR.rotation.x = -2.75 * k; rig.armL.rotation.x = -2.75 * k; rig.elbowR.rotation.x = -0.4 * k; rig.body.rotation.x = -0.18 * k; }
      else if (this.attackKind === 'boulder') { rig.armL.rotation.x = -2.5 * k; rig.body.rotation.x = -0.12 * k; }
      else if (this.attackKind === 'stomp') { rig.legR.rotation.x = -1.0 * k; rig.body.rotation.x = 0.1 * k; }
      else { rig.armL.rotation.x = -2.4 * k; rig.armR.rotation.x = -2.4 * k; rig.head.rotation.x = -0.3 * k; }
      if (this.windT <= 0) { this.resolveBossAttack(); }
    } else if (this.state === 'recover') {
      this.stateT -= dt; rig.armR.rotation.x = damp(rig.armR.rotation.x, 0.15, 5, dt); rig.armL.rotation.x = damp(rig.armL.rotation.x, 0.1, 5, dt); rig.body.rotation.x = damp(rig.body.rotation.x, 0, 5, dt); rig.elbowR.rotation.x = damp(rig.elbowR.rotation.x, -0.3, 5, dt);
      if (this.stateT <= 0) { this.state = 'chase'; }
    }
    // movement
    if (this.stagger > 0) { moving = false; rig.body.rotation.x = damp(rig.body.rotation.x, -0.25, 5, dt); rig.head.rotation.x = -0.35; rig.armL.rotation.x = damp(rig.armL.rotation.x, 0.4, 4, dt); rig.armR.rotation.x = damp(rig.armR.rotation.x, 0.5, 4, dt); }
    else if (this.state !== 'dormant') rig.head.rotation.x = damp(rig.head.rotation.x, 0, 5, dt);
    this.x += vx * dt; this.z += vz * dt;
    // keep inside arena bounds & resolve static colliders (only central ones matter; monoliths at radius 23 are outside clamp 20)
    const ax = this.x - this.home.x, az = this.z - this.home.z, ad = Math.hypot(ax, az);
    if (ad > 19.5) { this.x = this.home.x + ax / ad * 19.5; this.z = this.home.z + az / ad * 19.5; }
    const [nx, nz] = this.game.world.resolveCircle(this.x, this.z, this.radius * 0.7); this.x = nx; this.z = nz;
    // don't step on player
    if (d < this.radius + 1.2 && d > 0.01) { this.x -= dx / d * 1.2; this.z -= dz / d * 1.2; }
    this.y = damp(this.y, surfaceHeight(this.x, this.z), 10, dt); this.yaw = dampAngle(this.yaw, desiredYaw, 2.6, dt);
    // walk animation
    this.walk += dt * (moving ? (this.phase === 2 ? 4.0 : 3.0) : 1.1);
    const s = Math.sin(this.walk), c = Math.cos(this.walk), mv = moving ? 1 : 0;
    rig.legL.rotation.x = s * 0.55 * mv; rig.legR.rotation.x = -s * 0.55 * mv; rig.kneeL.rotation.x = Math.max(0, -c) * 0.75 * mv; rig.kneeR.rotation.x = Math.max(0, c) * 0.75 * mv;
    if (this.state !== 'windup' && this.state !== 'stagger' && this.state !== 'intro' && this.state !== 'roar' && this.state !== 'recover' && this.state !== 'dormant') { rig.armR.rotation.x = 0.15 - s * 0.28 * mv; rig.armL.rotation.x = 0.1 + s * 0.32 * mv; rig.elbowR.rotation.x = -0.3; rig.body.rotation.x = 0.1 * mv; rig.body.rotation.z = Math.sin(this.walk) * 0.04 * mv; }
    if (this.state === 'chase' || this.state === 'recover') rig.body.position.y = Math.abs(s) * 0.09 * mv;
    this.group.position.set(this.x, this.y, this.z); this.group.rotation.y = this.yaw; this.group.rotation.z = 0; this.group.rotation.x = 0;
    rig.tilt.rotation.x = 0;
  }
  startBossAttack(kind, windup) {
    this.state = 'windup'; this.attackKind = kind; this.windT = this.windMax = windup; this.attackCount++;
    const p = this.game.player, fx = this.game.fx;
    if (kind === 'slam') {
      const ax = this.x + Math.sin(this.yaw) * 4.2, az = this.z + Math.cos(this.yaw) * 4.2, ay = surfaceHeight(ax, az);
      this.slamPoint = { x: ax, z: az };
      fx.telegraph(ax, ay, az, 5.4, windup, '#ff8a4a', () => {
        fx.shockwave({ x: ax, y: ay, z: az }, 5.8, '#ffb06a', { life: 0.55 }); fx.crater({ x: ax, y: ay, z: az }, 3.2); fx.ringDust({ x: ax, y: ay, z: az }, 4.5, '#b7a58d', 18);
        this.game.addShake(0.8); this.game.audio.impact(1.7); this.game.audio.boom();
        if (dist2D(ax, az, p.x, p.z) < 5.5 && Math.abs(p.y - ay) < 3.2) this.game.damagePlayer(24, { x: ax, z: az, kind: 'slam', knock: 13 });
      }, false);
    } else if (kind === 'boulder') {
      fx.telegraph(p.x, surfaceHeight(p.x, p.z), p.z, 2.4, windup, '#ffb36a', () => {}, false);
    } else if (kind === 'stomp') {
      fx.telegraph(this.x, this.y, this.z, 9.5, windup, '#ff8a4a', () => {}, false);
    } else if (kind === 'zones') {
      // lightning zones handled at resolve for phase 2, pre-telegraph one near player
    }
    this.game.audio.whoosh();
  }
  resolveBossAttack() {
    const p = this.game.player, fx = this.game.fx, g = this.game, kind = this.attackKind;
    this.state = 'recover'; this.stateT = 0.55; this.attackCd = this.phase === 2 ? rand(0.8, 1.5) : rand(1.3, 2.1);
    if (kind === 'boulder') {
      // throw 1 boulder (2 in phase 2)
      const n = this.phase === 2 ? 2 : 1;
      for (let i = 0; i < n; i++) {
        const delay = i * 0.18;
        setTimeout(() => { if (!this.dead && this.aggro) this.throwBoulder(i === 0 ? 0 : rand(-4, 4)); }, delay * 1000);
      }
    } else if (kind === 'stomp') {
      fx.shockwave({ x: this.x, y: this.y, z: this.z }, 10, '#ffb06a', { life: 0.65 }); fx.shockwave({ x: this.x, y: this.y, z: this.z }, 10, '#ffffff', { life: 0.5, delay: 0.12 });
      fx.ringDust({ x: this.x, y: this.y, z: this.z }, 8, '#b7a58d', 26); g.addShake(0.9); g.audio.boom(); g.audio.thunder(0.5);
      const d = dist2D(this.x, this.z, p.x, p.z);
      if (d < 10 && p.y - this.y < 2.2) g.damagePlayer(20, { x: this.x, z: this.z, kind: 'slam', knock: 12 });
    } else if (kind === 'zones') {
      const n = this.phase === 2 ? 4 : 3;
      for (let i = 0; i < n; i++) {
        const ox = i === 0 ? 0 : rand(-7, 7), oz = i === 0 ? 0 : rand(-7, 7);
        const [px, pz] = clampToArena(p.x + ox, p.z + oz, this.home), py = surfaceHeight(px, pz);
        fx.telegraph(px, py, pz, 3.7, 1.0 + i * 0.12, '#ff9a5a', () => {
          const from = { x: px + rand(-3, 3), y: py + 70, z: pz + rand(-3, 3) };
          fx.bolt(from, { x: px, y: py + 0.2, z: pz }, { color: '#ffb469', life: 0.3, branches: 2, sparkCount: 16, jag: 0.1, flash: 130 });
          fx.shockwave({ x: px, y: py, z: pz }, 4.2, '#ffb06a', { life: 0.45 }); g.addShake(0.5); g.audio.thunder(0.9);
          if (dist2D(px, pz, p.x, p.z) < 3.9) g.damagePlayer(this.phase === 2 ? 22 : 17, { x: px, z: pz, kind: 'lightning', knock: 7 });
        }, false);
      }
    }
    this.attackKind = null;
  }
  throwBoulder(offX = 0) {
    const p = this.game.player, g = this.game;
    const hx = this.x - Math.sin(this.yaw) * -2.2 + Math.sin(this.yaw + 1.567) * 1.5, hy = this.y + 6.8, hz = this.z - Math.cos(this.yaw) * -2.2 + Math.cos(this.yaw + 1.567) * 1.5;
    const tx = p.x + offX + (p.vx || 0) * 0.55, tz = p.z + offX * 0.5 + (p.vz || 0) * 0.55, ty = surfaceHeight(tx, tz) + 0.8;
    const T = 1.25, dx = tx - hx, dy = ty - hy, dz = tz - hz;
    g.spawnProjectile({ type: 'boulder', x: hx, y: hy, z: hz, vx: dx / T, vy: dy / T + 0.5 * 20 * T, vz: dz / T, gravity: 20, damage: 21, owner: this, target: { x: tx, z: tz } });
    g.audio.whoosh();
  }
  summonAdds() {
    const g = this.game;
    for (let i = 0; i < 2; i++) {
      const a = this.yaw + (i === 0 ? 1.2 : -1.2), rr = 13;
      const [x, z] = clampToArena(this.x + Math.sin(a) * rr, this.z + Math.cos(a) * rr, this.home);
      g.spawnEnemy({ type: i === 0 ? 'raider' : 'archer', x, z, bossAdd: true, aggro: true });
      g.fx.bolt({ x, y: surfaceHeight(x, z) + 40, z }, { x, y: surfaceHeight(x, z) + 0.2, z }, { color: '#ffb469', life: 0.25 });
    }
    g.say('Sköll appelle ses serviteurs !');
  }
  takeDamage(amount, opts = {}) {
    if (this.dead) return { dealt: 0, blocked: false };
    if (!this.aggro) this.alert();
    let dmg = amount;
    if (opts.lightning) dmg *= 1.25;
    this.hp -= dmg; this.flash = 0.1;
    if (opts.launch) this.staggerMeter += 12; else this.staggerMeter += dmg * (opts.heavy ? 0.55 : 0.22);
    this.game.fx.spark(this.headPos(), opts.heavy ? 10 : 5, { color: opts.color || '#ffcf8a', speed: 7, life: 0.4 });
    this.game.fx.dmg({ x: this.x + rand(-0.6, 0.6), y: this.y + 5.4, z: this.z + rand(-0.4, 0.4) }, `${opts.label || ''}${Math.round(dmg)}`, opts.cls || 'crit');
    if (this.staggerMeter > (this.phase === 2 ? 260 : 210) && this.stagger <= 0 && this.state !== 'intro' && this.state !== 'roar') {
      this.stagger = 1.7; this.staggerMeter = 0; this.state = 'windup'; this.windT = 99; // set so update's stagger branch takes over; reset below
      this.state = 'chase'; this.attackCd = 2.2; this.game.say('Sköll vacille !'); this.game.audio.roar();
    }
    if (this.hp <= 0) { this.hp = 0; this.die(); }
    return { dealt: dmg, blocked: false };
  }
  die() {
    if (this.dead) return; this.dead = true; this.aggro = false; this.deathT = 0; this.tilt = 0; this.state = 'dead';
    this.game.onBossDefeated(this);
  }
}
function clampToArena(x, z, home, R = 18.5) { const dx = x - home.x, dz = z - home.z, d = Math.hypot(dx, dz); return d > R ? [home.x + dx / d * R, home.z + dz / d * R] : [x, z]; }

/* ================================================================== */
/*  PROJECTILES & PICKUPS                                             */
/* ================================================================== */
export class Projectile {
  constructor(game, def) {
    this.game = game; this.type = def.type; this.x = def.x; this.y = def.y; this.z = def.z; this.vx = def.vx; this.vy = def.vy; this.vz = def.vz; this.gravity = def.gravity ?? 6;
    this.damage = def.damage || 10; this.owner = def.owner || null; this.from = 'enemy'; this.life = 6; this.radius = this.type === 'boulder' ? 0.85 : 0.25; this.dead = false; this.target = def.target || null;
    if (this.type === 'boulder') { this.mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 0), mat('#59605f', 0.92)); this.mesh.castShadow = true; }
    else this.mesh = createArrow();
    this.mesh.position.set(this.x, this.y, this.z); game.scene.add(this.mesh); this.spin = rand(0.2, 1);
  }
  update(dt) {
    if (this.dead) return;
    if (this.from === 'player') { // reflected arrow
      const e = this.game.nearestEnemyTo(this.x, this.z, 40, this.owner);
      if (e) { const dx = e.x - this.x, dz = e.z - this.z, d = Math.hypot(dx, dz) || 1; this.vx = damp(this.vx, dx / d * 34, 4, dt); this.vz = damp(this.vz, dz / d * 34, 4, dt); this.vy = damp(this.vy, (e.y + 1.3 - this.y) / Math.max(0.25, d / 34), 4, dt); }
    }
    this.vy -= this.gravity * dt; this.x += this.vx * dt; this.y += this.vy * dt; this.z += this.vz * dt; this.life -= dt;
    this.mesh.position.set(this.x, this.y, this.z);
    if (this.type === 'arrow') { const sp = Math.hypot(this.vx, this.vy, this.vz) || 1; this.mesh.lookAt(this.x + this.vx / sp, this.y + this.vy / sp, this.z + this.vz / sp); }
    else { this.mesh.rotation.x += dt * 4; this.mesh.rotation.z += dt * 3; }
    const p = this.game.player;
    // trail for reflected arrows
    if (this.from === 'player') this.game.fx.trail({ x: this.x, y: this.y, z: this.z }, '#8fe6ff', 1, 0.5);
    // hit player
    if (this.from === 'enemy' && p.alive) {
      const py = p.y + 1.1, d = Math.hypot(this.x - p.x, this.y - py, this.z - p.z);
      if (d < this.radius + 0.85) {
        if (this.type === 'boulder') {
          if (p.parryRequest && p.parryRequest(this.x, this.z) === 'parry') { this.shatter(true); return; }
          const res = this.game.damagePlayer(this.damage, { x: this.x - this.vx * 0.2, z: this.z - this.vz * 0.2, kind: 'boulder', knock: 13 });
          this.shatter(res === 'blocked');
        } else {
          const res = this.game.damagePlayer(this.damage, { x: this.x - this.vx * 0.1, z: this.z - this.vz * 0.1, kind: 'arrow', projectile: this });
          if (res === 'parried') { this.reflect(); return; }
          this.dead = true; this.game.scene.remove(this.mesh);
        }
        return;
      }
    }
    // hit enemy (reflected & player projectiles)
    if (this.from === 'player') {
      const e = this.game.nearestEnemyTo(this.x, this.z, 2.6, null, 2.4, this.y); const b = this.game.boss;
      let hit = null;
      if (b && b.aggro && !b.dead && Math.hypot(b.x - this.x, b.z - this.z) < 3.0 && Math.abs(this.y - (b.y + 2.5)) < 3.2) hit = b;
      if (!hit && e) hit = e;
      if (hit) {
        hit.takeDamage(32, { lightning: true, color: '#8fe6ff', knock: 6, stagger: 0.5, label: '', cls: 'crit' });
        this.game.fx.spark({ x: this.x, y: this.y, z: this.z }, 12, { color: '#8fe6ff', speed: 7 }); this.dead = true; this.game.scene.remove(this.mesh); return;
      }
    }
    // hit ground
    const g = surfaceHeight(this.x, this.z) + (this.type === 'boulder' ? 0.8 : 0.08);
    if (this.y <= g) {
      if (this.type === 'boulder') {
        const gp = { x: this.x, y: g - 0.8, z: this.z };
        this.game.fx.shockwave(gp, 3.2, '#ffb06a', { life: 0.4 }); this.game.fx.dustBurst(gp, 10, { radius: 1.5, speed: 4.5 }); this.game.fx.crater(gp, 1.8); this.game.audio.impact(1.2); this.game.addShake(0.35);
        if (p.alive && dist2D(p.x, p.z, this.x, this.z) < 3.0 && Math.abs(p.y - gp.y) < 2.6) this.game.damagePlayer(Math.round(this.damage * 0.65), { x: this.x, z: this.z, kind: 'boulder', knock: 9 });
      } else this.game.fx.dustBurst({ x: this.x, y: g, z: this.z }, 2, { size: 0.5, life: 0.4 });
      this.dead = true; this.game.scene.remove(this.mesh); return;
    }
    if (this.life <= 0) this.shatter(false);
  }
  reflect() { this.from = 'player'; this.owner = null; this.damage = 34; this.gravity = 0.5; this.life = 3.5; this.game.fx.spark({ x: this.x, y: this.y, z: this.z }, 10, { color: '#ffe2a0', speed: 7 }); }
  shatter(parried) {
    this.dead = true; this.game.scene.remove(this.mesh);
    this.game.fx.spark({ x: this.x, y: this.y, z: this.z }, parried ? 18 : 10, { color: parried ? '#ffe2a0' : '#c9b08a', speed: 8 }); this.game.fx.dustBurst({ x: this.x, y: this.y - 0.5, z: this.z }, 6, { radius: 1.2 }); this.game.audio.impact(0.8);
  }
}

export class Pickup {
  constructor(game, type, x, y, z) {
    this.game = game; this.type = type; this.x = x; this.y = y; this.z = z; this.vy = 4.5; this.vx = rand(-1.5, 1.5); this.vz = rand(-1.5, 1.5); this.t = rand(TAU); this.life = 45; this.dead = false;
    if (type === 'energy') { this.mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), glowMat('#6fdcff', 2.4)); }
    else if (type === 'health') { this.mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 0), glowMat('#ff6b58', 2.0)); }
    else { this.mesh = new THREE.Mesh(new THREE.SphereGeometry(0.24, 7, 5), mat('#d79a52', 0.85)); this.mesh.scale.set(1.3, 0.75, 0.85); }
    this.mesh.position.set(x, y, z); game.scene.add(this.mesh);
  }
  update(dt) {
    if (this.dead) return;
    this.life -= dt; this.t += dt;
    const p = this.game.player, dx = p.x - this.x, dz = p.z - this.z, d = Math.hypot(dx, dz);
    if (d < 6 && p.alive) { this.x += dx / d * dt * 9; this.z += dz / d * dt * 9; this.y = damp(this.y, p.y + 1.1, 6, dt); }
    else {
      const g = surfaceHeight(this.x, this.z) + 0.5;
      if (this.y > g + 0.02) { this.vy -= 18 * dt; this.y += this.vy * dt; this.x += this.vx * dt; this.z += this.vz * dt; } else { this.y = g + Math.sin(this.t * 3) * 0.12; }
    }
    this.mesh.position.set(this.x, this.y, this.z); this.mesh.rotation.y += dt * 2.2;
    if (d < 1.5 && Math.abs(p.y + 1 - this.y) < 2.2) {
      if (this.type === 'energy') { p.energy = Math.min(p.maxEnergy, p.energy + 14); this.game.fx.dmg({ x: this.x, y: this.y + 0.7, z: this.z }, '+14 ÉNERGIE', 'energy'); }
      else if (this.type === 'health') { this.game.healPlayer(16); }
      else { this.game.addFood(1); this.game.fx.dmg({ x: this.x, y: this.y + 0.7, z: this.z }, '+1 PAIN', 'gold'); }
      this.game.audio.pickup(); this.game.fx.spark({ x: this.x, y: this.y, z: this.z }, 8, { color: this.type === 'health' ? '#ff8c78' : '#9fe6ff', speed: 4 }); this.dead = true; this.game.scene.remove(this.mesh); return;
    }
    if (this.life <= 0) { this.dead = true; this.game.scene.remove(this.mesh); }
  }
}
