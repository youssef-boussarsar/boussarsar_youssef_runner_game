# Neon Runner — Jeu d'obstacles Front-End

Projet réalisé dans le cadre du module **Développement Web — Projet Front-End (AU : 2026/2027)**  
**Étudiant :** Youssef Boussarsar  
**Enseignants :** R. Maalej, N. Fendri, H. Ghorbel

---

## Lien vers la page GitHub Pages (rendu final)

- **Rendu final en ligne :** [https://github.com/youssef-boussarsar/boussarsar_youssef_runner_game.git](https://github.com/youssef-boussarsar/boussarsar_youssef_runner_game.git)
- **Dépôt GitHub :** [https://github.com/youssef-boussarsar/boussarsar_youssef_runner_game](https://github.com/youssef-boussarsar/boussarsar_youssef_runner_game)

---

## Nom et description du projet

**Neon Runner** est un jeu d'arcade de type *Endless Runner* (inspiré du jeu du dinosaure de Chrome) développé uniquement avec **HTML5**, **CSS3** et **JavaScript (ES6+)** sans bibliothèque externe.

Le personnage court automatiquement dans un environnement urbain néon et fait face à des vagues continues d'obstacles au sol et dans les airs. Le joueur doit réagir au bon moment en sautant ou en s'accroupissant pour survivre le plus longtemps possible et battre son meilleur score.

---

## Fonctionnalités principales

- **Course automatique et animations CSS fluides :** défilement continu du sol, rebond de course, saut parabolique et posture accroupie animés via `@keyframes` et transitions CSS.
- **Contrôles clavier intuitifs :**
  - `Espace`, `Flèche Haut (↑)` ou `W` : démarrer la partie et sauter.
  - `Flèche Bas (↓)` ou `S` : maintenir pour s'accroupir sous les drones aériens.
  - `Entrée` ou `Espace` : relancer immédiatement une partie après un *Game Over*.
- **Deux types d'obstacles distincts :**
  - **Blocs au sol (rouges) :** nécessitent un saut précis.
  - **Drones aériens (ambre) :** passent à hauteur de tête et obligent le joueur à s'accroupir.
- **Détection de collision en temps réel :** calcul dynamique des boîtes englobantes dans le DOM et gel instantané de toutes les animations à l'impact.
- **Système de score double et sauvegarde locale :** gain de points continu lié à la distance parcourue, bonus de **+10 points** par obstacle esquivé, et sauvegarde automatique du meilleur score (`RECORD`) dans `localStorage`.
- **Difficulté progressive :** accélération graduelle de la vitesse des obstacles tous les 100 points avec retour visuel dans le tableau de bord (HUD).

---

## Nouveautés explorées

Durant la conception de ce projet, j'ai approfondi plusieurs notions essentielles du développement Front-End :

1. **Détection de collision DOM avec `getBoundingClientRect()` :** récupération en temps réel des coordonnées exactes (`top`, `left`, `right`, `bottom`) des éléments HTML animés en CSS afin de détecter les chevauchements entre le personnage et chaque obstacle.
2. **Boucle d'exécution fluide via `requestAnimationFrame()` :** exécution de la vérification des collisions à la fréquence de rafraîchissement de l'écran (60 FPS) plutôt qu'avec un simple `setInterval`.
3. **Contrôle avancé des animations CSS depuis JavaScript :** utilisation de l'événement `animationend` (avec `{ once: true }`) pour nettoyer automatiquement les obstacles sortis de l'écran et réinitialiser l'état de saut, ainsi que `animation-play-state: paused` pour figer la scène lors d'une collision.
4. **Gestion fine des événements clavier (`keydown` / `keyup`) :** différenciation entre une action ponctuelle (saut) et une action maintenue (accroupissement), tout en bloquant le défilement natif de la page (`event.preventDefault()`).
5. **Persistance côté client avec `localStorage` :** stockage et lecture du record personnel entre les sessions de navigation.

---

## Difficultés rencontrées

1. **Synchronisation entre les animations CSS et les collisions JavaScript :** comme les obstacles et le saut sont animés en CSS (`@keyframes`), il était difficile de connaître leur position exacte à chaque instant et de stopper net les animations au moment de l'impact.
2. **Conflits d'états clavier et relance accidentelle :** appuyer sur sauter pendant un accroupissement bloquait la hauteur du personnage, et appuyer sur `Espace` juste au moment d'une collision relançait involontairement une nouvelle partie avant même de voir son score final.
3. **Équilibrage de l'apparition des obstacles avec l'accélération :** lorsque la vitesse augmentait, deux obstacles pouvaient apparaître trop proches l'un de l'autre, rendant l'esquive mathématiquement impossible pendant la durée du saut (`0,6 s`).

---

## Solutions apportées

1. **Lecture géométrique en temps réel et marge de tolérance :** après recherche et tests sur `getBoundingClientRect()`, j'ai implémenté une vérification à chaque frame accompagnée d'une marge de tolérance (`pad = 5px`) pour rendre les collisions justes, et ajouté une classe `.paused` appliquant `animation-play-state: paused` sur le conteneur de jeu dès le choc.
2. **Verrous booléens et délai de sécurité :** mise en place de variables d'état strictes (`isJumping`, `isDucking`, `isGameOver`) pour annuler proprement l'accroupissement avant un saut, complétées par un délai de sécurité de `350 ms` sur la touche `Espace` après un *Game Over*.
3. **Calcul proportionnel des délais d'apparition :** ajustement dynamique de l'intervalle entre deux obstacles en fonction du ratio de vitesse courant (`speedRatio = duration / 1.8`), garantissant un espace minimal suffisant pour atterrir et enchaîner l'action suivante.