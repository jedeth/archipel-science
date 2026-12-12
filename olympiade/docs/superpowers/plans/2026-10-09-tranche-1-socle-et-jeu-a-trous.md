# Tranche 1 — socle déployé et jeu à trous : plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Livrer un exerciseur jouable sur téléphone, derrière une connexion par identifiant et mot de passe, avec le moteur symbolique, les gabarits des niveaux 1 à 4, le diagnostic d'erreurs, la saisie à trous et la progression enregistrée sur le serveur.

**Architecture:** Client complet en modules ES sans dépendance (moteur, gabarits, diagnostic, engin, stockage, interface), serveur Express d'une centaine de lignes qui reconnaît un compte et lit ou écrit son fichier JSON de progression. Chaque module se teste seul en Node avec `node:test`. Déploiement Docker derrière Traefik, sur le modèle de dev-aide.

**Tech Stack:** Node 20, modules ES, Express 5, cookie-session, bcryptjs, `node:test`. Côté client : HTML, CSS, JavaScript purs.

**Spec:** `docs/superpowers/specs/2026-10-09-exerciseur-algebre-design.md` (et le brief `docs/brief-exerciseur-algebre.md`).

## Global Constraints

- **Commentaires exhaustifs, en français, pour un débutant** (brief, règle 1) : chaque fichier commence par un bloc qui dit son rôle et sa place dans la lecture ; chaque fonction a un en-tête (ce qu'elle fait, pourquoi elle existe, ce qu'elle reçoit, ce qu'elle renvoie) ; toute ligne non triviale est commentée ; les choix de structure sont expliqués. Le code des tâches ci-dessous montre le minimum ; l'implémenteur **ajoute les commentaires** à ce niveau d'exigence avant de committer.
- **Noms en français** : fonctions, variables, fichiers, messages. Les codes d'erreur et de compétence sont ceux du brief (`DIST`, `DP_OUBLIE`…).
- **Aucune dépendance côté client** : pas de CDN, pas de police externe, pas de bibliothèque. Côté serveur, exactement : `express`, `cookie-session`, `bcryptjs`.
- **Aucune IA à l'exécution, aucune télémétrie.**
- **Modules ES partout** : `"type": "module"` dans `package.json`, `import`/`export` dans tous les fichiers, y compris les tests.
- **Un module n'importe que ceux d'en dessous** : `hasard` ← `moteur` ← `gabarits` ← `erreurs` ← `adaptatif` ← `interface` ; `stockage` ← `interface`. Rien de `client/js` n'importe le serveur.
- **Mobile d'abord** : gouttière 16 px, pas de défilement horizontal, `inputmode="numeric"`, thème clair et sombre par `prefers-color-scheme`, aucune horloge visible.
- **Jamais de perte** pour l'élève : rien dans le code ne retire une maîtrise, un niveau débloqué, ni ne reverrouille.
- **Signe moins typographique** `−` (U+2212) dans tout ce qui s'affiche ; `-` ASCII seulement dans les données.
- **Tests** : `npm test` lance `node --test` ; un fichier `test/<module>.test.js` par module ; les tirages aléatoires des tests utilisent une graine fixe.
- **Commits** : un par tâche au moins, message en français, en `git commit -F <fichier>` quand le message contient des accents graves, et terminé par `Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>`.

## Review Focus

1. **Un trou qui reçoit `-` ou un nombre à deux chiffres** : l'élève tape `-3` ou `12` sur un clavier d'ordinateur ; le signe doit basculer et le nombre rester lisible. Test ajouté dans la tâche 12.
2. **Une factorisation juste mais sous une autre forme que celle attendue** (`(x + 0)(3x + 4)` pour `3x² + 4x` via `(…)(…)`) : c'est juste mathématiquement, ne doit pas être `RECO_FORME`. Test ajouté dans la tâche 5.
3. **Deux erreurs connues qui produisent la même réponse fausse** (`CROISE_SIGNE` et `CROISE_SOMME` quand `ad = 2bc`) : le diagnostic doit nommer l'une des deux, jamais `CALCUL`. Test ajouté dans la tâche 7.
4. **Un fichier de progression corrompu ou vide sur le serveur** (`{}` ou JSON invalide) : la page doit démarrer sur une progression neuve, pas planter. Test ajouté dans la tâche 10.
5. **Un identifiant contenant `/` ou `..`** envoyé à la connexion : jamais un chemin de fichier. Test ajouté dans la tâche 11.

## Structure des fichiers

| Fichier | Responsabilité |
|---|---|
| `package.json`, `.gitignore`, `README.md` | squelette, scripts, chemin de lecture |
| `client/js/hasard.js` | générateur aléatoire à graine |
| `client/js/moteur.js` | polynômes, formes factorisées, affichage HTML |
| `client/js/gabarits.js` | `FORMES`, `NIVEAUX`, `LIBELLES_COMPETENCES`, `GABARITS`, tirage et construction d'un item |
| `client/js/erreurs.js` | `diagnostiquer(item, reponse)` |
| `client/js/adaptatif.js` | `CONFIG`, progression vide, maîtrise, déblocage, tirage, bilan |
| `client/js/stockage.js` | `creerStockage({ fetch, localStorage })` |
| `client/js/trous.js` | le composant de saisie : trous, boutons de forme, lecture |
| `client/js/interface.js` | la page : écrans, boucle de jeu, carte, réglages |
| `client/index.html`, `client/connexion.html`, `client/style.css` | les pages |
| `serveur.js` | `creerApplication(options)`, démarrage |
| `outils/compte.js` | création de compte et mot de passe en ligne de commande |
| `outils/sauvegarde.sh`, `Dockerfile`, `docker-compose.yml`, `.env.example` | déploiement |
| `test/*.test.js` | un fichier par module |

Par rapport à la spec, un fichier s'ajoute : `client/js/trous.js`, parce que le composant de saisie (trous, signes, formes) se lit seul et que `interface.js` resterait trop long.

---

### Task 1: Squelette du dépôt et générateur à graine

**Files:**
- Create: `package.json`, `.gitignore`, `README.md`, `data/.gitkeep`, `data/progression/.gitkeep`
- Create: `client/js/hasard.js`
- Test: `test/hasard.test.js`

**Interfaces:**
- Produces: `creerHasard(graine?) → { graine, entier(min, max), entierSauf(min, max, exclus), choisir(liste) }`. Même graine, même suite.

- [ ] **Step 1: Créer le squelette**

`package.json` :

```json
{
  "name": "algebre",
  "version": "0.1.0",
  "description": "Exerciseur de calcul algébrique : développer, factoriser, sans perdre.",
  "type": "module",
  "private": true,
  "scripts": {
    "start": "node serveur.js",
    "test": "node --test"
  },
  "engines": { "node": ">=20" }
}
```

`.gitignore` :

```
node_modules/
.env
data/comptes.json
data/progression/*.tmp
sauvegardes/
```

`README.md` (version courte, complétée en tâche 14) :

```markdown
# Algèbre — exerciseur de calcul algébrique

Développer, factoriser, sans jamais rien perdre. Pour un élève de 2nde, sur téléphone.

## Lancer les tests

    npm test

## Chemin de lecture conseillé

1. `client/js/hasard.js` — le générateur aléatoire à graine
2. `client/js/moteur.js` — les polynômes et leur affichage
3. `client/js/gabarits.js` — les exercices et leurs erreurs connues
4. `client/js/erreurs.js` — le diagnostic
5. `client/js/adaptatif.js` — qui choisit l'exercice suivant
6. `client/js/stockage.js` — où va la progression
7. `client/js/trous.js` puis `client/js/interface.js` — la page
8. `serveur.js` — ce que fait le serveur (presque rien)
```

Créer `data/.gitkeep` et `data/progression/.gitkeep` vides.

- [ ] **Step 2: Écrire le test du générateur**

`test/hasard.test.js` :

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerHasard } from '../client/js/hasard.js';

test('même graine, même suite', () => {
  const a = creerHasard(42);
  const b = creerHasard(42);
  const suiteA = Array.from({ length: 20 }, () => a.entier(-9, 9));
  const suiteB = Array.from({ length: 20 }, () => b.entier(-9, 9));
  assert.deepEqual(suiteA, suiteB);
});

test('graines différentes, suites différentes', () => {
  const a = creerHasard(1);
  const b = creerHasard(2);
  const suiteA = Array.from({ length: 20 }, () => a.entier(0, 1000));
  const suiteB = Array.from({ length: 20 }, () => b.entier(0, 1000));
  assert.notDeepEqual(suiteA, suiteB);
});

test('entier reste dans les bornes, bornes incluses', () => {
  const h = creerHasard(7);
  const vus = new Set();
  for (let i = 0; i < 2000; i++) {
    const v = h.entier(-2, 2);
    assert.ok(v >= -2 && v <= 2);
    vus.add(v);
  }
  assert.deepEqual([...vus].sort(), [-1, -2, 0, 1, 2].sort());
});

test('entierSauf évite les valeurs exclues', () => {
  const h = creerHasard(3);
  for (let i = 0; i < 500; i++) {
    const v = h.entierSauf(-9, 9, [0, 1]);
    assert.notEqual(v, 0);
    assert.notEqual(v, 1);
  }
});

test('choisir rend un élément de la liste', () => {
  const h = creerHasard(5);
  for (let i = 0; i < 100; i++) assert.ok(['a', 'b', 'c'].includes(h.choisir(['a', 'b', 'c'])));
});

test('sans graine, deux générateurs diffèrent', () => {
  const a = creerHasard();
  const b = creerHasard();
  assert.notEqual(a.graine, b.graine);
});
```

- [ ] **Step 3: Lancer le test, vérifier qu'il échoue**

Run: `cd /opt/algebre && npm test`
Expected: échec, module `hasard.js` introuvable.

- [ ] **Step 4: Écrire `client/js/hasard.js`**

```js
// client/js/hasard.js — un générateur de nombres aléatoires à graine.
//
// Pourquoi ne pas se contenter de Math.random() ? Parce qu'on veut parfois
// rejouer la même suite : dans les tests (cent tirages identiques à chaque
// exécution) et, plus tard, pour le défi hebdomadaire (même série d'exercices
// pour les deux comptes). Math.random() ne se règle pas ; celui-ci, oui.
//
// L'algorithme s'appelle mulberry32 : douze lignes, du domaine public, de
// qualité largement suffisante pour tirer des coefficients.

/**
 * Crée un générateur.
 * Reçoit : une graine entière (facultative ; sinon tirée au hasard).
 * Renvoie : un objet avec `graine`, `entier`, `entierSauf`, `choisir`.
 */
export function creerHasard(graine = Math.floor(Math.random() * 4294967296)) {
  let etat = graine >>> 0; // on force un entier non signé sur 32 bits

  // Le cœur de mulberry32 : renvoie un réel dans [0, 1[.
  function suivant() {
    etat = (etat + 0x6D2B79F5) >>> 0;
    let t = etat;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  return {
    graine,

    /** Entier entre min et max, bornes incluses. */
    entier(min, max) {
      return min + Math.floor(suivant() * (max - min + 1));
    },

    /** Comme `entier`, mais en retirant les valeurs de `exclus`. */
    entierSauf(min, max, exclus) {
      let valeur;
      do {
        valeur = this.entier(min, max);
      } while (exclus.includes(valeur));
      return valeur;
    },

    /** Un élément de `liste`, au hasard. */
    choisir(liste) {
      return liste[this.entier(0, liste.length - 1)];
    },
  };
}
```

- [ ] **Step 5: Lancer le test, vérifier qu'il passe**

Run: `cd /opt/algebre && npm test`
Expected: 6 tests passent.

- [ ] **Step 6: Commit**

```bash
cd /opt/algebre && git add -A && git commit -m "feat: squelette du dépôt et générateur aléatoire à graine" -m "Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 2: Moteur symbolique — polynômes

**Files:**
- Create: `client/js/moteur.js`
- Test: `test/moteur.test.js`

**Interfaces:**
- Produces: `MONOMES`, `polynome(coefficients) → forme canonique`, `ajouter(p, q)`, `soustraire(p, q)`, `multiplierParEntier(p, k)`, `multiplier(p, q)`, `carre(p)`, `egal(p, q)`, `estNul(p)`, `degre(p)`, `contenu(p)`. Un polynôme est `{ x2?, xy?, y2?, x?, y?, 1? : entier non nul }`.

- [ ] **Step 1: Écrire les tests**

`test/moteur.test.js` :

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  polynome, ajouter, soustraire, multiplierParEntier, multiplier, carre,
  egal, estNul, degre, contenu,
} from '../client/js/moteur.js';

test('polynome met en forme canonique : zéros omis', () => {
  assert.deepEqual(polynome({ x2: 0, x: 3, 1: -2 }), { x: 3, 1: -2 });
  assert.deepEqual(polynome({}), {});
});

test('polynome refuse un monôme inconnu ou un coefficient non entier', () => {
  assert.throws(() => polynome({ z: 1 }));
  assert.throws(() => polynome({ x: 1.5 }));
});

test('ajouter et soustraire', () => {
  assert.deepEqual(ajouter({ x: 3, 1: 1 }, { x: -3, 1: 4 }), { 1: 5 });
  assert.deepEqual(soustraire({ x2: 1 }, { x2: 1, x: 2 }), { x: -2 });
});

test('multiplierParEntier', () => {
  assert.deepEqual(multiplierParEntier({ x: 2, 1: -3 }, -2), { x: -4, 1: 6 });
  assert.deepEqual(multiplierParEntier({ x: 2 }, 0), {});
});

test('multiplier deux facteurs du premier degré', () => {
  // (2x + 3)(x − 1) = 2x² + x − 3
  assert.deepEqual(multiplier({ x: 2, 1: 3 }, { x: 1, 1: -1 }), { x2: 2, x: 1, 1: -3 });
  // (x + 2y)(x − 2y) = x² − 4y²
  assert.deepEqual(multiplier({ x: 1, y: 2 }, { x: 1, y: -2 }), { x2: 1, y2: -4 });
});

test('multiplier refuse un degré total supérieur à 2', () => {
  assert.throws(() => multiplier({ x2: 1 }, { x: 1 }));
});

test('carre', () => {
  assert.deepEqual(carre({ x: 2, 1: -3 }), { x2: 4, x: -12, 1: 9 });
  assert.deepEqual(carre({ x: 1, y: 3 }), { x2: 1, xy: 6, y2: 9 });
});

test('egal compare les formes canoniques', () => {
  assert.ok(egal({ x: 1, 1: 0 }, { x: 1 }));
  assert.ok(!egal({ x: 1 }, { x: -1 }));
  assert.ok(!egal({ x: 1 }, { x: 1, 1: 2 }));
});

test('estNul, degre, contenu', () => {
  assert.ok(estNul({ x: 0 }));
  assert.equal(degre({ x2: 1, 1: 4 }), 2);
  assert.equal(degre({ x: 1 }), 1);
  assert.equal(degre({ 1: 4 }), 0);
  assert.equal(degre({}), 0);
  assert.equal(contenu({ x: 6, 1: -9 }), 3);
  assert.equal(contenu({ x: 2, 1: 3 }), 1);
  assert.equal(contenu({}), 0);
});
```

- [ ] **Step 2: Lancer, vérifier l'échec**

Run: `cd /opt/algebre && node --test test/moteur.test.js`
Expected: échec, module introuvable.

- [ ] **Step 3: Écrire `client/js/moteur.js` (partie polynômes)**

```js
// client/js/moteur.js — le moteur symbolique minimal.
//
// Il sait représenter un polynôme de degré au plus 2 en x (et en y pour les
// gabarits à deux lettres), l'additionner, le multiplier, le mettre au carré,
// comparer deux polynômes, et l'afficher en HTML lisible. Il sait aussi
// manipuler une « forme factorisée » : une liste de facteurs qu'on peut
// développer.
//
// Choix central : un polynôme est un objet { monôme: coefficient } où les
// monômes sont des clés fixes. Un coefficient nul est ABSENT de l'objet.
// C'est la « forme canonique » : deux polynômes sont égaux si et seulement si
// leurs objets ont les mêmes clés avec les mêmes valeurs.

/** Les monômes connus, dans l'ordre d'affichage. */
export const MONOMES = ['x2', 'xy', 'y2', 'x', 'y', '1'];

/** Le degré de chaque monôme : sert à refuser un produit de degré > 2. */
const DEGRE = { x2: 2, xy: 2, y2: 2, x: 1, y: 1, 1: 0 };

/** Produit de deux monômes de degré 1 (le reste se déduit). */
const PRODUIT_DEGRE_1 = { 'x·x': 'x2', 'x·y': 'xy', 'y·x': 'xy', 'y·y': 'y2' };

/** Le produit de deux monômes, ou une erreur si le degré dépasse 2. */
function produitMonomes(m, n) {
  if (m === '1') return n;
  if (n === '1') return m;
  if (DEGRE[m] + DEGRE[n] > 2) throw new Error(`Degré trop grand : ${m} × ${n}`);
  return PRODUIT_DEGRE_1[`${m}·${n}`];
}

/**
 * Construit un polynôme en forme canonique.
 * Reçoit : un objet { monôme: coefficient entier } (zéros tolérés).
 * Renvoie : un nouvel objet, sans les zéros. Lève une erreur si un monôme est
 * inconnu ou un coefficient non entier : mieux vaut planter tôt que calculer faux.
 */
export function polynome(coefficients = {}) {
  const resultat = {};
  for (const [monome, coefficient] of Object.entries(coefficients)) {
    if (!MONOMES.includes(monome)) throw new Error(`Monôme inconnu : ${monome}`);
    if (!Number.isInteger(coefficient)) throw new Error(`Coefficient non entier pour ${monome} : ${coefficient}`);
    if (coefficient !== 0) resultat[monome] = coefficient;
  }
  return resultat;
}

export function ajouter(p, q) {
  const somme = { ...p };
  for (const [monome, coefficient] of Object.entries(q)) {
    somme[monome] = (somme[monome] || 0) + coefficient;
  }
  return polynome(somme);
}

export function multiplierParEntier(p, k) {
  const produit = {};
  for (const [monome, coefficient] of Object.entries(p)) produit[monome] = coefficient * k;
  return polynome(produit);
}

export function soustraire(p, q) {
  return ajouter(p, multiplierParEntier(q, -1));
}

export function multiplier(p, q) {
  const produit = {};
  for (const [m, c] of Object.entries(p)) {
    for (const [n, d] of Object.entries(q)) {
      const monome = produitMonomes(m, n);
      produit[monome] = (produit[monome] || 0) + c * d;
    }
  }
  return polynome(produit);
}

export function carre(p) {
  return multiplier(p, p);
}

export function egal(p, q) {
  const a = polynome(p);
  const b = polynome(q);
  const clesA = Object.keys(a);
  return clesA.length === Object.keys(b).length && clesA.every((m) => a[m] === b[m]);
}

export function estNul(p) {
  return Object.keys(polynome(p)).length === 0;
}

export function degre(p) {
  return Math.max(0, ...Object.keys(polynome(p)).map((m) => DEGRE[m]));
}

/** Le PGCD des valeurs absolues des coefficients ; 0 pour le polynôme nul. */
export function contenu(p) {
  const pgcd = (a, b) => (b === 0 ? a : pgcd(b, a % b));
  return Object.values(polynome(p)).reduce((acc, c) => pgcd(acc, Math.abs(c)), 0);
}
```

- [ ] **Step 4: Lancer, vérifier que tout passe**

Run: `cd /opt/algebre && npm test`
Expected: tous les tests passent.

- [ ] **Step 5: Commit**

```bash
cd /opt/algebre && git add -A && git commit -m "feat(moteur): polynômes en forme canonique et opérations" -m "Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 3: Moteur symbolique — formes factorisées et affichage

**Files:**
- Modify: `client/js/moteur.js` (ajout en fin de fichier)
- Test: `test/moteur.test.js` (ajout)

**Interfaces:**
- Produces: `facteur(base, exposant = 1) → { base: entier | polynôme, exposant }`, `developper(forme) → polynôme` (une forme est un tableau de facteurs), `analyserForme(forme) → { entier, facteurs, contenuRestant }`, `estFactorisee(forme) → bool`, `MOINS`, `monomeHtml(m)`, `versHtml(polynôme | forme) → string`.

- [ ] **Step 1: Ajouter les tests**

