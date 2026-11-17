/*
  LE MODÈLE DU RESSORT
  ====================
  Ce fichier est « le monde » de l'épisode 1 : il dit de combien le ressort s'allonge
  quand on y suspend une masse, et quelles forces agissent sur cette masse (voir plus bas,
  « LES FORCES »). Le joueur ne voit jamais ces formules ; il ne voit que ce que le montage
  lui montre, et il doit retrouver la loi par ses mesures.

  RÈGLE DE CONCEPTION : le monde simulé n'arrondit pas. Le ressort obéit à la vraie
  pesanteur (g = 9,81 N/kg), même quand le joueur choisit de calculer avec g = 10 N/kg.

  Logique pure : ni écran, ni Giac. Vérifié par ressort.test.js.
*/

// L'intensité de la pesanteur utilisée par le monde simulé, en newtons par kilogramme.
export const G_REEL = 9.81;

// Fabrique un ressort. Les valeurs par défaut sont celles de l'épisode 1.
//   raideur       : en newtons par mètre. 20 N/m : 100 g l'allongent d'environ 4,9 cm.
//   positionAVide : la position du bout du ressort sur la règle quand il ne porte rien,
//                   en centimètres. Le zéro de la règle est à la hauteur du support.
export function creerRessort(reglages = {}) {
  return {
    raideur: reglages.raideur ?? 20,
    positionAVide: reglages.positionAVide ?? 12
  };
}

// De combien le ressort s'allonge-t-il sous une masse donnée ?
//   masseEnGrammes : la masse totale suspendue, en grammes.
// Rend l'allongement en centimètres, SANS l'arrondir.
export function allongement(ressort, masseEnGrammes) {
  const masseEnKg = masseEnGrammes / 1000;
  // Le poids de la masse, en newtons : c'est lui qui tire sur le ressort.
  const poids = masseEnKg * G_REEL;
  // À l'équilibre, la force du ressort compense le poids : k × x = poids, donc x = poids / k.
  const allongementEnMetres = poids / ressort.raideur;
  return allongementEnMetres * 100;
}

// Où se trouve le bout du ressort sur la règle, en centimètres, sans arrondi ?
export function positionDuBout(ressort, masseEnGrammes) {
  return ressort.positionAVide + allongement(ressort, masseEnGrammes);
}

// Ce qu'on lit sur la règle : la graduation la plus proche, au millimètre.
// La règle est graduée en millimètres, donc on arrondit à un dixième de centimètre.
// (Les incertitudes de mesure seront traitées plus tard : ici, la lecture est sans hasard.)
export function lireRegle(positionEnCm) {
  return Math.round(positionEnCm * 10) / 10;
}

/*
  LES FORCES (scène 2, « les flèches »)
  =====================================
  Deux forces agissent sur les masses suspendues : leur poids et la force du ressort.
  Toutes deux sont verticales. On les décrit donc par UN SEUL nombre chacune, en newtons,
  dont le signe donne le sens.

  CONVENTION DE SIGNE : on prend le même sens que la règle, qui se lit de haut en bas.
    - un nombre POSITIF est une force dirigée vers le BAS ;
    - un nombre NÉGATIF est une force dirigée vers le HAUT.

  Avec cette convention, on trouvera :
    - le poids toujours positif (il tire vers le bas) ;
    - la force du ressort négative tant que le ressort est étiré (il tire vers le haut) ;
    - leur somme nulle à la position de repos, et de signe opposé à l'écart :
      si les masses sont plus BAS que la position de repos, la somme pointe vers le HAUT.
*/

// Le poids d'une masse, en newtons. Toujours positif : il tire vers le bas.
//   masseEnGrammes : la masse, en grammes.
export function poids(masseEnGrammes) {
  const masseEnKg = masseEnGrammes / 1000;
  return masseEnKg * G_REEL;
}

