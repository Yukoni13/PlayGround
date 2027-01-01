export const WORLD_RADIUS = 205;
export const WATER_LEVEL = -0.9;
export const DAY_LENGTH = 720; // seconds for a full 24h cycle
export const START_HOUR = 16.9;

export const VILLAGE = { id: 'village', name: 'Hameau de Brume', x: -28, z: 30, r: 26, h: 3.0, icon: '⌂' };
export const BOSS_ARENA = { id: 'boss', name: 'Col du Crâne', x: -35, z: -160, r: 27, h: 6.0, icon: '☠' };
export const RUINS = [
  { id: 'ruins1', name: 'Cercle des Anciens', x: -82, z: 78, r: 9, h: 4.0, icon: 'ᛟ' },
  { id: 'ruins2', name: 'Temple d’Ymir', x: 8, z: 118, r: 9, h: 4.5, icon: 'ᛉ' },
];
export const CAMPS = [
  { id: 'camp1', name: 'Camp des Cendres', x: 72, z: 6, r: 13, h: 2.0, icon: '⚑' },
  { id: 'camp2', name: 'Bois des Corbeaux', x: -102, z: -20, r: 13, h: 4.5, icon: '⚑' },
  { id: 'camp3', name: 'Repaire du Loup', x: 62, z: -84, r: 13, h: 5.0, icon: '⚑' },
];
export const CRYSTALS = [
  { id: 'crystal1', name: 'Cristal du Gué', x: 4, z: 72, r: 4, h: 4.2, icon: '◆' },
  { id: 'crystal2', name: 'Cristal des Racines', x: -88, z: 22, r: 4, h: 4.8, icon: '◆' },
  { id: 'crystal3', name: 'Cristal du Vent', x: 78, z: -38, r: 4, h: 5.2, icon: '◆' },
  { id: 'crystal4', name: 'Cristal des Cendres', x: -42, z: -96, r: 4, h: 5.6, icon: '◆' },
  { id: 'crystal5', name: 'Cristal de l’Aurore', x: 96, z: 88, r: 4, h: 4.0, icon: '◆' },
];
export const ASGARD = { id: 'asgard', name: 'Asgard', x: 122, z: -112, r: 16, h: 8.2, icon: 'ᛉ' };

/* Destinations du voyage runique (interface de téléportation). */
export const TELEPORT_DESTINATIONS = [
  { id: VILLAGE.id, kind: 'village', name: VILLAGE.name, x: VILLAGE.x, z: VILLAGE.z, r: VILLAGE.r, icon: VILLAGE.icon, cost: 10, desc: 'Le foyer du Hameau de Brume et Eldra la voyante.' },
  { id: ASGARD.id, kind: 'asgard', name: ASGARD.name, x: ASGARD.x, z: ASGARD.z, r: ASGARD.r, icon: ASGARD.icon, cost: 18, desc: 'La cité d’or des dieux, veillée par le Bifröst.' },
  { id: BOSS_ARENA.id, kind: 'boss', name: BOSS_ARENA.name, x: BOSS_ARENA.x, z: BOSS_ARENA.z, r: BOSS_ARENA.r, icon: BOSS_ARENA.icon, cost: 18, desc: 'Le col scellé où sommeille Sköll.' },
  ...RUINS.map(d => ({ id: d.id, kind: 'ruins', name: d.name, x: d.x, z: d.z, r: d.r, icon: d.icon, cost: 14, desc: 'Un sanctuaire oublié de la vallée.' })),
  ...CAMPS.map(d => ({ id: d.id, kind: 'camp', name: d.name, x: d.x, z: d.z, r: d.r, icon: d.icon, cost: 16, desc: 'Un campement de pillards à pacifier.' })),
  ...CRYSTALS.map(d => ({ id: d.id, kind: 'crystal', name: d.name, x: d.x, z: d.z, r: d.r, icon: d.icon, cost: 12, desc: 'Un cristal de l’orage à rallumer.' })),
];

export const START = { x: -13.5, z: 29.5, yaw: -0.72 };
export const FIRE = { x: -26, z: 31 };
export const ELDER_POS = { x: -29.5, z: 35.2 };
export const FOOD_BASKETS = [
  { id: 'basket1', x: -22.2, z: 27.4 },
  { id: 'basket2', x: -34.5, z: 37.2 },
];
export const HUNGRY = [
  { id: 'hungry1', name: 'Eir, voyageuse affamée', x: -44, z: 21, home: [-44, 21] },
  { id: 'hungry2', name: 'Vidar, pèlerin épuisé', x: -68, z: 63, home: [-68, 63] },
];
export const RESCUES = [
  { id: 'rescue1', name: 'Hakon le colporteur', x: -62, z: 1, home: [-60, 0], enemies: ['raider', 'raider', 'archer'], yaw: 0.6 },
  { id: 'rescue2', name: 'Sigrid la fermière', x: 38, z: -51, home: [36, -49], enemies: ['raider', 'brute'], yaw: -0.4 },
];
export const HAMLET_RAID = { x: 7, z: 21, victim: { name: 'Tove', x: 5.5, z: 22.5 }, enemies: ['raider', 'raider', 'archer'] };

