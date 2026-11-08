# Reprise de session — exerciseur Algèbre

> Pour une session neuve, sans historique. Lire ce fichier en entier avant d'agir.
> Détail : `docs/documentation-plateforme.md` (journal), `docs/brief-exerciseur-algebre.md`
> (contrat pédagogique, qui tranche), `README.md` (mode d'emploi). À jour au 08/11/2026.

## Objectif

Un exerciseur de calcul algébrique gamifié (et, depuis novembre, des gestes de physique), écrit
par Claude Code pour les fils de Jérôme (professeur, « vibe-coder » : il apprend le code en le
lisant). Sur téléphone, en séries de 10, avec un dragon qui évolue. https://algebre.etabl-ia.fr.
Côme (2nde), Saül (4e) ; Lélio (CM2) plus tard. Principe absolu : **l'élève ne perd jamais
rien**, et chaque erreur est *nommée*, pas seulement comptée.

## Architecture

- `client/` — tout le jeu, servi tel quel. `index.html`, `connexion.html`, `style.css`,
  et `js/` : un module par couche, dans cet ordre de dépendances —
  `hasard → moteur → gabarits → natures → formules → graphes → gabarits-physique → graphe →
  erreurs → distracteurs → tuiles, chasse → migration → adaptatif → creature → saisie → defi →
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

    npm test                                      # 424 tests (node --test)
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

**En cours** : **chute libre, étape 2 complète** — tranche 8 (en production) et **tranche 9**
(fusionnée) : les cinq gestes s'entraînent dans l'onglet
Gestes ; natures `isoler`, `calculer`, `affine`, `choisir` ; `formules.js`, `graphes.js` ;
trente et un gabarits ; relue, captures lues ; fusionnée le 05/11, **en production depuis le
08/11** (conteneur reconstruit par Jérôme). Reste **l'arrêt du brief** : Côme saisit
`t = √(2z/g)` sur son téléphone.

**Cassé** : rien de connu. Une cinquantaine de points mineurs sont assumés et consignés dans
les registres (`docs/superpowers/plans/*-registre-execution.md`) : accessibilité, messages de
correction qui sautent une étape, `parent.js` sans `try/catch`. Rien qui gêne un enfant.

**Comptes** : `jerome` (parent), `come` et `saul` (élèves, créés le 05/11 avec des mots de
passe forts, dans `/root/algebre-comptes-enfants.txt`). `come` reprend son ancienne progression.
**Sécurité** : second facteur sur appareil inconnu
(code lu sur la page parent pour un enfant, TOTP pour le parent), appareils de confiance
révocables. **En production depuis le 05/11** : TOTP de `jerome` activé, son ordinateur de
confiance ; reste un code par enfant depuis la page parent, à leur première connexion.
Proposition 2 (limite d'essais, journal, en-têtes) attend.

## Prochaines étapes, par priorité

1. **L'arrêt du brief** : Côme saisit `t = √(2z/g)` sur son téléphone (atelier « isoler sous un
   carré », forme habillée après trois items nus) ; son retour décide des retouches.
2. **Module « chute libre »** — brief dans `/opt/dev-aide/docs/prompt_claude_code_chute_libre.md`.
   Relier modèles physiques et gestes mathématiques, avec routage vers l'atelier d'un
   geste puis retour au même exercice. Jérôme : « un sujet qui me tient à cœur, que j'ai
   pas envie de bâcler ». Étapes 0, 1, 2 faites (tranches 7, 8, 9). Suite : **étape 3** =
   fiche du modèle (`fiche.js`), exercices E1-E4 en étapes lecture/geste (`physique.js`,
   nature `choisir` pour LOI, GRANDEUR, UNITE), entrée Physique et accueil à portes ; même
   méthode ; relire `docs/superpowers/specs/2026-11-05-tranche-9-*` avant.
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
  et `saul`. Sécurité (appareils de confiance, TOTP) en production. Tranche 9 (affine, unités,
  graphes) conçue, exécutée, relue, fusionnée.
- **08/11/2026** — Conteneur reconstruit : tranche 9 en production (vérifié : `graphes.js` présent, `healthy`). Côme et Saül n'ont pas encore joué depuis le 05/11.
