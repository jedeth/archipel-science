# La seconde : routes, îles et parcours

> 6 décembre 2026. Préparation du niveau lycée pour la classe de seconde, en commençant par
> les mathématiques, sur la demande de Jérôme (« prépare toutes les routes, îles et parcours du
> niveau lycée pour la seconde en commençant par les maths »). **Rien n'est en ligne.** Tout est
> poussé sur main du clone servi, à relire. Les photos des régions changées sont dans
> `jeu-physique/essais/vues/seconde-*.png`.
>
> **7 décembre 2026 : la physique-chimie** (§ 6, photos `physique-*.png`), **les parcours en
> détail** (§ 8 : l'histoire des sciences, les refs, les routes) et **les cartes de type Pokémon**
> (§ 9, et `CARTES-POKEMON.md`). Toujours rien en ligne.
>
> **8 décembre 2026 : « La boîte noire » et sept étapes de seconde d'autres îles, en ateliers**
> (§ 5 point 2). Fusionnées par Jérôme et **en ligne le 9 décembre**.
>
> **9 décembre 2026 : le lot 5**, les huit cartes des Formes, du Hasard et du python et leurs huit
> fiches, en ateliers (§ 5 point 2, § 9). Fusionné par Jérôme et **en ligne le 10 décembre**.

## 1. Ce que « préparer » veut dire ici

Trois choses, les trois mots de Jérôme :

| Mot | Ce que c'est dans le jeu | Ce qui est fait |
|---|---|---|
| **Les îles** | le catalogue de l'océan (`src/ocean/catalogue.js`, fabriqué depuis `outils/ocean/sources/`) : chaque île, ses étapes, leur niveau, leur résumé sur la carte, leur sentier | une île nouvelle, « La boîte noire » (les fonctions), et douze étapes du lycée au bout du sentier de neuf îles. Toutes en construction, sans carte encore |
| **Les routes** | les liens entre îles (`LIENS` dans `src/carte/monde.js`), qui s'allument quand les deux étapes sont traversées | treize routes écrites dans le parcours, à verser dans `LIENS` le jour où les deux étapes se jouent |
| **Le parcours** | la troisième couche de la décision du 4 décembre (`NOTIONS.md` § 1) : l'ordre de lecture des étapes pour une classe et un champ | `src/parcours/seconde-maths.js` : onze chapitres, 75 étapes sur seize îles, dans l'ordre du programme officiel de 2019 ; un essai vérifie que toute notion de seconde en maths y est touchée. Le 7 décembre : `seconde-physique-chimie.js`, treize chapitres, 84 étapes sur dix-sept îles (§ 6) ; et chaque chapitre des deux parcours porte son anecdote d'histoire des sciences et ses refs (§ 8) |

Le niveau d'une étape (P, C, L) reste ce qu'il était : le catalogue ne distingue pas seconde,
première et terminale. **La classe d'une étape se déduit de sa notion principale**
(`classeDeLEtape`) : `boite4` vise la seconde parce que `variations` est en seconde dans la carte
des notions ; `balance8` vise la seconde (x² = a) et prépare la première (le trinôme). C'est la
troisième couche qui dit la classe, pas l'île.

## 2. Le programme de seconde en mathématiques, chapitre par chapitre

États : *se joue* (en ligne ou poussé) ; *carte écrite, fiche à écrire* (une étape du collège
dont la fiche n'est pas faite : Les Formes, Le Hasard, Le python, Le robot) ; *à construire*
(une étape du lycée qui existait déjà) ; *nouvelle* (créée le 6 décembre). Compte : 38 se
jouent, 13 attendent leur fiche, 24 sont à construire pour le lycée dont 21 nouvelles. Au
10 décembre : les 24 du lycée sont construites, en ateliers, et en ligne (16 le 9, 8 le 10) ;
62 se jouent, 13 attendent toujours leur fiche du collège.


### Les nombres réels
_Nombres et calculs : manipuler les nombres réels_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| racine5 | Le côté du carré | Le nombre qui ne finit pas | collège | se joue |
| racine9 | Le côté du carré | Un tiers n'a pas de virgule | lycée | atelier construit le 8/12 (monde des réels), en ligne le 9/12 |
| zero8 | Sous zéro | Entre deux crochets | lycée | atelier construit le 8/12 (monde des réels), en ligne le 9/12 |
| zero9 | Sous zéro | La distance, sans le signe | lycée | atelier construit le 8/12 (monde des réels), en ligne le 9/12 |
| racine6 | Le côté du carré | Sortir du carré | collège | se joue |
| racine7 | Le côté du carré | Le piège de l'addition | collège | se joue |
| geants6 | Géants et minuscules | Empiler les exposants | collège | se joue |
| geants7 | Géants et minuscules | Le nombre en valise | collège | se joue |
| geants8 | Géants et minuscules | À la louche | collège | se joue |

### L'arithmétique
_Nombres et calculs : utiliser les notions de multiple, de diviseur et de nombre premier_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| briques5 | Les briques | Casser jusqu'au bout | collège | se joue |
| briques6 | Les briques | Le plus grand carreau | collège | se joue |
| briques7 | Les briques | Les deux phares | collège | se joue |
| briques8 | Les briques | Jamais deux sans trois | collège | se joue |

### Le calcul littéral, les équations et les inéquations
_Nombres et calculs : utiliser le calcul littéral_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| p3 | Les parenthèses | Les quatre parcelles | première île | se joue |
| p4 | Les parenthèses | Le côté partagé | première île | se joue |
| p5 | Les parenthèses | Le carré qui grandit | première île | se joue |
| p6 | Les parenthèses | Le carré qui rétrécit | première île | se joue |
| p7 | Les parenthèses | Le coin découpé | première île | se joue |
| p8 | Les parenthèses | Les trois empreintes | première île | se joue |
| p10 | Les parenthèses | Le zéro caché | première île | se joue |
| balance3 | La balance | Des sacs sur les deux plateaux | collège | se joue |
| balance5 | La balance | La balance penchée | collège | se joue |
| balance8 | La balance | Deux solutions, une ou zéro | lycée | atelier construit le 8/12 (la balance, mode `carre`), en ligne le 9/12 |

### Les vecteurs
_Géométrie : manipuler les vecteurs du plan_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| tresor2 | La carte au trésor | Trois pas à l'est, deux au nord | primaire | se joue |
| tresor4 | La carte au trésor | Bout à bout | collège | carte écrite, fiche à écrire |
| tresor11 | La carte au trésor | La flèche étirée | lycée | carte écrite (lot 5, 9/12), atelier construit le 9/12 (mondes du repère, du hasard, du python), en ligne le 10/12 |
| tresor7 | La carte au trésor | Les rails | lycée | carte écrite (lot 5, 9/12), atelier construit le 9/12 (mondes du repère, du hasard, du python), en ligne le 10/12 |

### Les repères et les droites
_Géométrie : résoudre des problèmes de géométrie repérée_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| tresor1 | La carte au trésor | Touché, coulé | primaire | se joue |
| tresor5 | La carte au trésor | Le milieu du pont | collège | carte écrite, fiche à écrire |
| tresor6 | La carte au trésor | La pente du toit | collège | carte écrite, fiche à écrire |
| tresor12 | La carte au trésor | La droite en trois nombres | lycée | carte écrite (lot 5, 9/12), atelier construit le 9/12 (mondes du repère, du hasard, du python), en ligne le 10/12 |
| balance6 | La balance | Deux inconnues, deux indices | collège | se joue |
| balance7 | La balance | Deux droites se croisent | collège | se joue |

### La géométrie plane
_Géométrie : résoudre des problèmes de géométrie plane_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| m1 | La mesure | Le carré de la diagonale | première île | se joue |
| m2 | La mesure | L'ombre de la pyramide | première île | se joue |
| compas10 | Règle et compas | Le cercle voit tout | collège | carte écrite, fiche à écrire |
| compas12 | Règle et compas | L'ombre au pied du mur | lycée | carte écrite (lot 5, 9/12), atelier construit le 9/12 (mondes du repère, du hasard, du python), en ligne le 10/12 |
| m5 | La mesure | La table des cordes | première île | se joue |
| roue1 | La grande roue | La nacelle | collège | carte écrite, fiche à écrire |

### Les fonctions
_Fonctions : représenter, étudier les variations, se constituer un répertoire de fonctions de référence_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| boite1 | La boîte noire | La machine à nombres | lycée | atelier construit le 8/12, en ligne le 9/12 |
| boite2 | La boîte noire | Le portrait de la machine | lycée | atelier construit le 8/12, en ligne le 9/12 |
| boite3 | La boîte noire | Là où les courbes se croisent | lycée | atelier construit le 8/12, en ligne le 9/12 |
| boite4 | La boîte noire | Ça monte, ça descend | lycée | atelier construit le 8/12, en ligne le 9/12 |
| boite5 | La boîte noire | La parabole et l'hyperbole | lycée | atelier construit le 8/12, en ligne le 9/12 |
| boite6 | La boîte noire | Le cube et la racine | lycée | atelier construit le 8/12, en ligne le 9/12 |
| boite7 | La boîte noire | La courbe dans le miroir | lycée | atelier construit le 8/12, en ligne le 9/12 |
| boite8 | La boîte noire | Le tableau des signes | lycée | atelier construit le 8/12, en ligne le 9/12 |
| boite9 | La boîte noire | La courbe qui raconte | lycée | atelier construit le 8/12, en ligne le 9/12 |

### Les statistiques
_Statistiques et probabilités : utiliser des proportions et des pourcentages, décrire une série statistique_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| recette5 | La même recette | Vingt pour cent de plus | collège | se joue |
| recette6 | La même recette | Les soldes qui mentent | collège | se joue |
| recette9 | La même recette | Le chemin du retour | lycée | atelier construit le 8/12 (monde des réels), en ligne le 9/12 |
| sondage2 | Le sondage | Le partage équitable | primaire | se joue |
| sondage3 | Le sondage | Celui du milieu | primaire | se joue |
| sondage4 | Le sondage | Le milliardaire entre dans le café | primaire | se joue |
| sondage6 | Le sondage | Serrés ou éparpillés | collège | carte écrite, fiche à écrire |
| sondage5 | Le sondage | Le graphique menteur | primaire | se joue |
| sondage7 | Le sondage | Les deux courbes qui montent | collège | carte écrite, fiche à écrire |

### Les probabilités et l'échantillonnage
_Statistiques et probabilités : modéliser le hasard, calculer des probabilités, échantillonner_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| des2 | Les dés | Le dé honnête | primaire | se joue |
| des4 | Les dés | Le sept gagne | primaire | se joue |
| des11 | Les dés | Ou bien, et aussi | lycée | carte écrite (lot 5, 9/12), atelier construit le 9/12 (mondes du repère, du hasard, du python), en ligne le 10/12 |
| des5 | Les dés | L'arbre des possibles | collège | se joue |
| des3 | Les dés | Mille lancers | primaire | se joue |
| sondage9 | Le sondage | Cent pièces, cent résultats | lycée | carte écrite (lot 5, 9/12), atelier construit le 9/12 (mondes du repère, du hasard, du python), en ligne le 10/12 |
| python12 | Le python | Le dé dans la machine | lycée | carte écrite (lot 5, 9/12), atelier construit le 9/12 (mondes du repère, du hasard, du python), en ligne le 10/12 |

### L'algorithmique et la programmation
_Algorithmique et programmation : variables, instructions conditionnelles, boucles, fonctions, listes_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| python2 | Le python | La boîte à étiquette | collège | carte écrite, fiche à écrire |
| python3 | Le python | Si… sinon | collège | carte écrite, fiche à écrire |
| python4 | Le python | Recommencer | collège | carte écrite, fiche à écrire |
| python5 | Le python | La recette qu'on nomme | collège | carte écrite, fiche à écrire |
| python6 | Le python | Le message d'erreur est un ami | collège | carte écrite, fiche à écrire |
| python7 | Le python | La liste | lycée | carte écrite (lot 5, 9/12), atelier construit le 9/12 (mondes du repère, du hasard, du python), en ligne le 10/12 |
| robot5 | Le robot | Devine mon nombre | primaire | se joue |

### La logique et le raisonnement
_Vocabulaire ensembliste et logique : ensembles, quantificateurs, implication, réciproque, contraposée, absurde, contre-exemple_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| robot11 | Le robot | Dedans ou dehors | lycée | atelier construit le 8/12 (monde de la logique), en ligne le 9/12 |
| robot12 | Le robot | Pour tous, ou pour un seul | lycée | atelier construit le 8/12 (monde de la logique), en ligne le 9/12 |
| robot8 | Le robot | Si… alors… | collège | carte écrite, fiche à écrire |
| m3 | La mesure | La figure qui prouve | première île | se joue |


Les étapes du collège y sont parce que le programme de seconde les reprend : le niveau n'est pas
une barrière. L'ordre est celui du parcours, pas celui des numéros sur l'île (sur « La carte au
trésor », la 11 se joue avant la 7 ; « on ajoute, on ne renomme pas » interdit de renuméroter).

## 3. Les îles

### L'île nouvelle : « La boîte noire » (les fonctions)

Aucune île de l'océan ne portait les fonctions : la notion de fonction n'était touchée que par
« La machine à prévoir » (la mesure), la courbe par la fonction linéaire et la pente du toit, le
carré et l'inverse par la seringue de Boyle-Mariotte. Or c'est le plus gros chapitre de seconde.
L'île est dans l'archipel Les Courbes, clé `boite`, symbole f(x), neuf étapes du lycée :

1. La machine à nombres (image, antécédent) ; 2. Le portrait de la machine (la courbe) ;
3. Là où les courbes se croisent (résolution graphique, dichotomie) ; 4. Ça monte, ça descend
(variations) ; 5. La parabole et l'hyperbole (x², 1/x) ; 6. Le cube et la racine ; 7. La courbe
dans le miroir (parité) ; 8. Le tableau des signes ; 9. La courbe qui raconte (modéliser).

La fabrique de l'océan ne gardait une île que si elle avait une carte prête : une île du lycée
sans carte restait dans la brume. Une marque `preparee: true` dans la source la garde sur la carte,
toutes ses étapes en construction (`fabriquer.mjs`). Sur la carte du jeu : sentier en lacets
inégaux, une usine et une tour (`iles-de-l-ocean.js`), région Les Courbes.

### Douze étapes au bout de neuf îles

| Île | Étape | Notion | Pourquoi |
|---|---|---|---|
| Sous zéro | zero8 « Entre deux crochets » | les intervalles | aucune étape |
| Sous zéro | zero9 « La distance, sans le signe » | la valeur absolue | aucune étape |
| Le côté du carré | racine9 « Un tiers n'a pas de virgule » | ℕ, ℤ, 𝔻, ℚ, ℝ | aucune étape ; part de la 6, hors de la spirale |
| La même recette | recette9 « Le chemin du retour » | taux d'évolution, évolution réciproque | aucune étape |
| La carte au trésor | tresor11 « La flèche étirée » | coordonnées d'un vecteur, produit par un nombre | aucune étape |
| La carte au trésor | tresor12 « La droite en trois nombres » | l'équation cartésienne | la 6 ne donnait que l'équation réduite |
| Règle et compas | compas12 « L'ombre au pied du mur » | le projeté orthogonal | aucune étape |
| Les dés | des11 « Ou bien, et aussi » | réunion, intersection, contraire | aucune étape ; part de la 6 pour ne pas élargir l'île |
| Le sondage | sondage9 « Cent pièces, cent résultats » | la fluctuation d'échantillonnage | la 8 (marge d'erreur) est de terminale |
| Le robot | robot11 « Dedans ou dehors » | les ensembles | aucune étape sur la carte (l'hôtel infini est après le bac) |
| Le robot | robot12 « Pour tous, ou pour un seul » | les quantificateurs | idem |
| Le python | python12 « Le dé dans la machine » | simuler le hasard | aucune étape |

Chaque étape a son résumé (80 à 260 signes, une question, nombres recalculés), sa ligne dans
`etapes.js`, une étoile de plus sur le sentier, la barrière de chantier pour pictogramme. Les
dispositions écrites à la main des Nombres et des Formes ont été recalculées (les îles ont grandi).

### La carte des notions

Dix-huit notions de seconde ajoutées dans `maths.js` (`ensembles-de-nombres`, `intervalles`,
`valeur-absolue`, `taux-d-evolution`, `equation-x2-egal-a`, `projete-orthogonal`,
`coordonnees-vecteur`, `produit-vecteur-reel`, `equation-cartesienne-droite`, `image-antecedent`,
`resolution-graphique`, `fonction-cube-racine`, `parite-fonction`, `tableau-de-signes`,
`modeliser-par-une-fonction`, `evenements-union-intersection`, `simulation-aleatoire`,
`fluctuation-echantillonnage`). Trois cycles corrigés, les clés gardées : `ensembles` et
`quantificateurs` passent de bac + 1 à la seconde (le programme les nomme), `tangente` passe de
la seconde à la première (elle vient avec le nombre dérivé). `balance8` touche d'abord
`equation-x2-egal-a`. Contrôle : aucun défaut.

## 4. Les routes

Treize liens à allumer, écrits dans le parcours (`routes`), avec leur phrase. Ils rejoindront
`LIENS` quand les deux étapes seront codées. Un essai vérifie qu'ils relient deux îles différentes,
qu'ils partent du parcours, qu'ils ne doublent aucun lien existant, et les nombres cités.

| Entre | Et | La phrase, en bref |
|---|---|---|
| boite5 (x², 1/x) | air10 (la seringue bouchée) | Boyle-Mariotte est l'hyperbole de 1/x |
| boite5 | chute4 (un, trois, cinq, sept) | la chute dessine la parabole de x² |
| balance8 (x² = a) | chute4 | t² = 2 × 44 ÷ 9,8 : une chute de 44 m dure 3 s |
| tresor4 (bout à bout) | pousser2 (les flèches) | deux poussées s'ajoutent comme deux déplacements |
| tresor6 (la pente du toit) | circuit6 (le frein) | U = R × I est une droite par l'origine |
| boite3 (courbes qui se croisent) | ep1 (le message codé) | lire la courbe du ressort |
| boite9 (la courbe qui raconte) | pente1 (le compteur de vitesse) | la distance en fonction du temps |
| boite4 (variations) | chaud6 (le sable et la mer) | la température monte puis redescend |
| sondage9 (fluctuation) | coeur2 (mille dés) | le compte fluctue comme les noyaux |
| python12 (simuler) | des3 (mille lancers) | le programme en fait un million |
| racine9 (un tiers) | parts2 (deux pizzas) | 1/2 et 2/4, le même rationnel ; 1/3 sans virgule |
| robot12 (quantificateurs) | m3 (la figure qui prouve) | un million d'essais ne font pas une preuve |
| zero9 (valeur absolue) | sondage6 (serrés ou éparpillés) | l'écart à la moyenne, sans le signe |

## 5. Ce qu'il reste pour que la seconde se joue

1. **Les cartes** des 24 étapes du lycée du parcours (cran 2, une planche à relire, la règle des
   refs), comme pour le collège : un lot par archipel.
2. **La forme des étapes du lycée** : décidée par Jérôme le 8 décembre, **un atelier partout**,
   en maths comme en physique-chimie. L'entraînement au calcul (tableau de signes, calcul
   littéral) se fera dans un second temps, une fois les îles complètes. Le même jour, « La boîte
   noire » entière, neuf étapes en ateliers dans le monde des fonctions (`ATELIER.md` § 3 octies,
   `MOULE.md` § 9) : les étapes 1 et 2 en prototype le matin, les sept autres le soir, sur la
   branche `boite-noire-ateliers`. Le soir encore, sept étapes de seconde d'autres îles (zero8,
   zero9, racine9, recette9, balance8, robot11, robot12), sur `seconde-maths-ateliers`. Les deux
   branches sont fusionnées par Jérôme et en ligne le 9 décembre. Le 9 décembre aussi, les huit
   cartes du lot 5 (`cartes-lot-5`) et leurs huit fiches, dans les mondes du repère, du hasard et
   du python (`ATELIER.md` § 3 decies, `MOULE.md` § 9), sur `seconde-lot5-ateliers` : fusionnés
   par Jérôme et en ligne le 10 décembre. Suit la physique-chimie.
