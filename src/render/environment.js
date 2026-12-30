import * as THREE from 'three'
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js'

/**
 * Loads the late-afternoon HDRI and turns it into a PMREM environment.
 * The sun in belfast_sunset_puresky sits at u≈0.604, v≈0.511, which maps to
 * an azimuth of ~37° from +X towards +Z (low above the horizon).
 */
export async function loadSky(renderer) {
  const url = `${import.meta.env.BASE_URL}hdri/belfast_sunset_puresky_1k.hdr`
  const loader = new RGBELoader()
  let hdr
  try {
    hdr = await loader.loadAsync(url)
  } catch (err) {
    console.warn('[RAFALE] HDRI indisponible, ciel procédural de secours.', err)
    hdr = createFallbackSky()
  }
  hdr.mapping = THREE.EquirectangularReflectionMapping
  hdr.colorSpace = THREE.LinearSRGBColorSpace

  const pmrem = new THREE.PMREMGenerator(renderer)
  pmrem.compileEquirectangularShader()
  const envRT = pmrem.fromEquirectangular(hdr)
  pmrem.dispose()

  // A procedural golden-hour sky for the visible backdrop: deep violet zenith,
  // glowing amber horizon and a low sun that lines up with the key light.
  return {
    background: createSunsetBackground(),
    environment: envRT.texture,
    sunDir: new THREE.Vector3(0.857, 0.388, 0.347).normalize(),
    sunLightDir: new THREE.Vector3(0.84, 0.38, 0.34).normalize(),
  }
}

function seeded(seed) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

/**
 * Equirectangular sunset panorama painted on a canvas. The HDRI still drives
 * image-based lighting/reflections; this backdrop gives the vista a controlled
 * cinematic palette. Three.js maps +X to u≈0.5, so the sun sits at u≈0.56.
 */
