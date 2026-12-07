# Du ressort à Hamilton — le fil numérique : les petits pas d'abord

Ce document prolonge `PARCOURS-ANALYTIQUE.md` et les quatre documents de scénarios (A1 à C1, D0 à D2, D3 et D4, E1 à E3). Rédigé le 23 novembre 2026.
État : **proposition, à relire par Jérôme**. Les scénarios existants ne sont pas modifiés tant que cette proposition n'est pas validée. Aucun code.

Les nombres ont été calculés avec python3 le 23 novembre 2026 (`calculs-parcours-analytique/nombres_fil.py`). Aucune commande Giac nouvelle n'a été essayée : celles qui sont citées viennent des documents existants.

---

## 0. Ce que Jérôme a demandé, le 23 novembre 2026

Après avoir essayé A1 avec le tableur et le graphique, Jérôme a dit trois choses.

- Le calcul par petits pas, fait dans le tableur et vu sur le graphique, est pour lui le vrai point d'entrée. Il fait toucher du doigt ce qu'est l'analyse, pourquoi on a besoin d'outils analytiques, et à quoi servira plus tard l'analyse numérique. Il se souvient d'avoir appris à la faculté la résolution exacte des équations différentielles, puis l'analyse numérique en Fortran, et d'avoir constaté que les cas résolus exactement sont rares.
- Les modèles résolus exactement gardent leur intérêt : l'oscillateur harmonique, l'oscillateur forcé, les oscillateurs couplés.
- Le parcours déjà préparé peut continuer dans cette démarche. Le volume est permis quand il sert. Un cas l'intéresse en particulier : la bosse de la résonance, qui apparaît ou disparaît quand le facteur de qualité change.

## 1. La démarche

Chaque station suit le même ordre.

1. **Le tableur.** Le joueur écrit une règle « image suivante » dans une case et la recopie. Il obtient des nombres pour un cas précis, et le graphique les montre.
2. **L'outil analytique.** Il répond à une question que le tableau de nombres pose sans pouvoir y répondre. Que devient ce calcul quand le pas rétrécit ? Ce total qui ne bouge presque pas est-il vraiment constant ? Existe-t-il une formule pour toutes les masses à la fois ?
3. **Le retour au tableur.** Quand la formule manque (le pendule lâché de haut, le double pendule), le calcul par petits pas continue seul.

Ce que chaque outil donne doit être dit au joueur sans détour. Le tableur donne 0,989 s pour ce ressort et cette masse ; pour une autre masse, il faut tout recalculer. La formule $2\pi\sqrt{m/k}$ donne toutes les masses en une ligne et dit comment la période dépend de chacune. Le tableur, lui, marche encore là où aucune formule n'existe.

## 2. Deux précisions d'histoire

**L'ordre du parcours n'est pas celui de l'histoire.** Les équations différentielles naissent avec le calcul différentiel : Newton en classe trois sortes dans un texte de 1671, Leibniz et les frères Bernoulli en résolvent à partir des années 1680. Euler résout celle du ressort en 1743 (station A2). La méthode par petits pas, il la décrit en 1768, pour les équations qu'on ne sait pas résoudre. Le parcours place donc 1768 avant 1743, pour une raison d'enseignement. Deux textes sont à retoucher pour ne pas laisser croire le contraire :

- l'accroche de A2 dira que l'on remonte vingt-cinq ans avant A1 ;
- la trouvaille de A1 dira que ces équations existaient depuis près d'un siècle quand Euler a décrit le calcul pas à pas.

**La règle de A1 n'est pas tout à fait celle d'Euler.** La méthode d'Euler avance la position et la vitesse à partir de la ligne précédente. C'est le « pas qui triche » de la station E3 : au pas de 0,05 s, il gonfle les aires de 10 % à chaque ligne. La règle de A1 utilise trois images ; c'est le « pas qui tient » de E3, qui porte les noms de Störmer (1907) et de Verlet (1967). Le tableur fait voir la différence de qualité :

