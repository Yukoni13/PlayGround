// Génération et description du monde ouvert de PHYSICIA
// Cinq régions de 14 000 px (Forêt, Neige, Désert, Montagnes, Volcan) + la Demeure de GOD.
import {
  REGIONS, REGION_MONSTERS, REGION_WIDTH, WORLD_WIDTH, REALM_X0, REALM_X1,
  FOREST_PEAK_X, PORTAL_X, SUMMIT_Y, GOD_ARENA, regionIndexAt,
  DUNGEONS, dungeonAt, isDungeonX,
} from './config.js';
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

// ─────────────────────────── LES CINQ GRANDES MONTAGNES ───────────────────────────
// Chaque région possède une grande montagne à gravir : son sommet abrite le
// gardien régional, l'autel de l'Arme Originelle et (en forêt) le portail de GOD.
export const FOREST_MOUNTAIN = { region: 0, x: FOREST_PEAK_X, halfW: 3000, topW: 420, height: 300 };
export const MOUNTAINS = [
  FOREST_MOUNTAIN,
  { region: 1, x: 25200, halfW: 2800, topW: 620, height: 302 },
  { region: 2, x: 39100, halfW: 2700, topW: 620, height: 262 },
  { region: 3, x: 53300, halfW: 2700, topW: 640, height: 222 },
  { region: 4, x: 67300, halfW: 2700, topW: 640, height: 251 },
];
export function onForestMountain(x) {
  return Math.abs(x - FOREST_PEAK_X) < FOREST_MOUNTAIN.halfW;
}
export function mountainAtRegion(r) { return MOUNTAINS[r] || null; }
export function mountainAt(x) {
  for (const m of MOUNTAINS) if (Math.abs(x - m.x) < m.halfW) return m;
  return null;
}

// ─────────────────────────── LAYOUT ───────────────────────────
export const VILLAGES = [
  { id: 'v_forest', region: 0, x: 1100, y: 470, hw: 470, name: 'Clairbois' },
  { id: 'v_snow', region: 1, x: 15100, y: 455, hw: 470, name: 'Hivernel' },
  { id: 'v_desert', region: 2, x: 29100, y: 480, hw: 480, name: 'Mirador' },
  { id: 'v_mountains', region: 3, x: 43100, y: 540, hw: 470, name: 'Hautvent' },
  { id: 'v_volcano', region: 4, x: 57100, y: 475, hw: 470, name: 'Braiseval' },
];

export const ARENAS = [
  { id: 'a_forest', region: 0, x: 10200, hw: 320, y: 170, boss: 'treant', weapon: 'root_blade', name: 'Sommet du Mont Émeraude' },
  { id: 'a_snow', region: 1, x: 25200, hw: 580, y: 170, boss: 'ice_colossus', weapon: 'frost_scythe', name: 'Cime de Givre' },
  { id: 'a_desert', region: 2, x: 39100, hw: 590, y: 185, boss: 'sand_colossus', weapon: 'sun_scimitar', name: 'Plateau du Zénith' },
  { id: 'a_mountains', region: 3, x: 53300, hw: 600, y: 185, boss: 'mountain_titan', weapon: 'storm_axe', name: 'Trône des Cimes' },
  { id: 'a_volcano', region: 4, x: 67300, hw: 600, y: 180, boss: 'ash_dragon', weapon: 'magma_hammer', name: 'Cratère des Cendres' },
];

// Portails de donjon : un par région, chacun mène vers un donjon hors monde.
export const PORTALS = DUNGEONS.map((d, i) => ({
  id: `portal_${d.id}`, dungeon: d, region: d.region, name: d.name,
  x: [13600, 22000, 34100, 45900, 62200][i],
}));

export const FROZEN_LAKE = { x0: 18800, x1: 21800, y: 505 };

export const FLATS = [];
for (const v of VILLAGES) FLATS.push({ x0: v.x - v.hw, x1: v.x + v.hw, y: v.y, blend: 170 });
for (const a of ARENAS) FLATS.push({ x0: a.x - a.hw, x1: a.x + a.hw, y: a.y, blend: 190 });
// Plateau du sommet du Mont Émeraude (portail de GOD)
FLATS.push({ x0: PORTAL_X - 300, x1: PORTAL_X + 360, y: SUMMIT_Y, blend: 250 });
// Lac gelé de la région enneigée
FLATS.push({ x0: FROZEN_LAKE.x0, x1: FROZEN_LAKE.x1, y: FROZEN_LAKE.y, blend: 170 });
// Demeure de GOD
FLATS.push({ x0: REALM_X0 + 180, x1: REALM_X1 - 220, y: GOD_ARENA.y, blend: 150 });

