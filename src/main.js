// PHYSICIA — point d'entrée : interface, HUD, menus, dialogues et boucle de jeu
import { Game } from './game.js';
import {
  REGIONS, WEAPONS, BOSSES, RARITY, ORIGINAL_IDS, ORIGINAL_REGION_SHORT, NPC_DIALOGS, WORLD_WIDTH,
  GOD_LINES, GOD_FORMS, SANDBOX_SPOTS, isRealmX, dungeonAt, levelDamageBonus,
} from './config.js';
import { ARENAS, regionIndexAt } from './world.js';

const $ = (id) => document.getElementById(id);
const SOUND_KEY = 'physicia_sound_v1';

const canvas = $('game-canvas');
const game = new Game(canvas);
window.__game = game;

// ─────────────────────────── Références DOM ───────────────────────────
const el = {
  hud: $('hud'), screenTitle: $('screen-title'), screenPause: $('screen-pause'),
  screenMap: $('screen-map'), screenEnding: $('screen-ending'), screenSandbox: $('screen-sandbox'), dialog: $('dialog'),
  screenInventory: $('screen-inventory'), invSummary: $('inv-summary'), invWeapons: $('inv-weapons'),
  btnInvClose: $('btn-inv-close'), btnPauseInventory: $('btn-pause-inventory'),
  toasts: $('toasts'),
  level: $('hud-level'), hpFill: $('hud-hp-fill'), hpText: $('hud-hp-text'),
  stamFill: $('hud-stam-fill'), xpFill: $('hud-xp-fill'),
  shards: $('hud-shards'), potions: $('hud-potions'),
  weaponCard: $('weapon-card'), weaponGem: $('weapon-gem'), weaponName: $('hud-weapon-name'),
  weaponRarity: $('hud-weapon-rarity'), weaponDmg: $('hud-weapon-dmg'),
  weaponUpg: $('hud-weapon-upg'), weaponOrig: $('hud-weapon-orig'), weaponDesc: $('hud-weapon-desc'),
  origCount: $('hud-orig-count'), minimap: $('minimap'), minimapLabel: $('minimap-label'),
  objective: $('hud-objective'), bossBar: $('boss-bar'), bossTitle: $('boss-title'),
  bossName: $('boss-name'), bossFill: $('boss-fill'),
  banner: $('region-banner'), bannerSmall: $('banner-small'), bannerBig: $('banner-big'),
  combo: $('combo'), comboN: $('combo-n'),
  hudSound: $('hud-sound'), hudMap: $('hud-map'), hudPause: $('hud-pause'),
  hudHint: $('hud-hint'),
  btnContinue: $('btn-continue'), btnNew: $('btn-new'), saveInfo: $('save-info'),
  titleSound: $('title-sound-state'),
  pauseSummary: $('pause-summary'), btnResume: $('btn-resume'),
  btnPauseMap: $('btn-pause-map'), btnPauseSave: $('btn-pause-save'),
  btnPauseSound: $('btn-pause-sound'), btnPauseQuit: $('btn-pause-quit'),
  btnMapClose: $('btn-map-close'), worldmap: $('worldmap'),
  dialogPortrait: $('dialog-portrait'), dialogTitle: $('dialog-title'),
  dialogText: $('dialog-text'), dialogOptions: $('dialog-options'),
  endingStats: $('ending-stats'), btnEndingContinue: $('btn-ending-continue'), btnEndingSandbox: $('btn-ending-sandbox'),
  btnTitleSandbox: $('btn-title-sandbox'), btnPauseSandbox: $('btn-pause-sandbox'),
  sandboxList: $('sandbox-list'), btnSandboxGod: $('btn-sandbox-god'), btnSandboxClose: $('btn-sandbox-close'),
  touch: $('touch-controls'),
};

