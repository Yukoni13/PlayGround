// Enemies, boss, NPCs, rescue groups, projectiles and telegraphed strikes
import * as THREE from 'three';
import { ENEMY_DEFS, POI_BY_ID, RESCUES } from './data.js';
import { heightAt, WATER_Y } from './terrain.js';
import { createEnemyModel, createWolfModel, createVillager } from './models.js';
import { TAU, clamp, lerp, damp, dampAngle, rand, pick, smoothstep } from './utils.js';

const _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3();
const _q = new THREE.Quaternion();
const UP = new THREE.Vector3(0, 1, 0);

function clean(obj) { return { ...obj }; }
function angleDelta(a, b) { return ((b - a + Math.PI) % TAU + TAU) % TAU - Math.PI; }

/* ============================== MARKERS ============================== */
export function makeMarkerSprite(glyph, color = '#f2c46a', scale = 1) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 6, 64, 64, 60);
  grd.addColorStop(0, 'rgba(10,14,22,0.88)'); grd.addColorStop(0.72, 'rgba(10,14,22,0.72)'); grd.addColorStop(1, 'rgba(10,14,22,0)');
  g.fillStyle = grd; g.beginPath(); g.arc(64, 64, 60, 0, TAU); g.fill();
  g.strokeStyle = color; g.lineWidth = 5; g.shadowColor = color; g.shadowBlur = 16;
  g.beginPath(); g.arc(64, 64, 45, 0, TAU); g.stroke();
  g.shadowBlur = 8; g.fillStyle = color; g.font = '700 66px Georgia, "Times New Roman", serif';
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(glyph, 64, 69);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: true, fog: false });
  const sp = new THREE.Sprite(mat); sp.scale.setScalar(1.15 * scale); sp.renderOrder = 12;
  return sp;
}

/* ============================== ENEMY ============================== */
class Enemy {
  constructor(mgr, type, x, z, groupKey, opts = {}) {
    this.mgr = mgr; this.game = mgr.game; this.type = type; this.def = ENEMY_DEFS[type] || ENEMY_DEFS.draugr;
    this.id = ++mgr.nextId; this.groupKey = groupKey; this.isBoss = false;
    this.rig = createEnemyModel(type);
    this.root = this.rig.root; this.root.visible = true;
    this.height = this.rig.height || 2.5;
    this.scale = this.rig.model?.scale?.x || 1;
    this.radius = (this.def.radius || 0.8) * (this.scale > 1.2 ? 1.08 : 1);
    this.maxHp = Math.round((this.def.hp || 50) * (opts.hpMul || 1));
    this.hp = this.maxHp;
    this.pos = new THREE.Vector3(x, heightAt(x, z), z);
    this.home = new THREE.Vector3(x, this.pos.y, z);
    this.yaw = opts.yaw ?? rand(0, TAU);
    this.vel = new THREE.Vector2();
    this.knock = new THREE.Vector2();
    this.state = 'idle'; this.stateT = 0; this.aggro = false; this.attackCd = rand(0.6, 1.6);
    this.stunT = 0; this.flash = 0; this.showBarT = 0; this.hitDone = false; this.fired = false;
    this.dead = false; this.deadT = 0; this.deadRemoved = false;
    this.wanderT = rand(1, 4); this.wander = new THREE.Vector2(x, z); this.wanderR = opts.wanderR ?? 2.6;
    this.leash = opts.leash ?? 36; this.aggroR = opts.aggroR ?? this.def.aggro; this.homeR = opts.homeR ?? 2.2;
    this.speedMul = 1; this.dmgMul = 1; this.strip = opts.strip || null;
    this.shieldBlocked = false; this.lastHitSfx = 0; this.stepT = rand(0, 0.4);
    this.barVisible = false;
    this.root.position.copy(this.pos); this.root.rotation.y = this.yaw;
    this.rig.bar.visible = false;
    mgr.scene.add(this.root);
  }

  get alive() { return !this.dead; }
  get center() { return _v.set(this.pos.x, this.pos.y + this.height * 0.52, this.pos.z); }
  get topY() { return this.pos.y + this.height; }
  facingDot(x, z) { const dx = x - this.pos.x, dz = z - this.pos.z; const d = Math.hypot(dx, dz) || 1; return (Math.sin(this.yaw) * dx + Math.cos(this.yaw) * dz) / d; }

  sayBar(show = true) { this.showBarT = Math.max(this.showBarT, show ? 5 : 0); }

  alertGroup(fromPos = this.pos, radius = 18) {
    this.mgr.alertGroup(this.groupKey, fromPos, radius, this);
  }

  enterChase() {
    if (this.dead) return;
    if (!this.aggro) { this.aggro = true; this.alertGroup(this.pos, 15); }
    if (this.state !== 'stunned') { this.state = 'chase'; this.stateT = 0; }
    this.showBarT = 5;
    this.game.lastCombatT = this.game.time;
  }

  setStun(t) {
    if (this.dead || this.isBoss) return;
    this.stunT = Math.max(this.stunT, t);
    this.state = 'stunned'; this.stateT = 0; this.vel.set(0, 0);
    this.showBarT = Math.max(this.showBarT, 4);
  }

  /** Raw damage application. Returns actual damage dealt. */
  takeDamage(amount, opts = {}) {
    if (this.dead) return 0;
    let dmg = Math.max(0, amount);
    const src = opts.sourcePos || (opts.dir ? { x: this.pos.x - opts.dir.x, z: this.pos.z - opts.dir.z } : this.game.player.pos);
    this.shieldBlocked = false;
    if (this.type === 'brute' && !opts.ignoreShield && this.stunT <= 0) {
      const dot = this.facingDot(src.x, src.z);
      if (dot > 0.2) {
        this.shieldBlocked = true;
        dmg *= 0.16;
        this.flash = 0.35;
        const hit = _v2.set(this.pos.x + Math.sin(this.yaw) * 1.1, this.pos.y + 1.35, this.pos.z + Math.cos(this.yaw) * 1.1);
        this.game.fx.burst(hit, { count: 7, colors: [0xffe2a8, 0xffb35a, 0xd9f7ff], speed: 6, life: 0.32, size: 0.2, gravity: -8 });
        this.game.fx.flash(hit, 0xffd27a, 1.6, 0.14, 0.9);
        this.enterChase();
      }
    }
    this.hp -= dmg;
    this.flash = Math.max(this.flash, 0.95);
    this.showBarT = 5;
    this.enterChase();
    if (opts.stun && !this.shieldBlocked && this.type !== 'brute') this.setStun(opts.stun);
    else if (opts.stun && this.type === 'brute' && (opts.ignoreShield || this.stunT > 0)) this.setStun(opts.stun);
    if (opts.knock && !this.shieldBlocked) {
      const k = opts.knock; const km = opts.knockPower ?? 1;
      this.knock.x += k.x * km; this.knock.z += k.z * km;
    }
    // floating number
    const cls = opts.cls || (opts.type === 'lightning' ? 'dmg-lightning' : opts.type === 'unarmed' ? 'dmg-phys' : 'dmg-hammer');
    if (dmg >= 1) this.game.floatText(this.topY + 0.35, this.pos.x, this.pos.z, Math.round(dmg), cls, opts.crit);
    this.game.onDamageDealt(dmg, opts.type || 'hammer', this);
    if (this.hp <= 0) {
      this.hp = 0;
      this.die(opts);
    }
    return dmg;
  }

  die(opts = {}) {
    if (this.dead) return;
    this.dead = true; this.state = 'dead'; this.deadT = 0; this.aggro = false; this.showBarT = 0;
    this.rig.bar.visible = false; this.barVisible = false;
    const center = _v.set(this.pos.x, this.pos.y + this.height * 0.5, this.pos.z).clone();
    this.game.fx.smoke(center, 9, 0x6f665c, 1, 1.2);
    this.game.fx.burst(center, { count: 16, colors: [0xffb35a, 0xff6a2a, 0x8fe6ff], speed: 7, life: 0.65, size: 0.24, gravity: -7 });
    this.game.fx.electricBurst(center, { color: 0x8fe6ff, radius: 1.8, count: 3, width: 0.1, life: 0.2 });
    this.mgr.onEnemyDeath(this, opts);
  }