function createSunsetBackground() {
  const W = 1024
  const H = 512
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')
  const sunX = W * 0.5625
  const sunY = H * 0.462
  const rnd = seeded(90417)

  // Base elevation gradient (canvas top = zenith, middle = horizon).
  const sky = ctx.createLinearGradient(0, 0, 0, H)
  sky.addColorStop(0.0, '#070d26')
  sky.addColorStop(0.2, '#182454')
  sky.addColorStop(0.34, '#44316d')
  sky.addColorStop(0.43, '#86416d')
  sky.addColorStop(0.485, '#d8674c')
  sky.addColorStop(0.512, '#ffac57')
  sky.addColorStop(0.542, '#c2644a')
  sky.addColorStop(0.62, '#3d2438')
  sky.addColorStop(0.8, '#18131f')
  sky.addColorStop(1.0, '#090a11')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, W, H)

  // Faint high-altitude stars.
  for (let i = 0; i < 110; i++) {
    const x = rnd() * W
    const y = rnd() * rnd() * H * 0.27
    const a = 0.12 + rnd() * 0.42
    const r = 0.5 + rnd() * 0.9
    ctx.fillStyle = `rgba(235,240,255,${a.toFixed(3)})`
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }

  // Broad warm halo hugging the horizon around the sun.
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.translate(sunX, sunY + 10)
  ctx.scale(1, 0.36)
  const haloR = 420
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, haloR)
  halo.addColorStop(0.0, 'rgba(255,238,190,0.95)')
  halo.addColorStop(0.08, 'rgba(255,205,120,0.8)')
  halo.addColorStop(0.24, 'rgba(255,150,78,0.46)')
  halo.addColorStop(0.55, 'rgba(226,92,86,0.2)')
  halo.addColorStop(1.0, 'rgba(120,60,120,0)')
  ctx.fillStyle = halo
  ctx.beginPath()
  ctx.arc(0, 0, haloR, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  // High cirrus streaks that catch the last warm light.
  const cloudCount = 34
  for (let i = 0; i < cloudCount; i++) {
    const cx = rnd() * W
    const cy = H * (0.2 + Math.pow(rnd(), 0.85) * 0.31)
    const rx = 70 + rnd() * 170
    const ry = rx * (0.12 + rnd() * 0.12)
    const rot = (rnd() - 0.5) * 0.09
    const nearSun = Math.max(0, 1 - Math.abs(cx - sunX) / 380) * Math.max(0, 1 - Math.abs(cy - sunY) / 190)
    const warm = Math.min(1, 0.25 + nearSun * 0.9 + rnd() * 0.2)
    for (const off of [-W, 0, W]) {
      ctx.save()
      ctx.translate(cx + off, cy)
      ctx.rotate(rot)
      ctx.scale(1, ry / rx)
      const g = ctx.createRadialGradient(0, 0, rx * 0.05, 0, 0, rx)
      const r = Math.round(70 + warm * 180)
      const gg = Math.round(42 + warm * 92)
      const b = Math.round(96 + warm * 30)
      g.addColorStop(0.0, `rgba(${r},${gg},${b},${(0.16 + warm * 0.26).toFixed(3)})`)
      g.addColorStop(0.55, `rgba(${r},${gg},${b},${(0.07 + warm * 0.12).toFixed(3)})`)
      g.addColorStop(1.0, 'rgba(60,36,84,0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(0, 0, rx, 0, Math.PI * 2)
      ctx.fill()
      // shadowed belly
      ctx.scale(1, 0.55)
      const g2 = ctx.createRadialGradient(0, rx * 0.28, 0, 0, rx * 0.28, rx * 0.8)
      g2.addColorStop(0, `rgba(40,26,58,${(0.15 + rnd() * 0.12).toFixed(3)})`)
      g2.addColorStop(1, 'rgba(40,26,58,0)')
      ctx.fillStyle = g2
      ctx.beginPath()
      ctx.arc(0, rx * 0.28, rx * 0.8, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
  }

  // Low sun disc with hot core and layered corona.
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  const corona = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 120)
  corona.addColorStop(0.0, 'rgba(255,252,236,1)')
  corona.addColorStop(0.16, 'rgba(255,236,178,0.95)')
  corona.addColorStop(0.34, 'rgba(255,184,96,0.55)')
  corona.addColorStop(0.68, 'rgba(255,120,70,0.18)')
  corona.addColorStop(1.0, 'rgba(255,90,60,0)')
  ctx.fillStyle = corona
  ctx.beginPath()
  ctx.arc(sunX, sunY, 120, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = 'rgba(255,252,240,0.98)'
  ctx.beginPath()
  ctx.arc(sunX, sunY, 17, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  // Thin luminous horizon band.
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  const band = ctx.createLinearGradient(0, H * 0.46, 0, H * 0.54)
  band.addColorStop(0, 'rgba(255,150,90,0)')
  band.addColorStop(0.48, 'rgba(255,190,112,0.34)')
  band.addColorStop(0.62, 'rgba(255,135,80,0.12)')
  band.addColorStop(1, 'rgba(255,110,70,0)')
  ctx.fillStyle = band
  ctx.fillRect(0, H * 0.46, W, H * 0.08)
  ctx.restore()

  const tex = new THREE.CanvasTexture(c)
  tex.mapping = THREE.EquirectangularReflectionMapping
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.minFilter = THREE.LinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.generateMipmaps = false
  tex.needsUpdate = true
  return tex
}

function createFallbackSky() {
  const W = 512
  const H = 256
  const data = new Float32Array(W * H * 4)
  for (let y = 0; y < H; y++) {
    const v = 1 - y / H
    for (let x = 0; x < W; x++) {
      const u = x / W
      const horizon = Math.exp(-Math.abs(v - 0.5) * 14)
      const sun = Math.exp(-((u - 0.604) ** 2 * 140 + (v - 0.512) ** 2 * 900))
      const i = (y * W + x) * 4
      data[i] = 0.16 + 0.65 * horizon + 5 * sun
      data[i + 1] = 0.2 + 0.38 * horizon + 3.7 * sun
      data[i + 2] = 0.36 + 0.2 * horizon + 2.0 * sun
      data[i + 3] = 1
    }
  }
  const tex = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.FloatType)
  tex.mapping = THREE.EquirectangularReflectionMapping
  tex.colorSpace = THREE.LinearSRGBColorSpace
  tex.needsUpdate = true
  return tex
}
