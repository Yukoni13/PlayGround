/* FOOT FIVE — ambiance et effets sonores synthétisés (Web Audio) */
(function () {
  'use strict';

  class Sound {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.crowdGain = null;
      this.crowdTarget = 0.03;
      this.muted = false;
      try {
        this.muted = localStorage.getItem('footfive.muted') === '1';
      } catch (e) {}
      this.bound = false;
    }

    unlock() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        this.ctx = new AC();
      } catch (e) {
        return;
      }
      const ctx = this.ctx;
      this.master = ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.85;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 18;
      comp.ratio.value = 5;
      comp.attack.value = 0.004;
      comp.release.value = 0.18;
      this.master.connect(comp);
      comp.connect(ctx.destination);

      // Bruit blanc réutilisable
      const len = Math.floor(ctx.sampleRate * 2);
      this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

      // Ambiance de foule
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      src.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 480;
      bp.Q.value = 0.55;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1400;
      const g = ctx.createGain();
      g.gain.value = this.crowdTarget;
      src.connect(bp);
      bp.connect(lp);
      lp.connect(g);
      g.connect(this.master);
      src.start();
      this.crowdGain = g;

      // Léger souffle de foule
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.17;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.012;
      lfo.connect(lfoGain);
      lfoGain.connect(g.gain);
      lfo.start();
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    }

    setMuted(m) {
      this.muted = !!m;
      try {
        localStorage.setItem('footfive.muted', this.muted ? '1' : '0');
      } catch (e) {}
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.muted ? 0 : 0.85, this.ctx.currentTime, 0.03);
      }
    }

    setCrowd(level) {
      this.crowdTarget = level;
      if (this.crowdGain && this.ctx) {
        this.crowdGain.gain.setTargetAtTime(level, this.ctx.currentTime, 0.4);
      }
    }

    /* ---- Briques de synthèse ---- */

    tone(freq, dur, type, gain, opts = {}) {
      if (!this.ctx || this.muted) return;
      const ctx = this.ctx;
      const t0 = ctx.currentTime + (opts.delay || 0);
      const osc = ctx.createOscillator();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      if (opts.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.to), t0 + dur);
      const g = ctx.createGain();
      const vol = gain == null ? 0.2 : gain;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + (opts.attack || 0.008));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      let node = osc;
      if (opts.lp) {
        const f = ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = opts.lp;
        osc.connect(f);
        node = f;
      }
      node.connect(g);
      g.connect(this.master);
      osc.start(t0);
      osc.stop(t0 + dur + 0.03);
    }

    noise(dur, freq, q, gain, opts = {}) {
      if (!this.ctx || this.muted) return;
      const ctx = this.ctx;
      const t0 = ctx.currentTime + (opts.delay || 0);
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const f = ctx.createBiquadFilter();
      f.type = opts.type || 'bandpass';
      f.frequency.setValueAtTime(freq, t0);
      if (opts.to) f.frequency.exponentialRampToValueAtTime(opts.to, t0 + dur);
      f.Q.value = q == null ? 1 : q;
      const g = ctx.createGain();
      const vol = gain == null ? 0.2 : gain;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + (opts.attack || 0.006));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(f);
      f.connect(g);
      g.connect(this.master);
      src.start(t0, Math.random());
      src.stop(t0 + dur + 0.05);
    }

    /* ---- Effets du jeu ---- */

    ui() {
      this.unlock();
      this.tone(520, 0.07, 'triangle', 0.1, { to: 760 });
    }

    select() {
      this.unlock();
      this.tone(660, 0.06, 'triangle', 0.09, { to: 880 });
    }

    back() {
      this.tone(440, 0.08, 'triangle', 0.08, { to: 300 });
    }

    tick(go) {
      if (go) {
        this.tone(880, 0.28, 'square', 0.11, { lp: 2200 });
        this.tone(1320, 0.3, 'triangle', 0.1);
      } else {
        this.tone(440, 0.11, 'square', 0.09, { lp: 1600 });
      }
    }

    whistle(long) {
      if (!this.ctx || this.muted) return;
      const dur = long ? 0.85 : 0.28;
      // Sifflet : deux sinus avec trille
      const ctx = this.ctx;
      const t0 = ctx.currentTime;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.16, t0 + 0.015);
      g.gain.setValueAtTime(0.16, t0 + dur - 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      g.connect(this.master);
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 34;
      const lg = ctx.createGain();
      lg.gain.value = 0.035;
      lfo.connect(lg);
      lg.connect(g.gain);
      for (const [f, type, vol] of [[2350, 'sine', 0.6], [2890, 'sine', 0.25]]) {
        const o = ctx.createOscillator();
        o.type = type;
        o.frequency.setValueAtTime(f, t0);
        o.frequency.linearRampToValueAtTime(f * 1.02, t0 + 0.05);
        const og = ctx.createGain();
        og.gain.value = vol;
        o.connect(og);
        og.connect(g);
        o.start(t0);
        o.stop(t0 + dur + 0.05);
      }
      lfo.start(t0);
      lfo.stop(t0 + dur + 0.05);
    }

    kick(power) {
      const p = power == null ? 1 : power;
      this.tone(150, 0.14, 'sine', 0.38 * p, { to: 48 });
      this.noise(0.07, 1600, 0.8, 0.26 * p, { type: 'bandpass', to: 500 });
    }

    pass() {
      this.tone(190, 0.09, 'sine', 0.24, { to: 80 });
      this.noise(0.045, 1200, 0.9, 0.14);
    }

    bounce() {
      this.tone(120, 0.1, 'sine', 0.18, { to: 60 });
      this.noise(0.05, 500, 1.2, 0.1);
    }

    post() {
      this.tone(920, 0.5, 'triangle', 0.22, { to: 640 });
      this.tone(1840, 0.28, 'sine', 0.1, { to: 1500 });
      this.tone(140, 0.16, 'sine', 0.25, { to: 60 });
    }

    save() {
      this.noise(0.12, 900, 0.7, 0.22, { to: 300 });
      this.tone(170, 0.12, 'sine', 0.26, { to: 70 });
    }

    tackle() {
      this.noise(0.22, 1600, 0.6, 0.26, { to: 240, type: 'lowpass' });
      this.tone(95, 0.2, 'sine', 0.34, { to: 42 });
    }

    switchP() {
      this.tone(760, 0.06, 'triangle', 0.08, { to: 620 });
    }

    goal() {
      if (!this.ctx || this.muted) return;
      this.whistle(false);
      // Corne de brume
      const ctx = this.ctx;
      const t0 = ctx.currentTime;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.2, t0 + 0.04);
      g.gain.setValueAtTime(0.2, t0 + 0.8);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.5);
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 1200;
      g.connect(this.master);
      f.connect(g);
      for (const hz of [146.8, 185, 220, 293.7]) {
        const o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(hz, t0);
        o.detune.value = (Math.random() - 0.5) * 14;
        const og = ctx.createGain();
        og.gain.value = 0.22;
        o.connect(og);
        og.connect(f);
        o.start(t0);
        o.stop(t0 + 1.6);
      }
      // Montée des acclamations
      if (this.crowdGain) {
        const now = ctx.currentTime;
        this.crowdGain.gain.cancelScheduledValues(now);
        this.crowdGain.gain.setTargetAtTime(0.22, now, 0.08);
        this.crowdGain.gain.setTargetAtTime(this.crowdTarget, now + 1.8, 0.9);
      }
      // Petite fanfare
      const notes = [523.3, 659.3, 784, 1046.5];
      notes.forEach((n, i) => {
        this.tone(n, 0.24, 'triangle', 0.12, { delay: 0.12 + i * 0.1 });
      });
    }

    fulltime() {
      this.whistle(true);
      if (this.crowdGain) {
        const now = this.ctx.currentTime;
        this.crowdGain.gain.setTargetAtTime(0.12, now, 0.1);
      }
    }
  }

  window.F5Sound = Sound;
})();