// ─────────────────────────── Utilitaires ───────────────────────────
function fmtTime(sec) {
  sec = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  const mm = String(m).padStart(2, '0'), ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}h ${mm}m` : `${m}m ${ss}s`;
}

const TOAST_ICON = {
  info: '✦', loot: '🎁', relic: '✦', boss: '☠', level: '★', warn: '⚠', save: '💾',
};

let lastToastAt = 0;
function showToast(text, kind = 'info') {
  const now = performance.now();
  // anti-doublon immédiat
  const last = el.toasts.lastElementChild;
  if (last && last.dataset.msg === text && now - lastToastAt < 400) return;
  lastToastAt = now;
  const t = document.createElement('div');
  t.className = `toast toast-${kind}`;
  t.dataset.msg = text;
  const ico = document.createElement('span');
  ico.className = 'toast-ico'; ico.textContent = TOAST_ICON[kind] || '✦';
  const msg = document.createElement('span');
  msg.className = 'toast-msg'; msg.textContent = text;
  t.append(ico, msg);
  el.toasts.appendChild(t);
  const compact = document.body.classList.contains('is-touch') || window.innerWidth <= 780;
  while (el.toasts.children.length > (compact ? 2 : 5)) el.toasts.firstElementChild.remove();
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => {
    t.classList.remove('show'); t.classList.add('out');
    setTimeout(() => t.remove(), 420);
  }, compact ? 3000 : 4400);
}

let bannerTimer = 0, bannerClear = 0;
function showBanner(small, big) {
  el.bannerSmall.textContent = small || '';
  el.bannerBig.textContent = big || '';
  el.banner.classList.remove('hidden', 'show');
  void el.banner.offsetWidth;
  el.banner.classList.add('show');
  clearTimeout(bannerTimer); clearTimeout(bannerClear);
  bannerTimer = setTimeout(() => {
    el.banner.classList.remove('show');
    bannerClear = setTimeout(() => el.banner.classList.add('hidden'), 600);
  }, 2600);
}

// ─────────────────────────── Son ───────────────────────────
function syncSoundUI() {
  const on = game.audio.enabled;
  el.hudSound.textContent = on ? '♪' : '✕';
  el.hudSound.classList.toggle('is-off', !on);
  el.hudSound.title = on ? 'Couper le son' : 'Activer le son';
  el.btnPauseSound.textContent = `Son : ${on ? 'activé' : 'coupé'}`;
  if (el.titleSound) el.titleSound.textContent = on ? '♪ Son activé' : '♪ Son coupé';
}
function toggleSound() {
  game.audio.unlock();
  game.audio.setEnabled(!game.audio.enabled);
  try { localStorage.setItem(SOUND_KEY, game.audio.enabled ? '1' : '0'); } catch { /* stockage indisponible */ }
  syncSoundUI();
  game.audio.play('click');
}

// ─────────────────────────── HUD ───────────────────────────
const KIND_ICON = { fist: '✊', sword: '⚔', axe: '🪓', hammer: '🔨', scythe: '⚔', spear: '➶' };

let lastWeaponId = null;
function updateWeaponCard(w) {
  if (!w) return;
  const p = game.player;
  const slot = p.weapons[p.equipped];
  const r = RARITY[w.rarity] || RARITY[0];
  el.weaponName.textContent = w.name;
  el.weaponRarity.textContent = r.label;
  el.weaponRarity.style.color = r.color;
  el.weaponDmg.textContent = `Dégâts ${Math.round(p.weaponDamage())}`;
  el.weaponUpg.textContent = slot && slot.upg ? `· Renforcée +${slot.upg}` : '';
  el.weaponOrig.classList.toggle('hidden', w.original === undefined);
  el.weaponDesc.textContent = w.desc || '';
  el.weaponGem.textContent = KIND_ICON[w.kind] || '⚔';
  const col = w.glow || w.col || '#ffd479';
  el.weaponCard.style.setProperty('--wc', col);
  el.weaponGem.style.color = col;
  el.weaponGem.style.borderColor = col + '66';
  el.weaponGem.style.boxShadow = `inset 0 0 18px ${col}33, 0 0 14px ${col}22`;
  lastWeaponId = w.id;
}

function updateRelics() {
  const p = game.player;
  let n = 0;
  document.querySelectorAll('.relic-pip').forEach((pip, i) => {
    const has = p.hasWeapon(ORIGINAL_IDS[i]);
    pip.classList.toggle('done', has);
    if (has) n++;
  });
  el.origCount.textContent = `${n} / 5`;
  el.origCount.classList.toggle('complete', n >= 5);
}

function computeObjective() {
  const p = game.player;
  const dun = dungeonAt(p.x);
  if (dun) return `${dun.name} — terrassez ses gardiens et ouvrez le coffre au fond du donjon.`;
  const count = ORIGINAL_IDS.filter(id => p.hasWeapon(id)).length;
  if (count < 5) {
    // Les cinq régions sont libres : on indique la prochaine arme manquante sans imposer d'ordre.
    for (let i = 0; i < 5; i++) {
      const a = ARENAS[i];
      const w = WEAPONS[a.weapon];
      if (!a.weapon || p.hasWeapon(a.weapon)) continue;
      const R = REGIONS[a.region];
      if (game.bossDefeated.has(a.id) && !game.takenPedestals.has(a.id)) return `Récupérez ${w.name} sur l'autel de ${a.name}, dans ${R.name}.`;
      if (!game.bossDefeated.has(a.id)) return `Arme originelle ${count}/5 — vainquez ${BOSSES[a.boss].name} dans ${R.name} pour obtenir ${w.name}.`;
    }
    return `Rassemblez les 5 Armes Originelles (${count}/5).`;
  }
  if (!game.godDefeated) {
    if (isRealmX(p.x)) return 'Défiez GOD dans sa demeure : survivez à ses six formes et frappez son cœur.'
    return 'Le portail de GOD est ouvert au sommet du Mont Émeraude (Forêt d’Émeraude).';
  }
  return 'Vous êtes le nouveau Dieu de PHYSICIA. Le mode Sandbox est débloqué.';
}

