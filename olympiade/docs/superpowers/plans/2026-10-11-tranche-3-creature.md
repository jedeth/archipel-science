# Tranche 3 — la créature : plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Un dragon en SVG qui évolue par stades selon la part des compétences maîtrisées, nommé par l'élève, qui n'évolue jamais en arrière, visible dans l'en-tête et sur la Carte, avec un moment d'évolution en plein écran quand un stade est gagné.

**Architecture:** Un module `creature.js` au-dessus de l'engin : une partie pure (compte des compétences maîtrisées, stade, mise à jour sans retour en arrière, prochain seuil, dessin SVG en chaîne) testée en Node, et une seule fonction DOM qui pose le SVG dans un conteneur. L'interface branche l'en-tête, la Carte, deux dialogues (nom, évolution) et un réglage. La progression gagne un champ `creature`, version inchangée.

**Tech Stack:** Node 20, modules ES, `node:test`. Côté client : HTML, CSS, SVG et JavaScript purs, aucune dépendance.

**Spec:** `docs/superpowers/specs/2026-10-11-tranche-3-creature-design.md`, qui s'appuie sur `docs/superpowers/specs/2026-10-09-exerciseur-algebre-design.md` et le brief `docs/brief-exerciseur-algebre.md` (§8).

## Global Constraints

- **Commentaires exhaustifs, en français, pour un débutant** (brief, règle 1) : en-tête de fichier, en-tête de chaque fonction (ce qu'elle fait, pourquoi, ce qu'elle reçoit, ce qu'elle renvoie), toute ligne non triviale commentée. Le code des tâches montre le minimum ; l'implémenteur **ajoute les commentaires** à ce niveau avant de committer.
- **Noms en français.** Codes de compétence du brief.
- **Aucune dépendance côté client**, pas d'image : le dragon est du SVG écrit par le code. Aucune dépendance serveur nouvelle.
- **Aucune IA à l'exécution, aucune télémétrie, aucune horloge visible.**
- **Modules ES ; couches** : `… ← adaptatif ← creature ← interface`. `creature.js` importe `adaptatif.js` et `gabarits.js`, rien d'autre.
- **Jamais de perte** : le stade mémorisé ne descend jamais, ni quand une compétence est perdue, ni quand le catalogue grandit ; une erreur n'a aucun effet sur le dragon.
- **Progression** : `version` reste 1 ; `creature` est ajouté s'il manque ; une progression des tranches 1 et 2 joue telle quelle.
- **Mobile d'abord** : gouttière 16 px, pas de défilement horizontal, 390 px vérifié, thème clair et sombre par les variables CSS, `prefers-reduced-motion` respecté, texte alternatif sur le dragon (`role="img"`, `aria-label`).
- **Signe moins typographique** dans ce qui s'affiche.
- **Tests** : `npm test` ; graine fixe pour tout tirage.
- **Commits** : un par tâche au moins, message en français, `git commit -F <fichier>` quand le message contient des accents graves, terminé par `Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>`.

## Review Focus

1. **Une progression importée ou ancienne sans champ `creature`** (export de la tranche 1, fichier retouché) : la page doit jouer, le dragon s'afficher au stade mérité, le nom être demandé. Tests dans les tâches 1 et 2.
2. **Une compétence perdue après évolution** (la fenêtre se dégrade) : le stade reste, la Carte dit toujours le même stade, et `prochainSeuil` ne devient pas négatif ni absurde. Test dans la tâche 2.
3. **Le dialogue d'évolution à la fin d'une série** (dixième item juste qui fait évoluer) : le bilan et le dialogue ne doivent pas se voler le focus ; à la fermeture, « Encore une série » est joignable. Vérifié à l'écran, tâche 5 (pas de test unitaire du DOM).
4. **Un nom de dragon vide ou fait d'espaces** validé malgré le `required` (import, ou `prompt` d'un navigateur ancien) : « ton dragon » par défaut, jamais une chaîne vide dans l'`aria-label`. Test dans la tâche 3.
5. **Le total du catalogue passe de 7 à 11** (tranche 4) : un élève au stade 5 avec 7 compétences garde le stade 5 ; un élève au stade 2 garde le stade 2 même si sa part retombe. Test dans la tâche 2.

## Structure des fichiers

| Fichier | Responsabilité |
|---|---|
| `client/js/adaptatif.js` (modifié) | `CONFIG.STADES_CREATURE`, `creerProgression` porte `creature` |
| `client/js/creature.js` (créé) | partie pure : compte, stade, mise à jour, prochain seuil, dessin ; DOM : `rendreCreature` |
| `client/js/interface.js` (modifié) | en-tête, Carte, moment d'évolution, dialogue du nom, réglage du nom |
| `client/index.html` (modifié) | emplacement dans l'en-tête, dialogues, champ de réglage |
| `client/style.css` (modifié) | couleurs du dragon, en-tête, carte créature, respiration, évolution |
| `README.md` (modifié) | chemin de lecture |
| `test/creature.test.js` (créé), `test/adaptatif.test.js`, `test/stockage.test.js` (modifiés) | tests |

---

### Task 1: Les seuils et le champ `creature`

**Files:**
- Modify: `client/js/adaptatif.js`
- Test: `test/adaptatif.test.js`, `test/stockage.test.js`

**Interfaces:**
- Produces: `CONFIG.STADES_CREATURE = [0, 0.15, 0.4, 0.65, 0.85, 1]` ; `creerProgression().creature = { nom: null, stade: 0 }`.

- [ ] **Step 1: Écrire les tests qui échouent**

Dans `test/adaptatif.test.js`, dans le test « une progression neuve », après `assert.deepEqual(p.historique, []);` :

```js
  assert.deepEqual(p.creature, { nom: null, stade: 0 });
```

et à la fin du fichier :

```js
test('CONFIG : les seuils de la créature sont des parts croissantes de 0 à 1', () => {
  const s = CONFIG.STADES_CREATURE;
  assert.equal(s.length, 6);
  assert.equal(s[0], 0);
  assert.equal(s.at(-1), 1);
  for (let i = 1; i < s.length; i++) assert.ok(s[i] > s[i - 1]);
});
```

Dans `test/stockage.test.js`, à la fin (un test de caractérisation : il passe déjà, il garde la porte ouverte aux fichiers des tranches 1 et 2, Review Focus 1) :

