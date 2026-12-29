// PHYSICIA — simulation, combat physique, IA, progression.
import {
  V, clamp, wrapAngle, angleDelta, approachAngle, mulberry32, World, Body, collide, TAU,
} from './physics.js';
import {
  WEAPONS, WEAPON_BY_ID, MONSTERS, MONSTER_BY_ID, ZONES, ZONE_BY_ID, PROP_DEFS, BONUS_DEFS, BONUS_KEYS,
  ENCHANT_DEFS, ENCHANT_KEYS, enchantCompatible, PROGRESSION, statFromEffort, maxHpFor, weightTierOf, TIERS, HANDLINGS,
} from './data.js';
import { AudioSys } from './audio.js';

export const FIXED_DT = 1 / 120;
export const GRAVITY = 1800;
export const DAMAGE_SCALE = 0.34;
export const HIT_MIN_SPEED = 130;
export const SPEED_DAMAGE_CAP = 1900;
export const PLAYER_RADIUS = 20;
export const PLAYER_LEGS = 38;
export const PLAYER_MASS = 72;
const SAVE_KEY = 'physicia_save_v1';
const SAVE_VERSION = 1;

export function defaultSave() {
  return {
    version: SAVE_VERSION,
    effort: { force: 0, speed: 0, damage: 0 },
    active: { force: PROGRESSION.force.start, speed: PROGRESSION.speed.start, damage: PROGRESSION.damage.start },
    owned: ['lame_brume'], equipped: 'lame_brume',
    enchantments: {}, unlockedEnchants: [],
    cleared: [], defeated: {}, zonesUnlocked: 1,
    eggs: {}, seenSpecial: [],
    settings: { audio: true, touchMode: 'advanced', showTouch: 'auto' },
    totals: { fights: 0, wins: 0, damage: 0, throws: 0, dashes: 0, pushes: 0, drags: 0, lifts: 0 },
  };
}
export function normalizeSave(raw) {
  const base = defaultSave();
  if (!raw || typeof raw !== 'object') return base;
  const s = { ...base, ...raw };
  s.effort = { ...base.effort, ...(raw.effort || {}) };
  s.active = { ...base.active, ...(raw.active || {}) };
  s.settings = { ...base.settings, ...(raw.settings || {}) };
  s.totals = { ...base.totals, ...(raw.totals || {}) };
  s.owned = Array.isArray(raw.owned) ? raw.owned.filter((id) => WEAPON_BY_ID[id]) : ['lame_brume'];
  if (!s.owned.includes('lame_brume')) s.owned.unshift('lame_brume');
  s.cleared = Array.isArray(raw.cleared) ? raw.cleared.filter((id) => MONSTER_BY_ID[id]) : [];
  s.defeated = raw.defeated && typeof raw.defeated === 'object' ? raw.defeated : {};
  s.unlockedEnchants = Array.isArray(raw.unlockedEnchants) ? raw.unlockedEnchants.filter((e) => ENCHANT_DEFS[e]) : [];
  s.enchantments = {};
  for (const [wid, eid] of Object.entries(raw.enchantments || {})) {
    if (WEAPON_BY_ID[wid] && ENCHANT_DEFS[eid] && enchantCompatible(WEAPON_BY_ID[wid], eid)) s.enchantments[wid] = eid;
  }
  s.eggs = raw.eggs && typeof raw.eggs === 'object' ? raw.eggs : {};
  s.seenSpecial = Array.isArray(raw.seenSpecial) ? raw.seenSpecial : [];
  // Zones débloquées dérivées des victoires (et vice-versa pour les anciennes sauvegardes)
  let unlocked = 1;
  for (let i = 0; i < ZONES.length; i++) {
    const boss = ZONES[i].encounters[3];
    if (s.cleared.includes(boss)) unlocked = Math.max(unlocked, i + 2);
    else break;
  }
  s.zonesUnlocked = clamp(Math.max(unlocked, raw.zonesUnlocked || 1), 1, ZONES.length);
  if (!WEAPON_BY_ID[s.equipped] || !s.owned.includes(s.equipped)) s.equipped = 'lame_brume';
  // Les enchantements débloqués par boss sont restaurés
  for (const z of ZONES) if (s.cleared.includes(z.encounters[3]) && !s.unlockedEnchants.includes(z.enchantId)) s.unlockedEnchants.push(z.enchantId);
  return s;
}
export function encounterUnlocked(save, monsterId) {
  const def = MONSTER_BY_ID[monsterId];
  if (!def) return false;
  const zone = ZONE_BY_ID[def.zone];
  if (zone.index >= save.zonesUnlocked && !save.cleared.includes(zone.encounters[3])) {
    if (zone.index > save.zonesUnlocked - 1) return false;
  }
  const idx = zone.encounters.indexOf(monsterId);
  return idx === 0 || save.cleared.includes(zone.encounters[idx - 1]);
}
export function nextEncounterInfo(save) {
  for (const z of ZONES) {
    if (z.index > save.zonesUnlocked - 1) break;
    for (const m of z.encounters) if (!save.cleared.includes(m)) {
      const def = MONSTER_BY_ID[m];
      return { monsterId: m, zone: z, label: `${z.name} — ${def.name}`, unlocked: encounterUnlocked(save, m) };
    }
  }
  return null;
}