let minimapT = 0, slowT = 0;
function updateHUD(dt) {
  const p = game.player;
  el.level.textContent = String(p.level);
  const hpFrac = Math.max(0, Math.min(1, p.hp / p.maxHp));
  el.hpFill.style.width = `${(hpFrac * 100).toFixed(1)}%`;
  el.hpText.textContent = `${Math.max(0, Math.ceil(p.hp))} / ${p.maxHp}`;
  const vit = el.hpFill.parentElement.parentElement.parentElement;
  if (vit) vit.classList.toggle('low-hp', hpFrac < 0.3);
  el.stamFill.style.width = `${Math.max(0, Math.min(100, p.stamina))}%`;
  el.xpFill.style.width = `${Math.min(100, (p.xp / p.xpNeeded()) * 100).toFixed(1)}%`;
  el.shards.textContent = String(p.shards);
  el.potions.textContent = `${p.potions}/${p.maxPotions}`;

  const w = p.currentWeapon();
  if (w.id !== lastWeaponId) updateWeaponCard(w);
  else {
    // les dégâts peuvent changer (niveau, amélioration)
    const slot = p.weapons[p.equipped];
    const txt = `Dégâts ${Math.round(p.weaponDamage())}`;
    if (el.weaponDmg.textContent !== txt) el.weaponDmg.textContent = txt;
    const upg = slot && slot.upg ? `· Renforcée +${slot.upg}` : '';
    if (el.weaponUpg.textContent !== upg) el.weaponUpg.textContent = upg;
  }

  // Barre de boss (gardiens régionaux ou GOD)
  const b = game.activeBoss;
  const gb = game.godBattle;
  if (gb && gb.active && !gb.over) {
    const f = gb.currentForm();
    el.bossBar.classList.remove('hidden');
    const title = f.title;
    if (el.bossTitle.textContent !== title) el.bossTitle.textContent = title;
    if (el.bossName.textContent !== 'GOD') el.bossName.textContent = 'GOD';
    const remain = Math.max(0, 1 - gb.formT / Math.max(0.01, gb.formDur));
    el.bossFill.style.width = `${Math.max(0, Math.min(100, remain * 100)).toFixed(1)}%`;
    el.bossBar.classList.toggle('enraged', gb.form === 6);
  } else if (b && !b.dead && b.active) {
    el.bossBar.classList.remove('hidden');
    if (el.bossTitle.textContent !== b.def.title) el.bossTitle.textContent = b.def.title;
    if (el.bossName.textContent !== b.def.name) el.bossName.textContent = b.def.name;
    el.bossFill.style.width = `${Math.max(0, Math.min(100, (b.hp / b.maxHp) * 100)).toFixed(1)}%`;
    el.bossBar.classList.toggle('enraged', b.phase === 2);
  } else {
    el.bossBar.classList.add('hidden');
  }

  // Combo
  const comboOn = p.comboCount >= 2 && p.comboT > 0 && game.state === 'playing';
  el.combo.classList.toggle('hidden', !comboOn);
  if (comboOn) {
    el.comboN.textContent = `x${p.comboCount}`;
    el.combo.style.setProperty('--combo', Math.min(1, p.comboT / 2.6).toFixed(2));
  }

  // Libellé de région
  const R = REGIONS[regionIndexAt(p.x)];
  if (el.minimapLabel.textContent !== R.name) el.minimapLabel.textContent = R.name;

  slowT -= dt;
  if (slowT <= 0) {
    slowT = 0.12;
    const obj = computeObjective();
    if (el.objective.textContent !== obj) el.objective.textContent = obj;
  }
  minimapT -= dt;
  if (minimapT <= 0) {
    minimapT = 0.1;
    try { game.renderer.drawMinimap(el.minimap, game); } catch { /* canvas indisponible */ }
  }
}

