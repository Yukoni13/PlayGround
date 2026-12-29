// Joueur : corps ragdoll (PBD) avec bras contrôlé à la souris
import {
  PLAYER_BASE, WEAPONS, GRAVITY, boundsAt,
  levelHpBonus, levelDamageBonus, ORIGINAL_IDS,
} from './config.js';
import { clamp, lerp, smooth, groundY, regionIndexAt } from './world.js';
import { segDist, rigBodyHit } from './ragdoll.js';

export const PELVIS = 0, CHEST = 1, HEAD = 2, ELBOW_R = 3, HAND_R = 4, ELBOW_L = 5, HAND_L = 6, KNEE_L = 7, FOOT_L = 8, KNEE_R = 9, FOOT_R = 10;

const ARM_L = 21;
const SCARF_N = 7;

export class Player {
  constructor(game, x = 760) {
    this.game = game;
    this.x = x;
    this.y = groundY(x);
    this.vx = 0; this.vy = 0;
    this.onGround = true;
    this.facing = 1;
    this.coyote = 0; this.jumpBuf = 0; this.dropTimer = 0;
    this.aim = { x: x + 140, y: this.y - 70 };
    this.phase = 0;
    this.attackT = -1; this.attackDur = 0.4; this.attackCd = 0; this.swingFlip = false;
    this.swingSide = 1; this.swingAim = 0; this.swingSpeed = 0;
    // Arme tenue physique : angle et vitesse angulaire réels (inertie, couple de contrôle).
    this.weaponAngle = 0; this.weaponAngVel = 0; this.weaponAngleReady = false;
    this.swingT = 0; this.swingActive = 0; this.swingCd = 0; this.attackKind = null;
    this.prevAttackHeld = false; this.tipSpeed = 0; this.scrapeCd = 0;
    // Équilibre du corps : les coups encaissés font vaciller puis chuter le ragdoll.
    this.balance = 100; this.maxBalance = 100; this.balanceDelay = 0;
    this.downT = 0; this.getupT = 0;
    this.attackId = 0; this.hitSet = new Set(); this.combo = 0; this.comboT = 0; this.comboCount = 0;
    this.dashT = 0; this.dashCd = 0; this.dashDir = 1; this.dashVec = { x: 1, y: 0 }; this.airDashUsed = false;
    this.afterimageT = 0;
    this.dead = false; this._deadStep = false;
    this.invuln = 0; this.stunT = 0; this.potionCd = 0;
    this.hurtFlash = 0; this.lavaTick = 0; this.stamDelay = 0; this.stepT = 0;
    this.weaponDir = { x: 1, y: 0 }; this.weaponTip = { x: x + 50, y: this.y - 70 };
    this.tipVel = { x: 0, y: 0 };
    this._prevHand = { x, y: this.y - 52 }; this._prevDir = { x: 1, y: 0 };
    this.handVel = { x: 0, y: 0 };
    this.parts = [];
    for (let i = 0; i < 11; i++) {
      this.parts.push({ x, y: this.y - 60, px: x, py: this.y - 60 });
    }
    this.scarf = [];
    for (let i = 0; i < SCARF_N; i++) this.scarf.push({ x: x - 6 * i, y: this.y - 92 + i, px: x - 6 * i, py: this.y - 92 + i });
    this.constraints = [
      [PELVIS, CHEST, 30, 1], [CHEST, HEAD, 23, 1],
      [CHEST, ELBOW_R, 21, 1], [ELBOW_R, HAND_R, ARM_L, 1],
      [CHEST, ELBOW_L, 21, 1], [ELBOW_L, HAND_L, ARM_L, 1],
      [PELVIS, KNEE_L, 26, 1], [KNEE_L, FOOT_L, 26, 1],
      [PELVIS, KNEE_R, 26, 1], [KNEE_R, FOOT_R, 26, 1],
    ];

    // Progression
    this.level = 1; this.xp = 0; this.maxHp = levelHpBonus(1); this.hp = this.maxHp;
    this.stamina = PLAYER_BASE.stamina;
    this.shards = 0; this.potions = 1; this.maxPotions = 5;
    this.weapons = [{ id: 'fists', upg: 0 }];
    this.equipped = 0;
    this.respawn = { x: 760, y: groundY(760) };
    this.stats = { kills: 0, deaths: 0, hits: 0, bosses: 0, chests: 0 };
    this.initRagdoll();
  }

  initRagdoll() {
    const { x, y } = this;
    const set = (i, px, py) => {
      const p = this.parts[i];
      p.x = px; p.y = py; p.px = px; p.py = py;
    };
    set(PELVIS, x, y - 45);
    set(CHEST, x + this.facing * 2, y - 75);
    set(HEAD, x + this.facing * 3, y - 98);
    set(ELBOW_R, x + this.facing * 16, y - 62);
    set(HAND_R, x + this.facing * 30, y - 52);
    set(ELBOW_L, x - this.facing * 12, y - 62);
    set(HAND_L, x - this.facing * 20, y - 48);
    set(KNEE_L, x - 5, y - 24);
    set(FOOT_L, x - 7, y - 3);
    set(KNEE_R, x + 6, y - 24);
    set(FOOT_R, x + 7, y - 3);
    // Réinitialise aussi la géométrie de l'arme pour éviter une vitesse de pointe
    // artificielle (saut de position) après téléportation, réapparition ou changement de zone.
    const handR = this.parts[HAND_R];
    this.weaponDir.x = this.facing; this.weaponDir.y = 0;
    this.weaponTip.x = handR.x + this.facing * 50; this.weaponTip.y = handR.y;
    this._prevHand.x = handR.x; this._prevHand.y = handR.y;
    this.tipVel.x = 0; this.tipVel.y = 0;
    this.handVel.x = 0; this.handVel.y = 0;
    // Un téléportement / une réapparition interrompt aussi toute frappe en cours.
    this.attackT = -1; this.swingActive = 0; this.swingT = 0; this.attackKind = null;
    this.weaponAngleReady = false; this.weaponAngVel = 0; this.scrapeCd = 0;
    for (let i = 0; i < SCARF_N; i++) {
      const s = this.scarf[i];
      s.x = s.px = x - this.facing * (4 + i * 6);
      s.y = s.py = y - 90 + i * 2;
    }
  }

