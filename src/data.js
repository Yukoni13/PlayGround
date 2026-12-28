// PHYSICIA — données de jeu (armes, monstres, zones, formules)
// Masses en kg. Bornes de catégories verrouillées ici :
// [0,5[ très légère · [5,15[ légère · [15,35[ moyenne · [35,75[ lourde · [75,+∞[ très lourde

export const TIER_BOUNDS = Object.freeze([0, 5, 15, 35, 75]);
export const TIERS = Object.freeze({
  very_light: { order: 0, label: 'Très légère', short: '< 5 kg', color: '#9be7ff' },
  light: { order: 1, label: 'Légère', short: '5 – <15 kg', color: '#8fe3b0' },
  medium: { order: 2, label: 'Moyenne', short: '15 – <35 kg', color: '#ffd479' },
  heavy: { order: 3, label: 'Lourde', short: '35 – <75 kg', color: '#ff9d6c' },
  very_heavy: { order: 4, label: 'Très lourde', short: '≥ 75 kg', color: '#ff6b7a' },
});
export const TIER_KEYS = ['very_light', 'light', 'medium', 'heavy', 'very_heavy'];

/** Un 5 kg exact est « légère », 15 « moyenne », 35 « lourde », 75 « très lourde ». */
export function weightTierOf(mass) {
  if (!(mass >= 0)) throw new Error('Masse invalide');
  if (mass < 5) return 'very_light';
  if (mass < 15) return 'light';
  if (mass < 35) return 'medium';
  if (mass < 75) return 'heavy';
  return 'very_heavy';
}

export const HANDLINGS = Object.freeze({
  very_easy: { order: 0, label: 'Très facile', liftBase: 2, liftFactor: 0.35, alpha: 1.35, omega: 1.46, desc: 'Dagues, petites lames, cartes' },
  easy: { order: 1, label: 'Facile', liftBase: 6, liftFactor: 0.55, alpha: 1.10, omega: 1.05, desc: 'Épées classiques, armes de jet légères' },
  medium: { order: 2, label: 'Moyenne', liftBase: 18, liftFactor: 0.75, alpha: 0.90, omega: 0.82, desc: 'Faux, espadons, armes d’hast' },
  hard: { order: 3, label: 'Difficile', liftBase: 48, liftFactor: 1.00, alpha: 0.72, omega: 0.63, desc: 'Gros marteaux, espadons massifs' },
  very_hard: { order: 4, label: 'Très difficile', liftBase: 110, liftFactor: 1.25, alpha: 0.58, omega: 0.48, desc: 'Épées géantes, dimensions extrêmes' },
});

export const WEAPON_COUNT = Object.freeze({ expected: 25, ordinary: 20, special: 5 });

export function liftRequirement(mass, handlingKey) {
  const h = HANDLINGS[handlingKey];
  return Math.round((h.liftBase + mass * h.liftFactor) * 10) / 10;
}
export function pushRequirement(w) { return Math.round(w.liftReq * 0.55 * 10) / 10; }
export function dragRequirement(w) { return Math.round(w.liftReq * 0.30 * 10) / 10; }

export const PROGRESSION = Object.freeze({
  force: { label: 'Force', start: 18, t1: 500, t2: 2000, e1: 4000, e2: 160000, color: '#ffb86b', icon: '⚡' },
  speed: { label: 'Vitesse', start: 200, t1: 300, t2: 1600, e1: 3600, e2: 200000, color: '#7be7ff', icon: '➤' },
  damage: { label: 'Dégâts', start: 25, t1: 1000, t2: 6300, e1: 5000, e2: 400000, color: '#ff7a8a', icon: '✦' },
});

/** Courbe de progression : palier 1 atteint à e1, palier 2 (extrême) quasi inaccessible, puis traîne linéaire sans plafond. */
export function statFromEffort(key, effort) {
  const p = PROGRESSION[key];
  const E = Math.max(0, effort || 0);
  if (E <= p.e1) {
    const k = 2.2;
    const u = E / p.e1;
    return p.start + (p.t1 - p.start) * (1 - Math.exp(-k * u)) / (1 - Math.exp(-k));
  }
  const d = E - p.e1;
  const base = p.t1 + (p.t2 - p.t1) * (1 - Math.exp(-d / p.e2));
  const tailStart = 9 * p.e2;
  const tail = d > tailStart ? (d - tailStart) / p.e2 * (p.t2 - p.t1) * 0.012 : 0;
  return base + tail;
}
export function effortForStat(key, value) {
  const p = PROGRESSION[key];
  let lo = 0, hi = 1e12;
  if (value <= p.start) return 0;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (statFromEffort(key, mid) < value) lo = mid; else hi = mid;
  }
  return lo;
}
export function maxHpFor(force, speed, damage) {
  return Math.round(80 + force * 1.6 + speed * 0.35 + damage * 0.5);
}
export function extremeTitle(key, value) {
  const p = PROGRESSION[key];
  if (value >= p.t2) return 'Palier absurde atteint — la physique vous craint';
  if (value >= p.t2 * 0.8) return 'Quasi-extrême : personne ne vous croira';
  if (value >= p.t1) return 'Au-delà du palier de ralentissement';
  return '';
}

export const HANDLING_ORDER = ['very_easy', 'easy', 'medium', 'hard', 'very_hard'];
export const RARITY = Object.freeze({
  normal: { label: 'Monstre', color: '#c9c2b6' },
  mini: { label: 'Mini-boss', color: '#ffc857' },
  boss: { label: 'Boss majeur', color: '#ff5d73' },
  special: { label: 'Arme spéciale', color: '#8fe7ff' },
});

