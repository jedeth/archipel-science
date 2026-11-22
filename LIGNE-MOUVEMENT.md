# Ligne « la chute » (le mouvement) — bases du parcours de découverte

Rédigé le 20 novembre 2026 par Claude (interface web), sur la branche `conception-claude-web`, à la demande de Jérôme.
État : **proposition, à valider par Jérôme**. Ce document ne contient aucun code et n'en autorise aucun.
Il complète `CADRAGE.md`, `CARTE.md`, `EPISODES-4-5.md`, `EPISODES-6-7.md`, `LIGNE-MESURE.md` et `LIGNE-ONDES.md`, sans les modifier.

## Décisions de Jérôme, le 20 novembre 2026

- **L'enchaînement est validé** : linéaire, puis parabolique, puis circulaire, en huit épisodes.
- **Le but de la ligne** : préparer du mieux possible l'arrivée de l'outil analytique.
- **Les coordonnées curvilignes** : Jérôme propose une aparté, même hors programme, et demande un avis. L'avis donné : en faire la charnière entre la parabole et le cercle plutôt qu'une aparté (section 6). À valider.

## À reporter dans les documents de référence, si la ligne est retenue

Ce document n'a touché à aucun d'eux. Voici ce qu'il faudrait y écrire.

- **`CARTE.md`** : une ligne de huit épisodes (section 3) ; seize jonctions (section 9.1) ; la porte « Le mouvement ($F = m\,a$, la chute) », appelée par cinq épisodes, s'ouvre ; la porte du mouvement circulaire, laissée fermée par l'épisode 6b, s'ouvre aussi ; la porte du calcul différentiel reste à la frontière, préparée.
- **`CADRAGE.md`** : une rubrique possible dans la matrice, « le geste d'analyse » (section 5) ; la mesure du temps comme fil d'atelier.
- **`VUE-D-ENSEMBLE.md`** : un tableau pour la ligne.
- **`PASTILLES-ETYMOLOGIQUES.md`** : les mots de la section 11, dont aucun n'est encore vérifié.

---

## 1. À quoi sert ce document

Jérôme a commencé le projet par l'oscillateur. La carte, depuis, attend une ligne plus que toute autre : la porte fermée « Le mouvement » est appelée par les épisodes 3a, 3b, 6a, 6b et M4. Ce document en pose les bases, dans l'ordre que Jérôme a validé, et avec le but qu'il lui a donné : faire arriver l'analyse sur un terrain préparé.

## 2. Le pari de la ligne

**Deux gestes suffisent.** Continuer tout droit, et tomber. Une pierre lâchée tombe ; lancée, elle avance et tombe ; lancée très fort, elle tombe sans jamais toucher le sol. Le cercle est le dernier cas de la parabole.

**Préparer l'analyse sans en faire.** La ligne ne dérive rien et n'intègre rien. Elle installe quatre gestes que le joueur fait à la main, et qui deviendront la dérivée, l'intégrale, la dérivée seconde et l'équation différentielle (section 5).

**Se repérer le long du chemin.** Le marin ne connaît ni abscisse ni ordonnée : il connaît le chemin parcouru et le cap. Cette façon de décrire, réduite à trois mots et une formule, fait la charnière entre la parabole et le cercle (section 6).

**La mesure du temps est le fil d'atelier.** Un sablier, une horloge à eau, un pendule qui bat la seconde, une plaque photographique, la vidéo d'un téléphone : à chaque épisode, c'est une façon nouvelle de mesurer une durée qui rend la découverte possible.

**Une ligne presque sans masse.** La force et la masse n'apparaissent qu'à l'épisode G3. Tout le reste ne manie que des distances, des durées et des accélérations.

## 3. Le fil de la découverte

La ligne suit un ordre logique, avec des accroches datées. Les épisodes portent la lettre G, provisoire comme le nom de la ligne.

| Épisode | Accroche | Ce que le joueur découvre | Geste de calcul | Geste d'analyse | L'atelier |
|---|---|---|---|---|---|
| G1. Le nœud des marins | vers 1500 | avancer régulièrement : $d = v\,t$ ; le chemin parcouru et le cap | une proportion | la pente | la corde à nœuds, le sablier |
| G2. Le plan incliné | Padoue, 1604 | les distances vont comme 1, 4, 9, 16 | un carré caché | la pente qui change, l'aire, la différence de différences | la pente douce, l'horloge à eau |
| G3. La machine d'Atwood | Cambridge, 1784 | $F = m\,a$ | une proportion inverse | — | la poulie, le pendule des secondes |
| G4. La pierre du mât (enquête) | Marseille, 1640 | deux mouvements qui s'ignorent | une durée, une distance | — | une galère |
| G5. Le jet d'eau | 1638 | avancer et tomber donnent la parabole | $y/x^2$ constant ; un produit maximal | le cercle qui épouse la courbe | la plaque photographique, le téléphone |
| G6. Le seau qui tourne | La Haye, 1659 | tourner, c'est tomber vers le centre : $v^2/r$ | Pythagore | — | l'horloge à pendule |
| G7. La montagne de Newton | Cambridge, années 1680 | $v = \sqrt{g\,R}$ : la pierre ne retombe plus | isoler sous une racine | le petit pas | — |
| G8. La Lune tombe (enquête) | 1666-1687 | 3 600 fois moins vite, 60 fois plus loin | un carré inverse, un cube caché | — | la lunette |