// ─────────────────────────── Écrans & états ───────────────────────────
let mapReturnState = 'playing';
let inventoryReturnState = 'playing';
let dialogState = null;

function refreshInventory() {
  const p = game.player;
  const summary = [
    ['Niveau', String(p.level)],
    ['Éclats', String(p.shards)],
    ['Potions', `${p.potions}/${p.maxPotions}`],
    ['Originelles', `${p.originalsCount()} / 5`],
  ];
  el.invSummary.replaceChildren();
  for (const [k, v] of summary) {
    const box = document.createElement('div');
    box.className = 'inv-stat';
    const kk = document.createElement('small'); kk.textContent = k;
    const vv = document.createElement('b'); vv.textContent = v;
    box.append(kk, vv);
    el.invSummary.appendChild(box);
  }
  el.invWeapons.replaceChildren();
  p.weapons.forEach((slot, i) => {
    const w = WEAPONS[slot.id];
    if (!w) return;
    const r = RARITY[w.rarity] || RARITY[0];
    const col = w.glow || w.col || '#ffd479';
    const dmg = w.dmg + (slot.upg || 0) * 3 + levelDamageBonus(p.level);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `inv-item${i === p.equipped ? ' equipped' : ''}`;
    btn.style.setProperty('--ic', col);
    btn.dataset.weapon = w.id;
    btn.setAttribute('aria-pressed', i === p.equipped ? 'true' : 'false');

    const ico = document.createElement('span');
    ico.className = 'inv-ico'; ico.textContent = KIND_ICON[w.kind] || '⚔';
    const info = document.createElement('span');
    info.className = 'inv-info';
    const name = document.createElement('b'); name.textContent = w.name;
    const sub = document.createElement('small');
    sub.textContent = `${r.label} · Dégâts ${Math.round(dmg)}${slot.upg ? ` · +${slot.upg}` : ''}`;
    sub.style.color = r.color;
    info.append(name, sub);
    const badge = document.createElement('span');
    if (i === p.equipped) { badge.className = 'inv-badge'; badge.textContent = 'Équipée'; }
    else if (w.original !== undefined || ORIGINAL_IDS.includes(w.id)) { badge.className = 'inv-badge orig'; badge.textContent = '✦'; }
    btn.append(ico, info, badge);
    btn.addEventListener('click', () => {
      game.audio.play('click');
      p.equip(i);
      updateWeaponCard(p.currentWeapon());
      refreshInventory();
    });
    el.invWeapons.appendChild(btn);
  });
}

function openInventory(fromState = 'playing') {
  if (fromState !== 'playing' && fromState !== 'paused') return;
  inventoryReturnState = fromState === 'paused' ? 'paused' : 'playing';
  game.audio.play('click');
  refreshInventory();
  game.setState('inventory');
}
function closeInventory() {
  if (game.state !== 'inventory') return;
  game.audio.play('click');
  game.setState(inventoryReturnState);
}

function refreshPause() {
  const p = game.player;
  const owned = ORIGINAL_IDS.filter(id => p.hasWeapon(id)).length;
  const rows = [
    ['Région', REGIONS[game.region].name],
    ['Niveau', String(p.level)],
    ['Armes originelles', `${owned} / 5`],
    ['Temps de jeu', fmtTime(game.playTime)],
    ['Monstres vaincus', String(p.stats.kills || 0)],
    ['Éclats d\'éther', String(p.shards)],
  ];
  el.pauseSummary.replaceChildren();
  for (const [k, v] of rows) {
    const row = document.createElement('div');
    row.className = 'pause-row';
    const kk = document.createElement('span'); kk.textContent = k;
    const vv = document.createElement('b'); vv.textContent = v;
    row.append(kk, vv);
    el.pauseSummary.appendChild(row);
  }
  el.btnPauseSandbox.classList.toggle('hidden', !game.sandboxUnlocked());
  syncSoundUI();
}