```js
test('importer accepte une progression sans champ creature (tranches 1 et 2)', () => {
  const s = creerStockage({ fetch: async () => { throw new Error(); }, localStorage: faireLocalStorage(), identifiant: 'eleve' });
  const ancienne = '{"version":1,"modifieLe":null,"nomApp":"Zog","serie":0,"competences":{},"historique":[],"sessions":[]}';
  assert.equal(s.importer(ancienne).creature, undefined);
});
```

- [ ] **Step 2: Lancer pour voir l'échec**

Run: `cd /opt/algebre && node --test test/adaptatif.test.js test/stockage.test.js 2>&1 | grep -E "^(not ok|# (pass|fail))"`
Expected: 2 `not ok` dans adaptatif (progression neuve, CONFIG), le test de stockage passe.

- [ ] **Step 3: Implémenter**

Dans `client/js/adaptatif.js`, à la fin de `CONFIG` :

```js
  // ── Tranche 3 ──
  // La part des compétences du catalogue à maîtriser pour chaque stade de la
  // créature (6 stades). Des parts plutôt que des nombres : le catalogue grandit.
  STADES_CREATURE: [0, 0.15, 0.4, 0.65, 0.85, 1],
```

et dans `creerProgression` :

```js
  return { version: 1, modifieLe: null, nomApp: null, serie: 0, competences: {}, historique: [], sessions: [], creature: { nom: null, stade: 0 } };
```

Mettre à jour l'en-tête de `creerProgression` (« creature : le nom donné par l'élève et le stade atteint, jamais en arrière »).

- [ ] **Step 4: Lancer pour voir le succès, suite, commit**

Run: `cd /opt/algebre && npm test 2>&1 | grep -E "^# (pass|fail)"`
Expected: `# fail 0`.

```bash
git add client/js/adaptatif.js test/adaptatif.test.js test/stockage.test.js
git commit -F- <<'MSG'
feat(adaptatif): les seuils de la créature et le champ creature

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

---

### Task 2: La créature, partie pure : compte, stade, mise à jour, prochain seuil

**Files:**
- Create: `client/js/creature.js`
- Test: `test/creature.test.js`

**Interfaces:**
- Consumes: `CONFIG.STADES_CREATURE`, `etatCompetence`, `creerProgression`, `enregistrerTentative` de `adaptatif.js` ; `LIBELLES_COMPETENCES`, `construireItem` de `gabarits.js`.
- Produces: `NOMS_STADES` (6 chaînes), `TOTAL_CATALOGUE` (nombre de compétences de `LIBELLES_COMPETENCES`), `nombreMaitrisees(progression)`, `stadeCalcule(nb, total)`, `mettreAJourStade(progression, total = TOTAL_CATALOGUE) → { stade, evolue }`, `prochainSeuil(progression, total = TOTAL_CATALOGUE) → nombre | null`.

- [ ] **Step 1: Écrire les tests qui échouent**

Créer `test/creature.test.js` :

```js
// test/creature.test.js — la créature : stades, mise à jour sans retour, dessin.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { construireItem, LIBELLES_COMPETENCES } from '../client/js/gabarits.js';
import { CONFIG, creerProgression, enregistrerTentative } from '../client/js/adaptatif.js';
import {
  NOMS_STADES, TOTAL_CATALOGUE, nombreMaitrisees, stadeCalcule, mettreAJourStade, prochainSeuil,
} from '../client/js/creature.js';

/** Maîtrise une compétence : dix réussites sur un gabarit qui la porte. */
function maitriser(progression, idGabarit, coefficients) {
  const item = construireItem(idGabarit, coefficients);
  for (let i = 0; i < 10; i++) enregistrerTentative(progression, item, { juste: true }, 500);
}

test('le catalogue compte sept compétences aujourd’hui', () => {
  assert.equal(TOTAL_CATALOGUE, Object.keys(LIBELLES_COMPETENCES).length);
  assert.equal(NOMS_STADES.length, CONFIG.STADES_CREATURE.length);
});

test('stadeCalcule : pour 7 compétences, les seuils tombent à 0, 2, 3, 5, 6, 7', () => {
  const attendu = { 0: 0, 1: 0, 2: 1, 3: 2, 4: 2, 5: 3, 6: 4, 7: 5 };
  for (const [nb, stade] of Object.entries(attendu)) assert.equal(stadeCalcule(Number(nb), 7), stade, `nb = ${nb}`);
});

test('stadeCalcule : pour 11 compétences, 0, 2, 5, 8, 10, 11', () => {
  const attendu = { 0: 0, 1: 0, 2: 1, 4: 1, 5: 2, 7: 2, 8: 3, 9: 3, 10: 4, 11: 5 };
  for (const [nb, stade] of Object.entries(attendu)) assert.equal(stadeCalcule(Number(nb), 11), stade, `nb = ${nb}`);
  assert.equal(stadeCalcule(0, 0), 0, 'catalogue vide');
});

test('nombreMaitrisees compte les compétences maîtrisées du catalogue', () => {
  const p = creerProgression();
  assert.equal(nombreMaitrisees(p), 0);
  maitriser(p, 'N1_DIST_DEV', { k: 2, a: 3, b: 4 }); // DIST et SIGNE
  assert.equal(nombreMaitrisees(p), 2);
});

test('mettreAJourStade monte une fois, puis ne bouge plus', () => {
  const p = creerProgression();
  assert.deepEqual(mettreAJourStade(p), { stade: 0, evolue: false });
  maitriser(p, 'N1_DIST_DEV', { k: 2, a: 3, b: 4 });
  assert.deepEqual(mettreAJourStade(p), { stade: 1, evolue: true });
  assert.deepEqual(mettreAJourStade(p), { stade: 1, evolue: false });
  assert.equal(p.creature.stade, 1);
});

test('jamais en arrière : une compétence perdue ne fait pas redescendre (Review Focus 2)', () => {
  const p = creerProgression();
  maitriser(p, 'N1_DIST_DEV', { k: 2, a: 3, b: 4 });
  mettreAJourStade(p);
  const item = construireItem('N1_DIST_DEV', { k: 2, a: 3, b: 4 });
  for (let i = 0; i < 5; i++) enregistrerTentative(p, item, { juste: false, code: 'SIGNE_MANGE' }, 500);
  assert.equal(nombreMaitrisees(p), 0);
  assert.deepEqual(mettreAJourStade(p), { stade: 1, evolue: false });
  assert.ok(prochainSeuil(p) >= 1);
});

