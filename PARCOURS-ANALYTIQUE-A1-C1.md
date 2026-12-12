# Du ressort à Hamilton — scénarios des stations d'entrée, A1 à A5 et C1

Ce document prolonge `PARCOURS-ANALYTIQUE.md` et les trois documents de scénarios (D0 à D2, D3 et D4, E1 à E3). Rédigé le 23 novembre 2026.
État : **proposition, à relire par Jérôme**. La forme d'une station, validée le 22 novembre 2026, est appliquée sans être rediscutée. Aucun code.

Les nombres ont été calculés avec python3 le 23 novembre 2026 (`calculs-parcours-analytique/nombres_a.py`). Les réponses de Giac ont été obtenues le même jour avec le Giac du jeu et recopiées telles quelles.

---

## 0. Les six stations

Ce sont les premières que rencontre le joueur. Elles réécrivent en équations ce que les épisodes du jeu ont fait trouver par la mesure. Le ressort et la masse sont ceux du jeu : 4 N/m et 100 g.

| Station | Titre sur la carte | L'outil qui naît | Ce que le joueur emporte |
|---|---|---|---|
| A1 | Le film image par image | la dérivée, l'équation différentielle | $m\,\ddot x = -k\,x$ |
| A2 | Le mouvement deviné | la solution, les conditions de départ | $x = A\cos(\omega_0 t + \varphi)$, $\omega_0 = \sqrt{k/m}$ |
| A3 | Une équation dans les jauges | dériver une énergie | l'équation est contenue dans l'énergie |
| A4 | Un seul nombre pour la bille | choisir sa coordonnée, les petits angles | $l\,\ddot\theta + g\sin\theta = 0$ |
| A5 | Trois costumes | les grandeurs sans dimension | $u'' + u = 0$ |
| C1 | Deux horloges, relues | les modes | deux équations mêlées, puis démêlées |

Pour ces six stations, le présent document remplace la section 5 de `PARCOURS-ANALYTIQUE.md`.

**Ce qui est admis dans toute l'île, et dit dès A1.** La loi du mouvement : la masse multipliée par le changement de vitesse en une seconde est égale à la force. Les épisodes du jeu ne l'ont pas établie.

## 1. A1 — Le film image par image (1768)

**Résumé sur la carte.** « 1768. Un mathématicien décrit comment suivre un mouvement pas à pas, sans en connaître la formule. Filme une masse au bout d'un ressort, et cherche la règle qui donne l'image suivante. »

1. **Accroche.** En 1768, Euler décrit la première méthode numérique pour une équation différentielle : avancer par petits pas. Geste d'accroche : le joueur fait défiler image par image le film de la masse.

2. **Montage.** La masse lâchée à 5 cm. Un film à vingt images par seconde, une règle graduée sur chaque image. Ce qu'on néglige : les frottements.

3. **Carnet.**
   - De l'épisode 1 : le ressort tire en proportion de l'allongement ; à 5 cm, 0,20 N.
   - De l'épisode 3b : un aller-retour dure 0,99 s.
   - Du cours de mathématiques : une vitesse moyenne est une distance divisée par une durée.

4. **Pari.** « Tu connais deux images qui se suivent. Peux-tu calculer la suivante sans regarder le film ? »

5. **Mesure.** Le joueur relève les positions, puis les vitesses entre deux images.

   | Image | 0 | 1 | 2 | 3 |
   |---|---|---|---|---|
   | Position lue sur le film (cm) | 5,00 | 4,75 | 4,03 | 2,91 |
   | Vitesse jusqu'à l'image suivante (cm/s) | −5,0 | −14,4 | −22,4 | |

   Corrigé le 23 novembre 2026, en codant le prototype : la première version de ce tableau donnait au film les nombres de la règle (4,750 ; 4,025 ; 2,897). Le film montre la vraie masse, lue au centième de centimètre ; la règle ne fait que s'en approcher.

