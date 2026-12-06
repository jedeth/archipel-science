# La seconde : routes, îles et parcours

> 11 décembre 2026. Préparation du niveau lycée pour la classe de seconde, en commençant par
> les mathématiques, sur la demande de Jérôme (« prépare toutes les routes, îles et parcours du
> niveau lycée pour la seconde en commençant par les maths »). **Rien n'est en ligne.** Tout est
> poussé sur main du clone servi, à relire. Les photos des régions changées sont dans
> `jeu-physique/essais/vues/seconde-*.png`.

## 1. Ce que « préparer » veut dire ici

Trois choses, les trois mots de Jérôme :

| Mot | Ce que c'est dans le jeu | Ce qui est fait |
|---|---|---|
| **Les îles** | le catalogue de l'océan (`src/ocean/catalogue.js`, fabriqué depuis `outils/ocean/sources/`) : chaque île, ses étapes, leur niveau, leur résumé sur la carte, leur sentier | une île nouvelle, « La boîte noire » (les fonctions), et douze étapes du lycée au bout du sentier de neuf îles. Toutes en construction, sans carte encore |
| **Les routes** | les liens entre îles (`LIENS` dans `src/carte/monde.js`), qui s'allument quand les deux étapes sont traversées | treize routes écrites dans le parcours, à verser dans `LIENS` le jour où les deux étapes se jouent |
| **Le parcours** | la troisième couche de la décision du 4 décembre (`NOTIONS.md` § 1) : l'ordre de lecture des étapes pour une classe et un champ | `src/parcours/seconde-maths.js` : onze chapitres, 75 étapes sur seize îles, dans l'ordre du programme officiel de 2019 ; un essai vérifie que toute notion de seconde en maths y est touchée |

Le niveau d'une étape (P, C, L) reste ce qu'il était : le catalogue ne distingue pas seconde,
première et terminale. **La classe d'une étape se déduit de sa notion principale**
(`classeDeLEtape`) : `boite4` vise la seconde parce que `variations` est en seconde dans la carte
des notions ; `balance8` vise la seconde (x² = a) et prépare la première (le trinôme). C'est la
troisième couche qui dit la classe, pas l'île.

## 2. Le programme de seconde en mathématiques, chapitre par chapitre

