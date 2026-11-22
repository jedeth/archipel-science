/*
  ÉPISODE V5 — LA DÉCLARATION DU CONCEPTEUR
  =========================================
  Ligne de la vague, cinquième épisode : « Deux ondes au même endroit ». Scénario de base :
  LIGNE-ONDES.md, section 6 ; les choix de détail sont listés dans LISEZ-MOI.md.

  LA SALLE (voir src/lib/interferences.js). Vue de dessus : deux haut-parleurs écartés de
  2 m jouent la même note, 440 Hz. À 4 m devant eux, un micro glisse sur un rail de 6 m.
  Le son va à 340 m/s (épisode V4) : sa longueur d'onde vaut 340 ÷ 440 = 0,773 m.

  CE QUE LE JOUEUR TROUVE. Le long du rail, le son est tantôt fort, tantôt presque nul.
  Pour chaque endroit, il relève les deux trajets et leur différence : 0 ; 0,39 ; 0,77 ;
  1,16 m. Ce sont 0 ; ½ ; 1 ; 1½ longueur d'onde.

  LES MOTS. Les noms (superposition, interférence, différence de marche) attendent la
  trouvaille. Avant, on dit « les deux sons s'ajoutent », « un endroit calme », « un endroit
  fort », « la différence des trajets ». Le joueur connaît déjà « en phase », « en
  opposition » et « battements » (épisode V1), « longueur d'onde » (épisode V3).

  LES ORIGINES DES VALEURS :
    - ADMISES   : la célérité du son, la note des haut-parleurs, les distances de la salle ;
    - LUES      : les deux trajets (mesurés pour le joueur), le niveau du son au micro, la
                  fréquence de la corde que le joueur accorde ;
    - CALCULÉES : la différence des trajets, la longueur d'onde (Giac), les rapports (Giac),
                  le nombre de battements par seconde.
*/
import { creerValeurLue, creerValeurAdmise, creerValeurCalculee } from "../../lib/valeurs.js";
import { longueurDOnde, trajets, niveauAuMicro, numeroDeLEndroit, ecartAuNumero, battementsParSeconde } from "../../lib/interferences.js";

// ---- Le son ----------------------------------------------------------------------------------
export const CELERITE = 340;              // en mètres par seconde (épisode V4)
export const FREQUENCE = 440;             // en hertz : la note des deux haut-parleurs (un « la »)
export const LAMBDA = longueurDOnde(CELERITE, FREQUENCE);     // 0,7727… m

// ---- La salle --------------------------------------------------------------------------------
export const ECART_DES_HAUT_PARLEURS = 2; // en mètres
export const DISTANCE_DU_RAIL = 4;        // en mètres, des haut-parleurs au rail
export const DEMI_RAIL = 300;             // en centimètres : le rail va de −3 m à +3 m
export const PAS_DU_MICRO = 2;            // en centimètres : le micro se place de 2 cm en 2 cm
export const SALLE = { ecart: ECART_DES_HAUT_PARLEURS, distance: DISTANCE_DU_RAIL, lambda: LAMBDA };

// La place du micro est comptée en CENTIMÈTRES ENTIERS depuis le milieu du rail (négatif à
// gauche). Des nombres entiers ne s'abîment pas quand on les ajoute : 0,02 + 0,02 + 0,02 ne
// fait pas exactement 0,06 pour un ordinateur, alors que 2 + 2 + 2 fait exactement 6.

// Ramène une place quelconque sur le rail, au pas du micro.
export function placeSurLeRail(centimetres) {
  const auPas = Math.round(centimetres / PAS_DU_MICRO) * PAS_DU_MICRO;
  return Math.min(DEMI_RAIL, Math.max(-DEMI_RAIL, auPas));
}

// Les deux trajets jusqu'au micro, en mètres, arrondis au millimètre (comme un ruban).
export function trajetsDuMicro(centimetres) {
  const chemins = trajets(centimetres / 100, ECART_DES_HAUT_PARLEURS, DISTANCE_DU_RAIL);
  return { premier: Math.round(chemins.premier * 1000) / 1000, second: Math.round(chemins.second * 1000) / 1000 };
}

// La différence des deux trajets relevés, en mètres, arrondie au millimètre.
export function differenceDuMicro(centimetres) {
  const chemins = trajetsDuMicro(centimetres);
  return Math.round(Math.abs(chemins.premier - chemins.second) * 1000) / 1000;
}

// Le niveau du son au micro (1 : un haut-parleur seul, micro au milieu).
export function niveauDuMicro(centimetres, actifs = [true, true]) {
  return niveauAuMicro(centimetres / 100, SALLE, actifs);
}

