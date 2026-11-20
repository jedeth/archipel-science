# Ligne « le verre » (l'optique géométrique) — bases du parcours, et fil des techniques

Rédigé le 20 novembre 2026 par Claude (interface web), sur la branche `conception-claude-web`, à la demande de Jérôme.
État : **proposition, à valider par Jérôme**. Ce document ne contient aucun code et n'en autorise aucun.
Il complète `CADRAGE.md`, `CARTE.md`, `EPISODES-4-5.md`, `LIGNE-MESURE.md`, `LIGNE-CHALEUR.md` et `LIGNE-ONDES.md`, sans les modifier.

## Décision de Jérôme, le 20 novembre 2026

La lecture de la section 8.2 est retenue comme base : la rencontre de l'atelier et de l'idée, plutôt que « la technique d'abord ». La recherche historique qui la prolonge est dans `ATELIER-ET-IDEE.md`.

## À reporter dans les documents de référence, si la ligne est retenue

Ce document n'a touché à aucun d'eux. Voici ce qu'il faudrait y écrire.

- **`CARTE.md`** : une ligne de sept épisodes (section 3) ; seize jonctions (section 9.1) ; une porte à la frontière, la limite du modèle du rayon (section 7) ; avec `LIGNE-ONDES.md`, cette ligne est le second parent d'une future ligne de la lumière.
- **`CADRAGE.md`** : la question de fond de la section 8, la place de l'histoire des techniques. Selon ce que Jérôme décidera : une rubrique « l'atelier » dans la matrice des épisodes, et une idée transversale, « l'atelier et l'idée ».
- **`VUE-D-ENSEMBLE.md`** : un tableau pour la ligne ; le tableau des techniques déjà présentes dans les autres lignes (section 8.3).
- **`CONNAISSANCES-ET-MEMOIRE.md`** : une famille de cartes « atelier », si elle est retenue.
- **`PASTILLES-ETYMOLOGIQUES.md`** : les mots de la section 11, dont aucun n'est encore vérifié.

---

## 1. À quoi sert ce document

Jérôme a demandé, le 20 novembre 2026, deux choses liées.

- Une ligne d'optique géométrique : des premières découvertes jusqu'aux appareils d'observation, lunettes de vue, lunette astronomique et microscope, et à ce qu'ils ont permis de découvrir.
- Une réflexion à associer au cadrage : les liens entre l'histoire des techniques et l'histoire des sciences. Sans lentilles, pas d'appareil d'observation ; la maîtrise des outils, en optique comme en métallurgie ou en chimie, est centrale dans l'évolution des sciences.

Les sections 2 à 7 posent la ligne. La section 8 traite la question des techniques, pour cette ligne puis pour tout le projet.

## 2. Le pari de la ligne

**Un modèle que l'on trace à la règle.** La lumière est un trait droit, le rayon. Toute la ligne se calcule avec des triangles semblables, des rapports et des inverses. Aucune trigonométrie : la loi de la réfraction s'y dit comme le rapport de deux longueurs.

**Deux histoires qui ne marchent pas au même pas.** Celle des idées : Euclide, Héron, Ptolémée, Ibn al-Haytham, Ibn Sahl. En 984, Ibn Sahl a la bonne loi de la réfraction et dessine la lentille qui concentre la lumière ; on ne connaît aucun instrument qui en soit sorti. Celle des ateliers : les verriers, puis un artisan inconnu qui fabrique des verres pour lire, vers 1286 ; personne ne sait expliquer pourquoi ils marchent. Les deux histoires se rejoignent entre 1608 et 1611, avec un lunetier, Galilée et Kepler.

**Un instrument ouvre un monde, et il faut encore le croire.** La lunette montre des lunes autour de Jupiter ; le microscope, des êtres vivants dans une goutte. Dans les deux cas, des contemporains ont demandé si l'on voyait la chose ou un défaut du verre.

**La colonne « atelier ».** Chaque épisode dit quel objet a rendu la découverte possible, qui l'a fabriqué et avec quoi. C'est la nouveauté de cette ligne par rapport aux précédentes.

Aucun niveau scolaire n'est visé.

## 3. Le fil de la découverte

La ligne suit l'ordre des dates.

| Épisode | Accroche | Question de départ | Ce que le joueur découvre | Geste de calcul | L'atelier |
|---|---|---|---|---|---|
| L1. La chambre noire | Égypte, vers 1020 | La lumière va-t-elle droit ? | une image renversée ; on mesure le Soleil avec un trou | un produit en croix | aucun : un trou dans un volet |
| L2. Le miroir et le plus court chemin | Alexandrie, Antiquité | Pourquoi des angles égaux ? | la lumière prend le chemin le plus court | comparer des longueurs | le bronze poli |
| L3. Le rayon qui se brise (enquête) | de l'an 150 à 1662 | Quelle loi suit le rayon dans l'eau ? | un rapport constant de deux longueurs, 4/3 ; le chemin le plus rapide | un rapport ; le triangle 3-4-5 | une cuve d'eau, un cercle gradué |
| L4. Les verres pour lire | Toscane ou Venise, vers 1286 | Que fait un verre bombé ? | le foyer, l'image, un inverse caché | additionner des inverses | les verriers de Venise |
| L5. Deux verres dans un tube | La Haye, 1608 ; Padoue, 1609 | Pourquoi cela grossit-il ? | le grossissement est un rapport de deux distances focales | un quotient | l'échoppe du lunetier ; le polissage |
| L6. Le monde dans une goutte | Londres, 1665 ; Delft | Jusqu'où peut-on grossir ? | une bille de verre d'un millimètre grossit 250 fois | un inverse, une proportion | une goutte de verre fondu |
| L7. Les couleurs qui gâchent l'image (enquête) | Cambridge, 1668 ; Londres, 1758 | Peut-on corriger un verre ? | Newton dit non et passe au miroir ; des artisans prouvent que oui | des inverses de signes opposés | l'alliage de cuivre et d'étain ; le verre au plomb |