  // ─────────────────────────── Armes ───────────────────────────
  currentWeapon() { return WEAPONS[this.weapons[this.equipped].id]; }
  currentUpgrade() { return this.weapons[this.equipped].upg || 0; }
  weaponDamage() {
    const w = this.currentWeapon();
    return w.dmg + this.currentUpgrade() * 3 + levelDamageBonus(this.level);
  }
  hasWeapon(id) { return this.weapons.some(w => w.id === id); }
  hasOriginal(i) { return this.hasWeapon(ORIGINAL_IDS[i]); }
  originalsCount() { return ORIGINAL_IDS.filter(id => this.hasWeapon(id)).length; }
  addWeapon(id) {
    if (this.hasWeapon(id)) { this.shards += 30; return false; }
    this.weapons.push({ id, upg: 0 });
    this.equip(this.weapons.length - 1);
    return true;
  }
  equip(index) {
    if (index < 0 || index >= this.weapons.length) return;
    if (this.equipped === index) return;
    this.equipped = index;
    this.attackT = -1; this.attackCd = 0.12;
    this.swingActive = 0; this.swingT = 0; this.weaponAngVel = 0;
    this.attackKind = null; this.weaponAngleReady = false;
    const w = this.currentWeapon();
    this.game.onWeaponChanged && this.game.onWeaponChanged(w);
  }
  cycleWeapon(dir) {
    const n = this.weapons.length;
    this.equip((this.equipped + dir + n) % n);
  }

  // ─────────────────────────── Dégâts ───────────────────────────
  takeDamage(amount, dirX, game, cause = 'hit') {
    if (this.invuln > 0 || this.downT > 0 || this.getupT > 0 || game.state !== 'playing' || game.godMode) return false;
    amount = Math.max(1, Math.round(amount));
    this.hp -= amount;
    this.invuln = 0.62;
    this.hurtFlash = 0.35;
    this.stunT = Math.max(this.stunT, 0.34);
    this.vx = dirX * 250;
    this.vy = -190;
    this.onGround = false;
    this.attackT = -1;
    this.dashT = 0;
    this.swingActive = 0; this.attackKind = null;
    this.comboCount = 0;
    // Le ragdoll encaisse le coup : tout le corps est projeté avant de se rétablir.
    this.kickRagdoll(dirX, 15, 0.4);
    game.onPlayerHurt(amount, cause);
    if (this.hp > 0 && cause !== 'lava') {
      // Jauge d'équilibre : à zéro, le corps est renversé au sol (ragdoll mou puis relèvement).
      this.balance -= amount * 1.25 + 6;
      this.balanceDelay = 1.8;
      if (this.balance <= 0) this.knockdown(dirX, game);
    }
    if (this.hp <= 0) {
      this.hp = 0;
      game.onPlayerDeath();
    }
    return true;
  }

  // Renversé : le ragdoll s'effondre, glisse au sol, puis se relève avec une courte protection.
  knockdown(dirX, game) {
    this.balance = this.maxBalance;
    this.balanceDelay = 2.6;
    this.downT = 0.9; this.getupT = 0; this.stunT = 0;
    this.attackT = -1; this.swingActive = 0; this.attackKind = null;
    this.dashT = 0; this.weaponAngVel = 0;
    this.vx = dirX * 260; this.vy = -200; this.onGround = false;
    // Le coup initial a déjà projeté le ragdoll : on ajoute juste assez d'élan pour la chute.
    this.kickRagdoll(dirX, 5, 0.25);
    game.floatText(this.x, this.y - 128, 'À TERRE', '#ffb15e', 1.0, 20);
    game.emitShock(this.x, this.y - 26, 90, '#ffb15e');
    game.shake(12);
    game.audio.play('heavy');
  }
  heal(n) {
    const before = this.hp;
    this.hp = Math.min(this.maxHp, this.hp + n);
    return this.hp - before;
  }
  usePotion(game) {
    if (this.potionCd > 0 || this.potions <= 0 || this.hp >= this.maxHp) return;
    this.potions--;
    this.potionCd = 0.8;
    const healed = this.heal(48);
    game.audio.play('potion');
    game.floatText(this.x, this.y - 120, `+${Math.round(healed)}`, '#8fe3b0');
    game.burst(this.x, this.y - 70, '#8fe3b0', 14, 120);
  }
  gainXp(n, game) {
    this.xp += n;
    let leveled = false;
    while (this.xp >= this.xpNeeded()) {
      this.xp -= this.xpNeeded();
      this.level++;
      this.maxHp = levelHpBonus(this.level);
      this.hp = this.maxHp;
      leveled = true;
    }
    if (leveled) {
      game.audio.play('levelup');
      game.onLevelUp && game.onLevelUp();
    }
  }
  xpNeeded() { return 46 + this.level * 34; }