  updateDead(dt) {
    this.deadT += dt;
    if (this.deadRemoved) return;
    const rig = this.rig;
    if (this.type === 'wolf') {
      rig.model.rotation.z = Math.min(1.45, this.deadT * 3.2);
      rig.model.position.y = -Math.min(0.35, this.deadT * 0.4);
      this.root.position.y = this.pos.y - Math.max(0, this.deadT - 1.8) * 1.1;
      rig.update(dt, { time: this.game.time, moving: false, attackState: 'idle', attackT: 0, camera: this.game.camera, hpRatio: 0, flash: 0, flashT: 0, runSpeed: 0 });
    } else {
      rig.update(dt, { time: this.game.time, moving: false, attackState: 'idle', attackT: 0, camera: this.game.camera, hpRatio: 0, flash: 0, deadT: this.deadT, runSpeed: 0 });
      if (this.deadT > 2.2) this.root.position.y = this.pos.y - (this.deadT - 2.2) * 0.9;
    }
    if (this.deadT > 3.8) {
      this.deadRemoved = true; this.root.visible = false;
      this.mgr.scene.remove(this.root);
    }
  }

  meleeStrike() {
    const game = this.game, pl = game.player;
    if (pl.dead) return;
    const dx = pl.pos.x - this.pos.x, dz = pl.pos.z - this.pos.z; const dist = Math.hypot(dx, dz);
    if (dist > (this.def.range + 0.95) || Math.abs(pl.pos.y - this.pos.y) > 3.2) return;
    if (this.facingDot(pl.pos.x, pl.pos.z) < -0.15) return;
    const res = game.damagePlayer(this.def.damage * this.dmgMul, this.pos, { enemy: this, kind: 'melee' });
    if (res === 'parried') { this.setStun(1.9); }
  }

  updateIdle(dt) {
    const game = this.game, p = game.player.pos;
    const dx = p.x - this.pos.x, dz = p.z - this.pos.z; const dist = Math.hypot(dx, dz);
    if (!game.player.dead) {
      const dy = p.y - this.pos.y;
      if (dist < this.aggroR && Math.abs(dy) < 8) {
        // archers / all notice fairly quickly; tiny random reaction stagger handled by aggro poll
        this.enterChase(); return;
      }
      // if the player is attacking very close, still notice
      if (dist < 6 && Math.abs(dy) < 5) { this.enterChase(); return; }
    }
    this.wanderT -= dt;
    if (this.wanderT <= 0) {
      this.wanderT = rand(2.5, 6.5);
      const a = rand(0, TAU), r = rand(0.4, this.wanderR);
      this.wander.set(this.home.x + Math.sin(a) * r, this.home.z + Math.cos(a) * r);
    }
    const wx = this.wander.x - this.pos.x, wz = this.wander.y - this.pos.z; const wd = Math.hypot(wx, wz);
    if (wd > 0.5) {
      const sp = (this.def.speed || 3.5) * 0.26;
      this.vel.x = damp(this.vel.x, (wx / wd) * sp, 5, dt);
      this.vel.y = damp(this.vel.y, (wz / wd) * sp, 5, dt);
      this.yaw = dampAngle(this.yaw, Math.atan2(wx, wz), 5, dt);
    } else {
      this.vel.x = damp(this.vel.x, 0, 8, dt); this.vel.y = damp(this.vel.y, 0, 8, dt);
    }
  }

  moveToward(tx, tz, speed, dt, rate = 9) {
    const dx = tx - this.pos.x, dz = tz - this.pos.z; const d = Math.hypot(dx, dz) || 1;
    this.vel.x = damp(this.vel.x, (dx / d) * speed, rate, dt);
    this.vel.y = damp(this.vel.y, (dz / d) * speed, rate, dt);
    this.yaw = dampAngle(this.yaw, Math.atan2(dx, dz), 7, dt);
  }

  update(dt) {
    const game = this.game;
    if (this.dead) { this.updateDead(dt); return; }
    this.flash = Math.max(0, this.flash - dt * 4.2);
    this.showBarT -= dt; this.attackCd -= dt;
    const pl = game.player, p = pl.pos;
    const dx = p.x - this.pos.x, dz = p.z - this.pos.z; const dist = Math.hypot(dx, dz);
    const dy = p.y - this.pos.y;

    // base movement integration (vel + knockback)
    const kd = Math.exp(-7 * dt);
    this.knock.multiplyScalar(kd);
    this.pos.x += (this.vel.x + this.knock.x) * dt; this.pos.z += (this.vel.y + this.knock.y) * dt;

    if (this.stunT > 0) {
      this.stunT -= dt; this.state = 'stunned'; this.stateT += dt;
      this.vel.x = damp(this.vel.x, 0, 10, dt); this.vel.y = damp(this.vel.y, 0, 10, dt);
      if (this.stunT <= 0) { this.stunT = 0; this.state = this.aggro ? 'chase' : 'idle'; this.stateT = 0; this.attackCd = Math.max(this.attackCd, 0.45); }
    } else if (this.state === 'idle') {
      this.updateIdle(dt);
    } else if (this.state === 'return') {
      const hx = this.home.x - this.pos.x, hz = this.home.z - this.pos.z; const hd = Math.hypot(hx, hz);
      if (hd < 1.4) { this.hp = this.maxHp; this.state = 'idle'; this.aggro = false; this.vel.set(0, 0); this.yaw = rand(0, TAU); this.showBarT = 0; }
      else this.moveToward(this.home.x, this.home.z, (this.def.speed || 3.5) * 0.9, dt);
    } else if (this.state === 'chase') {
      const homeD = Math.hypot(this.pos.x - this.home.x, this.pos.z - this.home.z);
      if (pl.dead || homeD > this.leash || (dist > 46 && this.aggro)) {
        this.state = 'return'; this.aggro = false; this.showBarT = 0; this.vel.set(0, 0);
      } else {
        const lockedOn = Math.abs(dy) < 7.5;
        if (this.type === 'archer') {
          this.aggroR = 28;
          const wantNear = 9, wantFar = 15.5;
          if (dist < wantNear) this.moveToward(this.pos.x - dx, this.pos.z - dz, (this.def.speed || 3.5), dt, 6);
          else if (dist > wantFar) this.moveToward(p.x, p.z, (this.def.speed || 3.5), dt, 6);
          else {
            const side = Math.sin(game.time * 0.9 + this.id * 1.7) * 0.5;
            this.vel.x = damp(this.vel.x, (-dz / (dist || 1)) * side, 4, dt);
            this.vel.y = damp(this.vel.y, (dx / (dist || 1)) * side, 4, dt);
          }
          this.yaw = dampAngle(this.yaw, Math.atan2(dx, dz), 7, dt);
          if (this.attackCd <= 0 && dist < 22.5 && Math.abs(dy) < 15 && lockedOn) {
            this.state = 'windup'; this.stateT = 0; this.fired = false;
            this.vel.scale(0.3);
          }
        } else {
          const want = this.def.range || 2.6;
          if (dist > want * 0.9 || Math.abs(dy) > 1.8) {
            const sp = (this.def.speed || 3.8) * this.speedMul * (this.aggro ? 1 : 0.6);
            this.moveToward(p.x, p.z, sp, dt, 9);
          } else {
            this.vel.x = damp(this.vel.x, 0, 12, dt); this.vel.y = damp(this.vel.y, 0, 12, dt);
            this.yaw = dampAngle(this.yaw, Math.atan2(dx, dz), 10, dt);
            if (this.attackCd <= 0 && Math.abs(dy) < 3.4) {
              this.state = 'windup'; this.stateT = 0; this.hitDone = false; this.vel.scale(0.2);
            }
          }
        }
      }
    } else if (this.state === 'windup') {
      this.stateT += dt;
      const dur = this.def.windup || 0.6;
      if (!this.fired || this.type !== 'archer') this.yaw = dampAngle(this.yaw, Math.atan2(dx, dz), 6, dt);
      this.vel.x = damp(this.vel.x, 0, 12, dt); this.vel.y = damp(this.vel.y, 0, 12, dt);
      if (this.stateT >= dur) {
        this.state = 'strike'; this.stateT = 0; this.hitDone = false;
        if (this.type === 'archer') this.fireProjectile();
      }
    } else if (this.state === 'strike') {
      this.stateT += dt;
      if (this.type === 'archer') {
        if (this.stateT >= 0.26) {
          this.state = 'recover'; this.stateT = 0;
          this.attackCd = (this.def.cooldown || 2) * rand(0.9, 1.15);
        }
      } else {
        // short lunge
        const sp = this.type === 'wolf' ? 5.5 : 3.0;
        this.vel.x = damp(this.vel.x, Math.sin(this.yaw) * sp, 12, dt);
        this.vel.y = damp(this.vel.y, Math.cos(this.yaw) * sp, 12, dt);
        if (!this.hitDone && this.stateT >= 0.1) { this.hitDone = true; this.meleeStrike(); }
        if (this.stateT >= 0.32) { this.state = 'recover'; this.stateT = 0; this.attackCd = (this.def.cooldown || 1.3) * rand(0.88, 1.18) + 0.2; }
      }
    } else if (this.state === 'recover') {
      this.stateT += dt;
      this.vel.x = damp(this.vel.x, 0, 9, dt); this.vel.y = damp(this.vel.y, 0, 9, dt);
      if (this.stateT >= 0.26) { this.state = 'chase'; this.stateT = 0; }
    }

    // terrain & collisions
    this.pos.y = heightAt(this.pos.x, this.pos.z);
    const r = this.radius * 0.82;
    this.mgr.resolveCircle(this.pos, r, this.pos.y);
    // keep within soft world bounds
    const rr = Math.hypot(this.pos.x, this.pos.z);
    if (rr > 210) { this.pos.x *= 210 / rr; this.pos.z *= 210 / rr; }
    this.root.position.copy(this.pos); this.root.rotation.y = this.yaw;

    // rig animation state
    const moving = Math.hypot(this.vel.x, this.vel.y) > 0.55;
    const attackState = this.state === 'windup' ? 'windup' : this.state === 'strike' ? 'strike' : this.state === 'stunned' ? 'stunned' : 'idle';
    let attackT = 0;
    if (this.state === 'windup') attackT = clamp(this.stateT / (this.def.windup || 0.6), 0, 1);
    else if (this.state === 'strike') attackT = clamp(this.stateT / 0.32, 0, 1);
    this.rig.update(dt, {
      time: game.time, moving, runSpeed: (this.def.speed || 4) * 1.15, attackState, attackT,
      camera: game.camera, hpRatio: clamp(this.hp / this.maxHp, 0, 1), flash: this.flash, deadT: 0,
    });
    const showBar = this.aggro && this.showBarT > 0 && !this.dead;
    if (showBar !== this.barVisible) { this.rig.bar.visible = showBar; this.barVisible = showBar; }
    if (showBar) { this.rig.bar.visible = true; }
  }