// Ce que vaut l'endroit où est le micro :
//   numero   : 0 (fort, au milieu), 1 (premier calme), 2 (fort), 3 (second calme) ;
//   sorte    : "fort" ou "calme" ;
//   justesse : "juste" (on peut le noter), "presque" (à ajuster), "non" (entre deux).
export const TOLERANCE = 0.02;            // en mètres de différence de trajet : « juste »
export const PRESQUE = 0.06;              // en mètres : « presque »
export function jugerLEndroit(centimetres) {
  const difference = differenceDuMicro(centimetres);
  const numero = numeroDeLEndroit(difference, LAMBDA);
  const ecart = ecartAuNumero(difference, LAMBDA);
  let justesse = "non";
  if (ecart <= TOLERANCE) { justesse = "juste"; } else if (ecart <= PRESQUE) { justesse = "presque"; }
  // « numero % 2 » : le reste de la division par 2. Il vaut 0 pour un nombre pair.
  return { numero: numero, sorte: numero % 2 === 0 ? "fort" : "calme", justesse: justesse };
}
// Les quatre endroits à relever : deux forts et deux calmes.
export const NUMEROS_A_TROUVER = [0, 1, 2, 3];
export const CONSTATS = {
  "juste-fort": "Ici le son est au plus fort : note cet endroit.",
  "juste-calme": "Ici le son est au plus faible : note cet endroit.",
  "presque-fort": "Le son est presque au plus fort. Ajuste encore.",
  "presque-calme": "Le son est presque au plus faible. Ajuste encore.",
  non: "Ici le son n'est ni au plus fort, ni au plus faible."
};

// ---- Étape 1 : l'accroche ----------------------------------------------------------------------
export const REPONSES_DE_L_ACCROCHE = [
  { id: "compense", texte: "Une bosse et un creux y arrivent ensemble" },
  { id: "detruit", texte: "Les deux vagues s'y sont détruites pour de bon" },
  { id: "abri", texte: "Aucune des deux vagues n'y arrive" }
];
export const ADMIS_DE_LA_CUVE = [
  "La cuve du jeu est un calcul : chaque pointe envoie des ronds réguliers, qui s'affaiblissent en s'éloignant. Les vraies vagues obéissent à des lois plus compliquées : la cuve sert à voir, pas à mesurer.",
  "Les couleurs montrent la hauteur de l'eau : clair pour une bosse, sombre pour un creux."
];

// ---- Étape 2 : le dispositif -------------------------------------------------------------------
export const ADMIS_DU_DISPOSITIF = [
  "Le niveau du son est lu sur l'aiguille du micro. Il vaut 1 pour un haut-parleur seul, quand le micro est au milieu.",
  "Les murs de la salle n'en renvoient aucun : en vrai, les échos brouilleraient le dessin.",
  "Le son que joue le téléphone suit le niveau du micro ; ce n'est pas un vrai enregistrement."
];

// ---- Étape 3 : l'échauffement ------------------------------------------------------------------
export const QUESTIONS_D_ECHAUFFEMENT = [
  {
    situation: "Sur l'eau, une bosse haute de 3 mm arrive à un endroit, venue d'une pointe. Au même instant y arrive un creux profond de 3 mm, venu de l'autre pointe. Les hauteurs s'ajoutent.",
    demande: "Combien vaut (+3) + (−3) ?",
    bonne: "0",
    reponses: [
      { id: "0", texte: "0", commentaire: "Oui : la bosse et le creux se compensent, et l'eau reste à plat à cet endroit, à cet instant. C'est une addition de nombres relatifs." },
      { id: "6", texte: "6", commentaire: "6, ce serait pour deux bosses de 3 mm. Ici, l'une des deux vagues est un creux : sa hauteur est négative." },
      { id: "-6", texte: "−6", commentaire: "−6, ce serait pour deux creux de 3 mm. Ici, l'une des deux vagues est une bosse." }
    ]
  },
  {
    situation: "Une onde avance de 2 m pendant que sa source fait un aller-retour. Cet aller-retour dure une demi-seconde.",
    demande: "Quelle est la célérité de l'onde ?",
    bonne: "4",
    reponses: [
      { id: "1", texte: "1 m/s", commentaire: "En une demi-seconde, l'onde fait 2 m. En une seconde entière, elle en fait deux fois plus." },
      { id: "4", texte: "4 m/s", commentaire: "Oui : 2 m en une demi-seconde, soit 4 m en une seconde. La distance parcourue pendant un aller-retour de la source, tu la connais : c'est la longueur d'onde." },
      { id: "2", texte: "2 m/s", commentaire: "2 m, c'est le chemin fait en une demi-seconde seulement. Combien en une seconde ?" }
    ]
  },
  {
    situation: "Dans l'épisode V1, deux masses étaient reliées par un petit ressort. On lâchait l'une : son mouvement passait peu à peu à l'autre, puis revenait.",
    demande: "Comment a-t-on appelé ce va-et-vient ?",
    bonne: "battements",
    reponses: [
      { id: "battements", texte: "Des battements", commentaire: "Oui. Ils venaient de deux rythmes voisins, joués en même temps. Tu vas les retrouver, et cette fois les entendre." },
      { id: "fuseaux", texte: "Des fuseaux", commentaire: "Les fuseaux, c'était la corde de l'épisode V3. Ici, le mouvement passait d'une masse à l'autre et revenait : des battements." },
      { id: "echo", texte: "Un écho", commentaire: "L'écho, c'était le son qui revient d'un mur, dans l'épisode V4. Ici, il s'agit de battements." }
    ]
  }
];