Tous les nombres de ce document ont été calculés avec python3 le 20 novembre 2026.

## 4. La matrice à l'épreuve de l'optique

La matrice tient, avec une étape à revoir et une rubrique à ajouter.

| Étape de la matrice | Verdict | Ce qui change |
|---|---|---|
| Accroche, dispositif, échauffement, pari | tiennent | L3 et L7 sont des épisodes d'enquête |
| Manipulation | tient | le joueur déplace un objet, un verre ou un écran, et les rayons se retracent |
| Flèches | **ne s'applique pas** | il n'y a pas de force ici ; les rayons tiennent la place des flèches. C'est la première ligne où cette étape tombe : à trancher dans le cadrage |
| Formule, défi, trouvaille, carte, porte | tiennent | — |
| **L'atelier** (rubrique nouvelle) | à décider | une phrase : l'objet, la matière, l'artisan |

**Les trois vues liées** deviennent : le banc où l'on voit les rayons, ce que l'œil voit, la formule.

**L'origine des valeurs.** La ligne apporte une valeur **lue sur un objet de musée** : la lunette de Galilée conservée à Florence a un objectif de 980 mm de distance focale. Il faut dire ce qui est admis : son oculaire d'origine est perdu, et celui que l'on mesure aujourd'hui date du XIXe siècle.

**Le téléphone est un instrument d'optique.** Son appareil photo est une chambre noire munie d'une lentille. Une boîte en carton percée, une loupe, un verre d'eau : presque toute la ligne peut se refaire à la maison. Son usage dans le jeu est à décider.

## 5. Ce que la ligne demande de nouveau

- **Un banc à rayons** : des rayons qui partent d'un point, rencontrent un miroir, une surface d'eau ou un verre, et se retracent quand on déplace un élément.
- **Giac** : additionner des inverses et isoler une distance dans $\tfrac{1}{p} + \tfrac{1}{p'} = \tfrac{1}{f}$. C'est un usage plus naturel que dans les lignes de l'eau et de la chaleur.

Ce que le modèle fait croire, et qu'il faudra dire :

- un rayon n'est pas un objet : c'est un trait que l'on trace pour prévoir ;
- la formule des lentilles vaut pour un verre mince et des rayons proches de l'axe ;
- le modèle ignore les couleurs jusqu'à l'épisode L7 ;
- il ignore que la lumière est une onde : c'est la porte de la section 7 ;
- l'image que l'on voit dans un miroir ou à travers une loupe n'est nulle part : les rayons semblent en venir. La difficulté de cette idée pour les élèves est probable, et n'a pas été relevée dans la recherche en didactique.

## 6. Épisode par épisode

### L1 — La chambre noire

- **Accroche** : Égypte, entre 1011 et 1021. Ibn al-Haytham compose les sept volumes de son *Livre d'optique*. Contre ceux des Anciens pour qui l'œil envoyait des rayons vers les choses, il soutient que la lumière entre dans l'œil, et il le montre par des expériences, dont celle de la chambre noire.
- **L'atelier** : rien. Un trou dans un volet et un mur blanc. C'est ce que l'optique peut faire sans technique : de la géométrie.
- **Dispositif** : une boîte fermée, percée d'un petit trou ; un écran au fond ; devant, une bougie, un arbre, puis le Soleil.
- **Échauffement** : (1) on plante au soleil un bâton d'un mètre, son ombre mesure 2 m ; au même moment l'ombre d'un arbre mesure 12 m : quelle est la hauteur de l'arbre ? ; (2) sur une photo, un enfant mesure 2 cm et sa mère 3 cm ; l'enfant mesure en réalité 1,20 m : combien mesure la mère ? ; (3) une bougie est allumée devant la boîte percée : sur l'écran, la flamme se trouve-t-elle en haut ou en bas de l'image ? (question qui sème l'idée).
- **Pari** : on recule l'écran deux fois plus loin du trou. L'image est-elle deux fois plus grande, quatre fois plus grande, ou inchangée ?
- **Manipulation** : l'image est renversée, et sa taille suit la distance de l'écran. Puis le joueur agrandit le trou : l'image devient plus lumineuse, et floue.
- **Formule** : $\dfrac{\text{taille de l'image}}{\text{taille de l'objet}} = \dfrac{\text{distance de l'écran}}{\text{distance de l'objet}}$.
- **Défi** : mesurer le Soleil. Avec l'écran à 1,07 m du trou, l'image du Soleil mesure 1 cm. Le Soleil est donc 107 fois plus loin qu'il n'est large. Sa distance, 150 millions de kilomètres, est admise : son diamètre vaut 1,4 million de kilomètres.
- **Trouvaille** : rayon, propagation rectiligne, image. En 1604, Kepler comprend que l'œil est une chambre noire, dont la rétine est l'écran.
- **Carte** : « vrai ou légende ? » On raconte qu'Ibn al-Haytham écrivit son livre en prison, ou en feignant la folie pour échapper au calife. Les récits diffèrent.
- **Porte** : « Un petit trou donne une image nette et sombre ; un grand trou, une image claire et floue. Comment avoir les deux ? »

### L2 — Le miroir et le plus court chemin

