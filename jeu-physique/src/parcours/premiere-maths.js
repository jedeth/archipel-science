/*
  LE PARCOURS DE LA PREMIÈRE EN MATHÉMATIQUES (SPÉCIALITÉ)
  ========================================================
  Le parcours de première (15 décembre 2026, réaccordé le 16 sur la carte du 16 : dix parcours
  existaient déjà, du collège à la seconde), sur le modèle de seconde-maths.js. Il suit le
  programme officiel de l'enseignement de spécialité de première générale (2019), chapitre par
  chapitre, dans l'ordre du programme : algèbre, analyse, géométrie, probabilités et statistiques,
  algorithmique, logique.

  TROIS RÈGLES, les mêmes qu'en seconde
    - une étape de seconde ou du collège y figure quand le programme la reprend ;
    - une étape n'est citée qu'une fois ;
    - toute notion de mathématiques que la carte place en première est touchée par une étape du
      parcours (parcours.test.js). Les 24 notions de première de la carte le sont.

  CE QUI EST NOUVEAU DANS CE PARCOURS
    aCreer   les étapes qui n'existent pas encore sur la carte du jeu, pour les talons de première
             de l'audit des maths de lycée (AUDIT-MATHS-LYCEE.md, 10/12). Chaque entrée : la clé
             proposée (sur une île existante, au bout de son sentier), la notion, un titre. Le
             contrôle ne les lit pas : elles n'entrent dans « etapes » que le jour où elles sont
             dessinées dans le catalogue de l'océan et déclarées dans etapes.js.
    histoire, refs   comme en seconde (seconde-physique-chimie.js, en tête). Décision de Jérôme du
             15/12 : les refs visent un public de lycée (Interstellar, Dr Stone, Steins;Gate, Le
             Problème à trois corps…) et la culture scientifique réelle (CNRS, NASA, ESA, CERN…) ;
             l'humour n'est plus la priorité. À recouper avec le catalogue du 5/12 avant d'entrer
             dans une carte.

  Logique pure : des listes, et c'est tout. Rien dans le jeu ne lit encore ce fichier.
*/
export const PREMIERE_MATHS = {
  cle: "premiere-maths",
  nom: "La première, en mathématiques",
  classe: "1re",
  champ: "maths",
  chapitres: [
    {
      titre: "Les suites",
      programme: "Algèbre : suites numériques, modes de génération, suites arithmétiques et géométriques, sens de variation",
      etapes: ["escaliers2", "escaliers3", "escaliers6", "escaliers9", "boule2", "escaliers7"],
      aCreer: [],
      histoire: "1202 : Fibonacci pose le problème des lapins dans le Liber abaci, et la suite 1, 1, 2, 3, 5, 8… entre dans les mathématiques. 1611 : Kepler remarque que le rapport de deux termes voisins s'approche de 1,618, le nombre d'or. Une suite définie par récurrence, et une limite trouvée deux siècles avant qu'on sache la définir.",
      refs: ["Dr. Stone (le compte des jours : Senku tient 3 700 ans par une suite, un chiffre par jour)", "Le Problème à trois corps (l'ère chaotique : ce qu'une suite ne laisse pas prévoir)"],
    },
    {
      titre: "Le second degré",
      programme: "Algèbre : équations, fonctions polynômes du second degré, forme canonique, racines, signe",
      etapes: ["balance8", "p11", "balance9", "boite8"],
      aCreer: [{ cle: "balance13", notion: "signe-du-trinome", titre: "Du signe de a, sauf entre les racines" }],
      histoire: "Vers 820, al-Khwârizmî résout x² + 10x = 39 en complétant un carré : un carré de côté x, deux bandes de 5, et un coin de 25 qu'on ajoute des deux côtés. Réponse : 3. C'est la forme canonique, dessinée, mille ans avant la formule.",
      refs: ["Interstellar (la trajectoire de la sonde : une parabole, et le point le plus bas qu'il faut viser)", "Angry Birds (la trajectoire est un trinôme ; le toucher, c'est trouver la racine)"],
    },
    {
      titre: "La dérivation, point de vue local",
      programme: "Analyse : taux de variation, nombre dérivé, tangente, fonction dérivée",
      etapes: ["pente1", "pente2", "pente3", "pente4"],
      aCreer: [{ cle: "pente13", notion: "derivees-de-reference", titre: "Les pentes qu'on connaît par cœur" }, { cle: "pente12", notion: "derivee-produit-quotient", titre: "Dériver un produit, un quotient" }],
      histoire: "1665-1666, pendant la peste, Newton calcule les « fluxions » dans sa maison de Woolsthorpe ; 1684, Leibniz publie le premier, avec la notation dy/dx qu'on écrit encore. La querelle durera trente ans. Le mot « dérivée » est de Lagrange, en 1797, avec le prime f′.",
      refs: ["Interstellar (le compteur de vitesse de l'Endurance : la pente de la position, à chaque instant)", "La NASA (la trajectoire d'Apollo recalculée toutes les secondes par des dérivées, à la main, par Katherine Johnson)"],
    },
    {
      titre: "La dérivation, point de vue global",
      programme: "Analyse : variations et courbes représentatives, extremums, optimisation",
      etapes: ["boite4", "pente5", "pente6"],
      aCreer: [],
      histoire: "1638 : Fermat, dans une lettre, trouve le maximum d'une expression en la comparant à elle-même « adégalée » un tout petit peu plus loin, puis en divisant par ce petit pas et en le posant nul. C'est la dérivée nulle au sommet, trente ans avant Newton.",
      refs: ["Steins;Gate (la ligne de monde : la courbe de divergence, et le point où elle bascule)", "Les ingénieurs d'Airbus (la plus grande boîte dans la plus petite soute : une optimisation par jour)"],
    },
    {
      titre: "La fonction exponentielle",
      programme: "Analyse : fonction exponentielle, relation fonctionnelle, dérivée, variations, lien avec les suites géométriques",
      etapes: ["boule5", "boule4"],
      aCreer: [{ cle: "boule11", notion: "proprietes-exponentielle", titre: "La somme devient un produit" }],
      histoire: "1683 : Jacob Bernoulli calcule des intérêts composés de plus en plus souvent et trouve que (1 + 1/n)ⁿ ne dépasse jamais un certain nombre, entre 2 et 3. 1748 : Euler le nomme e et calcule 2,71828… à 18 décimales. La seule fonction qui est sa propre pente.",
      refs: ["Dr. Stone (une bactérie qui double : la croissance exponentielle vue au microscope)", "Le CNRS (la datation : la décroissance exponentielle du carbone 14, 5 730 ans de demi-vie)"],
    },
    {
      titre: "Les fonctions trigonométriques",
      programme: "Analyse : cercle trigonométrique, radian, cosinus et sinus d'un réel, fonctions trigonométriques, périodicité",
      etapes: ["roue1", "roue2", "roue3", "roue4", "roue5", "roue6", "ep4", "roue7", "v5"],
      aCreer: [],
      histoire: "1714 : Roger Cotes mesure les angles par la longueur d'arc sur le cercle de rayon 1 : le radian est né, mais le mot n'arrive qu'en 1873, chez James Thomson. Un tour vaut 2π ≈ 6,28 radians ; un radian fait 57,3°, l'angle où l'arc est aussi long que le rayon.",
      refs: ["Interstellar (la rotation de l'Endurance : une période, une phase, et l'arrimage qui doit tomber juste)", "La station spatiale (16 tours par jour : une sinusoïde sur la carte au sol)"],
    },
    {
      titre: "Le calcul vectoriel et le produit scalaire",
      programme: "Géométrie : produit scalaire dans le plan, projeté orthogonal, formule d'Al-Kashi, applications",
      etapes: ["tresor4", "pousser2", "compas12", "tresor8"],
      aCreer: [{ cle: "compas17", notion: "al-kashi", titre: "Pythagore, quand l'angle n'est pas droit" }],
      histoire: "Vers 1427, al-Kashi, à l'observatoire de Samarcande, calcule π avec 16 décimales exactes et écrit la formule qui porte son nom : c² = a² + b² − 2ab cos C. Pythagore en est le cas où cos C = 0. En France seulement on dit « Al-Kashi » ; ailleurs, c'est la loi des cosinus.",
      refs: ["Le Problème à trois corps (trois corps, trois forces : chaque somme est un produit scalaire)", "Le GPS (le projeté orthogonal : la distance d'un point à une route)"],
    },
    {
      titre: "La géométrie repérée",
      programme: "Géométrie : vecteur normal, équation cartésienne d'une droite, équation de cercle",
      etapes: ["tresor12", "tresor9"],
      aCreer: [{ cle: "tresor14", notion: "vecteur-normal", titre: "Le vecteur qui regarde la droite de travers" }],
      histoire: "1637 : la Géométrie de Descartes paraît en appendice du Discours de la méthode. Pour la première fois, un cercle est une équation, x² + y² = r², et un problème de géométrie se résout en calculant. Newton l'a lu à 22 ans, en 1664, « seul et sans maître ».",
      refs: ["Interstellar (l'orbite autour de Gargantua : un cercle, et l'équation qu'on écrit avant d'y entrer)", "Les radars de l'ESA (une sphère de 100 km : l'équation du cercle, en trois dimensions)"],
    },
    {
      titre: "Les probabilités conditionnelles et l'indépendance",
      programme: "Probabilités : probabilité conditionnelle, arbres pondérés, formule des probabilités totales, indépendance",
      etapes: ["des5", "des6", "des7"],
      aCreer: [{ cle: "des13", notion: "probabilites-totales", titre: "Sommer les chemins de l'arbre" }],
      histoire: "1763 : l'essai de Thomas Bayes est publié deux ans après sa mort, par son ami Richard Price. 1990 : la question des trois portes du jeu Monty Hall déchaîne 10 000 lettres à Marilyn vos Savant, dont près d'un millier de docteurs qui ont tort : il faut changer de porte, et gagner 2 fois sur 3.",
      refs: ["Steins;Gate (chaque choix d'Okabe est une branche de l'arbre : la ligne de monde est un chemin pondéré)", "Les tests de dépistage (un test fiable à 99 % se trompe une fois sur deux si la maladie est rare : Bayes au laboratoire)"],
    },
    {
      titre: "Les variables aléatoires réelles",
      programme: "Probabilités : variable aléatoire, loi, espérance, variance, écart-type",
      etapes: ["des10", "des3"],
      aCreer: [{ cle: "des14", notion: "variable-aleatoire", titre: "Un nombre tiré au sort, et sa loi" }],
      histoire: "1654 : le chevalier de Méré demande à Pascal comment partager la mise d'une partie interrompue ; Pascal écrit à Fermat, et l'espérance mathématique naît dans leurs lettres. 1657 : Huygens publie la première règle : la valeur d'un pari est la moyenne des gains, pondérée par leurs chances.",
      refs: ["Le CERN (un événement rare dans 10¹⁵ collisions : une espérance, et un écart-type qui dit si on a vu quelque chose)", "Pokémon (le taux de capture : une variable aléatoire dont les joueurs ont calculé la loi exacte)"],
    },
    {
      titre: "L'algorithmique et la programmation",
      programme: "Algorithmique : listes, fonctions, boucles, simulation d'une variable aléatoire",
      etapes: ["python12"],
      aCreer: [],
      histoire: "1946 : Stanislaw Ulam, convalescent, fait des réussites et se demande quelle est la chance de les gagner. Plutôt que de calculer, il propose de jouer mille parties sur l'ENIAC : la méthode de Monte-Carlo, nommée d'après le casino, sert la même année au projet de la bombe à Los Alamos.",
      refs: ["Dr. Stone (le village qui compte à la main ce que Python simule en une ligne)"],
    },
    {
      titre: "Le vocabulaire ensembliste et la logique",
      programme: "Vocabulaire ensembliste et logique : implication, réciproque, contraposée, quantificateurs, raisonnement par l'absurde",
      etapes: ["m3", "robot12", "robot8", "racine5"],
      aCreer: [],
      histoire: "1847 : George Boole publie l'Analyse mathématique de la logique : le vrai et le faux deviennent 1 et 0, et « et », « ou », « non » deviennent des opérations. 90 ans plus tard, Shannon, en 1937, montre dans son mémoire de master que des relais électriques les calculent. Tout ordinateur sort de là.",
      refs: ["Le Problème à trois corps (l'ordinateur humain de Qin Shi Huang : trois millions de soldats, des portes logiques avec des drapeaux)"],
    },
  ],
  routes: [
    { entre: ["pente3", "chute6"], phrase: "La pente de la position, c'est la vitesse ; la pente de la vitesse, c'est l'accélération : la chute est une dérivée deux fois." },
    { entre: ["boule5", "vite4"], phrase: "La fonction qui est sa propre pente décrit la réaction qui ralentit à mesure qu'elle avance : le temps de demi-réaction est un logarithme." },
    { entre: ["roue7", "v2"], phrase: "Amplitude, période, phase : les trois nombres de la vague sont ceux de la grande roue." },
    { entre: ["tresor8", "pousser8"], phrase: "Le travail d'une force est un produit scalaire : la force fois le déplacement, fois le cosinus de l'angle entre eux." },
    { entre: ["des7", "douzaine8"], phrase: "Un titrage et un test de dépistage posent la même question : qu'est-ce que la mesure me dit, sachant ce que je savais déjà ?" },
  ],
};
