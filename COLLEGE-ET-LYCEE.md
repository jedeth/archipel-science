# Le collège et le lycée : point de départ

> 4 décembre 2026, au soir. Point de reprise écrit avant de repartir d'une conversation neuve.
> Rien n'est commencé : ce document dit ce qui existe, ce qui manque, et l'ordre proposé.
> **À regarder avec Jérôme avant d'écrire quoi que ce soit.**

## 1. Où on en est

Tout le primaire est en ligne depuis le 4 décembre (`CARTE-MAQUETTE.md`, section 16) :
38 îles sur la carte, 162 étapes jouables, 106 cartes à gagner, 100 étapes jouées par le
moule (`MOULE.md`). Le parent peut imprimer les cartes d'une île au format du Chimiodex
(`jeu-physique/imprimer-les-cartes.html`, lien dans la page parent).

Les étapes du collège et du lycée sont **dessinées sur la carte, mais grises** (« en
construction ») : elles ont un titre, une notion et un résumé, **pas de carte** et **pas
d'écran**.

| Niveau | Étapes dessinées | Cartes écrites | Étapes jouables |
|---|---|---|---|
| Primaire | 106 | 106 | 106 |
| Collège | 119 | 0 | 0 |
| Lycée | 92 | 0 | 0 |
| Terminale experte | 1 | 0 | 0 |

Et 44 îles de l'océan sont encore **dans la brume** : un nom, une place, aucune étape.

## 2. Les étapes du collège et du lycée, île par île

| Archipel | Île : collège, lycée |
|---|---|
| Les Nombres | parts 3, 0 · zero 3, 0 · recette 5, 0 · briques 4, 0 · geants 4, 0 · racine 4, 0 |
| Les Formes | compas 5, 0 · plein 3, 0 · tresor 4, 4 |
| Le Mouvement | chute 3, 4 · pousser 6, 3 · ciel 4, 3 |
| Le Souffle et la Braise | air 6, 1 · chaud 4, 4 |
| L'Étincelle | circuit 6, 2 · aimant 3, 4 |
| L'Inconnue | balance 5, 2 · robot 3, 2 |
| Le Hasard | des 2, 4 · sondage 2, 1 |
| Les Ondes et la Lumière | rayon 3, 5 |
| Les Courbes | escaliers 1, 3 · boule 3, 6 |
| La Matière | tri 5, 0 · coeur 2, 7 (coeur1, « La plaque dans le tiroir », est un récit historique : à écrire seulement avec une source relue) |
| Les Réactions | chou 4, 5 · vite 1, 8 |
| Le Fil | paquet 5, 4 · cadenas 4, 4, plus 1 de terminale experte |
| Les Machines | machine 3, 6 |
| L'Atelier du code | python 5, 5 · mbot 4, 5 |

Les sources : `jeu-physique/src/ocean/catalogue.js` (titre, notion et niveau de chaque
étape), `src/carte/iles/<île>.suite.js` et `lignes-des-*.js` (les résumés de la carte).

## 3. Ce qu'il faut faire pour une étape du collège

1. **Écrire sa carte** dans `src/ocean/cartes.js` : titre, compétence, règle, phrase, forme
   d'humour, et son dessin (`src/ocean/figures.js`, fabriqué par `outils/ocean/fabriquer.mjs`).
   C'est le travail qui n'a jamais été fait pour ces niveaux.
2. **Écrire sa fiche** au moule, comme au primaire (`MOULE.md`). Le moule est pensé pour un
   enfant de dix ans : pour un collégien, il faudra peut-être des défis plus longs, une
   écriture de calcul, une figure qu'on manipule. **À décider avec Jérôme.**
3. Ajouter l'étape aux étapes construites (`src/carte/chantiers.js`), lancer le
   vérificateur, les essais, `essais/jouer_moule.py`.

## 4. Ordre proposé, à valider

1. **Inventaire avec Jérôme** : relire la liste du § 2, retirer ou déplacer ce qui ne va
   pas, choisir **un premier archipel** (proposition : Les Nombres, 23 étapes du collège,
   que Saul en 4e peut jouer tout de suite).
2. **Les cartes de cet archipel d'abord**, montrées à Jérôme sur la planche de relecture
   (`#ocean-cartes`) ou en PDF avant d'écrire les fiches.
3. **Les fiches**, puis la mise en ligne, archipel par archipel.
4. Le lycée ensuite, pour Côme, de la même façon. Les îles dans la brume en dernier.

## 5. Pour ne pas épuiser la limite d'usage

Le 4 décembre, la limite de 5 heures a été atteinte deux fois, surtout à cause d'une
vingtaine d'agents (110 000 à 150 000 jetons chacun). Désormais :

- **un archipel par conversation** ; avant de changer de chantier, écrire le point de
  reprise, puis `/clear` ;
- **peu d'agents** : un rédacteur par groupe de deux ou trois îles, une relecture groupée ;
- les agents n'ouvrent Chrome que pour leurs propres étapes, une à la fois ;
- `/context` dit à tout moment combien de place la conversation occupe.

## 6. Décisions du 4 décembre 2026, au soir

Prises avec Jérôme, après le point de départ ci-dessus. Elles passent avant les § 3 et 4.

1. **Trois couches, séparées.** Les **notions** (discipline, cycle du programme, liens entre
   elles) ; les **étapes** (chaque étape déclare les notions qu'elle touche ; les liens
   entre étapes se déduisent des notions partagées, on ne les écrit plus à la main) ; le
   **parcours d'un enfant** (il part d'une question ou de l'endroit où l'enfant en est ; le
   niveau n'est qu'un point de départ par défaut, jamais une barrière).
2. **La carte des notions n'a pas de limite** : du primaire à bac + 3, et jusqu'aux calculs
   élémentaires de la physique moderne. Le niveau scolaire sert à viser les programmes et à
   s'y retrouver ; une fois la carte écrite, il devient secondaire : les ponts entre niveaux
   sont le but. Le pari de Jérôme : des notions d'après le bac peuvent être reliées bien plus
   tôt si les liens entre maths, physique et chimie sont architecturés.
3. **Rien de nouveau n'est écrit avant la carte des notions**, et avant que Jérôme ait validé
   au moins un archipel. Ce qui est en ligne reste en ligne : les enfants jouent sans
   attendre.
4. **Rythme de validation : un archipel par semaine.** L'outil garde le compte (registre des
   cartes validées) ; la production suit ce rythme, pas l'inverse.
5. **Un catalogue du matériel des expériences à la maison** (demande de Jérôme) : pour
   chaque expérience « à refaire », la liste de ce qu'il faut, pour préparer à l'avance, et
   pour qu'un enfant puisse demander le matériel quand il arrive sur l'étape. Au 4 décembre,
   98 fiches du moule portent une expérience à refaire, dont 14 « avec un adulte ».
6. Plus tard : micro:bit et Arduino comme expériences rattachées aux notions, comme le robot
   mBot2 ; l'outil « on arrive avec une question, un parcours est proposé » (une recherche
   dans la carte des notions, avec ou sans IA pour lire la question).

**Premier chantier, dans une conversation neuve** : la carte des notions. Elle repart de
l'océan des notions déjà esquissé (82 îles, 183 cartes, `ocean-des-notions`), ne refait pas
l'océan, et s'écrit en anneaux : primaire et collège d'abord, complets et accrochés aux 374
étapes existantes ; le lycée ensuite ; l'après-bac en horizon, avec peu de détail. Le
catalogue du matériel se fait en même temps, à partir des 98 expériences écrites.

## 7. Le 4 décembre 2026, plus tard dans la soirée : la carte des notions est écrite

Premier chantier fait, dans une conversation neuve, sans agent : **`NOTIONS.md`** à la racine,
code dans `jeu-physique/src/notions/`. 759 notions (maths 303, physique 191, chimie 144,
informatique 121), 87 ponts entre disciplines, les 374 étapes de la carte et les 430 de la
brume accrochées, 0 défaut au contrôle, 10 essais. Outil : `npm run notions`. Rien dans le
jeu ne la lit encore ; rien n'est mis en ligne. **À relire par Jérôme** : les ponts d'abord
(`NOTIONS.md`, § 5). Le **catalogue du matériel** (décision 5) est fait dans la foulée :
`MATERIEL.md`, 98 expériences, 94 objets rangés par endroit de la maison, 14 avec un adulte,
`npm run materiel`. Reste à lui : relire, puis choisir le premier archipel du collège.

## 8. Le 4 décembre 2026, dans la nuit : les cartes du collège des Nombres

Jérôme a choisi l'archipel **Les Nombres** pour commencer. Les 23 cartes de ses étapes du
collège sont écrites au cran 2 dans `jeu-physique/outils/ocean/sources/college-1.js` : 18
nouvelles, 5 reprises de l'ébauche (redessinées ; « Le plus grand carreau » passe de
18 ; 12 → 6 à 240 ; 180 → 60 pour suivre le résumé de l'étape). Chaque carte porte son
niveau dans `cartes.js`, et la planche `#ocean-cartes` les montre à la suite du primaire.

Ce qui a changé dans le jeu pour les accueillir, sans rien mettre en ligne :

- la fabrique garde une carte d'étape « C » quand sa source la marque `n = "C"` ;
- `carte/chantiers.js` et `episodes/moule/moule.js` ne font jouer que les cartes « P » :
  une carte du collège reste de dos sur la fiche de l'île tant que l'étape n'a pas sa fiche ;
- les comptes passent à 129 cartes (`ocean.test.js`, `moule.test.js`, `registre.test.js`,
  `planches.test.js`, `essais/jouer_ocean.py`).

**Reste** : la relecture de Jérôme (planche publiée le soir même), le registre pour chaque
carte validée, puis les fiches de ces 23 étapes, après avoir décidé si le moule suffit pour
un collégien (§ 3, point 2).

## 9. Le 5 décembre 2026 : les cartes du collège des Formes, et les refs

Le matin, Jérôme a dit « ok pour les cartes » des Nombres et choisi **Les Formes** pour la
suite. Les 12 cartes de ses étapes du collège sont écrites au cran 2 dans
`jeu-physique/outils/ocean/sources/college-2.js` : 10 nouvelles, 2 reprises de l'ébauche
(« Le cercle voit tout », « Le géant ne tient pas debout », redessinées). L'océan compte
141 cartes. Comme pour les Nombres, rien n'est en ligne : les étapes restent en construction.

**Les refs.** Avant d'écrire, Jérôme a demandé que les neuf formes d'humour puissent porter
des « refs », les univers que les enfants connaissent : jeux vidéo de 1980 à aujourd'hui,
films d'aventure, Disney, BD, mangas. Une page de propositions a été publiée
(https://claude.ai/artifact/ThcWisutMtp312h329fpPX : les règles, un exemple par forme, le
catalogue des univers avec l'île où chacun s'accroche, une liste à cocher par enfant). Il a
tranché : **une carte sur trois, pas de retouche des anciennes, essai des formes assoupli**.
La règle est écrite dans `OCEAN.md`, § 5. Les quatre premières refs : Tetris (« Le sol sans
trou »), le rocher d'Indiana Jones (« La boule dans la boîte »), Phileas Fogg (« Le tour du
monde »), le code Konami (« Bout à bout »). Les autres accroches de la page restent en
réserve pour les archipels suivants. Il n'a pas coché la liste des univers par enfant : les
quatre refs choisies tiennent sans connaître la source.

Ce qui a changé dans le jeu :

- la fabrique lit `college-2.js` après `college-1.js`, par la même fonction `rangerAuCollege`,
  et recopie la clé `ref` d'une carte dans `cartes.js` ;
- l'essai des formes d'humour vaut niveau par niveau sur une île (« Règle et compas » a
  onze cartes pour neuf formes) ; un essai neuf compte les refs : au plus une carte sur
  trois par archipel, jamais deux fois le même univers ;
- les comptes passent à 141 (`ocean.test.js`, `moule.test.js`, `registre.test.js`,
  `planches.test.js`, `essais/jouer_ocean.py`) ; deux îles des Formes dépassent une feuille
  à imprimer (compas 11 cartes, plein 9).

**Reste** : la relecture de Jérôme (planche publiée le jour même), puis l'archipel suivant
de l'ordre du § 4 (L'Étincelle, 9 cartes), et toujours la forme des fiches du collège.

## 10. Le 5 décembre 2026, l'après-midi : les cartes du collège de L'Étincelle

