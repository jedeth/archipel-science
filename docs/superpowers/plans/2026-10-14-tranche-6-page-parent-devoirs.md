# Tranche 6 — page parent et devoirs : plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Une page parent réservée au rôle `parent`, un onglet par enfant (Côme, Saul, Lélio), avec le suivi du brief §10 (taux, erreurs par type, courbe, temps médian, sessions, records), des devoirs (un quota d'exercices dans un périmètre, avant une date) dont l'avancement se calcule depuis l'historique, et la réinitialisation d'une compétence ou de tout.

**Architecture:** Le serveur gagne une garde de rôle, des routes `/api/parent/*`, un fichier de devoirs par élève (`data/devoirs/<eleve>.json`) qu'il est seul à écrire, et la réinitialisation. Deux modules purs côté client, `suivi.js` (le calcul du suivi) et `devoirs.js` (l'avancement d'un devoir), servent à la page parent (`parent.html` + `parent.js`) et à la page de l'enfant (le bloc « Devoirs » et « Travailler ce devoir », qui restreint l'engin par `niveaux` et `competences`). L'avancement n'est jamais stocké : aucun conflit d'écriture entre parent et enfant.

**Tech Stack:** Node 20, modules ES, Express 5, `node:test`. Côté client : HTML, CSS, SVG, JavaScript purs.

**Spec:** `docs/superpowers/specs/2026-10-14-tranche-6-page-parent-devoirs-design.md`, qui s'appuie sur `docs/superpowers/specs/2026-10-09-exerciseur-algebre-design.md` et le brief `docs/brief-exerciseur-algebre.md` (§9, §10, §11).

## Global Constraints

- **Commentaires exhaustifs, en français, pour un débutant** (brief, règle 1) : en-tête de fichier, en-tête de chaque fonction (ce qu'elle fait, pourquoi, ce qu'elle reçoit, ce qu'elle renvoie), toute ligne non triviale commentée. Le code des tâches montre le minimum ; l'implémenteur **ajoute les commentaires** à ce niveau avant de committer.
- **Noms en français.**
- **Aucune dépendance côté client**, aucune dépendance serveur nouvelle (seulement `node:crypto` pour les identifiants de devoir), **aucune IA, aucune télémétrie**. La courbe est un SVG écrit à la main.
- **Le temps** (médian par compétence) n'apparaît que sur la page parent et dans le défi : jamais sur l'écran de l'enfant.
- **Couches** : `… ← defi ← suivi, devoirs ← interface, parent` ; `suivi.js` importe gabarits, adaptatif, creature, defi ; `devoirs.js` importe gabarits ; `parent.js` importe suivi, devoirs, creature, gabarits ; `serveur.js` importe `NIVEAUX`, `LIBELLES_COMPETENCES`, `GABARITS` de `client/js/gabarits.js` (modules purs, sans DOM) pour valider et réinitialiser.
- **Le parent n'écrit jamais la progression** (sauf la réinitialisation, faite par le serveur) ; **l'enfant n'écrit jamais les devoirs**. L'avancement d'un devoir est calculé, jamais stocké.
- **Jamais de perte** : la réinitialisation garde `nomApp`, `creature`, `defis`, `niveauxOuverts` ; les devoirs clos restent listés ; aucune sanction en retard.
- **Progression** : `version` reste 1, aucun champ nouveau.
- **Identifiants** : `IDENTIFIANT_VALIDE` sur tout `:eleve` ; un compte inconnu ou non élève → 404 ; le rôle `parent` exigé sur `/parent` et `/api/parent/*` (403 sinon, 401 sans session).
- **Mobile d'abord** : gouttière 16 px, pas de défilement horizontal, 390 px vérifié, thèmes clair et sombre.
- **Tests** : `npm test` ; graine fixe ; serveur réel sur port libre.
- **Commits** : un par tâche au moins, message en français, `git commit -F <fichier>` quand il contient des accents graves, terminé par `Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>`.

## Review Focus

1. **Un élève connecté qui appelle les routes parent** (`/parent`, `/parent.html`, `/api/parent/eleves`, `/api/parent/progression/come`) : page renvoyée au jeu, API 403, jamais une progression d'un autre compte. Tests dans la tâche 1.
2. **Un devoir dont l'échéance est aujourd'hui, joué ce soir** : les items d'aujourd'hui comptent jusqu'à minuit heure locale ; un item d'hier soir avant la création ne compte pas. Tests dans la tâche 3 (dates locales, pas UTC).
3. **La réinitialisation pendant que l'enfant joue sur son téléphone** : son prochain enregistrement est refusé (409) et il reprend la version réinitialisée ; il ne perd qu'une réponse ; `modifieLe` du serveur doit être strictement plus récent, même si le fichier venait d'être écrit la même milliseconde. Test dans la tâche 1 (`modifieLe` plus grand que l'ancien).
4. **Un historique vide ou tronqué** (compte neuf, ou 200 items dépassés) : la page parent affiche « pas encore » sans planter, la courbe vide est gracieuse, un devoir se compte sur ce qui reste et la page le dit. Tests dans les tâches 2 et 3.
5. **Un périmètre de devoir sans gabarit** (compétences cochées d'un niveau non coché, ou niveau 5 avec une compétence du 6) : refusé à la création (400), et côté enfant `choisirItem` retombe sur tous les niveaux ouverts plutôt que de planter. Tests dans les tâches 1 et 3.

## Structure des fichiers

| Fichier | Responsabilité |
|---|---|
| `serveur.js` (modifié) | garde de rôle, `/parent`, routes parent (élèves, progression, devoirs, réinitialisation), `/api/devoirs`, fichiers de devoirs |
| `client/js/gabarits.js` (modifié) | `LIBELLES_ERREURS` |
| `client/js/suivi.js` (créé) | `competencesDuGabarit`, `mediane`, `bilanCompetence`, `courbeMaitrise`, `resumeEleve`, `dessinerCourbe` |
| `client/js/devoirs.js` (créé) | `dansPerimetre`, `finEcheance`, `avancement`, `libelleDevoir`, `perimetreValide` |
| `client/js/adaptatif.js` (modifié) | `choisirItem` option `competences` |
| `client/parent.html`, `client/js/parent.js` (créés) | la page parent |
| `client/index.html`, `client/js/interface.js` (modifiés) | bloc « Devoirs », « Travailler ce devoir », lien « Page parent » |
| `client/connexion.html` (modifié) | redirection par rôle |
| `client/style.css` (modifié) | page parent, courbe, devoirs |
| `README.md` (modifié) | chemin de lecture, comptes, page parent |
| tests | `serveur` (modifié), `suivi`, `devoirs` (créés), `adaptatif`, `gabarits` (modifiés) |

---

### Task 1: Le serveur : rôle, page parent, devoirs, réinitialisation

**Files:**
- Modify: `serveur.js`, `client/connexion.html`
- Test: `test/serveur.test.js`

**Interfaces:**
- Consumes: `NIVEAUX`, `LIBELLES_COMPETENCES`, `GABARITS` (gabarits.js).
- Produces: `GET /parent` (page au rôle parent, 302 `/` sinon ; idem `/parent.html`) ; `GET /api/parent/eleves` → `[{ identifiant }]` ; `GET /api/parent/progression/:eleve` ; `GET|POST /api/parent/devoirs/:eleve`, `PUT|DELETE /api/parent/devoirs/:eleve/:id` ; `POST /api/parent/reinitialiser/:eleve` ; `GET /api/devoirs` ; `POST /api/connexion` rend déjà `{ identifiant, role }`. Un devoir : `{ id, niveaux, competences, nombre, creeLe, echeance, clos }`.

- [ ] **Step 1: Écrire les tests qui échouent**

Dans `test/serveur.test.js`, dans `before`, ajouter un second élève : `{ identifiant: 'eleve2', hachage: bcrypt.hashSync('secret123', 4), role: 'eleve' },`. À la fin du fichier :

```js
// ── Tranche 6 : la page parent, les devoirs, la réinitialisation ────────────

/** Une progression minimale avec un historique sur le niveau 1 et 3. */
function progressionDemo() {
  const t = (gabarit, juste, code, date) => ({ gabarit, coefficients: { k: 2, a: 3, b: 4 }, juste, code, temps: 4000, date });
  return {
    version: 1, modifieLe: '2026-10-10T10:00:00.000Z', nomApp: 'Demo', serie: 0,
    competences: { DIST: { tentatives: [{ juste: true, code: null, temps: 4000, mode: 'trous', date: '2026-10-10T10:00:00.000Z' }] }, FACT_COMMUN: { tentatives: [{ juste: false, code: 'FACT_RESTE_FAUX', temps: 9000, mode: 'trous', date: '2026-10-10T10:00:00.000Z' }] } },
    historique: [t('N1_DIST_DEV', true, null, '2026-10-10T10:00:00.000Z'), t('N3_FACT_K', false, 'FACT_RESTE_FAUX', '2026-10-10T10:01:00.000Z')],
    sessions: [], niveauxOuverts: [1, 2, 3], creature: { nom: 'Zog', stade: 2 }, defis: { records: { 1: { justes: 5, date: 'd' } }, parties: [] },
  };
}

test('rôles : /parent et /api/parent/* sont réservés au parent (Review Focus 1)', async () => {
  const eleve = (await connexion('eleve', 'secret123')).cookies;
  const parent = (await connexion('parent', 'papa1234')).cookies;
  for (const chemin of ['/parent', '/parent.html']) {
    const r = await fetch(`${base}${chemin}`, { headers: { cookie: eleve }, redirect: 'manual' });
    assert.equal(r.status, 302, chemin);
    assert.equal(r.headers.get('location'), '/');
  }
  assert.equal((await fetch(`${base}/parent`, { headers: { cookie: parent } })).status, 200);
  assert.equal((await fetch(`${base}/api/parent/eleves`, { headers: { cookie: eleve } })).status, 403);
  assert.equal((await fetch(`${base}/api/parent/progression/eleve2`, { headers: { cookie: eleve } })).status, 403);
  assert.equal((await fetch(`${base}/api/parent/eleves`)).status, 401);
});

test('la connexion dit le rôle, pour que la page de connexion envoie le parent sur /parent', async () => {
  const { r } = await connexion('parent', 'papa1234');
  assert.deepEqual(await r.json(), { identifiant: 'parent', role: 'parent' });
});

test('eleves : les comptes de rôle eleve, sans hachage', async () => {
  const parent = (await connexion('parent', 'papa1234')).cookies;
  const liste = await (await fetch(`${base}/api/parent/eleves`, { headers: { cookie: parent } })).json();
  assert.deepEqual(liste, [{ identifiant: 'eleve' }, { identifiant: 'eleve2' }]);
});

test('progression/:eleve : telle quelle, {} si absente, 404 si inconnu ou non élève, identifiant suspect refusé', async () => {
  const parent = (await connexion('parent', 'papa1234')).cookies;
  fs.writeFileSync(path.join(dossier, 'progression', 'eleve2.json'), JSON.stringify(progressionDemo()));
  const p = await (await fetch(`${base}/api/parent/progression/eleve2`, { headers: { cookie: parent } })).json();
  assert.equal(p.nomApp, 'Demo');
  assert.deepEqual(await (await fetch(`${base}/api/parent/progression/eleve`, { headers: { cookie: parent } })).json(), {});
  assert.equal((await fetch(`${base}/api/parent/progression/inconnu`, { headers: { cookie: parent } })).status, 404);
  assert.equal((await fetch(`${base}/api/parent/progression/parent`, { headers: { cookie: parent } })).status, 404);
  assert.equal((await fetch(`${base}/api/parent/progression/..%2Fcomptes`, { headers: { cookie: parent } })).status, 404);
});

test('devoirs : créer avec validation, lister, modifier, clore, supprimer ; l’élève ne voit que les siens', async () => {
  const parent = (await connexion('parent', 'papa1234')).cookies;
  const poster = (corps) => fetch(`${base}/api/parent/devoirs/eleve2`, { method: 'POST', headers: { cookie: parent, 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });
  assert.equal((await poster({ niveaux: [], nombre: 20, echeance: '2026-10-17' })).status, 400, 'niveaux vide');
  assert.equal((await poster({ niveaux: [9], nombre: 20, echeance: '2026-10-17' })).status, 400, 'niveau inconnu');
  assert.equal((await poster({ niveaux: [3], nombre: 0, echeance: '2026-10-17' })).status, 400, 'nombre nul');
  assert.equal((await poster({ niveaux: [3], nombre: 101, echeance: '2026-10-17' })).status, 400, 'nombre trop grand');
  assert.equal((await poster({ niveaux: [3], nombre: 20, echeance: '17/10/2026' })).status, 400, 'date mal formée');
  assert.equal((await poster({ niveaux: [3], nombre: 20, echeance: '2026-10-17', competences: ['DIST'] })).status, 400, 'compétence hors des niveaux (Review Focus 5)');
  const r = await poster({ niveaux: [3], nombre: 20, echeance: '2026-10-17' });
  assert.equal(r.status, 201);
  const devoir = await r.json();
  assert.ok(typeof devoir.id === 'string' && devoir.id.length >= 8);
  assert.equal(devoir.clos, false);
  assert.equal(devoir.competences, null);
  assert.ok(Date.parse(devoir.creeLe) > 0);
  const liste = await (await fetch(`${base}/api/parent/devoirs/eleve2`, { headers: { cookie: parent } })).json();
  assert.deepEqual(liste, [devoir]);
  // Modifier : nombre, echeance, clos seulement.
  const m = await fetch(`${base}/api/parent/devoirs/eleve2/${devoir.id}`, { method: 'PUT', headers: { cookie: parent, 'Content-Type': 'application/json' }, body: JSON.stringify({ nombre: 10, clos: true, niveaux: [1] }) });
  assert.equal(m.status, 200);
  const modifie = await m.json();
  assert.deepEqual([modifie.nombre, modifie.clos, modifie.niveaux], [10, true, [3]]);
  assert.equal((await fetch(`${base}/api/parent/devoirs/eleve2/inconnu`, { method: 'PUT', headers: { cookie: parent, 'Content-Type': 'application/json' }, body: '{}' })).status, 404);
  // L'élève voit les siens, l'autre élève rien.
  const eleve2 = (await connexion('eleve2', 'secret123')).cookies;
  assert.deepEqual(await (await fetch(`${base}/api/devoirs`, { headers: { cookie: eleve2 } })).json(), [modifie]);
  const eleve = (await connexion('eleve', 'secret123')).cookies;
  assert.deepEqual(await (await fetch(`${base}/api/devoirs`, { headers: { cookie: eleve } })).json(), []);
  assert.equal((await fetch(`${base}/api/parent/devoirs/eleve2/${devoir.id}`, { method: 'DELETE', headers: { cookie: parent } })).status, 200);
  assert.deepEqual(await (await fetch(`${base}/api/parent/devoirs/eleve2`, { headers: { cookie: parent } })).json(), []);
  // Le fichier existe, écrit par le serveur, et est un tableau.
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dossier, 'devoirs', 'eleve2.json'), 'utf8')), []);
});

test('réinitialiser : une compétence vide sa fenêtre et son historique ; tout garde nom, dragon, défis, niveaux ; confirme exigé (Review Focus 3)', async () => {
  const parent = (await connexion('parent', 'papa1234')).cookies;
  const chemin = path.join(dossier, 'progression', 'eleve2.json');
  fs.writeFileSync(chemin, JSON.stringify(progressionDemo()));
  const poster = (corps) => fetch(`${base}/api/parent/reinitialiser/eleve2`, { method: 'POST', headers: { cookie: parent, 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });
  assert.equal((await poster({ competence: 'FACT_COMMUN' })).status, 400, 'sans confirme');
  assert.equal((await poster({ competence: 'INCONNUE', confirme: true })).status, 400);
  assert.equal((await poster({ competence: 'FACT_COMMUN', confirme: true })).status, 200);
  let p = JSON.parse(fs.readFileSync(chemin, 'utf8'));
  assert.equal(p.competences.FACT_COMMUN, undefined);
  assert.deepEqual(p.historique.map((t) => t.gabarit), ['N1_DIST_DEV'], 'les items de la compétence sont retirés');
  assert.ok(p.competences.DIST, 'les autres restent');
  assert.ok(p.modifieLe > '2026-10-10T10:00:00.000Z');
  const avant = p.modifieLe;
  assert.equal((await poster({ tout: true, confirme: true })).status, 200);
  p = JSON.parse(fs.readFileSync(chemin, 'utf8'));
  assert.deepEqual(p.competences, {});
  assert.deepEqual(p.historique, []);
  assert.equal(p.nomApp, 'Demo');
  assert.deepEqual(p.creature, { nom: 'Zog', stade: 2 });
  assert.equal(p.defis.records[1].justes, 5);
  assert.deepEqual(p.niveauxOuverts, [1, 2, 3]);
  assert.equal(p.version, 1);
  assert.ok(p.modifieLe > avant, 'strictement plus récent');
  // Sans fichier : rien à réinitialiser, mais pas d'erreur.
  assert.equal((await poster({ tout: true, confirme: true })).status, 200);
  fs.rmSync(chemin);
  assert.equal((await poster({ tout: true, confirme: true })).status, 200);
});
```

- [ ] **Step 2: Lancer pour voir l'échec**

Run: `cd /opt/algebre && node --test test/serveur.test.js 2>&1 | grep -E "^(not ok|# (pass|fail))"`
Expected: les six nouveaux tests en `not ok` (404 ou 302 à la place des réponses attendues).

- [ ] **Step 3: Implémenter**

Dans `serveur.js` : imports `import { randomUUID } from 'node:crypto';` et `import { NIVEAUX, LIBELLES_COMPETENCES, GABARITS } from './client/js/gabarits.js';`. Après `lireComptes` :

```js
/** Lit un fichier de devoirs ; un tableau vide s'il n'existe pas ou n'est pas un tableau. */
export function lireDevoirs(chemin) {
  if (!fs.existsSync(chemin)) return [];
  try {
    const liste = JSON.parse(fs.readFileSync(chemin, 'utf8'));
    return Array.isArray(liste) ? liste : [];
  } catch {
    return [];
  }
}

/** Les compétences des niveaux donnés (par leur numéro). */
function competencesDesNiveaux(niveaux) {
  return NIVEAUX.filter((n) => niveaux.includes(n.numero)).flatMap((n) => n.competences);
}

/**
 * Valide le corps d'un devoir à la création. Renvoie : une chaîne d'erreur,
 * ou null si tout va bien. Les niveaux doivent exister, les compétences
 * (optionnelles) appartenir à ces niveaux, le nombre aller de 1 à 100, la
 * date être AAAA-MM-JJ et lisible.
 */
function erreurDevoir(corps) {
  if (!corps || typeof corps !== 'object') return 'Un devoir est un objet JSON.';
  const { niveaux, competences, nombre, echeance } = corps;
  const numeros = NIVEAUX.map((n) => n.numero);
  if (!Array.isArray(niveaux) || niveaux.length === 0 || !niveaux.every((n) => numeros.includes(n))) return 'Il faut au moins un niveau connu.';
  if (competences !== undefined && competences !== null) {
    const admises = competencesDesNiveaux(niveaux);
    if (!Array.isArray(competences) || competences.length === 0 || !competences.every((c) => admises.includes(c))) return 'Les compétences doivent être celles des niveaux choisis.';
  }
  if (!Number.isInteger(nombre) || nombre < 1 || nombre > 100) return 'Le nombre d’exercices va de 1 à 100.';
  if (typeof echeance !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(echeance) || Number.isNaN(Date.parse(`${echeance}T12:00:00`))) return 'La date doit être AAAA-MM-JJ.';
  return null;
}
```

Dans `creerApplication`, après `cheminProgression` : `const dossierDevoirs = path.join(dossierData, 'devoirs'); fs.mkdirSync(dossierDevoirs, { recursive: true }); const cheminDevoirs = (eleve) => path.join(dossierDevoirs, `${eleve}.json`);`.

Dans la section `// ── Derrière la garde`, AVANT `app.use(express.static(CLIENT))` :

```js
  // ── La page parent et ses routes (rôle parent) ────────────────────────────
  const estParent = (req) => req.session.role === 'parent';
  // La page : un élève qui tape l'adresse retourne au jeu ; express.static
  // servirait /parent.html à tout le monde, d'où les deux chemins.
  for (const chemin of ['/parent', '/parent.html']) {
    app.get(chemin, (req, res) => (estParent(req) ? res.sendFile(path.join(CLIENT, 'parent.html')) : res.redirect('/')));
  }
  app.use('/api/parent', (req, res, next) => (estParent(req) ? next() : res.status(403).json({ erreur: 'Réservé au parent.' })));
  // L'élève visé : identifiant de forme sûre, compte existant, de rôle élève.
  app.param('eleve', (req, res, next, eleve) => {
    const compte = IDENTIFIANT_VALIDE.test(eleve) ? lireComptes(cheminComptes).find((c) => c.identifiant === eleve && c.role === 'eleve') : null;
    if (!compte) return res.status(404).json({ erreur: 'Élève inconnu.' });
    next();
  });

  app.get('/api/parent/eleves', (req, res) => {
    res.json(lireComptes(cheminComptes).filter((c) => c.role === 'eleve').map((c) => ({ identifiant: c.identifiant })));
  });

  app.get('/api/parent/progression/:eleve', (req, res) => {
    const chemin = cheminProgression(req.params.eleve);
    if (!fs.existsSync(chemin)) return res.json({});
    res.type('json').send(fs.readFileSync(chemin, 'utf8'));
  });

  app.get('/api/parent/devoirs/:eleve', (req, res) => res.json(lireDevoirs(cheminDevoirs(req.params.eleve))));

  app.post('/api/parent/devoirs/:eleve', (req, res) => {
    const erreur = erreurDevoir(req.body);
    if (erreur) return res.status(400).json({ erreur });
    const { niveaux, competences = null, nombre, echeance } = req.body;
    const devoir = { id: randomUUID(), niveaux: [...niveaux].sort((a, b) => a - b), competences, nombre, creeLe: new Date().toISOString(), echeance, clos: false };
    const chemin = cheminDevoirs(req.params.eleve);
    ecrireAtomique(chemin, JSON.stringify([...lireDevoirs(chemin), devoir], null, 2));
    res.status(201).json(devoir);
  });

  app.put('/api/parent/devoirs/:eleve/:id', (req, res) => {
    const chemin = cheminDevoirs(req.params.eleve);
    const liste = lireDevoirs(chemin);
    const devoir = liste.find((d) => d.id === req.params.id);
    if (!devoir) return res.status(404).json({ erreur: 'Devoir inconnu.' });
    // Seuls le nombre, l'échéance et la clôture se modifient ; le reste est figé.
    const { nombre, echeance, clos } = req.body ?? {};
    if (nombre !== undefined) {
      if (!Number.isInteger(nombre) || nombre < 1 || nombre > 100) return res.status(400).json({ erreur: 'Le nombre d’exercices va de 1 à 100.' });
      devoir.nombre = nombre;
    }
    if (echeance !== undefined) {
      if (typeof echeance !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(echeance)) return res.status(400).json({ erreur: 'La date doit être AAAA-MM-JJ.' });
      devoir.echeance = echeance;
    }
    if (clos !== undefined) devoir.clos = clos === true;
    ecrireAtomique(chemin, JSON.stringify(liste, null, 2));
    res.json(devoir);
  });

  app.delete('/api/parent/devoirs/:eleve/:id', (req, res) => {
    const chemin = cheminDevoirs(req.params.eleve);
    const liste = lireDevoirs(chemin);
    if (!liste.some((d) => d.id === req.params.id)) return res.status(404).json({ erreur: 'Devoir inconnu.' });
    ecrireAtomique(chemin, JSON.stringify(liste.filter((d) => d.id !== req.params.id), null, 2));
    res.json({ ok: true });
  });

  /**
   * Réinitialise une compétence (sa fenêtre et ses items d'historique) ou
   * tout (une progression neuve qui garde le nom, le dragon, les défis et les
   * niveaux ouverts : jamais de perte). `modifieLe` est daté maintenant, et
   * strictement après l'ancien, pour que l'appareil de l'enfant reprenne la
   * version du serveur. `confirme: true` est exigé : la page confirme deux fois.
   */
  app.post('/api/parent/reinitialiser/:eleve', (req, res) => {
    const { competence, tout, confirme } = req.body ?? {};
    if (confirme !== true) return res.status(400).json({ erreur: 'Confirmation requise.' });
    if (tout !== true && !(typeof competence === 'string' && competence in LIBELLES_COMPETENCES)) return res.status(400).json({ erreur: 'Compétence inconnue.' });
    const chemin = cheminProgression(req.params.eleve);
    if (!fs.existsSync(chemin)) return res.json({ ok: true }); // rien à réinitialiser
    let p;
    try { p = JSON.parse(fs.readFileSync(chemin, 'utf8')); } catch { return res.status(500).json({ erreur: 'Progression illisible.' }); }
    if (tout === true) {
      p = { version: 1, modifieLe: null, nomApp: p.nomApp ?? null, serie: 0, competences: {}, historique: [], sessions: [], niveauxOuverts: p.niveauxOuverts ?? [1], creature: p.creature ?? { nom: null, stade: 0 }, defis: p.defis ?? { records: {}, parties: [] } };
    } else {
      if (p.competences) delete p.competences[competence];
      const dansCompetence = (gabarit) => GABARITS.find((g) => g.id === gabarit)?.competences.includes(competence);
      p.historique = (p.historique ?? []).filter((t) => !dansCompetence(t.gabarit));
    }
    // Strictement après l'ancienne version, même si l'horloge n'a pas bougé.
    let date = new Date().toISOString();
    if (typeof p.modifieLe === 'string' && date <= p.modifieLe) date = new Date(Date.parse(p.modifieLe) + 1).toISOString();
    p.modifieLe = date;
    ecrireAtomique(chemin, JSON.stringify(p, null, 2));
    res.json({ ok: true, modifieLe: date });
  });

  // L'élève lit ses propres devoirs (jamais ceux d'un autre : le chemin vient de la session).
  app.get('/api/devoirs', (req, res) => res.json(lireDevoirs(cheminDevoirs(req.session.identifiant))));
```

Attention : `app.param('eleve', …)` s'applique à toute route avec `:eleve` ; comme `/api/devoirs` n'en a pas, l'élève n'y passe pas. Dans le cas `tout`, `p.modifieLe` est lu AVANT d'être remplacé : conserver l'ancien dans une variable `ancien = p.modifieLe` au début, et comparer à `ancien`.

Dans `client/connexion.html` : `location.href = (await reponse.json()).role === 'parent' ? '/parent' : '/';` (lire le JSON une fois, dans une variable, avant le `if`).

- [ ] **Step 4: Lancer pour voir le succès, suite, commit**

Run: `cd /opt/algebre && npm test 2>&1 | grep -E "^# (pass|fail)"`
Expected: `# fail 0`. (`/parent` rend 200 : créer d'abord `client/parent.html` minimal, `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Parent</title></head><body></body></html>`, remplacé en tâche 4.)

```bash
git add serveur.js client/connexion.html client/parent.html test/serveur.test.js
git commit -F- <<'MSG'
feat(serveur): la page parent, les devoirs et la réinitialisation

Garde de rôle, liste des élèves, progression d'un élève, devoirs par
fichier écrit par le serveur seul, réinitialisation datée.

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

---

### Task 2: Le suivi : libellés d'erreurs et `suivi.js`

**Files:**
- Modify: `client/js/gabarits.js` (`LIBELLES_ERREURS`)
- Create: `client/js/suivi.js`
- Test: `test/gabarits.test.js`, `test/suivi.test.js`

**Interfaces:**
- Consumes: `etatCompetence`, `CONFIG` (adaptatif) ; `nombreMaitrisees`, `TOTAL_CATALOGUE` (creature) ; `defisDe` (defi) ; `GABARITS`, `NIVEAUX`, `LIBELLES_ERREURS`.
- Produces: `LIBELLES_ERREURS` ; `competencesDuGabarit(id)` ; `mediane(valeurs)` ; `bilanCompetence(progression, code)` → `{ taux, nbTentatives, maitrisee, nbItems, erreurs: { code: n }, tempsMedian }` (secondes entières, null sans item) ; `courbeMaitrise(progression, code)` → `[{ date, taux }]` ; `resumeEleve(progression)` → `{ nom, stade, maitrisees, total, niveauxOuverts, derniereSession, records }` ; `dessinerCourbe(points)` → chaîne SVG.

- [ ] **Step 1: Écrire les tests qui échouent**

Dans `test/gabarits.test.js` (import `LIBELLES_ERREURS`) :

```js
test('chaque code d’erreur des tables, de l’attendu et du juge a un libellé court', () => {
  const codes = new Set(['CALCUL', 'RECO_FORME', 'FACT_INCOMPLETE', 'RECO_MANQUEE']);
  for (const g of GABARITS) {
    const h = creerHasard(777);
    for (let i = 0; i < 100; i++) {
      const item = tirerItem(g, h, { palier: 1 + (i % 3) });
      for (const e of g.erreursConnues(item)) codes.add(e.code);
      if (item.attendu.code) codes.add(item.attendu.code);
    }
  }
  for (const code of codes) assert.ok(typeof LIBELLES_ERREURS[code] === 'string' && LIBELLES_ERREURS[code].length > 3, `libellé manquant : ${code}`);
});
```

Créer `test/suivi.test.js` :

```js
// test/suivi.test.js — le calcul du suivi pour la page parent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerProgression, enregistrerTentative, etatCompetence } from '../client/js/adaptatif.js';
import { construireItem } from '../client/js/gabarits.js';
import { competencesDuGabarit, mediane, bilanCompetence, courbeMaitrise, resumeEleve, dessinerCourbe } from '../client/js/suivi.js';

/** Joue n tentatives d'un item, justes ou fausses, à des dates croissantes. */
function jouer(p, id, coefficients, resultats, temps = 4000) {
  const item = construireItem(id, coefficients);
  for (const r of resultats) {
    enregistrerTentative(p, item, r === true ? { juste: true } : { juste: false, code: r }, temps);
  }
}

test('competencesDuGabarit : par le gabarit, vide si inconnu', () => {
  assert.deepEqual(competencesDuGabarit('N1_DIST_DEV'), ['DIST']);
  assert.deepEqual(competencesDuGabarit('N1_SIGNE_DEV'), ['DIST', 'SIGNE']);
  assert.deepEqual(competencesDuGabarit('INCONNU'), []);
});

test('mediane : impair, pair, vide', () => {
  assert.equal(mediane([5, 1, 3]), 3);
  assert.equal(mediane([4, 1, 3, 2]), 2.5);
  assert.equal(mediane([]), null);
});

test('bilanCompetence : taux et maîtrise comme l’engin, erreurs par type et temps médian sur l’historique', () => {
  const p = creerProgression();
  jouer(p, 'N1_DIST_DEV', { k: 2, a: 3, b: 4 }, [true, 'DIST_PARTIELLE', true, 'DIST_PARTIELLE', 'CALCUL', true], 3000);
  jouer(p, 'N1_DIST_DEV', { k: 3, a: 2, b: 5 }, [true], 9000);
  const b = bilanCompetence(p, 'DIST');
  const e = etatCompetence(p, 'DIST');
  assert.equal(b.taux, e.taux);
  assert.equal(b.maitrisee, e.maitrisee);
  assert.equal(b.nbTentatives, 7);
  assert.equal(b.nbItems, 7);
  assert.deepEqual(b.erreurs, { DIST_PARTIELLE: 2, CALCUL: 1 });
  assert.equal(b.tempsMedian, 3, 'médiane de six 3000 et un 9000, en secondes');
  const vide = bilanCompetence(p, 'SIGNE');
  assert.deepEqual([vide.nbTentatives, vide.nbItems, vide.erreurs, vide.tempsMedian], [0, 0, {}, null]);
});

test('courbeMaitrise : un point par item de la compétence, taux glissant sur dix, dates croissantes (Review Focus 4)', () => {
  const p = creerProgression();
  assert.deepEqual(courbeMaitrise(p, 'DIST'), []);
  jouer(p, 'N1_DIST_DEV', { k: 2, a: 3, b: 4 }, [true, true, 'CALCUL', true]);
  jouer(p, 'N3_FACT_K', { k: 2, a: 3, b: 4 }, [true]); // une autre compétence : pas dans la courbe de DIST
  const courbe = courbeMaitrise(p, 'DIST');
  assert.equal(courbe.length, 4);
  assert.deepEqual(courbe.map((pt) => pt.taux), [1, 1, 2 / 3, 3 / 4]);
  for (let i = 1; i < courbe.length; i++) assert.ok(courbe[i].date >= courbe[i - 1].date);
  // Au-delà de dix items, la fenêtre glisse.
  jouer(p, 'N1_DIST_DEV', { k: 2, a: 3, b: 4 }, Array(10).fill(true));
  assert.equal(courbeMaitrise(p, 'DIST').at(-1).taux, 1);
});

test('resumeEleve : dragon, compétences maîtrisées, niveaux, dernière session, records ; neuf sans planter', () => {
  const p = creerProgression();
  const r = resumeEleve(p);
  assert.deepEqual([r.stade, r.maitrisees, r.total, r.niveauxOuverts, r.derniereSession, r.records], [0, 0, 11, [1], null, {}]);
  p.sessions.push({ date: '2026-10-12T10:00:00.000Z', nbItems: 10, nbJustes: 8, suggestion: 'SIGNE' });
  p.creature = { nom: 'Zog', stade: 2 };
  p.defis = { records: { 1: { justes: 5, date: 'd' } }, parties: [] };
  const r2 = resumeEleve(p);
  assert.equal(r2.nom, 'Zog');
  assert.equal(r2.derniereSession.nbJustes, 8);
  assert.equal(r2.records[1].justes, 5);
});

test('dessinerCourbe : un SVG accessible, autant de points que fournis, vide gracieux', () => {
  const vide = dessinerCourbe([]);
  assert.ok(vide.startsWith('<svg class="courbe"') && vide.includes('aria-label="Pas encore de tentative"'));
  const svg = dessinerCourbe([{ date: 'a', taux: 0.5 }, { date: 'b', taux: 1 }, { date: 'c', taux: 0.75 }]);
  assert.ok(svg.includes('<polyline'));
  assert.equal((svg.match(/points="([^"]+)"/)[1].trim().split(/\s+/)).length, 3);
  assert.ok(svg.includes('75 %'), 'le dernier taux est dans le libellé');
  const seul = dessinerCourbe([{ date: 'a', taux: 1 }]);
  assert.ok(seul.includes('<circle'), 'un seul point : un point, pas une ligne');
});
```

- [ ] **Step 2: Lancer pour voir l'échec**

Run: `cd /opt/algebre && node --test test/gabarits.test.js test/suivi.test.js 2>&1 | grep -E "^(not ok|# (pass|fail))|does not provide|Cannot find"`
Expected: `does not provide an export named 'LIBELLES_ERREURS'` ; `Cannot find module … suivi.js`.

- [ ] **Step 3: Implémenter**

Dans `client/js/gabarits.js`, après `LIBELLES_COMPETENCES` :

```js
/** Les erreurs nommées, écrites pour le parent (la page parent les compte par type). */
export const LIBELLES_ERREURS = {
  CALCUL: 'erreur de calcul (sans nom)',
  DIST_PARTIELLE: 'distributivité incomplète',
  SIGNE_MANGE: 'signe devant la parenthèse oublié',
  DOUBLE_PARTIELLE: 'double distributivité incomplète',
  CROISE_SIGNE: 'signe d’un terme croisé',
  CROISE_SOMME: 'termes croisés non additionnés',
  FACT_RESTE_FAUX: 'reste de la factorisation faux',
  FACT_INCOMPLETE: 'factorisation incomplète',
  DP_OUBLIE: 'double produit oublié',
  DP_MOITIE: 'double produit divisé par deux',
  SIGNE_CARRE: 'signe du carré',
  CARRE_COEF: 'carré d’un coefficient',
  DIFF_SIGNE: 'signe de la différence de carrés',
  RECO_FORME: 'mauvaise forme choisie',
  RECO_MANQUEE: 'identité non reconnue',
  RECO_FAUX_CARRE: 'faux carré pris pour une identité',
  RECO_SOMME_CARRES: 'somme de carrés prise pour une identité',
  COMPOSE_SIGNE: 'signe dans l’expression composée',
  PRODUIT_NUL_SIGNE: 'signe d’une solution',
  PRODUIT_NUL_COEF: 'division par le coefficient oubliée',
  CANO_MOITIE: 'moitié de b oubliée',
  CANO_CARRE: 'carré non retranché',
  CANO_SIGNE: 'signe dans la parenthèse canonique',
};
```

(Si le test révèle un code absent de cette liste, l'ajouter avec un libellé court.)

Créer `client/js/suivi.js` :

```js
// client/js/suivi.js — le calcul du suivi, pour la page parent.
//
// Rôle : à partir d'une progression (la même structure que celle de
// l'enfant), calculer ce que le brief réserve au parent (§10) : le taux sur
// la fenêtre, la répartition des erreurs par type, le temps de réponse
// médian, la courbe de maîtrise dans le temps, le résumé d'un élève. Tout
// est pur et testé en Node ; la seule sortie « visuelle » est une chaîne SVG.
// L'historique étant borné (CONFIG.TAILLE_HISTORIQUE), erreurs, temps et
// courbe portent sur ces derniers items. À lire après defi.js.

import { GABARITS } from './gabarits.js';
import { CONFIG, etatCompetence } from './adaptatif.js';
import { nombreMaitrisees, TOTAL_CATALOGUE } from './creature.js';
import { defisDe } from './defi.js';

/** Les compétences qu'entraîne un gabarit, par son identifiant ; vide s'il est inconnu. */
export function competencesDuGabarit(id) {
  return GABARITS.find((g) => g.id === id)?.competences ?? [];
}

/** La médiane d'une liste de nombres ; null si elle est vide. */
export function mediane(valeurs) {
  if (valeurs.length === 0) return null;
  const triees = [...valeurs].sort((a, b) => a - b);
  const milieu = Math.floor(triees.length / 2);
  return triees.length % 2 === 1 ? triees[milieu] : (triees[milieu - 1] + triees[milieu]) / 2;
}

/** Les items de l'historique qui entraînent une compétence, dans l'ordre. */
function itemsDe(progression, code) {
  return (progression.historique ?? []).filter((t) => competencesDuGabarit(t.gabarit).includes(code));
}

/**
 * Le bilan d'une compétence : taux et maîtrise comme l'engin les voit (sur
 * la fenêtre), et sur l'historique la répartition des erreurs par code et
 * le temps médian en secondes entières (null sans item).
 */
export function bilanCompetence(progression, code) {
  const { taux, maitrisee, nbTentatives } = etatCompetence(progression, code);
  const items = itemsDe(progression, code);
  const erreurs = {};
  for (const t of items) {
    if (t.juste) continue;
    const c = t.code ?? 'CALCUL';
    erreurs[c] = (erreurs[c] ?? 0) + 1;
  }
  const m = mediane(items.map((t) => t.temps).filter(Number.isFinite));
  return { taux, maitrisee, nbTentatives, nbItems: items.length, erreurs, tempsMedian: m === null ? null : Math.round(m / 1000) };
}

/**
 * La courbe de maîtrise : pour chaque item de la compétence, le taux de
 * réussite sur les dix derniers (la taille de la fenêtre de l'engin).
 * Renvoie : [{ date, taux }], dans l'ordre des dates.
 */
export function courbeMaitrise(progression, code, fenetre = CONFIG.TAILLE_FENETRE) {
  const items = itemsDe(progression, code).slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
  return items.map((t, i) => {
    const tranche = items.slice(Math.max(0, i - fenetre + 1), i + 1);
    return { date: t.date, taux: tranche.filter((x) => x.juste).length / tranche.length };
  });
}

/** Le résumé d'un élève : dragon, compétences maîtrisées, niveaux ouverts, dernière session, records. */
export function resumeEleve(progression) {
  const creature = progression.creature ?? { nom: null, stade: 0 };
  return {
    nom: creature.nom ?? null,
    stade: Number.isInteger(creature.stade) ? creature.stade : 0,
    maitrisees: nombreMaitrisees(progression),
    total: TOTAL_CATALOGUE,
    niveauxOuverts: [...(progression.niveauxOuverts ?? [1])].sort((a, b) => a - b),
    derniereSession: progression.sessions?.at(-1) ?? null,
    records: defisDe(progression).records,
  };
}

/**
 * La courbe en SVG (viewBox 300 × 80), sans bibliothèque : une ligne, le
 * dernier point marqué, un libellé accessible. Vide : un libellé seul.
 */
export function dessinerCourbe(points, { largeur = 300, hauteur = 80 } = {}) {
  if (points.length === 0) return `<svg class="courbe" viewBox="0 0 ${largeur} ${hauteur}" role="img" aria-label="Pas encore de tentative"></svg>`;
  const marge = 8;
  const x = (i) => (points.length === 1 ? largeur / 2 : marge + ((largeur - 2 * marge) * i) / (points.length - 1));
  const y = (taux) => hauteur - marge - taux * (hauteur - 2 * marge);
  const coords = points.map((p, i) => `${x(i).toFixed(1)},${y(p.taux).toFixed(1)}`);
  const dernier = points.at(-1);
  const pourcent = Math.round(dernier.taux * 100);
  const ligne = points.length > 1 ? `<polyline class="trace" points="${coords.join(' ')}"/>` : '';
  return `<svg class="courbe" viewBox="0 0 ${largeur} ${hauteur}" role="img" aria-label="Courbe de maîtrise : ${points.length} tentative${points.length > 1 ? 's' : ''}, dernier taux ${pourcent} %">`
    + `<line class="repere" x1="${marge}" y1="${y(0.8).toFixed(1)}" x2="${largeur - marge}" y2="${y(0.8).toFixed(1)}"/>`
    + ligne
    + `<circle class="point" cx="${x(points.length - 1).toFixed(1)}" cy="${y(dernier.taux).toFixed(1)}" r="4"/>`
    + `</svg>`;
}
```

(La ligne « repère » à 80 % est le seuil de maîtrise : 8 sur 10.)

- [ ] **Step 4: Lancer pour voir le succès, suite, commit**

Run: `cd /opt/algebre && npm test 2>&1 | grep -E "^# (pass|fail)"`
Expected: `# fail 0`.

```bash
git add client/js/gabarits.js client/js/suivi.js test/gabarits.test.js test/suivi.test.js
git commit -F- <<'MSG'
feat(suivi): le calcul du suivi pour la page parent

Libellés des erreurs ; bilan par compétence (taux, erreurs par type,
temps médian), courbe de maîtrise, résumé d'un élève, SVG de la courbe.

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

---

### Task 3: Les devoirs : `devoirs.js` et l'engin restreint par compétences

**Files:**
- Create: `client/js/devoirs.js`
- Modify: `client/js/adaptatif.js` (`choisirItem`, option `competences`)
- Test: `test/devoirs.test.js`, `test/adaptatif.test.js`

**Interfaces:**
- Consumes: `GABARITS`, `NIVEAUX`, `LIBELLES_COMPETENCES`.
- Produces: `dansPerimetre(devoir, item)` ; `finEcheance(devoir)` → ms (fin du jour d'échéance, heure locale) ; `avancement(devoir, progression, maintenant)` → `{ fait, justes, erreurs, etat }` ; `libelleDevoir(devoir)` ; `libellePerimetre(devoir)` ; `choisirItem(…, { niveaux, competences })`.

- [ ] **Step 1: Écrire les tests qui échouent**

Créer `test/devoirs.test.js` :

```js
// test/devoirs.test.js — l'avancement d'un devoir, calculé depuis l'historique.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerProgression } from '../client/js/adaptatif.js';
import { dansPerimetre, finEcheance, avancement, libelleDevoir, libellePerimetre } from '../client/js/devoirs.js';

const t = (gabarit, date, juste = true, code = null) => ({ gabarit, coefficients: {}, juste, code, temps: 1000, date });
const devoir = { id: 'd1', niveaux: [3], competences: null, nombre: 3, creeLe: '2026-10-10T18:00:00.000Z', echeance: '2026-10-17', clos: false };

test('dansPerimetre : par le niveau du gabarit, puis par les compétences si elles sont données', () => {
  assert.equal(dansPerimetre(devoir, t('N3_FACT_K', 'x')), true);
  assert.equal(dansPerimetre(devoir, t('N1_DIST_DEV', 'x')), false);
  assert.equal(dansPerimetre(devoir, t('INCONNU', 'x')), false);
  const signe = { ...devoir, niveaux: [1, 2], competences: ['SIGNE'] };
  assert.equal(dansPerimetre(signe, t('N1_SIGNE_DEV', 'x')), true);
  assert.equal(dansPerimetre(signe, t('N1_DIST_DEV', 'x')), false, 'DIST seul : hors périmètre');
});

test('finEcheance : la fin du jour d’échéance, en heure locale (Review Focus 2)', () => {
  const fin = finEcheance(devoir);
  const d = new Date(fin);
  assert.deepEqual([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()], [2026, 9, 17, 23, 59]);
  assert.ok(fin > Date.parse('2026-10-17T12:00:00'), 'midi local du 17 est avant la fin');
});

test('avancement : items du périmètre entre la création et la fin de l’échéance ; états', () => {
  const p = creerProgression();
  p.historique = [
    t('N3_FACT_K', '2026-10-10T17:00:00.000Z'),         // avant la création : non compté
    t('N3_FACT_X', '2026-10-11T10:00:00.000Z'),
    t('N1_DIST_DEV', '2026-10-11T10:05:00.000Z'),       // hors périmètre
    t('N3_FACT_KX', '2026-10-12T10:00:00.000Z', false, 'FACT_RESTE_FAUX'),
    t('N3_FACT_K', `${new Date(finEcheance(devoir) - 60000).toISOString()}`), // le soir de l'échéance : compté
    t('N3_FACT_K', `${new Date(finEcheance(devoir) + 60000).toISOString()}`), // le lendemain : non
  ];
  const enCours = avancement(devoir, p, Date.parse('2026-10-12T12:00:00'));
  assert.deepEqual(enCours, { fait: 3, justes: 2, erreurs: { FACT_RESTE_FAUX: 1 }, etat: 'fait' });
  const pasFini = avancement({ ...devoir, nombre: 5 }, p, Date.parse('2026-10-12T12:00:00'));
  assert.equal(pasFini.etat, 'en cours');
  assert.equal(avancement({ ...devoir, nombre: 5 }, p, finEcheance(devoir) + 1).etat, 'en retard');
  assert.equal(avancement({ ...devoir, clos: true }, p, Date.parse('2026-10-12T12:00:00')).etat, 'clos');
  assert.deepEqual(avancement(devoir, creerProgression(), 0), { fait: 0, justes: 0, erreurs: {}, etat: 'en cours' }, 'historique vide (Review Focus 4)');
});

test('libelleDevoir et libellePerimetre', () => {
  assert.equal(libellePerimetre(devoir), 'Niveau 3');
  assert.equal(libellePerimetre({ ...devoir, niveaux: [1, 2, 7] }), 'Niveaux 1, 2 et bonus');
  assert.equal(libellePerimetre({ ...devoir, niveaux: [1, 2], competences: ['SIGNE'] }), 'Niveaux 1 et 2 (le signe devant la parenthèse)');
  assert.equal(libelleDevoir(devoir), 'Niveau 3 · 3 exercices avant le samedi 17 octobre');
  assert.equal(libelleDevoir({ ...devoir, nombre: 1 }), 'Niveau 3 · 1 exercice avant le samedi 17 octobre');
});
```

Dans `test/adaptatif.test.js` :

```js
test('choisirItem : competences restreint dans les niveaux ; un périmètre vide retombe sur les niveaux ouverts (Review Focus 5)', () => {
  const p = creerProgression();
  for (const code of ['DIST', 'SIGNE', 'DOUBLE', 'FACT_COMMUN']) maitriserCode(p, code);
  const h = creerHasard(60);
  for (let i = 0; i < 100; i++) {
    const item = choisirItem(p, h, { niveaux: [1, 2], competences: ['SIGNE'] });
    assert.ok(item.competences.includes('SIGNE'), `${item.gabarit} tiré`);
  }
  const item = choisirItem(p, h, { niveaux: [1], competences: ['FACT_COMMUN'] });
  assert.ok([1, 2, 3, 4].includes(item.niveau), 'périmètre vide : on retombe sur tout');
});
```

- [ ] **Step 2: Lancer pour voir l'échec**

Run: `cd /opt/algebre && node --test test/devoirs.test.js test/adaptatif.test.js 2>&1 | grep -E "^(not ok|# (pass|fail))|Cannot find"`
Expected: `Cannot find module … devoirs.js` ; `not ok` sur le test de `choisirItem`.

- [ ] **Step 3: Implémenter**

Créer `client/js/devoirs.js` :

```js
// client/js/devoirs.js — l'avancement d'un devoir, calculé depuis l'historique.
//
// Rôle : un devoir est un quota (« 20 exercices du niveau 3 avant le 17 »).
// Il ne stocke aucun avancement : on compte dans l'historique de la
// progression les items joués dans son périmètre, entre sa création et la
// fin du jour de l'échéance. La page de l'enfant et la page parent font le
// même calcul avec ce module, pur et testé. À lire après gabarits.js.

import { GABARITS, NIVEAUX, LIBELLES_COMPETENCES } from './gabarits.js';

/** Vrai si l'item (par son gabarit) est dans le périmètre du devoir. */
export function dansPerimetre(devoir, item) {
  const g = GABARITS.find((x) => x.id === item.gabarit);
  if (!g || !devoir.niveaux.includes(g.niveau)) return false;
  if (devoir.competences && !g.competences.some((c) => devoir.competences.includes(c))) return false;
  return true;
}

/** La fin du jour d'échéance, en ms, heure locale : 23 h 59 min 59 s 999. */
export function finEcheance(devoir) {
  return new Date(`${devoir.echeance}T23:59:59.999`).getTime();
}

/**
 * L'avancement : items du périmètre joués entre la création et la fin de
 * l'échéance → { fait, justes, erreurs par code, etat }. `etat` : 'clos',
 * 'fait' (quota atteint), 'en retard' (échéance passée), 'en cours'.
 * Reçoit : le devoir, la progression, l'instant courant (ms).
 */
export function avancement(devoir, progression, maintenant = Date.now()) {
  const debut = Date.parse(devoir.creeLe);
  const fin = finEcheance(devoir);
  const items = (progression.historique ?? []).filter((t) => {
    const d = Date.parse(t.date);
    return Number.isFinite(d) && d >= debut && d <= fin && dansPerimetre(devoir, t);
  });
  const erreurs = {};
  for (const t of items) if (!t.juste) erreurs[t.code ?? 'CALCUL'] = (erreurs[t.code ?? 'CALCUL'] ?? 0) + 1;
  let etat = 'en cours';
  if (devoir.clos) etat = 'clos';
  else if (items.length >= devoir.nombre) etat = 'fait';
  else if (maintenant > fin) etat = 'en retard';
  return { fait: items.length, justes: items.filter((t) => t.juste).length, erreurs, etat };
}

/** « a, b et c » */
function enumerer(mots) {
  return mots.length <= 1 ? mots.join('') : `${mots.slice(0, -1).join(', ')} et ${mots.at(-1)}`;
}

/** « Niveau 3 », « Niveaux 1, 2 et bonus », avec les compétences entre parenthèses s'il y en a. */
export function libellePerimetre(devoir) {
  const noms = devoir.niveaux.map((n) => (NIVEAUX.find((x) => x.numero === n)?.bonus ? 'bonus' : String(n)));
  let texte = `${devoir.niveaux.length > 1 ? 'Niveaux' : 'Niveau'} ${enumerer(noms)}`;
  if (devoir.competences) texte += ` (${enumerer(devoir.competences.map((c) => LIBELLES_COMPETENCES[c] ?? c))})`;
  return texte;
}

/** « Niveau 3 · 20 exercices avant le vendredi 17 octobre » */
export function libelleDevoir(devoir) {
  const date = new Date(`${devoir.echeance}T12:00:00`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  return `${libellePerimetre(devoir)} · ${devoir.nombre} exercice${devoir.nombre > 1 ? 's' : ''} avant le ${date}`;
}
```

Dans `client/js/adaptatif.js`, `choisirItem` : option `competences = null` (documentée dans l'en-tête) ; après le calcul de `competences` (la liste jouable), ajouter :

```js
  // Un devoir peut restreindre aux compétences cochées ; un périmètre qui ne
  // laisse rien retombe sur la liste entière plutôt que de planter.
  const retenues = competencesVoulues ? competences.filter((c) => competencesVoulues.includes(c)) : competences;
  const candidatesCompetences = retenues.length > 0 ? retenues : competences;
```

(renommer l'option en entrée : `const { …, niveaux = null, competences: competencesVoulues = null, historique = … } = options;`), et tirer `competence` dans `candidatesCompetences`.

- [ ] **Step 4: Lancer pour voir le succès, suite, commit**

Run: `cd /opt/algebre && npm test 2>&1 | grep -E "^# (pass|fail)"`
Expected: `# fail 0`. Si `toLocaleDateString('fr-FR', …)` rend un texte anglais, Node est sans ICU complet : le noter, et formater la date à la main avec deux tableaux (jours, mois).

```bash
git add client/js/devoirs.js client/js/adaptatif.js test/devoirs.test.js test/adaptatif.test.js
git commit -F- <<'MSG'
feat(devoirs): l'avancement d'un devoir calculé depuis l'historique

Périmètre par niveau et compétences, fenêtre de dates en heure locale,
états ; l'engin sait se restreindre à des compétences.

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

---

### Task 4: La page parent

**Files:**
- Create: `client/parent.html` (remplace le minimal), `client/js/parent.js`
- Modify: `client/style.css`

**Interfaces:**
- Consumes: routes parent (tâche 1) ; `suivi.js` (tâche 2) ; `devoirs.js` (tâche 3) ; `dessinerDragon`, `NOMS_STADES`, `nomPropre` (creature) ; `NIVEAUX`, `LIBELLES_COMPETENCES`, `LIBELLES_ERREURS` (gabarits).
- Produces: la page, vérifiée à l'écran en tâche 6 (pas de test unitaire : tout le calcul est dans les modules testés).

- [ ] **Step 1: `parent.html`**

```html
<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Page parent</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <!-- La page parent : un onglet par enfant, puis le suivi, les devoirs et la
       réinitialisation de l'enfant choisi. La logique est dans js/parent.js. -->
  <header class="entete">
    <h1>Page parent</h1>
    <p class="compte"><span id="compte-nom"></span><span><a href="/">Jouer</a> · <button type="button" id="deconnexion">Se déconnecter</button></span></p>
    <nav id="onglets-eleves" class="onglets" aria-label="Enfants"></nav>
  </header>
  <main>
    <p id="vide" hidden>Aucun compte élève pour l’instant : crée-les avec <code>outils/compte.js</code>.</p>
    <section id="resume" class="carte-creature" hidden>
      <div id="resume-dessin" class="creature-entete" style="margin: 0 auto"></div>
      <h2 id="resume-titre"></h2>
      <p id="resume-texte"></p>
      <p id="resume-session"></p>
      <p id="resume-records"></p>
      <button type="button" id="actualiser">Actualiser</button>
    </section>
    <section id="suivi" hidden>
      <h2>Suivi</h2>
      <p class="note">Erreurs, temps et courbes portent sur les 200 derniers exercices.</p>
      <div id="niveaux"></div>
    </section>
    <section id="sessions" hidden>
      <h2>Dernières sessions</h2>
      <ol id="liste-sessions" class="sessions"></ol>
    </section>
    <section id="devoirs" hidden>
      <h2>Devoirs</h2>
      <form id="formulaire-devoir" class="formulaire">
        <fieldset><legend>Niveaux</legend><div id="choix-niveaux" class="choix"></div></fieldset>
        <details><summary>Limiter à certaines compétences</summary><div id="choix-competences" class="choix"></div></details>
        <label>Nombre d’exercices <input type="number" name="nombre" min="1" max="100" value="20" inputmode="numeric" required></label>
        <label>À faire avant le <input type="date" name="echeance" required></label>
        <p id="erreur-devoir" class="erreur" role="alert" hidden></p>
        <button type="submit" class="principal">Donner ce devoir</button>
      </form>
      <div id="liste-devoirs"></div>
    </section>
    <section id="reinitialisation" hidden>
      <h2>Réinitialiser</h2>
      <p class="note">Efface les tentatives ; ne touche ni au nom, ni au dragon, ni aux records, ni aux niveaux ouverts.</p>
      <label>Une compétence <select id="choix-reinit"></select></label>
      <button type="button" id="reinit-competence">Réinitialiser cette compétence</button>
      <button type="button" id="reinit-tout">Tout réinitialiser</button>
    </section>
  </main>
  <script type="module" src="/js/parent.js"></script>
</body>
</html>
```

- [ ] **Step 2: `parent.js`**

```js
// client/js/parent.js — la page parent : un onglet par enfant, le suivi, les devoirs.
//
// Rôle : lire les données par les routes /api/parent/* et les afficher ;
// donner, clore, supprimer des devoirs ; réinitialiser. Elle ne calcule
// rien elle-même : suivi.js et devoirs.js font les calculs, testés en Node.
// Dernier fichier de la couche cliente, avec interface.js.

import { NIVEAUX, LIBELLES_COMPETENCES, LIBELLES_ERREURS } from './gabarits.js';
import { NOMS_STADES, nomPropre, rendreCreature } from './creature.js';
import { bilanCompetence, courbeMaitrise, resumeEleve, dessinerCourbe } from './suivi.js';
import { avancement, libelleDevoir } from './devoirs.js';

const $ = (id) => document.getElementById(id);
const etat = { eleves: [], eleve: null, progression: null, devoirs: [] };

/** Un appel à l'API ; renvoie le JSON, ou lève avec le message du serveur ; 401 → connexion. */
async function api(chemin, options = {}) {
  const r = await fetch(chemin, { headers: { 'Content-Type': 'application/json' }, ...options });
  if (r.status === 401) { location.href = '/connexion'; throw new Error('Non connecté.'); }
  const corps = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(corps.erreur ?? `Erreur ${r.status}`);
  return corps;
}

/** « lundi 13 octobre, 14 h 05 » */
function dateCourte(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) + ', ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

// ── Onglets ──────────────────────────────────────────────────────────────────

function rendreOnglets() {
  const nav = $('onglets-eleves');
  nav.innerHTML = '';
  for (const { identifiant } of etat.eleves) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = identifiant;
    b.setAttribute('aria-pressed', String(identifiant === etat.eleve));
    b.addEventListener('click', () => choisirEleve(identifiant));
    nav.append(b);
  }
}

async function choisirEleve(identifiant) {
  etat.eleve = identifiant;
  rendreOnglets();
  await recharger();
}

/** Relit la progression et les devoirs de l'enfant choisi, puis redessine tout. */
async function recharger() {
  [etat.progression, etat.devoirs] = await Promise.all([
    api(`/api/parent/progression/${etat.eleve}`),
    api(`/api/parent/devoirs/${etat.eleve}`),
  ]);
  if (!etat.progression.version) etat.progression = { version: 1, competences: {}, historique: [], sessions: [], niveauxOuverts: [1], creature: { nom: null, stade: 0 } };
  for (const id of ['resume', 'suivi', 'sessions', 'devoirs', 'reinitialisation']) $(id).hidden = false;
  rendreResume();
  rendreSuivi();
  rendreSessions();
  rendreDevoirs();
}

// ── Suivi ────────────────────────────────────────────────────────────────────

function rendreResume() {
  const r = resumeEleve(etat.progression);
  rendreCreature($('resume-dessin'), r.stade, { nom: nomPropre(r.nom) });
  $('resume-titre').textContent = `${etat.eleve} · ${nomPropre(r.nom)}, ${NOMS_STADES[r.stade]}`;
  $('resume-texte').textContent = `${r.maitrisees} compétence${r.maitrisees > 1 ? 's' : ''} maîtrisée${r.maitrisees > 1 ? 's' : ''} sur ${r.total} · niveaux ouverts : ${r.niveauxOuverts.join(', ')}`;
  $('resume-session').textContent = r.derniereSession
    ? `Dernière session : ${dateCourte(r.derniereSession.date)}, ${r.derniereSession.nbJustes} justes sur ${r.derniereSession.nbItems}.`
    : 'Pas encore de session.';
  const records = Object.entries(r.records).map(([n, rec]) => `niveau ${n} : ${rec.justes}`);
  $('resume-records').textContent = records.length ? `Records de défi : ${records.join(' · ')}.` : 'Pas encore de défi.';
}

function rendreSuivi() {
  const conteneur = $('niveaux');
  conteneur.innerHTML = '';
  for (const niveau of NIVEAUX) {
    const bloc = document.createElement('section');
    bloc.className = 'niveau';
    bloc.innerHTML = `<h3>${niveau.bonus ? 'Bonus' : `Niveau ${niveau.numero}`} — ${niveau.titre}</h3>`;
    for (const code of niveau.competences) {
      const b = bilanCompetence(etat.progression, code);
      const ligne = document.createElement('div');
      ligne.className = `competence-parent ${b.maitrisee ? 'maitrisee' : ''}`;
      const taux = b.nbTentatives === 0 ? 'pas encore' : `${Math.round(b.taux * b.nbTentatives)} / ${b.nbTentatives}${b.maitrisee ? ', maîtrisée' : ''}`;
      const temps = b.tempsMedian === null ? '' : ` · ${b.tempsMedian} s en médiane`;
      const erreurs = Object.entries(b.erreurs).sort((a, c) => c[1] - a[1]).map(([e, n]) => `${LIBELLES_ERREURS[e] ?? e} × ${n}`).join(', ');
      ligne.innerHTML = `<div class="ligne"><span>${LIBELLES_COMPETENCES[code]}</span><span class="etat">${taux}${temps}</span></div>`
        + (erreurs ? `<p class="erreurs">${erreurs}</p>` : '')
        + dessinerCourbe(courbeMaitrise(etat.progression, code));
      bloc.append(ligne);
    }
    conteneur.append(bloc);
  }
}

function rendreSessions() {
  const liste = $('liste-sessions');
  liste.innerHTML = '';
  const sessions = (etat.progression.sessions ?? []).slice(-20).reverse();
  if (sessions.length === 0) liste.innerHTML = '<li>Pas encore de session.</li>';
  for (const s of sessions) {
    const li = document.createElement('li');
    li.textContent = `${dateCourte(s.date)} : ${s.nbJustes} justes sur ${s.nbItems}${s.suggestion ? ` · à travailler : ${LIBELLES_COMPETENCES[s.suggestion] ?? s.suggestion}` : ''}`;
    liste.append(li);
  }
}

// ── Devoirs ──────────────────────────────────────────────────────────────────

/** Les cases à cocher des niveaux, et celles des compétences (filtrées par les niveaux cochés). */
function rendreFormulaire() {
  const niveaux = $('choix-niveaux');
  niveaux.innerHTML = '';
  for (const n of NIVEAUX) {
    niveaux.insertAdjacentHTML('beforeend', `<label><input type="checkbox" name="niveaux" value="${n.numero}"> ${n.bonus ? 'Bonus' : n.numero} — ${n.titre}</label>`);
  }
  niveaux.addEventListener('change', rendreCompetences);
  rendreCompetences();
  const dans7Jours = new Date(Date.now() + 7 * 86400000);
  $('formulaire-devoir').elements.echeance.value = dans7Jours.toISOString().slice(0, 10);
}

function niveauxCoches() {
  return [...$('choix-niveaux').querySelectorAll('input:checked')].map((i) => Number(i.value));
}

function rendreCompetences() {
  const conteneur = $('choix-competences');
  const codes = [...new Set(NIVEAUX.filter((n) => niveauxCoches().includes(n.numero)).flatMap((n) => n.competences))];
  conteneur.innerHTML = codes.length ? '' : '<p class="note">Coche d’abord un niveau.</p>';
  for (const c of codes) conteneur.insertAdjacentHTML('beforeend', `<label><input type="checkbox" name="competences" value="${c}"> ${LIBELLES_COMPETENCES[c]}</label>`);
}

async function donnerDevoir(evenement) {
  evenement.preventDefault();
  const erreur = $('erreur-devoir');
  erreur.hidden = true;
  const f = $('formulaire-devoir');
  const competences = [...$('choix-competences').querySelectorAll('input:checked')].map((i) => i.value);
  const corps = { niveaux: niveauxCoches(), competences: competences.length ? competences : null, nombre: Number(f.elements.nombre.value), echeance: f.elements.echeance.value };
  try {
    await api(`/api/parent/devoirs/${etat.eleve}`, { method: 'POST', body: JSON.stringify(corps) });
    await recharger();
  } catch (e) {
    erreur.textContent = e.message;
    erreur.hidden = false;
  }
}

function rendreDevoirs() {
  const liste = $('liste-devoirs');
  liste.innerHTML = '';
  const ouverts = etat.devoirs.filter((d) => !d.clos);
  const clos = etat.devoirs.filter((d) => d.clos);
  if (etat.devoirs.length === 0) liste.innerHTML = '<p>Aucun devoir.</p>';
  for (const d of [...ouverts, ...clos]) {
    const a = avancement(d, etat.progression);
    const bloc = document.createElement('article');
    bloc.className = `devoir ${a.etat.replace(' ', '-')}`;
    const erreurs = Object.entries(a.erreurs).map(([e, n]) => `${LIBELLES_ERREURS[e] ?? e} × ${n}`).join(', ');
    bloc.innerHTML = `<h3>${libelleDevoir(d)}</h3>`
      + `<p><strong>${a.fait} / ${d.nombre}</strong>, ${a.justes} juste${a.justes > 1 ? 's' : ''} · ${a.etat}</p>`
      + (erreurs ? `<p class="erreurs">${erreurs}</p>` : '')
      + `<p class="actions-devoir">${d.clos ? '' : '<button type="button" data-action="clore">Clore</button> '}<button type="button" data-action="supprimer">Supprimer</button></p>`;
    bloc.querySelector('[data-action="clore"]')?.addEventListener('click', async () => {
      await api(`/api/parent/devoirs/${etat.eleve}/${d.id}`, { method: 'PUT', body: JSON.stringify({ clos: true }) });
      await recharger();
    });
    bloc.querySelector('[data-action="supprimer"]').addEventListener('click', async () => {
      if (!confirm('Supprimer ce devoir ?')) return;
      await api(`/api/parent/devoirs/${etat.eleve}/${d.id}`, { method: 'DELETE' });
      await recharger();
    });
    liste.append(bloc);
  }
}

// ── Réinitialisation ─────────────────────────────────────────────────────────

function rendreReinitialisation() {
  const select = $('choix-reinit');
  select.innerHTML = '';
  for (const [code, libelle] of Object.entries(LIBELLES_COMPETENCES)) select.insertAdjacentHTML('beforeend', `<option value="${code}">${libelle}</option>`);
  $('reinit-competence').addEventListener('click', () => reinitialiser({ competence: select.value }, `Effacer les tentatives de « ${LIBELLES_COMPETENCES[select.value]} » pour ${etat.eleve} ?`));
  $('reinit-tout').addEventListener('click', () => reinitialiser({ tout: true }, `Effacer TOUTES les tentatives de ${etat.eleve} ? Le nom, le dragon, les records et les niveaux ouverts restent.`));
}

/** Confirmation en deux temps : une question, puis le mot « oui » à taper. */
async function reinitialiser(corps, question) {
  if (!confirm(question)) return;
  if (prompt('Pour confirmer, tape : oui') !== 'oui') return;
  await api(`/api/parent/reinitialiser/${etat.eleve}`, { method: 'POST', body: JSON.stringify({ ...corps, confirme: true }) });
  await recharger();
}

// ── Démarrage ────────────────────────────────────────────────────────────────

async function demarrer() {
  const compte = await api('/api/compte');
  $('compte-nom').textContent = `Connecté : ${compte.identifiant}`;
  $('deconnexion').addEventListener('click', async () => { await fetch('/api/deconnexion', { method: 'POST' }); location.href = '/connexion'; });
  $('actualiser').addEventListener('click', recharger);
  $('formulaire-devoir').addEventListener('submit', donnerDevoir);
  rendreFormulaire();
  rendreReinitialisation();
  etat.eleves = await api('/api/parent/eleves');
  if (etat.eleves.length === 0) { $('vide').hidden = false; return; }
  await choisirEleve(etat.eleves[0].identifiant);
}

demarrer();
```

- [ ] **Step 3: Le style**

Dans `client/style.css` :

```css
/* ── Page parent ── */
.compte a { color: var(--accent); }
.note { color: var(--texte-doux); font-size: 0.9rem; margin: 0 0 8px; }
.competence-parent { padding: 8px 0; border-top: 1px solid var(--bord); }
.competence-parent .ligne { display: flex; justify-content: space-between; gap: 8px; }
.competence-parent .etat { color: var(--texte-doux); font-variant-numeric: tabular-nums; text-align: right; }
.competence-parent.maitrisee .etat { color: var(--juste); font-weight: 600; }
.competence-parent .erreurs, .devoir .erreurs { margin: 4px 0 0; font-size: 0.9rem; color: var(--faux); }
.courbe { display: block; width: 100%; height: 56px; margin-top: 6px; }
.courbe .trace { fill: none; stroke: var(--accent); stroke-width: 2; stroke-linejoin: round; }
.courbe .point { fill: var(--accent); }
.courbe .repere { stroke: var(--bord); stroke-dasharray: 4 4; }
.sessions { padding-left: 20px; }
.sessions li { margin: 4px 0; }
.formulaire { display: grid; gap: 12px; padding: 12px 16px; border: 1px solid var(--bord); border-radius: var(--rayon); background: var(--fond-carte); margin-bottom: 16px; }
.formulaire fieldset { border: 0; padding: 0; margin: 0; }
.formulaire legend, .formulaire summary { font-weight: 600; margin-bottom: 4px; }
.choix { display: grid; gap: 4px; }
.formulaire input[type="number"], .formulaire input[type="date"] { width: 100%; height: 44px; border: 1px solid var(--bord); border-radius: var(--rayon); background: var(--fond); padding: 0 10px; font-size: 1rem; }
.devoir { padding: 12px 16px; border: 1px solid var(--bord); border-radius: var(--rayon); background: var(--fond-carte); margin-bottom: 12px; }
.devoir h3 { margin: 0 0 4px; font-size: 1rem; }
.devoir.fait { border-color: var(--juste); }
.devoir.clos { opacity: 0.6; }
.devoir p { margin: 4px 0; }
.actions-devoir button, #reinit-competence, #reinit-tout, #actualiser { padding: 8px 12px; border: 1px solid var(--bord); border-radius: var(--rayon); background: var(--fond-carte); margin-top: 6px; }
#reinit-tout { border-color: var(--faux); color: var(--faux); }
```

Vérifier que `--juste` et `--faux` existent (elles servent à `.retour.juste` / `.retour.faux`).

Run: `cd /opt/algebre && node --check client/js/parent.js && npm test 2>&1 | grep -E "^# (pass|fail)"`
Expected: `# fail 0` (la page se vérifie à l'écran en tâche 6).

```bash
git add client/parent.html client/js/parent.js client/style.css
git commit -F- <<'MSG'
feat(parent): la page parent, suivi par enfant, devoirs, réinitialisation

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

---

### Task 5: Chez l'enfant : le bloc « Devoirs », « Travailler ce devoir », le lien parent

**Files:**
- Modify: `client/index.html`, `client/js/interface.js`, `client/style.css`

**Interfaces:**
- Consumes: `GET /api/devoirs` (tâche 1) ; `avancement`, `libelleDevoir`, `libellePerimetre` (tâche 3) ; `choisirItem` avec `niveaux` et `competences` (tâche 3).

- [ ] **Step 1: `index.html`**

Dans l'en-tête, dans `.compte`, remplacer le bouton par `<span><a id="lien-parent" href="/parent" hidden>Page parent</a> <button type="button" id="deconnexion">Se déconnecter</button></span>`. Dans `#ecran-jeu`, tout en haut : `<div id="devoirs" class="devoirs" hidden></div>` et `<p id="devoir-actif" class="devoir-actif" hidden><span id="devoir-actif-texte"></span> <button type="button" id="quitter-devoir">Quitter le devoir</button></p>`.

- [ ] **Step 2: `interface.js`**

Imports : `import { avancement, libelleDevoir, libellePerimetre } from './devoirs.js';`. Dans `etat` : `devoirs: [], // les devoirs de l'enfant, lus au chargement et à chaque retour sur Jouer` et `perimetre: null, // { niveaux, competences } du devoir qu'on travaille, ou null`. Clé locale : `const CLE_DEVOIRS = (identifiant) => `algebre.devoirs.${identifiant}`;` avec `etat.identifiant` posé dans `demarrer`.

```js
// ── Devoirs ──────────────────────────────────────────────────────────────────

/** Lit les devoirs du serveur ; hors ligne, le dernier état gardé sur l'appareil. */
async function chargerDevoirs() {
  try {
    const r = await fetch('/api/devoirs');
    if (r.status === 401) return allerConnexion();
    if (r.ok) {
      etat.devoirs = await r.json();
      try { localStorage.setItem(CLE_DEVOIRS(etat.identifiant), JSON.stringify(etat.devoirs)); } catch { /* tant pis */ }
    }
  } catch {
    try { etat.devoirs = JSON.parse(localStorage.getItem(CLE_DEVOIRS(etat.identifiant)) ?? '[]'); } catch { etat.devoirs = []; }
  }
  rendreDevoirs();
}

/** Le bloc « Devoirs » en haut de l'écran Jouer : un par devoir non clos, avec son avancement. */
function rendreDevoirs() {
  const bloc = $('devoirs');
  const ouverts = etat.devoirs.filter((d) => !d.clos);
  bloc.hidden = ouverts.length === 0;
  bloc.innerHTML = ouverts.length ? '<h2>Devoirs</h2>' : '';
  for (const d of ouverts) {
    const a = avancement(d, etat.progression);
    const article = document.createElement('article');
    article.className = `devoir ${a.etat.replace(' ', '-')}`;
    article.innerHTML = `<p>${libelleDevoir(d)}</p><p><strong>${a.fait} / ${d.nombre}</strong>${a.etat === 'fait' ? ' · fait !' : ''}</p>`;
    if (a.etat !== 'fait') {
      const bouton = document.createElement('button');
      bouton.type = 'button';
      bouton.textContent = 'Travailler ce devoir';
      bouton.addEventListener('click', () => travaillerDevoir(d));
      article.append(bouton);
    }
    bloc.append(article);
  }
  // Le rappel du devoir en cours, avec son avancement.
  if (etat.perimetre) {
    const d = etat.perimetre.devoir;
    const a = avancement(d, etat.progression);
    $('devoir-actif-texte').textContent = `Devoir : ${libellePerimetre(d)} · ${a.fait} / ${d.nombre}`;
  }
}

/** Restreint l'engin au périmètre du devoir, à partir de l'item suivant. */
function travaillerDevoir(devoir) {
  etat.perimetre = { devoir, niveaux: devoir.niveaux, competences: devoir.competences };
  $('devoir-actif').hidden = false;
  rendreDevoirs();
  nouvelItem();
}

function quitterDevoir() {
  etat.perimetre = null;
  $('devoir-actif').hidden = true;
  nouvelItem();
}
```

Dans `nouvelItem` : `etat.item = choisirItem(etat.progression, hasard, { modeForce: etat.modeForce, niveaux: etat.perimetre?.niveaux ?? null, competences: etat.perimetre?.competences ?? null });`. Dans `valider`, après `enregistrerTentative` : `rendreDevoirs();` (l'avancement bouge). Dans `montrerEcran`, `if (nom === 'jeu') chargerDevoirs();`. Dans `demarrer` : `etat.identifiant = identifiant;`, `$('lien-parent').hidden = compte.role !== 'parent';` (dans le `try` où `compte` est lu), `$('quitter-devoir').addEventListener('click', quitterDevoir);`, et `await chargerDevoirs();` après `rendreEntete()` (avant les dialogues).

Attention : `rendreDevoirs` lit `etat.progression` ; `chargerDevoirs` doit donc être appelé après `stockage.charger()`.

- [ ] **Step 3: Le style**

```css
.devoirs { margin: 12px 0; }
.devoirs h2 { font-size: 1rem; margin: 0 0 8px; }
.devoirs .devoir button { padding: 8px 12px; border: 1px solid var(--accent); border-radius: var(--rayon); background: var(--fond-carte); color: var(--accent); font-weight: 600; }
.devoir-actif { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin: 8px 0; padding: 8px 12px; border-radius: var(--rayon); background: var(--fond-carte); border: 1px dashed var(--accent); font-size: 0.95rem; }
.devoir-actif button { background: none; border: 0; color: var(--accent); text-decoration: underline; padding: 4px 0; white-space: nowrap; }
```

Run: `cd /opt/algebre && node --check client/js/interface.js && npm test 2>&1 | grep -E "^# (pass|fail)"`
Expected: `# fail 0`.

```bash
git add client/index.html client/js/interface.js client/style.css
git commit -F- <<'MSG'
feat(devoirs): chez l'enfant, le bloc Devoirs et « Travailler ce devoir »

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

---

### Task 6: Vérification à l'écran, comptes, documentation

**Files:**
- Create (scratchpad, hors dépôt) : `verif-t6.mjs`
- Modify: `README.md`

- [ ] **Step 1: Le script**

Serveur de test du scratchpad (`DATA=$PWD/algebre-data node lancer.mjs`). Ajouter dans `algebre-data/comptes.json` les comptes `come`, `saul`, `lelio` (rôle `eleve`, mot de passe `test1234`) et `papa` (rôle `parent`, `test1234`) : par `printf 'test1234\ntest1234\n' | DATA=$PWD/algebre-data node /opt/algebre/outils/compte.js creer come eleve` (idem pour les autres ; vérifier la syntaxe du script dans son en-tête). Pousser une progression à `come` (niveaux 1 à 3 maîtrisés, historique avec erreurs nommées, deux sessions) par l'API comme dans `verif-t5.mjs`.

`verif-t6.mjs`, à 390 px, clair et sombre : connexion `papa` → `/parent` (onglets come, saul, lelio ; capture résumé + suivi du niveau 1 déplié avec erreurs, temps, courbe) ; formulaire : cocher niveau 3, nombre 5, date dans 7 jours, « Donner ce devoir » → liste « 0 / 5 » (capture) ; connexion `come` (contexte à part) → bloc Devoirs « 0 / 5 », « Travailler ce devoir » (capture), trois items joués en trous (deux justes, une erreur ; réponses calculées depuis l'énoncé comme dans `verif-t5.mjs`), bloc « 3 / 5 » (capture) ; retour `papa` → Actualiser → « 3 / 5, 2 justes » et l'erreur nommée (capture) ; réinitialiser `FACT_COMMUN` (répondre aux deux confirmations par `page.on('dialog')`) → la ligne « pas encore » (capture) ; `come` sur `/parent` → redirigé vers `/` ; saul : « Pas encore de session », courbes vides. Aucune erreur console, pas de défilement horizontal. Lire chaque capture.

- [ ] **Step 2: README**

Chemin de lecture : après `defi.js`, `client/js/suivi.js — le calcul du suivi (page parent)` et `client/js/devoirs.js — l'avancement d'un devoir` ; `client/js/parent.js — la page parent` après `interface.js` ; renuméroter. Arborescence : `parent.html`, modules `suivi, devoirs, parent` ; `data/devoirs/<compte>.json`. Section « Installer » : « Un compte par enfant (rôle `eleve`) et un compte parent (rôle `parent`) ; le parent arrive sur `/parent` : suivi par enfant, devoirs (un quota d'exercices dans un périmètre, avant une date), réinitialisation. » Ajouter la création des comptes `saul` et `lelio` comme exemple.

- [ ] **Step 3: Commit**

```bash
cd /opt/algebre && npm test 2>&1 | grep -E "^# (pass|fail)"
git add README.md
git commit -F- <<'MSG'
docs: tranche 6 vérifiée à l'écran, README à jour

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>
MSG
```

Expected: `# fail 0` avant le commit. Au déploiement : `docker compose exec -T algebre node outils/compte.js creer saul eleve` et `lelio`, mots de passe choisis par Jérôme.

---

## Auto-relecture du plan (faite le 14/10)

1. **Couverture de la conception** : §1 comptes et accès → tâche 1 (et la redirection par rôle dans `connexion.html`) ; §2 suivi → 2 (calcul), 4 (page) ; §3 devoirs → 1 (routes, fichiers), 3 (calcul), 4 (parent), 5 (enfant) ; §4 tests → chaque tâche, écran → 6. Hors tranche inchangé.
2. **Placeholders** : aucun ; le `parent.html` minimal de la tâche 1 est remplacé en tâche 4.
3. **Cohérence des noms** : routes `/api/parent/eleves`, `/api/parent/progression/:eleve`, `/api/parent/devoirs/:eleve[/:id]`, `/api/parent/reinitialiser/:eleve`, `/api/devoirs` ; champs d'un devoir `id, niveaux, competences, nombre, creeLe, echeance, clos` ; `avancement` → `{ fait, justes, erreurs, etat }` avec `etat` ∈ `en cours | fait | en retard | clos` ; `bilanCompetence` → `{ taux, maitrisee, nbTentatives, nbItems, erreurs, tempsMedian }` ; `choisirItem` options `niveaux`, `competences` ; ids DOM `devoirs`, `devoir-actif`, `lien-parent`, `onglets-eleves`, `formulaire-devoir`, `choix-niveaux`, `choix-competences`, `liste-devoirs`, `choix-reinit` : identiques entre tâches.
4. **Review Focus** : 1 → tâche 1 ; 2 → tâche 3 ; 3 → tâche 1 ; 4 → tâches 2 et 3 ; 5 → tâches 1 et 3.