  fireProjectile() {
    const pl = this.game.player;
    const origin = new THREE.Vector3(this.pos.x + Math.sin(this.yaw) * 0.7, this.pos.y + 1.75 * (this.scale || 1), this.pos.z + Math.cos(this.yaw) * 0.7);
    const target = _v.set(pl.pos.x + pl.vel.x * 0.22, pl.pos.y + 1.25, pl.pos.z + pl.vel.z * 0.22);
    const dir = target.sub(origin).normalize();
    this.mgr.spawnProjectile(this, origin, dir, 14.5, this.def.damage * this.dmgMul);
    this.game.audio.zap(0.45);
    this.game.fx.flash(origin, 0xff9a3c, 2.2, 0.18, 0.9);
  }
}

/* ============================== BOSS — FENRIR ============================== */
class Boss {
  constructor(mgr, arena) {
    this.mgr = mgr; this.game = mgr.game; this.isBoss = true; this.isFenrir = true;
    this.id = ++mgr.nextId; this.type = 'fenrir'; this.groupKey = 'boss';
    this.arena = arena; this.def = { name: 'Fenrir, le Dévoreur', hp: 920, speed: 5.1, radius: 2.6, xp: 600, range: 5.2 };
    this.rig = createWolfModel(2.35, 0x1c212c, 0x6fe3ff, true);
    this.root = this.rig.root; this.height = this.rig.height;
    this.pos = new THREE.Vector3(arena.x, heightAt(arena.x, arena.z - 2.5), arena.z - 2.5);
    this.home = this.pos.clone(); this.home.y = arena.y;
    this.maxHp = this.def.hp; this.hp = this.maxHp; this.radius = 2.6;
    this.yaw = 0; this.phase = 1; this.awake = false; this.dead = false; this.deadT = 0;
    this.state = 'idle'; this.stateT = 0; this.flash = 0; this.invulnT = 0; this.attackCd = 1.2;
    this.howlCd = rand(5, 8); this.chargeCd = rand(3.5, 5.5); this.meteorCd = rand(2.5, 4);
    this.chargeDir = new THREE.Vector2(0, 1); this.chargeSpeed = 24; this.chargeHit = false;
    this.adds = []; this.dmgMul = 1; this.walkPhase = 0; this.deathReported = false;
    this.rig.bar.visible = false; this.root.visible = false;
    this.root.position.copy(this.pos); this.root.rotation.y = this.yaw;
    mgr.scene.add(this.root);
  }
  get alive() { return !this.dead; }
  get center() { return _v.set(this.pos.x, this.pos.y + 2.6, this.pos.z); }
  get topY() { return this.pos.y + 6.5; }

  wake() {
    if (this.awake || this.dead) return;
    this.awake = true; this.root.visible = true; this.state = 'roar'; this.stateT = 0; this.invulnT = 1.7;
    this.mgr.bossEngaged = true;
    this.game.onBossWake(this);
    this.game.fx.shockwave(this.pos, 15, { color: 0x7fe4ff, life: 0.9, thickness: 0.05, opacity: 0.85 });
    this.game.fx.flash(this.center, 0x8fe8ff, 10, 0.5, 0.8);
    this.game.audio.thunder(0, 1.35);
    this.game.audio.explosion(0.7);
  }

  takeDamage(amount, opts = {}) {
    if (this.dead || !this.awake) return 0;
    if (this.invulnT > 0) {
      if (amount > 0 && Math.random() < 0.35) this.game.floatText(this.topY, this.pos.x, this.pos.z, 'Immunisé', 'dmg-immune');
      return 0;
    }
    const dmg = Math.max(0, amount);
    this.hp -= dmg; this.flash = 1;
    this.game.floatText(this.topY + 0.4, this.pos.x, this.pos.z, Math.round(dmg), opts.type === 'lightning' ? 'dmg-lightning' : opts.type === 'unarmed' ? 'dmg-phys' : 'dmg-hammer', dmg > 70);
    this.game.onDamageDealt(dmg, opts.type || 'hammer', this);
    this.game.fx.burst(_v.copy(this.center), { count: 9, colors: [0xffc46a, 0x8fe6ff, 0xff7a3a], speed: 8, life: 0.4, size: 0.26, gravity: -5 });
    if (opts.stun && opts.stun > 1) this.invulnT = Math.max(this.invulnT, 0.25);
    const ratio = this.hp / this.maxHp;
    if (ratio <= 0.3 && this.phase < 3) this.enterPhase(3);
    else if (ratio <= 0.6 && this.phase < 2) this.enterPhase(2);
    if (this.hp <= 0) { this.hp = 0; this.die(); }
    return dmg;
  }

