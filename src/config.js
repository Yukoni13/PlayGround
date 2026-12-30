// ---------------------------------------------------------------------------
// THOR — L'ÉVEIL DU TONNERRE · configuration du monde et des systèmes
// ---------------------------------------------------------------------------
export const WORLD_SIZE = 512;
export const WORLD_HALF = WORLD_SIZE / 2;
export const GRID = 200;
export const PLAY_RADIUS = 188;
export const WATER_LEVEL = -1.65;

export const LOCATIONS = {
  village: {
    id: 'village', name: 'Havnholm', sub: 'Refuge des braves', type: 'village',
    x: -58, z: 36, r: 27, h: 4.4, icon: 'home', color: '#f4c96b'
  },
  camp_shadow: {
    id: 'camp_shadow', name: 'Camp des Ombres', sub: 'Draugrs · secteur ouest', type: 'camp',
    x: -122, z: -30, r: 16, h: 2.8, icon: 'skull', color: '#ff6b52'
  },
  camp_crows: {
    id: 'camp_crows', name: 'Bois des Corbeaux', sub: 'Embuscade · secteur est', type: 'camp',
    x: 104, z: -42, r: 16, h: 3.6, icon: 'skull', color: '#ff6b52'
  },
  camp_shore: {
    id: 'camp_shore', name: 'Rives Brisées', sub: 'Forteresse · secteur nord', type: 'camp',
    x: -52, z: -122, r: 17, h: 5.2, icon: 'skull', color: '#ff6b52'
  },
  ruins: {
    id: 'ruins', name: 'Ruines du Sceptre', sub: 'Vestiges de l’Ancien Roi', type: 'ruins',
    x: 132, z: 70, r: 17, h: 7.0, icon: 'rune', color: '#9dd8ff'
  },
  boss: {
    id: 'boss', name: 'Cime du Crépuscule', sub: 'Antre du Colosse', type: 'boss',
    x: 8, z: -152, r: 24, h: 9.0, icon: 'boss', color: '#ff9d4d'
  },
  crystal1: {
    id: 'crystal1', name: 'Cristal des Hauts-Vents', type: 'crystal',
    x: -134, z: 84, r: 4.5, icon: 'crystal', color: '#67e8ff'
  },
  crystal2: {
    id: 'crystal2', name: 'Cristal du Bois Clair', type: 'crystal',
    x: 98, z: 136, r: 4.5, icon: 'crystal', color: '#67e8ff'
  },
  crystal3: {
    id: 'crystal3', name: 'Cristal de l’Est', type: 'crystal',
    x: 136, z: 6, r: 4.5, icon: 'crystal', color: '#67e8ff'
  },
  crystal4: {
    id: 'crystal4', name: 'Cristal des Brumes', type: 'crystal',
    x: -126, z: -84, r: 4.5, icon: 'crystal', color: '#67e8ff'
  },
  crystal5: {
    id: 'crystal5', name: 'Cristal du Gué', type: 'crystal',
    x: 18, z: 114, r: 4.5, icon: 'crystal', color: '#67e8ff'
  }
};

export const CAMP_KEYS = ['camp_shadow', 'camp_crows', 'camp_shore'];
export const CRYSTAL_KEYS = ['crystal1', 'crystal2', 'crystal3', 'crystal4', 'crystal5'];
export const ZONE_KEYS = ['village', 'camp_shadow', 'camp_crows', 'camp_shore', 'ruins', 'boss'];

export const PATHS = [
  [[-58, 36], [-90, 8], [-122, -30]],
  [[-58, 36], [-25, 26], [12, 20], [58, 12], [86, -18], [104, -42]],
  [[-58, 36], [-62, -20], [-56, -78], [-52, -122]],
  [[-58, 36], [-10, 48], [48, 48], [96, 58], [132, 70]],
  [[12, 20], [4, -40], [10, -98], [8, -152]],
  [[-58, 36], [-98, 60], [-134, 84]],
  [[48, 48], [76, 98], [98, 136]],
  [[58, 12], [104, 4], [136, 6]],
  [[-56, -78], [-94, -86], [-126, -84]],
  [[12, 20], [16, 70], [18, 114]]
];

export const ENEMY_TYPES = {
  draugr: { name: 'Draugr', hp: 78, dmg: 11, speed: 4.4, xp: 26, radius: 0.85, range: 2.0, cooldown: 1.55, windup: 0.46, scale: 0.98, ult: 7 },
  shield: { name: 'Gardien des Ombres', hp: 118, shield: 68, dmg: 13, speed: 3.7, xp: 36, radius: 0.98, range: 2.15, cooldown: 1.8, windup: 0.5, scale: 1.06, ult: 9 },
  archer: { name: 'Sorcier corbeau', hp: 54, dmg: 10, speed: 3.8, xp: 30, radius: 0.8, range: 16, cooldown: 2.1, windup: 0.62, scale: 0.96, ult: 7 },
  brute: { name: 'Berserker', hp: 215, dmg: 21, speed: 3.1, xp: 64, radius: 1.22, range: 2.7, cooldown: 2.35, windup: 0.72, scale: 1.32, ult: 13 },
  boss: { name: 'Le Colosse du Crépuscule', hp: 1350, dmg: 25, speed: 2.7, xp: 520, radius: 2.05, range: 4.6, cooldown: 2.5, windup: 0.9, scale: 2.15, ult: 0 }
};

