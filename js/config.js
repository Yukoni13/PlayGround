/* FOOT FIVE — configuration partagée */
(function () {
  'use strict';

  const W = 600;
  const H = 900;

  const FIELD = {
    x: 46,
    y: 76,
    w: 508,
    h: 748,
    x2: 554,
    y2: 824,
    cx: 300,
    cy: 450,
  };

  const GOAL = {
    x1: 226,
    x2: 374,
    cx: 300,
    w: 148,
    topNet: 36,
    bottomNet: 866,
    depth: 40,
  };

  const KITS = {
    neon: {
      id: 'neon',
      label: 'NÉON',
      primary: '#d9ff43',
      secondary: '#0a2230',
      accent: '#0a2230',
      number: '#0a2230',
      shorts: '#0a2230',
      ui: '#d9ff43',
      glow: 'rgba(217,255,67,.35)',
    },
    ocean: {
      id: 'ocean',
      label: 'OCÉAN',
      primary: '#32c9ff',
      secondary: '#062433',
      accent: '#f7f1df',
      number: '#062433',
      shorts: '#062433',
      ui: '#32c9ff',
      glow: 'rgba(50,201,255,.35)',
    },
    royal: {
      id: 'royal',
      label: 'ROYAL',
      primary: '#8b6cff',
      secondary: '#ffe36b',
      accent: '#ffe36b',
      number: '#fff8e8',
      shorts: '#23164a',
      ui: '#a48bff',
      glow: 'rgba(139,108,255,.38)',
    },
    framboise: {
      id: 'framboise',
      label: 'FRAMBOISE',
      primary: '#ff4f9c',
      secondary: '#fff1df',
      accent: '#fff1df',
      number: '#fff8ea',
      shorts: '#3a102c',
      ui: '#ff6cae',
      glow: 'rgba(255,79,156,.35)',
    },
  };

  const AWAY_KIT = {
    id: 'orage',
    label: 'ORAGES',
    primary: '#ff5a3d',
    secondary: '#fff1d6',
    accent: '#fff1d6',
    number: '#fff8e8',
    shorts: '#311419',
    ui: '#ff5a3d',
    glow: 'rgba(255,90,61,.35)',
  };

  const HOME_GK_KIT = {
    primary: '#f7f0da',
    secondary: '#0a2230',
    accent: '#0a2230',
    number: '#0a2230',
    shorts: '#0a2230',
  };

  const AWAY_GK_KIT = {
    primary: '#36d6ff',
    secondary: '#062433',
    accent: '#062433',
    number: '#062433',
    shorts: '#062433',
  };

  const TEAMS = {
    home: {
      id: 'home',
      name: 'LES ÉCLAIRS',
      short: 'ÉCLAIRS',
      code: 'ECL',
      initial: 'E',
      players: [
        { role: 'gk', number: 1, name: 'MALO', base: { x: 300, y: 804 }, skin: '#f2c9a0', hair: '#2a1b15' },
        { role: 'def', number: 4, name: 'NINO', base: { x: 192, y: 668 }, skin: '#b97a52', hair: '#1b1210' },
        { role: 'def', number: 5, name: 'SACHA', base: { x: 408, y: 668 }, skin: '#f5d3b3', hair: '#c9772f' },
        { role: 'mid', number: 8, name: 'LÉO', base: { x: 300, y: 566 }, skin: '#8a5535', hair: '#16100d' },
        { role: 'fwd', number: 10, name: 'YANIS', base: { x: 300, y: 392 }, skin: '#e0a474', hair: '#2a1812' },
      ],
    },
    away: {
      id: 'away',
      name: 'LES ORAGES',
      short: 'ORAGES',
      code: 'ORA',
      initial: 'O',
      players: [
        { role: 'gk', number: 1, name: 'HUGO', base: { x: 300, y: 96 }, skin: '#f2c9a0', hair: '#3b2a20' },
        { role: 'def', number: 3, name: 'THÉO', base: { x: 408, y: 232 }, skin: '#e3ad80', hair: '#1b1210' },
        { role: 'def', number: 6, name: 'NOÉ', base: { x: 192, y: 232 }, skin: '#8e5b3d', hair: '#120d0b' },
        { role: 'mid', number: 7, name: 'RAYAN', base: { x: 300, y: 334 }, skin: '#c78b60', hair: '#17100d' },
        { role: 'fwd', number: 9, name: 'MATHIS', base: { x: 300, y: 508 }, skin: '#f6d8ba', hair: '#5a3a25' },
      ],
    },
  };

  const DIFFICULTIES = {
    amateur: {
      id: 'amateur',
      label: 'AMATEUR',
      desc: 'Pour prendre ses marques',
      aiSpeed: 0.92,
      passAcc: 0.8,
      shotAcc: 0.8,
      shotPower: 0.88,
      shotRange: 220,
      passRate: 0.55,
      decision: 0.66,
      pressRange: 42,
      tackleCd: 1.55,
      tackleThink: 0.26,
      aggression: 0.62,
      pressAcc: 0.66,
      keeperSpeed: 365,
      keeperReact: 0.17,
      keeperReach: 26,
      decisionWait: 0.32,
      aiCarrierDribble: 0.92,
    },
    pro: {
      id: 'pro',
      label: 'PRO',
      desc: 'Le vrai défi du quartier',
      aiSpeed: 0.95,
      passAcc: 0.84,
      shotAcc: 0.85,
      shotPower: 0.93,
      shotRange: 224,
      passRate: 0.58,
      decision: 0.74,
      pressRange: 45,
      tackleCd: 1.45,
      tackleThink: 0.23,
      aggression: 0.76,
      pressAcc: 0.76,
      keeperSpeed: 430,
      keeperReact: 0.12,
      keeperReach: 30,
      decisionWait: 0.28,
      aiCarrierDribble: 0.95,
    },
    legende: {
      id: 'legende',
      label: 'LÉGENDE',
      desc: 'Pour les futurs pros',
      aiSpeed: 0.985,
      passAcc: 0.89,
      shotAcc: 0.9,
      shotPower: 0.98,
      shotRange: 244,
      passRate: 0.66,
      decision: 0.86,
      pressRange: 48,
      tackleCd: 1.25,
      tackleThink: 0.21,
      aggression: 0.84,
      pressAcc: 0.86,
      keeperSpeed: 432,
      keeperReact: 0.1,
      keeperReach: 30,
      decisionWait: 0.24,
      aiCarrierDribble: 0.96,
    },
  };

  const MATCH = {
    duration: 90,
    goldenDuration: 20,
    userSpeed: 218,
    userDribble: 0.95,
    userChargeSlow: 0.56,
    chargeTime: 0.62,
    countdownOpening: 3.0,
    countdownRestart: 1.2,
    celebrationTime: 2.65,
    passMinSpeed: 390,
    passMaxSpeed: 570,
    shotMinSpeed: 475,
    shotSpeedRange: 295,
    aiBaseSpeed: 201,
    aiAccel: 1280,
    userAccel: 1950,
    playerRadius: 13,
    ballRadius: 8.2,
    gkClampX: [236, 364],
  };

  window.F5Config = {
    W,
    H,
    FIELD,
    GOAL,
    KITS,
    AWAY_KIT,
    HOME_GK_KIT,
    AWAY_GK_KIT,
    TEAMS,
    DIFFICULTIES,
    MATCH,
  };
})();
