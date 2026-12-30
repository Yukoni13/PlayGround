import * as THREE from 'three'
import { PITCH, PUDDLES } from '../config.js'
import { seededRandom, clamp, lerp, smoothstep } from '../utils/math.js'

/* ------------------------------------------------------------------ */
/*  Low level procedural noise                                         */
/* ------------------------------------------------------------------ */

function hash2(ix, iy, seed = 1) {
  let h = Math.imul(ix | 0, 374761393) + Math.imul(iy | 0, 668265263) + Math.imul(seed | 0, 362437)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  h ^= h >>> 16
  return (h >>> 0) / 4294967295
}

/** Smooth value noise. When px/py are given, lattice wraps (tileable). */
export function tileNoise(x, y, px = 0, py = 0, seed = 1) {
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const fx = x - x0
  const fy = y - y0
  const sx = fx * fx * (3 - 2 * fx)
  const sy = fy * fy * (3 - 2 * fy)
  let ax0 = x0
  let ax1 = x0 + 1
  let ay0 = y0
  let ay1 = y0 + 1
  if (px > 0) {
    ax0 = ((ax0 % px) + px) % px
    ax1 = ((ax1 % px) + px) % px
  }
  if (py > 0) {
    ay0 = ((ay0 % py) + py) % py
    ay1 = ((ay1 % py) + py) % py
  }
  const a = hash2(ax0, ay0, seed)
  const b = hash2(ax1, ay0, seed)
  const c = hash2(ax0, ay1, seed)
  const d = hash2(ax1, ay1, seed)
  return lerp(lerp(a, b, sx), lerp(c, d, sx), sy)
}

export function fbm(x, y, oct = 4, seed = 1, gain = 0.5, lac = 2) {
  let amp = 0.5
  let sum = 0
  let norm = 0
  let fx = x
  let fy = y
  for (let i = 0; i < oct; i++) {
    sum += tileNoise(fx, fy, 0, 0, seed + i * 17) * amp
    norm += amp
    amp *= gain
    fx *= lac
    fy *= lac
  }
  return sum / norm
}

/** Seamlessly repeating fbm on a [0,1]² domain. */
export function tileFbm(u, v, px, py, oct = 4, seed = 1, gain = 0.5) {
  let amp = 0.5
  let sum = 0
  let norm = 0
  let qx = px
  let qy = py
  for (let i = 0; i < oct; i++) {
    sum += tileNoise(u * qx, v * qy, qx, qy, seed + i * 19) * amp
    norm += amp
    amp *= gain
    qx *= 2
    qy *= 2
  }
  return sum / norm
}

/* ------------------------------------------------------------------ */
/*  Canvas helpers                                                     */
/* ------------------------------------------------------------------ */

export function makeCanvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}

export function canvasTexture(canvas, opts = {}) {
  const { srgb = true, repeat = null, wrap = true, anisotropy = 8 } = opts
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace
  t.wrapS = t.wrapT = wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping
  if (repeat) t.repeat.set(repeat[0], repeat[1])
  t.anisotropy = anisotropy
  t.needsUpdate = true
  return t
}

/** Convert a height field (Float32Array, 0..1, row 0 = top) to a tangent-space normal map. */
export function normalFromHeight(height, w, h, strength = 2, wrap = true) {
  const out = new Uint8ClampedArray(w * h * 4)
  const at = (x, y) => {
    if (wrap) {
      x = ((x % w) + w) % w
      y = ((y % h) + h) % h
    } else {
      x = Math.min(w - 1, Math.max(0, x))
      y = Math.min(h - 1, Math.max(0, y))
    }
    return height[y * w + x]
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength
      let nx = -dx
      let ny = dy
      let nz = 1
      const inv = 1 / Math.hypot(nx, ny, nz)
      nx *= inv
      ny *= inv
      nz *= inv
      const i = (y * w + x) * 4
      out[i] = (nx * 0.5 + 0.5) * 255
      out[i + 1] = (ny * 0.5 + 0.5) * 255
      out[i + 2] = (nz * 0.5 + 0.5) * 255
      out[i + 3] = 255
    }
  }
  return new Uint8ClampedArray(out)
}

function heightCanvasToTexture(canvas, strength, srgb = false) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  const w = canvas.width
  const h = canvas.height
  const px = ctx.getImageData(0, 0, w, h).data
  const height = new Float32Array(w * h)
  for (let i = 0; i < w * h; i++) height[i] = px[i * 4] / 255
  const normal = normalFromHeight(height, w, h, strength, true)
  const nc = makeCanvas(w, h)
  nc.getContext('2d').putImageData(new ImageData(normal, w, h), 0, 0)
  return canvasTexture(nc, { srgb, wrap: true })
}

/* ------------------------------------------------------------------ */
/*  Pitch: grass, wear, sun-burn, wetness                              */
/* ------------------------------------------------------------------ */

