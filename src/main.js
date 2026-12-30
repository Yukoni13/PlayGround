/**
 * RAFALE 360 — entry point.
 * Boots the renderer, builds the procedural stadium, wires the UI and runs
 * the simulation / camera / post-processing loop.
 */
import * as THREE from 'three'
import './style.css'
import { TEAMS, PITCH, DIFFICULTY, MATCH_DURATION } from './config.js'
import { clamp, formatClock } from './utils/math.js'
import { loadSky } from './render/environment.js'
import { createMaterialLibrary } from './render/materials.js'
import { PostFX } from './render/PostFX.js'
import { Stadium } from './world/Stadium.js'
import { Effects } from './fx/Particles.js'
import { Input } from './game/Input.js'
import { CameraRig } from './game/CameraRig.js'
import { Match } from './game/Match.js'
import { AudioEngine } from './audio/AudioEngine.js'

const $ = (id) => document.getElementById(id)
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const ui = {
  loading: $('loading'),
  loadingFill: $('loading-fill'),
  loadingStep: $('loading-step'),
  menu: $('menu'),
  posterMode: $('poster-mode'),
  segMode: $('seg-mode'),
  segDifficulty: $('seg-difficulty'),
  segQuality: $('seg-quality'),
  btnPlay: $('btn-play'),
  btnControls: $('btn-controls'),
  btnFullscreen: $('btn-fullscreen'),
  hud: $('hud'),
  hudHome: $('hud-home'),
  hudAway: $('hud-away'),
  hudClock: $('hud-clock'),
  hudPeriod: $('hud-period'),
  clockBox: document.querySelector('.scoreboard__clock'),
  possHome: $('poss-home'),
  possAway: $('poss-away'),
  toast: $('toast'),
  toastKicker: $('toast-kicker'),
  toastText: $('toast-text'),
  goalBanner: $('goal-banner'),
  goalKicker: $('goal-kicker'),
  goalTitle: $('goal-title'),
  goalSub: $('goal-sub'),
  hudRole: $('hud-role'),
  staminaBox: document.querySelector('.stamina'),
  staminaFill: $('stamina-fill'),
  staminaValue: $('stamina-value'),
  hudPossession: $('hud-possession'),
  hudModeTag: $('hud-mode-tag'),
  minimap: $('minimap'),
  charge: $('charge'),
  chargeLabel: $('charge-label'),
  chargePct: $('charge-pct'),
  chargeFill: $('charge-fill'),
  actionHint: $('action-hint'),
  btnPause: $('btn-pause'),
  touchStick: $('touch-stick'),
  touchKnob: $('touch-knob'),
  touchButtons: Array.from(document.querySelectorAll('[data-touch]')),
  pause: $('pause'),
  pauseScore: $('pause-score'),
  btnResume: $('btn-resume'),
  btnRestart: $('btn-restart'),
  btnPauseControls: $('btn-pause-controls'),
  btnQuit: $('btn-quit'),
  toggleAutoCam: $('toggle-autocam'),
  toggleAudio: $('toggle-audio'),
  fulltime: $('fulltime'),
  ftKicker: $('ft-kicker'),
  ftTitle: $('ft-title'),
  ftHome: $('ft-home'),
  ftAway: $('ft-away'),
  ftStats: $('ft-stats'),
  btnReplay: $('btn-replay'),
  btnFtMenu: $('btn-ft-menu'),
  controls: $('controls'),
  btnControlsClose: $('btn-controls-close'),
  fxFlash: $('fx-flash'),
  fatal: $('fatal'),
}
const hintSpans = Array.from(ui.actionHint.querySelectorAll('span'))

const QUALITY_KEYS = ['low', 'medium', 'high']
const SETTINGS_KEY = 'rafale360.settings'

const app = {
  booted: false,
  screen: 'menu', // menu | play | paused | fulltime
  settings: { mode: 5, difficulty: 'normal', autoCam: true, audio: true, quality: 'high' },
  // transient timers (seconds)
  toastT: 0,
  goalBannerT: 0,
  flashT: 0,
  hitValue: 0,
  fulltimeDelay: 0,
  pendingFulltime: null,
}

let renderer = null
let scene = null
let camera = null
let sky = null
let mats = null
let stadium = null
let effects = null
let postfx = null
let input = null
let cameraRig = null
let match = null
let audio = null
let minimapCtx = null

let lastFrame = 0
let elapsed = 0
let ready = false

/* ====================================================================== */
/*  Settings                                                              */
/* ====================================================================== */

function loadSettings() {
  const s = { mode: 5, difficulty: 'normal', autoCam: true, audio: true, quality: null }
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (raw) {
      const p = JSON.parse(raw)
      if (p && typeof p === 'object') {
        if (p.mode === 3 || p.mode === 5) s.mode = p.mode
        if (p.difficulty && DIFFICULTY[p.difficulty]) s.difficulty = p.difficulty
        if (typeof p.autoCam === 'boolean') s.autoCam = p.autoCam
        if (typeof p.audio === 'boolean') s.audio = p.audio
        if (QUALITY_KEYS.includes(p.quality)) s.quality = p.quality
      }
    }
  } catch {
    /* storage unavailable: keep defaults */
  }
  return s
}

function saveSettings() {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(app.settings))
  } catch {
    /* ignore */
  }
}

