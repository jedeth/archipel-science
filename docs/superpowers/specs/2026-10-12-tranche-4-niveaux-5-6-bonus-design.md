# Tranche 4 — niveaux 5, 6 et bonus : conception courte

> Écrite le 12/10/2026, après cadrage avec Jérôme. Elle s'appuie sur la
> conception générale (`2026-10-09-exerciseur-algebre-design.md`) et sur
> celles des tranches 2 et 3, et ne reprend que ce que la tranche change.
> Brief : §3 (niveaux 5, 6, bonus), §4, §6, §7.

## Ce qu'on construit

Les gabarits des **niveaux 5 (reconnaissance), 6 (expressions composées
et produit nul) et bonus (forme canonique)**, avec deux natures de réponse
nouvelles (les solutions d'une équation, la forme canonique), un **registre
des natures** qui les fait connaître au juge et aux modes de saisie, et un
déblocage par prérequis. Rien d'autre : pas de mode défi, pas de page
parent.

## Décisions de cadrage

- **Une seule tranche** pour les trois niveaux : l'infrastructure (natures)
  n'est pensée qu'une fois.
- **Produit nul en exercices séparés** : les items COMPOSE factorisent, les
  items PRODUIT_NUL donnent une équation déjà factorisée.
- **Un registre des natures, un seul juge** (approche 1) : chaque nature
  dit comment ramener une réponse à un polynôme, l'afficher, la décaler ; le
  juge garde sa règle unique ; les gabarits déclarent les modes admis.
- **`COMPOSE_DEV_INUTILE` non implémentée** : impossible avec une saisie
  structurée (l'élève ne peut pas écrire un polynôme développé dans une
  forme). Dit ici une fois pour toutes.
- **`RECO_MANQUEE`** ajoutée aux codes du brief : répondre « aucune
  identité » à une vraie identité, miroir des deux erreurs nommées du
  brief. **`PRODUIT_NUL_COEF`** ajoutée : oublier de diviser par a.

## 1. Modules et couches

```
client/js/gabarits.js    NIVEAUX (5, 6, 7 bonus, prerequis), LIBELLES_COMPETENCES (+4), FORMES.aucune,
                         gabarits N5_*, N6_*, BONUS_CANONIQUE ; construireItem recopie formes, modes, enonceHtml
client/js/natures.js     NATURES[sens] = { versPolynome, html, decaler } ; natureDe(item)
client/js/erreurs.js     diagnostiquer par le registre, règles « aucune »
client/js/distracteurs.js  « aucune » voisine d'une identité au niveau 5
client/js/chasse.js      affichage, clé et bouche-trous par le registre
client/js/tuiles.js      refuse une nature non posable
client/js/adaptatif.js   niveauxDebloques par prerequis ; choisirMode respecte gabarit.modes
client/js/trous.js       rendreFactorisation(conteneur, item, surValider) avec formes ; rendreSolutions ; rendreCanonique
client/js/interface.js   dispatch par sens, enonceHtml, consignes
client/style.css         la Carte avec le bonus, le bouton « Aucune identité »
```

Couches : `hasard ← moteur ← gabarits ← natures ← erreurs ← distracteurs ←
tuiles, chasse ← adaptatif ← creature ← interface` ; `trous`, `stockage` ←
`interface`.

## 2. Les niveaux et le déblocage

`NIVEAUX` gagne :
- `{ numero: 5, titre: 'Reconnaissance', competences: ['RECO'] }`
- `{ numero: 6, titre: 'Expressions composées et produit nul', competences: ['COMPOSE', 'PRODUIT_NUL'] }`
- `{ numero: 7, titre: 'Bonus — forme canonique', competences: ['CANONIQUE'], prerequis: [4, 5], bonus: true }`

`LIBELLES_COMPETENCES` : `RECO: 'reconnaître une identité'`,
`COMPOSE: 'factoriser une expression composée'`, `PRODUIT_NUL: 'l’équation
produit nul'`, `CANONIQUE: 'la forme canonique'`. Onze compétences.

`niveauxDebloques` : un niveau s'ouvre quand tous ses `prerequis` (par
défaut `[numero − 1]`) sont ouverts et que toutes leurs compétences sont
maîtrisées ; `niveauxOuverts` reste mémorisé, jamais reverrouillé. Le
niveau 1 est toujours ouvert. La Carte affiche les sept niveaux, le bonus
en dernier avec son titre.

Le dragon : parts du catalogue, 11 compétences → stades à 2, 5, 8, 10, 11
compétences. Le stade mémorisé ne bouge pas.

`choisirMode` : après l'échelle (ou le mode forcé), si le mode n'est pas
dans `gabarit.modes`, on prend le mode admis le plus proche vers le bas :
chasse → tuiles → trous. La garde de la chasse s'applique ensuite.

## 3. Le niveau 5 : reconnaissance

Quatre gabarits sur `RECO`, sens `factoriser`, `formes: ['carre', 'diff',
'aucune']`, `modes: ['trous', 'chasse']`.