test('jamais en arrière : un catalogue qui grandit ne fait pas redescendre (Review Focus 5)', () => {
  const p = creerProgression();
  maitriser(p, 'N1_DIST_DEV', { k: 2, a: 3, b: 4 });
  assert.equal(mettreAJourStade(p, 7).stade, 1);
  // Avec 11 compétences, 2 maîtrisées valent encore le stade 1 ; avec 20, le stade 0 : le stade reste.
  assert.deepEqual(mettreAJourStade(p, 20), { stade: 1, evolue: false });
  const q = creerProgression();
  q.creature = { nom: 'Zog', stade: 5 };
  assert.deepEqual(mettreAJourStade(q, 11), { stade: 5, evolue: false });
});

test('mettreAJourStade ajoute le champ creature s’il manque (Review Focus 1)', () => {
  const p = creerProgression();
  delete p.creature;
  assert.deepEqual(mettreAJourStade(p), { stade: 0, evolue: false });
  assert.deepEqual(p.creature, { nom: null, stade: 0 });
});

test('prochainSeuil : ce qu’il manque pour le stade suivant, null au dernier', () => {
  const p = creerProgression();
  assert.equal(prochainSeuil(p, 7), 2);
  maitriser(p, 'N1_DIST_DEV', { k: 2, a: 3, b: 4 });
  mettreAJourStade(p, 7);
  assert.equal(prochainSeuil(p, 7), 1); // stade 2 à 3 compétences
  p.creature.stade = 5;
  assert.equal(prochainSeuil(p, 7), null);
});
```

- [ ] **Step 2: Lancer pour voir l'échec**

Run: `cd /opt/algebre && node --test test/creature.test.js 2>&1 | grep -E "^(not ok|# (pass|fail))|Cannot find"`
Expected: `Cannot find module … creature.js`.

- [ ] **Step 3: Implémenter la partie pure**

Créer `client/js/creature.js` (le dessin vient en tâche 3, sous un séparateur) :

```js
// client/js/creature.js — le dragon : ses stades, et son dessin.
//
// Rôle : la récompense calme du jeu. Un dragon en SVG qui évolue par stades
// selon la part des compétences maîtrisées, nommé par l'élève, et qui
// n'évolue JAMAIS en arrière (brief §8). La partie pure (compter, calculer
// le stade, le mettre à jour, dire ce qu'il manque, dessiner en chaîne) est
// testée en Node ; une seule fonction touche le DOM.
//
// Pourquoi des parts du catalogue plutôt que des nombres fixes : le catalogue
// de compétences va grandir (7 aujourd'hui, 11 avec les niveaux 5, 6 et
// bonus). Le stade mémorisé dans la progression ne redescend pas quand la
// part baisse. À lire après adaptatif.js.

import { CONFIG, etatCompetence } from './adaptatif.js';
import { LIBELLES_COMPETENCES } from './gabarits.js';

/** Les noms des six stades, pour l'écran et le texte alternatif. */
export const NOMS_STADES = ['œuf', 'éclosion', 'petit dragon', 'jeune dragon', 'grand dragon', 'dragon accompli'];

/** Le nombre de compétences du catalogue aujourd'hui. */
export const TOTAL_CATALOGUE = Object.keys(LIBELLES_COMPETENCES).length;

/** Le nom par défaut, tant que l'élève n'en a pas donné. */
export const NOM_PAR_DEFAUT = 'ton dragon';

/** Le champ creature de la progression, créé s'il manque (progressions anciennes). */
function creatureDe(progression) {
  progression.creature ??= { nom: null, stade: 0 };
  return progression.creature;
}

/**
 * Compte les compétences du catalogue que l'élève maîtrise.
 * Reçoit : la progression. Renvoie : un entier.
 */
export function nombreMaitrisees(progression) {
  return Object.keys(LIBELLES_COMPETENCES).filter((code) => etatCompetence(progression, code).maitrisee).length;
}

/** Le nombre de compétences qu'exige le stade i, pour un catalogue de `total`. */
function seuilEnCompetences(i, total) {
  const part = CONFIG.STADES_CREATURE[i];
  return part >= 1 ? total : Math.ceil(total * part);
}

/**
 * Le stade qu'un nombre de compétences maîtrisées vaut.
 * Reçoit : nb (maîtrisées) et total (taille du catalogue).
 * Renvoie : le plus grand stade dont le seuil est atteint ; 0 si total vaut 0.
 */
export function stadeCalcule(nb, total) {
  if (total <= 0) return 0;
  let stade = 0;
  for (let i = 1; i < CONFIG.STADES_CREATURE.length; i++) {
    if (nb >= seuilEnCompetences(i, total)) stade = i;
  }
  return stade;
}

/**
 * Met à jour le stade mémorisé : le plus grand du calculé et du mémorisé.
 * Reçoit : la progression (mutée) et le total du catalogue.
 * Renvoie : { stade, evolue } — evolue vaut vrai si le stade vient de monter.
 */
export function mettreAJourStade(progression, total = TOTAL_CATALOGUE) {
  const creature = creatureDe(progression);
  const calcule = stadeCalcule(nombreMaitrisees(progression), total);
  const evolue = calcule > creature.stade;
  if (evolue) creature.stade = calcule;
  return { stade: creature.stade, evolue };
}

/**
 * Combien de compétences manquent pour le stade suivant le stade mémorisé.
 * Reçoit : la progression et le total. Renvoie : un entier ≥ 1, ou null au
 * dernier stade. Jamais 0 : si le seuil est déjà atteint, le stade monte
 * à la prochaine mise à jour, et d'ici là on dit « 1 ».
 */