export function bakePitchTextures() {
  const W = 1024
  const H = 1024
  const c = makeCanvas(W, H)
  const ctx = c.getContext('2d')
  const img = ctx.createImageData(W, H)
  const rc = makeCanvas(W, H)
  const rctx = rc.getContext('2d')
  const rimg = rctx.createImageData(W, H)
  const data = img.data
  const rdata = rimg.data
  const { halfL, halfW } = PITCH

  for (let y = 0; y < H; y++) {
    const v = y / (H - 1)
    const wz = (v - 0.5) * 2 * halfW
    for (let x = 0; x < W; x++) {
      const u = x / (W - 1)
      const wx = (u - 0.5) * 2 * halfL
      const i = (y * W + x) * 4

      const nLarge = fbm(wx * 0.05 + 3.1, wz * 0.05 - 2.4, 4, 11)
      const nMed = fbm(wx * 0.24 - 7.0, wz * 0.24 + 9.0, 3, 37)
      const nFine = fbm(wx * 1.25 + 2.0, wz * 1.25 - 6.0, 2, 71)
      const micro = fbm(wx * 4.6, wz * 4.6, 2, 113)
      const grain = hash2(x, y, 9)

      // Mowing stripes across the length of the pitch.
      const stripe = 0.5 + 0.5 * Math.sin(((wx + halfL) / 8.0) * Math.PI * 2 + 0.4)
      const stripeMod = 0.91 + 0.15 * stripe

      let t = clamp(nLarge * 0.58 + nMed * 0.3 + nFine * 0.12, 0, 1)
      let r = lerp(24, 81, t)
      let g = lerp(57, 127, t)
      let b = lerp(29, 47, t)
      r *= stripeMod
      g *= stripeMod
      b *= stripeMod

      // Fine blade flecks — tiny highlights and dark clumps.
      const fleck = (grain - 0.5) * 26 + (micro - 0.5) * 24
      r += fleck * 0.85
      g += fleck
      b += fleck * 0.55

      // Yellowed grass patches.
      const dryField = fbm(wx * 0.075 + 31.0, wz * 0.075 + 13.0, 3, 211)
      const dryDetail = fbm(wx * 0.26 - 8.0, wz * 0.26 + 4.0, 2, 223)
      let dry = smoothstep(0.5, 0.72, dryField) * 0.72 + smoothstep(0.6, 0.82, dryDetail) * 0.24
      // Sun-burnt zones (straw / scorched grass), fixed hot spots + noise.
      const burnField = fbm(wx * 0.045 - 13.0, wz * 0.045 + 22.0, 3, 307)
      const hotA = Math.exp(-((wx - 17) ** 2 + (wz - 11) ** 2) / 150)
      const hotB = Math.exp(-((wx + 23) ** 2 + (wz + 16) ** 2) / 190)
      let burn = smoothstep(0.55, 0.78, burnField) * 0.55 + (hotA + hotB) * 0.55
      burn = clamp(burn * (0.65 + 0.6 * dryDetail), 0, 0.92)
      dry = clamp(dry, 0, 0.9)
      // straw
      r = lerp(r, 143, dry * 0.6)
      g = lerp(g, 126, dry * 0.55)
      b = lerp(b, 61, dry * 0.6)
      // scorched / parched earth
      r = lerp(r, 124, burn * 0.5)
      g = lerp(g, 98, burn * 0.55)
      b = lerp(b, 56, burn * 0.5)

      // Wear: goalmouths, penalty spots, centre, touchline strips.
      const goalWearA = Math.hypot((wx + 34.2) / 10.2, wz / 7.2)
      const goalWearB = Math.hypot((wx - 34.2) / 10.2, wz / 7.2)
      const goalWear = smoothstep(1.04, 0.22, Math.min(goalWearA, goalWearB) + (nMed - 0.5) * 0.36)
      const centerWear = smoothstep(1.02, 0.12, Math.hypot(wx / 4.8, wz / 3.8) + (nMed - 0.5) * 0.34)
      const spotWear = Math.max(
        smoothstep(0.95, 0.08, Math.hypot((wx + 28.8) / 1.9, wz / 1.9)),
        smoothstep(0.95, 0.08, Math.hypot((wx - 28.8) / 1.9, wz / 1.9))
      )
      const edgeWear = smoothstep(2.4, 0.1, halfW - Math.abs(wz)) * (0.28 + 0.34 * nLarge)
      const wornPath = smoothstep(0.62, 0.8, fbm(wx * 0.13 + 40.0, Math.abs(wz) * 0.55 + 2.0, 3, 409)) * 0.4
      let dirt = clamp(
        Math.max(goalWear * 0.88, centerWear * 0.62, spotWear * 0.66) +
          edgeWear * 0.5 +
          wornPath +
          (nMed - 0.55) * 0.32 * goalWear,
        0,
        0.96
      )
      // muddy brown with grey undertone
      const mudR = lerp(101, 70, nFine)
      const mudG = lerp(80, 57, nFine)
      const mudB = lerp(50, 38, nFine)
      r = lerp(r, mudR, dirt * 0.88)
      g = lerp(g, mudG, dirt * 0.88)
      b = lerp(b, mudB, dirt * 0.88)
      // pebbles / scuffs in worn zones
      if (dirt > 0.25) {
        const pebble = (grain - 0.5) * 34 * dirt
        r += pebble
        g += pebble
        b += pebble * 0.8
      }

      // Standing water mask (same puddles as the planar reflection overlay).
      let wet = 0
      for (let p = 0; p < PUDDLES.length; p++) {
        const pd = PUDDLES[p]
        const d = Math.hypot((wx - pd[0]) / pd[2], (wz - pd[1]) / pd[3])
        wet = Math.max(wet, smoothstep(1.32, 0.72, d + (nMed - 0.5) * 0.14))
      }
      wet *= 0.92

      // Darken wet turf and bake root-level ambient occlusion from micro noise.
      const ao = 1 - 0.1 * (1 - micro)
      r = (r * (1 - 0.42 * wet) + 4 * wet) * ao
      g = (g * (1 - 0.37 * wet) + 8 * wet) * ao
      b = (b * (1 - 0.3 * wet) + 12 * wet) * ao

      data[i] = clamp(r, 0, 255)
      data[i + 1] = clamp(g, 0, 255)
      data[i + 2] = clamp(b, 0, 255)
      data[i + 3] = 255

      let rough = 0.86 - 0.06 * stripe + 0.08 * nFine - 0.05 * nMed + (grain - 0.5) * 0.07 + dirt * 0.03
      rough = lerp(rough, 0.16, wet)
      const rr = clamp(rough, 0.12, 0.98) * 255
      rdata[i] = rr
      rdata[i + 1] = rr
      rdata[i + 2] = rr
      rdata[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  rctx.putImageData(rimg, 0, 0)

  const map = canvasTexture(c, { srgb: true, wrap: false })
  const roughnessMap = canvasTexture(rc, { srgb: false, wrap: false })
  map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.ClampToEdgeWrapping
  return { map, roughnessMap }
}

/** Tiling micro-relief for grass blades (used tiled over the whole pitch). */
export function createGrassNormalMap(size = 512) {
  const h = new Float32Array(size * size)
  for (let y = 0; y < size; y++) {
    const v = y / size
    for (let x = 0; x < size; x++) {
      const u = x / size
      const clumps = tileFbm(u, v, 18, 18, 4, 501)
      const streaks = tileFbm(u, v, 168, 22, 3, 517)
      const fine = tileFbm(u, v, 72, 72, 2, 529)
      h[y * size + x] = clumps * 0.46 + streaks * 0.38 + fine * 0.16
    }
  }
  const normal = normalFromHeight(h, size, size, 5.2, true)
  const c = makeCanvas(size, size)
  c.getContext('2d').putImageData(new ImageData(normal, size, size), 0, 0)
  return canvasTexture(c, { srgb: false, wrap: true })
}

/* ------------------------------------------------------------------ */
/*  Concrete stands                                                    */
/* ------------------------------------------------------------------ */

export function createConcreteTextures(size = 1024) {
  const c = makeCanvas(size, size)
  const ctx = c.getContext('2d')
  const img = ctx.createImageData(size, size)
  const rc = makeCanvas(size, size)
  const rctx = rc.getContext('2d')
  const rimg = rctx.createImageData(size, size)
  const hc = makeCanvas(size, size)
  const hctx = hc.getContext('2d')
  const himg = hctx.createImageData(size, size)
  const d = img.data
  const rd = rimg.data
  const hd = himg.data

  for (let y = 0; y < size; y++) {
    const v = y / size
    for (let x = 0; x < size; x++) {
      const u = x / size
      const i = (y * size + x) * 4
      const large = tileFbm(u, v, 4, 4, 4, 701)
      const med = tileFbm(u, v, 18, 18, 3, 719)
      const fine = tileFbm(u, v, 96, 96, 2, 733)
      const wu = u + (large - 0.5) * 0.09
      // long weathering streaks running down the concrete
      const streak = tileFbm(wu, v, 26, 2, 4, 743)
      const streak2 = tileFbm(wu + 0.13, v, 52, 3, 3, 757)
      const speck = hash2(x, y, 83)
      const pit = hash2(x * 3 + 1, y * 3 + 7, 91)

      let t = clamp(large * 0.48 + med * 0.34 + fine * 0.18, 0, 1)
      let r = lerp(96, 148, t)
      let g = lerp(95, 145, t)
      let b = lerp(91, 137, t)
      // warm / cold mineral variation
      r += (large - 0.5) * 12
      g += (med - 0.5) * 5

      // rain streaks and damp gravity stains
      const stain = smoothstep(0.5, 0.74, streak) * 0.52 + smoothstep(0.56, 0.8, streak2) * 0.25
      r = lerp(r, 65, stain * 0.75)
      g = lerp(g, 68, stain * 0.75)
      b = lerp(b, 67, stain * 0.72)
      // damp darkening pools
      const damp = smoothstep(0.53, 0.7, large) * 0.4
      r = lerp(r, 70, damp)
      g = lerp(g, 76, damp)
      b = lerp(b, 80, damp)
      // grime / moss collecting in pores
      const grime = smoothstep(0.58, 0.8, med * 0.55 + fine * 0.45) * 0.35
      r = lerp(r, 58, grime)
      g = lerp(g, 70, grime)
      b = lerp(b, 52, grime)

      // exposed aggregate
      if (speck > 0.94) {
        r += 24
        g += 23
        b += 20
      } else if (pit > 0.955) {
        r -= 30
        g -= 30
        b -= 28
      }
      r += (speck - 0.5) * 13
      g += (speck - 0.5) * 13
      b += (speck - 0.5) * 13

      d[i] = clamp(r, 0, 255)
      d[i + 1] = clamp(g, 0, 255)
      d[i + 2] = clamp(b, 0, 255)
      d[i + 3] = 255

      let rough = 0.9 + (fine - 0.5) * 0.12 - stain * 0.18 - damp * 0.38 - grime * 0.06
      rd[i] = rd[i + 1] = rd[i + 2] = clamp(rough, 0.3, 0.99) * 255
      rd[i + 3] = 255

      let hgt = 0.5 + (med - 0.5) * 0.26 + (fine - 0.5) * 0.34 + (speck - 0.5) * 0.22
      if (pit > 0.955) hgt -= 0.28
      if (speck > 0.94) hgt += 0.12
      hgt -= stain * 0.05
      hd[i] = hd[i + 1] = hd[i + 2] = clamp(hgt, 0, 1) * 255
      hd[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  rctx.putImageData(rimg, 0, 0)
  hctx.putImageData(himg, 0, 0)

  // Formwork seams + cracks + mossy joints.
  const rng = seededRandom(4471)
  ctx.lineCap = 'round'
  hctx.lineCap = 'round'
  for (let k = 0; k < 2; k++) {
    const y0 = k === 0 ? 0 : size / 2
    ctx.strokeStyle = 'rgba(24,25,27,0.55)'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(0, y0 + 2)
    ctx.lineTo(size, y0 + 2)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(225,220,210,0.18)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(0, y0 + 6)
    ctx.lineTo(size, y0 + 6)
    ctx.stroke()
    hctx.strokeStyle = 'rgba(0,0,0,0.85)'
    hctx.lineWidth = 6
    hctx.beginPath()
    hctx.moveTo(0, y0 + 2)
    hctx.lineTo(size, y0 + 2)
    hctx.stroke()
  }
  // Tie holes
  for (let gy = 0; gy < 4; gy++) {
    for (let gx = 0; gx < 2; gx++) {
      const cx = gx * (size / 2) + size / 4 + (rng() - 0.5) * 20
      const cy = gy * (size / 4) + size / 8 + (rng() - 0.5) * 14
      ctx.fillStyle = 'rgba(30,30,32,0.55)'
      ctx.beginPath()
      ctx.arc(cx, cy, 6, 0, Math.PI * 2)
      ctx.fill()
      hctx.fillStyle = 'rgba(0,0,0,0.9)'
      hctx.beginPath()
      hctx.arc(cx, cy, 7, 0, Math.PI * 2)
      hctx.fill()
      const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy + 42, 12)
      grad.addColorStop(0, 'rgba(55,45,38,0.32)')
      grad.addColorStop(1, 'rgba(55,45,38,0)')
      ctx.fillStyle = grad
      ctx.fillRect(cx - 14, cy, 28, 62)
    }
  }
  // Cracks (random walks with branches)
  for (let n = 0; n < 16; n++) {
    let x = rng() * size
    let y = rng() * size
    const len = 40 + rng() * 190
    const ang = rng() * Math.PI * 2
    const pts = [[x, y]]
    for (let s = 0; s < len; s += 9 + rng() * 9) {
      x += Math.cos(ang) * 11 + (rng() - 0.5) * 14
      y += Math.sin(ang) * 11 + (rng() - 0.5) * 14
      pts.push([x, y])
    }
    const drawPath = (target, style, width, dy = 0) => {
      target.strokeStyle = style
      target.lineWidth = width
      target.beginPath()
      pts.forEach((p, i) => (i === 0 ? target.moveTo(p[0], p[1] + dy) : target.lineTo(p[0], p[1] + dy)))
      target.stroke()
    }
    drawPath(ctx, 'rgba(218,212,198,0.16)', 1.2, 1.6)
    drawPath(ctx, 'rgba(28,29,31,0.62)', 1.8 + rng() * 1.6)
    drawPath(hctx, 'rgba(0,0,0,0.85)', 3.5)
    if (rng() > 0.45) {
      const b = pts[Math.floor(pts.length * (0.3 + rng() * 0.4))]
      ctx.strokeStyle = 'rgba(32,33,34,0.48)'
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.moveTo(b[0], b[1])
      ctx.lineTo(b[0] + (rng() - 0.5) * 90, b[1] + (rng() - 0.5) * 90)
      ctx.stroke()
    }
  }

  const map = canvasTexture(c, { srgb: true })
  const roughnessMap = canvasTexture(rc, { srgb: false })
  const normalMap = heightCanvasToTexture(hc, 3.6, false)
  return { map, roughnessMap, normalMap }
}

/* ------------------------------------------------------------------ */
/*  Wet asphalt / apron                                                */
/* ------------------------------------------------------------------ */

export function createAsphaltTextures(size = 512) {
  const c = makeCanvas(size, size)
  const ctx = c.getContext('2d')
  const img = ctx.createImageData(size, size)
  const rc = makeCanvas(size, size)
  const rctx = rc.getContext('2d')
  const rimg = rctx.createImageData(size, size)
  const hc = makeCanvas(size, size)
  const hctx = hc.getContext('2d')
  const himg = hctx.createImageData(size, size)
  const d = img.data
  const rd = rimg.data
  const hd = himg.data
  for (let y = 0; y < size; y++) {
    const v = y / size
    for (let x = 0; x < size; x++) {
      const u = x / size
      const i = (y * size + x) * 4
      const large = tileFbm(u, v, 5, 5, 4, 811)
      const med = tileFbm(u, v, 22, 22, 3, 823)
      const fine = tileFbm(u, v, 110, 110, 2, 839)
      const grain = hash2(x, y, 57)
      const agg = hash2(x * 5 + 3, y * 5 + 1, 61)
      let r = lerp(28, 55, large * 0.5 + med * 0.3 + fine * 0.2)
      let g = lerp(32, 58, large * 0.5 + med * 0.3 + fine * 0.2)
      let b = lerp(39, 66, large * 0.5 + med * 0.3 + fine * 0.2)
      const wet = smoothstep(0.48, 0.66, tileFbm(u + 0.2, v, 6, 3, 3, 853))
      r = lerp(r, 21, wet * 0.72)
      g = lerp(g, 26, wet * 0.72)
      b = lerp(b, 34, wet * 0.72)
      if (agg > 0.93) {
        r += 24
        g += 24
        b += 25
      }
      const n = (grain - 0.5) * 18
      d[i] = clamp(r + n, 0, 255)
      d[i + 1] = clamp(g + n, 0, 255)
      d[i + 2] = clamp(b + n, 0, 255)
      d[i + 3] = 255
      let rough = lerp(0.74 - (fine - 0.5) * 0.16, 0.12, wet)
      rough = clamp(rough + (grain - 0.5) * 0.08, 0.06, 0.95)
      rd[i] = rd[i + 1] = rd[i + 2] = rough * 255
      rd[i + 3] = 255
      const hgt = clamp(0.5 + (fine - 0.5) * 0.35 + (grain - 0.5) * 0.35 - wet * 0.15 + (agg > 0.93 ? 0.22 : 0), 0, 1)
      hd[i] = hd[i + 1] = hd[i + 2] = hgt * 255
      hd[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  rctx.putImageData(rimg, 0, 0)
  hctx.putImageData(himg, 0, 0)
  const map = canvasTexture(c, { srgb: true })
  const roughnessMap = canvasTexture(rc, { srgb: false })
  const normalMap = heightCanvasToTexture(hc, 2.2, false)
  return { map, roughnessMap, normalMap }
}

/* ------------------------------------------------------------------ */
/*  Painted steel, rust, goal frames                                   */
/* ------------------------------------------------------------------ */

export function createRustTextures(size = 512) {
  const c = makeCanvas(size, size)
  const ctx = c.getContext('2d')
  const img = ctx.createImageData(size, size)
  const rc = makeCanvas(size, size)
  const rctx = rc.getContext('2d')
  const rimg = rctx.createImageData(size, size)
  const hc = makeCanvas(size, size)
  const hctx = hc.getContext('2d')
  const himg = hctx.createImageData(size, size)
  const d = img.data
  const rd = rimg.data
  const hd = himg.data
  for (let y = 0; y < size; y++) {
    const v = y / size
    for (let x = 0; x < size; x++) {
      const u = x / size
      const i = (y * size + x) * 4
      const large = tileFbm(u, v, 4, 4, 4, 907)
      const med = tileFbm(u + 0.08 * (large - 0.5), v, 14, 14, 4, 919)
      const fine = tileFbm(u, v, 70, 70, 3, 929)
      const grain = hash2(x, y, 97)
      const rustField = large * 0.55 + med * 0.35 + fine * 0.1
      const rust = smoothstep(0.43, 0.6, rustField)
      const heavy = smoothstep(0.58, 0.75, rustField)
      // painted steel (deep slate green-grey)
      let pr = lerp(42, 61, med)
      let pg = lerp(53, 71, med)
      let pb = lerp(58, 76, med)
      // rust tones
      let rr = lerp(120, 188, med)
      let rg = lerp(55, 96, med * 0.9 + fine * 0.1)
      let rb = lerp(23, 39, med)
      rr = lerp(rr, 68, heavy * 0.55)
      rg = lerp(rg, 35, heavy * 0.55)
      rb = lerp(rb, 22, heavy * 0.55)
      const r = lerp(pr, rr, rust)
      const g = lerp(pg, rg, rust)
      const b = lerp(pb, rb, rust)
      const n = (grain - 0.5) * 14
      d[i] = clamp(r + n, 0, 255)
      d[i + 1] = clamp(g + n, 0, 255)
      d[i + 2] = clamp(b + n, 0, 255)
      d[i + 3] = 255
      const rough = clamp(lerp(0.36 + (fine - 0.5) * 0.2, 0.9, rust) + (grain - 0.5) * 0.05, 0.18, 0.99)
      rd[i] = rd[i + 1] = rd[i + 2] = rough * 255
      rd[i + 3] = 255
      const hgt = clamp(0.5 + (1 - rust) * 0.08 * (med - 0.5) + rust * ((fine - 0.5) * 0.38 + (heavy - 0.5) * 0.3) + (grain - 0.5) * 0.14, 0, 1)
      hd[i] = hd[i + 1] = hd[i + 2] = hgt * 255
      hd[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  rctx.putImageData(rimg, 0, 0)
  hctx.putImageData(himg, 0, 0)
  return {
    map: canvasTexture(c, { srgb: true }),
    roughnessMap: canvasTexture(rc, { srgb: false }),
    normalMap: heightCanvasToTexture(hc, 3.2, false),
  }
}

/* ------------------------------------------------------------------ */
/*  Flaking line paint                                                 */
/* ------------------------------------------------------------------ */

export function createLinePaintTextures(size = 512) {
  const c = makeCanvas(size, size)
  const ctx = c.getContext('2d')
  ctx.fillStyle = 'rgb(236, 228, 208)'
  ctx.fillRect(0, 0, size, size)
  const rng = seededRandom(1187)

  // mottled grime over the paint
  const gr = ctx.createImageData(size, size)
  const gd = gr.data
  const cur = ctx.getImageData(0, 0, size, size).data
  for (let y = 0; y < size; y++) {
    const v = y / size
    for (let x = 0; x < size; x++) {
      const u = x / size
      const i = (y * size + x) * 4
      const n = tileFbm(u, v, 12, 12, 4, 1201)
      const f = tileFbm(u, v, 70, 70, 2, 1213)
      gd[i] = clamp(cur[i] * (0.8 + n * 0.22) + (f - 0.5) * 14, 0, 255)
      gd[i + 1] = clamp(cur[i + 1] * (0.78 + n * 0.22) + (f - 0.5) * 14, 0, 255)
      gd[i + 2] = clamp(cur[i + 2] * (0.72 + n * 0.24) + (f - 0.5) * 12, 0, 255)
      gd[i + 3] = 255
    }
  }
  ctx.putImageData(gr, 0, 0)

  ctx.globalCompositeOperation = 'destination-out'
  // Flakes and chipped patches
  for (let k = 0; k < 90; k++) {
    const cx = rng() * size
    const cy = rng() * size
    const rad = 2 + rng() * rng() * 26
    ctx.fillStyle = `rgba(0,0,0,${0.55 + rng() * 0.45})`
    ctx.beginPath()
    const verts = 5 + Math.floor(rng() * 5)
    for (let j = 0; j < verts; j++) {
      const a = (j / verts) * Math.PI * 2
      const rr = rad * (0.55 + rng() * 0.65)
      const px = cx + Math.cos(a) * rr * 1.45
      const py = cy + Math.sin(a) * rr * 0.72
      if (j === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.closePath()
    ctx.fill()
  }
  // Long crack networks in the paint
  for (let n = 0; n < 8; n++) {
    ctx.beginPath()
    let x = rng() * size
    let y = rng() * size
    ctx.moveTo(x, y)
    for (let s = 0; s < 20; s++) {
      x += (rng() - 0.5) * 28 + 8
      y += (rng() - 0.5) * 18
      ctx.lineTo(x, y)
    }
    ctx.strokeStyle = `rgba(0,0,0,${0.7 + rng() * 0.25})`
    ctx.lineWidth = 1.5 + rng() * 3.4
    ctx.stroke()
  }
  // Scuffs
  for (let k = 0; k < 70; k++) {
    ctx.strokeStyle = `rgba(0,0,0,${0.25 + rng() * 0.5})`
    ctx.lineWidth = 1 + rng() * 3
    ctx.beginPath()
    const x = rng() * size
    const y = rng() * size
    ctx.moveTo(x, y)
    ctx.lineTo(x + (rng() - 0.5) * 60, y + (rng() - 0.5) * 16)
    ctx.stroke()
  }
  ctx.globalCompositeOperation = 'source-over'

  const map = canvasTexture(c, { srgb: true })
  const px = ctx.getImageData(0, 0, size, size).data
  const height = new Float32Array(size * size)
  const rc = makeCanvas(size, size)
  const rctx = rc.getContext('2d')
  const rimg = rctx.createImageData(size, size)
  for (let i = 0; i < size * size; i++) {
    const a = px[i * 4 + 3] / 255
    const n = tileNoise((i % size) * 0.11, Math.floor(i / size) * 0.11, 0, 0, 1277)
    height[i] = a * (0.68 + n * 0.28)
    const rough = lerp(0.9, 0.62 + n * 0.2, a) * 255
    rimg.data[i * 4] = rimg.data[i * 4 + 1] = rimg.data[i * 4 + 2] = rough
    rimg.data[i * 4 + 3] = 255
  }
  rctx.putImageData(rimg, 0, 0)
  const normal = normalFromHeight(height, size, size, 3.0, true)
  const nc = makeCanvas(size, size)
  nc.getContext('2d').putImageData(new ImageData(normal, size, size), 0, 0)
  return {
    map,
    roughnessMap: canvasTexture(rc, { srgb: false }),
    normalMap: canvasTexture(nc, { srgb: false }),
  }
}

/* ------------------------------------------------------------------ */
/*  Match ball leather (albedo + normal + roughness + AO)              */
/* ------------------------------------------------------------------ */

export function createBallTextures() {
  const W = 1024
  const H = 512
  const pat = makeCanvas(W, H)
  const p = pat.getContext('2d')
  p.fillStyle = 'rgb(238, 234, 222)'
  p.fillRect(0, 0, W, H)

  // Top and bottom polar caps
  p.fillStyle = '#13233a'
  const cap = (top) => {
    p.beginPath()
    if (top) {
      p.moveTo(0, 0)
      p.lineTo(W, 0)
      p.lineTo(W, 58)
      for (let x = W; x >= 0; x -= 64) {
        p.quadraticCurveTo(x - 32, 88, x - 64, 58)
      }
      p.closePath()
    } else {
      p.moveTo(0, H)
      p.lineTo(W, H)
      p.lineTo(W, H - 58)
      for (let x = W; x >= 0; x -= 64) {
        p.quadraticCurveTo(x - 32, H - 88, x - 64, H - 58)
      }
      p.closePath()
    }
    p.fill()
  }
  cap(true)
  cap(false)

  // Equatorial chevron ribbon, wrapping seamlessly at the edges.
  for (let k = -1; k < 9; k++) {
    const cx = k * 128 + 28
    // amber echo offset
    p.fillStyle = '#e9a020'
    p.beginPath()
    p.moveTo(cx + 22, 128)
    p.lineTo(cx + 88, 256)
    p.lineTo(cx + 22, 384)
    p.lineTo(cx + 46, 384)
    p.lineTo(cx + 112, 256)
    p.lineTo(cx + 46, 128)
    p.closePath()
    p.fill()
    // deep blue main chevron
    p.fillStyle = '#13243d'
    p.beginPath()
    p.moveTo(cx, 128)
    p.lineTo(cx + 64, 256)
    p.lineTo(cx, 384)
    p.lineTo(cx + 22, 384)
    p.lineTo(cx + 86, 256)
    p.lineTo(cx + 22, 128)
    p.closePath()
    p.fill()
    // teal inner capsule
    p.strokeStyle = '#1ba6a4'
    p.lineWidth = 5
    p.beginPath()
    p.moveTo(cx + 34, 162)
    p.lineTo(cx + 81, 256)
    p.lineTo(cx + 34, 350)
    p.stroke()
    // tiny diamond
    p.fillStyle = '#e9a020'
    p.beginPath()
    p.moveTo(cx + 104, 256)
    p.lineTo(cx + 117, 236)
    p.lineTo(cx + 130, 256)
    p.lineTo(cx + 117, 276)
    p.closePath()
    p.fill()
  }

  // Dark horizontal ribbons separating panelling.
  const ribbon = (y) => {
    p.fillStyle = '#12233b'
    p.beginPath()
    p.moveTo(0, y)
    for (let x = 0; x <= W; x += 32) {
      p.lineTo(x, y + Math.sin((x / W) * Math.PI * 2 * 8) * 7)
    }
    for (let x = W; x >= 0; x -= 32) {
      p.lineTo(x, y + 18 + Math.sin((x / W) * Math.PI * 2 * 8 + 0.6) * 7)
    }
    p.closePath()
    p.fill()
  }
  ribbon(88)
  ribbon(408)

  // Seams: vertical panel cuts + curved stitch lines.
  p.strokeStyle = 'rgba(18, 20, 24, 0.82)'
  p.lineWidth = 5
  for (let k = 0; k < 8; k++) {
    const x = k * 128 + 92
    p.beginPath()
    p.moveTo(x, 106)
    p.quadraticCurveTo(x + 12, 256, x, 406)
    p.stroke()
  }
  p.lineWidth = 4
  for (const y of [106, 406]) {
    p.beginPath()
    for (let x = 0; x <= W; x += 16) {
      const yy = y + Math.sin((x / W) * Math.PI * 2 * 8) * 6
      if (x === 0) p.moveTo(x, yy)
      else p.lineTo(x, yy)
    }
    p.stroke()
  }
  // Stitch marks along seams
  p.strokeStyle = 'rgba(245, 235, 206, 0.75)'
  p.lineWidth = 2
  p.setLineDash([4, 7])
  for (let k = 0; k < 8; k++) {
    const x = k * 128 + 85
    p.beginPath()
    p.moveTo(x, 112)
    p.quadraticCurveTo(x + 12, 256, x, 400)
    p.stroke()
  }
  p.setLineDash([])

  // Subtle leaf / diamond motif in the cream shoulder panels.
  p.fillStyle = 'rgba(19, 36, 61, 0.9)'
  for (let k = 0; k < 4; k++) {
    const x = k * 256 + 172
    for (const y of [52, 460]) {
      p.beginPath()
      p.moveTo(x, y - 13)
      p.lineTo(x + 17, y)
      p.lineTo(x, y + 13)
      p.lineTo(x - 17, y)
      p.closePath()
      p.fill()
    }
  }

  // Height canvas for leather grain, seams and stitches.
  const hc = makeCanvas(W, H)
  const h = hc.getContext('2d')
  h.fillStyle = '#a8a8a8'
  h.fillRect(0, 0, W, H)
  h.strokeStyle = '#303030'
  h.lineWidth = 9
  for (let k = 0; k < 8; k++) {
    const x = k * 128 + 92
    h.beginPath()
    h.moveTo(x, 106)
    h.quadraticCurveTo(x + 12, 256, x, 406)
    h.stroke()
  }
  for (const y of [106, 406]) {
    h.beginPath()
    for (let x = 0; x <= W; x += 16) {
      const yy = y + Math.sin((x / W) * Math.PI * 2 * 8) * 6
      if (x === 0) h.moveTo(x, yy)
      else h.lineTo(x, yy)
    }
    h.lineWidth = 7
    h.stroke()
  }
  h.fillStyle = '#e8e8e8'
  for (let k = 0; k < 8; k++) {
    for (let y = 122; y < 400; y += 11) {
      const x = k * 128 + 86 + 12 * Math.sin(((y - 106) / 300) * Math.PI)
      h.beginPath()
      h.arc(x, y, 2.1, 0, Math.PI * 2)
      h.fill()
    }
  }

  const pctx = p
  const pimg = pctx.getImageData(0, 0, W, H)
  const pd = pimg.data
  const hctx = h
  const himg = hctx.getImageData(0, 0, W, H)
  const hdata = himg.data
  const rc = makeCanvas(W, H)
  const rctx = rc.getContext('2d')
  const rimg = rctx.createImageData(W, H)
  const rd = rimg.data
  // AO + leather normal: baked fold darkening near seams and panel edges.
  const oc = makeCanvas(W, H)
  const octx = oc.getContext('2d')
  const oimg = octx.createImageData(W, H)
  const od = oimg.data
  const height = new Float32Array(W * H)

  for (let y = 0; y < H; y++) {
    const v = y / H
    for (let x = 0; x < W; x++) {
      const u = x / W
      const i = (y * W + x) * 4
      const hSeam = hdata[i] / 255
      const seam = clamp(1 - hSeam, 0, 1)
      const grain = tileFbm(u, v, 90, 46, 3, 1301)
      const pebble = tileNoise(u * 180, v * 90, 180, 90, 1311)
      const coarse = tileFbm(u, v, 6, 3, 3, 1327)
      const fine = hash2(x, y, 1331)
      const grime = smoothstep(0.52, 0.8, coarse * 0.6 + grain * 0.4)
      // albedo modulation
      const mod = 0.84 + grain * 0.16 + (pebble - 0.5) * 0.08
      pd[i] = clamp(pd[i] * mod * (1 - seam * 0.48) * (1 - grime * 0.13) + fine * 6, 0, 255)
      pd[i + 1] = clamp(pd[i + 1] * mod * (1 - seam * 0.48) * (1 - grime * 0.12) + fine * 6, 0, 255)
      pd[i + 2] = clamp(pd[i + 2] * mod * (1 - seam * 0.46) * (1 - grime * 0.16) + fine * 5, 0, 255)
      pd[i + 3] = 255

      // height: pebbled leather + deep seams + raised stitches
      let hgt = 0.52 + (grain - 0.5) * 0.26 + (pebble - 0.5) * 0.32 - seam * 0.38
      height[y * W + x] = clamp(hgt, 0, 1)

      // roughness: polished panels, matte seams, polished contact patches
      const polished = smoothstep(0.52, 0.78, tileFbm(u, v, 5, 3, 3, 1347))
      let rough = 0.46 + (grain - 0.5) * 0.16 - polished * 0.18 + seam * 0.4 + grime * 0.08
      rough = clamp(rough, 0.16, 0.95) * 255
      rd[i] = rd[i + 1] = rd[i + 2] = rough
      rd[i + 3] = 255

      // AO channel + seam crease AO baked into albedo
      const ao = clamp(1 - seam * 0.55 - grime * 0.1, 0.3, 1) * 255
      od[i] = od[i + 1] = od[i + 2] = ao
      od[i + 3] = 255
      // extra ambient occlusion in the albedo itself near seams
      pd[i] *= 0.94 + 0.06 * ao / 255
      pd[i + 1] *= 0.94 + 0.06 * ao / 255
      pd[i + 2] *= 0.94 + 0.06 * ao / 255
    }
  }
  pctx.putImageData(pimg, 0, 0)
  rctx.putImageData(rimg, 0, 0)
  octx.putImageData(oimg, 0, 0)

  const normal = normalFromHeight(height, W, H, 7.5, true)
  const nc = makeCanvas(W, H)
  nc.getContext('2d').putImageData(new ImageData(normal, W, H), 0, 0)
  return {
    map: canvasTexture(pat, { srgb: true }),
    roughnessMap: canvasTexture(rc, { srgb: false }),
    aoMap: canvasTexture(oc, { srgb: false }),
    normalMap: canvasTexture(nc, { srgb: false }),
  }
}

/* ------------------------------------------------------------------ */
/*  Technical fabric for kits                                          */
/* ------------------------------------------------------------------ */

export function createFabricTextures(mode = 'home', primary = '#f5a623', secondary = '#131b2f', accent = '#fff0d2') {
  const S = 512
  const c = makeCanvas(S, S)
  const ctx = c.getContext('2d')
  const img = ctx.createImageData(S, S)
  const d = img.data
  const rc = makeCanvas(S, S)
  const rctx = rc.getContext('2d')
  const rimg = rctx.createImageData(S, S)
  const rd = rimg.data
  const height = new Float32Array(S * S)
  const hc = makeCanvas(S, S)
  const hctx = hc.getContext('2d')
  const himg = hctx.createImageData(S, S)
  const hd = himg.data

  const pc = new THREE.Color(primary)
  const sc = new THREE.Color(secondary)
  const ac = new THREE.Color(accent)
  const P = [pc.r * 255, pc.g * 255, pc.b * 255]
  const Sc = [sc.r * 255, sc.g * 255, sc.b * 255]
  const Ac = [ac.r * 255, ac.g * 255, ac.b * 255]

  for (let y = 0; y < S; y++) {
    const v = y / S
    for (let x = 0; x < S; x++) {
      const u = x / S
      const i = (y * S + x) * 4
      // plain weave + fine hole pattern for breathable mesh
      const warp = Math.sin((x / 6) * Math.PI)
      const weft = Math.sin((y / 6) * Math.PI)
      const weave = 0.5 + 0.25 * warp * weft + 0.25 * (weft * 0.5 + 0.5)
      const holeX = ((x % 12) + 12) % 12
      const holeY = ((y % 12) + 12) % 12
      const hole = holeX >= 5 && holeX <= 6 && holeY >= 5 && holeY <= 6 ? 1 : 0
      const fiber = tileFbm(u, v, 96, 30, 2, 1409 + (mode.length * 7))
      const macro = tileFbm(u, v, 5, 5, 3, 1423)
      const linen = hash2(x, y, 1433)

      let colR, colG, colB
      let stripeAmt = 0
      if (mode === 'home') {
        // amber with tonal jacquard bands
        const band = (y % 128) < 40 ? 1 : 0
        stripeAmt = band * 0.34
        colR = lerp(P[0], Ac[0], stripeAmt * 0.3)
        colG = lerp(P[1], Ac[1], stripeAmt * 0.3)
        colB = lerp(P[2], Ac[2], stripeAmt * 0.3)
        const navyPin = (x + y * 0.35) % 64 < 3 ? 0.22 : 0
        colR = lerp(colR, Sc[0], navyPin)
        colG = lerp(colG, Sc[1], navyPin)
        colB = lerp(colB, Sc[2], navyPin)
      } else if (mode === 'away') {
        // teal with cream hoops and a dark pinstripe
        const band = y % 128
        const hoop = band > 60 && band < 74 ? 1 : 0
        const pin = band > 102 && band < 107 ? 0.55 : 0
        colR = lerp(P[0], Ac[0], hoop * 0.86)
        colG = lerp(P[1], Ac[1], hoop * 0.86)
        colB = lerp(P[2], Ac[2], hoop * 0.86)
        colR = lerp(colR, Sc[0], pin)
        colG = lerp(colG, Sc[1], pin)
        colB = lerp(colB, Sc[2], pin)
      } else {
        // goalkeeper / plain training fabric
        colR = P[0]
        colG = P[1]
        colB = P[2]
        const pin = (y % 96) < 10 ? 0.16 : 0
        colR = lerp(colR, Sc[0], pin)
        colG = lerp(colG, Sc[1], pin)
        colB = lerp(colB, Sc[2], pin)
      }

      const shade = 0.78 + weave * 0.2 + (macro - 0.5) * 0.16 - hole * 0.18 + (fiber - 0.5) * 0.07
      // soft baked folds across the texture tile
      const fold = 0.94 + 0.06 * Math.sin((u * 2.2 + v * 1.35) * Math.PI * 2 + macro * 2.0)
      const m = shade * fold
      d[i] = clamp(colR * m + (linen - 0.5) * 5, 0, 255)
      d[i + 1] = clamp(colG * m + (linen - 0.5) * 5, 0, 255)
      d[i + 2] = clamp(colB * m + (linen - 0.5) * 5, 0, 255)
      d[i + 3] = 255

      const rough = clamp(0.82 + (1 - weave) * 0.1 + (fiber - 0.5) * 0.12 + hole * 0.1 - stripeAmt * 0.05, 0.55, 0.98)
      rd[i] = rd[i + 1] = rd[i + 2] = rough * 255
      rd[i + 3] = 255

      // height: rib knit + open mesh holes + fibre noise
      let hgt = 0.35 + weave * 0.24 + (warp * 0.5 + 0.5) * 0.06 + (weft * 0.5 + 0.5) * 0.06 + (fiber - 0.5) * 0.18 - hole * 0.34
      height[y * S + x] = clamp(hgt, 0, 1)
      hd[i] = hd[i + 1] = hd[i + 2] = clamp(hgt, 0, 1) * 255
      hd[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  rctx.putImageData(rimg, 0, 0)
  hctx.putImageData(himg, 0, 0)
  const normal = normalFromHeight(height, S, S, 2.6, true)
  const nc = makeCanvas(S, S)
  nc.getContext('2d').putImageData(new ImageData(normal, S, S), 0, 0)
  return {
    map: canvasTexture(c, { srgb: true }),
    roughnessMap: canvasTexture(rc, { srgb: false }),
    normalMap: canvasTexture(nc, { srgb: false }),
  }
}

/* ------------------------------------------------------------------ */
/*  Goal net, decals, ad boards, shadows, sprites                      */
/* ------------------------------------------------------------------ */

export function createNetTexture() {
  const S = 256
  const c = makeCanvas(S, S)
  const ctx = c.getContext('2d')
  ctx.clearRect(0, 0, S, S)
  ctx.lineCap = 'round'
  const spacing = 64
  // cords
  for (let k = 0; k < 4; k++) {
    const p = k * spacing + spacing / 2
    // dark underside
    ctx.strokeStyle = 'rgba(54, 52, 48, 0.9)'
    ctx.lineWidth = 7
    ctx.beginPath()
    ctx.moveTo(p, 0)
    ctx.lineTo(p, S)
    ctx.moveTo(0, p)
    ctx.lineTo(S, p)
    ctx.stroke()
    // rope
    ctx.strokeStyle = 'rgba(214, 208, 188, 1)'
    ctx.lineWidth = 3.6
    ctx.beginPath()
    ctx.moveTo(p, 0)
    ctx.lineTo(p, S)
    ctx.moveTo(0, p)
    ctx.lineTo(S, p)
    ctx.stroke()
    // sunlit ridge
    ctx.strokeStyle = 'rgba(250, 242, 219, 0.8)'
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(p - 0.8, 0)
    ctx.lineTo(p - 0.8, S)
    ctx.moveTo(0, p - 0.8)
    ctx.lineTo(S, p - 0.8)
    ctx.stroke()
  }
  // knots
  for (let ky = 0; ky < 4; ky++) {
    for (let kx = 0; kx < 4; kx++) {
      const x = kx * spacing + spacing / 2
      const y = ky * spacing + spacing / 2
      ctx.fillStyle = 'rgba(78, 72, 60, 0.95)'
      ctx.beginPath()
      ctx.arc(x + 1, y + 1, 6, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = 'rgba(218, 210, 188, 1)'
      ctx.beginPath()
      ctx.arc(x, y, 4, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  return canvasTexture(c, { srgb: true })
}

export function createAdBoardTexture({ bg = '#0d1a2b', fg = '#fff0d2', accent = '#f5a623', label = 'RAFALE 360', sub = 'FOOTBALL DU SOIR', align = 'left' }) {
  const W = 768
  const H = 160
  const c = makeCanvas(W, H)
  const ctx = c.getContext('2d')
  const grad = ctx.createLinearGradient(0, 0, W, H)
  grad.addColorStop(0, bg)
  grad.addColorStop(1, '#060c15')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, W, H)
  // diagonal accents
  ctx.save()
  ctx.globalAlpha = 0.95
  ctx.fillStyle = accent
  if (align === 'left') {
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(150, 0)
    ctx.lineTo(104, H)
    ctx.lineTo(0, H)
    ctx.closePath()
    ctx.fill()
  } else {
    ctx.beginPath()
    ctx.moveTo(W, 0)
    ctx.lineTo(W - 150, 0)
    ctx.lineTo(W - 104, H)
    ctx.lineTo(W, H)
    ctx.closePath()
    ctx.fill()
  }
  ctx.restore()
  // faint oversized number / stripe motif
  ctx.save()
  ctx.globalAlpha = 0.12
  ctx.fillStyle = fg
  for (let i = 0; i < 9; i++) ctx.fillRect(200 + i * 56, 0, 16, H)
  ctx.restore()
  ctx.textBaseline = 'middle'
  ctx.fillStyle = fg
  ctx.font = '400 92px "Bebas Neue", "Arial Narrow", sans-serif'
  ctx.textAlign = align === 'left' ? 'left' : 'right'
  const tx = align === 'left' ? 180 : W - 180
  ctx.fillText(label, tx, H / 2 + 4)
  ctx.font = '700 21px "Barlow Condensed", sans-serif'
  ctx.fillStyle = accent
  ctx.textAlign = align === 'left' ? 'right' : 'left'
  ctx.fillText(sub, align === 'left' ? W - 24 : 24, H / 2 + 2)
  // weathering grime + scratches
  const rng = seededRandom(label.length * 97 + 13)
  for (let i = 0; i < 70; i++) {
    ctx.fillStyle = `rgba(0,0,0,${rng() * 0.13})`
    ctx.fillRect(rng() * W, rng() * H, 20 + rng() * 90, 2 + rng() * 12)
  }
  const g2 = ctx.createLinearGradient(0, 0, 0, H)
  g2.addColorStop(0, 'rgba(255,255,255,0.08)')
  g2.addColorStop(0.5, 'rgba(255,255,255,0)')
  g2.addColorStop(1, 'rgba(0,0,0,0.35)')
  ctx.fillStyle = g2
  ctx.fillRect(0, 0, W, H)
  ctx.strokeStyle = 'rgba(255,255,255,0.1)'
  ctx.lineWidth = 4
  ctx.strokeRect(2, 2, W - 4, H - 4)
  return canvasTexture(c, { srgb: true, wrap: false })
}

export function createNumberDecal(name = 'YANIS', number = 10, color = '#111a30', isKeeper = false) {
  const W = 512
  const H = 640
  const c = makeCanvas(W, H)
  const ctx = c.getContext('2d')
  ctx.clearRect(0, 0, W, H)
  ctx.textAlign = 'center'
  ctx.fillStyle = color
  ctx.font = '700 92px "Barlow Condensed", "Arial Narrow", sans-serif'
  ctx.fillText(name.toUpperCase(), W / 2, 132)
  ctx.font = '400 372px "Bebas Neue", "Arial Narrow", Impact, sans-serif'
  ctx.fillText(String(number), W / 2, 478)
  ctx.font = '700 30px "Barlow Condensed", sans-serif'
  ctx.globalAlpha = 0.78
  ctx.fillText(isKeeper ? 'GARDIEN' : 'RAFALE 360', W / 2, 590)
  return canvasTexture(c, { srgb: true, wrap: false })
}

export function createCrestTexture(team) {
  const S = 256
  const c = makeCanvas(S, S)
  const ctx = c.getContext('2d')
  ctx.clearRect(0, 0, S, S)
  // shield
  ctx.beginPath()
  ctx.moveTo(30, 24)
  ctx.lineTo(226, 24)
  ctx.lineTo(226, 150)
  ctx.quadraticCurveTo(218, 214, 128, 242)
  ctx.quadraticCurveTo(38, 214, 30, 150)
  ctx.closePath()
  ctx.fillStyle = team.secondary
  ctx.fill()
  ctx.lineWidth = 12
  ctx.strokeStyle = team.primary
  ctx.stroke()
  if (team.crest === 'flame') {
    // stripes + flame
    ctx.save()
    ctx.clip()
    ctx.fillStyle = team.primary
    for (let i = 0; i < 4; i++) ctx.fillRect(30, 42 + i * 48, 200, 18)
    ctx.restore()
    ctx.beginPath()
    ctx.moveTo(128, 62)
    ctx.quadraticCurveTo(190, 112, 166, 158)
    ctx.quadraticCurveTo(158, 190, 128, 208)
    ctx.quadraticCurveTo(86, 190, 88, 150)
    ctx.quadraticCurveTo(96, 170, 112, 164)
    ctx.quadraticCurveTo(92, 112, 128, 62)
    ctx.closePath()
    ctx.fillStyle = team.accent
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(128, 112)
    ctx.quadraticCurveTo(155, 146, 140, 172)
    ctx.quadraticCurveTo(132, 190, 122, 190)
    ctx.quadraticCurveTo(102, 172, 112, 150)
    ctx.quadraticCurveTo(118, 158, 124, 146)
    ctx.quadraticCurveTo(122, 130, 128, 112)
    ctx.fillStyle = team.primary
    ctx.fill()
  } else {
    // teal & cream waves
    ctx.save()
    ctx.clip()
    ctx.fillStyle = team.primary
    ctx.fillRect(30, 24, 200, 230)
    ctx.strokeStyle = team.secondary
    ctx.lineWidth = 16
    for (let k = 0; k < 4; k++) {
      ctx.beginPath()
      for (let x = 20; x <= 240; x += 8) {
        const y = 92 + k * 44 + Math.sin(x * 0.055 + k) * 14
        if (x === 20) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
    }
    ctx.restore()
    ctx.fillStyle = team.secondary
    ctx.beginPath()
    ctx.arc(128, 82, 27, 0, Math.PI * 2)
    ctx.fill()
  }
  return canvasTexture(c, { srgb: true, wrap: false })
}

export function createContactShadowTexture() {
  const S = 128
  const c = makeCanvas(S, S)
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(S / 2, S / 2, 2, S / 2, S / 2, S / 2)
  g.addColorStop(0, 'rgba(0,0,0,0.86)')
  g.addColorStop(0.32, 'rgba(0,0,0,0.62)')
  g.addColorStop(0.68, 'rgba(0,0,0,0.2)')
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, S, S)
  return canvasTexture(c, { srgb: true, wrap: false })
}

export function createAimChevronTexture() {
  const W = 512
  const H = 128
  const c = makeCanvas(W, H)
  const ctx = c.getContext('2d')
  ctx.clearRect(0, 0, W, H)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (let k = 0; k < 4; k++) {
    const x = 68 + k * 128
    const alpha = 0.95 - k * 0.17
    ctx.strokeStyle = `rgba(255,255,255,${alpha})`
    ctx.lineWidth = 16
    ctx.beginPath()
    ctx.moveTo(x - 30, 26)
    ctx.lineTo(x + 28, H / 2)
    ctx.lineTo(x - 30, H - 26)
    ctx.stroke()
  }
  return canvasTexture(c, { srgb: true, wrap: true })
}

export function createSoftGlowTexture() {
  const S = 128
  const c = makeCanvas(S, S)
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.18, 'rgba(255,245,220,0.75)')
  g.addColorStop(0.45, 'rgba(255,230,180,0.22)')
  g.addColorStop(1, 'rgba(255,220,160,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, S, S)
  return canvasTexture(c, { srgb: true, wrap: false })
}

export function createRingTexture() {
  const S = 128
  const c = makeCanvas(S, S)
  const ctx = c.getContext('2d')
  ctx.clearRect(0, 0, S, S)
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'
  ctx.lineWidth = 7
  ctx.beginPath()
  ctx.arc(S / 2, S / 2, S / 2 - 12, 0, Math.PI * 2)
  ctx.stroke()
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'
  ctx.lineWidth = 18
  ctx.beginPath()
  ctx.arc(S / 2, S / 2, S / 2 - 24, 0, Math.PI * 2)
  ctx.stroke()
  return canvasTexture(c, { srgb: true, wrap: false })
}

export function createScreenNoiseTexture() {
  // tiny grain for the post-process pass
  const S = 128
  const data = new Uint8Array(S * S * 4)
  const rng = seededRandom(9911)
  for (let i = 0; i < S * S; i++) {
    const v = Math.floor(rng() * 255)
    data[i * 4] = v
    data[i * 4 + 1] = v
    data[i * 4 + 2] = v
    data[i * 4 + 3] = 255
  }
  const t = new THREE.DataTexture(data, S, S, THREE.RGBAFormat)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.magFilter = t.minFilter = THREE.LinearFilter
  t.needsUpdate = true
  return t
}

export function createConfettiTexture() {
  const S = 64
  const c = makeCanvas(S, S)
  const ctx = c.getContext('2d')
  ctx.clearRect(0, 0, S, S)
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.moveTo(10, 6)
  ctx.lineTo(56, 14)
  ctx.lineTo(48, 58)
  ctx.lineTo(8, 46)
  ctx.closePath()
  ctx.fill()
  return canvasTexture(c, { srgb: true, wrap: false })
}
