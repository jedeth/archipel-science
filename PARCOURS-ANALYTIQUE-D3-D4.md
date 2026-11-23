# Du ressort à Hamilton — scénarios de D3 et D4

Ce document prolonge `PARCOURS-ANALYTIQUE.md` et `PARCOURS-ANALYTIQUE-D0-D2.md`. Rédigé le 22 novembre 2026.
État : **proposition, à relire par Jérôme**. La forme d'une station et les sept décisions de `PARCOURS-ANALYTIQUE-D0-D2.md` ont été validées par Jérôme le 22 novembre 2026 ; elles sont appliquées ici sans être rediscutées. Aucun code.

Les nombres ont été calculés avec python3 le 22 novembre 2026 (`calculs-parcours-analytique/nombres_d34.py`). Les réponses de Giac ont été obtenues le même jour avec le Giac du jeu et recopiées telles quelles.

---

## 0. Les deux stations

| Station | Titre sur la carte | Ce que le joueur en retire |
|---|---|---|
| D3 | Tous les voyages possibles | la recette de D1 dit qu'un certain compte, fait le long du voyage, a une pente nulle ; le signe moins vient de là |
| D4 | La table qu'on tourne | quand un changement ne modifie pas la fonction $L$, une grandeur ne varie jamais |

Dans `PARCOURS-ANALYTIQUE.md`, D4 portait le nom de travail « Ce qui ne bouge pas ». Pour D3 et D4, le présent document remplace sa section 5.

## 1. D3 — Tous les voyages possibles (Paris, 1744)

**Résumé sur la carte.** « Paris, 1744. La lumière semble choisir son chemin. Et une balle qu'on lance ? Dessine des voyages, compte ce que chacun coûte, et cherche ce que le vrai voyage a de particulier. »

1. **Accroche.** Le 15 avril 1744, Maupertuis lit à l'Académie des sciences un mémoire qui part d'un problème d'optique : le rayon qui change de milieu. Deux ans plus tard, il étend son idée au mouvement des corps. Le joueur a déjà rencontré la version optique dans la ligne de la lumière, avec le maître-nageur qui cherche le trajet le plus rapide. Geste d'accroche : sur un graphique où le temps est à l'horizontale et la hauteur à la verticale, le joueur dessine du doigt le voyage d'une balle qui quitte la main et y revient.

2. **Montage.** Une balle de 100 g, lancée vers le haut, qui revient dans la main une seconde plus tard. La vraie balle part à 4,9 m/s et monte à 1,23 m. Le graphique montre un voyage ; une poignée permet de le déformer sans toucher au départ ni à l'arrivée. Un **compteur** parcourt le voyage tranche par tranche et additionne, pour chaque tranche, l'énergie du mouvement moins l'énergie de position, multipliée par la durée de la tranche. Il s'exprime en joules-secondes. Ce qu'on néglige : l'air.

3. **Carnet.**
   - De D1 : la fonction $L$, énergie du mouvement moins énergie de position.
   - De A3 : les deux énergies.
   - De la ligne de la lumière : le trajet le plus rapide n'est pas le plus court.
   - Du fil du changement : une aire se compte par tranches.

4. **Pari.** « Trois voyages d'une seconde : rester dans la main ; monter à 1,23 m comme la vraie balle ; monter à 2 m. Pour lequel le compteur indique-t-il le plus petit nombre ? »

5. **Mesure.** Le joueur essaie des voyages et relève le compteur.

   | Voyage | Compteur (J·s) |
   |---|---|
   | rester dans la main | 0 |
   | parabole de 0,6 m | −0,296 |
   | parabole de 1,0 m | −0,387 |
   | **la vraie balle, 1,23 m** | **−0,401** |
   | parabole de 1,5 m | −0,381 |
   | parabole de 2,0 m | −0,241 |
   | montée et descente à vitesse constante, jusqu'à 1,23 m | −0,301 |
   | la vraie balle, plus une bosse de travers de 0,1 m | −0,391 |
   | la vraie balle, plus une bosse de travers de 0,3 m | −0,312 |

   Aucun voyage essayé ne descend sous −0,401.

