// PHYSICIA — configuration du monde, des armes, des créatures et de GOD

export const REGION_WIDTH = 14000;
export const WORLD_WIDTH = 70000;      // cinq grandes régions explorables (14 000 px chacune)
export const REALM_X0 = 70000;         // Demeure de GOD (hors monde, accessible par le portail)
export const REALM_X1 = 76000;
export const REALM_SPAWN_X = 72300;
export const REALM_EXIT_X = 70850;
export const GOD_X = 73800;
export const GOD_ARENA = { x0: 71350, x1: 75250, y: 430 };
export const FOREST_PEAK_X = 10200;    // sommet du Mont Émeraude (région forestière)
export const PORTAL_X = FOREST_PEAK_X;
export const SUMMIT_Y = 170;
export const GRAVITY = 1650;

// ─────────────────────────── DONJONS (portails hors monde) ───────────────────────────
// Cinq donjons distincts, accessibles par des portails répartis dans les régions.
// Ils occupent des coordonnées dédiées au-delà de la Demeure de GOD.
export const DUNGEON_X0 = 76000;
export const DUNGEON_W = 1900;
export const DUNGEON_GAP = 300;
export const DUNGEON_STRIDE = DUNGEON_W + DUNGEON_GAP;
export const DUNGEONS = [
  { id: 'd_forest', region: 0, name: 'Donjon des Racines', mobs: ['goblin', 'wolf', 'goblin'],
    weapon: 'sap_blade', shards: 85, potions: 2, accent: '#8dff6a' },
  { id: 'd_snow', region: 1, name: 'Donjon de Givre', mobs: ['frost_wolf', 'yeti', 'snow_wraith'],
    weapon: 'frost_spear', shards: 110, potions: 2, accent: '#bfe9ff' },
  { id: 'd_desert', region: 2, name: 'Crypte du Mirage', mobs: ['mummy', 'sand_scorpion', 'dune_wraith'],
    weapon: 'mirage_spear', shards: 140, potions: 2, accent: '#ffcf6a' },
  { id: 'd_mountains', region: 3, name: 'Forge des Cimes', mobs: ['gargoyle', 'harpy', 'wind_shaman'],
    weapon: 'thunder_lance', shards: 175, potions: 2, accent: '#d8ccff' },
  { id: 'd_volcano', region: 4, name: 'Salle de la Fournaise', mobs: ['lava_golem', 'imp', 'salamander'],
    weapon: 'ember_scythe', shards: 210, potions: 2, accent: '#ff9a5a' },
].map((d, i) => {
  const x0 = DUNGEON_X0 + i * DUNGEON_STRIDE, x1 = x0 + DUNGEON_W;
  return { ...d, x0, x1, spawnX: x0 + 430, exitX: x0 + 160, chestX: x1 - 270, floorY: 520 };
});

