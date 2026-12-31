# L'établi des modèles, deuxième tranche : les trois établis à l'écran — 31 décembre 2026

Branche `etablis-a-l-ecran`, partie de `main` à `09c2c90`. Brief de claude.ai `TRANCHE-ETABLIS-A-L-ECRAN.md`,
décidé par Jérôme le 31/12. **Ni fusionnée ni en ligne : Jérôme décide.**

Noté aussi : **la première tranche (les noyaux, PR #131) est fusionnée par Jérôme le 31/12 (`09c2c90`), pas en
ligne.** En ligne : toujours `d2a6a59`.

## Ce qui entre

Les trois pages prototypes (le canon, l'onde, les électrons) sont portées dans le jeu : mêmes parties dans le
même ordre, mêmes textes, mêmes réglages, mêmes nombres. L'habillage est celui du jeu ; tout calcul passe par
`src/physique/`. **Seul un compte relecteur voit l'entrée.**

- **Le chemin de Jérôme** : à l'arrivée dans le jeu, sous l'interrupteur de relecture, un bouton « L'établi des
  modèles — en relecture » ; un toucher ouvre le sommaire des trois établis, un second ouvre l'établi.
- **Quatre adresses** : `#etabli` (le sommaire), `#etabli-canon`, `#etabli-onde`, `#etabli-electrons`.
- **« Commenter l'écran »** dit sur quel établi on est : `ecran:etabli-canon`, `ecran:etabli-onde`,
  `ecran:etabli-electrons`, et `ecran:etabli` sur le sommaire.

## Ce que j'ai décidé (§ 7 du brief)

- **Le découpage.** Un dossier neuf, `jeu-physique/src/etabli/`, 32 fichiers, de quatre sortes et non trois :
  - *les textes* (`contenu-canon.js`, `contenu-onde.js`, `contenu-electrons.js`, `etablis.js`) : des données, aucun
    import ;
  - *les lectures* (`lecture-canon.js`, `lecture-onde.js`, `lecture-electrons.js`) : **les seuls fichiers du jeu
    qui importent un noyau**, chacun le sien ; purs, essayés par vitest ; tout nombre rendu est dans un objet
    `{ valeur, unite }` ;
  - *les dessins* (`dessin-canon.js`, `dessin-onde.js`, `dessin-electrons.js`) : ce que le brief ne nommait pas.
    Ils tracent sur un canevas ce que la lecture leur donne, déjà mis à l'échelle ; aucune physique. Les sortir des
    vues tient la promesse « aucune formule dans une vue » ;
  - *les vues* (`.svelte`) : les pièces du gabarit écrites une fois (`Cadre`, `Carte`, `Questions`, `Choix`,
    `Curseur`, `Toile`, `Legende`, `Jauge`, `Mesures`, `Preuves`, `Marches`, `Demontre`), les trois écrans
    (`EtabliCanon`, `EtabliOnde`, `EtabliElectrons`), `Sommaire`, `Etabli` et `RaccourciDeLEtabli`.
  Plus `ecrire.js` (écrire un nombre à la française avec son unité), `calme.js` et `lieu.svelte.js`.
- **L'ordre des parties** est celui de chaque prototype, y compris là où les trois diffèrent (les électrons n'ont
  pas de questions mais trois scènes à onglets ; l'onde a son échelle des marches avant ses preuves).
- **L'endroit du raccourci** : sous l'interrupteur de relecture, sur les deux écrans d'arrivée (les portes, où
  arrivent `jerome` et `test`, et « Ta séance », où arrive un élève relecteur qui a une classe). Même condition
  que la poignée « Commenter l'écran » (`laPoigneeExiste` : le droit **et** l'interrupteur allumé). Les adresses
  ne sont pas gardées, comme `#repere` : un élève qui la tape ouvre l'établi, sans raccourci ni poignée.
- **L'item de relecture** : la forme `ecran:<clé>` que le serveur accepte déjà. Ni le serveur ni `commun/` ne
  changent ; le bandeau écrit donc la clé brute, « Écran · etabli-canon ».
