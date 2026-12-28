// Clavier, souris et commandes tactiles simples
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.pressed = new Set();
    this.mouse = { x: 0, y: 0, down: false, justDown: false, justUp: false };
    this.touch = { left: false, right: false, attack: false, justAttack: false, jump: false, dash: false, interact: false, potion: false, weapon: false };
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
    window.addEventListener('blur', () => { this.keys.clear(); this.mouse.down = false; this.touch.left = this.touch.right = this.touch.attack = false; });
    const cv = this.canvas;
    cv.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const r = cv.getBoundingClientRect();
      this.mouse.x = e.clientX - r.left; this.mouse.y = e.clientY - r.top;
    });
    cv.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') { this.isTouch = true; return; }
      const r = cv.getBoundingClientRect();
      this.mouse.x = e.clientX - r.left; this.mouse.y = e.clientY - r.top;
      if (e.button === 0) { this.mouse.down = true; this.mouse.justDown = true; }
      this.onAnyInput && this.onAnyInput();
    });
    window.addEventListener('pointerup', (e) => {
      if (e.pointerType === 'touch') return;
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
        if (key === 'left' || key === 'right' || key === 'attack') {
          this.touch[key] = true;
          if (key === 'attack') this.touch.justAttack = true;
        } else {
          this.touch[key] = true;
        }
        el.classList.add('is-pressed');
      };
      const up = (e) => {
        e.preventDefault();
        if (key === 'left' || key === 'right' || key === 'attack') this.touch[key] = false;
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
    if (this.down(['KeyA', 'ArrowLeft', 'KeyQ']) || this.touch.left) a -= 1;
    if (this.down(['KeyD', 'ArrowRight']) || this.touch.right) a += 1;
    return a;
  }
  get attackHeld() { return this.mouse.down || this.touch.attack; }
  get attackPressed() { return this.mouse.justDown || this.touch.justAttack; }
  endFrame() {
    this.pressed.clear();
    this.mouse.justDown = false;
    this.mouse.justUp = false;
    this.touch.justAttack = false;
    this.touch.jump = false; this.touch.dash = false; this.touch.interact = false; this.touch.potion = false; this.touch.weapon = false;
  }
}
