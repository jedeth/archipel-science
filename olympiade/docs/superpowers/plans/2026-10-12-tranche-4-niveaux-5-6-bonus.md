# Tranche 4 — niveaux 5, 6 et bonus : plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Les gabarits des niveaux 5 (reconnaissance), 6 (expressions composées, équation produit nul) et bonus (forme canonique), avec deux natures de réponse nouvelles connues du juge et des modes de saisie par un registre, et un déblocage par prérequis.

**Architecture:** Un module `natures.js` dit, pour chaque `item.sens`, comment ramener une réponse à un polynôme, l'afficher et la décaler ; le juge garde sa règle unique (polynôme égal → juste, erreur de la table → nommée, sinon CALCUL) avec ses exceptions propres à la factorisation, dont trois nouvelles pour « aucune identité » ; la chasse passe par le registre ; les gabarits déclarent les formes et les modes admis. Les gabarits nouveaux s'écrivent comme ceux du niveau 4.

**Tech Stack:** Node 20, modules ES, `node:test`. Côté client : HTML, CSS, SVG, JavaScript purs.

**Spec:** `docs/superpowers/specs/2026-10-12-tranche-4-niveaux-5-6-bonus-design.md`, qui s'appuie sur `docs/superpowers/specs/2026-10-09-exerciseur-algebre-design.md` et le brief `docs/brief-exerciseur-algebre.md` (§3, §4, §6, §7).

## Global Constraints

