# Tranche 5 — mode défi : plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Le mode défi, thème monstre : sur un niveau entièrement maîtrisé, un monstre avance vers le dragon toutes les N secondes sans réponse, recule à chaque bonne réponse, s'endort sur une erreur ; à son arrivée, le nombre de bonnes réponses devient un record personnel par niveau.

**Architecture:** Un module `defi.js` en trois parties : les règles pures (position, gel, fin, accélération, record), la scène SVG (monstre et dragon, états par classes CSS), et le cycle d'écran (`lancerDefi`) qui réutilise l'engin, le juge et les composants de saisie. Ce qui sert aux deux écrans (consignes, rendu de saisie, retour) sort de `interface.js` vers `saisie.js`. La progression gagne `defis` (records, parties), version inchangée.

**Tech Stack:** Node 20, modules ES, `node:test`. Côté client : HTML, CSS, SVG, JavaScript purs.

**Spec:** `docs/superpowers/specs/2026-10-13-tranche-5-mode-defi-design.md`, qui s'appuie sur `docs/superpowers/specs/2026-10-09-exerciseur-algebre-design.md` et le brief `docs/brief-exerciseur-algebre.md` (§7, §8, §11).

## Global Constraints

- **Commentaires exhaustifs, en français, pour un débutant** (brief, règle 1) : en-tête de fichier, en-tête de chaque fonction (ce qu'elle fait, pourquoi, ce qu'elle reçoit, ce qu'elle renvoie), toute ligne non triviale commentée. Le code des tâches montre le minimum ; l'implémenteur **ajoute les commentaires** à ce niveau avant de committer.
- **Noms en français.**
- **Aucune dépendance côté client**, aucune dépendance serveur nouvelle, **aucune IA, aucune télémétrie, aucune horloge visible** : dans le défi, la position du monstre est le seul temps montré (brief §8) ; aucun chiffre de secondes, aucune barre.
- **Modules ES ; couches** : `… ← creature ← saisie ← defi ← interface` ; `saisie.js` importe trous, tuiles, chasse, moteur, adaptatif (CONFIG) ; `defi.js` importe creature, saisie, adaptatif, erreurs ; `interface.js` importe les deux.
- **Un seul juge** : `diagnostiquer`, appelé par le cycle du défi comme par le mode calme ; aucun jugement dans `defi.js`.
- **Jamais de perte** : arrêter compte comme une partie finie ; le record ne baisse jamais ; le dragon ne subit rien ; le défi ne touche ni les fenêtres de maîtrise, ni `historique`, ni `serie`, ni le stade.
- **Progression** : `version` reste 1 ; un seul champ nouveau, `defis` ; une progression des tranches 1 à 4 joue telle quelle (`defisDe` répare).
- **Le temps réel n'entre jamais dans la partie pure** : `avancer` est appelé par un minuteur de l'écran ; les tests n'attendent jamais.
- **Mobile d'abord** : gouttière 16 px, pas de défilement horizontal, 390 px vérifié, thèmes clair et sombre, `inputmode="numeric"`, signe `−` typographique.
- **Tests** : `npm test` ; graine fixe.
- **Commits** : un par tâche au moins, message en français, `git commit -F <fichier>` quand il contient des accents graves, terminé par `Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>`.

## Review Focus

1. **Le minuteur après un changement d'écran ou d'onglet** : quitter l'écran défi, cacher l'onglet, puis revenir : le monstre n'a pas bougé pendant l'absence, et un seul minuteur tourne (pas deux après deux retours). Test des règles dans la tâche 2 (`avancer` sur un défi suspendu ne fait rien) ; écran dans la tâche 5.
2. **Une bonne réponse pendant que l'item suivant arrive** (double toucher sur Valider, ou Entrée répétée) : une seule bonne réponse comptée, un seul recul. Garde `if (valide) return` dans le cycle, tâche 4 ; écran dans la tâche 5.
3. **Le monstre arrive pendant le gel ou pendant le panneau de fin** : impossible par construction (`avancer` refuse un défi gelé ou fini) ; après la fin, aucun minuteur ne doit rester armé. Tests dans la tâche 2 ; vérification dans la tâche 5 (aucune erreur console après la fin).
4. **Un niveau maîtrisé puis dégradé** : le bouton « Défi » disparaît de la Carte (le brief réserve le défi à un niveau maîtrisé), mais le record reste affiché sur la Carte… nulle part ailleurs ; une partie en cours continue jusqu'à sa fin. Tâche 4 (le bouton suit la maîtrise, le record est lu dans `defis`).
5. **Une progression importée avec un `defis` abîmé** (`records: "12"`, `parties: null`) : `defisDe` répare, la Carte et le défi fonctionnent, et le record se recalcule depuis les parties valides. Tests dans la tâche 2.

## Structure des fichiers

| Fichier | Responsabilité |
|---|---|
| `client/js/adaptatif.js` (modifié) | `CONFIG.DEFI_*` ; `choisirItem` avec `{ niveaux, historique }` |
| `client/js/saisie.js` (créé) | `consignePour`, `messageVidePour`, `rendreSaisie`, `rendreRetour` : ce que le mode calme et le défi partagent |
| `client/js/creature.js` (modifié) | `corpsDragon(stade)` exporté (le contenu SVG sans l'enveloppe), utilisé par `dessinerDragon` et par la scène |
| `client/js/defi.js` (créé) | règles pures, `defisDe`, `estRecord`, `enregistrerDefi` ; `dessinerMonstre`, `dessinerScene`, `rendreScene`, `mettreAJourScene` ; `lancerDefi` |
| `client/js/interface.js` (modifié) | utilise `saisie.js` ; bouton « Défi » sur la Carte ; écran défi ; suspension ; enregistrement |
| `client/index.html` (modifié) | `#ecran-defi` |
| `client/style.css` (modifié) | `--monstre*`, scène, monstre, états, panneau de fin, bouton « Défi » |
| `README.md` (modifié) | chemin de lecture, le défi |
| tests | `defi.test.js`, `saisie.test.js` (créés) ; `adaptatif.test.js`, `creature.test.js` (modifiés) |

---

### Task 1: CONFIG et l'engin restreint à un niveau

**Files:**
- Modify: `client/js/adaptatif.js` (`CONFIG`, `choisirItem`)
- Test: `test/adaptatif.test.js`

**Interfaces:**
- Produces: `CONFIG.DEFI_DISTANCE = 6`, `DEFI_SECONDES_PAR_PAS = 8`, `DEFI_ACCELERATION = 0.93`, `DEFI_PLANCHER_SECONDES = 3`, `DEFI_PARTIES_MAX = 50` ; `choisirItem(progression, hasard, { modeForce, maintenant, niveaux, historique })` : `niveaux` (tableau de numéros, ou null) restreint aux niveaux ouverts qui y figurent ; `historique` (tableau de `{ gabarit, coefficients }`) remplace `progression.historique` pour l'espacement.

- [ ] **Step 1: Écrire les tests qui échouent**

À la fin de `test/adaptatif.test.js` :

```js
// ── Tranche 5 : le défi ─────────────────────────────────────────────────────

test('CONFIG : les réglages du défi sont là et cohérents', () => {
  assert.equal(CONFIG.DEFI_DISTANCE, 6);
  assert.ok(CONFIG.DEFI_SECONDES_PAR_PAS > CONFIG.DEFI_PLANCHER_SECONDES);
  assert.ok(CONFIG.DEFI_ACCELERATION > 0 && CONFIG.DEFI_ACCELERATION < 1);
  assert.ok(CONFIG.DEFI_PARTIES_MAX >= 10);
});

test('choisirItem : niveaux restreint le tirage, historique propre règle l’espacement', () => {
  const p = creerProgression();
  for (const code of ['DIST', 'SIGNE', 'DOUBLE', 'FACT_COMMUN']) maitriserCode(p, code);
  assert.deepEqual(niveauxDebloques(p), [1, 2, 3, 4]);
  const h = creerHasard(50);
  const joues = [];
  for (let i = 0; i < 100; i++) {
    const item = choisirItem(p, h, { niveaux: [3], historique: joues });
    assert.equal(item.niveau, 3, `niveau ${item.niveau} tiré`);
    // L'espacement des coefficients se lit dans l'historique fourni, pas dans
    // celui de la progression (vide) : jamais le même item dans les 20 derniers.
    const recents = joues.slice(-CONFIG.ESPACEMENT_COEFFICIENTS);
    assert.ok(!recents.some((t) => t.gabarit === item.gabarit && JSON.stringify(t.coefficients) === JSON.stringify(item.coefficients)), 'item répété trop tôt');
    joues.push({ gabarit: item.gabarit, coefficients: item.coefficients });
  }
  assert.equal(p.historique.length, 0, 'la progression n’est pas touchée');
  // Un niveau demandé mais fermé : on retombe sur les niveaux ouverts demandés… ou tous si aucun.
  const item7 = choisirItem(p, h, { niveaux: [7] });
  assert.ok([1, 2, 3, 4].includes(item7.niveau));
});
```

- [ ] **Step 2: Lancer pour voir l'échec**

Run: `cd /opt/algebre && node --test test/adaptatif.test.js 2>&1 | grep -E "^(not ok|# (pass|fail))"`
Expected: 2 `not ok` (DEFI_DISTANCE undefined ; items hors niveau 3).

- [ ] **Step 3: Implémenter**

Dans `CONFIG`, après `STADES_CREATURE` :

```js
  // ── Tranche 5 : le défi ──
  DEFI_DISTANCE: 6,              // pas entre le monstre et le dragon au départ
  DEFI_SECONDES_PAR_PAS: 8,      // secondes sans réponse avant un pas, au début
  DEFI_ACCELERATION: 0.93,       // facteur appliqué au délai à chaque bonne réponse
  DEFI_PLANCHER_SECONDES: 3,     // le délai ne descend jamais sous ce plancher
  DEFI_PARTIES_MAX: 50,          // parties gardées dans progression.defis.parties
```

Dans `choisirItem` : l'en-tête documente `niveaux` et `historique` ; puis

```js
  const { modeForce = null, maintenant = Date.now(), niveaux = null, historique = progression.historique } = options;
  const ouverts = niveauxDebloques(progression);
  // Le défi restreint à un niveau : on ne garde que les niveaux ouverts demandés ;
  // si aucun ne l'est, on retombe sur tous les niveaux ouverts plutôt que de planter.
  const demandes = niveaux ? ouverts.filter((n) => niveaux.includes(n)) : ouverts;
  const niveauxJoues = demandes.length > 0 ? demandes : ouverts;
```

et remplacer les trois usages : `niveaux.includes(...)` → `niveauxJoues.includes(...)` (compétences, `jouable`, candidats), `progression.historique.slice(...)` → `historique.slice(...)` (deux endroits : gabarits récents, coefficients récents).

- [ ] **Step 4: Lancer pour voir le succès, suite, commit**

Run: `cd /opt/algebre && npm test 2>&1 | grep -E "^# (pass|fail)"`
Expected: `# fail 0`.

```bash
git add client/js/adaptatif.js test/adaptatif.test.js
git commit -F- <<'MSG'
feat(engin): réglages du défi, tirage restreint à un niveau avec son propre historique

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

---

### Task 2: Les règles pures du défi

**Files:**
- Create: `client/js/defi.js` (partie pure)
- Test: `test/defi.test.js`

**Interfaces:**
- Consumes: `CONFIG` (tâche 1).
- Produces: `creerDefi(niveau)` → `{ niveau, position: 0, justes: 0, items: 0, gele: false, fini: false, joues: [] }` ; `avancer(defi)`, `reussir(defi)`, `rater(defi)`, `reprendre(defi)`, `arreter(defi)` (mutations en place, renvoient le défi) ; `secondesParPas(defi)` ; `defisDe(progression)` → `{ records, parties }` réparé et posé sur `progression.defis` ; `estRecord(progression, defi)` ; `enregistrerDefi(progression, defi, duree, date)`.

- [ ] **Step 1: Écrire les tests qui échouent**

Créer `test/defi.test.js` :

```js
// test/defi.test.js — les règles du défi, le record, la scène.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG, creerProgression } from '../client/js/adaptatif.js';
import {
  creerDefi, avancer, reussir, rater, reprendre, arreter, secondesParPas, defisDe, estRecord, enregistrerDefi,
} from '../client/js/defi.js';

test('creerDefi : au départ, le monstre est à la distance, rien n’est compté', () => {
  const d = creerDefi(4);
  assert.deepEqual(d, { niveau: 4, position: 0, justes: 0, items: 0, gele: false, fini: false, joues: [] });
});

test('avancer : un pas à la fois, fini exactement à la distance, jamais au-delà', () => {
  const d = creerDefi(4);
  for (let i = 1; i < CONFIG.DEFI_DISTANCE; i++) {
    avancer(d);
    assert.equal(d.position, i);
    assert.equal(d.fini, false);
  }
  avancer(d);
  assert.equal(d.position, CONFIG.DEFI_DISTANCE);
  assert.equal(d.fini, true);
  avancer(d);
  assert.equal(d.position, CONFIG.DEFI_DISTANCE, 'un défi fini ne bouge plus');
});

test('reussir : recule d’un pas, jamais sous zéro, compte la bonne réponse', () => {
  const d = creerDefi(4);
  reussir(d);
  assert.equal(d.position, 0);
  assert.deepEqual([d.justes, d.items], [1, 1]);
  avancer(d); avancer(d);
  reussir(d);
  assert.equal(d.position, 1);
  assert.equal(d.justes, 2);
});

test('rater gèle sans bouger ni compter de bonne réponse ; avancer ne fait rien gelé ; reprendre dégèle', () => {
  const d = creerDefi(4);
  avancer(d);
  rater(d);
  assert.deepEqual([d.position, d.justes, d.items, d.gele], [1, 0, 1, true]);
  avancer(d);
  assert.equal(d.position, 1, 'le temps est arrêté');
  reprendre(d);
  assert.equal(d.gele, false);
  avancer(d);
  assert.equal(d.position, 2);
});

test('arreter : le défi est fini, le score reste', () => {
  const d = creerDefi(4);
  reussir(d); reussir(d);
  arreter(d);
  assert.equal(d.fini, true);
  assert.equal(d.justes, 2);
  avancer(d);
  assert.equal(d.position, 0);
});

test('secondesParPas : décroît avec les bonnes réponses jusqu’au plancher, jamais en dessous', () => {
  const d = creerDefi(4);
  assert.equal(secondesParPas(d), CONFIG.DEFI_SECONDES_PAR_PAS);
  let precedent = secondesParPas(d);
  for (let i = 0; i < 100; i++) {
    reussir(d);
    const s = secondesParPas(d);
    assert.ok(s <= precedent && s >= CONFIG.DEFI_PLANCHER_SECONDES);
    precedent = s;
  }
  assert.equal(precedent, CONFIG.DEFI_PLANCHER_SECONDES);
});

test('un élève parfait qui répond en deux secondes voit le monstre arriver en un nombre fini d’items', () => {
  // Simulation : à chaque item, le temps avance de 2 s ; chaque pas du
  // monstre survient quand ce temps dépasse le délai courant.
  const d = creerDefi(4);
  let horloge = 0;
  let prochainPas = secondesParPas(d);
  let items = 0;
  while (!d.fini && items < 10000) {
    horloge += 2;
    while (!d.fini && horloge >= prochainPas) { avancer(d); prochainPas += secondesParPas(d); }
    if (!d.fini) { reussir(d); items++; }
  }
  assert.ok(d.fini, `le monstre n’arrive jamais (${items} items)`);
  assert.ok(items > 10 && items < 2000, `arrivé après ${items} items`);
});

test('defisDe : champ absent → vide ; champ abîmé → réparé, record recalculé depuis les parties (Review Focus 5)', () => {
  const p = creerProgression();
  assert.deepEqual(defisDe(p), { records: {}, parties: [] });
  assert.deepEqual(p.defis, { records: {}, parties: [] }, 'posé sur la progression');
  const abime = { ...creerProgression(), defis: { records: '12', parties: [null, 'x', { niveau: 4, justes: 7, items: 9, duree: 1000, date: 'd' }, { niveau: 4, justes: 'dix' }] } };
  const repare = defisDe(abime);
  assert.deepEqual(repare.parties, [{ niveau: 4, justes: 7, items: 9, duree: 1000, date: 'd' }]);
  assert.deepEqual(repare.records, { 4: { justes: 7, date: 'd' } });
  const recordsFaux = { ...creerProgression(), defis: { records: { 4: { justes: 'x' }, 5: { justes: 3, date: 'd' } }, parties: [] } };
  assert.deepEqual(defisDe(recordsFaux).records, { 5: { justes: 3, date: 'd' } });
});

test('estRecord et enregistrerDefi : premier record, jamais à la baisse, égalité non record, parties bornées', () => {
  const p = creerProgression();
  const d1 = creerDefi(4); reussir(d1); reussir(d1); arreter(d1);
  assert.equal(estRecord(p, d1), true, 'premier record');
  enregistrerDefi(p, d1, 5000, '2026-10-13T10:00:00.000Z');
  assert.deepEqual(p.defis.records[4], { justes: 2, date: '2026-10-13T10:00:00.000Z' });
  assert.deepEqual(p.defis.parties, [{ niveau: 4, justes: 2, items: 2, duree: 5000, date: '2026-10-13T10:00:00.000Z' }]);
  const d2 = creerDefi(4); reussir(d2); arreter(d2);
  assert.equal(estRecord(p, d2), false);
  enregistrerDefi(p, d2, 3000, 'd2');
  assert.equal(p.defis.records[4].justes, 2, 'jamais à la baisse');
  const d3 = creerDefi(4); reussir(d3); reussir(d3); arreter(d3);
  assert.equal(estRecord(p, d3), false, 'égalité : pas un nouveau record');
  for (let i = 0; i < CONFIG.DEFI_PARTIES_MAX + 5; i++) enregistrerDefi(p, creerDefi(1), 1, `p${i}`);
  assert.equal(p.defis.parties.length, CONFIG.DEFI_PARTIES_MAX);
  assert.equal(p.defis.parties.at(-1).date, `p${CONFIG.DEFI_PARTIES_MAX + 4}`, 'les plus récentes en fin');
  assert.equal(p.version, 1);
});
```

- [ ] **Step 2: Lancer pour voir l'échec**

Run: `cd /opt/algebre && node --test test/defi.test.js 2>&1 | grep -E "^(not ok|# (pass|fail))|Cannot find"`
Expected: `Cannot find module … defi.js`.

- [ ] **Step 3: Implémenter**

Créer `client/js/defi.js` (partie pure ; les parties scène et cycle viennent aux tâches 3 et 4) :

```js
// client/js/defi.js — le mode défi : un monstre, un dragon, un record.
//
// Rôle : un jeu bonus, réservé à un niveau entièrement maîtrisé (brief §8).
// Un monstre avance d'un pas vers le dragon toutes les N secondes sans
// réponse ; une bonne réponse le fait reculer ; une erreur gèle le temps et
// affiche la correction ; quand il arrive, la partie est finie et le nombre
// de bonnes réponses devient un record personnel. Jamais de perte : arrêter
// compte comme une partie, le record ne baisse jamais, le dragon ne subit rien.
//
// Trois parties : les RÈGLES (pures, testées en Node : le temps réel n'y
// entre jamais), la SCÈNE (le SVG du monstre et du dragon), le CYCLE
// (l'écran : minuteur, items, saisie, juge). À lire après creature.js et saisie.js.

import { CONFIG, choisirItem } from './adaptatif.js';

// ── Règles ───────────────────────────────────────────────────────────────────

/** Un défi neuf sur un niveau : le monstre au départ, rien de compté. */
export function creerDefi(niveau) {
  return { niveau, position: 0, justes: 0, items: 0, gele: false, fini: false, joues: [] };
}

/** Un pas du monstre, sauf gelé ou fini ; arrivé à la distance, le défi est fini. */
export function avancer(defi) {
  if (defi.gele || defi.fini) return defi;
  defi.position += 1;
  if (defi.position >= CONFIG.DEFI_DISTANCE) defi.fini = true;
  return defi;
}

/** Une bonne réponse : le monstre recule d'un pas (jamais sous zéro), on compte. */
export function reussir(defi) {
  defi.justes += 1;
  defi.items += 1;
  defi.position = Math.max(0, defi.position - 1);
  return defi;
}

/** Une erreur : le temps se gèle (le monstre s'endort), l'item compte, pas la bonne réponse. */
export function rater(defi) {
  defi.items += 1;
  defi.gele = true;
  return defi;
}

/** Fin du gel : le temps repart. */
export function reprendre(defi) {
  defi.gele = false;
  return defi;
}

/** L'élève arrête : la partie est finie, le score reste. */
export function arreter(defi) {
  defi.fini = true;
  return defi;
}

/**
 * Le délai avant le prochain pas, en secondes : il se resserre à chaque
 * bonne réponse (facteur DEFI_ACCELERATION), sans descendre sous le plancher.
 * Ainsi le monstre finit toujours par arriver, et le record a un sens.
 */
export function secondesParPas(defi) {
  return Math.max(CONFIG.DEFI_PLANCHER_SECONDES, CONFIG.DEFI_SECONDES_PAR_PAS * CONFIG.DEFI_ACCELERATION ** defi.justes);
}

// ── Progression ──────────────────────────────────────────────────────────────

/** Vrai si c'est une partie lisible : niveau et justes entiers. */
function estPartie(x) {
  return !!x && typeof x === 'object' && Number.isInteger(x.niveau) && Number.isInteger(x.justes) && x.justes >= 0;
}

/**
 * Le champ `defis` de la progression, remis d'aplomb et posé sur elle :
 * absent → vide ; parties non lisibles écartées ; records non entiers
 * ignorés ; un record manquant est recalculé depuis les parties. Reçoit :
 * la progression (modifiée). Renvoie : `progression.defis`.
 */
export function defisDe(progression) {
  const brut = progression.defis && typeof progression.defis === 'object' ? progression.defis : {};
  const parties = (Array.isArray(brut.parties) ? brut.parties : []).filter(estPartie)
    .map((x) => ({ niveau: x.niveau, justes: x.justes, items: Number.isInteger(x.items) ? x.items : x.justes, duree: Number.isFinite(x.duree) ? x.duree : 0, date: typeof x.date === 'string' ? x.date : '' }));
  const records = {};
  const bruts = brut.records && typeof brut.records === 'object' ? brut.records : {};
  for (const [niveau, r] of Object.entries(bruts)) {
    if (r && Number.isInteger(r.justes) && r.justes >= 0) records[niveau] = { justes: r.justes, date: typeof r.date === 'string' ? r.date : '' };
  }
  // Un record absent se retrouve dans les parties (la meilleure, la première en cas d'égalité).
  for (const partie of parties) {
    if (!records[partie.niveau] || records[partie.niveau].justes < partie.justes) {
      if (!(partie.niveau in bruts)) records[partie.niveau] = { justes: partie.justes, date: partie.date };
    }
  }
  progression.defis = { records, parties };
  return progression.defis;
}

/** Vrai si ce défi bat strictement le record du niveau (ou s'il n'y en a pas). */
export function estRecord(progression, defi) {
  const record = defisDe(progression).records[defi.niveau];
  return !record || defi.justes > record.justes;
}

/**
 * Enregistre une partie finie : l'ajoute aux parties (bornées, les plus
 * récentes en fin) et monte le record du niveau si elle le bat. Jamais à la
 * baisse. Reçoit : la progression, le défi, la durée en ms (hors gel), la date ISO.
 */
export function enregistrerDefi(progression, defi, duree, date = new Date().toISOString()) {
  const defis = defisDe(progression);
  if (estRecord(progression, defi)) defis.records[defi.niveau] = { justes: defi.justes, date };
  defis.parties.push({ niveau: defi.niveau, justes: defi.justes, items: defi.items, duree, date });
  if (defis.parties.length > CONFIG.DEFI_PARTIES_MAX) defis.parties.splice(0, defis.parties.length - CONFIG.DEFI_PARTIES_MAX);
  return defis;
}
```

(`choisirItem` est importé pour la tâche 4 ; s'il gêne un linter d'ici là, l'ajouter en tâche 4.)

- [ ] **Step 4: Lancer pour voir le succès, suite, commit**

Run: `cd /opt/algebre && node --test test/defi.test.js 2>&1 | grep -E "^(not ok|# (pass|fail))"` puis `npm test 2>&1 | grep -E "^# (pass|fail)"`
Expected: `# fail 0` les deux fois. Attention à `defisDe` sur le record recalculé : la règle du test est « le record ne vient des parties que si le niveau n'avait pas de record dans le champ brut » ; si le test « recordsFaux » échoue, c'est que la condition `!(partie.niveau in bruts)` manque.

```bash
git add client/js/defi.js test/defi.test.js
git commit -F- <<'MSG'
feat(defi): les règles du défi, le record et le champ defis de la progression

Position, gel, fin à la distance, accélération plancher ; defisDe répare
un champ absent ou abîmé ; le record ne baisse jamais.

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

---

### Task 3: La scène : le monstre et le dragon

**Files:**
- Modify: `client/js/creature.js` (`corpsDragon` exporté), `client/style.css`
- Modify: `client/js/defi.js` (partie scène)
- Test: `test/defi.test.js`, `test/creature.test.js`

**Interfaces:**
- Consumes: `NOMS_STADES`, `corpsDragon(stade)` (creature.js) ; `CONFIG.DEFI_DISTANCE`.
- Produces: `dessinerMonstre()` (chaîne SVG d'un `<g class="monstre">` avec les trois variantes d'œil et le « z », états par classes) ; `dessinerScene(defi, stade)` (chaîne `<svg class="scene" role="img" aria-label="…">`) ; `rendreScene(conteneur, defi, stade)` → l'élément SVG ; `mettreAJourScene(svg, defi)` (position, classes, libellé, sans redessiner) ; `libelleScene(defi)`.

- [ ] **Step 1: Écrire les tests qui échouent**

Dans `test/creature.test.js`, à la fin (compléter l'import de `creature.js` avec `corpsDragon`) :

```js
test('corpsDragon : le contenu du dragon, sans l’enveloppe svg, réutilisable dans une scène', () => {
  for (const stade of [0, 1, 2, 5]) {
    const corps = corpsDragon(stade);
    assert.ok(!corps.includes('<svg'), 'pas d’enveloppe');
    assert.ok(dessinerDragon(stade).includes(corps), 'dessinerDragon l’enveloppe tel quel');
  }
});
```

Dans `test/defi.test.js`, compléter l'import de `defi.js` avec `dessinerMonstre, dessinerScene, libelleScene` et ajouter :

```js
test('dessinerMonstre : un groupe avec les deux yeux (ouvert, fermé) et le z, prêts à être montrés par classe', () => {
  const m = dessinerMonstre();
  assert.ok(m.startsWith('<g class="monstre'));
  for (const classe of ['oeil-ouvert', 'oeil-ferme', 'zzz', 'corne', 'patte']) assert.ok(m.includes(classe), classe);
});

test('dessinerScene : un SVG accessible, le dragon au stade, le monstre au jalon de sa position (Review Focus 1)', () => {
  const d = creerDefi(4);
  const scene = dessinerScene(d, 3);
  assert.ok(scene.startsWith('<svg class="scene"') && scene.endsWith('</svg>'));
  assert.ok(scene.includes('role="img"'));
  assert.ok(scene.includes(`aria-label="${libelleScene(d)}"`));
  assert.equal((scene.match(/class="jalon"/g) ?? []).length, CONFIG.DEFI_DISTANCE, 'un jalon par pas');
  assert.ok(scene.includes('class="monstre marche"'));
  assert.ok(scene.includes('class="creature dragon-scene"'), 'le dragon est dedans');
  avancer(d); avancer(d);
  assert.ok(dessinerScene(d, 3).includes('class="monstre marche"'));
  rater(d);
  assert.ok(dessinerScene(d, 3).includes('class="monstre endormi"'));
  reprendre(d);
  for (let i = 0; i < 10; i++) avancer(d);
  assert.ok(dessinerScene(d, 3).includes('class="monstre arrive"'));
});

test('libelleScene : la position en pas, le gel, l’arrivée', () => {
  const d = creerDefi(4);
  assert.equal(libelleScene(d), `Le monstre est à ${CONFIG.DEFI_DISTANCE} pas du dragon.`);
  avancer(d);
  assert.equal(libelleScene(d), `Le monstre est à ${CONFIG.DEFI_DISTANCE - 1} pas du dragon.`);
  rater(d);
  assert.equal(libelleScene(d), 'Le temps est arrêté.');
  reprendre(d);
  arreter(d);
  assert.equal(libelleScene(d), 'Le monstre est arrivé.');
});
```

- [ ] **Step 2: Lancer pour voir l'échec**

Run: `cd /opt/algebre && node --test test/defi.test.js test/creature.test.js 2>&1 | grep -E "^(not ok|# (pass|fail))|does not provide"`
Expected: `does not provide an export named 'corpsDragon'` et `dessinerMonstre`.

- [ ] **Step 3: Implémenter**

Dans `client/js/creature.js`, remplacer `dessinerDragon` par :

```js
/**
 * Le contenu du dragon à un stade, sans l'enveloppe <svg> : ce que
 * dessinerDragon enveloppe, et ce que la scène du défi pose dans la sienne.
 * Reçoit : le stade (ramené dans 0 à 5). Renvoie : une chaîne SVG.
 */
export function corpsDragon(stade) {
  const s = Math.max(0, Math.min(NOMS_STADES.length - 1, Math.trunc(Number(stade) || 0)));
  return s === 0 ? oeuf() : s === 1 ? eclosion() : dragon(s);
}

/**
 * Dessine le dragon à un stade.
 * Reçoit : le stade (ramené dans 0 à 5) et { nom, respire }.
 * Renvoie : une chaîne SVG, accessible (role="img", aria-label « nom, stade »).
 */
export function dessinerDragon(stade, { nom = NOM_PAR_DEFAUT, respire = false } = {}) {
  const s = Math.max(0, Math.min(NOMS_STADES.length - 1, Math.trunc(Number(stade) || 0)));
  const classe = respire ? 'creature respire' : 'creature';
  return `<svg class="${classe}" viewBox="0 0 120 120" role="img" aria-label="${echapper(nomPropre(nom))}, ${NOMS_STADES[s]}">${corpsDragon(s)}</svg>`;
}
```

Dans `client/js/defi.js`, importer `import { corpsDragon } from './creature.js';` et ajouter la partie scène après la partie progression :

```js
// ── Scène ────────────────────────────────────────────────────────────────────
// Une bande de 360 × 100 : le monstre à gauche, les jalons au sol, le dragon
// à droite. Le monstre est dessiné UNE fois avec toutes ses variantes (œil
// ouvert, œil fermé, « z ») ; son état est une classe (marche, endormi,
// arrive) et c'est la feuille de style qui montre ou cache. Sa position est
// une transformation CSS, pour que le pas glisse.

/** Abscisse du départ, de l'arrivée, et du jalon i. */
const X_DEPART = 24;
const X_ARRIVEE = 236;
function xJalon(i) {
  return X_DEPART + ((X_ARRIVEE - X_DEPART) * i) / CONFIG.DEFI_DISTANCE;
}

/** L'état du monstre : arrivé (fini par l'arrivée), endormi (gelé), en marche sinon. */
function etatMonstre(defi) {
  if (defi.fini) return 'arrive';
  if (defi.gele) return 'endormi';
  return 'marche';
}

/** Le libellé accessible de la scène, par état. */
export function libelleScene(defi) {
  if (defi.fini) return 'Le monstre est arrivé.';
  if (defi.gele) return 'Le temps est arrêté.';
  const reste = CONFIG.DEFI_DISTANCE - defi.position;
  return `Le monstre est à ${reste} pas du dragon.`;
}

/**
 * Le monstre : un corps rond, deux cornes, un œil (deux variantes), quatre
 * pattes, un « z ». Dessiné dans une case de 60 × 60, pieds à y = 60.
 * Renvoie : une chaîne `<g class="monstre marche" …>`.
 */
export function dessinerMonstre(etat = 'marche') {
  return `<g class="monstre ${etat}" style="transform: translate(${X_DEPART}px, 30px)">`
    + `<path class="corne" d="M18 16 L12 2 L26 12 Z M42 16 L48 2 L34 12 Z"/>`
    + `<circle class="corps" cx="30" cy="34" r="20"/>`
    + `<circle class="oeil-ouvert oeil" cx="30" cy="30" r="7"/><circle class="oeil-ouvert pupille" cx="31" cy="31" r="3"/>`
    + `<path class="oeil-ferme" d="M22 31 Q30 37 38 31"/>`
    + `<rect class="patte" x="12" y="50" width="8" height="10" rx="3"/><rect class="patte" x="22" y="52" width="8" height="8" rx="3"/>`
    + `<rect class="patte" x="32" y="52" width="8" height="8" rx="3"/><rect class="patte" x="42" y="50" width="8" height="10" rx="3"/>`
    + `<text class="zzz" x="48" y="10">z</text>`
    + `</g>`;
}

/**
 * La scène complète. Reçoit : le défi, le stade du dragon. Renvoie : une
 * chaîne `<svg class="scene" role="img" aria-label="…">`.
 */
export function dessinerScene(defi, stade) {
  const jalons = Array.from({ length: CONFIG.DEFI_DISTANCE }, (_, i) => `<circle class="jalon" cx="${xJalon(i + 1) + 30}" cy="92" r="3"/>`).join('');
  return `<svg class="scene" viewBox="0 0 360 100" role="img" aria-label="${libelleScene(defi)}">`
    + `<line class="sol" x1="8" y1="92" x2="352" y2="92"/>`
    + jalons
    + `<svg class="creature dragon-scene" x="270" y="2" width="90" height="96" viewBox="0 0 120 120">${corpsDragon(stade)}</svg>`
    + `<path class="feu flamme-defi" d="M268 46 Q252 40 244 52 Q254 50 258 56 Q250 60 248 66 Q260 60 268 56 Z"/>`
    + dessinerMonstre(etatMonstre(defi))
    + `</svg>`;
}

/** Pose la scène dans un conteneur. Renvoie : l'élément SVG. */
export function rendreScene(conteneur, defi, stade) {
  conteneur.innerHTML = dessinerScene(defi, stade);
  const svg = conteneur.firstElementChild;
  mettreAJourScene(svg, defi);
  return svg;
}

/**
 * Met la scène à jour sans la redessiner : position du monstre (le pas
 * glisse par la transition CSS), état (classe), libellé.
 */
export function mettreAJourScene(svg, defi) {
  const monstre = svg.querySelector('.monstre');
  monstre.setAttribute('class', `monstre ${etatMonstre(defi)}`);
  monstre.style.transform = `translate(${xJalon(defi.position)}px, 30px)`;
  svg.setAttribute('aria-label', libelleScene(defi));
}
```

Dans `client/style.css` : les variables dans `:root` (clair) et dans le bloc sombre, et les règles de la scène.

```css
  /* clair, dans :root */
  --monstre: #8b5cf6;
  --monstre-sombre: #5b3bb3;
  --monstre-oeil: #ffffff;
```
```css
  /* sombre */
    --monstre: #a78bfa;
    --monstre-sombre: #6d4fd1;
    --monstre-oeil: #f5f3ff;
```
```css
/* ── Défi : la scène ── */
.scene { display: block; width: 100%; height: auto; overflow: visible; }
.scene .sol { stroke: var(--bord); stroke-width: 2; stroke-linecap: round; }
.scene .jalon { fill: var(--bord); }
/* Le dragon imbriqué garde ses couleurs par `.creature …` ; mais `.creature { width: 100% }`
   l'étirerait à toute la scène : on fixe sa taille (px = unités SVG). */
.scene .dragon-scene { width: 90px; height: 96px; overflow: visible; }
.scene .flamme-defi { fill: var(--feu); display: none; }
.scene:has(.monstre.arrive) .flamme-defi { display: block; }
.monstre { transition: transform 400ms ease; transform-origin: 30px 60px; }
.monstre .corps { fill: var(--monstre); }
.monstre .corne, .monstre .patte { fill: var(--monstre-sombre); }
.monstre .oeil { fill: var(--monstre-oeil); }
.monstre .pupille { fill: #1f2937; }
.monstre .oeil-ferme { fill: none; stroke: var(--monstre-sombre); stroke-width: 2.5; stroke-linecap: round; }
.monstre .zzz { font: 700 14px sans-serif; fill: var(--texte-doux); }
.monstre.marche .oeil-ferme, .monstre.marche .zzz { display: none; }
.monstre.endormi .oeil-ouvert { display: none; }
.monstre.arrive .zzz { display: none; }
.monstre.marche { animation: trottine 900ms ease-in-out infinite alternate; }
@keyframes trottine { from { translate: 0 0; } to { translate: 0 -2px; } }
@media (prefers-reduced-motion: reduce) { .monstre.marche { animation: none; } .monstre { transition: none; } }
```

Les règles existantes `.creature .corps`, `.creature .sombre`, etc. s'appliquent à l'`<svg class="creature dragon-scene">` imbriqué : rien à dupliquer. Vérifié à l'écran en tâche 5.

- [ ] **Step 4: Lancer pour voir le succès, suite, commit**

Run: `cd /opt/algebre && npm test 2>&1 | grep -E "^# (pass|fail)"`
Expected: `# fail 0`.

```bash
git add client/js/creature.js client/js/defi.js client/style.css test/defi.test.js test/creature.test.js
git commit -F- <<'MSG'
feat(defi): la scène, le monstre et le dragon

Le dragon livre son corps sans enveloppe ; le monstre est dessiné une
fois, ses états sont des classes, sa position une transformation.

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

---

### Task 4: `saisie.js`, le cycle du défi, l'écran et la Carte

**Files:**
- Create: `client/js/saisie.js`
- Modify: `client/js/defi.js` (partie cycle), `client/js/interface.js`, `client/index.html`, `client/style.css`
- Test: `test/saisie.test.js`

**Interfaces:**
- Consumes: règles et scène (tâches 2, 3) ; `choisirItem` avec `niveaux`, `historique` (tâche 1).
- Produces: `saisie.js` : `consignePour(item)`, `messageVidePour(item)`, `rendreSaisie(conteneur, item, hasard, surValider)` → `{ lire, focus, apresVerdict? }`, `rendreRetour({ retour, message, correction }, diagnostic)`, `figerSaisie(conteneur)` ; `defi.js` : `lancerDefi({ niveau, progression, hasard, section, stade, modeForce, surFin })` → `{ suspendre(), reprendre(), arreter() }`.

- [ ] **Step 1: Écrire les tests qui échouent**

Créer `test/saisie.test.js` :

```js
// test/saisie.test.js — ce que le mode calme et le défi partagent : consignes et messages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { construireItem } from '../client/js/gabarits.js';
import { consignePour, messageVidePour } from '../client/js/saisie.js';

test('consignePour : par mode puis par nature, « reconnaitre » quand l’item offre « aucune »', () => {
  const dev = { ...construireItem('N1_DIST_DEV', { k: 2, a: 3, b: 4 }), mode: 'trous' };
  assert.equal(consignePour(dev), 'Développe et réduis :');
  assert.equal(consignePour({ ...dev, mode: 'chasse' }), 'Développer : laquelle est juste ?');
  const reco = { ...construireItem('N5_RECO_DIFF', { a: 1, b: 3, second: '1' }), mode: 'trous' };
  assert.equal(consignePour(reco), 'Quelle identité ? Factorise, ou choisis « aucune » :');
  const nul = { ...construireItem('N6_PRODUIT_NUL', { r1: 1, r2: 2, a1: 1, a2: 1 }), mode: 'trous' };
  assert.equal(consignePour(nul), 'Résous :');
});

test('messageVidePour : un texte par mode, et par nature pour les trous', () => {
  const dev = { ...construireItem('N1_DIST_DEV', { k: 2, a: 3, b: 4 }), mode: 'tuiles' };
  assert.equal(messageVidePour(dev), 'Pose au moins une tuile.');
  assert.equal(messageVidePour({ ...dev, mode: 'trous' }), 'Remplis au moins un trou.');
  const cano = { ...construireItem('BONUS_CANONIQUE', { b: 2, c: 1 }), mode: 'trous' };
  assert.equal(messageVidePour(cano), 'Remplis au moins le premier trou.');
});
```

- [ ] **Step 2: Lancer pour voir l'échec**

Run: `cd /opt/algebre && node --test test/saisie.test.js 2>&1 | grep -E "Cannot find|^# (pass|fail)"`
Expected: `Cannot find module … saisie.js`.

- [ ] **Step 3: `saisie.js`, et `interface.js` qui s'en sert**

Créer `client/js/saisie.js` en y DÉPLAÇANT depuis `interface.js` : `CONSIGNES`, `MESSAGES_VIDE`, `natureAffichee`, le dispatch de rendu de `nouvelItem`, et le corps d'`afficherRetour` (sans la partie « session » qui reste dans l'interface) :

```js
// client/js/saisie.js — ce que les deux écrans de jeu partagent.
//
// Rôle : le mode calme (interface.js) et le défi (defi.js) affichent un
// item de la même façon : une consigne selon le mode et la nature, l'énoncé,
// un composant de saisie (trous, tuiles ou chasse), puis un retour (juste ou
// faux, avec la correction). Ce module le fait une fois pour les deux, sans
// rien juger ni enregistrer. À lire après trous.js, tuiles.js, chasse.js.

import { versHtml } from './moteur.js';
import { CONFIG } from './adaptatif.js';
import { rendreDeveloppement, rendreFactorisation, rendreSolutions, rendreCanonique } from './trous.js';
import { preparerTuiles, rendreTuiles } from './tuiles.js';
import { preparerChasse, rendreChasse } from './chasse.js';

/** La consigne par mode puis par nature (la nature affichée : voir natureAffichee). */
const CONSIGNES = { /* … copié tel quel depuis interface.js … */ };
/** Le rappel quand on valide sans rien avoir saisi, par mode puis par nature. */
const MESSAGES_VIDE = { /* … copié tel quel … */ };

/** La nature affichée : « reconnaitre » quand l'item offre « aucune », sinon son sens. */
function natureAffichee(item) {
  return item.formes?.includes('aucune') ? 'reconnaitre' : item.sens;
}

/** La consigne d'un item (par son mode et sa nature). */
export function consignePour(item) {
  return CONSIGNES[item.mode][natureAffichee(item)];
}

/** Le rappel « rien saisi » d'un item. */
export function messageVidePour(item) {
  const vide = MESSAGES_VIDE[item.mode];
  return typeof vide === 'string' ? vide : vide[natureAffichee(item)];
}

/** Le HTML de l'énoncé : celui du gabarit s'il en fournit un (niveau 6), sinon le moteur. */
export function enonceHtml(item) {
  return item.enonceHtml ?? versHtml(item.enonce);
}

/**
 * Rend le composant de saisie d'un item selon son mode puis sa nature.
 * Reçoit : le conteneur, l'item, le générateur, la fonction de validation.
 * Renvoie : { lire, focus, apresVerdict? } (le contrat commun des composants).
 */
export function rendreSaisie(conteneur, item, hasard, surValider) {
  if (item.mode === 'tuiles') {
    const { tuiles } = preparerTuiles(item, hasard, { maxDistracteurs: CONFIG.TUILES_DISTRACTEURS_MAX });
    return rendreTuiles(conteneur, tuiles, item, surValider);
  }
  if (item.mode === 'chasse') return rendreChasse(conteneur, preparerChasse(item, hasard).propositions);
  if (item.sens === 'developper') return rendreDeveloppement(conteneur, item.structure, surValider);
  if (item.sens === 'factoriser') return rendreFactorisation(conteneur, item, surValider);
  if (item.sens === 'resoudre') return rendreSolutions(conteneur, surValider);
  return rendreCanonique(conteneur, surValider);
}

/**
 * Affiche un verdict dans un bloc de retour.
 * Reçoit : { retour, message, correction } (les trois éléments) et le diagnostic.
 */
export function rendreRetour({ retour, message, correction }, diagnostic) {
  retour.hidden = false;
  retour.className = `retour ${diagnostic.juste ? 'juste' : 'faux'}`;
  message.textContent = diagnostic.juste ? 'Juste.' : diagnostic.message;
  correction.innerHTML = '';
  for (const ligne of diagnostic.correction ?? []) {
    const li = document.createElement('li');
    li.innerHTML = ligne;
    correction.append(li);
  }
}

/** Désactive tout ce qui se touche dans une saisie : l'exercice est figé. */
export function figerSaisie(conteneur) {
  for (const champ of conteneur.querySelectorAll('input, button')) champ.disabled = true;
}
```

Dans `client/js/interface.js` : supprimer `CONSIGNES`, `MESSAGES_VIDE`, `natureAffichee`, les imports de trous/tuiles/chasse/versHtml ; importer `{ consignePour, messageVidePour, enonceHtml, rendreSaisie, rendreRetour, figerSaisie } from './saisie.js'` ; dans `nouvelItem` : `$('consigne').textContent = consignePour(item); $('enonce').innerHTML = enonceHtml(item); etat.saisie = rendreSaisie($('saisie'), item, hasard, valider);` ; dans `valider`, le cas vide : `afficherRetour({ juste: false, message: messageVidePour(etat.item) }, false)` ; `afficherRetour` devient :

```js
function afficherRetour(diagnostic, fige) {
  rendreRetour({ retour: $('retour'), message: $('retour-message'), correction: $('retour-correction') }, diagnostic);
  if (!fige) return;
  figerSaisie($('saisie'));
  $('valider').hidden = true;
  if (etat.session.length >= CONFIG.ITEMS_PAR_SESSION) afficherBilan();
  else { $('suivant').hidden = false; $('suivant').focus(); }
}
```

Run: `cd /opt/algebre && node --check client/js/interface.js && npm test 2>&1 | grep -E "^# (pass|fail)"`
Expected: `# fail 0` (le déplacement ne change aucun comportement ; vérifié à l'écran en tâche 5).

- [ ] **Step 4: L'écran dans `index.html` et le style**

Dans `client/index.html`, après `#ecran-reglages` :

```html
    <section id="ecran-defi" class="ecran" hidden>
      <!-- Le défi : la scène en haut, puis un item comme en mode calme, et le panneau de fin. -->
      <div id="defi-scene"></div>
      <p id="defi-compteur" class="defi-compteur" aria-live="polite"></p>
      <div id="defi-item">
        <p id="defi-consigne" class="consigne"></p>
        <p id="defi-enonce" class="expression enonce"></p>
        <div id="defi-saisie"></div>
        <div id="defi-retour" class="retour" aria-live="polite" hidden>
          <p id="defi-retour-message"></p>
          <ol id="defi-retour-correction" class="correction"></ol>
        </div>
        <div class="actions">
          <button type="button" id="defi-valider" class="principal">Valider</button>
          <button type="button" id="defi-suivant" class="principal" hidden>Suivant</button>
          <button type="button" id="defi-arreter">Arrêter</button>
        </div>
      </div>
      <div id="defi-fin" class="bilan" hidden>
        <p id="defi-fin-texte"></p>
        <p id="defi-fin-record"></p>
        <button type="button" id="defi-rejouer" class="principal">Rejouer</button>
        <button type="button" id="defi-carte">Retour à la Carte</button>
      </div>
    </section>
```

Dans `client/style.css` :

```css
.defi-compteur { margin: 4px 0 0; color: var(--texte-doux); font-variant-numeric: tabular-nums; }
#defi-arreter, #defi-carte { padding: 10px 16px; border: 1px solid var(--bord); border-radius: var(--rayon); background: var(--fond-carte); }
.niveau h3 { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.niveau .defi { padding: 6px 10px; border: 1px solid var(--accent); border-radius: var(--rayon); background: var(--fond-carte); color: var(--accent); font-size: 0.9rem; font-weight: 600; white-space: nowrap; }
```

- [ ] **Step 5: Le cycle dans `defi.js`**

Importer `import { diagnostiquer } from './erreurs.js';` et `import { consignePour, messageVidePour, enonceHtml, rendreSaisie, rendreRetour, figerSaisie } from './saisie.js';`, puis ajouter :

```js
// ── Cycle ────────────────────────────────────────────────────────────────────
// L'écran du défi : un minuteur fait avancer le monstre ; chaque réponse le
// réarme ; une erreur l'arrête (gel) jusqu'à « Suivant » ; quitter l'écran ou
// cacher l'onglet le suspend. Tout le temps réel est ici, et nulle part ailleurs.

/**
 * Lance un défi dans la section de l'écran.
 * Reçoit : { niveau, progression, hasard, section (l'élément #ecran-defi),
 *   stade (du dragon), modeForce, surFin(defi, duree) appelée une fois à la fin }.
 * Renvoie : { suspendre(), reprendre(), arreter() } pour l'interface.
 */
export function lancerDefi({ niveau, progression, hasard, section, stade, modeForce = null, surFin }) {
  const $ = (id) => section.querySelector(`#${id}`);
  const defi = creerDefi(niveau);
  const record = defisDe(progression).records[niveau]?.justes ?? null;
  let item = null;
  let saisie = null;
  let minuteur = null;       // l'identifiant du setTimeout en cours, ou null
  let suspendu = false;      // écran caché ou onglet caché
  let valide = false;        // la réponse de l'item courant a été jugée
  let termine = false;       // finir() a déjà eu lieu
  const debut = Date.now();
  let gele = 0;              // temps total passé gelé, en ms, retiré de la durée
  let geleDepuis = 0;
  const svg = rendreScene($('defi-scene'), defi, stade);

  const compteur = () => {
    const bonnes = `${defi.justes} bonne${defi.justes > 1 ? 's' : ''} réponse${defi.justes > 1 ? 's' : ''}`;
    $('defi-compteur').textContent = record === null ? bonnes : `${bonnes} · record ${record}`;
  };

  /** Arrête le minuteur s'il tourne. */
  const desarmer = () => { if (minuteur !== null) { clearTimeout(minuteur); minuteur = null; } };

  /** Réarme le minuteur pour le prochain pas, sauf gelé, fini ou suspendu. */
  const armer = () => {
    desarmer();
    if (defi.gele || defi.fini || suspendu) return;
    minuteur = setTimeout(pas, secondesParPas(defi) * 1000);
  };

  /** Un pas du monstre ; s'il arrive, la fin ; sinon le pas suivant. */
  function pas() {
    minuteur = null;
    avancer(defi);
    mettreAJourScene(svg, defi);
    if (defi.fini) finir(false);
    else armer();
  }

  /** Affiche un nouvel item du niveau, et (re)lance le temps. */
  function nouvelItem() {
    item = choisirItem(progression, hasard, { modeForce, niveaux: [niveau], historique: defi.joues });
    defi.joues.push({ gabarit: item.gabarit, coefficients: item.coefficients });
    valide = false;
    $('defi-consigne').textContent = consignePour(item);
    $('defi-enonce').innerHTML = enonceHtml(item);
    saisie = rendreSaisie($('defi-saisie'), item, hasard, valider);
    $('defi-retour').hidden = true;
    $('defi-valider').hidden = false;
    $('defi-suivant').hidden = true;
    compteur();
    saisie.focus();
    armer();
  }

  const elementsRetour = () => ({ retour: $('defi-retour'), message: $('defi-retour-message'), correction: $('defi-retour-correction') });

  /** Juge la réponse : juste → recul et item suivant ; faux → gel et correction. */
  function valider() {
    if (valide || defi.fini) return; // double toucher : une seule réponse comptée (Review Focus 2)
    const reponse = saisie.lire();
    if (reponse === null) {
      rendreRetour(elementsRetour(), { juste: false, message: messageVidePour(item) });
      return;
    }
    valide = true;
    const diagnostic = diagnostiquer(item, reponse);
    saisie.apresVerdict?.(diagnostic);
    rendreRetour(elementsRetour(), diagnostic);
    figerSaisie($('defi-saisie'));
    $('defi-valider').hidden = true;
    if (diagnostic.juste) {
      reussir(defi);
      mettreAJourScene(svg, defi);
      compteur();
      armer(); // le temps repart de zéro pour l'item suivant
      setTimeout(() => { if (!defi.fini && valide) nouvelItem(); }, 500); // « Juste. » le temps de le voir
    } else {
      rater(defi);
      desarmer();
      geleDepuis = Date.now();
      mettreAJourScene(svg, defi);
      $('defi-suivant').hidden = false;
      $('defi-suivant').focus();
    }
  }

  /** Après une erreur : le temps repart. */
  function suivant() {
    if (!defi.gele) return;
    gele += Date.now() - geleDepuis;
    reprendre(defi);
    nouvelItem();
  }

  /**
   * La fin, par l'arrivée du monstre ou par « Arrêter » : la scène, le
   * panneau, surFin une fois. Reçoit : `arrete`, vrai si c'est l'élève qui arrête.
   */
  function finir(arrete = false) {
    if (termine) return; // une seule fin (Review Focus 3)
    termine = true;
    desarmer();
    if (defi.gele) { gele += Date.now() - geleDepuis; reprendre(defi); }
    arreter(defi);
    mettreAJourScene(svg, defi);
    figerSaisie($('defi-saisie'));
    $('defi-item').hidden = true;
    const duree = Date.now() - debut - gele;
    const nouveau = estRecord(progression, defi);
    const bonnes = `${defi.justes} bonne${defi.justes > 1 ? 's' : ''} réponse${defi.justes > 1 ? 's' : ''}`;
    $('defi-fin-texte').textContent = arrete === true ? `Tu as arrêté après ${bonnes}.` : `Le monstre est arrivé après ${bonnes}.`;
    $('defi-fin-record').textContent = nouveau ? 'Nouveau record !' : `Ton record reste ${record}.`;
    $('defi-fin').hidden = false;
    $('defi-rejouer').focus();
    surFin(defi, duree);
  }

  $('defi-item').hidden = false;
  $('defi-fin').hidden = true;
  $('defi-valider').onclick = valider;
  $('defi-suivant').onclick = suivant;
  $('defi-arreter').onclick = () => finir(true);
  nouvelItem();

  return {
    niveau,
    /** Vrai quand la partie est finie (la Carte s'en sert pour « Reprendre le défi »). */
    get fini() { return defi.fini; },
    /** L'écran ou l'onglet se cache : le monstre attend (Review Focus 1). */
    suspendre() { suspendu = true; desarmer(); },
    /** On revient : le temps repart, pour le même item. */
    reprendre() { if (!suspendu) return; suspendu = false; armer(); },
    arreter: () => finir(true),
  };
}
```

Note sur `onclick` : on remplace le gestionnaire à chaque partie (Rejouer), au lieu d'empiler des `addEventListener`.

- [ ] **Step 6: L'interface : la Carte, l'écran, la suspension, l'enregistrement**

Dans `client/js/interface.js` :

1. Import : `import { lancerDefi, defisDe } from './defi.js';` et dans `etat` : `defi: null, // le contrôleur du défi en cours, ou null`.
2. `montrerEcran(nom)` : avant la boucle, `const avant = document.querySelector('.ecran:not([hidden])')?.id; if (avant === 'ecran-defi' && nom !== 'defi') etat.defi?.suspendre();` ; après : `if (nom === 'defi') etat.defi?.reprendre();`.
3. Dans `rendreCarte`, après le `<h3>` : si toutes les compétences du niveau sont maîtrisées, un bouton :

```js
    const maitrise = niveau.competences.every((c) => etatCompetence(etat.progression, c).maitrisee);
    if (ouvert && maitrise) {
      const record = defisDe(etat.progression).records[niveau.numero]?.justes;
      const bouton = document.createElement('button');
      bouton.type = 'button';
      bouton.className = 'defi';
      // Une partie en cours sur ce niveau : on y retourne au lieu d'en relancer une.
      const enCours = etat.defi && !etat.defi.fini && etat.defi.niveau === niveau.numero;
      bouton.textContent = enCours ? 'Reprendre le défi' : record === undefined ? 'Défi' : `Défi · record ${record}`;
      bouton.addEventListener('click', () => (enCours ? montrerEcran('defi') : demarrerDefi(niveau.numero)));
      bloc.querySelector('h3').append(bouton);
    }
```

4. Les fonctions du défi :

```js
// ── Défi ─────────────────────────────────────────────────────────────────────

/** Lance un défi sur un niveau et montre son écran. */
function demarrerDefi(niveau) {
  etat.defi = lancerDefi({
    niveau,
    progression: etat.progression,
    hasard,
    section: $('ecran-defi'),
    stade: etat.progression.creature.stade,
    modeForce: etat.modeForce,
    surFin: async (defi, duree) => {
      enregistrerDefi(etat.progression, defi, duree);
      await sauvegarder();
    },
  });
  montrerEcran('defi');
}

function brancherDefi() {
  $('defi-rejouer').addEventListener('click', () => demarrerDefi(etat.defi.niveau));
  $('defi-carte').addEventListener('click', () => montrerEcran('carte'));
  // L'onglet du navigateur caché : le monstre attend ; visible à nouveau sur l'écran défi : il repart.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') etat.defi?.suspendre();
    else if (!$('ecran-defi').hidden) etat.defi?.reprendre();
  });
}
```

(`enregistrerDefi` à importer aussi depuis `defi.js`.) Dans `demarrer()`, appeler `brancherDefi()` après `brancherReglages()`. Dans `sauvegarder`, le cas 409 reste tel quel (le serveur gagne).

Run: `cd /opt/algebre && node --check client/js/defi.js && node --check client/js/interface.js && npm test 2>&1 | grep -E "^# (pass|fail)"`
Expected: `# fail 0`.

- [ ] **Step 7: Commit**

```bash
git add client/js/saisie.js client/js/defi.js client/js/interface.js client/index.html client/style.css test/saisie.test.js
git commit -F- <<'MSG'
feat(defi): l'écran du défi, le cycle, le bouton sur la Carte

saisie.js porte ce que le mode calme et le défi partagent ; le cycle du
défi arme, gèle et suspend le minuteur, et enregistre la partie à la fin.

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

---

### Task 5: Vérification à l'écran et documentation

**Files:**
- Create (scratchpad, hors dépôt) : `verif-t5.mjs`
- Modify: `README.md`

- [ ] **Step 1: Le script**

Dans le scratchpad, `verif-t5.mjs` : une progression où les compétences des niveaux 1 à 3 sont maîtrisées (niveaux ouverts [1, 2, 3, 4]) ; le niveau 3 a donc un bouton « Défi », pas le 4.

```js
// verif-t5.mjs — le défi : Carte, départ, bonne réponse, erreur, arrivée, arrêt ; 390 px, clair et sombre.
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';

const BASE = 'http://127.0.0.1:3456';
const erreurs = [];
const date = new Date().toISOString();
const fenetre = () => ({ tentatives: Array.from({ length: 10 }, () => ({ juste: true, code: null, temps: 1000, mode: 'trous', date })) });
function progression() {
  const competences = {};
  for (const c of ['DIST', 'SIGNE', 'DOUBLE', 'FACT_COMMUN']) competences[c] = fenetre();
  return { version: 1, modifieLe: null, nomApp: 'Vérif', serie: 0, competences, historique: [], sessions: [], niveauxOuverts: [1, 2, 3, 4], creature: { nom: 'Zogzog', stade: 3 } };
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
/** Répond juste à un item du niveau 3 en trous : on lit l'attendu dans le module (pas de triche possible côté élève, c'est un test). */
async function repondre(page, juste) {
  await page.evaluate(async (juste) => {
    const { gabaritParId, construireItem } = await import('/js/gabarits.js');
    const consigne = document.getElementById('defi-consigne').textContent;
    const enonce = document.getElementById('defi-enonce').textContent;
    // On retrouve l'item par son énoncé parmi les gabarits du niveau 3 (cent tirages).
    const { creerHasard } = await import('/js/hasard.js');
    const { versHtml } = await import('/js/moteur.js');
    let item = null;
    for (const id of ['N3_FACT_K', 'N3_FACT_X', 'N3_FACT_KX']) {
      const g = gabaritParId(id);
      const h = creerHasard(1);
      for (let i = 0; i < 2000 && !item; i++) {
        const c = g.tirer(h);
        const it = construireItem(id, c);
        if (versHtml(it.enonce).replace(/<[^>]+>/g, '') === enonce) item = it;
      }
    }
    if (!item) throw new Error(`item non retrouvé : ${consigne} ${enonce}`);
    const forme = item.attendu.forme;
    document.querySelector(`#defi-saisie .formes button:nth-child(${['k', 'x', 'kx'].indexOf(forme) + 1})`).click();
    const champs = [...document.querySelectorAll('#defi-saisie input')];
    const coefficients = item.attendu.coefficients;
    const noms = { k: ['k', 'a', 'b'], x: ['a', 'b'], kx: ['k', 'a', 'b'] }[forme];
    champs.forEach((champ, i) => {
      const v = coefficients[noms[i]] + (juste ? 0 : (i === champs.length - 1 ? 1 : 0));
      champ.value = String(Math.abs(v));
      champ.dispatchEvent(new Event('input'));
      if (v < 0) champ.previousElementSibling.click();
    });
  }, juste);
  await page.click('#defi-valider');
}

const navigateur = await chromium.launch();
for (const theme of ['light', 'dark']) {
  const contexte = await navigateur.newContext({ viewport: { width: 390, height: 800 }, colorScheme: theme });
  const page = await contexte.newPage();
  page.on('console', (m) => { if (m.type() === 'error') erreurs.push(`${theme} : ${m.text()}`); });
  page.on('pageerror', (e) => erreurs.push(`${theme} : ${String(e)}`));
  await page.goto(`${BASE}/connexion`);
  await page.fill('input[name=identifiant]', 'test');
  await page.fill('input[name=motDePasse]', 'test1234');
  await page.click('button[type=submit]');
  await page.waitForURL(`${BASE}/`);
  await pousser(page, progression());
  // Un minuteur rapide pour voir l'arrivée sans attendre : CONFIG est un objet partagé.
  await page.evaluate(async () => { const m = await import('/js/adaptatif.js'); m.CONFIG.DEFI_SECONDES_PAR_PAS = 1.2; m.CONFIG.DEFI_PLANCHER_SECONDES = 1.2; });

  await page.click('button[data-ecran="carte"]');
  const boutons = await page.$$eval('.niveau .defi', (l) => l.map((b) => b.closest('.niveau').querySelector('h3').textContent));
  if (boutons.length !== 1 || !boutons[0].includes('Niveau 3')) erreurs.push(`${theme} : boutons Défi ${JSON.stringify(boutons)}`);
  await capturer(page, `t5-carte-${theme}`);
  await page.click('.niveau .defi');
  await page.waitForSelector('#defi-saisie input');
  await capturer(page, `t5-depart-${theme}`);
  const libelle0 = await page.getAttribute('#defi-scene svg', 'aria-label');
  await repondre(page, true);
  await page.waitForFunction(() => document.getElementById('defi-compteur').textContent.startsWith('1 bonne'));
  await capturer(page, `t5-juste-${theme}`);
  await page.waitForTimeout(700); // l'item suivant arrive tout seul
  if (!(await page.isVisible('#defi-valider'))) erreurs.push(`${theme} : pas d'item suivant après une bonne réponse`);
  await repondre(page, false);
  await page.waitForSelector('#defi-suivant:not([hidden])');
  const libelleGel = await page.getAttribute('#defi-scene svg', 'aria-label');
  if (libelleGel !== 'Le temps est arrêté.') erreurs.push(`${theme} : libellé gelé « ${libelleGel} »`);
  await capturer(page, `t5-erreur-${theme}`);
  await page.click('#defi-suivant');
  // Suspension : la Carte puis retour, le monstre n'a pas bougé pendant l'absence.
  await page.click('button[data-ecran="carte"]');
  const posAvant = await page.$eval('#defi-scene .monstre', (m) => m.style.transform);
  await page.waitForTimeout(2600);
  const posPendant = await page.$eval('#defi-scene .monstre', (m) => m.style.transform);
  if (posAvant !== posPendant) erreurs.push(`${theme} : le monstre a bougé pendant la suspension`);
  // Le bouton de la Carte dit « Reprendre le défi » : on revient, le temps repart.
  const texteBouton = await page.textContent('.niveau .defi');
  if (texteBouton !== 'Reprendre le défi') erreurs.push(`${theme} : bouton « ${texteBouton} » pendant une partie`);
  await page.click('.niveau .defi');
  await page.waitForSelector('#defi-fin:not([hidden])', { timeout: 20000 }).catch(() => erreurs.push(`${theme} : le monstre n'arrive pas`));
  await capturer(page, `t5-fin-${theme}`);
  const record = await page.textContent('#defi-fin-record');
  if (record !== 'Nouveau record !') erreurs.push(`${theme} : « ${record} »`);
  if (!(await page.textContent('#defi-fin-texte')).startsWith('Le monstre est arrivé')) erreurs.push(`${theme} : texte de fin`);
  await page.click('#defi-rejouer');
  await page.waitForSelector('#defi-saisie input');
  await page.click('#defi-arreter');
  await page.waitForSelector('#defi-fin:not([hidden])');
  const texteArret = await page.textContent('#defi-fin-texte');
  if (!texteArret.startsWith('Tu as arrêté après 0 bonne')) erreurs.push(`${theme} : arrêt « ${texteArret} »`);
  await capturer(page, `t5-arret-${theme}`);
  await page.click('#defi-carte');
  const recordCarte = await page.textContent('.niveau .defi');
  if (!/record \d+/.test(recordCarte)) erreurs.push(`${theme} : record absent de la Carte « ${recordCarte} »`);
  await capturer(page, `t5-carte-record-${theme}`);
  await contexte.close();
}
await navigateur.close();
writeFileSync('t5-erreurs.txt', erreurs.join('\n'));
console.log(erreurs.length === 0 ? 'aucune erreur' : erreurs.join('\n'));
```

- [ ] **Step 2: Lancer et regarder**

Run : serveur de test (`DATA=$PWD/algebre-data node lancer.mjs`, compte `test`/`test1234`), puis `node verif-t5.mjs`.
Expected: `aucune erreur` ; quatorze captures. **Regarder chaque capture** : la scène (monstre, jalons, dragon) lisible et pas trop haute ; le monstre endormi avec son « z » ; la flamme à l'arrivée ; le panneau de fin ; le bouton « Défi · record N » sur la Carte. Tout défaut se corrige, se re-capture, et se note au registre comme ruling.

- [ ] **Step 3: README**

Chemin de lecture : après `creature.js`, `client/js/saisie.js — ce que les deux écrans partagent` puis `client/js/defi.js — le mode défi : règles, scène, cycle`, renuméroter. Arborescence : ajouter `saisie, defi` à la liste des modules. Section d'utilisation : « Le défi (un monstre qui avance, un record par niveau) se lance depuis la Carte sur un niveau dont toutes les compétences sont maîtrisées ; ses réglages sont dans `CONFIG` (`DEFI_*`). »

- [ ] **Step 4: Commit**

```bash
cd /opt/algebre && npm test 2>&1 | grep -E "^# (pass|fail)"
git add README.md
git commit -F- <<'MSG'
docs: tranche 5 vérifiée à l'écran, README à jour

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

---

## Auto-relecture du plan (faite le 13/10)

1. **Couverture de la conception** : §1 modules → tâches 2 à 4 (plus `saisie.js`, un déplacement que la conception n'avait pas nommé, justifié par « mêmes composants qu'en mode calme ») ; §2 règles et engin → 1, 2 ; §3 scène → 3 ; §4 écran et parcours → 4 (y compris « Reprendre le défi » depuis la Carte, et un texte de fin propre à l'arrêt : deux précisions que la conception ne nommait pas) ; §5 progression → 2, 4 ; §6 tests → chaque tâche, écran → 5.
2. **Placeholders** : les deux objets `CONSIGNES` et `MESSAGES_VIDE` sont « copiés tels quels » depuis `interface.js`, où ils existent intégralement : ce n'est pas un placeholder, c'est un déplacement.
3. **Cohérence des noms** : `creerDefi`, `avancer`, `reussir`, `rater`, `reprendre`, `arreter`, `secondesParPas`, `defisDe`, `estRecord`, `enregistrerDefi`, `dessinerMonstre`, `dessinerScene`, `libelleScene`, `rendreScene`, `mettreAJourScene`, `lancerDefi` ; `consignePour`, `messageVidePour`, `enonceHtml`, `rendreSaisie`, `rendreRetour`, `figerSaisie` ; `corpsDragon` ; ids `defi-*` ; `CONFIG.DEFI_*` : identiques entre tâches.
4. **Review Focus** : 1 → tâches 2 et 5 (suspension) ; 2 → tâche 4 (garde `valide`) et 5 ; 3 → tâche 2 ; 4 → tâche 4 ; 5 → tâche 2.