// ---- Étape 4 : le pari -------------------------------------------------------------------------
export const REPONSES_DU_PARI = [
  { id: "oui", texte: "Oui, à certains endroits du rail" },
  { id: "non", texte: "Non : deux haut-parleurs font partout plus de bruit qu'un seul" },
  { id: "loin", texte: "Seulement très loin, là où le son n'arrive plus" }
];
export const RAPPEL_DU_PARI = {
  oui: "Ton pari : il existe des endroits presque silencieux. En voici un.",
  non: "Ton pari : deux haut-parleurs font partout plus de bruit qu'un seul. Ici, pourtant, ils en font moins : presque rien.",
  loin: "Ton pari : seulement très loin. Cet endroit est à moins d'un mètre du milieu, et le son y est presque nul."
};

// ---- Étape 5 : les relevés ---------------------------------------------------------------------
export const ADMIS_DES_RELEVES = [
  "Les deux trajets sont mesurés pour toi, au millimètre. Le micro, lui, se place de 2 cm en 2 cm : tes relevés tombent à un ou deux centimètres du meilleur endroit.",
  "Un endroit calme n'est pas un silence parfait : le son du haut-parleur le plus proche est un peu plus fort que l'autre."
];

// ---- Étape 6 : les flèches ---------------------------------------------------------------------
export const EXPRESSION_DE_LAMBDA = "(340_(m/s))/(440_Hz)";
export const DIFFERENCE_MAX = 120;        // en centimètres : le curseur de la différence va de 0 à 1,20 m
// Au-dessous de cette longueur, l'écran dit que la somme des deux flèches est « presque
// nulle ». Le seuil est choisi pour qu'un calme noté au bord de la tolérance (2 cm) y entre
// encore : sa somme vaut au plus 0,21.
export const SOMME_PRESQUE_NULLE = 0.25;
export const QUESTION_DU_DEMI_TOUR = {
  demande: "Pour que les deux flèches se compensent, de combien la seconde doit-elle être en retard ?",
  bonne: "demi",
  reponses: [
    { id: "quart", texte: "D'un quart de tour", commentaire: "À un quart de tour, les deux flèches font un angle droit : leur somme est encore longue. Règle la différence sur 0,19 m pour le voir." },
    { id: "demi", texte: "D'un demi-tour", commentaire: "Oui : à un demi-tour, les flèches sont opposées, et leur somme est nulle. Un tour et demi fait le même effet. Un demi-tour de retard, c'est une demi-longueur d'onde de trajet en plus." },
    { id: "tour", texte: "D'un tour entier", commentaire: "Après un tour entier, la seconde flèche est revenue sur la première : elles s'ajoutent. Règle la différence sur 0,77 m pour le voir." }
  ]
};
export const ADMIS_DES_FLECHES = [
  "Les deux flèches ont ici la même longueur. Dans la salle, le son le plus proche est un peu plus fort : la somme ne tombe pas tout à fait à zéro.",
  "Les flèches tournent 440 fois par seconde. Le dessin les montre arrêtées : seul leur angle compte."
];