| Pas | 0,05 s | 0,025 s | 0,0125 s |
|---|---|---|---|
| Écart de la règle de A1 sur la période | −0,42 % | −0,10 % | −0,026 % |

L'écart est divisé par quatre quand le pas est divisé par deux. La méthode d'Euler fait moins bien : après une demi-seconde, elle donne une amplitude trop grande de 61 %, puis de 28 %, puis de 13 % pour ces trois pas. Son erreur n'est divisée que par deux, à peu près. L'accroche de A1 reste juste (l'idée d'avancer pas à pas est bien celle de 1768), et c'est E3 qui raconte la suite.

## 3. Ce que le tableur doit apprendre

Le tableur de A1 connaît les nombres, les cases, les quatre opérations, la puissance et les parenthèses. La suite demande davantage.

| Besoin | Pour quelles stations | Remarque |
|---|---|---|
| des cases nommées pour les réglages (le pas $h$, la raideur, la masse) | toutes | changer le pas recalcule toute la feuille ; l'épreuve de A1 peut alors se faire dans le tableur |
| `cos`, `sin`, `racine` | A2, A4, B3 | pour écrire la formule à côté de la règle |
| une feuille de 200 lignes | C1, B3 | on la parcourt du doigt ; le graphique la montre en entier |
| deux colonnes qui avancent ensemble | C1, D2, D4, E2, E3 | la recopie se fait sur deux colonnes à la fois |
| la somme et le plus grand nombre d'une colonne | D3, B3 | `somme(F2:F21)`, `max(C150:C201)` |
| un graphique dont l'abscisse n'est pas le temps | E1, E2, E3 | la position en abscisse, la vitesse en ordonnée |
| des calculs répétés par l'application | A4, B3 | le joueur fait un cas à la main ; chaque cas suivant ajoute un point au graphique, avec l'origine « calculée par l'application » |

Sur un téléphone, une feuille de 200 lignes et deux colonnes actives sera à la limite du confortable. C'est à essayer avant de s'engager.

## 4. Les quatorze stations de la route courte, reprises

Pour chaque station : ce que le joueur fait dans le tableur, ce que montre le graphique, et la question que l'outil analytique vient résoudre.

### A1 — Le film image par image

Déjà codée ainsi. À ajouter quand le pas sera une case nommée : le tableau de la section 2, que le joueur remplit lui-même en changeant le pas.

### A2 — Le mouvement deviné

- **Tableur.** Le pari de la station (la masse à 3 cm, avec un élan de 20 cm/s) se joue d'abord dans la feuille. Le film donne les deux premières images, 3,00 et 3,83 cm. La règle de A1 fait le reste : la colonne monte jusqu'à 4,30 cm. Le sommet tombe entre deux images ; au pas de 0,025 s, la colonne atteint 4,35 cm.
- **Graphique.** Les anneaux de la règle, puis par-dessus les points de la formule, quand le joueur l'écrit dans une colonne voisine avec `cos`.
- **Ce que l'analyse apporte.** La formule donne 4,36 cm sans passer par les images, et dit d'où vient ce nombre : $\sqrt{x_0^2 + (v_0/\omega_0)^2}$. Elle donne aussi la période pour n'importe quelle masse. Dans le tableur, il faut une colonne par masse.
- **Prototype.** Codée le 23 novembre 2026 (branche `analytique-a2-b3`, adresse `#a2`). Voir la fin de la section 2 de `PARCOURS-ANALYTIQUE-A1-C1.md`.

### A3 — Une équation dans les jauges

