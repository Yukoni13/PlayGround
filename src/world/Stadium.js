import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { PITCH, GOAL, TEAMS } from '../config.js'
import { seededRandom, smoothstep, clamp, lerp } from '../utils/math.js'
import { createGrassField } from './grass.js'
import { createPuddles } from './puddles.js'
import { BeamSystem, createDustMotes } from './beams.js'
import { PlanarReflection } from '../render/PlanarReflection.js'
import { makeCanvas, canvasTexture } from '../render/textures.js'

const UP = new THREE.Vector3(0, 1, 0)

/* ------------------------------------------------------------------ */
/*  Geometry helpers                                                   */
/* ------------------------------------------------------------------ */

class StandBuilder {
  constructor(tile = 3.3) {
    this.pos = []
    this.nrm = []
    this.uv = []
    this.col = []
    this.idx = []
    this.tile = tile
  }

  quad(a, b, c, d, ua, ub, uc, ud, ca, cb, cc, cd) {
    const ab = new THREE.Vector3().subVectors(b, a)
    const ad = new THREE.Vector3().subVectors(d, a)
    const n = new THREE.Vector3().crossVectors(ab, ad).normalize()
    const base = this.pos.length / 3
    for (const p of [a, b, c, d]) this.pos.push(p.x, p.y, p.z)
    for (let i = 0; i < 4; i++) this.nrm.push(n.x, n.y, n.z)
    for (const u of [ua, ub, uc, ud]) this.uv.push(u[0], u[1])
    for (const col of [ca, cb, cc, cd]) this.col.push(col, col, col)
    this.idx.push(base, base + 1, base + 2, base, base + 2, base + 3)
  }

  build() {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3))
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nrm, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2))
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3))
    g.setIndex(this.idx)
    g.computeBoundingSphere()
    return g
  }
}

function makeQuadGeometry(p0, p1, p2, p3, uvScaleX = 1, uvScaleY = 1) {
  const g = new THREE.BufferGeometry()
  const pos = [p0, p1, p2, p3].flatMap((p) => [p.x, p.y, p.z])
  const ab = new THREE.Vector3().subVectors(p1, p0)
  const ad = new THREE.Vector3().subVectors(p3, p0)
  const n = new THREE.Vector3().crossVectors(ab, ad).normalize()
  const nrm = [n.x, n.y, n.z, n.x, n.y, n.z, n.x, n.y, n.z, n.x, n.y, n.z]
  const uv = [0, 0, uvScaleX, 0, uvScaleX, uvScaleY, 0, uvScaleY]
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex([0, 1, 2, 0, 2, 3])
  return g
}

function beamBetween(a, b, thick, depth, material) {
  const len = a.distanceTo(b)
  const geo = new THREE.BoxGeometry(len, thick, depth)
  const mesh = new THREE.Mesh(geo, material)
  mesh.position.copy(a).add(b).multiplyScalar(0.5)
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), new THREE.Vector3().subVectors(b, a).normalize())
  mesh.castShadow = false
  mesh.receiveShadow = false
  return mesh
}

function makeSeatGeometry() {
  const cushion = new THREE.BoxGeometry(0.46, 0.07, 0.42)
  cushion.translate(0, 0.43, 0.03)
  const lip = new THREE.BoxGeometry(0.46, 0.12, 0.05)
  lip.translate(0, 0.38, 0.24)
  const back = new THREE.BoxGeometry(0.46, 0.4, 0.06)
  back.translate(0, 0.68, -0.19)
  return mergeGeometries([cushion, back, lip], false)
}

function makeNetPlane(width, height, wSeg, hSeg, orientation, cell = 0.56) {
  const g = new THREE.PlaneGeometry(width, height, wSeg, hSeg)
  const pos = g.attributes.position
  const uv = g.attributes.uv
  const colors = new Float32Array(pos.count * 3)
  const cellU = width / 4 / cell
  const cellV = height / 4 / cell
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i)
    let y = pos.getY(i)
    let z = pos.getZ(i)
    const u = (x + width / 2) / width
    const v = (y + height / 2) / height
    let col = 0.82
    if (orientation === 'back') {
      // billow outwards, sag slightly at the bottom, and AO into the corners
      z += 0.34 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v) + 0.04 * Math.sin(u * 9.0)
      col = 0.36 + 0.45 * Math.sin(Math.PI * u) * (0.55 + 0.45 * (1 - v)) - 0.12 * (1 - v)
    } else if (orientation === 'left' || orientation === 'right') {
      const side = orientation === 'left' ? -1 : 1
      z += side * 0.12 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v)
      col = 0.95 - 0.52 * u - 0.08 * (1 - v)
    } else if (orientation === 'top') {
      z -= 0.16 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v)
      col = 0.36 + 0.24 * (1 - Math.abs(u - 0.5) * 2.0) * 0.4
    }
    pos.setXYZ(i, x, y, z)
    uv.setXY(i, u * cellU, v * cellV)
    colors[i * 3] = col
    colors[i * 3 + 1] = col
    colors[i * 3 + 2] = col
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  g.computeVertexNormals()
  return g
}