// ─────────────────────────── ARMES (25) ───────────────────────────
// grip = fraction de la demi-longueur entre le centre et le point de prise (côté manche).
const RAW_WEAPONS = [
  // ── 20 armes de monstres ──
  { id: 'dague_obsidienne', name: 'Dague d’obsidienne', kind: 'dagger', mass: 0.8, handling: 'very_easy', length: 44, width: 9, grip: 0.45, coeff: 2.6,
    origin: 'rodeur_cendre', palette: ['#b79cff', '#3b2b63', '#e9dcff'], lore: 'Lame de verre volcanique. Légère, vicieuse, presque invisible dans la poussière.' },
  { id: 'lame_brume', name: 'Lame de brume', kind: 'dagger', mass: 2.6, handling: 'very_easy', length: 64, width: 10, grip: 0.50, coeff: 3.3,
    origin: 'coupe_gorge', palette: ['#c8f5ef', '#2e5a5c', '#f2fffd'], lore: 'Arme de départ des coupe-jarrets du port. Simple, rapide, honnête.' },
  { id: 'hachette_jet', name: 'Hachette de jet', kind: 'axe', mass: 4.4, handling: 'easy', length: 56, width: 15, grip: 0.55, coeff: 3.6,
    origin: 'lanceur_haches', palette: ['#e4c08c', '#5e4630', '#ffe5b8'], lore: 'Équilibrée pour le lancer, mais un manche solide fait aussi l’affaire.' },
  { id: 'epee_chasse', name: 'Épée de chasse', kind: 'sword', mass: 8.6, handling: 'easy', length: 82, width: 12, grip: 0.62, coeff: 4.2,
    origin: 'spadassin', palette: ['#dfe7ee', '#59636e', '#ffffff'], lore: 'L’acier classique du bastion. Rien d’extraordinaire, sauf la main qui la tient.' },
  { id: 'fleau_court', name: 'Fléau court', kind: 'flail', mass: 12.8, handling: 'easy', length: 74, width: 20, grip: 0.50, coeff: 4.7,
    origin: 'cogneur', palette: ['#d5d0c4', '#4d4a43', '#f5f0e4'], lore: 'La masse tourne au bout de sa chaîne : le mouvement ne s’arrête jamais net.' },
  { id: 'pistolet_silex', name: 'Pistolet à silex', kind: 'gun', mass: 6.4, handling: 'easy', length: 48, width: 16, grip: 0.35, coeff: 3.4,
    origin: 'arquebusier', palette: ['#c9a26b', '#3d3227', '#ffe2a8'], lore: 'Six coups avant de devoir recharger hors de l’arène. Se lance aussi, si l’ennemi est à terre.',
    ranged: { ammo: 6, cooldown: 0.55, projectileSpeed: 1250, projectileRadius: 6, projectileCoeff: 4.4, spread: 0.025, recoil: 150 } },
  { id: 'faux_os', name: 'Faux d’os', kind: 'scythe', mass: 19, handling: 'medium', length: 118, width: 11, grip: 0.30, coeff: 6.2,
    origin: 'faucheur_os', palette: ['#efe2c4', '#5a4a3a', '#fff8e8'], lore: 'La lame courbe fauche large ; le contrepoids en os rappelle son origine.' },
  { id: 'epieu_joute', name: 'Épieu de joute', kind: 'spear', mass: 18.2, handling: 'medium', length: 150, width: 10, grip: 0.35, coeff: 5.3,
    origin: 'lancier_joute', palette: ['#d9b77a', '#40382c', '#ffe8ba'], lore: 'Toute la puissance est au bout. L’inertie, elle, reste dans le manche.' },
  { id: 'canon_poing', name: 'Canon de poing', kind: 'cannon', mass: 29, handling: 'medium', length: 62, width: 22, grip: 0.38, coeff: 5.2,
    origin: 'canonnier', palette: ['#aeb6bd', '#2f3438', '#ffb15e'], lore: 'Trois gargousses, beaucoup de recul. Un projectile lourd qui traverse les caisses.',
    ranged: { ammo: 3, cooldown: 1.15, projectileSpeed: 950, projectileRadius: 12, projectileCoeff: 7.8, spread: 0.012, recoil: 460 } },
  { id: 'hache_bourreau', name: 'Hache de bourreau', kind: 'axe', mass: 32, handling: 'medium', length: 108, width: 28, grip: 0.50, coeff: 6.5,
    origin: 'bourreau', palette: ['#c7ccd2', '#3a3e44', '#ff7b7b'], lore: 'Le tranchant est large, l’élan long. Elle ne demande qu’un mouvement franc.' },
  { id: 'espadon_garde', name: 'Espadon de la garde', kind: 'greatsword', mass: 27, handling: 'medium', length: 126, width: 14, grip: 0.58, coeff: 6.0,
    origin: 'chevalier_garde', palette: ['#e3eaf1', '#4e5968', '#ffd479'], lore: 'L’épée d’apparat des gardes du bastion. Longue, un peu orgueilleuse.' },

  { id: 'marteau_breche', name: 'Marteau de brèche', kind: 'hammer', mass: 54, handling: 'hard', length: 122, width: 32, grip: 0.50, coeff: 8.2,
    origin: 'forgeron_abysses', palette: ['#a9afb8', '#2a2b30', '#ff8b4a'], lore: 'Conçu pour ouvrir les portes. Ou les armures. La tête pèse plus que le manche.' },
  { id: 'lance_flammes', name: 'Lance-flammes draconique', kind: 'flamethrower', mass: 46, handling: 'hard', length: 96, width: 24, grip: 0.35, coeff: 6.4,
    origin: 'jeune_dragon_cuivre', palette: ['#c5c9c2', '#3c3b35', '#ff9a3c'], lore: 'Arme intégrée d’un dragon. Détachable intacte à sa mort. Crache un cône de feu tant que le réservoir tient.',
    flame: { fuel: 100, drain: 26, regen: 16, range: 300, cone: 0.36, tick: 0.16, coeff: 2.2 } },
  { id: 'espadon_bastion', name: 'Espadon de bastion', kind: 'greatsword', mass: 64, handling: 'hard', length: 156, width: 21, grip: 0.58, coeff: 8.8,
    origin: 'brise_bouclier', palette: ['#d8e0e8', '#3e4955', '#8fe7ff'], lore: 'Une lame-rempart. Chaque coup se sent dans les deux bras, et dans le sol.' },
  { id: 'maillet_sismique', name: 'Maillet sismique', kind: 'hammer', mass: 72, handling: 'hard', length: 138, width: 36, grip: 0.50, coeff: 9.2,
    origin: 'colosse_basalte', palette: ['#9fa4a8', '#26292d', '#ffb347'], lore: 'La tête résonne longtemps après l’impact. Le sol s’en souvient aussi.' },
  { id: 'broie_les_os', name: 'Broie-les-os', kind: 'mace', mass: 88, handling: 'hard', length: 152, width: 40, grip: 0.50, coeff: 10.0,
    origin: 'behemoth_carrieres', palette: ['#b9b2a4', '#3a322b', '#ff6b5e'], lore: 'Un bloc de fer et de pierre au bout d’un manche. Même immobile, il impressionne.' },
  { id: 'pilier_titan', name: 'Pilier du titan', kind: 'pillar', mass: 160, handling: 'very_hard', length: 200, width: 52, grip: 0.45, coeff: 12.0,
    origin: 'titan_pierre', palette: ['#b3b8b1', '#30352f', '#e4c26e'], lore: 'Un fragment de colonne antique. Ce n’est plus vraiment une arme, c’est un décor qui vous suit.' },
  { id: 'espadon_cataclysmique', name: 'Espadon cataclysmique', kind: 'greatsword', mass: 240, handling: 'very_hard', length: 230, width: 32, grip: 0.58, coeff: 14.5,
    origin: 'chevalier_apocalypse', palette: ['#cfd5dc', '#24262b', '#ff4d5a'], lore: 'Forgée pour les fins du monde. Son propre poids est son premier ennemi.' },
  { id: 'faux_colossale', name: 'Faux colossale', kind: 'scythe', mass: 320, handling: 'very_hard', length: 250, width: 26, grip: 0.34, coeff: 15.5,
    origin: 'faucheuse_rois', palette: ['#e6dfcf', '#2e2a2d', '#c58bff'], lore: 'La lame décrit un arc plus grand que vous. Le contrepoids peut vous soulever du sol.' },
  { id: 'dent_dragon', name: 'Dent de dragon', kind: 'greatsword', mass: 460, handling: 'very_hard', length: 270, width: 38, grip: 0.56, coeff: 17.5,
    origin: 'dragon_souverain', palette: ['#efe6d2', '#3b2321', '#ff8a3c'], lore: 'Une défense du Dragon Souverain, montée sur une poignée d’obsidienne. La lever est déjà une victoire.' },

  // ── 5 armes spéciales ──
  { id: 'katana_neon', name: 'Katana néon', kind: 'katana', mass: 3.2, handling: 'very_easy', length: 98, width: 9, grip: 0.62, coeff: 4.6,
    origin: 'special', special: 'neon', specialName: 'Sillage néon', rarity: 'special', palette: ['#ff4fd8', '#26153f', '#6ff7ff'],
    lore: 'Éclat lumineux inspiré de Stickman Project. Tant que la lame bouge assez vite, vous aussi.',
    specialRule: '+25 % de Vitesse (déplacement et dash) lorsque la vitesse du bout de la lame dépasse 180 px/s pendant au moins 0,08 s. Le bonus persiste 0,35 s, ne touche ni la Vitesse max ni les sliders.' },
  { id: 'carte', name: 'Carte', kind: 'card', mass: 0.06, handling: 'very_easy', length: 30, width: 7, grip: 0.0, coeff: 5.0,
    origin: 'special', special: 'card', specialName: 'Coup de poker', rarity: 'special', metal: false, palette: ['#fff7e8', '#b3243b', '#2b2b38'],
    lore: 'Inspirée de Supreme Duelist Stickman. Lancer répétable à l’infini : une nouvelle carte se matérialise dans votre main 0,45 s après chaque lancer.',
    specialRule: 'Chaque lancer tire un effet aléatoire : Critique 25 % (×2), Perforant 25 % (×1,1 + recul ×1,6), Foudre 20 % (×1 + arc à 55 %), Explosif 15 % (×1 + explosion 60 %), Boomerang 15 % (×0,7 + retour).',
    cardEffects: [
      { id: 'crit', label: 'Critique', weight: 25, color: '#ffcf5a', mult: 2.0 },
      { id: 'pierce', label: 'Perforant', weight: 25, color: '#ff8c6b', mult: 1.1, kb: 1.6 },
      { id: 'bolt', label: 'Foudre', weight: 20, color: '#6fe7ff', mult: 1.0 },
      { id: 'blast', label: 'Explosif', weight: 15, color: '#ff9f43', mult: 1.0 },
      { id: 'boomerang', label: 'Boomerang', weight: 15, color: '#c8f28a', mult: 0.7, returns: true },
    ] },
  { id: 'batte_electrique', name: 'Batte électrique', kind: 'bat', mass: 7.4, handling: 'easy', length: 94, width: 20, grip: 0.42, coeff: 5.0,
    origin: 'special', special: 'bat', specialName: 'Décharge de contact', rarity: 'special', palette: ['#d9d4c4', '#3a2e21', '#ffe36b'],
    lore: 'Inspirée de Stickman Project. Une batte de baseball qui a mal tourné, ou très bien selon le camp.',
    specialRule: 'Chaque impact assez fort contre un ennemi ou un objet du décor déclenche une onde de choc électrique (rayon 120 px, 45 % des dégâts, recul). Rechargement 0,7 s ; les éclats ne se déclenchent pas en chaîne.' },
  { id: 'epee_propulsive', name: 'Épée propulsive', kind: 'propulsive', mass: 12.4, handling: 'easy', length: 106, width: 17, grip: 0.55, coeff: 5.3,
    origin: 'special', special: 'propulsive', specialName: 'Poussée autonome', rarity: 'special', palette: ['#d9e8ff', '#303c58', '#ffb85c'],
    lore: 'Inspirée de Supreme Duelist Stickman. La garde contient une tuyère : la lame tire vers son propre fil.',
    specialRule: 'Maintenir Tir/Action principale : l’épée se propulse dans la direction où elle pointe (accélération 1150 × qualité de prise). La chaleur monte de 26/s ; à 100, surchauffe 1,2 s. Refroidissement 20/s. Aucune poussée si l’épée est lâchée.' },
  { id: 'hache_guerre_electrique', name: 'Hache de guerre électrique', kind: 'thunderaxe', mass: 68, handling: 'very_hard', length: 142, width: 38, grip: 0.50, coeff: 9.4,
    origin: 'special', special: 'axe', specialName: 'Foudre de guerre', rarity: 'special', palette: ['#c6d2db', '#242a31', '#65e7ff'],
    lore: 'L’arme la plus rare de Physicia. On raconte qu’elle précède le tonnerre dont elle est faite.',
    specialRule: 'A — Retour automatique : lancée, elle revient vers votre main après 0,45 s ou dès le premier impact (sans enchantement). B — Éclairs : un appui court foudroie jusqu’à 3 ennemis (recharge 0,7 s). C — Boule : maintenir charge une boule (jusqu’à 1,2 s), orientable indépendamment, relâcher la lance (explosion selon la charge).' },
];

