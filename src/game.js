// Physicia — simulation : boucle de jeu, exploration libre, combat, sauvegarde et événements
import {
  REGIONS, WEAPONS, RARITY, ORIGINAL_IDS, WORLD_WIDTH,
  levelHpBonus, regionIndexAt,
} from './config.js';
import {
  clamp, lerp, groundY, buildSpawnSlots, SHRINES, NPCS, CHESTS, ARENAS, arenaAt, lavaAt,
} from './world.js';
import { AudioFX } from './audio.js';
import { Input } from './input.js';
import { Player } from './player.js';
import { Enemy, Projectile, Pickup } from './entities.js';
import { Renderer } from './renderer.js';

const SAVE_KEY = 'physicia_save_v2';
const LEGACY_SAVE_KEY = 'aetheria_save_v1';
const SOUND_KEY = 'physicia_sound_v1';
const SAVE_VERSION = 2;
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
    this.onWeaponChanged = null; this.onOriginalsChanged = null; this.onOpenDialogue = null;
    this.onEnding = null; this.onFrame = null; this.onRegionChanged = null;

    try {
      const s = localStorage.getItem(SOUND_KEY);
      this.audio.setEnabled(s !== '0');
    } catch { this.audio.setEnabled(true); }

    this.camera = { x: 1000, y: 300, zoom: this.renderer.zoomFor(this.renderer.w, this.renderer.h) };
    this.slots = buildSpawnSlots();
    this.state = 'title';
    this.titleT = 0; this.time = 0; this.playTime = 0;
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
    this.originalFlags = ORIGINAL_IDS.map(() => false);
    this.enemies = []; this.projectiles = []; this.pickups = [];
    this.particles = []; this.floaters = []; this.afterimages = [];
    this.activeBoss = null; this.activeArena = null;
    this.endingCountdown = -1; this.endingSeen = false;
    this.deathT = 0; this.fade = 0; this.fadeTarget = 0;
    this.hitstop = 0; this.shakeMag = 0; this.shakeT = 0;
    this.time = 0; this.playTime = 0; this.autoT = 0;
    this.nearInteract = null; this.region = regionIndexAt(startX); this.lastRegion = -1;
    this.bossIntroAt = -99; this.comboShow = 0; this.lastCombo = 0;
    this.player = new Player(this, startX);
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
    this.syncOriginals();
    this.emitWeaponChanged();
    const R = REGIONS[0];
    this.lastRegion = 0; this.region = 0;
    this.emitBanner(R.tag, R.name);
    if (this.onRegionChanged) this.onRegionChanged(0, R);
    this.emitToast("Vous ne portez rien — pas même une arme. Les cinq régions de Physicia sont ouvertes : forêt, neige, désert, montagnes et volcan.", 'info');
    this.saveGame();
  }

  continueGame() {
    if (!this.loadGame()) this.newGame();
  }

  // ─────────────────────────── Sauvegarde ───────────────────────────
  migrateSave(d) {
    if (!d || typeof d !== 'object' || !d.player || typeof d.player !== 'object') return null;
    const sp = d.player;
    const rawWeapons = Array.isArray(sp.weapons) ? sp.weapons : [];
    const weapons = [{ id: 'fists', upg: 0 }];
    const indexMap = new Map();
    rawWeapons.forEach((w, i) => {
      if (!w || w.id === 'fists' || !WEAPONS[w.id] || weapons.some(o => o.id === w.id)) return;
      indexMap.set(i, weapons.length);
      weapons.push({ id: w.id, upg: Math.max(0, Math.floor(Number(w.upg) || 0)) });
    });
    let equipped = Math.floor(Number(sp.equipped));
    if (!Number.isFinite(equipped)) equipped = 0;
    const mappedEquip = indexMap.get(equipped);
    equipped = mappedEquip !== undefined ? mappedEquip : clamp(equipped, 0, weapons.length - 1);

    const known = (list, ids) => new Set((Array.isArray(list) ? list : []).filter(id => ids.has(id)));
    const arenaIds = new Set(ARENAS.map(a => a.id));
    const shrineIds = new Set(SHRINES.map(s => s.id));
    const chestIds = new Set(CHESTS.map(c => c.id));
    const bossDefeated = known(d.bossDefeated, arenaIds);
    const allGuardiansDown = ARENAS.every(a => bossDefeated.has(a.id));
    const respawn = sp.respawn && Number.isFinite(Number(sp.respawn.x))
      ? { x: clamp(Number(sp.respawn.x), 60, 63900), y: 0 }
      : { x: 760, y: 0 };
    return {
      v: SAVE_VERSION,
      savedAt: Number(d.savedAt) || Date.now(),
      playTime: Math.max(0, Number(d.playTime) || 0),
      player: {
        x: clamp(Number.isFinite(Number(sp.x)) ? Number(sp.x) : 760, 80, 63900),
        level: Math.max(1, Math.floor(Number(sp.level) || 1)),
        xp: Math.max(0, Number(sp.xp) || 0),
        hp: Number(sp.hp) || 0,
        maxHp: Number(sp.maxHp) || 0,
        stamina: Number(sp.stamina) || 0,
        shards: Math.max(0, Math.floor(Number(sp.shards) || 0)),
        potions: Math.max(0, Math.floor(Number(sp.potions ?? 1) || 0)),
        maxPotions: Math.max(1, Math.floor(Number(sp.maxPotions) || 5)),
        weapons,
        equipped,
        respawn,
        stats: sp.stats && typeof sp.stats === 'object' ? { ...sp.stats } : {},
      },
      shrines: [...known(d.shrines, shrineIds)],
      openedChests: [...known(d.openedChests, chestIds)],
      takenPedestals: [...known(d.takenPedestals, arenaIds)],
      bossDefeated: [...bossDefeated],
      endingSeen: !!d.endingSeen && allGuardiansDown,
    };
  }

  readSaveData() {
    try {
      let raw = localStorage.getItem(SAVE_KEY);
      let legacy = false;
      if (!raw) { raw = localStorage.getItem(LEGACY_SAVE_KEY); legacy = true; }
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const data = this.migrateSave(parsed);
      if (!data) return null;
      if (legacy || parsed.v !== SAVE_VERSION) {
        try {
          // Migration non destructive : la sauvegarde d'origine reste lisible.
          localStorage.setItem(SAVE_KEY, JSON.stringify(data));
        } catch { /* stockage indisponible */ }
      }
      return data;
    } catch { return null; }
  }
  hasSave() { return !!this.readSaveData(); }

  saveGame(manual = false) {
    try {
      const p = this.player;
      const data = {
        v: SAVE_VERSION, savedAt: Date.now(), playTime: this.playTime,
        player: {
          x: p.x, level: p.level, xp: p.xp, hp: p.hp, maxHp: p.maxHp, stamina: p.stamina,
          shards: p.shards, potions: p.potions, maxPotions: p.maxPotions,
          weapons: p.weapons.map(w => ({ id: w.id, upg: w.upg || 0 })),
          equipped: p.equipped, respawn: { ...p.respawn }, stats: { ...p.stats },
        },
        shrines: [...this.shrines], openedChests: [...this.openedChests],
        takenPedestals: [...this.takenPedestals], bossDefeated: [...this.bossDefeated],
        endingSeen: this.endingSeen,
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
    px = clamp(px, 80, 63900);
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
      p.respawn = { x: clamp(Number(sp.respawn.x), 60, 63900), y: 0 };
      p.respawn.y = groundY(p.respawn.x);
    }
    if (sp.stats && typeof sp.stats === 'object') Object.assign(p.stats, sp.stats);

    const setOf = (arr) => new Set(Array.isArray(arr) ? arr : []);
    this.shrines = setOf(d.shrines);
    this.openedChests = setOf(d.openedChests);
    this.takenPedestals = setOf(d.takenPedestals);
    this.bossDefeated = setOf(d.bossDefeated);
    this.endingSeen = !!d.endingSeen;
    this.playTime = Math.max(0, Number(d.playTime) || 0);

    p.y = groundY(p.x);
    p.initRagdoll();

    this.setState('playing');
    this.fade = 1; this.fadeTarget = 0;
    this.lastRegion = -1;
    this.updateCamera(0, true);
    this.updateEnemyPopulation(true);
    this.syncOriginals();
    this.emitWeaponChanged();
    this.emitToast('Aventure restaurée.', 'info');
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
      this.emitBanner(R.tag, R.name);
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

    this.updateBossArenas();
    this.updateEnemyPopulation();
    this.maybeTriggerVictory();

    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (!e.dead) e.update(dt, this);
    }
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

    // Fin de partie (après la défaite des cinq gardiens)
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

  maybeTriggerVictory() {
    if (this.endingSeen || this.endingCountdown > 0) return;
    if (!ARENAS.every(a => this.bossDefeated.has(a.id))) return;
    this.endingCountdown = 2.6;
    this.emitBanner('Physicia est libérée', 'Les cinq gardiens sont vaincus');
    this.audio.play('victory');
  }

  updateDying(dt) {
    this.deathT += dt;
    this.updateAmbient(dt);
    this.updateCamera(dt);
    if (this.deathT >= 1.4) {
      this.resetActiveBoss();
      this.projectiles = [];
      this.clearMinions(null, true);
      const resp = this.player.respawn;
      this.player.reviveAt(resp.x, groundY(resp.x));
      this.player.dead = false;
      this.fade = 1; this.fadeTarget = 0;
      this.updateCamera(0, true);
      this.lastRegion = -1;
      this.setState('playing');
      this.emitToast('Vous vous réveillez au sanctuaire.', 'info');
      this.audio.play('shrine');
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
    let tx = p.x + clamp((p.aim.x - p.x) * 0.12, -80, 80) + p.vx * 0.06;
    let ty = p.y - 116 + clamp(p.vy * 0.05, -40, 50);
    tx = clamp(tx, halfW, WORLD_WIDTH - halfW);
    ty = clamp(ty, 90, 690);
    if (snap || !Number.isFinite(this.camera.x)) {
      this.camera.x = tx; this.camera.y = ty;
    } else {
      const kx = 1 - Math.exp(-dt * 7), ky = 1 - Math.exp(-dt * 4.6);
      this.camera.x = lerp(this.camera.x, tx, kx);
      this.camera.y = lerp(this.camera.y, ty, ky);
    }
    this.camera.x = clamp(this.camera.x, halfW, WORLD_WIDTH - halfW);
  }

  computeAim() {
    const p = this.player, inp = this.input;
    if (inp.isTouch) {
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

  // ─────────────────────────── Armes originelles & exploration ───────────────────────────
  originalsOwnedCount() { return this.player.originalsCount(); }
  lavaAt(x) { return lavaAt(x); }
  arenaAtX(x) { return arenaAt(x); }

  syncOriginals() {
    this.originalFlags = ORIGINAL_IDS.map(id => this.player.hasWeapon(id));
    if (this.onOriginalsChanged) this.onOriginalsChanged();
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
    this.syncOriginals();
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
    this.audio.play(first ? 'origin' : 'shrine');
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
    this.audio.play('origin');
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
    this.emitToast(`${w.name} — ${w.desc}`, 'origin');
    this.floatText(px, gy - 160, w.name, RARITY[w.rarity].color, 1.7, 23);
    this.syncOriginals();
    this.emitWeaponChanged();
    if (isNew && this.originalsOwnedCount() >= ORIGINAL_IDS.length) {
      this.audio.play('levelup');
      this.emitToast("Les cinq Armes originelles sont réunies ! Les gardiens de Physicia n'ont plus rien à vous opposer.", 'origin');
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
    const p = this.player, def = e.def;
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
      this.audio.play('origin');
      this.saveGame();

      if (a.weapon) {
        const w = WEAPONS[a.weapon];
        this.emitBanner('Gardien vaincu', def.name);
        this.emitToast(`${def.name} est tombé ! L'autel de ${w.name} s'éveille à l'est de l'arène.`, 'origin');
      }
      // Victoire : les cinq gardiens de Physicia sont vaincus, dans n'importe quel ordre.
      this.maybeTriggerVictory();
    } else {
      this.audio.play('die');
      this.floatText(e.x, e.y - e.h - 22, `+${xp} XP`, '#ffe07a', 1.0, 14);
      p.gainXp(xp, this);
    }
  }
}