  // ─────────────────────────── Mise à jour ───────────────────────────
  update(dt, input, game, aim) {
    this.aim.x = aim.x; this.aim.y = aim.y;
    const reg = regionIndexAt(this.x);
    let dashVec = null;
    if (input) {
      const moveX = input.axisX();
      const wantJump = input.wasPressed(['Space', 'KeyW', 'ArrowUp']) || input.touch.jump;
      const wantDash = input.dashJust || input.wasPressed(['ShiftLeft', 'ShiftRight', 'KeyK']);
      if (wantJump) this.jumpBuf = 0.11;
      if (wantDash) dashVec = input.moveVector ? input.moveVector() : { x: moveX, y: 0 };
      if (input.wasPressed(['KeyE']) || input.touch.interact) game.tryInteract();
      if (input.wasPressed(['KeyH']) || input.touch.potion) this.usePotion(game);
      if (input.wasPressed(['KeyQ']) || input.touch.weapon) { this.cycleWeapon(input.down(['KeyS']) ? -1 : 1); }
      if (input.wasPressed(['Digit1'])) this.equip(0);
      if (input.wasPressed(['Digit2'])) this.equip(1);
      if (input.wasPressed(['Digit3'])) this.equip(2);
      if (input.wasPressed(['Digit4'])) this.equip(3);
      if (input.wasPressed(['Digit5'])) this.equip(4);
      this._moveX = (this.stunT > 0 || this.downT > 0 || this.getupT > 0) ? 0 : moveX;
    } else {
      this._moveX = 0;
      this.jumpBuf = 0;
    }

    // timers
    this.invuln = Math.max(0, this.invuln - dt);
    this.stunT = Math.max(0, this.stunT - dt);
    this.dashCd = Math.max(0, this.dashCd - dt);
    this.attackCd = Math.max(0, this.attackCd - dt);
    this.swingCd = Math.max(0, this.swingCd - dt);
    this.scrapeCd = Math.max(0, this.scrapeCd - dt);
    this.potionCd = Math.max(0, this.potionCd - dt);
    this.hurtFlash = Math.max(0, this.hurtFlash - dt);
    this.jumpBuf = Math.max(0, this.jumpBuf - dt);
    this.comboT = Math.max(0, this.comboT - dt);
    if (this.comboT <= 0) this.comboCount = 0;
    this.stamDelay = Math.max(0, this.stamDelay - dt);
    if (this.stamDelay <= 0 && this.dashT <= 0) this.stamina = Math.min(PLAYER_BASE.stamina, this.stamina + 26 * dt);

    // Équilibre : se recharge après un court répit ; renversement puis relèvement.
    this.balanceDelay = Math.max(0, this.balanceDelay - dt);
    if (this.balanceDelay <= 0 && this.downT <= 0) this.balance = Math.min(this.maxBalance, this.balance + 24 * dt);
    if (this.downT > 0) {
      this.downT = Math.max(0, this.downT - dt);
      if (this.downT <= 0) { this.getupT = 0.42; this.invuln = Math.max(this.invuln, 0.6); }
    } else if (this.getupT > 0) {
      this.getupT = Math.max(0, this.getupT - dt);
    }

    // Ruée directionnelle : clavier (Maj/K) ou double-tap du joystick gauche.
    if (dashVec) this.tryDash(dashVec, game);

    // Combat : frappe physique des armes tenues (couple/inertie) ou poussée des poings/lances.
    const w = this.currentWeapon();
    const swung = w.kind !== 'fist' && w.kind !== 'spear';
    const attackHeld = !!(input && input.attackHeld);
    const attackJust = attackHeld && !this.prevAttackHeld;
    this.prevAttackHeld = attackHeld;
    const canAct = this.stunT <= 0 && this.dashT <= 0 && this.downT <= 0 && this.getupT <= 0;
    if (swung) {
      this.swingActive = Math.max(0, this.swingActive - dt);
      this.swingT += dt;
      const interval = 0.30 + w.weight * 0.16;
      if (canAct && this.stamina >= 3) {
        const press = attackJust && this.swingCd <= 0;
        const holdNext = attackHeld && this.swingCd <= 0 && this.swingT >= interval && (this.swingActive <= 0 || this.swingT > interval + 0.12);
        if (press || holdNext) this.triggerSwing(game, w);
      }
    } else {
      if (this.attackT >= 0) {
        this.attackT += dt;
        if (this.attackT >= this.attackDur) {
          this.attackT = -1;
          this.attackKind = null;
          this.attackCd = 0.045;
        }
      }
      if (canAct && attackHeld && this.attackT < 0 && this.attackCd <= 0 && this.stamina >= 3) {
        this.startAttack(game);
      }
    }

    // Déplacement
    const moveX = this._moveX;
    const dashing = this.dashT > 0;
    const aimingStick = input && input.aimStickEngaged;
    if (dashing) {
      this.dashT = Math.max(0, this.dashT - dt);
      const dvx = this.dashVec.x, dvy = this.dashVec.y;
      this.vx = dvx * PLAYER_BASE.dashSpeed;
      if (Math.abs(dvy) > 0.01) this.vy = dvy * PLAYER_BASE.dashSpeed * 0.86;
      else if (!this.onGround) this.vy = 0;
      if (dvx !== 0) this.facing = dvx > 0 ? 1 : -1;
      // Traînée de rémanences tout au long de la ruée
      this.afterimageT -= dt;
      if (this.afterimageT <= 0) { this.afterimageT = 0.045; game.spawnAfterimage(this); }
      if (this.dashT <= 0) {
        this.vx = dvx * PLAYER_BASE.speed;
        if (dvy !== 0) this.vy *= 0.92;
      }
    } else {
      if (moveX !== 0 && this.attackT < 0 && !aimingStick) this.facing = moveX > 0 ? 1 : -1;
      const maxSpd = PLAYER_BASE.speed * (reg === 1 ? 1.08 : 1);
      const slippery = reg === 1;
      const accel = (this.onGround ? (slippery ? 1500 : 2700) : 1300) * (this.stunT > 0 ? 0.25 : 1);
      const decel = this.onGround ? (slippery ? 700 : 2900) : 380;
      if (moveX !== 0) {
        this.vx += moveX * accel * dt;
        if (Math.abs(this.vx) > maxSpd) this.vx = lerp(this.vx, moveX * maxSpd, 0.18);
      } else {
        const s = Math.sign(this.vx);
        this.vx -= s * Math.min(Math.abs(this.vx), decel * dt);
      }
    }

    // Saut
    this.coyote = this.onGround ? 0.1 : Math.max(0, this.coyote - dt);
    if (this.jumpBuf > 0 && this.coyote > 0 && this.stunT <= 0 && this.dashT <= 0 && this.downT <= 0 && this.getupT <= 0) {
      this.jumpBuf = 0; this.coyote = 0;
      this.vy = -PLAYER_BASE.jump; this.onGround = false;
      game.audio.play('jump');
      game.burst(this.x, this.y - 4, '#ffffff', 6, 80, 0.3);
    }
    // Saut variable (relâcher plus tôt = saut plus court)
    if (input && !dashing && !this.onGround && this.vy < -250 && !(input.down(['Space', 'KeyW', 'ArrowUp']) || input.touch.jumpHeld)) {
      this.vy += GRAVITY * 1.25 * dt;
    }

    // Intégration du root
    this.x += this.vx * dt;
    const bounds = boundsAt(this.x);
    if (this.x < bounds.minX) { this.x = bounds.minX; if (this.vx < 0) this.vx = 0; }
    if (this.x > bounds.maxX) {
      this.x = bounds.maxX;
      if (this.vx > 0) this.vx = 0;
    }

    if (this.onGround) {
      this.y = groundY(this.x);
      // glissade sur pente? non : suivi simple du terrain
    } else {
      this.y += this.vy * dt;
      if (!dashing) this.vy += GRAVITY * dt;
      const gy = groundY(this.x);
      if (this.y >= gy) {
        if (this.vy > 520) game.burst(this.x, gy, '#ffffff', 8, 110, 0.35);
        this.y = gy; this.vy = 0; this.onGround = true; this.airDashUsed = false;
        if (dashing && this.dashVec.y > 0) this.dashVec.y = 0;
      }
    }

    // Lave
    if (game.lavaAt && game.lavaAt(this.x) && this.onGround) {
      this.lavaTick -= dt;
      if (this.lavaTick <= 0) {
        this.lavaTick = 0.45;
        if (this.invuln <= 0) {
          this.invuln = 0.25;
          this.hp -= 9;
          this.hurtFlash = 0.2;
          game.onPlayerHurt(9, 'lava');
          if (this.hp <= 0) { this.hp = 0; game.onPlayerDeath(); }
        }
      }
    } else this.lavaTick = 0.15;

    // Physique de l'arme tenue : couple de contrôle limité par l'inertie (avant le ragdoll).
    if (swung) this.updateWeaponPhysics(dt, w, attackHeld, canAct);
    else {
      // Poings / lances : l'orientation suit directement la visée / la poussée.
      const aimA = this.aimAngle();
      if (!this.attackKind) { this.weaponAngle = aimA; this.weaponAngVel = 0; }
    }

    this.simulateRagdoll(dt, game);

    // Attaque : détection des coups.
    if (swung) {
      if (this.swingActive > 0 && this.swingT > 0.025) {
        const tipSpeed = Math.hypot(this.tipVel.x, this.tipVel.y);
        if (Math.abs(this.weaponAngVel) > 0.85 || tipSpeed > 210) {
          // Frotte le sol : étincelles et perte d'élan (physique de l'arme).
          if (this.scrapeCd <= 0 && this.weaponTip.y > groundY(this.weaponTip.x) - 3 && this.tipVel.y > 180) {
            this.scrapeCd = 0.16;
            this.weaponAngVel *= -0.18;
            game.spark(this.weaponTip.x, groundY(this.weaponTip.x) - 2, w.glow || '#ffe0a8', 6, 170, 0.26);
            game.audio.play('hit');
            game.shake(1.4);
          }
          this.resolveHits(game);
        }
      }
    } else if (this.attackT >= 0) {
      const p = this.attackT / this.attackDur;
      if (p >= 0.16 && p <= 0.82) this.resolveHits(game);
    }
  }

