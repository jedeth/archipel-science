# Tout dans le jeu, second temps : isoler une grandeur, les lois affines, et l'inventaire avant retrait (23/12/2026)

Branche `isoler-et-affines`, ouverte depuis `main` `dcaa295` (la PR #113, parties B et C, fusionnée).
Brief de claude.ai du 23/12 (`PROCHAINE-TRANCHE.md`, V2-E·c second temps), **parties A et D**. Rien n'est
retiré.

## A. Isoler une grandeur, et les lois affines

Cinq gabarits neufs, `jeu-physique/src/olympiade/isoler-et-affines.js`, avec les codes et les messages de
l'ancienne appli (`olympiade/client/js/gabarits-physique.js`).

| Gabarit | Ce que l'élève fait | Reprend | Rangé aussi sous |
|---|---|---|---|
| `iso-produit` | P = m·g → écrit **m = P/g** ; aussi v = g·t, U = R·I, v = d/t (t ou d), z = ½·g·t² → **g = 2z/t²** | GN_PROD_K, GN_QUOT_K, GH_PROD_*, GH_QUOT_D, GH_ISOLER_G | G_PROD_QUOT (habillé) |
| `iso-carre` | z = ½·g·t² → **t = √(2z/g)** ; aussi v² = 2·g·z, d = ½·a·t² | GN_ISOLER_*, GH_ISOLER_T, GH_ISOLER_V | G_ISOLER_CARRE (habillé) |
| `aff-tableau` | un tableau de valeurs → « ☐ x + ☐ » | GN_AFFINE_TABLEAU | G_AFFINE (nu) |
| `aff-graphe` | une droite tracée dans le repère → « ☐ x + ☐ » | GN_AFFINE_GRAPHE | G_AFFINE (nu) |
| `aff-nature` | proportionnelle, affine, ou ni l'une ni l'autre : un choix parmi trois | GN_AFFINE_NATURE | G_AFFINE (nu) |

**Isoler : l'élève écrit la formule, pas de retour aux cases.** La traduction LaTeX → Giac savait déjà lire
plusieurs lettres, les fractions et les racines (le clavier mathématique, E2 bis) : la fraction et la
racine au pavé ne coûtaient pas cher. Une sorte d'attendu neuve, `formule(…)` (`olympiade/gabarits.js`) :
- **le pavé ne montre que les lettres de la loi** (`paveDeFormule`, `clavier/touches.js`), sans celle qu'on
  isole, déjà écrite devant la case (« t = ☐ ») ; avec la fraction, la racine, le carré, les parenthèses ;
- **Giac juge l'égalité, les grandeurs étant positives** (`jugerUneFormule`) : les lettres sont remplacées
  par des nombres premiers, en trois jeux de valeurs, et Giac simplifie la différence. La forme n'est pas
  exigée (√(4z/(2g)) est juste, √2·√(gz) aussi) ;
- les erreurs connues sont des formules : 2z/g sans la racine (RACINE_OUBLIEE), z/(2g) et √(z/(2g))
  (DEMI_MAL_PASSE), √(2z)/g (RACINE_PARTIELLE), √(g/(2z)) (QUOTIENT_INVERSE), √(z/g) (FACTEUR_2_OUBLIE),
  P·g (PRODUIT_AU_LIEU_QUOTIENT), v/t (QUOTIENT_AU_LIEU_PRODUIT)… ;
- deux raisons neuves d'une réponse illisible : une lettre qui n'est pas de la loi (« Écris avec les
  lettres de la loi seulement ») et la lettre isolée restée de l'autre côté du signe =.

Les lois choisies sont celles de la seconde (P = m·g, U = R·I, v = d/t, z = ½·g·t², v² = 2·g·z,
d = ½·a·t²) ; j'ai écarté E = ½·m·v² (l'énergie cinétique est de première).

**Les lois affines.** Le tableau est écrit en LaTeX dans l'énoncé (un tableau KaTeX : pas de composant
neuf) ; la droite est une courbe du repère de la séance, ses points sur le quadrillage, entre −7 et 7.
Les erreurs : la pente lue en un seul point (PENTE_UN_POINT), l'ordonnée lue au premier point
(ORDONNEE_FAUSSE).

