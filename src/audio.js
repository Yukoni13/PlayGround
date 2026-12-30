// Procedural WebAudio soundscape — no external assets.
const CHORDS = [
  [73.42, 110.0, 146.83, 174.61], [58.27, 87.31, 116.54, 146.83],
  [65.41, 98.0, 130.81, 164.81], [55.0, 82.41, 110.0, 130.81],
];
const LYRE = [440, 493.88, 587.33, 659.25, 739.99, 880, 987.77];

export class AudioEngine {
  constructor() {
    this.ctx = null; this.muted = false; this.zone = { village: 0, camp: 0, boss: 0 };
    this.zoneCur = { village: 0, camp: 0, boss: 0 };
    this.pluckT = 2; this.drumT = 0; this.chordT = 0; this.chordIdx = 0;
    this.slow = 0; this.charging = false; this.chargeP = 0; this.flight = 0; this.storm = 0; this.transformed = false;
    this.ready = false;
  }
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      const ctx = this.ctx = new AC();
      this.masterIn = ctx.createGain(); this.masterIn.gain.value = 1;
      this.lp = ctx.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 16000; this.lp.Q.value = 0.6;
      this.master = ctx.createGain(); this.master.gain.value = this.muted ? 0 : 0.85;
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.knee.value = 18; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.22;
      this.masterIn.connect(this.lp); this.lp.connect(this.master); this.master.connect(comp); comp.connect(ctx.destination);
      this.amb = this._gain(0.75, this.masterIn); this.sfx = this._gain(1.0, this.masterIn); this.music = this._gain(0.75, this.masterIn);
      // noise buffer
      const len = ctx.sampleRate * 2; const buf = ctx.createBuffer(1, len, ctx.sampleRate); const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
      // wind
      this.windSrc = ctx.createBufferSource(); this.windSrc.buffer = buf; this.windSrc.loop = true;
      this.windFilter = ctx.createBiquadFilter(); this.windFilter.type = 'bandpass'; this.windFilter.frequency.value = 420; this.windFilter.Q.value = 0.7;
      this.windGain = ctx.createGain(); this.windGain.gain.value = 0.035;
      this.windSrc.connect(this.windFilter); this.windFilter.connect(this.windGain); this.windGain.connect(this.amb); this.windSrc.start();
      // rain
      this.rainSrc = ctx.createBufferSource(); this.rainSrc.buffer = buf; this.rainSrc.loop = true;
      const rhp = ctx.createBiquadFilter(); rhp.type = 'highpass'; rhp.frequency.value = 1100;
      const rlp = ctx.createBiquadFilter(); rlp.type = 'lowpass'; rlp.frequency.value = 6500;
      this.rainGain = ctx.createGain(); this.rainGain.gain.value = 0;
      this.rainSrc.connect(rhp); rhp.connect(rlp); rlp.connect(this.rainGain); this.rainGain.connect(this.amb); this.rainSrc.start();
      // ambient storm pad (4 oscillators)
      this.padOsc = []; this.padGain = ctx.createGain(); this.padGain.gain.value = 0.05;
      const padLP = ctx.createBiquadFilter(); padLP.type = 'lowpass'; padLP.frequency.value = 520; padLP.Q.value = 0.8; this.padLP = padLP;
      padLP.connect(this.padGain); this.padGain.connect(this.music);
      for (let i = 0; i < 4; i++) {
        const o = ctx.createOscillator(); o.type = i < 2 ? 'triangle' : 'sine'; o.frequency.value = CHORDS[0][i];
        const g = ctx.createGain(); g.gain.value = i === 0 ? 0.5 : i === 1 ? 0.36 : 0.22;
        o.connect(g); g.connect(padLP); o.start(); this.padOsc.push(o);
      }
      // charge hum
      this.chargeOsc = ctx.createOscillator(); this.chargeOsc.type = 'sawtooth'; this.chargeOsc.frequency.value = 52;
      const cLP = ctx.createBiquadFilter(); cLP.type = 'lowpass'; cLP.frequency.value = 380;
      this.chargeGain = ctx.createGain(); this.chargeGain.gain.value = 0;
      this.chargeOsc.connect(cLP); cLP.connect(this.chargeGain); this.chargeGain.connect(this.sfx); this.chargeOsc.start();
      // slow-mo drone
      this.slowOsc = ctx.createOscillator(); this.slowOsc.type = 'sine'; this.slowOsc.frequency.value = 46;
      this.slowGain = ctx.createGain(); this.slowGain.gain.value = 0;
      this.slowOsc.connect(this.slowGain); this.slowGain.connect(this.music); this.slowOsc.start();
      // charge noise (wind riser)
      this.riserSrc = ctx.createBufferSource(); this.riserSrc.buffer = buf; this.riserSrc.loop = true;
      this.riserFilter = ctx.createBiquadFilter(); this.riserFilter.type = 'bandpass'; this.riserFilter.frequency.value = 600; this.riserFilter.Q.value = 1.2;
      this.riserGain = ctx.createGain(); this.riserGain.gain.value = 0;
      this.riserSrc.connect(this.riserFilter); this.riserFilter.connect(this.riserGain); this.riserGain.connect(this.amb); this.riserSrc.start();
      this.ready = true;
    } catch (e) { console.warn('Audio init failed', e); }
  }
  _gain(v, dest) { const g = this.ctx.createGain(); g.gain.value = v; g.connect(dest); return g; }
  setMuted(m) { this.muted = m; if (this.master) this.master.gain.setTargetAtTime(m ? 0 : 0.85, this.ctx.currentTime, 0.05); }
  setZone(z) { this.zone = z; }
  update(dt, s = {}) {
    if (!this.ready) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const storm = s.storm ?? 0, rain = s.rain ?? 0, wind = s.wind ?? 0.3, slow = s.slow ? 1 : 0;
    this.storm = storm;
    // smoothing
    this.slow += (slow - this.slow) * Math.min(1, dt * 5);
    this.flight += ((s.flying ? 1 : 0) - this.flight) * Math.min(1, dt * 4);
    this.lp.frequency.setTargetAtTime(slow ? 720 : 16000, t, slow ? 0.12 : 0.25);
    this.windGain.gain.setTargetAtTime(0.03 + wind * 0.045 + storm * 0.05 + this.flight * 0.11, t, 0.25);
    this.windFilter.frequency.setTargetAtTime(340 + wind * 380 + this.flight * 700 + storm * 120, t, 0.3);
    this.rainGain.gain.setTargetAtTime(rain * 0.115, t, 0.5);
    // pad follows slow-mo & transform
    const padMul = 1 - this.slow * 0.5;
    for (let i = 0; i < 4; i++) {
      const base = CHORDS[this.chordIdx][i] * (s.transformed ? 1.0 : 1.0);
      this.padOsc[i].frequency.setTargetAtTime(base * padMul, t, 0.35);
    }
    this.padLP.frequency.setTargetAtTime((s.transformed ? 900 : 520) + storm * 160, t, 0.4);
    this.padGain.gain.setTargetAtTime(slow ? 0.03 : 0.05, t, 0.3);
    this.slowGain.gain.setTargetAtTime(slow ? 0.12 : 0, t, 0.15);
    this.slowOsc.frequency.setTargetAtTime(40, t, 0.3);
    // chord progression
    this.chordT += dt; if (this.chordT > 13) { this.chordT = 0; this.chordIdx = (this.chordIdx + 1) % CHORDS.length; }
    // charge hum
    const cg = this.charging ? (0.045 + this.chargeP * 0.085) : 0;
    this.chargeGain.gain.setTargetAtTime(cg, t, 0.08);
    this.chargeOsc.frequency.setTargetAtTime(52 + (this.chargeP || 0) * 125, t, 0.08);
    this.riserGain.gain.setTargetAtTime(this.charging ? 0.03 + this.chargeP * 0.10 : 0, t, 0.1);
    this.riserFilter.frequency.setTargetAtTime(450 + (this.chargeP || 0) * 1400, t, 0.1);
    // zone crossfades
    for (const k of ['village', 'camp', 'boss']) this.zoneCur[k] += ((this.zone[k] || 0) - this.zoneCur[k]) * Math.min(1, dt * 1.5);
    // lyre plucks in village
    this.pluckT -= dt;
    if (this.pluckT <= 0) {
      this.pluckT = 2.0 + Math.random() * 2.6;
      if (this.zoneCur.village > 0.15) this._pluck(LYRE[Math.floor(Math.random() * LYRE.length)] * (Math.random() < 0.4 ? 0.5 : 1), 0.055 * this.zoneCur.village);
    }
    // war drums in camps & boss arena
    this.drumT -= dt;
    if (this.drumT <= 0) {
      const campI = Math.max(this.zoneCur.camp, this.zoneCur.boss * 1.25);
      if (campI > 0.12) {
        const fast = this.zoneCur.boss > 0.3 || (s.combat || 0) > 0.3;
        this.drumT = fast ? 0.62 : 1.25;
        this._drum(0.34 * campI, fast ? 0.3 : 0);
        if (fast) { setTimeout(() => this._drum(0.2 * campI, 0), 190); }
      } else this.drumT = 0.5;
    }
  }
  /* ------------------ low-level primitives ------------------ */
  _env(g, t, a, peak, d) {
    g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }
  tone({ freq = 440, end = null, dur = 0.25, type = 'sine', gain = 0.2, attack = 0.005, when = 0, dest = null } = {}) {
    if (!this.ready) return; const ctx = this.ctx, t = ctx.currentTime + when;
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t);
    if (end) o.frequency.exponentialRampToValueAtTime(Math.max(10, end), t + attack + dur);
    this._env(g, t, attack, gain, dur); o.connect(g); g.connect(dest || this.sfx); o.start(t); o.stop(t + attack + dur + 0.05);
  }
  noise({ dur = 0.25, gain = 0.2, type = 'lowpass', freq = 1200, end = null, Q = 0.8, attack = 0.01, when = 0, dest = null } = {}) {
    if (!this.ready) return; const ctx = this.ctx, t = ctx.currentTime + when;
    const s = ctx.createBufferSource(); s.buffer = this.noiseBuf; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = type; f.Q.value = Q; f.frequency.setValueAtTime(freq, t);
    if (end) f.frequency.exponentialRampToValueAtTime(Math.max(20, end), t + attack + dur);
    const g = ctx.createGain(); this._env(g, t, attack, gain, dur);
    s.connect(f); f.connect(g); g.connect(dest || this.sfx); s.start(t, Math.random()); s.stop(t + attack + dur + 0.08);
  }
  _pluck(freq, gain) {
    this.tone({ freq, dur: 1.4, type: 'triangle', gain, attack: 0.005, dest: this.music });
    this.tone({ freq: freq * 2.003, dur: 0.7, type: 'sine', gain: gain * 0.35, attack: 0.004, dest: this.music });
  }
  _drum(gain, pitch = 0) {
    this.tone({ freq: 86 + pitch * 30, end: 42, dur: 0.34, type: 'sine', gain, attack: 0.004, dest: this.music });
    this.noise({ dur: 0.12, gain: gain * 0.35, type: 'lowpass', freq: 260, end: 90, dest: this.music });
  }
  /* ------------------------- effects ------------------------- */
  impact(power = 1) {
    if (!this.ready) return;
    this.tone({ freq: 115, end: 40, dur: 0.28, type: 'sine', gain: 0.5 * power, attack: 0.003 });
    this.noise({ dur: 0.22, gain: 0.36 * power, type: 'lowpass', freq: 1100, end: 180, attack: 0.002 });
    const partials = [287, 461, 748, 1207, 1793];
    partials.forEach((f, i) => this.tone({ freq: f * (0.96 + Math.random() * 0.08), dur: 0.55 - i * 0.06, type: 'triangle', gain: (0.085 / (1 + i * 0.25)) * power, attack: 0.002, when: 0.004 * i }));
    if (power > 1.4) this.tone({ freq: 58, end: 27, dur: 0.55, type: 'sine', gain: 0.5 * Math.min(1.6, power) });
  }
  clang() {
    if (!this.ready) return;
    [410, 697, 1130, 1690, 2420].forEach((f, i) => this.tone({ freq: f * (0.93 + Math.random() * 0.14), dur: 0.38 - i * 0.05, type: i % 2 ? 'sine' : 'triangle', gain: 0.11 / (1 + i * 0.2), attack: 0.001, when: i * 0.003 }));
    this.noise({ dur: 0.06, gain: 0.2, type: 'highpass', freq: 2200 });
    this.tone({ freq: 150, end: 70, dur: 0.12, type: 'sine', gain: 0.2 });
  }
  whoosh() { if (!this.ready) return; this.noise({ dur: 0.36, gain: 0.23, type: 'bandpass', freq: 280, end: 1500, Q: 1.3, attack: 0.07 }); this.noise({ dur: 0.25, gain: 0.12, type: 'bandpass', freq: 1400, end: 300, Q: 1.2, attack: 0.02, when: 0.14 }); }
  thunder(power = 1) {
    if (!this.ready) return;
    this.noise({ dur: 0.09, gain: 0.3 * power, type: 'highpass', freq: 2600, attack: 0.001 });
    this.noise({ dur: 2.2, gain: 0.55 * power, type: 'lowpass', freq: 1900, end: 110, Q: 0.6, attack: 0.015 });
    this.tone({ freq: 54, end: 23, dur: 1.7, type: 'sine', gain: 0.42 * Math.min(1.4, power), attack: 0.01 });
    this.noise({ dur: 2.8, gain: 0.2 * power, type: 'lowpass', freq: 300, end: 70, attack: 0.4, when: 0.32 });
  }
  zap() {
    if (!this.ready) return;
    this.tone({ freq: 1500 + Math.random() * 500, end: 160, dur: 0.13, type: 'sawtooth', gain: 0.09, attack: 0.002 });
    this.noise({ dur: 0.14, gain: 0.16, type: 'highpass', freq: 1900, attack: 0.002 });
    this.tone({ freq: 80, end: 45, dur: 0.16, type: 'sine', gain: 0.18 });
  }
  boom() {
    if (!this.ready) return;
    this.tone({ freq: 86, end: 25, dur: 0.7, type: 'sine', gain: 0.68, attack: 0.004 });
    this.noise({ dur: 0.6, gain: 0.46, type: 'lowpass', freq: 600, end: 60, attack: 0.005 });
    this.impact(0.6);
  }
  teleport() { this.whoosh(); this.zap(); this.boom(); }
  catchSound() { this.clang(); this.tone({ freq: 100, end: 48, dur: 0.22, type: 'sine', gain: 0.45, attack: 0.004 }); }
  pickup() { [660, 880, 1320].forEach((f, i) => this.tone({ freq: f, dur: 0.25, type: 'triangle', gain: 0.1, attack: 0.004, when: i * 0.07 })); }
  levelup() { [440, 587.33, 739.99, 880, 1174.66].forEach((f, i) => { this.tone({ freq: f, dur: 0.55, type: 'triangle', gain: 0.13, attack: 0.006, when: i * 0.09, dest: this.music }); this.tone({ freq: f * 2, dur: 0.4, type: 'sine', gain: 0.045, when: i * 0.09, dest: this.music }); }); this.noise({ dur: 0.6, gain: 0.05, type: 'highpass', freq: 5000, when: 0.2 }); }
  gong() {
    if (!this.ready) return;
    [58, 87, 132, 178, 241, 318].forEach((f, i) => { this.tone({ freq: f, dur: 3.6 - i * 0.35, type: i < 2 ? 'sine' : 'triangle', gain: 0.26 / (1 + i * 0.35), attack: 0.02, when: i * 0.015 }); });
    this.noise({ dur: 1.8, gain: 0.2, type: 'lowpass', freq: 420, end: 70, attack: 0.05 });
  }
  hurt() { this.noise({ dur: 0.2, gain: 0.24, type: 'lowpass', freq: 520, end: 180, attack: 0.002 }); this.tone({ freq: 190, end: 78, dur: 0.2, type: 'sawtooth', gain: 0.1, attack: 0.003 }); }
  ui() { this.tone({ freq: 880, dur: 0.05, type: 'sine', gain: 0.045, attack: 0.002 }); }
  chime() { this.tone({ freq: 1174.66, dur: 0.5, type: 'sine', gain: 0.07, attack: 0.003 }); this.tone({ freq: 1760, dur: 0.65, type: 'sine', gain: 0.045, attack: 0.003, when: 0.06 }); }
  roar() {
    if (!this.ready) return;
    this.tone({ freq: 92, end: 46, dur: 1.0, type: 'sawtooth', gain: 0.3, attack: 0.08 });
    this.tone({ freq: 138, end: 58, dur: 0.9, type: 'square', gain: 0.07, attack: 0.1 });
    this.noise({ dur: 1.0, gain: 0.28, type: 'lowpass', freq: 500, end: 150, Q: 1.1, attack: 0.12 });
  }
  chargeStrike(p) {
    this.thunder(0.45 + p * 0.6); this.zap();
  }
  transformBurst() {
    this.thunder(1.6); this.boom(); this.zap();
    [146.83, 220, 293.66, 440, 587.33].forEach((f, i) => this.tone({ freq: f, dur: 1.6, type: 'triangle', gain: 0.1, attack: 0.02, when: 0.1 + i * 0.05, dest: this.music }));
  }
  step(water = false) {
    if (water) this.noise({ dur: 0.18, gain: 0.07, type: 'bandpass', freq: 900, Q: 0.8 });
    else this.tone({ freq: 78, end: 50, dur: 0.09, type: 'sine', gain: 0.055, attack: 0.004 });
  }
  splash() { this.noise({ dur: 0.3, gain: 0.14, type: 'bandpass', freq: 1200, end: 500, Q: 0.8, attack: 0.01 }); }
  fail() { this.tone({ freq: 220, end: 150, dur: 0.16, type: 'triangle', gain: 0.09 }); }
}