  // Angle visé depuis l'épaule (ou le centre du buste) vers le pointeur / joystick droit.
  aimAngle() {
    const sh = this.parts[CHEST];
    const ox = sh ? sh.x + this.facing * 6 : this.x;
    const oy = sh ? sh.y + 2 : this.y - 75;
    return Math.atan2(this.aim.y - oy, this.aim.x - ox);
  }

  // Impulsion de frappe : bras armé à contre-sens, puis le couple physique ramène l'arme vers la visée.
  triggerSwing(game, w) {
    const aimA = this.aimAngle();
    if (Math.abs(this.aim.x - this.x) > 12) this.facing = this.aim.x > this.x ? 1 : -1;
    if (!this.weaponAngleReady) { this.weaponAngle = aimA; this.weaponAngleReady = true; this.weaponAngVel = 0; }
    const aw = this.weaponAngle;
    let diff = aimA - aw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    // Inertie normalisée : plus l'arme est lourde et longue, plus elle est difficile à accélérer.
    const Jn = w.weight * Math.pow(w.reach / 62, 2);
    const kick = 9.2 * Math.pow(1 + Jn * 0.7, -0.35);
    const kickDir = Math.abs(diff) > 0.15 ? -Math.sign(diff) : -this.swingSide;
    this.swingSide = -this.swingSide;
    this.swingFlip = !this.swingFlip;
    this.weaponAngVel += kickDir * kick;
    this.swingT = 0; this.swingActive = 0.52;
    this.swingCd = 0.24 + w.weight * 0.12;
    this.attackDur = 0.30 + w.weight * 0.10;
    this.attackT = 0;
    this.attackKind = 'swing';
    this.attackId++;
    this.hitSet.clear();
    const cost = 2.6 + w.weight * 4.2;
    this.stamina = Math.max(0, this.stamina - cost);
    this.stamDelay = 0.4;
    // Léger pas d'appui dans la direction du coup.
    this.vx += this.facing * (24 + Math.min(60, w.weight * 30));
    game.audio.play(w.weight > 1.2 ? 'heavy' : 'swing');
    const hand = this.parts[HAND_R];
    const ca = Math.cos(aimA), sa = Math.sin(aimA);
    if (hand) game.burst(hand.x + ca * 18, hand.y + sa * 18, w.glow || '#fff1cf', 3, 70, 0.24);
  }

  // Couple de contrôle à capacité limitée : l'arme a une vraie inertie de rotation.
  updateWeaponPhysics(dt, w, attackHeld, canAct) {
    const aimA = this.aimAngle();
    if (!this.weaponAngleReady) {
      this.weaponAngle = aimA; this.weaponAngleReady = true; this.weaponAngVel = 0;
    }
    const Jn = w.weight * Math.pow(w.reach / 62, 2);
    const jPow = Math.pow(Jn, 0.35);
    const control = canAct ? 1 : 0.22;
    const strikeMult = attackHeld ? 1.14 : 1;
    const omegaCap = 15.5 * control * strikeMult / (1 + jPow * 0.55);
    const alphaCap = 118 * control / (1 + jPow * 0.9);
    const diff = Math.atan2(Math.sin(aimA - this.weaponAngle), Math.cos(aimA - this.weaponAngle));
    const omegaDes = clamp(diff * 9.5, -omegaCap, omegaCap);
    const alpha = clamp((omegaDes - this.weaponAngVel) * 11.5, -alphaCap, alphaCap);
    this.weaponAngVel += alpha * dt;
    this.weaponAngVel *= Math.pow(0.997, dt * 60);
    this.weaponAngle += this.weaponAngVel * dt;
    if (this.weaponAngle > Math.PI) this.weaponAngle -= Math.PI * 2;
    else if (this.weaponAngle < -Math.PI) this.weaponAngle += Math.PI * 2;
    if (this.attackT >= 0) {
      this.attackT += dt;
      if (this.attackT >= this.attackDur) { this.attackT = -1; this.attackKind = null; }
    }
  }