function syncSettingsUi() {
  for (const b of ui.segMode.querySelectorAll('button[data-mode]')) {
    b.classList.toggle('is-active', Number(b.dataset.mode) === app.settings.mode)
  }
  for (const b of ui.segDifficulty.querySelectorAll('button[data-difficulty]')) {
    b.classList.toggle('is-active', b.dataset.difficulty === app.settings.difficulty)
  }
  for (const b of ui.segQuality.querySelectorAll('button[data-quality]')) {
    b.classList.toggle('is-active', b.dataset.quality === app.settings.quality)
  }
  ui.toggleAutoCam.setAttribute('aria-pressed', String(app.settings.autoCam))
  ui.toggleAudio.setAttribute('aria-pressed', String(app.settings.audio))
  ui.posterMode.textContent = `${app.settings.mode} contre ${app.settings.mode}`
  ui.hudModeTag.textContent = `${app.settings.mode} c. ${app.settings.mode}`
}

/* ====================================================================== */
/*  Loading                                                               */
/* ====================================================================== */

function setLoading(pct, step) {
  if (ui.loadingFill) ui.loadingFill.style.width = `${clamp(pct, 0, 100)}%`
  if (step && ui.loadingStep) ui.loadingStep.textContent = step
}

function showFatal(err) {
  console.error('[RAFALE 360]', err)
  if (ui.fatal) {
    ui.fatal.textContent = `Impossible de lancer le match : ${err?.message || err}`
    ui.fatal.classList.remove('is-hidden')
  }
  ui.loading?.classList.add('is-hidden')
}

/* ====================================================================== */
/*  Boot                                                                  */
/* ====================================================================== */

function pickDefaultQuality(r) {
  let name = ''
  try {
    const gl = r.getContext()
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    name = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : ''
  } catch {
    /* ignore */
  }
  const soft = /swiftshader|llvmpipe|software|softpipe|basic render/i.test(name)
  app.gpuName = name
  if (soft) return 'medium'
  const coarse = window.matchMedia?.('(pointer: coarse)')?.matches
  if (coarse) return 'medium'
  if ((navigator.hardwareConcurrency || 8) <= 4) return 'medium'
  return 'high'
}

function maxPixelRatio() {
  const q = app.settings.quality
  return q === 'high' ? 1.6 : q === 'medium' ? 1.35 : 1
}

function onResize() {
  if (!renderer || !camera) return
  const w = Math.max(1, window.innerWidth)
  const h = Math.max(1, window.innerHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio()))
  renderer.setSize(w, h, false)
  camera.aspect = w / h
  camera.updateProjectionMatrix()
  cameraRig?.setAspect(camera.aspect)
  postfx?.setSize(w, h)
  stadium?.resize(w, h)
  effects?.setViewport(renderer.domElement.height, camera.fov)
}

async function boot() {
  requestAnimationFrame(frame)
  try {
    const stored = loadSettings()
    setLoading(6, 'INITIALISATION DU MOTEUR…')
    await wait(20)

    const canvas = $('scene')
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      stencil: false,
      depth: true,
      powerPreference: 'high-performance',
    })
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.04
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFShadowMap

    const params = new URLSearchParams(window.location.search)
    const urlQuality = params.get('quality')
    app.settings = {
      mode: stored.mode,
      difficulty: stored.difficulty,
      autoCam: stored.autoCam,
      audio: stored.audio,
      quality: QUALITY_KEYS.includes(urlQuality) ? urlQuality : stored.quality || pickDefaultQuality(renderer),
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio()))
    renderer.setSize(window.innerWidth, window.innerHeight, false)

    scene = new THREE.Scene()
    scene.name = 'RAFALE360'
    camera = new THREE.PerspectiveCamera(56, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 520)
    cameraRig = new CameraRig(camera)
    cameraRig.autoFollow = app.settings.autoCam
    cameraRig.setAspect(camera.aspect)

    // Make sure webfonts are ready before the stadium paints its canvas scoreboard.
    try {
      await Promise.race([document.fonts?.ready, wait(1500)])
    } catch {
      /* ignore */
    }

    setLoading(16, 'CIEL DU CRÉPUSCULE…')
    await wait(20)
    sky = await loadSky(renderer)

    setLoading(38, 'MATÉRIAUX & PELOUSE…')
    await wait(20)
    mats = createMaterialLibrary(sky, renderer)

    setLoading(62, 'CONSTRUCTION DU STADE…')
    await wait(20)
    stadium = new Stadium(renderer, scene, mats, sky, app.settings.quality)

    setLoading(80, 'JOUEURS & EFFETS…')
    await wait(20)
    effects = new Effects(scene)
    input = new Input(canvas)
    audio = new AudioEngine()
    audio.setEnabled(app.settings.audio)

    match = new Match({
      scene,
      mats,
      effects,
      stadium,
      cameraRig,
      input,
      audio,
      settings: { mode: app.settings.mode, difficulty: app.settings.difficulty, autoCam: app.settings.autoCam },
    })
    minimapCtx = ui.minimap.getContext('2d')

    setLoading(92, 'POST-TRAITEMENT…')
    await wait(20)
    postfx = new PostFX(renderer, scene, camera, { quality: app.settings.quality })

    wireUi()
    wireMatch()

    syncSettingsUi()
    onResize()
    window.addEventListener('resize', onResize)

    match.toMenu()
    cameraRig.enterMenu()
    cameraRig.autoFollow = app.settings.autoCam
    postfx.snapHistory()
    input.setEnabled(false)

    setLoading(100, 'PRÊT POUR LE COUP D’ENVOI')
    await wait(380)

    ui.loading.classList.add('is-hidden')
    app.booted = true
    ready = true
    lastFrame = performance.now()
    showMenu()
  } catch (err) {
    showFatal(err)
  }
}