export function prochainSeuil(progression, total = TOTAL_CATALOGUE) {
  const { stade } = creatureDe(progression);
  if (stade >= CONFIG.STADES_CREATURE.length - 1) return null;
  return Math.max(1, seuilEnCompetences(stade + 1, total) - nombreMaitrisees(progression));
}
```

- [ ] **Step 4: Lancer pour voir le succès, suite, commit**

Run: `cd /opt/algebre && node --test test/creature.test.js 2>&1 | grep -E "^(not ok|# (pass|fail))"` puis `npm test 2>&1 | grep -E "^# (pass|fail)"`
Expected: `# fail 0` les deux fois.

```bash
git add client/js/creature.js test/creature.test.js
git commit -F- <<'MSG'
feat(creature): les stades, par part du catalogue, jamais en arrière

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

---

### Task 3: Le dessin du dragon et ses styles

**Files:**
- Modify: `client/js/creature.js` (ajout du dessin et de `rendreCreature`)
- Modify: `client/style.css`
- Test: `test/creature.test.js`

**Interfaces:**
- Consumes: `NOMS_STADES`, `NOM_PAR_DEFAUT` (tâche 2).
- Produces: `dessinerDragon(stade, { nom = NOM_PAR_DEFAUT, respire = false } = {})` → chaîne SVG ; `rendreCreature(conteneur, stade, options)` → pose le SVG dans le conteneur (seule fonction DOM) ; `nomPropre(nom)` → le nom nettoyé ou le défaut.

- [ ] **Step 1: Écrire les tests qui échouent**

Ajouter à `test/creature.test.js` (compléter l'import avec `dessinerDragon, nomPropre, NOM_PAR_DEFAUT`) :

```js
// ── Le dessin ───────────────────────────────────────────────────────────────

const classes = (svg) => [...svg.matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1].split(' '));

test('dessinerDragon : un SVG accessible, avec le nom et le stade', () => {
  const svg = dessinerDragon(3, { nom: 'Zogzog' });
  assert.ok(svg.startsWith('<svg'));
  assert.ok(svg.includes('viewBox="0 0 120 120"'));
  assert.ok(svg.includes('role="img"'));
  assert.ok(svg.includes('aria-label="Zogzog, jeune dragon"'));
  assert.ok(svg.includes('class="creature"'));
  assert.ok(dessinerDragon(3, { nom: 'Zogzog', respire: true }).includes('class="creature respire"'));
});

test('dessinerDragon : chaque stade a ses éléments', () => {
  const c0 = classes(dessinerDragon(0));
  assert.ok(c0.includes('coquille') && !c0.includes('oeil'), 'œuf sans yeux');
  const c1 = classes(dessinerDragon(1));
  assert.ok(c1.includes('oeil') && c1.includes('coquille') && !c1.includes('aile'));
  const c2 = classes(dessinerDragon(2));
  assert.ok(c2.includes('oeil') && c2.includes('queue') && !c2.includes('aile') && !c2.includes('corne'));
  const c3 = classes(dessinerDragon(3));
  assert.ok(c3.includes('aile') && !c3.includes('corne'));
  const c4 = classes(dessinerDragon(4));
  assert.ok(c4.includes('corne') && c4.includes('pique') && !c4.includes('flamme'));
  const c5 = classes(dessinerDragon(5));
  assert.ok(c5.includes('flamme') && c5.includes('couronne') && c5.includes('lueur'));
});

test('dessinerDragon : stade hors bornes ramené, nom vide remplacé (Review Focus 4)', () => {
  assert.ok(dessinerDragon(-1).includes('aria-label="ton dragon, œuf"'));
  assert.ok(dessinerDragon(9).includes('aria-label="ton dragon, dragon accompli"'));
  assert.ok(dessinerDragon(2, { nom: '   ' }).includes(`aria-label="${NOM_PAR_DEFAUT}, petit dragon"`));
  assert.equal(nomPropre('  Zog  '), 'Zog');
  assert.equal(nomPropre(''), NOM_PAR_DEFAUT);
  assert.equal(nomPropre(null), NOM_PAR_DEFAUT);
  assert.equal(nomPropre('a'.repeat(40)).length, 24);
  assert.ok(!dessinerDragon(2, { nom: '<b>x</b>' }).includes('<b>'), 'le nom est échappé');
});
```

- [ ] **Step 2: Lancer pour voir l'échec**

Run: `cd /opt/algebre && node --test test/creature.test.js 2>&1 | grep -E "^(not ok|# (pass|fail))|does not provide"`
Expected: `does not provide an export named 'dessinerDragon'`.

- [ ] **Step 3: Implémenter le dessin**

À la fin de `client/js/creature.js` :

```js
// ── Le dessin ────────────────────────────────────────────────────────────────
// Tout est dessiné dans un carré de 120 : des ellipses, des cercles, des
// chemins courts. Les couleurs ne sont PAS dans le SVG : chaque forme porte
// une classe (corps, sombre, clair, feu…) et style.css lui donne sa couleur
// selon le thème. Le dragon grandit avec le stade et se dresse à partir du
// stade 4.

/**
 * Nettoie un nom : espaces retirés, 24 caractères au plus, le défaut si vide.
 * Reçoit : une chaîne ou null. Renvoie : une chaîne non vide.
 */
export function nomPropre(nom) {
  const propre = String(nom ?? '').trim().slice(0, 24);
  return propre || NOM_PAR_DEFAUT;
}