- **Commentaires exhaustifs, en français, pour un débutant** (brief, règle 1) : en-tête de fichier, en-tête de chaque fonction (ce qu'elle fait, pourquoi, ce qu'elle reçoit, ce qu'elle renvoie), toute ligne non triviale commentée. Le code des tâches montre le minimum ; l'implémenteur **ajoute les commentaires** à ce niveau avant de committer.
- **Noms en français.** Codes de compétence et d'erreur du brief, plus `RECO_MANQUEE` et `PRODUIT_NUL_COEF` (décision de cadrage). `COMPOSE_DEV_INUTILE` n'est pas implémentée (impossible en saisie structurée).
- **Tout en entiers** : solutions entières, b pair au bonus, aucune fraction nulle part.
- **Aucune dépendance côté client**, aucune dépendance serveur nouvelle, **aucune IA, aucune télémétrie, aucune horloge visible**.
- **Modules ES ; couches** : `hasard ← moteur ← gabarits ← natures ← erreurs ← distracteurs ← tuiles, chasse ← adaptatif ← creature ← interface` ; `trous`, `stockage` ← `interface`. `gabarits.js` n'importe pas `natures.js`.
- **Un seul juge** : aucun jugement dans `tuiles.js`, `chasse.js`, `trous.js` ; le juge n'a pas de branche par mode, seulement par nature et par les règles de la factorisation.
- **Jamais de perte** : `niveauxOuverts` reste mémorisé, jamais reverrouillé ; le stade du dragon ne descend pas quand le catalogue passe à 11.
- **Progression** : `version` reste 1, aucun champ nouveau ; une progression des tranches 1 à 3 joue telle quelle.
- **Mobile d'abord** : gouttière 16 px, pas de défilement horizontal, 390 px vérifié, thèmes clair et sombre, `inputmode="numeric"`, signe moins typographique `−` dans ce qui s'affiche.
- **Tests** : `npm test` ; graine fixe ; les boucles génériques (`for (const g of GABARITS)`) couvrent tout gabarit nouveau sans retouche, sauf les tuiles qui ne tournent que sur les gabarits qui les admettent.
- **Commits** : un par tâche au moins, message en français, `git commit -F <fichier>` quand il contient des accents graves, terminé par `Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>`.

## Review Focus

1. **Une réponse « aucune identité » à un piège qui est pourtant factorisable autrement** (x² − 6x + 8 = (x − 2)(x − 4)) : « aucune » doit être juste, et la correction ne doit pas prétendre que l'expression ne se factorise pas, seulement qu'aucune identité ne s'applique. Test dans la tâche 5.
2. **Deux solutions égales ou une seule solution à l'équation produit nul** (« x = 3 ou x = 3 ») : CALCUL avec correction, jamais une exception ni un « juste ». Test dans la tâche 3 (fonctions pures) et la tâche 8 (lecture des trous).
3. **Une racine nulle** ((x)(2x − 6) = 0, r1 = 0) : la variante « signe inversé » de 0 est 0, elle ne doit pas être proposée comme erreur ni coïncider avec la juste ; l'affichage dit « x = 0 ». Test dans la tâche 6.
4. **Le mode forcé « tuiles » sur un gabarit qui ne les admet pas** (produit nul, bonus, reconnaissance) : des trous, pas d'exception. Test dans la tâche 4.
5. **Le niveau 6 ouvert, le bonus fermé, puis le bonus qui s'ouvre sans le 6** : `niveauxOuverts` reste trié et sans doublon, la Carte affiche les sept niveaux dans l'ordre et le dragon compte 11 compétences. Tests dans la tâche 1, écran dans la tâche 9.

## Structure des fichiers

| Fichier | Responsabilité |
|---|---|
| `client/js/gabarits.js` (modifié) | `NIVEAUX` (5, 6, 7), libellés, `FORMES.aucune`, `FORMES_HISTORIQUES`, `construireItem` avec `formes`, `modes`, `enonceHtml` ; gabarits N5_*, N6_*, BONUS_CANONIQUE |
| `client/js/natures.js` (créé) | `NATURES`, `natureDe`, `assembler`, `cleReponse`, `reponseJuste` |
| `client/js/erreurs.js` (modifié) | le juge par le registre, règles « aucune » |
| `client/js/distracteurs.js` (modifié) | « aucune » voisine, rien pour les natures nouvelles |
| `client/js/chasse.js` (modifié) | affichage, clé, bouche-trous par le registre |
| `client/js/tuiles.js` (modifié) | refus franc d'une nature non posable |
| `client/js/adaptatif.js` (modifié) | `niveauxDebloques` par prérequis ; `choisirMode` respecte `item.modes` |
| `client/js/trous.js` (modifié) | `rendreFactorisation(conteneur, item, surValider)`, `rendreSolutions`, `rendreCanonique`, lectures pures |
| `client/js/interface.js` (modifié) | dispatch par sens, `enonceHtml`, consignes, Carte avec le bonus |
| `README.md` (modifié) | chemin de lecture |
| tests | `natures.test.js` (créé) ; `adaptatif`, `creature`, `erreurs`, `chasse`, `tuiles`, `gabarits`, `trous` (modifiés) |

---

### Task 1: Les niveaux, les libellés, le déblocage par prérequis

**Files:**
- Modify: `client/js/gabarits.js` (`NIVEAUX`, `LIBELLES_COMPETENCES`), `client/js/adaptatif.js` (`niveauxDebloques`)
- Test: `test/adaptatif.test.js`, `test/creature.test.js`

**Interfaces:**
- Produces: `NIVEAUX` à sept entrées, la septième `{ numero: 7, titre: 'Forme canonique', competences: ['CANONIQUE'], prerequis: [4, 5], bonus: true }` ; `LIBELLES_COMPETENCES` à onze entrées ; `niveauxDebloques(progression)` par `prerequis` (défaut `[numero − 1]`).

- [ ] **Step 1: Écrire les tests qui échouent**

Dans `test/adaptatif.test.js`, après la fonction `jouer`, ajouter l'aide :

```js
/** Maîtrise une compétence directement dans la fenêtre : dix réussites datées. */
function maitriserCode(progression, code) {
  const date = new Date().toISOString();
  progression.competences[code] = { tentatives: Array.from({ length: 10 }, () => ({ juste: true, code: null, temps: 500, mode: 'trous', date })) };
}
```

et à la fin du fichier :

```js
// ── Tranche 4 : sept niveaux, déblocage par prérequis ───────────────────────

test('NIVEAUX : sept niveaux, onze compétences, le bonus a ses prérequis', () => {
  assert.equal(NIVEAUX.length, 7);
  assert.deepEqual(NIVEAUX.map((n) => n.numero), [1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual(NIVEAUX[6].prerequis, [4, 5]);
  assert.equal(NIVEAUX[6].bonus, true);
  assert.equal(Object.keys(LIBELLES_COMPETENCES).length, 11);
  for (const n of NIVEAUX) for (const c of n.competences) assert.ok(LIBELLES_COMPETENCES[c], `libellé manquant : ${c}`);
});

test('déblocage : la chaîne 1 à 6 reste linéaire', () => {
  const p = creerProgression();
  for (const code of ['DIST', 'SIGNE', 'DOUBLE', 'FACT_COMMUN']) maitriserCode(p, code);
  assert.deepEqual(niveauxDebloques(p), [1, 2, 3, 4]);
  for (const code of ['IR_CARRE_PLUS', 'IR_CARRE_MOINS', 'IR_DIFF']) maitriserCode(p, code);
  assert.deepEqual(niveauxDebloques(p), [1, 2, 3, 4, 5]);
  maitriserCode(p, 'RECO');
  assert.deepEqual(niveauxDebloques(p), [1, 2, 3, 4, 5, 6, 7], 'le bonus s’ouvre avec 4 et 5, en même temps que le 6');
});

test('déblocage : le bonus demande 4 ET 5, pas le 6 ; le 6 demande le 5 (Review Focus 5)', () => {
  const p = creerProgression();
  for (const code of ['DIST', 'SIGNE', 'DOUBLE', 'FACT_COMMUN', 'IR_CARRE_PLUS', 'IR_CARRE_MOINS', 'IR_DIFF']) maitriserCode(p, code);
  assert.deepEqual(niveauxDebloques(p), [1, 2, 3, 4, 5], 'RECO pas maîtrisée : ni 6 ni bonus');
  maitriserCode(p, 'RECO');
  const ouverts = niveauxDebloques(p);
  assert.deepEqual(ouverts, [1, 2, 3, 4, 5, 6, 7]);
  assert.equal(new Set(p.niveauxOuverts).size, p.niveauxOuverts.length, 'sans doublon');
  // Perdre RECO ne referme rien.
  p.competences.RECO.tentatives = p.competences.RECO.tentatives.map(() => ({ juste: false, code: 'RECO_FAUX_CARRE', temps: 500, mode: 'trous', date: 'x' }));
  assert.deepEqual(niveauxDebloques(p), [1, 2, 3, 4, 5, 6, 7]);
});

test('déblocage : une progression de tranche 3 avec niveauxOuverts [1, 2] continue', () => {
  const p = creerProgression();
  p.niveauxOuverts = [1, 2];
  assert.deepEqual(niveauxDebloques(p), [1, 2]);
});
```

Compléter l'import de `test/adaptatif.test.js` : `import { construireItem, GABARITS, NIVEAUX, LIBELLES_COMPETENCES } from '../client/js/gabarits.js';`.

Dans `test/creature.test.js`, dans le test « le catalogue compte sept compétences aujourd’hui », remplacer son nom par « le catalogue compte onze compétences » et ajouter `assert.equal(TOTAL_CATALOGUE, 11);` en première ligne.

- [ ] **Step 2: Lancer pour voir l'échec**

Run: `cd /opt/algebre && node --test test/adaptatif.test.js test/creature.test.js 2>&1 | grep -E "^(not ok|# (pass|fail))"`
Expected: 4 `not ok` dans adaptatif (NIVEAUX, chaîne, bonus, et « tranche 3 » passe déjà : 3 échecs attendus), 1 dans creature. Le test « tranche 3 » est une caractérisation, il passe avant et après.

- [ ] **Step 3: Implémenter**

Dans `client/js/gabarits.js` :

```js
export const LIBELLES_COMPETENCES = {
  DIST: 'la distributivité',
  SIGNE: 'le signe devant la parenthèse',
  DOUBLE: 'la double distributivité',
  FACT_COMMUN: 'le facteur commun',
  IR_CARRE_PLUS: '(a + b)²',
  IR_CARRE_MOINS: '(a − b)²',
  IR_DIFF: '(a + b)(a − b)',
  RECO: 'reconnaître une identité',
  COMPOSE: 'factoriser une expression composée',
  PRODUIT_NUL: 'l’équation produit nul',
  CANONIQUE: 'la forme canonique',
};

/**
 * Les niveaux, dans l'ordre de la Carte. `prerequis` : les niveaux à
 * maîtriser pour ouvrir celui-ci (par défaut, le précédent). Le bonus
 * demande les niveaux 4 et 5, pas le 6 (brief, niveau BONUS).
 */
export const NIVEAUX = [
  { numero: 1, titre: 'Distributivité simple', competences: ['DIST', 'SIGNE'] },
  { numero: 2, titre: 'Double distributivité', competences: ['DOUBLE', 'SIGNE'] },
  { numero: 3, titre: 'Facteur commun', competences: ['FACT_COMMUN'] },
  { numero: 4, titre: 'Identités remarquables', competences: ['IR_CARRE_PLUS', 'IR_CARRE_MOINS', 'IR_DIFF'] },
  { numero: 5, titre: 'Reconnaissance', competences: ['RECO'] },
  { numero: 6, titre: 'Expressions composées et produit nul', competences: ['COMPOSE', 'PRODUIT_NUL'] },
  { numero: 7, titre: 'Forme canonique', competences: ['CANONIQUE'], prerequis: [4, 5], bonus: true },
];
```

Dans `client/js/adaptatif.js`, remplacer `niveauxDebloques` :

```js
/**
 * Les niveaux ouverts, triés. Un niveau s'ouvre quand tous ses prérequis
 * (par défaut le précédent) sont ouverts et que toutes leurs compétences
 * sont maîtrisées. L'ouverture est mémorisée dans la progression
 * (niveauxOuverts) pour ne JAMAIS reverrouiller, même si une compétence
 * redescend : le brief interdit toute perte. On parcourt les niveaux dans
 * l'ordre, donc un niveau ouvert à ce tour peut en ouvrir un autre au même
 * tour (le 5 ouvre le 6 et le bonus d'un coup).
 */
export function niveauxDebloques(progression) {
  progression.niveauxOuverts ??= [1];
  const ouverts = progression.niveauxOuverts;
  const niveau = (numero) => NIVEAUX.find((n) => n.numero === numero);
  const maitrise = (numero) => niveau(numero).competences.every((c) => etatCompetence(progression, c).maitrisee);
  for (const n of NIVEAUX) {
    if (ouverts.includes(n.numero)) continue;
    const prerequis = n.prerequis ?? [n.numero - 1];
    if (prerequis.every((p) => ouverts.includes(p) && maitrise(p))) ouverts.push(n.numero);
  }
  return [...ouverts].sort((a, b) => a - b);
}
```

- [ ] **Step 4: Lancer pour voir le succès, suite, commit**

Run: `cd /opt/algebre && npm test 2>&1 | grep -E "^# (pass|fail)"`
Expected: `# fail 0`. (Le test de la créature « pour 11 compétences » existait déjà avec un total passé en paramètre.)

```bash
git add client/js/gabarits.js client/js/adaptatif.js test/adaptatif.test.js test/creature.test.js
git commit -F- <<'MSG'
feat(niveaux): sept niveaux, onze compétences, déblocage par prérequis

Le bonus demande les niveaux 4 et 5, pas le 6. Jamais reverrouillé.

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

---

### Task 2: Le registre des natures

**Files:**
- Create: `client/js/natures.js`
- Modify: `client/js/erreurs.js` (`assembler` déménage dans natures.js et y est réexporté)
- Test: `test/natures.test.js`

**Interfaces:**
- Consumes: `polynome`, `ajouter`, `developper`, `carre`, `facteur`, `versHtml`, `MOINS` de `moteur.js` ; `FORMES`, `nombreHtml` de `gabarits.js`.
- Produces: `assembler(item, reponse)` ; `NATURES[sens] = { versPolynome(item, reponse), html(item, reponse), decaler(item, reponse, d) }` pour `developper`, `factoriser`, `resoudre`, `canonique` ; `natureDe(item)` ; `cleReponse(item, reponse)` (JSON canonique du polynôme, ou `'aucune'`) ; `reponseJuste(item)` (la réponse attendue au format d'une réponse d'élève).
- `decaler` renvoie `null` quand le décalage n'a pas de sens (coefficient annulé, « aucune », deux solutions égales).

- [ ] **Step 1: Écrire les tests qui échouent**

Créer `test/natures.test.js` :

```js
// test/natures.test.js — le registre des natures de réponse.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { egal, polynome } from '../client/js/moteur.js';
import { construireItem } from '../client/js/gabarits.js';
import { NATURES, natureDe, cleReponse, reponseJuste, assembler } from '../client/js/natures.js';

const itemDev = construireItem('N1_DIST_DEV', { k: 3, a: 2, b: -5 }); // 6x − 15
const itemFact = construireItem('N3_FACT_K', { k: 2, a: 3, b: 4 });   // 6x + 8 = 2(3x + 4)
// Des items fabriqués pour les natures nouvelles : seuls sens, attendu et structure comptent ici.
const itemRes = { sens: 'resoudre', attendu: { solutions: [3, -4] }, structure: null };
const itemCano = { sens: 'canonique', attendu: { p: 3, q: -16 }, structure: null };

test('developper : la réponse est déjà un polynôme', () => {
  const n = NATURES.developper;
  assert.deepEqual(n.versPolynome(itemDev, { x: 6, 1: -15 }), { x: 6, 1: -15 });
  assert.equal(n.html(itemDev, { x: 6, 1: -15 }), '6x − 15');
  assert.deepEqual(n.decaler(itemDev, { x: 6, 1: -15 }, 1), { x: 7, 1: -15 });
  assert.equal(n.decaler(itemDev, { x: 1, 1: 2 }, -1), null, 'un décalage qui annule le terme');
});

test('factoriser : forme + coefficients ou tableau de facteurs, et « aucune »', () => {
  const n = NATURES.factoriser;
  assert.ok(egal(n.versPolynome(itemFact, { forme: 'k', coefficients: { k: 2, a: 3, b: 4 } }), { x: 6, 1: 8 }));
  assert.ok(egal(n.versPolynome(itemFact, [{ base: 2, exposant: 1 }, { base: { x: 3, 1: 4 }, exposant: 1 }]), { x: 6, 1: 8 }));
  assert.equal(n.versPolynome(itemFact, { forme: 'aucune', coefficients: {} }), null);
  assert.equal(n.html(itemFact, { forme: 'k', coefficients: { k: 2, a: 3, b: 4 } }), '2(3x + 4)');
  assert.equal(n.html(itemFact, { forme: 'aucune', coefficients: {} }), 'Aucune identité');
  assert.deepEqual(n.decaler(itemFact, { forme: 'k', coefficients: { k: 2, a: 3, b: 4 } }, -1), { forme: 'k', coefficients: { k: 2, a: 3, b: 3 } });
  assert.equal(n.decaler(itemFact, { forme: 'k', coefficients: { k: 2, a: 3, b: 1 } }, -1), null);
  assert.equal(n.decaler(itemFact, { forme: 'aucune', coefficients: {} }, 1), null);
  assert.deepEqual(assembler(itemFact, { forme: 'k', coefficients: { k: 2, a: 3, b: 4 } }), [{ base: 2, exposant: 1 }, { base: { x: 3, 1: 4 }, exposant: 1 }]);
});

test('resoudre : deux solutions sans ordre, (x − s₁)(x − s₂)', () => {
  const n = NATURES.resoudre;
  const p = n.versPolynome(itemRes, { solutions: [3, -4] });
  assert.ok(egal(p, { x2: 1, x: 1, 1: -12 }));
  assert.ok(egal(n.versPolynome(itemRes, { solutions: [-4, 3] }), p), 'l’ordre ne compte pas');
  assert.ok(!egal(n.versPolynome(itemRes, { solutions: [-3, 4] }), p), 'les signes comptent');
  assert.equal(n.html(itemRes, { solutions: [3, -4] }), 'x = 3 ou x = −4');
  assert.equal(n.html(itemRes, { solutions: [0, 5] }), 'x = 0 ou x = 5');
  assert.deepEqual(n.decaler(itemRes, { solutions: [3, -4] }, 1), { solutions: [4, -4] });
  assert.equal(n.decaler(itemRes, { solutions: [3, 4] }, 1), null, 'deux solutions égales n’ont pas de sens');
});

test('canonique : (x + p)² + q', () => {
  const n = NATURES.canonique;
  assert.ok(egal(n.versPolynome(itemCano, { p: 3, q: -16 }), { x2: 1, x: 6, 1: -7 }));
  assert.equal(n.html(itemCano, { p: 3, q: -16 }), '(x + 3)<sup>2</sup> − 16');
  assert.equal(n.html(itemCano, { p: -2, q: 0 }), '(x − 2)<sup>2</sup>');
  assert.equal(n.html(itemCano, { p: 0, q: 5 }), '(x)<sup>2</sup> + 5');
  assert.deepEqual(n.decaler(itemCano, { p: 3, q: -16 }, 2), { p: 3, q: -14 });
});

test('natureDe, cleReponse, reponseJuste', () => {
  assert.equal(natureDe(itemRes), NATURES.resoudre);
  assert.throws(() => natureDe({ sens: 'chanter' }));
  assert.equal(cleReponse(itemRes, { solutions: [3, -4] }), cleReponse(itemRes, { solutions: [-4, 3] }));
  assert.equal(cleReponse(itemFact, { forme: 'aucune', coefficients: {} }), 'aucune');
  assert.deepEqual(reponseJuste(itemDev), polynome({ x: 6, 1: -15 }));
  assert.deepEqual(reponseJuste(itemFact), { forme: 'k', coefficients: { k: 2, a: 3, b: 4 } });
  assert.deepEqual(reponseJuste(itemRes), { solutions: [3, -4] });
  assert.deepEqual(reponseJuste({ sens: 'factoriser', attendu: { forme: 'aucune', code: 'X', message: 'm' } }), { forme: 'aucune', coefficients: {} });
});
```

- [ ] **Step 2: Lancer pour voir l'échec**

Run: `cd /opt/algebre && node --test test/natures.test.js 2>&1 | grep -E "^(not ok|# (pass|fail))|Cannot find"`
Expected: `Cannot find module … natures.js`.

- [ ] **Step 3: Implémenter**

Créer `client/js/natures.js` :

```js
// client/js/natures.js — le registre des natures de réponse.
//
// Rôle : l'élève répond de quatre façons selon l'exercice : un polynôme
// (développer), une forme factorisée (factoriser), deux solutions
// (résoudre une équation produit nul), une forme canonique (x + p)² + q.
// Ce registre dit, pour chaque nature, trois choses que le juge et la chasse
// l'erreur ont besoin de savoir sans connaître la nature par son nom :
//   - versPolynome : le polynôme que vaut la réponse (c'est ce qu'on compare) ;
//   - html : comment l'afficher ;
//   - decaler : la réponse avec UN coefficient décalé, pour fabriquer un
//     bouche-trou de calcul ; null si le décalage n'a pas de sens.
// À lire après gabarits.js, avant erreurs.js.

import { polynome, ajouter, developper, carre, facteur, versHtml, MOINS } from './moteur.js';
import { FORMES, nombreHtml } from './gabarits.js';

/**
 * Assemble la forme choisie par l'élève avec ses coefficients, dans le
 * contexte de l'item (qui dit si le second terme porte y).
 * Reçoit : l'item et { forme, coefficients }. Renvoie : un tableau de
 * facteurs, ou null pour la forme « aucune ».
 */
export function assembler(item, reponse) {
  const forme = FORMES[reponse.forme];
  if (!forme) throw new Error(`Forme inconnue : ${reponse.forme}`);
  return forme.assembler(reponse.coefficients, item.second);
}

/** Vrai si la réponse est « aucune identité » (forme sans facteurs). */
function estAucune(reponse) {
  return !Array.isArray(reponse) && reponse.forme === 'aucune';
}

/** La forme d'une réponse de factorisation : le tableau tel quel, ou assemblé. */
function formeDe(item, reponse) {
  return Array.isArray(reponse) ? reponse : assembler(item, reponse);
}

/** « x + 3 », « x − 2 », « x » : l'intérieur de la parenthèse canonique. */
function interieurCanonique(p) {
  if (p === 0) return 'x';
  return `x ${p < 0 ? MOINS : '+'} ${Math.abs(p)}`;
}

export const NATURES = {
  developper: {
    versPolynome: (item, r) => polynome(r),
    html: (item, r) => versHtml(r),
    // On décale le coefficient du monôme de degré 1 (x, ou xy), jamais
    // jusqu'à zéro : le terme disparaîtrait, ce n'est plus une erreur plausible.
    decaler(item, r, d) {
      const monome = item.structure.find((m) => m === 'x' || m === 'xy') ?? item.structure[0];
      const actuel = r[monome] ?? 0;
      return actuel + d === 0 ? null : polynome({ ...r, [monome]: actuel + d });
    },
  },
  factoriser: {
    versPolynome: (item, r) => (estAucune(r) ? null : developper(formeDe(item, r))),
    html: (item, r) => (estAucune(r) ? 'Aucune identité' : versHtml(formeDe(item, r))),
    // On décale b, le second terme du premier facteur linéaire (toutes les
    // formes en ont un), jamais jusqu'à zéro (« 7(7x) »).
    decaler(item, r, d) {
      if (Array.isArray(r) || estAucune(r) || r.coefficients.b + d === 0) return null;
      return { forme: r.forme, coefficients: { ...r.coefficients, b: r.coefficients.b + d } };
    },
  },
  resoudre: {
    // Deux solutions valent le polynôme (x − s₁)(x − s₂) : même paire, même
    // polynôme, quel que soit l'ordre ; un signe changé, un autre polynôme.
    versPolynome: (item, r) => developper([facteur({ x: 1, 1: -r.solutions[0] }), facteur({ x: 1, 1: -r.solutions[1] })]),
    html: (item, r) => `x = ${nombreHtml(r.solutions[0])} ou x = ${nombreHtml(r.solutions[1])}`,
    decaler(item, r, d) {
      const s1 = r.solutions[0] + d;
      return s1 === r.solutions[1] ? null : { solutions: [s1, r.solutions[1]] };
    },
  },
  canonique: {
    versPolynome: (item, r) => ajouter(carre({ x: 1, 1: r.p }), polynome({ 1: r.q })),
    html(item, r) {
      const q = r.q === 0 ? '' : ` ${r.q < 0 ? MOINS : '+'} ${Math.abs(r.q)}`;
      return `(${interieurCanonique(r.p)})<sup>2</sup>${q}`;
    },
    decaler: (item, r, d) => ({ p: r.p, q: r.q + d }),
  },
};

/** La nature d'un item, par son sens ; erreur franche si elle est inconnue. */
export function natureDe(item) {
  const nature = NATURES[item.sens];
  if (!nature) throw new Error(`Nature inconnue : ${item.sens}`);
  return nature;
}

/**
 * La clé de dédoublonnage d'une réponse : son polynôme en JSON canonique
 * (clés triées), ou 'aucune'. Deux réponses de même clé sont la même réponse.
 */
export function cleReponse(item, reponse) {
  const p = natureDe(item).versPolynome(item, reponse);
  if (p === null) return 'aucune';
  return JSON.stringify(Object.fromEntries(Object.entries(polynome(p)).sort()));
}

/**
 * La réponse attendue, au format d'une réponse d'élève : pour une
 * factorisation, le couple forme + coefficients (l'attendu porte aussi les
 * facteurs, inutiles ici) ; pour les autres natures, l'attendu lui-même.
 */
export function reponseJuste(item) {
  if (item.sens !== 'factoriser') return item.attendu;
  return { forme: item.attendu.forme, coefficients: item.attendu.coefficients ?? {} };
}
```

Dans `client/js/erreurs.js` : supprimer la fonction `assembler` et son en-tête, remplacer l'import de `gabarits.js` par :

```js
import { FORMES, gabaritParId } from './gabarits.js';
import { assembler } from './natures.js';

export { assembler }; // les tests et la chasse l'importaient d'ici ; il vit désormais dans natures.js
```

- [ ] **Step 4: Lancer pour voir le succès, suite, commit**

Run: `cd /opt/algebre && node --test test/natures.test.js 2>&1 | grep -E "^(not ok|# (pass|fail))"` puis `npm test 2>&1 | grep -E "^# (pass|fail)"`
Expected: `# fail 0` les deux fois (`FORMES.aucune` n'existe pas encore : le test « aucune » de `assembler` n'est pas appelé, `estAucune` ne regarde que le nom de la forme).

```bash
git add client/js/natures.js client/js/erreurs.js test/natures.test.js
git commit -F- <<'MSG'
feat(natures): le registre des natures de réponse

Développer, factoriser, résoudre, canonique : le polynôme que vaut une
réponse, son affichage, son décalage. assembler déménage ici.

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

---

### Task 3: Le juge par le registre, la forme « aucune », les items qui déclarent formes et modes

**Files:**
- Modify: `client/js/gabarits.js` (`FORMES.aucune`, `FORMES_HISTORIQUES`, `MODES_PAR_DEFAUT`, `construireItem`), `client/js/erreurs.js`
- Test: `test/erreurs.test.js`, `test/gabarits.test.js`

**Interfaces:**
- Consumes: `NATURES`, `natureDe`, `assembler` (tâche 2).
- Produces: `FORMES.aucune = { libelle: 'Aucune identité', trous: [], motif: [], assembler: () => null }` ; `FORMES_HISTORIQUES = ['k', 'x', 'kx', 'carre', 'produit', 'diff']` ; `MODES_PAR_DEFAUT = ['trous', 'tuiles', 'chasse']` ; `construireItem` pose `formes` (gabarit ou historiques), `modes` (gabarit ou défaut) et recopie `enonceHtml` s'il existe ; `diagnostiquer` sait juger `resoudre`, `canonique` et les trois règles « aucune » ; `MESSAGE_RECO_MANQUEE` exporté.

- [ ] **Step 1: Écrire les tests qui échouent**

Dans `test/gabarits.test.js`, à la fin :

```js
test('construireItem pose formes, modes et enonceHtml', () => {
  const item = construireItem('N1_DIST_DEV', { k: 2, a: 3, b: 4 });
  assert.deepEqual(item.formes, FORMES_HISTORIQUES);
  assert.deepEqual(item.modes, MODES_PAR_DEFAUT);
  assert.equal(item.enonceHtml, undefined);
  assert.ok(FORMES.aucune && FORMES.aucune.trous.length === 0 && FORMES.aucune.assembler({}, '1') === null);
  assert.ok(!FORMES_HISTORIQUES.includes('aucune'));
});
```

(compléter l'import : `FORMES_HISTORIQUES, MODES_PAR_DEFAUT` depuis `gabarits.js`.)

Dans `test/erreurs.test.js`, avant la boucle générique, des gabarits factices pour les natures nouvelles et les règles « aucune » :

```js
// ── Tranche 4 : natures nouvelles et « aucune identité », sur des gabarits factices ──

const TEST_RECO_PIEGE = {
  id: 'TEST_RECO_PIEGE', niveau: 5, sens: 'factoriser', competences: ['RECO'],
  formes: ['carre', 'diff', 'aucune'], modes: ['trous', 'chasse'],
  tirer: () => ({ b: 3, c: 8 }),
  construire: ({ b, c }) => ({
    enonce: { x2: 1, x: -2 * b, 1: c }, // x² − 6x + 8 : pas un carré parfait
    attendu: { forme: 'aucune', coefficients: {}, code: 'RECO_FAUX_CARRE', message: 'pas un carré' },
    structure: null, forme: 'aucune', second: '1',
  }),
  erreursConnues: () => [{ reponse: { forme: 'carre', coefficients: { a: 1, b: -3 } }, code: 'RECO_FAUX_CARRE', message: '(x − 3)² = x² − 6x + 9' }],
  correction: () => ['aucune identité'],
};
const TEST_RECO_IDENT = {
  id: 'TEST_RECO_IDENT', niveau: 5, sens: 'factoriser', competences: ['RECO'],
  formes: ['carre', 'diff', 'aucune'], modes: ['trous', 'chasse'],
  tirer: () => ({ b: 3 }),
  construire: ({ b }) => ({
    enonce: { x2: 1, x: 2 * b, 1: b * b },
    attendu: { forme: 'carre', coefficients: { a: 1, b }, facteurs: [{ base: { x: 1, 1: b }, exposant: 2 }] },
    structure: null, forme: 'carre', second: '1',
  }),
  erreursConnues: () => [{ reponse: { forme: 'aucune', coefficients: {} }, code: 'RECO_MANQUEE', message: 'c’est bien (x + 3)²' }],
  correction: () => ['(x + 3)²'],
};
const TEST_RESOUDRE = {
  id: 'TEST_RESOUDRE', niveau: 6, sens: 'resoudre', competences: ['PRODUIT_NUL'], modes: ['trous', 'chasse'],
  tirer: () => ({ r1: 3, r2: -4 }),
  construire: ({ r1, r2 }) => ({
    enonce: [{ base: { x: 1, 1: -r1 }, exposant: 1 }, { base: { x: 1, 1: -r2 }, exposant: 1 }],
    enonceHtml: '(x − 3)(x + 4) = 0',
    attendu: { solutions: [r1, r2] }, structure: null, forme: null, second: '1',
  }),
  erreursConnues: ({ coefficients: { r1, r2 } }) => [{ reponse: { solutions: [-r1, -r2] }, code: 'PRODUIT_NUL_SIGNE', message: 'signes' }],
  correction: () => ['x − 3 = 0 donc x = 3', 'x + 4 = 0 donc x = −4'],
};
const TEST_CANONIQUE = {
  id: 'TEST_CANONIQUE', niveau: 7, sens: 'canonique', competences: ['CANONIQUE'], modes: ['trous', 'chasse'],
  tirer: () => ({ b: 6, c: -7 }),
  construire: ({ b, c }) => ({ enonce: { x2: 1, x: b, 1: c }, attendu: { p: b / 2, q: c - (b * b) / 4 }, structure: null, forme: null, second: '1' }),
  erreursConnues: ({ coefficients: { b, c } }) => [{ reponse: { p: b / 2, q: c }, code: 'CANO_CARRE', message: 'retranche p²' }],
  correction: () => ['(x + 3)² − 9 − 7', '= (x + 3)² − 16'],
};
GABARITS.push(TEST_RECO_PIEGE, TEST_RECO_IDENT, TEST_RESOUDRE, TEST_CANONIQUE);
const itemPiege = construireItem('TEST_RECO_PIEGE', { b: 3, c: 8 });
const itemIdent = construireItem('TEST_RECO_IDENT', { b: 3 });
const itemRes = construireItem('TEST_RESOUDRE', { r1: 3, r2: -4 });
const itemCano = construireItem('TEST_CANONIQUE', { b: 6, c: -7 });

test('« aucune » répondu à un piège → juste, même si l’expression se factorise autrement (Review Focus 1)', () => {
  assert.deepEqual(diagnostiquer(itemPiege, { forme: 'aucune', coefficients: {} }), { juste: true });
});

test('une forme répondue à un piège → l’erreur de la table, sinon le code porté par l’attendu', () => {
  const d1 = diagnostiquer(itemPiege, { forme: 'carre', coefficients: { a: 1, b: -3 } });
  assert.equal(d1.code, 'RECO_FAUX_CARRE');
  assert.equal(d1.message, '(x − 3)² = x² − 6x + 9');
  const d2 = diagnostiquer(itemPiege, { forme: 'diff', coefficients: { a: 1, b: 2, c: 1, d: 2 } });
  assert.equal(d2.code, 'RECO_FAUX_CARRE');
  assert.equal(d2.message, 'pas un carré');
  assert.deepEqual(d2.correction, ['aucune identité']);
  // (x − 2)(x − 4) redonne l'énoncé, mais la question est « quelle identité » : ce n'est pas la réponse attendue.
  assert.equal(diagnostiquer(itemPiege, { forme: 'produit', coefficients: { a: 1, b: -2, c: 1, d: -4 } }).code, 'RECO_FAUX_CARRE');
});

test('« aucune » répondu à une identité → RECO_MANQUEE', () => {
  const d = diagnostiquer(itemIdent, { forme: 'aucune', coefficients: {} });
  assert.equal(d.code, 'RECO_MANQUEE');
  assert.equal(d.message, 'c’est bien (x + 3)²');
  assert.deepEqual(diagnostiquer(itemIdent, { forme: 'carre', coefficients: { a: 1, b: 3 } }), { juste: true });
  assert.equal(diagnostiquer(itemIdent, { forme: 'diff', coefficients: { a: 1, b: 3, c: 1, d: 3 } }).code, 'RECO_FORME');
});

test('« aucune » sans entrée dans la table → RECO_MANQUEE avec le message générique', () => {
  const itemK = construireItem('TEST_FACT', { k: 2, a: 3, b: 4 });
  const d = diagnostiquer(itemK, { forme: 'aucune', coefficients: {} });
  assert.equal(d.code, 'RECO_MANQUEE');
  assert.equal(d.message, MESSAGE_RECO_MANQUEE);
});

test('résoudre : les deux solutions dans n’importe quel ordre, les signes nommés, le reste CALCUL (Review Focus 2)', () => {
  assert.deepEqual(diagnostiquer(itemRes, { solutions: [3, -4] }), { juste: true });
  assert.deepEqual(diagnostiquer(itemRes, { solutions: [-4, 3] }), { juste: true });
  assert.equal(diagnostiquer(itemRes, { solutions: [-3, 4] }).code, 'PRODUIT_NUL_SIGNE');
  assert.equal(diagnostiquer(itemRes, { solutions: [3, 3] }).code, 'CALCUL');
  assert.equal(diagnostiquer(itemRes, { solutions: [3, 5] }).code, 'CALCUL');
  assert.ok(Array.isArray(diagnostiquer(itemRes, { solutions: [3, 3] }).correction));
});

test('canonique : juste, erreur nommée, CALCUL', () => {
  assert.deepEqual(diagnostiquer(itemCano, { p: 3, q: -16 }), { juste: true });
  assert.equal(diagnostiquer(itemCano, { p: 3, q: -7 }).code, 'CANO_CARRE');
  assert.equal(diagnostiquer(itemCano, { p: 2, q: -16 }).code, 'CALCUL');
});
```

Compléter l'import : `import { diagnostiquer, MESSAGE_CALCUL, MESSAGE_RECO_MANQUEE } from '../client/js/erreurs.js';`.

Note pour la boucle générique « chaque erreur connue est nommée » : elle tourne aussi sur ces quatre gabarits factices (ils sont dans `GABARITS` le temps du test) ; `tirerItem(g, h, { palier })` ignore les options.

- [ ] **Step 2: Lancer pour voir l'échec**

Run: `cd /opt/algebre && node --test test/erreurs.test.js test/gabarits.test.js 2>&1 | grep -E "^(not ok|# (pass|fail))|does not provide"`
Expected: `does not provide an export named 'MESSAGE_RECO_MANQUEE'` pour erreurs ; `FORMES_HISTORIQUES` pour gabarits.

- [ ] **Step 3: Implémenter**

Dans `client/js/gabarits.js`, à la fin de `FORMES` (avant `};`) :

```js
  aucune: {
    // Le niveau 5 demande « quelle identité ? » : « aucune » est une réponse,
    // sans trou, qui ne s'assemble en rien.
    libelle: 'Aucune identité',
    trous: [],
    motif: [],
    assembler: () => null,
  },
