// Shared ability metadata for the HUD, touch layout and gameplay feedback.
export const ABILITIES = [
  { id: 'throw', key: 'F', icon: '🔨', name: 'Mjölnir', cost: 0, cd: 0, desc: 'Lancer Mjölnir. Appuyez à nouveau pour le rappeler.' },
  { id: 'slam', key: 'X', icon: '💥', name: 'Séisme', cost: 18, cd: 3.2, desc: 'Frappe le sol : onde de choc, dégâts et étourdissement.' },
  { id: 'chain', key: '1', icon: '⛓', name: 'Chaîne', cost: 22, cd: 4.0, desc: "Éclair en chaîne qui saute d'ennemi en ennemi." },
  { id: 'sky', key: '2', icon: '🌩', name: 'Colère', cost: 32, cd: 7.0, desc: 'Foudre céleste sur une zone.' },
  { id: 'overcharge', key: '3', icon: '⚡', name: 'Surcharge', cost: 24, cd: 12.0, desc: 'Les armes et la foudre sont décuplées pendant 8 s.' },
  { id: 'dodge', key: 'C', icon: '💨', name: 'Ruée', cost: 14, cd: 1.2, desc: 'Esquive rapide et invulnérable.' },
  { id: 'slow', key: 'Q', icon: '⏳', name: 'Ralenti', cost: 28, cd: 14.0, desc: 'Ralentit le temps autour de Thor.' },
  { id: 'tele', key: 'T', icon: '🌌', name: 'Éclair', cost: 20, cd: 5.0, desc: 'Téléportation éclair dans la direction visée.' },
  { id: 'fly', key: 'V', icon: '🪽', name: 'Vol', cost: 10, cd: 0, desc: 'Vol avec Mjölnir. Espace monte, Ctrl descend.' },
  { id: 'transform', key: 'B', icon: '🔥', name: 'Courroux', cost: 0, cd: 0, desc: 'Maintenir pour charger la transformation.' },
  { id: 'ult', key: 'R', icon: '🌪', name: 'Tempête', cost: 55, cd: 30.0, desc: 'Déchaîne la Tempête du Tonnerre sur le champ de bataille.' },
];

export const ABILITY_BY_ID = Object.fromEntries(ABILITIES.map(a => [a.id, a]));

export const TALK_LINES = {
  villageois: [
    "Les anciens disent que Mjölnir ne répond qu'à un cœur digne.",
    "Fenrir gronde dans l'Antre, au nord des ruines. Personne n'en revient.",
    "Les Cendres ont enlevé des voyageurs sur les routes. Sois prudent.",
  ],
  villageoise: [
    "Le feu de Brann réchauffe encore les nuits de tempête. Merci d'être là.",
    "Tove et Halvard ont faim depuis que les camps ont coupé nos routes.",
    "Si tu trouves les éclats bleus, la foudre te sera plus fidèle.",
  ],
  forgeron: [
    "Un marteau pareil, ça ne se forge pas. Ça se mérite.",
    "Les monolithes de l'Antre vibrent quand la foudre frappe. Cherche les éclats.",
    "Frappe fort, mais garde ton équilibre : la garde parfaite étourdit les brutes.",
  ],
  ancien: [
    "Les runes de Valhöll racontent le serment : protéger Sárheim jusqu'au dernier orage.",
    "Fenrir se renforce à mesure que ses chaînes cèdent. Trois phases, trois colères.",
    "Les braises des camps sont souillées. Purifie-les et le ciel t'écoutera.",
  ],
  pêcheur: [
    "La rivière est basse et pourtant les ombres y dansent.",
    "Skaldvik tient grâce aux filets et aux prières. Les Cendres rôdent au nord.",
    "Un éclair bien placé peut traverser la rivière d'un pas, dit-on.",
  ],
  tisserande: [
    "Je tisse des bannières aux couleurs de l'orage. Qu'elles te portent chance.",
    "Les loups d'ombre servent Fenrir. Ils sont rapides : esquive ou foudroie-les.",
    "La pluie recharge la foudre de ceux qui savent l'écouter.",
  ],
  voyageuse: [
    "Nous avons fui les Roches Noires. Le Bastion est encore pire.",
    "Les ruines de Valhöll brillent la nuit. Un éclat y attend peut-être son porteur.",
    "Garde tes points de compétence pour la branche qui correspond à ton style.",
  ],
  conteur: [
    "Écoute : quand Thor vole, Mjölnir chante, et le monde retient son souffle.",
    "On dit que la Tempête du Tonnerre peut changer le cours d'une bataille.",
    "Fenrir craint la foudre céleste plus que l'acier. Vise le ciel !",
  ],
  voyageur: [
    "Les routes ne sont plus sûres depuis que les camps se sont installés.",
    "J'ai vu un éclat bleu près des dunes du sud. Il pulsait comme un cœur.",
    "Si tu tombes, relève-toi. Le peuple de Sárheim a besoin de sa foudre.",
  ],
  marchande: [
    "Je n'ai plus rien à vendre, mais je peux te conter les chemins de Sárheim.",
    "Les éclats renforcent ton énergie. Sept existent, sept te rendront plus fort.",
    "Rappelle ton marteau d'une pensée : même en plein vol, il revient.",
  ],
};
