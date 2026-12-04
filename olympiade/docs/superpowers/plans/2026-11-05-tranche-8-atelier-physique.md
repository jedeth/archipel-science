# Tranche 8 — l'atelier des gestes de physique — plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal :** les trois gestes algébriques de la chute libre (`G_PROD_QUOT`, `G_CARRE`,
`G_ISOLER_CARRE`) s'entraînent dans l'atelier, en forme nue puis habillée, avec une
saisie « forme + trous » où racines et fractions se dessinent en CSS, un champ de
calcul décimal, la chasse l'erreur sur les isolations, et un onglet Gestes. L'algèbre
à l'identique : les 318 tests ne changent pas.

**Architecture :** `client/js/formules.js` (rendu pur des motifs), `natures.js`
généralisé (`cle`, `juger`), `client/js/gabarits-physique.js` (dix-sept gabarits, à part
de `GABARITS`), `graphe.js` qui réunit, `trous.js`/`saisie.js` qui rendent,
`adaptatif.js` qui tire par geste, `interface.js` qui montre l'onglet et le bandeau.

**Tech Stack :** JavaScript ES modules, Node 20 (`node --test`), Playwright déjà
installé pour les captures, aucune dépendance nouvelle.

**Spec :** `docs/superpowers/specs/2026-11-05-tranche-8-atelier-physique-design.md`

## Global Constraints

- **Aucun écran ni tirage d'algèbre ne change.** `choisirItem` ne voit que
  `GABARITS` ; les 318 tests existants restent verts **sans modification**.
- **Pas de cycle d'import.** `gabarits-physique.js` n'importe que `formules.js`,
  `moteur.js` et `hasard`-compatibles ; jamais `natures`, `erreurs`, `adaptatif`.
  `erreurs.js` et `distracteurs.js` prennent `gabaritParId` dans `graphe.js`.
- **Les réglages** : calcul (`G_TERRE`, `TOLERANCE`, `CHIFFRES_SIGNIFICATIFS`) dans
  `REGLAGES` de `gabarits-physique.js` ; atelier (`ATELIER_NU_MIN`,
  `ATELIER_PART_HABILLEE`) dans `CONFIG` de `adaptatif.js`.
- **Pas de chasse l'erreur sur une valeur calculée** (brief §15) : un gabarit avec
  calcul déclare `modes: ['trous']`.
- **Commentaires exhaustifs en français pour un débutant**, en-tête de fichier et
  de fonction (Reçoit / Renvoie). **`npm test` vert à la fin de chaque tâche**, un
  commit par tâche, en français, `git commit -F` si accents graves.
- **Vérification visuelle avant d'annoncer un rendu** : port 3456, données à part,
  captures 390 px clair et sombre, chaque capture lue.

## Review Focus

1. **Équivalence des fractions** : `√(2y/8)` ≡ `√(y/4)` juste, avec remarque ;
   `√(y/8)` → FACTEUR_2_OUBLIE ; `√(y/16)` → DEMI_MAL_PASSE ; un dénominateur 0
   n'est jamais égal à l'attendu et ne fait pas diviser. → Tâche 2, 3.
2. **Forme fausse hors table** : le code de la forme (`RACINE_OUBLIEE` avec des
   coefficients farfelus), jamais `CALCUL`. → Tâche 2.
3. **Isoler + calcul** : forme fausse jugée d'abord ; forme juste et valeur fausse
   → table numérique à 2 % ; valeur vide → rappel, pas un verdict. → Tâche 2, 4.