function refreshTitle() {
  const d = game.readSaveData();
  el.btnContinue.classList.toggle('hidden', !d);
  if (d && d.player) {
    const owned = Array.isArray(d.player.weapons)
      ? d.player.weapons.filter(w => ORIGINAL_IDS.includes(w.id)).length : 0;
    const when = d.savedAt ? new Date(d.savedAt).toLocaleDateString('fr-FR') : '';
    el.saveInfo.textContent = `Sauvegarde : niveau ${d.player.level || 1} · ${owned}/5 armes originelles${d.godDefeated ? ' · Dieu de PHYSICIA' : ''} · ${fmtTime(d.playTime)}${when ? ' · ' + when : ''}`;
  } else {
    el.saveInfo.textContent = 'Aucune sauvegarde — commencez une nouvelle aventure.';
  }
  updateSandboxAvailability();
}

function updateSandboxAvailability() {
  const unlocked = game.sandboxUnlocked();
  el.btnTitleSandbox.classList.toggle('hidden', !unlocked);
  el.btnPauseSandbox.classList.toggle('hidden', !unlocked);
  el.btnEndingSandbox.classList.toggle('hidden', !unlocked);
  if (!unlocked && game.state === 'sandbox') closeSandbox();
}

function handleStateChange(state) {
  const inGame = state !== 'title';
  el.hud.classList.toggle('hidden', !inGame);
  el.screenTitle.classList.toggle('hidden', state !== 'title');
  el.screenPause.classList.toggle('hidden', state !== 'paused');
  el.screenMap.classList.toggle('hidden', state !== 'map');
  el.screenInventory.classList.toggle('hidden', state !== 'inventory');
  el.screenEnding.classList.toggle('hidden', state !== 'ending');
  el.screenSandbox.classList.toggle('hidden', state !== 'sandbox');
  if (state !== 'dialog') { el.dialog.classList.add('hidden'); dialogState = null; }
  document.body.classList.toggle('in-game', inGame);
  if (state === 'title') refreshTitle();
  if (state === 'paused') refreshPause();
  if (state === 'inventory') refreshInventory();
  if (state === 'map') {
    try { game.renderer.drawWorldMap(el.worldmap, game); } catch { /* canvas indisponible */ }
  }
  if (state === 'ending') updateSandboxAvailability();
  if (state === 'title' || state === 'paused') updateSandboxAvailability();
  if (state === 'playing') {
    // premier plan de jeu : s'assurer que rien ne recouvre l'écran
    el.btnMapClose && document.activeElement && document.activeElement.blur && document.activeElement.blur();
  }
}

function pauseGame() {
  if (game.state !== 'playing') return;
  game.audio.play('click');
  game.setState('paused');
}
function resumeGame() {
  if (game.state !== 'paused') return;
  game.audio.play('click');
  game.setState('playing');
}
function openMap(fromState = 'playing') {
  mapReturnState = fromState === 'paused' ? 'paused' : 'playing';
  game.audio.play('click');
  game.setState('map');
}
function closeMap() {
  if (game.state !== 'map') return;
  game.audio.play('click');
  game.setState(mapReturnState);
}
function closeDialog() {
  el.dialog.classList.add('hidden');
  dialogState = null;
  if (game.state === 'dialog') game.setState('playing');
}

// ─────────────────────────── Dialogues ───────────────────────────
function openDialogue(npc) {
  if (!npc) return;
  game.setState('dialog');
  el.dialogPortrait.textContent = npc.kind === 'smith' ? '⚒️' : '🧙';
  el.dialogTitle.textContent = npc.name;
  if (npc.kind === 'smith') {
    dialogState = { npc, kind: 'smith' };
    renderSmithDialog();
  } else {
    const lines = NPC_DIALOGS[npc.dialog] || ['...'];
    dialogState = { npc, kind: 'elder', lines, index: 0 };
    renderElderDialog();
  }
  el.dialog.classList.remove('hidden');
}

// ─────────────────────────── Rencontre avec GOD ───────────────────────────
function openGodDialogue() {
  if (!dialogState || dialogState.kind !== 'god') {
    dialogState = { kind: 'god', mode: 'intro', index: 0 };
  } else if (dialogState.kind === 'god' && dialogState.mode === 'decline') {
    dialogState = { kind: 'god', mode: 'intro', index: 2 };
  }
  game.setState('dialog');
  el.dialogPortrait.textContent = '👑';
  el.dialogTitle.textContent = 'GOD';
  el.dialog.classList.remove('hidden');
  renderGodDialog();
}

