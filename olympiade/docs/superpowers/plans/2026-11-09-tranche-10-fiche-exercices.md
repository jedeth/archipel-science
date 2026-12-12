# Tranche 10 — la fiche du modèle et les exercices E1 à E4 — plan d'implémentation

**Goal :** un cinquième onglet « Physique » ouvre une session de quatre exercices de
chute libre (E1 à E4), en étapes de lecture et de geste, avec la fiche du modèle
montrée une fois puis à la demande et sur échec de lecture. Sans routage.

**Architecture :** `client/donnees/chute_libre.js` (données : fiche, lois, situations,
exercices et leurs options de lecture) ; `client/js/physique.js` (pur : un exercice
tiré et rejouable, ses étapes en items, le jugement d'une étape, le déroulé, la
session, l'écriture dans `progression.physique`) ; `client/js/fiche.js` (la fiche en
HTML, ses ancres) ; `gabarits-physique.js` (un gabarit `GH_VITESSE_T`, des corrections
qui savent se passer du calcul) ; `interface.js`, `index.html`, `style.css`.

**Spec :** `docs/superpowers/specs/2026-11-08-tranche-10-fiche-exercices-design.md`

## Global Constraints

- Les 424 tests existants restent verts sans modification d'assertion.
- `diagnostiquer` (erreurs.js) ne change pas : une étape se juge par la nature de
  son item avec les tables que l'étape porte (`jugerEtape`).
- Une étape de geste réutilise un gabarit existant **par son identifiant** : la ligne
  d'historique reste lisible par le suivi, la réinitialisation et les devoirs.
- Les textes, plages, situations et options vivent dans `chute_libre.js` ; seules les
  formules qui tirent les grandeurs dérivées (`t = √(2h/g)`) sont du code.
- Commentaires exhaustifs en français ; `npm test` vert à chaque tâche ; captures
  lues à 390 px, clair et sombre, avant d'annoncer un rendu.

## Review Focus

1. **Pas de fuite de la réponse** : la correction de l'étape « isoler » ne donne pas
   la valeur que l'étape « calculer » demande juste après. → Tâche 1, 3.
2. **Une valeur réaliste et l'arrondi** : `1,1` accepté pour `1,05` ; `3` pour `2,7`
   → ARRONDI, un second essai, rien dans la fenêtre du geste. → Tâche 3.
3. **Lecture** : premier échec → fiche à l'ancre, même étape ; second → réponse
   donnée, étape échouée, on continue ; jamais d'écriture dans une fenêtre de geste. → Tâche 3.
4. **Rejouable** : un exercice se reconstruit depuis `{ id, valeurs, situation }`
   (prépare le routage de l'étape 4). → Tâche 3.
5. **E4** : la conversion porte sur la vitesse juste arrondie à deux chiffres, celle
   qu'on affiche, pas sur la réponse de l'élève. → Tâche 3.
6. **Cinq onglets à 390 px** sans défilement horizontal. → Tâche 5.

## Tâches

### Tâche 1 : les gabarits
- [ ] `gabaritCalcul` reçoit `competences` (défaut `['G_CARRE']`) ; `GH_VITESSE_T`
  (`v = g·t`, `G_PROD_QUOT`, erreurs `g/t` et `t/g`), cité dans `gestes.js`.
- [ ] `GH_CHUTE_Z` : correction à la française pour un `t` décimal.
- [ ] `GH_ISOLER_T`, `GH_ISOLER_V` : sans `valeurs`, la correction s'arrête à la forme.
- [ ] Tests, `npm test`, commit.

### Tâche 2 : `chute_libre.js`
- [ ] Fiche, lois, unités, situations, quatre exercices.
- [ ] `test/chute-libre.test.js` : chaque étape bien formée, une seule bonne option,
  codes et messages présents, ancres connues, gabarits existants. Commit.

### Tâche 3 : `physique.js`
- [ ] `tirerExercice`, `construireExercice` (rejouable), `itemsDe`, `jugerEtape`
  (ARRONDI), `avancer` (le déroulé), `ordreSession`, `enregistrerExercice`, `bilanPhysique`.
- [ ] `test/physique.test.js` : cent tirages par exercice, chaque code reconnu, le
  déroulé, l'écriture. Commit.

### Tâche 4 : `fiche.js`
- [ ] `ficheHtml` (pur), schéma SVG ; tests des ancres. Commit.

### Tâche 5 : l'écran
- [ ] Onglet, écran Physique, écran Fiche, première entrée, CSS ; captures. Commit.

### Tâche 6 : documentation et relecture
- [ ] README, journal, REPRISE, registre ; relecture neuve ; Important reproduits par
  un test puis corrigés ; fusion dans `main`.
