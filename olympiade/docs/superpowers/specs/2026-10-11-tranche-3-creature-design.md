# Tranche 3 — la créature : conception courte

> Écrite le 11/10/2026, après cadrage avec Jérôme, qui a choisi le dragon
> parmi trois maquettes (dragon, slime, robot). Elle s'appuie sur la
> conception générale (`2026-10-09-exerciseur-algebre-design.md`) et ne
> reprend que ce que la tranche change. Brief : §8, mode calme.

## Ce qu'on construit

Un **dragon en SVG** qui évolue par stades selon la part des compétences
maîtrisées, nommé par l'élève, qui n'évolue jamais en arrière ; visible
dans l'en-tête pendant le jeu et en grand sur la Carte ; un **moment
d'évolution** en plein écran quand un stade est gagné. Rien d'autre : pas
de niveau 5, pas de mode défi, pas de page parent.

## Décisions de cadrage

- **Le dragon**, choisi par Jérôme sur maquettes ; un seul dessin
  paramétrique en six stades, pas de fichiers image.
- **Des stades par part du catalogue**, pas par nombres fixes : le
  catalogue de compétences va grandir (7 aujourd'hui, 11 avec les niveaux
  5, 6 et bonus), et le stade mémorisé ne redescend jamais, même quand la
  part baisse.
- **Le dragon sous les yeux** : en-tête et Carte, et le moment d'évolution
  au moment où il est gagné, à montrer aux frères.
- **Partie pure testée en Node**, rendu vérifié à l'écran, comme les
  tranches précédentes.

## 1. Modules

```
client/js/creature.js   nombreMaitrisees, stadeCalcule, mettreAJourStade, prochainSeuil,
                        NOMS_STADES, dessinerDragon, rendreCreature
client/js/adaptatif.js  CONFIG.STADES_CREATURE ; creerProgression porte creature
client/js/interface.js  en-tête, Carte, moment d'évolution, dialogue du nom, réglage du nom
client/index.html       l'emplacement dans l'en-tête, la carte créature, le dialogue d'évolution,
                        le dialogue du nom du dragon, le champ dans les réglages
client/style.css        variables de couleur du dragon, respiration, évolution, dialogue
test/creature.test.js, ajouts dans adaptatif et stockage
```

Couches : `… ← adaptatif ← creature ← interface`. `creature.js` importe
`CONFIG` et `etatCompetence` de `adaptatif.js`, et `LIBELLES_COMPETENCES`
de `gabarits.js` pour le catalogue.

## 2. Les stades et la donnée

**La donnée.** La progression gagne `creature: { nom: null, stade: 0 }`,
créé par `creerProgression`. `mettreAJourStade` ajoute le champ s'il manque
(progressions des tranches 1 et 2). `version` reste 1.

**Les seuils.** `CONFIG.STADES_CREATURE = [0, 0.15, 0.4, 0.65, 0.85, 1]` :
la part des compétences du catalogue (`Object.keys(LIBELLES_COMPETENCES)`)
qui doivent être maîtrisées pour chaque stade. Le stade `i` est atteint
quand `nb ≥ ceil(total × seuil[i])`, le dernier quand `nb === total`. Avec
7 compétences : 0, 2, 3, 5, 6, 7. Avec 11 : 0, 2, 5, 8, 10, 11.

**Les fonctions pures.**
- `nombreMaitrisees(progression)` : le nombre de compétences du catalogue
  dont `etatCompetence(...).maitrisee` est vrai.
- `stadeCalcule(nb, total)` : le plus grand stade atteint ; 0 si `total`
  vaut 0.
- `mettreAJourStade(progression, total = taille du catalogue)` : calcule,
  garde le plus grand du calculé et du mémorisé, l'écrit, et renvoie
  `{ stade, evolue }` avec `evolue` vrai si le stade mémorisé vient de
  monter. Jamais en arrière, ni quand une compétence est perdue, ni quand
  le catalogue grandit.
- `prochainSeuil(progression, total)` : le nombre de compétences qu'il
  manque pour le stade suivant le stade mémorisé, `null` au dernier.
- `NOMS_STADES = ['œuf', 'éclosion', 'petit dragon', 'jeune dragon', 'grand dragon', 'dragon accompli']`.

## 3. Le dessin

`dessinerDragon(stade, { nom = 'ton dragon', respire = false } = {})`
renvoie une chaîne SVG, `viewBox="0 0 120 120"`, `role="img"`,
`aria-label="<nom>, <nom du stade>"`, classe `creature` et `respire` si
demandé. Un stade hors de 0 à 5 est ramené aux bornes. Formes simples :
ellipses, cercles, chemins courts.

Les six stades :
0. œuf tacheté, posé ; pas d'yeux ;
1. coquille fendue, tête qui dépasse, yeux ouverts ;
2. petit dragon : corps rond, queue, pattes, museau, pas d'ailes ;
3. jeune dragon : les ailes, corps plus grand ;
4. grand dragon : cornes, piques sur le dos, posture dressée ;
5. dragon accompli : flamme, couronne, lueur.