export class Game {
  constructor(input, callbacks = {}) {
    this.input = input;
    this.callbacks = callbacks;
    this.audio = new AudioSys();
    this.save = this.loadSave();
    this.audio.setEnabled(!!this.save.settings.audio);
    this.state = 'menu';
    this.time = 0;           // temps de simulation de l'arène
    this.wallTime = 0;       // temps global (fond animé)
    this.uiTime = 0;         // temps non gelé par une pause
    this.world = null;
    this.bodies = [];
    this.actors = [];
    this.player = null;
    this.enemy = null;
    this.projectiles = [];
    this.orbs = [];
    this.beams = [];
    this.particles = [];
    this.floatTexts = [];
    this.rings = [];
    this.bonusPickups = [];
    this.portal = null;
    this.currentZone = null;
    this.currentMonsterDef = null;
    this.previewZone = ZONES[0];
    this.outcome = null;
    this.hitstop = 0;
    this.timeScale = 1;
    this.slowmo = 0;
    this.shake = 0;
    this.camera = { x: 0, y: -190, zoom: 1, targetX: 0, targetZoom: 1 };
    this.cameraBaseZoom = 1;
    this.screen = { w: 1280, h: 800 };
    this.cooldowns = { toastHeavy: 0, card: 0, lightning: 0, orb: 0, thrustSfx: 0, magnetTick: 0 };
    this.pendingExit = false;
    this.statsDirty = true;
    this.statGain = { force: 0, speed: 0, damage: 0 };
    this.lastAutoSave = 0;
    this.debug = { invincible: false };
  }

