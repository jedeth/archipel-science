# Les corrections avant le retrait de l'ancienne appli (23/12/2026)

Branche `corrections-avant-retrait`, ouverte depuis `main` `77a0a47` (la PR #114 fusionnée). Brief de
claude.ai du 23/12, 22 h 30 (`PROCHAINE-TRANCHE.md`, V2-E·c, fin), **première PR** : les corrections. La
seconde, le retrait, part de cette branche. Jérôme a donné son accord au tableau du § 5 en lançant.

Les réponses de claude.ai : la preuve d'`aff-nature` reste à lire ; « (x + ☐)² + ☐ » et DIST, SIGNE, RECO
rangés partout : d'accord ; « fait, en retard » : la page du parent affiche la date de fin ; dorer hors
ligne : oui, tout de suite.

## 1. Un devoir fini le reste

**Le défaut**, reproduit par claude.ai, et de ma PR #113 : l'historique garde 200 réponses
(`TAILLE_HISTORIQUE`) ; un devoir de 20, fini, puis 190 autres réponses, retombait à « 10 sur 20, en retard »
et revenait dans « Aujourd'hui » ; après 200, à 0 sur 20.

**Ce qui est fait.** L'avancement ne redescend jamais. Le compte montré est le plus grand de trois :
- celui de **l'historique**, comme avant ;
- le **meilleur compte atteint**, que le serveur garde dans le fichier des devoirs (`meilleur`), avec, au
  quota, la **date de fin** (`faitLe` : la date de la réponse qui l'a atteint, ou le moment où le serveur l'a
  vu). Le serveur recompte (`tenirLesDevoirs`, `olympiade/serveur.js`) à chaque lecture des devoirs, par
  l'élève ou par le parent, et **à chaque dépôt de la progression** ;
- le **compte du jeu**, tenu à part (`jeu-physique/src/lib/devoirs.js`).

**Le dépôt groupé, le choix** : compter dans le jeu, réponse par réponse. Chaque réponse rangée par la séance
dans le périmètre d'un devoir augmente aussitôt son compte, gardé dans le carnet
(`jeu-physique:hote:devoirs-comptes:v1`), à partir du plus grand de ce compte et de celui de l'hôte. Ce compte
part avec la progression (`comptesDesDevoirs`, ajouté par `vue()` dans `seance/chez-l-hote.js`). Recompter
au dépôt ne suffisait pas : la file d'attente de la séance et l'historique n'en gardent que 200, les plus
anciennes de 250 réponses faites hors ligne n'arrivent jamais au serveur. L'historique n'a pas grandi.

- « Aujourd'hui » prend le plus grand du compte de l'hôte et du compte du jeu, et ne montre plus un devoir
  dont le serveur a la date de fin. Le compte par la file d'attente de la séance (PR #113) est remplacé par
  le compte du jeu.
- La page du parent dit « fait le mercredi 23 décembre » pour un devoir fini, à temps ou en retard, sans
  autre mot.
- Les devoirs déjà enregistrés, sans `meilleur` ni `faitLe`, restent valides : ils les reçoivent au premier
  recompte. « Tout réinitialiser » ne touche pas aux devoirs, comme aujourd'hui : un devoir fini le reste.
- L'ancienne appli (jusqu'au retrait) ne tient pas de compte à part : ses dépôts sont recomptés par le
  serveur, ce qui suffit hors d'un dépôt de plus de 200 réponses.

## 2. L'étape se dore tout de suite

Quand une série de l'île fait passer sa compétence au seuil, la séance la note dans `validees` ; la carte,
elle, ne lisait les étapes dorées que chez l'hôte. Les compétences validées par la séance sont maintenant
gardées dans le carnet (`jeu-physique:hote:validees-locales:v1`, `lib/hote.js`) et ajoutées à la lecture
montrée (`hote.lecture`) : l'étape se dore aussitôt, même hors ligne. Quand l'hôte les a, elles sortent du
carnet ; personne de connecté, elles sont oubliées. On ne fait qu'ajouter : une étape dorée ne se dédore pas.

**Une limite trouvée au banc, pour la seconde PR** : une séance ouverte **sans réseau dès le départ** part
d'une progression neuve si l'ancienne appli n'a pas laissé sa copie (`algebre.progression.<compte>`, écrite
par `stockage.js`) : elle ne connaît pas les réponses d'avant, et une compétence ne peut pas atteindre son
seuil. Commencée en ligne, puis le réseau tombé, la série dore bien l'étape (le banc le fait ainsi). Après le
retrait, plus personne n'écrira cette copie : la séance devra garder la sienne.

## 3. Pythagore range ses gestes

`pyth-hypotenuse`, `pyth-cote` et `pyth-reciproque` (4e) rangent aussi `G_PYTHA_HYPOTENUSE`, `G_PYTHA_COTE`
et `G_PYTHA_RECIPROQUE`, chacun le sien, en forme nue. **`G_CARRES` est laissé** : « connaître les carrés
parfaits de 1 à 144 et leurs racines carrées » ; aucun gabarit du jeu ne fait ce geste (`pui-valeur` calcule
des puissances, pas des racines).

## 4. La mise en ligne

`MISE-EN-SERVICE.md` est récrit, court et général, sans nom de branche : Node mis dans le chemin de la
session `root` (`export PATH=/home/molina/.nvm/versions/node/v24.12.0/bin:$PATH`), `npm` sans `sudo`, puis
`dist/` et `node_modules/` rendus à `molina` ; avec le retour arrière. Le brief donne `v24.12.0` ;
`olympiade/REPRISE.md` notait `v20.20.2` : le fichier dit comment trouver le bon dossier.

## La vérification

- Essais neufs ou repris : `olympiade/test/serveur.test.js` (un devoir de 20, fini, puis 190, puis 200
  autres réponses : toujours 20 sur 20, fait, la même date de fin, vue aussi par le parent ; 250 réponses
  déposées d'un coup dont l'historique ne montre que 10 du devoir : le compte du jeu, 60, est gardé dès le
  dépôt), `jeu-physique/src/lib/devoirs.test.js` (le compte du jeu, 250 réponses hors ligne, un devoir fini
  ne revient pas), `jeu-physique/src/lib/validees-locales.test.js` (dorer, confirmer, ne jamais dédorer),
  `commun/devoirs.test.js`.
- Banc `jeu-physique/essais/corrections_avant_retrait.py`, vrai serveur, données jetables, 390 px : p1 dorée
  hors ligne, dorée encore après la synchronisation (le serveur a `validees.DIST`) ; un devoir fait dans le
  jeu quitte « Aujourd'hui », 200 réponses plus tard il est toujours fait et n'y revient pas ; la page du
  parent affiche sa date de fin. 12/12, captures lues.
- `npm test` vert à la racine : `commun` 66, appli 847, jeu 4 848.
