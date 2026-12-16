# Carnet — « La boîte noire » — l'appliqué — 16/12/2026

Ce que les pages m'ont appris, étape par étape.

## Étape 1 — « La machine à nombres »
- Une boîte noire (une fonction f) : on glisse un nombre, il en sort un autre. On peut découvrir la recette en essayant des entrées.
- Si l'entrée gagne 1 et la sortie gagne toujours 2, la recette est « 2 fois, plus 1 » : f(x) = 2x + 1.
- Ce qui sort de 3 s'appelle **l'image de 3**, et s'écrit **f(3) = 7**.
- 3 est **un antécédent** de 7 (le nombre qu'on a glissé pour obtenir 7).
- f(−0,5) = 2 × (−0,5) + 1 = 0.
- Une sortie peut avoir **plusieurs antécédents** (la boîte « carré » : 3 et −3 donnent 9), mais **une entrée n'a qu'une image**.

## Étape 2 — « Le portrait de la machine »
- La **courbe d'une fonction** est l'ensemble des points (x ; f(x)) : l'entrée en abscisse, la sortie en ordonnée.
- La courbe de x² est un bol ; elle reste au-dessus de l'axe des abscisses (un carré n'est jamais négatif) : −1 n'a aucun antécédent par le carré.
- **Lire une image** : monter de x jusqu'à la courbe, lire à gauche (sur l'axe vertical).
- **Lire des antécédents** de k : partir de k sur l'axe vertical, suivre la droite horizontale « y = k » jusqu'à chaque point de la courbe, redescendre.
- Une verticale ne coupe la courbe qu'une fois (une entrée, une image).
- La droite horizontale à la hauteur 2 s'appelle « y = 2 ».

## Étape 3 — « Là où les courbes se croisent »
- Les solutions de **f(x) = g(x)** sont les abscisses des points où les deux courbes se croisent (forfaits 10 + 0,5x et 0,75x : x = 40, 30 €).
- Les solutions de **f(x) = k** : les abscisses où la courbe croise la droite horizontale d'ordonnée k.
- Les solutions de **f(x) < g(x)** (une inéquation) : les abscisses où la courbe de f passe sous celle de g. x² < x + 2 pour x entre −1 et 2.
- x² = x + 2 a deux solutions : −1 et 2.
- **Couper en deux** : encadrer la solution, essayer le milieu, garder la moitié où elle est, recommencer. x² = 2 : entre 1,41 et 1,42 ; la solution est √2 (et aussi −√2).
- La courbe répond, le calcul précise : un croisement « tout près de 1,4 » n'est pas forcément 1,4 (1,4² = 1,96).

## Étape 4 — « Ça monte, ça descend »
- **Intervalle** [0 ; 1,5] : les nombres de 0 à 1,5, bornes comprises.
- **Croissante** sur un intervalle : quand x grandit, f(x) grandit (la courbe monte vers la droite). **Décroissante** : f(x) diminue.
- **Maximum** : la plus grande valeur de f(x) sur l'intervalle (balle : 13,25 m, atteint en t = 1,5). **Minimum** : la plus petite. Le maximum est une valeur de f ; l'instant où il est atteint est une valeur de x (ou t).
- **Tableau de variations** : une ligne pour x (les valeurs où la courbe change de sens, et les bouts), une ligne pour f avec des flèches qui montent ou descendent, et les valeurs aux bouts des flèches.
- f(8) > f(0) ne veut pas dire « croissante sur [0 ; 8] » : il faut que ça monte partout.

