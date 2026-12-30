// Fully procedural WebAudio soundscape: wind, rain, thunder, metal, magic.
export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.volume = 0.58;
    this.amb = null;
    this._lastStep = 0;
  }

  init() {
    if (this.ctx) { this.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      const ctx = this.ctx = new AC();
      this.master = ctx.createGain();
      this.master.gain.value = this.muted ? 0 : this.volume;
      this.compressor = ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -16; this.compressor.knee.value = 18; this.compressor.ratio.value = 5;
      this.slowFilter = ctx.createBiquadFilter();
      this.slowFilter.type = 'lowpass'; this.slowFilter.frequency.value = 18000; this.slowFilter.Q.value = 0.5;
      this.slowFilter.connect(this.compressor);
      this.compressor.connect(this.master);
      this.master.connect(ctx.destination);

      // shared noise buffer
      const len = Math.floor(ctx.sampleRate * 2.5);
      this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this._buildAmbience();
    } catch (e) { console.warn('Audio init failed', e); this.ctx = null; }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  setMuted(m) {
    this.muted = m;
    if (this.ctx) this.master.gain.setTargetAtTime(m ? 0 : this.volume, this.ctx.currentTime, 0.05);
  }

  _noise(loop = false) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf; src.loop = loop;
    return src;
  }

  _buildAmbience() {
    const ctx = this.ctx;
    const out = this.slowFilter;
    // --- wind ---
    const windSrc = this._noise(true);
    const windBP = ctx.createBiquadFilter(); windBP.type = 'bandpass'; windBP.frequency.value = 520; windBP.Q.value = 0.85;
    const windLP = ctx.createBiquadFilter(); windLP.type = 'lowpass'; windLP.frequency.value = 1100;
    const windGain = ctx.createGain(); windGain.gain.value = 0.0;
    windSrc.connect(windBP); windBP.connect(windLP); windLP.connect(windGain); windGain.connect(out); windSrc.start();
    // gusting LFO
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.13;
    const lfoG = ctx.createGain(); lfoG.gain.value = 180; lfo.connect(lfoG); lfoG.connect(windBP.frequency); lfo.start();

    // --- rain ---
    const rainSrc = this._noise(true);
    const rainHP = ctx.createBiquadFilter(); rainHP.type = 'highpass'; rainHP.frequency.value = 1700;
    const rainBP = ctx.createBiquadFilter(); rainBP.type = 'peaking'; rainBP.frequency.value = 4200; rainBP.gain.value = 4; rainBP.Q.value = 0.7;
    const rainGain = ctx.createGain(); rainGain.gain.value = 0;
    rainSrc.connect(rainHP); rainHP.connect(rainBP); rainBP.connect(rainGain); rainGain.connect(out); rainSrc.start();

    // --- deep storm drone ---
    const d1 = ctx.createOscillator(); d1.type = 'sine'; d1.frequency.value = 43;
    const d2 = ctx.createOscillator(); d2.type = 'sawtooth'; d2.frequency.value = 64.5;
    const dLP = ctx.createBiquadFilter(); dLP.type = 'lowpass'; dLP.frequency.value = 180; dLP.Q.value = 1.2;
    const dGain = ctx.createGain(); dGain.gain.value = 0.012;
    d1.connect(dLP); d2.connect(dLP); dLP.connect(dGain); dGain.connect(out); d1.start(); d2.start();

    // --- slow-motion hum ---
    const s1 = ctx.createOscillator(); s1.type = 'sawtooth'; s1.frequency.value = 55;
    const s2 = ctx.createOscillator(); s2.type = 'sine'; s2.frequency.value = 82.4;
    const sLP = ctx.createBiquadFilter(); sLP.type = 'lowpass'; sLP.frequency.value = 280;
    const sGain = ctx.createGain(); sGain.gain.value = 0;
    s1.connect(sLP); s2.connect(sLP); sLP.connect(sGain); sGain.connect(out); s1.start(); s2.start();

    // --- charge rumble (transformation) ---
    const cSrc = this._noise(true);
    const cLP = ctx.createBiquadFilter(); cLP.type = 'lowpass'; cLP.frequency.value = 140; cLP.Q.value = 1.5;
    const cOsc = ctx.createOscillator(); cOsc.type = 'sawtooth'; cOsc.frequency.value = 46;
    const cOscG = ctx.createGain(); cOscG.gain.value = 0.35;
    const cGain = ctx.createGain(); cGain.gain.value = 0;
    cSrc.connect(cLP); cOsc.connect(cOscG); cOscG.connect(cLP); cLP.connect(cGain); cGain.connect(out); cSrc.start(); cOsc.start();

    this.amb = { windBP, windLP, windGain, rainHP, rainGain, dLP, dGain, s1, s2, sGain, cLP, cOsc, cGain };
  }

  updateAmbience({ wind = 0, rain = 0, storm = 0, slow = false, charge = 0, speed = 0, altitude = 0 }) {
    if (!this.ctx || !this.amb) return;
    const t = this.ctx.currentTime, a = this.amb;
    const windTarget = 0.035 + wind * 0.13 + speed * 0.055 + altitude * 0.014;
    a.windGain.gain.setTargetAtTime(Math.min(0.32, windTarget), t, 0.5);
    a.windBP.frequency.setTargetAtTime(380 + wind * 420 + speed * 160, t, 0.6);
    a.rainGain.gain.setTargetAtTime(rain * 0.115 + storm * rain * 0.07, t, 0.5);
    a.dGain.gain.setTargetAtTime(0.01 + storm * 0.035, t, 0.6);
    a.dLP.frequency.setTargetAtTime(150 + storm * 110, t, 0.6);
    a.sGain.gain.setTargetAtTime(slow ? 0.085 : 0, t, 0.12);
    this.slowFilter.frequency.setTargetAtTime(slow ? 620 : 18000, t, slow ? 0.16 : 0.22);
    a.cGain.gain.setTargetAtTime(charge * 0.26, t, 0.12);
    a.cOsc.frequency.setTargetAtTime(44 + charge * 90, t, 0.15);
    a.cLP.frequency.setTargetAtTime(130 + charge * 320, t, 0.15);
  }

  _tone({ type = 'sine', f0 = 440, f1 = f0, dur = 0.3, gain = 0.2, attack = 0.005, delay = 0, pan = 0 }) {
    if (!this.ctx) return;
    const ctx = this.ctx, t0 = ctx.currentTime + delay;
    const o = ctx.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0, t0);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t0 + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(this.slowFilter);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }

  _burst({ dur = 0.2, gain = 0.2, type = 'lowpass', f0 = 800, f1 = f0, q = 0.8, delay = 0, attack = 0.004, curve = 'exp' }) {
    if (!this.ctx) return;
    const ctx = this.ctx, t0 = ctx.currentTime + delay;
    const src = this._noise(false);
    const f = ctx.createBiquadFilter(); f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t0);
    if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + attack);
    if (curve === 'exp') g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    else g.gain.linearRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(this.slowFilter);
    src.start(t0, Math.random() * 1.5, dur + 0.08);
  }

  ui() { this._tone({ type: 'triangle', f0: 720, f1: 540, dur: 0.09, gain: 0.1 }); }
  hover() { this._tone({ type: 'sine', f0: 880, dur: 0.04, gain: 0.035 }); }

  whoosh(pitch = 1, gain = 0.18) {
    this._burst({ dur: 0.28, gain, type: 'bandpass', f0: 260 * pitch, f1: 1300 * pitch, q: 1.1, attack: 0.07, curve: 'lin' });
  }

  swing(pitch = 1) {
    this._burst({ dur: 0.18, gain: 0.16, type: 'bandpass', f0: 380 * pitch, f1: 1700 * pitch, q: 1.4, attack: 0.04, curve: 'lin' });
  }

  impact(weight = 1, metal = true) {
    const low = 78 - weight * 16;
    this._tone({ type: 'sine', f0: low, f1: 32, dur: 0.3 + weight * 0.16, gain: Math.min(0.55, 0.28 + weight * 0.14) });
    this._burst({ dur: 0.24, gain: Math.min(0.4, 0.18 + weight * 0.1), type: 'lowpass', f0: 500, f1: 130 });
    if (metal) {
      const base = 310 + Math.random() * 60;
      [1, 1.67, 2.74, 4.1].forEach((m, i) => this._tone({
        type: i % 2 ? 'triangle' : 'sine', f0: base * m, f1: base * m * 0.92, dur: 0.38 - i * 0.05, gain: (0.075 / (i + 1)) * (0.8 + weight * 0.4), delay: 0.002 * i
      }));
    }
  }

  punch(weight = 1) {
    this._tone({ type: 'sine', f0: 130 - weight * 25, f1: 44, dur: 0.16, gain: 0.4 });
    this._burst({ dur: 0.11, gain: 0.22, type: 'lowpass', f0: 900, f1: 200 });
  }

  clang() {
    const base = 420 + Math.random() * 90;
    [1, 1.52, 2.31, 3.44, 4.8].forEach((m, i) => this._tone({ type: 'sine', f0: base * m, f1: base * m * 0.96, dur: 0.55 - i * 0.07, gain: 0.11 / (i * 0.7 + 1) }));
    this._burst({ dur: 0.08, gain: 0.2, type: 'highpass', f0: 2500 });
  }

  thunder(intensity = 1, close = true) {
    const g = Math.min(1, intensity);
    if (close) {
      this._burst({ dur: 0.14, gain: 0.32 * g, type: 'highpass', f0: 900, f1: 300, attack: 0.003 });
      this._burst({ dur: 0.42, gain: 0.28 * g, type: 'bandpass', f0: 1700, f1: 300, q: 0.7, attack: 0.005 });
    }
    this._burst({ dur: 2.4 + g, gain: 0.52 * g, type: 'lowpass', f0: 170 + g * 110, f1: 55, q: 0.8, attack: 0.04, delay: 0.02 });
    this._burst({ dur: 1.6, gain: 0.22 * g, type: 'lowpass', f0: 300, f1: 80, q: 1.2, attack: 0.15, delay: 0.22 });
    this._tone({ type: 'sine', f0: 52, f1: 28, dur: 1.2, gain: 0.3 * g, delay: 0.05 });
  }

  zap(intensity = 1) {
    const g = Math.min(1.2, intensity);
    this._burst({ dur: 0.12, gain: 0.24 * g, type: 'highpass', f0: 2100, f1: 900, attack: 0.002 });
    this._burst({ dur: 0.22, gain: 0.18 * g, type: 'bandpass', f0: 3800, f1: 1300, q: 1.2, attack: 0.002, delay: 0.025 });
    this._tone({ type: 'sawtooth', f0: 1300 + Math.random() * 300, f1: 120, dur: 0.16, gain: 0.09 * g });
    this._tone({ type: 'square', f0: 180 + Math.random() * 80, f1: 60, dur: 0.2, gain: 0.055 * g, delay: 0.015 });
  }

  pickup() {
    this.clang();
    this._tone({ type: 'triangle', f0: 523, f1: 784, dur: 0.25, gain: 0.12, delay: 0.04 });
    this._tone({ type: 'sine', f0: 1046, dur: 0.3, gain: 0.08, delay: 0.11 });
  }

  hurt() {
    this._tone({ type: 'sawtooth', f0: 210, f1: 90, dur: 0.2, gain: 0.14 });
    this._burst({ dur: 0.16, gain: 0.2, type: 'lowpass', f0: 700, f1: 180 });
  }

  footstep(heavy = false) {
    if (!this.ctx) return;
    const n = performance.now();
    if (n - this._lastStep < 110) return;
    this._lastStep = n;
    this._burst({ dur: 0.07, gain: heavy ? 0.07 : 0.035, type: 'lowpass', f0: heavy ? 320 : 520, f1: 140 });
  }

  jump() { this._burst({ dur: 0.16, gain: 0.1, type: 'bandpass', f0: 260, f1: 760, q: 1, attack: 0.03, curve: 'lin' }); }

  land(weight = 1) {
    this._tone({ type: 'sine', f0: 92, f1: 34, dur: 0.26, gain: 0.22 + weight * 0.2 });
    this._burst({ dur: 0.2, gain: 0.16 + weight * 0.12, type: 'lowpass', f0: 420, f1: 110 });
  }

  goodDeed() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this._tone({ type: 'triangle', f0: f, dur: 0.55, gain: 0.085, delay: i * 0.075 }));
    this._tone({ type: 'sine', f0: 261.6, dur: 1.1, gain: 0.06, delay: 0.04 });
  }

  badDeed() {
    this.thunder(1.1, true);
    this._tone({ type: 'sawtooth', f0: 110, f1: 58, dur: 1.8, gain: 0.24 });
    this._tone({ type: 'sawtooth', f0: 116.5, f1: 61, dur: 1.8, gain: 0.18, delay: 0.03 });
    this._tone({ type: 'sine', f0: 55, f1: 30, dur: 2.4, gain: 0.3 });
  }

  levelUp() {
    [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this._tone({ type: 'triangle', f0: f, dur: 0.55, gain: 0.11, delay: i * 0.085 }));
    this._burst({ dur: 0.5, gain: 0.06, type: 'highpass', f0: 5000, attack: 0.1, delay: 0.2 });
  }

  enemyDeath() {
    this._tone({ type: 'sawtooth', f0: 240, f1: 52, dur: 0.42, gain: 0.12 });
    this._burst({ dur: 0.3, gain: 0.14, type: 'lowpass', f0: 650, f1: 120 });
  }

  parry() {
    [880, 1320, 1760, 2640].forEach((f, i) => this._tone({ type: 'sine', f0: f, f1: f * 0.98, dur: 0.32, gain: 0.12 / (i * 0.6 + 1) }));
    this._burst({ dur: 0.07, gain: 0.26, type: 'highpass', f0: 3200 });
  }

  teleportOut() {
    this._burst({ dur: 0.22, gain: 0.24, type: 'bandpass', f0: 2200, f1: 180, q: 1.6, attack: 0.004 });
    this.zap(0.9);
  }
  teleportIn() {
    this.thunder(0.9, true);
    this.zap(1);
  }

  pulseGood() {
    [659.25, 987.77, 1318.5].forEach((f, i) => this._tone({ type: 'sine', f0: f, dur: 0.7, gain: 0.08, delay: i * 0.06 }));
  }

  victory() {
    [261.6, 329.6, 392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this._tone({ type: 'triangle', f0: f, dur: 1.6, gain: 0.095, delay: i * 0.11 });
      this._tone({ type: 'sine', f0: f / 2, dur: 2.0, gain: 0.055, delay: i * 0.11 });
    });
    this.thunder(1, false);
  }
}
