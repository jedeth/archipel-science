# Ligne « la vague » (les ondes mécaniques) — bases du parcours de découverte

Rédigé le 20 novembre 2026 par Claude (interface web), sur la branche `conception-claude-web`, à la demande de Jérôme.
État : **proposition, à valider par Jérôme**. Ce document ne contient aucun code et n'en autorise aucun.
Il complète `CADRAGE.md`, `CARTE.md`, `EPISODES-4-5.md`, `EPISODES-6-7.md`, `LIGNE-MESURE.md` et `LIGNE-CHALEUR.md`, sans les modifier.

## À reporter dans les documents de référence, si la ligne est retenue

Ce document n'a touché à aucun d'eux. Voici ce qu'il faudrait y écrire.

- **`CARTE.md`** : une ligne de six épisodes (section 3 ci-dessous) ; quatorze jonctions (section 8.1) ; deux portes fermées du cadrage s'ouvrent, « oscillateurs couplés » (V1) et « résonance » (V3) ; trois portes entrent à la frontière : la lumière et l'éther (section 7), l'oscillateur électrique, la synchronisation.
- **`CADRAGE.md`** : en section 5, les portes « résonance » et « oscillateurs couplés » mènent à cette ligne.
- **`VUE-D-ENSEMBLE.md`** : un tableau pour la ligne ; un fil nouveau, l'année 1887 (section 8.3).
- **`PASTILLES-ETYMOLOGIQUES.md`** : les mots de la section 10, dont aucun n'est encore vérifié.

---

## 1. À quoi sert ce document

Jérôme a demandé, le 20 novembre 2026, une ligne sur les ondes mécaniques, à la suite de l'oscillateur. Elle doit en être le prolongement direct et apporter les outils qui serviront plus tard à la propagation des ondes électromagnétiques. Il a en vue un sujet d'histoire des sciences qui demande une bonne culture expérimentale : l'éther, que l'on supposait nécessaire à la lumière, et l'expérience de Michelson et Morley.

Ce document pose les bases de la ligne des ondes mécaniques. Il montre ensuite, en section 7, ce qu'elle prépare, sans écrire la ligne suivante.

## 2. Le pari de la ligne

**Du ressort à l'onde, sans changer d'objet.** Un oscillateur, puis deux qui se parlent, puis cent à la file, puis une corde où l'on ne distingue plus les masses. Le joueur garde en main le ressort de 4 N/m et la masse de 100 g des épisodes précédents.

**Une règle que l'on peut dire à un enfant.** Dans la file, chaque masse est tirée vers le milieu de ses deux voisines. L'équation des ondes, qui demande le calcul différentiel, reste une porte fermée ; cette règle en tient lieu, et c'est l'application qui l'applique pas à pas. Une simulation faite pour ce document le confirme : avec cette seule règle, une secousse voyage à 12,4 cm/s, là où la formule en prévoit 12,6.

**Les mesures avant la théorie.** Les lois de la corde datent de 1636, plus d'un siècle avant son équation. La ligne suit cet ordre : on mesure, on redresse, on trouve la formule par les unités, comme dans l'épisode 3b.

**Une onde a toujours un support.** Des ressorts, une corde, de l'air, de l'eau : dans cette ligne, quelque chose bouge toujours. C'est ce qui rendra la question de l'éther naturelle, et sa réponse étonnante.

Aucun niveau scolaire n'est visé. Jérôme a prévenu que la direction mène vers les programmes d'après le baccalauréat ; la ligne y va avec les seuls calculs du cadrage.

## 3. Le fil de la découverte

La ligne suit un ordre logique, comme la zone du ressort, avec des accroches datées.

