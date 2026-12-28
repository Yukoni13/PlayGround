// PHYSICIA — point d'entrée : boucle de jeu, interface, HUD, menus, sauvegarde.
import { Game, FIXED_DT, nextEncounterInfo, encounterUnlocked } from './game.js';
import { Input } from './input.js';
import { Renderer } from './render.js';
import { drawWeaponPreview } from './render-draw.js';
import {
  WEAPONS, WEAPON_BY_ID, MONSTERS, MONSTER_BY_ID, ZONES, ZONE_BY_ID,
  TIERS, TIER_KEYS, RARITY, PROGRESSION, BONUS_DEFS, BONUS_KEYS,
  ENCHANT_DEFS, ENCHANT_KEYS, enchantCompatible, extremeTitle, SPECIAL_NAMES,
} from './data.js';
// Modules qui étendent Game.prototype (effets, arène, joueur, armes, IA, dangers, boucle).
import './arena.js';
import './player.js';
import './weapons.js';
import './hold.js';
import './ai.js';
import './hazards.js';
import './combat.js';

// ─────────────────────────── Utilitaires ───────────────────────────
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function fmt(n) {
  const v = Number(n) || 0;
  if (Math.abs(v) >= 100000) return `${(v / 1000).toFixed(0)}k`;
  return Math.round(v).toLocaleString('fr-FR');
}
function fmtTime(sec) {
  const s = Math.max(0, Number(sec) || 0);
  const m = Math.floor(s / 60);
  const r = s - m * 60;
  return `${m}:${r.toFixed(1).padStart(4, '0')}`;
}
function kg(n) {
  const v = Number(n) || 0;
  return `${v >= 100 ? Math.round(v) : v} kg`;
}

// Petites écritures DOM avec cache pour éviter les mises à jour inutiles.
function show(el, on) { if (el) el.classList.toggle('hidden', !on); }
function setText(el, v) {
  if (!el) return;
  const s = String(v);
  if (el.__txt !== s) { el.__txt = s; el.textContent = s; }
}
function setHTML(el, v) {
  if (!el) return;
  const s = String(v);
  if (el.__html !== s) { el.__html = s; el.innerHTML = s; }
}
function setWidth(el, pct) {
  if (!el) return;
  const v = `${clamp(pct, 0, 100).toFixed(1)}%`;
  if (el.__w !== v) { el.__w = v; el.style.width = v; }
}
function setColor(el, color) {
  if (!el) return;
  if (el.__col !== color) { el.__col = color; el.style.color = color; }
}
function setBorder(el, color) {
  if (!el) return;
  if (el.__bc !== color) { el.__bc = color; el.style.borderColor = color; }
}
function setVar(el, name, value) {
  if (!el) return;
  const key = `__v_${name}`;
  if (el[key] !== value) { el[key] = value; el.style.setProperty(name, value); }
}
function setClass(el, cls, on) {
  if (!el) return;
  if (el.classList.contains(cls) !== !!on) el.classList.toggle(cls, !!on);
}

const ICON_FOR_KIND = { normal: '⚔', mini: '★', boss: '♛' };
const SCREEN_SELECTORS = {
  menu: '#screen-menu', campaign: '#screen-campaign', arsenal: '#screen-arsenal',
  codex: '#screen-codex', settings: '#screen-settings',
};

const RESULT_TIPS = [
  'Une arme lourde ne s’arrête pas net : anticipez sa trajectoire plutôt que de forcer le couple.',
  'Frappez les barils de poudre à distance et laissez l’explosion travailler pour vous.',
  'Le dash offre quelques instants d’invulnérabilité : traversez les coups plutôt que de reculer.',
  'Une garde à zéro déséquilibre le monstre et peut lui faire lâcher son arme.',
  'Les objets du décor sont des armes : soulevez, poussez, traînez, lancez.',
  'La Force décide de ce que vous pouvez soulever ; la Vitesse de la cadence ; les Dégâts de la sanction.',
  'L’arme du monstre reste au sol après sa chute : récupérez-la avant de franchir le portail.',
  'Les bonus temporaires réapparaissent : un bonus de Force aide à soulever les armes les plus lourdes.',
  'En mode tactile simplifié, la visée et les frappes sont assistées ; en avancé, le stick droit vise librement.',
];

// ─────────────────────────── État de l'interface ───────────────────────────
const ui = {
  screen: 'menu', prevScreen: 'menu',
  outcomeOpen: false,
  lastComboCount: 0,
  cycles: 0, cycleTime: 0, menuZoneIdx: 0,
  arsenalFilter: 'all', selectedWeapon: 'lame_brume',
  codexTab: 'monsters',
  chipsKey: '',
  chip1: null, chip2: null,
  resetArmed: false, resetTimer: 0,
  chipsTick: 0,
};

let game = null;
let input = null;
let renderer = null;
const canvas = document.getElementById('game-canvas');

// ─────────────────────────── Toasts ───────────────────────────
function showToast(text, tone = 'info', duration = 2600) {
  const box = $('#toasts');
  if (!box) return;
  const el = document.createElement('div');
  el.className = `toast${tone && tone !== 'info' ? ` ${tone}` : ''}`;
  el.textContent = String(text);
  box.appendChild(el);
  while (box.children.length > 4) box.removeChild(box.firstElementChild);
  const ms = clamp(Number(duration) || 2600, 900, 6000);
  window.setTimeout(() => {
    el.classList.add('out');
    window.setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 340);
  }, ms);
}

// ─────────────────────────── Navigation entre écrans ───────────────────────────
function updateSoundUi() {
  const on = !!game.save.settings.audio;
  const snd = $('#hud-sound');
  if (snd) {
    snd.classList.toggle('is-off', !on);
    snd.title = on ? 'Son activé — cliquer pour couper' : 'Son désactivé — cliquer pour activer';
    snd.setAttribute('aria-pressed', String(on));
  }
  const ps = $('#btn-pause-sound'); if (ps) ps.textContent = `Son : ${on ? 'activé' : 'désactivé'}`;
  const sa = $('#set-audio'); if (sa) sa.checked = on;
}

function updateTouchUi() {
  const simplified = game.save.settings.touchMode === 'simplified';
  document.body.classList.toggle('simplified', simplified);
  const pt = $('#btn-pause-touch'); if (pt) pt.textContent = `Tactile : ${simplified ? 'simplifié' : 'avancé'}`;
  const st = $('#set-touch-mode'); if (st) st.value = simplified ? 'simplified' : 'advanced';
  const ss = $('#set-show-touch'); if (ss) ss.value = game.save.settings.showTouch || 'auto';
}

function updateTouchVisibility() {
  const active = game.state === 'arena' && !game.paused && !ui.outcomeOpen;
  const mode = game.save.settings.showTouch || 'auto';
  const showTouch = active && (mode === 'always' || (mode === 'auto' && input.mode === 'touch'));
  const tc = $('#touch-controls');
  if (tc) {
    tc.classList.toggle('show', showTouch);
    tc.setAttribute('aria-hidden', showTouch ? 'false' : 'true');
  }
  document.body.classList.toggle('touch-on', showTouch);
}

function updateStaticFromSave() {
  updateSoundUi();
  updateTouchUi();
  updateTouchVisibility();
}

function showScreen(name) {
  if (!SCREEN_SELECTORS[name]) name = 'menu';
  if (name === 'settings' && ui.screen !== 'settings') ui.prevScreen = ui.screen || 'menu';
  ui.screen = name;
  for (const [key, sel] of Object.entries(SCREEN_SELECTORS)) {
    const el = $(sel);
    if (el) el.classList.toggle('hidden', key !== name);
  }
  // Les menus sont au-dessus de l'arène : on masque HUD et contrôles tactiles.
  show($('#hud'), false);
  show($('#overlay-pause'), false);
  if (input) input.reset();
  updateTouchVisibility();
  if (name === 'menu') { renderMenu(); return; }
  if (name === 'campaign') { renderCampaign(); return; }
  if (name === 'arsenal') { renderArsenal(); return; }
  if (name === 'codex') { renderCodex(); return; }
  if (name === 'settings') { renderSettings(); }
}

// ─────────────────────────── Menu ───────────────────────────
function renderMenu() {
  const save = game.save;
  const next = nextEncounterInfo(save);
  const nextEl = $('#menu-next');
  if (nextEl) {
    if (next) {
      const def = MONSTER_BY_ID[next.monsterId];
      nextEl.innerHTML = `<span>${esc(next.zone.tag)}</span> · ${esc(next.zone.name)} — ${esc(def.name)}`;
    } else {
      nextEl.innerHTML = `<span>Expédition accomplie</span> · tous les chapitres sont vaincus`;
    }
  }
  const sum = $('#menu-save-summary');
  if (sum) {
    sum.textContent = `${save.cleared.length}/${MONSTERS.length} monstres vaincus · ${save.owned.length}/${WEAPONS.length} armes · ${save.totals.wins || 0} victoires · ${save.unlockedEnchants.length}/${ENCHANT_KEYS.length} enchantements`;
  }
  const zi = next ? next.zone.index : Math.min(ZONES.length - 1, save.zonesUnlocked - 1);
  ui.menuZoneIdx = zi;
  ui.cycleTime = 0;
  if (game.state !== 'arena') game.previewZone = ZONES[zi];
}

