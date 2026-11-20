# Lignes du courant et de l'eau — scénarios complets (É1 à É6, C1 à C4)

Rédigé le 19 novembre 2026, à partir de `ZONE-ELECTRICITE.md`, `LIGNE-CHIMIE-EAU.md`, `CADRAGE.md`, `CARTE.md`, `PASTILLES-ETYMOLOGIQUES.md` et des neuf règles de `PARCOURS-OSCILLATEUR.md`.
État : **proposition, à valider par Jérôme.** Aucun code. Ce qui était validé est résumé sans changement ; ce qui est neuf est marqué **[proposition]**.

---

## 0. Résumé en quinze lignes

1. Dix épisodes portés au niveau du scénario complet : les 11 étapes de la matrice, les valeurs et leur origine, ce qu'on admet, une carte souvenir sourcée.
2. É1 (validé) est seulement résumé. É2, C1 à C4 (proposés) sont complétés. É3 à É6 (plans) sont entièrement écrits ici, et sont donc des propositions.
3. Tous les ordres de grandeur ont été calculés avec python3 (section 1) : 0,76 V par couple, 37 mL et 19 mL de gaz en 10 min à 0,5 A, 0,07 mm/s pour les électrons d'un fil, etc.
4. Les dates clés sont vérifiées sur des sources primaires ou savantes (section 17). Quelques corrections : Ørsted voit l'aiguille bouger en avril 1820 (le pamphlet est de juillet) ; « anode », « cathode » et « ion » viennent de Whewell, pas de Faraday seul ; Berzelius écrit l'eau « 2H + O » ; Lavoisier annonce 82/18 et 86/14 en 1785, pas 85/15.
5. Trois anecdotes nouvelles, vérifiées : le compteur électrique d'Edison, qui pesait des plaques de zinc (É4) ; le père et le fils Thomson, l'un prix Nobel pour l'électron-particule, l'autre pour l'électron-onde (É5) ; Volta et « l'air inflammable des marais » de 1776, qui donne enfin son accroche à C3.
6. Une proposition de structure : É6 devient « Ohm, 1827 » et se joue **entre É3 et É4**. La zone suit alors l'ordre des dates et finit sur l'ouverture de l'enveloppe en 1897.
7. Les mathématiques trouvent leurs jonctions : les relatifs (somme en É1, produit des signes en É4, tour de boucle en É6), les entiers et les multiples (C1, C3, C4, et le cuivre qui porte deux charges en É4), la proportionnalité (É2, É3, É4, É6, C1).
8. Avec l'oscillateur : la tension comme hauteur (É6 et O6b), l'énergie qui coûte et rend (C2 et O5), le mot tension (É2 et O1).
9. Pour Saul (4e en 2026-2027) : le programme de physique-chimie en vigueur est celui de 2020, et le programme de maths de 2020 s'applique encore en 4e cette année. Les épisodes les plus utiles pour lui sont É3, É6 (révisé), É2, C1, C3 et C4.
10. Quatre points restent fragiles : la valeur d'un couple de Volta (non mesurée par une source primaire), le rapport des volumes de C1, la longueur de É6, et la mole, qui reste une porte fermée.
11. Pastilles : dix-neuf mots et quatre symboles vérifiés dans le TLF (CNRTL), avec cinq corrections à l'inventaire (section 13).
12. Dix-sept décisions sont posées à Jérôme, chacune avec ma recommandation (section 15).
13. **Ordre de développement recommandé** : É2, puis C1 (même pile, même date, et la paillasse 3D à éprouver), puis É3, puis É6 révisé (Ohm), puis C3.
14. Ensuite C2, É4, C4 et enfin É5, qui ouvre l'enveloppe et clôt la zone.
15. Raison de cet ordre : la pile sert aux deux lignes, et le programme de 4e de Saul porte sur les circuits (É3, É6) et sur la redistribution des atomes (C1, C3).

---

## 1. Ordres de grandeur calculés (python3, 19 novembre 2026)

Constantes admises : $e = 1{,}602 \times 10^{-19}$ C, $N_A = 6{,}022 \times 10^{23}$ mol$^{-1}$, $F = e\,N_A = 96\,485$ C/mol, volume molaire à 20 °C et 1 atm : 24,06 L/mol, $g = 9{,}81$ N/kg.

| Grandeur | Calcul | Résultat | Épisode |
|---|---|---|---|
| Un couple zinc / eau salée / cuivre | potentiels : Zn à $-0{,}76$ V, dégagement de dihydrogène | **environ 0,76 V à vide** (admise, voir É2) | É2 |
| Pile Daniell, pour comparer | $0{,}34 - (-0{,}76)$ | 1,10 V | É2 |
| Pile de 17 couples (Nicholson) | $17 \times 0{,}76$ | 12,9 V | C1 |
| Seuil de l'électrolyse de l'eau | 1,23 V en théorie, environ 2 V en pratique | 3 couples au moins | É2, C1 |
| Charge d'un ballon frotté | $10^{-8}$ à $10^{-7}$ C (ordre de grandeur admis) | $6 \times 10^{10}$ à $6 \times 10^{11}$ électrons, soit 2 sur mille milliards de ceux d'un gramme de matière | É1 |
| 1 coulomb | $1/e$ | $6{,}24 \times 10^{18}$ électrons | É3 |
| Lampe de poche, 0,3 A pendant 10 min | $Q = I\,t$ | 180 C, soit $1{,}1 \times 10^{21}$ électrons | É3 |
| Électrolyse, 0,5 A pendant 10 min | $Q = 300$ C ; $n(\mathrm{H_2}) = Q/2F$ ; $n(\mathrm{O_2}) = Q/4F$ | 37,4 mL de dihydrogène, 18,7 mL de dioxygène | C1, É4 |
| Pentes des deux droites de C1 | à 0,5 A | 3,74 et 1,87 mL/min | C1 |
| Eau défaite dans ce temps | $Q/2F \times 18$ g/mol | 28 mg, soit $9{,}4 \times 10^{20}$ molécules | C1 |
| Cuivre déposé, 1 A pendant 1 h | $Q\,M/(2F)$ | 1,186 g (0,329 mg par coulomb) | É4 |
| Argent déposé, 1 A pendant 1 h | $Q\,M/F$ | 4,025 g (1,118 mg par coulomb) ; 3,39 fois le cuivre | É4 |
| Argenter une cuillère : 0,5 g à 0,5 A | $t = m/(k\,I)$ | 15 min | É4 |
| Zinc du compteur d'Edison, 1 A·h | $Q\,M/(2F)$ | 1,220 g (Edison donnait 1,2133 g) | É4 |
| Vitesse des électrons, fil de cuivre de 1 mm², 1 A | $v = I/(n\,e\,S)$, $n = 8{,}5 \times 10^{28}$ m$^{-3}$ | **0,074 mm/s** : 1 m en 3 h 45 | É5 |
| $e/m$ de l'électron et de l'ion hydrogène | | $1{,}76 \times 10^{11}$ et $9{,}6 \times 10^{7}$ C/kg : rapport 1836 | É5 |
| Énergie d'1 C sous 1,5 V | $E = Q\,U$ | 1,5 J : soulever 100 g de 1,53 m | É6 |
| Pile AA (2500 mA·h, 1,5 V) | $9000 \text{ C} \times 1{,}5$ V | 13,5 kJ : soulever 1 kg de 1376 m | É6 |
| Lampe 4,5 V, 0,3 A, 1 h | $U\,I\,t$ | 4,86 kJ | É6 |
| Former 18 g d'eau | 286 kJ (admis) | soulever 1 kg de 29 km | C2 |
| Masse d'hydrogène dans l'eau | $2 \times 1{,}008 / 18{,}015$ | 11,2 % ; 1 g d'hydrogène pour 7,94 g d'oxygène | C2, C4 |
| Lavoisier 1785, 82/18 et 86/14 | rapports oxygène/hydrogène | 4,56 et 6,14 au lieu de 7,94 | C2 |
| Cavendish : 423 mesures d'air inflammable pour 1000 d'air commun | $423/(1000 \times 0{,}209)$ | 2,02 volumes pour 1 | C2 |
| 2 L de dihydrogène + 1 L de dioxygène | masses 0,168 g + 1,330 g | 1,5 g d'eau, soit 1,5 mL : **3 L de gaz donnent une cuillère à café d'eau** (divisé par 2000) | C2 |
| Si l'eau est $\mathrm{HO}$ / $\mathrm{H_2O}$ | rapport des masses d'atomes | O pèse 7,94 / 15,87 fois H | C4 |
| Méthane brûlé, 16 g | $2 \times 18$ g | 36 g d'eau ; 1 L de gaz donne 1,5 g d'eau | C3 |

---

## 2. Ce qui traverse les deux lignes

- **L'enveloppe scellée (validée, É1 → É5)** et **la seconde enveloppe [reprise de `LIGNE-CHIMIE-EAU.md`, idée 6]** : à la fin de C1, le joueur parie sur la formule de l'eau ; elle s'ouvre en C4.
- **Une pile pour deux lignes.** La pile de É2 est l'objet que reçoivent C1 (1800), É4 (1834) et, en carte, Davy (1807). Le carnet la transmet avec sa valeur par couple.
- **Les origines des valeurs** : lue, calculée, admise ; plus **comptée** pour un nombre d'atomes (proposition de `LIGNE-CHIMIE-EAU.md`, décision 3), que j'étends aux charges élémentaires comptées en jetons (É1, É4).
- **Ordre de jeu proposé [proposition]** : É1 (1747), É2 (1800), É3 (1820), **É6 (1827)**, É4 (1834), É5 (1897). Les étiquettes restent celles de `CARTE.md`, pour ne pas casser les jonctions.

