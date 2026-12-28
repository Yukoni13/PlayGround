// Génération et description du monde ouvert d'Aetheria (64 000 px de large)
import { REGIONS, REGION_MONSTERS, WORLD_WIDTH, GATE_X, regionIndexAt } from './config.js';
export { regionIndexAt } from './config.js';

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

export function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}
export function hash2(a, b) { return hash(a * 1.31 + b * 57.17 + 13.3); }
export function noise1(x) {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return hash(i) * (1 - u) + hash(i + 1) * u;
}
export function fbm(x, oct = 4) {
  let a = 0, amp = 0.5, f = 1, norm = 0;
  for (let i = 0; i < oct; i++) { a += noise1(x * f + i * 17.31) * amp; norm += amp; amp *= 0.5; f *= 2.03; }
  return a / norm;
}

// ─────────────────────────── LAYOUT ───────────────────────────
export const VILLAGES = [
  { id: 'v_forest', region: 0, x: 1050, y: 470, hw: 470, name: 'Clairbois' },
  { id: 'v_snow', region: 1, x: 13950, y: 455, hw: 470, name: 'Hivernel' },
  { id: 'v_volcano', region: 2, x: 26750, y: 475, hw: 470, name: 'Braiseval' },
  { id: 'v_mountains', region: 3, x: 39600, y: 560, hw: 480, name: 'Hautvent' },
];

export const ARENAS = [
  { id: 'a_forest', region: 0, x: 11200, hw: 570, y: 480, boss: 'treant', weapon: 'root_blade', name: 'Clairière du Gardien' },
  { id: 'a_snow', region: 1, x: 24100, hw: 580, y: 470, boss: 'ice_colossus', weapon: 'frost_scythe', name: 'Cercle de Givre' },
  { id: 'a_volcano', region: 2, x: 36900, hw: 590, y: 475, boss: 'ash_dragon', weapon: 'magma_hammer', name: 'Cœur de la Fournaise' },
  { id: 'a_mountains', region: 3, x: 49650, hw: 610, y: 570, boss: 'mountain_titan', weapon: 'storm_axe', name: 'Trône des Cimes' },
  { id: 'a_gods', region: 4, x: 62400, hw: 640, y: 430, boss: 'god_king', weapon: null, name: 'Sanctuaire du Panthéon' },
];

export const FLATS = [];
for (const v of VILLAGES) FLATS.push({ x0: v.x - v.hw, x1: v.x + v.hw, y: v.y, blend: 170 });
for (const a of ARENAS) FLATS.push({ x0: a.x - a.hw, x1: a.x + a.hw, y: a.y, blend: 190 });
FLATS.push({ x0: GATE_X - 360, x1: GATE_X + 560, y: 452, blend: 200 });
FLATS.push({ x0: 58500, x1: 60600, y: 445, blend: 260 });

export const SHRINES = [];
for (const v of VILLAGES) SHRINES.push({ id: `sh_${v.id}`, x: v.x - 330, name: `Sanctuaire de ${v.name}`, region: v.region });
for (const a of ARENAS) SHRINES.push({ id: `sh_${a.id}`, x: a.x - a.hw - 170, name: `Borne de ${a.name}`, region: a.region });
SHRINES.push({ id: 'sh_gate', x: GATE_X + 620, name: 'Sanctuaire de la Porte', region: 4 });
SHRINES.push({ id: 'sh_gods_entry', x: GATE_X + 1150, name: 'Autel du Seuil', region: 4 });

export const NPCS = [];
for (const v of VILLAGES) {
  NPCS.push({ id: `elder_${v.region}`, kind: 'elder', x: v.x - 70, name: 'Ancien', dialog: `elder_${REGIONS[v.region].id}`, region: v.region });
  NPCS.push({ id: `smith_${v.region}`, kind: 'smith', x: v.x + 90, name: 'Forgeron', dialog: 'blacksmith', region: v.region });
}

export const CHESTS = [];
for (const v of VILLAGES) {
  CHESTS.push({ id: `chest_${v.id}`, x: v.x + 270, shards: 15 + v.region * 12, potions: v.region === 0 ? 1 : 2, weapon: null });
}
const FIELD_CHESTS = [
  [3150, 'hunter_axe'], [6700, 'sap_blade', 30, 1], [9250, null, 25, 2],
  [16300, 'frost_sword'], [19800, 'ice_pick', 35, 1], [22100, null, 45, 2],
  [28900, 'obsidian_sword'], [32600, 'ember_scythe'], [34700, 'forge_hammer', 45, 2],
  [41900, 'stone_sword'], [45200, 'thunder_lance'], [47100, 'peak_axe', 55, 2],
  [55200, null, 110, 3], [58900, null, 140, 3],
];
FIELD_CHESTS.forEach((c, i) => {
  CHESTS.push({ id: `chest_f${i}`, x: c[0], weapon: c[1], shards: c[2] ?? 30, potions: c[3] ?? 1 });
});