// ─────────────────────────── Campagne ───────────────────────────
function renderCampaign() {
  const save = game.save;
  const next = nextEncounterInfo(save);

  // Carte « prochaine expédition »
  const nextBox = $('#campaign-next');
  if (nextBox) {
    if (next) {
      const def = MONSTER_BY_ID[next.monsterId];
      const zone = next.zone;
      const rel = game.relativeThreat(def);
      const integ = def.integrated && def.integrated.length
        ? `<span class="badge gold">${def.integrated.length} arme${def.integrated.length > 1 ? 's' : ''} intégrée${def.integrated.length > 1 ? 's' : ''}</span>` : '';
      nextBox.innerHTML = `
        <div class="next-card" style="--zc:${zone.accent}66">
          <div class="nc-tag">${esc(zone.tag)} · ${esc(zone.name)}</div>
          <h3>${esc(def.name)}</h3>
          <div class="nc-title">${esc(def.title)} · ${esc(def.kindLabel)}</div>
          <p class="nc-desc">${esc(zone.desc)}</p>
          <div class="nc-meta">
            <span class="badge kind-${def.kind}">${esc(def.kindLabel)}</span>
            <span class="badge">${esc(def.weapon.name)} · ${kg(def.weapon.mass)}</span>
            <span class="badge">${Math.round(def.hp)} PV</span>
            <span class="badge">Menace ${Math.round(rel * 100)} %</span>
            ${integ}
          </div>
          <div class="nc-actions">
            <button class="btn btn-primary" type="button" data-monster="${def.id}">Lancer l’affrontement</button>
            <span class="nc-done">Prochaine rencontre</span>
          </div>
        </div>`;
    } else {
      const lastBoss = ZONES[ZONES.length - 1].encounters[3];
      nextBox.innerHTML = `
        <div class="next-card" style="--zc:#8fe3b066">
          <div class="nc-tag">Expédition accomplie</div>
          <h3>Tous les chapitres sont vaincus</h3>
          <div class="nc-title">La boucle est bouclée — le colisée se souviendra de vous.</div>
          <p class="nc-desc">Rejouez n’importe quelle rencontre depuis la carte pour farmer l’effort, tester les 25 armes et les 5 enchantements, ou affrontez de nouveau le Dragon Souverain.</p>
          <div class="nc-actions">
            <button class="btn btn-primary" type="button" data-monster="${lastBoss}">Rejouer le Dragon Souverain</button>
            <span class="nc-done">Libre arbitre</span>
          </div>
        </div>`;
    }
  }

  // Carte des chapitres
  const zonesBox = $('#campaign-zones');
  if (zonesBox) {
    zonesBox.innerHTML = ZONES.map((z, i) => {
      const zoneOpen = i < save.zonesUnlocked || save.cleared.includes(z.encounters[3]);
      const clearedCount = z.encounters.filter((id) => save.cleared.includes(id)).length;
      const nodes = z.encounters.map((mid) => {
        const def = MONSTER_BY_ID[mid];
        const unlocked = encounterUnlocked(save, mid);
        const isCleared = save.cleared.includes(mid);
        const isCurrent = !!(next && next.monsterId === mid);
        const glyph = ICON_FOR_KIND[def.kind] || '⚔';
        const defeated = save.defeated[mid] || 0;
        const cls = [
          'enc-node', `k-${def.kind}`,
          isCleared ? 'is-cleared' : '', isCurrent ? 'is-current' : '', unlocked ? '' : 'is-locked',
        ].filter(Boolean).join(' ');
        const state = isCleared ? `Vaincu${defeated > 1 ? ` ×${defeated}` : ''}` : isCurrent ? 'Suivant' : unlocked ? 'Prêt' : 'Verrouillé';
        return `<button class="${cls}" type="button" data-monster="${mid}" ${unlocked ? '' : 'disabled'} title="${esc(def.name)} — ${esc(def.title)}">
          <span class="enc-top"><span class="enc-glyph">${glyph}</span><span class="enc-state">${state}</span></span>
          <span class="enc-name">${esc(unlocked || isCleared ? def.name : '???')}</span>
          <span class="enc-sub">${unlocked ? `${esc(def.weapon.name)} · ${Math.round(def.hp)} PV` : 'Vainquez la rencontre précédente'}</span>
        </button>`;
      }).join('');
      return `<article class="zone-card${zoneOpen ? '' : ' is-locked'}" style="--zcol:${z.accent}">
        <div class="zone-head">
          <div class="zone-num">${i + 1}</div>
          <div class="zone-head-main">
            <small>${esc(z.tag)}${zoneOpen ? '' : ' · Verrouillé'}</small>
            <h3>${esc(z.name)}</h3>
            <p>${esc(z.desc)}</p>
          </div>
          <div class="zone-progress"><b>${clearedCount}/4</b>vaincus</div>
        </div>
        <div class="encounters">${nodes}</div>
      </article>`;
    }).join('');
  }

  if (next) game.previewZone = next.zone;
  else if (game.state !== 'arena') game.previewZone = ZONES[Math.min(ZONES.length - 1, save.zonesUnlocked - 1)];

  renderCampaignSheet();
}

function renderCampaignSheet() {
  const sheet = $('#campaign-sheet');
  if (!sheet) return;
  const save = game.save;
  const max = game.maxStats();
  const active = game.activeStats();
  const maxHp = game.computePlayerMaxHp();
  const rows = ['force', 'speed', 'damage'].map((key) => {
    const p = PROGRESSION[key];
    const m = Math.max(1, max[key]);
    const a = active[key];
    const pct = (a / m) * 100;
    const effort = save.effort[key] || 0;
    const effPct = Math.min(100, (effort / p.e1) * 100);
    const title = extremeTitle(key, max[key]) || `Prochain palier : ${fmt(p.t1)}`;
    return `<div class="stat-row" style="--scol:${p.color}" data-key="${key}">
      <div class="stat-head">
        <span class="stat-name">${p.icon} ${esc(p.label)}</span>
        <span class="stat-vals"><b data-role="active">${a}</b> / <span data-role="max">${max[key]}</span> max</span>
      </div>
      <input type="range" min="0" max="${m}" step="1" value="${a}" data-role="slider" aria-label="${esc(p.label)} active" style="--pct:${pct}%">
      <div class="effort-line"><span>Effort ${fmt(effort)}</span><span data-role="palier">${esc(title)}</span></div>
      <div class="effort-bar"><div data-role="effortbar" style="width:${effPct}%"></div></div>
    </div>`;
  }).join('');

  sheet.innerHTML = `
    <h3>Combattant</h3>
    <div class="sheet-sub">L’effort gagné en combat devient un capital de stats à répartir.</div>
    <div class="sheet-vitals">
      <div class="vital"><small>PV max</small><b data-role="maxhp">${maxHp}</b></div>
      <div class="vital"><small>Victoires</small><b>${save.totals.wins || 0} / ${save.totals.fights || 0}</b></div>
      <div class="vital"><small>Armes</small><b>${save.owned.length} / ${WEAPONS.length}</b></div>
      <div class="vital"><small>Enchantements</small><b>${save.unlockedEnchants.length} / ${ENCHANT_KEYS.length}</b></div>
    </div>
    ${rows}
    <div class="sheet-actions">
      <button class="btn btn-ghost btn-sm" type="button" data-sheet="max">Tout au maximum</button>
    </div>
    <p class="sheet-note">Les stats max progressent avec l’effort ; les sliders répartissent ce capital sans le perdre. Baisser la Force en pleine arène peut faire lâcher une arme trop lourde. Après les paliers symboliques (500 Force, 300 Vitesse, 1000 Dégâts), la courbe ralentit fortement vers les paliers extrêmes.</p>
  `;
}

/** Met à jour les valeurs de la fiche sans reconstruire les sliders (drag en cours). */
function syncCampaignSheet() {
  const sheet = $('#campaign-sheet');
  if (!sheet) return;
  const max = game.maxStats();
  const active = game.activeStats();
  for (const key of ['force', 'speed', 'damage']) {
    const row = $(`.stat-row[data-key="${key}"]`, sheet);
    if (!row) continue;
    const m = Math.max(1, max[key]);
    const a = active[key];
    const slider = $('input[type="range"]', row);
    if (slider) {
      if (slider.max !== String(m)) slider.max = String(m);
      if (Number(slider.value) !== a) slider.value = String(a);
      slider.style.setProperty('--pct', `${(a / m) * 100}%`);
    }
    const actEl = $('[data-role="active"]', row); if (actEl) actEl.textContent = String(a);
    const maxEl = $('[data-role="max"]', row); if (maxEl) maxEl.textContent = String(max[key]);
    const p = PROGRESSION[key];
    const effort = game.save.effort[key] || 0;
    const palier = $('[data-role="palier"]', row);
    if (palier) palier.textContent = extremeTitle(key, max[key]) || `Prochain palier : ${fmt(p.t1)}`;
    const bar = $('[data-role="effortbar"]', row);
    if (bar) bar.style.width = `${Math.min(100, (effort / p.e1) * 100)}%`;
  }
  const hpEl = $('[data-role="maxhp"]', sheet);
  if (hpEl) hpEl.textContent = String(game.computePlayerMaxHp());
}

