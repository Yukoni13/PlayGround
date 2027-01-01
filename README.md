# Thor — Les terres du serment

Jeu d’action-aventure 3D jouable directement dans le navigateur (Three.js vendored, sans dépendance réseau). Incarnez Thor dans un monde ouvert nordique : défendez le Hameau de Brume, accomplissez les épreuves d’Eldra, rallumez les cristaux, libérez les campements et terrassez Sköll au Col du Crâne.

## Lancer le jeu

Le projet est 100 % statique. Depuis le dossier :

```bash
python3 -m http.server 8080
# puis ouvrir http://localhost:8080/index.html
```

## Commandes

| Action | Clavier / souris | Tactile |
| --- | --- | --- |
| Se déplacer / viser | `WASD` / souris | Joystick / glisser sur l’écran |
| Frapper | Clic gauche ou `J` | Bouton marteau |
| Coup lourd / Fracas | Clic droit ou `L` / `G` | `LOURD` / `◎` |
| Viser / charger et lancer Mjölnir | Maintenir `C` pour viser et charger (relâcher pour lancer), puis `C` à nouveau ou `R` pour rappeler | Maintenir `LANCER` pour viser et charger (relâcher pour lancer) ; le bouton devient `RAPPEL` une fois le marteau parti |
| Foudre / Foudre céleste | `F` / `H` | `ϟ` / `⌁` |
| Surcharge (maintenir pour charger, relâcher pour libérer) / Tempête | Maintenir `B` / `U` | Maintenir `⚡` / `✺` |
| Ruée / Téléportation / Ralenti | `V` / `Q` / `T` | `RUÉE` / `⌖` / `◷` |
| Parer / Éveil (maintenir plus ou moins longtemps) | `Z` / `X` | `PARER` / `♜` |
| Saut / Vol | `Espace` (puis maintenir en l’air) | `VOL` |
| Sprint / Descendre en vol | `Maj` | — |
| Interagir | `E` | `E · PARLER` |
| Compétences / Carte / Pause | `P` ou `Tab` / `M` / `Échap` | Boutons en haut à droite |
| Voyage runique (téléportation) | `K` (ou Carte → Voyage runique) | Pause → Voyage runique (ou Carte → Voyage runique) |

La **sensibilité de la caméra** se règle dans le menu Pause (curseur de 0,40× à 2,00×). Le réglage est mémorisé sur l’appareil.

## Astuces de combat

- **Voyage runique** : ouvrez l’interface avec `K` (ou Pause / Carte → Voyage runique sur mobile) pour vous téléporter vers une destination débloquée. Chaque trajet consume de l’énergie et déclenche la recharge de 1,5 s ; la barrière du Col du Crâne bloque l’accès au boss tant que les épreuves d’Eldra ne sont pas accomplies.
- **Surcharge** : maintenez `B` (ou le bouton `⚡` sur mobile) pour charger la foudre, puis relâchez. Une charge complète déclenche automatiquement la Surcharge, plus longue et plus puissante ; un appui trop bref est ignoré.
- **Mjölnir** : maintenez `C` (ou `LANCER` sur mobile) pour passer en visée façon FPS : la caméra zoome, un réticule verrouille la cible et la charge monte. Plus vous restez appuyé, plus le lancer est rapide, puissant et lointain (jusqu’à 100 %). Relâchez pour lancer ; Mjölnir reste ensuite en vol ou planté au sol et ne revient **que** si vous appuyez à nouveau sur `C` / `RAPPEL` (ou `R` au clavier). Le bouton affiche `RAPPEL` tant que Mjölnir est sorti. Sur mobile, les pouvoirs sont rangés dans le tiroir `✦ POUVOIRS` pour garder l’écran dégagé.
- **Éveil** : maintenez `X` (ou `♜` sur mobile) puis relâchez. Plus l’appui est long, plus l’Éveil est puissant : puissance des dégâts, rayon d’explosion et durée augmentent avec la charge (de 35 % à 100 %). Un appui trop bref est ignoré.

## Contenu

- Monde ouvert procédural : relief, rivière, pont, forêt, ruines, villages, arène du boss et cité d’Asgard reliée par le Bifröst.
- Voyage runique : interface de téléportation exposant le Hameau de Brume, Asgard, le Col du Crâne, les ruines, les campements et les cristaux de l’orage, avec coût en énergie, recharge de 1,5 s et zones scellées.
- Cycle jour/nuit, météo dynamique (ciel dégagé, nuageux, orage) et éclairage adaptatif.
- Quêtes scénarisées : raid du hameau, parole d’Eldra, épreuves (3 cristaux + 1 camp), boss en deux phases.
- Progression : niveaux, expérience, honneur, arme/armure, arbre de compétences (Marteau, Foudre, Mobilité).
- PNJ à sauver, affamés à nourrir, prisonniers à libérer, discussions contextuelles.
- Combat complet : combos, garde brisée, parade, visée et lancer de Mjölnir avec rebonds et rappel manuel, pouvoirs de foudre, transformation « Éveil » à charge variable et ultime.
- Interface française, HUD, boussole, minimap, carte, sauvegarde locale automatique et manuelle.
- Personnages procéduraux retravaillés (visages, chevelure, armures et armes sculptés) et interface tactile dédiée, plus lisible en portrait comme en paysage.
- Audio procédural WebAudio.

<!-- omgithub:readme:start -->
## 🚀 Build, play, and remix with OMGithub

**Created using [OMGithub.com](https://go.ondev.store/).**

[![OMGithub](https://img.shields.io/badge/OMGithub-Open%20project-orange?style=for-the-badge)](https://go.ondev.store/Yukoni13/PlayGround)
[![GitHub](https://img.shields.io/badge/GitHub-Source-181717?logo=github&style=for-the-badge)](https://github.com/Yukoni13/PlayGround)

- 🎮 [Open the project](https://go.ondev.store/Yukoni13/PlayGround).
- ✨ [Remix this project](https://go.ondev.store/Yukoni13/PlayGround?remix=1).
- 💻 [Explore the source](https://github.com/Yukoni13/PlayGround).
- 🛠️ [Check build runs](https://github.com/Yukoni13/PlayGround/actions).
- 🐛 [Report an issue](https://github.com/Yukoni13/PlayGround/issues).
- 👤 [Explore the creator's projects](https://go.ondev.store/Yukoni13).
- 🌍 [Create with OMGithub](https://go.ondev.store/).
<!-- omgithub:readme:end -->