```

après `FORMES` :

```js
/** Les six formes des niveaux 3 et 4 : ce qu'un item propose quand son gabarit ne dit rien. */
export const FORMES_HISTORIQUES = ['k', 'x', 'kx', 'carre', 'produit', 'diff'];
/** Les modes de saisie qu'un gabarit admet par défaut. */
export const MODES_PAR_DEFAUT = ['trous', 'tuiles', 'chasse'];
```

et dans `construireItem`, avant `...construit` :

```js
    formes: g.formes ?? FORMES_HISTORIQUES, // les boutons de forme offerts (factorisation)
    modes: g.modes ?? MODES_PAR_DEFAUT,     // les modes de saisie admis
```

(`enonceHtml` arrive par `...construit` quand le gabarit le fournit.)

Dans `client/js/erreurs.js` : importer `natureDe` en plus de `assembler` ; ajouter `export const MESSAGE_RECO_MANQUEE = 'C’est bien une identité remarquable : regarde le double produit et le signe.';` ; remplacer `diagnostiquer` :

```js
/**
 * Juge la réponse de l'élève.
 * Reçoit : l'item, et la réponse au format de sa nature (voir natures.js).
 * Renvoie : { juste: true } ou { juste: false, code, message, correction }.
 *
 * La règle unique, pour toute nature : le polynôme de la réponse égal au
 * polynôme de l'attendu → juste ; sinon la première erreur de la table dont
 * le polynôme coïncide → nommée ; sinon CALCUL.
 * La factorisation a ses règles propres AVANT cette règle :
 *  - « aucune identité » répondu : juste si c'est l'attendu, sinon
 *    RECO_MANQUEE (entrée de la table, ou message générique) ;
 *  - l'attendu est « aucune » et l'élève a factorisé : l'erreur de la table
 *    qui coïncide, sinon le code que porte l'attendu ;
 *  - la forme redonne l'énoncé : juste si vraiment factorisée (quelle que
 *    soit la forme choisie), FACT_INCOMPLETE sinon ;
 *  - la table (même forme si une forme est choisie), puis RECO_FORME si la
 *    forme n'est pas celle attendue, puis CALCUL.
 */
