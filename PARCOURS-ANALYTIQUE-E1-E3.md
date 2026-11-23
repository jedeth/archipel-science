# Du ressort à Hamilton — scénarios de E1 à E3

Ce document prolonge `PARCOURS-ANALYTIQUE.md`, `PARCOURS-ANALYTIQUE-D0-D2.md` et `PARCOURS-ANALYTIQUE-D3-D4.md`. Rédigé le 23 novembre 2026.
État : **proposition, à relire par Jérôme**. La forme d'une station, validée le 22 novembre 2026, est appliquée sans être rediscutée. Aucun code.

Les nombres ont été calculés avec python3 le 23 novembre 2026 (`calculs-parcours-analytique/nombres_e.py`). Les réponses de Giac ont été obtenues le même jour avec le Giac du jeu et recopiées telles quelles.

---

## 0. Les trois stations

| Station | Titre sur la carte | Ce que le joueur en retire |
|---|---|---|
| E1 | Le portrait d'un mouvement | la position et l'élan, ensemble, disent tout ; un mouvement est une courbe |
| E2 | Deux équations jumelles | une fonction, écrite avec l'élan, donne en chaque point du portrait la flèche à suivre |
| E3 | Le pas qui triche et le pas qui tient | le vrai mouvement garde les aires du portrait ; un calcul qui les garde ne dérive pas |

Dans `PARCOURS-ANALYTIQUE.md`, E1 et E2 portaient les noms de travail « Le portrait » et « La vitesse cède sa place ». Pour E1 à E3, le présent document remplace sa section 5.

Le mot **élan** désigne ici $m\,v$, et plus généralement la grandeur que la recette attache à chaque nombre (station D4). Ses noms savants arrivent aux trouvailles.

## 1. E1 — Le portrait d'un mouvement (Paris, 1881)

**Résumé sur la carte.** « Paris, 1881. Un jeune ingénieur des Mines propose de regarder une équation du mouvement comme un dessin. Porte la position à l'horizontale et l'élan à la verticale, et lis sur une seule image tout ce que peut faire un ressort, puis un pendule. »

1. **Accroche.** En 1881, Henri Poincaré publie la première partie d'un mémoire sur les courbes définies par une équation différentielle. Il y fonde une façon géométrique d'étudier ces équations : au lieu de chercher une formule, regarder la forme de toutes les solutions à la fois. Geste d'accroche : le joueur lâche la masse du ressort ; à côté, un point se met à courir sur un graphique.

2. **Montage.** Le ressort du jeu (100 g, 4 N/m), puis le pendule (100 g, 1 m). À côté de chacun, un graphique : la position à l'horizontale, l'élan à la verticale. Ce qu'on néglige : les frottements, sauf dans l'épreuve.

3. **Carnet.**
   - De A2 : deux nombres de départ, la position et la vitesse.
   - De A3 : la somme des deux énergies ne bouge pas.
   - De D4 : la grandeur attachée à chaque nombre, $m\,v$ pour une place.
   - De D2 : deux lâchers presque pareils.

4. **Pari.** « On te donne la position de la masse à un instant, et rien d'autre. Peux-tu dire où elle sera une demi-seconde plus tard ? »

5. **Mesure.** Non : à 2 cm, la masse peut s'éloigner ou revenir. Avec l'élan en plus, oui. Lâchée à 5 cm, la masse fait décrire au point une ellipse, large de 5 cm de chaque côté, haute de 0,032 kg·m/s, parcourue en 0,99 s dans le sens des aiguilles d'une montre. Lâchée à 10 cm, l'ellipse est deux fois plus grande, et le tour dure autant. Les deux courbes ne se touchent pas.