---

## 3. É1 — Le pari de Franklin (1747) — validé, résumé

**Résumé du validé.** Philadelphie, 1747 ; tige de verre et soie, bâton de résine et fourrure, deux boules suspendues. Échauffement : jetons donnés, $(+5) + (-3)$, ballon et papiers. Étape 1, Du Fay (1733) : deux électricités ; étape 2, Franklin : un seul fluide qui passe, rien n'est créé ; étape 3, le pari (verre ou soie, qui a reçu le surplus ?) part dans l'enveloppe « à ouvrir en 1897 ». Calcul : $+3$ et $-3$, somme nulle ; deux boules à $+6$ et $-2$ se touchent : $+2$ chacune ; défi à trois contacts. Prouver : les deux modèles prédisent la même chose. Trouvaille : charge, positif, négatif, conservation. Porte : « Comment faire couler l'électricité sans qu'elle s'arrête ? »

**Valeurs.** Charges en jetons : **comptées**. Partage égal entre deux boules identiques : **admis**. Ordre de grandeur réel (carte « et en vrai ? ») : $10^{-8}$ à $10^{-7}$ C pour un ballon frotté, soit cent milliards d'électrons environ, ce qui ne représente que deux électrons sur mille milliards (**calculé**, la charge du ballon est **admise**, à vérifier).

**Ce qu'on admet.** Air sec ; le signe dépend des deux matériaux frottés ; deux boules identiques.

**Carte souvenir, vérifiée.**
- Le tube de verre : envoyé par Peter Collinson à la Library Company de Philadelphie « in 1745 (or possibly 1746) » (DSB, I. B. Cohen). « Plus » et « minus » paraissent dans la lettre à Collinson du 25 mai 1747. Le DSB crédite Franklin de *plus/minus*, *positive/negative*, *charge* et *battery* ; sa « batterie électrique » est faite de 11 vitres armées de plomb. **À vérifier** : qu'il ait été le tout premier à dire *positive* et *charge* au sens strict.
- **« Vrai ou légende ? » le cerf-volant.** *En partie vrai, mal raconté.* Franklin publie le récit dans la *Pennsylvania Gazette* du 19 octobre 1752 (une lettre datée du 1er octobre). La date de juin 1752 vient de Priestley (1767). Un mois plus tôt, le 10 mai 1752, Dalibard avait fait à Marly l'expérience de la tige proposée par Franklin. Franklin n'a pas été foudroyé : la clé donnait des étincelles parce que la ficelle mouillée se chargeait. Richmann, à Saint-Pétersbourg, est mort le 6 août 1753 en refaisant une expérience de ce genre. Tom Tucker (*Bolt of Fate*, 2003) soutient que le cerf-volant est un canular ; cette thèse est contestée. Le jour exact de juin est inconnu.

**Pastilles.** Électricité (section 13) ; positif, négatif ; batterie (type 2).

**Liens.** Maths : addition des relatifs (cycle 4, déjà vue en 5e) ; jonction proposée avec la porte fermée « les nombres relatifs » (`CARTE.md` 8). Oscillateur : aucun.

---

## 4. É2 — La pile de Volta (1800) — proposé, complété