6. **La page.**
   - **Scène 1, la vitesse.** Geste à la main : $(4{,}75 - 5{,}00)/0{,}05 = -5{,}0$ cm/s. Une vitesse est une différence divisée par une durée.
   - **Scène 2, le changement de vitesse.** Entre les deux premiers intervalles, la vitesse change de −9,4 cm/s en un vingtième de seconde, soit −188 cm/s². Le joueur compare avec la loi du mouvement : à 4,75 cm, le ressort tire 0,19 N, et $0{,}1\ \text{kg} \times 1{,}88\ \text{m/s}^2 = 0{,}188$ N. Les deux nombres s'accordent à 1 % près.
   - **Scène 3, la règle.** En écrivant la loi du mouvement avec trois images qui se suivent, séparées par la durée $h$ :
     $$x_{n+1} = 2x_n - x_{n-1} - \frac{k}{m}\,h^2\,x_n .$$
     Ici $x_{n+1} = 1{,}9\,x_n - x_{n-1}$. Le joueur calcule l'image 2 : $1{,}9 \times 4{,}75 - 5{,}00 = 4{,}025$ cm, pour 4,03 cm sur le film. La règle est ensuite branchée sur le film : sur tout l'aller-retour, le témoin reste à moins de 0,7 mm de la masse.
   - **Scène 4, quand le pas rétrécit.** Sur une fonction que le joueur connaît, le carré. Geste à la main : $(t+h)^2 - t^2 = 2\,t\,h + h^2$. Giac : `normal(((t+h)^2-t^2)/h)` rend `h+2*t`, et `limit(((t+h)^2-t^2)/h,h=0)` rend `2*t`. Quand $h$ devient très petit, la différence divisée par la durée devient une grandeur attachée à un instant.

7. **Épreuve.** Le joueur change le pas et compare la période donnée par la règle à celle du chronomètre, 0,993 s.

   | Pas | 0,025 s | 0,05 s | 0,1 s | 0,2 s | 0,3 s | 0,35 s |
   |---|---|---|---|---|---|---|
   | Période de la règle | 0,992 s | 0,989 s | 0,976 s | 0,918 s | 0,755 s | la règle s'emballe |

   Au pas de 0,35 s, les images valent 5 ; −7,3 ; 16 ; −39 ; 98 cm. La règle cesse de fonctionner au-delà de 0,316 s.

8. **Trouvaille.** Quand le pas rétrécit, la vitesse entre deux images devient la *dérivée* de la position, et le changement de vitesse sa *dérivée seconde*. La règle devient une *équation différentielle* : $m\,\ddot x = -k\,x$. Son inconnue est un mouvement entier.

9. **Carte souvenir.** Les quatre premières images du film.
   - **« Vrai ou légende ? » Un calcul pas à pas n'est qu'une approximation grossière.** *Légende.* À vingt images par seconde, la règle se trompe de 0,4 % sur la période. C'est ainsi que le jeu calcule tous ses mouvements.

10. **Porte.** « La règle donne les images une à une. Existe-t-il une formule qui les donne toutes d'un coup ? »

**Valeurs.** Positions : **lues** sur le film. Vitesses, changements de vitesse, images suivantes : **calculés** par le joueur. 100 g, 4 N/m, vingt images par seconde : **admis**.

**Ce qu'on admet.** La loi du mouvement. Pour l'image 1, la règle a besoin d'un départ : $0{,}95 \times x_0$ pour une masse lâchée sans vitesse.

**Points fragiles.** C'est la première rencontre avec la dérivée pour un élève de seconde. Tout le parcours en dépend, et c'est la station à essayer en premier. La notation $\ddot x$ arrive à la trouvaille seulement.

**Prototype.** Cette station est codée depuis le 23 novembre 2026, sur la branche `analytique-a1` du dépôt du jeu (voir son `LISEZ-MOI.md`). Elle s'ouvre par la liste des épisodes, rubrique « À l'essai », ou par l'adresse `#a1`. Écarts avec ce scénario : le film s'arrête à l'image 20 ; les trois gestes à la main se font dans un petit tableur intégré, demandé par Jérôme après son essai du 23 novembre 2026. La vitesse s'écrit dans la case C2 (`=(B3−B2)÷0,05`), le changement de vitesse dans D2, la règle dans E4 (`=1,9×E3−E2`), et chaque formule se recopie vers le bas. Une formule fausse n'est pas refusée : la colonne de la règle se branche sur le film, et le témoin montre ce qu'elle donne. La règle sans le ressort (`=2×E3−E2`) quitte la masse dès l'image 2.

**Le graphique du prototype (23 novembre 2026, idée de Jérôme).** Un graphique accompagne le tableur. Scène 1 : les positions du film en fonction du temps, et le segment qui relie l'image de la ligne choisie à la suivante ; sa pente est la vitesse, écrite seulement quand la case C est remplie. Scène 2 : les vitesses, placées au milieu de leurs deux images, et le segment entre deux vitesses voisines. Scène 3 : le film et, par-dessus, la colonne E ; la règle sans le ressort y dessine une droite qui quitte la courbe du film. Épreuve : la masse toutes les 0,05 s et les images de la règle au pas choisi, qui arrivent au rythme de l'essai ; au pas de 0,35 s, six points sur sept sortent du cadre.