| Épisode | Accroche | Question de départ | Ce que le joueur découvre | Geste de calcul |
|---|---|---|---|---|
| V1. Deux horloges qui s'accordent | La Haye, 1665 | Deux oscillateurs reliés se parlent-ils ? | le mouvement passe de l'un à l'autre ; deux façons d'osciller ensemble | remplacer $k$ dans la formule de la période |
| V2. La file de ressorts | Bâle, 1727 | Et s'il y en avait cent ? | une secousse voyage ; sa vitesse ne dépend pas de sa force | trouver $v = a\sqrt{k/m}$ par les unités |
| V3. La note de la corde | Paris, 1636 | Qu'est-ce qui fixe la note ? | fréquence, longueur d'onde, harmoniques entiers | isoler sous un carré ; $v = \lambda\,f$ |
| V4. Le son a besoin d'air | Paris, 1738 et 1822 | Peut-on calculer la vitesse du son ? | le calcul de Newton tombe 16 % trop bas ; la chaleur le répare | deux divisions, une racine |
| V5. Deux ondes au même endroit | Londres, 1801-1803 | Deux sons peuvent-ils donner du silence ? | superposition, interférences | additionner des nombres relatifs |
| V6. La lumière fait des franges | Londres, 1803 | La lumière est-elle une onde ? | une longueur d'onde mesurée à la règle | un produit en croix |

Tous les nombres de ce document ont été calculés avec python3 le 20 novembre 2026.

## 4. La matrice à l'épreuve des ondes

La matrice tient. Deux choses changent.

| Étape de la matrice | Verdict | Ce qui change |
|---|---|---|
| Accroche, dispositif, échauffement, pari | tiennent | V4 et V6 sont des épisodes d'enquête |
| Manipulation | tient | le joueur chronomètre un trajet, et non plus un aller-retour |
| Flèches | tiennent, et se multiplient | une flèche par masse ; puis les flèches tournantes de l'épisode 4, que l'on additionne |
| Formule, défi, trouvaille, carte, porte | tiennent | — |

**Les trois vues liées** deviennent : la file ou la corde, le graphique, la formule. Le graphique change de nature : il montre tantôt la forme de la corde à un instant, tantôt le mouvement d'un point au cours du temps. Ces deux graphiques se ressemblent et ne disent pas la même chose : c'est la difficulté connue de ce chapitre, et il faudra deux cadres bien distincts.

**L'effort du joueur** : secouer l'extrémité de la corde, à la bonne cadence ou non. Les gestes vécus à rappeler : la ola dans un stade, la corde à sauter que l'on agite, l'écho, le tonnerre qui arrive après l'éclair.

## 5. Ce que la ligne demande de nouveau

- **La file de masses et de ressorts**, avec sa règle des voisins, dans les deux sens : en travers et le long.
- **Le chronométrage d'un trajet**, entre deux repères.
- **Un son réel.** Le téléphone a un haut-parleur et un micro : les épisodes V3 à V5 peuvent faire entendre ce qu'ils montrent. C'est une ressource que les autres lignes n'avaient pas ; son usage est à décider.
- **Giac** : les unités (V2, V3), isoler sous un carré, les nombres relatifs de V5. Rien de neuf par rapport à l'épisode 3b.

Ce que le modèle fait croire, et qu'il faudra dire :

- une vraie corde, un vrai ressort s'arrêtent : la ligne « néglige les frottements », et la ligne de la chaleur dit où va l'énergie ;
- dans la file, une secousse très brève se déforme en route et va un peu moins vite : la formule est exacte pour une corde continue, approchée pour des masses séparées ;
- les mouvements restent petits ;
- à la surface de l'eau, les vagues réelles obéissent à des lois plus compliquées : la cuve à ondes sert à voir, pas à calculer.

## 6. Épisode par épisode

### V1 — Deux horloges qui s'accordent