3. **Les treize fiches du collège** que le parcours traverse et qui n'existent pas : Les Formes
   (tresor4, tresor5, tresor6, compas10), Le Hasard (sondage6, sondage7), La grande roue (roue1),
   Le python (python2 à python6), Le robot (robot8).
4. **Le jeu lit le parcours** : un écran « la seconde » qui suit les chapitres, et le mot
   « seconde » sur la fiche d'une étape (déduit de sa notion). Rien de cela n'est codé.
5. **En physique-chimie** (7 décembre) : les 25 cartes du lycée du parcours (15 qui existaient,
   10 nouvelles), les deux cartes du collège du tambour (tambour1, tambour6), les neuf fiches du
   collège qu'il traverse sans qu'elles existent (Le grand tableau 1 à 6, carbone1, douzaine1,
   vite2), et la forme des étapes du lycée (le tambour sera un atelier avec le micro du téléphone).
   Au total, pour la seconde : **49 cartes du lycée**, réparties en six lots dans `CARTES-POKEMON.md` § 6.

## 6. La physique-chimie de seconde : fait le 7 décembre

Sur la demande de Jérôme (« continue avec la physique-chimie de seconde »), le même travail que
pour les maths, à partir de l'inventaire de la veille. Le programme de physique-chimie de seconde
(2019) a trois thèmes : la matière, le mouvement et les interactions, les ondes et les signaux.
Contre les îles, il manquait quatre choses : le vecteur vitesse, l'énergie de changement d'état,
tout le chapitre du son (il n'y avait pas d'île), l'œil, et les lois des nœuds et des mailles.