export const REGIONS = [
  {
    id: 'forest', name: "Forêt d'Émeraude", nation: 'Région Forestière', short: 'Forêt',
    x0: 0, x1: 14000,
    skyTop: '#0c2f33', skyMid: '#2f7f6b', skyBot: '#c2e7a4',
    far: '#35655c', mid: '#265046', near: '#183a2e',
    ground: '#3f7d40', groundDeep: '#16291f', groundTop: '#84d05e', grass: '#a8ec74',
    accent: '#b6f07a', accent2: '#ffe9a8', particle: 'firefly', weather: 'firefly',
    music: 0,
  },
  {
    id: 'snow', name: "Toundra d'Argent", nation: 'Région Enneigée', short: 'Neige',
    x0: 14000, x1: 28000,
    skyTop: '#16264a', skyMid: '#6b90c8', skyBot: '#eef4ff',
    far: '#8ea6cf', mid: '#6e89b8', near: '#4d6896',
    ground: '#a9c1e0', groundDeep: '#33486b', groundTop: '#f4fbff', grass: '#ffffff',
    accent: '#bfe9ff', accent2: '#e8f6ff', particle: 'snow', weather: 'snow',
    music: 1,
  },
  {
    id: 'desert', name: "Désert d'Ocre", nation: 'Région Désertique', short: 'Désert',
    x0: 28000, x1: 42000,
    skyTop: '#d9661c', skyMid: '#ffb347', skyBot: '#ffe8ae',
    far: '#dd9647', mid: '#c57730', near: '#9f5c26',
    ground: '#d99a3f', groundDeep: '#613614', groundTop: '#f4c35d', grass: '#ffe39a',
    accent: '#ffb347', accent2: '#fff1c9', particle: 'sand', weather: 'sand',
    music: 2,
  },
  {
    id: 'mountains', name: 'Monts Célestes', nation: 'Région Montagneuse', short: 'Montagnes',
    x0: 42000, x1: 56000,
    skyTop: '#132245', skyMid: '#4d70a6', skyBot: '#f6c28a',
    far: '#7187ad', mid: '#566f96', near: '#3d567c',
    ground: '#5b6472', groundDeep: '#232b38', groundTop: '#a8b4c2', grass: '#dbe6f0',
    accent: '#ffd9a0', accent2: '#fff1d6', particle: 'leaf', weather: 'leaves',
    music: 3,
  },
  {
    id: 'volcano', name: 'Terre de Braise', nation: 'Région Volcanique', short: 'Volcan',
    x0: 56000, x1: 70000,
    skyTop: '#170a10', skyMid: '#54191b', skyBot: '#d85726',
    far: '#5a2224', mid: '#3f171b', near: '#2a1014',
    ground: '#3a2226', groundDeep: '#160b0e', groundTop: '#7a3328', grass: '#ff8a3d',
    accent: '#ff9a4a', accent2: '#ffd06a', particle: 'ember', weather: 'ember',
    music: 4,
  },
  {
    // Demeure de GOD — hors des cinq régions, uniquement accessible par le portail du sommet
    id: 'realm', name: 'Demeure de GOD', nation: 'Demeure de GOD', short: 'Demeure',
    x0: REALM_X0, x1: REALM_X1,
    skyTop: '#140b38', skyMid: '#5b3fb0', skyBot: '#ffdca0',
    far: '#b79ae6', mid: '#8a6cc4', near: '#61479c',
    ground: '#d9c7f0', groundDeep: '#3c2a6e', groundTop: '#fff0c4', grass: '#ffe9a6',
    accent: '#ffe07a', accent2: '#ffffff', particle: 'mote', weather: 'motes',
    music: 5,
  },
];

// Palettes des cinq donjons (régions 6 à 10) — même direction artistique, teintes souterraines.
const DUNGEON_PALETTES = [
  ['#06130c', '#103322', '#1e4a33', '#1a3a2b', '#132c20', '#0b1c15', '#3a5b43', '#122119', '#7fbf74', '#b6f07a'],
  ['#07111f', '#173355', '#3b6688', '#3a5a7c', '#294866', '#172e45', '#4b6b86', '#182a3c', '#bcd8ee', '#eaf7ff'],
  ['#1a0e06', '#4a2c12', '#7a4a1e', '#5e3a1a', '#442a13', '#2b1a0c', '#7a542a', '#2a1a0c', '#e0ae5c', '#ffdc94'],
  ['#0d1120', '#27324e', '#4a5878', '#3d4a68', '#2b3650', '#1a2236', '#58647a', '#1d2434', '#b2bdd0', '#e6eeff'],
  ['#160709', '#3a1214', '#6a261a', '#4a1918', '#331114', '#200a0d', '#4a2522', '#1c0b0d', '#a04a32', '#ff9a5a'],
];
DUNGEONS.forEach((d, i) => {
  const t = DUNGEON_PALETTES[i];
  REGIONS.push({
    id: d.id, name: d.name, nation: 'Donjon — ' + REGIONS[d.region].short, short: d.name,
    x0: d.x0, x1: d.x1, dungeon: true,
    skyTop: t[0], skyMid: t[1], skyBot: t[2],
    far: t[3], mid: t[4], near: t[5],
    ground: t[6], groundDeep: t[7], groundTop: t[8], grass: t[9],
    accent: d.accent, accent2: '#fff0cc', particle: 'dust', weather: 'dust',
    music: d.region,
  });
});

export const PLAYABLE_REGIONS = REGIONS.slice(0, 5);

