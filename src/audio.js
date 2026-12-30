import { clamp, rand, saturate } from './utils.js';

export class AudioEngine {
  constructor() {
    this.ctx = null; this.enabled = true; this.ready = false;
    this.slow = false; this.chargeActive = false; this.zone = 'field';
    this.chimeTimer = 6; this.rainTargets = 0; this.windTargets = 0;
  }
  async init() {
    if (this.ready) { if (this.ctx.state === 'suspended') await this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = this.ctx = new AC();
    this.master = ctx.createGain(); this.master.gain.value = 0.62;
    this.comp = ctx.createDynamicsCompressor();
    this.comp.threshold.value = -16; this.comp.knee.value = 18; this.comp.ratio.value = 5; this.comp.attack.value = 0.005; this.comp.release.value = 0.25;
    this.master.connect(this.comp); this.comp.connect(ctx.destination);
    this.sfxFilter = ctx.createBiquadFilter(); this.sfxFilter.type = 'lowpass'; this.sfxFilter.frequency.value = 18000; this.sfxFilter.Q.value = 0.4;
    this.ambFilter = ctx.createBiquadFilter(); this.ambFilter.type = 'lowpass'; this.ambFilter.frequency.value = 18000; this.ambFilter.Q.value = 0.3;
    this.sfxBus = ctx.createGain(); this.sfxBus.gain.value = 0.9; this.sfxBus.connect(this.sfxFilter); this.sfxFilter.connect(this.master);
    this.ambBus = ctx.createGain(); this.ambBus.gain.value = 0.85; this.ambBus.connect(this.ambFilter); this.ambFilter.connect(this.master);
    // shared noise
    const len = ctx.sampleRate * 2;
    this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.buildBeds();
    this.ready = true;
    if (ctx.state === 'suspended') { try { await ctx.resume(); } catch (e) { /* ignore */ } }
  }
  loopNoise(filterType, freq, q, gain) {
    const ctx = this.ctx; const src = ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
    const f = ctx.createBiquadFilter(); f.type = filterType; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); g.gain.value = gain;
    src.connect(f); f.connect(g); g.connect(this.ambBus); src.start();
    return { src, filter: f, gain: g };
  }
  buildBeds() {
    const ctx = this.ctx;
    // wind: two noise layers
    this.wind = this.loopNoise('bandpass', 420, 0.7, 0);
    this.windHi = this.loopNoise('highpass', 1300, 0.5, 0);
    this.rain = this.loopNoise('highpass', 1500, 0.4, 0);
    this.rainLow = this.loopNoise('bandpass', 520, 0.6, 0);
    // ambient pad
    this.pad = ctx.createGain(); this.pad.gain.value = 0.055; this.pad.connect(this.ambBus);
    this.padFilter = ctx.createBiquadFilter(); this.padFilter.type = 'lowpass'; this.padFilter.frequency.value = 520; this.padFilter.Q.value = 0.8;
    this.padFilter.connect(this.pad);
    this.padOscs = [];
    [73.42, 110.0, 146.83, 220.0, 293.66].forEach((f, i) => {
      const o = ctx.createOscillator(); o.type = i % 2 ? 'triangle' : 'sawtooth'; o.frequency.value = f;
      const g = ctx.createGain(); g.gain.value = [0.5, 0.3, 0.24, 0.13, 0.07][i];
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.05 + i * 0.023;
      const lg = ctx.createGain(); lg.gain.value = 0.35 + i * 0.12; lfo.connect(lg); lg.connect(g.gain);
      o.connect(g); g.connect(this.padFilter); o.start(); lfo.start();
      this.padOscs.push(o);
    });
    // slow-mo drone
    this.slowDroneGain = ctx.createGain(); this.slowDroneGain.gain.value = 0; this.slowDroneGain.connect(this.ambFilter);
    [41.2, 55.0, 82.4].forEach((f, i) => {
      const o = ctx.createOscillator(); o.type = i === 2 ? 'triangle' : 'sawtooth'; o.frequency.value = f;
      const g = ctx.createGain(); g.gain.value = [0.6, 0.35, 0.15][i]; o.connect(g); g.connect(this.slowDroneGain); o.start();
    });
  }
  // ---------- primitives ----------
  envGain(peak, attack, decay, dest) {
    const ctx = this.ctx; const g = ctx.createGain(); const t = ctx.currentTime;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    g.connect(dest || this.sfxBus); return g;
  }
  osc(type, f0, f1, dur, vol, opts = {}) {
    if (!this.ready || !this.enabled) return;
    const ctx = this.ctx, t = ctx.currentTime + (opts.delay || 0);
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(Math.max(20, f0), t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t);
    const atk = opts.attack ?? 0.006;
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(opts.dest || this.sfxBus); o.start(t); o.stop(t + dur + 0.05);
  }
  noise(opts) {
    if (!this.ready || !this.enabled) return;
    const ctx = this.ctx, t = ctx.currentTime + (opts.delay || 0);
    const src = ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
    const f = ctx.createBiquadFilter(); f.type = opts.type || 'bandpass'; f.Q.value = opts.q ?? 1;
    f.frequency.setValueAtTime(opts.freq || 1000, t);
    if (opts.freqEnd) f.frequency.exponentialRampToValueAtTime(Math.max(20, opts.freqEnd), t + (opts.dur || 0.3));
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t);
    const atk = opts.attack ?? 0.008;
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, opts.vol ?? 0.2), t + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t + atk + (opts.dur || 0.3));
    src.connect(f); f.connect(g); g.connect(opts.dest || this.sfxBus); src.start(t, Math.random() * 1.5); src.stop(t + atk + (opts.dur || 0.3) + 0.08);
  }
  chime(notes, vol = 0.12, spacing = 0.11, type = 'triangle', dur = 0.7, dest) {
    if (!this.ready || !this.enabled) return;
    notes.forEach((f, i) => this.osc(type, f, f, dur, vol, { delay: i * spacing, attack: 0.012, dest }));
  }
  // ---------- SFX ----------
  uiClick() { this.osc('sine', 520, 780, 0.09, 0.09, { attack: 0.004 }); }
  uiBuy() { this.chime([523, 659, 784, 1046], 0.11, 0.07, 'triangle', 0.5); }
  deny() { this.osc('square', 170, 120, 0.16, 0.06, { attack: 0.005 }); }
  whoosh(vol = 0.18, dur = 0.24, delay = 0) { this.noise({ type: 'bandpass', freq: 450, freqEnd: 1600, q: 1.2, dur, vol, delay, attack: 0.05 }); }
  step(vol = 0.05) { this.noise({ type: 'lowpass', freq: 260, freqEnd: 120, q: 0.5, dur: 0.09, vol, attack: 0.005 }); }
  hit(power = 1, kind = 'metal') {
    if (!this.ready || !this.enabled) return;
    const p = clamp(power, 0.25, 2);
    this.osc('sine', 130 * rand(0.9, 1.1), 38, 0.34, 0.5 * p);
    this.noise({ type: 'bandpass', freq: kind === 'flesh' ? 500 : 1700, freqEnd: kind === 'flesh' ? 180 : 650, q: 0.8, dur: 0.16, vol: 0.24 * p, attack: 0.004 });
    if (kind === 'metal') {
      [318, 547, 863, 1290, 1870].forEach((f, i) => this.osc(i % 2 ? 'triangle' : 'sine', f * rand(0.96, 1.04), f * 0.97, 0.38 - i * 0.04, 0.12 * p / (1 + i * 0.3), { attack: 0.004 }));
    }
    if (p > 0.8) this.osc('sine', 58, 27, 0.5, 0.32 * p);
  }
  clang(power = 1) {
    this.hit(power, 'metal');
    this.noise({ type: 'highpass', freq: 2500, q: 0.7, dur: 0.11, vol: 0.13 * power, attack: 0.002 });
    const d = 0.07;
    this.osc('sine', 692, 660, 0.6, 0.11, { delay: d }); this.osc('sine', 1045, 990, 0.5, 0.07, { delay: d });
  }
  explosion(power = 1) {
    if (!this.ready || !this.enabled) return;
    const p = clamp(power, 0.3, 2);
    this.noise({ type: 'lowpass', freq: 900, freqEnd: 70, q: 0.5, dur: 1.15, vol: 0.5 * p, attack: 0.012 });
    this.osc('sine', 95, 24, 0.85, 0.55 * p); this.osc('triangle', 170, 48, 0.45, 0.2 * p);
  }
  zap(power = 1) {
    if (!this.ready || !this.enabled) return;
    const p = clamp(power, 0.3, 2);
    for (let i = 0; i < 3; i++) {
      const f = rand(900, 2300);
      this.osc('sawtooth', f, rand(120, 240), rand(0.12, 0.24), 0.07 * p, { delay: i * 0.025, attack: 0.003 });
      this.noise({ type: 'highpass', freq: rand(1800, 3200), q: 0.8, dur: rand(0.07, 0.14), vol: 0.1 * p, delay: i * 0.03, attack: 0.002 });
    }
    this.osc('sine', 180, 60, 0.22, 0.14 * p);
  }
  thunder(delay = 0, power = 1, distant = false) {
    if (!this.ready || !this.enabled) return;
    const p = clamp(power, 0.2, 2);
    this.noise({ type: 'lowpass', freq: distant ? 420 : 1300, freqEnd: distant ? 60 : 75, q: 0.5, dur: distant ? 2.8 : 2.2, vol: (distant ? 0.22 : 0.42) * p, delay: delay + 0.03, attack: 0.06 });
    this.noise({ type: 'bandpass', freq: distant ? 200 : 520, freqEnd: 50, q: 0.5, dur: 1.8, vol: 0.22 * p, delay: delay + 0.18, attack: 0.08 });
    this.osc('sine', 52, 26, 2.0, 0.3 * p, { delay: delay + 0.03, attack: 0.05 });
    if (!distant) this.noise({ type: 'highpass', freq: 1800, q: 0.4, dur: 0.3, vol: 0.16 * p, delay, attack: 0.004 });
  }
  hurt() { this.osc('sawtooth', 190, 85, 0.22, 0.12, { attack: 0.004 }); this.noise({ type: 'bandpass', freq: 320, freqEnd: 130, dur: 0.2, vol: 0.18 }); }
  pickup() { this.chime([660, 880, 1320], 0.1, 0.06, 'sine', 0.55); }
  levelUp() { this.chime([293.66, 369.99, 440, 587.33, 739.99, 880], 0.14, 0.085, 'triangle', 1.1); this.chime([1174.66, 1479.98], 0.06, 0.12, 'sine', 1.3); }
  crystal() { this.chime([523.25, 783.99, 1046.5, 1567.98], 0.09, 0.09, 'sine', 1.6); this.noise({ type: 'bandpass', freq: 3000, freqEnd: 6000, q: 2, dur: 0.7, vol: 0.06, attack: 0.2 }); }
  rescue() { this.chime([392, 523.25, 659.25, 783.99], 0.1, 0.1, 'triangle', 0.9); }
  honorTick() { this.chime([440, 659.25], 0.09, 0.08, 'sine', 0.7); }
  dignityLost() {
    if (!this.ready || !this.enabled) return;
    [55, 82.4, 110, 164.8].forEach((f, i) => this.osc('sawtooth', f, f * 0.94, 2.6, 0.1 - i * 0.015, { attack: 0.08 }));
    const ctx = this.ctx, t = ctx.currentTime;
    const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(48, t + 1.8);
    f.type = 'lowpass'; f.frequency.setValueAtTime(800, t); f.frequency.exponentialRampToValueAtTime(140, t + 1.8);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.1);
    o.connect(f); f.connect(g); g.connect(this.sfxBus); o.start(t); o.stop(t + 2.2);
    this.thunder(0.25, 1.3); this.hit(1.4, 'metal');
  }
  dignityRestore() {
    [146.83, 220, 293.66, 369.99, 440, 587.33].forEach((f, i) => this.osc('triangle', f, f, 2.2, 0.09, { delay: i * 0.08, attack: 0.04 }));
    this.thunder(0, 1.1); this.zap(1.2); this.chime([1174.66, 1479.98, 1760], 0.08, 0.12, 'sine', 1.4);
  }
  transformBoom() {
    this.explosion(1.8); this.noise({ type: 'highpass', freq: 2500, freqEnd: 700, dur: 0.9, vol: 0.3, attack: 0.005 });
    [73.42, 110, 146.83, 220, 293.66, 440, 587.33].forEach((f, i) => this.osc('sawtooth', f, f, 2.0, 0.06, { delay: i * 0.03, attack: 0.04 }));
    this.zap(1.8); this.thunder(0.1, 1.5);
  }
  transformEnd() { this.osc('sawtooth', 160, 50, 1.4, 0.09, { attack: 0.05 }); this.thunder(0.1, 0.7, true); }
  parry() { this.clang(0.9); this.osc('sine', 1680, 1500, 0.55, 0.12); this.osc('sine', 2240, 2000, 0.45, 0.07); }
  slowToggle(on) { this.osc(on ? 'sine' : 'sine', on ? 240 : 120, on ? 85 : 240, 0.55, 0.12, { attack: 0.03 }); }
  chargeCrack(power = 1) { this.zap(power); this.osc('sine', 70, 36, 0.45, 0.3 * power); }
  // ---------- continuous charge bed ----------
  setCharge(active, progress = 0) {
    if (!this.ready) return;
    const ctx = this.ctx, t = ctx.currentTime;
    if (active && !this.chargeNodes) {
      const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), o3 = ctx.createOscillator();
      o1.type = 'sawtooth'; o1.frequency.value = 48; o2.type = 'triangle'; o2.frequency.value = 96; o3.type = 'sawtooth'; o3.frequency.value = 160;
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 180; f.Q.value = 3;
      const g = ctx.createGain(); g.gain.value = 0;
      const g3 = ctx.createGain(); g3.gain.value = 0.03;
      o1.connect(f); o2.connect(f); f.connect(g); g.connect(this.sfxBus); o3.connect(g3); g3.connect(this.sfxBus);
      o1.start(); o2.start(); o3.start();
      this.chargeNodes = { o1, o2, o3, f, g, g3 };
    }
    if (this.chargeNodes) {
      const n = this.chargeNodes;
      if (active) {
        n.g.gain.setTargetAtTime(0.06 + progress * 0.18, t, 0.08);
        n.f.frequency.setTargetAtTime(170 + progress * 900, t, 0.1);
        n.o1.frequency.setTargetAtTime(48 + progress * 26, t, 0.1);
        n.o3.frequency.setTargetAtTime(160 + progress * 380, t, 0.1);
        n.g3.gain.setTargetAtTime(0.02 + progress * 0.03, t, 0.1);
      } else {
        n.g.gain.setTargetAtTime(0, t, 0.07); n.g3.gain.setTargetAtTime(0, t, 0.05);
        const nodes = n; this.chargeNodes = null;
        setTimeout(() => { try { nodes.o1.stop(); nodes.o2.stop(); nodes.o3.stop(); } catch (e) { /* noop */ } }, 450);
      }
    }
  }
  setSlow(active) {
    this.slow = active;
    if (!this.ready) return;
    const ctx = this.ctx, t = ctx.currentTime;
    this.sfxFilter.frequency.setTargetAtTime(active ? 820 : 18000, t, 0.12);
    this.ambFilter.frequency.setTargetAtTime(active ? 650 : 18000, t, 0.12);
    this.slowDroneGain.gain.setTargetAtTime(active ? 0.22 : 0, t, 0.15);
    this.padFilter.frequency.setTargetAtTime(active ? 220 : (this._padFreq || 520), t, 0.15);
  }
  setZone(zone) {
    this.zone = zone;
    const freqs = { village: 720, forest: 520, camp: 330, ruins: 300, boss: 240, field: 470, mountain: 400, water: 430 };
    this._padFreq = freqs[zone] || 470;
    if (this.ready && !this.slow) this.padFilter.frequency.setTargetAtTime(this._padFreq, this.ctx.currentTime, 0.8);
  }
  update(dt, p) {
    if (!this.ready) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const wind = clamp(p.wind ?? 0.25, 0, 1.6), rain = clamp(p.rain ?? 0, 0, 1.2), alt = clamp((p.altitude || 0) / 40, 0, 1.2), flying = p.flying ? 0.35 : 0;
    const windAmp = (0.05 + wind * 0.22 + alt * 0.16 + flying * 0.15) * (p.indoors ? 0.5 : 1);
    this.wind.gain.gain.setTargetAtTime(windAmp, t, 0.25);
    this.wind.filter.frequency.setTargetAtTime(320 + wind * 260 + alt * 320, t, 0.25);
    this.windHi.gain.gain.setTargetAtTime(windAmp * 0.25 * (wind + alt * 0.5), t, 0.3);
    this.rain.gain.gain.setTargetAtTime(rain * 0.14, t, 0.4);
    this.rainLow.gain.gain.setTargetAtTime(rain * 0.12, t, 0.4);
    // occasional village/temple chimes
    this.chimeTimer -= dt;
    if (this.chimeTimer <= 0) {
      this.chimeTimer = rand(7, 14);
      if (this.zone === 'village' && !this.slow && this.enabled) {
        const roots = [293.66, 329.63, 392, 440, 493.88, 587.33];
        const a = roots[Math.floor(Math.random() * roots.length)];
        this.chime([a, a * 1.5], 0.035, 0.25, 'sine', 2.2, this.ambBus);
      }
    }
  }
}