- **Accroche** : La Haye, février 1665. Christiaan Huygens, malade, garde le lit. Deux de ses horloges à pendule pendent à une même barre de bois. Une demi-heure après qu'on les a dérangées, elles battent de nouveau ensemble, en sens opposés. Il parle d'une « sympathie ». Il cherchait une horloge capable de garder l'heure en mer.
- **Dispositif** : deux masses de 100 g, chacune tenue par un ressort de 4 N/m, sur la table sans frottement de l'épisode 5. Un petit ressort de 0,5 N/m les relie.
- **Échauffement** : (1) on coupe un ressort en deux moitiés égales et on suspend la même masse à l'une d'elles : s'allonge-t-elle autant, deux fois plus, ou deux fois moins ? (question qui sème l'idée) ; (2) une masse de 100 g oscille au bout du ressort de 4 N/m ; on le remplace par un ressort plus raide : l'aller-retour dure-t-il plus longtemps, ou moins ? ; (3) on pousse quelqu'un sur une balançoire : à quel moment faut-il pousser pour qu'il monte plus haut ?
- **Pari** : on écarte la masse de gauche et on la lâche, l'autre étant immobile. La masse de droite reste-t-elle immobile, se met-elle à trembler un peu, ou finit-elle par prendre tout le mouvement ?
- **Manipulation** : en 4,2 s, tout le mouvement est passé à droite ; en 8,4 s, il est revenu. Les deux jauges de l'épisode 5 le montrent, une par masse. Puis le joueur cherche les lâchers où rien ne s'échange. Il y en a deux : les deux masses du même côté (0,993 s, comme une masse seule), ou en sens opposés (0,889 s).
- **Formule** : en sens opposés, le milieu du petit ressort ne bouge pas. Chaque masse sent son ressort et une moitié du petit, deux fois plus raide que lui : 4 + 1 = 5 N/m. Le joueur remplace $k$ dans la formule de l'épisode 3b : $T = 2\pi\sqrt{m/(k + 2k')}$.
- **Ce qu'on admet, et il faut le dire** : les horloges de Huygens ont un moteur et des frottements, et c'est pour cela qu'elles finissent par s'accorder. Nos deux masses n'ont ni l'un ni l'autre : elles se passent le mouvement sans fin. La synchronisation reste une porte fermée.
- **Trouvaille** : couplage, battements, les deux façons d'osciller ensemble. De l'énergie voyage sans que rien ne se déplace.
- **Carte** : « vrai ou légende ? » Huygens a d'abord cru que l'air portait la sympathie d'une horloge à l'autre. C'était la barre.
- **Porte** : « Deux masses se passent le mouvement. Et s'il y en avait cent, à la file ? »

### V2 — La file de ressorts

- **Accroche** : Bâle, 1727. Jean Bernoulli écrit à son fils Daniel qu'il a étudié une corde sans masse, chargée de masses égales placées à distances égales.
- **Dispositif** : des masses de 100 g tous les 2 cm, reliées par des ressorts de 4 N/m. On déplace la première ; deux repères et un chronomètre.
- **Échauffement** : (1) dans l'épisode 3b, une seule combinaison de la masse et de la raideur donnait des secondes : laquelle ? ; (2) dans un stade, la ola fait le tour des tribunes : un spectateur a-t-il changé de place ? ; (3) dans l'épisode V1, on lâche une masse reliée à une autre : que devient son mouvement ?
- **Pari** : on pousse la première masse deux fois plus fort. La secousse arrive-t-elle au bout plus tôt, plus tard, ou au même instant ?
- **Manipulation** : la secousse franchit dix intervalles en 1,58 s, quelle que soit sa force : 12,6 cm/s. Avec des ressorts quatre fois plus raides, 25,3 cm/s ; avec des masses quatre fois plus légères, 25,3 cm/s aussi ; avec les deux, 50,6 cm/s. C'est encore un carré caché.
- **La règle des voisins** : le temps arrêté, le joueur touche une masse et voit sa flèche. Elle pointe toujours vers le milieu de ses deux voisines.
- **Formule** : par les unités, comme dans l'épisode 3b. Avec l'écart $a$ entre deux masses, une seule combinaison donne des mètres par seconde : $v = a\sqrt{k/m}$.
- **Deux sens** : on peut déplacer la première masse en travers de la file, ou le long. La secousse voyage dans les deux cas.
- **Trouvaille** : onde, célérité, milieu, onde transversale et onde longitudinale ; un transport d'énergie sans transport de matière.
- **Porte** : « Et si les masses étaient si serrées qu'on ne les distinguait plus ? »

### V3 — La note de la corde