6. **La page.**
   - **Scène 1, la courbe.** Geste à la main : écrire l'énergie avec l'élan, $\dfrac{p^2}{2m} + \dfrac{k\,x^2}{2} = E$, et trouver les quatre points extrêmes. Giac donne la courbe entière : `solve(p^2/(2*m)+k*x^2/2=E,p)` rend `list[sqrt(-k*m*x^2+2*E*m),-sqrt(-k*m*x^2+2*E*m)]`.
   - **Scène 2, le sens.** Au-dessus de l'axe, l'élan est positif, donc la position augmente. Le point tourne dans le sens des aiguilles d'une montre. En un point du graphique, une seule suite est possible : deux mouvements différents ne passent jamais par le même point.
   - **Scène 3, l'aire.** Le joueur demande l'aire de l'ellipse. Giac : `convert(pi*(0.05_m)*(0.1_kg*sqrt(4_(N/m)/0.1_kg)*0.05_m),_(J*s))` rend `0.0049672941329_(J*s)`. Des joules-secondes : l'unité du compteur de D3. Le joueur vérifie que ce nombre est l'énergie multipliée par la durée d'un tour : 5,0 mJ × 0,9935 s. Pour le lâcher à 10 cm : 0,0199 J·s, soit 20 mJ × 0,9935 s.
   - **Scène 4, le pendule.** L'angle à l'horizontale, l'élan $m\,l^2\dot\theta$ à la verticale. Le joueur lance le pendule de plus en plus fort et garde chaque courbe. Faiblement lancé, il oscille : une boucle fermée. Fortement lancé, il tourne : une ligne ondulée qui ne se referme pas. Entre les deux, une frontière, pour une énergie de 1,96 J au-dessus du point bas ; l'élan y vaut 0,63 kg·m²/s au passage en bas. Elle passe par le point le plus haut, où le pendule peut tomber d'un côté comme de l'autre.

7. **Épreuve.** Deux temps.
   - **Près de la frontière.** Le joueur chronomètre un aller-retour.

     | Lâcher | 5° | 90° | 170° | 179° | 179,9° |
     |---|---|---|---|---|---|
     | Un aller-retour | 2,01 s | 2,37 s | 4,89 s | 7,83 s | 10,77 s |

     Juste au-dessus de la frontière, le pendule tourne : un tour en 2,13 s quand il est lancé du bas à 1,01 fois la vitesse de la frontière, en 1,10 s à 1,2 fois.
   - **Avec frottement.** Le ressort dans l'huile ($\alpha = 0{,}1$ kg/s). Le point ne referme plus sa courbe : il s'enroule vers le centre, et l'amplitude est divisée par 1,65 à chaque tour. Toutes les courbes finissent au même point.

8. **Trouvaille.** La position seule ne dit pas la suite. La position et l'élan, ensemble, la disent : c'est l'*état*. Un mouvement est une courbe, et l'ensemble des courbes montre d'un coup tout ce que le montage peut faire. Noms : *espace des phases*, *portrait de phase*, *séparatrice* (la frontière), *col* (le point haut du pendule), *centre* (le point bas).

9. **Carte souvenir.** Le portrait du pendule, avec ses boucles et ses vagues.
   - **« Vrai ou légende ? » L'espace des phases a été inventé par Liouville en 1838.** *Légende.* Les manuels le répètent, mais son article ne parle ni d'espace des phases ni de mécanique.
   - Bonus : en 1882, Poincaré signe la suite de son mémoire « ingénieur des Mines ».

10. **Porte.** « Le point du portrait avance. Quelle règle le pousse, à chaque endroit ? »

**Valeurs.**

| Valeur | Origine |
|---|---|
| 100 g, 4 N/m, 1 m, $g = 9{,}81$ m/s² | **admises** |
| positions, élans, durées d'un tour ou d'un aller-retour | **lus** sur le graphique et au chronomètre |
| aires, énergie de la frontière | **calculées** |

**Ce qu'on admet.** Les courbes du pendule sont tracées par l'application, par petits pas.

**Points fragiles.** L'axe vertical porte une unité inhabituelle, et les deux axes n'ont rien de commun : il faut choisir les échelles avec soin. Le mot « col » a déjà servi en D3 pour autre chose ; le rapprochement est juste, mais il peut embrouiller. Lâcher un pendule à 179,9° demande une tige rigide : c'est celle du montage.