/** Échappe ce qui irait dans un attribut HTML. */
function echapper(texte) {
  return texte.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

/** Les deux yeux, avec leur reflet, centrés en (x, y), écartés de e. */
function yeux(x, y, e, r = 3.5) {
  const oeil = (cx) => `<circle class="oeil" cx="${cx}" cy="${y}" r="${r}"/><circle class="reflet" cx="${cx + 1}" cy="${y - 1}" r="${r / 3}"/>`;
  return oeil(x - e) + oeil(x + e);
}

/** Stade 0 : l'œuf tacheté. */
function oeuf() {
  return `<ellipse class="clair coquille" cx="60" cy="68" rx="24" ry="30"/>`
    + `<circle class="corps tache" cx="52" cy="58" r="4"/><circle class="corps tache" cx="68" cy="76" r="5"/><circle class="corps tache" cx="64" cy="52" r="2.5"/>`;
}

/** Stade 1 : la coquille fendue, la tête qui dépasse. */
function eclosion() {
  return `<path class="clair coquille" d="M36 72 Q36 40 60 38 Q84 40 84 72 Z"/>`
    + `<path class="clair coquille" d="M36 72 L44 62 L50 72 L58 60 L66 72 L74 62 L84 72 Z"/>`
    + `<circle class="corps" cx="60" cy="56" r="13"/>${yeux(60, 55, 5)}`
    + `<path class="sombre" d="M52 44 L56 38 L58 45 Z M68 44 L64 38 L62 45 Z"/>`;
}

/**
 * Stades 2 à 5 : le dragon, assis (2, 3) puis dressé (4, 5), de plus en
 * plus grand, avec les attributs du stade : ailes dès 3, cornes et piques
 * dès 4, flamme, couronne et lueur à 5.
 */
function dragon(stade) {
  const echelle = 0.7 + 0.1 * (stade - 2);
  const dresse = stade >= 4;
  const corps = dresse
    ? `<ellipse class="corps" cx="60" cy="74" rx="20" ry="24"/><ellipse class="clair" cx="60" cy="80" rx="12" ry="15"/>`
    : `<ellipse class="corps" cx="60" cy="76" rx="22" ry="18"/><ellipse class="clair" cx="60" cy="80" rx="14" ry="11"/>`;
  const tete = dresse ? 40 : 48;
  const ailes = stade >= 3
    ? `<path class="sombre aile" d="M46 62 Q22 40 26 72 Q36 66 46 70 Z"/><path class="sombre aile" d="M74 62 Q98 40 94 72 Q84 66 74 70 Z"/>`
    : '';
  const cornes = stade >= 4 ? `<path class="feu corne" d="M50 ${tete - 12} L46 ${tete - 24} L55 ${tete - 16} Z M70 ${tete - 12} L74 ${tete - 24} L65 ${tete - 16} Z"/>` : '';
  const piques = stade >= 4 ? `<path class="sombre pique" d="M50 54 L54 46 L58 54 Z M60 52 L64 44 L68 52 Z M70 54 L74 46 L78 54 Z"/>` : '';
  const flamme = stade >= 5
    ? `<path class="feu flamme" d="M82 ${tete + 2} Q96 ${tete - 4} 104 ${tete + 6} Q96 ${tete + 4} 92 ${tete + 10} Q98 ${tete + 12} 100 ${tete + 18} Q90 ${tete + 14} 84 ${tete + 10} Z"/>`
      + `<path class="feu-clair flamme" d="M86 ${tete + 4} Q94 ${tete + 2} 98 ${tete + 8} Q92 ${tete + 7} 88 ${tete + 10} Z"/>`
    : '';
  const couronne = stade >= 5 ? `<path class="feu-clair couronne" d="M50 ${tete - 18} L54 ${tete - 26} L60 ${tete - 18} L66 ${tete - 26} L70 ${tete - 18} Z"/>` : '';
  const lueur = stade >= 5 ? `<ellipse class="lueur" cx="60" cy="70" rx="46" ry="40"/>` : '';
  const pattes = dresse
    ? `<rect class="sombre" x="48" y="92" width="9" height="12" rx="4"/><rect class="sombre" x="63" y="92" width="9" height="12" rx="4"/>`
    : `<rect class="sombre" x="46" y="88" width="9" height="10" rx="4"/><rect class="sombre" x="65" y="88" width="9" height="10" rx="4"/>`;
  return `${lueur}<g transform="translate(60 72) scale(${echelle}) translate(-60 -72)">`
    + ailes
    + `<path class="corps queue" d="M40 70 Q28 78 26 92 Q34 90 40 82"/>`
    + corps + piques
    + `<circle class="corps" cx="60" cy="${tete}" r="16"/>`
    + cornes + couronne + yeux(60, tete - 2, 6)
    + `<path class="bouche" d="M54 ${tete + 8} Q60 ${tete + 12} 66 ${tete + 8}"/>`
    + pattes + flamme
    + `</g>`;
}

/**
 * Dessine le dragon à un stade.
 * Reçoit : le stade (ramené dans 0 à 5) et { nom, respire }.
 * Renvoie : une chaîne SVG, accessible (role="img", aria-label « nom, stade »).
 */
export function dessinerDragon(stade, { nom = NOM_PAR_DEFAUT, respire = false } = {}) {
  const s = Math.max(0, Math.min(NOMS_STADES.length - 1, Math.trunc(Number(stade) || 0)));
  const contenu = s === 0 ? oeuf() : s === 1 ? eclosion() : dragon(s);
  const classe = respire ? 'creature respire' : 'creature';
  return `<svg class="${classe}" viewBox="0 0 120 120" role="img" aria-label="${echapper(nomPropre(nom))}, ${NOMS_STADES[s]}">${contenu}</svg>`;
}

/**
 * Pose le dragon dans un conteneur (la seule fonction DOM du module).
 * Reçoit : l'élément, le stade, les options de dessinerDragon.
 * Renvoie : l'élément SVG créé.
 */
export function rendreCreature(conteneur, stade, options = {}) {
  conteneur.innerHTML = dessinerDragon(stade, options);
  return conteneur.firstElementChild;
}
```

- [ ] **Step 4: Les styles**

Dans `client/style.css` : ajouter aux variables du thème clair (`:root`) :

```css
  --creature: #3aa36b;
  --creature-sombre: #2b7a50;
  --creature-clair: #a8e6c1;
  --feu: #f59e0b;
  --feu-clair: #fde68a;
```

et au thème sombre (`@media (prefers-color-scheme: dark)`) :

```css
    --creature: #4cc07f;
    --creature-sombre: #2e8a5a;
    --creature-clair: #7fd9a6;
    --feu: #fbbf24;
    --feu-clair: #fef3c7;
```

puis, après le bloc « Chasse l'erreur » :

```css
/* La créature */
.creature { display: block; width: 100%; height: 100%; overflow: visible; transform-origin: 50% 75%; }
.creature .corps { fill: var(--creature); }
.creature .sombre { fill: var(--creature-sombre); }
.creature .clair { fill: var(--creature-clair); stroke: var(--creature-sombre); stroke-width: 2; }
.creature .tache { stroke: none; }
.creature .feu { fill: var(--feu); }
.creature .feu-clair { fill: var(--feu-clair); }
.creature .oeil { fill: #1f2328; }
.creature .reflet { fill: #ffffff; }
.creature .bouche { fill: none; stroke: var(--creature-sombre); stroke-width: 2; stroke-linecap: round; }
.creature .queue { stroke: var(--creature-sombre); stroke-width: 2; }
.creature .lueur { fill: var(--feu-clair); opacity: 0.45; }
.creature.respire { animation: respiration 3s ease-in-out infinite; }
.creature.evolue { animation: evolution 2.2s ease-out; }
@keyframes respiration { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.03); } }
@keyframes evolution {
  0% { transform: scale(0.8); filter: brightness(1); }
  25% { transform: scale(1.12) rotate(-3deg); filter: brightness(1.5) drop-shadow(0 0 14px var(--feu)); }
  55% { transform: scale(0.96) rotate(2deg); filter: brightness(1.25) drop-shadow(0 0 10px var(--feu)); }
  100% { transform: scale(1); filter: brightness(1); }
}
@media (prefers-reduced-motion: reduce) { .creature.respire, .creature.evolue { animation: none; } }
```

- [ ] **Step 5: Lancer pour voir le succès, suite, commit**

Run: `cd /opt/algebre && node --test test/creature.test.js 2>&1 | grep -E "^(not ok|# (pass|fail))"` puis `npm test 2>&1 | grep -E "^# (pass|fail)"`
Expected: `# fail 0` les deux fois.

```bash
git add client/js/creature.js client/style.css test/creature.test.js
git commit -F- <<'MSG'
feat(creature): le dessin du dragon en six stades, accessible, aux couleurs du thème

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

---

### Task 4: L'intégration à la page

**Files:**
- Modify: `client/index.html`, `client/style.css`, `client/js/interface.js`

**Interfaces:**
- Consumes: `mettreAJourStade`, `prochainSeuil`, `NOMS_STADES`, `nomPropre`, `rendreCreature` (tâches 2, 3).
- Produces: la page complète. Pas de test unitaire du DOM ; vérification en tâche 5.

- [ ] **Step 1: La page**

Dans `client/index.html` :

1. Dans `<header class="entete">`, avant `<h1 id="nom-app">` :

```html
    <div id="creature-entete" class="creature-entete"></div>
```

2. Dans `<section id="ecran-carte">`, entre `<h2>Carte de progression</h2>` et `<div id="carte">` :

```html
      <section class="carte-creature" aria-labelledby="carte-creature-nom">
        <div id="carte-creature-dessin" class="creature-grande"></div>
        <h3 id="carte-creature-nom"></h3>
        <p id="carte-creature-stade" class="stade"></p>
        <p id="carte-creature-suite"></p>
      </section>
```

3. Dans les réglages, après `</label>` du sélecteur de mode :

```html
      <label>Nom du dragon
        <input id="reglage-nom-creature" maxlength="24">
      </label>
      <button type="button" id="reglage-enregistrer-nom-creature">Enregistrer le nom du dragon</button>
```

4. Après `</dialog>` du dialogue du nom :

```html
  <dialog id="dialogue-nom-creature">
    <form method="dialog">
      <h2>Comment s’appelle ton dragon ?</h2>
      <div id="dialogue-nom-creature-dessin" class="creature-grande"></div>
      <p>Il grandit avec ce que tu maîtrises. Tu pourras le renommer dans les réglages.</p>
      <input id="dialogue-nom-creature-champ" maxlength="24" required autofocus>
      <button type="submit" class="principal">C’est lui</button>
    </form>
  </dialog>

  <dialog id="dialogue-evolution" aria-labelledby="evolution-texte">
    <form method="dialog" class="evolution">
      <div id="evolution-dessin" class="creature-grande"></div>
      <h2 id="evolution-texte"></h2>
      <button type="submit" class="principal">Continuer</button>
    </form>
  </dialog>
```

Dans `client/style.css` : remplacer `grid-template-columns: 1fr auto;` de `.entete` par `grid-template-columns: auto 1fr auto;`, et ajouter après le bloc de l'en-tête :

```css
.creature-entete { width: 44px; height: 44px; }
.creature-grande { width: 200px; height: 200px; max-width: 100%; margin: 0 auto; }
.carte-creature { text-align: center; border: 1px solid var(--bord); border-radius: var(--rayon); padding: 16px; margin-bottom: 16px; background: var(--fond-carte); }
.carte-creature h3 { margin: 8px 0 0; font-size: 1.15rem; }
.carte-creature .stade { margin: 0; color: var(--texte-doux); }
.carte-creature p { margin: 4px 0 0; }
.evolution { text-align: center; }
.evolution h2 { text-wrap: balance; }
```

- [ ] **Step 2: L'interface**

Dans `client/js/interface.js` :

1. Import, après celui de `chasse.js` :

```js
import { mettreAJourStade, prochainSeuil, NOMS_STADES, nomPropre, rendreCreature } from './creature.js';
```

2. `rendreEntete` : ajouter à la fin :

```js
  // Le dragon de l'en-tête : petit, sans respiration, le nom en infobulle.
  const { stade, nom } = etat.progression.creature ?? { stade: 0, nom: null };
  rendreCreature($('creature-entete'), stade, { nom: nomPropre(nom) });
  $('creature-entete').title = nomPropre(nom);
```

3. Une fonction après `rendreEntete` :

```js
/** La carte de la créature, en haut de l'écran Carte : dragon qui respire, nom, stade, ce qu'il manque. */
function rendreCarteCreature() {
  const { stade, nom } = etat.progression.creature;
  rendreCreature($('carte-creature-dessin'), stade, { nom: nomPropre(nom), respire: true });
  $('carte-creature-nom').textContent = nomPropre(nom);
  $('carte-creature-stade').textContent = NOMS_STADES[stade];
  const manque = prochainSeuil(etat.progression);
  $('carte-creature-suite').textContent = manque === null
    ? 'Stade final atteint.'
    : `Encore ${manque} compétence${manque > 1 ? 's' : ''} avant le stade suivant.`;
}
```

et dans `rendreCarte`, en première ligne : `rendreCarteCreature();`.

4. Le moment d'évolution, après `afficherBilan` :

```js
/**
 * Le moment d'évolution : le dragon en grand, l'animation, une phrase, un
 * bouton. Pas de minuterie : il reste tant qu'on ne touche pas, pour le
 * montrer. À la fermeture, l'en-tête est redessiné et le focus revient au
 * bouton qui fait avancer (Suivant, ou Encore une série).
 */
function montrerEvolution(stade) {
  const dialogue = $('dialogue-evolution');
  const nom = nomPropre(etat.progression.creature.nom);
  const dessin = rendreCreature($('evolution-dessin'), stade, { nom });
  dessin.classList.add('evolue');
  $('evolution-texte').textContent = `${nom} devient ${NOMS_STADES[stade]} !`;
  dialogue.addEventListener('close', () => {
    rendreEntete();
    ($('suivant').hidden ? $('encore') : $('suivant')).focus();
  }, { once: true });
  dialogue.showModal();
}
```

5. Dans `valider`, remplacer la ligne `enregistrerTentative(...)` et la suite jusqu'à `rendreEntete();` par :

```js
  enregistrerTentative(etat.progression, etat.item, diagnostic, temps);
  const evolution = mettreAJourStade(etat.progression); // le stade est dans la progression avant la sauvegarde
  etat.session.push({ competences: etat.item.competences, juste: diagnostic.juste });
  etat.saisie.apresVerdict?.(diagnostic); // la chasse annote ses propositions
  afficherRetour(diagnostic, true);
  rendreEntete();
  if (evolution.evolue) montrerEvolution(evolution.stade);
```

6. Le nom, après `enregistrerNom` :

```js
/** Enregistre le nom du dragon (nettoyé, jamais vide) et redessine. */
async function enregistrerNomCreature(nom) {
  etat.progression.creature.nom = nomPropre(nom);
  rendreEntete();
  await sauvegarder();
}

/** Demande le nom du dragon, une fois, avec le dragon dessiné au stade atteint. */
function demanderNomCreature() {
  const dialogue = $('dialogue-nom-creature');
  rendreCreature($('dialogue-nom-creature-dessin'), etat.progression.creature.stade, { respire: true });
  dialogue.addEventListener('close', () => enregistrerNomCreature($('dialogue-nom-creature-champ').value), { once: true });
  dialogue.showModal();
}
```

7. Dans `montrerEcran`, dans le bloc `reglages` : `$('reglage-nom-creature').value = etat.progression.creature.nom ?? '';`. Dans `brancherReglages` : `$('reglage-enregistrer-nom-creature').addEventListener('click', () => enregistrerNomCreature($('reglage-nom-creature').value));`.

8. Dans `demarrer` : juste avant `rendreEntete();` (après le mode forcé) : `mettreAJourStade(etat.progression); // en silence : pas de cérémonie au chargement`. Et remplacer le bloc `if (!etat.progression.nomApp) { … }` par :

```js
  // Les dialogues du premier lancement, enchaînés : le nom de l'application,
  // puis celui du dragon, chacun seulement s'il manque.
  const sansNomCreature = !etat.progression.creature.nom;
  if (!etat.progression.nomApp) {
    const dialogue = $('dialogue-nom');
    dialogue.addEventListener('close', async () => {
      await enregistrerNom($('dialogue-nom-champ').value || etat.nomAppProvisoire);
      if (sansNomCreature) demanderNomCreature();
    }, { once: true });
    dialogue.showModal();
  } else if (sansNomCreature) {
    demanderNomCreature();
  }
```

9. Partout où la progression est remplacée d'un coup, normaliser le champ `creature` avant de redessiner (Review Focus 1) : dans `sauvegarder`, après `etat.progression = e.progressionServeur;`, et dans l'import des réglages, après `etat.progression = importee;`, ajouter `mettreAJourStade(etat.progression);`.

Mettre à jour l'en-tête du fichier (« … et le dragon : en-tête, Carte, moment d'évolution, nom »).