- **Accroche** : Alexandrie. Euclide, vers 300 avant notre ère, énonce que le rayon repart du miroir sous l'angle où il est arrivé. Héron, plus tard, dit pourquoi : de tous les chemins qui touchent le miroir, c'est le plus court.
- **L'atelier** : les miroirs sont de bronze poli. Un bronze plus riche en étain, plus brillant, cassant, qui ternit et qu'il faut repolir, servira aux miroirs des télescopes (épisode L7).
- **Dispositif** : un miroir plat ; une source à 30 cm du miroir, un œil à 60 cm, écartés de 120 cm le long du miroir. Le joueur déplace le point où le rayon touche le miroir ; la longueur du chemin s'affiche.
- **Échauffement** : (1) on plante deux clous, l'un 30 cm au-dessus du coin d'une table, l'autre 40 cm à droite de ce coin : quelle longueur de ficelle les relie ? ; (2) on se tient à un mètre d'un miroir : à quelle distance de soi semble se trouver son reflet ? ; (3) dans la chambre noire, on double la distance de l'écran au trou : la taille de l'image est multipliée par ?
- **Pari** : pour aller de la source à l'œil en touchant le miroir, le chemin le plus court touche-t-il le miroir au milieu, plus près de la source, ou plus près de l'œil ?
- **Manipulation** : le chemin le plus court mesure 150 cm et touche le miroir à 40 cm du pied de la source ; les deux angles y sont égaux, et les deux triangles sont des 3-4-5. Au milieu, le chemin mesure 151,9 cm ; au pied de la source, 164,2 cm.
- **Formule** : l'astuce de Héron. On reporte l'œil de l'autre côté du miroir, à la même distance : le chemin le plus court est la ligne droite, de 150 cm.
- **Défi** : quelle hauteur de miroir faut-il pour se voir en entier quand on mesure 1,70 m ? La moitié, 85 cm, à n'importe quelle distance.
- **Trouvaille** : réflexion, symétrie, image derrière le miroir.
- **Porte** : « Dans l'eau, le rayon ne prend plus le chemin le plus court. Lequel prend-il ? »

### L3 — Le rayon qui se brise (épisode d'enquête)

- **Étape 1, Alexandrie, IIe siècle** : Ptolémée mesure de combien un rayon se casse en entrant dans l'eau. Sa table : pour 10°, 20°, 30°… 80° dans l'air, il donne 8° ; 15,5° ; 22,5° ; 29° ; 35° ; 40,5° ; 45,5° ; 50° dans l'eau. Le joueur calcule les écarts : 7,5 ; 7 ; 6,5 ; 6 ; 5,5 ; 5 ; 4,5. Ils diminuent d'un demi-degré juste à chaque ligne. Une mesure ne fait pas cela : la table a été lissée. Elle est bonne à moins d'un degré près jusqu'à 70° ; à 80°, elle se trompe de 2,4°.
- **Étape 2, Bagdad, 984** : dans un traité sur les miroirs et les verres ardents, Ibn Sahl utilise la bonne loi et dessine un verre qui concentre la lumière en un point. Le manuscrit a été retrouvé et publié au XXe siècle. On ne connaît aucun instrument qui en soit sorti.
- **Étape 3, la loi sans les angles** : le joueur trace un cercle autour du point où le rayon entre dans l'eau, et mesure de combien le rayon s'écarte de la verticale, au-dessus et au-dessous. Le rapport des deux longueurs est toujours 4/3. Le cas le plus simple : dans l'air, le rayon avance de 4 de côté pour 3 de descente ; dans l'eau, de 3 de côté pour 4 de descente. Ce sont deux triangles 3-4-5. Snell trouve cette loi en 1621 sans la publier ; Descartes la publie en 1637.
- **Pari** : Descartes pense que la lumière va plus vite dans l'eau que dans l'air ; Fermat, qu'elle y va moins vite. Qui a raison ?
- **Étape 4, le maître-nageur** : un maître-nageur est à 30 m du bord, un baigneur à 40 m au large, 70 m plus loin le long de la plage. Il court à 4 m/s et nage à 3 m/s. En ligne droite : 29,46 s. En entrant dans l'eau juste en face du baigneur : 32,37 s. Le plus rapide : 29,17 s, en entrant à 40 m. Ce chemin est fait des deux triangles 3-4-5 : c'est celui du rayon. Fermat, vers 1660, retrouve la loi par ce principe : la lumière prend le chemin le plus rapide, et va moins vite dans l'eau, dans le rapport 4/3.
- **Ce que l'expérience ne tranche pas** : Descartes et Fermat obtiennent la même loi avec deux hypothèses contraires. Il faudra mesurer la vitesse de la lumière dans l'eau pour les départager. Léon Foucault le fait le 27 avril 1850, avec un miroir tournant : la lumière va moins vite dans l'eau. Fermat avait raison.
- **Trouvaille** : réfraction, indice. Pastille des six systèmes, à vérifier : loi de Descartes en France, loi de Snell ailleurs, et Ibn Sahl avant eux.
- **Porte** : « Un verre aux faces courbes casse chaque rayon un peu différemment. Où vont-ils tous ? »

Cet épisode a quatre étapes : il en faudra peut-être deux pour tenir en dix minutes.

### L4 — Les verres pour lire

