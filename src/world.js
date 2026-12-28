// Génération et description du monde ouvert de Physicia (64 000 px de large)
// Cinq régions libres d'accès : forêt, neige, désert, montagnes, volcan.
import { REGIONS, REGION_MONSTERS, WORLD_WIDTH, TRANSITION_WIDTH, regionIndexAt } from './config.js';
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

// ─────────────────────────── POINTS D'INTÉRÊT ───────────────────────────
// Grands repères visuels du fond (montagne immense de la forêt, massifs, etc.)
export const LANDMARKS = {
  forestMountain: 8800,
  snowMassif: 18600,
  desertArch: 30800,
  mountainMassif: 44900,
  volcanoPeak: 57600,
};

export const VILLAGES = [
  { id: 'v_forest', region: 0, x: 1050, y: 470, hw: 470, name: 'Clairbois' },
  { id: 'v_snow', region: 1, x: 13950, y: 455, hw: 470, name: 'Hivernel' },
  { id: 'v_desert', region: 2, x: 27000, y: 492, hw: 460, name: 'Sablesoleil' },
  { id: 'v_mountains', region: 3, x: 39600, y: 560, hw: 480, name: 'Hautvent' },
  { id: 'v_volcano', region: 4, x: 52350, y: 475, hw: 470, name: 'Braiseval' },
];

export const ARENAS = [
  { id: 'a_forest', region: 0, x: 11200, hw: 570, y: 480, boss: 'treant', weapon: 'root_blade', name: 'Clairière du Gardien' },
  { id: 'a_snow', region: 1, x: 24100, hw: 580, y: 470, boss: 'ice_colossus', weapon: 'frost_scythe', name: 'Cercle de Givre' },
  { id: 'a_desert', region: 2, x: 36500, hw: 580, y: 482, boss: 'dune_pharaoh', weapon: 'sun_scimitar', name: 'Nécropole des Dunes' },
  { id: 'a_mountains', region: 3, x: 49650, hw: 610, y: 570, boss: 'mountain_titan', weapon: 'storm_axe', name: 'Trône des Cimes' },
  { id: 'a_volcano', region: 4, x: 62450, hw: 600, y: 475, boss: 'ash_dragon', weapon: 'magma_hammer', name: 'Cœur de la Fournaise' },
];

// Oasis du désert et lacs gelés de la neige : des haltes qui varient les paysages.
export const OASIS = [
  { x: 33475, y: 474, hw: 175 },
];
export const FROZEN_LAKES = [
  { x: 17600, y: 446, hw: 420 },
  { x: 21400, y: 448, hw: 370 },
];

export const FLATS = [];
for (const v of VILLAGES) FLATS.push({ x0: v.x - v.hw, x1: v.x + v.hw, y: v.y, blend: 170 });
for (const a of ARENAS) FLATS.push({ x0: a.x - a.hw, x1: a.x + a.hw, y: a.y, blend: 190 });
for (const o of OASIS) FLATS.push({ x0: o.x - o.hw, x1: o.x + o.hw, y: o.y, blend: 150 });
for (const l of FROZEN_LAKES) FLATS.push({ x0: l.x - l.hw, x1: l.x + l.hw, y: l.y, blend: 170 });

export const SHRINES = [];
for (const v of VILLAGES) SHRINES.push({ id: `sh_${v.id}`, x: v.x - 330, name: `Sanctuaire de ${v.name}`, region: v.region });
for (const a of ARENAS) SHRINES.push({ id: `sh_${a.id}`, x: a.x - a.hw - 170, name: `Borne de ${a.name}`, region: a.region });
SHRINES.push({ id: 'sh_oasis', x: OASIS[0].x + OASIS[0].hw - 40, name: "Sanctuaire de l'Oasis", region: 2 });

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
  // Forêt
  [3150, 'hunter_axe'], [6700, 'sap_blade', 30, 1], [9450, null, 25, 2],
  // Neige
  [16300, 'frost_sword'], [19800, 'ice_pick', 35, 1], [22450, 'frost_spear', 35, 1],
  // Désert
  [28900, 'scimitar'], [31200, 'sun_spear', 40, 1], [34450, null, 45, 2],
  // Montagnes
  [41900, 'stone_sword'], [45200, 'thunder_lance'], [47100, 'peak_axe', 55, 2],
  // Volcan
  [53300, 'obsidian_sword'], [55800, 'ember_scythe'], [58450, 'forge_hammer', 50, 2], [60500, null, 65, 2],
];
FIELD_CHESTS.forEach((c, i) => {
  CHESTS.push({ id: `chest_f${i}`, x: c[0], weapon: c[1], shards: c[2] ?? 30, potions: c[3] ?? 1 });
});

