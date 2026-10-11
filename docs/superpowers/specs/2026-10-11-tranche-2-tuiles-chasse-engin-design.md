# Tranche 2 — tuiles, chasse l'erreur, engin : conception courte

> Écrite le 11/10/2026, après cadrage avec Jérôme. Elle s'appuie sur la
> conception générale (`2026-10-09-exerciseur-algebre-design.md`) et ne
> reprend que ce que la tranche change. Le brief (`docs/brief-exerciseur-algebre.md`)
> reste la référence pédagogique, §4 (modes de saisie) et §7 (engin).

## Ce qu'on construit

Les deux modes de saisie manquants, **tuiles** et **chasse l'erreur**, le
**choix du mode par l'engin**, le **rappel espacé** des compétences
maîtrisées, et un **réglage de mode forcé** sur l'appareil. Rien d'autre :
pas de créature, pas de niveau 5, pas de mode défi, pas de page parent.

## Décisions de cadrage

- **Un seul juge.** Chaque mode rend la réponse de l'élève dans la forme que
  les trous rendent déjà : un polynôme pour un développement, et pour une
  factorisation un couple forme + coefficients (trous, chasse) ou une liste
  de facteurs (tuiles). `diagnostiquer` juge tout ; il n'a pas de branche
  par mode. Les compteurs d'erreurs montent de la même façon dans les trois
  modes.
- **Tuiles-facteurs en factorisation.** Les tuiles d'une factorisation sont
  des facteurs ; l'élève assemble un produit. Les deux sens ont les trois
  modes.
- **Mode forcé dans les réglages.** Un sélecteur « engin / trous / tuiles /
  chasse », mémorisé sur l'appareil, « engin » par défaut. Il sert à Jérôme
  pour voir chaque mode, et à l'élève s'il veut choisir ; l'engin reprend
  la main dès qu'on revient à « engin ».
- **Matériel dérivé de l'item et de la graine.** Le jeu de tuiles et les
  quatre propositions sont des fonctions pures de l'item et du générateur :
  testables en Node, rejouables.

## 1. Modules

```
client/js/tuiles.js    preparerTuiles(item, hasard), rendreTuiles(conteneur, tuiles, item, surValider)
client/js/distracteurs.js candidatsFaux(item), formesVoisines(item)
client/js/chasse.js    preparerChasse(item, hasard), rendreChasse(conteneur, propositions)
client/js/erreurs.js   diagnostiquer accepte une liste de facteurs
client/js/adaptatif.js choisirMode, poids de rappel, CONFIG enrichi, item.mode posé par choisirItem
client/js/interface.js dispatch sur item.mode, consignes, annotation de la chasse, réglage du mode
client/index.html      le sélecteur de mode dans les réglages
client/style.css       .tuile, .tuile[aria-pressed], .tuile:disabled, .reponse-tuiles, .proposition, .annotation
test/tuiles.test.js, test/chasse.test.js, ajouts dans erreurs, adaptatif
```

**Contrat d'un rendu de saisie** (déjà celui des trous) : l'objet renvoyé a
`lire()` qui donne la réponse ou `null` si rien n'est saisi, `focus()`, et
en option `apresVerdict(diagnostic)` que l'interface appelle après le
jugement si la méthode existe. Après validation, l'interface désactive tous
les `input` et `button` du conteneur, ce qui fige aussi tuiles et
propositions.

## 2. Tuiles

### Le matériel : `preparerTuiles(item, hasard)`

Renvoie `{ tuiles }` : un tableau mélangé de `{ id, html, juste, valeur, cle }`.
`valeur` est un polynôme à un seul monôme (développement) ou un facteur
`{ base, exposant }` (factorisation). `cle` est une chaîne canonique qui
sert au dédoublonnage et à la règle « une tuile par monôme ».

**Développement.** Tuiles justes : un monôme par terme non nul de
`item.attendu`. Distracteurs, dans cet ordre, dédoublonnés, jamais égaux à
une tuile juste :
1. chaque terme d'une réponse fausse de `gabarit.erreursConnues(item)` qui
   n'est pas une tuile juste (le `3x` du double produit à moitié oublié, le
   `x² + 9` qui n'apporte rien) ;
2. l'opposé de chaque tuile juste (`−6x`, `−9`).