/* ====================================================================== */
/*  UI wiring                                                             */
/* ====================================================================== */

function wireUi() {
  // Format + difficulty (menu)
  ui.segMode.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-mode]')
    if (!btn) return
    selectMode(Number(btn.dataset.mode) === 3 ? 3 : 5)
    audio?.ui()
  })
  ui.segDifficulty.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-difficulty]')
    if (!btn) return
    selectDifficulty(btn.dataset.difficulty)
    audio?.ui()
  })
  ui.segQuality.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-quality]')
    if (!btn) return
    selectQuality(btn.dataset.quality)
    audio?.ui()
  })

  ui.btnPlay.addEventListener('click', () => startMatch())
  ui.btnControls.addEventListener('click', () => openControls())
  ui.btnControlsClose.addEventListener('click', () => closeControls())
  ui.controls.addEventListener('click', (e) => {
    if (e.target === ui.controls) closeControls()
  })

  ui.btnFullscreen.addEventListener('click', async () => {
    audio?.ui()
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.()
      else await document.exitFullscreen?.()
    } catch {
      /* fullscreen may be blocked by the browser: ignore */
    }
  })
  document.addEventListener('fullscreenchange', () => {
    ui.btnFullscreen.querySelector('span').textContent = document.fullscreenElement ? '⤢' : '⛶'
    ui.btnFullscreen.title = document.fullscreenElement ? 'Quitter le plein écran' : 'Plein écran'
    onResize()
  })

  // HUD pause + pause panel
  ui.btnPause.addEventListener('click', () => pauseMatch())
  ui.btnResume.addEventListener('click', () => resumeMatch())
  ui.btnRestart.addEventListener('click', () => startMatch())
  ui.btnPauseControls.addEventListener('click', () => openControls())
  ui.btnQuit.addEventListener('click', () => quitToMenu())

  // Pause settings toggles
  ui.toggleAutoCam.addEventListener('click', () => {
    app.settings.autoCam = !app.settings.autoCam
    if (cameraRig) {
      cameraRig.autoFollow = app.settings.autoCam
      if (app.settings.autoCam) cameraRig.manualT = 99
    }
    ui.toggleAutoCam.setAttribute('aria-pressed', String(app.settings.autoCam))
    saveSettings()
    audio?.ui()
  })
  ui.toggleAudio.addEventListener('click', () => {
    app.settings.audio = !app.settings.audio
    audio?.setEnabled(app.settings.audio)
    if (app.settings.audio) {
      audio?.unlock()
      audio?.ui()
    }
    ui.toggleAudio.setAttribute('aria-pressed', String(app.settings.audio))
    saveSettings()
  })

  // Full time
  ui.btnReplay.addEventListener('click', () => startMatch())
  ui.btnFtMenu.addEventListener('click', () => quitToMenu())

  // Global hotkeys: Esc / P pause-resume, Escape closes the controls sheet.
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return
    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (!ui.controls.classList.contains('is-hidden')) {
        e.preventDefault()
        closeControls()
        return
      }
      if (match?.state === 'play') {
        e.preventDefault()
        pauseMatch()
      } else if (match?.state === 'paused') {
        e.preventDefault()
        resumeMatch()
      }
    }
  })

  // Audio can only start after a user gesture.
  const unlockAudio = () => audio?.unlock()
  window.addEventListener('pointerdown', unlockAudio, { passive: true })
  window.addEventListener('keydown', unlockAudio)

  // Mouse-look capture when clicking on the pitch (drag-to-look remains the fallback).
  $('scene').addEventListener('click', () => {
    if (match?.state === 'play' && input?.enabled && !input.pointerLocked && !input.hasTouch) input.requestLock()
  })

  // Resume automatically pauses the match when the tab is hidden.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && match?.state === 'play' && app.fulltimeDelay <= 0) pauseMatch()
  })

  // Touch support
  const touchCapable = (navigator.maxTouchPoints || 0) > 0 || window.matchMedia?.('(pointer: coarse)')?.matches
  if (touchCapable) document.body.classList.add('is-touch')
  window.addEventListener(
    'touchstart',
    () => {
      document.body.classList.add('is-touch')
      if (input) input.hasTouch = true
    },
    { passive: true },
  )
  input.bindTouch({ stick: ui.touchStick, knob: ui.touchKnob, buttons: ui.touchButtons })

  // Pointer lock events
  input.onLockChange = (locked) => {
    if (!locked && match?.state === 'play' && app.fulltimeDelay <= 0) pauseMatch()
  }

  // Background click on pause overlay closes nothing; keyboard focus helpers
  window.addEventListener('blur', () => {
    if (match?.state === 'play') input.clearTransient()
  })
}

function wireMatch() {
  match.onEvent = (type, payload) => {
    switch (type) {
      case 'goal':
        onGoal(payload)
        break
      case 'kickoff':
        hideGoalBanner()
        break
      case 'fulltime':
        onFulltime(payload)
        break
      case 'toast':
        showToast(payload)
        break
      case 'shot':
        if (payload.power > 0.65) app.hitValue = Math.max(app.hitValue, 0.12)
        break
      case 'post':
        app.hitValue = Math.max(app.hitValue, 0.2)
        break
      case 'save':
        app.hitValue = Math.max(app.hitValue, 0.1)
        break
      default:
        break
    }
  }
}