- **Tableur.** Trois colonnes : l'énergie du mouvement (avec la moyenne des deux vitesses voisines), l'énergie de position, leur total. Au pas de 0,05 s, le total va de 4,84 à 5,00 mJ, soit 3,3 % d'écart. Au pas de 0,025 s, l'écart tombe à 0,8 %.
- **Graphique.** Deux courbes qui se croisent, et une ligne presque plate.
- **Ce que l'analyse apporte.** La ligne est-elle plate, ou presque plate ? Le tableur ne tranche pas. La dérivée du total, nulle, tranche.

### A4 — Un seul nombre pour la bille

- **Tableur.** La règle de l'épreuve passe au début de la page : $\theta_{n+1} = 2\theta_n - \theta_{n-1} - \dfrac{g}{l}\,h^2\sin\theta_n$. Le joueur la recopie pour un lâcher à 5°, puis l'application la répète.

  | Angle de lâcher | 5° | 20° | 45° | 90° |
  |---|---|---|---|---|
  | Tableur, pas de 0,05 s | 2,005 s | 2,019 s | 2,084 s | 2,366 s |
  | Chronomètre | 2,007 s | 2,021 s | 2,086 s | 2,368 s |

- **Graphique.** La période en fonction de l'angle, point par point. La formule des petits angles y est une ligne horizontale à 2,006 s ; les points la quittent.
- **Ce que l'analyse apporte.** Aux petits angles, une formule. Aux grands, rien de simple : c'est la première station où le tableur va plus loin que la formule.

### A5 — Trois costumes

- **Tableur.** Trois feuilles, une par montage. Le joueur choisit pour chacune un pas tel que le coefficient de la règle soit le même, 1,9 : 0,05 s pour le ressort, 0,101 s pour le pendule, 0,316 ms pour le circuit. Parties des deux mêmes premiers nombres, les trois colonnes sont alors identiques, ligne pour ligne.
- **Graphique.** Trois séries de points confondues, une fois le temps compté en pas.
- **Ce que l'analyse apporte.** La raison de cette coïncidence : dans les trois cas, le pas multiplié par la cadence vaut 0,316. C'est l'équation sans unités, $u'' + u = 0$.

### C1 — Deux horloges, relues

- **Tableur.** Deux colonnes, une par masse. La règle de la première : $x_1 \leftarrow 2x_1 - x_1^{\text{avant}} - 0{,}1\,x_1 - 0{,}0125\,(x_1 - x_2)$, et de même pour la seconde. Il faut 170 lignes pour un aller et un retour du mouvement. La première masse est presque arrêtée à l'image 83, soit 4,15 s. La formule donne 4,21 s et le chronomètre de V1, 4,2 s.
- **Graphique.** Les deux colonnes : le mouvement passe de l'une à l'autre. Puis deux colonnes de plus, la somme et la différence : deux oscillations régulières, de 0,989 s et 0,884 s (0,993 s et 0,889 s par la formule).
- **Ce que l'analyse apporte.** Pourquoi la somme et la différence sont-elles si simples ? L'addition des deux équations le dit.

### D0 — Deux poids sur un fil

- **Tableur.** Le joueur essaie d'écrire la règle de la bille avec ses deux coordonnées. Chaque ligne a besoin de la tension du fil, et rien ne la donne : une colonne reste vide. Avec l'angle, une seule colonne suffit, et c'est la règle de A4.
- **Ce que l'analyse apporte.** Le compte des nombres libres.

### D1 — Le livre sans figures

- **Tableur.** Chaque équation rendue par la recette devient une règle, et sa colonne est tracée sur le film. Avec le bon signe, les anneaux restent sur le film. Avec le mauvais, la règle devient $x_{n+1} = 2{,}1\,x_n - x_{n-1}$ et la colonne donne 5,00 ; 5,25 ; 6,03 ; 7,40 ; 9,52 ; 12,59 cm, puis 58,4 cm à l'image 10. La formule donne 12,7 et 59,2 cm.
- **Graphique.** Une courbe qui s'envole du film.

### D2 — Les deux danses

