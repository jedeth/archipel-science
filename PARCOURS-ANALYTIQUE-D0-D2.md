# Du ressort à Hamilton — la forme d'une station, et les scénarios de D0 à D2

Ce document prolonge `PARCOURS-ANALYTIQUE.md`. Rédigé le 22 novembre 2026.
État : la forme d'une station et les sept décisions de la section 6 ont été **validées par Jérôme le 22 novembre 2026**. Le détail des scénarios reste à relire. Ce document ne contient aucun code et n'en autorise aucun.

Les nombres ont été calculés avec python3 le 22 novembre 2026 (`calculs-parcours-analytique/nombres_d.py`). Les réponses de Giac ont été obtenues le même jour avec le Giac du jeu et recopiées telles quelles.

---

## 0. Ce que ce document décide

Jérôme a demandé de passer à la conception. J'ai commencé par le cœur du parcours, les trois stations qui portent son premier objectif : montrer ce que la mécanique analytique rapporte.

| Station | Titre sur la carte | Ce que le joueur en retire |
|---|---|---|
| D0 | Deux poids sur un fil | une force de liaison est une inconnue de trop ; deux nombres suffisent à dire où est le montage |
| D1 | Le livre sans figures | une recette redonne toutes les équations connues, sans tension et même sans force |
| D2 | Les deux danses | la recette donne les équations du double pendule ; elles se résolvent aux petits angles, pas aux grands |

Dans `PARCOURS-ANALYTIQUE.md`, ces stations portaient des noms de travail (« Le problème qui fâche », « La recette », « Le problème qui fâche, résolu »). Pour D0 à D2, le présent document remplace sa section 5.

Sept décisions sont prises ici, toutes révisables. Elles sont rassemblées en section 6.

## 1. La forme d'une station

### 1.1 Trois zones

- **La consigne**, en haut, comme dans le jeu actuel.
- **Le montage** : la simulation, que l'on touche et que l'on chronomètre.
- **La page** : les lignes de calcul. Elles sont numérotées et restent visibles jusqu'à la fin de la station. Chaque ligne porte son origine : *écrite par toi*, *rendue par Giac*, *admise*.

Sur un téléphone, le montage est au-dessus de la page et l'on passe de l'un à l'autre d'un geste. Sur un écran large, ils sont côte à côte. C'est le mode à deux volets déjà proposé pour les activités.

### 1.2 Écrire sans clavier

Taper une formule sur un téléphone est pénible. Le joueur compose donc avec des **étiquettes** : il pose $\tfrac12 m v^2$, choisit un signe, pose $\tfrac12 k x^2$. Les étiquettes proposées contiennent toujours les erreurs plausibles.

**Le tableur (ajout du 23 novembre 2026).** Jérôme a essayé le prototype de A1 : les calculs numériques étaient à faire à côté, sur une calculatrice. Il a demandé un petit tableur intégré. C'est fait dans A1 : le joueur écrit une formule dans une case avec un clavier intégré, cite une case en la touchant, et recopie vers le bas. Le témoin peut suivre une colonne calculée par le joueur.

Le partage des outils devient donc : le **tableur** pour les calculs sur des nombres et les règles de proche en proche ; **Giac** pour les calculs sur des lettres ; les **étiquettes** pour composer une fonction, à partir de D1. Ce dernier point reste à essayer.

**Le graphique (ajout du 23 novembre 2026).** Jérôme a proposé d'associer au tableur une représentation graphique des points obtenus par le calcul des petits pas. C'est fait dans A1. Le graphique se nourrit du tableur : le temps en abscisse, une colonne ou deux en ordonnée. Trois règles pour les stations suivantes :

- le graphique ne calcule pas à la place du joueur. Il montre le segment entre deux points et ses deux ingrédients (« −0,25 cm en 0,05 s ») ; la pente n'est écrite qu'une fois la case remplie ;
- les points calculés par une règle restent des points. On ne les relie que si c'est utile pour suivre leur ordre, et on le dit ;
- le graphique ne remplace pas le témoin. Le témoin montre l'instant présent sur le montage ; le graphique garde toute l'histoire. Les deux sont montrés ensemble dans l'épreuve.