Tous les nombres de ce document ont été calculés avec python3 le 20 novembre 2026.

## 4. La matrice à l'épreuve du mouvement

La matrice tient entièrement. C'est même la ligne où elle est le plus à l'aise.

| Étape de la matrice | Verdict | Ce qui change |
|---|---|---|
| Accroche, dispositif, échauffement, pari | tiennent | G4 et G8 sont des épisodes d'enquête |
| Manipulation | tient | chronométrer, puis pointer une position image par image |
| Flèches | **chez elle** | flèches de vitesse dès G1, flèches de force à partir de G3 ; l'étape était tombée en optique et aux arts du feu |
| Formule, défi, trouvaille, carte, porte | tiennent | — |

**Les trois vues liées** : la scène, le graphique, la formule. Le graphique se dédouble : la position en fonction du temps, et la vitesse en fonction du temps. Passer de l'un à l'autre est le cœur de la ligne.

**Le téléphone est un chronophotographe.** Une vidéo lue image par image donne ce que Marey obtenait en 1882 avec une plaque. Une bille filmée sur une rampe, un jet d'eau photographié : presque toute la ligne peut se refaire à la maison. Son usage dans le jeu est à décider.

**Giac** : isoler sous un carré ou sous une racine, et, à la porte finale seulement, montrer ce que fait l'outil que le joueur vient de deviner.

## 5. Préparer l'analyse : quatre gestes

| Geste | Ce que fait le joueur | Où | Ce qu'il deviendra |
|---|---|---|---|
| **La pente** | il mesure une vitesse sur un intervalle de plus en plus court | G1, G2 | la dérivée |
| **L'aire** | il compte la surface sous le graphique de la vitesse | G2 | l'intégrale |
| **La différence de différences** | il soustrait deux fois de suite : 10, 30, 50, 70, puis 20, 20, 20 | G2 | la dérivée seconde |
| **Le petit pas** | il avance tout droit, tombe un peu, recommence | G7 | l'équation différentielle |

**La pente, en nombres.** Sur le plan incliné de G2, la bille est à 10 cm au bout d'une seconde. Sa vitesse moyenne pendant la seconde qui suit est de 30 cm/s ; pendant la demi-seconde qui suit, 25 ; pendant le dixième de seconde, 21 ; pendant le centième, 20,1. Le joueur voit vers quoi cela tend. Il n'a pas besoin du mot « limite ».

**Le petit pas, en nombres.** La chute pendant une seconde, calculée par pas : avec un seul pas, 0 m ; avec dix pas, 4,415 m ; avec cent, 4,856 m ; avec mille, 4,900 m. La valeur exacte est 4,905 m. Plus le pas est court, plus le résultat est juste. C'est ainsi que l'application calcule tous les mouvements du jeu, et la règle « ce qui est admis est dit » demande de le dire.

**Le lien avec les ondes.** La « règle des voisins » de `LIGNE-ONDES.md` est une différence de différences, prise dans l'espace au lieu du temps. L'équation des ondes, que le cadrage laisse derrière une porte, dit que l'une égale l'autre.

**La porte finale.** Le joueur mesure la pente de la courbe de G2 à 1, 2, 3 et 4 secondes : 20, 40, 60, 80. Il devine la règle. Giac la donne en une ligne. C'est le moment où l'outil arrive, et il arrive comme une réponse.

**Trois réserves.**

1. Si chaque épisode devient l'antichambre d'un chapitre de mathématiques, la physique s'éteint. La question physique reste devant ; le geste d'analyse vient en second.
2. La vitesse « à un instant » est une idée difficile. Rien n'a été relevé ici dans la recherche en didactique : à faire avant tout scénario.
3. Le cadrage arrête la ligne de la mesure avant le calcul différentiel. Celle-ci s'arrête au même endroit : elle mène à la porte, elle ne la franchit pas.

## 6. Le long du chemin : trois mots et une formule

**Les trois mots.** Le **chemin parcouru**, que mesurent le loch du marin et le compteur d'une voiture. Le **cap**, la direction dans laquelle on avance. Le **rayon du virage** : en chaque point, une courbe ressemble à un morceau de cercle, et ce cercle a un rayon.

