# Les dessins qui se jouent — 31 décembre 2026

Branche `dessins-qui-se-jouent`, partie de `main` à `1b55b2f` (la première PR, #127, fusionnée par Jérôme
le 31/12). Seconde PR du brief `TRANCHE-CARTES-DE-NOTION-COMPLETE.md` (partie 4), faite sur le serveur à sa
demande. **Ni fusionnée ni en ligne : Jérôme décide.**

## Ce qui entre

- **54 cartes dont le dessin vit, en une seule PR** (pas de coupe par matière) : 42 se jouent avec des
  boutons ou au doigt, dont les trois molécules d'`amines-amides` ; 12 figures se tournent (deux mailles de
  cristal, le cube coupé, le globe, huit scènes de l'espace).
- **Sur la carte ouverte en grand, et là seulement.** La vignette de l'album et le papier gardent le dessin
  fixe de la première PR, sans bouton.
- **Jouer avec un dessin n'est pas jouer une étape.** Une partie n'écrit rien : ni au journal du jeu, ni sur
  l'appareil. La carte reste grise, rien n'entre en révision. Refermée puis rouverte, elle repart du début.
- Le brief et le dossier `tranches-en-attente/cartes-de-notion/` sont retirés, comme le brief le demande.
  L'artefact de relecture (`artefact-de-relecture.html`) reste dans l'histoire du dépôt : `git show
  1b55b2f:tranches-en-attente/cartes-de-notion/dessins-qui-se-jouent/artefact-de-relecture.html`.

## Comment c'est rangé

- `jeu-physique/src/ocean/jeux/`. **Sept familles**, une par fichier, que le jeu ne charge qu'à l'ouverture
  d'une carte qui en a besoin : `famille-metiers` (4 jeux), `-maths` (6), `-mouvement` (6), `-froid` (5),
  `-ondes` (9), `-chimie` (11), `-espace` (les 12 figures). Les cinq fichiers de scènes du brief y sont
  entrés **tels quels** (`scenes-*.js`).