## 2. A2 — Le mouvement deviné (Berlin, 1743)

**Résumé sur la carte.** « Berlin, 1743. Pour résoudre une équation dont l'inconnue est un mouvement, il faut parfois deviner. Rapproche le ressort de l'ombre d'un disque qui tourne, et trouve la formule que la règle de A1 ne donnait pas. »

1. **Accroche.** En 1743, Euler publie une méthode pour toute une famille d'équations différentielles : essayer une fonction bien choisie, et ramener l'équation à de l'algèbre. Il la connaissait dès 1739, par sa correspondance avec Jean Bernoulli. Geste d'accroche : le joueur superpose le film du ressort et l'ombre du disque de l'épisode 4.

2. **Montage.** Le ressort, et le disque de l'épisode 4 qui fait un tour en 0,99 s. Une flèche tourne avec le disque ; son ombre suit la masse.

3. **Carnet.**
   - De A1 : $m\,\ddot x = -k\,x$, et la règle.
   - De l'épisode 4 : l'ombre d'un mouvement circulaire suit le ressort.
   - De l'épisode 3b : la période dépend de $m$ et de $k$.

4. **Pari.** « La masse est à 3 cm, et on lui donne en plus un élan de 20 cm/s vers l'extérieur. Jusqu'où ira-t-elle : 3 cm, 4,4 cm ou 6,2 cm ? »

5. **Mesure.** 4,4 cm.

6. **La page.**
   - **Scène 1, la flèche qui tourne.** La position est l'ombre d'une flèche de longueur $A$ qui tourne à la cadence $\omega$ : $x = A\cos(\omega t + \varphi)$. Geste à la main : la vitesse est l'ombre d'une flèche en avance d'un quart de tour, de longueur $A\,\omega$ ; le changement de vitesse, d'une flèche en avance d'un demi-tour, de longueur $A\,\omega^2$. Donc $\ddot x = -\omega^2 x$. Giac confirme par la limite de A1 : `limit((cos(w*(t+h))-cos(w*t))/h,h=0)` rend `-sin(t*w)*w`, et `limit((cos(w*(t+h))-2*cos(w*t)+cos(w*(t-h)))/h^2,h=0)` rend `-w^2*cos(t*w)`.
   - **Scène 2, la cadence.** En comparant avec A1 : $\omega^2 = k/m$. Giac : `solve(-m*w^2+k=0,w)` rend `list[-sqrt(k*m)/m,sqrt(k*m)/m]`, et `mksa(sqrt(4_(N/m)/0.1_kg))` rend `6.32455532034_(s^-1.0)`.
   - **Scène 3, le départ.** Deux nombres restent libres, $A$ et $\varphi$. Ils se règlent sur la position et la vitesse de départ. Geste à la main, par le carré de la diagonale appliqué à la flèche : $A = \sqrt{x_0^2 + (v_0/\omega)^2}$, soit 4,36 cm. Giac résout directement : `desolve([y''+40*y=0,y(0)=3,y'(0)=20],y)` rend `3*cos(2*sqrt(10)*x)+sqrt(10)*sin(2*sqrt(10)*x)`, et le joueur y retrouve $\sqrt{3^2 + 10} = 4{,}36$.
   - **Scène 4, toutes les solutions.** `desolve(diff(y(t),t,2)+w^2*y(t)=0,y(t))` rend `c_0*cos(w*t)-c_1*sin(w*t)`.

7. **Épreuve.** Le joueur compare la formule aux images de A1.

   | Image | 1 | 2 | 3 | 10 |
   |---|---|---|---|---|
   | Règle de A1 (cm) | 4,750 | 4,025 | 2,897 | −4,997 |
   | Formule (cm) | 4,752 | 4,033 | 2,914 | −4,999 |

   Puis il prévoit l'amplitude d'une masse lancée de sa position de repos à 30 cm/s : 4,74 cm.

8. **Trouvaille.** Une formule donne toutes les images. Le rythme ne dépend que de $k$ et de $m$ ; l'amplitude et le décalage dépendent du départ. Noms : *solution*, *pulsation propre*, *amplitude*, *phase*, *conditions initiales*.

