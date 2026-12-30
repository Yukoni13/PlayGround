// Static world design data for THOR — Le Serment du Tonnerre

export const WORLD = {
  size: 540,
  radius: 216,          // soft playable boundary
  waterY: 0.3,
  cycleSeconds: 430,    // full day/night cycle (real seconds)
  startTime: 0.325,     // mid-morning
};

export const POIS = [
  { id: 'wake', type: 'start', name: 'Colline du Réveil', short: 'Réveil', x: 0, z: 46, r: 13, icon: '⌂' },
  { id: 'brann', type: 'village', name: 'Village de Brann', short: 'Brann', x: -42, z: -38, r: 24, icon: '⌂' },
  { id: 'skaldvik', type: 'village', name: 'Skaldvik', short: 'Skaldvik', x: 110, z: 82, r: 19, icon: '⌂' },
  { id: 'nomads', type: 'village', name: 'Camp des Voyageurs', short: 'Voyageurs', x: -125, z: 112, r: 14, icon: '⌂' },
  { id: 'ashes', type: 'camp', name: 'Camp des Cendres', short: 'Cendres', x: 78, z: -86, r: 16, icon: '☠' },
  { id: 'bastion', type: 'camp', name: 'Bastion du Crépuscule', short: 'Bastion', x: -138, z: -76, r: 16, icon: '☠' },
  { id: 'blackrocks', type: 'camp', name: 'Roches Noires', short: 'Roches Noires', x: 148, z: 6, r: 15, icon: '☠' },
  { id: 'ruins', type: 'ruins', name: 'Ruines de Valhöll', short: 'Valhöll', x: -22, z: -150, r: 22, icon: '✦' },
  { id: 'fenrir', type: 'boss', name: 'Antre de Fenrir', short: 'Antre', x: 35, z: -172, r: 26, icon: '🐺' },
];

export const POI_BY_ID = Object.fromEntries(POIS.map(p => [p.id, p]));

export const CRYSTALS = [
  { id: 'c1', name: 'Éclat du Berger', x: -108, z: 36 },
  { id: 'c2', name: 'Éclat des Rives', x: 64, z: 24 },
  { id: 'c3', name: 'Éclat du Levant', x: 156, z: -46 },
  { id: 'c4', name: 'Éclat du Couchant', x: -168, z: -12 },
  { id: 'c5', name: 'Éclat du Sentier Nord', x: 6, z: -108 },
  { id: 'c6', name: 'Éclat des Dunes', x: 108, z: 142 },
  { id: 'c7', name: 'Éclat du Sud', x: -28, z: 160 },
];

export const RESCUES = [
  { id: 'r1', name: 'Voyageur assiégé', x: 16, z: 6 },
  { id: 'r2', name: 'Pèlerin en détresse', x: -86, z: 8 },
  { id: 'r3', name: 'Fermier de Skaldvik', x: 62, z: 98 },
  { id: 'r4', name: 'Colporteur égaré', x: -74, z: 126 },
];

export const ROADS = [
  [[0, 46], [-14, 22], [-31, -8], [-42, -38]],
  [[0, 46], [28, 50], [56, 56], [84, 68], [110, 82]],
  [[-42, -38], [-70, -14], [-98, 36], [-112, 78], [-125, 112]],
  [[-42, -38], [-12, -52], [30, -66], [78, -86]],
  [[-42, -38], [-48, -78], [-38, -116], [-22, -150]],
  [[-22, -150], [6, -160], [35, -172]],
  [[78, -86], [116, -52], [138, -20], [148, 6]],
  [[-125, 112], [-144, 42], [-142, -24], [-138, -76]],
];

export const RIVER = [
  [-96, -150], [-74, -128], [-56, -98], [-28, -68], [-4, -36], [20, -6], [34, 30], [45, 66], [58, 102], [72, 144], [100, 195], [145, 240],
];

// Peaks: [x, z, height, radius]
export const PEAKS = [
  [-108, -136, 42, 48],
  [102, -132, 36, 44],
  [-172, -52, 22, 34],
  [170, 95, 21, 32],
  [10, -94, 15, 30],
  [-70, 70, 10, 30],
];