- **Tableur.** Aux petits angles, deux colonnes écrites par le joueur. Lâchées à 2° et 2,83°, elles donnent une période de 2,619 s (formule : 2,621 s) ; à 2° et −2,83°, 1,082 s (formule : 1,086 s). Le rapport des deux angles reste à 1,414 d'un bout à l'autre de la feuille. Aux grands angles, chaque ligne demande de résoudre deux équations mêlées : c'est l'application qui calcule, et le joueur le sait.
- **Graphique.** L'écart entre les deux témoins, lâchés à 120° et 120,1°.
- **Ce que l'analyse apporte.** Aux petits angles, les deux modes. Aux grands, plus rien : le calcul par petits pas reste le seul outil.

### D3 — Tous les voyages possibles

C'est la station que le tableur éclaire le plus.

- **Tableur.** Le compteur est une colonne. Chaque ligne calcule, pour sa tranche, l'énergie du mouvement moins l'énergie de position, multipliée par la durée ; une case en fait la somme. Avec vingt tranches, le vrai voyage de la balle donne −0,400 J·s (formule : −0,401). Le joueur déplace une seule image de 10 cm, vers le haut ou vers le bas : la somme passe à −0,380 dans les deux cas.
- **Ce que le joueur découvre.** Quand on déplace une image, la somme est au plus bas à l'endroit précis où cette image et ses deux voisines vérifient : image suivante = 2 × image − image d'avant − $g\,h^2$. C'est la règle de A1, écrite pour la balle. Pour le ressort, la même condition (la somme ne penche d'aucun côté) redonne exactement $x_{n+1} = 2x_n - x_{n-1} - \dfrac{k}{m}h^2 x_n$. La règle de la première station était déjà le principe de D3, écrit tranche par tranche.
- **Ce que l'analyse apporte.** Le passage aux tranches infiniment fines, qui donne la recette de D1.

### D4 — La table qu'on tourne

- **Tableur.** Deux colonnes pour le palet, avec la règle de A1 dans chacune. Une troisième calcule l'aire du triangle entre le centre et deux images voisines : $\tfrac12\,|x_n y_{n+1} - y_n x_{n+1}|$. Elle affiche 4,917 cm² à chaque ligne, avec les mêmes décimales jusqu'à la sixième.
- **Ce que l'analyse apporte.** La raison : l'angle est absent de $L$.

### E1 — Le portrait d'un mouvement

- **Graphique.** La position en abscisse, la vitesse en ordonnée, tirées de la feuille de A1.
- **Un piège, à dire au joueur.** Une vitesse de la colonne C appartient à l'intervalle entre deux images. La placer en face d'une image décale le portrait de 9° sur son tour. Il faut prendre la moyenne des deux vitesses voisines.

### E2 — Deux équations jumelles

- **Tableur.** Deux colonnes, la position et l'élan, qui avancent ensemble : la forme même des deux équations.

### E3 — Le pas qui triche et le pas qui tient

- **Tableur.** Les deux règles ne diffèrent que par une référence de case. Pour l'élan, le pas qui triche écrit `=D2−0,2×B2` : il utilise la position de la ligne précédente. Le pas qui tient écrit `=D2−0,2×B3` : il utilise la position qu'on vient de calculer.
- **Graphique.** Deux portraits : une spirale qui s'ouvre, une ellipse qui se referme.

## 5. La résonance, scénarisée : B3 — Pousser au bon rythme (1739)

La station B3 n'était que décrite. Elle est scénarisée ici parce que c'est elle qui porte le graphique en volume. Les notations sont celles de `PARCOURS-ANALYTIQUE.md` : le frottement vaut $-\alpha\,\dot x$, $2\lambda = \alpha/m$, et le facteur de qualité vaut $Q = \omega_0/(2\lambda) = \sqrt{k\,m}/\alpha$.

**Résumé sur la carte.** « 1739. Deux horloges posées sur la même planche se dérangent l'une l'autre. Secoue le support d'un ressort, cherche le rythme où la masse répond le plus, et regarde ce que le frottement fait de cette bosse. »

