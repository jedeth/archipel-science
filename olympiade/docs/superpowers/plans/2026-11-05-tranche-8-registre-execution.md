# Tranche 8 — l'atelier des gestes de physique — registre d'exécution

> Exécutée le 05/11/2026 sur la branche `tranche-8-atelier-physique`, d'après
> `2026-11-05-tranche-8-atelier-physique.md`. Conception :
> `../specs/2026-11-05-tranche-8-atelier-physique-design.md`.

## Ce qui a été fait

| Tâche | Commit | Tests |
|---|---|---|
| 1. `formules.js` | `4612477` | `test/formules.test.js` (7) |
| 2. Natures `isoler`, `calculer`, le juge délègue | `5525d2e` | `test/natures.test.js` (+5) |
| 3. Dix-sept gabarits, registre rempli, graphe réuni | `3a95c2f` | `test/gabarits-physique.test.js` (25), `graphe.test.js` adapté |
| 4. Rendu : trous, saisie, CSS | `cead350` | `test/trous.test.js` (+2), `saisie.test.js` (+1) |
| 5. `choisirItemGeste` | `e50da82` | `test/adaptatif.test.js` (+5) |
| 6. Onglet Gestes, atelier | `62d22b4` | bilan d'un geste de physique (+1) |
| 7. Captures lues, retouches | `0c5befc` | script Playwright hors dépôt |
| 8. Documentation | `e82b52e`, `29efed1`, `d5b09fc` | — |

`npm test` : 318 → **364** tests, verts à chaque commit ; les 318 d'avant
n'ont pas été modifiés (un test du graphe compte désormais les deux familles).

## Les écarts avec le plan

- **Les réglages de calcul** (`G_TERRE`, `TOLERANCE`, `CHIFFRES_SIGNIFICATIFS`)
  vivent dans `REGLAGES` de `gabarits-physique.js`, pas dans `CONFIG` :
  `natures.js` ne peut pas importer `adaptatif.js` (cycle par `chasse`), et
  c'est l'item qui porte sa `tolerance`. La conception a été ajustée.
- **`gabarits-physique.js` importe `proche` de `natures.js`** (pour nettoyer
  les erreurs numériques trop proches de la juste) : pas de cycle, `natures`
  n'importe pas les gabarits de physique. La contrainte du plan (« n'importe
  que des outils purs ») est respectée dans l'esprit.
- **`graphe.gabaritParId` cherche dans les listes vivantes** : les tests
  d'algèbre ajoutent des gabarits factices à `GABARITS` après l'import, et la
  copie `TOUS_GABARITS` ne les voyait pas (26 tests rouges, corrigés en tâche 2).