export function regionIndexAt(x) {
  if (x < 14000) return 0;
  if (x < 28000) return 1;
  if (x < 42000) return 2;
  if (x < 56000) return 3;
  if (x < 70000) return 4;
  if (x < REALM_X1) return 5;
  const d = dungeonAt(x);
  if (d) return 6 + DUNGEONS.indexOf(d);
  return 5;
}
export function dungeonAt(x) {
  if (x < DUNGEON_X0) return null;
  const idx = Math.floor((x - DUNGEON_X0) / DUNGEON_STRIDE);
  if (idx < 0 || idx >= DUNGEONS.length) return null;
  const d = DUNGEONS[idx];
  return (x >= d.x0 && x <= d.x1) ? d : null;
}
export function isDungeonX(x) { return !!dungeonAt(x); }
export function isRealmX(x) { return x >= REALM_X0 && x < REALM_X1; }
export function boundsAt(x) {
  const d = dungeonAt(x);
  if (d) return { minX: d.x0 + 36, maxX: d.x1 - 36, kind: 'dungeon', ref: d };
  if (isRealmX(x)) return { minX: REALM_X0 + 36, maxX: REALM_X1 - 36, kind: 'realm' };
  return { minX: 46, maxX: WORLD_WIDTH - 46, kind: 'world' };
}

export const RARITY = [
  { label: 'Commun', color: '#c9c2b8' },
  { label: 'Peu commun', color: '#8fe3b0' },
  { label: 'Rare', color: '#6fd2ff' },
  { label: 'Épique', color: '#c79bff' },
  { label: 'Légendaire', color: '#ffd479' },
  { label: 'Divin', color: '#fff3c4' },
];