export const SKILL_BRANCHES = [
  {
    id: 'hammer', name: 'Marteau', subtitle: 'Colère forgee à Nidavellir', color: '#ffb65c', icon: 'hammer',
    skills: [
      { id: 'h1', name: 'Colère d’Asgard', desc: '+15% de dégâts infligés avec Mjölnir.', max: 3, icon: '⚔', unit: '15% / rang' },
      { id: 'h2', name: 'Ricochet runique', desc: '+1 rebond et −14% de perte de vitesse par impact.', max: 2, icon: '↺', unit: '+1 rebond / rang' },
      { id: 'h3', name: 'Ondes de choc', desc: '+18% de rayon et de dégâts pour les ondes de choc.', max: 3, icon: '◎', unit: '18% / rang' },
      { id: 'h4', name: 'Brise-boucliers', desc: '+50% de dégâts aux boucliers et +12% aux coups lourds par rang.', max: 2, icon: '🛡', unit: '50% / rang' },
      { id: 'h5', name: 'Retour du Tonnerre', desc: '+28% de dégâts au rappel et attraction plus rapide.', max: 2, icon: '⟲', unit: '28% / rang' }
    ]
  },
  {
    id: 'lightning', name: 'Foudre', subtitle: 'Héritage du Père de Toute Chose', color: '#65d9ff', icon: 'bolt',
    skills: [
      { id: 'l1', name: 'Arcs en chaîne', desc: '+1 cible supplémentaire pour la Chaîne d’éclairs.', max: 3, icon: 'ϟ', unit: '+1 cible / rang' },
      { id: 'l2', name: 'Célérité orageuse', desc: '−14% de temps de recharge sur les pouvoirs de foudre.', max: 2, icon: '⏱', unit: '−14% / rang' },
      { id: 'l3', name: 'Fureur du ciel', desc: '+18% de dégâts infligés par tous les éclairs.', max: 3, icon: '☇', unit: '18% / rang' },
      { id: 'l4', name: 'Surcharge stable', desc: '+3 s de durée de Surcharge et +10% à ses effets.', max: 2, icon: '⚡', unit: '+3 s / rang' },
      { id: 'l5', name: 'Tempête déchaînée', desc: '+22% de dégâts de la Tempête du Tonnerre et +1 impact.', max: 2, icon: '🌩', unit: '22% / rang' }
    ]
  },
  {
    id: 'mobility', name: 'Mobilité & Défense', subtitle: 'La tempête ne plie jamais', color: '#8fe3b0', icon: 'wing',
    skills: [
      { id: 'm1', name: 'Souffle du temps', desc: '−12% de consommation du Ralentissement par rang.', max: 3, icon: '◷', unit: '−12% / rang' },
      { id: 'm2', name: 'Vitesse de vol', desc: '+15% de vitesse de vol et −10% de consommation de Vol.', max: 3, icon: '🪽', unit: '15% / rang' },
      { id: 'm3', name: 'Portée de téléportation', desc: '+20% de portée et −12% de recharge de la Téléportation éclair.', max: 2, icon: '➤', unit: '20% / rang' },
      { id: 'm4', name: 'Ruée éclair', desc: '−18% de recharge et +12% de distance de Ruée.', max: 2, icon: '»', unit: '18% / rang' },
      { id: 'm5', name: 'Peau d’orage', desc: '+8% de résistance sous Surcharge/Transformation et +10% de durée de transformation.', max: 3, icon: '♦', unit: '8% / rang' }
    ]
  }
];

export const PASSIVES = [
  { id: 'storm', name: 'Respiration d’orage', icon: '🌧', desc: 'Régénère 10 Foudre/s sous la pluie ou l’orage (3/s sinon), même en plein combat.' },
  { id: 'skin', name: 'Peau conductrice', icon: '🛡', desc: 'Réduit de 25% les dégâts subis sous Surcharge ou Transformation.' },
  { id: 'last', name: 'Dernier éclair', icon: '☄', desc: 'Inflige +35% de dégâts électriques lorsque la vie est sous 35%.' },
  { id: 'aura', name: 'Aura statique', icon: '✦', desc: 'Des arcs d’électricité errent autour de Thor et foudroient un ennemi proche toutes les 2,4 s.' }
];

export const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];