À la fin de `test/moteur.test.js` (compléter l'import en tête avec `facteur, developper, analyserForme, estFactorisee, versHtml, monomeHtml, MOINS`) :

```js
test('developper une forme', () => {
  // −2(3x − 4) = −6x + 8
  assert.deepEqual(developper([facteur(-2), facteur({ x: 3, 1: -4 })]), { x: -6, 1: 8 });
  // (2x + 3)² = 4x² + 12x + 9
  assert.deepEqual(developper([facteur({ x: 2, 1: 3 }, 2)]), { x2: 4, x: 12, 1: 9 });
  // 2x(3x + 4) = 6x² + 8x
  assert.deepEqual(developper([facteur(2), facteur({ x: 1 }), facteur({ x: 3, 1: 4 })]), { x2: 6, x: 8 });
});

test('analyserForme sépare l’entier, les facteurs, et repère un contenu restant', () => {
  const a = analyserForme([facteur(2), facteur({ x: 9, 1: 12 })]);
  assert.equal(a.entier, 2);
  assert.equal(a.facteurs.length, 1);
  assert.equal(a.contenuRestant, true);
  const b = analyserForme([facteur({ x: 0, 1: 2 }), facteur({ x: 3, 1: 4 })]);
  assert.equal(b.entier, 2); // un facteur constant compte comme entier
  assert.equal(b.facteurs.length, 1);
  assert.equal(b.contenuRestant, false);
  const c = analyserForme([facteur({ x: 1, 1: 3 }, 2)]);
  assert.equal(c.facteurs.length, 2); // l'exposant compte pour deux
});

test('estFactorisee', () => {
  assert.ok(estFactorisee([facteur(2), facteur({ x: 3, 1: 4 })]));
  assert.ok(estFactorisee([facteur(-2), facteur({ x: -3, 1: -4 })]));
  assert.ok(!estFactorisee([facteur(1), facteur({ x: 6, 1: 8 })]));
  assert.ok(!estFactorisee([facteur(2), facteur({ x: 9, 1: 12 })])); // 2(9x + 12) : il reste 3
  assert.ok(estFactorisee([facteur({ x: 1, 1: 3 }, 2)]));
  assert.ok(estFactorisee([facteur({ x: 1 }), facteur({ x: 3, 1: 4 })]));
  assert.ok(estFactorisee([facteur({ x: 0, 1: 2 }), facteur({ x: 3, 1: 4 })])); // (0x + 2)(3x + 4)
  assert.ok(!estFactorisee([facteur(0), facteur({ x: 3, 1: 4 })]));
});

test('versHtml d’un polynôme', () => {
  assert.equal(versHtml({ x2: 3, x: -5, 1: 2 }), `3x<sup>2</sup> ${MOINS} 5x + 2`);
  assert.equal(versHtml({ x: 1, 1: -1 }), `x ${MOINS} 1`);
  assert.equal(versHtml({ x: -1, 1: 3 }), `${MOINS}x + 3`);
  assert.equal(versHtml({ x2: 1, y2: -4 }), `x<sup>2</sup> ${MOINS} 4y<sup>2</sup>`);
  assert.equal(versHtml({ x2: 1, xy: 6, y2: 9 }), 'x<sup>2</sup> + 6xy + 9y<sup>2</sup>');
  assert.equal(versHtml({}), '0');
  assert.equal(versHtml({ 1: -7 }), `${MOINS}7`);
});

test('versHtml d’une forme', () => {
  assert.equal(versHtml([facteur(-2), facteur({ x: 3, 1: -4 })]), `${MOINS}2(3x ${MOINS} 4)`);
  assert.equal(versHtml([facteur(-1), facteur({ x: 3, 1: -4 })]), `${MOINS}(3x ${MOINS} 4)`);
  assert.equal(versHtml([facteur({ x: 2, 1: 3 }, 2)]), '(2x + 3)<sup>2</sup>');
  assert.equal(versHtml([facteur(2), facteur({ x: 1 }), facteur({ x: 3, 1: 4 })]), '2x(3x + 4)');
  assert.equal(versHtml([facteur({ x: 1, 1: 3 }), facteur({ x: 1, 1: -3 })]), `(x + 3)(x ${MOINS} 3)`);
  assert.equal(versHtml([facteur(1), facteur({ x: 1, 1: 3 })]), '(x + 3)');
});

test('monomeHtml', () => {
  assert.equal(monomeHtml('x2'), 'x<sup>2</sup>');
  assert.equal(monomeHtml('1'), '');
});
```

- [ ] **Step 2: Lancer, vérifier l'échec**

Run: `cd /opt/algebre && node --test test/moteur.test.js`
Expected: échec, `facteur` n'est pas exporté.

- [ ] **Step 3: Compléter `client/js/moteur.js`**

Ajouter en fin de fichier :

```js
// ── Formes factorisées ───────────────────────────────────────────────────────
// Une forme est un tableau de facteurs. Un facteur est { base, exposant } où
// base est un entier (facteur numérique) ou un polynôme, et exposant vaut 1 ou 2.
// Exemple : −2(3x − 4) → [ { base: -2, exposant: 1 }, { base: {x:3, 1:-4}, exposant: 1 } ]

export function facteur(base, exposant = 1) {
  return { base: Number.isInteger(base) ? base : polynome(base), exposant };
}

/** Le polynôme de base d'un facteur, qu'il soit entier ou polynôme. */
function baseEnPolynome(f) {
  return Number.isInteger(f.base) ? polynome({ 1: f.base }) : f.base;
}

export function developper(forme) {
  let resultat = polynome({ 1: 1 });
  for (const f of forme) {
    for (let i = 0; i < f.exposant; i++) resultat = multiplier(resultat, baseEnPolynome(f));
  }
  return resultat;
}

/**
 * Décompose une forme pour juger si elle est « vraiment » factorisée.
 * Renvoie : { entier, facteurs, contenuRestant } où `entier` est le produit de
 * tous les facteurs constants, `facteurs` la liste des facteurs non constants
 * (répétés selon l'exposant), et `contenuRestant` vaut vrai si l'un d'eux a
 * encore un diviseur commun > 1 (comme 9x + 12, dont on peut sortir 3).
 */
export function analyserForme(forme) {
  let entier = 1;
  const facteurs = [];
  let contenuRestant = false;
  for (const f of forme) {
    const base = baseEnPolynome(f);
    for (let i = 0; i < f.exposant; i++) {
      if (degre(base) === 0) {
        entier *= base['1'] || 0;
      } else {
        if (contenu(base) > 1) contenuRestant = true;
        facteurs.push(base);
      }
    }
  }
  return { entier, facteurs, contenuRestant };
}

/**
 * Une forme est factorisée si elle est un vrai produit : soit au moins deux
 * facteurs non constants, soit un facteur non constant multiplié par un entier
 * autre que 0, 1 et −1 ; et dans tous les cas sans contenu restant.
 */
export function estFactorisee(forme) {
  const { entier, facteurs, contenuRestant } = analyserForme(forme);
  if (contenuRestant || entier === 0) return false;
  if (facteurs.length >= 2) return true;
  return facteurs.length === 1 && Math.abs(entier) >= 2;
}

// ── Affichage ────────────────────────────────────────────────────────────────

/** Le signe moins typographique, pour l'affichage uniquement. */
export const MOINS = '−';

export function monomeHtml(m) {
  return { x2: 'x<sup>2</sup>', xy: 'xy', y2: 'y<sup>2</sup>', x: 'x', y: 'y', 1: '' }[m];
}

/** Un terme sans son signe : « 3x », « x », « 7 ». */
function termeHtml(coefficient, monome) {
  const absolu = Math.abs(coefficient);
  const nombre = absolu === 1 && monome !== '1' ? '' : String(absolu);
  return nombre + monomeHtml(monome);
}

function polynomeHtml(p) {
  const presents = MONOMES.filter((m) => m in p);
  if (presents.length === 0) return '0';
  return presents
    .map((m, i) => {
      const c = p[m];
      if (i === 0) return (c < 0 ? MOINS : '') + termeHtml(c, m);
      return ` ${c < 0 ? MOINS : '+'} ${termeHtml(c, m)}`;
    })
    .join('');
}

function formeHtml(forme) {
  return forme
    .map((f) => {
      let corps;
      if (Number.isInteger(f.base)) {
        if (f.base === 1) corps = '';
        else if (f.base === -1) corps = MOINS;
        else corps = (f.base < 0 ? MOINS : '') + Math.abs(f.base);
      } else {
        const monomes = Object.keys(f.base);
        const simple = monomes.length === 1 && monomes[0] !== '1' && f.base[monomes[0]] === 1;
        corps = simple ? polynomeHtml(f.base) : `(${polynomeHtml(f.base)})`;
      }
      return f.exposant === 2 ? `${corps}<sup>2</sup>` : corps;
    })
    .join('');
}

/** Affiche un polynôme ou une forme (un tableau) en HTML lisible. */
export function versHtml(objet) {
  return Array.isArray(objet) ? formeHtml(objet) : polynomeHtml(polynome(objet));
}
```

- [ ] **Step 4: Lancer, vérifier que tout passe**

Run: `cd /opt/algebre && npm test`
Expected: tous les tests passent.

- [ ] **Step 5: Commit**

```bash
cd /opt/algebre && git add -A && git commit -m "feat(moteur): formes factorisées, développement et affichage HTML" -m "Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 4: Gabarits — socle, formes, niveaux, niveau 1

**Files:**
- Create: `client/js/gabarits.js`
- Test: `test/gabarits.test.js`

**Interfaces:**
- Consumes: `moteur.js` (`polynome`, `facteur`, `carre`, `multiplier`, `versHtml`, `MOINS`), `hasard.js`.
- Produces:
  - `LIBELLES_COMPETENCES` : `{ CODE: 'libellé pour un élève' }`.
  - `NIVEAUX` : `[{ numero, titre, competences: [codes] }]`.
  - `FORMES` : `{ id: { libelle, trous: [noms], motif: [jetons], assembler(coefficients, second) → forme } }`. Les jetons de `motif` : `'$k'` est un trou nommé `k`, `'S'` est le monôme du second terme (`''` ou `y`), `'²'` un exposant, le reste du texte.
  - `GABARITS` : liste de gabarits `{ id, niveau, sens, competences, tirer(hasard, options), construire(coefficients) → { enonce, attendu, structure, forme, second }, erreursConnues(item), correction(item) }`.
  - `gabaritParId(id)`, `tirerItem(gabarit, hasard, options = {})`, `construireItem(idGabarit, coefficients)`.
  - Un **item** : `{ gabarit, niveau, sens, competences, coefficients, enonce, attendu, structure, forme, second, mode: 'trous' }`. Pour `developper` : `enonce` est une forme, `attendu` un polynôme, `structure` la liste des monômes à remplir. Pour `factoriser` : `enonce` est un polynôme, `attendu` est `{ forme, coefficients, facteurs }`, `forme` l'identifiant de la forme attendue.
  - Une **erreur connue** : `{ reponse, code, message }` où `reponse` est un polynôme (sens `developper`) ou `{ forme, coefficients }` (sens `factoriser`).
  - `nombreHtml(n)` : `−3` avec le moins typographique, pour les messages.

- [ ] **Step 1: Écrire les tests du socle et du niveau 1**

`test/gabarits.test.js` :

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerHasard } from '../client/js/hasard.js';
import { egal, developper, versHtml } from '../client/js/moteur.js';
import {
  FORMES, NIVEAUX, LIBELLES_COMPETENCES, GABARITS, gabaritParId, tirerItem, construireItem,
} from '../client/js/gabarits.js';

test('chaque niveau ne cite que des compétences libellées', () => {
  for (const niveau of NIVEAUX) {
    for (const code of niveau.competences) assert.ok(LIBELLES_COMPETENCES[code], code);
  }
});

test('chaque gabarit a un identifiant unique et un niveau connu', () => {
  const ids = GABARITS.map((g) => g.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const g of GABARITS) {
    assert.ok(NIVEAUX.some((n) => n.numero === g.niveau), g.id);
    for (const code of g.competences) assert.ok(LIBELLES_COMPETENCES[code], `${g.id} : ${code}`);
  }
});

test('les formes assemblent ce que leur motif annonce', () => {
  const k = FORMES.k.assembler({ k: -2, a: 3, b: -4 }, '1');
  assert.equal(versHtml(k), `−2(3x − 4)`);
  const carre = FORMES.carre.assembler({ a: 2, b: 3 }, 'y');
  assert.deepEqual(developper(carre), { x2: 4, xy: 12, y2: 9 });
  const diff = FORMES.diff.assembler({ a: 1, b: 3, c: 1, d: 3 }, '1');
  assert.deepEqual(developper(diff), { x2: 1, 1: -9 });
  const kx = FORMES.kx.assembler({ k: 2, a: 3, b: 4 }, '1');
  assert.deepEqual(developper(kx), { x2: 6, x: 8 });
  for (const forme of Object.values(FORMES)) {
    const trousDuMotif = forme.motif.filter((j) => j.startsWith('$')).map((j) => j.slice(1));
    assert.deepEqual([...new Set(trousDuMotif)], forme.trous);
  }
});

test('un item se rejoue depuis son gabarit et ses coefficients', () => {
  const h = creerHasard(11);
  for (const g of GABARITS) {
    const item = tirerItem(g, h);
    const rejoue = construireItem(item.gabarit, item.coefficients);
    assert.deepEqual(rejoue, item, g.id);
  }
});

// ── Vérification générique : cent tirages par gabarit ───────────────────────
// Pour chaque gabarit : les erreurs connues ne coïncident jamais avec la
// réponse juste, et un développement a toujours une structure.
for (const g of GABARITS) {
  test(`${g.id} : cent tirages sains`, () => {
    const h = creerHasard(100);
    for (let i = 0; i < 100; i++) {
      const palier = 1 + (i % 3);
      const item = tirerItem(g, h, { palier });
      if (item.sens === 'developper') {
        assert.ok(Array.isArray(item.structure) && item.structure.length > 0);
        for (const e of g.erreursConnues(item)) {
          assert.ok(!egal(e.reponse, item.attendu), `${g.id} ${e.code} coïncide avec la réponse juste`);
        }
      } else {
        assert.ok(FORMES[item.forme], `${g.id} : forme ${item.forme}`);
        assert.ok(egal(developper(item.attendu.facteurs), item.enonce), `${g.id} : l'attendu ne redonne pas l'énoncé`);
        for (const e of g.erreursConnues(item)) {
          const developpe = developper(FORMES[e.reponse.forme].assembler(e.reponse.coefficients, item.second));
          assert.ok(!egal(developpe, item.enonce), `${g.id} ${e.code} coïncide avec la réponse juste`);
        }
      }
      assert.ok(g.correction(item).length >= 1);
    }
  });
}

// ── Niveau 1 ────────────────────────────────────────────────────────────────
test('N1_DIST_DEV : plages et réponse', () => {
  const h = creerHasard(1);
  for (let i = 0; i < 100; i++) {
    const item = tirerItem(gabaritParId('N1_DIST_DEV'), h);
    const { k, a, b } = item.coefficients;
    assert.ok(k >= -9 && k <= 9 && k !== 0 && k !== 1);
    assert.ok(a >= 1 && a <= 9);
    assert.ok(b >= -9 && b <= 9 && b !== 0);
    assert.deepEqual(item.attendu, { x: k * a, 1: k * b });
    assert.deepEqual(item.structure, ['x', '1']);
  }
});

test('N1_DIST_DEV : erreurs connues', () => {
  const item = construireItem('N1_DIST_DEV', { k: 3, a: 2, b: -5 });
  const erreurs = gabaritParId('N1_DIST_DEV').erreursConnues(item);
  const parCode = Object.fromEntries(erreurs.map((e) => [e.code, e.reponse]));
  assert.deepEqual(parCode.DIST_PARTIELLE, { x: 6, 1: -5 });
  assert.deepEqual(parCode.SIGNE_MANGE, { x: 6, 1: 15 });
});

test('N1_SIGNE_DEV : k négatif, b négatif dans l’énoncé', () => {
  const h = creerHasard(2);
  for (let i = 0; i < 100; i++) {
    const item = tirerItem(gabaritParId('N1_SIGNE_DEV'), h);
    const { k, a, b } = item.coefficients;
    assert.ok(k <= -1 && k >= -9);
    assert.ok(a >= 1 && a <= 9);
    assert.ok(b <= -1 && b >= -9);
    assert.ok(versHtml(item.enonce).startsWith('−'));
  }
});
```

- [ ] **Step 2: Lancer, vérifier l'échec**

Run: `cd /opt/algebre && node --test test/gabarits.test.js`
Expected: échec, module introuvable.

- [ ] **Step 3: Écrire `client/js/gabarits.js`**

```js
// client/js/gabarits.js — les exercices, décrits par des gabarits.
//
// Un gabarit ne contient pas un exercice : il sait en fabriquer une infinité.
// Il porte le niveau, les compétences entraînées, les plages de coefficients,
// et surtout la TABLE DES ERREURS CONNUES : à partir des coefficients tirés,
// il sait calculer la réponse fausse que produit chaque erreur typique, pour
// que le diagnostic la nomme.
//
// Lecture conseillée : d'abord FORMES et NIVEAUX, puis le niveau 1, qui est le
// plus simple, puis les autres niveaux, qui suivent le même moule.

import { polynome, facteur, carre, multiplier, versHtml, MOINS } from './moteur.js';

// ── Libellés et niveaux ──────────────────────────────────────────────────────

export const LIBELLES_COMPETENCES = {
  DIST: 'la distributivité',
  SIGNE: 'le signe devant la parenthèse',
  DOUBLE: 'la double distributivité',
  FACT_COMMUN: 'le facteur commun',
  IR_CARRE_PLUS: '(a + b)²',
  IR_CARRE_MOINS: '(a − b)²',
  IR_DIFF: '(a + b)(a − b)',
};

export const NIVEAUX = [
  { numero: 1, titre: 'Distributivité simple', competences: ['DIST', 'SIGNE'] },
  { numero: 2, titre: 'Double distributivité', competences: ['DOUBLE', 'SIGNE'] },
  { numero: 3, titre: 'Facteur commun', competences: ['FACT_COMMUN'] },
  { numero: 4, titre: 'Identités remarquables', competences: ['IR_CARRE_PLUS', 'IR_CARRE_MOINS', 'IR_DIFF'] },
];

// ── Les formes de factorisation ──────────────────────────────────────────────
// `second` est le monôme que multiplie le second terme de chaque parenthèse :
// '1' d'habitude (3x + 4), 'y' pour les gabarits à deux lettres (3x + 4y).

/** Le facteur linéaire ax + b·second. */
function lineaire(a, b, second) {
  return facteur({ x: a, [second]: b });
}

export const FORMES = {
  k: {
    libelle: 'k(…)',
    trous: ['k', 'a', 'b'],
    motif: ['$k', '(', '$a', 'x', ' + ', '$b', 'S', ')'],
    assembler: (c, s) => [facteur(c.k), lineaire(c.a, c.b, s)],
  },
  x: {
    libelle: 'x(…)',
    trous: ['a', 'b'],
    motif: ['x', '(', '$a', 'x', ' + ', '$b', 'S', ')'],
    assembler: (c, s) => [facteur({ x: 1 }), lineaire(c.a, c.b, s)],
  },
  kx: {
    libelle: 'kx(…)',
    trous: ['k', 'a', 'b'],
    motif: ['$k', 'x', '(', '$a', 'x', ' + ', '$b', 'S', ')'],
    assembler: (c, s) => [facteur(c.k), facteur({ x: 1 }), lineaire(c.a, c.b, s)],
  },
  carre: {
    libelle: '(…)²',
    trous: ['a', 'b'],
    motif: ['(', '$a', 'x', ' + ', '$b', 'S', ')', '²'],
    assembler: (c, s) => [facteur({ x: c.a, [s]: c.b }, 2)],
  },
  produit: {
    libelle: '(…)(…)',
    trous: ['a', 'b', 'c', 'd'],
    motif: ['(', '$a', 'x', ' + ', '$b', 'S', ')', '(', '$c', 'x', ' + ', '$d', 'S', ')'],
    assembler: (c, s) => [lineaire(c.a, c.b, s), lineaire(c.c, c.d, s)],
  },
  diff: {
    libelle: '(… + …)(… − …)',
    trous: ['a', 'b', 'c', 'd'],
    motif: ['(', '$a', 'x', ' + ', '$b', 'S', ')', '(', '$c', 'x', ' − ', '$d', 'S', ')'],
    assembler: (c, s) => [lineaire(c.a, c.b, s), lineaire(c.c, -c.d, s)],
  },
};

// ── Petits outils partagés par les gabarits ─────────────────────────────────

/** « −3 » avec le moins typographique, pour les messages. */
export function nombreHtml(n) {
  return n < 0 ? `${MOINS}${Math.abs(n)}` : String(n);
}

/** Un nombre entre parenthèses s'il est négatif : « (−3) », sinon « 3 ». */
function entreParentheses(n) {
  return n < 0 ? `(${nombreHtml(n)})` : String(n);
}

function pgcd(a, b) {
  return b === 0 ? Math.abs(a) : pgcd(b, a % b);
}

/** La structure de réponse d'un développement de degré 2 selon la lettre. */
function structureDegre2(second) {
  return second === 'y' ? ['x2', 'xy', 'y2'] : ['x2', 'x', '1'];
}

// ── Niveau 1 : distributivité simple ─────────────────────────────────────────
// Les deux gabarits partagent construction, erreurs et correction : seul le
// tirage change (le second force un k négatif et un b négatif, le « signe mangé »).

const distributivite = {
  construire({ k, a, b }) {
    return {
      enonce: [facteur(k), facteur({ x: a, 1: b })],
      attendu: polynome({ x: k * a, 1: k * b }),
      structure: ['x', '1'],
      forme: null,
      second: '1',
    };
  },
  erreursConnues(item) {
    const { k, a, b } = item.coefficients;
    return [
      {
        reponse: polynome({ x: k * a, 1: b }),
        code: 'DIST_PARTIELLE',
        message: `${nombreHtml(k)} multiplie les deux termes de la parenthèse, pas seulement ${a}x. Ici : ${nombreHtml(k)} × ${entreParentheses(b)} = ${nombreHtml(k * b)}.`,
      },
      {
        reponse: polynome({ x: k * a, 1: -k * b }),
        code: 'SIGNE_MANGE',
        message: `Attention au signe du second terme : ${nombreHtml(k)} × ${entreParentheses(b)} = ${nombreHtml(k * b)}.`,
      },
    ];
  },
  correction(item) {
    const { k, a, b } = item.coefficients;
    return [
      `${versHtml(item.enonce)} = ${nombreHtml(k)} × ${a}x + ${nombreHtml(k)} × ${entreParentheses(b)}`,
      `= ${versHtml(item.attendu)}`,
    ];
  },
};

const N1_DIST_DEV = {
  id: 'N1_DIST_DEV',
  niveau: 1,
  sens: 'developper',
  competences: ['DIST', 'SIGNE'],
  tirer(h) {
    return { k: h.entierSauf(-9, 9, [0, 1]), a: h.entier(1, 9), b: h.entierSauf(-9, 9, [0]) };
  },
  ...distributivite,
};

const N1_SIGNE_DEV = {
  id: 'N1_SIGNE_DEV',
  niveau: 1,
  sens: 'developper',
  competences: ['SIGNE', 'DIST'],
  tirer(h) {
    const k = h.entier(0, 1) === 0 ? -1 : h.entier(-9, -2);
    return { k, a: h.entier(1, 9), b: -h.entier(1, 9) };
  },
  ...distributivite,
};

// ── Liste et fonctions d'accès ───────────────────────────────────────────────

export const GABARITS = [N1_DIST_DEV, N1_SIGNE_DEV];

export function gabaritParId(id) {
  const g = GABARITS.find((x) => x.id === id);
  if (!g) throw new Error(`Gabarit inconnu : ${id}`);
  return g;
}

/** Fabrique l'item complet à partir d'un gabarit et de coefficients. */
export function construireItem(idGabarit, coefficients) {
  const g = gabaritParId(idGabarit);
  const construit = g.construire(coefficients);
  return {
    gabarit: g.id,
    niveau: g.niveau,
    sens: g.sens,
    competences: g.competences,
    coefficients,
    ...construit,
    mode: 'trous',
  };
}

/** Tire des coefficients puis construit l'item. `options.palier` sert au niveau 4. */
export function tirerItem(gabarit, hasard, options = {}) {
  return construireItem(gabarit.id, gabarit.tirer(hasard, options));
}
```

- [ ] **Step 4: Lancer, vérifier que tout passe**

Run: `cd /opt/algebre && npm test`
Expected: tous les tests passent (les tests génériques ne couvrent pour l'instant que les deux gabarits du niveau 1).

- [ ] **Step 5: Commit**

```bash
cd /opt/algebre && git add -A && git commit -m "feat(gabarits): formes, niveaux, et le niveau 1" -m "Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 5: Diagnostic d'erreurs

**Files:**
- Create: `client/js/erreurs.js`
- Test: `test/erreurs.test.js`

**Interfaces:**
- Consumes: `gabarits.js` (`FORMES`, `gabaritParId`, `construireItem`), `moteur.js`.
- Produces: `diagnostiquer(item, reponse) → { juste: true } | { juste: false, code, message, correction: [lignes] }`. `reponse` est un polynôme pour `developper`, `{ forme, coefficients }` pour `factoriser`. Codes génériques : `CALCUL`, `FACT_INCOMPLETE`, `RECO_FORME`. `MESSAGE_CALCUL`, `assembler(item, reponse) → forme`.

L'ordre des vérifications (il précise la spec, §4) :

1. développement : égal à l'attendu → juste ; sinon la première erreur connue égale ; sinon `CALCUL` ;
2. factorisation : on assemble la forme et on la développe ; si elle redonne l'énoncé et qu'elle est factorisée (`estFactorisee`) → juste **quelle que soit la forme choisie** ; si elle redonne l'énoncé sans être factorisée → `FACT_INCOMPLETE` ; sinon la première erreur connue de même forme dont le développement est égal ; sinon, si la forme choisie n'est pas celle attendue → `RECO_FORME` ; sinon `CALCUL`.

- [ ] **Step 1: Écrire les tests**

`test/erreurs.test.js` :

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerHasard } from '../client/js/hasard.js';
import { GABARITS, construireItem, tirerItem } from '../client/js/gabarits.js';
import { diagnostiquer, MESSAGE_CALCUL } from '../client/js/erreurs.js';

test('développement juste', () => {
  const item = construireItem('N1_DIST_DEV', { k: 3, a: 2, b: -5 });
  assert.deepEqual(diagnostiquer(item, { x: 6, 1: -15 }), { juste: true });
});

test('développement : erreur nommée, avec correction', () => {
  const item = construireItem('N1_DIST_DEV', { k: 3, a: 2, b: -5 });
  const d = diagnostiquer(item, { x: 6, 1: 15 });
  assert.equal(d.juste, false);
  assert.equal(d.code, 'SIGNE_MANGE');
  assert.ok(d.message.length > 10);
  assert.ok(Array.isArray(d.correction) && d.correction.length >= 1);
});

test('développement : erreur inconnue → CALCUL', () => {
  const item = construireItem('N1_DIST_DEV', { k: 3, a: 2, b: -5 });
  const d = diagnostiquer(item, { x: 7, 1: -15 });
  assert.equal(d.code, 'CALCUL');
  assert.equal(d.message, MESSAGE_CALCUL);
});

// Les tests de factorisation s'appuient sur un gabarit factice, pour ne pas
// dépendre des gabarits du niveau 3 (tâche 7). Il est enregistré dans GABARITS
// le temps du test.
const FACTICE = {
  id: 'TEST_FACT',
  niveau: 3,
  sens: 'factoriser',
  competences: ['FACT_COMMUN'],
  tirer: () => ({ k: 2, a: 3, b: 4 }),
  construire({ k, a, b }) {
    return {
      enonce: { x: k * a, 1: k * b },
      attendu: { forme: 'k', coefficients: { k, a, b }, facteurs: [{ base: k, exposant: 1 }, { base: { x: a, 1: b }, exposant: 1 }] },
      structure: null,
      forme: 'k',
      second: '1',
    };
  },
  erreursConnues: () => [
    { reponse: { forme: 'k', coefficients: { k: 2, a: 3, b: -4 } }, code: 'FACT_RESTE_FAUX', message: 'signe' },
  ],
  correction: () => ['ligne'],
};
GABARITS.push(FACTICE);
const itemFact = construireItem('TEST_FACT', { k: 2, a: 3, b: 4 }); // 6x + 8

test('factorisation juste', () => {
  assert.deepEqual(diagnostiquer(itemFact, { forme: 'k', coefficients: { k: 2, a: 3, b: 4 } }), { juste: true });
  assert.deepEqual(diagnostiquer(itemFact, { forme: 'k', coefficients: { k: -2, a: -3, b: -4 } }), { juste: true });
});

test('factorisation juste sous une autre forme reste juste', () => {
  // (0x + 2)(3x + 4) = 6x + 8 : c'est factorisé, même si la forme n'est pas celle attendue
  assert.deepEqual(diagnostiquer(itemFact, { forme: 'produit', coefficients: { a: 0, b: 2, c: 3, d: 4 } }), { juste: true });
});

test('factorisation égale mais incomplète → FACT_INCOMPLETE', () => {
  const d = diagnostiquer(itemFact, { forme: 'k', coefficients: { k: 1, a: 6, b: 8 } });
  assert.equal(d.code, 'FACT_INCOMPLETE');
  const item18 = construireItem('TEST_FACT', { k: 6, a: 3, b: 4 }); // 18x + 24
  assert.equal(diagnostiquer(item18, { forme: 'k', coefficients: { k: 2, a: 9, b: 12 } }).code, 'FACT_INCOMPLETE');
});

test('factorisation : erreur connue de même forme', () => {
  assert.equal(diagnostiquer(itemFact, { forme: 'k', coefficients: { k: 2, a: 3, b: -4 } }).code, 'FACT_RESTE_FAUX');
});

test('factorisation : mauvaise forme sans erreur connue → RECO_FORME', () => {
  const d = diagnostiquer(itemFact, { forme: 'carre', coefficients: { a: 1, b: 1 } });
  assert.equal(d.code, 'RECO_FORME');
  assert.ok(d.message.includes('k(…)'));
});

test('factorisation : bonne forme, calcul faux → CALCUL', () => {
  assert.equal(diagnostiquer(itemFact, { forme: 'k', coefficients: { k: 2, a: 3, b: 5 } }).code, 'CALCUL');
});

test('factorisation : forme inconnue → erreur franche', () => {
  assert.throws(() => diagnostiquer(itemFact, { forme: 'inconnue', coefficients: {} }));
});

// ── Vérification générique : chaque erreur connue est reconnue ──────────────
for (const g of GABARITS) {
  test(`${g.id} : chaque erreur connue est nommée sur cent tirages`, () => {
    const h = creerHasard(200);
    for (let i = 0; i < 100; i++) {
      const item = tirerItem(g, h, { palier: 1 + (i % 3) });
      const erreurs = g.erreursConnues(item);
      for (const e of erreurs) {
        const d = diagnostiquer(item, e.reponse);
        assert.equal(d.juste, false, `${g.id} ${e.code} jugée juste`);
        // Deux erreurs peuvent produire la même réponse fausse : on accepte
        // alors que l'une ou l'autre soit nommée, jamais CALCUL.
        assert.notEqual(d.code, 'CALCUL', `${g.id} ${e.code} non reconnue`);
        assert.ok(erreurs.some((autre) => autre.code === d.code), `${g.id} : ${d.code} inattendu pour ${e.code}`);
      }
    }
  });
}
```

- [ ] **Step 2: Lancer, vérifier l'échec**

Run: `cd /opt/algebre && node --test test/erreurs.test.js`
Expected: échec, module introuvable.

- [ ] **Step 3: Écrire `client/js/erreurs.js`**

```js
// client/js/erreurs.js — le diagnostic : dire POURQUOI c'est faux.
//
// Quand l'élève se trompe, on ne veut pas dire « faux » : on veut dire « tu as
// oublié le double produit ». Pour cela, chaque gabarit fournit la liste des
// réponses fausses typiques avec leur nom (erreursConnues). Ce module compare
// la réponse de l'élève à l'attendu, puis à chacune de ces réponses fausses.

import { polynome, egal, developper, estFactorisee } from './moteur.js';
import { FORMES, gabaritParId } from './gabarits.js';

export const MESSAGE_CALCUL = 'Pas tout à fait. Regarde le calcul ligne à ligne, et on repart.';
export const MESSAGE_INCOMPLETE = 'C’est égal, mais ce n’est pas fini : il reste un facteur à sortir de la parenthèse.';

/** Assemble la forme choisie par l'élève avec ses coefficients, dans le contexte de l'item. */
export function assembler(item, reponse) {
  const forme = FORMES[reponse.forme];
  if (!forme) throw new Error(`Forme inconnue : ${reponse.forme}`);
  return forme.assembler(reponse.coefficients, item.second);
}

/** Construit le verdict « faux » à partir d'une erreur connue, ou de CALCUL. */
function verdict(gabarit, item, erreur, codeParDefaut = 'CALCUL', messageParDefaut = MESSAGE_CALCUL) {
  return {
    juste: false,
    code: erreur ? erreur.code : codeParDefaut,
    message: erreur ? erreur.message : messageParDefaut,
    correction: gabarit.correction(item),
  };
}

/**
 * Juge la réponse de l'élève.
 * Reçoit : l'item, et la réponse (polynôme ou { forme, coefficients }).
 * Renvoie : { juste: true } ou { juste: false, code, message, correction }.
 */
export function diagnostiquer(item, reponse) {
  const gabarit = gabaritParId(item.gabarit);

  if (item.sens === 'developper') {
    const p = polynome(reponse);
    if (egal(p, item.attendu)) return { juste: true };
    const erreur = gabarit.erreursConnues(item).find((e) => egal(p, e.reponse));
    return verdict(gabarit, item, erreur);
  }

  // Factorisation : on développe ce que l'élève a écrit.
  const forme = assembler(item, reponse);
  const developpe = developper(forme);
  if (egal(developpe, item.enonce)) {
    if (estFactorisee(forme)) return { juste: true };
    return verdict(gabarit, item, null, 'FACT_INCOMPLETE', MESSAGE_INCOMPLETE);
  }
  const erreur = gabarit.erreursConnues(item).find(
    (e) => e.reponse.forme === reponse.forme && egal(developpe, developper(assembler(item, e.reponse))),
  );
  if (erreur) return verdict(gabarit, item, erreur);
  if (reponse.forme !== item.forme) {
    return verdict(gabarit, item, null, 'RECO_FORME', `Ce n’est pas la bonne forme : ici, on attend ${FORMES[item.forme].libelle}.`);
  }
  return verdict(gabarit, item, null);
}
```

- [ ] **Step 4: Lancer, vérifier que tout passe**

Run: `cd /opt/algebre && npm test`
Expected: tous les tests passent.

- [ ] **Step 5: Commit**

```bash
cd /opt/algebre && git add -A && git commit -m "feat(erreurs): le diagnostic nomme l'erreur" -m "Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 6: Gabarit du niveau 2 — double distributivité

**Files:**
- Modify: `client/js/gabarits.js` (ajouter le gabarit avant `GABARITS`, puis l'inscrire dans la liste)
- Test: `test/gabarits.test.js` (ajout)

**Interfaces:**
- Produces: gabarit `N2_DOUBLE_DEV`, coefficients `{ a, b, c, d }`, erreurs `DOUBLE_PARTIELLE`, `CROISE_SIGNE` (deux variantes), `CROISE_SOMME` (deux variantes).

- [ ] **Step 1: Ajouter les tests**

```js
// ── Niveau 2 ────────────────────────────────────────────────────────────────
test('N2_DOUBLE_DEV : plages, exclusions et réponse', () => {
  const h = creerHasard(3);
  for (let i = 0; i < 200; i++) {
    const item = tirerItem(gabaritParId('N2_DOUBLE_DEV'), h);
    const { a, b, c, d } = item.coefficients;
    for (const v of [a, b, c, d]) assert.ok(v >= -6 && v <= 6 && v !== 0);
    assert.notEqual(a * d + b * c, 0, 'termes croisés qui s’annulent : exclu');
    assert.deepEqual(item.attendu, { x2: a * c, x: a * d + b * c, 1: b * d });
    assert.deepEqual(item.structure, ['x2', 'x', '1']);
  }
});

test('N2_DOUBLE_DEV : erreurs connues', () => {
  const item = construireItem('N2_DOUBLE_DEV', { a: 2, b: 3, c: 1, d: -4 }); // 2x² − 5x − 12
  const erreurs = gabaritParId('N2_DOUBLE_DEV').erreursConnues(item);
  const codes = erreurs.map((e) => e.code);
  assert.deepEqual(codes, ['DOUBLE_PARTIELLE', 'CROISE_SIGNE', 'CROISE_SIGNE', 'CROISE_SOMME', 'CROISE_SOMME']);
  assert.deepEqual(erreurs[0].reponse, { x2: 2, 1: -12 });
  assert.deepEqual(erreurs[1].reponse, { x2: 2, x: -11, 1: -12 }); // ad − bc = −8 − 3
  assert.deepEqual(erreurs[2].reponse, { x2: 2, x: 11, 1: -12 });  // −ad + bc
  assert.deepEqual(erreurs[3].reponse, { x2: 2, x: -8, 1: -12 });  // ad seul
  assert.deepEqual(erreurs[4].reponse, { x2: 2, x: 3, 1: -12 });   // bc seul
});
```

- [ ] **Step 2: Lancer, vérifier l'échec**

Run: `cd /opt/algebre && node --test test/gabarits.test.js`
Expected: échec, `Gabarit inconnu : N2_DOUBLE_DEV`.

- [ ] **Step 3: Ajouter le gabarit dans `client/js/gabarits.js`**

Avant `export const GABARITS` :

```js
// ── Niveau 2 : double distributivité ─────────────────────────────────────────

const N2_DOUBLE_DEV = {
  id: 'N2_DOUBLE_DEV',
  niveau: 2,
  sens: 'developper',
  competences: ['DOUBLE', 'SIGNE'],
  tirer(h) {
    // On retire quand les termes croisés s'annulent (ad + bc = 0) : l'erreur
    // DOUBLE_PARTIELLE coïnciderait alors avec la réponse juste.
    let c;
    do {
      c = { a: h.entierSauf(-6, 6, [0]), b: h.entierSauf(-6, 6, [0]), c: h.entierSauf(-6, 6, [0]), d: h.entierSauf(-6, 6, [0]) };
    } while (c.a * c.d + c.b * c.c === 0);
    return c;
  },
  construire({ a, b, c, d }) {
    return {
      enonce: [facteur({ x: a, 1: b }), facteur({ x: c, 1: d })],
      attendu: multiplier({ x: a, 1: b }, { x: c, 1: d }),
      structure: ['x2', 'x', '1'],
      forme: null,
      second: '1',
    };
  },
  erreursConnues(item) {
    const { a, b, c, d } = item.coefficients;
    const ac = a * c;
    const bd = b * d;
    const ad = a * d;
    const bc = b * c;
    const croises = `${nombreHtml(ad)}x et ${nombreHtml(bc)}x`;
    return [
      { reponse: polynome({ x2: ac, 1: bd }), code: 'DOUBLE_PARTIELLE', message: `Il manque les termes croisés : ${a}x × ${entreParentheses(d)} et ${entreParentheses(b)} × ${c}x, soit ${croises}.` },
      { reponse: polynome({ x2: ac, x: ad - bc, 1: bd }), code: 'CROISE_SIGNE', message: `Erreur de signe sur un terme croisé : ${entreParentheses(b)} × ${c}x = ${nombreHtml(bc)}x.` },
      { reponse: polynome({ x2: ac, x: -ad + bc, 1: bd }), code: 'CROISE_SIGNE', message: `Erreur de signe sur un terme croisé : ${a}x × ${entreParentheses(d)} = ${nombreHtml(ad)}x.` },
      { reponse: polynome({ x2: ac, x: ad, 1: bd }), code: 'CROISE_SOMME', message: `Les deux termes croisés s’ajoutent : ${croises} donnent ${nombreHtml(ad + bc)}x.` },
      { reponse: polynome({ x2: ac, x: bc, 1: bd }), code: 'CROISE_SOMME', message: `Les deux termes croisés s’ajoutent : ${croises} donnent ${nombreHtml(ad + bc)}x.` },
    ];
  },
  correction(item) {
    const { a, b, c, d } = item.coefficients;
    return [
      `${versHtml(item.enonce)} = ${a}x × ${c}x + ${a}x × ${entreParentheses(d)} + ${entreParentheses(b)} × ${c}x + ${entreParentheses(b)} × ${entreParentheses(d)}`,
      `= ${versHtml({ x2: a * c })} + ${versHtml({ x: a * d })} + ${versHtml({ x: b * c })} + ${versHtml({ 1: b * d })}`,
      `= ${versHtml(item.attendu)}`,
    ];
  },
};
```

Puis `export const GABARITS = [N1_DIST_DEV, N1_SIGNE_DEV, N2_DOUBLE_DEV];`.

- [ ] **Step 4: Lancer tous les tests**

Run: `cd /opt/algebre && npm test`
Expected: tout passe, y compris le test générique de `test/erreurs.test.js` pour `N2_DOUBLE_DEV` (cas `ad = 2bc` : une réponse partagée entre `CROISE_SIGNE` et `CROISE_SOMME`, l'une des deux est nommée).

- [ ] **Step 5: Commit**

```bash
cd /opt/algebre && git add -A && git commit -m "feat(gabarits): niveau 2, double distributivité" -m "Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 7: Gabarits du niveau 3 — facteur commun

**Files:**
- Modify: `client/js/gabarits.js`
- Test: `test/gabarits.test.js` (ajout)

**Interfaces:**
- Produces: `N3_FACT_K` (`kax + kb → k(ax + b)`, coefficients `{ k, a, b }`), `N3_FACT_X` (`ax² + bx → x(ax + b)`, `{ a, b }`), `N3_FACT_KX` (`kax² + kbx → kx(ax + b)`, `{ k, a, b }`). Erreurs `FACT_RESTE_FAUX`, `FACT_INCOMPLETE`. Dans tous les cas `pgcd(a, |b|) = 1`, pour que l'attendu soit l'unique factorisation complète.

- [ ] **Step 1: Ajouter les tests**

```js
// ── Niveau 3 ────────────────────────────────────────────────────────────────
test('N3 : plages, pgcd 1, attendu cohérent', () => {
  const h = creerHasard(4);
  const pgcd = (a, b) => (b === 0 ? a : pgcd(b, a % b));
  for (const id of ['N3_FACT_K', 'N3_FACT_X', 'N3_FACT_KX']) {
    for (let i = 0; i < 100; i++) {
      const item = tirerItem(gabaritParId(id), h);
      const { k, a, b } = item.coefficients;
      assert.ok(a >= 1 && a <= 9);
      assert.ok(b >= -9 && b <= 9 && b !== 0);
      assert.equal(pgcd(a, Math.abs(b)), 1);
      if (id !== 'N3_FACT_X') assert.ok(k >= 2 && k <= 9);
      assert.equal(item.sens, 'factoriser');
      assert.equal(item.forme, { N3_FACT_K: 'k', N3_FACT_X: 'x', N3_FACT_KX: 'kx' }[id]);
      assert.ok(egal(developper(item.attendu.facteurs), item.enonce));
    }
  }
});

test('N3_FACT_K : énoncé et erreurs', () => {
  const item = construireItem('N3_FACT_K', { k: 3, a: 2, b: -5 }); // 6x − 15
  assert.deepEqual(item.enonce, { x: 6, 1: -15 });
  assert.deepEqual(item.attendu.coefficients, { k: 3, a: 2, b: -5 });
  const codes = gabaritParId('N3_FACT_K').erreursConnues(item).map((e) => e.code);
  assert.deepEqual(codes, ['FACT_RESTE_FAUX', 'FACT_RESTE_FAUX']);
});

test('N3_FACT_KX : erreurs dont la forme incomplète k(…)', () => {
  const item = construireItem('N3_FACT_KX', { k: 2, a: 3, b: 4 }); // 6x² + 8x
  assert.deepEqual(item.enonce, { x2: 6, x: 8 });
  const erreurs = gabaritParId('N3_FACT_KX').erreursConnues(item);
  assert.ok(erreurs.some((e) => e.code === 'FACT_INCOMPLETE' && e.reponse.forme === 'k'));
});
```

- [ ] **Step 2: Lancer, vérifier l'échec**

Run: `cd /opt/algebre && node --test test/gabarits.test.js`
Expected: échec, `Gabarit inconnu : N3_FACT_K`.

- [ ] **Step 3: Ajouter les gabarits**

```js
// ── Niveau 3 : facteur commun ────────────────────────────────────────────────
// Dans les trois gabarits, a et b sont premiers entre eux : ainsi la
// factorisation complète est unique, et toute autre forme égale est incomplète.

/** Tire a ∈ [1, 9] et b ∈ [−9, 9] \ {0} premiers entre eux. */
function tirerPremiersEntreEux(h) {
  let a;
  let b;
  do {
    a = h.entier(1, 9);
    b = h.entierSauf(-9, 9, [0]);
  } while (pgcd(a, b) !== 1);
  return { a, b };
}

/** L'attendu d'une factorisation : la forme, ses coefficients, et les facteurs assemblés. */
function attenduFactorise(forme, coefficients, second = '1') {
  return { forme, coefficients, facteurs: FORMES[forme].assembler(coefficients, second) };
}

const N3_FACT_K = {
  id: 'N3_FACT_K',
  niveau: 3,
  sens: 'factoriser',
  competences: ['FACT_COMMUN'],
  tirer(h) {
    return { k: h.entier(2, 9), ...tirerPremiersEntreEux(h) };
  },
  construire({ k, a, b }) {
    return { enonce: polynome({ x: k * a, 1: k * b }), attendu: attenduFactorise('k', { k, a, b }), structure: null, forme: 'k', second: '1' };
  },
  erreursConnues(item) {
    const { k, a, b } = item.coefficients;
    return [
      { reponse: { forme: 'k', coefficients: { k, a, b: -b } }, code: 'FACT_RESTE_FAUX', message: `Le signe dans la parenthèse : ${nombreHtml(k)} × ${entreParentheses(b)} = ${nombreHtml(k * b)}, donc c’est ${entreParentheses(b)} qui reste.` },
      { reponse: { forme: 'k', coefficients: { k, a, b: k * b } }, code: 'FACT_RESTE_FAUX', message: `Tu as divisé le premier terme par ${k}, mais pas le second : ${nombreHtml(k * b)} ÷ ${k} = ${nombreHtml(b)}.` },
    ];
  },
  correction(item) {
    const { k, a, b } = item.coefficients;
    return [`${versHtml(item.enonce)} = ${k} × ${a}x + ${k} × ${entreParentheses(b)}`, `= ${versHtml(item.attendu.facteurs)}`];
  },
};

const N3_FACT_X = {
  id: 'N3_FACT_X',
  niveau: 3,
  sens: 'factoriser',
  competences: ['FACT_COMMUN'],
  tirer(h) {
    return tirerPremiersEntreEux(h);
  },
  construire({ a, b }) {
    return { enonce: polynome({ x2: a, x: b }), attendu: attenduFactorise('x', { a, b }), structure: null, forme: 'x', second: '1' };
  },
  erreursConnues(item) {
    const { a, b } = item.coefficients;
    return [
      { reponse: { forme: 'x', coefficients: { a, b: -b } }, code: 'FACT_RESTE_FAUX', message: `Le signe : ${nombreHtml(b)}x = x × ${entreParentheses(b)}, donc ${entreParentheses(b)} reste dans la parenthèse.` },
    ];
  },
  correction(item) {
    const { a, b } = item.coefficients;
    return [`${versHtml(item.enonce)} = x × ${a}x + x × ${entreParentheses(b)}`, `= ${versHtml(item.attendu.facteurs)}`];
  },
};

const N3_FACT_KX = {
  id: 'N3_FACT_KX',
  niveau: 3,
  sens: 'factoriser',
  competences: ['FACT_COMMUN'],
  tirer(h) {
    return { k: h.entier(2, 9), ...tirerPremiersEntreEux(h) };
  },
  construire({ k, a, b }) {
    return { enonce: polynome({ x2: k * a, x: k * b }), attendu: attenduFactorise('kx', { k, a, b }), structure: null, forme: 'kx', second: '1' };
  },
  erreursConnues(item) {
    const { k, a, b } = item.coefficients;
    return [
      { reponse: { forme: 'kx', coefficients: { k, a, b: -b } }, code: 'FACT_RESTE_FAUX', message: `Le signe dans la parenthèse : ${nombreHtml(k * b)}x = ${k}x × ${entreParentheses(b)}.` },
      { reponse: { forme: 'k', coefficients: { k, a, b } }, code: 'FACT_INCOMPLETE', message: `${k} est bien en facteur, mais x aussi : les deux termes contiennent x. Le facteur commun est ${k}x.` },
    ];
  },
  correction(item) {
    const { k, a, b } = item.coefficients;
    return [`${versHtml(item.enonce)} = ${k}x × ${a}x + ${k}x × ${entreParentheses(b)}`, `= ${versHtml(item.attendu.facteurs)}`];
  },
};
```

Puis ajouter `N3_FACT_K, N3_FACT_X, N3_FACT_KX` à `GABARITS`.

- [ ] **Step 4: Lancer tous les tests**

Run: `cd /opt/algebre && npm test`
Expected: tout passe.

- [ ] **Step 5: Commit**

```bash
cd /opt/algebre && git add -A && git commit -m "feat(gabarits): niveau 3, facteur commun" -m "Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 8: Gabarits du niveau 4 — identités remarquables

**Files:**
- Modify: `client/js/gabarits.js`
- Test: `test/gabarits.test.js` (ajout)

**Interfaces:**
- Produces: six gabarits `N4_CARRE_PLUS_DEV`, `N4_CARRE_PLUS_FACT`, `N4_CARRE_MOINS_DEV`, `N4_CARRE_MOINS_FACT`, `N4_DIFF_DEV`, `N4_DIFF_FACT`. Coefficients `{ a, b, second }` avec `a` le coefficient de `x` (1, 2 ou 3), `b ≥ 1`, `second` `'1'` ou `'y'`. `tirer(h, { palier })` : palier 1 → `a = 1`, `second = '1'` ; palier 2 → `a ∈ {2, 3}` ; palier 3 → `a ∈ {1, 2, 3}`, `second = 'y'`, `b ∈ [1, 3]`. Toujours `pgcd(a, b) = 1`. Erreurs : `DP_OUBLIE`, `DP_MOITIE`, `SIGNE_CARRE`, `DIFF_SIGNE`, `CARRE_COEF`.

- [ ] **Step 1: Ajouter les tests**

```js
// ── Niveau 4 ────────────────────────────────────────────────────────────────
const IDS_N4 = ['N4_CARRE_PLUS_DEV', 'N4_CARRE_PLUS_FACT', 'N4_CARRE_MOINS_DEV', 'N4_CARRE_MOINS_FACT', 'N4_DIFF_DEV', 'N4_DIFF_FACT'];

test('N4 : les paliers règlent a et la lettre', () => {
  const h = creerHasard(5);
  const pgcd = (a, b) => (b === 0 ? a : pgcd(b, a % b));
  for (const id of IDS_N4) {
    for (const palier of [1, 2, 3]) {
      for (let i = 0; i < 50; i++) {
        const item = tirerItem(gabaritParId(id), h, { palier });
        const { a, b, second } = item.coefficients;
        assert.equal(pgcd(a, b), 1);
        if (palier === 1) { assert.equal(a, 1); assert.equal(second, '1'); assert.ok(b >= 1 && b <= 9); }
        if (palier === 2) { assert.ok([2, 3].includes(a)); assert.equal(second, '1'); }
        if (palier === 3) { assert.ok([1, 2, 3].includes(a)); assert.equal(second, 'y'); assert.ok(b >= 1 && b <= 3); }
      }
    }
    // sans option, palier 1
    assert.equal(tirerItem(gabaritParId(id), h).coefficients.a, 1);
  }
});

test('N4 développements : attendu et structure', () => {
  const plus = construireItem('N4_CARRE_PLUS_DEV', { a: 2, b: 3, second: '1' });
  assert.deepEqual(plus.attendu, { x2: 4, x: 12, 1: 9 });
  assert.deepEqual(plus.structure, ['x2', 'x', '1']);
  const moins = construireItem('N4_CARRE_MOINS_DEV', { a: 1, b: 2, second: 'y' });
  assert.deepEqual(moins.attendu, { x2: 1, xy: -4, y2: 4 });
  assert.deepEqual(moins.structure, ['x2', 'xy', 'y2']);
  const diff = construireItem('N4_DIFF_DEV', { a: 3, b: 1, second: '1' });
  assert.deepEqual(diff.attendu, { x2: 9, 1: -1 });
  assert.equal(versHtml(diff.enonce), '(3x + 1)(3x − 1)');
});

test('N4_CARRE_MOINS_DEV : les erreurs connues', () => {
  const item = construireItem('N4_CARRE_MOINS_DEV', { a: 2, b: 3, second: '1' }); // 4x² − 12x + 9
  const parCode = {};
  for (const e of gabaritParId('N4_CARRE_MOINS_DEV').erreursConnues(item)) parCode[e.code] = e.reponse;
  assert.deepEqual(parCode.DP_OUBLIE, { x2: 4, 1: 9 });
  assert.deepEqual(parCode.DP_MOITIE, { x2: 4, x: -6, 1: 9 });
  assert.deepEqual(parCode.SIGNE_CARRE, { x2: 4, x: -12, 1: -9 });
  assert.deepEqual(parCode.CARRE_COEF, { x2: 2, x: -12, 1: 9 });
  const sansCoef = gabaritParId('N4_CARRE_MOINS_DEV').erreursConnues(construireItem('N4_CARRE_MOINS_DEV', { a: 1, b: 3, second: '1' }));
  assert.ok(!sansCoef.some((e) => e.code === 'CARRE_COEF'), 'CARRE_COEF n’existe que si a ≥ 2');
});

test('N4 factorisations : énoncé, forme et erreurs', () => {
  const plus = construireItem('N4_CARRE_PLUS_FACT', { a: 1, b: 3, second: '1' });
  assert.deepEqual(plus.enonce, { x2: 1, x: 6, 1: 9 });
  assert.equal(plus.forme, 'carre');
  assert.deepEqual(plus.attendu.coefficients, { a: 1, b: 3 });
  const moins = construireItem('N4_CARRE_MOINS_FACT', { a: 2, b: 3, second: 'y' });
  assert.deepEqual(moins.attendu.coefficients, { a: 2, b: -3 });
  const diff = construireItem('N4_DIFF_FACT', { a: 2, b: 3, second: '1' });
  assert.deepEqual(diff.enonce, { x2: 4, 1: -9 });
  assert.equal(diff.forme, 'diff');
  assert.deepEqual(diff.attendu.coefficients, { a: 2, b: 3, c: 2, d: 3 });
  const codes = gabaritParId('N4_DIFF_FACT').erreursConnues(diff).map((e) => e.code);
  assert.deepEqual(codes, ['CARRE_COEF', 'CARRE_COEF']);
  const codesPlus = gabaritParId('N4_CARRE_PLUS_FACT').erreursConnues(plus).map((e) => e.code);
  assert.deepEqual(codesPlus, ['SIGNE_CARRE', 'CARRE_COEF']); // a = 1 : pas de CARRE_COEF sur a, mais b = 3 ≥ 2
});
```

- [ ] **Step 2: Lancer, vérifier l'échec**

Run: `cd /opt/algebre && node --test test/gabarits.test.js`
Expected: échec, `Gabarit inconnu : N4_CARRE_PLUS_DEV`.

- [ ] **Step 3: Ajouter les gabarits**

```js
// ── Niveau 4 : identités remarquables ────────────────────────────────────────
// Trois paliers, choisis par l'engin : a = x ; puis a = 2x ou 3x ; puis une
// seconde lettre (b porte y). `a` désigne ici le coefficient de x.

function tirerIdentite(h, options = {}) {
  const palier = options.palier ?? 1;
  const second = palier === 3 ? 'y' : '1';
  let a;
  let b;
  do {
    a = palier === 1 ? 1 : palier === 2 ? h.entier(2, 3) : h.entier(1, 3);
    b = second === 'y' ? h.entier(1, 3) : h.entier(1, 9);
  } while (pgcd(a, b) !== 1);
  return { a, b, second };
}

/** Les monômes du développement : x·second et second². */
function monomesIdentite(second) {
  return second === 'y' ? { xs: 'xy', s2: 'y2' } : { xs: 'x', s2: '1' };
}

/** Message et réponse de l'erreur CARRE_COEF (2x au carré donne 2x²), si a ≥ 2. */
function erreurCarreCoef(a, b, second, signeDP, signeB2) {
  if (a < 2) return [];
  const { xs, s2 } = monomesIdentite(second);
  return [{
    reponse: polynome({ x2: a, [xs]: signeDP * 2 * a * b, [s2]: signeB2 * b * b }),
    code: 'CARRE_COEF',
    message: `(${a}x)² = ${a}x × ${a}x = ${a * a}x², pas ${a}x².`,
  }];
}

function construireCarre(signe) {
  return ({ a, b, second }) => {
    const base = { x: a, [second]: signe * b };
    return { enonce: [facteur(base, 2)], attendu: carre(base), structure: structureDegre2(second), forme: null, second };
  };
}

function correctionCarre(item, signe) {
  const { a, b, second } = item.coefficients;
  const s = second === 'y' ? 'y' : '';
  const op = signe > 0 ? '+' : MOINS;
  return [
    `${versHtml(item.enonce)} = (${a}x)² ${op} 2 × ${a}x × ${b}${s} + (${b}${s})²`,
    `= ${versHtml(item.attendu)}`,
  ];
}

const N4_CARRE_PLUS_DEV = {
  id: 'N4_CARRE_PLUS_DEV',
  niveau: 4,
  sens: 'developper',
  competences: ['IR_CARRE_PLUS'],
  tirer: tirerIdentite,
  construire: construireCarre(1),
  erreursConnues(item) {
    const { a, b, second } = item.coefficients;
    const { xs, s2 } = monomesIdentite(second);
    const s = second === 'y' ? 'y' : '';
    return [
      { reponse: polynome({ x2: a * a, [s2]: b * b }), code: 'DP_OUBLIE', message: `Tu as écrit a² + b² : il manque le double produit 2ab. Ici : 2 × ${a}x × ${b}${s} = ${2 * a * b}${xs === 'xy' ? 'xy' : 'x'}.` },
      { reponse: polynome({ x2: a * a, [xs]: a * b, [s2]: b * b }), code: 'DP_MOITIE', message: `Le double produit est 2ab, pas ab : 2 × ${a}x × ${b}${s} = ${2 * a * b}${xs === 'xy' ? 'xy' : 'x'}.` },
      ...erreurCarreCoef(a, b, second, 1, 1),
    ];
  },
  correction: (item) => correctionCarre(item, 1),
};

const N4_CARRE_MOINS_DEV = {
  id: 'N4_CARRE_MOINS_DEV',
  niveau: 4,
  sens: 'developper',
  competences: ['IR_CARRE_MOINS'],
  tirer: tirerIdentite,
  construire: construireCarre(-1),
  erreursConnues(item) {
    const { a, b, second } = item.coefficients;
    const { xs, s2 } = monomesIdentite(second);
    const s = second === 'y' ? 'y' : '';
    const m = xs === 'xy' ? 'xy' : 'x';
    return [
      { reponse: polynome({ x2: a * a, [s2]: b * b }), code: 'DP_OUBLIE', message: `Tu as écrit a² + b² : il manque le double produit. Ici : ${MOINS}2 × ${a}x × ${b}${s} = ${nombreHtml(-2 * a * b)}${m}.` },
      { reponse: polynome({ x2: a * a, [xs]: -a * b, [s2]: b * b }), code: 'DP_MOITIE', message: `Le double produit est 2ab, pas ab : 2 × ${a}x × ${b}${s} = ${2 * a * b}${m}.` },
      { reponse: polynome({ x2: a * a, [xs]: -2 * a * b, [s2]: -b * b }), code: 'SIGNE_CARRE', message: `(${MOINS}${b}${s})² = +${b * b}${s ? 'y²' : ''} : un carré est toujours positif.` },
      ...erreurCarreCoef(a, b, second, -1, 1),
    ];
  },
  correction: (item) => correctionCarre(item, -1),
};

const N4_DIFF_DEV = {
  id: 'N4_DIFF_DEV',
  niveau: 4,
  sens: 'developper',
  competences: ['IR_DIFF'],
  tirer: tirerIdentite,
  construire({ a, b, second }) {
    const { s2 } = monomesIdentite(second);
    return {
      enonce: [facteur({ x: a, [second]: b }), facteur({ x: a, [second]: -b })],
      attendu: polynome({ x2: a * a, [s2]: -b * b }),
      structure: structureDegre2(second),
      forme: null,
      second,
    };
  },
  erreursConnues(item) {
    const { a, b, second } = item.coefficients;
    const { s2 } = monomesIdentite(second);
    const s = second === 'y' ? 'y' : '';
    return [
      { reponse: polynome({ x2: a * a, [s2]: b * b }), code: 'DIFF_SIGNE', message: `(a + b)(a − b) = a² − b² : le carré de ${b}${s} se soustrait.` },
      ...erreurCarreCoef(a, b, second, 0, -1),
    ];
  },
  correction(item) {
    const { a, b, second } = item.coefficients;
    const s = second === 'y' ? 'y' : '';
    return [`${versHtml(item.enonce)} = (${a}x)² ${MOINS} (${b}${s})²`, `= ${versHtml(item.attendu)}`];
  },
};

// Les factorisations : l'énoncé est le développement, l'attendu la forme.

function erreursCarreCoefFact(forme, a, b, signeB, second) {
  const erreurs = [];
  if (a >= 2) {
    const coefficients = forme === 'diff' ? { a: a * a, b, c: a * a, d: b } : { a: a * a, b: signeB * b };
    erreurs.push({ reponse: { forme, coefficients }, code: 'CARRE_COEF', message: `${a * a}x² est le carré de ${a}x, pas de ${a * a}x.` });
  }
  if (b >= 2) {
    const s = second === 'y' ? 'y²' : '';
    const coefficients = forme === 'diff' ? { a, b: b * b, c: a, d: b * b } : { a, b: signeB * b * b };
    erreurs.push({ reponse: { forme, coefficients }, code: 'CARRE_COEF', message: `${b * b}${s} est le carré de ${b}${second === 'y' ? 'y' : ''}, pas de ${b * b}.` });
  }
  return erreurs;
}

const N4_CARRE_PLUS_FACT = {
  id: 'N4_CARRE_PLUS_FACT',
  niveau: 4,
  sens: 'factoriser',
  competences: ['IR_CARRE_PLUS'],
  tirer: tirerIdentite,
  construire({ a, b, second }) {
    return { enonce: carre({ x: a, [second]: b }), attendu: attenduFactorise('carre', { a, b }, second), structure: null, forme: 'carre', second };
  },
  erreursConnues(item) {
    const { a, b, second } = item.coefficients;
    return [
      { reponse: { forme: 'carre', coefficients: { a, b: -b } }, code: 'SIGNE_CARRE', message: `Le double produit est positif (+${2 * a * b}), donc c’est (a + b)², pas (a − b)².` },
      ...erreursCarreCoefFact('carre', a, b, 1, second),
    ];
  },
  correction(item) {
    const { a, b, second } = item.coefficients;
    const s = second === 'y' ? 'y' : '';
    return [`${versHtml(item.enonce)} = (${a}x)² + 2 × ${a}x × ${b}${s} + (${b}${s})²`, `= ${versHtml(item.attendu.facteurs)}`];
  },
};

const N4_CARRE_MOINS_FACT = {
  id: 'N4_CARRE_MOINS_FACT',
  niveau: 4,
  sens: 'factoriser',
  competences: ['IR_CARRE_MOINS'],
  tirer: tirerIdentite,
  construire({ a, b, second }) {
    return { enonce: carre({ x: a, [second]: -b }), attendu: attenduFactorise('carre', { a, b: -b }, second), structure: null, forme: 'carre', second };
  },
  erreursConnues(item) {
    const { a, b, second } = item.coefficients;
    return [
      { reponse: { forme: 'carre', coefficients: { a, b } }, code: 'SIGNE_CARRE', message: `Le double produit est négatif (${MOINS}${2 * a * b}), donc c’est (a − b)², pas (a + b)².` },
      ...erreursCarreCoefFact('carre', a, b, -1, second),
    ];
  },
  correction(item) {
    const { a, b, second } = item.coefficients;
    const s = second === 'y' ? 'y' : '';
    return [`${versHtml(item.enonce)} = (${a}x)² ${MOINS} 2 × ${a}x × ${b}${s} + (${b}${s})²`, `= ${versHtml(item.attendu.facteurs)}`];
  },
};

const N4_DIFF_FACT = {
  id: 'N4_DIFF_FACT',
  niveau: 4,
  sens: 'factoriser',
  competences: ['IR_DIFF'],
  tirer: tirerIdentite,
  construire({ a, b, second }) {
    const { s2 } = monomesIdentite(second);
    return { enonce: polynome({ x2: a * a, [s2]: -b * b }), attendu: attenduFactorise('diff', { a, b, c: a, d: b }, second), structure: null, forme: 'diff', second };
  },
  erreursConnues(item) {
    const { a, b, second } = item.coefficients;
    return erreursCarreCoefFact('diff', a, b, 1, second);
  },
  correction(item) {
    const { a, b, second } = item.coefficients;
    const s = second === 'y' ? 'y' : '';
    return [`${versHtml(item.enonce)} = (${a}x)² ${MOINS} (${b}${s})²`, `= ${versHtml(item.attendu.facteurs)}`];
  },
};
```

Puis ajouter les six gabarits à `GABARITS`, dans l'ordre `DEV` puis `FACT` pour chaque identité.

- [ ] **Step 4: Lancer tous les tests**

Run: `cd /opt/algebre && npm test`
Expected: tout passe, y compris les tests génériques (`cent tirages sains`, `chaque erreur connue est nommée`) pour les douze gabarits.

- [ ] **Step 5: Commit**

```bash
cd /opt/algebre && git add -A && git commit -m "feat(gabarits): niveau 4, les trois identités dans les deux sens" -m "Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 9: Engin adaptatif, première version

**Files:**
- Create: `client/js/adaptatif.js`
- Test: `test/adaptatif.test.js`

**Interfaces:**
- Consumes: `gabarits.js` (`GABARITS`, `NIVEAUX`, `LIBELLES_COMPETENCES`, `tirerItem`), `hasard.js`.
- Produces:
  - `CONFIG` (voir spec §7).
  - `creerProgression() → progression` (spec §6, `version: 1`).
  - `etatCompetence(progression, code) → { taux, maitrisee, nbTentatives }`.
  - `niveauxDebloques(progression) → [numéros]`, toujours au moins `[1]`.
  - `choisirItem(progression, hasard) → item`.
  - `enregistrerTentative(progression, item, diagnostic, tempsMs) → progression` (mutation en place, renvoyée pour le confort).
  - `bilanSession(tentativesDeLaSession) → { phrase, suggestion, texteSuggestion }` où chaque tentative est `{ competences, juste }`.

- [ ] **Step 1: Écrire les tests**

`test/adaptatif.test.js` :

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerHasard } from '../client/js/hasard.js';
import { construireItem, GABARITS } from '../client/js/gabarits.js';
import {
  CONFIG, creerProgression, etatCompetence, niveauxDebloques, choisirItem, enregistrerTentative, bilanSession,
} from '../client/js/adaptatif.js';

/** Enregistre n tentatives justes ou fausses sur un item du niveau 1. */
function jouer(progression, n, juste, code = null) {
  const item = construireItem('N1_DIST_DEV', { k: 2, a: 3, b: 4 });
  for (let i = 0; i < n; i++) {
    enregistrerTentative(progression, item, juste ? { juste: true } : { juste: false, code }, 1000);
  }
}

test('une progression neuve', () => {
  const p = creerProgression();
  assert.equal(p.version, 1);
  assert.equal(p.nomApp, null);
  assert.equal(p.serie, 0);
  assert.deepEqual(p.competences, {});
  assert.deepEqual(p.historique, []);
  assert.deepEqual(niveauxDebloques(p), [1]);
  assert.deepEqual(etatCompetence(p, 'DIST'), { taux: 0, maitrisee: false, nbTentatives: 0 });
});

test('enregistrerTentative remplit la fenêtre, l’historique et la série', () => {
  const p = creerProgression();
  jouer(p, 3, true);
  assert.equal(p.serie, 3);
  assert.equal(p.competences.DIST.tentatives.length, 3);
  assert.equal(p.competences.SIGNE.tentatives.length, 3);
  assert.equal(p.historique.length, 3);
  assert.equal(p.historique[0].gabarit, 'N1_DIST_DEV');
  assert.deepEqual(p.historique[0].coefficients, { k: 2, a: 3, b: 4 });
  jouer(p, 1, false, 'SIGNE_MANGE');
  assert.equal(p.serie, 0);
  assert.equal(p.competences.DIST.tentatives.at(-1).code, 'SIGNE_MANGE');
});

test('la fenêtre glissante est bornée', () => {
  const p = creerProgression();
  jouer(p, CONFIG.TAILLE_FENETRE + 5, true);
  assert.equal(p.competences.DIST.tentatives.length, CONFIG.TAILLE_FENETRE);
  jouer(p, 300, true);
  assert.equal(p.historique.length, CONFIG.TAILLE_HISTORIQUE);
});

test('maîtrise : seuil de réussites ET aucune erreur nommée récente', () => {
  const p = creerProgression();
  jouer(p, 2, false, 'DIST_PARTIELLE');
  jouer(p, 8, true);
  assert.equal(etatCompetence(p, 'DIST').taux, 0.8);
  assert.ok(etatCompetence(p, 'DIST').maitrisee);
  const q = creerProgression();
  jouer(q, 7, true);
  jouer(q, 1, false, 'DIST_PARTIELLE');
  jouer(q, 2, true);
  assert.ok(!etatCompetence(q, 'DIST').maitrisee, 'erreur nommée dans les 5 dernières');
  const r = creerProgression();
  jouer(r, 1, false, 'CALCUL');
  jouer(r, 9, true);
  assert.ok(etatCompetence(r, 'DIST').maitrisee, 'CALCUL n’est pas une erreur nommée');
});

test('déblocage : le niveau 2 s’ouvre quand DIST et SIGNE sont maîtrisées, et ne se referme pas', () => {
  const p = creerProgression();
  jouer(p, 10, true);
  assert.deepEqual(niveauxDebloques(p), [1, 2]);
  jouer(p, 10, false, 'DIST_PARTIELLE');
  assert.ok(!etatCompetence(p, 'DIST').maitrisee);
  assert.deepEqual(niveauxDebloques(p), [1, 2], 'jamais de reverrouillage');
});

test('choisirItem reste dans les niveaux débloqués et respecte l’espacement', () => {
  const p = creerProgression();
  const h = creerHasard(9);
  for (let i = 0; i < 100; i++) {
    const item = choisirItem(p, h);
    assert.equal(item.niveau, 1);
    const recents = p.historique.slice(-CONFIG.ESPACEMENT_COEFFICIENTS);
    assert.ok(!recents.some((t) => t.gabarit === item.gabarit && JSON.stringify(t.coefficients) === JSON.stringify(item.coefficients)), 'mêmes coefficients trop tôt');
    enregistrerTentative(p, item, { juste: true }, 500);
  }
});

test('choisirItem favorise la compétence faible', () => {
  const p = creerProgression();
  jouer(p, 10, true); // DIST et SIGNE maîtrisées → niveau 2 ouvert, DOUBLE à 0
  const h = creerHasard(10);
  // On n'enregistre rien : les poids restent fixes (DOUBLE à 1,1 ; DIST et SIGNE à 0,1).
  let nbDouble = 0;
  for (let i = 0; i < 100; i++) {
    if (choisirItem(p, h).competences.includes('DOUBLE')) nbDouble++;
  }
  assert.ok(nbDouble > 60, `DOUBLE tirée ${nbDouble} fois sur 100`);
});

test('choisirItem monte les paliers du niveau 4 avec le taux', () => {
  const p = creerProgression();
  // On ouvre tout jusqu'au niveau 4 en maîtrisant les compétences des niveaux 1 à 3.
  for (const id of ['N1_DIST_DEV', 'N2_DOUBLE_DEV', 'N3_FACT_K']) {
    const g = GABARITS.find((x) => x.id === id);
    const item = construireItem(id, g.tirer(creerHasard(1)));
    for (let i = 0; i < 10; i++) enregistrerTentative(p, item, { juste: true }, 500);
  }
  assert.deepEqual(niveauxDebloques(p), [1, 2, 3, 4]);
  const h = creerHasard(12);
  const paliers = new Set();
  for (let i = 0; i < 300; i++) {
    const item = choisirItem(p, h);
    if (item.niveau === 4) {
      paliers.add(item.coefficients.second === 'y' ? 3 : item.coefficients.a === 1 ? 1 : 2);
      enregistrerTentative(p, item, { juste: true }, 500);
    }
  }
  assert.ok(paliers.has(1) && paliers.has(3), [...paliers].join());
});

test('bilanSession : phrase et suggestion unique', () => {
  const b = bilanSession([
    { competences: ['DIST', 'SIGNE'], juste: true },
    { competences: ['DIST', 'SIGNE'], juste: false },
    { competences: ['DOUBLE', 'SIGNE'], juste: false },
    { competences: ['DIST', 'SIGNE'], juste: true },
  ]);
  assert.ok(b.phrase.includes('2') && b.phrase.includes('4'));
  assert.equal(b.suggestion, 'DOUBLE');
  assert.ok(b.texteSuggestion.includes('la double distributivité'));
  const parfait = bilanSession([{ competences: ['DIST'], juste: true }]);
  assert.equal(parfait.suggestion, null);
});
```

- [ ] **Step 2: Lancer, vérifier l'échec**

Run: `cd /opt/algebre && node --test test/adaptatif.test.js`
Expected: échec, module introuvable.

- [ ] **Step 3: Écrire `client/js/adaptatif.js`**

```js
// client/js/adaptatif.js — l'engin qui choisit l'exercice suivant.
//
// Il ne sait rien de l'écran. Il reçoit la progression (un objet JSON), en
// déduit l'état de chaque compétence, les niveaux ouverts, et tire l'exercice
// suivant en favorisant ce qui est fragile. Tous les réglages sont dans CONFIG.

import { GABARITS, NIVEAUX, LIBELLES_COMPETENCES, tirerItem } from './gabarits.js';

export const CONFIG = {
  TAILLE_FENETRE: 10,          // tentatives gardées par compétence (fenêtre glissante)
  SEUIL_MAITRISE: 8,           // réussites sur la fenêtre pleine pour être maîtrisée
  FENETRE_SANS_ERREUR: 5,      // dernières tentatives sans erreur nommée pour être maîtrisée
  POIDS_PLANCHER: 0.1,         // ajouté à (1 − taux) : aucune compétence ne tombe à 0
  POIDS_RAPPEL: 0.1,           // poids d'une compétence maîtrisée
  ITEMS_PAR_SESSION: 10,       // une session courte
  ESPACEMENT_GABARIT: 5,       // pas le même gabarit dans les N derniers items
  ESPACEMENT_COEFFICIENTS: 20, // pas les mêmes coefficients dans les N derniers
  TAILLE_HISTORIQUE: 200,      // items gardés dans l'historique
  PALIER_2_DES: 0.5,           // taux à partir duquel le niveau 4 propose a = 2x, 3x
  PALIER_3_DES: 0.8,           // taux à partir duquel il propose la seconde lettre
};

/** Les erreurs génériques ne comptent pas comme « erreur nommée » pour la maîtrise. */
const CODES_GENERIQUES = ['CALCUL', null, undefined];

export function creerProgression() {
  return { version: 1, modifieLe: null, nomApp: null, serie: 0, competences: {}, historique: [], sessions: [] };
}

export function etatCompetence(progression, code) {
  const tentatives = progression.competences[code]?.tentatives ?? [];
  const nb = tentatives.length;
  const reussites = tentatives.filter((t) => t.juste).length;
  const taux = nb === 0 ? 0 : reussites / nb;
  const recentes = tentatives.slice(-CONFIG.FENETRE_SANS_ERREUR);
  const erreurNommee = recentes.some((t) => !t.juste && !CODES_GENERIQUES.includes(t.code));
  const maitrisee = nb >= CONFIG.TAILLE_FENETRE && reussites >= CONFIG.SEUIL_MAITRISE && !erreurNommee;
  return { taux, maitrisee, nbTentatives: nb };
}

/**
 * Les niveaux ouverts. Un niveau s'ouvre quand toutes les compétences du
 * précédent sont maîtrisées, et il reste ouvert ensuite : on mémorise
 * l'ouverture dans la progression pour ne jamais reverrouiller.
 */
export function niveauxDebloques(progression) {
  progression.niveauxOuverts ??= [1];
  for (let i = 0; i < NIVEAUX.length - 1; i++) {
    const courant = NIVEAUX[i];
    const suivant = NIVEAUX[i + 1];
    if (progression.niveauxOuverts.includes(suivant.numero)) continue;
    const tout = courant.competences.every((c) => etatCompetence(progression, c).maitrisee);
    if (tout && progression.niveauxOuverts.includes(courant.numero)) progression.niveauxOuverts.push(suivant.numero);
  }
  return [...progression.niveauxOuverts].sort((a, b) => a - b);
}

function poids(progression, code) {
  const { taux, maitrisee } = etatCompetence(progression, code);
  return maitrisee ? CONFIG.POIDS_RAPPEL : 1 - taux + CONFIG.POIDS_PLANCHER;
}

/** Tire un élément d'une liste pondérée [{ valeur, poids }]. */
function tirerPondere(hasard, liste) {
  const total = liste.reduce((s, e) => s + e.poids, 0);
  let curseur = hasard.entier(0, 1000000) / 1000000 * total;
  for (const e of liste) {
    curseur -= e.poids;
    if (curseur <= 0) return e.valeur;
  }
  return liste.at(-1).valeur;
}

function palierPour(progression, code) {
  const { taux } = etatCompetence(progression, code);
  if (taux < CONFIG.PALIER_2_DES) return 1;
  if (taux < CONFIG.PALIER_3_DES) return 2;
  return 3;
}

export function choisirItem(progression, hasard) {
  const niveaux = niveauxDebloques(progression);
  const competences = [...new Set(NIVEAUX.filter((n) => niveaux.includes(n.numero)).flatMap((n) => n.competences))];
  const competence = tirerPondere(hasard, competences.map((c) => ({ valeur: c, poids: poids(progression, c) })));

  const recentsGabarits = progression.historique.slice(-CONFIG.ESPACEMENT_GABARIT).map((t) => t.gabarit);
  let candidats = GABARITS.filter((g) => niveaux.includes(g.niveau) && g.competences.includes(competence));
  const espaces = candidats.filter((g) => !recentsGabarits.includes(g.id));
  if (espaces.length > 0) candidats = espaces;
  const gabarit = hasard.choisir(candidats);

  // Palier du niveau 4 : il monte avec le taux, et on laisse un peu de hasard
  // pour que les paliers bas restent visités.
  const palierMax = palierPour(progression, competence);
  const options = { palier: hasard.entier(1, palierMax) };

  const recents = progression.historique.slice(-CONFIG.ESPACEMENT_COEFFICIENTS);
  for (let essai = 0; essai < 30; essai++) {
    const item = tirerItem(gabarit, hasard, options);
    const deja = recents.some((t) => t.gabarit === item.gabarit && JSON.stringify(t.coefficients) === JSON.stringify(item.coefficients));
    if (!deja) return item;
  }
  return tirerItem(gabarit, hasard, options);
}

export function enregistrerTentative(progression, item, diagnostic, tempsMs) {
  const date = new Date().toISOString();
  const tentative = { juste: diagnostic.juste, code: diagnostic.juste ? null : diagnostic.code, temps: tempsMs, mode: item.mode, date };
  for (const code of item.competences) {
    progression.competences[code] ??= { tentatives: [] };
    const liste = progression.competences[code].tentatives;
    liste.push(tentative);
    if (liste.length > CONFIG.TAILLE_FENETRE) liste.splice(0, liste.length - CONFIG.TAILLE_FENETRE);
  }
  progression.historique.push({ gabarit: item.gabarit, coefficients: item.coefficients, juste: tentative.juste, code: tentative.code, temps: tempsMs, date });
  if (progression.historique.length > CONFIG.TAILLE_HISTORIQUE) {
    progression.historique.splice(0, progression.historique.length - CONFIG.TAILLE_HISTORIQUE);
  }
  progression.serie = diagnostic.juste ? progression.serie + 1 : 0;
  return progression;
}

export function bilanSession(tentatives) {
  const nbJustes = tentatives.filter((t) => t.juste).length;
  const nbItems = tentatives.length;
  const phrase = nbJustes === nbItems ? `${nbJustes} sur ${nbItems}, sans faute.` : `${nbJustes} sur ${nbItems}.`;
  const parCompetence = {};
  for (const t of tentatives) {
    for (const c of t.competences) {
      parCompetence[c] ??= { justes: 0, total: 0 };
      parCompetence[c].total++;
      if (t.juste) parCompetence[c].justes++;
    }
  }
  let suggestion = null;
  let pire = 1;
  for (const [code, { justes, total }] of Object.entries(parCompetence)) {
    const taux = justes / total;
    if (taux < pire) { pire = taux; suggestion = code; }
  }
  const texteSuggestion = suggestion ? `La prochaine fois, on travaille ${LIBELLES_COMPETENCES[suggestion]}.` : 'Continue comme ça.';
  return { phrase, suggestion, texteSuggestion };
}
```

- [ ] **Step 4: Lancer tous les tests**

Run: `cd /opt/algebre && npm test`
Expected: tout passe. Si « favorise la compétence faible » ou « paliers » échoue de peu, la graine est en cause, pas la logique : vérifier les poids avant de changer la graine.

- [ ] **Step 5: Commit**

```bash
cd /opt/algebre && git add -A && git commit -m "feat(adaptatif): fenêtre, maîtrise, déblocage, tirage pondéré, bilan" -m "Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 10: Stockage de la progression

**Files:**
- Create: `client/js/stockage.js`
- Test: `test/stockage.test.js`

**Interfaces:**
- Consumes: `adaptatif.js` (`creerProgression`).
- Produces: `creerStockage({ fetch, localStorage }) → { charger(), enregistrer(progression), renvoyerSiAttente(), exporter(progression) → string, importer(texte) → progression }`. `charger()` renvoie toujours une progression valide (neuve si rien n'existe). `enregistrer` renvoie `true` si le serveur a accepté, `false` sinon (gardé en attente).

- [ ] **Step 1: Écrire les tests**

`test/stockage.test.js` :

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerStockage, CLE_LOCALE, CLE_ATTENTE } from '../client/js/stockage.js';

/** Un localStorage en mémoire. */
function faireLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m };
}

