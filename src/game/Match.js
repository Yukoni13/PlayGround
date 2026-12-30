import * as THREE from 'three'
import {
  PITCH,
  GOAL,
  TEAMS,
  FORMATIONS,
  ROSTER,
  DIFFICULTY,
  MATCH_DURATION,
  USER_START,
} from '../config.js'
import {
  clamp,
  damp,
  dampAngle,
  angleDiff,
  lerp,
  smoothstep,
  gaussian,
  seededRandom,
  formatClock,
  TAU,
} from '../utils/math.js'
import { Ball, BALL_RADIUS } from '../entities/Ball.js'
import { Player } from '../entities/Player.js'

const GRAVITY = 16.5
const { halfL, halfW } = PITCH
const PICKUP_RADIUS = 0.98
const GK_PICKUP_RADIUS = 1.28
const BALL_REST = 0.34

const tmpA = new THREE.Vector3()
const tmpB = new THREE.Vector3()

function makeStats() {
  return {
    possession: [0, 0],
    shots: [0, 0],
    onTarget: [0, 0],
    passes: [0, 0],
    passesCompleted: [0, 0],
    tackles: [0, 0],
    saves: [0, 0],
  }
}

export class Match {
  constructor({ scene, mats, effects, stadium, cameraRig, input, settings = {}, audio = null }) {
    this.scene = scene
    this.mats = mats
    this.effects = effects
    this.stadium = stadium
    this.cameraRig = cameraRig
    this.input = input
    this.audio = audio

    this.settings = { mode: 5, difficulty: 'normal', autoCam: true, ...settings }
    this.mode = this.settings.mode === 3 ? 3 : 5
    this.rand = seededRandom(20260430)

    this.players = []
    this.teamPlayers = [[], []]
    this.user = null
    this.gk = [null, null]
    this.ball = new Ball(scene, mats)

    this.state = 'menu'
    this.time = 0 // real-time accumulator
    this.simTime = 0 // simulation time (affected by slow motion, stops when paused)
    this.timeScale = 1
    this.slowmoT = 0
    this.freezeT = 0
    this.timeLeft = MATCH_DURATION
    this.score = [0, 0]
    this.stats = makeStats()
    this.onEvent = null

    this.chaser = [null, null]
    this.presser = [null, null]
    this.pressBoost = [0, 0]
    this._lastKick = { playerId: -1, time: -10 }
    this._shot = null
    this._pendingPass = null
    this._passPreview = null
    this._lastTouch = { team: 0, playerId: -1 }

    this.cooldowns = { feint: 0 }
    this.charge = {
      shootActive: false,
      shoot: 0,
      passActive: false,
      pass: 0,
      autoRelease: 0,
    }

    this.goalT = 0
    this.goalInfo = null
    this.kickoffTeam = 0
    this._scoreboardT = 0
    this._lastScore = [-1, -1]
    this._lastClockText = ''

    this._buildTeams(this.mode)
    this._createAimIndicator()
    this._placeKickoff(0, true)
  }

  /* ====================================================================== */
  /*  Setup                                                                 */
  /* ====================================================================== */

  get diff() {
    return DIFFICULTY[this.settings.difficulty] || DIFFICULTY.normal
  }

  setMode(mode) {
    const next = mode === 3 ? 3 : 5
    if (next === this.mode) return
    this.mode = next
    this.settings.mode = next
    this._buildTeams(next)
    this._placeKickoff(0, true)
    this.state = 'menu'
    this._emit('mode', { mode: next })
  }

  setDifficulty(key) {
    if (!DIFFICULTY[key]) return
    this.settings.difficulty = key
  }

  _buildTeams(mode) {
    for (const p of this.players) {
      p.model.traverse((o) => o.geometry?.dispose?.())
      p.marker.traverse((o) => {
        o.geometry?.dispose?.()
        o.material?.dispose?.()
      })
      p.model.removeFromParent()
      p.marker.removeFromParent()
    }
    this.players = []
    this.teamPlayers = [[], []]
    this.gk = [null, null]

    const formation = FORMATIONS[mode]
    const rosterMap = mode === 5 ? [0, 1, 2, 3, 4] : [0, 1, 4]
    let id = 0
    for (const team of [0, 1]) {
      formation.order.forEach((role, slot) => {
        const data = ROSTER[team][rosterMap[slot]]
        const isGK = role === 'GK'
        const isUser = team === 0 && data.user === true
        const player = new Player({
          team,
          role,
          index: slot,
          name: data.name,
          number: data.number,
          skin: data.skin,
          hair: data.hair,
          isGK,
          isUser,
          mats: this.mats,
          scene: this.scene,
        })
        player.id = id++
        player.role = role
        player.slot = slot
        player.attackDir = team === 0 ? 1 : -1
        player.isUser = isUser
        const spot = formation.spots[role]
        player.baseX = team === 0 ? spot.x : -spot.x
        player.baseZ = team === 0 ? spot.z : -spot.z
        // extra simulation fields
        player.slideVx = 0
        player.slideVz = 0
        player.feintCd = 0
        player._fxT = this.rand() * 0.2
        player._breathT = this.rand() * 0.4
        player.ai.targetX = player.baseX
        player.ai.targetZ = player.baseZ
        player.ai.tackleDelay = 0
        player.ai.thinkT = this.rand() * 0.2
        player.marker.visible = false
        this.players.push(player)
        this.teamPlayers[team].push(player)
        if (isGK) this.gk[team] = player
      })
    }
    this.user = this.teamPlayers[0].find((p) => p.isUser)
    this._pendingPass = null
    this._shot = null
    this._passPreview = null
  }