- **Accroche** : Florence, le 23 février 1306. Dans un sermon, le frère Giordano de Pise dit que l'art de faire des verres pour mieux voir n'a pas vingt ans, et qu'il a parlé à celui qui l'a trouvé. Il ne donne pas son nom. Dès 1300-1301, à Venise, des règlements de corporation encadrent leur fabrication et leur vente.
- **L'atelier** : l'inventeur est sans doute un artisan du verre, resté inconnu. Personne ne sait dire pourquoi ces verres aident à lire. L'explication vient de Kepler, en 1604 : trois siècles plus tard.
- **Dispositif** : un verre bombé de 10 cm de distance focale, un objet lumineux, un écran ; et le Soleil, pour trouver le foyer.
- **Échauffement** : (1) un robinet remplit un bassin en 15 minutes, un autre en 30 minutes : en combien de temps le remplissent-ils ensemble ? (question qui sème l'idée) ; (2) on tient une loupe au soleil au-dessus d'une feuille et on règle la hauteur : que voit-on sur la feuille ? ; (3) dans la chambre noire, un grand trou donnait une image claire, mais comment était-elle ?
- **Pari** : un objet est à 30 cm du verre, et son image se forme sur l'écran. On approche l'objet à 15 cm. L'image se rapproche-t-elle du verre, s'en éloigne-t-elle, ou reste-t-elle en place ?
- **Manipulation** : objet à 30 cm, image à 15 cm, deux fois plus petite ; à 20 cm, image à 20 cm ; à 15 cm, image à 30 cm, deux fois plus grande ; à 12 cm, image à 60 cm. À 10 cm, plus d'image sur l'écran. Plus près encore, le verre devient une loupe.
- **Formule** : $\dfrac{1}{p} + \dfrac{1}{p'} = \dfrac{1}{f}$, avec $p$ la distance de l'objet, $p'$ celle de l'image, $f$ la distance focale. Le grandissement est $p'/p$, par les triangles semblables de l'épisode L1. Le joueur redresse le graphique avec des inverses, comme il l'a fait pour l'air avec $1/V$.
- **Défi** : lire une ordonnance. « +2,00 » veut dire un verre de 50 cm de distance focale : la dioptrie est l'inverse d'une longueur en mètres. Quelle est la distance focale d'un verre de +4,00 ?
- **Trouvaille** : lentille, foyer, distance focale, image, dioptrie. Un inverse caché : la même addition que pour les deux robinets.
- **Porte** : « Un verre aide l'œil. Que font deux verres, l'un derrière l'autre ? »

### L5 — Deux verres dans un tube

- **Accroche** : La Haye, le 2 octobre 1608. Hans Lipperhey, lunetier à Middelbourg, demande un brevet pour un instrument qui fait voir les choses lointaines comme si elles étaient proches. On le lui refuse : l'objet est trop facile à copier, et d'autres artisans le réclament dans les semaines qui suivent. Il grossit trois fois. À Padoue, en 1609, Galilée en entend parler et fabrique le sien.
- **L'atelier** : l'idée sort d'une échoppe de lunetier. Entre-temps le verre a changé : vers 1450, à Murano, Angelo Barovier a obtenu un verre incolore, le *cristallo*, en purifiant les cendres végétales qui entrent dans sa composition. L'apport de Galilée est d'abord un travail d'atelier : des verres meilleurs que ceux du commerce, et un objectif dont il masque le bord pour n'en garder que 15 mm. La lunette de Florence : objectif de 980 mm de distance focale, grossissement de 21.
- **Dispositif** : deux verres sur un rail, une cible lointaine.
- **Échauffement** : (1) le Soleil est très loin ; on place un écran derrière un verre de 10 cm de distance focale : à quelle distance du verre l'image du Soleil se forme-t-elle ? ; (2) dans l'épisode 4, quel instrument un professeur de Padoue braque-t-il sur Jupiter en janvier 1610 ? ; (3) un verre de +2,00 a une distance focale de 50 cm : un verre plus bombé a-t-il une distance focale plus longue, ou plus courte ?
- **Pari** : pour grossir davantage, le verre de devant doit-il être plus bombé, ou moins bombé ?
- **Manipulation** : le grossissement est le rapport des deux distances focales. Il faut un verre faible devant et un verre fort près de l'œil. Pour la lunette de Florence : 980 divisé par 47,5, soit 20,6 (l'oculaire a été refait au XIXe siècle). Le champ est minuscule : la moitié de la largeur de la Lune.
- **Ce qu'il voit** : le relief de la Lune, et quatre lunes autour de Jupiter. La plus lointaine s'écarte de Jupiter d'un tiers de la largeur de la Lune, au plus.
- **Faut-il croire l'instrument ?** Des professeurs refusent de regarder, ou regardent et ne voient rien. Un argument circule : la lunette dit vrai sur Terre, où l'on peut aller vérifier, et trompe dans le ciel. Carte « vrai ou légende ? » : le philosophe Cremonini a-t-il refusé de regarder, ou a-t-il regardé et gagné un mal de tête ? Les sources disent l'un et l'autre.
- **La théorie arrive après** : en 1611, Kepler explique la lunette et en propose une autre, à deux verres bombés. Des historiens soutiennent que cette théorie n'a guère servi aux fabricants pendant un demi-siècle.
- **Défi** : en 1655, Christiaan Huygens, celui du pendule et des horloges, polit ses verres avec son frère. Sa lunette mesure 3,7 m et grossit 50 fois : il découvre Titan, la lune de Saturne. Quelle est la distance focale de son oculaire ? (74 mm.)
- **Trouvaille** : objectif, oculaire, grossissement.
- **Porte** : « On a tourné le tube vers le ciel. Et vers une goutte d'eau ? »

### L6 — Le monde dans une goutte

- **Accroche** : Londres, 1665. Robert Hooke publie la *Micrographia* : une puce, l'œil d'une mouche, et dans le liège de petites cases qu'il nomme « cellules ». C'est la troisième fois que le joueur le rencontre, après le ressort et la pompe à air. À Delft, un drapier, Antoni van Leeuwenhoek, lit ce livre et se met à fabriquer ses propres instruments.
- **L'atelier** : Hooke décrit comment faire une très petite lentille en étirant une baguette de verre fondu. Leeuwenhoek garde sa méthode secrète. Il aurait fabriqué environ 500 instruments ; une douzaine subsistent. Chacun n'a qu'un seul verre, minuscule, serti entre deux plaques de métal.
- **Dispositif** : une loupe dont on change la distance focale ; l'objet vu sans la loupe, à 25 cm de l'œil, sert de référence.
- **Échauffement** : (1) un cheveu mesure 0,07 mm de large ; on le regarde avec un instrument qui grossit 100 fois : quelle largeur semble-t-il avoir ? ; (2) une loupe de 5 cm de distance focale grossit 5 fois, une loupe de 2,5 cm grossit 10 fois : que fait une loupe de 1 cm ? ; (3) dans l'épisode L4, un verre plus bombé avait-il une distance focale plus longue, ou plus courte ?
- **Pari** : pour grossir 250 fois avec un seul verre, celui-ci doit-il être large comme la main, ou petit comme une tête d'épingle ?
- **Manipulation** : le grossissement vaut 25 cm divisés par la distance focale. Pour 5 cm : 5 fois ; pour 1 cm : 25 fois ; pour 1 mm : 250 fois. Une bille de verre de 2 mm de diamètre a une distance focale de 1,5 mm : elle grossit 167 fois. Le prix à payer : l'œil et l'objet doivent presque toucher le verre.
- **Pourquoi un seul verre ?** Les microscopes à deux verres de l'époque donnent des images bordées de couleurs. Un seul verre en ajoute moins.
- **Défi** : un globule rouge mesure 7 millièmes de millimètre (valeur admise). Grossi 250 fois, il paraît large de 1,75 mm.
- **Trouvaille** : microscope, cellule. Idée transversale : changer d'échelle.
- **Porte** : « Avec deux verres, l'image se borde de couleurs. D'où viennent-elles ? »

### L7 — Les couleurs qui gâchent l'image (épisode d'enquête)

- **Étape 1** : Newton montre avec un prisme que la lumière blanche est un mélange, et que chaque couleur se casse d'un angle différent. Or un verre bombé agit comme un prisme : le bleu converge plus près que le rouge. Pour un verre ordinaire d'un mètre de distance focale, l'écart est de 15,5 mm (indices d'un verre actuel, valeurs admises).
- **Étape 2, Cambridge, 1668** : Newton juge le défaut sans remède, et remplace le verre par un miroir. Le sien mesure 5 cm de large ; il est fait d'un alliage de six parts de cuivre pour deux d'étain. L'atelier est ici celui du fondeur.
- **Pari** : Newton a-t-il raison ? Un verre ne peut-il vraiment pas être corrigé ?
- **Étape 3, Londres** : une lunette corrigée de Chester Moor Hall existe dès 1733, sans qu'il la fasse connaître. En 1758, John Dollond, ancien tisserand de soie devenu opticien, présente la sienne : deux verres de matières différentes. L'un est en verre au plomb, mis au point en 1674 pour les verres de table. Dollond avait d'abord défendu l'avis de Newton, en 1753, avant de faire l'expérience.
- **Calcul** : pour une distance focale d'un mètre, un verre bombé de 437,5 mm et un verre creux de −777,8 mm. Le joueur vérifie avec la formule des inverses : $\tfrac{1}{437{,}5} - \tfrac{1}{777{,}8} = \tfrac{1}{1000}$. Le verre creux annule les couleurs sans annuler la convergence (valeurs de verres actuels, admises).
- **Étape 4, Bavière, 1814** : Joseph Fraunhofer, verrier, cherche à mesurer avec précision comment chacun de ses verres étale les couleurs. Il découvre dans la lumière du Soleil des centaines de fines lignes sombres. En 1859, Kirchhoff et Bunsen les expliquent : elles signent les éléments chimiques.
- **Trouvaille** : dispersion, lunette achromatique. Des artisans ont corrigé le plus grand physicien de leur temps ; un verrier qui cherchait un meilleur verre a ouvert la chimie des étoiles.
- **Porte** : vers la couleur comme longueur d'onde (`LIGNE-ONDES.md`, V6), et vers l'analyse des substances par la lumière.