/* ====================================================================== */
/*  Settings actions                                                      */
/* ====================================================================== */

function selectMode(mode) {
  const next = mode === 3 ? 3 : 5
  app.settings.mode = next
  if (match && match.mode !== next) match.setMode(next)
  syncSettingsUi()
  saveSettings()
  // fresh menu backdrop with the right number of players
  refreshMenuHudCache()
}

function selectDifficulty(key) {
  if (!DIFFICULTY[key]) return
  app.settings.difficulty = key
  match?.setDifficulty(key)
  syncSettingsUi()
  saveSettings()
}

function selectQuality(key) {
  if (!QUALITY_KEYS.includes(key)) return
  if (key === app.settings.quality) return
  app.settings.quality = key
  postfx?.setQuality(key)
  onResize()
  syncSettingsUi()
  saveSettings()
}

/* ====================================================================== */
/*  Screen flow                                                           */
/* ====================================================================== */

function showMenu() {
  app.screen = 'menu'
  ui.loading.classList.add('is-hidden')
  ui.menu.classList.remove('is-hidden')
  ui.hud.classList.add('is-hidden')
  ui.pause.classList.add('is-hidden')
  ui.fulltime.classList.add('is-hidden')
  ui.controls.classList.add('is-hidden')
}

function hidePauseAndFulltime() {
  ui.pause.classList.add('is-hidden')
  ui.fulltime.classList.add('is-hidden')
  ui.controls.classList.add('is-hidden')
}

function startMatch() {
  if (!ready) return
  audio?.unlock()
  audio?.ui()
  document.activeElement?.blur?.()

  hidePauseAndFulltime()
  ui.loading.classList.add('is-hidden')
  ui.menu.classList.add('is-hidden')
  ui.hud.classList.remove('is-hidden')

  // Clear transient overlays
  hideGoalBanner(true)
  ui.toast.classList.remove('is-on')
  app.toastT = 0
  ui.charge.classList.remove('is-on', 'is-pass', 'is-sweet')
  ui.fxFlash.classList.remove('is-on')
  app.flashT = 0
  app.hitValue = 0
  app.fulltimeDelay = 0
  app.pendingFulltime = null
  hudCache.chargeKey = 'off'

  match.setDifficulty(app.settings.difficulty)
  if (match.mode !== app.settings.mode) match.setMode(app.settings.mode)
  match.startMatch()

  cameraRig.autoFollow = app.settings.autoCam
  cameraRig.attackYaw = 0
  cameraRig.manualT = 99
  cameraRig.userPos.set(match.user.pos.x, 0, match.user.pos.z)
  cameraRig.ball.copy(match.ball.pos)
  cameraRig.enterPlay(match.user.pos)
  postfx.snapHistory()

  input.setEnabled(true)
  input.clearTransient()
  app.screen = 'play'
  refreshMenuHudCache()
  updateHud(0, true)
  input.requestLock()
}

function refreshMenuHudCache() {
  hudCache.home = -1
  hudCache.away = -1
  hudCache.clock = ''
  hudCache.period = ''
  hudCache.poss = -1
  hudCache.stamina = -1
  hudCache.low = null
  hudCache.chipKey = ''
  hudCache.hintKey = ''
  hudCache.chargeKey = ''
  hudCache.urgent = null
}

function pauseMatch() {
  if (!match || match.state !== 'play' || app.fulltimeDelay > 0) return
  match.pause()
  app.screen = 'paused'
  ui.pauseScore.innerHTML = `AMBRE FC <strong>${match.score[0]} — ${match.score[1]}</strong> MARÉE FC`
  ui.hud.classList.add('is-hidden')
  ui.pause.classList.remove('is-hidden')
  ui.charge.classList.remove('is-on', 'is-pass', 'is-sweet')
  input.setEnabled(false)
  input.exitLock()
  audio?.ui()
}

function resumeMatch() {
  if (!match || match.state !== 'paused') return
  hidePauseAndFulltime()
  ui.hud.classList.remove('is-hidden')
  app.screen = 'play'
  match.resume()
  input.setEnabled(true)
  input.clearTransient()
  refreshMenuHudCache()
  updateHud(0, true)
  audio?.ui()
  audio?.unlock()
  input.requestLock()
}

function quitToMenu() {
  if (!match) return
  document.activeElement?.blur?.()
  hidePauseAndFulltime()
  app.screen = 'menu'
  app.fulltimeDelay = 0
  app.pendingFulltime = null
  hideGoalBanner(true)
  ui.toast.classList.remove('is-on')
  app.toastT = 0
  ui.charge.classList.remove('is-on', 'is-pass', 'is-sweet')
  input.setEnabled(false)
  input.exitLock()
  match.toMenu()
  cameraRig.enterMenu()
  cameraRig.autoFollow = app.settings.autoCam
  postfx.snapHistory()
  refreshMenuHudCache()
  showMenu()
  syncSettingsUi()
  audio?.ui()
}

function openControls() {
  ui.controls.classList.remove('is-hidden')
  audio?.ui()
  ui.btnControlsClose.focus?.({ preventScroll: true })
}