1. **Accroche.** En 1739, Euler écrit un mémoire où figure la première équation d'un oscillateur poussé à un rythme régulier. Il y est conduit par un rapport de Krafft sur deux horloges posées sur le même support. Geste d'accroche : le joueur secoue lui-même le support avec un curseur et cherche à faire grandir le mouvement de la masse.

2. **Montage.** Le ressort du jeu (4 N/m, 100 g), la masse dans l'huile. Le support est secoué de 1 cm de part et d'autre, à une cadence réglable. Le frottement est réglable ; il vaut 0,1 kg/s au départ. Ce qu'on néglige : la masse du ressort.

3. **Carnet.**
   - De A1 : la règle « image suivante ».
   - De A2 : la flèche qui tourne ; la cadence du ressort seul, 6,32 rad/s.
   - De B1 : le frottement proportionnel à la vitesse.
   - De B2 : avec 0,1 kg/s, le facteur de qualité vaut 6,3.

4. **Pari.** « Le support bouge de 1 cm. La masse peut-elle bouger de plus de 1 cm ? »

5. **Mesure.** Le joueur règle trois cadences et relève l'amplitude de la masse une fois le mouvement installé. La cadence du milieu, 6,29 rad/s, est choisie tout près du sommet de la bosse.

   | Cadence du support | 2 rad/s | 6,29 rad/s | 10 rad/s |
   |---|---|---|---|
   | Amplitude de la masse | 1,1 cm | 6,3 cm | 0,7 cm |

