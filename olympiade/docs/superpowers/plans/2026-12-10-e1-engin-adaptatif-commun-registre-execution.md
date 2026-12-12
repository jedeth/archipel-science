# Tranche E1 — l'engin adaptatif dans `commun/` — registre d'exécution

> Exécution du 10/12/2026, d'après la conception
> `docs/superpowers/specs/2026-12-10-e1-engin-adaptatif-commun-design.md` (validée le jour même,
> ses trois points compris) et le plan `2026-12-10-e1-engin-adaptatif-commun-plan.md`.
> Branche `e1-engin-commun` (depuis `main` `04bf832`), dossier de travail `/home/molina/archipel-e1`.
> TDD, banc d'équivalence, banc dans le navigateur, image Docker d'essai, puis relecture neuve.
> Le jeu n'est pas touché. Aucune donnée d'enfant touchée. **Fusionnée dans `main` (PR #49,
> `92a53dd`) et en ligne le 10/12/2026** (dernière section).

## Les chiffres

| | Au départ (`main`) | Après le code | Après la relecture |
|---|---|---|---|
| Essais de `commun/` (`npm run test:commun`) | 8 | 38 (30 pour le cœur) | **42** (34 pour le cœur) |
| Essais de l'appli | 700 | 705 (5 dans `test/adaptatif-commun.test.js`) | **707** (7) |
| Essais du jeu | 3 186 | 3 186 | 3 186 |
| `olympiade/client/js/adaptatif.js` | 577 lignes | 495 lignes | 502 lignes |
| `commun/adaptatif.js` | — | 261 lignes, dont 144 de commentaires | 293 lignes, dont 166 de commentaires |

Aucun essai existant n'a été modifié : les 49 essais de l'engin (`test/adaptatif.test.js`) et
tous les autres passent tels quels, en important les mêmes noms au même endroit.