Les « réponses fausses » de la règle 1 sont les candidats faux du module
`distracteurs.js` : la table du gabarit, et pour le développement d'une
identité remarquable les deux autres identités développées (c'est ainsi
que x² − 9 reçoit `6x` et `−6x`).

Plafond `CONFIG.TUILES_DISTRACTEURS_MAX` (4), minimum deux distracteurs
garantis par la règle 2 dès qu'il y a au moins deux termes ; pour un attendu
à un seul terme (impossible dans les gabarits actuels) on ajoute l'opposé et
le même monôme au coefficient +1.

**Factorisation.** Tuiles justes : un facteur par élément de
`item.attendu.facteurs`, un carré étant une seule tuile d'exposant 2
(`(x + 3)²`). Distracteurs, même ordre et même plafond :
1. les facteurs des réponses fausses de la table, assemblés par
   `assembler(item, e.reponse)`, qui ne sont pas des tuiles justes ;
2. pour chaque facteur linéaire juste, le même avec le second terme opposé
   (`(x − 3)` pour `(x + 3)`, `(x − 3)²` pour `(x + 3)²`) ; pour un entier
   `k`, l'entier `k − 1` s'il vaut au moins 3, sinon `k + 1` ;
3. puis le premier terme opposé de chaque facteur linéaire (`(−x + 3)`),
   pour qu'un gabarit à table courte (x(…)) ait toujours deux distracteurs.

Les candidats de la règle 1 comprennent les formes voisines de
`distracteurs.js` : les diviseurs de k, x sorti sans k, les deux autres
identités.

Égalité de deux facteurs : même exposant et bases égales au sens de `egal`.

### Le rendu : `rendreTuiles(conteneur, tuiles, item, surValider)`

Deux zones : `.reponse-tuiles` en haut, la réponse en construction affichée
comme une expression (`versHtml` de la somme ou du produit, « … » si vide) ;
`.tuiles` en dessous, un `button.tuile` par tuile, `aria-pressed` quand
posée. Toucher pose, retoucher enlève.