6. **La page.**
   - **Scène 1, la règle.** Le ressort tire selon l'écart entre la masse et le support. Le frottement dépend de la vitesse à l'image présente, prise entre l'image d'avant et l'image d'après. Geste à la main : isoler l'image suivante, qui figure des deux côtés. Avec le pas de 0,05 s :
     $$x_{n+1} = \frac{2\,x_n - 0{,}975\,x_{n-1} - 0{,}1\,(x_n - s_n)}{1{,}025}.$$
     Une colonne pour le support, écrite avec `cos` ; une colonne pour la masse, sur 200 lignes. Le graphique montre un départ désordonné, puis un mouvement régulier. Le désordre du départ est divisé par 2,7 toutes les 2 s ; après 9,2 s (184 lignes), il en reste moins de 1 %.
   - **Scène 2, la courbe point par point.** Chaque feuille donne un seul point : une cadence, une amplitude. Le joueur a fait une feuille ; l'application refait le calcul pour les cadences qu'il choisit, et chaque résultat se pose sur un second graphique.

     | Cadence (rad/s) | 2 | 4 | 5,5 | 6 | 6,29 | 6,6 | 7,5 | 10 |
     |---|---|---|---|---|---|---|---|---|
     | Tableur (cm) | 1,11 | 1,64 | 3,53 | 5,49 | 6,42 | 5,55 | 2,32 | 0,68 |
     | Formule (cm) | 1,11 | 1,64 | 3,57 | 5,55 | 6,34 | 5,33 | 2,23 | 0,66 |

     Une bosse se dessine. Le tableur la place à 6,31 rad/s, haute de 6,4 cm.
   - **Scène 3, les trois flèches.** Une fois installé, le mouvement a le rythme du support. Avec la flèche de A2 : le rappel du ressort est une flèche de longueur $\omega_0^2 X$ ; le frottement, une flèche de longueur $2\lambda\,\Omega\,X$, en avance d'un quart de tour ; le changement de vitesse, une flèche de longueur $\Omega^2 X$, en avance d'un demi-tour. Leur somme est la flèche de la poussée. Geste à la main, par le carré de la diagonale :
     $$X = \frac{\omega_0^2\, s_0}{\sqrt{(\omega_0^2 - \Omega^2)^2 + (2\lambda\,\Omega)^2}} .$$
     La formule trace toute la courbe d'un coup, et passe par les points du tableur. Giac en cherche le sommet : `solve(diff((w0^2-W^2)^2+4*la^2*W^2,W)=0,W)` rend `list[0,-sqrt(-2*la^2+w0^2),sqrt(-2*la^2+w0^2)]`. La bosse est à 6,28 rad/s (la racine de 39,5 vaut 6,2849) et vaut 6,3 cm. Le tableur la plaçait à 6,31 : c'est l'écart de 0,4 % déjà mesuré en A1.
   - **Scène 4, le frottement.** Le joueur fait varier le frottement et regarde la courbe.

     | Frottement (kg/s) | 0,063 | 0,1 | 0,2 | 0,316 | 0,632 | 0,8 | 0,894 | 1,265 |
     |---|---|---|---|---|---|---|---|---|
     | Facteur de qualité | 10 | 6,3 | 3,2 | 2 | 1 | 0,79 | 0,71 | 0,5 |
     | Cadence de la bosse (rad/s) | 6,31 | 6,28 | 6,16 | 5,92 | 4,48 | 2,83 | 0 | — |
     | Hauteur de la bosse (cm) | 10,0 | 6,3 | 3,2 | 2,1 | 1,16 | 1,02 | 1,00 | — |

     La bosse s'abaisse et glisse vers les cadences lentes. À 0,894 kg/s elle a disparu : la masse ne bouge jamais plus que le support. La racine de la réponse de Giac le disait : elle n'existe que si $2\lambda^2 < \omega_0^2$, soit $Q > 1/\sqrt2$. À 1,265 kg/s, c'est la frontière de B1 : la masse seule n'oscille plus du tout.
   - **Scène 5, la surface.** Toutes ces courbes sont rangées l'une derrière l'autre : la cadence en largeur, le facteur de qualité en profondeur, l'amplitude en hauteur. Le joueur tourne l'objet. Une tranche mobile, liée au curseur du frottement, redonne la courbe de la scène 4. Une ligne suit le sommet des bosses ; elle descend, s'incurve vers les cadences lentes et s'arrête là où la bosse disparaît.

     | $Q$ \ cadence ÷ cadence propre | 0,5 | 0,8 | 0,9 | 1 | 1,1 | 1,5 | 2 |
     |---|---|---|---|---|---|---|---|
     | 0,5 | 0,80 | 0,61 | 0,55 | 0,50 | 0,45 | 0,31 | 0,20 |
     | 0,707 | 0,97 | 0,84 | 0,78 | 0,71 | 0,64 | 0,41 | 0,24 |
     | 1 | 1,11 | 1,14 | 1,09 | 1,00 | 0,89 | 0,51 | 0,28 |
     | 2 | 1,26 | 1,86 | 2,05 | 2,00 | 1,70 | 0,69 | 0,32 |
     | 5 | 1,32 | 2,54 | 3,82 | 5,00 | 3,29 | 0,78 | 0,33 |
     | 10 | 1,33 | 2,71 | 4,76 | 10,00 | 4,22 | 0,79 | 0,33 |

7. **Épreuve.** Avec un frottement de 0,316 kg/s, le joueur prévoit par la formule où sera la bosse et sa hauteur : 5,92 rad/s et 2,1 cm. Puis il lance le tableur à cette cadence. Seconde question : quel frottement faut-il pour que la masse ne dépasse jamais le support ? 0,894 kg/s.

8. **Trouvaille.** Poussée à un rythme régulier, la masse finit par prendre ce rythme. Elle répond le plus près de son rythme propre, d'autant plus fort que le frottement est faible, et plus du tout au-delà d'un certain frottement. Noms : *régime transitoire*, *régime permanent*, *résonance*.