  // Ruée dans la direction du joystick gauche (ou du déplacement clavier).
  tryDash(mv, game) {
    if (this.dashCd > 0 || this.stunT > 0 || this.stamina < PLAYER_BASE.dashCost || this.downT > 0 || this.getupT > 0) return false;
    if (!this.onGround && this.airDashUsed) return false;
    let dx = 0, dy = 0;
    if (typeof mv === 'number') dx = mv;
    else if (mv) { dx = mv.x || 0; dy = mv.y || 0; }
    const mag = Math.hypot(dx, dy);
    if (mag > 0.18) {
      dx /= mag; dy /= mag;
      // Poussée surtout latérale : ruée horizontale nette ; poussée verticale/diagonale : ruée orientée.
      if (Math.abs(dy) < 0.4) { dx = dx >= 0 ? 1 : -1; dy = 0; }
    } else {
      dx = this.facing; dy = 0;
    }
    if (this.onGround && dy > 0) { dy = 0; dx = dx !== 0 ? Math.sign(dx) : this.facing; }
    if (dx === 0 && dy === 0) dx = this.facing;
    const grounded = this.onGround;

    this.dashVec.x = dx; this.dashVec.y = dy;
    this.dashDir = dx >= 0 ? 1 : -1;
    this.dashT = PLAYER_BASE.dashTime;
    this.afterimageT = 0.045;
    this.dashCd = PLAYER_BASE.dashCooldown;
    this.invuln = Math.max(this.invuln, 0.26);
    this.stamina -= PLAYER_BASE.dashCost;
    this.stamDelay = 0.35;
    if (!grounded) this.airDashUsed = true;
    if (grounded && dy < 0) {
      // Ruée verticale ascendante : le corps quitte le sol.
      this.onGround = false; this.coyote = 0; this.y -= 2;
    }
    this.vy = grounded && dy >= 0 ? 0 : dy * PLAYER_BASE.dashSpeed * 0.86;
    this.attackT = -1; this.swingActive = 0; this.attackKind = null;
    game.audio.play('dash');
    game.spawnAfterimage(this);
    return true;
  }

  startAttack(game) {
    const w = this.currentWeapon();
    if (Math.abs(this.aim.x - this.x) > 12) this.facing = this.aim.x > this.x ? 1 : -1;
    this.attackDur = 0.24 + w.weight * 0.145;
    this.attackT = 0;
    this.attackKind = 'thrust';
    this.swingFlip = !this.swingFlip;
    this.swingSide = this.swingFlip ? 1 : -1;
    const sh = this.parts[CHEST];
    const shX = sh ? sh.x + this.facing * 6 : this.x;
    const shY = sh ? sh.y + 2 : this.y - 73;
    this.swingAim = Math.atan2(this.aim.y - shY, this.aim.x - shX);
    this.attackId++;
    this.hitSet.clear();
    this.stamina -= 3 + w.weight * 6;
    this.stamDelay = 0.4;
    if (this.stamina < 0) this.stamina = 0;
    game.audio.play(w.weight > 1.2 ? 'heavy' : 'swing');
  }

