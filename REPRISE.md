# Reprise de session — exerciseur Algèbre

> Pour une session neuve, sans historique. Lire ce fichier en entier avant d'agir.
> Détail : `docs/documentation-plateforme.md` (journal), `docs/brief-exerciseur-algebre.md`
> (contrat pédagogique, qui tranche), `README.md` (mode d'emploi). À jour au 09/11/2026.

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
  physique → fiche → ecran-physique → suivi, devoirs → interface, parent` (`trous` et `stockage`
  alimentent aussi `interface`). `client/donnees/gestes.js` : le registre des gestes, lu par
  `graphe.js` seul ; `client/donnees/chute_libre.js` : le modèle, lu par `physique.js` et `fiche.js`.
- `prive/parent.html` — page parent, **hors du dossier servi** : seul le rôle `parent` la reçoit.
- `serveur.js` — connexion, gardes (session, rôle), progression, devoirs, réinitialisation.
  Express 5 + cookie-session + bcryptjs. Il ne fait presque rien, c'est voulu.
- `outils/compte.js` — créer un compte, changer un mot de passe, lister. `outils/sauvegarde.sh`.
- `data/` — `comptes.json` (hors git), `progression/<compte>.json`, `devoirs/<compte>.json`.
- `test/` — un fichier par module. `docs/` — brief, conceptions, plans, registres d'exécution.
- Les seuils de l'engin sont tous dans `CONFIG`, en haut de `client/js/adaptatif.js`.

Commandes (depuis `/opt/algebre`) :

    npm test                                      # 468 tests (node --test)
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

**En cours** : **chute libre, étape 3** — tranche 10 (branche `tranche-10-fiche-exercices`) :
cinquième onglet « Physique », session de quatre exercices E1-E4 en étapes de lecture et de
geste, fiche du modèle (`chute_libre.js`, `physique.js`, `fiche.js`, `ecran-physique.js`),
`GH_VITESSE_T`. Exécutée en TDD, relue (quatre Important corrigés), captures lues, fusionnée ;
**en production depuis le 09/11** (conteneur reconstruit par Jérôme). Étape 2 (tranches 8 et 9) en production depuis le
08/11. L'arrêt de l'étape 2 (Côme saisit `t = √(2z/g)`) se fait en parallèle.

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

1. **Côme joue** : la saisie de `t = √(2z/g)`
   (arrêt de l'étape 2) et une session de physique ; son retour décide des retouches.
2. **Module « chute libre »** — brief dans `/opt/dev-aide/docs/prompt_claude_code_chute_libre.md`.
   Relier modèles physiques et gestes mathématiques, avec routage vers l'atelier d'un
   geste puis retour au même exercice. Jérôme : « un sujet qui me tient à cœur, que j'ai
   pas envie de bâcler ». Étapes 0 à 3 faites (tranches 7 à 10). Suite : **étape 4** = routage
   et retour (`routage.js`, `routage_en_cours`, reprise après fermeture, accueil « reprendre »,
   page parent minimale) ; arrêt : Côme fait un cycle échec → atelier → retour. Relire
   `docs/superpowers/specs/2026-11-08-tranche-10-*` avant : les exercices sont déjà rejouables.
3. **Saül mis de côté** (décision de Jérôme, 09/11) : tout le travail porte sur Côme. Fractions (4e) et CM2 pour Lélio attendent.
4. Points mineurs des registres, un jour calme ou quand on touche au fichier concerné.

## Journal

- **09-15/10/2026** — Tranches 1 à 6 : moteur, engin, trois modes, dragon, défi, page parent,
  devoirs ; session d'une heure ; incident des comptes de test corrigé, `SESSION_SECRET` renouvelé.
- **03-05/11/2026** — Étape 0 validée ; tranches 7, 8, 9 et sécurité (TOTP, appareils) fusionnées.
  Comptes `come` et `saul` ; radical dessiné en CSS.
- **08/11/2026** — Tranche 9 en production (conteneur reconstruit). PC de Côme appareil de confiance.
- **09/11/2026** — Tranche 10 conçue, validée (cinquième onglet ; calcul de t et v sous « isoler
  sous un carré »), exécutée, relue, fusionnée, en production : onglet Physique, E1-E4, fiche.
- **09/11/2026** — Aperçu du parent (« Voir l'écran de come », rien n'enregistré), sur demande de Jérôme, en production le jour même. Saül mis de côté.