export const SHRINES = [];
for (const v of VILLAGES) SHRINES.push({ id: `sh_${v.id}`, x: v.x - 330, name: `Sanctuaire de ${v.name}`, region: v.region });
for (const a of ARENAS) SHRINES.push({ id: `sh_${a.id}`, x: a.x - a.hw - 170, name: `Borne de ${a.name}`, region: a.region });
SHRINES.push({ id: 'sh_summit', x: PORTAL_X - 920, name: 'Sanctuaire du Sommet', region: 0 });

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
  [3200, 'hunter_axe'], [5200, 'sap_blade', 30, 1], [12700, null, 35, 2],
  // Neige
  [16600, 'frost_sword'], [19600, 'ice_pick', 35, 1], [22400, 'frost_spear', 40, 1], [27000, null, 45, 2],
  // Désert
  [30700, 'dune_saber'], [33300, 'mirage_spear', 40, 1], [35600, null, 50, 2], [37600, 'bone_spear'], [41100, null, 55, 2],
  // Montagnes
  [44600, 'stone_sword'], [47000, 'thunder_lance'], [49300, 'peak_axe', 55, 2], [54800, null, 60, 2],
  // Volcan
  [58900, 'obsidian_sword'], [61100, 'ember_scythe'], [63400, 'forge_hammer', 55, 2], [65100, null, 60, 3], [69500, null, 80, 3],
];
FIELD_CHESTS.forEach((c, i) => {
  CHESTS.push({ id: `chest_f${i}`, x: c[0], weapon: c[1], shards: c[2] ?? 30, potions: c[3] ?? 1 });
});
// Trésors des donjons (butin de fin de donjon, une seule fois par donjon)
for (const d of DUNGEONS) {
  CHESTS.push({ id: `chest_${d.id}`, x: d.chestX, weapon: d.weapon, shards: d.shards, potions: d.potions });
}

// ─────────────────────────── TERRAIN ───────────────────────────
function ridgeBump(x, cx, halfW, h) {
  const t = (x - cx) / halfW;
  if (Math.abs(t) >= 1) return 0;
  return h * Math.pow(Math.cos(t * Math.PI * 0.5), 2);
}
function mesa(x, cx, halfW, topW, h) {
  const d = Math.abs(x - cx);
  if (d >= halfW) return 0;
  if (d <= topW) return h;
  const t = (halfW - d) / (halfW - topW);
  return h * smooth(t);
}
function peakMountain(x, m) {
  const d = Math.abs(x - m.x);
  const { halfW, topW, height } = m;
  if (d >= halfW) return 0;
  if (d <= topW) return height;
  const t = (halfW - d) / (halfW - topW);
  const s = smooth(t);
  const rough = Math.sin(x * 0.014 + m.region * 2.1) * 9 * s * (1 - t) + Math.sin(x * 0.031 + 1.2 + m.region) * 4 * s * (1 - t);
  return height * s + rough;
}

