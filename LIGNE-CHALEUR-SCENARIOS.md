# Ligne de la chaleur — scénarios complets de F1, F3, F6, F7 et F8

Rédigé le 22 novembre 2026 par Claude (Claude Code, sur le serveur), sur la branche `conception-chaleur`, à la demande de Jérôme : « tu peux continuer la conception sur la ligne chaleur ».
État : **proposition, à valider par Jérôme.** Ce document ne contient aucun code de jeu. Il complète `LIGNE-CHALEUR.md` et `LIGNES-VAGUE-FEU-SCENARIOS.md` (qui porte déjà F2 et F5) sans les modifier, et ne touche ni à `CARTE.md` ni à la maquette de la carte, sur lesquelles Jérôme travaille depuis l'interface web.

Il suit la décision de Jérôme du 20 novembre : **les billes d'abord** ; le calorique en enquête d'histoire et de philosophie des sciences ; F3 et F4 fusionnés en une seule enquête, appelée ici **F3, « Le fluide qui n'existait pas »** ; le modèle statistique déployé le plus simplement possible, chaque épisode qui le porte se concluant par un nombre que le joueur calcule.

---

## 0. Résumé en quinze lignes

1. Cinq épisodes portés au niveau du scénario complet : F1, F3 (l'enquête fusionnée), F6, F7, F8. Avec F2 et F5 déjà écrits, **toute la ligne est scénarisée**.
2. Tous les nombres ont été recalculés avec python3, par simulation quand il le fallait. Les scripts sont dans `essai-scripts/` : `chaleur_nombres.py`, `chaleur_paroi.py`, `chaleur_grain.py`.
3. Les calculs dont ces épisodes ont besoin passent dans le Giac du projet (section 2.4).
4. **F6, l'essai demandé par `LIGNE-CHALEUR.md` (section 6.1) est fait et il réussit** : une paroi légère, retenue par un ressort, laisse passer l'énergie sans laisser passer les billes. Les énergies moyennes des deux côtés s'égalisent en 5 s environ, puis tremblent de ± 20 % avec 40 billes par côté.
5. **F6, un second résultat d'essai** : billes 4 fois plus lourdes d'un côté, même énergie moyenne à la fin, et les légères vont deux fois plus vite (0,8 contre 1,55 m/s). La loi « à énergie égale, les légères vont plus vite » se voit.
6. **F1, une source primaire retrouvée** : le tableau de mesures de Boyle (*Defence*, 1662). Le joueur travaille sur les nombres mêmes de Boyle : ses pressions mesurées dépassent toutes celles de sa propre hypothèse, de 0,6 à 1,1 %. Le produit reste constant à 1 % près.
7. **F6, une correction** : la pression d'un gaz à volume constant passe de 1 à **1,367** entre 0 et 100 °C d'après le coefficient de Regnault (0,00367, lu dans sa *Relation* de 1847) ; la droite coupe zéro à **−272,5 °C**, à 0,7 °C de la valeur d'aujourd'hui. Le 1,366 du document de base n'est pas attribuable ; Gay-Lussac mesurait des volumes (× 1,375).
8. **F7** : le jeu des Ehrenfest (1907) rejoué : 4 billes toutes d'un côté une fois sur 8 ; 10 billes, une fois sur 546 (la théorie dit 512) ; 100 billes, jamais en 200 000 tirages. Les comptages 252, 184 756 et $1{,}009 \times 10^{29}$ sont donnés par Giac.
9. **F8, un résultat d'essai qui change le dispositif** : une grosse bille parmi des petites, simulée, donne une trajectoire en zigzag convaincante, mais **pas une droite lisible** : trop de bruit avec une dizaine d'essais. Perrin moyennait des milliers de déplacements. Le scénario fait donc voir la danse dans la boîte, puis tire la loi d'une marche au hasard répétée.
10. **F8, une correction** : Brown n'a pas vu bouger les grains de pollen, mais les particules **contenues dans** le pollen (Clarkia, 1827).
11. **F8** : Perrin pointe ses grains toutes les 30 s ; il trouve $N \approx 7 \times 10^{23}$ (aujourd'hui $6{,}02 \times 10^{23}$).
12. **F3** : l'enquête du calorique a ses quatre étapes datées et ses calculs : Black (1761-1762), Lavoisier et le mot « calorique » (1787), Rumford (1798), Joule relit Rumford (1850 : 1 034 contre 772).
13. Cartes « vrai ou légende ? » vérifiées : la « loi de Boyle » n'est pas dans le livre de 1660 (F1) ; le calorique a donné des nombres justes (F3) ; S = k log W sur la tombe de Boltzmann (F7) ; les grains de pollen de Brown (F8).
14. Pastilles : treize mots vérifiés dans le TLF, avec deux écarts signalés (« calorique », « entropie »).
15. Onze décisions sont posées à Jérôme, chacune avec une recommandation (section 9).

---

## 1. Nombres recalculés (python3, 22 novembre 2026)

Valeurs admises : $g = 9{,}81$ N/kg ; eau : 4 186 J par kilogramme et par degré ; mercure : 139 J par kilogramme et par degré ; fusion de la glace : 334 kJ/kg ; une atmosphère : 101 325 Pa.

### 1.1 F1, le tableau de Boyle

Colonnes du tableau de la *Defence* (1662) : A, les « espaces » occupés par l'air (une longueur dans la branche fermée) ; D, la pression totale mesurée, en pouces de mercure ; E, la pression « selon l'hypothèse » qui suppose pressions et volumes en proportion réciproque.

| A (espaces) | D mesurée | E prévue | Écart | A × D |
|---|---|---|---|---|
| 48 | 29 2/16 | 29 2/16 | 0 | 1 398 |
| 46 | 30 9/16 | 30 6/16 | +0,6 % | 1 406 |
| 44 | 31 15/16 | 31 12/16 | +0,6 % | 1 405 |
| 42 | 33 8/16 | 33 1/7 | +1,1 % | 1 407 |
| 12 | 117 9/16 | 116 4/8 | +0,9 % | 1 411 |

Lignes relues sur la transcription de ChemTeam, cohérente avec le scan de la *Defence* (MIT OpenCourseWare). Le tableau complet compte 25 lignes ; il faudra le relire en entier avant intégration.

Défi : une bulle lâchée à 10 m de profondeur (pression double) arrive en surface avec un volume double ; à 30 m (pression quadruple), quadruple.

### 1.2 F3, les mélanges et le canon

| Grandeur | Calcul | Résultat |
|---|---|---|
| 1 kg d'eau à 80 °C dans 3 kg à 20 °C | moyenne pondérée | 35 °C |
| 1 kg de mercure à 80 °C dans 3 kg d'eau à 20 °C | $\frac{m_1 c_1 T_1 + m_2 c_2 T_2}{m_1 c_1 + m_2 c_2}$ | 20,66 °C |
| la masse d'eau qui « vaut » 1 kg de mercure | $c_{Hg}/c_{eau}$ | 33 g |
| fondre 1 kg de glace | $L / c$ | autant que chauffer 1 kg d'eau de 80 °C |
| Rumford relu par Joule | $4\,950\,000 / (26{,}58 \times 180)$ | 1 034,6, trop grand de 34 % sur 772 |

### 1.3 F6, les billes en contact et le zéro absolu

Boîte plate de 40 × 20 cm, coupée par une paroi mobile (masse 5 fois celle d'une bille, retenue au milieu par un ressort raide), 40 billes de chaque côté, disques durs de rayon 4 mm, chocs élastiques :

| Cas | Au départ | Après 5 s | Ensuite |
|---|---|---|---|
| mêmes billes, rapides à gauche (2 m/s), lentes à droite (0,5 m/s) | énergies moyennes 16 : 1 | égales à 3 % près | elles tremblent de ± 20 % autour de l'égalité |
| billes 4 fois plus lourdes à gauche, même vitesse (1 m/s) | énergies 4 : 1 | se rapprochent | égales en moyenne ; vitesses 0,8 et 1,55 m/s, rapport 2 |

| Grandeur | Calcul | Résultat |
|---|---|---|
| pression à 100 °C, volume constant (Regnault, $a = 0{,}00367$) | $1 + 100\,a$ | 1,367 |
| la droite coupe zéro | $-1/a$ | −272,5 °C (aujourd'hui −273,15 °C) |
| agitation d'un litre d'air (translation seule) | $\tfrac{3}{2}\,P\,V$ | 152 J |
| soulever 1 kg | $E / g$ | 15,5 m |
| le ressort de l'épisode 5 (3,2 mJ) | rapport | 47 500 fois moins |
| vitesses du dihydrogène et du dioxygène à énergie égale | $\sqrt{32/2}$ | rapport 4 (1 839 et 461 m/s) |

### 1.4 F7, le jeu des Ehrenfest

| Billes | Façons d'être moitié-moitié | Toutes d'un côté, dans le jeu (200 000 tirages) |
|---|---|---|
| 4 | 6 (et 1, 4, 6, 4, 1) | une fois sur 8 |
| 10 | 252 | une fois sur 546 (théorie : 512) |
| 20 | 184 756 | — |
| 100 | $1{,}009 \times 10^{29}$ | jamais |

Un essai de 200 tirages : avec 4 billes, toutes d'un côté 27 fois ; avec 100 billes parties toutes à gauche, il en reste 68, 54 puis 46 à gauche après 50, 100 et 200 tirages.

### 1.5 F8, la marche au hasard et le grain

| Pas | Écart quadratique moyen (20 000 marches) | $\sqrt{\text{pas}}$ |
|---|---|---|
| 25 | 4,9 | 5 |
| 100 | 10,0 | 10 |
| 400 | 20,0 | 20 |

Le grain simulé (une bille de 25 à 400 g parmi 500 à 3 000 billes de 1 g, boîte de 1 m) : le carré de l'écart divisé par le temps n'est pas constant sur 12 essais (de 22 à 170 cm²/s). Le grain file d'abord en ligne droite, puis touche les bords. La loi demande beaucoup plus d'essais : c'est la section 2.3.

---

## 2. Ce que les essais ont appris

### 2.1 La paroi de F6 marche

La question laissée ouverte par `LIGNE-CHALEUR.md` (section 6.1) est tranchée : une paroi légère qui recule sous les chocs et revient, poussée par un ressort, transmet l'énergie d'un compartiment à l'autre sans laisser passer de bille. Trois conditions, relevées pendant l'essai :

- il faut que les billes se cognent entre elles de chaque côté : sinon chaque bille garde sa vitesse, et seules celles qui touchent la paroi changent ;
- l'égalité est celle des **énergies moyennes**, pas des vitesses : c'est la phrase même de l'épisode ;
- avec 40 billes, la valeur tremble de ± 20 % : il faut l'afficher en moyenne glissante, et le dire (« la valeur qui tremble » de `LIGNE-CHALEUR.md`, section 5).

### 2.2 Les vraies mesures de Boyle valent mieux qu'un tableau propre

Le document de base donnait des nombres ronds (volume divisé par 2, puis par 3). Le tableau de Boyle est plus riche : le joueur y trouve la loi **et** son écart. Les pressions mesurées dépassent toutes l'hypothèse, de 0,6 à 1,1 % : Boyle lui-même les publiait côte à côte. C'est la « distance entre le modèle et la mesure », écrite par le savant.

### 2.3 Le grain de F8 ne donne pas sa droite en temps réel

Une simulation honnête du grain, parmi des billes qui le cognent, montre bien une ligne brisée. Mais le carré moyen de l'écart ne suit une droite qu'en moyenne sur un très grand nombre de trajectoires, ce que Perrin a fait (environ 3 000 déplacements). D'où le dispositif proposé : la boîte pour **voir** la danse, puis un « pas au hasard » répété, que l'application rejoue des centaines de fois en une seconde, pour **mesurer** la loi. Le passage de l'un à l'autre est une chose admise, et il faut la dire.

### 2.4 Giac

Essayé dans le Giac du projet, le 22 novembre 2026 :

- `solve(P*V=P0*V0,V)` rend `list[P0*V0/P]` ;
- `solve(m1*(T1-T)=m2*(T-T2),T)` rend la moyenne pondérée ; `evalf((1*80+3*20)/4)` rend `35.0` ;
- `evalf(4950000/(26.58*180))` rend `1034.61249059` ;
- `solve(1+100*a=1.366,a)` rend `list[0.00366]` ; `solve(1+a*t=0,t)` rend `list[-1/a]` ;
- `convert(3/2*101325_Pa*1_l,_J)` rend `151.9875_J` ; `convert(152_J/(1_kg*9.81_(N/kg)),_m)` rend `15.494393476_m` ; `convert(3/2*101325_Pa*1_l,_(kg/m^3))` est **refusé** (une énergie n'est pas une masse volumique : un refus utile) ;
- `comb(10,5)`, `comb(20,10)`, `comb(100,50)` rendent 252, 184756 et `100891344545564193334812497256`.

---

## 3. F1 — Le ressort de l'air (Oxford, 1660-1662)

1. **Accroche** : Oxford, 1660. Robert Boyle publie ses expériences « touchant le ressort de l'air » ; sa pompe à air a été construite par son assistant, Robert Hooke, celui du message codé de l'épisode 1. Un contradicteur refuse l'idée d'un air qui pousse comme un ressort. Pour lui répondre, Boyle ajoute à la seconde édition (1662) une *Défense*, avec un tableau de mesures.
2. **Dispositif** : un tube de verre recourbé en J, fermé du côté court. On verse du mercure par le côté long ; de l'air reste emprisonné dans la branche fermée, et on lit sa longueur en « espaces ». Ce qu'on admet : la température ne change pas ; l'atmosphère pousse comme 29 pouces de mercure (Boyle écrit 29 1/8). Geste vécu : boucher une seringue avec le doigt et pousser le piston.
3. **Échauffement** : (1) sur le ressort de l'épisode 1, on double la masse : l'allongement est multiplié par ? ; (2) on partage 12 billes entre 2, puis 3, puis 4 enfants : que vaut chaque fois le nombre d'enfants multiplié par la part de chacun ? (question qui sème l'idée) ; (3) on bouche une seringue et on pousse : que sent-on ?
4. **Pari** : on verse assez de mercure pour doubler la pression sur l'air emprisonné. Son volume est-il divisé par deux, diminué d'une quantité fixe, ou presque inchangé ?
5. **Manipulation** : le joueur verse le mercure et lit les deux nombres du tableau de Boyle (lignes de la section 1.1). Le graphique de la pression en fonction du volume est une courbe. Le joueur la redresse avec le geste de l'épisode 3a : en fonction de $1/V$, c'est une droite.
6. **Flèches** : sur le mercure, le poids de la colonne ajoutée et la poussée de l'air ; elles s'équilibrent à chaque arrêt.
7. **Formule** : $P \times V = \text{constante}$. Le joueur fait le produit sur chaque ligne : 1 398, 1 406, 1 405, 1 407, 1 411. Constant à 1 % près.
8. **La distance au modèle** : Boyle imprime, à côté de chaque pression mesurée, celle « que demande l'hypothèse ». Le joueur compare : toutes les mesures sont un peu au-dessus, de 0,6 à 1,1 %. Le joueur ne tranche pas pourquoi (une porte fermée : les gaz réels, la température qui monte quand on comprime).
9. **Défi** : un plongeur lâche une bulle à 10 m de profondeur, où la pression est double. Quel volume en surface ? À 30 m ?
10. **Trouvaille** : pression, proportionnalité inverse, le mot « baromètre » (forgé par Boyle en 1665-1666).
11. **Carte souvenir** : Boyle attribue l'hypothèse à Richard Towneley, qui l'avait tirée de mesures faites avec Henry Power. En France, Edme Mariotte publie en 1676, dans son *Discours de la nature de l'air*, que l'air « se condense à proportion des poids dont il est chargé ».
    - **« Vrai ou légende ? » Boyle a énoncé la loi de Boyle.** *Légende, en partie* : son livre donne un tableau et une hypothèse « en proportion réciproque », attribuée à Towneley ; la loi, telle qu'on l'écrit, est une formule d'après lui.
12. **Porte** : « L'air pousse comme un ressort. Un ressort est fait de métal : de quoi est fait le ressort de l'air ? » (vers F2).

**Valeurs.** Longueur d'air et pression : **admises** (les mesures de Boyle, sourcées) ; produit : **calculé** ; écart à l'hypothèse : **calculé**. Si l'on préfère que le joueur **lise** lui-même, il faut un tube simulé dont la loi est exacte : le tableau de Boyle devient alors la carte souvenir. *Décision 1.*

**Ce qu'on admet.** La température reste la même pendant la mesure. L'air de Boyle n'est pas un gaz parfait. Les « espaces » sont des longueurs, qui valent des volumes parce que le tube a partout la même section.

**Points fragiles.** Les fractions de pouces (29 2/16, 33 1/7) sont dures à lire : l'écran les donnera aussi en décimales. Le tableau complet (25 lignes) est à relire sur le scan avant intégration.

---

## 4. F3 — Le fluide qui n'existait pas (épisode d'enquête, 1760-1850)

F3 et F4 fusionnés (décision de Jérôme). Le joueur tient déjà le modèle des billes (F2). La question de l'enquête : **pourquoi a-t-on cru à un fluide de chaleur pendant un siècle, alors qu'il était faux ?** Variante de la matrice d'enquête (`ZONE-ELECTRICITE.md`, section 2) : étapes datées, connaissances de l'époque, paris comme les acteurs, un calcul par étape.

1. **Accroche** : « Tu sais, depuis l'épisode F2, que la pression d'un gaz est faite de chocs. En 1760, personne ne le pense. On pense que la chaleur est un fluide : il coule du chaud vers le froid, et on le sent. Mets-toi à leur place. »
2. **Dispositif** : deux récipients d'eau et un thermomètre ; du mercure ; de la glace ; plus tard, un canon et un foret. Ce qu'on admet : rien ne fuit vers l'air ni vers le récipient.
3. **Échauffement** : (1) trois sacs de 20 kg et un de 80 kg : combien pèse un sac, en moyenne ? ; (2) deux enfants mettent en commun 8 et 2 billes pour partager : combien chacun ? ; (3) dans la boîte de F2, on double la vitesse des billes : la poussée est multipliée par ?
4. **Étape 1 — Glasgow, 1760-1762 : Joseph Black**
   - **Le mélange** : 1 kg d'eau à 80 °C dans 3 kg à 20 °C. Pari : 50, 35 ou 100 °C ? Calcul : la moyenne pondérée, 35 °C. Le joueur modélise avec des jetons de « chaleur », comme les jetons de charge de l'épisode É1 : ce que l'un perd, l'autre le gagne.
   - **Le mercure** : 1 kg de mercure à 80 °C dans 3 kg d'eau à 20 °C : l'eau ne gagne que 0,66 °C. Calcul : 1 kg de mercure « vaut » 33 g d'eau. Black : le mercure « a moins de capacité pour la matière de la chaleur que l'eau ».
   - **La glace** (décembre 1761) : on chauffe de la glace qui fond ; le thermomètre ne bouge pas tant qu'il en reste. Calcul : fondre 1 kg de glace prend autant que chauffer 1 kg d'eau de 80 °C. La chaleur « se cache » : on l'appellera latente.
   - **Ce que l'étape ne tranche pas** : tout se calcule avec des jetons qui se conservent. Un fluide marche.
5. **Étape 2 — Paris, 1787 : un nom pour le fluide.** Lavoisier et ses collègues l'appellent **calorique**, dans leur nouvelle nomenclature, à côté de l'oxygène et de l'hydrogène des épisodes C1 et C2. Pari : « Un fluide qui a un nom, un poids nul, et qui donne des nombres justes : y croirais-tu ? »
6. **Étape 3 — Munich, 1798 : le comte Rumford.** À l'arsenal, on fore des canons. Rumford plonge un cylindre de métal dans l'eau et le fait frotter par un foret émoussé. Au bout de deux heures et demie, l'eau bout, « sans feu ». On recommence : elle bout encore. Pari, comme les témoins : le fluide va-t-il s'épuiser ? Rumford conclut : ce qu'un corps isolé peut fournir sans limite « ne peut pas être une substance matérielle ». Calcul : le joueur compte les heures et les litres qui ont bouilli ; le fluide ne baisse jamais.
7. **Étape 4 — Manchester, 1850 : Joule relit Rumford.** Les chiffres de Rumford, traduits en travail : 4 950 000 pieds-livres pour 26,58 livres d'eau chauffées de 180 °F. Le joueur fait la division : 1 034. Joule a mesuré 772 (F5). Rumford avait trouvé l'ordre de grandeur, avec 34 % de trop : il n'avait pas compté la chaleur perdue.
8. **Ce que l'enquête apprend** : le calorique n'était pas une sottise. Il expliquait les mélanges, la capacité, la glace, et il collait à ce que l'on sent. Il a été abandonné parce qu'une expérience montrait qu'on pouvait en fabriquer sans fin, et parce qu'un autre modèle (les billes, le mouvement) expliquait tout, plus ce qu'il n'expliquait pas.
9. **Trouvaille** : température, quantité de chaleur, capacité thermique, chaleur latente, le mot **calorique** et ce qu'il en reste : « calorie ». Le mot garde la trace d'une idée abandonnée.
10. **Carte souvenir** : « Vrai ou légende ? Le calorique donnait des résultats faux. » *Légende* : il donnait des résultats justes pour les mélanges et les changements d'état ; Black et Lavoisier calculaient bien. Il était faux sur la nature de la chaleur, pas sur ces nombres.
11. **Porte** : « Le frottement fabrique de la chaleur sans fin. Combien de mouvement faut-il pour un degré ? » (vers F5).

**Valeurs.** Températures : **lues** ; masses : **admises** ; capacités et chaleur latente : **admises** (valeurs de table) ; chiffres de Rumford : **admis** (sourcés, relus par Joule) ; résultats : **calculés**.

**Ce qu'on admet.** Les nombres de Black sont remplacés par des valeurs d'aujourd'hui ; les siens sont à relire (décision 4). Rumford n'a pas convaincu tout le monde : le calorique a encore servi des décennies.

**Points fragiles.** L'enquête est longue (quatre étapes). Le niveau « prouver » peut porter la relecture de Joule.

---

## 5. F6 — Le mouvement qu'on appelle chaleur (1856-1857)

1. **Accroche** : 1856, August Krönig, puis 1857, Rudolf Clausius, reprennent le modèle des billes ; l'article de Clausius s'intitule « Sur la sorte de mouvement que nous appelons chaleur ». Il reconnaît que Krönig a publié avant lui. Si l'enveloppe scellée de F2 est retenue, elle s'ouvre ici (décision 6).
2. **Dispositif** : la boîte à billes, coupée en deux par une paroi légère retenue par un ressort (section 2.1). À gauche, des billes rapides ; à droite, des lentes. Un compteur d'énergie moyenne de chaque côté, en moyenne glissante.
3. **Échauffement** : (1) deux billes de 1 g, l'une à 2 m/s, l'autre à 1 m/s : laquelle a le plus d'énergie de mouvement, et combien de fois plus ? ; (2) on mélange de l'eau à 80 °C et de l'eau à 20 °C : dans quel sens va la chaleur ? ; (3) dans la boîte de F2, d'où vient la poussée ?
4. **Pari** : on retire le verrou de la paroi. Les billes rapides vont-elles ralentir, les lentes accélérer, ou rien ne bouger ?
5. **Manipulation**, en trois temps :
   - **Chauffer, c'est accélérer** : à volume fixe, le joueur double la vitesse : la pression quadruple (F2).
   - **Mettre en contact** : à travers la paroi, les énergies moyennes s'égalisent en quelques secondes ; aucune bille ne passe. La valeur tremble ; sa moyenne ne bouge plus.
   - **Lourdes et légères** : billes 4 fois plus lourdes d'un côté : à la fin, même énergie moyenne, et les légères vont 2 fois plus vite.
6. **Flèches** : sur la paroi, les petits coups des deux côtés ; le côté qui frappe le plus fort la pousse, et elle transmet.
7. **Formule** : $P\,V = \tfrac{2}{3}\,N \times \left(\tfrac{1}{2}\,m\,v^2\right)$ ; la température est ce qui s'égalise : l'énergie moyenne d'une bille.
8. **Le zéro absolu** : à volume constant, la pression d'un gaz est multipliée par 1,367 entre 0 et 100 °C (valeur admise, d'après Regnault). Le joueur prolonge la droite : elle coupe zéro à −272,5 °C. C'est là que les billes seraient immobiles. Aujourd'hui : −273,15 °C, le zéro de l'échelle de Kelvin.
9. **Les trois mots, enfin séparés** : la **température** est l'énergie moyenne d'une bille ; l'**énergie interne** est le total ; la **chaleur** est ce qui passe d'un corps à l'autre, pendant que cela passe.
10. **Défi** : en ne comptant que le déplacement de ses molécules, un litre d'air contient 152 J d'agitation (Giac), de quoi soulever 1 kg de 15,5 m : 47 500 fois l'énergie du ressort de l'épisode 5.
11. **Trouvaille** : agitation thermique, équilibre thermique, température absolue, énergie interne, transfert thermique ; le kelvin.
12. **Carte souvenir** : Waterston (1845, « nothing but nonsense », publié en 1892 par Rayleigh) est sur la carte de F2 ; ici, Clausius et Krönig, et Kelvin (1848) qui propose une échelle absolue à partir des mesures de Regnault.
13. **Porte** : « Les chocs font passer l'énergie du chaud vers le froid. Pourquoi jamais dans l'autre sens ? » (vers F7).

**Valeurs.** Énergie moyenne de chaque côté : **lue**, en moyenne glissante, elle tremble ; nombre de billes : **compté** ; 1,367 : **admis** (Regnault) ; −272,5 : **calculé** ; 152 J : **calculé** par Giac.

**Ce qu'on admet.** La boîte est plate : le facteur y est 1, pas $\tfrac{2}{3}$ (comme le $\tfrac12$ au lieu du $\tfrac13$ de F2). Une vraie molécule tourne et vibre aussi : 152 J ne compte que les déplacements. Aucun gaz ne reste un gaz jusqu'à −273 °C : la droite est prolongée, pas suivie.

---

## 6. F7 — Pourquoi ça ne revient pas (épisode d'enquête, Vienne et Leyde, 1876-1907)

1. **Accroche** : Ludwig Boltzmann explique la chaleur par les chocs des billes. Deux objections : Josef Loschmidt (1876) : des chocs filmés à l'envers sont encore des chocs possibles, alors pourquoi la chaleur n'irait-elle pas du froid vers le chaud ? Ernst Zermelo (1896) : une boîte fermée finit toujours par revenir près de son état de départ.
2. **Dispositif** : deux boîtes, des billes numérotées, un tirage au sort : la bille dont le numéro sort change de boîte. C'est le jeu publié en 1907 par Paul et Tatiana Ehrenfest (cent billes, quatre-vingt-dix dans la première urne).
3. **Échauffement** : (1) deux pièces : combien de résultats, combien avec un pile et une face ? ; (2) 4 billes numérotées : de combien de façons en choisir 2 ? ; (3) en F6, de quel côté va l'énergie ?
4. **Étape 1, le pari de Loschmidt** : toutes les billes sont à gauche. Après 200 tirages : toujours à gauche, moitié-moitié, ou toutes à droite ?
5. **Étape 2, jouer** : avec 4 billes, tout revient d'un côté une fois sur 8 environ ; avec 10, une fois sur 500 ; avec 100, jamais sous les yeux du joueur (68, puis 54, puis 46 à gauche).
6. **Étape 3, compter** : avec 4 billes : 1, 4, 6, 4, 1. Avec 10 : 252 façons d'être cinq et cinq, contre 1. Avec 20 : 184 756. Avec 100 : environ $10^{29}$ (Giac). Le retour n'est pas impossible : il est improbable. Zermelo a raison, et Boltzmann aussi : il faudrait attendre bien plus que l'âge de l'Univers.
7. **Ce qu'on admet** : le tirage au sort tient lieu des chocs ; de vraies billes n'ont pas de dé.
8. **Formule** : en mots, « l'état qu'on voit est celui qui a le plus de façons » ; au niveau « prouver », $S = k \log W$ (Boltzmann), le logarithme admis.
9. **Trouvaille** : état le plus probable, équilibre, irréversibilité, le mot **entropie** (Clausius, 1865, du grec « transformation »). Le ressort qui s'arrête se relit : tous les atomes ensemble dans le même sens, une façon ; chacun dans son sens, un nombre immense.
10. **Carte souvenir** : la formule $S = k \log W$ est gravée au-dessus du buste de Boltzmann, sur sa tombe à Vienne (monument de 1929). « Vrai ou légende ? Boltzmann a écrit la formule de sa tombe. » *À nuancer* : l'idée est la sienne ; l'écriture avec $k$ vient de Planck. (À vérifier avant intégration.)
11. **Porte** : vers les machines à feu (Carnot), et vers une porte lointaine : le hasard pesé par une température sert aujourd'hui dans certains réseaux de neurones (`LIGNE-CHALEUR.md`, section 8.6).

**Valeurs.** Nombre de billes de chaque côté : **compté** ; nombre de façons : **calculé** (Giac, `comb`).

**Points fragiles.** Le hasard : deux joueurs n'obtiennent pas la même partie ; il faut le dire, et montrer plusieurs parties côte à côte (décision 7).

---

## 7. F8 — Le grain qui danse (Paris, 1908-1909)

1. **Accroche** : 1827, Robert Brown voit au microscope s'agiter les particules contenues dans le pollen d'une plante (*Clarkia pulchella*) ; il le publie en 1828. En 1905, Einstein prévoit ce que ce mouvement doit donner si les molécules existent. En 1908, Jean Perrin le mesure.
2. **Dispositif** : la boîte à billes, avec une grosse bille parmi des centaines de petites : on ne voit qu'elle. Puis un carnet de pointage : une position toutes les 30 secondes, comme Perrin.
3. **Échauffement** : (1) pile ou face : un pas à droite, un pas à gauche, 4 fois : peut-on revenir au départ ? ; (2) on fait 100 pas au hasard : à combien de pas du départ arrive-t-on, à peu près : 0, 10, 100 ? (question qui sème l'idée) ; (3) en C4, combien de molécules dans un volume de gaz ?
4. **Pari** : on pointe le grain deux fois plus longtemps. Son écart au départ est-il deux fois plus grand ?
5. **Manipulation**, en deux temps (section 2.3) :
   - **Voir** : la grosse bille danse en zigzag ; le joueur la pointe toutes les « 30 s » et trace la ligne brisée, comme la figure de Perrin (un grain de mastic, cinquante positions).
   - **Mesurer** : un grain ne suffit pas. L'application rejoue la danse comme un pas au hasard, des centaines de fois. Le carré moyen de l'écart grandit comme le temps : 25 pas, 4,9 ; 100 pas, 10 ; 400 pas, 20. Deux fois plus de temps : l'écart n'est pas doublé, il est multiplié par $\sqrt{2}$.
6. **Formule** : $\overline{x^2} \propto t$, redressée comme en 3a (le carré de l'écart en fonction du temps : une droite).
7. **Défi** : Perrin tire de ces mesures le nombre de molécules dans la quantité de référence des chimistes : environ $7 \times 10^{23}$ (aujourd'hui $6{,}02 \times 10^{23}$). La formule d'Einstein qui relie la pente à ce nombre est admise.
8. **Trouvaille** : mouvement brownien ; les atomes sont réels ; on peut les compter.
9. **Carte souvenir** : Perrin reçoit le prix Nobel en 1926 « pour ses travaux sur la structure discontinue de la matière ». Ses élèves pointaient avec lui ; Chaudesaigues a suivi des grains de gomme-gutte toutes les 30 secondes.
   - **« Vrai ou légende ? » Brown a vu danser les grains de pollen.** *Légende* : ce sont des particules plus petites, contenues dans le pollen. Et Brown aurait vérifié que des poussières non vivantes dansaient aussi : ce n'était pas la vie (à vérifier dans son texte de 1828).
10. **Porte** : vers la balance et la mole ; vers Planck.

**Valeurs.** Positions pointées : **lues** ; nombre de pas : **compté** ; écart moyen : **calculé** ; $7 \times 10^{23}$ : **admis** (la valeur de Perrin, sourcée).

**Ce qu'on admet.** Le passage de la boîte au pas au hasard ; la formule d'Einstein.

---

## 8. Pastilles étymologiques, vérifiées dans le TLF le 22 novembre 2026

| Mot | Origine | Épisode |
|---|---|---|
| chaleur | début du XIIe siècle, « chalur », du latin *calor* | F3 |
| température | 1538, « constitution physique » ; 1547, « degré de chaleur » ; latin *temperatura*, « composition bien dosée » | F3, F6 |
| thermomètre | 1624 (Leurechon, *Récréation mathématique*) | F3 |
| calorie | 1845 (Bescherelle), du latin *calor* | F3 |
| calorique | le TLF dit 1792 ; mais la *Méthode de nomenclature* l'emploie dès 1787 : écart à signaler | F3 |
| pression | 1647, Pascal, « pesanteur et pression de l'air » | F1, F2 |
| baromètre | 1666, de l'anglais *barometer*, forgé par Boyle en 1665-1666 ; Mariotte l'adopte en 1676 | F1 |
| gaz | mot créé par Van Helmont (« novo nomine gas voco »), du latin *chaos* ; en français en 1670 | F2 |
| agitation | avant 1356, du latin *agitatio* | F6 |
| entropie | 1877 en français, de l'allemand *Entropie* de Clausius (1865, du grec « transformation ») ; le TLF dit à tort « 1850 » | F7 |
| kelvin | 1953 « degrés kelvin », 1967 unité de base | F6 |
| joule | 1890 en français ; nommé en 1882 par la British Association | F5 |
| brownien | 1863 (Littré), d'après Robert Brown | F8 |

---

## 9. Décisions à prendre avec Jérôme

1. **F1 : les mesures de Boyle, ou un tube simulé ?** (a) le joueur travaille sur le tableau de Boyle (valeurs admises, sourcées) ; (b) il lit un tube simulé exact, le tableau passe sur la carte. **Recommandé : (a)**, l'écart de 1 % est une leçon.
2. **F3 : quatre étapes, ou trois ?** Lavoisier (1787) peut devenir une simple carte. **Recommandé : quatre**, avec Lavoisier court, car il relie la ligne à C1 et C2.
3. **F3 : le geste des jetons de « chaleur »**, repris des jetons de charge de É1 ? **Recommandé : oui**, en disant que c'est le modèle de l'époque, et qu'il marche.
4. **F3 : les nombres de Black** à relire sur ses *Lectures* (1803), pour remplacer les valeurs d'aujourd'hui. **Recommandé : oui, avant intégration.**
5. **F6 : la paroi à ressort** (essai réussi) et l'affichage en moyenne glissante. **Recommandé : oui.**
6. **L'enveloppe scellée de F2 à F6.** Le jeu ne garde rien d'un épisode à l'autre (même décision que l'enveloppe de C1 à C4). **Recommandé : la garder dans le scénario, ne pas la coder tant que la mémoire n'existe pas** (la maquette de carte pose justement la question).
7. **F7 : plusieurs parties côte à côte**, pour faire voir que le hasard donne des parties différentes et une même tendance. **Recommandé : oui.**
8. **F7 : $S = k \log W$** au niveau « prouver », le logarithme admis. **Recommandé : oui, en « prouver » seulement.**
9. **F8 : voir dans la boîte, mesurer par le pas au hasard** (section 2.3). **Recommandé : oui**, en le disant dans « ce qu'on admet ».
10. **L'ordre de codage** : F5 (scénario prêt, ferme la porte des épisodes 5 et 6b), puis F2, F6, F7. **Recommandé.**
11. **Un épisode de mathématiques « compter les façons »** (`LIGNE-CHALEUR.md`, décision 8), appelé par F7 : il prolonge la ligne de la mesure. **Recommandé : le scénariser après F7.**

---

## 10. À vérifier avant intégration

- Le tableau complet de Boyle (25 lignes) sur le scan de la *Defence* ; le titre exact de 1660 sur une page de titre ; la mention nominative de Linus.
- Pendle Hill et la date du 27 avril 1661 (Towneley et Power).
- L'usage de « loi de Mariotte » en France.
- La valeur 0,003665 de Regnault (ses mémoires de 1842) ; le jeu emploie 0,00367, lu dans sa *Relation* de 1847.
- Les nombres de Black (capacité du mercure, chaleur latente) dans ses *Lectures*.
- L'écriture $S = k \log W$ : de Boltzmann, ou de Planck ?
- Brown et les poussières non vivantes (son texte de 1828).
- Les images et leurs licences : la figure des trajectoires de Perrin (1909), le tube de Boyle, le canon de Rumford.

## 11. Sources lues le 22 novembre 2026

- Boyle : Science History Institute, « Full Boyle », https://www.sciencehistory.org/stories/magazine/full-boyle ; *A Defence of the Doctrine touching the Spring and Weight of the Air* (1662), scan, MIT OpenCourseWare, https://ocw.mit.edu/courses/21l-016-learning-from-the-past-drama-science-performance-spring-2009/b324c031157d6c3352dacdd21aa7d28a_MIT21L_016s09_read07_boyle_defense.pdf ; transcription du tableau, https://www.chemteam.info/GasLaw/Gas-Boyle-Data.html ; C. Webster (1965), https://www3.nd.edu/~powers/ame.20231/webster1965.pdf
- Mariotte : Le Moyne College, https://web.lemoyne.edu/giunta/mariotte.html
- Black : *Lectures on the Elements of Chemistry* (1803), Le Moyne College, https://web.lemoyne.edu/giunta/blackheat.html ; préface de Robison (1806), https://archive.org/download/2543060RX1.nlm.nih.gov/2543060RX1_djvu.txt
- Lavoisier : *Méthode de nomenclature* (trad. 1788), https://web.lemoyne.edu/giunta/nomenclature.html ; *Traité* (1789), https://web.lemoyne.edu/giunta/lavoisier2.html
- Rumford, *Philosophical Transactions* 88 (1798), https://av8n.com/physics/refs/rumford-1798.html
- Joule (1850), https://jimclifford.ca/philosophical-transactions-ocr-1665-1869/articles/jstor-108427/
- Krönig (1856), Crossref 10.1002/andp.18561751008 ; Clausius (1857), https://web.lemoyne.edu/giunta/CLAUSIUS57.html ; Clausius (1865), https://web.lemoyne.edu/giunta/Clausius1865.pdf
- Waterston : Royal Society, https://royalsociety.org/blog/2023/03/every-cloud
- Amontons : Dictionary of Scientific Biography, https://encyclopedia.com/science/dictionaries-thesauruses-pictures-and-press-releases/amontons-guillaume ; Gay-Lussac (1802), https://web.lemoyne.edu/giunta/gaygas.html ; Regnault, *Relation des expériences* (1847), https://archive.org/download/relationdesexpr00regngoog/relationdesexpr00regngoog_djvu.txt ; Kelvin (1848), https://web.lemoyne.edu/giunta/KELVIN.html
- Ehrenfest (1907), scan, https://www.lorentz.leidenuniv.nl/IL-publications/sources/Ehrenfest_07b.pdf ; Boltzmann, Wien Geschichte Wiki, https://www.geschichtewiki.wien.gv.at/Ludwig_Boltzmann ; la tombe, https://fotoeins.com/2018/06/25/vienna-wien-finding-boltzmann/
- Brown (1828), scan, https://www.rpgroup.caltech.edu/marseillePBoC2024/assets/pdfs/Brown1828.pdf ; Einstein (1905), Crossref 10.1002/andp.19053220806 ; Perrin (1909), https://reliam.ensam.eu/server/api/core/bitstreams/ce6dcee2-f054-4807-b954-28b6973cdc12/content ; Nobel 1926, https://www.nobelprize.org/prizes/physics/1926/summary/
- Étymologies : TLF (CNRTL), https://www.cnrtl.fr/etymologie/