6. **La page.**
   - **Scène 1, un voyage compté à la main.** La montée et la descente à vitesse constante, jusqu'à une hauteur $H$. La vitesse vaut $2H/\tau$ tout du long. L'aire sous le dessin est celle d'un triangle, donc la hauteur moyenne vaut $H/2$. Le compte donne
     $$S = \frac{2\,m\,H^2}{\tau} - \frac{m\,g\,H\,\tau}{2} .$$
     C'est une fonction du second degré en $H$. Le joueur cherche son point le plus bas : $H = g\,\tau^2/8$, soit 1,23 m, la hauteur de la vraie balle. Le compteur y vaut −0,301 J·s.
   - **Scène 2, autour du vrai voyage.** Le joueur ajoute au vrai voyage une bosse de hauteur réglable $\varepsilon$ et demande le compte à Giac. Trois bosses de formes différentes :
     - `1/6*T^3*eps^2*m-1/24*T^3*g^2*m`
     - `(-T^4*g^2*m+24*eps^2*m*pi^2)/(24*T)`
     - `1/10*T^5*eps^2*m-1/24*T^3*g^2*m`

     Le joueur lit les trois réponses. Chacune est le compte du vrai voyage, `-1/24*T^3*g^2*m`, plus un terme en $\varepsilon^2$, toujours positif. Aucune ne contient $\varepsilon$ tout seul : au vrai voyage, la pente est nulle. Giac donne la valeur : `convert(-0.1_kg*(9.81_(m/s^2))^2*(1_s)^3/24,_(J*s))` rend `-0.40098375_(J*s)`.
   - **Scène 3, le signe.** Le joueur refait le compte en ajoutant les deux énergies. Giac : `1/6*T^3*eps^2*m+1/3*T^3*eps*g*m+1/8*T^3*g^2*m`. Cette fois $\varepsilon$ apparaît seul, et la pente au vrai voyage vaut `1/3*T^3*g*m`. Pour ce compte-là, le vrai voyage est sur une pente. Son creux est ailleurs, pour un voyage qui plonge vers le bas : la balle « qui tombe vers le haut » que le témoin de D1 avait montrée.
   - **Scène 4, pour n'importe quelle bosse.** C'est le calcul que le joueur emporte. Il est montré ligne à ligne, pour la balle. Une bosse $\eta(t)$ est nulle au départ et à l'arrivée. Quand on l'ajoute, multipliée par un petit $\varepsilon$, le compte change de
     $$\varepsilon \int_0^\tau \left(m\,\dot x\,\dot\eta - m\,g\,\eta\right)dt .$$
     Geste à la main : la dérivée du produit $\dot x\,\eta$ vaut $\ddot x\,\eta + \dot x\,\dot\eta$. Additionnée sur tout le voyage, elle ne laisse rien, puisque $\eta$ est nulle aux deux bouts. On peut donc remplacer $\dot x\,\dot\eta$ par $-\ddot x\,\eta$, et le changement devient
     $$-\,\varepsilon \int_0^\tau \left(m\,\ddot x + m\,g\right)\eta\,dt .$$
     Il est nul pour toutes les bosses si $m\,\ddot x = -m\,g$. C'est la loi du mouvement de la balle. Les mêmes lignes, écrites avec une fonction $L$ quelconque, donnent la recette de D1.

7. **Épreuve.** Le ressort du jeu. La masse part de sa position de repos et doit se trouver à 5 cm après une durée que le joueur règle. Il ajoute une bosse au vrai voyage et lit le coefficient de $\varepsilon^2$, que Giac donne en général : `(-T^2*m*w^2+m*pi^2)/(4*T)`.

   | Durée du voyage | Coefficient de $\varepsilon^2$ | Le vrai voyage est |
   |---|---|---|
   | 0,25 s | +0,74 | au fond d'un creux |
   | 0,45 s | +0,10 | au fond d'un creux peu marqué |
   | 0,55 s | −0,10 | sur un col : cette bosse fait baisser le compte |
   | 0,75 s | −0,42 | sur un col |

   Le signe change à 0,497 s, une demi-période. À cette durée exacte, aucun voyage ne mène de la position de repos à 5 cm : la masse repasse toujours par son point de départ. La pente, elle, reste nulle dans les quatre cas.

8. **Trouvaille.** La recette de D1 n'était pas arbitraire. Elle dit que le compte fait le long du voyage a une pente nulle au vrai voyage, quelle que soit la façon de le déformer, et cela n'arrive qu'avec le signe moins. Pour un voyage court, le vrai voyage a le plus petit compte ; pour un voyage long, il peut être sur un col. Noms : *action* (le compte), *principe de moindre action* (son nom d'usage), *action stationnaire* (son nom juste), *calcul des variations*.