- **Les canevas** : à plat, une pièce `Toile` qui suit la largeur et la densité de l'écran ; le texte du canevas
  est dans la police du jeu. Pas de three.js.
- **Les couleurs.** Celles du jeu tombaient juste pour deux origines sur trois : *mesuré* en `--lue`, *calculé*
  en `--calculee` ; *démontré* reste à l'encre, et le mot est toujours écrit, la couleur ne porte jamais seule
  le sens. Le fantôme prend `--admise`. Seules deux teintes de décor sont propres à l'établi (le sol, le ciel).
- **Moins d'animations.** Le jeu n'a pas de règle commune (chaque écran a sa règle CSS). J'ai gardé celle des
  prototypes : rien ne bouge seul. Le canon ne joue pas le film et dit « Durée du vol dans le modèle : … » ;
  l'onde avance de 0,01 s et les électrons de 0,25 fs à chaque appui (le bouton le dit).
- **L'avis des nouveautés de la visite guidée** ne parle pas de l'établi : il se fabrique à partir des îles,
  étapes, cartes, figures et notions, et l'établi n'en ajoute aucune. C'est voulu : rien n'est annoncé à un enfant.
- **Rien au journal du joueur**, rien dans les notions, cartes, parcours ou étapes ; aucun lien depuis `ciel5` ;
  aucune dépendance ajoutée ; Giac n'est pas à l'écran.

## Les quatre changements de texte, et la réponse au § 6

Faits comme le brief les écrit : la ligne « prototype du 31 décembre » devient la mention « en relecture » ; la
phrase sur Giac (canon et onde) ; « Ces modèles suivants ne sont pas encore dans l'établi. » ; la face (111) du
nickel, avec sa source (arXiv 1307.6049) et le commentaire de `D` dans `src/physique/electrons.js`, seul
changement des noyaux.

**La barrière** : l'essai de `electrons.test.js` est aligné sur 3,5125 – 3,8125 nm, et mesure **85,44 %**, comme
claude.ai. Le 85,47 % de la première tranche avait une autre cause que le bord droit : 152 × 0,025 vaut
3,8000000000000003 en machine, donc « à droite de 3,8 » : la dernière case de la barrière était comptée dans
la part passée. Avec des bords posés entre deux cases, plus aucun arrondi ne décide.

## Les essais