- **Accroche** : Paris, 1636. Le père Marin Mersenne publie ses lois des cordes. Avant lui, Vincenzo Galilei, le père de Galilée, avait remarqué qu'il ne suffit pas de doubler le poids qui tend une corde pour monter d'une octave.
- **Dispositif** : une corde d'un mètre, qui pèse un gramme, tendue par un poids. On la pince ; on peut aussi secouer une extrémité à une cadence réglable.
- **Échauffement** : (1) on appuie le doigt au milieu d'une corde de guitare et on pince une moitié : la note est-elle plus aiguë, ou plus grave ? ; (2) dans l'épisode 3a, la période au carré était proportionnelle à la masse ; si l'on quadruple la masse, par combien la période est-elle multipliée ? ; (3) dans la file de ressorts, on prend des ressorts quatre fois plus raides : la célérité est multipliée par ?
- **Pari** : pour que la corde sonne une octave plus haut, c'est-à-dire vibre deux fois plus vite, sans changer sa longueur, faut-il doubler la tension ou la quadrupler ?
- **Manipulation** : sous 10 N, la corde donne 50 Hz ; sous 40 N, 100 Hz. Réduite de moitié sous 10 N, 100 Hz. En secouant l'extrémité, le joueur trouve les cadences où la corde s'emballe : 50, 100, 150 Hz, avec un, deux, trois fuseaux. Entre ces cadences, presque rien.
- **Formule** : la célérité, par les unités, $v = \sqrt{F/\mu}$, soit 100 m/s. Un fuseau est une demi-longueur d'onde. Pendant un aller-retour d'un point de la corde, l'onde avance d'une longueur d'onde : $v = \lambda\,f$. D'où

  $$f_n = \dfrac{n}{2L}\sqrt{\dfrac{F}{\mu}}$$

- **Trouvaille** : fréquence, longueur d'onde, nœud, ventre, harmonique, résonance.
- **Carte** : Mersenne écrit qu'il faut passer de 10 à 40 livres pour monter d'une octave. Il note aussi que la note ne dépend pas de la force avec laquelle on pince : c'est l'isochronisme de l'épisode 2.
- **Porte** : « La corde fait vibrer l'air. Comment la note arrive-t-elle à l'oreille ? »

### V4 — Le son a besoin d'air (épisode d'enquête)

- **Étape 1, Oxford, vers 1660** : sous la cloche de la pompe à air de Boyle et de Hooke, le son passe de moins en moins bien à mesure que l'air s'en va.
- **Étape 2, Newton, 1687** : l'air est une file de ressorts. Sa raideur est sa pression (c'est le ressort de l'air), son inertie sa masse volumique. Le joueur calcule $v = \sqrt{P/\rho}$ : 280 m/s.
- **Étape 3, Paris, 1738** : l'Académie des sciences fait tirer le canon de nuit, entre Montmartre et Montlhéry. On voit la flamme, on attend le bruit. Résultat ramené à 0 °C : 333 m/s. Il manque 16 % au calcul.
- **Pari** : comme les savants du temps. Qui a tort, le calcul ou la mesure ?
- **Étape 4, 1816-1822** : Laplace répare le calcul. Comprimé très vite, l'air s'échauffe, comme dans une pompe à vélo ; il résiste davantage. La formule de Newton est multipliée par $\sqrt{1{,}4}$ : 331 m/s. Les nuits des 21 et 22 juin 1822, sur sa proposition, on refait la mesure entre Villejuif et Montlhéry : 18 612 m en 54,6 s, soit 340,9 m/s. L'air était à 15,9 °C ; pour cette température, la formule réparée donne 340,7 m/s.
- **Défi** : trois secondes séparent l'éclair du tonnerre. À quelle distance est tombée la foudre ? (Un kilomètre environ.)
- **Ce qu'on admet** : le nombre 1,4.
- **Trouvaille** : son, célérité du son, écho. Le son va à 68 % de la vitesse des molécules qui le portent (485 m/s dans la ligne de la chaleur).
- **Porte** : « Deux sons peuvent-ils donner du silence ? »

### V5 — Deux ondes au même endroit

- **Accroche** : Londres, 1801-1803. Thomas Young fait voir des vagues dans une cuve de verre qu'il a imaginée, éclairée par une bougie.
- **Dispositif** : une cuve à ondes où deux pointes battent l'eau ensemble ; puis deux haut-parleurs et un micro que l'on déplace.
- **Échauffement** : (1) combien vaut $(+3) + (-3)$ ? ; (2) une onde avance de 2 m pendant que sa source fait un aller-retour d'une demi-seconde : quelle est sa célérité ? ; (3) dans l'épisode V1, le mouvement passait d'une masse à l'autre puis revenait : comment appelait-on ce va-et-vient ?
- **Pari** : deux haut-parleurs jouent la même note. Existe-t-il des endroits où l'on n'entend presque rien ?
- **Manipulation** : le joueur déplace le micro et relève, pour chaque calme, la différence entre les deux trajets. Pour 440 Hz, la longueur d'onde vaut 0,773 m ; le premier calme arrive quand un trajet dépasse l'autre de 0,386 m.
- **Flèches** : chaque onde est la flèche tournante de l'épisode 4. Deux flèches opposées donnent zéro ; deux flèches alignées, le double.
- **Formule** : renfort quand l'écart vaut un nombre entier de longueurs d'onde ; calme quand il vaut un entier et demi.
- **Défi** : accorder une guitare. Une corde donne 440 Hz, l'autre 444 Hz : on entend 4 battements par seconde, que l'on fait ralentir puis disparaître.
- **Trouvaille** : superposition, interférence, phase.
- **Porte** : « Young a refait l'expérience avec de la lumière. Qu'a-t-il vu ? »