9. **Carte souvenir.** La flèche, son ombre, et la masse.
   - **« Vrai ou légende ? » Le sinus et le cosinus ont toujours été des fonctions que l'on dérive.** *Légende*, selon l'historien Katz : c'est en cherchant les solutions de ces équations qu'Euler aurait été conduit à les traiter ainsi.

10. **Porte.** « Le film et la formule disent où est la masse. Les jauges de l'épisode 5 disaient autre chose : une somme qui ne bouge pas. Cette somme connaît-elle aussi le mouvement ? »

**Valeurs.** 4,4 cm : **lue**. 4,36 cm, 4,74 cm, 6,32 rad/s : **calculés**. Le reste : **admis**.

**Ce qu'on admet.** Qu'il n'existe pas d'autres solutions que celles-là.

**Points fragiles.** La station repose sur l'épisode 4. Sans lui, la flèche qui tourne n'a pas de sens. La variable de Giac s'appelle `x` dans ses réponses alors qu'elle désigne le temps : il faudra le dire, ou l'afficher autrement.

**Prototype.** Cette station est codée depuis le 23 novembre 2026, sur la branche `analytique-a2-b3` du dépôt du jeu (voir son `LISEZ-MOI.md`). Elle s'ouvre par la liste des épisodes, rubrique « À l'essai », ou par l'adresse `#a2`. Elle suit la démarche de `PARCOURS-ANALYTIQUE-FIL-NUMERIQUE.md` : le tableur d'abord. Écarts avec ce scénario :

- **la mesure donne 4,32 cm, et non 4,4 cm.** À vingt images par seconde, le film montre la masse au plus loin à l'image 3. Le vrai sommet, 4,36 cm, tombe entre deux images. La station s'en sert : le film et la règle le manquent (la colonne de la règle monte à 4,30 cm), la formule le donne ;
- la scène 1 est la règle de A1 dans le tableur ; les flèches et la cadence viennent ensuite (scènes 2 et 3), puis la formule (scène 4) ;
- la formule est écrite dans le tableur sous la forme que rend Giac, `3×cos(6,325×A2)+racine(10)×sin(6,325×A2)`. Giac écrit `x` pour le temps : la consigne le dit. La forme $A\cos(\omega_0 t + \varphi)$ n'arrive qu'à la trouvaille ;
- sur une seconde, la colonne de la règle s'écarte du film de 1,1 mm au plus ; la colonne de la formule, de moins d'un demi-millimètre ;
- l'épreuve est faite de deux prévisions vérifiées sur le montage : la masse lancée à 30 cm/s depuis le repos (4,74 cm), puis une masse de 400 g (1,99 s ; le tableur, refait avec le coefficient 1,975, donne 1,985 s) ;
- l'accroche réutilise le banc de l'épisode 4, et dit que l'on remonte vingt-cinq ans avant A1.

## 3. A3 — Une équation dans les jauges (Leyde, 1722)

**Résumé sur la carte.** « Leyde, 1722. Les deux jauges de l'énergie gardent toujours le même total. Dérive ce total, et vois ce qu'il savait depuis le début. »

1. **Accroche.** Rappel de l'épisode 5 : les boules de laiton de 's Gravesande dans l'argile. Geste d'accroche : la masse oscille, les deux jauges se vident et se remplissent, leur total ne bouge pas.

2. **Montage.** Le ressort et les deux jauges. Pour un lâcher à 5 cm, le total vaut 5,0 mJ ; au milieu, la masse va à 31,6 cm/s.

3. **Carnet.**
   - De l'épisode 5 : $\tfrac12 m\,v^2 + \tfrac12 k\,x^2$ ne change pas.
   - De A1 : la dérivée, par la limite.
   - De A2 : la solution.

4. **Pari.** « Le total ne change pas. Sa dérivée vaut donc zéro. Cette seule phrase suffit-elle à retrouver l'équation de A1 ? »

5. **Mesure.** Le joueur relève les jauges en trois endroits : à 5 cm (0 et 5,0 mJ), au milieu (5,0 et 0), à −5 cm (0 et 5,0).