- **Les erreurs « de forme » sont dans la table** de chaque gabarit isoler
  (`erreursDeForme`) : sans elles, la chasse l'erreur n'aurait eu aucune
  erreur nommée (la garde `CHASSE_MIN_ERREURS_NOMMEES` l'aurait refusée).
- **`GH_ISOLER_V`** tire `z` parmi six valeurs qui rendent `2·g·z` carré
  parfait (v = 7, 14, … 42 m/s) au lieu de `z = n` : des valeurs qui tombent juste.
- **Prérequis directs, pas transitifs**, dans l'onglet Gestes : la liste
  transitive de l'algèbre faisait quatre lignes par geste (vu aux captures).

## Vérification visuelle

Serveur de test par `creerApplication` (port 3456, dossier jetable, compte
d'essai), Playwright à 390 px, thèmes clair et sombre, 26 captures lues :
onglet Gestes ; atelier « isoler sous un carré » (quatre boutons de forme avec
racine et fraction, forme choisie, trous dans la racine, retour avec
correction et lucarne) ; item habillé avec champ de calcul et son retour ;
atelier produit-quotient avec fractions, item sans trou (`g = v/t`) ;
atelier carré (champ entier) ; chasse l'erreur sur une isolation (quatre
propositions, chacune nommée après le verdict). Aucun défilement horizontal,
aucune erreur de console. Deux retouches après lecture : le « = » collé dans
la zone flex, le message « pas seulement sur a ».

## Relecture

Par un relecteur neuf (modèle le plus capable), sur le diff complet, avec des
scripts de reproduction. Verdict : « fusionnable après correction des cinq
Important ; le reste (natures, juge, registre, engin, écran, progression,
serveur) est sain ». Il a aussi compté dix-sept gabarits là où la conception
disait seize (7 + 5 + 5) : corrigé dans les documents.

### Les « Important », chacun reproduit par un test puis corrigé (`npm test` : 364 → 370)

1. **La réponse arrondie demandée était refusée.** « Deux chiffres significatifs
   suffisent » à l'écran, mais 2 % exigés : `GH_CHUTE_Z` n = 2 (19,6 m) refusait
   « 20 », trois tirages sur cinq étaient touchés, et `GH_EC` aussi ; une erreur
   nommée écrite arrondie (156,8 → « 160 ») tombait en CALCUL. Correction :
   `proche(valeur, référence, tolérance, chiffres)` accepte aussi l'égalité des
   arrondis à `chiffres` significatifs ; l'item porte `chiffres` (de `REGLAGES`),
   pour la juste comme pour les tables numériques.
2. **Un « − » tapé dans un trou de physique inversait le coefficient sans rien
   montrer** (le bouton de signe n'est pas dans le DOM, mais son état restait lu) :
   `x = y/3` avec « -3 » tapé devenait −3 → CALCUL sur une réponse juste.
   Correction : `valeurDuTrou(signe, chiffres, sansSigne)` ignore le signe, et le
   champ ne bascule plus rien sans bouton.
3. **`GN_ISOLER_DEMI` avec k = 2** : l'attendu réduit {1, 1} s'affichait « x = √y »,
   comme l'erreur de racine partielle {1, 1} : deux propositions jumelles dans
   la chasse, et une réponse juste nommée RACINE_PARTIELLE aux trous. Correction :
   k ∈ {4, 6, 8, 10}.
4. **Chasse sur `GH_ISOLER_G` : une proposition avec une case vide** : l'échange
   a/b de la forme inversée s'appliquait avec un seul trou (b absent).
   Correction : échange seulement si a et b existent.
5. **Entrée sur le dernier trou d'une isolation avec calcul affichait un rappel
   rouge** (deux écouteurs : celui de `rendreMotif` validait, celui de
   l'isolation déplaçait le focus) et chaque choix de forme ajoutait un écouteur
   au champ. Correction : `rendreMotif` accepte `sansEntree`, l'isolation branche
   une fois les trous (dernier → focus du champ) et une fois le champ (→ valider) ;
   vérifié par le script Playwright (pas de rappel, focus dans le champ).

Le test des cent tirages vérifie désormais, pour tout gabarit qui admet la
chasse, que les propositions sont distinctes et sans case vide (3 et 4 n'auraient
pas passé inaperçus).

### Les « Minor », consignés (corrigés quand c'était une ligne)

- *Corrigé* : `GN_DEMI_EVAL` k = 4 et `GH_EC` m = 4 (CARRE_DU_DEMI coïncidait avec
  DEMI_OUBLIE) : exclus au tirage. `GH_PROD_T` et `GH_ISOLER_T` n = 1 (les erreurs
  numériques valaient la juste et disparaissaient) : n ≥ 2. `calculer.cle` plantait
  sur une valeur absente, et le « 3 » en dur : la clé tient, à `chiffres + 1`.
  `GN_ISOLER_DEMI`, `GH_ISOLER_T`, `GH_ISOLER_V` : les erreurs de coefficients
  avant celles de forme dans la table, sinon la chasse ne les proposait jamais.
- *Laissé* : la page parent affiche une suggestion de bilan sur un geste de
  physique par son code brut (« à travailler : G_ISOLER_CARRE ») : `parent.js`
  lira `GESTES[code].nom` à l'étape 6 (page parent complète).

## Déploiement

Fusion dans `main` le 05/11/2026 (`9c4377e`). Reconstruction du conteneur par Jérôme (voir REPRISE.md), puis l'arrêt du brief : test sur téléphone.