export function diagnostiquer(item, reponse) {
  const gabarit = gabaritParId(item.gabarit);
  const nature = natureDe(item);
  const table = gabarit.erreursConnues(item);

  if (item.sens === 'factoriser') {
    const enTableau = Array.isArray(reponse);
    const aucuneRepondue = !enTableau && reponse.forme === 'aucune';
    const aucuneAttendue = item.attendu.forme === 'aucune';
    if (aucuneRepondue) {
      if (aucuneAttendue) return { juste: true };
      const erreur = table.find((e) => e.reponse.forme === 'aucune');
      return verdict(gabarit, item, erreur, 'RECO_MANQUEE', MESSAGE_RECO_MANQUEE);
    }
    const forme = enTableau ? reponse : assembler(item, reponse);
    const developpe = developper(forme);
    const tableFormes = table.filter((e) => e.reponse.forme !== 'aucune');
    if (aucuneAttendue) {
      const erreur = tableFormes.find((e) => egal(developpe, developper(assembler(item, e.reponse))));
      return verdict(gabarit, item, erreur, item.attendu.code, item.attendu.message);
    }
    if (egal(developpe, item.enonce)) {
      if (estFactorisee(forme)) return { juste: true };
      return verdict(gabarit, item, null, 'FACT_INCOMPLETE', MESSAGE_INCOMPLETE);
    }
    const erreur = tableFormes.find(
      (e) => (enTableau || e.reponse.forme === reponse.forme) && egal(developpe, developper(assembler(item, e.reponse))),
    );
    if (erreur) return verdict(gabarit, item, erreur);
    if (!enTableau && reponse.forme !== item.forme) {
      return verdict(gabarit, item, null, 'RECO_FORME', `Ce n’est pas la bonne forme : ici, on attend ${FORMES[item.forme].libelle}.`);
    }
    return verdict(gabarit, item, null);
  }

  // Développer, résoudre, canonique : la règle unique.
  const p = nature.versPolynome(item, reponse);
  if (egal(p, nature.versPolynome(item, item.attendu))) return { juste: true };
  const erreur = table.find((e) => egal(p, nature.versPolynome(item, e.reponse)));
  return verdict(gabarit, item, erreur);
}
```

Supprimer les imports devenus inutiles (`polynome` si plus utilisé).

- [ ] **Step 4: Lancer pour voir le succès, suite, commit**

Run: `cd /opt/algebre && node --test test/erreurs.test.js test/gabarits.test.js 2>&1 | grep -E "^(not ok|# (pass|fail))"` puis `npm test 2>&1 | grep -E "^# (pass|fail)"`
Expected: `# fail 0` les deux fois. Attention : `test/trous.test.js` ou `tuiles.test.js` pourraient itérer `FORMES` ; si l'un casse sur `aucune`, le lire et exclure `aucune` là où un motif est attendu (ruling à noter).

```bash
git add client/js/gabarits.js client/js/erreurs.js test/erreurs.test.js test/gabarits.test.js
git commit -F- <<'MSG'
feat(erreurs): le juge par le registre des natures, et « aucune identité »

Règle unique pour développer, résoudre et la forme canonique ; trois
règles « aucune » pour la reconnaissance ; les items déclarent leurs
formes et leurs modes.

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

---

### Task 4: La chasse, les tuiles, les candidats et l'engin par le registre

**Files:**
- Modify: `client/js/chasse.js`, `client/js/tuiles.js`, `client/js/distracteurs.js`, `client/js/adaptatif.js`
- Test: `test/chasse.test.js`, `test/tuiles.test.js`, `test/distracteurs.test.js`, `test/adaptatif.test.js`

**Interfaces:**
- Consumes: `natureDe`, `cleReponse`, `reponseJuste` (tâche 2) ; `item.modes` (tâche 3).
- Produces: `preparerChasse` pour toute nature ; `preparerTuiles` lève une erreur pour une nature non posable ou un attendu « aucune » ; `formesVoisines` ajoute `{ forme: 'aucune', coefficients: {} }` pour un item dont `formes` contient `aucune` et dont l'attendu est une identité, rien pour un piège ni pour les natures nouvelles ; `choisirMode` respecte `item.modes` (descente chasse → tuiles → trous).

- [ ] **Step 1: Écrire les tests qui échouent**

`test/chasse.test.js` : remplacer l'aide `cle` du haut par `import { cleReponse } from '../client/js/natures.js';` et `const cle = cleReponse;` ; ajouter avant la boucle générique :

```js
// ── Tranche 4 : natures nouvelles, « aucune identité » ──────────────────────
const TEST_RESOUDRE = {
  id: 'TEST_RESOUDRE', niveau: 6, sens: 'resoudre', competences: ['PRODUIT_NUL'], modes: ['trous', 'chasse'],
  tirer: () => ({ r1: 3, r2: -4 }),
  construire: ({ r1, r2 }) => ({ enonce: [{ base: { x: 1, 1: -r1 }, exposant: 1 }, { base: { x: 1, 1: -r2 }, exposant: 1 }], enonceHtml: '(x − 3)(x + 4) = 0', attendu: { solutions: [r1, r2] }, structure: null, forme: null, second: '1' }),
  erreursConnues: ({ coefficients: { r1, r2 } }) => [
    { reponse: { solutions: [-r1, r2] }, code: 'PRODUIT_NUL_SIGNE', message: 's1' },
    { reponse: { solutions: [r1, -r2] }, code: 'PRODUIT_NUL_SIGNE', message: 's2' },
  ],
  correction: () => ['…'],
};
const TEST_RECO_IDENT = {
  id: 'TEST_RECO_IDENT', niveau: 5, sens: 'factoriser', competences: ['RECO'], formes: ['carre', 'diff', 'aucune'], modes: ['trous', 'chasse'],
  tirer: () => ({ b: 3 }),
  construire: ({ b }) => ({ enonce: { x2: 1, x: 2 * b, 1: b * b }, attendu: { forme: 'carre', coefficients: { a: 1, b }, facteurs: [{ base: { x: 1, 1: b }, exposant: 2 }] }, structure: null, forme: 'carre', second: '1' }),
  erreursConnues: () => [{ reponse: { forme: 'aucune', coefficients: {} }, code: 'RECO_MANQUEE', message: 'si' }],
  correction: () => ['…'],
};
GABARITS.push(TEST_RESOUDRE, TEST_RECO_IDENT);

test('résoudre : quatre paires distinctes, les signes nommés, un bouche-trou au besoin', () => {
  const item = construireItem('TEST_RESOUDRE', { r1: 3, r2: -4 });
  const { propositions, nbNommees } = preparerChasse(item, creerHasard(7));
  assert.equal(propositions.length, 4);
  assert.equal(nbNommees, 2);
  assert.ok(propositions.some((p) => p.html === 'x = 3 ou x = −4' && p.juste));
  for (const p of propositions) assert.equal(diagnostiquer(item, p.reponse).juste, p.juste);
});

test('reconnaissance : « Aucune identité » est proposée et nommée RECO_MANQUEE', () => {
  const item = construireItem('TEST_RECO_IDENT', { b: 3 });
  const { propositions } = preparerChasse(item, creerHasard(8));
  const aucune = propositions.find((p) => p.html === 'Aucune identité');
  assert.ok(aucune && !aucune.juste && aucune.code === 'RECO_MANQUEE');
});
```

`test/tuiles.test.js` : la boucle générique ne tourne que sur les gabarits qui admettent les tuiles : `for (const g of GABARITS.filter((x) => (x.modes ?? ['tuiles']).includes('tuiles')))`. Ajouter :

```js
test('les tuiles refusent franchement une nature qu’elles ne savent pas poser', () => {
  const item = { sens: 'resoudre', attendu: { solutions: [1, 2] }, gabarit: 'X', competences: [] };
  assert.throws(() => preparerTuiles(item, creerHasard(1)), /tuiles/);
  const piege = { sens: 'factoriser', attendu: { forme: 'aucune', coefficients: {} }, gabarit: 'X', competences: [] };
  assert.throws(() => preparerTuiles(piege, creerHasard(1)), /tuiles/);
});
```

`test/distracteurs.test.js` :

```js
test('reconnaissance : « aucune » voisine d’une identité, rien pour un piège ni les natures nouvelles', () => {
  const ident = { sens: 'factoriser', forme: 'carre', formes: ['carre', 'diff', 'aucune'], attendu: { forme: 'carre', coefficients: { a: 1, b: 3 } } };
  assert.deepEqual(formesVoisines(ident).at(-1), { forme: 'aucune', coefficients: {} });
  const n4 = construireItem('N4_CARRE_PLUS_FACT', { a: 1, b: 3, second: '1' });
  assert.ok(!formesVoisines(n4).some((f) => f.forme === 'aucune'), 'pas au niveau 4');
  assert.deepEqual(formesVoisines({ sens: 'factoriser', forme: 'aucune', formes: ['carre', 'diff', 'aucune'], attendu: { forme: 'aucune', coefficients: {} } }), []);
  assert.deepEqual(formesVoisines({ sens: 'resoudre', attendu: { solutions: [1, 2] } }), []);
  assert.deepEqual(formesVoisines({ sens: 'canonique', attendu: { p: 1, q: 2 } }), []);
});
```

`test/adaptatif.test.js` :

```js
test('choisirMode respecte les modes admis par le gabarit, forcé compris (Review Focus 4)', () => {
  const p = creerProgression();
  const h = creerHasard(30);
  const item = { ...construireItem('N1_DIST_DEV', { k: 2, a: 3, b: 4 }), modes: ['trous', 'chasse'] };
  assert.equal(choisirMode(p, item, h, 'tuiles'), 'trous', 'tuiles non admises → trous');
  assert.equal(choisirMode(p, item, h, 'chasse'), 'chasse');
  jouer(p, 5, true);
  jouer(p, 5, false, 'CALCUL'); // taux 0,5 : l'échelle dirait tuiles
  assert.equal(choisirMode(p, item, h), 'trous');
  const itemX = { ...construireItem('N3_FACT_X', { a: 3, b: 4 }), modes: ['trous', 'chasse'] };
  assert.equal(choisirMode(p, itemX, h, 'chasse'), 'trous', 'chasse non éligible, tuiles non admises → trous');
});
```

- [ ] **Step 2: Lancer pour voir l'échec**

Run: `cd /opt/algebre && node --test test/chasse.test.js test/tuiles.test.js test/distracteurs.test.js test/adaptatif.test.js 2>&1 | grep -E "^(not ok|# (pass|fail))" | head`
Expected: les nouveaux tests en `not ok` (la chasse plante sur `assembler` d'une réponse `{ solutions }`, les tuiles ne lèvent pas, « aucune » absente, `choisirMode` rend `tuiles`).

- [ ] **Step 3: Implémenter**

`client/js/chasse.js` : remplacer les imports et les trois aides du haut (`cleReponse`, `htmlReponse`, `boucheTrous`) par :

```js
import { diagnostiquer } from './erreurs.js';
import { natureDe, cleReponse, reponseJuste } from './natures.js';
import { candidatsFaux } from './distracteurs.js';
```

et, à la place de `boucheTrous` :

```js
/**
 * Des bouche-trous : la juste avec UN coefficient décalé de ±1 puis ±2, par
 * la nature de l'item (qui sait quel coefficient, et refuse un décalage sans
 * sens en rendant null).
 * Reçoit : l'item, la réponse juste, et le signe du premier décalage.
 * Renvoie : une liste de réponses, dans l'ordre d'essai.
 */
function boucheTrous(item, juste, signe) {
  const nature = natureDe(item);
  return [signe, -signe, 2 * signe, -2 * signe].map((d) => nature.decaler(item, juste, d)).filter((r) => r !== null);
}
```

Dans `preparerChasse` : `const juste = reponseJuste(item);`, `htmlReponse(item, x)` devient `natureDe(item).html(item, x)` (deux endroits), et `boucheTrous(item, juste, signe)`. Mettre à jour l'en-tête du fichier (« pour toute nature de réponse, par le registre »).

`client/js/tuiles.js`, en tête de `preparerTuiles` :

```js
  // Les tuiles ne savent poser que des termes (développer) et des facteurs
  // (factoriser) ; un piège « aucune identité » n'a pas de facteurs. Une
  // erreur franche vaut mieux qu'un jeu vide : l'engin ne doit pas arriver ici.
  if (!['developper', 'factoriser'].includes(item.sens) || item.attendu.forme === 'aucune') {
    throw new Error(`Les tuiles ne savent pas poser cette nature : ${item.sens}`);
  }
```

`client/js/distracteurs.js`, dans `formesVoisines` : en tête, `if (item.sens !== 'developper' && item.sens !== 'factoriser') return [];` ; dans la branche factoriser, après `const c = item.attendu.coefficients;` : `if (item.forme === 'aucune') return [];` ; et à la fin de la fonction, au lieu de `switch` seul, envelopper :

```js
  const voisines = voisinesParForme(item, c); // le switch actuel, déplacé dans une fonction
  // Au niveau 5, « aucune identité » est une voisine de toute identité.
  if (item.formes?.includes('aucune')) voisines.push({ forme: 'aucune', coefficients: {} });
  return voisines;
```

`client/js/adaptatif.js`, avant `choisirMode` :

```js
/**
 * Le mode le plus proche, vers le bas, parmi ceux que l'item admet : chasse
 * → tuiles → trous. Un gabarit qui n'admet pas les tuiles (équation, forme
 * canonique, reconnaissance) reçoit des trous à leur place.
 */
function modeAdmis(item, mode) {
  const admis = item.modes ?? MODES;
  let i = MODES.indexOf(mode);
  while (i > 0 && !admis.includes(MODES[i])) i--;
  return admis.includes(MODES[i]) ? MODES[i] : admis[0];
}
```

et dans `choisirMode`, remplacer la dernière ligne avant `return` par :

```js
  mode = modeAdmis(item, mode);
  if (mode === 'chasse' && !chasseEligible(item, hasard)) mode = modeAdmis(item, 'tuiles');
```

- [ ] **Step 4: Lancer pour voir le succès, suite, commit**

Run: `cd /opt/algebre && npm test 2>&1 | grep -E "^# (pass|fail)"`
Expected: `# fail 0`.