- Développement : **une tuile par monôme**. Poser `−6x` quand `6x` est posée
  fait l'échange. La réponse est donc toujours un polynôme réduit. Un monôme
  laissé vide est une réponse (x² − 9 n'a pas de terme en x).
- Factorisation : une tuile dont le produit avec les tuiles posées dépasse
  le degré 2 est **désactivée** (`disabled`) tant que c'est le cas. Le
  moteur ne lève donc jamais d'exception. Deux entiers peuvent être posés
  ensemble (`2 × 3 × (x + 1)` est une factorisation, le juge tranche).

`lire()` : développement, la somme des tuiles posées (`polynome`) ;
factorisation, le tableau des facteurs posés. Aucune tuile posée → `null`,
et l'interface affiche « Pose au moins une tuile. » sans juger, comme pour
un trou vide.

## 3. Chasse l'erreur

### Le matériel : `preparerChasse(item, hasard)`

Renvoie `{ propositions, nbNommees }`. `propositions` : quatre
`{ id, html, juste, reponse, code, message }` mélangés ; la juste a
`code: null`.

- La juste : `reponse = item.attendu` (polynôme) ou
  `{ forme: item.attendu.forme, coefficients: item.attendu.coefficients }`,
  que `attenduFactorise` fournit déjà.
- Les fausses : les entrées de `gabarit.erreursConnues(item)` dans l'ordre
  de la table, en gardant la première de chaque classe d'égalité par
  développement, et en écartant celles égales à la juste. On prend les trois
  premières ; `nbNommees` compte celles retenues.
- Bouche-trou si moins de trois : une erreur de calcul fabriquée, code
  `CALCUL`, message « celle-ci a une erreur de calcul sur le coefficient de
  x ». Développement : le coefficient de x de la juste décalé de ±1 (tiré au
  générateur). Factorisation : le second terme du premier facteur linéaire
  décalé de ±1, sous la même forme. Vérifié différent des propositions déjà
  prises ; si le premier décalage tombe sur une proposition existante, on
  prend l'autre signe, puis ±2.

Le HTML d'une proposition est `versHtml(reponse)` pour un polynôme,
`versHtml(assembler(item, reponse))` pour une factorisation.

### Le rendu : `rendreChasse(conteneur, propositions)`

Quatre `button.proposition` empilés, pleine largeur, une expression chacun.
Toucher sélectionne (`aria-pressed`), Valider confirme : deux gestes, pour
qu'un tapotement raté ne compte pas. `lire()` renvoie la `reponse` de la
proposition sélectionnée, `null` sinon (« Choisis une proposition. »).

`apresVerdict(diagnostic)` annote chaque proposition sur place, dans un
`p.annotation` sous le bouton : la juste « C'est celle-ci. » en vert ;
chaque fausse « Celle-ci : » suivi de son message, « Ton choix : » pour
celle que l'élève avait choisie, dont le cadre garde la couleur du verdict. L'élève voit les quatre
nommées, réussite ou non. Le bandeau de retour habituel s'affiche en plus.

### Le jugement

La `reponse` choisie passe par `diagnostiquer` telle quelle. Une fausse
donne l'erreur nommée de la table, et le compteur de cette erreur monte
pour la compétence, comme si l'élève l'avait produite.

### La garde

La chasse n'est proposée que si `nbNommees >= CONFIG.CHASSE_MIN_ERREURS_NOMMEES`
(2), donc au plus un bouche-trou. L'engin et le mode forcé retombent sur
les tuiles sinon. Avec les formes voisines, tous les gabarits sont
éligibles sauf N3_FACT_X, N4_DIFF_DEV quand a = 1 (dès que a ≥ 2, CARRE_COEF
s'ajoute à DIFF_SIGNE) et les items de niveau 1 où k = −1 (une seule erreur
nommée) : pour eux, l'engin donne des tuiles.

## 4. Le juge : une liste de facteurs

`diagnostiquer(item, reponse)` en factorisation accepte, en plus de
`{ forme, coefficients }`, un **tableau de facteurs** (le résultat de
`assembler`). Même règle :
- développé égal à l'énoncé et `estFactorisee` → juste ;
- égal mais non factorisé → `FACT_INCOMPLETE` (poser `2` et `(2x + 4)` pour
  4x + 8) ;
- sinon la première erreur connue dont le développement de
  `assembler(item, e.reponse)` est égal au développement de la réponse,
  **sans** condition de même forme (il n'y a pas de forme choisie) ;
- sinon `CALCUL`. Jamais `RECO_FORME` pour une liste de facteurs.

Le chemin forme + coefficients ne change pas.

## 5. L'engin

### `CONFIG`, ajouts

```
TUILES_DISTRACTEURS_MAX: 4,     // distracteurs au plus dans un jeu de tuiles
CHASSE_MIN_ERREURS_NOMMEES: 2,  // erreurs nommées distinctes pour proposer la chasse
MODE_MIN_TENTATIVES: 3,         // en dessous, toujours les trous
MODE_TUILES_DES: 0.5,           // taux à partir duquel l'engin propose les tuiles
MODE_CHASSE_DES: 0.8,           // taux à partir duquel il propose la chasse
RAPPEL_JOURS: 3,                // tranche de jours sans pratique
RAPPEL_PAR_PALIER: 0.1,         // poids ajouté par tranche à une compétence maîtrisée
RAPPEL_MAX: 0.5,                // plafond du poids de rappel
```

### `choisirMode(progression, item, hasard, modeForce = null)`

1. Si `modeForce` est `'trous'`, `'tuiles'` ou `'chasse'`, c'est le mode
   demandé, soumis à la garde de la chasse seulement.
2. Sinon on prend l'état (`etatCompetence`) de la compétence de l'item au
   taux le plus bas : maîtrisée → tirage équiprobable entre les trois ;
   moins de `MODE_MIN_TENTATIVES` tentatives ou taux < `MODE_TUILES_DES` →
   trous ; taux < `MODE_CHASSE_DES` → tuiles ; sinon chasse.
3. Garde : chasse retenue mais `preparerChasse(item, hasard).nbNommees`
   sous le seuil → tuiles.

`choisirItem(progression, hasard, { modeForce, maintenant } = {})` appelle
`choisirMode` et pose `item.mode`. `construireItem` continue de poser
`'trous'` par défaut.

### Le rappel espacé

`poids(progression, code, maintenant)` : pour une compétence maîtrisée,
`POIDS_RAPPEL + RAPPEL_PAR_PALIER × ⌊jours / RAPPEL_JOURS⌋`, plafonné à
`RAPPEL_MAX`, où `jours` est le nombre de jours entre `maintenant` et la
date de la dernière tentative de la fenêtre. `maintenant` vient de
`choisirItem` (par défaut `Date.now()`), injectable pour les tests. Une
compétence non maîtrisée garde `(1 − taux) + POIDS_PLANCHER`.

### Compatibilité

Une progression de tranche 1 se charge telle quelle : les tentatives ont
déjà `mode` et `date`. Aucun champ nouveau dans la progression, `version`
reste 1.

## 6. Interface et réglages

- `nouvelItem` lit `etat.modeForce`, appelle `choisirItem(progression,
  hasard, { modeForce })`, puis dispatche sur `item.mode` : trous (rendus
  existants), `rendreTuiles(conteneur, preparerTuiles(item, hasard).tuiles,
  item, valider)`, `rendreChasse(conteneur, preparerChasse(item,
  hasard).propositions)`.
- Consignes : trous « Développe et réduis : » / « Factorise : » ; tuiles
  « Développe et réduis, avec les tuiles : » / « Factorise, avec les
  tuiles : » ; chasse « Laquelle est juste ? » dans les deux sens, l'énoncé
  restant affiché avec son verbe (« Développer : », « Factoriser : »).
- Après `diagnostiquer`, si `etat.saisie.apresVerdict` existe, l'interface
  l'appelle avec le diagnostic, avant `afficherRetour`.
- Réglages : `<select id="reglage-mode">` avec « L'engin choisit » (valeur
  `engin`), « À trous », « Tuiles », « Chasse l'erreur », placé après le nom
  de l'application. Mémorisé dans `localStorage` sous `algebre.modeForce` ;
  `engin` ou absent → `null`. Lu au démarrage et à chaque changement ;
  s'applique à l'item suivant, jamais à celui en cours.
- Styles : tuiles en boutons larges (hauteur ≥ 44 px, police de
  l'expression), posées en couleur d'accent, désactivées estompées ;
  propositions pleine largeur empilées ; annotation en petit sous chaque
  proposition, verte pour la juste. Clair et sombre par les variables
  existantes. Aucune dépendance.

## 7. Tests et vérification

Tests en Node (`npm test`), générateur à graine fixe partout.

- `test/tuiles.test.js` : tuiles justes = termes attendus (dév.) et facteurs
  attendus avec un carré en une tuile (fact.) ; aucun distracteur égal à une
  tuile juste ; plafond respecté ; au moins deux distracteurs ; générique
  sur tous les gabarits × 100 tirages : pas de doublon par `cle`, somme ou
  produit des tuiles justes égal à l'attendu, aucune exception.
- `test/chasse.test.js` : quatre propositions, une seule juste, distinctes
  par développement ; chaque fausse a un code et un message ; bouche-trou
  seulement si la table manque (gabarit factice à une erreur) ; générique
  sur tous les gabarits × 100 tirages : la juste passe le juge, aucune
  fausse n'est égale à la juste ; éligibilité exacte : N2 et N3_FACT_K
  oui, N3_FACT_X non.
- `test/erreurs.test.js`, ajouts : une liste de facteurs juste est jugée
  juste quelle que soit la forme ; `[2, (2x + 4)]` pour 4x + 8 →
  `FACT_INCOMPLETE` ; liste fausse connue → code de la table ; liste
  inconnue → `CALCUL` ; et sur tous les gabarits, la `reponse` de chaque
  proposition fausse de la chasse est nommée par le juge avec son propre
  code (hors bouche-trou).
- `test/adaptatif.test.js`, ajouts : échelle des modes sur des progressions
  fabriquées (0, 2, 5/10, 9/10 tentatives, maîtrisée) ; mode forcé ; garde
  de la chasse via un gabarit factice ; poids de rappel 0,1 → 0,2 à 3 jours
  → plafond 0,5 à 15 jours, et retour à 0,1 après une tentative du jour ;
  `item.mode` posé par `choisirItem` ; une progression de tranche 1 sans
  mode joue sans erreur.
- Rendu : pas de test unitaire du DOM, comme en tranche 1.

Vérification visuelle en Chromium sans écran, 390 px, clair et sombre, avec
le mode forcé : tuiles en développement et en factorisation (une tuile
désactivée visible, une réponse en construction) ; chasse avant et après
validation avec les quatre annotations ; le sélecteur dans les réglages et
le changement de mode à l'item suivant ; pas de défilement horizontal ;
aucune erreur console.

## Hors de cette tranche

Créature, niveaux 5 et 6 et bonus, mode défi, page parent et défi
hebdomadaire. Le temps de réponse reste mesuré en silence, jamais affiché.