/** Un fetch factice : `serveur` est l'état côté serveur, `panne` coupe le réseau. */
function faireFetch(etat) {
  etat.appels = [];
  return async (url, options = {}) => {
    etat.appels.push({ url, methode: options.method ?? 'GET' });
    if (etat.panne) throw new TypeError('Failed to fetch');
    if (url === '/api/progression' && (options.method ?? 'GET') === 'GET') {
      return { ok: true, json: async () => etat.serveur, text: async () => JSON.stringify(etat.serveur) };
    }
    if (url === '/api/progression' && options.method === 'PUT') {
      etat.serveur = JSON.parse(options.body);
      return { ok: true, json: async () => ({ ok: true }) };
    }
    return { ok: false, status: 404, json: async () => ({}) };
  };
}

test('charger : rien nulle part → progression neuve', async () => {
  const etat = { serveur: {} };
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: faireLocalStorage() });
  const p = await s.charger();
  assert.equal(p.version, 1);
  assert.deepEqual(p.historique, []);
});

test('charger : serveur corrompu ou vide → progression neuve, sans planter', async () => {
  const etat = { serveur: { n: 'importe quoi' } };
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: faireLocalStorage() });
  assert.equal((await s.charger()).version, 1);
  const etat2 = { serveur: null };
  const s2 = creerStockage({ fetch: faireFetch(etat2), localStorage: faireLocalStorage() });
  assert.equal((await s2.charger()).version, 1);
});