- [ ] **Step 3: Charger la page sans erreur**

Serveur de test : depuis le scratchpad, `DATA=$PWD/algebre-data node lancer.mjs` en arrière-plan (port 3456, compte `test` / `test1234`). Puis :

```bash
curl -s -c /tmp/c.txt -H 'Content-Type: application/json' -d '{"identifiant":"test","motDePasse":"test1234"}' http://127.0.0.1:3456/api/connexion
curl -s -b /tmp/c.txt http://127.0.0.1:3456/ | grep -c 'creature-entete\|dialogue-evolution\|reglage-nom-creature'
cd /opt/algebre && node --check client/js/interface.js && npm test 2>&1 | grep -E "^# (pass|fail)"
```

Expected: `{"identifiant":"test",...}`, `3`, puis `# fail 0`.

- [ ] **Step 4: Commit**

```bash
git add client/index.html client/style.css client/js/interface.js
git commit -F- <<'MSG'
feat(interface): le dragon dans l'en-tête et sur la Carte, son nom, le moment d'évolution

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

---

### Task 5: Vérification à l'écran et documentation

**Files:**
- Create (scratchpad, hors dépôt) : `verif-t3.mjs`
- Modify: `README.md`

**Interfaces:**
- Consumes: la page complète (tâche 4), Playwright et Chromium du scratchpad.

- [ ] **Step 1: Le script de vérification**

Dans le scratchpad, `verif-t3.mjs`. Il se connecte, pousse une progression choisie, et capture. Pour le moment d'évolution, il pousse DIST maîtrisée et SIGNE à neuf réussites, force les trous, lit l'énoncé `k(ax + b)` et répond juste : la dixième réussite de SIGNE fait passer au stade 1.

```js
// verif-t3.mjs — captures du dragon : en-tête, Carte, nom, évolution ; 390 px, clair et sombre.
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';