// ---- Étape 7 : la formule ----------------------------------------------------------------------
// Ce que Giac reçoit pour diviser une différence de trajets par la longueur d'onde.
// « mksa » demande le résultat dans les unités de base : des mètres divisés par des mètres,
// il ne reste qu'un nombre.
export function expressionDuRapport(difference, lambda) {
  return "mksa((" + difference + "_m)/(" + lambda + "_m))";
}
export const QUESTION_DE_LA_NOTE_AIGUE = {
  demande: "On fait jouer aux haut-parleurs une note deux fois plus aiguë : 880 Hz. Que deviennent les endroits calmes ?",
  bonne: "serres",
  reponses: [
    { id: "serres", texte: "Ils se resserrent", commentaire: "Oui : à 880 Hz, la longueur d'onde est deux fois plus courte. Il suffit d'une différence de trajets deux fois plus petite pour faire un calme : le premier se rapproche du milieu, et il y en a davantage." },
    { id: "memes", texte: "Ils restent aux mêmes places", commentaire: "Les calmes sont là où la différence des trajets vaut une demi-longueur d'onde. Or la longueur d'onde change avec la note." },
    { id: "ecartes", texte: "Ils s'écartent", commentaire: "Une note plus aiguë a une longueur d'onde plus courte. Il faut donc une différence de trajets plus petite pour faire un calme." }
  ]
};
export const ADMIS_DE_LA_FORMULE = [
  "La règle vaut quand les deux sources battent ensemble, au même rythme. Si l'une part avec un demi-tour d'avance, les calmes et les renforts échangent leurs places.",
  "Tes rapports ne tombent pas exactement sur 0,5 ou 1,5 : le micro se place de 2 cm en 2 cm."
];

// ---- Étape 8 : le défi -------------------------------------------------------------------------
export const NOTE_DU_DIAPASON = 440;      // en hertz : la corde déjà accordée
export const NOTE_DE_DEPART = 444;        // en hertz : la corde à accorder, un peu trop haute
export const NOTE_MIN = 436;              // les bornes de la clé
export const NOTE_MAX = 446;
export const DUREE_DE_L_ECOUTE = 3;       // en secondes : le temps pendant lequel le téléphone joue les deux cordes
export const QUESTION_DES_BATTEMENTS = {
  demande: "Une flèche fait 440 tours par seconde, l'autre 444. Combien de fois par seconde la plus rapide rattrape-t-elle l'autre ?",
  bonne: "4",
  reponses: [
    { id: "2", texte: "2 fois", commentaire: "En une seconde, la flèche rapide fait 444 tours, l'autre 440. De combien de tours l'a-t-elle dépassée ?" },
    { id: "4", texte: "4 fois", commentaire: "Oui : elle prend 4 tours d'avance par seconde. Quatre fois par seconde les flèches sont alignées (le son est fort), et quatre fois opposées (le son s'éteint). Écoute." },
    { id: "442", texte: "442 fois", commentaire: "442, c'est la moyenne des deux : la note qu'on entend. Les battements, eux, comptent l'avance de la flèche rapide : 444 − 440." }
  ]
};
export const TEXTE_CHEZ_SOI = "Chez toi : si tu as une guitare, joue ensemble deux cordes qui devraient donner la même note. Si tu entends le son enfler et retomber, elles ne sont pas d'accord. Tourne une clé jusqu'à ce que les battements ralentissent, puis s'arrêtent. Les musiciens s'accordent ainsi depuis des siècles.";

// ---- Étape 11 : la porte -----------------------------------------------------------------------
export const REPONSES_DE_LA_PORTE = [
  { id: "bandes", texte: "Des bandes claires et des bandes sombres" },
  { id: "taches", texte: "Deux taches de lumière, une par ouverture" },
  { id: "une", texte: "Une seule tache, deux fois plus brillante" }
];

// ---- Les valeurs, avec leur origine ------------------------------------------------------------

export function creerCelerite() {
  return creerValeurAdmise({
    symbole: "v", nom: "célérité du son dans l'air", nombre: CELERITE, unite: "m/s",
    detail: "La valeur ronde retenue dans l'épisode V4 pour l'air de tous les jours : 340 m/s."
  });
}
export function creerNote() {
  return creerValeurAdmise({
    symbole: "f", nom: "fréquence de la note des deux haut-parleurs", nombre: FREQUENCE, unite: "Hz",
    detail: "Les deux haut-parleurs jouent la même note, un « la » : 440 Hz. C'est un choix du jeu."
  });
}

// Le niveau du son au micro, lu sur son aiguille.
export function creerNiveau(nombre) {
  return creerValeurLue({
    symbole: "N", nom: "niveau du son au micro", nombre: Math.round(nombre * 100) / 100, unite: "", decimales: 2,
    detail: "Lu sur l'aiguille du micro. Il vaut 1 pour un haut-parleur seul, quand le micro est au milieu du rail."
  });
}