  loadSave() {
    try {
      const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      return normalizeSave(raw);
    } catch { return defaultSave(); }
  }
  saveNow() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.save)); } catch { /* stockage indisponible */ }
  }
  resetSave() {
    const audio = this.save.settings.audio;
    this.save = defaultSave();
    this.save.settings.audio = audio;
    this.saveNow();
    this.activeStatsChanged();
  }

  // ───────────── Statistiques, sliders et équipement ─────────────
  maxStats() {
    return {
      force: Math.floor(statFromEffort('force', this.save.effort.force)),
      speed: Math.floor(statFromEffort('speed', this.save.effort.speed)),
      damage: Math.floor(statFromEffort('damage', this.save.effort.damage)),
    };
  }
  activeStats() {
    const max = this.maxStats();
    const a = this.save.active;
    for (const k of ['force', 'speed', 'damage']) {
      a[k] = clamp(Math.round(Number(a[k]) || 0), 0, max[k]);
    }
    return { ...a };
  }
  bonusFor(actor) {
    if (!actor || !actor.isPlayer) return null;
    return actor.bonus && actor.bonusTimer > 0 ? BONUS_DEFS[actor.bonus] : null;
  }
  effectiveStats(actor = this.player) {
    const a = actor && actor.isPlayer ? (actor.active || this.activeStats()) : null;
    if (!a) return null;
    const f = actor.force ?? a.force;
    const sp = actor.speed ?? a.speed;
    const d = actor.damage ?? a.damage;
    return { force: f, speed: sp, damage: d };
  }
  /** Stats effectives du joueur, bonus temporaires inclus (multiplicateurs, pas les sliders). */
  playerEffective() {
    const a = this.activeStats();
    const bonus = this.bonusFor(this.player);
    let f = a.force, sp = a.speed, d = a.damage;
    let throwMult = 1, kbMult = 1, thrustMult = 1, dashMult = 1;
    if (bonus) {
      if (bonus.id === 'electric') { sp *= 1.18; d *= 0.85; }
      else if (bonus.id === 'fire') { d *= 1.25; sp *= 0.85; }
      else if (bonus.id === 'force') { f *= 1.25; sp *= 0.88; throwMult = 1.2; kbMult = 1.2; thrustMult = 1.2; dashMult = 1.08; }
    }
    return { force: f, speed: sp, damage: d, throwMult, kbMult, thrustMult, dashMult, bonus, base: a };
  }
  setActiveStat(key, value) {
    if (!PROGRESSION[key]) return;
    const max = this.maxStats()[key];
    this.save.active[key] = clamp(Math.round(Number(value) || 0), 0, max);
    this.activeStatsChanged();
    if (this.player) {
      this.player.active = this.activeStats();
      this.player.force = this.player.active.force;
      this.player.speed = this.player.active.speed;
      this.player.damage = this.player.active.damage;
      // Risque tactique : baisser la Force peut faire lâcher l'arme en main.
      const held = this.player.heldBody;
      if (held) {
        const req = held.weapon ? held.weapon.liftReq : (held.propDef ? held.propDef.liftReq : 0);
        const eff = this.playerEffective();
        if (eff.force < req) {
          this.dropHeld(this.player, true);
          this.toast('Arme trop lourde pour votre Force active : lâchée !', 'danger');
          this.audio.play('break_fail');
        }
      }
      // HP max dérivé : on garde le ratio courant si le maximum change.
      const oldMax = this.player.maxHp;
      const newMax = this.computePlayerMaxHp();
      if (newMax !== oldMax && oldMax > 0) {
        const ratio = this.player.hp / oldMax;
        this.player.maxHp = newMax;
        this.player.hp = clamp(Math.round(newMax * ratio), 1, newMax);
      }
    }
  }
  setAllActiveMax() {
    const max = this.maxStats();
    for (const k of ['force', 'speed', 'damage']) this.save.active[k] = max[k];
    this.activeStatsChanged();
    if (this.player) {
      this.player.active = this.activeStats();
      this.player.force = this.player.active.force; this.player.speed = this.player.active.speed; this.player.damage = this.player.active.damage;
      const oldMax = this.player.maxHp, newMax = this.computePlayerMaxHp();
      if (newMax !== oldMax) { const r = this.player.hp / oldMax; this.player.maxHp = newMax; this.player.hp = clamp(Math.round(newMax * r), 1, newMax); }
    }
  }
  activeStatsChanged() { this.statsDirty = true; if (this.callbacks.onStatsChanged) this.callbacks.onStatsChanged(); }
  computePlayerMaxHp() {
    const a = this.activeStats();
    return maxHpFor(a.force, a.speed, a.damage);
  }
  /** Crédits d'effort → stats max, avec difficulté relative et anti-farm. */
  powerIndex() {
    const m = this.maxStats();
    return 60 + m.force * 0.42 + m.speed * 0.16 + m.damage * 0.11;
  }
  relativeThreat(def) {
    return clamp(def.threat / this.powerIndex(), 0.12, 1.25);
  }
  awardEffort(key, credits, options = {}) {
    if (!(credits > 0) || credits === Infinity) return 0;
    const before = this.maxStats()[key];
    const activeBefore = this.save.active[key];
    this.save.effort[key] += credits;
    const after = this.maxStats()[key];
    if (after > activeBefore && activeBefore >= before) this.save.active[key] = after;
    if (this.player && this.player.isPlayer) {
      this.player.active = this.activeStats();
      this.player.force = this.player.active.force; this.player.speed = this.player.active.speed; this.player.damage = this.player.active.damage;
      const oldMax = this.player.maxHp, newMax = this.computePlayerMaxHp();
      if (newMax !== oldMax) {
        const diff = newMax - oldMax;
        this.player.maxHp = newMax;
        this.player.hp = clamp(this.player.hp + Math.max(0, diff), 1, newMax);
      }
      if (after > before) {
        this.statGain[key] += after - before;
        this.player.statPulse = this.player.statPulse || {};
        this.player.statPulse[key] = 1;
        if (options.pulse !== false) this.spawnRing(this.player.body.pos.x, this.player.body.pos.y, 18, 58, 0.45, PROGRESSION[key].color, 3);
      }
    }
    const p = PROGRESSION[key];
    if (after >= p.t2 && !this.save.eggs[key]) {
      this.save.eggs[key] = true;
      this.toast(`${p.label} ${after} : palier absurde atteint. Félicitations… personne ne vous croira.`, 'gold');
    } else if (before < p.t1 && after >= p.t1) {
      this.toast(`Palier symbolique : ${p.label} ${p.t1} atteint. La suite ralentit sérieusement.`, 'gold');
    }
    this.activeStatsChanged();
    return after - before;
  }
  addKillEffort(def) {
    const rel = this.relativeThreat(def);
    const kindMult = def.kind === 'boss' ? 1.15 : def.kind === 'mini' ? 1.0 : 0.9;
    const kf = 0.62, ks = 0.62, kd = 0.74;
    this.awardEffort('force', def.threat * kf * rel * kindMult, { pulse: false });
    this.awardEffort('speed', def.threat * ks * rel * kindMult, { pulse: false });
    this.awardEffort('damage', def.threat * kd * rel * kindMult, { pulse: true });
  }

  canEquipWeapon(id) {
    const w = WEAPON_BY_ID[id];
    if (!w || !this.save.owned.includes(id)) return false;
    return this.maxStats().force >= w.liftReq;
  }
  equipWeapon(id) {
    const w = WEAPON_BY_ID[id];
    if (!w || !this.save.owned.includes(id)) return { ok: false, reason: 'Arme non possédée.' };
    if (this.maxStats().force < w.liftReq) return { ok: false, reason: `Force max insuffisante : ${w.liftReq} requise.` };
    this.save.equipped = id;
    this.saveNow();
    return { ok: true };
  }
  setEnchant(weaponId, enchantId) {
    const w = WEAPON_BY_ID[weaponId];
    if (!w) return { ok: false };
    if (!enchantId) { delete this.save.enchantments[weaponId]; this.saveNow(); return { ok: true }; }
    if (!this.save.unlockedEnchants.includes(enchantId)) return { ok: false, reason: 'Enchantement non découvert.' };
    if (!enchantCompatible(w, enchantId)) return { ok: false, reason: ENCHANT_DEFS[enchantId].incompatible[w.id] || 'Incompatible avec cette arme.' };
    this.save.enchantments[weaponId] = enchantId;
    this.saveNow();
    return { ok: true };
  }
  enchantForBody(body) {
    if (!body || !body.weapon) return null;
    if (!body.userData.friendly) return null;
    const id = this.save.enchantments[body.weapon.id];
    if (id && enchantCompatible(body.weapon, id)) return id;
    return null;
  }
  markOwned(weaponId) {
    const w = WEAPON_BY_ID[weaponId];
    if (!w) return false;
    let isNew = false;
    if (!this.save.owned.includes(weaponId)) { this.save.owned.push(weaponId); isNew = true; }
    if (w.special && !this.save.seenSpecial.includes(weaponId)) { this.save.seenSpecial.push(weaponId); isNew = true; }
    if (isNew) {
      this.toast(`Nouvelle arme : ${w.name}${w.special ? ' ✦' : ''}`, w.special ? 'gold' : 'info');
      this.audio.play('pickup');
    }
    return isNew;
  }
  toast(text, tone = 'info', duration = 2600) {
    if (this.callbacks.onToast) this.callbacks.onToast(text, tone, duration);
  }
  announce(text) { this.toast(text, 'info', 2200); }
  // Ces deux méthodes sont remplacées par les modules de rendu / effets (voir plus bas).
  spawnParticle() {}
  spawnFloatText() {}
  spawnRing() {}
  spawnBeam() {}
}