// ───────────────────────────── ARMES ─────────────────────────────
// kind: sword | axe | hammer | scythe | spear | fist
// reach = allonge de l'arme en px ; weight = lourdeur (vitesse du coup) ; arc = ouverture du coup (deg)
export const WEAPONS = {
  fists: {
    id: 'fists', name: 'Mains nues', kind: 'fist', dmg: 5, reach: 10, weight: 0.35, arc: 120, kb: 150,
    rarity: 0, col: '#f2c9a0', col2: '#b9835c', glow: null, desc: "Rien que vos poings. Il faut bien commencer quelque part.",
  },
  wood_sword: {
    id: 'wood_sword', name: 'Épée en bois', kind: 'sword', dmg: 9, reach: 50, weight: 0.55, arc: 130, kb: 190,
    rarity: 0, col: '#c99a5b', col2: '#7c5a32', glow: null, desc: 'Taillée dans une branche de chêne. Mieux que rien.',
  },
  hunter_axe: {
    id: 'hunter_axe', name: 'Hache de bûcheron', kind: 'axe', dmg: 12, reach: 46, weight: 0.85, arc: 150, kb: 260,
    rarity: 0, col: '#b8c2cc', col2: '#6b4a2e', glow: null, desc: 'Un tranchant large qui coupe autant le bois que les ronces.',
  },
  bone_spear: {
    id: 'bone_spear', name: "Lance d'os", kind: 'spear', dmg: 11, reach: 74, weight: 0.65, arc: 70, kb: 200,
    rarity: 1, col: '#efe6d0', col2: '#8a7a62', glow: null, desc: 'Longue, précise, idéale pour garder les bêtes à distance.',
  },
  sap_blade: {
    id: 'sap_blade', name: 'Lame de sève', kind: 'sword', dmg: 15, reach: 56, weight: 0.6, arc: 140, kb: 240,
    rarity: 2, col: '#a6f07a', col2: '#3d7a3a', glow: '#8dff6a', lifesteal: 1.5,
    desc: 'La sève qui habite la lame referme doucement vos blessures.',
  },
  frost_sword: {
    id: 'frost_sword', name: 'Épée de givre', kind: 'sword', dmg: 16, reach: 56, weight: 0.65, arc: 140, kb: 250,
    rarity: 1, col: '#c9f2ff', col2: '#5d8fc4', glow: '#8fe0ff', slow: 1.4,
    desc: "Chaque entaille engourdit le sang de l'adversaire.",
  },
  ice_pick: {
    id: 'ice_pick', name: 'Pic de glace', kind: 'hammer', dmg: 18, reach: 50, weight: 1.05, arc: 140, kb: 320,
    rarity: 1, col: '#dff6ff', col2: '#5a7fa8', glow: '#a6e6ff', slow: 1.2,
    desc: 'Un pic massif qui brise la glace — et les armures.',
  },
  frost_spear: {
    id: 'frost_spear', name: 'Lance de givre', kind: 'spear', dmg: 15, reach: 82, weight: 0.7, arc: 70, kb: 240,
    rarity: 2, col: '#d6f6ff', col2: '#6aa0d6', glow: '#8fe0ff', slow: 1.6,
    desc: "Une aiguille de glace au bout d'une hampe d'if.",
  },
  dune_saber: {
    id: 'dune_saber', name: 'Sabre des Dunes', kind: 'sword', dmg: 19, reach: 58, weight: 0.62, arc: 145, kb: 250,
    rarity: 1, col: '#f3d08a', col2: '#8a5a2a', glow: '#ffd27a',
    desc: 'Une lame courbe polie par le sable et le soleil.',
  },
  mirage_spear: {
    id: 'mirage_spear', name: 'Lance du Mirage', kind: 'spear', dmg: 21, reach: 86, weight: 0.72, arc: 74, kb: 260,
    rarity: 2, col: '#ffe0a0', col2: '#c27a2a', glow: '#ffcf6a', burn: 1.5,
    desc: 'Son fer miroite comme une oasis à midi.',
  },
  obsidian_sword: {
    id: 'obsidian_sword', name: "Épée d'obsidienne", kind: 'sword', dmg: 21, reach: 58, weight: 0.75, arc: 145, kb: 280,
    rarity: 2, col: '#5b4a66', col2: '#1c1420', glow: '#ff6b3a', burn: 2,
    desc: 'Volcanique. Le tranchant reste brûlant longtemps après la forge.',
  },
  forge_hammer: {
    id: 'forge_hammer', name: 'Marteau de forge', kind: 'hammer', dmg: 25, reach: 48, weight: 1.45, arc: 165, kb: 430,
    rarity: 2, col: '#8b8f99', col2: '#4a2c20', glow: '#ff7a3a', burn: 2.5,
    desc: 'Lourd, lent, dévastateur. Les coups projettent les monstres en arrière.',
  },
  ember_scythe: {
    id: 'ember_scythe', name: 'Faux ardente', kind: 'scythe', dmg: 23, reach: 64, weight: 0.95, arc: 185, kb: 280,
    rarity: 3, col: '#ffb056', col2: '#5a2418', glow: '#ff7a3a', burn: 2,
    desc: 'Sa lame dessine de larges croissants de feu.',
  },
  stone_sword: {
    id: 'stone_sword', name: 'Épée de pierre', kind: 'sword', dmg: 24, reach: 58, weight: 1.1, arc: 145, kb: 320,
    rarity: 2, col: '#c2cad6', col2: '#4c5563', glow: '#cfd9e8',
    desc: 'Taillée dans le granit des cimes. Robuste et fiable.',
  },
  thunder_lance: {
    id: 'thunder_lance', name: 'Lance du tonnerre', kind: 'spear', dmg: 24, reach: 86, weight: 0.8, arc: 75, kb: 280,
    rarity: 3, col: '#e6d6ff', col2: '#5a4a9c', glow: '#c79bff', chain: 10,
    desc: 'Un éclair fendu en deux. Il crépite encore au bout de la hampe.',
  },
  peak_axe: {
    id: 'peak_axe', name: 'Hache du pic', kind: 'axe', dmg: 29, reach: 54, weight: 1.45, arc: 170, kb: 390,
    rarity: 3, col: '#dbe6f5', col2: '#53627e', glow: '#bfe0ff', slow: 1,
    desc: 'La hache des anciens guides de montagne.',
  },
  // ── Les cinq Armes Originelles ──
  root_blade: {
    id: 'root_blade', name: 'Épée-Racine', kind: 'sword', dmg: 24, reach: 62, weight: 0.75, arc: 155, kb: 280,
    rarity: 4, col: '#b8ff8a', col2: '#3f6b2e', glow: '#7dff6a', lifesteal: 2.5, original: 0,
    desc: "Arme originelle de la Forêt. Les racines anciennes soignent celui qui la brandit.",
  },
  frost_scythe: {
    id: 'frost_scythe', name: 'Faux de Givre', kind: 'scythe', dmg: 28, reach: 70, weight: 1.0, arc: 190, kb: 280,
    rarity: 4, col: '#c9f4ff', col2: '#4a7bb5', glow: '#8fe0ff', slow: 2.6, original: 1,
    desc: "Arme originelle de la Neige. Son croissant glacé fige les ennemis sur place.",
  },
  sun_scimitar: {
    id: 'sun_scimitar', name: 'Cimeterre du Zénith', kind: 'sword', dmg: 34, reach: 68, weight: 0.8, arc: 170, kb: 330,
    rarity: 4, col: '#ffd166', col2: '#a85a1c', glow: '#ffb347', burn: 4, original: 2,
    desc: "Arme originelle du Désert. Sa lame porte la chaleur du soleil d'Ocre.",
  },
  storm_axe: {
    id: 'storm_axe', name: "Hache de l'Orage", kind: 'axe', dmg: 32, reach: 64, weight: 1.15, arc: 170, kb: 360,
    rarity: 4, col: '#e9ddff', col2: '#4b3d8f', glow: '#b58cff', chain: 16, original: 3,
    desc: "Arme originelle des Montagnes. La foudre rebondit d'un ennemi à l'autre.",
  },
  magma_hammer: {
    id: 'magma_hammer', name: 'Marteau de Magma', kind: 'hammer', dmg: 36, reach: 58, weight: 1.65, arc: 170, kb: 540,
    rarity: 4, col: '#ff9a4a', col2: '#3a1512', glow: '#ff5a2a', burn: 5, original: 4,
    desc: "Arme originelle du Volcan. Chaque impact embrase les chairs.",
  },
  physicia_heart: {
    id: 'physicia_heart', name: 'Cœur de PHYSICIA', kind: 'sword', dmg: 120, reach: 84, weight: 0.6, arc: 195, kb: 640,
    rarity: 5, col: '#ffd6e6', col2: '#ff7a9a', glow: '#fff0b8', chain: 30, lifesteal: 6, burn: 6,
    desc: "Le cœur même de PHYSICIA, remis entre vos mains par GOD. Vous êtes désormais le nouveau Dieu.",
  },
};

