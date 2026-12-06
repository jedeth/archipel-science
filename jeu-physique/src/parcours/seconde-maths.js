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
      etapes: ["racine5", "racine9", "zero8", "zero9", "racine6", "racine7", "geants6", "geants7", "geants8"],
    },
    {
      titre: "L'arithmétique",
      programme: "Nombres et calculs : utiliser les notions de multiple, de diviseur et de nombre premier",
      etapes: ["briques5", "briques6", "briques7", "briques8"],
    },
    {
      titre: "Le calcul littéral, les équations et les inéquations",
      programme: "Nombres et calculs : utiliser le calcul littéral",
      etapes: ["p3", "p4", "p5", "p6", "p7", "p8", "p10", "balance3", "balance5", "balance8"],
    },
    {
      titre: "Les vecteurs",
      programme: "Géométrie : manipuler les vecteurs du plan",
      etapes: ["tresor2", "tresor4", "tresor11", "tresor7"],
    },
    {
      titre: "Les repères et les droites",
      programme: "Géométrie : résoudre des problèmes de géométrie repérée",
      etapes: ["tresor1", "tresor5", "tresor6", "tresor12", "balance6", "balance7"],
    },
    {
      titre: "La géométrie plane",
      programme: "Géométrie : résoudre des problèmes de géométrie plane",
      etapes: ["m1", "m2", "compas10", "compas12", "m5", "roue1"],
    },
    {
      titre: "Les fonctions",
      programme: "Fonctions : représenter, étudier les variations, se constituer un répertoire de fonctions de référence",
      etapes: ["boite1", "boite2", "boite3", "boite4", "boite5", "boite6", "boite7", "boite8", "boite9"],
    },
    {
      titre: "Les statistiques",
      programme: "Statistiques et probabilités : utiliser des proportions et des pourcentages, décrire une série statistique",
      etapes: ["recette5", "recette6", "recette9", "sondage2", "sondage3", "sondage4", "sondage6", "sondage5", "sondage7"],
    },
    {
      titre: "Les probabilités et l'échantillonnage",
      programme: "Statistiques et probabilités : modéliser le hasard, calculer des probabilités, échantillonner",
      etapes: ["des2", "des4", "des11", "des5", "des3", "sondage9", "python12"],
    },
    {
      titre: "L'algorithmique et la programmation",
      programme: "Algorithmique et programmation : variables, instructions conditionnelles, boucles, fonctions, listes",
      etapes: ["python2", "python3", "python4", "python5", "python6", "python7", "robot5"],
    },
    {
      titre: "La logique et le raisonnement",
      programme: "Vocabulaire ensembliste et logique : ensembles, quantificateurs, implication, réciproque, contraposée, absurde, contre-exemple",
      etapes: ["robot11", "robot12", "robot8", "m3"],
    },
  ],
  routes: [
    { entre: ["boite5", "air10"], phrase: "La seringue bouchée : pression fois volume reste constant. La courbe de Boyle-Mariotte est l'hyperbole de 1/x." },
    { entre: ["boite5", "chute4"], phrase: "Un, trois, cinq, sept : la distance de chute suit le carré du temps. La chronophotographie dessine la parabole de x²." },
    { entre: ["balance8", "chute4"], phrase: "Combien dure une chute de 44 m ? On résout un carré : t² = 2 × 44 ÷ 9,8, donc t = 3 s. Et la solution négative ne sert à rien." },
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