```bash
git add client/js/chasse.js client/js/tuiles.js client/js/distracteurs.js client/js/adaptatif.js test/chasse.test.js test/tuiles.test.js test/distracteurs.test.js test/adaptatif.test.js
git commit -F- <<'MSG'
feat(modes): la chasse et l'engin connaissent les natures par le registre

La chasse affiche, dédoublonne et bouche par le registre ; les tuiles
refusent une nature qu'elles ne posent pas ; « aucune identité » voisine
d'une identité ; choisirMode respecte les modes admis par le gabarit.

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

---

### Task 5: Les gabarits du niveau 5

**Files:**
- Modify: `client/js/gabarits.js`
- Test: `test/gabarits.test.js`, `test/erreurs.test.js`, `test/chasse.test.js`

**Interfaces:**
- Consumes: `N4_CARRE_PLUS_FACT`, `N4_CARRE_MOINS_FACT`, `N4_DIFF_FACT` (réutilisés), `pgcd`, `versHtml`, `carre`, `polynome`, `MOINS`.
- Produces: `N5_RECO_CARRE_PLUS`, `N5_RECO_CARRE_MOINS`, `N5_RECO_DIFF`, `N5_RECO_AUCUNE` dans `GABARITS`, niveau 5, `formes: ['carre', 'diff', 'aucune']`, `modes: ['trous', 'chasse']`.

- [ ] **Step 1: Écrire les tests qui échouent**

`test/gabarits.test.js` : d'abord, la boucle générique « cent tirages sains » apprend les natures nouvelles et « aucune ». Remplacer sa branche `else { … }` par :

```js
      } else if (item.sens === 'factoriser') {
        assert.ok(FORMES[item.forme], `${g.id} : forme ${item.forme}`);
        // Un piège « aucune identité » n'a pas de facteurs ; ses erreurs sont des formes.
        if (item.attendu.forme !== 'aucune') {
          assert.ok(egal(developper(item.attendu.facteurs), item.enonce), `${g.id} : l'attendu ne redonne pas l'énoncé`);
        }
        for (const e of g.erreursConnues(item)) {
          if (e.reponse.forme === 'aucune') continue;
          const developpe = developper(FORMES[e.reponse.forme].assembler(e.reponse.coefficients, item.second));
          assert.ok(!egal(developpe, item.enonce), `${g.id} ${e.code} coïncide avec la réponse juste`);
        }
      } else {
        // Résoudre, canonique : la nature sait comparer ; la table ne coïncide jamais avec la juste.
        const nature = NATURES[item.sens];
        const juste = nature.versPolynome(item, item.attendu);
        for (const e of g.erreursConnues(item)) {
          assert.ok(!egal(nature.versPolynome(item, e.reponse), juste), `${g.id} ${e.code} coïncide avec la réponse juste`);
        }
      }
```

(avec `import { NATURES } from '../client/js/natures.js';`). Puis, à la fin du fichier :

```js
// ── Tranche 4 : niveau 5 ────────────────────────────────────────────────────

test('niveau 5 : quatre gabarits RECO, formes et modes restreints', () => {
  const ids = GABARITS.filter((g) => g.niveau === 5).map((g) => g.id).sort();
  assert.deepEqual(ids, ['N5_RECO_AUCUNE', 'N5_RECO_CARRE_MOINS', 'N5_RECO_CARRE_PLUS', 'N5_RECO_DIFF']);
  for (const g of GABARITS.filter((x) => x.niveau === 5)) {
    assert.deepEqual(g.competences, ['RECO']);
    assert.deepEqual(g.formes, ['carre', 'diff', 'aucune']);
    assert.deepEqual(g.modes, ['trous', 'chasse']);
  }
});

test('niveau 5 : les pièges ne sont jamais une identité, et l’attendu porte son code', () => {
  const g = gabaritParId('N5_RECO_AUCUNE');
  const h = creerHasard(500);
  const pieges = new Set();
  for (let i = 0; i < 300; i++) {
    const item = tirerItem(g, h);
    const { piege, b, c } = item.coefficients;
    pieges.add(piege);
    assert.equal(item.attendu.forme, 'aucune');
    assert.ok(['RECO_SOMME_CARRES', 'RECO_FAUX_CARRE'].includes(item.attendu.code));
    const e = item.enonce;
    if (piege === 'somme') assert.ok(!('x' in e) && e['1'] === b * b && e['1'] > 0);
    if (piege === 'fauxCarre') assert.ok(Math.abs(e.x) === 2 * b && e['1'] !== b * b && e['1'] >= 1);
    if (piege === 'fauxDouble') assert.ok(Math.abs(e.x) !== 2 * b && e['1'] === b * b && Math.abs(e.x) === c);
  }
  assert.deepEqual([...pieges].sort(), ['fauxCarre', 'fauxDouble', 'somme']);
});

test('niveau 5 : une identité tirée sans seconde lettre, a de 1 à 3', () => {
  const h = creerHasard(501);
  for (const id of ['N5_RECO_CARRE_PLUS', 'N5_RECO_CARRE_MOINS', 'N5_RECO_DIFF']) {
    for (let i = 0; i < 50; i++) {
      const item = tirerItem(gabaritParId(id), h);
      assert.equal(item.coefficients.second, '1');
      assert.ok(item.coefficients.a >= 1 && item.coefficients.a <= 3);
      assert.ok(egal(developper(item.attendu.facteurs), item.enonce));
      assert.ok(gabaritParId(id).erreursConnues(item).some((e) => e.code === 'RECO_MANQUEE'));
    }
  }
});
```

`test/erreurs.test.js`, à la fin (après les factices, avant la boucle générique) :

```js
test('niveau 5 réel : x² − 6x + 8 → « aucune » juste, (x − 3)² nommée, et la correction ne nie pas la factorisation (Review Focus 1)', () => {
  const item = construireItem('N5_RECO_AUCUNE', { piege: 'fauxCarre', b: 3, c: 8, signe: -1 });
  assert.deepEqual(diagnostiquer(item, { forme: 'aucune', coefficients: {} }), { juste: true });
  const d = diagnostiquer(item, { forme: 'carre', coefficients: { a: 1, b: -3 } });
  assert.equal(d.code, 'RECO_FAUX_CARRE');
  assert.ok(d.correction.join(' ').includes('Aucune identité'));
  assert.ok(!d.correction.join(' ').toLowerCase().includes('ne se factorise pas'));
  const somme = construireItem('N5_RECO_AUCUNE', { piege: 'somme', b: 3, c: 0, signe: 1 });
  assert.equal(diagnostiquer(somme, { forme: 'diff', coefficients: { a: 1, b: 3, c: 1, d: 3 } }).code, 'RECO_SOMME_CARRES');
  const ident = construireItem('N5_RECO_CARRE_PLUS', { a: 2, b: 3, second: '1' });
  assert.equal(diagnostiquer(ident, { forme: 'aucune', coefficients: {} }).code, 'RECO_MANQUEE');
});
```

`test/chasse.test.js`, à la fin :

```js
test('niveau 5 réel : « Aucune identité » est la juste d’un piège, et éligible pour la somme de carrés', () => {
  const somme = construireItem('N5_RECO_AUCUNE', { piege: 'somme', b: 3, c: 0, signe: 1 });
  const { propositions, nbNommees } = preparerChasse(somme, creerHasard(9));
  assert.ok(propositions.find((p) => p.juste).html === 'Aucune identité');
  assert.equal(nbNommees, 2);
  const ident = construireItem('N5_RECO_DIFF', { a: 1, b: 3, second: '1' });
  const r = preparerChasse(ident, creerHasard(10));
  assert.ok(r.propositions.some((p) => p.html === 'Aucune identité' && p.code === 'RECO_MANQUEE'));
  assert.ok(r.nbNommees >= 2);
});
```

- [ ] **Step 2: Lancer pour voir l'échec**

Run: `cd /opt/algebre && node --test test/gabarits.test.js test/erreurs.test.js test/chasse.test.js 2>&1 | grep -E "^(not ok|# (pass|fail))" | head`
Expected: les six nouveaux tests en `not ok` (gabarits inconnus).

- [ ] **Step 3: Implémenter**

Dans `client/js/gabarits.js`, après `N4_DIFF_FACT` :

```js
// ── Niveau 5 : reconnaissance ────────────────────────────────────────────────
// « Quelle identité s'applique, ou aucune ? » Trois gabarits reprennent les
// identités du niveau 4 (sans seconde lettre) et un quatrième pose les
// pièges du brief. Tous offrent trois formes : (…)², (… + …)(… − …) et
// « Aucune identité ». Pas de tuiles : elles donneraient la forme.

const FORMES_RECO = ['carre', 'diff', 'aucune'];
const MODES_RECO = ['trous', 'chasse'];

/** a de 1 à 3, b de 1 à 9, premiers entre eux, jamais de seconde lettre. */
function tirerReco(h) {
  let a;
  let b;
  do {
    a = h.entier(1, 3);
    b = h.entier(1, 9);
  } while (pgcd(a, b) !== 1);
  return { a, b, second: '1' };
}

/** L'erreur « aucune identité » répondue à une vraie identité. */
function erreurManquee(item) {
  return {
    reponse: { forme: 'aucune', coefficients: {} },
    code: 'RECO_MANQUEE',
    message: `C’est bien une identité : ${versHtml(item.attendu.facteurs)}. Regarde le double produit et son signe.`,
  };
}

/**
 * Un gabarit de reconnaissance bâti sur un gabarit de factorisation du
 * niveau 4 : même construction, mêmes erreurs, même correction, plus
 * RECO_MANQUEE ; compétence RECO, formes et modes du niveau 5.
 */
function gabaritReco(id, modele) {
  return {
    id,
    niveau: 5,
    sens: 'factoriser',
    competences: ['RECO'],
    formes: FORMES_RECO,
    modes: MODES_RECO,
    tirer: tirerReco,
    construire: modele.construire,
    erreursConnues: (item) => [...modele.erreursConnues(item), erreurManquee(item)],
    correction: modele.correction,
  };
}

const N5_RECO_CARRE_PLUS = gabaritReco('N5_RECO_CARRE_PLUS', N4_CARRE_PLUS_FACT);
const N5_RECO_CARRE_MOINS = gabaritReco('N5_RECO_CARRE_MOINS', N4_CARRE_MOINS_FACT);
const N5_RECO_DIFF = gabaritReco('N5_RECO_DIFF', N4_DIFF_FACT);

const N5_RECO_AUCUNE = {
  id: 'N5_RECO_AUCUNE',
  niveau: 5,
  sens: 'factoriser',
  competences: ['RECO'],
  formes: FORMES_RECO,
  modes: MODES_RECO,
  // Trois pièges : somme de carrés x² + b² ; faux carré x² ± 2bx + c avec
  // c ≠ b² ; faux double produit x² ± cx + b² avec c ≠ 2b.
  tirer(h) {
    const piege = h.choisir(['somme', 'fauxCarre', 'fauxDouble']);
    if (piege === 'somme') return { piege, b: h.entier(1, 9), c: 0, signe: 1 };
    const b = h.entier(1, 4);
    const signe = h.choisir([1, -1]);
    if (piege === 'fauxCarre') return { piege, b, c: h.entierSauf(Math.max(1, b * b - 3), b * b + 3, [b * b]), signe };
    return { piege, b, c: h.entierSauf(1, 9, [2 * b]), signe };
  },
  construire({ piege, b, c, signe }) {
    let enonce;
    if (piege === 'somme') enonce = polynome({ x2: 1, 1: b * b });
    else if (piege === 'fauxCarre') enonce = polynome({ x2: 1, x: 2 * b * signe, 1: c });
    else enonce = polynome({ x2: 1, x: c * signe, 1: b * b });
    const tentant = carre({ x: 1, 1: signe * b }); // le carré que l'élève pourrait croire voir
    const code = piege === 'somme' ? 'RECO_SOMME_CARRES' : 'RECO_FAUX_CARRE';
    const message = piege === 'somme'
      ? `x² + ${b * b} est une somme de deux carrés : aucune identité ne s’applique.`
      : `Ce n’est pas un carré parfait : (x ${signe > 0 ? '+' : MOINS} ${b})² = ${versHtml(tentant)}, pas ${versHtml(enonce)}.`;
    return { enonce, attendu: { forme: 'aucune', coefficients: {}, code, message }, structure: null, forme: 'aucune', second: '1' };
  },
  /** Les factorisations tentantes, toutes nommées du code du piège. */
  erreursConnues(item) {
    const { piege, b, signe } = item.coefficients;
    const { code, message } = item.attendu;
    if (piege === 'somme') {
      return [
        { reponse: { forme: 'carre', coefficients: { a: 1, b } }, code, message },
        { reponse: { forme: 'diff', coefficients: { a: 1, b, c: 1, d: b } }, code, message },
      ];
    }
    return [{ reponse: { forme: 'carre', coefficients: { a: 1, b: signe * b } }, code, message }];
  },
  correction(item) {
    const { piege, b, signe } = item.coefficients;
    if (piege === 'somme') {
      return [`${versHtml(item.enonce)} = x² + ${b}² : une somme de deux carrés.`, 'Aucune identité ne s’applique.'];
    }
    return [
      `(x ${signe > 0 ? '+' : MOINS} ${b})² = ${versHtml(carre({ x: 1, 1: signe * b }))}, ce n’est pas ${versHtml(item.enonce)}.`,
      'Aucune identité ne s’applique (l’expression peut avoir une autre factorisation, mais ce n’est pas une identité).',
    ];
  },
};
```

et dans `GABARITS` : `N5_RECO_CARRE_PLUS, N5_RECO_CARRE_MOINS, N5_RECO_DIFF, N5_RECO_AUCUNE,` après la ligne du niveau 4.

- [ ] **Step 4: Lancer pour voir le succès, suite, commit**

Run: `cd /opt/algebre && npm test 2>&1 | grep -E "^# (pass|fail)"`
Expected: `# fail 0`. Les boucles génériques (gabarits, erreurs, chasse) couvrent les quatre gabarits ; celle des tuiles les ignore (modes).

```bash
git add client/js/gabarits.js test/gabarits.test.js test/erreurs.test.js test/chasse.test.js
git commit -F- <<'MSG'
feat(gabarits): le niveau 5, reconnaître une identité ou aucune

Trois identités sans seconde lettre, un gabarit de pièges (somme de
carrés, faux carré, faux double produit), RECO_MANQUEE en miroir.

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

---

### Task 6: Les gabarits du niveau 6

**Files:**
- Modify: `client/js/gabarits.js` (import `ajouter`, `soustraire`, `multiplierParEntier` de `moteur.js`)
- Test: `test/gabarits.test.js`, `test/erreurs.test.js`

**Interfaces:**
- Produces: `N6_COMPOSE_DIFF`, `N6_COMPOSE_COMMUN` (sens `factoriser`, `formes: ['produit']`, modes par défaut, `enonceHtml`), `N6_PRODUIT_NUL` (sens `resoudre`, `modes: ['trous', 'chasse']`, `enonceHtml`).

- [ ] **Step 1: Écrire les tests qui échouent**

`test/gabarits.test.js`, à la fin :

```js
// ── Tranche 4 : niveau 6 ────────────────────────────────────────────────────