function bindCampaign() {
  const screen = $('#screen-campaign');
  if (!screen) return;
  screen.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-monster]');
    if (btn && !btn.disabled) { startEncounter(btn.dataset.monster); return; }
    const maxBtn = e.target.closest('[data-sheet="max"]');
    if (maxBtn) {
      game.setAllActiveMax();
      renderCampaignSheet();
      showToast('Force, Vitesse et Dégâts réglés au maximum acquis.', 'success', 1800);
    }
  });
  screen.addEventListener('input', (e) => {
    const slider = e.target.closest('input[type="range"][data-role="slider"]');
    if (!slider) return;
    const row = slider.closest('.stat-row');
    const key = row && row.dataset.key;
    if (!key) return;
    slider.style.setProperty('--pct', `${(Number(slider.value) / Math.max(1, Number(slider.max))) * 100}%`);
    game.setActiveStat(key, slider.value);
    syncCampaignSheet();
  });
  screen.addEventListener('change', (e) => {
    const slider = e.target.closest('input[type="range"][data-role="slider"]');
    if (slider) syncCampaignSheet();
  });
  screen.addEventListener('focusout', (e) => {
    if (e.target.closest && e.target.closest('input[type="range"][data-role="slider"]')) {
      window.setTimeout(() => { if (ui.screen === 'campaign') syncCampaignSheet(); }, 0);
    }
  });
}

// ─────────────────────────── Arsenal ───────────────────────────
function weaponOriginLabel(w) {
  if (w.rarity === 'special') return `Arme spéciale · ${SPECIAL_NAMES[w.id] || w.specialName || 'Butin de chapitre'}`;
  const owners = MONSTERS.filter((m) => m.weaponId === w.id || (m.integrated || []).some((i) => i.weaponId === w.id));
  if (!owners.length) return 'Arme de monstre';
  return owners.map((m) => `${m.name} (${m.kindLabel})`).join(', ');
}

function filteredWeapons() {
  const save = game.save;
  const f = ui.arsenalFilter;
  return WEAPONS.filter((w) => {
    if (f === 'all') return true;
    if (f === 'owned') return save.owned.includes(w.id);
    if (f === 'special') return w.rarity === 'special';
    if (TIER_KEYS.includes(f)) return w.tier === f;
    return true;
  });
}

function renderArsenal() {
  const save = game.save;
  if (!WEAPON_BY_ID[ui.selectedWeapon]) ui.selectedWeapon = save.equipped || 'lame_brume';

  // Filtres
  const filtersEl = $('#arsenal-filters');
  const filters = [
    ['all', 'Toutes'], ['owned', 'Possédées'], ['special', 'Spéciales'],
    ...TIER_KEYS.map((k) => [k, TIERS[k].short]),
  ];
  if (filtersEl) {
    filtersEl.innerHTML = filters.map(([id, label]) =>
      `<button class="chip${ui.arsenalFilter === id ? ' is-active' : ''}" type="button" role="tab" aria-selected="${ui.arsenalFilter === id}" data-filter="${id}">${esc(label)}</button>`
    ).join('');
  }

  const list = filteredWeapons();
  const countEl = $('#arsenal-count');
  if (countEl) countEl.textContent = `${list.length} / ${WEAPONS.length} armes affichées · ${save.owned.length} possédées · Force max ${game.maxStats().force}`;

  // Grille
  const grid = $('#arsenal-list');
  if (grid) {
    grid.innerHTML = list.map((w) => {
      const owned = save.owned.includes(w.id);
      const equipped = save.equipped === w.id;
      const ench = save.enchantments[w.id];
      const tier = TIERS[w.tier];
      const flags = [
        owned ? '<span class="mini-flag owned">Possédée</span>' : '<span class="mini-flag">Verrouillée</span>',
        equipped ? '<span class="mini-flag equipped">Équipée</span>' : '',
        w.rarity === 'special' ? '<span class="mini-flag special">Spéciale</span>' : '',
        ench && ENCHANT_DEFS[ench] ? `<span class="mini-flag ench">${esc(ENCHANT_DEFS[ench].name)}</span>` : '',
      ].filter(Boolean).join('');
      return `<button class="weapon-card${ui.selectedWeapon === w.id ? ' is-selected' : ''}${owned ? '' : ' is-locked'}" type="button" data-weapon="${w.id}" style="--tcol:${tier.color}">
        <div class="wc-top">
          <span class="wc-tier">${esc(tier.short)}</span>
          <span class="wc-tier" style="color:${w.rarity === 'special' ? '#6fe7ff' : 'var(--muted)'}">${esc(w.handlingLabel)}</span>
        </div>
        <div class="wc-name">${esc(w.name)}</div>
        <div class="wc-meta">
          <span><b>${kg(w.mass)}</b></span>
          <span>Force <b>${fmt(w.liftReq)}</b></span>
          <span>Coef <b>${w.coeff}</b></span>
        </div>
        <div class="wc-flags">${flags}</div>
      </button>`;
    }).join('') || '<p class="muted">Aucune arme dans ce filtre.</p>';
  }

  renderWeaponDetail();
}

function renderWeaponDetail() {
  const detail = $('#weapon-detail');
  if (!detail) return;
  const save = game.save;
  const w = WEAPON_BY_ID[ui.selectedWeapon];
  if (!w) { detail.innerHTML = ''; return; }
  const owned = save.owned.includes(w.id);
  const equipped = save.equipped === w.id;
  const enchId = save.enchantments[w.id] || '';
  const enchDef = enchId ? ENCHANT_DEFS[enchId] : null;
  const tier = TIERS[w.tier];
  const maxForce = game.maxStats().force;
  const canLift = maxForce >= w.liftReq;
  const rarity = w.rarity === 'special' ? RARITY.special : RARITY.normal;
  const owners = MONSTERS.filter((m) => m.weaponId === w.id || (m.integrated || []).some((i) => i.weaponId === w.id));

  let reqCls = 'ok';
  let reqText = `Soulevable : Force max ${maxForce} ≥ ${fmt(w.liftReq)} requise.`;
  if (!owned) {
    reqCls = 'bad';
    const src = owners.length ? owners.map((m) => m.name).join(', ') : 'la zone de son chapitre';
    reqText = `Arme non possédée. Elle tombe au sol après avoir vaincu : ${src}. Récupérez-la avec E / Prendre pour l’ajouter à l’arsenal.`;
  } else if (!canLift) {
    reqCls = 'bad';
    reqText = `Force max insuffisante : ${maxForce} / ${fmt(w.liftReq)} requise pour la soulever.`;
  }

  const enchantOptions = [`<option value="">Aucun enchantement</option>`].concat(ENCHANT_KEYS.map((eid) => {
    const ed = ENCHANT_DEFS[eid];
    const unlocked = save.unlockedEnchants.includes(eid);
    const compat = enchantCompatible(w, eid);
    const selected = enchId === eid;
    const label = `${unlocked ? '' : '🔒 '}${ed.name}${unlocked ? '' : ' (verrouillé)'}${compat ? '' : ' — incompatible'}`;
    return `<option value="${eid}"${selected ? ' selected' : ''}${(!unlocked || !compat) ? ' disabled' : ''}>${esc(label)}</option>`;
  })).join('');

  let enchNote;
  if (enchDef) enchNote = `${enchDef.desc}${enchantCompatible(w, enchId) ? '' : ' (Incompatible avec cette arme.)'}`;
  else if (!save.unlockedEnchants.length) enchNote = 'Aucun enchantement découvert. Vainquez le boss de chaque chapitre pour en débloquer.';
  else enchNote = `${save.unlockedEnchants.length}/${ENCHANT_KEYS.length} enchantement(s) découvert(s). Choisissez-en un compatible avec cette arme.`;

  let equipLabel = 'Équiper';
  let equipDisabled = '';
  if (!owned) { equipLabel = 'Non possédée'; equipDisabled = 'disabled'; }
  else if (!canLift) { equipLabel = `Force ${fmt(w.liftReq)} requise`; equipDisabled = 'disabled'; }
  else if (equipped) { equipLabel = 'Équipée'; equipDisabled = 'disabled'; }

  const flags = [
    `<span class="badge" style="color:${tier.color};border-color:${tier.color}66">${esc(tier.label)} · ${esc(tier.short)}</span>`,
    `<span class="badge">${esc(w.handlingLabel)}</span>`,
    w.rarity === 'special' ? '<span class="badge gold">Arme spéciale</span>' : '',
    owned ? '<span class="badge owned">Possédée</span>' : '<span class="badge locked">Verrouillée</span>',
    enchDef ? `<span class="badge" style="color:${enchDef.color};border-color:${enchDef.color}66">${esc(enchDef.name)}</span>` : '',
  ].filter(Boolean).join('');

  detail.innerHTML = `
    <div class="wd-preview">
      <canvas id="wd-preview-canvas" aria-label="Aperçu de ${esc(w.name)}"></canvas>
      <span class="wd-kind">${esc(rarity.label)} · ${esc(w.id.replace(/_/g, ' '))}</span>
      <span class="wd-mass" style="--tcol:${tier.color}">${kg(w.mass)}</span>
    </div>
    <div class="wd-head">
      <h3>${esc(w.name)}</h3>
    </div>
    <div class="wd-tags">${flags}</div>
    <p class="wd-lore">${esc(w.lore)}</p>
    ${w.specialRule ? `<div class="wd-special"><b>${esc(w.specialName || 'Spécial')}</b>${esc(w.specialRule)}</div>` : ''}
    <div class="wd-stats">
      <div class="wd-stat"><small>Masse</small><b>${kg(w.mass)}</b></div>
      <div class="wd-stat"><small>Palier</small><b>${esc(tier.short)}</b></div>
      <div class="wd-stat"><small>Longueur</small><b>${w.length} cm</b></div>
      <div class="wd-stat"><small>Largeur</small><b>${w.width} cm</b></div>
      <div class="wd-stat"><small>Coefficient</small><b>${w.coeff}</b></div>
      <div class="wd-stat"><small>Inertie</small><b>${fmt(w.inertia)}</b></div>
      <div class="wd-stat"><small>Force requise</small><b>${fmt(w.liftReq)}</b></div>
      <div class="wd-stat"><small>Poussée / Traînée</small><b>${fmt(w.pushReq)} / ${fmt(w.dragReq)}</b></div>
    </div>
    <div class="wd-requirement ${reqCls}">${esc(reqText)}</div>
    <button id="btn-equip" class="btn ${equipped ? 'btn-ghost' : 'btn-primary'} btn-wide" type="button" ${equipDisabled}>${esc(equipLabel)}</button>
    <div class="wd-enchant">
      <label for="enchant-select">Enchantement</label>
      <select id="enchant-select" class="select" ${owned ? '' : 'disabled'}>${enchantOptions}</select>
      <p>${esc(enchNote)}</p>
    </div>
    <p class="wd-source">Origine : ${esc(weaponOriginLabel(w))}${w.special ? ` · ${esc(SPECIAL_NAMES[w.id] || '')}` : ''}</p>
  `;

  const cv = $('#wd-preview-canvas');
  if (cv) {
    try { drawWeaponPreview(cv, w); } catch (err) { console.error(err); }
  }
}