function rawGround(r, x) {
  switch (r) {
    case 0: // Forêt : collines douces + immense Mont Émeraude
      return 470 + (fbm(x * 0.0011 + 3.1, 4) - 0.5) * 140 + (fbm(x * 0.006 + 1.7, 3) - 0.5) * 26 - peakMountain(x, MOUNTAINS[0]);
    case 1: // Neige : plaines blanches, falaises glacées, grande Cime de Givre
      return 455 + (fbm(x * 0.0010 + 11.2, 4) - 0.5) * 185 + (fbm(x * 0.0045 + 5.1, 3) - 0.5) * 26
        - ridgeBump(x, 16900, 1600, 190) - peakMountain(x, MOUNTAINS[1]);
    case 2: // Désert : dunes, mesas et plateaux arides + plateau du Zénith
      return 485 + (fbm(x * 0.0015 + 21.4, 4) - 0.5) * 120 + Math.sin(x * 0.0041 + 0.7) * 38 + (fbm(x * 0.008 + 2.2, 3) - 0.5) * 16
        - mesa(x, 32200, 820, 330, 130) - mesa(x, 35100, 960, 430, 165) - mesa(x, 41000, 650, 280, 110) - peakMountain(x, MOUNTAINS[2]);
    case 3: // Montagnes : relief irrégulier + grand sommet du Trône des Cimes
      return Math.max(248, 520 + (fbm(x * 0.0019 + 31.9, 4) - 0.5) * 430 + (fbm(x * 0.007 + 8.5, 3) - 0.5) * 72
        - ridgeBump(x, 45600, 1400, 170) - ridgeBump(x, 48400, 1250, 215) - ridgeBump(x, 51100, 1500, 190))
        - peakMountain(x, MOUNTAINS[3]);
    case 4: // Volcan : roches sombres, reliefs volcaniques + cratère volcanique
      return 465 + (fbm(x * 0.0015 + 41.4, 4) - 0.5) * 185 + Math.sin(x * 0.0038 + 1.3) * 30 + (fbm(x * 0.009 + 2.2, 3) - 0.5) * 34
        - ridgeBump(x, 60600, 1350, 150) - ridgeBump(x, 64300, 1500, 185) - ridgeBump(x, 69200, 900, 95)
        - peakMountain(x, MOUNTAINS[4]);
    case 5: // Demeure de GOD
      return GOD_ARENA.y;
    default: return 460;
  }
}
function blendedRaw(x) {
  x = clamp(x, 0, REALM_X1 - 1);
  const r = x < REALM_X0 ? Math.min(4, Math.floor(x / REGION_WIDTH)) : 5;
  const R = REGIONS[r];
  if (r > 0 && x - R.x0 < 380) {
    const t = smooth((x - R.x0) / 380);
    return lerp(rawGround(r - 1, x), rawGround(r, x), t);
  }
  if (r < 5 && R.x1 - x < 380) {
    const t = smooth((R.x1 - x) / 380);
    return lerp(rawGround(r + 1, x), rawGround(r, x), t);
  }
  return rawGround(r, x);
}