  // ─────────────────────────── Ragdoll PBD ───────────────────────────
  simulateRagdoll(dt, game) {
    const P = this.parts;
    const sub = 2, h = dt / sub;
    const h2 = h * h;
    const base = PLAYER_BASE;
    const speedN = clamp(Math.abs(this.vx) / base.speed, 0, 1.5);
    const grounded = this.onGround;
    const limp = this.stunT > 0 || this.dead || this.downT > 0;
    const gettingUp = this.getupT > 0;
    const dashing = this.dashT > 0;
    const attacking = this.attackT >= 0;
    const w = this.currentWeapon();

    if (grounded) {
      if (speedN > 0.06) this.phase += h * (4 + 11 * Math.min(speedN, 1.2));
    }
    this.stepT += dt * Math.abs(this.vx);

    const hipH = dashing ? 37 : (attacking && w.weight > 1.2 ? 42 : 45);
    const bob = grounded ? Math.sin(this.phase * 2) * 1.8 * Math.min(speedN, 1) : 0;
    const pelvisT = { x: this.x, y: this.y - hipH + bob };
    const leanX = this.facing * (2 + Math.min(speedN, 1.2) * 5) + (dashing ? this.dashVec.x * 10 : 0);
    const attackP = attacking ? clamp(this.attackT / this.attackDur, 0, 1) : 0;
    // Le buste recule pendant l'armement puis accompagne la frappe (couple du swing).
    let attackTwist = 0;
    if (attacking) {
      if (attackP < 0.17) attackTwist = -smooth(attackP / 0.17);
      else if (attackP < 0.67) attackTwist = lerp(-1, 0.7, smooth((attackP - 0.17) / 0.5));
      else attackTwist = lerp(0.7, 0, smooth((attackP - 0.67) / 0.33));
    }
    const attackLean = this.facing * attackTwist * (4.5 + Math.min(3, w.weight * 1.5));
    const chestT = { x: this.x + leanX * 0.85 + attackLean, y: this.y - hipH - 30 + bob * 0.6 };
    const lookX = clamp((this.aim.x - this.x) / 40, -5, 5);
    const headT = { x: chestT.x + leanX * 0.55 + lookX, y: chestT.y - 23 };

    const prevHand = { x: P[HAND_R].x, y: P[HAND_R].y };
    const prevDirX = this.weaponDir.x, prevDirY = this.weaponDir.y;
    const prevTipX = this.weaponTip.x, prevTipY = this.weaponTip.y;

    for (let s = 0; s < sub; s++) {
      // 1. Intégration de Verlet + gravité
      for (let i = 0; i < P.length; i++) {
        const p = P[i];
        const vx = (p.x - p.px) * 0.985, vy = (p.y - p.py) * 0.985;
        p.px = p.x; p.py = p.y;
        p.x += vx; p.y += vy + GRAVITY * h2;
      }

      // 2. Guidage actif (ressorts positionnels)
      const dmgDrive = limp ? 0.05 : gettingUp ? 0.38 : 1;
      // torse
      this._driveP(P[PELVIS], pelvisT.x, pelvisT.y, (grounded ? 0.62 : 0.42) * dmgDrive);
      this._driveP(P[CHEST], chestT.x, chestT.y, (grounded ? 0.5 : 0.36) * dmgDrive);
      this._driveP(P[HEAD], headT.x, headT.y, (grounded ? 0.42 : 0.3) * dmgDrive);

      // Jambes
      const stride = 6 + 23 * Math.min(speedN, 1.25);
      const footLift = 17 * Math.min(speedN, 1.2);
      let fLx, fLy, fRx, fRy, kLx, kLy, kRx, kRy;
      if (grounded && !dashing) {
        if (speedN > 0.06) {
          const cL = Math.cos(this.phase), cR = Math.cos(this.phase + Math.PI);
          fLx = this.x + this.facing * stride * cL;
          fRx = this.x + this.facing * stride * cR;
          fLy = groundY(fLx) - 3 - Math.max(0, Math.sin(this.phase)) * footLift;
          fRy = groundY(fRx) - 3 - Math.max(0, Math.sin(this.phase + Math.PI)) * footLift;
        } else {
          fLx = this.x + this.facing * 7; fLy = this.y - 3;
          fRx = this.x - this.facing * 7; fRy = this.y - 3;
        }
        kLx = lerp(P[PELVIS].x, fLx, 0.5) + this.facing * 8;
        kLy = lerp(P[PELVIS].y, fLy, 0.5) - 3;
        kRx = lerp(P[PELVIS].x, fRx, 0.5) + this.facing * 8;
        kRy = lerp(P[PELVIS].y, fRy, 0.5) - 3;
      } else if (dashing) {
        fLx = this.x - this.facing * 12; fLy = this.y - 12;
        fRx = this.x + this.facing * 14; fRy = this.y - 16;
        kLx = pelvisT.x - this.facing * 8; kLy = pelvisT.y + 14;
        kRx = pelvisT.x + this.facing * 12; kRy = pelvisT.y + 8;
      } else {
        // en l'air : jambes repliées, flottantes
        const tuck = clamp(-this.vy / 600, -0.3, 0.5) * 8;
        fLx = P[PELVIS].x - this.facing * 8; fLy = P[PELVIS].y + 38 - tuck;
        fRx = P[PELVIS].x + this.facing * 13; fRy = P[PELVIS].y + 31 - tuck;
        kLx = P[PELVIS].x - this.facing * 3; kLy = P[PELVIS].y + 20;
        kRx = P[PELVIS].x + this.facing * 11; kRy = P[PELVIS].y + 14;
      }
      const upMul = gettingUp ? 0.45 : 1;
      const legF = limp ? 0.03 : (grounded && !dashing ? 0.55 : 0.14) * upMul;
      const kneeF = limp ? 0.03 : (grounded && !dashing ? 0.42 : 0.16) * upMul;
      this._driveP(P[FOOT_L], fLx, fLy, legF);
      this._driveP(P[FOOT_R], fRx, fRy, legF);
      this._driveP(P[KNEE_L], kLx, kLy, kneeF);
      this._driveP(P[KNEE_R], kRx, kRy, kneeF);

      // Bras gauche (équilibre)
      const chestNow = P[CHEST];
      const shL = { x: chestNow.x - this.facing * 6, y: chestNow.y + 3 };
      const sway = Math.sin(this.phase) * Math.min(speedN, 1) * 7;
      let hlTx, hlTy;
      if (grounded) { hlTx = shL.x - this.facing * 15 - this.vx * 0.012 + sway; hlTy = shL.y + 19; }
      else { hlTx = shL.x - this.facing * 17 + clamp(this.vx * 0.02, -8, 8); hlTy = shL.y + 8 + sway; }
      const elbL = this._ikElbow(shL, { x: hlTx, y: hlTy }, 21, 21, -this.facing);
      const armLF = limp ? 0.03 : 0.32 * (gettingUp ? 0.45 : 1);
      this._driveP(P[ELBOW_L], elbL.x, elbL.y, armLF * 0.9);
      this._driveP(P[HAND_L], hlTx, hlTy, armLF);

      // Bras droit : bras armé contrôlé vers la cible (souris / auto-visée)
      const shR = { x: chestNow.x + this.facing * 6, y: chestNow.y + 2 };
      const target = this.computeArmTarget(shR, w);
      const elbR = this._ikElbow(shR, target, 21, 21, 1);
      const armRF = limp ? 0.04 : ((attacking ? 0.78 - Math.min(0.17, w.weight * 0.105) : 0.55) * (gettingUp ? 0.45 : 1));
      this._driveP(P[ELBOW_R], elbR.x, elbR.y, armRF * 0.85);
      this._driveP(P[HAND_R], target.x, target.y, armRF);

      // 3. Contraintes de distance + collisions sol
      for (let it = 0; it < 5; it++) {
        for (let c = 0; c < this.constraints.length; c++) {
          const [ia, ib, len, st] = this.constraints[c];
          const a = P[ia], b = P[ib];
          let dx = b.x - a.x, dy = b.y - a.y;
          let d = Math.hypot(dx, dy) || 0.0001;
          const diff = ((d - len) / d) * 0.5 * st;
          dx *= diff; dy *= diff;
          a.x += dx; a.y += dy; b.x -= dx; b.y -= dy;
        }
        for (let i = 0; i < P.length; i++) {
          const p = P[i];
          const gy = groundY(p.x) - 1.5;
          if (p.y > gy) {
            const pen = p.y - gy;
            p.y = gy;
            p.x -= (p.x - p.px) * 0.55;
            if (p.py < gy) p.py -= pen * 0.02;
          }
        }
      }
      // Contrainte de longueur du bras droit : le coude reste du bon côté (coude vers le bas)
      // (gérée par la contrainte de distance ; l'IK ne fait que guider)
    }

    // Direction de l'arme
    const hand = P[HAND_R];
    const chest = P[CHEST];
    const shR = { x: chest.x + this.facing * 6, y: chest.y + 2 };
    const hvx = (hand.x - prevHand.x) / Math.max(dt, 0.001), hvy = (hand.y - prevHand.y) / Math.max(dt, 0.001);
    this.handVel.x = hvx; this.handVel.y = hvy;
    this._prevHand.x = prevHand.x; this._prevHand.y = prevHand.y;
    this._prevDir.x = prevDirX; this._prevDir.y = prevDirY;
    const isSwung = w.kind !== 'fist' && w.kind !== 'spear';
    let wx, wy;
    if (isSwung) {
      // L'arme physique impose son angle : la main et le ragdoll suivent le manche.
      wx = Math.cos(this.weaponAngle); wy = Math.sin(this.weaponAngle);
    } else {
      let dx = hand.x - shR.x, dy = hand.y - shR.y;
      const dl = Math.hypot(dx, dy) || 1;
      wx = dx / dl; wy = dy / dl;
      const hsp = Math.hypot(hvx, hvy);
      if (attacking && hsp > 60) {
        const blend = Math.min(0.45, hsp / 1800);
        wx = lerp(wx, hvx / hsp, blend); wy = lerp(wy, hvy / hsp, blend);
        const l2 = Math.hypot(wx, wy) || 1; wx /= l2; wy /= l2;
      }
      this.weaponAngle = Math.atan2(wy, wx);
      this.weaponAngVel = 0;
    }
    this.weaponDir.x = wx; this.weaponDir.y = wy;
    const reach = w.kind === 'fist' ? 4 : w.reach;
    this.weaponTip.x = hand.x + wx * reach;
    this.weaponTip.y = hand.y + wy * reach;
    const invDt = 1 / Math.max(dt, 0.001);
    const pvx = (this.weaponTip.x - prevTipX) * invDt;
    const pvy = (this.weaponTip.y - prevTipY) * invDt;
    if (isSwung) {
      // Vitesse de pointe = rotation réelle de l'arme + élan du corps.
      const ang = this.weaponAngVel;
      const avx = hvx - wy * ang * reach;
      const avy = hvy + wx * ang * reach;
      this.tipVel.x = pvx * 0.45 + avx * 0.55;
      this.tipVel.y = pvy * 0.45 + avy * 0.55;
    } else {
      this.tipVel.x = pvx;
      this.tipVel.y = pvy;
    }
    this.swingSpeed = Math.hypot(this.tipVel.x, this.tipVel.y);
    this.tipSpeed = this.swingSpeed;

    // Écharpe physique
    this.simulateScarf(dt);
  }