## 7. Où le modèle du rayon s'arrête

Iéna, 1873. Ernst Abbe établit qu'un microscope, si parfait soit-il, ne sépare pas deux points plus proches qu'environ la moitié de la longueur d'onde de la lumière : 0,2 millième de millimètre. Le rayon est un modèle qui vaut tant que les objets sont très grands devant la longueur d'onde. C'est la jonction avec l'épisode V6, et la porte de la frontière.

À Iéna, le rapport entre l'atelier et la science s'inverse. En 1866, le fabricant Carl Zeiss a engagé Abbe pour remplacer les essais et les erreurs par le calcul. En 1884, avec le chimiste du verre Otto Schott, ils fondent une verrerie qui fabrique le verre que le calcul demande.

## 8. Techniques et sciences : ce que la ligne apprend au projet

### 8.1 Six figures, toutes présentes dans la ligne

| Figure | Exemple | Écart |
|---|---|---|
| L'atelier d'abord, l'idée ensuite | les verres pour lire (vers 1286), expliqués par Kepler (1604) | trois siècles |
| L'idée d'abord, et pas d'atelier | Ibn Sahl (984) a la loi et la forme du verre ; aucun instrument connu | six siècles |
| L'instrument ouvre un monde, et il faut le croire | la lunette (1609), le microscope (1665) | — |
| L'atelier corrige la théorie | Hall et Dollond contre Newton (1733, 1758) | — |
| Le détour | Fraunhofer veut un meilleur verre et trouve les raies du Soleil (1814) | — |
| La science rend à l'atelier | Abbe, Zeiss et Schott (1866-1884) | — |

