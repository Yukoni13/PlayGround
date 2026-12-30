import * as THREE from 'three';
import { POIS, RIVER, ROADS, PEAKS, WORLD } from './data.js';
import { clamp, lerp, smoothstep, fbm, segmentPointDist2D } from './utils.js';

export const WATER_Y = WORLD.waterY;

function baseHeight(x, z) {
  let h = 4.6 + fbm(x * 0.011 + 3.1, z * 0.011 - 1.2, 4) * 8.0 + fbm(x * 0.034 - 2.0, z * 0.034 + 4.0, 3) * 2.7;
  h += Math.sin(x * 0.045 + 0.7) * Math.sin(z * 0.05 - 1.1) * 1.25;
  for (const [px, pz, ph, pr] of PEAKS) {
    const dd = Math.hypot(x - px, z - pz);
    if (dd < pr) {
      const t = 1 - dd / pr; const s = t * t * (3 - 2 * t);
      h += ph * s * (0.86 + 0.14 * fbm(x * 0.07, z * 0.07, 2));
    }
  }
  return h;
}

export const POI_H = {};
for (const p of POIS) {
  const minH = p.type === 'boss' ? 11.5 : p.type === 'ruins' ? 12.0 : p.type === 'start' ? 13.0 : 5.2;
  POI_H[p.id] = Math.max(baseHeight(p.x, p.z), minH);
}

export function riverDistance(x, z) {
  let best = 1e9;
  for (let i = 0; i < RIVER.length - 1; i++) {
    const d = segmentPointDist2D(RIVER[i][0], RIVER[i][1], RIVER[i + 1][0], RIVER[i + 1][1], x, z).d;
    if (d < best) best = d;
  }
  return best;
}

export function roadDistance(x, z) {
  let best = 1e9;
  for (const road of ROADS) for (let i = 0; i < road.length - 1; i++) {
    const d = segmentPointDist2D(road[i][0], road[i][1], road[i + 1][0], road[i + 1][1], x, z).d;
    if (d < best) best = d;
  }
  return best;
}

export function heightAt(x, z) {
  let h = baseHeight(x, z);
  // flatten village / camp / ruin plateaus
  for (const p of POIS) {
    const dx = x - p.x, dz = z - p.z; const rr = p.r * 1.32;
    if (dx * dx + dz * dz < rr * rr) {
      const d = Math.hypot(dx, dz);
      const b = 1 - smoothstep(p.r * 0.58, rr, d);
      h = lerp(h, POI_H[p.id], b);
    }
  }
  // carve river ravine down to the water table
  const rd = riverDistance(x, z);
  if (rd < 21) {
    const t = 1 - smoothstep(4.0, 21, rd);
    const b = t * t * (3 - 2 * t);
    const bed = -2.7 + fbm(x * 0.11, z * 0.11, 2) * 0.45;
    h = lerp(h, bed, b * 0.985);
  }
  // submerge the outer rim into the northern sea
  const d = Math.hypot(x, z);
  if (d > 200) {
    const t = smoothstep(200, 256, d);
    h = lerp(h, -9.5, t);
  }
  return h;
}

const _n = new THREE.Vector3();
export function normalAt(x, z, out = _n) {
  const e = 0.7;
  const hx = heightAt(x + e, z) - heightAt(x - e, z);
  const hz = heightAt(x, z + e) - heightAt(x, z - e);
  return out.set(-hx, 2 * e, -hz).normalize();
}
export function slopeAt(x, z) {
  const e = 0.8;
  const hx = heightAt(x + e, z) - heightAt(x - e, z);
  const hz = heightAt(x, z + e) - heightAt(x, z - e);
  return Math.hypot(hx, hz) / (2 * e);
}
export function snapToLand(x, z, margin = 0.65) {
  if (heightAt(x, z) > WATER_Y + margin) return { x, z };
  for (let r = 2; r <= 28; r += 2) {
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2;
      const nx = x + Math.cos(a) * r, nz = z + Math.sin(a) * r;
      if (heightAt(nx, nz) > WATER_Y + margin) return { x: nx, z: nz };
    }
  }
  return { x: 0, z: 46 };
}