9. **Carte souvenir.** Le mémoire du 15 avril 1744.
   - **« Vrai ou légende ? » La nature choisit toujours le voyage qui coûte le moins.** *Légende, deux fois.* Pour un voyage long, le vrai voyage n'a pas le plus petit compte : il est sur un col. Et rien ne choisit : dire que la pente est nulle revient exactement à écrire la loi du mouvement, instant après instant.
   - Bonus : Richard Feynman raconte qu'au lycée, un jour où il s'ennuyait, son professeur de physique, M. Bader, l'a pris à part après le cours pour lui parler de ce principe. Il en a fait plus tard une leçon entière de son cours.
   - Bonus : en juin 1696, Jean Bernoulli met les mathématiciens au défi de trouver la courbe de descente la plus rapide. Cinq solutions paraissent en mai 1697.

10. **Porte.** « La fonction $L$ contient le mouvement. Contient-elle aussi ce qui ne change jamais ? »

**Valeurs.**

| Valeur | Origine |
|---|---|
| 100 g, 1 s, $g = 9{,}81$ m/s² | **admises** |
| hauteur de la vraie balle (1,23 m), vitesse de départ (4,9 m/s) | **calculées** |
| valeurs du compteur | **calculées** par l'application, tranche par tranche |
| coefficients de l'épreuve | **calculés** par la formule de Giac |

**Ce qu'on admet.** Le compteur additionne des tranches assez fines pour que le résultat ne dépende plus de leur nombre. Dans la scène 4 : si une somme est nulle pour toutes les bosses possibles, c'est que la parenthèse est nulle à chaque instant. Le compte de cette station est celui de Hamilton.

**Points fragiles.**
- Les nombres sont négatifs. « Le plus petit » veut dire −0,401 plutôt que −0,241, ce qui prête à confusion. Le compteur gagnerait à être montré comme un niveau dans une jauge, en plus du nombre.
- L'intégrale apparaît ici pour la première fois dans le parcours, sous la forme du compteur.
- La scène 4 est le calcul le plus difficile de la route courte.
- Le joule-seconde est une unité inhabituelle. C'est aussi celle de la constante de Planck : un belvédère possible vers la suite, à ne pas développer ici.

## 2. D4 — La table qu'on tourne (Göttingen, 1918)

**Résumé sur la carte.** « Göttingen, 1918. Tourne la table, avance l'horloge, déplace tout le montage. Si la fonction n'y voit aucune différence, quelque chose ne change jamais. Trouve quoi, avec un palet qui tourne autour d'un ressort. »

1. **Accroche.** Emmy Noether arrive à Göttingen en 1915, invitée par David Hilbert et Felix Klein. Hilbert lui a demandé son aide sur une question de conservation de l'énergie. Son mémoire est présenté par Klein en juillet 1918 et paraît la même année. Geste d'accroche : le joueur fait tourner toute la table sous le palet. Le dessin tourne, le mouvement reste le même.

2. **Montage.** Une table sans frottement. Un palet de 100 g, tenu au centre par le ressort du jeu (4 N/m). Un stroboscope marque la position tous les vingtièmes de seconde. Le palet est lâché à 10 cm du centre, avec une vitesse de côté de 0,20 m/s. Il parcourt une ellipse de 10 cm sur 3,2 cm, en 0,99 s par tour. Ce qu'on néglige : les frottements.

3. **Carnet.**
   - De D1 : la recette.
   - De A4 : bien choisir les nombres qui disent où est le montage.
   - De la ligne de la mesure : le carré de la diagonale, l'aire d'un triangle.
   - De A3 : la somme des deux énergies ne bouge pas.

4. **Pari.** « Le palet tourne autour du centre, tantôt près, tantôt loin. Où va-t-il le plus vite : au plus près, au plus loin, ou partout pareil ? »

5. **Mesure.** Au plus loin, à 10 cm : 0,20 m/s. Au plus près, à 3,2 cm : 0,63 m/s. Le rapport des vitesses est celui des distances, à l'envers. Le joueur trace ensuite les triangles que font le centre et deux marques voisines du stroboscope, et mesure leur aire.

   | Entre | Distance au centre | Aire du triangle |
   |---|---|---|
   | 0 s et 0,05 s | 10,0 cm | 4,92 cm² |
   | 0,15 s et 0,20 s | 6,4 cm | 4,92 cm² |
   | 0,30 s et 0,35 s | 4,4 cm | 4,92 cm² |
   | 0,45 s et 0,50 s | 9,6 cm | 4,92 cm² |