### 8.2 Une précision sur la formule de départ

Jérôme écrit que sans lentilles on ne pouvait pas faire grand-chose en optique géométrique. C'est vrai des appareils d'observation et de tout ce qu'ils ont fait découvrir. C'est moins vrai de la géométrie elle-même : les épisodes L1 à L3 ne demandent aucun verre, et Ibn Sahl savait calculer la forme d'un verre qui concentre la lumière trois siècles avant les premières lunettes de vue.

La ligne ne montre donc pas que la technique précède la science. Elle montre que l'idée seule n'a rien donné, que l'atelier seul est resté sans explication, et que tout se déclenche quand ils se rencontrent, entre 1608 et 1611. Cette lecture est plus forte que « la technique d'abord », et elle se voit dans les dates.

### 8.3 Le fil existe déjà dans les autres lignes, sans y être nommé

| Technique | Épisodes qui en dépendent | État |
|---|---|---|
| la lunette | épisode 4, les lunes de Jupiter | vérifié |
| l'horloge à pendule | épisode 6 ; V1, les horloges de Huygens | vérifié dans `LIGNE-ONDES.md` |
| la pompe à air de Boyle et Hooke | F1, le ressort de l'air ; V4, le son sous la cloche | vérifié |
| le forage des canons | F4, le canon de Rumford (1798) | vérifié |
| le canon et le chronomètre | V4, la vitesse du son | vérifié |
| le thermomètre très fin, la roue à palettes | F5, l'expérience de Joule | vérifié pour l'expérience |
| le microscope | F8, les grains de Perrin | vérifié |
| l'appareil à franges de Michelson | l'enquête sur l'éther | vérifié |
| la pile de Volta | É2 ; C1, l'électrolyse de l'eau six semaines plus tard | déjà relevé dans `LIGNE-CHIMIE-EAU.md` : « sans pile, pas d'électrolyse » |
| la balance | une porte de la ligne de l'eau, vers les masses | porte fermée |
| le verre | cette ligne ; et aussi le tube de Boyle, les thermomètres, la cloche de la pompe, le prisme | — |

Deux remarques. Le verre est la matière la plus transversale du projet : sans lui, ni baromètre, ni thermomètre, ni cornue, ni lentille. Et le forage relie deux lignes : en 1774, John Wilkinson brevète une machine à forer les canons ; la même précision donne à James Watt des cylindres qui ne fuient plus. Vingt-quatre ans plus tard, c'est en regardant forer des canons que Rumford met en doute le fluide de chaleur.

### 8.4 Ce qu'en disent les philosophes et les historiens

