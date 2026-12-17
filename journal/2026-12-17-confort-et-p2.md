# Confort et P2 : la netteté, Giac, la calculatrice, les étapes cachées, la trigonométrie — 17/12/2026

**Statut :** réalisé sur la branche `confort-et-p2` (partie de `main` à `e435cb8`), un commit par partie. Interrompu le soir (le PC mis en veille), repris et fini le même jour. `npm test` vert ; essais navigateur verts ; captures regardées. Pas en ligne.
**Participants :** Jérôme et Claude sur claude.ai (`PROCHAINE-TRANCHE.md`, version du 17/12 à 16 h 30), Claude Code sur le PC

## Les décisions de Jérôme

- Les cinq étapes de la dérivation (P1) sont **validées**.
- **« Tout en une tranche »** : quatre correctifs de confort, puis P2.
- Sa remarque sur Giac, que claude.ai a reprise en doctrine : toute vérité algébrique ou analytique, et toute réponse tapée, passent par Giac. Mon journal de P1 disait « le monde ne peut pas appeler Giac » : c'était inexact, et c'est corrigé (D).

## Ce qui est fait

- **A. La netteté des ateliers** (`Atelier.svelte`). Le tampon du canevas suit sa taille réellement affichée, multipliée par la densité de l'écran (jusqu'à 3), avec un `ResizeObserver`. Le repère du dessin ne change pas : aucun monde n'est retouché. Sur grand écran, l'atelier peut s'afficher jusqu'à deux fois sa largeur de téléphone. Les captures avant et après (`essais/captures/A-*.png`, sur `pente3` et `chute5`) sont prises à la densité 2 de Playwright : le gain s'y voit peu. Le flou venait de la densité 1 d'un écran de PC, où un tampon de 320 pixels était étiré d'un cinquième.
- **D. Giac dans le monde « pente »**. Au chargement de l'atelier, `preparer()` demande à Giac la dérivée de chaque courbe (`simplify(diff(x^2,x))` → `2*x`) et celles de la chute (`g*t`, puis `g`), puis les garde en mémoire. Ce qui en découle :
  - le curseur reste instantané ;
  - le compteur écrit « f′(a) par Giac » (vu dans le jeu) ;
  - la règle écrite à la main ne sert plus que de repli ;
  - `pente.test.js` compare cette règle au **vrai Giac**.

  Pour cela, **`lib/giac-pour-les-essais.js`** charge sous Node le même `giacwasm.js` que le jeu, en 300 ms environ : les essais ne voient plus un faux Giac.
- **C. Les étapes en préparation, cachées aux enfants**. Une étape du lycée que seuls des parcours en préparation citent est « en construction » pour un enfant connecté ; le parent, qui ouvre le jeu sans compte d'enfant, la voit. Les pièces :
  - côté jeu : `chantiers.js` (`ETAPES_EN_PREPARATION`, `masquerLesEtapesEnPreparation`), `hote.js` (`cacherLesEtapesEnPreparation`, la lecture de `montrerEnPreparation`), et `App.svelte`, qui décide avant tout dessin ;
  - côté appli : `POST /api/parent/en-preparation/:eleve` range le réglage dans la progression ; il est daté, gardé par « tout réinitialiser », et refusé à un élève ou avant la première partie ;
  - sur la page du parent : une case « Montrer les étapes en préparation ».

  Aujourd'hui, onze étapes sont cachées : `pente3` à `pente6`, `chute6`, `roue2` à `roue7`.
- **B. La calculatrice adossée à Giac** (`clavier/Calculatrice.svelte`, `clavier/calculatrice.js`) :
  - une case MathLive et un pavé (`PAVE_CALCULATRICE`) qui ajoute π, cos, sin, tan et « = » à celui des nombres exacts ;
  - le résultat est **exact** (Giac, `simplify`), avec un bouton « valeur décimale » (`evalf`) ;
  - elle s'ouvre dans un tiroir depuis le défi ;
  - une clé `calculatrice: true | false` sur le défi décide de sa présence ; par défaut, elle est proposée dans les défis « nombre ».

  Vérifié avec le vrai Giac : 1/3 + 1/6 → 1/2, √2 × √2 → 2, cos(π/6) → √3/2. `essais/calculatrice.py` la vérifie aussi dans le jeu : sur `pente3`, cos(π/6) tapé sur le pavé donne √3/2, puis 0,866, et le défi « choix » d'après n'a pas de calculatrice.
- **E. P2, la trigonométrie** :
  - **Le monde « roue »** (`mondes/roue.js`). La nacelle tourne au doigt **autour** de la roue, avec 24 crans par tour. Six modes :
    - `radian` : l'arc déroulé, compté en rayons ;
    - `cercle` : cos et sin ;
    - `valeurs` : les valeurs exactes de Giac ;
    - `identite` : le triangle, et cos² + sin² − 1 que Giac simplifie en 0 ;
    - `vague` : la hauteur tracée en vague, la taille de la roue réglable ;
    - `reglages` : a·sin(bx + c).

    `roue.test.js` vérifie que la table écrite à la main dit exactement ce que dit le vrai Giac, aux seize angles remarquables.
  - **Six cartes** (`lycee-11.js`), au moule de la brique, « Lycée · première ». Les textes du brief sont repris mot pour mot, les dessins sont au cran 3, et les pastilles ont été recoupées.
  - **Six fiches** (`contenus/roue.js`), chacune avec un défi d'atelier, un nombre et « Le piège ». Les résumés et pictogrammes de la carte du jeu sont en place, et `roue1` n'a pas été touchée.
