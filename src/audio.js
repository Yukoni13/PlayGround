// PHYSICIA — petits effets sonores synthétisés (WebAudio), aucun asset externe.
export class AudioSys {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.enabled = true;
    this.last = new Map();
    this.musicNodes = null;
  }
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.32;
      this.master.connect(this.ctx.destination);
    } catch { this.ctx = null; }
  }
  setEnabled(v) { this.enabled = v; if (this.master) this.master.gain.value = v ? 0.32 : 0; }
  tone(freq, dur = 0.12, type = 'sine', vol = 0.3, slideTo = null, delay = 0) {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.02);
  }
  noise(dur = 0.15, vol = 0.3, freq = 900, q = 0.8, delay = 0) {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    const g = this.ctx.createGain(); g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(this.master);
    src.start(t);
  }
  play(name, throttle = 0.045) {
    if (!this.ctx || !this.enabled) return;
    const now = performance.now() / 1000;
    if (this.last.get(name) && now - this.last.get(name) < throttle) return;
    this.last.set(name, now);
    switch (name) {
      case 'hit_light': this.noise(0.09, 0.42, 1900, 0.7); this.tone(220, 0.09, 'triangle', 0.25, 120); break;
      case 'hit_heavy': this.noise(0.2, 0.6, 620, 0.6); this.tone(95, 0.22, 'sine', 0.5, 42); break;
      case 'block': this.noise(0.08, 0.35, 3200, 1.2); this.tone(520, 0.06, 'square', 0.12, 300); break;
      case 'pickup': this.tone(440, 0.07, 'triangle', 0.22, 660); this.tone(660, 0.09, 'triangle', 0.18, 880, 0.06); break;
      case 'throw': this.noise(0.12, 0.25, 1400, 0.8); this.tone(260, 0.12, 'sine', 0.16, 480); break;
      case 'dash': this.noise(0.16, 0.32, 950, 0.6); this.tone(180, 0.16, 'sawtooth', 0.12, 520); break;
      case 'jump': this.tone(240, 0.12, 'triangle', 0.18, 420); break;
      case 'land': this.noise(0.1, 0.25, 380, 0.7); break;
      case 'hurt': this.tone(180, 0.2, 'sawtooth', 0.3, 70); this.noise(0.16, 0.35, 700, 0.7); break;
      case 'gun': this.noise(0.16, 0.55, 780, 0.5); this.tone(140, 0.14, 'square', 0.28, 55); break;
      case 'cannon': this.noise(0.34, 0.7, 310, 0.5); this.tone(75, 0.34, 'sine', 0.55, 35); break;
      case 'explosion': this.noise(0.55, 0.85, 180, 0.5); this.tone(58, 0.5, 'sine', 0.65, 28); break;
      case 'lightning': this.noise(0.12, 0.35, 3600, 1.4); this.tone(1300, 0.09, 'sawtooth', 0.2, 300); this.tone(700, 0.15, 'square', 0.12, 140, 0.035); break;
      case 'charge': this.tone(130, 0.25, 'sawtooth', 0.12, 380); break;
      case 'orb': this.noise(0.22, 0.4, 1250, 0.8); this.tone(260, 0.24, 'sine', 0.24, 90); break;
      case 'thrust': this.noise(0.2, 0.3, 2300, 0.5); this.tone(330, 0.2, 'sawtooth', 0.1, 760); break;
      case 'break': this.noise(0.2, 0.45, 520, 0.6); this.tone(130, 0.14, 'square', 0.15, 70); break;
      case 'victory': [392, 523, 659, 784].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.22, null, i * 0.11)); break;
      case 'defeat': [330, 277, 220, 165].forEach((f, i) => this.tone(f, 0.35, 'sine', 0.22, null, i * 0.14)); break;
      case 'portal': this.tone(330, 0.3, 'sine', 0.2, 880); this.tone(495, 0.4, 'sine', 0.14, 1320, 0.08); break;
      case 'bonus': this.tone(520, 0.12, 'triangle', 0.22, 780); this.tone(780, 0.18, 'sine', 0.2, 1040, 0.08); break;
      case 'break_fail': this.tone(140, 0.12, 'square', 0.14, 90); break;
      case 'card': this.noise(0.07, 0.26, 2600, 1.1); this.tone(620, 0.06, 'triangle', 0.12, 880); break;
      case 'stagger': this.tone(150, 0.16, 'triangle', 0.25, 75); break;
      default: break;
    }
  }
}
