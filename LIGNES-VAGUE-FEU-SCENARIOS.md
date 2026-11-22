# Lignes de la vague et du feu — scénarios complets de V1, V2, F2 et F5

Rédigé le 22 novembre 2026 par Claude (interface web), à partir de `LIGNE-ONDES.md`, `LIGNE-CHALEUR.md`, `CADRAGE.md` et du modèle de `LIGNES-COURANT-EAU-SCENARIOS.md`.
État : **proposition, à valider par Jérôme.** Ce document ne contient aucun code.

Lecture prise de la demande du 22 novembre (« regarde les lignes la vague, le feu, pour avancer ») : « le feu » est la ligne de la chaleur (`LIGNE-CHALEUR.md`), non « les arts du feu ». Chaque document de base recommandait un premier scénario détaillé : V2 puis V1 pour la vague, F5 puis F2 pour le feu. Ce sont ces quatre épisodes qui sont écrits ici.

Depuis, le même jour, Jérôme a demandé **le code de la ligne de la vague** : V1 et V2 sont codés d'après ce document, sur la branche `ligne-vague`. Le feu reste au niveau du scénario.

---

## 0. Résumé en douze lignes

1. Quatre épisodes portés au niveau du scénario complet : les onze étapes de la matrice, les valeurs et leur origine, ce qu'on admet, une carte souvenir sourcée.
2. Tous les nombres ont été recalculés avec python3, par simulation pas à pas quand il le fallait (section 1). Les scripts sont dans `essai-scripts` : `vague_feu_nombres.py`, `vague_feu_essais2.py`.
3. Les commandes Giac dont ces épisodes ont besoin ont été essayées dans le Giac du projet : elles passent toutes (section 2.3).
4. **V2, un résultat d'essai** : chronométrée sur le sommet de la bosse, une secousse brève (une demi-seconde) donne 12,1 cm/s, 4 % sous la formule ; un geste lent de 2 s donne 12,65 cm/s, la formule exacte. L'écart de 12,4 contre 12,6 relevé dans `LIGNE-ONDES.md` vient de là. Le scénario prévoit donc un **poussoir** au geste calibré.
5. **V2, une idée simple trouvée en route** : la secousse met toujours $\sqrt{m/k}$ pour passer d'une masse à la suivante (0,158 s). C'est la période de l'épisode 3b divisée par $2\pi$.
6. **V1** : les nombres du document de base sont confirmés (4,2 s, 8,4 s, 0,993 s, 0,889 s). Une précision : l'énergie se partage en trois, car le petit ressort en porte jusqu'à 11 %.
7. **F2, un résultat d'essai qui contraint l'écran** : des billes qui se cognent poussent plus fort que la formule, parce qu'elles ont une taille. Avec 100 billes de rayon 2 % du côté, l'écart est de 34 %, et diviser la boîte par deux multiplie la poussée par 2,8 au lieu de 2. Il faut des billes petites : 50 billes de rayon 1 % donnent 6 % d'écart, et la loi se voit.
8. **F2, un fait vérifié qui manquait** : Joule a calculé en 1848 la vitesse des particules de l'hydrogène, 6 055 pieds par seconde à 0 °C, soit 1 846 m/s. Le calcul du défi donne 1 839 m/s.
9. **F5** : le dispositif proposé reprend les nombres de Joule arrondis (deux poids de 13 kg, 1,6 m, vingt descentes) ; l'eau gagne 0,325 °C, « un tiers de degré ».
10. Cartes « vrai ou légende ? » vérifiées : Huygens accuse d'abord l'air (V1) ; Lagrange a vingt-trois ans (V2) ; le mémoire de Waterston jugé absurde en 1845 (F2) ; le thermomètre du voyage de noces de Joule, récit fragile (F5).
11. Pastilles : sept mots vérifiés dans le Dictionnaire de l'Académie française, neuvième édition. Le TLF n'a pas pu être ouvert ce jour (section 7).
12. Treize décisions sont posées à Jérôme, chacune avec une recommandation (section 8).

---

## 1. Nombres recalculés (python3, 22 novembre 2026)

Objets du joueur : masse de 100 g, ressort de 4 N/m. Valeurs admises : $g = 9{,}81$ N/kg ; eau : 4 186 J par kilogramme et par degré ; une atmosphère : 101 325 Pa ; masses volumiques à 0 °C : air 1,293, dihydrogène 0,0899, dioxygène 1,429 kg/m$^3$.

### 1.1 V2, la file de ressorts

Masses de 100 g tous les 2 cm, ressorts de 4 N/m. Règle des voisins appliquée pas à pas (pas de 0,5 ms). La première masse suit un geste lisse de 2 s ; le chronomètre va du passage du sommet au repère 5 à son passage au repère 15 (dix intervalles, 20 cm).

| Cas | Durée lue | Célérité | Formule $a\sqrt{k/m}$ |
|---|---|---|---|
| 4 N/m, 100 g | 1,58 s | 12,65 cm/s | 12,65 |
| le même, poussé deux fois plus fort | 1,58 s | 12,65 cm/s | 12,65 |
| 8 N/m, 100 g | 1,14 s | 17,6 cm/s | 17,89 |
| 16 N/m, 100 g | 0,80 s | 25,1 cm/s | 25,30 |
| 4 N/m, 25 g | 0,80 s | 25,1 cm/s | 25,30 |
| 16 N/m, 25 g | 0,40 s | 50,6 cm/s | 50,60 |
| 4 N/m, 100 g, trente intervalles (60 cm) | 4,81 s | 12,5 cm/s | 12,65 (4,74 s) |