## 2. E2 — Deux équations jumelles (Dunsink, près de Dublin, 1834)

**Résumé sur la carte.** « Dunsink, près de Dublin, 1834. Un astronome venu de l'optique réécrit la mécanique avec la position et l'élan, sans la vitesse. Fabrique sa fonction à partir de celle de D1, et lis-y la flèche que suit chaque point du portrait. »

1. **Accroche.** Le 10 juin 1827, William Rowan Hamilton est nommé astronome royal à l'observatoire de Dunsink, alors qu'il n'a pas terminé ses études. Il a d'abord construit, pour les rayons de lumière, une « fonction caractéristique ». En 1834 et 1835, il applique la même idée au mouvement, dans deux essais. Geste d'accroche : sur le portrait de E1, le joueur touche un point ; une flèche apparaît, qui montre où le point va.

2. **Montage.** Les portraits de E1. Un bouton fait apparaître une flèche en chaque point touché, ou partout.

3. **Carnet.**
   - De E1 : le portrait, l'état.
   - De D1 : la fonction $L$, et sa dérivée par rapport à la vitesse.
   - De D4 : la quantité $v\,\dfrac{\partial L}{\partial v} - L$, qui était l'énergie.
   - De A1 : avancer pas à pas.

4. **Pari.** « Au point le plus à droite de l'ellipse, l'élan est nul. Vers où part le point : vers le haut, vers le bas, ou reste-t-il sur place ? »

5. **Mesure.** Vers le bas. Le joueur relève trois flèches.

   | Point du portrait | La position change de | L'élan change de |
   |---|---|---|
   | $x = +5$ cm, $p = 0$ | 0 | −0,20 N |
   | $x = 0$, $p = +0{,}032$ kg·m/s | +0,32 m/s | 0 |
   | $x = -5$ cm, $p = 0$ | 0 | +0,20 N |

6. **La page.**
   - **Scène 1, d'où vient l'élan.** C'est la dérivée de $L$ par rapport à la vitesse, déjà rencontrée en D1 : Giac rendait `1/2*m*2*v`.
   - **Scène 2, la nouvelle fonction.** Le joueur forme $H = p\,v - L$ et remplace la vitesse par $p/m$. Giac : `normal(subst(p*v-(1/2*m*v^2-1/2*k*x^2),v=p/m))` rend `(k*m*x^2+p^2)/(2*m)`. Geste à la main : y reconnaître $\dfrac{p^2}{2m} + \dfrac{k\,x^2}{2}$, l'énergie de E1.
   - **Scène 3, les deux équations.** La règle est donnée, puis essayée : la position change comme la dérivée de $H$ par rapport à l'élan ; l'élan change comme l'opposé de la dérivée de $H$ par rapport à la position.
     $$\dot x = \frac{\partial H}{\partial p}, \qquad \dot p = -\frac{\partial H}{\partial x} .$$
     Le joueur annonce, Giac rend `[2*p/(2*m),-k*2*x/2]`, soit $p/m$ et $-k\,x$. Ce sont les flèches mesurées : 0,32 m/s et −0,20 N. La première équation redit ce qu'est l'élan. La seconde est la loi du mouvement.
   - **Scène 4, le long des courbes.** Giac : `normal(diff(H,x)*diff(H,p)+diff(H,p)*(-diff(H,x)))` rend `0`. En suivant sa flèche, le point ne fait pas varier $H$. Les courbes du portrait sont les lignes de niveau de $H$, comme les courbes d'altitude d'une carte, et les flèches les longent.
   - **Scène 5, le pendule.** Giac : `(-2*g*l^3*m^2*cos(a)+p^2)/(2*l^2*m)` pour $H$, puis `[2*p/(2*m*l^2),-m*g*l*sin(a)]`. Les deux flèches s'annulent ensemble en deux endroits : au point bas, et au point haut.