function bindArsenal() {
  const screen = $('#screen-arsenal');
  if (!screen) return;
  screen.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-filter]');
    if (chip) { ui.arsenalFilter = chip.dataset.filter; renderArsenal(); return; }
    const card = e.target.closest('[data-weapon]');
    if (card) {
      ui.selectedWeapon = card.dataset.weapon;
      renderArsenal();
      if (window.matchMedia('(max-width: 900px)').matches) {
        const detail = $('#weapon-detail');
        if (detail) detail.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }
    const equipBtn = e.target.closest('#btn-equip');
    if (equipBtn && !equipBtn.disabled) {
      const res = game.equipWeapon(ui.selectedWeapon);
      if (res && res.ok) {
        const w = WEAPON_BY_ID[ui.selectedWeapon];
        if (w) showToast(`Arme équipée : ${w.name}`, 'success', 1800);
        game.saveNow();
        renderArsenal();
      } else {
        showToast((res && res.reason) || 'Impossible d’équiper cette arme.', 'danger', 2200);
      }
    }
  });
  screen.addEventListener('change', (e) => {
    const sel = e.target.closest('#enchant-select');
    if (!sel) return;
    const res = game.setEnchant(ui.selectedWeapon, sel.value || null);
    if (res && res.ok) {
      const w = WEAPON_BY_ID[ui.selectedWeapon];
      if (sel.value && ENCHANT_DEFS[sel.value] && w) showToast(`${w.name} : enchantement ${ENCHANT_DEFS[sel.value].name}.`, 'success', 2000);
      else if (w) showToast(`${w.name} : enchantement retiré.`, 'info', 1600);
      game.saveNow();
    } else {
      showToast((res && res.reason) || 'Enchantement incompatible.', 'danger', 2200);
    }
    renderArsenal();
  });
}

// ─────────────────────────── Codex ───────────────────────────
function codexMonstersHtml() {
  const save = game.save;
  const ordered = ZONES.flatMap((z) => z.encounters.map((id) => MONSTER_BY_ID[id])).filter(Boolean);
  return `<div class="codex-grid">${ordered.map((m) => {
    const zone = ZONE_BY_ID[m.zone];
    const beaten = save.cleared.includes(m.id);
    const defeated = save.defeated[m.id] || 0;
    const integ = (m.integrated || []).length
      ? `<br>Armes intégrées : <b>${m.integrated.map((i) => esc(i.weapon.name)).join(', ')}</b>` : '';
    return `<article class="codex-card${beaten ? '' : ' locked-preview'}">
      <div class="cc-head">
        <span class="badge kind-${m.kind}">${esc(m.kindLabel)}</span>
        <span class="badge ${beaten ? 'owned' : 'locked'}">${beaten ? `Vaincu${defeated > 1 ? ` ×${defeated}` : ''}` : 'Non vaincu'}</span>
      </div>
      <h4>${esc(m.name)}</h4>
      <div class="cc-title">${esc(zone.tag)} · ${esc(zone.name)} — ${esc(m.title)}</div>
      <div class="cc-stats">
        <span class="cc-stat">PV <b>${Math.round(m.hp)}</b></span>
        <span class="cc-stat">Masse <b>${kg(m.mass)}</b></span>
        <span class="cc-stat">Force <b>${m.force}</b></span>
        <span class="cc-stat">Vitesse <b>${m.speed}</b></span>
        <span class="cc-stat">Agressivité <b>${m.aggression}</b></span>
        <span class="cc-stat">Menace <b>${m.threat}</b></span>
        <span class="cc-stat">Échelle <b>×${m.size}</b></span>
      </div>
      <p class="cc-lore">${esc(m.lore)}</p>
      <div class="cc-weapon">Arme : <b>${esc(m.weapon.name)}</b> (${kg(m.weapon.mass)}${m.weapon.special ? ', spéciale' : ''})${integ}</div>
    </article>`;
  }).join('')}</div>`;
}

function codexEnchantsHtml() {
  const save = game.save;
  const ench = ENCHANT_KEYS.map((eid) => {
    const e = ENCHANT_DEFS[eid];
    const unlocked = save.unlockedEnchants.includes(eid);
    const z = ZONES.find((zz) => zz.enchantId === eid);
    const inc = Object.keys(e.incompatible || {}).map((wid) => (WEAPON_BY_ID[wid] ? WEAPON_BY_ID[wid].name : wid));
    return `<article class="codex-card enchant-card${unlocked ? '' : ' is-locked'}" style="--ecol:${e.color}">
      <div class="cc-head">
        <span class="badge ${unlocked ? 'owned' : 'locked'}">${unlocked ? 'Débloqué' : 'Verrouillé'}</span>
        ${z ? `<span class="badge">${esc(z.tag)}</span>` : ''}
      </div>
      <h4>${esc(e.name)}</h4>
      <p class="cc-lore">${esc(e.desc)}</p>
      <div class="cc-weapon">${inc.length ? `Incompatible avec : <b>${inc.map(esc).join(', ')}</b>` : 'Compatible avec toutes les armes.'}</div>
      <div class="cc-weapon">${unlocked ? 'À sélectionner dans l’Arsenal, sur une arme possédée et compatible.' : `À débloquer en vainquant le boss de ${z ? esc(z.name) : 'un chapitre'}.`}</div>
    </article>`;
  }).join('');
  const bonuses = BONUS_KEYS.map((id) => {
    const b = BONUS_DEFS[id];
    return `<article class="codex-card enchant-card" style="--ecol:${b.color}">
      <div class="cc-head"><span class="badge gold">Bonus temporaire</span><span class="badge">${b.duration} s</span></div>
      <h4>${esc(b.name)}</h4>
      <p class="cc-lore">${esc(b.desc)}</p>
      <div class="cc-weapon">Effets : <b>${esc(b.effects)}</b></div>
      <div class="cc-weapon">À récupérer dans l’arène ; il réapparaît après 26 s.</div>
    </article>`;
  }).join('');
  return `
    <h3 style="margin:4px 0 10px;font-family:var(--display);font-size:22px">Enchantements d’arme</h3>
    <div class="codex-grid three">${ench}</div>
    <h3 style="margin:22px 0 10px;font-family:var(--display);font-size:22px">Bonus temporaires</h3>
    <div class="codex-grid three">${bonuses}</div>`;
}

