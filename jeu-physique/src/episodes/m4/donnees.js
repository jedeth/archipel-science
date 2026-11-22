/*
  ÉPISODE M4 — LA DÉCLARATION DU CONCEPTEUR
  =========================================
  Ligne de la mesure, quatrième épisode : « Le cône coupé ». Le scénario est dans
  LIGNE-MESURE.md, section 6. Ce fichier réunit tout ce que le concepteur a choisi : les
  nombres, les questions, les phrases « ce qu'on admet », et l'origine de chaque valeur.
  Changer un réglage de l'épisode, c'est changer une ligne ici.

  L'épisode a deux mondes (voir src/lib/coniques.js) :
    - la lampe de poche et le mur : la tache de lumière est un cône coupé par un plan ;
    - la courbe tracée à la ficelle, avec une punaise et une droite.
  Qu'il s'agisse de la même courbe est ADMIS dans l'épisode, et c'est dit au joueur.

  LES MOTS. Les noms des notions (parabole, ellipse, hyperbole, foyer, directrice, sommet)
  n'apparaissent qu'à la trouvaille. Avant, on dit : « la tache », « la courbe », « la
  punaise », « la droite du bas », « le creux de la courbe ». Seule l'accroche cite les
  trois noms, parce que la question de l'épisode porte sur eux.

  LES ORIGINES DES VALEURS :
    - LUES    : l'inclinaison de la lampe, sa distance au mur, les points relevés sur le
                quadrillage, les deux distances mesurées sur le dessin, la place de l'ampoule ;
    - ADMISES : l'ouverture du faisceau, la place de la punaise, les mesures du réflecteur
                et de l'antenne (données par l'énoncé) ;
    - CALCULÉES : la hauteur où finit la tache, le carré de x, la place de la punaise dans
                le réflecteur (par Giac, avec ses unités).
*/
import { creerValeurLue, creerValeurAdmise, creerValeurCalculee } from "../../lib/valeurs.js";
import { hautDeLaTache, enRadians } from "../../lib/coniques.js";

// ---- Étape 1 : l'accroche ------------------------------------------------------------------
// Un premier avis, qui n'est pas jugé : la réponse viendra avec la carte souvenir.
export const REPONSES_DE_L_ACCROCHE = [
  { id: "histoire", texte: "Parce que la courbe raconte quelque chose" },
  { id: "hasard", texte: "Par hasard : deux mots qui se ressemblent" },
  { id: "meme", texte: "Parce que c'est le même mot" }
];

export const ADMIS_DE_L_ACCROCHE = [
  "Les dates d'Apollonius ne sont connues qu'à peu près : il naît vers 240 avant notre ère et meurt vers 190.",
  "On sait très peu de chose de sa vie : presque tout vient des préfaces de ses propres livres."
];

// ---- Étape 2 : le dispositif (la lampe et le mur) ------------------------------------------
// Le faisceau s'ouvre de 25° de chaque côté de son axe. Avec ce choix, la tache cesse de se
// refermer quand la lampe est penchée de 90 − 25 = 65° exactement.
export const DEMI_OUVERTURE = 25;                              // en degrés
export const INCLINAISON_LIMITE = 90 - DEMI_OUVERTURE;         // 65°
// Jusqu'où la lampe peut se pencher.
export const INCLINAISON_MAX = 80;
// Les distances possibles entre la lampe et le mur, en mètres, et celle du départ.
export const DISTANCES = [0.6, 0.8, 1, 1.2];
export const DISTANCE_DE_DEPART = 1;

export const ADMIS_DU_DISPOSITIF = [
  "Ici, le faisceau est un cône parfait, au bord net. Le faisceau d'une vraie lampe a un bord flou, et souvent des anneaux.",
  "Toute la lumière part d'un seul point. Une vraie lampe a une ampoule et un miroir : son faisceau ne part pas d'un point.",
  "Le faisceau s'ouvre de 25° de chaque côté de son axe : c'est un choix du concepteur du jeu."
];