### V6 — La lumière fait des franges (épisode d'enquête)

- **Étape 1** : pour Newton, la lumière est faite de grains ; pour Huygens, c'est une onde. Le joueur sait désormais ce que ferait une onde.
- **Étape 2, Londres, 24 novembre 1803** : Young décrit devant la Royal Society une expérience où la lumière passe par deux ouvertures voisines. Sur l'écran, des franges.
- **Calcul** : deux fentes écartées de 0,2 mm, un écran à 2 m, des franges rouges tous les 6,5 mm. Par les triangles semblables, $\lambda = i \times a / D$ : 650 milliardièmes de mètre. Le joueur vient de mesurer moins d'un millième de millimètre avec une règle.
- **Étape 3, Paris, 1819** : Fresnel remporte le prix de l'Académie. Poisson avait tiré de sa théorie une conséquence qu'il jugeait absurde ; elle s'est trouvée vraie. À vérifier avant d'en faire la carte.
- **Trouvaille** : la lumière se comporte comme une onde ; la couleur est une longueur d'onde.
- **Porte** : « Sur l'eau, c'est l'eau qui bouge. Dans un son, c'est l'air. La lumière traverse le vide : qu'est-ce qui bouge ? »

## 7. Ce que la ligne prépare

### 7.1 Les outils, et où ils resserviront

| Outil | Acquis en | Resservira |
|---|---|---|
| $v = \lambda\,f$ | V3 | Hertz mesure la longueur d'onde de ses ondes et en tire leur vitesse |
| nœuds et ventres | V3 | Hertz fait réfléchir ses ondes sur une plaque de zinc et repère les nœuds |
| résonance | V3 | le récepteur de Hertz ; l'épisode 7 |
| célérité, racine d'une raideur sur une inertie | V2, V3, V4 | la vitesse de la lumière tirée de deux constantes électriques : 299 792 km/s |
| superposition, franges | V5, V6 | l'appareil de Michelson compte des franges |
| flèches tournantes | épisode 4, V5 | tout calcul d'interférences |

Il manque un épisode pour que le passage soit complet : **l'oscillateur électrique**, fait d'une bobine et d'un condensateur. C'est un ressort déguisé de plus, et la jonction que la carte n'a pas encore entre le ressort et le courant.

### 7.2 L'éther, en esquisse

Toutes les ondes de cette ligne ont un support. Supposer un support à la lumière, l'éther, était donc la formulation logique, comme le calorique l'était pour la chaleur. L'enquête qui le met à l'épreuve est à la portée des calculs du jeu.

- **Le nageur.** Un nageur va à 5 m/s dans une rivière qui coule à 3 m/s. Il parcourt 100 m dans le sens du courant, puis revient : 62,5 s. Il parcourt 100 m en travers, puis revient : 50 s. Dans ce second cas, il doit viser de biais, et le triangle de ses vitesses est le triangle 3, 4, 5 de l'épisode M1. Le courant se lit dans l'écart des deux durées.
- **La Terre.** Elle va à 30 km/s sur son orbite ; la lumière, à 300 000 km/s. Le carré de leur rapport vaut $10^{-8}$. Avec des trajets de 11 m, l'écart attendu était de 0,4 frange.
- **Cleveland, avril à juillet 1887.** Michelson et Morley mesurent un déplacement inférieur au vingtième de la valeur attendue. Le courant d'éther n'est pas là.
- **La même année**, à l'automne, Hertz détecte les ondes électromagnétiques que Maxwell avait prévues.

Ce calcul ne demande que le théorème de Pythagore et des fractions. Ce qui suit, la relativité, est une autre ligne.

