// THOR — Le Serment du Tonnerre : point d'entrée, boucle de jeu, joueur, HUD & interface
import * as THREE from 'three';
import { World } from './world.js';
import { ThorRig, createMjolnir } from './models.js';
import { Input } from './input.js';
import { EnemyManager } from './enemies.js';
import { FX } from './fx.js';
import { AudioEngine } from './audio.js';
import { ABILITIES, ABILITY_BY_ID, TALK_LINES } from './abilities.js';
import {
  POIS, POI_BY_ID, CRYSTALS, RESCUES, ROADS, RIVER, SKILL_BRANCHES, SKILL_BY_ID,
  KEY_HINTS, WORLD,
} from './data.js';
import { heightAt, snapToLand, WATER_Y, riverDistance } from './terrain.js';
import { TAU, clamp, lerp, damp, dampAngle, rand, pick, formatTime } from './utils.js';

const SAVE_KEY = 'thor_serment_save_v1';
const START = { x: 0, z: 46 };

const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _v4 = new THREE.Vector3();

const ATTACK_DEFS = {
  light1: { kind: 'light1', dur: 0.44, hitAt: 0.16, dmg: 16, range: 3.2, arc: 1.35, knock: 2.6, stun: 0.12 },
  light2: { kind: 'light2', dur: 0.46, hitAt: 0.17, dmg: 18, range: 3.2, arc: 1.45, knock: 2.8, stun: 0.12 },
  light3: { kind: 'light3', dur: 0.62, hitAt: 0.27, dmg: 27, range: 3.6, arc: 1.9, knock: 7, stun: 0.45 },
  heavy: { kind: 'heavy', dur: 0.78, hitAt: 0.36, dmg: 40, range: 4.1, arc: 0.95, knock: 10, stun: 1.05 },
};

const WEATHER_ICON = { clear: '☀', cloudy: '☁', rain: '🌧', storm: '⛈' };
const TOAST_ICONS = { wolf: '🐺', hammer: '🔨', lightning: '⚡', skull: '☠', rune: 'ᚦ', ship: '⛵', shield: '🛡' };