export const WEAPONS = RAW_WEAPONS.map((w) => {
  const h = HANDLINGS[w.handling];
  const liftReq = liftRequirement(w.mass, w.handling);
  return Object.freeze({
    ...w, tier: weightTierOf(w.mass), tierLabel: TIERS[weightTierOf(w.mass)].label,
    handlingLabel: h.label, liftReq, pushReq: Math.round(liftReq * 0.55 * 10) / 10, dragReq: Math.round(liftReq * 0.30 * 10) / 10,
    inertia: w.mass * (w.length * w.length + w.width * w.width) / 12, gripOffset: -w.length * 0.5 * w.grip,
    ordinary: w.origin !== 'special', ammoMax: w.ranged ? w.ranged.ammo : (w.flame ? w.flame.fuel : 0), metal: w.metal !== false,
  });
});
export const WEAPON_BY_ID = Object.freeze(Object.fromEntries(WEAPONS.map((w) => [w.id, w])));

// ─────────────────────────── MONSTRES (20) ───────────────────────────
// Stats 100 % indépendantes : aucune mise à l'échelle automatique sur le joueur.
const RAW_MONSTERS = [
  // 10 monstres normaux
  { id: 'rodeur_cendre', name: 'Rôdeur cendré', title: 'Éclaireur des carrières', zone: 'cendres', kind: 'normal', archetype: 'melee', weaponId: 'dague_obsidienne',
    hp: 110, mass: 68, force: 16, speed: 176, aggression: 2, size: 1.0, radius: 19, legs: 36, combo: 1, attackCooldown: 1.15, palette: ['#d8c9b2', '#8e7a64', '#ffb45c'],
    lore: 'Il attaque dès qu’il se croit le plus fort, puis recule dès qu’il saigne. Lisible, idéal pour apprendre l’inertie.' },
  { id: 'lanceur_haches', name: 'Lanceur de haches', title: 'Braconnier des galeries', zone: 'cendres', kind: 'normal', archetype: 'skirmisher', weaponId: 'hachette_jet',
    hp: 128, mass: 74, force: 24, speed: 166, aggression: 2, size: 1.02, radius: 19, legs: 36, combo: 2, attackCooldown: 1.25, palette: ['#cfc3a8', '#7e6a51', '#ffd07a'],
    lore: 'Il garde sa hachette pour le corps à corps et vous jette des pierres arrachées au sol. Les pierres, ça se renvoie.' },
  { id: 'spadassin_garde', name: 'Spadassin de la garde', title: 'Lame assermentée', zone: 'bastion', kind: 'normal', archetype: 'melee', weaponId: 'epee_chasse',
    hp: 220, mass: 78, force: 36, speed: 218, aggression: 3, size: 1.04, radius: 19, legs: 37, combo: 2, attackCooldown: 0.95, palette: ['#cfd9e2', '#506174', '#7be7ff'],
    lore: 'Deux tailles, puis une ouverture. Son épée de chasse est rapide, mais elle le dépasse quand il rate.' },
  { id: 'arquebusier', name: 'Arquebusier', title: 'Poudre et prières', zone: 'bastion', kind: 'normal', archetype: 'gunner', weaponId: 'pistolet_silex',
    hp: 190, mass: 72, force: 28, speed: 156, aggression: 2, size: 1.0, radius: 19, legs: 36, attackCooldown: 1.45, rangedRange: 760, preferredRange: 440, palette: ['#c8d3dd', '#46566a', '#ffcf6b'],
    lore: 'Six balles, beaucoup de confiance. Le recul du pistolet le fait reculer : approchez pendant qu’il recharge.' },
  { id: 'coupe_gorge', name: 'Coupe-gorge', title: 'Ombre des quais', zone: 'forge', kind: 'normal', archetype: 'melee', weaponId: 'lame_brume',
    hp: 320, mass: 76, force: 46, speed: 262, aggression: 3, size: 1.02, radius: 19, legs: 36, combo: 3, attackCooldown: 0.72, palette: ['#bfe8e3', '#3e686a', '#b9fbff'],
    lore: 'Trois estocs rapides. La lame de brume ne pèse presque rien : c’est votre position qui décide.' },
  { id: 'cogneur_quais', name: 'Cogneur des quais', title: 'Bras de fer', zone: 'forge', kind: 'normal', archetype: 'melee', weaponId: 'fleau_court',
    hp: 430, mass: 98, force: 64, speed: 172, aggression: 3, size: 1.18, radius: 23, legs: 41, combo: 2, attackCooldown: 1.15, palette: ['#d8cbb6', '#5c5145', '#ff9a4a'],
    lore: 'Son fléau court tourne au bout d’une chaîne. Frapper le fléau au sol peut le déséquilibrer.' },
  { id: 'faucheur_os', name: 'Faucheur d’os', title: 'Jardinier du nid', zone: 'nid', kind: 'normal', archetype: 'melee', weaponId: 'faux_os',
    hp: 680, mass: 88, force: 82, speed: 208, aggression: 3, size: 1.1, radius: 21, legs: 38, combo: 2, attackCooldown: 1.1, palette: ['#efe1c2', '#66513c', '#ffd38a'],
    lore: 'Sa faux d’os fauche large et bas. Sa garde est lente à se refermer : sautez ou dashierez dans le dos.' },
  { id: 'lancier_joute', name: 'Lancier de joute', title: 'Premier rang du colisée', zone: 'colisee', kind: 'normal', archetype: 'melee', weaponId: 'epieu_joute',
    hp: 520, mass: 90, force: 74, speed: 214, aggression: 3, size: 1.06, radius: 20, legs: 37, combo: 2, attackCooldown: 0.95, palette: ['#e4d3ae', '#6b583e', '#ffd479'],
    lore: 'L’épieu est long : il pique de loin, mais un dash dans le manche annule toute sa portée.' },
  { id: 'canonnier', name: 'Canonnier', title: 'Fidèle du Souverain', zone: 'nid', kind: 'normal', archetype: 'gunner', weaponId: 'canon_poing',
    hp: 640, mass: 112, force: 68, speed: 142, aggression: 2, size: 1.14, radius: 22, legs: 39, attackCooldown: 1.85, rangedRange: 820, preferredRange: 500, palette: ['#c9d2d8', '#374048', '#ff8f4a'],
    lore: 'Trois boulets, un recul monstrueux. Le boulet ricoche sur le sol et peut être renvoyé d’un coup d’arme.' },
  { id: 'bourreau', name: 'Bourreau', title: 'Exécuteur du colisée', zone: 'colisee', kind: 'normal', archetype: 'melee', weaponId: 'hache_bourreau',
    hp: 720, mass: 118, force: 96, speed: 176, aggression: 4, size: 1.2, radius: 24, legs: 42, combo: 2, attackCooldown: 1.05, palette: ['#d6cfc4', '#4a3e3a', '#ff6b6b'],
    lore: 'La hache de bourreau demande de l’élan. Laissez-le frapper le vide, puis punissez sa récupération.' },

  // 5 mini-boss
  { id: 'colosse_basalte', name: 'Colosse de basalte', title: 'Mini-boss — Gardien des carrières', zone: 'cendres', kind: 'mini', archetype: 'brute', weaponId: 'maillet_sismique',
    hp: 620, mass: 430, force: 132, speed: 112, aggression: 3, size: 1.85, radius: 38, legs: 60, combo: 1, attackCooldown: 1.45, slam: true, palette: ['#a9a59c', '#3c3a37', '#ffae54'],
    lore: 'Lent, énorme, prévisible. Son maillet sismique pulvérise le sol : le faire taper une caisse ou un baril est rarement une bonne idée pour lui.' },
  { id: 'chevalier_garde', name: 'Chevalier de la garde', title: 'Mini-boss — Capitaine du bastion', zone: 'bastion', kind: 'mini', archetype: 'melee', weaponId: 'espadon_garde',
    hp: 820, mass: 160, force: 100, speed: 198, aggression: 3, size: 1.34, radius: 28, legs: 46, combo: 3, attackCooldown: 0.86, palette: ['#d7e0e7', '#46566a', '#7be7ff'],
    lore: 'Trois tailles de l’espadon de la garde, puis une pause nette. C’est le premier vrai examen de maîtrise.' },
  { id: 'forgeron_abysses', name: 'Forgeron des abysses', title: 'Mini-boss — Marteau et colère', zone: 'forge', kind: 'mini', archetype: 'brute', weaponId: 'marteau_breche',
    hp: 1200, mass: 235, force: 156, speed: 158, aggression: 4, size: 1.56, radius: 33, legs: 52, combo: 2, attackCooldown: 1.12, slam: true, palette: ['#d2b9a4', '#4a322b', '#ff7e3e'],
    lore: 'Il manie le marteau de brèche comme un marteau de forge. Chaque impact au sol soulève des étincelles — et parfois un baril.' },
  { id: 'brise_bouclier', name: 'Brise-bouclier', title: 'Mini-boss — Mur d’acier', zone: 'colisee', kind: 'mini', archetype: 'brute', weaponId: 'espadon_bastion',
    hp: 1600, mass: 265, force: 226, speed: 172, aggression: 4, size: 1.66, radius: 35, legs: 55, combo: 2, attackCooldown: 1.12, slam: true, palette: ['#cfd9e1', '#3f4d59', '#ffd479'],
    lore: 'Une garde de fer et un espadon-rempart. Ses coups labourent le sol ; ses récupérations sont longues si vous savez les attendre.' },
  { id: 'jeune_dragon_cuivre', name: 'Jeune dragon de cuivre', title: 'Mini-boss — Premier feu', zone: 'nid', kind: 'mini', archetype: 'dragon', weaponId: 'lance_flammes',
    hp: 1850, mass: 390, force: 232, speed: 178, aggression: 4, size: 4.2, radius: 44, legs: 64, combo: 1, attackCooldown: 1.35, dragon: true, breath: true, palette: ['#b97745', '#3d241b', '#ffb347'],
    integrated: [{ weaponId: 'lance_flammes', mode: 'flame', attached: 'mouth' }],
    lore: 'Dragon à l’échelle ×4,2. Sa masse (390 kg) est volontairement déconnectée de sa taille. Son lance-flammes draconique est greffé à sa gueule : il tombe intact à sa mort.' },

  // 5 boss majeurs
  { id: 'behemoth_carrieres', name: 'Béhémoth des carrières', title: 'Boss majeur — La montagne qui marche', zone: 'cendres', kind: 'boss', archetype: 'brute', weaponId: 'broie_les_os',
    hp: 1350, mass: 690, force: 216, speed: 126, aggression: 3, size: 2.05, radius: 46, legs: 66, combo: 2, attackCooldown: 1.26, slam: true, palette: ['#b8ad9c', '#3a332d', '#ff7b54'],
    lore: 'Sa masse est réelle : 690 kg. Le Broie-les-os est lent, mais un seul coup au sol suffit à retourner une arène. Les barils sont vos meilleurs alliés.' },
  { id: 'chevalier_apocalypse', name: 'Chevalier de l’apocalypse', title: 'Boss majeur — L’acier sans pitié', zone: 'bastion', kind: 'boss', archetype: 'duelist', weaponId: 'espadon_cataclysmique',
    hp: 2200, mass: 285, force: 430, speed: 202, aggression: 4, size: 1.86, radius: 38, legs: 58, combo: 3, attackCooldown: 0.93, slam: true, palette: ['#c8d0d8', '#262a31', '#ff4d5a'],
    lore: 'L’Espadon cataclysmique pèse 240 kg. Il punit chaque récupération, chaque saut mal placé, chaque seconde d’hésitation. Il ne ramasse jamais une arme au sol.' },
  { id: 'faucheuse_rois', name: 'Faucheuse des rois', title: 'Boss majeur — Celle qui compte les règnes', zone: 'forge', kind: 'boss', archetype: 'reaper', weaponId: 'faux_colossale',
    hp: 2700, mass: 245, force: 530, speed: 188, aggression: 4, size: 1.88, radius: 38, legs: 58, combo: 3, attackCooldown: 1.02, slam: true, palette: ['#ddd4c5', '#2c282c', '#c58bff'],
    lore: 'La Faux colossale (320 kg) trace des arcs immenses. La lame rebondit parfois au sol : même elle doit composer avec son propre poids.' },
  { id: 'titan_pierre', name: 'Titan de pierre', title: 'Boss majeur — Le colisée debout', zone: 'colisee', kind: 'boss', archetype: 'brute', weaponId: 'pilier_titan',
    hp: 3300, mass: 820, force: 368, speed: 118, aggression: 3, size: 2.35, radius: 52, legs: 74, combo: 2, attackCooldown: 1.42, slam: true, palette: ['#aab0a8', '#2f342f', '#e4c26e'],
    lore: 'Le Pilier du titan (160 kg) n’est pas une arme : c’est un morceau d’architecture. Le titan lui-même pèse 820 kg, et il ne se met jamais en colère plus vite qu’il ne marche.' },
  { id: 'dragon_souverain', name: 'Dragon Souverain', title: 'Boss majeur — Échelle ×9,5, masse 950 kg', zone: 'nid', kind: 'boss', archetype: 'dragon', weaponId: 'dent_dragon',
    hp: 4600, mass: 950, force: 735, speed: 172, aggression: 5, size: 9.5, radius: 70, legs: 112, combo: 2, attackCooldown: 1.32, dragon: true, breath: true, palette: ['#b23b31', '#2a1514', '#ffb347'],
    integrated: [{ weaponId: 'pistolet_silex', mode: 'gun', attached: 'claw' }, { weaponId: 'lance_flammes', mode: 'flame', attached: 'mouth' }],
    lore: 'Sa silhouette fait environ dix fois la vôtre, mais sa masse réelle reste 950 kg : rien à voir avec son volume apparent. La Dent de dragon (460 kg), le pistolet et le lance-flammes intégrés tombent intacts à sa mort — si votre Force permet de les soulever.' },
];