6. **La page.**
   - **Scène 1, dériver un carré.** Geste à la main, comme en A1 : $(u + du)^2 - u^2 = 2\,u\,du + du^2$. La dérivée de $u^2$ est $2\,u\,\dot u$. Giac : `diff(u(t)^2,t)` rend `2*diff(u(t),t)*u(t)`.
   - **Scène 2, dériver le total.** $m\,v\,\dot v + k\,x\,v = 0$. Giac met en facteur : `diff(x(t),t)*(m*diff(x(t),t,2)+k*x(t))`. La masse n'est pas toujours arrêtée, donc $m\,\ddot x + k\,x = 0$.
   - **Scène 3, lire.** $m\,v\,\dot v = -k\,x\,v$ : à chaque instant, ce qu'une jauge gagne, l'autre le perd.

7. **Épreuve.** Les deux masses de V1. Leur énergie totale ne change pas non plus. Le joueur dérive et obtient une seule équation, pour deux mouvements inconnus. La phrase « le total ne change pas » ne suffit plus.

8. **Trouvaille.** Pour un montage qu'un seul nombre décrit, l'équation du mouvement est contenue dans l'énergie. Pour deux nombres, il faudra autre chose. Noms : *énergie cinétique*, *énergie potentielle*, *puissance* (le rythme auquel une jauge se remplit).

9. **Carte souvenir.** Les deux jauges.
   - **« Vrai ou légende ? » Si l'énergie se conserve, on connaît le mouvement.** *Vrai pour un nombre, faux pour deux.*

10. **Porte.** « Une bille au bout d'un fil a deux coordonnées. Lui faut-il deux équations ? »

**Valeurs.** Jauges : **lues**. 5,0 mJ, 31,6 cm/s : **calculés**.

**Points fragiles.** Station courte, presque sans manipulation nouvelle. Elle peut se fondre dans A2 ou dans A4. Je la garde à part parce qu'elle porte l'idée que D1 reprendra : une seule fonction contient le mouvement.

## 4. A4 — Un seul nombre pour la bille

**Résumé sur la carte.** « Une bille au bout d'un fil. Elle a deux coordonnées, mais le fil les tient ensemble. Trouve le nombre qui suffit, écris son équation, et découvre pourquoi le pendule ne bat pas toujours au même rythme. »

1. **Accroche.** Rappel de l'épisode 2 : le lustre de Pise, et son contre-exemple, une période plus longue d'environ 7 % pour un lâcher à 60°. Geste d'accroche : deux pendules côte à côte, l'un lâché à 5°, l'autre à 90°. Ils se décalent.

2. **Montage.** Une bille de 100 g, un fil de 1 m, un rapporteur, un chronomètre. Ce qu'on néglige : les frottements, la masse du fil.

3. **Carnet.**
   - De l'épisode 6a : $T = 2\pi\sqrt{l/g}$, soit 2,006 s.
   - De l'épisode 6b : l'énergie de hauteur, $m\,g\,h$.
   - De A3 : dériver l'énergie.
   - De A2 : la dérivée d'un cosinus.

4. **Pari.** « Lâché à 90°, le pendule met-il autant de temps qu'à 5° pour un aller-retour ? »

5. **Mesure.**

   | Angle de lâcher | 5° | 20° | 45° | 90° |
   |---|---|---|---|---|
   | Un aller-retour | 2,007 s | 2,021 s | 2,086 s | 2,368 s |

6. **La page.**
   - **Scène 1, un seul nombre.** La bille est en $x = l\sin\theta$, $y = -l\cos\theta$. L'angle seul dit où elle est. Sa vitesse vaut $l\,\dot\theta$, sa hauteur au-dessus du point bas $l\,(1 - \cos\theta)$.
   - **Scène 2, l'équation.** Geste à la main : écrire l'énergie, $\tfrac12 m\,l^2\dot\theta^2 + m\,g\,l\,(1 - \cos\theta)$, et la dériver comme en A3. Giac : `diff(th(t),t)*l*(diff(th(t),t,2)*l+g*sin(th(t)))*m`. Donc $l\,\ddot\theta + g\sin\theta = 0$.
   - **Scène 3, les petits angles.** Le joueur compare l'angle et son sinus : 0,0873 et 0,0872 à 5° ; 0,349 et 0,342 à 20° ; 1,571 et 1 à 90°. Giac : `taylor(sin(x),x=0,5)` rend `x-1/6*x^3+1/120*x^5+x^6*order_size(x)`. Aux petits angles, l'équation devient $l\,\ddot\theta + g\,\theta = 0$ : celle du ressort, avec $\sqrt{g/l}$ à la place de $\sqrt{k/m}$.
   - **Scène 4, le fond d'un creux.** Giac : `taylor(m*g*l*(1-cos(x)),x=0,3)` rend `g*l*m/2*x^2+x^4*order_size(x)`. Près du point bas, l'énergie de position ressemble à celle d'un ressort. Même chose pour la liaison chimique de l'épisode 7 : `taylor(D*(1-exp(-a*x))^2,x=0,3)` rend `D*a^2*x^2-D*a^3*x^3+x^4*order_size(x)`.

