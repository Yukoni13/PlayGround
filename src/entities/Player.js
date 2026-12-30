import * as THREE from 'three'
import { TEAMS } from '../config.js'
import { createNumberDecal } from '../render/textures.js'
import { clamp, damp, lerp, smoothstep } from '../utils/math.js'

const HIP_Y = 0.96

function addMesh(parent, geometry, material, x = 0, y = 0, z = 0, opts = {}) {
  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.set(x, y, z)
  if (opts.scale) mesh.scale.set(opts.scale[0], opts.scale[1], opts.scale[2])
  if (opts.rot) mesh.rotation.set(opts.rot[0], opts.rot[1], opts.rot[2])
  mesh.castShadow = opts.castShadow !== false
  mesh.receiveShadow = opts.receiveShadow !== false
  parent.add(mesh)
  return mesh
}

function buildPlayerModel(mats, opts) {
  const { team, kit, skin = 0, hair = 0, number = 10, name = 'JOUEUR', isGK = false } = opts
  const teamDef = TEAMS[team]
  const skinMat = mats.skin[skin % mats.skin.length]
  const earMat = mats.earMats[skin % mats.earMats.length]
  const hairMat = mats.hair[(hair + team * 2 + skin) % mats.hair.length]
  const jersey = isGK ? (team === 0 ? mats.jerseys.gkHome : mats.jerseys.gkAway) : kit === 0 ? mats.jerseys.home : mats.jerseys.away
  const shorts = isGK ? (team === 0 ? mats.shorts.gkHome : mats.shorts.gkAway) : kit === 0 ? mats.shorts.home : mats.shorts.away
  const socks = isGK ? (team === 0 ? mats.socks.gkHome : mats.socks.gkAway) : kit === 0 ? mats.socks.home : mats.socks.away
  const bootAccent = isGK ? mats.boots.gk : team === 0 ? mats.boots.home : mats.boots.away
  const decalColor = isGK ? (team === 0 ? '#132007' : '#2c0e09') : teamDef.numberColor
  const sleeveCuff = new THREE.MeshStandardMaterial({ color: isGK ? '#ffffff' : teamDef.accent, roughness: 0.8 })

  const root = new THREE.Group()
  root.name = `player-${name}`

  // Contact shadow decal (soft AO where the boots meet the turf).
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.1), mats.shadowBlob)
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = 0.024
  shadow.renderOrder = 3
  root.add(shadow)

  const model = new THREE.Group()
  root.add(model)
  const hips = new THREE.Group()
  hips.position.y = HIP_Y
  model.add(hips)

  // Shorts / pelvis
  addMesh(hips, new THREE.SphereGeometry(0.2, 20, 14), shorts, 0, 0.02, 0, { scale: [1.12, 0.9, 0.82] })
  const waistBand = addMesh(hips, new THREE.TorusGeometry(0.193, 0.022, 8, 24), isGK ? sleeveCuff : new THREE.MeshStandardMaterial({ color: teamDef.accent, roughness: 0.82 }), 0, 0.1, 0, { rot: [Math.PI / 2, 0, 0], scale: [1.1, 1, 0.82], castShadow: false })
  waistBand.receiveShadow = false

  // Torso
  const torso = new THREE.Group()
  torso.position.y = 0.045
  hips.add(torso)
  const torsoMesh = addMesh(torso, new THREE.CapsuleGeometry(0.2, 0.2, 8, 20), jersey, 0, 0.275, 0, { scale: [1.22, 0.95, 0.76] })
  torsoMesh.name = 'jersey'
  // collar
  addMesh(torso, new THREE.TorusGeometry(0.086, 0.023, 8, 22), sleeveCuff, 0, 0.505, 0.002, { rot: [Math.PI / 2, 0, 0], scale: [1.12, 1, 0.94], castShadow: false })
  // chest crest
  const crest = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.135), mats.getCrestMat(teamDef))
  crest.position.set(-0.085, 0.385, 0.146)
  crest.renderOrder = 2
  torso.add(crest)
  // back number + name
  const decalMat = new THREE.MeshStandardMaterial({
    map: createNumberDecal(name, number, decalColor, isGK),
    transparent: true,
    alphaTest: 0.12,
    roughness: 0.8,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    side: THREE.DoubleSide,
  })
  const decal = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.425), decalMat)
  decal.position.set(0, 0.29, -0.154)
  decal.rotation.y = Math.PI
  decal.renderOrder = 2
  torso.add(decal)
  // little sleeve sponsor / side seam reading as thin fabric panels

  // Neck + head
  addMesh(torso, new THREE.CylinderGeometry(0.055, 0.065, 0.11, 12), skinMat, 0, 0.56, 0.005)
  const head = new THREE.Group()
  head.position.set(0, 0.61, 0.012)
  torso.add(head)
  const headMesh = addMesh(head, new THREE.SphereGeometry(0.112, 24, 18), skinMat, 0, 0.085, 0.008, { scale: [0.88, 1.06, 0.93] })
  headMesh.name = 'head'
  // ears: separate material, gets the strongest backlit translucency
  for (const s of [-1, 1]) {
    addMesh(head, new THREE.SphereGeometry(0.03, 12, 10), earMat, s * 0.102, 0.088, -0.004, { scale: [0.52, 1.12, 0.8], castShadow: false })
  }
  // nose
  addMesh(head, new THREE.SphereGeometry(0.028, 12, 10), skinMat, 0, 0.075, 0.108, { scale: [0.72, 1.0, 1.05] })
  // eyes & brows
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x120e0c, roughness: 0.32 })
  for (const s of [-1, 1]) {
    addMesh(head, new THREE.SphereGeometry(0.0125, 8, 8), eyeMat, s * 0.037, 0.105, 0.092, { scale: [1.05, 0.8, 0.6], castShadow: false, receiveShadow: false })
    addMesh(head, new THREE.BoxGeometry(0.04, 0.009, 0.012), hairMat, s * 0.039, 0.128, 0.089, { rot: [0, 0, s * -0.12], castShadow: false, receiveShadow: false })
  }
  // mouth hint
  addMesh(head, new THREE.BoxGeometry(0.042, 0.009, 0.01), new THREE.MeshStandardMaterial({ color: 0x6e3a32, roughness: 0.6 }), 0, 0.035, 0.098, { castShadow: false, receiveShadow: false })

  // hair styles
  const style = hair % 5
  const capGeo = new THREE.SphereGeometry(0.115, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.62)
  if (style === 0) {
    addMesh(head, capGeo, hairMat, 0, 0.1, 0.0, { scale: [0.93, 1.0, 0.98], rot: [-0.12, 0, 0] })
  } else if (style === 1) {
    addMesh(head, capGeo, hairMat, 0, 0.096, 0.0, { scale: [0.9, 0.82, 0.94] })
    // beard
    addMesh(head, new THREE.SphereGeometry(0.085, 14, 10), hairMat, 0, 0.03, 0.045, { scale: [0.9, 0.62, 0.72], castShadow: false })
  } else if (style === 2) {
    addMesh(head, new THREE.SphereGeometry(0.125, 18, 12), hairMat, 0, 0.115, -0.015, { scale: [1.02, 0.92, 1.0] })
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 1.5 - 0.4
      addMesh(head, new THREE.SphereGeometry(0.05, 10, 8), hairMat, Math.cos(a) * 0.085, 0.185 + Math.sin(a) * 0.025, -0.02 + Math.sin(a * 1.7) * 0.045, { castShadow: false })
    }
  } else if (style === 3) {
    addMesh(head, new THREE.SphereGeometry(0.121, 20, 14), hairMat, 0.012, 0.115, 0.012, { scale: [1.02, 0.86, 1.06], rot: [-0.18, 0, -0.06] })
    addMesh(head, new THREE.SphereGeometry(0.06, 12, 8), hairMat, 0.045, 0.18, 0.075, { scale: [1.25, 0.55, 0.9], rot: [0.15, 0, -0.25], castShadow: false })
  } else {
    addMesh(head, capGeo, hairMat, 0, 0.1, 0.0, { scale: [0.92, 0.98, 0.99], rot: [-0.1, 0, 0] })
    // low bun / knot
    addMesh(head, new THREE.SphereGeometry(0.045, 12, 10), hairMat, 0, 0.04, -0.112, { scale: [1.0, 0.9, 0.85] })
  }

  // Arms
  const arms = []
  for (const side of [-1, 1]) {
    const shoulder = new THREE.Group()
    shoulder.position.set(side * 0.25, 0.455, 0)
    torso.add(shoulder)
    addMesh(shoulder, new THREE.CapsuleGeometry(0.055, 0.17, 6, 12), skinMat, 0, -0.125, 0)
    // jersey sleeve (thin, backlit fabric)
    addMesh(shoulder, new THREE.CapsuleGeometry(0.071, 0.07, 6, 14), jersey, 0, -0.074, 0, { scale: [1.0, 1.0, 0.96] })
    addMesh(shoulder, new THREE.TorusGeometry(0.063, 0.014, 6, 14), sleeveCuff, 0, -0.16, 0, { rot: [Math.PI / 2, 0, 0], castShadow: false })
    const elbow = new THREE.Group()
    elbow.position.set(0, -0.26, 0)
    shoulder.add(elbow)
    addMesh(elbow, new THREE.CapsuleGeometry(0.047, 0.185, 6, 12), skinMat, 0, -0.12, 0)
    // wristband
    addMesh(elbow, new THREE.TorusGeometry(0.044, 0.013, 6, 12), sleeveCuff, 0, -0.235, 0, { rot: [Math.PI / 2, 0, 0], castShadow: false })
    const hand = addMesh(elbow, new THREE.SphereGeometry(isGK ? 0.072 : 0.055, 12, 10), isGK ? mats.glove : skinMat, 0, -0.28, 0.005, { scale: [isGK ? 1.08 : 0.84, 1.14, isGK ? 1.1 : 0.95] })
    if (isGK) {
      // glove palm guard
      addMesh(elbow, new THREE.BoxGeometry(0.1, 0.11, 0.035), mats.boots.sole, 0, -0.28, -0.04, { castShadow: false })
    }
    void hand
    arms.push({ shoulder, elbow, side })
  }

  // Legs
  const legs = []
  for (const side of [-1, 1]) {
    const thigh = new THREE.Group()
    thigh.position.set(side * 0.105, -0.055, 0)
    hips.add(thigh)
    // shorts leg
    addMesh(thigh, new THREE.CylinderGeometry(0.103, 0.112, 0.2, 14, 1, true), shorts, 0, -0.075, 0, { scale: [1.0, 1.0, 1.0] })
    addMesh(thigh, new THREE.CapsuleGeometry(0.081, 0.29, 6, 14), skinMat, 0, -0.225, 0)
    const knee = new THREE.Group()
    knee.position.set(0, -0.42, 0)
    thigh.add(knee)
    addMesh(knee, new THREE.CapsuleGeometry(0.062, 0.27, 6, 14), skinMat, 0, -0.18, 0)
    // sock over lower leg
    addMesh(knee, new THREE.CapsuleGeometry(0.067, 0.2, 6, 14), socks, 0, -0.265, 0, { scale: [1.0, 1.0, 1.0] })
    addMesh(knee, new THREE.TorusGeometry(0.064, 0.016, 6, 14), sleeveCuff, 0, -0.175, 0, { rot: [Math.PI / 2, 0, 0], castShadow: false })
    // boot group
    const boot = new THREE.Group()
    boot.position.set(0, -0.425, 0.025)
    knee.add(boot)
    addMesh(boot, new THREE.SphereGeometry(0.064, 16, 12), mats.boots.main, 0, -0.02, 0.06, { scale: [0.95, 0.72, 1.78] })
    // polished toe box / contact zone
    addMesh(boot, new THREE.SphereGeometry(0.054, 14, 10), bootAccent, 0, -0.04, 0.145, { scale: [0.95, 0.6, 0.9] })
    addMesh(boot, new THREE.SphereGeometry(0.05, 12, 8), bootAccent, 0, 0.0, 0.01, { scale: [0.85, 0.5, 0.9] })
    addMesh(boot, new THREE.BoxGeometry(0.112, 0.024, 0.29), mats.boots.sole, 0, -0.066, 0.065, { castShadow: false })
    const studGeo = new THREE.CylinderGeometry(0.013, 0.017, 0.026, 6)
    for (const sz of [-0.02, 0.065, 0.15]) {
      for (const sx of [-0.036, 0.036]) {
        addMesh(boot, studGeo, bootAccent, sx, -0.09, sz, { castShadow: false, receiveShadow: false })
      }
    }
    legs.push({ thigh, knee, boot, side })
  }

  return {
    root,
    model,
    hips,
    torso,
    head,
    arms,
    legs,
    shadow,
    jersey,
    torsoMesh,
    decal,
  }
}