function closeControls() {
  if (ui.controls.classList.contains('is-hidden')) return
  ui.controls.classList.add('is-hidden')
  audio?.ui()
  if (app.screen === 'menu') ui.btnControls.focus?.({ preventScroll: true })
  else if (app.screen === 'paused') ui.btnPauseControls.focus?.({ preventScroll: true })
}

/* ====================================================================== */
/*  Match events → HUD                                                    */
/* ====================================================================== */

function showToast({ text = '', kicker = 'TEMPS FORT', tone = 'info', short = false } = {}) {
  if (!text) return
  ui.toastKicker.textContent = kicker
  ui.toastText.textContent = text
  ui.toast.classList.toggle('is-danger', tone === 'danger')
  ui.toast.classList.add('is-on')
  app.toastT = short ? 1.5 : 2.3
}

function hideGoalBanner(silent = false) {
  if (!silent) ui.goalBanner.classList.remove('is-on')
  ui.goalBanner.classList.remove('is-on')
  ui.goalBanner.setAttribute('aria-hidden', 'true')
  app.goalBannerT = 0
}

function onGoal(p) {
  const [h, a] = p.score
  const color = p.ownGoal ? '#ff5a45' : TEAMS[p.team].primary
  ui.goalBanner.style.setProperty('--gb', color)

  let kicker = 'BUT'
  if (p.ownGoal) kicker = 'CONTRE SON CAMP'
  else if (p.score[1 - p.team] === 0) kicker = p.score[p.team] === 1 ? 'OUVERTURE DU SCORE' : 'BUT'
  else if (h === a) kicker = 'ÉGALISATION'
  else if (p.score[p.team] === p.score[1 - p.team] + 1) kicker = 'AVANTAGE'
  else kicker = 'BUT'

  ui.goalKicker.textContent = `${kicker} · ${TEAMS[p.team].short}`
  ui.goalTitle.textContent = 'BUT !'
  ui.goalTitle.style.color = p.ownGoal ? '#ffd2c9' : '#fff8ea'
  ui.goalSub.textContent = `${String(p.scorer).toUpperCase()} · ${p.minute}${p.minute === 1 ? 're' : 'e'} MINUTE · ${TEAMS[0].short} ${h} — ${a} ${TEAMS[1].short}`

  // restart the pop animation
  ui.goalTitle.style.animation = 'none'
  void ui.goalTitle.offsetWidth
  ui.goalTitle.style.animation = ''

  ui.goalBanner.classList.add('is-on')
  ui.goalBanner.setAttribute('aria-hidden', 'false')
  app.goalBannerT = 3.5
  ui.toast.classList.remove('is-on')
  app.toastT = 0

  // screen flash + grade hit
  ui.fxFlash.classList.add('is-on')
  app.flashT = 0.16
  app.hitValue = Math.max(app.hitValue, 0.62)
}

function onFulltime(payload) {
  app.pendingFulltime = payload
  app.fulltimeDelay = 1.25
  app.screen = 'fulltime'
  input.setEnabled(false)
  input.exitLock()
  ui.charge.classList.remove('is-on', 'is-pass', 'is-sweet')
  ui.toast.classList.remove('is-on')
  app.toastT = 0
}

function statRow(label, left, right, w0, w1) {
  const total = w0 + w1
  const p0 = total > 0 ? clamp((w0 / total) * 100, 0, 100) : 50
  const p1 = 100 - p0
  const dim = total > 0 ? 1 : 0.45
  return (
    `<div class="ft-stat">` +
    `<div class="ft-stat__head"><b style="color:#ffc35a">${left}</b><span>${label}</span><b style="color:#63e3dc">${right}</b></div>` +
    `<div class="ft-stat__bar" style="opacity:${dim}"><span style="width:${p0}%"></span><span style="width:${p1}%"></span></div>` +
    `</div>`
  )
}

function buildStatsHtml(s) {
  return [
    statRow('POSSESSION', `${s.possession[0]} %`, `${s.possession[1]} %`, s.possession[0], s.possession[1]),
    statRow('TIRS', s.shots[0], s.shots[1], s.shots[0], s.shots[1]),
    statRow('TIRS CADRÉS', s.onTarget[0], s.onTarget[1], s.onTarget[0], s.onTarget[1]),
    statRow('PASSES RÉUSSIES', `${s.passesCompleted[0]}/${s.passes[0]}`, `${s.passesCompleted[1]}/${s.passes[1]}`, s.passesCompleted[0], s.passesCompleted[1]),
    statRow('TACLES', s.tackles[0], s.tackles[1], s.tackles[0], s.tackles[1]),
    statRow('ARRÊTS', s.saves[0], s.saves[1], s.saves[0], s.saves[1]),
  ].join('')
}

function showFulltime(p) {
  if (!p) return
  const [h, a] = p.score
  ui.ftKicker.textContent = 'TEMPS ÉCOULÉ · MI-TEMPS UNIQUE'
  ui.ftTitle.textContent = p.winner === 0 ? 'VICTOIRE AMBRE FC' : p.winner === 1 ? 'VICTOIRE MARÉE FC' : 'MATCH NUL'
  ui.ftTitle.style.color = p.winner === 0 ? '#ffc35a' : p.winner === 1 ? '#63e3dc' : '#fff6e4'
  ui.ftHome.textContent = String(h)
  ui.ftAway.textContent = String(a)
  ui.ftStats.innerHTML = buildStatsHtml(p.stats)
  ui.hud.classList.add('is-hidden')
  ui.pause.classList.add('is-hidden')
  ui.fulltime.classList.remove('is-hidden')
  refreshMenuHudCache()
}

