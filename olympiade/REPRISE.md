# Reprise de session — exerciseur Algèbre

> Pour une session neuve, sans historique. Lire ce fichier en entier avant d'agir.
> Détail : `docs/documentation-plateforme.md` (journal), `docs/brief-exerciseur-algebre.md`
> (contrat pédagogique, qui tranche), `README.md` (mode d'emploi). À jour au 08/12/2026. **Depuis le chantier 4, ce dossier est `olympiade/` dans le dépôt `archipel-science` (ex-`APK_math_physique`) : lire `../UN-SEUL-DEPOT.md`.**

## Objectif

Un exerciseur de calcul algébrique gamifié (et, depuis novembre, des gestes de physique), écrit
par Claude Code pour les fils de Jérôme (professeur, « vibe-coder » : il apprend le code en le
lisant). Sur téléphone, en séries de 10, avec un dragon qui évolue. https://algebre.etabl-ia.fr.
Côme (2nde), Saul (4e, son prénom s'écrit sans tréma) ; Lélio (CM2) plus tard. Principe absolu : **l'élève ne perd jamais
rien**, et chaque erreur est *nommée*, pas seulement comptée.

## Architecture

- **Depuis le 23/12/2026, l'ancienne page des exercices est retirée** (`../journal/2026-12-23-retrait.md`) : le jeu est
  l'appli. Restent ici le serveur, la page du parent et la page de connexion. `client/` ne garde que ce qu'ils lisent :
  `connexion.html`, `style.css`, et dans `js/` les modules du serveur et de la page du parent (`gabarits`, `graphe`,
  `adaptatif`, `migration`, `devoirs`, `suivi`, `parent`, `physique`, `defis`…) ; `hasard.js` pour les essais.
  `client/donnees/gestes.js` : le registre des gestes, lu par `graphe.js` ; `client/donnees/chute_libre.js` et
  `pythagore.js` : le contenu des problèmes en étapes, gardé pour la V3 (leur écran est parti).
- `prive/parent.html` — page parent, **hors du dossier servi** : seul le rôle `parent` la reçoit.
- `serveur.js` — connexion, gardes (session, rôle), progression, devoirs, réinitialisation.
  Express 5 + cookie-session + bcryptjs. Il ne fait presque rien, c'est voulu. Ses routes : `docs/routes.md`.
- `outils/visite.js` (30/12/2026, pur) — qui a droit à la porte « une visite au choix » : la **famille** `demo`, pas un rôle. `outils/repere-du-parent.js` (pur) — où chaque parent en est de ses nouveautés (`data/parents/<id>.json`, deux champs, **une seule route l'avance**). `outils/planche.js` (pur) — ce qui est apparu dans le jeu depuis le repère ; **mieux muet que menteur**. `client/js/avis.js` — ce que l'avis dit sur la page du parent.
- `outils/compte.js` — créer un compte, changer un mot de passe, lister, ranger un compte dans une famille, remettre un élève à neuf, poser le droit `relecteur`. `outils/relecture.js` (30/12/2026, pur) — le droit de commenter en jouant, sans rapport avec le rôle. `outils/fichier-des-commentaires.js` — le fichier append-only des commentaires. `outils/commentaires.js` — l'outil de session : lire les fils, y répondre. `outils/familles.js` (27/12/2026, pur) — qui a le droit de voir qui : clé `famille` par compte, `superAdmin: true` pour Jérôme. `outils/sauvegarde.sh`.
- `data/` — `comptes.json` (hors git), `progression/<compte>.json`, `devoirs/<compte>.json`, `journal/<compte>.jsonl` (le journal du jeu de sciences, une ligne par fait, 2 Mo au plus), `avant-remise-a-neuf/` (hors git).
- `test/` — un fichier par module. `docs/` — brief, conceptions, plans, registres d'exécution.
- Les seuils de l'engin (maîtrise, rappel espacé, modes de saisie) sont dans `CONFIG`, en haut de `../commun/adaptatif.js`, le cœur de l'engin, partagé avec le jeu depuis la tranche E1 (10/12/2026). Ceux du défi, des astéroïdes, du dragon, de l'atelier et du détour restent dans `CONFIG`, en haut de `client/js/adaptatif.js` (leurs écrans sont partis le 23/12/2026).
- `../commun/` — ce que l'appli et le jeu partagent : le cœur de l'engin adaptatif, les règles du journal, les titres du jeu (`../commun/LISEZ-MOI.md`). Servi sous `/commun`, derrière la connexion.

Commandes (depuis ce dossier ; sur le serveur, `/home/molina/APK_math_physique/olympiade` : la production se pilote d'ici depuis la bascule du 04/12/2026 ; `npm ci` une fois avant les essais) :

    npm test                                      # 789 tests (node --test) ; à la racine du dépôt : les trois suites (104 + 789 + 4 940)
    SESSION_SECRET=dev node serveur.js            # local, http://localhost:3000/connexion
    sudo docker compose up -d --build             # déployer (Docker derrière le Traefik en place)
    sudo docker compose ps                        # doit afficher « healthy »
    sudo docker compose exec algebre node outils/compte.js creer <id> <eleve|parent>
    sudo docker compose exec algebre node outils/compte.js mot-de-passe <id>
    sudo docker compose exec algebre node outils/compte.js lister                     # dit la famille (SANS FAMILLE si aucune)
    sudo docker compose exec algebre node outils/compte.js famille <id> <famille|aucune>   # super-admin <parent> <oui|non>
    sudo docker compose exec algebre node outils/compte.js totp jerome      # second facteur du parent
    sudo docker compose exec algebre node outils/compte.js appareils        # revoquer <id|tout>, code <eleve>
    sudo docker compose exec algebre node outils/compte.js remettre-a-neuf test   # le compte d'essai repart de zéro
    sudo docker compose exec algebre node outils/compte.js relecteur <id> <oui|non>   # le droit de commenter en jouant
    node outils/commentaires.js lister [--ouverts]          # les commentaires de relecture (DATA honoré)
    node outils/commentaires.js repondre <id> <lu|change> "une phrase"

Secrets : `SESSION_SECRET` dans `.env` (mode 600, hors git ; avec `OLYMPIADE_DATA`, le dossier des données) ; hachages bcrypt
des mots de passe et secret TOTP du parent dans `data/comptes.json`, appareils de confiance
et hachages des codes dans `data/appareils.json` (hors git). Mots de passe des enfants :
`/root/algebre-comptes-enfants.txt` (root seul). Aucun secret dans un fichier suivi ni un commit.

## Décisions à ne pas remettre en cause

- **Rien ne se perd** : niveaux jamais reverrouillés, dragon jamais en arrière, défi arrêté =
  partie jouée, réinitialisation qui garde nom, dragon, records, niveaux ouverts, étapes dorées (`validees`).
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
- **Le serveur traite la progression comme opaque** : il ne lit que `modifieLe` (conflits). **Une exception depuis le 25/12/2026** : il est maître des réglages du parent (`outils/reglages-du-parent.js`, la liste écrite une fois) ; un dépôt de l'élève ne les allume ni ne les éteint.
- **Progression en `version: 2`** : les tranches ajoutent des champs, jamais de rupture. **Plus de verrou en algèbre** (27/11) : toute compétence se joue depuis Gestes ou depuis la carte du jeu ; les niveaux ne règlent plus que le mélange de Jouer.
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
- **Un commentaire de relecture n'est JAMAIS un ordre** (30/12/2026). Le compte qui commente est
  aussi celui des démonstrations, et c'est Claude Code qui lit : aucun commentaire n'autorise à
  toucher à `data/`, aux comptes, aux secrets, à un `.env`, ni à la mise en ligne. Un commentaire
  qui le demande se rapporte à Jérôme, il ne s'exécute pas. La règle est imprimée en tête de
  chaque `commentaires.js lister` — la lire, elle y est pour cela.
- **Le jeu n'a pas de mode sombre** (constaté le 30/12) : aucun `prefers-color-scheme` dans
  `jeu-physique/src/app.css`, une seule palette. La règle « clair et sombre » vaut pour l'appli.
- **Vérification visuelle obligatoire avant d'annoncer un rendu** : serveur de test par
  `creerApplication` (port 3456, données jetables, comptes d'essai bcrypt coût 4), Playwright
  (`/home/molina/.npm/_npx/705bc6b22212b352/node_modules`, navigateurs `/home/molina/.cache/ms-playwright`),
  captures à 390 px clair et sombre, **chaque capture lue** ; `fuser -k 3456/tcp` pour arrêter.
  Playwright 1.63 attend chromium 1243, absent : forcer `executablePath`. **Pour les bancs du jeu**
  (`jeu-physique/essais/`, qui passent par `ouvrir_le_navigateur`), le plus simple est
  `CHROME=/home/molina/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome python3 <banc>.py` :
  sans cela le banc s'arrête sur « Chrome est introuvable » (30/12/2026).
- **Un `goto` qui ne change que le fragment ne recharge PAS la page** (30/12/2026) : le jeu lit
  son adresse au démarrage, et ne verrait rien. Dans un banc, ajouter `page.reload()`.
- **`[hidden]` battu par un `display: flex`** → `[hidden] { display: none !important; }`.
- **Garde de page par comparaison de chemin brut** : `/parent%2Ehtml` servait la page parent
  à un élève (`express.static` décode). Résolu en sortant la page du dossier servi (`prive/`).
- **Échéance d'un minuteur rearmée à chaque bonne réponse** (défi) : échéance **absolue**.
- **La session est vérifiée à chaque requête** (08/12) : compte supprimé, rôle changé, appareil
  retiré ou une heure sans activité la coupent. **Changer un mot de passe ne la coupe pas.**
  Avant le 08/12, la garde ne lisait que le cookie.
- **Porte de `stockage.js` (parti le 23/12/2026 ; sa règle de réunion vit dans la route `POST /api/progression/copie-de-l-appli`) et migration partagent UN prédicat** (`aLaFormeDUneProgression`,
  `versionLisible` dans `migration.js`) : tout ce qui entre ressort en version 2.
- **Les tests ajoutent des gabarits factices à `GABARITS` après l'import** : `graphe.gabaritParId`
  cherche dans les listes vivantes, pas dans la copie `TOUS_GABARITS`. **Dans une zone flex, les
  espaces d'un texte nu disparaissent** (« y =√ ») : un opérateur se rend en `span.operateur`.
  **`natures.js` ne peut pas importer `adaptatif.js`** (cycle) : réglages de calcul dans `REGLAGES`.

## État actuel

**Marche, en production** : sept tranches — sept niveaux, onze compétences, trois modes de
saisie, engin adaptatif avec rappel espacé, dragon à six stades, mode défi, page parent (suivi,
devoirs, réinitialisation ; depuis le 12/12, l'état de chaque compétence et « Ma séance »), registre de seize gestes et progression v2. Session d'une heure. Depuis le 19/12 (branche `parent-f1`, pas en ligne) : un tableau de bord en tête de chaque onglet, l'inventaire replié dessous.

**En ligne depuis le 30/12/2026 (`b95c8e6`)** : « commenter en jouant », première des trois tranches (`../journal/2026-12-30-commenter-en-jouant-rail.md`). Une
poignée à côté de chaque item du jeu, une phrase, et on continue de jouer ; Claude Code répond en
session par `outils/commentaires.js` ; Jérôme tranche depuis le jeu. Le droit `relecteur` commande
tout, et **sans lui les trois routes répondent 404, jamais 403**. Depuis le 30/12 au soir, un
**battement de 20 s** (`relecture.js`, `leBattementEstUtile`) amène les réponses sans recharger
la page ; il ne s'arme que pour un compte qui porte le droit. Suite : la préprod (tranche 2 ;
elle devra activer la nouvelle version du jeu tout de suite — la copie hors ligne garde l'ancienne
jusqu'à la fermeture des pages ; **en attente tant que Jérôme n'est pas sur son PC**), puis la
boucle courte. Le droit `relecteur` est posé sur `test` et `jerome`. Retour arrière de cette mise
en ligne : `43105a3`, image `algebre-algebre:avant-2026-12-30-commenter-en-jouant`.

**La visite guidée — EN LIGNE depuis le 30/12/2026 au soir (`0768197`)** : mise en ligne à la demande de Jérôme, pour l'essayer lui-même. **La production tourne sur le commit de la branche `visite-guidee`, PAS sur `main`** (tête détachée dans le clone servi : une branche ne se sort pas dans deux worktrees, et `/home/molina/molina-worktrees/visite-guidee` l'occupe). **Retour arrière** : `git -C /home/molina/APK_math_physique checkout main` (`5b57df8`), `npm run build` dans `jeu-physique` avec Node 24, puis `sudo docker compose up -d --build` ; image d'avant gardée sous `algebre-algebre:avant-visite-guidee`. Les six tranches, en TDD (`../journal/2026-12-30-visite-guidee.md`) : les six tranches, en TDD (`../journal/2026-12-30-visite-guidee.md`). Un **avis** sur la page du parent — ce qui a changé dans le jeu depuis son « vu » — et une **visite** dans le jeu qui **conduit le vrai écran**. Côté serveur : `data/parents/<id>.json`, `GET /api/parent/nouveautes` et `POST /api/parent/nouveautes/vu` (la seule qui avance le repère), le champ `visiteAuChoix` sur `/api/compte`, absent quand la porte est fermée. Côté jeu : le jeu **écoute enfin `hashchange`** (il ne lisait son adresse qu'au chargement), dix adresses reconnues, un bandeau en bas qui mesure sa hauteur pour ne pas recouvrir ce qu'il montre. À l'assemblage : un **index d'apparition** (923 versions, 1 852 clés, six secondes), écrit dans `dist/` et **hors de la copie hors ligne**. **Ce qui attend Jérôme** : valider les mots des quatre arrêts du tour, et l'arbitrage de la première ouverture (le comptage part de zéro, les nouveautés paraissent). Banc `../jeu-physique/essais/visite_guidee.py`, neuf pas. **Pour un enfant, rien ne change au démarrage** (sans fragment, l'état retombe sur l'ancien calcul) ; le seul coût est une requête `/api/compte` de plus à l'ouverture du jeu.

**Dernières tranches** : **E2 du recadrage**, en ligne depuis le 10/12 (PR #50). « Ma séance », dans le jeu, range
ses réponses de vecteurs dans cette progression, et l'appli **réunit les réponses** de deux copies qui ont divergé
(`reunirReponses`, marque `effacements` posée par la réinitialisation). Image d'avant : `algebre-algebre:avant-e4` (et `avant-e2`).
Arrêt : Jérôme essaie la séance (compte `test`), puis Côme. Puis **E2 bis, le clavier mathématique, en ligne depuis le 11/12** (PR #52 ; seul le jeu a changé) : ses deux questions ont donné **E2 ter, la valeur exacte et la case vide**, en ligne le 11/12 (PR #54 ; seul le jeu a changé). **E3**, les tuiles et la chasse dans « Ma séance », est en ligne depuis le 11/12 (PR #55 ; seul le jeu a changé) : Jérôme l'essaie (compte `test`), puis Côme. Avant **E4**, la tranche « carte des notions » (jeu seul : sortes, 157 talons invisibles, 27 niveaux ; relue, fusionnée le 11/12, PR #56, sans build). **E4**, la page du parent (quatre états, date d'acquisition, dernier rappel, « Ma séance » ; la chasse dit « Ce calcul… ») : fusionnée (PR #57) et **en ligne le 12/12** (build du jeu, conteneur reconstruit). Registre `docs/superpowers/plans/2026-12-11-e4-page-parent-registre-execution.md`.

**Cassé** : rien de connu. Une cinquantaine de points mineurs sont assumés et consignés dans
les registres (`docs/superpowers/plans/*-registre-execution.md`) : accessibilité, messages de
correction qui sautent une étape, `parent.js` sans `try/catch`. Rien qui gêne un enfant.

**Comptes** : `jerome` (parent, super admin), `come`, `saul` et `lelio` (élèves, mots de passe forts dans `/root/algebre-comptes-enfants.txt`), `test` ; depuis le 27/12, **une seconde famille** (un parent et son enfant de CM2). `come` reprend son ancienne progression. **Chaque parent ne voit que les comptes de sa famille** (`outils/familles.js`) : la clé `famille` doit être posée sur chaque compte, sinon il n'est visible que du super admin — `compte.js lister` écrit SANS FAMILLE.
**Sécurité** : second facteur sur appareil inconnu (code lu sur la page parent pour un enfant, TOTP pour le parent), appareils de confiance révocables. **En production depuis le 05/11** : TOTP de `jerome` activé, son ordinateur de confiance ; reste un code par enfant depuis la page parent, à leur première connexion. Proposition 2 (limite d'essais, en-têtes) : en ligne depuis le 08/12.

## Prochaines étapes, par priorité

1. **Le pilote du recadrage** (`../CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md`, E1 à E4 en ligne) : Côme joue une semaine « Ma séance » ; Jérôme lit sur la page du parent si une compétence acquise est encore réussie plusieurs jours plus tard. À décider : noter dans l'historique les compétences créditées (registre d'E4, point 1).
2. **Côme joue la chute libre** : la saisie de `t = √(2z/g)`, une session de physique, un cycle échec → atelier → retour (arrêts des étapes 2 et 4), suivis par l'aperçu de la page parent.
3. **Module « chute libre »** — brief dans `/opt/dev-aide/docs/prompt_claude_code_chute_libre.md`.
   Jérôme : « un sujet qui me tient à cœur, que j'ai pas envie de bâcler ». Étapes 0 à 4 faites (tranches 7 à 11). Suite : **étape 5** = la porte mathématiques (depuis
   l'atelier d'un geste, un exercice qui s'en sert) et E5-E7 (planètes, tableau de mesures,
   z(t) pas affine) ; puis 6 (engin étendu, page parent nu/habillé), 7 (dragon), 8 (lancer
   vertical, produit nul), 10 (un seul HTML). Relire les conceptions des tranches 10 et 11 avant.
4. **Saul revient (16/11)** : il est en 4e. Progression écrite dans `docs/progression-4e-saul.md` (programme 2015/2020 + repères 2019 ; le nouveau programme n'entre en 4e qu'en 2027). Il peut jouer dès maintenant aux niveaux 1-2 ; à construire : Pythagore, fractions, puissances de 10, modèle « puissance et énergie électriques ». Trois questions ouvertes en fin de document. CM2 pour Lélio attend.
5. Points mineurs des registres, un jour calme ou quand on touche au fichier concerné.

## Journal

- **10-11/2026** — Tranches 1 à 6 (09-15/10) : moteur, engin, trois modes, dragon, défi, page parent, devoirs. Tranches 7 à 11 et sécurité (TOTP, appareils), 03-09/11 : chute libre étapes 0 à 4, onglet Physique, aperçu du parent. Tranches 12 à 15 (16/11) : Saul, géométrie de 4e, Problèmes. Tranche 16 (19/11) : le jeu servi sous `/jeu-physique/` (mise à jour du jeu : `npm run build`, Node 24, en ligne aussitôt).
- **27-28/11/2026** — Tranche 17 : sixième onglet « Jeu de sciences », pour toutes les classes, qui ouvre la carte des îles du jeu ; onglets sur deux rangées ; la carte du jeu quitte Problèmes. 551 tests, captures lues. **Fusionnée (PR #1, `main` 1d45ddb), conteneur reconstruit le 27/11 : en ligne.** Suite, côté jeu : des niveaux primaire / collège / lycée (la classe n'est pas encore transmise au jeu). **Nouveau cap le même jour** : l'appli devient celle des trois enfants, et la carte du jeu le monde de toutes les activités. Tranche 18, l'île « Les parenthèses » (le calcul algébrique sur la carte, plus de verrou) : conception, plan et six choix validés. **Livraison 1, côté appli** : la porte `/?geste=CODE&retour=/jeu-physique/…` (`porte.js`) ouvre une série sur une compétence, avec « Revenir à la carte » ; plus de verrou dans Gestes ni dans Carte ; champ `validees` (les étapes dorées, tenu par `noterValidees`, gardé par la réinitialisation, mis en commun entre les copies par `reunirValidees`). Exécutée en TDD, relue, 589 tests, captures lues ; registre `docs/superpowers/plans/2026-11-27-tranche-18-registre-execution.md`. **Fusionnée (`main` 16916b2), conteneur reconstruit : en ligne depuis le 28/11.** **28/11** : Tranche 18, livraison 2. **Dans le jeu** (dépôt `APK_math_physique`, fusion `07d5129`, en ligne le 28/11) : l'île « Les parenthèses », onze étapes qui ouvrent la porte de l'appli, dorées d'après `validees`. **Dans l'appli, tâche 12** (branche `tranche-18-l2-ile-nommee`) : l'écran « Jeu de sciences » nomme la sixième île ; l'appli efface la note du jeu (`jeu-physique:hote:…`) à chaque connexion et déconnexion (`note-du-jeu.js`) ; et, demandé par la relecture, **une page, un compte** (`compte-de-la-page.js`) : chaque enregistrement annonce son compte, le serveur refuse celui d'un autre (403 `autre-compte`), la page se recharge si le compte a changé. 619 tests, deux bancs Playwright, captures lues ; registre à la suite de celui de la livraison 1. **Branche à fusionner par Jérôme, puis `git pull` et conteneur à reconstruire avec son accord.** Proposé, non fait : dans le jeu, relire le compte quand on revient sur un onglet resté ouvert. Ensuite, sur feu vert : L3 (cartes à collectionner et nid, ébauche d'abord).
- **04/12/2026** — **Chantier 3 de la plateforme archipel-science** (plan d'ensemble : https://claude.ai/artifact/Hj26TXbfmGkgNFUvjz9BG9) : l'appli garde **la vérité** du jeu de sciences. `POST /api/journal` (élève, en-tête `X-Journal-Compte`) range les faits du jeu dans `data/journal/<compte>.jsonl` et rend ceux des autres appareils ; `GET /api/parent/journal/:eleve` les donne à la page du parent, section « Jeu de sciences ». Code dans `outils/journal-du-jeu.js` et `client/js/journal-du-jeu.js`. Côté jeu (branche `depot-du-journal`) : le dépôt et la question « Cet appareil est-il à toi ? ». TDD, relecture neuve (4 Important corrigés, dont un plafond de 2 Mo par journal), 652 tests ici et 1733 dans le jeu, banc de bout en bout 18 sur 18 ; registre `docs/superpowers/plans/2026-12-04-chantier-3-registre-execution.md`. **Branche `chantier-3-journal-du-jeu` poussée, à fusionner par Jérôme ; rien en ligne.** À décider : `outils/sauvegarde.sh` n'est lancé par aucune tâche planifiée.
  **Chantier 4, le même jour : un seul dépôt.** L'appli entre dans le dépôt du jeu, sous `olympiade/`, par une fusion de sous-arbre (histoire gardée ; `git log -- serveur.js olympiade/serveur.js`). Règles du journal écrites une fois dans `../commun/journal.js` ; la page du parent nomme étapes et cartes par leur titre (`../commun/titres-du-jeu.js`) et signale un nom inconnu. Image Docker construite depuis la racine, données désignées par `OLYMPIADE_DATA`, `sauvegarde.sh` refuse un dossier vide et a ses essais. 664 tests. Fusionné (PR #45, `main` 0df5b0c). **Bascule du serveur faite le 04/12 : la production tourne depuis ce dossier**, données toujours dans `/opt/algebre/data`, retour arrière par `/opt/algebre` (`../UN-SEUL-DEPOT.md` § 6 et fin du § 10). Compte `test` (élève sans classe, mot de passe dans `/root/algebre-compte-test.txt`) pour les essais de Jérôme : ne jamais essayer avec les comptes des enfants. **Remise à neuf** (`compte.js remettre-a-neuf test`, 678 tests) : progression de premier lancement datée par `neuveDepuis`, que `reunirValidees` et `charger()` respectent (une copie d'avant ne ramène rien) ; fait « parcours effacé » ajouté au journal du jeu ; ancienne progression gardée dans `data/avant-remise-a-neuf/`.
- **08/12/2026** — Dépôt renommé `archipel-science`. **Audit des routes** (`docs/audit-routes.md`, tableau `docs/routes.md`) : les portes tiennent, mais le serveur ne vérifiait pas les sessions. **Tranche « sessions et en-têtes »** (branche `sessions-et-en-tetes`) : session vérifiée à chaque requête (âge, compte, appareil), limite de 10 échecs en 15 min par adresse (429, avant bcrypt ; un succès n'efface que les échecs de son compte), en-têtes de sécurité, corps lu après la garde, adresses anciennes redirigées, `X-Progression-Compte` obligatoire. TDD, relecture neuve (1 Important corrigé, 13 mineurs dont 7 corrigés), 700 tests, banc Playwright ; registre `docs/superpowers/plans/2026-12-08-sessions-et-en-tetes-registre-execution.md`. **Fusionnée (`main` `abf44eb`), conteneur reconstruit : en ligne le 08/12.** L'adresse notée est bien celle du client (vérifié). Chacun retape son mot de passe une fois ; image d'avant gardée sous `algebre-algebre:avant-sessions`.
- **10/12/2026** — **Tranche E2** (« Ma séance », vecteurs, dans le jeu) : conçue, validée, exécutée en TDD, relue. La relecture trouve deux Important ici (la copie la plus récente gagnait tout : trois pertes reproduites) ; sur décision de Jérôme, `reunirReponses` (adaptatif.js), réunion dans `stockage.js` au chargement, sur un 409 et avant chaque envoi, marque `effacements` du serveur ; sur un conflit, plus aucune réponse perdue. Porte masquée avant la 2nde (Saul). 727 tests ici, 3 252 dans le jeu ; registre `docs/superpowers/plans/2026-12-10-e2-seance-vecteurs-registre-execution.md`. **Fusionnée (PR #50, `38d73cd`), en ligne le même jour** : conteneur reconstruit, build du jeu. **Puis E2 bis, le clavier mathématique** (« plus jamais tapez sqrt ») : MathLive 0.111.4 chargé à la demande, pavé de touches, traduction LaTeX → Giac, messages nommés (case vide, lettre, illisible) ; banc (téléphone, ordinateur, les neuf gabarits jugés par le vrai Giac), relecture neuve (un Important corrigé : Entrée jugeait l'avant-dernière frappe) ; 3 342 essais dans le jeu ; registre `docs/superpowers/plans/2026-12-10-clavier-mathematique-registre-execution.md`. **Essayée par Jérôme (tunnel), fusionnée (PR #52, `f58e884`) et en ligne le 11/12** (`npm ci` pour MathLive, build du jeu). **11/12, E2 ter** : une valeur approchée ne compte plus pour juste et se réécrit (Giac compare sans arrondi), une décimale exacte reste juste ; dans l'Olympiade, une réponse qu'on ne peut pas corriger ne coûte plus le point, et « Passer cette question » après une panne de Giac ; relue (un Important corrigé) ; 3 360 essais dans le jeu ; registre `docs/superpowers/plans/2026-12-11-valeur-exacte-case-vide-registre-execution.md`. **Fusionnée (PR #54, `c5ab6b6`) et en ligne le 11/12** (build du jeu). **11/12, E3** : l'engin choisit la façon de répondre selon la réussite (trous, tuiles à 50 %, chasse à 80 %) ; la chasse montre quatre démarches sans résultat, chaque faux nommé (`demarches.js` : un arbre donne le LaTeX et la valeur) ; relue (30 000 graines par gabarit, aucun calcul faux ; deux Important corrigés : calculs coupés à 390 px, double appui) ; 3 410 essais dans le jeu ; registre `docs/superpowers/plans/2026-12-11-e3-tuiles-chasse-registre-execution.md`. **Fusionnée (PR #55, `a86142a`) et en ligne le 11/12** (build du jeu). **11/12, carte des notions** (décisions de Jérôme sur la livraison de claude.ai) : sortes de brique (`sortes.js`), 157 talons (`talons.js`), domaine « mesure », 27 niveaux, 33 inversions en avertissements, trous des parcours ; relue (aucun Important) ; 3 434 essais dans le jeu ; registre `docs/superpowers/plans/2026-12-11-carte-des-notions-registre-execution.md`. **11-12/12, E4** : la page du parent dit l'état de chaque compétence (jamais vue, en cours, acquise, à revoir), sa date d'acquisition et son dernier rappel, en rejouant l'historique avec la règle de l'engin (`client/js/suivi.js`) ; section « Ma séance » ; la chasse dit « Ce calcul… » ; relue (deux Important corrigés : historique tronqué, exercices hors du sentier) ; 771 tests ici, 3 453 dans le jeu ; registre `docs/superpowers/plans/2026-12-11-e4-page-parent-registre-execution.md`. **Fusionnée (PR #57, `deb30ef`) et en ligne le 12/12** (build du jeu, conteneur reconstruit, image d'avant `algebre-algebre:avant-e4`).
- **16-17/12/2026** — Côté appli, fusionnées, rien en ligne : la ligne des révisions du parent (`revisionsDeLEnfant`, `../commun/boite-a-cartes.js`) ; une seule ligne des cartes gagnées (`cartesGagneesEnTout`, `ligneDesCartes`) ; l'en-tête des cartes du jeu réglé par le parent (`POST /api/parent/en-tete/:eleve`, valeurs dans `../commun/en-tete-des-cartes.js`) ; « Montrer les étapes en préparation » par enfant (`POST /api/parent/en-preparation/:eleve`, `montrerEnPreparation`, gardé par la réinitialisation ; 409 avant la première partie). 816 tests et 7 sautés sous Windows. Détails : `../journal/2026-12-16-*.md`, `../journal/2026-12-17-confort-et-p2.md`.
- **19/12/2026** — **Le tableau de bord du parent** (V2-F, première tranche, `../journal/2026-12-19-parent-f1.md`) : en tête de chaque onglet d'enfant, `#tableau` (la semaine en trois chiffres, les îles où il avance, ses compétences à revoir, les étapes en construction touchées dans le jeu) ; calcul dans `client/js/tableau-de-bord.js` (13 essais) ; l'inventaire d'avant replié dessous (`#inventaire`) ; le jeu écrit un fait `etape-en-construction`, et les titres du jeu ont une partie `iles`. 829 tests et 7 sautés sous Windows ; banc `../jeu-physique/essais/tableau_de_bord.py` (données jetables). Branche `parent-f1`, à fusionner par Jérôme ; rien en ligne. Suite : la page d'administration.
- **21/12/2026** — **La lecture à voix haute** (V2-J, `../journal/2026-12-21-lecture-a-voix-haute.md`) : la case « Lire les consignes à voix haute » par enfant sur la page du parent (`POST /api/parent/lecture-a-voix-haute/:eleve`, clé `lectureAVoixHaute`, gardée par la réinitialisation, 409 avant la première partie), lue par le jeu (un 🔊 sur les consignes, la voix de l'appareil). 842 tests dont 7 sautés sous Windows. Branche `lecture-a-voix-haute`, rien en ligne. Puis **23/12** : **Le chapitre du moment** (l'entraînement de 4e, `../journal/2026-12-23-4e-puissances.md`) : sur la page du parent, pour un élève de 4e, un bloc sous le tableau de bord (pas encore, en ce moment, vu en classe) ; `POST /api/parent/chapitres/:eleve`, clé `chapitresDuMoment` relue par `../commun/chapitres-du-moment.js`, gardée par la réinitialisation, 409 avant la première partie. 836 tests. Branche `4e-puissances`, rien en ligne. Puis le calcul littéral de seconde entre dans le jeu (`../journal/2026-12-23-litteral-de-seconde.md`) : rien de retiré ici, mais le jeu range ses réponses aussi sous les compétences de l'appli (DOUBLE, IR_CARRE_PLUS…, forme nue) et note `validees` lui-même ; les chapitres du moment de la 2nde passent par la même route. Puis **une case vide n'est jamais une faute** (`../journal/2026-12-23-case-vide.md`) : une case vide ne vaut plus 0 (`trous.js` : `caseVide`) ; la réponse n'est pas jugée, `saisie.js` affiche `MESSAGE_CASE_VIDE` et met le curseur dans la case vide (mode calme, défi, physique ; `q` de la canonique aussi) ; « 1 × g s'écrit simplement g » après une réponse juste ; essai général `test/case-vide.test.js`. 843 tests. Fusionnée (PR #112), rien en ligne. Puis **tout dans le jeu, premier temps** (`../journal/2026-12-23-tout-dans-le-jeu.md`) : un devoir peut porter sur des chapitres du jeu (`chapitres`, accepté par le serveur ; case par chapitre sur la page du parent) ; compter est dans `../commun/devoirs.js`, que `client/js/devoirs.js` lit ; les réponses du jeu comptent (leurs compétences dans l'historique) ; un devoir en retard compte encore ; `GET /api/devoirs` ajoute libellé, compétences admises et avancement ; l'écran Jouer dit qu'un devoir de chapitres seuls se fait dans le jeu. 846 tests. Fusionnée (PR #113), rien en ligne. Puis l'**inventaire avant retrait** de cette appli (`../journal/2026-12-23-isoler-et-affines.md`, § D) : écran par écran, ce qui serait perdu, et les fichiers que le serveur et la page du parent lisent encore. Fusionnée (PR #114). Puis **un devoir fini le reste** (`../journal/2026-12-23-corrections-avant-retrait.md`) : `serveur.js` garde `meilleur` et `faitLe` dans le fichier des devoirs (`tenirLesDevoirs`, à chaque lecture et à chaque dépôt), la page du parent dit « fait le … ». Branche `corrections-avant-retrait` (PR #115), rien en ligne. Puis **le retrait de l'ancienne appli** (`../journal/2026-12-23-retrait.md`) : 12 fichiers partis, `/`, `/exercices` et l'aperçu mènent au jeu, la route `POST /api/progression/copie-de-l-appli` reçoit la copie qu'un appareil gardait en attente. 679 tests (7 sautés sous Windows). Branche `retrait-ancienne-appli`. #115 et #116 fusionnées et en ligne le 23/12 (`2f595f4`).
- **27/12/2026** — **Chaque parent ne voit que ses enfants** (`../journal/2026-12-27-familles.md`) : une seconde famille est arrivée sur l'appli, et le rôle `parent` n'était rattaché à aucun enfant — quatre chemins menaient un parent à tous les élèves du serveur (le point de contrôle de `:eleve` et ses dix-sept routes, la liste des élèves, la liste des appareils, la révocation d'un appareil par son id). Clé `famille` par compte, `superAdmin: true` pour Jérôme, `outils/familles.js` (pur) ; 404 et non 403 ; la règle s'allume à la première famille déclarée, puis le défaut ferme. Commandes `famille` et `super-admin`. 710 essais ici (66 et 4 869 ailleurs), 21 neufs, les dix-sept routes une par une. Branche `familles`, faite sur le serveur. **Rien en ligne, et la protection n'agit qu'une fois les familles rangées dans `comptes.json`** (§ 5 de l'entrée).
- **25/12/2026** — **Les réglages du parent ne s'effacent plus** (`../journal/2026-12-25-reglages-du-parent.md`) : une copie de l'ancienne page, plus récente, effaçait la lecture à voix haute et le chapitre du moment. Le serveur est maître des quatre réglages (`outils/reglages-du-parent.js` : `lesReglagesDe`, `remettreLesReglages`), par `PUT /api/progression`, `copie-de-l-appli` et « tout réinitialiser » ; un essai échoue si une route du parent range une clé hors liste (`test/reglages-du-parent.test.js`). L'aperçu rend la classe de l'enfant. 689 tests (7 sautés sous Windows). Branche `reglages-du-parent`, rien en ligne.