// ---- Étape 3 : l'échauffement --------------------------------------------------------------
// Trois questions, au format du composant partagé src/composants/Echauffement.svelte :
//   { situation, demande, bonne, reponses: [{ id, texte, commentaire }] }.
export const QUESTIONS_D_ECHAUFFEMENT = [
  {
    situation: "Une machine transforme les nombres : 1 devient 1, 2 devient 4, 3 devient 9.",
    demande: "Que devient 4 ?",
    bonne: "16",
    reponses: [
      { id: "12", texte: "12", commentaire: "12, c'est 4 × 3. Mais 3 devient 9, c'est-à-dire 3 × 3, et 2 devient 4, c'est-à-dire 2 × 2 : chaque nombre est multiplié par lui-même." },
      { id: "14", texte: "14", commentaire: "14, c'est 9 + 5 : le même écart qu'entre 4 et 9. Mais l'écart grandit à chaque fois : 3, puis 5, puis 7." },
      { id: "16", texte: "16", commentaire: "Oui : chaque nombre est multiplié par lui-même. 4 × 4 = 16. On dit qu'il est « mis au carré »." }
    ]
  },
  {
    situation: "Un nombre est mis au carré : 3 donne 9. On double le nombre de départ : 6.",
    demande: "Par combien son carré est-il multiplié ?",
    bonne: "4",
    reponses: [
      { id: "2", texte: "Par 2", commentaire: "Essaie : 3 × 3 = 9 et 6 × 6 = 36. 36 n'est pas le double de 9." },
      { id: "4", texte: "Par 4", commentaire: "Oui : 6 × 6 = 36, et 36 = 4 × 9. Doubler un nombre multiplie son carré par 2 × 2." },
      { id: "8", texte: "Par 8", commentaire: "Essaie : 3 × 3 = 9 et 6 × 6 = 36. 36, c'est 4 fois 9, pas 8 fois." }
    ]
  },
  {
    situation: "Un bâton de 1 m a une ombre de 1,50 m. Au même instant, un poteau a une ombre de 6 m.",
    demande: "Quelle est la hauteur du poteau ?",
    bonne: "4",
    reponses: [
      { id: "4", texte: "4 m", commentaire: "Oui : l'ombre du poteau est 4 fois celle du bâton, le poteau est 4 fois plus haut. La lumière dessine sur le sol une figure qu'on peut mesurer. Ici, elle va en dessiner une autre, sur un mur." },
      { id: "5,5", texte: "5,50 m", commentaire: "5,50, c'est 6 − 0,50 : l'ombre du bâton le dépasse de 0,50 m. Mais l'ombre du poteau est 4 fois celle du bâton : l'écart aussi est 4 fois plus grand." },
      { id: "9", texte: "9 m", commentaire: "9, c'est 6 × 1,5 : l'ombre d'un poteau de 6 m. Ici, 6 m est déjà l'ombre : le poteau est plus court qu'elle." }
    ]
  }
];

// ---- Étape 4 : le pari ---------------------------------------------------------------------
export const REPONSES_DU_PARI = [
  { id: "une", texte: "Une seule : des ovales, plus ou moins longs" },
  { id: "deux", texte: "Deux : des courbes fermées, et des courbes ouvertes" },
  { id: "trois", texte: "Trois : fermées, ouvertes, et une sorte entre les deux" }
];

// La phrase qui rappelle le pari une fois la lampe penchée, sans le juger.
export const RAPPEL_DU_PARI = {
  une: "Ton pari : une seule sorte. Il y a bien des ovales, mais ils ne sont pas seuls.",
  deux: "Ton pari : deux sortes. Fermées et ouvertes, oui ; et entre les deux, une courbe à part, pour une seule inclinaison.",
  trois: "Ton pari : trois sortes, avec une sorte entre les deux. C'est ce que montre la lampe."
};

