// PHYSICIA — simulation : boucle de jeu, progression, combat, sauvegarde et événements
import {
  REGIONS, WEAPONS, RARITY, ORIGINAL_IDS, ORIGINAL_SHORT, WORLD_WIDTH,
  REALM_X0, REALM_X1, REALM_SPAWN_X, REALM_EXIT_X, GOD_X, GOD_ARENA, PORTAL_X, FOREST_PEAK_X,
  GOD_LINES, levelHpBonus, regionIndexAt, isRealmX,
  DUNGEONS, dungeonAt, isDungeonX,
} from './config.js';
import {
  clamp, lerp, groundY, buildSpawnSlots, SHRINES, NPCS, CHESTS, ARENAS, PORTALS, arenaAt, lavaAt,
} from './world.js';
import { GodBattle } from './god.js';
import { AudioFX } from './audio.js';
import { Input } from './input.js';
import { Player } from './player.js';
import { Enemy, Projectile, Pickup } from './entities.js';
import { Renderer } from './renderer.js';
import { NpcActor } from './npc.js';

const SAVE_KEY = 'physicia_save_v1';
const SOUND_KEY = 'physicia_sound_v1';
const ARENA_LOCK_X = 90;
const rand = (a, b) => a + Math.random() * (b - a);

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.audio = new AudioFX();
    this.input = new Input(canvas);
    this.input.onAnyInput = () => this.audio.unlock();
    this.renderer = new Renderer(canvas);
    this.input.mouse.x = this.renderer.w * 0.68;
    this.input.mouse.y = this.renderer.h * 0.44;

    // Hooks branchés par l'interface
    this.onToast = null; this.onBanner = null; this.onStateChange = null;
    this.onWeaponChanged = null; this.onRelicsChanged = null; this.onOpenDialogue = null;
    this.onEnding = null; this.onFrame = null; this.onRegionChanged = null;
    this.onOpenGodDialog = null; this.onSandboxChanged = null;

    try {
      const s = localStorage.getItem(SOUND_KEY);
      this.audio.setEnabled(s !== '0');
    } catch { this.audio.setEnabled(true); }

    this.camera = { x: 1000, y: 300, zoom: this.renderer.zoomFor(this.renderer.w, this.renderer.h) };
    this.slots = buildSpawnSlots();
    this.state = 'title';
    this.titleT = 0; this.time = 0; this.playTime = 0;
    this.godMode = false;
    this.resetRuntime(760);
    this.state = 'title';
    this.updateTitle(0);
  }

  // ─────────────────────────── Cycle de vie ───────────────────────────
  start() {
    let last = performance.now();
    const frame = (now) => {
      const dt = Math.min(0.034, Math.max(0.001, (now - last) / 1000));
      last = now;
      this.tick(dt, now);
      this.renderer.render(this, dt);
      if (this.onFrame) this.onFrame(dt, now);
      this.input.endFrame();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  setState(s) {
    if (this.state === s) return;
    const prev = this.state;
    this.state = s;
    if (this.onStateChange) this.onStateChange(s, prev);
  }

  emitToast(text, kind = 'info') { if (this.onToast) this.onToast(text, kind); }
  emitBanner(small, big) { if (this.onBanner) this.onBanner(small, big); }
  emitWeaponChanged() { if (this.onWeaponChanged) this.onWeaponChanged(this.player.currentWeapon()); }

  resetRuntime(startX = 760) {
    this.shrines = new Set();
    this.openedChests = new Set();
    this.takenPedestals = new Set();
    this.bossDefeated = new Set();
    this.originalFlags = [false, false, false, false, false];
    this.godDefeated = false;
    this.godEncounterSeen = false;
    this.godMode = false;
    this.pendingGodReturn = null;
    this.enemies = []; this.projectiles = []; this.pickups = [];
    this.corpses = [];
    this.particles = []; this.floaters = []; this.afterimages = [];
    this.activeBoss = null; this.activeArena = null;
    this.endingCountdown = -1; this.endingSeen = false;
    this.deathT = 0; this.fade = 0; this.fadeTarget = 0;
    this.hitstop = 0; this.shakeMag = 0; this.shakeT = 0;
    this.time = 0; this.playTime = 0; this.autoT = 0;
    this.gateAnnounced = false; this.lastGateToast = -99;
    this.nearInteract = null; this.region = regionIndexAt(startX); this.lastRegion = -1;
    this.bossIntroAt = -99; this.comboShow = 0; this.lastCombo = 0;
    this.player = new Player(this, startX);
    this.godBattle = new GodBattle(this);
    // Chaque PNJ possède son propre corps ragdoll simulé (anciens et forgerons).
    this.npcs = NPCS.map(n => new NpcActor(n));
    for (const s of this.slots) { s.enemy = null; s.respawnAt = 0; }
  }

  enterTitle() {
    this.resetRuntime(760);
    this.setState('title');
    this.titleT = 0;
    this.emitWeaponChanged();
    this.updateTitle(0);
  }

  newGame() {
    this.resetRuntime(760);
    this.setState('playing');
    this.fade = 1; this.fadeTarget = 0;
    this.updateCamera(0, true);
    this.updateEnemyPopulation(true);
    this.syncRelics();
    this.emitWeaponChanged();
    const R = REGIONS[0];
    this.lastRegion = 0; this.region = 0;
    this.emitBanner(R.nation, R.name);
    if (this.onRegionChanged) this.onRegionChanged(0, R);
    this.emitToast("Vous ne portez rien — pas même une arme. Explorez les cinq régions libres de PHYSICIA et devenez une légende.", 'info');
    this.saveGame();
    if (this.onSandboxChanged) this.onSandboxChanged();
  }

  continueGame() {
    if (!this.loadGame()) this.newGame();
  }

  // ─────────────────────────── Sauvegarde ───────────────────────────
  readSaveData() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const d = JSON.parse(raw);
      if (!d || d.v !== 1 || !d.player) return null;
      return d;
    } catch { return null; }
  }
  hasSave() { return !!this.readSaveData(); }

  saveGame(manual = false) {
    try {
      const p = this.player;
      // La Demeure de GOD n'est jamais sauvegardée en tant que position : on
      // restaure le joueur au sommet. Les donjons, eux, conservent leur position.
      const safeX = isRealmX(p.x) ? clamp(FOREST_PEAK_X - 360, 80, WORLD_WIDTH - 80) : p.x;
      const safeResp = { ...p.respawn };
      if (isRealmX(safeResp.x)) safeResp.x = clamp(FOREST_PEAK_X - 360, 80, WORLD_WIDTH - 80);
      const data = {
        v: 1, savedAt: Date.now(), playTime: this.playTime,
        player: {
          x: safeX, y: 0,
          level: p.level, xp: p.xp, hp: p.hp, maxHp: p.maxHp, stamina: p.stamina,
          shards: p.shards, potions: p.potions, maxPotions: p.maxPotions,
          weapons: p.weapons.map(w => ({ id: w.id, upg: w.upg || 0 })),
          equipped: p.equipped, respawn: safeResp, stats: { ...p.stats },
        },
        shrines: [...this.shrines], openedChests: [...this.openedChests],
        takenPedestals: [...this.takenPedestals], bossDefeated: [...this.bossDefeated],
        gateAnnounced: this.gateAnnounced, endingSeen: this.endingSeen,
        godDefeated: this.godDefeated, godEncounterSeen: this.godEncounterSeen,
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
      this.lastSaveAt = Date.now();
      if (manual) this.emitToast('Partie sauvegardée.', 'save');
      return true;
    } catch {
      if (manual) this.emitToast('Sauvegarde impossible (stockage indisponible).', 'warn');
      return false;
    }
  }

  loadGame() {
    const d = this.readSaveData();
    if (!d) return false;
    const sp = d.player || {};
    let px = Number(sp.x);
    if (!Number.isFinite(px)) px = 760;
    const lastX = REGIONS[REGIONS.length - 1].x1 - 80;
    if (px > WORLD_WIDTH - 80 && !isDungeonX(px)) px = 760;
    px = clamp(px, 80, lastX);
    if (isRealmX(px)) px = clamp(FOREST_PEAK_X - 360, 80, REALM_X0 - 80);
    this.resetRuntime(px);
    const p = this.player;

    // Armes
    const owned = Array.isArray(sp.weapons) ? sp.weapons : [];
    p.weapons = [{ id: 'fists', upg: 0 }];
    for (const w of owned) {
      if (!w || w.id === 'fists' || !WEAPONS[w.id] || p.weapons.some(o => o.id === w.id)) continue;
      p.weapons.push({ id: w.id, upg: Math.max(0, Math.floor(Number(w.upg) || 0)) });
    }
    p.equipped = clamp(Math.floor(Number(sp.equipped) || 0), 0, p.weapons.length - 1);

    p.level = Math.max(1, Math.floor(Number(sp.level) || 1));
    p.xp = Math.max(0, Number(sp.xp) || 0);
    p.maxHp = levelHpBonus(p.level);
    p.hp = clamp(Number(sp.hp) || p.maxHp, 1, p.maxHp);
    p.stamina = 100;
    p.shards = Math.max(0, Math.floor(Number(sp.shards) || 0));
    p.maxPotions = 5;
    p.potions = clamp(Math.floor(sp.potions ?? 1), 0, p.maxPotions);
    if (sp.respawn && Number.isFinite(Number(sp.respawn.x))) {
      let rx = Number(sp.respawn.x);
      if (rx > WORLD_WIDTH - 60 && !isDungeonX(rx)) rx = 760;
      p.respawn = { x: clamp(rx, 60, lastX), y: 0 };
      if (isRealmX(p.respawn.x)) p.respawn.x = clamp(FOREST_PEAK_X - 360, 80, REALM_X0 - 80);
      p.respawn.y = groundY(p.respawn.x);
    }
    if (sp.stats && typeof sp.stats === 'object') Object.assign(p.stats, sp.stats);

    const setOf = (arr) => new Set(Array.isArray(arr) ? arr : []);
    this.shrines = setOf(d.shrines);
    this.openedChests = setOf(d.openedChests);
    this.takenPedestals = setOf(d.takenPedestals);
    this.bossDefeated = setOf(d.bossDefeated);
    this.gateAnnounced = !!d.gateAnnounced;
    this.endingSeen = !!d.endingSeen;
    this.godDefeated = !!d.godDefeated;
    this.godEncounterSeen = !!d.godEncounterSeen;
    this.godBattle.defeated = this.godDefeated;
    this.playTime = Math.max(0, Number(d.playTime) || 0);

    p.x = px;
    p.y = groundY(p.x);
    p.initRagdoll();

    this.setState('playing');
    this.fade = 1; this.fadeTarget = 0;
    this.lastRegion = -1;
    this.updateCamera(0, true);
    this.updateEnemyPopulation(true);
    this.syncRelics();
    this.emitWeaponChanged();
    this.emitToast('Aventure restaurée.', 'info');
    if (this.onSandboxChanged) this.onSandboxChanged();
    return true;
  }

  // ─────────────────────────── Boucle ───────────────────────────
  tick(dt, now) {
    const s = this.state;
    if (s === 'title') {
      this.titleT += dt;
      this.updateAmbient(dt);
      this.updateTitle(dt);
    } else if (s === 'playing') {
      this.updatePlaying(dt, now);
    } else if (s === 'dying') {
      this.updateDying(dt, now);
    } else {
      // pause, carte, dialogue, fin : le monde est figé mais les particules vivent
      this.updateAmbient(dt);
    }
    if (this.state !== 'title') {
      this.fade += (this.fadeTarget - this.fade) * Math.min(1, dt * 5.5);
      if (Math.abs(this.fadeTarget - this.fade) < 0.004) this.fade = this.fadeTarget;
    }
  }

  updateTitle(dt) {
    this.updateEnemyPopulation(true);
    const w = this.renderer.w, h = this.renderer.h;
    this.camera.zoom = this.renderer.zoomFor(w, h);
    const halfW = w / (2 * this.camera.zoom);
    const tx = clamp(1400 + Math.sin(this.titleT * 0.1 + 0.6) * 280, halfW, WORLD_WIDTH - halfW);
    this.camera.x = tx;
    this.camera.y = groundY(tx) - 140;
  }

  updatePlaying(dt, now) {
    this.updateAmbient(dt);
    if (this.hitstop > 0) { this.hitstop -= dt; this.updateCamera(dt); return; }

    this.time += dt; this.playTime += dt;
    const p = this.player;

    // Changement de région
    const r = regionIndexAt(p.x);
    if (r !== this.lastRegion) {
      const first = this.lastRegion === -1;
      this.lastRegion = r; this.region = r;
      const R = REGIONS[r];
      this.emitBanner(R.nation, R.name);
      if (!first) this.audio.play('shrine');
      if (this.onRegionChanged) this.onRegionChanged(r, R);
    }

    const aim = this.computeAim();
    p.update(dt, this.input, this, aim);
    if (this.state !== 'playing') return; // un dialogue vient de s'ouvrir
    if (this.state !== 'playing' || p.hp <= 0) return;

    // Verrouillage dans l'arène du gardien
    if (this.activeArena) {
      const a = this.activeArena;
      p.x = clamp(p.x, a.x - a.hw + 34, a.x + a.hw - 34);
      if (p.x <= a.x - a.hw + 35 && p.vx < 0) p.vx = 0;
      if (p.x >= a.x + a.hw - 35 && p.vx > 0) p.vx = 0;
    }

    // Arène de GOD : le joueur reste dans l'enceinte divine pendant le combat
    if (this.godBattle.active && !this.godBattle.over && isRealmX(p.x)) {
      p.x = clamp(p.x, GOD_ARENA.x0 + 36, GOD_ARENA.x1 - 36);
      if (p.x <= GOD_ARENA.x0 + 37 && p.vx < 0) p.vx = 0;
      if (p.x >= GOD_ARENA.x1 - 37 && p.vx > 0) p.vx = 0;
    }

    this.updateBossArenas();
    this.updateEnemyPopulation();
    this.godBattle.update(dt, this);
    if (this.state !== 'playing') return;

    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (!e.dead) e.update(dt, this);
    }
    // Physique des PNJ (ragdolls)
    for (let i = 0; i < this.npcs.length; i++) {
      const a = this.npcs[i];
      if (Math.abs(a.x - p.x) < 1800) a.update(dt, this);
    }
    // Cadavres ragdoll : les corps abandonnés aux membres liés retombent et glissent au sol.
    for (let i = 0; i < this.corpses.length; i++) {
      const c = this.corpses[i];
      if (Math.abs(c.x - p.x) < 2200) c.updateCorpse(dt);
      else c.deathT = Math.max(c.deathT, c.corpseDur - 0.2);
    }
    this.corpses = this.corpses.filter(c => c.deathT < c.corpseDur);
    for (let i = 0; i < this.projectiles.length; i++) {
      const pr = this.projectiles[i];
      if (!pr.dead) pr.update(dt, this);
    }
    for (let i = 0; i < this.pickups.length; i++) {
      const pk = this.pickups[i];
      if (!pk.dead) pk.update(dt, this);
    }
    this.enemies = this.enemies.filter(e => !e.dead && !e.culled);
    this.projectiles = this.projectiles.filter(pr => !pr.dead);
    this.pickups = this.pickups.filter(pk => !pk.dead);

    this.updateCamera(dt);
    this.updateInteract();
    this.updateCombo();
    this.updateGateFx();

    // Fin de partie (après le boss final)
    if (this.endingCountdown > 0) {
      this.endingCountdown -= dt;
      if (this.endingCountdown <= 0) {
        this.endingCountdown = -1;
        this.endingSeen = true;
        if (this.onEnding) this.onEnding();
        this.setState('ending');
        this.audio.play('victory');
        this.saveGame();
        return;
      }
    }

    this.autoT += dt;
    if (this.autoT >= 12) { this.autoT = 0; this.saveGame(); }
  }

  updateDying(dt) {
    this.deathT += dt;
    this.updateAmbient(dt);
    this.player.updateDead(dt, this);
    for (const c of this.corpses) c.updateCorpse(dt);
    this.corpses = this.corpses.filter(c => c.deathT < c.corpseDur);
    this.updateCamera(dt);
    if (this.deathT >= 1.4) {
      this.resetActiveBoss();
      this.projectiles = [];
      this.clearMinions(null, true);
      const p = this.player;
      if (this.pendingGodReturn) {
        // GOD a terrassé le joueur : retour au sommet, armes reprises par GOD.
        const rx = clamp(FOREST_PEAK_X - 360, 80, REALM_X0 - 80);
        this.pendingGodReturn = null;
        p.respawn = { x: rx, y: groundY(rx) };
        p.reviveAt(rx, groundY(rx));
        p.dead = false;
        this.fade = 1; this.fadeTarget = 0;
        this.updateCamera(0, true);
        this.lastRegion = -1;
        this.setState('playing');
        this.emitToast('GOD vous a renvoyé au sommet du Mont Émeraude.', 'warn');
        this.emitToast(GOD_LINES.failReclaim, 'boss');
        this.audio.play('shrine');
      } else {
        const resp = p.respawn;
        p.reviveAt(resp.x, groundY(resp.x));
        p.dead = false;
        this.fade = 1; this.fadeTarget = 0;
        this.updateCamera(0, true);
        this.lastRegion = -1;
        this.setState('playing');
        this.emitToast('Vous vous réveillez au sanctuaire.', 'info');
        this.audio.play('shrine');
      }
      if (this.onSandboxChanged) this.onSandboxChanged();
    }
  }

  // ─────────────────────────── Ambiance & caméra ───────────────────────────
  updateAmbient(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) { this.particles.splice(i, 1); continue; }
      if (p.kind !== 'ring' && p.kind !== 'bolt') {
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.gravity) p.vy += p.gravity * dt;
        if (p.drag) { const d = Math.pow(1 - p.drag, dt * 60); p.vx *= d; p.vy *= d; }
      }
    }
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      const f = this.floaters[i];
      f.life -= dt;
      if (f.life <= 0) { this.floaters.splice(i, 1); continue; }
      f.y += f.vy * dt; f.vy *= Math.pow(0.93, dt * 60);
      if (f.x !== undefined && f.follow) { f.x = this.player.x; }
    }
    for (let i = this.afterimages.length - 1; i >= 0; i--) {
      const g = this.afterimages[i];
      g.life -= dt;
      if (g.life <= 0) this.afterimages.splice(i, 1);
    }
    if (this.shakeT > 0) this.shakeT = Math.max(0, this.shakeT - dt);
    if (this.particles.length > 560) this.particles.splice(0, this.particles.length - 560);
  }

  updateCamera(dt, snap = false) {
    const w = this.renderer.w, h = this.renderer.h;
    this.camera.zoom = this.renderer.zoomFor(w, h);
    const z = this.camera.zoom, p = this.player;
    const halfW = w / (2 * z);
    const inRealm = isRealmX(p.x);
    const dun = dungeonAt(p.x);
    const minX = dun ? dun.x0 : inRealm ? REALM_X0 : 0;
    const maxX = dun ? dun.x1 : inRealm ? REALM_X1 : WORLD_WIDTH;
    let tx = p.x + clamp((p.aim.x - p.x) * 0.12, -80, 80) + p.vx * 0.06;
    let ty = p.y - 116 + clamp(p.vy * 0.05, -40, 50);
    tx = clamp(tx, minX + halfW, maxX - halfW);
    ty = clamp(ty, 90, 690);
    if (snap || !Number.isFinite(this.camera.x)) {
      this.camera.x = tx; this.camera.y = ty;
    } else {
      const kx = 1 - Math.exp(-dt * 7), ky = 1 - Math.exp(-dt * 4.6);
      this.camera.x = lerp(this.camera.x, tx, kx);
      this.camera.y = lerp(this.camera.y, ty, ky);
    }
    this.camera.x = clamp(this.camera.x, minX + halfW, maxX - halfW);
  }

  computeAim() {
    const p = this.player, inp = this.input;
    // Joystick droit tactile : orientation libre du bras / de l'arme
    if (inp.aimStick && inp.aimStick.active && Math.hypot(inp.aimStick.x, inp.aimStick.y) > 0.16) {
      const s = inp.aimStick;
      const len = Math.hypot(s.x, s.y) || 1;
      const reach = 280 * clamp(len, 0.25, 1);
      return { x: p.x + (s.x / len) * reach, y: p.y - 58 + (s.y / len) * reach };
    }
    if (inp.isTouch) {
      if (this.godBattle && this.godBattle.active && !this.godBattle.over && this.godBattle.form === 6) {
        const hp = this.godBattle.heartPos();
        return { x: hp.x, y: hp.y };
      }
      if (this.godBattle && this.godBattle.active && !this.godBattle.over) {
        const fx = this.godBattle.x, fy = this.godBattle.y - 108;
        return { x: fx, y: fy };
      }
      let best = null, bd = 440;
      for (const e of this.enemies) {
        if (e.dead || (e.boss && !e.active)) continue;
        const d = Math.abs(e.x - p.x) + Math.abs(e.hitY - (p.y - 58)) * 0.6;
        if (d < bd) { bd = d; best = e; }
      }
      if (best) return { x: best.x, y: best.hitY };
      return { x: p.x + p.facing * 150, y: p.y - 78 };
    }
    const z = this.camera.zoom;
    return {
      x: this.camera.x + (inp.mouse.x - this.renderer.w / 2) / z,
      y: this.camera.y + (inp.mouse.y - this.renderer.h * 0.6) / z,
    };
  }

  // ─────────────────────────── Portail, GOD & reliques ───────────────────────────
  originalsOwnedCount() { return this.player.originalsCount(); }
  gateOpen() { return this.player.originalsCount() >= 5; }
  gateLocked() { return !this.gateOpen(); }
  lavaAt(x) { return lavaAt(x); }
  arenaAtX(x) { return arenaAt(x); }
  sandboxUnlocked() {
    if (this.godDefeated || this.player.hasWeapon('physicia_heart')) return true;
    // Même avant de charger la partie, un sauvegarde divine débloque le Sandbox depuis l'écran titre.
    const d = this.readSaveData();
    return !!(d && (d.godDefeated || (d.player && Array.isArray(d.player.weapons)
      && d.player.weapons.some(w => w && w.id === 'physicia_heart'))));
  }
  isInRealm() { return isRealmX(this.player.x); }

  syncRelics() {
    this.originalFlags = ORIGINAL_IDS.map(id => this.player.hasWeapon(id));
    if (this.onRelicsChanged) this.onRelicsChanged();
  }

  onGateBlocked() {
    if (this.playTime - this.lastGateToast < 3.2) return;
    this.lastGateToast = this.playTime;
    const missing = 5 - this.originalsOwnedCount();
    this.emitToast(`Le portail de GOD est scellé : il manque ${missing} Arme${missing > 1 ? 's' : ''} originelle${missing > 1 ? 's' : ''} sur les cinq.`, 'warn');
    this.audio.play('click');
    this.burst(PORTAL_X - 60, groundY(PORTAL_X) - 200, '#c79bff', 14, 120, 0.5);
  }

  updateGateFx() {
    const locked = this.gateLocked();
    const p = this.player;
    if (locked && p.x > PORTAL_X - 480 && Math.random() < 0.22) {
      this.particles.push({
        kind: 'dot', x: PORTAL_X - 40 + rand(-26, 26), y: groundY(PORTAL_X) - rand(80, 360),
        vx: rand(-14, 14), vy: rand(-60, -20), gravity: 0, drag: 0.01,
        size: rand(1.4, 3), color: '#c79bff', life: 0.9, maxLife: 0.9, shrink: true, glow: true,
      });
    }
  }

  // ─────────────────────────── Donjons ───────────────────────────
  enterDungeon(d) {
    const p = this.player;
    p.x = d.spawnX; p.y = groundY(p.x);
    p.vx = 0; p.vy = 0; p.onGround = true; p.attackT = -1; p.dashT = 0; p.invuln = Math.max(p.invuln, 0.7);
    p.initRagdoll();
    this.activeBoss = null; this.activeArena = null;
    this.projectiles = [];
    this.lastRegion = -1;
    const idx = 6 + DUNGEONS.indexOf(d);
    this.region = idx;
    this.updateCamera(0, true);
    this.fade = 0.85; this.fadeTarget = 0;
    this.audio.play('gate');
    this.emitBanner(REGIONS[idx].nation, REGIONS[idx].name);
    this.emitToast(`${d.name} : vainquez ses gardiens et trouvez le trésor au fond.`, 'info');
    this.emitShock(p.x, p.y, 160, d.accent);
    this.burst(p.x, p.y - 60, d.accent, 22, 210, 0.7);
    this.updateEnemyPopulation(true);
  }

  leaveDungeon(d) {
    const p = this.player;
    const pt = PORTALS.find(o => o.dungeon.id === d.id);
    p.x = pt ? pt.x - 90 : 760; p.y = groundY(p.x);
    p.vx = 0; p.vy = 0; p.onGround = true; p.attackT = -1; p.dashT = 0;
    p.initRagdoll();
    this.projectiles = [];
    this.lastRegion = -1;
    const R = REGIONS[d.region];
    this.region = d.region;
    this.updateCamera(0, true);
    this.fade = 0.85; this.fadeTarget = 0;
    this.audio.play('gate');
    this.emitBanner(R.nation, R.name);
  }

  // ─────────────────────────── Demeure de GOD ───────────────────────────
  enterRealm() {
    if (this.gateLocked()) { this.onGateBlocked(); return; }
    const p = this.player;
    p.x = REALM_SPAWN_X; p.y = groundY(p.x);
    p.vx = 0; p.vy = 0; p.onGround = true; p.attackT = -1; p.dashT = 0; p.invuln = Math.max(p.invuln, 1.0);
    p.initRagdoll();
    this.activeBoss = null; this.activeArena = null;
    this.projectiles = [];
    this.lastRegion = -1; this.region = 5;
    this.updateCamera(0, true);
    this.fade = 0.85; this.fadeTarget = 0;
    this.audio.play('gate');
    this.emitBanner(REGIONS[5].nation, REGIONS[5].name);
    this.emitShock(p.x, p.y, 220, '#ffe07a');
    this.burst(p.x, p.y - 70, '#ffe07a', 34, 260, 0.9);
    this.burst(p.x, p.y - 70, '#ffffff', 16, 190, 0.7);
    this.updateEnemyPopulation(true);
    // GOD accueille le joueur dès son arrivée (s'il n'a pas déjà été vaincu)
    if (!this.godDefeated) this.openGodDialogue();
    else this.emitToast("GOD vous accueille en sa demeure : « Sois le bienvenu chez toi, nouveau Dieu de PHYSICIA. »", 'relic');
  }

  leaveRealm() {
    if (this.godBattle.active && !this.godBattle.over) return;
    const p = this.player;
    p.x = clamp(PORTAL_X - 170, 80, REALM_X0 - 80);
    p.y = groundY(p.x);
    p.vx = 0; p.vy = 0; p.onGround = true; p.attackT = -1; p.dashT = 0;
    p.initRagdoll();
    this.projectiles = [];
    this.lastRegion = -1; this.region = 0;
    this.updateCamera(0, true);
    this.fade = 0.85; this.fadeTarget = 0;
    this.audio.play('gate');
    this.emitBanner(REGIONS[0].nation, REGIONS[0].name);
  }

  openGodDialogue() {
    if (this.godBattle.active && !this.godBattle.over) return;
    this.godEncounterSeen = true;
    if (this.onOpenGodDialog) this.onOpenGodDialog();
    else this.startGodBattle();
  }

  startGodBattle() {
    if (this.godBattle.active && !this.godBattle.over) return;
    if (!isRealmX(this.player.x)) {
      this.player.x = REALM_SPAWN_X; this.player.y = groundY(REALM_SPAWN_X); this.player.initRagdoll();
    }
    this.activeBoss = null; this.activeArena = null;
    this.endingCountdown = -1;
    this.setState('playing');
    this.godBattle.begin(this);
    this.updateCamera(0, true);
  }

  onPlayerGodHit(cause, dirX = 1) {
    if (this.godBattle.over || !this.godBattle.active) return;
    if (this.godMode) {
      this.player.invuln = Math.max(this.player.invuln, 0.4);
      return;
    }
    this.godBattle.over = true;
    this.godBattle.active = false;
    this.godBattle.failCause = 'hit';
    this.clearMinions('a_god', true);
    this.projectiles = [];
    this.godBattle.shots.length = 0;
    const p = this.player;
    this.audio.play('die');
    this.shake(20);
    this.burst(p.x, p.y - 60, '#fff0c0', 30, 300, 0.9);
    this.burst(p.x, p.y - 60, '#ff6b7a', 20, 220, 0.8);
    this.emitBanner('GOD', 'Échec — votre trépas était prévisible');
    this.emitToast(GOD_LINES.failHit, 'boss');
    this.reclaimOriginals();
    p.hp = 0; p.dead = true; p.attackT = -1; p.dashT = 0; p.vx = 0; p.vy = 0;
    p.stats.deaths = (p.stats.deaths || 0) + 1;
    this.pendingGodReturn = true;
    this.deathT = 0;
    this.fade = 0; this.fadeTarget = 1;
    this.setState('dying');
  }

  onGodFailure(cause = 'missed') {
    if (this.godBattle.over) return;
    this.godBattle.over = true;
    this.godBattle.active = false;
    this.godBattle.won = false;
    this.godBattle.failCause = cause;
    this.clearMinions('a_god', true);
    this.projectiles = [];
    this.godBattle.shots.length = 0;
    const p = this.player;
    this.audio.play('die');
    this.shake(14);
    this.burst(p.x, p.y - 70, '#fff0c0', 24, 240, 0.8);
    this.emitBanner('GOD', cause === 'missed' ? "L'occasion est manquée" : 'Vous avez échoué');
    this.emitToast(cause === 'missed' ? GOD_LINES.failMiss : GOD_LINES.failHit, 'boss');
    this.reclaimOriginals();
    // GOD renvoie le joueur au sommet du Mont Émeraude, sans les armes.
    const rx = clamp(FOREST_PEAK_X - 360, 80, REALM_X0 - 80);
    p.x = rx; p.y = groundY(rx); p.vx = 0; p.vy = 0; p.onGround = true; p.attackT = -1; p.dashT = 0;
    p.hp = p.maxHp; p.invuln = 2.0; p.dead = false;
    p.respawn = { x: rx, y: p.y };
    p.initRagdoll();
    this.lastRegion = -1; this.region = 0;
    this.updateCamera(0, true);
    this.fade = 1; this.fadeTarget = 0;
    this.emitToast(GOD_LINES.failReclaim, 'warn');
    if (this.onSandboxChanged) this.onSandboxChanged();
    this.saveGame();
  }

  reclaimOriginals() {
    const p = this.player;
    const removedAnchors = p.weapons.filter(w => {
      const def = WEAPONS[w.id];
      return def && def.original !== undefined;
    });
    if (removedAnchors.length) {
      const currentId = (p.weapons[p.equipped] || {}).id;
      p.weapons = p.weapons.filter(w => !(WEAPONS[w.id] && WEAPONS[w.id].original !== undefined));
      if (!p.weapons.length) p.weapons = [{ id: 'fists', upg: 0 }];
      let eq = p.weapons.findIndex(w => w.id === currentId);
      if (eq < 0) eq = 0;
      p.equipped = eq;
      p.attackT = -1;
    }
    // Les cinq gardiens reprennent leurs armes : il faut les vaincre à nouveau.
    for (const a of ARENAS) {
      if (!a.weapon) continue;
      this.bossDefeated.delete(a.id);
      this.takenPedestals.delete(a.id);
    }
    // Les boss vaincus sont retirés de la liste pour réapparaître dans leurs arènes.
    this.enemies = this.enemies.filter(e => !(e.boss && ARENAS.some(a => a.id === (e.arena && e.arena.id))));
    this.corpses = this.corpses.filter(c => !(c.boss && ARENAS.some(a => a.id === (c.arena && c.arena.id))));
    this.activeBoss = null; this.activeArena = null;
    this.gateAnnounced = false;
    this.godEncounterSeen = false;
    this.godBattle.defeated = false;
    this.godBattle.reset();
    this.syncRelics();
    this.emitWeaponChanged();
    this.saveGame();
  }

  onGodVictory() {
    if (this.godBattle.over) return;
    const p = this.player;
    this.godBattle.over = true;
    this.godBattle.active = false;
    this.godBattle.won = true;
    this.godBattle.defeated = true;
    this.godDefeated = true;
    this.godBattle.shots.length = 0;
    this.clearMinions('a_god', true);
    this.projectiles = [];
    p.invuln = Math.max(p.invuln, 3.5);
    p.heal(p.maxHp);
    const isNew = p.addWeapon('physicia_heart');
    this.audio.play('victory');
    this.shake(24);
    this.emitShock(this.godBattle.x, this.godBattle.y, 320, '#fff0b8');
    // Le corps ragdoll de GOD s'effondre, foudroyé au cœur.
    this.godBattle.collapse(Math.sign(this.godBattle.x - p.x) || 1);
    this.burst(this.godBattle.x, this.godBattle.y - 110, '#ffe07a', 64, 380, 1.2);
    this.burst(this.godBattle.x, this.godBattle.y - 110, '#ff7a9a', 40, 300, 1.0);
    this.burst(this.godBattle.x, this.godBattle.y - 110, '#ffffff', 30, 240, 0.9);
    this.floatText(p.x, p.y - 160, 'CŒUR DE PHYSICIA', '#ffe6a8', 2.4, 26);
    this.emitBanner('GOD accorde sa bénédiction', 'Le Cœur de PHYSICIA');
    this.emitToast(GOD_LINES.win1, 'relic');
    this.emitToast(GOD_LINES.win2, 'relic');
    this.emitToast('Vous êtes le nouveau Dieu de PHYSICIA. Le mode Sandbox est débloqué !', 'relic');
    this.endingCountdown = 3.2;
    this.syncRelics();
    this.emitWeaponChanged();
    if (this.onSandboxChanged) this.onSandboxChanged();
    this.saveGame();
    if (isNew) { /* arme divine équipée */ }
  }

  // ─────────────────────────── Mode Sandbox ───────────────────────────
  sandboxTeleport(spot) {
    if (!this.sandboxUnlocked()) return false;
    if (this.godBattle.active && !this.godBattle.over) return false;
    const p = this.player;
    p.x = clamp(spot.x, 60, REGIONS[REGIONS.length - 1].x1 - 60);
    p.y = groundY(p.x);
    p.vx = 0; p.vy = 0; p.onGround = true; p.attackT = -1; p.dashT = 0;
    p.invuln = Math.max(p.invuln, 1.2);
    p.initRagdoll();
    p.respawn = { x: p.x, y: p.y };
    this.projectiles = [];
    this.clearMinions(null, true);
    this.resetActiveBoss();
    this.godBattle.reset();
    this.godBattle.defeated = this.godDefeated;
    this.lastRegion = -1;
    this.updateCamera(0, true);
    this.fade = 0.85; this.fadeTarget = 0;
    this.setState('playing');
    this.emitToast(`Téléportation divine : ${spot.name}.`, 'relic');
    this.audio.play('gate');
    this.saveGame();
    return true;
  }

  sandboxSetGodMode(on) {
    if (!this.sandboxUnlocked()) return;
    this.godMode = !!on;
    if (this.godMode) this.player.invuln = Math.max(this.player.invuln, 1.0);
    this.emitToast(this.godMode ? 'Mode divin activé : vous êtes invulnérable.' : 'Mode divin désactivé.', 'relic');
  }

  // ─────────────────────────── Population de monstres ───────────────────────────
  updateEnemyPopulation(snap = false) {
    const center = this.state === 'title' ? this.camera.x : this.player.x;
    let alive = 0;
    for (const e of this.enemies) if (!e.dead && !e.boss) alive++;
    for (const slot of this.slots) {
      if (slot.enemy) {
        const e = slot.enemy;
        if (e.dead) { slot.enemy = null; continue; }
        if (!e.aggro && Math.abs(e.x - center) > 3600) {
          e.culled = true; slot.enemy = null; slot.respawnAt = 0;
        }
        continue;
      }
      if (slot.respawnAt > 0) {
        if (this.state === 'title' || this.time < slot.respawnAt) continue;
        slot.respawnAt = 0;
      }
      if (Math.abs(slot.x - center) > 2000) continue;
      if (this.state !== 'title' && Math.abs(slot.x - this.player.x) < 280) continue;
      if (alive >= 34) break;
      const e = new Enemy(slot.kind, slot.x, slot.level, { elite: slot.elite });
      e.slot = slot;
      slot.enemy = e;
      this.enemies.push(e);
      alive++;
    }
    if (snap) this.enemies = this.enemies.filter(e => !e.culled);
  }

  getOrCreateBoss(arena) {
    let boss = this.enemies.find(e => e.boss && e.arena && e.arena.id === arena.id && !e.dead);
    if (!boss) {
      const dir = this.player.x < arena.x ? 1 : -1;
      boss = new Enemy(arena.boss, arena.x + dir * 210, 1, { boss: true, arena, weapon: arena.weapon });
      boss.y = boss.fly ? groundY(boss.x) - boss.hover : groundY(boss.x);
      boss.facing = -dir; boss.syncHit();
      this.enemies.push(boss);
    }
    return boss;
  }

  updateBossArenas() {
    const p = this.player;
    const a = arenaAt(p.x);
    if (a && !this.bossDefeated.has(a.id)) {
      if (!this.activeArena || this.activeArena.id !== a.id) {
        const boss = this.getOrCreateBoss(a);
        boss.active = true; boss.state = 'chase'; boss.curMove = null; boss.moveT = 0;
        boss.moveCd = 1.15; boss.contactCd = 0.5; boss.phase = boss.hp < boss.maxHp * 0.5 ? 2 : 1;
        this.activeBoss = boss; this.activeArena = a;
        this.audio.play('boss');
        this.shake(11);
        this.emitBanner(boss.def.title, boss.def.name);
        this.emitToast(boss.def.reveal, 'boss');
        this.emitShock(boss.x, groundY(boss.x), 180, boss.def.accent);
      }
    } else if (this.activeArena) {
      // Le joueur a quitté l'arène (ne devrait pas arriver à cause du verrouillage)
      this.resetActiveBoss();
    }
  }

  resetActiveBoss() {
    const boss = this.activeBoss;
    if (boss && !boss.dead) {
      boss.active = false; boss.hp = boss.maxHp; boss.phase = 1; boss.state = 'chase';
      boss.curMove = null; boss.moveT = 0; boss.moveCd = 1.4; boss.summoned = false;
      boss.vx = 0; boss.vy = 0; boss.slowT = 0; boss.burnT = 0; boss.flash = 0;
      boss.facing = this.player.x < boss.x ? -1 : 1;
      boss.syncHit();
    }
    if (this.activeArena) this.clearMinions(this.activeArena.id, true);
    this.projectiles = [];
    this.activeBoss = null; this.activeArena = null;
  }

  clearMinions(arenaId, poof = true) {
    for (const e of this.enemies) {
      if (e.dead || !e.isMinion) continue;
      if (arenaId && (!e.minionArena || e.minionArena.id !== arenaId)) continue;
      e.dead = true;
      if (poof) {
        this.burst(e.x, e.hitY, e.def.color, 12, 180, 0.5);
        this.emitShock(e.x, groundY(e.x), 46, e.def.color);
      }
    }
  }

  spawnMinion(kind, x, level, arena) {
    const e = new Enemy(kind, x, level, {});
    e.isMinion = true; e.minionArena = arena;
    e.aggro = true; e.state = 'chase'; e.facing = this.player.x < x ? -1 : 1;
    e.y = groundY(x);
    this.enemies.push(e);
    this.burst(x, e.y - 60, e.def.color, 16, 170, 0.55);
    return e;
  }

  // ─────────────────────────── Interactions ───────────────────────────
  updateInteract() {
    const p = this.player;
    let best = null, bestD = Infinity;
    const consider = (obj, d, max) => { if (d <= max && d < bestD) { bestD = d; best = obj; } };
    const inRealm = isRealmX(p.x);
    const inDungeon = dungeonAt(p.x);

    if (!inRealm) {
      for (const c of CHESTS) {
        if (this.openedChests.has(c.id)) continue;
        const gy = groundY(c.x);
        consider({ kind: 'chest', id: c.id, ref: c, x: c.x, py: gy - 112, prompt: 'Ouvrir le coffre' }, Math.abs(p.x - c.x), 82);
      }
      for (const s of SHRINES) {
        const gy = groundY(s.x);
        const active = this.shrines.has(s.id);
        consider({ kind: 'shrine', id: s.id, ref: s, x: s.x, py: gy - 186, prompt: active ? 'Se reposer et sauvegarder' : 'Activer le sanctuaire' }, Math.abs(p.x - s.x), 88);
      }
      for (const n of NPCS) {
        const gy = groundY(n.x);
        consider({ kind: 'npc', id: n.id, ref: n, x: n.x, py: gy - 148, prompt: n.kind === 'smith' ? 'Parler au forgeron' : "Parler à l'ancien" }, Math.abs(p.x - n.x), 78);
      }
      for (const a of ARENAS) {
        if (!a.weapon || !this.bossDefeated.has(a.id) || this.takenPedestals.has(a.id)) continue;
        const px = a.x + 260, gy = groundY(px);
        const w = WEAPONS[a.weapon];
        consider({ kind: 'pedestal', id: a.id, ref: a, x: px, py: gy - 188, prompt: `Prendre ${w.name}` }, Math.abs(p.x - px), 92);
      }
      if (inDungeon) {
        // Portail de sortie du donjon
        const exD = Math.abs(p.x - inDungeon.exitX);
        if (exD < 190) {
          consider({
            kind: 'exitDungeon', id: 'exitDungeon', ref: inDungeon, x: inDungeon.exitX,
            py: groundY(inDungeon.exitX) - 210, prompt: 'Retourner en PHYSICIA',
          }, exD, 190);
        }
      } else {
        // Portail de GOD au sommet du Mont Émeraude
        const portalD = Math.abs(p.x - PORTAL_X);
        if (portalD < 190) {
          consider({
            kind: 'portal', id: 'portal', x: PORTAL_X,
            py: groundY(PORTAL_X) - 300,
            prompt: this.gateOpen() ? "Traverser le portail de GOD" : 'Examiner le portail de GOD',
          }, portalD, 190);
        }
        // Portails des donjons régionaux
        for (const pt of PORTALS) {
          const pd = Math.abs(p.x - pt.x);
          if (pd < 185) {
            consider({
              kind: 'dungeonPortal', id: pt.id, ref: pt, x: pt.x,
              py: groundY(pt.x) - 220, prompt: `Entrer : ${pt.name}`,
            }, pd, 185);
          }
        }
      }
    } else {
      // Portail de retour vers PHYSICIA
      const backD = Math.abs(p.x - REALM_EXIT_X);
      if (backD < 170 && !(this.godBattle.active && !this.godBattle.over)) {
        consider({ kind: 'exitRealm', id: 'exitRealm', x: REALM_EXIT_X, py: groundY(REALM_EXIT_X) - 210, prompt: 'Retourner en PHYSICIA' }, backD, 170);
      }
      // GOD dans sa demeure
      const gd = Math.abs(p.x - GOD_X);
      if (!this.godBattle.active || this.godBattle.over) {
        const defeated = this.godDefeated;
        consider({
          kind: 'god', id: 'god', x: GOD_X,
          py: groundY(GOD_X) - 290,
          prompt: defeated ? 'Parler à GOD' : (this.godBattle.over ? 'Défier GOD à nouveau' : 'Défier GOD'),
        }, gd, 260);
      }
    }
    this.nearInteract = best;
  }

  tryInteract() {
    if (this.state !== 'playing') return;
    const it = this.nearInteract;
    if (!it) return;
    if (it.kind === 'chest') this.openChest(it.ref);
    else if (it.kind === 'shrine') this.useShrine(it.ref);
    else if (it.kind === 'pedestal') this.takePedestal(it.ref);
    else if (it.kind === 'npc') {
      this.audio.play('click');
      if (this.onOpenDialogue) this.onOpenDialogue(it.ref);
    } else if (it.kind === 'portal') {
      if (this.gateOpen()) this.enterRealm();
      else {
        const missing = 5 - this.originalsOwnedCount();
        this.emitToast(`Le portail de GOD exige les 5 Armes Originelles. Il vous en manque ${missing}.`, 'warn');
        this.audio.play('click');
        this.burst(PORTAL_X, groundY(PORTAL_X) - 180, '#c79bff', 16, 150, 0.6);
      }
    } else if (it.kind === 'exitRealm') {
      this.leaveRealm();
    } else if (it.kind === 'dungeonPortal') {
      this.audio.play('gate');
      this.enterDungeon(it.ref.dungeon);
    } else if (it.kind === 'exitDungeon') {
      this.audio.play('gate');
      this.leaveDungeon(it.ref);
    } else if (it.kind === 'god') {
      this.audio.play('click');
      if (this.godDefeated) {
        this.emitToast('GOD : « Tu es désormais le Dieu de PHYSICIA. Explore, crée, et use de ton pouvoir comme bon te semble. »', 'relic');
      } else {
        this.openGodDialogue();
      }
    }
  }

  openChest(c) {
    if (this.openedChests.has(c.id)) return;
    this.openedChests.add(c.id);
    const p = this.player, gy = groundY(c.x);
    p.stats.chests = (p.stats.chests || 0) + 1;
    this.audio.play('chest');
    this.shake(4);
    this.burst(c.x, gy - 34, '#ffd479', 22, 200, 0.7);
    this.emitShock(c.x, gy, 70, '#ffd479');

    if (c.shards) {
      p.shards += c.shards;
      this.floatText(c.x, gy - 72, `+${c.shards} éclats`, '#8fe6ff', 1.1, 17);
      for (let i = 0; i < 5; i++) {
        this.particles.push({
          kind: 'star', x: c.x + rand(-12, 12), y: gy - 28, vx: rand(-60, 60), vy: rand(-180, -70),
          gravity: 300, size: rand(4, 7), color: '#8fe6ff', life: rand(0.45, 0.8), maxLife: 0.8, rot: rand(0, 6),
        });
      }
    }
    if (c.potions) {
      const before = p.potions;
      p.potions = Math.min(p.maxPotions, p.potions + c.potions);
      if (p.potions === before && c.potions > 0) {
        p.shards += 10 * c.potions;
        this.floatText(c.x, gy - 96, `+${10 * c.potions} éclats (potions pleines)`, '#8fe6ff', 1.2, 15);
      } else {
        this.floatText(c.x, gy - 96, `+${p.potions - before} potion${p.potions - before > 1 ? 's' : ''}`, '#8fe3b0', 1.1, 16);
      }
    }
    if (c.weapon) {
      const w = WEAPONS[c.weapon];
      const isNew = p.addWeapon(c.weapon);
      if (isNew) {
        this.emitBanner('Arme trouvée', w.name);
        this.emitToast(`${w.name} — ${RARITY[w.rarity].label}. ${w.desc}`, 'loot');
        this.burst(c.x, gy - 46, w.glow || w.col, 26, 230, 0.8);
        this.emitWeaponChanged();
      } else {
        p.shards += 30;
        this.emitToast(`${w.name} déjà possédée : +30 éclats.`, 'info');
      }
    } else {
      this.emitToast('Coffre ouvert.', 'loot');
    }
    this.syncRelics();
    this.saveGame();
  }

  useShrine(s) {
    const p = this.player, gy = groundY(s.x);
    const first = !this.shrines.has(s.id);
    this.shrines.add(s.id);
    p.respawn = { x: s.x, y: gy };
    const healed = Math.max(0, p.maxHp - p.hp);
    p.hp = p.maxHp; p.stamina = 100; p.potions = p.maxPotions;
    p.stunT = 0; p.invuln = Math.max(p.invuln, 0.8);
    this.audio.play(first ? 'relic' : 'shrine');
    this.emitShock(s.x, gy, 130, '#8fe6ff');
    for (let i = 0; i < 22; i++) {
      this.particles.push({
        kind: 'dot', x: s.x + rand(-26, 26), y: gy - rand(10, 120), vx: rand(-14, 14), vy: rand(-110, -40),
        gravity: -30, size: rand(1.6, 3.4), color: i % 3 ? '#8fe6ff' : '#ffffff', life: rand(0.6, 1.1), maxLife: 1.1, shrink: true, glow: true,
      });
    }
    if (healed > 0) this.floatText(s.x, gy - 122, `+${Math.round(healed)} PV`, '#8fe3b0', 1.0, 18);
    if (first) {
      p.gainXp(24, this);
      this.emitBanner('Sanctuaire activé', s.name);
      this.emitToast('Sanctuaire activé : vous êtes soigné et votre progression est sauvegardée.', 'save');
    } else {
      this.emitToast('Vous vous reposez au sanctuaire. PV et potions restaurés, partie sauvegardée.', 'save');
    }
    this.saveGame();
  }

  takePedestal(a) {
    if (this.takenPedestals.has(a.id) || !a.weapon) return;
    const w = WEAPONS[a.weapon];
    const px = a.x + 260, gy = groundY(px);
    const isNew = this.player.addWeapon(a.weapon);
    this.takenPedestals.add(a.id);
    this.audio.play('relic');
    this.shake(10);
    this.emitShock(px, gy, 200, w.glow || w.col);
    this.burst(px, gy - 110, w.glow || w.col, 46, 300, 1.1);
    this.burst(px, gy - 110, '#ffffff', 18, 180, 0.8);
    for (let i = 0; i < 16; i++) {
      this.particles.push({
        kind: 'star', x: px + rand(-20, 20), y: gy - 120 + rand(-24, 24), vx: rand(-130, 130), vy: rand(-220, -40),
        gravity: 80, size: rand(5, 10), color: w.glow || w.col, life: rand(0.7, 1.3), maxLife: 1.3, rot: rand(0, 6),
      });
    }
    this.emitBanner('Arme originelle obtenue', w.name);
    this.emitToast(`${w.name} — ${w.desc}`, 'relic');
    this.floatText(px, gy - 160, w.name, RARITY[w.rarity].color, 1.7, 23);
    this.syncRelics();
    this.emitWeaponChanged();
    if (isNew && this.originalsOwnedCount() >= 5 && !this.gateAnnounced) {
      this.gateAnnounced = true;
      this.audio.play('gate');
      this.emitBanner('Les cinq Armes Originelles sont réunies', 'Direction le sommet du Mont Émeraude');
      this.emitToast("Les cinq Armes Originelles sont réunies ! Le portail de GOD s'ouvre au sommet du Mont Émeraude, dans la Forêt d'Émeraude.", 'relic');
    } else if (isNew) {
      const n = this.originalsOwnedCount();
      this.emitToast(`Arme originelle ${n}/5 récupérée. Toutes les régions restent libres d'accès.`, 'relic');
    }
    this.saveGame();
  }

  // ─────────────────────────── Forgeron ───────────────────────────
  smithCost() {
    const slot = this.player.weapons[this.player.equipped];
    if (!slot || slot.id === 'fists') return 0;
    return 25 + (slot.upg || 0) * 18;
  }

  upgradeEquipped() {
    const p = this.player, slot = p.weapons[p.equipped];
    if (!slot || slot.id === 'fists') return { ok: false, reason: "Le forgeron ne peut pas renforcer vos poings nus." };
    const cost = this.smithCost();
    if (p.shards < cost) return { ok: false, reason: `Il vous faut ${cost} éclats d'éther (vous en avez ${p.shards}).`, cost };
    p.shards -= cost;
    slot.upg = (slot.upg || 0) + 1;
    this.audio.play('levelup');
    this.shake(4);
    this.burst(p.x, p.y - 70, '#ffd479', 22, 180, 0.7);
    this.floatText(p.x, p.y - 126, 'Arme renforcée !', '#ffd479', 1.2, 20);
    this.emitToast(`${WEAPONS[slot.id].name} renforcée : +3 dégâts (niveau ${slot.upg}).`, 'loot');
    this.emitWeaponChanged();
    this.saveGame();
    return { ok: true, cost };
  }

  onLevelUp() {
    const p = this.player;
    this.audio.play('levelup');
    this.emitShock(p.x, p.y, 120, '#ffd479');
    this.burst(p.x, p.y - 70, '#ffd479', 30, 240, 0.9);
    this.floatText(p.x, p.y - 140, `NIVEAU ${p.level} !`, '#ffe07a', 1.5, 24);
    this.emitToast(`Niveau ${p.level} atteint : PV maximaux et dégâts augmentés.`, 'level');
    this.emitWeaponChanged();
  }

  // ─────────────────────────── Effets & particules ───────────────────────────
  get stats() { return this.player.stats; }

  toast(text, kind = 'info') { this.emitToast(text, kind); }

  updateCombo() {
    const c = this.player.comboCount;
    if (c !== this.lastCombo) this.lastCombo = c;
    if (c >= 2) this.comboShow = 1.2;
  }

  shake(mag) {
    this.shakeMag = Math.max(this.shakeMag, mag);
    this.shakeT = Math.max(this.shakeT, 0.24);
  }

  burst(x, y, color = '#ffffff', count = 8, speed = 120, life = 0.45) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = speed * rand(0.25, 1);
      const l = life * rand(0.6, 1.2);
      this.particles.push({
        kind: 'dot', x: x + rand(-4, 4), y: y + rand(-4, 4),
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - speed * 0.15,
        gravity: 260, drag: 0.02, size: rand(1.4, 3.2),
        color, life: l, maxLife: l, shrink: true, glow: true,
      });
    }
  }

  spark(x, y, color = '#ffd479', count = 6, speed = 190, life = 0.3) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = speed * rand(0.35, 1);
      const l = life * rand(0.6, 1.15);
      this.particles.push({
        kind: 'line', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        gravity: 220, drag: 0.03, size: rand(1.2, 2.4),
        color, life: l, maxLife: l,
      });
    }
  }

  emitShock(x, y, radius = 90, color = '#ffd479') {
    this.particles.push({
      kind: 'ring', x, y, r: radius, size: 4.5, color,
      life: 0.5, maxLife: 0.5, vx: 0, vy: 0,
    });
    const n = Math.min(18, Math.max(8, Math.round(radius / 12)));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.3;
      const sp = radius * rand(1.1, 2.1);
      const l = rand(0.25, 0.5);
      this.particles.push({
        kind: 'dot', x: x + Math.cos(a) * radius * 0.35, y: y - 2 + Math.sin(a) * 4,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.4 - 60,
        gravity: 380, drag: 0.04, size: rand(2, 4), color,
        life: l, maxLife: l, shrink: true, glow: true,
      });
    }
  }

  floatText(x, y, text, color = '#ffffff', life = 0.9, size = 16) {
    if (this.floaters.length > 70) this.floaters.splice(0, this.floaters.length - 70);
    this.floaters.push({
      x, y, vy: -50, text: String(text), color,
      life, maxLife: life, size,
    });
  }

  spawnAfterimage(player) {
    if (this.afterimages.length > 7) this.afterimages.shift();
    this.afterimages.push({
      parts: player.parts.map(p => ({ x: p.x, y: p.y })),
      facing: player.facing, life: 0.28, maxLife: 0.28,
    });
  }

  spawnProjectile(kind, x, y, vx, vy, dmg, gravity = 0, owner = null) {
    this.projectiles.push(new Projectile(kind, x, y, vx, vy, dmg, gravity, owner));
  }

  // ─────────────────────────── Combat ───────────────────────────
  damageEnemy(e, dmg, dirX, w, hitPos, kb) {
    if (!e || e.dead) return;
    const final = Math.max(1, Math.round(dmg));
    const col = (w && (w.glow || w.col)) || '#ffd479';
    if (!e.boss && !e.elite && e.hp > final && Math.random() < 0.12) {
      // petit coup critique visuel
      this.floatText(hitPos.x, hitPos.y - 14, `Crit ${final + 4}`, '#ffe9a8', 0.85, 17);
      e.takeHit(final + 4, dirX, kb || 200, this);
    } else {
      this.floatText(hitPos.x, hitPos.y - 10, `${final}`, e.boss ? '#fff2cf' : '#fff6df', e.boss ? 0.85 : 0.7, e.boss ? 19 : 15);
      e.takeHit(final, dirX, kb || 200, this);
    }
    this.spark(hitPos.x, hitPos.y, col, 6, 200, 0.3);
    this.spark(hitPos.x, hitPos.y, '#ffffff', 3, 130, 0.22);
    this.burst(hitPos.x, hitPos.y, col, 4, 100, 0.28);
    if (w && w.burn) this.burst(hitPos.x, hitPos.y, '#ff8a3d', 5, 130, 0.4);
    if (w && w.slow) this.burst(hitPos.x, hitPos.y, '#bfe9ff', 4, 110, 0.4);
  }

  chainLightning(from, damage, hitSet, weapon) {
    if (!from) return;
    let sx = from.x, sy = from.hitY;
    const hit = [];
    let jumps = 0;
    while (jumps < 3) {
      let best = null, bd = 300;
      for (const e of this.enemies) {
        if (e.dead || e === from || hitSet.has(e.uid)) continue;
        const d = Math.hypot(e.x - sx, e.hitY - sy);
        if (d < bd) { bd = d; best = e; }
      }
      if (!best) break;
      hitSet.add(best.uid);
      hit.push(best);
      const tx = best.x, ty = best.hitY;
      const dx = tx - sx, dy = ty - sy;
      const len = Math.hypot(dx, dy) || 1;
      this.particles.push({
        kind: 'bolt', x: sx, y: sy, x2: tx, y2: ty,
        len, seed: Math.random() * 100, color: (weapon && weapon.glow) || '#d9c2ff',
        life: 0.24, maxLife: 0.24, vx: 0, vy: 0,
      });
      this.spark(tx, ty, '#e6d6ff', 5, 180, 0.25);
      const dirX = Math.sign(dx) || 1;
      const dmg = Math.max(1, Math.round(damage * Math.pow(0.72, jumps)));
      this.damageEnemy(best, dmg, dirX, weapon || {}, { x: tx, y: ty }, 120);
      sx = tx; sy = ty;
      jumps++;
    }
    if (hit.length) {
      this.audio.play('thunder');
      this.shake(3);
    }
  }

  deflectProjectiles(pts, radius, player) {
    let count = 0;
    for (const pr of this.projectiles) {
      if (pr.dead || pr.owner === player) continue;
      for (const pt of pts) {
        if (Math.hypot(pt.x - pr.x, pt.y - pr.y) <= radius + pr.r) {
          pr.dead = true;
          count++;
          this.burst(pr.x, pr.y, '#fff0c0', 8, 160, 0.32);
          this.spark(pr.x, pr.y, '#ffffff', 4, 180, 0.24);
          this.audio.play('hit');
          break;
        }
      }
    }
    if (count) this.floatText(player.x, player.y - 128, 'Paré !', '#cfe9ff', 0.7, 14);
    return count;
  }

  onPlayerHurt(amount, cause = 'hit') {
    const p = this.player;
    if (cause !== 'lava') this.audio.play('hurt');
    this.shake(cause === 'lava' ? 3 : 8);
    this.burst(p.x, p.y - 62, cause === 'lava' ? '#ff8a3d' : '#ff6b7a', 10, 170, 0.4);
    this.floatText(p.x, p.y - 124, `-${Math.round(amount)}`, '#ff6b7a', 0.9, 18);
  }

  onPlayerDeath() {
    if (this.state !== 'playing') return;
    const p = this.player;
    p.dead = true; p.attackT = -1; p.dashT = 0; p.vx = 0;
    p.stats.deaths = (p.stats.deaths || 0) + 1;
    // Une mort pendant le combat contre GOD (invocation, piège...) compte comme un échec.
    if (this.godBattle.active && !this.godBattle.over) {
      this.godBattle.over = true;
      this.godBattle.active = false;
      this.godBattle.failCause = 'hit';
      this.godBattle.shots.length = 0;
      this.clearMinions('a_god', true);
      this.reclaimOriginals();
      this.pendingGodReturn = true;
      this.emitBanner('GOD', 'Échec — votre trépas était prévisible');
      this.emitToast(GOD_LINES.failHit, 'boss');
    }
    this.audio.play('die');
    this.shake(18);
    this.burst(p.x, p.y - 60, '#ff6b7a', 26, 240, 0.8);
    this.burst(p.x, p.y - 60, '#ffffff', 12, 160, 0.6);
    this.deathT = 0;
    this.fade = 0; this.fadeTarget = 1;
    this.setState('dying');
  }

  onBossEnrage(boss) {
    this.audio.play('boss');
    this.shake(14);
    this.emitShock(boss.x, groundY(boss.x), 190, boss.def.accent);
    this.burst(boss.x, boss.y - boss.h * 0.5, boss.def.accent, 28, 280, 0.7);
    this.emitBanner('Deuxième phase', boss.def.name);
    this.emitToast(`${boss.def.name} entre dans une fureur nouvelle !`, 'boss');
  }

  killEnemy(e) {
    if (!e || e.dead) return;
    e.dead = true;
    // Le corps ragdoll s'effondre et reste quelques instants au sol.
    const p = this.player, def = e.def;
    if (e.rig) {
      e.goLimp(e.lastHitDir || (e.x < p.x ? 1 : -1));
      e.deathT = 0;
      e.corpseDur = e.boss ? 4.6 : 2.4;
      this.corpses.push(e);
      if (this.corpses.length > 26) this.corpses.shift();
    }
    p.stats.kills = (p.stats.kills || 0) + 1;
    const col = def.color || def.accent || '#ffffff';

    if (e.slot) {
      e.slot.enemy = null;
      e.slot.respawnAt = this.time + 26 + Math.random() * 26;
    }

    if (e.isMinion) {
      this.burst(e.x, e.hitY, col, 12, 180, 0.5);
      return;
    }

    const eliteMul = e.elite ? 1.7 : 1;
    const xp = Math.round((def.xp || 10) * eliteMul);
    const shards = Math.round((def.shards || 4) * eliteMul);

    // Butin : éclats d'éther
    const nShards = e.boss ? 8 : 2 + Math.floor(Math.random() * 3);
    let left = shards;
    for (let i = 0; i < nShards && left > 0; i++) {
      const val = i === nShards - 1 ? left : Math.max(1, Math.round(shards / nShards));
      left -= val;
      this.pickups.push(new Pickup('shard', e.x + rand(-12, 12), e.hitY + rand(-8, 8), val, rand(-130, 130), rand(-260, -120)));
    }
    // Potions / cœurs
    if (Math.random() < (e.boss ? 1 : e.elite ? 0.22 : 0.07)) {
      this.pickups.push(new Pickup('potion', e.x + rand(-10, 10), e.hitY, 1, rand(-90, 90), rand(-240, -120)));
    }
    if (Math.random() < (e.boss ? 0.6 : e.elite ? 0.35 : 0.08)) {
      this.pickups.push(new Pickup('heart', e.x + rand(-10, 10), e.hitY, e.boss ? 35 : 18, rand(-90, 90), rand(-240, -120)));
    }

    this.burst(e.x, e.hitY, col, e.boss ? 44 : 18, e.boss ? 320 : 200, e.boss ? 0.9 : 0.55);
    this.burst(e.x, e.hitY, '#ffffff', e.boss ? 20 : 7, 180, 0.4);

    if (e.boss) {
      const a = e.arena;
      this.bossDefeated.add(a.id);
      p.stats.bosses = (p.stats.bosses || 0) + 1;
      this.emitShock(a.x, groundY(a.x), 260, def.accent);
      this.shake(20);
      this.clearMinions(a.id, true);
      if (this.activeBoss === e) { this.activeBoss = null; this.activeArena = null; }
      this.projectiles = [];
      p.heal(p.maxHp); p.potions = p.maxPotions;
      this.floatText(e.x, e.hitY - 40, `+${xp} XP`, '#ffe07a', 1.4, 18);
      p.gainXp(xp, this);
      this.audio.play('relic');
      this.saveGame();

      if (a.weapon) {
        const w = WEAPONS[a.weapon];
        this.emitBanner('Gardien vaincu', def.name);
        this.emitToast(`${def.name} est tombé ! L'autel de ${w.name} s'éveille à l'est de l'arène.`, 'relic');
      }
    } else {
      this.audio.play('die');
      this.floatText(e.x, e.y - e.h - 22, `+${xp} XP`, '#ffe07a', 1.0, 14);
      p.gainXp(xp, this);
    }
  }
}
