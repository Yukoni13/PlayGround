/* Interface : HUD, carte des régions, statistiques, arsenal, pause et résultats */
(function () {
  const SF = window.SF;
  const G = SF.Game;
  const Save = SF.Save;
  const UI = (SF.UI = SF.UI || {});

  const $ = (id) => document.getElementById(id);
  const MODE_NAMES = ['MODE AVANCÉ', 'MODE SIMPLIFIÉ', 'MODE DIRECT'];
  const MODE_SHORT = ['Avancé', 'Simplifié', 'Direct'];
  const MODE_HINTS = [
    'Gauche bouger · Droit viser/frapper',
    'Gauche bouger + frapper auto',
    'Tap gauche prise · Droit : éclair / 2× boule',
  ];

  let initialized = false;
  let toastTimer = null;
  let hurtTimer = null;
  let resetArmTimer = null;
  let currentScreen = 'home';
  let currentResult = null;
  let arsenalSelected = null;
  UI.paused = false;
  UI.inGame = false;

  const textCache = {};
  const widthCache = {};

  function setText(id, value) {
    const el = $(id);
    if (!el) return;
    if (textCache[id] !== value) { el.textContent = value; textCache[id] = value; }
  }
  function setWidth(id, pct) {
    const el = $(id);
    if (!el) return;
    const v = Math.max(0, Math.min(100, pct)).toFixed(1) + '%';
    if (widthCache[id] !== v) { el.style.width = v; widthCache[id] = v; }
  }
  function fmtNum(v) {
    if (!isFinite(v)) return '0';
    return v >= 100 ? String(Math.round(v)) : String(Math.round(v * 10) / 10);
  }
  function fmtTime(s) {
    const sec = Math.max(0, Math.floor(s || 0));
    return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
  }
  function clickSound() {
    if (SF.sound && SF.sound.enabled && SF.sound.click) SF.sound.click();
  }
  function hideOverlay(id) {
    const el = $(id);
    if (el) el.classList.add('hidden');
  }
  function showOverlay(id) {
    const el = $(id);
    if (el) el.classList.remove('hidden');
  }
  function updateSoundBtn() {
    const btn = $('soundBtn');
    if (!btn) return;
    const on = Save.data ? Save.data.sound !== false : true;
    btn.textContent = on ? '🔊' : '🔇';
    btn.title = on ? 'Couper le son' : 'Activer le son';
  }

  // ------------------------------------------------------------ MODES / AIDE
  function modeHelpHtml(mode) {
    const common = '<li><b>DASH</b> : esquive rapide dans la direction du joystick gauche (sinon le regard).</li>' +
      '<li><b>PRISE</b> : ramasser / lancer / traîner un objet ou une arme ; maintenir pour traîner, relâcher pour lâcher.</li>';
    if (mode === 0) {
      return '<ul class="helpList">' +
        '<li><b>Joystick gauche</b> : déplacer ; pousser vers le haut pour sauter, vers le bas pour chuter vite.</li>' +
        '<li><b>Joystick droit</b> : orienter l’arme et frapper par élan (masse et vitesse comptent).</li>' +
        '<li><b>TIR</b> : armes à distance ; maintenir pour charger la boule de la hache électrique, relâcher pour la lancer (appui bref = éclair).</li>' +
        common + '</ul>';
    }
    if (mode === 1) {
      return '<ul class="helpList">' +
        '<li><b>Joystick gauche</b> : déplacer et faire osciller l’arme automatiquement ; haut = saut.</li>' +
        '<li><b>TIR</b> : armes à distance ; maintenir pour charger la boule de la hache électrique, relâcher pour la lancer (appui bref = éclair).</li>' +
        common + '</ul>';
    }
    return '<ul class="helpList">' +
      '<li><b>Joystick gauche</b> : déplacer ; <b>appui bref</b> = prise / lancer / relâcher (glisser pour traîner un objet lourd).</li>' +
      '<li><b>Joystick droit</b> : appui bref = éclair (Hache de guerre électrique) ; <b>double appui puis maintenir</b> = charger la boule, viser et relâcher pour la lancer.</li>' +
      '<li><b>TIR</b> : armes à feu ; <b>PRISE / DASH</b> restent actifs.</li>' +
      common + '</ul>';
  }

  function syncModeUI(m) {
    const mode = Math.max(0, Math.min(2, Number(m) || 0));
    document.body.dataset.mode = String(mode);
    const controls = $('controls');
    if (controls) controls.dataset.mode = String(mode);
    setText('modeBtn', MODE_NAMES[mode]);
    const joyLabel = mode === 0 ? 'VISÉE / ARMES' : mode === 1 ? 'AUTO' : (window.innerWidth < 430 ? 'TAP ÉCLAIR · 2× BOULE' : 'ÉCLAIR · 2× BOULE');
    setText('joyRLabel', joyLabel);
    setText('controlHint', MODE_HINTS[mode]);
    if (UI.paused) {
      const help = $('pauseHelp');
      if (help) help.innerHTML = '<h3>Commandes — ' + MODE_SHORT[mode] + '</h3>' + modeHelpHtml(mode);
    }
    if (currentScreen === 'settings' && !$('menu').classList.contains('hidden') && !$('screenSettings').classList.contains('hidden')) {
      renderSettings();
    }
  }

  function cycleMode() {
    if (!SF.Input) return;
    const next = (SF.Input.mode + 1) % 3;
    SF.Input.setMode(next, { save: true });
    clickSound();
    UI.toast(MODE_NAMES[next] + ' — ' + MODE_HINTS[next]);
  }

  // ------------------------------------------------------------ NAVIGATION MENU
  function isUnlocked(stageId) {
    const idx = SF.STAGES.findIndex((s) => s.id === stageId);
    if (idx < 0) return false;
   micro   if (idx光圈) return true;
    return !!Save.data.cle Putnam[stageId] || !!Save.data.cleared[SF.STAGES[idx - 1].id];
  }
})();
