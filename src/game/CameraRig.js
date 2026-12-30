import * as THREE from 'three'
import { clamp, damp, lerp, smoothstep } from '../utils/math.js'

const MOUSE_SENS = 0.00225
const PITCH_MIN = 0.055
const PITCH_MAX = 1.02

export class CameraRig {
  constructor(camera) {
    this.camera = camera
    this.mode = 'menu'
    this.yaw = 0
    this.pitch = 0.24
    this.zoom = 6.5
    this.targetZoom = 6.5
    this.menuTime = 0
    this.focus = new THREE.Vector3(0, 1.2, 0)
    this.ball = new THREE.Vector3()
    this.userPos = new THREE.Vector3()
    this.shake = 0
    this.shakeTime = 0
    this.rollKick = 0
    this.forward = new THREE.Vector3(1, 0, 0)
    this.right = new THREE.Vector3(0, 0, 1)
    this.introT = 1
    this.introPos = new THREE.Vector3()
    this.introQuat = new THREE.Quaternion()
    this._pos = new THREE.Vector3()
    this._look = new THREE.Vector3()
    this._euler = new THREE.Euler(0, 0, 0, 'YXZ')
    this._q = new THREE.Quaternion()
    this._m = new THREE.Matrix4()
    this.prev = { valid: false, pos: new THREE.Vector3(), quat: new THREE.Quaternion(), matrixWorld: new THREE.Matrix4(), projInverse: new THREE.Matrix4() }
    this.cur = { pos: new THREE.Vector3(), quat: new THREE.Quaternion(), matrixWorld: new THREE.Matrix4(), projInverse: new THREE.Matrix4() }
    this.aspect = 16 / 9
    this.autoFollow = true
    this.manualT = 99
    this.attackYaw = 0
    this.recenterRate = 0.9
    this._menuPose()
    this.camera.position.copy(this._pos)
    this.camera.lookAt(this._look)
  }

  setAspect(aspect) {
    this.aspect = aspect
    this.camera.fov = aspect < 0.82 ? 66 : 56
    this.camera.updateProjectionMatrix()
  }

  /** Direction the camera looks along, flattened to the pitch plane. */
  getForward(out = this.forward) {
    return out.set(Math.cos(this.yaw), 0, Math.sin(this.yaw))
  }

  getRight(out = this.right) {
    return out.set(-Math.sin(this.yaw), 0, Math.cos(this.yaw))
  }

  addShake(amount) {
    this.shake = Math.min(1.4, this.shake + amount)
  }

  kickRoll(amount) {
    this.rollKick = amount
  }

  enterPlay(lookTarget) {
    this.introPos.copy(this.camera.position)
    this.introQuat.copy(this.camera.quaternion)
    this.introT = 0
    this.mode = 'play'
    this.yaw = 0
    this.pitch = 0.245
    this.zoom = 6.3
    this.targetZoom = 6.3
    this.focus.set(lookTarget.x, 1.2, lookTarget.z)
    this.shake = 0
    this.rollKick = 0
  }

  enterMenu() {
    this.mode = 'menu'
  }

  _menuPose() {
    const t = this.menuTime
    const a = 1.12 + Math.sin(t * 0.055) * 0.34
    const r = 29 + Math.sin(t * 0.09) * 2.5
    this._pos.set(Math.cos(a) * r, 8.4 + Math.sin(t * 0.13) * 1.1, Math.sin(a) * r * 0.82)
    this._look.set(0.5 + Math.sin(t * 0.07) * 2, 1.3, 0)
  }

