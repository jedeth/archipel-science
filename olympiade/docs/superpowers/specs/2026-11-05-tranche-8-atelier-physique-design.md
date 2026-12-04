# Tranche 8 — l'atelier des gestes de physique (étape 2 du brief, première moitié)

> Écrite le 05/11/2026, validée section par section par Jérôme le même jour
> (« ajoute y² = a·x en forme nue, le reste tout me va »).
> Brief : §4.2, §5.1 à §5.3, §8, §9, §11, §13 (étape 2). Décisions du 05/11 : étape 2
> livrée en deux tranches (8 : atelier + trois gestes algébriques ; 9 : loi affine et
> unités) ; formes nues à coefficients numériques ; entrée « Gestes » en quatrième
> onglet ; dans l'atelier, forme nue d'abord puis mélange.

## 1. Ce qu'on construit, ce qui ne bouge pas

**On construit** : les gabarits nus et habillés de `G_PROD_QUOT`, `G_CARRE` et
`G_ISOLER_CARRE` avec leurs tables d'erreurs (`client/js/gabarits-physique.js`) ;
deux natures de réponse nouvelles, `isoler` (une forme choisie + des trous entiers,
et parfois une valeur à calculer) et `calculer` (un nombre) ; le rendu des racines
et fractions (`client/js/formules.js`) ; l'onglet **Gestes** (la liste des seize
gestes, leur état, « sert dans : chute libre », un bouton « S'entraîner ») ; le
tirage de l'atelier d'un geste (`choisirItemGeste` dans `adaptatif.js`).