// Ordre des cinq Armes Originelles : Forêt, Neige, Désert, Montagnes, Volcan
export const ORIGINAL_IDS = ['root_blade', 'frost_scythe', 'sun_scimitar', 'storm_axe', 'magma_hammer'];
export const ORIGINAL_COLORS = ['#b8ff8a', '#c9f4ff', '#ffd166', '#c9b6ff', '#ff9a4a'];
export const ORIGINAL_SHORT = ['Épée-Racine', 'Faux de Givre', 'Cimeterre du Zénith', "Hache de l'Orage", 'Marteau de Magma'];
export const ORIGINAL_REGION_SHORT = ['Forêt', 'Neige', 'Désert', 'Montagnes', 'Volcan'];

// ───────────────────────────── MONSTRES ─────────────────────────────
export const MONSTERS = {
  // Forêt
  slime: {
    name: 'Slime des bois', hp: 26, dmg: 7, speed: 70, ai: 'hopper', w: 34, h: 26, reach: 40,
    xp: 9, shards: 3, color: '#7fd65c', color2: '#3d7a3a', aggro: 380,
  },
  wolf: {
    name: 'Loup sylvestre', hp: 36, dmg: 9, speed: 150, ai: 'chaser', w: 48, h: 32, reach: 46,
    xp: 12, shards: 4, color: '#8a8f9c', color2: '#4a4f5c', aggro: 460,
  },
  goblin: {
    name: 'Gobelin', hp: 44, dmg: 10, speed: 92, ai: 'chaser', w: 34, h: 46, reach: 50,
    xp: 14, shards: 5, color: '#8bc45a', color2: '#3f5a2a', aggro: 420,
  },
  // Neige
  frost_wolf: {
    name: 'Loup de givre', hp: 48, dmg: 12, speed: 165, ai: 'chaser', w: 50, h: 34, reach: 48,
    xp: 18, shards: 6, color: '#d8ecff', color2: '#7b9fd0', aggro: 480, slowHit: 0.6,
  },
  yeti: {
    name: 'Yéti', hp: 78, dmg: 16, speed: 75, ai: 'heavy', w: 54, h: 62, reach: 58,
    xp: 26, shards: 9, color: '#f2f7ff', color2: '#9db6d8', aggro: 420,
  },
  snow_wraith: {
    name: 'Spectre des neiges', hp: 40, dmg: 12, speed: 70, ai: 'ranged', w: 34, h: 48, reach: 46,
    xp: 20, shards: 7, color: '#cfeaff', color2: '#8fb4e6', aggro: 620, flying: true, projectile: 'ice', shootCd: 2.0,
  },
  // Désert
  sand_scorpion: {
    name: 'Scorpion des sables', hp: 44, dmg: 11, speed: 138, ai: 'chaser', w: 48, h: 30, reach: 46,
    xp: 17, shards: 6, color: '#e2a13a', color2: '#7a4a1e', aggro: 440,
  },
  mummy: {
    name: 'Momie des dunes', hp: 74, dmg: 15, speed: 72, ai: 'heavy', w: 44, h: 58, reach: 54,
    xp: 25, shards: 9, color: '#e8d3a0', color2: '#8a6a3a', aggro: 420,
  },
  dune_wraith: {
    name: 'Mirage aride', hp: 44, dmg: 13, speed: 78, ai: 'ranged', w: 34, h: 48, reach: 46,
    xp: 22, shards: 8, color: '#ffd27a', color2: '#c26a2e', aggro: 620, flying: true, projectile: 'sand', shootCd: 1.95,
  },
  // Montagnes
  harpy: {
    name: 'Harpie des cimes', hp: 48, dmg: 13, speed: 160, ai: 'flyer', w: 44, h: 36, reach: 46,
    xp: 32, shards: 10, color: '#b9a4e6', color2: '#5e4b91', aggro: 560, flying: true,
  },
  gargoyle: {
    name: 'Gargouille de pierre', hp: 96, dmg: 19, speed: 85, ai: 'heavy', w: 50, h: 54, reach: 56,
    xp: 44, shards: 14, color: '#8d97a5', color2: '#454e5c', aggro: 440,
  },
  wind_shaman: {
    name: 'Chaman du vent', hp: 54, dmg: 16, speed: 82, ai: 'ranged', w: 36, h: 52, reach: 46,
    xp: 36, shards: 12, color: '#a7d8e6', color2: '#4a6f85', aggro: 660, projectile: 'wind', shootCd: 1.8,
  },
  // Volcan
  imp: {
    name: 'Diablotin', hp: 48, dmg: 14, speed: 150, ai: 'chaser', w: 32, h: 38, reach: 46,
    xp: 26, shards: 8, color: '#ff8a4a', color2: '#7a2418', aggro: 480, burnHit: 2,
  },
  lava_golem: {
    name: 'Golem de lave', hp: 100, dmg: 20, speed: 62, ai: 'heavy', w: 60, h: 64, reach: 64,
    xp: 38, shards: 13, color: '#5a2c28', color2: '#ff7a3a', aggro: 440, burnHit: 3,
  },
  salamander: {
    name: 'Salamandre cracheuse', hp: 52, dmg: 15, speed: 80, ai: 'ranged', w: 46, h: 32, reach: 44,
    xp: 30, shards: 10, color: '#ff9d4d', color2: '#7a2a16', aggro: 640, projectile: 'fire', shootCd: 1.9,
  },
};