function codexRulesHtml() {
  const tierCells = TIER_KEYS.map((k) => {
    const t = TIERS[k];
    const list = WEAPONS.filter((w) => w.tier === k);
    return `<div class="tier-cell" style="--tcol:${t.color}">
      <b>${esc(t.label)}</b>
      <small>${esc(t.short)}</small>
      <small>${list.length} arme${list.length > 1 ? 's' : ''}</small>
      <small>${esc(list.map((w) => w.name).slice(0, 3).join(', '))}${list.length > 3 ? '…' : ''}</small>
    </div>`;
  }).join('');
  return `
    <div class="rule-card">
      <h3>La physique avant tout</h3>
      <p>Physicia n’a pas d’animations d’attaque figées : les armes sont des corps rigides soumis à la gravité, à l’inertie et aux collisions. Frapper consiste à imprimer un couple angulaire à l’arme tenue ; plus elle est lourde et longue, plus elle résiste et plus son impact est violent.</p>
      <ul>
        <li>Les dégâts dépendent de la vitesse réelle de l’arme au point d’impact, de son coefficient et de votre stat Dégâts.</li>
        <li>Un choc assez fort sur un monstre entame sa garde. À zéro, il est déséquilibré et peut lâcher son arme.</li>
        <li>Votre propre équilibre fonctionne de la même façon : à zéro, vous êtes étourdi ou projeté au sol.</li>
        <li>Le dash offre une brève invulnérabilité ; sauter, se déplacer et viser restent entièrement libres.</li>
      </ul>
    </div>
    <div class="rule-card">
      <h3>Paliers de masse verrouillés</h3>
      <p>Cinq catégories de masse, bornes strictes : moins de 5 kg, de 5 à moins de 15 kg, de 15 à moins de 35 kg, de 35 à moins de 75 kg, et 75 kg ou plus. Une arme de 5 kg exactement est « légère », 15 kg « moyenne », 35 kg « lourde », 75 kg « très lourde ».</p>
      <div class="tier-table">${tierCells}</div>
    </div>
    <div class="rule-card">
      <h3>Soulever, pousser, traîner, lancer</h3>
      <p>Chaque arme et chaque objet du décor possède trois exigences distinctes : <b>Force pour soulever</b>, Force pour pousser (55 % de la précédente) et Force pour traîner (30 %).</p>
      <ul>
        <li><b>Soulever</b> (§E / Prendre) : l’objet suit votre main par un ressort amorti ; la qualité de prise dépend du rapport Force/exigence.</li>
        <li><b>Pousser</b> : si vous n’avez pas la Force de soulever mais assez pour pousser, la poussée s’engage automatiquement.</li>
        <li><b>Traîner</b> (§X / Tirer) : une corde physique relie votre main à l’objet ; idéal pour amener un baril sous le nez du boss.</li>
        <li><b>Lancer</b> (§R / Lancer) : la vitesse de lancer dépend de la Force, de la masse et de l’élan du porteur. La hache électrique revient toujours ; l’enchantement Boomerang fait revenir les autres armes.</li>
        <li>Les objets lâchés ou projetés blessent aussi les monstres : caisses, enclumes, rochers et barils de poudre sont des armes.</li>
      </ul>
    </div>
    <div class="rule-card">
      <h3>Progression par effort</h3>
      <p>Trois statistiques — <b>Force</b>, <b>Vitesse</b> et <b>Dégâts</b> — progressent en accumulant de l’effort réel : soulever, pousser, traîner, lancer, dasher près du danger, frapper et vaincre. Les crédits sont réduits quand la difficulté relative de l’action baisse (anti-farm).</p>
      <ul>
        <li>Chaque stat a un maximum acquis et une valeur active réglable par slider dans la Campagne.</li>
        <li>Les PV max dérivent des stats actives : Force ×1,6, Vitesse ×0,35, Dégâts ×0,5, plus 80 de base.</li>
        <li>Paliers symboliques : 500 Force, 300 Vitesse, 1000 Dégâts. Paliers « absurdes » : 2000 Force, 1600 Vitesse, 6300 Dégâts — puis une traîne linéaire sans plafond.</li>
      </ul>
    </div>
    <div class="rule-card">
      <h3>Parcours complet en 11 étapes</h3>
      <ul>
        <li><b>1.</b> Cinq chapitres : Carrières de cendre, Bastion oublié, Forge des abysses, Colisée des rois, Nid du Dragon Souverain.</li>
        <li><b>2.</b> Vingt rencontres : 10 monstres normaux, 5 mini-boss, 5 boss majeurs (dont deux dragons à échelle ×4,2 et ×9,5, masse indépendante).</li>
        <li><b>3.</b> Vingt armes de monstres réparties sur les cinq paliers de masse, avec exigences de Force et inertie propres.</li>
        <li><b>4.</b> Cinq armes spéciales sur socle : Katana néon, Carte, Batte électrique, Épée propulsive, Hache de guerre électrique.</li>
        <li><b>5.</b> Combat physique : couple de frappe, impacts, garde, déséquilibre, désarmement, projectiles et ricochets.</li>
        <li><b>6.</b> Décors manipulables : soulever, pousser, traîner, lancer, caisses destructibles, barils explosifs, enclumes conductrices.</li>
        <li><b>7.</b> Trois bonus temporaires de zone : Surcharge électrique, Fièvre ardente, Bénédiction de puissance.</li>
        <li><b>8.</b> Cinq enchantements débloqués par les boss : Boomerang, Accélération, Électricité, Magnétisme, Onde de choc.</li>
        <li><b>9.</b> Progression par effort avec sliders de répartition et courbe à rendements décroissants.</li>
        <li><b>10.</b> Contrôles clavier/souris et tactiles : deux joysticks, mode avancé ou simplifié, puces contextuelles.</li>
        <li><b>11.</b> Sauvegarde locale automatique, arsenal, bestiaire, statistiques et portail vers la rencontre suivante.</li>
      </ul>
    </div>
    <div class="rule-card">
      <h3>Commandes</h3>
      <ul>
        <li><b>Déplacement :</b> A/D ou ←/→ (Q/D en AZERTY) · <b>Saut :</b> Espace, W, ↑ ou Z · <b>Dash :</b> Maj ou L.</li>
        <li><b>Viser :</b> souris · <b>Action principale :</b> clic gauche ou F/J (maintenir pour les armes à charge, tir, souffle ou propulsion).</li>
        <li><b>Interagir :</b> E (prendre, échanger, lâcher) · <b>Lancer :</b> R ou G · <b>Traîner :</b> X ou C · <b>Pause :</b> Échap ou P.</li>
        <li><b>Tactile :</b> stick gauche pour bouger, stick droit pour viser, boutons Action, Saut, Dash, Prendre, Lancer, Tirer et puces contextuelles.</li>
      </ul>
    </div>`;
}

function renderCodex() {
  const save = game.save;
  const tabs = [
    ['monsters', `Bestiaire · ${save.cleared.length}/${MONSTERS.length}`],
    ['enchants', `Enchantements & bonus · ${save.unlockedEnchants.length}/${ENCHANT_KEYS.length}`],
    ['rules', 'Règles & paliers'],
  ];
  const tabsEl = $('#codex-tabs');
  if (tabsEl) {
    tabsEl.innerHTML = tabs.map(([id, label]) =>
      `<button class="chip${ui.codexTab === id ? ' is-active' : ''}" type="button" role="tab" aria-selected="${ui.codexTab === id}" data-codex-tab="${id}">${esc(label)}</button>`
    ).join('');
  }
  const body = $('#codex-body');
  if (!body) return;
  if (ui.codexTab === 'enchants') body.innerHTML = codexEnchantsHtml();
  else if (ui.codexTab === 'rules') body.innerHTML = codexRulesHtml();
  else body.innerHTML = codexMonstersHtml();
}

function bindCodex() {
  const tabs = $('#codex-tabs');
  if (!tabs) return;
  tabs.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-codex-tab]');
    if (!btn) return;
    ui.codexTab = btn.dataset.codexTab;
    renderCodex();
  });
}

// ─────────────────────────── Réglages ───────────────────────────
function renderSettings() {
  const s = game.save.settings;
  const audio = $('#set-audio'); if (audio) audio.checked = !!s.audio;
  const tm = $('#set-touch-mode'); if (tm) tm.value = s.touchMode === 'simplified' ? 'simplified' : 'advanced';
  const st = $('#set-show-touch'); if (st) st.value = s.showTouch || 'auto';
  disarmReset();
}

function armReset() {
  const btn = $('#btn-reset-save');
  if (!btn) return;
  ui.resetArmed = true;
  btn.textContent = 'Confirmer l’effacement';
  btn.classList.add('is-on');
  window.clearTimeout(ui.resetTimer);
  ui.resetTimer = window.setTimeout(disarmReset, 4000);
}
function disarmReset() {
  const btn = $('#btn-reset-save');
  window.clearTimeout(ui.resetTimer);
  ui.resetArmed = false;
  if (btn) { btn.textContent = 'Réinitialiser'; btn.classList.remove('is-on'); }
}

function bindSettings() {
  const back = $('#settings-back');
  if (back) back.addEventListener('click', () => showScreen(ui.prevScreen && ui.prevScreen !== 'settings' ? ui.prevScreen : 'menu'));

  const audio = $('#set-audio');
  if (audio) audio.addEventListener('change', () => setSound(audio.checked));

  const tm = $('#set-touch-mode');
  if (tm) tm.addEventListener('change', () => setTouchMode(tm.value));

  const st = $('#set-show-touch');
  if (st) st.addEventListener('change', () => setShowTouch(st.value));

  const reset = $('#btn-reset-save');
  if (reset) reset.addEventListener('click', () => {
    if (!ui.resetArmed) { armReset(); return; }
    disarmReset();
    game.resetSave();
    ui.arsenalFilter = 'all';
    ui.codexTab = 'monsters';
    ui.selectedWeapon = game.save.equipped || 'lame_brume';
    ui.menuZoneIdx = 0;
    input.setTouchMode(game.save.settings.touchMode);
    game.previewZone = ZONES[0];
    updateStaticFromSave();
    renderSettings();
    showToast('Sauvegarde locale réinitialisée. Nouvelle expédition prête.', 'gold', 2600);
  });
}

// ─────────────────────────── Son / tactile ───────────────────────────
function setSound(on) {
  const v = !!on;
  game.save.settings.audio = v;
  game.audio.setEnabled(v);
  if (v) game.audio.init();
  game.saveNow();
  updateSoundUi();
}