  enterPhase(p) {
    this.phase = p; this.state = 'howl'; this.stateT = 0; this.howlDone = false; this.invulnT = 1.15;
    this.mgr.clearStrikes();
    this.game.onBossPhase(this, p);
    this.game.fx.shockwave(this.pos, 16, { color: 0x8fe6ff, life: 0.85, thickness: 0.06, opacity: 0.9 });
    this.game.audio.thunder(0.05, 1.2);
    // keep the boss inside the arena
    const dx = this.pos.x - this.arena.x, dz = this.pos.z - this.arena.z; const d = Math.hypot(dx, dz);
    if (d > 17) { this.pos.x = this.arena.x + dx / d * 17; this.pos.z = this.arena.z + dz / d * 17; }
  }

  die() {
    if (this.dead) return;
    this.dead = true; this.state = 'dead'; this.deadT = 0; this.awake = true;
    this.mgr.clearStrikes();
    for (const w of this.adds) if (w && w.alive) w.takeDamage(9999, { type: 'lightning', silent: true });
    this.adds = [];
    this.game.fx.skyStrike(this.center, { color: 0xbff4ff, width: 2.4, height: 90, life: 0.65, branches: 4 });
    this.game.fx.shockwave(this.pos, 24, { color: 0xaeefff, life: 1.2, thickness: 0.05, opacity: 1 });
    this.game.fx.electricBurst(this.center, { radius: 8, count: 12, width: 0.25, life: 0.35 });
    this.game.fx.flash(this.center, 0xbfefff, 22, 0.7, 0.95);
    this.game.fx.smoke(this.center, 20, 0x767a80, 2.2, 2.0);
    this.game.audio.thunder(0, 1.7); this.game.audio.explosion(1.5);
    this.mgr.onBossDeath(this);
  }

  update(dt) {
    const game = this.game, pl = game.player, p = pl.pos;
    if (this.dead) { this.updateDead(dt); return; }
    const dx = p.x - this.pos.x, dz = p.z - this.pos.z; const dist = Math.hypot(dx, dz);
    if (!this.awake) {
      // sleep until someone steps into the arena
      if (!pl.dead && Math.hypot(p.x - this.arena.x, p.z - this.arena.z) < 16.5) this.wake();
      else return;
    }
    this.flash = Math.max(0, this.flash - dt * 4.2);
    this.invulnT = Math.max(0, this.invulnT - dt);
    this.attackCd -= dt; this.howlCd -= dt; this.chargeCd -= dt; this.meteorCd -= dt; this.stateT += dt;

    // arena barrier
    if (!pl.dead) {
      const bdx = p.x - this.arena.x, bdz = p.z - this.arena.z; const bd = Math.hypot(bdx, bdz);
      if (bd > 24.2) {
        p.x = this.arena.x + bdx / bd * 24.2; p.z = this.arena.z + bdz / bd * 24.2;
        const vn = pl.vel.x * (bdx / bd) + pl.vel.z * (bdz / bd);
        if (vn > 0) { pl.vel.x -= vn * bdx / bd; pl.vel.z -= vn * bdz / bd; }
        if (game.time - (this._barrierMsg || -9) > 4) { this._barrierMsg = game.time; game.toast('Fenrir bloque la sortie !', { icon: 'wolf', tone: 'danger' }); }
      }
    }

    // periodic rune lightning (phase 2+)
    if (this.phase >= 2 && this.meteorCd <= 0 && !pl.dead) {
      this.meteorCd = this.phase === 2 ? 4.4 : 3.2;
      const tx = p.x, tz = p.z;
      this.mgr.spawnStrike(tx, tz, 3.5, 19, 1.05, 0x76e0ff);
    }

    let moving = false;
    const face = (rate = 7) => { this.yaw = dampAngle(this.yaw, Math.atan2(dx, dz), rate, dt); };

    switch (this.state) {
      case 'roar': {
        face(5);
        if (this.stateT > 1.05 && !this._roarDone) {
          this._roarDone = true;
          this.mgr.spawnAdds(2, 2);
          game.fx.shockwave(this.pos, 13, { color: 0x9fe9ff, life: 0.7, thickness: 0.05, opacity: 0.8 });
          if (dist < 10) { pl.vel.x += (dx / (dist || 1)) * 12; pl.vel.z += (dz / (dist || 1)) * 12; }
        }
        if (this.stateT >= 1.7) { this.state = 'chase'; this.stateT = 0; this._roarDone = false; this.attackCd = 0.9; this.howlCd = 7.5; }
        break;
      }
      case 'chase': {
        face(7);
        const speed = this.def.speed * (this.phase === 1 ? 0.92 : this.phase === 2 ? 1.08 : 1.25);
        if (dist > 5.4) {
          this.pos.x += (dx / (dist || 1)) * speed * dt; this.pos.z += (dz / (dist || 1)) * speed * dt; moving = true;
        }
        // stay in arena
        const adx = this.pos.x - this.arena.x, adz = this.pos.z - this.arena.z; const ad = Math.hypot(adx, adz);
        if (ad > 18.5) { this.pos.x = this.arena.x + adx / ad * 18.5; this.pos.z = this.arena.z + adz / ad * 18.5; }
        if (!pl.dead) {
          if (this.phase >= 2 && this.chargeCd <= 0 && dist > 9 && dist < 25) {
            this.state = 'chargeWind'; this.stateT = 0; this.chargeDir.set(dx / (dist || 1), dz / (dist || 1));
            this.yaw = Math.atan2(this.chargeDir.x, this.chargeDir.y);
            game.audio.whoosh(0.28, 0.5);
          } else if (dist < 6.4 && this.attackCd <= 0) {
            this.state = 'biteWind'; this.stateT = 0; this.hitDone = false;
          } else if (this.howlCd <= 0 && this.phase >= 1) {
            this.state = 'howl'; this.stateT = 0; this.howlDone = false;
          }
        }
        break;
      }
      case 'biteWind': {
        face(5.5);
        const dur = this.phase === 1 ? 0.62 : this.phase === 2 ? 0.54 : 0.45;
        // subtle warning swirl at the paws
        if (this.stateT >= dur) { this.state = 'biteStrike'; this.stateT = 0; this.hitDone = false; }
        break;
      }
      case 'biteStrike': {
        if (this.stateT < 0.16) { this.pos.x += Math.sin(this.yaw) * 11 * dt; this.pos.z += Math.cos(this.yaw) * 11 * dt; moving = true; }
        if (!this.hitDone && this.stateT >= 0.08) {
          this.hitDone = true;
          const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
          const fdot = (fx * dx + fz * dz) / (dist || 1);
          game.fx.slash(_v.set(this.pos.x + fx * 2.4, this.pos.y + 1.2, this.pos.z + fz * 2.4).clone(), this.yaw, { color: 0xa8ecff, radius: 4.0, life: 0.28, tilt: 0.5 });
          game.fx.shockwave(this.pos, 4.8, { color: 0x8fe6ff, life: 0.32, thickness: 0.12, opacity: 0.7 });
          game.addShake(0.35);
          if (!pl.dead && dist < 5.5 && fdot > -0.15 && Math.abs(p.y - this.pos.y) < 4) {
            game.damagePlayer(22 + (this.phase - 1) * 3 + (this.phase === 3 ? 3 : 0), this.pos, { enemy: this, kind: 'melee' });
          }
          game.audio.whoosh(0.3, 0.35); game.audio.hit(1.2, 'flesh');
        }
        if (this.stateT >= 0.36) { this.state = 'recover'; this.stateT = 0; this.attackCd = this.phase === 1 ? 1.55 : this.phase === 2 ? 1.22 : 0.96; }
        break;
      }
      case 'chargeWind': {
        const dur = this.phase === 2 ? 0.72 : 0.58;
        // face the locked direction, sparks gather
        const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
        if (Math.random() < dt * 24) game.fx.burst(_v.set(this.pos.x + fx * 2.6, this.pos.y + 0.3, this.pos.z + fz * 2.6).clone(), { count: 2, colors: [0x8fe6ff, 0xd9f7ff], speed: 3, life: 0.35, size: 0.28, gravity: 2 });
        if (this.stateT >= dur) {
          this.state = 'charging'; this.stateT = 0; this.chargeHit = false;
          this.chargeSpeed = this.phase === 3 ? 29 : 25;
          game.audio.whoosh(0.35, 0.5);
        }
        break;
      }
      case 'charging': {
        moving = true;
        this.pos.x += this.chargeDir.x * this.chargeSpeed * dt; this.pos.z += this.chargeDir.y * this.chargeSpeed * dt;
        if (Math.random() < dt * 40) game.fx.smoke(_v.set(this.pos.x, this.pos.y + 0.25, this.pos.z).clone(), 1, 0x7a736b, 1.2, 0.5);
        const adx = this.pos.x - this.arena.x, adz = this.pos.z - this.arena.z; const ad = Math.hypot(adx, adz);
        let hitWall = false;
        if (ad > 19.5) { this.pos.x = this.arena.x + adx / ad * 19.5; this.pos.z = this.arena.z + adz / ad * 19.5; hitWall = true; }
        if (!this.chargeHit && !pl.dead && dist < 4.3 && Math.abs(p.y - this.pos.y) < 4) {
          this.chargeHit = true;
          const res = game.damagePlayer(26 + (this.phase - 2) * 3, this.pos, { enemy: this, kind: 'melee' });
          if (res !== 'miss' && res !== 'invuln') {
            pl.vel.x += this.chargeDir.x * 14; pl.vel.z += this.chargeDir.y * 14; pl.vel.y = Math.max(pl.vel.y, 5);
          }
        }
        if (this.stateT > 0.66 || hitWall) {
          this.state = 'recover'; this.stateT = 0; this.chargeCd = this.phase === 2 ? 7.2 : 5.4; this.attackCd = Math.max(this.attackCd, 0.7);
          game.fx.shockwave(this.pos, 5, { color: 0x8fe6ff, life: 0.4, thickness: 0.1, opacity: 0.6 });
          game.addShake(0.35);
        }
        break;
      }
      case 'howl': {
        if (this.stateT >= 0.55 && !this.howlDone) {
          this.howlDone = true;
          game.fx.shockwave(this.pos, 12, { color: 0x8fe6ff, life: 0.65, thickness: 0.05, opacity: 0.8 });
          game.fx.flash(this.center, 0x8fe6ff, 12, 0.35, 0.7);
          if (!pl.dead && dist < 11) {
            pl.vel.x += (dx / (dist || 1)) * 15; pl.vel.z += (dz / (dist || 1)) * 15;
            game.damagePlayer(6, this.pos, { enemy: this, kind: 'shout' });
          }
          this.mgr.spawnAdds(2, 3);
          game.audio.thunder(0, 0.9);
          this.howlCd = this.phase === 1 ? 9.5 : 7.6;
        }
        if (this.stateT >= 1.15) { this.state = 'chase'; this.stateT = 0; }
        break;
      }
      case 'recover': {
        if (this.stateT >= 0.34) { this.state = 'chase'; this.stateT = 0; }
        break;
      }
    }

    this.pos.y = heightAt(this.pos.x, this.pos.z);
    this.root.position.copy(this.pos); this.root.rotation.y = this.yaw;
    const attackState = (this.state === 'biteWind' || this.state === 'chargeWind') ? 'windup' : (this.state === 'biteStrike' || this.state === 'charging') ? 'strike' : 'idle';
    const attackT = (this.state === 'biteWind' || this.state === 'chargeWind') ? clamp(this.stateT / 0.7, 0, 1) : clamp(this.stateT / 0.4, 0, 1);
    this.rig.update(dt, {
      time: game.time, moving, runSpeed: 5.2, attackState, attackT, camera: game.camera,
      hpRatio: clamp(this.hp / this.maxHp, 0, 1), flash: this.flash, deadT: 0,
    });
    this.rig.bar.visible = false;
  }

