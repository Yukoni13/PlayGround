export const TAU = Math.PI * 2

export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
export const saturate = (v) => clamp(v, 0, 1)
export const lerp = (a, b, t) => a + (b - a) * t
export const invLerp = (a, b, v) => saturate((v - a) / (b - a))
export const smoothstep = (a, b, v) => {
  const t = saturate((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

/** Frame-rate independent exponential smoothing. */
export const damp = (current, target, lambda, dt) =>
  current + (target - current) * (1 - Math.exp(-lambda * dt))

export function dampVec2(obj, tx, tz, lambda, dt) {
  const k = 1 - Math.exp(-lambda * dt)
  obj.x += (tx - obj.x) * k
  obj.z += (tz - obj.z) * k
}

export function dampAngle(current, target, lambda, dt) {
  let d = ((target - current + Math.PI) % TAU + TAU) % TAU - Math.PI
  return current + d * (1 - Math.exp(-lambda * dt))
}

export function angleDiff(a, b) {
  return ((b - a + Math.PI) % TAU + TAU) % TAU - Math.PI
}

export function dist2D(ax, az, bx, bz) {
  const dx = ax - bx
  const dz = az - bz
  return Math.hypot(dx, dz)
}

export function distSq2D(ax, az, bx, bz) {
  const dx = ax - bx
  const dz = az - bz
  return dx * dx + dz * dz
}

/** Deterministic PRNG (Mulberry32). */
export function seededRandom(seed = 1337) {
  let a = seed >>> 0
  return function rand() {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function gaussian(rand = Math.random) {
  let u = 0
  let v = 0
  while (u === 0) u = rand()
  while (v === 0) v = rand()
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(TAU * v)
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds))
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`
}

/** True when a world point is inside a (slightly expanded) puddle ellipse. */
export function puddleFactor(x, z, puddles, margin = 1) {
  let best = 0
  for (let i = 0; i < puddles.length; i++) {
    const p = puddles[i]
    const dx = (x - p[0]) / (p[2] * margin)
    const dz = (z - p[1]) / (p[3] * margin)
    const d = Math.hypot(dx, dz)
    if (d < 1) best = Math.max(best, 1 - d)
  }
  return best
}

export function hashString(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}
