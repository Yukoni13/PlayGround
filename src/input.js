// Unified keyboard / mouse / touch input for THOR — Le Serment du Tonnerre

const KEY_ACTIONS = {
  KeyW: 'forward', ArrowUp: 'forward', KeyS: 'back', ArrowDown: 'back',
  KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
  Space: 'jump', ShiftLeft: 'sprint', ShiftRight: 'sprint',
  ControlLeft: 'descend', ControlRight: 'descend',
  KeyF: 'throw', KeyX: 'slam', KeyG: 'guard', KeyC: 'dodge', KeyV: 'fly',
  KeyQ: 'slow', KeyT: 'tele', KeyE: 'interact',
  Digit1: 'chain', Digit2: 'sky', Digit3: 'overcharge',
  KeyR: 'ult', KeyB: 'transformDown', KeyK: 'skills', KeyM: 'map',
  Escape: 'escape', KeyP: 'pause',
};
const BLOCK_DEFAULT = new Set(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab']);

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.down = new Set();        // actions currently held (keyboard or virtual)
    this.just = new Set();        // actions pressed since last consume
    this.virtualDown = new Set();
    this.lookX = 0; this.lookY = 0;  // accumulated pointer / touch look delta (pixels)
    this.wheel = 0;
    this.joyX = 0; this.joyY = 0;    // virtual joystick -1..1
    this.active = false;             // gameplay accepts pointer input
    this.pointerLocked = false;
    this.isTouchDevice = false;
    this._suppressLockPause = false;
    this._mouseDown = { 0: false, 2: false };
    this._mouseLast = { x: 0, y: 0 };
    this._touches = new Map();       // pointerId -> {x,y} for look drags
    this._bind();
  }

  _bind() {
    window.addEventListener('keydown', (e) => {
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      const act = KEY_ACTIONS[e.code];
      if (!act) return;
      if (BLOCK_DEFAULT.has(e.code)) e.preventDefault();
      if (e.repeat) return;
      if (act === 'transformDown') {
        this.virtualDown.add('transformDown');
        this.just.add('transformDown');
        return;
      }
      this.down.add(act);
      this.just.add(act);
    }, { passive: false });

    window.addEventListener('keyup', (e) => {
      const act = KEY_ACTIONS[e.code];
      if (!act) return;
      if (act === 'transformDown') {
        this.virtualDown.delete('transformDown');
        this.just.add('transformUp');
        return;
      }
      if (act === 'transformUp') return;
      // remove only if no other physical key keeps this action down is overkill: recompute from pressed codes
      this.down.delete(act);
    });

    window.addEventListener('blur', () => {
      for (const a of ['forward', 'back', 'left', 'right', 'jump', 'sprint', 'descend', 'guard']) this.down.delete(a);
      if (this.virtualDown.has('transformDown')) {
        this.virtualDown.delete('transformDown');
        this.just.add('transformUp');
      }
      this.releaseHolds();
    });

    const cv = this.canvas;
    cv.addEventListener('contextmenu', (e) => e.preventDefault());

    cv.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') {
        if (!this.active) return;
        this.canvas.focus?.();
        if (e.button === 0) {
          this._mouseDown[0] = true;
          this.just.add('attack');
          if (document.pointerLockElement !== cv && cv.requestPointerLock) {
            this._suppressLockPause = true;
            try {
              const p = cv.requestPointerLock();
              if (p && p.catch) p.catch(() => {});
            } catch (_) { /* ignore */ }
          }
        } else if (e.button === 2) {
          this._mouseDown[2] = true;
          this.just.add('heavy');
          this._mouseLast.x = e.clientX; this._mouseLast.y = e.clientY;
        }
      } else {
        // Touch on the canvas outside joystick/buttons = camera look drag
        if (!this.active) return;
        e.preventDefault();
        this.isTouchDevice = true;
        this._touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        try { cv.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
      }
    }, { passive: false });

    cv.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse') {
        if (document.pointerLockElement === cv) {
          this.lookX += e.movementX || 0;
          this.lookY += e.movementY || 0;
        } else if (this._mouseDown[2]) {
          this.lookX += e.clientX - this._mouseLast.x;
          this.lookY += e.clientY - this._mouseLast.y;
          this._mouseLast.x = e.clientX; this._mouseLast.y = e.clientY;
        } else if (this._mouseDown[0]) {
          // fallback drag-to-look when pointer lock is unavailable
          this.lookX += e.movementX || 0;
          this.lookY += e.movementY || 0;
        }
      } else {
        const t = this._touches.get(e.pointerId);
        if (t) {
          const dx = e.clientX - t.x, dy = e.clientY - t.y;
          t.x = e.clientX; t.y = e.clientY;
          this.lookX += dx * 1.35;
          this.lookY += dy * 1.35;
          this.isTouchDevice = true;
        }
      }
    }, { passive: true });

    const endPointer = (e) => {
      if (e.pointerType === 'mouse') {
        if (e.button === 0) this._mouseDown[0] = false;
        if (e.button === 2) this._mouseDown[2] = false;
      } else {
        this._touches.delete(e.pointerId);
      }
    };
    cv.addEventListener('pointerup', endPointer);
    cv.addEventListener('pointercancel', endPointer);
    cv.addEventListener('lostpointercapture', (e) => { if (e.pointerType !== 'mouse') this._touches.delete(e.pointerId); });

    cv.addEventListener('wheel', (e) => {
      if (!this.active) return;
      e.preventDefault();
      this.wheel += Math.sign(e.deltaY);
    }, { passive: false });

    document.addEventListener('pointerlockchange', () => {
      const locked = document.pointerLockElement === cv;
      const was = this.pointerLocked;
      this.pointerLocked = locked;
      if (!locked && was) {
        if (this._suppressLockPause) { this._suppressLockPause = false; }
        else if (this.active) { this.just.add('pause'); }
      }
      if (locked) this._suppressLockPause = false;
    });
    // Safety: clear the suppress flag shortly after a successful lock request
    document.addEventListener('pointerlockerror', () => { this._suppressLockPause = false; });
  }

  requestLock() {
    if (this.isTouchDevice) return;
    if (document.pointerLockElement !== this.canvas && this.canvas.requestPointerLock) {
      try {
        const p = this.canvas.requestPointerLock();
        if (p && p.catch) p.catch(() => {});
      } catch (_) { /* ignore */ }
    }
  }
  exitLock() {
    if (document.pointerLockElement === this.canvas) {
      this._suppressLockPause = true;
      try { document.exitPointerLock(); } catch (_) { /* ignore */ }
    }
  }

  /** Called by UI buttons for touch / clicks. */
  pressAction(action) {
    this.isTouchDevice = this.isTouchDevice || matchMedia('(pointer: coarse)').matches;
    if (action === 'transformDown') {
      if (!this.virtualDown.has('transformDown')) this.just.add('transformDown');
      this.virtualDown.add('transformDown');
      return;
    }
    this.virtualDown.add(action);
    this.just.add(action);
  }
  releaseAction(action) {
    this.virtualDown.delete(action);
    if (action === 'transformDown') this.just.add('transformUp');
  }
  setVirtual(action, on) {
    if (on) this.virtualDown.add(action); else this.virtualDown.delete(action);
  }
  releaseHolds() {
    for (const a of ['guard', 'sprint', 'descend', 'jump']) this.virtualDown.delete(a);
  }

  isDown(action) {
    if (action === 'guard' || action === 'sprint' || action === 'descend') {
      // guard/sprint may be physically held or virtual-held
      if (this.virtualDown.has(action)) return true;
    }
    return this.down.has(action) || this.virtualDown.has(action);
  }
  wasPressed(action) { return this.just.has(action); }
  consumeLook() {
    const r = { x: this.lookX, y: this.lookY, wheel: this.wheel };
    this.lookX = 0; this.lookY = 0; this.wheel = 0;
    return r;
  }
  getMove() {
    let x = 0, y = 0;
    if (this.isDown('right')) x += 1;
    if (this.isDown('left')) x -= 1;
    if (this.isDown('forward')) y += 1;
    if (this.isDown('back')) y -= 1;
    x += this.joyX; y += this.joyY;
    const len = Math.hypot(x, y);
    if (len > 1) { x /= len; y /= len; }
    return { x, y };
  }
  endFrame() { this.just.clear(); }
}
