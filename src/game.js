import * as THREE from '../vendor/three.module.min.js';
import {
  WORLD_RADIUS, WATER_LEVEL, DAY_LENGTH, START_HOUR, VILLAGE, ASGARD, BOSS_ARENA, RUINS, CAMPS, CRYSTALS,
  TELEPORT_DESTINATIONS, START, ELDER_POS, FOOD_BASKETS, HUNGRY, RESCUES, HAMLET_RAID, SKILLS, MAX_RANK, QUEST_TEXT, ELDER_LINES, UNWORTHY_LINES,
} from './config.js';
import { clamp, lerp, damp, rand, pick, TAU, dist2D, smoothstep, angleDiff, bearingOf, fmtTime } from './utils.js';
import { World, surfaceHeight, terrainHeight } from './world.js';
import { makeGlowTexture } from './textures.js';
import { FX } from './fx.js';
import { AudioEngine } from './audio.js';
import { Input } from './input.js';
import { Player } from './player.js';
import { NPC, Enemy, Boss, Projectile, Pickup } from './entities.js';
import { UI } from './ui.js';

const SAVE_KEY = 'thor_serment_save_v2';
const SETTINGS_KEY = 'thor_serment_settings_v1';
const _pos = new THREE.Vector3(), _look = new THREE.Vector3();