**Repris de `ZONE-ELECTRICITE.md`** : accroche Galvani (Bologne, années 1780) et Volta (Pavie) ; dispositif zinc, cuivre, cartons salés, appareil de mesure ; échauffement (balance ×2 ; $(+4)+(-1)$ ; les boules de É1) ; étapes 1 à 3 (l'animal ou les métaux ; le couple ; empiler) ; $U = n \times u$ et $U = (n_{\text{endroit}} - n_{\text{envers}}) \times u$ ; flèches de poussée bout à bout ; trouvaille tension et volt ; porte « qu'est-ce qui circule, et dans quel sens ? ».

**Compléments [proposition].**
- **Accroche datée** : préciser « Côme, 20 mars 1800 : Volta écrit à Joseph Banks, président de la Royal Society ». Galvani publie ses grenouilles en 1791 (*De viribus electricitatis in motu musculari commentarius*).
- **Pari de l'étape 3** : « avec 2 couples, la poussée est-elle la même, double, ou quadruple ? ». Le second pari : « un couple posé à l'envers ajoute-t-il ou retire-t-il ? ».
- **Formule et geste** : $U = n \times u$ en tuiles ; le joueur **isole $n$** : $n = U/u$. Défi : « pour défaire l'eau, il faut environ 2 V. Combien de couples ? » $2/0{,}76 = 2{,}6$, donc **3 couples** (le joueur arrondit au-dessus : un entier, pas une fraction de couple). Ce défi est la jonction É2–C1.
- **Défi bis** : une pile de 9 V du commerce. Combien de couples de Volta ? Environ 12. (Une pile de 9 V contient en fait six éléments de 1,5 V : carte « et en vrai ? ».)
- **Lien maths** : la droite $U$ en fonction de $n$ ne prend que des valeurs entières en abscisse. C'est une proportionnalité sur les entiers, avec des relatifs quand on retourne des couples.

**Valeurs.**

| Valeur | Origine |
|---|---|
| tension d'un couple, $u \approx 0{,}76$ V | **admise** : potentiel du zinc face au dégagement de dihydrogène. Aucune mesure primaire trouvée ; à mesurer (citron, multimètre) |
| nombre de couples $n$ | **compté** |
| tension de la pile | **calculée** ($n \times u$), puis **lue** sur l'appareil : le jeu compare |

**Ce qu'on admet.** Volta croit que le contact des métaux suffit ; en fait une réaction chimique use le zinc (porte vers C2). L'appareil de mesure est un anachronisme (le voltmètre n'existe pas en 1800 ; Volta jugeait la tension avec des électromètres et avec sa langue). La tension baisse dès qu'un courant passe.

**Ordres de grandeur.** 0,76 V par couple ; 3 couples pour défaire l'eau ; 17 couples (la pile de Nicholson et Carlisle) donnent environ 13 V.

**Carte souvenir, vérifiée.** La lettre du 20 mars 1800 (Royal Society, cote L&P/11/137), lue le 26 juin 1800, est publiée dans les *Philosophical Transactions*, vol. 90, p. 403-431, sous le titre « On the Electricity Excited by the Mere Contact of Conducting Substances of Different Kinds ». **Le titre même porte l'erreur de Volta** : « par le simple contact ». Volta présente la pile à l'Institut, devant Bonaparte, le 7 novembre 1801 (sources secondaires ; la date de la médaille varie : **à vérifier**).
- **« Vrai ou légende ? »** : Lucia Galvani, l'épouse, aurait vu la grenouille sursauter en cuisine. **À vérifier** (non recherché ; je le crois légendaire).

**Pastilles.** Pile, tension, volt, galvaniser (section 13). Le **clou galvanisé** de l'expérience à la maison est recouvert de zinc : c'est lui qui apporte le zinc du couple. Le mot vient de Galvani, l'usage du zinc n'a rien à voir avec les grenouilles (sens attesté en 1861).

**Liens.** Maths : jonction M2–É2 (la droite), produit d'un entier par une valeur. Oscillateur : O1–É2, le *tensio* de Hooke. Programme : « Loi d'additivité des tensions (circuit à une seule maille) » (cycle 4, 2020) : empiler des couples, c'est l'additivité des tensions. **Utile à Saul.**

**Points fragiles.** La valeur par couple, à mesurer ; la « poussée » n'est pas une force (le dire, et le reprendre en É6).

---

## 5. É3 — La flèche d'Ampère (1820) — plan, entièrement proposé

1. **Accroche** : Copenhague, 21 avril 1820. Pendant un cours, Hans Christian Ørsted fait passer le courant d'une pile dans un fil posé au-dessus d'une boussole. L'aiguille bouge. Il publie le 21 juillet un mémoire latin de quatre pages. À Paris, en septembre, André-Marie Ampère se met au travail : il lit ses mémoires à l'Académie les 18 et 25 septembre. Pour dire de quel côté l'aiguille tourne, il faut d'abord dire dans quel sens va le courant.
2. **Dispositif** : la pile de É2 (le carnet la transmet), un long fil, une boussole sur la table, puis une lampe. Le fil est posé dans l'axe de l'aiguille, au-dessus d'elle. Ce qu'on néglige : le champ de la Terre est seulement ce qui oriente l'aiguille au repos. À la maison : une pile de 4,5 V, un fil, une boussole (court-circuit bref seulement : la pile chauffe).
3. **Échauffement** : (1) un robinet remplit un seau de 12 L en 3 min : combien de litres par minute ? ; (2) une route se sépare en deux ; 50 voitures par minute arrivent au carrefour, 20 prennent à gauche : combien à droite ? (question qui sème l'idée) ; (3) dans É2, une pile de 3 couples donne 2,3 V : si on retourne la pile, que devient la flèche de poussée ?
4. **Pari** : on fait passer le courant dans le fil posé au-dessus de l'aiguille. L'aiguille reste immobile, tourne un peu, ou se met en travers ? Puis : on retourne la pile, que fait l'aiguille ?
5. **Manipulation** : l'aiguille dévie ; elle dévie à l'opposé si on retourne la pile, ou si on passe le fil sous l'aiguille. Le joueur doit **écrire la règle** et constate qu'il lui manque un mot : le sens du courant. Il place alors le « bonhomme d'Ampère » couché le long du fil, et choisit, comme Ampère, que le courant va du pôle + vers le pôle − à l'extérieur de la pile. Ensuite, la boussole devient un compteur (le « multiplicateur » à plusieurs tours de fil, 1820) : le joueur la place en trois points d'une boucle avec une lampe. La déviation est la même partout. Puis deux lampes en dérivation : les deux courants s'ajoutent au carrefour.
6. **Flèches** : une flèche de courant sur chaque fil, du + vers le − dehors, du − vers le + dans la pile. Des jetons de charge positive (ceux de É1) défilent dans le sens des flèches. Au carrefour, les jetons se partagent : aucun ne disparaît. C'est la conservation de É1, devenue un débit.
7. **Formule** : en mots, « le courant, c'est la charge qui passe chaque seconde ». En tuiles : $I = \dfrac{Q}{t}$. Le geste : **isoler $Q$** ($Q = I \times t$). Seconde formule, au carrefour : $I = I_1 + I_2$ ; le joueur **isole $I_2$** : $I_2 = I - I_1$.
8. **Défi** : une lampe de poche consomme 0,3 A. Pendant 10 min, combien de charges passent ? 180 C. Défi bis : au carrefour, 0,5 A arrivent, 0,2 A partent vers la lampe 1. Combien vers la lampe 2 ?
9. **Trouvaille** : courant électrique, intensité, sens conventionnel, circuit en série, en dérivation, ampère (unité, nommée en 1881).
10. **Carte souvenir** : la phrase d'Ampère, 1820 : « je sous-entendrai, après les mots *sens du courant électrique*, ceux-ci : *de l'électricité positive* ». Le sens conventionnel n'est pas une erreur : c'est un choix de mots, qui suit le choix de Franklin (le verre est positif). Image : le bonhomme d'Ampère (**à chercher** dans Gallica ou sur le site Ampère du CNRS).
   - **« Vrai ou légende ? » Ørsted a découvert l'électromagnétisme par hasard, devant ses étudiants.** *En partie vrai.* Le seul témoignage est une lettre de Christopher Hansteen à Faraday, le 30 décembre 1857, trente-sept ans après. Hansteen dit qu'Ørsted serait « tombé dessus par accident », puis il nuance : « non sans raison ». Des historiens jugent ce récit douteux : Ørsted cherchait ce lien depuis des années.
11. **Porte** : « Dans un fil de métal, on ne voit rien bouger. Dans l'eau salée, peut-on voir ce qui circule ? » (vers É6 si l'ordre de jeu proposé est retenu : « La pile pousse, le courant passe. Pourquoi une lampe laisse-t-elle passer moins de courant qu'un fil ? »).

**Valeurs.**

| Valeur | Origine |
|---|---|
| déviation de l'aiguille | **lue** |
| intensité | **lue** sur le multiplicateur, puis sur un ampèremètre (anachronisme annoncé) |
| charge $Q$ | **calculée** ($I \times t$) |
| durée | **lue** (l'application chronomètre) |

**Ce qu'on admet.** Le sens du courant est une convention : rien dans l'expérience ne dit quel signe se déplace. L'aiguille ne mesure pas l'intensité de façon proportionnelle (l'angle n'est pas l'intensité) ; l'appareil gradué est admis. Le coulomb n'a été nommé qu'en 1881.

**Ordres de grandeur.** 1 A, c'est $6{,}24 \times 10^{18}$ charges élémentaires par seconde ; la lampe de poche fait passer $10^{21}$ électrons en 10 min. Ce sont des puissances de 10 : bonne occasion de les manier.

**Pastilles.** Courant ; ampère (nom propre devenu unité) ; circuit (latin *circuitus*, « le tour » : **à vérifier**, non recherché).

**Liens.** Maths : quotient $Q/t$ et débit (proportionnalité) ; soustraction au carrefour ; puissances de 10 et écriture scientifique (cycle 4 : « Notation scientifique », « Puissance d'un nombre »). Programme : « L'intensité du courant électrique est la même en tout point d'un circuit qui ne compte que des dipôles en série » et « Loi d'additivité des intensités (circuit à deux mailles) ». **C'est l'épisode le plus directement utile à Saul cette année.** Seconde : « Loi des nœuds ».

**Points fragiles.** Le bonhomme d'Ampère est difficile au doigt sur un écran plat (3D, ou vue de dessus) ; la règle de la boussole n'est pas au programme de 4e, elle sert seulement à faire sentir le besoin d'une convention. Dix minutes : probablement trop ; la boucle série et le carrefour peuvent devenir un É3b.

---

## 6. É4 — Les chemins de Faraday (1834) — plan, entièrement proposé

1. **Accroche** : Londres, avril 1834. Michael Faraday, ancien apprenti relieur devenu directeur de laboratoire à la Royal Institution, a mesuré ce que le courant dépose dans les liquides. Il lui manque des mots. Le 24 avril, il écrit au savant de Cambridge William Whewell. Le lendemain, Whewell lui propose « anode » et « cathode ».
2. **Dispositif** : une cuve de sulfate de cuivre (bleu), deux plaques de cuivre, la pile, l'ampèremètre de É3, une balance. À côté, un tube en U où des ions colorés migrent (**protocole à vérifier** : ions cuivre bleus vers une plaque, ions chromate jaunes vers l'autre). Ce qu'on néglige : l'échauffement de la cuve.
3. **Échauffement** : (1) dans É3, un courant de 0,5 A passe pendant 10 min : combien de coulombs ? ; (2) combien vaut $(-4) \times (-1)$ ? (question qui sème l'idée : un moins qui va à contresens compte comme un plus) ; (3) 100 billes pèsent 200 g : combien pèsent 350 billes ?
4. **Pari** : le courant dure deux fois plus longtemps. La plaque reçoit-elle la même masse de cuivre, le double, ou le quadruple ? Second pari : deux cuves en série, l'une au cuivre, l'autre à l'argent. Le même courant y dépose-t-il la même masse ?
5. **Manipulation** : une plaque rosit et s'alourdit, l'autre maigrit d'autant. Le joueur pèse (valeur **lue**). Le graphique de la masse en fonction de la charge est une droite. Avec l'argent, la droite est 3,39 fois plus pentue. Sur la paillasse, le joueur compte : chaque ion cuivre porte **deux** charges, chaque ion argent **une** seule. À charge égale, il passe deux fois moins d'atomes de cuivre.
6. **Flèches** : dans le liquide, les ions positifs vont dans le sens de la flèche du courant, les ions négatifs à contresens, en même temps. Le joueur compte, à travers une tranche, ce qui passe en une seconde : 6 charges $+$ vers la droite, 4 charges $-$ vers la gauche. Le courant vers la droite vaut $(+6) \times (+1) + (-4) \times (-1) = 10$. C'est l'idée qui démine de la zone : **le courant est une comptabilité de charges**.
7. **Formule** : en mots, « la masse déposée est proportionnelle à la charge ». En tuiles : $m = k \times Q$, puis $m = k \times I \times t$. Le geste : **isoler $t$**. Niveau « prouver » (porte fermée « la balance ») : $k = \dfrac{M}{z\,F}$, avec $z = 2$ pour le cuivre.
8. **Défi** : argenter une cuillère avec 0,5 g d'argent sous 0,5 A ($k = 1{,}118$ mg/C). Combien de temps ? 15 min. Défi bis, le compteur d'Edison : la plaque de zinc a perdu 1,22 g. Combien d'ampères-heures facturer ? 1 A·h.
9. **Trouvaille** : électrolyse, électrode, anode, cathode, ion, cation, anion, électrolyte ; première loi de Faraday.
10. **Carte souvenir** : les lettres d'avril-mai 1834. Faraday propose *electrolyte*, *electrode*, et refuse lui-même des mots tirés de l'est et de l'ouest (*east-ode*, *oriode*, *anatolode*). Whewell répond « anode » et « cathode », « de bons vrais mots grecs », puis « anion », « cation » et « ion » début mai. Carte bis : le compteur d'Edison (1881-1882) : un employé changeait chaque mois deux plaques de zinc pesées ; la perte de masse donnait la facture. La pesée était si coûteuse que ce compteur a été abandonné.
    - **« Vrai ou légende ? » Faraday au ministre : « Un jour, monsieur, vous pourrez la taxer ».** *Légende probable.* Le premier récit connu date de 1899 (Lecky), de troisième main, trente ans après la mort de Faraday. Gladstone, souvent nommé, n'est devenu Premier ministre qu'en 1868, l'année d'après.
11. **Porte** : « Dans l'eau salée, les porteurs se voient : ce sont des atomes chargés. Et dans un fil de cuivre, qui porte le courant ? »

**Valeurs.**

| Valeur | Origine |
|---|---|
| masses des plaques avant et après | **lues** |
| charge | **calculée** ($I \times t$, É3) |
| $k$ du cuivre, 0,329 mg/C | **calculé** (pente de la droite), puis **admis** pour l'argent (1,118 mg/C) |
| charges d'un ion (2 pour le cuivre, 1 pour l'argent) | **admises** (« comptées » sur le modèle) |

**Ce qu'on admet.** La plaque de cuivre perd exactement ce que l'autre gagne (vrai avec des plaques de cuivre ; faux avec des électrodes inertes). Le nombre de charges d'un ion est donné. La mole et $F$ restent derrière la porte « la balance ».

**Ordres de grandeur.** 1 A pendant 1 h dépose 1,19 g de cuivre ou 4,03 g d'argent ; 0,5 A pendant 10 min défait 28 mg d'eau (C1).

**Pastilles.** Ion, anode, cathode, électrode, électrolyse (section 13). **Anode et cathode sont de type 2** : « le chemin qui monte » et « le chemin qui descend » ne parlent pas de hauteur. Faraday orientait ses électrodes d'après le soleil, qui se lève à l'est : ses mots rejetés (*east-ode*, *oriode*) le montrent, et Whewell a gardé l'image du lever et du coucher (lecture du paragraphe 663 des *Experimental Researches* **à vérifier**).

**Liens.** Maths : **produit des signes** (multiplication des relatifs, cycle 4 ; au nouveau programme, 4e à partir de 2027) ; proportionnalité ; l'entier 2 du cuivre. Chimie : jonction É4–C1 (le même phénomène). Programme : « Notions de molécules, atomes, ions » et « Associer le caractère acide ou basique à la présence d'ions H+ et OH- » (cycle 4) ; en seconde, « Déterminer la charge électrique d'ions monoatomiques courants ».

**Points fragiles.** La balance (porte fermée) ; le modèle des ions qui « portent » le courant cache ce qui se passe aux électrodes ; protocole et sécurité du tube en U à vérifier (le chromate est toxique : vidéo plutôt que geste à la maison).

---

## 7. É5 — Le porteur démasqué (1897) — plan, entièrement proposé

1. **Accroche** : Londres, Royal Institution, 30 avril 1897. Joseph John Thomson, directeur du laboratoire Cavendish de Cambridge, annonce des « corpuscules » mille fois plus légers que l'atome d'hydrogène. Un auditeur croit qu'il « se paie leur tête ». L'enveloppe de 1747 attend sur la table.
2. **Dispositif** : un tube de verre presque vide d'air, une plaque à chaque bout reliée à une forte tension, un écran qui s'éclaire où le rayon le frappe ; deux plaques chargées et un aimant de part et d'autre. Ce qu'on néglige : le reste de gaz. Pas de version à la maison (haute tension) ; l'ancien téléviseur à tube en était une.
3. **Échauffement** : (1) dans É1, une boule négative est approchée d'une tige de verre frottée (positive) : s'attirent-elles ? ; (2) $10^{3} \times 10^{4} = ?$ ; (3) on ouvre un tuyau d'arrosage déjà plein : l'eau sort-elle tout de suite au bout, même si chaque goutte avance lentement ? (question qui sème l'idée)
4. **Pari** : on place une plaque $+$ au-dessus du rayon et une plaque $-$ au-dessous. Le rayon monte, descend, ou reste droit ?
5. **Manipulation** : le rayon monte vers la plaque $+$ : il est négatif. Thomson y arrive en 1897 parce que son tube est mieux vidé que celui de Hertz (1883). L'aimant le courbe aussi. **L'enveloppe s'ouvre** : le verre frotté a **perdu** des électrons, la soie en a **gagné**. Si le fluide unique de Franklin est fait d'électrons, c'est la soie qui a reçu le surplus. Le joueur relit son pari de É1.
6. **Flèches** : dans un fil, la flèche du courant (sens conventionnel, É3) et les flèches des électrons, opposées. Les deux descriptions comptent la même chose (É4).
7. **Formule** : en une seconde, les électrons qui passent une tranche du fil sont ceux d'un petit cylindre de longueur $v$. Leur nombre est $n \times S \times v$, et il vaut aussi $I/e$. En tuiles : $I = n\,e\,S\,v$. Le geste : **isoler $v$**, $v = \dfrac{I}{n\,e\,S}$.
8. **Défi** : un fil de cuivre de 1 mm² porte 1 A. À quelle vitesse avancent les électrons ? 0,074 mm/s : un mètre en près de quatre heures. Pourquoi la lampe s'allume-t-elle tout de suite ? Le tuyau plein de l'échauffement.
9. **Trouvaille** : électron, charge élémentaire, rayon cathodique ; le sens conventionnel n'est pas celui des électrons, et ce n'est pas grave.
10. **Carte souvenir** : le mot « électron » existait avant la découverte : George Johnstone Stoney l'a forgé en 1891 pour la charge élémentaire ; Thomson disait « corpuscule ». La même année 1897, Wiechert mesure aussi le rapport de la charge à la masse.
    - **« Vrai ou légende ? » Le père a eu le prix Nobel pour avoir montré que l'électron est une particule, le fils pour avoir montré que c'est une onde.** *Vrai.* J. J. Thomson, Nobel de physique 1906 ; son fils George Paget Thomson, Nobel 1937 (avec Davisson), pour la diffraction des électrons.
11. **Porte** : « Le courant compte des charges. Mais que transporte-t-il, au juste, de la pile à la lampe ? » (Si l'ordre proposé est retenu, É5 est le dernier épisode : la porte s'ouvre alors vers la ligne de l'eau, C4, « l'atome est-il insécable ? », ou vers la chaleur.)

**Valeurs.**

| Valeur | Origine |
|---|---|
| sens de déviation | **lu** |
| $e = 1{,}6 \times 10^{-19}$ C | **admise** (mesurée par Millikan en 1909 : porte fermée) |
| $n = 8{,}5 \times 10^{28}$ électrons libres par m³ | **admise** (constante de table) |
| $I$, $S$ | **lues** |
| $v$ | **calculée** |

**Ce qu'on admet.** Tous les électrons avancent à la même vitesse moyenne (en réalité, ils s'agitent très vite en tous sens et ne dérivent que lentement). Un électron libre par atome de cuivre. La valeur de $e$.

**Pastilles.** Électron (section 13, type 2) ; atome (type 2 : « qu'on ne peut couper », alors que Thomson vient justement d'en extraire un morceau).

**Liens.** Maths : puissances de 10 et écriture scientifique (cycle 4) ; isoler une lettre dans un produit de quatre facteurs. Programme : « Constituants de l'atome […], électrons » (cycle 4, mais « peut être réservée à la classe de 3e »). Pour Saul, la vitesse des électrons est un « plus », pas un attendu.

**Points fragiles.** La formule à quatre lettres est lourde : au niveau « voir », la donner avec les valeurs, et garder le geste pour « prouver ». Le niveau d'abstraction (le petit cylindre) est le plus haut de la zone.

---

## 8. É6 — La tension comme hauteur — plan, entièrement proposé, avec un changement de structure

**Proposition principale** : donner à É6 l'accroche qui lui manque, Ohm (1827), et le jouer après É3. Le lien maths-physique noté dans `ZONE-ELECTRICITE.md` (Ohm transpose Fourier) devient alors le cœur de l'épisode.

1. **Accroche** : Cologne, 1826. Georg Simon Ohm est professeur de mathématiques et de physique au lycée des Jésuites. Il a lu la théorie de la chaleur de Fourier (1822) : la chaleur coule d'autant plus que la différence de température est grande. Et si le courant coulait de même, poussé par une différence de « tension » ? Il publie en 1827 *Die galvanische Kette, mathematisch bearbeitet* (« le circuit galvanique traité mathématiquement »).
2. **Dispositif** : la pile, un long fil résistant tendu le long d'une règle, un voltmètre dont une pointe reste au bout $-$ et l'autre glisse le long du fil, puis l'ampèremètre de É3. À côté, un **profil en hauteur** du circuit : la pile monte les charges comme un ascenseur, les fils de cuivre sont des paliers plats, le fil résistant et la lampe sont des pentes. Ce qu'on néglige : la résistance des fils de liaison et celle de la pile.
3. **Échauffement** : (1) dans O6b, on soulève 1 kg de 2 m : combien vaut $m\,g\,h$ ? (19,6 J) ; (2) une randonnée : $+300$ m, $-200$ m, $+150$ m, $-250$ m. Où est-on par rapport au départ ? (question qui sème l'idée : un tour de boucle revient à 0) ; (3) dans É2, 3 couples de 0,76 V : quelle tension ?
4. **Pari** : la pointe est posée au milieu du fil. La tension lue vaut-elle toute celle de la pile, la moitié, ou rien ?
5. **Manipulation** : la pointe glisse, la tension croît en ligne droite avec la longueur (M2 à nouveau). Puis le joueur change le nombre de couples : le courant suit, doublé quand la tension double. Il trace $U$ en fonction de $I$ : une droite par l'origine, dont la pente est la résistance du fil.
6. **Flèches, ou leur équivalent** : sur le profil, une flèche montante pour la pile, une flèche descendante pour chaque dipôle. Le joueur les place bout à bout autour de la boucle : leur somme est nulle, comme celle de la randonnée.
7. **Formule** : trois formules en mots, puis en tuiles.
   - $U = R \times I$ (Ohm). Geste : **isoler $I$**, $I = U/R$.
   - $U_{\text{pile}} = U_1 + U_2$ (additivité des tensions, É2), soit en relatifs : $(+U_{\text{pile}}) + (-U_1) + (-U_2) = 0$.
   - $E = Q \times U$, à côté de $E = m \times (g\,h)$. **La tension est une énergie par coulomb, comme $g\,h$ est une énergie par kilogramme.** Geste : isoler $U = E/Q$ ; le volt est un joule par coulomb.
8. **Défi** : une pile AA de 1,5 V fait passer 9000 C dans sa vie. Quelle énergie ? 13,5 kJ. À quelle hauteur cela soulèverait-il 1 kg ? 1376 m, la hauteur d'une montagne, pour une pile de 23 g.
9. **Trouvaille** : potentiel, différence de potentiel, résistance, loi d'Ohm, additivité des tensions ; le volt, un joule par coulomb.
10. **Carte souvenir** : Ohm a modelé ses articles de 1826 sur l'étude de Fourier ; son livre a été reçu froidement. Il quitte son poste de Cologne en mars 1828. En 1841, la Royal Society de Londres lui remet la médaille Copley. Bonus : à Paris, en 1881, un congrès international adopte le volt, l'ohm et l'ampère comme unités : trois savants de cette zone deviennent des unités.
    - **« Vrai ou légende ? » Ohm a été chassé de son poste pour « fausse doctrine ».** *Non établi.* Britannica dit seulement que l'accueil glacial le fit démissionner ; MacTutor, qu'il démissionna pour rester à Berlin. Une source isolée parle de « fausse doctrine » sans preuve : **à vérifier**.
11. **Porte** : « La pile soulève les charges, comme le doigt soulève la bille. Mais d'où la pile tire-t-elle son énergie ? » (vers C2 : défaire coûte, refaire rend ; et porte fermée « la chaleur » : la lampe chauffe, Joule 1841).

**Valeurs.**

| Valeur | Origine |
|---|---|
| tension en un point du fil | **lue** |
| longueur | **lue** |
| intensité | **lue** |
| résistance $R$ | **calculée** (pente) |
| énergie | **calculée** ($Q \times U$) |
| 9000 C d'une pile AA | **admise** (donnée du fabricant : 2500 mA·h, ordre de grandeur) |

**Ce qu'on admet.** Le profil en hauteur est une image : il n'y a pas de pente dans un fil, seulement une énergie par charge qui diminue. La loi d'Ohm n'est vraie que pour certains dipôles et à température constante (une lampe ne la suit pas : contre-exemple à montrer, comme la surcharge du ressort en O1). La pile a sa propre résistance.

**Ordres de grandeur.** 1 C sous 1,5 V soulève 100 g de 1,5 m ; la lampe de poche de É3 dépense 4,9 kJ en une heure.

**Pastilles.** Potentiel (type 2, voir section 13) ; résistance (latin *resistere*, « s'arrêter, tenir tête » : **à vérifier**, non recherché) ; ohm.

**Liens.** Oscillateur : jonction O6b–É6, le rectangle $m\,g\,h$ ; O1, une loi qui a un domaine de validité. Maths : proportionnalité (cycle 4 : la loi d'Ohm y est citée comme exemple de formule de proportionnalité) ; somme de relatifs nulle autour d'une boucle. Programme : « Relation tension-courant : loi d'Ohm », « Loi d'additivité des tensions (circuit à une seule maille) », « Puissance électrique P = U.I » (cycle 4 ; « les aspects énergétiques peuvent être réservés à la classe de 3e ») ; seconde : « Loi des mailles », « Exploiter la caractéristique d'un dipôle ». **Utile à Saul : la loi d'Ohm et l'additivité, cette année.** L'énergie par coulomb est pour Côme.

**Points fragiles.** L'épisode dépasse sans doute dix minutes : je propose de le couper en **É6a « La pente d'Ohm »** (pari, profil, $U = R\,I$, additivité) et **É6b « La tension comme hauteur »** (énergie par charge, $m\,g\,h$). La réserve de `ZONE-ELECTRICITE.md` tient : la tension devient calculable, pas évidente ; il faut le dire.

---

## 9. C1 — Défaire l'eau (1800) — proposé, complété

**Repris de `LIGNE-CHIMIE-EAU.md`** : accroche (Londres, mai 1800, Carlisle et Nicholson, la goutte d'eau sur le disque du haut) ; dispositif (pile, deux fils, deux tubes retournés) ; échauffement (œufs, roues, trois billes pour deux enfants) ; pari (les tubes se remplissent-ils à la même vitesse ?) ; manipulation (graphique des volumes, puis la molécule défaite et l'oxygène orphelin) ; bilan (4 H, 2 O) ; $2\,\mathrm{H_2O} \longrightarrow 2\,\mathrm{H_2} + \mathrm{O_2}$ ; défi du sous-marin (20 et 20) ; trouvaille (atome, molécule, électrolyse, équation, coefficient) ; carte (lettre du 20 mars, article en septembre) ; porte vers C2.

**Corrections et compléments.**
- **Date de l'accroche** : la pile de 17 demi-couronnes est montée le **30 avril 1800**, l'expérience reprise le 6 mai (citation de Nicholson). Le compte rendu paraît dans le *Journal of Natural Philosophy* de Nicholson, vol. 4 (1800), p. 179-187. « Mai 1800 » doit devenir « 30 avril 1800 ». Le rapport de 2 pour 1 n'est pas établi dans leur compte rendu : **ne pas le leur attribuer**.
- **Dispositif, ce qu'on admet** : le produit dissous est du sulfate de sodium (formule $\mathrm{Na_2SO_4}$, donnée sans explication) ; il amène le symbole Na (section 13). **Jamais de sel de cuisine** à la maison : il dégage du dichlore à l'une des électrodes.
- **Valeurs du graphique [calculées]** : à 0,5 A pendant 10 min, 37,4 mL et 18,7 mL ; pentes 3,74 et 1,87 mL/min. Le graphique est **calculé** à partir de $I$ (**lue**) et du temps (**lu**) ; en mode « mesure », les volumes sont **lus**.
- **Formule et geste [proposition]** : le joueur part de $\mathrm{H_2O} \longrightarrow \mathrm{H_2} + \mathrm{O}$, voit l'orphelin, **multiplie** le réactif par 2 (règle « on n'ajoute que des molécules entières »).
- **Seconde enveloppe [proposition]** : avant la trouvaille, le joueur parie sur la formule de l'eau ($\mathrm{HO}$ ou $\mathrm{H_2O}$) ; l'enveloppe s'ouvre en C4. Le jeu ne lui a pas encore dit pourquoi deux volumes veulent dire deux molécules : c'est admis ici, justifié en C4.
- **Distance entre le modèle et la mesure, vérifiée** : Kim, Paik et Rhee (*J. Chem. Educ.* 2021) obtiennent environ 2 avec des électrodes de platine et **1,8 avec du graphite**, à cause de réactions parasites (l'anode s'use). Avec des mines de crayon à la maison, le joueur doit donc s'attendre à moins de 2. L'explication par la solubilité du dioxygène, souvent donnée, n'a pas de source solide : **à vérifier**.
- **Carte bis, vérifiée** : en 1807, Humphry Davy fait passer le courant d'une grande pile dans la potasse et dans la soude, et en tire deux métaux qu'il nomme *potassium* et *sodium*. L'électrolyse, sept ans après, découvre des éléments.

**Valeurs.** Nombres d'atomes : **comptés**. Nombre de trous : **admis**. Volumes : **lus** ou **calculés**. 2 volumes pour 2 molécules : **admis** (hypothèse d'Avogadro, C4).

**Liens.** Maths : M2–C1 (deux droites, pente double) ; multiples (×2). Physique : É2–C1, au moins 3 couples ; É4–C1. Programme : « Interpréter une transformation chimique comme une redistribution des atomes », « Utiliser une équation de réaction chimique fournie » ; repère : « peut être initiée en classe de 4e dans des cas simples ». **Utile à Saul.**

**Points fragiles.** Admettre « deux fois plus de volume, deux fois plus de molécules » dès C1 ; la paillasse 3D (essai du premier jour) ; le protocole à la maison (pile de 9 V, mines de crayon, bicarbonate ou sulfate de sodium, pas de sel) : **à faire relire pour la sécurité**.

---

## 10. C2 — Refaire l'eau (1783) — proposé, complété

**Repris** : accroche (Paris, juin 1783, Lavoisier et Laplace) ; dispositif (la pile à combustible) ; pari (2 dihydrogènes, combien de dioxygènes ?) ; manipulation (défaire coûte, accrocher se fait d'un coup) ; formule (C1 retournée ; une équation a un sens) ; défi Apollo (6 eaux : 6 et 3) ; trouvaille (synthèse, décomposition, combustion, hydrogène) ; carte (le gazomètre de Meusnier, février 1785) ; porte vers C3.

**Compléments [proposition].**
- **Accroche précisée, vérifiée** : le **24 juin 1783**, devant Charles Blagden, qui leur rapporte les essais de Cavendish ; annonce à l'Académie le **25 juin**. Cavendish avait fait ses expériences « à l'été 1781 » et ne les lit à la Royal Society que le 15 janvier 1784. Il conclut que « l'air déphlogistiqué n'est que de l'eau privée de son phlogistique » : il a les faits, pas l'interprétation.
- **Échauffement** : (1) $2 \times 3 = 6$ et $6 / 2 = ?$ ; (2) on monte un escalier de 3 m avec un sac, puis on le redescend : à l'arrivée, a-t-on dépensé, récupéré ou rien ? (question qui sème l'idée) ; (3) dans C1, combien de molécules d'eau faut-il défaire pour un seul dioxygène ?
- **Manipulation, la surprise du volume [calculée]** : 2 L de dihydrogène et 1 L de dioxygène donnent 1,5 g d'eau, une cuillère à café. Le jeu montre les deux tubes de gaz qui se vident et une goutte au fond : le volume est divisé par 2000.
- **Valeurs de Cavendish et de Lavoisier [vérifiées, puis calculées]** : Cavendish écrit que 423 mesures d'air inflammable suffisent pour 1000 d'air commun ; avec 21 % de dioxygène dans l'air (**admis**), cela fait 2,02 volumes pour 1. Lavoisier et Meusnier annoncent en 1785 82 parts d'oxygène pour 18 d'hydrogène (décomposition) et 86 pour 14 (synthèse), là où le calcul moderne donne 88,8 pour 11,2. **Le chiffre 85/15 de `LIGNE-CHIMIE-EAU.md` n'est pas confirmé** et doit être remplacé. C'est la distance entre la mesure de 1785 et la valeur d'aujourd'hui : la volumétrie de Cavendish est à 1 % près, la pesée de Lavoisier à 25 % près.
- **Formule et énergie** : le jeu montre $2\,\mathrm{H_2} + \mathrm{O_2} \longrightarrow 2\,\mathrm{H_2O}$ ; le geste est **retourner** l'équation de C1. L'énergie reste qualitative (décision 7 de `LIGNE-CHIMIE-EAU.md`) ; une carte « et en vrai ? » dit que 18 g d'eau formée rendent l'énergie qui soulèverait 1 kg de 29 km (**admis** : 286 kJ/mol).
- **Carte bis, à vérifier** : la pile à gaz de William Grove (1839 ou 1842 selon les sources), ancêtre de la pile à combustible d'Apollo.
- **« Vrai ou légende ? » Lavoisier a découvert que l'eau est un corps composé.** *À nuancer.* Cavendish (1781), Watt (lettre du 26 avril 1783) et Lavoisier se disputent la priorité ; Lavoisier est le premier à l'affirmer et à le prouver dans les deux sens.

**Liens.** Oscillateur : O5–C2 (défaire coûte, refaire rend). Maths : rapport 2 pour 1 ; écart relatif (1 %, 25 %). Programme : « Conservation de la masse lors d'une transformation chimique » (cycle 4). **Utile à Saul.**

**Points fragiles.** L'énergie sans chiffres ; l'anachronisme de la pile à combustible à côté de 1783 (le dire) ; « phlogistique » est un mot difficile, à mettre en pastille (**à vérifier**, grec *phlogistos*, « inflammable »).

---

## 11. C3 — La flamme qui fabrique de l'eau — proposé, complété

**Repris** : dispositif (gazinière, casserole froide, carbone et ses quatre trous) ; pari (fumée, eau, rien ?) ; manipulation (un méthane, puis un second dioxygène) ; bilan ; $\mathrm{CH_4} + 2\,\mathrm{O_2} \longrightarrow \mathrm{CO_2} + 2\,\mathrm{H_2O}$ ; défi (la flamme qui manque d'air, $2\,\mathrm{CH_4} + 3\,\mathrm{O_2} \longrightarrow 2\,\mathrm{CO} + 4\,\mathrm{H_2O}$) ; trouvaille ; carte Hofmann (7 avril 1865) ; porte vers C4.

**Compléments [proposition].**
- **Accroche, maintenant vérifiable** : lac Majeur, automne 1776. En remuant de la vase avec un bâton, Alessandro Volta, le futur inventeur de la pile, voit monter des bulles qui brûlent : « l'air inflammable natif des marais ». Il le raconte dans sept lettres au père Carlo Campi, de la première (14 novembre 1776) à la dernière (15 janvier 1777), publiées à Milan en 1777. Le jour de l'observation varie selon les sources : dire « en 1776 ». **Effet sur la carte** : C3 gagne une jonction avec É2 (le même Volta), alors que `CARTE.md` la donnait sans jonction.
- **Échauffement** : (1) quel est le plus petit nombre qui est à la fois un multiple de 2 et de 3 ? (question qui sème l'idée) ; (2) un méthane a 1 carbone et 4 hydrogènes : combien d'hydrogènes dans 3 méthanes ? ; (3) dans C1, combien d'hydrogènes faut-il pour une molécule d'eau ?
- **Geste algébrique** : ajuster trois coefficients en comptant élément par élément ; au niveau « prouver », Giac résout le petit système et garde la plus petite solution entière.
- **Valeurs [calculées]** : 16 g de méthane donnent 36 g d'eau ; 1 L de gaz donne 1,5 g d'eau, la buée de la casserole.
- **Ce qu'on admet** : le gaz de ville est presque du méthane pur ; le tétraèdre est donné.
- **« Vrai ou légende ? » (déjà prévu)** : les atomes ont une couleur. Ajouter : « Volta a découvert le méthane » : *vrai en partie* ; il l'a isolé et étudié, mais le gaz des marais était connu ; le nom *méthane* est bien plus tardif (**à vérifier**).

**Liens.** Maths : multiples communs (non au programme comme « PPCM » : le programme dit « Multiples et diviseurs ») ; système d'équations (niveau « prouver », seconde). Programme : la France entre dans la réaction chimique par les combustions (cycle 4). **Utile à Saul** : c'est l'exemple type de sa classe.

**Points fragiles.** La sécurité (monoxyde de carbone) doit rester une information, jamais une expérience.

---

## 12. C4 — Pourquoi $\mathrm{H_2O}$ et pas $\mathrm{HO}$ ? (1808) — proposé, complété

**Repris** : épisode d'enquête ; étapes Dalton (vers 1808), Gay-Lussac (1808), Avogadro (1811), Karlsruhe (1860) ; le tableau des quatre comptages ; le calcul 1 g d'hydrogène pour 8 g d'oxygène, d'où 8 ou 16 ; ce qu'on admet (paires ou quadruplets) ; l'enveloppe ; les portes.

**Compléments vérifiés.**
- **Dalton** (*A New System of Chemical Philosophy*, partie 1, Manchester, 1808) : « quand on n'obtient qu'une combinaison de deux corps, il faut présumer qu'elle est binaire ». L'eau est « un composé binaire d'hydrogène et d'oxygène […] comme 1 à 7, à peu près » : dans sa table, H = 1, O = 7, eau = 8. **Le calcul de l'épisode doit dire 7, pas 8, pour Dalton** : la vraie mesure (7,94) donne 8. Le joueur voit ainsi une erreur de mesure et une erreur de formule se superposer.
- **Gay-Lussac** : mémoire lu le **31 décembre 1808** à la Société philomathique, publié en 1809 (Mémoires de la Société d'Arcueil, t. 2). Il cite « le rapport exact de 100 d'oxygène pour 200 d'hydrogène, que M. Humboldt et moi avions déterminé ». Les « 2 volumes de vapeur » ne sont pas confirmés dans le passage lu : **à vérifier** avant de les mettre dans sa bouche (ils sont chez Avogadro).
- **Avogadro** : *Journal de physique*, t. 73, p. 58-76, 1811 ; il distingue « molécules intégrantes » et « molécules élémentaires » ; l'eau gazeuse occupe « un volume double de celui de l'oxygène », et sa molécule contient « une demi-molécule d'oxygène ». Termes français à relire dans l'original (Gallica).
- **Karlsruhe** : 3-5 septembre 1860 ; le *Sunto* de Cannizzaro est une lettre de 1858, distribuée en tirés à part.
- **Carte bis, Berzelius (1813-1814)** : il propose de noter chaque élément par l'initiale de son nom latin (*Annals of Philosophy*). Mais il écrit l'eau **« 2H + O »**, avec le nombre devant ou au-dessus de la lettre, pas notre $\mathrm{H_2O}$.

**Compléments [proposition].**
- **Échauffement** : (1) 2 L et 1 L : quel rapport ? ; (2) dans une salle, chaque chaise porte un élève : 30 chaises, combien d'élèves ? Et si chaque chaise porte deux élèves ? (question qui sème l'idée : un même volume, un même nombre) ; (3) dans C1, quels volumes de gaz donne l'électrolyse ?
- **Pari** : à la fin de l'étape 2, « Dalton a-t-il raison de douter des mesures de Gay-Lussac ? »
- **Défi** : l'ammoniac. 1 volume de diazote et 3 de dihydrogène donnent 2 volumes d'ammoniac : quelle formule ? ($\mathrm{N_2} + 3\,\mathrm{H_2} \longrightarrow 2\,\mathrm{NH_3}$, vérifié en comptant : 2 N et 6 H de chaque côté.)
- **Trouvaille** : formule chimique, indice, hypothèse d'Avogadro ; masse relative d'un atome.
- **« Vrai ou légende ? » Dalton écrivait déjà l'eau $\mathrm{H_2O}$.** *Légende* : il l'écrivait avec deux cercles, un pour chaque atome, et la croyait $\mathrm{HO}$.

**Liens.** Maths : comparaison de rapports entiers ; l'arithmétique comme preuve. Programme : « Interpréter une formule chimique en termes atomiques » (cycle 4) ; seconde : la mole, « exactement 6,022 140 76 × 10²³ entités élémentaires » (le nom d'Avogadro n'y est pas). **Utile à Saul pour lire une formule** ; la mole est pour Côme.

**Points fragiles.** L'épisode admet qu'un volume égal contient autant de molécules : c'est son sujet, il faut le dire deux fois. Le tableau des quatre comptages est dense pour un téléphone.

---

## 13. Pastilles étymologiques, vérifiées le 19 novembre 2026

Source par défaut : TLF informatisé, page étymologie du CNRTL (`https://www.cnrtl.fr/etymologie/<mot>`).

| Mot | Origine vérifiée | Type | Épisode |
|---|---|---|---|
| Électricité | Emprunt à l'anglais *electricity* (1646), formé sur *electric* ; en français en 1720 (traduction de l'*Optique* de Newton). **Correction** : pas tiré directement du latin. | 1 | É1 |
| Électrique | 1678, calque de l'anglais *electrick* ; latin scientifique *electricus*, du latin *electrum*, du grec *êlektron*, « l'ambre » ; *electricus* chez Gilbert, *De Magnete*, 1600 | 1 | É1 |
| Pile | latin *pila*, « colonne » : des disques empilés. En français « la pile de Volta » en 1809 ; l'anglais *pile* dès 1800 | 1 | É2 |
| Courant | participe de *courir*, au sens ancien de « couler » ; « courant électrique » en 1806 | 1 | É3 |
| Tension | latin *tensio*, « action de tendre », de *tendere*. Le TLF date « tension électrique » de 1862 (Hugo), mais **Ampère l'écrit en 1820** (« j'appellerai la première tension électrique, la seconde courant électrique ») : une pastille peut montrer qu'un dictionnaire se trompe de date | 1 | É2, É3 |
| Potentiel | latin *potentialis*, de *potentia*, « puissance » ; sens électrique en français en 1885 | 2 : « potentiel » ne veut pas dire « possible » | É6 |
| Ion | grec *ion*, « qui va », participe de *ienai*, « aller » ; 1834. **Correction** : proposé par Whewell à Faraday (lettre de début mai 1834) | 1 | É4 |
| Anode | grec *anodos*, « chemin vers le haut » (*ana*, en haut ; *hodos*, chemin) ; Whewell, 25 avril 1834 | 2 | É4 |
| Cathode | grec *kathodos*, « descente » (*kata*, en bas) ; Whewell, 1834 | 2 | É4 |
| Électrode | forgé par Faraday en 1834 à partir de *electr(ic)* et (*an*)*ode* | 1 | É4 |
| Électrolyse | anglais *electrolysis*, sur le modèle d'*analysis* ; grec *lusis*, « dissolution » ; suggéré par Whewell ; en français en 1856 | 1 | É4, C1 |
| Électron | anglais *electron*, Stoney, 1891 ; le TLF le lit comme *electr(ic)* + le *-on* d'*anion* et *cation*. **Correction** : ce n'est pas le grec *êlektron* repris tel quel | 2 : un mot de 1891 pour une particule de 1897 | É5 |
| Hydrogène | 1787, *Méthode de nomenclature chimique* (Guyton de Morveau, Lavoisier, Berthollet, Fourcroy) ; grec *hudôr*, « eau » + *-gène*, « qui engendre » | 1 | C2 |
| Oxygène | « principe oxygine » en 1783 ; en 1786, Fourcroy : Lavoisier nomme l'air vital « oxygène », « propre à engendrer les acides » ; forme moderne en 1787 ; grec *oxus*, « aigre, acide ». **L'erreur** : en 1810, Davy montre que l'acide muriatique (notre acide chlorhydrique) ne contient pas d'oxygène | 2 | C2 |
| Atome | grec *atomos*, « qu'on ne peut couper » ; *athome* vers 1350-1400, sens chimique en 1845 | 2 : Thomson en a détaché l'électron (É5) | C1, É5 |
| Molécule | 1674 ; latin moderne *molecula*, diminutif de *moles*, « masse » | 1 | C1, C4 |
| Galvaniser | 1799 (Humboldt), « faire contracter par l'électricité » ; « recouvrir de zinc » en 1861 | 2 | É2 |
| Sodium | forgé par Davy en 1807 sur *soda*, « soude » | 1 | C1 |
| Potassium | forgé par Davy en 1807 sur *potash*, « potasse » | 1 | C1 |

**Le suffixe « -gène ».** Le TLF ne détaille pas la racine grecque. Le site de référence sur les noms des éléments (vanderkrogt.net) la tire de *geinomai*, « engendrer », et non de *gennaô*, « comme on l'a cru ensuite ». Sens identique ; à garder en note.

**Les symboles.**
- **Règle (Berzelius, 1813-1814)** : l'initiale du nom latin ; deux lettres si deux éléments ont la même initiale.
- **H et O** : *hydrogenium* et *oxygenium*, latinisations des noms de Lavoisier. *Oxygenium* est confirmé dans la table de vanderkrogt.net ; *hydrogenium* n'est **pas confirmé** par une source ouverte. Point remarquable : le symbole H porte donc encore le mot grec « eau ».
- **Na** : latin *natrium*, du *natron*, emprunté à l'arabe *natrūn* (TLF, 1653) ; plus loin, le grec *nitron* et l'égyptien (vanderkrogt.net seulement). Berzelius note d'abord « So », d'après Davy, avant *Natrium*. Un élément, deux noms (soude, natron) : type 2.
- **K** : latin *kalium*, de *kali*, de l'arabe *qalī*, qui a aussi donné, avec son article, *alcali* (Wiktionnaire ; TLF pour *alcali*, 1363). Klaproth propose *kali* en 1797, Gilbert met *Kalium* en 1809 ; Berzelius passe de « Po » à « K » vers 1814 (vanderkrogt.net). Type 2 : le K de potassium ne se lit pas dans son nom français.

---

## 14. Liens interdisciplinaires et programmes

### 14.1 Avec les mathématiques

| Notion | Épisodes | Ce que le joueur fait |
|---|---|---|
| Addition des relatifs | É1, É2, É6 | sommer des charges ; retrancher un couple retourné ; faire le tour d'une boucle |
| Produit des signes | É4 | un ion négatif à contresens compte comme un plus |
| Entiers, multiples | C1, C3, C4, É2, É4 | ×2 ; plus petit multiple commun ; rapports 2-1-2 ; 3 couples ; charge 2 du cuivre |
| Proportionnalité | É2, É3, É4, É6, C1 | $U = n\,u$, $Q = I\,t$, $m = k\,Q$, $U = R\,I$, $V \propto t$ |
| Puissances de 10 | É1, É3, É5 | $6{,}24 \times 10^{18}$ ; $10^{21}$ électrons ; $10^{-19}$ C |
| Isoler une lettre | tous | $n$, $Q$, $t$, $v$, $I$, $U$ |

Avec ces relevés, la porte fermée « les nombres relatifs » (`CARTE.md` 8) est appelée par É1, É2, É4 et É6, et non plus par É1 seul. Elle mérite son épisode dans la ligne de la mesure.

### 14.2 Avec l'oscillateur

- **O6b–É6** : $E = m\,(g\,h)$ et $E = Q\,U$. La hauteur est une énergie par kilogramme (à $g$ près), la tension une énergie par coulomb.
- **O5–C2** : défaire coûte, refaire rend ; le doigt qui décroche deux boules (`LIGNE-CHIMIE-EAU.md` 4).
- **O1–É2 et O1–É6** : le mot *tensio* ; et une loi qui a un domaine de validité (le ressort en surcharge, la lampe qui ne suit pas Ohm).

### 14.3 Avec les programmes (textes lus le 19 novembre 2026)

- **Physique-chimie, cycle 4** : le programme en vigueur en 2026-2027 est celui de 2015 modifié (BO n° 31 du 30 juillet 2020). Un nouveau projet a été soumis à consultation du 18 mai au 19 juin 2026 ; aucun arrêté publié à ce jour. Les citations des épisodes viennent de ce texte. Repères : « L'utilisation d'équations de réaction pour modéliser les transformations peut être initiée en classe de 4e dans des cas simples » ; « En classes de 4e et de 3e, les différentes lois de l'électricité peuvent être abordées sans qu'un ordre précis ne s'impose » ; « Les aspects énergétiques peuvent être réservés à la classe de 3e » ; « La description de la constitution de l'atome et de la structure interne du noyau peut être réservée à la classe de 3e ».
- **Mathématiques, cycle 4** : un nouveau programme (arrêté du 18 février 2026, BO n° 10 du 5 mars 2026) entre en 5e en 2026-2027, **en 4e seulement en 2027-2028**. Saul suit donc cette année le programme de 2020 (« Calculer avec des nombres relatifs », « Notation scientifique », « Multiples et diviseurs », « Calculer une quatrième proportionnelle »).
- **Seconde (Côme)** : programme de 2019 : « Loi des nœuds. Loi des mailles », « Utiliser la loi d'Ohm », la mole « contenant exactement 6,022 140 76 × 10²³ entités élémentaires », « établir l'équation de réaction associée et l'ajuster », « Stœchiométrie, réactif limitant ».

### 14.4 Ce qui sert Saul en 4e

1. **É3** : l'intensité est la même partout en série ; elle s'additionne en dérivation.
2. **É6a** : la loi d'Ohm et l'additivité des tensions.
3. **É2** : l'additivité des tensions, par l'empilement.
4. **C1 et C3** : la réaction comme redistribution des atomes ; l'équation fournie, puis ajustée dans des cas simples.
5. **C4** : lire une formule chimique en atomes.
6. **É4 et É5** : les ions et l'électron, plutôt en 3e ; utiles en « plus ».

Pour Côme : É6b (énergie), le niveau « prouver » de É4 (la constante de Faraday) et de C3 (système), C4 (vers la mole).

---

## 15. Décisions à prendre avec Jérôme

Chaque question a sa recommandation en gras.

1. **Ordre de jeu de la zone du courant** : (a) É1 à É6 dans l'ordre des numéros ; (b) É6 joué après É3, avec Ohm, l'enveloppe à la fin. **Recommandé : (b).**
2. **É6** : (a) un seul épisode ; (b) coupé en É6a (Ohm) et É6b (énergie). **(b)**, pour tenir les dix minutes.
3. **É3** : (a) un épisode ; (b) É3a (Ørsted, la convention) et É3b (série, carrefour). **(b)** si les essais dépassent dix minutes.
4. **La règle de la boussole** dans É3 : (a) la garder pour faire sentir le besoin d'une convention ; (b) la retirer (hors programme). **(a)**, au niveau « voir », sans la faire apprendre.
5. **La valeur d'un couple de Volta** : (a) 0,76 V admise ; (b) une mesure faite pour le jeu (citron, ou zinc-cuivre-eau salée) et annoncée comme telle (règle 8). **(b)**, avec 0,76 V en attendant.
6. **Les ions migrants colorés en É4** : (a) animation seule ; (b) vidéo d'une vraie expérience ; (c) rien. **(b)**, sans protocole à la maison.
7. **La formule de la vitesse des électrons en É5** : (a) geste au niveau « voir » ; (b) donnée en « voir », geste en « prouver ». **(b).**
8. **Les deux enveloppes** (É1 → É5 et C1 → C4) : (a) les deux ; (b) une seule. **(a)** : elles ne se mélangent pas, et chacune porte une attente réelle de l'histoire.
9. **Le compteur d'Edison** : (a) en défi de É4 ; (b) en carte seulement. **(a)**, il relie la masse, la charge et la facture.
10. **La légende de Gladstone** : (a) carte « vrai ou légende ? » ; (b) l'écarter. **(a)**, elle enseigne à dater un témoignage.
11. **L'accroche de C3** : (a) Volta et l'air des marais (1776) ; (b) pas d'accroche. **(a)** : vérifiée, et elle relie les deux lignes.
12. **Le chiffre de Lavoisier en C2** : (a) 82/18 et 86/14, vérifiés ; (b) une seule valeur. **(a)** : deux mesures différentes du même homme sont une leçon.
13. **La valeur de Dalton en C4** : (a) 7, sa valeur ; (b) 8, la valeur arrondie moderne. **(a)**, avec 7,94 en face.
14. **Davy et le sodium (1807)** : (a) carte de C1 ; (b) épisode à part plus tard. **(a)** maintenant, (b) un jour.
15. **L'origine « comptée »** pour les jetons de charge de É1 et É4 aussi : (a) oui ; (b) seulement pour les atomes. **(a).**
16. **Le symbole H** : (a) dire « hydrogenium » ; (b) attendre une source. **(b)** : dire seulement « initiale du nom latin de l'hydrogène » jusqu'à vérification.
17. **Les relatifs** : (a) ouvrir un épisode dans la ligne de la mesure, appelé par É1, É2, É4 et É6 ; (b) les laisser en échauffements. **(a).**

---

## 16. À vérifier avant intégration

- La tension d'un couple zinc / eau salée / cuivre (aucune mesure primaire trouvée).
- La date exacte de juin 1752 pour le cerf-volant (inconnue) ; Franklin premier auteur de *positive* et de *charge*.
- La séance de l'Institut du 7 novembre 1801 et la médaille de Volta (sources secondaires).
- La légende de Lucia Galvani (non recherchée).
- Le rôle exact de Whitlock Nicholl : la lettre de Faraday le cite pour *electrolyte*, pas pour *electrode*.
- Les « 2 volumes de vapeur d'eau » dans le texte même de Gay-Lussac.
- La forme *hydrogenium* ; les étymologies de « circuit », « résistance », « phlogistique » (non recherchées).
- La date de la pile de Grove (1839 ou 1842).
- Le protocole des ions colorés (chromate de cuivre) et celui de l'électrolyse à la maison (sécurité).
- L'explication de l'écart au rapport 2 par la solubilité du dioxygène.
- Le texte français d'Ampère dans les *Annales de chimie et de physique*, t. 15 (Gallica), et une image libre du bonhomme d'Ampère.
- La charge d'un ballon frotté ($10^{-8}$ à $10^{-7}$ C) : ordre de grandeur courant, sans source lue.

---

## 17. Sources lues le 19 novembre 2026

**Électricité**
- Franklin, DSB (I. B. Cohen) : https://mathshistory.st-andrews.ac.uk/DSB/Franklin_Benjamin.pdf
- Dalibard et le cerf-volant, APS : https://www.aps.org/apsnews/2000/05/electricity-from-lightning-1752
- *The Kite Experiment*, Founders Online (extrait de recherche seulement) : https://founders.archives.gov/documents/Franklin/01-04-02-0135 ; mort de Richmann : https://founders.archives.gov/documents/Franklin/01-05-02-0064
- Volta, *Philosophical Transactions* 1800, Lehigh : https://exhibits.lib.lehigh.edu/exhibits/show/royalsociety/rd/volta ; Electrochemical Society : https://knowledge.electrochem.org/encycl/art-p05-pillars-of-ec.htm
- Ørsted, APS : https://aps.org/apsnews/2008/07/1820-oersted-electromagnetism ; lettre de Hansteen à Faraday, 1857 : https://epsilon.ac.uk/view/faraday/letters/Faraday3374
- Ampère, traduction du mémoire de 1820 : https://commons.princeton.edu/josephhenry/wp-content/uploads/sites/71/2025/07/Amperes-Memoir-translation.pdf ; sens conventionnel (académie de Nancy-Metz) : https://sites.ac-nancy-metz.fr/physique/SiteAcademiqueOld/ancien_site/histoire/A%20propos%20du%20sens%20conventionnel%20de%20circulation%20du%20courant%20electrique%20dans%20un%20circuit.pdf
- Ohm : MacTutor, https://mathshistory.st-andrews.ac.uk/Biographies/Ohm.html ; Deutsche Biographie, https://www.deutsche-biographie.de/pnd118736116.html ; Britannica, https://www.britannica.com/biography/Georg-Ohm
- Faraday et Whewell, lettres d'avril 1834 : https://epsilon.ac.uk/view/faraday/letters/Faraday0711 et https://epsilon.ac.uk/view/faraday/letters/Faraday0713
- Légende de Gladstone : https://www.snopes.com/fact-check/long-ago-and-faraday/ ; https://quarknet.org/node/1587
- Compteur d'Edison : The Henry Ford, https://www.thehenryford.org/collections/explore/articles/electricity-ill-take-a-pound ; brevet US 251557, https://patents.google.com/patent/US251557
- Thomson, APS : https://www.aps.org/apsnews/2000/10/discovery-of-the-electron ; Falconer, BJHS : https://dx.doi.org/10.1017/S0007087400023955 ; G. P. Thomson : https://www.mediatheque.lindau-nobel.org/laureates/thomson/research-profile et https://history.aip.org/exhibits/electron/jjgpta.htm
- Congrès de 1881 : https://en.wikipedia.org/wiki/International_Electrical_Congress

**Chimie**
- Cavendish, *Experiments on Air* (OCR des *Phil. Trans.*) : https://jimclifford.ca/philosophical-transactions-ocr-1665-1869/articles/jstor-106582/
- Lavoisier et Laplace, 1783 : https://web.lemoyne.edu/giunta/EA/LAVEAUann.HTML ; expérience de 1785 : https://sabersenaccio.iec.cat/en/travelling-experiments/
- Dalton : https://web.lemoyne.edu/GIUNTA/EA/DALTONann.HTML ; Gay-Lussac : https://web.lemoyne.edu/giunta/gaylussac.html ; Avogadro : https://web.lemoyne.edu/giunta/avogadro.html ; Berzelius : https://web.lemoyne.edu/GIUNTA/berzelius.html
- Rapport des volumes, Kim, Paik et Rhee, *J. Chem. Educ.* 98 (2021), doi:10.1021/acs.jchemed.1c00072
- Volta et le méthane : https://liberliber.classicistranieri.com/v/volta/scritti_sull_aria_infiammabile/pdf/volta_scritti_sull_aria_infiammabile.pdf ; https://www.christies.com.cn/lot/lot-947738
- Davy, 1807 : https://www.sciencehistory.org/stories/magazine/science-and-celebrity-humphry-davys-rising-star/ ; Davy et le chlore, 1810 : https://www.sciencehistory.org/education/scientific-biographies/humphry-davy/ et https://www.chemteam.info/AcidBase/Early-Acid-Base.html

**Étymologie**
- CNRTL : https://www.cnrtl.fr/etymologie/%C3%A9lectricit%C3%A9, `.../%C3%A9lectrique`, `.../pile`, `.../courant`, `.../tension`, `.../potentiel`, `.../ion`, `.../anode`, `.../cathode`, `.../%C3%A9lectrode`, `.../%C3%A9lectron`, `.../%C3%A9lectrolyse`, `.../hydrog%C3%A8ne`, `.../oxyg%C3%A8ne`, `.../atome`, `.../mol%C3%A9cule`, `.../sodium`, `.../potassium`, `.../natron`, `.../alcali`, `.../galvaniser`
- Noms des éléments : https://vanderkrogt.net/elements/element.php?sym=O ; `...?sym=H` ; `...?num=11` ; `...?sym=K`
- Wiktionnaire : https://fr.wiktionary.org/wiki/kali ; https://fr.wiktionary.org/wiki/kalium

**Programmes**
- Cycle 4, programme de 2020 (annexe 3, BO n° 31 du 30 juillet 2020) : https://static.data.gouv.fr/resources/programmes-denseignement-de-lecole-elementaire-et-du-college-cycles-2-3-et-4/20210126-145848/ensel714-annexe3-1312891.pdf
- Mathématiques, nouveau programme, BO n° 10 du 5 mars 2026 : https://www.education.gouv.fr/sites/default/files/document/Bulletin%20officiel%20n%C2%B0%2010%20du%205%20mars%202026-480719.pdf
- Seconde, BO spécial n° 1 du 22 janvier 2019 : https://cache.media.education.gouv.fr/file/SP1-MEN-22-1-2019/98/9/spe634_annexe_1062989.pdf
- Consultation 2026 sur la physique-chimie du cycle 4 (source syndicale) : https://www.snes.edu/article/programme-de-physique-chimie-de-cycle-4-la-consultation-est-ouverte/
