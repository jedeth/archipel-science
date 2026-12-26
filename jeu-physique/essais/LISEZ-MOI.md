# Les scripts d'essai

Ce dossier contient des scripts Python qui **jouent un épisode de bout en bout**, dans un vrai navigateur (Chrome), à la taille d'un téléphone, comme le ferait un joueur. Ils touchent les boutons, tirent les objets, attendent les animations, et vérifient à chaque écran que le texte attendu est bien là.

Ils complètent les tests de `npm test` :

- `npm test` vérifie les **calculs** (les fichiers `.test.js`) ;
- ces scripts vérifient que l'**épisode se joue** : chaque écran s'enchaîne, Giac répond, rien ne plante.

Ils ne remplacent pas l'essai sur un vrai téléphone : ils ne jugent ni le confort du doigt, ni le son, ni la fluidité.

## Ce qu'il faut installer, une fois

```
pip install playwright pillow
```

Il faut aussi **Google Chrome**, installé normalement. Si le script ne le trouve pas, donnez son chemin :

```
set CHROME=C:\Program Files\Google\Chrome\Application\chrome.exe
```

## Jouer un épisode

```
cd jeu-physique
npm run build
cd essais
python jouer_v3.py
```

`npm run build` est indispensable : les scripts jouent le jeu **assemblé** (le dossier `dist`), celui qui ira sur le téléphone. Après chaque changement du code, il faut le refaire.

Chaque ligne imprimée est une vérification :

```
1 accroche : True
  elle vibre : True | bouton grisé : True
  ...
ERREURS : aucune
```

- `True` : l'écran montre ce qu'on attend. `False` : quelque chose a changé, à regarder.
- Les valeurs affichées par l'épisode sont souvent imprimées à côté, pour les lire.
- La dernière ligne dit si la page a signalé des erreurs.

Un épisode met une à deux minutes à se jouer : le script attend vraiment les animations.

## Les scripts

