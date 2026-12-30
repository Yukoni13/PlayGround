import * as THREE from 'three';
import { clamp, rand, lerp, glowTexture, softDotTexture, TAU, saturate } from './utils.js';

const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3();
const _q = new THREE.Quaternion();

class ParticlePool {
  constructor(scene, max, additive, texture) {
    this.max = max; this.cursor = 0;
    this.pos = new Float32Array(max * 3);
    this.col = new Float32Array(max * 3);
    this.siz = new Float32Array(max);
    this.alp = new Float32Array(max);
    for (let i = 0; i < max; i++) { this.pos[i * 3 + 1] = -999; }
    this.parts = Array.from({ length: max }, () => ({ life: 0, max: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0, g: 0, b: 0, size: 0.2, grav: 0, drag: 0, grow: 0, alpha: 1 }));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('aColor', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('aSize', new THREE.BufferAttribute(this.siz, 1).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(this.alp, 1).setUsage(THREE.DynamicDrawUsage));
    this.material = new THREE.ShaderMaterial({
      uniforms: { uMap: { value: texture }, uPx: { value: 600 }, uUseMap: { value: texture ? 1 : 0 } },
      vertexShader: `
        attribute vec3 aColor; attribute float aSize; attribute float aAlpha;
        varying vec3 vColor; varying float vAlpha;
        uniform float uPx;
        void main(){
          vColor = aColor; vAlpha = aAlpha;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = clamp(aSize * uPx / max(0.1, -mv.z), 1.0, 180.0);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        varying vec3 vColor; varying float vAlpha; uniform sampler2D uMap; uniform float uUseMap;
        void main(){
          vec2 uv = gl_PointCoord;
          float a;
          if (uUseMap > 0.5) a = texture2D(uMap, uv).a;
          else { float d = length(uv - 0.5); if (d > 0.5) discard; a = smoothstep(0.5, 0.08, d); }
          gl_FragColor = vec4(vColor, a * vAlpha);
        }`,
      transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    this.points = new THREE.Points(geo, this.material);
    this.points.frustumCulled = false;
    this.points.renderOrder = 6;
    scene.add(this.points);
  }
  spawn(o) {
    const p = this.parts[this.cursor];
    this.cursor = (this.cursor + 1) % this.max;
    p.x = o.x; p.y = o.y; p.z = o.z;
    p.vx = o.vx; p.vy = o.vy; p.vz = o.vz;
    p.life = p.max = o.life || 0.6;
    const c = o.color; p.r = c.r; p.g = c.g; p.b = c.b;
    p.size = o.size || 0.2; p.grav = o.gravity || 0; p.drag = o.drag || 0;
    p.grow = o.grow || 0; p.alpha = o.alpha ?? 1;
    return p;
  }
  update(dt) {
    const { parts, pos, col, siz, alp } = this;
    for (let i = 0; i < this.max; i++) {
      const p = parts[i];
      if (p.life <= 0) { alp[i] = 0; siz[i] = 0; continue; }
      p.life -= dt;
      if (p.life <= 0) { alp[i] = 0; pos[i * 3 + 1] = -999; continue; }
      const k = Math.exp(-p.drag * dt);
      p.vx *= k; p.vy = p.vy * k + p.grav * dt; p.vz *= k;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      const f = p.life / p.max;
      pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z;
      col[i * 3] = p.r; col[i * 3 + 1] = p.g; col[i * 3 + 2] = p.b;
      siz[i] = Math.max(0.001, p.size + p.grow * (1 - f));
      alp[i] = p.alpha * (f > 0.6 ? 1 : f / 0.6);
    }
    const g = this.points.geometry;
    g.attributes.position.needsUpdate = true; g.attributes.aColor.needsUpdate = true;
    g.attributes.aSize.needsUpdate = true; g.attributes.aAlpha.needsUpdate = true;
  }
  setViewport(h, projY) { this.material.uniforms.uPx.value = h * projY * 0.5; }
}

function jagged(a, b, segments = 10, jitter = 0.9) {
  const pts = [a.clone()];
  const dir = _v1.subVectors(b, a); const len = dir.length();
  const n = Math.max(2, Math.round(segments * clamp(len / 10, 0.6, 1.6)));
  const side = _v2.crossVectors(dir, _v3.set(0, 1, 0));
  if (side.lengthSq() < 0.01) side.set(1, 0, 0);
  side.normalize();
  const up = _v3.crossVectors(side, dir).normalize();
  for (let i = 1; i < n; i++) {
    const t = i / n; const env = Math.sin(t * Math.PI);
    const j = jitter * env * Math.min(2.2, 0.4 + len * 0.045);
    const p = new THREE.Vector3().lerpVectors(a, b, t);
    p.addScaledVector(side, (Math.random() * 2 - 1) * j);
    p.addScaledVector(up, (Math.random() * 2 - 1) * j * 0.55);
    pts.push(p);
  }
  pts.push(b.clone());
  return pts;
}

export class FX {
  constructor(scene, camera) {
    this.scene = scene; this.camera = camera;
    this.glowTex = glowTexture(128);
    this.dotTex = softDotTexture(64);
    this.sparks = new ParticlePool(scene, 1400, true, null);
    this.dust = new ParticlePool(scene, 520, false, this.dotTex);
    this.items = [];
    this.decals = [];
  }
  setViewport(w, h, projY) {
    this.sparks.setViewport(h, projY); this.dust.setViewport(h, projY);
  }
  update(dt) {
    this.sparks.update(dt); this.dust.update(dt);
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      it.t += dt;
      if (it.t >= it.life) { this.disposeItem(it); this.items.splice(i, 1); continue; }
      if (it.update) it.update(it.t / it.life, dt);
    }
    const now = performance.now();
    for (let i = this.decals.length - 1; i >= 0; i--) {
      const d = this.decals[i];
      if (d.life && now - d.born > d.life) { this.scene.remove(d.mesh); d.mesh.geometry.dispose(); d.mesh.material.dispose(); this.decals.splice(i, 1); }
    }
  }
  disposeItem(it) {
    if (it.group) {
      this.scene.remove(it.group);
      it.group.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
    }
  }

  burst(pos, opts = {}) {
    const { count = 12, colors = [0xffd27a, 0xff9a3c], speed = 6, life = 0.55, size = 0.22, gravity = -9, drag = 1.8, up = 0.4, dir = null, spread = 1, grow = 0, pool = 'sparks', alpha = 1 } = opts;
    const pool = pool === 'dust' ? this.dust : this.sparks;
    const cols = colors.map(c => new THREE.Color(c));
    for (let i = 0; i < count; i++) {
      const th = Math.random() * TAU, ph = Math.acos(rand(-1, 1));
      let vx = Math.sin(ph) * Math.cos(th) * spread, vy = Math.cos(ph) * spread + up, vz = Math.sin(ph) * Math.sin(th) * spread;
      if (dir) { vx += dir.x; vy += dir.y; vz += dir.z; }
      const s = speed * rand(0.35, 1.1);
      pool.spawn({
        x: pos.x + rand(-0.15, 0.15), y: pos.y + rand(-0.1, 0.15), z: pos.z + rand(-0.15, 0.15),
        vx: vx * s, vy: vy * s, vz: vz * s, life: life * rand(0.6, 1.25),
        color: cols[Math.floor(Math.random() * cols.length)], size: size * rand(0.6, 1.35),
        gravity, drag, grow: grow * rand(0.5, 1.2), alpha,
      });
    }
  }
  smoke(pos, count = 10, color = 0x9c8a71, scale = 1, life = 1.1) {
    const cols = [new THREE.Color(color), new THREE.Color(color).multiplyScalar(0.7), new THREE.Color(0xd9c7ad)];
    for (let i = 0; i < count; i++) {
      this.dust.spawn({
        x: pos.x + rand(-0.4, 0.4) * scale, y: pos.y + rand(0.05, 0.4), z: pos.z + rand(-0.4, 0.4) * scale,
        vx: rand(-1.6, 1.6) * scale, vy: rand(0.6, 2.2) * scale, vz: rand(-1.6, 1.6) * scale,
        life: life * rand(0.65, 1.25), color: cols[Math.floor(Math.random() * cols.length)],
        size: rand(0.9, 1.7) * scale, gravity: 0.25, drag: 1.5, grow: 2.2 * scale, alpha: 0.42,
      });
    }
  }
  flash(pos, color = 0x9fe8ff, size = 4, life = 0.22, opacity = 1) {
    const mat = new THREE.SpriteMaterial({ map: this.glowTex, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true });
    const sp = new THREE.Sprite(mat); sp.position.copy(pos); sp.scale.setScalar(size * 0.5); sp.renderOrder = 7;
    this.scene.add(sp);
    const startSize = size * 0.5, endSize = size * 1.5;
    this.items.push({ group: sp, t: 0, life, update: (f) => { sp.scale.setScalar(lerp(startSize, endSize, Math.sqrt(f))); mat.opacity = opacity * (1 - f); } });
    return sp;
  }
  ribbon(points, width, color, life = 0.25, opacity = 1, additive = true, taper = true) {
    const n = points.length; if (n < 2) return;
    const positions = new Float32Array(n * 2 * 3);
    const indices = [];
    const cam = this.camera.position;
    for (let i = 0; i < n; i++) {
      const p = points[i];
      const prev = points[Math.max(0, i - 1)], next = points[Math.min(n - 1, i + 1)];
      _v1.subVectors(next, prev);
      _v2.subVectors(cam, p);
      _v3.crossVectors(_v1, _v2);
      if (_v3.lengthSq() < 1e-6) _v3.set(1, 0, 0);
      _v3.normalize();
      const w = width * (taper ? (0.35 + 0.65 * Math.sin((i / (n - 1)) * Math.PI)) : 1);
      positions[i * 6] = p.x + _v3.x * w; positions[i * 6 + 1] = p.y + _v3.y * w; positions[i * 6 + 2] = p.z + _v3.z * w;
      positions[i * 6 + 3] = p.x - _v3.x * w; positions[i * 6 + 4] = p.y - _v3.y * w; positions[i * 6 + 5] = p.z - _v3.z * w;
      if (i < n - 1) { const a = i * 2; indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setIndex(indices);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 8;
    this.scene.add(mesh);
    this.items.push({ group: mesh, t: 0, life, update: (f) => { if (f < 0.35) mat.opacity = opacity; else mat.opacity = opacity * (1 - (f - 0.35) / 0.65); } });
  }
  bolt(a, b, opts = {}) {
    const { color = 0x5fd8ff, core = 0xf4fdff, width = 0.26, life = 0.24, jitter = 0.85, branches = 1, glow = 2.8 } = opts;
    const pts = jagged(a, b, 10, jitter);
    if (glow) this.ribbon(pts, width * glow, color, life, 0.28);
    this.ribbon(pts, width, core, life, 0.95);
    const len = a.distanceTo(b);
    for (let k = 0; k < branches; k++) {
      const idx = Math.floor(rand(0.25, 0.75) * (pts.length - 1));
      const start = pts[idx];
      const dir = _v1.subVectors(b, a).normalize();
      const perp = new THREE.Vector3(rand(-1, 1), rand(-0.5, 0.2), rand(-1, 1)).normalize();
      const end = start.clone().addScaledVector(dir, len * rand(0.12, 0.28)).addScaledVector(perp, len * rand(0.12, 0.3));
      const bp = jagged(start, end, 5, jitter * 0.8);
      this.ribbon(bp, width * 0.45, core, life * 0.85, 0.8);
    }
    return pts;
  }
  skyStrike(pos, opts = {}) {
    const { color = 0x62dcff, width = 1.1, life = 0.32, height = 70, branches = 2, flash = true } = opts;
    const top = new THREE.Vector3(pos.x + rand(-4, 4), pos.y + height, pos.z + rand(-4, 4));
    const pts = this.bolt(top, new THREE.Vector3(pos.x, pos.y + 0.4, pos.z), { color, width, life, jitter: 1.25, branches });
    if (flash) this.flash(new THREE.Vector3(pos.x, pos.y + 1.2, pos.z), color, 9 * Math.min(1.5, width + 0.4), 0.28);
    this.flash(new THREE.Vector3(pos.x, pos.y + 0.25, pos.z), 0xffffff, 5.5 * width, 0.2);
    return pts;
  }
  pillar(pos, opts = {}) {
    const { color = 0x6adfff, width = 1.4, life = 0.5, height = 34, branches = 3 } = opts;
    const top = new THREE.Vector3(pos.x + rand(-1.5, 1.5), pos.y + height, pos.z + rand(-1.5, 1.5));
    this.bolt(top, new THREE.Vector3(pos.x, pos.y + 0.3, pos.z), { color, width, life, jitter: 1.4, branches, glow: 3.2 });
    this.flash(new THREE.Vector3(pos.x, pos.y + height * 0.35, pos.z), color, width * 6, life * 0.9, 0.8);
  }
  shockwave(pos, radius, opts = {}) {
    const { color = 0xaee9ff, life = 0.55, thickness = 0.18, y = 0.12, start = 0.15, opacity = 0.95 } = opts;
    const geo = new THREE.RingGeometry(1 - thickness, 1, 72, 1);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos.x, pos.y + y, pos.z); mesh.renderOrder = 5;
    this.scene.add(mesh);
    const s0 = Math.max(0.3, radius * start);
    this.items.push({ group: mesh, t: 0, life, update: (f) => {
      const e = 1 - Math.pow(1 - f, 2.4); mesh.scale.setScalar(lerp(s0, radius, e)); mat.opacity = opacity * (1 - f) * (1 - f * 0.3);
    } });
    return mesh;
  }
  slash(pos, yaw, opts = {}) {
    const { color = 0xc9f3ff, radius = 1.7, life = 0.22, tilt = 0.3, flip = 1 } = opts;
    const geo = new THREE.TorusGeometry(1, 0.055, 4, 22, Math.PI * 0.92);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(pos); mesh.position.y += 1.45;
    mesh.rotation.set(tilt, yaw + Math.PI * 0.54, flip * 0.7);
    mesh.scale.setScalar(radius * 0.65); mesh.renderOrder = 8;
    this.scene.add(mesh);
    this.items.push({ group: mesh, t: 0, life, update: (f) => { mesh.scale.setScalar(radius * lerp(0.65, 1.15, Math.sqrt(f))); mesh.rotation.y += 0.12 * (1 - f); mat.opacity = 0.95 * (1 - f); } });
  }
  crater(pos, radius = 1.2, opts = {}) {
    const { life = 50000, color = 0x17120e, opacity = 0.65, normal = null } = opts;
    const geo = new THREE.CircleGeometry(1, 20);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos.x, pos.y + 0.07, pos.z);
    if (normal) mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
    mesh.scale.setScalar(radius); mesh.renderOrder = 2;
    this.scene.add(mesh);
    this.decals.push({ mesh, born: performance.now(), life });
    if (this.decals.length > 26) {
      const d = this.decals.shift(); this.scene.remove(d.mesh); d.mesh.geometry.dispose(); d.mesh.material.dispose();
    }
    return mesh;
  }
  runeRing(pos, radius = 3, opts = {}) {
    const { color = 0x66dcff, life = 0.8 } = opts;
    this.shockwave(pos, radius, { color, life, thickness: 0.05, opacity: 0.8 });
    this.shockwave(pos, radius * 0.55, { color, life: life * 0.7, thickness: 0.08, opacity: 0.6 });
    // radial rune ticks
    const g = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    for (let i = 0; i < 8; i++) {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, radius * 0.34), mat);
      const a = i / 8 * TAU; tick.position.set(Math.cos(a) * radius * 0.82, 0.1, Math.sin(a) * radius * 0.82); tick.rotation.y = -a;
      g.add(tick);
    }
    g.position.copy(pos); this.scene.add(g);
    this.items.push({ group: g, t: 0, life, update: (f) => { g.rotation.y = f * 0.8; mat.opacity = 0.85 * (1 - f); } });
  }
  electricBurst(pos, opts = {}) {
    const { color = 0x86e5ff, radius = 2.4, count = 5, width = 0.12, life = 0.16 } = opts;
    for (let i = 0; i < count; i++) {
      const a = rand(0, TAU), r = radius * rand(0.5, 1);
      const end = new THREE.Vector3(pos.x + Math.cos(a) * r, pos.y + rand(-0.2, 1.2), pos.z + Math.sin(a) * r);
      const start = new THREE.Vector3(pos.x + rand(-0.4, 0.4), pos.y + rand(0.2, 1.6), pos.z + rand(-0.4, 0.4));
      this.bolt(start, end, { color, width, life, jitter: 0.9, branches: 0, glow: 2.2 });
    }
  }
}
