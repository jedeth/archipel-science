# Tranche 9 — la loi affine, les unités, et les graphes (étape 2 du brief, seconde moitié)

> Écrite le 05/11/2026, validée section par section par Jérôme le même jour (« je valide »).
> Brief : §5.4, §5.5, §6.4, §8, §13 (étape 2). Décisions du 05/11 : lecture sur graphe
> habillé tolérée à 5 % (tableau : 2 %) ; l'atelier affine pose les trois questions
> (pente et ordonnée, nature de la relation, écriture de la loi) ; conversions à valeurs
> qui tombent juste.

## 1. Ce qu'on construit, ce qui ne bouge pas

**On construit** : `client/js/graphes.js` (un tableau de valeurs HTML et un graphe SVG
à partir de données, sans rien savoir de l'exercice) ; deux natures de réponse,
**affine** (pente et ordonnée dans deux trous, dessinés dans la loi `y = □·x + □`)
et **choisir** (des boutons, chacun porte le code d'erreur qu'il révèle : les
étapes de lecture du brief, réutilisées par les exercices de physique plus tard) ;
les gabarits de `G_AFFINE` et `G_UNITES` ; un code d'erreur de plus au registre.
Avec cette tranche, les cinq gestes de la chute libre s'entraînent : l'étape 2 est finie.

**Ne bouge pas** : l'algèbre, l'atelier (`choisirItemGeste` tire déjà par geste),
l'onglet Gestes (« Bientôt » devient « S'entraîner » tout seul), le serveur, la
progression. Pas de chasse l'erreur sur ces deux natures : quatre couples
(pente, ordonnée) ou quatre conversions seraient le QCM de calcul interdit ;
les boutons de « choisir » sont une lecture, pas une chasse.

## 2. `graphes.js` : tableau et graphe, en pur

- `tableauHtml({ colonnes: [{ nom: 'x' }, { nom: 'y' }], lignes: [[1, 5], [2, 8]…] })`
  → `<table class="valeurs">`, une colonne par grandeur, unité dans l'en-tête
  (`t (s)`), nombres à la française.