export const REGION_MONSTERS = [
  ['slime', 'slime', 'wolf', 'goblin'],
  ['frost_wolf', 'frost_wolf', 'yeti', 'snow_wraith'],
  ['sand_scorpion', 'sand_scorpion', 'mummy', 'dune_wraith'],
  ['harpy', 'harpy', 'gargoyle', 'wind_shaman'],
  ['imp', 'imp', 'lava_golem', 'salamander'],
  [],
];

export const BOSSES = {
  treant: {
    name: 'Gardien Sylvestre', title: 'Gardien de la Forêt', hp: 330, dmg: 16, speed: 120,
    w: 110, h: 150, xp: 140, shards: 60, color: '#6fae4c', color2: '#2f5a2a', accent: '#b8ff8a',
    projectiles: ['seed'], reveal: "Le Gardien Sylvestre barre le chemin de l'Épée-Racine.",
  },
  ice_colossus: {
    name: 'Colosse de Givre', title: 'Gardien de la Neige', hp: 500, dmg: 21, speed: 130,
    w: 120, h: 160, xp: 220, shards: 90, color: '#bfe4ff', color2: '#4d78b0', accent: '#e8f8ff',
    projectiles: ['ice'], reveal: 'Le Colosse de Givre garde la Faux de Givre.',
  },
  sand_colossus: {
    name: 'Colosse des Sables', title: 'Gardien du Désert', hp: 780, dmg: 27, speed: 134,
    w: 132, h: 172, xp: 360, shards: 140, color: '#e8b45a', color2: '#8a5220', accent: '#ffd98a',
    projectiles: ['sand'], reveal: 'Le Colosse des Sables garde le Cimeterre du Zénith.',
  },
  mountain_titan: {
    name: 'Titan des Cimes', title: 'Gardien des Montagnes', hp: 900, dmg: 31, speed: 145,
    w: 136, h: 176, xp: 440, shards: 180, color: '#8c97a8', color2: '#39424f', accent: '#ffd47a',
    projectiles: ['rock'], reveal: "Le Titan des Cimes défend la Hache de l'Orage.",
  },
  ash_dragon: {
    name: 'Dragon des Cendres', title: 'Gardien du Volcan', hp: 1000, dmg: 34, speed: 160,
    w: 140, h: 130, xp: 520, shards: 210, color: '#e2622e', color2: '#3d1416', accent: '#ffcb6a',
    projectiles: ['fire'], flying: true, reveal: 'Le Dragon des Cendres règne sur le Manteau de Magma.',
  },
};