### L'île nouvelle : « Le tambour » (le son)

Archipel Les Ondes et la Lumière, clé `tambour`, symbole dB, sept étapes : 1. Le riz qui saute
(le son est une vibration, collège) ; 2. Le tic-tac (signal périodique, période, fréquence) ;
3. Le coup de pistolet (mesurer la vitesse du son) ; 4. Le mur du bruit (le niveau sonore en
décibels) ; 5. La même note, deux voix (le timbre et le spectre) ; 6. L'écho de la falaise (l'écho
et le sonar, collège) ; 7. Ce que l'oreille n'entend pas (de 20 à 20 000 hertz, infrasons et
ultrasons). Sans carte encore (`preparee: true`), toutes ses étapes en construction. Sur la carte :
une plage, une cabane, une tour ; la région des Ondes a été élargie pour elle.

### Cinq étapes au bout de quatre îles

| Île | Étape | Notion | Pourquoi |
|---|---|---|---|
| La chute | chute11 « La flèche de la vitesse » | le vecteur vitesse, sa variation, la force | le cœur du thème « mouvement » de seconde ; chute6 (l'accélération) est de première |
| Le chaud et le froid | chaud13 « Le prix du glaçon » | l'énergie de changement d'état | chaud3 (les paliers) est du primaire, l'énergie n'était nulle part |
| Le circuit | circuit12 « Ce qui entre ressort » | lois des nœuds et des mailles | aucune étape |
| Le circuit | circuit13 « La carte d'identité du dipôle » | la caractéristique tension-courant | circuit6 donne la loi d'Ohm, pas la courbe |
| Le rayon | rayon14 « L'œil, un appareil photo » | l'œil, modèle réduit | aucune étape |

Chaque étape a son résumé (80 à 260 signes, une question, nombres vérifiés dans
`parcours.test.js`), sa ligne dans `etapes.js`, une étoile de plus sur le sentier (le circuit
contourne son phare par deux coudes), la barrière de chantier pour pictogramme.

### La carte des notions

Treize notions ajoutées (`vecteur-vitesse`, `variation-vitesse-force`, `energie-changement-d-etat`,
`son-vibration`, `signal-periodique`, `mesure-vitesse-du-son`, `niveau-sonore-decibels`,
`timbre-spectre`, `echo-sonar`, `domaine-audible`, `oeil-modele-reduit`, `loi-des-noeuds-mailles`,
`caracteristique-dipole`), quatre cycles corrigés vers la seconde parce que le programme les y
nomme (`construire-une-image`, `dosage-par-la-couleur`, `fission`, `fusion`), quatre ponts de plus
(`ponts.js` : les décibels et l'échelle logarithmique, le vecteur vitesse et les coordonnées, la
fusion de la glace et la proportionnalité, la caractéristique et la courbe d'une fonction).
Contrôle : aucun défaut.

### Le parcours : treize chapitres, 84 étapes sur dix-sept îles

`src/parcours/seconde-physique-chimie.js`. Deux disciplines pour un programme : le parcours
déclare `disciplines: ["physique", "chimie"]`, et l'essai exige que toute notion de seconde des deux
soit touchée. Compte : 48 étapes se jouent, 9 attendent leur fiche du collège (Le grand tableau
1 à 6, carbone1, douzaine1, vite2), 15 sont à construire pour le lycée, 12 sont nouvelles (dont deux
du collège, tambour1 et tambour6). Les étapes des premières îles (le ressort, l'eau, la vague, le
laboratoire) y sont : le lustre de Pise ouvre le chapitre du son.
### Corps purs et mélanges
_Constitution et transformations de la matière : identifier une espèce chimique, une solution, une concentration en masse_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| tri1 | Le grand tri | Solide, liquide, gaz | primaire | se joue |
| tri6 | Le grand tri | Le verre à étages | primaire | se joue |
| tri5 | Le grand tri | L'encre qui grimpe | primaire | se joue |
| tri7 | Le grand tri | Faire bouillir pour trier | collège | se joue |
| tri8 | Le grand tri | Trop, c'est trop | collège | se joue |
| tri9 | Le grand tri | Sirop léger, sirop corsé | collège | se joue |
| douzaine9 | La douzaine du chimiste | La couleur qui dose | lycée | à construire |
| tri11 | Le grand tri | L'air n'est pas un seul gaz | collège | se joue |

### L'atome, l'élément et le tableau
_Constitution de la matière : noyau, électrons, numéro atomique, isotopes, couches, familles, règle de l'octet, ions_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| tableau1 | Le grand tableau | Presque rien dedans | collège | carte écrite, fiche à écrire |
| tableau2 | Le grand tableau | Le numéro de la maison | collège | carte écrite, fiche à écrire |
| tableau10 | Le grand tableau | Les faux jumeaux | lycée | à construire |
| tableau3 | Le grand tableau | La réussite du chimiste | collège | carte écrite, fiche à écrire |
| tableau4 | Le grand tableau | Les cases vides | collège | carte écrite, fiche à écrire |
| tableau5 | Le grand tableau | Les cousins | collège | carte écrite, fiche à écrire |
| tableau7 | Le grand tableau | Les pelures de l'oignon | lycée | à construire |
| tableau8 | Le grand tableau | Huit, le nombre du bonheur | lycée | à construire |
| tableau9 | Le grand tableau | Le sel de table | lycée | à construire |
| tableau6 | Le grand tableau | La flamme qui signe | collège | carte écrite, fiche à écrire |

### Les molécules
_Constitution de la matière : molécules, formules, schéma de Lewis, liaisons simples, doubles et triples_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| x1 | Le laboratoire | Les jumeaux | première île | se joue |
| x2 | Le laboratoire | La braqueuse | première île | se joue |
| x3 | Le laboratoire | Le colosse | première île | se joue |
| x5 | Le laboratoire | Le coup double | première île | se joue |
| carbone1 | Les chaînes de carbone | Quatre bras | collège | carte écrite, fiche à écrire |
| x4 | Le laboratoire | Le parrain | première île | se joue |

### La mole
_Constitution de la matière : quantité de matière, mole, masse molaire, concentration en quantité de matière_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| douzaine1 | La douzaine du chimiste | Compter en pesant | collège | carte écrite, fiche à écrire |
| douzaine2 | La douzaine du chimiste | Le paquet géant | lycée | à construire |
| douzaine3 | La douzaine du chimiste | Le poids du paquet | lycée | à construire |
| douzaine4 | La douzaine du chimiste | Paquets par litre | lycée | à construire |

### Les transformations physiques
_Transformations de la matière : changements d'état, énergie de changement d'état_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| tri2 | Le grand tri | Le glaçon ne pèse pas moins | primaire | se joue |
| chaud3 | Le chaud et le froid | L'eau qui refuse de chauffer | primaire | se joue |
| chaud13 | Le chaud et le froid | Le prix du glaçon | lycée | nouvelle, à construire |

### Les transformations chimiques
_Transformations de la matière : équation de réaction, proportions, réactif limitant, effet thermique_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| c2 | L'eau | Deux gaz qui font de l'eau | première île | se joue |
| c4 | L'eau | L'enquête de l'eau | première île | se joue |
| x6 | Le laboratoire | Le décollage | première île | se joue |
| x8 | Le laboratoire | La gazinière | première île | se joue |
| tri10 | Le grand tri | La balance du percepteur | collège | se joue |
| douzaine5 | La douzaine du chimiste | La recette exacte | lycée | à construire |
| douzaine6 | La douzaine du chimiste | Le pain qui manque | lycée | à construire |
| vite2 | Vite ou jamais | Chaud ou froid dans la main | collège | carte écrite, fiche à écrire |
| x18 | Le laboratoire | La légendaire | première île | se joue |
| x10 | Le laboratoire | Mission Mars | première île | se joue |

### Les transformations nucléaires
_Transformations de la matière : isotopes, équation d'une réaction nucléaire, fusion dans le Soleil, fission_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| coeur1 | Le cœur de l'atome | La plaque dans le tiroir | collège | se joue |
| coeur2 | Le cœur de l'atome | Mille dés | primaire | se joue |
| coeur3 | Le cœur de l'atome | Poussières d'étoiles | collège | se joue |
| coeur9 | Le cœur de l'atome | Casser les gros | lycée | à construire |
| coeur10 | Le cœur de l'atome | Coller les petits | lycée | à construire |

### Décrire un mouvement
_Mouvement et interactions : système, référentiel, trajectoire, vecteur vitesse et sa variation_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| chute1 | La chute | Qui bouge, au juste ? | primaire | se joue |
| chute2 | La chute | Image par image | primaire | se joue |
| chute11 | La chute | La flèche de la vitesse | lycée | nouvelle, à construire |
| chute7 | La chute | Le boulet et le mât | collège | se joue |

### Modéliser une action sur un système
_Mouvement et interactions : forces, interaction gravitationnelle, poids, loi de gravitation universelle_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| pousser2 | Pousser, tirer | Les flèches | collège | se joue |
| pousser3 | Pousser, tirer | Poids n'est pas masse | collège | se joue |
| ciel6 | Le ciel | La pomme et la Lune | collège | se joue |
| pousser5 | Pousser, tirer | Le skate et le mur | collège | se joue |
| pousser6 | Pousser, tirer | Ça frotte | collège | se joue |

### Le principe d'inertie
_Mouvement et interactions : principe d'inertie, lien entre variation du vecteur vitesse et forces_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| pousser1 | Pousser, tirer | La patinoire | primaire | se joue |
| chute3 | La chute | Le marteau et la plume | primaire | se joue |
| chute4 | La chute | Un, trois, cinq, sept | collège | se joue |
| ciel5 | Le ciel | Le canon sur la montagne | collège | se joue |

### Le son
_Ondes et signaux : signal sonore, période, fréquence, domaine audible, vitesse du son, niveau d'intensité sonore, hauteur et timbre_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| tambour1 | Le tambour | Le riz qui saute | collège | nouvelle, à construire |
| ep2 | Le ressort | Le lustre de Pise | première île | se joue |
| tambour2 | Le tambour | Le tic-tac | lycée | nouvelle, à construire |
| tambour7 | Le tambour | Ce que l'oreille n'entend pas | lycée | nouvelle, à construire |
| v2 | La vague | La file de ressorts | première île | se joue |
| tambour3 | Le tambour | Le coup de pistolet | lycée | nouvelle, à construire |
| tambour6 | Le tambour | L'écho de la falaise | collège | nouvelle, à construire |
| v4 | La vague | Le son a besoin d'air | première île | se joue |
| tambour5 | Le tambour | La même note, deux voix | lycée | nouvelle, à construire |
| tambour4 | Le tambour | Le mur du bruit | lycée | nouvelle, à construire |

### La lumière et la vision
_Ondes et signaux : propagation rectiligne, réfraction, réflexion totale, dispersion, spectres, lentille convergente, œil_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| rayon1 | Le rayon | Le théâtre d'ombres | primaire | se joue |
| rayon3 | Le rayon | La paille cassée | primaire | se joue |
| rayon9 | Le rayon | La loi du verre | lycée | à construire |
| rayon10 | Le rayon | Le rayon prisonnier | lycée | à construire |
| rayon4 | Le rayon | Sept couleurs dans le blanc | primaire | se joue |
| rayon11 | Le rayon | Le code-barres des étoiles | lycée | à construire |
| rayon6 | Le rayon | Le verre qui rassemble | collège | se joue |
| rayon7 | Le rayon | L'image à l'envers | collège | se joue |
| rayon14 | Le rayon | L'œil, un appareil photo | lycée | nouvelle, à construire |

### Signaux et capteurs
_Ondes et signaux : loi des nœuds, loi des mailles, caractéristique d'un dipôle, loi d'Ohm, capteurs_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| circuit3 | Le circuit | La guirlande de Noël | primaire | se joue |
| circuit4 | Le circuit | Le débit | collège | se joue |
| circuit5 | Le circuit | La hauteur de chute | collège | se joue |
| circuit12 | Le circuit | Ce qui entre ressort | lycée | nouvelle, à construire |
| circuit6 | Le circuit | Le frein | collège | se joue |
| circuit13 | Le circuit | La carte d'identité du dipôle | lycée | nouvelle, à construire |

### Les seize routes

| Entre | Et | La phrase, en bref |
|---|---|---|
| chute11 (la flèche de la vitesse) | tresor11 (la flèche étirée) | doubler la vitesse, c'est multiplier le vecteur par 2 |
| tambour4 (décibels) | chou7 (le pH est un logarithme) | deux échelles qui comptent les zéros |
| tambour2 (période) | roue6 (fonction périodique) | le la à 440 Hz : une période de 1/440 s |
| tambour3 (vitesse du son) | mbot3 (capteur à ultrasons) | 340 m/s aller et retour : le robot voit |
| chaud13 (le prix du glaçon) | recette1 (des crêpes pour douze) | l'énergie de fusion proportionnelle à la masse |
| rayon9 (loi du verre) | m5 (la table des cordes) | n₁ sin i₁ = n₂ sin i₂ |
| circuit13 (caractéristique) | boite2 (le portrait de la machine) | la caractéristique est la courbe d'une fonction |
| douzaine2 (la mole) | geants7 (le nombre en valise) | 6,02 × 10²³ |
| douzaine6 (réactif limitant) | balance1 (le sac mystère) | l'ingrédient qui manque est une inconnue |
| tableau10 (isotopes) | ep7b (l'hydrogène lourd) | même case, autre masse |
| coeur3 (poussières d'étoiles) | rayon11 (le code-barres des étoiles) | les raies disent les atomes |
| ciel6 (gravitation) | geants6 (empiler les exposants) | G = 6,67 × 10⁻¹¹ |
| x18 (photosynthèse) | chaud12 (la couverture de la Terre) | le CO₂ des deux côtés |
| tambour5 (timbre) | v3 (la note de la corde) | les harmoniques font le timbre |
| tri9 (concentration en masse) | recette7 (grandeur quotient) | des grammes par litre |
| circuit12 (loi des nœuds) | paquet4 (le routeur) | ce qui entre ressort |

### La SNT : toujours l'inventaire

Rien de codé : les sept thèmes de la SNT (sciences numériques et technologie) sont couverts par la
mer des machines sauf trois, **les réseaux sociaux, la localisation et la photographie numérique**,
qui n'ont aucune île. Trois îles à ajouter à l'ébauche, ou un archipel « Le quotidien numérique » ;
puis un parcours `seconde-snt` sur le même modèle. À faire quand Jérôme le demandera.

## 7. Comment c'est fait, pour la prochaine île ou la prochaine classe

- Une étape de plus sur une île : sa ligne dans `outils/ocean/sources/<iles>.js`, puis
  `node outils/ocean/fabriquer.mjs` ; son résumé (`lignes-des-*.js` ou `iles/<île>.suite.js`) ;
  une étoile sur le sentier (`monde.js` ou `iles-de-l-ocean.js`, deux étapes à 40 points au moins,
  l'île sous 384 points de large ; quand il n'y a plus de place au bout, une parenthèse fait partir
  l'étape d'une station d'avant) ; sa ligne dans `etapes.js` ; `npm run titres` ; les comptes
  dans `carte.test.js`, `chantiers.test.js`, `ocean.test.js`, `notions.test.js`.
- Une île sans carte : `preparee: true` dans la source, `iles/<clé>.js` vide et `<clé>.suite.js`,
  son entrée dans `lignes-de-l-ocean.js` et dans `iles-de-l-ocean.js`.
- Un parcours : un fichier dans `src/parcours/`, ajouté à `PARCOURS` ; l'essai refuse une étape
  inconnue, une étape citée deux fois, une route sur une même île, et une notion de la classe
  oubliée.

## 8. Les parcours en détail : l'histoire des sciences, les refs, les routes

Jérôme, le 7 décembre : « n'oublie pas les références à l'histoire des sciences, à
l'interdisciplinarité, les liens interdisciplinaires, et les références à la pop culture ». Tout
cela est déjà noté dans les documents de conception ; ce qui manquait, c'est que le **parcours**
les porte, chapitre par chapitre, pour que les cartes et les fiches du lycée les trouvent sans
chercher. Depuis le 7 décembre, chaque chapitre des deux parcours a trois choses de plus, et
l'essai `parcours.test.js` refuse un chapitre qui en manque une :

| Champ | Ce que c'est | La règle | D'où ça vient |
|---|---|---|---|
| `histoire` | une anecdote d'histoire des sciences, datée, avec le calcul ou l'idée qu'elle porte | 80 à 420 signes, un nombre au moins (la date) ; ce qui n'est pas recoupé reste marqué « à vérifier » et n'entre dans aucune carte avant vérification | `CADRAGE.md` § 4 (« une anecdote porte toujours un calcul ou une idée », « vérifier chaque anecdote sur une source »), `PASTILLES-ETYMOLOGIQUES.md`, les dates de `CARTE.md` |
| `refs` | les univers de culture populaire en réserve pour les cartes du chapitre | une à trois ; hors des quatre univers que Jérôme a écartés (Hunger Games, Phinéas et Ferb / Gravity Falls, Tour de France / F1, Panini : l'essai les refuse) ; hors des univers déjà pris sur l'archipel ; une ref porte un vrai bout de science ; une carte sur trois au plus | le catalogue du 5 décembre : https://claude.ai/artifact/ThcWisutMtp312h329fpPX, la règle dans `OCEAN.md` § 5 et le journal § 9 |
| `routes` | les liens interdisciplinaires entre deux îles, avec leur phrase | 20 à 220 signes, deux îles différentes, jamais un lien déjà dessiné, jamais deux fois la même route d'un parcours à l'autre ; les nombres cités sont vérifiés dans l'essai | les ponts de `NOTIONS.md` § 5 et les liens de `monde.js` ; 13 routes en maths, 16 en physique-chimie |

Les deux parcours, chapitre par chapitre (lu dans les fichiers, `src/parcours/`) :
### La seconde, en mathématiques

| Chapitre | L'anecdote d'histoire des sciences | Les refs en réserve |
|---|---|---|
| **Les nombres réels** | Vers 500 av. J.-C., l'école de Pythagore découvre que la diagonale du carré de côté 1 n'est pas une fraction : √2 est irrationnel, et la preuve par l'absurde tient en dix lignes. 1872 : Dedekind définit les réels par des coupures, et la droite n'a plus de trou. | Toy Story (« vers l'infini et au-delà » : la droite des réels n'a pas de bord) · Les Simpson (3987¹² + 4365¹² = 4472¹² au tableau : faux de très peu, un piège à calculatrice) |
| **L'arithmétique** | Vers 300 av. J.-C., Euclide démontre qu'il y a une infinité de nombres premiers : multiplie tous ceux qu'on connaît, ajoute 1, et le résultat n'est divisible par aucun d'eux. 2024 : le plus grand premier connu a 41 millions de chiffres (à vérifier). | Des chiffres et des lettres (le compte est bon : 25, 50, 75, 100 et quatre opérations) · Les Schtroumpfs (hauts de trois pommes : une unité qui divise tout) |
| **Le calcul littéral, les équations et les inéquations** | 1591 : François Viète écrit pour la première fois des lettres à la place des nombres, les voyelles pour les inconnues. 1637 : Descartes choisit x, y, z pour les inconnues, a, b, c pour ce qu'on connaît, et on fait encore comme lui. | Les Schtroumpfs (« schtroumpfer » remplace n'importe quel verbe, comme x n'importe quel nombre) · Indiana Jones (le sac de sable contre l'idole : une balance à tromper) |
| **Les vecteurs** | 1843 : William Hamilton, en promenade à Dublin, grave sur le pont de Broom la formule de ses quaternions. Les vecteurs d'aujourd'hui, avec leurs coordonnées, sortent de là dans les années 1880, chez Gibbs et Heaviside, parce que les physiciens voulaient plus simple. | Le Monde de Nemo (le courant est-australien : une direction, un sens, une vitesse) · Pac-Man (le fantôme rose vise quatre cases devant Pac-Man : un vecteur ajouté à une position) |
| **Les repères et les droites** | 1637 : Descartes, dans la Géométrie, repère un point par deux nombres, et une droite devient une équation. La légende dit qu'il a eu l'idée en regardant une mouche au plafond, depuis son lit : jolie, et sans source (à vérifier, carte « vrai ou légende ? »). | Minecraft (l'écran F3 : le milieu de deux bases est la moyenne des coordonnées) · Stonks (le graphique qui monte, et sa pente qui ne veut rien dire) |
| **La géométrie plane** | Vers 600 av. J.-C., Thalès mesure la pyramide à son ombre. Vers 300 av. J.-C., Euclide démontre que l'angle inscrit dans un demi-cercle est droit (Éléments, III, 31). Le projeté orthogonal est l'ombre au pied du mur quand le soleil est au zénith : la même idée, 2 600 ans après. | Zelda (la Triforce : trois copies au rapport ½, à l'infini) · Star Fox (« do a barrel roll » : 360°, et l'on revient où l'on était) |
| **Les fonctions** | 1748 : Euler définit une fonction comme une expression en x. 1747 à 1750 : d'Alembert et lui se disputent sur la corde vibrante, dont la forme n'a pas de formule : la physique oblige les mathématiques à élargir le mot. 1837 : Dirichlet dit « une valeur pour chaque entrée », et c'est la machine à nombres. | Animal Crossing (le cours des navets : un prix qui change deux fois par jour, à relever et à tracer) · Super Mario (chaque saut, deux morceaux de parabole : la fonction carré, tête en bas) |
| **Les statistiques** | 1854 : John Snow pose sur un plan de Londres chaque cas de choléra et trouve la pompe de Broad Street au milieu des points. 1835 : Quetelet invente « l'homme moyen », et la moyenne devient un portrait. Le graphique peut prouver, et il peut mentir. | Mbappé et Wembanyama (une vitesse de pointe, une taille : moyenne et étendue d'une équipe) · Squeezie, le GP Explorer (des temps au tour à ranger, une médiane à trouver) |
| **Les probabilités et l'échantillonnage** | 1654 : Pascal et Fermat s'écrivent pour partager la mise d'une partie interrompue, et les probabilités naissent dans des lettres. 1713 : Jacques Bernoulli, dans l'Ars conjectandi, démontre que les fréquences se stabilisent : la loi des grands nombres. | Catan (le 7 sort le plus souvent, 6 chances sur 36 : le jeu est construit dessus) · Brawl Stars (1 % de chance par caisse : cent tirages en moyenne, parfois trois cents) · Star Wars (3 720 contre 1 : « ne me dites jamais les probabilités ») |
| **L'algorithmique et la programmation** | 1843 : Ada Lovelace publie le premier programme, pour une machine de Babbage qui n'a jamais été construite ; il calcule les nombres de Bernoulli. 1991 : Guido van Rossum publie Python, nommé d'après les Monty Python, pas le serpent. | Seul sur Mars (Watney parle au rover en hexadécimal, seize symboles sur un cercle) · Human Resource Machine (une boucle, une variable, un « si » : la mer des machines commence là) |
| **La logique et le raisonnement** | 1847 : George Boole écrit la logique avec des 0 et des 1, et des opérations ET, OU, NON ; un siècle plus tard, elle est gravée dans les circuits. 1874 : Cantor montre qu'il y a plus de réels que d'entiers, et que « pour tout » et « il existe » ne pèsent pas le même poids. | Chuck Norris facts (« a compté jusqu'à l'infini, deux fois » : un contre-exemple suffit) · Vice-Versa (la salle de la pensée abstraite : les personnages perdent une dimension) |

### La seconde, en physique-chimie

| Chapitre | L'anecdote d'histoire des sciences | Les refs en réserve |
|---|---|---|
| **Corps purs et mélanges** | 1906 : le botaniste Mikhaïl Tswett verse un extrait de feuilles sur une colonne de craie en poudre. Les pigments se séparent en bandes de couleur : il nomme la méthode chromatographie, « l'écriture des couleurs ». L'encre qui grimpe refait sa colonne avec un filtre à café. | Dr. Stone (Senku refait le savon, le verre et les médicaments, et l'explique) · Bob l'éponge (Plankton : 1 % de méchanceté, 99 % de gaz chaud, une composition) |
| **L'atome, l'élément et le tableau** | 1869 : Mendeleïev range les 63 éléments connus par masse croissante et laisse des cases vides. Il annonce un « éka-aluminium » de masse 68 et de densité 5,9 ; le gallium, trouvé en 1875, a une masse de 69,7 et une densité de 5,9. Une prédiction chiffrée, vérifiée six ans plus tard (chiffres à vérifier). | Avatar, le dernier maître de l'air (quatre éléments à maîtriser ; le tableau en compte 118) · Dragon Ball (« plus de 9 000 » ; le nombre de masse ne dépasse pas 300) |
| **Les molécules** | 1916 : Gilbert Lewis dessine les électrons comme des points aux coins d'un cube, puis par paires entre deux atomes : la liaison est une paire partagée. Les gants des cartes du Chimiodex (H en a un, O deux, N trois, C quatre) sont ses points, cent dix ans plus tard. | Mortelle Adèle (ses expériences sur le chat Ajax : la chimie du côté de Lélio) · LEGO (les mêmes briques font tous les meubles : quatre atomes, des milliers de molécules) |
| **La mole** | 1811 : Avogadro affirme qu'à même volume, deux gaz contiennent le même nombre de molécules ; personne ne le croit pendant cinquante ans. Depuis 2019, la mole est définie par un nombre fixé une fois pour toutes : 6,02214076 × 10²³, sans plus aucune pesée. | No Man's Sky (2⁶⁴ planètes, 1,8 × 10¹⁹ : trente mille fois moins qu'une mole) · Rubik's Cube (4,3 × 10¹⁹ positions : encore moins qu'une mole de molécules) |
| **Les transformations physiques** | 1761 : Joseph Black remarque que la glace fond lentement sans se réchauffer, et nomme « chaleur latente » ce qu'elle absorbe en silence. Fondre un kilogramme de glace demande 334 kJ : 80 fois ce qu'il faut pour élever un kilogramme d'eau d'un degré (334 ÷ 4,18 = 80). | Les Indestructibles (Frozone : un changement d'état à volonté) · Élémentaire (le feu et l'eau qui ne se mélangent pas) |
| **Les transformations chimiques** | 1789 : Lavoisier pèse tout, avant et après, et écrit que « rien ne se perd, rien ne se crée ». Sa balance pesait au demi-milligramme (à vérifier). L'équation de réaction est cette pesée mise en lettres : autant d'atomes de chaque sorte à droite qu'à gauche. | Dragons (Krokmou crache un mélange qui s'enflamme au contact de l'air) · Bob l'éponge (un feu de camp au fond de l'océan : la réaction qui ne devrait pas marcher) |
| **Les transformations nucléaires** | 1896 : Becquerel range une plaque photo avec un sel d'uranium dans un tiroir, et la plaque est voilée sans soleil. 1938 : Lise Meitner et Otto Frisch, en promenade dans la neige, calculent qu'un noyau d'uranium qui se coupe en deux libère 200 MeV, par E = mc². Le calcul tient sur un bout de papier. | Les Simpson (Homer à la centrale : les barres et le réacteur) · Retour vers le futur (1,21 gigawatt, le plutonium du Doc : une puissance, pas une énergie) |
| **Décrire un mouvement** | 1632 : dans le Dialogue, Galilée fait lâcher un boulet du haut du mât d'un navire qui avance : il tombe au pied du mât, pas en arrière. Le mouvement se décrit depuis celui qui regarde, et le marin et le quai n'ont pas la même flèche de vitesse. | Super Mario (chaque saut, deux morceaux de parabole ; chaque image, une flèche) · Portal (ce qui entre vite ressort vite : la vitesse est une flèche qui tourne avec le portail) |
| **Modéliser une action sur un système** | 1687 : Newton écrit que la pomme et la Lune tombent de la même façon, avec une force en 1/d². 1798 : Cavendish mesure cette force entre deux boules de plomb avec une balance de torsion, et en déduit la masse de la Terre : 6 × 10²⁴ kg, à 1 % près de la valeur d'aujourd'hui. | Super Mario Galaxy (chaque petite planète a sa gravité qui tire vers son centre) · Kerbal Space Program (des orbites qu'on fait soi-même, en ratant le sol) |
| **Le principe d'inertie** | 1632 : Galilée imagine une bille sur un plan parfaitement lisse : rien ne la ralentit, elle roule sans fin. 1687 : Newton en fait sa première loi. 1971 : sur la Lune, David Scott lâche un marteau et une plume ; ils touchent le sol ensemble, filmés. | Hot Wheels (le looping orange : il faut une vitesse minimale en haut) · Portal (le gâteau est un mensonge, pas la conservation de la vitesse) |
| **Le son** | 1583 : Galilée chronomètre un lustre de la cathédrale de Pise avec son pouls : la durée d'un balancement ne dépend pas de son ampleur. 1738 : des académiciens de Paris tirent au canon entre Montmartre et Montlhéry et chronomètrent l'éclair et le bruit : 337 m/s (à vérifier). | Alien (« dans l'espace, personne ne vous entend crier » : le son a besoin d'air) · Les Dents de la mer (deux notes qui montent d'un demi-ton : la peur en hertz) |
| **La lumière et la vision** | 1621 : Snell trouve la loi des sinus de la réfraction et ne la publie pas ; Descartes la publie en 1637. 1666 : Newton achète un prisme à la foire de Stourbridge et étale le blanc en couleurs sur le mur de sa chambre ; il en compte sept pour faire comme les notes de la gamme. | Pink Floyd (le prisme de la pochette : sept couleurs dans le blanc) · The dress (bleue et noire ou blanche et dorée : la couleur n'est pas dans l'objet) |
| **Signaux et capteurs** | 1827 : Georg Ohm publie sa loi, et le ministère prussien de l'Instruction la juge indigne d'un physicien ; il est reconnu vingt ans plus tard. 1845 : Gustav Kirchhoff, étudiant de 21 ans, énonce les lois des nœuds et des mailles : ce qui entre ressort, ce qui monte descend. | Docteur Maboul (la pince qui touche le bord ferme un circuit : voilà le buzzer) · AC/DC (courant alternatif, courant continu : le nom du groupe est un schéma) |

## 9. Les cartes de type Pokémon

Note du 7 décembre 2026, nuit : **le lot 1 est écrit** (`lycee-1.js`, les neuf cartes de « La boîte noire »,
journal § 40), la proposition ayant été validée point par point par Jérôme le soir même. Lots 2 et 3 le
7 décembre ; **lot 5 le 9 décembre** (`lycee-5.js`, Les Formes, Le Hasard, Le python : huit cartes aux anecdotes
recoupées, journal § 55, en ligne le 10 décembre, journal § 57). Restent les lots 4 et 6.

La proposition est dans **`CARTES-POKEMON.md`**, à la racine : une notion est une lignée (Base,
Niveau 1, Niveau 2, Légendaire, du primaire au grand large), la lignée se calcule depuis la carte
des notions, la carte du lycée garde le format et les règles des cartes de l'océan et reçoit un
bandeau de lignée au recto et une ligne de plus au verso, la **pastille** (l'anecdote du chapitre,
l'étymologie) ou le **pont** (la route, le lien interdisciplinaire), jamais les deux. Des étoiles,
pas de score ; et, depuis la demande de Jérôme du 7 décembre, **l'image sourcée** d'histoire des
sciences quand la pastille en a une, sous la règle des premières îles (sources libres, registre des
crédits `CREDITS-IMAGES.md`). 49 cartes du lycée pour la seconde, en six lots. Sept décisions pour
Jérôme, § 7.