function renderGodDialog() {
  const d = dialogState;
  if (!d || d.kind !== 'god') return;
  el.dialogOptions.replaceChildren();
  if (d.mode === 'intro') {
    const lines = [GOD_LINES.intro1, GOD_LINES.intro2, GOD_LINES.intro3];
    el.dialogText.textContent = lines[d.index];
    if (d.index < 2) {
      addDialogOption('Écouter', 'btn-primary btn-sm', () => { d.index++; renderGodDialog(); });
      addDialogOption('Refuser', 'btn-ghost btn-sm', () => {
        d.mode = 'decline';
        showToast(GOD_LINES.decline, 'info');
        renderGodDialog();
      });
    } else {
      addDialogOption('Oui, je souhaite te combattre.', 'btn-primary btn-sm', () => {
        d.mode = 'accept'; d.index = 0; renderGodDialog();
      });
      addDialogOption('Non, pas maintenant.', 'btn-ghost btn-sm', () => {
        d.mode = 'decline';
        showToast(GOD_LINES.decline, 'info');
        renderGodDialog();
      });
    }
  } else if (d.mode === 'decline') {
    el.dialogText.textContent = GOD_LINES.decline;
    addDialogOption("S'incliner et partir", 'btn-primary btn-sm', () => closeDialog());
  } else if (d.mode === 'accept') {
    const lines = [GOD_LINES.accept1, GOD_LINES.accept2, GOD_LINES.accept3, GOD_LINES.accept4, GOD_LINES.accept5];
    el.dialogText.textContent = lines[d.index];
    if (d.index < lines.length - 1) {
      addDialogOption(d.index === 0 ? '…' : 'Écouter', 'btn-primary btn-sm', () => { d.index++; renderGodDialog(); });
      addDialogOption('Renoncer', 'btn-ghost btn-sm', () => {
        d.mode = 'decline';
        showToast(GOD_LINES.decline, 'info');
        renderGodDialog();
      });
    } else {
      addDialogOption('Commencer le combat', 'btn-primary btn-sm', () => {
        closeDialog();
        game.startGodBattle();
      });
      addDialogOption('Renoncer', 'btn-ghost btn-sm', () => {
        d.mode = 'decline';
        showToast(GOD_LINES.decline, 'info');
        renderGodDialog();
      });
    }
  }
}

// ─────────────────────────── Mode Sandbox ───────────────────────────
let sandboxReturnState = 'playing';
let sandboxBuilt = false;
const SPOT_DESC = [
  'Prairie de départ — Forêt d’Émeraude',
  'Village enneigé de la Toundra d’Argent',
  'Oasis et mesas du Désert d’Ocre',
  'Village d’altitude des Monts Célestes',
  'Camp de la Terre de Braise',
  'Plateau du portail de GOD',
  'Demeure de GOD — salle du trône',
];

function buildSandboxList() {
  if (sandboxBuilt) return;
  sandboxBuilt = true;
  el.sandboxList.replaceChildren();
  SANDBOX_SPOTS.forEach((spot, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sandbox-spot';
    const t = document.createElement('span'); t.textContent = spot.name;
    const sm = document.createElement('small'); sm.textContent = SPOT_DESC[i] || `Position ${Math.round(spot.x)}`;
    b.append(t, sm);
    b.addEventListener('click', (e) => {
      e.currentTarget.blur();
      game.audio.play('click');
      if (game.sandboxTeleport(spot)) el.screenSandbox.classList.add('hidden');
    });
    el.sandboxList.appendChild(b);
  });
}

function refreshSandbox() {
  buildSandboxList();
  el.btnSandboxGod.textContent = `Invulnérabilité divine : ${game.godMode ? 'activée' : 'désactivée'}`;
  el.btnSandboxGod.classList.toggle('btn-primary', !!game.godMode);
  el.btnSandboxGod.classList.toggle('btn-ghost', !game.godMode);
}