// ---- Étape 5a : pencher la lampe -----------------------------------------------------------
export const QUESTION_DE_LA_LIMITE = {
  demande: "À partir de quelle inclinaison la tache ne se referme-t-elle plus ?",
  bonne: "65",
  reponses: [
    { id: "60", texte: "60°", commentaire: "À 60°, le haut de la tache est à 11,43 m du sol : très loin, mais la tache se referme encore." },
    { id: "65", texte: "65°", commentaire: "Oui. À 64°, le haut de la tache est encore à 57,29 m. À 65°, le bord du haut du faisceau est parallèle au mur : il ne le touche plus." },
    { id: "70", texte: "70°", commentaire: "À 70°, la tache est ouverte, mais elle l'était déjà avant. Reviens en arrière, degré par degré." }
  ]
};

export const ADMIS_DE_LA_LAMPE = [
  "La hauteur où finit la tache est calculée par l'application : c'est l'endroit où le bord du haut du faisceau rencontre le mur.",
  "Sur ton écran, le mur s'arrête à 3,60 m. Dans le calcul, il monte sans fin.",
  "65°, c'est 90° moins l'ouverture du faisceau (25°). Avec une autre lampe, ce serait un autre angle."
];

// ---- Étape 5b : la courbe à la ficelle -----------------------------------------------------
// Les longueurs sont en carreaux. Le creux de la courbe est en (0, 0).
// La punaise est à 1 carreau au-dessus du creux ; la droite du bas, 1 carreau en dessous.
export const PUNAISE = 1;
// La règle glisse de −6 à +6 carreaux.
export const DEMI_LARGEUR = 6;
// Le haut de la règle : elle va de la droite du bas (hauteur −1) à la hauteur 9,5.
export const HAUT_DE_LA_REGLE = 9.5;
// De combien la règle avance quand on touche un bouton, en carreaux.
export const PAS_DE_LA_REGLE = 0.5;
// La courbe est tenue pour tracée quand la règle a atteint les deux bords, à ce peu près.
export const BORD_ATTEINT = 5.9;

export const ADMIS_DE_LA_FICELLE = [
  "La ficelle ne s'allonge pas, et le crayon la tient toujours tendue contre la règle.",
  "La règle reste perpendiculaire à la droite du bas.",
  "On admet que cette courbe est la même que la tache de la lampe penchée à 65°. Cela se démontre, mais pas dans cet épisode."
];

// ---- Étape 5c : redresser la courbe --------------------------------------------------------
// Les endroits où l'on relève un point de la courbe (la distance à l'axe, en carreaux).
export const ABSCISSES_RELEVEES = [2, 4, 6];

export const QUESTION_DE_L_ALIGNEMENT = {
  demande: "Avec x × x en bas, les trois points sont alignés avec zéro. Qu'est-ce que cela dit ?",
  bonne: "carre",
  reponses: [
    { id: "simple", texte: "La hauteur y est proportionnelle à x", commentaire: "Regarde le premier graphique : avec x en bas, les points ne sont pas alignés. Quand x double (de 2 à 4), y est multiplié par 4." },
    { id: "carre", texte: "La hauteur y est proportionnelle au carré de x", commentaire: "Oui. Des points alignés avec zéro, c'est une proportion : y vaut toujours le quart de x × x." },
    { id: "rien", texte: "La hauteur y ne dépend pas de x", commentaire: "Si y ne dépendait pas de x, les trois points seraient à la même hauteur." }
  ]
};

// ---- Étape 6 : les deux distances ----------------------------------------------------------
// À moins de cette distance de la courbe (en carreaux), le point s'y pose.
export const PRISE_DE_LA_COURBE = 0.28;
// Combien d'endroits de la courbe le joueur doit essayer, et l'écart exigé entre eux.
export const ENDROITS_A_ESSAYER = 3;
export const ECART_ENTRE_ENDROITS = 1.2;

