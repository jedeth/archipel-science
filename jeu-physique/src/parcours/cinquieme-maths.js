/*
  LE PARCOURS DE LA 5e EN MATHÉMATIQUES
  =====================================
  Le septième parcours écrit (14 décembre 2026, la nuit), sur le modèle de quatrieme-maths.js. Il
  suit, chapitre par chapitre, la colonne « 5e » des repères annuels de progression du cycle 4
  (BOEN n° 22 du 29 mai 2019), relue ce jour-là dans le texte officiel. Le nouveau programme de
  mathématiques du cycle 4 (BO n° 10 du 5 mars 2026) entre en vigueur en 5e à la rentrée 2026 : ce
  fichier est à relire avec lui ; les repères de 2019 en restent la meilleure trace annuelle connue.

  CE QUE LE PARCOURS PROMET : « notions », les notions de la colonne « 5e » que la carte connaît,
  du cycle 3 (que la 5e consolide : les fractions, les diviseurs, la proportionnalité, les aires)
  ou du cycle 4 (que la 5e ouvre : les relatifs, les nombres premiers, la lettre, la symétrie
  centrale, la somme des angles d'un triangle). L'essai exige que chacune soit touchée par une
  étape du parcours, et qu'aucune étape ne soit du lycée.

  TROIS NOTIONS DE GÉOMÉTRIE DE 5e n'avaient ni notion ni étape : le parallélogramme et ses
  propriétés, les angles alternes-internes et correspondants, les hauteurs d'un triangle. L'écriture
  de ce parcours les a fait naître la même nuit, au bout de « Règle et compas » (compas14 à 16).

  Logique pure : des listes, et c'est tout.
*/
export const CINQUIEME_MATHS = {
  cle: "cinquieme-maths",
  nom: "La 5e, en mathématiques",
  classe: "5e",
  champ: "maths",
  notions: [
    // Nombres et calculs
    "nombres-negatifs", "comparer-relatifs", "addition-relatifs", "soustraction-relatifs", "oppose-distance-zero",
    "fractions-egales", "comparer-fractions", "fraction-droite-graduee", "fraction-d-une-quantite", "addition-fractions",
    "multiples-diviseurs", "criteres-divisibilite", "nombres-premiers", "crible-eratosthene", "decomposition-facteurs-premiers", "parite-demonstration",
    "expression-litterale", "distributivite", "nombre-inconnu",
    // Organisation et gestion de données
    "recueillir-donnees", "moyenne", "lire-un-graphique", "vocabulaire-hasard", "equiprobabilite",
    "proportionnalite", "coefficient-proportionnalite", "echelle",
    // Grandeurs et mesures
    "perimetre-aire", "aire-triangle", "nombre-pi", "aire-disque", "volume-pave", "conversions-volume",
    // Espace et géométrie
    "reperage-plan", "quatre-quadrants",
    "angle", "somme-angles-triangle", "inegalite-triangulaire", "mediatrice", "angles-paralleles", "hauteurs-triangle",
    "symetrie-axiale", "symetrie-centrale", "parallelogramme", "pavages",
    "patron-cube-pave", "perspective-cavaliere",
    // Algorithmique et programmation
    "suite-d-instructions", "boucles", "conditions", "variables",
  ],
  chapitres: [
    {
      titre: "Les nombres relatifs",
      programme: "Nombres et calculs : les relatifs construits pour rendre possibles toutes les soustractions, l'opposé, comparer, additionner et soustraire ; se repérer sur une droite graduée et dans le plan",
      etapes: ["zero1", "zero2", "zero3", "zero5", "zero6", "zero4", "tresor1"],
      histoire: "En 628, dans son Brahmasphutasiddhanta, le mathématicien indien Brahmagupta écrit les règles des « dettes » et des « fortunes » : une dette retranchée de zéro devient une fortune. Mille ans plus tard, bien des savants d'Europe refusent encore les nombres négatifs.",
      refs: ["Minecraft (sous le niveau de la mer, la hauteur se compte en négatif, jusqu'à −64)", "La bataille navale (B5, touché : deux nombres pour une case)"],
    },
    {
      titre: "Fractions égales, comparées, ajoutées",
      programme: "Nombres et calculs : la fraction comme nombre, reconnaître et produire des fractions égales, comparer, additionner et soustraire des fractions de dénominateurs égaux ou multiples l'un de l'autre",
      etapes: ["parts2", "parts3", "parts4", "parts5", "parts6"],
      histoire: "Vers 1650 av. J.-C., le scribe égyptien Ahmès recopie le papyrus Rhind. Les Égyptiens n'écrivent que des fractions de numérateur 1 : pour eux, 2/5, c'est 1/3 + 1/15.",
      refs: ["Mario Kart (une course en trois tours : après deux tours, les 2/3 du chemin)"],
    },
    {
      titre: "Multiples, diviseurs et nombres premiers",
      programme: "Nombres et calculs : multiples et diviseurs, les critères de divisibilité, les nombres premiers jusqu'à 30, la décomposition en produit de facteurs premiers ; la lettre pour prouver qu'un nombre est pair",
      etapes: ["briques1", "briques4", "briques2", "briques3", "briques5", "briques8"],
      histoire: "Vers 300 av. J.-C., au livre IX des Éléments, Euclide démontre qu'il n'y a pas de plus grand nombre premier : multiplie ceux de ta liste et ajoute 1 ; le résultat a un facteur premier qui n'y était pas.",
      refs: ["Contact (le film de 1997 : le signal venu de l'espace égrène les nombres premiers, 2, 3, 5, 7…)"],
    },
    {
      titre: "Les premières lettres",
      programme: "Nombres et calculs : les expressions littérales, issues de formules ou de programmes de calcul, la substitution d'une valeur à une lettre, la distributivité simple, tester une égalité",
      etapes: ["p1", "balance1"],
      histoire: "En 1591, François Viète, conseiller du roi Henri IV, écrit les nombres inconnus avec des voyelles et les nombres connus avec des consonnes : pour la première fois, on calcule sur des lettres comme sur des nombres.",
      refs: ["Fort Boyard (le père Fouras et ses énigmes : trouver le nombre qui se cache)"],
    },
    {
      titre: "Données et premières chances",
      programme: "Organisation et gestion de données : effectifs, fréquences, moyennes, tableaux et diagrammes ; le vocabulaire des probabilités, l'échelle des probabilités, des probabilités dans des situations très simples d'équiprobabilité",
      etapes: ["sondage1", "sondage2", "sondage5", "des1", "des2"],
      histoire: "En 1654, Blaise Pascal et Pierre de Fermat s'écrivent pour partager équitablement l'enjeu d'une partie de dés interrompue : leurs lettres fondent le calcul des chances.",
      refs: ["Pokémon (un Pokémon chromatique : 1 chance sur 4 096 à chaque rencontre)"],
    },
    {
      titre: "La proportionnalité",
      programme: "Organisation et gestion de données : reconnaître une situation de proportionnalité, la linéarité, le passage par l'unité, le coefficient, l'échelle d'un plan",
      etapes: ["recette1", "recette2", "recette3"],
      histoire: "À partir de 1756, la famille Cassini publie la première carte de toute la France mesurée sur le terrain, à l'échelle 1/86 400 : une ligne sur le papier pour cent toises sur le terrain.",
      refs: ["Chérie, j'ai rétréci les gosses (des enfants de 6 millimètres, perdus dans la pelouse)"],
    },
    {
      titre: "Aires et volumes",
      programme: "Grandeurs et mesures : les aires du rectangle, du triangle, du parallélogramme et du disque, les volumes du pavé, du prisme et du cylindre, la correspondance entre volume et contenance",
      etapes: ["plein1", "plein2", "plein3", "plein4", "plein5", "plein6"],
      histoire: "Vers 250 av. J.-C., Archimède enferme un cercle entre deux polygones de 96 côtés : le nombre π est compris entre 3 + 10/71 et 3 + 1/7, entre 3,1408 et 3,1429.",
      refs: ["Pac-Man (un disque auquel il manque une part)"],
    },
    {
      titre: "Angles et triangles",
      programme: "Espace et géométrie : les angles alternes-internes et correspondants, la somme des angles d'un triangle, l'inégalité triangulaire et la construction d'un triangle, la médiatrice et les hauteurs ; les codages",
      etapes: ["compas5", "compas15", "compas6", "compas2", "compas16"],
      histoire: "Sa sœur Gilberte le raconte : en 1635, à douze ans, Blaise Pascal, à qui son père cachait les livres de géométrie, retrouve seul que les trois angles d'un triangle valent deux angles droits, 180°.",
      refs: ["Angry Birds (l'angle de tir du lance-pierre)"],
    },
    {
      titre: "Symétries et parallélogrammes",
      programme: "Espace et géométrie : la symétrie axiale et la symétrie centrale, leurs effets sur les longueurs, les aires et les angles ; le parallélogramme et son centre de symétrie ; des symétries dans des frises, des pavages, des rosaces",
      etapes: ["compas3", "compas7", "compas14", "compas9"],
      histoire: "En 1891, le cristallographe russe Evgraf Fiodorov démontre qu'un motif qui se répète dans tout le plan ne peut le faire que de 17 façons : dix-sept familles de symétries, pas une de plus.",
      refs: ["Animal Crossing (les motifs qu'on dessine pour carreler le sol sans trou)"],
    },
    {
      titre: "Solides, patrons et perspective",
      programme: "Espace et géométrie : reconnaître des solides, relier une représentation en perspective cavalière et un patron d'un pavé droit ou d'un cylindre",
      etapes: ["maquette1", "maquette2"],
      histoire: "En 1525, dans son Instruction sur la manière de mesurer, le peintre Albrecht Dürer publie les premiers patrons de solides : des polyèdres dépliés à plat, à découper et à replier.",
      refs: ["Minecraft (la tête de Steve, un cube dont le patron fait six carrés)"],
    },
    {
      titre: "Premiers programmes",
      programme: "Algorithmique et programmation : mettre en ordre et compléter des blocs, la boucle « répéter … fois », les instructions conditionnelles, les variables",
      etapes: ["robot1", "robot2", "robot3", "robot4"],
      histoire: "En 2007, au MIT, l'équipe de Mitchel Resnick ouvre Scratch au public : des blocs de couleur qui s'emboîtent comme des briques, pour programmer sans faute de frappe.",
      refs: ["Lego (des briques qui s'emboîtent, comme les blocs de Scratch)"],
    },
  ],
  routes: [
    { entre: ["zero3", "chaud3"], phrase: "Un glaçon sorti du congélateur à −18 °C, posé dans une pièce à 20 °C : un écart de 20 − (−18) = 38 degrés." },
    { entre: ["plein6", "tri6"], phrase: "Une canette de 33 cL contient 330 cm³ : pleine d'eau, à 1 g par cm³, elle en porte 330 g." },
  ],
};
