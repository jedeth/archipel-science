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

`npm test` : 424 → **465** tests, verts à chaque commit (459 avant la relecture).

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

Relecteur neuf (modèle le plus capable), sur `git diff main...` hors docs : 459
tests verts, le juge sondé sur tous les tirages possibles, les onglets mesurés à
390, 360 et 320 px. Quatre « Important », chacun reproduit par un test qui
échouait, puis corrigé :

1. **E4 donnait l'unité** : sa question (« en m/s puis en km/h ») restait à
   l'écran pendant l'étape « quelle unité ? ». Question réécrite.
2. **La correction d'un calcul raté donnait l'unité** que l'étape suivante
   demande (« t ≈ 2,7 s »). Elle ne l'écrit plus quand une étape d'unité suit.
   C'était consigné « accepté » dans ce registre : le relecteur a raison, l'étape
   d'unité ne mesurait plus rien pour qui avait raté le calcul.
3. **ARRONDI passait avant la table** et cachait un oubli du 2 (E1, h = 10 m :
   « 1 » pour 1,43 s, quand √(z/g) = 1,01). La table d'abord ; seul un CALCUL
   anonyme devient ARRONDI.
4. **Un résultat coupé** (1,2 pour 1,278) comptait comme un échec du geste,
   nommé CALCUL, dans un tirage sur trois environ. Il reçoit ARRONDI, avec son
   message (« arrondir, pas couper »), et un second essai.

Mineurs corrigés : les tirages où une erreur passe pour juste sont écartés (E1
h = 5 m, E3 et E4 t = 1 s, comme l'atelier écarte n = 1) ; un arrondi raté deux
fois n'accuse plus le geste dans le bilan ; « Calcule : » en doublon au-dessus de
« Calcule t pour… » ôté ; le temps de réponse repart après un ARRONDI ;
`unite_nom` (lu nulle part) retiré ; la conception corrigée sur deux points (les
clés de `echecs`, et la réinitialisation, qui vide `physique`).

## Points mineurs consignés, non corrigés

- Quitter l'onglet garde l'exercice en mémoire, pas une fermeture de
  l'application : c'est l'étape 4 (`routage_en_cours`).
- La page parent ne montre pas encore `progression.physique` (étape 6 du brief).
- Les messages des données gardent l'espace avant « ; » et « : » : sur un écran
  étroit, la ponctuation peut passer seule à la ligne (comme dans l'atelier).
- **Conflit de sauvegarde pendant la physique** : la version du serveur remplace
  tout, l'exercice qu'on vient d'inscrire et `fiche_vue_le` compris (le défi,
  lui, rejoue sa partie) ; le message de conflit s'affiche sur l'écran Jouer.
  Rare (deux appareils en même temps) ; à traiter avec le routage (étape 4).
- « 10 » pour v = 9,8 m/s reçoit ARRONDI : un élève y voit deux chiffres, le
  nombre lu n'en garde qu'un. Même racine pour « 80 » pour 82,8 km/h.
- Sur quelques hauteurs, deux erreurs numériques tombent à 2 % l'une de l'autre
  (h = 10 : DEMI_MAL_PASSE nommé QUOTIENT_INVERSE) : la première nommée gagne.
- Une lecture ratée, puis le bouton « Fiche » de l'en-tête au lieu de « Voir la
  fiche » : au retour, il faut encore toucher « Voir la fiche » pour retenter.
- Les clés de `echecs` (CALCULER, CONVERTIR…) sont à figer avant que la page
  parent les lise (étape 6).