- **vitest** : `src/etabli/etabli.test.js`, 31 essais (l'écriture des nombres, le contenu, les lectures contre
  les noyaux avec **tous les nombres du tableau du § 5.1, dans ses bornes**, les unités sur un balayage : 96
  réglages du canon, 252 de l'onde, les trois scènes des électrons). `src/physique/frontiere.test.js` dit
  maintenant : seul `src/etabli/` importe `src/physique/` ; dans ce dossier seules les lectures, chacune son
  noyau ; les modules `.js` n'importent que `../physique/` et leurs voisins ; aucune vue ni aucun dessin ne
  contient de calcul pas à pas. **`npm test` : 6 193 verts** (commun 110, appli 840, jeu 5 243).
- **L'essai des unités a trouvé un défaut**, corrigé : quand la chaîne ne laisse plus passer l'onde (vibreur
  au-dessus de la coupure), l'écart de la jauge valait `Infinity`. La lecture rend maintenant « pas d'écart » ;
  la phrase, elle, le disait déjà en mots.
- **Le banc `essais/etabli.py`**, à 390 × 844 et 384 × 694, les huit points du § 5.2 : **136 vérifications, toutes bonnes**, aucune erreur de console.
  Le balayage touche les 96 réglages du canon, 282 écrans de l'onde, chaque bouton des électrons.
- **Les six captures** du brief, refaites dans le jeu : `journal/2026-12-31-etablis-a-l-ecran/`.
- Bancs voisins relancés, sans rien de raté : la relecture (`relecture.py`), la visite guidée (`visite_guidee.py`), l'écran des portes (`un_seul_monde.py`, 27 sur 27).

## Les mesures (§ 5.3)

Chromium du serveur, écran de 390 px, processeur normal puis ralenti quatre fois. Du toucher à l'image suivante.

| Geste | Normal | Ralenti 4 fois |
|---|---|---|
| Canon, question 3 : un tour d'orbite (10 129 points) | 27 à 50 ms | 65 à 121 ms |
| Canon, question 4 : la rosace, trois tours | 49 à 88 ms | 178 à 244 ms |
| Onde, 40 masses avec vibreur et rappel : régler | 30 à 40 ms | 72 à 152 ms |
| Onde, 40 masses avec vibreur : « Sauter 1 s du modèle » | 111 à 128 ms | **380 à 487 ms** |
| Onde, 40 masses avec vibreur : une image du film | 17 ms (60 par seconde) | 22 ms, au pire 36 |
| Électrons, 320 cases devant la barrière : régler | 21 à 30 ms | 47 à 64 ms |
| Électrons, 320 cases devant la barrière : une image du film | 17 ms | 17 ms, au pire 50 |
| Électrons, 1 000 électrons d'un coup | 16 à 29 ms | 39 à 69 ms |

- **Aucun réglage ne fige plus de 0,25 s**, même ralenti quatre fois (le plus lourd : la rosace, 0,24 s au pire).
- **Un bouton dépasse** : « Sauter 1 s du modèle », 40 masses, 0,38 à 0,49 s sur un processeur ralenti quatre
  fois. C'est une seconde entière de modèle calculée d'un coup. **Je n'ai pas allégé le modèle**, comme demandé.
- Les films tiennent 60 images par seconde en vitesse normale ; ralentis quatre fois, 37 à 46 images par
  seconde pour le canon et l'onde. Le temps du modèle suit l'horloge, pas le nombre d'images.
- **Poids ajouté à la copie hors ligne** : 102 Ko (32,27 → 32,37 Mo), 35 Ko une fois compressé. Toujours
  253 fichiers : l'établi est dans le fichier du jeu, aucun fichier neuf.

## À relire par Jérôme et claude.ai

Rien n'a été corrigé en silence. Ce qui mérite un regard :

1. **« fabriqués par la page »** : trois phrases des électrons, reprises à la lettre, parlent encore de « la
   page » (« Les impacts […] sont fabriqués par la page », deux fois, et « Les lectures de ton détecteur sont
   fabriquées par la page »). Dans le jeu, ce n'est plus une page. Laissées telles quelles.
2. **Unités ajoutées sur les dessins**, parce que le brief veut une unité à chaque nombre : « 0 cm » sur l'axe
   de l'onde, « 0 nm » et « 8 nm » sous la scène 3, « 0,10 nm » et « 0,20 nm » sur la courbe des relevés (le
   prototype écrivait « λ (nm) » en tête d'axe et des nombres nus).
3. **L'origine des preuves** est écrite en étiquette (mesuré, démontré, calculé) ; quand la phrase du prototype
   commence déjà par « Mesuré : », le mot se lit deux fois.
4. **Le bandeau de relecture écrit « Écran · etabli-canon »**, la clé brute : un titre en clair demanderait de
   toucher à `commun/`, que le brief interdit.
5. **Deux boutons flottants du jeu restent sur l'établi** : la calculatrice (à gauche) et la poignée de
   relecture (à droite). Ils passent sur les dessins quand on fait défiler. Le banc vérifie qu'aucun bouton de
   l'établi n'est recouvert une fois amené au milieu de l'écran. « Salle d'arcade » n'y paraît pas.
6. **Les boutons − et + d'un curseur se grisent aux bornes** (le prototype les laissait actifs, sans effet).
7. **La source arXiv** est écrite entre guillemets français, « A proper understanding… », comme le reste du jeu.
8. **« Sauter 1 s du modèle »** fige 0,4 à 0,5 s sur un appareil lent (voir les mesures). À décider : le laisser,
   ou le découper en plusieurs images — ce qui ne change pas le modèle, mais sort du portage à l'identique.
9. **Le serveur d'essai** (`essais/serveur_commentaires.mjs`, pas le vrai serveur) reçoit des comptes en plus
   par `COMPTES_EN_PLUS`, pour que le banc ait des élèves de primaire, de collège et de lycée.

## Suite

Jérôme essaie sur son téléphone, puis fusionne et met en ligne s'il le veut. La troisième tranche attend son brief.
