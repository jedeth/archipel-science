/*
  LE PARCOURS DE LA 4e EN MATHÉMATIQUES
  =====================================
  Le troisième parcours écrit (14 décembre 2026), le premier du collège, pour l'année de Saul. Il
  suit, chapitre par chapitre, la colonne « 4e » des repères annuels de progression du cycle 4
  (BOEN n° 22 du 29 mai 2019), qui découpent par année le programme du cycle 4 (BO n° 31 du
  30 juillet 2020). C'est ce programme qui s'applique en 4e en 2026-2027 : le nouveau programme
  de mathématiques du cycle 4 (BO n° 10 du 5 mars 2026) n'arrive en 4e qu'à la rentrée 2027. Ce
  jour-là, ce fichier est à relire.

  CE QUI CHANGE PAR RAPPORT AUX PARCOURS DE SECONDE
    - la carte des notions range le collège par cycle (C4 couvre la 5e, la 4e et la 3e), pas par
      année : le parcours écrit donc lui-même sa promesse, « notions », la liste des notions que
      les repères placent en 4e (ou que la 4e reprend de la 5e). L'essai exige que chacune soit
      touchée par une étape du parcours, talons exceptés ;
    - une étape n'y vise jamais le lycée : la classe de chacune (le cycle de sa notion
      principale) est C3 ou C4 ;
    - pas d'olympiade derrière les chapitres pour l'instant : aucun titre de chapitre n'est
      celui d'un chapitre de seconde (les entraînements de chapitres.js se lisent au titre).

  LES NOTIONS DE 4e QUE LA CARTE N'AVAIT PAS (audit du 14 décembre 2026) : toutes ont reçu leur
  notion et leur étape, ajoutée au bout de son île, et sont dans le parcours. Le 14 : les préfixes
  de nano à giga (geants9), la probabilité de l'événement contraire (des12), les cas d'égalité des
  triangles (compas13). Le 15 : la notion d'identité (identite), avec balance12 « Quel que soit le
  sac » (l'île des parenthèses, où vit le calcul littéral, s'ouvre dans l'appli de la famille et
  ne se joue pas par le moule : l'étape est née sur la balance, l'île des égalités). Le repérage dans un pavé droit, le patron et la perspective
  cavalière d'une pyramide ou d'un cône ont reçu le même jour une île entière, « La maquette » :
  le chapitre « Représenter l'espace » existe depuis.

  Les routes, l'histoire et les refs suivent les règles de seconde-maths.js et de
  seconde-physique-chimie.js. Chaque nombre des routes est vérifié dans parcours.test.js.

  Logique pure : des listes, et c'est tout.
*/
export const QUATRIEME_MATHS = {
  cle: "quatrieme-maths",
  nom: "La 4e, en mathématiques",
  classe: "4e",
  champ: "maths",
  notions: [
    // Nombres et calculs
    "regle-des-signes",
    "fractions-egales", "addition-fractions", "multiplication-fractions", "division-fractions",
    "notation-puissance", "puissances-de-dix", "exposants-negatifs", "regles-puissances", "ecriture-scientifique", "prefixes-unites", "ordres-de-grandeur", "estimation",
    "carres-parfaits", "racine-carree", "encadrer-racine",
    "nombres-premiers", "crible-eratosthene", "decomposition-facteurs-premiers",
    "expression-litterale", "distributivite", "moins-devant-parenthese", "factoriser", "identite",
    "nombre-inconnu", "equation-premier-degre", "inconnue-des-deux-cotes", "mise-en-equation",
    // Organisation et gestion de données, fonctions
    "produit-en-croix", "pourcentage", "grandeur-quotient", "courbe-d-une-fonction",
    "mediane", "moyenne-ou-mediane", "equiprobabilite", "evenement-contraire",
    // Grandeurs et mesures
    "volume-cone-pyramide", "effet-agrandissement",
    // Espace et géométrie
    "theoreme-pythagore", "theoreme-thales", "demonstration-geometrique", "triangle-rectangle-cercle", "cosinus-sinus-triangle", "cas-egalite-triangles",
    "symetrie-centrale", "translation-rotation", "pavages",
    "perspective-cavaliere", "reperage-pave", "patron-pyramide-cone",   // l'espace, depuis le 14 décembre 2026 (la perspective est reprise de la 5e)
    // Algorithmique et programmation
    "boucles", "conditions", "variables",
  ],
  chapitres: [
    {
      titre: "Les nombres relatifs",
      programme: "Nombres et calculs : multiplier et diviser des nombres relatifs",
      etapes: ["zero5", "zero6", "zero7"],
      histoire: "En 628, l'Indien Brahmagupta écrit les règles des nombres qu'il appelle « dettes » et « fortunes » : une dette multipliée par une dette donne une fortune. En Europe, on se méfiera des nombres négatifs pendant encore mille ans.",
      refs: ["La Reine des neiges (−20 °C au palais d'Elsa, puis 15 degrés de plus : il fait −5 °C)", "Monopoly (une amende annulée rend de l'argent : enlever une dette, c'est un gain)"],
    },
    {
      titre: "Les fractions",
      programme: "Nombres et calculs : additionner, multiplier et diviser des fractions, l'inverse d'un nombre",
      etapes: ["parts2", "parts6", "parts7", "parts8"],
      histoire: "Vers 1550 av. J.-C., le scribe égyptien Ahmès recopie le papyrus Rhind. Les Égyptiens n'écrivent que des fractions de numérateur 1 : pour eux, 2/5 s'écrit 1/3 + 1/15, et une table entière sert à décomposer les autres.",
      refs: ["Ratatouille (la recette pour quatre refaite pour six : tout multiplier par 3/2)", "Harry Potter (le quai 9 ¾ : une fraction imprimée sur un billet de train)"],
    },
    {
      titre: "Les puissances",
      programme: "Nombres et calculs : les puissances de 10, la notation scientifique, les ordres de grandeur, les préfixes de nano à giga",
      // geants6, « Empiler les exposants », ajoutée le 23/12/2026 (l'entraînement de 4e, lot 1) : le cours de la
      // classe enseigne les règles de calcul (produit, quotient, puissance d'une puissance).
      etapes: ["geants2", "geants3", "geants5", "geants6", "geants7", "geants4", "geants8", "geants9"],
      histoire: "Vers 220 av. J.-C., dans L'Arénaire, Archimède compte les grains de sable qu'il faudrait pour remplir l'univers. Il en trouve moins de 10⁶³, et il invente pour cela une façon d'écrire les très grands nombres, par paquets de myriades de myriades.",
      refs: ["Ant-Man (rétrécir jusqu'au monde quantique : des puissances de dix négatives)", "Men in Black (une galaxie entière dans la bille du collier d'un chat : un zoom vertigineux)"],
    },
    {
      titre: "La racine carrée",
      programme: "Nombres et calculs : la racine carrée, les carrés parfaits de 1 à 144",
      etapes: ["racine2", "racine3", "racine4"],
      histoire: "Vers 1800 av. J.-C., un élève babylonien grave sur la tablette YBC 7289 un carré, sa diagonale et un nombre : 1;24,51,10 en base soixante, soit 1,414 212 96. C'est √2 à moins d'un millionième près, trois mille ans avant les calculatrices.",
      refs: ["Le jeu de dames (cent cases : un carré de 10 sur 10, et 10 est la racine de 100)"],
    },
    {
      titre: "Les nombres premiers",
      programme: "Nombres et calculs : les nombres premiers jusqu'à 100, la décomposition en facteurs premiers",
      etapes: ["briques2", "briques3", "briques5"],
      histoire: "Vers 240 av. J.-C., Ératosthène de Cyrène range les nombres dans une passoire : on raye les multiples de 2, de 3, de 5 et de 7, et ce qui reste jusqu'à 100, ce sont les 25 nombres premiers. Pas besoin d'aller plus loin que 7, car 11 × 11 dépasse 100.",
      refs: ["Contact (le film : le message venu de Véga est une suite de nombres premiers)"],
    },
    {
      titre: "Le calcul littéral",
      programme: "Nombres et calculs : développer, factoriser et réduire avec la distributivité simple ; la notion d'identité, prouvée par le calcul, réfutée par un contre-exemple",
      etapes: ["p1", "p2", "p4", "balance12"],
      histoire: "Vers 300 av. J.-C., Euclide démontre la distributivité sans écrire une seule lettre : dans le livre II des Éléments, un rectangle coupé en morceaux a la même aire que tous ses morceaux réunis. Les lettres n'arriveront que vers 1591, avec Viète.",
      refs: ["Ikea (le plan de montage : 4 fois 2 vis et 1 cheville, c'est 8 vis et 4 chevilles)"],
    },
    {
      titre: "Les équations",
      programme: "Nombres et calculs : l'inconnue, la solution, résoudre une équation du premier degré, mettre un problème en équation",
      etapes: ["balance1", "balance2", "balance3", "balance4"],
      histoire: "Vers 820, à Bagdad, al-Khwârizmî écrit le livre d'al-jabr, « remettre en place » : passer un terme de l'autre côté du signe égal, en changeant son signe. Le mot a donné « algèbre », et le nom de l'auteur a donné « algorithme ».",
      refs: ["Fort Boyard (les énigmes du père Fouras : une phrase à mettre en équation avant le sablier)"],
    },
    {
      titre: "La proportionnalité",
      programme: "Organisation et gestion de données : la quatrième proportionnelle, les pourcentages, les grandeurs quotients, la représentation graphique",
      etapes: ["recette4", "recette5", "recette7", "recette8"],
      histoire: "En 1202, Fibonacci publie à Pise le Liber abaci. Des chapitres entiers enseignent la règle de trois aux marchands : changer des monnaies, partager un bénéfice, convertir des poids d'une ville à l'autre. La quatrième proportionnelle était un métier.",
      refs: ["Le Meilleur Pâtissier (le gâteau pour huit à refaire pour douze : tout multiplier par 1,5)", "Waze (l'heure d'arrivée : une distance divisée par une vitesse)"],
    },
    {
      titre: "Les statistiques",
      programme: "Organisation et gestion de données : la médiane, les effectifs et les fréquences, les représentations graphiques",
      etapes: ["sondage5", "sondage3", "sondage4"],
      histoire: "En 1907, Francis Galton publie les 787 paris d'une foire anglaise sur le poids d'un bœuf. La médiane des estimations, 1 207 livres, tombe à 9 livres du vrai poids, 1 198 : la foule, prise au milieu, devine mieux que chacun.",
      refs: ["Qui veut gagner des millions ? (l'avis du public : la réponse du milieu se trompe rarement)"],
    },
    {
      titre: "Les probabilités",
      programme: "Organisation et gestion de données : calculer des probabilités dans des situations simples, l'événement contraire",
      etapes: ["des1", "des2", "des4", "des12"],
      histoire: "En 1654, le chevalier de Méré parie qu'il fera au moins un six en quatre lancers de dé. Pascal calcule le contraire : ne jamais faire six, c'est (5/6)⁴, environ 0,48. Le pari gagne donc un peu plus d'une fois sur deux, environ 0,52.",
      refs: ["Pokémon (un chromatique : 1 chance sur 4 096 ; ne pas en croiser, 4 095 chances sur 4 096)"],
    },
    {
      titre: "Les volumes et l'agrandissement",
      programme: "Grandeurs et mesures : le volume de la pyramide et du cône, l'effet d'un agrandissement ou d'une réduction sur les longueurs, les aires et les volumes",
      etapes: ["plein5", "plein6", "plein7", "plein9"],
      histoire: "Vers 1850 av. J.-C., le papyrus de Moscou calcule le volume d'une pyramide tronquée de hauteur 6, de bases 4 et 2 : il trouve 56, le bon résultat. En 1638, Galilée explique pourquoi un géant dix fois plus grand se briserait : son poids est multiplié par 1 000, ses os ne s'élargissent que par 100.",
      refs: ["Godzilla (cent mètres de haut : le poids suit le cube, les os seulement le carré)", "Astérix et Cléopâtre (un palais à bâtir en trois mois : des pierres, donc des volumes)"],
    },
    {
      titre: "Pythagore, Thalès et le cosinus",
      programme: "Espace et géométrie : le théorème de Pythagore et sa réciproque, le théorème de Thalès dans les triangles emboîtés, le cosinus d'un angle aigu, les cas d'égalité des triangles",
      etapes: ["racine1", "m1", "racine8", "m2", "compas10", "m3", "roue1", "compas13"],
      histoire: "Vers 1800 av. J.-C., la tablette babylonienne Plimpton 322 aligne quinze triangles rectangles aux côtés entiers, comme 119, 120 et 169 : 119² + 120² = 169². Pythagore naîtra plus de mille ans plus tard, et son théorème était déjà connu.",
      refs: ["Spider-Man (la toile tendue en diagonale entre deux immeubles : Pythagore donne sa longueur)"],
    },
    {
      titre: "Les transformations",
      programme: "Espace et géométrie : la translation, les frises et les pavages, la symétrie centrale revue",
      etapes: ["compas7", "compas8", "compas9"],
      histoire: "En 1891, le cristallographe russe Evgraf Fedorov démontre qu'il n'existe que 17 façons de paver un plan en répétant un motif par translations, rotations et symétries. Les artisans de l'Alhambra de Grenade, au XIVe siècle, en utilisaient déjà beaucoup.",
      refs: ["Tetris (les pièces glissent et tournent, mais ne se retournent jamais : pas de symétrie)", "M. C. Escher (des lézards qui pavent le plan sans laisser un trou)"],
    },
    {
      titre: "Représenter l'espace",
      programme: "Espace et géométrie : se repérer dans un pavé droit, la perspective cavalière et le patron d'une pyramide ou d'un cône",
      etapes: ["maquette1", "maquette2", "maquette3", "maquette4"],
      histoire: "En 1525, le peintre allemand Albrecht Dürer publie un manuel de géométrie pour les artistes, l'« Instruction sur la mesure ». On y trouve pour la première fois des patrons de solides imprimés : le cube, la pyramide à base triangulaire et d'autres polyèdres, dépliés à plat, à découper et à replier.",
      refs: ["Minecraft (chaque bloc a trois coordonnées, et l'une d'elles, y, est l'altitude)", "Le Rubik's Cube (six faces de couleur, et son patron dessiné à plat est une croix)"],
    },
    {
      titre: "Algorithmique et programmation",
      programme: "Algorithmique et programmation : boucles, conditions, variables, chercher un nombre par dichotomie",
      etapes: ["robot2", "robot3", "robot4", "robot5"],
      histoire: "En 1843, Ada Lovelace publie le premier programme de l'histoire : une suite d'opérations pour que la machine analytique de Charles Babbage calcule les nombres de Bernoulli, avec une boucle qui recommence. La machine ne sera jamais construite.",
      refs: ["Among Us (les tâches à faire dans l'ordre : une suite d'instructions, et un imposteur qui la casse)"],
    },
  ],
  routes: [
    { entre: ["zero5", "chaud8"], phrase: "−18 °C au congélateur, 20 °C dans la cuisine : l'écart vaut 20 − (−18) = 38 degrés. En kelvins, 255 et 293, et c'est le même écart." },
    { entre: ["parts8", "tri9"], phrase: "Combien de verres d'un quart de litre dans 1,5 L ? 1,5 ÷ 1/4 = 1,5 × 4 = 6. Un sirop à 120 g par litre en met 30 g dans chaque verre." },
    { entre: ["geants7", "ciel8"], phrase: "Une année-lumière : 300 000 km par seconde pendant un an, environ 9,46 × 10¹² km. L'écriture scientifique range les étoiles." },
    { entre: ["plein9", "racine3"], phrase: "Doubler l'aire d'un carré, ce n'est pas doubler son côté : on le multiplie par √2, environ 1,41. Un agrandissement de rapport k multiplie les aires par k²." },
    { entre: ["balance4", "circuit7"], phrase: "La facture : à 0,25 € le kilowattheure, 30 € de courant, c'est 0,25 × x = 30, donc x = 120 kWh. Une équation au dos de chaque facture." },
    { entre: ["briques5", "parts2"], phrase: "Simplifier 84/120 : 84 = 2² × 3 × 7 et 120 = 2³ × 3 × 5. On retire 2² × 3 en haut et en bas : il reste 7/10." },
  ],
};
