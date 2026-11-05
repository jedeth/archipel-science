# Reprise de session — exerciseur Algèbre

> Pour une session neuve, sans historique. Lire ce fichier en entier avant d'agir.
> Détail : `docs/documentation-plateforme.md` (journal), `docs/brief-exerciseur-algebre.md`
> (contrat pédagogique, qui tranche), `README.md` (mode d'emploi). À jour au 05/11/2026.

## Objectif

Un exerciseur de calcul algébrique gamifié (et, depuis novembre, des gestes de physique), écrit
par Claude Code pour les fils de Jérôme (professeur, « vibe-coder » : il apprend le code en le
lisant). Sur téléphone, en séries de 10, avec un dragon qui évolue. https://algebre.etabl-ia.fr.
Côme (2nde), Saül (4e) ; Lélio (CM2) plus tard. Principe absolu : **l'élève ne perd jamais
rien**, et chaque erreur est *nommée*, pas seulement comptée.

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

    npm test                                      # 391 tests (node --test)
    SESSION_SECRET=dev node serveur.js            # local, http://localhost:3000/connexion
    sudo docker compose up -d --build             # déployer (Docker derrière le Traefik en place)
    sudo docker compose ps                        # doit afficher « healthy »
    sudo docker compose exec algebre node outils/compte.js creer <id> <eleve|parent>
    sudo docker compose exec algebre node outils/compte.js mot-de-passe <id>
    sudo docker compose exec algebre node outils/compte.js lister
    sudo docker compose exec algebre node outils/compte.js totp jerome      # second facteur du parent
    sudo docker compose exec algebre node outils/compte.js appareils        # revoquer <id|tout>, code <eleve>

Secrets : `SESSION_SECRET` dans `/opt/algebre/.env` (mode 600, hors git) ; hachages bcrypt
des mots de passe et secret TOTP du parent dans `data/comptes.json`, appareils de confiance
et hachages des codes dans `data/appareils.json` (hors git). Mots de passe des enfants :
`/root/algebre-comptes-enfants.txt` (root seul). Aucun secret dans un fichier suivi ni un commit.

## Décisions à ne pas remettre en cause

- **Rien ne se perd** : niveaux jamais reverrouillés, dragon jamais en arrière, défi arrêté =
  partie jouée, réinitialisation qui garde nom, dragon, records, niveaux ouverts. Le cœur pédagogique.
- **Pas de chrono visible** en mode calme : le temps n'apparaît que sur la page parent et par le monstre du défi.
- **Pas de QCM simple** : trous, tuiles et chasse l'erreur font écrire ou construire ; la
  chasse fait *diagnostiquer*, et jamais de chasse sur une valeur calculée.
- **Zéro dépendance côté navigateur** : pas de CDN, pas de police distante, pas d'analytique,
  pas de télémétrie. **Aucune IA à l'exécution.** Les formules (exposant, fraction, racine) sont
  dessinées en CSS à la main, avec les trous dedans : suffisant jusqu'à la 2nde (décidé le
  05/11). Si l'appli va vers l'analyse (lycée), prévoir une vraie bibliothèque de formules
  à zones remplissables, étape à part.
- **Tout en entiers** dans les maths (la physique calcule en décimal, à part) ; `−` à l'affichage.
- **Mobile d'abord** : 390 px, marge 16 px, pas de défilement horizontal, clair et sombre.
- **Commentaires exhaustifs en français pour un débutant** : en-tête de fichier et de fonction
  (Reçoit / Renvoie), chaque ligne non évidente. Jérôme lit le code pour apprendre : une exigence.
- **Le serveur traite la progression comme opaque** : il ne lit que `modifieLe` (conflits).
- **Progression en `version: 2`** : les tranches ajoutent des champs, jamais de rupture.
- **Les devoirs remplacent le « défi du prof » hebdomadaire** du brief (§8), décidé en tranche 6.
- **Méthode de travail** : une tranche = brainstorming → 2-3 approches → conception
  section par section validée par Jérôme → conception courte commitée dans
  `docs/superpowers/specs/` → plan dans `docs/superpowers/plans/` → exécution en TDD →
  relecture par un relecteur neuf (modèle le plus capable) → correctifs, chaque
  « Important » reproduit par un test avant d'être corrigé, chaque « Minor » consigné →
  registre d'exécution archivé → fusion dans `main` et reconstruction du conteneur.
  Commits en français, `git commit -F` quand le message contient des accents graves.

## Pièges déjà rencontrés

- **`sudo node` ne trouve pas Node** : `/home/molina/.nvm/versions/node/v20.20.2/bin/node`.
  `sudo -n docker` marche sans mot de passe.
- **Un nouveau sous-domaine `etabl-ia.fr`** demande un enregistrement A explicite (le joker
  pointe ailleurs), sinon Let's Encrypt échoue.
- **Outil qui écrit dans `data/`** : `outils/compte.js` ignorait `DATA` et a écrit des comptes
  de test en production (13/10). Corrigé, testé. Vérifier ce point pour tout nouvel outil.