/* ====================================================================== */
/*  HUD                                                                   */
/* ====================================================================== */

const hudCache = {
  home: -1,
  away: -1,
  clock: '',
  period: '',
  urgent: null,
  poss: -1,
  stamina: -1,
  low: null,
  chipKey: '',
  hintKey: '',
  chargeKey: '',
}

function bumpScore(el) {
  el.classList.remove('is-bump')
  void el.offsetWidth
  el.classList.add('is-bump')
}

function updateHud(dt, force = false) {
  if (!match) return
  const m = match

  // ---- score ----
  const h = m.score[0]
  const a = m.score[1]
  if (h !== hudCache.home) {
    if (hudCache.home !== -1 && h > hudCache.home) bumpScore(ui.hudHome)
    ui.hudHome.textContent = String(h)
    hudCache.home = h
  }
  if (a !== hudCache.away) {
    if (hudCache.away !== -1 && a > hudCache.away) bumpScore(ui.hudAway)
    ui.hudAway.textContent = String(a)
    hudCache.away = a
  }

  // ---- clock + period ----
  const clock = formatClock(m.state === 'menu' ? MATCH_DURATION : m.timeLeft)
  if (clock !== hudCache.clock) {
    ui.hudClock.textContent = clock
    hudCache.clock = clock
  }
  let period = 'MI-TEMPS UNIQUE'
  if (m.state === 'goal') period = 'BUT !'
  else if (m.state === 'paused') period = 'PAUSE'
  else if (m.state === 'fulltime') period = 'TEMPS ÉCOULÉ'
  else if (m.state === 'menu') period = 'MI-TEMPS UNIQUE'
  else if (m.freezeT > 0) period = 'COUP D’ENVOI'
  else if (m.timeLeft <= 15) period = 'DERNIÈRES SECONDES'
  if (period !== hudCache.period) {
    ui.hudPeriod.textContent = period
    hudCache.period = period
  }
  const urgent = m.state === 'play' && m.timeLeft <= 15 && m.timeLeft > 0 && m.freezeT <= 0
  if (urgent !== hudCache.urgent) {
    ui.clockBox.classList.toggle('is-urgent', urgent)
    hudCache.urgent = urgent
  }

  // ---- possession bar ----
  let p0 = 50
  if (m.state !== 'menu') {
    const s = m.stats.possession
    const total = s[0] + s[1]
    p0 = total > 0.05 ? Math.round((s[0] / total) * 100) : 50
  }
  if (p0 !== hudCache.poss) {
    ui.possHome.style.width = `${p0}%`
    ui.possAway.style.width = `${100 - p0}%`
    hudCache.poss = p0
  }

  // ---- stamina ----
  const user = m.user
  if (user) {
    const st = Math.round(clamp(user.stamina, 0, 100))
    if (st !== hudCache.stamina) {
      ui.staminaFill.style.width = `${clamp(user.stamina, 0, 100).toFixed(1)}%`
      ui.staminaValue.textContent = String(st)
      hudCache.stamina = st
    }
    const low = !!user.exhausted || user.stamina < 28
    if (low !== hudCache.low) {
      ui.staminaBox.classList.toggle('is-low', low)
      hudCache.low = low
    }
  }

  // ---- possession chip + contextual hints ----
  const holder = m.ball.possessor
  let chipText = 'BALLON LIBRE'
  let chipCls = ''
  let hint
  if (m.state === 'menu') {
    chipText = 'PRÊT'
    chipCls = ''
    hint = { key: 'ball', items: [['Espace', 'Tir', true], ['F', 'Passe', true], ['C', 'Feinte', true]] }
  } else if (holder === user) {
    chipText = 'BALLON'
    chipCls = 'is-on'
    hint = { key: 'ball', items: [['Espace', 'Tir', true], ['F', 'Passe', true], ['C', 'Feinte', true]] }
  } else if (holder && holder.team === user.team) {
    chipText = 'APPUI'
    chipCls = 'is-on'
    hint = { key: 'support', items: [['Espace', 'Tacle', false], ['F', 'Presser', false], ['C', 'Feinte', false]] }
  } else if (holder) {
    chipText = 'DÉFENSE'
    chipCls = 'is-def'
    hint = { key: 'defend', items: [['Espace', 'Tacle', true], ['F', 'Presser', true], ['C', 'Feinte', false]] }
  } else {
    hint = { key: 'loose', items: [['Espace', 'Tacle', true], ['F', 'Presser', false], ['C', 'Feinte', false]] }
  }
  const chipKey = `${chipText}|${chipCls}`
  if (chipKey !== hudCache.chipKey) {
    ui.hudPossession.textContent = chipText
    ui.hudPossession.className = `player-card__state${chipCls ? ` ${chipCls}` : ''}`
    hudCache.chipKey = chipKey
  }
  if (hint.key !== hudCache.hintKey) {
    hint.items.forEach(([key, label, on], i) => {
      const span = hintSpans[i]
      if (!span) return
      span.innerHTML = `<kbd>${key}</kbd> ${label}`
      span.classList.toggle('is-off', !on)
    })
    hudCache.hintKey = hint.key
  }

  // ---- charge bar ----
  const shootOn = m.charge.shootActive && holder === user && m.state === 'play'
  const passOn = m.charge.passActive && holder === user && m.state === 'play'
  if (!shootOn && !passOn) {
    if (hudCache.chargeKey !== 'off') {
      ui.charge.classList.remove('is-on', 'is-pass', 'is-sweet')
      hudCache.chargeKey = 'off'
    }
  } else {
    const val = clamp(shootOn ? m.charge.shoot : m.charge.pass, 0, 1)
    const pct = Math.round(val * 100)
    const sweet = shootOn && val >= 0.72 && val <= 0.92
    const key = `${shootOn ? 'shot' : 'pass'}:${pct}:${sweet ? 1 : 0}`
    if (key !== hudCache.chargeKey) {
      ui.charge.classList.add('is-on')
      ui.charge.classList.toggle('is-pass', passOn)
      ui.charge.classList.toggle('is-sweet', sweet)
      ui.chargeLabel.textContent = shootOn ? (sweet ? 'PUISSANCE DU TIR · IDÉAL' : 'PUISSANCE DU TIR') : 'PUISSANCE DE LA PASSE'
      ui.chargePct.textContent = `${pct}%`
      ui.chargeFill.style.width = `${pct}%`
      hudCache.chargeKey = key
    }
  }
  void dt
  void force
}

