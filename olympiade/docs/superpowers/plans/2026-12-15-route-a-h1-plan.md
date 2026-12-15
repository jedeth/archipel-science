# Route A, tranche H1 — la copie pour jouer sans réseau : plan d'exécution

Conception : `../specs/2026-12-15-route-a-jeu-hors-ligne-design.md` (D2 à D6 validées le 15/12/2026,
D1 révisée par Jérôme et la conception révisée validée le même jour : « je valide … lance H1 »).
Branche `hors-ligne-h1`, au-dessus d'`apres-le-15-12` (le journal du 15/12 part avec cette tranche),
dossier de travail `/home/molina/archipel-suite`. Chaque tâche en TDD : l'essai d'abord, vu en échec,
puis le code ; des mutants faits à la main sur les règles qui comptent ; un relecteur neuf à la fin.
Essais : `npx vitest run` dans `jeu-physique/`, `npm test` dans `olympiade/`, `npm test` à la racine.

**H1 contient** (conception § 9) : la liste (jeu et exercices), le service worker, la portée (l'en-tête
du serveur), la copie d'un bloc vérifiée, l'état affiché, la version, le bouton d'arrêt, sur les
appareils rattachés. **Pas dans H1** : le manifeste, l'icône, « Installer », le stockage persistant
(H2) ; « Ma séance » sans réseau, la page des exercices retouchée, « Me connecter », les sorties, le
dépôt relancé à `online`, la nouvelle version annoncée (H3).

## Tâche 1 — La liste (`jeu-physique/src/hors-ligne/liste.js`)

- `dresserLaListe({ jeu, appli, commun })` : chaque partie est une liste de `{ chemin, empreinte }`
  (chemin relatif à son dossier) ; rend la liste des adresses à garder, triée, chacune avec son
  empreinte :
  - le jeu : `/jeu-physique/<chemin>`, sauf `sw.js` ;
  - l'appli : `index.html` → `/exercices` ; `style.css` → `/style.css` ; `js/*.js` → `/js/…`, sauf
    `parent.js` (la page du parent) ; `donnees/*.js` → `/donnees/…` ; jamais `connexion.html` ;
  - `commun/*.js` → `/commun/…`, sauf les essais (`*.test.js`), comme le serveur.
- `empreinteDeLaVersion(liste)` : une empreinte de toute la liste (le nom de la copie).
- Essais (`liste.test.js`) : ce qui entre et ce qui n'entre pas ; aucune adresse de l'API, de la
  connexion, du parent ni de l'aperçu ; l'ordre ne dépend pas de l'ordre reçu ; l'empreinte change
  quand un seul fichier change ; **la fermeture** : sur les vrais fichiers de `olympiade/client` et
  `commun/`, chaque `import` d'un module de la liste mène à un module de la liste.

## Tâche 2 — Les règles (`jeu-physique/src/hors-ligne/regles.js`, sans aucun `import`)