// ─── Progression ───
export function xpToNext(level) { return 46 + level * 34; }
export function levelDamageBonus(level) { return level - 1; }
export function levelHpBonus(level) { return 100 + (level - 1) * 14; }

export const PLAYER_BASE = {
  maxHp: 100, speed: 268, jump: 615, stamina: 100,
  dashCost: 26, dashSpeed: 900, dashTime: 0.2, dashCooldown: 0.72,
};

// ───────────────────────────── GOD ─────────────────────────────
export const GOD_FORMS = [
  { n: 1, name: "L'Aube", title: 'Forme I — L’Aube', color: '#ffe07a', color2: '#fff6d8', accent: '#ffb347', dur: 8.5 },
  { n: 2, name: 'Le Courroux', title: 'Forme II — Le Courroux', color: '#ff6b4a', color2: '#7a1e18', accent: '#ffb056', dur: 8.5 },
  { n: 3, name: "L'Orage", title: 'Forme III — L’Orage', color: '#7fd0ff', color2: '#2a4a8a', accent: '#d6f0ff', dur: 8.5 },
  { n: 4, name: 'La Création', title: 'Forme IV — La Création', color: '#8fe36a', color2: '#2f5a2a', accent: '#d8ff9a', dur: 8.5 },
  { n: 5, name: 'Le Néant', title: 'Forme V — Le Néant', color: '#b58cff', color2: '#2a1548', accent: '#f2d8ff', dur: 8.5 },
  { n: 6, name: 'Le Cœur', title: 'Forme VI — Le Cœur', color: '#ff7a9a', color2: '#7a1e3a', accent: '#ffe6a8', dur: 8.0, heart: true },
];
export const GOD_HEART_WINDOW = 8.0;

export const GOD_LINES = {
  intro1: "Mortel... Tu as rassemblé les cinq Armes Originelles et gravi le Mont Émeraude. Je te félicite : bien peu parviennent jusqu'à ma demeure.",
  intro2: "Je suis GOD, maître de PHYSICIA. Si tu parviens à me vaincre, je t'offrirai une récompense à la hauteur de cet exploit.",
  intro3: "Alors dis-moi... souhaites-tu me combattre ?",
  decline: "GOD sourit, calmement : « Sage décision. Reviens quand tu seras prêt, mortel. Je t'attendrai. »",
  accept1: "GOD : « Tu viens de commettre une grossière erreur. »",
  accept2: "GOD : « Je suis pratiquement invincible. Ma force est infinie. Ma vitesse est infinie. Mes dégâts sont infinis. »",
  accept3: "GOD : « Je me téléporte où je veux, et je peux invoquer n'importe quel objet, n'importe quelle créature. Un seul coup direct te réduirait en cendres. »",
  accept4: "GOD : « Pourtant, il existe une exception. Six formes me composent. Durant la sixième, mon cœur devient accessible. »",
  accept5: "GOD : « Frappe directement mon cœur, et tu gagneras. Mais tu ne disposes que d'un seul essai. »",
  failHit: "GOD, parfaitement calme : « Tu as échoué. Ton trépas était prévisible. »",
  failMiss: "GOD, parfaitement calme : « Tu as manqué mon cœur. Un seul essai t'était accordé... cet échec était prévisible. »",
  failReclaim: "D'un geste, GOD reprend les cinq Armes Originelles. « Récupère-les, et reviens-moi. Les six formes t'attendront à nouveau. »",
  win1: "GOD s'agenouille, son corps traversé de lumière : « Tu as touché mon cœur... Tu es digne. »",
  win2: "GOD te transmet le Cœur de PHYSICIA. « Prends-le. Désormais, c'est toi le nouveau Dieu de cet univers. »",
};

