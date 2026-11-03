# Tranche 7 — le graphe des gestes et la migration — plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal :** un registre des gestes où les compétences d'algèbre entrent sans
changer de code, un module qui le relie aux gabarits, et une progression en
version 2 que tout profil existant atteint sans rien perdre. L'algèbre à l'identique.

**Architecture :** `client/donnees/gestes.js` (données), `client/js/graphe.js`
(seule porte vers le registre), `client/js/migration.js` (pure, idempotente),
branchés dans `stockage.js`, `creature.js`, `suivi.js`, `adaptatif.js`,
`interface.js`, `parent.js`, `serveur.js`.

**Tech Stack :** JavaScript ES modules, Node 20 (`node --test`), aucune dépendance nouvelle.

**Spec :** `docs/superpowers/specs/2026-11-03-tranche-7-graphe-et-migration-design.md`

## Global Constraints

- **Aucun écran d'algèbre ne change**, à une phrase près : « Encore N
  compétences avant le stade suivant » grandit, parce que le dragon compte
  seize gestes (option A validée). Pas une consigne, pas un libellé, pas un
  tirage de plus. La vérification visuelle avant / après le prouve.
- **Aucune clé de progression n'est renommée ni retirée.** La migration ajoute.
- **Aucun test n'écrit dans `data/`.** Les fixtures sont des copies anonymisées
  dans `test/fixtures/`.
- **`graphe.js` est la seule porte vers `gestes.js`.**
- **`verifierRegistre()` est un test, pas une garde d'exécution.**
- **Commentaires exhaustifs en français pour un débutant** : en-tête de fichier,
  en-tête de fonction (Reçoit / Renvoie), chaque ligne non évidente.
- **`npm test` vert à la fin de chaque tâche**, un commit par tâche, en français.

## Review Focus

1. **Une tentative ancienne sans `date` ou sans `mode`** (fichier retouché) :
   la migration ajoute `forme` et ne touche à rien d'autre. → Tâche 2.
2. **Le stade mémorisé après passage à 16 gestes** : jamais plus bas. Sur le
   profil du parent (stade 3, 7 fenêtres), le calcul donne 2, le mémorisé reste
   3 ; sur celui de l'élève (stade 0, 2 fenêtres), rien ne bouge. → Tâche 2 et 3.
3. **`estProgression` et un fichier `version: 3`** (venu d'une version future) :
   refusé comme aujourd'hui pour toute version inconnue. → Tâche 3.
4. **Un conflit (409) qui rend une version 1** (le serveur vient de
   réinitialiser) : `interface.js` migre avant de reprendre. → Tâche 3.
5. **La réinitialisation « tout » garde-t-elle `physique` ?** Non : « tout »
   remet aussi la physique à zéro ; `routage_en_cours` repasse à `null`. Mais
   `nomApp`, `creature`, `defis`, `niveauxOuverts` restent (jamais de perte de
   ce qui a été gagné). → Tâche 4.
6. **`prerequisDe` sur un cycle** : s'arrête et le signale par `verifierRegistre`,
   ne boucle pas. → Tâche 1.

## Structure des fichiers

```
client/donnees/gestes.js            le registre                               (nouveau)
client/js/graphe.js                 lecture du registre, réunion des gabarits (nouveau)
client/js/migration.js              progression v1 → v2                       (nouveau)
client/js/adaptatif.js              creerProgression v2, forme dans la tentative
client/js/creature.js               catalogue = CODES_GESTES
client/js/suivi.js                  competencesDuGabarit via graphe
client/js/stockage.js               version 1 | 2, migration à la lecture
client/js/interface.js, parent.js   migration après conflit / lecture
serveur.js                          reinitialiser en v2, codes via graphe
test/graphe.test.js, migration.test.js, fixtures/*.json   (nouveaux)
test/creature.test.js, suivi.test.js, stockage.test.js, serveur.test.js   (adaptés)
README.md, docs/documentation-plateforme.md, docs/superpowers/plans/…-registre-execution.md
```

---

### Task 1 : le registre et le graphe

**Files:** Create `client/donnees/gestes.js`, `client/js/graphe.js`, `test/graphe.test.js`

- [ ] **Step 1 : le test.** Les cas de la conception (§ Les tests). Pour le
  cycle : `verifierRegistre({ A: { prerequis: ['B'] }, B: { prerequis: ['A'] } })`
  sur un registre passé en paramètre (la fonction accepte un registre
  facultatif, par défaut `GESTES`).
- [ ] **Step 2 : `gestes.js`** : les seize entrées, dans l'ordre niveaux puis
  physique, avec `gabarits_nus` d'algèbre recopiés depuis les gabarits (le test
  vérifie qu'ils coïncident : la donnée est écrite, pas dérivée, pour qu'un
  professeur la lise).