**La formule.** L'accélération se sépare en deux. Le long du chemin : la vitesse grandit ou diminue. En travers du chemin : on tourne, et cette part vaut $v^2/\rho$, où $\rho$ est le rayon du virage.

**Où cela sert.**

- **G1** : la navigation à l'estime. Six nœuds pendant trois heures font 18 milles dans la direction du compas. On reporte, on recommence. C'est un calcul par petits pas, le long du chemin.
- **G5** : au sommet du jet d'eau, la vitesse vaut 2 m/s, et le cercle qui épouse la parabole a 40,8 cm de rayon. C'est $v^2/g$.
- **G6** : pour un cercle, le rayon du virage est le rayon du cercle. L'accélération vaut $v^2/r$.
- **G7** : quand le rayon du virage de la pierre égale le rayon de la Terre, $v^2/g = R$. La pierre ne retombe plus.

La parabole et le cercle se rejoignent donc par cette idée, et c'est pourquoi elle n'est pas traitée en aparté.

**Ce qui reste dehors** : les coordonnées polaires, les vecteurs de la base mobile et leurs dérivées, le cas général.

**« Hors programme » ?** En partie seulement. En France, le repère de Frenet figure en terminale (spécialité) pour le mouvement circulaire. Le cas d'une courbe quelconque relèverait des classes préparatoires : cela n'a pas été vérifié. La ligne en donne l'idée, non le formalisme.

**Un risque** : deux façons de décrire le même mouvement peuvent brouiller. La ligne ne les croise qu'une fois, au sommet du jet d'eau, où les deux disent la même chose avec des mots différents.

**Une manipulation** : poser un cercle sur une courbe et régler son rayon jusqu'à ce qu'il l'épouse. Le geste convient à un écran de téléphone.

## 7. Épisode par épisode

### G1 — Le nœud des marins

- **Accroche** : vers 1500, les marins portugais mesurent la vitesse d'un navire avec une planchette, une corde et un sablier. On attribue l'invention à Bartolomeu Crescêncio. La planchette, jetée à l'eau, reste sur place ; la corde file ; un marin compte les nœuds qui passent dans sa main pendant que le sablier se vide.
- **L'atelier** : une corde nouée tous les 14,4 m (47 pieds 3 pouces) et un sablier de 28 secondes. Ces deux nombres ne sont pas quelconques.
- **Dispositif** : un navire, la corde à nœuds, le sablier ; à côté, le graphique de la distance en fonction du temps.
- **Échauffement** : (1) un cycliste roule régulièrement et fait 12 km en une heure : quelle distance en un quart d'heure ? ; (2) on marche 100 m en 80 secondes, toujours du même pas : quelle distance en 20 secondes ? ; (3) deux escargots avancent sur un mur, l'un de 2 cm par minute, l'autre de 5 cm : sur un graphique de la distance en fonction du temps, lequel a la droite la plus raide ? (question qui sème l'idée).
- **Pari** : un marin compte 6 nœuds pendant que le sablier se vide. Avec un sablier deux fois plus long, sur le même navire, en compterait-il 3, 6 ou 12 ?
- **Manipulation** : le joueur compte. Un nœud compté vaut 0,514 m/s, c'est-à-dire un mille marin par heure : l'écart des nœuds a été choisi pour cela.
- **Formule** : $d = v \times t$. Sur le graphique, la vitesse est la pente de la droite.
- **Le long du chemin** : le navire file 6 nœuds pendant 3 heures, cap à l'ouest. Il a parcouru 18 milles, soit 33,3 km. Le marin reporte ce trajet sur la carte, puis recommence.
- **Trouvaille** : vitesse, mouvement uniforme, nœud, estime.
- **Porte** : « La corde file régulièrement. Et quand la vitesse change ? »

### G2 — Le plan incliné