test('niveau 6, composées : mille tirages sans facteur dégénéré ni contenu, enonceHtml présent', () => {
  for (const id of ['N6_COMPOSE_DIFF', 'N6_COMPOSE_COMMUN']) {
    const g = gabaritParId(id);
    const h = creerHasard(600);
    for (let i = 0; i < 1000; i++) {
      const item = tirerItem(g, h);
      assert.equal(item.forme, 'produit');
      assert.deepEqual(item.formes, ['produit']);
      assert.ok(typeof item.enonceHtml === 'string' && item.enonceHtml.includes(')'));
      const { a, b, c, d } = item.attendu.coefficients;
      assert.ok(a !== 0 && c !== 0 && b !== 0 && d !== 0, `${id} : facteur dégénéré ${JSON.stringify(item.attendu.coefficients)}`);
      assert.ok(egal(developper(item.attendu.facteurs), item.enonce), `${id} : l'attendu ne redonne pas l'énoncé`);
      // Pas de contenu : estFactorisee le vérifie, et le juge dirait FACT_INCOMPLETE sinon.
      assert.ok(estFactorisee(item.attendu.facteurs), `${id} : contenu restant`);
    }
  }
});

test('niveau 6, produit nul : solutions entières distinctes, une racine nulle s’affiche (Review Focus 3)', () => {
  const g = gabaritParId('N6_PRODUIT_NUL');
  const h = creerHasard(601);
  let zero = false;
  for (let i = 0; i < 1000; i++) {
    const item = tirerItem(g, h);
    assert.equal(item.sens, 'resoudre');
    assert.deepEqual(item.modes, ['trous', 'chasse']);
    const [r1, r2] = item.attendu.solutions;
    assert.ok(Number.isInteger(r1) && Number.isInteger(r2) && r1 !== r2);
    assert.ok(item.enonceHtml.endsWith(' = 0'));
    for (const e of g.erreursConnues(item)) {
      const [s1, s2] = e.reponse.solutions;
      assert.ok(s1 !== s2, `${e.code} : deux solutions égales`);
      assert.ok(!(new Set([s1, s2]).size === 2 && [r1, r2].every((r) => [s1, s2].includes(r))), `${e.code} coïncide avec la juste`);
    }
    if (r1 === 0 || r2 === 0) zero = true;
  }
  assert.ok(zero, 'une racine nulle a été tirée');
  const item0 = construireItem('N6_PRODUIT_NUL', { r1: 0, r2: 3, a1: 2, a2: 1 });
  assert.equal(item0.enonceHtml, '(2x)(x − 3) = 0'); // le moteur n'ôte les parenthèses que pour « x » seul
  assert.ok(g.erreursConnues(item0).every((e) => e.reponse.solutions.every((s) => !Object.is(s, -0))), 'jamais −0');
  assert.ok(!g.erreursConnues(item0).some((e) => e.reponse.solutions.includes(0) && e.reponse.solutions.includes(3)), 'pas de variante égale à la juste');
});
```

(compléter l'import de `moteur.js` dans ce test : `estFactorisee`.)

`test/erreurs.test.js`, à la fin :

```js
test('niveau 6 réel : COMPOSE_SIGNE nommée, PRODUIT_NUL_COEF nommée', () => {
  const diff = construireItem('N6_COMPOSE_DIFF', { a: 2, b: 1, c: 1, d: -3 }); // (2x + 1)² − (x − 3)² = (3x − 2)(x + 4)
  assert.deepEqual(diagnostiquer(diff, { forme: 'produit', coefficients: { a: 3, b: -2, c: 1, d: 4 } }), { juste: true });
  assert.deepEqual(diagnostiquer(diff, { forme: 'produit', coefficients: { a: 1, b: 4, c: 3, d: -2 } }), { juste: true }, 'les facteurs dans l’autre ordre');
  assert.equal(diagnostiquer(diff, { forme: 'produit', coefficients: { a: 3, b: -2, c: 1, d: -2 } }).code, 'COMPOSE_SIGNE');
  const commun = construireItem('N6_COMPOSE_COMMUN', { a: 1, b: 2, c: 1, d: -5, e: 3, f: -1, signe: -1 }); // (x + 2)(x − 5) − (x + 2)(3x − 1) = (x + 2)(−2x − 4) ?
  // Ici (−2x − 4) a un contenu : ce tirage est exclu par tirer(), mais construire() reste honnête.
  assert.ok(egal(developper(commun.attendu.facteurs), commun.enonce));
  const nul = construireItem('N6_PRODUIT_NUL', { r1: 3, r2: -4, a1: 2, a2: 1 }); // (2x − 6)(x + 4) = 0
  assert.deepEqual(diagnostiquer(nul, { solutions: [-4, 3] }), { juste: true });
  assert.equal(diagnostiquer(nul, { solutions: [6, -4] }).code, 'PRODUIT_NUL_COEF');
  assert.equal(diagnostiquer(nul, { solutions: [-3, -4] }).code, 'PRODUIT_NUL_SIGNE');
  assert.equal(diagnostiquer(nul, { solutions: [-3, 4] }).code, 'PRODUIT_NUL_SIGNE');
});
```

(compléter l'import de `moteur.js` dans `erreurs.test.js` : `egal, developper`.)

- [ ] **Step 2: Lancer pour voir l'échec**

Run: `cd /opt/algebre && node --test test/gabarits.test.js test/erreurs.test.js 2>&1 | grep -E "^(not ok|# (pass|fail))" | head`
Expected: les trois nouveaux tests en `not ok` (gabarits inconnus).

- [ ] **Step 3: Implémenter**

Dans `client/js/gabarits.js` : import `import { polynome, facteur, carre, multiplier, ajouter, soustraire, multiplierParEntier, versHtml, MOINS } from './moteur.js';`, puis après le niveau 5 :

```js
// ── Niveau 6 : expressions composées et équation produit nul ─────────────────
// Deux gabarits de factorisation dont l'énoncé est une expression que le
// moteur ne sait pas afficher (une différence de carrés, une somme de
// produits) : chaque item porte enonceHtml, et enonce reste le polynôme
// développé que le juge compare. Puis une nature nouvelle : résoudre
// (ax + b)(cx + d) = 0, les solutions toujours entières par construction.

/** Le HTML d'un facteur linéaire entre parenthèses : « (2x + 1) ». */
function parenthese(p) {
  return `(${versHtml(p)})`;
}

const N6_COMPOSE_DIFF = {
  id: 'N6_COMPOSE_DIFF',
  niveau: 6,
  sens: 'factoriser',
  competences: ['COMPOSE'],
  formes: ['produit'],
  // A = ax + b, B = cx + d. On retire tant que (A + B) ou (A − B) serait un
  // nombre, un multiple de x, ou aurait un contenu : la réponse attendue
  // doit être une factorisation complète en deux facteurs du premier degré.
  tirer(h) {
    let a; let b; let c; let d;
    do {
      a = h.entier(1, 3); c = h.entier(1, 3);
      b = h.entierSauf(-5, 5, [0]); d = h.entierSauf(-5, 5, [0]);
    } while (a === c || b + d === 0 || b - d === 0 || pgcd(a + c, b + d) !== 1 || pgcd(a - c, b - d) !== 1);
    return { a, b, c, d };
  },
  construire({ a, b, c, d }) {
    const A = polynome({ x: a, 1: b });
    const B = polynome({ x: c, 1: d });
    return {
      enonce: soustraire(carre(A), carre(B)),
      enonceHtml: `${parenthese(A)}<sup>2</sup> ${MOINS} ${parenthese(B)}<sup>2</sup>`,
      attendu: attenduFactorise('produit', { a: a + c, b: b + d, c: a - c, d: b - d }),
      structure: null,
      forme: 'produit',
      second: '1',
    };
  },
  erreursConnues(item) {
    const { a, b, c, d } = item.coefficients;
    const B = polynome({ x: c, 1: d });
    return [{
      // Dans A − B, le second terme de B n'a pas changé de signe.
      reponse: { forme: 'produit', coefficients: { a: a + c, b: b + d, c: a - c, d: b + d } },
      code: 'COMPOSE_SIGNE',
      message: `Dans A − B, tout B change de signe : −${parenthese(B)} = ${versHtml(multiplierParEntier(B, -1))}.`,
    }];
  },
  correction(item) {
    const { a, b, c, d } = item.coefficients;
    const A = polynome({ x: a, 1: b });
    const B = polynome({ x: c, 1: d });
    return [
      `A = ${versHtml(A)} et B = ${versHtml(B)} : A² − B² = (A + B)(A − B)`,
      `= ${parenthese(ajouter(A, B))}${parenthese(soustraire(A, B))}`,
    ];
  },
};

const N6_COMPOSE_COMMUN = {
  id: 'N6_COMPOSE_COMMUN',
  niveau: 6,
  sens: 'factoriser',
  competences: ['COMPOSE'],
  formes: ['produit'],
  // C = ax + b en facteur commun, P = cx + d, Q = ex + f, signe ± entre les
  // deux produits. Le reste (P ± Q) ne doit être ni un nombre, ni kx, ni
  // avoir un contenu.
  tirer(h) {
    let a; let b; let c; let d; let e; let f; let signe;
    do {
      a = h.entier(1, 3); b = h.entierSauf(-5, 5, [0]);
      c = h.entier(1, 4); d = h.entierSauf(-6, 6, [0]);
      e = h.entier(1, 4); f = h.entierSauf(-6, 6, [0]);
      signe = h.choisir([1, -1]);
    } while (pgcd(a, b) !== 1 || c + signe * e === 0 || d + signe * f === 0 || pgcd(c + signe * e, d + signe * f) !== 1);
    return { a, b, c, d, e, f, signe };
  },
  construire({ a, b, c, d, e, f, signe }) {
    const C = polynome({ x: a, 1: b });
    const P = polynome({ x: c, 1: d });
    const Q = polynome({ x: e, 1: f });
    return {
      enonce: ajouter(multiplier(C, P), multiplierParEntier(multiplier(C, Q), signe)),
      enonceHtml: `${parenthese(C)}${parenthese(P)} ${signe > 0 ? '+' : MOINS} ${parenthese(C)}${parenthese(Q)}`,
      attendu: attenduFactorise('produit', { a, b, c: c + signe * e, d: d + signe * f }),
      structure: null,
      forme: 'produit',
      second: '1',
    };
  },
  erreursConnues(item) {
    const { a, b, c, d, e, f, signe } = item.coefficients;
    const Q = polynome({ x: e, 1: f });
    return [{
      // Le signe devant le second produit n'a pas été distribué à f.
      reponse: { forme: 'produit', coefficients: { a, b, c: c + signe * e, d: d - signe * f } },
      code: 'COMPOSE_SIGNE',
      message: signe < 0
        ? `Le moins s’applique à tout ${parenthese(Q)} : −${parenthese(Q)} = ${versHtml(multiplierParEntier(Q, -1))}.`
        : `On ajoute tout ${parenthese(Q)}, y compris ${nombreHtml(f)}.`,
    }];
  },
  correction(item) {
    const { a, b, c, d, e, f, signe } = item.coefficients;
    const C = polynome({ x: a, 1: b });
    const P = polynome({ x: c, 1: d });
    const Q = polynome({ x: e, 1: f });
    const reste = ajouter(P, multiplierParEntier(Q, signe));
    return [
      `Le facteur commun est ${parenthese(C)} : ${parenthese(C)}[${parenthese(P)} ${signe > 0 ? '+' : MOINS} ${parenthese(Q)}]`,
      `= ${parenthese(C)}${parenthese(reste)}`,
    ];
  },
};

const N6_PRODUIT_NUL = {
  id: 'N6_PRODUIT_NUL',
  niveau: 6,
  sens: 'resoudre',
  competences: ['PRODUIT_NUL'],
  modes: ['trous', 'chasse'],
  // On tire les SOLUTIONS, puis les facteurs (a·x − a·r) : x = r est entier
  // par construction, et a de 1 à 3 oblige parfois à diviser.
  tirer(h) {
    let r1; let r2;
    do { r1 = h.entier(-9, 9); r2 = h.entier(-9, 9); } while (r1 === r2);
    return { r1, r2, a1: h.entier(1, 3), a2: h.entier(1, 3) };
  },
  construire({ r1, r2, a1, a2 }) {
    const f1 = facteur({ x: a1, 1: -a1 * r1 });
    const f2 = facteur({ x: a2, 1: -a2 * r2 });
    return { enonce: [f1, f2], enonceHtml: `${versHtml([f1, f2])} = 0`, attendu: { solutions: [r1, r2] }, structure: null, forme: null, second: '1' };
  },
  /**
   * Les signes inversés (une solution ou les deux), et l'oubli de diviser
   * par a (x = −b au lieu de −b/a). On écarte les variantes qui redonnent la
   * juste (racine nulle : −0 = 0) ou deux solutions égales.
   */
  erreursConnues(item) {
    const { r1, r2, a1, a2 } = item.coefficients;
    const signe = (s1, s2) => ({
      reponse: { solutions: [s1, s2] },
      code: 'PRODUIT_NUL_SIGNE',
      message: `Si ${versHtml([facteur({ x: a1, 1: -a1 * r1 })])} = 0, alors x = ${nombreHtml(r1)} : on change le signe en passant de l’autre côté.`,
    });
    const coef = (s1, s2) => ({
      reponse: { solutions: [s1, s2] },
      code: 'PRODUIT_NUL_COEF',
      message: `Il reste à diviser par le coefficient de x : ${a1 > 1 ? `${a1}x = ${nombreHtml(a1 * r1)} donc x = ${nombreHtml(r1)}` : `${a2}x = ${nombreHtml(a2 * r2)} donc x = ${nombreHtml(r2)}`}.`,
    });
    const candidates = [signe(-r1, r2), signe(r1, -r2), signe(-r1, -r2)];
    if (a1 > 1) candidates.push(coef(a1 * r1, r2));
    if (a2 > 1) candidates.push(coef(r1, a2 * r2));
    if (a1 > 1 && a2 > 1) candidates.push(coef(a1 * r1, a2 * r2));
    const memePaire = (s) => s.includes(r1) && s.includes(r2);
    return candidates
      .map((e) => ({ ...e, reponse: { solutions: e.reponse.solutions.map((s) => (s === 0 ? 0 : s)) } })) // jamais −0
      .filter((e) => e.reponse.solutions[0] !== e.reponse.solutions[1] && !memePaire(e.reponse.solutions));
  },
  correction(item) {
    const { r1, r2, a1, a2 } = item.coefficients;
    return [
      `${versHtml([facteur({ x: a1, 1: -a1 * r1 })])} = 0 donc x = ${nombreHtml(r1)}`,
      `${versHtml([facteur({ x: a2, 1: -a2 * r2 })])} = 0 donc x = ${nombreHtml(r2)}`,
    ];
  },
};
```

et dans `GABARITS` : `N6_COMPOSE_DIFF, N6_COMPOSE_COMMUN, N6_PRODUIT_NUL,`.

Note : `versHtml([facteur({ x: 2, 1: 0 })])` affiche « (2x) » (le moteur n'ôte les parenthèses que pour « x » seul) : pour r = 0 et a = 2, l'équation s'écrit « (2x)(x − 3) = 0 », ce que le test attend ; avec a = 1, « x(x − 3) = 0 ».

- [ ] **Step 4: Lancer pour voir le succès, suite, commit**

Run: `cd /opt/algebre && npm test 2>&1 | grep -E "^# (pass|fail)"`
Expected: `# fail 0`. Les boucles génériques couvrent les trois gabarits (la boucle de `gabarits.test.js` a été adaptée en tâche 5) ; « chaque erreur connue est nommée » tourne sur les trois ; la chasse aussi (produit nul : trois à six nommées).

