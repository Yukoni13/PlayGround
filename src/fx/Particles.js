import * as THREE from 'three'
import { PUDDLES, PITCH, TEAMS } from '../config.js'
import { puddleFactor, seededRandom, clamp } from '../utils/math.js'

const particleVert = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  attribute vec3 aColor;
  uniform float uPixelScale;
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = clamp(aSize * uPixelScale / max(-mv.z, 0.2), 1.0, 220.0);
    vAlpha = aAlpha;
    vColor = aColor;
  }
`

const debrisFrag = /* glsl */ `
  precision highp float;
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    // slightly irregular clod / leaf silhouette
    float d = length(c * vec2(1.0, 0.82) + vec2(0.06, 0.0) * sin(gl_PointCoord.y * 14.0));
    float a = smoothstep(0.52, 0.18, d) * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor * (0.82 + 0.3 * (0.5 - c.y)), a);
  }
`

const mistFrag = /* glsl */ `
  precision highp float;
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    float glow = smoothstep(0.5, 0.02, d);
    float a = glow * glow * vAlpha;
    gl_FragColor = vec4(vColor * a, a);
  }
`

class ParticlePool {
  constructor(scene, { max = 600, blending = THREE.NormalBlending, mist = false } = {}) {
    this.max = max
    this.particles = []
    this.cursor = 0
    this.mist = mist
    this.positions = new Float32Array(max * 3)
    this.sizes = new Float32Array(max)
    this.alphas = new Float32Array(max)
    this.colors = new Float32Array(max * 3)
    // park unused particles far away
    for (let i = 0; i < max; i++) {
      this.positions[i * 3 + 1] = -100
      this.sizes[i] = 0
      this.alphas[i] = 0
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(this.positions, 3))
    geo.setAttribute('aSize', new THREE.BufferAttribute(this.sizes, 1))
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(this.alphas, 1))
    geo.setAttribute('aColor', new THREE.BufferAttribute(this.colors, 3))
    this.uniforms = { uPixelScale: { value: 800 } }
    const mat = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: particleVert,
      fragmentShader: mist ? mistFrag : debrisFrag,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending,
    })
    this.points = new THREE.Points(geo, mat)
    this.points.frustumCulled = false
    this.points.renderOrder = 9
    scene.add(this.points)
    this.geo = geo
  }

  spawn(p) {
    // ring buffer overwrite is fine for small bursts
    let slot = -1
    for (let i = 0; i < this.max; i++) {
      const idx = (this.cursor + i) % this.max
      if (this.alphas[idx] <= 0.0001) {
        slot = idx
        break
      }
    }
    if (slot < 0) slot = this.cursor
    this.cursor = (slot + 1) % this.max
    const particle = {
      slot,
      x: p.x,
      y: p.y,
      z: p.z,
      vx: p.vx || 0,
      vy: p.vy || 0,
      vz: p.vz || 0,
      life: 0,
      maxLife: p.life || 0.8,
      size0: p.size || 0.06,
      size1: p.sizeEnd ?? p.size ?? 0.06,
      color: p.color || [0.4, 0.3, 0.2],
      alpha0: p.alpha ?? 1,
      gravity: p.gravity ?? 9.81,
      drag: p.drag ?? 0.5,
      bounce: p.bounce ?? 0.2,
      floor: p.floor ?? 0.03,
      grow: p.grow || 0,
      swirl: p.swirl || 0,
      seed: Math.random() * 100,
    }
    this.particles.push(particle)
    return particle
  }

  update(dt) {
    const parts = this.particles
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]
      p.life += dt
      if (p.life >= p.maxLife) {
        this.alphas[p.slot] = 0
        this.sizes[p.slot] = 0
        this.positions[p.slot * 3 + 1] = -100
        parts.splice(i, 1)
        continue
      }
      p.vy -= p.gravity * dt
      const d = Math.exp(-p.drag * dt)
      p.vx *= d
      p.vz *= d
      p.vy *= Math.exp(-p.drag * 0.35 * dt)
      if (p.swirl) {
        p.vx += Math.sin(p.life * 3.1 + p.seed) * p.swirl * dt
        p.vz += Math.cos(p.life * 2.7 + p.seed * 1.3) * p.swirl * dt
      }
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.z += p.vz * dt
      if (p.y < p.floor) {
        p.y = p.floor
        if (p.bounce > 0.01 && Math.abs(p.vy) > 0.25) {
          p.vy = -p.vy * p.bounce
          p.vx *= 0.62
          p.vz *= 0.62
        } else {
          p.vy = 0
          p.vx *= 0.8
          p.vz *= 0.8
        }
      }
      const t = clamp(p.life / p.maxLife, 0, 1)
      const size = p.size0 + (p.size1 - p.size0) * t
      // fast fade in, longer fade out
      const fade = Math.min(1, t / 0.08) * (1 - Math.pow(t, 1.7))
      const slot = p.slot
      this.positions[slot * 3] = p.x
      this.positions[slot * 3 + 1] = p.y
      this.positions[slot * 3 + 2] = p.z
      this.sizes[slot] = size
      this.alphas[slot] = p.alpha0 * fade
      this.colors[slot * 3] = p.color[0]
      this.colors[slot * 3 + 1] = p.color[1]
      this.colors[slot * 3 + 2] = p.color[2]
    }
    const attrs = this.geo.attributes
    attrs.position.needsUpdate = true
    attrs.aSize.needsUpdate = true
    attrs.aAlpha.needsUpdate = true
    attrs.aColor.needsUpdate = true
  }

  setViewport(height, fovDeg) {
    this.uniforms.uPixelScale.value = height / (2 * Math.tan((fovDeg * Math.PI) / 360))
  }
}

const DEBRIS_COLORS = {
  dirt: [
    [0.22, 0.14, 0.075],
    [0.3, 0.2, 0.11],
    [0.16, 0.105, 0.06],
    [0.36, 0.26, 0.16],
  ],
  grass: [
    [0.14, 0.28, 0.07],
    [0.22, 0.36, 0.09],
    [0.38, 0.34, 0.12],
    [0.1, 0.2, 0.06],
  ],
  confetti: [
    [0.98, 0.55, 0.06],
    [0.05, 0.62, 0.62],
    [0.92, 0.86, 0.72],
    [0.95, 0.3, 0.2],
  ],
  vapor: [
    [0.72, 0.8, 0.95],
    [0.82, 0.82, 0.86],
  ],
  water: [
    [0.62, 0.81, 1.0],
    [0.8, 0.9, 1.0],
    [0.44, 0.68, 0.9],
    [1.0, 0.86, 0.66],
  ],
}

export class Effects {
  constructor(scene) {
    this.debris = new ParticlePool(scene, { max: 760, blending: THREE.NormalBlending, mist: false })
    this.mist = new ParticlePool(scene, { max: 620, blending: THREE.AdditiveBlending, mist: true })
    this.rand = seededRandom(7331)
    this.rng = () => this.rand()
    this._b = new THREE.Vector3()
  }

  setViewport(height, fovDeg) {
    this.debris.setViewport(height, fovDeg)
    this.mist.setViewport(height, fovDeg)
  }

  _col(list) {
    return list[Math.floor(this.rng() * list.length)]
  }

  inPuddle(x, z) {
    return puddleFactor(x, z, PUDDLES, 1.05) > 0.04
  }

  /** Dirt clods + torn grass blades kicked up by tackles, shots and hard stops. */
  emitTurf(x, z, { grass = 12, dirt = 10, power = 1, dirX = 0, dirZ = 0, spread = 1 } = {}) {
    const rng = this.rng
    for (let i = 0; i < grass; i++) {
      const a = rng() * Math.PI * 2
      const sp = (0.7 + rng() * 2.8) * power * spread
      this.debris.spawn({
        x: x + (rng() - 0.5) * 0.5,
        y: 0.04 + rng() * 0.12,
        z: z + (rng() - 0.5) * 0.5,
        vx: Math.cos(a) * sp + dirX * power * (0.8 + rng()),
        vy: (1.0 + rng() * 2.5) * power,
        vz: Math.sin(a) * sp + dirZ * power * (0.8 + rng()),
        life: 0.65 + rng() * 0.6,
        size: 0.035 + rng() * 0.055,
        sizeEnd: 0.03 + rng() * 0.04,
        color: this._col(DEBRIS_COLORS.grass),
        alpha: 0.95,
        gravity: 9.5,
        drag: 0.9,
        bounce: 0.25,
      })
    }
    for (let i = 0; i < dirt; i++) {
      const a = rng() * Math.PI * 2
      const sp = (0.6 + rng() * 2.4) * power * spread
      this.debris.spawn({
        x: x + (rng() - 0.5) * 0.45,
        y: 0.03 + rng() * 0.1,
        z: z + (rng() - 0.5) * 0.45,
        vx: Math.cos(a) * sp + dirX * power * (0.7 + rng()),
        vy: (0.8 + rng() * 2.2) * power,
        vz: Math.sin(a) * sp + dirZ * power * (0.7 + rng()),
        life: 0.55 + rng() * 0.65,
        size: 0.03 + rng() * 0.06,
        sizeEnd: 0.025 + rng() * 0.035,
        color: this._col(DEBRIS_COLORS.dirt),
        alpha: 0.96,
        gravity: 11.5,
        drag: 0.75,
        bounce: 0.22,
      })
    }
    // low dust veil
    for (let i = 0; i < Math.round(3 * power); i++) {
      this.mist.spawn({
        x: x + (rng() - 0.5) * 0.6,
        y: 0.1 + rng() * 0.2,
        z: z + (rng() - 0.5) * 0.6,
        vx: (rng() - 0.5) * 0.7 + dirX * 0.5,
        vy: 0.25 + rng() * 0.4,
        vz: (rng() - 0.5) * 0.7 + dirZ * 0.5,
        life: 0.8 + rng() * 0.5,
        size: 0.25,
        sizeEnd: 0.8,
        color: [0.48, 0.38, 0.27],
        alpha: 0.1,
        gravity: -0.1,
        drag: 1.8,
        bounce: 0,
        floor: -10,
        swirl: 0.3,
      })
    }
  }

  /** Water splash: bright droplets + spray for wet zones. */
  emitSplash(x, z, strength = 1, dirX = 0, dirZ = 0) {
    const rng = this.rng
    const n = Math.round(10 + 16 * Math.min(1.5, strength))
    for (let i = 0; i < n; i++) {
      const a = rng() * Math.PI * 2
      const sp = (0.8 + rng() * 3.2) * strength
      this.mist.spawn({
        x: x + (rng() - 0.5) * 0.3,
        y: 0.05 + rng() * 0.08,
        z: z + (rng() - 0.5) * 0.3,
        vx: Math.cos(a) * sp + dirX * 1.5 * strength,
        vy: (1.2 + rng() * 3.6) * strength,
        vz: Math.sin(a) * sp + dirZ * 1.5 * strength,
        life: 0.42 + rng() * 0.5,
        size: 0.035 + rng() * 0.075,
        sizeEnd: 0.02 + rng() * 0.04,
        color: this._col(DEBRIS_COLORS.water),
        alpha: 0.85,
        gravity: 11.5,
        drag: 0.55,
        bounce: 0.32,
        floor: 0.035,
      })
    }
    // low misty spray
    for (let i = 0; i < 4; i++) {
      this.mist.spawn({
        x: x + (rng() - 0.5) * 0.5,
        y: 0.08 + rng() * 0.12,
        z: z + (rng() - 0.5) * 0.5,
        vx: (rng() - 0.5) * 0.8,
        vy: 0.3 + rng() * 0.5,
        vz: (rng() - 0.5) * 0.8,
        life: 0.6 + rng() * 0.5,
        size: 0.28,
        sizeEnd: 0.95,
        color: [0.55, 0.68, 0.8],
        alpha: 0.12,
        gravity: -0.15,
        drag: 2.0,
        bounce: 0,
        floor: -10,
      })
    }
  }

  /** A boot striking the turf or the ball. Picks water, mud or grass automatically. */
  emitStrike(x, z, power = 1, dirX = 0, dirZ = 0, puddleOverride = null) {
    const wet = puddleOverride === null ? this.inPuddle(x, z) : puddleOverride
    const p = Math.max(0.35, Math.min(1.7, power))
    if (wet) {
      this.emitSplash(x, z, p, dirX, dirZ)
      this.emitTurf(x, z, { grass: Math.round(3 * p), dirt: Math.round(4 * p), power: p * 0.8, dirX, dirZ })
    } else {
      this.emitTurf(x, z, { grass: Math.round(9 * p), dirt: Math.round(8 * p), power: p, dirX, dirZ })
    }
  }

  emitTackle(x, z, power = 1, dirX = 0, dirZ = 0) {
    this.emitStrike(x, z, 0.9 + power * 0.5, dirX, dirZ)
    // second wave behind the sliding body
    this.emitStrike(x - dirX * 0.55, z - dirZ * 0.55, 0.5 + power * 0.35, dirX, dirZ)
  }

  emitBallBounce(x, z, impact, vx = 0, vz = 0) {
    const p = clamp(impact / 9, 0.25, 1.6)
    const wet = this.inPuddle(x, z)
    if (wet) this.emitSplash(x, z, 0.55 + p * 0.85, vx * 0.08, vz * 0.08)
    else this.emitTurf(x, z, { grass: Math.round(2 + p * 4), dirt: Math.round(2 + p * 4), power: 0.35 + p * 0.6, dirX: vx * 0.05, dirZ: vz * 0.05 })
  }

  emitShot(x, z, power, dirX, dirZ) {
    this.emitStrike(x, z, 0.55 + power * 0.85, dirX, dirZ)
  }

  emitLanding(x, z, power = 1) {
    this.emitStrike(x, z, power, 0, 0)
  }

  /** Cold breath puff from a sprinting player. */
  emitBreath(x, y, z, dirX, dirZ) {
    const rng = this.rng
    for (let i = 0; i < 3; i++) {
      this.mist.spawn({
        x: x + dirX * 0.12 + (rng() - 0.5) * 0.08,
        y: y + (rng() - 0.5) * 0.06,
        z: z + dirZ * 0.12 + (rng() - 0.5) * 0.08,
        vx: dirX * (0.55 + rng() * 0.35) + (rng() - 0.5) * 0.15,
        vy: 0.22 + rng() * 0.16,
        vz: dirZ * (0.55 + rng() * 0.35) + (rng() - 0.5) * 0.15,
        life: 0.75 + rng() * 0.35,
        size: 0.08,
        sizeEnd: 0.42 + rng() * 0.14,
        color: [0.78, 0.82, 0.9],
        alpha: 0.085,
        gravity: -0.12,
        drag: 1.3,
        bounce: 0,
        floor: -10,
        swirl: 0.15,
      })
    }
  }

  /** Sweat / water droplets sparkling off a sprinting player. */
  emitSprintSpray(x, z, dirX, dirZ) {
    const rng = this.rng
    for (let i = 0; i < 2; i++) {
      this.mist.spawn({
        x: x - dirX * (0.2 + rng() * 0.3) + (rng() - 0.5) * 0.5,
        y: 0.08 + rng() * 0.15,
        z: z - dirZ * (0.2 + rng() * 0.3) + (rng() - 0.5) * 0.5,
        vx: -dirX * (0.4 + rng()) + (rng() - 0.5) * 0.9,
        vy: 0.5 + rng() * 1.2,
        vz: -dirZ * (0.4 + rng()) + (rng() - 0.5) * 0.9,
        life: 0.35 + rng() * 0.35,
        size: 0.025 + rng() * 0.04,
        sizeEnd: 0.02,
        color: [0.72, 0.82, 0.95],
        alpha: 0.5,
        gravity: 8.5,
        drag: 0.7,
        bounce: 0.2,
        floor: 0.03,
      })
    }
  }

  emitConfetti(x, z, count = 90) {
    const rng = this.rng
    for (let i = 0; i < count; i++) {
      this.debris.spawn({
        x: x + (rng() - 0.5) * 5.5,
        y: 1.2 + rng() * 4.2,
        z: z + (rng() - 0.5) * 3.5,
        vx: (rng() - 0.5) * 4.5,
        vy: 0.5 + rng() * 3.0,
        vz: (rng() - 0.5) * 4.5,
        life: 1.7 + rng() * 1.3,
        size: 0.06 + rng() * 0.07,
        sizeEnd: 0.055 + rng() * 0.04,
        color: this._col(DEBRIS_COLORS.confetti),
        alpha: 0.95,
        gravity: 4.2,
        drag: 1.5,
        bounce: 0.15,
        floor: 0.04,
        swirl: 1.6,
      })
    }
  }

  update(dt) {
    this.debris.update(dt)
    this.mist.update(dt)
  }
}

void PITCH
void TEAMS
