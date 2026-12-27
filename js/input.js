/* Commandes tactiles : joysticks, gestes du mode direct, boutons d'action */
(function () {
  const SF = window.SF;
  const G = SF.Game;
  const Input = (SF.Input = { mode: 0 });

  let initialized = false;
  let rightTapAt = -999;
  let pendingLightning = 0;

  const state = {
    left: { id: null, nx: 0, ny: 0, startX: 0, startY: 0, t0: 0, moved: false },
    right: { id: null, nx: 0, ny: 0, startX: 0, startY: 0, t0: 0, moved: false, tapCandidate: false, orbHold: false, holdT0: 0 },
  };
  const buttonCancels = [];

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function byId(id) { return document.getElementById(id); }
  function unlockAudio() { if (SF.sound && SF.sound.unlock) SF.sound.unlock(); }
  function pointerCapture(el, id) { try { el.setPointerCapture(id); } catch (e) { /* ignore */ } }

  function joystickVector(el, e) {
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const max = r.width * 0.27;
    let dx = e.clientX - cx, dy = e.clientY - cy;
    const d = Math.hypot(dx, dy);
    let nx = 0, ny = 0;
    if (d > max * 0.1) {
      const k = Math.min(d, max) / (d || 1);
      nx = (dx * k) / max; ny = (dy * k) / max;
    }
    return { nx, ny };
  }

  function drawKnob(side) {
    const knob = byId(side === 'left' ? 'knobL' : 'knobR');
    const el = byId(side === 'left' ? 'joyL' : 'joyR');
    if (!knob || !el) return;
    const travel = el.clientWidth * 0.27;
    const s = state[side];
    knob.style.transform = `translate(${(s.nx * travel).toFixed(2)}px, ${(s.ny * travel).toFixed(2)}px)`;
    el.classList.toggle('engaged', s.id !== null);
  }

  function applyLeft() {
    const s = state.left;
    const active = s.id !== null;
    G.input.leftX = active ? s.nx : 0;
    G.input.leftY = active ? s.ny : 0;
  }
  function applyRight() {
    const s = state.right;
    const active = s.id !== null && Input.mode !== 1;
    G.input.rightActive = active;
    G.input.rightX = active ? s.nx : 0;
    G.input.rightY = active ? s.ny : 0;
  }

  function clearPendingLightning() {
    if (pendingLightning) { clearTimeout(pendingLightning); pendingLightning = 0; }
  }

  // ------------------------------------------------------------ JOYSTICK GAUCHE
  function leftDown(e) {
    const s = state.left, el = e.currentTarget;
    if (s.id !== null) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    unlockAudio();
    s.id = e.pointerId; s.t0 = performance.now(); s.startX = e.clientX; s.startY = e.clientY; s.moved = false;
    pointerCapture(el, e.pointerId);
    const v = joystickVector(el, e); s.nx = v.nx; s.ny = v.ny;
    el.classList.add('engaged');
    drawKnob('left'); applyLeft();
  }
  function leftMove(e) {
    const s = state.left, el = e.currentTarget;
    if (s.id !== e.pointerId) return;
    e.preventDefault();
    if (Math.hypot(e.clientX - s.startX, e.clientY - s.startY) > 12) s.moved = true;
    const v = joystickVector(el, e); s.nx = v.nx; s.ny = v.ny;
    drawKnob('left'); applyLeft();
  }
  function leftUp(e, cancelled) {
    const s = state.left, el = e.currentTarget;
    if (s.id !== e.pointerId) return;
    e.preventDefault();
    const quickTap = Input.mode === 2 && !cancelled && !s.moved && performance.now() - s.t0 < 380;
    s.id = null; s.nx = 0; s.ny = 0; s.moved = false;
    el.classList.remove('engaged');
    drawKnob('left'); applyLeft();
    // Mode direct : un appui bref sur le joystick gauche attrape / lance / relâche
    if (quickTap && G.playing && !G.victory) G.directTap();
  }

  // ------------------------------------------------------------ JOYSTICK DROIT
  function rightDown(e) {
    const s = state.right, el = e.currentTarget;
    if (s.id !== null || Input.mode === 1) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    unlockAudio();
    const now = performance.now();
    s.id = e.pointerId; s.t0 = now; s.startX = e.clientX; s.startY = e.clientY; s.moved = false;
    s.tapCandidate = false; s.orbHold = false; s.holdT0 = now;

    if (Input.mode === 2) {
      const orb = G.orb;
      if (orb && orb.controlMode === 'direct' && orb.state === 'charging') {
        s.orbHold = true; s.holdT0 = now;
      } else if (orb && orb.controlMode === 'direct') {
        // boule déjà en vol : le joystick droit la pilote simplement
      } else if (now - rightTapAt < 330) {
        // double appui : déclenche le chargement de la boule
        rightTapAt = -999;
        clearPendingLightning();
        if (G.beginOrbDirect && G.beginOrbDirect()) {
          s.orbHold = true; s.holdT0 = now;
        } else {
          const w = G.weapon;
          if (!w || w.def.id !== 'hache_electrique' || !w.held) G.toast('Équipez la Hache de guerre électrique pour la boule');
          else if (G.orb) G.toast('Une boule est déjà active');
        }
      } else {
        s.tapCandidate = true;
      }
    }
    pointerCapture(el, e.pointerId);
    const v = joystickVector(el, e); s.nx = v.nx; s.ny = v.ny;
    el.classList.add('engaged');
    drawKnob('right'); applyRight();
  }
  function rightMove(e) {
    const s = state.right, el = e.currentTarget;
    if (s.id !== e.pointerId) return;
    e.preventDefault();
    if (Math.hypot(e.clientX - s.startX, e.clientY - s.startY) > 12) s.moved = true;
    const v = joystickVector(el, e); s.nx = v.nx; s.ny = v.ny;
    drawKnob('right'); applyRight();
  }
  function rightUp(e, cancelled) {
    const s = state.right, el = e.currentTarget;
    if (s.id !== e.pointerId) return;
    e.preventDefault();
    const now = performance.now();
    const wasTap = Input.mode === 2 && !cancelled && s.tapCandidate && !s.moved && now - s.t0 < 320;
    const orbHold = s.orbHold; const holdDur = now - s.holdT0;
    s.id = null; s.nx = 0; s.ny = 0; s.moved = false; s.tapCandidate = false; s.orbHold = false;
    el.classList.remove('engaged');
    drawKnob('right'); applyRight();

    if (Input.mode !== 2 || cancelled) return;
    if (orbHold) {
      const orb = G.orb;
      if (orb && orb.controlMode === 'direct' && orb.state === 'charging' && holdDur >= 160 && G.playing && !G.victory) {
        G.launchOrb();
      }
      return;
    }
    if (wasTap) {
      rightTapAt = now;
      clearPendingLightning();
      const stamp = now;
      pendingLightning = setTimeout(() => {
        pendingLightning = 0;
        if (rightTapAt !== stamp) return; // un double appui a pris le relais
        rightTapAt = -999;
        if (!G.playing || G.victory || G.orb) return;
        const ok = G.castLightning();
        if (!ok) {
          const w = G.weapon;
          if (!w || w.def.id !== 'hache_electrique' || !w.held) G.toast('Équipez la Hache de guerre électrique (joystick droit : éclair)');
        }
      }, 300);
    }
  }
  function rightCancel(e) { rightUp(e, true); }

  // ------------------------------------------------------------ BOUTONS
  function bindHoldButton(id, onDown, onUp) {
    const el = byId(id);
    if (!el) return;
    let pid = null;
    const down = (e) => {
      if (pid !== null) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault(); e.stopPropagation();
      unlockAudio();
      pid = e.pointerId;
      pointerCapture(el, pid);
      el.classList.add('pressed');
      if (onDown) onDown(e);
    };
    const up = (e) => {
      if (pid === null) return;
      if (e && e.pointerId !== undefined && e.pointerId !== pid) return;
      pid = null;
      el.classList.remove('pressed');
      if (onUp) onUp(e);
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('lostpointercapture', up);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    buttonCancels.push(() => { if (pid !== null) { pid = null; el.classList.remove('pressed'); } });
  }

  // ------------------------------------------------------------ API
  Input.setMode = (m, opts) => {
    const mode = clamp(Math.floor(Number(m) || 0), 0, 2);
    Input.mode = mode;
    G.input.mode = mode;
    if (SF.Save && SF.Save.data) SF.Save.data.mode = mode;
    // annule les gestes en cours
    clearPendingLightning();
    rightTapAt = -999;
    if (G.orb && G.orb.state === 'charging') G.orb = null;
    resetTouch();
    const controls = byId('controls');
    if (controls) controls.dataset.mode = String(mode);
    document.body.dataset.mode = String(mode);
    document.dispatchEvent(new CustomEvent('sf:modechange', { detail: mode }));
    if (opts && opts.save && SF.Save) SF.Save.save();
  };

  function resetTouch() {
    for (const side of ['left', 'right']) {
      const s = state[side];
      s.id = null; s.nx = 0; s.ny = 0; s.moved = false; s.tapCandidate = false; s.orbHold = false;
      drawKnob(side);
      const el = byId(side === 'left' ? 'joyL' : 'joyR');
      if (el) el.classList.remove('engaged');
    }
    applyLeft(); applyRight();
  }

  Input.reset = () => {
    clearPendingLightning();
    rightTapAt = -999;
    if (G.fireHeld && G.fireUp) G.fireUp();
    resetTouch();
    for (const c of buttonCancels) c();
  };

  Input.init = () => {
    if (initialized) return;
    initialized = true;
    const joyL = byId('joyL'), joyR = byId('joyR');
    joyL.addEventListener('pointerdown', leftDown);
    joyL.addEventListener('pointermove', leftMove);
    joyL.addEventListener('pointerup', (e) => leftUp(e, false));
    joyL.addEventListener('pointercancel', (e) => leftUp(e, true));
    joyL.addEventListener('lostpointercapture', (e) => leftUp(e, true));
    joyL.addEventListener('contextmenu', (e) => e.preventDefault());

    joyR.addEventListener('pointerdown', rightDown);
    joyR.addEventListener('pointermove', rightMove);
    joyR.addEventListener('pointerup', (e) => rightUp(e, false));
    joyR.addEventListener('pointercancel', rightCancel);
    joyR.addEventListener('lostpointercapture', rightCancel);
    joyR.addEventListener('contextmenu', (e) => e.preventDefault());

    bindHoldButton('btnFire', () => { if (G.fireDown) G.fireDown(); }, () => { if (G.fireUp) G.fireUp(); });
    bindHoldButton('btnGrab', () => { if (G.grabDown) G.grabDown(false); }, () => { if (G.grabUp) G.grabUp(); });
    bindHoldButton('btnDash', () => { if (G.pressDash) G.pressDash(); }, null);

    window.addEventListener('blur', () => Input.reset());
    document.addEventListener('visibilitychange', () => { if (document.hidden) Input.reset(); });

    const initial = SF.Save && SF.Save.data ? SF.Save.data.mode : 0;
    Input.setMode(initial, { save: false });
  };

  Input.isTouching = () => state.left.id !== null || state.right.id !== null;
})();