- `N5_RECO_CARRE_PLUS`, `N5_RECO_CARRE_MOINS`, `N5_RECO_DIFF` : a de 1 à 3,
  b de 1 à 9, premiers entre eux, `second: '1'`. Construction, tables et
  corrections des gabarits N4_*_FACT (réutilisées), plus l'erreur
  `{ reponse: { forme: 'aucune', coefficients: {} }, code: 'RECO_MANQUEE',
  message: 'C’est bien une identité : … Regarde le double produit.' }`.
- `N5_RECO_AUCUNE` : `piege` tiré parmi `somme` (x² + b², b de 1 à 9),
  `fauxCarre` (x² ± 2bx + c, b de 1 à 4, c de b² − 3 à b² + 3 sauf b²,
  c ≥ 1), `fauxDouble` (x² + cx + b², b de 1 à 4, c de 1 à 9 sauf 2b, signe
  tiré). Attendu : `{ forme: 'aucune', code, message }` avec
  `RECO_SOMME_CARRES` pour `somme`, `RECO_FAUX_CARRE` sinon. Table : les
  factorisations tentantes, (x ± b)² et (x + b)(x − b) selon le piège,
  avec le même code. `correction` : « (x − 3)² = x² − 6x + 9, pas 8 ».

`FORMES.aucune = { libelle: 'Aucune identité', trous: [], motif: [],
assembler: () => null }`. Les items sans `formes` explicite ont les six
formes historiques (jamais « aucune »).

Juge (dans `factoriser`, avant la règle générale) :
1. réponse « aucune » et attendu identité → `RECO_MANQUEE` (table) ;
2. réponse « aucune » et attendu « aucune » → juste ;
3. réponse forme et attendu « aucune » → la première erreur de la table qui
   coïncide, sinon `attendu.code` et `attendu.message`.

Chasse : « Aucune identité » est une proposition (`html` de la nature) ;
`formesVoisines` l'ajoute pour un item dont `formes` contient `aucune` et
dont l'attendu est une identité.

## 4. Le niveau 6

**COMPOSE**, sens `factoriser`, `formes: ['produit']`, modes par défaut.
Chaque item porte `enonceHtml` ; `enonce` est le polynôme développé.

- `N6_COMPOSE_DIFF` : `{ a, b, c, d }`, a et c de 1 à 3 avec a ≠ c, b et d
  de −5 à 5 sans 0, et b + d ≠ 0, b − d ≠ 0, pgcd(a + c, b + d) = 1,
  pgcd(a − c, b − d) = 1 (retirage sinon). Énoncé « (ax + b)² − (cx + d)² »,
  attendu `produit` `{ a: a + c, b: b + d, c: a − c, d: b − d }`. Table :
  `COMPOSE_SIGNE` = `{ a + c, b + d, a − c, b + d }` (le second terme de B
  non changé de signe). Correction : « A = …, B = …, A² − B² = (A + B)(A − B)
  = … ».
- `N6_COMPOSE_COMMUN` : `{ a, b, c, d, e, f, signe }`, a de 1 à 3, b de −5 à
  5 sans 0 et pgcd(a, b) = 1, c, e de 1 à 4, d, f de −6 à 6 sans 0, signe ±1,
  avec c + signe·e ≠ 0, d + signe·f ≠ 0 et pgcd(c + signe·e, d + signe·f) = 1.
  Énoncé « (ax + b)(cx + d) ± (ax + b)(ex + f) », attendu `produit`
  `{ a, b, c: c + signe·e, d: d + signe·f }`. Table : `COMPOSE_SIGNE` quand
  signe = −1 : `{ a, b, c − e, d + f }` ; quand signe = +1, l'inversion
  `{ a, b, c + e, d − f }` avec le même code. Correction : « facteur commun
  (ax + b) ; reste (cx + d) ± (ex + f) = … ».

**PRODUIT_NUL**, sens `resoudre`, `modes: ['trous', 'chasse']`.
`N6_PRODUIT_NUL` : `{ r1, r2, a1, a2 }`, r1 ≠ r2 de −9 à 9, a1 et a2 de 1
à 3 ; facteurs (a1·x − a1·r1)(a2·x − a2·r2). `enonce` : la forme (deux
facteurs) ; `enonceHtml` : versHtml(enonce) + « = 0 » ; attendu
`{ solutions: [r1, r2] }`. Table : `PRODUIT_NUL_SIGNE` pour `[−r1, r2]`,
`[r1, −r2]`, `[−r1, −r2]` ; `PRODUIT_NUL_COEF` pour x = −b au lieu de −b/a,
c'est-à-dire `[a1·r1, r2]` si a1 ≠ 1, `[r1, a2·r2]` si a2 ≠ 1, et les deux
à la fois. Doublons éliminés par la chasse. Correction : « a1x − a1r1 = 0 donc
x = r1 ; … ». Deux solutions égales → `CALCUL` (message habituel).

## 5. Le bonus