7. **Épreuve.** Le palet de D4. Le joueur fabrique $H$ à partir de $L$ ; Giac : `(k*m*r^4+pph^2+pr^2*r^2)/(2*m*r^2)`. L'angle n'y figure pas : `diff(H,ph)` rend `0`. L'élan de l'angle ne varie donc pas. C'est la loi des aires de D4, lue cette fois sur $H$. Les autres dérivées : `pph/(m*r^2)` et `(-k*m*r^4+pph^2)/(m*r^3)`.

8. **Trouvaille.** L'équation du mouvement portait sur un changement de changement. Elle est remplacée par deux équations qui ne portent chacune que sur un changement : l'une dit comment avance la position, l'autre comment avance l'élan. En chaque point du portrait, elles donnent une flèche. Noms : *hamiltonien*, *équations de Hamilton*, *moment conjugué* (le nom savant de l'élan).

9. **Carte souvenir.** L'observatoire de Dunsink.
   - **« Vrai ou légende ? » Hamilton était un grand astronome.** *Légende.* Il est nommé astronome royal à vingt et un ans, avant d'avoir son diplôme, et sa notice dans le dictionnaire de biographie scientifique juge sévèrement l'observateur. Son œuvre est ailleurs : l'optique, la mécanique, l'algèbre.

10. **Porte.** « Le portrait donne une flèche en chaque point. Suffit-il de suivre les flèches, un pas après l'autre ? »

**Valeurs.**

| Valeur | Origine |
|---|---|
| 100 g, 4 N/m | **admises** |
| les trois flèches | **lues** sur le portrait, puis **calculées** par les deux équations |

**Ce qu'on admet.** La règle des deux équations est donnée et essayée ; elle n'est pas établie. Elle se déduit de la recette de D1, et le calcul peut être montré en supplément.

**Points fragiles.** $H$ est l'énergie dans tous les exemples de la station. Ce n'est pas toujours vrai, et le texte ne doit pas le promettre. La scène 4 demande de lire une carte d'altitude ; c'est une image qui aide, à condition de la dessiner vraiment. La station donne peu à manipuler : son intérêt apparaît en E3.

## 3. E3 — Le pas qui triche et le pas qui tient (Londres, 1687 ; puis 1907 et 1967)

**Résumé sur la carte.** « Ton téléphone suit les flèches par petits pas. Une façon de faire s'emballe ; une autre tient, et elle se trouvait déjà dans un livre de 1687. Mesure une aire pour comprendre ce que la seconde respecte. »

1. **Accroche.** Le jeu lui-même calcule tous ses mouvements par petits pas. Geste d'accroche : deux calculateurs font tourner le même ressort sur le même portrait. L'un des points s'éloigne en spirale.

2. **Montage.** Le portrait du ressort. Deux calculateurs, dont on règle le pas (0,05 s ou 0,01 s).
   - Le calculateur A fait avancer la position et l'élan ensemble, à partir des anciennes valeurs.
   - Le calculateur B fait avancer la position d'abord ; l'élan utilise ensuite la nouvelle position.

   Une **tache** : un petit carré d'états de départ, que chaque calculateur transporte. Un instrument mesure son aire.

3. **Carnet.**
   - De E2 : les flèches.
   - De A1 : la règle du film image par image.
   - De D4 : l'aire d'un triangle à partir de deux flèches.

4. **Pari.** « Les deux calculateurs suivent les mêmes flèches, avec le même pas. Après dix tours, donnent-ils la même énergie ? »

5. **Mesure.**

   | Pas | Calculateur A, après dix tours | Calculateur B, pendant dix tours |
   |---|---|---|
   | 0,05 s | énergie multipliée par 170 millions | entre 0,86 et 1,19 fois l'énergie de départ |
   | 0,01 s | énergie multipliée par 53 | entre 0,97 et 1,03 fois |

   La tache, après un tour au pas de 0,05 s : son aire est multipliée par 6,73 avec A, par 1,000 avec B.

6. **La page.**
   - **Scène 1, un pas de A.** Un pas transforme chaque état en un autre : $x' = x + h\,\dfrac{p}{m}$ et $p' = p - h\,k\,x$. Un petit rectangle d'états devient un parallélogramme. Geste à la main : l'aire d'un parallélogramme bâti sur deux flèches $(a, c)$ et $(b, d)$ vaut $a\,d - b\,c$, la formule des triangles de D4. Ici : $1 + \dfrac{h^2 k}{m}$. Giac : `det([[1,h/m],[-h*k,1]])` rend `(h^2*k+m)/m`, soit `1.1` pour le pas de 0,05 s. Chaque pas gonfle les aires de 10 %. Vingt pas : 6,73.
   - **Scène 2, un pas de B.** Giac : `det([[1,h/m],[-h*k,1-h^2*k/m]])` rend `1`.
   - **Scène 3, la nature.** Le vrai mouvement, pendant une durée quelconque, transforme lui aussi les états. Giac : `simplify(det([[cos(w*t),sin(w*t)/(m*w)],[-m*w*sin(w*t),cos(w*t)]]))` rend `1`. Le vrai mouvement garde les aires. B aussi. A non.
   - **Scène 4, retour au début.** Geste à la main : écrire deux pas de B à la suite et faire disparaître l'élan. Il reste $x_{n+1} - 2x_n + x_{n-1} = -\dfrac{k}{m}\,h^2\,x_n$, la règle de la station A1.

7. **Épreuve.** Deux temps.
   - **Avec frottement.** Le joueur prévoit, puis mesure, ce que devient la tache dans l'huile ($\alpha = 0{,}1$ kg/s). Son aire est divisée par deux toutes les 0,69 s ; après un tour, il en reste 37 %. Garder les aires est le propre des mouvements sans frottement.
   - **Le pendule.** Une tache posée près de la frontière de E1, transportée par B. Elle s'étire en un fil de plus en plus long et de plus en plus fin. Son aire ne change pas.

8. **Trouvaille.** Un mouvement sans frottement transporte les états sans changer les aires du portrait. Un calcul par petits pas qui respecte cette propriété ne s'emballe pas, même après des milliers de tours. Le joueur utilisait un tel calcul depuis la première station. Noms : *déterminant*, *conservation de l'aire* (*théorème de Liouville*), *intégrateur symplectique*.

9. **Carte souvenir.** Le dessin de Newton pour la loi des aires.
   - **« Vrai ou légende ? » Pour un calcul plus juste, il suffit de réduire le pas.** *À moitié.* Avec A, un pas cinq fois plus petit multiplie encore l'énergie par 53 en dix tours. Changer l'ordre de deux lignes fait mieux que réduire le pas.
   - Bonus : la méthode de B porte les noms de Störmer, qui s'en sert en 1907 pour suivre des particules chargées dans le champ magnétique de la Terre, et de Verlet, qui s'en sert en 1967 pour simuler des molécules. Elle se trouve déjà dans les *Principia* de Newton, en 1687 : c'est l'outil de sa démonstration de la loi des aires, celle de la station D4.

10. **Porte.** « Deux grandeurs se comptent maintenant en joules-secondes : le compteur de D3 et l'aire d'une courbe du portrait. Est-ce un hasard ? »

**Valeurs.**

| Valeur | Origine |
|---|---|
| 100 g, 4 N/m, pas de 0,05 s et 0,01 s | **admises** |
| énergies et aires des deux calculateurs | **calculées** par l'application ; c'est l'objet même de la station |
| facteur 1,1 par pas ; moitié toutes les 0,69 s | **calculés** par le joueur avec Giac |

**Ce qu'on admet.** La matrice du vrai mouvement, dans la scène 3, est donnée par le jeu ; elle vient de la solution de A2. Pour le pendule, la conservation de l'aire est constatée avec B, sans démonstration.

**Points fragiles.** Le déterminant est un outil nouveau, introduit ici comme une aire. L'énergie de B n'est pas constante : elle oscille autour de la bonne valeur, et il faut le montrer plutôt que le cacher. La station parle du jeu lui-même ; c'est ce qui la rend concrète, à condition que le moteur du jeu utilise bien le pas de B.

## 4. Ce que l'application devra savoir faire, en plus

- **Le portrait** : un graphique position-élan lié au montage, avec la trace des courbes déjà parcourues.
- **Les flèches** : en un point touché, ou sur toute une grille.
- **Deux calculateurs** dont on choisit le pas, et l'ordre des deux lignes.
- **La tache** et la mesure de son aire.
- Quatre contrôles à écrire comme tests : l'ellipse du lâcher à 5 cm a pour aire 0,00497 J·s ; un pas de A multiplie les aires par 1,1 au pas de 0,05 s ; un pas de B les laisse inchangées ; le pendule lâché à 179° met 7,83 s pour un aller-retour.
- À vérifier dans le code existant : quel pas utilisent aujourd'hui les modules de `src/lib/`.

## 5. Où en est la route courte

| Stations | État |
|---|---|
| D0, D1, D2, D3, D4 | scénarisées |
| E1, E2, E3 | scénarisées (ce document) |
| A1, A2, A3, A4, A5, C1 | décrites dans `PARCOURS-ANALYTIQUE.md`, à scénariser |
| B1 à B3, C2 à C4, D5, E4 (grand tour) | décrites, à scénariser |

Le premier objectif de Jérôme, montrer l'intérêt de la mécanique de Lagrange puis de Hamilton, est couvert par les huit stations scénarisées. Elles supposent les six stations d'entrée, qui restent à écrire.

## 6. Vérifié, non vérifié

**Vérifié sur une source le 23 novembre 2026** (extraits de recherche) : le mémoire de Poincaré, ses quatre parties (1881, 1882, 1885, 1886), la création de l'étude géométrique des équations différentielles, la signature « ingénieur des Mines » ; Hamilton (né à Dublin le 4 août 1805, nommé à Dunsink le 10 juin 1827 avant son diplôme, la fonction caractéristique en optique puis en dynamique, les deux essais de 1834 et 1835, le jugement sur l'astronome) ; Störmer 1907, Verlet 1967, et la présence de la méthode dans les *Principia* de 1687 pour la loi des aires ; Liouville 1838 (voir `PARCOURS-ANALYTIQUE.md`).

