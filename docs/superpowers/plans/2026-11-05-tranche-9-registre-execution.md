# Tranche 9 — la loi affine, les unités, et les graphes — registre d'exécution

> Exécutée le 05/11/2026 sur la branche `tranche-9-affine-unites`, d'après
> `2026-11-05-tranche-9-affine-unites.md`. Conception :
> `../specs/2026-11-05-tranche-9-affine-unites-design.md`.

## Ce qui a été fait

| Tâche | Commit | Tests |
|---|---|---|
| 1. `graphes.js` | `05bad73` | `test/graphes.test.js` (4) |
| 2. Natures `affine`, `choisir` | `05bad73` | `test/natures.test.js` (+2) |
| 3. Quatorze gabarits, registre | `30202dc` | `test/gabarits-physique.test.js` (+6, générique étendu), `adaptatif.test.js` adapté |
| 4. Rendu | `f1406f8`, `0d06535` | `trous.test.js` (+1), `saisie.test.js` (+1) ; captures lues |
| 5. Documentation | ce commit | — |

`npm test` : 391 → **419** tests, verts à chaque commit.

## Les écarts avec le plan

- **Tâches 1 et 2 dans un commit** : indépendantes, écrites ensemble.
- **« 10 pour 9,8 » sur un tableau** : la conception disait 2 % ; 10 n'est pas
  non plus 9,8 arrondi à deux chiffres (9,8 a déjà deux chiffres), donc CALCUL,
  comme le Review Focus 3 l'exigeait. Le test le dit explicitement.
- **Le test de l'atelier** (`choisirItemGeste` lève sur un geste sans gabarit)
  n'a plus de geste sans gabarit : il lève désormais sur un code inconnu, et
  vérifie que `G_AFFINE` tire.
- **La tolérance d'un item** peut venir de `construire` (le graphe habillé en
  rend 5 %) : la fabrique d'items la laisse passer, et le test générique le sait.
- **L'homogénéité** : la légende des unités (« z en m, g en m/s²… ») était en
  gros titre ; après captures, la question est le titre et la légende suit.

## Vérification visuelle

Serveur de test (port 3456, données jetables, code d'autorisation généré par
`compte.js code` à chaque contexte puisqu'il ne sert qu'une fois), Playwright
à 390 px, clair et sombre, 26 captures lues : tableau et loi à trous avec
signes ; graphe nu (droite prolongée jusqu'à l'axe, 0 dans l'échelle) et son
retour ; « proportionnelle, affine ou ni l'une ni l'autre » sur `z(t)` ;
graphe habillé sur grille de 10 avec champs décimaux et son retour (9,8
calculé ligne à ligne) ; conversion et son retour ; homogénéité avec les
formules dessinées ; onglet Gestes, cinq « S'entraîner ». Aucun défilement
horizontal, aucune erreur de console.

## Relecture

Par un relecteur neuf, avec six scripts de reproduction (force brute sur les
104 couples (a, b) nus, les quatre v₀, les natures, les 46 conversions, les
trois cibles d'homogénéité, 400 tirages par l'atelier). Ce qu'il a confirmé :
toutes les réponses attendues jugées justes, chaque entrée de table reconnue
et jamais juste, PENTE_UN_POINT retirée quand b = 0, 10 pour 9,8 accepté sur
le graphe et refusé sur le tableau, conversions exactes en flottant, tables
d'homogénéité exactes, options distinctes et ordre tiré au rendu, droite
toujours dans le cadre, 0 dans l'échelle, cinq « S'entraîner ». Verdict :
« fusionnable après correction de I1 et I2 ».

### Les « Important », reproduits par un test puis corrigés (419 → 424 tests)

1. **Graphe nu : un pas de grille de 2 dès que l'étendue dépasse 10**, donc un
   b impair ou un point impair entre deux lignes, avec une lecture exacte
   exigée (28 tirages sur 104 pour b, 42 pour un point). Correction : le pas
   est toujours 1 ; `grapheSvg` n'étiquette qu'une graduation sur deux au-delà
   de treize lignes (0 toujours étiqueté) ; l'item porte son `echelle` et le
   test parcourt les 104 couples.
2. **Graphe habillé : v₀ = 2 ou 5 sur une grille de 10**, illisible à 5 %, et
   l'énoncé donnait la valeur (« lancée à 5 m/s ») : la lecture devenait un
   recopiage. Correction : sur le graphe, v₀ ∈ {0, 10} ; aucun énoncé habillé
   ne cite plus v₀ (« lancée vers le bas » suffit), tableau compris.

### Les « Minor », corrigés dans le même commit

- Corrections affines : les négatifs entre parenthèses après un opérateur
  (« (−8 − (−5)) »). Correction de `z(t)` avec les lettres de l'item.
- Les énoncés de « quelle relation ? » habillés ne disaient plus seulement
  « lâchée »/« lancée » (qui trahissait la nature) : « une bille tombe ; on
  mesure… ». *Décision prise seule, à confirmer par Jérôme* : l'énoncé garde
  « on mesure la hauteur z » pour `z(t)`, puisqu'il faut bien dire ce qu'on mesure.
- Message ORDONNEE_FAUSSE valable aussi pour un graphe (« ni au premier point »).
- `grapheSvg` : une droite entièrement hors de l'échelle ne se trace pas
  (plus de coordonnées `Infinity`).
- `lireNombre` ignore les espaces des milliers (« 2 500 », insécables comprises).

## Déploiement

Fusion dans `main` le 05/11/2026. Reconstruction du conteneur par Jérôme.