7. **Épreuve.** Aux grands angles, aucune formule simple. Le joueur adapte la règle de A1 : $\theta_{n+1} = 2\theta_n - \theta_{n-1} - \dfrac{g}{l}\,h^2\sin\theta_n$. Deux témoins partent de 90° : celui de la règle reste sur la bille ; celui de la formule des petits angles a pris 1,8 s d'avance après cinq allers-retours.

8. **Trouvaille.** Un montage tenu par un fil se décrit par moins de nombres qu'il n'a de coordonnées. Le pendule n'est un ressort qu'aux petits angles, et c'est vrai du fond de n'importe quel creux. La tension du fil n'est apparue nulle part. Noms : *petites oscillations*, *linéariser*.

9. **Carte souvenir.** Les deux pendules décalés.
   - **« Vrai ou légende ? » Un pendule bat toujours au même rythme.** *Légende.* À 90°, l'aller-retour dure 18 % de plus.

10. **Porte.** « Le ressort et le pendule ont la même équation. Y a-t-il d'autres montages dans ce cas ? »

**Valeurs.** Durées : **lues**. 2,006 s, sinus et angles : **calculés**.

**Ce qu'on admet.** Le développement du sinus, donné par Giac sans démonstration.

**Points fragiles.** La scène 4 ouvre trois sujets à la fois. Elle peut devenir un supplément. L'accroche ne prête rien à Galilée qui n'ait été vérifié pour l'épisode 2.

## 5. A5 — Trois costumes (1827, 1853, 1859)

**Résumé sur la carte.** « Un condensateur, une bobine, un fil. Ni masse ni ressort. Ferme le circuit, regarde l'écran, et cherche pourquoi il fait la même chose qu'un pendule. »

1. **Accroche.** En 1827, Savary remarque qu'une décharge électrique peut osciller. En 1853, Kelvin en fait la théorie. En 1859, Feddersen montre par l'expérience qu'une étincelle de décharge est faite d'oscillations qui s'éteignent. Geste d'accroche : le joueur ferme l'interrupteur ; la trace de l'oscilloscope se met à osciller.

2. **Montage.** Un condensateur de 10 µF chargé sous 5 V, une bobine de 0,1 H, un oscilloscope. À côté, le ressort et le pendule. Ce qu'on néglige : la résistance des fils.

3. **Carnet.**
   - De A2 et A4 : les équations du ressort et du pendule.
   - De A3 : les deux énergies.
   - De la zone électricité : la charge, le courant qui est son débit, la tension aux bornes d'un condensateur.

4. **Pari.** « Le circuit oscille. À quel rythme : des secondes, des millièmes de seconde, ou des milliardièmes ? »

5. **Mesure.** Un aller-retour en 6,28 ms, soit 159 par seconde.

6. **La page.**
   - **Scène 1, l'équation du circuit.** Donnée par le jeu : $L\,\ddot q + \dfrac{q}{C} = 0$.
   - **Scène 2, le dictionnaire.** Le joueur le remplit.

     | | Ressort | Pendule | Circuit |
     |---|---|---|---|
     | Équation | $m\,\ddot x + k\,x = 0$ | $l\,\ddot\theta + g\,\theta = 0$ | $L\,\ddot q + q/C = 0$ |
     | Ce qui résiste au changement | $m$ | $l$ | $L$ |
     | Ce qui rappelle | $k$ | $g$ | $1/C$ |
     | Cadence | $\sqrt{k/m}$ | $\sqrt{g/l}$ | $1/\sqrt{LC}$ |
     | Énergie du mouvement | $\tfrac12 m\,\dot x^2$ | $\tfrac12 m\,l^2\dot\theta^2$ | $\tfrac12 L\,\dot q^2$ |
     | Énergie de position | $\tfrac12 k\,x^2$ | $\tfrac12 m\,g\,l\,\theta^2$ | $q^2/(2C)$ |

   - **Scène 3, vérifier.** Giac : `mksa(1/sqrt(0.1_H*10e-6_F))` rend `1000.0_(s^-1.0)`, et `mksa(2*pi*sqrt(0.1_H*10e-6_F))` rend `0.00628318530718_s`. Les deux énergies : `convert((50e-6_C)^2/(2*10e-6_F),_J)` rend `0.000125_J`, et `convert(1/2*0.1_H*(0.05_A)^2,_J)` rend `0.000125_J`. L'énergie passe du condensateur à la bobine et revient, comme entre les deux jauges.
   - **Scène 4, sans unités.** Geste à la main, sur le ressort : compter le temps en unités de $1/\omega_0$ et l'écart en unités de l'écart de départ. L'équation devient $u'' + u = 0$. Le joueur refait le geste pour le pendule et pour le circuit, et obtient la même.