// ─────────────────────────── TERRAIN ───────────────────────────
function rawGround(r, x) {
  switch (r) {
    case 0: // Forêt : collines douces et sentiers naturels
      return 460 + (fbm(x * 0.0011 + 3.1, 4) - 0.5) * 150 + (fbm(x * 0.006 + 1.7, 3) - 0.5) * 26;
    case 1: // Neige : plaines et corniches creusées par le gel
      {
        const base = 440 + (fbm(x * 0.0010 + 11.2, 4) - 0.5) * 185 + (fbm(x * 0.0045 + 5.1, 3) - 0.5) * 22;
        const shelf = Math.floor(fbm(x * 0.0018 + 2.7, 2) * 4) / 4;
        return base + (shelf - 0.375) * 54;
      }
    case 2: // Désert : grandes dunes souples et espaces ouverts
      return 482
        + Math.sin(x * 0.00145 + 1.1) * 42
        + (fbm(x * 0.00075 + 21.4, 3) - 0.5) * 96
        + (fbm(x * 0.0055 + 4.6, 3) - 0.5) * 18;
    case 3: // Montagnes : relief irrégulier, vallées, sommets et passages étroits
      {
        const n = fbm(x * 0.00175 + 31.9, 4);
        const ridge = Math.pow(fbm(x * 0.0048 + 4.4, 3), 2.0);
        return Math.max(255, 545 + (n - 0.5) * 430 + (ridge - 0.33) * 260 + (fbm(x * 0.011 + 8.5, 3) - 0.5) * 34);
      }
    default: // Volcan : reliefs déchiquetés et coulées
      return 468 + (fbm(x * 0.0016 + 41.3, 4) - 0.5) * 175 + (fbm(x * 0.008 + 3.3, 3) - 0.5) * 46
        + Math.abs(Math.sin(x * 0.0031 + 0.8)) * 26;
  }
}
function blendedRaw(x) {
  x = clamp(x, 0, WORLD_WIDTH);
  const r = regionIndexAt(x);
  const R = REGIONS[r];
  const W = TRANSITION_WIDTH;
  if (r > 0 && x - R.x0 < W) {
    const t = smooth((x - R.x0) / W);
    return lerp(rawGround(r - 1, x), rawGround(r, x), t);
  }
  if (r < 4 && R.x1 - x < W) {
    const t = smooth((R.x1 - x) / W);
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
  const R = REGIONS[4];
  let x = R.x0 + 1100;
  let i = 0;
  while (x < R.x1 - 900) {
    const h = hash2(i, 7.7);
    const len = 140 + hash2(i, 9.1) * 190;
    const cx = x + (hash2(i, 4.2) - 0.5) * 300;
    const blocked = inAnyFlat(cx, 260) || SHRINES.some(s => Math.abs(s.x - cx) < 300)
      || CHESTS.some(c => Math.abs(c.x - cx) < 240);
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
    const start = R.x0 + 900;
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
      // Les niveaux varient à l'intérieur de chaque région pour ne pas imposer d'ordre strict.
      const level = 1 + Math.floor(hash2(sid, 3.9) * 2.4) + Math.floor(r * 0.9);
      slots.push({ id: sid, x: jx, region: r, kind: pick, level, elite, alive: true, respawnAt: 0 });
    }
  }
  return slots;
}

// ─────────────────────────── DÉCOR ───────────────────────────
const PROP_TABLES = [
  { // Forêt
    back: [['tree', 34], ['tree2', 20], ['giant_tree', 10], ['bush_big', 18], ['ancient', 6], ['rock', 10]],
    front: [['grass', 34], ['flower', 22], ['mushroom', 12], ['fern', 22], ['rock_small', 8]],
  },
  { // Neige
    back: [['pine', 34], ['pine_snow', 34], ['ice_cliff', 9], ['ice_spike', 12], ['dead_tree', 6], ['snow_rock', 14]],
    front: [['snow_grass', 34], ['snow_rock', 22], ['frozen_bush', 20], ['ice_shard', 16], ['snow_patch', 12]],
  },
  { // Désert
    back: [['cactus', 26], ['cactus_tall', 16], ['sandstone_spire', 22], ['desert_mesa', 12], ['desert_arch', 7], ['desert_rock', 18], ['palm', 9]],
    front: [['dune_grass', 34], ['dry_bush', 22], ['desert_rock', 20], ['desert_bone', 10], ['cactus_small', 18]],
  },
  { // Montagnes
    back: [['pine_dark', 34], ['boulder_big', 22], ['rock_spire', 22], ['rock_arch', 8], ['dead_tree', 9], ['alpine_rock', 14]],
    front: [['alpine_grass', 34], ['rock_small', 26], ['flower_blue', 18], ['snow_patch', 16]],
  },
  { // Volcan
    back: [['dead_tree2', 28], ['basalt_spire', 24], ['lavarock', 26], ['obsidian_spike', 12], ['dead_tree', 8]],
    front: [['charred_bush', 32], ['ember_rock', 28], ['bone', 16], ['vent', 20]],
  },
];
const PROP_DENSITY = [
  { back: 0.93, front: 0.84 },
  { back: 0.76, front: 0.64 },
  { back: 0.66, front: 0.56 },
  { back: 0.82, front: 0.68 },
  { back: 0.76, front: 0.64 },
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
    const t = c * 12.9898;
    // prop arrière-plan
    const xb = c * CELL + hash(t + 2.3) * CELL;
    const rb = regionIndexAt(xb);
    const db = PROP_DENSITY[rb];
    const hb = hash(t + 1.7);
    if (hb < db.back && !inAnyFlat(xb, 30)) {
      out.push({
        type: pickWeighted(PROP_TABLES[rb].back, hash(t + 2.9)), x: xb, y: groundY(xb),
        s: 0.72 + hash(t + 3.1) * 0.75, seed: hash(t + 4.4), back: true, sway: hash(t + 5.2) * 6.28,
      });
    }
    // prop premier plan
    const hf = hash(t + 6.1);
    const xf = c * CELL + hash(t + 7.9) * CELL;
    const rf = regionIndexAt(xf);
    if (hf < PROP_DENSITY[rf].front) {
      out.push({
        type: pickWeighted(PROP_TABLES[rf].front, hash(t + 8.3)), x: xf, y: groundY(xf),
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
  return `${R.tag} — ${R.name}`;
}