  update(dt, time, input) {
    // Capture the current transform as "previous" for motion blur reprojection.
    this.prev.valid = this.cur.valid === true
    if (this.prev.valid) {
      this.prev.pos.copy(this.cur.pos)
      this.prev.quat.copy(this.cur.quat)
      this.prev.matrixWorld.copy(this.cur.matrixWorld)
      this.prev.projInverse.copy(this.cur.projInverse)
    }

    if (this.mode === 'menu') {
      this.menuTime += dt
      this._menuPose()
      this.camera.position.copy(this._pos)
      this.camera.up.set(0, 1, 0)
      this.camera.lookAt(this._look)
      this.camera.updateMatrixWorld(true)
      this.cur.valid = true
      this.cur.pos.copy(this.camera.position)
      this.cur.quat.copy(this.camera.quaternion)
      this.cur.matrixWorld.copy(this.camera.matrixWorld)
      this.cur.projInverse.copy(this.camera.projectionMatrixInverse)
      return
    }

    // ---- Orbit control (mouse look / Q-E keys / wheel zoom) ----
    const look = input ? input.consumeLook() : { dx: 0, dy: 0, wheel: 0 }
    if (look.dx !== 0 || look.dy !== 0) this.manualT = 0
    this._applyLook(look.dx, look.dy, look.wheel)
    this.pitch = clamp(this.pitch, PITCH_MIN, PITCH_MAX)
    this.targetZoom = clamp(this.targetZoom, 4.4, 9.6)
    this.zoom = damp(this.zoom, this.targetZoom, 6.5, dt)
    this.manualT += dt

    // Auto-follow: when the player is idle and the camera has not been touched
    // for a while, drift back behind the team's attacking direction.
    if (this.autoFollow && this.manualT > 2.6) {
      const diff = this._normalizeYaw(this.attackYaw - this.yaw)
      if (Math.abs(diff) > 0.12) {
        this.yaw = this._normalizeYaw(this.yaw + diff * (1 - Math.exp(-this.recenterRate * dt)))
      }
    }

    const fwd = this.getForward()

    // Pivot follows the controlled player smoothly; if the ball is far away we
    // pull back a little so the action stays readable.
    const far = this.userPos.distanceTo(this.ball)
    const farK = smoothstep(9, 26, far)
    this._farZoom = damp(this._farZoom ?? 0, farK * 1.9, 3.2, dt)
    const effZoom = this.zoom + this._farZoom
    const pivotTarget = this._tmpPivot || (this._tmpPivot = new THREE.Vector3())
    pivotTarget.set(this.userPos.x, 1.2, this.userPos.z)
    this.focus.x = damp(this.focus.x, pivotTarget.x, 13, dt)
    this.focus.z = damp(this.focus.z, pivotTarget.z, 13, dt)
    this.focus.y = damp(this.focus.y, 1.2, 6, dt)

    const elev = this.pitch
    const horiz = Math.cos(elev) * effZoom
    const height = Math.sin(elev) * effZoom + 0.5
    this._pos.set(this.focus.x - fwd.x * horiz, this.focus.y + height, this.focus.z - fwd.z * horiz)
    if (this._pos.y < 0.72) this._pos.y = 0.72

    // Camera shake
    this.shakeTime += dt
    if (this.shake > 0.0005) {
      const sx = (Math.sin(this.shakeTime * 71) + Math.sin(this.shakeTime * 113)) * 0.5
      const sy = (Math.sin(this.shakeTime * 83 + 1.7) + Math.sin(this.shakeTime * 127)) * 0.5
      this._pos.x += sx * this.shake * 0.16
      this._pos.y += sy * this.shake * 0.13
      this._pos.z += sy * this.shake * 0.09
      this.shake *= Math.exp(-7.5 * dt)
    } else this.shake = 0

    this._look.set(this.focus.x + fwd.x * 1.45, this.focus.y + 0.12, this.focus.z + fwd.z * 1.45)

    // Orientation: yaw/pitch look, with a touch of roll on impacts.
    this.rollKick = damp(this.rollKick, 0, 8, dt)
    this._euler.set(-elev * 0.24, -Math.atan2(fwd.z, fwd.x) + Math.PI / 2 * 0, 0)
    // Use lookAt for a stable horizon and add roll via quaternion twist around view axis.
    this.camera.position.copy(this._pos)
    this.camera.up.set(0, 1, 0)
    this.camera.lookAt(this._look)
    if (Math.abs(this.rollKick) > 0.0005) {
      const dir = new THREE.Vector3().subVectors(this._look, this._pos).normalize()
      this._q.setFromAxisAngle(dir, this.rollKick)
      this.camera.quaternion.premultiply(this._q)
    }

    // Intro glide from the cinematic menu camera into the player camera.
    if (this.introT < 1) {
      this.introT = Math.min(1, this.introT + dt / 1.15)
      const k = this.introT
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2
      this.camera.position.lerpVectors(this.introPos, this._pos, e)
      this.camera.quaternion.slerpQuaternions(this.introQuat, this.camera.quaternion.clone(), e)
    }

    // Lens-like tiny sway when sprinting? keep camera crisp; blur handles speed.
    this.camera.updateMatrixWorld(true)
    this.cur.valid = true
    this.cur.pos.copy(this.camera.position)
    this.cur.quat.copy(this.camera.quaternion)
    this.cur.matrixWorld.copy(this.camera.matrixWorld)
    this.cur.projInverse.copy(this.camera.projectionMatrixInverse)
  }

  /** Manual orbit from keyboard (Q / E). */
  orbit(dyaw, dt) {
    this.yaw = this._normalizeYaw(this.yaw + dyaw * dt)
    this.manualT = 0
  }

  _applyLook(dx, dy, wheel) {
    // Positive dx turns the view to the right, which increases yaw
    // (forward = cos(yaw), sin(yaw) in the XZ plane).
    if (dx) this.yaw = this._normalizeYaw(this.yaw + dx * MOUSE_SENS)
    if (dy) this.pitch = clamp(this.pitch - dy * MOUSE_SENS * 0.8, PITCH_MIN, PITCH_MAX)
    if (wheel) this.targetZoom = clamp(this.targetZoom + wheel * 0.0026, 4.4, 9.6)
  }

  _normalizeYaw(y) {
    const t = Math.PI * 2
    return ((y + Math.PI) % t + t) % t - Math.PI
  }
}