const VILLAGER_SPOTS = [
  [-24.2, 33.4], [-30.6, 31.6], [-22.4, 29.4], [-34.6, 31.2], [-27.6, 39.4],
  [-18.2, 31.6], [-38.4, 36.6], [-25.2, 42.6], [-31.6, 41.2], [-15.6, 27.6],
];
const CAMP_SPAWNS = [
  [['raider', -2.5, 1.2], ['raider', 3.4, -1.6], ['archer', 4.2, 3.6], ['brute', -1.6, 4.6]],
  [['raider', -2.2, 2.0], ['archer', 3.8, -2.4], ['archer', 4.6, 3.2], ['raider', -1.4, 5.0]],
  [['raider', -2.4, 1.6], ['brute', 2.8, -1.2], ['archer', 4.6, 3.4], ['raider', -1.2, 4.8]],
];
const PRISONER_NAMES = ['Haldor', 'Ylva', 'Sindre'];
const RESCUE_HOMES = { rescue1: [-16.5, 25.5], rescue2: [-13.5, 36.5] };
const VILLAGE_LINES = [
  'Que les dieux veillent sur vous, Thor Odinson.',
  'Le hameau n’avait pas connu pareille nuit depuis des lunes.',
  'Les cristaux de l’orage protégeaient nos champs. Sans eux, l’hiver rôde.',
  'Eldra dit que le loup géant remue déjà au Col du Crâne…',
  'Merci de veiller sur nous. Le feu est à tous ceux qui s’assoient près de lui.',
  'J’ai vu une lumière bleue danser sur la rivière, cette nuit.',
];
const RESCUED_LINES = [
  'Vous êtes revenu pour moi… Je n’oublierai jamais.',
  'Les pillards m’avaient pris mon bétail. Vous leur avez fait payer.',
  'Je retourne au hameau. Que le tonnerre guide vos pas.',
];

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.isMobile = matchMedia('(pointer: coarse)').matches || innerWidth <= 820;
    this.lowFx = this.isMobile || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
    // Mobile is capped at 1.2 and desktop at 1.7 regardless of CPU heuristics.
    this.maxDpr = Math.min(devicePixelRatio || 1, this.isMobile ? 1.2 : 1.7);
    const renderer = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !this.lowFx, powerPreference: 'high-performance', alpha: false, stencil: false });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = this.lowFx ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.12, 1400);
    this.camera.position.set(2, 10, 22); this.camera.lookAt(-20, 4, 30);
    this.applySize();

    // ----- progression & quest state (must exist before UI) -----
    this.settings = this.loadSettings();
    this.resetState();
    this.ui = new UI(this);
    this.ui.syncSettings();
    this.world = new World(this.scene, this.lowFx);
    this.fx = new FX(this.scene, this.camera, makeGlowTexture(), this.ui);
    this.audio = new AudioEngine();
    this.input = new Input(canvas, document.body, (name, phase) => this.onAction(name, phase));
    this.input.setSensitivity(this.settings.sens);
    this.player = new Player(this, START.x, START.z);
    this.player.yaw = START.yaw + Math.PI;
    this.player.camYaw = START.yaw; // camera behind the hero, facing the village
    this.boss = new Boss(this, BOSS_ARENA.x, BOSS_ARENA.z);
    this.arena = this.world.arena;
    this.arenaCenter = { x: BOSS_ARENA.x, z: BOSS_ARENA.z, y: BOSS_ARENA.h };

    this.lastNow = performance.now(); this.worldTime = 0; this.uiTime = 0;
    this._camInit = false; this.questStamp = 0; this.questDistanceText = '';
    this.snapCamera = true;
    this.ui.showStart(this.hasSave());
    this.bindVisibility();
    if (new URLSearchParams(location.search).has('autostart')) this.start(this.hasSave());
  }

  resetState() {
    this.time = 0; this.hour = START_HOUR; this.elapsed = 0;
    this.started = false; this.panel = null; this.deathShown = false; this.over = false;
    this.playerDownT = 0; this.hurtFlash = 0; this.shake = 0; this.inCombat = 0; this.combatNear = 0;
    this.phase = 'raid';
    this.litCrystals = new Set(); this.clearedCamps = new Set(); this.rescued = new Set(); this.fed = new Set(); this.freedCamps = new Set();
    this.basketT = [0, 0];
    this.level = 1; this.xp = 0; this.xpNext = 400; this.skillPoints = 1; this.food = 2;
    this.skills = {};
    for (const cat of Object.keys(SKILLS)) { this.skills[cat] = {}; for (const it of SKILLS[cat].items) this.skills[cat][it.id] = 0; }
    this.npcs = []; this.enemies = []; this.projectiles = []; this.pickups = []; this.timers = [];
    this.bossFightActive = false; this.sealClosed = false;
    this.rescueNpcs = {}; this.tove = null; this.campAlert = [0, 0, 0];
    this.weatherMode = 'cloudy'; this.weatherT = 24; this.lightningT = 3;
    this.weather = { rain: 0.06, storm: 0.08, wind: 0.45, cloud: 0.55, flash: 0 };
    this.weatherState = 'cloudy';
    this.autosaveT = 10; this.barrierMsgT = 0; this.zoneLabel = VILLAGE.name.toUpperCase();
    this.muted = false; this.questTarget = { has: false, x: 0, y: 0, z: 0, dist: 0 };
  }

  /* ============================== SETTINGS ============================ */
  loadSettings() {
    let raw = {};
    try { raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') || {}; } catch {}
    return { sens: clamp(Number(raw.sens) || 1, 0.35, 2) };
  }
  setSensitivity(v) {
    const sens = clamp(Number(v) || 1, 0.35, 2);
    this.settings.sens = sens;
    if (this.input) this.input.setSensitivity(sens);
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings)); } catch {}
    if (this.ui) this.ui.syncSettings();
    return sens;
  }

  /* ============================ QUICK HELPERS ========================= */
  say(text, dur = 3.4) { if (this.ui) this.ui.say(text, dur); }
  syncQuest() { if (!this.player || !this.ui) return; this.questStamp++; this.ui.cache.questStamp = -1; this.ui.syncQuest(); }

  /* ============================ SAVE SYSTEM ============================ */
  hasSave() { try { const raw = localStorage.getItem(SAVE_KEY); if (!raw) return false; const d = JSON.parse(raw); return d && d.v === 2 && d.started; } catch { return false; } }
  readSave() { try { const raw = localStorage.getItem(SAVE_KEY); if (!raw) return null; const d = JSON.parse(raw); return d && d.v === 2 ? d : null; } catch { return null; } }
  save(manual = false) {
    if (!this.started) return;
    const p = this.player;
    const data = {
      v: 2, started: true, phase: this.phase, time: this.time, elapsed: this.elapsed,
      lit: [...this.litCrystals], cleared: [...this.clearedCamps], rescued: [...this.rescued], fed: [...this.fed], freed: [...this.freedCamps],
      honor: p.honor, xp: this.xp, xpNext: this.xpNext, level: this.level, skillPoints: this.skillPoints, skills: this.skills, food: this.food,
      player: { x: p.x, z: p.z },
    };
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); if (manual) this.ui.toast('Partie sauvegardée', 'good'); } catch { if (manual) this.ui.toast('Sauvegarde impossible dans ce navigateur', 'danger'); }
  }
  applySave(d) {
    const p = this.player;
    this.phase = ['raid', 'elder', 'trials', 'boss', 'victory'].includes(d.phase) ? d.phase : 'raid';
    this.time = Number.isFinite(d.time) ? d.time : 0; this.elapsed = Number.isFinite(d.elapsed) ? d.elapsed : 0;
    this.litCrystals = new Set((d.lit || []).filter(id => CRYSTALS.some(c => c.id === id)));
    this.clearedCamps = new Set((d.cleared || []).filter(id => CAMPS.some(c => c.id === id)));
    this.rescued = new Set((d.rescued || []).filter(id => RESCUES.some(r => r.id === id)));
    this.fed = new Set(d.fed || []); this.freedCamps = new Set((d.freed || []).filter(id => CAMPS.some(c => c.id === id)));
    this.xp = Math.max(0, d.xp || 0); this.xpNext = d.xpNext || 400; this.level = Math.max(1, d.level || 1);
    this.skillPoints = Math.max(0, d.skillPoints || 0); this.food = Math.max(0, d.food ?? 2);
    if (d.skills) for (const cat of Object.keys(SKILLS)) for (const it of SKILLS[cat].items) this.skills[cat][it.id] = clamp(Math.round(d.skills[cat]?.[it.id] || 0), 0, MAX_RANK);
    p.honor = clamp(d.honor ?? 100, 0, 100);
    p.hp = p.maxHp; p.energy = p.maxEnergy; p.awakening = 0;
    if (d.player && Number.isFinite(d.player.x) && Number.isFinite(d.player.z)) {
      const rr = Math.hypot(d.player.x, d.player.z);
      if (rr < WORLD_RADIUS - 2) p.resetAt(d.player.x, d.player.z);
    }
    this.hour = (START_HOUR + this.time / DAY_LENGTH * 24) % 24;
  }

  /* ============================ START / RESET ========================= */
  start(useSave = false) {
    if (this.started) return;
    let loaded = false;
    if (useSave) {
      const d = this.readSave();
      if (d && d.started) { this.applySave(d); loaded = true; }
    }
    if (!useSave) { try { localStorage.removeItem(SAVE_KEY); } catch {} }
    this.buildEntities(loaded);
    this.started = true; this.panel = null; this.deathShown = false; this.over = false;
    this.audio.init();
    this.audio.setMuted(!!this.muted);
    this.ui.hideStart(); this.ui.indigne(this.player.unworthy);
    this.player.camYaw = START.yaw; this.player.camPitch = 0.34; this.player.camZoom = 8.8;
    this.snapCamera = true; this._camInit = false;
    this.ui.openPanelEl(null);
    this.questStamp++; this.syncQuest();
    if (!loaded) {
      this.ui.banner('LE SERMENT DU TONNERRE', 'Le hameau de Brume est sous la menace des pillards', '', 4.2);
      this.ui.say('Thor Odinson… Des pillards attaquent le hameau. Protégez Tove et repoussez-les !', 5.5);
      this.save();
    } else {
      this.ui.banner('LES TERRES DU SERMENT', 'Votre légende reprend son cours', '', 3.2);
      this.ui.toast('Partie chargée', 'good');
    }
    this.lastNow = performance.now(); this.uiTime = 0;
    this.input.keys.clear();
    try { this.canvas.focus({ preventScroll: true }); } catch {}
  }
  restart() {
    try { localStorage.removeItem(SAVE_KEY); } catch {}
    location.reload();
  }
  revive() {
    if (!this.deathShown) return;
    this.ui.hideDeath(); this.deathShown = false;
    const p = this.player;
    if (this.bossFightActive || (this.boss && this.boss.aggro)) this.boss.reset();
    this.projectiles.forEach(pr => { pr.dead = true; this.scene.remove(pr.mesh); }); this.projectiles.length = 0;
    p.reviveAt(-18, 32.6);
    this.xp = Math.floor(this.xp * 0.7);
    if (p.honor < 35) { p.honor = 40; if (p.hammer.state === 'ground') p.restoreHammer(); else if (p.hammer.state !== 'held') { p.attachHammer(); } this.ui.indigne(false); this.ui.toast('Le courage rend l’honneur — Mjölnir vous répond.', 'gold'); }
    for (const e of this.enemies) if (!e.dead && !e.bossAdd && !e.eventId && e.camp == null && e.aggro) e.reset();
    this.ui.say('Vous vous relevez près du feu du hameau. La vallée veille sur vous.', 4.5);
    this.audio.chime(); this.inCombat = 0; this.hurtFlash = 0;
    this.lastNow = performance.now(); this.save();
  }
  closeVictory() { this.over = false; this.ui.hideVictory(); this.lastNow = performance.now(); this.ui.toast('Explorez librement la vallée', 'gold'); }

  /* ========================= ENTITY CONSTRUCTION ====================== */
  addNpc(def) { const n = new NPC(this, def); this.npcs.push(n); return n; }
  spawnEnemy(def) { const e = new Enemy(this, def); this.enemies.push(e); return e; }

  buildEntities(loaded) {
    const raidDone = this.phase !== 'raid';
    // --- villagers & elder ---
    VILLAGER_SPOTS.forEach(([x, z], i) => this.addNpc({ kind: 'villager', x, z, home: [x, z], homeR: 5 + (i % 3), seed: i % 5 }));
    this.addNpc({ kind: 'elder', name: 'Eldra', x: ELDER_POS.x, z: ELDER_POS.z, home: [ELDER_POS.x, ELDER_POS.z], homeR: 0, seed: 2, yaw: 2.2 });
    // --- Tove (raid victim) ---
    this.tove = this.addNpc({
      kind: raidDone ? 'villager' : 'victim', name: 'Tove', x: HAMLET_RAID.victim.x, z: HAMLET_RAID.victim.z,
      home: raidDone ? [-21, 34] : [HAMLET_RAID.victim.x, HAMLET_RAID.victim.z], homeR: raidDone ? 7 : 0,
      eventId: 'raid', victim: !raidDone, seed: 4, yaw: 1.9,
    });
    if (raidDone) { this.tove.isVictim = false; this.tove.state = 'idle'; }
    // --- hungry travellers ---
    for (const h of HUNGRY) {
      const fed = this.fed.has(h.id);
      this.addNpc({ kind: 'hungry', name: h.name.split(',')[0], x: h.x, z: h.z, home: h.home, homeR: 1.5, eventId: h.id, seed: 1 });
      const n = this.npcs[this.npcs.length - 1]; n.fed = fed;
    }
    // --- rescue events ---
    for (const r of RESCUES) {
      const done = this.rescued.has(r.id);
      const home = done ? RESCUE_HOMES[r.id] : [r.x, r.z];
      const n = this.addNpc({ kind: 'victim', name: r.name, x: done ? home[0] + rand(-2, 2) : r.x, z: done ? home[1] + rand(-2, 2) : r.z, home, homeR: done ? 9 : 0, eventId: r.id, victim: !done, seed: 3, yaw: r.yaw });
      n.rescued = done; if (done) { n.isVictim = false; n.state = 'idle'; n.kind = 'villager'; }
      this.rescueNpcs[r.id] = n;
      if (!done) {
        const offs = [[2.6, 1.2], [-2.2, 2.4], [1.6, -2.8]];
        r.enemies.forEach((type, k) => {
          const ox = done ? 0 : offs[k][0], oz = done ? 0 : offs[k][1];
          this.spawnEnemy({ type, x: r.x + ox, z: r.z + oz, eventId: r.id, targetNpc: n, aggro: true, patrolR: 2, yaw: r.yaw });
        });
      }
    }
    // --- raid enemies ---
    if (!raidDone) {
      const raidPos = [[8.6, 22.6], [7.2, 18.4], [1.6, 18.2]];
      HAMLET_RAID.enemies.forEach((type, k) => {
        this.spawnEnemy({ type, x: raidPos[k][0], z: raidPos[k][1], eventId: 'raid', targetNpc: this.tove, aggro: true, patrolR: 2, yaw: Math.atan2(this.tove.x - raidPos[k][0], this.tove.z - raidPos[k][1]) });
      });
    }
    // --- camps, prisoners ---
    CAMPS.forEach((c, idx) => {
      const cleared = this.clearedCamps.has(c.id);
      const wc = this.world.camps[idx];
      if (cleared) {
        wc.cleared = true; wc.fire.light.intensity = 0; wc.fire.flame.visible = false;
        const freed = this.freedCamps.has(c.id);
        const pw = wc.prisonerWorld;
        const n = this.addNpc({
          kind: freed ? 'villager' : 'prisoner', name: PRISONER_NAMES[idx], x: freed ? -24 + (idx - 1) * 3 : pw.x, z: freed ? 36 + idx : pw.z,
          home: freed ? [-24 + (idx - 1) * 3, 36 + idx] : [pw.x, pw.z], homeR: freed ? 9 : 0, campIndex: idx, caged: !freed, eventId: 'prisoner' + idx, seed: idx, yaw: 0.4,
        });
        if (freed) { wc.cage.group.visible = false; this.removeCageCollider(pw.x, pw.z); }
        n.rescued = freed;
      } else {
        CAMP_SPAWNS[idx].forEach(([type, ox, oz], k) => {
          this.spawnEnemy({ type, x: c.x + ox, z: c.z + oz, camp: idx, patrolR: 3.4, yaw: k * 1.7 });
        });
      }
    });
    // --- crystals ---
    this.world.crystals.forEach((c, i) => {
      const lit = this.litCrystals.has(CRYSTALS[i].id);
      c.active = lit; if (c.beam) c.beam.visible = lit;
    });
    // --- boss ---
    if (this.phase === 'victory') { this.boss.dead = true; this.boss.aggro = false; this.boss.group.visible = false; this.boss.state = 'dead'; }
    else { this.boss.dead = false; this.boss.aggro = false; this.boss.phase = 1; this.boss.enraged = false; this.boss.group.visible = true; }
  }

  spawnPrisoner(idx) {
    const c = CAMPS[idx], wc = this.world.camps[idx], pw = wc.prisonerWorld;
    this.addNpc({ kind: 'prisoner', name: PRISONER_NAMES[idx], x: pw.x, z: pw.z, home: [pw.x, pw.z], homeR: 0, campIndex: idx, caged: true, eventId: 'prisoner' + idx, seed: idx, yaw: 0.4 });
  }
  removeCageCollider(x, z) {
    const i = this.world.colliders.findIndex(c => c.type === 'wood' && Math.hypot(c.x - x, c.z - z) < 0.9);
    if (i >= 0) this.world.colliders.splice(i, 1);
  }

  /* ============================ INPUT ACTIONS ========================= */
  onAction(name, phase) {
    if (!this.started) return;
    const p = this.player, down = phase === 'down';
    // dialogue & panels steal input first
    if (this.ui.dialogueOpen) { if (name === 'interact' && down) this.advanceDialogue(); return; }
    if (name === 'pause') { if (down) this.togglePause(); return; }
    if (name === 'map') { if (down) this.togglePanel('map'); return; }
    if (name === 'skills') { if (down) this.togglePanel('skills'); return; }
    if (name === 'travel') { if (down) this.togglePanel('teleport'); return; }
    if (this.panel) return;
    if (this.deathShown || this.over) return;
    if (!p.alive) return;
    switch (name) {
      case 'attack': if (down) p.lightAttack(); break;
      case 'heavy': if (down) p.heavyAttack(); break;
      case 'slam': if (down) p.slamAttack(); break;
      case 'throw': if (down) p.startThrowAim(); else p.releaseThrowAim(); break;
      case 'recall': if (down) p.recallHammer(); break;
      case 'bolt': if (down) p.castBolt(); break;
      case 'skystrike': if (down) p.castSkyStrike(); break;
      case 'overcharge': if (down) p.startOverchargeCharge(); else p.releaseOverchargeCharge(false); break;
      case 'ultimate': if (down) p.activateUltimate(); break;
      case 'slow': if (down) p.castSlow(); break;
      case 'teleport': if (down) p.castTeleport(); break;
      case 'dash': if (down) p.dash(); break;
      case 'interact': if (down) this.tryInteract(); break;
      case 'transform': if (down) p.startCharge(); else p.releaseCharge(false); break;
      case 'parry': if (down) p.startParry(); break;
      case 'jump': if (down) this.handleJump(); break;
    }
  }
  handleJump() {
    const p = this.player, g = this;
    if (p.charging || p.overchargeCharging || !p.alive) return;
    if (p.flying) return;
    if (p.grounded && (!p.action || p.action.type !== 'slam')) {
      p.vy = 9.8; p.grounded = false; p.action = p.action && p.action.type === 'slam' ? p.action : null;
      g.audio.whoosh(); g.fx.dustBurst({ x: p.x, y: p.y + 0.1, z: p.z }, 4, { speed: 1.6, size: 0.6, life: 0.5 });
    } else if (!p.grounded && p.energy >= 10 && p.vy < 5.5) {
      p.flying = true; p.action = null; p.vy = Math.max(p.vy, 3.2);
      g.fx.shockwave({ x: p.x, y: p.y, z: p.z }, 2.6, '#9fe6ff', { life: 0.35 });
      g.fx.trail({ x: p.x, y: p.y + 0.6, z: p.z }, '#bfe9ff', 10, 0.8);
      g.audio.zap(); g.ui.toast('Vol du Valkyrie — Espace pour monter, Maj pour descendre', 'energy');
      this.addXp(4);
    }
  }

  /* ============================ PANELS / PAUSE ======================== */
  /* ======================= VOYAGE RUNIQUE (TÉLÉPORTATION) ============= */
  teleportCost(dest) {
    return Math.max(4, dest.cost - 2 * this.skillRank('mobilite', 'teleport'));
  }
  teleportBlocker(dest) {
    const p = this.player;
    if (!p || !p.alive) return 'Thor n’est pas en état de voyager.';
    if (p.unworthy) return 'Mjölnir reste sourd — regagnez votre honneur.';
    if (this.bossFightActive) return 'Impossible de quitter le Col pendant le combat contre Sköll.';
    if (p.cd.teleport > 0) return `Le voyage runique se recharge (${Math.max(0.1, p.cd.teleport).toFixed(1)} s).`;
    if (dest.kind === 'boss' && !this.canAwakenBoss()) return 'La barrière runique scelle le Col du Crâne.';
    if (this.sealClosed && Math.hypot(dest.x - this.arenaCenter.x, dest.z - this.arenaCenter.z) < 29.4) return 'La barrière runique scelle cette zone.';
    const cost = this.teleportCost(dest);
    if (p.energy < cost) return `Énergie insuffisante (${Math.ceil(cost)} requis).`;
    return '';
  }
  teleportToDestination(id) {
    const dest = TELEPORT_DESTINATIONS.find(d => d.id === id);
    if (!dest) return false;
    const blocker = this.teleportBlocker(dest);
    if (blocker) { this.ui.toast(blocker, 'danger'); this.audio.fail(); return false; }
    const cost = this.teleportCost(dest);
    if (!this.player.fastTravel(dest.x, dest.z, cost)) {
      this.ui.toast('Le voyage runique échoue.', 'danger'); this.audio.fail(); return false;
    }
    this.closePanels();
    this.ui.toast(`Voyage runique · ${dest.name}`, 'energy');
    this.say(`La foudre vous porte jusqu’à ${dest.name}.`, 3.2);
    this.questStamp++;
    this._zoneT = 0;
    this.save();
    return true;
  }

  togglePause() { if (this.panel) this.closePanels(); else this.openPanel('pause'); }
  togglePanel(name) { if (this.panel === name) this.closePanels(); else this.openPanel(name); }
  openPanel(name) {
    if (!this.started || this.deathShown || this.ui.dialogueOpen) return;
    this.panel = name; this.ui.openPanelEl(name); this.audio.ui();
    this.ui.setPrompt(null);
    if (this.player) this.player.cancelCharges();
    if (this.input) { this.input.clearHolds(); this.input.closePowersDrawer(); }
  }
  resume() { this.closePanels(); }
  closePanels() {
    if (!this.panel) return;
    this.panel = null; this.ui.openPanelEl(null); this.lastNow = performance.now();
    try { this.canvas.focus({ preventScroll: true }); } catch {}
  }
  toggleMute() {
    this.muted = !this.muted; this.audio.setMuted(this.muted);
    const b = this.ui.el.btnSound; b.classList.toggle('off', this.muted); b.textContent = this.muted ? '✕' : '♪';
    if (this.started) this.ui.toast(this.muted ? 'Son coupé' : 'Son activé');
  }
  advanceDialogue() { if (this.ui.dialogueOpen) this.ui.advanceDialogue(); }

  /* ============================ INTERACTIONS ========================== */
  findInteraction() {
    const p = this.player; let best = null, bd = 1e9;
    const consider = (type, label, x, z, range, target, priority = 0) => {
      const d = Math.hypot(p.x - x, p.z - z);
      const score = d - priority;
      if (d <= range && score < bd) { bd = score; best = { type, label, x, z, target }; }
    };
    for (const n of this.npcs) {
      if (!n.alive || n === this.tove) continue;
      const isRescue = n.eventId === 'rescue1' || n.eventId === 'rescue2';
      if (n.caged) consider('free', `Libérer ${n.name}`, n.x, n.z, 3.8, n);
      else if (n.elder) consider('elder', 'Parler à Eldra', n.x, n.z, 4.8, n, 1.4);
      else if (n.kind === 'hungry' && !n.fed) consider('feed', this.food > 0 ? `Donner du pain à ${n.name}` : `Parler à ${n.name}`, n.x, n.z, 3.5, n);
      else if (isRescue && !n.rescued) consider('talk', `Parler à ${n.name}`, n.x, n.z, 3.2, n);
      else if (n.kind !== 'prisoner' && n.state !== 'cower' && n.state !== 'flee') consider('talk', `Parler à ${n.name}`, n.x, n.z, 2.9, n);
    }
    this.world.crystals.forEach((c, i) => { if (!c.active) consider('crystal', `Rallumer ${c.def.name}`, c.def.x, c.def.z, 6.4, i); });
    FOOD_BASKETS.forEach((b, i) => { if ((this.basketT[i] || 0) <= 0) consider('basket', 'Prendre du pain', b.x, b.z, 2.9, i); });
    return best;
  }
  tryInteract() {
    if (!this.player.alive) return;
    const it = this.findInteraction();
    if (!it) return;
    const p = this.player;
    if (it.type === 'free') { this.freePrisoner(it.target); return; }
    if (it.type === 'elder') { this.talkElder(it.target); return; }
    if (it.type === 'feed') { this.feedNpc(it.target); return; }
    if (it.type === 'crystal') { this.lightCrystal(it.target); return; }
    if (it.type === 'basket') { this.takeBasket(it.target); return; }
    if (it.type === 'talk') {
      const n = it.target, lines = n.rescued ? RESCUED_LINES : VILLAGE_LINES;
      const line = lines[Math.floor((n.seed + Math.floor(this.elapsed / 17)) % lines.length)] || lines[0];
      this.ui.say(`${n.name} — ${line}`, 3.6); this.audio.ui();
    }
  }
  talkElder(elder) {
    if (this.phase === 'elder') {
      this.ui.openDialogue({
        speaker: 'Eldra', glyph: 'ᛟ', lines: ELDER_LINES.elder, onEnd: () => {
          if (this.phase !== 'elder') return;
          this.phase = 'trials'; this.addXp(110); this.changeHonor(4);
          this.ui.banner('LES ÉPREUVES DU TONNERRE', 'Rallumez trois cristaux et nettoyez un campement', 'storm', 4.2);
          this.ui.toast('Nouvelle quête : Les épreuves du tonnerre', 'gold');
          this.ui.say('Trois cristaux de l’orage, un campement de pillards… Alors le col s’ouvrira.', 4.8);
          this.audio.thunder(0.7); this.save(); this.questStamp++;
        },
      });
    } else if (this.phase === 'raid') {
      this.ui.openDialogue({ speaker: 'Eldra', glyph: 'ᛟ', lines: ELDER_LINES.raid, onEnd: () => {} });
    } else if (this.phase === 'trials') {
      this.ui.openDialogue({
        speaker: 'Eldra', glyph: 'ᛟ', lines: [...ELDER_LINES.trials, this.trialsStatusLine()], onEnd: () => { this.checkTrialsComplete(); },
      });
    } else if (this.phase === 'boss') {
      this.ui.openDialogue({ speaker: 'Eldra', glyph: 'ᛟ', lines: ELDER_LINES.boss, onEnd: () => {} });
    } else {
      this.ui.openDialogue({
        speaker: 'Eldra', glyph: 'ᛟ', lines: ELDER_LINES.victory, onEnd: () => {
          if (this.player.hp < this.player.maxHp || this.player.energy < this.player.maxEnergy) {
            this.player.hp = this.player.maxHp; this.player.energy = this.player.maxEnergy; this.ui.toast('Bénédiction d’Eldra — force et énergie restaurées', 'good');
            this.audio.chime(); this.fx.spark({ x: this.player.x, y: this.player.y + 1.4, z: this.player.z }, 16, { color: '#ffe6b0', speed: 4, grav: -2 });
          }
        },
      });
    }
  }
  trialsStatusLine() {
    return `Cristaux rallumés : ${Math.min(3, this.litCrystals.size)} sur 3. Campements nettoyés : ${Math.min(1, this.clearedCamps.size)} sur 1.`;
  }
  feedNpc(npc) {
    if (npc.fed) return;
    if (this.food <= 0) {
      this.audio.fail(); this.ui.toast('Plus de pain — les paniers du hameau peuvent vous aider', 'danger');
      this.ui.say(`${npc.name} — Je n’ai rien mangé depuis deux jours…`, 3.4); return;
    }
    this.food--; npc.fed = true; this.fed.add(npc.eventId);
    this.fx.spark({ x: npc.x, y: npc.y + 1.5, z: npc.z }, 10, { color: '#ffe0a0', speed: 3, grav: -1 });
    this.fx.dmg({ x: npc.x, y: npc.y + 2.3, z: npc.z }, '+PAIN PARTAGÉ', 'gold');
    this.audio.pickup(); this.changeHonor(12, 'kind'); this.addXp(70);
    this.ui.say(`${npc.name} — Merci, seigneur du tonnerre. Que le ciel vous le rende au centuple.`, 4.2);
    this.ui.toast('Pain partagé · +12 honneur', 'gold');
    this.save(); this.questStamp++;
  }
  takeBasket(i) {
    if (this.food >= 6) { this.audio.fail(); this.ui.toast('Votre besace est pleine de pain', 'danger'); return; }
    this.food++; this.basketT[i] = 24; this.audio.pickup();
    const b = FOOD_BASKETS[i];
    this.fx.spark({ x: b.x, y: surfaceHeight(b.x, b.z) + 1.0, z: b.z }, 6, { color: '#ffd98e', speed: 2.5, grav: -2 });
    this.ui.toast('Pain récupéré · donnez-le aux affamés', 'gold');
  }
  refreshNpcVisual(n) { /* placeholder hook */ }
  lightCrystal(i) {
    const c = this.world.crystals[i]; if (!c || c.active) return;
    c.active = true; if (c.beam) c.beam.visible = true;
    const def = CRYSTALS[i]; this.litCrystals.add(def.id);
    const x = def.x, z = def.z, y = def.h;
    this.fx.bolt({ x: x + rand(-2, 2), y: y + 70, z: z + rand(-2, 2) }, { x, y: y + 3.2, z }, { color: '#bfeaff', life: 0.4, branches: 3, columnHeight: 70, columnRadius: 1.3, sparkCount: 26, flash: 170 });
    this.fx.shockwave({ x, y, z }, 8.5, '#8fe6ff', { life: 0.7 });
    this.fx.shockwave({ x, y, z }, 5.5, '#ffe0a0', { life: 0.55, delay: 0.12 });
    this.fx.ringDust({ x, y, z }, 5.5, '#c3d6dd', 20);
    this.fx.spark({ x, y: y + 3, z }, 26, { color: '#c8f3ff', speed: 8, grav: -2 });
    this.audio.thunder(0.7); this.audio.chime(); this.addShake(0.35);
    this.changeHonor(6, 'kind'); this.addXp(90);
    this.ui.dmg({ x, y: y + 5.4, z }, `${def.name} ÉVEILLÉ`, 'energy');
    this.ui.toast(`Cristal rallumé · ${Math.min(3, this.litCrystals.size)} / 3`, 'energy');
    this.ui.say(`${def.name} s’éveille sous votre main. La foudre parcourt la vallée.`, 4);
    this.checkTrialsComplete(); this.save(); this.questStamp++;
  }
  freePrisoner(npc) {
    if (!npc.caged) return;
    npc.caged = false; npc.freeFromCage(); npc.isVictim = false; npc.kind = 'villager'; npc.rescued = true;
    npc.home = { x: -23 + (npc.campIndex - 1) * 4 + rand(-1.5, 1.5), z: 35.5 + rand(-2, 2) }; npc.homeR = 10; npc.wanderT = 0.8;
    const ci = npc.campIndex;
    if (ci != null) {
      const wc = this.world.camps[ci]; if (wc.cage) wc.cage.group.visible = false;
      this.removeCageCollider(wc.prisonerWorld.x, wc.prisonerWorld.z);
      this.freedCamps.add(CAMPS[ci].id);
    }
    this.fx.spark({ x: npc.x, y: npc.y + 1.4, z: npc.z }, 16, { color: '#ffe6b0', speed: 5, grav: -2 });
    this.fx.dmg({ x: npc.x, y: npc.y + 2.4, z: npc.z }, 'LIBRE !', 'gold');
    this.audio.chime(); this.changeHonor(12, 'kind'); this.addXp(100);
    this.ui.say(`${npc.name} — Vous m’avez rendu la liberté. Je rentre au hameau.`, 4.2);
    this.ui.toast(`${npc.name} est libre · +12 honneur`, 'gold');
    this.save(); this.questStamp++;
  }
  clearCamp(idx) {
    const c = CAMPS[idx]; if (this.clearedCamps.has(c.id)) return;
    const wc = this.world.camps[idx]; wc.cleared = true; this.clearedCamps.add(c.id);
    if (wc.fire) { wc.fire.light.intensity = 0; wc.fire.flame.visible = false; }
    this.spawnPrisoner(idx);
    const x = c.x, z = c.z, y = surfaceHeight(x, z);
    this.fx.shockwave({ x, y, z }, 14, '#ffe0a0', { life: 0.7 });
    this.fx.spark({ x, y: y + 2, z }, 24, { color: '#ffe6b0', speed: 7, grav: 4 });
    this.audio.gong();
    this.changeHonor(10, 'kind'); this.addXp(150);
    this.ui.banner('CAMPEMENT LIBÉRÉ', `${c.name} · un captif attend votre aide`, '', 3.8);
    this.ui.toast(`${c.name} nettoyé · +10 honneur`, 'good');
    this.ui.say(`Le campement est réduit au silence. Une cage se trouve au fond — quelqu’un y est retenu.`, 4.6);
    this.checkTrialsComplete(); this.save(); this.questStamp++;
  }
  rescueComplete(id) {
    if (this.rescued.has(id)) return;
    const npc = this.rescueNpcs[id]; if (!npc) return;
    this.rescued.add(id);
    npc.setCower(false); npc.isVictim = false; npc.rescued = true; npc.kind = 'villager'; npc.home = { x: RESCUE_HOMES[id][0], z: RESCUE_HOMES[id][1] }; npc.homeR = 9; npc.wanderT = 0.6; npc.state = 'idle';
    this.changeHonor(12, 'kind'); this.addXp(130);
    this.fx.spark({ x: npc.x, y: npc.y + 1.5, z: npc.z }, 14, { color: '#ffe6b0', speed: 4, grav: -2 });
    this.audio.chime();
    this.ui.banner('ÂME SAUVÉE', `${npc.name} est hors de danger`, '', 3.4);
    this.ui.say(`${npc.name} — Merci, Thor ! Je retourne au hameau dès maintenant.`, 4.2);
    this.save(); this.questStamp++;
  }
  checkTrialsComplete() {
    if (this.phase !== 'trials') return;
    if (this.litCrystals.size >= 3 && this.clearedCamps.size >= 1) {
      this.phase = 'boss'; this.addXp(230); this.changeHonor(8, 'kind');
      this.ui.banner('LE COL DU CRÂNE S’OUVRE', 'Sköll s’est éveillé au nord — terrassez-le', 'storm', 4.6);
      this.ui.say('La barrière runique se dissipe. Le Col du Crâne vous attend, droit au nord.', 5);
      this.ui.toast('Nouvelle quête : Le Crépuscule approche', 'gold');
      this.audio.thunder(1); this.addShake(0.4); this.save(); this.questStamp++;
    }
  }

  /* ============================== COMBAT API ========================== */
  addShake(a) { this.shake = Math.min(1.25, this.shake + a); }
  healPlayer(n) {
    const p = this.player; const before = p.hp; p.hp = Math.min(p.maxHp, p.hp + n);
    if (p.hp > before) this.ui.dmg({ x: p.x, y: p.y + 2.4, z: p.z }, `+${Math.round(p.hp - before)} VITALITÉ`, 'heal');
  }
  addFood(n) { this.food = clamp(this.food + n, 0, 6); this.ui.toast(`Pain +${n} · ${this.food} en besace`, 'gold'); }
  damagePlayer(amount, opts = {}) {
    const p = this.player;
    if (!p.alive || this.over || this.deathShown) return 'dodged';
    const res = p.receiveDamage(amount, opts);
    this.inCombat = 6;
    if (res === 'hit') {
      this.audio.hurt(); this.hurtFlash = 0.85; this.addShake(0.32);
      if (!p.alive) this.onPlayerDown();
    }
    return res;
  }
  onPlayerDown() {
    if (this.deathShown || this.playerDownT > 0) return;
    this.playerDownT = 1.7; this.audio.gong(); this.addShake(0.8);
    const p = this.player;
    this.fx.shockwave({ x: p.x, y: p.y, z: p.z }, 6, '#ffb06a', { life: 0.6 });
    this.ui.say('Thor… non ! Le tonnerre ne peut s’éteindre ici.', 2.4);
  }
  findTargetInCone(x, z, fx, fz, range, cosHalf, includeBoss = true) {
    const p = this.player; let best = null, bestScore = 1e9;
    const scan = (e) => {
      if (e.dead) return;
      const dx = e.x - x, dz = e.z - z, d = Math.hypot(dx, dz);
      if (d > range) return;
      const dot = d < 0.01 ? 1 : (dx * fx + dz * fz) / d;
      if (d > 3.5 && dot < cosHalf) return;
      const score = d * (1.35 - Math.max(0, dot)) * (e.isBoss ? 0.8 : 1);
      if (score < bestScore) { bestScore = score; best = e; }
    };
    for (const e of this.enemies) scan(e);
    if (includeBoss && this.boss && this.boss.aggro && !this.boss.dead) scan(this.boss);
    return best;
  }
  nearestEnemyTo(x, z, range, exclude = null, extra = 2, y = null) {
    let best = null, bd = range;
    for (const e of this.enemies) {
      if (e.dead || e === exclude) continue;
      const d = Math.hypot(e.x - x, e.z - z);
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  }
  spawnProjectile(def) { const pr = new Projectile(this, def); this.projectiles.push(pr); return pr; }
  alertCamp(idx, source) {
    if (idx == null) return;
    this.campAlert[idx] = 8;
    for (const e of this.enemies) {
      if (e.dead || e.camp !== idx || e.aggro) continue;
      e.aggro = true;
    }
  }
  schedule(delay, fn) { this.timers.push({ t: delay, fn }); }

  /* ============================ PROGRESSION =========================== */
  skillRank(cat, id) { return this.skills?.[cat]?.[id] || 0; }
  addXp(n) {
    if (n <= 0) return;
    this.xp += n;
    while (this.xp >= this.xpNext) {
      this.xp -= this.xpNext; this.level++;
      this.xpNext = Math.round(400 + (this.level - 1) * 240);
      this.skillPoints++;
      const p = this.player;
      p.hp = Math.min(p.maxHp, p.hp + 35); p.energy = p.maxEnergy;
      this.fx.bolt({ x: p.x + 2, y: p.y + 45, z: p.z - 2 }, { x: p.x, y: p.y + 1.6, z: p.z }, { color: '#ffe6b0', life: 0.35, branches: 2, columnHeight: 45, columnRadius: 0.9, sparkCount: 20, flash: 130 });
      this.fx.shockwave({ x: p.x, y: p.y, z: p.z }, 5, '#ffe6b0', { life: 0.55 });
      this.audio.levelup(); this.audio.thunder(0.5);
      this.ui.banner(`NIVEAU ${this.level}`, 'Nouvelle vigueur · +1 point de compétence', 'storm', 2.8);
      this.ui.toast(`Niveau ${this.level} — ouvrez l’arbre de compétences (P)`, 'gold');
      this.save();
    }
    this.questStamp++;
  }
  addHonorRaw(n) { /* reserved */ }
  changeHonor(delta, reason = '') {
    const p = this.player; const prev = p.honor;
    p.honor = clamp(p.honor + delta, 0, 100);
    if (delta > 0 && reason === 'kind') {
      this.fx.dmg({ x: p.x, y: p.y + 2.6, z: p.z }, `+${Math.round(delta)} HONNEUR`, 'gold');
    }
    if (prev >= 35 && p.honor < 35) this.becomeUnworthy();
    else if (prev < 35 && p.honor >= 35) this.becomeWorthy();
    this.questStamp++;
  }
  becomeUnworthy() {
    const p = this.player; p.dropHammer();
    this.ui.indigne(true);
    this.ui.banner('INDIGNE', 'Mjölnir vous abandonne', 'danger', 4);
    this.ui.say(`${UNWORTHY_LINES[0]} ${UNWORTHY_LINES[1]}`, 6);
    this.ui.toast('Honneur sous 35 % — Mjölnir gît au sol', 'danger');
    this.audio.gong(); this.addShake(0.4); this.save();
  }
  becomeWorthy() {
    const p = this.player;
    if (p.hammer.state === 'ground') p.restoreHammer();
    this.ui.indigne(false);
    this.ui.banner('DIGNE DE MJÖLNIR', 'Le marteau répond de nouveau à votre appel', 'storm', 3.4);
    this.ui.say('Mjölnir vous revient. L’honneur est regagné par vos actes.', 4.2);
    this.audio.chime(); this.fx.spark({ x: p.x, y: p.y + 1.6, z: p.z }, 18, { color: '#bfe9ff', speed: 6, grav: -2 });
    this.save();
  }
  upgradeSkill(cat, id) {
    if (!SKILLS[cat]) return;
    const rank = this.skillRank(cat, id);
    if (rank >= MAX_RANK || this.skillPoints <= 0) { this.audio.fail(); return; }
    const p = this.player, oldMax = p.maxHp;
    this.skills[cat][id]++; this.skillPoints--;
    if (cat === 'mobilite' && id === 'guard') p.hp = Math.min(p.maxHp, p.hp + (p.maxHp - oldMax));
    this.audio.chime(); this.audio.levelup();
    this.fx.spark({ x: p.x, y: p.y + 1.6, z: p.z }, 16, { color: '#ffe0a0', speed: 5, grav: -2 });
    this.fx.shockwave({ x: p.x, y: p.y, z: p.z }, 3.2, '#ffe6b0', { life: 0.45 });
    const item = SKILLS[cat].items.find(i => i.id === id);
    this.ui.toast(`${item.name} · rang ${this.skills[cat][id]}`, 'gold');
    this.ui.renderSkills(); this.questStamp++; this.save();
  }
  onInnocentDown(npc) {
    this.changeHonor(-10, 'innocent');
    this.ui.say(`Vous avez frappé ${npc.name}… Un innocent est tombé par votre main.`, 4.5);
  }
  onEnemyKilled(e) {
    this.inCombat = 6; this.addShake(0.16);
    const xp = e.xp || 40;
    this.addXp(xp);
    const cy = surfaceHeight(e.x, e.z);
    this.fx.spark({ x: e.x, y: e.y + 1.3, z: e.z }, 12, { color: '#ffe0a0', speed: 5.5 });
    this.fx.dustBurst({ x: e.x, y: cy + 0.2, z: e.z }, 8, { radius: 0.8, speed: 2.4 });
    this.fx.dmg({ x: e.x, y: e.y + 2.6, z: e.z }, `+${xp} XP`, 'gold');
    this.audio.impact(0.8);
    // loot
    const roll = Math.random();
    if (e.type !== 'boss' && this.pickups.length < 26) {
      if (roll < 0.42) this.pickups.push(new Pickup(this, 'energy', e.x, e.y + 1.2, e.z));
      else if (roll < 0.62) this.pickups.push(new Pickup(this, 'health', e.x, e.y + 1.2, e.z));
      else if (roll < 0.76) this.pickups.push(new Pickup(this, 'food', e.x, e.y + 1.2, e.z));
    }
    if (e.eventId === 'raid') {
      const left = this.enemies.filter(x => x !== e && !x.dead && x.eventId === 'raid').length;
      if (left === 0) this.raidComplete();
      else this.ui.toast(`Pillards restants : ${left}`, '');
    } else if (e.eventId === 'rescue1' || e.eventId === 'rescue2') {
      const left = this.enemies.filter(x => x !== e && !x.dead && x.eventId === e.eventId).length;
      if (left === 0) this.rescueComplete(e.eventId);
    }
    if (e.camp !== null && e.camp !== undefined) {
      const left = this.enemies.filter(x => x !== e && !x.dead && x.camp === e.camp).length;
      if (left === 0) this.clearCamp(e.camp);
    }
    this.questStamp++;
  }
  raidComplete() {
    if (this.phase === 'raid') {
      this.phase = 'elder'; this.addXp(160); this.changeHonor(8, 'kind');
      if (this.tove) {
        this.tove.setCower(false); this.tove.isVictim = false; this.tove.kind = 'villager';
        this.tove.home = { x: -21, z: 34 }; this.tove.homeR = 7; this.tove.wanderT = 0.8;
        if (this.tove.state !== 'ko') this.tove.state = 'idle';
      }
      this.ui.banner('LE HAMEAU EST SAUVÉ', 'Eldra, la voyante, vous attend près du feu', '', 4.4);
      this.ui.say('Les pillards refluent. Eldra vous fait signe près du brasier du hameau.', 4.8);
      this.ui.toast('Nouvelle quête : La parole d’Eldra', 'gold');
      this.audio.gong(); this.save(); this.questStamp++;
    }
  }
  onBossAggro() {
    this.bossFightActive = true; this.sealClosed = true; this.inCombat = 8;
    const b = this.boss;
    this.ui.showBoss(); this.ui.banner(b.name.toUpperCase(), 'Le dévoreur du crépuscule s’éveille', 'danger', 4);
    this.ui.say('Sköll ouvre ses yeux de braise. La barrière runique se referme autour de l’arène !', 4.6);
    this.audio.gong(); this.addShake(0.6);
    this.fx.shockwave({ x: b.x, y: b.y, z: b.z }, 20, '#ffb06a', { life: 0.8 });
    this.questStamp++;
  }
  onBossPhase(phase) {
    this.ui.banner('SKÖLL S’EMBRASE', 'Phase II — la bête déchaîne les cieux', 'danger', 3.6);
    this.ui.say('La fourrure de Sköll crépite de flammes sombres. Il appelle ses serviteurs !', 4.2);
    this.audio.gong(); this.addShake(0.8);
    const b = this.boss;
    this.fx.shockwave({ x: b.x, y: b.y, z: b.z }, 17, '#ff7a3a', { life: 0.8 });
    this.fx.bolt({ x: b.x + 4, y: b.y + 80, z: b.z }, { x: b.x, y: b.y + 3, z: b.z }, { color: '#ffb469', life: 0.4, branches: 4, columnHeight: 80, columnRadius: 2, sparkCount: 30, flash: 200 });
  }
  onBossReset() {
    this.bossFightActive = false; this.sealClosed = false;
    this.ui.hideBoss();
    const b = this.boss; b.hp = b.maxHp; b.phase = 1; b.enraged = false; b.state = 'dormant'; b.stagger = 0; b.staggerMeter = 0;
    if (b.rig && b.rig.eyeMat) { b.rig.eyeMat.emissive.set('#ffb347'); b.rig.eyeMat.emissiveIntensity = 3.2; }
    for (const br of this.world.arena.braziers) { if (br.mat && br.mat.emissive) br.mat.emissive.set('#5fd0ff'); }
    for (const e of this.enemies) if (e.bossAdd && !e.dead) e.reset();
    this.ui.say('Vous quittez l’arène : Sköll retourne dans l’ombre du col, prêt à se relever.', 4.2);
    this.ui.toast('Sköll se régénère au Col du Crâne', 'danger');
    this.inCombat = 0; this.questStamp++;
  }
  onBossDefeated(boss) {
    this.bossFightActive = false; this.sealClosed = false;
    this.ui.hideBoss();
    this.phase = 'victory'; this.changeHonor(25, 'kind'); this.addXp(1200);
    for (const e of this.enemies) if (e.bossAdd && !e.dead) { e.dead = true; e.deathT = 0; e.state = 'dead'; }
    for (const pr of this.projectiles) if (pr.type === 'boulder') pr.shatter(false);
    const y = boss.y;
    for (let i = 0; i < 5; i++) this.fx.shockwave({ x: boss.x, y, z: boss.z }, 22 - i * 2.5, i % 2 ? '#ffe6b0' : '#bfe9ff', { life: 0.9 + i * 0.1, delay: i * 0.12 });
    this.fx.spark({ x: boss.x, y: y + 3, z: boss.z }, 50, { color: '#ffe6b0', speed: 11, grav: 3, life: 0.9 });
    this.fx.bolt({ x: boss.x, y: y + 90, z: boss.z }, { x: boss.x, y: y + 2, z: boss.z }, { color: '#fff0c9', life: 0.6, branches: 5, columnHeight: 90, columnRadius: 2.4, sparkCount: 40, flash: 240 });
    this.audio.gong(); this.audio.levelup(); this.audio.thunder(1); this.addShake(1.1);
    this.ui.banner('SKÖLL EST VAINCU', 'Le crépuscule recule devant l’aube', 'victory', 5);
    this.ui.say('Le loup du crépuscule s’effondre en poussière d’étoiles. La vallée est libre.', 5.2);
    this.save();
    this.schedule(3.2, () => {
      const s = Math.floor(this.elapsed);
      const stats = { level: this.level, honor: Math.round(this.player.honor), crystals: this.litCrystals.size, camps: this.clearedCamps.size, time: `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` };
      this.ui.showVictory(stats); this.over = true; this.lastNow = performance.now();
      this.ui.setPrompt(null);
    });
    this.questStamp++;
  }
  canAwakenBoss() { return this.phase === 'boss' || this.phase === 'victory'; }
  applyBarriers(ent) {
    const cx = this.arenaCenter.x, cz = this.arenaCenter.z, dx = ent.x - cx, dz = ent.z - cz, d = Math.hypot(dx, dz) || 0.001;
    if (this.phase === 'boss' && this.bossFightActive) {
      // keep the hero inside the sealed arena
      if (d > 28.4) { ent.x = cx + dx / d * 28.4; ent.z = cz + dz / d * 28.4; this.camShakeBarrier && 0; }
    } else if (this.phase !== 'victory' && d < 29 && ent === this.player) {
      ent.x = cx + dx / d * 29.0; ent.z = cz + dz / d * 29.0;
      if (this.barrierMsgT <= 0) {
        this.barrierMsgT = 4.5;
        this.ui.toast('Une barrière runique scelle le col — accomplissez les épreuves d’Eldra', 'danger');
        this.ui.say('Une barrière runique vous repousse. Rallumez les cristaux et chassez les pillards.', 4.2);
        this.audio.fail();
      }
    }
  }

  /* ============================ QUEST VIEW ============================ */
  computeObjective() {
    const p = this.player, w = this.world; let o = { has: false, x: p.x, y: p.y, z: p.z, dist: 0 };
    const set = (x, z, y) => { const d = Math.hypot(x - p.x, z - p.z); o = { has: true, x, z, y, dist: d }; };
    if (this.phase === 'raid') {
      let best = null, bd = 1e9;
      for (const e of this.enemies) { if (e.dead || e.eventId !== 'raid') continue; const d = Math.hypot(e.x - p.x, e.z - p.z); if (d < bd) { bd = d; best = e; } }
      if (best) set(best.x, best.z, best.y + 2.4);
      else if (this.tove) set(this.tove.x, this.tove.z, this.tove.y + 2.3);
    } else if (this.phase === 'elder') {
      const el = this.npcs.find(n => n.elder);
      if (el) set(el.x, el.z, el.y + 2.5);
    } else if (this.phase === 'trials') {
      if (this.litCrystals.size < 3) {
        let best = null, bd = 1e9;
        for (const c of CRYSTALS) {
          if (this.litCrystals.has(c.id)) continue;
          const d = Math.hypot(c.x - p.x, c.z - p.z); if (d < bd) { bd = d; best = c; }
        }
        if (best) set(best.x, best.z, best.h + 4.2);
      } else if (this.clearedCamps.size < 1) {
        let best = null, bd = 1e9;
        for (const c of CAMPS) {
          if (this.clearedCamps.has(c.id)) continue;
          const d = Math.hypot(c.x - p.x, c.z - p.z); if (d < bd) { bd = d; best = c; }
        }
        if (best) set(best.x, best.z, best.h + 4.5);
      }
    } else if (this.phase === 'boss') {
      if (this.bossFightActive && this.boss && !this.boss.dead) set(this.boss.x, this.boss.z, this.boss.y + 6.2);
      else set(BOSS_ARENA.x, BOSS_ARENA.z, BOSS_ARENA.h + 7);
    }
    return o;
  }
  updateObjective() {
    const o = this.computeObjective();
    this.questTarget = o;
    this.questDistanceText = o.has ? `${Math.round(o.dist)} m` : '';
    this.ui.setTargetInfo(o);
  }
  getQuestView() {
    const q = QUEST_TEXT, p = this.player;
    if (this.phase === 'raid') {
      const total = 3, left = this.enemies.filter(e => !e.dead && e.eventId === 'raid').length, killed = Math.max(0, total - left);
      const toveOk = this.tove && this.tove.alive;
      return { title: q.raid.title, desc: q.raid.desc, tag: q.raid.tag, obj: `Pillards repoussés : ${killed}/${total} · Protégez Tove ${toveOk ? '' : '· À TERRE !'}`, prog: killed / total, hint: 'Coups lourds (clic droit / L) pour briser les boucliers.' };
    }
    if (this.phase === 'elder') {
      const el = this.npcs.find(n => n.elder); const d = el ? Math.hypot(el.x - p.x, el.z - p.z) : 0;
      const near = d < 6;
      return { title: q.elder.title, desc: q.elder.desc, tag: q.elder.tag, obj: near ? 'Approchez-vous du feu et parlez à Eldra (E).' : 'Rejoignez Eldra, la voyante, près du feu du hameau.', prog: near ? 0.75 : clamp(1 - d / 80, 0.05, 0.6), hint: 'Le feu brille au centre du Hameau de Brume.' };
    }
    if (this.phase === 'trials') {
      const lit = Math.min(3, this.litCrystals.size), camps = Math.min(1, this.clearedCamps.size);
      return { title: q.trials.title, desc: q.trials.desc, tag: q.trials.tag, obj: `Cristaux rallumés : ${lit}/3 · Camps nettoyés : ${camps}/1`, prog: (lit + camps * 3) / 6, hint: 'Interagissez avec les cristaux (E) ; videz un camp de tous ses pillards.' };
    }
    if (this.phase === 'boss') {
      const active = this.bossFightActive && this.boss && !this.boss.dead;
      const r = active ? 1 - clamp(this.boss.hp / this.boss.maxHp, 0, 1) : 0;
      return {
        title: q.boss.title, desc: q.boss.desc, tag: q.boss.tag,
        obj: active ? 'Terrassez Sköll — parez ses rochers (Z), frappez-le de la foudre du ciel (H).' : 'Gagnez le Col du Crâne, au nord, et réveillez Sköll.',
        prog: active ? r : 0.05, hint: active ? (this.boss.phase === 2 ? 'Phase II : esquivez les zones de foudre au sol !' : 'Frappez pendant qu’il récupère après ses attaques.') : 'Suivez le chemin de crête vers le nord.',
      };
    }
    return { title: q.victory.title, desc: q.victory.desc, tag: q.victory.tag, obj: 'Explorez librement les terres du serment — les habitants vous saluent.', prog: 1, hint: 'Les cristaux et campements restants peuvent encore être nettoyés.' };
  }
  updatePrompt() {
    if (this.ui.dialogueOpen || this.deathShown || this.over) { this.ui.setPrompt(null); return; }
    const it = this.findInteraction();
    this.ui.setPrompt(it ? it.label : null);
  }
  updateZone(dt) {
    const p = this.player;
    this._zoneT = (this._zoneT || 0) - dt; if (this._zoneT > 0) return;
    this._zoneT = 0.35;
    const dV = Math.hypot(p.x - VILLAGE.x, p.z - VILLAGE.z);
    const dA = Math.hypot(p.x - ASGARD.x, p.z - ASGARD.z);
    const dB = Math.hypot(p.x - BOSS_ARENA.x, p.z - BOSS_ARENA.z);
    let label = 'Vallée de Vanaheim';
    if (dV < 27) label = VILLAGE.name;
    for (const c of CAMPS) { if (Math.hypot(p.x - c.x, p.z - c.z) < 16) label = c.name + (this.clearedCamps.has(c.id) ? ' · libéré' : ''); }
    for (const r of RUINS) { if (Math.hypot(p.x - r.x, p.z - r.z) < 15) label = r.name; }
    if (dA < 19) label = ASGARD.name;
    if (dB < 33) label = BOSS_ARENA.name;
    if (label !== this.zoneLabel) {
      this.zoneLabel = label;
      const el = this.ui.el.mmZone; if (el) el.textContent = label.toUpperCase().replace(' · LIBÉRÉ', '');
    }
    const elD = this.ui.el.mmDist; if (elD) elD.textContent = this.questDistanceText || '—';
    let camp = 0;
    for (let i = 0; i < CAMPS.length; i++) {
      const d = Math.hypot(p.x - CAMPS[i].x, p.z - CAMPS[i].z);
      camp = Math.max(camp, clamp(1 - d / 22, 0, 1) * (this.clearedCamps.has(CAMPS[i].id) ? 0.3 : 1));
    }
    this.audio.setZone({
      village: clamp(1 - dV / 38, 0, 1),
      camp,
      boss: clamp(1 - dB / 48, 0, 1) * (this.bossFightActive ? 1 : 0.7),
    });
  }

  /* ============================== WEATHER ============================= */
  updateWeather(dt) {
    const w = this.weather;
    this.weatherT -= dt;
    if (this.weatherT <= 0) {
      const pool = this.weatherMode === 'storm' ? ['clear', 'cloudy', 'cloudy', 'storm'] : this.weatherMode === 'clear' ? ['clear', 'cloudy', 'cloudy', 'storm'] : ['clear', 'cloudy', 'storm', 'storm'];
      const next = pick(pool);
      this.weatherMode = next;
      this.weatherT = next === 'storm' ? rand(24, 40) : next === 'clear' ? rand(28, 52) : rand(22, 38);
      if (next === 'storm' && this.started) { this.ui.toast('Un orage se lève sur la vallée', ''); this.audio.thunder(0.6); }
    }
    const T = this.weatherMode === 'storm' ? { rain: 0.9, storm: 0.86, cloud: 0.96, wind: 0.95 }
      : this.weatherMode === 'clear' ? { rain: 0, storm: 0, cloud: 0.2, wind: 0.3 }
      : { rain: 0.06, storm: 0.08, cloud: 0.62, wind: 0.48 };
    w.rain = damp(w.rain, T.rain, 0.5, dt); w.storm = damp(w.storm, T.storm, 0.45, dt);
    w.cloud = damp(w.cloud, T.cloud, 0.5, dt); w.wind = damp(w.wind, T.wind, 0.5, dt);
    w.flash = Math.max(0, w.flash - dt * 4.6);
    if (this.weatherMode === 'storm' && w.storm > 0.45) {
      this.lightningT -= dt;
      if (this.lightningT <= 0) { this.lightningT = rand(2.6, 6.2); this.lightningBolt(); }
    }
    const h = this.hour, dusk = (h > 18.0 && h < 19.9) || (h > 4.9 && h < 6.2);
    this.weatherState = w.storm > 0.45 ? 'storm' : dusk ? 'dusk' : (w.rain > 0.03 || w.cloud > 0.5) ? 'cloudy' : 'clear';
  }
  lightningBolt() {
    this.weather.flash = 1;
    this.audio.thunder(rand(0.5, 1));
    if (this.shake < 0.5) this.addShake(0.12);
    const p = this.player; if (!p) return;
    const a = rand(TAU), r = rand(20, 46);
    let px = p.x + Math.cos(a) * r, pz = p.z + Math.sin(a) * r;
    const rr = Math.hypot(px, pz); if (rr > WORLD_RADIUS - 8) { px *= (WORLD_RADIUS - 8) / rr; pz *= (WORLD_RADIUS - 8) / rr; }
    const py = surfaceHeight(px, pz);
    this.fx.bolt({ x: px + rand(-5, 5), y: py + 76, z: pz + rand(-5, 5) }, { x: px, y: py + 0.2, z: pz }, { color: '#e2f1ff', life: 0.2, branches: 2, columnHeight: 76, columnRadius: 1.1, sparkCount: 8, flash: 85 });
  }
  threatForNpcs() {
    for (const e of this.enemies) {
      if (e.dead || !e.aggro) continue;
      if (e.eventId === 'raid' || Math.hypot(e.x - VILLAGE.x, e.z - VILLAGE.z) < 22) return { x: e.x, z: e.z };
    }
    return null;
  }

  /* ============================== CAMERA ============================== */
  updateCamera(dt, snap = false) {
    const p = this.player, cam = this.camera;
    const aimK = clamp(p.aimZoom || 0, 0, 1);
    const dist = Math.max(3.4, p.camZoom - aimK * 2.6), cp = p.camPitch, cy = p.camYaw;
    const tx = p.x, ty = p.y + 1.72 + (p.flying ? 0.45 : 0), tz = p.z;
    const ox = Math.sin(cy) * Math.cos(cp) * dist, oy = Math.sin(cp) * dist + 0.4, oz = Math.cos(cy) * Math.cos(cp) * dist;
    // pull the camera in when a tall obstacle stands between Thor and the lens
    let want = 1;
    const cols = this.world.colliders, a2 = ox * ox + oz * oz;
    if (a2 > 0.01) {
      for (let i = 0; i < cols.length; i++) {
        const c = cols[i];
        if (c.h < 2.6) continue;
        const rr = c.r + (c.type === 'tree' ? 0.35 : 0.65);
        const fx = tx - c.x, fz = tz - c.z, cc = fx * fx + fz * fz - rr * rr;
        if (cc <= 0) continue;
        const b2 = 2 * (fx * ox + fz * oz), disc = b2 * b2 - 4 * a2 * cc;
        if (disc <= 0) continue;
        const t = (-b2 - Math.sqrt(disc)) / (2 * a2);
        if (t > 0.08 && t < want) {
          const top = surfaceHeight(c.x, c.z) + c.h;
          if (ty + oy * t < top + 0.25) want = t;
        }
      }
    }
    if (want < 1) want = Math.max(0.12, want - 0.08);
    let cx = tx + ox * want, cyy = ty + oy * want, cz = tz + oz * want;
    const gh = surfaceHeight(cx, cz) + 0.85; if (cyy < gh) cyy = gh;
    // when squeezed against a wall and the lens is almost touching Thor, fade him out so the view stays clear
    const camDist = Math.hypot(cx - tx, cyy - ty, cz - tz);
    if (p.rig && p.rig.root) p.rig.root.visible = camDist > 2.25;
    // keep camera inside the world bowl
    const cr = Math.hypot(cx, cz), lim = WORLD_RADIUS + 30;
    if (cr > lim) { cx *= lim / cr; cz *= lim / cr; }
    if (snap || !this._camInit) { cam.position.set(cx, cyy, cz); this._camInit = true; }
    else {
      cam.position.x = damp(cam.position.x, cx, 13, dt);
      cam.position.y = damp(cam.position.y, cyy, 11, dt);
      cam.position.z = damp(cam.position.z, cz, 13, dt);
    }
    const s = this.shake;
    if (s > 0.002) {
      const t = this.worldTime * 38;
      cam.position.x += Math.sin(t * 1.3) * s * 0.26; cam.position.y += Math.sin(t * 1.9 + 1.2) * s * 0.2; cam.position.z += Math.cos(t * 1.1) * s * 0.26;
    }
    _look.set(tx, ty + 0.2, tz);
    cam.lookAt(_look);
    if (s > 0.002) cam.rotateZ(Math.sin(this.worldTime * 44) * s * 0.012);
    const targetFov = 58 - aimK * 11 + (p.transformed ? 2.5 : 0) + (p.dashT > 0 ? 4 : 0) + (p.flying ? 2 : 0) + (p.ultT > 0 ? 1.5 : 0);
    cam.fov = damp(cam.fov, targetFov, 5, dt); cam.updateProjectionMatrix();
    this.shake = Math.max(0, s - dt * (2.4 + s * 2.2));
  }

  /* ============================== SIMULATION ========================== */
  simulate(dt) {
    this.worldTime += dt; this.uiTime += dt;
    const p = this.player;
    const slow = p.slowT > 0;
    const dtWorld = dt * (slow ? 0.42 : 1);
    this.elapsed += dt; this.time += dtWorld;
    this.hour = (START_HOUR + this.time / DAY_LENGTH * 24) % 24;

    p.update(dt, this.worldTime);
    this.updateWeather(dt);
    if (this.playerDownT > 0) {
      this.playerDownT -= dt;
      if (this.playerDownT <= 0 && !p.alive) {
        this.deathShown = true; this.ui.showDeath(); this.ui.setPrompt(null); this.save();
        this.renderer.render(this.scene, this.camera); return;
      }
    }
    // NPCs
    const threat = this.threatForNpcs();
    for (const n of this.npcs) n.update(dtWorld, this.worldTime, threat);
    // enemies & boss
    for (const e of this.enemies) e.update(dtWorld, this.worldTime);
    if (this.boss) this.boss.update(dtWorld, this.worldTime);
    // projectiles & pickups
    for (const pr of this.projectiles) pr.update(dtWorld);
    for (const pk of this.pickups) pk.update(dtWorld);
    // timers
    for (let i = this.timers.length - 1; i >= 0; i--) {
      const t = this.timers[i]; t.t -= dt;
      if (t.t <= 0) { this.timers.splice(i, 1); try { t.fn(); } catch (err) { console.error(err); } }
    }
    // cleanup
    for (let i = this.enemies.length - 1; i >= 0; i--) { const e = this.enemies[i]; if (e.dead && !e.group.parent) this.enemies.splice(i, 1); }
    for (let i = this.projectiles.length - 1; i >= 0; i--) if (this.projectiles[i].dead) this.projectiles.splice(i, 1);
    for (let i = this.pickups.length - 1; i >= 0; i--) if (this.pickups[i].dead) this.pickups.splice(i, 1);
    for (let i = 0; i < 3; i++) this.campAlert[i] = Math.max(0, this.campAlert[i] - dt);
    for (let i = 0; i < this.basketT.length; i++) this.basketT[i] = Math.max(0, this.basketT[i] - dt);
    this.barrierMsgT = Math.max(0, this.barrierMsgT - dt);

    // combat pressure near the hero
    let near = 0;
    for (const e of this.enemies) if (!e.dead && e.aggro && Math.hypot(e.x - p.x, e.z - p.z) < 28) near++;
    if (this.boss && this.boss.aggro && !this.boss.dead) near++;
    this.combatNear = near;
    if (near > 0) this.inCombat = Math.max(this.inCombat, 1.3);
    this.inCombat = Math.max(0, this.inCombat - dt);

    // regeneration
    if (p.alive) {
      if (!p.flying) p.energy = Math.min(p.maxEnergy, p.energy + dt * (this.inCombat > 0 ? 6.2 : 8.6) * (this.weather.storm > 0.5 ? 1.35 : 1));
      if (this.inCombat <= 0.05 && p.hp > 0 && p.hp < p.maxHp) p.hp = Math.min(p.maxHp, p.hp + dt * (1.7 + 0.5 * this.skillRank('mobilite', 'guard')));
    }
    this.hurtFlash = Math.max(0, this.hurtFlash - dt * 1.7);

    // presentation systems
    this.world.update(dtWorld, this.worldTime, p, this.weather);
    this.world.updateSky(this.hour, this.weather, _pos.set(p.x, p.y, p.z), this.camera.position, this.renderer);
    this.fx.update(dt, dtWorld, this.camera, this.weather);
    this.updateCamera(dt);
    this.updatePrompt();
    this.updateObjective();
    this.ui.update(dt);
    this.updateZone(dt);
    this.audio.update(dtWorld, { storm: this.weather.storm, rain: this.weather.rain, wind: this.weather.wind, slow, flying: p.flying, transformed: p.transformed, combat: near > 0 ? 1 : 0 });

    // autosave
    this.autosaveT -= dt;
    if (this.autosaveT <= 0) { this.autosaveT = 14; this.save(); }

    this.renderer.render(this.scene, this.camera);
  }

  updateIdleScene(dt) {
    this.idleT = (this.idleT || 0) + dt;
    this.worldTime += dt; this.uiTime += dt;
    this.time += dt * 0.2;
    this.hour = (START_HOUR + this.time / DAY_LENGTH * 24) % 24;
    const p = this.player;
    p.updateIdle(dt, this.worldTime);
    this.updateWeather(dt);
    const t = this.idleT;
    const cx = -25, cz = 31, a = 0.5 + t * 0.032, r = 24;
    const x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r;
    const y = Math.max(surfaceHeight(x, z) + 4.2, 13.4 + Math.sin(t * 0.22) * 0.8);
    const cam = this.camera;
    cam.position.set(x, y, z); cam.fov = 52; cam.updateProjectionMatrix();
    cam.lookAt(cx - 1, 4.4, cz - 1.5);
    this.world.update(dt, this.worldTime, p, this.weather);
    this.world.updateSky(this.hour, this.weather, _pos.set(p.x, p.y, p.z), cam.position, this.renderer);
    this.fx.update(dt, dt, cam, this.weather);
    this.renderer.render(this.scene, cam);
  }

  frame(now) {
    let dt = (now - this.lastNow) / 1000; this.lastNow = now;
    if (!(dt > 0)) dt = 0.016; dt = Math.min(dt, 0.05);
    if (!this.started) { this.updateIdleScene(dt); return; }
    if (this.panel) { this.renderer.render(this.scene, this.camera); return; }
    if (this.deathShown || this.over || this.ui.dialogueOpen) {
      this.updateCamera(dt, false);
      this.world.update(dt * 0.25, this.worldTime, this.player, this.weather);
      this.ui.update(dt);
      this.renderer.render(this.scene, this.camera);
      return;
    }
    try { this.simulate(dt); }
    catch (err) { console.error('Simulation error', err); }
  }

  /* ============================== MISC ================================ */
  applySize() {
    const w = innerWidth, h = innerHeight;
    this.isMobile = matchMedia('(pointer: coarse)').matches || w <= 820;
    this.maxDpr = Math.min(devicePixelRatio || 1, this.isMobile ? 1.2 : 1.7);
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, this.maxDpr));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
  }
  bindVisibility() {
    addEventListener('resize', () => this.applySize());
    addEventListener('orientationchange', () => setTimeout(() => this.applySize(), 120));
    document.addEventListener('visibilitychange', () => { if (document.hidden && this.started) this.save(); });
    addEventListener('pagehide', () => { if (this.started) this.save(); });
    addEventListener('pointerdown', () => { if (this.started && this.audio && !this.audio.ctx) this.audio.init(); }, { passive: true });
  }
}