export const MONSTERS = RAW_MONSTERS.map((m) => Object.freeze({
  ...m, kindLabel: m.kind === 'boss' ? 'Boss majeur' : m.kind === 'mini' ? 'Mini-boss' : 'Monstre normal',
  weapon: WEAPON_BY_ID[m.weaponId], integrated: (m.integrated || []).map((i) => Object.freeze({ ...i, weapon: WEAPON_BY_ID[i.weaponId] })),
  threat: Math.round((m.hp * 0.055 + m.mass * 0.035 + m.force * 0.45 + m.speed * 0.15 + m.aggression * 7) * 10) / 10,
}));
export const MONSTER_BY_ID = Object.freeze(Object.fromEntries(MONSTERS.map((m) => [m.id, m])));

// ─────────────────────────── PROPS DU DÉCOR ───────────────────────────
// liftReq / pushReq / dragReq sont distincts : on peut pousser ou traîner sans soulever.
export const PROP_DEFS = Object.freeze({
  small_rock: { id: 'small_rock', name: 'Pierre', shape: 'circle', r: 12, mass: 6, liftReq: 5, pushReq: 2.5, dragReq: 1.5, coeff: 2.6, restitution: 0.18, friction: 0.62, hp: 70, breakable: false, color: '#9b9488', coeffLabel: '2,6' },
  rock: { id: 'rock', name: 'Rocher', shape: 'circle', r: 24, mass: 26, liftReq: 16, pushReq: 8, dragReq: 4.5, coeff: 3.6, restitution: 0.14, friction: 0.68, hp: 170, breakable: false, color: '#8f887c', coeffLabel: '3,6' },
  crate: { id: 'crate', name: 'Caisse', shape: 'box', hw: 23, hh: 23, mass: 18, liftReq: 11, pushReq: 5.5, dragReq: 3, coeff: 2.8, restitution: 0.10, friction: 0.62, hp: 46, breakable: true, material: 'wood', color: '#b98a54', coeffLabel: '2,8' },
  heavy_crate: { id: 'heavy_crate', name: 'Caisse cloutée', shape: 'box', hw: 31, hh: 31, mass: 58, liftReq: 34, pushReq: 17, dragReq: 9.5, coeff: 4.2, restitution: 0.08, friction: 0.68, hp: 92, breakable: true, material: 'wood', color: '#a67846', coeffLabel: '4,2' },
  cabinet: { id: 'cabinet', name: 'Armoire', shape: 'box', hw: 33, hh: 54, mass: 72, liftReq: 44, pushReq: 22, dragReq: 12, coeff: 4.0, restitution: 0.06, friction: 0.66, hp: 105, breakable: true, material: 'wood', color: '#7e5b3e', coeffLabel: '4,0' },
  anvil: { id: 'anvil', name: 'Enclume', shape: 'box', hw: 25, hh: 14, mass: 110, liftReq: 62, pushReq: 31, dragReq: 17, coeff: 6.5, restitution: 0.05, friction: 0.72, hp: 260, breakable: false, material: 'iron', color: '#737b84', coeffLabel: '6,5' },
  block: { id: 'block', name: 'Bloc de pierre', shape: 'box', hw: 29, hh: 46, mass: 190, liftReq: 104, pushReq: 52, dragReq: 28, coeff: 5.5, restitution: 0.04, friction: 0.75, hp: 320, breakable: false, material: 'stone', color: '#868b89', coeffLabel: '5,5' },
  barrel: { id: 'barrel', name: 'Baril de poudre', shape: 'box', hw: 21, hh: 27, mass: 32, liftReq: 20, pushReq: 10, dragReq: 5.5, coeff: 2.4, restitution: 0.12, friction: 0.62, hp: 24, breakable: true, explosive: true, material: 'wood', color: '#a53f32', coeffLabel: '2,4' },
});
export const PROP_KEYS = Object.keys(PROP_DEFS);