test('enregistrer écrit le localStorage puis le serveur', async () => {
  const etat = { serveur: {} };
  const ls = faireLocalStorage();
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: ls });
  const p = await s.charger();
  p.serie = 4;
  assert.equal(await s.enregistrer(p), true);
  assert.ok(p.modifieLe);
  assert.equal(JSON.parse(ls.getItem(CLE_LOCALE)).serie, 4);
  assert.equal(etat.serveur.serie, 4);
  assert.equal(ls.getItem(CLE_ATTENTE), null);
});

test('hors ligne : enregistrer garde en attente, renvoyerSiAttente rattrape', async () => {
  const etat = { serveur: {}, panne: true };
  const ls = faireLocalStorage();
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: ls });
  const p = await s.charger();
  p.serie = 2;
  assert.equal(await s.enregistrer(p), false);
  assert.equal(ls.getItem(CLE_ATTENTE), '1');
  etat.panne = false;
  assert.equal(await s.renvoyerSiAttente(), true);
  assert.equal(etat.serveur.serie, 2);
  assert.equal(ls.getItem(CLE_ATTENTE), null);
});

test('charger : le plus récent gagne, et le local plus récent est renvoyé au serveur', async () => {
  const ls = faireLocalStorage();
  ls.setItem(CLE_LOCALE, JSON.stringify({ version: 1, modifieLe: '2026-10-09T10:00:00.000Z', serie: 7, competences: {}, historique: [], sessions: [] }));
  const etat = { serveur: { version: 1, modifieLe: '2026-10-09T09:00:00.000Z', serie: 1, competences: {}, historique: [], sessions: [] } };
  const s = creerStockage({ fetch: faireFetch(etat), localStorage: ls });
  const p = await s.charger();
  assert.equal(p.serie, 7);
  assert.equal(etat.serveur.serie, 7, 'le local plus récent a été poussé');
  etat.serveur.modifieLe = '2026-10-09T11:00:00.000Z';
  etat.serveur.serie = 9;
  assert.equal((await s.charger()).serie, 9);
});

