import * as THREE from 'three'
import { GOAL } from '../config.js'
import { PITCH } from '../config.js'
import { clamp } from '../utils/math.js'

export const BALL_RADIUS = 0.22
const GRAVITY = 16.5

export class Ball {
  constructor(scene, mats) {
    this.radius = BALL_RADIUS
    const geo = new THREE.SphereGeometry(BALL_RADIUS, 40, 28)
    // Generate spherical UVs so the leather texture and AO map line up.
    geo.setAttribute('uv1', geo.attributes.uv)
    this.mesh = new THREE.Mesh(geo, mats.ballMat)
    this.mesh.castShadow = true
    this.mesh.receiveShadow = false
    this.mesh.name = 'match-ball'
    scene.add(this.mesh)

    this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.78), mats.shadowBlob.clone())
    this.shadow.material.opacity = 0.95
    this.shadow.rotation.x = -Math.PI / 2
    this.shadow.position.y = 0.028
    this.shadow.renderOrder = 4
    scene.add(this.shadow)

    this.pos = this.mesh.position
    this.vel = new THREE.Vector3()
    this.events = []
    this.inGoalNet = 0
    this.baseShadowScale = 1
    this.spinAxis = new THREE.Vector3(1, 0, 0)
    this.lastBounceTime = -10
    this.grounded = true
    this.possessor = null
    this.lastTouchTeam = -1
    this.lastTouchPlayer = null
    this.lastKickTime = -10
    this.reset(0, 0)
  }

  reset(x = 0, z = 0) {
    this.pos.set(x, this.radius, z)
    this.vel.set(0, 0, 0)
    this.mesh.quaternion.identity()
    this.possessor = null
    this.inGoalNet = 0
    this.grounded = true
    this.syncShadow()
  }

  /** Put the ball under a player's control, just ahead of them. */
  giveTo(player, x, z, y = this.radius) {
    this.possessor = player
    this.lastTouchTeam = player ? player.team : this.lastTouchTeam
    this.lastTouchPlayer = player ? player.id : this.lastTouchPlayer
    this.vel.set(0, 0, 0)
    this.pos.set(x, y, z)
    this.inGoalNet = 0
    this.grounded = true
    this.syncShadow()
  }

  kick(velocity, player) {
    this.possessor = null
    this.vel.copy(velocity)
    this.lastTouchTeam = player ? player.team : this.lastTouchTeam
    this.lastTouchPlayer = player ? player.id : null
    this.lastKickTime = performance.now() / 1000
    this.inGoalNet = 0
    if (Math.hypot(velocity.x, velocity.z) > 0.1) {
      this.spinAxis.set(velocity.z, 0, -velocity.x).normalize()
    }
  }

  applyImpulse(vx, vy, vz, player = null) {
    this.possessor = null
    this.vel.x += vx
    this.vel.y += vy
    this.vel.z += vz
    if (player) {
      this.lastTouchTeam = player.team
      this.lastTouchPlayer = player.id
    }
  }

  /** Free-ball physics. Controlled dribbling is handled by the match. */
  updateFree(dt) {
    this.possessor = null
    const q = this.mesh.quaternion
    void q
    // gravity
    this.vel.y -= GRAVITY * dt
    // air drag (light)
    const drag = Math.exp(-0.06 * dt)
    this.vel.x *= drag
    this.vel.z *= drag
    this.vel.y *= Math.exp(-0.02 * dt)

    this.pos.x += this.vel.x * dt
    this.pos.y += this.vel.y * dt
    this.pos.z += this.vel.z * dt

    let grounded = false
    if (this.pos.y <= this.radius) {
      this.pos.y = this.radius
      if (this.vel.y < -0.55) {
        const impact = -this.vel.y
        this.vel.y = impact * 0.56
        this.vel.x *= 0.9
        this.vel.z *= 0.9
        this.events.push({ type: 'bounce', impact, x: this.pos.x, z: this.pos.z, vx: this.vel.x, vz: this.vel.z })
      } else {
        this.vel.y = 0
        grounded = true
      }
      if (grounded) {
        const hs = Math.hypot(this.vel.x, this.vel.z)
        if (hs > 0.001) {
          const friction = 2.35 + hs * 0.08
          const newSpeed = Math.max(0, hs - friction * dt)
          const k = newSpeed / hs
          this.vel.x *= k
          this.vel.z *= k
        }
        if (hs < 0.06) {
          this.vel.x = 0
          this.vel.z = 0
        }
      }
    }
    this.grounded = grounded

    // Rolling / flight spin for visual leather rotation.
    const hs = Math.hypot(this.vel.x, this.vel.z)
    if (hs > 0.05) {
      const targetAxis = new THREE.Vector3(this.vel.z, 0, -this.vel.x).normalize()
      this.spinAxis.lerp(targetAxis, 1 - Math.exp(-10 * dt)).normalize()
      const spin = (hs / this.radius) * dt * (grounded ? 1.0 : 0.55)
      this.mesh.rotateOnWorldAxis(this.spinAxis, spin)
    }

    this.mesh.position.copy(this.pos)
    this.syncShadow()
  }

  syncShadow() {
    const h = Math.max(0, this.pos.y - this.radius)
    const k = clamp(1 - h / 9, 0.35, 1)
    this.shadow.position.set(this.pos.x, 0.03, this.pos.z)
    const s = k * 1.0
    this.shadow.scale.set(s, s, s)
    this.shadow.material.opacity = 0.92 * k
  }

  /** Collide with both goal frames (posts, crossbar, netting). */
  collideGoals() {
    const r = this.radius
    const { halfL } = PITCH
    const { halfW, height, depth, postR } = GOAL
    for (const s of [-1, 1]) {
      const gx = s * halfL
      // Vertical posts
      for (const zPost of [-halfW, halfW]) {
        const dx = this.pos.x - gx
        const dz = this.pos.z - zPost
        const d = Math.hypot(dx, dz)
        const minD = r + postR
        if (d < minD && this.pos.y < height + postR) {
          // Ignore if the ball is already well inside the net behind the post line.
          const insideNet = s * dx > 0.2 && Math.abs(this.pos.z) < halfW
          if (!insideNet) {
            const nx = dx / (d || 1)
            const nz = dz / (d || 1)
            const overlap = minD - d
            this.pos.x += nx * overlap
            this.pos.z += nz * overlap
            const vn = this.vel.x * nx + this.vel.z * nz
            if (vn < 0) {
              this.vel.x -= 1.72 * vn * nx
              this.vel.z -= 1.72 * vn * nz
              this.vel.x *= 0.9
              this.vel.z *= 0.9
              this.vel.y = Math.min(this.vel.y, 1.2)
              this.events.push({ type: 'post', x: this.pos.x, y: this.pos.y, z: this.pos.z, impact: Math.abs(vn) })
            }
          }
        }
      }
      // Crossbar
      if (Math.abs(this.pos.z) < halfW + 0.2) {
        const dx = this.pos.x - gx
        const dy = this.pos.y - height
        const d = Math.hypot(dx, dy)
        const minD = r + postR
        if (d < minD) {
          const insideNet = s * dx > 0.2 && this.pos.y < height - 0.1
          if (!insideNet) {
            const nx = dx / (d || 1)
            const ny = dy / (d || 1)
            const overlap = minD - d
            this.pos.x += nx * overlap
            this.pos.y += ny * overlap
            const vn = this.vel.x * nx + this.vel.y * ny
            if (vn < 0) {
              this.vel.x -= 1.7 * vn * nx
              this.vel.y -= 1.7 * vn * ny
              this.vel.x *= 0.9
              this.vel.z *= 0.95
              this.events.push({ type: 'post', x: this.pos.x, y: this.pos.y, z: this.pos.z, impact: Math.abs(vn) })
            }
          }
        }
      }
      // Inside the net: keep the ball contained with damped rebounds.
      const sx = s * this.pos.x
      if (sx > halfL && Math.abs(this.pos.z) < halfW + 0.25 && this.pos.y < height + 0.4) {
        const maxOut = depth + 0.22
        const rel = sx - halfL
        if (rel > maxOut) {
          this.pos.x = s * (halfL + maxOut)
          if (this.vel.x * s > 0) this.vel.x *= -0.18
          this.vel.y *= 0.72
          this.vel.z *= 0.72
        }
        if (rel > 0.25) {
          const maxZ = halfW - 0.06
          if (Math.abs(this.pos.z) > maxZ) {
            this.pos.z = Math.sign(this.pos.z) * maxZ
            this.vel.z *= -0.25
            this.vel.x *= 0.72
          }
          if (this.pos.y > height - 0.08) {
            this.pos.y = height - 0.08
            if (this.vel.y > 0) this.vel.y *= -0.22
          }
        }
      }
    }
  }

  get speed() {
    return this.vel.length()
  }
}