export const BONUS_DEFS = Object.freeze({
  electric: { id: 'electric', name: 'Surcharge électrique', short: 'Électrique', color: '#6fe7ff', duration: 14,
    effects: 'Vitesse ×1,18 · Dégâts ×0,85', desc: 'Vos réflexes s’accélèrent, vos coups pèsent un peu moins.' },
  fire: { id: 'fire', name: 'Fièvre ardente', short: 'Feu', color: '#ff8a3c', duration: 14,
    effects: 'Dégâts ×1,25 · Vitesse ×0,85', desc: 'Chaque impact brûle davantage. Vos jambes, elles, chauffent moins vite.' },
  force: { id: 'force', name: 'Bénédiction de puissance', short: 'Force', color: '#ffd05a', duration: 14,
    effects: 'Force ×1,25 · impacts, lancers et poussées ×1,20 · Vitesse ×0,88', desc: 'Vous soulevez plus lourd, lancez plus fort, projetez plus loin — au prix de la vivacité.' },
});
export const BONUS_KEYS = ['electric', 'fire', 'force'];

export const ENCHANT_DEFS = Object.freeze({
  boomerang: { id: 'boomerang', name: 'Boomerang', color: '#c8f28a',
    desc: 'Une arme lancée revient vers votre main après 0,55 s ou dès son premier impact. Attrapée si la Force suffit et si la main est libre.',
    incompatible: { carte: 'La Carte tire déjà « Boomerang » au hasard.', hache_guerre_electrique: 'La Hache électrique possède déjà le retour automatique (A).' } },
  acceleration: { id: 'acceleration', name: 'Accélération', color: '#7be7ff',
    desc: 'La vitesse angulaire de maniement contrôlée est multipliée par 1,25 et la vitesse de lancer par 1,15. La poussée de l’Épée propulsive n’est pas augmentée (pas de double propulsion).',
    incompatible: { carte: 'La Carte n’accepte aucun enchantement.' } },
  electricite: { id: 'electricite', name: 'Électricité', color: '#ffe36b',
    desc: 'Chaque impact infligé à un ennemi projette un arc vers un autre ennemi dans 130 px (35 % des dégâts, recharge 0,8 s).',
    incompatible: { batte_electrique: 'La Batte électrique déclenche déjà sa propre onde de choc.', hache_guerre_electrique: 'La Hache électrique lance déjà ses propres éclairs.', carte: 'La Carte n’accepte aucun enchantement.' } },
  magnetisme: { id: 'magnetisme', name: 'Magnétisme', color: '#c7a8ff',
    desc: 'Tant que l’arme est tenue et la main libre, les armes métalliques et enclumes non portées dans un rayon de 180 px sont attirées vers votre main (à condition de pouvoir les soulever).',
    incompatible: { epee_propulsive: 'La propulsion autonome de l’Épée propulsive entre en conflit avec le champ magnétique.', hache_guerre_electrique: 'La Hache électrique revient déjà d’elle-même.', carte: 'La Carte n’accepte aucun enchantement.' } },
  impact: { id: 'impact', name: 'Onde de choc', color: '#ff9d6c',
    desc: 'Un impact à plus de 350 px/s libère une onde de choc : 35 % des dégâts dans un rayon de 70 px et recul supplémentaire (recharge 0,6 s).',
    incompatible: { carte: 'La Carte n’accepte aucun enchantement.' } },
});
export const ENCHANT_KEYS = ['boomerang', 'acceleration', 'electricite', 'magnetisme', 'impact'];
export function enchantCompatible(weapon, enchantId) {
  const def = ENCHANT_DEFS[enchantId];
  if (!def) return true;
  return !(def.incompatible && def.incompatible[weapon.id]);
}