test('exporter / importer', () => {
  const s = creerStockage({ fetch: async () => { throw new Error(); }, localStorage: faireLocalStorage() });
  const p = { version: 1, modifieLe: null, nomApp: 'Zog', serie: 0, competences: {}, historique: [], sessions: [] };
  const texte = s.exporter(p);
  assert.deepEqual(s.importer(texte), p);
  assert.throws(() => s.importer('{"version": 2}'));
  assert.throws(() => s.importer('pas du json'));
});
```

- [ ] **Step 2: Lancer, vérifier l'échec**

Run: `cd /opt/algebre && node --test test/stockage.test.js`
Expected: échec, module introuvable.

- [ ] **Step 3: Écrire `client/js/stockage.js`**

```js
// client/js/stockage.js — où va la progression.
//
// La page est servie par le serveur, qui garde un fichier JSON par compte.
// Mais un téléphone perd le réseau : on écrit donc TOUJOURS d'abord dans le
// localStorage du navigateur, puis on envoie au serveur ; si l'envoi échoue,
// on note qu'il est en attente et on réessaie plus tard.
//
// `fetch` et `localStorage` sont injectables pour que les tests tournent en
// Node, sans navigateur.

import { creerProgression } from './adaptatif.js';

export const CLE_LOCALE = 'algebre.progression';
export const CLE_ATTENTE = 'algebre.envoiEnAttente';