- [ ] **Step 3 : `graphe.js`**, les fonctions de la conception. `prerequisDe`
  en parcours avec un ensemble « déjà vus » (pas de boucle infinie).
- [ ] **Step 4 :** `npm test` vert. Commit : « feat(graphe): le registre des gestes et sa lecture ».

### Task 2 : la migration

**Files:** Create `client/js/migration.js`, `test/migration.test.js`, `test/fixtures/progression-v1-eleve.json`, `test/fixtures/progression-v1-parent.json`

- [ ] **Step 1 : les fixtures.** Copies de `data/progression/come.json` et
  `jerome.json` avec `nomApp` → `"Appli"` et `creature.nom` → `"Dragon"`.
  Rien d'autre ne change : ce sont les vraies structures.
- [ ] **Step 2 : le test.** Version 2 ; `forme: 'nue'` partout ; comparaison
  profonde : l'objet migré, débarrassé de `version`, `physique`,
  `routage_en_cours` et des `forme`, est égal à l'original ; idempotence
  (`JSON.stringify` égal après deux passages) ; vierge ; sans `creature` ni
  `defis` ; tentative sans `date` ; `mettreAJourStade(migre)` ne descend pas
  (stade de la fixture élève conservé).
- [ ] **Step 3 : `migration.js`.**
- [ ] **Step 4 :** `npm test` vert. Commit : « feat(migration): la progression passe en version 2 sans rien perdre ».

### Task 3 : brancher le client

**Files:** Modify `client/js/adaptatif.js`, `creature.js`, `suivi.js`, `stockage.js`, `interface.js`, `parent.js` ; `test/creature.test.js`, `suivi.test.js`, `stockage.test.js`, `adaptatif.test.js`

- [ ] **Step 1 : les tests d'abord.** `creature` : 16 ; `suivi` : total 16 ;
  `stockage` : une version 1 locale est rendue en version 2 par `charger`, une
  version 2 du serveur est acceptée, `importer` accepte `{"version": 2, …}` et
  refuse `{"version": 3}` ; `adaptatif` : une tentative enregistrée porte
  `forme: 'nue'`, et `'habillee'` si `item.habille`.
- [ ] **Step 2 : implémenter**, module par module, dans l'ordre du chemin de lecture.
- [ ] **Step 3 :** `npm test` vert. Commit : « feat(progression): version 2 branchée, catalogue de seize gestes ».

### Task 4 : le serveur

**Files:** Modify `serveur.js`, `test/serveur.test.js`

- [ ] **Step 1 : les tests.** Réinitialiser « tout » rend `version: 2`,
  `physique: {}`, `routage_en_cours: null`, garde nom, dragon, défis, niveaux ;
  réinitialiser `G_ISOLER_CARRE` (geste sans gabarit) → 200 sans rien casser ;
  réinitialiser `DIST` retire toujours les items de `N1_DIST_DEV` et `N1_SIGNE_DEV`.
- [ ] **Step 2 : implémenter.** Import de `CODES_GESTES` et `competencesDuGabarit` depuis `client/js/graphe.js`.
- [ ] **Step 3 :** `npm test` vert. Commit : « feat(serveur): la réinitialisation connaît la version 2 et les gestes ».

### Task 5 : l'algèbre à l'identique

**Files:** script de vérification dans le scratchpad (hors dépôt), captures lues

- [ ] **Step 1 : avant.** Sur `main` avant la tranche (`git stash` ou un
  worktree) : serveur sur le port 3456 avec un dossier de données jetable,
  compte d'essai dont la progression est la copie de `come.json`, captures
  Jouer et Carte à 390 px.
- [ ] **Step 2 : après.** Même chose sur la tranche. Comparer : mêmes textes de
  la Carte (compétences, états, stade du dragon, niveaux ouverts), même
  consigne et énoncé pour une même graine (le hasard du navigateur n'est pas
  injectable : on compare la structure, pas les coefficients). Aucune erreur
  de console. Le fichier réécrit est en version 2, avec `competences`,
  `historique`, `creature`, `defis` identiques à l'original.
- [ ] **Step 3 :** consigner dans le registre.

### Task 6 : documentation

- [ ] README (chemin de lecture, arborescence : `client/donnees/`), `documentation-plateforme.md` (tranche 7), registre d'exécution, `REPRISE.md`.
- [ ] Commit : « docs: tranche 7, le graphe des gestes et la migration ».

## Après le plan

Relecture par un relecteur neuf ; chaque « Important » reproduit par un test ;
fusion dans `main` ; `sudo docker compose up -d --build` ; vérifier que Jérôme
se connecte, joue un item, et que `data/progression/jerome.json` passe en
version 2 avec tout ce qu'il avait.
