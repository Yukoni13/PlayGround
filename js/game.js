/* FOOT FIVE — application : écrans, entrées tactiles/clavier, boucle de jeu */
(function () {
  'use strict';

  const C = window.F5Config;
  const { TEAMS, KITS, DIFFICULTIES, MATCH } = C;
  const Sound = window.F5Sound;
  const Renderer = window.F5Renderer;
  const Engine = window.F5Engine;

  const $ = (sel) => document.querySelector(sel);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function parseHex(hex) {
    const h = (hex || '#ffffff').replace('#', '');
    const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
    return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)];
  }
  function rgba(hex, a) {
    const [r, g, b] = parseHex(hex);
    return `rgba(${r},${g},${b},${a})`;
  }
  function mixHex(hex, target, amount) {
    const src = parseHex(hex);
    const out = src.map((v, i) => Math.round(v + (target[i] - v) * amount));
    return '#' + out.map((v) => clamp(v, 0, 255).toString(16).padStart(2, '0')).join('');
  }

  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw == null ? fallback : JSON.parse(raw);
      } catch (e) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (e) {}
    },
  };

  const defaultRecord = { played: 0, wins: 0, draws: 0, losses: 0, gf: 0, ga: 0 };

  const state = {
    screen: 'home',
    kit: 'neon',
    diff: 'pro',
    engine: null,
    attract: null,
    goalLog: [],
    recorded: false,
    countShown: null,
    uiMode: '',
    uiGolden: null,
    lastShoutAt: 0,
    lastPassShout: 0,
    attractTimer: null,
    bannerTimer: null,
    shoutTimer: null,
    resultTimer: null,
    scorePopTimer: [null, null],
    helpOpen: false,
  };

  const joy = { active: false, id: null, baseX: 0, baseY: 0, vx: 0, vy: 0, R: 46 };
  const keys = new Set();

  let sound;
  let renderer;
  let els = {};

  /* ============================================================ */
  /* Maillots (SVG)                                                */
  /* ============================================================ */

  function jerseySVG(kit) {
    const p = kit.primary;
    const s = kit.secondary;
    const a = kit.accent;
    const n = kit.number;
    const stroke = 'rgba(3,12,18,0.35)';
    return (
      `<svg viewBox="0 0 64 60" aria-hidden="true" focusable="false">` +
      `<path d="M21 7.5 L8.5 13 L1.5 24.5 L11.5 31 L17.5 23.5 Z" fill="${s}" stroke="${stroke}" stroke-width="1" stroke-linejoin="round"/>` +
      `<path d="M43 7.5 L55.5 13 L62.5 24.5 L52.5 31 L46.5 23.5 Z" fill="${s}" stroke="${stroke}" stroke-width="1" stroke-linejoin="round"/>` +
      `<path d="M21 7.5 Q32 14.5 43 7.5 L47 11.5 L47 53.5 Q32 58.5 17 53.5 L17 11.5 Z" fill="${p}" stroke="${stroke}" stroke-width="1" stroke-linejoin="round"/>` +
      `<path d="M26 8.7 Q32 15.3 38 8.7 L35.4 7.4 Q32 11 28.6 7.4 Z" fill="${a}"/>` +
      `<path d="M17 45.5 Q32 50 47 45.5 L47 53.5 Q32 58.5 17 53.5 Z" fill="${s}" opacity="0.92"/>` +
      `<text x="32" y="38" text-anchor="middle" font-family="'Lilita One','Arial Black',sans-serif" font-size="20" fill="${n}">10</text>` +
      `</svg>`
    );
  }

  /* ============================================================ */
  /* Construction de l'accueil                                     */
  /* ============================================================ */

  function buildKits() {
    els.kits.innerHTML = '';
    Object.values(KITS).forEach((kit) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'kit-card';
      b.dataset.kit = kit.id;
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-label', 'Maillot ' + kit.label);
      b.style.setProperty('--kc', kit.ui);
      b.style.setProperty('--kg', kit.glow);
      b.innerHTML = jerseySVG(kit) + `<span>${kit.label}</span>`;
      b.addEventListener('click', () => selectKit(kit.id));
      els.kits.appendChild(b);
    });
  }

  function buildDiffs() {
    els.diffs.innerHTML = '';
    Object.values(DIFFICULTIES).forEach((d) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'diff-btn';
      b.dataset.diff = d.id;
      b.setAttribute('role', 'radio');
      b.textContent = d.label;
      b.addEventListener('click', () => selectDiff(d.id));
      els.diffs.appendChild(b);
    });
  }

  function selectKit(id, silent) {
    if (!KITS[id]) return;
    state.kit = id;
    store.set('footfive.kit', id);
    if (!silent) sound.select();
    refreshKitUI();
    if (state.screen === 'home') startAttract();
  }

  function selectDiff(id, silent) {
    if (!DIFFICULTIES[id]) return;
    state.diff = id;
    store.set('footfive.diff', id);
    if (!silent) sound.select();
    refreshDiffUI();
  }

  function refreshKitUI() {
    const kit = KITS[state.kit];
    const root = document.documentElement.style;
    root.setProperty('--accent', kit.ui);
    root.setProperty('--accent-light', mixHex(kit.ui, [255, 255, 255], 0.5));
    root.setProperty('--accent-deep', mixHex(kit.ui, [0, 0, 0], 0.2));
    root.setProperty('--accent-dark', mixHex(kit.ui, [0, 0, 0], 0.55));
    root.setProperty('--kg', kit.glow);
    els.kitName.textContent = kit.label;
    els.kits.querySelectorAll('.kit-card').forEach((el) => {
      const on = el.dataset.kit === state.kit;
      el.classList.toggle('selected', on);
      el.setAttribute('aria-checked', on ? 'true' : 'false');
    });
  }

  function refreshDiffUI() {
    const d = DIFFICULTIES[state.diff];
    els.diffDesc.textContent = d.desc;
    els.diffs.querySelectorAll('.diff-btn').forEach((el) => {
      const on = el.dataset.diff === state.diff;
      el.classList.toggle('selected', on);
      el.setAttribute('aria-checked', on ? 'true' : 'false');
    });
  }

  function updateRecordUI() {
    const r = Object.assign({}, defaultRecord, store.get('footfive.record', defaultRecord));
    if (!r.played) {
      els.record.textContent = 'BILAN · PREMIER MATCH';
    } else {
      els.record.innerHTML = `BILAN · ${r.wins} V ${r.draws} N ${r.losses} D<br>${r.gf} BUTS MARQUÉS · ${r.ga} ENCAISSÉS`;
    }
  }

  /* ============================================================ */
  /* Mode attractif (fond de l'accueil)                            */
  /* ============================================================ */

  function startAttract() {
    clearTimeout(state.attractTimer);
    const e = new Engine({ kit: state.kit, difficulty: 'pro', autoHome: true });
    e.onEvent = (name) => {
      if (name === 'fulltime') {
        clearTimeout(state.attractTimer);
        state.attractTimer = setTimeout(() => {
          if (state.screen === 'home') startAttract();
        }, 1300);
      }
    };
    e.startPlay();
    state.attract = e;
  }

  /* ============================================================ */
  /* HUD                                                           */
  /* ============================================================ */

  function resetHud(e) {
    els.sbHome.textContent = '0';
    els.sbAway.textContent = '0';
    els.sbHome.classList.remove('pop');
    els.sbAway.classList.remove('pop');
    els.sbTime.textContent = '1:30';
    els.sbPhase.textContent = '1RE PÉRIODE';
    els.scoreboard.classList.remove('golden');
    els.sbHomeBadge.textContent = TEAMS.home.code;
    els.sbAwayBadge.textContent = TEAMS.away.code;
    els.sbHomeBadge.style.background = e.kit.ui;
    els.sbHomeBadge.style.color = e.kit.number || '#06151f';
    state.uiMode = '';
    state.uiGolden = null;
    hideBanner();
    hideShout();
    els.btnShoot.classList.remove('charging', 'held');
    els.btnShoot.style.setProperty('--charge', '0');
    els.shout.className = 'shout';
  }

  function updateHudLive(e) {
    const sec = Math.max(0, Math.ceil(e.time));
    const txt = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
    if (els.sbTime.textContent !== txt) els.sbTime.textContent = txt;

    const golden = !!e.golden;
    if (state.uiGolden !== golden) {
      state.uiGolden = golden;
      els.scoreboard.classList.toggle('golden', golden);
      els.sbPhase.textContent = golden ? 'BUT EN OR' : e.time > 45 ? '1RE PÉRIODE' : '2E PÉRIODE';
    }
    if (!golden) {
      const ph = e.time > 45 ? '1RE PÉRIODE' : '2E PÉRIODE';
      if (els.sbPhase.textContent !== ph) els.sbPhase.textContent = ph;
    }

    // Mode des boutons
    let mode = e.getMode();
    let shootLabel = 'TIR';
    let shootSub = 'MAINTENIR';
    let passLabel = 'PASSE';
    let passDisabled = false;
    if (mode === 'defense') {
      shootLabel = 'TACLE';
      shootSub = 'APPUI';
      passLabel = 'CHANGER';
    } else if (mode === 'flight') {
      shootLabel = 'TIR';
      shootSub = 'REPRENDRE';
      passLabel = 'PASSE';
      passDisabled = true;
    }
    const sig = mode + '|' + passDisabled;
    if (state.uiMode !== sig) {
      state.uiMode = sig;
      els.controls.dataset.mode = mode;
      els.shootLabel.textContent = shootLabel;
      els.shootSub.textContent = shootSub;
      els.passLabel.textContent = passLabel;
      els.passLabel.classList.toggle('long', passLabel.length > 5);
      els.btnPass.classList.toggle('disabled', passDisabled);
    }

    const charging = e.charging && e.charge > 0.01;
    els.btnShoot.classList.toggle('charging', charging);
    els.btnShoot.style.setProperty('--charge', clamp(e.charge || 0, 0, 1).toFixed(2));
  }

  function setScore(team, value, pop) {
    const el = team === 0 ? els.sbHome : els.sbAway;
    el.textContent = String(value);
    if (pop) {
      el.classList.remove('pop');
      void el.offsetWidth;
      el.classList.add('pop');
    }
  }

  function showBanner(opts) {
    clearTimeout(state.bannerTimer);
    const { title, sub, cls, duration } = opts;
    els.banner.className = 'banner show ' + (cls || '');
    els.banner.innerHTML =
      `<span class="b-title">${title}</span>` + (sub ? `<span class="b-sub">${sub}</span>` : '');
    state.bannerTimer = setTimeout(() => {
      els.banner.className = 'banner';
    }, duration || 1800);
  }

  function hideBanner() {
    clearTimeout(state.bannerTimer);
    els.banner.className = 'banner';
  }

  function showShout(text, tone) {
    clearTimeout(state.shoutTimer);
    els.shout.textContent = text;
    els.shout.className = 'shout show' + (tone ? ' ' + tone : '');
    state.shoutTimer = setTimeout(() => {
      els.shout.className = 'shout';
    }, 2800);
  }

  function hideShout() {
    clearTimeout(state.shoutTimer);
    els.shout.className = 'shout';
  }

  function say(text, opts = {}) {
    const now = performance.now();
    const minGap = opts.minGap == null ? 2600 : opts.minGap;
    if (!opts.force && now - state.lastShoutAt < minGap) return;
    // On ne bavarde pas par-dessus une célébration de but
    if (!opts.force && state.engine && state.engine.phase === 'celebrate') return;
    state.lastShoutAt = now;
    showShout(text, opts.tone);
  }

  function vibrate(pattern) {
    try {
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch (e) {}
  }

  /* ============================================================ */
  /* Événements du moteur                                          */
  /* ============================================================ */

  function onEngineEvent(name, data) {
    const e = state.engine;
    if (!e) return;
    switch (name) {
      case 'kickoff':
        if (!data.opening) {
          showBanner({ title: 'PRÊT ?', cls: 'ready', duration: 850 });
        }
        break;
      case 'go':
        sound.whistle(false);
        showBanner({ title: "C'EST PARTI !", cls: 'go', duration: 950 });
        hideShout();
        break;
      case 'goal':
        onGoal(data);
        break;
      case 'save':
        onSave(data);
        break;
      case 'post':
        sound.post();
        vibrate(35);
        say('Poteau ! Le cadre tremble encore !', { tone: 'urgent', force: true });
        break;
      case 'board':
        sound.bounce();
        break;
      case 'shot': {
        const pw = 0.55 + 0.45 * (data.power || 0.7);
        sound.kick(pw);
        if (data.isUser) {
          vibrate(18);
          if (data.power > 0.82) say(`Frappe puissante de ${data.by.name} !`, { minGap: 5000 });
        }
        break;
      }
      case 'pass':
        sound.pass();
        break;
      case 'passComplete': {
        const now = performance.now();
        if (now - state.lastPassShout > 7000 && Math.random() < 0.28) {
          state.lastPassShout = now;
          const teamName = data.team === 0 ? 'Éclairs' : 'Orages';
          const lines = [
            `Belle combinaison des ${teamName} !`,
            `${data.by.name} trouve ${data.to.name} dans le bon tempo.`,
            `Ça circule proprement chez les ${teamName}.`,
          ];
          say(lines[(Math.random() * lines.length) | 0], { minGap: 4000 });
        }
        break;
      }
      case 'intercept':
        if (Math.random() < 0.55) {
          say(`${data.by.name} coupe la trajectoire !`, { minGap: 5000 });
        }
        break;
      case 'tackle':
        sound.tackle();
        if (data.isUser) {
          vibrate(28);
          say(`Tacle propre de ${data.player.name} !`, { tone: 'big', minGap: 1800 });
        } else if (Math.random() < 0.3) {
          say(`${data.player.name} gratte le ballon !`, { minGap: 6000 });
        }
        break;
      case 'slide':
        if (data.isUser) sound.noise(0.14, 2400, 0.8, 0.1, { to: 600 });
        break;
      case 'switch':
        sound.switchP();
        break;
      case 'chargeStart':
        break;
      case 'golden':
        els.scoreboard.classList.add('golden');
        els.sbPhase.textContent = 'BUT EN OR';
        els.sbTime.textContent = '0:' + String(Math.ceil(e.time)).padStart(2, '0');
        sound.whistle(true);
        hideShout();
        showBanner({ title: 'BUT EN OR', sub: '20 secondes pour marquer', cls: 'golden', duration: 1900 });
        break;
      case 'commentary':
        say(data.text, { tone: data.tone || '', force: true });
        break;
      case 'fulltime':
        onFulltime(data);
        break;
      default:
        break;
    }
  }

  function onGoal(data) {
    const e = state.engine;
    const home = data.team === 0;
    sound.goal();
    renderer.triggerFlash(1);
    vibrate(home ? [70, 50, 120] : [60]);
    state.goalLog.push({ team: data.team, name: data.scorer.name });

    setScore(0, e.score[0], home);
    setScore(1, e.score[1], !home);
    hideShout();

    const teamName = home ? 'ÉCLAIRS' : 'ORAGES';
    const title = data.golden ? 'BUT EN OR !' : 'BUUUT !';
    const sub = `${data.scorer.name} · ${teamName} ${e.score[0]} – ${e.score[1]}`;
    showBanner({
      title,
      sub,
      cls: 'goal' + (home ? '' : ' away'),
      duration: data.golden ? 2500 : 2300,
    });
  }

  function onSave(data) {
    sound.save();
    const name = data.gk.name;
    const lines = data.catch
      ? [`${name} capte la frappe !`, `Arrêt de ${name} !`, `Quel réflexe de ${name} !`]
      : [`${name} repousse le ballon !`, `Parade de ${name} !`, `${name} sort la frappe !`];
    say(lines[(Math.random() * lines.length) | 0], { minGap: 1400 });
  }

  /* ============================================================ */
  /* Début / pause / fin de match                                  */
  /* ============================================================ */

  function clearTimers() {
    clearTimeout(state.bannerTimer);
    clearTimeout(state.shoutTimer);
    clearTimeout(state.resultTimer);
    clearTimeout(state.attractTimer);
  }

  function hideModals() {
    els.modalHelp.classList.add('hidden');
    els.modalPause.classList.add('hidden');
    state.helpOpen = false;
  }

  function startMatch() {
    sound.unlock();
    clearTimers();
    hideModals();
    releaseInputs();
    hideResult();
    els.home.classList.add('hidden');
    els.hud.classList.remove('hidden');
    els.controls.classList.remove('hidden');

    const e = new Engine({ kit: state.kit, difficulty: state.diff, autoHome: false });
    e.onEvent = onEngineEvent;
    state.engine = e;
    state.screen = 'playing';
    state.goalLog = [];
    state.recorded = false;
    state.countShown = null;
    state.lastShoutAt = 0;
    state.lastPassShout = 0;

    resetHud(e);
    updateHudLive(e);
    state.controlsLocked = false;
    els.controls.classList.remove('locked');
    sound.setCrowd(0.03);
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    lastFrame = performance.now();
  }

  function pauseMatch() {
    if (state.screen !== 'playing' || !state.engine) return;
    const e = state.engine;
    if (e.phase === 'fulltime') return;
    state.screen = 'paused';
    e.cancelActions();
    releaseInputs();
    els.pauseScore.textContent = `${e.score[0]} – ${e.score[1]}`;
    els.controls.classList.add('hidden');
    els.modalPause.classList.remove('hidden');
    sound.ui();
  }

  function resumeMatch() {
    if (state.screen !== 'paused' || !state.engine) return;
    els.modalPause.classList.add('hidden');
    els.controls.classList.remove('hidden');
    state.screen = 'playing';
    sound.ui();
    lastFrame = performance.now();
  }

  function restartMatch() {
    els.modalPause.classList.add('hidden');
    startMatch();
  }

  function goHome() {
    clearTimers();
    hideModals();
    releaseInputs();
    hideResult();
    hideBanner();
    hideShout();
    state.engine = null;
    state.screen = 'home';
    els.hud.classList.add('hidden');
    els.controls.classList.add('hidden');
    els.home.classList.remove('hidden');
    sound.setCrowd(0.018);
    updateRecordUI();
    startAttract();
    sound.back();
  }

  function onFulltime(data) {
    const e = state.engine;
    if (!e) return;
    sound.fulltime();
    hideShout();
    const goldenWin = !!data.golden && data.score[0] !== data.score[1];
    showBanner({ title: goldenWin ? 'BUT EN OR !' : 'TEMPS ÉCOULÉ', cls: 'fulltime', duration: 1500 });
    els.controls.classList.add('hidden');
    releaseInputs();
    clearTimeout(state.resultTimer);
    state.resultTimer = setTimeout(() => {
      if (state.engine === e) showResult(data);
    }, 1150);
  }

  function showResult(data) {
    const e = state.engine;
    if (!e) return;
    const hs = data.score[0];
    const as = data.score[1];

    if (!state.recorded) {
      state.recorded = true;
      const rec = Object.assign({}, defaultRecord, store.get('footfive.record', defaultRecord));
      rec.played += 1;
      if (hs > as) rec.wins += 1;
      else if (hs < as) rec.losses += 1;
      else rec.draws += 1;
      rec.gf += hs;
      rec.ga += as;
      store.set('footfive.record', rec);
    }

    const win = hs > as;
    const lose = hs < as;
    els.resTitle.textContent = win ? 'VICTOIRE !' : lose ? 'DÉFAITE' : 'MATCH NUL';
    els.resTitle.className = 'res-title ' + (win ? 'win' : lose ? 'lose' : 'draw');
    els.resKicker.textContent = data.golden
      ? hs === as
        ? 'BUT EN OR · AUCUN BUT'
        : 'BUT EN OR · BUT DÉCISIF'
      : 'TEMPS ÉCOULÉ';
    els.resHomeScore.textContent = String(hs);
    els.resAwayScore.textContent = String(as);
    els.resHomeName.textContent = TEAMS.home.short;
    els.resAwayName.textContent = TEAMS.away.short;
    els.resHomeDot.style.background = e.kit.ui;
    els.resHomeDot.style.boxShadow = `0 0 10px ${e.kit.ui}`;

    // Buteurs
    if (state.goalLog.length) {
      els.resScorers.innerHTML = state.goalLog
        .map(
          (g) =>
            `<span class="chip${g.team === 0 ? '' : ' away'}">${g.name}</span>`
        )
        .join('');
    } else {
      els.resScorers.innerHTML = '<span class="chip">Aucun but</span>';
    }

    // Statistiques
    const st = data.stats;
    const totalPoss = st.poss[0] + st.poss[1];
    const hp = totalPoss > 0 ? Math.round((st.poss[0] / totalPoss) * 100) : 50;
    const ap = 100 - hp;
    const rows = [
      { label: 'Possession', h: hp, a: ap, ht: hp + '%', at: ap + '%', raw: true },
      { label: 'Tirs', h: st.shots[0], a: st.shots[1] },
      { label: 'Arrêts', h: st.saves[0], a: st.saves[1] },
      { label: 'Passes', h: st.passes[0], a: st.passes[1] },
      { label: 'Tacles', h: st.tackles[0], a: st.tackles[1] },
    ];
    els.resStats.innerHTML = rows
      .map((r) => {
        let hw;
        let aw;
        if (r.raw) {
          hw = r.h;
          aw = r.a;
        } else {
          const tot = Math.max(1, r.h + r.a);
          hw = Math.round((r.h / tot) * 100);
          aw = Math.round((r.a / tot) * 100);
        }
        return (
          `<div class="stat-row">` +
          `<span class="stat-val">${r.raw ? r.ht : r.h}</span>` +
          `<div class="stat-mid"><span class="stat-label">${r.label}</span>` +
          `<div class="stat-bar"><i class="h" style="width:${hw}%"></i><i class="a" style="width:${aw}%"></i></div></div>` +
          `<span class="stat-val">${r.raw ? r.at : r.a}</span>` +
          `</div>`
        );
      })
      .join('');

    els.hud.classList.add('hidden');
    els.result.classList.remove('hidden');
    state.screen = 'result';
    sound.setCrowd(0.02);
    sound.ui();
  }

  function hideResult() {
    els.result.classList.add('hidden');
  }

  /* ============================================================ */
  /* Entrées                                                       */
  /* ============================================================ */

  function releaseInputs() {
    keys.clear();
    joy.active = false;
    joy.id = null;
    joy.vx = 0;
    joy.vy = 0;
    els.knob.style.transform = '';
    els.stick.classList.remove('active');
    els.stick.style.left = '';
    els.stick.style.top = '';
    els.stick.style.bottom = '';
    els.btnShoot.classList.remove('held');
    els.btnPass.classList.remove('pressed');
    if (state.engine) state.engine.setInput(0, 0);
  }

  function keyboardVector() {
    let x = 0;
    let y = 0;
    if (keys.has('ArrowLeft') || keys.has('KeyA') || keys.has('KeyQ')) x -= 1;
    if (keys.has('ArrowRight') || keys.has('KeyD')) x += 1;
    if (keys.has('ArrowUp') || keys.has('KeyW') || keys.has('KeyZ')) y -= 1;
    if (keys.has('ArrowDown') || keys.has('KeyS')) y += 1;
    return [x, y];
  }

  function applyInput() {
    const e = state.engine;
    if (!e) return;
    if (joy.active) {
      e.setInput(joy.vx, joy.vy);
    } else {
      const [kx, ky] = keyboardVector();
      if (kx || ky) e.setInput(kx, ky);
      else if (e.input.mag !== 0) e.setInput(0, 0);
    }
  }

  function bindStick() {
    const zone = els.zone;
    const stick = els.stick;
    const knob = els.knob;

    const down = (ev) => {
      if (state.screen !== 'playing' || joy.active) return;
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      ev.preventDefault();
      sound.unlock();
      const pr = els.phone.getBoundingClientRect();
      const zr = zone.getBoundingClientRect();
      const bx = clamp(ev.clientX, zr.left + 62, zr.right - 62);
      const by = clamp(ev.clientY, zr.top + 62, zr.bottom - 62);
      joy.active = true;
      joy.id = ev.pointerId;
      joy.baseX = bx;
      joy.baseY = by;
      joy.vx = 0;
      joy.vy = 0;
      // Le stick est ancré par son centre : translate(-50%, 50%) ajoute une demi-hauteur
      // sous le point `top`, donc on retire une hauteur complète pour centrer le cercle sur le doigt.
      stick.style.left = bx - pr.left + 'px';
      stick.style.top = by - pr.top - stick.offsetHeight + 'px';
      stick.style.bottom = 'auto';
      stick.classList.add('active');
      knob.style.transform = '';
      try {
        zone.setPointerCapture(ev.pointerId);
      } catch (err) {}
    };

    const move = (ev) => {
      if (!joy.active || ev.pointerId !== joy.id) return;
      ev.preventDefault();
      let dx = ev.clientX - joy.baseX;
      let dy = ev.clientY - joy.baseY;
      const len = Math.hypot(dx, dy);
      if (len > joy.R) {
        dx = (dx / len) * joy.R;
        dy = (dy / len) * joy.R;
      }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      const nx = dx / joy.R;
      const ny = dy / joy.R;
      if (Math.hypot(nx, ny) < 0.16) {
        joy.vx = 0;
        joy.vy = 0;
      } else {
        joy.vx = nx;
        joy.vy = ny;
      }
    };

    const up = (ev) => {
      if (!joy.active || (ev && ev.pointerId !== joy.id)) return;
      joy.active = false;
      joy.id = null;
      joy.vx = 0;
      joy.vy = 0;
      knob.style.transform = '';
      stick.classList.remove('active');
      stick.style.left = '';
      stick.style.top = '';
      stick.style.bottom = '';
      if (state.engine) {
        if (!keyboardVector().some((v) => v !== 0)) state.engine.setInput(0, 0);
      }
    };

    zone.addEventListener('pointerdown', down);
    zone.addEventListener('pointermove', move);
    zone.addEventListener('pointerup', up);
    zone.addEventListener('pointercancel', up);
    zone.addEventListener('lostpointercapture', up);
  }

  function bindButtons() {
    // Passer / changer
    els.btnPass.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      sound.unlock();
      if (state.screen !== 'playing' || !state.engine) return;
      els.btnPass.classList.add('pressed');
      state.engine.pressPass();
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => {
      els.btnPass.addEventListener(t, () => els.btnPass.classList.remove('pressed'));
    });

    // Tir (maintenir) / tacle
    els.btnShoot.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      sound.unlock();
      if (state.screen !== 'playing' || !state.engine) return;
      els.btnShoot.classList.add('held');
      try {
        els.btnShoot.setPointerCapture(ev.pointerId);
      } catch (err) {}
      state.engine.setShootHeld(true);
    });
    const endShoot = (ev) => {
      els.btnShoot.classList.remove('held');
      if (state.engine) state.engine.setShootHeld(false);
      if (ev && ev.pointerId != null) {
        try {
          els.btnShoot.releasePointerCapture(ev.pointerId);
        } catch (err) {}
      }
    };
    els.btnShoot.addEventListener('pointerup', endShoot);
    els.btnShoot.addEventListener('pointercancel', endShoot);
    els.btnShoot.addEventListener('lostpointercapture', () => {
      els.btnShoot.classList.remove('held');
      if (state.engine && state.screen === 'playing') state.engine.setShootHeld(false);
    });
    els.btnShoot.addEventListener('contextmenu', (ev) => ev.preventDefault());
  }

  function bindKeyboard() {
    window.addEventListener('keydown', (ev) => {
      const code = ev.code;
      if (code === 'Escape') {
        if (state.helpOpen) {
          closeHelp();
        } else if (state.screen === 'playing') {
          pauseMatch();
        } else if (state.screen === 'paused') {
          resumeMatch();
        }
        return;
      }
      if (code === 'KeyM') {
        toggleMute();
        return;
      }
      if (code === 'KeyP' && !state.helpOpen) {
        if (state.screen === 'playing') pauseMatch();
        else if (state.screen === 'paused') resumeMatch();
        return;
      }
      if (state.screen === 'home' && !state.helpOpen) {
        if (code === 'Enter' && ev.target === document.body) startMatch();
        return;
      }
      if (state.screen === 'result' && code === 'Enter') {
        startMatch();
        return;
      }
      if (state.screen !== 'playing' || !state.engine) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) ev.preventDefault();
      if (ev.repeat) return;
      if (code === 'Space') {
        keys.add('Space');
        state.engine.setShootHeld(true);
      } else if (code === 'KeyK' || code === 'KeyX' || code === 'KeyJ') {
        state.engine.pressPass();
      } else {
        keys.add(code);
      }
    });

    window.addEventListener('keyup', (ev) => {
      const code = ev.code;
      if (code === 'Space') {
        keys.delete('Space');
        if (state.engine && state.screen === 'playing') state.engine.setShootHeld(false);
      } else {
        keys.delete(code);
      }
      if (state.screen === 'playing' && state.engine && !joy.active) {
        const [kx, ky] = keyboardVector();
        if (!kx && !ky) state.engine.setInput(0, 0);
      }
    });

    window.addEventListener('blur', () => {
      keys.clear();
      if (state.screen === 'playing') {
        releaseInputs();
        if (state.engine) state.engine.cancelActions();
      }
    });
  }

  function toggleMute() {
    sound.unlock();
    sound.setMuted(!sound.muted);
    els.phone.classList.toggle('muted', sound.muted);
    if (!sound.muted) sound.ui();
  }

  function openHelp() {
    state.helpOpen = true;
    els.modalHelp.classList.remove('hidden');
    sound.ui();
  }

  function closeHelp() {
    state.helpOpen = false;
    els.modalHelp.classList.add('hidden');
    sound.back();
  }

  function bindUi() {
    els.btnPlay.addEventListener('click', () => {
      sound.ui();
      startMatch();
    });
    els.btnHelp.addEventListener('click', openHelp);
    els.btnSoundHome.addEventListener('click', toggleMute);
    els.btnSound.addEventListener('click', toggleMute);
    els.btnPause.addEventListener('click', pauseMatch);
    els.btnResume.addEventListener('click', resumeMatch);
    els.btnRestart.addEventListener('click', restartMatch);
    els.btnQuit.addEventListener('click', goHome);
    els.btnReplay.addEventListener('click', () => {
      sound.ui();
      startMatch();
    });
    els.btnMenu.addEventListener('click', goHome);

    document.querySelectorAll('[data-close]').forEach((b) => {
      b.addEventListener('click', () => {
        if (b.dataset.close === 'modal-help') closeHelp();
        else document.getElementById(b.dataset.close).classList.add('hidden');
      });
    });

    // Déverrouillage audio au premier geste
    const unlock = () => sound.unlock();
    document.addEventListener('pointerdown', unlock, { once: true, capture: true });
    document.addEventListener('keydown', unlock, { once: true, capture: true });
  }

  /* ============================================================ */
  /* Boucle principale                                             */
  /* ============================================================ */

  let lastFrame = performance.now();
  let rafId = 0;

  function frame(now) {
    rafId = requestAnimationFrame(frame);
    const raw = (now - lastFrame) / 1000;
    lastFrame = now;
    const dt = Math.min(0.05, Math.max(0, raw || 0.016));

    if (state.screen === 'home') {
      const a = state.attract;
      if (a) {
        a.update(dt);
        renderer.render(a, dt, { attract: true });
      }
      return;
    }

    const e = state.engine;
    if (!e) return;

    if (state.screen === 'playing') {
      applyInput();

      // Décompte d'avant-match
      if (e.phase === 'countdown' && e.countdownNumbers) {
        const n = Math.ceil(e.phaseTime);
        if (n >= 1 && n <= 3 && n !== state.countShown) {
          state.countShown = n;
          sound.tick(false);
          showBanner({ title: String(n), cls: 'count', duration: 1150 });
        }
      } else if (e.phase !== 'countdown') {
        if (state.countShown !== null && state.countShown !== 'play') state.countShown = null;
      }

      e.update(dt);
      updateHudLive(e);
      const locked = e.phase !== 'play';
      if (state.controlsLocked !== locked) {
        state.controlsLocked = locked;
        els.controls.classList.toggle('locked', locked);
      }
    }

    renderer.render(e, dt, {});
  }

  /* ============================================================ */
  /* Initialisation                                                */
  /* ============================================================ */

  function init() {
    els = {
      phone: $('#phone'),
      stage: $('#stage'),
      hud: $('#hud'),
      controls: $('#controls'),
      scoreboard: $('.scoreboard'),
      sbHome: $('#sb-home'),
      sbAway: $('#sb-away'),
      sbTime: $('#sb-time'),
      sbPhase: $('#sb-phase'),
      sbHomeBadge: $('#sb-home-badge'),
      sbAwayBadge: $('#sb-away-badge'),
      btnPause: $('#btn-pause'),
      btnSound: $('#btn-sound'),
      btnSoundHome: $('#btn-sound-home'),
      shout: $('#shout'),
      banner: $('#banner'),
      zone: $('#zone-move'),
      stick: $('#stick'),
      knob: $('#stick-knob'),
      btnPass: $('#btn-pass'),
      btnShoot: $('#btn-shoot'),
      passLabel: $('#pass-label'),
      shootLabel: $('#shoot-label'),
      shootSub: $('#shoot-sub'),
      home: $('#screen-home'),
      result: $('#screen-result'),
      kits: $('#kits'),
      kitName: $('#kit-name'),
      diffs: $('#diffs'),
      diffDesc: $('#diff-desc'),
      btnPlay: $('#btn-play'),
      btnHelp: $('#btn-help'),
      record: $('#record'),
      modalHelp: $('#modal-help'),
      modalPause: $('#modal-pause'),
      pauseScore: $('#pause-score'),
      btnResume: $('#btn-resume'),
      btnRestart: $('#btn-restart'),
      btnQuit: $('#btn-quit'),
      resKicker: $('#res-kicker'),
      resTitle: $('#res-title'),
      resHomeScore: $('#res-home-score'),
      resAwayScore: $('#res-away-score'),
      resHomeName: $('#res-home-name'),
      resAwayName: $('#res-away-name'),
      resHomeDot: $('#res-home-dot'),
      resScorers: $('#res-scorers'),
      resStats: $('#res-stats'),
      btnReplay: $('#btn-replay'),
      btnMenu: $('#btn-menu'),
    };

    sound = new Sound();
    renderer = new Renderer(els.stage);

    // Préférences sauvegardées
    const savedKit = store.get('footfive.kit', 'neon');
    const savedDiff = store.get('footfive.diff', 'pro');
    state.kit = KITS[savedKit] ? savedKit : 'neon';
    state.diff = DIFFICULTIES[savedDiff] ? savedDiff : 'pro';

    buildKits();
    buildDiffs();
    refreshKitUI();
    refreshDiffUI();
    updateRecordUI();
    els.phone.classList.toggle('muted', sound.muted);

    bindStick();
    bindButtons();
    bindKeyboard();
    bindUi();

    window.addEventListener('resize', () => renderer.resize());
    window.addEventListener('orientationchange', () => setTimeout(() => renderer.resize(), 120));
    if (window.ResizeObserver) {
      try {
        new ResizeObserver(() => renderer.resize()).observe(els.phone);
      } catch (e) {}
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        renderer.staticDirty = true;
      }).catch(() => {});
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && state.screen === 'playing') pauseMatch();
    });
    // Téléphone tourné à l'horizontale : le jeu est masqué par la CSS, on met le match en pause.
    if (window.matchMedia) {
      const landscape = window.matchMedia('(orientation: landscape) and (max-height: 560px) and (pointer: coarse)');
      const onOrient = () => {
        if (landscape.matches) {
          if (state.screen === 'playing') pauseMatch();
          releaseInputs();
        } else {
          lastFrame = performance.now();
          renderer.resize();
        }
      };
      if (landscape.addEventListener) landscape.addEventListener('change', onOrient);
      else if (landscape.addListener) landscape.addListener(onOrient);
    }

    startAttract();
    lastFrame = performance.now();
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(frame);

    // Petit hook de debug / tests
    window.F5App = {
      state,
      startMatch,
      pauseMatch,
      resumeMatch,
      goHome,
      get engine() {
        return state.engine;
      },
      get renderer() {
        return renderer;
      },
      get sound() {
        return sound;
      },
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