6. **La page.**
   - **Scène 1, deux nombres bien choisis.** La distance au centre, $r$, et l'angle, $\varphi$. La vitesse du palet est faite de deux flèches à angle droit : $\dot r$ le long du ressort, $r\,\dot\varphi$ de côté. Geste à la main, par le carré de la diagonale : $v^2 = \dot r^2 + r^2\dot\varphi^2$. D'où
     $$L = \tfrac12\,m\left(\dot r^2 + r^2\dot\varphi^2\right) - \tfrac12\,k\,r^2 .$$
   - **Scène 2, l'angle.** Le joueur annonce : l'angle $\varphi$ figure-t-il dans $L$ ? Giac : `diff(1/2*m*(vr^2+r^2*vph^2)-1/2*k*r^2,ph)` rend `0`, et la dérivée par rapport à la vitesse de l'angle rend `m*r^2*vph`. La recette dit alors que $m\,r^2\dot\varphi$ ne varie pas. Avec les valeurs du lâcher, Giac rend `0.002_(kg*m^2/s)`. Le joueur relie ce nombre aux triangles : en un temps court, le triangle balayé a pour aire $\tfrac12\,r \times r\,\dot\varphi\,dt$. Giac : `convert(1/2*(0.10_m)*(0.20_(m/s)),_(cm^2/s))` rend `100.0_(cm^2/s)`.
   - **Scène 3, la distance.** La recette pour $r$. Giac : `k*R(t)+m*diff(R(t),t,2)-m*R(t)*(W(t))^2`. Un terme est apparu que personne n'a écrit : $-m\,r\,\dot\varphi^2$. Il s'oppose au ressort, et c'est lui qui empêche le palet de tomber au centre.
   - **Scène 4, l'horloge.** Le temps ne figure pas non plus dans $L$. Le joueur demande à Giac `normal(v*diff(L,v)-(L))` pour le ressort de D1 : `1/2*k*x^2+1/2*m*v^2`. C'est l'énergie. Pour le palet, elle vaut 22,0 mJ du début à la fin.
   - **Scène 5, la place.** Deux palets reliés par un ressort, sans aucun mur. $L$ ne contient que l'écart entre eux. Giac : la somme des dérivées par rapport aux deux positions rend `0`, la somme des dérivées par rapport aux deux vitesses rend `m*v1+m*v2`. Déplacer tout le montage ne change rien, et $m\,v_1 + m\,v_2$ ne varie pas.

7. **Épreuve.** Deux temps.
   - **La ficelle par le trou.** Le ressort est remplacé par une ficelle qui passe par un trou au centre. Le palet tourne en rond à 10 cm, à 0,20 m/s. On tire la ficelle jusqu'à 5 cm. Le joueur prévoit la vitesse avant de regarder : 0,40 m/s. Le palet faisait 0,32 tour par seconde, il en fait 1,27. Son énergie passe de 2,0 à 8,0 mJ. La main qui tire a fourni la différence. L'angle est toujours absent de $L$, mais le temps y figure désormais, par la longueur de la ficelle.
   - **Le tableau.** Le joueur le remplit.

   | Ce qu'on peut changer sans que $L$ le voie | Ce qui ne varie pas |
   |---|---|
   | tourner le montage | $m\,r^2\dot\varphi$, et l'aire balayée par seconde |
   | décaler l'horloge | l'énergie |
   | déplacer le montage | $m\,v_1 + m\,v_2$ |

8. **Trouvaille.** Ce qui se conserve se lit sur la fonction $L$, avant toute résolution : il suffit de chercher ce qu'on peut changer sans qu'elle s'en aperçoive. Noms : *coordonnée cyclique*, *moment cinétique*, *quantité de mouvement*, *théorème de Noether*.

9. **Carte souvenir.** Le mémoire de 1918.
   - **« Vrai ou légende ? » La loi des aires est une loi des planètes.** *Légende.* Kepler la publie en 1609, pour Mars. Newton montre en 1687 qu'elle vaut pour toute force dirigée vers un centre. Ici, c'est un ressort.
   - Bonus : jusqu'en 1919, Emmy Noether ne peut enseigner à Göttingen que sous le nom de Hilbert. Cette année-là, elle devient la première femme autorisée à y enseigner en son nom.

