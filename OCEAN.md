# L'océan dans le jeu

Ce document complète `CARTE.md`, `CARTE-MAQUETTE.md` et `LIGNE-AIR.md`.
Version 1 du 1er décembre 2026. Branche `ocean-du-primaire`.
État : **l'océan s'ouvre depuis la carte. On y voit les quatre mers, les archipels, les îles, leurs étapes et leurs cartes. Aucune nouvelle étape ne se joue.** Les choix de Claude sont listés en section 7, à valider par Jérôme.
Note du 2 décembre 2026 : le premier archipel, « Les Nombres », est dessiné sur la carte du jeu. Six îles, 47 étapes, toutes en construction. Le même jour, le deuxième, « Les Formes » : trois îles, 30 étapes, toutes en construction. Les comptes de ce document sont à jour de cette date. Le détail est dans `CARTE-MAQUETTE.md`, sections 13 et 14.
Note du 2 décembre 2026, au soir : sur l'île « Les parts du gâteau », les cinq étapes du primaire se jouent. Cinq cartes de plus peuvent se gagner. Voir `LIGNE-PARTS.md`.
Note du 4 décembre 2026, tard : **les 23 cartes du collège de l'archipel « Les Nombres » sont écrites au cran 2** (`outils/ocean/sources/college-1.js`), en attente de la relecture de Jérôme. L'océan compte 129 cartes. Leurs étapes restent en construction : une carte du collège ne fait pas jouer son étape tant que sa fiche n'est pas écrite (`chantiers.js` ne retient que les cartes « P »). Voir `COLLEGE-ET-LYCEE.md`, § 8.
Note du 7 décembre 2026, suite : **les lanternes des îles de l'océan** (`src/carte/liens-de-l-ocean.js`, journal § 37) : 91 liens déduits des routes, des ponts et des voisines ; aucune île de l'océan sans lanterne. Pas en ligne.
Note du 7 décembre 2026 : **la seconde, en physique-chimie** (`SECONDE.md` § 6). Une île nouvelle, « Le tambour » (le son, sept étapes, `preparee`), cinq étapes du lycée au bout de La chute, du Chaud, du Circuit (deux) et du Rayon ; 53 îles, 540 étapes ; la région des Ondes élargie. Et une proposition pour les cartes du lycée, `CARTES-POKEMON.md` : des lignées, une pastille ou un pont au verso.
Note du 6 décembre 2026 : **la seconde, en maths** (`SECONDE.md`). Une île nouvelle, « La boîte noire » (les fonctions), sans carte encore : la fabrique garde une île marquée `preparee` dans sa source. Douze étapes du lycée au bout de neuf îles. 52 îles, 528 étapes, toujours 259 cartes. Premier parcours écrit : `src/parcours/seconde-maths.js`. Voir `COLLEGE-ET-LYCEE.md`, § 35.
Note du 6 décembre 2026, fin : **les 18 cartes du collège des sept îles sans primaire de la mer des machines** (`college-14.js` : serveur 3, site 3, donnees 2, crm 2, erp 2, chemin 2, ia 4), et **les sept îles posées sur la carte**, avec une région nouvelle, Les Applications. 259 cartes, 153 du collège, 51 îles sur la carte, 507 étapes. Refs : Pokémon, Animal Crossing, Qui est-ce ?. **Toutes les étapes du collège de l'océan ont leur carte.** Voir `COLLEGE-ET-LYCEE.md`, § 21.
Note du 6 décembre 2026, suite : **les 16 cartes du collège des six îles sans primaire de la mer d'école** (`college-13.js` : pente 2, roue 1, tableau 6, douzaine 1, rouille 5, carbone 1), et **les six îles posées sur la carte du jeu**, toutes leurs étapes en construction, un résumé par étape (`src/carte/iles/*.suite.js`). 241 cartes, 135 du collège, 44 îles sur la carte. Refs : Titanic, LEGO. Voir `COLLEGE-ET-LYCEE.md`, § 20.
Note du 6 décembre 2026 : **les 9 cartes du collège de l'archipel du Fil** (`college-12.js` : paquet 5, cadenas 4), oubliées du lot de la mer des machines. 225 cartes, 119 du collège. Ref : Among Us. Décision de Jérôme le même jour : **une île peut s'ouvrir au collège sans carte du primaire** (« ce jeu n'interdit pas des découvertes hors niveau ») ; les treize îles concernées arrivent ensuite. Voir `COLLEGE-ET-LYCEE.md`, § 19.
Note du 6 décembre 2026, dans la nuit : **les 12 cartes du collège de la mer des machines** (`college-11.js` : machine 3, python 5, mbot 4), les Ondes validées entre-temps. 216 cartes, 110 du collège : **toutes les îles du jeu ont leurs cartes du collège**. Refs : Minecraft, Mario Kart, Space Invaders. Les autres îles de la mer des machines restent dans la brume. Voir `COLLEGE-ET-LYCEE.md`, § 18.
Note du 5 décembre 2026, dans la nuit, pour finir : **les 3 cartes du collège de l'archipel « Les Ondes et la Lumière »** (`college-10.js`), les Réactions validées entre-temps. 204 cartes, 98 du collège : **les onze archipels de la mer d'école ont leurs cartes du collège**, sauf six îles sans carte du primaire (pente, roue, tableau, douzaine, rouille, carbone). Ref : Lucky Luke. Reste la mer des machines. Voir `COLLEGE-ET-LYCEE.md`, § 17.
Note du 5 décembre 2026, dans la nuit, encore : **les 5 cartes du collège de l'archipel « Les Réactions »** (`college-9.js`), la Matière validée entre-temps. 201 cartes, 95 du collège. Ref : Alien. Trois îles de l'archipel sans carte du primaire (douzaine, rouille, carbone) restent dans la brume. Voir `COLLEGE-ET-LYCEE.md`, § 16.
Note du 5 décembre 2026, dans la nuit, suite : **les 7 cartes du collège de l'archipel « La Matière »** (`college-8.js`), le Hasard et les Courbes validés entre-temps (la ref Thanos remplacée par Astérix sur « La moitié, toujours la moitié »). 196 cartes, 90 du collège, les neuf archipels de la mer d'école. Refs : Harry Potter, Apollo 13. « Le grand tableau » n'a pas de carte du primaire : ses six étapes du collège attendent. Voir `COLLEGE-ET-LYCEE.md`, § 15.
Note du 5 décembre 2026, dans la nuit : **les 8 cartes du collège des archipels « Le Hasard » et « Les Courbes »** (`college-7.js`), le Mouvement validé entre-temps. 189 cartes, 83 du collège, huit archipels sur neuf. Refs : Pokémon, Astérix. « La pente » et « La grande roue » n'ont pas de carte du primaire : leurs trois étapes du collège attendent. Voir `COLLEGE-ET-LYCEE.md`, § 14.
Note du 5 décembre 2026, tard : **les 13 cartes du collège de l'archipel « Le Mouvement »** (`college-6.js`), le Souffle validé entre-temps. 181 cartes, 75 du collège, six archipels. Refs : Pirates des Caraïbes, Dragon Ball, Wall-E, Star Wars. Voir `COLLEGE-ET-LYCEE.md`, § 13.
Note du 5 décembre 2026, soir : **les 10 cartes du collège de l'archipel « Le Souffle et la Braise »** (`college-5.js`), L'Inconnue validée entre-temps. 168 cartes, 62 du collège, cinq archipels. Refs : One Piece, Inoxtag, La Reine des neiges. Voir `COLLEGE-ET-LYCEE.md`, § 12.
Note du 5 décembre 2026, fin d'après-midi : **les 8 cartes du collège de l'archipel « L'Inconnue »** (`college-4.js`), L'Étincelle validée entre-temps. 158 cartes, 52 du collège. Refs : Fort Boyard, Pac-Man, Kaamelott. Voir `COLLEGE-ET-LYCEE.md`, § 11.
Note du 5 décembre 2026, après-midi : **les 9 cartes du collège de l'archipel « L'Étincelle »** sont écrites au cran 2 (`outils/ocean/sources/college-3.js`), les Formes ayant été validées entre-temps. L'océan compte 150 cartes, dont 44 du collège. Trois refs de plus : Jurassic Park, Minecraft, Retour vers le futur. Voir `COLLEGE-ET-LYCEE.md`, § 10.
Note du 5 décembre 2026 : **les 12 cartes du collège de l'archipel « Les Formes » sont écrites au cran 2** (`outils/ocean/sources/college-2.js`), en attente de la relecture de Jérôme. L'océan compte 141 cartes. Quatre d'entre elles portent une **ref** de culture populaire (Tetris, Indiana Jones, Jules Verne, le code Konami) : première application de la règle du § 5. Voir `COLLEGE-ET-LYCEE.md`, § 9.
Note du 4 décembre 2026 : **les 38 îles préparées sont dessinées sur la carte et on joue sur chacune.** Les 106 cartes du primaire peuvent toutes se gagner. Cent étapes sont jouées par un écran commun, le moule : voir `MOULE.md` et `CARTE-MAQUETTE.md`, section 16. Les étapes du collège et du lycée restent en construction.

---

## 1. D'où ça vient

L'ébauche « L'océan des notions » range les notions de sciences en îles : 82 îles, 183 cartes. Jérôme l'a validée le 1er décembre 2026, avec cette phrase : « Le jeu devra montrer les mers, puis les archipels, puis les îles. »

Le soir même, il a demandé de préparer toutes les îles qui ont des cartes du niveau primaire, et de préparer ces cartes. Cela fait 32 îles et 106 cartes.

Cette livraison amène ces îles et ces cartes dans le jeu. Elle ne construit aucune étape : préparer une île, c'est lui donner son nom, son idée, la liste de ses étapes et ses cartes dessinées.

## 2. Ce que le joueur voit

Un bouton « Océan » s'ajoute dans la barre de la carte. Il ouvre un écran à quatre niveaux. Un fil d'Ariane permet de remonter.

| Niveau | Ce qu'on y voit |
|---|---|
| L'océan | les quatre mers, le compte des îles, le compte des cartes gagnées |
| Une mer | ses archipels ; ceux où rien n'est préparé sont dans la brume |
| Un archipel | ses îles : « Sur la carte », « Sur la carte, en construction » ou « En préparation » |
| Une île | son idée, ce qu'on y fera, ses étapes, ses cartes |

Sur la fiche d'une île, une carte gagnée se montre de face. On la touche, elle s'ouvre en grand, on la retourne pour lire la règle. Une carte pas encore gagnée reste de dos : la toucher dit à quelle étape elle se gagne.

Une carte se gagne quand son étape est traversée. Aujourd'hui six peuvent l'être : « Le verre retourné », l'étape 1 de l'île « Le poids de l'air », et les cinq cartes du primaire de l'île « Les parts du gâteau ».

## 3. Les quatre mers

| Mer | Sous-titre | Îles préparées | Îles dans la brume |
|---|---|---|---|
| La mer d'école | du primaire au bac | 33 | 7 |
| La barre du bac | terminale, maths expertes | 0 | 3 |
| Le grand large | bac + 1 à bac + 3 | 0 | 27 |
| La mer des machines | l'informatique, à tout âge | 5 | 7 |

38 îles sont préparées. Les 44 autres n'ont encore qu'une place dans la brume.

Depuis le 2 décembre, une île préparée est dans l'un de ces trois états :

| État | Ce que ça veut dire | Îles |
|---|---|---|
| Sur la carte | elle est dessinée et on y joue ; elle porte une étoile dorée | 38 |
| Sur la carte, en construction | elle est dessinée, on peut aller la voir, aucune de ses étapes ne se joue | 0 |
| En préparation | elle n'existe que dans l'océan | 0 |

Depuis le 4 décembre, les 38 îles sont dans le premier état. Les deux autres restent prévus pour les îles encore dans la brume.

L'étoile veut dire « on y joue ». Une île seulement dessinée n'en porte pas.

## 4. Les îles préparées

« Cartes » compte les cartes du primaire. Les six premières îles du jeu n'en ont pas dans l'océan : elles gardent leurs propres récompenses.

| Archipel | Île | Sujet | Étapes | Cartes |
|---|---|---|---|---|
| Les Nombres | Les parts du gâteau, **sur la carte** | les fractions | 8 | 5 |
| Les Nombres | Sous zéro, **dessinée** | les nombres relatifs | 7 | 4 |
| Les Nombres | La même recette, **dessinée** | la proportionnalité | 8 | 3 |
| Les Nombres | Les briques, **dessinée** | multiples, diviseurs, nombres premiers | 8 | 4 |
| Les Nombres | Géants et minuscules, **dessinée** | puissances et ordres de grandeur | 8 | 4 |
| Les Nombres | Le côté du carré, **dessinée** | carrés et racines carrées | 8 | 4 |
| Les Formes | La mesure, **sur la carte** | Pythagore, Thalès et la suite | 6 | 0 |
| Les Formes | Règle et compas, **dessinée** | géométrie plane | 11 | 6 |
| Les Formes | Le plein et le creux, **dessinée** | périmètres, aires, volumes | 9 | 6 |
| Les Formes | La carte au trésor, **dessinée** | repères, vecteurs, droites | 10 | 2 |
| Le Mouvement | Le ressort, **sur la carte** | oscillations et énergie | 11 | 0 |
| Le Mouvement | La chute | le mouvement et la chute des corps | 10 | 3 |
| Le Mouvement | Pousser, tirer | forces, leviers, énergie mécanique | 11 | 2 |
| Le Mouvement | Le ciel | gravitation et astronomie | 11 | 4 |
| Le Souffle et la Braise | Le poids de l'air, **sur la carte** | pression et fluides | 12 | 5 |
| Le Souffle et la Braise | Le chaud et le froid | température, chaleur | 12 | 4 |
| L'Étincelle | Le circuit | électricité | 11 | 3 |
| L'Étincelle | L'aimant | magnétisme et induction | 12 | 5 |
| L'Inconnue | Les parenthèses, **sur la carte** | le calcul littéral | 11 | 0 |
| L'Inconnue | La balance | équations et inéquations | 9 | 2 |
| L'Inconnue | Le robot | algorithmes et logique | 10 | 5 |
| Le Hasard | Les dés | probabilités | 10 | 4 |
| Le Hasard | Le sondage | statistiques | 8 | 5 |
| Les Ondes et la Lumière | La vague, **sur la carte** | les ondes | 6 | 0 |
| Les Ondes et la Lumière | Le rayon | la lumière et les couleurs | 13 | 5 |
| Les Courbes | Les escaliers | les suites | 9 | 5 |
| Les Courbes | La boule de neige | exponentielle et logarithme | 10 | 1 |
| La Matière | L'eau, **sur la carte** | la molécule d'eau | 4 | 0 |
| La Matière | Le grand tri | états de la matière et mélanges | 11 | 6 |
| La Matière | Le cœur de l'atome | le noyau et la radioactivité | 10 | 1 |
| Les Réactions | Le laboratoire, **sur la carte** | les 18 cartes du Chimiodex | 18 | 0 |
| Les Réactions | Le chou rouge | acides et bases | 11 | 2 |
| Les Réactions | Vite ou jamais | vitesse et équilibre des réactions | 10 | 1 |
| Le Fil | La lettre en morceaux | le réseau | 10 | 1 |
| Le Fil | Le cadenas | la sécurité | 10 | 1 |
| Les Machines | La machine toute nue | l'ordinateur | 10 | 1 |
| L'Atelier du code | Le python | programmer | 11 | 1 |
| L'Atelier du code | Le robot qui sort de l'écran | la robotique | 10 | 1 |

En tout : 306 étapes sur les 31 îles venues de l'ébauche, et 106 cartes sur 32 îles. Parmi ces 31 îles, neuf sont dessinées sur la carte depuis le 2 décembre : les six des Nombres, avec 47 étapes, et les trois des Formes, avec 30 étapes. Le 4 décembre, les 22 dernières îles et leurs 229 étapes ont été dessinées à leur tour, dans douze régions nouvelles : plus rien n'est en préparation.

## 5. Les cartes

Chaque carte du primaire a un recto et un verso.

- Le recto : le nom de l'île, un dessin, un titre, la compétence.
- Le verso : la règle, puis une phrase d'humour. Neuf formes d'humour se relaient, pour ne pas lasser : l'objet qui parle, le pince-sans-rire, la petite pique, la question ouverte, le défi à faire, le chiffre fou, l'absurde tranquille, l'anecdote d'histoire, la petite annonce.

**La même forme ne revient jamais deux fois sur une île** parmi les cartes d'un même niveau (règle assouplie le 5 décembre 2026 : « Règle et compas » a onze cartes pour neuf formes ; sur une île de neuf cartes ou moins, la règle vaut pour toutes).

**Les refs** (depuis le 5 décembre 2026). Une phrase peut convoquer un univers de culture populaire que les enfants connaissent : un jeu vidéo, un film, une BD, un manga, une émission. La ref n'est pas une dixième forme d'humour, c'est un ingrédient que chacune des neuf peut prendre. Quatre règles, tenues par un essai pour les deux premières : au plus **une carte sur trois** par archipel ; **jamais deux fois le même univers** sur un archipel ; la phrase **fait rire sans connaître la source** ; la ref **porte un vrai bout de science** (le code Konami est une somme de vecteurs nulle, le cercle de Fortnite divise l'aire par quatre). Elle vit dans le texte du verso seulement : jamais de personnage dessiné au recto. Les cartes écrites avant cette date ne sont pas retouchées. Dans la source, c'est la clé `ref` de la carte ; dans `cartes.js`, le champ `ref`. Le catalogue des univers et des accroches proposées est sur la page du 5 décembre (voir `COLLEGE-ET-LYCEE.md`, § 9).