- **Accroche** : une chute dure trop peu pour être mesurée. Galilée la ralentit : il fait rouler une bille de bronze dans une rainure garnie de parchemin, le long d'une pièce de bois d'une douzaine de coudées, à peine inclinée. Il mesure les durées avec une horloge à eau, et recommence une centaine de fois. Il a trouvé la loi vers 1604 et décrit l'expérience en 1638.
- **Avant lui** : à Oxford, vers 1330, des savants de Merton College établissent qu'un corps dont la vitesse grandit régulièrement parcourt la même distance que s'il avait gardé sa vitesse du milieu. À Paris, Nicole Oresme le montre par un dessin : la distance est l'aire sous le graphique de la vitesse. Ni les uns ni l'autre ne savent que c'est la loi de la chute.
- **L'atelier** : la pente douce est une technique : elle ralentit sans changer la loi. Au musée Galilée de Florence, un plan incliné plus tardif porte cinq clochettes, placées de façon qu'elles tintent à intervalles égaux.
- **Dispositif** : une rampe de 1,6 m, graduée ; un chronomètre ; les deux graphiques.
- **Échauffement** : (1) dans l'épisode 3a, la période au carré donnait une droite en fonction de la masse : que donnait la période elle-même ? ; (2) on empile des jetons : 1, puis 3 de plus, puis 5 de plus, puis 7 de plus : combien en tout à chaque étape ? (question qui sème l'idée) ; (3) un triangle a une base de 3 et une hauteur de 60 : quelle est son aire ?
- **Pari** : en deux fois plus de temps, la bille va-t-elle deux fois, trois fois ou quatre fois plus loin ?
- **Manipulation** : à 1, 2, 3 et 4 secondes, la bille est à 10, 40, 90 et 160 cm. Écarts : 10, 30, 50, 70. Écarts des écarts : 20, 20, 20.
- **Formule** : $d = 10\,t^2$ en centimètres. C'est un carré caché ; le joueur redresse le graphique comme dans l'épisode 3a.
- **Les gestes d'analyse** : la pente, sur un intervalle de plus en plus court, tend vers 20 cm/s à la première seconde (section 5). La vitesse grandit de 20 cm/s chaque seconde : sous sa droite, le triangle a une aire de 90 à la troisième seconde, et la bille est à 90 cm.
- **Ce qu'on admet** : une bille qui roule va moins vite qu'un objet qui glisserait sans frottement. Cela change le nombre, non la loi.
- **Trouvaille** : accélération.
- **Carte** : « vrai ou légende ? » Galilée a-t-il lâché deux poids du haut de la tour de Pise ? Le récit vient de son élève Viviani.
- **Porte** : « La vitesse grandit régulièrement. Qu'est-ce qui la fait grandir ? »

### G3 — La machine d'Atwood

- **Accroche** : Cambridge, 1784. George Atwood, mathématicien à Trinity College, publie un traité et y décrit une machine. Deux poids presque égaux pendent de part et d'autre d'une poulie. Le plus lourd descend, lentement. Un pendule bat la seconde.
- **L'atelier** : l'axe de la poulie repose sur quatre roues, pour réduire le frottement. La machine demande des artisans habiles.
- **Dispositif** : 105 g d'un côté, 95 g de l'autre ; une règle verticale ; le pendule.
- **Échauffement** : (1) dans l'épisode 1, on suspend 100 g au ressort : avec quelle force la masse tire-t-elle ? ; (2) on pousse de la même façon un chariot vide, puis un chariot plein : lequel démarre le plus vivement ? (question qui sème l'idée) ; (3) sur le plan incliné, la vitesse grandit de 20 cm/s chaque seconde : que vaut-elle au bout de 3 secondes ?
- **Pari** : on double les deux masses en gardant 10 g d'écart. L'accélération est-elle doublée, inchangée, ou divisée par deux ?
- **Manipulation** : avec 105 g et 95 g, l'accélération vaut 0,49 $\text{m/s}^2$, vingt fois moins que celle de la chute : le poids descend d'un mètre en 2,02 s, au lieu de 0,45 s. Avec 205 g et 195 g, elle tombe à 0,245 $\text{m/s}^2$.
- **Ce qu'on admet** : la poulie et le fil ne pèsent rien, et rien ne frotte.
- **Flèches** : ce qui tire, c'est le poids des 10 g d'écart. Ce qui résiste, c'est la masse de l'ensemble.
- **Formule** : $F = m\,a$. À force égale, masse double, accélération moitié.
- **Trouvaille** : force, masse, inertie. Le joueur comprend pourquoi, dans l'épisode 3a, une masse plus grande oscillait plus lentement.
- **Porte** : « Une force change la vitesse. Que fait un objet sur lequel rien n'agit ? »

### G4 — La pierre du mât (épisode d'enquête)

- **Étape 1, l'objection** : si la Terre tournait, disait-on, une pierre lâchée du haut d'une tour tomberait loin derrière. La preuve : une pierre lâchée du haut du mât d'un navire en marche tombe en arrière du mât.
- **Étape 2, Florence, 1632** : dans son *Dialogue*, Galilée décrit l'expérience du navire et annonce son résultat. Son porte-parole se dit sûr de la réponse sans avoir besoin de l'essai. Galilée l'a-t-il fait lui-même ? La question reste ouverte (section 10).
- **Pari** : le navire avance régulièrement. La pierre tombe-t-elle en arrière du mât, à son pied, ou en avant ?
- **Étape 3, Marseille, octobre 1640** : Pierre Gassendi embarque sur une galère, en présence du gouverneur de Provence, et fait lâcher un poids du haut du mât. Il tombe au pied.
- **Calcul** : le mât mesure 20 m, le navire file 5 m/s. La chute dure 2,02 s. Pendant ce temps, le navire avance de 10,1 m, et la pierre aussi.
- **Flèches** : la pierre a deux mouvements, qui s'ignorent : elle avance comme dans G1, elle tombe comme dans G2.
- **Trouvaille** : principe d'inertie ; à bord, rien ne permet de savoir si le navire avance.
- **Porte** : « Et si l'on voyait la pierre depuis le quai ? »

