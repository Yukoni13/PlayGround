/* Stickfall Arena — données de jeu (armes, monstres, régions, règles) */
(function () {
  const SF = (window.SF = window.SF || {});

  SF.MILESTONES = { force: 500, speed: 300, damage: 1000 };
  SF.EXTREMES = { force: 2000, speed: 1600, damage: 6300 };
  SF.STAT_START = { force: 18, speed: 18, damage: 18 };
  SF.GRAVITY = 1150;

  SF.WEIGHT_CLASSES = [
    { id: 'VL', name: 'Très légère', range: '[0 ; 5[ kg', min: 0, max: 5, color: '#7fe7ff' },
    { id: 'L', name: 'Légère', range: '[5 ; 15[ kg', min: 5, max: 15, color: '#8ff5a9' },
    { id: 'M', name: 'Moyenne', range: '[15 ; 35[ kg', min: 15, max: 35, color: '#ffd166' },
    { id: 'H', name: 'Lourde', range: '[35 ; 75[ kg', min: 35, max: 75, color: '#ff9b63' },
    { id: 'VH', name: 'Très lourde', range: '≥ 75 kg', min: 75, max: Infinity, color: '#ff668d' },
  ];
  SF.weightClass = function (mass) {
    return SF.WEIGHT_CLASSES.find((w) => mass >= w.min && mass < w.max) || SF.WEIGHT_CLASSES[4];
  };
  SF.HANDLING = {
    1: { name: 'Très facile', desc: 'Dagues et petites armes. Mouvements vifs.', speed: 10.5 },
    2: { name: 'Facile', desc: 'Épées classiques. Bon compromis.', speed: 8.4 },
    3: { name: 'Moyenne', desc: 'Faux et espadons. Demandent de l’élan.', speed: 6.5 },
    4: { name: 'Difficile', desc: 'Marteaux et armes massives. Inertie forte.', speed: 4.9 },
    5: { name: 'Très difficile', desc: 'Armes extrêmes. La Force est décisive.', speed: 3.7 },
  };

  SF.ENCHANTMENTS = {
    boomerang: {
      name: 'Boomerang', icon: '↩', color: '#7fe7ff',
      desc: 'Une arme lancée revient vers le joueur après 0,55 s ou après son premier impact.',
      incompat: ['card', 'eaxe'],
    },
    acceleration: {
      name: 'Accélération', icon: '»', color: '#ffd166',
      desc: 'Vitesse de maniement +25 %, lancer +25 %, et l’arme lancée accélère encore en vol.',
      incompat: [],
    },
    electricity: {
      name: 'Électricité', icon: 'ϟ', color: '#9b8cff',
      desc: 'Chaque impact déclenche un arc électrique vers 2 ennemis proches (35 % des dégâts).',
      incompat: ['bat', 'eaxe'],
    },
    magnetism: {
      name: 'Magnétisme', icon: '⌁', color: '#ff8bc8',
      desc: 'L’arme lancée est aimantée vers l’ennemi le plus proche et attire les petits objets métalliques.',
      incompat: [],
    },
    impact: {
      name: 'Impact', icon: '◎', color: '#ff9b63',
      desc: 'Chaque impact rapide produit une onde cinétique : recul, secousse et 20 % de dégâts de zone.',
      incompat: [],
    },
  };

  SF.BONUSES = {
    electric: {
      name: 'Électrique', icon: '⚡', color: '#7fe7ff', duration: 12, cooldown: 19,
      speedMul: 1.3, damageMul: 0.8, forceMul: 1,
      desc: 'Vitesse ×1,30 · Dégâts ×0,80',
    },
    fire: {
      name: 'Feu', icon: '🔥', color: '#ff9b63', duration: 12, cooldown: 19,
      speedMul: 0.85, damageMul: 1.35, forceMul: 1,
      desc: 'Dégâts ×1,35 · Vitesse ×0,85',
    },
    force: {
      name: 'Force', icon: '💪', color: '#ffd166', duration: 12, cooldown: 19,
      speedMul: 0.85, damageMul: 1, forceMul: 1.4,
      desc: 'Force ×1,40 (impacts et lancers renforcés) · Vitesse ×0,85',
    },
  };

  /* Les 25 armes : 20 armes de monstres + 5 armes spéciales.
     mass exacte en kg. handling = catégorie de maniement (1 à 5), indépendante du poids. */
  const W = [];
  function weapon(o) { W.push(o); return o; }

  // ---------- Très légères [0 ; 5[ kg ----------
  weapon({ id: 'dague', name: 'Dague visqueuse', shape: 'dagger', mass: 1.2, handling: 1, coeff: 0.82, len: 46, color: '#9ff5d0', accent: '#3ee6a8', source: 'monster', owner: 'slime', desc: 'Légère et rapide. Idéale pour enchaîner les coups.' });
  weapon({ id: 'hachette', name: 'Hachette gobeline', shape: 'axe', mass: 3.5, handling: 1, coeff: 1.18, len: 52, color: '#cfd6e6', accent: '#9be564', source: 'monster', owner: 'gobelin', desc: 'Petite hache équilibrée pour sa taille.' });
  weapon({ id: 'dard', name: 'Dard perçant', shape: 'stinger', mass: 0.8, handling: 1, coeff: 0.78, len: 64, color: '#ffe36c', accent: '#ffb347', source: 'monster', owner: 'guepe', desc: 'Très vif, mais sa faible masse limite les chocs.' });
  weapon({ id: 'katana', name: 'Katana néon', shape: 'katana', mass: 4.2, handling: 2, coeff: 1.95, len: 88, color: '#74f7ff', accent: '#ff5fe1', source: 'special', special: 'neon', desc: 'Tant que le katana est en mouvement, la Vitesse du joueur augmente de 25 %.' });
  weapon({ id: 'carte', name: 'Carte joker', shape: 'card', mass: 0.4, handling: 1, coeff: 0.85, len: 26, color: '#fff1d6', accent: '#ff5f7a', source: 'special', special: 'card', desc: 'Lancer répétable à l’infini. Chaque lancer tire un effet aléatoire.' });

  // ---------- Légères [5 ; 15[ kg ----------
  weapon({ id: 'epee_rouillee', name: 'Épée rouillée', shape: 'sword', mass: 6.5, handling: 2, coeff: 1.35, len: 74, color: '#c7c2b3', accent: '#8f7a5a', source: 'monster', owner: 'squelette', desc: 'Une lame simple, fiable entre des mains entraînées.' });
  weapon({ id: 'gourdin', name: 'Gourdin clouté', shape: 'club', mass: 13.2, handling: 2, coeff: 1.85, len: 80, color: '#c59463', accent: '#e8e3d5', source: 'monster', owner: 'bandit', desc: 'La masse commence à se sentir dans les virages.' });
  weapon({ id: 'baton', name: 'Bâton de foudre', shape: 'staff', mass: 9.4, handling: 2, coeff: 1.6, len: 92, color: '#b9a6ff', accent: '#ffe66d', ranged: { type: 'bolt', cd: 0.55, dmg: 0.9, speed: 640 }, source: 'monster', owner: 'mage', desc: 'Tire des éclairs. Le bouton TIR lance une décharge.' });
  weapon({ id: 'faucille', name: 'Faucille des marais', shape: 'scythe', mass: 8.4, handling: 3, coeff: 2.0, len: 96, color: '#9de0b5', accent: '#6d3fa8', source: 'monster', owner: 'sorciere', desc: 'Un croc recourbé qui demande du geste.' });
  weapon({ id: 'bat', name: 'Batte électrique', shape: 'bat', mass: 11, handling: 2, coeff: 2.45, len: 90, color: '#d9dcff', accent: '#75e8ff', source: 'special', special: 'shockwave', desc: 'Chaque collision — ennemi, objet ou sol — libère une onde de choc.' });

  // ---------- Moyennes [15 ; 35[ kg ----------
  weapon({ id: 'faux', name: 'Faux d’os', shape: 'scythe', mass: 22, handling: 3, coeff: 2.8, len: 108, color: '#eee4cb', accent: '#b89b6b', source: 'monster', owner: 'momie', desc: 'Longue portée, inertie marquée.' });
  weapon({ id: 'espadon', name: 'Espadon du serment', shape: 'greatsword', mass: 31, handling: 3, coeff: 3.5, len: 116, color: '#d9e1f2', accent: '#6f8dff', source: 'monster', owner: 'chevalier', desc: 'Une grande lame équilibrée pour un combattant confirmé.' });
  weapon({ id: 'epee_noire', name: 'Épée noire', shape: 'greatsword', mass: 29, handling: 4, coeff: 3.8, len: 110, color: '#514a72', accent: '#c56bff', source: 'monster', owner: 'chevalier_noir', desc: 'Lourde, sombre, exigeante.' });
  weapon({ id: 'sceptre', name: 'Sceptre des tempêtes', shape: 'staff', mass: 17, handling: 3, coeff: 2.9, len: 100, color: '#d6a8ff', accent: '#7fe7ff', ranged: { type: 'storm', cd: 0.8, dmg: 1.4, speed: 540 }, source: 'monster', owner: 'archimage', desc: 'Tire un projectile orageux qui éclate à l’impact.' });
  weapon({ id: 'propulsive', name: 'Épée propulsive', shape: 'rocketsword', mass: 27, handling: 3, coeff: 3.4, len: 122, color: '#dfe9ff', accent: '#ff9b63', source: 'special', special: 'propel', desc: 'TIR : propulsion dans la direction de la lame. Lancée, elle se propulse seule.' });

  // ---------- Lourdes [35 ; 75[ kg ----------
  weapon({ id: 'defenses', name: 'Défenses de fer', shape: 'tusks', mass: 44, handling: 4, coeff: 4.2, len: 60, color: '#d7dce8', accent: '#ffb85c', source: 'monster', owner: 'sanglier', desc: 'Deux crocs massifs faits pour charger.' });
  weapon({ id: 'marteau_terre', name: 'Marteau de terre', shape: 'hammer', mass: 58, handling: 4, coeff: 5.0, len: 112, color: '#b79b7a', accent: '#7fe7a1', source: 'monster', owner: 'golem', desc: 'Très lourd. Un coup au sol peut vous propulser.' });
  weapon({ id: 'hache_bete', name: 'Hache de la bête', shape: 'greataxe', mass: 64, handling: 4, coeff: 5.7, len: 124, color: '#e3d4c4', accent: '#ff6b6b', source: 'monster', owner: 'bete', desc: 'Une grande hache de guerre primitive.' });
  weapon({ id: 'lanceflammes', name: 'Lance-flammes draconique', shape: 'flamer', mass: 55, handling: 4, coeff: 5.2, len: 114, color: '#5b5560', accent: '#ff7a3d', ranged: { type: 'flame', cd: 0.07, dmg: 0.22, speed: 470 }, source: 'monster', owner: 'dragon_cendre', desc: 'TIR maintenu : court jet de flammes. Consomme peu, mais porte court.' });
  weapon({ id: 'massue', name: 'Massue de l’ogre', shape: 'club', mass: 72, handling: 4, coeff: 6.0, len: 128, color: '#8b6b4f', accent: '#b7b7c9', source: 'monster', owner: 'ogre', desc: 'Un tronc d’arme. La Force décide de tout.' });

  // ---------- Très lourdes ≥ 75 kg ----------
  weapon({ id: 'epee_royale', name: 'Épée royale', shape: 'greatsword', mass: 88, handling: 5, coeff: 8.4, len: 150, color: '#f7df9a', accent: '#9d7bff', source: 'monster', owner: 'roi', desc: 'Lame de colosse. Sa masse impose son rythme.' });
  weapon({ id: 'poing_basalte', name: 'Poing de basalte', shape: 'gauntlet', mass: 96, handling: 5, coeff: 7.8, len: 82, color: '#6b6578', accent: '#ff6a3d', source: 'monster', owner: 'golem_basalte', desc: 'Un gantelet de roche volcanique.' });
  weapon({ id: 'canon', name: 'Canon draconique', shape: 'cannon', mass: 120, handling: 5, coeff: 9.0, len: 120, color: '#55506b', accent: '#ffd166', ranged: { type: 'cannon', cd: 1.05, dmg: 2.8, speed: 780, recoil: 250 }, source: 'monster', owner: 'dragon_orage', desc: 'TIR : boulet lourd. Le recul repousse aussi le porteur.' });
  weapon({ id: 'hache_electrique', name: 'Hache de guerre électrique', shape: 'eaxe', mass: 84, handling: 5, coeff: 8.0, len: 136, color: '#cfd4ff', accent: '#75e8ff', source: 'special', special: 'eaxe', desc: 'Retour automatique, éclairs et boule électrique contrôlable. L’arme la plus rare.' });
  weapon({ id: 'marteau_titan', name: 'Marteau titanesque', shape: 'hammer', mass: 210, handling: 5, coeff: 11.2, len: 178, color: '#7c859c', accent: '#ff5f7a', source: 'monster', owner: 'titan', desc: 'Arme colossale. Presque personne ne peut la soulever.' });

  SF.WEAPONS = W;
  SF.WEAPONS_BY_ID = Object.fromEntries(W.map((w) => [w.id, w]));
  SF.UNARMED = { id: 'fists', name: 'Mains nues', shape: 'fist', mass: 1.6, handling: 1, coeff: 0.55, len: 22, color: '#ffffff', accent: '#ffd166', source: 'base', desc: 'Attaque de secours. Faible portée et faibles dégâts.' };
  SF.getWeapon = (id) => (id === 'fists' ? SF.UNARMED : SF.WEAPONS_BY_ID[id] || SF.UNARMED);
  SF.WEAPON_POOL_BY_WEIGHT = SF.WEIGHT_CLASSES.map((wc) => W.filter((w) => SF.weightClass(w.mass).id === wc.id));

  // ---------- Décor physique ----------
  SF.PROPS = {
    stone: { name: 'Pierre', mass: 5, r: 15, shape: 'stone', color: '#8d93ab', metal: false },
    crate: { name: 'Caisse', mass: 10, r: 19, shape: 'crate', color: '#9b6b45', metal: false },
    barrel: { name: 'Tonneau', mass: 16, r: 21, shape: 'barrel', color: '#7a5a3d', metal: false },
    boulder: { name: 'Rocher', mass: 42, r: 28, shape: 'stone', color: '#747b93', metal: false },
    metalcrate: { name: 'Caisse blindée', mass: 48, r: 25, shape: 'metal', color: '#69758f', metal: true },
    log: { name: 'Billot', mass: 30, r: 23, shape: 'log', color: '#816044', metal: false },
    anvil: { name: 'Enclume', mass: 78, r: 24, shape: 'anvil', color: '#505a72', metal: true },
  };

  // ---------- Ennemis : 20 types ----------
  // tier: normal / mini / boss ; aggro = agressivité de base (1 à 5)
  const E = [];
  function mob(o) { E.push(o); return o; }

  mob({ id: 'slime', name: 'Gluant', tier: 'normal', region: 0, weapon: 'dague', mass: 5, force: 10, speed: 88, hp: 46, aggro: 1, shape: 'slime', h: 48, r: 24, color: '#65e6b4', accent: '#c9ffe9', poise: 22, fly: false, moves: ['hop'], desc: 'Réactif : il n’attaque que si on le frappe en premier.' });
  mob({ id: 'gobelin', name: 'Gobelin pillard', tier: 'normal', region: 0, weapon: 'hachette', mass: 14, force: 15, speed: 112, hp: 68, aggro: 2, shape: 'gobelin', h: 66, r: 22, color: '#83d65f', accent: '#ffd166', poise: 34, fly: false, moves: ['slash', 'throwRock'], desc: 'Prudent : il peut fuir lorsqu’il est gravement affaibli.' });
  mob({ id: 'guepe', name: 'Guêpe de cendre', tier: 'normal', region: 1, weapon: 'dard', mass: 3, force: 8, speed: 170, hp: 44, aggro: 2, shape: 'guepe', h: 46, r: 22, color: '#ffd166', accent: '#2b2d42', poise: 20, fly: true, moves: ['dive'], desc: 'Rapide et aérienne. Un bon coup la fait chuter.' });
  mob({ id: 'squelette', name: 'Squelette gardien', tier: 'normal', region: 1, weapon: 'epee_rouillee', mass: 26, force: 20, speed: 104, hp: 84, aggro: 2, shape: 'squelette', h: 90, r: 26, color: '#e7e3d4', accent: '#9fb4ff', poise: 42, fly: false, moves: ['slash', 'slash'], desc: 'Combattant basique, prévisible mais solide.' });
  mob({ id: 'bandit', name: 'Bandit des ruines', tier: 'normal', region: 2, weapon: 'gourdin', mass: 38, force: 32, speed: 112, hp: 112, aggro: 3, shape: 'bandit', h: 94, r: 28, color: '#e0a96d', accent: '#ff5f7a', poise: 58, fly: false, moves: ['smash', 'throwRock'], desc: 'Agressif : il vient chercher le combat.' });
  mob({ id: 'mage', name: 'Mage noir', tier: 'normal', region: 3, weapon: 'baton', mass: 28, force: 26, speed: 96, hp: 98, aggro: 2, shape: 'mage', h: 98, r: 27, color: '#7262c9', accent: '#ffe66d', poise: 40, fly: false, moves: ['bolt', 'blink', 'slash'], desc: 'Prudent : il garde ses distances et fuit à terre.' });
  mob({ id: 'momie', name: 'Momie errante', tier: 'normal', region: 2, weapon: 'faux', mass: 48, force: 36, speed: 74, hp: 138, aggro: 1, shape: 'momie', h: 100, r: 29, color: '#e8dcc0', accent: '#b78b55', poise: 64, fly: false, moves: ['smash', 'slash'], desc: 'Lente et réactive. Sa faux a une longue allonge.' });
  mob({ id: 'chevalier', name: 'Chevalier déchu', tier: 'normal', region: 3, weapon: 'espadon', mass: 62, force: 46, speed: 118, hp: 152, aggro: 3, shape: 'chevalier', h: 108, r: 31, color: '#aab7d6', accent: '#6f8dff', poise: 82, fly: false, moves: ['slash', 'lunge'], desc: 'Agressif : enchaîne les frappes et les charges.' });
  mob({ id: 'sanglier', name: 'Sanglier de fer', tier: 'normal', region: 4, weapon: 'defenses', mass: 88, force: 58, speed: 142, hp: 172, aggro: 3, shape: 'sanglier', h: 82, r: 38, color: '#7b8194', accent: '#ffb85c', poise: 105, fly: false, moves: ['lunge', 'lunge'], desc: 'Charge droit devant. Sa masse le rend difficile à arrêter.' });
  mob({ id: 'golem', name: 'Golem d’argile', tier: 'normal', region: 4, weapon: 'marteau_terre', mass: 150, force: 76, speed: 62, hp: 215, aggro: 1, shape: 'golem', h: 118, r: 40, color: '#a98f70', accent: '#7fe7a1', poise: 140, fly: false, moves: ['slam', 'throwRock'], desc: 'Réactif et très lourd. Ses coups au sol secouent le décor.' });

  mob({ id: 'bete', name: 'Bête de guerre', tier: 'mini', region: 0, weapon: 'hache_bete', mass: 120, force: 74, speed: 150, hp: 245, aggro: 4, shape: 'bete', h: 102, r: 40, color: '#d9c4b0', accent: '#ff6b6b', poise: 145, fly: false, moves: ['leap', 'slash', 'lunge'], desc: 'Acharnée : elle poursuit sans relâche.' });
  mob({ id: 'sorciere', name: 'Sorcière des marais', tier: 'mini', region: 1, weapon: 'faucille', mass: 52, force: 44, speed: 102, hp: 232, aggro: 3, shape: 'sorciere', h: 104, r: 31, color: '#93c9a1', accent: '#b47bff', poise: 100, fly: false, moves: ['volleyPoison', 'blink', 'slash'], desc: 'Agressive à distance. Elle se téléporte quand on approche.' });
  mob({ id: 'chevalier_noir', name: 'Chevalier noir', tier: 'mini', region: 2, weapon: 'epee_noire', mass: 105, force: 86, speed: 142, hp: 320, aggro: 4, shape: 'chevalier_noir', h: 120, r: 35, color: '#5f5883', accent: '#d36bff', poise: 165, fly: false, moves: ['dashSlash', 'slash', 'lunge'], desc: 'Acharné : rapide, lourd, et il se relève vite.' });
  mob({ id: 'ogre', name: 'Ogre forgeur', tier: 'mini', region: 3, weapon: 'massue', mass: 185, force: 105, speed: 84, hp: 380, aggro: 4, shape: 'ogre', h: 136, r: 44, color: '#c98f63', accent: '#ffb347', poise: 195, fly: false, moves: ['slam', 'throwRock', 'smash'], desc: 'Acharné : chaque massue au sol envoie tout valser.' });
  mob({ id: 'golem_basalte', name: 'Golem de basalte', tier: 'mini', region: 4, weapon: 'poing_basalte', mass: 240, force: 125, speed: 80, hp: 470, aggro: 4, shape: 'golem_basalte', h: 142, r: 46, color: '#5e586e', accent: '#ff6a3d', poise: 235, fly: false, moves: ['slam', 'eruption', 'throwRock'], desc: 'Acharné : des éruptions au sol punissent l’immobilité.' });

  mob({ id: 'dragon_cendre', name: 'Dragon de cendre', tier: 'boss', region: 0, weapon: 'lanceflammes', mass: 190, force: 112, speed: 128, hp: 520, aggro: 3, shape: 'dragon_cendre', h: 176, r: 48, color: '#cc6a48', accent: '#ffb347', poise: 240, fly: true, hover: 46, moves: ['flame', 'swoop', 'volleyCinder'], enrage: true, desc: 'Boss majeur. Il devient plus agressif après un impact puissant ou sous 35 % de vie.' });
  mob({ id: 'archimage', name: 'Archimage déchu', tier: 'boss', region: 1, weapon: 'sceptre', mass: 84, force: 96, speed: 118, hp: 560, aggro: 3, shape: 'archimage', h: 128, r: 36, color: '#7b62e8', accent: '#7fe7ff', poise: 200, fly: true, hover: 26, moves: ['beam', 'orbs', 'blink'], enrage: true, desc: 'Boss majeur. Téléportations, rayon et orbes ; exploitez ses temps de récupération.' });
  mob({ id: 'roi', name: 'Roi colosse', tier: 'boss', region: 2, weapon: 'epee_royale', mass: 300, force: 155, speed: 112, hp: 690, aggro: 4, shape: 'roi', h: 152, r: 50, color: '#d9b45e', accent: '#9d7bff', poise: 320, fly: false, moves: ['cleave', 'stomp', 'lunge'], enrage: true, desc: 'Boss majeur. Sa taille et sa masse rendent les collisions directes risquées.' });
  mob({ id: 'dragon_orage', name: 'Dragon d’orage', tier: 'boss', region: 3, weapon: 'canon', mass: 420, force: 170, speed: 142, hp: 860, aggro: 4, shape: 'dragon_orage', h: 268, r: 62, color: '#4661bd', accent: '#ffe66d', poise: 390, fly: true, hover: 66, moves: ['cannon', 'lightning', 'swoop'], enrage: true, colossus: true, desc: 'Boss majeur gigantesque (envergure ~10× le héros). Sa masse réelle reste 420 kg, indépendante de sa taille visuelle.' });
  mob({ id: 'titan', name: 'Titan d’acier', tier: 'boss', region: 4, weapon: 'marteau_titan', mass: 720, force: 240, speed: 88, hp: 1120, aggro: 5, shape: 'titan', h: 184, r: 58, color: '#77809a', accent: '#ff5f7a', poise: 480, fly: false, moves: ['hammerSlam', 'shockwave', 'rockets'], enrage: true, desc: 'Boss final. Berserker : il privilégie l’attaque et néglige sa défense (+20 % de dégâts subis).' });

  SF.ENEMIES = E;
  SF.ENEMIES_BY_ID = Object.fromEntries(E.map((e) => [e.id, e]));

  // ---------- Capacités ennemies ----------
  // kind: melee | lunge | slam | proj | volley | flame | beam | strikes | blink | leap | waves
  SF.MOVES = {
    hop: { name: 'Bond', kind: 'leap', cd: 1.1, minRange: 0, maxRange: 210, windup: 0.32, active: 0.32, recover: 0.45, dmg: 9, kb: 150, leapVx: 250, leapVy: 390, shape: 'arc', r: 58 },
    slash: { name: 'Frappe', kind: 'melee', cd: 1.15, minRange: 0, maxRange: 122, windup: 0.34, recover: 0.42, dmg: 12, kb: 190, shape: 'arc', r: 112, arc: 1.5 },
    smash: { name: 'Écrasement', kind: 'melee', cd: 1.45, minRange: 0, maxRange: 136, windup: 0.5, recover: 0.6, dmg: 17, kb: 280, shape: 'arc', r: 128, arc: 1.7 },
    leap: { name: 'Bond féroce', kind: 'leap', cd: 1.5, minRange: 50, maxRange: 300, windup: 0.32, active: 0.38, recover: 0.5, dmg: 18, kb: 260, leapVx: 360, leapVy: 470, shape: 'arc', r: 74 },
    lunge: { name: 'Charge', kind: 'lunge', cd: 1.7, minRange: 70, maxRange: 360, windup: 0.48, active: 0.42, recover: 0.55, dmg: 19, kb: 300, speed: 500, shape: 'lane', r: 52 },
    dashSlash: { name: 'Tranchant noir', kind: 'lunge', cd: 1.25, minRange: 60, maxRange: 310, windup: 0.36, active: 0.3, recover: 0.36, dmg: 22, kb: 330, speed: 640, shape: 'lane', r: 58 },
    throwRock: { name: 'Jet de pierre', kind: 'proj', cd: 1.6, minRange: 120, maxRange: 520, windup: 0.5, recover: 0.5, dmg: 11, kb: 170, proj: { type: 'rock', speed: 430, gravity: 720, r: 13, color: '#9aa1b8' }, shape: 'aim' },
    bolt: { name: 'Trait noir', kind: 'proj', cd: 1.25, minRange: 110, maxRange: 540, windup: 0.46, recover: 0.44, dmg: 13, kb: 200, proj: { type: 'bolt', speed: 520, gravity: 0, r: 10, color: '#b58cff' }, shape: 'aim' },
    dive: { name: 'Piqûre', kind: 'lunge', cd: 1.2, minRange: 40, maxRange: 330, windup: 0.34, active: 0.3, recover: 0.46, dmg: 10, kb: 180, speed: 480, shape: 'lane', r: 46 },
    slam: { name: 'Coup au sol', kind: 'slam', cd: 2.0, minRange: 0, maxRange: 158, windup: 0.62, recover: 0.78, dmg: 21, kb: 350, shape: 'circle', r: 132, shockProps: true },
    throwBoulder: { name: 'Rocher', kind: 'proj', cd: 2.0, minRange: 150, maxRange: 580, windup: 0.62, recover: 0.65, dmg: 20, kb: 300, proj: { type: 'boulder', speed: 410, gravity: 820, r: 21, color: '#7d8299' }, shape: 'aim' },
    volleyPoison: { name: 'Orbe de poison', kind: 'volley', cd: 1.7, minRange: 110, maxRange: 560, windup: 0.55, recover: 0.62, dmg: 12, kb: 180, count: 3, spread: 0.24, proj: { type: 'poison', speed: 350, gravity: 260, r: 13, color: '#a6f06b' }, shape: 'aim' },
    eruption: { name: 'Éruption', kind: 'waves', cd: 2.3, minRange: 0, maxRange: 520, windup: 0.7, recover: 0.8, dmg: 20, kb: 280, waveSpeed: 340, waveLife: 1.25, r: 42, shape: 'none' },
    flame: { name: 'Souffle ardent', kind: 'flame', cd: 2.0, minRange: 65, maxRange: 248, windup: 0.55, active: 0.95, recover: 0.7, dmg: 6, tick: 0.22, kb: 120, range: 235, arc: 0.62, shape: 'cone' },
    swoop: { name: 'Piqué', kind: 'lunge', cd: 1.8, minRange: 80, maxRange: 440, windup: 0.48, active: 0.42, recover: 0.62, dmg: 24, kb: 360, speed: 690, shape: 'lane', r: 74 },
    volleyCinder: { name: 'Braisiers', kind: 'proj', cd: 1.8, minRange: 130, maxRange: 580, windup: 0.5, recover: 0.55, dmg: 15, kb: 230, proj: { type: 'ember', speed: 470, gravity: 160, r: 14, color: '#ff8a4c' }, shape: 'aim' },
    beam: { name: 'Rayon arcanique', kind: 'beam', cd: 2.4, minRange: 110, maxRange: 640, windup: 0.8, active: 0.22, recover: 0.8, dmg: 26, kb: 300, width: 30, shape: 'lane' },
    orbs: { name: 'Orbes chercheuses', kind: 'volley', cd: 1.9, minRange: 100, maxRange: 640, windup: 0.6, recover: 0.72, dmg: 14, kb: 210, count: 4, spread: 0.7, proj: { type: 'orb', speed: 250, gravity: 0, r: 14, color: '#8be8ff', homing: 1.6 }, shape: 'aim' },
    cleave: { name: 'Taillade royale', kind: 'melee', cd: 1.65, minRange: 0, maxRange: 190, windup: 0.55, recover: 0.65, dmg: 27, kb: 420, shape: 'arc', r: 182, arc: 1.9 },
    stomp: { name: 'Trépignement', kind: 'slam', cd: 2.2, minRange: 0, maxRange: 250, windup: 0.72, recover: 0.82, dmg: 29, kb: 470, shape: 'circle', r: 208, shockProps: true, waves: { count: 2, speed: 330, life: 1.05 } },
    cannon: { name: 'Canon draconique', kind: 'proj', cd: 1.75, minRange: 150, maxRange: 680, windup: 0.6, recover: 0.7, dmg: 25, kb: 390, proj: { type: 'cannon', speed: 590, gravity: 90, r: 20, color: '#ffe66d' }, shape: 'aim' },
    lightning: { name: 'Foudre', kind: 'strikes', cd: 2.1, minRange: 90, maxRange: 680, windup: 0.82, recover: 0.75, dmg: 27, kb: 310, count: 3, interval: 0.28, r: 62, shape: 'strike' },
    hammerSlam: { name: 'Marteau sismique', kind: 'slam', cd: 1.9, minRange: 0, maxRange: 220, windup: 0.68, recover: 0.8, dmg: 31, kb: 500, shape: 'circle', r: 176, shockProps: true, waves: { count: 2, speed: 380, life: 1.15 } },
    shockwave: { name: 'Double onde', kind: 'waves', cd: 2.1, minRange: 0, maxRange: 680, windup: 0.64, recover: 0.75, dmg: 24, kb: 380, waveSpeed: 410, waveLife: 1.2, r: 48, shape: 'none' },
    rockets: { name: 'Salve de roquettes', kind: 'volley', cd: 2.25, minRange: 90, maxRange: 680, windup: 0.68, recover: 0.8, dmg: 16, kb: 280, count: 5, spread: 0.85, proj: { type: 'rocket', speed: 300, gravity: 0, r: 12, color: '#ff8a6a', homing: 1.1 }, shape: 'aim' },
  };

  // ---------- Régions & 25 nœuds (20 monstres + 5 reliques) ----------
  SF.REGIONS = [
    {
      id: 'bois', name: 'Bois des Murmures', subtitle: 'Région I', theme: 'forest',
      lore: 'Une forêt brumeuse où les armes des vaincus reposent encore dans l’herbe.',
      nodes: [
        { type: 'fight', enemy: 'slime', name: 'Clairière humide' },
        { type: 'fight', enemy: 'gobelin', name: 'Camp des pillards' },
        { type: 'relic', weapon: 'katana', name: 'Sanctuaire de néon' },
        { type: 'fight', enemy: 'bete', name: 'Tanière de la Bête' },
        { type: 'fight', enemy: 'dragon_cendre', name: 'Pic du Dragon de cendre' },
      ],
    },
    {
      id: 'marais', name: 'Marais des Sortilèges', subtitle: 'Région II', theme: 'swamp',
      lore: 'Des eaux noires, des ruines englouties et une magie qui crépite dans l’air.',
      nodes: [
        { type: 'fight', enemy: 'guepe', name: 'Rivage des guêpes' },
        { type: 'fight', enemy: 'squelette', name: 'Catacombes noyées' },
        { type: 'relic', weapon: 'bat', name: 'Autel de la foudre' },
        { type: 'fight', enemy: 'sorciere', name: 'Cabane de la Sorcière' },
        { type: 'fight', enemy: 'archimage', name: 'Tour de l’Archimage' },
      ],
    },
    {
      id: 'ruines', name: 'Ruines de la Garde', subtitle: 'Région III', theme: 'ruins',
      lore: 'Les vestiges d’un royaume de géants. La poussière y garde les empreintes des colosses.',
      nodes: [
        { type: 'fight', enemy: 'bandit', name: 'Marché en ruine' },
        { type: 'fight', enemy: 'momie', name: 'Salle des sarcophages' },
        { type: 'relic', weapon: 'carte', name: 'Bibliothèque interdite' },
        { type: 'fight', enemy: 'chevalier_noir', name: 'Arène du Chevalier noir' },
        { type: 'fight', enemy: 'roi', name: 'Trône du Roi colosse' },
      ],
    },
    {
      id: 'forge', name: 'Forge écarlate', subtitle: 'Région IV', theme: 'forge',
      lore: 'Un volcan-machine où les armes les plus lourdes ont été forgées dans le feu.',
      nodes: [
        { type: 'fight', enemy: 'mage', name: 'Fonderie des mages' },
        { type: 'fight', enemy: 'chevalier', name: 'Pont des serments' },
        { type: 'relic', weapon: 'propulsive', name: 'Atelier des propulseurs' },
        { type: 'fight', enemy: 'ogre', name: 'Fourneau de l’Ogre' },
        { type: 'fight', enemy: 'dragon_orage', name: 'Cratère du Dragon d’orage' },
      ],
    },
    {
      id: 'citadelle', name: 'Citadelle de basalte', subtitle: 'Région V', theme: 'citadel',
      lore: 'La forteresse d’acier où veille le Titan. Au sommet attend la hache la plus rare.',
      nodes: [
        { type: 'fight', enemy: 'sanglier', name: 'Parc des Sangliers de fer' },
        { type: 'fight', enemy: 'golem', name: 'Fondations d’argile' },
        { type: 'relic', weapon: 'hache_electrique', name: 'Chambre du Tonnerre' },
        { type: 'fight', enemy: 'golem_basalte', name: 'Cœur de basalte' },
        { type: 'fight', enemy: 'titan', name: 'Sommet du Titan d’acier' },
      ],
    },
  ];
  SF.REGION_BY_ID = Object.fromEntries(SF.REGIONS.map((r, i) => [r.id, { ...r, index: i }]));
  SF.STAGES = [];
  SF.REGIONS.forEach((reg, ri) => {
    reg.nodes.forEach((n, ni) => {
      SF.STAGES.push({
        id: `r${ri + 1}n${ni + 1}`, region: ri, index: ni, regionId: reg.id, theme: reg.theme,
        title: n.name, type: n.type, enemy: n.enemy || null, relic: n.relic || null, weapon: n.weapon || null,
      });
    });
  });
  SF.STAGE_BY_ID = Object.fromEntries(SF.STAGES.map((s) => [s.id, s]));

  // Décor de chaque stage (positions en fraction de la largeur d’arène)
  const PROP_SETS = [
    [{ type: 'stone', x: 0.30 }, { type: 'crate', x: 0.44 }, { type: 'barrel', x: 0.62 }, { type: 'boulder', x: 0.82 }],
    [{ type: 'crate', x: 0.25 }, { type: 'stone', x: 0.38 }, { type: 'crate', x: 0.56 }, { type: 'barrel', x: 0.78 }],
    [{ type: 'stone', x: 0.30 }, { type: 'crate', x: 0.46 }, { type: 'metalcrate', x: 0.66 }, { type: 'anvil', x: 0.84 }],
    [{ type: 'stone', x: 0.22 }, { type: 'stone', x: 0.32 }, { type: 'boulder', x: 0.50 }, { type: 'log', x: 0.70 }, { type: 'crate', x: 0.86 }],
    [{ type: 'stone', x: 0.28 }, { type: 'metalcrate', x: 0.46 }, { type: 'anvil', x: 0.62 }, { type: 'boulder', x: 0.80 }],
  ];
  // enrichit les stages avec props et spécificités de relique
  SF.STAGES.forEach((s) => {
    const set = PROP_SETS[(s.region + s.index) % PROP_SETS.length];
    s.props = set.map((p) => ({ ...p }));
    s.relic = s.weapon;
    if (s.type === 'relic') s.props = [{ type: 'stone', x: 0.26 }, { type: 'metalcrate', x: 0.72 }, { type: 'crate', x: 0.86 }];
  });

  // Effets de la Carte joker
  SF.CARD_EFFECTS = [
    { id: 'fan', name: 'Triple éventail', chance: 22, color: '#ffd166' },
    { id: 'explosive', name: 'Explosion', chance: 18, color: '#ff7a4c' },
    { id: 'lightning', name: 'Éclair', chance: 17, color: '#8be8ff' },
    { id: 'boomerang', name: 'Boomerang', chance: 16, color: '#b8a1ff' },
    { id: 'ricochet', name: 'Ricochet', chance: 15, color: '#9bf07a' },
    { id: 'heal', name: 'Soin', chance: 12, color: '#ff9fca' },
  ];

  // Textes d’aide
  SF.TIER_LABEL = { normal: 'Monstre', mini: 'Mini-boss', boss: 'Boss majeur' };
  SF.AGGRO_DESC = {
    1: 'Réactif — n’attaque que s’il est frappé en premier.',
    2: 'Prudent — attaque librement, mais peut fuir s’il est gravement affaibli.',
    3: 'Agressif — attaque activement et ne fuit pas.',
    4: 'Acharné — poursuit sans relâche et se relève vite.',
    5: 'Berserker — privilégie l’attaque et néglige sa défense.',
  };
})();