Les 106 dessins du primaire sont au cran 2 de l'ébauche : des volumes, des ombres, quelques mouvements. Ils viennent de l'ébauche sans retouche.

**Pour relire toutes les cartes d'un coup** (259 au 6 décembre 2026), recto et verso côte à côte : ouvrir le jeu à l'adresse qui finit par `#ocean-cartes`. Aucun bouton du jeu n'y mène : c'est une planche de relecture, pas un écran du jeu. Depuis le 15 décembre 2026, la page du parent de l'appli y conduit, section « Les cartes du jeu », lien « Ouvrir la planche de relecture » : elle montre alors les cartes de la version en ligne.

## 6. Comment c'est fait

```
jeu-physique/outils/ocean/sources/   les fichiers de l'ébauche, tels quels : îles, étapes, cartes, dessins
jeu-physique/outils/ocean/fabriquer.mjs   la fabrique : elle lit les sources et écrit trois fichiers
jeu-physique/src/ocean/
  catalogue.js       FABRIQUÉ : les mers, les archipels, les îles et leurs étapes
  cartes.js          FABRIQUÉ : les 106 cartes (titre, compétence, règle, phrase) et les neuf formes
  figures.js         FABRIQUÉ : les 106 dessins ; chargé seulement quand on ouvre l'océan
  ocean.js           la logique : étapes d'une île, cartes gagnées, comptes, lieux, fil d'Ariane
  Ocean.svelte       l'écran, ses quatre niveaux
  FicheDeLIle.svelte la fiche d'une île, la carte en grand
  PlancheDesCartes.svelte   la planche de relecture
  PastilleDIle.svelte       le rond d'une île
jeu-physique/src/composants/CarteDeLOcean.svelte   une carte : recto, verso, dos
```

