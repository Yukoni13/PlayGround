/* Synthèse audio légère (aucun fichier externe) */
(function () {
  const SF = window.SF;
  const S = (SF.sound = { ctx: null, enabled: true, vol: 0.32 });
  function ctx() {
    if (!S.enabled) return null;
    if (!S.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      S.ctx = new AC();
    }
    if (S.ctx.state === 'suspended') S.ctx.resume().catch(() => {});
    return S.ctx;
  }
  S.unlock = () => { ctx(); };
  function tone(freq, dur, type = 'sine', vol = 0.5, slide = 0, delay = 0) {
    const c = ctx();
    if (!c) return;
    const t = c.currentTime + delay;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol * S.vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.03);
  }
  function noise(dur, vol = 0.5, freq = 900, q = 0.8) {
    const c = ctx();
    if (!c) return;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    const filt = c.createBiquadFilter();
    const g = c.createGain();
    filt.type = 'bandpass';
    filt.frequency.value = freq;
    filt.Q.value = q;
    g.gain.value = vol * S.vol;
    src.buffer = buf;
    src.connect(filt).connect(g).connect(c.destination);
    src.start();
  }
  S.hit = (power = 1) => { noise(0.12, Math.min(0.9, 0.4 + power * 0.3), 420 + power * 240); tone(90 + Math.min(130, power * 80), 0.14, 'triangle', 0.5, -40); };
  S.heavy = () => { noise(0.26, 0.85, 180); tone(62, 0.34, 'sine', 0.75, -28); };
  S.swing = () => { noise(0.12, 0.22, 1400, 1.8); };
  S.throwW = () => { tone(330, 0.16, 'triangle', 0.32, 370); noise(0.1, 0.2, 1800, 1.2); };
  S.pickup = () => { tone(520, 0.09, 'triangle', 0.35, 180); tone(780, 0.13, 'sine', 0.28, 240, 0.07); };
  S.dash = () => { noise(0.2, 0.4, 900, 0.7); tone(220, 0.16, 'sawtooth', 0.2, 260); };
  S.zap = () => { tone(1400, 0.12, 'sawtooth', 0.24, -900); noise(0.08, 0.32, 2600, 2); };
  S.boom = () => { noise(0.5, 0.85, 120, 0.6); tone(55, 0.5, 'sine', 0.75, -25); };
  S.shoot = () => { tone(520, 0.1, 'square', 0.2, -300); noise(0.08, 0.3, 1700); };
  S.hurt = () => { tone(260, 0.2, 'sawtooth', 0.33, -140); noise(0.12, 0.4, 600); };
  S.buff = () => { tone(440, 0.14, 'triangle', 0.28, 220); tone(660, 0.22, 'sine', 0.25, 330, 0.08); };
  S.win = () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.26, 'triangle', 0.34, 0, i * 0.11)); };
  S.lose = () => { [330, 262, 196, 147].forEach((f, i) => tone(f, 0.3, 'sine', 0.34, -30, i * 0.13)); };
  S.click = () => tone(640, 0.05, 'sine', 0.2, 140);
  S.fizz = () => noise(0.22, 0.3, 900, 2);
})();