```bash
git add client/js/gabarits.js test/gabarits.test.js test/erreurs.test.js
git commit -F- <<'MSG'
feat(gabarits): le niveau 6, expressions composées et produit nul

Différence de deux carrés, facteur commun entre deux produits, avec
enonceHtml ; l'équation produit nul tirée par ses solutions entières,
signes et division nommés.

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

---

### Task 7: Le gabarit du bonus

**Files:**
- Modify: `client/js/gabarits.js`
- Test: `test/gabarits.test.js`, `test/erreurs.test.js`

**Interfaces:**
- Produces: `BONUS_CANONIQUE` (niveau 7, sens `canonique`, `modes: ['trous', 'chasse']`).

- [ ] **Step 1: Écrire les tests qui échouent**

`test/gabarits.test.js` :

```js
test('bonus : b pair non nul, c de −9 à 9, attendu entier', () => {
  const g = gabaritParId('BONUS_CANONIQUE');
  const h = creerHasard(700);
  for (let i = 0; i < 500; i++) {
    const item = tirerItem(g, h);
    const { b, c } = item.coefficients;
    assert.ok(b % 2 === 0 && b !== 0 && Math.abs(b) <= 8);
    assert.ok(c >= -9 && c <= 9);
    assert.ok(Number.isInteger(item.attendu.p) && Number.isInteger(item.attendu.q));
    assert.equal(item.attendu.p, b / 2);
    assert.equal(item.attendu.q, c - (b * b) / 4);
    assert.deepEqual(item.modes, ['trous', 'chasse']);
  }
});
```

`test/erreurs.test.js` :

```js
test('bonus réel : les trois erreurs du brief sont nommées et distinctes', () => {
  const item = construireItem('BONUS_CANONIQUE', { b: 6, c: -7 }); // x² + 6x − 7 = (x + 3)² − 16
  assert.deepEqual(diagnostiquer(item, { p: 3, q: -16 }), { juste: true });
  assert.equal(diagnostiquer(item, { p: 6, q: -43 }).code, 'CANO_MOITIE');
  assert.equal(diagnostiquer(item, { p: 6, q: -7 }).code, 'CANO_MOITIE');
  assert.equal(diagnostiquer(item, { p: 3, q: -7 }).code, 'CANO_CARRE');
  assert.equal(diagnostiquer(item, { p: -3, q: -16 }).code, 'CANO_SIGNE');
  assert.equal(diagnostiquer(item, { p: 2, q: -16 }).code, 'CALCUL');
  const codes = new Set(gabaritParId('BONUS_CANONIQUE').erreursConnues(item).map((e) => e.code));
  assert.deepEqual([...codes].sort(), ['CANO_CARRE', 'CANO_MOITIE', 'CANO_SIGNE']);
});
```

(compléter l'import de `erreurs.test.js` : `gabaritParId`.)

- [ ] **Step 2: Lancer pour voir l'échec**

Run: `cd /opt/algebre && node --test test/gabarits.test.js test/erreurs.test.js 2>&1 | grep -E "^(not ok|# (pass|fail))" | head -4`
Expected: les deux tests en `not ok` (gabarit inconnu).

- [ ] **Step 3: Implémenter**

Dans `client/js/gabarits.js`, après le niveau 6 :

```js
// ── Bonus : forme canonique ──────────────────────────────────────────────────
// x² + bx + c = (x + b/2)² + (c − b²/4), avec b PAIR pour rester en entiers
// (brief). Une nature nouvelle : la réponse est la paire { p, q }.

/** « (x + 3)² − 16 », avec les signes typographiques, pour la correction. */
function canoniqueHtml(p, q) {
  const dedans = p === 0 ? 'x' : `x ${p < 0 ? MOINS : '+'} ${Math.abs(p)}`;
  const fin = q === 0 ? '' : ` ${q < 0 ? MOINS : '+'} ${Math.abs(q)}`;
  return `(${dedans})² ${fin}`.trim();
}

const BONUS_CANONIQUE = {
  id: 'BONUS_CANONIQUE',
  niveau: 7,
  sens: 'canonique',
  competences: ['CANONIQUE'],
  modes: ['trous', 'chasse'],
  tirer(h) {
    return { b: 2 * h.entierSauf(-4, 4, [0]), c: h.entier(-9, 9) };
  },
  construire({ b, c }) {
    return { enonce: polynome({ x2: 1, x: b, 1: c }), attendu: { p: b / 2, q: c - (b * b) / 4 }, structure: null, forme: null, second: '1' };
  },
  erreursConnues(item) {
    const { b, c } = item.coefficients;
    const p = b / 2;
    const q = c - (b * b) / 4;
    const moitie = `Le double produit vaut ${nombreHtml(b)}x, donc dans la parenthèse c’est la moitié : ${nombreHtml(p)}.`;
    return [
      { reponse: { p: b, q: c - b * b }, code: 'CANO_MOITIE', message: moitie },
      { reponse: { p: b, q: c }, code: 'CANO_MOITIE', message: moitie },
      { reponse: { p, q: c }, code: 'CANO_CARRE', message: `(x ${p < 0 ? MOINS : '+'} ${Math.abs(p)})² fait apparaître ${p * p} en trop : il faut le retrancher, ${nombreHtml(c)} − ${p * p} = ${nombreHtml(q)}.` },
      { reponse: { p: -p, q }, code: 'CANO_SIGNE', message: `Le signe dans la parenthèse est celui de ${nombreHtml(b)}x : (x ${p < 0 ? MOINS : '+'} ${Math.abs(p)})².` },
    ];
  },
  correction(item) {
    const { b, c } = item.coefficients;
    const p = b / 2;
    return [
      `${versHtml(item.enonce)} = (x ${p < 0 ? MOINS : '+'} ${Math.abs(p)})² ${MOINS} ${p * p} ${c < 0 ? MOINS : '+'} ${Math.abs(c)}`,
      `= ${canoniqueHtml(p, c - p * p)}`,
    ];
  },
};
```

et dans `GABARITS` : `BONUS_CANONIQUE,` en dernier.

- [ ] **Step 4: Lancer pour voir le succès, suite, commit**

Run: `cd /opt/algebre && npm test 2>&1 | grep -E "^# (pass|fail)"`
Expected: `# fail 0`.

```bash
git add client/js/gabarits.js test/gabarits.test.js test/erreurs.test.js
git commit -F- <<'MSG'
feat(gabarits): le bonus, la forme canonique en entiers

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

---

### Task 8: Les trous, l'interface et la Carte

**Files:**
- Modify: `client/js/trous.js`, `client/js/interface.js`, `client/style.css`
- Test: `test/trous.test.js`

**Interfaces:**
- Consumes: `item.formes`, `item.modes`, `item.enonceHtml`, `item.sens` (tâches 3 à 7) ; `NIVEAUX[i].bonus` (tâche 1).
- Produces: `rendreFactorisation(conteneur, item, surValider)` (l'item, plus `second`) ; `rendreSolutions(conteneur, surValider)` → `{ lire() → { solutions } | null, focus() }` ; `rendreCanonique(conteneur, surValider)` → `{ lire() → { p, q } | null, focus() }` ; fonctions pures `solutionsDepuis(s1, s2)` et `canoniqueDepuis(p, q)`.

- [ ] **Step 1: Écrire les tests qui échouent**

`test/trous.test.js`, à la fin :

```js
test('solutionsDepuis : les deux trous obligatoires (Review Focus 2)', () => {
  assert.deepEqual(solutionsDepuis(3, -4), { solutions: [3, -4] });
  assert.equal(solutionsDepuis(null, -4), null);
  assert.equal(solutionsDepuis(3, null), null);
  assert.deepEqual(solutionsDepuis(3, 3), { solutions: [3, 3] }, 'deux solutions égales : au juge de dire CALCUL');
});

test('canoniqueDepuis : p obligatoire, q vide vaut 0', () => {
  assert.deepEqual(canoniqueDepuis(3, -16), { p: 3, q: -16 });
  assert.deepEqual(canoniqueDepuis(3, null), { p: 3, q: 0 });
  assert.equal(canoniqueDepuis(null, 5), null);
});
```

(import : `solutionsDepuis, canoniqueDepuis` depuis `trous.js`.)

- [ ] **Step 2: Lancer pour voir l'échec**

Run: `cd /opt/algebre && node --test test/trous.test.js 2>&1 | grep -E "^(not ok|# (pass|fail))|does not provide"`
Expected: `does not provide an export named 'solutionsDepuis'`.

- [ ] **Step 3: Implémenter les trous**

Dans `client/js/trous.js` :

1. Après `valeurDuTrou`, les deux lectures pures :

```js
/** Deux solutions : les deux trous sont obligatoires ; null sinon. */
export function solutionsDepuis(s1, s2) {
  if (s1 === null || s2 === null) return null;
  return { solutions: [s1, s2] };
}

/** La forme canonique : p est obligatoire, q vide vaut 0 ((x + 3)² tout court). */
export function canoniqueDepuis(p, q) {
  if (p === null) return null;
  return { p, q: q ?? 0 };
}
```

2. Remplacer `rendreFactorisation` :

```js
/**
 * Affiche les boutons de forme que l'item offre, puis les trous de la forme
 * choisie. Une seule forme offerte : ses trous s'affichent d'emblée, sans
 * bouton. « Aucune identité » est une forme sans trou.
 * Reçoit : le conteneur, l'item (formes, second), la fonction de validation.
 * Renvoie : { lire() → { forme, coefficients } | null, focus() }.
 */
export function rendreFactorisation(conteneur, item, surValider) {
  conteneur.innerHTML = '';
  const formes = item.formes ?? Object.keys(FORMES).filter((f) => f !== 'aucune');
  const boutons = document.createElement('div');
  boutons.className = 'formes';
  boutons.setAttribute('role', 'group');
  boutons.setAttribute('aria-label', 'Choisir la forme');
  const zone = document.createElement('div');
  zone.className = 'expression saisie';
  zone.textContent = 'Choisis d’abord la forme.';

  let formeChoisie = null;
  let trous = [];
  const choisir = (id, bouton) => {
    formeChoisie = id;
    for (const b of boutons.children) b.setAttribute('aria-pressed', String(b === bouton));
    if (id === 'aucune') {
      zone.innerHTML = '';
      zone.textContent = 'Aucune identité ne s’applique.';
      trous = [];
      return;
    }
    trous = rendreMotif(zone, FORMES[id].motif, item.second, surValider);
    trous[0].focus();
  };
  for (const id of formes) {
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.innerHTML = libelleHtml(FORMES[id].libelle);
    bouton.setAttribute('aria-pressed', 'false');
    bouton.addEventListener('click', () => choisir(id, bouton));
    boutons.append(bouton);
  }
  conteneur.append(boutons, zone);
  if (formes.length === 1) {
    // Une seule forme : pas de choix à faire, on l'affiche tout de suite.
    boutons.hidden = true;
    choisir(formes[0], boutons.firstChild);
  }
  return {
    lire() {
      if (!formeChoisie) return null;
      if (formeChoisie === 'aucune') return { forme: 'aucune', coefficients: {} };
      const coefficients = lireTous(trous);
      return coefficients === null ? null : { forme: formeChoisie, coefficients };
    },
    focus: () => (formes.length === 1 && trous[0] ? trous[0].focus() : boutons.firstChild.focus()),
  };
}
```

3. Deux rendus nouveaux, à la fin :

```js
// ── Résoudre : « x = [ ] ou x = [ ] » ────────────────────────────────────────

/**
 * Deux trous pour les deux solutions d'une équation produit nul.
 * Reçoit : le conteneur et la fonction de validation.
 * Renvoie : { lire() → { solutions } | null, focus() }.
 */
export function rendreSolutions(conteneur, surValider) {
  conteneur.innerHTML = '';
  const zone = document.createElement('div');
  zone.className = 'expression saisie';
  const s1 = creerTrou('première solution');
  const s2 = creerTrou('seconde solution');
  zone.append('x = ', s1.element, operateur('ou'), 'x = ', s2.element);
  conteneur.append(zone);
  brancherEntree([s1, s2], surValider);
  return {
    lire: () => solutionsDepuis(s1.lire(), s2.lire()),
    focus: () => s1.focus(),
  };
}

// ── Forme canonique : « (x + [ ])² + [ ] » ───────────────────────────────────

/**
 * Deux trous pour p et q dans (x + p)² + q.
 * Reçoit : le conteneur et la fonction de validation.
 * Renvoie : { lire() → { p, q } | null, focus() }.
 */