  _createAimIndicator() {
    const tex = this.mats.textures.aimMap
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      color: new THREE.Color(2.4, 1.45, 0.35),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      toneMapped: false,
    })
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 0.74), mat)
    plane.rotation.x = -Math.PI / 2
    plane.renderOrder = 6
    const group = new THREE.Group()
    group.add(plane)
    group.visible = false
    this.scene.add(group)
    this.aimGroup = group
    this.aimMat = mat

    // Soft ring around the ball carrier (helps read who owns the ball).
    const ringMat = new THREE.MeshBasicMaterial({
      map: this.mats.textures.ringMap,
      color: new THREE.Color(0.9, 1.25, 1.2),
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    })
    const ring = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), ringMat)
    ring.rotation.x = -Math.PI / 2
    ring.position.y = 0.045
    ring.renderOrder = 5
    ring.visible = false
    this.scene.add(ring)
    this.carrierRing = ring
    this.carrierRingMat = ringMat
  }

  _emit(type, payload = {}) {
    this.onEvent?.(type, payload)
  }

  /* ====================================================================== */
  /*  Flow: menu, kickoff, goal, full time                                  */
  /* ====================================================================== */

  toMenu() {
    this.state = 'menu'
    this.timeScale = 1
    this.slowmoT = 0
    this.freezeT = 0
    this.charge.shootActive = false
    this.charge.passActive = false
    this.charge.shoot = 0
    this.charge.pass = 0
    this.user.charging = 0
    this.timeLeft = MATCH_DURATION
    this._placeKickoff(0, true)
    this.aimGroup.visible = false
    this.carrierRing.visible = false
  }

  startMatch() {
    this.score = [0, 0]
    this.stats = makeStats()
    this.timeLeft = MATCH_DURATION
    this.timeScale = 1
    this.slowmoT = 0
    this.goalT = 0
    this._lastScore = [-1, -1]
    this._lastClockText = ''
    this.state = 'play'
    this._placeKickoff(0, true)
    this.freezeT = 0.35
    this._syncScoreboard(true)
    this._emit('toast', { text: 'COUP D’ENVOI', kicker: 'MI-TEMPS UNIQUE · 3:00', tone: 'info' })
    this._emit('start')
  }

  pause() {
    if (this.state !== 'play') return
    this.state = 'paused'
    this.charge.shootActive = false
    this.charge.passActive = false
    this.user.charging = 0
    this._emit('pause')
  }

  resume() {
    if (this.state !== 'paused') return
    this.state = 'play'
    this._emit('resume')
  }

  _placeKickoff(kickTeam, instant = false) {
    const b = this.ball
    b.reset(0, 0)
    this._shot = null
    this._pendingPass = null
    this._lastKick = { playerId: -1, time: -10 }
    this._passPreview = null
    this.charge.shootActive = false
    this.charge.passActive = false
    this.charge.shoot = 0
    this.charge.pass = 0

    for (const p of this.players) {
      const s = p.attackDir
      let x = p.baseX
      const z = p.baseZ
      if (!p.isGK) {
        // every outfield player starts in their own half
        x = s === 1 ? Math.min(x, -1.8) : Math.max(x, 1.8)
      }
      p.place(x, z, s === 1 ? Math.PI / 2 : -Math.PI / 2)
      p.charging = 0
      p.ai.holdT = 0
      p.ai.decisionT = 0.14 + this.rand() * 0.16
      p.ai.targetX = x
      p.ai.targetZ = z
      // Brief kickoff grace: the defending AI waits before diving into tackles,
      // so the kickoff taker always has time to touch the ball.
      p.ai.tackleDelay = kickTeam === 0 ? (p.team === 1 ? 1.35 : 0.6) : 0.9
      p.feintCd = 0
      p.tackleCooldown = 0
      p.stumbleT = 0
      p.celebrateT = 0
      p.stamina = Math.max(p.stamina, 78)
      p.exhausted = false
    }

    // Kicker + ball
    const fwd = this.teamPlayers[kickTeam].find((p) => p.role === 'FWD') || this.teamPlayers[kickTeam][0]
    if (kickTeam === 0) {
      this.user.place(USER_START.x, USER_START.z, Math.PI / 2)
      b.giveTo(this.user, USER_START.x + 0.72, 0, BALL_RADIUS)
      this.user.facing = Math.PI / 2
    } else {
      fwd.place(1.35, 0, -Math.PI / 2)
      b.giveTo(fwd, 1.35 - 0.72, 0, BALL_RADIUS)
    }
    b.lastTouchTeam = kickTeam
    b.lastTouchPlayer = fwd.id
    this.kickoffTeam = kickTeam
    if (!this.user) return
    this.user.marker.visible = this.state !== 'menu'
    this.carrierRing.visible = false
    if (!instant) {
      this.freezeT = kickTeam === 0 ? 0.3 : 0.75
    }
    this._emit('kickoff', { team: kickTeam })
  }

  _scoreGoal(team) {
    this.score[team]++
    this.state = 'goal'
    this.goalT = 4.4
    this.slowmoT = 0.95
    this.timeScale = 0.32
    const scorer = this.players.find((p) => p.id === this.ball.lastTouchPlayer)
    const scorerTeam = scorer ? scorer.team : team
    const ownGoal = scorerTeam !== team
    const minute = Math.max(1, Math.min(90, Math.round(((MATCH_DURATION - this.timeLeft) / MATCH_DURATION) * 90)))
    this.goalInfo = { team, scorer: scorer ? scorer.name : TEAMS[team].short, number: scorer ? scorer.number : 9, minute, ownGoal }
    this.charge.shootActive = false
    this.charge.passActive = false
    this.user.charging = 0
    this._shot = null
    this._pendingPass = null
    this.ball.possessor = null

    for (const p of this.players) {
      if (p.team === team) p.triggerCelebrate(4.0)
      else p.stumbleT = Math.max(p.stumbleT, 0.2)
    }
    const gx = Math.sign(this.ball.pos.x || 1) * (halfL - 0.6)
    this.effects.emitConfetti(gx, 0, 110)
    this.cameraRig.addShake(0.5)
    this.cameraRig.kickRoll(0.02)
    this.audio?.goal(team)
    this._emit('goal', { ...this.goalInfo, score: [...this.score] })
    this._syncScoreboard(true)
  }

  _afterGoal() {
    const conceding = 1 - this.goalInfo.team
    this.goalInfo = null
    this.timeScale = 1
    this.slowmoT = 0
    this.state = 'play'
    this._placeKickoff(conceding)
    this._emit('toast', { text: `COUP D’ENVOI · ${TEAMS[conceding].short}`, kicker: 'LE MATCH REPREND', tone: 'info' })
    this.audio?.whistle(0.12)
  }

  _fulltime() {
    this.timeLeft = 0
    this.state = 'fulltime'
    this.timeScale = 1
    this.slowmoT = 0
    this.goalT = 0
    this.charge.shootActive = false
    this.charge.passActive = false
    this.user.charging = 0
    this.aimGroup.visible = false
    this.carrierRing.visible = false
    const [h, a] = this.score
    const winner = h === a ? -1 : h > a ? 0 : 1
    if (winner >= 0) {
      for (const p of this.players) if (p.team === winner) p.triggerCelebrate(8)
      this.effects.emitConfetti(winner === 0 ? halfL - 4 : -halfL + 4, 0, 80)
    }
    this.audio?.whistle(0.5)
    this._syncScoreboard(true)
    this._emit('fulltime', { score: [...this.score], stats: this._statsSummary(), winner })
  }

  _statsSummary() {
    const s = this.stats
    const possTotal = s.possession[0] + s.possession[1] || 1
    return {
      possession: [Math.round((s.possession[0] / possTotal) * 100), Math.round((s.possession[1] / possTotal) * 100)],
      shots: [...s.shots],
      onTarget: [...s.onTarget],
      passes: [...s.passes],
      passesCompleted: [...s.passesCompleted],
      tackles: [...s.tackles],
      saves: [...s.saves],
    }
  }

  /** Jump straight to full time (used by debug / automated verification). */
  debugEndMatch() {
    if (this.state === 'play') this._fulltime()
  }

  /* ====================================================================== */
  /*  Frame update                                                          */
  /* ====================================================================== */

  update(realDt, time) {
    this.time += realDt
    const rdt = Math.min(Math.max(realDt, 0), 0.05)

    // slow motion easing
    if (this.slowmoT > 0) {
      this.slowmoT -= realDt
      if (this.slowmoT <= 0) {
        this.slowmoT = 0
        this.timeScale = 1
      } else if (this.state !== 'goal') {
        this.timeScale = 0.32
      }
    }
    const dt = rdt * this.timeScale

    if (this.state === 'menu') {
      for (const p of this.players) p.updateVisual(dt, time)
      this._hideIndicators()
      this._syncScoreboard(false)
      return
    }

    if (this.state === 'paused' || this.state === 'fulltime') {
      for (const p of this.players) p.updateVisual(realDt, time)
      this._hideIndicators()
      return
    }

    if (this.state === 'goal') {
      this.goalT -= realDt
      // ball keeps rolling in the net; nobody can play it
      this.ball.possessor = null
      for (let i = 0; i < 2; i++) {
        this.ball.updateFree(dt / 2)
        this.ball.collideGoals()
      }
      this._drainBallEvents()
      for (const p of this.players) {
        // goal scorers run a little toward the corner, others hold
        p.vel.x = damp(p.vel.x, 0, 6, dt)
        p.vel.z = damp(p.vel.z, 0, 6, dt)
        p.pos.x += p.vel.x * dt
        p.pos.z += p.vel.z * dt
        p.updateVisual(dt, time)
      }
      this.effects.update(dt)
      this._hideIndicators()
      this._syncScoreboard(false)
      if (this.goalT <= 0) this._afterGoal()
      return
    }

    // ---- state === 'play' ----
    this.simTime += dt
    if (this.freezeT > 0) this.freezeT = Math.max(0, this.freezeT - rdt)
    if (this.freezeT <= 0) {
      this.timeLeft = Math.max(0, this.timeLeft - dt)
      if (this.timeLeft <= 0) {
        this._fulltime()
        return
      }
    }
    this.cooldowns.feint = Math.max(0, this.cooldowns.feint - dt)
    this.pressBoost[0] = Math.max(0, this.pressBoost[0] - dt)
    this.pressBoost[1] = Math.max(0, this.pressBoost[1] - dt)

    this._computeTeamRoles()
    this._updateUser(dt, time)
    for (const p of this.players) {
      if (p.isUser) continue
      this._updateAI(p, dt, time)
    }
    this._resolvePlayerCollisions()
    this._updateBall(dt)
    if (this.state === 'play') this._resolvePickups()
    this._updateFootfx(dt)

    // possession stat + scoreboard
    const holder = this.ball.possessor
    if (holder) this.stats.possession[holder.team] += dt

    for (const p of this.players) p.updateVisual(dt, time)
    this._updateIndicators(time)
    this.effects.update(dt)
    this._syncScoreboard(false)
  }

  _hideIndicators() {
    if (this.aimGroup.visible) this.aimGroup.visible = false
    if (this.carrierRing.visible) this.carrierRing.visible = false
  }

  _syncScoreboard(force) {
    this._scoreboardT -= 1 / 60
    const clock = formatClock(this.timeLeft)
    if (!force && this._scoreboardT > 0) return
    this._scoreboardT = 0.25
    let note = 'COUP D’ENVOI'
    if (this.state === 'goal') note = 'BUT !'
    else if (this.state === 'fulltime') note = 'TEMPS ÉCOULÉ'
    else if (this.state === 'paused') note = 'PAUSE'
    else if (this.state === 'menu') note = 'COUP D’ENVOI'
    else if (this.freezeT > 0) note = 'COUP D’ENVOI'
    else if (this.timeLeft <= 15) note = 'DERNIÈRES SECONDES'
    else note = 'MI-TEMPS UNIQUE'
    this.stadium.setScoreboard({
      home: this.score[0],
      away: this.score[1],
      clock,
      note,
    })
  }

  /* ====================================================================== */
  /*  Team shape, roles                                                     */
  /* ====================================================================== */

  _formationTarget(p) {
    const b = this.ball
    const s = p.attackDir
    const ballX = clamp(b.pos.x, -halfL, halfL)
    const ballZ = clamp(b.pos.z, -halfW, halfW)
    const bx = ballX * s
    const poss = b.possessor ? (b.possessor.team === p.team ? 1 : -1) : 0
    let adv
    let z
    if (p.role.startsWith('DEF')) {
      adv = clamp((p.baseX * s) * 0.55 + bx * 0.45 - (poss < 0 ? 2.2 : 0), -32.5, 9)
      z = p.baseZ + ballZ * 0.34
    } else if (p.role === 'MID') {
      adv = clamp((p.baseX * s) * 0.4 + bx * 0.62 + (poss > 0 ? 3.2 : -1.5), -27, 23)
      z = p.baseZ + ballZ * 0.38
    } else if (p.role === 'FWD') {
      adv = clamp(bx * 0.72 + 5.2 + (poss > 0 ? 2.4 : 0), -10, halfL - 6)
      z = p.baseZ + ballZ * 0.22
    } else {
      adv = p.baseX * s
      z = 0
    }
    return { x: s * adv, z: clamp(z, -halfW + 3, halfW - 3) }
  }

  _computeTeamRoles() {
    const b = this.ball
    const holder = b.possessor
    // anticipated ball point for loose balls
    const speed = Math.hypot(b.vel.x, b.vel.z)
    const lead = clamp(speed * 0.028, 0, 0.5)
    let px = clamp(b.pos.x + b.vel.x * lead, -halfL + 1, halfL - 1)
    let pz = clamp(b.pos.z + b.vel.z * lead, -halfW + 1, halfW - 1)
    for (const team of [0, 1]) {
      let bestAI = null
      let bestD = Infinity
      let bestPress = null
      let bestPD = Infinity
      for (const p of this.teamPlayers[team]) {
        if (p.isGK || p.isUser) continue
        const dLoose = Math.hypot(p.pos.x - px, p.pos.z - pz)
        if (dLoose < bestD) {
          bestD = dLoose
          bestAI = p
        }
        if (holder && holder.team !== team) {
          const dCarrier = Math.hypot(p.pos.x - holder.pos.x, p.pos.z - holder.pos.z)
          const bias = this.pressBoost[team] > 0 && p.pressBoosted ? -6 : 0
          if (dCarrier + bias < bestPD) {
            bestPD = dCarrier + bias
            bestPress = p
          }
        }
      }
      this.chaser[team] = bestAI
      if (holder && holder.team !== team) this.presser[team] = bestPress
      else this.presser[team] = null
    }
    void tmpA
  }

  /* ====================================================================== */
  /*  User                                                                  */
  /* ====================================================================== */

  _updateUser(dt, time) {
    const p = this.user
    const input = this.input
    const b = this.ball
    const frozen = this.freezeT > 0
    const hasBall = b.possessor === p

    // ---- desired direction (camera relative) ----
    let ix = 0
    let iz = 0
    if (!frozen) {
      if (input.isDown('KeyD') || input.isDown('ArrowRight')) ix += 1
      if (input.isDown('KeyA') || input.isDown('ArrowLeft')) ix -= 1
      if (input.isDown('KeyW') || input.isDown('ArrowUp')) iz += 1
      if (input.isDown('KeyS') || input.isDown('ArrowDown')) iz -= 1
      // touch stick / virtual keys
      if (Math.abs(input.touchAxes.x) > 0.08) ix += input.touchAxes.x
      if (Math.abs(input.touchAxes.y) > 0.08) iz += input.touchAxes.y
    }
    const len = Math.hypot(ix, iz)
    if (len > 1) {
      ix /= len
      iz /= len
    }
    const rig = this.cameraRig
    const fx = Math.cos(rig.yaw)
    const fz = Math.sin(rig.yaw)
    const rx = -Math.sin(rig.yaw)
    const rz = Math.cos(rig.yaw)
    let mx = fx * iz + rx * ix
    let mz = fz * iz + rz * ix
    const mLen = Math.hypot(mx, mz)
    const moving = mLen > 0.08
    if (moving) {
      mx /= mLen
      mz /= mLen
    }

    // ---- actions & charging ----
    if (!frozen) {
      const shootPressed = input.wasPressed('Space') || input.mouseWasPressed(2)
      const shootReleased = input.wasReleased('Space') || input.mouseWasReleased(2)
      const passPressed = input.wasPressed('KeyF') || input.mouseWasPressed(0)
      const passReleased = input.wasReleased('KeyF') || input.mouseWasReleased(0)
      const feintPressed = input.wasPressed('KeyC') || input.mouseWasPressed(1)

      // SHOOT / TACKLE
      if (shootPressed) {
        if (hasBall) {
          this.charge.shootActive = true
          this.charge.shoot = 0
          this.charge.passActive = false
        } else if (p.tackleCooldown <= 0 && p.stumbleT <= 0 && p.tackleT < 0) {
          this._startTackle(p)
        }
      }
      if (this.charge.shootActive) {
        if (!hasBall) {
          this.charge.shootActive = false
          this.charge.shoot = 0
        } else {
          this.charge.shoot = Math.min(1, this.charge.shoot + dt / 0.85)
          if (shootReleased) {
            this.charge.shootActive = false
            this._userShoot()
          }
        }
      }
      if (shootReleased) this.charge.shootActive = hasBall ? this.charge.shootActive : false

      // PASS / PRESS
      if (passPressed) {
        if (hasBall) {
          this.charge.passActive = true
          this.charge.pass = 0
          this.charge.shootActive = false
          this.charge.shoot = 0
          p.charging = 0
        } else {
          this._callForPress()
        }
      }
      if (this.charge.passActive) {
        if (!hasBall) {
          this.charge.passActive = false
          this.charge.pass = 0
        } else {
          this.charge.pass = Math.min(1, this.charge.pass + dt / 0.75)
          if (passReleased) {
            this.charge.passActive = false
            this._userPass()
          }
        }
      }

      // FEINT
      if (feintPressed && hasBall && this.cooldowns.feint <= 0 && p.stumbleT <= 0) {
        let dir = ix >= 0.25 ? 1 : ix <= -0.25 ? -1 : 1
        // lateral direction relative to facing (facing right vector = (cos f, -sin f))
        const latX = Math.cos(p.facing)
        const latZ = -Math.sin(p.facing)
        if (ix !== 0) dir = Math.sign(mx * latX + mz * latZ) || dir
        this._startFeint(p, dir)
        this.cooldowns.feint = 0.55
      }
    }

    p.charging = this.charge.shootActive ? this.charge.shoot : 0

    // ---- movement speed ----
    const sprintHeld = input.isDown('ShiftLeft') || input.isDown('ShiftRight')
    let speed = 6.45
    if (hasBall) speed *= 0.94
    if (this.charge.shootActive) speed *= 0.68
    else if (this.charge.passActive) speed *= 0.9
    const wantsSprint = sprintHeld && moving && !frozen && !this.charge.shootActive && p.stumbleT <= 0
    let sprinting = false
    if (wantsSprint && !p.exhausted && p.stamina > 0.5) {
      sprinting = true
      speed *= hasBall ? 1.27 : 1.34
      p.stamina = Math.max(0, p.stamina - (hasBall ? 8.0 : 8.8) * dt)
      if (p.stamina <= 0.5) {
        p.exhausted = true
        this._emit('toast', { text: 'ESSOUFFLÉ', kicker: 'RÉCUPÉREZ VOTRE ENDURANCE', tone: 'danger', short: true })
        this.audio?.tired()
      }
    } else {
      const regen = moving ? 6.2 : 10.5
      p.stamina = Math.min(100, p.stamina + regen * dt)
      if (p.exhausted && p.stamina > 28) p.exhausted = false
    }
    p.sprinting = sprinting

    // ---- facing ----
    if (p.stumbleT <= 0 && p.tackleT < 0) {
      if (this.charge.shootActive) {
        const aim = this._userAim()
        p.facing = dampAngle(p.facing, Math.atan2(aim.x, aim.z), 12, dt)
      } else if (moving) {
        p.facing = dampAngle(p.facing, Math.atan2(mx, mz), hasBall && p.feintT >= 0 ? 6 : 13, dt)
      } else if (hasBall) {
        p.facing = dampAngle(p.facing, Math.atan2(fx, fz), 5.5, dt)
      }
    }

    // ---- feint lateral push ----
    let fvx = 0
    let fvz = 0
    if (p.feintT >= 0) {
      const env = Math.sin(clamp(p.feintT / 0.32, 0, 1) * Math.PI)
      const latX = Math.cos(p.facing)
      const latZ = -Math.sin(p.facing)
      fvx = latX * p.feintDir * 3.6 * env
      fvz = latZ * p.feintDir * 3.6 * env
    }

    const dvx = moving ? mx * speed + fvx : fvx
    const dvz = moving ? mz * speed + fvz : fvz
    this._movePlayer(p, dvx, dvz, dt, 12.5)
    if (p.tackleT >= 0 && p.tackleWindow > 0 && !p.tackleResolved) this._resolveTackle(p)
    void time
  }

  _userAim() {
    // camera forward, flattened
    const yaw = this.cameraRig.yaw
    return { x: Math.cos(yaw), z: Math.sin(yaw) }
  }

  _startFeint(p, dir) {
    if (p.stumbleT > 0 || p.tackleT >= 0) return
    p.triggerFeint(dir)
    this.effects.emitStrike(p.pos.x, p.pos.z, 0.32, Math.cos(p.facing) * dir, -Math.sin(p.facing) * dir)
    this.audio?.feint()
  }

  _callForPress() {
    const team = this.user.team
    // boost the AI team-mate closest to the ball carrier
    const holder = this.ball.possessor
    if (!holder || holder.team === team) return
    let best = null
    let bestD = Infinity
    for (const p of this.teamPlayers[team]) {
      if (p.isGK || p.isUser) continue
      const d = Math.hypot(p.pos.x - holder.pos.x, p.pos.z - holder.pos.z)
      if (d < bestD) {
        bestD = d
        best = p
      }
    }
    if (!best) return
    this.pressBoost[team] = 2.6
    this.presser[team] = best
    // remember who was boosted so the role selection keeps picking them
    for (const p of this.teamPlayers[team]) p.pressBoosted = p === best
    this.audio?.call()
    this._emit('press', { team })
  }

  /* ====================================================================== */
  /*  Shooting & passing                                                    */
  /* ====================================================================== */

  _userShoot() {
    const p = this.user
    if (this.ball.possessor !== p) return
    const power = clamp(0.24 + 0.76 * this.charge.shoot, 0.24, 1)
    const aim = this._userAim()
    const sol = this._shotSolution(p, aim.x, aim.z, power, 0.014)
    p.triggerKick(0.34)
    this._kickBall(p, sol.vx, sol.vy, sol.vz, { shot: true, onTarget: sol.onTarget })
    this.cameraRig.kickRoll(-0.018 * power)
    this.cameraRig.addShake(0.12 + 0.2 * power)
    this._emit('shot', { power, team: p.team, byUser: true, onTarget: sol.onTarget })
    this.charge.shoot = 0
  }

  /**
   * Computes a ball velocity for a shot. If the aim line passes close to the
   * goal mouth, the target is softly pulled toward the frame (aim assist) and
   * the loft is solved so the ball arrives at a dangerous height.
   */
  _shotSolution(p, aimX, aimZ, power, err) {
    const b = this.ball
    const goalX = p.attackDir * halfL
    const speed = 17.4 + 13.6 * power
    let dx = aimX
    let dz = aimZ
    const l = Math.hypot(dx, dz) || 1
    dx /= l
    dz /= l
    // aim error (radians)
    const ea = gaussian(this.rand) * err
    const ca = Math.cos(ea)
    const sa = Math.sin(ea)
    const adx = dx * ca - dz * sa
    const adz = dx * sa + dz * ca
    dx = adx
    dz = adz

    const toGoalX = goalX - b.pos.x
    const signToGoal = Math.sign(toGoalX) || 1
    let targetZ = null
    let targetY = 0.5 + 0.85 * power
    if (dx * signToGoal > 0.28) {
      const along = toGoalX / dx
      if (along > 0) {
        const zAtLine = b.pos.z + dz * along
        if (Math.abs(zAtLine) < GOAL.halfW + 2.0) {
          // soft pull toward the goal mouth
          const clamped = clamp(zAtLine, -GOAL.halfW + 0.5, GOAL.halfW - 0.5)
          targetZ = lerp(zAtLine, clamped, 0.8)
        }
      }
    }
    if (targetZ !== null) {
      let tx = goalX - b.pos.x
      let tz = targetZ - b.pos.z
      const dist = Math.hypot(tx, tz) || 1
      tx /= dist
      tz /= dist
      const t = Math.max(0.12, dist / speed)
      let vy = (targetY - b.pos.y) / t + 0.5 * GRAVITY * t
      vy = clamp(vy, 0.6, 9.8)
      const onTarget = Math.abs(targetZ) < GOAL.halfW - 0.1 && targetY < GOAL.height - 0.15
      return { vx: tx * speed, vy, vz: tz * speed, onTarget, targetZ }
    }
    // shot away from goal: simple driven ball with light loft
    const t = 15 / speed
    const vy = clamp((0.55 - b.pos.y) / t + 0.5 * GRAVITY * t * 0.62, 0.5, 5.2)
    return { vx: dx * speed, vy, vz: dz * speed, onTarget: false, targetZ: null }
  }

  _userPass() {
    const p = this.user
    if (this.ball.possessor !== p) return
    const aim = this._userAim()
    const charge = this.charge.pass
    const cand = this._choosePassTarget(p, aim.x, aim.z)
    if (!cand) return
    this._executePass(p, cand.mate, 0.22 + 0.62 * charge, 0.012, { leader: cand })
    this.charge.pass = 0
    this._passPreview = null
  }

  _choosePassTarget(p, aimX, aimZ) {
    let best = null
    let bestScore = -Infinity
    for (const m of this.teamPlayers[p.team]) {
      if (m === p) continue
      const dx = m.pos.x - p.pos.x
      const dz = m.pos.z - p.pos.z
      const d = Math.hypot(dx, dz)
      if (d < 2.6 || d > 42) continue
      const nx = dx / d
      const nz = dz / d
      const align = nx * aimX + nz * aimZ
      // lead target
      const lead = clamp(d / 22, 0.1, 0.55) * 0.85
      const tx = m.pos.x + m.vel.x * lead
      const tz = m.pos.z + m.vel.z * lead
      const lane = this._laneRisk(p.pos.x, p.pos.z, tx, tz, m)
      const open = clamp(this._nearestOppDist(m, 2.6) / 6.5, 0, 1)
      const progress = ((m.pos.x - p.pos.x) * p.attackDir) / 18
      let score = align * 3.2 + open * 1.05 + progress * 0.85 - lane * 2.0 - Math.max(0, d - 26) * 0.06
      if (m.isGK) score -= 2.2
      if (m.isUser) score += 0.1
      if (m.stumbleT > 0) score -= 1.4
      if (score > bestScore) {
        bestScore = score
        best = m
      }
    }
    if (!best) return null
    return { mate: best, score: bestScore }
  }

  _laneRisk(ax, az, bx, bz, ignore) {
    // opponents close to the passing lane
    let risk = 0
    const dx = bx - ax
    const dz = bz - az
    const len2 = dx * dx + dz * dz || 1
    for (const o of this.players) {
      if (o === ignore || o.isGK) continue
      const t = clamp(((o.pos.x - ax) * dx + (o.pos.z - az) * dz) / len2, 0.08, 0.92)
      const px = ax + dx * t
      const pz = az + dz * t
      const dd = Math.hypot(o.pos.x - px, o.pos.z - pz)
      risk = Math.max(risk, clamp(1 - dd / 2.3, 0, 1))
    }
    return risk
  }

  _nearestOppDist(p, cap = 7) {
    let best = cap
    for (const o of this.players) {
      if (o.team === p.team) continue
      const d = Math.hypot(o.pos.x - p.pos.x, o.pos.z - p.pos.z)
      if (d < best) best = d
    }
    return best
  }

  _executePass(p, mate, charge, err, opts = {}) {
    const b = this.ball
    if (b.possessor !== p) return
    const lead = opts.leader?.lead ?? clamp(0.2 + charge * 0.45, 0.2, 0.65)
    const tx = mate.pos.x + mate.vel.x * lead
    const tz = mate.pos.z + mate.vel.z * lead
    let dx = tx - b.pos.x
    let dz = tz - b.pos.z
    let dist = Math.hypot(dx, dz) || 1
    dx /= dist
    dz /= dist
    const ea = gaussian(this.rand) * err
    const ca = Math.cos(ea)
    const sa = Math.sin(ea)
    const ndx = dx * ca - dz * sa
    const ndz = dx * sa + dz * ca
    dx = ndx
    dz = ndz

    const speed = clamp(dist * (0.82 + 0.55 * charge) + 4.2, 9.2, 26.5)
    const t = Math.max(0.1, dist / speed)
    // driven pass: rises slightly then skips along the turf
    let vy = clamp(((opts.loft ? 2.6 : 0.36) - BALL_REST) / t + 0.5 * GRAVITY * t * (opts.loft ? 0.92 : 0.42), 0.25, 7.4)

    p.triggerKick(0.27)
    this.stats.passes[p.team]++
    this._kickBall(p, dx * speed, vy, dz * speed, { pass: true, mate })
    this._pendingPass = { team: p.team, playerId: p.id, mateId: mate.id, time: this.simTime }
    this._emit('pass', { team: p.team, byUser: p.isUser, mateId: mate.id, distance: dist })
    void dist
  }

  _kickBall(p, vx, vy, vz, meta = {}) {
    const b = this.ball
    b.kick(tmpA.set(vx, vy, vz), p)
    this._lastKick = { playerId: p.id, time: this.simTime }
    const hs = Math.hypot(vx, vz)
    if (meta.shot) {
      this.stats.shots[p.team]++
      if (meta.onTarget) this.stats.onTarget[p.team]++
      this._shot = { team: p.team, playerId: p.id, time: this.simTime, onTarget: !!meta.onTarget }
      this._pendingPass = null
    }
    if (meta.pass) this._shot = null
    const nx = hs > 1e-4 ? vx / hs : 0
    const nz = hs > 1e-4 ? vz / hs : 0
    const power = clamp(hs / 27, 0.25, 1.3)
    this.effects.emitStrike(b.pos.x, b.pos.z, 0.45 + power * 0.7, nx, nz)
    this.audio?.kick(power, meta.shot === true)
    if (meta.shot) this.cameraRig.addShake(p.isUser ? 0.1 + 0.12 * power : 0.03)
  }

  /* ====================================================================== */
  /*  Tackling                                                              */
  /* ====================================================================== */

  _startTackle(p) {
    if (p.tackleT >= 0 || p.stumbleT > 0 || p.tackleCooldown > 0) return
    p.triggerTackle()
    p.tackleCooldown = 0.95
    p.tackleWindow = 0.44
    p.tackleResolved = false
    p.tackleTargetId = -1
    p.kickT = -1
    p.feintT = -1
    p.charging = 0
    p.slideVx = Math.sin(p.facing) * 5.9 + p.vel.x * 0.35
    p.slideVz = Math.cos(p.facing) * 5.9 + p.vel.z * 0.35
    p.stamina = Math.max(0, p.stamina - 11)
    this.effects.emitTurf(p.pos.x, p.pos.z, { grass: 5, dirt: 4, power: 0.65, dirX: Math.sin(p.facing), dirZ: Math.cos(p.facing) })
    this.audio?.slide()
  }

  _resolveTackle(p) {
    const b = this.ball
    const s = Math.sin(p.facing)
    const c = Math.cos(p.facing)
    const holder = b.possessor

    if (!holder) {
      // poke a loose ball forward
      const d = Math.hypot(b.pos.x - p.pos.x, b.pos.z - p.pos.z)
      if (d < 1.25 && b.pos.y < 0.95) {
        if (this._lastKick.playerId === p.id && this.simTime - this._lastKick.time < 0.3) return
        const force = 5.2 + this.rand() * 2.4
        b.applyImpulse(s * force, 0.5 + this.rand() * 0.7, c * force, p)
        this._lastKick = { playerId: p.id, time: this.simTime }
        p.tackleResolved = true
        this.effects.emitStrike(b.pos.x, b.pos.z, 0.55, s, c)
        this.audio?.kick(0.4, false)
      }
      return
    }
    if (holder === p) return
    const dx = holder.pos.x - p.pos.x
    const dz = holder.pos.z - p.pos.z
    const d = Math.hypot(dx, dz)
    if (d > 1.9) return
    const facingDot = (dx * s + dz * c) / (d || 1)
    if (facingDot < 0.1) return

    p.tackleResolved = true
    if (holder.isGK) {
      p.stumbleT = Math.max(p.stumbleT, 0.28)
      this.audio?.miss()
      return
    }

    const diff = this.diff
    let chance
    if (p.isUser) chance = 0.9
    else chance = clamp(diff.tackle - (holder.isUser ? 0.14 : 0.0) + (p.pressBoosted && this.pressBoost[p.team] > 0 ? 0.06 : 0), 0.22, 0.92)

    if (this.rand() < chance) {
      this.stats.tackles[p.team]++
      this._shot = null
      this._pendingPass = null
      holder.stumbleT = Math.max(holder.stumbleT, 0.55)
      holder.charging = 0
      holder.kickT = -1
      holder.feintT = -1
      if (holder === this.user) {
        this.charge.shootActive = false
        this.charge.passActive = false
        this.charge.shoot = 0
        this.charge.pass = 0
      }
      b.lastTouchTeam = p.team
      b.lastTouchPlayer = p.id
      b.possessor = null
      if (p.isUser) {
        // reward a well-timed tackle with clean possession
        p.tackleResolved = true
        b.giveTo(p, holder.pos.x + s * 0.35, holder.pos.z + c * 0.35, BALL_RADIUS)
        p.ai.holdT = 0
        p.ai.decisionT = 0.25
        this._lastKick = { playerId: p.id, time: this.simTime }
      } else {
        const ang = p.facing + (this.rand() - 0.5) * 0.55
        const sp = 5.2 + this.rand() * 2.8
        b.vel.set(Math.sin(ang) * sp, 0.5 + this.rand() * 0.9, Math.cos(ang) * sp)
        this._lastKick = { playerId: p.id, time: this.simTime }
      }
      this.effects.emitTackle((p.pos.x + holder.pos.x) / 2, (p.pos.z + holder.pos.z) / 2, 0.9, s, c)
      this.audio?.tackle()
      this.cameraRig.addShake(p.isUser ? 0.34 : 0.14)
      this._emit('tackle', { team: p.team, byUser: p.isUser, won: true, victim: holder.name, onUser: holder.isUser })
    } else {
      p.stumbleT = Math.max(p.stumbleT, 0.5)
      holder.vel.x += s * 1.3
      holder.vel.z += c * 1.3
      this.audio?.miss()
      this._emit('tackle', { team: p.team, byUser: p.isUser, won: false })
    }
  }

  /* ====================================================================== */
  /*  AI                                                                    */
  /* ====================================================================== */

  _movePlayer(p, dvx, dvz, dt, accel = 10) {
    if (p.tackleT >= 0) {
      const k = Math.exp(-3.1 * dt)
      p.slideVx *= k
      p.slideVz *= k
      p.vel.set(p.slideVx, 0, p.slideVz)
    } else if (p.stumbleT > 0) {
      p.vel.x = damp(p.vel.x, 0, 8, dt)
      p.vel.z = damp(p.vel.z, 0, 8, dt)
    } else {
      p.vel.x = damp(p.vel.x, dvx, accel, dt)
      p.vel.z = damp(p.vel.z, dvz, accel, dt)
    }
    p.pos.x += p.vel.x * dt
    p.pos.z += p.vel.z * dt
    this._clampPlayer(p)
    if (p.tackleT < 0 && p.stumbleT <= 0 && Math.abs(p.vel.x) + Math.abs(p.vel.z) > 0.8 && dvx === 0 && dvz === 0) {
      // natural
    }
  }

  _clampPlayer(p) {
    p.pos.x = clamp(p.pos.x, -halfL - 1.2, halfL + 1.2)
    p.pos.z = clamp(p.pos.z, -halfW - 1.2, halfW + 1.2)
    if (p.isGK) {
      if (p.attackDir === 1) p.pos.x = clamp(p.pos.x, -halfL - 0.35, -halfL + 15)
      else p.pos.x = clamp(p.pos.x, halfL - 15, halfL + 0.35)
    }
  }

  _face(p, dx, dz, dt, rate = 10) {
    if (Math.hypot(dx, dz) < 1e-4) return
    p.facing = dampAngle(p.facing, Math.atan2(dx, dz), rate, dt)
  }

  _speedFor(p, sprint, mult = 1) {
    const diff = this.diff
    let base = p.role.startsWith('DEF') ? 6.25 : p.role === 'MID' ? 6.45 : p.role === 'FWD' ? 6.65 : 6.2
    base *= diff.aiSpeed * mult
    if (sprint) base *= 1.27
    return base
  }

  _updateAI(p, dt, time) {
    if (p.isGK) {
      this._updateGK(p, dt, time)
      return
    }
    const b = this.ball
    const holder = b.possessor

    // timers that matter for AI decisions
    p.ai.decisionT -= dt
    if (p.ai.tackleDelay > 0) p.ai.tackleDelay = Math.max(0, p.ai.tackleDelay - dt)

    if (p.tackleT >= 0 || p.stumbleT > 0) {
      this._movePlayer(p, 0, 0, dt, 9)
      if (p.tackleWindow > 0 && !p.tackleResolved && p.tackleT >= 0) this._resolveTackle(p)
      return
    }

    const weHave = holder === p

    // ---- reaction tick: pass / shoot / tackle decisions ----
    if (p.ai.decisionT <= 0) {
      const diff = this.diff
      const reaction = diff.reaction
      if (weHave) {
        p.ai.decisionT = Math.max(0.09, reaction * (0.7 + this.rand() * 0.55))
        this._aiOnBallDecision(p)
      } else {
        p.ai.decisionT = Math.max(0.07, reaction * (0.75 + this.rand() * 0.5))
        if (holder && holder.team !== p.team && this.presser[p.team] === p && !holder.isGK) {
          const d = Math.hypot(holder.pos.x - p.pos.x, holder.pos.z - p.pos.z)
          if (d < 1.85 && p.tackleCooldown <= 0 && p.ai.tackleDelay <= 0) {
            const boost = this.pressBoost[p.team] > 0 && p.pressBoosted ? 0.15 : 0
            if (this.rand() < 0.42 + diff.tackle * 0.32 + boost) {
              this._face(p, holder.pos.x - p.pos.x, holder.pos.z - p.pos.z, 1, 30)
              this._startTackle(p)
              this._movePlayer(p, 0, 0, dt, 9)
              return
            }
          }
        }
      }
    }

    if (b.possessor === p) {
      this._aiDribble(p, dt)
      return
    }
    this._aiOffBall(p, dt)
  }

  _aiOnBallDecision(p) {
    const b = this.ball
    const diff = this.diff
    const goalX = p.attackDir * halfL
    const dx = goalX - p.pos.x
    const dz = 0 - p.pos.z
    const distGoal = Math.hypot(dx, dz)
    const pressure = this._nearestOppDist(p, 9)
    const holdMin = pressure < 2.4 ? 0.16 : 0.34

    // ---- shoot? ----
    const range = p.role === 'FWD' ? 22 : p.role === 'MID' ? 19 : 13
    const angleOk = Math.abs(p.pos.z) < 13 && distGoal < range
    if (angleOk && distGoal > 4.5) {
      const closeness = 1 - distGoal / range
      let urge = 0.1 + closeness * 0.85 + (pressure < 2.2 ? 0.25 : 0.05)
      if (p.ai.holdT < 0.18) urge *= 0.3
      if (this.rand() < urge * 0.42) {
        this._aiShoot(p)
        return
      }
    }

    // ---- pass? ----
    if (p.ai.holdT >= holdMin) {
      const passUrge = pressure < 2.2 ? 0.82 : pressure < 4 ? 0.42 : 0.2
      if (this.rand() < passUrge) {
        const cand = this._bestAIPass(p)
        if (cand && cand.score > 0.12) {
          this._executePass(p, cand.mate, 0.28 + this.rand() * 0.34, diff.passErr * (pressure < 2 ? 1.15 : 0.9), { leader: { lead: cand.lead } })
          return
        }
      }
    }

    // ---- feint? ----
    if (pressure < 2.5 && p.ai.feintCooldown <= 0 && p.ai.holdT > 0.25) {
      if (this.rand() < 0.4) {
        this._startFeint(p, this.rand() < 0.5 ? 1 : -1)
        p.ai.feintCooldown = 1.7 + this.rand() * 2.2
        return
      }
    }
    void b
  }

  _bestAIPass(p, { maxDist = 31, minDist = 4.2 } = {}) {
    let best = null
    let bestScore = -Infinity
    const pressure = this._nearestOppDist(p, 8)
    for (const m of this.teamPlayers[p.team]) {
      if (m === p) continue
      const dx = m.pos.x - p.pos.x
      const dz = m.pos.z - p.pos.z
      const d = Math.hypot(dx, dz)
      if (d < minDist || d > maxDist) continue
      const goalward = dx * p.attackDir
      const lead = clamp(d / 22, 0.15, 0.6)
      const tx = m.pos.x + m.vel.x * lead
      const tz = m.pos.z + m.vel.z * lead
      const open = clamp(this._nearestOppDist(m, 8) / 7, 0, 1)
      const lane = this._laneRisk(p.pos.x, p.pos.z, tx, tz, m)
      // do not play suicide balls across your own goal mouth
      let danger = 0
      const ownGoalX = -p.attackDir * halfL
      if (Math.abs(p.pos.x - ownGoalX) < 16 && goalward < -4) danger += 0.5
      let score = clamp(goalward / 16, -1.2, 1.25) * 0.82 + open * 0.95 - lane * 1.25 - danger
      score += p.role === 'DEF' || p.role.startsWith('DEF') ? (goalward > 0 ? 0.25 : -0.05) : 0
      if (m.isGK) score -= pressure < 2.6 && Math.abs(p.pos.x - ownGoalX) < 20 ? 0.2 : 1.4
      if (m.role === 'FWD') score += 0.24
      if (m.isUser) score += 0.16
      if (m.stumbleT > 0) score -= 1.2
      if (m.role.startsWith('DEF') && goalward < 0) score -= 0.35
      if (distanceToSideline(m, 1.6)) score -= 0.3
      if (score > bestScore) {
        bestScore = score
        best = { mate: m, score, lead }
      }
    }
    return best
  }

  _aiShoot(p) {
    const diff = this.diff
    const b = this.ball
    const goalX = p.attackDir * halfL
    const gk = this.gk[1 - p.team]
    let side = gk && gk.pos.z > 0.25 ? -1 : 1
    if (this.rand() < 0.22) side = -side
    let targetZ = side * (0.95 + this.rand() * (GOAL.halfW - 1.35))
    const distGoal = Math.hypot(goalX - b.pos.x, targetZ - b.pos.z)
    const dx = goalX - b.pos.x
    const dz = targetZ - b.pos.z
    const l = Math.hypot(dx, dz) || 1
    const power = clamp(0.46 + distGoal / 52 + this.rand() * 0.22, 0.5, 1)
    // error grows with distance and pressure
    const pressure = this._nearestOppDist(p, 5)
    const err = diff.shotErr * (0.8 + distGoal / 34) * (pressure < 2 ? 1.35 : 1)
    targetZ += gaussian(this.rand) * err * 15
    const dirX = dx / l
    const dirZ = dz / l
    // reuse user solution by temporarily faking a target aim; compute directly
    const speed = 17.4 + 13.6 * power
    let tx = goalX - b.pos.x
    let tz = targetZ - b.pos.z
    const dist = Math.hypot(tx, tz) || 1
    tx /= dist
    tz /= dist
    const t = Math.max(0.12, dist / speed)
    const targetY = 0.45 + 0.9 * power + (this.rand() - 0.5) * 0.3
    const vy = clamp((targetY - b.pos.y) / t + 0.5 * GRAVITY * t, 0.6, 9.8)
    const onTarget = Math.abs(targetZ) < GOAL.halfW - 0.1 && targetY < GOAL.height - 0.15
    p.triggerKick(0.34)
    this._kickBall(p, tx * speed, vy, tz * speed, { shot: true, onTarget })
    void dirX
    void dirZ
  }

  _aiDribble(p, dt) {
    const b = this.ball
    const diff = this.diff
    p.ai.holdT += dt
    const goalX = p.attackDir * halfL
    let nx = goalX - p.pos.x
    let nz = 0 - p.pos.z
    const gl = Math.hypot(nx, nz) || 1
    nx /= gl
    nz /= gl

    // steer away from opponents
    let rx = 0
    let rz = 0
    let pressure = 9
    for (const o of this.players) {
      if (o.team === p.team) continue
      const dx = p.pos.x - o.pos.x
      const dz = p.pos.z - o.pos.z
      const d = Math.hypot(dx, dz)
      if (d < pressure) pressure = d
      if (d < 5.2 && d > 0.001) {
        const w = (5.2 - d) / 5.2
        rx += (dx / d) * w
        rz += (dz / d) * w
      }
    }
    nx += rx * 1.55
    nz += rz * 1.55

    // stay away from the byline and touchlines, cut inside when wide
    if (Math.abs(p.pos.z) > halfW - 5) {
      nz += -Math.sign(p.pos.z) * 0.9 * ((Math.abs(p.pos.z) - (halfW - 5)) / 5)
    }
    const advX = p.pos.x * p.attackDir
    if (advX > halfL - 4.2) {
      nx *= 0.15
      nz += (p.pos.z > 0 ? -1 : 1) * 0.85
    }
    const nl = Math.hypot(nx, nz) || 1
    nx /= nl
    nz /= nl

    const sprint = pressure < 3.6 && p.stamina > 8
    if (sprint) {
      p.stamina = Math.max(0, p.stamina - 6.5 * dt)
      if (p.stamina <= 0.5) p.exhausted = true
    } else {
      p.stamina = Math.min(100, p.stamina + 7 * dt)
      if (p.exhausted && p.stamina > 26) p.exhausted = false
    }
    p.sprinting = sprint && !p.exhausted
    const speed = this._speedFor(p, p.sprinting)

    // feint lateral push
    let fvx = 0
    let fvz = 0
    if (p.feintT >= 0) {
      const env = Math.sin(clamp(p.feintT / 0.32, 0, 1) * Math.PI)
      fvx = Math.cos(p.facing) * p.feintDir * 3.4 * env
      fvz = -Math.sin(p.facing) * p.feintDir * 3.4 * env
    }
    this._movePlayer(p, nx * speed + fvx, nz * speed + fvz, dt, 9.5)
    this._face(p, nx, nz, dt, p.feintT >= 0 ? 6 : 8.5)
    void b
    void diff
  }

  _aiOffBall(p, dt) {
    const b = this.ball
    const holder = b.possessor
    const team = p.team
    const s = p.attackDir
    const anchor = this._formationTarget(p)
    let tx = anchor.x
    let tz = anchor.z
    let sprint = false
    let speedMult = 1

    if (!holder) {
      // loose ball
      if (this.chaser[team] === p) {
        const lead = clamp(Math.hypot(p.pos.x - b.pos.x, p.pos.z - b.pos.z) / 9.5, 0.06, 0.55)
        tx = clamp(b.pos.x + b.vel.x * lead, -halfL + 0.5, halfL - 0.5)
        tz = clamp(b.pos.z + b.vel.z * lead, -halfW + 0.5, halfW - 0.5)
        sprint = true
        speedMult = 1.02
      } else {
        // hold shape, lean toward the ball side
        tx = anchor.x - s * 2.5
        tz = lerp(anchor.z, b.pos.z, 0.18)
      }
    } else if (holder.team === team) {
      // attacking off-ball movement
      if (p.role === 'FWD') {
        const aheadAdv = clamp(b.pos.x * s + 9.5, -halfL + 10, halfL - 5.5)
        tx = s * aheadAdv
        const farSide = (b.pos.z >= 0 ? -1 : 1)
        tz = clamp(b.pos.z * 0.3 + farSide * 5.4, -13, 13)
        // do not crowd the ball carrier
        if (holder === this.user) {
          const d = Math.hypot(tx - holder.pos.x, tz - holder.pos.z)
          if (d < 5.5) tz += farSide * (5.5 - d)
        }
        sprint = Math.hypot(tx - p.pos.x, tz - p.pos.z) > 8 && b.pos.x * s > -8
        speedMult = 1.0
      } else if (p.role === 'MID') {
        const side = Math.abs(b.pos.z) < 1.5 ? (p.index % 2 ? 1 : -1) : -Math.sign(b.pos.z)
        tx = s * clamp(b.pos.x * s - 4.5, -halfL + 12, halfL - 9)
        tz = clamp(b.pos.z + side * 6.8, -17, 17)
        sprint = Math.hypot(tx - p.pos.x, tz - p.pos.z) > 9
      } else {
        // defenders push up behind the ball, staggered
        const stagger = p.slot === 1 ? 3.2 : 0
        tx = s * clamp(b.pos.x * s - 10 - stagger, -halfL + 12, halfL - 10)
        tz = lerp(anchor.z, b.pos.z + p.baseZ * 0.55, 0.5)
      }
    } else {
      // defending off-ball
      if (this.presser[team] === p) {
        // close down the carrier (or anticipate a loose pass)
        const lead = 0.16
        tx = holder.pos.x + holder.vel.x * lead
        tz = holder.pos.z + holder.vel.z * lead
        speedMult = 1.04
        sprint = Math.hypot(tx - p.pos.x, tz - p.pos.z) > 1.8
      } else {
        // mark the nearest dangerous opponent, staying goal-side
        let mark = null
        let markD = Infinity
        for (const o of this.teamPlayers[1 - team]) {
          if (o.isGK || o === holder) continue
          const dd = Math.hypot(o.pos.x - p.pos.x, o.pos.z - p.pos.z)
          // favour opponents near our own goal
          const danger = (halfL - Math.abs(o.pos.x)) * 0.12
          if (dd + danger < markD) {
            markD = dd + danger
            mark = o
          }
        }
        if (mark) {
          const ownGoalX = -s * halfL
          const gx = Math.sign(ownGoalX - mark.pos.x) || -s
          const mx = mark.pos.x + gx * 2.3
          const mz = mark.pos.z * 0.86
          tx = lerp(anchor.x, mx, 0.58)
          tz = lerp(anchor.z, mz, 0.58)
        }
        sprint = Math.hypot(tx - p.pos.x, tz - p.pos.z) > 11
      }
    }

    // keep a little distance from team-mates so the shape does not collapse
    tx = clamp(tx, -halfL + 1.5, halfL - 1.5)
    tz = clamp(tz, -halfW + 1.5, halfW - 1.5)

    const dx = tx - p.pos.x
    const dz = tz - p.pos.z
    const distT = Math.hypot(dx, dz)
    let speed = this._speedFor(p, sprint, speedMult)
    if (distT < 1.6) speed *= distT / 1.6
    let dvx = 0
    let dvz = 0
    if (distT > 0.12) {
      dvx = (dx / distT) * speed
      dvz = (dz / distT) * speed
    }
    // stamina
    if (sprint && distT > 1.2) {
      p.stamina = Math.max(0, p.stamina - 5.6 * dt)
      if (p.stamina <= 0.5) p.exhausted = true
    } else {
      p.stamina = Math.min(100, p.stamina + 7.5 * dt)
      if (p.exhausted && p.stamina > 26) p.exhausted = false
    }
    p.sprinting = sprint && distT > 1.2 && !p.exhausted && p.stamina > 0.5
    this._movePlayer(p, dvx, dvz, dt, 9)
    if (Math.hypot(p.vel.x, p.vel.z) > 0.4) this._face(p, p.vel.x, p.vel.z, dt, 10)
    else if (holder) this._face(p, holder.pos.x - p.pos.x, holder.pos.z - p.pos.z, dt, 5)
  }

  _updateGK(p, dt, time) {
    const b = this.ball
    const diff = this.diff
    const s = p.attackDir // direction away from own goal
    const ownGoalX = -s * halfL
    const keeper = p.team === 1 ? diff.keeper : 0.9
    p.ai.decisionT -= dt

    if (b.possessor === p) {
      p.ai.holdT += dt
      // set up a few metres off the line
      this._steerGK(p, ownGoalX + s * 3.6, clamp(b.pos.z, -2, 2), 2.4, dt)
      p.facing = dampAngle(p.facing, s === 1 ? Math.PI / 2 : -Math.PI / 2, 8, dt)
      p.sprinting = false
      if (p.ai.holdT > 0.95 + this.rand() * 0.1) this._gkDistribute(p)
      return
    }

    // If we just released the ball, don't instantly re-grab it
    if (this._lastKick.playerId === p.id && this.simTime - this._lastKick.time < 0.8) {
      // normal positioning
    }

    const gkLineX = ownGoalX + s * 1.0
    const incoming = b.vel.x * (ownGoalX - b.pos.x) > 0 && Math.hypot(b.vel.x, b.vel.z) > 3.5
    const tCross = incoming ? (gkLineX - b.pos.x) / b.vel.x : -1

    let tx
    let tz
    let speed
    let urgent = false
    if (incoming && tCross > -0.05 && tCross < 1.9) {
      // shot / cross towards goal: move to the predicted crossing point
      const zPred = clamp(b.pos.z + b.vel.z * Math.max(tCross, 0), -GOAL.halfW - 1.4, GOAL.halfW + 1.4)
      const yPred = b.pos.y + b.vel.y * Math.max(tCross, 0) - 0.5 * GRAVITY * tCross * tCross
      tx = gkLineX + s * clamp((0.9 - yPred) * 0.35, -0.25, 0.55)
      tz = zPred
      urgent = true
      speed = 8.4 * keeper + 1.6
      // dive animation when the ball is nearly there and out of reach
      const distB = Math.hypot(b.pos.x - p.pos.x, b.pos.z - p.pos.z)
      if (tCross < 0.36 && distB < 4.2 && Math.abs(zPred - p.pos.z) > 0.5 && p.tackleT < 0 && p.tackleCooldown <= 0) {
        p.triggerTackle()
        p.tackleCooldown = 0.9
        p.tackleWindow = 0
        p.tackleResolved = true
        p.slideVx = clamp((tx - p.pos.x) * 1.5, -2.4, 2.4)
        p.slideVz = Math.sign(zPred - p.pos.z) * 4.2
      }
    } else {
      // rush a loose ball in the box
      const ballInBox = Math.abs(b.pos.x - ownGoalX) < 10 && Math.abs(b.pos.z) < 14
      const dBall = Math.hypot(b.pos.x - p.pos.x, b.pos.z - p.pos.z)
      const ours = !b.possessor && (b.lastTouchTeam === p.team || dBall < 4.5)
      if (ballInBox && ours && !b.possessor && dBall < 6.5) {
        tx = clamp(b.pos.x, ownGoalX - 0.2, ownGoalX + s * 8.5)
        tz = b.pos.z
        urgent = true
        speed = 7.4 * keeper
      } else {
        const advance = clamp(1.35 + (halfL - Math.abs(b.pos.x)) * 0.085, 1.25, 4.8)
        tx = ownGoalX + s * advance
        tz = clamp(b.pos.z * 0.3, -2.9, 2.9)
        speed = 6.2
      }
    }

    // keep keeper inside the box-ish area
    tx = clamp(tx, ownGoalX - s * 0.3, ownGoalX + s * 9)
    tz = clamp(tz, -GOAL.halfW - 2.2, GOAL.halfW + 2.2)

    if (p.tackleT >= 0) {
      this._movePlayer(p, 0, 0, dt)
    } else {
      const dx = tx - p.pos.x
      const dz = tz - p.pos.z
      const d = Math.hypot(dx, dz)
      let dvx = 0
      let dvz = 0
      if (d > 0.06) {
        const sp = Math.min(speed * Math.min(1, d / 0.8 + 0.15), d * 14 + 0.4)
        dvx = (dx / d) * sp
        dvz = (dz / d) * sp
      }
      this._movePlayer(p, dvx, dvz, dt, urgent ? 16 : 9)
    }
    p.sprinting = urgent
    // face the ball
    this._face(p, b.pos.x - p.pos.x, b.pos.z - p.pos.z, dt, urgent ? 11 : 6)
    void time
  }

  _steerGK(p, tx, tz, speed, dt) {
    const dx = tx - p.pos.x
    const dz = tz - p.pos.z
    const d = Math.hypot(dx, dz)
    let dvx = 0
    let dvz = 0
    if (d > 0.08) {
      const sp = Math.min(speed, d * 8)
      dvx = (dx / d) * sp
      dvz = (dz / d) * sp
    }
    this._movePlayer(p, dvx, dvz, dt, 9)
  }

  _gkDistribute(p) {
    const b = this.ball
    if (b.possessor !== p) return
    // Prefer a safe pass to an open team-mate
    const best = this._bestAIPass(p, { maxDist: 36, minDist: 6 })
    if (best && best.score > 0.05) {
      this._executePass(p, best.mate, 0.5, this.diff.passErr * 0.6, { leader: { lead: Math.max(best.lead, 0.3) }, loft: best.mate.pos.x * p.attackDir > -8 })
      p.ai.holdT = 0
      p.ai.decisionT = 0.5
      return
    }
    // Hoof it upfield toward the forwards
    const s = p.attackDir
    const targetAdv = clamp((Math.random() - 0.5) * 10, -10, 10)
    const tx = s * 18 + s * targetAdv
    const tz = (this.rand() - 0.5) * 26
    let dx = tx - b.pos.x
    let dz = tz - b.pos.z
    const dist = Math.hypot(dx, dz) || 1
    dx /= dist
    dz /= dist
    const speed = 25
    const t = dist / speed
    const vy = clamp((3.2 - BALL_REST) / t + 0.5 * GRAVITY * t, 4, 10)
    p.triggerKick(0.32)
    this._kickBall(p, dx * speed, vy, dz * speed, { pass: true })
    this._pendingPass = null
    p.ai.holdT = 0
    p.ai.decisionT = 0.5
  }

  /* ====================================================================== */
  /*  Collisions & ball                                                     */
  /* ====================================================================== */

  _resolvePlayerCollisions() {
    const n = this.players.length
    for (let i = 0; i < n; i++) {
      const a = this.players[i]
      for (let j = i + 1; j < n; j++) {
        const c = this.players[j]
        if (a.isGK && c.isGK) continue
        let dx = c.pos.x - a.pos.x
        let dz = c.pos.z - a.pos.z
        let d = Math.hypot(dx, dz)
        const minD = 0.68
        if (d >= minD) continue
        if (d < 1e-4) {
          dx = 0.01
          dz = 0
          d = 0.01
        }
        const nx = dx / d
        const nz = dz / d
        const push = (minD - d) * 0.5
        const aSliding = a.tackleT >= 0
        const cSliding = c.tackleT >= 0
        if (aSliding && !cSliding) {
          c.pos.x += nx * push * 2
          c.pos.z += nz * push * 2
          if (a.tackleWindow > 0 && a.team !== c.team) c.stumbleT = Math.max(c.stumbleT, 0.3)
        } else if (cSliding && !aSliding) {
          a.pos.x -= nx * push * 2
          a.pos.z -= nz * push * 2
          if (c.tackleWindow > 0 && a.team !== c.team) a.stumbleT = Math.max(a.stumbleT, 0.3)
        } else if (!aSliding && !cSliding) {
          a.pos.x -= nx * push
          a.pos.z -= nz * push
          c.pos.x += nx * push
          c.pos.z += nz * push
        }
        this._clampPlayer(a)
        this._clampPlayer(c)
      }
    }
  }

  _updateBall(dt) {
    const b = this.ball
    let holder = b.possessor
    if (holder && !holder.isUser && !this.players.includes(holder)) holder = b.possessor = null
    if (holder && holder.stumbleT > 0) {
      // knocked off the ball
      b.possessor = null
      b.vel.set(holder.vel.x * 0.7, 0.7, holder.vel.z * 0.7)
      holder = null
    }
    if (holder) {
      const speed = Math.hypot(holder.vel.x, holder.vel.z)
      const fx = Math.sin(holder.facing)
      const fz = Math.cos(holder.facing)
      const rx = Math.cos(holder.facing)
      const rz = -Math.sin(holder.facing)
      let wobble = Math.sin(holder.runPhase) * (0.06 + 0.04 * clamp(speed / 7, 0, 1))
      if (holder.feintT >= 0) {
        const env = Math.sin(clamp(holder.feintT / 0.32, 0, 1) * Math.PI)
        wobble += holder.feintDir * 0.34 * env
      }
      const dist = 0.56 + clamp(speed, 0, 9) * 0.036 + (holder.charging > 0.01 ? 0.1 : 0)
      const tx = holder.pos.x + fx * dist + rx * wobble
      const tz = holder.pos.z + fz * dist + rz * wobble
      const k = 1 - Math.exp(-20 * dt)
      const px = b.pos.x
      const pz = b.pos.z
      b.pos.x += (tx - px) * k
      b.pos.z += (tz - pz) * k
      const ty = BALL_RADIUS + Math.abs(Math.sin(holder.runPhase)) * 0.035 * clamp(speed / 8, 0, 1)
      b.pos.y += (ty - b.pos.y) * (1 - Math.exp(-16 * dt))
      const inv = 1 / Math.max(dt, 1e-4)
      b.vel.set((b.pos.x - px) * inv, 0, (b.pos.z - pz) * inv)
      b.lastTouchTeam = holder.team
      b.lastTouchPlayer = holder.id
      b.inGoalNet = 0
      // roll the mesh
      const hs = Math.hypot(b.vel.x, b.vel.z)
      if (hs > 0.05) {
        tmpA.set(b.vel.z, 0, -b.vel.x).normalize()
        b.spinAxis.lerp(tmpA, 1 - Math.exp(-10 * dt)).normalize()
        b.mesh.rotateOnWorldAxis(b.spinAxis, (hs / b.radius) * dt)
      }
      b.mesh.position.copy(b.pos)
      b.syncShadow()
      return
    }

    // free ball: two substeps for reliable goal-line & post collisions
    for (let i = 0; i < 2; i++) {
      b.updateFree(dt / 2)
      b.collideGoals()
    }
    this._drainBallEvents()
    this._checkBallBounds()
  }

  _drainBallEvents() {
    const b = this.ball
    if (!b.events.length) return
    for (const ev of b.events) {
      if (ev.type === 'bounce') {
        const p = clamp(ev.impact / 10, 0.15, 1.4)
        this.effects.emitBallBounce(ev.x, ev.z, ev.impact, ev.vx, ev.vz)
        this.audio?.bounce(p)
        const dCam = Math.hypot(ev.x - this.user.pos.x, ev.z - this.user.pos.z)
        if (dCam < 0.75) this.cameraRig.addShake(0.08 * p)
      } else if (ev.type === 'post') {
        const p = clamp(ev.impact / 12, 0.2, 1.3)
        this.audio?.post(p)
        this.effects.emitStrike(ev.x, ev.z, 0.35, 0, 0)
        this.cameraRig.addShake(0.16 * p)
        this._emit('post', {})
      }
    }
    b.events.length = 0
  }

  _checkBallBounds() {
    if (this.state !== 'play') return
    const b = this.ball
    // ---- goal? ----
    if (Math.abs(b.pos.x) > halfL + 0.34 && Math.abs(b.pos.z) < GOAL.halfW - 0.02 && b.pos.y < GOAL.height - 0.02) {
      this._scoreGoal(b.pos.x > 0 ? 0 : 1)
      return
    }
    const outSide = Math.abs(b.pos.z) > halfW + 0.5
    const outEnd = Math.abs(b.pos.x) > halfL + 0.5
    if (!outSide && !outEnd) return

    const lastTeam = b.lastTouchTeam === 0 || b.lastTouchTeam === 1 ? b.lastTouchTeam : 0
    if (outSide || Math.abs(b.pos.z) > GOAL.halfW + 0.5) {
      if (outSide) {
        const team = 1 - lastTeam
        const z = Math.sign(b.pos.z) * (halfW - 0.3)
        const x = clamp(b.pos.x, -halfL + 4, halfL - 4)
        this._quickRestart('throw', team, x, z)
        return
      }
    }
    // behind the goal line, outside the frame
    const defendingTeam = b.pos.x > 0 ? 1 : 0
    if (lastTeam === defendingTeam) {
      const team = 1 - defendingTeam
      const cx = Math.sign(b.pos.x) * (halfL - 0.5)
      const cz = Math.sign(b.pos.z || 1) * (halfW - 0.5)
      this._quickRestart('corner', team, cx, cz)
    } else {
      this._quickRestart('goalkick', defendingTeam, 0, 0)
    }
  }

  _quickRestart(kind, team, x, z) {
    const b = this.ball
    const s = team === 0 ? 1 : -1
    let taker = null
    let bx = x
    let bz = z

    if (kind === 'goalkick') {
      const gk = this.gk[team]
      bx = -s * halfL + s * 5.6
      bz = (this.rand() - 0.5) * 4
      taker = gk
    } else if (kind === 'corner') {
      taker = this.teamPlayers[team].find((p) => p === this.user) || this.teamPlayers[team].find((p) => p.role === 'FWD' && !p.isGK) || this.teamPlayers[team].find((p) => !p.isGK)
    } else {
      // throw-in: closest outfield player of the restarting team
      let bestD = Infinity
      for (const p of this.teamPlayers[team]) {
        if (p.isGK) continue
        const d = Math.hypot(p.pos.x - x, p.pos.z - z)
        if (d < bestD) {
          bestD = d
          taker = p
        }
      }
    }
    if (!taker) taker = this.gk[team] || this.teamPlayers[team][0]

    // put the taker next to the ball, facing infield
    let faceX = s
    let faceZ = 0
    if (kind === 'throw') {
      faceX = -Math.sign(bz) * 0.2
      faceZ = -Math.sign(bz)
      bz -= Math.sign(bz) * 0.15
    } else if (kind === 'corner') {
      faceX = -s
      faceZ = -Math.sign(z)
      bx -= s * 0.55
      bz -= Math.sign(z) * 0.55
    } else {
      bx -= s * 0.8
    }
    // clear space around the taker
    for (const o of this.players) {
      if (o === taker) continue
      let dx = o.pos.x - bx
      let dz = o.pos.z - bz
      const d = Math.hypot(dx, dz)
      const minD = o.team === team ? 2.0 : 3.6
      if (d < minD) {
        if (d < 1e-3) {
          dx = -s
          dz = 0.01
        }
        const nd = Math.hypot(dx, dz)
        o.pos.x = bx + (dx / nd) * minD
        o.pos.z = bz + (dz / nd) * minD
        this._clampPlayer(o)
        o.vel.set(0, 0, 0)
      }
    }
    taker.place(bx, bz, Math.atan2(faceX, faceZ))
    taker.stumbleT = 0
    taker.tackleT = -1
    taker.feintT = -1
    taker.kickT = -1
    b.reset(bx, bz)
    b.giveTo(taker, bx + Math.sin(taker.facing) * 0.62, bz + Math.cos(taker.facing) * 0.62, BALL_RADIUS)
    b.lastTouchTeam = team
    b.lastTouchPlayer = taker.id
    taker.ai.holdT = 0
    taker.ai.decisionT = 0.3
    this._shot = null
    this._pendingPass = null
    this._lastKick = { playerId: -1, time: -10 }
    this.freezeT = Math.max(this.freezeT, taker.isUser ? 0.18 : 0.5)

    const labels = {
      throw: ['TOUCHE', `REMISE EN JEU · ${TEAMS[team].short}`],
      corner: ['CORNER', `${TEAMS[team].short} · COUP DE PIED CORNER`],
      goalkick: ['SORTIE DE BUT', `${TEAMS[team].short} · DÉGAGEMENT`],
    }
    const [text, kicker] = labels[kind]
    this._emit('toast', { text, kicker, tone: 'info' })
    this.audio?.whistle(0.1)
    void s
  }

  _resolvePickups() {
    if (this.state !== 'play') return
    const b = this.ball
    if (b.possessor) return
    let best = null
    let bestD = Infinity
    for (const p of this.players) {
      if (p.stumbleT > 0) continue
      if (p.tackleT >= 0 && p.tackleWindow <= 0) continue
      if (this._lastKick.playerId === p.id && this.simTime - this._lastKick.time < 0.36) continue
      const radius = p.isGK ? GK_PICKUP_RADIUS : p.isUser ? PICKUP_RADIUS + 0.04 : PICKUP_RADIUS
      const dx = b.pos.x - p.pos.x
      const dz = b.pos.z - p.pos.z
      const d = Math.hypot(dx, dz)
      if (d > radius) continue
      const maxY = p.isGK ? 2.45 : 1.3
      if (b.pos.y > maxY) continue
      const rel = Math.hypot(b.vel.x - p.vel.x, b.vel.y, b.vel.z - p.vel.z)
      if (!p.isGK && rel > 29) continue
      if (p.isGK && rel > 13) {
        // fast ball at the keeper: catch or parry
        if (d > radius * 0.95 && b.pos.y > 2.1) continue
        this._gkHandleShot(p, rel)
        return
      }
      if (d < bestD) {
        bestD = d
        best = p
      }
    }
    if (best) this._giveBall(best)
  }

  _giveBall(p) {
    const b = this.ball
    const prev = b.possessor
    if (prev === p) return
    b.giveTo(p, b.pos.x, b.pos.z, Math.min(b.pos.y, BALL_RADIUS + 0.12))
    // reset the ball height smoothly in the carry logic
    if (!p.isGK) b.pos.y = Math.max(BALL_RADIUS, Math.min(b.pos.y, 0.5))
    p.ai.holdT = 0
    p.ai.decisionT = 0.18 + this.rand() * 0.18
    p.charging = 0
    if (p.isGK) p.ai.decisionT = 0.4
    this._lastTouch = { team: p.team, playerId: p.id }

    // stats: saves & pass completion
    const shot = this._shot
    if (shot && this.simTime - shot.time < 3.0) {
      if (shot.onTarget && shot.team !== p.team && p.isGK) {
        this.stats.saves[p.team]++
        this._emit('save', { team: p.team, by: p.name })
        this.audio?.save()
      }
      this._shot = null
    }
    const pass = this._pendingPass
    if (pass) {
      if (pass.team === p.team && pass.playerId !== p.id) {
        this.stats.passesCompleted[p.team]++
        if (pass.team === 0) this.audio?.touch(0.5)
      }
      this._pendingPass = null
    }
    if (p.isUser) {
      // user collects the ball: cancel any pending tackle window
      this._emit('userBall', { won: true })
    } else if (prev && prev.isUser) {
      this._emit('userBall', { won: false })
    }
  }

  _gkHandleShot(gk, rel) {
    const b = this.ball
    const diff = this.diff
    const skill = gk.team === 1 ? diff.keeper : 0.9
    const chance = clamp(skill * clamp(1.22 - rel / 58, 0.3, 0.93), 0.14, 0.93)
    const shot = this._shot
    const wasOnTarget = shot && shot.onTarget && shot.team !== gk.team && this.simTime - shot.time < 3
    if (this.rand() < chance) {
      this._giveBall(gk)
      if (!wasOnTarget) {
        // still credit a save for a goal-bound effort that was flagged off target by a hair
        if (shot && shot.team !== gk.team) {
          this.stats.saves[gk.team]++
          this._emit('save', { team: gk.team, by: gk.name })
        }
      }
      this.audio?.save()
      this.cameraRig.addShake(0.12)
      return
    }
    // parry away from goal
    const s = gk.attackDir
    b.possessor = null
    b.vel.x = s * (5.2 + this.rand() * 5.5) + (this.rand() - 0.5) * 3
    b.vel.y = 2.0 + this.rand() * 2.4
    b.vel.z = (this.rand() - 0.5) * 13
    b.lastTouchTeam = gk.team
    b.lastTouchPlayer = gk.id
    this._lastKick = { playerId: gk.id, time: this.simTime }
    if (wasOnTarget) this.stats.saves[gk.team]++
    this._shot = null
    this.effects.emitStrike(b.pos.x, b.pos.z, 0.75, s, 0)
    this.cameraRig.addShake(0.2)
    this.audio?.save()
    this._emit('save', { team: gk.team, by: gk.name, parry: true })
  }

  /* ====================================================================== */
  /*  Footstep FX                                                           */
  /* ====================================================================== */

  _updateFootfx(dt) {
    for (const p of this.players) {
      const speed = Math.hypot(p.vel.x, p.vel.z)
      if (speed < 3.2 || p.stumbleT > 0) continue
      p._fxT -= dt
      if (p._fxT <= 0) {
        p._fxT = p.sprinting ? 0.17 : 0.26
        const fx = Math.sin(p.facing)
        const fz = Math.cos(p.facing)
        const footX = p.pos.x + fx * 0.25
        const footZ = p.pos.z + fz * 0.25
        if (p.sprinting) {
          this.effects.emitStrike(footX, footZ, 0.52, fx, fz)
        } else {
          this.effects.emitTurf(footX, footZ, { grass: 2, dirt: 2, power: 0.35, dirX: fx, dirZ: fz, spread: 0.7 })
        }
      }
      if (p.sprinting && speed > 6.4) {
        p._breathT -= dt
        if (p._breathT <= 0) {
          p._breathT = 0.34 + this.rand() * 0.2
          const fx = Math.sin(p.facing)
          const fz = Math.cos(p.facing)
          this.effects.emitBreath(p.pos.x + fx * 0.28, 1.62, p.pos.z + fz * 0.28, fx, fz)
        }
      }
    }
  }

  /* ====================================================================== */
  /*  Indicators                                                            */
  /* ====================================================================== */

  _updateIndicators(time) {
    const b = this.ball
    const holder = b.possessor
    const p = this.user
    const hasBall = holder === p

    // ball carrier ring
    if (holder && holder !== p && this.state === 'play') {
      const ring = this.carrierRing
      ring.visible = true
      ring.position.set(holder.pos.x, 0.045, holder.pos.z)
      const opponent = holder.team !== p.team
      const c = opponent ? [1.0, 0.45, 0.3] : [0.5, 1.15, 1.1]
      this.carrierRingMat.color.setRGB(c[0], c[1], c[2])
      const s = 1 + Math.sin(time * 5) * 0.06
      ring.scale.set(s, s, s)
      this.carrierRingMat.opacity = 0.42 + Math.sin(time * 5) * 0.12
    } else {
      this.carrierRing.visible = false
    }

    // aim chevron while charging
    const chargingShot = this.charge.shootActive && hasBall
    const chargingPass = this.charge.passActive && hasBall
    if (!chargingShot && !chargingPass) {
      this.aimGroup.visible = false
      return
    }
    let dx
    let dz
    if (chargingShot) {
      const aim = this._userAim()
      // show the assisted target direction
      const power = clamp(0.24 + 0.76 * this.charge.shoot, 0.24, 1)
      const sol = this._previewShotDir(p, aim.x, aim.z, power)
      dx = sol.x
      dz = sol.z
      this.aimMat.color.setRGB(2.4 + 0.9 * power, 1.45 - 0.5 * power, 0.3)
    } else {
      const aim = this._userAim()
      const cand = this._choosePassTarget(p, aim.x, aim.z)
      if (!cand) {
        this.aimGroup.visible = false
        return
      }
      const mate = cand.mate
      dx = mate.pos.x - p.pos.x
      dz = mate.pos.z - p.pos.z
      const l = Math.hypot(dx, dz) || 1
      dx /= l
      dz /= l
      this.aimMat.color.setRGB(0.45, 1.7, 1.6)
    }
    const reach = 1.75 + 0.55 * Math.sin(time * 7.5) * 0.15
    this.aimGroup.visible = true
    this.aimGroup.position.set(p.pos.x + dx * reach, 0.055, p.pos.z + dz * reach)
    this.aimGroup.rotation.y = Math.atan2(-dz, dx)
    this.aimMat.opacity = 0.55 + 0.32 * Math.sin(time * 9.5)
    const sc = 0.72 + (chargingShot ? this.charge.shoot * 0.45 : this.charge.pass * 0.35)
    this.aimGroup.scale.set(sc, sc, sc)
  }

  _previewShotDir(p, aimX, aimZ, power) {
    const b = this.ball
    const goalX = p.attackDir * halfL
    const dx0 = aimX
    const dz0 = aimZ
    const l = Math.hypot(dx0, dz0) || 1
    const dx = dx0 / l
    const dz = dz0 / l
    const toGoalX = goalX - b.pos.x
    const signToGoal = Math.sign(toGoalX) || 1
    if (dx * signToGoal > 0.28) {
      const along = toGoalX / dx
      if (along > 0) {
        const zAtLine = b.pos.z + dz * along
        if (Math.abs(zAtLine) < GOAL.halfW + 2.0) {
          const clamped = clamp(zAtLine, -GOAL.halfW + 0.5, GOAL.halfW - 0.5)
          const tz = lerp(zAtLine, clamped, 0.8)
          let tx = goalX - b.pos.x
          let tzz = tz - b.pos.z
          const dl = Math.hypot(tx, tzz) || 1
          return { x: tx / dl, z: tzz / dl }
        }
      }
    }
    void power
    return { x: dx, z: dz }
  }
}

function distanceToSideline(p, margin) {
  return Math.abs(p.pos.z) > halfW - margin
}