- **Bachelard** écrit que « les instruments ne sont que des théories matérialisées ». C'est exact du microscope d'Abbe. Ce ne l'est pas des premiers verres pour lire, fabriqués sans aucune théorie. La ligne contient les deux cas.
- **Koyré**, en 1948, soutient que c'est par l'instrument de mesure que l'exigence d'exactitude entre dans le monde, et qu'il a fallu pour cela un changement d'idées : il place l'idée avant l'outil (lecture de mémoire, à vérifier dans l'article).
- Une phrase célèbre dit que la science doit plus à la machine à vapeur que la machine à vapeur à la science. On l'attribue à L. J. Henderson, en 1917 ; un site qui en a cherché l'origine ne l'a pas trouvée. Et la thèse se discute : Watt était fabricant d'instruments scientifiques.
- Sur la lunette, des historiens soutiennent que la théorie de Kepler n'a pas servi aux fabricants pendant cinquante ans.

Conclusion prudente : il n'y a pas de loi « la technique d'abord », ni « l'idée d'abord ». Il y a des écarts, parfois de plusieurs siècles, et ce sont ces écarts que le jeu peut montrer.

### 8.5 Propositions pour le cadrage, de la plus légère à la plus lourde

| | Proposition | Coût |
|---|---|---|
| A | une rubrique « l'atelier » dans la matrice : l'objet, la matière, l'artisan, en une phrase | une ligne par épisode ; souvent déjà implicite |
| B | une famille de cartes « atelier » dans la boîte à cartes | le format existe |
| C | une idée transversale, « l'atelier et l'idée » : qui arrive en premier, et de combien d'années ? Sur la frise, deux rails | une décision de carte |
| D | une ligne à part, « les arts du feu » : métal, verre, céramique, distillation | une ligne entière à écrire |

Recommandation : A et C maintenant. D répond à ce que Jérôme dit de la métallurgie et de la chimie, où les transformations de la matière ont été trouvées par la pratique avant d'être comprises. Elle demande sa propre recherche, et n'est pas écrite ici.

### 8.6 Trois risques

1. **Le récit du grand inventeur.** L'inventeur des verres pour lire est inconnu ; le brevet de la lunette est refusé parce que plusieurs artisans la fabriquent déjà. Dans l'atelier, l'anonyme est la règle.
2. **L'histoire écrite à l'envers**, comme une marche vers nous. Ibn Sahl n'est pas « en avance » : son traité répondait à d'autres questions.
3. **Le volume.** Vingt-cinq épisodes sont scénarisés et environ soixante-dix décisions attendent Jérôme. Une rubrique pèse peu ; une ligne de plus pèse lourd.

## 9. Le rattachement au projet

### 9.1 Seize jonctions

| Jonction | Ce qui relie |
|---|---|
| L1 – M2 | les triangles semblables : l'ombre, l'image |
| L2 – M1 | le triangle 3-4-5, deux fois |
| L3 – M1 | le triangle 3-4-5, de part et d'autre de la surface |
| L3 – éther | le nageur de `LIGNE-ONDES.md` : comparer deux durées de trajet |
| L4 – F1 | redresser un graphique avec des inverses |
| L4 – V1 | un inverse caché : deux ressorts bout à bout, deux robinets, un verre |
| L5 – O4 | la lunette qui a rendu possible l'épisode 4 |
| L5 – O6 | Huygens : il polit ses verres, puis explique l'horloge qui retarde à Cayenne |
| L5 – V1 | Huygens encore : les deux horloges |
| L6 – O1 | Hooke : le ressort |
| L6 – F1 | Hooke : la pompe à air |
| L6 – F8 | le microscope de Perrin |
| L7 – O7 | le prisme, le spectre, l'infrarouge de 1800 |
| L7 – V6 | la couleur est une longueur d'onde |
| L7 – C | les raies : reconnaître une substance à sa lumière |
| section 7 – V6 | la limite du rayon |

### 9.2 Les idées qui traversent

- **Le même objet, déguisé** : l'addition des inverses.
- **Ce que l'expérience ne tranche pas** : Descartes et Fermat (L3).
- **Changer d'échelle**, proposée dans `LIGNE-CHALEUR.md` : le microscope en est l'instrument.
- **L'atelier et l'idée**, proposée ici (section 8.5).

### 9.3 La frise

La ligne va de l'Antiquité à 1873. Elle est dense entre 1604 et 1611. Elle croise 1610 (épisode 4) et 1665 : cette année-là, Hooke publie la *Micrographia* et Huygens observe ses deux horloges.

### 9.4 Les six systèmes d'enseignement

Relevé très partiel, fait le 20 novembre 2026.

| Système | Ce qui a été relevé |
|---|---|
| France | en seconde : propagation rectiligne, lois de Snell-Descartes, indice, lentille mince convergente, grandissement, modèle de l'œil. Les lentilles divergentes n'y sont pas. En première (spécialité) : relation de conjugaison, grandissement, image réelle et image virtuelle |
| France (cycle 4), Angleterre, Allemagne, États-Unis, Japon, Chine | non relevé |

L'école française écrit la formule des lentilles avec des distances munies d'un signe. La ligne propose d'abord des distances positives ; le passage de l'une à l'autre est à préparer.

## 10. Ce qui reste à vérifier avant toute intégration

Vérifié sur une source le 20 novembre 2026 : le *Livre d'optique* d'Ibn al-Haytham, ses dates, la chambre noire, la lumière qui entre dans l'œil ; Ibn Sahl en 984 ; Euclide et Héron ; la table de Ptolémée et ses écarts réguliers ; Snell en 1621, Descartes en 1637, les hypothèses contraires de Descartes et de Fermat, départagées par Foucault le 27 avril 1850 (https://en.wikipedia.org/wiki/Foucault%27s_measurements_of_the_speed_of_light) ; le sermon du 23 février 1306, l'inventeur anonyme, Venise vers 1300 ; Kepler en 1604 et en 1611 ; Lipperhey, le 2 octobre 1608, le refus du brevet ; les mesures de la lunette de Florence ; Cremonini et Libri ; Huygens, ses verres, Titan en 1655 ; la *Micrographia* de 1665 et les cellules ; Leeuwenhoek drapier, ses instruments ; le miroir de Newton en 1668 et son alliage ; Hall en 1733, Dollond en 1758 ; le verre au plomb de Ravenscroft en 1674 ; Fraunhofer en 1814 ; Abbe, Zeiss et Schott ; Wilkinson en 1774 ; la phrase de Bachelard ; l'article de Koyré.

Non vérifié, à ne pas intégrer en l'état :

- les dates de Héron, que les sources placent entre le Ier siècle avant et le Ier siècle après notre ère ;
- la date de Fermat (1657, 1658 ou 1662 selon les sources) ;
- les récits sur la vie d'Ibn al-Haytham ;
- la forme exacte du verre d'Ibn Sahl ; la date de la publication de son manuscrit ;
- la légende d'un inventeur florentin des lunettes de vue ;
- qui a forgé le mot « télescope » en 1611 : deux sources donnent deux noms ;
- le grossissement des premières lunettes de Galilée, et sa façon d'éprouver l'instrument sur des objets terrestres ;
- les dates des observations de Leeuwenhoek ; le nombre de ses instruments conservés ; l'usage de la loupe chez les drapiers ;
- les expériences de Newton au prisme et leurs dates ; s'il a coulé lui-même son miroir ;
- les tailles du globule rouge et des bactéries ;
- la page exacte de la phrase de Bachelard ;
- Watt fabricant d'instruments, et son lien avec la chaleur latente de Black ;
- la balance de Lavoisier, qui n'est encore qu'une porte dans la ligne de l'eau ;
- les programmes des cinq autres systèmes ;
- toutes les pastilles de la section 11 ; toutes les images, et leurs licences.

## 11. Les mots de la ligne

Chacun demande sa pastille, vérifiée dans un dictionnaire de référence. Aucune ne l'est à ce jour.

rayon, miroir, réflexion, réfraction, indice, lentille, foyer, lunette, bésicles, télescope, microscope, objectif, oculaire, dioptrie, cristal, cellule, achromatique, optique.

Une piste à vérifier : plusieurs de ces mots semblent venir de l'atelier ou de la maison, et non de la science : « lentille » (la graine), « foyer » (l'âtre), « bésicles » (une pierre), « lunette » (une petite lune). Si cela se confirme, ce serait un troisième type de pastille : le mot d'atelier.

## 12. Décisions à prendre avec Jérôme

