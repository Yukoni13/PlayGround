// Unified keyboard / mouse / touch input.
const KEY_ACTIONS = {
  KeyJ: 'attack', KeyL: 'heavy', KeyG: 'slam', KeyR: 'recall', KeyV: 'dash', KeyQ: 'teleport',
  KeyF: 'bolt', KeyH: 'skystrike', KeyU: 'ultimate', KeyE: 'interact',
};
const HOLD_KEYS = { KeyX: 'transform', KeyZ: 'parry', KeyB: 'overcharge', KeyC: 'throw' };
const TAP_KEYS = { Space: 'jump', KeyT: 'slow', KeyM: 'map', KeyK: 'travel', Escape: 'pause', KeyP: 'skills', Tab: 'skills' };

export class Input {
  constructor(canvas, touchRoot, onAction) {
    this.canvas = canvas; this.onAction = onAction;
    this.keys = new Set(); this.joy = { x: 0, y: 0 };
    this.camDX = 0; this.camDY = 0; this.zoom = 0;
    this.sens = 1;
    this.touchMode = matchMedia('(pointer: coarse)').matches || innerWidth <= 820;
    document.body.classList.toggle('touch', this.touchMode);
    this.bindKeyboard(); this.bindMouse(); this.bindJoystick(); this.bindTouchButtons(touchRoot); this.bindLookZone(); this.bindPowersDrawer();
  }
  fire(name, phase = 'down') {
    if (name === 'interact' && phase === 'down') this.onAction('interactTap');
    this.onAction(name, phase);
  }
  bindKeyboard() {
    addEventListener('keydown', e => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        // Keep form controls from triggering combat keys, but let Escape close the pause menu.
        if (e.code === 'Escape' && !e.repeat) this.fire('pause', 'down');
        return;
      }
      if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      if (e.repeat) return;
      this.keys.add(e.code); this.keys.add(e.key.length === 1 ? e.key.toLowerCase() : e.key);
      if (KEY_ACTIONS[e.code]) { this.fire(KEY_ACTIONS[e.code], 'down'); this.fire(KEY_ACTIONS[e.code], 'up'); }
      else if (HOLD_KEYS[e.code]) {
        this._hold = this._hold || {}; const n = HOLD_KEYS[e.code];
        if (this._hold[n]) return; this._hold[n] = true; this.fire(n, 'down');
      } else if (TAP_KEYS[e.code]) this.fire(TAP_KEYS[e.code], 'down');
    });
    addEventListener('keyup', e => {
      this.keys.delete(e.code); this.keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
      if (HOLD_KEYS[e.code] && this._hold && this._hold[HOLD_KEYS[e.code]]) { this._hold[HOLD_KEYS[e.code]] = false; this.fire(HOLD_KEYS[e.code], 'up'); }
    });
    addEventListener('blur', () => this.releaseAll());
  }
  releaseAll() {
    this.keys.clear(); this.joy.x = this.joy.y = 0;
    if (this._hold) for (const k of Object.keys(this._hold)) if (this._hold[k]) { this._hold[k] = false; this.onAction(k, 'up'); }
  }
  bindMouse() {
    const c = this.canvas;
    let down = false, drag = false, lastX = 0, lastY = 0, button = 0;
    c.addEventListener('contextmenu', e => e.preventDefault());
    c.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch') return;
      c.setPointerCapture(e.pointerId);
      button = e.button; lastX = e.clientX; lastY = e.clientY; drag = false;
      if (e.button === 0) down = true;
      if (e.button === 2) { this.fire('heavy', 'down'); this.fire('heavy', 'up'); down = true; }
    });
    c.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch' || !down) return;
      const dx = e.clientX - lastX, dy = e.clientY - lastY; lastX = e.clientX; lastY = e.clientY;
      if (Math.abs(dx) + Math.abs(dy) > 2) drag = true;
      this.camDX += dx; this.camDY += dy;
    });
    const up = e => {
      if (e.pointerType === 'touch') return;
      if (down && e.button === 0 && !drag) { this.fire('attack', 'down'); this.fire('attack', 'up'); }
      down = false; drag = false;
    };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', () => { down = false; });
    c.addEventListener('wheel', e => { e.preventDefault(); this.zoom += Math.sign(e.deltaY) * 0.9; }, { passive: false });
  }
  bindLookZone() {
    const zone = document.querySelector('#look-zone'); if (!zone) return;
    let id = null, lx = 0, ly = 0;
    zone.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; lx = e.clientX; ly = e.clientY; zone.setPointerCapture(e.pointerId); });
    zone.addEventListener('pointermove', e => {
      if (e.pointerId !== id) return;
      this.camDX += (e.clientX - lx) * 1.25; this.camDY += (e.clientY - ly) * 1.25; lx = e.clientX; ly = e.clientY;
    });
    const end = e => { if (e.pointerId === id) id = null; };
    zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end);
  }
  bindJoystick() {
    const base = document.querySelector('#joy-base'), knob = document.querySelector('#joy-knob'); if (!base || !knob) return;
    let id = null;
    const move = e => {
      const r = base.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      let dx = e.clientX - cx, dy = e.clientY - cy; const max = r.width * 0.34, len = Math.hypot(dx, dy);
      if (len > max) { dx = dx / len * max; dy = dy / len * max; }
      this.joy.x = dx / max; this.joy.y = dy / max; knob.style.transform = `translate(${dx}px, ${dy}px)`;
    };
    base.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (id !== null) return; id = e.pointerId; base.setPointerCapture(e.pointerId); base.classList.add('active'); move(e); });
    base.addEventListener('pointermove', e => { if (e.pointerId === id) move(e); });
    const end = e => { if (e.pointerId !== id) return; id = null; this.joy.x = this.joy.y = 0; knob.style.transform = 'translate(0,0)'; base.classList.remove('active'); };
    base.addEventListener('pointerup', end); base.addEventListener('pointercancel', end);
  }
  bindTouchButtons(root) {
    if (!root) return;
    root.querySelectorAll('[data-action]').forEach(btn => {
      const act = btn.dataset.action, hold = btn.dataset.hold === '1';
      let pid = null;
      btn.addEventListener('pointerdown', e => {
        e.preventDefault(); e.stopPropagation();
        if (btn.classList.contains('disabled')) return;
        pid = e.pointerId; try { btn.setPointerCapture(pid); } catch {}
        btn.classList.add('pressed');
        this.onAction(act, 'down');
        if (btn.closest('#touchAbilities') && !hold) this.closePowersDrawer();
      });
      const up = e => {
        if (pid === null) return;
        pid = null; btn.classList.remove('pressed');
        if (hold) this.onAction(act, 'up');
        if (btn.closest('#touchAbilities') && hold) this.closePowersDrawer();
      };
      btn.addEventListener('pointerup', up); btn.addEventListener('pointercancel', up); btn.addEventListener('lostpointercapture', up);
    });
  }
  bindPowersDrawer() {
    const btn = document.getElementById('btnPowers');
    if (!btn) return;
    btn.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation();
      const open = !document.body.classList.contains('powers-open');
      document.body.classList.toggle('powers-open', open);
      btn.classList.toggle('active', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
  closePowersDrawer() {
    document.body.classList.remove('powers-open');
    const btn = document.getElementById('btnPowers');
    if (btn) { btn.classList.remove('active'); btn.setAttribute('aria-expanded', 'false'); }
  }
  // combined movement axes: x = right, y = forward (W = +1)
  getMove() {
    let x = 0, y = 0;
    if (this.keys.has('KeyA') || this.keys.has('a')) x -= 1;
    if (this.keys.has('KeyD') || this.keys.has('d')) x += 1;
    if (this.keys.has('KeyW') || this.keys.has('w')) y += 1;
    if (this.keys.has('KeyS') || this.keys.has('s')) y -= 1;
    x += this.joy.x; y += -this.joy.y;
    const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
    return { x, y };
  }
  getCamKeys(dt) {
    let yaw = 0, pitch = 0;
    if (this.keys.has('ArrowLeft')) yaw -= 1.9 * dt;
    if (this.keys.has('ArrowRight')) yaw += 1.9 * dt;
    if (this.keys.has('ArrowUp')) pitch -= 0.9 * dt;
    if (this.keys.has('ArrowDown')) pitch += 0.9 * dt;
    return { yaw, pitch };
  }
  consumeCamera() {
    const s = 0.0042 * this.sens;
    const dx = this.camDX * s, dy = this.camDY * s * 0.75; this.camDX = 0; this.camDY = 0; return { dx, dy };
  }
  consumeZoom() { const z = this.zoom; this.zoom = 0; return z; }
  setSensitivity(v) { this.sens = Math.min(2, Math.max(0.35, Number(v) || 1)); }
  isDown(code) { return this.keys.has(code); }
  clearHolds() { this._hold = {}; }
}