export const QUESTION_DES_DEUX_DISTANCES = {
  demande: "Où sont tous les points aussi loin de la punaise que de la droite ?",
  bonne: "courbe",
  reponses: [
    { id: "dedans", texte: "Dans le creux de la courbe, au-dessus d'elle", commentaire: "Au-dessus de la courbe, tu l'as vu : la punaise est plus près que la droite." },
    { id: "courbe", texte: "Sur la courbe, et nulle part ailleurs", commentaire: "Oui. Au-dessus, la punaise est plus près ; en dessous, c'est la droite. Sur la courbe seulement, les deux longueurs sont égales." },
    { id: "milieu", texte: "À mi-hauteur entre la punaise et la droite", commentaire: "À mi-hauteur, il n'y a qu'un point qui convient : le creux de la courbe. Les autres sont trop loin de la punaise." }
  ]
};

export const ADMIS_DES_DEUX_DISTANCES = [
  "Les deux longueurs sont mesurées par l'application sur le dessin, au centième de carreau.",
  "Tout près de la courbe, le point s'y pose : un doigt n'est pas une pointe de compas."
];

// ---- Étape 7 : la formule ------------------------------------------------------------------
// Trois écritures proposées. « giac » est le second membre, écrit pour Giac.
export const FORMULES_PROPOSEES = [
  { id: "sans-quatre", latex: "y = \\dfrac{x^{2}}{f}", giac: "x^2/f", nom: "Formule sans le 4" },
  { id: "juste", latex: "y = \\dfrac{x^{2}}{4f}", giac: "x^2/(4*f)", nom: "Formule avec 4 f" },
  { id: "sans-carre", latex: "y = \\dfrac{x}{4f}", giac: "x/(4*f)", nom: "Formule sans le carré" }
];
export const BONNE_FORMULE = "juste";

// Ce qu'on demande à Giac pour TOUS les points à la fois : le carré de la distance à la
// punaise, moins le carré de la distance à la droite, quand y vaut x² ÷ (4f).
export const PREUVE_DE_GIAC = "simplify((x^2+(x^2/(4*f)-f)^2)-(x^2/(4*f)+f)^2)";

// L'égalité de départ des gestes, puis les deux gestes qui isolent x (composant
// GestesGuides, src/episodes/ep5b). Un geste « bon » porte les paires d'écritures que Giac
// doit trouver égales avant de l'appliquer.
export const DEPART_DES_GESTES = "y = \\dfrac{x^{2}}{4f}";
export const GESTES_POUR_ISOLER_X = [
  {
    latex: "4fy = x^{2}",
    question: "x² est divisé par 4f. Quel geste le libère ?",
    gestes: [
      { texte: "Diviser les deux membres par 4f", consequence: "x² serait divisé deux fois par 4f : il s'enfoncerait au lieu de sortir." },
      { texte: "Multiplier les deux membres par 4f", bon: true,
        verifications: [["(4*f*y)-(x^2)", "4*f*((y)-(x^2/(4*f)))"]],
        explication: "Permis : f n'est pas nul, la punaise n'est pas sur la droite. 4f quitte le bas à droite et arrive à gauche." },
      { texte: "Retrancher 4f aux deux membres", consequence: "4f ne s'ajoute pas à x² : il le divise. Le retrancher ne le fait pas partir." }
    ]
  },
  {
    latex: "x = \\sqrt{4fy}",
    question: "x est au carré. Quel geste le ramène à x, pour le côté droit de la courbe ?",
    gestes: [
      { texte: "Diviser les deux membres par 2", consequence: "La moitié de x² n'est pas x : la moitié de 9 est 4,5, pas 3." },
      { texte: "Mettre les deux membres au carré", consequence: "x serait multiplié quatre fois par lui-même : on s'éloigne." },
      { texte: "Prendre la racine carrée des deux membres", bon: true,
        verifications: [["(sqrt(4*f*y))^2", "4*f*y"]],
        explication: "Du côté droit de la courbe, x est positif : sa racine carrée le redonne. Du côté gauche, il faudrait un signe moins." }
    ]
  }
];