Limite connue : sur un téléphone, graphique, tableur et clavier ne tiennent pas sur un seul écran. Un bouton masque le graphique. Le graphique servira de nouveau en E1, où le portrait d'un mouvement se trace avec la position en abscisse et la vitesse en ordonnée.

### 1.3 Giac sur la paillasse

Quatre boutons, pas davantage dans cette île : **dériver par rapport à…**, **remplacer**, **dériver par rapport au temps**, **simplifier**. La réponse de Giac s'ajoute à la page.

Avant d'appuyer, le joueur annonce ce qu'il attend, parmi trois réponses. C'est le pari du jeu, appliqué à un calcul. Le geste à la main de chaque station est fait de ces annonces.

### 1.4 L'équation pilote le montage

C'est le mécanisme central. Toute équation du mouvement obtenue sur la page peut être **branchée** sur le montage : une silhouette, le *témoin*, suit l'équation pendant que l'objet réel suit la nature. Si l'équation est bonne, les deux restent superposés. Sinon le témoin s'en va, et l'on voit où et comment.

La règle « une mauvaise réponse se voit par sa conséquence » s'applique ainsi au calcul lui-même. Une erreur de signe ne donne pas un message : elle donne une masse qui file hors de l'écran.

**Ce qui est admis, et dit au joueur.** Le témoin n'est pas calculé à partir d'un texte libre. Chaque combinaison d'étiquettes correspond à une équation prévue par le concepteur, que l'application sait faire avancer par petits pas.

### 1.5 Les étapes

La suite du jeu est gardée, avec deux changements.

