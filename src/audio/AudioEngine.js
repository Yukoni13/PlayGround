/**
 * Fully procedural WebAudio soundscape: crowd bed, kicks, bounces, whistles,
 * post clangs, tackles and a goal horn + cheer swell. No audio assets required.
 */
export class AudioEngine {
  constructor() {
    this.ctx = null
    this.enabled = true
    this.master = null
    this.crowdGain = null
    this.excite = 0.35
    this._noise = null
    this._cheer = null
  }

  _ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {})
      return true
    }
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return false
    try {
      this.ctx = new AC()
    } catch {
      return false
    }
    const ctx = this.ctx
    this.master = ctx.createGain()
    this.master.gain.value = this.enabled ? 0.85 : 0
    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -18
    comp.knee.value = 24
    comp.ratio.value = 5
    comp.attack.value = 0.004
    comp.release.value = 0.22
    this.master.connect(comp)
    comp.connect(ctx.destination)

    // 3 second stereo noise buffer shared by crowd + bursts
    const len = Math.floor(ctx.sampleRate * 3)
    const buf = ctx.createBuffer(2, len, ctx.sampleRate)
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch)
      let last = 0
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1
        last = (last + 0.02 * white) / 1.02
        d[i] = last * 3.2 + white * 0.12
      }
    }
    this._noise = buf

    // ---- ambient crowd bed ----
    const src = ctx.createBufferSource()
    src.buffer = buf
    src.loop = true
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 520
    bp.Q.value = 0.45
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 1800
    this.crowdGain = ctx.createGain()
    this.crowdGain.gain.value = 0.075
    src.connect(bp)
    bp.connect(lp)
    lp.connect(this.crowdGain)
    this.crowdGain.connect(this.master)
    src.start()

    // slow swell LFO on the crowd level
    const lfo = ctx.createOscillator()
    lfo.frequency.value = 0.11
    const lfoGain = ctx.createGain()
    lfoGain.gain.value = 0.02
    lfo.connect(lfoGain)
    lfoGain.connect(this.crowdGain.gain)
    lfo.start()

    // high airy hiss layer
    const hs = ctx.createBufferSource()
    hs.buffer = buf
    hs.loop = true
    const hp = ctx.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 2400
    const hg = ctx.createGain()
    hg.gain.value = 0.018
    hs.connect(hp)
    hp.connect(hg)
    hg.connect(this.master)
    hs.start()

    return true
  }

  setEnabled(on) {
    this.enabled = on
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(on ? 0.85 : 0, this.ctx.currentTime, 0.05)
    }
  }

  /** 0..1 match excitement -> crowd bed brightness/level. */
  setExcitement(v) {
    if (!this.ctx || !this.crowdGain) return
    this.excite = Math.max(0, Math.min(1, v))
    this.crowdGain.gain.setTargetAtTime(0.055 + this.excite * 0.07, this.ctx.currentTime, 0.8)
  }

  _noiseBurst(dur, { type = 'bandpass', freq = 800, q = 1, gain = 0.3, decay = 1, sweepTo = null, delay = 0 } = {}) {
    if (!this.enabled || !this._ensure()) return
    const ctx = this.ctx
    const t0 = ctx.currentTime + delay
    const src = ctx.createBufferSource()
    src.buffer = this._noise
    src.loop = true
    src.playbackRate.value = 0.8 + Math.random() * 0.4
    const f = ctx.createBiquadFilter()
    f.type = type
    f.frequency.setValueAtTime(freq, t0)
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(Math.max(30, sweepTo), t0 + dur)
    f.Q.value = q
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t0)
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t0 + 0.008)
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur * decay + 0.02)
    src.connect(f)
    f.connect(g)
    g.connect(this.master)
    src.start(t0, Math.random() * 2)
    src.stop(t0 + dur + 0.1)
  }

  _tone(freq, dur, { type = 'sine', gain = 0.2, sweepTo = null, delay = 0, attack = 0.005, pan = 0 } = {}) {
    if (!this.enabled || !this._ensure()) return
    const ctx = this.ctx
    const t0 = ctx.currentTime + delay
    const o = ctx.createOscillator()
    o.type = type
    o.frequency.setValueAtTime(freq, t0)
    if (sweepTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, sweepTo), t0 + dur)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t0)
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t0 + attack)
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
    o.connect(g)
    if (pan && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner()
      p.pan.value = pan
      g.connect(p)
      p.connect(this.master)
    } else g.connect(this.master)
    o.start(t0)
    o.stop(t0 + dur + 0.05)
  }

  /* ------------------------------------------------------------------ */

  unlock() {
    this._ensure()
  }

  ui() {
    this._tone(760, 0.07, { type: 'triangle', gain: 0.07 })
    this._tone(1140, 0.09, { type: 'triangle', gain: 0.05, delay: 0.04 })
  }

  kick(power = 0.7, shot = false) {
    const p = Math.max(0.2, Math.min(1.3, power))
    this._tone(shot ? 130 : 105, 0.16, { type: 'sine', gain: 0.32 * p, sweepTo: shot ? 42 : 50, attack: 0.003 })
    this._noiseBurst(0.09, { type: 'lowpass', freq: shot ? 2600 : 1500, q: 0.6, gain: 0.32 * p, decay: 0.6 })
    if (shot) this._noiseBurst(0.16, { type: 'bandpass', freq: 1900, q: 0.8, gain: 0.14 * p, decay: 0.9 })
  }

  bounce(power = 0.5) {
    const p = Math.max(0.1, Math.min(1.2, power))
    this._tone(95, 0.13, { type: 'sine', gain: 0.2 * p, sweepTo: 46 })
    this._noiseBurst(0.06, { type: 'lowpass', freq: 900, q: 0.5, gain: 0.14 * p, decay: 0.7 })
  }

  post(power = 0.8) {
    const p = Math.max(0.2, Math.min(1.2, power))
    this._tone(420, 0.55, { type: 'triangle', gain: 0.2 * p, sweepTo: 380 })
    this._tone(1130, 0.38, { type: 'sine', gain: 0.11 * p })
    this._tone(1690, 0.26, { type: 'sine', gain: 0.06 * p })
    this._noiseBurst(0.08, { type: 'bandpass', freq: 2400, q: 3, gain: 0.2 * p })
  }

  save() {
    this._noiseBurst(0.16, { type: 'bandpass', freq: 700, q: 0.8, gain: 0.3, decay: 0.9 })
    this._tone(150, 0.14, { type: 'sine', gain: 0.24, sweepTo: 70 })
    this._crowdSwell(0.25, 0.22)
  }

  tackle() {
    this._noiseBurst(0.22, { type: 'lowpass', freq: 700, q: 0.7, gain: 0.36, decay: 0.8, sweepTo: 180 })
    this._tone(80, 0.2, { type: 'sine', gain: 0.26, sweepTo: 40 })
    this._crowdSwell(0.2, 0.18)
  }

  miss() {
    this._noiseBurst(0.3, { type: 'bandpass', freq: 520, q: 0.7, gain: 0.2, decay: 0.9, sweepTo: 260 })
  }

  slide() {
    this._noiseBurst(0.34, { type: 'bandpass', freq: 1100, q: 0.5, gain: 0.18, decay: 0.9, sweepTo: 480 })
  }

  touch(v = 0.5) {
    this._tone(150, 0.08, { type: 'sine', gain: 0.14 * v, sweepTo: 80 })
    this._noiseBurst(0.045, { type: 'lowpass', freq: 1100, q: 0.5, gain: 0.14 * v, decay: 0.7 })
  }

  feint() {
    this._noiseBurst(0.18, { type: 'bandpass', freq: 1600, q: 0.7, gain: 0.14, decay: 0.9, sweepTo: 700 })
  }

  call() {
    this._tone(520, 0.08, { type: 'square', gain: 0.04 })
    this._tone(700, 0.1, { type: 'square', gain: 0.035, delay: 0.07 })
  }

  tired() {
    this._noiseBurst(0.4, { type: 'bandpass', freq: 600, q: 0.8, gain: 0.16, decay: 1, sweepTo: 300 })
  }

  whistle(duration = 0.25) {
    if (!this.enabled || !this._ensure()) return
    const ctx = this.ctx
    const t0 = ctx.currentTime
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t0)
    g.gain.exponentialRampToValueAtTime(0.11, t0 + 0.015)
    g.gain.setValueAtTime(0.11, t0 + duration)
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration + 0.08)
    const vib = ctx.createOscillator()
    vib.frequency.value = 28
    const vibG = ctx.createGain()
    vibG.gain.value = 90
    vib.connect(vibG)
    for (const [f, type, gain] of [
      [2350, 'sine', 1],
      [2368, 'triangle', 0.35],
      [4700, 'sine', 0.12],
    ]) {
      const o = ctx.createOscillator()
      o.type = type
      o.frequency.value = f
      vibG.connect(o.frequency)
      const og = ctx.createGain()
      og.gain.value = gain
      o.connect(og)
      og.connect(g)
      o.start(t0)
      o.stop(t0 + duration + 0.12)
    }
    vib.start(t0)
    vib.stop(t0 + duration + 0.12)
    g.connect(this.master)
  }

  _crowdSwell(duration = 1.2, level = 0.3, delay = 0) {
    if (!this.enabled || !this._ensure()) return
    const ctx = this.ctx
    const t0 = ctx.currentTime + delay
    const src = ctx.createBufferSource()
    src.buffer = this._noise
    src.loop = true
    const f = ctx.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.setValueAtTime(420, t0)
    f.frequency.linearRampToValueAtTime(1200, t0 + duration * 0.35)
    f.frequency.linearRampToValueAtTime(520, t0 + duration)
    f.Q.value = 0.35
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t0)
    g.gain.exponentialRampToValueAtTime(level, t0 + Math.min(0.25, duration * 0.3))
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration + 0.4)
    src.connect(f)
    f.connect(g)
    g.connect(this.master)
    src.start(t0, Math.random())
    src.stop(t0 + duration + 0.5)
  }

  goal(team = 0) {
    if (!this.enabled || !this._ensure()) return
    const ctx = this.ctx
    const t0 = ctx.currentTime
    // horn chord
    const root = team === 0 ? 174.6 : 196.0
    for (const [mult, type, gain] of [
      [1, 'sawtooth', 0.1],
      [1.5, 'sawtooth', 0.07],
      [2, 'sawtooth', 0.055],
    ]) {
      const o = ctx.createOscillator()
      o.type = type
      o.frequency.value = root * mult
      const f = ctx.createBiquadFilter()
      f.type = 'lowpass'
      f.frequency.setValueAtTime(500, t0)
      f.frequency.linearRampToValueAtTime(1500, t0 + 0.5)
      f.frequency.linearRampToValueAtTime(600, t0 + 2.2)
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.0001, t0)
      g.gain.exponentialRampToValueAtTime(gain, t0 + 0.12)
      g.gain.setValueAtTime(gain, t0 + 1.5)
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.6)
      o.connect(f)
      f.connect(g)
      g.connect(this.master)
      o.start(t0)
      o.stop(t0 + 2.8)
    }
    this._crowdSwell(3.2, 0.38, 0.1)
    this._crowdSwell(2.2, 0.24, 0.5)
    this.whistle(0.18)
  }
}