Commits : `225657e` (conception), `2eb4e75` (le cœur, le branchement, les essais, le plan),
`ed9d8bf` (correctifs de la relecture, documents, registre). Fusion : `92a53dd` (PR #49).

## Ce qui a été fait

- **`commun/adaptatif.js`** : `CONFIG` de l'engin (seize réglages, gelé), `MODES` et
  `CODES_GENERIQUES` (gelés), `etatCompetence`, `poidsCompetence` (l'instant est exigé),
  `tirerPondere` (exportée), `modeSouhaite` (l'échelle seule, tirée de `choisirMode`),
  `modeAdmis` (reçoit la liste des modes admis), `gabaritsEspaces` et `dejaTire` (l'espacement,
  écrit jusque-là deux fois dans l'appli), `enregistrerTentative` (la date est exigée, et vérifiée
  avant toute écriture).
- **`olympiade/client/js/adaptatif.js`** : importe le cœur, réexporte `MODES` et
  `etatCompetence` tels quels, enrobe `poidsCompetence` et `enregistrerTentative` (qui lisent
  l'horloge pour le cœur, avec leur ancienne signature), et son `CONFIG` commence par
  `...CONFIG_DE_L_ENGIN`. `choisirMode`, `choisirItem` et `choisirItemGeste` appellent le cœur.
  Le reste (niveaux, étapes dorées, remise à neuf, chasse, choix d'un item, bilan) n'a pas bougé.

## Écarts au plan et à la conception

- **L'ordre des clés de `CONFIG` change** : les réglages de l'engin viennent d'abord. Le banc
  d'équivalence l'a vu (seul écart trouvé). Aucun module ne parcourt `CONFIG` (vérifié : ni
  `Object.keys`, ni `entries`, ni recopie) : sans effet.
- **La page des exercices est `/exercices`**, pas `/` : pour un élève, `/` mène à la carte du jeu.
  Le banc navigateur a été corrigé en conséquence ; rien à changer dans le code.

## Le banc d'équivalence (hors du dépôt)

Script de la séance, jamais commité. Il charge l'ancien fichier (`main`, dans le clone servi) et
le nouveau (la branche), chacun avec ses propres modules voisins, et remplace l'horloge par une
horloge que le banc fait avancer lui-même (quelques secondes, parfois des jours, pour le rappel
espacé). Pour chaque graine : un élève plus ou moins fort joue 80 items, tirés tantôt par
`choisirItem` (avec ou sans mode forcé, niveau imposé, compétence imposée, historique vide,
instant décalé), tantôt par `choisirItemGeste` (gestes d'algèbre et de physique, avec ou sans
part habillée). À chaque pas, il compare l'item (ou l'erreur levée), `choisirMode` avec chaque
mode forcé, l'état et le poids de chaque compétence (maintenant et dans dix jours), la
progression après `enregistrerTentative`, les niveaux ouverts et les étapes dorées ; à la fin,
le bilan.

- **1 000 graines × 80 pas : aucun écart, 5 442 002 comparaisons** (2 min 20 s).
- **Contre-épreuve** : dans une copie du cœur, `modeSouhaite` consomme le hasard à chaque appel
  au lieu de seulement pour une compétence maîtrisée. Le banc s'arrête dès la graine 1, au pas 1.
  Il voit donc bien un écart d'ordre des tirages, le risque principal de la tranche.

## Les vérifications hors des essais

- **Le navigateur** : vrai serveur de la branche (`creerApplication`, port 3456, données
  jetables, comptes bcrypt de coût 4, faux jeu assemblé), Playwright à 390 px. L'élève (second
  facteur passé avec le code du parent) ouvre `/exercices`, nomme l'appli et la créature, joue
  une série de dix jusqu'au bilan (« 0 sur 10. », suggestion « la distributivité ») ; la page du
  parent s'ouvre. **Console vide, aucune réponse en erreur.** `/commun/adaptatif.js` est servi
  (200) au compte connecté, refusé (302) sans connexion. Le serveur a rangé la progression :
  10 items dans l'historique, 20 tentatives (des items à deux compétences), toutes datées comme
  il faut. Capture du bilan lue.
- **L'image Docker** : construite depuis le dossier de travail sous le nom `algebre-essai-e1`,
  démarrée sur `127.0.0.1:3457` avec un secret jetable. Elle devient « healthy », `/connexion`
  répond 200, `/commun/adaptatif.js` sans connexion 302 ; dans le conteneur (Node 20.20.2),
  `import('/app/olympiade/client/js/adaptatif.js')` charge le cœur depuis `/app/commun/`.
  `commun/adaptatif.test.js` n'est pas dans l'image (`.dockerignore`). Conteneur et image
  supprimés ensuite ; le conteneur en ligne `algebre` n'a pas été touché.

## La relecture : 0 important, 7 mineurs

Relecteur neuf (modèle le plus capable), sur le diff de la branche et la conception. Il a refait
de son côté un banc d'équivalence (400 graines de 20 à 160 pas, 6 000 appels de `choisirMode`
avec des modes restreints, l'état final du hasard compris : 2,29 millions de comparaisons,
**aucun écart**), relancé les essais sous Node 20.20.2 (celle de l'image), vérifié qu'aucun module
de l'appli ni du jeu ne modifie `MODES` ou `CONFIG` (gelés), et essayé `/commun/adaptatif.js` dans
le navigateur (302 sans session, 200 en `text/javascript` pour l'élève et le parent).

### Mineurs corrigés

1. **La règle d'égalité de `modeSouhaite` n'était gardée par aucun essai.** À taux égal, la
   première compétence de la liste décide, et c'est elle qui dit si le hasard est consommé. Le
   relecteur a essayé `<=` au lieu de `<` : les 30 essais du cœur et les 705 de l'appli passaient ;
   seul le banc, hors du dépôt, le voyait. Deux essais ajoutés : l'égalité dans
   `commun/adaptatif.test.js`, et un **essai de référence** dans l'appli : 150 exercices tirés à
   graine fixe, dont l'empreinte (SHA-256) a été calculée avec l'engin de `main` avant la tranche ;
   le scénario passe par les trois modes et tire 17 fois un mode au hasard. Contre-épreuve : avec
   `<=`, l'un et l'autre échouent.
2. **L'essai des règles de `commun/` n'était qu'une heuristique.** Il retirait les commentaires
   par expressions régulières (un `/*` dans un commentaire `//` effaçait du vrai code) et laissait
   passer `export … from`, `Date()`, `new  Date`, `crypto`, `navigator`, `setTimeout` ; un mot
   comme « document » dans une chaîne l'aurait fait échouer à tort. Il lit maintenant le fichier
   signe par signe (code, chaînes, commentaires), avec son propre essai sur un exemple piégé ;
   `Date` n'a plus droit qu'à `Date.parse`. Contre-épreuves : `export * from './journal.js'` et
   `Date()` glissés dans une copie du cœur sont attrapés.
3. **Le cœur est plus strict sur l'instant** que l'ancien code (`null`, un objet `Date`, `NaN`
   sont refusés, même pour une compétence fragile). Aucun appelant n'est concerné (vérifié par le
   relecteur et par le banc) ; l'appli dit maintenant qu'elle attend un nombre de millisecondes.
4. **Un commentaire périmé** en tête de `client/js/adaptatif.js` (« tous les réglages sont dans
   CONFIG ») : réécrit.
5. **Le `CONFIG` de l'appli n'était pas gelé** : une écriture en marche aurait changé ce que lit
   l'appli sans changer le cœur. Gelé, avec un essai. Personne ne l'écrit aujourd'hui (vérifié).
6. **Deux syntaxes non expliquées** pour un débutant : `import { … as … }` et
   `Math.max(...dates)`. Commentées.
7. **Deux règles de « l'instant » dans `commun/`** : le cœur n'examinait que la forme
   (`2026-13-45T…` ou le 30 février passaient), alors qu'`estUnInstant` de `commun/journal.js` les
   refuse. Le cœur vérifie maintenant le calendrier à la main, avec des nombres (sans fabriquer
   d'objet `Date`, règle 3), et un essai compare sa règle à celle du journal sur dix-sept exemples.

### Consigné, non corrigé

- La même expression d'un instant est recopiée dans `olympiade/client/js/adaptatif.js`
  (`neuveDepuis`, qui se contente de `Date.parse`) et `olympiade/outils/journal-du-jeu.js`. Hors du
  périmètre de E1 ; à harmoniser quand on y touchera.

### Après les correctifs

Les trois suites passent (42 + 707 + 3 186) ; les 90 essais de l'engin passent aussi sous Node 20 ;
le banc d'équivalence ne trouve aucun écart (300 graines × 80 pas, 1 632 602 comparaisons) ; le banc
du navigateur rejoue sa série sans une erreur.

## La mise en ligne, le 10/12/2026 (accord de Jérôme)

- Branche poussée, fusionnée par Jérôme sur GitHub (PR #49, `92a53dd`, identique à `ed9d8bf`),
  `main` avancée dans le clone servi. 42 + 707 essais verts sur `main` avant la reconstruction.
- L'image d'avant est gardée sous l'étiquette `algebre-algebre:avant-e1`. Pour revenir en arrière
  tout de suite : `sudo docker tag algebre-algebre:avant-e1 algebre-algebre`, puis, dans
  `olympiade/`, `sudo docker compose up -d --no-build` ; ensuite `git revert -m 1 92a53dd`.
- Conteneur de l'appli reconstruit (`sudo docker compose up -d --build` dans `olympiade/`),
  « healthy ». Sur https://algebre.etabl-ia.fr : `/connexion` répond 200, `/commun/adaptatif.js`
  et `/js/adaptatif.js` renvoient vers la connexion sans session. Dans le conteneur : les deux
  fichiers de l'engin ont la même empreinte que dans le dépôt, le module se charge (`CONFIG`
  gelé), l'essai du cœur n'est pas dans l'image, les progressions et le jeu sont toujours
  branchés, le journal du serveur est sans erreur.
- Non fait : une connexion d'élève en production (pas de compte d'essai) ; la même série a été
  jouée le même jour sur le serveur d'essai, avec le même code.
- Le jeu n'est pas concerné : pas de `npm run build`.
- Ménage : branche supprimée sur GitHub et en local, dossier de travail `archipel-e1` supprimé.
