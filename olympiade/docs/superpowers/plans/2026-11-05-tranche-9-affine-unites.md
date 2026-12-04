# Tranche 9 — la loi affine, les unités, et les graphes — plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal :** les gestes `G_AFFINE` et `G_UNITES` s'entraînent dans l'atelier, avec
tableaux de valeurs et graphes SVG, deux natures de réponse nouvelles (affine :
la loi à deux trous ; choisir : des boutons qui portent un code), et des
conversions qui tombent juste. L'étape 2 du brief est alors complète.

**Architecture :** `client/js/graphes.js` (pur : tableau HTML, graphe SVG),
`natures.js` (affine, choisir), `gabarits-physique.js` (+14 gabarits),
`donnees/gestes.js` (gabarits cités, `AFFINE_MANQUEE`), `trous.js`
(`rendreAffine`, `rendreChoix`), `saisie.js`, `style.css`.

**Spec :** `docs/superpowers/specs/2026-11-05-tranche-9-affine-unites-design.md`

## Global Constraints

- Les 391 tests existants restent verts sans modification d'assertion (le test
  générique des gabarits de physique apprend les deux natures).
- Pas de chasse l'erreur sur `affine` ni `choisir` (`modes: ['trous']`).
- `graphes.js` est pur (chaînes), sans DOM, testable en Node ; couleurs par
  variables CSS, jamais en dur.
- Les valeurs de conversion tombent juste ; les lectures sur graphe tombent sur
  la grille ; tolérance 5 % sur un graphe habillé, 2 % sur un tableau habillé,
  exacte en nu.
- Commentaires exhaustifs en français ; `npm test` vert à chaque tâche ;
  vérification visuelle avant d'annoncer un rendu.

## Review Focus

1. **`affine` nu avec signe** : `y = −3·x + 2` se tape avec les boutons de signe ;
   b = 0 se tape 0 (pas vide → « remplis »). → Tâche 2, 4.
2. **PENTE_UN_POINT vs juste** : quand b = 0, y(1)/1 = a = la juste : l'entrée ne
   doit pas exister (table nettoyée par clé). → Tâche 3.
3. **Graphe habillé** : la grille de 10 en 10 et les points à t = 1…4 ; la droite
   prolongée coupe l'axe à v₀ ; une pente lue 10 pour 9,8 est juste (5 %) mais
   fausse sur un tableau (2 %). → Tâche 2, 3.
4. **`choisir`** : l'ordre des options est tiré au hasard à l'affichage, pas dans
   l'item (rejouable) ; deux options n'ont jamais le même html. → Tâche 3, 4.
5. **`GN_AFFINE_NATURE` avec `x²`** : l'option « proportionnelle » et l'option
   « affine » portent toutes deux AFFINE_A_TORT, avec la correction qui montre
   les accroissements 3, 5, 7. → Tâche 3.
6. **Conversions** : `0,25` et `.25` et `0.25` passent ; `250` → MS_S, pas CALCUL. → Tâche 3.

## Structure des fichiers

```
client/js/graphes.js, test/graphes.test.js                    (nouveaux)
client/js/natures.js, test/natures.test.js                    affine, choisir
client/js/gabarits-physique.js, test/gabarits-physique.test.js   +14 gabarits, test générique étendu
client/donnees/gestes.js, test/graphe.test.js                 gabarits cités, AFFINE_MANQUEE
client/js/trous.js, client/js/saisie.js, client/style.css     rendreAffine, rendreChoix, .valeurs, .graphe
README.md, REPRISE.md, docs/documentation-plateforme.md, registre d'exécution
```

---

### Task 1 : `graphes.js`
- [ ] Test : `tableauHtml` (en-têtes avec unité, nombres à la française, lignes) ;
  `grapheSvg` (viewBox, graduations au pas, étiquettes des axes, un cercle par
  point, droite présente/absente, prolongée jusqu'à x = 0, rien hors du cadre).
- [ ] Module. `npm test`, commit.

### Task 2 : natures `affine` et `choisir`
- [ ] Tests : clé, html, juger (exact, tolérance, arrondi, table, CALCUL ; option
  juste/fausse/inconnue), reponseJuste. Module. Commit.

### Task 3 : les gabarits et le registre
- [ ] Test générique étendu ; cas nominaux à la main (Review Focus 2, 5, 6) ;
  `gestes.js` ; `verifierRegistre()` vide. Module. Commit.

### Task 4 : le rendu
- [ ] `rendreAffine`, `rendreChoix`, dispatch, consignes, CSS ; captures 390 px
  clair/sombre : tableau + loi, graphe nu, graphe habillé, nature, conversion,
  homogénéité, onglet Gestes. Commit.

### Task 5 : documentation et relecture
- [ ] README, journal, REPRISE, registre ; relecture neuve ; Important reproduits
  puis corrigés ; fusion dans `main`.