- **Un jeu est un objet de fonctions pures** (le moule est dit dans `outils.js`) : `depart`, `faire` (un
  bouton), `tenir` (une touche qu'on tient), `glisser` (le doigt), `avancer` (le temps), et `voir`, qui rend
  la phrase, les boutons enfoncés et **ce qu'il faut changer dans le dessin**, élément par élément. Aucun
  jeu ne touche à la page : on les essaie sans navigateur.
- **Un seul endroit branche** : `partie.svelte.js` (l'état d'une partie), `DessinQuiSeJoue.svelte` (le
  dessin, la boucle, le doigt, les flèches) et `CommandesDuDessin.svelte` (les boutons, la phrase). Ils ne
  savent rien d'aucun jeu. La brique reçoit une prop de plus, `joue`, que `BriqueQuiGlisse` met sur la carte
  du milieu.
- La fabrique écrit deux fichiers de plus : `jeux-de-notion.js` (quelle carte a quel jeu, 2 Ko, dans le jeu
  de tous les écrans) et `mailles-de-notion.js` (les données des 12 figures, chargé avec leur famille).
  Source : `outils/ocean/sources/jeux-de-notion.json`, le `jeux.json` du brief, inchangé.
- La page de l'artefact n'est pas recopiée : ses 42 fonctions `brancher…` lisaient et écrivaient la page en
  même temps qu'elles calculaient. Les calculs et **les phrases, mot pour mot**, sont repris.

## Deux écarts avec l'artefact, à relire par Jérôme

1. **De vrais boutons sous la brique, pas les boutons dessinés.** Dans l'artefact, un bouton dessiné fait
   32 unités de haut dans un cadre de 320 : sur un téléphone, 24 px à peine. Le brief demande 44 px. Les
   boutons dessinés (`<g data-choix>`) restent donc cachés, et de vrais boutons portent **leurs mots**, lus
   dans le dessin, sous la brique, avec la phrase. 122 boutons, tous de 44 px au moins.
2. **Le cadre du dessin joué est coupé sous la scène** (158 de haut au lieu de 200, le plus souvent) : la
   bande où les boutons étaient dessinés serait restée vide. La vignette, elle, garde le cadre entier.

Les touches Marche et Arrêt du montage qui se maintient répondent au doigt **dans le dessin**, comme dans
l'artefact (on appuie, on tient, on relâche), et aussi par trois boutons sous la brique, pour le clavier :
Entrée ou Espace, tenue.

## Ce que le brief demandait, point par point

| Demande | Fait |
|---|---|
| Un module par famille, chargé seulement à l'ouverture d'une carte qui joue | sept fichiers de 6 à 36 Ko (111 Ko en tout) ; un essai vérifie qu'aucun écran ne les importe en dur |
| Fonctions pures pour les scènes, un seul composant pour les brancher | oui ; la partie, le dessin et les commandes sont trois petits fichiers pour un seul branchement |
| Boutons sur la carte en grand ; vignette et impression fixes | oui ; à l'impression, les commandes sont masquées |
| Au doigt et au clavier, 44 px | oui ; les figures tournent au doigt et aux quatre flèches |
| Une phrase qui dit ce qui vient de changer | sous les boutons, annoncée (`aria-live`) |
| Arrêt des minuteries quand on ferme la carte | la boucle s'arrête à la fermeture, **et quand on retourne la brique**, et quand le jeu s'arrête de lui-même |
| Moins d'animations si l'appareil le demande | rien ne tourne tout seul ; un bouton qui lance un mouvement en montre **le résultat, d'un coup** |
| La carte reste grise, rien n'entre en révision | oui (banc : le journal du jeu ne reçoit que « carte lue ») |
| Un essai par scène | 54 essais, un par carte : tous les états du jeu parcourus, chacun rend un SVG valide ; et 27 essais de calcul |

## Les essais

- `src/ocean/jeux/jeux.test.js`, **94 essais**. Pour chaque carte, on parcourt les états du jeu (chaque
  bouton, chaque touche, le doigt, le temps, jusqu'à 160 états) : balises fermées, aucun « NaN », aucun
  dégradé appelé qui manque, aucun élément visé qui n'existe pas dans le dessin, les boutons du jeu sont
  ceux du dessin. Les calculs sont accrochés au texte des cartes là où la carte donne le chiffre (0,643
  pour la toile, 230 V et 325 V, « dix fois plus de base : une unité au-dessus », « c'est Arrêt qui gagne »).
- `essais/dessins_qui_se_jouent.py`, le banc du navigateur à 390 px : **27 vérifications**. Les 54 cartes
  ouvertes une à une, les 122 boutons essayés (un sur deux au clavier), les 13 figures tournées au doigt et
  aux flèches ; l'arrêt des boucles ; moins d'animations ; le journal du jeu ; la vignette ; l'impression ;
  hors ligne, une carte jamais ouverte se joue (les familles sont dans la copie).
- **Un défaut trouvé par les essais, corrigé** : avec moins d'animations, le disjoncteur ne coupait jamais.
  Son délai (1,6 s) joué d'un coup, par soixantièmes, tombait un cheveu avant le compte.

Le tout, le 31/12 : `npm test` vert (commun 110, appli 840, jeu **5 128**). Bancs du navigateur, sur le jeu
rebâti : `dessins_qui_se_jouent.py` 27 sur 27 ; `cartes_de_notion.py` 57 sur 57 ; `mon-album.py` tout est
vrai ; `jouer_hors_ligne.py` 43 sur 43 ; `visite_guidee.py` et `relecture.py` sans raté.

## Le poids

| | Avant (`1b55b2f`) | Après |
|---|---|---|
| `dist/` | 32 129 797 octets | 32 328 546 (+ 199 Ko) |
| le jeu de tous les écrans (`jeu-*.js`) | 3 332 409 | 3 343 722 (+ 11 Ko) |
| les sept familles, à la demande | | 110 960 en tout |
| la copie hors ligne | 245 fichiers | 253 |

## Ce qui reste à Jérôme

- **Relire les deux écarts** ci-dessus : les boutons sous la brique, le cadre coupé.
- **Douze boutons redisent le choix déjà pris** à l'ouverture (« œil normal », « 50 », « sec »…) : ils sont
  enfoncés, et les toucher ne change rien. C'est le comportement de l'artefact.
- Aucun texte de carte récrit, aucune clé renommée, aucun champ « validee » touché, aucune étape créée.
  Les phrases des jeux viennent de l'artefact ; je n'en ai corrigé aucune. Une seule retouche de forme :
  l'espace devant « : » ne se coupe plus en fin de ligne.
- `brique.py` : toutes ses vérifications de la brique passent, puis il cale à sa partie 7, la planche
  `#ocean-cartes`, qui met plus de 10 s à s'ouvrir sur le serveur. C'est le défaut déjà noté à la première PR
  (mesuré 26,8 s sur `main` d'avant), pas un effet de cette branche.

![Le triangle du feu, deux côtés retirés](2026-12-31-dessins-qui-se-jouent/triangle-du-feu.png)
![L'œil et son verre : deux rangées de boutons](2026-12-31-dessins-qui-se-jouent/defauts-de-l-oeil.png)
![Le montage qui se maintient](2026-12-31-dessins-qui-se-jouent/fonctions-logiques-industrielles.png)
![La maille du sel, qu'on tourne](2026-12-31-dessins-qui-se-jouent/etat-cristallin.png)
![Une carte lue : grise, et elle se joue encore](2026-12-31-dessins-qui-se-jouent/lue.png)