export const SKILLS = {
  marteau: {
    name: 'Marteau', icon: '⚒', title: 'La voie du marteau', desc: 'Puissance des impacts, ricochets et ondes de choc.',
    items: [
      { id: 'power', name: 'Poigne du tonnerre', icon: '⚒', desc: '+18% de dégâts au corps à corps par rang.' },
      { id: 'bounce', name: 'Ricochet', icon: '↗', desc: '+1 rebond et +12% de dégâts de lancer par rang.' },
      { id: 'shockwave', name: 'Onde de choc', icon: '◎', desc: '+15% de rayon et de dégâts des ondes par rang.' },
      { id: 'aftershock', name: 'Frappe tellurique', icon: '✹', desc: 'Les coups lourds déclenchent une onde de choc. Chaque rang l’amplifie.' },
    ],
  },
  foudre: {
    name: 'Foudre', icon: 'ϟ', title: 'La voie de la foudre', desc: 'Chaînes d’éclairs, surcharge et tempête ultime.',
    items: [
      { id: 'chain', name: 'Arcs en chaîne', icon: 'ϟ', desc: '+1 ennemi foudroyé en chaîne par rang.' },
      { id: 'sky', name: 'Ciel déchaîné', icon: '⌁', desc: '-12% de recharge et +15% de dégâts de foudre par rang.' },
      { id: 'overcharge', name: 'Surcharge', icon: '⚡', desc: '+2 s de surcharge et -3 énergie par rang.' },
      { id: 'ultimate', name: 'Tempête du Tonnerre', icon: '✺', desc: '+1 s de durée et jauge d’ultime plus rapide par rang.' },
    ],
  },
  mobilite: {
    name: 'Mobilité & défense', icon: '⌁', title: 'La voie du vent', desc: 'Ralenti, vol, téléportation, ruée et résistance.',
    items: [
      { id: 'slow', name: 'Souffle du temps', icon: '◷', desc: '+1,2 s de ralenti et recharge accrue par rang.' },
      { id: 'flight', name: 'Vol du Valkyrie', icon: '⌃', desc: '+18% de vitesse de vol et -15% de souffle consommé par rang.' },
      { id: 'teleport', name: 'Éclair lointain', icon: '⌖', desc: '+20% de portée et -2 énergie de téléportation par rang.' },
      { id: 'guard', name: 'Peau d’Asgard', icon: '⛨', desc: '+8% de résistance, +12 vitalité max et ruée plus longue par rang.' },
    ],
  },
};

export const MAX_RANK = 3;

export const QUEST_TEXT = {
  raid: { title: 'Le village sous la menace', tag: 'PRINCIPALE', desc: 'Des pillards menacent le hameau. Repoussez-les et mettez les habitants en sécurité.' },
  elder: { title: 'La parole d’Eldra', tag: 'PRINCIPALE', desc: 'Eldra, la voyante du hameau, souhaite vous parler près du feu.' },
  trials: { title: 'Les épreuves du tonnerre', tag: 'PRINCIPALE', desc: 'Rallumez trois cristaux de l’orage et nettoyez au moins un campement de pillards.' },
  boss: { title: 'Le Crépuscule approche', tag: 'PRINCIPALE', desc: 'Sköll s’est éveillé au Col du Crâne, au nord de la vallée. Terrassez-le.' },
  victory: { title: 'La vallée est sauvée', tag: 'ÉPILOGUE', desc: 'Le crépuscule est repoussé. Explorez librement les terres du serment.' },
};

export const ELDER_LINES = {
  raid: [
    'Thor Odinson… Le tonnerre a guidé tes pas jusqu’à nous.',
    'Des pillards ont encerclé le hameau à l’est. Ils retiennent Tove près de leur feu.',
    'Repousse-les. Mjölnir ne choisit pas les plus forts : il choisit ceux qui protègent.',
  ],
  elder: [
    'Tu as entendu le marteau chanter, n’est-ce pas ?',
    'Les cristaux de l’orage se sont éteints un à un. Rallume trois d’entre eux et chasse les pillards d’au moins un campement.',
    'Alors seulement, le chemin du Col du Crâne s’ouvrira. Là-bas t’attend Sköll, le dévoreur.',
  ],
  trials: [
    'Les cristaux s’éveillent sous ta main, et les camps tombent. La vallée reprend espoir.',
    'Continue : trois cristaux et un campement, puis tourne-toi vers le nord.',
  ],
  boss: [
    'Sköll est éveillé au Col du Crâne, droit devant toi, au nord.',
    'Frappe-le de la foudre du ciel. Et souviens-toi : un roi se relève toujours pour ceux qu’il aime.',
  ],
  victory: [
    'Le crépuscule est repoussé. La vallée respire, et le tonnerre veille sur elle.',
    'Repose-toi, fils d’Odin. Ceux qui t’aiment n’oublieront jamais ce jour.',
  ],
};

export const UNWORTHY_LINES = [
  'Non… Mjölnir t’a abandonné.',
  'Un innocent a été blessé par ta main. Le marteau repose désormais sur la terre, sourd à tes appels.',
  'Rachète-toi : secours ceux qui souffrent, partage ton pain, libère les captifs. L’honneur revient à ceux qui réparent.',
];
