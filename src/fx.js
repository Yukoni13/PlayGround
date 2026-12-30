import * as THREE from '../vendor/three.module.min.js';
import { rand, TAU, clamp, easeOutCubic } from './utils.js';

const VERT = `
attribute float size; attribute vec3 pcolor; attribute float alpha;
varying vec3 vColor; varying float vAlpha;
void main(){
  vColor = pcolor; vAlpha = alpha;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = size * (320.0 / max(0.4, -mv.z));
  gl_Position = projectionMatrix * mv;
}`;
const FRAG = `
varying vec3 vColor; varying float vAlpha;
void main(){
  vec2 q = gl_PointCoord - 0.5; float d = length(q);
  if (d > 0.5) discard;
  float a = smoothstep(0.5, 0.04, d);
  gl_FragColor = vec4(vColor, a * vAlpha);
}`;

class ParticlePool {
  constructor(scene, max, blending, renderOrder) {
    this.max = max; this.cursor = 0;
    this.positions = new Float32Array(max * 3);
    this.colors = new Float32Array(max * 3);
    this.sizes = new Float32Array(max);
    this.alphas = new Float32Array(max);
    this.parts = Array.from({ length: max }, () => ({ active: false, life: 0, maxLife: 1, vx: 0, vy: 0, vz: 0, size: 1, grav: 10, drag: 0.4, r: 1, g: 1, b: 1, shrink: 1 }));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.positions, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('pcolor', new THREE.BufferAttribute(this.colors, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('size', new THREE.BufferAttribute(this.sizes, 1).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('alpha', new THREE.BufferAttribute(this.alphas, 1).setUsage(THREE.DynamicDrawUsage));
    const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending });
    this.points = new THREE.Points(geo, mat); this.points.frustumCulled = false; this.points.renderOrder = renderOrder;
    scene.add(this.points); this.geo = geo;
  }
  spawn(x, y, z, o) {
    const p = this.parts[this.cursor]; this.cursor = (this.cursor + 1) % this.max;
    p.active = true; p.life = p.maxLife = o.life || 0.5;
    p.vx = o.vx || 0; p.vy = o.vy || 0; p.vz = o.vz || 0;
    p.size = o.size || 0.35; p.grav = o.grav ?? 14; p.drag = o.drag ?? 0.6; p.shrink = o.shrink ?? 0.6;
    p.r = o.r; p.g = o.g; p.b = o.b; p.x = x; p.y = y; p.z = z;
    const i = this.parts.indexOf(p); this.positions[i * 3] = x; this.positions[i * 3 + 1] = y; this.positions[i * 3 + 2] = z;
  }
  update(dt) {
    const pos = this.positions, col = this.colors, sizes = this.sizes, alphas = this.alphas;
    for (let i = 0; i < this.max; i++) {
      const p = this.parts[i]; if (!p.active) { alphas[i] = 0; continue; }
      p.life -= dt;
      if (p.life <= 0) { p.active = false; alphas[i] = 0; continue; }
      const k = Math.exp(-p.drag * dt);
      p.vx *= k; p.vz *= k; p.vy = p.vy * k - p.grav * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      const t = p.life / p.maxLife;
      pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z;
      col[i * 3] = p.r; col[i * 3 + 1] = p.g; col[i * 3 + 2] = p.b;
      sizes[i] = p.size * (p.shrink + (1 - p.shrink) * t);
      alphas[i] = Math.min(1, t * 2.2);
    }
    this.geo.attributes.position.needsUpdate = true; this.geo.attributes.pcolor.needsUpdate = true;
    this.geo.attributes.size.needsUpdate = true; this.geo.attributes.alpha.needsUpdate = true;
  }
}

const _c = new THREE.Color();
const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3();

export class FX {
  constructor(scene, camera, glowTex, ui) {
    this.scene = scene; this.camera = camera; this.ui = ui; this.glowTex = glowTex;
    this.sparks = new ParticlePool(scene, 850, THREE.AdditiveBlending, 6);
    this.dust = new ParticlePool(scene, 320, THREE.NormalBlending, 5);
    this.arcs = []; this.columns = []; this.shocks = []; this.telegraphs = []; this.craters = []; this.craterIdx = 0;
    this.time = 0; this.flashLight = null; this.onShake = null;
    this.buildArcs(); this.buildColumns(); this.buildShocks(); this.buildCraters(); this.buildRain();
  }
  /* ---------------- lightning arcs ---------------- */
  buildArcs() {
    const SEG = 12;
    for (let i = 0; i < 30; i++) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((SEG + 1) * 3), 3).setUsage(THREE.DynamicDrawUsage));
      const mat = new THREE.LineBasicMaterial({ color: '#bfe9ff', transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
      const line = new THREE.Line(geo, mat); line.frustumCulled = false; line.visible = false; line.renderOrder = 7; this.scene.add(line);
      this.arcs.push({ line, geo, mat, active: false, life: 0, max: 0.2, from: new THREE.Vector3(), to: new THREE.Vector3(), jag: 0.25, width: 1, regen: 0, color: new THREE.Color('#bfe9ff') });
    }
  }
  setArcGeometry(a, from, to, jag) {
    const pos = a.geo.attributes.position, N = 13;
    _v1.subVectors(to, from); const len = _v1.length(); if (len < 0.01) return;
    _v2.copy(_v1).divideScalar(len);
    _v3.set(-_v2.z, 0.6, _v2.x).normalize();
    const ux = _v3.x, uy = _v3.y, uz = _v3.z;
    const wx = _v2.y * uz - _v2.z * uy, wy = _v2.z * ux - _v2.x * uz, wz = _v2.x * uy - _v2.y * ux;
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1); const k = Math.sin(t * Math.PI);
      const off1 = (Math.random() - 0.5) * 2 * jag * len * k, off2 = (Math.random() - 0.5) * 2 * jag * len * k;
      pos.setXYZ(i, from.x + _v1.x * t + ux * off1 + wx * off2, from.y + _v1.y * t + uy * off1 + wy * off2, from.z + _v1.z * t + uz * off1 + wz * off2);
    }
    pos.needsUpdate = true;
  }
  bolt(from, to, opts = {}) {
    const a = this.arcs.find(x => !x.active) || this.arcs[0];
    a.active = true; a.life = a.max = opts.life ?? 0.22; a.from.copy(from); a.to.copy(to); a.jag = opts.jag ?? 0.16; a.regen = 0;
    a.color.set(opts.color || '#a9e4ff'); a.mat.color.copy(a.color); a.mat.opacity = 1; a.line.visible = true;
    this.setArcGeometry(a, from, to, a.jag);
    if (opts.branches) {
      const dx = to.x - from.x, dz = to.z - from.z, len = Math.hypot(dx, dz) || 1;
      for (let i = 0; i < opts.branches; i++) {
        const b = this.arcs.find(x => !x.active); if (!b) break;
        const t = 0.35 + Math.random() * 0.5;
        _v1.lerpVectors(from, to, t);
        const ang = (Math.random() - 0.5) * 2.2, bl = len * (0.15 + Math.random() * 0.2);
        _v2.set(_v1.x + Math.cos(ang) * bl, _v1.y - Math.random() * bl * 0.5, _v1.z + Math.sin(ang) * bl);
        b.active = true; b.life = b.max = a.max * (0.5 + Math.random() * 0.4); b.from.copy(_v1); b.to.copy(_v2); b.jag = 0.22; b.regen = 0;
        b.color.copy(a.color); b.mat.color.copy(b.color); b.mat.opacity = 1; b.line.visible = true; this.setArcGeometry(b, b.from, b.to, 0.2);
      }
    }
    if (opts.column !== false) this.column(to, { height: opts.columnHeight ?? 60, radius: opts.columnRadius ?? 0.9, color: opts.color || '#a9e4ff', life: (opts.life ?? 0.22) * 2.2, offset: opts.columnOffset ?? 0 });
    if (opts.sparks !== false) this.spark(to, opts.sparkCount ?? 12, { color: opts.color || '#9fdcff' });
    if (opts.flash !== false) this.flash(to, opts.flash ?? 170, opts.color || '#cfe8ff');
  }
  buildColumns() {
    const geo = new THREE.CylinderGeometry(0.55, 1, 1, 8, 1, true); geo.translate(0, 0.5, 0);
    for (let i = 0; i < 14; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: '#bfe9ff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
      const mesh = new THREE.Mesh(geo, mat); mesh.visible = false; mesh.renderOrder = 4; this.scene.add(mesh);
      this.columns.push({ mesh, mat, active: false, life: 0, max: 0.3, baseScale: 1 });
    }
  }
  column(pos, { height = 50, radius = 0.8, color = '#bfe9ff', life = 0.4, offset = 0 } = {}) {
    const c = this.columns.find(x => !x.active) || this.columns[0];
    c.active = true; c.life = c.max = life; c.mesh.visible = true; c.mat.color.set(color); c.mat.opacity = 0.9;
    c.mesh.position.set(pos.x, pos.y + offset, pos.z); c.mesh.scale.set(radius, height, radius); c.baseScale = radius;
  }
  buildShocks() {
    const geo = new THREE.RingGeometry(0.86, 1, 56); geo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 14; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: '#8fe6ff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
      const mesh = new THREE.Mesh(geo, mat); mesh.visible = false; mesh.renderOrder = 4; this.scene.add(mesh);
      this.shocks.push({ mesh, mat, active: false, life: 0, max: 0.5, radius: 5, delay: 0, startScale: 0.2, startOp: 1 });
    }
  }
  shockwave(pos, radius = 5, color = '#8fe6ff', { life = 0.5, delay = 0, op = 1, y = 0.16 } = {}) {
    const s = this.shocks.find(x => !x.active) || this.shocks[0];
    s.active = true; s.life = s.max = life; s.radius = radius; s.delay = delay; s.startScale = 0.15; s.startOp = op;
    s.mesh.visible = delay <= 0; s.mesh.position.set(pos.x, (pos.y ?? 0) + y, pos.z); s.mesh.scale.setScalar(0.1);
    s.mat.color.set(color); s.mat.opacity = 0;
  }
  buildCraters() {
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d');
    const g = x.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, 'rgba(10,8,7,0.92)'); g.addColorStop(0.38, 'rgba(18,14,12,0.72)'); g.addColorStop(0.7, 'rgba(36,29,23,0.36)'); g.addColorStop(1, 'rgba(40,32,25,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    let s = 5; const rng = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 40; i++) { const a = rng() * TAU, r = 22 + rng() * 36; x.fillStyle = `rgba(8,6,5,${0.2 + rng() * 0.4})`; x.beginPath(); x.arc(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, 1 + rng() * 3.5, 0, TAU); x.fill(); }
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const geo = new THREE.PlaneGeometry(2, 2); geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(geo, mat); m.visible = false; m.renderOrder = 2; this.scene.add(m);
      this.craters.push({ mesh: m, active: false, life: 0, max: 30 });
    }
  }
  crater(pos, size = 1.5) {
    const c = this.craters[this.craterIdx++ % this.craters.length];
    c.active = true; c.life = c.max = 28; c.mesh.visible = true; c.mesh.position.set(pos.x, (pos.y ?? 0) + 0.09, pos.z);
    c.mesh.scale.setScalar(size); c.mesh.rotation.y = Math.random() * TAU;
  }
  /* ---------------- particles ---------------- */
  _rgb(color) { _c.set(color || '#ffd27a'); return [_c.r, _c.g, _c.b]; }
  spark(pos, count = 10, { color = '#ffd27a', speed = 6, up = 2.2, size = 0.42, life = 0.5, grav = 14, dir = null, spread = 1, lifeVar = 0.6 } = {}) {
    const [r, g, b] = this._rgb(color);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * TAU, el = Math.random() * Math.PI * 0.5, sp = speed * (0.35 + Math.random() * 0.85);
      let vx = Math.cos(a) * Math.cos(el) * sp, vz = Math.sin(a) * Math.cos(el) * sp, vy = Math.sin(el) * sp + up;
      if (dir) { vx += dir.x * speed * 0.6; vy += dir.y * speed * 0.4; vz += dir.z * speed * 0.6; }
      this.sparks.spawn(pos.x + (Math.random() - 0.5) * 0.3, pos.y + 0.1 + Math.random() * 0.4, pos.z + (Math.random() - 0.5) * 0.3, {
        vx: vx * spread, vy, vz: vz * spread, r, g, b, size: size * (0.55 + Math.random() * 0.9), life: life * (0.5 + Math.random() * lifeVar), grav, drag: 0.8,
      });
    }
  }
  dustBurst(pos, count = 8, { color = '#a99a84', speed = 2.2, size = 0.9, life = 0.9, radius = 0.4, up = 0.8 } = {}) {
    const [r, g, b] = this._rgb(color);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * TAU, rr = radius * (0.3 + Math.random() * 0.7), sp = speed * (0.4 + Math.random() * 0.7);
      this.dust.spawn(pos.x + Math.cos(a) * rr, (pos.y ?? 0) + 0.2 + Math.random() * 0.3, pos.z + Math.sin(a) * rr, {
        vx: Math.cos(a) * sp, vy: up * (0.4 + Math.random() * 0.8), vz: Math.sin(a) * sp, r, g, b, size: size * (0.6 + Math.random() * 0.8), life: life * (0.6 + Math.random() * 0.6), grav: -0.4, drag: 1.5, shrink: 1.3,
      });
    }
  }
  trail(pos, color = '#7fdcff', count = 1, size = 0.55) {
    const [r, g, b] = this._rgb(color);
    for (let i = 0; i < count; i++) this.sparks.spawn(pos.x + (Math.random() - 0.5) * 0.25, pos.y + (Math.random() - 0.5) * 0.25, pos.z + (Math.random() - 0.5) * 0.25, {
      vx: (Math.random() - 0.5) * 1.5, vy: (Math.random() - 0.3) * 1.4, vz: (Math.random() - 0.5) * 1.5, r, g, b, size: size * (0.6 + Math.random() * 0.8), life: 0.35 + Math.random() * 0.35, grav: 0.3, drag: 2.2, shrink: 0.2,
    });
  }
  ringDust(pos, radius, color = '#b4a48c', count = 20) {
    const [r, g, b] = this._rgb(color);
    for (let i = 0; i < count; i++) {
      const a = i / count * TAU + Math.random() * 0.25, sp = radius * 0.7 * (0.7 + Math.random() * 0.5);
      this.dust.spawn(pos.x + Math.cos(a) * radius * 0.5, (pos.y ?? 0) + 0.25, pos.z + Math.sin(a) * radius * 0.5, { vx: Math.cos(a) * sp, vy: 0.6 + Math.random() * 1.2, vz: Math.sin(a) * sp, r, g, b, size: 1.0 + Math.random() * 0.9, life: 0.7 + Math.random() * 0.5, grav: -0.5, drag: 2.2, shrink: 1.25 });
    }
  }
  /* ---------------- telegraph ---------------- */
  telegraph(x, y, z, radius, duration, color, onDone, real = false) {
    const ringMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 48), ringMat); ring.rotation.x = -Math.PI / 2; ring.position.set(x, y + 0.14, z); ring.scale.setScalar(radius); ring.renderOrder = 3;
    const disc = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    disc.rotation.x = -Math.PI / 2; disc.position.set(x, y + 0.1, z); disc.scale.setScalar(0.01); disc.renderOrder = 3;
    this.scene.add(ring, disc);
    this.telegraphs.push({ ring, disc, x, y, z, radius, timer: duration, duration, fired: false, real, ringMat, discMat: disc.material });
  }
  /* ---------------- flash ---------------- */
  flash(pos, intensity = 160, color = '#d6ecff') {
    if (!this.flashLight) { this.flashLight = new THREE.PointLight(color, 0, 110, 1.5); this.scene.add(this.flashLight); }
    this.flashLight.position.set(pos.x, (pos.y ?? 0) + 6, pos.z); this.flashLight.color.set(color); this.flashLight.intensity = Math.max(this.flashLight.intensity, intensity);
  }
  /* ---------------- rain ---------------- */
  buildRain() {
    const N = 1300; this.rainCount = N; this.rainPos = new Float32Array(N * 6); this.rainDrops = [];
    for (let i = 0; i < N; i++) this.rainDrops.push({ x: (Math.random() - 0.5) * 70, y: Math.random() * 34, z: (Math.random() - 0.5) * 70, s: 28 + Math.random() * 16 });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(this.rainPos, 3).setUsage(THREE.DynamicDrawUsage));
    this.rainMat = new THREE.LineBasicMaterial({ color: '#b9d8ec', transparent: true, opacity: 0, depthWrite: false, fog: false });
    this.rain = new THREE.LineSegments(geo, this.rainMat); this.rain.frustumCulled = false; this.rain.renderOrder = 6; this.scene.add(this.rain); this.rainGeo = geo;
  }
  /* ---------------- text ---------------- */
  dmg(pos, text, cls = '') { if (this.ui) this.ui.damageNumber(pos, text, cls); }
  /* ---------------- update ---------------- */
  update(dt, dtWorld, camera, weather) {
    this.time += dtWorld;
    this.sparks.update(dtWorld); this.dust.update(dtWorld);
    // arcs
    for (const a of this.arcs) {
      if (!a.active) continue;
      a.life -= dtWorld; a.regen -= dtWorld;
      if (a.life <= 0) { a.active = false; a.line.visible = false; continue; }
      if (a.regen <= 0) { a.regen = 0.045; this.setArcGeometry(a, a.from, a.to, a.jag); }
      const t = a.life / a.max; a.mat.opacity = Math.min(1, t * 2.2);
    }
    for (const c of this.columns) {
      if (!c.active) continue;
      c.life -= dtWorld; if (c.life <= 0) { c.active = false; c.mesh.visible = false; continue; }
      const t = c.life / c.max; c.mat.opacity = t * 0.8; const s = 1 + (1 - t) * 1.6; c.mesh.scale.x = c.mesh.scale.z = c.baseScale * s;
    }
    for (const s of this.shocks) {
      if (!s.active) continue;
      if (s.delay > 0) { s.delay -= dtWorld; continue; }
      if (!s.mesh.visible) s.mesh.visible = true;
      s.life -= dtWorld; if (s.life <= 0) { s.active = false; s.mesh.visible = false; continue; }
      const t = clamp(1 - s.life / s.max, 0, 1), e = easeOutCubic(t);
      s.mesh.scale.setScalar(s.radius * (s.startScale + (1 - s.startScale) * e));
      s.mat.opacity = (1 - t) * (1 - t) * 0.95 * s.startOp;
    }
    for (const c of this.craters) {
      if (!c.active) continue;
      c.life -= dtWorld; if (c.life <= 0) { c.active = false; c.mesh.visible = false; }
    }
    for (let i = this.telegraphs.length - 1; i >= 0; i--) {
      const t = this.telegraphs[i]; const d = t.real ? dt : dtWorld;
      if (!t.fired) {
        t.timer -= d;
        const k = clamp(1 - t.timer / t.duration, 0, 1);
        t.disc.scale.setScalar(Math.max(0.01, t.radius * k));
        t.discMat.opacity = 0.1 + 0.08 * Math.sin(this.time * 20);
        t.ringMat.opacity = 0.6 + 0.35 * Math.sin(this.time * 16);
        if (t.timer <= 0) { t.fired = true; try { t.onDone && t.onDone(); } catch (e) { console.error(e); } }
      } else {
        const k = clamp(-t.timer / 0.18, 0, 1);
        t.ringMat.opacity = (1 - k) * 0.8; t.discMat.opacity = (1 - k) * 0.15; t.ring.scale.setScalar(t.radius * (1 + k * 0.25));
        if (k >= 1) { this.scene.remove(t.ring, t.disc); t.ring.geometry.dispose(); t.ringMat.dispose(); t.disc.geometry.dispose(); t.discMat.dispose(); this.telegraphs.splice(i, 1); }
      }
    }
    // rain follows camera
    const rainI = weather.rain || 0;
    this.rainMat.opacity = rainI * 0.5; this.rain.visible = rainI > 0.02;
    if (rainI > 0.02 && camera) {
      const cx = camera.position.x, cy = camera.position.y, cz = camera.position.z, wind = weather.wind || 0.3;
      const arr = this.rainPos, g = this.rainGeo;
      for (let i = 0; i < this.rainCount; i++) {
        const d = this.rainDrops[i];
        d.y -= d.s * dt; d.x += wind * 14 * dt;
        if (d.y < -6) { d.y += 36; d.x = (Math.random() - 0.5) * 70; d.z = (Math.random() - 0.5) * 70; }
        const x = cx + ((((d.x - cx) + 35) % 70 + 70) % 70) - 35;
        const z = cz + ((((d.z - cz) + 35) % 70 + 70) % 70) - 35;
        const yy = cy - 8 + d.y;
        arr[i * 6] = x; arr[i * 6 + 1] = yy; arr[i * 6 + 2] = z;
        arr[i * 6 + 3] = x - wind * 1.2; arr[i * 6 + 4] = yy - 1.0; arr[i * 6 + 5] = z;
      }
      g.attributes.position.needsUpdate = true;
    }
    if (this.flashLight) this.flashLight.intensity *= Math.exp(-12 * dt);
  }
}
