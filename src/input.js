// PHYSICIA — entrées clavier / souris / tactile (joysticks virtuels + boutons).
export class Input {
  constructor() {
    this.mode = 'desktop';
    this.touchMode = 'advanced';
    this.move = { x: 0, y: 0 };
    this.rightStick = { x: 0, y: 0 };
    this.rightStickActive = false;
    this.mouse = { x: 0, y: 0 };
    this.mouseActive = false;
    this.primaryHeld = false;
    this.primaryJust = false;
    this.primaryReleased = false;
    this.primaryTap = false;
    this.forceCharge = false;
    this.actionTap = false;
    this.jumpJust = false;
    this.dashJust = false;
    this.interactJust = false;
    this.throwJust = false;
    this.dragJust = false;
    this.keys = new Set();
    this.touchMove = { x: 0, y: 0 };
    this.touchMoveActive = false;
    this._sources = { key: false, mouse: false, touch: false };
    this._pressPending = false;
    this._releasePending = false;
    this._handlers = [];
    this.onPauseKey = null;
    this.onModeChange = null;
    this._bind();
    const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    if (coarse) this._setMode('touch');
  }

  _setMode(m) {
    if (this.mode === m) return;
    this.mode = m;
    if (this.onModeChange) this.onModeChange(m);
  }

  setTouchMode(tm) { this.touchMode = tm === 'simplified' ? 'simplified' : 'advanced'; if (this.touchMode === 'simplified') { this.rightStick = { x: 0, y: 0 }; this.rightStickActive = false; } }

  _on(el, type, fn, opts) {
    el.addEventListener(type, fn, opts);
    this._handlers.push([el, type, fn, opts]);
  }

  _isTyping(target) {
    if (!target) return false;
    const tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
  }

  _bind() {
    const canvas = document.getElementById('game-canvas');
    // ── Clavier ──
    this._on(window, 'keydown', (e) => {
      if (this._isTyping(e.target)) return;
      if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (!e.repeat && this.onPauseKey) this.onPauseKey();
        return;
      }
      this.keys.add(e.code);
      if (!e.repeat) {
        if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp' || e.code === 'KeyZ') this.jumpJust = true;
        if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyL') this.dashJust = true;
        if (e.code === 'KeyE') this.interactJust = true;
        if (e.code === 'KeyR' || e.code === 'KeyG') this.throwJust = true;
        if (e.code === 'KeyX' || e.code === 'KeyC') this.dragJust = true;
      }
      if (e.code === 'KeyF' || e.code === 'KeyJ') {
        this._setPrimarySource('key', true);
        if (this.mode !== 'touch') this._setMode('desktop');
      }
    });
    this._on(window, 'keyup', (e) => {
      this.keys.delete(e.code);
      if (e.code === 'KeyF' || e.code === 'KeyJ') this._setPrimarySource('key', false);
    });
    this._on(window, 'blur', () => this.reset(true));