Le dragon grandit avec le stade (échelle de 0,7 à 1). Les couleurs sont
des variables CSS de la page, définies pour les deux thèmes dans
`style.css` : `--creature`, `--creature-sombre`, `--creature-clair`,
`--feu`, `--feu-clair`. Le vert du dragon est distinct de `--juste` et de
l'accent.

Animations, en CSS, désactivées sous `prefers-reduced-motion` :
- `.creature.respire` : échelle de 1 à 1,03 et retour, 3 s, en boucle ;
  jamais dans l'en-tête ;
- `.creature.evolue` : sursaut, lueur `--feu`, bref tournoiement, 2,2 s,
  une fois.

`rendreCreature(conteneur, stade, options)` remplace le contenu du
conteneur par le SVG ; c'est la seule fonction DOM du module.

## 4. L'intégration à la page

**En-tête.** `<div id="creature-entete">` avant le `h1`, dragon en 44 px,
sans respiration, `title` = le nom. Redessiné par `rendreEntete`, qui lit
`progression.creature.stade`.

**Carte.** En haut de l'écran Carte, avant les niveaux, `section.carte-creature` :
le dragon en 200 px qui respire, le nom, le nom du stade, et la phrase
« Encore N compétence(s) avant le stade suivant. » ou « Stade final
atteint. ». Rendue par `rendreCarte`.

**Moment d'évolution.** Dans `valider`, après `enregistrerTentative` :
`const { evolue } = mettreAJourStade(progression)`. Si `evolue`, après
`afficherRetour`, ouvrir `dialog#dialogue-evolution` : le dragon en grand
avec `.evolue`, « <nom> devient <nom du stade> ! », un bouton
« Continuer ». Pas de minuterie. À la fermeture, `rendreEntete()` et le
focus revient sur Suivant (ou sur « Encore une série » si la session est
finie). La sauvegarde est celle de la tentative : le stade est déjà dans la
progression quand `sauvegarder()` part.

**Au chargement.** `mettreAJourStade(progression)` en silence dans
`demarrer`, avant `rendreEntete()` : une progression qui mérite déjà un
stade l'affiche sans cérémonie.

**Le nom.** `dialog#dialogue-nom-creature` : « Comment s'appelle ton
dragon ? », champ obligatoire de 24 caractères au plus, bouton « C'est
lui ». Ouvert dans `demarrer` quand `creature.nom` est vide, après le
dialogue du nom de l'application si celui-ci manque aussi (enchaînés par
l'événement `close`). À la fermeture : `creature.nom` = le champ nettoyé
(ou « ton dragon » si vide malgré tout), `sauvegarder()`, `rendreEntete()`.
Dans les Réglages, `input#reglage-nom-creature` et le bouton « Enregistrer
le nom du dragon », même mécanique que le nom de l'application.

**Ce qui ne change pas.** Aucune horloge, aucune perte. Série, bilan, modes
de saisie, stockage et serveur sont inchangés.

## 5. Tests et vérification

`test/creature.test.js` :
- `stadeCalcule` : pour 7 compétences, 0→0, 1→0, 2→1, 3→2, 4→2, 5→3, 6→4,
  7→5 ; pour 11 : 2→1, 5→2, 8→3, 10→4, 11→5 ; total 0 → 0.
- `nombreMaitrisees` : 0 sur une progression neuve, 2 après dix réussites
  sur N1_DIST_DEV (DIST et SIGNE).
- `mettreAJourStade` : `evolue` vrai une fois puis faux ; ne redescend pas
  quand une compétence est perdue ; ne redescend pas si `total` passe de 7
  à 11 ; ajoute `creature` à une progression qui ne l'a pas.
- `prochainSeuil` : 2 sur une progression neuve (7 compétences), 1 après
  deux maîtrisées, `null` au stade 5.
- `dessinerDragon` : contient `<svg`, `role="img"`, l'`aria-label` avec le
  nom et le nom du stade ; stade 0 sans `class="oeil"`, stade 1 avec ; les
  ailes (`class="aile"`) dès 3, les cornes (`class="corne"`) dès 4, la
  flamme (`class="flamme"`) à 5 ; stade −1 et 9 ramenés à 0 et 5 ; nom
  vide → « ton dragon » ; `respire` ajoute la classe.
- `adaptatif.test.js` : `creerProgression().creature` vaut
  `{ nom: null, stade: 0 }` ; une progression sans `creature` joue.
- `stockage.test.js` : l'import d'un fichier valide sans `creature` passe.

Vérification à l'écran, Chromium sans écran, 390 px, clair et sombre :
en-tête aux stades 0, 2 et 5 ; la Carte avec la carte créature ; le
dialogue du nom ; le moment d'évolution (progression poussée à une
compétence de moins que le seuil, puis dix réponses justes). Aucune erreur
console, pas de défilement horizontal, dialogues fermables au clavier.

## Hors de cette tranche

Niveaux 5, 6 et bonus, mode défi, page parent, défi hebdomadaire, script de
concaténation.