class Game {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.12, 900);
    this.camera.position.set(0, 22, 60);
    this.low = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || (navigator.hardwareConcurrency || 8) <= 4;
    this.setupRenderer();

    this.time = 0;
    this.lastCombatT = -99;
    this.shake = 0;
    this.uiState = 'title';
    this._everStarted = false;
    this.last = performance.now();

    this.world = new World(this.scene, this.camera, { low: this.low });
    this.fx = new FX(this.scene, this.camera);
    this.fx.setViewport(window.innerHeight, this.camera.projectionMatrix.elements[5]);
    this.audio = new AudioEngine();
    this.input = new Input(this.canvas);
    this.isTouch = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || (navigator.maxTouchPoints || 0) > 0;
    this.input.isTouchDevice = this.isTouch;

    this.player = {
      pos: new THREE.Vector3(START.x, 0, START.z),
      vel: new THREE.Vector3(),
      yaw: Math.PI,
      dead: false,
      flying: false,
      onGround: true,
    };
    this.enemyMgr = null;
    this.state = this.freshState();
    this.setupThor();
    this.setupUI();
    this.setupTouch();
    this.bindUI();
    this.resetRuntime();
    this.setUi('title');
    this.showTitleInfo();
    this.world.updateEnvironment(0.016, { x: START.x, y: 18, z: START.z }, true);
    this.updateTitleCamera(0, true);

    setTimeout(() => {
      const l = document.getElementById('loadingScreen');
      if (l) { l.classList.add('out'); setTimeout(() => l.classList.add('hidden'), 560); }
    }, 140);

    this._loop = this.loop.bind(this);
    requestAnimationFrame(this._loop);
    window.addEventListener('resize', () => this.onResize());
    window.addEventListener('pagehide', () => { if (this._everStarted) this.save(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && this._everStarted) this.save(); });
    window.__thor = this;
  }

  setupRenderer() {
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: !this.low, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.low ? 1.35 : 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  setupThor() {
    this.rig = new ThorRig();
    this.scene.add(this.rig.root);
    this.rig.root.position.set(START.x, heightAt(START.x, START.z), START.z);
    this.rig.root.rotation.y = Math.PI;
    const hm = createMjolnir();
    const homePos = new THREE.Vector3(0, -0.04, 0);
    const homeScale = 0.86;
    hm.position.copy(homePos);
    hm.scale.setScalar(homeScale);
    this.rig.handR.add(hm);
    this.hammer = {
      mesh: hm, mode: 'hand', pos: new THREE.Vector3(), vel: new THREE.Vector3(),
      spin: 0, age: 0, bouncesLeft: 2, bounceCd: 0, hitSet: new Set(), returnHit: new Set(),
      trailT: 0, ignoreT: 0, homePos, homeScale, homeQuat: new THREE.Quaternion(),
    };
  }

  freshState() {
    return {
      pos: { x: START.x, z: START.z }, yaw: Math.PI,
      hp: 100, maxHp: 100, energy: 100, maxEnergy: 100,
      xp: 0, level: 1, skillPoints: 0,
      skills: {}, crystals: [], camps: [], rescues: [], hungry: [],
      bossDefeated: false,
      stats: { kills: 0, damageDealt: 0, damageTaken: 0, deaths: 0, totalXp: 0 },
      playTime: 0, dayTime: WORLD.startTime, weather: 'clear',
    };
  }

  /* ============================== UI REFS ============================== */
  setupUI() {
    const $ = (id) => document.getElementById(id);
    this.ui = {
      hud: $('hud'), titleScreen: $('titleScreen'), pauseScreen: $('pauseScreen'),
      mapScreen: $('mapScreen'), skillsScreen: $('skillsScreen'), deathScreen: $('deathScreen'),
      victoryScreen: $('victoryScreen'), loadingScreen: $('loadingScreen'), touchUI: $('touchUI'),
      hpFill: $('hpFill'), hpText: $('hpText'), energyFill: $('energyFill'), energyText: $('energyText'),
      xpFill: $('xpFill'), levelValue: $('levelValue'), buffRow: $('buffRow'), stormMeterWrap: $('stormMeterWrap'),
      stormText: $('stormText'), stormFill: $('stormFill'), zoneName: $('zoneName'),
      bossBar: $('bossBar'), bossFill: $('bossFill'), bossPhase: $('bossPhase'),
      timeIcon: $('timeIcon'), timeLabel: $('timeLabel'), weatherIcon: $('weatherIcon'), weatherLabel: $('weatherLabel'),
      objectiveList: $('objectiveList'), crosshair: $('crosshair'),
      interactPrompt: $('interactPrompt'), interactMain: $('interactMain'), interactSub: $('interactSub'),
      hotbar: $('hotbar'), toastStack: $('toastStack'), zoneBanner: $('zoneBanner'), zoneBannerName: $('zoneBannerName'),
      floatLayer: $('floatLayer'), fpsHint: $('fpsHint'),
      slowmoTint: $('slowmoTint'), stormTint: $('stormTint'), hurtFlash: $('hurtFlash'), healFlash: $('healFlash'),
      mapCanvas: $('mapCanvas'), mapProgress: $('mapProgress'), skillSummary: $('skillSummary'),
      skillBranches: $('skillBranches'), skillPointsValue: $('skillPointsValue'), victoryStats: $('victoryStats'),
      victoryText: $('victoryText'), titleSaveInfo: $('titleSaveInfo'), titleControlsHint: $('titleControlsHint'),
      pauseControls: $('pauseControls'), btnSound: $('btnSound'), btnPauseSound: $('btnPauseSound'),
      btnStart: $('startBtn'), btnNewTitle: $('newGameTitleBtn'), btnRespawn: $('btnRespawn'),
      btnResume: $('btnResume'), btnPauseMap: $('btnPauseMap'), btnPauseSkills: $('btnPauseSkills'),
      btnReset: $('btnReset'), btnMap: $('btnMap'), btnSkills: $('btnSkills'), btnPause: $('btnPause'),
      btnCloseMap: $('btnCloseMap'), btnCloseSkills: $('btnCloseSkills'),
      btnVictoryContinue: $('btnVictoryContinue'), btnVictoryNew: $('btnVictoryNew'),
    };
    const ui = this.ui;
    ui.hotbarSlots = new Map();
    for (const ab of ABILITIES) {
      const b = document.createElement('button');
      b.className = 'ability-slot';
      b.dataset.id = ab.id;
      b.title = `${ab.name} (${ab.key}) — ${ab.desc}`;
      b.innerHTML = `<span class="ab-key">${ab.key}</span><span class="ab-icon">${ab.icon}</span><span class="ab-name">${ab.name}</span>` +
        (ab.cost ? `<span class="ab-cost">${ab.cost}</span>` : '') + `<span class="ab-cd"></span>`;
      const cdEl = b.querySelector('.ab-cd');
      cdEl.style.display = 'none';
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (this.uiState !== 'playing') return;
        if (ab.id === 'transform') {
          this.input.pressAction('transformDown');
          this._hotbarTransformHeld = true;
        } else {
          this.useAbility(ab.id);
        }
      });
      const up = (e) => {
        if (ab.id === 'transform' && this._hotbarTransformHeld) {
          e.preventDefault();
          this._hotbarTransformHeld = false;
          this.input.releaseAction('transformDown');
        }
      };
      b.addEventListener('pointerup', up);
      b.addEventListener('pointercancel', up);
      b.addEventListener('pointerleave', (e) => { if (e.buttons === 0) up(e); });
      ui.hotbar.appendChild(b);
      ui.hotbarSlots.set(ab.id, { el: b, cdEl, cache: '' });
    }

    ui.titleControlsHint.innerHTML = KEY_HINTS.map(([k, v]) => `<b>${k}</b> ${v}`).join(' · ');
    ui.pauseControls.innerHTML = KEY_HINTS.map(([k, v]) => `<div><b>${k}</b><span>${v}</span></div>`).join('');

    const ctx = ui.mapCanvas.getContext('2d');
    this.mapCtx = ctx;
    if (ctx) { ctx.imageSmoothingEnabled = true; }
  }

  bindUI() {
    const ui = this.ui;
    ui.btnStart.addEventListener('click', () => { this.audio.uiClick(); this.startGame(this.hasSave()); });
    ui.btnNewTitle.addEventListener('click', () => { this.audio.uiClick(); this.startGame(false); });
    ui.btnResume.addEventListener('click', () => this.closePause());
    ui.btnPauseMap.addEventListener('click', () => this.openMap(true));
    ui.btnPauseSkills.addEventListener('click', () => this.openSkills(true));
    ui.btnPauseSound.addEventListener('click', () => this.toggleSound());
    ui.btnReset.addEventListener('click', () => { this.audio.uiClick(); this.startGame(false); });
    ui.btnMap.addEventListener('click', () => this.openMap(false));
    ui.btnSkills.addEventListener('click', () => this.openSkills(false));
    ui.btnSound.addEventListener('click', () => this.toggleSound());
    ui.btnPause.addEventListener('click', () => this.openPause());
    ui.btnCloseMap.addEventListener('click', () => this.closeMap());
    ui.btnCloseSkills.addEventListener('click', () => this.closeSkills());
    ui.btnRespawn.addEventListener('click', () => this.respawn());
    ui.btnVictoryContinue.addEventListener('click', () => this.continueAfterVictory());
    ui.btnVictoryNew.addEventListener('click', () => { this.audio.uiClick(); this.startGame(false); });
    ui.skillBranches.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-buy]');
      if (!btn || btn.disabled) return;
      this.buySkill(btn.dataset.buy);
    });
    this.canvas.addEventListener('pointerdown', () => {
      if (this.uiState === 'playing' && !this.isTouch && !this.input.pointerLocked) this.input.requestLock();
    });
    this.canvas.addEventListener('click', () => { if (this.uiState === 'playing') this.audio.init(); });
  }

  /* ============================== TOUCH ============================== */
  setupTouch() {
    const joy = document.getElementById('joyZone');
    const knob = document.getElementById('joyKnob');
    const ui = this.ui;
    if (!joy || !knob) return;
    let joyId = null, cx = 0, cy = 0;
    const radius = () => Math.max(30, joy.clientWidth * 0.5 - 24);
    const resetJoy = () => {
      joyId = null;
      knob.style.transform = 'translate(0px, 0px)';
      this.input.joyX = 0; this.input.joyY = 0;
    };
    this._resetJoy = resetJoy;
    const update = (e) => {
      if (e.pointerId !== joyId) return;
      let dx = e.clientX - cx, dy = e.clientY - cy;
      const max = radius(), l = Math.hypot(dx, dy);
      if (l > max) { dx = dx / l * max; dy = dy / l * max; }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      this.input.joyX = dx / max; this.input.joyY = -dy / max;
    };
    joy.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.enableTouchMode();
      joyId = e.pointerId;
      const r = joy.getBoundingClientRect();
      cx = r.left + r.width / 2; cy = r.top + r.height / 2;
      try { joy.setPointerCapture(e.pointerId); } catch (_) { /* noop */ }
      update(e);
    });
    joy.addEventListener('pointermove', update);
    joy.addEventListener('pointerup', resetJoy);
    joy.addEventListener('pointercancel', resetJoy);
    joy.addEventListener('lostpointercapture', resetJoy);

    ui.touchButtons = [...document.querySelectorAll('.tbtn')];
    for (const btn of ui.touchButtons) {
      const action = btn.dataset.action;
      const hold = btn.dataset.touch === 'hold';
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.enableTouchMode();
        if (this.uiState !== 'playing') return;
        try { btn.setPointerCapture(e.pointerId); } catch (_) { /* noop */ }
        btn.classList.add('down');
        this.input.pressAction(action);
      });
      const up = (e) => {
        if (e.cancelable) e.preventDefault();
        btn.classList.remove('down');
        this.input.releaseAction(action);
      };
      btn.addEventListener('pointerup', up);
      btn.addEventListener('pointercancel', up);
      btn.addEventListener('lostpointercapture', up);
      if (!hold) btn.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && e.buttons === 1) up(e); });
    }
  }

  enableTouchMode() {
    if (!this.isTouch) {
      this.isTouch = true;
      this.input.isTouchDevice = true;
      document.body.classList.add('touch-mode');
      this.updateTouchVisibility();
    }
  }

  updateTouchVisibility() {
    const on = this.isTouch && this.uiState === 'playing';
    this.ui.touchUI.classList.toggle('hidden', !on);
    this.ui.touchUI.setAttribute('aria-hidden', on ? 'false' : 'true');
    document.body.classList.toggle('touch-mode', this.isTouch);
  }

  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.fx.setViewport(window.innerHeight, this.camera.projectionMatrix.elements[5]);
  }

  /* ============================== STATE / SAVE ============================== */
  hasSave() { return !!this.loadSave(); }

  loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const d = JSON.parse(raw);
      if (!d || typeof d !== 'object' || !d.pos) return null;
      const base = this.freshState();
      const out = {
        ...base, ...d,
        pos: { x: Number.isFinite(d.pos.x) ? d.pos.x : base.pos.x, z: Number.isFinite(d.pos.z) ? d.pos.z : base.pos.z },
        stats: { ...base.stats, ...(d.stats || {}) },
        skills: { ...(d.skills || {}) },
        crystals: Array.isArray(d.crystals) ? [...new Set(d.crystals)] : [],
        camps: Array.isArray(d.camps) ? [...new Set(d.camps)] : [],
        rescues: Array.isArray(d.rescues) ? [...new Set(d.rescues)] : [],
        hungry: Array.isArray(d.hungry) ? [...new Set(d.hungry)] : [],
      };
      out.level = Math.max(1, Math.floor(out.level || 1));
      out.maxHp = Math.max(100, out.maxHp || 100);
      out.maxEnergy = Math.max(100, out.maxEnergy || 100);
      out.hp = clamp(out.hp ?? out.maxHp, 1, out.maxHp);
      out.energy = clamp(out.energy ?? out.maxEnergy, 0, out.maxEnergy);
      out.skillPoints = Math.max(0, out.skillPoints || 0);
      out.bossDefeated = !!out.bossDefeated;
      out.playTime = out.playTime || 0;
      return out;
    } catch (_) { return null; }
  }

  save() {
    if (!this._everStarted) return;
    const s = this.state;
    const data = {
      v: 1,
      pos: { x: +this.player.pos.x.toFixed(2), z: +this.player.pos.z.toFixed(2) },
      yaw: this.player.yaw,
      hp: Math.max(1, Math.round(s.hp)), maxHp: s.maxHp,
      energy: Math.round(s.energy), maxEnergy: s.maxEnergy,
      xp: Math.round(s.xp), level: s.level, skillPoints: s.skillPoints,
      skills: { ...s.skills }, crystals: [...s.crystals], camps: [...s.camps],
      rescues: [...s.rescues], hungry: [...s.hungry], bossDefeated: !!s.bossDefeated,
      stats: { ...s.stats }, playTime: s.playTime,
      dayTime: this.world.dayTime, weather: this.world.weatherName,
    };
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch (_) { /* stockage indisponible */ }
  }

  clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (_) { /* noop */ } }

  showTitleInfo() {
    const ui = this.ui, data = this.loadSave();
    if (data) {
      ui.btnStart.textContent = "Continuer l'aventure";
      ui.btnNewTitle.classList.remove('hidden');
      ui.titleSaveInfo.textContent = `Sauvegarde — Niveau ${data.level} · Éclats ${data.crystals.length}/7 · Camps ${data.camps.length}/3 · ${data.bossDefeated ? 'Fenrir vaincu' : "Fenrir attend dans l'Antre"}`;
    } else {
      ui.btnStart.textContent = "Commencer l'aventure";
      ui.btnNewTitle.classList.add('hidden');
      ui.titleSaveInfo.textContent = "Aucune sauvegarde — le tonnerre sommeille encore.";
    }
  }

  setUi(state) {
    const ui = this.ui;
    this.uiState = state;
    const inGame = state !== 'title';
    ui.titleScreen.classList.toggle('hidden', state !== 'title');
    ui.pauseScreen.classList.toggle('hidden', state !== 'paused');
    ui.mapScreen.classList.toggle('hidden', state !== 'map');
    ui.skillsScreen.classList.toggle('hidden', state !== 'skills');
    ui.deathScreen.classList.toggle('hidden', state !== 'dead');
    ui.victoryScreen.classList.toggle('hidden', state !== 'victory');
    ui.hud.classList.toggle('hidden', !inGame);
    document.body.classList.toggle('playing', state === 'playing');
    this.updateTouchVisibility();
    if (state === 'playing') {
      this.input.active = true;
      if (this.enemyMgr) this.input.requestLock();
    } else {
      this.input.active = false;
      this.input.exitLock();
      if (this._resetJoy) this._resetJoy();
    }
    if (state === 'paused' || state === 'title') this.updateSoundLabels();
  }

  openPause() {
    if (this.uiState !== 'playing') return;
    this.audio.uiClick();
    this.setUi('paused');
  }
  closePause() {
    if (this.uiState !== 'paused') return;
    this.audio.uiClick();
    this.setUi('playing');
    this.input.requestLock();
  }
  openMap(fromPause) {
    if (this.uiState !== 'playing' && this.uiState !== 'paused') return;
    this.audio.uiClick();
    this.returnAfterSub = fromPause && this.uiState === 'paused' ? 'paused' : 'playing';
    this.drawMap();
    this.setUi('map');
  }
  closeMap() {
    if (this.uiState !== 'map') return;
    this.audio.uiClick();
    const back = this.returnAfterSub || 'playing';
    this.setUi(back);
    if (back === 'playing') { this.input.requestLock(); this.save(); }
  }
  openSkills(fromPause) {
    if (this.uiState !== 'playing' && this.uiState !== 'paused') return;
    this.audio.uiClick();
    this.returnAfterSub = fromPause && this.uiState === 'paused' ? 'paused' : 'playing';
    this.renderSkills();
    this.setUi('skills');
  }
  closeSkills() {
    if (this.uiState !== 'skills') return;
    this.audio.uiClick();
    const back = this.returnAfterSub || 'playing';
    this.setUi(back);
    if (back === 'playing') { this.input.requestLock(); this.save(); }
  }

  toggleSound() {
    this.audio.enabled = !this.audio.enabled;
    if (this.audio.ready && this.audio.master) {
      this.audio.master.gain.setTargetAtTime(this.audio.enabled ? 0.62 : 0, this.audio.ctx.currentTime, 0.04);
    }
    this.updateSoundLabels();
    if (this.audio.enabled) this.audio.uiClick();
  }
  updateSoundLabels() {
    const on = this.audio.enabled;
    if (this.ui.btnSound) this.ui.btnSound.textContent = on ? '🔊' : '🔇';
    if (this.ui.btnPauseSound) this.ui.btnPauseSound.textContent = `Son : ${on ? 'Activé' : 'Désactivé'}`;
  }

  /* ============================== START / RESET ============================== */
  startGame(useSave) {
    this.audio.init();
    this._everStarted = true;
    this.audio.enabled = this.audio.enabled;
    let data = useSave ? this.loadSave() : null;
    if (data) {
      this.state = data;
    } else {
      this.state = this.freshState();
      try { localStorage.removeItem(SAVE_KEY); } catch (_) { /* noop */ }
    }
    this.resetRuntime();
    this.applyCrystalState();
    this.resetEntities(data || {});
    this.world.setDayTime(data && Number.isFinite(data.dayTime) ? data.dayTime : WORLD.startTime);
    this.world.setWeather(data && data.weather ? data.weather : 'clear', true);
    this.world.autoWeather = true;
    this.world.weatherFrozen = false;
    this.audio.setSlow(false);
    this.audio.setCharge(false);
    this.setUi('playing');
    this.input.requestLock();
    this.time = 0; this.lastCombatT = -99;
    this.updateAllUI(true);
    this.updateZone(true);
    this.refreshInteract();
    this.save();
    this.toast(data ? 'Le serment reprend là où le tonnerre s\'est tu.' : 'Le Serment du Tonnerre commence. Protégez Sárheim !', { icon: '⚡', tone: 'gold' });
  }

  resetEntities(saved) {
    if (this.enemyMgr) {
      const m = this.enemyMgr;
      for (const e of m.enemies) if (e.root) this.scene.remove(e.root);
      for (const n of m.npcs) if (n.rig && n.rig.root) this.scene.remove(n.rig.root);
      if (m.boss && m.boss.root) this.scene.remove(m.boss.root);
      for (const p of m.projectiles) if (p.mesh) this.scene.remove(p.mesh);
      for (const s of m.strikes) if (s.ring) this.scene.remove(s.ring);
      for (const mk of m.markers) if (mk.sprite) this.scene.remove(mk.sprite);
      m.projectiles.length = 0; m.strikes.length = 0; m.markers.length = 0; m.enemies.length = 0;
      m.npcs.length = 0; m.rescues.length = 0;
    }
    this.enemyMgr = new EnemyManager(this);
    this.enemyMgr.init(saved || {});
  }

  applyCrystalState() {
    const got = new Set(this.state.crystals);
    for (const c of this.world.crystals) {
      c.collected = got.has(c.id);
      c.active = false;
      c.group.visible = !c.collected;
      for (const col of this.world.colliders) {
        if (col.kind === 'crystal' && Math.abs(col.x - c.x) < 0.05 && Math.abs(col.z - c.z) < 0.05) col.player = !c.collected;
      }
    }
  }

  attachHammerHome() {
    const h = this.hammer;
    if (this.rig.handR && h.mesh.parent !== this.rig.handR) this.rig.handR.add(h.mesh);
    h.mode = 'hand';
    h.mesh.position.copy(h.homePos);
    h.mesh.quaternion.copy(h.homeQuat);
    h.mesh.scale.setScalar(h.homeScale);
    h.vel.set(0, 0, 0); h.age = 0; h.spin = 0;
  }

  resetRuntime() {
    const s = this.state, pl = this.player;
    const gy = Math.max(heightAt(s.pos.x, s.pos.z), WATER_Y - 0.65);
    pl.pos.set(s.pos.x, gy, s.pos.z);
    pl.vel.set(0, 0, 0);
    pl.yaw = Number.isFinite(s.yaw) ? s.yaw : Math.PI;
    s.hp = clamp(s.hp, 1, s.maxHp);
    s.energy = clamp(s.energy, 0, s.maxEnergy);
    pl.dead = false; pl.flying = false; pl.onGround = true;

    this.invulnT = 0; this.guardHold = 0; this.guarding = false;
    this.dashT = 0; this.dashSpeed = 0; this.dashDir = new THREE.Vector3(1, 0, 0); this.dashTrailT = 0;
    this.attack = null; this.bufferAttack = null; this.comboIdx = 0; this.lastAttackEnd = -9; this.attacksDone = 0;
    this.slamActive = false; this.slamT = 0;
    this.overchargeT = 0; this.transformT = 0; this.transformDur = 14; this.slowT = 0;
    this.chargingTransform = false; this.chargeT = 0; this.chargeFxDone = false; this.chargeSparkT = 0;
    this.ultT = 0; this.ultDur = 2.7; this.ultTick = 0;
    this.cds = {};
    this.delayedStrikes = [];
    this.floats = [];
    this.shake = 0; this.hurtT = 0; this.healT = 0;
    this.pendingVictory = 0; this.deniedT = -9;
    this.stepT = 0; this.auraT = 0; this.cloudT = 0; this.lightningT = rand(3, 7);
    this.interact = null; this.interactT = 0; this.zoneId = null;
    this.zoneBannerT = 0; this.autosaveT = 15; this.zoneCheckT = 0; this.touchCdT = 0;
    this.stormRatio = 0; this.stormFull = false;
    this.buffSig = '';
    this.hammerPowerState = '';
    this.returnAfterSub = 'playing';
    this._hotbarTransformHeld = false;
    this.resetAim();
    this.attachHammerHome();

    // camera
    this.camYaw = 0; this.camPitch = 0.28; this.camDist = 8.6;
    this.camTarget = new THREE.Vector3(pl.pos.x, pl.pos.y + 1.75, pl.pos.z);
    this.camPos = new THREE.Vector3(pl.pos.x, pl.pos.y + 4.2, pl.pos.z + 8);
    this.updateCameraPosition(0, true);

    document.getElementById('slowmoTint')?.classList.remove('on');
    document.getElementById('stormTint')?.classList.remove('on');
    document.getElementById('hurtFlash')?.classList.remove('on');
    document.getElementById('healFlash')?.classList.remove('on');
    this.world.stormOverrideTarget = 0; this.world.skyDarkenTarget = 0;
    if (this.ui.floatLayer) this.ui.floatLayer.innerHTML = '';
    this.world.autoWeather = true;
  }

  resetAim() {
    this.getForward = (out) => out.set(-Math.sin(this.camYaw), 0, -Math.cos(this.camYaw));
    this.getRight = (out) => out.set(Math.cos(this.camYaw), 0, -Math.sin(this.camYaw));
  }