9. **Carte souvenir.** La surface, vue de trois quarts.
   - **« Vrai ou légende ? » La masse répond le plus quand on la pousse exactement à son rythme propre.** *Légende.* Avec 0,1 kg/s, la bosse est à 6,28 rad/s pour un rythme propre de 6,32. Avec 0,632 kg/s, elle est à 4,48.

10. **Porte.** « Deux horloges sur la même planche : chacune secoue le support de l'autre. »

**Valeurs.** Amplitudes de l'étape 5 : **lues** sur le montage. Colonne de la scène 1 : **calculée** par le joueur. Points de la scène 2 : **calculés par l'application**. Bosses de la scène 4 : **calculées** par la formule. 4 N/m, 100 g, 1 cm, les frottements : **admis**.

**Ce qu'on admet.** Le frottement proportionnel à la vitesse. Le mouvement installé a le rythme du support : le tableur le montre, la station ne le démontre pas.

**Ce que j'ai écarté.** Une règle plus simple, où le frottement utilise la vitesse entre l'image d'avant et l'image présente. Au pas de 0,05 s, elle place la bosse à 6,39 rad/s et donne 5,10 cm au lieu de 5,55 à 6 rad/s. L'écart est trop grand pour être comparé honnêtement à la formule.

**Prototype.** Cette station est codée depuis le 23 novembre 2026, sur la branche `analytique-a2-b3` du dépôt du jeu (voir son `LISEZ-MOI.md`). Elle s'ouvre par la liste des épisodes, rubrique « À l'essai », ou par l'adresse `#b3`. Écarts avec ce scénario :

- dans l'accroche, le joueur tient le support par un curseur, et la masse est calculée en direct ;
- la mesure montre le mouvement déjà installé ; deux butées donnent l'amplitude ;
- la feuille du joueur a 200 lignes, dont les deux premières images de la masse sont données (0 et 0,05 cm). Sur ses cinquante dernières lignes, la masse va à 6,32 cm. Pour les points de la courbe, l'application prolonge la feuille à trente secondes (6,42 cm à 6,29 rad/s) ;
- le curseur du frottement a huit crans ;
- la surface est dessinée par projection, sans moteur en volume ;
- dans l'épreuve, les deux prévisions sont vérifiées sur un graphique : le point du tableur refait par l'application, puis la courbe et la ligne du support ;
- le carnet admet ce qu'apportent B1 et B2, qui ne sont pas construites.

**Points fragiles.**
- Une feuille de 200 lignes sur un téléphone.
- La surface demande un axe du facteur de qualité gradué en rapports (0,5 ; 1 ; 2 ; 5 ; 10), sinon les faibles valeurs sont écrasées.
- Les trois flèches remplacent ici l'exponentielle complexe de B2. La station devient accessible juste après A2 et B1, sans nombres complexes. C'est un changement par rapport à `PARCOURS-ANALYTIQUE.md`, à valider.

## 6. Où le volume sert

Un objet en volume est plus difficile à lire qu'un graphique plat, sur un téléphone surtout. Je propose une règle : le volume n'arrive qu'après que le joueur a construit lui-même deux ou trois tranches à plat ; on peut toujours le tourner ; une tranche mobile redonne toujours la courbe connue.

Quatre objets passent cette règle. Chacun est une courbe ou une surface donnée par une formule.

| Station | Objet | Ses trois axes | Ce qu'on voit en le tournant |
|---|---|---|---|
| B3 | la surface de la résonance | cadence, facteur de qualité, amplitude | la crête qui s'abaisse et s'arrête |
| B2 | le tire-bouchon qui se resserre | temps, position, vitesse | vu de côté, le cosinus qui fond ; vu de face, la spirale ; c'est la flèche qui rétrécit |
| D3 | le paysage du compteur | deux images libres, la valeur du compteur | un creux dont le fond est le vrai voyage ; pour le ressort, le creux devient un col quand le voyage dure plus de 0,47 s avec trois tranches (0,497 s avec des tranches fines) |
| E1, E2 | le relief de l'énergie du pendule | angle, élan, énergie | des cuvettes séparées par des cols ; les lignes de niveau sont les courbes du portrait, et la frontière passe par les cols |