    // ── Souris (sur le canvas) ──
    if (canvas) {
      this._on(canvas, 'pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const r = canvas.getBoundingClientRect();
        this.mouse.x = (e.clientX - r.left) * (canvas.clientWidth / Math.max(1, r.width));
        this.mouse.y = (e.clientY - r.top) * (canvas.clientHeight / Math.max(1, r.height));
        this.mouseActive = true;
        if (this.mode !== 'touch' || !matchMedia('(pointer: coarse)').matches) this._setMode('desktop');
      });
      this._on(canvas, 'pointerdown', (e) => {
        if (e.pointerType === 'touch') return;
        if (e.button !== 0) return;
        e.preventDefault();
        const r = canvas.getBoundingClientRect();
        this.mouse.x = (e.clientX - r.left) * (canvas.clientWidth / Math.max(1, r.width));
        this.mouse.y = (e.clientY - r.top) * (canvas.clientHeight / Math.max(1, r.height));
        this.mouseActive = true;
        this._setMode('desktop');
        this._setPrimarySource('mouse', true);
      });
      this._on(canvas, 'contextmenu', (e) => e.preventDefault());
    }
    this._on(window, 'pointerup', (e) => {
      if (e.pointerType === 'touch') return;
      if (e.button === 0 || e.button === undefined) this._setPrimarySource('mouse', false);
    });
    this._on(window, 'pointercancel', (e) => {
      if (e.pointerType !== 'touch') this._setPrimarySource('mouse', false);
    });

    // ── Tactile : joysticks ──
    this._setupStick(document.getElementById('stick-left'), 'left');
    this._setupStick(document.getElementById('stick-right'), 'right');

    // ── Tactile : boutons d'action ──
    for (const btn of document.querySelectorAll('#touch-controls [data-action]')) {
      const action = btn.dataset.action;
      const down = (e) => {
        e.preventDefault(); e.stopPropagation();
        this._setMode('touch');
        if (btn.setPointerCapture && e.pointerId !== undefined) { try { btn.setPointerCapture(e.pointerId); } catch { /* ignore */ } }
        btn.classList.add('is-down');
        if (action === 'primary') this._setPrimarySource('touch', true);
        else if (action === 'jump') this.jumpJust = true;
        else if (action === 'dash') this.dashJust = true;
        else if (action === 'interact') this.interactJust = true;
        else if (action === 'throw') this.throwJust = true;
        else if (action === 'drag') this.dragJust = true;
      };
      const up = (e) => {
        e.preventDefault(); e.stopPropagation();
        btn.classList.remove('is-down');
        if (action === 'primary') this._setPrimarySource('touch', false);
      };
      this._on(btn, 'pointerdown', down);
      this._on(btn, 'pointerup', up);
      this._on(btn, 'pointercancel', up);
      this._on(btn, 'lostpointercapture', up);
      this._on(btn, 'contextmenu', (e) => e.preventDefault());
    }
  }

  _setPrimarySource(src, value) {
    const was = this._sources.key || this._sources.mouse || this._sources.touch;
    this._sources[src] = value;
    const now = this._sources.key || this._sources.mouse || this._sources.touch;
    if (!was && now) this._pressPending = true;
    if (was && !now) this._releasePending = true;
  }

  _setupStick(el, which) {
    if (!el) return;
    const knob = el.querySelector('.stick-knob');
    let pid = null, cx = 0, cy = 0, maxR = 44;
    const update = (e) => {
      const dx = e.clientX - cx, dy = e.clientY - cy;
      const len = Math.hypot(dx, dy);
      const k = len > maxR ? maxR / len : 1;
      const nx = (dx * k) / maxR, ny = (dy * k) / maxR;
      if (knob) knob.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
      if (which === 'left') { this.touchMove.x = nx; this.touchMove.y = ny; }
      else { this.rightStick.x = nx; this.rightStick.y = ny; this.rightStickActive = len > 8; }
    };
    const end = (e) => {
      if (pid !== null && e.pointerId !== undefined && e.pointerId !== pid) return;
      pid = null;
      if (knob) knob.style.transform = 'translate(0px, 0px)';
      el.classList.remove('is-active');
      if (which === 'left') { this.touchMove.x = 0; this.touchMove.y = 0; this.touchMoveActive = false; }
      else { this.rightStick.x = 0; this.rightStick.y = 0; this.rightStickActive = false; }
    };
    this._on(el, 'pointerdown', (e) => {
      if (pid !== null) return;
      e.preventDefault(); e.stopPropagation();
      this._setMode('touch');
      pid = e.pointerId;
      const r = el.getBoundingClientRect();
      cx = r.left + r.width / 2; cy = r.top + r.height / 2;
      maxR = Math.max(30, Math.min(r.width, r.height) * 0.34);
      if (el.setPointerCapture) { try { el.setPointerCapture(pid); } catch { /* ignore */ } }
      el.classList.add('is-active');
      if (which === 'left') this.touchMoveActive = true;
      update(e);
    });
    this._on(el, 'pointermove', (e) => { if (pid === e.pointerId) { e.preventDefault(); update(e); } });
    this._on(el, 'pointerup', end);
    this._on(el, 'pointercancel', end);
    this._on(el, 'lostpointercapture', end);
    this._on(el, 'contextmenu', (e) => e.preventDefault());
  }

  /** À appeler une fois par frame avant la simulation. */
  sync() {
    // Axes de déplacement
    let kx = 0;
    if (this.keys.has('KeyA') || this.keys.has('KeyQ') || this.keys.has('ArrowLeft')) kx -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) kx += 1;
    if (this.touchMoveActive && Math.hypot(this.touchMove.x, this.touchMove.y) > 0.16) {
      this.move.x = this.touchMove.x; this.move.y = this.touchMove.y;
    } else {
      if (kx !== 0) this.move.x = kx; else this.move.x = 0;
      this.move.y = 0;
    }
    if (Math.abs(this.move.x) < 0.001) this.move.x = 0;
    // Primaire
    const nowHeld = this._sources.key || this._sources.mouse || this._sources.touch;
    if (this._pressPending) { this.primaryJust = true; this._pressPending = false; }
    if (this._releasePending) { this.primaryReleased = true; this._releasePending = false; }
    this.primaryHeld = nowHeld;
  }

  clearTransient() {
    this.primaryJust = false;
    this.primaryReleased = false;
    this.primaryTap = false;
    this.forceCharge = false;
    this.actionTap = false;
    this.jumpJust = false;
    this.dashJust = false;
    this.interactJust = false;
    this.throwJust = false;
    this.dragJust = false;
  }

  reset(keepKeys = false) {
    if (!keepKeys) this.keys.clear();
    this._sources = { key: false, mouse: false, touch: false };
    this.primaryHeld = false; this._pressPending = false; this._releasePending = false;
    this.clearTransient();
    this.touchMove = { x: 0, y: 0 }; this.touchMoveActive = false;
    this.rightStick = { x: 0, y: 0 }; this.rightStickActive = false;
    for (const el of document.querySelectorAll('.is-down, .is-active')) el.classList.remove('is-down', 'is-active');
    for (const knob of document.querySelectorAll('.stick-knob')) knob.style.transform = 'translate(0px, 0px)';
  }
}
