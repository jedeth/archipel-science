# Tranche 2 — tuiles, chasse l'erreur et engin : plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ajouter les deux modes de saisie manquants (tuiles, chasse l'erreur), le choix du mode par l'engin, le rappel espacé des compétences maîtrisées et un réglage de mode forcé, sans toucher à la structure de la progression.

**Architecture:** Un seul juge : chaque mode rend la réponse dans la forme que les trous rendent déjà, et `diagnostiquer` apprend seulement à recevoir une liste de facteurs. Le matériel de chaque mode (tuiles, propositions) est une fonction pure de l'item et du générateur, testée en Node, qui s'appuie sur un module partagé de candidats faux (table d'erreurs + formes voisines). Le rendu DOM se vérifie à l'écran.

**Tech Stack:** Node 20, modules ES, `node:test`. Côté client : HTML, CSS, JavaScript purs, aucune dépendance.

**Spec:** `docs/superpowers/specs/2026-10-11-tranche-2-tuiles-chasse-engin-design.md`, qui s'appuie sur `docs/superpowers/specs/2026-10-09-exerciseur-algebre-design.md` et le brief `docs/brief-exerciseur-algebre.md`.

## Global Constraints

- **Commentaires exhaustifs, en français, pour un débutant** (brief, règle 1) : chaque fichier commence par un bloc qui dit son rôle et sa place dans la lecture ; chaque fonction a un en-tête (ce qu'elle fait, pourquoi elle existe, ce qu'elle reçoit, ce qu'elle renvoie) ; toute ligne non triviale est commentée. Le code des tâches montre le minimum ; l'implémenteur **ajoute les commentaires** à ce niveau avant de committer.
- **Noms en français** : fonctions, variables, fichiers, messages. Codes d'erreur et de compétence : ceux du brief.
- **Aucune dépendance côté client** : pas de CDN, pas de police externe, pas de bibliothèque. Aucune dépendance serveur nouvelle.
- **Aucune IA à l'exécution, aucune télémétrie.** Le temps de réponse n'est affiché nulle part.
- **Modules ES partout.** Un module n'importe que ceux d'en dessous : `hasard` ← `moteur` ← `gabarits` ← `erreurs` ← `distracteurs` ← `tuiles`, `chasse` ← `adaptatif` ← `interface` ; `trous` et `stockage` ← `interface`.
- **Un seul juge** : aucune branche par mode dans `diagnostiquer`, aucun jugement dans `tuiles.js` ni `chasse.js` (la chasse *appelle* le juge pour nommer ses propositions, elle ne juge pas).
- **Progression inchangée** : `version` reste 1, aucun champ nouveau dans la progression ; une progression de tranche 1 joue telle quelle.
- **Jamais de perte** pour l'élève ; **mobile d'abord** : gouttière 16 px, pas de défilement horizontal, boutons d'au moins 44 px de haut, thème clair et sombre par les variables CSS existantes, **aucune horloge visible**.
- **Signe moins typographique** `−` (U+2212) dans tout ce qui s'affiche ; `-` ASCII dans les données.
- **Tests** : `npm test` lance `node --test` ; un fichier `test/<module>.test.js` par module ; graine fixe pour tout tirage.
- **Commits** : un par tâche au moins, message en français, `git commit -F <fichier>` quand le message contient des accents graves, terminé par `Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>`.

## Review Focus

1. **Un développement dont un terme s'annule** (x² − 9 pour (x + 3)(x − 3)) : avec les tuiles, ne poser aucune tuile en x est LA bonne réponse ; les distracteurs `6x` et `−6x` doivent exister et la somme des tuiles justes ne doit pas contenir de x. Test ajouté dans la tâche 3.
2. **Deux tuiles-facteurs dont le produit dépasse le degré 2** ((x + 3)² puis (x − 3)) : le moteur lèverait une exception ; la règle `peutPoser` doit refuser avant. Test ajouté dans la tâche 3.
3. **Une erreur de la table égale à la juste ou à une autre erreur** (CROISE_SIGNE et CROISE_SOMME quand ad = 2bc ; SIGNE_MANGE et DIST_PARTIELLE quand k = −1) : la chasse doit dédoublonner par développement et ne jamais proposer deux fois la même expression ni la juste en double. Test ajouté dans la tâche 4.
4. **Le mode forcé « chasse » sur un gabarit non éligible** (N3_FACT_X, une seule erreur nommée) : des tuiles, pas d'exception ni de propositions bouchées de calcul. Test ajouté dans la tâche 5.
5. **Une tentative sans date dans la fenêtre** (import d'un fichier retouché à la main) : le poids de rappel doit rester un nombre, jamais `NaN`, sinon le tirage pondéré ne choisit plus rien. Test ajouté dans la tâche 5.

## Structure des fichiers

| Fichier | Responsabilité |
|---|---|
| `client/js/erreurs.js` (modifié) | `diagnostiquer` accepte une liste de facteurs |
| `client/js/distracteurs.js` (créé) | `candidatsFaux(item)` : réponses fausses de la table + formes voisines |
| `client/js/tuiles.js` (créé) | `preparerTuiles`, `peutPoser`, `rendreTuiles` |
| `client/js/chasse.js` (créé) | `preparerChasse`, `rendreChasse` |
| `client/js/adaptatif.js` (modifié) | `CONFIG` enrichi, rappel espacé, `choisirMode`, `choisirItem(progression, hasard, options)` |
| `client/js/interface.js` (modifié) | dispatch sur `item.mode`, consignes, `apresVerdict`, réglage du mode |
| `client/index.html`, `client/style.css` (modifiés) | sélecteur de mode, styles des tuiles et propositions |
| `README.md` (modifié) | chemin de lecture : les trois modes |
| `test/erreurs.test.js`, `test/adaptatif.test.js` (modifiés), `test/distracteurs.test.js`, `test/tuiles.test.js`, `test/chasse.test.js` (créés) | tests |

## Ce que les tables donnent aujourd'hui (relevé du 11/10)

Erreurs nommées distinctes par gabarit, après ajout des formes voisines (tâche 2) :

| Gabarit | Table | Formes voisines | Chasse éligible (seuil 2) |
|---|---|---|---|
| N1_DIST_DEV | 2 (1 si k = −1) | — | oui (non si k = −1) |
| N1_SIGNE_DEV | 2 (1 si k = −1) | — | oui (non si k = −1) |
| N2_DOUBLE_DEV | 3 | — | oui |
| N3_FACT_K | 2 | diviseurs de k | oui |
| N3_FACT_X | 1 | — | **non → tuiles** |
| N3_FACT_KX | 2 | x(kax + kb) | oui |
| N4_CARRE_*_DEV | 2 à 3 | — | oui |
| N4_DIFF_DEV | 1 (2 si a ≥ 2) | — | **non si a = 1 → tuiles** |
| N4_CARRE_*_FACT | 1 à 3 | les deux autres identités | oui |
| N4_DIFF_FACT | 0 à 2 | les deux autres identités | oui |

La conception courte dit « deux à quatre erreurs par gabarit » : c'est faux pour N3_FACT_X, N4_DIFF_DEV et le cas k = −1 ; la tâche 9 corrige la phrase. Le comportement reste celui de la conception : la garde retombe sur les tuiles.

---

### Task 1: Le juge accepte une liste de facteurs

**Files:**
- Modify: `client/js/erreurs.js`
- Test: `test/erreurs.test.js`

**Interfaces:**
- Consumes: `diagnostiquer(item, reponse)` (existant), `assembler(item, reponse)` (existant), `developper`, `egal`, `estFactorisee` de `moteur.js`.
- Produces: `diagnostiquer(item, reponse)` où, pour une factorisation, `reponse` peut être un **tableau de facteurs** `[{ base, exposant }]`. Même contrat de retour. Jamais `RECO_FORME` pour un tableau.

- [ ] **Step 1: Écrire les tests qui échouent**

Ajouter à la fin de `test/erreurs.test.js`, avant la boucle générique :

```js
// ── Une liste de facteurs (les tuiles) est jugée comme un couple forme + coefficients ──

test('liste de facteurs juste, quelle que soit la forme', () => {
  // 2(3x + 4) posé en tuiles : [2, (3x + 4)]
  const facteurs = [{ base: 2, exposant: 1 }, { base: { x: 3, 1: 4 }, exposant: 1 }];
  assert.deepEqual(diagnostiquer(itemFact, facteurs), { juste: true });
  // (−2)(−3x − 4) aussi
  assert.deepEqual(diagnostiquer(itemFact, [{ base: -2, exposant: 1 }, { base: { x: -3, 1: -4 }, exposant: 1 }]), { juste: true });
});

test('liste de facteurs égale mais incomplète → FACT_INCOMPLETE', () => {
  const item18 = construireItem('TEST_FACT', { k: 6, a: 3, b: 4 }); // 18x + 24
  const d = diagnostiquer(item18, [{ base: 2, exposant: 1 }, { base: { x: 9, 1: 12 }, exposant: 1 }]);
  assert.equal(d.code, 'FACT_INCOMPLETE');
  assert.ok(Array.isArray(d.correction));
});

test('liste de facteurs : erreur connue nommée, même sous une autre forme', () => {
  // La table dit { forme: 'k', k: 2, a: 3, b: −4 } = 2(3x − 4). Posé autrement : (3x − 4) puis 2.
  const d = diagnostiquer(itemFact, [{ base: { x: 3, 1: -4 }, exposant: 1 }, { base: 2, exposant: 1 }]);
  assert.equal(d.code, 'FACT_RESTE_FAUX');
});

test('liste de facteurs inconnue → CALCUL, jamais RECO_FORME', () => {
  const d = diagnostiquer(itemFact, [{ base: { x: 1, 1: 1 }, exposant: 2 }]);
  assert.equal(d.code, 'CALCUL');
  assert.equal(d.message, MESSAGE_CALCUL);
});

test('liste de facteurs vide → CALCUL (le produit vide vaut 1)', () => {
  assert.equal(diagnostiquer(itemFact, []).code, 'CALCUL');
});
```

- [ ] **Step 2: Lancer pour voir l'échec**

Run: `cd /opt/algebre && node --test test/erreurs.test.js 2>&1 | grep -E "^(not ok|# (pass|fail))"`
Expected: 5 `not ok` (les nouveaux), les anciens passent. L'échec vient de `FORMES[undefined]` : « Forme inconnue : undefined ».

- [ ] **Step 3: Implémenter**

Dans `client/js/erreurs.js`, remplacer la partie factorisation de `diagnostiquer` (à partir de `const forme = assembler(item, reponse);`) par :

```js
  // Une liste de facteurs (les tuiles) ou un couple forme + coefficients
  // (les trous, la chasse) : on ramène les deux à une forme développable.
  const enTableau = Array.isArray(reponse);
  const forme = enTableau ? reponse : assembler(item, reponse);
  const developpe = developper(forme);
  if (egal(developpe, item.enonce)) {
    if (estFactorisee(forme)) return { juste: true };
    return verdict(gabarit, item, null, 'FACT_INCOMPLETE', MESSAGE_INCOMPLETE);
  }
  // Une erreur connue dont le développement coïncide. Avec une forme choisie
  // on exige la même forme (deux formes différentes qui développent pareil
  // ne sont pas la même erreur) ; avec des tuiles il n'y a pas de forme
  // choisie, on compare seulement les développements.
  const erreur = gabarit.erreursConnues(item).find(
    (e) => (enTableau || e.reponse.forme === reponse.forme) && egal(developpe, developper(assembler(item, e.reponse))),
  );
  if (erreur) return verdict(gabarit, item, erreur);
  if (!enTableau && reponse.forme !== item.forme) {
    return verdict(gabarit, item, null, 'RECO_FORME', `Ce n’est pas la bonne forme : ici, on attend ${FORMES[item.forme].libelle}.`);
  }
  return verdict(gabarit, item, null);
```

Mettre à jour l'en-tête de `diagnostiquer` (« Reçoit : … ou un tableau de facteurs pour une factorisation posée en tuiles »).

- [ ] **Step 4: Lancer pour voir le succès**

Run: `cd /opt/algebre && node --test test/erreurs.test.js 2>&1 | grep -E "^# (pass|fail)"`
Expected: `# fail 0`.

- [ ] **Step 5: Suite complète, puis commit**

Run: `cd /opt/algebre && npm test 2>&1 | grep -E "^# (pass|fail)"`
Expected: `# fail 0`.

```bash
git add client/js/erreurs.js test/erreurs.test.js
git commit -F- <<'MSG'
feat(erreurs): le juge accepte une liste de facteurs

Les tuiles-facteurs rendent un tableau de facteurs, sans forme choisie :
même règle que forme + coefficients, sans la condition de même forme
pour les erreurs connues, et jamais RECO_FORME.

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

---

### Task 2: Les candidats faux d'un item

**Files:**
- Create: `client/js/distracteurs.js`
- Test: `test/distracteurs.test.js`

**Interfaces:**
- Consumes: `gabaritParId(id)`, `FORMES` de `gabarits.js` ; `item.forme`, `item.attendu.coefficients`, `item.second`.
- Produces: `candidatsFaux(item)` → tableau de réponses au format du juge : polynômes pour un développement ; `{ forme, coefficients }` pour une factorisation. Dans l'ordre : la table d'erreurs, puis les formes voisines. Pas de dédoublonnage ici (les consommateurs jugent et dédoublonnent). Aussi `formesVoisines(item)` exporté pour le test. En développement d'une identité (compétence `IR_*`), les voisines sont les **développements des deux autres identités** (le juge les classe `CALCUL` : elles servent de tuiles et de bouche-trous, pas d'erreurs nommées).

- [ ] **Step 1: Écrire les tests qui échouent**

Créer `test/distracteurs.test.js` :

```js
// test/distracteurs.test.js — les réponses fausses candidates d'un item.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { construireItem } from '../client/js/gabarits.js';
import { candidatsFaux, formesVoisines } from '../client/js/distracteurs.js';

test('développement : les candidats sont les réponses de la table, dans l’ordre', () => {
  const item = construireItem('N1_DIST_DEV', { k: 3, a: 2, b: -5 }); // 6x − 15
  const c = candidatsFaux(item);
  assert.deepEqual(c, [{ x: 6, 1: 15 }, { x: 6, 1: -5 }]);
  assert.deepEqual(formesVoisines(item), []);
});

test('factorisation k(…) : les diviseurs de k donnent des factorisations incomplètes', () => {
  const item = construireItem('N3_FACT_K', { k: 6, a: 3, b: 4 }); // 18x + 24
  assert.deepEqual(formesVoisines(item), [
    { forme: 'k', coefficients: { k: 2, a: 9, b: 12 } },
    { forme: 'k', coefficients: { k: 3, a: 6, b: 8 } },
  ]);
  const premier = construireItem('N3_FACT_K', { k: 7, a: 3, b: 4 });
  assert.deepEqual(formesVoisines(premier), []);
});

test('factorisation kx(…) : x sorti sans k', () => {
  const item = construireItem('N3_FACT_KX', { k: 2, a: 3, b: -4 }); // 6x² − 8x
  assert.deepEqual(formesVoisines(item), [{ forme: 'x', coefficients: { a: 6, b: -8 } }]);
});

test('identités : les deux autres identités, mêmes a et b', () => {
  const diff = construireItem('N4_DIFF_FACT', { a: 1, b: 3, second: '1' }); // x² − 9
  assert.deepEqual(formesVoisines(diff), [
    { forme: 'carre', coefficients: { a: 1, b: 3 } },
    { forme: 'carre', coefficients: { a: 1, b: -3 } },
  ]);
  const plus = construireItem('N4_CARRE_PLUS_FACT', { a: 2, b: 1, second: 'y' }); // (2x + y)²
  assert.deepEqual(formesVoisines(plus), [
    { forme: 'carre', coefficients: { a: 2, b: -1 } },
    { forme: 'diff', coefficients: { a: 2, b: 1, c: 2, d: 1 } },
  ]);
});

test('développement d’une identité : les deux autres identités développées', () => {
  const diff = construireItem('N4_DIFF_DEV', { a: 1, b: 3, second: '1' }); // x² − 9
  assert.deepEqual(formesVoisines(diff), [{ x2: 1, x: 6, 1: 9 }, { x2: 1, x: -6, 1: 9 }]);
  const plusY = construireItem('N4_CARRE_PLUS_DEV', { a: 2, b: 1, second: 'y' }); // 4x² + 4xy + y²
  assert.deepEqual(formesVoisines(plusY), [{ x2: 4, xy: -4, y2: 1 }, { x2: 4, y2: -1 }]);
});

test('x(…) : aucune forme voisine, la table seule', () => {
  const item = construireItem('N3_FACT_X', { a: 3, b: 4 });
  assert.deepEqual(formesVoisines(item), []);
  assert.equal(candidatsFaux(item).length, 1);
});
```

- [ ] **Step 2: Lancer pour voir l'échec**

Run: `cd /opt/algebre && node --test test/distracteurs.test.js 2>&1 | grep -E "^(not ok|# (pass|fail))|Cannot find"`
Expected: `Cannot find module … distracteurs.js`, `# fail 1`.

- [ ] **Step 3: Implémenter**

Créer `client/js/distracteurs.js` :

```js
// client/js/distracteurs.js — les réponses fausses candidates d'un item.
//
// Rôle : réunir, pour un item, toutes les réponses fausses que les modes
// tuiles et chasse l'erreur peuvent utiliser comme distracteurs : d'abord
// la table d'erreurs du gabarit (les erreurs nommées du brief), puis des
// « formes voisines » propres à la factorisation, que le juge sait nommer
// aussi (FACT_INCOMPLETE pour un facteur commun partiel, RECO_FORME ou
// SIGNE_CARRE pour une identité prise pour une autre).
//
// Ce module ne juge rien et ne dédoublonne rien : il propose, les
// consommateurs trient. À lire après erreurs.js.

import { polynome, egal } from './moteur.js';
import { gabaritParId } from './gabarits.js';

/**
 * Les diviseurs propres de n (ni 1 ni n), croissants.
 * Reçoit : un entier positif. Renvoie : un tableau d'entiers.
 */
function diviseursPropres(n) {
  const resultat = [];
  for (let d = 2; d < n; d++) if (n % d === 0) resultat.push(d);
  return resultat;
}

/**
 * Pour le développement d'une identité remarquable : les développements des
 * deux autres identités avec les mêmes a et b. Le juge les classe CALCUL ;
 * elles servent de tuiles (le 6x de x² − 9) et de bouche-trous.
 * Reçoit : un item de développement. Renvoie : un tableau de polynômes,
 * vide si l'item n'est pas une identité.
 */
function identitesDeveloppees(item) {
  if (!item.competences.some((c) => c.startsWith('IR_'))) return [];
  const { a, b, second } = item.coefficients;
  const xs = second === 'y' ? 'xy' : 'x';   // le monôme de x·second
  const s2 = second === 'y' ? 'y2' : '1';   // le monôme de second²
  const toutes = [
    polynome({ x2: a * a, [xs]: 2 * a * b, [s2]: b * b }),
    polynome({ x2: a * a, [xs]: -2 * a * b, [s2]: b * b }),
    polynome({ x2: a * a, [s2]: -b * b }),
  ];
  return toutes.filter((p) => !egal(p, item.attendu));
}

/**
 * Les formes voisines d'un item : des réponses fausses qui ne viennent pas
 * de la table. En factorisation, le juge les nomme (FACT_INCOMPLETE,
 * RECO_FORME, SIGNE_CARRE…) ; en développement d'une identité, ce sont les
 * autres identités développées.
 * Reçoit : un item. Renvoie : un tableau de { forme, coefficients } ou de
 * polynômes ; vide pour la forme x(…) et les développements hors identité.
 */
export function formesVoisines(item) {
  if (item.sens === 'developper') return identitesDeveloppees(item);
  const c = item.attendu.coefficients;
  switch (item.forme) {
    case 'k':
      // 18x + 24 = 6(3x + 4) : sortir 2 ou 3 seulement laisse un contenu.
      return diviseursPropres(c.k).map((d) => ({ forme: 'k', coefficients: { k: d, a: (c.k / d) * c.a, b: (c.k / d) * c.b } }));
    case 'kx':
      // 6x² − 8x = 2x(3x − 4) : sortir x seulement.
      return [{ forme: 'x', coefficients: { a: c.k * c.a, b: c.k * c.b } }];
    case 'carre':
    case 'diff': {
      // Les trois identités avec les mêmes a et b, sauf celle attendue.
      const a = c.a;
      const b = Math.abs(c.b);
      const toutes = [
        { forme: 'carre', coefficients: { a, b } },
        { forme: 'carre', coefficients: { a, b: -b } },
        { forme: 'diff', coefficients: { a, b, c: a, d: b } },
      ];
      return toutes.filter((f) => !(f.forme === item.forme && f.coefficients.b === c.b));
    }
    default:
      return [];
  }
}

/**
 * Toutes les réponses fausses candidates d'un item, table d'abord.
 * Reçoit : un item. Renvoie : un tableau de réponses au format du juge.
 */
export function candidatsFaux(item) {
  const table = gabaritParId(item.gabarit).erreursConnues(item).map((e) => e.reponse);
  return [...table, ...formesVoisines(item)];
}
```

- [ ] **Step 4: Lancer pour voir le succès**

Run: `cd /opt/algebre && node --test test/distracteurs.test.js 2>&1 | grep -E "^# (pass|fail)"`
Expected: `# fail 0`.

- [ ] **Step 5: Commit**

```bash
git add client/js/distracteurs.js test/distracteurs.test.js
git commit -F- <<'MSG'
feat(distracteurs): les réponses fausses candidates d'un item

Table d'erreurs du gabarit, puis formes voisines : diviseurs de k, x sans
k, les deux autres identités (factorisées ou développées selon le sens).

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

---

### Task 3: Les tuiles, partie pure

**Files:**
- Create: `client/js/tuiles.js` (partie pure ; le rendu vient en tâche 6)
- Test: `test/tuiles.test.js`

**Interfaces:**
- Consumes: `candidatsFaux(item)` (tâche 2) ; `assembler(item, reponse)` de `erreurs.js` ; `polynome`, `ajouter`, `egal`, `degre`, `versHtml`, `MONOMES` de `moteur.js`.
- Produces:
  - `cleTuile(valeur)` → chaîne canonique (`'x:6'`, `'1:-9'` pour un monôme ; `'1:n2'`, `'2:{"x":1,"1":3}'` pour un facteur).
  - `preparerTuiles(item, hasard, { maxDistracteurs = 4 } = {})` → `{ tuiles }`, tuiles mélangées `{ id, html, juste, valeur, cle, monome }` (`monome` seulement en développement).
  - `peutPoser(posees, tuile, sens)` → booléen : en factorisation, le degré total reste ≤ 2 ; en développement, toujours vrai (l'échange par monôme est la règle du rendu).
  - `reponseDesTuiles(posees, sens)` → polynôme (somme) ou tableau de facteurs ; `null` si rien n'est posé.

- [ ] **Step 1: Écrire les tests qui échouent**

Créer `test/tuiles.test.js` :

```js
// test/tuiles.test.js — le matériel des tuiles : justes, distracteurs, règles de pose.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerHasard } from '../client/js/hasard.js';
import { GABARITS, construireItem, tirerItem } from '../client/js/gabarits.js';
import { egal, developper, ajouter } from '../client/js/moteur.js';
import { preparerTuiles, peutPoser, reponseDesTuiles, cleTuile } from '../client/js/tuiles.js';

const justes = (t) => t.filter((x) => x.juste);
const faux = (t) => t.filter((x) => !x.juste);

test('développement : une tuile juste par terme, les opposés en distracteurs', () => {
  const item = construireItem('N1_DIST_DEV', { k: 3, a: 2, b: -5 }); // 6x − 15
  const { tuiles } = preparerTuiles(item, creerHasard(1));
  assert.deepEqual(justes(tuiles).map((t) => t.cle).sort(), ['1:-15', 'x:6']);
  const cles = faux(tuiles).map((t) => t.cle);
  assert.ok(cles.includes('1:15') && cles.includes('x:-6'), cles.join());
  assert.ok(!cles.includes('1:-5') || true); // DIST_PARTIELLE apporte « −5 » : accepté s'il tient dans le plafond
  assert.equal(new Set(tuiles.map((t) => t.cle)).size, tuiles.length, 'pas de doublon');
});

test('x² − 9 : aucune tuile juste en x, mais 6x et −6x en distracteurs (Review Focus 1)', () => {
  const item = construireItem('N4_DIFF_DEV', { a: 1, b: 3, second: '1' });
  const { tuiles } = preparerTuiles(item, creerHasard(2));
  assert.ok(justes(tuiles).every((t) => t.monome !== 'x'));
  const cles = faux(tuiles).map((t) => t.cle);
  assert.ok(cles.includes('x:6') && cles.includes('x:-6'), cles.join());
  assert.deepEqual(reponseDesTuiles(justes(tuiles), 'developper'), { x2: 1, 1: -9 });
});

test('factorisation : un carré est une seule tuile, les signes opposés en distracteurs', () => {
  const item = construireItem('N4_CARRE_PLUS_FACT', { a: 1, b: 3, second: '1' }); // (x + 3)²
  const { tuiles } = preparerTuiles(item, creerHasard(3));
  assert.equal(justes(tuiles).length, 1);
  assert.equal(justes(tuiles)[0].cle, cleTuile({ base: { x: 1, 1: 3 }, exposant: 2 }));
  const cles = faux(tuiles).map((t) => t.cle);
  assert.ok(cles.includes(cleTuile({ base: { x: 1, 1: -3 }, exposant: 2 })), cles.join());
  assert.ok(faux(tuiles).length >= 2);
});

test('factorisation kx(…) : trois tuiles justes, k − 1 et le signe opposé en distracteurs', () => {
  const item = construireItem('N3_FACT_KX', { k: 3, a: 2, b: -5 }); // 6x² − 15x = 3x(2x − 5)
  const { tuiles } = preparerTuiles(item, creerHasard(4));
  assert.deepEqual(justes(tuiles).map((t) => t.cle).sort(), [
    cleTuile({ base: 3, exposant: 1 }), cleTuile({ base: { x: 1 }, exposant: 1 }), cleTuile({ base: { x: 2, 1: -5 }, exposant: 1 }),
  ].sort());
  const cles = faux(tuiles).map((t) => t.cle);
  assert.ok(cles.includes(cleTuile({ base: 2, exposant: 1 })), 'k − 1');
  assert.ok(cles.includes(cleTuile({ base: { x: 2, 1: 5 }, exposant: 1 })), 'signe opposé');
});

test('peutPoser refuse un produit de degré > 2 (Review Focus 2)', () => {
  const carre = { valeur: { base: { x: 1, 1: 3 }, exposant: 2 } };
  const lineaire = { valeur: { base: { x: 1, 1: -3 }, exposant: 1 } };
  const entier = { valeur: { base: 2, exposant: 1 } };
  assert.equal(peutPoser([carre], lineaire, 'factoriser'), false);
  assert.equal(peutPoser([lineaire], lineaire, 'factoriser'), true);
  assert.equal(peutPoser([lineaire, lineaire], entier, 'factoriser'), true);
  assert.equal(peutPoser([lineaire, lineaire], lineaire, 'factoriser'), false);
  assert.equal(peutPoser([], carre, 'factoriser'), true);
  assert.equal(peutPoser([{ valeur: { x: 1 } }], { valeur: { x: -1 } }, 'developper'), true);
});

test('reponseDesTuiles : null si rien, somme ou liste sinon', () => {
  assert.equal(reponseDesTuiles([], 'developper'), null);
  assert.equal(reponseDesTuiles([], 'factoriser'), null);
  assert.deepEqual(reponseDesTuiles([{ valeur: { x2: 1 } }, { valeur: { 1: -9 } }], 'developper'), { x2: 1, 1: -9 });
  const f = { base: 2, exposant: 1 };
  assert.deepEqual(reponseDesTuiles([{ valeur: f }], 'factoriser'), [f]);
});

test('le plafond de distracteurs est respecté', () => {
  const item = construireItem('N2_DOUBLE_DEV', { a: 2, b: 3, c: 4, d: 5 });
  const { tuiles } = preparerTuiles(item, creerHasard(5), { maxDistracteurs: 2 });
  assert.equal(faux(tuiles).length, 2);
});

// ── Générique : cent tirages par gabarit ────────────────────────────────────
for (const g of GABARITS) {
  test(`${g.id} : cent jeux de tuiles sains`, () => {
    const h = creerHasard(300);
    for (let i = 0; i < 100; i++) {
      const item = tirerItem(g, h, { palier: 1 + (i % 3) });
      const { tuiles } = preparerTuiles(item, h);
      assert.equal(new Set(tuiles.map((t) => t.cle)).size, tuiles.length, `${g.id} : doublon`);
      assert.ok(faux(tuiles).length >= 2 && faux(tuiles).length <= 4, `${g.id} : ${faux(tuiles).length} distracteurs`);
      assert.ok(tuiles.every((t) => typeof t.html === 'string' && t.html.length > 0));
      const bonnes = justes(tuiles);
      if (item.sens === 'developper') {
        assert.ok(egal(reponseDesTuiles(bonnes, 'developper'), item.attendu), `${g.id} : la somme des justes`);
      } else {
        // Les justes se posent l'une après l'autre sans dépasser le degré 2, et leur produit redonne l'énoncé.
        const posees = [];
        for (const t of bonnes) { assert.ok(peutPoser(posees, t, 'factoriser')); posees.push(t); }
        assert.ok(egal(developper(reponseDesTuiles(bonnes, 'factoriser')), item.enonce), `${g.id} : le produit des justes`);
      }
    }
  });
}
```

- [ ] **Step 2: Lancer pour voir l'échec**

Run: `cd /opt/algebre && node --test test/tuiles.test.js 2>&1 | grep -E "^(not ok|# (pass|fail))|Cannot find"`
Expected: `Cannot find module … tuiles.js`.

- [ ] **Step 3: Implémenter la partie pure**

Créer `client/js/tuiles.js` (le rendu DOM est ajouté en tâche 6, sous un séparateur) :

```js
// client/js/tuiles.js — le mode de saisie « tuiles ».
//
// Rôle : l'élève assemble la réponse en touchant des tuiles. Pour un
// développement, les tuiles sont des termes (x², 6x, −6x, 9…) ; pour une
// factorisation, des facteurs (3, x, (2x − 5), (x + 3)²). Parmi elles, des
// distracteurs tirés de la table d'erreurs et des opposés de signe.
//
// La partie pure (préparer le jeu, règles de pose, lire la réponse) est
// testée en Node ; le rendu DOM, en bas du fichier, se vérifie à l'écran.
// À lire après distracteurs.js.

import { polynome, ajouter, degre, versHtml, MONOMES } from './moteur.js';
import { assembler } from './erreurs.js';
import { candidatsFaux } from './distracteurs.js';

/**
 * La clé canonique d'une valeur de tuile, pour comparer et dédoublonner.
 * Reçoit : un polynôme à un monôme, ou un facteur { base, exposant }.
 * Renvoie : une chaîne. Deux tuiles de même clé sont la même tuile.
 */
export function cleTuile(valeur) {
  if ('exposant' in valeur) {
    const base = Number.isInteger(valeur.base) ? `n${valeur.base}` : JSON.stringify(polynome(valeur.base));
    return `${valeur.exposant}:${base}`;
  }
  const [monome, coefficient] = Object.entries(polynome(valeur))[0];
  return `${monome}:${coefficient}`;
}

/** Fabrique une tuile ; le HTML d'un facteur passe par une forme à un seul facteur. */
function tuile(valeur, juste) {
  const facteur = 'exposant' in valeur;
  return {
    id: cleTuile(valeur),
    cle: cleTuile(valeur),
    html: versHtml(facteur ? [valeur] : valeur),
    juste,
    valeur,
    monome: facteur ? undefined : Object.keys(polynome(valeur))[0],
  };
}

/** Les termes d'un polynôme, chacun comme un polynôme à un monôme. */
function termes(p) {
  return MONOMES.filter((m) => m in p).map((m) => polynome({ [m]: p[m] }));
}

/**
 * Les « opposés » d'un facteur juste, dans l'ordre : le second terme (tout
 * sauf x) opposé, puis le premier terme (x) opposé. Pour un entier k :
 * k − 1 (ou k + 1 si k vaut 2, pour ne pas fabriquer un facteur 1).
 * Reçoit : un facteur. Renvoie : une liste de facteurs, vide pour « x » seul
 * (il n'a ni second terme, ni opposé utile : −x(−ax − b) serait juste).
 */
function opposes(f) {
  if (Number.isInteger(f.base)) return [{ base: f.base >= 3 ? f.base - 1 : f.base + 1, exposant: f.exposant }];
  const monomes = Object.keys(f.base);
  if (monomes.length < 2) return [];
  const second = { ...f.base };
  for (const m of monomes) if (m !== 'x') second[m] = -second[m];
  const premier = { ...f.base, x: -f.base.x };
  return [{ base: polynome(second), exposant: f.exposant }, { base: polynome(premier), exposant: f.exposant }];
}

/** Mélange une liste en place (Fisher-Yates) avec le générateur à graine. */
function melanger(liste, hasard) {
  for (let i = liste.length - 1; i > 0; i--) {
    const j = hasard.entier(0, i);
    [liste[i], liste[j]] = [liste[j], liste[i]];
  }
  return liste;
}

/**
 * Prépare le jeu de tuiles d'un item.
 * Reçoit : l'item, le générateur, et en option le plafond de distracteurs.
 * Renvoie : { tuiles }, mélangées. Les justes couvrent exactement la réponse
 * attendue ; les distracteurs viennent des candidats faux (table d'erreurs
 * et formes voisines) puis des opposés de signe, sans doublon.
 */
export function preparerTuiles(item, hasard, { maxDistracteurs = 4 } = {}) {
  const developpement = item.sens === 'developper';
  const valeursJustes = developpement ? termes(item.attendu) : item.attendu.facteurs;
  const justes = valeursJustes.map((v) => tuile(v, true));
  const cles = new Set(justes.map((t) => t.cle));

  // Les candidats, dans l'ordre de priorité : table et voisines, puis opposés.
  const candidats = [];
  for (const r of candidatsFaux(item)) {
    if (developpement) candidats.push(...termes(r));
    else candidats.push(...assembler(item, r));
  }
  // Les opposés : en développement l'opposé de chaque terme ; en
  // factorisation d'abord les seconds termes opposés de tous les facteurs,
  // puis les premiers termes, pour que le signe « classique » passe avant.
  if (developpement) {
    for (const v of valeursJustes) candidats.push(polynome({ [Object.keys(v)[0]]: -Object.values(v)[0] }));
  } else {
    const parFacteur = valeursJustes.map(opposes);
    for (let rang = 0; rang < 2; rang++) for (const liste of parFacteur) if (liste[rang]) candidats.push(liste[rang]);
  }

  const distracteurs = [];
  for (const v of candidats) {
    if (distracteurs.length >= maxDistracteurs) break;
    const cle = cleTuile(v);
    if (cles.has(cle)) continue;
    cles.add(cle);
    distracteurs.push(tuile(v, false));
  }
  return { tuiles: melanger([...justes, ...distracteurs], hasard) };
}

/** Le degré d'un facteur posé : celui de sa base, fois son exposant. */
function degreFacteur(f) {
  return Number.isInteger(f.base) ? 0 : degre(f.base) * f.exposant;
}

/**
 * Peut-on poser cette tuile ? En factorisation, seulement si le degré total
 * reste au plus 2 : le moteur refuse au-delà, et une tuile grisée vaut mieux
 * qu'une exception. En développement, toujours (le rendu échange par monôme).
 */
export function peutPoser(posees, tuile, sens) {
  if (sens === 'developper') return true;
  const total = posees.reduce((s, t) => s + degreFacteur(t.valeur), 0) + degreFacteur(tuile.valeur);
  return total <= 2;
}

/**
 * La réponse formée par les tuiles posées.
 * Reçoit : les tuiles posées et le sens. Renvoie : un polynôme (somme), un
 * tableau de facteurs, ou null si rien n'est posé.
 */
export function reponseDesTuiles(posees, sens) {
  if (posees.length === 0) return null;
  if (sens === 'developper') return posees.reduce((somme, t) => ajouter(somme, t.valeur), polynome());
  return posees.map((t) => t.valeur);
}
```

- [ ] **Step 4: Lancer pour voir le succès**

Run: `cd /opt/algebre && node --test test/tuiles.test.js 2>&1 | grep -E "^(not ok|# (pass|fail))"`
Expected: `# fail 0`. Si le générique échoue sur « distracteurs » pour un gabarit, lire quel gabarit et combien : les deux opposés d'un facteur linéaire garantissent deux distracteurs à tout gabarit de factorisation (N3_FACT_X : la table et le premier terme opposé) ; vérifier `opposes` sur ce cas avant de toucher au test.

- [ ] **Step 5: Suite complète, puis commit**

Run: `cd /opt/algebre && npm test 2>&1 | grep -E "^# (pass|fail)"`
Expected: `# fail 0`.

```bash
git add client/js/tuiles.js test/tuiles.test.js
git commit -F- <<'MSG'
feat(tuiles): le matériel des tuiles, justes et distracteurs

Termes en développement, facteurs en factorisation ; distracteurs
tirés des candidats faux puis des opposés de signe ; règle de pose qui
borne le degré à 2 ; lecture de la réponse au format du juge.

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

---

### Task 4: La chasse l'erreur, partie pure

**Files:**
- Create: `client/js/chasse.js` (partie pure ; le rendu vient en tâche 7)
- Test: `test/chasse.test.js`

**Interfaces:**
- Consumes: `candidatsFaux(item)` (tâche 2) ; `diagnostiquer(item, reponse)`, `assembler` de `erreurs.js` ; `polynome`, `developper`, `versHtml` de `moteur.js`.
- Produces: `preparerChasse(item, hasard)` → `{ propositions, nbNommees }` ; `propositions` : quatre `{ id, html, juste, reponse, code, message }` mélangées, `code: null` pour la juste ; `nbNommees` : le nombre de fausses dont le code n'est pas `CALCUL`. Aussi `MESSAGE_CHASSE_CALCUL` exporté.

- [ ] **Step 1: Écrire les tests qui échouent**

Créer `test/chasse.test.js` :

```js
// test/chasse.test.js — les quatre propositions de la chasse l'erreur.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerHasard } from '../client/js/hasard.js';
import { GABARITS, construireItem, tirerItem } from '../client/js/gabarits.js';
import { polynome, developper } from '../client/js/moteur.js';
import { diagnostiquer, assembler } from '../client/js/erreurs.js';
import { preparerChasse, MESSAGE_CHASSE_CALCUL } from '../client/js/chasse.js';

/** La clé d'une proposition : son polynôme développé, en JSON canonique. */
function cle(item, reponse) {
  const p = item.sens === 'developper' ? polynome(reponse) : developper(assembler(item, reponse));
  return JSON.stringify(Object.fromEntries(Object.entries(p).sort()));
}

test('quatre propositions, une juste, trois nommées quand la table suffit', () => {
  const item = construireItem('N2_DOUBLE_DEV', { a: 2, b: 3, c: 4, d: 5 });
  const { propositions, nbNommees } = preparerChasse(item, creerHasard(1));
  assert.equal(propositions.length, 4);
  assert.equal(propositions.filter((p) => p.juste).length, 1);
  assert.equal(nbNommees, 3);
  const juste = propositions.find((p) => p.juste);
  assert.equal(juste.code, null);
  assert.deepEqual(diagnostiquer(item, juste.reponse), { juste: true });
  for (const p of propositions.filter((x) => !x.juste)) {
    assert.equal(diagnostiquer(item, p.reponse).code, p.code);
    assert.ok(p.message.length > 5);
  }
});

test('le bouche-trou de calcul n’apparaît que si la table manque', () => {
  const item = construireItem('N3_FACT_X', { a: 3, b: 4 }); // une seule erreur nommée
  const { propositions, nbNommees } = preparerChasse(item, creerHasard(2));
  assert.equal(propositions.length, 4);
  assert.equal(nbNommees, 1);
  const calculs = propositions.filter((p) => p.code === 'CALCUL');
  assert.equal(calculs.length, 2);
  assert.ok(calculs.every((p) => p.message === MESSAGE_CHASSE_CALCUL));
  assert.ok(calculs.every((p) => p.reponse.forme === 'x'));
});

test('k = −1 : SIGNE_MANGE et DIST_PARTIELLE ne font qu’une proposition (Review Focus 3)', () => {
  const item = construireItem('N1_SIGNE_DEV', { k: -1, a: 2, b: -5 }); // −(2x − 5) = −2x + 5
  const { propositions, nbNommees } = preparerChasse(item, creerHasard(3));
  assert.equal(nbNommees, 1);
  assert.equal(new Set(propositions.map((p) => cle(item, p.reponse))).size, 4);
});

test('une factorisation : la juste porte la forme attendue, les voisines sont nommées', () => {
  const item = construireItem('N4_DIFF_FACT', { a: 1, b: 1, second: '1' }); // x² − 1, table vide
  const { propositions, nbNommees } = preparerChasse(item, creerHasard(4));
  assert.deepEqual(propositions.find((p) => p.juste).reponse, { forme: 'diff', coefficients: { a: 1, b: 1, c: 1, d: 1 } });
  assert.equal(nbNommees, 2); // (x + 1)² et (x − 1)² → RECO_FORME
  assert.ok(propositions.some((p) => p.code === 'RECO_FORME'));
});

// ── Générique : cent tirages par gabarit ────────────────────────────────────
for (const g of GABARITS) {
  test(`${g.id} : cent chasses saines`, () => {
    const h = creerHasard(400);
    for (let i = 0; i < 100; i++) {
      const item = tirerItem(g, h, { palier: 1 + (i % 3) });
      const { propositions } = preparerChasse(item, h);
      assert.equal(propositions.length, 4, `${g.id} : ${propositions.length} propositions`);
      assert.equal(propositions.filter((p) => p.juste).length, 1);
      assert.equal(new Set(propositions.map((p) => cle(item, p.reponse))).size, 4, `${g.id} : doublon`);
      assert.equal(new Set(propositions.map((p) => p.html)).size, 4, `${g.id} : deux HTML identiques`);
      for (const p of propositions) {
        const d = diagnostiquer(item, p.reponse);
        assert.equal(d.juste, p.juste, `${g.id} : ${p.html}`);
        if (!p.juste) assert.equal(d.code, p.code);
      }
    }
  });
}
```

- [ ] **Step 2: Lancer pour voir l'échec**

Run: `cd /opt/algebre && node --test test/chasse.test.js 2>&1 | grep -E "^(not ok|# (pass|fail))|Cannot find"`
Expected: `Cannot find module … chasse.js`.

- [ ] **Step 3: Implémenter la partie pure**

Créer `client/js/chasse.js` :

```js
// client/js/chasse.js — le mode de saisie « chasse l'erreur ».
//
// Rôle : quatre développements ou factorisations, une seule juste, les
// trois autres fabriquées depuis la table d'erreurs du gabarit (et les
// formes voisines). L'élève touche la bonne ; après la réponse, chaque
// mauvaise proposition est nommée. Ce module ne juge pas : il DEMANDE au
// juge le nom de chaque proposition fausse, pour que l'annotation dise
// exactement ce que le diagnostic dirait.
//
// La partie pure est testée en Node ; le rendu DOM, en bas, à l'écran.
// À lire après tuiles.js.

import { polynome, developper, versHtml } from './moteur.js';
import { diagnostiquer, assembler } from './erreurs.js';
import { candidatsFaux } from './distracteurs.js';

/** Le message d'une proposition fausse sans erreur nommée (bouche-trou ou CALCUL). */
export const MESSAGE_CHASSE_CALCUL = 'une erreur de calcul, sans nom : vérifie chaque coefficient.';

/** Nombre de propositions fausses. */
const NB_FAUSSES = 3;

/** Le polynôme développé d'une réponse, en JSON canonique (clés triées) : la clé de dédoublonnage. */
function cleReponse(item, reponse) {
  const p = item.sens === 'developper' ? polynome(reponse) : developper(assembler(item, reponse));
  return JSON.stringify(Object.fromEntries(Object.entries(p).sort()));
}

/** Le HTML d'une réponse : le polynôme, ou la forme assemblée. */
function htmlReponse(item, reponse) {
  return item.sens === 'developper' ? versHtml(reponse) : versHtml(assembler(item, reponse));
}

/**
 * Des bouche-trous : la juste avec UN coefficient décalé de ±1 puis ±2.
 * Développement : le coefficient du deuxième monôme de la structure (le
 * terme en x, ou en xy). Factorisation : le second terme du premier facteur
 * linéaire (le coefficient `b` de toutes les formes), sous la forme attendue.
 * Reçoit : l'item, et le signe du premier décalage (±1). Renvoie : une liste
 * de réponses, dans l'ordre d'essai.
 */
function boucheTrous(item, signe) {
  const decalages = [signe, -signe, 2 * signe, -2 * signe];
  if (item.sens === 'developper') {
    // Le monôme de degré 1 de la structure (x, ou xy avec la seconde lettre).
    const monome = item.structure.find((m) => m === 'x' || m === 'xy') ?? item.structure[0];
    return decalages.map((d) => polynome({ ...item.attendu, [monome]: (item.attendu[monome] ?? 0) + d }));
  }
  const { forme, coefficients } = item.attendu;
  return decalages.map((d) => ({ forme, coefficients: { ...coefficients, b: coefficients.b + d } }));
}

/** Mélange en place (Fisher-Yates) avec le générateur à graine. */
function melanger(liste, hasard) {
  for (let i = liste.length - 1; i > 0; i--) {
    const j = hasard.entier(0, i);
    [liste[i], liste[j]] = [liste[j], liste[i]];
  }
  return liste;
}

/**
 * Prépare les quatre propositions d'un item.
 * Reçoit : l'item et le générateur.
 * Renvoie : { propositions, nbNommees }. Les fausses sont prises dans les
 * candidats faux (table d'abord), dédoublonnées par développement, jugées
 * pour porter leur code et leur message ; puis complétées par des
 * bouche-trous de calcul si la table ne suffit pas.
 */
export function preparerChasse(item, hasard) {
  const juste = item.sens === 'developper'
    ? item.attendu
    : { forme: item.attendu.forme, coefficients: item.attendu.coefficients };
  const cles = new Set([cleReponse(item, juste)]);
  const propositions = [{ id: 'juste', html: htmlReponse(item, juste), juste: true, reponse: juste, code: null, message: null }];

  // Une proposition fausse, si elle est bien fausse et nouvelle.
  const ajouter = (reponse) => {
    if (propositions.length > NB_FAUSSES) return;
    const cle = cleReponse(item, reponse);
    if (cles.has(cle)) return;
    const d = diagnostiquer(item, reponse);
    if (d.juste) return; // une « erreur » qui redonne la bonne réponse n'en est pas une
    cles.add(cle);
    propositions.push({
      id: `faux${propositions.length}`,
      html: htmlReponse(item, reponse),
      juste: false,
      reponse,
      code: d.code,
      message: d.code === 'CALCUL' ? MESSAGE_CHASSE_CALCUL : d.message,
    });
  };

  for (const r of candidatsFaux(item)) ajouter(r);
  const nbNommees = propositions.filter((p) => !p.juste && p.code !== 'CALCUL').length;
  // Le signe du premier décalage est tiré AVANT de savoir s'il servira, pour
  // que la suite du tirage ne dépende pas de la taille de la table.
  const signe = hasard.entier(0, 1) === 0 ? 1 : -1;
  for (const r of boucheTrous(item, signe)) ajouter(r);

  return { propositions: melanger(propositions, hasard), nbNommees };
}
```

- [ ] **Step 4: Lancer pour voir le succès**

Run: `cd /opt/algebre && node --test test/chasse.test.js 2>&1 | grep -E "^(not ok|# (pass|fail))"`
Expected: `# fail 0`. Si un gabarit n'atteint pas quatre propositions, lire lequel : quatre bouche-trous après la table couvrent tous les gabarits actuels ; une collision de HTML entre deux clés différentes signalerait un bug d'affichage, pas de la chasse.

- [ ] **Step 5: Suite complète, puis commit**

Run: `cd /opt/algebre && npm test 2>&1 | grep -E "^# (pass|fail)"`
Expected: `# fail 0`.

```bash
git add client/js/chasse.js test/chasse.test.js
git commit -F- <<'MSG'
feat(chasse): les quatre propositions, nommées par le juge

Une juste, trois fausses prises dans les candidats faux et dédoublonnées
par développement ; chaque fausse porte le code et le message que le
diagnostic lui donne ; bouche-trous de calcul si la table ne suffit pas.

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

---

### Task 5: L'engin : mode, rappel espacé, options

**Files:**
- Modify: `client/js/adaptatif.js`
- Test: `test/adaptatif.test.js`

**Interfaces:**
- Consumes: `preparerChasse(item, hasard)` (tâche 4) ; `etatCompetence`, `tirerItem` existants.
- Produces:
  - `CONFIG` enrichi : `TUILES_DISTRACTEURS_MAX`, `CHASSE_MIN_ERREURS_NOMMEES`, `MODE_MIN_TENTATIVES`, `MODE_TUILES_DES`, `MODE_CHASSE_DES`, `RAPPEL_JOURS`, `RAPPEL_PAR_PALIER`, `RAPPEL_MAX`.
  - `MODES = ['trous', 'tuiles', 'chasse']`.
  - `poidsCompetence(progression, code, maintenant = Date.now())` → nombre.
  - `chasseEligible(item, hasard)` → booléen.
  - `choisirMode(progression, item, hasard, modeForce = null)` → `'trous' | 'tuiles' | 'chasse'`.
  - `choisirItem(progression, hasard, { modeForce = null, maintenant = Date.now() } = {})` → item avec `item.mode` posé. L'appel à deux arguments reste valable.

- [ ] **Step 1: Écrire les tests qui échouent**

Dans `test/adaptatif.test.js`, étendre l'import :

```js
import {
  CONFIG, MODES, creerProgression, etatCompetence, niveauxDebloques, choisirItem, enregistrerTentative, bilanSession,
  poidsCompetence, choisirMode, chasseEligible,
} from '../client/js/adaptatif.js';
```

et ajouter à la fin :

```js
// ── Tranche 2 : le mode de saisie ───────────────────────────────────────────

const JOUR = 86400000;
const itemN1 = construireItem('N1_DIST_DEV', { k: 2, a: 3, b: 4 });

/** Date toutes les tentatives de la progression au même instant. */
function dater(progression, instant) {
  const date = new Date(instant).toISOString();
  for (const c of Object.values(progression.competences)) for (const t of c.tentatives) t.date = date;
}

test('choisirMode : trous tant que la compétence est neuve ou faible', () => {
  const p = creerProgression();
  const h = creerHasard(20);
  assert.equal(choisirMode(p, itemN1, h), 'trous');
  jouer(p, 2, true);
  assert.equal(choisirMode(p, itemN1, h), 'trous', 'moins de MODE_MIN_TENTATIVES');
  jouer(p, 4, false, 'SIGNE_MANGE'); // 2/6
  assert.equal(choisirMode(p, itemN1, h), 'trous');
});

test('choisirMode : tuiles en progrès, chasse près de la maîtrise, mélange une fois maîtrisée', () => {
  const p = creerProgression();
  const h = creerHasard(21);
  jouer(p, 5, true);
  jouer(p, 5, false, 'CALCUL'); // 5/10
  assert.equal(choisirMode(p, itemN1, h), 'tuiles');
  const q = creerProgression();
  jouer(q, 1, false, 'CALCUL');
  jouer(q, 9, true); // 9/10, mais CALCUL n'empêche pas la maîtrise : on le place avant les 5 dernières
  assert.ok(etatCompetence(q, 'DIST').maitrisee);
  const vus = new Set();
  for (let i = 0; i < 200; i++) vus.add(choisirMode(q, itemN1, h));
  assert.deepEqual([...vus].sort(), [...MODES].sort());
  const r = creerProgression();
  jouer(r, 9, true);
  jouer(r, 1, false, 'SIGNE_MANGE'); // 9/10, mais une erreur nommée récente : pas maîtrisée, taux 0,9
  assert.ok(!etatCompetence(r, 'DIST').maitrisee);
  assert.equal(choisirMode(r, itemN1, h), 'chasse');
});

test('choisirMode : la compétence la plus faible de l’item décide', () => {
  const p = creerProgression();
  jouer(p, 10, true); // DIST et SIGNE à 10/10
  // DOUBLE neuve : l'item de niveau 2 porte DOUBLE et SIGNE → trous.
  const item2 = construireItem('N2_DOUBLE_DEV', { a: 1, b: 2, c: 3, d: 4 });
  assert.equal(choisirMode(p, item2, creerHasard(22)), 'trous');
});

test('mode forcé : respecté, sauf la garde de la chasse (Review Focus 4)', () => {
  const p = creerProgression();
  const h = creerHasard(23);
  assert.equal(choisirMode(p, itemN1, h, 'tuiles'), 'tuiles');
  assert.equal(choisirMode(p, itemN1, h, 'chasse'), 'chasse');
  const itemX = construireItem('N3_FACT_X', { a: 3, b: 4 }); // une seule erreur nommée
  assert.equal(chasseEligible(itemX, h), false);
  assert.equal(choisirMode(p, itemX, h, 'chasse'), 'tuiles');
  assert.equal(choisirMode(p, itemN1, h, 'engin'), 'trous', '« engin » vaut null');
});

test('choisirItem pose item.mode et accepte les options', () => {
  const p = creerProgression();
  const h = creerHasard(24);
  for (let i = 0; i < 20; i++) assert.equal(choisirItem(p, h).mode, 'trous');
  assert.equal(choisirItem(p, h, { modeForce: 'tuiles' }).mode, 'tuiles');
});

test('rappel espacé : le poids d’une compétence maîtrisée monte avec les jours, plafonné', () => {
  const p = creerProgression();
  jouer(p, 10, true);
  const t0 = Date.parse('2026-10-11T10:00:00Z');
  dater(p, t0);
  assert.equal(poidsCompetence(p, 'DIST', t0), CONFIG.POIDS_RAPPEL);
  assert.equal(poidsCompetence(p, 'DIST', t0 + 2 * JOUR), CONFIG.POIDS_RAPPEL);
  assert.ok(Math.abs(poidsCompetence(p, 'DIST', t0 + 3 * JOUR) - (CONFIG.POIDS_RAPPEL + CONFIG.RAPPEL_PAR_PALIER)) < 1e-9);
  assert.equal(poidsCompetence(p, 'DIST', t0 + 15 * JOUR), CONFIG.RAPPEL_MAX);
  assert.equal(poidsCompetence(p, 'DIST', t0 + 300 * JOUR), CONFIG.RAPPEL_MAX);
  // Une tentative du jour ramène le rappel au plancher.
  jouer(p, 1, true);
  dater(p, t0 + 300 * JOUR);
  assert.equal(poidsCompetence(p, 'DIST', t0 + 300 * JOUR), CONFIG.POIDS_RAPPEL);
  // Non maîtrisée : la formule de la tranche 1, sans rappel.
  const q = creerProgression();
  jouer(q, 5, true);
  jouer(q, 5, false, 'SIGNE_MANGE');
  assert.ok(Math.abs(poidsCompetence(q, 'DIST', t0 + 300 * JOUR) - (0.5 + CONFIG.POIDS_PLANCHER)) < 1e-9);
});

test('rappel espacé : une tentative sans date compte comme du jour (Review Focus 5)', () => {
  const p = creerProgression();
  jouer(p, 10, true);
  for (const t of p.competences.DIST.tentatives) delete t.date;
  const poids = poidsCompetence(p, 'DIST', Date.parse('2027-01-01T00:00:00Z'));
  assert.ok(Number.isFinite(poids));
  assert.equal(poids, CONFIG.POIDS_RAPPEL);
});

test('choisirItem : une compétence maîtrisée oubliée revient plus souvent', () => {
  const p = creerProgression();
  jouer(p, 10, true); // DIST, SIGNE maîtrisées → niveau 2 ouvert, DOUBLE neuve (poids 1,1)
  const t0 = Date.parse('2026-10-11T10:00:00Z');
  dater(p, t0);
  const compter = (maintenant) => {
    const h = creerHasard(25);
    let n = 0;
    for (let i = 0; i < 300; i++) if (choisirItem(p, h, { maintenant }).competences.includes('DIST')) n++;
    return n;
  };
  const frais = compter(t0);
  const oublie = compter(t0 + 30 * JOUR);
  assert.ok(oublie > frais + 20, `${frais} → ${oublie}`);
});

test('une progression de tranche 1 joue sans erreur', () => {
  const p = creerProgression();
  jouer(p, 10, true);
  for (const t of p.competences.DIST.tentatives) delete t.mode;
  const h = creerHasard(26);
  for (let i = 0; i < 30; i++) {
    const item = choisirItem(p, h);
    assert.ok(MODES.includes(item.mode));
    enregistrerTentative(p, item, { juste: true }, 500);
  }
});
```

- [ ] **Step 2: Lancer pour voir l'échec**

Run: `cd /opt/algebre && node --test test/adaptatif.test.js 2>&1 | grep -E "^(not ok|# (pass|fail))|does not provide"`
Expected: `SyntaxError: … does not provide an export named 'MODES'` (ou `chasseEligible`), tout le fichier en échec.

- [ ] **Step 3: Implémenter**

Dans `client/js/adaptatif.js` :

1. Importer la chasse (au-dessus de l'engin dans l'ordre de lecture) :

```js
import { preparerChasse } from './chasse.js';
```

2. Compléter `CONFIG` :

```js
  // ── Tranche 2 ──
  TUILES_DISTRACTEURS_MAX: 4,     // distracteurs au plus dans un jeu de tuiles
  CHASSE_MIN_ERREURS_NOMMEES: 2,  // erreurs nommées distinctes pour proposer la chasse
  MODE_MIN_TENTATIVES: 3,         // en dessous, toujours les trous
  MODE_TUILES_DES: 0.5,           // taux à partir duquel l'engin propose les tuiles
  MODE_CHASSE_DES: 0.8,           // taux à partir duquel il propose la chasse l'erreur
  RAPPEL_JOURS: 3,                // tranche de jours sans pratique
  RAPPEL_PAR_PALIER: 0.1,         // poids ajouté par tranche à une compétence maîtrisée
  RAPPEL_MAX: 0.5,                // plafond du poids de rappel
```

3. Après `CODES_GENERIQUES` :

```js
/** Les trois modes de saisie, dans l'ordre de l'échelle (du plus guidé au plus rapide). */
export const MODES = ['trous', 'tuiles', 'chasse'];
const JOUR_MS = 86400000;
```

4. Remplacer `poids` par :

```js
/**
 * Le nombre de jours écoulés depuis la dernière tentative de la fenêtre.
 * Reçoit : la progression, le code, l'instant courant (ms).
 * Renvoie : un nombre ≥ 0 ; 0 si aucune tentative n'a de date lisible
 * (fichier retouché à la main) : on ne sait pas, on ne pénalise pas.
 */
function joursSansPratique(progression, code, maintenant) {
  const dates = (progression.competences[code]?.tentatives ?? [])
    .map((t) => Date.parse(t.date))
    .filter(Number.isFinite);
  if (dates.length === 0) return 0;
  return Math.max(0, (maintenant - Math.max(...dates)) / JOUR_MS);
}

/**
 * Le poids d'une compétence dans le tirage : fort si fragile ; léger si
 * maîtrisée, mais croissant avec le temps sans pratique (rappel espacé),
 * plafonné. Reçoit : la progression, le code, l'instant courant.
 */
export function poidsCompetence(progression, code, maintenant = Date.now()) {
  const { taux, maitrisee } = etatCompetence(progression, code);
  if (!maitrisee) return 1 - taux + CONFIG.POIDS_PLANCHER;
  const paliers = Math.floor(joursSansPratique(progression, code, maintenant) / CONFIG.RAPPEL_JOURS);
  return Math.min(CONFIG.RAPPEL_MAX, CONFIG.POIDS_RAPPEL + CONFIG.RAPPEL_PAR_PALIER * paliers);
}
```

5. Avant `choisirItem`, ajouter :

```js
/**
 * La chasse vaut-elle pour cet item ? Seulement si la table (et les formes
 * voisines) fournissent assez d'erreurs nommées distinctes : sinon les
 * propositions seraient des bouche-trous de calcul, et le mode perdrait son
 * sens. Reçoit : l'item et un générateur. Renvoie : un booléen.
 */
export function chasseEligible(item, hasard) {
  return preparerChasse(item, hasard).nbNommees >= CONFIG.CHASSE_MIN_ERREURS_NOMMEES;
}

/**
 * Choisit le mode de saisie d'un item (brief §7) : compétence faible → trous ;
 * en progrès → tuiles ; proche de la maîtrise → chasse ; maîtrisée → au
 * hasard. La compétence la plus faible de l'item décide. Un mode forcé
 * court-circuite l'échelle, pas la garde de la chasse.
 * Reçoit : la progression, l'item, un générateur, et le mode forcé
 * ('trous' | 'tuiles' | 'chasse', autre chose = l'engin choisit).
 * Renvoie : 'trous' | 'tuiles' | 'chasse'.
 */
export function choisirMode(progression, item, hasard, modeForce = null) {
  let mode;
  if (MODES.includes(modeForce)) {
    mode = modeForce;
  } else {
    const etats = item.competences.map((c) => etatCompetence(progression, c));
    const faible = etats.reduce((a, b) => (b.taux < a.taux ? b : a));
    if (faible.maitrisee) mode = hasard.choisir(MODES);
    else if (faible.nbTentatives < CONFIG.MODE_MIN_TENTATIVES || faible.taux < CONFIG.MODE_TUILES_DES) mode = 'trous';
    else if (faible.taux < CONFIG.MODE_CHASSE_DES) mode = 'tuiles';
    else mode = 'chasse';
  }
  if (mode === 'chasse' && !chasseEligible(item, hasard)) mode = 'tuiles';
  return mode;
}
```

6. Dans `choisirItem` : signature `choisirItem(progression, hasard, options = {})`, puis en tête `const { modeForce = null, maintenant = Date.now() } = options;` ; le tirage de la compétence utilise `poidsCompetence(progression, c, maintenant)` ; et les deux `return` deviennent :

```js
    if (!deja) return avecMode(item);
  }
  return avecMode(tirerItem(gabarit, hasard, options));
```

avec, juste avant la boucle :

```js
  const avecMode = (item) => { item.mode = choisirMode(progression, item, hasard, modeForce); return item; };
```

Attention : `options` était déjà le nom de l'objet `{ palier }` passé à `tirerItem` ; renommer celui-ci `optionsTirage` pour ne pas confondre. Mettre à jour l'en-tête de `choisirItem` (options, item.mode).

- [ ] **Step 4: Lancer pour voir le succès**

Run: `cd /opt/algebre && node --test test/adaptatif.test.js 2>&1 | grep -E "^(not ok|# (pass|fail))"`
Expected: `# fail 0`. Le test « compétence maîtrisée oubliée » compare deux comptages à graine fixe : s'il échoue de peu, lire les deux nombres ; le poids de DIST passe de 0,1 à 0,5 contre 1,1 pour DOUBLE, l'écart attendu est net (de l'ordre de 25 → 90).

- [ ] **Step 5: Suite complète, puis commit**

Run: `cd /opt/algebre && npm test 2>&1 | grep -E "^# (pass|fail)"`
Expected: `# fail 0`.

```bash
git add client/js/adaptatif.js test/adaptatif.test.js
git commit -F- <<'MSG'
feat(adaptatif): le mode de saisie et le rappel espacé

L'échelle du brief (trous, tuiles, chasse, puis mélange), décidée par
la compétence la plus faible de l'item, avec la garde de la chasse et
le mode forcé ; le poids d'une compétence maîtrisée monte par paliers
de jours sans pratique, plafonné ; choisirItem pose item.mode.

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

---

### Task 6: Le rendu des tuiles

**Files:**
- Modify: `client/js/tuiles.js` (ajout du rendu, sous un séparateur)
- Modify: `client/style.css`

**Interfaces:**
- Consumes: `peutPoser`, `reponseDesTuiles` (tâche 3) ; `versHtml` de `moteur.js`.
- Produces: `rendreTuiles(conteneur, tuiles, item, surValider)` → `{ lire(), focus() }`, même contrat que les rendus de `trous.js`. `surValider` n'est pas branché (pas de touche Entrée sur des tuiles) ; il est accepté pour l'uniformité des signatures.

Pas de test unitaire du DOM (conception §7) : la vérification est à l'écran, tâche 9.

- [ ] **Step 1: Ajouter le rendu**

À la fin de `client/js/tuiles.js` :

```js
// ── Rendu ────────────────────────────────────────────────────────────────────

/** Le rang d'affichage d'un facteur : les nombres d'abord, puis x, puis les parenthèses. */
function rangAffichage(f) {
  if (Number.isInteger(f.base)) return 0;
  return Object.keys(f.base).length === 1 ? 1 : 2;
}

/** Le HTML de la réponse en construction : « … » tant que rien n'est posé. */
function htmlReponse(posees, sens) {
  const r = reponseDesTuiles(posees, sens);
  if (r === null) return '…';
  // Un produit s'affiche dans un ordre lisible, quel que soit l'ordre de pose.
  return versHtml(sens === 'developper' ? r : [...r].sort((a, b) => rangAffichage(a) - rangAffichage(b)));
}

/**
 * Affiche la réponse en construction et les tuiles ; toucher pose, retoucher
 * enlève. Développement : une tuile par monôme (poser −6x quand 6x est posée
 * fait l'échange). Factorisation : une tuile qui ferait dépasser le degré 2
 * est désactivée tant que c'est le cas.
 * Reçoit : le conteneur, les tuiles (de preparerTuiles), l'item, la fonction
 * de validation (non branchée ici). Renvoie : { lire() → réponse | null, focus() }.
 */
export function rendreTuiles(conteneur, tuiles, item, surValider) { // eslint-disable-line no-unused-vars
  conteneur.innerHTML = '';
  const reponse = document.createElement('p');
  reponse.className = 'expression reponse-tuiles';
  reponse.setAttribute('aria-live', 'polite');
  const zone = document.createElement('div');
  zone.className = 'tuiles';
  zone.setAttribute('role', 'group');
  zone.setAttribute('aria-label', 'Tuiles');

  const posees = [];          // dans l'ordre de pose
  const boutons = new Map();  // tuile → bouton

  const rafraichir = () => {
    reponse.innerHTML = htmlReponse(posees, item.sens);
    for (const [t, b] of boutons) {
      const posee = posees.includes(t);
      b.setAttribute('aria-pressed', String(posee));
      b.disabled = !posee && !peutPoser(posees, t, item.sens);
    }
  };

  for (const t of tuiles) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tuile';
    b.innerHTML = t.html;
    b.addEventListener('click', () => {
      const i = posees.indexOf(t);
      if (i !== -1) {
        posees.splice(i, 1);
      } else {
        if (item.sens === 'developper') {
          // Une seule tuile par monôme : la nouvelle remplace l'ancienne.
          const j = posees.findIndex((p) => p.monome === t.monome);
          if (j !== -1) posees.splice(j, 1);
        }
        posees.push(t);
      }
      rafraichir();
    });
    boutons.set(t, b);
    zone.append(b);
  }
  conteneur.append(reponse, zone);
  rafraichir();
  return {
    lire: () => reponseDesTuiles(posees, item.sens),
    focus: () => zone.firstChild.focus(),
  };
}
```

- [ ] **Step 2: Les styles**

Dans `client/style.css`, après le bloc `.formes button[aria-pressed="true"] …` :

```css
/* Tuiles */
.reponse-tuiles { min-height: 2.2em; margin: 0 0 12px; padding: 6px 12px; border: 1px dashed var(--bord); border-radius: var(--rayon); background: var(--fond-carte); }
.tuiles { display: flex; flex-wrap: wrap; gap: 10px; }
.tuile { min-height: 44px; padding: 6px 14px; border: 1px solid var(--bord); border-radius: var(--rayon); background: var(--fond-carte); font-size: 1.3rem; }
.tuile[aria-pressed="true"] { background: var(--accent); color: var(--accent-texte); border-color: var(--accent); }
.tuile:disabled:not([aria-pressed="true"]) { opacity: 0.4; }
```

- [ ] **Step 3: La suite reste verte, commit**

Run: `cd /opt/algebre && npm test 2>&1 | grep -E "^# (pass|fail)"`
Expected: `# fail 0`.

```bash
git add client/js/tuiles.js client/style.css
git commit -F- <<'MSG'
feat(tuiles): le rendu, pose et échange par monôme, degré borné

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

---

### Task 7: Le rendu de la chasse l'erreur

**Files:**
- Modify: `client/js/chasse.js` (ajout du rendu)
- Modify: `client/style.css`

**Interfaces:**
- Consumes: `propositions` de `preparerChasse` (tâche 4).
- Produces: `rendreChasse(conteneur, propositions)` → `{ lire(), focus(), apresVerdict(diagnostic) }`. La conception écrivait `rendreChasse(conteneur, propositions, surValider)` ; le troisième paramètre est retiré (rien à brancher), la tâche 9 corrige la conception.

- [ ] **Step 1: Ajouter le rendu**

À la fin de `client/js/chasse.js` :

```js
// ── Rendu ────────────────────────────────────────────────────────────────────

/**
 * Affiche les quatre propositions en boutons pleine largeur. Toucher
 * sélectionne ; Valider (le bouton de la page) confirme : deux gestes, pour
 * qu'un tapotement raté sur téléphone ne compte pas comme une réponse.
 * Après le jugement, apresVerdict annote chaque proposition sur place.
 * Reçoit : le conteneur et les propositions (de preparerChasse).
 * Renvoie : { lire() → réponse | null, focus(), apresVerdict(diagnostic) }.
 */
export function rendreChasse(conteneur, propositions) {
  conteneur.innerHTML = '';
  const liste = document.createElement('div');
  liste.className = 'propositions';
  liste.setAttribute('role', 'group');
  liste.setAttribute('aria-label', 'Propositions');

  let choisie = null;
  const blocs = new Map(); // proposition → { bloc, bouton, note }
  for (const p of propositions) {
    const bloc = document.createElement('div');
    bloc.className = 'proposition';
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.className = 'expression';
    bouton.innerHTML = p.html;
    bouton.setAttribute('aria-pressed', 'false');
    bouton.addEventListener('click', () => {
      choisie = p;
      for (const [q, b] of blocs) b.bouton.setAttribute('aria-pressed', String(q === p));
    });
    const note = document.createElement('p');
    note.className = 'annotation';
    note.hidden = true;
    bloc.append(bouton, note);
    blocs.set(p, { bloc, bouton, note });
    liste.append(bloc);
  }
  conteneur.append(liste);
  return {
    lire: () => (choisie ? choisie.reponse : null),
    focus: () => liste.querySelector('button').focus(),
    /** Nomme chaque proposition : la juste en vert, chaque fausse avec son message. */
    apresVerdict() {
      for (const [p, { bloc, note }] of blocs) {
        bloc.classList.add(p.juste ? 'juste' : 'faux');
        note.hidden = false;
        note.textContent = p.juste ? 'C’est celle-ci.' : `Celle-ci : ${p.message}`;
      }
    },
  };
}
```

- [ ] **Step 2: Les styles**

Dans `client/style.css`, après le bloc des tuiles :

```css
/* Chasse l'erreur */
.propositions { display: grid; gap: 10px; }
.proposition button { width: 100%; min-height: 52px; padding: 8px 14px; border: 2px solid var(--bord); border-radius: var(--rayon); background: var(--fond-carte); text-align: left; font-size: 1.3rem; }
.proposition button[aria-pressed="true"] { border-color: var(--accent); box-shadow: inset 0 0 0 2px var(--accent); }
.proposition.juste button { border-color: var(--juste); }
.proposition.faux button { border-color: var(--faux); }
.annotation { margin: 4px 0 0; font-size: 0.95rem; color: var(--texte-doux); }
.proposition.juste .annotation { color: var(--juste); font-weight: 600; }
```

- [ ] **Step 3: La suite reste verte, commit**

Run: `cd /opt/algebre && npm test 2>&1 | grep -E "^# (pass|fail)"`
Expected: `# fail 0`.

```bash
git add client/js/chasse.js client/style.css
git commit -F- <<'MSG'
feat(chasse): le rendu, sélection puis annotation des quatre propositions

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

---

### Task 8: L'interface : dispatch sur le mode, consignes, réglage

**Files:**
- Modify: `client/js/interface.js`
- Modify: `client/index.html`
- Modify: `client/style.css`

**Interfaces:**
- Consumes: `choisirItem(progression, hasard, { modeForce })`, `MODES`, `CONFIG.TUILES_DISTRACTEURS_MAX` (tâche 5) ; `preparerTuiles`, `rendreTuiles` (tâches 3, 6) ; `preparerChasse`, `rendreChasse` (tâches 4, 7) ; `etat.saisie.apresVerdict` optionnel.
- Produces: la page joue les trois modes ; `localStorage['algebre.modeForce']`.

- [ ] **Step 1: Le sélecteur dans la page**

Dans `client/index.html`, après `<button type="button" id="reglage-enregistrer-nom">Enregistrer le nom</button>` :

```html
      <label>Mode de saisie
        <select id="reglage-mode">
          <option value="engin">L’engin choisit</option>
          <option value="trous">À trous</option>
          <option value="tuiles">Tuiles</option>
          <option value="chasse">Chasse l’erreur</option>
        </select>
      </label>
```

Dans `client/style.css` : remplacer `button, input { font: inherit; color: inherit; }` par `button, input, select { font: inherit; color: inherit; }`, et après la règle `label input:not([type="file"]) …` ajouter :

```css
label select { display: block; width: 100%; margin-top: 4px; padding: 10px; border: 1px solid var(--bord); border-radius: var(--rayon); background: var(--fond-carte); }
```

- [ ] **Step 2: L'interface**

Dans `client/js/interface.js` :

1. Imports : remplacer la ligne `adaptatif` et ajouter les deux modes :

```js
import { CONFIG, MODES, choisirItem, enregistrerTentative, bilanSession, etatCompetence, niveauxDebloques } from './adaptatif.js';
import { creerStockage, ConflitProgression } from './stockage.js';
import { rendreDeveloppement, rendreFactorisation } from './trous.js';
import { preparerTuiles, rendreTuiles } from './tuiles.js';
import { preparerChasse, rendreChasse } from './chasse.js';
```

2. Après `PALIERS_SERIE` :

```js
/** La clé locale du mode forcé : une commodité d'appareil, pas une donnée pédagogique. */
const CLE_MODE = 'algebre.modeForce';
/** La consigne par mode, [développer, factoriser]. */
const CONSIGNES = {
  trous: ['Développe et réduis :', 'Factorise :'],
  tuiles: ['Développe et réduis, avec les tuiles :', 'Factorise, avec les tuiles :'],
  chasse: ['Développer : laquelle est juste ?', 'Factoriser : laquelle est juste ?'],
};
/** Le rappel quand on valide sans rien avoir saisi, par mode. */
const MESSAGES_VIDE = {
  trous: 'Remplis au moins un trou (et choisis la forme, pour une factorisation).',
  tuiles: 'Pose au moins une tuile.',
  chasse: 'Choisis une proposition.',
};
```

et dans `etat` : `modeForce: null,       // 'trous' | 'tuiles' | 'chasse' | null (l'engin choisit)`.

3. Dans `montrerEcran`, à côté de la ligne `reglage-nom` :

```js
  if (nom === 'reglages') $('reglage-mode').value = etat.modeForce ?? 'engin';
```

4. `nouvelItem` :

```js
function nouvelItem() {
  etat.item = choisirItem(etat.progression, hasard, { modeForce: etat.modeForce });
  const { item } = etat;
  $('consigne').textContent = CONSIGNES[item.mode][item.sens === 'developper' ? 0 : 1];
  $('enonce').innerHTML = versHtml(item.enonce);
  const conteneur = $('saisie');
  if (item.mode === 'tuiles') {
    const { tuiles } = preparerTuiles(item, hasard, { maxDistracteurs: CONFIG.TUILES_DISTRACTEURS_MAX });
    etat.saisie = rendreTuiles(conteneur, tuiles, item, valider);
  } else if (item.mode === 'chasse') {
    etat.saisie = rendreChasse(conteneur, preparerChasse(item, hasard).propositions);
  } else {
    etat.saisie = item.sens === 'developper'
      ? rendreDeveloppement(conteneur, item.structure, valider)
      : rendreFactorisation(conteneur, item.second, valider);
  }
  // … le reste inchangé (retour, valider, suivant, bilan, debut, focus)
```

5. `valider` : le message vide devient `MESSAGES_VIDE[etat.item.mode]`, et entre `enregistrerTentative(...)` et `afficherRetour(diagnostic, true)` :

```js
  etat.saisie.apresVerdict?.(diagnostic); // la chasse annote ses propositions
```

6. Au début de `brancherReglages` :

```js
  $('reglage-mode').addEventListener('change', (evenement) => {
    const valeur = evenement.target.value;
    etat.modeForce = MODES.includes(valeur) ? valeur : null;
    try { localStorage.setItem(CLE_MODE, valeur); } catch { /* tant pis */ }
    // S'applique à l'item suivant, jamais à celui en cours.
  });
```

7. Dans `demarrer`, avant `rendreEntete()` :

```js
  try {
    const memorise = localStorage.getItem(CLE_MODE);
    etat.modeForce = MODES.includes(memorise) ? memorise : null;
  } catch { /* pas de localStorage : l'engin choisit */ }
```

Mettre à jour l'en-tête du fichier (« trois modes de saisie, dispatchés sur item.mode »).

- [ ] **Step 3: Charger la page sans erreur**

Run (serveur de test sur le port 3456, données dans le scratchpad, compte `test` / `test1234`, comme en tranche 1 : depuis le scratchpad, `DATA=$PWD/algebre-data node lancer.mjs` en arrière-plan ; `lancer.mjs` appelle `creerApplication({ dossierData: process.env.DATA, secret: 'dev', … })`) puis :

```bash
curl -s -c /tmp/c.txt -H 'Content-Type: application/json' -d '{"identifiant":"test","motDePasse":"test1234"}' http://127.0.0.1:3456/api/connexion
curl -s -b /tmp/c.txt http://127.0.0.1:3456/ | grep -c "reglage-mode"
```

Expected: `{"identifiant":"test",...}` puis `1`. Le reste se vérifie en tâche 9.

- [ ] **Step 4: Suite verte, commit**

Run: `cd /opt/algebre && npm test 2>&1 | grep -E "^# (pass|fail)"`
Expected: `# fail 0`.

```bash
git add client/js/interface.js client/index.html client/style.css
git commit -F- <<'MSG'
feat(interface): les trois modes de saisie, et le réglage du mode

La page dispatche sur item.mode, adapte la consigne et le rappel de
saisie vide, laisse la chasse annoter ses propositions, et mémorise sur
l'appareil le mode forcé choisi dans les réglages.

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

---

### Task 9: Vérification à l'écran, documentation, conception corrigée

**Files:**
- Create (scratchpad, hors dépôt) : `verif-t2.mjs`
- Modify: `README.md`, `docs/superpowers/specs/2026-10-11-tranche-2-tuiles-chasse-engin-design.md`

**Interfaces:**
- Consumes: la page complète (tâche 8), Playwright + Chromium du scratchpad (installés en tranche 1 : `npx playwright install chromium` si le navigateur manque).

- [ ] **Step 1: Le script de vérification**

Dans le scratchpad (à côté de `lancer.mjs`), créer `verif-t2.mjs`. Il se connecte, pousse une progression où les niveaux 1 à 4 sont ouverts (pour rencontrer des factorisations), force chaque mode, joue jusqu'à trouver un item du sens voulu, et capture. Il relève les erreurs console et la largeur de défilement.

```js
// verif-t2.mjs — captures des trois modes, 390 px, clair et sombre.
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';

const BASE = 'http://127.0.0.1:3456';
const erreursConsole = [];

/** Une progression où tout est ouvert : dix réussites sur chaque compétence des niveaux 1 à 3. */
function progressionOuverte() {
  const codes = ['DIST', 'SIGNE', 'DOUBLE', 'FACT_COMMUN'];
  const date = new Date().toISOString();
  const competences = {};
  for (const c of codes) competences[c] = { tentatives: Array.from({ length: 10 }, () => ({ juste: true, code: null, temps: 1000, mode: 'trous', date })) };
  return { version: 1, modifieLe: null, nomApp: 'Vérif', serie: 0, competences, historique: [], sessions: [], niveauxOuverts: [1, 2, 3, 4] };
}

async function preparer(contexte) {
  const page = await contexte.newPage();
  page.on('console', (m) => { if (m.type() === 'error') erreursConsole.push(m.text()); });
  page.on('pageerror', (e) => erreursConsole.push(String(e)));
  await page.goto(`${BASE}/connexion`);
  await page.fill('input[name=identifiant]', 'test');
  await page.fill('input[name=motDePasse]', 'test1234');
  await page.click('button[type=submit]');
  await page.waitForURL(`${BASE}/`);
  // On remplace la progression du serveur : il faut lui dire quelle version
  // on a vue (X-Progression-Base), sinon il refuse (409).
  await page.evaluate(async (p) => {
    const actuelle = await (await fetch('/api/progression')).json();
    const base = actuelle?.modifieLe ?? '';
    p.modifieLe = new Date().toISOString();
    const r = await fetch('/api/progression', { method: 'PUT', headers: { 'Content-Type': 'application/json', 'X-Progression-Base': base }, body: JSON.stringify(p) });
    if (!r.ok) throw new Error(`PUT progression : ${r.status}`);
    localStorage.removeItem('algebre.progression.test');
  }, progressionOuverte());
  return page;
}

/** Force un mode, puis avance jusqu'à un item du sens voulu (au plus 40 items). */
async function trouver(page, mode, sens) {
  await page.evaluate((m) => localStorage.setItem('algebre.modeForce', m), mode);
  await page.reload();
  for (let i = 0; i < 40; i++) {
    const consigne = await page.textContent('#consigne');
    const estFact = /Factoris/.test(consigne);
    if (estFact === (sens === 'factoriser')) return;
    // On répond n'importe quoi pour passer à l'item suivant. Tous les dix
    // items, la série se termine : c'est « Encore une série » qui relance.
    await page.click('#saisie button');
    await page.click('#valider');
    if (await page.isVisible('#suivant')) await page.click('#suivant');
    else await page.click('#encore');
  }
  throw new Error(`pas d'item ${sens} en 40 essais (mode ${mode})`);
}

async function capturer(page, nom) {
  const largeur = await page.evaluate(() => document.documentElement.scrollWidth);
  if (largeur > 390) erreursConsole.push(`${nom} : défilement horizontal (${largeur}px)`);
  await page.screenshot({ path: `${nom}.png`, fullPage: true });
}

const navigateur = await chromium.launch();
for (const theme of ['light', 'dark']) {
  const contexte = await navigateur.newContext({ viewport: { width: 390, height: 800 }, colorScheme: theme });
  const page = await preparer(contexte);

  await trouver(page, 'tuiles', 'developper');
  await page.click('#saisie button');           // une tuile posée
  await capturer(page, `t2-tuiles-dev-${theme}`);

  await trouver(page, 'tuiles', 'factoriser');
  await page.click('#saisie button');           // avec une tuile posée, une autre peut se griser
  await capturer(page, `t2-tuiles-fact-${theme}`);

  await trouver(page, 'chasse', 'developper');
  await page.click('#saisie .proposition button');
  await capturer(page, `t2-chasse-avant-${theme}`);
  await page.click('#valider');
  await capturer(page, `t2-chasse-apres-${theme}`);

  await page.click('button[data-ecran="reglages"]');
  await capturer(page, `t2-reglages-${theme}`);
  await page.selectOption('#reglage-mode', 'engin');
  await contexte.close();
}
await navigateur.close();
writeFileSync('t2-erreurs.txt', erreursConsole.join('\n'));
console.log(erreursConsole.length === 0 ? 'aucune erreur' : erreursConsole.join('\n'));
```

- [ ] **Step 2: Lancer et regarder**

Run : serveur de test lancé (voir tâche 8), puis dans le scratchpad `node verif-t2.mjs`. La page demande un nom d'application au premier chargement seulement si `nomApp` est nul : la progression poussée en a un, le dialogue n'apparaît pas.
Expected: `aucune erreur` ; dix captures. **Regarder chaque capture** (outil Read sur les PNG) : tuiles lisibles et bien espacées, une tuile posée en couleur d'accent, en factorisation une tuile grisée si le degré le demande, la réponse en construction lisible ; les quatre propositions pleine largeur, la sélection visible ; après validation, les quatre annotations, la juste en vert ; le sélecteur dans les réglages ; rien ne déborde, en clair comme en sombre. Tout défaut visuel se corrige dans le CSS ou le rendu, se re-capture, et se note dans le registre comme ruling.

- [ ] **Step 3: README et conception**

Dans `README.md`, chemin de lecture : après `trous.js`, ajouter `distracteurs.js` (les réponses fausses candidates), `tuiles.js` et `chasse.js` (les deux autres modes de saisie), et dans l'arborescence la ligne correspondante. Dans la section d'utilisation, une phrase : « Réglages → Mode de saisie force un mode sur l'appareil ; « L'engin choisit » rend la main à l'engin. »

Dans la conception courte, trois corrections :
- §3 « La garde » : remplacer « Les tables actuelles donnent deux à quatre erreurs par gabarit ; la garde protège les gabarits à venir. » par « Avec les formes voisines, tous les gabarits sont éligibles sauf N3_FACT_X, N4_DIFF_DEV et les items de niveau 1 où k = −1 (une seule erreur nommée) : pour eux, l'engin donne des tuiles. »
- §3 « Le rendu » : `rendreChasse(conteneur, propositions)`, sans `surValider`.
- §2 « Factorisation », distracteurs : ajouter la source « puis le premier terme opposé de chaque facteur linéaire », et pour un entier « k − 1 si k vaut au moins 3, sinon k + 1 » ; et noter qu'en développement d'une identité les deux autres identités développées sont aussi candidates (tuiles et bouche-trous).
- §7 : le test « nbNommees ≥ 2 sur tous les gabarits actuels » devient « éligibilité exacte : N2 et N3_FACT_K oui, N3_FACT_X non » (ce que la tâche 5 teste).

- [ ] **Step 4: Commit**

```bash
cd /opt/algebre && npm test 2>&1 | grep -E "^# (pass|fail)"
git add README.md docs/superpowers/specs/2026-10-11-tranche-2-tuiles-chasse-engin-design.md
git commit -F- <<'MSG'
docs: tranche 2 vérifiée à l'écran, README et conception à jour

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

Expected: `# fail 0` avant le commit.

---

## Auto-relecture du plan (faite le 11/10)

1. **Couverture de la conception** : §1 modules → tâches 2 à 8 ; §2 tuiles → 3 et 6 ; §3 chasse → 4 et 7 ; §4 juge → 1 ; §5 engin → 5 ; §6 interface et réglages → 8 ; §7 tests → chaque tâche, visuel → 9. Les trois écarts à la conception (garde et gabarits éligibles, signature de `rendreChasse`, sources des distracteurs) sont nommés dans la tâche 9 qui corrige le texte.
2. **Placeholders** : aucun ; chaque étape de code montre le code.
3. **Cohérence des noms** : `preparerTuiles(item, hasard, { maxDistracteurs })`, `peutPoser(posees, tuile, sens)`, `reponseDesTuiles(posees, sens)`, `cleTuile`, `preparerChasse(item, hasard) → { propositions, nbNommees }`, `MESSAGE_CHASSE_CALCUL`, `candidatsFaux`, `formesVoisines`, `poidsCompetence`, `chasseEligible`, `choisirMode`, `MODES`, `choisirItem(p, h, { modeForce, maintenant })`, `rendreTuiles(conteneur, tuiles, item, surValider)`, `rendreChasse(conteneur, propositions)`, `apresVerdict` : mêmes noms dans les tâches productrices et consommatrices.
4. **Review Focus** : 1 → tâche 3 (x² − 9) ; 2 → tâche 3 (`peutPoser`) ; 3 → tâche 4 (k = −1) ; 4 → tâche 5 (mode forcé chasse sur N3_FACT_X) ; 5 → tâche 5 (tentative sans date).
