/*
  LE PARCOURS DE LA 6e EN MATHÉMATIQUES
  =====================================
  Le neuvième parcours écrit (15 décembre 2026, au matin), sur le modèle de cinquieme-maths.js.
  La 6e est la dernière année du cycle 3. Son programme de mathématiques est neuf : celui du BO
  n° 16 du 17 avril 2025, en vigueur en 6e depuis la rentrée 2025. Il n'a pas de repères annuels
  officiels ; le partage suit l'exemple de progression de l'académie de Bordeaux pour la 6e
  (« Progression 6ème – Exemple 2025 », vingt et une séquences), relu ce matin-là : une
  proposition que chaque professeur adapte.

  Ce que le programme de 2025 retire de la 6e, le parcours le laisse de côté : le coefficient de
  proportionnalité (on revient au passage à l'unité), les formules de l'aire du triangle et du
  disque, les unités de volume autres que le centimètre cube, les critères de divisibilité par 3
  et par 9. Ce qu'il ajoute, le parcours le prend : la somme des angles d'un triangle, l'inégalité
  triangulaire, les pourcentages, les probabilités, la pré-algèbre (barres, balances, motifs).

  CE QUE LE PARCOURS PROMET : « notions », les notions de la 6e que la carte connaît, du cycle 2
  (que la 6e reprend), du cycle 3, et quelques-unes du cycle 4 que le programme de 2025 avance en
  6e. L'essai exige que chacune soit touchée par une étape du parcours, et qu'aucune étape ne soit
  du lycée.

  CE QUE LA CARTE N'AVAIT PAS : les nombres décimaux, construits à partir des fractions décimales
  (la notion « decimaux » n'était touchée que par deux étapes de seconde) ; la division euclidienne
  comme notion principale d'une étape, avec les durées ; la fraction-quotient (7/3, le nombre qui,
  multiplié par 3, donne 7) ; les grands nombres entiers jusqu'aux milliards. Les quatre sont nées
  le même matin, au bout de leur île : parts9 « Dix parts, cent parts », parts10 « Sept tiers »
  (avec la notion neuve « fraction-quotient »), briques9 « Deux cents minutes », geants11 « Huit
  milliards ».

  Logique pure : des listes, et c'est tout.
*/
export const SIXIEME_MATHS = {
  cle: "sixieme-maths",
  nom: "La 6e, en mathématiques",
  classe: "6e",
  champ: "maths",
  notions: [
    // Nombres, calcul et résolution de problèmes
    "entiers", "decimaux", "partage-egal", "fraction-part", "fractions-egales", "comparer-fractions", "fraction-droite-graduee",
    "fraction-d-une-quantite", "addition-fractions", "fraction-quotient",
    "multiplication", "division-euclidienne", "multiples-diviseurs", "doublement",
    "nombre-inconnu", "regle-d-une-suite",
    "proportionnalite", "echelle", "pourcentage",
    // Grandeurs et mesures
    "unites-longueur", "duree", "perimetre-aire", "nombre-pi", "volume-pave",
    // Espace et géométrie
    "patron-cube-pave", "vues-d-un-solide", "cercle-report-longueur", "inegalite-triangulaire",
    "symetrie-axiale", "mediatrice", "angle", "bissectrice", "somme-angles-triangle",
    "reperage-plan", "suite-d-instructions", "boucles",
    // Organisation et gestion de données, probabilités
    "recueillir-donnees", "lire-un-graphique", "vocabulaire-hasard", "equiprobabilite",
  ],
  chapitres: [
    {
      titre: "Données et grands nombres",
      programme: "Organisation et gestion de données ; nombres : prélever une information dans un tableau ou un diagramme, construire un diagramme en barres ; lire, écrire et comparer les grands nombres entiers ; double, triple, moitié",
      etapes: ["sondage1", "sondage5", "geants11", "geants1"],
      histoire: "Vers 250 av. J.-C., Archimède écrit L'Arénaire : il compte les grains de sable qu'il faudrait pour remplir l'univers, et en trouve moins de 10⁶³. Pour les écrire, il invente des noms de nombres bien au-delà de la myriade, 10 000.",
      refs: ["Le Petit Prince (le businessman qui compte cinq cent un millions d'étoiles)"],
    },
    {
      titre: "Des solides aux figures planes",
      programme: "Espace et géométrie ; grandeurs et mesures : reconnaître et décrire les solides usuels, faces, arêtes, sommets ; le patron du cube ; les vues de face, de dessus, de côté ; un volume par comptage de cubes, le centimètre cube",
      etapes: ["maquette1", "plein5", "maquette6"],
      histoire: "Vers 300 av. J.-C., Euclide termine ses Éléments par les cinq polyèdres réguliers, du tétraèdre à l'icosaèdre, et démontre qu'il ne peut pas y en avoir un sixième.",
      refs: ["Minecraft (un monde en cubes : compter les blocs, c'est mesurer un volume)"],
    },
    {
      titre: "Fractions, parts et mesures",
      programme: "Nombres et calcul : la fraction partage et la fraction mesure, les fractions égales, comparer et ordonner des fractions, les repérer sur une demi-droite graduée, prendre une fraction d'une quantité, ajouter deux fractions dans des cas simples",
      etapes: ["parts1", "parts2", "parts3", "parts4", "parts5", "parts6"],
      histoire: "Vers 1550 av. J.-C., le scribe Ahmès recopie le papyrus Rhind. Les Égyptiens écrivent toute fraction comme une somme de fractions de numérateur 1 : 2/5, c'est 1/3 + 1/15.",
      refs: ["Astérix (le sanglier rôti, partagé au banquet de la fin)"],
    },
    {
      titre: "Cercles, distances et triangles",
      programme: "Espace et géométrie : le cercle et le disque, leur vocabulaire ; reporter une longueur au compas ; la distance entre deux points, le plus court chemin ; tracer un triangle de trois longueurs données ; l'inégalité triangulaire",
      etapes: ["compas1", "compas6"],
      histoire: "Vers 300 av. J.-C., Euclide démontre que, dans un triangle, chaque côté est plus court que la somme des deux autres. Les épicuriens s'en moquaient, rapporte Proclus vers 450 : même un âne le sait, il va tout droit au foin.",
      refs: ["Shrek (l'Âne, qui sait bien que tout droit, c'est plus court)"],
    },
    {
      titre: "Des fractions décimales aux décimaux",
      programme: "Nombres et calcul : passer des fractions décimales aux nombres décimaux ; dixièmes, centièmes, millièmes ; repérer et comparer des décimaux ; multiplier et diviser par 10, 100, 1 000 ; arrondir à l'unité, au dixième, au centième",
      etapes: ["parts9"],
      histoire: "En 1585, Simon Stevin publie La Disme, un petit livre pour calculer avec les dixièmes et les centièmes aussi facilement qu'avec les entiers. Deux siècles plus tard, en 1795, la France adopte le mètre et ses unités de dix en dix.",
      refs: ["Usain Bolt (le 100 m en 9,58 secondes, chronométré au centième)"],
    },
    {
      titre: "Barres, balances et motifs",
      programme: "Nombres et calcul : la pré-algèbre, des modèles pour raisonner sur un nombre inconnu (schémas en barres, balances) ; trouver l'instruction qui fait passer d'un terme au suivant dans une suite de nombres ou de motifs",
      etapes: ["balance1", "escaliers1"],
      histoire: "Vers 820, à Bagdad, al-Khwârizmî écrit son livre d'al-jabr : remettre de l'autre côté ce qu'on a retiré d'un côté, pour garder l'égalité, comme sur une balance. Le mot al-jabr est devenu « algèbre ».",
      refs: ["Indiana Jones (le sac de sable échangé contre l'idole d'or, sur le plateau du piège)"],
    },
    {
      titre: "Périmètres, aires et le tour du cercle",
      programme: "Grandeurs et mesures : le périmètre, longueur du contour, et l'aire, mesure d'une surface ; les formules du carré et du rectangle ; les conversions de longueur ; la longueur du cercle, proportionnelle à son diamètre, et le nombre π",
      etapes: ["plein1", "plein3"],
      histoire: "Vers 250 av. J.-C., Archimède enferme un cercle entre deux polygones de 96 côtés : le tour du cercle est entre 3 + 10/71 et 3 + 1/7 fois son diamètre, soit entre 3,1408 et 3,1429 fois.",
      refs: ["Mario Kart (le tour de piste, plus long par l'extérieur du virage)"],
    },
    {
      titre: "Déplacements et programmes",
      programme: "Espace et géométrie ; pensée informatique : se repérer sur un quadrillage ; produire et exécuter une suite d'instructions pour un déplacement ; répéter une instruction avec une boucle, par exemple pour tracer un carré",
      etapes: ["tresor1", "robot1", "robot2"],
      histoire: "En 1967 naît le langage Logo, de Seymour Papert et de ses collègues. Bientôt, des enfants y font avancer une tortue de 100 pas, tourner de 90°, et tracent un carré en répétant quatre fois.",
      refs: ["Pac-Man (le chemin dans le labyrinthe, case après case)"],
    },
    {
      titre: "Division, multiples et durées",
      programme: "Nombres et calcul ; grandeurs et mesures : multiples et diviseurs, les tables de multiplication ; les critères de divisibilité par 2, 5 et 10 ; la division euclidienne, quotient et reste ; les durées, les horaires, les heures et les minutes",
      etapes: ["briques1", "briques9"],
      histoire: "En 1582, le pape Grégoire XIII fixe la règle des années bissextiles : une année divisible par 4 l'est, sauf les années de siècle, sauf celles divisibles par 400. L'an 2000 l'était, 1900 non.",
      refs: ["Le Tour du monde en quatre-vingts jours (Phileas Fogg gagne un jour en voyageant vers l'est)"],
    },
    {
      titre: "Symétrie axiale et médiatrice",
      programme: "Espace et géométrie : reconnaître un axe de symétrie, construire le symétrique d'une figure par pliage et à l'équerre ; la médiatrice d'un segment et sa propriété caractéristique ; le cercle circonscrit à un triangle",
      etapes: ["compas3", "compas2"],
      histoire: "En 1921, le psychiatre suisse Hermann Rorschach publie ses dix planches : des taches d'encre pressées dans une feuille pliée, symétriques de part et d'autre du pli.",
      refs: ["Spider-Man (le masque, symétrique de part et d'autre du nez)"],
    },
    {
      titre: "La fraction, un quotient",
      programme: "Nombres et calcul : la fraction-quotient, a/b est le nombre qui, multiplié par b, donne a ; une fraction peut être un entier, un décimal ou un nombre non décimal ; relier une fraction au résultat exact d'une division",
      etapes: ["parts10"],
      histoire: "En 1202, dans son Liber abaci, Léonard de Pise, dit Fibonacci, fait connaître en Europe la barre de fraction des savants du Maghreb : sept sur trois, le 7 posé au-dessus du 3.",
      refs: ["One Piece (le butin, partagé à parts égales entre l'équipage)"],
    },
    {
      titre: "Proportionnalité, échelles et pourcentages",
      programme: "Nombres et calcul : reconnaître une situation de proportionnalité, la résoudre par linéarité ou par passage à l'unité ; les échelles d'un plan ou d'une carte ; le sens d'un pourcentage, appliquer un pourcentage",
      etapes: ["recette1", "recette3", "recette5"],
      histoire: "En 1756, César-François Cassini lance la première carte de toute la France, à l'échelle 1/86 400 : une ligne sur le papier, environ 2,26 mm, y vaut cent toises sur le terrain, environ 195 m.",
      refs: ["Le Hobbit (la carte de Thror, à suivre jusqu'à la Montagne Solitaire)"],
    },
    {
      titre: "Angles et triangles",
      programme: "Espace et géométrie : nommer, mesurer et tracer un angle, son vocabulaire (aigu, obtus, droit, plat) ; la bissectrice d'un angle ; la somme des angles d'un triangle, admise ; les triangles particuliers et leurs angles",
      etapes: ["compas4", "compas5"],
      histoire: "Vers 400 av. J.-C., les astronomes de Babylone partagent le tour du zodiaque en douze signes de trente parts : 360 parts, presque autant que de jours dans l'année. Ce sont nos degrés.",
      refs: ["Angry Birds (l'angle de tir de l'oiseau, et la portée qui change avec lui)"],
    },
    {
      titre: "Le hasard et ses chances",
      programme: "Probabilités : le vocabulaire (possible, impossible, certain) ; une probabilité est un nombre entre 0 et 1, écrit en fraction, en décimal ou en pourcentage ; la calculer dans une situation d'équiprobabilité ; la comparer à une expérience répétée",
      etapes: ["des1", "des2"],
      histoire: "En 1654, Blaise Pascal et Pierre de Fermat s'écrivent pour partager équitablement les mises d'une partie de dés interrompue avant la fin. De leurs lettres naît le calcul des probabilités.",
      refs: ["Pokémon (un Pokémon chromatique : une chance sur 4 096)"],
    },
  ],
  routes: [
    { entre: ["parts5", "recette5"], phrase: "Les trois quarts d'une classe de 28 élèves, c'est 21 élèves ; et 3/4, c'est aussi 75/100 : 75 % de la classe." },
    { entre: ["robot2", "plein1"], phrase: "Répéter quatre fois « avance de 5 cases, tourne d'un quart de tour » trace un carré : 20 cases de tour, 25 cases d'aire." },
  ],
};