function openSandbox(fromState = 'playing') {
  if (!game.sandboxUnlocked()) {
    showToast('Le mode Sandbox est débloqué après avoir vaincu GOD.', 'warn');
    return;
  }
  // Depuis l'écran titre, on restaure d'abord la sauvegarde divine avant d'ouvrir le Sandbox.
  if (fromState === 'title') {
    if (!game.loadGame()) return;
    fromState = 'playing';
  }
  sandboxReturnState = fromState === 'ending' ? 'playing' : fromState;
  game.audio.play('click');
  refreshSandbox();
  game.setState('sandbox');
  refreshSandbox();
}

function closeSandbox() {
  if (game.state !== 'sandbox') return;
  game.audio.play('click');
  const back = sandboxReturnState;
  if (back === 'paused' && !game.sandboxUnlocked()) { game.setState('playing'); return; }
  game.setState(back);
}

function addDialogOption(label, cls, onClick, disabled = false) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `btn ${cls}`;
  b.textContent = label;
  b.disabled = disabled;
  b.addEventListener('click', (e) => {
    e.currentTarget.blur();
    game.audio.play('click');
    onClick();
  });
  el.dialogOptions.appendChild(b);
}

function renderElderDialog() {
  const d = dialogState;
  if (!d) return;
  el.dialogText.textContent = d.lines[d.index];
  el.dialogOptions.replaceChildren();
  if (d.index < d.lines.length - 1) {
    addDialogOption(d.index === 0 ? 'Écouter la suite' : 'Continuer', 'btn-primary btn-sm', () => {
      d.index++;
      renderElderDialog();
    });
    addDialogOption('Fermer', 'btn-ghost btn-sm', closeDialog);
  } else {
    addDialogOption('Merci, ancien', 'btn-primary btn-sm', closeDialog);
  }
}

function renderSmithDialog() {
  const p = game.player;
  const w = p.currentWeapon();
  const cost = game.smithCost();
  el.dialogOptions.replaceChildren();
  if (w.kind === 'fist') {
    el.dialogText.textContent = "Vos poings nus ne peuvent pas être renforcés. Trouvez une arme dans un coffre ou sur l'autel d'un gardien vaincu, puis revenez me voir.";
    addDialogOption('Fermer', 'btn-ghost btn-sm', closeDialog);
    return;
  }
  const upg = p.weapons[p.equipped].upg || 0;
  const afford = p.shards >= cost;
  el.dialogText.textContent = `${w.name} — niveau ${upg}. Le renforcement suivant ajoute +3 dégâts pour ${cost} éclats d'éther. Vous en possédez ${p.shards}.`;
  addDialogOption(`Renforcer (${cost} éclats)`, 'btn-primary btn-sm', () => {
    const res = game.upgradeEquipped();
    if (res && res.ok) {
      updateWeaponCard(p.currentWeapon());
      renderSmithDialog();
    } else if (res && res.reason) {
      showToast(res.reason, 'warn');
    }
  }, !afford);
  addDialogOption('Fermer', 'btn-ghost btn-sm', closeDialog);
}

// ─────────────────────────── Fin de partie ───────────────────────────
function showEnding() {
  const p = game.player;
  const st = p.stats || {};
  const rows = [
    ['Temps de jeu', fmtTime(game.playTime)],
    ['Niveau atteint', String(p.level)],
    ['Monstres vaincus', String(st.kills || 0)],
    ['Gardiens vaincus', String(st.bosses || 0)],
    ['Coffres ouverts', String(st.chests || 0)],
    ['Éclats d\'éther', String(p.shards)],
    ['Chutes', String(st.deaths || 0)],
    ['Armes originelles', '5 / 5'],
    ['Statut', 'Nouveau Dieu'],
  ];
  el.endingStats.replaceChildren();
  for (const [k, v] of rows) {
    const box = document.createElement('div');
    box.className = 'ending-stat';
    const b = document.createElement('b'); b.textContent = v;
    const s = document.createElement('span'); s.textContent = k;
    box.append(b, s);
    el.endingStats.appendChild(box);
  }
}

// ─────────────────────────── Branchement des hooks ───────────────────────────
game.onToast = showToast;
game.onBanner = showBanner;
game.onStateChange = handleStateChange;
game.onWeaponChanged = (w) => updateWeaponCard(w);
game.onRelicsChanged = updateRelics;
game.onOpenDialogue = openDialogue;
game.onOpenGodDialog = openGodDialogue;
game.onEnding = showEnding;
game.onSandboxChanged = updateSandboxAvailability;
game.onRegionChanged = (idx, R) => {
  if (el.minimapLabel) el.minimapLabel.textContent = R.name;
};