export const ADMIS_DE_LA_FORMULE = [
  "f est la distance du creux de la courbe à la punaise ; x et y se comptent depuis le creux.",
  "Giac compare les carrés des deux distances. Deux longueurs qui ont le même carré sont égales, parce qu'une longueur n'est jamais négative.",
  "La formule décrit la courbe à la ficelle. Qu'elle décrive aussi la tache de la lampe reste admis."
];

// ---- Étape 8 : le défi ---------------------------------------------------------------------
// Un réflecteur de phare, vu en coupe. Les longueurs sont en centimètres.
export const REFLECTEUR = { largeur: 20, profondeur: 5 };
// Une antenne, pour finir.
export const ANTENNE = { largeur: 60, profondeur: 6 };
// Les places possibles de l'ampoule, mesurées depuis le fond du réflecteur, en centimètres.
export const AMPOULE_MIN = 1;
export const AMPOULE_MAX = 10;
export const PAS_DE_L_AMPOULE = 0.5;
export const AMPOULE_DE_DEPART = 2;
// Les rayons dessinés : où ils touchent le réflecteur (distance à l'axe, en centimètres).
export const RAYONS_DESSINES = [-9, -6.5, -4, 4, 6.5, 9];

// L'égalité d'où l'on part pour isoler f : celle obtenue au premier geste de la formule.
export const DEPART_POUR_F = "4fy = x^{2}";
export const GESTE_POUR_ISOLER_F = [
  {
    latex: "f = \\dfrac{x^{2}}{4y}",
    question: "On cherche f. Il est multiplié par 4y. Quel geste le laisse seul ?",
    gestes: [
      { texte: "Diviser les deux membres par 4f", consequence: "C'est y qui resterait seul à gauche, pas f." },
      { texte: "Diviser les deux membres par 4y", bon: true,
        verifications: [["(f)-(x^2/(4*y))", "((4*f*y)-(x^2))/(4*y)"]],
        explication: "Permis : y n'est pas nul, le bord du réflecteur n'est pas au fond. f reste seul à gauche." },
      { texte: "Retrancher 4y aux deux membres", consequence: "4y ne s'ajoute pas à f : il le multiplie. Le retrancher ne le fait pas partir." }
    ]
  }
];

export const QUESTION_DE_LA_LARGEUR = {
  demande: "Le réflecteur mesure 20 cm de large et 5 cm de profondeur. Son bord est un point de la courbe. Que vaut x pour ce point ?",
  bonne: "10",
  reponses: [
    { id: "20", texte: "20 cm", commentaire: "20 cm, c'est d'un bord à l'autre. Mais x se compte depuis l'axe, au milieu : le bord est à la moitié." },
    { id: "10", texte: "10 cm", commentaire: "Oui : x se compte depuis l'axe. Le bord est à 10 cm de l'axe, et à 5 cm au-dessus du fond." },
    { id: "5", texte: "5 cm", commentaire: "5 cm, c'est la profondeur : c'est y, la hauteur du bord au-dessus du fond." }
  ]
};

export const ADMIS_DU_DEFI = [
  "La lumière rebondit sur le miroir comme une balle sur un mur : elle repart avec le même angle qu'à l'arrivée.",
  "L'ampoule est un point, et le miroir est parfaitement lisse.",
  "On ne dessine que les rayons qui touchent le miroir. Ceux qui sortent directement ne sont pas montrés."
];

// ---- Étape 11 : la porte -------------------------------------------------------------------
export const REPONSES_DE_LA_PORTE = [
  { id: "corde", texte: "Avec une corde, mais très longue" },
  { id: "angles", texte: "Avec des angles, et un tableau de nombres" },
  { id: "jamais", texte: "On ne peut pas" }
];

