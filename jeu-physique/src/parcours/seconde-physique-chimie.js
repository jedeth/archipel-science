/*
  LE PARCOURS DE LA SECONDE EN PHYSIQUE-CHIMIE
  ============================================
  Le deuxième parcours écrit (12 décembre 2026), sur le modèle de seconde-maths.js. Il suit le
  programme officiel de seconde générale et technologique (2019), thème par thème : la matière,
  le mouvement, les ondes et les signaux. Un chapitre est un morceau de programme ; « etapes »
  donne les étapes dans l'ordre où on les joue, à travers les îles.

  CE QUE CHAQUE CHAPITRE PORTE EN PLUS (la conception en détail, demandée le 12 décembre)
    histoire  une anecdote d'histoire des sciences, avec sa date et le calcul ou l'idée qu'elle
              porte (CADRAGE.md, règles transversales : « une anecdote porte toujours un calcul
              ou une idée »). Elle nourrit la pastille des cartes du lycée (CARTES-POKEMON.md) et
              la trouvaille des fiches. Ce qui n'est pas recoupé est marqué « à vérifier » :
              rien n'entre dans une carte sans vérification ;
    refs      les univers de culture populaire en réserve pour les cartes de ce chapitre, pris dans
              le catalogue du 5 décembre (la page « Des refs sur le dos des cartes », journal § 9),
              hors des quatre univers que Jérôme a écartés et hors des univers déjà pris sur
              l'archipel. Une ref porte un vrai bout de science ; une carte sur trois au plus.
  Les routes sont les liens interdisciplinaires à allumer entre deux îles ; voir seconde-maths.js.

  Deux disciplines pour un seul parcours : le programme s'appelle physique-chimie. L'essai exige
  que toute notion de seconde en physique ET en chimie soit touchée par une étape du parcours.

  Logique pure : des listes, et c'est tout. Rien dans le jeu ne lit encore ce fichier.
*/
export const SECONDE_PHYSIQUE_CHIMIE = {
  cle: "seconde-physique-chimie",
  nom: "La seconde, en physique-chimie",
  classe: "2de",
  champ: "physique-chimie",
  disciplines: ["physique", "chimie"],
  chapitres: [
    {
      titre: "Corps purs et mélanges",
      programme: "Constitution et transformations de la matière : identifier une espèce chimique, une solution, une concentration en masse, une dilution",
      etapes: ["tri1", "tri6", "tri5", "tri7", "tri8", "tri9", "tri13", "douzaine9", "tri11"],
      histoire: "1906 : le botaniste Mikhaïl Tswett verse un extrait de feuilles sur une colonne de craie en poudre. Les pigments se séparent en bandes de couleur : il nomme la méthode chromatographie, « l'écriture des couleurs ». L'encre qui grimpe refait sa colonne avec un filtre à café.",
      refs: ["Dr. Stone (Senku refait le savon, le verre et les médicaments, et l'explique)", "Bob l'éponge (Plankton : 1 % de méchanceté, 99 % de gaz chaud, une composition)"],
    },
    {
      titre: "L'atome, l'élément et le tableau",
      programme: "Constitution de la matière : noyau, électrons, numéro atomique, isotopes, couches, familles, règle de l'octet, ions",
      etapes: ["tableau1", "tableau2", "tableau10", "tableau3", "tableau4", "tableau5", "tableau7", "tableau8", "tableau9", "tableau6"],
      histoire: "1869 : Mendeleïev range les 63 éléments connus par masse croissante et laisse des cases vides. Il annonce un « éka-aluminium » de masse 68 et de densité 5,9 ; le gallium, trouvé en 1875, a une masse de 69,7 et une densité de 5,9. Une prédiction chiffrée, vérifiée six ans plus tard (chiffres à vérifier).",
      refs: ["Avatar, le dernier maître de l'air (quatre éléments à maîtriser ; le tableau en compte 118)", "Dragon Ball (« plus de 9 000 » ; le nombre de masse ne dépasse pas 300)"],
    },
    {
      titre: "Les molécules",
      programme: "Constitution de la matière : molécules, formules, schéma de Lewis, liaisons simples, doubles et triples",
      etapes: ["x1", "x2", "x3", "x5", "carbone1", "carbone12", "x4"],
      histoire: "1916 : Gilbert Lewis dessine les électrons comme des points aux coins d'un cube, puis par paires entre deux atomes : la liaison est une paire partagée. Les gants des cartes du Chimiodex (H en a un, O deux, N trois, C quatre) sont ses points, cent dix ans plus tard.",
      refs: ["Mortelle Adèle (ses expériences sur le chat Ajax : la chimie du côté de Lélio)", "LEGO (les mêmes briques font tous les meubles : quatre atomes, des milliers de molécules)"],
    },
    {
      titre: "La mole",
      programme: "Constitution de la matière : quantité de matière, mole, masse molaire, concentration en quantité de matière",
      etapes: ["douzaine1", "douzaine2", "douzaine3", "douzaine4"],
      histoire: "1811 : Avogadro affirme qu'à même volume, deux gaz contiennent le même nombre de molécules ; personne ne le croit pendant cinquante ans. Depuis 2019, la mole est définie par un nombre fixé une fois pour toutes : 6,02214076 × 10²³, sans plus aucune pesée.",
      refs: ["No Man's Sky (2⁶⁴ planètes, 1,8 × 10¹⁹ : trente mille fois moins qu'une mole)", "Rubik's Cube (4,3 × 10¹⁹ positions : encore moins qu'une mole de molécules)"],
    },
    {
      titre: "Les transformations physiques",
      programme: "Transformations de la matière : changements d'état, énergie de changement d'état",
      etapes: ["tri2", "chaud3", "chaud13"],
      histoire: "1761 : Joseph Black remarque que la glace fond lentement sans se réchauffer, et nomme « chaleur latente » ce qu'elle absorbe en silence. Fondre un kilogramme de glace demande 334 kJ : 80 fois ce qu'il faut pour élever un kilogramme d'eau d'un degré (334 ÷ 4,18 = 80).",
      refs: ["Les Indestructibles (Frozone : un changement d'état à volonté)", "Élémentaire (le feu et l'eau qui ne se mélangent pas)"],
    },
    {
      titre: "Les transformations chimiques",
      programme: "Transformations de la matière : équation de réaction, proportions, réactif limitant, effet thermique",
      etapes: ["c2", "c4", "x6", "x8", "tri10", "douzaine5", "douzaine6", "vite2", "x18", "x10"],
      histoire: "1789 : Lavoisier pèse tout, avant et après, et écrit que « rien ne se perd, rien ne se crée ». Sa balance pesait au demi-milligramme (à vérifier). L'équation de réaction est cette pesée mise en lettres : autant d'atomes de chaque sorte à droite qu'à gauche.",
      refs: ["Dragons (Krokmou crache un mélange qui s'enflamme au contact de l'air)", "Bob l'éponge (un feu de camp au fond de l'océan : la réaction qui ne devrait pas marcher)"],
    },
    {
      titre: "Les transformations nucléaires",
      programme: "Transformations de la matière : isotopes, équation d'une réaction nucléaire, fusion dans le Soleil, fission",
      etapes: ["coeur1", "coeur2", "coeur3", "coeur9", "coeur10"],
      histoire: "1896 : Becquerel range une plaque photo avec un sel d'uranium dans un tiroir, et la plaque est voilée sans soleil. 1938 : Lise Meitner et Otto Frisch, en promenade dans la neige, calculent qu'un noyau d'uranium qui se coupe en deux libère 200 MeV, par E = mc². Le calcul tient sur un bout de papier.",
      refs: ["Les Simpson (Homer à la centrale : les barres et le réacteur)", "Retour vers le futur (1,21 gigawatt, le plutonium du Doc : une puissance, pas une énergie)"],
    },
    {
      titre: "Décrire un mouvement",
      programme: "Mouvement et interactions : système, référentiel, trajectoire, vecteur vitesse et sa variation ; mesure et incertitudes : variabilité, moyenne, écart-type",
      etapes: ["chute1", "chute2", "chute11", "chute7", "chute12"],
      histoire: "1632 : dans le Dialogue, Galilée fait lâcher un boulet du haut du mât d'un navire qui avance : il tombe au pied du mât, pas en arrière. Le mouvement se décrit depuis celui qui regarde, et le marin et le quai n'ont pas la même flèche de vitesse.",
      refs: ["Super Mario (chaque saut, deux morceaux de parabole ; chaque image, une flèche)", "Portal (ce qui entre vite ressort vite : la vitesse est une flèche qui tourne avec le portail)"],
    },
    {
      titre: "Modéliser une action sur un système",
      programme: "Mouvement et interactions : forces, interaction gravitationnelle, poids, loi de gravitation universelle",
      etapes: ["pousser2", "pousser3", "ciel6", "pousser5", "pousser6"],
      histoire: "1687 : Newton écrit que la pomme et la Lune tombent de la même façon, avec une force en 1/d². 1798 : Cavendish mesure cette force entre deux boules de plomb avec une balance de torsion, et en déduit la masse de la Terre : 6 × 10²⁴ kg, à 1 % près de la valeur d'aujourd'hui.",
      refs: ["Super Mario Galaxy (chaque petite planète a sa gravité qui tire vers son centre)", "Kerbal Space Program (des orbites qu'on fait soi-même, en ratant le sol)"],
    },
    {
      titre: "Le principe d'inertie",
      programme: "Mouvement et interactions : principe d'inertie, lien entre variation du vecteur vitesse et forces",
      etapes: ["pousser1", "chute3", "chute4", "ciel5"],
      histoire: "1632 : Galilée imagine une bille sur un plan parfaitement lisse : rien ne la ralentit, elle roule sans fin. 1687 : Newton en fait sa première loi. 1971 : sur la Lune, David Scott lâche un marteau et une plume ; ils touchent le sol ensemble, filmés.",
      refs: ["Hot Wheels (le looping orange : il faut une vitesse minimale en haut)", "Portal (le gâteau est un mensonge, pas la conservation de la vitesse)"],
    },
    {
      titre: "Le son",
      programme: "Ondes et signaux : signal sonore, période, fréquence, domaine audible, vitesse du son, niveau d'intensité sonore, hauteur et timbre",
      etapes: ["tambour1", "ep2", "tambour2", "tambour7", "v2", "tambour3", "tambour6", "v4", "tambour5", "tambour4"],
      histoire: "1583 : Galilée chronomètre un lustre de la cathédrale de Pise avec son pouls : la durée d'un balancement ne dépend pas de son ampleur. 1738 : des académiciens de Paris tirent au canon entre Montmartre et Montlhéry et chronomètrent l'éclair et le bruit : 337 m/s (à vérifier).",
      refs: ["Alien (« dans l'espace, personne ne vous entend crier » : le son a besoin d'air)", "Les Dents de la mer (deux notes qui montent d'un demi-ton : la peur en hertz)"],
    },
    {
      titre: "La lumière et la vision",
      programme: "Ondes et signaux : propagation rectiligne, réfraction, réflexion totale, dispersion, spectres, lentille convergente, œil",
      etapes: ["rayon1", "rayon3", "rayon9", "rayon10", "rayon4", "rayon11", "rayon6", "rayon7", "rayon14"],
      histoire: "1621 : Snell trouve la loi des sinus de la réfraction et ne la publie pas ; Descartes la publie en 1637. 1666 : Newton achète un prisme à la foire de Stourbridge et étale le blanc en couleurs sur le mur de sa chambre ; il en compte sept pour faire comme les notes de la gamme.",
      refs: ["Pink Floyd (le prisme de la pochette : sept couleurs dans le blanc)", "The dress (bleue et noire ou blanche et dorée : la couleur n'est pas dans l'objet)"],
    },
    {
      titre: "Signaux et capteurs",
      programme: "Ondes et signaux : loi des nœuds, loi des mailles, caractéristique d'un dipôle, loi d'Ohm, capteurs et étalonnage",
      etapes: ["circuit3", "circuit4", "circuit5", "circuit12", "circuit6", "circuit13", "circuit14"],
      histoire: "1827 : Georg Ohm publie sa loi, et le ministère prussien de l'Instruction la juge indigne d'un physicien ; il est reconnu vingt ans plus tard. 1845 : Gustav Kirchhoff, étudiant de 21 ans, énonce les lois des nœuds et des mailles : ce qui entre ressort, ce qui monte descend.",
      refs: ["Docteur Maboul (la pince qui touche le bord ferme un circuit : voilà le buzzer)", "AC/DC (courant alternatif, courant continu : le nom du groupe est un schéma)"],
    },
  ],
  routes: [
    { entre: ["chute11", "tresor11"], phrase: "La vitesse est une flèche : deux coordonnées, une longueur. Doubler la vitesse, c'est multiplier le vecteur par 2, la flèche étirée de la carte au trésor." },
    { entre: ["tambour4", "chou7"], phrase: "Dix décibels de plus, dix fois plus de puissance ; un pH de moins, dix fois plus d'acide. Deux échelles qui comptent les zéros." },
    { entre: ["tambour2", "roue6"], phrase: "Le la du diapason vibre 440 fois par seconde : sa période est 1/440 de seconde, et sa courbe est une vague qui revient, une fonction périodique." },
    { entre: ["tambour3", "mbot3"], phrase: "Le robot envoie un cri d'ultrasons et chronomètre l'écho : 340 mètres par seconde, aller et retour. Mesurer la vitesse du son, c'est lui apprendre à voir." },
    { entre: ["chaud13", "recette1"], phrase: "Fondre un glaçon de 20 g coûte 6 700 J, deux glaçons le double : l'énergie de fusion est proportionnelle à la masse, comme les crêpes aux invités." },
    { entre: ["rayon9", "m5"], phrase: "La loi du verre s'écrit avec des sinus : n₁ sin i₁ = n₂ sin i₂. La table des cordes d'Hipparque est la première table de sinus, deux mille ans avant Snell." },
    { entre: ["circuit13", "boite2"], phrase: "La caractéristique d'un dipôle est le portrait d'une machine : on entre une tension, il sort un courant. Pour la résistance, une droite ; pour la lampe, une courbe qui se couche." },
    { entre: ["douzaine2", "geants7"], phrase: "Une mole, 6,02 × 10²³ : le nombre en valise sert d'abord à écrire celui-là. Dix-huit grammes d'eau, une gorgée, en contiennent une." },
    { entre: ["douzaine6", "balance1"], phrase: "Six pains, cinq jambons, trois sandwichs : trouver l'ingrédient qui manque, c'est trouver le sac mystère de la balance." },
    { entre: ["tableau10", "ep7b"], phrase: "L'hydrogène lourd a un neutron de plus : même case du tableau, autre masse. La liaison-ressort vibre plus lentement avec le faux jumeau." },
    { entre: ["coeur3", "rayon11"], phrase: "Les raies noires du spectre d'une étoile disent les atomes qu'elle contient : les poussières d'étoiles se lisent dans un arc-en-ciel." },
    { entre: ["ciel6", "geants6"], phrase: "La gravitation universelle a sa constante, G = 6,67 × 10⁻¹¹ : sans les exposants empilés, impossible de l'écrire, ni de voir pourquoi deux pommes ne s'attirent pas." },
    { entre: ["x18", "chaud12"], phrase: "La photosynthèse consomme du CO₂, et la couverture de la Terre en est faite : une équation de chimie qui touche au climat." },
    { entre: ["tambour5", "v3"], phrase: "La corde pincée chante sa note et ses harmoniques : c'est leur dosage qui fait le timbre. Le spectre du piano et celui de la flûte diffèrent par là." },
    { entre: ["tri9", "recette7"], phrase: "Une concentration en masse est une grandeur quotient : des grammes par litre, comme une vitesse est des mètres par seconde." },
    { entre: ["circuit12", "paquet4"], phrase: "Au carrefour du circuit comme au routeur, ce qui entre ressort : la loi des nœuds est une conservation, celle des charges." },
  ],
};