10. **Porte.** « La recette a fait apparaître une grandeur pour chaque nombre : $m\,r^2\dot\varphi$ pour l'angle, $m\,v$ pour la place. Et si l'on suivait ces grandeurs, plutôt que les vitesses ? »

**Valeurs.**

| Valeur | Origine |
|---|---|
| 100 g, 4 N/m, lâcher à 10 cm et 0,20 m/s | **admises** |
| vitesses, positions, aires des triangles | **lues** sur le stroboscope |
| $m\,r^2\dot\varphi$, énergie, aire par seconde | **calculées** |
| vitesse après avoir tiré la ficelle | **calculée** par le joueur, puis **lue** |

**Ce qu'on admet.** Le ressort est idéal : il tire en proportion de la distance au centre, jusqu'au centre lui-même. Le théorème général n'est pas démontré ; la station le fait constater sur trois cas.

**Points fragiles.**
- Les coordonnées polaires sont nouvelles pour un élève de seconde. La scène 1 doit prendre son temps.
- Cinq scènes : c'est la station la plus longue. La scène 5 peut passer dans l'épreuve.
- L'aire du triangle (4,92 cm²) et l'aire par seconde (100 cm²/s, soit 5 cm² par vingtième de seconde) ne coïncident pas tout à fait : le triangle coupe l'arc. Il faut le dire au joueur.
- Le mot « symétrie » n'est pas prononcé avant la trouvaille. À décider : l'y introduire, ou le garder pour plus tard.

## 3. Ce que l'application devra savoir faire, en plus

- **Le graphique des voyages** : dessiner un voyage au doigt, le déformer par une poignée, départ et arrivée fixes.
- **Le compteur** : une somme par tranches le long d'un voyage, avec un affichage en jauge.
- **Le palet sur la table** : un mouvement à deux dimensions, calculé par petits pas, avec un stroboscope et la mesure de l'aire d'un triangle.
- **La ficelle par le trou** : le même montage, avec une longueur imposée par le joueur.
- Trois contrôles à écrire comme tests : le compteur du vrai voyage vaut −0,401 J·s ; les triangles du palet ont tous la même aire ; en tirant la ficelle de 10 à 5 cm, la vitesse double.

## 4. Vérifié, non vérifié

**Vérifié sur une source le 22 novembre 2026** (extraits de recherche) : Maupertuis, le 15 avril 1744 et l'extension de 1746 ; le défi de 1696 et les solutions de 1697 ; Hamilton, 1834 et 1835 ; le récit de Feynman sur M. Bader, au début de sa leçon sur le principe de moindre action ; Noether (l'invitation de 1915, la question de Hilbert, la présentation par Klein en juillet 1918, l'enseignement sous le nom de Hilbert, l'habilitation de 1919) ; Kepler, 1609 ; Newton, 1687, la loi des aires pour toute force centrale.

**À trancher.** Le jour de la présentation du mémoire de Noether : le 16 ou le 26 juillet 1918 selon les sources. Le scénario écrit « en juillet ».

**Non vérifié, à ne pas intégrer en l'état :**

- la façon dont Maupertuis définissait lui-même son « action », différente du compte de cette station ;
- le texte exact de Feynman. Le scénario le résume sans le citer ;
- les pastilles étymologiques : *action*, *stationnaire*, *variation*, *moment*, *cyclique*, *symétrie*. Aucune n'est écrite ;
- la remarque sur la constante de Planck, donnée de mémoire ;
- les images des cartes souvenirs.

## 5. Sources

Lues le 22 novembre 2026, par extraits.

- Feynman et M. Bader : *The Feynman Lectures on Physics*, volume II, leçon 19, https://www.feynmanlectures.caltech.edu
- Noether : https://link.springer.com/article/10.1007/s44007-025-00166-w ; https://arxiv.org/pdf/1902.01989v1 ; https://arxiv.org/pdf/hep-th/9411110 ; https://en.wikipedia.org/wiki/Emmy_Noether
- Kepler et Newton : https://www.britannica.com/science/Keplers-second-law-of-planetary-motion ; https://mathpages.com/home/kmath154/kmath154.htm ; https://people.sc.fsu.edu/~dduke/newton.htm
- Maupertuis, Bernoulli, Hamilton : voir `PARCOURS-ANALYTIQUE.md`, section 12.
- Le maître-nageur : `LIGNE-OPTIQUE.md`.