  updateDead(dt) {
    this.deadT += dt;
    const rig = this.rig;
    rig.update(dt, { time: this.game.time, moving: false, attackState: 'idle', attackT: 0, camera: this.game.camera, hpRatio: 0, flash: 0, deadT: 0, runSpeed: 0 });
    rig.model.rotation.z = Math.min(1.15, this.deadT * 1.3);
    if (this.deadT > 2.2) this.root.position.y = this.pos.y - (this.deadT - 2.2) * 1.4;
    if (this.deadT > 1.35 && !this.deathReported) { this.deathReported = true; this.game.onBossDefeated(this); }
    if (this.deadT > 4.4) this.root.visible = false;
  }

  reset() {
    if (this.dead) return;
    this.awake = false; this.root.visible = false; this.state = 'idle'; this.stateT = 0; this.hp = this.maxHp; this.phase = 1;
    this.invulnT = 0; this.attackCd = 1.2; this.howlCd = rand(5, 8); this.chargeCd = rand(3.5, 5.5); this.meteorCd = rand(2.5, 4);
    this.pos.copy(this.home); this.yaw = 0; this.adds = []; this._roarDone = false; this.howlDone = false;
    this.root.position.copy(this.pos); this.root.rotation.y = 0; this.rig.model.rotation.z = 0;
  }
}

/* ============================== NPC ============================== */
class Npc {
  constructor(mgr, spawn, opts = {}) {
    this.mgr = mgr; this.game = mgr.game; this.spawn = spawn;
    this.id = spawn.id; this.name = spawn.name; this.role = spawn.role;
    this.kind = opts.kind || 'villager';
    this.pos = new THREE.Vector3(spawn.x, heightAt(spawn.x, spawn.z), spawn.z);
    this.home = new THREE.Vector3(spawn.x, heightAt(spawn.x, spawn.z), spawn.z);
    this.target = this.home.clone();
    this.yaw = opts.yaw ?? rand(0, TAU);
    this.speed = Math.min(2.3, (spawn.stride || 3) * 0.36);
    this.wanderT = rand(1.5, 5); this.moving = false; this.cower = false; this.helped = !!opts.helped;
    this.hungry = !!spawn.hungry; this.leaving = false; this.gone = false; this.freed = false;
    this.leaveT = 0; this.look = 0; this.talkCount = 0; this.labelT = 0;
    this.rig = createVillager({ ...(spawn.palette || {}) });
    this.rig.root.position.copy(this.pos); this.rig.root.rotation.y = this.yaw;
    mgr.scene.add(this.rig.root);
    this.marker = null;
    if (this.hungry && !this.helped) this.marker = mgr.addMarker(this, '?', '#f2c46a', 2.75, 1.0);
  }
  face(x, z, dt, rate = 6) { this.yaw = dampAngle(this.yaw, Math.atan2(x - this.pos.x, z - this.pos.z), rate, dt); }
  setHelped() {
    this.helped = true; this.cower = false;
    if (this.marker) { this.mgr.removeMarker(this.marker); this.marker = null; }
  }
  startLeave(dirX, dirZ) {
    this.leaving = true; this.freed = true; this.cower = false; this.leaveT = 0;
    this.target.set(this.pos.x + dirX * 16, 0, this.pos.z + dirZ * 16);
    if (this.marker) { this.mgr.removeMarker(this.marker); this.marker = null; }
  }
  update(dt) {
    if (this.gone) { return; }
    const game = this.game, pl = game.player, p = pl.pos;
    const dx = p.x - this.pos.x, dz = p.z - this.pos.z; const dist = Math.hypot(dx, dz);
    const visible = dist < 88 || this.kind === 'rescue';
    if (this.rig.root.visible !== visible) this.rig.root.visible = visible;
    if (!visible) return;

    const threat = !this.freed && (game.time - game.lastCombatT < 3.2) && dist < 20;
    let cower = threat;
    if (this.hungry && !this.helped) cower = true;
    if (this.kind === 'rescue' && !this.freed) cower = true;
    this.cower = cower;

    if (this.leaving) {
      this.leaveT += dt;
      const tx = this.target.x - this.pos.x, tz = this.target.z - this.pos.z; const td = Math.hypot(tx, tz);
      if (td > 0.8 && this.leaveT < 9) {
        const sp = 2.6;
        this.pos.x += (tx / td) * sp * dt; this.pos.z += (tz / td) * sp * dt;
        this.yaw = dampAngle(this.yaw, Math.atan2(tx, tz), 6, dt); this.moving = true;
      } else { this.moving = false; }
      if (this.leaveT > 7.5 || td < 1) { this.gone = true; this.rig.root.visible = false; return; }
    } else if (!cower && !(this.hungry && !this.helped)) {
      if (!pl.dead && dist < 4.2) {
        this.moving = false; this.face(p.x, p.z, dt, 6);
      } else {
        this.wanderT -= dt;
        if (this.wanderT <= 0) {
          this.wanderT = rand(3.5, 8.5);
          const a = rand(0, TAU), r = rand(0.8, 4.2);
          this.target.set(this.home.x + Math.sin(a) * r, 0, this.home.z + Math.cos(a) * r);
        }
        const tx = this.target.x - this.pos.x, tz = this.target.z - this.pos.z; const td = Math.hypot(tx, tz);
        if (td > 0.45) {
          this.pos.x += (tx / td) * this.speed * dt; this.pos.z += (tz / td) * this.speed * dt;
          this.yaw = dampAngle(this.yaw, Math.atan2(tx, tz), 5, dt); this.moving = true;
        } else { this.moving = false; if (this.talkCount === 0) this.yaw = dampAngle(this.yaw, this.yaw + Math.sin(game.time * 0.3 + this.pos.x) * 0.08, 1, dt); }
      }
    } else {
      this.moving = false;
      // face the player when they are close
      if (!pl.dead && dist < 6.5) this.face(p.x, p.z, dt, 4);
    }
    this.pos.y = heightAt(this.pos.x, this.pos.z);
    this.rig.root.position.copy(this.pos); this.rig.root.rotation.y = this.yaw;
    this.look = Math.sin(game.time * 0.7 + this.home.x * 0.3) * 0.25;
    this.rig.update(dt, { time: game.time, moving: this.moving, cower: this.cower, dead: false, look: this.look });
  }
}