export class Player {
  constructor({ team, role, index, name, number, skin, hair, isGK = false, isUser = false, mats, scene }) {
    this.team = team
    this.role = role
    this.index = index
    this.name = name
    this.number = number
    this.skin = skin
    this.hair = hair
    this.isGK = isGK
    this.isUser = isUser
    this.kit = team
    this.pos = new THREE.Vector3()
    this.vel = new THREE.Vector3()
    this.vel.x = this.vel.y = this.vel.z = 0
    this.facing = team === 0 ? 0 : Math.PI
    this.speed = 0
    this.sprinting = false
    this.stamina = 100
    this.exhausted = false
    this.runPhase = Math.random() * Math.PI * 2

    // action state
    this.kickT = -1
    this.kickDuration = 0.34
    this.tackleT = -1
    this.tackleDuration = 0.58
    this.feintT = -1
    this.feintDir = 1
    this.stumbleT = 0
    this.celebrateT = 0
    this.charging = 0
    this.chaseCooldown = 0
    this.tackleCooldown = 0
    this.tackleWindow = 0
    this.tackleTargetId = -1
    this.tackleResolved = true
    this.actionLock = 0
    this.ai = {
      decisionT: 0.1 + Math.random() * 0.2,
      holdT: 0,
      targetX: 0,
      targetZ: 0,
      jitter: Math.random() * 100,
      sprintT: 0,
      passBias: Math.random(),
      feintCooldown: 1 + Math.random() * 2,
      kickoffDelay: 0,
    }
    this.lastTouch = -1

    const visuals = buildPlayerModel(mats, { team, kit: team, skin, hair, number, name, isGK })
    this.model = visuals.root
    this.visual = visuals
    this.model.position.copy(this.pos)
    scene.add(this.model)
    this.events = []

    // User ring + floating chevron for readability.
    this.marker = new THREE.Group()
    const ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.35, 0.25), transparent: true, opacity: 0.92, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.58, 0.69, 40), ringMat)
    ring.rotation.x = -Math.PI / 2
    ring.position.y = 0.045
    ring.renderOrder = 6
    this.marker.add(ring)
    const chevGeo = new THREE.ConeGeometry(0.18, 0.24, 4, 1)
    chevGeo.rotateX(Math.PI)
    const chev = new THREE.Mesh(chevGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.5, 0.3), toneMapped: true }))
    chev.position.y = 2.22
    chev.rotation.y = Math.PI / 4
    this.marker.add(chev)
    this.markerRing = ring
    this.markerChev = chev
    this.marker.visible = false
    scene.add(this.marker)
  }

  place(x, z, facing = this.facing) {
    this.pos.set(x, 0, z)
    this.vel.set(0, 0, 0)
    this.facing = facing
    this.speed = 0
    this.kickT = -1
    this.tackleT = -1
    this.feintT = -1
    this.stumbleT = 0
    this.celebrateT = 0
    this.charging = 0
    this.tackleWindow = 0
    this.tackleResolved = true
    this.tackleTargetId = -1
    this.actionLock = 0
    this.model.position.set(x, 0, z)
    this.model.rotation.y = facing
  }

  faceDir(x, z, snap = false) {
    if (Math.abs(x) + Math.abs(z) < 1e-5) return
    const target = Math.atan2(x, z)
    if (snap) this.facing = target
    else this.facing = this.facing + angleDelta(this.facing, target) * 0.35
  }

  forward(out = new THREE.Vector3()) {
    return out.set(Math.sin(this.facing), 0, Math.cos(this.facing))
  }

  triggerKick(duration = 0.34) {
    this.kickT = 0
    this.kickDuration = duration
  }

  triggerTackle() {
    this.tackleT = 0
    this.feintT = -1
  }

  triggerFeint(dir) {
    this.feintT = 0
    this.feintDir = dir >= 0 ? 1 : -1
    this.kickT = -1
  }

  triggerStumble(duration = 0.45) {
    this.stumbleT = Math.max(this.stumbleT, duration)
    this.kickT = -1
    this.feintT = -1
  }

  triggerCelebrate(duration = 1.6) {
    this.celebrateT = duration
  }

  get busy() {
    return this.stumbleT > 0 || this.tackleT >= 0
  }

  /** Advance timers and compute the procedural run / action pose. */
  updateVisual(dt, time) {
    if (this.kickT >= 0) {
      this.kickT += dt
      if (this.kickT >= this.kickDuration) this.kickT = -1
    }
    if (this.tackleT >= 0) {
      this.tackleT += dt
      if (this.tackleT >= this.tackleDuration) this.tackleT = -1
    }
    if (this.feintT >= 0) {
      this.feintT += dt
      if (this.feintT >= 0.32) this.feintT = -1
    }
    this.stumbleT = Math.max(0, this.stumbleT - dt)
    this.celebrateT = Math.max(0, this.celebrateT - dt)
    this.tackleCooldown = Math.max(0, this.tackleCooldown - dt)
    if (this.tackleWindow > 0) this.tackleWindow -= dt
    this.ai.feintCooldown = Math.max(0, this.ai.feintCooldown - dt)
    this.chaseCooldown = Math.max(0, this.chaseCooldown - dt)

    const v = this.visual
    const speed = Math.hypot(this.vel.x, this.vel.z)
    this.speed = speed
    this.model.position.set(this.pos.x, 0, this.pos.z)
    this.model.rotation.y = this.facing

    // Shadow blob follows speed: slightly wider and fainter at sprint.
    const sh = clamp(speed / 8.0, 0, 1)
    v.shadow.scale.setScalar(lerp(1.0, 1.22, sh))
    v.shadow.material = v.shadow.material // shared; opacity handled globally

    // --- Reset baseline pose ---
    v.hips.position.set(0, HIP_Y, 0)
    v.hips.rotation.set(0, 0, 0)
    v.torso.position.set(0, 0.045, 0)
    v.torso.rotation.set(0, 0, 0)
    v.head.rotation.set(0, 0, 0)
    for (const a of v.arms) {
      a.shoulder.rotation.set(0, 0, a.side * 0.13)
      a.elbow.rotation.set(-0.32, 0, 0)
    }
    for (const l of v.legs) {
      l.thigh.rotation.set(0, 0, 0)
      l.knee.rotation.set(0, 0, 0)
      l.boot.rotation.set(0, 0, 0)
    }

    const amp = clamp(speed / 6.6, 0, 1.28)
    const isMoving = speed > 0.18
    if (isMoving) this.runPhase += dt * (5.6 + speed * 1.52 + (this.sprinting ? 1.1 : 0))
    const ph = this.runPhase
    const s = Math.sin(ph)
    const c = Math.cos(ph)
    const sprintLean = this.sprinting ? 1.25 : 1.0

    // --- Idle breathing ---
    const breathe = Math.sin(time * 1.9 + this.index * 1.3)
    v.torso.rotation.x += 0.02 + breathe * 0.012
    v.hips.position.y += breathe * 0.004

    if (isMoving) {
      // Legs: positive thigh.x swings the leg backwards, negative drives it forward.
      const leftAmp = 0.78 * amp * sprintLean
      const rightAmp = 0.78 * amp * sprintLean
      v.legs[0].thigh.rotation.x = s * leftAmp
      v.legs[1].thigh.rotation.x = -s * rightAmp
      const bend = (1.05 + (this.sprinting ? 0.25 : 0)) * amp
      v.legs[0].knee.rotation.x = Math.max(0, s + 0.25) * bend + 0.08
      v.legs[1].knee.rotation.x = Math.max(0, -s + 0.25) * bend + 0.08
      // subtle inward knee tracking and foot pitch
      v.legs[0].thigh.rotation.z = -0.03
      v.legs[1].thigh.rotation.z = 0.03
      v.legs[0].boot.rotation.x = -v.legs[0].knee.rotation.x * 0.32 - v.legs[0].thigh.rotation.x * 0.25
      v.legs[1].boot.rotation.x = -v.legs[1].knee.rotation.x * 0.32 - v.legs[1].thigh.rotation.x * 0.25

      // Torso lean + counter rotation and vertical bounce.
      v.torso.rotation.x += 0.05 + 0.15 * amp * sprintLean
      v.torso.rotation.y += -s * 0.13 * amp
      v.torso.rotation.z += c * 0.035 * amp
      v.hips.position.y += Math.abs(c) * 0.038 * amp
      v.hips.rotation.y += s * 0.06 * amp

      // Arms opposite to legs.
      const armAmp = 0.8 * amp
      v.arms[0].shoulder.rotation.x = -s * armAmp
      v.arms[1].shoulder.rotation.x = s * armAmp
      v.arms[0].shoulder.rotation.z = -0.13 - (this.sprinting ? 0.05 : 0)
      v.arms[1].shoulder.rotation.z = 0.13 + (this.sprinting ? 0.05 : 0)
      v.arms[0].elbow.rotation.x = -0.62 - 0.42 * amp - (this.sprinting ? 0.25 : 0) - Math.max(0, -s) * 0.25 * amp
      v.arms[1].elbow.rotation.x = -0.62 - 0.42 * amp - (this.sprinting ? 0.25 : 0) - Math.max(0, s) * 0.25 * amp
      v.head.rotation.x += -0.07 * amp * sprintLean
    } else {
      // Idle arms, tiny weight shifts, glancing around.
      v.arms[0].shoulder.rotation.x = 0.03 + breathe * 0.02
      v.arms[1].shoulder.rotation.x = -0.02 - breathe * 0.02
      v.arms[0].shoulder.rotation.z = -0.16
      v.arms[1].shoulder.rotation.z = 0.16
      v.arms[0].elbow.rotation.x = -0.36
      v.arms[1].elbow.rotation.x = -0.32
      v.legs[0].thigh.rotation.z = -0.055
      v.legs[1].thigh.rotation.z = 0.055
      v.hips.rotation.z = breathe * 0.018
      v.torso.rotation.z = -breathe * 0.018
      v.head.rotation.y = Math.sin(time * 0.45 + this.index * 2.1) * 0.18
    }

    // --- Shot charge pose: coiled, leaning over the ball ---
    if (this.charging > 0.01) {
      const ch = clamp(this.charging, 0, 1)
      v.hips.position.y -= 0.07 * ch
      v.torso.rotation.x += 0.12 * ch
      v.legs[0].thigh.rotation.x += 0.15 * ch
      v.legs[0].knee.rotation.x += 0.28 * ch
      v.arms[0].shoulder.rotation.x -= 0.35 * ch
      v.arms[1].shoulder.rotation.x += 0.25 * ch
    }

    // --- Kick animation (kickT counts up) ---
    if (this.kickT >= 0) {
      const t = clamp(this.kickT / this.kickDuration, 0, 1)
      const wind = smoothstep(0, 0.3, t) * (1 - smoothstep(0.3, 0.5, t))
      const strike = smoothstep(0.22, 0.48, t) * (1 - smoothstep(0.62, 1.0, t))
      const follow = smoothstep(0.45, 0.62, t) * (1 - smoothstep(0.7, 1.0, t))
      // Right kicking leg
      v.legs[1].thigh.rotation.x = lerp(v.legs[1].thigh.rotation.x, 0.95, wind) + -1.38 * strike - 1.1 * follow
      v.legs[1].knee.rotation.x = lerp(v.legs[1].knee.rotation.x, 1.35, wind) * (1 - 0.82 * strike - 0.7 * follow) + 0.16 * strike
      v.legs[0].thigh.rotation.x = lerp(v.legs[0].thigh.rotation.x, -0.22, wind + strike)
      v.legs[0].knee.rotation.x = lerp(v.legs[0].knee.rotation.x, 0.22, wind + strike)
      v.torso.rotation.x += 0.06 * wind + 0.17 * strike - 0.1 * follow
      v.torso.rotation.y += 0.38 * wind - 0.5 * strike - 0.25 * follow
      v.hips.rotation.y += 0.1 * wind - 0.18 * strike
      v.arms[0].shoulder.rotation.x = lerp(v.arms[0].shoulder.rotation.x, -0.55, wind + strike)
      v.arms[0].shoulder.rotation.z = -0.13 - 0.5 * strike
      v.arms[1].shoulder.rotation.x = lerp(v.arms[1].shoulder.rotation.x, 0.6, wind + strike)
      v.arms[1].shoulder.rotation.z = 0.13 + 0.3 * wind
      v.arms[0].elbow.rotation.x = -0.75 - 0.35 * strike
      v.arms[1].elbow.rotation.x = -0.95
    }

    // --- Skill move / feint: sharp body fake and lateral shift ---
    if (this.feintT >= 0) {
      const t = clamp(this.feintT / 0.32, 0, 1)
      const env = Math.sin(t * Math.PI)
      const d = this.feintDir
      v.hips.position.x += d * 0.19 * env
      v.hips.position.y -= 0.055 * env
      v.hips.rotation.z += -d * 0.2 * env
      v.torso.rotation.z += d * 0.28 * env
      v.torso.rotation.x += 0.12 * env
      v.legs[0].thigh.rotation.z += -d * 0.25 * env
      v.legs[1].thigh.rotation.z += -d * 0.12 * env
      v.legs[0].thigh.rotation.x += (d > 0 ? -0.55 : 0.25) * env
      v.legs[1].thigh.rotation.x += (d > 0 ? 0.2 : -0.55) * env
      v.arms[0].shoulder.rotation.z += d * 0.45 * env
      v.arms[1].shoulder.rotation.z += d * 0.55 * env
      v.arms[0].shoulder.rotation.x += -0.4 * env
      v.arms[1].shoulder.rotation.x += 0.4 * env
    }

    // --- Slide tackle / lunge ---
    if (this.tackleT >= 0) {
      const t = clamp(this.tackleT / this.tackleDuration, 0, 1)
      const env = smoothstep(0, 0.18, t) * (1 - smoothstep(0.7, 1.0, t))
      v.hips.position.y -= 0.33 * env
      v.hips.rotation.z += 0.34 * env
      v.hips.rotation.x -= 0.25 * env
      v.torso.rotation.x += -0.52 * env
      v.torso.rotation.z += -0.18 * env
      // lead leg (left) extended, right leg tucked
      v.legs[0].thigh.rotation.x = -1.22 * env + v.legs[0].thigh.rotation.x * (1 - env)
      v.legs[0].knee.rotation.x = 0.12 * env
      v.legs[1].thigh.rotation.x = -0.42 * env
      v.legs[1].knee.rotation.x = 1.45 * env
      v.arms[0].shoulder.rotation.x = -0.9 * env
      v.arms[0].shoulder.rotation.z = -0.7 * env
      v.arms[1].shoulder.rotation.x = 0.55 * env
      v.arms[1].shoulder.rotation.z = 0.95 * env
      v.arms[0].elbow.rotation.x = -0.3
      v.arms[1].elbow.rotation.x = -0.5
    }

    // --- Stumble after a missed tackle or heavy contact ---
    if (this.stumbleT > 0) {
      const env = clamp(this.stumbleT / 0.45, 0, 1)
      const wob = Math.sin(time * 22) * env
      v.torso.rotation.x += 0.32 * env + wob * 0.08
      v.torso.rotation.z += wob * 0.15
      v.arms[0].shoulder.rotation.z -= 0.55 * env
      v.arms[1].shoulder.rotation.z += 0.55 * env
      v.arms[0].shoulder.rotation.x -= 0.3 * env
      v.arms[1].shoulder.rotation.x -= 0.2 * env
      v.hips.position.y -= 0.08 * env
    }

    // --- Goal celebration ---
    if (this.celebrateT > 0) {
      const jump = Math.abs(Math.sin(time * 8.0 + this.index)) * 0.11
      v.hips.position.y += jump
      v.arms[0].shoulder.rotation.x = -2.55 + Math.sin(time * 12) * 0.18
      v.arms[1].shoulder.rotation.x = -2.55 - Math.sin(time * 12) * 0.18
      v.arms[0].shoulder.rotation.z = -0.35
      v.arms[1].shoulder.rotation.z = 0.35
      v.arms[0].elbow.rotation.x = -0.25
      v.arms[1].elbow.rotation.x = -0.25
      v.head.rotation.x -= 0.18
      v.torso.rotation.x -= 0.08
    }

    // Marker follows the player.
    if (this.marker.visible) {
      this.marker.position.set(this.pos.x, 0, this.pos.z)
      const pulse = 1 + Math.sin(time * 4.2) * 0.06
      this.markerRing.scale.setScalar(pulse)
      this.markerRing.material.opacity = 0.72 + Math.sin(time * 4.2) * 0.18
      this.markerChev.position.y = 2.2 + Math.sin(time * 3.1) * 0.06
      this.markerChev.rotation.y = Math.PI / 4 + time * 0.8
    }
    void c
  }
}

function angleDelta(a, b) {
  return ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI
}