4. **Tolérance** : `44` accepté pour `44,1` ; `44,9` aussi (2 %) ; `88,2` →
   DEMI_OUBLIE ; une erreur numérique qui tombe à moins de 2 % de la juste est
   retirée au tirage (le test des cent tirages l'exige). → Tâche 3.
5. **L'atelier nu d'abord** : moins de 3 tentatives nues → toujours nu, même si des
   habillées existent dans la fenêtre (migration). → Tâche 5.
6. **Zéro trou** : `t = v/g` lit `{ forme, coefficients: {} }`, pas `null`. → Tâche 4.
7. **Motif emboîté** : une fraction dans une racine, un `²` dans un dénominateur,
   les trous restent des `creerTrou` et Entrée les enchaîne. → Tâche 4.

## Structure des fichiers

```
client/js/formules.js               motifs → HTML / DOM, nombres             (nouveau)
client/js/gabarits-physique.js      dix-sept gabarits, REGLAGES                   (nouveau)
client/js/natures.js                cle / juger ; natures isoler, calculer
client/js/erreurs.js                délègue à juger ; gabaritParId du graphe
client/js/distracteurs.js           gabaritParId du graphe
client/js/graphe.js                 TOUS_GABARITS réunit ; vérifications physique
client/donnees/gestes.js            gabarits_nus / habilles remplis ; DEMI_MAL_PASSE sur G_PROD_QUOT
client/js/trous.js                  jetons racine/fraction, rendreIsolation, rendreCalcul
client/js/saisie.js                 dispatch, consignes, remarque dans le retour
client/js/adaptatif.js              CONFIG atelier, choisirItemGeste
client/js/interface.js, index.html, style.css   onglet Gestes, bandeau d'atelier, CSS
test/formules.test.js, gabarits-physique.test.js   (nouveaux)
test/natures.test.js, erreurs.test.js, graphe.test.js, adaptatif.test.js, saisie.test.js   (étendus)
README.md, REPRISE.md, docs/documentation-plateforme.md, registre d'exécution
```

---

### Task 1 : `formules.js`, le rendu pur

**Files:** Create `client/js/formules.js`, `test/formules.test.js`

- [ ] **Step 1 : le test.** `motifHtml` avec un trou vide (□) et rempli ; racine ;
  fraction ; emboîtement ; `²` ; `formaterNombre(44.1)` = `44,1`, `(−3)` avec le
  moins typographique, `(9.8, 2)` = `9,8`, `(432.18, 2)` = `430` ; `lireNombre('44,1')`,
  `'44.1'`, `'−3'`, `''` → null, `'4a'` → null ; `arrondirSignificatif`.
- [ ] **Step 2 : le module.** `motifHtml(motif, { valeurs, trou })`, `rendreJeton`
  (DOM, non testé en Node : un rendu par `document`), `formaterNombre`, `lireNombre`,
  `arrondirSignificatif`, `pgcd`, `fractionReduite`.
- [ ] **Step 3 :** `npm test`, commit `feat(formules): rendu des motifs à racine et fraction, nombres français`.

### Task 2 : natures `isoler` et `calculer`, le juge délègue

**Files:** Modify `client/js/natures.js`, `client/js/erreurs.js`, `client/js/distracteurs.js`, `test/natures.test.js`, `test/erreurs.test.js`

- [ ] **Step 1 : les tests**, sur des items fabriqués à la main (catalogue de formes,
  attendu, table) : clés, html, decaler, juger (les sept points du Review Focus
  qui s'y rapportent), `cleReponse` et `reponseJuste` inchangés pour l'algèbre.
- [ ] **Step 2 :** `natures.js` : `cle` sur chaque nature (dérivée de `versPolynome`
  pour l'algèbre), `isoler`, `calculer` avec `juger(item, reponse, { table,
  tableNumerique })` ; `cleReponse` passe par `cle` ; `reponseJuste` ôte `valeur`.
  `erreurs.js` : `gabaritParId` du graphe, délégation à `juger` avant la règle
  polynomiale, `correction` ajoutée au verdict, `remarque` transmise.
  `distracteurs.js` : `gabaritParId` du graphe.
- [ ] **Step 3 :** `npm test`, commit.

### Task 3 : les dix-sept gabarits et le registre

**Files:** Create `client/js/gabarits-physique.js`, `test/gabarits-physique.test.js` ; modify `client/js/graphe.js`, `client/donnees/gestes.js`, `test/graphe.test.js`

- [ ] **Step 1 : le test.** Pour chaque gabarit, cent tirages : item bien formé
  (`enonceHtml`, `attendu`, `catalogueFormes` ou `entier/decimal`, `unite`) ; la clé
  de chaque erreur ≠ celle de l'attendu ; `diagnostiquer` rend le code de chaque
  erreur de la table et de la table numérique ; la forme attendue est dans le
  catalogue ; `correction` non vide ; valeurs qui tombent juste ; cas nominaux
  écrits à la main (`GN_ISOLER_DEMI` k = 8 : `√(2y/8)`, `√(y/4)`, `√(y/8)`,
  `√(y/16)`, `2y/8`) ; le registre : `gabarits_nus`/`habilles` = les gabarits
  physiques qui citent le code, `verifierRegistre()` vide.
- [ ] **Step 2 :** le module, par geste : squelettes de formes (`formesQuotient`,
  `formesProduitSimple`, `formesProduitQuotient`), gabarits, `REGLAGES`,
  `GABARITS_PHYSIQUE`, `construireItemPhysique`, `tirerItemPhysique`.
- [ ] **Step 3 :** `graphe.js` : `TOUS_GABARITS = [...GABARITS, ...GABARITS_PHYSIQUE]`,
  `construireItemDe(id, coefficients)` qui dispatche par famille, `verifierRegistre`
  vérifie la famille physique (nus / habillés = ceux qui citent le code, par
  `habille`). `gestes.js` rempli.
- [ ] **Step 4 :** `npm test`, commit.

### Task 4 : le rendu à l'écran

**Files:** Modify `client/js/trous.js`, `client/js/saisie.js`, `client/style.css`, `test/saisie.test.js`, `test/trous.test.js`

- [ ] **Step 1 : les tests** (pure) : `consignePour`/`messageVidePour` pour `isoler`
  et `calculer`, `isolationDepuis(forme, coefficients, valeur, avecCalcul)`.
- [ ] **Step 2 :** `trous.js` : `rendreJetons` récursif (objets → `formules.rendreJeton`),
  `rendreChoixDeForme` commun, `rendreIsolation`, `rendreCalcul`, `creerChampNombre`.
  `saisie.js` : dispatch, consignes, `rendreRetour` avec `remarque`. CSS : `.racine`,
  `.frac`, `.formes.pleine-largeur`, `.calcul`.
- [ ] **Step 3 :** `npm test`, commit.

### Task 5 : l'engin de l'atelier

**Files:** Modify `client/js/adaptatif.js`, `test/adaptatif.test.js`

- [ ] **Step 1 : le test.** `choisirItemGeste` : nu tant que < 3 nues ; ensuite
  habillé à 50 % (sur 200 tirages, entre 30 % et 70 %) ; espacement ; mode admis ;
  un geste sans gabarit habillé reste nu ; un geste d'algèbre → `choisirItem`
  restreint.
- [ ] **Step 2 :** `CONFIG.ATELIER_NU_MIN`, `CONFIG.ATELIER_PART_HABILLEE`, la fonction.
- [ ] **Step 3 :** `npm test`, commit.

### Task 6 : l'onglet Gestes et le bandeau d'atelier

**Files:** Modify `client/index.html`, `client/js/interface.js`, `client/style.css`

- [ ] **Step 1 :** onglet, section `ecran-gestes`, bandeau `atelier-actif`.
- [ ] **Step 2 :** `rendreGestes`, `travaillerGeste`, `quitterAtelier`, `nouvelItem`
  qui dispatche sur `etat.perimetre.geste`, Réglages : le mode forcé « tuiles »
  retombe sur trous pour la physique (déjà le cas par `modeAdmis`).
- [ ] **Step 3 :** `npm test`, commit.

### Task 7 : vérification visuelle

- [ ] Serveur de test (port 3456, `DATA` à part), script Playwright : `GN_ISOLER_DEMI`
  (quatre formes, racine, fraction, trous, retour juste avec remarque),
  `GH_ISOLER_T` avec calcul, `GH_PROD_T` sans trou, chasse sur `GN_ISOLER_K`,
  onglet Gestes, bandeau. Clair et sombre, 390 px, **chaque capture lue**.
  Corriger, recapturer. Commit.

### Task 8 : documentation et relecture

- [ ] README (chemin de lecture : `formules.js` après `natures.js`,
  `gabarits-physique.js` après `graphe.js`), `docs/documentation-plateforme.md`,
  REPRISE.md, registre d'exécution. Relecture par un relecteur neuf ; chaque
  « Important » reproduit par un test puis corrigé ; « Minor » consignés.

## Après le plan

Fusion dans `main`, reconstruction du conteneur, puis **l'arrêt du brief** : test
sur téléphone de la saisie d'une isolation sous racine, avant la tranche 9.