## 8. Le rattachement au projet

### 8.1 Quatorze jonctions

| Jonction | Ce qui relie |
|---|---|
| V1 – O3b | la formule de la période, avec une raideur augmentée |
| V1 – O5 | les deux jauges d'énergie, d'une masse à l'autre |
| V2 – O3b | la formule trouvée par les unités |
| V2 – O2 | la force de la secousse ne change rien à la durée |
| V3 – O2 | la corde pincée fort ou doucement donne la même note |
| V3 – M6 | la corde vibrante, d'où est née la notion de fonction |
| V3 – O7 | la résonance, admise dans l'épisode 7 |
| V4 – F1 | le ressort de l'air ; Boyle et Hooke, encore |
| V4 – F2 | le son va moins vite que les billes qui le portent |
| V4 – F6 | l'air comprimé vite s'échauffe : la chaleur corrige une formule de mécanique |
| V5 – O4 | les flèches tournantes |
| V5 – M4 | les lignes de calme de la cuve sont des coniques (à vérifier) |
| V6 – M2 | les triangles semblables mesurent une longueur d'onde |
| V6 – O4 | Rømer et la vitesse de la lumière |

### 8.2 Les idées qui traversent

- **Le même objet, déguisé** : la racine d'une raideur sur une inertie donne la période du ressort, puis la célérité dans la file, la corde et l'air.
- **Ce que l'expérience tranche, ou ne tranche pas** : le calcul de Newton contre les canons (V4) ; grains ou ondes (V6).
- **Changer d'échelle**, idée proposée dans `LIGNE-CHALEUR.md` : de la file de masses à la corde continue.
- **Une observation nouvelle, à creuser** : la règle des voisins fait deux choses selon ce qu'elle commande. Si elle commande l'accélération, une secousse voyage. Si elle commande directement la vitesse de changement, la secousse s'étale sans voyager : dans une simulation faite pour ce document, quatre fois plus de temps donne une largeur double. C'est le comportement de la chaleur qui se répand. Une même règle relierait donc cette ligne à celle de la chaleur.

### 8.3 La frise

Les accroches vont de 1636 à 1819, et la section 7 mène à 1887. Cette année-là, on produit pour la première fois des ondes électromagnétiques, et l'on échoue à trouver le courant d'éther qui devait les porter.

### 8.4 Les six systèmes d'enseignement

Relevé très partiel, fait le 20 novembre 2026. Un seul système a pu être relevé.

| Système | Ce qui a été relevé |
|---|---|
| France | en seconde, le son : célérité, période. En première (spécialité), un chapitre « ondes mécaniques » : onde progressive, retard, célérité, longueur d'onde, période. Les préparations de leçons signalent deux difficultés : distinguer le transport d'énergie du transport de matière, et ne pas confondre la période dans le temps et la période dans l'espace |
| Angleterre, Allemagne, États-Unis, Japon, Chine | non relevé |

Les deux difficultés signalées sont celles que la file de ressorts (V2) et les deux graphiques (section 4) prennent de front.

## 9. Ce qui reste à vérifier avant toute intégration

Vérifié sur une source le 20 novembre 2026 : Huygens en février 1665, la barre commune, la demi-heure, le mot « sympathie », l'air d'abord soupçonné ; Jean Bernoulli et la corde chargée, en 1727 ; les trois lois de Mersenne en 1636, l'exemple des 10 et 40 livres, Vincenzo Galilei ; Boyle, Hooke et le son sous la pompe ; les mesures de 1738 et leur résultat ; Laplace en 1816 ; les nuits de juin 1822 ; la cuve de Young, sa lecture du 24 novembre 1803 ; le prix de Fresnel en 1819 ; Hertz, l'automne 1887, la plaque de zinc ; Michelson et Morley, les dates, les 11 m, les 0,4 frange, le résultat.

Non vérifié, à ne pas intégrer en l'état :