// ─────────────────────────── TERRAIN ───────────────────────────
function rawGround(r, x) {
  switch (r) {
    case 0: return 460 + (fbm(x * 0.0011 + 3.1, 4) - 0.5) * 150 + (fbm(x * 0.006 + 1.7, 3) - 0.5) * 26;
    case 1: return 440 + (fbm(x * 0.0010 + 11.2, 4) - 0.5) * 175 + (fbm(x * 0.0045 + 5.1, 3) - 0.5) * 22;
    case 2: return 470 + (fbm(x * 0.0015 + 21.4, 4) - 0.5) * 210 + (fbm(x * 0.008 + 2.2, 3) - 0.5) * 38;
    case 3: return Math.max(300, 560 + (fbm(x * 0.0019 + 31.9, 4) - 0.5) * 380 + (fbm(x * 0.007 + 8.5, 3) - 0.5) * 44);
    default: return 430 + (fbm(x * 0.0012 + 41.3, 4) - 0.5) * 90 + (fbm(x * 0.004 + 3.3, 3) - 0.5) * 12;
  }
}
function blendedRaw(x) {
  x = clamp(x, 0, WORLD_WIDTH);
  const r = regionIndexAt(x);
  const R = REGIONS[r];
  if (r > 0 && x - R.x0 < 380) {
    const t = smooth((x - R.x0) / 380);
    return lerp(rawGround(r - 1, x), rawGround(r, x), t);
  }
  if (r < 4 && R.x1 - x < 380) {
    const t = smooth((R.x1 - x) / 380);
    return lerp(rawGround(r + 1, x), rawGround(r, x), t);
  }
  return rawGround(r, x);
}

export function groundY(x) {
  let y = blendedRaw(x);
  let wsum = 0, fsum = 0;
  for (let i = 0; i < FLATS.length; i++) {
    const f = FLATS[i];
    if (x > f.x0 - f.blend && x < f.x1 + f.blend) {
      let w = 1;
      if (x < f.x0) w = smooth((x - (f.x0 - f.blend)) / f.blend);
      else if (x > f.x1) w = smooth(((f.x1 + f.blend) - x) / f.blend);
      wsum += w; fsum += f.y * w;
    }
  }
  if (wsum > 1) { fsum /= wsum; wsum = 1; }
  return y * (1 - wsum) + fsum;
}

export function inAnyFlat(x, margin = 0) {
  for (const f of FLATS) if (x > f.x0 - margin && x < f.x1 + margin) return true;
  return false;
}
export function flatAt(x) {
  for (const f of FLATS) if (x >= f.x0 && x <= f.x1) return f;
  return null;
}

// ─────────────────────────── LAVE ───────────────────────────
export const LAVA_POOLS = [];
(function genLava() {
  const R = REGIONS[2];
  let x = R.x0 + 1100;
  let i = 0;
  while (x < R.x1 - 900) {
    const h = hash2(i, 7.7);
    const len = 140 + hash2(i, 9.1) * 190;
    const cx = x + (hash2(i, 4.2) - 0.5) * 300;
    const blocked = inAnyFlat(cx, 260) || SHRINES.some(s => Math.abs(s.x - cx) < 300) || CHESTS.some(c => Math.abs(c.x - cx) < 240) || Math.abs(cx - GATE_X) < 600;
    if (h < 0.5 && !blocked) LAVA_POOLS.push({ x0: cx - len / 2, x1: cx + len / 2, cx });
    x += 720;
    i++;
  }
})();
export function lavaAt(x) {
  for (let i = 0; i < LAVA_POOLS.length; i++) {
    const p = LAVA_POOLS[i];
    if (x > p.x0 && x < p.x1) return p;
  }
  return null;
}