États : *se joue* (en ligne ou poussé) ; *carte écrite, fiche à écrire* (une étape du collège
dont la fiche n'est pas faite : Les Formes, Le Hasard, Le python, Le robot) ; *à construire*
(une étape du lycée qui existait déjà) ; *nouvelle* (créée le 11 décembre). Compte : 38 se
jouent, 13 attendent leur fiche, 24 sont à construire pour le lycée dont 21 nouvelles.


### Les nombres réels
_Nombres et calculs : manipuler les nombres réels_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| racine5 | Le côté du carré | Le nombre qui ne finit pas | collège | se joue |
| racine9 | Le côté du carré | Un tiers n'a pas de virgule | lycée | nouvelle, à construire |
| zero8 | Sous zéro | Entre deux crochets | lycée | nouvelle, à construire |
| zero9 | Sous zéro | La distance, sans le signe | lycée | nouvelle, à construire |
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
| balance8 | La balance | Deux solutions, une ou zéro | lycée | à construire |

### Les vecteurs
_Géométrie : manipuler les vecteurs du plan_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| tresor2 | La carte au trésor | Trois pas à l'est, deux au nord | primaire | se joue |
| tresor4 | La carte au trésor | Bout à bout | collège | carte écrite, fiche à écrire |
| tresor11 | La carte au trésor | La flèche étirée | lycée | nouvelle, à construire |
| tresor7 | La carte au trésor | Les rails | lycée | à construire |

### Les repères et les droites
_Géométrie : résoudre des problèmes de géométrie repérée_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| tresor1 | La carte au trésor | Touché, coulé | primaire | se joue |
| tresor5 | La carte au trésor | Le milieu du pont | collège | carte écrite, fiche à écrire |
| tresor6 | La carte au trésor | La pente du toit | collège | carte écrite, fiche à écrire |
| tresor12 | La carte au trésor | La droite en trois nombres | lycée | nouvelle, à construire |
| balance6 | La balance | Deux inconnues, deux indices | collège | se joue |
| balance7 | La balance | Deux droites se croisent | collège | se joue |

### La géométrie plane
_Géométrie : résoudre des problèmes de géométrie plane_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| m1 | La mesure | Le carré de la diagonale | première île | se joue |
| m2 | La mesure | L'ombre de la pyramide | première île | se joue |
| compas10 | Règle et compas | Le cercle voit tout | collège | carte écrite, fiche à écrire |
| compas12 | Règle et compas | L'ombre au pied du mur | lycée | nouvelle, à construire |
| m5 | La mesure | La table des cordes | première île | se joue |
| roue1 | La grande roue | La nacelle | collège | carte écrite, fiche à écrire |

### Les fonctions
_Fonctions : représenter, étudier les variations, se constituer un répertoire de fonctions de référence_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| boite1 | La boîte noire | La machine à nombres | lycée | nouvelle, à construire |
| boite2 | La boîte noire | Le portrait de la machine | lycée | nouvelle, à construire |
| boite3 | La boîte noire | Là où les courbes se croisent | lycée | nouvelle, à construire |
| boite4 | La boîte noire | Ça monte, ça descend | lycée | nouvelle, à construire |
| boite5 | La boîte noire | La parabole et l'hyperbole | lycée | nouvelle, à construire |
| boite6 | La boîte noire | Le cube et la racine | lycée | nouvelle, à construire |
| boite7 | La boîte noire | La courbe dans le miroir | lycée | nouvelle, à construire |
| boite8 | La boîte noire | Le tableau des signes | lycée | nouvelle, à construire |
| boite9 | La boîte noire | La courbe qui raconte | lycée | nouvelle, à construire |

### Les statistiques
_Statistiques et probabilités : utiliser des proportions et des pourcentages, décrire une série statistique_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| recette5 | La même recette | Vingt pour cent de plus | collège | se joue |
| recette6 | La même recette | Les soldes qui mentent | collège | se joue |
| recette9 | La même recette | Le chemin du retour | lycée | nouvelle, à construire |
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
| des11 | Les dés | Ou bien, et aussi | lycée | nouvelle, à construire |
| des5 | Les dés | L'arbre des possibles | collège | se joue |
| des3 | Les dés | Mille lancers | primaire | se joue |
| sondage9 | Le sondage | Cent pièces, cent résultats | lycée | nouvelle, à construire |
| python12 | Le python | Le dé dans la machine | lycée | nouvelle, à construire |

### L'algorithmique et la programmation
_Algorithmique et programmation : variables, instructions conditionnelles, boucles, fonctions, listes_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| python2 | Le python | La boîte à étiquette | collège | carte écrite, fiche à écrire |
| python3 | Le python | Si… sinon | collège | carte écrite, fiche à écrire |
| python4 | Le python | Recommencer | collège | carte écrite, fiche à écrire |
| python5 | Le python | La recette qu'on nomme | collège | carte écrite, fiche à écrire |
| python6 | Le python | Le message d'erreur est un ami | collège | carte écrite, fiche à écrire |
| python7 | Le python | La liste | lycée | à construire |
| robot5 | Le robot | Devine mon nombre | primaire | se joue |

### La logique et le raisonnement
_Vocabulaire ensembliste et logique : ensembles, quantificateurs, implication, réciproque, contraposée, absurde, contre-exemple_

| Étape | Île | Titre | Niveau | État |
|---|---|---|---|---|
| robot11 | Le robot | Dedans ou dehors | lycée | nouvelle, à construire |
| robot12 | Le robot | Pour tous, ou pour un seul | lycée | nouvelle, à construire |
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
2. **La forme des étapes du lycée** : à décider. Le cran 3 (atelier) est la règle de la physique
   et de la chimie du collège ; les Nombres et la balance sont des ateliers aussi. Pour « La boîte
   noire », l'atelier s'impose (la boîte à gauche, la courbe à droite, un curseur). Les séries de
   calcul (tableau de signes, calcul littéral) iraient plutôt à l'Olympiade.
3. **Les treize fiches du collège** que le parcours traverse et qui n'existent pas : Les Formes
   (tresor4, tresor5, tresor6, compas10), Le Hasard (sondage6, sondage7), La grande roue (roue1),
   Le python (python2 à python6), Le robot (robot8).
4. **Le jeu lit le parcours** : un écran « la seconde » qui suit les chapitres, et le mot
   « seconde » sur la fiche d'une étape (déduit de sa notion). Rien de cela n'est codé.

## 6. La physique-chimie et la SNT de seconde : l'inventaire, pas encore préparé

Fait seulement sur le papier, pour que Jérôme choisisse. Le programme de physique-chimie de
seconde contre les îles :

| Thème du programme | Ce que les îles portent déjà | Ce qui manque |
|---|---|---|
| Constitution de la matière : mélanges, solutions, concentration en masse | tri7 à tri11 (collège, se jouent) | l'énergie d'un changement d'état |
| L'atome, l'élément, les couches, les ions, le tableau | tableau1 à tableau6 (collège, cartes), tableau7 à tableau10 (lycée) | rien |
| Les molécules, les formules, les liaisons | le laboratoire x1 à x5, tableau9 | rien |
| La mole, la masse molaire, la concentration molaire, le réactif limitant | douzaine1 (collège), douzaine2 à douzaine6 (lycée) | rien |
| Transformations nucléaires | coeur1 à coeur3, coeur4 à coeur10 (lycée) | rien |
| Mouvement : référentiel, trajectoire, vecteur vitesse et sa variation | chute2, chute5, chute7 (collège), chute6 (accélération, première) | **le vecteur vitesse** et sa variation : une étape à créer sur La chute |
| Forces, principe d'inertie, gravitation | pousser1 (inertie, primaire), pousser2, pousser3, ciel6 | rien : la seconde reprend le collège |
| Le son : période, fréquence, niveau sonore | v3 (la note de la corde) | **le niveau sonore en décibels** : une étape à créer sur La vague ou Le rayon |
| La lumière : spectres, réfraction, réflexion totale, lentilles | rayon6, rayon7 (collège), rayon9, rayon10, rayon11 (lycée) | l'œil comme un appareil (petite) |
| Signaux et capteurs : loi d'Ohm, caractéristique, capteurs | circuit4 à circuit9 (collège, se jouent), circuit11 (lycée) | rien |

Trois étapes à créer (vecteur vitesse, changement d'état, décibels), puis un parcours
`seconde-physique-chimie` sur le même modèle. La SNT (sciences numériques et technologie) a ses
sept thèmes : internet (La lettre en morceaux), le web (La vitrine), les données structurées
(Le grand classeur), l'informatique embarquée (Le robot qui sort de l'écran), Python (Le python)
sont couverts ; **les réseaux sociaux, la localisation et la photographie numérique** n'ont
aucune île : trois îles à ajouter à l'ébauche, ou un seul archipel « Le quotidien numérique ».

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