/* ============================== MANAGER ============================== */
export class EnemyManager {
  constructor(game) {
    this.game = game; this.scene = game.scene; this.world = game.world;
    this.enemies = []; this.projectiles = []; this.npcs = []; this.rescues = []; this.camps = {};
    this.strikes = []; this.markers = []; this.nextId = 0;
    this.boss = null; this.bossEngaged = false; this.bossDefeated = false;
    this.pendingTimeouts = [];
    this._separationT = 0;
  }

  /* ---------- markers ---------- */
  addMarker(target, glyph, color, height = 2.6, scale = 1) {
    const sp = makeMarkerSprite(glyph, color, scale);
    this.scene.add(sp);
    const m = { sprite: sp, target, height, phase: Math.random() * TAU, active: true, fixed: null };
    this.markers.push(m); return m;
  }
  addFixedMarker(pos, glyph, color, height = 2.6, scale = 1) {
    const sp = makeMarkerSprite(glyph, color, scale);
    sp.position.set(pos.x, pos.y + height, pos.z);
    this.scene.add(sp);
    const m = { sprite: sp, target: null, pos: pos.clone(), height, phase: 0, active: true };
    this.markers.push(m); return m;
  }
  removeMarker(m) { if (!m) return; m.active = false; this.scene.remove(m.sprite); }
  updateMarkers(time) {
    for (let i = this.markers.length - 1; i >= 0; i--) {
      const m = this.markers[i];
      if (!m.active) { this.markers.splice(i, 1); continue; }
      let x, y, z;
      if (m.target) { const t = m.target.pos || m.target; x = t.x; y = t.y; z = t.z; if (m.target.rig && !m.target.rig.root.visible) { m.sprite.visible = false; continue; } }
      else { x = m.pos.x; y = m.pos.y; z = m.pos.z; }
      m.sprite.visible = true;
      m.sprite.position.set(x, y + m.height + Math.sin(time * 2.3 + m.phase) * 0.14, z);
      const s = 1.0 + Math.sin(time * 3 + m.phase) * 0.05;
      // preserve base scale stored in userData
      const base = m.sprite.userData.baseScale || (m.sprite.userData.baseScale = m.sprite.scale.x);
      m.sprite.scale.setScalar(base * s);
    }
  }

  /* ---------- collision helpers ---------- */
  resolveCircle(pos, radius, footY = pos.y) {
    const cols = this.world.colliders;
    for (let i = 0; i < cols.length; i++) {
      const c = cols[i]; if (!c.player) continue;
      if (footY > c.top - 0.15) continue;
      if (footY + 1.8 < c.y) continue;
      const dx = pos.x - c.x, dz = pos.z - c.z; const rr = c.r + radius; const d2 = dx * dx + dz * dz;
      if (d2 < rr * rr) {
        const d = Math.sqrt(d2) || 0.001; pos.x = c.x + dx / d * rr; pos.z = c.z + dz / d * rr;
      }
    }
  }

  /* ---------- setup ---------- */
  init(saved) {
    saved = saved || {};
    // NPCs
    for (const spawn of this.world.npcSpawns) {
      const helped = spawn.hungry && (saved.hungry || []).includes(spawn.id);
      const npc = new Npc(this, spawn, { helped });
      npc.yaw = rand(0, TAU);
      this.npcs.push(npc);
    }
    // Camps
    for (const campId of Object.keys(this.world.campInfo)) {
      const cleared = (saved.camps || []).includes(campId);
      this.camps[campId] = { id: campId, cleared, alive: 0, total: 0, groupKey: 'camp:' + campId, info: this.world.campInfo[campId] };
      if (cleared) this.markCampCleared(campId, true);
      else this.spawnCamp(campId);
    }
    // Rescues
    for (const r of RESCUES) {
      if ((saved.rescues || []).includes(r.id)) continue;
      this.spawnRescue(r);
    }
    // Boss
    if (this.world.arenaInfo) {
      this.boss = new Boss(this, this.world.arenaInfo);
      if (saved.bossDefeated) {
        this.bossDefeated = true; this.boss.dead = true; this.boss.deadT = 99; this.boss.root.visible = false;
        this.boss.deathReported = true;
      }
    }
  }

  spawnEnemy(type, x, z, groupKey, opts = {}) {
    const e = new Enemy(this, type, x, z, groupKey, opts);
    this.enemies.push(e);
    return e;
  }

  spawnCamp(campId) {
    const camp = this.camps[campId]; const info = this.world.campInfo[campId];
    if (!camp || !info) return;
    for (const sp of info.spawnPoints) {
      const e = this.spawnEnemy(sp.type, sp.x, sp.z, camp.groupKey, { homeR: 2.4, leash: 42, aggroR: ENEMY_DEFS[sp.type].aggro });
      // small yaw variation facing roughly outward
      e.yaw = Math.atan2(sp.x - info.x, sp.z - info.z) + rand(-0.4, 0.4);
      e.root.rotation.y = e.yaw;
      camp.total++; camp.alive++;
    }
  }

