import * as THREE from '../vendor/three.module.min.js';
import { clamp, fmtTime, bearingOf, angleDiff, TAU } from './utils.js';
import { VILLAGE, ASGARD, BOSS_ARENA, CAMPS, CRYSTALS, RUINS, TELEPORT_DESTINATIONS, SKILLS, MAX_RANK, WORLD_RADIUS } from './config.js';
import { surfaceHeight } from './world.js';

const $ = sel => document.querySelector(sel);
const $$ = sel => [...document.querySelectorAll(sel)];
const _v = new THREE.Vector3(), _p = new THREE.Vector3(), _dir = new THREE.Vector3(), _v2 = new THREE.Vector3();
const PX_PER_RAD = 168;
const CARD = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SO', 270: 'O', 315: 'NO' };
const WEATHER_LABEL = {
  clear: ['☀', 'CIEL DÉGAGÉ'], cloudy: ['☁', 'NUAGEUX'], storm: ['ϟ', 'ORAGE'], dusk: ['☼', 'CRÉPUSCULE'],
};

export class UI {
  constructor(game) {
    this.game = game;
    this.el = {};
    for (const id of [
      'hud', 'vignette', 'flash', 'slowmo', 'weatherIcon', 'weatherText', 'clock', 'compass', 'compassStrip', 'compassTarget',
      'bossbar', 'bossFill', 'bossTrack', 'bossPhase', 'minimap', 'mmZone', 'mmDist', 'qTag', 'qTitle', 'qDesc', 'qObjText', 'qObjDist',
      'qProg', 'qHint', 'vitals', 'level', 'hpText', 'hpFill', 'enText', 'enFill', 'hoText', 'hoFill', 'xpText', 'xpFill',
      'awakenRow', 'awText', 'awFill', 'foodCount', 'stateBox', 'ptsBox', 'combatInd', 'banner', 'bannerTitle', 'bannerSub',
      'subtitle', 'toast', 'dmgLayer', 'objMarker', 'objDist', 'prompt', 'promptText', 'startScreen', 'deathScreen', 'victoryScreen',
      'btnStart', 'btnContinue', 'btnRevive', 'btnKeepPlaying', 'btnResume', 'btnPauseSkills', 'btnPauseMap', 'btnSave', 'btnMute2',
      'btnRestart', 'btnSkills', 'btnMap', 'btnTeleport', 'btnPauseTeleport', 'btnMapTeleport', 'btnSound', 'btnPause', 'ultBtn', 'ultBtn2', 'ptsDot', 'dialogue', 'dPortrait', 'dSpeaker',
      'dText', 'dStep', 'panelSkills', 'panelMap', 'panelTeleport', 'panelPause', 'skillCols', 'skillPts', 'teleportList', 'teleportEnergy', 'chargeFill', 'bigmap', 'recLevel', 'recHonor',
      'recCrystals', 'recCamps', 'recTime', 'overchargeFill', 'throwFill', 'camSens', 'camSensVal', 'aimMarker', 'aimLabel',
    ]) this.el[id] = document.getElementById(id);
    this.mmCtx = this.el.minimap.getContext('2d');
    this.bigCtx = this.el.bigmap.getContext('2d');
    this.dialogue = null;
    this.bannerT = 0; this.subtitleT = 0; this.toastT = 0; this.cache = {}; this.dmgCount = 0;
    this.lastWeather = ''; this.mmFrame = 0; this.obj = { x: 0, y: 0, z: 0, dist: 0, has: false };
    this.buildCompass();
    this.bind();
    this.renderSkills();
  }