**Ne bouge pas** : l'écran Jouer, la Carte, le défi, les devoirs, le dragon, la
page parent (elle distinguera nu/habillé à l'étape 6), le serveur, la progression
(version 2, aucun champ nouveau). Les 318 tests restent verts tels quels : c'est
la preuve que l'algèbre est à l'identique.

**Condition de sortie** : l'arrêt du brief — Côme (ou Jérôme) saisit sur son
téléphone une isolation sous racine, `t = √(2z/g)`, et c'est confortable.

## 2. Les natures `isoler` et `calculer`

Une réponse `isoler` est `{ forme, coefficients, valeur? }` ; une réponse
`calculer` est `{ valeur }`. Le registre `natures.js` est généralisé d'un cran
(décision de l'étape 0) : chaque nature expose `cle`, `html`, `decaler`, et les
natures physiques une `juger(item, reponse, table)` ; `diagnostiquer` délègue à
`juger` quand elle existe, sinon applique la règle polynomiale actuelle. Les
quatre natures d'algèbre gardent `versPolynome`, dont `cle` se déduit.

**`isoler`** — Les formes sont **celles du gabarit** (pas les `FORMES` globales de
l'algèbre) : chacune a un `motif` (jetons, avec deux jetons nouveaux : racine et
fraction), une `structure` (un mot : `racine_tout`, `sans_racine`, `racine_num`,
`inverse`, `produit`, `quotient`…), une fonction `fraction(coefficients)` qui
dit quel rationnel la forme vaut, et un `code` : l'erreur que cette forme
révèle quand on la choisit à tort.

- `cle(reponse)` = `structure` + la fraction **réduite** : `√(2y/8)` et `√(y/4)`
  ont la même clé. Le juge accepte donc une écriture non simplifiée, et le
  message de retour ajoute une ligne « (on peut simplifier : √(y/4)) ».
- `juger` : clé = clé de l'attendu → juste ; sinon une entrée de la table
  (`erreursConnues`) de même clé → son code et son message ; sinon forme ≠ forme
  attendue → le `code` de la forme choisie ; sinon `CALCUL`.
- Si l'item porte des `valeurs` (forme habillée avec calcul), la forme est jugée
  d'abord ; forme juste et valeur fausse → `erreurs_numeriques` du gabarit (les
  mêmes codes, en version numérique), sinon `CALCUL` ; les deux justes → juste.
- `decaler(reponse, d)` décale le premier coefficient (jamais à 0) : les
  bouche-trous de la chasse l'erreur viennent de là, sans rien changer à
  `chasse.js`.

**`calculer`** — `cle` = la valeur arrondie à `PHYSIQUE_CHIFFRES_SIGNIFICATIFS` ;
`juger` compare à l'attendu avec la tolérance relative `PHYSIQUE_TOLERANCE`
(2 %), puis à chaque entrée de la table avec la même tolérance ; sinon `CALCUL`.
Un gabarit nu attend un entier (champ `inputmode="numeric"`, juge exact) ; un
gabarit habillé un décimal (`inputmode="decimal"`, virgule ou point, unité
affichée après le champ). **Pas de chasse l'erreur sur `calculer`** : quatre
valeurs dont une juste serait le QCM de calcul que le brief interdit (§15).

## 3. Les gabarits (le contenu, à valider ligne à ligne)

Même moule que l'algèbre : `id`, `competences`, `habille`, `sens`, `modes`,
`tirer`, `construire`, `erreursConnues`, `correction`, plus `formes` et, pour
les habillés avec calcul, `valeurs` (les grandeurs tirées, avec unité) et
`erreursNumeriques(item)`. `g` vaut `CONFIG.G_TERRE = 9.8`. Les tirages sont
faits pour que les valeurs tombent juste (`z = 4,9·n²` donne `t = n`).

### G_PROD_QUOT — isoler dans un produit ou un quotient

| Id | Énoncé | Attendu | Formes (✔ la juste, sinon le code révélé) |
|---|---|---|---|
| `GN_PROD_K` (nu) | `y = k·x`, k ∈ [2, 9]. Isole x. | `x = y/k` | `x = y/□` ✔ · `x = □·y` PRODUIT_AU_LIEU_QUOTIENT · `x = □/y` QUOTIENT_INVERSE |
| `GN_QUOT_K` (nu) | `y = x/k`. Isole x. | `x = k·y` | `x = □·y` ✔ · `x = y/□` QUOTIENT_AU_LIEU_PRODUIT · `x = □/y` QUOTIENT_INVERSE |
| `GN_QUOT_A` (nu) | `y = a/x`, a ∈ {6, 8, 10, 12, 15, 20}. Isole x. | `x = a/y` | `x = □/y` ✔ · `x = y/□` QUOTIENT_INVERSE · `x = □·y` PRODUIT_AU_LIEU_QUOTIENT |
| `GH_PROD_T` (habillé) | `v = g·t`. Isole t, puis calcule-le pour v = 9,8·n m/s (n ∈ [1, 6]) et g = 9,8 m/s². | `t = v/g`, t = n s | `t = v/g` ✔ · `t = g/v` QUOTIENT_INVERSE · `t = v·g` PRODUIT_AU_LIEU_QUOTIENT ; numériques : g/v, v·g |
| `GH_PROD_G` (habillé) | `v = g·t`. Isole g, puis calcule-le pour v = 9,8·n m/s et t = n s. | `g = v/t`, 9,8 m/s² | `g = v/t` ✔ · `g = t/v` QUOTIENT_INVERSE · `g = v·t` PRODUIT_AU_LIEU_QUOTIENT |
| `GH_QUOT_D` (habillé) | `v = d/t`. Isole t, puis calcule-le pour d = v·n m (v ∈ [5, 30], n ∈ [2, 9]). | `t = d/v`, n s | `t = d/v` ✔ · `t = v/d` QUOTIENT_INVERSE · `t = d·v` PRODUIT_AU_LIEU_QUOTIENT |
| `GH_ISOLER_G` (habillé) | `z = ½·g·t²`. Isole g. (brief §5.3 : c'est un geste de produit-quotient) | `g = 2z/t²` | `g = □·z/t²` ✔ (2) · `g = □·z·t²` PRODUIT_AU_LIEU_QUOTIENT · `g = t²/(□·z)` QUOTIENT_INVERSE ; coefficient 1 → DEMI_MAL_PASSE (code emprunté à G_ISOLER_CARRE, à confirmer) |

Les trois formes habillées sans trou numérique (`t = v/g`…) sont un choix de
structure seul ; c'est le calcul qui suit qui fait écrire. **Décidé** : un item
habillé de ce geste couple l'isolation et le calcul (sinon il se réduirait à
trois boutons).

### G_CARRE — manier un carré avec coefficient

| Id | Énoncé | Attendu | Erreurs connues |
|---|---|---|---|
| `GN_CARRE_EVAL` (nu, entier) | `y = k·x²`, k ∈ [2, 9]. Calcule y pour x = n, n ∈ [2, 9]. | k·n² | k·n CARRE_OUBLIE · (k·n)² CARRE_SUR_PRODUIT |
| `GN_DEMI_EVAL` (nu, entier) | `y = ½·k·x²`, k ∈ {2, 4, 6, 8, 10}. Calcule y pour x = n. | ½·k·n² | k·n² DEMI_OUBLIE · ½·k·n CARRE_OUBLIE · ½·(k·n)² CARRE_SUR_PRODUIT · (½·k)²·n² CARRE_DU_DEMI |
| `GN_CARRE_FOIS` (nu, entier) | `y = k·x²`. Si x est multiplié par m (m ∈ {2, 3, 4}), y est multiplié par □. | m² | m CARRE_OUBLIE |
| `GH_CHUTE_Z` (habillé, décimal) | `z = ½·g·t²`. Une balle lâchée tombe pendant t = n s (n ∈ [1, 6]), g = 9,8. Calcule z. | 4,9·n² m | g·t² DEMI_OUBLIE · ½·g·t CARRE_OUBLIE · ½·(g·t)² CARRE_SUR_PRODUIT · (½·g)²·t² CARRE_DU_DEMI |
| `GH_EC` (habillé, décimal) | `Ec = ½·m·v²`, m ∈ [1, 9] kg (ou dixièmes), v ∈ [2, 30] m/s. Calcule Ec. | ½·m·v² J | mêmes quatre erreurs |

### G_ISOLER_CARRE — isoler sous un carré, puis prendre la racine

Quatre formes communes à tous les gabarits du geste (même squelette en nu et en
habillé, c'est le but) :

- `racine_tout` : `x = √(□·y / □)` — ✔
- `sans_racine` : `x = □·y / □` — RACINE_OUBLIEE
- `racine_num` : `x = √(□·y) / □` — RACINE_PARTIELLE
- `inverse` : `x = √(□ / (□·y))` — QUOTIENT_INVERSE

| Id | Énoncé | Attendu (fraction) | Erreurs de coefficients, forme juste |
|---|---|---|---|
| `GN_ISOLER_K` (nu) | `y = k·x²`, k ∈ [2, 9], x positif. Isole x. | 1/k | — (autre chose : CALCUL) |
| `GN_ISOLER_DEMI` (nu) | `y = ½·k·x²`, k ∈ {2, 4, 6, 8, 10}, x positif. Isole x. | 2/k (réduit accepté) | 1/k FACTEUR_2_OUBLIE · 1/(2k) DEMI_MAL_PASSE |
| `GH_ISOLER_T` (habillé) | `z = ½·g·t²`. Isole t ; puis calcule-le pour z = 4,9·n² m (n ∈ [1, 6]). | `t = √(2z/g)` : 2/1 ; t = n s | 1/1 FACTEUR_2_OUBLIE · 1/2 DEMI_MAL_PASSE ; numériques : 2z/g, √(z/g), √(2z)/g, √(g/2z), √(z/2g) |
| `GN_ISOLER_Y2` (nu) | `y² = a·x`, a ∈ [2, 9], y positif. Isole y. | `y = √(a·x)` : a/1 | formes (second squelette, sans quotient) : `√(□·x)` ✔ · `□·x` RACINE_OUBLIEE · `√(□)·x` RACINE_PARTIELLE ; autre coefficient : CALCUL |
| `GH_ISOLER_V` (habillé) | `v² = 2·g·z`. Isole v ; puis calcule-le pour z = n m. | `v = √(2·g·z)` ; √(19,6·n) m/s | même squelette que `GN_ISOLER_Y2` : `√(□·g·z)` ✔ · `□·g·z` RACINE_OUBLIEE · `√(□·g)·z` RACINE_PARTIELLE ; 1 → FACTEUR_2_OUBLIE |

Le geste a donc **deux squelettes** de formes : avec quotient (`GN_ISOLER_K`,
`GN_ISOLER_DEMI`, `GH_ISOLER_T`) et sans (`GN_ISOLER_Y2`, `GH_ISOLER_V`) ; chaque
forme nue a sa jumelle habillée, c'est ce qui rend les deux formes comparables.

Chaque correction nomme les étapes (« on passe le ½ : 2z = g·t² ; on divise par
g ; on prend la racine, t positif ») et la dernière ligne est la **lucarne** du
brief : « x² = a a deux solutions, √a et −√a ; ici x est un temps, on garde la
positive ».

## 4. Le rendu : `formules.js`, `trous.js`, `saisie.js`, `style.css`

- **Deux jetons nouveaux** dans un motif : `{ racine: [jetons] }` et
  `{ frac: { num: [jetons], den: [jetons] } }`, emboîtables. `rendreMotif`
  (`trous.js`) délègue les jetons objets à `formules.js`, qui lui rend la main
  pour l'intérieur (les trous restent ceux de `trous.js`). Les lettres et le
  `²` restent des jetons texte.
- **`formules.js`** : `rendreJeton(cible, jeton, rendreInterieur)` pour le DOM ;
  `motifHtml(motif, { trou: '□' })` pour les **boutons de forme** (la structure
  avec des cases) et pour `html` des natures (les coefficients remplis) ;
  `formaterNombre(x, chiffres)` (virgule française, `−` typographique) ;
  `lireNombre(texte)` (virgule ou point, sinon `null`).
- **CSS** : `.racine` (un `√` en `::before`, `border-top` sur l'intérieur),
  `.frac` (`inline-flex` en colonne, numérateur souligné). Boutons de forme à
  **pleine largeur** sur téléphone (quatre formes avec racine ne tiennent pas
  côte à côte). Vérifié à 390 px, clair et sombre, captures lues.
- **`saisie.js`** : `rendreSaisie` dispatche `isoler` → `rendreIsolation`
  (le choix de forme de `rendreFactorisation`, généralisé pour recevoir les
  formes de l'item, plus le champ de calcul s'il y a des `valeurs`) et
  `calculer` → `rendreCalcul` (un champ, l'unité, la précision attendue).
  `CONSIGNES` et `MESSAGES_VIDE` gagnent les deux natures.
- La chasse l'erreur fonctionne sur `isoler` sans changement : quatre
  isolations rendues par `motifHtml`, une juste.

## 5. L'engin et l'atelier

- `GABARITS_PHYSIQUE` (liste à part) ; `graphe.TOUS_GABARITS` les réunit ;
  `choisirItem` (algèbre) continue de ne voir que `GABARITS`. Les
  `gabarits_nus` / `gabarits_habilles` de `gestes.js` se remplissent, et
  `verifierRegistre` vérifie aussi la famille physique (gabarit cité existant,
  codes d'erreur de la table ⊂ `erreurs` du geste).
- **`choisirItemGeste(progression, hasard, code, options)`** : forme nue tant que
  la compétence compte moins de `ATELIER_NU_MIN = 3` tentatives nues, puis
  habillé avec la probabilité `ATELIER_PART_HABILLEE = 0.5` ; espacement des
  gabarits et des coefficients comme `choisirItem` ; mode par `choisirMode`
  (les modes admis du gabarit : `isoler` nu → trous ou chasse ; avec calcul ou
  `calculer` → trous seulement). Pour un geste **d'algèbre**, l'atelier est
  `choisirItem` restreint à `competences: [code]` (comme un devoir), donc
  réservé aux gestes d'un niveau ouvert.
- `enregistrerTentative` écrit déjà `forme: 'habillee'` quand l'item porte
  `habille` : rien à changer. `CONFIG` gagne `ATELIER_NU_MIN` et
  `ATELIER_PART_HABILLEE` ; les réglages de calcul (`G_TERRE`, `TOLERANCE`,
  `CHIFFRES_SIGNIFICATIFS`) vivent dans `REGLAGES`, avec les gabarits de
  physique (ajusté à l'exécution : `natures.js` ne peut pas importer
  `adaptatif.js` sans cycle ; l'item porte sa `tolerance`).

## 6. L'onglet Gestes et l'atelier à l'écran

- Quatrième onglet **Gestes**, entre Carte et Réglages. Une ligne par geste,
  famille par famille (Algèbre, puis Physique) : nom, état (« pas encore »,
  « 60 % sur 5 », « maîtrisée », comme la Carte), « sert dans : chute libre »
  quand `modelesDuGeste` n'est pas vide, « conseillé avant : … » pour les
  prérequis non maîtrisés (une indication, jamais un verrou), et le bouton
  **S'entraîner** — absent (« bientôt ») pour `G_AFFINE` et `G_UNITES`, et
  « niveau N verrouillé » pour un geste d'algèbre d'un niveau fermé.
- **S'entraîner** ouvre l'écran Jouer avec un bandeau « Atelier : isoler sous un
  carré — Quitter l'atelier » (le mécanisme du bandeau de devoir, `etat.perimetre`
  gagne `geste`). Même boucle, même série de 10, même bilan, même dragon.
  Quitter revient au tirage ordinaire.

## 7. Les tests et la vérification

- `test/gabarits-physique.test.js` : pour chaque gabarit, cent tirages : la
  clé de chaque erreur diffère de celle de l'attendu, `diagnostiquer` reconnaît
  chaque erreur de la table par son code (et chaque erreur numérique, à la
  tolérance près), `correction` non vide, les valeurs tombent juste ; une
  écriture non réduite est acceptée ; une forme fausse sans entrée de table
  rend le code de la forme.
- `test/natures.test.js` (nouveau) : `cle` et `juger` d'`isoler` et de
  `calculer`, tolérance, virgule, entier exigé en nu ; les quatre natures
  d'algèbre inchangées. `test/formules.test.js` : `motifHtml`, `formaterNombre`,
  `lireNombre`. `test/adaptatif.test.js` : `choisirItemGeste` (nu d'abord,
  mélange ensuite, modes admis, espacement). `test/graphe.test.js` : registre
  complet, gabarits cités existants.
- Les 318 tests actuels, **non modifiés**, restent verts.
- Vérification visuelle : serveur de test (port 3456, données à part),
  Playwright à 390 px clair et sombre : la saisie de `GN_ISOLER_DEMI` (quatre
  boutons de forme, racine, fraction, trous), `GH_ISOLER_T` avec son champ de
  calcul, l'onglet Gestes, le bandeau d'atelier ; chaque capture lue.
- **Arrêt** (brief) : test sur téléphone de la saisie d'une isolation sous racine
  par l'élève, avant la tranche 9.

## Hors périmètre

`G_AFFINE`, `G_UNITES` (tranche 9) ; l'accueil à portes, la fiche, les exercices
de physique, le routage (étapes 3 et 4) ; la page parent nu/habillé (étape 6) ;
le bonus de poids par modèle ; les tuiles pour la physique (écartées à l'étape 0).
