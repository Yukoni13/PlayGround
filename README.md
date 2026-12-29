# PlayGround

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

## ⚡ Foot Five — football de salon 5 contre 5

Jeu de football arcade pensé pour le mobile : 5 contre 5, match de 90 secondes, but en or en cas d'égalité, quatre maillots et trois niveaux de difficulté.

### Lancer le jeu

Le jeu est 100 % statique (HTML, CSS, JavaScript, Canvas 2D et Web Audio), sans build ni dépendance :

```bash
python3 -m http.server 3000
# puis ouvrir http://localhost:3000
```

### Commandes

- **Mobile** : joystick à gauche pour courir, **PASSE** pour passer ou changer de joueur, **TIR** (maintenir pour charger, relâcher pour frapper) ou **TACLE** en défense.
- **Clavier** : ZQSD / flèches pour bouger, **Espace** pour tirer ou tacler, **K** (ou X / J) pour passer ou changer de joueur, **P** ou **Échap** pour la pause, **M** pour couper le son.

### Organisation

- `index.html` et `css/style.css` : interface mobile, HUD et écrans (accueil, aide, pause, résultat).
- `js/config.js` : terrains, équipes, maillots, difficultés et règles.
- `js/engine.js`, `js/engine-ai.js`, `js/engine-ball.js` : simulation de match, IA, passes, tirs, tacles et gardiens.
- `js/render.js` : rendu Canvas 2D du stade, des joueurs et du ballon.
- `js/audio.js` : ambiance et effets sonores synthétisés.
- `js/game.js` : boucle de jeu, commandes tactiles/clavier et navigation entre écrans.