/** Vrai si l'objet ressemble à une progression qu'on sait lire. */
function estProgression(p) {
  return !!p && typeof p === 'object' && p.version === 1 && Array.isArray(p.historique) && typeof p.competences === 'object';
}

export function creerStockage({ fetch = globalThis.fetch, localStorage = globalThis.localStorage } = {}) {
  function lireLocal() {
    try {
      const texte = localStorage.getItem(CLE_LOCALE);
      const p = texte ? JSON.parse(texte) : null;
      return estProgression(p) ? p : null;
    } catch {
      return null;
    }
  }

  function ecrireLocal(p) {
    try { localStorage.setItem(CLE_LOCALE, JSON.stringify(p)); } catch { /* quota ou navigation privée : tant pis */ }
  }

  async function lireServeur() {
    try {
      const reponse = await fetch('/api/progression');
      if (!reponse.ok) return null;
      const p = await reponse.json();
      return estProgression(p) ? p : null;
    } catch {
      return null;
    }
  }

  async function envoyer(p) {
    try {
      const reponse = await fetch('/api/progression', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(p),
      });
      if (!reponse.ok) throw new Error(`HTTP ${reponse.status}`);
      try { localStorage.removeItem(CLE_ATTENTE); } catch { /* idem */ }
      return true;
    } catch {
      try { localStorage.setItem(CLE_ATTENTE, '1'); } catch { /* idem */ }
      return false;
    }
  }

  async function charger() {
    const local = lireLocal();
    const serveur = await lireServeur();
    if (!local && !serveur) return creerProgression();
    if (!serveur) return local;
    if (!local) return serveur;
    if ((local.modifieLe ?? '') > (serveur.modifieLe ?? '')) {
      await envoyer(local);
      return local;
    }
    return serveur;
  }

  async function enregistrer(p) {
    p.modifieLe = new Date().toISOString();
    ecrireLocal(p);
    return envoyer(p);
  }

  async function renvoyerSiAttente() {
    let enAttente = false;
    try { enAttente = localStorage.getItem(CLE_ATTENTE) === '1'; } catch { /* idem */ }
    const local = lireLocal();
    if (!enAttente || !local) return true;
    return envoyer(local);
  }

  function exporter(p) {
    return JSON.stringify(p, null, 2);
  }

  function importer(texte) {
    const p = JSON.parse(texte);
    if (!estProgression(p)) throw new Error('Ce fichier n’est pas une progression lisible.');
    return p;
  }

  return { charger, enregistrer, renvoyerSiAttente, exporter, importer };
}
```

- [ ] **Step 4: Lancer tous les tests**

Run: `cd /opt/algebre && npm test`
Expected: tout passe.

- [ ] **Step 5: Commit**

```bash
cd /opt/algebre && git add -A && git commit -m "feat(stockage): localStorage d'abord, serveur ensuite, envoi en attente" -m "Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 11: Serveur, comptes et script de ligne de commande

**Files:**
- Create: `serveur.js`, `outils/compte.js`, `.env.example`
- Test: `test/serveur.test.js`, `test/compte.test.js`

**Interfaces:**
- Produces:
  - `creerApplication({ dossierData, secret, nomAppProvisoire, enProduction, delaiEchecMs }) → app Express`.
  - `lireComptes(chemin) → [{ identifiant, hachage, role }]`, `ecrireAtomique(chemin, contenu)`, `IDENTIFIANT_VALIDE` (regex).
  - Routes : `GET /connexion`, `GET /style.css`, `POST /api/connexion` `{ identifiant, motDePasse }` → `{ identifiant, role }` ou 401 ; `POST /api/deconnexion` ; garde ; `GET /api/compte` → `{ identifiant, role, nomAppProvisoire }` ; `GET /api/progression` → objet ou `{}` ; `PUT /api/progression`.
  - `outils/compte.js` : `ajouterCompte(comptes, identifiant, role, motDePasse) → comptes`, `changerMotDePasse(comptes, identifiant, motDePasse) → comptes` (purs, testés) ; commandes `creer`, `mot-de-passe`, `lister`.

- [ ] **Step 1: Installer les dépendances**

```bash
cd /opt/algebre && npm install express@5 cookie-session@2 bcryptjs@3
```

Vérifier dans `package.json` que seules ces trois dépendances figurent.

- [ ] **Step 2: Écrire les tests du serveur**

`test/serveur.test.js` :

```js
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { creerApplication } from '../serveur.js';

let dossier;
let serveur;
let base;

/** Extrait les cookies d'une réponse pour les renvoyer à la requête suivante. */
function cookiesDe(reponse) {
  return reponse.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
}

async function connexion(identifiant, motDePasse) {
  const r = await fetch(`${base}/api/connexion`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifiant, motDePasse }),
    redirect: 'manual',
  });
  return { r, cookies: cookiesDe(r) };
}

before(async () => {
  dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'algebre-'));
  fs.writeFileSync(path.join(dossier, 'comptes.json'), JSON.stringify([
    { identifiant: 'eleve', hachage: bcrypt.hashSync('secret123', 4), role: 'eleve' },
    { identifiant: 'parent', hachage: bcrypt.hashSync('papa1234', 4), role: 'parent' },
  ]));
  const app = creerApplication({ dossierData: dossier, secret: 'test', nomAppProvisoire: 'Test', delaiEchecMs: 0 });
  await new Promise((ok) => { serveur = app.listen(0, ok); });
  base = `http://127.0.0.1:${serveur.address().port}`;
});

after(() => {
  serveur.close();
  fs.rmSync(dossier, { recursive: true, force: true });
});

test('la page de connexion et la feuille de style sont publiques', async () => {
  assert.equal((await fetch(`${base}/connexion`)).status, 200);
  assert.equal((await fetch(`${base}/style.css`)).status, 200);
});

test('sans session : redirection vers /connexion pour une page, 401 pour l’API', async () => {
  const page = await fetch(`${base}/`, { redirect: 'manual' });
  assert.equal(page.status, 302);
  assert.equal(page.headers.get('location'), '/connexion');
  const api = await fetch(`${base}/api/progression`);
  assert.equal(api.status, 401);
});

test('connexion refusée : mauvais mot de passe, compte inconnu, corps vide', async () => {
  assert.equal((await connexion('eleve', 'faux')).r.status, 401);
  assert.equal((await connexion('inconnu', 'secret123')).r.status, 401);
  const vide = await fetch(`${base}/api/connexion`, { method: 'POST' });
  assert.equal(vide.status, 401);
});

test('un identifiant qui ressemble à un chemin est refusé sans toucher au disque', async () => {
  assert.equal((await connexion('../comptes', 'secret123')).r.status, 401);
  assert.equal((await connexion('a/b', 'secret123')).r.status, 401);
});

test('connexion réussie, compte, progression vide, écriture puis relecture', async () => {
  const { r, cookies } = await connexion('eleve', 'secret123');
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { identifiant: 'eleve', role: 'eleve' });

  const compte = await (await fetch(`${base}/api/compte`, { headers: { cookie: cookies } })).json();
  assert.deepEqual(compte, { identifiant: 'eleve', role: 'eleve', nomAppProvisoire: 'Test' });

  const vide = await (await fetch(`${base}/api/progression`, { headers: { cookie: cookies } })).json();
  assert.deepEqual(vide, {});

  const put = await fetch(`${base}/api/progression`, {
    method: 'PUT',
    headers: { cookie: cookies, 'Content-Type': 'application/json' },
    body: JSON.stringify({ version: 1, serie: 3, competences: {}, historique: [], sessions: [] }),
  });
  assert.equal(put.status, 200);
  const relu = await (await fetch(`${base}/api/progression`, { headers: { cookie: cookies } })).json();
  assert.equal(relu.serie, 3);
  assert.ok(fs.existsSync(path.join(dossier, 'progression', 'eleve.json')));
  assert.ok(!fs.readdirSync(path.join(dossier, 'progression')).some((f) => f.endsWith('.tmp')), 'pas de fichier temporaire oublié');
});

test('PUT refuse ce qui n’est pas un objet JSON', async () => {
  const { cookies } = await connexion('eleve', 'secret123');
  const r = await fetch(`${base}/api/progression`, { method: 'PUT', headers: { cookie: cookies, 'Content-Type': 'application/json' }, body: '[1,2]' });
  assert.equal(r.status, 400);
});

test('la page d’accueil est servie derrière la garde', async () => {
  const { cookies } = await connexion('eleve', 'secret123');
  const r = await fetch(`${base}/`, { headers: { cookie: cookies } });
  assert.equal(r.status, 200);
  assert.ok((await r.text()).includes('<html'));
});

test('déconnexion : la session ne vaut plus rien', async () => {
  const { cookies } = await connexion('eleve', 'secret123');
  const d = await fetch(`${base}/api/deconnexion`, { method: 'POST', headers: { cookie: cookies } });
  const apres = cookiesDe(d);
  const r = await fetch(`${base}/api/compte`, { headers: { cookie: apres } });
  assert.equal(r.status, 401);
});

test('comptes.json est relu à chaque connexion', async () => {
  const chemin = path.join(dossier, 'comptes.json');
  const comptes = JSON.parse(fs.readFileSync(chemin, 'utf8'));
  comptes.push({ identifiant: 'nouveau', hachage: bcrypt.hashSync('nouveau12', 4), role: 'eleve' });
  fs.writeFileSync(chemin, JSON.stringify(comptes));
  assert.equal((await connexion('nouveau', 'nouveau12')).r.status, 200);
});
```

- [ ] **Step 3: Écrire les tests du script de comptes**

`test/compte.test.js` :

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import { ajouterCompte, changerMotDePasse } from '../outils/compte.js';

test('ajouterCompte hache le mot de passe et refuse les doublons et les identifiants invalides', () => {
  const comptes = ajouterCompte([], 'eleve', 'eleve', 'secret123');
  assert.equal(comptes.length, 1);
  assert.equal(comptes[0].identifiant, 'eleve');
  assert.equal(comptes[0].role, 'eleve');
  assert.ok(bcrypt.compareSync('secret123', comptes[0].hachage));
  assert.throws(() => ajouterCompte(comptes, 'eleve', 'parent', 'x'), /existe/);
  assert.throws(() => ajouterCompte(comptes, 'Élève!', 'eleve', 'secret123'), /identifiant/i);
  assert.throws(() => ajouterCompte(comptes, 'prof', 'admin', 'secret123'), /rôle/i);
  assert.throws(() => ajouterCompte(comptes, 'prof', 'parent', 'court'), /8/);
});

test('changerMotDePasse', () => {
  let comptes = ajouterCompte([], 'eleve', 'eleve', 'secret123');
  comptes = changerMotDePasse(comptes, 'eleve', 'nouveau123');
  assert.ok(bcrypt.compareSync('nouveau123', comptes[0].hachage));
  assert.throws(() => changerMotDePasse(comptes, 'inconnu', 'nouveau123'), /inconnu/);
});
```

- [ ] **Step 4: Lancer, vérifier l'échec**

Run: `cd /opt/algebre && node --test test/serveur.test.js test/compte.test.js`
Expected: échec, modules introuvables.

- [ ] **Step 5: Écrire `serveur.js`**

```js
// serveur.js — le serveur, et il fait exprès de faire peu.
//
// Trois responsabilités : reconnaître un compte (identifiant + mot de passe),
// rendre le fichier de progression du compte connecté, l'enregistrer. Il ne
// génère aucun exercice et ne corrige rien : tout cela vit dans client/js.
//
// L'ORDRE DES MONTAGES EST LA SÉCURITÉ : ce qui est monté avant la garde est
// public, tout ce qui vient après exige une session. Ne pas déplacer.

import express from 'express';
import cookieSession from 'cookie-session';
import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = path.dirname(fileURLToPath(import.meta.url));
const CLIENT = path.join(RACINE, 'client');
const JOUR = 24 * 60 * 60 * 1000;

/** Un identifiant sert de nom de fichier : lettres minuscules, chiffres, - et _ seulement. */
export const IDENTIFIANT_VALIDE = /^[a-z0-9_-]{1,32}$/;

export function lireComptes(chemin) {
  if (!fs.existsSync(chemin)) return [];
  return JSON.parse(fs.readFileSync(chemin, 'utf8'));
}

/** Écrit dans un fichier temporaire puis renomme : on ne lit jamais un fichier à moitié écrit. */
export function ecrireAtomique(chemin, contenu) {
  const temporaire = `${chemin}.${process.pid}.tmp`;
  fs.writeFileSync(temporaire, contenu);
  fs.renameSync(temporaire, chemin);
}

export function creerApplication({ dossierData, secret, nomAppProvisoire = 'Algèbre', enProduction = false, delaiEchecMs = 500 }) {
  const cheminComptes = path.join(dossierData, 'comptes.json');
  const dossierProgression = path.join(dossierData, 'progression');
  fs.mkdirSync(dossierProgression, { recursive: true });
  const cheminProgression = (identifiant) => path.join(dossierProgression, `${identifiant}.json`);

  const app = express();
  app.set('trust proxy', 1); // derrière Traefik : adresse source et cookie Secure corrects
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieSession({
    name: 'session',
    secret,
    httpOnly: true,
    secure: enProduction,
    sameSite: 'strict',
    maxAge: 30 * JOUR,
  }));
  // Prolonger la session à chaque visite : cookie-session ne renvoie le cookie
  // que s'il change, d'où cette date du jour qui change… une fois par jour.
  app.use((req, res, next) => {
    if (req.session.identifiant) req.session.jour = new Date().toISOString().slice(0, 10);
    next();
  });

  // ── Public ────────────────────────────────────────────────────────────────
  app.get('/connexion', (req, res) => res.sendFile(path.join(CLIENT, 'connexion.html')));
  app.get('/style.css', (req, res) => res.sendFile(path.join(CLIENT, 'style.css')));

  app.post('/api/connexion', async (req, res) => {
    const { identifiant, motDePasse } = req.body ?? {};
    const compte = typeof identifiant === 'string' && IDENTIFIANT_VALIDE.test(identifiant)
      ? lireComptes(cheminComptes).find((c) => c.identifiant === identifiant)
      : null;
    if (compte && typeof motDePasse === 'string' && await bcrypt.compare(motDePasse, compte.hachage)) {
      req.session.identifiant = compte.identifiant;
      req.session.role = compte.role;
      return res.json({ identifiant: compte.identifiant, role: compte.role });
    }
    console.warn(`Connexion refusée pour « ${String(identifiant).slice(0, 40)} » depuis ${req.ip}`);
    await new Promise((r) => setTimeout(r, delaiEchecMs));
    res.status(401).json({ erreur: 'Identifiant ou mot de passe incorrect.' });
  });

  app.post('/api/deconnexion', (req, res) => {
    req.session = null;
    res.json({ ok: true });
  });

  // ── La garde ──────────────────────────────────────────────────────────────
  app.use((req, res, next) => {
    if (req.session.identifiant) return next();
    if (req.path.startsWith('/api/')) return res.status(401).json({ erreur: 'Non connecté.' });
    res.redirect('/connexion');
  });

  // ── Derrière la garde ─────────────────────────────────────────────────────
  app.use(express.static(CLIENT));

  app.get('/api/compte', (req, res) => {
    res.json({ identifiant: req.session.identifiant, role: req.session.role, nomAppProvisoire });
  });

  app.get('/api/progression', (req, res) => {
    const chemin = cheminProgression(req.session.identifiant);
    if (!fs.existsSync(chemin)) return res.json({});
    res.type('json').send(fs.readFileSync(chemin, 'utf8'));
  });

  app.put('/api/progression', (req, res) => {
    const corps = req.body;
    if (!corps || typeof corps !== 'object' || Array.isArray(corps)) {
      return res.status(400).json({ erreur: 'Une progression est un objet JSON.' });
    }
    ecrireAtomique(cheminProgression(req.session.identifiant), JSON.stringify(corps, null, 2));
    res.json({ ok: true });
  });

  return app;
}

// ── Démarrage, seulement si ce fichier est lancé directement ─────────────────
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 3000);
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    console.error('SESSION_SECRET manque : voir .env.example');
    process.exit(1);
  }
  const app = creerApplication({
    dossierData: path.join(RACINE, 'data'),
    secret,
    nomAppProvisoire: process.env.NOM_APP_PROVISOIRE ?? 'Algèbre',
    enProduction: process.env.NODE_ENV === 'production',
  });
  app.listen(port, () => console.log(`Algèbre écoute sur http://localhost:${port}`));
}
```

- [ ] **Step 6: Écrire `outils/compte.js`**

```js
#!/usr/bin/env node
// outils/compte.js — créer un compte, changer un mot de passe, lister.
//
//   node outils/compte.js creer <identifiant> <eleve|parent>
//   node outils/compte.js mot-de-passe <identifiant>
//   node outils/compte.js lister
//
// Le mot de passe est demandé au clavier, sans écho. En production :
//   docker compose exec algebre node outils/compte.js creer <identifiant> eleve

import bcrypt from 'bcryptjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lireComptes, ecrireAtomique, IDENTIFIANT_VALIDE } from '../serveur.js';

