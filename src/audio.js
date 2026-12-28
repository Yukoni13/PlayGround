// Petits effets sonores synthétisés (WebAudio) — aucun fichier externe
export class AudioFX {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.enabled = true;
    this.volume = 0.28;
  }
  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.volume;
      this.master.connect(this.ctx.destination);
    } catch { this.ctx = null; }
  }
  setEnabled(v) {
    this.enabled = v;
    if (this.master) this.master.gain.value = v ? this.volume : 0;
  }
  tone(freq, dur, type = 'sine', vol = 0.5, slideTo = null, delay = 0) {
    if (!this.ctx || !this.enabled) return;
    try {
      const t0 = this.ctx.currentTime + delay;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t0);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.015, dur * 0.2));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(this.master);
      o.start(t0); o.stop(t0 + dur + 0.02);
    } catch { /* silencieux */ }
  }
  noise(dur, vol = 0.3, filterFreq = 1200, q = 1, delay = 0) {
    if (!this.ctx || !this.enabled) return;
    try {
      const t0 = this.ctx.currentTime + delay;
      const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.ctx.createBufferSource(); src.buffer = buf;
      const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = filterFreq; f.Q.value = q;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(f); f.connect(g); g.connect(this.master);
      src.start(t0);
    } catch { /* silencieux */ }
  }
  play(name) {
    switch (name) {
      case 'swing': this.noise(0.14, 0.28, 2400, 1.6); this.tone(420, 0.1, 'triangle', 0.12, 190); break;
      case 'hit': this.noise(0.1, 0.4, 500, 1.2); this.tone(150, 0.12, 'square', 0.25, 60); break;
      case 'heavy': this.noise(0.2, 0.5, 260, 1); this.tone(90, 0.25, 'sawtooth', 0.32, 38); break;
      case 'jump': this.tone(300, 0.12, 'triangle', 0.2, 520); break;
      case 'dash': this.noise(0.2, 0.3, 900, 0.8); this.tone(520, 0.16, 'sine', 0.12, 160); break;
      case 'hurt': this.tone(240, 0.22, 'sawtooth', 0.3, 90); this.noise(0.14, 0.25, 700); break;
      case 'pickup': this.tone(660, 0.1, 'triangle', 0.22); this.tone(990, 0.16, 'triangle', 0.2, null, 0.07); break;
      case 'shard': this.tone(1180, 0.07, 'sine', 0.12, 1560); break;
      case 'chest': this.tone(392, 0.12, 'triangle', 0.24); this.tone(523, 0.12, 'triangle', 0.24, null, 0.1); this.tone(784, 0.28, 'triangle', 0.26, null, 0.2); break;
      case 'levelup': [392, 523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.26, 'triangle', 0.26, null, i * 0.09)); break;
      case 'relic': [262, 330, 392, 523, 659, 784].forEach((f, i) => this.tone(f, 0.5, 'sine', 0.3, null, i * 0.11)); this.noise(0.8, 0.12, 3200, 0.6); break;
      case 'shrine': [523, 659, 784].forEach((f, i) => this.tone(f, 0.4, 'sine', 0.2, null, i * 0.1)); break;
      case 'gate': this.tone(110, 1.2, 'sawtooth', 0.24, 220); this.noise(1.0, 0.26, 300, 0.5); break;
      case 'boss': this.tone(72, 0.9, 'sawtooth', 0.4, 40); this.noise(0.7, 0.35, 180, 0.6); break;
      case 'die': this.tone(200, 0.5, 'sawtooth', 0.3, 50); break;
      case 'shoot': this.tone(520, 0.14, 'square', 0.12, 220); break;
      case 'potion': this.tone(440, 0.16, 'sine', 0.24, 880); this.tone(660, 0.2, 'sine', 0.2, 1100, 0.1); break;
      case 'click': this.tone(600, 0.05, 'triangle', 0.16); break;
      case 'victory': [392, 523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.6, 'triangle', 0.28, null, i * 0.13)); break;
      case 'thunder': this.noise(0.3, 0.4, 1800, 0.7); this.tone(880, 0.2, 'sawtooth', 0.16, 120); break;
      default: break;
    }
  }
}
