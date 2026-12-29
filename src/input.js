// Clavier, souris et commandes tactiles : deux joysticks virtuels
// - joystick gauche : déplacement analogique + dash directionnel (double-tap)
// - joystick droit : orientation du bras / de l'arme + frappe (aucun bouton d'attaque)
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const DEADZONE = 0.12;
const AIM_ENGAGE = 0.16;
const DASH_ENGAGE = 0.28;
const DOUBLE_TAP_MS = 330;
const TAP_MAX_MS = 260;

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.pressed = new Set();
    this.mouse = { x: 0, y: 0, down: false, justDown: false, justUp: false };
    // Boutons tactiles restants (aucun bouton d'attaque ni de ruée : les sticks s'en chargent).
    this.touch = { jump: false, jumpHeld: false, interact: false, potion: false, weapon: false, inventory: false };
    // Joysticks tactiles : vecteurs normalisés -1..1
    this.moveStick = { active: false, x: 0, y: 0, ox: 0, oy: 0, id: null, source: null, max: 52 };
    this.aimStick = { active: false, x: 0, y: 0, ox: 0, oy: 0, id: null, source: null, max: 52 };
    this.dashJust = false;
    const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    this.isTouch = !!coarse;
    this.onAnyInput = null;

    // Détection du double-tap sur le joystick gauche (dash dans sa direction)
    this._moveTapAt = -1e9;
    this._moveTapStart = 0;
    this._moveTapEligible = false;
    this._moveDashArmed = false;
    this._moveDashFired = false;

    this._moveKnob = null;
    this._aimKnob = null;
    this._moveEl = null;
    this._aimEl = null;
    this._bind();
  }

  _bind() {
    const cv = this.canvas;
    // ── Clavier ──
    window.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
      if (!this.keys.has(e.code)) this.pressed.add(e.code);
      this.keys.add(e.code);
      this.onAnyInput && this.onAnyInput();
    });
    window.addEventListener('keyup', (e) => { this.keys.delete(e.code); });
    window.addEventListener('blur', () => { this._resetState(); });
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    // ── Souris (desktop) ──
    cv.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      if (this._stickForPointer(e.pointerId)) return;
      const r = cv.getBoundingClientRect();
      this.mouse.x = e.clientX - r.left; this.mouse.y = e.clientY - r.top;
    });
    cv.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') {
        e.preventDefault();
        this.isTouch = true;
        this.onAnyInput && this.onAnyInput();
        // Zones tactiles de secours hors pads : moitié gauche = déplacement, moitié droite = viser/frapper.
        const leftSide = e.clientX < window.innerWidth * 0.5;
        if (leftSide && !this.moveStick.active) {
          this._beginStick(this.moveStick, e, 'canvas', e.clientX, e.clientY, 54);
          try { cv.setPointerCapture(e.pointerId); } catch { /* ignore */ }
        } else if (!leftSide && !this.aimStick.active) {
          this._beginStick(this.aimStick, e, 'canvas', e.clientX, e.clientY, 54);
          try { cv.setPointerCapture(e.pointerId); } catch { /* ignore */ }
        }
        return;
      }
      const r = cv.getBoundingClientRect();
      this.mouse.x = e.clientX - r.left; this.mouse.y = e.clientY - r.top;
      if (e.button === 0) { this.mouse.down = true; this.mouse.justDown = true; }
      this.onAnyInput && this.onAnyInput();
    });

    // ── Déplacement global des sticks (souris ou tactile, pads DOM ou zone canvas) ──
    window.addEventListener('pointermove', (e) => {
      const stick = this._stickForPointer(e.pointerId);
      if (stick) {
        if (e.cancelable) e.preventDefault();
        this._updateStick(stick, e.clientX, e.clientY);
        return;
      }
      if (e.pointerType === 'touch') return;
      // Souris hors stick : mise à jour de la visée si le pointeur survole le canvas.
      if (e.target === cv) {
        const r = cv.getBoundingClientRect();
        this.mouse.x = e.clientX - r.left; this.mouse.y = e.clientY - r.top;
      }
    }, { passive: false });

    const releasePointer = (e) => {
      if (e.pointerType === 'touch') {
        if (this.moveStick.id === e.pointerId) this._endStick(this.moveStick, e);
        if (this.aimStick.id === e.pointerId) this._endStick(this.aimStick, e);
        return;
      }
      if (this.moveStick.id === e.pointerId) this._endStick(this.moveStick, e);
      if (this.aimStick.id === e.pointerId) this._endStick(this.aimStick, e);
      if ((e.button === 0 || e.button === undefined) && this.mouse.down) {
        this.mouse.down = false; this.mouse.justUp = true;
      }
    };
    window.addEventListener('pointerup', releasePointer);
    window.addEventListener('pointercancel', releasePointer);

    // ── Pads joysticks visibles ──
    this._moveEl = document.getElementById('stick-left');
    this._aimEl = document.getElementById('stick-right');
    this._moveKnob = this._moveEl ? this._moveEl.querySelector('.stick-knob') : null;
    this._aimKnob = this._aimEl ? this._aimEl.querySelector('.stick-knob') : null;
    this._bindStickEl(this._moveEl, this.moveStick);
    this._bindStickEl(this._aimEl, this.aimStick);

    // ── Boutons tactiles d'action (saut, interaction, potion, arme) ──
    document.querySelectorAll('[data-touch]').forEach((el) => {
      const key = el.dataset.touch;
      if (!(key in this.touch)) return;
      const down = (e) => {
        e.preventDefault(); e.stopPropagation();
        this.isTouch = true;
        this.onAnyInput && this.onAnyInput();
        if (key === 'jump') {
          this.touch.jump = true; this.touch.jumpHeld = true;
        } else {
          this.touch[key] = true;
        }
        el.classList.add('is-pressed');
        try { el.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      };
      const up = (e) => {
        if (e && e.preventDefault) e.preventDefault();
        if (key === 'jump') this.touch.jumpHeld = false;
        el.classList.remove('is-pressed');
      };
      el.addEventListener('pointerdown', down);
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
      el.addEventListener('lostpointercapture', up);
      el.addEventListener('contextmenu', (e) => e.preventDefault());
    });
  }

  _bindStickEl(el, stick) {
    if (!el) return;
    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault(); e.stopPropagation();
      if (stick.active) return;
      this.isTouch = true;
      this.onAnyInput && this.onAnyInput();
      const base = el.querySelector('.stick-base') || el;
      const r = base.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const max = Math.max(28, Math.min(r.width, r.height) * 0.34);
      // Pad fixe : l'origine est le centre du cercle ; toucher le bord pousse immédiatement le stick.
      this._beginStick(stick, e, 'pad', cx, cy, max);
      try { el.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  _stickForPointer(pointerId) {
    if (this.moveStick.active && this.moveStick.id === pointerId) return this.moveStick;
    if (this.aimStick.active && this.aimStick.id === pointerId) return this.aimStick;
    return null;
  }

  _beginStick(stick, e, source, ox, oy, max) {
    const now = performance.now();
    const isMove = stick === this.moveStick;
    if (isMove) {
      // Deuxième appui rapide sur le joystick gauche : arme le dash, déclenché dès qu'une direction est poussée.
      this._moveDashArmed = now - this._moveTapAt <= DOUBLE_TAP_MS;
      this._moveTapEligible = true;
      this._moveTapStart = now;
      this._moveDashFired = false;
    }
    stick.active = true;
    stick.id = e.pointerId;
    stick.source = source;
    stick.ox = ox; stick.oy = oy;
    stick.max = max || 52;
    stick.x = 0; stick.y = 0;
    this._updateStick(stick, e.clientX, e.clientY);
    this._syncStickVisual(stick);
  }

  _updateStick(stick, clientX, clientY) {
    let dx = clientX - stick.ox, dy = clientY - stick.oy;
    const max = stick.max || 52;
    const len = Math.hypot(dx, dy);
    if (len > max) { dx = (dx / len) * max; dy = (dy / len) * max; }
    stick.x = clamp(dx / max, -1, 1);
    stick.y = clamp(dy / max, -1, 1);
    if (stick === this.moveStick) {
      if (this._moveDashArmed && Math.hypot(stick.x, stick.y) > DASH_ENGAGE) {
        this.dashJust = true;
        this._moveDashArmed = false;
        this._moveDashFired = true;
      }
    }
    this._syncStickVisual(stick);
  }

  _endStick(stick, e) {
    if (!stick.active) return;
    const now = performance.now();
    if (stick === this.moveStick) {
      // Un appui bref mémorise un tap pour le double-tap suivant (même s'il a légèrement poussé le stick),
      // sauf s'il vient de déclencher une ruée : son relâchement ne relance pas un nouveau cycle.
      if (this._moveTapEligible && !this._moveDashFired && now - this._moveTapStart <= TAP_MAX_MS) {
        this._moveTapAt = now;
      } else {
        this._moveTapAt = -1e9;
      }
      this._moveTapEligible = false;
      this._moveDashArmed = false;
      this._moveDashFired = false;
    }
    stick.active = false;
    stick.id = null;
    stick.source = null;
    stick.x = 0; stick.y = 0;
    this._syncStickVisual(stick);
  }

  _syncStickVisual(stick) {
    const knob = stick === this.moveStick ? this._moveKnob : this._aimKnob;
    const el = stick === this.moveStick ? this._moveEl : this._aimEl;
    if (knob) {
      const travel = stick.source === 'pad' ? Math.max(26, (stick.max || 40) * 0.86) : 40;
      knob.style.transform = `translate(-50%, -50%) translate(${(stick.x * travel).toFixed(2)}px, ${(stick.y * travel).toFixed(2)}px)`;
    }
    if (el) {
      el.classList.toggle('is-active', stick.active);
      el.classList.toggle('is-dashing', stick === this.moveStick && this._moveDashArmed);
    }
  }

  _resetState() {
    this.keys.clear();
    this.mouse.down = false; this.mouse.justDown = false; this.mouse.justUp = false;
    this.dashJust = false;
    this.touch.jump = false; this.touch.jumpHeld = false; this.touch.interact = false;
    this.touch.potion = false; this.touch.weapon = false; this.touch.inventory = false;
    this._moveTapAt = -1e9; this._moveTapEligible = false; this._moveDashArmed = false; this._moveDashFired = false;
    for (const stick of [this.moveStick, this.aimStick]) {
      stick.active = false; stick.id = null; stick.source = null;
      stick.x = 0; stick.y = 0;
      this._syncStickVisual(stick);
    }
  }

  down(code) { return this.keys.has(code) || (Array.isArray(code) && code.some(c => this.keys.has(c))); }
  wasPressed(code) {
    if (Array.isArray(code)) return code.some(c => this.pressed.has(c));
    return this.pressed.has(code);
  }

  // Vecteur de déplacement : clavier prioritaire (x), sinon joystick gauche analogique (x, y).
  moveVector() {
    let keyX = 0;
    if (this.down(['KeyA', 'ArrowLeft'])) keyX -= 1;
    if (this.down(['KeyD', 'ArrowRight'])) keyX += 1;
    if (keyX !== 0) return { x: keyX, y: 0 };
    const s = this.moveStick;
    if (s && s.active) {
      const x = Math.abs(s.x) > DEADZONE ? clamp(s.x, -1, 1) : 0;
      const y = Math.abs(s.y) > DEADZONE ? clamp(s.y, -1, 1) : 0;
      if (x !== 0 || y !== 0) return { x, y };
    }
    return { x: 0, y: 0 };
  }

  // Déplacement horizontal : clavier prioritaire, sinon joystick gauche analogique.
  axisX() { return this.moveVector().x; }

  get moveStickEngaged() {
    const s = this.moveStick;
    return !!(s && s.active && Math.abs(s.x) > DEADZONE);
  }

  // Pas de bouton d'attaque : sur mobile, le joystick droit oriente le bras ET frappe dès qu'on le pousse.
  get aimStickEngaged() {
    const s = this.aimStick;
    return !!(s && s.active && Math.hypot(s.x, s.y) > AIM_ENGAGE);
  }
  get attackHeld() { return this.mouse.down || this.aimStickEngaged; }
  get attackPressed() { return this.mouse.justDown || this.aimStickEngaged; }

  endFrame() {
    this.pressed.clear();
    this.mouse.justDown = false;
    this.mouse.justUp = false;
    this.dashJust = false;
    this.touch.jump = false; this.touch.interact = false; this.touch.potion = false; this.touch.weapon = false; this.touch.inventory = false;
  }
}