// ─────────────────────────── ZONES & PARCOURS ───────────────────────────
export const ZONES = Object.freeze([
  { id: 'cendres', index: 0, name: 'Carrières de cendre', tag: 'Chapitre I', desc: 'La poussière colle aux poumons. Les caisses roulent, les barils n’attendent que l’étincelle.',
    accent: '#ffb454', accent2: '#ff6b4a', sky: ['#171310', '#3a241a', '#8a4926'], sun: '#ffd08a', ground: ['#2b1d17', '#120d0b'], theme: 'quarry', weather: 'embers',
    arenaWidth: 2320, specialId: 'katana_neon', enchantId: 'boomerang',
    props: [ { type: 'small_rock', x: -700 }, { type: 'rock', x: -560 }, { type: 'crate', x: 690 }, { type: 'crate', x: 742 }, { type: 'barrel', x: 860 }, { type: 'heavy_crate', x: 990 }, { type: 'rock', x: 1100, y: 0 }, { type: 'crate', x: -890, stack: 1 }, { type: 'barrel', x: -990 } ],
    bonuses: [ { type: 'force', x: 620 }, { type: 'electric', x: -120, y: 0, alt: 0 } ], pedestalX: -150, portalX: -60,
    encounters: ['rodeur_cendre', 'lanceur_haches', 'colosse_basalte', 'behemoth_carrieres'] },
  { id: 'bastion', index: 1, name: 'Le Bastion oublié', tag: 'Chapitre II', desc: 'Des remparts sans roi, des couloirs sans fin. L’acier y chante faux.',
    accent: '#6fe1e8', accent2: '#4ca7c9', sky: ['#0b1418', '#17303a', '#315a66'], sun: '#d6fbff', ground: ['#16262c', '#0a1114'], theme: 'bastion', weather: 'dust',
    arenaWidth: 2440, specialId: 'carte', enchantId: 'acceleration',
    props: [ { type: 'crate', x: -760 }, { type: 'barrel', x: -650 }, { type: 'cabinet', x: -920 }, { type: 'crate', x: 720 }, { type: 'heavy_crate', x: 830 }, { type: 'barrel', x: 950 }, { type: 'rock', x: 1080 }, { type: 'crate', x: 600 }, { type: 'barrel', x: 1140 } ],
    bonuses: [ { type: 'electric', x: 760 }, { type: 'fire', x: -100, alt: 0 } ], pedestalX: -180, portalX: -70,
    encounters: ['spadassin_garde', 'arquebusier', 'chevalier_garde', 'chevalier_apocalypse'] },
  { id: 'forge', index: 2, name: 'La Forge des abysses', tag: 'Chapitre III', desc: 'La chaleur déforme les silhouettes. Ici, tout ce qui tombe finit par rougir.',
    accent: '#ff8148', accent2: '#ff4d3a', sky: ['#160b0a', '#351511', '#7b2b1c'], sun: '#ffb36b', ground: ['#2b1511', '#120807'], theme: 'forge', weather: 'embers',
    arenaWidth: 2540, specialId: 'batte_electrique', enchantId: 'electricite',
    props: [ { type: 'anvil', x: -840 }, { type: 'anvil', x: -770 }, { type: 'barrel', x: -680 }, { type: 'heavy_crate', x: -950 }, { type: 'crate', x: 700 }, { type: 'anvil', x: 800 }, { type: 'barrel', x: 900 }, { type: 'barrel', x: 960 }, { type: 'cabinet', x: 1080 }, { type: 'rock', x: -600 }, { type: 'heavy_crate', x: 1130 } ],
    bonuses: [ { type: 'fire', x: 640 }, { type: 'force', x: -110, alt: 0 } ], pedestalX: -190, portalX: -70,
    encounters: ['coupe_gorge', 'cogneur_quais', 'forgeron_abysses', 'faucheuse_rois'] },
  { id: 'colisee', index: 3, name: 'Le Colisée des rois', tag: 'Chapitre IV', desc: 'Le sable a mémoire. Chaque roi vaincu y a laissé un pilier, une arme, une dent.',
    accent: '#ffd479', accent2: '#c99b52', sky: ['#15101f', '#33233f', '#6b3a5a'], sun: '#ffe1a6', ground: ['#302428', '#150f11'], theme: 'colisee', weather: 'sand',
    arenaWidth: 2660, specialId: 'epee_propulsive', enchantId: 'magnetisme',
    props: [ { type: 'block', x: -980 }, { type: 'block', x: -860 }, { type: 'crate', x: -760 }, { type: 'small_rock', x: -690 }, { type: 'barrel', x: -600 }, { type: 'cabinet', x: 720 }, { type: 'block', x: 860 }, { type: 'heavy_crate', x: 990 }, { type: 'barrel', x: 1080 }, { type: 'barrel', x: 1140 }, { type: 'crate', x: 1230 }, { type: 'anvil', x: -1050 } ],
    bonuses: [ { type: 'force', x: 780 }, { type: 'fire', x: -90, alt: 0 } ], pedestalX: -200, portalX: -80,
    encounters: ['lancier_joute', 'bourreau', 'brise_bouclier', 'titan_pierre'] },
  { id: 'nid', index: 4, name: 'Le Nid du Dragon Souverain', tag: 'Chapitre V', desc: 'Des montagnes d’écailles et d’os. La silhouette qui monte à l’horizon fait dix fois la vôtre.',
    accent: '#ff6a5a', accent2: '#ffb347', sky: ['#0d0a12', '#2a1520', '#752a2a'], sun: '#ff9a5a', ground: ['#251518', '#0f080a'], theme: 'nid', weather: 'embers',
    arenaWidth: 2900, specialId: 'hache_guerre_electrique', enchantId: 'impact',
    props: [ { type: 'rock', x: -980 }, { type: 'block', x: -860 }, { type: 'small_rock', x: -770 }, { type: 'barrel', x: -660 }, { type: 'barrel', x: -600 }, { type: 'heavy_crate', x: 700 }, { type: 'crate', x: 820 }, { type: 'barrel', x: 930 }, { type: 'barrel', x: 1000 }, { type: 'anvil', x: 1110 }, { type: 'rock', x: 1220 }, { type: 'block', x: 1320 }, { type: 'cabinet', x: -1100 } ],
    bonuses: [ { type: 'force', x: 720 }, { type: 'electric', x: -120, alt: 0 }, { type: 'fire', x: 640 } ], pedestalX: -210, portalX: -90,
    encounters: ['faucheur_os', 'canonnier', 'jeune_dragon_cuivre', 'dragon_souverain'] },
]);
export const ZONE_BY_ID = Object.freeze(Object.fromEntries(ZONES.map((z) => [z.id, z])));
export const SPECIAL_NAMES = Object.freeze({
  katana_neon: 'Katana néon', carte: 'Carte', batte_electrique: 'Batte électrique', epee_propulsive: 'Épée propulsive', hache_guerre_electrique: 'Hache de guerre électrique',
});