- Un pas de la file : $\sqrt{m/k} = 0{,}158$ s par intervalle, quel que soit l'écart entre les masses.
- Carré caché : la célérité au carré vaut 160, 311 et 631 (cm/s)$^2$ pour 4, 8 et 16 N/m ; elle double quand la raideur double, à 3 % près.
- Geste bref (0,5 s) : 1,65 s pour dix intervalles, soit 12,1 cm/s ; la bosse s'aplatit en route (hauteur 0,71 au repère 5, 0,57 au repère 15, 0,46 au repère 35).

### 1.2 V1, deux masses reliées

Deux masses de 100 g, deux ressorts de 4 N/m, un petit ressort de 0,5 N/m entre elles.

| Grandeur | Calcul | Résultat |
|---|---|---|
| période, les deux du même côté | $2\pi\sqrt{m/k}$ | 0,993 s (dix allers-retours : 9,93 s) |
| période, en sens opposés | $2\pi\sqrt{m/(k+2k')}$ | 0,889 s (dix allers-retours : 8,89 s) |
| raideur sentie en sens opposés | $4 + 2 \times 0{,}5$ | 5 N/m |
| fréquences | | 1,007 Hz et 1,125 Hz |
| écart des fréquences | | 0,119 Hz |
| tout le mouvement est à droite | calcul pas à pas : la masse de droite atteint 1,99 cm sur 2 | 4,2 s |
| il est revenu à gauche | $1 / 0{,}119$ | 8,4 s |
| énergie au lâcher (2 cm) | $\tfrac12 \times 4 \times 0{,}02^2 + \tfrac12 \times 0{,}5 \times 0{,}02^2$ | 0,90 mJ, dont 0,10 dans le petit ressort |
| avec un petit ressort de 1 N/m | | 0,811 s en sens opposés ; passage en 2,2 s, retour en 4,4 s |

### 1.3 F5, le poids qui chauffe l'eau

| Grandeur | Calcul | Résultat |
|---|---|---|
| hauteur pour qu'1 kg chauffe 1 kg d'eau de 1 °C | $c / g$ | 427 m |
| la valeur de Joule, 772 pieds-livres par livre et par °F | conversion | 4 154 J par kg et par °C, 0,8 % sous 4 186 |
| dispositif proposé : 26 kg, 1,6 m | une descente | 408 J ; l'eau (6 kg) gagne 0,016 °C |
| | cinq, dix, vingt descentes | 0,081 ; 0,162 ; 0,325 °C |
| pente de la droite | | 0,040 °C par kilojoule |
| le ressort de l'épisode 5, 3,2 mJ, dans 100 g d'acier | acier : 460 J par kg et par °C (admis) | 0,00007 °C |
| une cascade de 100 m | $g\,h / c$ | 0,23 °C |
| Rumford relu par Joule | $4\,950\,000 / (26{,}58 \times 180)$ | 1 034, trop grand de 34 % |

### 1.4 F2, les billes de Bernoulli

| Grandeur | Calcul | Résultat |
|---|---|---|
| vitesse des billes de l'air à 0 °C | $\sqrt{3P/\rho}$ | 485 m/s (1 746 km/h) |
| dihydrogène | | 1 839 m/s |
| dioxygène | | 461 m/s |
| Joule, 1848 : 6 055 pieds par seconde | $6055 \times 0{,}3048$ | 1 846 m/s |
| une bille, couloir de 2 m, 4 m/s | $v / 2L$ | 1 choc par seconde sur un mur |

Boîte plate de 20 cm de côté, billes de 1 g qui se cognent sans rien perdre, mesures de 40 à 60 s :

| Cas | Chocs par seconde | Poussée | Formule $N m v^2 / 2L$ | La valeur tremble |
|---|---|---|---|---|
| 50 billes, 1 m/s, rayon 2 mm | 74 | 0,133 N | 0,125 (+6 %) | ± 6 % sur 1 s, ± 1 % sur 10 s |
| les mêmes, boîte réduite à 10 cm | 155 | 0,271 N | 0,250 (+8 %) | ± 4 % sur 1 s |
| les mêmes, à 2 m/s | 149 | 0,521 N | 0,500 (+4 %) | ± 4 % sur 1 s |
| 100 billes, rayon 2 mm | 152 | 0,269 N | 0,250 (+8 %) | ± 3 % sur 1 s |
| 100 billes, rayon 4 mm | 191 | 0,334 N | 0,250 (+34 %) | |
| les mêmes, boîte réduite à 10 cm | 525 | 0,925 N | 0,500 (+85 %) | |
| 20 billes, rayon 2 mm | 28 | 0,050 N | 0,050 | ± 15 % sur 1 s, ± 3 % sur 10 s |

La vitesse quadratique moyenne ne bouge pas pendant la mesure (1,000 m/s) : les chocs redistribuent les vitesses, ils ne changent pas leur carré moyen.

---

## 2. Ce que les essais ont appris

### 2.1 Chronométrer une secousse (V2)

- Le repère doit réagir au **sommet** de la bosse. Un seuil fixe ferait arriver plus tôt une secousse plus forte, et le pari recevrait une réponse fausse.
- La file a un grain. Une secousse brève s'y déforme : elle s'aplatit, laisse des rides derrière elle, et son sommet prend du retard. Un geste de 2 s (une bosse longue de douze intervalles) voyage sans se déformer.
- D'où deux manières de lancer : le **doigt**, libre, pour voir ; le **poussoir**, qui refait toujours le même geste de 2 s, pour mesurer.
- La course s'arrête quand la secousse atteint le bout de la file. Ce qui s'y passe (elle revient) est gardé pour V3.

### 2.2 La taille des billes (F2)

La formule vaut pour des billes sans épaisseur. Des disques réels occupent de la place : les centres ne s'approchent pas des murs à moins d'un rayon, et les billes se gênent. L'écart grandit quand on serre la boîte, ce qui fausse le geste central de l'épisode (« boîte deux fois plus petite, poussée double »). Avec 50 billes dont le rayon vaut 1 % du côté, la poussée passe de 0,133 à 0,271 N (2,04 fois) et les chocs de 74 à 155 par seconde (2,09 fois) : la loi se voit, et l'écart qui reste est à dire.

C'est un cas où la simulation est plus vraie que la formule : les molécules réelles ont une taille. L'épisode peut en faire une porte fermée (« les gaz réels »).

### 2.3 Giac

Essayé dans le Giac du projet (`essai-scripts/giac_vague_feu.py`), le 22 novembre 2026 :

- `convert((2_cm)*sqrt((4_(N/m))/(100_g)),_(cm/s))` rend `12.6491106407_(cm/s)` ; les trois mauvaises combinaisons sont refusées, et `mksa` dit ce qu'elles valent : `_(m*s)`, `_(m*s^-2.0)`, `_(s^-1.0)` ;
- `convert(2*pi*sqrt((100_g)/((4_(N/m))+2*(0.5_(N/m)))),_s)` rend `0.888576587632_s` ; `simplify(subst(2*pi*sqrt(m/k),k=k+2*kp)-2*pi*sqrt(m/(k+2*kp)))` rend `0` ;
- `solve(m*g*h=c*M*dT,h)` rend `list[M*c*dT/(g*m)]` ; la hauteur de 427 m sort en mètres, avec des kelvins pour les degrés ;
- `convert(772*(1_ft)*(1_lbf)/((1_lb)*(1_Rankine)),_(J/(kg*K)))` rend `4153.60739203_(J/(kg*K))` : Giac convertit seul la valeur de Joule ;
- `convert((1_Pa)*(1_m^3),_J)` rend `1.0_J` ; `solve(P=rho*v^2/3,v)` rend deux racines, dont on garde la positive ; `convert(sqrt(3*(101325_Pa)/(1.293_(kg/m^3))),_(m/s))` rend `484.863699842_(m/s)`.

---

## 3. V1 — Deux horloges qui s'accordent (La Haye, 1665)

1. **Accroche** : La Haye, février 1665. Christiaan Huygens, légèrement souffrant, garde la chambre. Deux de ses horloges à pendule, faites pour donner l'heure en mer, pendent côte à côte. Il dérange leurs balanciers ; une demi-heure plus tard, ils battent de nouveau ensemble, en sens opposés. Le 26 février, il l'écrit à son père et parle d'une « sympathie ». Geste d'accroche : le joueur écarte une masse, et voit l'autre se mettre en mouvement.
2. **Dispositif** : deux masses de 100 g sur la table sans frottement de l'épisode 5, chacune tenue à un mur par un ressort de 4 N/m ; un petit ressort de 0,5 N/m les relie. Ce qu'on néglige : les frottements. À la maison : deux pendules de même longueur (une clé au bout d'une ficelle) accrochés à une ficelle tendue entre deux dossiers de chaises.
3. **Échauffement** : (1) on coupe un ressort en deux moitiés égales et on suspend la même masse à l'une d'elles : s'allonge-t-elle autant, deux fois plus, ou deux fois moins ? (sème l'idée) ; (2) une masse de 100 g oscille au bout du ressort de 4 N/m ; on le remplace par un ressort plus raide : l'aller-retour dure-t-il plus, ou moins longtemps ? ; (3) on pousse quelqu'un sur une balançoire : à quel moment faut-il pousser pour qu'il monte plus haut ?
4. **Pari** : on écarte la masse de gauche de 2 cm et on la lâche, l'autre étant immobile. La masse de droite reste-t-elle immobile, tremble-t-elle un peu, ou finit-elle par prendre tout le mouvement ?
5. **Manipulation** : en 4,2 s, tout le mouvement est passé à droite ; en 8,4 s, il est revenu. Une jauge d'énergie à trois parts (gauche, petit ressort, droite) garde la même longueur : 0,90 mJ. Puis le joueur cherche les lâchers où rien ne s'échange. Il y en a deux : les deux masses du même côté (dix allers-retours en 9,93 s), ou en sens opposés (8,89 s).
6. **Flèches** : en sens opposés, à 2 cm, chaque masse est tirée par son ressort (0,08 N) et par le petit ressort, étiré de 4 cm (0,02 N). Du même côté, la flèche du petit ressort est nulle. En sens opposés, le milieu du petit ressort ne bouge pas : chaque masse n'en sent qu'une moitié, deux fois plus raide.
7. **Formule** : le joueur remplace $k$ par $k + 2k'$ dans la formule de l'épisode 3b :

   $$T = 2\pi\sqrt{\dfrac{m}{k + 2k'}}$$

   Giac vérifie la substitution et donne 0,889 s.
8. **Défi** : (1) le va-et-vient du mouvement : les deux façons d'osciller ont pour fréquences 1,007 et 1,125 Hz ; leur écart, 0,119 Hz, est le nombre d'allers-retours du mouvement par seconde, soit un tous les 8,4 s. (2) Avec un petit ressort de 1 N/m, le mouvement passe-t-il plus vite ? Le joueur prévoit (0,811 s ; passage en 2,2 s), puis vérifie.
9. **Trouvaille** : couplage, battements, les deux façons d'osciller ensemble (en phase, en opposition). De l'énergie voyage sans que rien ne change de place.
10. **Carte souvenir** : la lettre du 26 février 1665 ; la barre posée sur deux dossiers de chaises.
    - **« Vrai ou légende ? » Huygens a compris tout de suite que la barre portait la sympathie.** *Légende.* Dans sa lettre, il accuse d'abord un mouvement imperceptible de l'air. Il conclut ensuite, par l'expérience, que c'est le support commun.
    - Bonus : une équipe de Georgia Tech a refait l'expérience (article de 2002) avec des horloges reconstruites et des lasers. Les balanciers finissent toujours en sens opposés ; avec une planche trop légère, l'un des deux s'arrête. Les caisses de Huygens étaient lestées de plomb pour tenir en mer : ce lest a donné le bon rapport de masses.
11. **Porte** : « Deux masses se passent le mouvement. Et s'il y en avait cent, à la file ? »

**Valeurs.**

| Valeur | Origine |
|---|---|
| durées (4,2 s ; 9,93 s ; 8,89 s) | **lues** au chronomètre |
| périodes | **calculées** (durée divisée par dix) |
| énergies | **calculées** par l'application, à partir des positions et des vitesses |
| forces à 2 cm | **calculées** ($k\,x$) |
| 100 g, 4 N/m, 0,5 N/m | **admises** (les objets du jeu) |

**Ce qu'on admet.** Les horloges de Huygens ont un moteur et des frottements : c'est pour cela qu'elles finissent par s'accorder. Nos deux masses n'ont ni l'un ni l'autre : elles se passent le mouvement sans fin. La synchronisation reste une porte fermée.

**Points fragiles.** La jauge à trois parts est plus chargée que les deux jauges prévues. Le défi des fréquences prépare V5 (440 et 444 Hz), mais allonge l'épisode.

---

## 4. V2 — La file de ressorts (Bâle, 1727)

1. **Accroche** : Bâle, octobre 1727. Jean Bernoulli écrit à son fils Daniel, à Saint-Pétersbourg : il a étudié une corde sans masse, chargée de masses égales placées à distances égales. On sait calculer une masse tirée par ses deux voisines ; on ne sait pas encore calculer une corde. Geste d'accroche : le joueur secoue du doigt la première masse d'une file, et la bosse s'en va.
2. **Dispositif** : trente masses de 100 g, une tous les 2 cm, reliées par des ressorts de 4 N/m. Elles bougent en travers de la file. Deux repères (masses 5 et 15, à 20 cm l'une de l'autre) et un chronomètre, qui part quand le sommet passe au premier repère et s'arrête au second. Un poussoir refait toujours le même geste, en 2 s, doux ou fort. Ce qu'on néglige : les frottements. À la maison : un ressort-jouet posé au sol ; une ola à plusieurs.
3. **Échauffement** : (1) dans l'épisode 3b, une seule combinaison de la masse et de la raideur donnait des secondes : laquelle ? ; (2) dans un stade, la ola fait le tour des tribunes : un spectateur a-t-il changé de place ? (sème l'idée) ; (3) dans l'épisode V1, on lâche une masse reliée à une autre : que devient son mouvement ?
4. **Pari** : on pousse la première masse deux fois plus fort. La secousse arrive-t-elle au second repère plus tôt, au même instant, ou plus tard ?
5. **Manipulation** : 1,58 s, que la poussée soit douce ou forte : 20 cm en 1,58 s, soit 12,7 cm/s. Avec des ressorts de 16 N/m, 0,80 s ; avec des masses de 25 g, 0,80 s ; avec les deux, 0,40 s. Quatre fois plus raide, deux fois plus vite : encore un carré caché.
6. **Flèches, la règle des voisins** : le temps arrêté, le joueur touche une masse et voit sa flèche. Elle pointe vers le milieu de ses deux voisines, et elle est d'autant plus longue que la masse en est loin. Une masse alignée avec ses voisines, même sur une pente, n'a pas de flèche : seul le pli compte. À l'avant de la bosse, les flèches montent ; à l'arrière, elles descendent : la bosse se refait devant et s'efface derrière.
7. **Formule** : par les unités, comme dans l'épisode 3b. Avec l'écart $a$, la raideur $k$ et la masse $m$, une seule combinaison donne des mètres par seconde :

   $$v = a\,\sqrt{\dfrac{k}{m}}$$

   Les unités ne voient pas un nombre caché devant ; la mesure le donne : 12,7 mesuré, 12,65 calculé. Cette fois, le nombre vaut 1. Autre lecture : la secousse met $\sqrt{m/k}$, soit 0,158 s, pour passer d'une masse à la suivante.
8. **Défi** : (1) prévoir : en combien de temps la secousse franchit-elle trente intervalles (60 cm) ? 4,74 s par la formule ; le chronomètre donne 4,81 s. (2) Quel ressort faut-il pour aller deux fois plus vite ? 16 N/m.
9. **Trouvaille** : onde, célérité, milieu, onde transversale, onde longitudinale ; un transport d'énergie sans transport de matière. **Deux sens** : on peut déplacer la première masse en travers de la file, ou le long ; la secousse voyage dans les deux cas.
10. **Carte souvenir** : les lettres d'octobre et de décembre 1727 ; des extraits paraissent dans le volume de l'Académie de Saint-Pétersbourg pour 1727, sorti en 1729.
    - **« Vrai ou légende ? » Celui qui a fait passer la file de masses à la corde continue avait vingt-trois ans.** *Vrai.* En 1759, à Turin, Joseph-Louis Lagrange, né en janvier 1736, publie deux mémoires sur le son : il part d'une corde faite de points, et fait grandir leur nombre sans fin.
    - Bonus : la ola a été mesurée. En 2002, trois physiciens ont étudié quatorze olas filmées dans des stades de plus de 50 000 places : environ 12 m/s, soit vingt sièges par seconde, le plus souvent dans le sens des aiguilles d'une montre, lancées par quelques dizaines de personnes. Une ola n'est pas une file de ressorts : personne n'y est tiré par ses voisins, chacun décide de se lever.
11. **Porte** : « Et si les masses étaient si serrées qu'on ne les distinguait plus ? » Seconde porte, fermée : « Que fait la secousse quand elle arrive au bout ? »

**Valeurs.**

| Valeur | Origine |
|---|---|
| durée entre les repères | **lue** au chronomètre |
| distance entre les repères | **comptée** (dix intervalles de 2 cm) |
| célérité | **calculée** (distance divisée par durée) |
| célérité par la formule | **calculée**, vérifiée par Giac |
| 100 g, 4 N/m, 2 cm | **admises** (les objets du jeu) |

**Ce qu'on admet.**

- Chaque ressort tire en proportion de l'écart en travers. C'est vrai pour des ressorts déjà bien tendus ; pour un ressort à peine tendu, la secousse en travers irait moins vite que la secousse en long.
- Les mouvements restent petits.
- La formule est exacte pour une bosse longue devant l'écart entre les masses. Une secousse très brève se déforme et son sommet prend du retard : 12,1 cm/s pour un geste d'une demi-seconde.
- Une vraie file s'arrête : on néglige les frottements.

**Points fragiles.** Dix minutes : les flèches et la formule peuvent devenir un V2b. Le chronométrage par le sommet demande que rien ne revienne du bout pendant la mesure.

---

## 5. F2 — Les billes de Bernoulli (Strasbourg, 1738)

Depuis la décision « les billes d'abord », F2 est le premier épisode qui porte le modèle.

1. **Accroche** : 1738. Daniel Bernoulli publie à Strasbourg l'*Hydrodynamica*. Dans la dixième section, il imagine l'air fait d'innombrables particules en mouvement rapide ; leurs chocs tiennent un piston chargé d'un poids. L'idée est oubliée pendant des décennies. Daniel est le fils à qui Jean écrivait en 1727 (V2).
2. **Dispositif** : une boîte plate de 20 cm de côté, 50 billes de 1 g qui se cognent sans rien perdre, un piston que l'on règle, un compteur de chocs, un réglage de la vitesse. La poussée est mesurée sur dix secondes, et c'est annoncé. Ce qu'on admet : des billes dures, qui ne s'attirent pas et ne pèsent pas.
3. **Échauffement** : (1) une balle frappe un mur à 3 m/s et repart à 3 m/s dans l'autre sens : de combien sa vitesse a-t-elle changé ? ; (2) une bille fait des allers-retours dans un couloir de 2 m, à 4 m/s : combien de fois par seconde frappe-t-elle le mur de droite ? ; (3) dans le tube de Boyle, le volume de l'air est divisé par 2 : la pression est multipliée par ?
4. **Pari** : on double la vitesse de toutes les billes. La poussée sur le piston reste-t-elle la même, double-t-elle, ou quadruple-t-elle ?
5. **Manipulation** : boîte deux fois plus petite : 74 puis 155 chocs par seconde, 0,133 puis 0,271 N. C'est la loi de F1, retrouvée. Vitesse double : 149 chocs par seconde, et 0,521 N : chaque choc frappe deux fois plus fort, et il y en a deux fois plus. Avec 20 billes, la valeur saute de 15 % d'une seconde à l'autre : la valeur lue est une moyenne, et il faut le dire.
6. **Flèches** : une flèche de vitesse par bille. Au choc, la flèche se retourne ; le piston reçoit un petit coup. La poussée est la somme de ces coups.
7. **Formule** : en mots, puis

   $$P\,V = \tfrac{1}{3}\,N\,m\,v^2$$

   Au niveau « prouver », dans un cube : une bille frappe la même paroi une fois par aller-retour ; un tiers du carré de la vitesse va dans chaque direction. Il n'y a que des produits et des quotients.
8. **Défi** : la vitesse de billes que personne ne voit. Comme $N\,m$ est la masse du gaz, $v = \sqrt{3P/\rho}$ : un baromètre et une balance suffisent. Pour l'air à 0 °C, 485 m/s ; pour le dihydrogène, 1 839 m/s. Joule a fait ce calcul en 1848 et trouvé 6 055 pieds par seconde, soit 1 846 m/s.
9. **L'enveloppe scellée** : Bernoulli pense aussi que chauffer un gaz, c'est accélérer ses particules. Le pari du joueur part dans une enveloppe « à ouvrir en 1857 » (F6).
10. **Trouvaille** : un modèle ; la pression expliquée ; le mot « gaz ».
11. **Carte souvenir** :
    - **« Vrai ou légende ? » En 1845, la Royal Society a reçu la même idée et l'a jugée absurde.** *Vrai.* John James Waterston envoie un mémoire sur des milieux faits de molécules libres et élastiques en mouvement. Un rapporteur écrit que ce n'est « nothing but nonsense ». Le mémoire est imprimé en 1892, quarante-sept ans plus tard, grâce à Lord Rayleigh ; Waterston est mort en 1883.
12. **Porte** : « Les billes ne s'arrêtent jamais. Que leur arrive-t-il quand on chauffe la boîte ? »

**Valeurs.**

| Valeur | Origine |
|---|---|
| chocs par seconde | **comptés** |
| poussée | **lue**, moyenne sur dix secondes ; elle tremble |
| vitesse des billes de la boîte | **admise** (réglée par le joueur) |
| pression de l'air, masse volumique | **admises** (baromètre, balance) |
| vitesse des billes de l'air | **calculée**, vérifiée par Giac |

**Ce qu'on admet.** Une molécule n'est pas une bille dure. La boîte est plate : la formule y porte un demi au lieu d'un tiers. Les billes n'ont pas toutes la même vitesse : la formule parle d'un carré moyen. Les billes ont une taille : dans la boîte du jeu, la poussée dépasse la formule de 6 %.

**Points fragiles.** La taille des billes sur un téléphone (section 2.2). L'ordre de jeu : l'échauffement 3 suppose F1.

---

## 6. F5 — Le poids qui chauffe l'eau (Manchester, 1845-1850)

1. **Accroche** : Salford, près de Manchester. James Joule, fils de brasseur, mesure depuis des années ce que le mouvement donne de chaleur. En 1845, il décrit une roue à palettes qui brasse de l'eau ; en 1850 paraît son mémoire sur l'équivalent mécanique de la chaleur. Ses thermomètres, faits en 1844, lui permettent, dit-il, de lire le deux-centième de degré Fahrenheit. Geste d'accroche : se frotter les mains.
2. **Dispositif** : deux poids de plomb de 13 kg descendent de 1,6 m et font tourner des palettes dans un récipient isolé qui compte pour 6 kg d'eau. On les remonte et on recommence. Un thermomètre très fin, avec une loupe. Ce qu'on admet : rien ne fuit ; les poids arrivent au sol sans vitesse.
3. **Échauffement** : (1) un poids de 10 N descend de 2 m : quelle énergie a-t-il cédée ? ; (2) il faut une certaine énergie pour chauffer 1 kg d'eau de 1 °C : combien de fois plus pour chauffer 3 kg de 2 °C ? ; (3) dans la boîte à billes de l'épisode F2, d'où vient la poussée sur le piston ?
4. **Pari** : de quelle hauteur faut-il laisser descendre 1 kg pour chauffer 1 kg d'eau de 1 °C : 4 m, 40 m, ou 400 m ?
5. **Manipulation** : une descente cède 408 J et l'eau gagne 0,016 °C ; cinq descentes, 0,081 ; dix, 0,162 ; vingt, 0,325 °C. Le graphique de l'échauffement en fonction de l'énergie cédée est une droite passant par l'origine.
6. **Flèches** : le poids (255 N pour les deux) descend sans prendre de vitesse : l'eau retient les palettes autant que le poids les entraîne. Tout ce que le poids cède va dans l'eau. Le rectangle de l'épisode 6b : 255 N sur 1,6 m, 408 J.
7. **Formule** :

   $$m\,g\,h = c\,M\,\Delta T$$

   Le joueur isole $c$ et tire de ses mesures 4 186 J par kilogramme et par degré ; puis il isole $h$ : 427 m. C'est la réponse du pari.
8. **Défi** : (1) le ressort de l'épisode 5 finit par s'arrêter : ses 3,2 mJ échauffent 100 g d'acier de 0,00007 °C. Personne ne peut le sentir : voilà pourquoi on a pu « négliger les frottements » si longtemps. (2) Une cascade de 100 m : l'eau gagne 0,23 °C, quelle que soit sa masse.
9. **Trouvaille** : équivalence, conservation de l'énergie étendue à la chaleur, le joule. Joule n'écrivait pas « énergie » : il parlait de force, de force vive, de puissance mécanique.
10. **Carte souvenir** : la valeur de 1850, 772 pieds-livres, vaut 4 154 dans nos unités, à 0,8 % de la valeur d'aujourd'hui. Sur sa tombe, à Sale, est gravé le nombre 772,55, sa mesure de 1878. L'unité qui porte son nom est adoptée le 31 août 1889 ; il meurt le 11 octobre.
    - **« Vrai ou légende ? » Joule a emporté un thermomètre en voyage de noces, pour mesurer une cascade.** *On ne sait pas.* Le seul témoin est William Thomson, dans une lettre imprimée en 1882, trente-cinq ans après : il dit avoir croisé Joule près de Chamonix, un long thermomètre à la main, puis avoir trouvé avec lui la cascade de Sallanches trop brisée en embruns. La société savante de Manchester juge le récit peut-être apocryphe.
11. **Porte** : « L'eau a reçu l'énergie des poids. Sous quelle forme la garde-t-elle ? »

**Valeurs.**

| Valeur | Origine |
|---|---|
| échauffement | **lu** au thermomètre |
| nombre de descentes | **compté** |
| énergie cédée | **calculée** ($m\,g\,h$ fois le nombre de descentes) |
| chaleur massique de l'eau | **calculée** par le joueur, puis comparée à la valeur **admise** |
| 13 kg, 1,6 m, 6 kg | **admises** : les nombres de Joule, arrondis |

**Ce qu'on admet.** Joule comptait aussi la chaleur prise par le cuivre du récipient et le laiton des palettes, et la vitesse des poids à l'arrivée ; le jeu range tout cela dans « 6 kg d'eau » et « sans vitesse ». Le poids réel des plombs de Joule : environ 29 livres chacun, soit 13,2 kg ; la chute, environ 63 pouces.

**Points fragiles.** Vingt descentes à la main sont longues : le joueur en fait une, puis l'application en enchaîne. Un tiers de degré se lit mal : il faut la loupe.

---

## 7. Pastilles étymologiques, vérifiées le 22 novembre 2026

Source : Dictionnaire de l'Académie française, neuvième édition, sauf mention. Le TLF (CNRTL), source par défaut du projet, n'a pas pu être ouvert ce jour : la page demandait une autorisation restée sans réponse. À revoir dans le TLF avant intégration définitive.

| Mot | Origine relevée | Type | Épisode |
|---|---|---|---|
| Onde | XIIe siècle ; latin *unda*, « eau agitée, vague, eau » | 1 | V2 |
| Célérité | emprunt savant au latin *celeritas*, de *celer*, « rapide » (Etymonline, Wiktionnaire ; l'Académie n'a pas été lue pour ce mot) | 1 | V2 |
| Sympathie | XVe siècle ; par le latin *sympathia*, « accord, affinité naturelle », du grec *sumpatheia*, « communauté de sentiments » | 2 : le mot garde la trace d'une affinité secrète entre les choses | V1 |
| Gaz | XVIIe siècle, *gas* ; mot créé par Van Helmont d'après le latin *chaos* ; en français en 1670 (P. Trudgill, *The New European*) | 1 | F2 |
| Calorie | XIXe siècle ; dérivé savant du latin *calor*, « chaleur » ; définie par Nicolas Clément vers 1824, pour un kilogramme d'eau | 2 : héritée du calorique | F5 |
| Énergie | XVe siècle ; par le bas latin, du grec *energeia*, « force en action » ; sens de physique chez Thomas Young en 1807, imposé dans les années 1850 | 1 | F5 |
| Joule | nom propre devenu unité : proposé par Siemens le 23 août 1882, adopté le 31 août 1889 | 1 | F5 |

Non vérifiés : battement, couplage, milieu, pression, molécule, frottement. La piste « célérité, mot que le français réserve aux ondes » reste à vérifier.

---

## 8. Décisions à prendre avec Jérôme

Chaque question a sa recommandation en gras.

La vague.

1. **Ordre de jeu** : V1 puis V2, comme dans `LIGNE-ONDES.md`. **Oui** ; l'échauffement de V2 rappelle V1.
2. **V2, le sens du mouvement à l'écran** : (a) en travers, avec ce qu'on admet sur les ressorts tendus ; (b) en long, exact mais peu lisible. **(a)**, et le sens en long montré à la trouvaille.
3. **V2, le poussoir** : un geste calibré de 2 s pour mesurer, le doigt pour voir. **Oui.**
4. **V2, la secousse brève qui se déforme** : (a) la taire ; (b) la dire dans « ce qu'on admet » ; (c) en faire un détour jouable. **(b)**, et (c) plus tard.
5. **V1, la jauge d'énergie à trois parts** (gauche, petit ressort, droite). **Oui** : avec deux parts seulement, la somme ne serait pas constante.
6. **V1, le défi des fréquences** (1,125 − 1,007 = 0,119 Hz). **Le garder** : il prépare les battements de V5.
7. **V2, la ola dans la carte** : la dire mesurée, et dire qu'elle n'est pas une file de ressorts. **Oui.**

Le feu.

8. **Ordre de jeu** : F2 avant F5, selon « les billes d'abord ». **Oui.**
9. **F2, les billes** : 50 billes, rayon 1 % du côté, mesure sur dix secondes. **Oui**, à éprouver sur téléphone.
10. **F2, la taille des billes** : (a) la dire dans « ce qu'on admet » ; (b) faire traverser les billes les unes par les autres, pour une loi exacte. **(a)** : F6 a besoin de billes qui se cognent.
11. **F2, la boîte plate** : garder le facteur un demi pour la boîte et un tiers pour la formule, en le disant. **Oui.**
12. **F5, les nombres du dispositif** : (a) arrondis (13 kg, 1,6 m, 6 kg) ; (b) ceux de Joule, en livres et en pouces. **(a)**, avec (b) dans la carte.
13. **F5, la chaleur massique** : la faire trouver au joueur, puis la comparer à la valeur admise. **Oui** : c'est la mesure de Joule.

---

## 9. À vérifier avant intégration

- Les pastilles dans le TLF ; les mots non vérifiés de la section 7.
- Le lieu de naissance de la ola : seule sa diffusion mondiale en 1986, au Mexique, est établie ici.
- Le poids exact du lest de plomb des horloges de Huygens (une source écrit « 100 lbs (40 kg) », ce qui ne s'accorde pas).
- La rencontre de Chamonix : Thomson la place « une quinzaine de jours » après la réunion d'Oxford de juin 1847 ; le mariage de Joule est du 18 août. Les dates ne s'accordent pas bien.
- La phrase de Joule sur l'échauffement d'une chute d'eau, non retrouvée dans son texte.
- La chaleur massique de l'acier (460) et les masses volumiques des gaz, données de mémoire.
- Les programmes des six systèmes pour ces quatre épisodes : non relevés.
- Toutes les images, et leurs licences : aucune n'a été cherchée.

---

## 10. Sources lues le 22 novembre 2026

Lues par extraits de recherche ; les pages n'ont pas été ouvertes en entier.

- Jean Bernoulli, 1727 : J. Cannon et S. Dostrovsky, « Johann Bernoulli (1728) », https://www.semanticscholar.org/paper/Johann-Bernoulli-(1728)-Cannon-Dostrovsky/e967365faa0c5ea8ae3e944332a83c5119a155ec
- Lagrange, 1759 : https://arxiv.org/pdf/2307.06347 ; MacTutor, https://mathshistory.st-andrews.ac.uk/Mathematicians/Lagrange.html
- La ola : I. Farkas, D. Helbing, T. Vicsek, *Nature* 419, 131-132 (2002), https://www.arxiv.org/pdf/cond-mat/0210073
- Huygens : A. Pikovsky et collègues, *Synchronization*, appendice, https://www.cambridge.org/core/books/abs/synchronization/discovery-of-synchronization-by-christiaan-huygens/32B8ED5D53825A22A014C67140C1D0CE ; R. Dilão, https://arxiv.org/pdf/0804.3162 ; https://arxiv.org/pdf/2008.02947 ; Physics World, https://physicsworld.com/a/the-secret-of-the-synchronized-pendulums/ ; https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5627120/
- Georgia Tech, 2002 : M. Bennett, M. Schatz, H. Rockwood, K. Wiesenfeld, *Proc. R. Soc. Lond. A* 458, 563-579, https://mulyanto.staff.uns.ac.id/wp-content/blogs.dir/406/files/2012/02/wiesenfeld-huygens.pdf ; Science News, https://www.sciencenews.org/article/staying-step ; https://innovations-report.com/?p=8287
- Daniel Bernoulli : https://www.wikipedia.org/wiki/Hydrodynamica ; https://arxiv.org/pdf/physics/9803005 ; *British Journal for the History of Science*, https://cambridge.org/core/journals/british-journal-for-the-history-of-science/article/jacob-hermann-and-the-kinetic-theory/5DDDCF19BF9395B802EEBC5DC22BAC36
- Waterston : Royal Society, https://royalsociety.org/blog/2023/03/every-cloud ; https://en.wikipedia.org/wiki/John_James_Waterston
- Joule, 1848 : le texte, https://web.lemoyne.edu/~giunta/JOULE1.html
- Joule, 1845 et 1850 : https://chemteam.info/Chem-History/Joule-Heat-1845.html ; https://www2.lawrence.edu/fast/STONEKIM/COURSES/Joule_1850.pdf ; Royal Society, commentaire de 2015, https://royalsocietypublishing.org/doi/10.1098/rsta.2014.0348 ; https://occamstypewriter.org/scurry/2011/01/03/joules-jewel/ ; American Physical Society, https://www.aps.org/apsnews/2009/12/joule-abstract-converting-mechanical-heat ; A. Schuster sur les thermomètres, https://zenodo.org/record/2293029/files/article.pdf
- Joule et Thomson à Chamonix : notice de *Nature*, https://chestofbooks.com/crafts/scientific-american/sup2/Nature-James-Prescott-Joule-Part-3.html ; Manchester Literary and Philosophical Society, https://www.manlitphil.ac.uk/past-members/james-prescott-joule/
- La tombe de Joule : https://johnhalley.uk/Grave%20-%20James%20Joule.htm ; l'unité : https://wikipedia.com/wiki/Joule ; https://arxiv.org/pdf/1512.07306
- Dictionnaire de l'Académie française, neuvième édition : https://dictionnaire-academie.fr/article/A9O0445 (onde), https://dictionnaire-academie.fr/article/A9S3848 (sympathie), https://dictionnaire-academie.fr/article/A9G0388 (gaz), https://dictionnaire-academie.fr/article/A9C0335 (calorie), https://dictionnaire-academie.fr/article/A9E1519 (énergie)
- Autres mots : https://www.etymonline.com/fr/word/celerity ; https://theneweuropean.co.uk/the-chaotic-origins-of-gas ; https://areq.net/lang/fr/Calorie.html ; https://physicsworld.com/a/what-does-energy-really-mean/