- `grapheSvg({ x: { nom, unite, max, pas }, y: { nom, unite, max, pas }, points: [[x, y]…],
  droite: true | false })` → une chaîne SVG (`viewBox 0 0 320 240`, largeur 100 %) :
  axes gradués, grille claire au pas donné, étiquettes, **points gros** (rayon 5),
  et, si `droite`, le segment qui les joint (prolongé jusqu'à l'axe des ordonnées
  pour qu'on y lise b). Couleurs par variables CSS (clair et sombre). Pas
  d'interactivité. Les échelles sont choisies par le gabarit pour que les
  lectures tombent sur la grille.
- Testé en Node sur la chaîne produite (points, graduations, droite présente ou non).

## 3. La nature `affine` et la nature `choisir`

**`affine`** — réponse `{ a, b }`. L'item porte `lettres` (`x, y` ou `t, v`),
`entier` (nu : trous entiers avec signe ; habillé : champs décimaux), `tolerance`
(0 en nu ; 2 % sur un tableau habillé ; **5 % sur un graphe habillé**) et
`attendu { a, b }`. Clé : `a/b` à trois chiffres significatifs. Juge : a et b à
la tolérance (ou l'arrondi à deux chiffres), sinon la table, sinon CALCUL. Le
rendu : `y = □·x + □` avec les deux trous dans la loi (écrire la loi, c'est
répondre). Pas de décalage : pas de chasse.

**`choisir`** — réponse `{ choix }` parmi `item.options = [{ id, html, code, message }]`
(la bonne porte `code: null`), affichées dans un ordre tiré au hasard, en boutons
pleine largeur ; `attendu { choix }`. Juge : l'id attendu → juste ; sinon le code
et le message de l'option choisie. C'est la nature des étapes `LOI`, `GRANDEUR`,
`UNITE` des exercices (étape 3) : on la construit une fois.

## 4. Les gabarits de `G_AFFINE` (le contenu, à valider)

Nu : `x` de 1 à 5 (jamais 0 : l'ordonnée se déduit, elle ne se lit pas), `a ∈ [−4, 4]`
sans 0, `b ∈ [−6, 6]`. Habillé : `t` de 1 à 4 s, `g = 9,8`.

| Id | Donnée | Question | Attendu | Erreurs connues |
|---|---|---|---|---|
| `GN_AFFINE_TABLEAU` | tableau `(x, y)`, `y = a·x + b` | « Écris la loi » : `y = □·x + □` | `{ a, b }` | PENTE_UN_POINT `{ y(1), b }` (y/x au premier point, si b ≠ 0) · ORDONNEE_FAUSSE `{ a, y(1) }` (la première valeur prise pour b) |
| `GN_AFFINE_GRAPHE` | graphe, 4 points alignés, droite tracée jusqu'à l'axe | idem | `{ a, b }` | idem |
| `GN_AFFINE_NATURE` | tableau : affine (b ≠ 0), proportionnelle (b = 0), ou `y = a·x²` | **choisir** : « proportionnelle · affine, pas proportionnelle · ni l'une ni l'autre » | selon le tirage | AFFINE_A_TORT (affine ou proportionnelle choisie pour `x²`) · AFFINE_MANQUEE (« ni l'une ni l'autre » pour une affine ; **code à ajouter au registre**) · ORDONNEE_FAUSSE (proportionnelle pour b ≠ 0, ou affine pour b = 0) |
| `GH_AFFINE_TABLEAU_V` | tableau `(t, v)`, `v = g·t` (+ `v₀` une fois sur deux, lancer vers le bas) | « Écris la loi » : `v = □·t + □` (décimal, 2 %) | `{ 9,8, v₀ }` | PENTE_INVERSE `{ 1/g, v₀ }` · PENTE_UN_POINT `{ v(1), v₀ }` si v₀ ≠ 0 · ORDONNEE_FAUSSE `{ g, v(1) }` |
| `GH_AFFINE_GRAPHE_V` | graphe `v(t)`, points à t = 1…4, grille y de 10 en 10, droite tracée | idem, **5 %** | `{ 9,8, v₀ }` | idem |
| `GH_AFFINE_NATURE` | tableau `(t, v)` ou `(t, z)` (`z = ½·g·t²`) | **choisir** : proportionnelle · affine, pas proportionnelle · ni l'une ni l'autre | selon la loi | AFFINE_A_TORT (`z(t)` prise pour affine : c'est l'entrée vers la fonction carré, dite dans la correction) · AFFINE_MANQUEE · ORDONNEE_FAUSSE |

Corrections : « pente = (y₂ − y₁)/(x₂ − x₁) = … », « ordonnée = y₁ − a·x₁ = … »,
et pour `x²` : « les accroissements 3, 5, 7 ne sont pas constants : y grandit
avec x² ». Messages avec les lettres de l'item.

## 5. Les gabarits de `G_UNITES`

Valeurs qui tombent juste. Nu : la conversion seule ; habillé : la même dans
une situation de chute, ou l'homogénéité d'une formule.

| Id | Énoncé | Attendu | Erreurs connues |
|---|---|---|---|
| `GN_KMH_MS` | « v = 90 km/h. En m/s ? » (36, 54, 72, 90, 108) | 25 | ×3,6 → 324 KMH_MS_INVERSE · ÷36 → 2,5 PUISSANCE_DIX |
| `GN_MS_KMH` | « v = 20 m/s. En km/h ? » (10, 15, 20, 25, 30) | 72 | ÷3,6 → 5,56 KMH_MS_INVERSE · 720 et 7,2 PUISSANCE_DIX |
| `GN_MS_S` | « t = 250 ms. En s ? » (50 à 950, par 50) | 0,25 | 250 MS_S · 2,5 et 0,025 PUISSANCE_DIX |
| `GN_CM_M` | « d = 150 cm. En m ? » | 1,5 | 15 et 0,15 PUISSANCE_DIX |
| `GN_KM_M` | « d = 2,5 km. En m ? » | 2 500 | 250 et 25 000 PUISSANCE_DIX |
| `GH_IMPACT_KMH` | « Une pierre touche le sol à v = 20 m/s. En km/h ? » | 72 | comme `GN_MS_KMH` |
| `GH_CHRONO_S` | « Le chronomètre affiche 250 ms. En s ? » | 0,25 | comme `GN_MS_S` |
| `GH_HOMOGENEITE` | **choisir** : « Laquelle de ces formules donne des secondes ? » (ou des m/s, ou des mètres) ; options dessinées par `motifHtml` | `√(2z/g)` (resp. `√(2·g·z)`, `½·g·t²`) | HOMOGENEITE_FAUSSE pour chaque autre, avec l'unité qu'elle donne vraiment dans le message (`2z/g` : des s² ; `√(2z·g)` : des m/s ; `g·t` : des m/s) |

Les conversions sont des items **calculer** (champ décimal, exact en nu, 2 % en
habillé) ; l'homogénéité est un item **choisir**.

## 6. Le rendu

- `trous.js` : `rendreAffine` (la loi avec deux trous : entiers avec signe en nu,
  champs décimaux en habillé) et `rendreChoix` (boutons pleine largeur, comme
  les formes, sans trou). `saisie.js` : dispatch, consignes, messages vides.
- L'énoncé d'un item porte son tableau ou son graphe (`enonceHtml`), rendu par
  `graphes.js` ; CSS : `.valeurs` (tableau serré, chiffres alignés), `.graphe`
  (SVG pleine largeur, couleurs par variables, grille discrète, points et droite
  en accent). Vérifié à 390 px, clair et sombre, captures lues.

## 7. L'engin, le registre, les tests

- `gestes.js` : `gabarits_nus`/`habilles` remplis pour les deux gestes ;
  `AFFINE_MANQUEE` ajouté à `G_AFFINE`. `choisirItemGeste` ne change pas.
- `test/graphes.test.js` ; `test/gabarits-physique.test.js` étendu aux natures
  `affine` et `choisir` (cent tirages : erreurs distinctes de la juste, chaque
  code reconnu, valeurs qui tombent juste, options distinctes) ;
  `test/natures.test.js` (les deux natures) ; les tests existants inchangés.
- Vérification visuelle : tableau et loi à trous (nu), graphe nu, graphe habillé
  avec champs décimaux, « proportionnelle · affine · ni », conversion,
  homogénéité avec formules dessinées, onglet Gestes (plus de « Bientôt »).

## Hors périmètre

La fiche, les exercices E1 à E7, le routage, les planètes, la page parent
nu/habillé, le bonus de poids. L'arrêt du brief (test sur téléphone d'une
isolation sous racine) reste à faire, indépendamment.