  spawnRescue(r) {
    const grp = { id: r.id, name: r.name, kind: 'rescue', x: r.x, z: r.z, enemies: [], npc: null, freed: false, done: false };
    // captive villager
    const palettes = [
      { tunic: 0x6b5a44, cloak: 0x394a5e, hair: 0x7d5a36, apron: 0xb7a07b, hat: 'hood' },
      { tunic: 0x5d6650, cloak: 0x573f33, hair: 0x3a2a20, apron: 0xbba67f, hat: 'straw' },
      { tunic: 0x6b4d5b, cloak: 0x3e4560, hair: 0xb28c4e, apron: 0xa49178, hat: 'hood', female: true },
      { tunic: 0x5e5747, cloak: 0x3c4a45, hair: 0x4a3628, apron: 0xb29b79, hat: 'hood', old: true },
    ];
    const npc = new Npc(this, {
      id: r.id + '_npc', name: r.name, role: 'Captif', x: r.x, z: r.z, palette: palettes[this.rescues.length % palettes.length],
    }, { kind: 'rescue', yaw: rand(0, TAU) });
    npc.cower = true; npc.marker = this.addMarker(npc, '!', '#f2c46a', 2.75, 1.0);
    grp.npc = npc;
    // guards
    const types = this.rescues.length % 2 === 0 ? ['draugr', 'archer'] : ['draugr', 'wolf'];
    const n = Math.min(3, 2 + (this.rescues.length > 1 ? 1 : 0));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + rand(0, 0.6), d = rand(3.2, 4.8);
      const x = r.x + Math.sin(a) * d, z = r.z + Math.cos(a) * d;
      const type = types[i % types.length];
      const e = this.spawnEnemy(type, x, z, 'rescue:' + r.id, { homeR: 2.6, leash: 30, aggroR: type === 'archer' ? 24 : ENEMY_DEFS[type].aggro + 2 });
      e.yaw = Math.atan2(r.x - x, r.z - z); e.root.rotation.y = e.yaw;
      e.rescueGroup = grp; grp.enemies.push(e);
    }
    this.rescues.push(grp);
    return grp;
  }

  spawnProjectile(owner, origin, dir, speed, dmg) {
    const geo = new THREE.SphereGeometry(0.24, 8, 6);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffb054, fog: false });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(origin);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.game.fx.glowTex, color: 0xff8a3c, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
    glow.scale.setScalar(2.2); mesh.add(glow);
    const light = new THREE.PointLight(0xff8a3c, 8, 9, 2); mesh.add(light);
    this.scene.add(mesh);
    this.projectiles.push({ pos: origin.clone(), vel: dir.clone().multiplyScalar(speed), mesh, life: 4.8, dmg, owner, trailT: 0, radius: 0.32 });
  }

  spawnStrike(x, z, radius, dmg, delay, color = 0x76e0ff) {
    const y = heightAt(x, z);
    const geo = new THREE.RingGeometry(0.86, 1.0, 48); geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const ring = new THREE.Mesh(geo, mat); ring.position.set(x, y + 0.13, z); ring.scale.setScalar(radius); ring.renderOrder = 4;
    // inner filled disc for readability
    const discMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.13, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.86, 40).rotateX(-Math.PI / 2), discMat); ring.add(disc);
    this.scene.add(ring);
    this.strikes.push({ x, z, y, radius, dmg, t: delay, total: delay, ring, mat, discMat, color, owner: 'boss' });
  }
  clearStrikes() {
    for (const s of this.strikes) { this.scene.remove(s.ring); s.ring.geometry.dispose(); s.mat.dispose(); s.discMat.dispose(); }
    this.strikes.length = 0;
  }
  updateStrikes(dt) {
    for (let i = this.strikes.length - 1; i >= 0; i--) {
      const s = this.strikes[i]; s.t -= dt;
      const k = clamp(1 - s.t / s.total, 0, 1);
      s.mat.opacity = 0.45 + 0.45 * Math.abs(Math.sin(k * 14));
      s.discMat.opacity = 0.06 + 0.2 * k;
      s.ring.scale.setScalar(s.radius * (1 + 0.03 * Math.sin(k * 16)));
      s.ring.rotation.y += dt * 0.7;
      if (s.t <= 0) {
        const pos = new THREE.Vector3(s.x, s.y, s.z);
        this.scene.remove(s.ring); s.ring.geometry.dispose(); s.mat.dispose(); s.discMat.dispose();
        this.strikes.splice(i, 1);
        this.game.fx.skyStrike(pos, { color: s.color, width: 1.25, height: 62, life: 0.32, branches: 2 });
        this.game.fx.shockwave(pos, s.radius * 1.05, { color: s.color, life: 0.42, thickness: 0.1, opacity: 0.85 });
        this.game.audio.thunder(0, 0.75);
        this.game.addShake(0.4);
        this.world.blastProps(pos, s.radius, 5, 3);
        this.game.damageArea(pos, s.radius + 0.4, s.dmg, { type: 'lightning', stun: 0.3, sourcePos: pos }, true);
        const pl = this.game.player;
        if (!pl.dead && Math.hypot(pl.pos.x - s.x, pl.pos.z - s.z) < s.radius + 0.2 && Math.abs(pl.pos.y - s.y) < 5) {
          this.game.damagePlayer(s.dmg, pos, { kind: 'lightning' });
        }
      }
    }
  }

  alertGroup(groupKey, fromPos, radius, except) {
    for (const e of this.enemies) {
      if (e === except || !e.alive || e.aggro) continue;
      if (e.groupKey !== groupKey) continue;
      if (Math.hypot(e.pos.x - fromPos.x, e.pos.z - fromPos.z) <= radius) {
        e.aggro = true; e.showBarT = 5; if (e.state === 'idle') { e.state = 'chase'; e.stateT = 0; }
      }
    }
    // boss adds also join
  }

  spawnAdds(count, maxExtra = 3) {
    const boss = this.boss; if (!boss || boss.dead) return;
    const alive = boss.adds.filter(a => a.alive).length;
    const n = Math.min(count, Math.max(0, 2 + maxExtra - alive));
    for (let i = 0; i < n; i++) {
      const a = rand(0, TAU), d = rand(7, 12);
      const x = clamp(boss.arena.x + Math.sin(a) * d, boss.arena.x - 17, boss.arena.x + 17);
      const z = clamp(boss.arena.z + Math.cos(a) * d, boss.arena.z - 17, boss.arena.z + 17);
      const w = this.spawnEnemy('wolf', x, z, 'boss_add', { homeR: 3, leash: 60, aggroR: 60, hpMul: 0.72 });
      w.summoned = true; w.aggro = true; w.state = 'chase'; w.showBarT = 4; w.home.copy(w.pos);
      boss.adds.push(w);
      this.game.fx.skyStrike(w.pos, { color: 0x8fe6ff, width: 0.7, height: 40, life: 0.3, branches: 1 });
      this.game.fx.smoke(w.pos, 6, 0x676c78, 1.0, 0.7);
    }
  }

  /* ---------- damage / death callbacks ---------- */
  onEnemyDeath(enemy, opts) {
    this.game.onEnemyKilled(enemy, opts);
    if (enemy.groupKey.startsWith('camp:')) {
      const id = enemy.groupKey.slice(5); const camp = this.camps[id];
      if (camp) {
        camp.alive = Math.max(0, camp.alive - 1);
        if (camp.alive === 0 && !camp.cleared) {
          camp.cleared = true; this.markCampCleared(id, false);
          this.game.onCampCleared(id);
        }
      }
    } else if (enemy.groupKey.startsWith('rescue:')) {
      const id = enemy.groupKey.slice(7); const grp = this.rescues.find(r => r.id === id);
      if (grp) {
        grp.enemies = grp.enemies.filter(e => e.alive);
        if (grp.enemies.length === 0 && !grp.freed) this.game.onRescueCleared(grp);
      }
    } else if (enemy.groupKey === 'boss_add') {
      const b = this.boss; if (b) b.adds = b.adds.filter(a => a.alive);
    }
  }

  markCampCleared(campId, silent) {
    const info = this.world.campInfo[campId]; if (!info) return;
    // find bonfire at camp centre & turn it cold-blue / friendly
    const bf = this.world.bonfires.find(b => Math.hypot(b.x - info.x, b.z - info.z) < 2);
    if (bf) { bf.light.color.setHex(0x66d8ff); if (bf.glow?.material?.color) bf.glow.material.color.setHex(0x66d8ff); bf.friendly = true; bf.frozen = true; }
    // add a blue banner at the centre? subtle rune marker
    if (!info.clearedMarker) info.clearedMarker = this.addFixedMarker(new THREE.Vector3(info.x, info.y, info.z), '✓', '#8fe6ff', 5.2, 1.1);
  }

  onBossDeath(boss) {
    this.bossDefeated = true; this.bossEngaged = false; this.clearStrikes();
  }

  resetBoss() {
    if (!this.boss || this.boss.dead) return;
    this.clearStrikes();
    for (const w of this.boss.adds) if (w && w.alive) w.takeDamage(9999, { type: 'lightning', silent: true });
    this.boss.adds = [];
    this.boss.reset();
    this.bossEngaged = false;
  }

  /* ---------- projectiles ---------- */
  updateProjectiles(dt) {
    const pl = this.game.player, fx = this.game.fx;
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i]; p.life -= dt;
      let remove = p.life <= 0;
      if (!remove) {
        p.vel.y -= 1.4 * dt;
        p.pos.addScaledVector(p.vel, dt);
        p.mesh.position.copy(p.pos);
        p.trailT -= dt;
        if (p.trailT <= 0) {
          p.trailT = 0.045;
          fx.burst(p.pos, { count: 1, colors: [0xffb35a, 0xff7a2e], speed: 0.5, life: 0.32, size: 0.34, gravity: 0.4, pool: 'sparks' });
        }
        const h = heightAt(p.pos.x, p.pos.z);
        if (p.pos.y < Math.max(h, WATER_Y) + 0.18) {
          fx.burst(p.pos, { count: 8, colors: [0xffb35a, 0xffe2a8, 0x777777], speed: 3.5, life: 0.35, size: 0.24, gravity: -5 });
          fx.flash(p.pos, 0xff8a3c, 2.4, 0.16, 0.8);
          remove = true;
        } else if (!pl.dead) {
          const cx = pl.pos.x, cy = pl.pos.y + 1.15, cz = pl.pos.z;
          if (Math.hypot(p.pos.x - cx, p.pos.y - cy, p.pos.z - cz) < 0.95 + p.radius) {
            this.game.damagePlayer(p.dmg, p.pos, { kind: 'projectile' });
            fx.burst(p.pos, { count: 10, colors: [0xffb35a, 0xff6a2a, 0xffffff], speed: 4.5, life: 0.32, size: 0.24, gravity: -4 });
            remove = true;
          }
        }
      }
      if (remove) {
        this.scene.remove(p.mesh);
        p.mesh.geometry.dispose(); p.mesh.material.dispose();
        this.projectiles.splice(i, 1);
      }
    }
  }

  /* ---------- queries ---------- */
  nearestEnemy(pos, maxDist, opts = {}) {
    let best = null, bd = maxDist;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (opts.exclude && opts.exclude.has(e)) continue;
      if (opts.group && e.groupKey !== opts.group) continue;
      if (e.state === 'return' && !e.aggro && !opts.aggroOnly) { /* still targetable if close */ }
      const d = Math.hypot(e.pos.x - pos.x, e.pos.z - pos.z);
      if (d < bd && Math.abs(e.pos.y - pos.y) < (opts.dy ?? 10)) { bd = d; best = e; }
    }
    return best;
  }
  enemiesInRadius(pos, radius, opts = {}) {
    const out = [];
    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (opts.group && e.groupKey !== opts.group) continue;
      const d = Math.hypot(e.pos.x - pos.x, e.pos.z - pos.z);
      const rr = radius + (e.isBoss ? 1.8 : e.radius * 0.6);
      if (d <= rr && Math.abs(e.pos.y - pos.y) <= (opts.dy ?? 6)) out.push(e);
    }
    return out;
  }
  aliveForGroup(groupKey) { let n = 0; for (const e of this.enemies) if (e.alive && e.groupKey === groupKey) n++; return n; }
  anyAggroNear(pos, radius) {
    for (const e of this.enemies) if (e.alive && e.aggro && Math.hypot(e.pos.x - pos.x, e.pos.z - pos.z) < radius) return true;
    return false;
  }
  aggroCount() { let n = 0; for (const e of this.enemies) if (e.alive && e.aggro) n++; return n; }

  /** Interactions live in the manager for rescue captives & villagers. */
  getInteractions(playerPos) {
    const out = [];
    for (const grp of this.rescues) {
      if (grp.freed || !grp.npc || grp.npc.gone) continue;
      const alive = grp.enemies.filter(e => e.alive).length;
      if (alive === 0 && Math.hypot(grp.npc.pos.x - playerPos.x, grp.npc.pos.z - playerPos.z) < 3.9) {
        out.push({ type: 'rescue', target: grp, dist: Math.hypot(grp.npc.pos.x - playerPos.x, grp.npc.pos.z - playerPos.z), priority: 5, text: `Libérer ${grp.name}`, sub: 'Les gardes sont tombés' });
      }
    }
    for (const npc of this.npcs) {
      if (npc.gone || npc.leaving) continue;
      const d = Math.hypot(npc.pos.x - playerPos.x, npc.pos.z - playerPos.z);
      if (d > 3.5) continue;
      if (npc.kind === 'rescue') continue;
      if (npc.hungry) {
        if (!npc.helped) out.push({ type: 'feed', target: npc, dist: d, priority: 4, text: `Partager un repas avec ${npc.name}`, sub: 'Il grelotte de faim' });
      } else if (d < 3.3) {
        out.push({ type: 'talk', target: npc, dist: d, priority: 2, text: `Parler à ${npc.name}`, sub: `${npc.role}` });
      }
    }
    out.sort((a, b) => (b.priority - a.priority) || (a.dist - b.dist));
    return out;
  }

  freeRescue(grp) {
    if (!grp || grp.freed) return false;
    grp.freed = true; grp.done = true;
    const npc = grp.npc; const pl = this.game.player;
    let dx = grp.x - pl.pos.x, dz = grp.z - pl.pos.z; const d = Math.hypot(dx, dz) || 1;
    // walk away from the player, preferring the nearest road/outward direction
    let ax = dx / d, az = dz / d;
    if (Math.hypot(grp.x, grp.z) > 1) { ax = ax * 0.5 + grp.x / Math.hypot(grp.x, grp.z) * 0.5; az = az * 0.5 + grp.z / Math.hypot(grp.x, grp.z) * 0.5; const l = Math.hypot(ax, az) || 1; ax /= l; az /= l; }
    npc.startLeave(ax, az);
    return true;
  }

  /* ---------- frame update ---------- */
  update(dt, wdt, realDt) {
    // enemies
    for (const e of this.enemies) e.update(wdt);
    // separation between living enemies so packs do not stack
    this._separationT -= wdt;
    if (this._separationT <= 0) {
      this._separationT = 0.05;
      const list = this.enemies;
      for (let i = 0; i < list.length; i++) {
        const a = list[i]; if (!a.alive || a.isBoss) continue;
        for (let j = i + 1; j < list.length; j++) {
          const b = list[j]; if (!b.alive || b.isBoss) continue;
          const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z; const d2 = dx * dx + dz * dz; const min = (a.radius + b.radius) * 0.85;
          if (d2 < min * min && d2 > 1e-5) {
            const d = Math.sqrt(d2); const push = (min - d) * 0.5;
            const nx = dx / d, nz = dz / d;
            a.pos.x -= nx * push; a.pos.z -= nz * push; b.pos.x += nx * push; b.pos.z += nz * push;
          }
        }
      }
    }
    // prune removed dead enemies after a while (keep array manageable)
    if (this.enemies.length > 24) {
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        if (e.dead && e.deadRemoved) { this.enemies.splice(i, 1); }
      }
    }
    // boss
    if (this.boss) this.boss.update(wdt);
    // projectiles & strikes
    this.updateProjectiles(wdt);
    this.updateStrikes(wdt);
    // NPCs (use world time so slow-mo affects them too)
    for (const n of this.npcs) n.update(wdt);
    // rescues enemy list cleanup & guards aggro handled by proximity through Enemy.updateIdle (aggroR)
    this.updateMarkers(this.game.time);
  }
}