// Un trajet, d'un haut-parleur au micro : mesuré pour le joueur.
//   numero : 1 ou 2, le haut-parleur d'où part le trajet.
export function creerTrajet(numero, metres) {
  return creerValeurLue({
    symbole: "d_" + numero, nom: "trajet du haut-parleur " + numero + " au micro", nombre: metres, unite: "m", decimales: 3,
    detail: "Mesuré pour toi au ruban, au millimètre, du haut-parleur " + numero + " au micro."
  });
}

// La différence des deux trajets.
export function creerDifference(premier, second) {
  return creerValeurCalculee({
    symbole: "\\delta", nom: "différence des deux trajets", nombre: Math.round(Math.abs(premier.nombre - second.nombre) * 1000) / 1000, unite: "m", decimales: 3,
    operation: "le plus long trajet − le plus court",
    parents: [premier, second]
  });
}

// Un relevé complet : ce que le joueur note pour un endroit du rail.
// Rend { numero, sorte, place, premier, second, difference }.
export function creerReleve(centimetres) {
  const chemins = trajetsDuMicro(centimetres);
  const premier = creerTrajet(1, chemins.premier);
  const second = creerTrajet(2, chemins.second);
  const jugement = jugerLEndroit(centimetres);
  return { numero: jugement.numero, sorte: jugement.sorte, place: centimetres, premier: premier, second: second, difference: creerDifference(premier, second) };
}

// Les quatre relevés « du livre », pour le raccourci de développement et pour les tests :
// le milieu, le premier calme, le renfort suivant, le second calme.
export const PLACES_DU_LIVRE = [0, 82, 172, 290];

// La longueur d'onde, calculée par Giac.
export function creerLongueurDOnde(metres) {
  return creerValeurCalculee({
    symbole: "\\lambda", nom: "longueur d'onde du son de 440 Hz", nombre: Math.round(metres * 1000) / 1000, unite: "m", decimales: 3,
    operation: "célérité ÷ fréquence, calculé par Giac avec les unités",
    parents: [creerCelerite(), creerNote()]
  });
}

// La différence des trajets que le joueur choisit au curseur, dans l'étape des flèches.
export function creerDifferenceChoisie(metres) {
  return creerValeurLue({
    symbole: "\\delta", nom: "différence des trajets choisie", nombre: Math.round(metres * 100) / 100, unite: "m", decimales: 2,
    detail: "Lue sur le curseur que tu règles."
  });
}

// Le retard de la seconde flèche, en tours, pour une différence de trajets choisie au curseur.
//   difference : la différence choisie (une valeur) ; lambda : la longueur d'onde (une valeur).
export function creerRetard(difference, lambda) {
  return creerValeurCalculee({
    symbole: "r", nom: "retard de la seconde flèche", nombre: Math.round(100 * difference.nombre / lambda.nombre) / 100, unite: "tour", decimales: 2,
    operation: "différence des trajets ÷ longueur d'onde",
    parents: [difference, lambda]
  });
}

// La longueur de la somme des deux flèches, lue sur le dessin.
export function creerSomme(longueur) {
  return creerValeurLue({
    symbole: "S", nom: "longueur de la somme des deux flèches", nombre: Math.round(longueur * 100) / 100, unite: "", decimales: 2,
    detail: "Lue sur le dessin : chaque flèche a pour longueur 1."
  });
}

// Le rapport d'une différence de trajets à la longueur d'onde, calculé par Giac.
export function creerRapport(nombre, difference, lambda) {
  return creerValeurCalculee({
    symbole: "\\delta / \\lambda", nom: "différence des trajets, comptée en longueurs d'onde", nombre: Math.round(nombre * 100) / 100, unite: "", decimales: 2,
    operation: "différence des trajets ÷ longueur d'onde, calculé par Giac",
    parents: [difference, lambda]
  });
}

// Les deux cordes du défi.
export function creerNoteDuDiapason() {
  return creerValeurAdmise({
    symbole: "f_1", nom: "fréquence de la corde déjà accordée", nombre: NOTE_DU_DIAPASON, unite: "Hz",
    detail: "La première corde est déjà accordée sur un diapason : 440 Hz."
  });
}
export function creerNoteDeLaCorde(hertz) {
  return creerValeurLue({
    symbole: "f_2", nom: "fréquence de la corde que tu accordes", nombre: hertz, unite: "Hz",
    detail: "Lue sur l'accordeur du jeu : elle change quand tu tournes la clé."
  });
}
export function creerBattements(premiere, seconde) {
  return creerValeurCalculee({
    symbole: "b", nom: "nombre de battements par seconde", nombre: battementsParSeconde(premiere.nombre, seconde.nombre), unite: "/s",
    operation: "la différence des deux fréquences",
    parents: [premiere, seconde]
  });
}