Pour changer un titre, une étape ou une carte : modifier le fichier dans `outils/ocean/sources/`, puis lancer `node outils/ocean/fabriquer.mjs` depuis `jeu-physique/`. Un test (`fabrique.test.js`) échoue si les trois fichiers fabriqués ne correspondent plus aux sources.

Les adresses : `#ocean`, `#ocean-mer-ecole`, `#ocean-archipel-nombres`, `#ocean-ile-parts`, `#ocean-cartes`.

Les essais : `essais/jouer_ocean.py`. Avec le mot `planche`, il photographie aussi les 32 îles de la planche de relecture. Le passage de l'océan à la carte, pour une île dessinée, est joué par `essais/jouer_nombres.py`.

Trois fonctions de `ocean.js` disent où en est une île : `estDansLeJeu` (elle est dessinée sur la carte), `onYJoue` (au moins une de ses étapes se joue) et `etatDeLIle`, qui rend l'un des trois états du tableau de la section 3.

## 7. Ce que Claude a choisi sans demander

1. **Deux livraisons.** Celle-ci montre l'océan et range les cartes. La suivante dessinera le terrain de chaque île sur la vraie carte, archipel par archipel.
2. **Le bouton « Océan »** dans la barre de la carte, avant « Liste ».
3. **Les mers fermées s'ouvrent quand même.** On y voit leurs archipels dans la brume, avec le nombre d'îles à venir. Aucun nom d'île à venir n'est montré.
4. **Une carte se gagne en traversant son étape.** Pas de second compte : l'océan lit le carnet de la carte du jeu.
5. **Le nom d'une étape en préparation** est la clé de son île suivie de son rang : `parts3`. Un test vérifie qu'aucun ne heurte une étape du jeu.
6. **Les six premières îles du jeu** ont leur fiche dans l'océan, avec leurs vraies étapes, mais pas de carte de l'océan.
7. **La planche de relecture** n'a pas de bouton.
8. **Les sources de l'ébauche sont dans le dépôt**, avec une fabrique, plutôt que recopiées à la main.