1. Accroche
2. Montage (ce qu'on néglige ; à la maison)
3. Carnet : ce que le joueur apporte des stations précédentes. Cette étape remplace l'échauffement.
4. Pari
5. Mesure
6. La page, en plusieurs scènes. Elle remplace les flèches et la formule.
7. Épreuve
8. Trouvaille
9. Carte souvenir
10. Porte

Une station dure de vingt à quarante minutes. Le téléphone retient la page et l'étape en cours.

## 2. D0 — Deux poids sur un fil (Saint-Pétersbourg, vers 1733)

**Résumé sur la carte.** « Saint-Pétersbourg, vers 1733. Un poids pend sous un autre. Compte les forces, compte les inconnues, et cherche combien de nombres il faut vraiment pour dire où est le montage. »

1. **Accroche.** Daniel Bernoulli travaille à l'Académie de Saint-Pétersbourg de 1725 à 1733. Il y étudie les oscillations de corps reliés par un fil souple et celles d'une chaîne qui pend, et publie ses résultats dans les mémoires de l'Académie. Il est le premier à étudier le pendule double. Geste d'accroche : le joueur écarte la bille du bas et lâche ; les deux billes s'emmêlent.

2. **Montage.** Deux billes de 100 g, deux tiges de 1 m sans masse, un point d'attache fixe. Ce qu'on néglige : les frottements, la masse des tiges. À la maison : deux écrous sur une ficelle, l'un au milieu, l'autre au bout.

3. **Carnet.**
   - De A4 : pour une bille au bout d'un fil, quel nombre unique dit où elle est ?
   - De A1 : pour écrire le mouvement d'une masse au bout d'un ressort, quelle force fallait-il connaître, et la connaissait-on d'avance ?
   - De l'épisode 1 : le ressort tire d'autant plus fort qu'il est allongé. Sa force se lit sur la position.

4. **Pari.** Sur le pendule simple d'abord. « La bille pèse 0,98 N. On la lâche à 45°. Pendant qu'elle se balance, le fil tire-t-il toujours 0,98 N, toujours moins, ou tantôt moins et tantôt plus ? »

5. **Mesure.** Un capteur sur le fil. Il indique 0,69 N aux extrémités et 1,56 N au passage en bas. Le joueur recommence à 20°, puis à 70° : les valeurs changent. La force du fil ne se lit pas sur la position seule ; elle dépend du mouvement, qui est ce qu'on cherche.

6. **La page.**
   - **Scène 1, l'inventaire du pendule simple.** Le joueur pose les flèches sur la bille (poids, fil), puis lit les deux équations de Newton, données par le jeu :
     $$m\,\ddot x = -T\,\frac{x}{l}, \qquad m\,\ddot y = -T\,\frac{y}{l} - m\,g .$$
     Trois inconnues ($x$, $y$, $T$), trois équations avec la longueur du fil. Une seule inconnue nous intéresse.
   - **Scène 2, se débarrasser du fil.** Geste à la main : multiplier la première équation par $y$, la seconde par $x$, soustraire. La tension disparaît : $x\,\ddot y - y\,\ddot x + g\,x = 0$. Le joueur annonce ce que Giac rendra en remplaçant $x$ par $l\sin\theta$ et $y$ par $-l\cos\theta$. Giac : `l^2*diff(A(t),t,2)+g*l*sin(A(t))`. C'est l'équation de A4.
   - **Scène 3, l'inventaire du double pendule.** Le joueur pose les flèches sur les deux billes : la bille du haut en reçoit trois. Le jeu écrit les quatre équations :
     $$m\,\ddot x_1 = -T_1\frac{x_1}{l} + T_2\frac{x_2 - x_1}{l}, \qquad m\,\ddot y_1 = -T_1\frac{y_1}{l} + T_2\frac{y_2 - y_1}{l} - m\,g,$$
     $$m\,\ddot x_2 = -T_2\frac{x_2 - x_1}{l}, \qquad m\,\ddot y_2 = -T_2\frac{y_2 - y_1}{l} - m\,g .$$
     Le joueur compte : six inconnues, six équations en ajoutant les deux longueurs. Le compte est juste, et il y a deux tensions à éliminer.
   - **Scène 4, ce qui est libre.** Le joueur essaie de déplacer les billes. La première ne quitte pas son cercle ; la seconde tourne autour de la première. Deux curseurs, les deux angles, atteignent toutes les positions.

7. **Épreuve.** Une série de montages. Pour chacun : combien de coordonnées, combien de liaisons, combien de nombres libres ?

   | Montage | Coordonnées | Liaisons | Nombres libres |
   |---|---|---|---|
   | une perle sur un fil de fer | 2 | 1 | 1 |
   | un palet sur une table | 2 | 0 | 2 |
   | un pendule simple | 2 | 1 | 1 |
   | deux palets reliés par une tige | 4 | 1 | 3 |
   | le double pendule | 4 | 2 | 2 |

8. **Trouvaille.** Une force qui maintient une liaison n'est pas connue d'avance : c'est une inconnue de plus. Le nombre de coordonnées moins le nombre de liaisons donne ce qu'il faut vraiment suivre. Noms : *force de liaison*, *degré de liberté*, *coordonnées généralisées* (ici, les deux angles).

9. **Carte souvenir.** Le mémoire de Daniel Bernoulli sur les corps reliés par un fil.
   - **« Vrai ou légende ? » Le double pendule est une invention récente, faite pour montrer le chaos.** *Légende.* Daniel Bernoulli l'étudie le premier, dans un mémoire publié vers 1733.
   - Bonus : dix ans plus tard, en 1743, d'Alembert donne dans son *Traité de dynamique* un principe général pour le mouvement de corps liés entre eux.

10. **Porte.** « Deux nombres suffisent à dire où est le montage. Existe-t-il une façon d'écrire le mouvement qui ne parle que d'eux ? »

**Valeurs.**

| Valeur | Origine |
|---|---|
| 100 g, 1 m, $g = 9{,}81$ m/s² | **admises** |
| poids, 0,98 N | **calculé** ($m\,g$) |
| tension, 0,69 N et 1,56 N | **lues** au capteur ; le capteur est simulé, et le jeu le dit |

**Ce qu'on admet.** Les tiges sont rigides et sans masse. Les équations de Newton du double pendule sont écrites par le jeu. Le joueur ne les établit pas.

**Points fragiles.** La scène 2 demande une vraie manipulation d'équations ; c'est le geste à la main le plus long des trois stations. La station ne résout rien, elle installe un manque : il faut que D1 suive de près. L'élimination des tensions du double pendule est possible, et le texte ne doit pas laisser croire le contraire.

## 3. D1 — Le livre sans figures (Paris, 1788)

**Résumé sur la carte.** « Paris, 1788. Un livre de mécanique paraît sans une seule figure. Son auteur soutient qu'une fonction et une recette suffisent. Mets la recette à l'épreuve sur tout ce que tu sais déjà. »

1. **Accroche.** Lagrange a écrit son livre à Berlin ; il paraît à Paris en 1788. L'avertissement prévient qu'on n'y trouvera aucune figure. Geste d'accroche : le joueur feuillette, page après page, sans rencontrer un dessin.

2. **Montage.** Trois paillasses, déjà connues, chacune avec sa période mesurée dans une station précédente.

   | Paillasse | Objets | Période |
   |---|---|---|
   | le ressort | 100 g, 4 N/m | 0,993 s |
   | le pendule | fil de 1 m | 2,006 s |
   | le circuit | bobine de 0,1 H, condensateur de 10 µF | 6,28 ms |

3. **Carnet.**
   - De A3 : les deux énergies du ressort, et l'équation qu'on tire de leur somme.
   - De A4 : les deux énergies du pendule, écrites avec l'angle.
   - De A5 : le dictionnaire entre le ressort et le circuit.
   - De D0 : la tension du fil est une inconnue de trop.

4. **La recette, admise.** Le jeu la donne comme venant du livre : « On ne te demande pas d'y croire. On te demande de l'essayer. »
   - Choisis les nombres qui disent où est le montage.
   - Écris l'énergie du mouvement, $T$, et l'énergie de position, $V$.
   - Forme $L = T - V$.
   - Pour chaque nombre $q$ : dérive $L$ par rapport à la vitesse $\dot q$, dérive le résultat par rapport au temps, retranche la dérivée de $L$ par rapport à $q$. Le tout vaut zéro.

5. **Pari.** « La recette retranche l'énergie de position. Si on l'ajoutait, que ferait la masse du ressort : la même chose, des allers-retours plus rapides, ou un départ sans retour ? »

6. **La page.**
   - **Scène 1, le ressort.** Le joueur compose $L = \tfrac12 m v^2 - \tfrac12 k x^2$. Il annonce la dérivée par rapport à $v$ (parmi $m\,v$, $\tfrac12 m\,v$, $m\,v^2$) ; Giac : `1/2*m*2*v`. Il annonce la dérivée par rapport à $x$ ; Giac : `-1/2*k*2*x`. Puis la dérivée par rapport au temps. Giac rend l'équation : `k*X(t)+m*diff(X(t),t,2)`. Branchée sur le montage, elle garde le témoin sur la masse. Dix allers-retours : 9,93 s.
   - **Scène 2, les erreurs parlent.**
     - Le signe du pari. Avec $T + V$, Giac rend `-k*X(t)+m*diff(X(t),t,2)`. Le témoin, lâché à 5 cm, est à 12,7 cm après 0,25 s et à 59 cm après 0,5 s. Giac donne son mouvement : `5/2*exp(2*sqrt(10)*x)+5/2*exp(-2*sqrt(10)*x)`.
     - L'oubli de la dérivée par rapport au temps. Il resterait $m\,v + k\,x = 0$. Avec les unités, Giac refuse : `0.1_kg*1_(m/s)+4_(N/m)*0.05_m` rend `GIAC_ERROR: Incompatible units`. On n'ajoute pas un élan à une force.
   - **Scène 3, le pendule sans le fil.** $L = \tfrac12 m\,l^2\dot\theta^2 + m\,g\,l\cos\theta$. Giac : `g*l*m*sin(A(t))+l^2*m*diff(A(t),t,2)`. C'est l'équation que D0 obtenait en éliminant la tension ; ici la tension n'a jamais été écrite. Avec le mauvais signe, Giac rend `-g*l*m*sin(A(t))+l^2*m*diff(A(t),t,2)` : le témoin, lâché à 10°, s'éloigne du bas et passe par le haut au bout de 1,22 s.
   - **Scène 4, le circuit.** Ni masse ni force. Avec le dictionnaire de A5, $L = \tfrac12 L_b\,\dot q^2 - \dfrac{q^2}{2C}$. Giac : `(b*c0*diff(Q(t),t,2)+Q(t))/c0`, et `mksa(2*pi*sqrt(0.1_H*10e-6_F))` rend `0.00628318530718_s`. L'oscilloscope de la paillasse indique 6,28 ms.

7. **Épreuve.** Les deux masses de V1, avec leur petit ressort de raideur $c$. Le joueur compose $L$ avec $x_1$ et $x_2$ ; Giac rend les deux équations :
   - `c*X1(t)-c*X2(t)+k*X1(t)+m*diff(X1(t),t,2)`
   - `-c*X1(t)+c*X2(t)+k*X2(t)+m*diff(X2(t),t,2)`

   Puis il réécrit $L$ avec la somme $s$ et la différence $d$. Giac : `-1/2*c*d^2-1/4*d^2*k-1/4*k*s^2+1/4*m*vd^2+1/4*m*vs^2`. Aucun terme ne mélange $s$ et $d$ : deux oscillateurs indépendants, lisibles sur la fonction avant tout calcul.

8. **Trouvaille.** Une fonction et une recette redonnent tout ce qui était connu, y compris là où il n'y a pas de force à dessiner. Un joueur attentif remarque que le $V$ du pendule n'est pas celui de A4 : ils diffèrent d'une constante, et la recette ne la voit pas. Noms : *lagrangien*, *équations de Lagrange*.

9. **Carte souvenir.** La page de titre de 1788.
   - **« Vrai ou légende ? » Lagrange était français.** *Les deux.* Il naît à Turin le 25 janvier 1736 et il est baptisé Giuseppe Lodovico Lagrangia. Il signe très tôt à la française. Il travaille vingt ans à Berlin, de 1766 à 1787, puis à Paris jusqu'à sa mort en 1813.
   - Bonus : à dix-neuf ans, il est professeur de mathématiques à l'école d'artillerie de Turin.

10. **Porte.** « La recette redonne ce que tu savais. Peut-elle donner ce que tu ne savais pas écrire ? »

**Valeurs.**

| Valeur | Origine |
|---|---|
| 100 g, 4 N/m, 1 m, 0,1 H, 10 µF | **admises** |
| périodes des trois paillasses | **lues** dans les stations précédentes, reprises du carnet |
| positions du témoin (12,7 cm ; 59 cm ; 1,22 s) | **calculées** par l'application, d'après l'équation branchée |

**Ce qu'on admet.** La recette elle-même, et le signe moins : la station D3 en donnera la raison. La dérivée par rapport à une vitesse se fait en traitant la vitesse comme une lettre à part.

**Points fragiles.** Dans Giac, les lettres `Li`, `cap` et `i` sont prises ; le circuit s'écrit avec `b` et `c0`, et l'écran doit afficher $L_b$ et $C$. La commande `latex` de Giac écrit bien les polynômes, mais mal les dérivées par rapport au temps : l'application devra les afficher elle-même. Quatre scènes font une station longue ; la scène 4 peut devenir une station à part.

## 4. D2 — Les deux danses (Saint-Pétersbourg, vers 1733, puis aujourd'hui)

**Résumé sur la carte.** « Deux billes, deux tiges, deux angles. Écris une seule fonction, laisse faire la recette, et trouve les deux façons qu'a ce montage de se balancer sans se déformer. Puis lâche-le de haut. »

1. **Accroche.** Retour au mémoire de Daniel Bernoulli. Pour les petits mouvements, il trouve deux balancements simples, l'un lent où les deux poids vont du même côté, l'autre plus rapide où ils s'opposent, et il reconnaît que tout petit mouvement est un mélange des deux. Geste d'accroche : un lâcher quelconque, aux petits angles ; le mouvement semble sans règle.

2. **Montage.** Celui de D0. Deux curseurs pour les angles de départ, un chronomètre, la trace de la bille du bas. Ce qu'on néglige : les frottements, la masse des tiges.

3. **Carnet.**
   - De D0 : deux angles suffisent.
   - De D1 : la recette.
   - De C1 : deux masses couplées ont deux mouvements d'un seul rythme.
   - De A4 : aux petits angles, le sinus vaut l'angle.
   - De A1 : quand on ne sait pas résoudre, on avance par petits pas.

4. **Pari.** « On écarte les deux tiges de 5°, bien alignées, et on lâche. Restent-elles alignées pendant le mouvement ? »

5. **Mesure.** Non. Après 0,5 s, la tige du haut est à 0,8° et celle du bas à 3,2°. L'écart entre les deux angles atteint 3,5°.

6. **La page.**
   - **Scène 1, l'énergie du mouvement.** La bille du haut va à la vitesse $l\,\dot\theta_1$. La vitesse de la bille du bas est la somme de deux flèches, de longueurs $l\,\dot\theta_1$ et $l\,\dot\theta_2$, qui font entre elles l'angle $\theta_1 - \theta_2$. Geste à la main : le carré de la somme de deux flèches, par la règle du triangle quelconque. Giac confirme : `trigsimplify((l*w1*cos(a1)+l*w2*cos(a2))^2+(l*w1*sin(a1)+l*w2*sin(a2))^2)` rend `l^2*w1^2+l^2*w2^2+2*l^2*w1*w2*cos(a1-a2)`. D'où $T$ : `l^2*m*w1^2+l^2*m*w1*w2*cos(a1-a2)+1/2*l^2*m*w2^2`.
   - **Scène 2, l'énergie de position.** Le joueur lit les hauteurs sur le dessin : $-l\cos\theta_1$ pour la première bille, $-l\cos\theta_1 - l\cos\theta_2$ pour la seconde. D'où $V = -m\,g\,l\,(2\cos\theta_1 + \cos\theta_2)$.
   - **Scène 3, la recette.** Giac rend les deux équations :
     - `2*g*l*m*sin(A1(t))+l^2*m*cos(A1(t)-(A2(t)))*diff(A2(t),t,2)+2*l^2*m*diff(A1(t),t,2)+l^2*m*(diff(A2(t),t))^2*sin(A1(t)-(A2(t)))`
     - `g*l*m*sin(A2(t))+l^2*m*cos(A1(t)-(A2(t)))*diff(A1(t),t,2)-l^2*m*(diff(A1(t),t))^2*sin(A1(t)-(A2(t)))+l^2*m*diff(A2(t),t,2)`

     Le joueur ne les établit pas à la main. Il les lit : il y cherche une tension, et n'en trouve pas. Branchées sur le montage, elles gardent le témoin sur les billes pour n'importe quel lâcher.
   - **Scène 4, les petits angles.** Geste à la main : remplacer chaque sinus par l'angle, chaque cosinus par 1, et négliger le carré d'une petite vitesse multiplié par un petit angle. Il reste
     $$2\ddot\theta_1 + \ddot\theta_2 + 2\frac{g}{l}\theta_1 = 0, \qquad \ddot\theta_1 + \ddot\theta_2 + \frac{g}{l}\theta_2 = 0 .$$
     Comme en C1, le joueur cherche les mouvements d'un seul rythme. Giac : `solve(det([[2*(g/l-s),-s],[-s,g/l-s]])=0,s)` rend $(2 \pm \sqrt2)\,g/l$ pour le carré de la pulsation, et le rapport des deux angles vaut `sqrt(2)` pour l'une, `-sqrt(2)` pour l'autre.

7. **Épreuve.** Deux temps.
   - **Les deux danses.** Le joueur règle les curseurs sur 2° et 2,83°, lâche, chronomètre dix allers-retours : 26,21 s. La formule donne 2,621 s par aller-retour. Puis 2° et −2,83° : 10,88 s, pour 1,086 s prévues. Aucune des deux danses ne se déforme. À 5° et −7,07°, le chronomètre indique 11,01 s : la formule des petits angles s'écarte déjà de 1,4 %.
   - **De haut.** Les deux tiges à 120°. Deux témoins, l'un lâché à 120°, l'autre à 120,1°. Ils se séparent : 1° d'écart après 3,6 s, 30° après 6,8 s. Avec un écart de départ dix fois plus petit, il faut 6,6 s et 7,7 s.

8. **Trouvaille.** La recette a donné en quelques lignes des équations que les forces rendaient pénibles à écrire. Aux petits angles, elles ont deux modes, comme les masses de C1. Aux grands angles, personne n'en connaît la solution par une formule : on avance par petits pas, et une différence infime au départ grandit jusqu'à tout changer. Noms : *sensibilité aux conditions initiales*, *chaos*.

9. **Carte souvenir.** Les deux danses, dessinées côte à côte.
   - **« Vrai ou légende ? » Quand on a les équations, on peut prévoir le mouvement aussi loin qu'on veut.** *Légende*, pour ce montage lâché de haut : un dixième de degré d'écart au départ devient 30° en moins de sept secondes.
   - Bonus : Euler résout le pendule à plusieurs corps en 1740, dans sa correspondance avec Daniel Bernoulli.

10. **Porte.** « La recette marche. D'où sort-elle, et pourquoi ce signe moins ? »

**Valeurs.**

| Valeur | Origine |
|---|---|
| 100 g, 1 m, $g = 9{,}81$ m/s² | **admises** |
| durées de dix allers-retours (26,21 s ; 10,88 s ; 11,01 s) | **lues** au chronomètre |
| périodes prévues (2,621 s ; 1,086 s) | **calculées** par la formule de la scène 4 |
| instants de séparation (3,6 s ; 6,8 s ; 6,6 s ; 7,7 s) | **calculés** par l'application, par petits pas |

**Ce qu'on admet.** Le calcul par petits pas est fiable. Le jeu en donne un indice : l'énergie affichée ne bouge pas. Dans mon calcul, l'écart reste sous $10^{-13}$ J, et un pas deux fois plus petit redonne les mêmes instants. Avec un pas plus grossier dans l'application, les instants de séparation changeront ; le phénomène, non.

**Points fragiles.** Les deux équations de la scène 3 sont longues, sur un téléphone surtout. Il faudra les afficher en deux lignes chacune, avec les termes de couplage mis en couleur. La scène 4 néglige des termes sans le démontrer ; c'est dit au joueur. Le chaos est une trouvaille spectaculaire qui peut voler la vedette à l'objectif de la station : le texte de la trouvaille commence par la recette.

## 5. Ce que l'application devra savoir faire

Rien n'est codé. Ceci est la liste de ce que ces trois stations demandent de neuf.

- **La page** : lignes numérotées, origine de chaque ligne, sauvegarde sur le téléphone.
- **Les étiquettes** : composer une expression à partir de morceaux proposés.
- **Les quatre boutons de Giac**, avec l'annonce avant la réponse.
- **Le témoin** : une silhouette qui suit une équation choisie dans une liste prévue par le concepteur.
- **L'affichage des formules** : KaTeX existe déjà. Giac fournit l'écriture des expressions simples ; les dérivées par rapport au temps sont à écrire par l'application.
- **Le capteur de tension** du pendule simple, calculé à partir du mouvement.
- **Le double pendule** : un calcul par petits pas, avec trois contrôles à écrire comme tests. L'énergie ne dérive pas ; à 2° et ±2,83°, dix allers-retours durent 26,21 s et 10,88 s ; les deux tiges alignées à 5° ne le restent pas.
- **Le montage en volume** n'est pas nécessaire. Le dessin à plat suffit pour un mouvement qui se fait dans un plan.

## 6. Décisions prises ici, validées le 22 novembre 2026

1. Commencer la conception par D0 à D2.
2. Garder la suite d'étapes du jeu, en remplaçant l'échauffement par le carnet, et les flèches et la formule par la page.
3. Composer les formules avec des étiquettes, sans clavier.
4. Faire annoncer au joueur le résultat avant chaque réponse de Giac.
5. Brancher l'équation sur le montage, avec un témoin. Les équations possibles sont prévues d'avance.
6. Donner la recette comme admise en D1, et la justifier en D3.
7. Prendre le double pendule comme problème qui fâche, avec Daniel Bernoulli pour repère d'histoire, et finir D2 sur le chaos.

## 7. Vérifié, non vérifié

**Vérifié sur une source le 22 novembre 2026** (extraits de recherche) : Daniel Bernoulli à Saint-Pétersbourg de 1725 à 1733 ; son mémoire sur les corps reliés par un fil et la chaîne suspendue ; il est le premier à étudier le pendule double ; les deux mouvements simples et leur mélange ; Euler et le pendule à plusieurs corps en 1740 ; Lagrange (Turin, 25 janvier 1736, le nom de baptême, l'école d'artillerie à dix-neuf ans, Berlin de 1766 à 1787, Paris de 1787 à 1813, le livre écrit à Berlin et paru en 1788) ; d'Alembert 1743.

**À trancher.** La date du mémoire de Bernoulli : les sources donnent 1732 ou 1733. Le scénario écrit « vers 1733 ».

**Non vérifié, à ne pas intégrer en l'état :**

- les pastilles étymologiques. Pour *coordonnée*, deux sources attribuent le mot à Leibniz, l'une en 1692, l'autre en 1694 ; le dictionnaire de l'Académie le date du XVIIIe siècle en français. Rien n'a été cherché pour *liaison*, *degré de liberté*, *lagrangien*, *chaos* ;
- ce que Bernoulli a réellement manipulé, s'il a manipulé. L'accroche de D0 ne lui prête aucun geste ;
- le texte exact de l'avertissement de Lagrange. Le scénario le paraphrase ;
- qui a remarqué le premier le comportement du double pendule aux grands angles ;
- les images des cartes souvenirs. Aucune n'a été cherchée, et aucune licence vérifiée.

## 8. Sources

Lues le 22 novembre 2026, par extraits.

- Daniel Bernoulli et le pendule double : https://galileo-unbound.blog/tag/daniel-bernoulli/ ; https://arxiv.org/pdf/2611.05312 ; https://www.proofwiki.org/wiki/Bernoulli%27s_Hanging_Chain_Problem/Historical_Note ; https://mathshistory.st-andrews.ac.uk/DSB/Bernoulli_Daniel.pdf
- Euler, 1740 : https://rd.springer.com/chapter/10.1007/978-1-4613-9461-7_14
- Lagrange : https://mathshistory.st-andrews.ac.uk/Biographies/Lagrange ; https://mathshistory.st-andrews.ac.uk/DSB/Lagrange.pdf ; https://www.britannica.com/biography/Joseph-Louis-Lagrange-comte-de-lEmpire
- *Coordonnée* : https://encyclopediaofmath.org/wiki/Coordinates ; https://dictionnaire-academie.fr/article/B0C4144
- D'Alembert et l'avertissement de Lagrange : voir `PARCOURS-ANALYTIQUE.md`, section 12.