function setTouchMode(mode) {
  const tm = mode === 'simplified' ? 'simplified' : 'advanced';
  game.save.settings.touchMode = tm;
  input.setTouchMode(tm);
  game.saveNow();
  updateTouchUi();
  updateTouchVisibility();
}

function setShowTouch(value) {
  const v = value === 'always' || value === 'never' ? value : 'auto';
  game.save.settings.showTouch = v;
  game.saveNow();
  const ss = $('#set-show-touch'); if (ss) ss.value = v;
  updateTouchVisibility();
}

// ─────────────────────────── Démarrage / pause / issue ───────────────────────────
function hideAllScreens() {
  for (const sel of Object.values(SCREEN_SELECTORS)) show($(sel), false);
}

function startEncounter(monsterId) {
  const def = MONSTER_BY_ID[monsterId];
  if (!def) { showToast('Rencontre introuvable.', 'danger'); return; }
  try { game.audio.init(); } catch { /* audio facultatif */ }
  hideAllScreens();
  const ok = game.startEncounter(monsterId);
  if (!ok) { showScreen('campaign'); return; }
  input.reset();
  ui.screen = 'arena';
}

function startNextEncounter() {
  const next = nextEncounterInfo(game.save);
  if (next) {
    if (next.unlocked) { startEncounter(next.monsterId); return; }
    showScreen('campaign');
    showToast('Cette rencontre est encore verrouillée : terminez la précédente.', 'info', 2200);
    return;
  }
  const lastBoss = ZONES[ZONES.length - 1].encounters[3];
  startEncounter(lastBoss);
}

function setPaused(paused) {
  if (game.state !== 'arena' || ui.outcomeOpen) return;
  const next = !!paused;
  if (game.paused === next) return;
  game.paused = next;
  show($('#overlay-pause'), next);
  if (next) {
    const def = game.currentMonsterDef, zone = game.currentZone;
    const sub = $('#pause-sub');
    if (sub) sub.textContent = def ? `${def.name} — ${zone ? zone.name : ''}` : '';
    updateSoundUi();
    updateTouchUi();
    input.reset();
  }
  updateTouchVisibility();
}

function togglePause() {
  if (game.state === 'arena' && !ui.outcomeOpen) setPaused(!game.paused);
}

function closeOutcome() {
  ui.outcomeOpen = false;
  show($('#overlay-outcome'), false);
  if (game.state === 'arena') {
    game.paused = false;
    input.reset();
  }
  updateTouchVisibility();
}

function renderOutcome(res) {
  const modal = $('#outcome-modal');
  if (!modal) return;
  const victory = !!res.victory;
  const def = res.def || MONSTER_BY_ID[res.monsterId];
  const zone = def ? ZONE_BY_ID[def.zone] : game.currentZone;
  modal.className = `modal outcome-modal ${victory ? 'victory' : 'defeat'}`;

  const gains = ['force', 'speed', 'damage'].map((key) => {
    const p = PROGRESSION[key];
    const gain = Math.max(0, Math.round((res.statGain && res.statGain[key]) || 0));
    const effort = Math.max(0, (res.effortGain && res.effortGain[key]) || 0);
    const pct = Math.max(5, Math.min(100, gain > 0 ? 58 + Math.min(42, gain * 8) : Math.min(46, Math.log10(1 + effort) * 22)));
    return `<div class="gain-row" style="--scol:${p.color}">
      <span class="gr-name">${p.icon} ${esc(p.label)}</span>
      <span class="gr-bar"><div style="width:${pct.toFixed(1)}%"></div></span>
      <span class="gr-val">${gain > 0 ? `+${fmt(gain)} ` : ''}<small>+${fmt(effort)} effort</small></span>
    </div>`;
  }).join('');

  let extras = '';
  if (victory) {
    const unlocks = [];
    if (res.unlockedEnchant && ENCHANT_DEFS[res.unlockedEnchant]) {
      unlocks.push(`<div class="oc-unlock"><b>Enchantement débloqué :</b> ${esc(ENCHANT_DEFS[res.unlockedEnchant].name)} — ${esc(ENCHANT_DEFS[res.unlockedEnchant].desc)}</div>`);
    }
    if (res.unlockedZone && zone) {
      const nextZone = ZONES[zone.index + 1];
      if (nextZone) unlocks.push(`<div class="oc-unlock"><b>Nouveau chapitre débloqué :</b> ${esc(nextZone.tag)} · ${esc(nextZone.name)}</div>`);
    }
    const loot = res.loot || [];
    const lootHtml = loot.length
      ? `<div class="oc-section"><h4>Butin</h4><div class="oc-loot">${loot.map((l) => `<span class="loot-chip${l.special ? ' special' : ''}">${esc(l.name)}</span>`).join('')}</div><p class="oc-note">Les armes intégrées tombent au sol : récupérez-les avec E / Prendre avant de franchir le portail.</p></div>`
      : `<div class="oc-section"><h4>Butin</h4><p class="oc-note">L’arme du monstre gît au sol près de lui. Soulevez-la si votre Force le permet, puis entrez dans le portail pour poursuivre.</p></div>`;
    extras = `${unlocks.join('')}${lootHtml}`;
  }

  const tip = RESULT_TIPS[Math.floor(Math.random() * RESULT_TIPS.length)];
  modal.innerHTML = `
    <div class="oc-head">
      <div class="modal-kicker">${esc(zone ? `${zone.tag} · ${zone.name}` : 'Expédition')} · ${fmtTime(res.time)}</div>
      <h2>${victory ? 'VICTOIRE' : 'DÉFAITE'}</h2>
      <div class="oc-sub">${def ? `${esc(def.name)} — ${esc(def.kindLabel)}` : ''}</div>
    </div>
    <div class="oc-section">
      <h4>Progression de l’effort</h4>
      ${gains}
    </div>
    ${extras}
    <div class="modal-actions">
      ${victory
        ? '<button class="btn btn-primary" id="oc-continue" type="button">Continuer</button>'
        : '<button class="btn btn-primary" id="oc-retry" type="button">Réessayer</button>'}
      <button class="btn btn-ghost" id="oc-exit" type="button">Quitter vers la carte</button>
    </div>
    <p class="oc-tip">${esc(tip)}</p>
  `;

  const cont = $('#oc-continue', modal);
  if (cont) cont.addEventListener('click', closeOutcome);
  const retry = $('#oc-retry', modal);
  if (retry) retry.addEventListener('click', () => { closeOutcome(); startEncounter(res.monsterId); });
  const exit = $('#oc-exit', modal);
  if (exit) exit.addEventListener('click', () => {
    show($('#overlay-outcome'), false);
    ui.outcomeOpen = false;
    game.paused = false;
    game.exitArena('quit');
  });
}

// ─────────────────────────── HUD ───────────────────────────
const hudCache = { lastItem: '', lastEnemy: '' };

function updateItemPill(p) {
  const held = p.heldBody;
  let name = 'Mains nues';
  let info = 'Frappes à mains nues · Force et élan';
  let tierColor = '#7d768c';
  let meterPct = 0;
  let meterColor = '#6fe7ff';
  let showMeter = false;

  if (held) {
    const w = held.weapon;
    const pd = held.propDef;
    if (w) {
      name = w.name;
      tierColor = TIERS[w.tier].color;
      const ud = held.userData || {};
      if (w.special === 'card') {
        info = 'Effet aléatoire · relance auto 0,45 s';
      } else if (w.special === 'axe') {
        if (p.axe && p.axe.phase === 'charging') {
          info = `Boule ${Math.round((p.axe.charge || 0) * 100)} % — relâchez pour lancer`;
          meterPct = (p.axe.charge || 0) * 100; meterColor = '#6fe7ff'; showMeter = true;
        } else info = 'Appui court : éclairs · maintenir : boule';
      } else if (w.special === 'propulsive') {
        if (p.overheat > 0) info = `Surchauffe ${p.overheat.toFixed(1)} s`;
        else info = `Poussée ${Math.round(p.thrustHeat || 0)} % · maintenir pour propulser`;
        meterPct = p.thrustHeat || 0; meterColor = (p.thrustHeat || 0) > 80 ? '#ff7a5c' : '#ffb454'; showMeter = true;
      } else if (w.ranged) {
        const ammo = ud.ammo ?? 0;
        info = `${ammo} / ${w.ranged.ammo} munitions · ${w.handlingLabel}`;
        meterPct = (ammo / Math.max(1, w.ranged.ammo)) * 100; meterColor = '#ffd479'; showMeter = true;
      } else if (w.flame) {
        const fuel = ud.fuel ?? 0;
        meterPct = (fuel / Math.max(1, w.ammoMax)) * 100;
        info = `Réservoir ${Math.round(meterPct)} % · ${w.handlingLabel}`;
        meterColor = '#ff9a4a'; showMeter = true;
      } else {
        info = `${kg(w.mass)} · ${w.handlingLabel}${w.special ? ` · ${w.specialName}` : ''}`;
      }
      const ench = game.enchantForBody(held);
      if (ench && ENCHANT_DEFS[ench]) info += ` · ${ENCHANT_DEFS[ench].name}`;
    } else if (pd) {
      name = pd.name;
      tierColor = '#b7ad9c';
      const ud = held.userData || {};
      info = `Objet · ${kg(pd.mass)} · ${pd.breakable ? 'fragile' : 'robuste'}`;
      if (ud.maxHp) { meterPct = (ud.hp / ud.maxHp) * 100; showMeter = true; meterColor = meterPct < 40 ? '#ff7a5c' : '#c9b18a'; }
    }
  }

  setVar($('#hud-item'), '--tcol', tierColor);
  setVar($('#hud-item'), '--mcol', meterColor);
  setText($('#hud-item-name'), name);
  setText($('#hud-item-info'), info);
  const meter = $('#hud-item-meter');
  setWidth(meter, showMeter ? meterPct : 0);
  const pill = $('.item-meter');
  if (pill) pill.style.opacity = showMeter ? '1' : '0.25';
  const dot = $('#hud-item-tier');
  if (dot) {
    if (dot.__bg !== tierColor) { dot.__bg = tierColor; dot.style.background = tierColor; dot.style.boxShadow = `0 0 12px ${tierColor}`; }
  }
  void hudCache;
}

