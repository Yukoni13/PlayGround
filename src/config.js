// Match constants shared by simulation, rendering and HUD.
export const PITCH = {
  halfL: 36,
  halfW: 24,
  length: 72,
  width: 48,
  lineW: 0.13,
  boxDepth: 9.5,
  boxHalfW: 13,
  sixDepth: 4.2,
  sixHalfW: 6.6,
  centerR: 6.4,
  spotDist: 7.2,
}

export const GOAL = {
  halfW: 3.05,
  height: 2.38,
  depth: 1.9,
  postR: 0.085,
}

// World-space puddles (x, z, radiusX, radiusZ). Shared by the pitch roughness
// bake, the planar-reflection shader and footstep/splash queries.
export const PUDDLES = [
  [0.7, 2.55, 4.0, 1.7],
  [-10.0, 15.0, 5.0, 2.35],
  [-25.0, -12.5, 4.0, 2.1],
  [14.0, -17.4, 5.8, 2.7],
  [25.5, 7.8, 4.3, 2.5],
  [-18.0, -20.6, 5.4, 1.95],
  [20.5, 19.6, 4.6, 2.05],
  [10.5, -4.5, 2.3, 1.4],
  [-4.0, -8.0, 2.5, 1.55],
  [-29.0, 5.5, 2.6, 1.7],
]

export const TEAMS = [
  {
    id: 0,
    name: 'AMBRE FC',
    short: 'AMBRE',
    city: 'Les Halles',
    primary: '#f5a623',
    primaryDark: '#b56a0a',
    secondary: '#131b2f',
    accent: '#fff0d2',
    numberColor: '#111a30',
    gk: '#d8ef38',
    gkSecondary: '#182012',
    crest: 'flame',
    motto: 'La rage de l’ouest',
  },
  {
    id: 1,
    name: 'MARÉE FC',
    short: 'MARÉE',
    city: 'Quai Nord',
    primary: '#17b5b2',
    primaryDark: '#0c6d72',
    secondary: '#f1ead9',
    accent: '#0a2633',
    numberColor: '#fff6e4',
    gk: '#ff6a45',
    gkSecondary: '#2a1110',
    crest: 'wave',
    motto: 'Le ressac ne s’arrête jamais',
  },
]

// 5v5: GK + 2 defenders + 1 midfielder + 1 forward. 3v3: GK + defender + forward.
export const FORMATIONS = {
  3: {
    order: ['GK', 'DEF', 'FWD'],
    spots: {
      GK: { x: -34.2, z: 0 },
      DEF: { x: -20.0, z: 0 },
      FWD: { x: 2.0, z: 0 },
    },
  },
  5: {
    order: ['GK', 'DEF_L', 'DEF_R', 'MID', 'FWD'],
    spots: {
      GK: { x: -34.2, z: 0 },
      DEF_L: { x: -23.0, z: -9.5 },
      DEF_R: { x: -23.0, z: 9.5 },
      MID: { x: -10.0, z: 0.5 },
      FWD: { x: 2.5, z: 0 },
    },
  },
}

export const ROSTER = [
  [
    { name: 'Nolan', number: 1, skin: 4, hair: 1, gk: true },
    { name: 'Malik', number: 4, skin: 5, hair: 0 },
    { name: 'Sofiane', number: 5, skin: 3, hair: 2 },
    { name: 'Théo', number: 8, skin: 1, hair: 3 },
    { name: 'Yanis', number: 10, skin: 2, hair: 4, user: true },
  ],
  [
    { name: 'Marius', number: 1, skin: 1, hair: 2, gk: true },
    { name: 'Ravel', number: 3, skin: 5, hair: 1 },
    { name: 'Noé', number: 6, skin: 2, hair: 0 },
    { name: 'Ilyes', number: 8, skin: 4, hair: 3 },
    { name: 'Luca', number: 11, skin: 3, hair: 4 },
  ],
]

export const DIFFICULTY = {
  easy: { label: 'Amateur', aiSpeed: 0.9, reaction: 0.34, tackle: 0.5, passErr: 0.075, shotErr: 0.1, keeper: 0.72 },
  normal: { label: 'Pro', aiSpeed: 0.97, reaction: 0.22, tackle: 0.68, passErr: 0.05, shotErr: 0.07, keeper: 0.84 },
  hard: { label: 'Légende', aiSpeed: 1.025, reaction: 0.13, tackle: 0.8, passErr: 0.032, shotErr: 0.045, keeper: 0.93 },
}

export const MATCH_DURATION = 180
export const USER_START = { x: -1.35, z: 0 }