**Non vérifié, à ne pas intégrer en l'état :**

- que les mots *col*, *centre*, *nœud*, *foyer* viennent du mémoire de Poincaré. Je le crois, sans l'avoir lu dans un extrait ;
- le lien entre l'aire du portrait et les débuts de la physique quantique. La porte de E3 pose la question sans y répondre ;
- l'origine du mot *symplectique* ;
- les pastilles étymologiques : *phase*, *portrait*, *séparatrice*, *canonique*, *conjugué*, *déterminant*. Aucune n'est écrite ;
- les images des cartes souvenirs, dont le dessin de Newton.

## 7. Sources

Lues le 23 novembre 2026, par extraits.

- Poincaré : https://www.numdam.org/item/JMPA_1881_3_7__375_0 ; https://www.numdam.org/item/JMPA_1882_3_8__251_0.pdf ; https://smf.emath.fr/sites/default/files/2019-05/3_2_Gilain.pdf
- Hamilton : https://mathshistory.st-andrews.ac.uk/DSB/Hamilton.pdf ; https://www.maths.tcd.ie/pub/HistMath/People/Hamilton/Dynamics/ ; https://mathshistory.st-andrews.ac.uk/Biographies/Hamilton/
- La méthode de Störmer et Verlet, et Newton : https://www.unige.ch/~hairer/preprints/gniverlet.html ; https://arxiv.org/pdf/1710.03946 ; https://arxiv.org/pdf/2401.01722
- Liouville et l'espace des phases : https://physicstoday.aip.org/features/the-tangled-tale-of-phase-space