Ce fichier est recopié tel quel dans le service worker (tâche 3), d'où l'interdiction d'importer.
- `quoiFaire({ methode, mode, chemin, recherche }, chemins)` → une seule de ces réponses :
  - `{ sorte: "fichier" }` : un fichier de la liste, demandé sans question (`?…`) ;
  - `{ sorte: "page", cle, repli }` : une navigation vers le jeu (`/jeu-physique/`), les exercices
    (`/exercices`) ou l'accueil (`/`) ; `cle` est la page gardée à comparer et à servir sans
    réseau, `repli` une adresse où renvoyer sans réseau (l'accueil, le jeu sans retour) ;
  - `{ sorte: "tete-du-jeu" }` : le `HEAD /jeu-physique/` de la page des exercices ;
  - `{ sorte: "passer" }` : tout le reste (l'API, la connexion, le parent, l'aperçu, ce qui n'est
    pas dans la liste) : le service worker n'intervient pas.
- `raisonDeLEchec(erreur)` → `"stockage" | "session" | "empreinte" | "reseau"`.
- `etatDeLaCopie({ prise, active, installation, echec })` et `phraseDeLaCopie(etat)` : les phrases du
  § 5.6 (préparation N %, prêt, échec selon la raison ; rien sur un appareil non rattaché).
- `ligneDeLaVersion({ date, commit })` → « Version du jeu : 15/12, 54552c7 ».
- Essais (`regles.test.js`) : chaque ligne du tableau du § 5.3, et surtout la règle de sécurité :
  `/api/…`, `/connexion`, `/parent`, `/apercu/…` passent, quel que soit le mode ; les phrases.

## Tâche 3 — Le service worker (`jeu-physique/hors-ligne/sw.js`) et son assemblage

- `outils/hors-ligne/fabriquer.mjs` : lit `dist/`, `../olympiade/client`, `../commun` ; empreintes
  SHA-256 (16 caractères) ; écrit `dist/sw.js` = la liste et la version, puis `regles.js` sans ses
  `export`, puis `hors-ligne/sw.js`. Avec `--arret`, écrit à la place `hors-ligne/sw-arret.js`.
- `sw.js` :
  - **install** : une copie neuve `archipel-copie-<version>` ; chaque fichier est repris d'une copie
    existante si son empreinte est la même (en-tête `X-Archipel-Empreinte` gardé avec lui), sinon
    téléchargé (`redirect: "manual"`, `cache: "no-cache"`), puis **vérifié** (SHA-256) ; six à la
    fois ; l'avancement annoncé sur un `BroadcastChannel` ; un échec annoncé avec sa raison, et la
    copie abandonnée (les fichiers déjà vérifiés resteront pour la visite suivante) ;
  - **activate** : efface les autres copies `archipel-copie-*`, prend la main sur les pages ouvertes ;
  - **fetch** : selon `quoiFaire`. Un fichier : la copie, et le réseau s'il y manque. Une page : le
    réseau d'abord (4 s) ; une redirection ou une erreur du serveur repart telle quelle ; une page
    reçue **différente de celle de la copie** (une nouvelle version en ligne, pas encore installée)
    est remplacée par celle de la copie, pour que la page et ses fichiers soient d'une même version
    (D4 : la nouvelle version s'ouvre au lancement suivant) ; sans réseau, la page gardée, ou le
    renvoi prévu. `HEAD /jeu-physique/` sans réseau : « oui ».
- `sw-arret.js` : prend la main tout de suite, efface les copies, se désinscrit. Il ne recharge pas
  les pages (elles le réinscriraient à chaque chargement, sans fin) : la page suivante vient du réseau.
- Essais (`sw.test.js`) : le `sw.js` assemblé, exécuté dans un contexte isolé (`node:vm`) avec de
  faux `caches`, `fetch`, `BroadcastChannel` : l'installation complète, l'abandon sur une empreinte
  fausse ou une redirection, la reprise des fichiers inchangés, l'effacement des anciennes copies,
  chaque sorte de requête ; le `sw-arret.js` ; `fabriquer.mjs` sur un faux `dist/`.

## Tâche 4 — Le serveur (`olympiade/serveur.js`)

- `Service-Worker-Allowed: /` sur `/jeu-physique/sw.js` seulement, toujours derrière la garde.
- Essais (`olympiade/test/hors-ligne.test.js`) : l'en-tête sur `sw.js` connecté ; aucun autre fichier
  du jeu ne l'a ; sans session, `sw.js` mène à la connexion comme le reste.

## Tâche 5 — La page (`src/hors-ligne/hors-ligne.svelte.js`, `Accueil.svelte`, `App.svelte`)

- `doitGarder({ retour, joueur, developpement, possible })` (pure, dans `regles.js`) : une adresse de
  retour, un appareil rattaché, pas en développement, un navigateur qui sait le faire.
- La partie vivante : inscrit `./sw.js` avec la portée `/` quand il faut garder ; sinon désinscrit
  le service worker du site et efface les copies (« Ce n'est pas mon appareil ») ; suit l'état
  (l'inscription, le canal) ; `App.svelte` l'accorde à `depot.vue.joueur`.
- `Accueil.svelte` : la phrase de la copie sous celle du dépôt ; la ligne de la version, toujours.
- La version : `__VERSION_DU_JEU__` (date et commit du dernier commit), posée par `vite.config.js`.
- Essais : `doitGarder` dans `regles.test.js` ; la partie vivante au banc (tâche 7).

## Tâche 6 — Le build

- `npm run build` devient `vite build && node outils/hors-ligne/fabriquer.mjs` ;
  `npm run hors-ligne:arret` écrit le `sw.js` d'arrêt dans `dist/`. `npm run android` ne change pas :
  l'APK n'a pas de `sw.js`.

## Tâche 7 — Le banc (`jeu-physique/essais/hors_ligne.py`)

Un vrai serveur de l'appli sur des données jetables (un élève d'essai), le jeu compilé, Chromium :
1. connexion, rattachement, « Prêt à jouer sans réseau » ;
2. le serveur arrêté (pas de réseau), rechargement : le jeu s'ouvre, « ← Exercices » ouvre la page des
   exercices, une étape des parenthèses s'ouvre ;
4. une étape jouée sans réseau ; le serveur relancé, session ouverte : les faits dans
   `journal/<élève>.jsonl` ;
6. une nouvelle version compilée : en ligne, la page reste celle de la copie ; après fermeture de
   tous les onglets, la nouvelle s'ouvre ;
7. le `sw.js` d'arrêt : copies effacées, service worker désinscrit.
Plus : « Ce n'est pas mon appareil » efface la copie ; un appareil non rattaché n'a rien.

## Tâche 8 — Relecture, documents

Un relecteur neuf ; la conception alignée sur ce qui a été appris ; le registre d'exécution ; le
journal et son index ; l'état de la plateforme ; `jeu-physique/LISEZ-MOI` ou équivalent pour
`hors-ligne:arret`.