`BONUS_CANONIQUE`, sens `canonique`, `modes: ['trous', 'chasse']`,
`{ b, c }` avec b pair de −8 à 8 sans 0, c de −9 à 9. `enonce` : polynôme
x² + bx + c ; attendu `{ p: b / 2, q: c − b² / 4 }`. Table : `CANO_MOITIE`
`{ p: b, q: c − b² }` et `{ p: b, q: c }` ; `CANO_CARRE` `{ p: b/2, q: c }` ;
`CANO_SIGNE` `{ p: −b/2, q: c − b²/4 }`. Correction : « x² + 6x − 7 =
(x + 3)² − 9 − 7 », « = (x + 3)² − 16 ». Prérequis [4, 5] (§2).

## 6. Le registre des natures

`natures.js` : `NATURES = { developper, factoriser, resoudre, canonique }`,
chaque nature `{ versPolynome(item, reponse), html(item, reponse),
decaler(item, reponse, d) }` ; `natureDe(item) = NATURES[item.sens]`.

- `developper` : `polynome(r)` ; `versHtml(r)` ; décale le coefficient du
  monôme de degré 1 de la structure.
- `factoriser` : `assembler` (forme + coefficients) ou le tableau de
  facteurs, puis `developper` ; `null` pour « aucune » ; html `versHtml` ou
  « Aucune identité » ; décale `b` de la forme (jamais « aucune »).
- `resoudre` : `developper([(x − s₁), (x − s₂)])` ; html « x = s₁ ou x = s₂ »
  (nombres par `nombreHtml`) ; décale s₁.
- `canonique` : `ajouter(carre({ x: 1, 1: p }), { 1: q })` ; html
  « (x + p)² + q » avec les signes ; décale q.

Le juge : pour toute nature, `p = versPolynome(reponse)` ; si `egal(p,
versPolynome(attendu))` → juste ; sinon la première erreur de la table dont
`versPolynome(e.reponse)` est égal → nommée ; sinon `CALCUL`. `factoriser`
garde avant cela : forme assemblée égale à l'énoncé et factorisée → juste,
égale non factorisée → `FACT_INCOMPLETE` ; les trois règles « aucune » ;
puis la table (même forme si une forme est choisie) ; `RECO_FORME`.

La chasse : `html`, clé = JSON canonique de `versPolynome` (ou `'aucune'`),
bouche-trous par `decaler` avec ±1 puis ±2, sans annuler un coefficient
(règle de la tranche 2). Les tuiles : `preparerTuiles` lève une erreur
franche pour une nature autre que développer et factoriser.

Les trous : `rendreFactorisation(conteneur, item, surValider)` n'affiche
que `item.formes` ; une seule forme → trous affichés d'emblée, sans bouton ;
« aucune » → aucun trou, `lire()` → `{ forme: 'aucune', coefficients: {} }`.
`rendreSolutions(conteneur, surValider)` → « x = [ ] ou x = [ ] », `lire()`
→ `{ solutions: [s1, s2] }` ou `null` si un trou est vide.
`rendreCanonique(conteneur, surValider)` → « (x + [ ])² + [ ] », `lire()`
→ `{ p, q }` ou `null` si p est vide (q vide vaut 0).

L'interface : rendu par `item.mode` puis `item.sens` ; énoncé
`item.enonceHtml ?? versHtml(item.enonce)` ; consignes « Résous : » et
« Écris sous forme canonique : » ; messages de saisie vide adaptés.

## 7. Tests et vérification

- Génériques existants étendus d'eux-mêmes à tous les gabarits (tuiles :
  seulement ceux qui les admettent ; « l'attendu redonne l'énoncé » par le
  registre).
- `test/natures.test.js` : `versPolynome` sur (x − 3)(x + 4) dans les deux
  ordres, (x + 3)² − 16, « aucune » → null ; `html` avec le signe
  typographique ; `decaler` ne change qu'un coefficient.
- `test/gabarits.test.js` : gardes de tirage du niveau 6 sur mille tirages
  (facteurs non dégénérés, sans contenu, solutions entières distinctes) ;
  les pièges du niveau 5 ne sont jamais des identités ; b pair non nul au
  bonus ; `enonceHtml` présent au niveau 6.
- `test/erreurs.test.js` : les trois règles « aucune » ; résoudre dans
  l'ordre inverse ; chaque erreur nommée de chaque nouveau gabarit
  reconnue ; erreurs du bonus distinctes.
- `test/adaptatif.test.js` : le bonus s'ouvre avec 4 et 5 sans 6, pas
  avant ; 1 à 6 linéaire ; `choisirMode` respecte `modes`, forcé compris ;
  `test/creature.test.js` : onze compétences, seuils 2, 5, 8, 10, 11.
- `test/chasse.test.js` : « Aucune identité » proposée et nommée ;
  propositions du produit nul distinctes.
- `test/trous.test.js` : lecture des deux rendus nouveaux par leurs
  fonctions pures.
- Visuel, 390 px, clair et sombre, niveaux ouverts et modes forcés :
  niveau 5 en trous (bouton « Aucune identité ») et en chasse, avant et
  après ; niveau 6 (énoncé composé, « x = … ou x = … ») ; bonus ; la Carte
  à sept niveaux. Aucune erreur console, pas de défilement horizontal.

## Hors de cette tranche

Mode défi, page parent, défi hebdomadaire, script de concaténation,
`COMPOSE_DEV_INUTILE`.