export const SKILL_BRANCHES = [
  {
    id: 'hammer', name: 'MARTEAU', tagline: 'Puissance des impacts', color: '#f2bd62', icon: '🔨',
    skills: [
      { id: 'impact', name: 'Puissance des impacts', icon: '⚒', max: 3, cost: 1, desc: '+15% de dégâts avec Mjölnir (mêlée et lancer) par rang.' },
      { id: 'bounce', name: 'Rebonds', icon: '🌀', max: 2, cost: 1, desc: 'Mjölnir rebondit une fois de plus sur les rochers, ruines et boucliers, avec moins de perte de vitesse.' },
      { id: 'shockwave', name: 'Ondes de choc', icon: '💥', max: 2, cost: 1, desc: '+20% de rayon et de dégâts pour toutes les ondes de choc (frappe au sol, atterrissage, transformation, ultime).' },
    ],
  },
  {
    id: 'lightning', name: 'FOUDRE', tagline: 'Chaînes et tempêtes', color: '#6bdcff', icon: '⚡',
    skills: [
      { id: 'chain', name: "Chaînes d'éclairs", icon: '⛓', max: 3, cost: 1, desc: "L'éclair en chaîne saute vers +1 ennemi supplémentaire par rang." },
      { id: 'cooldown', name: 'Temps de recharge', icon: '⏱', max: 2, cost: 1, desc: '-15% de temps de recharge sur toutes les capacités de foudre par rang.' },
      { id: 'sky', name: 'Colère céleste', icon: '🌩', max: 2, cost: 1, desc: '+20% de dégâts pour la foudre du ciel et la Tempête du Tonnerre par rang.' },
    ],
  },
  {
    id: 'mobility', name: 'MOBILITÉ & DÉFENSE', tagline: 'Vitesse, volonté, survie', color: '#c9a4ff', icon: '🛡',
    skills: [
      { id: 'slow', name: 'Maîtrise du temps', icon: '⏳', max: 2, cost: 1, desc: '+25% de durée du ralentissement temporel par rang.' },
      { id: 'flight', name: 'Vitesse de vol', icon: '🪽', max: 2, cost: 1, desc: '+15% de vitesse de vol et -15% de consommation d’énergie par rang.' },
      { id: 'teleport', name: 'Portée de téléportation', icon: '🌌', max: 2, cost: 1, desc: '+10 m de portée pour la téléportation éclair par rang.' },
      { id: 'dash', name: 'Ruée', icon: '💨', max: 2, cost: 1, desc: '-25% de temps de recharge de la ruée et +20% de distance par rang.' },
      { id: 'storm', name: 'Courroux durable', icon: '🔥', max: 2, cost: 1, desc: '+20% de durée de la transformation et +15% de dégâts pendant celle-ci par rang.' },
      { id: 'resist', name: 'Peau de fer', icon: '🛡', max: 3, cost: 1, desc: '+8% de résistance à tous les dégâts par rang.' },
    ],
  },
];

export const SKILL_BY_ID = {};
for (const b of SKILL_BRANCHES) for (const s of b.skills) SKILL_BY_ID[s.id] = s;

export const PASSIVES = [
  { icon: '🌧', name: 'Souffle de l’orage', desc: 'Votre énergie se régénère deux fois plus vite sous la pluie et les orages.' },
  { icon: '⚡', name: 'Chair d’éclair', desc: '−30% de dégâts subis sous Surcharge ou transformation.' },
  { icon: '🔥', name: 'Dernier éclair', desc: '+40% de dégâts électriques lorsque votre vie est sous 35%.' },
  { icon: '✨', name: 'Aura d’éclairs', desc: 'De discrets arcs électriques crépetent autour de Thor en permanence.' },
];

export const ENEMY_DEFS = {
  draugr: { name: 'Draugr', hp: 58, speed: 4.2, damage: 11, range: 2.6, aggro: 22, xp: 28, scale: 1.0, windup: 0.55, cooldown: 1.25, radius: 0.85 },
  archer: { name: 'Sorcier des Cendres', hp: 44, speed: 3.6, damage: 10, range: 17, aggro: 28, xp: 34, scale: 0.96, windup: 0.65, cooldown: 2.1, radius: 0.8 },
  brute: { name: 'Berserkr', hp: 155, speed: 3.3, damage: 20, range: 3.1, aggro: 23, xp: 68, scale: 1.32, windup: 0.85, cooldown: 1.7, radius: 1.15, shield: true },
  wolf: { name: 'Loup des Ombres', hp: 50, speed: 6.2, damage: 9, range: 2.2, aggro: 35, xp: 22, scale: 1.0, windup: 0.35, cooldown: 1.0, radius: 0.8 },
};

export const CAMP_DEFS = {
  ashes: [['draugr', -4, 3], ['draugr', 4, 4], ['archer', 1, -6], ['brute', 0, -1]],
  bastion: [['draugr', -5, 2], ['draugr', 5, 2], ['archer', -2, -6], ['archer', 3, -5], ['brute', 0, 0]],
  blackrocks: [['draugr', -4, 4], ['draugr', 4, 3], ['archer', 0, -5], ['brute', 1, 0]],
};

export const KEY_HINTS = [
  ['ZQSD / WASD', 'Se déplacer'],
  ['Souris', 'Caméra & viser'],
  ['Clic gauche', 'Combo de marteau'],
  ['Clic droit', 'Coup lourd'],
  ['F', 'Lancer / rappeler Mjölnir'],
  ['Espace', 'Sauter · Voler (monter)'],
  ['Maj', 'Sprint'],
  ['C', 'Esquive / ruée'],
  ['X', 'Frappe au sol'],
  ['G', 'Garde / parade'],
  ['V', 'Vol avec Mjölnir'],
  ['Q', 'Ralentissement temporel'],
  ['T', 'Téléportation éclair'],
  ['1 / 2 / 3', 'Chaîne · Foudre céleste · Surcharge'],
  ['R', 'Ultime — Tempête du Tonnerre'],
  ['B (maintenir)', 'Charge de transformation'],
  ['E', 'Interagir · Aider · Ramasser'],
  ['K / M / Échap', 'Compétences · Carte · Pause'],
];