// La force que le ressort exerce sur ce qui est accroché à son bout, en newtons.
//   positionEnCm : la position du bout du ressort sur la règle, en centimètres.
// Elle ne dépend que de l'allongement du ressort : peu importe que ce soit une masse
// ou un doigt qui l'étire.
// Le signe « moins » dit que le ressort tire à l'opposé de son allongement :
// étiré vers le bas (allongement positif), il tire vers le haut (force négative).
// Remarque : au-dessus de la position à vide, cette formule donnerait une force vers le bas
// (un ressort comprimé qui repousse). La scène 2 ne va pas dans cette zone.
export function forceDuRessort(ressort, positionEnCm) {
  // L'allongement, converti de centimètres en mètres parce que la raideur est en newtons par MÈTRE.
  const allongementEnMetres = (positionEnCm - ressort.positionAVide) / 100;
  return -ressort.raideur * allongementEnMetres;
}

// La somme des deux forces, en newtons : le poids, plus la force du ressort.
// C'est elle qui décide de ce que feront les masses si on les lâche :
//   - nulle : elles restent immobiles (c'est la position de repos) ;
//   - positive : elles partent vers le bas ;
//   - négative : elles partent vers le haut.
export function sommeDesForces(ressort, masseEnGrammes, positionEnCm) {
  return poids(masseEnGrammes) + forceDuRessort(ressort, positionEnCm);
}

// Quelle masse faudrait-il suspendre pour que le ressort, immobile, soit étiré jusqu'à
// cette position ? Rend une masse en grammes, SANS l'arrondir.
// C'est le calcul de la fonction "allongement", fait dans l'autre sens. Il sert à placer
// le curseur sur le graphique de la scène 1 : « le ressort tire comme s'il portait 300 g ».
export function masseEquivalente(ressort, positionEnCm) {
  // Un ressort immobile tire vers le haut exactement autant que le poids tire vers le bas.
  // La force du ressort est négative (vers le haut) : on change son signe pour avoir un poids.
  const poidsCompense = -forceDuRessort(ressort, positionEnCm);
  // poids = masse × g, donc masse = poids / g. On repasse des kilogrammes aux grammes.
  return (poidsCompense / G_REEL) * 1000;
}

/*
  LA SURCHARGE (scène 4, « le défi »)
  ===================================
  Un vrai ressort n'obéit à la loi « allongement proportionnel à la charge » que jusqu'à
  une certaine charge. Au-delà, son métal se déforme pour de bon : il s'allonge PLUS que
  la loi ne le prévoit, et il ne retrouve plus sa longueur à vide quand on le décharge.
  Cette charge s'appelle la limite d'élasticité.

  Le monde simulé imite ce comportement de façon simple : jusqu'à la limite, rien ne
  change ; au-delà, on ajoute un supplément d'allongement qui grandit très vite.
*/

// La limite d'élasticité du ressort de l'épisode, en grammes.
// Elle est placée juste au-dessus des 400 g de la scène 1 : toutes les mesures du
// joueur restent donc dans le domaine où la loi est vraie.
export const LIMITE_ELASTIQUE = 420;

// Le réglage du supplément d'allongement, en centimètres par gramme au carré.
const SUPPLEMENT = 0.00025;

// De combien le ressort s'allonge-t-il, en tenant compte de la surcharge ?
// Rend l'allongement en centimètres, sans l'arrondir.
export function allongementEnSurcharge(ressort, masseEnGrammes) {
  const prevu = allongement(ressort, masseEnGrammes);
  if (masseEnGrammes <= LIMITE_ELASTIQUE) {
    return prevu;
  }
  // Le dépassement : de combien de grammes la charge excède la limite.
  const depassement = masseEnGrammes - LIMITE_ELASTIQUE;
  // Le supplément grandit comme le carré du dépassement : deux fois plus de
  // dépassement, quatre fois plus de supplément.
  return prevu + SUPPLEMENT * depassement * depassement;
}