- **`ARCHITECTURE.md`**, créé : le plan du dépôt n'existait pas.

Les essais : `commun` 57, appli 816 et 7 sautés sous Windows, jeu 4 148 ; `brique.py` 1 302 ; `calculatrice.py` vert ; `revision.py` 66 ; `revision_hors_ligne.py` 23.
Les comptes : **385 étapes jouables, 364 cartes, 71 au moule de la brique**.

Les captures :
- `essais/vues/brique-roue2…7-recto/verso/vignette.png` (les cartes) ;
- `essais/captures/p2-roue2.png` à `p2-roue7.png` (les étapes dans le jeu) ;
- `essais/vues/calculatrice-exacte.png` et `-decimale.png` ;
- `essais/captures/A-avant-*.png` et `A-apres-*.png`.

## Les décisions prises parce que le brief ne les disait pas

1. **C resserré aux étapes du lycée.** La règle à la lettre (« une étape dont tous les parcours sont en préparation ») aurait caché vingt-neuf étapes **déjà en ligne et jouées** : `ep1`, `air6`, `pente1`… Celles-là ne sont citées que par les parcours de première. Seules les étapes dont la carte est du lycée sont donc cachées.
2. **Qui voit les étapes cachées** : un enfant est reconnu à ce que l'appli a ouvert le jeu. Le jeu ouvert seul (le parent, l'APK, le PC) montre tout. Un enfant à qui le parent a coché la case les voit aussi, **à sa prochaine ouverture du jeu**.
3. **Giac sous Node, pour les essais**, plutôt qu'un faux Giac : les essais de D et de E comparent au vrai calcul.
4. **La calculatrice traduit son propre LaTeX** : le clavier des exercices refuse π et cos exprès. Le résultat exact s'écrit « √3/2 » quand la racine porte sur un seul nombre.
5. **Les cartes de P2** : la compétence, la forme d'humour et la phrase, que le brief ne donnait pas, sont de moi. Les formes sont chiffre, voix, question, absurde, défi et annonce, toutes différentes de celle de `roue1`. Il n'y a aucune référence : la consigne était de ne pas reprendre Pokémon.
6. **Les textes du brief qui sortent des règles du moule**, gardés mot pour mot et admis nommément dans les essais :
   - les adresses de `roue5` (144 signes) et de `roue7` (149) ;
   - les pastilles de `roue4` (« au IIe siècle », en chiffres romains) et de `roue5` (une filiation, sans date), là où la règle des cartes veut un chiffre.

   Pour claude.ai : la cible reste 140 signes, et une pastille datée en chiffres arabes.
7. **Une étiquette retirée** : « (cos x ; sin x) » sur le dessin de `roue3` portait deux mots. La formule du verso la dit déjà.
8. **Le monde « roue » ne crée pas de dossier** (un fichier, comme les vingt autres mondes). `ARCHITECTURE.md` le décrit malgré tout, avec la calculatrice et le changement d'`Atelier.svelte`.

## Les pastilles de P2, recoupées

- **Thomson, 1873.** Le mot « radian » est imprimé le 5 juin 1873 dans les sujets d'examen de James Thomson, frère aîné de Lord Kelvin, à Belfast (MacTutor, « Earliest Known Uses » ; *Nature*, 1910).
- **Euler, 1748.** Il prend le rayon égal à 1 dans l'*Introductio*. Il ne définit pas le sinus comme un rapport, mais la carte ne le dit pas.
- **Ptolémée.** La table des cordes de l'*Almageste* contient la corde de l'arc supplémentaire, qui est cos² + sin² = 1 écrit en cordes : la pastille de `roue5` tient.
- **Fourier (1822) et Fresnel (années 1820)** : connus.

## Les dessins de P2 qui mériteraient Blender (sans rien faire)

Aucun fort. Le cercle, les vagues et les triangles se disent au trait. Le seul candidat, faible : la grande roue en volume pour `roue6`, avec la nacelle qui reste à l'horizontale.

## Questions à Jérôme

1. **Valider** les six cartes et les six étapes de la trigonométrie (`http://localhost:5173/#roue2` à `#roue7`), la calculatrice (dans un défi « nombre », bouton « Calculatrice ») et la netteté des ateliers sur ton écran.
2. **Les étapes cachées (décision 1)** : d'accord pour ne cacher que celles du lycée ?
3. **Après cette tranche** : P3 ou P4 (claude.ai conseille P4, la chimie, dont le monde existe), ou l'atelier des promenades ?