// =============================================================================================
// LES VALEURS, ET LEUR ORIGINE
// =============================================================================================

// ---- La lampe ------------------------------------------------------------------------------
export function creerInclinaison(degres) {
  return creerValeurLue({
    symbole: "i",
    nom: "inclinaison de la lampe",
    nombre: degres,
    unite: "°",
    decimales: 0,
    detail: "Lue sur le réglage de la lampe, au degré près. À 0°, la lampe vise le mur bien en face."
  });
}

export function creerDistanceAuMur(metres) {
  return creerValeurLue({
    symbole: "d",
    nom: "distance de la lampe au mur",
    nombre: metres,
    unite: "m",
    decimales: 2,
    detail: "Lue sur le dessin de profil."
  });
}

export function creerOuverture() {
  return creerValeurAdmise({
    symbole: "o",
    nom: "ouverture du faisceau, de l'axe au bord",
    nombre: DEMI_OUVERTURE,
    unite: "°",
    decimales: 0,
    detail: "Choisie par le concepteur du jeu : c'est une lampe dont le faisceau s'ouvre de 25° de chaque côté."
  });
}

// Le diamètre de la tache ronde, quand la lampe vise le mur bien en face.
export function creerDiametreDeLaTache(distance) {
  // tan : le rapport qui dit de combien le bord du faisceau s'écarte quand on avance de 1.
  const diametre = 2 * distance.nombre * Math.tan(enRadians(DEMI_OUVERTURE));
  return creerValeurCalculee({
    symbole: "D",
    nom: "diamètre de la tache ronde",
    nombre: diametre,
    unite: "m",
    decimales: 2,
    detail: "Calculé par l'application : le faisceau s'élargit d'autant plus que le mur est loin.",
    parents: [distance, creerOuverture()]
  });
}

// La hauteur où finit la tache, au-dessus du point du mur situé en face de la lampe.
// Rend null quand le bord du haut du faisceau ne touche plus le mur.
export function creerHautDeLaTache(inclinaison, distance) {
  const hauteur = hautDeLaTache(inclinaison.nombre, DEMI_OUVERTURE, distance.nombre);
  if (hauteur === null) { return null; }
  return creerValeurCalculee({
    symbole: "h",
    nom: "hauteur où finit la tache",
    nombre: hauteur,
    unite: "m",
    decimales: 2,
    detail: "Calculée par l'application : c'est l'endroit où le bord du haut du faisceau rencontre le mur, compté depuis le point du mur situé en face de la lampe.",
    parents: [inclinaison, distance, creerOuverture()]
  });
}

// ---- La courbe à la ficelle ----------------------------------------------------------------
export function creerPlaceDeLaPunaise() {
  return creerValeurAdmise({
    symbole: "f",
    nom: "distance du creux de la courbe à la punaise",
    nombre: PUNAISE,
    unite: PUNAISE === 1 ? "carreau" : "carreaux",      // « 1 carreau », sans s
    decimales: 0,
    detail: "Choisie par le concepteur du jeu. La droite du bas est à la même distance du creux, de l'autre côté."
  });
}