const BASE = 'http://127.0.0.1:3456';
const erreurs = [];
const date = new Date().toISOString();
const tentative = (juste) => ({ juste, code: null, temps: 1000, mode: 'trous', date });
const fenetre = (n, juste = true) => ({ tentatives: Array.from({ length: n }, () => tentative(juste)) });

/** Une progression avec un nom, des compétences maîtrisées et un stade mémorisé. */
function progression({ maitrisees = [], stade = 0, nom = 'Zogzog', signeNeuf = false }) {
  const competences = {};
  for (const c of maitrisees) competences[c] = fenetre(10);
  if (signeNeuf) competences.SIGNE = fenetre(9);
  return { version: 1, modifieLe: null, nomApp: 'Vérif', serie: 0, competences, historique: [], sessions: [], niveauxOuverts: [1], creature: { nom, stade } };
}

async function pousser(page, p) {
  await page.evaluate(async (p) => {
    const actuelle = await (await fetch('/api/progression')).json();
    p.modifieLe = new Date().toISOString();
    const r = await fetch('/api/progression', { method: 'PUT', headers: { 'Content-Type': 'application/json', 'X-Progression-Base': actuelle?.modifieLe ?? '' }, body: JSON.stringify(p) });
    if (!r.ok) throw new Error(`PUT ${r.status}`);
    localStorage.removeItem('algebre.progression.test');
    localStorage.setItem('algebre.modeForce', 'trous');
  }, p);
  await page.reload();
}

