# Tranche 10 — la fiche du modèle et les exercices E1 à E4 — registre d'exécution

> Exécutée le 09/11/2026 sur la branche `tranche-10-fiche-exercices`, d'après
> `2026-11-09-tranche-10-fiche-exercices.md`. Conception :
> `../specs/2026-11-08-tranche-10-fiche-exercices-design.md`.

## Ce qui a été fait

| Tâche | Commit | Tests |
|---|---|---|
| 1. Les gabarits (`GH_VITESSE_T`, corrections) | `9b68522` | `gabarits-physique.test.js` (+3, inventaire allongé) |
| 2. `chute_libre.js` | `992d690` | `chute-libre.test.js` (8) |
| 3. `physique.js` | `fd6cb67` | `physique.test.js` (17) |
| 4. `fiche.js` | `4846edd` | `fiche.test.js` (5) |
| 5. L'écran | `257ab54` | `physique.test.js` (+1, vu aux captures) ; captures lues |
| 6. Documentation et relecture | ce commit et les suivants | — |

`npm test` : 424 → **459** tests, verts à chaque commit.

## Les écarts avec le plan

- **L'inventaire des gabarits** (`gabarits-physique.test.js`, premier test) liste
  chaque identifiant : `GH_VITESSE_T` l'allonge d'une entrée, comme la tranche 9
  l'avait fait. C'est la seule assertion existante modifiée. Le registre exige que
  tout gabarit de physique soit cité par son geste : `GH_VITESSE_T` s'entraîne donc
  aussi à l'atelier de « isoler dans un produit ou un quotient ».
- **Un module de plus** : `ecran-physique.js` tient l'onglet comme `defi.js` tient
  le défi, pour que `interface.js` ne grossisse que de vingt lignes.
- **Les étapes ne passent pas par `diagnostiquer`** : il prend les erreurs du
  gabarit selon le gabarit ; une étape « calculer » tirée d'une isolation a besoin
  des erreurs numériques. Chaque étape porte sa table, le juge est celui des natures.
- **Les questions sans « il »** : les objets tirés sont parfois féminins (une
  balle, une pierre) ; « Quelle est sa vitesse en arrivant en bas ? ».
- **Une sauvegarde par validation** : la fin d'un exercice inscrivait l'essai et
  le résultat en deux envois simultanés, qui se seraient fait conflit sur le serveur.

## Vu aux captures, corrigé

- L'unité s'affichait à côté du champ de calcul (« t = … s ») alors que l'étape
  suivante la demande : elle n'y est plus quand une étape d'unité suit (test).
- La question d'une lecture, en caractères d'expression (1,6 rem, gras), était
  trop grosse pour une phrase : 1,25 rem ; « Choisis : » au-dessus faisait doublon.
- La correction de t affichait seize décimales (`3,6421567954234173 s`) : arrondie.
- La ligne d'arrondi tombait après la lucarne : elle suit le calcul.

## Vérification visuelle

Serveur de test (`creerApplication`, port 3456, données jetables dans
`/tmp/algebre-captures`, compte `cobaye`, code d'autorisation généré par
`compte.js code` à chaque lancement). Un script Playwright joue une session
entière à 390 px : première entrée (fiche d'office), accueil, chaque étape du
premier exercice, une lecture ratée puis la fiche à l'ancre et le retour à la
même étape, une valeur trop arrondie, un geste raté avec sa correction, le bilan
qui nomme le geste ; puis en sombre le bilan, une étape, la fiche, l'onglet
Gestes ; enfin l'écran Jouer, inchangé. Chaque capture lue. Aucune erreur de
console, aucun défilement horizontal (cinq onglets compris). La progression
écrite contrôlée : `physique.fiche_vue_le`, les quatre exercices, les essais
des gestes avec `modele` et `exercice`.

## La relecture

À compléter après la relecture neuve.

## Points mineurs consignés, non corrigés

- Une correction de calcul ratée montre l'unité, que l'étape suivante demande :
  l'élève qui a raté le calcul a l'unité sous les yeux. Accepté : la correction
  doit rester complète.
- Quitter l'onglet garde l'exercice en mémoire, pas une fermeture de
  l'application : c'est l'étape 4 (`routage_en_cours`).
- La page parent ne montre pas encore `progression.physique` (étape 6 du brief).
- Les messages des données gardent l'espace avant « ; » et « : » : sur un écran
  étroit, la ponctuation peut passer seule à la ligne (comme dans l'atelier).
