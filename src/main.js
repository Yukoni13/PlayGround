// Physicia — point d'entrée : interface, HUD, menus, dialogues et boucle de jeu
import { Game } from './game.js';
import { REGIONS, WEAPONS, RARITY, ORIGINAL_IDS, NPC_DIALOGS } from './config.js';
import { ARENAS, regionIndexAt } from './world.js';

const $ = (id) => document.getElementById(id);
const SOUND_KEY = 'physicia_sound_v1';

const canvas = $('game-canvas');
const game = new Game(canvas);
window.__game = game;

// ─────────────────────────── Références DOM ───────────────────────────
const el = {
  hud: $('hud'), screenTitle: $('screen-title'), screenPause: $('screen-pause'),
  screenMap: $('screen-map'), screenEnding: $('screen-ending'), dialog: $('dialog'),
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
  endingStats: $('ending-stats'), btnEndingContinue: $('btn-ending-continue'),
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
  info: '✦', loot: '🎁', origin: '✦', boss: '☠', level: '★', warn: '⚠', save: '💾',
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
  while (el.toasts.children.length > 5) el.toasts.firstElementChild.remove();
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => {
    t.classList.remove('show'); t.classList.add('out');
    setTimeout(() => t.remove(), 420);
  }, 4400);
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

function updateOriginals() {
  const p = game.player;
  let n = 0;
  document.querySelectorAll('.origin-pip').forEach((pip, i) => {
    const has = p.hasWeapon(ORIGINAL_IDS[i]);
    pip.classList.toggle('done', has);
    if (has) n++;
  });
  const total = ORIGINAL_IDS.length;
  el.origCount.textContent = `${n} / ${total}`;
  el.origCount.classList.toggle('complete', n >= total);
}

function computeObjective() {
  const p = game.player;
  const total = ARENAS.length;
  const down = ARENAS.filter(a => game.bossDefeated.has(a.id)).length;
  if (down >= total) {
    return 'Les cinq gardiens sont vaincus : Physicia est libérée. Explorez les cinq régions à votre guise.';
  }
  // Autel prêt : proposer le plus proche, sans imposer d'ordre entre les régions.
  let ready = null, readyDist = Infinity;
  for (const a of ARENAS) {
    if (!a.weapon || game.takenPedestals.has(a.id) || !game.bossDefeated.has(a.id) || p.hasWeapon(a.weapon)) continue;
    const d = Math.abs(p.x - (a.x + 260));
    if (d < readyDist) { readyDist = d; ready = a; }
  }
  if (ready) {
    const w = WEAPONS[ready.weapon];
    return `Récupérez ${w.name} sur l'autel de ${ready.name}, en ${REGIONS[ready.region].name}.`;
  }
  const originals = ORIGINAL_IDS.filter(id => p.hasWeapon(id)).length;
  return `Explorez librement les cinq régions et défiez leurs gardiens (${down}/${total}) : aucune porte, aucun ordre imposé. Armes originelles : ${originals}/${ORIGINAL_IDS.length}.`;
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

  // Barre de boss
  const b = game.activeBoss;
  if (b && !b.dead && b.active) {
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
let dialogState = null;

function refreshPause() {
  const p = game.player;
  const owned = ORIGINAL_IDS.filter(id => p.hasWeapon(id)).length;
  const rows = [
    ['Région', REGIONS[regionIndexAt(p.x)].name],
    ['Niveau', String(p.level)],
    ['Armes originelles', `${owned} / ${ORIGINAL_IDS.length}`],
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
  syncSoundUI();
}

function refreshTitle() {
  const d = game.readSaveData();
  el.btnContinue.classList.toggle('hidden', !d);
  if (d && d.player) {
    const owned = Array.isArray(d.player.weapons)
      ? d.player.weapons.filter(w => ORIGINAL_IDS.includes(w.id)).length : 0;
    const when = d.savedAt ? new Date(d.savedAt).toLocaleDateString('fr-FR') : '';
    el.saveInfo.textContent = `Sauvegarde : niveau ${d.player.level || 1} · ${owned}/${ORIGINAL_IDS.length} armes originelles · ${fmtTime(d.playTime)}${when ? ' · ' + when : ''}`;
  } else {
    el.saveInfo.textContent = 'Aucune sauvegarde — commencez une nouvelle aventure.';
  }
}

function handleStateChange(state) {
  const inGame = state !== 'title';
  el.hud.classList.toggle('hidden', !inGame);
  el.screenTitle.classList.toggle('hidden', state !== 'title');
  el.screenPause.classList.toggle('hidden', state !== 'paused');
  el.screenMap.classList.toggle('hidden', state !== 'map');
  el.screenEnding.classList.toggle('hidden', state !== 'ending');
  if (state !== 'dialog') { el.dialog.classList.add('hidden'); dialogState = null; }
  document.body.classList.toggle('in-game', inGame);
  if (state === 'title') refreshTitle();
  if (state === 'paused') refreshPause();
  if (state === 'map') {
    try { game.renderer.drawWorldMap(el.worldmap, game); } catch { /* canvas indisponible */ }
  }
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
game.onOriginalsChanged = updateOriginals;
game.onOpenDialogue = openDialogue;
game.onEnding = showEnding;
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
    else if (s === 'dialog') closeDialog();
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
refreshTitle();
updateWeaponCard(game.player.currentWeapon());
updateOriginals();
handleStateChange(game.state);
game.start();
