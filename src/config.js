// PHYSICIA — configuration du monde, des armes et des créatures
// Cinq grandes régions ouvertes dès le début : forêt, neige, désert, montagnes, volcan.

export const WORLD_WIDTH = 64000;
export const GRAVITY = 1650;
export const REGION_WIDTH = WORLD_WIDTH / 5;
export const TRANSITION_WIDTH = 620;

export const REGIONS = [
  {
    id: 'forest', name: "Forêt d'Émeraude", tag: 'Région forestière', short: 'Forêt',
    x0: 0, x1: 12800,
    skyTop: '#0c2f2a', skyMid: '#2f7a58', skyBot: '#d4e8a4',
    far: '#356a54', mid: '#265244', near: '#16382b',
    ground: '#3f743c', groundDeep: '#13271b', groundTop: '#7fbb4e', grass: '#b6ea6e',
    accent: '#c8f27a', accent2: '#ffe9a8', particle: 'firefly', weather: 'firefly',
    music: 0,
  },
  {
    id: 'snow', name: "Toundra d'Argent", tag: 'Région enneigée', short: 'Neige',
    x0: 12800, x1: 25600,
    skyTop: '#132a52', skyMid: '#7ba2d8', skyBot: '#f2f8ff',
    far: '#a4badb', mid: '#7b98c4', near: '#5674a4',
    ground: '#9db8da', groundDeep: '#2c4266', groundTop: '#edf6ff', grass: '#ffffff',
    accent: '#bfe9ff', accent2: '#e8f6ff', particle: 'snow', weather: 'snow',
    music: 1,
  },
  {
    id: 'desert', name: "Désert d'Or-Sable", tag: 'Région désertique', short: 'Désert',
    x0: 25600, x1: 38400,
    skyTop: '#7a4630', skyMid: '#d98a3e', skyBot: '#ffe6a8',
    far: '#d49a52', mid: '#bd7a36', near: '#995a26',
    ground: '#c9863f', groundDeep: '#5a321a', groundTop: '#e8b25c', grass: '#ffe08a',
    accent: '#ffd479', accent2: '#fff0c0', particle: 'sand', weather: 'sand',
    music: 2,
  },
  {
    id: 'mountains', name: 'Monts Célestes', tag: 'Région montagneuse', short: 'Montagnes',
    x0: 38400, x1: 51200,
    skyTop: '#132245', skyMid: '#4d70a6', skyBot: '#f6c28a',
    far: '#7187ad', mid: '#566f96', near: '#3d567c',
    ground: '#5b6472', groundDeep: '#232b38', groundTop: '#a8b4c2', grass: '#dbe6f0',
    accent: '#ffd9a0', accent2: '#fff1d6', particle: 'wind', weather: 'wind',
    music: 3,
  },
  {
    id: 'volcano', name: 'Terre de Braise', tag: 'Région volcanique', short: 'Volcan',
    x0: 51200, x1: 64000,
    skyTop: '#16090f', skyMid: '#50181a', skyBot: '#d85726',
    far: '#5a2224', mid: '#3f171b', near: '#2a1014',
    ground: '#3a2226', groundDeep: '#12080b', groundTop: '#7a3328', grass: '#ff8a3d',
    accent: '#ff9a4a', accent2: '#ffd06a', particle: 'ember', weather: 'ember',
    music: 4,
  },
];

export function regionIndexAt(x) {
  if (x < 12800) return 0;
  if (x < 25600) return 1;
  if (x < 38400) return 2;
  if (x < 51200) return 3;
  return 4;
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
    desc: 'Chaque entaille engourdit le sang de l\'adversaire.',
  },
  ice_pick: {
    id: 'ice_pick', name: 'Pic de glace', kind: 'hammer', dmg: 18, reach: 50, weight: 1.05, arc: 140, kb: 320,
    rarity: 1, col: '#dff6ff', col2: '#5a7fa8', glow: '#a6e6ff', slow: 1.2,
    desc: 'Un pic massif qui brise la glace — et les armures.',
  },
  frost_spear: {
    id: 'frost_spear', name: 'Lance de givre', kind: 'spear', dmg: 15, reach: 82, weight: 0.7, arc: 70, kb: 240,
    rarity: 2, col: '#d6f6ff', col2: '#6aa0d6', glow: '#8fe0ff', slow: 1.6,
    desc: 'Une aiguille de glace au bout d\'une hampe d\'if.',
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
    desc: 'Taille dans le granit des cimes. Robuste et fiable.',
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
  scimitar: {
    id: 'scimitar', name: 'Cimeterre nomade', kind: 'sword', dmg: 17, reach: 58, weight: 0.6, arc: 145, kb: 230,
    rarity: 1, col: '#f2d08a', col2: '#8a5a2a', glow: null,
    desc: 'Une lame courbe taillée pour les longues traversées du désert.',
  },
  sun_spear: {
    id: 'sun_spear', name: 'Lance des sables', kind: 'spear', dmg: 20, reach: 86, weight: 0.75, arc: 75, kb: 270,
    rarity: 2, col: '#ffe3a0', col2: '#96622a', glow: '#ffcf6a', burn: 1.5,
    desc: 'Son fer chauffé au soleil ardent mord les chairs comme le sable brûlant.',
  },
  // ── Armes originelles (une par région) ──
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
    id: 'sun_scimitar', name: 'Cimeterre du Zénith', kind: 'sword', dmg: 28, reach: 68, weight: 0.7, arc: 170, kb: 310,
    rarity: 4, col: '#ffe08a', col2: '#a85a1e', glow: '#ffb347', burn: 2.5, original: 2,
    desc: "Arme originelle du Désert. Embrasée par le soleil, sa lame fend les dunes et les armures.",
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
};