// Un point relevé sur la courbe : sa distance à l'axe (x) et sa hauteur (y), en carreaux.
//   numero : 1, 2 ou 3, pour distinguer les points.
export function creerAbscisse(numero, carreaux) {
  return creerValeurLue({
    symbole: "x_{" + numero + "}",
    nom: "distance du point " + numero + " à l'axe",
    nombre: carreaux,
    unite: carreaux === 1 ? "carreau" : "carreaux",     // « 1 carreau », sans s
    decimales: 0,
    detail: "Lue sur le quadrillage : le point est sur un trait vertical."
  });
}
export function creerHauteurRelevee(numero, carreaux) {
  return creerValeurLue({
    symbole: "y_{" + numero + "}",
    nom: "hauteur du point " + numero + " au-dessus du creux",
    nombre: carreaux,
    unite: carreaux === 1 ? "carreau" : "carreaux",     // « 1 carreau », sans s
    decimales: 0,
    detail: "Lue sur le quadrillage : le point tombe sur un croisement de traits."
  });
}
// Le carré de x : x multiplié par lui-même.
export function creerCarre(abscisse) {
  return creerValeurCalculee({
    symbole: abscisse.symbole + "^{2}",
    nom: "carré de " + abscisse.symbole.replace("_{", "").replace("}", ""),
    nombre: abscisse.nombre * abscisse.nombre,
    unite: "",
    decimales: 0,
    detail: "La distance à l'axe, multipliée par elle-même.",
    operation: abscisse.symbole + "^{2} = " + abscisse.symbole + " \\times " + abscisse.symbole,
    parents: [abscisse]
  });
}

// ---- Les deux distances --------------------------------------------------------------------
export function creerDistanceALaPunaise(carreaux) {
  return creerValeurLue({
    symbole: "d_{1}",
    nom: "distance du point à la punaise",
    nombre: carreaux,
    unite: "carreaux",
    decimales: 2,
    detail: "Mesurée par l'application sur le dessin, au centième de carreau."
  });
}
export function creerDistanceALaDroite(carreaux) {
  return creerValeurLue({
    symbole: "d_{2}",
    nom: "distance du point à la droite du bas",
    nombre: carreaux,
    unite: "carreaux",
    decimales: 2,
    detail: "Mesurée par l'application sur le dessin, au centième de carreau, par le plus court chemin : tout droit vers le bas."
  });
}

// ---- Le défi -------------------------------------------------------------------------------
export function creerPlaceDeLAmpoule(centimetres) {
  return creerValeurLue({
    symbole: "p",
    nom: "distance du fond du réflecteur à l'ampoule",
    nombre: centimetres,
    unite: "cm",
    decimales: 1,
    detail: "Lue sur le réglage de l'ampoule, au demi-centimètre."
  });
}

// Les mesures d'un objet creux (le réflecteur, l'antenne), données par l'énoncé.
//   objet : "réflecteur" ou "antenne".
export function creerLargeur(objet, centimetres) {
  return creerValeurAdmise({
    symbole: "L",
    nom: "largeur, d'un bord à l'autre (" + objet + ")",
    nombre: centimetres,
    unite: "cm",
    decimales: 0,
    detail: "Donnée par l'énoncé du défi."
  });
}
export function creerProfondeur(objet, centimetres) {
  return creerValeurAdmise({
    symbole: "y",
    nom: "profondeur, du fond au bord (" + objet + ")",
    nombre: centimetres,
    unite: "cm",
    decimales: 0,
    detail: "Donnée par l'énoncé du défi."
  });
}
// La distance du bord à l'axe : la moitié de la largeur.
export function creerDemiLargeur(largeur) {
  return creerValeurCalculee({
    symbole: "x",
    nom: "distance du bord à l'axe",
    nombre: largeur.nombre / 2,
    unite: "cm",
    decimales: 0,
    detail: "La moitié de la largeur : x se compte depuis l'axe.",
    operation: "x = \\dfrac{L}{2}",
    parents: [largeur]
  });
}
// La distance du fond à la punaise, là où il faut mettre l'ampoule.
//   nombre : le résultat rendu par Giac, en centimètres.
export function creerPlaceCalculee(nombre, demiLargeur, profondeur) {
  return creerValeurCalculee({
    symbole: "f",
    nom: "distance du fond à l'endroit d'où les rayons repartent parallèles",
    nombre: nombre,
    unite: "cm",
    decimales: 1,
    detail: "Calculée par Giac, avec ses unités : des centimètres fois des centimètres, divisés par des centimètres, donnent des centimètres.",
    operation: "f = \\dfrac{x^{2}}{4y}",
    parents: [demiLargeur, profondeur]
  });
}