- la distance entre Montmartre et Montlhéry : une source donne 28,5 km, une autre 23 km ;
- la distance et la durée de 1822 : trois énoncés scolaires, dont un sujet de baccalauréat de 2010, s'accordent sur 9 549,6 toises (18 612 m), 54,6 s et 15,9 °C ; un quatrième donne 17 km et 49,9 s ; le mémoire d'Arago reste à lire ;
- le calcul de Newton dans ses propres chiffres ;
- la tache claire prédite par Poisson, et l'expérience de Foucault de 1850 ;
- la forme des lignes de calme dans la cuve à ondes ;
- l'origine de l'image du nageur ;
- les programmes des cinq autres systèmes ;
- toutes les pastilles de la section 10 ;
- toutes les images, et leurs licences.

## 10. Les mots de la ligne

Chacun demande sa pastille, vérifiée dans un dictionnaire de référence. Aucune ne l'est à ce jour.

onde, vague, célérité, milieu, fréquence, hertz, son, écho, harmonique, octave, résonance, nœud, ventre, interférence, phase, frange, éther.

Deux pistes à vérifier : « célérité », que le français réserve aux ondes, là où d'autres langues disent simplement vitesse ; « éther », mot du second type, qui garde la trace d'une idée abandonnée.

## 11. Décisions à prendre avec Jérôme

1. Le nom de la ligne : « la vague », « la corde », « l'onde » ?
2. Ces six épisodes, dans cet ordre logique ?
3. V6, la lumière, dans cette ligne, ou comme premier épisode de la suivante ?
4. Écrire ensuite la ligne de la lumière, avec Maxwell, Hertz et l'enquête sur l'éther ?
5. Un épisode « l'oscillateur électrique », pour relier le ressort au courant ?
6. Faire entendre les sons par le téléphone ?
7. La règle des voisins comme lien entre l'onde et la chaleur ?
8. Par quel épisode commencer le scénario détaillé ? Recommandation : V2, le cœur de la ligne, puis V1.

## 12. Sources lues le 20 novembre 2026

- Huygens : A. Pikovsky et collègues, *Synchronization*, appendice, https://www.cambridge.org/core/books/synchronization/discovery-of-synchronization-by-christiaan-huygens/32B8ED5D53825A22A014C67140C1D0CE ; R. Dilão, https://arxiv.org/pdf/0804.3162 ; Physics World, https://physicsworld.com/a/the-secret-of-the-synchronized-pendulums/
- Jean Bernoulli : https://link.springer.com/chapter/10.1007/978-1-4613-9461-7_8
- Mersenne et Vincenzo Galilei : https://en.wikipedia.org/wiki/Mersenne%27s_laws ; https://arxiv.org/pdf/2512.23259 ; https://arxiv.org/pdf/2608.22572
- Vitesse du son : Arago, *Œuvres complètes*, mémoire sur les expériences de 1822, https://www.archive.org/download/oeuvrescomplte11araguoft/oeuvrescomplte11araguoft_bw.pdf ; https://www.techno-science.net/fr/definitions/vitesse-du-son ; https://areq.net/lang/fr/Vitesse_du_son.html ; Larousse, https://www.larousse.fr/archives/grande-encyclopedie/page/12816 ; énoncés de 1822, https://www.ascoutry.webou.net/fichiers/seconde/TP_2_vitesse_son.pdf et https://www.labolycee.org/sites/default/files/exos/sujets/2010/2010-09-Metropole-Exo2-Sujet-OndeSon-5-5pts.doc
- Boyle et Hooke : Science History Institute, https://www.sciencehistory.org/stories/magazine/full-boyle
- Young et Fresnel : https://en.wikipedia.org/wiki/Young%27s_interference_experiment ; https://fortnightlyreview.co.uk/?p=13923 ; American Physical Society, https://aps.org/publications/apsnews/200805/physicshistory.cfm ; https://www.encyclopedia.com/science/encyclopedias-almanacs-transcripts-and-maps/revival-wave-theory-light-early-nineteenth-century
- Hertz : https://www.ethw.org/Electromagnetic_Waves ; https://EN.wikipedia.com/wiki/Heinrich_Hertz
- Michelson et Morley : https://www.wikipedia.org/wiki/Michelson-Morley ; https://publish.obsidian.md/spaceaudits/Sources/1887_MichelsonMorley_Relative_Motion
- France : académie de Versailles, https://phychim.ac-versailles.fr/IMG/pdf/progressivite__et_ressources_ondes_em_et_me_ca.pdf ; préparations de leçons, https://perso.ens-lyon.fr/raphael.rullan/pperso/fichiers/LP1_Ondes_mecaniques.pdf