// ─────────────────────────── Boucle d'interface ───────────────────────────
let wasTouch = false;
game.onFrame = (dt) => {
  const inp = game.input;
  if (inp.isTouch && !wasTouch) {
    wasTouch = true;
    document.body.classList.add('is-touch');
  }
  const s = game.state;

  // Raccourcis globaux
  if (inp.wasPressed('Escape')) {
    if (s === 'playing') pauseGame();
    else if (s === 'paused') resumeGame();
    else if (s === 'map') closeMap();
    else if (s === 'inventory') closeInventory();
    else if (s === 'sandbox') closeSandbox();
    else if (s === 'dialog') closeDialog();
  }
  if (inp.wasPressed('KeyI') || inp.touch.inventory) {
    if (s === 'playing') openInventory('playing');
    else if (s === 'paused') openInventory('paused');
    else if (s === 'inventory') closeInventory();
  }
  if (inp.wasPressed(['Tab', 'KeyM'])) {
    if (s === 'playing' || s === 'paused') openMap(s);
    else if (s === 'map') closeMap();
  }

  if (s !== 'title') updateHUD(dt);
};

// ─────────────────────────── Événements UI ───────────────────────────
el.btnNew.addEventListener('click', () => {
  el.btnNew.blur();
  game.audio.unlock();
  game.audio.play('click');
  game.newGame();
});
el.btnContinue.addEventListener('click', () => {
  el.btnContinue.blur();
  game.audio.unlock();
  game.audio.play('click');
  game.continueGame();
});
el.hudSound.addEventListener('click', (e) => { e.currentTarget.blur(); toggleSound(); });
el.btnPauseSound.addEventListener('click', (e) => { e.currentTarget.blur(); toggleSound(); });
el.hudMap.addEventListener('click', (e) => { e.currentTarget.blur(); if (game.state === 'playing' || game.state === 'paused') openMap(game.state); });
el.hudPause.addEventListener('click', (e) => { e.currentTarget.blur(); pauseGame(); });
el.btnResume.addEventListener('click', (e) => { e.currentTarget.blur(); resumeGame(); });
el.btnPauseInventory.addEventListener('click', (e) => { e.currentTarget.blur(); openInventory('paused'); });
el.btnInvClose.addEventListener('click', (e) => { e.currentTarget.blur(); closeInventory(); });
el.btnPauseMap.addEventListener('click', (e) => { e.currentTarget.blur(); openMap('paused'); });
el.btnPauseSave.addEventListener('click', (e) => { e.currentTarget.blur(); game.saveGame(true); });
el.btnPauseQuit.addEventListener('click', (e) => {
  e.currentTarget.blur();
  game.saveGame();
  el.screenEnding.classList.add('hidden');
  el.dialog.classList.add('hidden');
  dialogState = null;
  game.enterTitle();
  refreshTitle();
});
el.btnTitleSandbox.addEventListener('click', (e) => { e.currentTarget.blur(); game.audio.unlock(); openSandbox('title'); });
el.btnPauseSandbox.addEventListener('click', (e) => { e.currentTarget.blur(); openSandbox('paused'); });
el.btnEndingSandbox.addEventListener('click', (e) => { e.currentTarget.blur(); openSandbox('ending'); });
el.btnSandboxClose.addEventListener('click', (e) => { e.currentTarget.blur(); closeSandbox(); });
el.btnSandboxGod.addEventListener('click', (e) => {
  e.currentTarget.blur();
  game.sandboxSetGodMode(!game.godMode);
  refreshSandbox();
});
el.btnMapClose.addEventListener('click', (e) => { e.currentTarget.blur(); closeMap(); });
el.btnEndingContinue.addEventListener('click', (e) => {
  e.currentTarget.blur();
  game.audio.play('click');
  if (game.state === 'ending') game.setState('playing');
});

// Clic sur l'état du son dans l'écran titre
if (el.titleSound) {
  el.titleSound.style.cursor = 'pointer';
  el.titleSound.addEventListener('click', toggleSound);
}

// ─────────────────────────── Démarrage ───────────────────────────
syncSoundUI();
buildSandboxList();
refreshTitle();
updateSandboxAvailability();
updateWeaponCard(game.player.currentWeapon());
updateRelics();
handleStateChange(game.state);
game.start();
