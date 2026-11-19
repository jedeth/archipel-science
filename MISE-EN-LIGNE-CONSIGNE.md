# Mise en ligne — consigne pour Claude Code sur le serveur

Rédigée le 19 novembre 2026. À donner telle quelle à Claude Code, sur le serveur de Jérôme.
Rien de ce qui suit n'a été exécuté sur ce serveur : c'est l'objet de la séance.

**Lire aussi la section 9**, ajoutée le même jour par Claude Code depuis le PC de Jérôme : l'état du dépôt au moment de la passation, et ce qui a changé depuis la rédaction des sections 1 à 8.

---

## 1. Ce que Jérôme veut

- Le jeu existe aujourd'hui sous forme d'APK Android. Son code est dans le dépôt GitHub privé `jedeth/APK_math_physique`.
- Il doit aussi être disponible **en ligne, sur ce serveur**, à côté des autres activités pédagogiques, dans un onglet. Le cadre est familial.
- Le serveur devient aussi **le lieu de développement** : Jérôme s'y connecte en SSH depuis ses deux PC, pour ne plus transporter le projet de l'un à l'autre.
- GitHub reste la base de vérité.

## 2. Le principe : un seul code, deux sorties

L'application est écrite en technologies web (Svelte, assemblée par Vite). La commande `npm run build` fabrique le dossier `jeu-physique/dist/`. Capacitor emballe ce dossier dans l'APK. Le même dossier, servi par un serveur web, est la version en ligne.

Vérifié dans le dépôt le 19 novembre 2026 :

- le code n'appelle jamais Capacitor : rien n'y dépend d'Android ;
- les adresses produites sont relatives (réglage `base: "./"` de Vite) : le dossier fonctionne depuis n'importe quel sous-dossier d'un site ;
- les gestes passent par les événements `pointer` et `click` : ils répondent au doigt comme à la souris ;
- le code ne fait aucun appel réseau.

Deux conséquences.

- **Pas de branche « web » durable, pas de copie du code.** Ce qui diffère entre les deux sorties se règle par des réglages, jamais par deux versions du jeu.
- **Le jeu fonctionne sans réseau pendant qu'on joue**, en ligne comme dans l'APK. Le suivi de la progression des enfants et la communication avec Jérôme viendront plus tard, sous la forme d'un outil associé, en dehors du code du jeu.

## 3. Règles de travail