Ailleurs, je ne mettrais pas de volume : de A1 à A5 et en C1, tout se lit sur des graphiques plats, et le double pendule de D2 bouge dans un plan.

Côté technique, le jeu utilise déjà three.js pour ses scènes en volume. Rien n'est à ajouter. Le prototype de B3 n'en a pas eu besoin : sa surface est faite de courbes projetées sur l'écran par un petit calcul, comme le dessin montré à Jérôme.

## 7. Décisions à valider

Le 23 novembre 2026, après avoir vu la surface de la résonance, Jérôme a répondu : « le graphique sur le facteur de qualité est très bien, continue avec les parcours A2 et B3 ». Les décisions 5 et 6 sont donc tranchées : la surface est retenue, et A2 puis B3 sont codées. Les décisions 1 à 4 sont appliquées dans ces deux prototypes, sans avoir été validées une à une.

1. La démarche de la section 1 devient la règle de toutes les stations.
2. Le tableur s'enrichit comme en section 3.
3. Les deux retouches d'histoire de la section 2.
4. B3 se fait avec les trois flèches, sans nombres complexes, et peut rejoindre la route courte après A2.
5. Le volume est réservé aux quatre objets de la section 6, en commençant par la surface de la résonance.
6. La prochaine station à coder. Je vois deux candidates : A2, qui demande seulement `cos` et `racine` dans le tableur, ou B3, qui demande davantage (feuille longue, calculs répétés, volume) mais donne le graphique que Jérôme veut voir.

## 8. Vérifié, non vérifié

**Vérifié sur une source le 23 novembre 2026** (extraits de recherche, pages non lues en entier) : Newton classe trois sortes d'équations différentielles dans un texte de 1671 ; les équations différentielles se développent avec Leibniz et les Bernoulli à partir des années 1680 ; la méthode d'Euler paraît dans les *Institutiones calculi integralis* (1768-1770) ; son erreur à un instant donné est proportionnelle au pas.

**Déjà vérifié dans le parcours** : Euler 1743 ; Euler et la résonance (écrit en 1739, publié en 1750, le rapport de Krafft) ; Störmer 1907 et Verlet 1967 (station E3).

**Non vérifié, à ne pas intégrer en l'état :**

- le lieu où Euler écrit en 1739. Le résumé de B3 ne donne que l'année ;
- les pastilles étymologiques de B3 : *résonance*, *transitoire*, *permanent* ;
- l'image de la carte souvenir ;
- la lisibilité d'une surface en volume sur un téléphone. Rien n'a été essayé.

**Vérifié par le calcul** (`nombres_fil.py`) : tous les nombres des sections 2, 4, 5 et 6.

**Corrigé le 23 novembre 2026, en codant B3.** La bosse du montage est à 6,28 rad/s, et non 6,29 : la racine de 39,5 vaut 6,2849, et le script l'affichait avec trois décimales (6,285), que j'avais arrondies une seconde fois. De même 4,48 rad/s, et non 4,47, pour un frottement de 0,632 kg/s. Les tests du jeu vérifient maintenant ces arrondis.

## 9. Sources

Lues le 23 novembre 2026, par extraits.

- Naissance des équations différentielles : https://ems.press/journals/owr/articles/765 ; https://en.wikipedia.org/wiki/Differential_equation ; https://www.taylorfrancis.com/chapters/mono/10.1201/b17889-5/traditional-first-order-differential-equations-stephen-wirkus-randall-swift
- Méthode d'Euler : https://en.wikipedia.org/wiki/Euler_method ; https://arxiv.org/pdf/2306.13031
- Le reste : voir `PARCOURS-ANALYTIQUE.md` (section 12) et `PARCOURS-ANALYTIQUE-E1-E3.md` (section 7).
