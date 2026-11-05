# Reprise de session — exerciseur Algèbre

> Pour une session neuve, sans historique. Lire ce fichier en entier avant d'agir.
> Détail : `docs/documentation-plateforme.md` (journal), `docs/brief-exerciseur-algebre.md`
> (contrat pédagogique, qui tranche), `README.md` (mode d'emploi). À jour au 05/11/2026.

## Objectif

Un exerciseur de calcul algébrique gamifié, écrit par Claude Code pour les fils de
Jérôme (professeur, « vibe-coder » : il apprend le code en le lisant). Développer,
factoriser, résoudre — sur téléphone, en séries de 10 exercices, avec un dragon qui
évolue. En ligne sur https://algebre.etabl-ia.fr. Côme (2nde) l'utilise ; Saül (4e)
et Lélio (CM2) viendront plus tard. Principe absolu : **l'élève ne perd jamais rien**,
et chaque erreur est *nommée*, pas seulement comptée.

## Architecture

- `client/` — tout le jeu, servi tel quel. `index.html`, `connexion.html`, `style.css`,
  et `js/` : un module par couche, dans cet ordre de dépendances —
  `hasard → moteur → gabarits → natures → formules → gabarits-physique → graphe → erreurs →
  distracteurs → tuiles, chasse → migration → adaptatif → creature → saisie → defi →
  suivi, devoirs → interface, parent` (`trous` et `stockage` alimentent aussi `interface`).
  `client/donnees/gestes.js` : le registre des gestes, lu par `graphe.js` seul.
- `prive/parent.html` — page parent, **hors du dossier servi** : seul le rôle `parent` la reçoit.
- `serveur.js` — connexion, gardes (session, rôle), progression, devoirs, réinitialisation.
  Express 5 + cookie-session + bcryptjs. Il ne fait presque rien, c'est voulu.
- `outils/compte.js` — créer un compte, changer un mot de passe, lister. `outils/sauvegarde.sh`.
- `data/` — `comptes.json` (hors git), `progression/<compte>.json`, `devoirs/<compte>.json`.
- `test/` — un fichier par module. `docs/` — brief, conceptions, plans, registres d'exécution.
- Les seuils de l'engin sont tous dans `CONFIG`, en haut de `client/js/adaptatif.js`.

Commandes (depuis `/opt/algebre`) :

    npm test                                      # 364 tests (node --test)
    SESSION_SECRET=dev node serveur.js            # local, http://localhost:3000/connexion
    sudo docker compose up -d --build             # déployer (Docker derrière le Traefik en place)
    sudo docker compose ps                        # doit afficher « healthy »
    sudo docker compose exec algebre node outils/compte.js creer <id> <eleve|parent>
    sudo docker compose exec algebre node outils/compte.js mot-de-passe <id>
    sudo docker compose exec algebre node outils/compte.js lister

Secrets : `SESSION_SECRET` dans `/opt/algebre/.env` (mode 600, hors git) ; les mots de
passe n'existent que sous forme de hachages bcrypt dans `data/comptes.json` (hors git).
Aucun secret n'est à écrire dans un fichier suivi, ni dans un message de commit.

## Décisions à ne pas remettre en cause

- **Rien ne se perd** : niveaux jamais reverrouillés, dragon jamais en arrière, défi
  arrêté = partie jouée, réinitialisation qui garde nom d'appli, dragon, records et
  niveaux ouverts. C'est le cœur pédagogique, pas un détail d'implémentation.
- **Pas de chrono visible** en mode calme. Le temps n'apparaît que sur la page parent
  et, indirectement, par la position du monstre dans le défi.
- **Pas de QCM simple** : les trois modes de saisie (trous, tuiles, chasse l'erreur)
  font tous écrire ou construire. La chasse fait *diagnostiquer*, elle n'est pas un QCM.
- **Zéro dépendance côté navigateur** : pas de CDN, pas de police distante, pas
  d'analytique, pas de télémétrie. **Aucune IA à l'exécution.**
- **Tout en entiers** dans les maths ; moins typographique `−` à l'affichage.
- **Mobile d'abord** : vérifié à 390 px, marge 16 px, aucun défilement horizontal,
  thèmes clair et sombre, `inputmode="numeric"`.
- **Commentaires exhaustifs en français pour un débutant** : en-tête de fichier,
  en-tête de fonction (Reçoit / Renvoie), commentaire sur chaque ligne non évidente.
  Jérôme lit le code pour apprendre : c'est une exigence, pas une politesse.
- **Le serveur traite la progression comme opaque** : il ne regarde que `modifieLe`
  pour détecter les conflits entre appareils. Ne pas lui faire valider la structure.
- **Progression en `version: 1`** : les tranches ajoutent des champs, jamais de rupture.
- **Les devoirs remplacent le « défi du prof » hebdomadaire** du brief (§8) : décidé
  avec Jérôme en tranche 6, donc rien à faire de ce côté.
- **Méthode de travail** : une tranche = brainstorming → 2-3 approches → conception
  section par section validée par Jérôme → conception courte commitée dans
  `docs/superpowers/specs/` → plan dans `docs/superpowers/plans/` → exécution en TDD →
  relecture par un relecteur neuf (modèle le plus capable) → correctifs, chaque
  « Important » reproduit par un test avant d'être corrigé, chaque « Minor » consigné →
  registre d'exécution archivé → fusion dans `main` et reconstruction du conteneur.
  Commits en français, `git commit -F` quand le message contient des accents graves.

## Pièges déjà rencontrés

- **`sudo node` ne trouve pas Node** : utiliser le chemin nvm complet
  `/home/molina/.nvm/versions/node/v20.20.2/bin/node`. `sudo -n docker` marche sans mot de passe.
- **Un nouveau sous-domaine `etabl-ia.fr`** ne tombe pas sur ce serveur tout seul : le
  joker pointe ailleurs, il faut un enregistrement A explicite, sinon Let's Encrypt échoue.
- **Outil qui écrit dans `data/`** : `outils/compte.js` ignorait la variable `DATA` et a
  écrit des comptes de test en production (incident du 13/10, nettoyé en minutes).
  Corrigé par `cheminComptes(env)`, testé. Vérifier ce point pour tout nouvel outil.
- **Vérification visuelle obligatoire avant d'annoncer un rendu** : deux correctifs CSS
  à l'aveugle ont coûté un aller-retour. Rituel : serveur de test sur un autre port et
  un autre dossier (`DATA=$PWD/algebre-data node lancer.mjs`, port 3456), script
  Playwright, captures à 390 px en thèmes clair et sombre, **chaque capture lue** ;
  `fuser -k 3456/tcp` pour arrêter (jamais `pkill -f`).
- **`[hidden]` battu par un `display: flex`** plus spécifique → règle globale
  `[hidden] { display: none !important; }` dans `style.css`.
- **Garde de page par comparaison de chemin brut** : `/parent%2Ehtml` servait la page
  parent à un élève, car `express.static` décode. Résolu en sortant la page du dossier
  servi (`prive/`), pas en rafistolant la comparaison.
- **Échéance d'un minuteur rearmée à chaque bonne réponse** : dans le défi, un élève
  rapide empêchait le monstre d'arriver. Résolu par une échéance **absolue**.
- **Supprimer un compte ne coupe pas une session ouverte** : la garde vérifie que le
  cookie porte un identifiant, pas que le compte existe encore (`serveur.js:166`).
  Pour couper : renouveler `SESSION_SECRET` dans `.env` et recréer le conteneur.
- **Porte de `stockage.js` et migration partagent UN prédicat** (`aLaFormeDUneProgression`,
  `versionLisible` dans `migration.js`) : tout ce qui entre ressort en version 2.
- **Les tests ajoutent des gabarits factices à `GABARITS` après l'import** : `graphe.gabaritParId`
  cherche dans les listes vivantes, pas dans la copie `TOUS_GABARITS`.
- **Dans une zone `display: flex`, les espaces d'un texte nu disparaissent** (« y =√ ») :
  un opérateur se rend dans un `span.operateur`, jamais en texte.
- **`natures.js` ne peut pas importer `adaptatif.js`** (cycle par `chasse`) : les réglages de
  calcul de la physique sont dans `REGLAGES` (`gabarits-physique.js`) et l'item porte sa tolérance.
- **Captures Playwright** : `PLAYWRIGHT_DIR=/home/molina/.npm/_npx/705bc6b22212b352/node_modules`,
  navigateurs dans `/home/molina/.cache/ms-playwright` ; compte d'essai écrit à la main dans un
  `comptes.json` jetable (bcrypt coût 4), serveur par `creerApplication` sur le port 3456.

## État actuel

**Marche, en production** : six tranches livrées — sept niveaux (du niveau 1 au bonus
forme canonique), onze compétences, trois modes de saisie, engin adaptatif avec rappel
espacé, dragon à six stades, mode défi (un monstre qui avance, un record par niveau),
page parent (suivi par enfant, devoirs, réinitialisation). 289 tests verts.
Session d'une heure sans activité, glissante, avec retour automatique à la connexion.

**En cours** : **chute libre, étape 2, première moitié (tranche 8)** : l'atelier des gestes de
physique — natures `isoler` et `calculer`, `formules.js`, seize gabarits pour `G_PROD_QUOT`,
`G_CARRE`, `G_ISOLER_CARRE`, `choisirItemGeste`, onglet Gestes et bandeau d'atelier. Conception
et plan dans `docs/superpowers/` (`2026-11-05-tranche-8-*`). Captures lues en clair et sombre.
Tranche 7 (registre, migration v2) en production depuis le 05/11, `jerome.json` migré, copie
`.avant-tranche-7` à côté. **Arrêt du brief à faire** : Côme saisit `t = √(2z/g)` sur son téléphone.

**Cassé** : rien de connu. Environ cinquante points mineurs sont assumés et consignés
dans les registres (`docs/superpowers/plans/*-registre-execution.md`) : accessibilité
(libellés de dialogues, focus), quelques messages de correction qui sautent une étape,
`parent.js` sans `try/catch`, validation incomplète d'une date de devoir. Rien qui gêne
un enfant qui travaille.

**Comptes** : `jerome` (parent) seul, mot de passe fort. `come` a été supprimé le 13/10
(mot de passe faible sur un serveur exposé) ; ses `data/progression/come.json` et
`data/devoirs/come.json` subsistent et seraient repris si le compte était recréé. Tant
qu'on développe sur un serveur public : un seul compte, mot de passe fort.

## Prochaines étapes, par priorité

1. **Recréer le compte de Côme** avec un mot de passe fort, quand Jérôme le décide —
   à lancer par lui dans son terminal : un mot de passe ne passe pas par une conversation.
2. **Module « chute libre »** — brief dans `/opt/dev-aide/docs/prompt_claude_code_chute_libre.md`.
   Relier modèles physiques et gestes mathématiques, avec routage vers l'atelier d'un
   geste puis retour au même exercice. Jérôme : « un sujet qui me tient à cœur, que j'ai
   pas envie de bâcler ». Étape 0 validée, étape 1 livrée (tranche 7), étape 2 à moitié
   (tranche 8 : trois gestes). Suite : **tranche 9** = `G_AFFINE` (tableaux, graphes SVG, pente
   et ordonnée dans deux trous) et `G_UNITES` (conversions, homogénéité, boutons d'unités),
   même méthode ; relire `docs/superpowers/specs/2026-11-05-tranche-8-*` avant. Puis étape 3
   (fiche, exercices E1-E4, entrée Physique, accueil à portes).
3. **Fractions pour Saül (4e)**, puis **CM2 pour Lélio** : contenu nouveau dans
   l'architecture connue, une tranche chacun. L'ordre avec le point 2 n'est pas tranché.
4. Points mineurs des registres, un jour calme ou quand on touche au fichier concerné.

## Journal

- **09-13/10/2026** — Tranches 1 à 4 : moteur, gabarits, diagnostic, engin, trous, stockage,
  serveur, Docker ; tuiles, chasse, rappel espacé ; le dragon ; niveaux 5-6, bonus. Mise en ligne.
- **13-15/10/2026** — Session d'une heure. Tranche 5 : mode défi, échéance absolue. Tranche 6 :
  page parent, devoirs, réinitialisation ; incident des comptes de test corrigé ; compte `come`
  supprimé, `SESSION_SECRET` renouvelé. Journal de bord, ce fichier de reprise et `CLAUDE.md`.
- **03/11/2026** — Dev-Aide : Kanban livré. Ici : étape 0 validée, tranche 7 fusionnée dans `main`.
- **05/11/2026** — Tranche 7 en production, migration v2 vérifiée sur le profil réel. Conception
  de l'étape 2 validée (deux tranches, formes nues numériques, onglet Gestes, nu d'abord) ;
  tranche 8 exécutée : natures isoler/calculer, formules, seize gabarits, atelier, onglet Gestes.