  /* ------------------------------ binding ----------------------------- */
  bind() {
    const g = this.game;
    const click = (id, fn) => { const e = this.el[id]; if (e) e.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); g.audio.ui(); fn(ev); }); };
    click('btnStart', () => g.start(false));
    click('btnContinue', () => g.start(true));
    click('btnRevive', () => g.revive());
    click('btnKeepPlaying', () => g.closeVictory());
    click('btnResume', () => g.resume());
    click('btnPauseSkills', () => g.openPanel('skills'));
    click('btnPauseMap', () => g.openPanel('map'));
    click('btnSave', () => { g.save(true); });
    click('btnMute2', () => g.toggleMute());
    click('btnRestart', () => g.restart());
    click('btnSkills', () => g.openPanel('skills'));
    click('btnMap', () => g.openPanel('map'));
    click('btnTeleport', () => g.openPanel('teleport'));
    click('btnPauseTeleport', () => g.openPanel('teleport'));
    click('btnMapTeleport', () => g.openPanel('teleport'));
    click('btnSound', () => g.toggleMute());
    click('btnPause', () => g.togglePause());
    $$('[data-close]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); g.audio.ui(); g.closePanels(); }));
    for (const id of ['panelSkills', 'panelMap', 'panelTeleport', 'panelPause']) {
      const ov = this.el[id];
      ov.addEventListener('pointerdown', e => { if (e.target === ov) g.closePanels(); });
    }
    if (this.el.teleportList) {
      this.el.teleportList.addEventListener('click', e => {
        const b = e.target.closest('[data-teleport-id]'); if (!b || b.disabled) return;
        g.audio.ui(); g.teleportToDestination(b.dataset.teleportId);
      });
    }
    if (this.el.camSens) {
      const sync = () => {
        const v = g.setSensitivity(this.el.camSens.value);
        if (this.el.camSensVal) this.el.camSensVal.textContent = `${v.toFixed(2)}×`;
      };
      this.el.camSens.addEventListener('input', () => { sync(); g.audio.ui(); });
      this.el.camSens.addEventListener('change', sync);
    }
    this.el.dialogue.addEventListener('click', () => g.advanceDialogue());
    this.el.skillCols.addEventListener('click', e => {
      const b = e.target.closest('[data-skill-up]'); if (!b || b.disabled) return;
      const [cat, id] = b.dataset.skillUp.split('.'); g.upgradeSkill(cat, id);
    });
    addEventListener('keydown', e => {
      if (e.code === 'Escape' || e.code === 'KeyM' || e.code === 'KeyP') return; // handled (and prevented) by Input
    }, true);
    // stop HUD buttons from stealing focus / triggering canvas click
    this.el.hud.addEventListener('contextmenu', e => e.preventDefault());
  }

  syncSettings() {
    const s = (this.game.settings && this.game.settings.sens) || 1;
    if (this.el.camSens) this.el.camSens.value = String(s);
    if (this.el.camSensVal) this.el.camSensVal.textContent = `${Number(s).toFixed(2)}×`;
  }

  buildCompass() {
    const strip = this.el.compassStrip; let html = '';
    for (let a = -360; a <= 720; a += 15) {
      const deg = ((a % 360) + 360) % 360;
      const px = (a * Math.PI / 180 * PX_PER_RAD).toFixed(1);
      if (deg % 45 === 0) {
        const cls = 'cmark card' + (deg === 0 ? ' north' : '');
        html += `<span class="${cls}" style="left:${px}px">${CARD[deg]}</span>`;
      } else html += `<span class="cmark tick" style="left:${px}px"></span>`;
    }
    strip.innerHTML = html;
  }

  /* ---------------------------- tiny feedback ------------------------- */
  toast(msg, kind = '') {
    const t = this.el.toast; t.textContent = msg; t.className = 'toast on ' + kind; this.toastT = 2.6;
  }
  say(text, dur = 3.4) { const s = this.el.subtitle; s.textContent = text; s.classList.add('on'); this.subtitleT = dur; }
  banner(title, sub = '', kind = '', dur = 3.2) {
    const b = this.el.banner; this.el.bannerTitle.textContent = title; this.el.bannerSub.textContent = sub || '';
    b.className = 'banner on ' + kind; this.bannerT = dur;
  }
  flash(a) { this.el.flash.style.opacity = String(a); }
  indigne(on) {
    document.body.classList.toggle('indigne', !!on);
    this.el.vitals.classList.toggle('unworthy', !!on);
  }
  setPrompt(text) {
    const p = this.el.prompt;
    document.body.classList.toggle('can-interact', !!text);
    if (!text) { p.classList.remove('on'); return; }
    if (this.cache.prompt !== text) { this.el.promptText.textContent = text; this.cache.prompt = text; }
    p.classList.add('on');
  }
  setTargetInfo(o) {
    this.obj = o;
    if (!o || !o.has) { this.el.objMarker.style.opacity = '0'; this.el.compassTarget.style.display = 'none'; return; }
  }

  /* ----------------------------- dialogue ----------------------------- */
  get dialogueOpen() { return !!this.dialogue; }
  openDialogue({ speaker, glyph = 'ᛟ', lines, onEnd }) {
    this.dialogue = { speaker, glyph, lines: lines.slice(), idx: 0, onEnd };
    this.el.dSpeaker.textContent = speaker.toUpperCase();
    this.el.dPortrait.textContent = glyph;
    this.showDialogueLine();
    this.el.dialogue.classList.add('on');
  }
  showDialogueLine() {
    const d = this.dialogue;
    this.el.dText.textContent = d.lines[d.idx];
    this.el.dStep.textContent = `${d.idx + 1} / ${d.lines.length}`;
  }
  advanceDialogue() {
    const d = this.dialogue; if (!d) return;
    this.game.audio.ui();
    d.idx++;
    if (d.idx >= d.lines.length) { this.closeDialogue(); if (d.onEnd) d.onEnd(); }
    else this.showDialogueLine();
  }
  closeDialogue() { this.dialogue = null; this.el.dialogue.classList.remove('on'); }

  /* ------------------------- damage numbers --------------------------- */
  dmg(pos, text, cls = '') { this.damageNumber(pos, text, cls); }
  damageNumber(pos, text, cls = '') {
    const g = this.game, cam = g.camera;
    cam.getWorldDirection(_dir);
    _v.set(pos.x, pos.y, pos.z);
    if (_v2.copy(_v).sub(cam.position).dot(_dir) < 0.3) return;
    _p.copy(_v).project(cam);
    if (_p.x < -1.15 || _p.x > 1.15 || _p.y < -1.15 || _p.y > 1.15) return;
    const x = (_p.x * 0.5 + 0.5) * innerWidth + (Math.random() - 0.5) * 26;
    const y = (-_p.y * 0.5 + 0.5) * innerHeight + (Math.random() - 0.5) * 10;
    const el = document.createElement('div');
    el.className = 'dmg ' + cls; el.textContent = text;
    el.style.left = x.toFixed(1) + 'px'; el.style.top = y.toFixed(1) + 'px';
    this.el.dmgLayer.appendChild(el);
    this.dmgCount++;
    if (this.dmgCount > 46) { const first = this.el.dmgLayer.firstElementChild; if (first) first.remove(); this.dmgCount--; }
    setTimeout(() => { el.remove(); this.dmgCount = Math.max(0, this.dmgCount - 1); }, 1080);
  }

  /* ------------------------------ boss -------------------------------- */
  showBoss() { this.el.bossbar.classList.add('on'); this.el.bossTrack.classList.remove('dim'); }
  hideBoss() { this.el.bossbar.classList.remove('on'); }

  /* ----------------------------- screens ------------------------------ */
  hideStart() { this.el.startScreen.classList.remove('on'); document.body.classList.add('playing'); }
  showStart(hasSave) { this.el.startScreen.classList.add('on'); this.el.btnContinue.classList.toggle('hidden', !hasSave); document.body.classList.remove('playing'); }
  showDeath() { this.el.deathScreen.classList.add('on'); }
  hideDeath() { this.el.deathScreen.classList.remove('on'); }
  showVictory(stats) {
    this.el.recLevel.textContent = stats.level; this.el.recHonor.textContent = stats.honor;
    this.el.recCrystals.textContent = stats.crystals; this.el.recCamps.textContent = stats.camps; this.el.recTime.textContent = stats.time;
    this.el.victoryScreen.classList.add('on');
  }
  hideVictory() { this.el.victoryScreen.classList.remove('on'); }

  /* ----------------------------- panels ------------------------------- */
  openPanelEl(id) {
    this.el.panelSkills.classList.toggle('open', id === 'skills');
    this.el.panelMap.classList.toggle('open', id === 'map');
    this.el.panelTeleport.classList.toggle('open', id === 'teleport');
    this.el.panelPause.classList.toggle('open', id === 'pause');
    if (id === 'skills') this.renderSkills();
    if (id === 'map') this.drawBigMap();
    if (id === 'teleport') this.renderTeleport();
    if (id === 'pause') this.syncSettings();
  }
  closePanels() { this.openPanelEl(null); }

  renderTeleport() {
    const g = this.game, p = g.player, list = this.el.teleportList;
    if (!list || !p) return;
    if (this.el.teleportEnergy) this.el.teleportEnergy.textContent = `${Math.ceil(p.energy)} / ${p.maxEnergy}`;
    const sections = [
      { title: 'Lieux majeurs', kinds: ['village', 'asgard', 'boss'], icon: '✦' },
      { title: 'Ruines oubliées', kinds: ['ruins'], icon: 'ᛟ' },
      { title: 'Campements de pillards', kinds: ['camp'], icon: '⚑' },
      { title: 'Cristaux de l’orage', kinds: ['crystal'], icon: '◆' },
    ];
    let html = '';
    for (const sec of sections) {
      const items = TELEPORT_DESTINATIONS.filter(d => sec.kinds.includes(d.kind));
      if (!items.length) continue;
      html += `<section class="tp-group"><h3><span>${sec.icon}</span>${sec.title}</h3><div class="tp-grid">`;
      for (const d of items) {
        const cost = Math.ceil(g.teleportCost(d));
        const blocker = g.teleportBlocker(d);
        let state = '';
        if (d.kind === 'crystal') state = g.litCrystals.has(d.id) ? '<em class="tp-state on">Rallumé</em>' : '<em class="tp-state">Éteint</em>';
        else if (d.kind === 'camp') state = g.clearedCamps.has(d.id) ? '<em class="tp-state on">Libéré</em>' : '<em class="tp-state">Pillards</em>';
        else if (d.kind === 'boss') state = g.phase === 'victory' ? '<em class="tp-state on">Sköll vaincu</em>' : (g.canAwakenBoss() ? '<em class="tp-state warn">Sköll</em>' : '<em class="tp-state warn">Scellé</em>');
        else if (d.kind === 'asgard') state = '<em class="tp-state on">Bifröst</em>';
        html += `<button type="button" class="dest-card${blocker ? ' locked' : ''}" data-teleport-id="${d.id}" ${blocker ? 'disabled' : ''} aria-label="Voyager vers ${d.name}${blocker ? ' — ' + blocker : ''}">
          <span class="dest-ico">${d.icon}</span>
          <span class="dest-main">
            <span class="dest-head"><strong>${d.name}</strong>${state}</span>
            <span class="dest-desc">${d.desc}</span>
            <span class="dest-foot"><span class="dest-cost">⚡ ${cost} énergie</span>${blocker ? `<span class="dest-block">${blocker}</span>` : '<span class="dest-go">Se téléporter</span>'}</span>
          </span>
        </button>`;
      }
      html += '</div></section>';
    }
    list.innerHTML = html;
  }

  renderSkills() {
    const g = this.game; if (!g.skills) return;
    this.el.skillPts.textContent = g.skillPoints;
    let html = '';
    for (const key of Object.keys(SKILLS)) {
      const cat = SKILLS[key];
      html += `<div class="skill-col"><h3><span>${cat.icon}</span>${cat.name}</h3><p>${cat.desc}</p>`;
      for (const it of cat.items) {
        const rank = g.skillRank(key, it.id), maxed = rank >= MAX_RANK, can = !maxed && g.skillPoints > 0;
        let pips = ''; for (let i = 0; i < MAX_RANK; i++) pips += `<i class="${i < rank ? 'on' : ''}"></i>`;
        html += `<div class="skill-row">
          <div class="skill-ico">${it.icon}</div>
          <div class="skill-info"><strong>${it.name}</strong><p>${it.desc}</p><div class="pips">${pips}</div></div>
          <button class="skill-up ${maxed ? 'max' : ''}" data-skill-up="${key}.${it.id}" ${can ? '' : 'disabled'} title="${maxed ? 'Rang maximal' : 'Améliorer (1 point)'}">${maxed ? 'MAX' : '+1'}</button>
        </div>`;
      }
      html += '</div>';
    }
    this.el.skillCols.innerHTML = html;
  }

  /* --------------------------- cooldown chip -------------------------- */
  setCool(name, ratio, num, active, locked) {
    const key = 'cool_' + name;
    if (this.cache[key] !== ratio) {
      this.cache[key] = ratio;
      for (const el of $$(`[data-cool="${name}"]`)) el.style.height = ((1 - clamp(ratio, 0, 1)) * 100).toFixed(1) + '%';
      for (const el of $$(`[data-cd="${name}"]`)) { el.classList.toggle('active', !!active); el.classList.toggle('locked', !!locked); }
    }
    const k2 = 'num_' + name;
    if (this.cache[k2] !== num) {
      this.cache[k2] = num;
      for (const el of $$(`[data-cdnum="${name}"]`)) el.textContent = num;
    }
  }

  /* ------------------------------ update ------------------------------ */
  update(dt) {
    const g = this.game, p = g.player; if (!g.started || !p) return;
    const e = this.el;
    // timers
    if (this.bannerT > 0) { this.bannerT -= dt; if (this.bannerT <= 0) e.banner.classList.remove('on'); }
    if (this.subtitleT > 0) { this.subtitleT -= dt; if (this.subtitleT <= 0) e.subtitle.classList.remove('on'); }
    if (this.toastT > 0) { this.toastT -= dt; if (this.toastT <= 0) e.toast.classList.remove('on'); }
    // flash & vignette
    e.flash.style.opacity = String(clamp((g.weather.flash || 0) * 0.3, 0, 0.6));
    const hitV = clamp(g.hurtFlash || 0, 0, 1);
    e.vignette.style.opacity = hitV > 0.01 ? String(hitV) : '';
    e.vignette.classList.toggle('low', p.hp / p.maxHp < 0.28 && p.alive);
    e.slowmo.classList.toggle('on', p.slowT > 0);

    // clock & weather
    const hourStr = fmtTime(g.hour);
    if (this.cache.hour !== hourStr) { this.cache.hour = hourStr; e.clock.textContent = hourStr; }
    const w = g.weatherState || 'clear';
    if (this.cache.weather !== w) {
      this.cache.weather = w; e.weatherIcon.textContent = WEATHER_LABEL[w][0]; e.weatherText.textContent = WEATHER_LABEL[w][1];
      e.weatherIcon.style.color = w === 'storm' ? '#ffe6b0' : w === 'dusk' ? '#ffb277' : w === 'clear' ? '#ffd98e' : '#8fe6ff';
    }

    // bars
    const hpR = clamp(p.hp / p.maxHp, 0, 1), hpPx = Math.ceil(hpR * 100);
    if (this.cache.hp !== hpPx) { this.cache.hp = hpPx; e.hpFill.style.width = (hpR * 100).toFixed(1) + '%'; e.hpText.textContent = `${Math.ceil(p.hp)} / ${p.maxHp}`; e.vitals.classList.toggle('danger', hpR < 0.28); }
    const en = Math.ceil(p.energy);
    if (this.cache.en !== en) { this.cache.en = en; e.enFill.style.width = clamp(p.energy / p.maxEnergy, 0, 1) * 100 + '%'; e.enText.textContent = `${en} / ${p.maxEnergy}`; }
    const ho = Math.round(p.honor);
    if (this.cache.ho !== ho) { this.cache.ho = ho; e.hoFill.style.width = clamp(ho, 0, 100) + '%'; e.hoText.textContent = `${ho} %`; }
    const xpR = Math.round(clamp(g.xp / g.xpNext, 0, 1) * 100);
    if (this.cache.xp !== g.xp + '/' + g.level) { this.cache.xp = g.xp + '/' + g.level; e.xpFill.style.width = xpR + '%'; e.xpText.textContent = `${Math.floor(g.xp)} / ${g.xpNext}`; e.level.textContent = String(g.level).padStart(2, '0'); }
    const aw = Math.round(p.awakening);
    if (this.cache.aw !== aw) {
      this.cache.aw = aw; e.awFill.style.width = clamp(aw, 0, 100) + '%'; e.awText.textContent = aw + '%';
      e.awakenRow.classList.toggle('full', aw >= 100);
      e.ultBtn.classList.toggle('ready', aw >= 100 && p.ultT <= 0);
      if (this.el.ultBtn2) this.el.ultBtn2.classList.toggle('ready', aw >= 100 && p.ultT <= 0);
    }
    if (this.cache.food !== g.food) { this.cache.food = g.food; e.foodCount.textContent = g.food; }
    if (this.cache.pts !== g.skillPoints) {
      this.cache.pts = g.skillPoints; e.ptsBox.classList.toggle('zero', g.skillPoints <= 0);
      e.ptsBox.innerHTML = `✦ <b>${g.skillPoints}</b> pt`; e.ptsDot.classList.toggle('hidden', g.skillPoints <= 0);
    }
    const state = p.overchargeCharging ? `Surcharge ${Math.round(p.overchargeP * 100)}%` : p.charging ? `Éveil ${Math.round(p.chargeP * 100)}%` : p.throwAiming ? `Mjölnir ${Math.round(p.throwCharge * 100)}%` : p.transformed ? `Éveil ${Math.round(p.transformPow * 100)}% · ${Math.ceil(p.transformT)}s` : p.overchargeT > 0 ? `Surcharge ${Math.ceil(p.overchargeT)}s` : p.slowT > 0 ? 'Temps ralenti' : p.flying ? 'Vol' : p.unworthy ? 'Indigne' : '';
    if (this.cache.state !== state) { this.cache.state = state; e.stateBox.textContent = state; }
    const bossOn = !!(g.bossFightActive && g.boss && !g.boss.dead);
    e.combatInd.classList.toggle('on', g.inCombat > 0 && !bossOn);
    document.body.classList.toggle('boss-fight', bossOn);

    // cooldowns
    for (const name of ['bolt', 'sky', 'slam', 'overcharge', 'slow', 'teleport']) {
      const cd = p.cd[name], max = p.cdMax(name);
      const ratio = max > 0 ? clamp(1 - cd / max, 0, 1) : 1;
      const num = cd > 0.04 ? (cd < 1 ? cd.toFixed(1) : String(Math.ceil(cd))) : '';
      const active = (name === 'overcharge' && (p.overchargeT > 0 || p.overchargeCharging)) || (name === 'slow' && p.slowT > 0);
      this.setCool(name, ratio, num, active, p.unworthy && (name === 'bolt' || name === 'sky' || name === 'overcharge' || name === 'slow'));
    }
    const thThrow = p.hammer.state === 'flying' || p.hammer.state === 'returning' || p.hammer.state === 'ground';
    this.setCool('throw', 1, '', thThrow, p.unworthy);
    if (this.cache.throwOut !== thThrow) {
      this.cache.throwOut = thThrow;
      const ab = document.querySelector('.actionbar .ability[data-action="throw"]');
      if (ab) {
        const lbl = ab.querySelector('small'), ico = ab.querySelector('.ico');
        if (lbl) lbl.textContent = thThrow ? 'RAPPEL' : 'LANCER';
        if (ico) ico.textContent = thThrow ? '↩' : '↗';
        ab.classList.toggle('recall-mode', thThrow);
      }
      for (const tb of $$('.touch-ui [data-action="throw"]')) {
        const lbl = tb.querySelector('.tlabel');
        if (lbl) lbl.textContent = thThrow ? 'RAPPEL' : 'LANCER';
        tb.classList.toggle('recall-mode', thThrow);
      }
    }
    const throwPct = p.throwAiming ? Math.round(p.throwCharge * 100) : 0;
    if (this.el.throwFill) this.el.throwFill.style.height = (p.throwAiming ? p.throwCharge * 100 : 0).toFixed(0) + '%';
    for (const e of $$('[data-touch-charge="throw"]')) e.style.height = (!thThrow && p.throwAiming ? p.throwCharge * 100 : 0).toFixed(0) + '%';
    for (const b of $$('[data-action="throw"]')) {
      b.classList.toggle('aiming', !thThrow && !!p.throwAiming);
      if (b.classList.contains('tbtn') && !b.dataset.baseTitle) b.dataset.baseTitle = b.title || '';
    }
    if (this.cache.throwCharging !== throwPct) {
      this.cache.throwCharging = throwPct;
      const tb = document.querySelector('.touch-ui [data-action="throw"]');
      if (tb) tb.setAttribute('aria-label', thThrow ? 'Rappeler Mjölnir' : p.throwAiming ? `Viser Mjölnir, charge ${throwPct}%` : 'Maintenir pour viser et charger Mjölnir');
    }
    // charge / transform / overcharge
    if (this.el.chargeFill) this.el.chargeFill.style.height = (p.charging ? p.chargeP * 100 : 0).toFixed(0) + '%';
    if (this.el.overchargeFill) this.el.overchargeFill.style.height = (p.overchargeCharging ? p.overchargeP * 100 : 0).toFixed(0) + '%';
    for (const e of $$('[data-touch-charge="overcharge"]')) e.style.height = (p.overchargeCharging ? p.overchargeP * 100 : 0).toFixed(0) + '%';
    for (const e of $$('[data-touch-charge="transform"]')) e.style.height = (p.charging ? p.chargeP * 100 : 0).toFixed(0) + '%';
    for (const b of $$('[data-action="overcharge"]')) b.classList.toggle('casting', !!p.overchargeCharging);
    for (const b of $$('[data-action="transform"]')) { b.classList.toggle('active', p.transformed); b.classList.toggle('casting', !!p.charging); }
    const slowmoRatio = p.ultT > 0 ? 1 - p.ultT / (5 + p.skillRank('foudre', 'ultimate')) : clamp(p.awakening / 100, 0, 1);
    this.setCool('ult', slowmoRatio, '', p.ultT > 0, p.awakening < 100 || p.unworthy);

    // boss
    if (g.boss && g.bossFightActive) {
      const b = g.boss, r = clamp(b.hp / b.maxHp, 0, 1);
      const rp = Math.round(r * 1000);
      if (this.cache.boss !== rp) {
        this.cache.boss = rp; e.bossFill.style.width = (r * 100).toFixed(1) + '%';
        e.bossTrack.classList.toggle('dim', b.phase === 2);
        e.bossPhase.textContent = b.phase === 2 ? 'PHASE II · EMBRASÉ' : 'PHASE I';
      }
    }

    // quest display sync
    if (this.cache.questStamp !== g.questStamp) { this.cache.questStamp = g.questStamp; this.syncQuest(); }
    e.qObjDist.textContent = g.questDistanceText || '';

    // compass & markers & minimap
    this.updateCompass();
    this.updateMarker();
    this.updateAim();
    this.mmFrame++;
    if (this.mmFrame % 2 === 0) this.drawMinimap();
  }

  syncQuest() {
    const g = this.game, q = g.getQuestView(), e = this.el;
    e.qTag.textContent = q.tag; e.qTag.classList.toggle('epilogue', q.tag === 'ÉPILOGUE');
    e.qTitle.textContent = q.title; e.qDesc.textContent = q.desc;
    e.qObjText.textContent = q.obj; e.qProg.style.width = Math.round(clamp(q.prog, 0, 1) * 100) + '%';
    e.qHint.textContent = q.hint || '';
    if (this.cache.qTagToast !== q.title) { /* no-op: banner handled by game */ }
  }

  /* --------------------------- compass & marker ----------------------- */
  updateCompass() {
    const g = this.game, p = g.player, e = this.el;
    let heading = ((-p.camYaw) % TAU + TAU) % TAU;
    e.compassStrip.style.transform = `translateX(${(-heading * PX_PER_RAD).toFixed(1)}px)`;
    const o = this.obj;
    if (o && o.has) {
      const tb = ((bearingOf(o.x - p.x, o.z - p.z) % TAU) + TAU) % TAU;
      const rel = ((tb - heading + Math.PI * 3) % TAU) - Math.PI;
      const cl = clamp(rel, -1.35, 1.35);
      e.compassTarget.style.display = 'block';
      e.compassTarget.style.left = `calc(50% + ${(cl * PX_PER_RAD).toFixed(1)}px)`;
      e.compassTarget.style.opacity = Math.abs(rel) > 1.35 ? '.5' : '1';
    } else e.compassTarget.style.display = 'none';
  }
  updateMarker() {
    const g = this.game, p = g.player, e = this.el, o = this.obj;
    if (!o || !o.has || g.over) { e.objMarker.style.opacity = '0'; return; }
    const cam = g.camera;
    cam.updateMatrixWorld();
    _v.set(o.x, o.y, o.z);
    _v2.copy(_v).applyMatrix4(cam.matrixWorldInverse);
    let sx, sy, edge = false;
    if (_v2.z < -0.5) {
      _p.copy(_v).project(cam);
      sx = (_p.x * 0.5 + 0.5) * innerWidth; sy = (-_p.y * 0.5 + 0.5) * innerHeight;
      const mx = innerWidth * 0.44, my = innerHeight * 0.4;
      if (sx < innerWidth * 0.5 - mx) { sx = innerWidth * 0.5 - mx; edge = true; }
      if (sx > innerWidth * 0.5 + mx) { sx = innerWidth * 0.5 + mx; edge = true; }
      if (sy < innerHeight * 0.5 - my) { sy = innerHeight * 0.5 - my; edge = true; }
      if (sy > innerHeight * 0.5 + my) { sy = innerHeight * 0.5 + my; edge = true; }
    } else {
      edge = true;
      sx = innerWidth * 0.5 + (_v2.x >= 0 ? 1 : -1) * innerWidth * 0.33;
      sy = innerHeight * 0.7;
    }
    e.objMarker.style.opacity = '1';
    e.objMarker.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) translate(-50%,-50%)`;
    e.objMarker.classList.toggle('edge', edge);
    const dTex = `${Math.round(o.dist)} m`;
    if (this.cache.objDist !== dTex) { this.cache.objDist = dTex; e.objDist.textContent = dTex; }
  }

  updateAim() {
    const g = this.game, p = g.player, e = this.el;
    if (!e.aimMarker) return;
    const canAim = g.started && !g.over && !g.panel && !g.deathShown && !this.dialogueOpen && p.alive && !p.unworthy && p.hammer.state === 'held' && p.throwAiming;
    if (!canAim) { e.aimMarker.style.opacity = '0'; return; }
    const cam = g.camera; cam.updateMatrixWorld();
    let wx, wy, wz, locked = false;
    if (p.aimTarget && !p.aimTarget.dead) {
      const t = p.aimTarget; locked = true;
      wx = t.x; wy = t.y + (t.isBoss ? 3.5 : 2.1); wz = t.z;
    } else {
      const cf = p.camForward;
      wx = p.x + cf.x * 13; wz = p.z + cf.z * 13; wy = surfaceHeight(wx, wz) + 0.15;
    }
    _v.set(wx, wy, wz);
    _v2.copy(_v).applyMatrix4(cam.matrixWorldInverse);
    if (_v2.z > -0.5) { e.aimMarker.style.opacity = '0'; return; }
    _p.copy(_v).project(cam);
    const sx = (_p.x * 0.5 + 0.5) * innerWidth, sy = (-_p.y * 0.5 + 0.5) * innerHeight;
    if (sx < -48 || sx > innerWidth + 48 || sy < -48 || sy > innerHeight + 48) { e.aimMarker.style.opacity = '0'; return; }
    e.aimMarker.style.opacity = '1';
    e.aimMarker.classList.toggle('free', !locked);
    e.aimMarker.style.setProperty('--charge', p.throwCharge.toFixed(2));
    e.aimMarker.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) translate(-50%,-50%)`;
    const pct = Math.round(p.throwCharge * 100);
    const label = (locked ? 'MJÖLNIR · CIBLE' : 'VISÉE · LANCER') + ` · ${pct}%`;
    if (this.cache.aimLabel !== label) { this.cache.aimLabel = label; if (e.aimLabel) e.aimLabel.textContent = label; }
  }

  /* ------------------------------ minimap ----------------------------- */
  drawMinimap() {
    const g = this.game, ctx = this.mmCtx, S = 168, p = g.player, w = g.world;
    ctx.clearRect(0, 0, S, S);
    ctx.drawImage(w.mapCanvas, 0, 0, S, S);
    ctx.fillStyle = 'rgba(6,12,15,0.18)'; ctx.fillRect(0, 0, S, S);
    const toMap = (x, z) => w.worldToMap(x, z, S);
    const viewR = 70;
    const drawDot = (x, z, color, r, shape = 'dot', pulse = 1) => {
      if (Math.hypot(x - p.x, z - p.z) > viewR) return;
      const [mx, my] = toMap(x, z);
      ctx.fillStyle = color; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 1;
      if (shape === 'diamond') {
        const rr = r * pulse; ctx.beginPath(); ctx.moveTo(mx, my - rr); ctx.lineTo(mx + rr, my); ctx.lineTo(mx, my + rr); ctx.lineTo(mx - rr, my); ctx.closePath(); ctx.fill(); ctx.stroke();
      } else if (shape === 'flag') {
        ctx.fillRect(mx - 1, my - r, 2, r * 1.6); ctx.beginPath(); ctx.moveTo(mx + 1, my - r); ctx.lineTo(mx + r * 1.5, my - r * 0.45); ctx.lineTo(mx + 1, my + 1); ctx.closePath(); ctx.fill();
      } else if (shape === 'skull') {
        ctx.beginPath(); ctx.arc(mx, my, r * pulse, 0, TAU); ctx.fill(); ctx.stroke();
      } else { ctx.beginPath(); ctx.arc(mx, my, r, 0, TAU); ctx.fill(); ctx.stroke(); }
    };
    // landmarks (always visible)
    for (const r of RUINS) drawDot(r.x, r.z, '#b9b6a6', 2.4, 'rect');
    drawDot(VILLAGE.x, VILLAGE.z, '#e6c07b', 5, 'dot');
    drawDot(VILLAGE.x, VILLAGE.z, '#fff3d6', 2, 'dot');
    drawDot(ASGARD.x, ASGARD.z, '#f6e0b0', 4.2, 'diamond');
    for (const c of CRYSTALS) drawDot(c.x, c.z, g.litCrystals.has(c.id) ? '#f6e0b0' : '#8fe6ff', 3.4, 'diamond');
    CAMPS.forEach((c, i) => {
      const done = g.clearedCamps.has(c.id);
      drawDot(c.x, c.z, done ? '#76868a' : '#ff7a5c', 4, 'flag');
      if (!done && g.campAlert[i] > 0) { const [mx, my] = toMap(c.x, c.z); ctx.strokeStyle = 'rgba(255,120,90,.8)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(mx, my, 6 + (performance.now() / 120 % 6), 0, TAU); ctx.stroke(); }
    });
    drawDot(BOSS_ARENA.x, BOSS_ARENA.z, g.phase === 'victory' ? '#76868a' : '#ff9a4a', 4.4, 'skull', g.phase === 'victory' ? 1 : 1 + Math.sin(performance.now() / 300) * 0.12);
    // enemies in range
    const alerted = [];
    for (const en of g.enemies) {
      if (en.dead) continue;
      const d = Math.hypot(en.x - p.x, en.z - p.z); if (d > viewR || !en.aggro) continue;
      const [mx, my] = toMap(en.x, en.z); ctx.fillStyle = '#ff6a52'; ctx.beginPath(); ctx.arc(mx, my, 2.1, 0, TAU); ctx.fill();
    }
    if (g.boss && g.bossFightActive && !g.boss.dead) { const [mx, my] = toMap(g.boss.x, g.boss.z); ctx.fillStyle = '#ff8a4a'; ctx.beginPath(); ctx.arc(mx, my, 3.2, 0, TAU); ctx.fill(); }
    // objective pulse
    const o = this.obj;
    if (o && o.has) {
      const [mx, my] = toMap(o.x, o.z);
      const pulse = 5 + Math.sin(performance.now() / 220) * 2;
      ctx.strokeStyle = 'rgba(255,230,170,.9)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(mx, my, pulse + 2, 0, TAU); ctx.stroke();
      ctx.fillStyle = '#ffe9b5'; ctx.beginPath(); ctx.arc(mx, my, 2.2, 0, TAU); ctx.fill();
    }
    // player arrow
    const [px, py] = toMap(p.x, p.z);
    const ang = Math.atan2(Math.sin(p.yaw), -Math.cos(p.yaw));
    ctx.save(); ctx.translate(px, py); ctx.rotate(ang);
    ctx.fillStyle = 'rgba(127,216,138,.22)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 16, -Math.PI / 2 - 0.55, -Math.PI / 2 + 0.55); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#9cf0a8'; ctx.strokeStyle = '#0b1712'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(0, -5.6); ctx.lineTo(4, 4.4); ctx.lineTo(0, 2.4); ctx.lineTo(-4, 4.4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    // compass ring
    ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 1; ctx.strokeRect(0.5, 0.5, S - 1, S - 1);
  }

  drawBigMap() {
    const g = this.game, ctx = this.bigCtx, S = 760, w = g.world, p = g.player;
    ctx.clearRect(0, 0, S, S);
    ctx.drawImage(w.mapCanvas, 0, 0, S, S);
    ctx.fillStyle = 'rgba(6,12,15,0.15)'; ctx.fillRect(0, 0, S, S);
    const toMap = (x, z) => w.worldToMap(x, z, S);
    ctx.textAlign = 'center'; ctx.font = '600 14px Georgia, serif';
    const label = (text, x, z, color, dy = -14) => {
      const [mx, my] = toMap(x, z);
      ctx.font = '700 10px system-ui, sans-serif'; ctx.fillStyle = 'rgba(5,10,12,.72)';
      const tw = ctx.measureText(text.toUpperCase()).width + 12; ctx.beginPath(); ctx.roundRect(mx - tw / 2, my + dy - 11, tw, 17, 6); ctx.fill();
      ctx.fillStyle = color; ctx.fillText(text.toUpperCase(), mx, my + dy + 1);
      ctx.font = '600 14px Georgia, serif';
    };
    const mark = (x, z, color, r, shape = 'dot') => {
      const [mx, my] = toMap(x, z); ctx.fillStyle = color; ctx.strokeStyle = 'rgba(0,0,0,.65)'; ctx.lineWidth = 2;
      ctx.beginPath();
      if (shape === 'diamond') { ctx.moveTo(mx, my - r); ctx.lineTo(mx + r, my); ctx.lineTo(mx, my + r); ctx.lineTo(mx - r, my); ctx.closePath(); }
      else ctx.arc(mx, my, r, 0, TAU);
      ctx.fill(); ctx.stroke();
    };
    // roads names
    for (const r of RUINS) { mark(r.x, r.z, '#c9c6b5', 6, 'diamond'); label(r.name, r.x, r.z, '#e2dfd0'); }
    mark(VILLAGE.x, VILLAGE.z, '#e6c07b', 11); mark(VILLAGE.x, VILLAGE.z, '#fff3d6', 4); label(VILLAGE.name, VILLAGE.x, VILLAGE.z + 2, '#ffe9bd', -20);
    mark(ASGARD.x, ASGARD.z, '#f0cf88', 9, 'diamond'); label('Asgard · Bifröst', ASGARD.x, ASGARD.z, '#ffe8b4', -18);
    for (const c of CRYSTALS) {
      const lit = g.litCrystals.has(c.id); mark(c.x, c.z, lit ? '#ffe6b0' : '#8fe6ff', 8, 'diamond');
      label(c.name, c.x, c.z, lit ? '#ffe9b8' : '#c8f3ff');
    }
    CAMPS.forEach((c, i) => {
      const done = g.clearedCamps.has(c.id); mark(c.x, c.z, done ? '#7d8b8e' : '#ff7a5c', 9);
      label(c.name + (done ? ' · libéré' : ' · pillards'), c.x, c.z, done ? '#aab6b8' : '#ffc1b0');
    });
    mark(BOSS_ARENA.x, BOSS_ARENA.z, g.phase === 'victory' ? '#7d8b8e' : '#ff9a4a', 12);
    label('Col du Crâne · Sköll', BOSS_ARENA.x, BOSS_ARENA.z, '#ffd0a8', -20);
    // player
    const [px, py] = toMap(p.x, p.z);
    ctx.save(); ctx.translate(px, py); ctx.rotate(Math.atan2(Math.sin(p.yaw), -Math.cos(p.yaw)));
    ctx.fillStyle = '#9cf0a8'; ctx.strokeStyle = '#08140e'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(9, 10); ctx.lineTo(0, 5); ctx.lineTo(-9, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    // frame & north
    ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 2; ctx.strokeRect(1, 1, S - 2, S - 2);
    ctx.fillStyle = '#ffe9b8'; ctx.font = '700 16px Georgia, serif'; ctx.fillText('N', S - 26, 30);
    ctx.beginPath(); ctx.moveTo(S - 26, 38); ctx.lineTo(S - 32, 50); ctx.lineTo(S - 20, 50); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(8,13,15,.7)'; ctx.fillRect(14, S - 40, 220, 26);
    ctx.fillStyle = '#c7d1d2'; ctx.font = '600 11px system-ui, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('VALLÉE DE VANAHEIM · TERRES DE MIDGARD', 22, S - 23); ctx.textAlign = 'center';
  }
}