| Script | Ce qu'il joue |
|---|---|
| `jouer_m1.py`, `jouer_m1_suite.py` | l'épisode M1, en deux parties |
| `jouer_m2.py`, `jouer_m2_suite.py` | l'épisode M2, en deux parties |
| `jouer_m3.py`, `jouer_m3_suite.py` | l'épisode M3, en deux parties |
| `jouer_m4.py`, `jouer_m5.py`, `jouer_m6.py` | les épisodes M4, M5 et M6 |
| `jouer_v1.py` à `jouer_v6.py` | les six épisodes de la ligne de la vague |
| ~~`jouer_carte.py`~~ | **retiré le 25/12/2026** (la recette de la V2) : écrit en novembre et décembre, il comptait le contenu d'alors (îles, étapes « en construction », mers, cartes, dessins au format d'avant la brique) et ouvrait la carte comme accueil ; depuis, les portes (14/12) puis « Aujourd'hui » sont l'accueil, le monde a un seul zoom (22/12), la mer appliquée est venue, des îles se jouent au moule. Ce qu'il gardait est tenu ailleurs : `un_seul_monde.py` (le monde, le zoom, la place gardée), `jouer_moule.py` et `jouer_parts.py` (les étapes), `mon-album.py` (les cartes), les essais du catalogue dans `npm test` (les comptes) |
| ~~`jouer_parentheses.py`~~ | **retiré le 25/12/2026** (la recette de la V2) : il jouait l'île « Les parenthèses » avec une fausse appli, quand ses étapes s'ouvraient dans l'ancienne appli. Depuis le 23/12 (PR #113), elles se jouent dans le jeu : `tout_dans_le_jeu.py` les essaie ; l'ancienne appli est retirée |
| `jouer_hors_ligne.py` | (depuis le 25/12/2026, sans la page des exercices, retirée le 23/12 : ses vérifications propres sont parties, celles du jeu restent) **jouer sans réseau** (route A, tranches H1 et H3) : le **vrai serveur de l'appli** (`serveur_hors_ligne.mjs`, données jetables, port 4176) et le jeu compilé (`npm run build` d'abord) ; connexion, « Oui, c'est le mien », « Prêt à jouer sans réseau » ; le serveur arrêté : le jeu, l'accueil, la page des exercices, une étape des parenthèses s'ouvrent depuis la copie, une porte d'épisode se joue, la connexion, la page du parent et l'API ne s'ouvrent pas ; le serveur relancé : le fait arrive dans le journal de l'élève ; une nouvelle version attend la fermeture de toutes les pages ; le service worker d'arrêt (et le jeu ne dit pas « Prêt » sur une page neuve) ; ajouté à la relecture de H1 : détacher puis rattacher dans la même page (la copie se refait), la page du parent reçoit ses fichiers du réseau, les pages de la copie mènent à la connexion en ligne sans session ; « Ce n'est pas mon appareil » (depuis le 20/12 : l'appareil détaché garde la copie) ; un appareil non rattaché (depuis le 20/12 : il la reçoit aussi) ; tranche H3 (zoe en 2nde) : sans réseau, « Ma séance » et la page des exercices au nom de la propriétaire, « Se déconnecter » qui n'efface rien ; au retour du réseau, les exercices puis la séance arrivent dans progression/zoe.json, sans rien perdre ; la session éteinte : le bandeau et « Me connecter » des deux côtés, « Se déconnecter » qui n'efface rien, puis tout part après la connexion ; la nouvelle version annoncée ; relecture de H3 : lou, connectée sur l'appareil de zoe, perd le réseau pendant sa visite, et sa séance reste à son nom (57 étapes) |
| `installer.py` | **l'installation** (route A, tranche H2, 20/12/2026) : le vrai serveur de l'appli (port 4178) ; le manifeste et les icônes s'ouvrent sans connexion, le reste du jeu reste gardé ; Chrome lit le manifeste sans erreur d'installabilité ; le bouton « Installer le jeu sur cet appareil » (un `beforeinstallprompt` simulé), puis la phrase de l'installation ; sans réseau, le manifeste et les icônes viennent de la copie ; deux photos dans `captures/` (le bouton, un écran d'accueil simulé avec les trois découpes d'Android) |
| `installable_partout.py` | **l'appli installable partout** (20/12/2026, `journal/2026-12-20-installable-et-synchro.md`) : le vrai serveur de l'appli (port 4178), trois vrais profils Chrome ; le parent (« / » mène à sa page, installable avant même le jeu, sans service worker, depuis le 20/12 : `2026-12-20-manifeste-page-parent.md` ; « Jouer » ; sa page revue, installable et absente de la copie), le jeu ouvert seul (`/jeu-physique/index.html`, sans bouton de retour), une élève depuis l'exerciseur (« Oui, c'est le mien », bouton de retour), un élève qui répond « Non » : partout « Prêt à jouer sans réseau », la copie complète, la portée « / » du service worker, Chrome sans erreur d'installabilité, le bouton « Installer le jeu sur cet appareil » ; sans réseau, le manifeste, les icônes et le jeu viennent de la copie ; deux photos dans `captures/` (`installable-direct.png`, `installable-exerciseur.png`) |
| `pre-version.py` | **l'essai de fumée de la pré-version V2** (20/12/2026, `PROCHAINE-TRANCHE.md` partie D) : le **vrai serveur de l'appli** (`serveur_hors_ligne.mjs`, port 4179) et le jeu compilé (`npm run build` d'abord) ; zoe (2nde, comme Côme) : « Oui, c'est le mien », « Aujourd'hui » propose la première étape de 2nde (calculée par le jeu, sous Node) et « Commencer » l'ouvre, « Ma séance » et une réponse, la carte gagnée dans « Mon album », le lendemain (horloge de Playwright) « Revoir » et « Je savais », l'autre discipline, une étape sans réseau qui part au retour (H3) ; le parent fait « Repartir de zéro » pour zoe (le nom retapé), puis l'appareil de zoe repart de zéro (découverte, rien à revoir, album vide, rien redéposé) ; leo (4e) et noe (CM2) : leur première découverte, « S'entraîner » vers les séries, aucune étape de première dans la liste (46 vérifications) |
| `serveur_intermittent.py` | **le serveur intermittent** (20/12/2026, la synchro pour un serveur allumé un jour par semaine ; `journal/2026-12-20-synchro-serveur-intermittent.md`) : le **vrai serveur de l'appli** (`serveur_hors_ligne.mjs`, port 4178, avec `JOURNAL_DES_DEMANDES=1` : le serveur écrit les demandes à l'API, que Playwright ne voit pas toujours sous le service worker) et le jeu compilé (`npm run build` d'abord) ; zoe rattachée, la copie prête, `/api/etat` sans session, « Synchronisé le… » en bas de « Ta séance » ; le serveur arrêté, une porte jouée, « Hors ligne depuis le… » ; une nouvelle version posée, le serveur relancé, et **on ne touche plus à rien** (ni rechargement, ni retour sur l'onglet, ni réseau) : la sonde le trouve, la synchronisation suit (`/api/etat`, `/api/compte`, `/api/journal`), le fait arrive dans le journal de zoe, « Une nouvelle version du jeu est prête… » et le service worker neuf attend ; dist/ remis à la fin (15 vérifications) |
| `revision.py` | **la révision** (REVISION.md, tranche A2), en avançant l'horloge du navigateur : une carte gagnée le mercredi, « Rien à revoir » le jour même ; le jeudi « Tes cartes du jour : 1 », le recto et sa consigne, « Retourner », le verso et ses trois boutons de même taille et de même couleur, « Je savais », « On la revoit dans trois jours. », « C'est tout pour aujourd'hui. » ; rien le vendredi ni le samedi ; le dimanche la revoilà, quittée sans répondre elle reste due, « Je ne savais plus », « On la revoit demain. » ; le lundi la revoilà, « À moitié » ; l'écran large (les trois boutons côte à côte) ; deux cartes, une par écran, la plus ancienne d'abord, « Carte suivante ». `--dev` : avec le serveur de développement déjà allumé |
| `mon-album.py` | **« Mon album »** (19/12/2026, V2-C) : un carnet qui a gagné des cartes sur deux îles, `#mon-album` : le titre, le bilan, deux sections dans l'ordre du catalogue, les anciennes cartes et les briques gagnées, une carte et une brique ouvertes en grand ; sur un ordinateur ; depuis « Aujourd'hui » et retour ; l'album vide. Photos dans `essais/captures/mon-album-*.png`. `--dev` : avec le serveur de développement déjà allumé |
| `tableau_de_bord.py` | **le tableau de bord du parent** (19/12/2026, V2-F) : lance `serveur_tableau_de_bord.mjs` (l'appli sur 127.0.0.1:3998, des données jetables, un parent d'essai et deux élèves fictifs), entre comme parent : la semaine d'alix (trois chiffres, la ligne, les découvertes, les îles, croisé en construction), l'inventaire replié, noa à zéro, le sombre. Photos dans `essais/captures/tableau-de-bord-*.png` |
| `regarder.py` | (un outil, pas un banc : il attend une adresse) photographie une page (une carte, une étape, une page de l'appli locale) dans `essais/captures/` : les yeux de l'usine locale (`USINE-LOCALE.md`) |
| `jouer_air1.py` | l'étape 1 de l'île « Le poids de l'air », « Le verre retourné » : les sept écrans, les trois paris, le verre penché à la réglette, le doigt levé, les trois nombres calculés par Giac (38,5 cm², 39,8 kg, 385 g), la fiche d'origine, le titre qui change à la trouvaille, le retour à l'accueil |
| `jouer_m4_volume.py` | l'essai de vue en volume de M4 : la lampe et le mur en trois dimensions |
| `jouer_a1.py` | la station A1 du parcours analytique (prototype) : page de calcul, tableur, graphique, reprise, annonces à Giac, témoin |
| `jouer_a2.py` | la station A2 (prototype) : la règle puis la formule dans le tableur (cos, sin, racine), les flèches, quatre annonces à Giac, deux défis |
| `jouer_b3.py` | la station B3 (prototype) : le support tenu à la main, la feuille de 200 lignes, la courbe point par point, le frottement, la surface |
| `jouer_labo.py` | l'atelier des formules (zone Chimiodex), ouvert par la première étape du laboratoire : les dix-neuf défis écrits avec les tuiles, puis au clavier ; le piège « aucune » ; la paillasse des gants après une formule fausse (accrocher au doigt et au clavier, liaison double, le gant qui reste en l'air, le retour à la formule restée écrite) ; la règle de Lavoisier et le coup de pouce ; le glucose ; la mémoire de l'avancée ; la réponse visible sans faire défiler ; la vraie carte gagnée, qui se retourne, et le compte des cartes |
| `jouer_chimiodex.py` | les cartes et la collection (zone Chimiodex, prototype) : les cinq cartes de départ et les autres face cachée ; une carte ouverte, retournée au doigt, au bouton, au clavier ; une carte gagnée qui arrive dans l'album et y reste ; les 49 cartes ouvertes une par une, pour vérifier le dessin, les polices et qu'aucun texte ne dépasse ; la molécule en 3D d'une carte : elle tourne seule, puis à la souris, au doigt et au clavier, le bouton sous la carte ramène le dessin, une carte de lignée s'ouvre sur son dessin, et « moins d'animations » la laisse immobile |
| ~~`jouer_ocean.py`~~ | **retiré le 25/12/2026** (la recette de la V2) : écrit en novembre et décembre, il comptait le contenu d'alors (îles, étapes « en construction », mers, cartes, dessins au format d'avant la brique) et ouvrait la carte comme accueil ; depuis, les portes (14/12) puis « Aujourd'hui » sont l'accueil, le monde a un seul zoom (22/12), la mer appliquée est venue, des îles se jouent au moule. Ce qu'il gardait est tenu ailleurs : `un_seul_monde.py` (le monde, le zoom, la place gardée), `jouer_moule.py` et `jouer_parts.py` (les étapes), `mon-album.py` (les cartes), les essais du catalogue dans `npm test` (les comptes) |
| ~~`jouer_nombres.py`~~ | **retiré le 25/12/2026** (la recette de la V2) : écrit en novembre et décembre, il comptait le contenu d'alors (îles, étapes « en construction », mers, cartes, dessins au format d'avant la brique) et ouvrait la carte comme accueil ; depuis, les portes (14/12) puis « Aujourd'hui » sont l'accueil, le monde a un seul zoom (22/12), la mer appliquée est venue, des îles se jouent au moule. Ce qu'il gardait est tenu ailleurs : `un_seul_monde.py` (le monde, le zoom, la place gardée), `jouer_moule.py` et `jouer_parts.py` (les étapes), `mon-album.py` (les cartes), les essais du catalogue dans `npm test` (les comptes) |
| ~~`jouer_formes.py`~~ | **retiré le 25/12/2026** (la recette de la V2) : écrit en novembre et décembre, il comptait le contenu d'alors (îles, étapes « en construction », mers, cartes, dessins au format d'avant la brique) et ouvrait la carte comme accueil ; depuis, les portes (14/12) puis « Aujourd'hui » sont l'accueil, le monde a un seul zoom (22/12), la mer appliquée est venue, des îles se jouent au moule. Ce qu'il gardait est tenu ailleurs : `un_seul_monde.py` (le monde, le zoom, la place gardée), `jouer_moule.py` et `jouer_parts.py` (les étapes), `mon-album.py` (les cartes), les essais du catalogue dans `npm test` (les comptes) |
| `jouer_parts.py` | les cinq étapes du primaire de l'île « Les parts du gâteau », jouées à la suite depuis la liste : six coups de couteau donnés à la main, le coupe-gâteau, les parts glissées sur celles de la voisine, la bande pliée et touchée, les élèves rangés en équipes ; à chaque défi une erreur exprès, puis la bonne réponse ; la trouvaille, la carte gagnée et retournée, la porte ; le parcours gardé par l'appareil ; le raccourci d'adresse vers les défis d'une étape |
| `interroger_giac.py` | envoie à Giac les commandes des lignes de la vague et du feu, et imprime ses réponses |
| `jouer_moule.py` | les étapes faites au moule : la scène, le pari, les gestes, les trois défis avec une erreur exprès, la trouvaille, la carte gagnée et la porte ; une île ou une étape par argument, `--dev` pour le serveur de développement (voir `MOULE.md`, 6) |
| `imprimer_cartes.py` | la page « Cartes à imprimer » : une île choisie, ses deux feuilles de 297 × 210 mm, les cartes comptées, aucun verso qui déborde ; puis le PDF qu'obtiendrait le parent, dans `essais/vues/cartes-<île>.pdf` (deux pages A4 couchées ; ses pages et son format se vérifient par `pdfinfo`, de Poppler : sans lui, le script le dit et saute ces deux vérifications) |
| `photographier_regions.py` | photographie chaque région de la carte, en portrait et en paysage, dans `essais/vues` |
| `planche.py` | colle plusieurs photos d'écran côte à côte, sur une même image (un outil, pas un banc : il attend ses arguments) |
| `commun.py` | ce que tous les scripts partagent : les chemins, le serveur, le navigateur |
| `testeur/` | le **testeur élève** : son banc (un Chrome qui reste ouvert sur le site en ligne, connecté avec le compte `test`, et qu'il pilote commande par commande : lire, toucher, glisser, photographier), la définition de l'agent, son lanceur, sa garde et son contrôle ; voir `testeur/LISEZ-MOI.md` |

Les épisodes 1 à 7 et la ligne de l'eau n'ont pas de script.

## Les photos d'écran

Chaque script range des photos de la page entière dans `essais/vues/` (par exemple `v3-7b-un-fuseau.png`). Ce dossier n'est pas enregistré par Git : les photos se refabriquent.

Pour en regarder plusieurs d'un coup :

```
cd vues
python ../planche.py v3-planche 4 v3-1a-vibre.png v3-2b-fort.png v3-5c-tableau.png v3-7b-un-fuseau.png
```

## Quand une ligne dit `False`

Le plus souvent, un texte de l'épisode a été réécrit : le script cherche encore l'ancienne phrase. Il faut alors corriger la phrase cherchée dans le script, après avoir vérifié sur la photo que l'écran est bon.

Si un bouton est introuvable, le script s'arrête avec une erreur de Playwright (`Timeout`) : un bouton a changé de nom, ou l'étape précédente ne s'est pas terminée.

Dans les scripts, les endroits touchés sur un dessin sont calculés à partir des mesures de ce dessin (rappelées en commentaire : largeur, origine, échelle). Si un dessin change de mesures, il faut les reporter dans le script.

## Ce qui est connu

- Selon le navigateur, la ligne `ERREURS` peut signaler `favicon.ico` introuvable (erreur 404). C'est le navigateur qui réclame de lui-même cette petite image, que le jeu n'a pas ; ce n'est pas une erreur du jeu. `jouer_a1.py` l'écarte.

- `jouer_m1.py`, `jouer_m2.py` et `jouer_v1.py` signalent une erreur 404. Vérifié le 22 novembre 2026 : l'adresse demandée est `/favicon.ico`, l'icône du site, que le jeu ne fournit pas. Ce n'est pas un défaut du jeu. Seuls ces trois scripts la signalent parce qu'eux seuls écoutent les messages de la console du navigateur ; les autres n'écoutent que les erreurs de la page.
- Les scripts ont été écrits et vérifiés sous Linux, le 22 novembre 2026. **Ils n'ont pas été essayés sous Windows.** `commun.py` prévoit Windows (le nom de `npx`, l'arrêt du serveur, la recherche de Chrome), mais cela reste à vérifier.
- Si `npm run dev` ou un autre serveur occupe déjà le port 4174 (ou 5173 pour `interroger_giac.py`), le script s'arrête en le disant.
- Depuis le 26 novembre 2026, un script refuse de démarrer si un serveur répond déjà sur son port (`Un serveur répond déjà à …`). Avant cette date, sous Linux, chaque script laissait son serveur allumé en partant, et le script suivant lui parlait sans le savoir : il pouvait jouer le jeu d'un autre dossier. `commun.py` arrête maintenant le serveur pour de bon.
- Depuis le 22 novembre 2026, le jeu s'ouvre sur la carte. Les scripts des épisodes ouvrent donc l'adresse avec `#liste`, qui montre la liste en colonne pour laquelle ils ont été écrits. Depuis le 14/12, l'accueil est les portes : `jouer_m1_suite.py` et `jouer_m2_suite.py` rouvrent la liste par son adresse (`#liste`) à la fin (recette du 25/12/2026).
- Les scripts écrivent dans le carnet du navigateur d'essai (le parcours du joueur, ses cartes). Ce navigateur est jetable : rien ne touche votre propre navigateur.
- `jouer_m4_volume.py` a besoin que le navigateur sache dessiner en 3D (WebGL). Chrome le fait par logiciel quand la machine n'a pas de carte graphique ; c'est plus lent, d'où des attentes plus longues dans ce script.