**La nature : un choix, et la preuve se lit, elle ne se complète pas.** La séance n'avait pas de question
à choisir. Un gabarit peut maintenant donner ses propositions (`propositions`), et la séance les montre sur
l'écran de la chasse (`tirerUnItem`, `seance.js`) : trois conclusions, la consigne « Une seule de ces
réponses est juste. Laquelle ? », chaque fausse nommée (AFFINE_A_TORT, AFFINE_MANQUEE, ORDONNEE_FAUSSE), et
la juste porte la preuve, que l'élève lit après avoir choisi : « Quand x augmente de 1, y augmente toujours
de 3 (affine) ; et y vaut 0 quand x vaut 0 (proportionnelle). » **« Avec la preuve à compléter », le brief
le demandait** : il faudrait une réponse en deux temps (choisir, puis remplir les accroissements), que la
séance ne sait pas faire. Question plus bas.

**Où.** `iso-*` dans le chapitre `2nde-physique` ; `aff-*` dans un chapitre neuf, `2nde-fonctions` (« les
fonctions affines »), sur la page du parent avec les autres. Les compétences des chapitres sont dans
`commun/chapitres-du-moment.js`. Le programme « la physique de 2nde », servi sans réglage, ne change pas :
**la séance de la 2nde sans réglage ne change pas** (vérifié au banc).

## D. L'inventaire avant retrait

### Ce que fait chaque écran de l'ancienne appli, et où c'est dans le jeu