// ─────────────────────────── SPAWNS ───────────────────────────
export function buildSpawnSlots() {
  const slots = [];
  let sid = 0;
  for (let r = 0; r < 5; r++) {
    const R = REGIONS[r];
    const start = r === 4 ? GATE_X + 700 : R.x0 + 900;
    const end = R.x1 - 250;
    for (let x = start; x < end; x += 300 + hash2(sid, 1.3) * 190) {
      sid++;
      const jx = x + (hash2(sid, 2.2) - 0.5) * 140;
      if (r === 0 && jx < 1900) continue;
      if (inAnyFlat(jx, 520)) continue;
      if (SHRINES.some(s => Math.abs(s.x - jx) < 240)) continue;
      if (lavaAt(jx)) continue;
      const kinds = REGION_MONSTERS[r];
      const pick = kinds[Math.floor(hash2(sid, 5.4) * kinds.length) % kinds.length];
      const elite = hash2(sid, 8.8) < 0.11 && r > 0;
      const level = 1 + r * 2 + (hash2(sid, 3.9) < 0.3 ? 1 : 0);
      slots.push({ id: sid, x: jx, region: r, kind: pick, level, elite, alive: true, respawnAt: 0 });
    }
  }
  return slots;
}

// ─────────────────────────── DÉCOR ───────────────────────────
const PROP_TABLES = [
  { back: [['tree', 46], ['tree2', 22], ['bush_big', 14], ['ancient', 5], ['rock', 13]], front: [['grass', 40], ['flower', 26], ['mushroom', 12], ['fern', 14], ['rock_small', 8]] },
  { back: [['pine', 42], ['pine_snow', 26], ['ice_spike', 10], ['dead_tree', 8], ['snow_rock', 14]], front: [['snow_grass', 38], ['snow_rock', 24], ['frozen_bush', 22], ['ice_shard', 16]] },
  { back: [['dead_tree', 34], ['basalt_spire', 24], ['lavarock', 26], ['dead_tree2', 16]], front: [['charred_bush', 34], ['ember_rock', 30], ['bone', 16], ['vent', 20]] },
  { back: [['pine_dark', 44], ['boulder_big', 22], ['rock_spire', 20], ['dead_tree', 14]], front: [['alpine_grass', 38], ['rock_small', 26], ['flower_blue', 20], ['snow_patch', 16]] },
  { back: [['gold_pillar', 36], ['celestial_tree', 28], ['marble_arch', 18], ['gold_pillar', 18]], front: [['gold_flower', 36], ['marble_rock', 26], ['gold_grass', 38]] },
];
function pickWeighted(list, h) {
  let total = 0;
  for (const it of list) total += it[1];
  let v = h * total;
  for (const it of list) { v -= it[1]; if (v <= 0) return it[0]; }
  return list[0][0];
}

export function getProps(x0, x1) {
  const out = [];
  const CELL = 112;
  const c0 = Math.floor(x0 / CELL) - 1, c1 = Math.floor(x1 / CELL) + 1;
  for (let c = c0; c <= c1; c++) {
    const cx = (c + 0.5) * CELL;
    const r = regionIndexAt(cx);
    const table = PROP_TABLES[r];
    const t = c * 12.9898;
    // prop arrière-plan
    const hb = hash(t + 1.7);
    const xb = c * CELL + hash(t + 2.3) * CELL;
    if (hash(t + 0.4) < 0.82 && !inAnyFlat(xb, 30)) {
      out.push({
        type: pickWeighted(table.back, hb), x: xb, y: groundY(xb),
        s: 0.72 + hash(t + 3.1) * 0.75, seed: hash(t + 4.4), back: true, sway: hash(t + 5.2) * 6.28,
      });
    }
    // prop premier plan
    const hf = hash(t + 6.1);
    const xf = c * CELL + hash(t + 7.9) * CELL;
    if (hf < 0.72) {
      out.push({
        type: pickWeighted(table.front, hash(t + 8.3)), x: xf, y: groundY(xf),
        s: 0.7 + hash(t + 9.7) * 0.7, seed: hash(t + 10.1), back: false, sway: hash(t + 11.3) * 6.28,
      });
    }
  }
  return out;
}

// ─────────────────────────── AIDES CARTE ───────────────────────────
export function arenaAt(x) {
  for (const a of ARENAS) if (Math.abs(x - a.x) < a.hw) return a;
  return null;
}
export function villageAt(x) {
  for (const v of VILLAGES) if (Math.abs(x - v.x) < v.hw) return v;
  return null;
}

export function worldInfoAt(x) {
  const r = regionIndexAt(x);
  const R = REGIONS[r];
  return `${R.nation} — ${R.name}`;
}