## 8. À savoir

- **Deux cartes pour « Le verre retourné ».** L'épisode offre déjà une « carte souvenir » à sa dernière page. L'océan a la sienne, dessinée autrement. Il faudra n'en garder qu'une, ou dire ce qui les distingue.
- **Les faits des cartes** viennent de l'ébauche. Les anecdotes d'histoire et les chiffres sont à recouper avant toute impression.
- **Les cartes du collège et du lycée** de l'ébauche, 77 en tout, ne sont pas dans le jeu tant qu'elles ne sont pas au cran 2. Depuis le 4 décembre 2026, la fabrique garde une carte d'une étape « C » si son fichier source l'a marquée de ce niveau (`c.n = "C"`) : les 23 des Nombres, les 12 des Formes, les 9 de L'Étincelle, les 8 de L'Inconnue, les 10 du Souffle et les 13 du Mouvement le sont, les autres attendent. Chaque carte fabriquée porte son `niveau`.

## 9. La suite

1. Dessiner les îles sur la carte du jeu, archipel par archipel. **Les Nombres et Les Formes : faits le 2 décembre.** La carte se range maintenant par régions, une par archipel. Restent 22 îles dans 12 archipels :

   | Mer | Archipel | Îles à dessiner | Étapes |
   |---|---|---|---|
   | La mer d'école | Le Mouvement | 3 | 32 |
   | La mer d'école | Le Souffle et la Braise | 1 | 12 |
   | La mer d'école | L'Étincelle | 2 | 23 |
   | La mer d'école | L'Inconnue | 2 | 19 |
   | La mer d'école | Le Hasard | 2 | 18 |
   | La mer d'école | Les Ondes et la Lumière | 1 | 13 |
   | La mer d'école | Les Courbes | 2 | 19 |
   | La mer d'école | La Matière | 2 | 21 |
   | La mer d'école | Les Réactions | 2 | 21 |
   | La mer des machines | Le Fil | 2 | 20 |
   | La mer des machines | Les Machines | 1 | 10 |
   | La mer des machines | L'Atelier du code | 2 | 21 |

   Dans six de ces archipels, une île est déjà sur la carte, dans « Les premières îles ». Il faudra décider si elle rejoint la région de son archipel. Pour Les Formes, « La mesure » est restée avec les premières îles : c'est un choix de Claude, à valider.

   Avec trois onglets, la rangée dépasse déjà la largeur d'un téléphone : elle glisse. Avec les quatorze archipels, il faudra autre chose. C'est le moment de construire la carte « en mers, puis archipels, puis îles ».
2. Construire les étapes, île par île, sur feu vert de Jérôme. **Les cinq étapes du primaire de « Les parts du gâteau » : faites le 2 décembre**, c'est le moule des suivantes (`LIGNE-PARTS.md`). L'étape 2 de l'île de l'air, « Le bidon qui se froisse », attend.
3. Amener les 77 autres cartes au cran 2.