const ROLES = ['eleve', 'parent'];
const COUT_BCRYPT = 10;
const LONGUEUR_MIN = 8;

function verifierMotDePasse(motDePasse) {
  if (typeof motDePasse !== 'string' || motDePasse.length < LONGUEUR_MIN) {
    throw new Error(`Le mot de passe doit faire au moins ${LONGUEUR_MIN} caractères.`);
  }
}

export function ajouterCompte(comptes, identifiant, role, motDePasse) {
  if (!IDENTIFIANT_VALIDE.test(identifiant)) throw new Error('Identifiant invalide : minuscules, chiffres, - et _ (32 au plus).');
  if (!ROLES.includes(role)) throw new Error(`Rôle inconnu : ${role} (attendu : ${ROLES.join(' ou ')}).`);
  if (comptes.some((c) => c.identifiant === identifiant)) throw new Error(`Le compte ${identifiant} existe déjà.`);
  verifierMotDePasse(motDePasse);
  return [...comptes, { identifiant, hachage: bcrypt.hashSync(motDePasse, COUT_BCRYPT), role }];
}

export function changerMotDePasse(comptes, identifiant, motDePasse) {
  if (!comptes.some((c) => c.identifiant === identifiant)) throw new Error(`Compte inconnu : ${identifiant}.`);
  verifierMotDePasse(motDePasse);
  return comptes.map((c) => (c.identifiant === identifiant ? { ...c, hachage: bcrypt.hashSync(motDePasse, COUT_BCRYPT) } : c));
}

/** Lit une ligne au clavier sans l'afficher (mode brut du terminal). */
function demanderSansEcho(invite) {
  return new Promise((resoudre) => {
    process.stdout.write(invite);
    const entree = process.stdin;
    if (entree.isTTY) entree.setRawMode(true);
    entree.resume();
    entree.setEncoding('utf8');
    let saisie = '';
    const ecouter = (touche) => {
      if (touche === '\r' || touche === '\n') {
        if (entree.isTTY) entree.setRawMode(false);
        entree.pause();
        entree.off('data', ecouter);
        process.stdout.write('\n');
        resoudre(saisie);
      } else if (touche === '\u0003') {
        process.exit(1);
      } else if (touche === '\u007f' || touche === '\b') {
        saisie = saisie.slice(0, -1);
      } else {
        saisie += touche;
      }
    };
    entree.on('data', ecouter);
  });
}

async function principal() {
  const [commande, identifiant, role] = process.argv.slice(2);
  const chemin = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data', 'comptes.json');
  const comptes = lireComptes(chemin);
  if (commande === 'lister') {
    for (const c of comptes) console.log(`${c.identifiant}\t${c.role}`);
    return;
  }
  if (commande === 'creer' && identifiant && role) {
    const mdp = await demanderSansEcho(`Mot de passe pour ${identifiant} : `);
    const confirmation = await demanderSansEcho('Encore une fois : ');
    if (mdp !== confirmation) throw new Error('Les deux saisies diffèrent.');
    ecrireAtomique(chemin, JSON.stringify(ajouterCompte(comptes, identifiant, role, mdp), null, 2));
    console.log(`Compte ${identifiant} (${role}) créé.`);
    return;
  }
  if (commande === 'mot-de-passe' && identifiant) {
    const mdp = await demanderSansEcho(`Nouveau mot de passe pour ${identifiant} : `);
    ecrireAtomique(chemin, JSON.stringify(changerMotDePasse(comptes, identifiant, mdp), null, 2));
    console.log(`Mot de passe de ${identifiant} changé.`);
    return;
  }
  console.log('Usage :\n  creer <identifiant> <eleve|parent>\n  mot-de-passe <identifiant>\n  lister');
  process.exit(2);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  principal().catch((e) => { console.error(e.message); process.exit(1); });
}
```

- [ ] **Step 7: Créer des pages minimales pour que les tests passent, et `.env.example`**

Les vraies pages viennent en tâche 12 ; pour l'instant, deux fichiers juste suffisants :

`client/connexion.html` : `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Connexion</title></head><body>Connexion</body></html>`

`client/index.html` : `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Algèbre</title></head><body>Jeu</body></html>`

`client/style.css` : `/* tâche 12 */`

`.env.example` :

```
# Secret qui signe le cookie de session : long et aléatoire.
#   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
SESSION_SECRET=
# Nom affiché tant que l'élève n'en a pas choisi un.
NOM_APP_PROVISOIRE=Algèbre
```

- [ ] **Step 8: Lancer tous les tests**

Run: `cd /opt/algebre && npm test`
Expected: tout passe.

- [ ] **Step 9: Essai manuel du script**

```bash
cd /opt/algebre && node outils/compte.js lister && echo "---" && node outils/compte.js
```

Expected: liste vide, puis l'usage et un code de sortie 2.

- [ ] **Step 10: Commit**

```bash
cd /opt/algebre && git add -A && git commit -m "feat(serveur): connexion, garde, progression, script de comptes" -m "Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 12: Le composant de saisie à trous et les pages

**Files:**
- Create: `client/js/trous.js`
- Replace: `client/connexion.html`, `client/index.html`, `client/style.css`
- Test: `test/trous.test.js`

**Interfaces:**
- Consumes: `moteur.js` (`monomeHtml`, `polynome`), `gabarits.js` (`FORMES`).
- Produces:
  - Pur, testé en Node : `interpreterSaisie(texteBrut) → { chiffres, basculer }` (retire tout ce qui n'est pas chiffre ; `basculer` vaut vrai si un `-` a été tapé), `valeurDuTrou(signe, chiffres) → entier | null` (`null` si vide).
  - DOM : `rendreDeveloppement(conteneur, structure, surValider) → { lire() → polynôme | null, focus() }`, `rendreFactorisation(conteneur, second, surValider) → { lire() → { forme, coefficients } | null, focus() }`. `surValider` est appelé sur Entrée dans le dernier trou.

- [ ] **Step 1: Écrire les tests des fonctions pures**

`test/trous.test.js` :

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { interpreterSaisie, valeurDuTrou } from '../client/js/trous.js';

test('interpreterSaisie garde les chiffres et repère le moins', () => {
  assert.deepEqual(interpreterSaisie('12'), { chiffres: '12', basculer: false });
  assert.deepEqual(interpreterSaisie('-3'), { chiffres: '3', basculer: true });
  assert.deepEqual(interpreterSaisie('−3'), { chiffres: '3', basculer: true });
  assert.deepEqual(interpreterSaisie('a1b'), { chiffres: '1', basculer: false });
  assert.deepEqual(interpreterSaisie(''), { chiffres: '', basculer: false });
  assert.deepEqual(interpreterSaisie('1234'), { chiffres: '123', basculer: false }, 'trois chiffres au plus');
});

test('valeurDuTrou', () => {
  assert.equal(valeurDuTrou('+', '12'), 12);
  assert.equal(valeurDuTrou('−', '12'), -12);
  assert.equal(valeurDuTrou('+', ''), null);
  assert.equal(valeurDuTrou('−', '0'), 0);
});
```

- [ ] **Step 2: Lancer, vérifier l'échec**

Run: `cd /opt/algebre && node --test test/trous.test.js`
Expected: échec, module introuvable.

- [ ] **Step 3: Écrire `client/js/trous.js`**

```js
// client/js/trous.js — le composant de saisie : des trous à remplir.
//
// Un trou, c'est un bouton de signe (+ ou −) et un champ numérique. Pourquoi
// un bouton de signe ? Parce que le clavier numérique des téléphones n'a pas
// toujours de touche moins. Sur ordinateur, taper « - » dans le champ bascule
// aussi le signe. Un trou vide vaut zéro.
//
// Deux rendus : le développement (la structure est imposée, on remplit les
// coefficients) et la factorisation (on choisit d'abord la forme).
//
// Les deux fonctions pures du haut sont testées en Node ; le reste manipule
// le DOM et se vérifie à l'écran.

import { monomeHtml, polynome, MOINS } from './moteur.js';
import { FORMES } from './gabarits.js';

const CHIFFRES_MAX = 3;

export function interpreterSaisie(texteBrut) {
  const basculer = texteBrut.includes('-') || texteBrut.includes(MOINS);
  const chiffres = texteBrut.replace(/[^0-9]/g, '').slice(0, CHIFFRES_MAX);
  return { chiffres, basculer };
}

export function valeurDuTrou(signe, chiffres) {
  if (chiffres === '') return null;
  const absolu = parseInt(chiffres, 10);
  return signe === MOINS ? -absolu : absolu;
}

// ── Un trou ──────────────────────────────────────────────────────────────────

function creerTrou(nom) {
  const element = document.createElement('span');
  element.className = 'trou';

  const signe = document.createElement('button');
  signe.type = 'button';
  signe.className = 'signe';
  signe.textContent = '+';
  signe.setAttribute('aria-label', `signe de ${nom}`);
  signe.addEventListener('click', () => { signe.textContent = signe.textContent === '+' ? MOINS : '+'; });

  const champ = document.createElement('input');
  champ.type = 'text';
  champ.inputMode = 'numeric';
  champ.autocomplete = 'off';
  champ.setAttribute('aria-label', `coefficient ${nom}`);
  champ.addEventListener('input', () => {
    const { chiffres, basculer } = interpreterSaisie(champ.value);
    if (basculer) signe.textContent = signe.textContent === '+' ? MOINS : '+';
    champ.value = chiffres;
  });

  element.append(signe, champ);
  return {
    nom,
    element,
    champ,
    lire: () => valeurDuTrou(signe.textContent, champ.value),
    focus: () => champ.focus(),
  };
}

/** Entrée passe au trou suivant ; sur le dernier, elle valide. */
function brancherEntree(trous, surValider) {
  trous.forEach((trou, i) => {
    trou.champ.addEventListener('keydown', (evenement) => {
      if (evenement.key !== 'Enter') return;
      evenement.preventDefault();
      if (i + 1 < trous.length) trous[i + 1].focus();
      else surValider();
    });
  });
}

/** Lit tous les trous ; null si aucun n'est rempli, sinon { nom: valeur } avec 0 pour les vides. */
function lireTous(trous) {
  if (trous.every((t) => t.lire() === null)) return null;
  const valeurs = {};
  for (const t of trous) valeurs[t.nom] = t.lire() ?? 0;
  return valeurs;
}

// ── Développement ────────────────────────────────────────────────────────────

export function rendreDeveloppement(conteneur, structure, surValider) {
  conteneur.innerHTML = '';
  const zone = document.createElement('div');
  zone.className = 'expression saisie';
  const trous = [];
  structure.forEach((monome, i) => {
    if (i > 0) zone.append(' + ');
    const trou = creerTrou(monome);
    trous.push(trou);
    zone.append(trou.element);
    const m = document.createElement('span');
    m.innerHTML = monomeHtml(monome);
    zone.append(m);
  });
  conteneur.append(zone);
  brancherEntree(trous, surValider);
  return {
    lire() {
      const valeurs = lireTous(trous);
      return valeurs === null ? null : polynome(valeurs);
    },
    focus: () => trous[0].focus(),
  };
}

// ── Factorisation ────────────────────────────────────────────────────────────

function libelleHtml(libelle) {
  return libelle.replace('²', '<sup>2</sup>').replaceAll('−', MOINS);
}

function rendreMotif(zone, motif, second, surValider) {
  zone.innerHTML = '';
  const trous = [];
  for (const jeton of motif) {
    if (jeton.startsWith('$')) {
      const trou = creerTrou(jeton.slice(1));
      trous.push(trou);
      zone.append(trou.element);
    } else if (jeton === 'S') {
      const s = document.createElement('span');
      s.innerHTML = monomeHtml(second);
      zone.append(s);
    } else if (jeton === '²') {
      zone.insertAdjacentHTML('beforeend', '<sup>2</sup>');
    } else {
      zone.append(jeton.replaceAll('−', MOINS));
    }
  }
  brancherEntree(trous, surValider);
  return trous;
}

export function rendreFactorisation(conteneur, second, surValider) {
  conteneur.innerHTML = '';
  const boutons = document.createElement('div');
  boutons.className = 'formes';
  boutons.setAttribute('role', 'group');
  boutons.setAttribute('aria-label', 'Choisir la forme');
  const zone = document.createElement('div');
  zone.className = 'expression saisie';
  zone.textContent = 'Choisis d’abord la forme.';

  let formeChoisie = null;
  let trous = [];
  for (const [id, forme] of Object.entries(FORMES)) {
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.innerHTML = libelleHtml(forme.libelle);
    bouton.setAttribute('aria-pressed', 'false');
    bouton.addEventListener('click', () => {
      formeChoisie = id;
      for (const b of boutons.children) b.setAttribute('aria-pressed', String(b === bouton));
      trous = rendreMotif(zone, forme.motif, second, surValider);
      trous[0].focus();
    });
    boutons.append(bouton);
  }
  conteneur.append(boutons, zone);
  return {
    lire() {
      if (!formeChoisie) return null;
      const coefficients = lireTous(trous);
      return coefficients === null ? null : { forme: formeChoisie, coefficients };
    },
    focus: () => boutons.firstChild.focus(),
  };
}
```

- [ ] **Step 4: Lancer les tests**

Run: `cd /opt/algebre && npm test`
Expected: tout passe.

- [ ] **Step 5: Écrire `client/connexion.html`**

```html
<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Connexion</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body class="page-connexion">
  <main class="carte">
    <h1>Connexion</h1>
    <form id="formulaire" autocomplete="on">
      <label>Identifiant
        <input name="identifiant" autocomplete="username" autocapitalize="none" required>
      </label>
      <label>Mot de passe
        <input name="motDePasse" type="password" autocomplete="current-password" required>
      </label>
      <p id="erreur" class="erreur" role="alert" hidden></p>
      <button type="submit" class="principal">Entrer</button>
    </form>
  </main>
  <script>
    // Envoie identifiant et mot de passe au serveur ; en cas de succès, va au jeu.
    const formulaire = document.getElementById('formulaire');
    const erreur = document.getElementById('erreur');
    formulaire.addEventListener('submit', async (evenement) => {
      evenement.preventDefault();
      erreur.hidden = true;
      const donnees = Object.fromEntries(new FormData(formulaire));
      const reponse = await fetch('/api/connexion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(donnees),
      });
      if (reponse.ok) {
        location.href = '/';
      } else {
        erreur.textContent = (await reponse.json()).erreur ?? 'Connexion impossible.';
        erreur.hidden = false;
      }
    });
  </script>
</body>
</html>
```

- [ ] **Step 6: Écrire `client/index.html`**

```html
<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Algèbre</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <header class="entete">
    <h1 id="nom-app">Algèbre</h1>
    <p id="serie" class="serie" aria-live="polite" title="Réponses justes d’affilée"></p>
    <nav class="onglets" aria-label="Écrans">
      <button type="button" data-ecran="jeu" aria-pressed="true">Jouer</button>
      <button type="button" data-ecran="carte" aria-pressed="false">Carte</button>
      <button type="button" data-ecran="reglages" aria-pressed="false">Réglages</button>
    </nav>
  </header>

  <main>
    <section id="ecran-jeu" class="ecran">
      <p id="consigne" class="consigne"></p>
      <p id="enonce" class="expression enonce"></p>
      <div id="saisie"></div>
      <div id="retour" class="retour" aria-live="polite" hidden>
        <p id="retour-message"></p>
        <ol id="retour-correction" class="correction"></ol>
      </div>
      <div class="actions">
        <button type="button" id="valider" class="principal">Valider</button>
        <button type="button" id="suivant" class="principal" hidden>Suivant</button>
      </div>
      <div id="bilan" class="bilan" hidden>
        <p id="bilan-phrase"></p>
        <p id="bilan-suggestion"></p>
        <button type="button" id="encore" class="principal">Encore une série</button>
      </div>
    </section>

    <section id="ecran-carte" class="ecran" hidden>
      <h2>Carte de progression</h2>
      <div id="carte"></div>
    </section>

    <section id="ecran-reglages" class="ecran" hidden>
      <h2>Réglages</h2>
      <label>Nom de l’application
        <input id="reglage-nom" maxlength="24">
      </label>
      <button type="button" id="reglage-enregistrer-nom">Enregistrer le nom</button>
      <hr>
      <button type="button" id="exporter">Exporter ma progression</button>
      <label class="bouton">Importer une progression
        <input type="file" id="importer" accept="application/json" hidden>
      </label>
      <hr>
      <button type="button" id="deconnexion">Se déconnecter</button>
    </section>
  </main>

  <dialog id="dialogue-nom">
    <form method="dialog">
      <h2>Comment s’appelle ton application ?</h2>
      <p>Tu pourras changer plus tard dans les réglages.</p>
      <input id="dialogue-nom-champ" maxlength="24" required autofocus>
      <button type="submit" class="principal">C’est parti</button>
    </form>
  </dialog>

  <script type="module" src="/js/interface.js"></script>
</body>
</html>
```

- [ ] **Step 7: Écrire `client/style.css`**

```css
/* client/style.css — mobile d'abord, clair et sombre, aucune police externe. */

:root {
  --fond: #fbfaf7;
  --fond-carte: #ffffff;
  --texte: #1f2328;
  --texte-doux: #5c6670;
  --accent: #2f6fdf;
  --accent-texte: #ffffff;
  --juste: #1d8a4e;
  --faux: #c2410c;
  --bord: #d9d4ca;
  --focus: #f59e0b;
  --gouttiere: 16px;
  --rayon: 10px;
}
@media (prefers-color-scheme: dark) {
  :root {
    --fond: #15181c;
    --fond-carte: #1e2329;
    --texte: #e8e6e1;
    --texte-doux: #a3a9b1;
    --accent: #6ea0ff;
    --accent-texte: #0d1117;
    --juste: #4ade80;
    --faux: #fb923c;
    --bord: #343b44;
    --focus: #fbbf24;
  }
}

* { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; }
body {
  margin: 0;
  background: var(--fond);
  color: var(--texte);
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  font-size: 18px;
  line-height: 1.45;
  overflow-x: hidden;
}
main { padding: 0 var(--gouttiere) 48px; max-width: 640px; margin: 0 auto; }
h1 { font-size: 1.3rem; margin: 0; }
h2 { font-size: 1.15rem; }
:focus-visible { outline: 3px solid var(--focus); outline-offset: 2px; }
button, input { font: inherit; color: inherit; }

/* En-tête */
.entete {
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: 4px var(--gouttiere);
  padding: 12px var(--gouttiere) 8px;
  max-width: 640px;
  margin: 0 auto;
}
.serie { margin: 0; color: var(--texte-doux); font-variant-numeric: tabular-nums; min-height: 1.4em; }
.serie.palier { color: var(--accent); font-weight: 600; animation: pulsation 600ms ease-out; }
@keyframes pulsation { from { transform: scale(1.4); } to { transform: scale(1); } }
.onglets { grid-column: 1 / -1; display: flex; gap: 8px; }
.onglets button {
  flex: 1;
  padding: 8px;
  border: 1px solid var(--bord);
  border-radius: var(--rayon);
  background: var(--fond-carte);
}
.onglets button[aria-pressed="true"] { background: var(--accent); color: var(--accent-texte); border-color: var(--accent); }