async function capturer(page, nom) {
  const largeur = await page.evaluate(() => document.documentElement.scrollWidth);
  if (largeur > 390) erreurs.push(`${nom} : défilement horizontal (${largeur}px)`);
  await page.screenshot({ path: `${nom}.png`, fullPage: true });
}

/** Répond juste à un item de niveau 1 « k(ax + b) » affiché en trous. */
async function repondreJuste(page) {
  const texte = (await page.textContent('#enonce')).replace(/\s/g, '');
  const m = texte.match(/^(−?\d*)\((−?\d*)x([+−])(\d+)\)$/);
  if (!m) throw new Error(`énoncé non reconnu : ${texte}`);
  const entier = (t) => (t === '' ? 1 : t === '−' ? -1 : Number(t.replace('−', '-')));
  const k = entier(m[1]); const a = entier(m[2]); const b = (m[3] === '−' ? -1 : 1) * Number(m[4]);
  const champs = await page.$$('#saisie input');
  await champs[0].fill(String(k * a));
  await champs[1].fill(String(k * b));
  await page.click('#valider');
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

  // Le dialogue du nom : progression sans nom de dragon.
  await pousser(page, progression({ nom: null }));
  await page.waitForSelector('#dialogue-nom-creature[open]');
  await capturer(page, `t3-nom-${theme}`);
  await page.fill('#dialogue-nom-creature-champ', 'Zogzog');
  await page.click('#dialogue-nom-creature button');

  // L'en-tête aux stades 0, 2 et 5, et la Carte au stade 2.
  for (const stade of [0, 2, 5]) {
    await pousser(page, progression({ stade }));
    await capturer(page, `t3-entete-${stade}-${theme}`);
    if (stade === 2) {
      await page.click('button[data-ecran="carte"]');
      await capturer(page, `t3-carte-${theme}`);
    }
  }

  // Le moment d'évolution : DIST maîtrisée, SIGNE à 9 ; une réponse juste fait passer au stade 1.
  await pousser(page, progression({ maitrisees: ['DIST'], signeNeuf: true, stade: 0 }));
  await repondreJuste(page);
  await page.waitForSelector('#dialogue-evolution[open]', { timeout: 5000 });
  await capturer(page, `t3-evolution-${theme}`);
  await page.keyboard.press('Enter');
  await page.waitForSelector('#dialogue-evolution', { state: 'hidden' }); // un dialogue fermé est invisible
  const actif = await page.evaluate(() => document.activeElement?.id);
  if (actif !== 'suivant') erreurs.push(`${theme} : après l'évolution, le focus est sur « ${actif} », pas sur Suivant`);
  await contexte.close();
}
await navigateur.close();
writeFileSync('t3-erreurs.txt', erreurs.join('\n'));
console.log(erreurs.length === 0 ? 'aucune erreur' : erreurs.join('\n'));
```

- [ ] **Step 2: Lancer et regarder**

Run : serveur de test lancé (tâche 4), puis dans le scratchpad `node verif-t3.mjs`.
Expected: `aucune erreur` ; douze captures. **Regarder chaque capture** (outil Read) : le dragon lisible en 44 px dans l'en-tête sans casser la grille, la Carte avec le dragon en grand, le nom, le stade et la phrase ; le dialogue du nom avec l'œuf ; le moment d'évolution avec le texte et le bouton ; clair et sombre. Tout défaut se corrige, se re-capture, et se note dans le registre comme ruling.

- [ ] **Step 3: README**

Chemin de lecture : après la ligne des modes de saisie, `client/js/creature.js — le dragon : ses stades et son dessin`, et renuméroter. Dans la section d'utilisation : « Le dragon évolue avec les compétences maîtrisées et ne régresse jamais ; son nom se change dans les réglages. »

- [ ] **Step 4: Commit**

```bash
cd /opt/algebre && npm test 2>&1 | grep -E "^# (pass|fail)"
git add README.md
git commit -F- <<'MSG'
docs: tranche 3 vérifiée à l'écran, README à jour

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

Expected: `# fail 0` avant le commit.

---

## Auto-relecture du plan (faite le 11/10)

1. **Couverture de la conception** : §1 modules → tâches 2 à 4 ; §2 stades et donnée → 1 et 2 ; §3 dessin → 3 ; §4 intégration → 4 ; §5 tests → chaque tâche, visuel → 5. Aucun écart connu à la conception.
2. **Placeholders** : aucun.
3. **Cohérence des noms** : `NOMS_STADES`, `TOTAL_CATALOGUE`, `NOM_PAR_DEFAUT`, `nombreMaitrisees`, `stadeCalcule(nb, total)`, `mettreAJourStade(progression, total) → { stade, evolue }`, `prochainSeuil(progression, total)`, `nomPropre`, `dessinerDragon(stade, { nom, respire })`, `rendreCreature(conteneur, stade, options)`, `CONFIG.STADES_CREATURE`, `progression.creature = { nom, stade }` ; ids de la page `creature-entete`, `carte-creature-*`, `dialogue-nom-creature*`, `dialogue-evolution`, `evolution-*`, `reglage-nom-creature`, `reglage-enregistrer-nom-creature` : identiques entre les tâches.
4. **Review Focus** : 1 → tâches 1 (import), 2 (champ ajouté), 4 (normalisation après remplacement) ; 2 → tâche 2 ; 3 → tâche 5 (focus après fermeture, vérifié par le script) ; 4 → tâche 3 ; 5 → tâche 2.