export const NPC_DIALOGS = {
  elder_forest: [
    "Bienvenue dans la Forêt d'Émeraude, voyageur. Ici commence toute légende de PHYSICIA.",
    "Cinq Armes Originelles dorment dans les cinq régions : Forêt, Neige, Désert, Montagnes et Volcan. Tu peux les visiter dans l'ordre que tu veux.",
    "Réunis les cinq armes, puis grimpe au sommet du Mont Émeraude, à l'est de la forêt. Là-haut, le portail de GOD s'ouvrira.",
    "On raconte que GOD possède six formes et qu'un seul coup direct de sa part suffit à tuer. Mais durant la sixième, son cœur devient accessible... et tu n'auras qu'un seul essai.",
  ],
  elder_snow: [
    "La Toundra d'Argent n'épargne pas les imprudents. Couvre-toi... ou trouve une meilleure arme.",
    "Grimpe la Cime de Givre, à l'est de la toundra : le Colosse de Givre y garde la Faux de Givre. Frappe, recule, recommence.",
    "Rien ne t'oblige à rester ici : les cinq régions sont ouvertes depuis le début de ton aventure.",
  ],
  elder_desert: [
    "Le Désert d'Ocre s'étend à perte de vue : dunes, mesas et plateaux arides. La chaleur y est sans pitié.",
    "Grimpe le plateau du Zénith, à l'est du désert : le Colosse des Sables y veille sur le Cimeterre du Zénith.",
    "Même si tu échoues devant GOD, souviens-toi : les armes reprennent toujours le chemin de leurs gardiens.",
  ],
  elder_mountains: [
    "Les Monts Célestes touchent presque le ciel. Grimp au sommet du Trône des Cimes : le Titan y garde la Hache de l'Orage.",
    "Ces montagnes ne mènent plus au royaume des dieux : la demeure de GOD ne s'ouvre que par le portail du Mont Émeraude, en Forêt d'Émeraude.",
  ],
  elder_volcano: [
    "Ici, la terre elle-même brûle. Les mares de lave ne pardonnent pas : saute par-dessus ou contourne-les.",
    "Grimpe le cratère des Cendres, à l'est du volcan : le Dragon y crache les flammes qui gardent le Marteau de Magma.",
  ],
  blacksmith: [
    "Apporte-moi des Éclats d'éther et je renforcerai ton arme. Chaque amélioration ajoute +3 dégâts.",
  ],
};

// Mode Sandbox : points de téléportation divine
export const SANDBOX_SPOTS = [
  { name: "Forêt d'Émeraude — Clairbois", x: 1200 },
  { name: "Toundra d'Argent — Hivernel", x: 15100 },
  { name: "Désert d'Ocre — Mirador", x: 29100 },
  { name: "Monts Célestes — Hautvent", x: 43100 },
  { name: "Terre de Braise — Braiseval", x: 57100 },
  { name: "Sommet du Mont Émeraude", x: FOREST_PEAK_X - 360 },
  { name: "Demeure de GOD", x: REALM_SPAWN_X },
  { name: "Donjon des Racines", x: DUNGEONS[0].spawnX },
  { name: "Donjon de Givre", x: DUNGEONS[1].spawnX },
  { name: "Crypte du Mirage", x: DUNGEONS[2].spawnX },
  { name: "Forge des Cimes", x: DUNGEONS[3].spawnX },
  { name: "Salle de la Fournaise", x: DUNGEONS[4].spawnX },
];