export function rendreCanonique(conteneur, surValider) {
  conteneur.innerHTML = '';
  const zone = document.createElement('div');
  zone.className = 'expression saisie';
  const p = creerTrou('p');
  const q = creerTrou('q');
  const groupe = document.createElement('span');
  groupe.className = 'groupe';
  groupe.append('(x', operateur('+'), p.element, ')');
  groupe.insertAdjacentHTML('beforeend', '<sup>2</sup>');
  zone.append(groupe, operateur('+'), q.element);
  conteneur.append(zone);
  brancherEntree([p, q], surValider);
  return {
    lire: () => canoniqueDepuis(p.lire(), q.lire()),
    focus: () => p.focus(),
  };
}
```

Mettre à jour l'en-tête du fichier (quatre rendus).

- [ ] **Step 4: L'interface et la Carte**

Dans `client/js/interface.js` :

1. Import : `import { rendreDeveloppement, rendreFactorisation, rendreSolutions, rendreCanonique } from './trous.js';`.

2. Remplacer `CONSIGNES` et `MESSAGES_VIDE` :

```js
/** La consigne par mode puis par nature. */
const CONSIGNES = {
  trous: {
    developper: 'Développe et réduis :',
    factoriser: 'Factorise :',
    reconnaitre: 'Quelle identité ? Factorise, ou choisis « aucune » :',
    resoudre: 'Résous :',
    canonique: 'Écris sous forme canonique :',
  },
  tuiles: {
    developper: 'Développe et réduis, avec les tuiles :',
    factoriser: 'Factorise, avec les tuiles :',
  },
  chasse: {
    developper: 'Développer : laquelle est juste ?',
    factoriser: 'Factoriser : laquelle est juste ?',
    reconnaitre: 'Quelle identité ? Laquelle est juste ?',
    resoudre: 'Résoudre : laquelle est juste ?',
    canonique: 'Forme canonique : laquelle est juste ?',
  },
};
/** Le rappel quand on valide sans rien avoir saisi, par mode puis par nature. */
const MESSAGES_VIDE = {
  trous: {
    developper: 'Remplis au moins un trou.',
    factoriser: 'Choisis la forme et remplis au moins un trou.',
    reconnaitre: 'Choisis une forme et remplis-la, ou choisis « aucune ».',
    resoudre: 'Remplis les deux solutions.',
    canonique: 'Remplis au moins le premier trou.',
  },
  tuiles: 'Pose au moins une tuile.',
  chasse: 'Choisis une proposition.',
};

/** La nature affichée : « reconnaitre » quand l'item offre « aucune », sinon son sens. */
function natureAffichee(item) {
  return item.formes?.includes('aucune') ? 'reconnaitre' : item.sens;
}
```

3. Dans `nouvelItem` :

```js
  $('consigne').textContent = CONSIGNES[item.mode][natureAffichee(item)];
  $('enonce').innerHTML = item.enonceHtml ?? versHtml(item.enonce);
  const conteneur = $('saisie');
  if (item.mode === 'tuiles') {
    const { tuiles } = preparerTuiles(item, hasard, { maxDistracteurs: CONFIG.TUILES_DISTRACTEURS_MAX });
    etat.saisie = rendreTuiles(conteneur, tuiles, item, valider);
  } else if (item.mode === 'chasse') {
    etat.saisie = rendreChasse(conteneur, preparerChasse(item, hasard).propositions);
  } else if (item.sens === 'developper') {
    etat.saisie = rendreDeveloppement(conteneur, item.structure, valider);
  } else if (item.sens === 'factoriser') {
    etat.saisie = rendreFactorisation(conteneur, item, valider);
  } else if (item.sens === 'resoudre') {
    etat.saisie = rendreSolutions(conteneur, valider);
  } else {
    etat.saisie = rendreCanonique(conteneur, valider);
  }
```

4. Dans `valider`, le message vide : `const vide = MESSAGES_VIDE[etat.item.mode]; afficherRetour({ juste: false, message: typeof vide === 'string' ? vide : vide[natureAffichee(etat.item)] }, false);`.

5. Dans `rendreCarte`, le titre : ``bloc.innerHTML = `<h3>${niveau.bonus ? 'Bonus' : `Niveau ${niveau.numero}`} — ${niveau.titre}${ouvert ? '' : ' (verrouillé)'}</h3>`;``.

Dans `client/style.css`, rien d'obligatoire ; si l'énoncé composé déborde à 390 px, autoriser la coupure entre les deux produits : `.enonce { overflow-wrap: anywhere; }` existe déjà via `.expression`.

- [ ] **Step 5: Charger la page, suite, commit**

Serveur de test (scratchpad, `DATA=$PWD/algebre-data node lancer.mjs`, port 3456, compte `test` / `test1234`) puis :

```bash
cd /opt/algebre && node --check client/js/trous.js && node --check client/js/interface.js && npm test 2>&1 | grep -E "^# (pass|fail)"
```

Expected: `# fail 0`.

```bash
git add client/js/trous.js client/js/interface.js client/style.css test/trous.test.js
git commit -F- <<'MSG'
feat(interface): les saisies des niveaux 5, 6 et bonus, et la Carte à sept niveaux

Formes offertes par l'item, « Aucune identité » sans trou, une forme
unique sans bouton ; « x = … ou x = … » ; « (x + …)² + … » ; énoncé
composé par enonceHtml ; consignes par nature.

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

---

### Task 9: Vérification à l'écran et documentation

**Files:**
- Create (scratchpad, hors dépôt) : `verif-t4.mjs`
- Modify: `README.md`

- [ ] **Step 1: Le script de vérification**

Dans le scratchpad, `verif-t4.mjs`. Il pousse une progression où les sept niveaux sont ouverts (toutes les compétences des niveaux 1 à 5 maîtrisées), force un mode, puis avance d'item en item jusqu'à trouver la nature voulue, et capture.

```js
// verif-t4.mjs — captures des niveaux 5, 6 et bonus, 390 px, clair et sombre.
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';

const BASE = 'http://127.0.0.1:3456';
const erreurs = [];
const date = new Date().toISOString();
const fenetre = () => ({ tentatives: Array.from({ length: 10 }, () => ({ juste: true, code: null, temps: 1000, mode: 'trous', date })) });

function progressionOuverte() {
  const competences = {};
  for (const c of ['DIST', 'SIGNE', 'DOUBLE', 'FACT_COMMUN', 'IR_CARRE_PLUS', 'IR_CARRE_MOINS', 'IR_DIFF', 'RECO']) competences[c] = fenetre();
  return { version: 1, modifieLe: null, nomApp: 'Vérif', serie: 0, competences, historique: [], sessions: [], niveauxOuverts: [1, 2, 3, 4, 5, 6, 7], creature: { nom: 'Zogzog', stade: 3 } };
}

async function pousser(page, p, mode) {
  await page.evaluate(async ({ p, mode }) => {
    const actuelle = await (await fetch('/api/progression')).json();
    p.modifieLe = new Date().toISOString();
    const r = await fetch('/api/progression', { method: 'PUT', headers: { 'Content-Type': 'application/json', 'X-Progression-Base': actuelle?.modifieLe ?? '' }, body: JSON.stringify(p) });
    if (!r.ok) throw new Error(`PUT ${r.status}`);
    localStorage.removeItem('algebre.progression.test');
    localStorage.setItem('algebre.modeForce', mode);
  }, { p, mode });
  await page.reload();
}

/** Répond n'importe quoi et passe à l'item suivant, quel que soit le mode. */
async function avancer(page) {
  const forme = await page.$('#saisie .formes button:not([hidden])');
  if (forme) await forme.click();
  const champs = await page.$$('#saisie input');
  if (champs.length) for (const c of champs) await c.fill('1');
  else await page.click('#saisie button');
  await page.click('#valider');
  if (await page.isVisible('#suivant')) await page.click('#suivant');
  else await page.click('#encore');
}

/** Avance jusqu'à un item dont la consigne contient `motif` (au plus 60 items). */
async function trouver(page, motif) {
  for (let i = 0; i < 60; i++) {
    const consigne = await page.textContent('#consigne');
    if (motif.test(consigne)) return;
    await avancer(page);
  }
  throw new Error(`pas d'item ${motif} en 60 essais`);
}

async function capturer(page, nom) {
  const largeur = await page.evaluate(() => document.documentElement.scrollWidth);
  if (largeur > 390) erreurs.push(`${nom} : défilement horizontal (${largeur}px)`);
  await page.screenshot({ path: `${nom}.png`, fullPage: true });
}

const navigateur = await chromium.launch();
for (const theme of ['light', 'dark']) {
  const contexte = await navigateur.newContext({ viewport: { width: 390, height: 800 }, colorScheme: theme });
  const page = await contexte.newPage();
  page.on('console', (m) => { if (m.type() === 'error') erreurs.push(m.text()); });
  page.on('pageerror', (e) => erreurs.push(String(e)));
  await page.goto(`${BASE}/connexion`);
  await page.fill('input[name=identifiant]', 'test');
  await page.fill('input[name=motDePasse]', 'test1234');
  await page.click('button[type=submit]');
  await page.waitForURL(`${BASE}/`);

  // Trous : niveau 5 (bouton « Aucune identité » choisi), produit nul, bonus, composée.
  await pousser(page, progressionOuverte(), 'trous');
  await trouver(page, /Quelle identité/);
  await page.click('#saisie .formes button:has-text("Aucune")');
  await capturer(page, `t4-reco-trous-${theme}`);
  await trouver(page, /Résous/);
  await capturer(page, `t4-resoudre-trous-${theme}`);
  await trouver(page, /canonique/);
  await capturer(page, `t4-canonique-trous-${theme}`);
  await trouver(page, /^Factorise :$/);
  // Une composée a un énoncé « ) ± ( » ; on avance jusqu'à en voir une.
  for (let i = 0; i < 60 && !/\)\s*[+−]\s*\(/.test(await page.textContent('#enonce')); i++) { await avancer(page); await trouver(page, /^Factorise :$/); }
  await capturer(page, `t4-compose-trous-${theme}`);

  // Chasse : niveau 5 avant et après, produit nul, bonus.
  await pousser(page, progressionOuverte(), 'chasse');
  await trouver(page, /Quelle identité/);
  await page.click('#saisie .proposition button');
  await capturer(page, `t4-reco-chasse-avant-${theme}`);
  await page.click('#valider');
  await capturer(page, `t4-reco-chasse-apres-${theme}`);
  await page.click('#suivant');
  await trouver(page, /Résoudre/);
  await capturer(page, `t4-resoudre-chasse-${theme}`);
  await trouver(page, /Forme canonique/);
  await capturer(page, `t4-canonique-chasse-${theme}`);

  // La Carte à sept niveaux, bonus en dernier.
  await page.click('button[data-ecran="carte"]');
  await capturer(page, `t4-carte-${theme}`);
  await contexte.close();
}
await navigateur.close();
writeFileSync('t4-erreurs.txt', erreurs.join('\n'));
console.log(erreurs.length === 0 ? 'aucune erreur' : erreurs.join('\n'));
```

- [ ] **Step 2: Lancer et regarder**

Run : serveur de test lancé, puis dans le scratchpad `node verif-t4.mjs`.
Expected: `aucune erreur` ; dix-huit captures. **Regarder chaque capture** (outil Read) : le bouton « Aucune identité » et son état choisi ; « x = [ ] ou x = [ ] » lisible ; « (x + [ ])² + [ ] » sur une ligne ; l'énoncé composé qui tient ou se coupe entre les deux produits ; les propositions de la chasse (paires de solutions, formes canoniques, « Aucune identité ») ; la Carte avec « Bonus — Forme canonique » en dernier. Tout défaut se corrige, se re-capture, et se note au registre comme ruling.

- [ ] **Step 3: README**

Chemin de lecture : après `erreurs.js`, insérer `client/js/natures.js — les natures de réponse (polynôme, forme, solutions, forme canonique)` et renuméroter. Dans la section d'utilisation : « Sept niveaux, du niveau 1 au bonus (forme canonique), ce dernier ouvert par les niveaux 4 et 5. »

- [ ] **Step 4: Commit**

```bash
cd /opt/algebre && npm test 2>&1 | grep -E "^# (pass|fail)"
git add README.md
git commit -F- <<'MSG'
docs: tranche 4 vérifiée à l'écran, README à jour

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

Expected: `# fail 0` avant le commit.

---

## Auto-relecture du plan (faite le 12/10)

1. **Couverture de la conception** : §1 modules et couches → tâches 2 à 8 ; §2 niveaux et déblocage → 1 (et la Carte en 8, le mode admis en 4) ; §3 niveau 5 → 3 (juge, forme aucune), 4 (chasse, voisines), 5 (gabarits), 8 (bouton) ; §4 niveau 6 → 6, 8 ; §5 bonus → 7, 8 ; §6 registre → 2, 3, 4 ; §7 tests → chaque tâche, visuel → 9. `COMPOSE_DEV_INUTILE` : volontairement absente, dite dans la conception et les contraintes.
2. **Placeholders** : aucun.
3. **Cohérence des noms** : `NATURES`, `natureDe`, `cleReponse`, `reponseJuste`, `assembler` (natures.js, réexporté par erreurs.js) ; `FORMES.aucune`, `FORMES_HISTORIQUES`, `MODES_PAR_DEFAUT`, `item.formes`, `item.modes`, `item.enonceHtml` ; `MESSAGE_RECO_MANQUEE` ; `modeAdmis` ; `rendreFactorisation(conteneur, item, surValider)`, `rendreSolutions`, `rendreCanonique`, `solutionsDepuis`, `canoniqueDepuis` ; ids de gabarits `N5_RECO_*`, `N6_COMPOSE_*`, `N6_PRODUIT_NUL`, `BONUS_CANONIQUE` ; codes `RECO_MANQUEE`, `RECO_FAUX_CARRE`, `RECO_SOMME_CARRES`, `COMPOSE_SIGNE`, `PRODUIT_NUL_SIGNE`, `PRODUIT_NUL_COEF`, `CANO_MOITIE`, `CANO_CARRE`, `CANO_SIGNE` : identiques entre tâches productrices et consommatrices.
4. **Review Focus** : 1 → tâches 3 et 5 ; 2 → tâches 3 et 8 ; 3 → tâche 6 ; 4 → tâche 4 ; 5 → tâche 1 et écran en 9.