### G5 — Le jet d'eau

- **Accroche** : en 1638, Galilée montre qu'un corps lancé avance régulièrement et tombe en même temps, et que sa trajectoire est la courbe qu'Apollonius avait nommée dix-huit siècles plus tôt.
- **L'atelier** : pour voir une trajectoire, il faut l'arrêter. En 1882, Étienne-Jules Marey construit un fusil photographique qui prend douze images par seconde, puis un appareil qui inscrit sur une seule plaque les positions successives d'un mobile. Un jet d'eau fait mieux : il dessine lui-même sa courbe.
- **Dispositif** : un jet horizontal, lancé à 2 m/s, devant un quadrillage.
- **Échauffement** : (1) dans l'épisode M4, quelle courbe obtenait-on en coupant le cône parallèlement à son bord ? ; (2) une pierre avance de 2 m chaque seconde : où est-elle au bout de 0,3 seconde ? ; (3) depuis le quai, la pierre du mât avance et tombe à la fois : quelle forme a son trajet ? (question qui sème l'idée).
- **Pari** : on lance deux fois plus fort. Le jet va-t-il deux fois, ou quatre fois plus loin avant de descendre d'un mètre ?
- **Manipulation** : à 20, 40 et 60 cm du départ, le jet a baissé de 4,9 ; 19,6 et 44,1 cm. Le joueur calcule $y/x^2$ : toujours 1,23 par mètre.
- **Formule** : il élimine le temps entre $x = v\,t$ et $y = \tfrac{1}{2}\,g\,t^2$. Reste $y = \dfrac{g}{2\,v^2}\,x^2$ : la parabole de l'épisode M4.
- **Défi, la portée** : on lance à 5 m/s, de biais. Avec 3 m/s de côté et 4 m/s vers le haut, la portée est de 2,45 m. Avec 4 et 3, encore 2,45 m. Avec deux parts égales, 2,55 m : c'est le maximum. Le joueur le démontre sans angle : la portée est un produit, et le plus grand rectangle inscrit dans un cercle est un carré.
- **Le long du chemin** : au sommet, le joueur pose un cercle sur la courbe et règle son rayon : 40,8 cm.
- **Ce qu'on admet** : pas d'air. Le vrai jet retombe plus court et plus raide.
- **Carte** : Tartaglia, en 1537, trouve que la portée est maximale à mi-chemin entre l'horizontale et la verticale. Son raisonnement est faux, et son résultat est juste.
- **Trouvaille** : trajectoire, parabole, portée.
- **Porte** : « Chaque morceau de courbe est un morceau de cercle. Que faut-il pour tourner tout à fait en rond ? »

### G6 — Le seau qui tourne