1. Le nom de la ligne : « le verre », « le rayon », « la lunette » ?
2. Ces sept épisodes, dans l'ordre des dates ? L3 en un ou deux épisodes ?
3. La rubrique « l'atelier » dans la matrice (proposition A) ?
4. L'idée transversale « l'atelier et l'idée », et les deux rails de la frise (proposition C) ?
5. Des cartes « atelier » (proposition B) ?
6. Une ligne « les arts du feu » (proposition D) : maintenant, plus tard, ou jamais ?
7. Que devient l'étape « flèches » de la matrice dans une ligne sans forces ?
8. Des manipulations réelles avec le téléphone et des objets de la maison ?
9. Par quel épisode commencer le scénario détaillé ? Recommandation : L5, qui s'attache à l'épisode 4 déjà codé, puis L4.

## 13. Sources lues le 20 novembre 2026

- Ibn al-Haytham et Ibn Sahl : https://www.Wikipedia.com/wiki/De_Aspectibus ; https://www.aljazeera.com/program/science-in-a-golden-age/2015/10/6/optics-the-true-nature-of-light ; https://historyofinformation.com/detail.php?id=2048 ; https://funci.org/73607/?lang=en
- Euclide, Héron, Fermat : https://arxiv.org/pdf/math/0402357 ; https://www.mathpages.com/rr/s3-04/3-04.htm ; https://farside.ph.utexas.edu/teaching/316/lectures/node125.html ; https://laserfocusworld.com/optics/article/16555510/all-rays-lead-to-geometrical-optics
- Ptolémée, Snell, Descartes : https://fr.slideshare.net/ArnaudZimmern/refraction-bulkeleys-glass ; https://www.wikipedia.com/wiki/Snells_law ; https://physics.info/refraction/problems.shtml
- Lunettes de vue : https://superscout.co/innovation/eyeglasses ; https://encyclopedia.com/science/encyclopedias-almanacs-transcripts-and-maps/invention-spectacles ; https://guernseydonkey.com/spectacles ; https://dailymedieval.blogspot.com/2018/12/eyeglasses.html
- Kepler : Encyclopædia Britannica, https://www.britannica.com:443/biography/Johannes-Kepler/Astronomical-work ; https://ethos.lps.library.cmu.edu/article/id/629/ ; article « Kepler and the Telescope », https://informahealthcare.com/doi/abs/10.1080/0003379031000080961
- Lipperhey et Galilée : https://superscout.co/innovation/refracting-telescope ; https://mivision.com.au/?p=262 ; entretien avec l'historien Van Helden, https://www.npr.org/transcripts/104708418 ; Museo Galileo, https://brunelleschi.imss.fi.it/esplora/cannocchiale/dswmedia/esplora/eesplora1.html et https://museogalileo.it/en/galileo/instruments-en.html ; https://web3.arxiv.org/pdf/1307.4963v3
- Ceux qui n'ont pas regardé : D. Wootton, https://www.historytoday.com/archive/history-matters/galileos-telescopes-seeing-believing ; https://bedejournal.blogspot.com/2006/11/who-refused-to-look-through-galileos.html?m=1
- Huygens : https://dwc.knaw.nl/en/?p=2452 ; https://www.astronomy.com/?p=169697 ; https://www.rijksmuseumboerhaave.nl/en/stories/lenses-that-unveil-the-cosmos
- Hooke et Leeuwenhoek : Linda Hall Library, https://www.lindahall.org/about/news/scientist-of-the-day/antoni-van-leeuwenhoek/ ; https://www.lensonleeuwenhoek.net/node/7391 ; https://mmegias.webs.uvigo.es/02-english/5-celulas/ampliaciones/1-leeuwenhoek.php ; https://www.ebsco.com/research-starters/history/first-microscopic-observations
- Newton, Hall, Dollond : https://en.wikipedia.org/wiki/Newton%27s_reflector ; https://en.wikipedia.com/wiki/Speculum_metal ; Linda Hall Library, https://www.lindahall.org/about/news/scientist-of-the-day/john-dollond/ ; https://Www.Wikipedia.org/wiki/John_Dollond ; https://www.wikipedia.org/wiki/History_of_the_telescope
- Le verre : https://sites.courtauld.ac.uk/illuminating-objects/?p=193 ; https://wikipedia.com/wiki/Cristallo ; https://www.istitutoveneto.org/pdf/testi/vetro/2013_03_verita.pdf
- Fraunhofer : https://en.wikipedia.org/wiki/Joseph_von_Fraunhofer ; https://physicstoday.aip.org/opinion/the-master-of-dispersion ; https://ebsco.com/research-starters/history/fraunhofer-invents-spectroscope
- Abbe, Zeiss, Schott : https://en.wikipedia.org/wiki/Ernst_Abbe ; https://www.britannica.com/EBchecked/topic/527/Ernst-Abbe ; https://zeiss-campus.magnet.fsu.edu/articles/basics/historical.html
- Wilkinson : https://en.wikipedia.org/wiki/John_Wilkinson_(industrialist) ; https://www.britannica.com/print/article/643864
- Bachelard et Koyré : https://mimesisjournals.com/ojs/index.php/bachelardstudies/article/download/4956/3838 ; https://erudit.org/fr/revue/etudfr/1983/v19/n2/036790ar.pdf
- La phrase sur la machine à vapeur : https://todayinsci.com/H/Henderson_Lawrence/HendersonLawrence-SteamQuote500px.htm ; https://technicshistory.com/2021/08/22/james-watt-instrument-maker/
- France : https://perso.ens-lyon.fr/mathieu.cancade/wp-content/uploads/2023/09/LP4.pdf ; https://pegase.ens-lyon.fr/sites/default/files/2020-08/IMAGE_3_PROF_aout2020.pdf ; https://profjahier.github.io/docs/P4-2A-images_couleurs.pdf