function createBannerTexture(text, sub, bg, fg, accent) {
  const W = 1024
  const H = 256
  const c = makeCanvas(W, H)
  const ctx = c.getContext('2d')
  const grad = ctx.createLinearGradient(0, 0, 0, H)
  grad.addColorStop(0, bg)
  grad.addColorStop(1, '#080d16')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = accent
  ctx.fillRect(0, 0, 26, H)
  ctx.fillRect(W - 26, 0, 26, H)
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.03 + (i % 2) * 0.02})`
    ctx.fillRect(40 + i * 124, 0, 42, H)
  }
  ctx.fillStyle = fg
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '400 176px "Bebas Neue", "Arial Narrow", Impact, sans-serif'
  ctx.fillText(text, W / 2, H / 2 - 12)
  ctx.font = '700 30px "Barlow Condensed", sans-serif'
  ctx.fillStyle = accent
  ctx.fillText(sub, W / 2, H - 34)
  // grime and soft folds
  const rng = seededRandom(text.length * 77 + 3)
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = `rgba(0,0,0,${rng() * 0.14})`
    ctx.fillRect(rng() * W, rng() * H, 40 + rng() * 120, 2 + rng() * 14)
  }
  const fold = ctx.createLinearGradient(0, 0, W, 0)
  for (let i = 0; i < 8; i++) {
    fold.addColorStop(i / 7, i % 2 ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.06)')
  }
  ctx.fillStyle = fold
  ctx.fillRect(0, 0, W, H)
  return canvasTexture(c, { srgb: true, wrap: false })
}

/* ------------------------------------------------------------------ */
/*  Stadium                                                            */
/* ------------------------------------------------------------------ */

export class Stadium {
  constructor(renderer, scene, mats, sky, quality = 'high') {
    this.renderer = renderer
    this.scene = scene
    this.mats = mats
    this.sky = sky
    this.quality = quality
    this.time = 0
    this.group = new THREE.Group()
    this.group.name = 'stadium'
    scene.add(this.group)
    this.scoreboardState = { home: 0, away: 0, clock: '03:00', note: 'COUP D’ENVOI' }
    this.lastScoreboardDraw = 0
    this.grass = null
    this.puddles = null
    this.beams = new BeamSystem()
    this.dust = null
    this.planar = null
    this.lamps = []

    this._setupAtmosphere()
    this._buildGroundAndPitch()
    this._buildLines()
    this._buildGoals()
    this._buildStands()
    this._buildRoofs()
    this._buildAdBoards()
    this._buildDugouts()
    this._buildFloodlights()
    this._buildScoreboard()
    this._buildBackdrop()
    this._setupGrassAndWater()
    this._setupLightShafts()
  }

  /* ------------------------- Atmosphere ------------------------- */

  _setupAtmosphere() {
    const { scene, sky } = this
    scene.background = sky.background
    scene.backgroundIntensity = 1.0
    scene.environment = sky.environment
    scene.environmentIntensity = 0.58
    scene.fog = new THREE.FogExp2(0x7a5568, 0.0036)

    const hemi = new THREE.HemisphereLight(0x9db4e8, 0x3c2c2a, 0.5)
    scene.add(hemi)
    this.hemi = hemi

    const sun = new THREE.DirectionalLight(0xffb066, 2.6)
    sun.position.copy(sky.sunLightDir).multiplyScalar(95)
    sun.target.position.set(0, 0, 0)
    sun.castShadow = true
    const shadowSize = this.quality === 'low' ? 1024 : 2048
    sun.shadow.mapSize.set(shadowSize, shadowSize)
    sun.shadow.camera.left = -49
    sun.shadow.camera.right = 49
    sun.shadow.camera.top = 46
    sun.shadow.camera.bottom = -46
    sun.shadow.camera.near = 25
    sun.shadow.camera.far = 190
    sun.shadow.bias = -0.00035
    sun.shadow.normalBias = 0.045
    sun.shadow.radius = 3.5
    scene.add(sun)
    scene.add(sun.target)
    this.sun = sun

    // Cool sky fill from the opposite side so that shaded kits keep their volume.
    const fill = new THREE.DirectionalLight(0x7ea2e8, 0.4)
    fill.position.set(-35, 28, -30)
    scene.add(fill)
    this.fill = fill
  }

  /* ------------------------- Ground & pitch ------------------------- */

  _buildGroundAndPitch() {
    const { group, mats } = this
    const { halfL, halfW, length, width } = PITCH

    const apronGeo = new THREE.PlaneGeometry(220, 220, 1, 1)
    apronGeo.rotateX(-Math.PI / 2)
    const apronMat = mats.apron.clone()
    apronMat.map = mats.apron.map.clone()
    apronMat.normalMap = mats.apron.normalMap.clone()
    apronMat.roughnessMap = mats.apron.roughnessMap.clone()
    for (const t of [apronMat.map, apronMat.normalMap, apronMat.roughnessMap]) {
      t.repeat.set(46, 46)
      t.needsUpdate = true
    }
    const apron = new THREE.Mesh(apronGeo, apronMat)
    apron.position.y = -0.035
    apron.receiveShadow = true
    apron.name = 'apron'
    group.add(apron)

    // A slightly raised, dark wet running-track apron hugging the pitch.
    const trackGeo = new THREE.PlaneGeometry(length + 8.5, width + 8.5, 1, 1)
    trackGeo.rotateX(-Math.PI / 2)
    const trackMat = mats.apron.clone()
    trackMat.map = mats.apron.map.clone()
    trackMat.normalMap = mats.apron.normalMap.clone()
    trackMat.roughnessMap = mats.apron.roughnessMap.clone()
    for (const t of [trackMat.map, trackMat.normalMap, trackMat.roughnessMap]) {
      t.repeat.set(14, 10)
      t.needsUpdate = true
    }
    const track = new THREE.Mesh(trackGeo, trackMat)
    track.position.y = -0.018
    track.receiveShadow = true
    group.add(track)

    const pitchGeo = new THREE.PlaneGeometry(length, width, 28, 20)
    pitchGeo.rotateX(-Math.PI / 2)
    const pitch = new THREE.Mesh(pitchGeo, mats.pitch)
    pitch.receiveShadow = true
    pitch.name = 'pitch'
    group.add(pitch)
  }

  /* --------------------------- Lines --------------------------- */

  _buildLines() {
    const { group, mats } = this
    const { halfL, halfW, lineW, boxDepth, boxHalfW, sixDepth, sixHalfW, centerR, spotDist } = PITCH
    const y = 0.016

    const lineMat = new THREE.MeshStandardMaterial({
      ...mats.lineBase,
      side: THREE.DoubleSide,
    })
    this.lineMat = lineMat

    const addStrip = (x1, z1, x2, z2, w = lineW, yPos = y) => {
      const dx = x2 - x1
      const dz = z2 - z1
      const len = Math.hypot(dx, dz)
      const g = new THREE.PlaneGeometry(len, w, 1, 1)
      const uv = g.attributes.uv
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (len / 2.3), uv.getY(i) * 0.42 + 0.3)
      g.rotateX(-Math.PI / 2)
      g.rotateY(-Math.atan2(dz, dx))
      const m = new THREE.Mesh(g, lineMat)
      m.position.set((x1 + x2) / 2, yPos, (z1 + z2) / 2)
      m.receiveShadow = true
      group.add(m)
    }

    const addArc = (cx, cz, r, w, thetaStart, thetaLength, yPos = y) => {
      const g = new THREE.RingGeometry(r - w / 2, r + w / 2, Math.max(24, Math.round(thetaLength * 22)), 1, thetaStart, thetaLength)
      const pos = g.attributes.position
      const uv = g.attributes.uv
      for (let i = 0; i < pos.count; i++) {
        const ang = Math.atan2(pos.getY(i), pos.getX(i))
        const rr = (Math.hypot(pos.getX(i), pos.getY(i)) - (r - w / 2)) / w
        uv.setXY(i, (ang / (Math.PI * 2)) * 26 + 10, 0.28 + clamp(rr, 0, 1) * 0.44)
      }
      g.rotateX(-Math.PI / 2)
      const m = new THREE.Mesh(g, lineMat)
      m.position.set(cx, yPos, cz)
      m.receiveShadow = true
      group.add(m)
    }

    // Outer boundary + halfway line
    addStrip(-halfL, -halfW, halfL, -halfW)
    addStrip(-halfL, halfW, halfL, halfW)
    addStrip(-halfL, -halfW, -halfL, halfW)
    addStrip(halfL, -halfW, halfL, halfW)
    addStrip(0, -halfW, 0, halfW)
    addArc(0, 0, centerR, lineW, 0, Math.PI * 2, y + 0.002)

    // Penalty & six-yard boxes + penalty arcs, both ends
    for (const s of [-1, 1]) {
      const gx = s * halfL
      const boxX = s * (halfL - boxDepth)
      const sixX = s * (halfL - sixDepth)
      addStrip(boxX, -boxHalfW, boxX, boxHalfW)
      addStrip(gx, -boxHalfW, boxX, -boxHalfW)
      addStrip(gx, boxHalfW, boxX, boxHalfW)
      addStrip(sixX, -sixHalfW, sixX, sixHalfW)
      addStrip(gx, -sixHalfW, sixX, -sixHalfW)
      addStrip(gx, sixHalfW, sixX, sixHalfW)
      // penalty spot
      const spotX = s * (halfL - spotDist)
      addArc(spotX, 0, 0.17, 0.17, 0, Math.PI * 2, y + 0.002)
      // penalty arc outside the box
      const R = 6.2
      const cosA = (boxDepth - spotDist) / R
      const halfA = Math.acos(clamp(cosA, -1, 1))
      if (s < 0) addArc(spotX, 0, R, lineW, -halfA, halfA * 2, y + 0.001)
      else addArc(spotX, 0, R, lineW, Math.PI - halfA, halfA * 2, y + 0.001)
      // corner arcs
      addArc(s * halfL, -halfW, 1.0, lineW, s > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, Math.PI * 0.5, y + 0.001)
      addArc(s * halfL, halfW, 1.0, lineW, s > 0 ? Math.PI : Math.PI * 1.5, Math.PI * 0.5, y + 0.001)
    }
    // centre spot
    addArc(0, 0, 0.19, 0.19, 0, Math.PI * 2, y + 0.002)

    // Corner flags
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 1.55, 8), mats.rustMat)
        pole.position.set(sx * halfL, 0.775, sz * halfW)
        pole.castShadow = true
        group.add(pole)
        const flagG = new THREE.BufferGeometry()
        flagG.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0.48, -0.14, 0.06, 0, -0.32, 0], 3))
        flagG.setIndex([0, 1, 2])
        flagG.computeVertexNormals()
        const flag = new THREE.Mesh(flagG, mats.flagMats[sx * sz > 0 ? 0 : 1])
        flag.position.set(sx * halfL, 1.5, sz * halfW)
        flag.rotation.y = sx > 0 ? Math.PI * 0.85 : -Math.PI * 0.15
        group.add(flag)
      }
    }
  }

  /* --------------------------- Goals --------------------------- */

  _buildGoals() {
    const { group, mats } = this
    const { halfL } = PITCH
    const { halfW: ghw, height: gh, depth: gd, postR } = GOAL

    for (const side of [-1, 1]) {
      const goal = new THREE.Group()
      goal.position.set(side * halfL, 0, 0)
      if (side < 0) goal.rotation.y = Math.PI

      const postGeo = new THREE.CylinderGeometry(postR, postR, gh, 14, 1)
      for (const z of [-ghw, ghw]) {
        const post = new THREE.Mesh(postGeo, mats.goalFrame)
        post.position.set(0, gh / 2, z)
        post.castShadow = true
        post.receiveShadow = true
        goal.add(post)
        // back stanchion + foot
        const backPost = new THREE.Mesh(new THREE.CylinderGeometry(postR * 0.62, postR * 0.62, gh, 10), mats.goalFrame)
        backPost.position.set(gd, gh / 2, z)
        backPost.castShadow = true
        goal.add(backPost)
        const topBar = new THREE.Mesh(new THREE.CylinderGeometry(postR * 0.58, postR * 0.58, gd, 10), mats.goalFrame)
        topBar.rotation.z = Math.PI / 2
        topBar.position.set(gd / 2, gh, z)
        goal.add(topBar)
        const bottomBar = new THREE.Mesh(new THREE.CylinderGeometry(postR * 0.5, postR * 0.5, gd, 8), mats.goalFrame)
        bottomBar.rotation.z = Math.PI / 2
        bottomBar.position.set(gd / 2, 0.08, z)
        goal.add(bottomBar)
        // angled rear stay
        const stay = beamBetween(new THREE.Vector3(gd * 0.72, gh, z), new THREE.Vector3(gd, 0.08, z), postR * 1.1, postR * 1.1, mats.goalFrame)
        goal.add(stay)
      }
      const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(postR, postR, ghw * 2 + postR * 2, 14, 1), mats.goalFrame)
      crossbar.rotation.x = Math.PI / 2
      crossbar.position.set(0, gh, 0)
      crossbar.castShadow = true
      goal.add(crossbar)

      // Nets: back / roof / two sides. Vertex colours carry the interior AO.
      const back = new THREE.Mesh(makeNetPlane(ghw * 2, gh, 16, 10, 'back'), mats.netMat)
      back.geometry.rotateY(Math.PI / 2)
      back.position.set(gd, gh / 2, 0)
      goal.add(back)
      const roof = new THREE.Mesh(makeNetPlane(ghw * 2, gd, 16, 8, 'top'), mats.netMat)
      roof.geometry.rotateX(-Math.PI / 2)
      roof.position.set(gd / 2, gh, 0)
      goal.add(roof)
      for (const s of [-1, 1]) {
        const sideNet = new THREE.Mesh(makeNetPlane(gd, gh, 10, 10, s < 0 ? 'left' : 'right'), mats.netMat)
        sideNet.position.set(gd / 2, gh / 2, s * ghw)
        sideNet.rotation.y = Math.PI
        goal.add(sideNet)
      }
      // Baked AO pool under the net / along the back of the goal.
      const ao = new THREE.Mesh(new THREE.PlaneGeometry(ghw * 2.5, gd + 0.7), mats.shadowBlob)
      ao.rotation.x = -Math.PI / 2
      ao.position.set(gd * 0.64, 0.026, 0)
      ao.material = mats.shadowBlob.clone()
      ao.material.opacity = 0.62
      ao.renderOrder = 3
      goal.add(ao)

      group.add(goal)
    }
  }

  /* --------------------------- Stands --------------------------- */

  _buildStands() {
    const { group, mats } = this
    const rng = seededRandom(8801)

    const stands = [
      // Side stands (with roofs)
      {
        key: 'north',
        frontCenter: new THREE.Vector3(0, 0, PITCH.halfW + 6.2),
        dir: new THREE.Vector3(0, 0, 1),
        along: new THREE.Vector3(1, 0, 0),
        halfSpan: 41.5,
        rows: 9,
        tread: 1.02,
        rise: 0.70,
        y0: 1.12,
        backHeight: 2.5,
        roofed: true,
        side: 1,
        aisles: [-27.6, -9.4, 9.4, 27.6],
        aisleHalf: 0.72,
      },
      {
        key: 'south',
        frontCenter: new THREE.Vector3(0, 0, -(PITCH.halfW + 6.2)),
        dir: new THREE.Vector3(0, 0, -1),
        along: new THREE.Vector3(1, 0, 0),
        halfSpan: 41.5,
        rows: 9,
        tread: 1.02,
        rise: 0.70,
        y0: 1.12,
        backHeight: 2.5,
        roofed: true,
        side: -1,
        aisles: [-27.6, -9.4, 9.4, 27.6],
        aisleHalf: 0.72,
      },
      // End stands (open to the sky, lower so the low sun rakes across the pitch)
      {
        key: 'east',
        frontCenter: new THREE.Vector3(PITCH.halfL + 6.2, 0, 0),
        dir: new THREE.Vector3(1, 0, 0),
        along: new THREE.Vector3(0, 0, 1),
        halfSpan: 28.6,
        rows: 8,
        tread: 0.96,
        rise: 0.66,
        y0: 0.98,
        backHeight: 1.15,
        roofed: false,
        side: 2,
        aisles: [-15.2, 0.0, 15.2],
        aisleHalf: 0.72,
      },
      {
        key: 'west',
        frontCenter: new THREE.Vector3(-(PITCH.halfL + 6.2), 0, 0),
        dir: new THREE.Vector3(-1, 0, 0),
        along: new THREE.Vector3(0, 0, 1),
        halfSpan: 28.6,
        rows: 8,
        tread: 0.96,
        rise: 0.66,
        y0: 0.98,
        backHeight: 1.15,
        roofed: false,
        side: -2,
        aisles: [-15.2, 0.0, 15.2],
        aisleHalf: 0.72,
      },
    ]
    this.standSpecs = stands

    const seatMatrices = []
    const seatColors = []

    for (const st of stands) {
      const b = new StandBuilder(3.3)
      const { frontCenter, dir, along, halfSpan, rows, tread, rise, y0, backHeight } = st
      const P = (s, t, y) => new THREE.Vector3(
        frontCenter.x + dir.x * s + along.x * t,
        y,
        frontCenter.z + dir.z * s + along.z * t
      )
      const tile = 3.3
      const edgeAt = (t) => {
        // AO towards the outer stand walls, slight darkening at aisle steps.
        const e = smoothstep(0, 2.8, halfSpan - Math.abs(t))
        let c = lerp(0.62, 1.0, e)
        for (const a of st.aisles) {
          const d = Math.abs(t - a)
          if (d < st.aisleHalf) c *= 0.72
          else if (d < st.aisleHalf + 0.8) c *= lerp(0.74, 1.0, smoothstep(st.aisleHalf, st.aisleHalf + 0.8, d))
        }
        return c * (0.92 + 0.1 * Math.abs(Math.sin(t * 0.37 + st.side)))
      }
      const topRowY = y0 + (rows - 1) * rise

      for (let i = 0; i < rows; i++) {
        const sEdge = i * tread
        const sNext = (i + 1) * tread
        const yLow = i === 0 ? 0 : y0 + (i - 1) * rise
        const yTop = y0 + i * rise
        // split along the span in 4 pieces so vertex AO can follow the aisles
        const cuts = [-halfSpan, -halfSpan / 2, 0, halfSpan / 2, halfSpan]
        for (let c = 0; c < cuts.length - 1; c++) {
          const t0 = cuts[c]
          const t1 = cuts[c + 1]
          const e0 = edgeAt(t0)
          const e1 = edgeAt(t1)
          const tMid = (t0 + t1) / 2
          const eMid = edgeAt(tMid)
          // riser (darker foot = contact AO, lighter lip)
          b.quad(
            P(sEdge, t0, yLow), P(sEdge, t1, yLow), P(sEdge, t1, yTop), P(sEdge, t0, yTop),
            [(t0 + halfSpan) / tile, (sEdge + yLow) / tile],
            [(t1 + halfSpan) / tile, (sEdge + yLow) / tile],
            [(t1 + halfSpan) / tile, (sEdge + yTop) / tile],
            [(t0 + halfSpan) / tile, (sEdge + yTop) / tile],
            0.3 * Math.max(e0, 0.72), 0.3 * Math.max(e1, 0.72), 0.78 * eMid, 0.78 * eMid
          )
          // tread
          b.quad(
            P(sEdge, t0, yTop), P(sEdge, t1, yTop), P(sNext, t1, yTop), P(sNext, t0, yTop),
            [(t0 + halfSpan) / tile, (sEdge + yTop) / tile],
            [(t1 + halfSpan) / tile, (sEdge + yTop) / tile],
            [(t1 + halfSpan) / tile, (sNext + yTop) / tile],
            [(t0 + halfSpan) / tile, (sNext + yTop) / tile],
            0.74 * Math.max(e0, 0.72), 0.74 * Math.max(e1, 0.72), 1.0 * eMid, 1.0 * eMid
          )
        }
      }

      const sBack = rows * tread
      const roofBaseY = topRowY + backHeight
      // back wall above the top row
      b.quad(
        P(sBack, -halfSpan, topRowY - 0.3), P(sBack, halfSpan, topRowY - 0.3), P(sBack, halfSpan, roofBaseY), P(sBack, -halfSpan, roofBaseY),
        [0, (sBack + topRowY) / tile], [2 * halfSpan / tile, (sBack + topRowY) / tile],
        [2 * halfSpan / tile, (sBack + roofBaseY) / tile], [0, (sBack + roofBaseY) / tile],
        0.48, 0.48, 0.3, 0.3
      )
      // end walls closing the terrace ends
      for (const tSide of [-halfSpan, halfSpan]) {
        b.quad(
          P(0, tSide, 0), P(sBack, tSide, 0), P(sBack, tSide, roofBaseY), P(0, tSide, roofBaseY),
          [0, 0], [sBack / tile, 0], [sBack / tile, roofBaseY / tile], [0, roofBaseY / tile],
          0.42, 0.58, 0.4, 0.34
        )
      }

      const mesh = new THREE.Mesh(b.build(), mats.concreteMat)
      mesh.receiveShadow = true
      mesh.castShadow = false
      mesh.name = `stand-${st.key}`
      group.add(mesh)

      st.topRowY = topRowY
      st.roofBaseY = roofBaseY
      st.sBack = sBack
      st.P = P

      // Seats (all stands share one instanced mesh).
      const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir.clone().negate())
      const seatGeoMatrix = new THREE.Matrix4()
      const tmp = new THREE.Object3D()
      const color = new THREE.Color()
      const homeTint = st.key === 'east' ? 0.34 : st.key === 'west' ? 0.12 : 0.22
      const awayTint = st.key === 'west' ? 0.34 : st.key === 'east' ? 0.12 : 0.2
      for (let i = 0; i < rows; i++) {
        const y = y0 + i * rise
        const s = (i + 0.54) * tread
        for (let t = -halfSpan + 0.85; t <= halfSpan - 0.85; t += 0.63) {
          const nearAisle = st.aisles.some((a) => Math.abs(t - a) < st.aisleHalf + 0.15)
          if (nearAisle) continue
          // Sparse empty seats / worn rows.
          if (rng() < 0.055) continue
          const p = P(s, t, y)
          tmp.position.copy(p)
          tmp.quaternion.copy(quat)
          tmp.scale.setScalar(0.97 + rng() * 0.06)
          tmp.updateMatrix()
          seatGeoMatrix.copy(tmp.matrix)
          seatMatrices.push(seatGeoMatrix.clone())
          // Mosaic of dark, amber, teal and cream seats, with faded weathering.
          const r = rng()
          const isHome = r < homeTint + rng() * 0.08
          const isAway = !isHome && r < homeTint + awayTint + 0.08
          const isCream = !isHome && !isAway && r < homeTint + awayTint + 0.13
          if (isHome) color.set('#b97d1f')
          else if (isAway) color.set('#128b8a')
          else if (isCream) color.set('#bdb7a8')
          else color.set('#222c40')
          const fade = 0.72 + rng() * 0.36
          color.multiplyScalar(fade)
          // sun-faded / dusty seat tops
          if (rng() < 0.18) color.lerp(new THREE.Color('#8d8c88'), 0.22)
          seatColors.push(color.clone())
        }
      }
    }

    const seatGeo = makeSeatGeometry()
    const seatMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.56,
      metalness: 0.12,
      envMapIntensity: 0.8,
      normalMap: mats.textures.concrete.normalMap,
      normalScale: new THREE.Vector2(0.18, 0.18),
    })
    const seats = new THREE.InstancedMesh(seatGeo, seatMat, seatMatrices.length)
    seats.name = 'stadium-seats'
    for (let i = 0; i < seatMatrices.length; i++) {
      seats.setMatrixAt(i, seatMatrices[i])
      seats.setColorAt(i, seatColors[i])
    }
    seats.instanceMatrix.needsUpdate = true
    if (seats.instanceColor) seats.instanceColor.needsUpdate = true
    seats.receiveShadow = true
    seats.castShadow = false
    seats.frustumCulled = false
    group.add(seats)

    // Banners hanging from the roof fronts of both side stands.
    const bannerDefs = [
      { text: 'ALLEZ L’AMBRE', sub: 'FIERTÉ DE L’OUEST · DEPUIS 1924', bg: '#9a5b09', fg: '#fff3da', accent: '#ffc24a', x: -19, z: 28.15, ry: Math.PI, side: 1 },
      { text: 'MARÉE UN JOUR', sub: 'LE RESSAC NE S’ARRÊTE JAMAIS', bg: '#0b5259', fg: '#f6f2e7', accent: '#23d4cf', x: 19, z: 28.15, ry: Math.PI, side: 1 },
      { text: 'NUIT DE DERBY', sub: 'STADE MUNICIPAL · 18:42', bg: '#141b2e', fg: '#f4e7cd', accent: '#f5a623', x: -19, z: -28.15, ry: 0, side: -1 },
      { text: 'TOUS ENSEMBLE', sub: 'RAFALE 360 · FOOTBALL DU SOIR', bg: '#222b3e', fg: '#f5eedf', accent: '#1fc2bf', x: 19, z: -28.15, ry: 0, side: -1 },
    ]
    for (const def of bannerDefs) {
      const tex = createBannerTexture(def.text, def.sub, def.bg, def.fg, def.accent)
      tex.anisotropy = mats.aniso
      const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.82, metalness: 0.0, side: THREE.DoubleSide, envMapIntensity: 0.6 })
      const banner = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.15, 12, 2), mat)
      const pos = banner.geometry.attributes.position
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i)
        const y = pos.getY(i)
        pos.setZ(i, Math.sin(x * 1.35 + def.side) * 0.09 + Math.cos(y * 5.0) * 0.03)
      }
      banner.geometry.computeVertexNormals()
      banner.position.set(def.x, 8.86, def.z)
      banner.rotation.y = def.ry
      group.add(banner)
    }
  }

  /* ---------------------------- Roofs ---------------------------- */

  _buildRoofs() {
    const { group, mats } = this
    const bayCenters = [-30, -15, 0, 15, 30]
    const bayWidth = 11.4
    const roofFrontS = -1.75
    const roofBackS = 10.55
    const roofFrontY = 9.32
    const roofBackY = 10.42
    const roofMat = mats.roofMetal

    for (const st of this.standSpecs) {
      if (!st.roofed) continue
      const { frontCenter, dir, P, sBack, roofBaseY } = st
      const roofP = (s, t, y) => new THREE.Vector3(
        frontCenter.x + dir.x * s + t,
        y,
        frontCenter.z + dir.z * s
      )
      for (const cx of bayCenters) {
        const p0 = roofP(roofFrontS, cx - bayWidth / 2, roofFrontY)
        const p1 = roofP(roofFrontS, cx + bayWidth / 2, roofFrontY)
        const p2 = roofP(roofBackS, cx + bayWidth / 2, roofBackY)
        const p3 = roofP(roofBackS, cx - bayWidth / 2, roofBackY)
        const roof = new THREE.Mesh(makeQuadGeometry(p0, p1, p2, p3, 3.4, 4.0), roofMat)
        roof.name = 'roof-bay'
        group.add(roof)

        // Purlins under the corrugated sheet.
        for (const tx of [-bayWidth / 2 + 0.25, 0, bayWidth / 2 - 0.25]) {
          const a = roofP(roofFrontS - 0.1, cx + tx, roofFrontY - 0.13)
          const b = roofP(roofBackS + 0.1, cx + tx, roofBackY - 0.13)
          group.add(beamBetween(a, b, 0.12, 0.16, mats.rustMat))
        }
        // Rafters along the front and back edge + rust fascia.
        const fa = roofP(roofFrontS, cx - bayWidth / 2, roofFrontY - 0.16)
        const fb = roofP(roofFrontS, cx + bayWidth / 2, roofFrontY - 0.16)
        group.add(beamBetween(fa, fb, 0.2, 0.26, mats.rustMat))
        const ba = roofP(roofBackS, cx - bayWidth / 2, roofBackY - 0.16)
        const bb = roofP(roofBackS, cx + bayWidth / 2, roofBackY - 0.16)
        group.add(beamBetween(ba, bb, 0.2, 0.26, mats.rustMat))
        // Vertical back hangers dropping to the back wall.
        for (const tx of [-bayWidth / 2 + 0.25, bayWidth / 2 - 0.25]) {
          const bot = roofP(sBack - 0.2, cx + tx, roofBaseY - 0.1)
          const top = roofP(roofBackS - 0.2, cx + tx, roofBackY - 0.2)
          group.add(beamBetween(bot, top, 0.17, 0.2, mats.rustMat))
        }
      }
      // Front gutter / fascia across the full width, broken by nothing (reads as one long edge).
      const ga = roofP(roofFrontS - 0.04, -41.5, roofFrontY - 0.05)
      const gb = roofP(roofFrontS - 0.04, 41.5, roofFrontY - 0.05)
      group.add(beamBetween(ga, gb, 0.26, 0.34, mats.rustMat))
    }
  }

  /* ------------------------- Advertising ------------------------- */

  _buildAdBoards() {
    const { group, mats } = this
    const { halfL, halfW } = PITCH
    const boards = []
    const addBoard = (x, z, ry, variant, w = 4.05, h = 0.92) => {
      const mat = mats.adBoards[variant % mats.adBoards.length]
      const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat)
      face.position.set(x, 0.62, z)
      face.rotation.y = ry
      group.add(face)
      const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, h + 0.08, 0.09), mats.bench.darkMetal)
      back.position.set(x - Math.sin(ry) * 0.055, 0.62, z - Math.cos(ry) * 0.055)
      back.rotation.y = ry
      back.castShadow = false
      group.add(back)
      // little foot brackets
      for (const off of [-w / 2 + 0.35, w / 2 - 0.35]) {
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.2, 0.44), mats.bench.darkMetal)
        foot.position.set(x + Math.cos(ry) * off, 0.1, z - Math.sin(ry) * off)
        foot.rotation.y = ry
        group.add(foot)
      }
    }
    // Touchline boards at z = ±26.2, facing the pitch.
    for (const sz of [-1, 1]) {
      let variant = sz > 0 ? 0 : 2
      for (let x = -31.5; x <= 31.51; x += 4.3) {
        addBoard(x, sz * (halfW + 2.35), sz > 0 ? Math.PI : 0, variant++)
      }
    }
    // Goal-line boards behind each goal, facing the pitch.
    for (const sx of [-1, 1]) {
      let variant = sx > 0 ? 1 : 3
      for (let z = -10.5; z <= 10.51; z += 4.3) {
        addBoard(sx * (halfL + 4.45), z, sx > 0 ? -Math.PI / 2 : Math.PI / 2, variant++, 4.0, 0.92)
      }
    }
    // Soft AO strip where boards meet the wet apron.
    const aoMat = mats.shadowBlob.clone()
    aoMat.opacity = 0.4
    for (const sz of [-1, 1]) {
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(66, 1.8), aoMat)
      strip.rotation.x = -Math.PI / 2
      strip.position.set(0, 0.021, sz * (halfW + 2.15))
      strip.renderOrder = 3
      group.add(strip)
    }
    void boards
  }

  /* --------------------------- Dugouts --------------------------- */

  _buildDugouts() {
    const { group, mats } = this
    const { halfW } = PITCH
    const { bench } = mats
    const shadowMat = mats.shadowBlob.clone()

    for (const sz of [-1, 1]) {
      const du = new THREE.Group()
      du.position.set(-2.0, 0, sz * (halfW + 4.15))
      du.rotation.y = sz > 0 ? Math.PI : 0
      // Local +Z points towards the pitch after rotation.
      const baseY = 0.1
      const floor = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.12, 2.5), mats.concretePlain)
      floor.position.y = 0.06
      floor.receiveShadow = true
      du.add(floor)
      // Dark AO pool under the whole shelter and under each bench.
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(11.2, 3.2), shadowMat)
      pool.material = shadowMat.clone()
      pool.material.opacity = 0.55
      pool.rotation.x = -Math.PI / 2
      pool.position.set(0, 0.132, 0.08)
      du.add(pool)
      // Bench plinth + seats
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.34, 0.72), bench.rubber)
      plinth.position.set(0, 0.34, 0.42)
      du.add(plinth)
      const seatMat = bench.seat
      for (let i = 0; i < 7; i++) {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.08, 0.56), seatMat)
        seat.position.set(-3.96 + i * 1.32, 0.55, 0.4)
        seat.castShadow = true
        seat.receiveShadow = true
        du.add(seat)
        const back = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.56, 0.07), seatMat)
        back.position.set(-3.96 + i * 1.32, 0.85, 0.68)
        back.castShadow = true
        du.add(back)
      }
      // Under-bench shadow strip (ambient occlusion deeper than the main pool).
      const under = new THREE.Mesh(new THREE.PlaneGeometry(9.3, 1.0), mats.shadowBlob.clone())
      under.material.opacity = 0.82
      under.rotation.x = -Math.PI / 2
      under.position.set(0, 0.136, 0.44)
      du.add(under)
      // Frame posts + roof + glass rear wall.
      const frame = bench.darkMetal
      const roof = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.13, 2.75), frame)
      roof.position.set(0, 2.46, -0.02)
      roof.rotation.x = -0.055
      roof.castShadow = true
      du.add(roof)
      const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(10.64, 0.06, 0.1), mats.rustMat)
      roofTrim.position.set(0, 2.42, 1.34)
      du.add(roofTrim)
      for (const px of [-5.15, -1.72, 1.72, 5.15]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.42, 0.11), frame)
        post.position.set(px, 1.26, -1.2)
        post.castShadow = true
        du.add(post)
      }
      for (const px of [-5.15, 5.15]) {
        const frontPost = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.4, 0.11), frame)
        frontPost.position.set(px, 1.25, 1.1)
        frontPost.castShadow = true
        du.add(frontPost)
      }
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(10.0, 1.92, 8, 2), mats.glass)
      glass.position.set(0, 1.42, -1.2)
      glass.renderOrder = 5
      du.add(glass)
      // Low glass side panels
      for (const sx of [-5.15, 5.15]) {
        const sideGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.35), mats.glass)
        sideGlass.position.set(sx, 1.3, -0.1)
        sideGlass.rotation.y = Math.PI / 2
        sideGlass.renderOrder = 5
        du.add(sideGlass)
      }
      // Cooler + water bottles, tiny details that sell the dugout.
      const cooler = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.42, 0.48), new THREE.MeshStandardMaterial({ color: 0xe7e2d4, roughness: 0.45, metalness: 0.1 }))
      cooler.position.set(4.2, 0.32, -0.82)
      cooler.castShadow = true
      du.add(cooler)
      group.add(du)
      du.updateMatrixWorld(true)
      void baseY
      void UP
    }
  }

  /* ------------------------- Floodlights ------------------------- */

  _buildFloodlights() {
    const { group, mats } = this
    const lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(6.5, 5.6, 4.1) })
    this.lampMat = lampMat
    const housingMat = mats.bench.darkMetal
    const corners = [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ]
    const mastPositions = corners.map(([sx, sz]) => new THREE.Vector3(sx * 44.5, 0, sz * 33.2))
    this.mastPositions = mastPositions

    corners.forEach(([sx, sz], idx) => {
      const pos = mastPositions[idx]
      // Mast: a tapered lattice-look column (3 slim rust tubes + cross braces).
      const mast = new THREE.Group()
      mast.position.copy(pos)
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2
        const column = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 20, 8), mats.rustMat)
        column.position.set(Math.cos(a) * 0.34, 10, Math.sin(a) * 0.34)
        column.castShadow = true
        mast.add(column)
      }
      for (let y = 0.8; y < 19.5; y += 1.55) {
        const a = new THREE.Vector3(pos.x * 0, y, 0)
        void a
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.035, 5, 10), mats.rustMat)
        ring.rotation.x = Math.PI / 2
        ring.position.y = y
        mast.add(ring)
      }
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.55, 1.5), mats.concretePlain)
      base.position.y = 0.27
      base.receiveShadow = true
      mast.add(base)
      group.add(mast)

      // Lamp bank at the top, aimed at the opposite half of the pitch.
      const bankPos = new THREE.Vector3(pos.x, 19.4, pos.z)
      const aim = new THREE.Vector3(-sx * 8, 0, -sz * 3)
      const bank = new THREE.Group()
      bank.position.copy(bankPos)
      bank.lookAt(aim)
      // in bank local space +Z points at aim, +Y approximately up
      const frame = new THREE.Mesh(new THREE.BoxGeometry(4.9, 2.45, 0.36), housingMat)
      frame.position.z = -0.2
      frame.castShadow = true
      bank.add(frame)
      const lampGeo = new THREE.BoxGeometry(0.62, 0.46, 0.12)
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 6; c++) {
          const lamp = new THREE.Mesh(lampGeo, lampMat)
          lamp.position.set(-2.02 + c * 0.808, -0.78 + r * 0.78, 0.05)
          bank.add(lamp)
          // individual reflector hood
          const hood = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.56, 0.06), housingMat)
          hood.position.set(-2.02 + c * 0.808, -0.78 + r * 0.78 + 0.29, 0.02)
          bank.add(hood)
        }
      }
      // Halo sprite (bloom will add the rest)
      const haloMat = new THREE.SpriteMaterial({
        map: mats.textures.glowMap,
        color: new THREE.Color(1.0, 0.82, 0.58),
        transparent: true,
        opacity: 0.7,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: true,
      })
      const halo = new THREE.Sprite(haloMat)
      halo.scale.set(10.5, 8.0, 1)
      halo.position.z = 0.7
      bank.add(halo)
      group.add(bank)

      // Real spot light contribution from every mast.
      const spot = new THREE.SpotLight(0xffdcb0, 1050, 85, 0.58, 0.78, 1.55)
      spot.position.copy(bankPos)
      spot.target.position.copy(aim)
      group.add(spot)
      group.add(spot.target)
      this.lamps.push(spot)
    })
  }

  /* -------------------------- Scoreboard -------------------------- */

  _buildScoreboard() {
    const { group, mats } = this
    const W = 1024
    const H = 416
    this.screenCanvas = makeCanvas(W, H)
    this.screenCtx = this.screenCanvas.getContext('2d')
    this.screenTexture = canvasTexture(this.screenCanvas, { srgb: true, wrap: false })
    this.screenTexture.anisotropy = mats.aniso
    const screenMat = new THREE.MeshBasicMaterial({
      map: this.screenTexture,
      color: new THREE.Color(1.75, 1.72, 1.65),
      toneMapped: true,
    })
    // The scoreboard hangs above the east stand (home attacking end), facing the pitch.
    const x = PITCH.halfL + 5.6
    const y = 10.15
    const board = new THREE.Group()
    board.position.set(x, y, 0)
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 4.65), screenMat)
    screen.rotation.y = -Math.PI / 2
    screen.position.x = -0.23
    board.add(screen)
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.46, 5.15, 12.0), mats.bench.darkMetal)
    board.add(housing)
    // support columns down to the back of the end stand
    for (const z of [-4.5, 4.5]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.34, 8.2, 0.34), mats.rustMat)
      col.position.set(0.25, -6.2, z)
      col.castShadow = true
      board.add(col)
    }
    // rust trim
    const trimTop = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.16, 12.15), mats.rustMat)
    trimTop.position.set(-0.02, 2.6, 0)
    board.add(trimTop)
    const trimBottom = trimTop.clone()
    trimBottom.position.y = -2.6
    board.add(trimBottom)
    group.add(board)
    this.screenMesh = board
    this._drawScoreboard(true)
  }

  _drawScoreboard() {
    const ctx = this.screenCtx
    const W = this.screenCanvas.width
    const H = this.screenCanvas.height
    const s = this.scoreboardState
    // deep navy background with subtle scan patterns
    const grad = ctx.createLinearGradient(0, 0, W, H)
    grad.addColorStop(0, '#091120')
    grad.addColorStop(0.55, '#101c30')
    grad.addColorStop(1, '#070c16')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = 'rgba(255,255,255,0.028)'
    for (let i = 0; i < H; i += 8) ctx.fillRect(0, i, W, 3)
    // top marquee bar
    ctx.fillStyle = '#f5a623'
    ctx.fillRect(0, 0, W, 46)
    ctx.fillStyle = '#0b1220'
    ctx.font = '400 36px "Bebas Neue", "Arial Narrow", sans-serif'
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'left'
    ctx.fillText('STADE MUNICIPAL · DERBY DU SOIR', 28, 25)
    ctx.textAlign = 'right'
    ctx.fillText('RAFALE 360', W - 28, 25)

    // Team blocks
    const drawTeam = (name, color, x, align) => {
      ctx.textAlign = align
      ctx.fillStyle = color
      ctx.font = '400 96px "Bebas Neue", "Arial Narrow", sans-serif'
      ctx.fillText(name, x, 176)
    }
    drawTeam(TEAMS[0].name, '#ffc257', 318, 'right')
    drawTeam(TEAMS[1].name, '#5ae0db', W - 318, 'left')
    ctx.fillStyle = 'rgba(255,255,255,0.14)'
    ctx.fillRect(330, 112, 2, 170)
    ctx.fillRect(W - 330, 112, 2, 170)

    // scores
    ctx.textAlign = 'center'
    ctx.fillStyle = '#fff5e0'
    ctx.font = '400 196px "Bebas Neue", "Arial Narrow", Impact, sans-serif'
    ctx.fillText(String(s.home), 418, 202)
    ctx.fillText(String(s.away), W - 418, 202)

    // clock capsule
    ctx.fillStyle = '#f4ead5'
    ctx.beginPath()
    ctx.roundRect(W / 2 - 128, 72, 256, 92, 14)
    ctx.fill()
    ctx.fillStyle = '#0b1322'
    ctx.font = '400 78px "Bebas Neue", "Arial Narrow", sans-serif'
    ctx.fillText(s.clock, W / 2, 120)
    ctx.fillStyle = '#f5a623'
    ctx.font = '700 24px "Barlow Condensed", sans-serif'
    ctx.fillText('MI-TEMPS UNIQUE', W / 2, 200)

    // Bottom ticker
    ctx.fillStyle = 'rgba(255,255,255,0.08)'
    ctx.fillRect(40, 314, W - 80, 2)
    ctx.fillStyle = '#f6e8cf'
    ctx.font = '400 52px "Bebas Neue", "Arial Narrow", sans-serif'
    ctx.fillText(s.note, W / 2, 362)
    // corner accent lines
    ctx.fillStyle = '#f5a623'
    ctx.fillRect(0, H - 18, 300, 6)
    ctx.fillStyle = '#1cc1be'
    ctx.fillRect(W - 300, H - 18, 300, 6)
    this.screenTexture.needsUpdate = true
  }

  setScoreboard(state) {
    let changed = false
    for (const k of Object.keys(state)) {
      if (this.scoreboardState[k] !== state[k]) {
        this.scoreboardState[k] = state[k]
        changed = true
      }
    }
    if (changed) this._drawScoreboard()
  }

  /* --------------------------- Backdrop --------------------------- */

  _buildBackdrop() {
    const { group } = this
    const rng = seededRandom(4477)
    // Distant city blocks silhouetted against the sunset.
    const count = 46
    const boxGeo = new THREE.BoxGeometry(1, 1, 1)
    const mat = new THREE.MeshStandardMaterial({
      color: 0x1d2538,
      roughness: 0.88,
      metalness: 0.05,
      envMapIntensity: 0.45,
      emissive: new THREE.Color('#111a2e'),
      emissiveIntensity: 0.3,
    })
    const city = new THREE.InstancedMesh(boxGeo, mat, count)
    const dummy = new THREE.Object3D()
    const color = new THREE.Color()
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + rng() * 0.12
      const rx = 72 + rng() * 35
      const rz = 58 + rng() * 30
      const x = Math.cos(ang) * rx
      const z = Math.sin(ang) * rz
      const w = 5 + rng() * 8
      const d = 5 + rng() * 8
      const h = 7 + rng() * 19 + (Math.sin(ang) > 0.3 ? 4 : 0)
      dummy.position.set(x, h / 2 - 0.5, z)
      dummy.rotation.set(0, rng() * 0.6, 0)
      dummy.scale.set(w, h, d)
      dummy.updateMatrix()
      city.setMatrixAt(i, dummy.matrix)
      const v = 0.6 + rng() * 0.6
      color.setRGB(0.07 * v, 0.1 * v, 0.17 * v)
      city.setColorAt(i, color)
    }
    city.instanceMatrix.needsUpdate = true
    if (city.instanceColor) city.instanceColor.needsUpdate = true
    city.name = 'city-silhouette'
    group.add(city)

    // Tiny warm window lights on some blocks for depth.
    const winGeo = new THREE.BufferGeometry()
    const pts = []
    for (let i = 0; i < 260; i++) {
      const ang = rng() * Math.PI * 2
      const rx = 74 + rng() * 28
      const rz = 60 + rng() * 24
      const x = Math.cos(ang) * rx
      const z = Math.sin(ang) * rz
      const y = 3 + rng() * 16
      pts.push(x, y, z)
    }
    winGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    const winMat = new THREE.PointsMaterial({
      color: new THREE.Color(1.0, 0.62, 0.28).multiplyScalar(1.5),
      size: 0.45,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const windows = new THREE.Points(winGeo, winMat)
    windows.frustumCulled = false
    group.add(windows)

    // Dark tree line hugging the outside of the stadium.
    const treeGeo = new THREE.ConeGeometry(1, 1, 7)
    treeGeo.translate(0, 0.5, 0)
    const treeMat = new THREE.MeshStandardMaterial({ color: 0x0f1f1d, roughness: 0.95, metalness: 0.0, envMapIntensity: 0.3 })
    const treeCount = 38
    const trees = new THREE.InstancedMesh(treeGeo, treeMat, treeCount)
    for (let i = 0; i < treeCount; i++) {
      const ang = (i / treeCount) * Math.PI * 2 + rng() * 0.2
      const x = Math.cos(ang) * (57 + rng() * 8)
      const z = Math.sin(ang) * (47 + rng() * 7)
      const h = 4.5 + rng() * 4.5
      dummy.position.set(x, 0, z)
      dummy.rotation.set(0, rng() * 6, 0)
      dummy.scale.set(h * 0.3, h, h * 0.3)
      dummy.updateMatrix()
      trees.setMatrixAt(i, dummy.matrix)
    }
    trees.instanceMatrix.needsUpdate = true
    group.add(trees)
  }

  /* ----------------------- Grass & water ----------------------- */

  _setupGrassAndWater() {
    const { group, mats, sky, scene, renderer, quality } = this
    const counts = { high: 30000, medium: 19000, low: 11000 }
    const grassCount = counts[quality] ?? counts.high
    this.grass = createGrassField(sky, {
      count: grassCount,
      fogColor: scene.fog.color.getHexString(),
      fogDensity: scene.fog.density,
    })
    this.grass.uniforms.uFogColor.value.copy(scene.fog.color)
    group.add(this.grass.mesh)

    this.puddles = createPuddles(sky)
    group.add(this.puddles.mesh)

    this.dust = createDustMotes(sky, { count: quality === 'low' ? 300 : 520 })
    group.add(this.dust.points)

    this.planar = new PlanarReflection(renderer, {
      height: 0.033,
      resolutionScale: quality === 'high' ? 0.58 : quality === 'medium' ? 0.45 : 0.36,
      maxWidth: quality === 'low' ? 640 : 1024,
      hidden: [this.puddles.mesh, quality === 'low' ? this.grass.mesh : null],
    })
    this.puddles.material.uniforms.tReflection.value = this.planar.target.texture
    this.puddles.material.uniforms.uTextureMatrix.value = this.planar.textureMatrix
  }

  /* ------------------------ Light shafts ------------------------ */

  _setupLightShafts() {
    const { beams, mats } = this
    const sunDir = this.sky.sunLightDir.clone().normalize()

    // Dusk shafts filtering through the open bays of the north roof (sun side).
    const gapX = [22.5, 7.5]
    gapX.forEach((gx, i) => {
      const end = new THREE.Vector3(gx - 31.0, 0.12, 30.6 - 10.7 - i * 2.0)
      const start = end.clone().addScaledVector(sunDir, 31.0)
      // keep sources centred in the roof openings
      start.x = gx
      beams.add({
        start,
        end,
        startWidth: 2.1,
        endWidth: 5.8 + i * 0.8,
        color: '#ffb56b',
        intensity: 0.115 - i * 0.018,
        seed: 3.7 + i * 5.9,
        fadeIn: 0.08,
        fadeOut: 0.86,
        streak: 0.85,
        roll: 66,
        planes: 2,
      })
    })

    // Volumetric cones from each floodlight mast to the opposite half.
    this.mastPositions.forEach((pos, i) => {
      const sx = Math.sign(pos.x)
      const sz = Math.sign(pos.z)
      const start = new THREE.Vector3(pos.x - sx * 0.6, 19.3, pos.z - sz * 0.6)
      const end = new THREE.Vector3(-sx * 9.5, 0.15, -sz * 5.0)
      beams.add({
        start,
        end,
        startWidth: 2.6,
        endWidth: 8.0,
        color: '#ffe0b6',
        intensity: this.quality === 'low' ? 0.085 : 0.115,
        seed: 11.3 + i * 4.7,
        fadeIn: 0.05,
        fadeOut: 0.93,
        streak: 0.35,
        roll: 68,
        planes: 2,
      })
    })
    this.beamsGroup = this.beams.group
    this.scene.add(this.beamsGroup)
    void mats
  }

  /* --------------------------- Runtime --------------------------- */

  resize(width, height) {
    this.planar?.setSize(width, height)
  }

  update(dt, time, camera) {
    this.time = time
    this.grass.update(time)
    this.dust.update(time)
    this.puddles.material.uniforms.uTime.value = time
    this.beams.update(camera, time)

    if (this.planar) {
      this.planar.update(this.scene, camera)
      this.puddles.material.uniforms.tReflection.value = this.planar.target.texture
      this.puddles.material.uniforms.uTextureMatrix.value = this.planar.textureMatrix
    }
    // gentle floodlight flicker
    const flick = 1 + Math.sin(time * 1.7) * 0.015 + Math.sin(time * 7.3 + 1.1) * 0.006
    this.lamps.forEach((l, i) => {
      l.intensity = (i % 2 ? 1010 : 1080) * flick
    })
  }
}