## Étape 5 — « La parabole et l'hyperbole »
- **La fonction carré** f(x) = x² : sa courbe est une **parabole**, un bol posé sur l'origine, symétrique ((−2)² = 2² = 4) ; décroissante jusqu'à 0, croissante après ; jamais sous l'axe des abscisses.
- **La fonction inverse** f(x) = 1/x, pour tout x sauf 0 : sa courbe est une **hyperbole**, deux branches qui frôlent les axes sans les toucher ; décroissante sur chaque branche.
- (x ; 1/x) est le coin d'un rectangle d'aire 1 (x × 1/x = 1). Près de 0, 1/x devient immense (1/0,01 = 100) ; 1/x n'est jamais 0.
- **Valeur interdite** : un nombre qui n'a pas d'image (0 pour 1/x : on ne divise pas par 0).
- Notation vue sans explication : « x ↦ x² », « x ↦ 1/x » (je comprends : « x donne x² »).

## Étape 6 — « Le cube et la racine »
- **La fonction cube** f(x) = x³ : croissante partout, négative pour x négatif, positive pour x positif ; sa courbe s'aplatit en traversant l'origine. Chaque nombre a un seul antécédent par le cube (−8 n'a que −2 ; 27 a pour antécédent 3).
- **La fonction racine carrée** f(x) = √x, définie pour x ≥ 0 : le nombre positif dont le carré vaut x ; courbe qui part de l'origine et monte de moins en moins vite. √(−4) n'existe pas.
- **Avant 1, après 1** : entre 0 et 1, √x > x > x² > x³ ; après 1, x³ > x² > x > √x ; en 0 et en 1, tous égaux.

## Étape 7 — « La courbe dans le miroir »
- **Fonction paire** : f(−x) = f(x) pour tous les x ; courbe symétrique par rapport à l'axe vertical (on plie, elle retombe sur elle-même). x² est paire.
- **Fonction impaire** : f(−x) = −f(x) pour tous les x ; courbe symétrique par rapport à l'origine O (un demi-tour la remet en place). x³ et 1/x sont impaires.
- **Ni l'une ni l'autre** : la plupart des fonctions (x² + x, 2x + 1). Pour le savoir sans dessin : calculer f(−x) et comparer à f(x) et à −f(x).
- Une seule égalité f(−a) = f(a) ne prouve rien : il la faut pour tous les x (g(x) = x³ − 4x : g(2) = g(−2) = 0, mais g est impaire).

## Étape 8 — « Le tableau des signes »
- Une fonction affine ax + b change de signe une seule fois, là où elle s'annule, en x = −b/a (x − 2 en 2 ; x + 3 en −3).
- **Tableau de signes** : une ligne par facteur, une colonne par intervalle ; on écrit +, −, et 0 là où le facteur s'annule ; la règle des signes donne, colonne par colonne, le signe du produit (ou du quotient).
- (x − 2)(x + 3) : + avant −3, 0 en −3, − entre −3 et 2, 0 en 2, + après.
- **Crochets** : ]−3 ; 2[ exclut −3 et 2 (crochets tournés vers l'extérieur) ; [−3 ; 2] les prend (crochets fermés) ; ]−3 ; 2] exclut −3 et prend 2.
- **Quotient** : là où le dénominateur est nul, **double barre** dans le tableau : valeur interdite, toujours exclue.
- « Strictement négatif » = négatif sans être nul.
- Vu dans le tableau sans explication : « −∞ » et « +∞ » aux deux bouts de la ligne des x.

## Étape 9 — « La courbe qui raconte »
- **Modéliser** : choisir une fonction qui colle aux mesures, puis la faire parler (prévoir ce qu'on n'a pas mesuré).
- Deux modèles peuvent coller à deux mesures (droite d = 1,5v − 50 et carré d = v² ÷ 100) ; un modèle qui donne une distance négative ne raconte plus rien ; un relevé de plus tranche.
- Freinage sur route mouillée : d = v² ÷ 100 (v en km/h, d en m). Deux fois plus vite, quatre fois plus loin. Pour s'arrêter en 50 m : v ≈ 71 km/h. À 130 km/h : 169 m.
- **Domaine de validité** : là où le modèle a été vérifié (30 à 100 km/h, route mouillée). Juste au-delà : prévision à vérifier ; loin au-delà : plus aucune garantie. « La courbe raconte, elle ne prouve pas. »

