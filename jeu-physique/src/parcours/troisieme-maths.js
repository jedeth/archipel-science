/*
  LE PARCOURS DE LA 3e EN MATHÉMATIQUES
  =====================================
  Le cinquième parcours écrit (14 décembre 2026, la nuit), le troisième du collège, sur le modèle
  de quatrieme-maths.js. Il suit, chapitre par chapitre, la colonne « 3e » des repères annuels de
  progression du cycle 4 (BOEN n° 22 du 29 mai 2019), relue ce jour-là dans le texte officiel. Le
  programme du cycle 4 de 2020 (BO n° 31 du 30 juillet 2020) s'applique en 3e en 2026-2027 ; le
  nouveau programme de mathématiques du cycle 4 (BO n° 10 du 5 mars 2026) n'arrive en 3e qu'à la
  rentrée 2028. Ce jour-là, ce fichier est à relire.

  CE QUE LE PARCOURS PROMET : « notions », les notions de la colonne « 3e » que la carte connaît au
  collège (cycle 3 ou 4), et celles que la 3e reprend de la 4e pour aller plus loin (les puissances,
  Thalès, la trigonométrie). L'essai exige que chacune soit touchée par une étape du parcours.

  SIX ÉTAPES DONT LA NOTION PRINCIPALE EST RANGÉE EN SECONDE. La carte des notions range ces notions
  en seconde, parce que le programme de seconde les reprend et les formalise ; celui de 3e les
  demande déjà. Elles sont dans le parcours, mais pas dans sa promesse :
    - balance8, « x² = a » : les repères de 3e citent les équations du type x² = a ;
    - boite1, image et antécédent : « les notions de variable, de fonction, d'antécédent, d'image
      sont formalisées » en 3e ;
    - tresor6, la pente du toit : la fonction affine et sa droite ;
    - sondage6, l'étendue : « un indicateur de dispersion est introduit : l'étendue » ;
    - python12, simuler le hasard : « les élèves simulent une expérience aléatoire » ;
    - python5, la recette qu'on nomme : « la création d'un bloc-utilisateur ».
  L'essai les nomme une à une : aucune autre étape du lycée n'y entre.

  CE QUE LA CARTE N'AVAIT PAS : l'histogramme à classes de même amplitude n'avait pas d'étape de
  maths (la carte ne le montrait qu'en seconde, avec la variabilité de la mesure, chute12) : le 15
  décembre 2026, la notion histogramme (C4) est née avec son étape, sondage11 « Des classes de même
  largeur ». La notion d'identité, de 4e, a son étape le même jour (balance12). Rien ne manque à la 3e.

  Les routes, l'histoire et les refs suivent les règles des autres parcours. Chaque nombre des
  routes est vérifié dans parcours.test.js.

  Logique pure : des listes, et c'est tout.
*/
export const TROISIEME_MATHS = {
  cle: "troisieme-maths",
  nom: "La 3e, en mathématiques",
  classe: "3e",
  champ: "maths",
  notions: [
    // Nombres et calculs
    "notation-puissance", "exposants-negatifs", "regles-puissances",
    "fractions-egales", "decomposition-facteurs-premiers", "pgcd",
    "double-distributivite", "identites-remarquables", "reconnaitre-identite", "equation-produit-nul",
    // Organisation et gestion de données, fonctions
    "pourcentage", "evolutions-successives",
    "notion-fonction", "courbe-d-une-fonction", "fonction-lineaire", "fonction-affine",
    "moyenne-ou-mediane", "histogramme", "frequences-stabilisation", "compter-les-cas",
    // Grandeurs et mesures
    "sphere", "effet-agrandissement",
    // Espace et géométrie
    "theoreme-thales", "triangles-semblables", "cas-egalite-triangles", "cosinus-sinus-triangle",
    "translation-rotation", "pavages",
    "latitude-longitude", "sections-planes", "vues-d-un-solide",
    // Algorithmique et programmation
    "boucles", "tri", "binaire",
  ],
  chapitres: [
    {
      titre: "Les puissances de toutes les bases",
      programme: "Nombres et calculs : les puissances de base quelconque, les exposants négatifs, simplifier des quotients",
      etapes: ["geants2", "geants5", "geants6"],
      histoire: "En 1484, dans son Triparty en la science des nombres, Nicolas Chuquet, un Parisien installé à Lyon, écrit les puissances avec un petit nombre à côté, comme nous, et il ose l'exposant zéro et les exposants négatifs, plus d'un siècle avant qu'on s'en serve couramment.",
      refs: ["Minecraft (un cube de 16 blocs de côté en contient 16³ = 4 096)", "La légende de l'échiquier (un grain de riz sur la première case, puis le double à chaque case : 2⁶³ sur la dernière)"],
    },
    {
      titre: "Les fractions irréductibles",
      programme: "Nombres et calculs : la fraction irréductible, à l'aide de la décomposition en facteurs premiers et des diviseurs communs",
      etapes: ["briques5", "briques6", "parts2"],
      histoire: "Vers 300 av. J.-C., au livre VII des Éléments, Euclide donne un procédé pour trouver la plus grande mesure commune de deux nombres : retrancher le plus petit du plus grand, et recommencer. On l'appelle toujours l'algorithme d'Euclide.",
      refs: ["Astérix (le banquet final : 12 parts de sanglier sur 16, c'est 3/4 du sanglier)"],
    },
    {
      titre: "Développer et factoriser",
      programme: "Nombres et calculs : la double distributivité, factoriser a² − b², les équations produit nul et les équations du type x² = a",
      etapes: ["p3", "p5", "p6", "p7", "p8", "p10", "balance8"],
      histoire: "Vers 300 av. J.-C., au livre II des Éléments, Euclide démontre (a + b)² = a² + 2ab + b² sans une lettre : il découpe un carré de côté a + b en deux carrés et deux rectangles, et il compare les aires.",
      refs: ["Tetris (ranger quatre pièces dans un carré de côté a + b : a², b², et deux rectangles ab)"],
    },
    {
      titre: "Fonctions linéaires et affines",
      programme: "Organisation et gestion de données, fonctions : variable, image, antécédent, les notations ; passer d'une représentation à l'autre ; les fonctions linéaires et affines",
      etapes: ["boite1", "boite2", "recette8", "tresor6"],
      histoire: "En 1637, dans La Géométrie, René Descartes décrit une courbe par une équation entre deux grandeurs qui varient ensemble : le dessin devient un calcul, et le calcul un dessin.",
      refs: ["Retour vers le futur (88 miles à l'heure : sur la courbe de la vitesse, l'instant où la DeLorean y arrive)"],
    },
    {
      titre: "Pourcentages et évolutions",
      programme: "Organisation et gestion de données : le taux d'évolution et le coefficient multiplicateur, la proportionnalité et les fonctions linéaires",
      etapes: ["recette5", "recette6"],
      histoire: "En 1202, dans son Liber abaci, Léonard de Pise, dit Fibonacci, enseigne aux marchands à calculer des intérêts et des parts de bénéfice : la règle de trois devient l'outil du commerce de toute l'Europe.",
      refs: ["Animal Crossing (le cours des navets qui monte et descend chaque demi-journée)"],
    },
    {
      titre: "L'étendue, l'histogramme et le hasard simulé",
      programme: "Organisation et gestion de données : l'étendue, les indicateurs de position revus, l'histogramme à classes de même amplitude ; la stabilisation des fréquences, simuler une expérience aléatoire, deux épreuves dans un tableau à double entrée",
      etapes: ["sondage4", "sondage6", "sondage11", "des3", "des4", "python12"],
      histoire: "En 1713 paraît l'Ars conjectandi de Jacques Bernoulli, mort huit ans plus tôt : il y démontre que la fréquence d'un événement se rapproche de sa probabilité quand on répète l'expérience assez de fois, la première loi des grands nombres.",
      refs: ["Monopoly (avec deux dés, le 7 sort six fois sur trente-six, le 2 une seule)"],
    },
    {
      titre: "Thalès, la trigonométrie et les triangles semblables",
      programme: "Espace et géométrie : le théorème de Thalès et sa réciproque dans la configuration du papillon, les triangles semblables, cosinus, sinus et tangente dans le triangle rectangle",
      etapes: ["m2", "compas11", "compas13", "roue1"],
      histoire: "Vers 240 av. J.-C., Ératosthène lit qu'à Syène le soleil de midi éclaire le fond d'un puits, quand à Alexandrie l'ombre d'un bâton fait un angle de 7,2°, un cinquantième de tour. Il en tire le tour de la Terre : cinquante fois la distance entre les deux villes.",
      refs: ["Le Seigneur des anneaux (les Hobbits placés plus loin de la caméra : la perspective forcée les rapetisse)"],
    },
    {
      titre: "Rotations et homothéties",
      programme: "Espace et géométrie : transformer une figure par rotation et par homothétie, les frises, pavages et rosaces, l'effet des transformations sur les longueurs, les aires et les volumes",
      etapes: ["compas8", "compas9", "plein9"],
      histoire: "En 1936, le graveur néerlandais M. C. Escher passe des jours à recopier les pavages de l'Alhambra de Grenade. Il en tire ses tessellations d'oiseaux et de poissons, qui ne laissent aucun trou.",
      refs: ["Zelda (la Triforce : trois triangles pareils, et le triangle qu'ils forment est un agrandissement de rapport 2)"],
    },
    {
      titre: "La sphère et l'espace",
      programme: "Grandeurs et mesures : le volume de la boule ; Espace et géométrie : se repérer sur la sphère (latitude, longitude), les sections planes, les vues d'un solide",
      etapes: ["plein8", "tresor3", "maquette5", "maquette6"],
      histoire: "Vers 225 av. J.-C., Archimède démontre qu'une boule a les deux tiers du volume du cylindre qui l'enferme. Il en est si fier qu'il veut la figure sur sa tombe ; en 75 av. J.-C., Cicéron la retrouve en Sicile, sous les ronces.",
      refs: ["Le Tour du monde en quatre-vingts jours (Phileas Fogg gagne un jour en faisant le tour par l'est)"],
    },
    {
      titre: "Programmer en blocs",
      programme: "Algorithmique et programmation : les boucles « répéter jusqu'à », les sous-programmes (un bloc qu'on nomme), trier et coder en binaire",
      etapes: ["python4", "python5", "robot6", "robot7"],
      histoire: "En 1843, Ada Lovelace publie, dans une note de sa traduction sur la machine analytique de Babbage, un programme qui calcule les nombres de Bernoulli, avec une boucle qui se répète : le premier programme publié.",
      refs: ["Pac-Man (les niveaux comptés sur un octet : au 256e, le compteur fait le tour)"],
    },
  ],
  routes: [
    { entre: ["geants6", "tableau1"], phrase: "Un atome mesure environ 10⁻¹⁰ m, son noyau 10⁻¹⁵ m : 10⁻¹⁰ ÷ 10⁻¹⁵ = 10⁵. Le noyau est cent mille fois plus petit que son atome." },
    { entre: ["p10", "chute4"], phrase: "Une balle lancée vers le haut à 10 m/s est à t(10 − 4,9t) mètres du sol. Elle y revient quand ce produit est nul : t = 0, ou t = 10 ÷ 4,9 ≈ 2,04 s." },
    { entre: ["recette8", "circuit6"], phrase: "Dans une résistance de 100 Ω, U = 100 × I : la tension est une fonction linéaire de l'intensité. Sous 6 V, I = 0,06 A." },
    { entre: ["plein8", "ciel6"], phrase: "La Terre, une boule de 6 371 km de rayon : 4/3 × π × 6 371³, environ 1,08 × 10¹² km³." },
  ],
};