/* ====================================================================== */
/*  Minimap                                                               */
/* ====================================================================== */

function drawMinimap() {
  if (!minimapCtx || !match) return
  const ctx = minimapCtx
  const c = ui.minimap
  const W = c.width
  const H = c.height
  const { halfL, halfW, boxDepth, boxHalfW, sixDepth, sixHalfW, centerR, spotDist } = PITCH
  const pad = 9
  const x0 = pad
  const y0 = pad
  const x1 = W - pad
  const y1 = H - pad
  const ex = halfL + 2.2
  const ez = halfW + 2.8
  const sx = (x1 - x0) / (2 * ex)
  const sz = (y1 - y0) / (2 * ez)
  const mx = (x) => (x0 + x1) / 2 + x * sx
  const mz = (z) => (y0 + y1) / 2 + z * sz

  ctx.clearRect(0, 0, W, H)
  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#17372c')
  bg.addColorStop(1, '#0b211a')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  // pitch + mowing stripes
  const rx0 = mx(-halfL)
  const rx1 = mx(halfL)
  const rz0 = mz(-halfW)
  const rz1 = mz(halfW)
  ctx.fillStyle = '#123a2a'
  ctx.fillRect(rx0, rz0, rx1 - rx0, rz1 - rz0)
  const stripes = 8
  for (let i = 0; i < stripes; i++) {
    if (i % 2) continue
    ctx.fillStyle = 'rgba(255,255,255,0.04)'
    ctx.fillRect(rx0 + ((rx1 - rx0) * i) / stripes, rz0, (rx1 - rx0) / stripes, rz1 - rz0)
  }

  // markings
  ctx.lineWidth = 1.1
  ctx.strokeStyle = 'rgba(247,238,220,0.52)'
  ctx.strokeRect(rx0, rz0, rx1 - rx0, rz1 - rz0)
  const midX = (rx0 + rx1) / 2
  const midZ = (rz0 + rz1) / 2
  ctx.beginPath()
  ctx.moveTo(midX, rz0)
  ctx.lineTo(midX, rz1)
  ctx.stroke()
  ctx.beginPath()
  ctx.ellipse(midX, midZ, centerR * sx, centerR * sz, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.fillStyle = 'rgba(247,238,220,0.65)'
  ctx.beginPath()
  ctx.arc(midX, midZ, 1.5, 0, Math.PI * 2)
  ctx.fill()
  for (const s of [-1, 1]) {
    const bx = s < 0 ? rx0 : rx1 - boxDepth * sx
    ctx.strokeRect(bx, mz(-boxHalfW), boxDepth * sx, 2 * boxHalfW * sz)
    const gx = s < 0 ? rx0 : rx1 - sixDepth * sx
    ctx.strokeRect(gx, mz(-sixHalfW), sixDepth * sx, 2 * sixHalfW * sz)
    ctx.beginPath()
    ctx.arc(mx(s * (halfL - spotDist)), midZ, 1.4, 0, Math.PI * 2)
    ctx.fill()
  }

  // camera view cone from the controlled player
  const u = match.user
  if (u) {
    const ux = mx(u.pos.x)
    const uz = mz(u.pos.z)
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(ux, uz)
    ctx.arc(ux, uz, 34, cameraRig.yaw - 0.52, cameraRig.yaw + 0.52)
    ctx.closePath()
    const cone = ctx.createRadialGradient(ux, uz, 2, ux, uz, 34)
    cone.addColorStop(0, 'rgba(255,246,224,0.26)')
    cone.addColorStop(1, 'rgba(255,246,224,0)')
    ctx.fillStyle = cone
    ctx.fill()
    ctx.restore()
  }

  // players
  for (const p of match.players) {
    const x = mx(p.pos.x)
    const y = mz(p.pos.z)
    if (p === u) continue
    ctx.beginPath()
    ctx.arc(x, y, p.isGK ? 2.6 : 3.1, 0, Math.PI * 2)
    ctx.fillStyle = p.isGK ? (p.team === 0 ? '#d8ef38' : '#ff6a45') : p.team === 0 ? '#f5a623' : '#17b5b2'
    ctx.fill()
    ctx.lineWidth = 1
    ctx.strokeStyle = 'rgba(5,9,17,0.78)'
    ctx.stroke()
  }
  if (u) {
    const x = mx(u.pos.x)
    const y = mz(u.pos.z)
    ctx.beginPath()
    ctx.arc(x, y, 6, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(245,166,35,0.28)'
    ctx.fill()
    ctx.beginPath()
    ctx.arc(x, y, 3.4, 0, Math.PI * 2)
    ctx.fillStyle = '#fff8ea'
    ctx.fill()
    ctx.lineWidth = 1.7
    ctx.strokeStyle = '#f5a623'
    ctx.stroke()
  }

  // ball
  const bx = mx(clamp(match.ball.pos.x, -halfL - 3, halfL + 3))
  const by = mz(clamp(match.ball.pos.z, -halfW - 3, halfW + 3))
  ctx.beginPath()
  ctx.arc(bx, by, 2.8, 0, Math.PI * 2)
  ctx.fillStyle = '#ffffff'
  ctx.fill()
  ctx.lineWidth = 1.2
  ctx.strokeStyle = '#0a1220'
  ctx.stroke()
}

/* ====================================================================== */
/*  Frame loop                                                            */
/* ====================================================================== */

function updateExcitement() {
  if (!audio) return
  let e = 0.16
  if (match.state === 'menu') e = 0.16
  else if (match.state === 'paused') e = 0.05
  else if (match.state === 'goal') e = 1
  else if (match.state === 'fulltime') e = 0.4 + (match.score[0] !== match.score[1] ? 0.3 : 0)
  else {
    const bx = match.ball.pos.x
    const nearGoal = Math.max(0, 1 - Math.min(Math.abs(bx - 36), Math.abs(bx + 36)) / 26)
    const late = match.timeLeft < 20 ? 0.24 : 0
    const contested = match.ball.possessor ? 0.12 : 0.04
    e = 0.24 + nearGoal * 0.45 + late + contested
  }
  audio.setExcitement(e)
}

let excitementAcc = 0
let minimapAcc = 0

function tick(dt, time) {
  // ---- transient timers ----
  if (app.toastT > 0) {
    app.toastT -= dt
    if (app.toastT <= 0) ui.toast.classList.remove('is-on')
  }
  if (app.goalBannerT > 0) {
    app.goalBannerT -= dt
    if (app.goalBannerT <= 0) hideGoalBanner()
  }
  if (app.flashT > 0) {
    app.flashT -= dt
    if (app.flashT <= 0) ui.fxFlash.classList.remove('is-on')
  }
  if (app.hitValue > 0.001) app.hitValue *= Math.exp(-5.5 * dt)
  else app.hitValue = 0

  // ---- camera-relative keyboard orbit (A/E on AZERTY, Q/E on QWERTY) ----
  if (match.state === 'play' && input.enabled) {
    let orbit = 0
    if (input.isDown('KeyQ')) orbit -= 1
    if (input.isDown('KeyE')) orbit += 1
    if (orbit !== 0) cameraRig.orbit(orbit * 2.0, dt)
  }

  // ---- simulation ----
  cameraRig.userPos.set(match.user.pos.x, 0, match.user.pos.z)
  cameraRig.ball.copy(match.ball.pos)
  cameraRig.attackYaw = 0

  match.update(dt, time)
  if (match.state === 'fulltime' || match.state === 'menu') effects.update(dt)

  if (app.fulltimeDelay > 0) {
    app.fulltimeDelay -= dt
    if (app.fulltimeDelay <= 0) {
      const payload = app.pendingFulltime
      app.pendingFulltime = null
      showFulltime(payload)
    }
  }

  // ---- camera, world, post-processing ----
  cameraRig.update(dt, time, input)
  stadium.update(dt, time, camera)
  postfx.setHit(app.hitValue)
  postfx.render(dt, cameraRig)

  // ---- HUD ----
  if (!ui.hud.classList.contains('is-hidden')) {
    updateHud(dt)
    minimapAcc += dt
    if (minimapAcc >= 0.05) {
      minimapAcc = 0
      drawMinimap()
    }
  }

  // ---- ambience ----
  excitementAcc += dt
  if (excitementAcc >= 0.2) {
    excitementAcc = 0
    updateExcitement()
  }

  input.endFrame()
}

function frame(now) {
  requestAnimationFrame(frame)
  if (!app.booted) {
    lastFrame = now
    return
  }
  let dt = (now - lastFrame) / 1000
  lastFrame = now
  if (!(dt > 0)) dt = 1 / 60
  if (dt > 0.1) dt = 0.1
  elapsed += dt
  try {
    tick(dt, elapsed)
  } catch (err) {
    console.error('[RAFALE 360] tick error', err)
  }
}

/* ====================================================================== */
/*  Debug / verification hooks                                            */
/* ====================================================================== */

window.__RAFALE__ = {
  get match() {
    return match
  },
  get cameraRig() {
    return cameraRig
  },
  get postfx() {
    return postfx
  },
  get stadium() {
    return stadium
  },
  get renderer() {
    return renderer
  },
  get input() {
    return input
  },
  get audio() {
    return audio
  },
  get settings() {
    return app.settings
  },
  get app() {
    return app
  },
  startMatch,
  pauseMatch,
  resumeMatch,
  quitToMenu,
  selectMode,
  selectDifficulty,
  selectQuality,
}

boot()