- **Accroche** : La Haye, 1659. Christiaan Huygens trouve par la géométrie ce qu'il faut pour maintenir un corps sur un cercle. La même année, il se met à étudier la courbure des courbes, parce que son horloge à pendule en a besoin. Il en publie les énoncés en 1673 ; les démonstrations paraissent en 1703, après sa mort.
- **L'atelier** : l'horloge. Pour que son pendule batte toujours au même rythme, Huygens le fait osciller entre deux joues courbes, dont il doit calculer la forme.
- **Dispositif** : un seau d'eau au bout d'une corde d'un mètre, que l'on fait tourner à la verticale.
- **Échauffement** : (1) un triangle rectangle a des côtés de 3 et 4 : que vaut le troisième ? ; (2) dans une voiture qui prend un virage, de quel côté se sent-on poussé ? (question qui sème l'idée) ; (3) dans l'épisode G4, que fait la pierre si plus rien n'agit sur elle ?
- **Pari** : le seau passe au-dessus de la tête, ouverture vers le bas. L'eau tombe-t-elle ?
- **Manipulation** : au-dessous de 3,13 m/s en haut du cercle, l'eau tombe. À cette vitesse, un tour durerait 2 secondes, et en un dixième de seconde le seau s'écarte de la ligne droite de 4,9 cm : exactement ce dont l'eau tombe pendant ce temps. Le seau tombe aussi vite que l'eau.
- **Formule** : pendant une durée $t$, le seau irait tout droit de $v\,t$. Le cercle l'en écarte de $(v\,t)^2/(2r)$ : c'est Pythagore, en négligeant un terme très petit, et cela est admis. En comparant à $\tfrac{1}{2}\,a\,t^2$ : $a = v^2/r$.
- **Flèches** : la vitesse est tangente au cercle ; l'accélération pointe vers le centre.
- **Jonction** : dans l'épisode 6b, la bille ne fait le tour du clou que si le fil restant mesure au plus les deux cinquièmes de la hauteur de départ : 20 cm pour 50 cm. Le joueur peut maintenant le démontrer.
- **Trouvaille** : accélération vers le centre.
- **Porte** : « Le sol aussi est courbe. Qu'arrive-t-il à une pierre lancée assez fort ? »

### G7 — La montagne de Newton

- **Accroche** : Newton imagine une pierre lancée du sommet d'une haute montagne, de plus en plus fort, là où l'air ne freinerait plus. Le texte et sa figure sont publiés en 1728, après sa mort.
- **Dispositif** : la Terre, une montagne, un curseur de vitesse.
- **Échauffement** : (1) dans l'épisode G5, lancé deux fois plus fort, le jet touche-t-il le sol plus près, ou plus loin ? ; (2) dans l'épisode G6, à quelle condition l'eau reste-t-elle dans le seau ? ; (3) dans l'épisode 6a, quelle formule donne la période d'un pendule de longueur $L$ ?
- **Pari** : à quelle vitesse la pierre ne retombe-t-elle plus : 80 m/s, 800 m/s ou 8 000 m/s ?
- **Manipulation** : les paraboles s'allongent. À 7,91 km/s, en une seconde, la pierre avance de 7,91 km et tombe de 4,9 m ; sur cette distance, le sol s'est dérobé de 4,9 m. Elle ne se rapproche plus du sol.
- **Formule** : le rayon du virage de la pierre égale le rayon de la Terre : $v^2/g = R$, donc $v = \sqrt{g\,R}$.
- **Le même objet, déguisé** : un tour dure $2\pi\sqrt{R/g}$, soit 84,4 minutes. C'est la formule du pendule de l'épisode 6a, avec le rayon de la Terre pour longueur.
- **Le petit pas** : le joueur fait lui-même trois pas du calcul : avancer tout droit, tomber un peu vers le centre, recommencer. Le polygone qu'il trace devient un cercle quand le pas raccourcit.
- **Trouvaille** : orbite, satellite.
- **Porte** : « La Lune est-elle une pierre lancée ? »

### G8 — La Lune tombe (épisode d'enquête)

- **Étape 1** : Newton raconte qu'en 1666 il s'est mis à penser que la pesanteur s'étend jusqu'à l'orbite de la Lune. Le calcul paraît en 1687.
- **Étape 2, le calcul** : la Lune est à 384 400 km, soit 60,3 rayons terrestres, et fait un tour en 27,32 jours. Sa vitesse : 1 023 m/s. Son accélération vers la Terre, $v^2/r$ : 2,72 $\text{mm/s}^2$. En une seconde, elle tombe de 1,36 mm.
- **Pari** : une pomme tombe de 4,9 m en une seconde. La Lune est 60 fois plus loin du centre de la Terre. Tombe-t-elle 60 fois moins, ou 3 600 fois moins ?
- **Étape 3** : 4,9 m divisés par 1,36 mm : 3 602. Le carré de 60,3 vaut 3 640 : l'accord est à 1 % près. La pesanteur faiblit comme le carré de la distance.
- **Ce qu'on admet** : la Terre immobile au centre, et une orbite parfaitement ronde.
- **Étape 4, les lunes de l'épisode 4** : pour Io, Europe, Ganymède et Callisto, le joueur calcule le carré de la période divisé par le cube de la distance. Il trouve quatre fois 41,7 (en jours au carré par million de kilomètres au cube). Après le carré caché, un cube caché.
- **Défi** : une station tourne à 400 km d'altitude. La pesanteur y vaut encore 8,69 $\text{m/s}^2$. Sa vitesse : 7,67 km/s. Un tour : 92,5 minutes.
- **Trouvaille** : gravitation ; la même loi pour la pomme, la Lune et les lunes de Jupiter.
- **Porte** : vers la gravitation universelle, les ellipses de l'épisode M4, et le calcul différentiel.

## 8. Ce que la ligne laisse derrière ses portes

- **Le calcul différentiel** : préparé par les quatre gestes, non franchi.
- **L'oscillateur expliqué** : avec $F = m\,a$ et $F = k\,x$, on sait pourquoi la période contient $\sqrt{m/k}$. L'écrire demande le calcul différentiel.
- **Les ellipses** et les deux premières lois de Kepler.
- **La relativité** : l'épisode G4 en donne le premier énoncé, celui de Galilée. L'enquête sur l'éther de `LIGNE-ONDES.md` en part.
- **Les frottements**, renvoyés à la ligne de la chaleur.

## 9. Le rattachement au projet

### 9.1 Seize jonctions

| Jonction | Ce qui relie |
|---|---|
| G1 – V2 | une distance divisée par une durée : la vitesse, la célérité |
| G2 – O3a | redresser un graphique ; un carré caché |
| G2 – O6b | la chute par le temps, après la chute par l'énergie |
| G2 – M4 | le carré |
| G2 – V2 | la différence de différences et la règle des voisins |
| G2 – `ATELIER-ET-IDEE.md` | l'aire sous une courbe : Oresme, puis le diagramme de Watt |
| G3 – O1 | le ressort, instrument qui mesure une force |
| G3 – O3a, O3b | l'inertie : pourquoi la masse ralentit l'oscillation |
| G4 – éther | le nageur, et ce que l'on ne peut pas savoir à bord |
| G5 – M4 | la parabole trouve son emploi |
| G5 – M1 | les composantes 3 et 4 d'une vitesse de 5 |
| G6 – O4 | le cercle et son ombre : la cause, après la description |
| G6 – O6b | le clou de Galilée et la règle des deux cinquièmes |
| G6 – O6a | Huygens, et l'horloge qui retarde à Cayenne |
| G7 – O6a | $2\pi\sqrt{R/g}$ : la formule du pendule |
| G8 – O4, L5 | les lunes de Jupiter, et la lunette qui les montre |

### 9.2 Les idées qui traversent

- **Le même objet, déguisé** : la formule du pendule et celle du satellite ; le carré caché, puis le cube caché.
- **Ce que l'expérience tranche** : la pierre du mât (G4), la Lune (G8).
- **L'atelier et l'idée** : la règle d'Oxford et le dessin d'Oresme attendent près de trois siècles une expérience ; le loch des marins mesure une vitesse avant qu'aucun savant ne définisse le mot.
- **Changer d'échelle** : la même loi, de la pomme à la Lune.

### 9.3 La frise

Les accroches vont de 1330 à 1882. La ligne est dense entre 1632 et 1687. Elle croise l'épisode 4 (1610), l'épisode 6a (1672) et les deux horloges de Huygens (1665).

### 9.4 Les six systèmes d'enseignement

Relevé très partiel, fait le 20 novembre 2026.

| Système | Ce qui a été relevé |
|---|---|
| France (terminale, spécialité) | les lois de Kepler ; le mouvement circulaire dans le repère de Frenet ; l'accélération déterminée sur une chronophotographie. En première : la variation du vecteur vitesse |
| France (seconde), Angleterre, Allemagne, États-Unis, Japon, Chine | non relevé |

Une pastille pour les six systèmes : la loi de la chute a une préhistoire anglaise et une préhistoire française, à Oxford et à Paris, au XIVe siècle.

## 10. Ce qui reste à vérifier avant toute intégration

Vérifié sur une source le 20 novembre 2026 : le loch, son attribution, l'écart de 47 pieds 3 pouces et le sablier de 28 secondes ; le plan incliné de Galilée, la rainure, le parchemin, la bille de bronze, la centaine de mesures, l'horloge à eau, 1604 et 1638 ; le plan à clochettes du musée ; les savants de Merton College vers 1330 et le dessin d'Oresme ; Atwood en 1784, la poulie sur quatre roues, le pendule ; Galilée en 1632 et Gassendi à Marseille en octobre 1640 ; Huygens en 1659 et 1673, la courbure, les joues du pendule ; la pierre et la montagne de Newton, publiées en 1728 ; le récit de 1666 et le calcul de 1687 ; Marey en 1882 ; le repère de Frenet et les lois de Kepler en terminale, d'après un manuel et deux cours, non d'après le texte officiel.

Non vérifié, à ne pas intégrer en l'état :

- la date du loch, que les sources placent à la fin du XVe ou au début du XVIe siècle ; l'usage du compas et de l'estime à cette époque ;
- la durée du sablier : 28 secondes selon deux sources, 30 selon une troisième ; seule la première s'accorde avec un écart de 14,4 m ;
- la façon dont Galilée mesurait l'eau écoulée ; la date du dessin d'Oresme (vers 1350 ou vers 1361) ;
- le récit de Viviani sur la tour de Pise ;
- le fait que ni les savants d'Oxford ni Oresme n'appliquent leur règle à la chute ; le nombre de clochettes du plan incliné du musée ;
- si Galilée a fait lui-même l'expérience du navire : une lettre de 1624 l'affirmerait ;
- les lieux donnés en accroche (Padoue, La Haye, Paris pour Oresme) ;
- la parabole chez Galilée, déjà signalée à vérifier dans `CARTE.md` ; les jets d'eau chez Torricelli, non trouvés ;
- le texte exact de Tartaglia sur l'angle de la plus grande portée ;
- la troisième loi de Kepler et sa date ; les distances et périodes des lunes de Jupiter, prises de mémoire ;
- les données de la Lune et l'altitude de la station, prises de mémoire ; l'origine de l'écart de 1 % dans le calcul de la Lune ;
- la place du repère de Frenet en classes préparatoires ;
- la date à laquelle Newton rédige le texte de la montagne ;
- le polygone de Newton, comme ancêtre du calcul par petits pas ;
- la règle des deux cinquièmes, reprise de `EPISODES-6-7.md` ;
- ce que la recherche en didactique dit de la vitesse instantanée ;
- les programmes de la seconde française et des cinq autres systèmes ;
- toutes les pastilles de la section 11 ; toutes les images, et leurs licences.

## 11. Les mots de la ligne

Chacun demande sa pastille, vérifiée dans un dictionnaire de référence. Aucune ne l'est à ce jour.

vitesse, nœud, loch, estime, accélération, force, masse, inertie, trajectoire, parabole, portée, tangente, courbure, orbite, satellite, gravitation.

Deux pistes à vérifier : « satellite », qui aurait désigné un garde du corps avant de désigner une lune ; « inertie », qui dit la paresse.

## 12. Décisions à prendre avec Jérôme

1. Le nom de la ligne : « la chute », « le lancer », ou autre chose ?
2. La forme donnée aux coordonnées curvilignes (section 6) : trois mots et une formule, est-ce assez, ou trop peu ?
3. Une rubrique « le geste d'analyse » dans la matrice ?
4. La porte finale avec Giac : la franchir dans cette ligne, ou la garder pour une ligne de mathématiques ?
5. Des manipulations réelles avec la vidéo du téléphone ?
6. Un épisode de plus, pour expliquer l'oscillateur avec $F = m\,a$ ?
7. Par quel épisode commencer le scénario détaillé ? Recommandation : G2, qui porte trois des quatre gestes, puis G5.

## 13. Sources lues le 20 novembre 2026

- Le loch : https://en.wikipedia.org/wiki/Chip_log ; NOAA, https://oceanexplorer.noaa.gov/explorations/13monterrey/media/sandclocks.html ; https://patriotspoint.org/news-and-events/?p=1230 ; MIT, https://engineering.mit.edu/ask-an-engineer/why-is-speed-at-sea-measured-in-knots
- Galilée : https://en.wikipedia.com/wiki/Two_New_Sciences ; https://iris.uniroma3.it/retrieve/2964f211-6914-4ab8-a2df-bcef04c77ab7/MetroArchaeo_Galileo_12_09.pdf ; Museo Galileo, https://catalogue.museogalileo.it/multimedia/InclinedPlaneBis.html ; https://informahealthcare.com/doi/ref/10.1080/00033797700200281- Oxford et Oresme : Encyclopædia Britannica, https://www.britannica.com/science/analysis-mathematics/Models-of-motion-in-medieval-Europe et https://www.britannica.com/topic/Merton-theorem ; https://en.wikipedia.org/wiki/Mean_speed_theorem ; https://mathcs.clarku.edu/~ma120/calcorigins.html
- Atwood : https://physics.kenyon.edu/EarlyApparatus/Mechanics/Atwoods_Machine/Atwoods_Machine.html ; https://en.wikipedia.org/wiki/Atwood_machine ; https://arxiv.org/pdf/1204.2984 ; Caltech, https://digital.archives.caltech.edu/islandora/object/image%3A9195
- Gassendi : https://link.springer.com/chapter/10.1007/978-1-4020-2455-9_8 ; https://arxiv.org/pdf/1008.4239 ; *Dictionary of Scientific Biography*, https://daedalus.umkc.edu/sandbox/lhl/dsb/page.288.php
- Huygens : https://mathshistory.st-andrews.ac.uk/DSB/Huygens.pdf ; https://www.wikiwand.com/en/articles/Horologium_Oscillatorium ; https://dbnl.org/tekst/_zev001199601_01/_zev001199601_01_0020.php ; https://www.historyofinformation.com/detail.php?id=2634
- Newton : https://en.wikipedia.org/wiki/Newton%27s_cannonball ; https://www.dioi.org/kn/newtonmoontest.htm ; https://galileoandeinstein.phys.virginia.edu/lectures/newton.html
- Marey : Encyclopædia Universalis, https://www.universalis.fr/encyclopedie/etienne-jules-marey/ ; https://en.wikipedia.org/wiki/Chronophotographic_gun ; Linda Hall Library, https://lindahall.org/etienne-jules-marey
- France : manuel Sirius de terminale, Nathan, 2020, https://sirius.nathan.fr/9782091729251/assets/chap-13-synthese-des-activites-dys-4/preview ; https://perso.ens-lyon.fr/raphael.rullan/pperso/fichiers/LP15_Kepler_compressed.pdf ; https://www.lyceedadultes.fr/sitepedagogique/documents/PC/PCTermSpe/florian_poisson/Chapitre_10_Cinematique.pdf