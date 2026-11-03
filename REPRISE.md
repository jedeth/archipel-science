# Reprise de session — exerciseur Algèbre

> Pour une session neuve, sans historique. Lire ce fichier en entier avant d'agir.
> Détail : `docs/documentation-plateforme.md` (journal), `docs/brief-exerciseur-algebre.md`
> (contrat pédagogique, qui tranche), `README.md` (mode d'emploi). À jour au 15/10/2026.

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
  `hasard → moteur → gabarits → natures → erreurs → distracteurs → tuiles, chasse →
  adaptatif → creature → saisie → defi → suivi, devoirs → interface, parent`
  (`trous` et `stockage` alimentent aussi `interface`).
- `prive/parent.html` — page parent, **hors du dossier servi** : seul le rôle `parent` la reçoit.
- `serveur.js` — connexion, gardes (session, rôle), progression, devoirs, réinitialisation.
  Express 5 + cookie-session + bcryptjs. Il ne fait presque rien, c'est voulu.
- `outils/compte.js` — créer un compte, changer un mot de passe, lister. `outils/sauvegarde.sh`.
- `data/` — `comptes.json` (hors git), `progression/<compte>.json`, `devoirs/<compte>.json`.
- `test/` — un fichier par module. `docs/` — brief, conceptions, plans, registres d'exécution.
- Les seuils de l'engin sont tous dans `CONFIG`, en haut de `client/js/adaptatif.js`.

Commandes (depuis `/opt/algebre`) :

    npm test                                      # 289 tests (node --test)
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
- **`stockage.js:39` exige `version === 1`** : passer la progression en version 2 sans
  toucher à `estProgression` la ferait lire comme vide. Piège majeur du futur module physique.

## État actuel

**Marche, en production** : six tranches livrées — sept niveaux (du niveau 1 au bonus
forme canonique), onze compétences, trois modes de saisie, engin adaptatif avec rappel
espacé, dragon à six stades, mode défi (un monstre qui avance, un record par niveau),
page parent (suivi par enfant, devoirs, réinitialisation). 289 tests verts.
Session d'une heure sans activité, glissante, avec retour automatique à la connexion.

**En cours** : rien ici. Aucune branche de travail ouverte, `main` à jour, conteneur sain.
Le chantier du moment est dans **Dev-Aide** : le « Kanban confortable », conception et
plan dans `/opt/dev-aide/docs/superpowers/` (spec et plan du 03/11/2026), exécution à venir.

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
   geste puis retour au même exercice. **Repris la semaine du 19 octobre 2026.** Jérôme :
   « un sujet qui me tient à cœur, que j'ai pas envie de bâcler » — réflexion globale,
   ne pas pousser à démarrer. Le brief impose une **étape 0** (inventaire + proposition
   dans `docs/etape0_inventaire.md`) suivie d'un **arrêt pour validation**.
3. **Fractions pour Saül (4e)**, puis **CM2 pour Lélio** : contenu nouveau dans
   l'architecture connue, une tranche chacun. L'ordre avec le point 2 n'est pas tranché.
4. Points mineurs des registres, un jour calme ou quand on touche au fichier concerné.

## Journal

- **09/10/2026** — Tranche 1 : moteur, gabarits niveaux 1-4, diagnostic, engin, saisie à
  trous, stockage, serveur, déploiement Docker derrière Traefik.
- **11/10/2026** — Tranche 2 : tuiles, chasse l'erreur, choix du mode, rappel espacé.
  Tranche 3 : le dragon, six stades, jamais en arrière. Mise en ligne (DNS puis certificat).
- **12-13/10/2026** — Tranche 4 : registre des natures, niveaux 5 et 6, bonus forme canonique.
- **13/10/2026** — Session ramenée à une heure d'inactivité, bouton « Se déconnecter ».
- **13/10/2026** — Tranche 5 : mode défi (monstre, record par niveau), échéance absolue.
- **13/10/2026** — Tranche 6 : page parent, suivi, devoirs, réinitialisation. Incident des
  comptes de test en production, nettoyé et cause corrigée.
- **13/10/2026** — Compte `come` supprimé, `SESSION_SECRET` renouvelé ; journal de bord écrit.
- **15/10/2026** — Ce fichier de reprise, et `CLAUDE.md` qui le charge.
- **03/11/2026** — Rien sur l'exerciseur. Côté Dev-Aide : conception et plan du Kanban
  confortable commités, après brainstorming validé ; exécution en TDD à suivre là-bas.