7. **Épreuve.** Les trois traces (0,99 s ; 2,01 s ; 6,28 ms) sont tracées avec le temps compté en unités de $1/\omega_0$. Elles se superposent : une seule courbe.

8. **Trouvaille.** Trois montages, une équation. Les nombres qui les distinguent disparaissent quand on choisit bien ses unités. Noms : *oscillateur harmonique*, *grandeur sans dimension*, *analogie*.

9. **Carte souvenir.** Les trois traces superposées.
   - **« Vrai ou légende ? » L'analogie entre un ressort et un circuit n'est qu'une image.** *Légende.* C'est la même équation, avec les mêmes solutions, et les énergies se correspondent terme à terme.

10. **Porte.** « Un oscillateur seul n'a plus de secret. Et deux, reliés l'un à l'autre ? »

**Valeurs.** 6,28 ms : **lue** sur l'oscilloscope. Cadences, énergies : **calculées**. 10 µF, 0,1 H, 5 V : **admis**.

**Ce qu'on admet.** L'équation du circuit, et la loi de la bobine dont elle vient.

**Points fragiles.** Le courant ne peut pas s'appeler `i` dans Giac ; la station écrit $\dot q$. Un élève qui n'a pas traversé la zone électricité n'a pas de quoi comprendre la scène 1. Sur la route courte, A5 sert surtout à D1, où la recette est essayée sur un circuit.

## 6. C1 — Deux horloges, relues (La Haye, 1665 ; Saint-Pétersbourg, vers 1733)

**Résumé sur la carte.** « Deux masses, un petit ressort entre elles. Chaque équation contient l'autre masse. Démêle-les, et retrouve par le calcul les deux façons de battre ensemble que tu avais trouvées au chronomètre. »

1. **Accroche.** Rappel de V1 : les deux horloges de Huygens. Vers 1733, Daniel Bernoulli trouve que des corps reliés ont des mouvements simples, où tous gardent le même rythme, et que tout petit mouvement est un mélange de ceux-là. Geste d'accroche : le joueur lâche une masse ; le mouvement passe à l'autre.

2. **Montage.** Celui de V1 : deux masses de 100 g, deux ressorts de 4 N/m, un petit ressort de 0,5 N/m.

3. **Carnet.**
   - De V1 : le mouvement passe d'une masse à l'autre en 4,2 s ; deux lâchers où rien ne s'échange, avec dix allers-retours en 9,93 s et en 8,89 s.
   - De A1 et A2 : l'équation d'un ressort et sa solution.

4. **Pari.** « Chaque masse a son équation, et chacune contient la position de l'autre. Peut-on les démêler ? »

5. **Mesure.** Reprise de V1, relue au chronomètre.

6. **La page.**
   - **Scène 1, les deux équations.** Le joueur les compose avec les flèches de V1 :
     $$m\,\ddot x_1 = -k\,x_1 - c\,(x_1 - x_2), \qquad m\,\ddot x_2 = -k\,x_2 - c\,(x_2 - x_1) .$$
   - **Scène 2, additionner et soustraire.** Geste à la main. La somme : $m\,(\ddot x_1 + \ddot x_2) + k\,(x_1 + x_2) = 0$. La différence : $m\,(\ddot x_1 - \ddot x_2) + (k + 2c)\,(x_1 - x_2) = 0$. Giac fait les additions mais ne regroupe pas : `a1*m+m*a2+k*x1+k*x2` et `a1*m-m*a2+2*c*x1-2*c*x2+x1*k-x2*k`. Regrouper est le geste du joueur.
   - **Scène 3, deux ressorts cachés.** La somme $s$ et la différence $d$ obéissent chacune à l'équation de A1. Leurs cadences : 6,32 et 7,07 rad/s, soit 0,993 s et 0,889 s par aller-retour. Ce sont les deux durées du chronomètre de V1.
   - **Scène 4, le tableau de nombres.** Le joueur range les raideurs dans un tableau et demande à Giac : `eigenvals([[k+c,-c],[-c,k+c]])` rend `k,k+2*c`, et `egv([[k+c,-c],[-c,k+c]])` rend `[[-1,1],[-1,-1]]`. Les deux nombres sont les deux raideurs cachées ; les deux colonnes disent comment les masses bougent ensemble.
   - **Scène 5, le mélange.** Lâcher une seule masse à 2 cm, c'est lancer $s$ et $d$ ensemble. Les deux cadences se décalent peu à peu : le mouvement passe d'une masse à l'autre en 4,2 s.