export function groundY(x) {
  const dun = dungeonAt(x);
  if (dun) return dun.floorY;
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
export function onFrozenLake(x) {
  return x > FROZEN_LAKE.x0 && x < FROZEN_LAKE.x1;
}

// ─────────────────────────── LAVE ───────────────────────────
export const LAVA_POOLS = [];
(function genLava() {
  const R = REGIONS[4];
  let x = R.x0 + 900;
  let i = 0;
  while (x < R.x1 - 800) {
    const h = hash2(i, 7.7);
    const len = 140 + hash2(i, 9.1) * 170;
    const cx = x + (hash2(i, 4.2) - 0.5) * 280;
    const blocked = inAnyFlat(cx, 300)
      || SHRINES.some(s => Math.abs(s.x - cx) < 320)
      || CHESTS.some(c => Math.abs(c.x - cx) < 260)
      || NPCS.some(n => Math.abs(n.x - cx) < 220);
    if (h < 0.55 && !blocked) LAVA_POOLS.push({ x0: cx - len / 2, x1: cx + len / 2, cx });
    x += 760;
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
      if (r === 0 && jx < 2000) continue;
      if (inAnyFlat(jx, 520)) continue;
      if (SHRINES.some(s => Math.abs(s.x - jx) < 240)) continue;
      if (CHESTS.some(c => Math.abs(c.x - jx) < 190)) continue;
      if (NPCS.some(n => Math.abs(n.x - jx) < 160)) continue;
      if (lavaAt(jx)) continue;
      if (r === 0 && Math.abs(jx - PORTAL_X) < 700) continue;
      const kinds = REGION_MONSTERS[r];
      if (!kinds.length) continue;
      const pick = kinds[Math.floor(hash2(sid, 5.4) * kinds.length) % kinds.length];
      const elite = hash2(sid, 8.8) < 0.11 && r > 0;
      const level = 1 + r * 2 + (hash2(sid, 3.9) < 0.3 ? 1 : 0);
      slots.push({ id: sid, x: jx, region: r, kind: pick, level, elite, alive: true, respawnAt: 0 });
    }
  }
  // Donjons : population propre à chaque salle souterraine
  DUNGEONS.forEach((d, di) => {
    let x = d.x0 + 640;
    let k = 0;
    while (x < d.chestX - 190) {
      sid++;
      const kind = d.mobs[k % d.mobs.length];
      slots.push({
        id: sid, x: x + (hash2(sid, 2.2) - 0.5) * 70, region: 6 + di, kind,
        level: 2 + d.region * 2 + (di >= 3 ? 1 : 0), elite: k === 3, alive: true, respawnAt: 0,
      });
      x += 172 + hash2(sid, 1.3) * 58;
      k++;
    }
  });
  return slots;
}

// ─────────────────────────── DÉCOR ───────────────────────────
const PROP_TABLES = [
  // 0 — Forêt
  { back: [['tree', 46], ['tree2', 22], ['bush_big', 14], ['ancient', 5], ['rock', 13]], front: [['grass', 40], ['flower', 26], ['mushroom', 12], ['fern', 14], ['rock_small', 8]] },
  // 1 — Neige
  { back: [['pine', 42], ['pine_snow', 26], ['ice_spike', 10], ['dead_tree', 8], ['snow_rock', 14]], front: [['snow_grass', 38], ['snow_rock', 24], ['frozen_bush', 22], ['ice_shard', 16]] },
  // 2 — Désert
  { back: [['cactus', 36], ['sandstone_arch', 13], ['sandstone_spire', 20], ['desert_rock', 18], ['palm', 17], ['dead_tree', 8]], front: [['sand_grass', 32], ['sand_rock', 26], ['desert_flower', 18], ['dry_bush', 20], ['skull_bone', 10]] },
  // 3 — Montagnes
  { back: [['pine_dark', 44], ['boulder_big', 22], ['rock_spire', 20], ['dead_tree', 14]], front: [['alpine_grass', 38], ['rock_small', 26], ['flower_blue', 20], ['snow_patch', 16]] },
  // 4 — Volcan
  { back: [['dead_tree', 34], ['basalt_spire', 24], ['lavarock', 26], ['dead_tree2', 16]], front: [['charred_bush', 34], ['ember_rock', 30], ['bone', 16], ['vent', 20]] },
  // 5 — Demeure de GOD
  { back: [['gold_pillar', 36], ['celestial_tree', 28], ['marble_arch', 18], ['gold_pillar', 18]], front: [['gold_flower', 36], ['marble_rock', 26], ['gold_grass', 38]] },
  // 6-10 — Donjons (réutilisent le décor de leur région d'origine, en plus dense)
  { back: [['tree', 34], ['bush_big', 22], ['ancient', 18], ['rock', 26]], front: [['grass', 34], ['mushroom', 30], ['fern', 36]] },
  { back: [['pine_snow', 34], ['ice_spike', 30], ['snow_rock', 24], ['dead_tree', 12]], front: [['snow_rock', 34], ['ice_shard', 34], ['frozen_bush', 32]] },
  { back: [['sandstone_spire', 26], ['sandstone_arch', 20], ['desert_rock', 30], ['dead_tree', 12]], front: [['sand_rock', 32], ['dry_bush', 34], ['skull_bone', 24]] },
  { back: [['rock_spire', 30], ['boulder_big', 28], ['pine_dark', 22], ['dead_tree', 10]], front: [['rock_small', 36], ['snow_patch', 24], ['alpine_grass', 28]] },
  { back: [['basalt_spire', 32], ['lavarock', 30], ['dead_tree2', 20], ['ember_rock', 18]], front: [['charred_bush', 34], ['ember_rock', 36], ['bone', 20]] },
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
    if (!table) continue;
    const t = c * 12.9898;
    const realm = r === 5;
    // prop arrière-plan
    const hb = hash(t + 1.7);
    const xb = c * CELL + hash(t + 2.3) * CELL;
    const blockedB = inAnyFlat(xb, 30) && !realm;
    if (hash(t + 0.4) < (realm ? 0.42 : 0.82) && !blockedB) {
      out.push({
        type: pickWeighted(table.back, hb), x: xb, y: groundY(xb),
        s: 0.72 + hash(t + 3.1) * 0.75, seed: hash(t + 4.4), back: true, sway: hash(t + 5.2) * 6.28,
      });
    }
    if (realm) continue; // la demeure de GOD reste dégagée pour le combat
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