| Écran | Ce qu'il fait | Dans le jeu | Ce qui serait perdu |
|---|---|---|---|
| **Jouer** | séries de 10, adaptatives (rappel espacé), sur les 7 niveaux d'algèbre ; trois façons de répondre (trous, tuiles, chasse) | « Ma séance » (E2, E3), les chapitres du moment, l'île « Les parenthèses » (PR #113) : les onze compétences d'algèbre | rien pour l'entraînement |
| Jouer : **devoirs** | le devoir en cours, « Travailler ce devoir » | « Aujourd'hui » et la séance du devoir (PR #113) | rien |
| Jouer : **défi** | un défi chronométré, le monstre qui avance, les records | l'Olympiade est autre chose (une série jugée par Giac, sans chrono) | **le défi chronométré et ses records** |
| Jouer : **astéroïdes** | la partie bonus après 15 justes d'affilée | la salle d'arcade (PR #108), proposée après 15 justes | rien |
| Jouer : **le dragon** | il évolue avec les séries (`creature.js`, six stades) | le jeu le **montre** (le nid de la carte, l'album), lu chez l'hôte | **son évolution** : seule l'ancienne appli fait grandir le dragon |
| **Problèmes** | des problèmes en étapes (la chute libre, Pythagore), la fiche, le détour vers l'atelier d'un geste et le retour | les gestes un par un dans la séance (physique de 2nde, isoler, Pythagore de 4e) ; pas de problème en étapes | **les problèmes en étapes, la fiche, le détour** |
| **Carte** | la carte de progression des gestes (leurs prérequis), le dragon | la carte des îles et le monde ; l'état de chaque compétence est sur la page du parent | **la carte des gestes vue par l'enfant** |
| **Jeu de sciences** | un lien vers le jeu | sans objet | rien |
| **Gestes** | l'atelier d'un geste, choisi dans la liste des vingt | les onze d'algèbre : l'île ; G_PROD_QUOT, G_CARRE, G_ISOLER_CARRE, G_AFFINE, G_UNITES : des gabarits du jeu (chapitres de 2nde) ; **G_CARRES, G_PYTHA_HYPOTENUSE, G_PYTHA_COTE, G_PYTHA_RECIPROQUE : aucun gabarit du jeu ne les range** (les `pyth-*` de 4e existent, sans `gestesNus`) | le choix libre d'un geste ; les quatre gestes de géométrie de 4e ne seraient plus suivis |
| **Réglages** | le nom de l'application, le mode de saisie, le nom du dragon, une partie d'astéroïdes, exporter et importer la progression | le mode de saisie est choisi par l'engin ; l'arcade est dans le monde | **le nom de l'application et du dragon, l'export et l'import** |
| **L'aperçu du parent** (`/exercices?apercu=come`) | le parent voit l'écran d'un enfant, sans rien écrire | le jeu s'ouvre déjà en aperçu (`/apercu/come/` comme hôte : `serveur.js`, lignes 669-678) | rien, si `/apercu/:eleve/` mène au jeu au lieu de `/exercices` |
| **La copie hors ligne** (route A) | le jeu garde aussi les fichiers de l'ancienne appli (`jeu-physique/src/hors-ligne/liste.js`, partie « appli »), vérifiés au démarrage (`olympiade/outils/copie-du-jeu.js`) | — | rien ; la liste et la vérification sont à réduire au retrait |

### Les fichiers

Calculé en suivant les imports depuis chaque point d'entrée (le serveur et ses outils, la page du parent,
la page de connexion, la page des exercices).

**Ne servent qu'à la page des exercices** (à retirer au retrait, avec leurs essais) :
`olympiade/client/index.html`, `client/js/interface.js`, `asteroides.js`, `ecran-physique.js`, `fiche.js`,
`porte.js`, `routage.js`, `stockage.js`, `hasard.js` (lu aussi par des essais de l'appli).

**Sont encore lus par le serveur** (à garder) : `client/js/gabarits.js` (NIVEAUX, pour valider un
devoir), `graphe.js` (les codes des gestes), `migration.js`, `adaptatif.js`, `compte-de-la-page.js`,
`devoirs.js`, `repartir-de-zero.js`, et ce qu'ils importent : `client/donnees/gestes.js`, `chasse.js`,
`classes.js`, `distracteurs.js`, `erreurs.js`, `figures.js`, `formules.js`, `gabarits-geometrie.js`,
`gabarits-physique.js`, `graphes.js`, `moteur.js`, `natures.js`.

**Sont encore lus par la page du parent** (à garder) : tout ce qui précède, plus `parent.js`, `suivi.js`,
`tableau-de-bord.js`, `journal-du-jeu.js`, `note-du-jeu.js`, `creature.js`, `physique.js`,
`problemes-pythagore.js`, `client/donnees/chute_libre.js`, `client/donnees/pythagore.js`, `client/style.css`
et `prive/parent.html`. Et, **par ricochet**, `defi.js`, `saisie.js`, `trous.js` et `tuiles.js` : `suivi.js`
importe `defisDe` de `defi.js`, qui importe l'écran de saisie. Déplacer `defisDe` (dans `suivi.js` ou un
module à lui) les libérerait : ils iraient alors avec la page des exercices.

**La page de connexion** (`client/connexion.html`) reste : elle n'importe rien, mais elle envoie un élève
sur `/` ou sur `/exercices` (« ?suite=/exercices »).

### Avant de retirer

1. Le dragon : le faire grandir dans le jeu (ou décider qu'il ne grandit plus).
2. Les quatre gestes de géométrie : `gestesNus` sur les `pyth-*` (G_PYTHA_*), et décider de G_CARRES.
3. Décider du défi chronométré, des problèmes en étapes, de la carte des gestes et des réglages perdus.
4. Les adresses : `/exercices` est l'hôte du jeu (`/jeu-physique/?retour=/exercices`, l'accueil du site) ;
   le retour du jeu, `/apercu/:eleve/`, la page de connexion et « ← Exercices » y mènent. Elles changent
   ensemble.
5. Déplacer `defisDe` hors de `defi.js`, puis retirer les fichiers listés, la partie « appli » de la copie
   hors ligne et sa vérification.

## La vérification

- `jeu-physique/src/olympiade/isoler-et-affines.test.js` : **35 écritures tapées, jugées par le vrai
  Giac** avec leur verdict attendu (justes dans tous les ordres, fausses connues, fausses inconnues,
  illisibles) ; chaque gabarit sur **600 tirages**, l'attendu recalculé par un autre chemin (la grandeur
  isolée remise dans la loi en JavaScript ; a et b relus dans le tableau ou sur deux points ; la nature
  relue dans les accroissements), aucune erreur égale à la bonne réponse ; le pavé (cinq colonnes, les
  lettres de la loi) ; la nature dans la séance (toujours un choix, rangé sous G_AFFINE).
- Les essais génériques (`programmes-giac.test.js` : chaque bonne formule et chaque erreur jugées par Giac,
  30 tirages ; `latex-vers-giac.test.js`) connaissent les sortes « formule » et « choix ».
- Banc `jeu-physique/essais/isoler_et_affines.py`, vrai serveur, données jetables, 390 px : le chapitre
  « les fonctions affines » (le tableau, la droite, la nature et sa preuve) ; le chapitre « la physique »
  (le pavé n'a que les lettres de la loi, une lettre touchée s'écrit, la bonne formule est juste, la
  mauvaise nommée) ; la 2nde sans réglage n'a aucun de ces exercices. 14/14, captures lues.
- `npm test` vert à la racine : `commun` 66, appli 846, jeu 4 843.

## Questions

- « La preuve à compléter » d'`aff-nature` : faut-il une réponse en deux temps dans la séance (choisir, puis
  remplir les accroissements) ? — claude.ai.
- Le chapitre s'appelle « les fonctions affines » : d'accord ? — Jérôme.
- Avant le retrait (la liste plus haut) : le dragon, les gestes de géométrie, le défi, les problèmes en
  étapes, la carte des gestes, le nom de l'appli, l'export. Qu'est-ce qu'on refait dans le jeu, et
  qu'est-ce qu'on laisse partir ? — Jérôme et claude.ai.