  // Impulsion physique sur tous les points du ragdoll (dégâts, chute, onde de choc).
  kickRagdoll(dirX, force = 12, up = 0.4) {
    for (const p of this.parts) {
      p.x += dirX * force;
      p.y -= force * up;
    }
  }

  // Ragdoll mou pendant l'écran de mort : le corps s'effondre et glisse au sol.
  updateDead(dt, game) {
    if (!this._deadStep) { this._deadStep = true; this.kickRagdoll(-this.facing * 0.6, 18, 0.75); }
    this.simulateRagdoll(dt, game);
  }

  computeArmTarget(shR, w) {
    const aim = this.aim;
    const curAim = Math.atan2(aim.y - shR.y, aim.x - shR.x);
    const restR = clamp(Math.hypot(aim.x - shR.x, aim.y - shR.y) || 1, 25, 41);
    const isThrust = w.kind === 'spear' || w.kind === 'fist';
    if (isThrust && this.attackT >= 0) {
      const p = clamp(this.attackT / this.attackDur, 0, 1);
      // La trajectoire est capturée au départ : le bras se replie puis détend la frappe.
      const dirA = this.swingAim;
      const dx = Math.cos(dirA), dy = Math.sin(dirA);
      const isSpear = w.kind === 'spear';
      const baseR = isSpear ? 18 : 15;
      const reachR = isSpear ? 44 : 42;
      const windEnd = isSpear ? 0.12 : 0.1;
      const recoverStart = 0.78;
      if (p < windEnd) {
        const r = lerp(restR, baseR, smooth(p / windEnd));
        return { x: shR.x + dx * r, y: shR.y + dy * r };
      }
      if (p < recoverStart) {
        const k = (p - windEnd) / (recoverStart - windEnd);
        const thrust = Math.pow(Math.sin(k * Math.PI), isSpear ? 0.82 : 0.85);
        const r = baseR + (reachR - baseR) * thrust;
        return { x: shR.x + dx * r, y: shR.y + dy * r };
      }
      const k = smooth((p - recoverStart) / (1 - recoverStart));
      let diffA = curAim - dirA;
      while (diffA > Math.PI) diffA -= Math.PI * 2;
      while (diffA < -Math.PI) diffA += Math.PI * 2;
      const ang = dirA + diffA * k;
      const r = lerp(baseR, restR, k);
      return { x: shR.x + Math.cos(ang) * r, y: shR.y + Math.sin(ang) * r };
    }
    if (!isThrust) {
      // Arme physique : la main suit l'angle réel de l'arme, avec une légère extension pendant le swing.
      const swingN = clamp(Math.abs(this.weaponAngVel) / 10, 0, 1);
      const r = restR + (4 + 5 * swingN) * Math.min(1, w.weight * 0.7 + 0.35);
      return { x: shR.x + Math.cos(this.weaponAngle) * r, y: shR.y + Math.sin(this.weaponAngle) * r };
    }
    // Repos : la main suit la visée
    let dx = aim.x - shR.x, dy = aim.y - shR.y;
    let d = Math.hypot(dx, dy) || 1;
    return { x: shR.x + (dx / d) * restR, y: shR.y + (dy / d) * restR };
  }

  _driveP(p, tx, ty, f) {
    p.x += (tx - p.x) * f;
    p.y += (ty - p.y) * f;
  }