Jérôme a validé les Formes (« ok pour les cartes ») et demandé L'Étincelle dans la foulée.
Les 9 cartes de ses étapes du collège sont écrites au cran 2 dans
`jeu-physique/outils/ocean/sources/college-3.js` : 7 nouvelles, 2 reprises de l'ébauche
(« Le frein », « Bouger pour allumer », redessinées). Six sur « Le circuit » (intensité,
tension, loi d'Ohm, puissance et énergie, effet Joule, la pile), trois sur « L'aimant »
(Ørsted, le moteur, l'induction). L'océan compte 150 cartes, 44 du collège. Rien en ligne.

Trois refs, toutes dans la liste cochée par Jérôme : Jurassic Park (la clôture de 10 000 V,
« La hauteur de chute »), Minecraft (le signal de redstone qui perd 1 par bloc, « Le
frein »), Retour vers le futur (1,21 gigawatt, puissance contre énergie, « La facture »).
Les univers que les enfants ne connaissent pas, d'après sa liste : Hunger Games, Phinéas et
Ferb / Gravity Falls, Tour de France / F1, Panini. Jules Verne n'y figurait pas : la carte
« Le tour du monde » tient sans lui, Tintin et son méridien de Paris restent en réserve.

Comptes : `ocean.test.js` (150, 44, les deux îles dans « attendu », les trois refs dans la
liste, 72 cartes sur les vingt-deux dernières îles), `moule.test.js`, `registre.test.js`,
`planches.test.js` (« Le circuit » passe à neuf cartes, deux feuilles), `essais/jouer_ocean.py`.
Photos : `/home/molina/essai-college/photographier-etincelle.py`.

**Reste** : la relecture de Jérôme, puis L'Inconnue (8 cartes : balance 5, robot 3), et
toujours la forme des fiches du collège, qui conditionne le registre.

## 11. Le 5 décembre 2026, fin d'après-midi : les cartes du collège de L'Inconnue

L'Étincelle validée (« ok pour les cartes »), L'Inconnue dans la foulée. Les 8 cartes de
ses étapes du collège sont dans `jeu-physique/outils/ocean/sources/college-4.js` : cinq sur
« La balance » (l'inconnue des deux côtés, la mise en équation, les inéquations, les
systèmes, le système par le dessin), trois sur « Le robot » (le tri, le binaire,
l'implication et sa réciproque) ; 6 nouvelles, 2 reprises de l'ébauche redessinées. L'île
des parenthèses a ses propres cartes, hors océan : rien n'y change. 158 cartes, 52 du
collège. Rien en ligne.

Trois refs : Fort Boyard (une énigme d'âge du Père Fouras, « L'énigme en phrases »),
Pac-Man (le niveau 256 et l'octet, « Zéro et un »), Kaamelott (« c'est pas faux » et la
réciproque, « Si… alors… »). Sur l'archipel, 3 refs pour 15 cartes.

Comptes : `ocean.test.js` (158, 52, les deux îles dans « attendu », les refs dans l'ordre
des îles, 80 cartes sur les vingt-deux dernières îles, 12 cartes air + balance),
`moule.test.js`, `registre.test.js`, `essais/jouer_ocean.py`. Photos :
`/home/molina/essai-college/photographier-inconnue.py`.

**Reste** : la relecture de Jérôme, puis Le Souffle et la Braise (10 cartes : air 6,
chaud 4), et toujours la forme des fiches du collège.

## 12. Le 5 décembre 2026, le soir : les cartes du collège du Souffle et de la Braise

L'Inconnue validée, Le Souffle et la Braise dans la foulée. Les 10 cartes de ses étapes du
collège sont dans `jeu-physique/outils/ocean/sources/college-5.js` : six sur « Le poids de
l'air » (pression = force ÷ surface, le baromètre, la pression dans un liquide, Pascal,
Boyle-Mariotte, l'altitude), quatre sur « Le chaud et le froid » (les trois transferts, la
capacité thermique, l'agitation des molécules, le zéro absolu) ; 9 nouvelles, 1 reprise de
l'ébauche redessinée. 168 cartes, 62 du collège, cinq archipels sur neuf. Rien en ligne.

« Le poids de l'air » a onze cartes pour neuf formes : le défi et le chiffre fou reviennent
au collège, comme la règle assouplie du § 9 le permet. Trois refs, dans la liste de Jérôme :
One Piece (l'île des Hommes-Poissons à 10 000 m, « Plus profond, plus fort »), Inoxtag
(l'Everest au tiers de la pression, « La montagne et le ballon »), La Reine des neiges
(Elsa et le zéro absolu, « Le froid a un fond »).

Comptes : `ocean.test.js` (168, 62, les deux îles dans « attendu », les refs dans l'ordre
des îles, 84 cartes sur les vingt-deux dernières îles, 19 cartes air + parts, 18 air +
balance), `moule.test.js`, `registre.test.js`, `planches.test.js` (« Le poids de l'air » :
onze cartes, deux feuilles), `essais/jouer_ocean.py`. Photos :
`/home/molina/essai-college/photographier-souffle.py`.

**Reste** : la relecture de Jérôme, puis Le Mouvement (13 cartes : chute 3, pousser 6,
ciel 4), et toujours la forme des fiches du collège.

## 13. Le 5 décembre 2026, tard : les cartes du collège du Mouvement

Le Souffle validé, Le Mouvement dans la foulée, le plus gros des archipels. Les 13 cartes
de ses étapes du collège sont dans `jeu-physique/outils/ocean/sources/college-6.js` : trois
sur « La chute » (les nombres impairs de Galilée, le plan incliné, le boulet du mât), six
sur « Pousser, tirer » (les flèches, poids et masse, action et réaction, les frottements,
les poulies, le choc des deux balles), quatre sur « Le ciel » (le canon de Newton, la
gravitation, les marées, la lumière qui met du temps) ; 9 nouvelles, 4 reprises de
l'ébauche redessinées. L'île du ressort a ses épisodes à elle, hors océan. 181 cartes, 75
du collège, six archipels sur neuf. Rien en ligne.

Quatre refs, dans la liste de Jérôme : Pirates des Caraïbes (la bouteille lâchée du mât du
Black Pearl, « Le boulet et le mât »), Dragon Ball (Goku sous cent fois la gravité, « Poids
n'est pas masse »), Wall-E (l'extincteur, « Le skate et le mur »), Star Wars (« il y a bien
longtemps, dans une galaxie lointaine », « Les lunes en retard »). Quatre pour 22 cartes.

Comptes : `ocean.test.js` (181, 75, les trois îles dans « attendu », les refs dans l'ordre
des îles, 97 cartes sur les vingt-deux dernières îles), `moule.test.js`,
`registre.test.js`, `essais/jouer_ocean.py`. Photos :
`/home/molina/essai-college/photographier-mouvement.py`.

**Reste** : la relecture de Jérôme, puis Le Hasard et Les Courbes en une fois (4 + 4
cartes), La Matière (7), Les Réactions (5), Les Ondes (3), la mer des machines (30) ; et
toujours la forme des fiches du collège.

## 14. Le 5 décembre 2026, dans la nuit : les cartes du collège du Hasard et des Courbes

Le Mouvement validé, deux petits archipels en une fois. Les 8 cartes de leurs étapes du
collège sont dans `jeu-physique/outils/ocean/sources/college-7.js` : deux sur « Les dés »
(l'arbre des possibles, la pièce sans mémoire), deux sur « Le sondage » (l'écart-type,
corrélation et cause), une sur « Les escaliers » (la suite géométrique), trois sur « La
boule de neige » (la croissance exponentielle, le temps de doublement, la demi-vie) ;
7 nouvelles, 1 reprise de l'ébauche redessinée (« Les intérêts des intérêts », l'échiquier
du riz). 189 cartes, 83 du collège, huit archipels sur neuf. Rien en ligne.

**Deux îles restent dans la brume** : « La pente » (deux étapes du collège, « Le compteur de
vitesse » et « Le zoom qui redresse ») et « La grande roue » (« La nacelle ») n'ont aucune
carte du primaire, donc pas de place dans le jeu aujourd'hui. Leurs trois cartes du collège
sont à écrire le jour où l'on décide qu'une île peut s'ouvrir directement au collège.

Deux refs, dans la liste de Jérôme : Pokémon (une chance sur 4 096 d'un Pokémon chromatique,
la même à chaque rencontre, « La pièce sans mémoire »), Astérix (la potion magique d'Obélix
qui ne perdrait jamais sa dernière goutte, « La moitié, toujours la moitié »). Deux pour 8
cartes. La première version citait Thanos, qui fait disparaître la moitié des vivants toutes
les cinq heures : Jérôme l'a trouvée trop morbide, remplacée le soir même. Les chiffres vérifiés : la feuille pliée 42 fois (0,1 mm × 2⁴² ≈ 440 000 km,
record de douze plis), les 2⁶⁴ − 1 grains de l'échiquier (≈ 1,8 × 10¹⁹, des siècles de
récoltes), la règle de 70 (ln 2 ≈ 0,69), la demi-vie de la caféine (≈ 5 h), 8 milliards ÷ 2³⁰ ≈ 7.

Comptes : `ocean.test.js` (189, 83, les quatre îles dans « attendu », les refs dans l'ordre
des îles, 105 cartes sur les vingt-deux dernières îles), `moule.test.js`,
`registre.test.js`, `essais/jouer_ocean.py`. Photos :
`/home/molina/essai-college/photographier-hasard.py`.

**Reste** : la relecture de Jérôme, puis La Matière (7), Les Réactions (5), Les Ondes (3),
la mer des machines (30) ; les trois cartes de « La pente » et « La grande roue » ; et
toujours la forme des fiches du collège.

## 15. Le 5 décembre 2026, dans la nuit, suite : les cartes du collège de la Matière

Le Hasard et les Courbes validés (« ok pour les cartes », avec la ref Thanos à remplacer),
La Matière dans la foulée. Les 7 cartes de ses étapes du collège sont dans
`jeu-physique/outils/ocean/sources/college-8.js` : cinq sur « Le grand tri » (la
distillation, la solubilité, la concentration en masse, la conservation de la masse, la
composition de l'air), deux sur « Le cœur de l'atome » (la plaque de Becquerel, les atomes
nés dans les étoiles). Toutes nouvelles. 196 cartes, 90 du collège, les neuf archipels de la
mer d'école ont leurs cartes. Rien en ligne.

**Une île reste dans la brume** : « Le grand tableau » (six étapes du collège, le tableau
périodique) n'a aucune carte du primaire, comme « La pente » et « La grande roue ». Neuf
cartes du collège attendent donc la décision « une île peut-elle s'ouvrir au collège ? ».

Le récit historique de « La plaque dans le tiroir » a été écrit après relecture des comptes
rendus (APS News, Universalis, Futura) : sels d'uranium sur une plaque sous papier noir, ciel
couvert fin février 1896, plaque développée le 1ᵉʳ mars, note à l'Académie le 2 mars, mot
« radioactivité » de Marie Curie, prix Nobel 1903 à trois. Les sources divergent d'un jour
ou deux sur les dates : la carte ne cite que le 1ᵉʳ mars.

Deux refs, dans la liste de Jérôme : Harry Potter (la loi de Gamp, on ne crée pas de
nourriture à partir de rien, sur la carte de Lavoisier), Apollo 13 (le filtre carré dans le
trou rond, le CO₂ qui monte avant que l'oxygène manque, « L'air n'est pas un seul gaz »).
Deux pour 7 cartes. Chiffres vérifiés : 360 g/L de sel, près de 5 kg/L de sucre à 100 °C,
mer Morte dix fois plus salée que l'océan, air 78 / 21 / 1 / 0,04.

Comptes : `ocean.test.js` (196, 90, « attendu » avec tri et coeur, les refs dans l'ordre des
îles, 112 cartes sur les vingt-deux dernières îles), `moule.test.js`, `registre.test.js`,
`planches.test.js` (« Le grand tri » prend deux feuilles : onze cartes),
`essais/jouer_ocean.py`. Photos : `/home/molina/essai-college/photographier-matiere.py`.

**Reste** : la relecture de Jérôme, puis Les Réactions (5), Les Ondes (3), la mer des
machines (30) ; les neuf cartes des îles sans primaire (pente 2, roue 1, tableau 6) ; et
toujours la forme des fiches du collège.

## 16. Le 5 décembre 2026, dans la nuit, encore : les cartes du collège des Réactions

La Matière validée, Les Réactions dans la foulée. Les 5 cartes de ses étapes du collège sont
dans `jeu-physique/outils/ocean/sources/college-9.js` : quatre sur « Le chou rouge »
(l'échelle de pH, la dilution qui ne traverse jamais 7, la neutralisation, l'acide sur le
métal et le calcaire), une sur « Vite ou jamais » (réactions qui chauffent ou refroidissent).
Toutes nouvelles. 201 cartes, 95 du collège. Rien en ligne.

**Trois îles de plus dans la brume** : « La douzaine du chimiste » (1 étape du collège),
« La rouille et la pile » (4) et « Les chaînes de carbone » n'ont aucune carte du primaire.
Avec La pente, La grande roue et Le grand tableau, ce sont maintenant six îles de la mer
d'école dont les cartes du collège attendent la décision « une île peut-elle s'ouvrir au
collège ? ».

Une ref, dans la liste de Jérôme : Alien (le sang qui traverse trois ponts, contre l'acide
de l'estomac qui ne traverse rien, « L'acide qui ronge »). Une pour 5 cartes. Chiffres
vérifiés : pH du citron 2, du vinaigre 3, de l'estomac 1 à 3, du savon 10, de la javel 13 ;
Sørensen et l'échelle de pH à la brasserie Carlsberg en 1909 ; la paroi de l'estomac
renouvelée en quelques jours ; vinaigre + bicarbonate refroidit, plâtre + eau chauffe.

Comptes : `ocean.test.js` (201, 95, « attendu » avec chou et vite, les refs dans l'ordre des
îles, 117 cartes sur les vingt-deux dernières îles), `moule.test.js`, `registre.test.js`,
`essais/jouer_ocean.py`. Photos : `/home/molina/essai-college/photographier-reactions.py`.

**Reste** : la relecture de Jérôme, puis Les Ondes (3), la mer des machines (30) ; les
cartes des six îles sans primaire ; et toujours la forme des fiches du collège.

## 17. Le 5 décembre 2026, dans la nuit, pour finir : les cartes du collège des Ondes

Les Réactions validées, Les Ondes et la Lumière pour clore la mer d'école. Les 3 cartes de
ses étapes du collège sont dans `jeu-physique/outils/ocean/sources/college-10.js`, toutes
sur « Le rayon » (le foyer d'une lentille, l'image renversée, la vitesse de la lumière).
Toutes nouvelles. 204 cartes, 98 du collège. Rien en ligne.

**La mer d'école est couverte** : ses onze archipels ont leurs cartes du collège, une par
étape « C » de chaque île qui a une carte du primaire. Six îles n'en ont pas et gardent leurs
étapes du collège sans carte : La pente (2), La grande roue (1), Le grand tableau (6), La
douzaine du chimiste (1), La rouille et la pile (4), Les chaînes de carbone (à compter).
Reste la mer des machines (machine 3, python 5, mbot 4, « on attend » pour mBot).

Une ref, dans la liste de Jérôme : Lucky Luke (son ombre va à 300 000 km/s, « Huit minutes
de retard »). Une pour 3 cartes. Chiffres vérifiés : 1,3 s de la Lune, 8 min du Soleil,
4 ans de Proxima ; Fizeau en 1849, Montmartre–Suresnes, 8,6 km ; sept tours et demi de Terre
par seconde. Le tracé de « L'image à l'envers » est construit pour de vrai : distance focale
50, objet à 110, image à 90 de l'autre côté, un peu plus petite.

Comptes : `ocean.test.js` (204, 98, « attendu » avec rayon, les refs dans l'ordre des îles,
120 cartes sur les vingt-deux dernières îles), `moule.test.js`, `registre.test.js`,
`essais/jouer_ocean.py`. Photos : `/home/molina/essai-college/photographier-ondes.py`.

**Reste** : la relecture de Jérôme ; la mer des machines (30) ; les cartes des six îles sans
primaire, si l'on décide qu'une île peut s'ouvrir au collège ; et toujours la forme des
fiches du collège, qui conditionne le registre et les 98 fiches.

## 18. Le 6 décembre 2026, dans la nuit : les cartes du collège de la mer des machines

Les Ondes validées, la mer des machines pour finir le tour. Le « 30 » annoncé comptait le
lycée : les étapes du collège des trois îles qui ont une carte du primaire font 12 cartes,
dans `jeu-physique/outils/ocean/sources/college-11.js` : trois sur « La machine toute nue »
(l'addition binaire posée, l'octet, les portes ET OU NON), cinq sur « Le python » (variable,
condition, boucle, fonction, message d'erreur), quatre sur « Le robot qui sort de l'écran »
(la figure fermée, les ultrasons, le suiveur de ligne, l'étalonnage) ; 9 nouvelles, 3
reprises de l'ébauche (« Tout est nombre », « Le message d'erreur est un ami », « Un carré,
puis une étoile »). Le binaire était déjà sur « Zéro et un » (robot7) : « Compter avec deux
doigts » pose l'addition au lieu de redire la conversion. 216 cartes, 110 du collège.
**Toutes les îles du jeu ont leurs cartes du collège.** Rien en ligne.

Les cartes mBot sont écrites comme les autres ; le branchement de l'atelier sur la
plateforme de pilotage du mBot2 reste « on attend », c'est une autre affaire.

Trois refs, dans la liste de Jérôme : Minecraft (la torche de redstone est une porte NON,
« Les portes » ; déjà pris sur L'Étincelle, autre archipel, parce que c'est là que les
enfants construisent des portes), Mario Kart (l'objet dépend de la place, la carapace bleue
ne vise que le premier, « Si… sinon »), Space Invaders (la boucle qui accélère quand il
reste moins d'envahisseurs, « Recommencer »). Trois pour 12 cartes. Chiffres vérifiés :
Shannon, mémoire de 1937 ; 55 envahisseurs ; capteur à 40 kHz, son à 340 m/s ; 1011 + 0110
= 10001.

Comptes : `ocean.test.js` (216, 110, « attendu » avec machine, python et mbot, les refs dans
l'ordre des îles, 132 cartes sur les vingt-deux dernières îles), `moule.test.js`,
`registre.test.js`, `essais/jouer_ocean.py`. Photos :
`/home/molina/essai-college/photographier-machines.py`.

**Reste** : la relecture de Jérôme ; les six îles de la mer d'école sans carte du primaire
(pente 2, roue 1, tableau 6, douzaine 1, rouille 4, carbone), et les îles de la mer des
machines dans le même cas (paquet, cadenas, serveur, chemin, ia…), si l'on décide qu'une
île peut s'ouvrir au collège ; et surtout la forme des fiches du collège, qui conditionne le
registre et les 110 fiches.

## 19. Le 6 décembre 2026 : le Fil rattrapé, et la règle des îles sans primaire

Le lot de la mer des machines avait oublié l'archipel du Fil, dont les deux îles sont sur la
carte avec leur carte du primaire. Les 9 cartes de leurs étapes du collège sont dans
`jeu-physique/outils/ocean/sources/college-12.js` : cinq sur « La lettre en morceaux »
(l'adresse IP, les paquets, le routeur, le DNS, les câbles sous la mer), quatre sur « Le
cadenas » (l'analyse des fréquences, le mot de passe, l'hameçonnage, les sauvegardes). Une ref,
Among Us (l'imposteur qui ressemble aux autres, « Le faux message »). 225 cartes, 119 du collège.

**La règle change** (décision de Jérôme, le 6 décembre) : une île peut apparaître sur la carte
sans carte du primaire, avec seulement ses étapes du collège, toutes en construction. Lélio
verra des îles où il n'a rien à jouer avant le collège, et pourra y aller : « ce jeu n'interdit
pas des découvertes hors niveau ». Treize îles sont concernées, avec 34 étapes du collège :
six dans la mer d'école (La pente 2, La grande roue 1, Le grand tableau 6, La douzaine du
chimiste 1, La rouille et la pile 5, Les chaînes de carbone 1) et sept dans la mer des
machines (La cuisine du restaurant 3, La vitrine 3, Le grand classeur 2, Le carnet de clients
2, La colonne vertébrale 2, Le plus court chemin 2, Le perroquet savant 4). Chacune demande
ses cartes, son dessin sur la carte, et un résumé par étape, lycée compris.

**Reste** : la relecture de Jérôme ; les treize îles ; puis la forme des fiches du collège.

## 20. Le 6 décembre 2026, suite : six îles sans primaire entrent dans la mer d'école

Première moitié des treize îles : celles de la mer d'école. Les 16 cartes de leurs étapes du
collège sont dans `jeu-physique/outils/ocean/sources/college-13.js` : La pente (le compteur
de vitesse, le zoom qui redresse), La grande roue (la nacelle), Le grand tableau (le noyau,
le numéro atomique, le rangement de Mendeleïev, les cases vides, les familles, le test de
flamme), La douzaine du chimiste (compter en pesant), La rouille et la pile (le clou qui
rougit, le classement des métaux, la pile au citron, la corrosion, le feu), Les chaînes de
carbone (les quatre liaisons). Six reprises de l'ébauche redessinées, dix nouvelles. Deux
refs : Titanic (la coque qui rouille, « Le vélo oublié »), LEGO (la brique à quatre tenons,
« Quatre bras »). 241 cartes, 135 du collège.

**Ce que la règle nouvelle a demandé dans le jeu** :
- chaque île a son dessin dans `src/carte/iles-de-l-ocean.js` (sentier, sol, repères ;
  les sentiers sont repris d'îles de même longueur, et les repères avec) ;
- deux fichiers par île dans `src/carte/iles/` : le premier vide (pas d'étape du primaire,
  pas de pictogramme), le second avec un résumé par étape, lycée compris : 62 résumés, tous
  avec une question, de 80 à 260 signes ;
- `chantiers.js` : une île de l'océan sans carte du primaire a toutes ses étapes en
  construction (avant, une île absente du dictionnaire comptait comme entièrement jouable) ;
- les notions de ces 62 étapes passent de `etapes-en-brume.js` à `etapes.js` ;
- la carte compte 44 îles et 436 étapes, les essais le disent (`carte.test.js`,
  `ocean.test.js`, `chantiers.test.js`, `notions.test.js`, `planches.test.js`…), et
  `npm run titres` a été relancé.

Sur la carte, les îles neuves ont toutes leurs étapes grises ; la fiche d'une étape dit
« en construction ». Lélio peut y aller et lire ; il n'y joue pas encore. Photos des trois
régions dans la planche.

**Reste** : la relecture de Jérôme ; les sept îles de la mer des machines (18 cartes,
71 résumés, et une région nouvelle, Les Applications) ; puis la forme des fiches du collège.

## 21. Le 6 décembre 2026, fin : la mer des machines complète, le chantier des cartes du collège fermé

Seconde moitié des treize îles. Les 18 cartes de leurs étapes du collège sont dans
`jeu-physique/outils/ocean/sources/college-14.js` : La cuisine du restaurant (le serveur, la
requête et la réponse, les codes 200 404 500), La vitrine (HTML, le lien, CSS), Le grand
classeur (la table, la clé primaire), Le carnet de clients (le carnet propre, l'historique),
La colonne vertébrale (le chemin d'une commande, le stock), Le plus court chemin (chercher un
par un, couper en deux), Le perroquet savant (apprendre par l'exemple, le plus proche voisin,
les erreurs avec aplomb, bien demander). Une reprise de l'ébauche, dix-sept nouvelles. Trois
refs : Pokémon (le Pokédex, numéro 25 pour toujours, « Le numéro unique »), Animal Crossing
(Tom Nook, « Le chemin d'une commande »), Qui est-ce ? (« Couper en deux »).

Même mécanique que la mer d'école (§ 20) : sept dessins d'île, quatorze fichiers dans
`src/carte/iles/`, 71 résumés, notions passées dans `etapes.js`, et une **région nouvelle**
dans `monde.js`, « Les Applications » (site, donnees, crm, erp), entre Les Machines et
L'Atelier du code. Une faute à retenir : un texte de dessin qui contient des balises
(« <h1> ») doit les écrire en entités, sinon le SVG casse et l'essai des dessins entiers le
voit. La carte compte 51 îles, 507 étapes, 162 jouables ; l'océan 259 cartes, 153 du collège.

**Le chantier des cartes du collège est fermé** : chaque étape « C » de l'océan a sa carte,
sur les 45 îles qui ont des cartes. Il ne reste dans la brume que « Les grains de lumière »
(lycée seulement) et les mers du lycée et du supérieur.

**Reste** : la relecture de Jérôme (deux planches : mer d'école, mer des machines, avec les
photos des régions) ; puis la forme des fiches du collège, qui conditionne le registre et les
153 fiches ; et, un jour, les cartes du lycée.

## 22. Le 6 décembre 2026 : les deux premières fiches du collège, un prototype pour décider la forme

Jérôme a validé toutes les cartes du collège (« ok pour les cartes ») et dit « on passe aux
fiches du collège ». Avant d'en écrire 153, **un prototype de deux fiches**, pour décider la
forme avec lui : les étapes 5 et 6 de « Les dés », « L'arbre des possibles » et « La pièce
sans mémoire » (`jeu-physique/src/episodes/moule/contenus/des.js`). Elles se jouent de bout
en bout dans Chrome (`essais/jouer_moule.py --dev des5 des6`, photos dans `essais/vues/`).

**La proposition** est écrite dans `MOULE.md`, § 8 : le même moule, sans nouvel écran ; un
ton pour 11 à 15 ans, les mêmes longueurs ; le nom savant un peu plus tôt ; un défi de calcul
avec ses erreurs prévisibles ; les fractions en caractères (½, ¼, ⅛), demandées en choix ou
« une chance sur combien » ; une simulation dite comme telle ; la ref de la carte une fois
au plus, hors scène et défis.

**La mécanique** : `FICHES_DU_COLLEGE` dans `moule.js` (une étape du collège se joue dès
qu'elle y est inscrite et que sa fiche est écrite) ; `chantiers.js` lit cette liste ; la
porte mène à la prochaine étape qui se joue et écrit « · collège » quand c'en est une ;
résumé et pictogramme passent de `des.suite.js` à `des.js` ; deux lignes de matériel. Les
comptes : 102 étapes du moule, 108 construites, 164 jouables, 65 sur les dernières îles, 100
expériences à refaire, 103 cartes validables. 2 864 essais verts. **Pas en ligne.**

**Trois questions à Jérôme** (MOULE.md § 8, « Ce qui reste à décider ») : le moule suffit-il
au collège ; la porte du collège doit-elle s'ouvrir juste après la dernière étape du primaire
de l'île ; l'ordre des 151 fiches restantes (proposition : les Nombres d'abord, 23 fiches).

## 23. Le 6 décembre 2026, suite : les réponses de Jérôme, et le deuxième prototype avec un film

Jérôme a répondu aux trois questions du § 22 : **oui** à un deuxième prototype sur une étape
de physique avec un calcul, en demandant en plus « une capacité d'animation des graphiques
et schémas » ; **oui**, la porte du collège s'ouvre juste après la dernière étape du
primaire ; **ok** pour l'ordre (les Nombres d'abord, un archipel par conversation).

**Le deuxième prototype** : « Un, trois, cinq, sept » (chute 4, `contenus/chute.js`). La
scène est la chronophotographie d'une bille ; le pari porte sur le dernier écart ; les gestes
mesurent les écarts (5, 15, 25, 35 cm, soit 1, 3, 5, 7 longueurs), comptent depuis le départ
(1, 4, 9, 16, les carrés), puis **lancent un film** ; les défis demandent 5² longueurs, la
hauteur d'une chute de 3 s avec d = ½ g t² (44 m, tolérance 1 m, les erreurs « 5 × 3 », « sans
le ½ » et « sans le carré » reconnues), et le piège « deux fois plus de temps, combien de fois
plus haut ? » (quatre).

**La figure animée, le « film »** (`Figure.svelte`, `moule.js`, MOULE.md § 3 figure 6) : une
suite de 2 à 80 dessins libres, même vue, un bouton de lecture, un curseur image par image,
une légende par image. Il ne démarre jamais seul. Pour le registre, c'est de l'habillage :
on n'en garde que la description. Les images s'écrivent par une fonction (26 images de la
bille sur une seconde, avec la trace tous les dixièmes de seconde). Essayé dans Chrome :
lecture, pause, curseur, fin à 1,00 s, aucune erreur (`/home/molina/essai-college/film-chute4.py`).

Mécanique : `chute4` inscrite dans `FICHES_DU_COLLEGE` ; résumé et pictogramme passés de
`chute.suite.js` à `chute.js` ; deux objets de plus dans `objets.js` (une bille, un téléphone
qui filme) ; comptes 103 / 109 / 165 / 66 / 101 / 104 ; 2 865 essais verts. **Pas en ligne.**
Reste : la validation de Jérôme sur ce prototype et sur le film, puis les Nombres.

## 24. Le 6 décembre 2026, soir : le cran 3 devient la règle pour la physique et la chimie

En voyant le deuxième prototype, Jérôme a demandé pourquoi les animations 2D et 3D des
premières îles n'étaient pas dans le moule. Réponse donnée : le moule a été écrit le
4 décembre comme un écran qui ne lit que des données, « volontairement plus simple qu'un
épisode fait à la main », pour ouvrir cent étapes en une journée ; les épisodes à la main
(seize scènes 2D, trois composants 3D) jouent toujours ; la liste SUR_MESURE de `moule.js`
permet à toute étape d'avoir son épisode à elle. Ce choix ne lui avait pas été soumis.

**Décision de Jérôme : le cran 3 est la règle pour la physique et la chimie du collège.**
Trois crans : 1, fiche à dessins fixes ; 2, fiche avec film ou figure réglable ; 3, atelier
d'île codé à la main, en 2D ou 3D, que toutes les étapes de l'île se partagent (le ressort
pour sept épisodes, la cuve pour six), chaque étape devenant un scénario sur cet atelier.
Le « jeu » de chaque île, dans `catalogue.js`, dit déjà quel atelier construire.

Il a demandé des estimations détaillées, en temps et en jetons, pour choisir où mettre la
qualité visuelle et l'interactivité sans amoindrir l'humour, l'interdisciplinarité, la
ludification ni l'olympiade. Page de chiffrage : https://claude.ai/artifact/HN6FFeLtStMWmCWUBx1q6D. Bases mesurées : 30 épisodes à la main de 900 à 3 900 lignes
(2 000 en médiane, écrits du 17 au 22 novembre) ; 103 fiches de 130 lignes, cent en un jour
pour 2,5 à 3 M de jetons ; une séance de cinq heures vaut environ 1,5 M de jetons de travail.
Unités estimées : fiche 25 k ; fiche animée 50 à 80 k ; atelier 2D 700 k, 3D 1,1 M ;
scénario 150 k. Scénarios chiffrés : A (sa règle) ≈ 26 M, 18 séances ; A+ (maths aussi)
≈ 43 M, 29 séances ; B (tout au cran 3) ≈ 55 M, 37 séances ; C (tout au cran 2) ≈ 9 M,
6 séances. Proposition : A+ sur les îles
« atelier » de maths, cran 2 sur les îles « série », la chute d'abord.

**En attente** : son choix de scénario, l'ordre des ateliers, le rythme.

**Mise en ligne, le 6 décembre au soir**, à la demande de Jérôme : jeu reconstruit dans le clone servi sur main `8c54052`, sha256 identiques dans le conteneur. Les trois fiches du collège et le film sont en ligne.

## 25. Le 6 décembre 2026, soir, suite : l'essai « Pousser, tirer », l'atelier générique et Blender sur le serveur

Jérôme a demandé pourquoi ne pas prendre un moteur de jeu (Unity) pour un toucher plus
« sensuel », ce qui pouvait se réutiliser des ateliers 2D et 3D déjà codés, et comment
Blender pourrait fournir des animations manipulables. Réponse : pas de moteur à part (paquet
lourd, deux programmes, pas pilotable sans écran) ; le jeu est déjà une application tactile
(28 écrans au doigt, 22 simulations, three.js) ; ce qui manque, c'est un moteur physique en
JavaScript, la vibration, et des modèles Blender en glTF que three.js fait tourner. Il a dit :
« ok pars sur l'essai avec Pousser, tirer ».

**Fait** : la couche générique `src/ateliers/` (`ATELIER.md`) : `atelier.js` (logique pure,
contrôle, vitesse du lancer, somme des poussées) et `Atelier.svelte` (canevas, matter.js
0.20, doigt avec capture du pointeur, vibration au choc, bouton « Pousser » avec la somme
des flèches, réglage du sol, trace, cible et objectif). Une figure de plus dans le moule
(`type: "atelier"`) et un défi de plus (`type: "atelier"`, réussi quand l'objectif est
atteint, « Un coup de pouce » sinon). Première fiche : **« Les flèches » (pousser 2)**, la
patinoire : on lance le palet du doigt dans la scène, deux poussées nord et est s'ajoutent
(geste 1, trace et flèche somme), bout à bout (dessin), deux poussées opposées (rien ne
bouge) ; défi 1 : lancer le palet dans la cible en passant au-dessus d'un mur ; défi 2 : 3 N
+ 3 N ; piège : 4 N contre 3 N. `pousser2` inscrite dans `FICHES_DU_COLLEGE` ; la porte de
« La patinoire » mène à « Les flèches », puis au levier.

**Essayé dans Chrome** : un vrai glissé de souris lance le palet (position lue dans
`data-position`), « Pousser » trace la diagonale et le rebond, les poussées opposées
n'avancent pas, et le défi d'atelier se réussit par le jeu (un premier mur, trop haut,
renvoyait le palet : raccourci). Scripts : `/home/molina/essai-college/atelier-pousser2.py`,
`debug-flick.py`. 2 874 essais verts, `atelier.test.js` ajouté. Comptes : 104 étapes du
moule, 110 construites, 166 jouables, 67, 102 à refaire, 105 validables.

**Blender sur le serveur** : Blender 4.5.17 déballé dans `/home/molina/blender/` (pas de
paquet, l'archive officielle), lancé sans écran : `blender -b --python
essai/bille-et-regle.py -- sortie.glb` exporte une bille et une règle de 5 m en glTF en
6 secondes, 35 Ko. La chaîne tient sans le PC de Jérôme. Reste à afficher ce modèle dans
three.js sous le doigt.

**Pas en ligne** : à construire sur son accord.

## 26. La nuit du 6 au 7 décembre 2026 : « Pousser, tirer » complète au collège, scénario B

Jérôme a mis « Les flèches » en ligne (« ok mets en ligne », build de main `40383d6`), puis :
« continue avec les autres étapes de Pousser, tirer, je choisis le scénario B ». Il demande
aussi les prochaines îles envisagées.

**Fait** : les cinq autres étapes du collège de l'île, toutes dans un atelier, dans
`contenus/pousser.js` (`FICHES_DU_COLLEGE` passe à 9) :

- **pousser3 « Poids n'est pas masse »** : les deux balances (dessin `balances()`, à plateaux
  et à ressort, Terre et Lune), puis la patinoire simulée avec deux sacs, l'un « sur la Terre »,
  l'autre « sur la Lune », même poussée, même départ ; défi 60 × 1,6 = 96 N ; piège de la
  station spatiale. Ref Dragon Ball dans la trouvaille.
- **pousser5 « Le skate et le mur »** : la poussée sur le mur (le mur renvoie), le dessin des
  deux forces, Nour poussée (paire de poussées sur deux corps), un adulte de masse 3 ; défi
  d'atelier : pousser le mur pour aller dans la cible derrière soi ; la fusée ; piège 500 N.
- **pousser6 « Ça frotte »** : réglage du sol glace / parquet / moquette avec la trace, le
  dessin du frottement, le pied qui marche ; défi d'atelier « arrêter dans la cible » (mode
  `arreter`, impossible sur la glace) ; piège de la vitesse constante (2 N).
- **pousser8 « La corde et les poulies »** : nouveau mécanisme `poulies` (ATELIER.md § 3 bis) :
  on tire la main vers le bas, le compteur dit la corde tirée et la montée ; poulie fixe (1 m
  pour 1 m), poulie mobile (2 m pour 1 m) ; défi : monter le seau de 1 m ; 40 N × 6 m ; piège
  de la publicité du palan.
- **pousser10 « La petite balle qui s'envole »** : ballon de masse 4 et balle de masse 1 sur
  la patinoire, le gros sur le petit, le petit sur le gros, le dessin des hauteurs ; défi
  d'atelier : envoyer la balle dans la cible avec le ballon (la balle n'est pas attrapable) ;
  ½ × 0,1 × 10² = 5 J ; piège de l'énergie « créée ».

**L'atelier a appris** : l'élan d'une poussée est divisé par la masse ; la somme se dessine
par corps ; les noms des flèches couchées vont au-dessus du milieu, avec un halo blanc, et
restent dans la vue ; le nom d'un corps s'efface dans une cible ; `attrapable: false` ;
le mécanisme des poulies (`chargeDesPoulies`, corps hors moteur, compteur).

**Essayé dans Chrome** : `jouer_moule.py --dev pousser` joue les huit étapes de l'île sans
erreur ; `ateliers-pousser.py` fait les vrais gestes : le mur renvoie dans la cible, l'arrêt
sur la moquette en 2 ou 3 lancers, la corde tirée de 2,00 m monte le seau de 1,00 m, le
ballon envoie la balle dans la cible au premier ou deuxième lancer. Photos dans
`essais/vues/` (`moule-pousser*`, `atelier-pousser*`). Comptes : 109 étapes du moule, 115
construites, 171 jouables, 72, 107 à refaire, 110 validables ; 2 883 essais (un essai du dépôt du journal, sans rapport, dépasse parfois ses 5 s quand toute la suite tourne ; il passe seul).

**Pas en ligne** : à construire sur l'accord de Jérôme. Les étapes 4, 9 et 11 de l'île sont du
lycée, sans carte encore.

## 27. Le 7 décembre 2026 : « La chute » au collège, le monde vu de côté

Jérôme a mis « Pousser, tirer » en ligne (main `fce8d58`) et a demandé la suite : La chute,
scénario B, « chute5, chute6 » d'après mon propre point de reprise. **Rectification** : chute6
« De plus en plus vite » (l'accélération) est une étape du **lycée** au catalogue, sans carte ;
le collège de l'île, c'est **chute5 « La pente qui ralentit le temps »** et **chute7 « Le
boulet et le mât »** (ref Pirates des Caraïbes). Ce sont ces deux-là qui ont été écrites.

**L'atelier a appris le monde vu de côté** (`monde: "cote"`, ATELIER.md § 3 ter) : la
pesanteur (`pesanteur` en m/s², 100 pixels par mètre, donc 1 pixel par centimètre), un sol
dessiné (`decor` : gris, herbe, eau), une boîte fixe penchée (`angle`), un disque `pose` sur
elle à sa hauteur exacte, un corps `tenu` en l'air jusqu'au bouton **« Lâcher »**, une boîte
fixe qui avance toute seule (`vitesse`) et ce qui la `suit` (le mât, la cible, la bouteille
tenue, qui part avec la vitesse du bateau), la trace réglable (`{ chaque, repere }`) et son
**compteur** (`ecarts` / `vitesses`, numéros sur les marques), trois réglages de plus
(`pesanteur`, `angle` et `vitesse` d'un corps). Deux choix à retenir :

- **La bille glisse sans frotter.** Mesuré avant d'écrire : avec du frottement, le décagone
  que matter.js fait d'un cercle de 9 pixels se bloque sur une pente de 1 pour 10 (écarts
  0,8 · 0,2 · 1,0) ; sans frottement, la glisse donne 12,6 · 37 · 61 · 86 cm, soit
  1 : 2,9 : 4,9 : 6,8. La bille est seulement dessinée qui tourne, et la doc le dit.
- **Le moteur avance par pas de 1/240 s de côté.** À 1/60 s, l'intégration de Verlet décale
  tout d'une demi-image : la chute libre donnait 6 · 16 · 25 · 35 au lieu de 5 · 15 · 25 · 35.
  matter 0.20 normalise les vitesses sur 1/60 s quel que soit le pas, les lancers de la
  patinoire ne changent pas ; les lectures de vitesse passent par `Body.getVelocity`.

**Les deux fiches** (`contenus/chute.js`, `FICHES_DU_COLLEGE` passe à 11) :

- **chute5** : la scène lâche une bille en chute libre au compteur (5 · 15 · 25 · 35 · 44 · 54
  cm tous les dixièmes de seconde, la chronophotographie de l'étape 4 en direct) ; geste 1,
  la planche de 1 pour 10 (12 · 36 · 61 · 85 cm toutes les demi-secondes, 1 : 3 : 5 : 7 à un
  centimètre près) ; geste 2, la pente réglable (moyenne 24 · 72 · 120, raide 38 · 114) ;
  geste 3, l'horloge à eau de Galilée. Défi d'atelier : régler la pente pour passer dans le
  cerceau (position trouvée par balayage : seule la pente moyenne passe, la douce tombe
  trop court, la raide saute par-dessus) ; 3 s sur la planche : 90 cm ; piège de la planche
  deux fois moins penchée.
- **chute7** : le bateau avance, la bouteille tenue en haut du mât tombe au pied du mât ;
  geste 1 la trace vue du quai (une courbe), geste 2 la même vue du bateau (`repere`, une
  verticale le long du mât), geste 3 la vitesse du bateau réglable (arrêté, lent, rapide).
  Défi d'atelier : la bouée, qu'on n'atteint qu'en lâchant **avant** d'être au-dessus ; 4 m/s
  pendant 1 s ; piège du bateau qui freine. La ref de la carte est dans la trouvaille.

**Essayé dans Chrome** : `jouer_moule.py --dev chute` joue les six étapes de l'île sans
erreur ; `/home/molina/essai-college/ateliers-chute.py` fait les vrais gestes et lit le
compteur (`data-chrono`) : chute libre 5 · 15 · 25 · 35 · 44 · 54 au bouton comme du doigt,
planche 12 · 36 · 61 · 85, cerceau traversé par la seule pente moyenne, bouteille posée en
y = 198 sur le pont et qui avance avec le bateau, bouée ratée en lâchant au-dessus (coup de
pouce), atteinte en lâchant 1,45 s après le départ. Photos `essais/vues/atelier-chute5-*`,
`atelier-chute7-*`. Comptes : 111 étapes du moule, 117 construites, 173 jouables, 74, 109 à
refaire, 112 validables ; 2 892 essais (le flottant du dépôt du journal passe seul). Objet
« planche » ajouté au matériel.

**Pas en ligne** : à construire sur l'accord de Jérôme. Îles suivantes proposées, dans le
même monde de côté : Le ciel (orbites : il faudra une attraction centrale), L'air, Le chaud.

## 28. Le 7 décembre 2026, suite : « Le ciel » au collège, le monde d'un astre

Jérôme : « passe à la prochaine île, on mettra en ligne la prochaine fois ». L'île suivante
de l'ordre proposé est **Le ciel** : quatre étapes du collège, ciel5 « Le canon sur la
montagne », ciel6 « La pomme et la Lune », ciel7 « La mer qui monte », ciel8 « Les lunes en
retard » (ref Star Wars). Les étapes 9 à 11 sont du lycée.

**L'atelier a appris le monde d'un astre** (`monde: "astre"`, ATELIER.md § 3 quater) : une
Terre ronde au milieu, sans bords, qui attire tout corps libre vers son centre en 1/d²
(`pesanteurDeLAstre`, force appliquée à chaque image, pas moteur 1/240 s : une orbite basse
tient trois tours à 0,3 pixel près) ; un **canon** (`tir`, bouton « Tirer », réglage `tir`
dont les valeurs sont étiquetées en km/s à l'échelle de la vraie Terre : la vitesse d'orbite
à 80 pixels du centre, 71,2 px/s, vaut 7,9 km/s) ; un réglage **`distance`** qui pose un
corps à tant de rayons du centre ; un compteur **`pesanteur`** (« distance au centre : 2,0 R »,
« pesanteur : g ÷ 4,0 », et la force en flèche). Ce qui touche l'astre s'y arrête net :
mesuré avant d'écrire, un boulet à 7,5 km/s retombait à 111° puis glissait autour de la Terre
jusqu'à la cible du défi. Deux pièges rencontrés : le frottement de l'air par défaut de la
patinoire (0,02) s'appliquait aussi à l'astre et faisait retomber tous les tirs (trouvé dans
Chrome, corrigé : zéro de côté et autour d'un astre) ; les pictos ne connaissent que les
classes t, p, e, c.

**Les quatre fiches** (`contenus/ciel.js`, `FICHES_DU_COLLEGE` passe à 15) :

- **ciel5** : le canon réglable (3, 6, 8, 11 km/s) et sa trace ; geste 2 le tir à 11,2 km/s
  sans réglage (la libération) ; geste 3 la Lune qui tombe de 1,4 mm par seconde. Défi
  d'atelier : la cible derrière la Terre, atteinte à 8 km/s seulement (vérifié par
  simulation : 7,5 retombe à 111°, 9 passe à 148 px) ; 1 440 ÷ 90 = 16 tours ; piège des
  astronautes qui flottent.
- **ciel6** : la pomme à 1, 2, 3 ou 4 R avec le compteur (g ÷ 4, ÷ 9, ÷ 16) et « Lâcher » ;
  la droite jusqu'à la Lune à 60 R (÷ 3 600, 1,4 mm/s) ; F = G m₁ m₂ ÷ d². Défi 9,8 ÷ 9 ≈ 1,1 ;
  cocher ; piège de la Lune deux fois plus lourde.
- **ciel7** : des dessins (`marees()`) et un **film** de 25 images : la Terre vue du pôle Nord
  tourne en 24 h sous deux bosses tournées vers la Lune, « nous » passons dans une bosse
  toutes les 12 h ; les trois flèches (eau proche, Terre, eau loin) ; le Soleil aligné
  (vives-eaux). Défi 6 h + 12 h 25 ≈ 18 h ; cocher ; piège de la Bretagne à l'opposé de la
  Lune (marée haute).
- **ciel8** : Rømer et Io (`jupiter()`), le chemin de lumière en plus (300 millions de km, 22
  min mesurées, 16 min 40 s aujourd'hui), un **tableau** (Lune 1,3 s, Soleil 8 min 20 s,
  Neptune 4 h, l'étoile voisine 4 ans), regarder dans le passé (Véga 25 ans, Andromède 2,5
  millions d'années). Défis 384 000 ÷ 300 000 = 1,3 s ; 500 s ≈ 8 min ; piège du Soleil
  éteint. La ref Star Wars est dans la trouvaille.

**Essayé dans Chrome** : `jouer_moule.py --dev ciel` joue les huit étapes sans erreur ;
`/home/molina/essai-college/ateliers-ciel.py` fait les vrais gestes : 3 km/s retombe à 15
px du canon, 6 km/s à 42 px, 8 km/s est encore à 81 px du centre après 6,5 s (orbite), 11
km/s à 258 px et s'éloigne ; le défi rate à 6 et 11 km/s et réussit à 8 ; la pomme se pose à
40, 80, 120, 160 px du centre pour 1 à 4 R (son centre, exactement) et, lâchée de 4 R, tombe
de 22 px en 2,5 s (½ × 6,2 × 2,5² = 19 au départ, puis la pesanteur grandit en approchant). Photos `essais/vues/atelier-ciel5-*`, `atelier-ciel6-*`. Comptes : 115
étapes du moule, 121 construites, 177 jouables, 78, 113 à refaire, 116 validables ; 2 901
essais. Objet « pèse-personne » ajouté au matériel.

**Pas en ligne** : Jérôme a dit qu'on mettrait en ligne la prochaine fois (La chute et Le
ciel attendent ensemble). Îles suivantes dans l'ordre proposé : L'air, Le chaud.

## 29. Le 6 décembre 2026 : « Le poids de l'air » au collège, le monde de la pression

Jérôme : « passe à L'air, mise en ligne la prochaine fois ». L'île est une île d'avant
l'océan (ses résumés sont dans `carte/episodes.js`, ses pictos dans `carte/pictos.js`, déjà
écrits) : six étapes du collège, air6 « Le clou et la raquette », air7 « La colonne de dix
mètres », air8 « Plus profond, plus fort » (ref One Piece), air9 « Le fond qui tombe », air10
« La seringue bouchée », air11 « La montagne et le ballon » (ref Inoxtag). L'étape 12 est du
lycée.

**L'atelier a appris le monde de la pression** (`monde: "pression"`, ATELIER.md § 3
quinquies) : plus de moteur physique, un **curseur** (le premier corps) qu'on traîne sur un
axe entre deux bornes, et un **manomètre** qui écrit les mesures (un cadran à aiguille quand
il y a une pression à lire). Six modes, un par étape, avec leurs réglages : `surface` (le
marcheur sur la neige, `appui` en cm² et `masse` en kg ; au-delà du `seuil` la neige cède et
il n'avance plus), `barometre` (le tube de Torricelli qu'on soulève : la colonne reste à
p ÷ ρ g, le vide grandit ; `liquide`, `air`), `profondeur` (la sonde, p = p₀ + ρ g h),
`verin` (le petit piston, le grand qui monte `rapport` fois moins avec la moto qui le `suit`,
bloqué au-delà de `bras`), `seringue` (p × V constant, le piston revient ; `contenu` l'eau ne
bouge pas, `bouchon` ouvert 1 bar), `altitude` (le ballon le long de la montagne, atmosphère
standard, le ballon gonfle). Tout se calcule dans `atelier.js` sans écran
(`mesuresDeLaPression`, essais dans `atelier.test.js`). Un objectif peut maintenant exiger
des réglages (`objectif.reglages`) : dans la seringue, le cercle ne suffit pas, il faut
boucher. Pièges rencontrés : des constantes déclarées après `construireLeMonde()` (zone
morte temporelle : « Cannot access 'regle' before initialization », trouvé dans Chrome, remis
en fonctions déclarées) ; l'échelle des altitudes du ballon décalée d'un rayon par rapport
aux montagnes (4 290 m lu au sommet du mont Blanc, corrigé : tout se compte depuis le centre
du ballon posé) ; mon script d'essai lisait le premier atelier de la page au lieu du dernier.

**Les six fiches** (`contenus/air.js`, `FICHES_DU_COLLEGE` passe à 21) :

- **air6** : l'enfant en bottes (9 800 Pa) s'enfonce, l'adulte en raquettes (3 920 Pa) passe,
  la neige portant 8 000 Pa ; les talons (392 000 Pa), l'éléphant (83 000 Pa), l'air sur la
  main (1 000 N). Défi d'atelier : faire traverser l'adulte jusqu'au chalet (raquettes) ;
  600 ÷ 0,3 = 2 000 Pa ; piège de l'éléphant et du talon aiguille (6 millions de Pa).
- **air7** : soulever le tube, la colonne reste à 76 cm ; beau temps 78 cm, tempête 73,5 cm ;
  l'eau 10,3 m et les fontainiers de Florence ; 76 cm = 1 013 hPa. Défis 1 030 ÷ 13,6 ≈ 76
  (tolérance 1) ; cocher ; piège du mont Blanc (42 cm, puy de Dôme 1648).
- **air8** : la sonde, 1 bar tous les 10 m ; le mercure (14 bars à 10 m) ; le tonneau de
  Pascal en dessin (« on raconte »). Défis 3 bars à 20 m ; ranger (verre, piscine, tube) ;
  piège de la piscine et de la baignoire. One Piece dans la trouvaille.
- **air9** : le fond qui tombe quand l'eau versée atteint le niveau du bassin (dessins
  `tubeAuFond()`), puis le vérin : 500 N soulèvent la moto de 2 000 N, même taille bloqué,
  dix fois plus large 12 cm pour 120 cm. Défi d'atelier : la marque à 30 cm, seul « 4 fois
  plus » passe (même taille bloqué, 10 fois plus 12 cm) ; 100 N × 50 = 5 000 N ; piège du
  piston qui monte de 2 cm.
- **air10** : p × V = 60 ; l'eau ne se serre pas ; ouverte, l'air s'échappe. Défi d'atelier :
  3 bars en commençant bout ouvert (il faut boucher : `objectif.reglages`) ; 60 ÷ 3 = 20 mL ;
  piège du plongeur qui bloque sa respiration (6 L → 18 L).
- **air11** : 554 hPa au mont Blanc, 505 à 5 500 m, 314 à l'Everest ; le ballon triple ; dix
  tonnes d'air par mètre carré, la cabine d'avion. Défis 800 ÷ 8 = 100 hPa (tolérance 5) ;
  cocher ; piège des chips en avion (cabine à 800 hPa). Inoxtag dans la trouvaille.

**Essayé dans Chrome** : `jouer_moule.py --dev air` joue les dix étapes sans erreur ;
`/home/molina/essai-college/ateliers-air.py` fait les vrais gestes : l'enfant en bottes
s'enfonce de 13 px et n'avance pas, en raquettes il traverse ; le tube soulevé de 40 px
garde sa colonne à 76,0 cm (vide 36 cm) ; tempête 73,5 cm, beau temps 78,0 cm, eau 10,6 m ;
la sonde à 10 m lit 2,0 bar, au fond 4,9 bar, dans le mercure 14,5 bar ; le piston « même
taille » reste en (70, 60) avec « 2 000 N, trop lourd », « 10 fois plus » descend de 120 cm
pour 12 cm ; la seringue revient en 0,7 s, tenue à fond 15 mL et 4,0 bar, pleine d'eau ne
bouge pas, ouverte reste enfoncée à 1 bar ; le ballon lit 556 hPa au mont Blanc et 314 à
l'Everest (volume × 3,2) ; les trois défis ratent avec le mauvais réglage et réussissent avec
le bon. Photos `essais/vues/atelier-air6-*` à `atelier-air11-*`. Comptes : 121 étapes du
moule, 127 construites, 183 jouables, 78, 119 à refaire, 122 validables ; 2 917 essais.
Objets ajoutés au matériel : seringue, deux seringues, tuyau souple, téléphone baromètre ;
doublon « pèse-personne » retiré d'`objets.js`.

**Pas en ligne** : La chute, Le ciel et L'air attendent ensemble la mise en ligne, sur
l'accord de Jérôme. Île suivante dans l'ordre proposé : Le chaud.

## 30. Le 6 décembre 2026 : « Le chaud et le froid » au collège, le monde de la chaleur

Jérôme : « passe au Chaud, mise en ligne la prochaine fois ». L'île a ses quatre fiches du
primaire dans `contenus/chaud.js` et ses résumés dans `carte/iles/chaud.js` et
`chaud.suite.js` : quatre étapes du collège, chaud5 « La cuillère brûlante », chaud6 « Le
sable et la mer », chaud7 « Les grains qui gigotent », chaud8 « Le froid a un fond » (ref La
Reine des neiges). Les étapes 9 à 12 sont du lycée.

**L'atelier a appris le monde de la chaleur** (`monde: "chaleur"`, ATELIER.md § 3 sexies),
bâti comme celui de la pression : pas de moteur, un **curseur** (le premier corps, un disque)
traîné sur un axe, et un **thermomètre** qui écrit les mesures. Trois modes : `barre` (la
sonde le long d'une barre dont le bout trempe dans la soupe à 80 °C ; le temps passe dix fois
plus vite ; T(x, t) = froid + (chaud − froid) erfc(x ÷ 2√(a t)), `matiere` inox 4, cuivre 111,
bois 0,15 mm²/s ; la barre est colorée du rouge au bleu, un cadran en haut à gauche),
`soleil` (le soleil traîné du matin au soir au-dessus d'un kilo de sable et d'un bac au choix,
24 kJ chacun au bout du jour ; ΔT = Q ÷ m c ; `bac` eau 4 185, huile 2 000, fer 450 ; `masse`
1, 10, 100 kg ; un thermomètre par bac), `grains` (la molette d'un thermomètre de `min` à
`max` °C et une boîte de 36 molécules qui s'agitent d'autant plus que c'est chaud : rangées
et vibrant dans un solide, serrées en bas dans un liquide, partout dans un gaz ; `molecules`
18 l'eau, 29 l'air, avec leurs points de fusion et d'ébullition ; `pollen` : un gros grain
bousculé ; `kelvin` : la ligne en K ; la molette **bute au zéro absolu**). Les formules sont
pures et essayées sans écran (`erfc`, `temperatureDeLaBarre`, `echauffement`,
`vitesseDesMolecules`, `etatDeLaMatiere`, `mesuresDeLaChaleur`, `plancherDuCurseur`). Le
curseur peut maintenant partir ailleurs qu'en 0 (`departDuCurseur`) et avoir un plancher.
Dans `Atelier.svelte`, ce qui était « pression » est devenu « curseur » (`CURSEUR`,
`geometrieDuCurseur`, `placerLeCurseur`, `avancerLeCurseur`, `dessinerLeCurseur`). Même
piège que la veille : une constante (`N_MOLECULES`) déclarée après `construireLeMonde()`,
trouvée dans Chrome, remontée en tête.

**Les quatre fiches** (`FICHES_DU_COLLEGE` passe à 25) :

- **chaud5** : l'inox brûle, le bois non ; la sonde à 5 cm après 5 min lit 38 °C ; le cuivre
  chauffe tout le manche, le bois reste tiède à 2 cm ; le radiateur et le Soleil en dessin
  (convection, rayonnement). Défi d'atelier : le manche de la poêle, seul le bois passe
  (`objectif.reglages`) ; cocher conduction (manche, carrelage) ; piège des deux cuillères du
  tiroir (même température, la joue sent la chaleur qui part).
- **chaud6** : 24 kJ par bac, le sable à 50 °C, l'eau à 25,7 ; le fer à 73,3, 100 kg d'eau
  à 20,1 ; la nuit en tableau (15 °C contre 19,5). Défis 4 185 × 2 × 10 = 83 700 J ; atelier
  « plus vite que le sable » (le fer) ; piège de la chaleur reçue (autant l'un que l'autre).
- **chaud7** : glace, eau, vapeur en montant la molette ; l'air à 502 m/s ; le pollen de
  Brown et Einstein. Défis atelier (le pollen à 80 °C, `objectif.reglages`) ; 500 × 60 =
  30 km ; piège du verre immobile.
- **chaud8** : l'air liquide vers −194 °C, gelé vers −213, la butée à −273,15 °C ; le
  tableau °C / K ; 283 K contre 293 K. Défis 27 + 273 = 300 K (tolérance 1) ; atelier « au
  fond » ; piège du double de 10 °C. Elsa dans la trouvaille.

**Essayé dans Chrome** : `jouer_moule.py --dev chaud` joue les huit étapes sans erreur ;
`/home/molina/essai-college/ateliers-chaud.py` fait les vrais gestes : la sonde à 5 cm lit
22 °C après 1 min, 40 °C après 5 min 35 s ; le cuivre au bout 47 °C, le bois à 2 cm 23 °C ;
le soleil au soir 24 kJ, 50,0 °C et 25,7 °C, le fer 73,3 °C, 100 kg d'eau 20,1 °C ; la
molette à 120 °C donne un gaz, à −30 °C un solide, l'air à 20 °C 502 m/s ; à −200 °C l'air
est liquide (73 K) ; tout en bas, la molette s'arrête en y = 235 à −273,15 °C, 0 K, « plus
rien ne bouge » ; les quatre défis d'atelier ratent avec le mauvais réglage et réussissent
avec le bon. Photos `essais/vues/atelier-chaud5-*` à `atelier-chaud8-*`. Comptes : 125 étapes
du moule, 131 construites, 187 jouables, 82, 123 à refaire, 126 validables ; 2 928 essais.
Objets ajoutés au matériel : cuillère en bois, congélateur.

**Pas en ligne** : La chute, Le ciel, L'air et Le chaud attendent ensemble la mise en ligne,
sur l'accord de Jérôme. Îles suivantes dans l'ordre proposé : L'étincelle (circuit, aimant,
rayon), la matière, puis les Nombres.

## 31. Le 6 décembre 2026 : L'étincelle et Le rayon au collège, trois mondes d'un coup

Jérôme : « passe à l'étincelle puis la matière puis les nombres et la mise en ligne ensuite ».
L'étincelle, c'est « Le circuit » (six étapes du collège, circuit4 à circuit9) et « L'aimant »
(trois, aimant6 à aimant8) ; « Le rayon » (trois, rayon6 à rayon8, archipel des Ondes) avait
été annoncé avec elle. Douze fiches, toutes à l'atelier.

**L'atelier a appris trois mondes, et une façon de les ranger.** `Atelier.svelte` dépassait
1 200 lignes avec la pression et la chaleur écrites dedans. Les mondes du 6 décembre vivent
chacun dans son fichier de `src/ateliers/mondes/` (`circuit.js`, `aimant.js`, `optique.js`),
qui dit tout : modes, réglages, nombres et bornes, mesures, axe, crans, état entre deux
images, dessin. `mondes/index.js` les range dans `MONDES_A_CURSEUR` ; `atelier.js` les
contrôle, `Atelier.svelte` les fait vivre par une seule porte. Le suivant s'écrira sans
toucher à ces deux fichiers. Trois nouveautés : le curseur part de là où la fiche le pose ;
un axe peut être un **chemin** (l'ampèremètre fait le tour de la boucle) ; un objectif peut
porter sur une **mesure** ou deux (`objectif.mesure`), la cible devenant facultative : « fais
passer 2 A », « allume la LED avec deux citrons », « une image deux fois plus grande ».
ATELIER.md § 3 septies.

- **Le circuit** (six modes) : `boucle` (0,30 A partout, 0,15 A avec deux lampes, les tirets
  jaunes du courant), `tension` (4,5 V avant la lampe, 0 après, 2,25 V entre deux lampes ; le
  fil coloré et le profil des hauteurs), `ohm` (0 à 12 V par demi-volts, freins de 3, 6, 12 Ω,
  la droite du graphique), `facture` (1 min à 24 h en puissances de dix ; bouilloire, LED,
  télévision, radiateur ; kWh et centimes), `joule` (P = R I², le filament du gris au blanc),
  `citron` (zinc 0,9 V, cuivre 0, magnésium 1,6 V ; la LED à 3 V).
- **L'aimant** (trois modes) : `fil` (la boussole sous un fil tendu du sud au nord ; 20 I h ÷
  r² µT contre 20 µT pour la Terre ; 79° sous le fil, 27° à 3 cm, de l'autre côté sur le fil
  ou courant retourné), `moteur` (la bobine-aimant et ses pôles qui changent de côté, 60 tours
  par minute à 1 A ; sans collecteur elle s'aligne), `bobine` (la tension naît de la vitesse
  du doigt ; 1 000 spires et un geste vif allument la lampe, 100 jamais).
- **L'optique** (trois modes) : `foyer` (l'écran derrière une lentille de 20 ou 8 dioptries,
  ou une vitre ; le papier noircit au foyer), `image` (la bougie et les deux rayons ; la loupe
  et ses prolongements en pointillés), `lumiere` (de mille à un milliard de km : 1,3 s la Lune,
  8 min 20 s le Soleil, 35 min Jupiter ; une fusée, un avion).

**Les douze fiches** (`FICHES_DU_COLLEGE` passe à 37) : circuit4 (l'ampèremètre avant et
après, le tuyau plein de billes ; 1,8 milliard de milliards d'électrons par seconde ; piège
de la guirlande de dix ampoules), circuit5 (la pointe rouge, deux piles, deux marches ;
1,5 × 3 = 4,5 V ; piège de l'oiseau sur la ligne), circuit6 (la droite d'Ohm, 2 A sous 12 V
avec 6 Ω ; R = 15 Ω ; piège du fil coupé en deux), circuit7 (la bouilloire contre la lampe, la
LED dix heures ; 6 kWh ; piège 60 W × 4 h = 10 W × 24 h ; Doc Brown dans la trouvaille),
circuit8 (le filament au-dessus de 2 000 °C ; 18 W ; piège des lignes à haute tension),
circuit9 (deux cuivres : rien ; quatre citrons ; la pile de Volta ; deux citrons au magnésium ;
5 citrons ; piège de la pomme de terre), aimant6 (Ørsted ; 200 µT ; piège du fil sans courant),
aimant7 (le collecteur ; 100 tours par seconde ; piège du courant coupé), aimant8 (l'aimant
vif, les spires, l'alternateur en dessin ; 1,6 V ; piège de l'aimant immobile), rayon6 (le
foyer à 5 et 12,5 cm ; 10 dioptries, 10 cm ; piège de la loupe à moitié cachée), rayon7 (deux
rayons, la loupe ; 8 cm ; piège de l'écran qu'on enlève), rayon8 (la Lune, le Soleil, l'avion
19 ans, Jupiter ; 150 millions de km ; piège de l'étoile à cent années-lumière ; Lucky Luke
dans la trouvaille).

**Essayé dans Chrome** : `/home/molina/essai-college/ateliers-etincelle.py` fait les vrais
gestes, et les douze défis d'atelier ratent avec le mauvais réglage et réussissent avec le
bon. Un vrai défaut trouvé ainsi : un geste très vif faisait sauter l'aimant, d'une image à
l'autre, par-dessus la zone où le flux change, et la lampe restait éteinte ; la tension se
calcule maintenant sur la variation du flux entre deux images (− N ΔΦ ÷ Δt), lissée sur 12 ms.
Deux réglages de la scène et du geste portant le même nom, le script clique désormais dans le
dernier atelier. Objets ajoutés au matériel : multimètre, clou galvanisé, chargeur de
téléphone, aimant rond, fil de cuivre, lampe à manivelle. Comptes : 137 étapes du moule,
143 construites, 199 jouables, 94 sur les dernières îles, 135 à refaire, 138 validables ;
2 960 essais.

## 32. Le 6 décembre 2026, suite : la Matière au collège, la paillasse

Deuxième île de la commande du jour. « Le grand tri » a cinq étapes du collège (tri7 à tri11,
pas de lycée) et « Le cœur de l'atome » deux (coeur1, coeur3 ; la 4 et les suivantes sont du
lycée). Sept fiches, à l'atelier.

**Le monde de la matière** (`src/ateliers/mondes/matiere.js`, ATELIER.md § 3 septies), branché
par la porte de la veille, sans toucher au reste : sept modes. `distillation` (le bouton de la
plaque ; la température **s'arrête au palier** de ce qui bout, 78 °C tant qu'il reste de
l'alcool, 100 °C tant qu'il reste de l'eau ; l'eau salée donne de l'eau douce, le vin de
l'alcool à 91 %), `saturation` (36 g de sel, 39 à chaud ; 200 g de sucre, 480 à chaud),
`concentration` (C = m ÷ V, le goût du soda à 100 g/L), `masse` (le bicarbonate dans le
vinaigre sur la balance : 265,0 g avec le ballon au goulot, 262,4 g sans), `air` (la laine de
fer qui rouille prend le dioxygène, l'eau monte d'un cinquième en quatre jours), `plaque`
(Becquerel : la plaque noircit sous l'uranium, au soleil comme dans le noir, avec l'ombre de la
croix de cuivre ; rien sous le sel de cuisine), `etoile` (la température au cœur, de 10 millions
à 3 milliards de degrés, et les couches de la fusion ; le Soleil bute à 100 millions et finit
au carbone, la géante va jusqu'au fer et explose). Nouveauté de la porte : un monde peut dire
quels réglages remettent tout à neuf (`refaire`) ; changer l'eau salée pour du vin vide le
verre. Trouvé par les gestes dans Chrome : sans cela, le vin distillait… de l'eau salée.

**Les sept fiches** (`FICHES_DU_COLLEGE` passe à 44) : tri7 (l'eau douce, le vin à 78 °C ;
2 × 35 = 70 g ; piège du feu deux fois plus fort, 100 °C quand même), tri8 (36 g, le sucre,
l'eau bouillante ; 180 g ; piège de l'eau ajoutée à une solution saturée), tri9 (40 g/L, le
volume qui dilue ; défi du soda, 25 g dans 0,25 L ; 20 ÷ 0,5 = 40 ; piège du demi-verre de
sirop), tri10 (Lavoisier ; 12 + 32 = 44 g ; piège de la bougie ; la loi de Gamp de Harry Potter
dans la trouvaille ; le résumé de la carte passe du comprimé effervescent au bicarbonate, pour
coller à l'atelier), tri11 (un cinquième ; 0,21 × 50 = 10,5 m³ ; piège de la chambre fermée,
le CO₂ avant le manque d'oxygène ; Apollo 13 dans la trouvaille), coeur1 (le tiroir, la croix ;
du 26 février au 1ᵉʳ mars 1896, bissextile, quatre jours ; piège du sel chauffé, broyé, dissous),
coeur3 (les paliers, la géante, la poussière jusqu'à la Terre en dessin ; 13,8 − 4,6 = 9,2 ;
piège de l'or du Soleil). Objets ajoutés : laine de fer, papier de couleur.

**Un point à trancher par Jérôme** : sur « Le cœur de l'atome », l'étape du collège coeur1
(Becquerel) porte le numéro 1, avant l'étape du primaire coeur2 (les dés). Le jeu suit l'ordre
des numéros, comme sur « Pousser, tirer » (1, puis 2 du collège, puis 7 du primaire) : l'île
s'ouvre donc maintenant sur coeur1. Essayé : faire passer le primaire d'abord sur toutes les
îles changeait aussi l'ordre déjà validé de « Pousser, tirer » ; abandonné. Si Jérôme préfère
que coeur2 s'ouvre la première, il suffira d'une exception pour cette île.

**Essayé** : `ateliers-matiere.py` (les sept défis ratent avec le mauvais réglage, réussissent
avec le bon), `jouer_moule.py --dev tri coeur`. Comptes : 144 étapes du moule, 150 construites,
206 jouables, 101 sur les dernières îles, 142 à refaire, 145 validables.

## 33. Le 6 décembre 2026, fin : les Nombres au collège, les mathématiques à l'atelier

Troisième et dernier archipel de la commande. Six îles, vingt-trois étapes du collège : « Les
parts du gâteau » (parts6 à 8), « Sous zéro » (zero5 à 7), « La même recette » (recette4 à 8),
« Les briques » (briques5 à 8), « Géants et minuscules » (geants5 à 8), « Le côté du carré »
(racine5 à 8). Aucune étape du lycée sur ces îles : elles se jouent désormais en entier.

**Deux mondes de mathématiques** (`src/ateliers/mondes/nombres.js`, `puissances.js`, ATELIER.md
§ 3 septies), sur le principe de tous les mondes à curseur : une glissière, un compteur qui écrit
le calcul, un dessin qui le montre. Les nombres : `somme` (les barres recoupées jusqu'à ce que
les parts tombent juste), `produit` (une fraction d'une bande du carré), `division` (les verres
dans la bouteille), `soustraction`, `oppose`, `signes` (la droite des relatifs, les sauts à
reculons), `prix` (la droite qui passe, ou non, par zéro), `pourcentage`, `soldes`, `course`.
Les puissances : `facteurs` (l'arbre des briques premières), `carreaux` (le PGCD), `phares` (le
PPCM), `impairs` (les paires de points), `echelle`, `exposants`, `valise` (l'écriture
scientifique), `louche` (l'ordre de grandeur), `racine2` (√2 approchée sans jamais l'atteindre),
`simplifier`, `pythagore`, `escargot` (la spirale de Théodore). Presque tous les défis d'atelier
portent sur une mesure (`objectif.mesure`) : l'enfant cherche lui-même où lâcher le curseur.

**Les vingt-trois fiches** (`FICHES_DU_COLLEGE` passe à 67). Les résumés et les pictos des
Nombres étaient déjà dans `lignes-des-nombres.js` et `pictos-des-nombres.js` : rien à déplacer.
« Les parts du gâteau » reçoit son premier fichier de contenus, `contenus/parts.js` (ses cinq
étapes du primaire sont des épisodes écrits à la main), inscrit aussi dans le registre des défis
(`registre/defis-du-moule.js`). Dans `recette.js`, l'aide s'appelle `etalage()` : `ardoise()`
y désignait déjà l'ardoise du marchand. Chaque fiche garde le déroulé : un pari, deux ou trois
gestes, un défi d'atelier, un défi de calcul avec ses erreurs attendues, un piège (2/5 pour
1/2 + 1/3, 12 × 1/2 plus grand que 12 ?, 0 − (−6), (−2)³, la taille proportionnelle à l'âge,
les intérêts composés, deux baisses de 50 %, l'aller-retour à 45 km/h, le taxi, 91 premier ?,
14 et 15, PPCM de 5 et 10, n² + n + 41 d'Euler, 10⁻² négatif ?, 10² + 10³, 25 × 10³, le milliard
de secondes, √9, √8 = 4√2 ?, √(a + b), le triangle 1, 2).

**Essayé** : `/home/molina/essai-college/ateliers-nombres.py` ouvre les vingt-trois fiches, fait
le pari et les gestes, puis rate chaque défi d'atelier au mauvais endroit et le réussit au bon :
23 sur 23. `jouer_moule.py --dev` sur les six îles. Comptes : 167 étapes du moule, 173
construites, 229 jouables, 101 sur les dernières îles de l'océan (les Nombres n'en font pas
partie), 165 à refaire, 168 validables ; 3 005 essais.

**Mise en ligne, le 6 décembre 2026 à 17 h 18** (heure du serveur), sur l'accord donné dans la
commande : `npm run build` dans le clone servi, sur main `e8672c1` ; l'empreinte sha256 de
`dist/index.html` est la même dans le conteneur `algebre`, et les morceaux de chaque île
(`parts-*.js`, `circuit-*.js`, `racine-*.js`…) y contiennent les nouvelles fiches. Sont donc en
ligne d'un coup : La chute, Le ciel, L'air, Le chaud (§ 27 à 30), L'étincelle et Le rayon
(§ 31), la Matière (§ 32) et les Nombres (§ 33). Reste à trancher avec Jérôme : « Le cœur de
l'atome » qui s'ouvre sur coeur1 (§ 32).

## 34. Le 6 décembre 2026 : « La balance » au collège, le monde de la balance

**Décision de Jérôme** sur le point laissé ouvert au § 32 : « garde coeur1 en premier ». « Le cœur
de l'atome » continue de s'ouvrir sur coeur1 (Becquerel, collège), avant coeur2 (les dés,
primaire) : l'ordre des numéros reste la seule règle, sans exception par île. Puis : « passe à la
balance ».

Cinq étapes du collège sur l'île (balance3 à 7), première île de L'Inconnue ; balance8 et 9 sont
du lycée et attendent. **Un monde de plus**, `src/ateliers/mondes/balance.js` (ATELIER.md § 3
septies), branché par la même porte que les six autres : une glissière, un compteur, un dessin.
Cinq modes, un par étape :

- `equation` : des sacs et des billes sur les deux plateaux, la balance qui bascule doucement
  vers le côté le plus lourd ; le curseur remplit les sacs. Le réglage `pesee` fait défiler les
  lignes du calcul (3x + 2 = x + 10, puis 2x + 2 = 10, 2x = 8, x = 4) : la balance se redresse
  toujours à 4, ce qui montre, mieux qu'une phrase, que les gestes gardent la solution ;
- `phrases` : l'énigme en deux programmes de calcul (x, × 2, + 7 d'un côté, 25 de l'autre),
  le signe =, < ou > entre les deux résultats ;
- `penchee` : la balance penchée, et **chaque essai marqué sur la glissière**, vert s'il convient,
  rouge sinon. C'est un état du monde (`etatDeDepart`, `avancer`), effacé quand on change
  d'inéquation (`refaire`). Le défi demande toutes les solutions puis la plus grande
  (`objectif.mesure` à deux mesures, `trouvees` et `x`) : sauter d'un coup jusqu'à 4 rate,
  il faut passer sur chaque nombre. Avec −2x < 6, plus de sacs (un sac ne contient pas −3
  billes) : deux barres posées sur le zéro comparent les deux côtés ;
- `systeme` : deux petites balances. Le sac bleu suit la glissière, le rouge prend le reste des
  dix billes : la première balance est donc droite partout (un indice ne suffit pas), la
  seconde une seule fois. Ou une cour de poules et de lapins : les têtes, puis les pattes ;
- `droites` : le quadrillage, deux droites, x traîné sous l'axe ; un point sur chaque droite,
  l'écart entre eux, le point commun entouré. Parallèles : jamais ; confondues (y = 2x + 2 et
  y = 2(x + 1), en tirets) : partout. Les sacs du § précédent y deviennent y = 10 − x et
  y = x + 2, qui se croisent en (4 ; 6) : le lien entre les étapes 6 et 7.

**Les cinq fiches** (`contenus/balance.js`, aide `atelier()`, `FICHES_DU_COLLEGE` passe à 72) ;
résumés et pictos passés de `carte/iles/balance.suite.js` à `balance.js`. Les pièges : 2x + 9 =
5x + 3 (l'inconnue finit à droite), « le triple de l'âge de ma sœur, à nous deux 24 ans », −2x
< 6, un seul indice pour deux sacs, deux droites de même pente. La ref de la carte (Fort Boyard)
revient une fois, dans la trouvaille de balance4 : l'énigme du Père Fouras, qui est aussi le défi
d'atelier, sans son nom. Matériel : un objet nouveau, quatre gobelets (balance3, les haricots
cachés dessous) ; les pièces de 1 et 2 € de balance6 (7 pièces, 10 €).

**Essayé** : `/home/molina/essai-college/apercu-balance.py` et `apercu-balance-reglages.py`
(chaque mode, chaque valeur de réglage, photographiés après un geste) ; `ateliers-balance.py`
rate chaque défi au mauvais endroit et le réussit au bon : 5 sur 5 ; `jouer_moule.py --dev
balance` : les sept étapes de l'île, sans erreur. Deux défauts vus sur les photos et corrigés :
les deux droites prenaient la même couleur (celle de l'île est rouge, la seconde droite est
maintenant bleue), et les points posés sur l'axe étaient coupés par le bord du quadrillage.
Comptes : 172 étapes du moule, 178 construites, 234 jouables, 106 sur les dernières îles de
l'océan, 170 à refaire, 173 validables ; 3 016 essais. **Pas en ligne** : la mise en ligne
attend l'accord de Jérôme.

## 35. Le 6 décembre 2026, soir : la seconde, en maths d'abord

**Demande de Jérôme** : « Laisse le robot de côté et prépare toutes les routes, îles et parcours du
niveau lycée pour la seconde en commençant par les maths. Je regarderai demain matin. » Fait et
poussé, **pas en ligne**. Le détail est dans `SECONDE.md`, à la racine. En bref :

- **Les îles.** Une île nouvelle, « La boîte noire » (les fonctions, archipel Les Courbes, clé
  `boite`, neuf étapes du lycée) : aucune île ne portait le plus gros chapitre de seconde. Douze
  étapes du lycée au bout du sentier de neuf îles (zero8, zero9, racine9, recette9, tresor11,
  tresor12, compas12, des11, sondage9, robot11, robot12, python12). Une île sans carte reste sur la
  carte si sa source dit `preparee: true` (la fabrique la mettait dans la brume). 528 étapes, 52
  îles, 36 lignes de l'océan ; les dispositions à la main des Nombres et des Formes recalculées.
- **Les routes.** Treize liens entre îles écrits dans le parcours avec leur phrase, à verser dans
  `LIENS` quand les deux étapes se joueront.
- **Le parcours.** `src/parcours/seconde-maths.js` : onze chapitres dans l'ordre du programme de
  2019, 75 étapes sur seize îles (38 se jouent, 13 attendent leur fiche du collège, 24 sont à
  construire pour le lycée). `parcours.js` : `classeDeLEtape` (le cycle de la notion principale),
  `notionsNonCouvertes`, `controlerLesParcours`. L'essai exige que toute notion de seconde en maths
  soit touchée. Rien dans le jeu ne lit encore le parcours.
- **La carte des notions.** Dix-huit notions de seconde ajoutées, trois cycles corrigés
  (`ensembles` et `quantificateurs` en seconde, `tangente` en première), `balance8` vise x² = a.
- **La physique-chimie et la SNT** : inventaire seulement (`SECONDE.md` § 6) : trois étapes de
  physique à créer (vecteur vitesse, énergie de changement d'état, décibels), trois thèmes de SNT
  sans île (réseaux sociaux, localisation, photographie numérique).

Comptes : 3 050 essais. Photos : `essais/vues/seconde-*.png`. **À décider par Jérôme** : la forme
des étapes du lycée, l'affichage de la classe, l'ordre des chantiers (cartes de seconde, fiches du
collège manquantes, physique-chimie), et le nom de l'île.

## 36. Le 7 décembre 2026 : la seconde en physique-chimie, les parcours en détail, les cartes de type Pokémon

**Demande de Jérôme** : « continue avec la physique-chimie de seconde. Tu passeras à la conception des
parcours en détail et des cartes de type Pokémon. N'oublie pas les références dont on a parlé à
l'histoire des sciences, à l'interdisciplinarité, les liens interdisciplinaires, et les références à la
pop culture » (le catalogue du 5 décembre, § 9). Fait et poussé, **pas en ligne**. Le détail est dans
`SECONDE.md` § 6, 8 et 9, et dans `CARTES-POKEMON.md`. En bref :

- **La physique-chimie.** Une île nouvelle, « Le tambour » (le son, archipel Les Ondes et la
  Lumière, clé `tambour`, sept étapes dont deux du collège) : le son n'avait pas d'île et le programme
  de seconde lui consacre un chapitre. Cinq étapes du lycée au bout de quatre îles (chute11 le vecteur
  vitesse, chaud13 l'énergie de changement d'état, circuit12 les lois des nœuds et des mailles,
  circuit13 la caractéristique d'un dipôle, rayon14 l'œil). Treize notions ajoutées, quatre cycles
  corrigés (`construire-une-image`, `dosage-par-la-couleur`, `fission`, `fusion` en seconde), quatre
  ponts. 540 étapes, 53 îles, 37 lignes de l'océan ; la région des Ondes élargie.
- **Le parcours** `src/parcours/seconde-physique-chimie.js` : treize chapitres dans l'ordre des trois
  thèmes du programme de 2019, 84 étapes sur dix-sept îles (48 se jouent, 9 attendent leur fiche du
  collège, 15 sont à construire, 12 nouvelles), seize routes. Deux disciplines pour un programme :
  `disciplines: ["physique", "chimie"]`, l'essai exige toutes les notions de seconde des deux.
- **Les parcours en détail.** Chaque chapitre des deux parcours porte maintenant `histoire` (une
  anecdote d'histoire des sciences datée, avec son calcul ; « à vérifier » quand ce n'est pas
  recoupé) et `refs` (les univers de culture populaire en réserve, hors des quatre écartés : l'essai
  les refuse). Les routes sont les liens interdisciplinaires. Vingt-quatre chapitres, aucun vide.
- **Les cartes de type Pokémon** : `CARTES-POKEMON.md`, proposition. Une notion est une lignée
  (Base, Niveau 1, Niveau 2, Légendaire), calculée depuis la carte des notions ; la carte du lycée
  garde le format de l'océan, reçoit un bandeau de lignée et une ligne de plus au verso, pastille ou
  pont ; des étoiles, pas de score ; 49 cartes du lycée pour la seconde, six lots ; six décisions.

Comptes : 3 076 essais, contrôle des notions sans défaut. Photos : `essais/vues/physique-*.png`
(les quatre régions de physique, l'île du tambour dans l'océan). Pièges du jour : la fiche de
l'océan exige sept étapes par île (le tambour en a eu cinq, puis sept : l'écho et le domaine
audible, qui est au programme) ; le phare du circuit était sur le chemin du nouveau tronçon, le
sentier le contourne par deux coudes (`GDG*GDG*`). **À décider par Jérôme** : les six points de
`CARTES-POKEMON.md` § 7, l'ordre des lots de cartes du lycée, la SNT (trois îles sans île), et
toujours la mise en ligne des lots de la balance et de la seconde.

## 37. Le 7 décembre 2026, suite : les lanternes des îles de l'océan

**Jérôme** a remarqué que les ponts entre étapes, visibles sur les premières îles, avaient disparu
depuis le primaire. Exact : les 28 liens écrits à la main n'avaient pas bougé, mais aucune des 46
îles de l'océan n'avait de lanterne, parce que la décision du 4 décembre (les liens se déduisent,
on ne les écrit plus) n'avait que sa première moitié, la carte des notions. Sa demande : « fais les
lanternes sur les îles de l'océan ». **Fait et poussé, PAS en ligne** (il voit la photo d'abord).

- `src/carte/liens-de-l-ocean.js`, `deduireLesLiens(liensEcrits)` : trois sources dans l'ordre, les
  **routes** des parcours (29, avec leur phrase), les **ponts** entre disciplines (56 des 92 ont deux
  étapes sur deux îles différentes ; parmi les paires possibles, celle dont les îles ont le moins de
  lanternes, pour répartir), les **voisines** déduites pour les îles que rien n'a touchées (6, avec
  une phrase qui nomme la notion partagée). Règles : deux îles différentes, jamais deux fois la
  même paire, au plus **quatre lanternes par étape** (ep1 et v3 en avaient trois à la main), les
  étapes en construction en ont comme les autres. 91 liens déduits, 28 écrits gardés ;
  `TOUS_LES_LIENS` dans `monde.js`, lus par `dessin.js` et `liensDe`.
- Essais : `liens-de-l-ocean.test.js` (aucune île de l'océan sans lanterne, paires uniques, quatre
  au plus, les routes d'abord avec leur phrase, les comptes) ; `carte.test.js` : m2 a une lanterne
  de plus, vers l'ombre du bâton (Thalès et Ératosthène). 3 081 essais.
- Photos : `essais/vues/lanternes-*.png` (Les Nombres, Les Courbes, La Matière, Le Souffle ; la fiche
  de « Le sable et la mer » : « 1 lien à allumer, avec Ça monte, ça descend »).
- Répartition : le ressort 24 lanternes, la mesure 18, la vague 14, le circuit 12 ; seize îles n'en
  ont qu'une (le python, le zéro, les briques, le plein, l'aimant, le cadenas, le serveur…). Un pont
  dont les deux notions ne sont touchées que par la même étape (la demi-vie des dés et des noyaux,
  coeur2) ne fait pas de lanterne. **Reste** : la fiche d'une île qui montre ses voisines (NOTIONS.md
  § 6), et des ponts à écrire pour les îles à une seule lanterne.

## 38. Le 7 décembre 2026, soir : les lanternes en ligne, les réponses de Jérôme

**Mise en ligne des lanternes** sur son accord (« ok mets les lanternes en ligne ») : `npm run build`
dans le clone servi sur main `f370d4e`, empreinte de `dist/index.html` identique dans le conteneur.
Tout ce qui est sur main est en ligne.

**Ses réponses aux questions de `CARTES-POKEMON.md` § 7** (écrites sous chaque question) : les niveaux
comme le Chimiodex ; pastille **et** pont au verso, en plus petit ; les étoiles, oui, et la question
de verso réussie allume la route ; la lignée calculée, oui ; premier lot « La boîte noire », la
seconde en maths d'abord ; la SNT en attente, moins prioritaire ; les images sourcées, oui, il
choisit parmi mes propositions ; il ne connaît pas la source des anecdotes « à vérifier », à moi de
les recouper. **Demande nouvelle : un moteur de recherche interne à l'application** (`NOTIONS.md`
§ 6, point 4). Reste à placer dans l'ordre : les fiches du collège manquantes et le moteur de
recherche, par rapport aux cartes de « La boîte noire ».

## 39. Le 7 décembre 2026, soir : le moteur de recherche

**Jérôme** : « fais le moteur de recherche d'abord, puis la boîte noire ». Fait et poussé, **pas en
ligne** : `RECHERCHE.md` à la racine. Un bouton « Chercher » sur la carte et dans l'océan, un panneau,
un index fabriqué à l'ouverture (toutes les étapes de la carte, les 53 îles, les notions touchées par
une étape, les 259 cartes, les archipels), une recherche sans accent ni casse où chaque mot tapé est
le début d'un mot, un classement (titre 9, notion de l'étape 6, ligne 2, texte 1 ; étape et île + 3,
étape jouable + 1). Un résultat mène à l'étape sur la carte, ou à l'île dans l'océan ; depuis
l'océan, une étape ouvre la carte droit dessus (`etapeAMontrer`). « #chercher » pour les essais.
Onze essais (3 092 au total), photos `essais/vues/recherche-*.png`, Chrome sans erreur (« ohm » →
Le frein ; « tambour » dans l'océan → la fiche de l'île ; « frein » depuis l'océan → la carte sur
L'Étincelle). Suite : « La boîte noire », neuf cartes, le premier lot du lycée.

## 40. Le 7 décembre 2026, nuit : « La boîte noire », les neuf premières cartes du lycée

**Jérôme** : « fais le moteur de recherche d'abord, puis la boîte noire ». Fait et poussé, **pas en
ligne**. Le premier lot de `CARTES-POKEMON.md` (validé point par point le même soir) :

- **Neuf cartes** dans `outils/ocean/sources/lycee-1.js`, une par étape « L » de l'île, rangées par
  `rangerAuLycee` (comme `rangerAuCollege`, niveau « L »), le kit de dessin du primaire, les neuf formes
  d'humour une fois chacune, deux refs (Animal Crossing sur le portrait, Super Mario sur la parabole ;
  l'archipel des Courbes en a trois sur vingt-deux cartes). **Deux lignes de plus au verso**, en plus
  petit, comme il l'a décidé : la **pastille** (une anecdote datée, 190 signes au plus, « à vérifier »
  quand ce n'est pas recoupé : Dirichlet 1837, Descartes 1637, Archimède, Leibniz 1684, Apollonius et
  Boyle, Rudolff 1525, Brahmagupta 628, Émilie du Châtelet 1740) et le **pont** (mot pour mot la phrase
  d'une lanterne de l'étape : les cinq routes du parcours de seconde qui partent de l'île ; quatre cartes
  n'ont que la pastille). La fabrique recopie `pastille` et `pont` ; `CarteDeLOcean.svelte` les pose
  dans une case de plus, qui suit la taille du texte.
- **Les essais** : `ocean.test.js` (268 cartes sur 46 îles, 106 P + 153 C + 9 L ; le niveau « L » admis
  partout ; un essai pour le lot : l'île entière, la pastille datée, le pont égal à une lanterne de
  l'étape, l'étape qui reste en construction, jamais de pastille sur une carte d'avant), les comptes dans
  `registre.test.js`, `moule.test.js`, `planches.test.js` (La boîte noire : deux feuilles), `recherche.test.js`,
  `jouer_ocean.py`. 3 093 essais.
- **Ce que le lot ne fait pas encore** (CARTES-POKEMON.md § 2 à 4) : le bandeau de lignée au recto, les
  étoiles et l'album par rangées, la question de verso qui allume la route, l'image sourcée de la
  pastille (les pistes : les Institutions de physique d'Émilie du Châtelet, 1740, Internet Archive, pour
  « La courbe qui raconte »). Ce sont des chantiers d'écran, à faire une fois le lot relu.
- Photos : `essais/vues/boite-planche.png` (les neuf cartes recto et verso), `boite-carte-*.png`.

**Mise en ligne du 7 décembre 2026, fin de soirée**, sur l'accord de Jérôme (« ok mets en ligne le moteur de recherche et la boîte noire ») : `npm run build` dans le clone servi sur main `3e338de`, empreinte de `dist/index.html` identique dans le conteneur. Le moteur de recherche, les neuf cartes de « La boîte noire » et les lanternes de l'océan sont en ligne sous https://algebre.etabl-ia.fr/jeu-physique/.

## 41. Le 7 décembre 2026 : lot 2 des cartes du lycée, Les Ondes et la Lumière

**Jérôme** : « ok passe au lot 2 des cartes, Les Ondes ». Fait et poussé, **pas en ligne**.
`outils/ocean/sources/lycee-2.js` : les neuf cartes du lycée de l'archipel (Le tambour 5 : le tic-tac, le
coup de pistolet, le mur du bruit, la même note deux voix, ce que l'oreille n'entend pas ; Le rayon 4 : la
loi du verre, le rayon prisonnier, le code-barres des étoiles, l'œil), et, en plus du lot, **les deux cartes
du collège du tambour** (le riz qui saute, l'écho de la falaise) : l'île n'en avait aucune, elle a ainsi
ses sept cartes, une par étape, sept formes d'humour. Refs : Les Dents de la mer (mi et fa, 82 et 87 Hz),
Pink Floyd (le prisme et les 574 raies de Fraunhofer), The dress (la couleur est dans le cerveau) ; avec
Lucky Luke, quatre sur dix-neuf cartes de l'archipel. Pastilles : Chladni 1787, Mersenne 1636, le canon de
Montlhéry 1738, les Bell Labs 1924, Helmholtz 1863, Spallanzani 1794 et Griffin 1938, Galton 1876, Snell
1621 et Ibn Sahl 984, Colladon 1841 et Kao 1966, Fraunhofer 1814, Kepler 1604 et Scheiner 1625 ; six
ponts (les routes des parcours), cinq cartes sans lanterne n'ont que la pastille. Nombres vérifiés :
sin 50° ÷ 1,5 = sin 31°, l'angle limite du verre 42°, 170 m aller-retour en 1 s, 60 + 60 dB = 63 dB.
Comptes : 279 cartes sur 47 îles (106 P, 155 C, 18 L) ; `planches.test.js` : Le rayon a douze cartes, deux
feuilles. 3 093 essais. Photos : `essais/vues/ondes-*.png`. Reste : les mêmes chantiers d'écran qu'au § 40.

**Mise en ligne du lot 2, le 7 décembre 2026**, sur l'accord de Jérôme (« ok mets le lot 2 en ligne et passe au
lot 3 ») : `npm run build` dans le clone servi sur main `159d04c`, empreinte identique dans le conteneur.

## 42. Le 7 décembre 2026, suite : lot 3 des cartes du lycée, Les Nombres et L'Inconnue

Fait et poussé, **pas en ligne**. `outils/ocean/sources/lycee-3.js` : les sept étapes du lycée que le parcours
de seconde en maths traverse sur ces deux archipels : Sous zéro (« Entre deux crochets », les intervalles ;
« La distance, sans le signe », la valeur absolue), Le côté du carré (« Un tiers n'a pas de virgule », ℕ, ℤ,
𝔻, ℚ, ℝ emboîtés), La même recette (« Le chemin du retour », + 20 % puis − 20 % font 96, le retour est
− 16,7 %), La balance (« Deux solutions, une ou zéro », x² = a sur la parabole), Le robot (« Dedans ou
dehors », les ronds de Venn ; « Pour tous, ou pour un seul », ∀ et ∃, prouver et réfuter). Les formes : Sous
zéro, Le côté du carré et La même recette arrivent à neuf cartes, les formes qui restaient (question et
annonce, pince, annonce). Refs : Toy Story (le crochet de l'infini), Daft Punk (+ 20 % par mesure, 2,07 au
bout de quatre, − 52 % pour revenir), Chuck Norris (« a compté jusqu'à l'infini, deux fois » : un « il
existe ») ; les Nombres n'en avaient aucune, L'Inconnue en a quatre sur dix-huit. Pastilles : Bourbaki 1939,
Weierstrass 1841, Dedekind 1872 et Peano 1895, Fibonacci 1202, Babylone et la tablette YBC 7289, Venn 1880
et Euler 1768, Frege 1879. Quatre ponts (les routes), trois cartes n'ont que la pastille. Comptes : 286
cartes (106 P, 155 C, 25 L) ; Sous zéro, Le côté du carré, La même recette et Le robot passent à deux feuilles
à imprimer. 3 093 essais. Photos : `essais/vues/lot3-*.png`.

**Mise en ligne du lot 3, le 7 décembre 2026**, sur l'accord de Jérôme : `npm run build` dans le clone servi sur main
`7175745`, empreinte identique dans le conteneur. Les 286 cartes sont en ligne.

## 43. Le 7 décembre 2026 : retour à l'exerciseur, la direction suivante

**Jérôme**, après la mise en ligne du lot 3 : Côme doit pouvoir **s'entraîner et réviser le cours**. On a
divergé vers les parcours et les contenus ; maintenant qu'il y a beaucoup de contenus, on reprend le
**premier objectif, une application d'entraînement au calcul** : le module algèbre de la première
application (les calculs de factorisation, `olympiade/`, `docs/brief-exerciseur-algebre.md`,
`client/js/moteur.js`, `gabarits.js`, `trous.js`, `distracteurs.js`), **généralisé aux autres domaines du
programme de maths de seconde**, en commençant par les fonctions ; un exerciseur qui génère des exercices
et s'enrichit des contenus de l'océan. Rien n'est commencé : il revient pour en discuter l'usage normal.

## 44. Le 7 décembre 2026 : le plan de l'Olympiade de seconde, et le repère

**Le plan** (page https://claude.ai/artifact/Q98kaEqpkLBLDXckiTvoSp) : reprendre l'entraînement au calcul
et l'étendre à la seconde. Faits lus : l'exerciseur `olympiade/` ne corrige pas avec Giac (moteur maison,
entiers, degré 2, saisie par trous et tuiles) ; Giac est dans le jeu, sans grapheur ; le « parcours
analytique » est la mécanique, les vecteurs sont sur « La carte au trésor ». Proposé : le repère (mini
GeoGebra sur Giac), puis les gabarits de vecteurs, puis de fonctions, puis trois portes (Explorer,
S'entraîner, Réviser) et une page par chapitre du parcours ; construire dans le jeu. **Sept oui de
Jérôme**, avec une réserve : le QCM est un début, il faudra plus tard une génération d'exercices plus
réflexive, puis interdisciplinaire (chantier ultérieur).

**Le repère, fait et poussé, pas en ligne** : `REPERE.md`, `src/repere/` (repere.js testé, Repere.svelte,
entrée « repere » dans App.svelte et dans la liste « À l'essai »). Courbes : f et g, point glissé avec
valeur exacte, zéros, extremums, croisements, tableaux de variations et de signes, image, antécédents.
Vecteurs : A, B, C posés sur la grille, AB, longueur, milieu, droite (AB) en cartésienne et réduite,
AB + AC, colinéarité, centre de gravité. Tout vérifié dans Chrome, sans erreur, en portrait et en paysage.
3 104 essais.

## 45. Le 7 décembre 2026, nuit : l'Olympiade, les exercices de vecteurs

**Jérôme** : « c'est bon, continue ». L'étape 2 du plan, **faite et poussée, pas en ligne** :
`OLYMPIADE.md`, `src/olympiade/` : le hasard à graine repris de l'exerciseur, le moule des gabarits
(`fabriquerItem`, les choix d'un QCM, les séries de dix, le bilan), douze gabarits de vecteurs avec
leurs erreurs connues nommées, la figure dans un petit repère, l'écran de la série (QCM ou saisie,
correction exacte par Giac par l'écart `evalf((a)-(b))`, l'erreur nommée, le bilan par geste, le
stockage local). Entrée « olympiade » dans App.svelte et dans la liste « À l'essai ». Treize essais
(3 117 au total). Une série entière jouée dans Chrome, portrait et paysage, sans erreur. Reste : la
saisie avec des tuiles sur le téléphone (le clavier suffit pour l'instant), le journal (étape 4).

## 46. Le 7 décembre 2026 : l'Olympiade, les exercices de fonctions

**Jérôme** : « on fera la mise en ligne après l'étape 3, vas-y ». L'étape 3, **faite** : `src/olympiade/fonctions.js`,
douze gabarits (image, antécédent, lecture d'une image et des antécédents sur la courbe, variations, sommet,
parité, signe d'une affine, signe d'un produit, fonction de référence, nombre de solutions, le modèle de
freinage), chacun avec sa courbe dessinée par le petit repère (`MiniRepere.svelte` sait maintenant tracer
des fonctions JavaScript et des droites y = k), ses erreurs connues, sa notion. L'écran de l'Olympiade
choisit le domaine d'après le nom de l'écran (`olympiade-fonctions`) ; entrée dans la liste. Quatre
essais de plus (`latexDuTrinome`, cent graines par gabarit, les calculs, une série). `OLYMPIADE.md` § 2 bis.

## 47. Le 7 décembre 2026 : les trois portes et la page de chapitre

**Jérôme** : « étape 4 ok ». **Faite** : l'application s'ouvre sur trois portes, Explorer, S'entraîner,
Réviser (`src/portes/Portes.svelte`), avec « reprendre la carte » et le repère en raccourcis. Derrière
les deux dernières, la liste des chapitres des deux parcours de seconde et la page d'un chapitre
(`Chapitres.svelte`, `chapitres.js`) : comprendre (les étapes sur la carte), s'entraîner (les séries
de l'Olympiade, le repère), réviser (les règles des cartes du chapitre dans l'ordre, avec pastille et
pont, la petite histoire, les séries jouées). Le journal note chaque série finie (`serie-olympiade`,
`sur = vecteurs:7/10`), et la page du chapitre les relit. La carte a un bouton « Accueil » ; un outil
ouvert ne déplace plus le pion. Cinq essais de plus (3 126). `OLYMPIADE.md` § 4. **En ligne** le
7 décembre : Jérôme a lancé lui-même le `npm run build` dans le clone servi (commit `d678780`), les
étapes 1 à 4 sont en ligne, le conteneur sert le même `index.html` que le build.

## 48. Le 7 décembre 2026 : les enfants arrivent sur l'Archipel-science

**Jérôme** : après la connexion, ses enfants doivent arriver sur l'Archipel-science (les trois
portes), pas sur l'ancienne page des exercices ; idem quand il regarde leur écran depuis sa page ;
et il faudra un audit complet des routes. **Fait, côté appli** (`olympiade/serveur.js`) : `/` est
le point d'entrée, un élève y est envoyé sur `/jeu-physique/?retour=/exercices`, le parent sur
`/parent` ; la page des exercices a son adresse, `/exercices` (le jeu y renvoie, les gestes s'y
ouvrent, l'aperçu s'y regarde) ; `/jeu-physique/` sans retour reçoit le sien. « Voir son écran »
ouvre le jeu comme l'enfant, avec `?retour=/apercu/come/` : le serveur sert à côté de cette adresse
la progression de l'enfant (`/apercu/come/api/progression`), un compte parent, et refuse le journal.
Côté jeu, les portes ont un raccourci « Les exercices de calcul et les devoirs » vers l'adresse de
retour. Essayé de bout en bout dans Chrome sur un serveur d'essai (élève : connexion → portes →
carte → ← Exercices → `/exercices` ; parent : `/parent` → voir son écran → portes avec la
progression de l'enfant → ← Exercices → `/exercices?apercu=come`). 665 essais côté appli (deux
nouveaux), 3 126 côté jeu. Premier état des lieux des routes : `olympiade/docs/routes.md`.
**En ligne côté appli** : Jérôme a reconstruit le conteneur le 7 décembre (sain, nouvelles routes
servies), puis lancé le `npm run build` du jeu : tout est en ligne, raccourci des portes compris.

## 49. Le 8 décembre 2026 : le dépôt s'appelle archipel-science, l'audit des routes

**Jérôme** : « l'audit des routes et le renommage en archipel-science ».

**Le renommage est fait.** Jérôme a renommé le dépôt sur GitHub : `jedeth/APK_math_physique` est
devenu `jedeth/archipel-science`. Le clone servi pointe sur la nouvelle adresse et la récupération
marche. Le dossier garde son nom, `/home/molina/APK_math_physique`, parce que le conteneur y lit
le jeu : le renommer sans recréer le conteneur laisserait le jeu vide au prochain redémarrage. Les
mentions actuelles du nom sont à jour : `ETAT-DE-LA-PLATEFORME.md`, `UN-SEUL-DEPOT.md`, deux
commentaires de l'appli. Les journaux gardent l'ancien nom, puisqu'ils racontent le passé. Restent
à décider : l'archivage de l'ancien dépôt de l'appli (`assistant-pedago-famille`) et le nom du
dossier.

**L'audit des routes est écrit**, sur la branche `audit-routes`, dans le dossier de travail
`/home/molina/archipel-audit-routes` : `olympiade/docs/audit-routes.md`.

- **Les portes tiennent** : 23 adresses tordues essayées par un élève, aucune ne mène chez le
  parent.
- **Le défaut** : le serveur ne vérifie pas les sessions. Un cookie copié marche encore
  30 jours après. Retirer un appareil ou supprimer un compte ne coupe rien (constats A1 à A3).
- S'y ajoutent deux points moyens (aucune limite d'essais, aucun en-tête de sécurité) et sept
  mineurs.

Une tranche « sessions et en-têtes » est proposée. Elle attend trois décisions de Jérôme :
plafond absolu de session, mot de passe à retaper une fois, limite d'essais dans l'appli ou par
fail2ban.

## 50. Le 8 décembre 2026 : la tranche « sessions et en-têtes »

**Jérôme** : « non, d'accord, dans l'appli », puis « oui, valide, vas-y ». Les trois décisions :
pas de plafond absolu de session ; chacun retape son mot de passe une fois à la mise en ligne ;
la limite d'essais vit dans l'appli, pas dans fail2ban.

**La tranche est faite**, sur la branche `sessions-et-en-tetes` (qui contient `audit-routes`),
dans le même dossier de travail. Conception, plan et registre d'exécution sont dans
`olympiade/docs/superpowers/`. Seul `olympiade/serveur.js` change, avec ses essais et sa
documentation : le jeu n'est pas touché.

- **La session est vérifiée à chaque requête** : une heure sans activité (plus une minute de
  marge), un compte qui existe toujours avec le même rôle, un appareil toujours connu quand il en
  faut un. Un cookie copié ne vaut plus que tant que la vraie session vit. Retirer un appareil
  coupe la session ouverte dessus. Changer un mot de passe, en revanche, ne coupe rien : c'est
  écrit dans le README.
- **La limite d'essais** : 10 échecs en 15 minutes depuis une même adresse, puis 429 pendant
  le reste du quart d'heure, avant tout calcul de bcrypt. Un succès n'efface que les échecs de
  son propre compte. La règle « toute la box bloquée ensemble, parent compris » est gardée.
- **Les en-têtes de sécurité**, le corps lu seulement après la garde, les adresses anciennes
  (`/?geste=…`, `/index.html`, `/parent.html`) redirigées, l'en-tête du compte obligatoire sur la
  progression, la date d'un devoir vérifiée au jour près.

**Relecture neuve** : un « Important ». Un enfant qui a un compte pouvait remettre le compteur à
zéro en se connectant au sien entre deux salves. Reproduit, puis corrigé. Sur treize mineurs,
sept sont corrigés, les autres sont consignés. 700 essais, banc Playwright en clair et en sombre,
captures lues.

**En ligne le même jour.** Jérôme : « oui, pousse, fusionne et reconstruis ». La branche est
fusionnée dans `main` (`abf44eb`), les 700 essais passent, le conteneur est reconstruit et
« healthy ». L'image d'avant est gardée sous l'étiquette `algebre-algebre:avant-sessions`. Le
site en ligne porte les en-têtes. Un essai raté, fait exprès depuis le serveur, est noté avec une
adresse publique : la limite vise bien chaque visiteur, pas l'adresse de Docker. Chacun retape
son mot de passe une fois ; les appareils restent de confiance.

## 51. Le 8 décembre 2026 : compléter les îles de seconde, le prototype de « La boîte noire »

Jérôme a demandé de comparer la seconde au programme officiel. La comparaison est faite, en
maths (programme de 2026) et en physique-chimie (2019) : `COUVERTURE-SECONDE.md` (branche
`couverture-seconde`) et une page à part. Jérôme a précisé le cap : « suivre la logique que l'on
construira ensemble avec un **lien souple** aux programmes ». Le programme est donc une liste de
contrôle : une notion oubliée devient une étape à proposer, pas une obligation. Le but :
**compléter les îles de seconde** en maths, physique et chimie, pour entraîner Côme dans un
second temps.

Trois choix de Jérôme : **un atelier partout** au lycée ; commencer par **« La boîte noire »**,
avec un prototype de deux étapes à valider sur photos avant le reste de l'île ; garder la
comparaison comme référence dans le dépôt.

**Le prototype** (branche `boite-noire-ateliers`) : un monde neuf, le monde des fonctions
(`ATELIER.md` § 3 octies), et les deux premières fiches du lycée (`MOULE.md` § 9).
« La machine à nombres » fait chercher l'antécédent de 21 à une boîte fermée, puis montre une
boîte qui rend deux fois 9. « Le portrait de la machine » fait poser les points jusqu'à voir la
courbe, puis lire une image et des antécédents sur une machine sans recette (Dirichlet, 1837).
Le vérificateur dit « Tout est bon », et `jouer_moule.py` joue les deux étapes jusqu'au bout.
Un banc Playwright traîne la vraie glissière : trois essais lâchés font trois colonnes, 9 rate
et 10 réussit. Dix points dessinent le bol. Les photos sont lues ; une étiquette qui mordait
sur le compteur a été corrigée. Rien n'est en ligne.

## 52. Le 8 décembre 2026, le soir : les sept autres étapes de « La boîte noire »

Jérôme a validé le prototype : « oui, commite et pousse, puis fais les sept autres étapes ». Le
prototype est poussé (`7dc2a02`), et l'île entière se joue maintenant sur la branche
`boite-noire-ateliers` : neuf étapes, toutes des ateliers (`MOULE.md` § 9).

Le monde des fonctions passe de deux modes à huit, et de trois machines à six (1/x, x³, √x,
avec leur valeur interdite) : `croisement` (deux courbes, deux forfaits, et deux loupes pour voir
que 1,4 n'est pas √2), `variations` (la balle, la randonnée, le tableau de flèches),
`course` (√x, x², x³ de 0 à 2), `miroir` (le pli et le demi-tour), `signes` (le tableau de
(x − 2)(x + 3), qui se remplit case par case, et la double barre du quotient), `modele` (des
relevés de freinage et trois modèles à leur faire coller). Tout est dans `ATELIER.md` § 3 octies.
Chaque « À refaire chez toi » se fait à la maison : des rectangles d'aire 12 découpés aux
ciseaux, une feuille pliée au feutre, une balle de tennis filmée au ralenti contre un mur.

Vérifié : 3 152 essais passent, le vérificateur dit « Tout est bon », `jouer_moule.py` joue les
neuf étapes jusqu'au bout sans erreur. Un banc Playwright joue boite3 à boite9 comme un enfant,
glissière traînée au doigt : chaque défi d'atelier refuse la mauvaise réponse (35 minutes au lieu
de 40, 1,4 s au lieu de 1,5, x² + x au lieu de 1/x, la proportion au lieu du carré, 75 km/h au
lieu de 70) et accepte la bonne. Les photos sont lues. Corrigé en les lisant : la seconde courbe
passe en cuivre (f et g se confondaient), l'étiquette d'une courbe se place selon laquelle est
au-dessus, le tableau de flèches descend sous les nombres de l'axe, une étiquette de point évite
l'axe vertical et les nombres de l'axe horizontal, une distance s'écrit avec deux décimales au
plus. Rien n'est en ligne ; la branche est à fusionner par Jérôme.

## 53. Le 8 décembre 2026, plus tard : sept étapes de seconde sur d'autres îles

Jérôme : « oui, passe aux autres îles de seconde en maths ». Sept étapes de seconde avaient
déjà leur carte (lot 3) : elles ont maintenant leur fiche et se jouent, toutes à l'atelier, sur
la branche `seconde-maths-ateliers` (partie de `boite-noire-ateliers`). `MOULE.md` § 9 les
raconte ; `ATELIER.md` § 3 nonies décrit les mondes.

Deux mondes neufs, sans moteur ni courbe. **Le monde des réels** (`reels.js`) : la droite des
nombres et ses intervalles, avec une loupe sur le bord exclu (zero8) ; la distance |x − 5| et
ses deux bords (zero9) ; la division de 1 par q posée chiffre après chiffre, avec la rangée des
restes possibles, puis douze nombres à ranger dans ℕ ⊂ ℤ ⊂ 𝔻 ⊂ ℚ ⊂ ℝ (racine9) ; trois barres
pour une hausse puis une remise, et treize pour des hausses à la suite (recette9). **Le monde de
la logique** (`logique.js`) : une classe de vingt et deux ronds de Venn où chaque élève lâché
prend sa place (robot11) ; des phrases « pour tout » et « il existe », et des cases qui
deviennent vertes ou rouges, jusqu'au 41 × 41 d'Euler (robot12). Et un mode de plus pour **la
balance** : `carre`, un carré quadrillé de côté x contre un carré d'aire a (balance8 : x² = 9,
0, −4, 2).

Vérifié : 3 169 essais passent (les mondes, chacun de leurs réglages, les fiches), le
vérificateur dit « Tout est bon », `jouer_moule.py` joue les cinq îles touchées jusqu'au bout
sans étape fautive. Un banc Playwright joue les sept étapes comme un enfant,
glissière traînée au doigt : chaque défi d'atelier refuse la mauvaise réponse (−1,5 au lieu de
−2, 4 et 6 au lieu de 3 et 7, cinq q sur six, 25 % au lieu de 20 %, 3 sans −3, quatre élèves sur
cinq, 8 et 12 qui ne démolissent rien) et accepte la bonne ; les calculs et les choix sont
justes ; aucune erreur dans la page. Les photos sont lues. Corrigé en les lisant :

- **un réglage s'ouvre toujours sur sa première valeur**, quelle que soit la donnée de la fiche :
  le geste 2 de zero8 annonçait [−2 ; 3[ et montrait [18 ; 22]. Les valeurs sont rangées pour que
  la première soit celle de la fiche (zero8, zero9, balance8, robot11), et `contenus.test.js`
  l'exige désormais pour le lycée. boite7 et boite8 disaient aussi une valeur que l'atelier
  ne montrait pas (leur texte demande de la choisir) : la donnée et la description lue par un
  lecteur d'écran (`alt`) disent maintenant ce qui s'affiche. air9 (collège, en ligne) a le même écart, sans gêne : son
  texte part bien de « même taille » ; laissé tel quel ;
- le crochet d'un intervalle barrait les nombres 18 et 22 : il descend moins ; « +∞ » tombait
  sur le 5 : il passe au-dessus de la pointe ;
- la glissière de la remise (0 à 60 %) écrivait un nombre tous les 2 : au-delà de 40 crans sur
  plus de 20 unités, un nombre tous les 10 et un trait tous les 5 ;
- la loupe garde la place du curseur, pas son nombre : partie de 2,5, elle montrait 3,5 puis
  3,05, hors de l'intervalle. Ses fenêtres font maintenant tomber ce départ sur 2,9 puis 2,999 ;
- « 1/1 = 1, » gardait une virgule sans chiffre derrière ;
- la pastille « × 1,25 » mordait sur les barres : barres plus fines, plus écartées ;
- les aires écrites au-dessus des carrés se mêlaient aux ficelles des plateaux : elles passent
  dans la légende (« côté 2 : aire 4 ») ; et la place « −4 » en tirets traversait le fléau : les
  ficelles du mode `carre` passent de 30 à 60 pixels ;
- un nombre « ni pair ni multiple de 3 » se posait sur le nom du rond A : les places du dehors
  évitent les noms.

En passant : `depot-vivant.test.js` échouait une fois sur trois quand toute la suite tournait
(le premier essai paie seul le chargement à froid du jeu, près de 4 s, plus de 5 sous charge) ;
ce chargement se fait maintenant une fois avant les essais, avec un délai large.

Restent, pour finir la seconde en maths : huit cartes à écrire (lot 5 : tresor7, tresor11,
tresor12, compas12, des11, sondage9, python7, python12), leurs anecdotes à recouper, puis leurs
fiches ; et quatorze étapes du collège que le parcours de seconde traverse sans fiche (tresor4 à
6, compas10, roue1, sondage6 et 7, python2 à 6, robot8, pente1). Sur une île qui mêle les
niveaux, la porte mène à la prochaine étape jouable : après robot5 (primaire), robot11.
Cinq des sept cartes du lot 3 portent encore « (à vérifier) » dans leur pastille, que l'enfant
lira en gagnant la carte. Rien n'est en ligne.

## 54. Le 9 décembre 2026 : la boîte noire et la seconde en ligne

Jérôme a fusionné `seconde-maths-ateliers` (PR #46, `e523359`), qui contenait
`boite-noire-ateliers`, puis : « oui, mets en ligne, corrige la doc et supprime ». L'arbre de
`main` est celui qui avait été essayé (3 169 essais, vérificateur, banc des 21 défis).

Le premier build, dans le clone servi, a échoué : `dist/` appartenait à root depuis le build du
7 décembre, lancé avec `!` (qui tourne en root), et molina ne pouvait plus le vider (`EACCES`).
Rien n'avait changé en ligne. `dist/` est rendu à molina, et le build passe.
`ETAT-DE-LA-PLATEFORME.md` § 2.4 donne la commande à lancer avec `!` pour que cela ne se
reproduise pas. Vérifié : `jouer_moule.py`, sans `--dev`, joue la construction elle-même sur les
six îles touchées (boîte noire, zéro, racine, recette, balance, robot) : les 51 étapes passent,
« ÉTAPES FAUTIVES : aucune », « ERREURS : aucune ». Le
`dist/index.html` que sert le conteneur a la même empreinte que celui du clone. Les deux
branches sont supprimées, sur GitHub et en local, avec le dossier de travail
`archipel-boite-noire`.

En ligne désormais : 250 étapes jouables, 39 îles où l'on joue, 16 cartes du lycée gagnables
sur 25. Huit d'entre elles portent encore « (à vérifier) » dans leur pastille (zero8, zero9,
racine9, recette9, robot12, boite2, boite4, boite7) : à recouper. Suite : les cartes du lot 5 et
leurs fiches, les quatorze fiches du collège que le parcours de seconde traverse, puis la
physique-chimie ; et faire essayer la boîte noire à Côme. `couverture-seconde` attend toujours.

## 55. Le 9 décembre 2026, suite : lot 5 des cartes du lycée, Les Formes, Le Hasard, Le python

Jérôme : « passe aux cartes du lot 5 ». Fait sur la branche `cartes-lot-5`, **pas en ligne**.
`outils/ocean/sources/lycee-5.js` : les huit étapes du lycée que le parcours de seconde en maths traverse sur
ces îles. La carte au trésor : « Les rails » (deux vecteurs colinéaires, le déterminant xy′ − x′y), « La flèche
étirée » (un vecteur multiplié par un nombre, sa norme √13), « La droite en trois nombres » (l'équation
cartésienne, le vecteur directeur (−b ; a)). Règle et compas : « L'ombre au pied du mur » (le projeté
orthogonal, la plus courte distance). Les dés : « Ou bien, et aussi » (réunion, intersection, contraire). Le
sondage : « Cent pièces, cent résultats » (la fluctuation, 1/√n). Le python : « La liste » (l'indice qui
commence à 0) et « Le dé dans la machine » (randint, mille lancers autour de 167).

Les formes d'humour : La carte au trésor arrive à neuf cartes, les trois qui restaient (voix, annonce, pique) ;
Les dés, Le sondage et Le python prennent parmi les leurs ; Règle et compas passe à douze cartes (la règle n'y
vaut que niveau par niveau). Refs : Pac-Man (le fantôme rose vise quatre cases devant, et quatre à gauche en
plus quand Pac-Man monte : un bug), Star Wars (3 720 contre 1, et le contraire), Human Resource Machine (la
première case du sol porte le numéro 0). Trois ponts, mot pour mot les lanternes (tresor11 et chute11,
sondage9 et coeur2, python12 et des3) ; les cinq autres cartes n'ont que la pastille.

**Les anecdotes sont recoupées avant d'entrer** : aucune pastille du lot ne dit « à vérifier », et un essai
de `ocean.test.js` l'exige. Les sources :

| Carte | La pastille | Recoupée sur |
|---|---|---|
| tresor7 | Seki 1683, Leibniz 1693 : le déterminant | MacTutor, « Matrices and determinants » ; Wikipedia, « Seki Takakazu » |
| tresor11 | Hamilton, 1844 à Dublin : « vecteur » (vehere), « scalaire » (scala) | MacTutor, « Earliest Known Uses » (V) : le mémoire « On quaternions », lu à l'Académie royale d'Irlande le 11 novembre 1844 ; vehĕre, porter |
| tresor12 | Fermat vers 1636, publié en 1679 | Britannica (Ad Locos Planos et Solidos Isagoge) ; Wikisource, Œuvres de Fermat ; encyclopedia.com |
| compas12 | Euclide, Éléments I, 12 | Heath 1908 (Trinity College Dublin) ; D. Joyce (Clark University) |
| des11 | Méré et Pascal, 1654 ; 0,5177 et 0,4914 | MathWorld, « de Méré's Problem » ; lettre de Pascal à Fermat du 29 juillet 1654 |
| sondage9 | Buffon, 4 040 lancers et 2 048 faces, 1777 | Poisson (1837, traduction Pulskamp) ; JSTOR Daily ; l'Essai d'arithmétique morale, Supplément à l'Histoire naturelle, tome IV, 1777 |
| python7 | Dijkstra, 11 août 1982 | EWD831, archives Dijkstra de l'université du Texas |
| python12 | RAND, 1955 : un million de chiffres au hasard, tirés en 1947 | rand.org (MR1418) ; Wikipedia |

Deux nuances, pour Jérôme. Les 2 048 « faces » de Buffon sont les 2 048 parties de son jeu de Saint-Pétersbourg,
chacune arrêtée au premier « face » : 4 040 lancers en tout (Poisson). Et la phrase de C-3PO se lit dans les
deux sens : la carte la prend comme « 3 720 contre 1 » (3 720 chances de s'écraser pour une de passer) ; le
magazine Astronomy lit « 1 sur 3 720 ». Les refs sont recoupées aussi : le bug de Pinky dans The Pac-Man Dossier
et The Cutting Room Floor ; la case 0 de Human Resource Machine dans les solutions et les données des niveaux
publiées par des joueurs, pas sur une page de l'éditeur.

La typographie : dans ces huit cartes, une espace fine insécable (U+202F) tient les guillemets et les
coordonnées, (3 ; 2) ne se coupe plus en fin de ligne ; 1/√n reste d'un seul tenant (U+2060). Le pont n'est
pas touché : il reste la phrase de sa lanterne.

Vérifié : 3 169 essais passent (294 cartes dont 33 du lycée, 18 ponts ; La carte au trésor et Règle et compas
prennent deux feuilles à imprimer), le vérificateur dit « Tout est bon ». `imprimer_cartes.py` attendait une
seule feuille par île : il compte maintenant une feuille de rectos et une de versos par paquet de huit cartes,
et passe sur les cinq îles (aucun verso ne déborde). Les rectos et versos des huit cartes sont photographiés et
lus (`essais/vues/lot5-*.png`). Corrigé en les lisant : l'équation de « La droite en trois nombres » couvrait
« (3 ; 3) » et sa flèche finissait sur le point (6 ; 4) ; les points des 10 000 lancers faisaient une tache ;
un « » » commençait une ligne. Restent les fiches de ces huit étapes, puis le lot 4 et le lot 6.

## 56. Le 9 décembre 2026, le soir : les fiches du lot 5, à l'atelier

Jérôme : « oui, commite et pousse, puis écris les fiches ». Les huit étapes du lot 5 ont leur fiche
et se jouent, toutes à l'atelier, sur la branche `seconde-lot5-ateliers`, partie de `cartes-lot-5`.
`MOULE.md` § 9 les raconte ; `ATELIER.md` § 3 decies décrit les mondes.

Trois mondes neufs. **Le monde du repère** (`repere.js`) : le curseur entre dans le quadrillage, il
est la pointe d'une flèche ou un point M. Deux rails et leur déterminant, qui s'annule pile quand v
est un multiple de u (tresor7) ; la flèche ku et son petit escalier 3k, 2k (tresor11) ; une droite
ax + by + c = 0 et le calcul posé au point M (tresor12) ; un poteau penché, le soleil au-dessus, et
le fil de A au sol, à angle droit en H, sur un sol plat ou en pente (compas12). **Le monde du
hasard** (`hasard.js`) : les faces d'un dé à ranger dans deux ronds, A « pair » et B « plus de 4 »
(des11) ; quarante échantillons, un point chacun, et la fourchette p ± 1/√n (sondage9). **Le monde
du python** (`python.js`) : une liste numérotée à partir de 0, une console qui répond le prénom ou
IndexError, la boucle for qui visite les cases (python7) ; randint(1, 6) lancé n fois, six barres
et le pointillé n ÷ 6 (python12). Les lancers sont tirés d'une graine (`suiteAuHasard`, dans
`commun.js`) : les nombres que les fiches citent (179, 169 et 164 six sur 1 000) sont ceux que
l'enfant verra, et `mondes.test.js` les vérifie.

Sur la carte, ces étapes se jouent plus loin sur le sentier que les premières : tresor7 vient après
tresor2, sans les étapes 3 à 6 du collège, qui n'ont pas de fiche. Les essais qui disaient « les
étapes du primaire, sans trou » (Formes, chapitres de la seconde) le savent maintenant.

Vérifié : 3 186 essais passent (les trois mondes, chacun de leurs réglages, les nombres que citent
les fiches), le vérificateur dit « Tout est bon », `jouer_moule.py` joue les cinq îles touchées
jusqu'au bout. Un banc Playwright joue les huit étapes comme un enfant, glissière traînée au doigt
(en biais ou à la verticale dans le repère) : chaque défi d'atelier refuse la mauvaise réponse (v(6 ; 3) au lieu de v(6 ; 2), k = −1
au lieu de −2, M(6 ; 4) au lieu de (6 ; 5), M à 2 au lieu de H, cinq faces sans le 6, 2 000 lancers
au lieu de 5 000, classe[2] au lieu de classe[3], 1 000 lancers au lieu de 5 000) et accepte la
bonne ; les calculs et les choix sont justes ; aucune erreur dans la page. Les photos sont lues
(le jeu n'a pas de thème sombre : les photos « sombres » sont les claires). Corrigé en les lisant :

- **sondage9 écrivait 1/√n à deux décimales** : à 2 000 lancers, le compteur disait « ± 0,02 »
  et le défi « à 0,02 près au plus » refusait, à raison (0,022). Trois décimales, et un essai ;
- au-delà de 1 000 lancers, la pile de points montait à travers le compteur et sortait du cadre :
  les piles se serrent pour tenir sous la fourchette, le nuage devient un trait ;
- la fiche disait « de 0,2 à 0,8 » pour les échantillons de 10 lancers : la première série va
  jusqu'à 0,9, l'essai l'a trouvé ; la fiche est corrigée ;
- tresor11 : les longueurs de l'escalier (3, 2) tombaient sur les graduations des axes ; dans ce
  mode, les graduations passent au bord du quadrillage ;
- « les rails ne se croisent jamais » touchait les nombres de l'axe ; le nom du vecteur directeur
  (3 ; 2) couvrait l'axe des y ;
- compas12 : le poteau et le fil avaient presque la même couleur (le poteau est brun sombre et
  plus épais, le fil plus fin) ; l'ombre se voyait mal ; sur la pente, le A tombait sur l'axe ;
- python12 : le pointillé n ÷ 6 barrait les comptes au-dessus des barres (écrits après, sur un
  halo blanc) ; il s'appelle maintenant « n ÷ 6 » et non « ÷ 6 ».

Deux échecs passagers, sans lien avec ces fiches : l'essai des molécules 3D dépasse parfois son délai
de 5 secondes quand la machine est chargée (il passe seul et à la relance) ; `jouer_moule.py` a
manqué une fois la carte de compas1, au tout premier chargement de la page par Vite (rejouée, elle
passe).

Rien n'est en ligne : la branche attend Jérôme. Restent les quatorze fiches du collège que le
parcours de seconde traverse, les huit pastilles « à vérifier », les lots 4 et 6, la
physique-chimie de seconde.

## 57. Le 10 décembre 2026 : le lot 5 en ligne

Jérôme a fusionné `seconde-lot5-ateliers` (PR #48, `2d7ee0e`), qui contenait `cartes-lot-5`, puis :
« mets en ligne », et « oui, corrige la doc et supprime ». L'arbre de `main` est exactement celui du
commit essayé (`44e3a20` : aucune différence), avec ses 3 186 essais, le vérificateur et le banc des
huit défis d'atelier.

Le build est fait dans le clone servi, par molina (`dist/` lui appartient toujours). Vérifié :
`jouer_moule.py`, sans `--dev`, joue la construction elle-même sur les cinq îles touchées (La carte
au trésor, Règle et compas, Les dés, Le sondage, Le python) : les 28 étapes jouables passent,
« ÉTAPES FAUTIVES : aucune », « ERREURS : aucune » (la carte de compas1, manquée une fois hier au
premier chargement de Vite, passe cette fois du premier coup). Le `dist/index.html` que sert le
conteneur a la même empreinte que celui du clone, et les textes des trois mondes neufs sont dans la
construction. Le jeu étant derrière la connexion de l'appli, aucune étape n'a été jouée sur le site
lui-même : à Jérôme ou à Côme de l'ouvrir.

Les deux branches sont supprimées, sur GitHub et en local, avec le dossier de travail
`archipel-lot5`. Ses 26 fichiers hors git (les feuilles de cartes à imprimer des cinq îles et les
photos des huit cartes, `cartes-*.pdf`, `cartes-*-ecran.png`, `lot5-*.png`) sont copiés d'abord
dans `jeu-physique/essais/vues/` du clone servi, avec les autres photos.

En ligne désormais : 258 étapes jouables, 39 îles où l'on joue (le lot 5 n'en ouvre pas de
nouvelle : ses étapes sont sur des îles où l'on jouait déjà), 24 cartes du lycée gagnables sur 33.
Les 24 étapes du lycée du parcours de seconde en maths se jouent toutes, en ateliers.

Suite : un recadrage écrit le 9 décembre avec Jérôme sur claude.ai (« Deux chantiers : la découverte
et l'entraînement », posé ce matin dans `/opt/algebre/docs/brainstorming/`, pas encore dans ce
dépôt) passe avant les suites écrites plus haut. Il rapporte une décision de Jérôme de ce jour-là :
plus de nouvelles cartes ni de nouvelles îles après le lot en cours, qui est ce lot 5. Les lots 4 et
6, les quatorze fiches du collège et la physique-chimie de seconde attendent ; les corrections des
cartes existantes restent permises (les huit pastilles « à vérifier »). À faire d'abord, une fois le
document accepté par Jérôme : faire relire les huit cartes du lot 5 (photos `lot5-*.png`), poser
l'intégration continue (branche `ci-essais`), puis l'entraînement avec Côme. `couverture-seconde`
attend toujours.

## 58. Le 10 décembre 2026, suite : le recadrage accepté, l'intégration continue

Jérôme a lu le recadrage écrit avec lui sur claude.ai le 9 décembre : « oui, range-le et pose
l'intégration continue ». Le document est maintenant à la racine du dépôt,
`CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md`, avec une note datée en tête : il est accepté, et voici
où en était son § 3 ce jour-là. **Il passe avant les « Suite : » de ce journal.** Il est cité dans
`ETAT-DE-LA-PLATEFORME.md` (§ 7, § 9). Plus de nouvelles cartes ni de nouvelles îles avant sa
phase 3. Le lot 5, le dernier, est en ligne (§ 57) et attend la relecture de Jérôme.

Jérôme a aussi répondu à la question 3 du § 8 : Côme travaille **les vecteurs** en classe, pas le
calcul littéral que le document prenait par défaut. Les vecteurs n'ont pas de gabarits dans
l'ancien exerciseur, mais douze dans l'Olympiade du jeu, dont neuf se répondent déjà en saisie,
corrigée par Giac. Reste à trancher avant la tranche E2 : partir du calcul littéral, comme
prévu, ou des vecteurs (noté dans le document, § 8).

L'intégration continue est posée sur la branche `ci-essais` (dossier de travail
`/home/molina/archipel-ci`) : `.github/workflows/essais.yml`, tout commenté, et une ligne dans
`LISEZ-MOI.md`. Le dépôt est déjà privé (GitHub répond 404 à une visite anonyme) : les minutes
comptent, d'où un plafond de 20 minutes par lancement et l'arrêt des lancements dépassés.

Essayé avant de pousser, sur une machine neuve imitée : un conteneur Node vierge, un clone propre
du dépôt (rien que ce que git enregistre), un utilisateur sans droits root, 2 processeurs et 7 Go
comme la machine gratuite de GitHub pour un dépôt privé. Un premier essai avec la dernière Node 24
(24.24.0, npm 11.21.3) a trouvé un vrai défaut : `npm ci` refuse le `package-lock.json` du jeu. Il
y manque `@emnapi/core` et `@emnapi/runtime` 2.0.0-beta.2, que demande
`@rolldown/binding-wasm32-wasi`, un morceau facultatif de Vite pour les seules machines « wasm32 »,
jamais installé ici ; le npm du serveur (11.6.2) ne le regarde pas. Le workflow fixe donc la version
exacte du serveur, 24.12.0, et son commentaire dit quoi faire le jour où le serveur change de Node
(refaire le `package-lock.json` du jeu). Le `package-lock.json` n'est pas touché : le build en ligne
en dépend. En 24.12.0, les trois suites passent : 8 essais de `commun`, 700 de l'appli, 3 186 du
jeu ; installation 29 s, essais 157 s, soit environ trois minutes par lancement, et un peu plus sur
GitHub, qui prépare sa machine. Giac, rangé dans `jeu-physique/public/vendor/giac/`, n'a rien
demandé de plus ; aucun essai ne lit un chemin propre au serveur.

Suite : fusionner `ci-essais` quand Jérôme le dira ; à la première demande de fusion, GitHub
lancera les essais lui-même, et la durée réelle se lira dans l'onglet « Actions ». Puis le
recadrage : faire relire le lot 5 ; la tranche E1 (déplacer l'engin adaptatif dans `commun/`)
ne dépend pas du chapitre ; trancher le point de départ de l'entraînement (calcul littéral ou
vecteurs) avant la tranche E2.

## 59. Le 10 décembre 2026, suite : on part des vecteurs

Jérôme a tranché la question laissée ouverte au § 58 : « on part des vecteurs ». La tranche E2 du
recadrage sera une séance de vecteurs, pas de calcul littéral. Le recadrage le dit maintenant
(§ 4.1, 4.2, 4.3 et 8), et `ETAT-DE-LA-PLATEFORME.md` aussi (§ 9).

Ce qu'on a déjà pour elle, dans `jeu-physique/src/olympiade/vecteurs.js` : douze gabarits, un par
geste du chapitre. Chacun porte déjà ses erreurs connues, avec un code et un message qui la nomme
(A − B au lieu de B − A, x et y échangés, la racine oubliée…) : c'est l'« erreur nommée » du brief.
Neuf admettent la saisie. Les trois autres (deux vecteurs égaux, deux vecteurs colinéaires, trois
points alignés) sont des questions à choix ou à oui/non : ils restent hors de E2, puisque le brief
réserve le QCM à la chasse à l'erreur. Deux choix attendent la conception de E2 : le nom des
compétences des vecteurs dans `competences` (un par gabarit, ou un par notion ; on ajoute, on ne
renomme jamais, donc on choisit une fois pour toutes), et la forme de la saisie (les deux
coordonnées d'un couple sont déjà deux trous).

Constat en préparant E1. Le recadrage dit que l'engin `olympiade/client/js/adaptatif.js` se déplace
dans `commun/` et que ses essais passent tels quels. Il ne peut pas se déplacer tel quel : il
importe cinq modules de l'ancienne appli (`gabarits.js`, `chasse.js`, `migration.js`, `graphe.js`,
`gabarits-physique.js`) et il lit l'horloge (`new Date()`, `Date.now()`), deux choses que les règles
de `commun/` interdisent (`commun/LISEZ-MOI.md`, règles 2 et 3). La voie proposée :
`commun/adaptatif.js` ne reçoit que le cœur, qui ne connaît aucun catalogue (les réglages de
`CONFIG`, l'état d'une compétence, son poids avec le rappel espacé, le tirage pondéré, l'échelle des
modes, l'enregistrement d'une tentative, à qui on donne la date). `olympiade/client/js/adaptatif.js`
garde ce qui dépend de ses gabarits (les niveaux, les étapes dorées, le choix d'un item, l'atelier
d'un geste, le bilan) et réexporte le reste : ses essais passent sans changer une ligne. À valider
par Jérôme avant d'écrire la tranche.

Suite : la conception de E1, à valider ; E1 en TDD, dans un dossier de travail à part ; puis la
conception de E2, les vecteurs. Rien en ligne : E1 touche l'ancienne appli, que seule une
reconstruction du conteneur met en ligne, avec l'accord de Jérôme.

## 60. Le 10 décembre 2026, suite : la tranche E1, l'engin adaptatif dans `commun/`

Jérôme a validé la conception de E1 et ses trois points (« oui, valide les trois points, commite et
exécute ») : le cœur de l'engin dans `commun/`, le reste dans l'appli qui le réexporte ; les
réglages coupés en deux, avec un essai qui les garde d'accord ; les étapes dorées laissées dans
l'appli. Conception, plan et registre d'exécution dans `olympiade/docs/superpowers/`
(`2026-12-10-e1-engin-adaptatif-commun-…`). Branche `e1-engin-commun`, dossier de travail
`/home/molina/archipel-e1`.

`commun/adaptatif.js` contient maintenant l'état d'une compétence, son poids avec le rappel espacé,
le tirage pondéré, l'échelle des modes (`modeSouhaite`, `modeAdmis`), l'espacement des exercices
(`gabaritsEspaces`, `dejaTire`, que l'appli écrivait deux fois) et l'enregistrement d'une réponse.
L'instant et la date y sont des paramètres obligatoires ; `CONFIG`, `MODES` et `CODES_GENERIQUES`
sont gelés ; un essai relit le fichier pour vérifier qu'il n'importe rien et ne lit pas l'horloge.
`olympiade/client/js/adaptatif.js` réexporte le cœur sous les mêmes noms, et lit l'horloge pour lui.
Essais : 42 dans `commun/` (34 nouveaux), 707 dans l'appli (700 inchangés, 7 nouveaux), 3 186 dans
le jeu.

Vérifié sans changement de comportement. Un banc d'équivalence, hors du dépôt, a fait jouer l'ancien
et le nouvel engin côte à côte, à graine égale, avec une horloge qu'il fait avancer lui-même :
1 000 graines × 80 items, 5 442 002 comparaisons, aucun écart. Le seul écart vu en route était
l'ordre des clés de `CONFIG`, que rien ne lit. Une contre-épreuve (un appel au hasard de trop glissé
dans une copie du cœur) est repérée au deuxième item. Dans le navigateur, sur un serveur d'essai,
une série de dix va jusqu'au bilan sans erreur dans la console, et la page du parent s'ouvre.
L'image Docker d'essai démarre en Node 20 et charge le cœur depuis `/app/commun/` ; elle est
supprimée ensuite, et le conteneur en ligne n'a pas été touché.

La relecture neuve ne trouve aucun défaut important ; son propre banc, ancien contre nouveau, ne
voit aucun écart sur 2,29 millions de comparaisons. Sept mineurs, tous corrigés (registre). Le plus
utile : rien dans le dépôt ne gardait la règle « à taux égal, la première compétence décide », qui
dit si le hasard est consommé ; un essai de référence la garde maintenant, avec l'empreinte de 150
exercices tirés à graine fixe par l'engin d'avant E1. Aussi : la vérification des règles de
`commun/` lit le fichier signe par signe au lieu d'expressions régulières, le `CONFIG` de l'appli
est gelé comme celui du cœur, et la date d'une réponse suit la même règle que l'instant d'un fait du
journal (pas de 30 février).

Suite : fusionner `e1-engin-commun` quand Jérôme le dira, puis reconstruire le conteneur de l'appli
(le jeu n'est pas concerné). Puis la conception de E2, la séance de vecteurs : le nom des
compétences, la forme de la saisie, le code d'une réponse fausse qu'aucune erreur connue n'explique.

## 61. Le 10 décembre 2026, suite : la tranche E1 en ligne

Jérôme a fusionné la branche sur GitHub (PR #49, `92a53dd`) : « j'ai mergé de mon coté, mets en
ligne ». Les essais de `commun/` et de l'appli (42 et 707) passent sur `main` dans le clone servi.
L'image en ligne est gardée sous l'étiquette `algebre-algebre:avant-e1` pour un retour arrière
immédiat, puis le conteneur de l'appli est reconstruit : « healthy ». Vérifié depuis l'adresse
publique (la connexion répond, le cœur n'est servi qu'aux comptes connectés) et dans le conteneur
(les fichiers de l'engin identiques à ceux du dépôt, le module qui se charge, les progressions et le
jeu toujours branchés, aucune erreur au journal). Le jeu n'est pas reconstruit : il n'est pas
concerné. Branche et dossier de travail `archipel-e1` supprimés ensuite (« oui, corrige la doc et
supprime »).

Suite : la conception de E2, la séance de vecteurs (recadrage § 4.3), avec ses trois questions
(§ 59) ; la relecture du lot 5 ; la fusion de `ci-essais` quand Jérôme le dira.

## 62. Le 10 décembre 2026, suite : la tranche E2, « Ma séance »

La conception (`olympiade/docs/superpowers/specs/2026-12-10-e2-seance-vecteurs-design.md`) est
validée par Jérôme avec ses cinq points : « oui, valide les cinq points, commite et exécute ». Une
quatrième porte, en premier sur l'accueil du jeu : « Ma séance », dix exercices de vecteurs en
saisie, choisis par l'engin adaptatif du cœur commun (ce qui est fragile revient, ce qui est su se
repose), corrigés par Giac. Les neuf compétences portent le nom du gabarit (`vec-milieu`…) ; une
erreur qu'aucune erreur connue n'explique s'appelle `CALCUL` ; une réponse illisible ou une panne de
Giac ne comptent pas. Les réponses vont dans la progression de l'appli, par sa route et avec ses
précautions (le compte annoncé, la base, le 409 qui rend la version du serveur, où la séance range
de nouveau ses réponses) ; sans réseau, elles attendent sur l'appareil, au nom du compte.

Exécutée en TDD sur la branche `e2-seance-vecteurs`. Quinze mutants, deux survivants, chacun devenu
un essai. Un banc dans le navigateur, hors du dépôt : le vrai serveur de la branche devant le jeu
assemblé dans le dossier de travail, une séance entière jouée par la porte (les dix exercices sont
ceux que le banc a prévus), puis l'appli, la page du parent, un conflit, un parent, le jeu seul,
l'écran large ; captures lues, deux défauts d'affichage corrigés.

La relecture neuve ne trouve rien d'important côté jeu, mais deux défauts dans l'appli, d'avant E2,
que E2 rend courants : quand la copie de l'appli et celle du serveur divergeaient, la plus récente
gagnait tout. Trois pertes reproduites (l'onglet de l'appli qui a reçu un conflit, fermé puis
rouvert ; un conflit non traité au retour du réseau ; l'appli jouée hors ligne). **Jérôme choisit
de réunir les réponses** : chaque copie reçoit celles de l'autre (`reunirReponses`), au chargement,
sur un conflit et avant chaque envoi, et la réinitialisation du parent laisse une marque datée pour
que rien d'effacé ne revienne. Sur un conflit, l'appli ne perd plus la réponse qu'on vient de
donner. **Et pas de séance avant la 2nde** : la classe donnée par l'appli masque la porte à Saul
(4e) et à Lélio. Les mineurs : la saisie vérifiée avant Giac (le vrai Giac gardait « x:=3 »), Giac
qui réessaie après un chargement raté, l'hôte injoignable qu'on redemande, deux séances sur un
appareil, des messages exacts. Banc rejoué, avec deux scénarios de plus (le conflit vu de l'appli,
l'accueil de Saul).

Essais : 42 dans `commun/`, 727 dans l'appli (20 de plus), 3 252 dans le jeu (66 de plus). Registre :
`olympiade/docs/superpowers/plans/2026-12-10-e2-seance-vecteurs-registre-execution.md`.

Suite : fusionner quand Jérôme le dira, puis, avec son accord, le build du jeu dans le clone servi
**et** la reconstruction du conteneur de l'appli (son code a changé). Puis l'arrêt du recadrage :
Jérôme essaie la séance, et Côme commence quand il le dit.

## 63. Le 10 décembre 2026, suite : la tranche E2 en ligne

Jérôme a fusionné la branche sur GitHub (PR #50, `38d73cd`) : « j'ai mergé de mon côté, mets en
ligne ». Dans le clone servi, les essais repassent sur `main` (42 dans `commun/`, 727 dans
l'appli, les 104 fichiers du jeu). Cette fois, l'appli change aussi : l'image en ligne est gardée
sous l'étiquette `algebre-algebre:avant-e2`, puis le conteneur est reconstruit (« healthy », son
code de stockage identique au dépôt) ; enfin le build du jeu met « Ma séance » en ligne (le
`dist/index.html` vu par le conteneur est celui du clone). L'adresse publique répond, le jeu et
`commun/` restent derrière la connexion, aucune erreur au journal. Branche et dossier de travail
`archipel-e2` supprimés ensuite (« oui, corrige la doc et supprime »).

Suite : l'arrêt du recadrage. Jérôme essaie la séance avec le compte `test` (jamais avec ceux des
enfants) ; Côme commence quand il le dit ; puis E3 (les tuiles et la chasse à l'erreur).
