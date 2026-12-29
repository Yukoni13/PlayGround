// Clavier, souris et commandes tactiles simples
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.pressed = new Set();
    this.mouse = { x: 0, y: 0, down: false, justDown: false, justUp: false };
    this.touch = { left: false, right: false, jump: false, jumpHeld: false, dash: false, interact: false, potion: false, weapon: false };
    // Stick droit tactile : oriente le bras et l'arme (vecteur normalisé -1..1)
    this.aimStick = { active: false, x: 0, y: 0, ox: 0, oy: 0, id: null };
    this.isTouch = false;
    this.onAnyInput = null;
    this._bind();
  }
  _bind() {
    window.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
      if (!this.keys.has(e.code)) this.pressed.add(e.code);
      this.keys.add(e.code);
      this.onAnyInput && this.onAnyInput();
    });
    window.addEventListener('keyup', (e) => { this.keys.delete(e.code); });
    window.addEventListener('blur', () => { this.keys.clear(); this.mouse.down = false; this.touch.left = this.touch.right = this.touch.jumpHeld = false; this.aimStick.active = false; this.aimStick.id = null; });
    const cv = this.canvas;
    cv.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const r = cv.getBoundingClientRect();
      this.mouse.x = e.clientX - r.left; this.mouse.y = e.clientY - r.top;
    });
    cv.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') {
        this.isTouch = true;
        // Zone droite de l'écran = joystick droit (viser / diriger l'arme)
        if (e.clientX > window.innerWidth * 0.42 && !this.aimStick.active) {
          e.preventDefault();
          this.aimStick.active = true; this.aimStick.id = e.pointerId;
          this.aimStick.ox = e.clientX; this.aimStick.oy = e.clientY;
          this.aimStick.x = 0; this.aimStick.y = 0;
          try { cv.setPointerCapture(e.pointerId); } catch { /* ignore */ }
          this.onAnyInput && this.onAnyInput();
        }
        return;
      }
      const r = cv.getBoundingClientRect();
      this.mouse.x = e.clientX - r.left; this.mouse.y = e.clientY - r.top;
      if (e.button === 0) { this.mouse.down = true; this.mouse.justDown = true; }
      this.onAnyInput && this.onAnyInput();
    });
    const moveAim = (e) => {
      if (!this.aimStick.active || e.pointerId !== this.aimStick.id) return;
      const max = 52;
      let dx = e.clientX - this.aimStick.ox, dy = e.clientY - this.aimStick.oy;
      const len = Math.hypot(dx, dy);
      if (len > max) { dx = (dx / len) * max; dy = (dy / len) * max; }
      this.aimStick.x = dx / max; this.aimStick.y = dy / max;
    };
    const endAim = (e) => {
      if (e.pointerId !== this.aimStick.id) return;
      this.aimStick.active = false; this.aimStick.id = null; this.aimStick.x = 0; this.aimStick.y = 0;
    };
    cv.addEventListener('pointermove', moveAim);
    cv.addEventListener('pointerup', endAim);
    cv.addEventListener('pointercancel', endAim);
    window.addEventListener('pointerup', (e) => {
      if (e.pointerType === 'touch') { endAim(e); return; }
      if (e.button === 0 && this.mouse.down) { this.mouse.down = false; this.mouse.justUp = true; }
    });
    cv.addEventListener('contextmenu', (e) => e.preventDefault());

    // Boutons tactiles
    document.querySelectorAll('[data-touch]').forEach((el) => {
      const key = el.dataset.touch;
      const down = (e) => {
        e.preventDefault();
        this.isTouch = true;
        this.onAnyInput && this.onAnyInput();
        if (key === 'left' || key === 'right') {
          this.touch[key] = true;
        } else if (key === 'jump') {
          this.touch.jump = true; this.touch.jumpHeld = true;
        } else {
          this.touch[key] = true;
        }
        el.classList.add('is-pressed');
      };
      const up = (e) => {
        e.preventDefault();
        if (key === 'left' || key === 'right') this.touch[key] = false;
        else if (key === 'jump') this.touch.jumpHeld = false;
        el.classList.remove('is-pressed');
      };
      el.addEventListener('pointerdown', down);
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
      el.addEventListener('pointerleave', up);
    });
  }
  down(code) { return this.keys.has(code) || (Array.isArray(code) && code.some(c => this.keys.has(c))); }
  wasPressed(code) {
    if (Array.isArray(code)) return code.some(c => this.pressed.has(c));
    return this.pressed.has(code);
  }
  axisX() {
    let a = 0;
    if (this.down(['KeyA', 'ArrowLeft']) || this.touch.left) a -= 1;
    if (this.down(['KeyD', 'ArrowRight']) || this.touch.right) a += 1;
    return a;
  }
  // Pas de bouton d'attaque : sur mobile, le joystick droit oriente le bras ET frappe dès qu'on le pousse.
  get aimStickEngaged() {
    const s = this.aimStick;
    return !!(s && s.active && Math.hypot(s.x, s.y) > 0.16);
  }
  get attackHeld() { return this.mouse.down || this.aimStickEngaged; }
  get attackPressed() { return this.mouse.justDown || this.aimStickEngaged; }
  endFrame() {
    this.pressed.clear();
    this.mouse.justDown = false;
    this.mouse.justUp = false;
    this.touch.jump = false; this.touch.dash = false; this.touch.interact = false; this.touch.potion = false; this.touch.weapon = false;
  }
}