// Une arme originelle par région, dans l'ordre du monde : forêt, neige, désert, montagnes, volcan.
export const ORIGINAL_IDS = ['root_blade', 'frost_scythe', 'sun_scimitar', 'storm_axe', 'magma_hammer'];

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
  dune_scorpion: {
    name: 'Scorpion des dunes', hp: 56, dmg: 13, speed: 128, ai: 'chaser', w: 54, h: 34, reach: 54,
    xp: 24, shards: 8, color: '#d98f3f', color2: '#6e3a1c', aggro: 470,
  },
  mummy: {
    name: 'Momie errante', hp: 72, dmg: 14, speed: 78, ai: 'heavy', w: 42, h: 56, reach: 52,
    xp: 28, shards: 9, color: '#e6d3a8', color2: '#7a5a3a', aggro: 440,
  },
  sand_wraith: {
    name: 'Spectre des sables', hp: 46, dmg: 13, speed: 82, ai: 'ranged', w: 36, h: 50, reach: 46,
    xp: 25, shards: 8, color: '#f2cf8a', color2: '#a66a3a', aggro: 620, flying: true, projectile: 'sand', shootCd: 1.9,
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
  ['dune_scorpion', 'dune_scorpion', 'mummy', 'sand_wraith'],
  ['harpy', 'harpy', 'gargoyle', 'wind_shaman'],
  ['imp', 'imp', 'lava_golem', 'salamander'],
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
  dune_pharaoh: {
    name: 'Pharaon des Dunes', title: 'Gardien du Désert', hp: 560, dmg: 23, speed: 140,
    w: 124, h: 164, xp: 260, shards: 100, color: '#e2b45c', color2: '#6b3e1c', accent: '#ffe08a',
    projectiles: ['sand'], reveal: "Le Pharaon des Dunes garde le Cimeterre du Zénith au cœur de la nécropole ensevelie.",
  },
  mountain_titan: {
    name: 'Titan des Cimes', title: 'Gardien des Montagnes', hp: 900, dmg: 31, speed: 145,
    w: 136, h: 176, xp: 440, shards: 180, color: '#8c97a8', color2: '#39424f', accent: '#ffd47a',
    projectiles: ['rock'], reveal: "Le Titan des Cimes défend la Hache de l'Orage.",
  },
  ash_dragon: {
    name: 'Dragon des Cendres', title: 'Gardien du Volcan', hp: 700, dmg: 26, speed: 160,
    w: 140, h: 130, xp: 320, shards: 130, color: '#e2622e', color2: '#3d1416', accent: '#ffcb6a',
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

export const NPC_DIALOGS = {
  elder_forest: [
    "Bienvenue en PHYSICIA, voyageur. Tu ne portes rien ? C'est ainsi que commencent les légendes.",
    "Les cinq régions — la forêt, la neige, le désert, les montagnes et le volcan — te sont ouvertes dès maintenant. Aucune porte ne te barre la route.",
    "Chaque région abrite un gardien et une Arme originelle. Tu peux les affronter dans l'ordre que tu veux.",
    "La Forêt d'Émeraude cache une montagne immense au-dessus de la canopée. Le Gardien Sylvestre, lui, veille sur l'Épée-Racine au fond des bois.",
  ],
  elder_snow: [
    "La Toundra d'Argent n'épargne pas les imprudents. Couvre-toi... ou trouve une meilleure arme.",
    "Le Colosse de Givre garde la Faux de Givre dans son arène, à l'est. Frappe, recule, recommence.",
    "Entre les plaines blanches et les falaises de glace, les lacs gelés offrent un terrain traître.",
  ],
  elder_desert: [
    "Le Désert d'Or-Sable s'étend à perte de vue. Les dunes cachent des rochers, des plateaux arides et quelques oasis.",
    "Le Pharaon des Dunes garde le Cimeterre du Zénith dans la nécropole ensevelie, à l'est.",
  ],
  elder_mountains: [
    "Les Monts Célestes touchent presque le ciel. La Hache de l'Orage est tout là-haut, gardée par le Titan des Cimes.",
    "Vallées, plateaux et passages étroits se succèdent : surveille tes pas et choisis bien tes combats.",
  ],
  elder_volcano: [
    "Ici, la terre elle-même brûle. Les mares de lave ne pardonnent pas : saute par-dessus ou contourne-les.",
    "Le Dragon des Cendres crache des flammes. Sa lame originelle, le Marteau de Magma, vaut chaque brûlure.",
  ],
  blacksmith: [
    "Apporte-moi des Éclats d'éther et je renforcerai ton arme. Chaque amélioration ajoute +3 dégâts.",
  ],
};