- **Expliquer chaque commande à Jérôme, en une phrase, avant de la lancer.** Il apprend en lisant.
- **Tout code est commenté exhaustivement, en français, pour un débutant.**
- **Commencer par lire sans rien modifier** (étape 4.1), et rendre compte avant de changer quoi que ce soit.
- **Le serveur héberge déjà d'autres services.** Ne modifier ni leur configuration, ni le serveur web, ni les programmes installés pour tout le système, sans l'accord de Jérôme. Pas de `sudo` sans accord.
- **Ne jamais ouvrir le serveur de développement de Vite sur Internet** (pas d'option `--host`). Il reste sur `localhost` ; Jérôme y accède par un tunnel SSH.
- **Ne rien rendre public sans accord.** Avant toute mise en ligne, dire à Jérôme qui pourra voir la page.
- **Git** : jamais de travail direct sur `main` ; une branche par tâche ; `git pull` en début de séance, `git push` en fin ; jamais de `--force` ; messages de commit en français. Ne jamais valider un secret (clé, mot de passe, fichier `.env`).
- **Cette séance ne modifie pas le code du jeu.** Au-delà, la règle du cadrage tient : aucun code sans feu vert de Jérôme.
- **Ne pas contourner seul un blocage.** S'arrêter, donner le message d'erreur exact, proposer des pistes.

## 4. Étapes

### 4.1 État des lieux, en lecture seule

Relever et montrer à Jérôme :

- le système et sa version ; l'utilisateur courant ; l'espace disque libre ;
- `git --version` ; `node -v` et `npm -v` s'ils existent, et la façon dont Node est installé ;
- le serveur web en place (nginx, Caddy, Apache ou autre) ; la façon dont les activités pédagogiques existantes sont servies (dossier, adresse, onglets) ; la présence de HTTPS ;
- si le serveur web compresse les fichiers `.js` avant de les envoyer ;
- si un accès à GitHub existe déjà (`ssh -T git@github.com`, ou `gh auth status`).

### 4.2 Accès au dépôt et clonage

- Si un accès à GitHub fonctionne déjà pour ce dépôt, l'utiliser.
- Sinon, proposer une **clé de déploiement** réservée à ce dépôt : une clé SSH créée sur le serveur, dont Jérôme ajoute la partie publique dans GitHub (page du dépôt, Settings, Deploy keys, en cochant l'accès en écriture). Afficher la clé publique, jamais la clé privée, puis attendre que Jérôme confirme.
- Cloner le dépôt dans un dossier choisi avec Jérôme.
- Vérifier : branche `main`, dernier commit, présence de `jeu-physique/public/vendor/giac/giacwasm.js` (19 Mo : Giac est rangé dans le dépôt, il n'y a rien à télécharger ailleurs).
- Lire ensuite, dans cet ordre : `CADRAGE.md`, `jeu-physique/LISEZ-MOI.md`, puis `OUTILS.md` s'il est présent.

### 4.3 Node

- Les outils du projet exigent Node 22.12 ou plus récent (Vite 8, Vitest 5, Capacitor 8).
- Les PC de Jérôme ont Node 24.12.0 et npm 11.6.2. **Viser les mêmes versions sur le serveur.**
- La raison, vérifiée le 19 novembre 2026 sous Linux : avec npm 11.6.2, `npm ci` accepte le fichier `package-lock.json` tel qu'il est. Avec npm 10.9.9, `npm ci` échoue et `npm install` réécrit ce fichier (deux entrées `@emnapi` ajoutées, quatre marques `peer` retirées). Avec des versions différentes d'une machine à l'autre, ce fichier changerait à chaque passage.
- Si le Node du système ne convient pas, proposer une installation réservée à l'utilisateur (nvm ou équivalent), sans toucher au Node du système, et attendre l'accord de Jérôme.

### 4.4 Installer, tester, assembler

Dans le dossier `jeu-physique/` :

1. `npm ci` : installe exactement ce que dit le fichier de verrouillage, sans le modifier. S'il échoue, ne pas valider un `package-lock.json` réécrit : s'arrêter et le signaler.
2. `npm test` : 88 tests passaient le 19 novembre 2026 au commit `e931e9e` ; **108** depuis l'ajout de l'épisode 3a (section 9).
3. `npm run build` : fabrique `dist/`, environ 21 Mo dont 19 pour Giac. Vérifier que `dist/index.html` désigne ses fichiers par des adresses relatives (`./assets/...`).

Ne lancer ni `npm run android` ni `npx cap` sur le serveur : l'APK se fabrique sur un PC.

### 4.5 Premier essai en ligne, sans modifier le code

But : voir le jeu tel qu'il est dans un navigateur, depuis un PC, puis depuis une tablette et un téléphone.

Proposer deux façons à Jérôme, et le laisser choisir.

- **Provisoire** : `npx vite preview`, qui sert `dist/` sur `localhost`, et un tunnel SSH depuis le PC de Jérôme. Rien n'est exposé. Ne permet que l'essai sur PC.
- **Durable** : servir une copie de `dist/` par le serveur web existant, dans un sous-dossier, relié à un onglet du site. Cela touche la configuration du serveur web : accord de Jérôme requis, et copie de sauvegarde du fichier modifié.

Pour ce premier essai, préférer un lien qui ouvre le jeu dans sa propre page à un cadre intégré dans une autre page (`iframe`).

À vérifier et à noter avec Jérôme :

- **le poids de Giac sur le réseau** : `giacwasm.js` pèse 19 Mo, et 6,6 Mo une fois compressé (gzip). Regarder, dans l'onglet Réseau des outils du navigateur, s'il arrive compressé et s'il est gardé en cache au deuxième chargement. Sinon, proposer le réglage du serveur web sans l'appliquer d'office ;
- **le temps d'attente** entre l'ouverture de la page et le moment où le jeu répond ;
- **la mise en page sur grand écran** : elle s'étire sur toute la largeur. C'est un défaut connu, à constater, pas à corriger aujourd'hui ;
- **les gestes à la souris** : suspendre une masse, tirer la masse, toucher un terme d'une formule ;
- **le téléphone**, dans son navigateur, si la mise en ligne durable a été choisie.

### 4.6 Développer depuis le serveur

- `npm run dev` lance le serveur de développement sur `localhost`, port 5173. La page se recharge à chaque fichier enregistré.
- Depuis son PC, Jérôme ouvre un tunnel : `ssh -L 5173:localhost:5173 utilisateur@serveur`, puis l'adresse `http://localhost:5173` dans son navigateur. Expliquer cette commande à Jérôme la première fois.
- Les PC ne servent plus qu'à fabriquer l'APK : `git pull`, `npm ci`, `npm run android`, puis Android Studio. On n'y modifie pas le code. Rappel du premier jour : refuser la mise à niveau du plugin Android Gradle quand Android Studio la propose.

## 5. Ce qu'on ne fait pas aujourd'hui

Chacun de ces points demande une décision de Jérôme.

- La colonne centrée pour les grands écrans.
- Une commande de mise en ligne (`npm run web`, sur le modèle de `npm run android`).
- L'enregistrement de la progression, et les profils par prénom.
- L'outil de suivi pour les enfants et de communication avec Jérôme.
- La version installable depuis le navigateur et utilisable hors ligne (PWA), qui exige HTTPS.
- La fabrication de l'APK sur le serveur.

## 6. Critères de réussite

- [ ] Le dépôt est cloné, la branche `main` est à jour.
- [ ] `npm ci`, `npm test` et `npm run build` passent sur le serveur.
- [ ] Le jeu s'ouvre dans un navigateur depuis un PC, et la scène 1 de l'épisode 1 se joue à la souris.
- [ ] Le poids réellement transféré pour Giac est noté, au premier puis au deuxième chargement.
- [ ] Si la mise en ligne durable a été choisie : le jeu s'ouvre depuis un téléphone ou une tablette.
- [ ] Rien d'autre n'a changé sur le serveur sans l'accord de Jérôme.

## 7. Compte rendu attendu

Un fichier `MISE-EN-LIGNE-RESULTATS.md` à la racine du dépôt, sur une branche `mise-en-ligne` poussée sur GitHub, avec :

- l'état des lieux et les versions ;
- ce qui a été fait, commande par commande ;
- les mesures de l'étape 4.5 ;
- les problèmes rencontrés et la façon dont ils ont été réglés ;
- ce qui reste incertain.

Ne pas y écrire d'adresse IP, de nom d'utilisateur, de chemin de clé ni de secret : le dépôt a vocation à devenir public (licence GPL).

## 8. Ce qui est vérifié, ce qui ne l'est pas

Vérifié le 19 novembre 2026 sur le dépôt (commit `e931e9e`), sous Linux :

- les quatre constats de la section 2 ;
- les versions de Node exigées par les outils ;
- le comportement de `npm ci` et de `npm install` selon la version de npm (essai à blanc pour npm 11.6.2) ;
- les 88 tests, l'assemblage, les adresses relatives de `dist/index.html`, le poids de Giac compressé.

Non vérifié :

- rien n'a été essayé sur le serveur de Jérôme, dont le système, le Node et le serveur web ne sont pas connus ici ;
- le jeu n'a pas été ouvert dans un navigateur depuis un serveur ;
- `npm ci` n'a pas été essayé sur les PC sous Windows.

---

## 9. Notes de passation (Claude Code, PC de Jérôme, 19 novembre 2026)

Ces notes complètent les sections 1 à 8 sans les remplacer. Elles disent où en est le dépôt au moment où le développement passe du PC au serveur.

### 9.1 Ce qui a changé depuis la rédaction de la consigne

- **L'épisode 3a « Masse et raideur » a été écrit** le 19 novembre 2026, en trois tranches, sur la branche `episode-3a`, puis fusionné dans `main` en avance rapide. `main` contient donc trois épisodes. Le commit `e931e9e` cité en section 8 n'est plus la tête de `main` : les vérifications de la section 8 valent pour ce commit-là.
- **`npm test` : 108 tests** (et non 88), tous passants sur le PC sous Windows, avec Node 24.12.0 et npm 11.6.2 (versions relevées le jour même par `node -v` et `npm -v`).
- **`npm run build` passe** sur le PC. Il affiche un avertissement « Some chunks are larger than 500 kB » : il est attendu, ce n'est pas une erreur.
- **Ce document a été déplacé à la racine du dépôt.** Jérôme l'avait posé dans `jeu-physique/public/`. Or Vite recopie tout ce dossier dans `dist/` : la consigne aurait été embarquée dans l'APK et servie sur la page en ligne.
- **Le banc de mesure est partagé** : `BancDeMesure.svelte` est passé de `src/episodes/ep2/` à `src/composants/`. Les épisodes 2 et 3a s'en servent.
- **La liste des épisodes est à un seul endroit** : l'objet `EPISODES` de `src/App.svelte`, plus une carte dans `src/episodes/Accueil.svelte`. Un nom d'épisode ne contient pas de tiret (`ep3a`), parce que le tiret sépare l'épisode de l'étape dans le raccourci de développement (`#ep3a-scene2`).

### 9.2 Ce qui est fait, ce qui ne l'est pas

| Épisode | État |
|---|---|
| 1. Le ressort de Hooke | joué en entier et validé par Jérôme sur son téléphone |
| 2. L'isochronisme | essayé par Jérôme sur son téléphone ; ses retours de détail restent à préciser |
| 3a. Masse et raideur | écrit en entier ; joué de bout en bout par script dans Chrome au format du téléphone ; APK installée, **pas encore essayée par Jérôme** |

Pour l'épisode 3a, les décisions de Jérôme et les propositions de Claude qui attendent sa validation sont listées dans `jeu-physique/LISEZ-MOI.md`, section « Épisode 3a », avec les points à regarder sur le téléphone. Le plus fragile : sur le ressort raide, la masse de 25 g ne peut être écartée que d'un centimètre.

Jérôme a confirmé le 19 novembre 2026 que l'épisode 2 reste à dix allers-retours chronométrés ; seul l'épisode 3a en chronomètre cinq.

### 9.3 Décisions en attente (elles appartiennent à Jérôme)

- Ses retours sur l'épisode 2 : le geste tirer-lâcher, les deux montages de la scène 3, la légende de la planche de Huygens. Ne rien corriger tant qu'il n'a pas dit quoi.
- Les sept questions de `CARTE.md`, section 11, et la validation des quatre autres documents de conception arrivés le 18 novembre (`LIGNE-CHIMIE-EAU.md`, `ZONE-ELECTRICITE.md`, `SIX-SYSTEMES-GEOMETRIE-ALGEBRE.md`, `CONNAISSANCES-ET-MEMOIRE.md`). Ce sont des propositions : ils n'autorisent aucun code.
- Pour l'épisode 3b : que faire de l'arrondi de $g$ (`PARCOURS-OSCILLATEUR.md`, section 6).
- L'identifiant de l'application, `fr.jeuphysique.essaigiac`, toujours provisoire.
- La citation de Descartes dans la pastille « inertie » (`src/episodes/ep3a/histoire.js`) : elle vient de la rubrique d'étymologie du Trésor de la langue française, lue à travers un résumé automatique. À relire sur la page du dictionnaire avant diffusion.

### 9.4 Les branches sur GitHub

- `main` : la base de vérité, à jour.
- `episode-3a` : identique à `main` au moment de la passation ; peut être supprimée.
- `documents-de-conception`, `episode-2`, `tranche-2`, `tranches-3-5` : déjà contenues dans `main` ; elles ne servent plus.
- `essai-3d` (essai three.js du premier jour) et `veille` (Dependabot, `OUTILS.md`, compétence de veille) : **non fusionnées**, et parties d'anciennes versions. `OUTILS.md`, cité à l'étape 4.2, n'existe donc pas sur `main` : c'est normal. Les rebaser sur `main` avant tout usage, avec l'accord de Jérôme.

### 9.5 Ce qui ne passe pas par GitHub

- **La mémoire de Claude Code est locale à chaque machine.** Celle du PC ne suit pas : sur le serveur, Claude Code repart de ce document, de `CADRAGE.md` et de `jeu-physique/LISEZ-MOI.md`. Les règles de travail de Jérôme sont en section 3 ; elles sont les mêmes que sur le PC, avec en plus l'habitude de passer en mode plan avant chaque étape importante et de lui poser de vraies questions à choix sur la conception.
- `reflexions-claude-ai.md` (copie d'une conversation claude.ai) est resté sur le PC, hors git, volontairement.
- `node_modules/`, `dist/` et l'archive `giacjs.tar.gz` sont ignorés par git ; le fichier utile de Giac, lui, est dans le dépôt.

### 9.6 Pièges à connaître

- **Fins de ligne.** Le PC est sous Windows avec `core.autocrlf=true`, et le dépôt n'a pas de fichier `.gitattributes`. Si `git status` montre sur le serveur des fichiers modifiés sans qu'on y ait touché, c'est la piste à regarder en premier. Ajouter un `.gitattributes` est une décision à proposer à Jérôme, pas à prendre seul.
- **Le dossier `jeu-physique/public/` est servi tel quel.** N'y ranger que ce qui doit être livré au joueur.
- **Giac met quelques centaines de millisecondes à démarrer** sur le PC, depuis le disque. En ligne, c'est le téléchargement des 19 Mo qui comptera (étape 4.5).
- **`npm audit fix --force` est à éviter** : il redescendrait Vite de la version 8 à la version 6.
- **Capacitor 9 est annoncé pour fin novembre 2026.** Ne pas monter de version à la volée : c'est une séance à part, à décider avec Jérôme.

### 9.7 Vérifier le jeu sans téléphone

Sur le PC, chaque tranche a été jouée par script dans Chrome (outils de pilotage du navigateur), à la taille du téléphone : 384 × 750 points. Ce qui a servi, et qui resservira si un navigateur pilotable existe sur le serveur :

- les raccourcis `#<épisode>-<étape>` (liste dans `jeu-physique/LISEZ-MOI.md`) ; l'adresse n'est lue qu'au chargement, il faut donc recharger la page après l'avoir changée ;
- pour simuler le glisser d'une masse : neutraliser `Element.prototype.setPointerCapture`, puis envoyer `pointerdown`, `pointermove`, `pointerup` sur l'élément `.zone-touchable.poignee` (dans le dessin du montage, 1 cm de règle vaut 10 unités, et le dessin en fait 470 de haut) ;
- une mesure dure son temps réel : cinq à dix secondes pour l'épisode 2, une à cinq pour l'épisode 3a.

Sans navigateur pilotable, les tests (`npm test`) ne couvrent que la logique pure : les écrans doivent alors être regardés par Jérôme, à travers le tunnel SSH.