  _ikElbow(sh, hand, l1, l2, bendSign) {
    // bendSign : 1 = coude vers le bas/avant, -1 = vers le bas/arrière
    let dx = hand.x - sh.x, dy = hand.y - sh.y;
    let d = Math.hypot(dx, dy);
    if (d < 0.001) { dx = 0.001; d = 0.001; }
    const dd = clamp(d, Math.abs(l1 - l2) + 0.5, l1 + l2 - 0.6);
    const a = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd);
    const hgt = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    const ux = dx / d, uy = dy / d;
    // perpendiculaire ; on choisit celle qui pointe vers le bas
    let px = -uy, py = ux;
    if (py < 0) { px = -px; py = -py; }
    // si le bras est tendu vers le bas, on décale le coude vers l'arrière
    if (py < 0.25) { px = -this.facing; py = 0.3; const l = Math.hypot(px, py); px /= l; py /= l; }
    return { x: sh.x + ux * a + px * hgt * bendSign, y: sh.y + uy * a + py * hgt * bendSign };
  }

  simulateScarf(dt) {
    const S = this.scarf;
    const anchor = this.parts[CHEST];
    const ax = anchor.x - this.facing * 2, ay = anchor.y - 22;
    const h = dt;
    const wind = Math.sin(performance.now() * 0.003 + this.x * 0.01) * 30;
    for (let i = 0; i < SCARF_N; i++) {
      const s = S[i];
      const vx = (s.x - s.px) * 0.93, vy = (s.y - s.py) * 0.93;
      s.px = s.x; s.py = s.y;
      s.x += vx - this.vx * 0.0012 + wind * 0.002 * (i / SCARF_N);
      s.y += vy + 220 * h * h + Math.cos(performance.now() * 0.004 + i) * 0.08;
      if (i === 0) { s.x = ax; s.y = ay; }
      const prev = i === 0 ? { x: ax, y: ay } : S[i - 1];
      if (i > 0) {
        let dx = s.x - prev.x, dy = s.y - prev.y;
        const d = Math.hypot(dx, dy) || 0.001;
        const target = 6.2;
        s.x = prev.x + (dx / d) * target;
        s.y = prev.y + (dy / d) * target;
      }
      const gy = groundY(s.x) - 1;
      if (s.y > gy) s.y = gy;
    }
  }

  weaponSamples() {
    const w = this.currentWeapon();
    const hand = this.parts[HAND_R];
    const dir = this.weaponDir;
    const pts = [];
    if (w.kind === 'fist') {
      pts.push({ x: hand.x + dir.x * 6, y: hand.y + dir.y * 6 });
      return { pts, radius: 23 };
    }
    const len = w.reach + 6;
    for (let i = 1; i <= 4; i++) {
      const t = i / 4;
      pts.push({ x: hand.x + dir.x * len * t, y: hand.y + dir.y * len * t });
    }
    const radius = w.kind === 'hammer' ? 17 : (w.kind === 'axe' || w.kind === 'scythe' ? 15 : 10);
    return { pts, radius };
  }

  resolveHits(game) {
    const w = this.currentWeapon();
    const { pts, radius } = this.weaponSamples();
    const dmgBase = this.weaponDamage();
    const isThrust = w.kind === 'fist' || w.kind === 'spear';
    // Vitesse réelle de l'arme : c'est l'élan physique qui fait les dégâts et le recul.
    const tipSpeed = Math.hypot(this.tipVel.x, this.tipVel.y);
    const handSpeed = Math.hypot(this.handVel.x, this.handVel.y);
    const impactSpeed = tipSpeed * 0.72 + handSpeed * 0.28;
    const speedN = clamp(impactSpeed / (isThrust ? 1500 : 1900), 0, 1);
    const speedFactor = 0.58 + Math.pow(speedN, 1.3) * 0.95;
    const weightFactor = (0.92 + w.weight * 0.14) * (isThrust ? 0.95 : 1);
    const impactKb = w.kb * (0.58 + speedN * (0.62 + w.weight * 0.34)) * (isThrust ? 0.9 : 1);
    let hitAny = false;
    for (const e of game.enemies) {
      if (e.dead || this.hitSet.has(e.uid)) continue;
      if (Math.abs(e.x - this.x) > 280) continue;
      let hitPt = null;
      for (const pt of pts) {
        // Hitbox corporelle : le coup touche n'importe quelle partie du corps ragdoll.
        if (e.rig ? rigBodyHit(e.rig, pt.x, pt.y, radius) : Math.hypot(pt.x - e.x, pt.y - e.hitY) < radius + e.hitR) { hitPt = pt; break; }
      }
      if (!hitPt) continue;
      this.hitSet.add(e.uid);
      const dmg = dmgBase * speedFactor * weightFactor;
      const dirX = Math.sign(e.x - this.x) || this.facing;
      const hitPos = { x: hitPt.x, y: hitPt.y };
      game.damageEnemy(e, dmg, dirX, w, hitPos, impactKb);
      // Réaction du porteur (troisième loi) : l'impact freine l'arme et repousse le corps.
      this.vx -= dirX * (8 + w.weight * 16) * (0.3 + speedN * 0.8);
      if (!isThrust) this.weaponAngVel *= 0.78 - Math.min(0.18, w.weight * 0.08);
      // Effets des armes
      if (w.slow) e.applySlow(w.slow);
      if (w.burn) e.applyBurn(w.burn + this.level * 0.3, 3.5);
      if (w.lifesteal) { const healed = this.heal(w.lifesteal + (this.currentUpgrade() * 0.3)); if (healed > 0.4) game.floatText(this.x, this.y - 118, `+${Math.round(healed)}`, '#8fe3b0', 0.8); }
      if (w.chain) game.chainLightning(e, w.chain + this.currentUpgrade() * 2, this.hitSet, w);
      hitAny = true;
      this.handsOn = true;
    }
    // Coup porté à GOD (seul le cœur de la forme VI est vulnérable)
    if (game.godBattle && game.godBattle.active && !game.godBattle.over) {
      if (game.godBattle.tryHit(pts, radius, w, game)) hitAny = true;
    }
    // Détourne les projectiles ennemis
    if (game.deflectProjectiles) {
      const deflected = game.deflectProjectiles(pts, radius + 8, this);
      if (deflected) hitAny = true;
    }
    if (hitAny) {
      this.comboCount++;
      this.comboT = 2.6;
      game.hitstop = Math.max(game.hitstop, 0.03 + Math.min(0.085, w.weight * 0.025 + speedN * 0.055));
      game.shake(2.5 + w.weight * 2.4 + speedN * 5);
      game.audio.play(w.weight > 1.2 ? 'heavy' : 'hit');
      game.stats.hits = (game.stats.hits || 0) + 1;
    }
  }

  // Hitbox corporelle du joueur : segments du ragdoll (torse, tête, membres).
  bodyHit(x, y, extra = 0) {
    const P = this.parts;
    const head = P[HEAD];
    if (Math.hypot(x - head.x, y - head.y) <= 9.5 + extra) return true;
    for (let i = 0; i < this.constraints.length; i++) {
      const [ia, ib] = this.constraints[i];
      const A = P[ia], B = P[ib];
      const r = i === 0 ? 10.5 : i === 1 ? 7 : 5.5;
      if (segDist(A.x, A.y, B.x, B.y, x, y) <= r + extra) return true;
    }
    return false;
  }

  reviveAt(x, y) {
    this.x = x; this.y = y;
    this.vx = 0; this.vy = 0; this.onGround = true;
    this.attackT = -1; this.dashT = 0; this.dashVec.x = this.facing; this.dashVec.y = 0;
    this.swingSide = 1; this.tipVel.x = 0; this.tipVel.y = 0; this.swingSpeed = 0;
    this.swingActive = 0; this.weaponAngVel = 0; this.attackKind = null; this.weaponAngleReady = false;
    this.stunT = 0; this.downT = 0; this.getupT = 0; this.balance = this.maxBalance; this.balanceDelay = 0;
    this.prevAttackHeld = false;
    this.dead = false; this._deadStep = false;
    this.invuln = 1.6; this.hp = this.maxHp; this.stamina = PLAYER_BASE.stamina;
    this.initRagdoll();
  }
}
