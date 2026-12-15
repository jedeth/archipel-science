/*
  LE PARCOURS DE LA SECONDE EN MATHÉMATIQUES
  ==========================================
  Le premier parcours écrit (11 décembre 2026). Un parcours est la troisième couche de la
  décision du 4 décembre 2026 (NOTIONS.md, § 1) : un ordre de lecture des étapes, à travers les
  îles, pour une classe et un champ. Celui-ci suit le programme officiel de seconde générale et
  technologique (2019), chapitre par chapitre : « programme » cite l'intitulé du programme,
  « etapes » donne les étapes dans l'ordre où on les joue.

  TROIS RÈGLES
    - une étape du collège y figure quand le programme la reprend (le niveau d'une étape n'est
      jamais une barrière : « Le nombre qui ne finit pas » est une étape du collège, et c'est la
      démonstration par l'absurde que la seconde demande) ;
    - une étape n'est citée qu'une fois ; l'ordre d'un parcours est le sien, pas celui des
      numéros sur l'île (sur « La carte au trésor », la 11 se joue avant la 7) ;
    - toute notion de mathématiques que la carte des notions place en seconde est touchée par une
      étape du parcours : c'est ce que vérifie parcours.test.js. Ajouter une notion de seconde
      sans l'accrocher ici fait échouer l'essai.

  LES ROUTES sont les liens à allumer entre deux îles quand les deux étapes se joueront : une
  étape du parcours, et une étape d'une autre île, souvent de physique. Elles rejoindront LIENS
  (carte/monde.js) le jour où les deux étapes seront codées, avec la même phrase. Chaque nombre
  cité est vérifié dans parcours.test.js.

  DEPUIS LE 12 DÉCEMBRE, chaque chapitre porte sa conception en détail : « histoire » (une anecdote
  d'histoire des sciences datée, avec le calcul ou l'idée qu'elle porte ; ce qui n'est pas recoupé
  est marqué « à vérifier ») et « refs » (les univers de culture populaire en réserve pour ses
  cartes, pris dans le catalogue du 5 décembre, hors des univers écartés par Jérôme et de ceux
  déjà pris sur l'archipel). Le détail de la règle est en tête de seconde-physique-chimie.js.

  Logique pure : des listes, et c'est tout. Rien dans le jeu ne lit encore ce fichier.
*/
export const SECONDE_MATHS = {
  cle: "seconde-maths",
  nom: "La seconde, en mathématiques",
  classe: "2de",
  champ: "maths",
  chapitres: [
    {
      titre: "Les nombres réels",
      programme: "Nombres et calculs : manipuler les nombres réels",
      etapes: ["racine5", "racine9", "zero8", "zero9", "racine6", "racine7", "geants6", "geants7", "geants10", "geants8"],
      histoire: "Vers 500 av. J.-C., l'école de Pythagore découvre que la diagonale du carré de côté 1 n'est pas une fraction : √2 est irrationnel, et la preuve par l'absurde tient en dix lignes. 1872 : Dedekind définit les réels par des coupures, et la droite n'a plus de trou.",
      refs: ["Toy Story (« vers l'infini et au-delà » : la droite des réels n'a pas de bord)", "Les Simpson (3987¹² + 4365¹² = 4472¹² au tableau : faux de très peu, un piège à calculatrice)"],
    },
    {
      titre: "L'arithmétique",
      programme: "Nombres et calculs : utiliser les notions de multiple, de diviseur et de nombre premier",
      etapes: ["briques5", "briques6", "briques7", "briques8"],
      histoire: "Vers 300 av. J.-C., Euclide démontre qu'il y a une infinité de nombres premiers : multiplie tous ceux qu'on connaît, ajoute 1, et le résultat n'est divisible par aucun d'eux. 2024 : le plus grand premier connu a 41 millions de chiffres (à vérifier).",
      refs: ["Des chiffres et des lettres (le compte est bon : 25, 50, 75, 100 et quatre opérations)", "Les Schtroumpfs (hauts de trois pommes : une unité qui divise tout)"],
    },
    {
      titre: "Le calcul littéral, les équations et les inéquations",
      programme: "Nombres et calculs : utiliser le calcul littéral",
      etapes: ["p3", "p4", "p5", "p6", "p7", "p8", "p10", "balance3", "balance10", "balance5", "balance11", "balance8"],
      histoire: "1591 : François Viète écrit pour la première fois des lettres à la place des nombres, les voyelles pour les inconnues. 1637 : Descartes choisit x, y, z pour les inconnues, a, b, c pour ce qu'on connaît, et on fait encore comme lui.",
      refs: ["Les Schtroumpfs (« schtroumpfer » remplace n'importe quel verbe, comme x n'importe quel nombre)", "Indiana Jones (le sac de sable contre l'idole : une balance à tromper)"],
    },
    {
      titre: "Les vecteurs",
      programme: "Géométrie : manipuler les vecteurs du plan",
      etapes: ["tresor2", "tresor4", "tresor11", "tresor7", "tresor13"],
      histoire: "1843 : William Hamilton, en promenade à Dublin, grave sur le pont de Broom la formule de ses quaternions. Les vecteurs d'aujourd'hui, avec leurs coordonnées, sortent de là dans les années 1880, chez Gibbs et Heaviside, parce que les physiciens voulaient plus simple.",
      refs: ["Le Monde de Nemo (le courant est-australien : une direction, un sens, une vitesse)", "Pac-Man (le fantôme rose vise quatre cases devant Pac-Man : un vecteur ajouté à une position)"],
    },
    {
      titre: "Les repères et les droites",
      programme: "Géométrie : résoudre des problèmes de géométrie repérée",
      etapes: ["tresor1", "tresor5", "tresor6", "tresor12", "balance6", "balance7"],
      histoire: "1637 : Descartes, dans la Géométrie, repère un point par deux nombres, et une droite devient une équation. La légende dit qu'il a eu l'idée en regardant une mouche au plafond, depuis son lit : jolie, et sans source (à vérifier, carte « vrai ou légende ? »).",
      refs: ["Minecraft (l'écran F3 : le milieu de deux bases est la moyenne des coordonnées)", "Stonks (le graphique qui monte, et sa pente qui ne veut rien dire)"],
    },
    {
      titre: "La géométrie plane",
      programme: "Géométrie : résoudre des problèmes de géométrie plane",
      etapes: ["m1", "m2", "compas10", "compas12", "m5", "roue1"],
      histoire: "Vers 600 av. J.-C., Thalès mesure la pyramide à son ombre. Vers 300 av. J.-C., Euclide démontre que l'angle inscrit dans un demi-cercle est droit (Éléments, III, 31). Le projeté orthogonal est l'ombre au pied du mur quand le soleil est au zénith : la même idée, 2 600 ans après.",
      refs: ["Zelda (la Triforce : trois copies au rapport ½, à l'infini)", "Star Fox (« do a barrel roll » : 360°, et l'on revient où l'on était)"],
    },
    {
      titre: "Les fonctions",
      programme: "Fonctions : représenter, étudier les variations, se constituer un répertoire de fonctions de référence",
      etapes: ["boite1", "boite2", "boite3", "boite4", "boite5", "boite6", "boite7", "boite8", "boite9"],
      histoire: "1748 : Euler définit une fonction comme une expression en x. 1747 à 1750 : d'Alembert et lui se disputent sur la corde vibrante, dont la forme n'a pas de formule : la physique oblige les mathématiques à élargir le mot. 1837 : Dirichlet dit « une valeur pour chaque entrée », et c'est la machine à nombres.",
      refs: ["Animal Crossing (le cours des navets : un prix qui change deux fois par jour, à relever et à tracer)", "Super Mario (chaque saut, deux morceaux de parabole : la fonction carré, tête en bas)"],
    },
    {
      titre: "Les statistiques",
      programme: "Statistiques et probabilités : utiliser des proportions et des pourcentages, décrire une série statistique",
      etapes: ["recette5", "recette6", "recette9", "sondage2", "sondage10", "sondage3", "sondage4", "sondage6", "sondage5", "sondage7"],
      histoire: "1854 : John Snow pose sur un plan de Londres chaque cas de choléra et trouve la pompe de Broad Street au milieu des points. 1835 : Quetelet invente « l'homme moyen », et la moyenne devient un portrait. Le graphique peut prouver, et il peut mentir.",
      refs: ["Mbappé et Wembanyama (une vitesse de pointe, une taille : moyenne et étendue d'une équipe)", "Squeezie, le GP Explorer (des temps au tour à ranger, une médiane à trouver)"],
    },
    {
      titre: "Les probabilités et l'échantillonnage",
      programme: "Statistiques et probabilités : modéliser le hasard, calculer des probabilités, échantillonner",
      etapes: ["des2", "des4", "des11", "des5", "des3", "sondage9", "python12"],
      histoire: "1654 : Pascal et Fermat s'écrivent pour partager la mise d'une partie interrompue, et les probabilités naissent dans des lettres. 1713 : Jacques Bernoulli, dans l'Ars conjectandi, démontre que les fréquences se stabilisent : la loi des grands nombres.",
      refs: ["Catan (le 7 sort le plus souvent, 6 chances sur 36 : le jeu est construit dessus)", "Brawl Stars (1 % de chance par caisse : cent tirages en moyenne, parfois trois cents)", "Star Wars (3 720 contre 1 : « ne me dites jamais les probabilités »)"],
    },
    {
      titre: "L'algorithmique et la programmation",
      programme: "Algorithmique et programmation : variables, instructions conditionnelles, boucles, fonctions, listes",
      etapes: ["python2", "python3", "python4", "python5", "python6", "python7", "robot5"],
      histoire: "1843 : Ada Lovelace publie le premier programme, pour une machine de Babbage qui n'a jamais été construite ; il calcule les nombres de Bernoulli. 1991 : Guido van Rossum publie Python, nommé d'après les Monty Python, pas le serpent.",
      refs: ["Seul sur Mars (Watney parle au rover en hexadécimal, seize symboles sur un cercle)", "Human Resource Machine (une boucle, une variable, un « si » : la mer des machines commence là)"],
    },
    {
      titre: "La logique et le raisonnement",
      programme: "Vocabulaire ensembliste et logique : ensembles, quantificateurs, implication, réciproque, contraposée, absurde, contre-exemple",
      etapes: ["robot11", "robot12", "robot8", "m3", "robot13"],
      histoire: "1847 : George Boole écrit la logique avec des 0 et des 1, et des opérations ET, OU, NON ; un siècle plus tard, elle est gravée dans les circuits. 1874 : Cantor montre qu'il y a plus de réels que d'entiers, et que « pour tout » et « il existe » ne pèsent pas le même poids.",
      refs: ["Chuck Norris facts (« a compté jusqu'à l'infini, deux fois » : un contre-exemple suffit)", "Vice-Versa (la salle de la pensée abstraite : les personnages perdent une dimension)"],
    },
  ],
  routes: [
    { entre: ["boite5", "air10"], phrase: "La seringue bouchée : pression fois volume reste constant. La courbe de Boyle-Mariotte est l'hyperbole de 1/x." },
    { entre: ["boite5", "chute4"], phrase: "Un, trois, cinq, sept : la distance de chute suit le carré du temps. La chronophotographie dessine la parabole de x²." },
    { entre: ["balance8", "chute4"], phrase: "Combien dure une chute de 44 m ? On résout un carré : t² = 2 × 44 ÷ 9,8, donc t ≈ 3 s. Et la solution négative ne sert à rien." },
    { entre: ["tresor4", "pousser2"], phrase: "Deux poussées s'ajoutent comme deux déplacements, bout à bout : la flèche somme est la même en physique et sur la carte au trésor." },
    { entre: ["tresor6", "circuit6"], phrase: "U = R × I : la caractéristique d'une résistance est une droite qui passe par l'origine, et sa pente est la résistance." },
    { entre: ["boite3", "ep1"], phrase: "Le message codé du ressort : force et allongement font une droite. Lire la courbe, c'est lire le ressort sans le toucher." },
    { entre: ["boite9", "pente1"], phrase: "Le compteur de vitesse : la distance en fonction du temps est une courbe qui raconte le trajet. Sa pente dira la vitesse, l'année d'après." },
    { entre: ["boite4", "chaud6"], phrase: "Le sable et la mer : la température du sable monte le matin et redescend le soir. Son tableau de variations se lit sur le thermomètre." },
    { entre: ["sondage9", "coeur2"], phrase: "Mille dés qui tombent, la moitié qui part à chaque tour : d'un lancer à l'autre le compte fluctue, comme les noyaux qui se désintègrent." },
    { entre: ["python12", "des3"], phrase: "Mille lancers à la main, c'est long. Le programme en fait un million, et les fréquences se stabilisent sous tes yeux." },
    { entre: ["racine9", "parts2"], phrase: "Deux pizzas, la même faim : 1/2 et 2/4 sont le même rationnel, et 0,5 est son écriture décimale. Un tiers, lui, n'en a pas." },
    { entre: ["robot12", "m3"], phrase: "Un million d'essais ne font pas une preuve : « pour tout » demande une démonstration, « il existe » se contente d'un exemple." },
    { entre: ["zero9", "sondage6"], phrase: "Serrés ou éparpillés : pour dire de combien une valeur s'écarte de la moyenne, on oublie le signe. La valeur absolue est faite pour ça." },
  ],
};