/* Jeu */
.consigne { color: var(--texte-doux); margin: 16px 0 4px; }
.expression { font-size: 1.6rem; line-height: 1.8; overflow-wrap: anywhere; }
.enonce { margin: 0 0 16px; font-weight: 600; }
.saisie { display: flex; flex-wrap: wrap; align-items: center; gap: 2px; }
.trou { display: inline-flex; align-items: center; gap: 2px; margin: 0 2px; }
.trou .signe { width: 36px; height: 44px; border: 1px solid var(--bord); border-radius: var(--rayon) 0 0 var(--rayon); background: var(--fond-carte); font-size: 1.2rem; }
.trou input { width: 64px; height: 44px; border: 1px solid var(--bord); border-left: 0; border-radius: 0 var(--rayon) var(--rayon) 0; background: var(--fond-carte); text-align: center; font-size: 1.2rem; }
.formes { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
.formes button { padding: 8px 12px; border: 1px solid var(--bord); border-radius: var(--rayon); background: var(--fond-carte); font-size: 1rem; }
.formes button[aria-pressed="true"] { background: var(--accent); color: var(--accent-texte); border-color: var(--accent); }
.actions { margin: 20px 0; display: flex; gap: 12px; }
.principal { padding: 12px 20px; border: 0; border-radius: var(--rayon); background: var(--accent); color: var(--accent-texte); font-weight: 600; min-width: 140px; }
.retour { padding: 12px 16px; border-radius: var(--rayon); background: var(--fond-carte); border: 2px solid var(--bord); margin-top: 12px; }
.retour.juste { border-color: var(--juste); }
.retour.faux { border-color: var(--faux); }
.retour p { margin: 0 0 8px; }
.correction { margin: 0; padding-left: 20px; color: var(--texte-doux); }
.correction:empty { display: none; }
.bilan { padding: 16px; border-radius: var(--rayon); background: var(--fond-carte); border: 1px solid var(--bord); }

/* Carte */
.niveau { border: 1px solid var(--bord); border-radius: var(--rayon); padding: 12px 16px; margin-bottom: 12px; background: var(--fond-carte); }
.niveau h3 { margin: 0 0 8px; font-size: 1rem; }
.niveau.verrouille { opacity: 0.55; }
.competence { display: flex; justify-content: space-between; gap: 8px; padding: 4px 0; }
.competence .etat { color: var(--texte-doux); font-variant-numeric: tabular-nums; }
.competence.maitrisee .etat { color: var(--juste); font-weight: 600; }

/* Réglages et connexion */
label { display: block; margin: 12px 0 6px; }
label input:not([type="file"]) { display: block; width: 100%; margin-top: 4px; padding: 10px; border: 1px solid var(--bord); border-radius: var(--rayon); background: var(--fond-carte); }
#ecran-reglages button, .bouton { display: inline-block; margin: 8px 0; padding: 10px 16px; border: 1px solid var(--bord); border-radius: var(--rayon); background: var(--fond-carte); cursor: pointer; }
hr { border: 0; border-top: 1px solid var(--bord); margin: 16px 0; }
.page-connexion { display: grid; place-items: center; min-height: 100vh; padding: var(--gouttiere); }
.carte { width: 100%; max-width: 360px; padding: 24px; border-radius: var(--rayon); background: var(--fond-carte); border: 1px solid var(--bord); }
.erreur { color: var(--faux); }
dialog { border: 1px solid var(--bord); border-radius: var(--rayon); background: var(--fond-carte); color: var(--texte); padding: 24px; max-width: calc(100vw - 2 * var(--gouttiere)); }
dialog::backdrop { background: rgba(0, 0, 0, 0.5); }
dialog input { width: 100%; padding: 10px; margin: 12px 0; border: 1px solid var(--bord); border-radius: var(--rayon); background: var(--fond); }
```

- [ ] **Step 8: Lancer les tests et commit**

Run: `cd /opt/algebre && npm test`
Expected: tout passe (le test serveur vérifie toujours que `/connexion`, `/style.css` et `/` répondent).

```bash
cd /opt/algebre && git add -A && git commit -m "feat(client): composant de saisie à trous, pages et feuille de style" -m "Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 13: La page de jeu — boucle, retour, bilan, carte, réglages

**Files:**
- Create: `client/js/interface.js`
- Test: vérification à l'écran (pas de test unitaire : le module ne fait qu'assembler les autres, qui sont testés)

**Interfaces:**
- Consumes: `hasard.js`, `moteur.js` (`versHtml`), `gabarits.js` (`NIVEAUX`, `LIBELLES_COMPETENCES`), `erreurs.js` (`diagnostiquer`), `adaptatif.js` (`CONFIG`, `choisirItem`, `enregistrerTentative`, `bilanSession`, `etatCompetence`, `niveauxDebloques`), `stockage.js` (`creerStockage`), `trous.js` (`rendreDeveloppement`, `rendreFactorisation`).
- Produces: rien d'exporté ; la page fonctionne.

- [ ] **Step 1: Écrire `client/js/interface.js`**

```js
// client/js/interface.js — la page de jeu : elle assemble les autres modules.
//
// Elle ne calcule rien elle-même. Elle demande un item à l'engin, l'affiche,
// lit la réponse dans le composant de saisie, la fait juger par le diagnostic,
// enregistre le résultat et sauvegarde. Trois écrans : le jeu, la carte, les
// réglages. Aucune horloge visible : le temps est mesuré en silence.

import { creerHasard } from './hasard.js';
import { versHtml } from './moteur.js';
import { NIVEAUX, LIBELLES_COMPETENCES } from './gabarits.js';
import { diagnostiquer } from './erreurs.js';
import { CONFIG, choisirItem, enregistrerTentative, bilanSession, etatCompetence, niveauxDebloques } from './adaptatif.js';
import { creerStockage } from './stockage.js';
import { rendreDeveloppement, rendreFactorisation } from './trous.js';

const PALIERS_SERIE = [5, 10, 20];
const hasard = creerHasard();
const stockage = creerStockage();
const $ = (id) => document.getElementById(id);

// L'état de la page : ce qu'on est en train de faire.
const etat = {
  progression: null,
  item: null,
  saisie: null,        // le composant de saisie courant
  debut: 0,            // horodatage de l'affichage de l'item
  session: [],         // tentatives de la session en cours, pour le bilan
  nomAppProvisoire: 'Algèbre',
};

// ── Écrans ───────────────────────────────────────────────────────────────────

function montrerEcran(nom) {
  for (const section of document.querySelectorAll('.ecran')) section.hidden = section.id !== `ecran-${nom}`;
  for (const bouton of document.querySelectorAll('.onglets button')) bouton.setAttribute('aria-pressed', String(bouton.dataset.ecran === nom));
  if (nom === 'carte') rendreCarte();
  if (nom === 'reglages') $('reglage-nom').value = etat.progression.nomApp ?? '';
}

function rendreEntete() {
  $('nom-app').textContent = etat.progression.nomApp ?? etat.nomAppProvisoire;
  document.title = $('nom-app').textContent;
  const serie = etat.progression.serie;
  $('serie').textContent = serie >= 2 ? `${serie} d’affilée` : '';
}

// ── Boucle de jeu ────────────────────────────────────────────────────────────

function nouvelItem() {
  etat.item = choisirItem(etat.progression, hasard);
  const { item } = etat;
  $('consigne').textContent = item.sens === 'developper' ? 'Développe et réduis :' : 'Factorise :';
  $('enonce').innerHTML = versHtml(item.enonce);
  const conteneur = $('saisie');
  etat.saisie = item.sens === 'developper'
    ? rendreDeveloppement(conteneur, item.structure, valider)
    : rendreFactorisation(conteneur, item.second, valider);
  $('retour').hidden = true;
  $('retour').className = 'retour';
  $('valider').hidden = false;
  $('suivant').hidden = true;
  $('bilan').hidden = true;
  etat.debut = Date.now();
  etat.saisie.focus();
}

async function valider() {
  if ($('valider').hidden) return; // déjà validé
  const reponse = etat.saisie.lire();
  if (reponse === null) {
    afficherRetour({ juste: false, message: 'Remplis au moins un trou (et choisis la forme, pour une factorisation).' }, false);
    return;
  }
  const temps = Date.now() - etat.debut;
  const diagnostic = diagnostiquer(etat.item, reponse);
  const serieAvant = etat.progression.serie;
  enregistrerTentative(etat.progression, etat.item, diagnostic, temps);
  etat.session.push({ competences: etat.item.competences, juste: diagnostic.juste });
  afficherRetour(diagnostic, true);
  rendreEntete();
  if (diagnostic.juste && PALIERS_SERIE.includes(etat.progression.serie) && etat.progression.serie > serieAvant) {
    $('serie').classList.add('palier');
    setTimeout(() => $('serie').classList.remove('palier'), 800);
  }
  await stockage.enregistrer(etat.progression);
}

/** Affiche le verdict. `fige` vaut faux pour un simple rappel (trou vide) : on peut encore répondre. */
function afficherRetour(diagnostic, fige) {
  const retour = $('retour');
  retour.hidden = false;
  retour.className = `retour ${diagnostic.juste ? 'juste' : 'faux'}`;
  $('retour-message').textContent = diagnostic.juste ? 'Juste.' : diagnostic.message;
  const correction = $('retour-correction');
  correction.innerHTML = '';
  for (const ligne of diagnostic.correction ?? []) {
    const li = document.createElement('li');
    li.innerHTML = ligne;
    correction.append(li);
  }
  if (!fige) return;
  // L'exercice est figé : on désactive la saisie, on propose la suite.
  for (const champ of $('saisie').querySelectorAll('input, button')) champ.disabled = true;
  $('valider').hidden = true;
  if (etat.session.length >= CONFIG.ITEMS_PAR_SESSION) afficherBilan();
  else {
    $('suivant').hidden = false;
    $('suivant').focus();
  }
}

function afficherBilan() {
  const bilan = bilanSession(etat.session);
  $('bilan-phrase').textContent = bilan.phrase;
  $('bilan-suggestion').textContent = bilan.texteSuggestion;
  $('bilan').hidden = false;
  etat.progression.sessions.push({ date: new Date().toISOString(), nbItems: etat.session.length, nbJustes: etat.session.filter((t) => t.juste).length, suggestion: bilan.suggestion });
  etat.session = [];
  $('encore').focus();
}

// ── Carte de progression ─────────────────────────────────────────────────────

function rendreCarte() {
  const ouverts = niveauxDebloques(etat.progression);
  const carte = $('carte');
  carte.innerHTML = '';
  for (const niveau of NIVEAUX) {
    const ouvert = ouverts.includes(niveau.numero);
    const bloc = document.createElement('section');
    bloc.className = `niveau ${ouvert ? '' : 'verrouille'}`;
    bloc.innerHTML = `<h3>Niveau ${niveau.numero} — ${niveau.titre}${ouvert ? '' : ' (verrouillé)'}</h3>`;
    for (const code of niveau.competences) {
      const { taux, maitrisee, nbTentatives } = etatCompetence(etat.progression, code);
      const ligne = document.createElement('div');
      ligne.className = `competence ${maitrisee ? 'maitrisee' : ''}`;
      let texte = 'pas encore';
      if (maitrisee) texte = 'maîtrisée';
      else if (nbTentatives > 0) texte = `${Math.round(taux * 100)} % sur ${nbTentatives}`;
      ligne.innerHTML = `<span>${LIBELLES_COMPETENCES[code]}</span><span class="etat">${texte}</span>`;
      bloc.append(ligne);
    }
    carte.append(bloc);
  }
}

// ── Réglages ─────────────────────────────────────────────────────────────────

async function enregistrerNom(nom) {
  const propre = nom.trim().slice(0, 24);
  if (!propre) return;
  etat.progression.nomApp = propre;
  rendreEntete();
  await stockage.enregistrer(etat.progression);
}

function telecharger(nomFichier, texte) {
  const lien = document.createElement('a');
  lien.href = URL.createObjectURL(new Blob([texte], { type: 'application/json' }));
  lien.download = nomFichier;
  lien.click();
  URL.revokeObjectURL(lien.href);
}

function brancherReglages() {
  $('reglage-enregistrer-nom').addEventListener('click', () => enregistrerNom($('reglage-nom').value));
  $('exporter').addEventListener('click', () => telecharger('progression-algebre.json', stockage.exporter(etat.progression)));
  $('importer').addEventListener('change', async (evenement) => {
    const fichier = evenement.target.files[0];
    if (!fichier) return;
    try {
      const importee = stockage.importer(await fichier.text());
      if (!confirm('Remplacer la progression actuelle par celle du fichier ?')) return;
      etat.progression = importee;
      await stockage.enregistrer(etat.progression);
      rendreEntete();
      montrerEcran('jeu');
      nouvelItem();
    } catch (e) {
      alert(e.message);
    }
  });
  $('deconnexion').addEventListener('click', async () => {
    await fetch('/api/deconnexion', { method: 'POST' });
    location.href = '/connexion';
  });
}

// ── Démarrage ────────────────────────────────────────────────────────────────

async function demarrer() {
  try {
    const compte = await (await fetch('/api/compte')).json();
    etat.nomAppProvisoire = compte.nomAppProvisoire ?? etat.nomAppProvisoire;
  } catch { /* hors ligne : le nom provisoire par défaut suffit */ }
  etat.progression = await stockage.charger();
  rendreEntete();

  for (const bouton of document.querySelectorAll('.onglets button')) {
    bouton.addEventListener('click', () => montrerEcran(bouton.dataset.ecran));
  }
  $('valider').addEventListener('click', valider);
  $('suivant').addEventListener('click', nouvelItem);
  $('encore').addEventListener('click', nouvelItem);
  brancherReglages();
  window.addEventListener('online', () => stockage.renvoyerSiAttente());

  if (!etat.progression.nomApp) {
    const dialogue = $('dialogue-nom');
    dialogue.addEventListener('close', () => enregistrerNom($('dialogue-nom-champ').value || etat.nomAppProvisoire), { once: true });
    dialogue.showModal();
  }
  nouvelItem();
}

demarrer();
```

- [ ] **Step 2: Lancer le serveur en local et créer un compte de test**

```bash
cd /opt/algebre && node outils/compte.js creer test eleve
```

(saisir deux fois un mot de passe de 8 caractères). Puis :

```bash
cd /opt/algebre && SESSION_SECRET=dev PORT=3456 node serveur.js
```

en arrière-plan, et vérifier `curl -s -o /dev/null -w '%{http_code}' http://localhost:3456/connexion` → `200`.

- [ ] **Step 3: Vérifier à l'écran, en largeur téléphone et en thème sombre**

Avec le Chromium de Playwright déjà présent sur la machine (voir la mémoire « Navigateur sans interface disponible »), un script dans le scratchpad :

1. ouvre `/connexion` en 390 × 844, se connecte avec `test` ;
2. nomme l'application dans le dialogue ;
3. répond juste à un développement (lire l'attendu depuis la page n'est pas possible : saisir une réponse manifestement fausse d'abord, vérifier que le message et la correction apparaissent, puis « Suivant ») ;
4. ouvre un item de factorisation si l'un vient (sinon forcer avec le niveau 3 n'est pas possible en tranche 1 : vérifier au moins les boutons de forme en ouvrant la console et en appelant rien de plus), la carte, les réglages ;
5. capture `jeu.png`, `retour.png`, `carte.png`, `reglages.png`, en clair puis avec `colorScheme: 'dark'`.

Regarder chaque capture : pas de défilement horizontal, trous lisibles, exposants rendus, moins typographique, contraste suffisant en sombre. Corriger `style.css` si besoin, et recapturer avant de passer à la suite.

- [ ] **Step 4: Commit**

```bash
cd /opt/algebre && git add -A && git commit -m "feat(client): la page de jeu, la carte et les réglages" -m "Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 14: Déploiement, sauvegarde et README

**Files:**
- Create: `Dockerfile`, `docker-compose.yml`, `outils/sauvegarde.sh`
- Modify: `README.md`

- [ ] **Step 1: Écrire `Dockerfile`**

```dockerfile
# Dockerfile — l'image de l'exerciseur. Pas d'outil de compilation : bcryptjs
# est en JavaScript pur, le client n'a pas de bundler.
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY serveur.js ./
COPY client/ ./client/
COPY outils/ ./outils/
RUN mkdir -p data/progression
ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/connexion || exit 1
CMD ["node", "serveur.js"]
```

- [ ] **Step 2: Écrire `docker-compose.yml`**

```yaml
# docker-compose.yml — un conteneur derrière le Traefik déjà en place.
# Domaine : algebre.etabl-ia.fr — l'enregistrement DNS doit exister avant le
# premier démarrage, sinon Let's Encrypt ne délivre pas de certificat.
services:
  algebre:
    build: .
    container_name: algebre
    restart: always
    volumes:
      - ./data:/app/data          # comptes.json et progression/
    env_file:
      - .env
    environment:
      - NODE_ENV=production
      - PORT=3000
    labels:
      - "traefik.enable=true"
      - "traefik.docker.network=traefik-public"
      - "traefik.http.routers.algebre.rule=Host(`algebre.etabl-ia.fr`)"
      - "traefik.http.routers.algebre.entrypoints=websecure"
      - "traefik.http.routers.algebre.tls.certresolver=letsencrypt"
      - "traefik.http.services.algebre.loadbalancer.server.port=3000"
      - "traefik.http.routers.algebre-http.rule=Host(`algebre.etabl-ia.fr`)"
      - "traefik.http.routers.algebre-http.entrypoints=web"
      - "traefik.http.routers.algebre-http.middlewares=redirect-to-https"
      - "traefik.http.middlewares.redirect-to-https.redirectscheme.scheme=https"
    networks:
      - traefik-public

networks:
  traefik-public:
    external: true
```

- [ ] **Step 3: Écrire `outils/sauvegarde.sh`**

```bash
#!/bin/sh
# outils/sauvegarde.sh — copie data/ dans sauvegardes/<date>/ et garde 30 jours.
# À lancer depuis la racine du dépôt, par exemple chaque nuit via cron :
#   0 3 * * * cd /opt/algebre && ./outils/sauvegarde.sh
set -eu
cd "$(dirname "$0")/.."
jour=$(date +%Y-%m-%d)
mkdir -p "sauvegardes/$jour"
cp -r data/. "sauvegardes/$jour/"
find sauvegardes -mindepth 1 -maxdepth 1 -type d -mtime +30 -exec rm -rf {} +
echo "Sauvegarde faite dans sauvegardes/$jour"
```

Puis `chmod +x outils/sauvegarde.sh` et l'essayer : `cd /opt/algebre && ./outils/sauvegarde.sh && ls sauvegardes` (le dossier est ignoré par git).

- [ ] **Step 4: Compléter `README.md`**

Ajouter après le chemin de lecture :

```markdown
## Arborescence

- `client/` — tout le jeu, servi tel quel : `index.html`, `connexion.html`, `style.css`, `js/`
- `serveur.js` — connexion, garde, lecture et écriture de la progression
- `outils/` — `compte.js` (comptes), `sauvegarde.sh` (copies de `data/`)
- `data/` — `comptes.json` (hors git) et `progression/<compte>.json`
- `test/` — un fichier par module, `npm test`
- `docs/` — le brief, les conceptions, les plans

## Installer sur le serveur

1. Créer l'enregistrement DNS `algebre.etabl-ia.fr` vers le serveur.
2. `cp .env.example .env`, puis remplir `SESSION_SECRET` (voir le commentaire du fichier).
3. `docker compose up -d --build`
4. Créer les comptes :
   `docker compose exec algebre node outils/compte.js creer <identifiant> eleve`
   `docker compose exec algebre node outils/compte.js creer <identifiant> parent`
5. Ouvrir https://algebre.etabl-ia.fr et se connecter.

Mot de passe oublié : `docker compose exec algebre node outils/compte.js mot-de-passe <identifiant>`.

## Sauvegarder

`data/progression/` est suivi par git : un `git add data/progression && git commit` quand on veut.
En plus, `outils/sauvegarde.sh` copie `data/` dans `sauvegardes/<date>/` ; ligne de cron proposée dans le script.

## Lancer en local

    SESSION_SECRET=dev node serveur.js

puis http://localhost:3000/connexion, après avoir créé un compte avec `node outils/compte.js creer …`.
```

- [ ] **Step 5: Vérifier que l'image se construit**

Run: `cd /opt/algebre && docker build -t algebre-test . 2>&1 | tail -5` (si l'accès au démon Docker est refusé pour l'utilisateur courant, préfixer de `sudo -n`).
Expected: `Successfully built` ou l'équivalent BuildKit sans erreur.

- [ ] **Step 6: Lancer tous les tests une dernière fois, puis commit**

Run: `cd /opt/algebre && npm test`
Expected: tout passe.

```bash
cd /opt/algebre && git add -A && git commit -m "feat: déploiement Docker derrière Traefik, sauvegarde, README" -m "Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

- [ ] **Step 7: Arrêt de tranche**

Ne pas déployer sans Jérôme : l'enregistrement DNS lui revient, et le brief impose un **arrêt après la première version jouable** pour un test sur téléphone par l'élève. Rendre compte : ce qui est livré, comment créer les comptes, ce qu'on attend du test.

---

## Auto-revue du plan

- **Couverture de la spec** : §1 arborescence (T1, T12 ajoute `trous.js`) ; §2 hasard (T1) ; §3 moteur (T2, T3) ; §4 gabarits et diagnostic (T4 à T8, T5) ; §5 serveur et comptes (T11) ; §6 progression et stockage (T9 pour la structure, T10) ; §7 engin (T9) ; §8 interface (T12, T13) ; §9 tests et vérification visuelle (chaque tâche, T13 étape 3) ; §10 déploiement et sauvegarde (T14). Non couvert, volontairement : la page `GET /api/parent/…` et le défi, réservés aux tranches suivantes.
- **Cohérence des noms** : `tirerItem(gabarit, hasard, options)` et `construireItem(id, coefficients)` (T4) sont ceux qu'utilisent T5, T9 ; `diagnostiquer` renvoie `{ juste, code, message, correction }` partout ; `creerStockage` renvoie `charger / enregistrer / renvoyerSiAttente / exporter / importer` (T10, T13) ; `item.second` et `item.forme` (T4) sont lus par `erreurs.js` (T5) et `trous.js` (T12).
- **Review Focus** : 1 → T12 (`interpreterSaisie`) ; 2 → T5 (« juste sous une autre forme ») ; 3 → T5 test générique (jamais `CALCUL`) ; 4 → T10 (« serveur corrompu ») ; 5 → T11 (« identifiant qui ressemble à un chemin »).
- **Écarts avec la spec, à reporter dedans** : l'ordre du diagnostic (T5) ; la forme `x(…)` en plus des cinq ; le fichier `trous.js` ; Entrée passe au trou suivant au lieu d'un passage automatique à la saisie ; `niveauxOuverts` mémorisé dans la progression pour ne jamais reverrouiller.