function updateHud() {
  const p = game.player, e = game.enemy;
  if (!p) return;

  // ── Joueur ──
  const bonus = p.bonus && p.bonusTimer > 0 ? BONUS_DEFS[p.bonus] : null;
  const bonusEl = $('#hud-bonus');
  if (bonusEl) {
    show(bonusEl, !!bonus);
    if (bonus) { setText(bonusEl, `${bonus.short} ${Math.ceil(p.bonusTimer)} s`); setColor(bonusEl, bonus.color); setBorder(bonusEl, bonus.color); }
  }
  const pPct = p.maxHp > 0 ? (p.hp / p.maxHp) * 100 : 0;
  setWidth($('#hud-php'), pPct);
  setWidth($('#hud-php-lag'), pPct);
  setText($('#hud-php-text'), `${Math.max(0, Math.ceil(p.hp))} / ${Math.round(p.maxHp)}`);
  setWidth($('#hud-balance'), p.maxBalance ? (p.balance / p.maxBalance) * 100 : 0);

  const eff = game.playerEffective();
  const held = p.heldBody;
  const heldName = held ? (held.weapon ? held.weapon.name : (held.propDef ? held.propDef.name : 'Objet')) : 'Mains nues';
  setText($('#hud-equip'), heldName);
  setText($('#hud-stats'), `F ${Math.round(eff.force)} · V ${Math.round(eff.speed)} · D ${Math.round(eff.damage)}`);
  updateItemPill(p);

  // ── Ennemi ──
  if (e && e.def) {
    const def = e.def;
    const card = $('.enemy-card');
    setClass(card, 'is-boss', def.kind === 'boss');
    setClass(card, 'is-mini', def.kind === 'mini');
    const kindEl = $('#hud-ekind');
    setText(kindEl, def.kindLabel);
    setClass(kindEl, 'k-boss', def.kind === 'boss');
    setClass(kindEl, 'k-mini', def.kind === 'mini');
    setClass(kindEl, 'k-normal', def.kind === 'normal');

    const rel = game.relativeThreat(def);
    const threatEl = $('#hud-ethreat');
    setText(threatEl, `Menace ${Math.round(rel * 100)} %`);
    setClass(threatEl, 'danger', rel >= 0.85);
    setClass(threatEl, 'easy', rel <= 0.5);

    setText($('#hud-ename'), def.name);
    setText($('#hud-etitle'), def.title.replace(/^(?:Mini-boss|Boss majeur)\s*—\s*/, ''));
    const ePct = e.maxHp > 0 ? (e.hp / e.maxHp) * 100 : 0;
    setWidth($('#hud-ehp'), ePct);
    setWidth($('#hud-ehp-lag'), ePct);
    setText($('#hud-ehp-text'), `${Math.max(0, Math.ceil(e.hp))} / ${Math.round(e.maxHp)}`);
    setWidth($('#hud-epoise'), e.maxPoise ? (e.poise / e.maxPoise) * 100 : 0);

    const statuses = [];
    if (e.alive === false) statuses.push('Vaincu');
    else {
      if (e.stun > 0) statuses.push(`Étourdi ${e.stun.toFixed(1)} s`);
      if (e.burning > 0) statuses.push('Brûlure');
      if (e.down > 0) statuses.push('À terre');
      if (e.telegraph) statuses.push('Télégraphe');
    }
    setText($('#hud-statuses'), statuses.join(' · '));
    setText($('#hud-action'), e.alive === false ? 'Vaincu' : (e.actionLabel || 'À l’affût'));
  }

  // ── Combo ──
  const combo = game.combo;
  const comboEl = $('#hud-combo');
  if (comboEl && combo) {
    const visible = combo.count >= 2 && combo.timer > 0;
    show(comboEl, visible);
    if (visible) {
      setText(comboEl.querySelector('b'), `x${combo.count}`);
      if (combo.count > ui.lastComboCount) {
        comboEl.classList.remove('pop');
        void comboEl.offsetWidth;
        comboEl.classList.add('pop');
      }
    }
    ui.lastComboCount = combo.count;
  }

  // ── Indice contextuel ──
  let hint = '';
  if (game.portal && game.portal.active && p.alive) {
    hint = 'Portail ouvert : entrez dans le portail pour poursuivre l’expédition.';
  } else if (p.down > 0) {
    hint = 'À terre… patientez quelques instants.';
  } else if (p.pushing) {
    hint = 'Poussée en cours — sautez ou dash pour arrêter.';
  } else if (p.dragging) {
    hint = 'Traînée en cours — X/C ou Dash pour relâcher.';
  } else if (input.mode !== 'touch') {
    hint = held
      ? 'Clic/F frapper · R lancer · E échanger/lâcher · X traîner · Maj dash · Espace sauter'
      : 'Clic/F frapper · E prendre/pousser · X traîner · Maj dash · Espace sauter';
  }
  setText($('#hud-hint'), hint);
}

// ─────────────────────────── Tactile : libellés + puces ───────────────────────────
function updateTouchLabels() {
  const p = game.player;
  if (!p) return;
  const held = p.heldBody;
  const w = held && held.weapon;
  let label = 'Frapper';
  let sub = 'Taper';
  if (p.pushing) { label = 'Pousser'; sub = 'Maintenir'; }
  else if (p.dragging) { label = 'Tirer'; sub = 'Relâcher'; }
  else if (w) {
    if (w.special === 'axe') {
      if (p.axe && p.axe.phase === 'charging') { label = 'Relâcher'; sub = 'Boule'; }
      else { label = 'Foudre'; sub = 'Taper / long'; }
    } else if (w.special === 'propulsive') { label = 'Propulser'; sub = 'Maintenir'; }
    else if (w.special === 'card') { label = 'Carte'; sub = 'Lancer'; }
    else if (w.ranged) { label = 'Tirer'; sub = 'Maintenir'; }
    else if (w.flame) { label = 'Souffle'; sub = 'Maintenir'; }
    else { label = 'Frapper'; sub = 'Taper'; }
  } else if (held) { label = 'Lancer'; sub = 'Objet'; }
  setText($('#touch-primary-label'), label);
  const btn = $('.t-primary');
  if (btn) {
    const small = btn.querySelector('small');
    if (small) setText(small, sub);
  }
}

function updateTouchChips(force = false) {
  const p = game.player;
  const box = $('#touch-chips');
  if (!p || !box) return;
  let c1 = null, c2 = null;
  const held = p.heldBody;
  if (!p.alive || p.down > 0) {
    // rien
  } else if (held) {
    c1 = { label: `Lancer ${held.weapon ? held.weapon.name : (held.propDef ? held.propDef.name : '')}`, fn: () => game.throwHeld(game.player) };
    c2 = { label: 'Lâcher', fn: () => game.dropHeld(game.player) };
  } else if (p.pushing) {
    c1 = { label: 'Arrêter la poussée', fn: () => game.cancelPush(game.player) };
  } else if (p.dragging) {
    c1 = { label: 'Arrêter de tirer', fn: () => game.cancelDrag(game.player) };
  } else {
    const t = game.nearestInteractable(p);
    if (t) {
      const name = game.bodyName(t);
      const eff = game.playerEffective().force;
      const req = game.liftReqOf(t), preq = game.pushReqOf(t), dreq = game.dragReqOf(t);
      if (eff >= req) c1 = { label: `Soulever ${name}`, fn: () => game.chipLift() };
      else if (eff >= preq) c1 = { label: `Pousser ${name}`, fn: () => game.chipPush() };
      else c1 = { label: `${name} : ${req} Force`, dim: true, fn: () => game.toastTooHeavy(t) };
      if (eff >= dreq) c2 = { label: `Traîner ${name}`, fn: () => game.chipDrag() };
    }
  }
  const key = `${c1 ? c1.label + (c1.dim ? '!' : '') : ''}|${c2 ? c2.label : ''}`;
  if (!force && key === ui.chipsKey) return;
  ui.chipsKey = key;
  ui.chip1 = c1; ui.chip2 = c2;
  const b1 = $('#chip-1'), b2 = $('#chip-2');
  if (b1) {
    b1.classList.toggle('hidden', !c1);
    b1.classList.toggle('dim', !!(c1 && c1.dim));
    if (c1) { b1.textContent = c1.label; b1.onclick = () => { if (ui.chip1) ui.chip1.fn(); updateTouchChips(true); }; }
  }
  if (b2) {
    b2.classList.toggle('hidden', !c2);
    b2.classList.toggle('dim', !!(c2 && c2.dim));
    if (c2) { b2.textContent = c2.label; b2.onclick = () => { if (ui.chip2) ui.chip2.fn(); updateTouchChips(true); }; }
  }
  box.classList.toggle('hidden', !c1 && !c2);
}

