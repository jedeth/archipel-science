# L'usine à contenu : le site en local sur le PC, Blender et Claude Code dans la même boucle

*Archipel science — 16 décembre 2026, 02 h. Rédigé par Claude (claude.ai) sur la demande de Jérôme. Décision : l'usine à contenu (cartes, figures 2D, figures 3D) tourne sur le PC de Jérôme ; Scaleway reste le serveur de publication ; git est le pont. Le § 3 est le prompt à coller dans Claude Code.*

## 1. Pourquoi en local

Blender et la carte graphique sont sur le PC ; la boucle écrire → fabriquer → regarder → corriger prend des secondes ; rien ne touche le serveur avant fusion. Le site n'a pas de PHP (pas de WAMP) : `jeu-physique` est du Svelte servi par Vite, `olympiade` un serveur Node/Express à fichiers JSON (`data/`), avec un `docker-compose.yml`.

## 1 bis. Ce que le dépôt du 16/12 change

La route A (`journal/2026-12-15-appli-hors-ligne.md`) a fait le choix du **site installable** (H1 : la copie pour jouer sans réseau sur les appareils rattachés ; H3 : jouer sans réseau, tout part au retour ; H2, l'icône, à venir) : l'usine n'a donc aucune APK à fabriquer, et Capacitor n'est plus le chemin. Les captures de l'usine servent aussi à vérifier le hors-ligne (Playwright sait couper le réseau).

## 2. La pile

Git · Node 24 (`.nvmrc`) · Python 3.12 · Blender 5.1.1 sur le PATH · Playwright (Python, Chromium ; déjà dans `jeu-physique/essais/`) · ffmpeg · Claude Code dans VS Code à la racine du dépôt.

Ce qui change par rapport à `AGENT-BLENDER.md` : sur le PC, l'agent **peut lancer Blender** en mode batch (`blender -b -P …`) et voir le résultat. Le colis `scp` devient inutile tant que l'usine est locale.

Ce qui ne change pas : rien en ligne sans l'accord de Jérôme ; tout en branche ; `npm test` vert ; jamais les comptes des enfants ; aucun secret dans le dépôt ; une carte n'est validée que par Jérôme (et pré-validée par le testeur-élève).

## 3 a. Le prompt pour Claude Code sur le serveur (tranche U-1 : se mettre en concordance et préparer le passage en local)

*À coller dans Claude Code sur Scaleway, une fois la branche `premiere-et-metiers` poussée sur GitHub. Il vient avant U0. À partir de là, le travail se fait sur le PC ; le serveur ne reçoit plus que des mises en ligne, dans plusieurs jours, à la demande de Jérôme.*

```
Lis CLAUDE.md, ETAT-DE-LA-PLATEFORME.md § 10, puis, dans l'ordre : HISTOIRE.md, PREMIERE.md § 2 bis, USINE-A-CONTENU.md, V2-PLAN-DE-REFONTE.md. Ils ont été écrits par claude.ai cette nuit, dans la branche premiere-et-metiers (un commit sur main à d4a7f8a).

Objectif de la séance : mettre le dépôt en concordance avec cette branche, puis préparer tout ce qu'il faut pour que la base de code entière s'installe sur mon PC de travail (Windows), où je travaillerai seul désormais. Rien n'est mis en ligne aujourd'hui : le site en service reste tel qu'il est.

1. Concordance. git fetch, puis la branche premiere-et-metiers : relis son commit (git show --stat), lance npm test à la racine (les trois suites). Si c'est vert, ouvre la PR, fusionne dans main, supprime la branche. Si quelque chose casse, dis-moi quoi avant de toucher au code de la branche. Ne déploie pas.
2. Le journal. Écris journal/2026-12-16-concordance-et-passage-en-local.md au format des autres entrées : ce que la branche apporte (PREMIERE.md § 2 bis le dit), la décision de ce matin (le travail passe sur le PC, le serveur ne reçoit plus que des mises en ligne), et la version exactement en ligne aujourd'hui (le commit du jeu reconstruit, l'image Docker de l'appli, la date de la dernière sauvegarde des données). Mets à jour ETAT-DE-LA-PLATEFORME.md § 3 (les chiffres : notions, talons, étapes qui se jouent par classe, parcours) avec les valeurs calculées par le code, pas recopiées.
3. Le passage en local. Écris INSTALLER-EN-LOCAL.md à la racine, pour un PC Windows, en t'appuyant sur UN-SEUL-DEPOT.md, olympiade/REPRISE.md, jeu-physique/LISEZ-MOI.md et USINE-A-CONTENU.md § 2 : ce qu'il faut installer (Node 24 selon .nvmrc, Python 3.12, Git, Blender 5.1 sur le PATH, ffmpeg, Playwright et son Chromium), les commandes pour cloner et lancer les deux morceaux (olympiade avec OLYMPIADE_DATA vers un dossier local vide, et jeu-physique en npm run dev), comment créer un compte de test local avec outils/compte.js, comment lancer les trois suites d'essais, les essais navigateur de jeu-physique/essais et le testeur-élève contre l'adresse locale au lieu du site en ligne. Dis explicitement ce qu'on ne copie JAMAIS du serveur : olympiade/.env, le dossier des données (les comptes et les progressions des enfants), les sauvegardes. Le PC part de données vides.
4. Les secrets. Vérifie que rien de ce qu'un clone neuf contient ne permet d'atteindre le serveur ou les comptes (grep des mots de passe, des clés, des adresses internes). Si tu trouves quelque chose, dis-le, ne corrige pas seul.
5. Le hors-ligne. La route A (H1, H3) est fusionnée ; H2 (l'icône B) ne l'est pas : note dans INSTALLER-EN-LOCAL.md que H2 se fera depuis le PC, et vérifie que le site installable se construit encore (npm run build) après la fusion de l'étape 1.
6. La règle du travail en local, à écrire en tête d'INSTALLER-EN-LOCAL.md et dans CLAUDE.md : les branches partent de main, une tranche par branche, npm test vert, PR sur GitHub, fusion par Jérôme ; la mise en ligne se fait depuis le serveur, à sa demande, selon UN-SEUL-DEPOT.md ; jamais les comptes des enfants, jamais de mot de passe dans le dépôt.
7. Commite sur une branche concordance-16-12, npm test vert, pousse-la, ouvre la PR, et arrête-toi : résume-moi ce qui est fusionné, ce qui est en ligne (et à quelle version), et ce qu'il me reste à faire sur le PC avant de coller le prompt U0 (USINE-A-CONTENU.md § 3).
```

## 3. Le prompt pour Claude Code (tranche U0 : installer l'usine)

```
Lis CLAUDE.md, ETAT-DE-LA-PLATEFORME.md, puis USINE-A-CONTENU.md, MOULE-DE-LA-BRIQUE.md et AGENT-BLENDER.md (§ 3 bis).

Objectif de la séance : faire tourner le site en local sur ce PC et te donner des yeux, pour que tu puisses fabriquer et vérifier toi-même des cartes et des figures. Rien n'est mis en ligne. Tout se fait sur une branche `usine-locale`.

1. Vérifie l'outillage et dis-moi ce qui manque avant d'installer quoi que ce soit : node --version (24 attendu, voir .nvmrc), python --version, blender --version, ffmpeg -version, git. N'installe rien sans me le dire.
2. Installe les dépendances (npm install dans jeu-physique et olympiade ; pip install -r de jeu-physique/essais si le fichier existe ; playwright install chromium). Lance npm test dans jeu-physique : il doit être vert avant de continuer.
3. Fais tourner le site en local : olympiade (le serveur, sur son port, avec un dossier data/ local, vide, et un compte de test local créé par son outil habituel : jamais les comptes des enfants, jamais le mot de passe du serveur) et jeu-physique (npm run dev). Dis-moi les deux adresses.
4. Donne-toi des yeux : un script jeu-physique/essais/regarder.py qui prend en argument une adresse de page (une carte, une étape, un atelier) et sort une capture PNG dans essais/captures/ (dossier ignoré par git), en réutilisant commun.py. Prouve-le en capturant une carte de seconde (le lot 1, La boîte noire) recto et verso, et une étape qui se joue. Regarde les captures et décris-les en deux lignes.
5. Blender : lance blender -b -P blender/tout.py -- --essai (ou la commande équivalente du kit) sur une figure fixe (01_ressort), vérifie que le PNG sort, mets-le en face de sa carte via Figure.svelte si le composant existe, sinon note qu'il reste à écrire (tranche B3). Capture la page. Ne touche pas à la branche figures-blender : regarde-la, dis-moi si elle se rebase proprement sur main (tranche B0), et attends mon accord pour le faire.
6. Écris USINE-LOCALE.md à la racine : comment lancer l'usine en trois commandes, où sont les captures, ce qui a été installé, ce qui manque. Mets à jour CLAUDE.md d'une ligne : « sur ce PC, Blender se lance en batch ; les captures sont dans essais/captures ».
7. Commite sur usine-locale, npm test vert, et arrête-toi : résume-moi ce qui marche, ce qui ne marche pas, et propose la tranche suivante (U1 : la première carte fabriquée au nouveau moule avec sa capture, M0 de MOULE-DE-LA-BRIQUE.md).

Règles : commentaires en français ; clés jamais renommées ; aucun mot de passe écrit nulle part ; si une commande demande un droit administrateur ou un téléchargement hors npm/pip/playwright, demande-moi d'abord.
```

## 4. Les tranches suivantes

| Tranche | Contenu |
|---|---|
| U-1 | sur le serveur : concordance avec `premiere-et-metiers`, journal, `INSTALLER-EN-LOCAL.md`, vérification des secrets (§ 3 a) |
| U0 | installer l'usine sur le PC (§ 3) |
| U1 | M0 du moule : `Brique.svelte`, la première carte au nouveau moule, capturée et corrigée en boucle |
| U2 | la chaîne carte complète : source → fabrique → capture → essais, sur un archipel de seconde |
| U3 | la chaîne figure 3D : commande → script → `blender -b` → PNG + `.glb` → `Figure3D.svelte` → capture (B3-B4) |
| U4 | le testeur-élève en local (`TESTEUR-ELEVE.md`), sur l'adresse locale au lieu du site en ligne |
| U5 | la cadence : une tranche de contenu par séance, relue par Jérôme, fusionnée, déployée par lui sur Scaleway |

Hors de l'usine, pour plus tard : `blender-mcp` (piloter Blender en direct depuis Claude) si le mode batch ne suffit plus ; une route d'envoi si l'usine doit un jour tourner ailleurs que sur le PC.