7. **Épreuve.** Avec un petit ressort de 1 N/m, le joueur prévoit avant de mesurer : 7,75 rad/s, un aller-retour en 0,811 s, un passage en 2,2 s.

8. **Trouvaille.** Deux oscillateurs reliés n'ont pas chacun leur rythme. L'ensemble a deux rythmes, qui apparaissent quand on choisit les bons nombres pour le décrire. Noms : *mode propre*, *coordonnées normales*, *valeur propre*, *vecteur propre*, *battements*.

9. **Carte souvenir.** Les deux modes, dessinés côte à côte.
   - **« Vrai ou légende ? » Deux oscillateurs reliés gardent chacun leur rythme.** *Légende.*
   - Bonus : entre 1762 et 1765, Lagrange écrit un mémoire sur les petites oscillations de tout un système. L'équation qui donne les rythmes prendra le nom d'« équation séculaire », venu des lentes inégalités des planètes.

10. **Porte.** « Deux masses reliées par un ressort : deux équations, démêlées à la main. Et si c'est un fil qui relie les masses ? »

**Valeurs.** Durées : **lues** dans V1. Cadences, périodes, passages : **calculés**.

**Ce qu'on admet.** Le sens des deux commandes de Giac. La scène 4 montre le tableau de nombres sans expliquer comment Giac trouve ses réponses.

**Points fragiles.** La scène 4 introduit beaucoup de mots pour un calcul que la scène 2 a déjà fait à la main. Elle prépare D2, où additionner et soustraire ne suffira plus. Sur la route courte, elle peut rester un supplément.

## 7. Ce que l'application devra savoir faire, en plus

- **Le film** : un mouvement vu image par image, avec une règle graduée.
- **La flèche qui tourne** et son ombre, liées au ressort.
- **L'oscilloscope** du circuit.
- **Le tracé en temps réduit** : plusieurs traces sur un même graphique sans unités.
- Deux contrôles à écrire comme tests : au pas de 0,05 s, la règle donne une période de 0,989 s ; au pas de 0,35 s, elle s'emballe.

## 8. Où en est la route courte

Les quatorze stations de la route courte sont scénarisées : A1 à A5, C1, D0 à D4, E1 à E3. Restent décrites sans scénario les stations du grand tour : B1 à B3, C2 à C4, D5, E4.

Aucune station n'a été jouée. L'ordre dans lequel je les essaierais avec un élève : A1, puis A2 et A3, avant d'aller plus loin.

## 9. Vérifié, non vérifié

**Déjà vérifié dans le projet ou dans ce parcours** : Euler, 1768 (`MATHS-FIL-CHANGEMENT.md`) ; Euler, 1743 et 1739, la thèse de Katz ; 's Gravesande, Leyde, 1722 (épisode 5) ; la mesure à 60° de l'épisode 2 ; Savary, Kelvin, Feddersen ; Huygens en 1665 (V1) ; Daniel Bernoulli vers 1733 ; Lagrange, 1762 à 1765.

**Non vérifié, à ne pas intégrer en l'état :**

- le lieu où Euler écrit en 1768. Le scénario ne donne que l'année ;
- les lieux de Savary, Kelvin et Feddersen. Le scénario ne donne que les années ;
- les pastilles étymologiques : *dérivée*, *différentielle*, *pulsation*, *amplitude*, *phase*, *cinétique*, *potentielle*, *harmonique*, *mode*, *propre*. Aucune n'est écrite ;
- les images des cartes souvenirs.

## 10. Sources

Aucune source nouvelle. Voir `PARCOURS-ANALYTIQUE.md` (section 12), `PARCOURS-ANALYTIQUE-D0-D2.md` (section 8), `MATHS-FIL-CHANGEMENT.md` (section 10) et les documents des épisodes 2, 4, 5 et 6.