function updateTouchUiLive(dt) {
  const active = game.state === 'arena' && !game.paused && !ui.outcomeOpen;
  const tc = $('#touch-controls');
  if (!active || !tc || !tc.classList.contains('show')) return;
  updateTouchLabels();
  ui.chipsTick -= dt;
  if (ui.chipsTick <= 0) { ui.chipsTick = 0.12; updateTouchChips(); }
}

// ─────────────────────────── Callbacks du jeu ───────────────────────────
function onEncounterStart(def, zone) {
  ui.outcomeOpen = false;
  ui.lastComboCount = 0;
  ui.chipsKey = '';
  ui.chipsTick = 0;
  hideAllScreens();
  show($('#overlay-pause'), false);
  show($('#overlay-outcome'), false);
  show($('#hud'), true);
  game.previewZone = zone;
  updateStaticFromSave();
  // Laisser le DOM se peindre puis forcer un premier rafraîchissement.
  window.requestAnimationFrame(() => {
    if (game.state !== 'arena') return;
    updateHud();
    updateTouchLabels();
    updateTouchChips(true);
  });
  if (def && (def.kind === 'boss' || def.kind === 'mini')) {
    window.setTimeout(() => {
      if (game.state === 'arena' && game.encounterId === def.id) game.toast(`${def.name} — ${def.title}`, def.kind === 'boss' ? 'danger' : 'gold', 2600);
    }, 350);
  }
}

function onExitArena(reason) {
  ui.outcomeOpen = false;
  show($('#overlay-outcome'), false);
  show($('#overlay-pause'), false);
  show($('#hud'), false);
  game.paused = false;
  input.reset();
  updateTouchVisibility();
  if (reason === 'portal') {
    const next = nextEncounterInfo(game.save);
    if (next && next.unlocked) { startEncounter(next.monsterId); return; }
  }
  showScreen('campaign');
}

function onOutcome(result) {
  ui.outcomeOpen = true;
  game.paused = true;
  input.reset();
  renderOutcome(result || {});
  show($('#overlay-outcome'), true);
  updateTouchVisibility();
  // Le résultat vient de modifier la sauvegarde : on garde les menus à jour.
  if (result && result.victory) ui.lastComboCount = 0;
}

function onStatsChanged() {
  if (ui.screen === 'campaign') {
    const ae = document.activeElement;
    if (ae && ae.matches && ae.matches('#campaign-sheet input[type="range"]')) syncCampaignSheet();
    else if (!game.player) renderCampaignSheet();
    else syncCampaignSheet();
  }
}

// ─────────────────────────── Liaisons globales ───────────────────────────
function bindGlobalUi() {
  const on = (sel, evt, fn) => { const el = $(sel); if (el) el.addEventListener(evt, fn); };

  on('#btn-start', 'click', () => { setSound(game.save.settings.audio); startNextEncounter(); });
  on('#btn-campaign', 'click', () => showScreen('campaign'));
  on('#btn-arsenal', 'click', () => showScreen('arsenal'));
  on('#btn-codex', 'click', () => showScreen('codex'));
  on('#btn-settings', 'click', () => showScreen('settings'));
  $$('[data-nav]').forEach((btn) => btn.addEventListener('click', () => showScreen(btn.dataset.nav)));

  on('#hud-sound', 'click', () => setSound(!game.save.settings.audio));
  on('#hud-pause', 'click', () => setPaused(true));
  on('#hud-exit', 'click', () => {
    if (game.state !== 'arena') return;
    setPaused(false);
    game.exitArena('quit');
  });

  on('#btn-resume', 'click', () => setPaused(false));
  on('#btn-pause-restart', 'click', () => {
    const id = game.encounterId || (game.currentMonsterDef && game.currentMonsterDef.id);
    show($('#overlay-pause'), false);
    if (id) startEncounter(id); else { setPaused(false); showScreen('campaign'); }
  });
  on('#btn-pause-quit', 'click', () => {
    show($('#overlay-pause'), false);
    game.paused = false;
    if (game.state === 'arena') game.exitArena('quit'); else showScreen('campaign');
  });
  on('#btn-pause-sound', 'click', () => setSound(!game.save.settings.audio));
  on('#btn-pause-touch', 'click', () => setTouchMode(game.save.settings.touchMode === 'simplified' ? 'advanced' : 'simplified'));

  on('#overlay-pause', 'click', (e) => { if (e.target === $('#overlay-pause')) setPaused(false); });

  // Déblocage audio au premier geste utilisateur.
  const unlock = () => { try { game.audio.init(); } catch { /* ignore */ } };
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock);
  window.addEventListener('touchstart', unlock, { passive: true });
}

function bindLifecycle() {
  input.onPauseKey = () => {
    if (game.state === 'arena') {
      if (!ui.outcomeOpen) togglePause();
      return;
    }
    if (ui.screen === 'settings') showScreen(ui.prevScreen && ui.prevScreen !== 'settings' ? ui.prevScreen : 'menu');
    else if (ui.screen !== 'menu') showScreen('menu');
  };
  input.onModeChange = () => {
    updateTouchVisibility();
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game.state === 'arena' && !game.paused && !ui.outcomeOpen) setPaused(true);
  });
  window.addEventListener('resize', () => {
    if (!renderer) return;
    applySize();
    if (ui.screen === 'arsenal') {
      const cv = $('#wd-preview-canvas');
      const w = WEAPON_BY_ID[ui.selectedWeapon];
      if (cv && w) { try { drawWeaponPreview(cv, w); } catch { /* ignore */ } }
    }
  });
  window.addEventListener('orientationchange', () => { window.setTimeout(() => { if (renderer) applySize(); }, 120); });
}

function applySize() {
  const w = Math.max(320, window.innerWidth || 1280);
  const h = Math.max(320, window.innerHeight || 800);
  renderer.resize(w, h);
  game.resize(w, h);
}

// ─────────────────────────── Boucle principale ───────────────────────────
let lastFrame = 0;
let accumulator = 0;

function frame(now) {
  window.requestAnimationFrame(frame);
  if (!lastFrame) lastFrame = now;
  const dtReal = clamp((now - lastFrame) / 1000, 0, 0.1);
  lastFrame = now;
  game.uiTime = (game.uiTime || 0) + dtReal;
  game.wallTime = (game.wallTime || 0) + dtReal;

  input.sync();

  const simulating = game.state === 'arena' && !game.paused;
  if (simulating) {
    accumulator += dtReal;
    let steps = 0;
    // Pas fixe de simulation (120 Hz), plafonné pour ne jamais s'emballer.
    while (accumulator >= FIXED_DT && steps < 12) {
      game.tick(FIXED_DT);
      accumulator -= FIXED_DT;
      steps++;
      if (game.state !== 'arena' || game.paused) { accumulator = 0; break; }
    }
    if (steps >= 12) accumulator = 0;
  } else {
    accumulator = 0;
    input.clearTransient();
  }

  if (game.state === 'arena') {
    updateHud();
    updateTouchUiLive(dtReal);
    // Filet de sécurité : les modes tactiles/simplifiés restent synchronisés.
    if (ui.cycles % 30 === 0) updateTouchVisibility();
  } else if (ui.screen === 'menu') {
    // Fait défiler doucement les chapitres débloqués derrière le menu.
    ui.cycleTime += dtReal;
    if (ui.cycleTime > 9) {
      ui.cycleTime = 0;
      const maxZones = Math.max(1, Math.min(ZONES.length, game.save.zonesUnlocked || 1));
      ui.menuZoneIdx = (ui.menuZoneIdx + 1) % maxZones;
      game.previewZone = ZONES[ui.menuZoneIdx];
    }
  }
  ui.cycles++;

  if (renderer) renderer.render(renderer.ctx, game, dtReal);
}

// ─────────────────────────── Démarrage ───────────────────────────
function boot() {
  if (!canvas) throw new Error('Canvas #game-canvas introuvable');
  renderer = new Renderer(canvas);
  input = new Input();
  game = new Game(input, {
    onToast: (text, tone, duration) => showToast(text, tone, duration),
    onStatsChanged,
    onEncounterStart,
    onExitArena,
    onOutcome,
  });
  window.__physicia = { game, input, get renderer() { return renderer; }, ui, showScreen, startEncounter };
  input.setTouchMode(game.save.settings.touchMode);
  if (game.save.equipped) ui.selectedWeapon = game.save.equipped;

  applySize();
  bindGlobalUi();
  bindCampaign();
  bindArsenal();
  bindCodex();
  bindSettings();
  bindLifecycle();

  show($('#hud'), false);
  show($('#overlay-pause'), false);
  show($('#overlay-outcome'), false);
  showScreen('menu');
  updateStaticFromSave();

  lastFrame = 0;
  accumulator = 0;
  window.requestAnimationFrame(frame);
}

boot();