- **Vérification visuelle obligatoire avant d'annoncer un rendu** : serveur de test par
  `creerApplication` (port 3456, données jetables, comptes d'essai bcrypt coût 4), Playwright
  (`/home/molina/.npm/_npx/705bc6b22212b352/node_modules`, navigateurs `/home/molina/.cache/ms-playwright`),
  captures à 390 px clair et sombre, **chaque capture lue** ; `fuser -k 3456/tcp` pour arrêter.
- **`[hidden]` battu par un `display: flex`** → `[hidden] { display: none !important; }`.
- **Garde de page par comparaison de chemin brut** : `/parent%2Ehtml` servait la page parent
  à un élève (`express.static` décode). Résolu en sortant la page du dossier servi (`prive/`).
- **Échéance d'un minuteur rearmée à chaque bonne réponse** (défi) : échéance **absolue**.
- **Supprimer un compte ne coupe pas une session ouverte** (la garde lit le cookie, pas le
  compte) : renouveler `SESSION_SECRET` dans `.env` et recréer le conteneur.
- **Porte de `stockage.js` et migration partagent UN prédicat** (`aLaFormeDUneProgression`,
  `versionLisible` dans `migration.js`) : tout ce qui entre ressort en version 2.
- **Les tests ajoutent des gabarits factices à `GABARITS` après l'import** : `graphe.gabaritParId`
  cherche dans les listes vivantes, pas dans la copie `TOUS_GABARITS`. **Dans une zone flex, les
  espaces d'un texte nu disparaissent** (« y =√ ») : un opérateur se rend en `span.operateur`.
  **`natures.js` ne peut pas importer `adaptatif.js`** (cycle) : réglages de calcul dans `REGLAGES`.

## État actuel

**Marche, en production** : sept tranches — sept niveaux, onze compétences, trois modes de
saisie, engin adaptatif avec rappel espacé, dragon à six stades, mode défi, page parent (suivi,
devoirs, réinitialisation), registre de seize gestes et progression v2. Session d'une heure.

**En cours** : **chute libre, étape 2, première moitié (tranche 8) fusionnée dans `main`** le
05/11/2026 : l'atelier des gestes de physique — natures `isoler` et `calculer`, `formules.js`,
dix-sept gabarits pour `G_PROD_QUOT`, `G_CARRE`, `G_ISOLER_CARRE`, `choisirItemGeste`, onglet
Gestes et bandeau d'atelier ; 370 tests, relue (cinq Important corrigés), captures lues.
**Conteneur à reconstruire par Jérôme** (`sudo docker compose up -d --build`, puis vérifier
« healthy » et l'onglet Gestes). Puis **l'arrêt du brief** : Côme saisit `t = √(2z/g)` sur son
téléphone (atelier « isoler sous un carré », forme habillée après trois items nus).

**Cassé** : rien de connu. Une cinquantaine de points mineurs sont assumés et consignés dans
les registres (`docs/superpowers/plans/*-registre-execution.md`) : accessibilité, messages de
correction qui sautent une étape, `parent.js` sans `try/catch`. Rien qui gêne un enfant.

**Comptes** : `jerome` (parent), `come` et `saul` (élèves, créés le 05/11 avec des mots de
passe forts, dans `/root/algebre-comptes-enfants.txt`). `come` reprend son ancienne progression.
**Sécurité** : second facteur sur appareil inconnu
(code lu sur la page parent pour un enfant, TOTP pour le parent), appareils de confiance
révocables. Fusionnée dans `main` le 05/11. Mise en service : reconstruire, puis `compte.js totp
jerome` dans le NOUVEAU conteneur (l'ancien n'a pas la commande), se reconnecter, puis un code
par enfant depuis la page parent. Proposition 2 (limite d'essais, journal, en-têtes) attend.

## Prochaines étapes, par priorité

1. **Mettre la sécurité en service** (voir « Comptes ») et reconstruire le conteneur (tranche 8
   et correctifs attendent aussi) ; puis l'arrêt du brief : Côme saisit `t = √(2z/g)`.
2. **Module « chute libre »** — brief dans `/opt/dev-aide/docs/prompt_claude_code_chute_libre.md`.
   Relier modèles physiques et gestes mathématiques, avec routage vers l'atelier d'un
   geste puis retour au même exercice. Jérôme : « un sujet qui me tient à cœur, que j'ai
   pas envie de bâcler ». Étape 0 validée, étape 1 livrée (tranche 7), étape 2 à moitié
   (tranche 8 : trois gestes). Suite : **tranche 9** = `G_AFFINE` (tableaux, graphes SVG, pente
   et ordonnée dans deux trous) et `G_UNITES` (conversions, homogénéité, boutons d'unités),
   même méthode ; relire `docs/superpowers/specs/2026-11-05-tranche-8-*` avant. Puis étape 3
   (fiche, exercices E1-E4, entrée Physique, accueil à portes).
3. **Fractions pour Saül (4e)**, puis **CM2 pour Lélio** : une tranche chacun ; ordre avec le 2 non tranché.
4. Points mineurs des registres, un jour calme ou quand on touche au fichier concerné.

## Journal

- **09-13/10/2026** — Tranches 1 à 4 : moteur, gabarits, engin, trois modes, dragon, niveaux 5-6, bonus. En ligne.
- **13-15/10/2026** — Session d'une heure. Tranche 5 : mode défi, échéance absolue. Tranche 6 :
  page parent, devoirs, réinitialisation ; incident des comptes de test corrigé ; compte `come`
  supprimé, `SESSION_SECRET` renouvelé. Journal de bord, ce fichier de reprise et `CLAUDE.md`.
- **03/11/2026** — Dev-Aide : Kanban livré. Ici : étape 0 validée, tranche 7 fusionnée dans `main`.
- **05/11/2026** — Tranche 7 en production. Étape 2 conçue ; tranche 8 exécutée, relue, fusionnée
  (isoler/calculer, formules, dix-sept gabarits, atelier) ; radical dessiné en CSS. Comptes `come`
  et `saul`. Tranche sécurité (appareils de confiance, TOTP) conçue, validée, exécutée.
