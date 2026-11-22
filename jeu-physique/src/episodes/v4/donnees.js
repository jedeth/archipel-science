/*
  ÉPISODE V4 — LA DÉCLARATION DU CONCEPTEUR
  =========================================
  Ligne de la vague, quatrième épisode : « Le son a besoin d'air ». C'est un ÉPISODE
  D'ENQUÊTE : le joueur ne monte pas une expérience à lui, il suit celles des savants, de
  1660 à 1822, et refait leurs calculs. Scénario de base : LIGNE-ONDES.md, section 6.

  L'ENQUÊTE, EN QUATRE TEMPS :
    1. Oxford, vers 1660 : sous la pompe de Boyle, le tic-tac d'une montre s'éteint.
    2. Londres, 1687 : Newton calcule la vitesse du son, racine(P ÷ ρ) : 280 m/s.
    3. Paris, 1738 : on tire le canon de nuit ; la mesure donne 333 m/s. Il manque 16 %.
    4. Paris, 1816-1822 : Laplace répare le calcul (× racine de 1,4) ; on refait la mesure
       entre Villejuif et Montlhéry : 340,9 m/s mesurés, 340,7 calculés.

  LES MOTS. Les noms (son, célérité du son, écho) attendent la trouvaille. Le joueur connaît
  déjà « onde », « célérité », « milieu », « fréquence » : les épisodes V2 et V3 les ont donnés.

  LES ORIGINES DES VALEURS :
    - ADMISES   : la pression et la masse volumique de l'air, le nombre 1,4, les résultats
                  historiques (333 m/s en 1738 ; 18,612 km et 15,9 °C en 1822) ;
    - LUES      : les durées lues au chronomètre du jeu ;
    - CALCULÉES : les vitesses (par Giac, avec les unités), l'air restant sous la cloche,
                  les pressions et la température du piston.
*/
import { creerValeurLue, creerValeurAdmise, creerValeurCalculee } from "../../lib/valeurs.js";
import {
  PRESSION_NORMALE, MASSE_VOLUMIQUE_A_ZERO, GAMMA, celeriteDeNewton, masseVolumiqueDeLAir,
  pressionApresCompression, temperatureApresCompressionRapide, airRestant
} from "../../lib/air.js";

// ---- Étape 1 : la pompe à air ------------------------------------------------------------------
export const PART_RETIREE_PAR_COUP = 0.5;   // chaque coup de pompe retire la moitié de l'air qui reste
export const COUPS_DE_POMPE = 4;            // le nombre de coups que le joueur peut donner
// La part de l'air qui reste après « coups » coups de pompe (de 1 à 0,0625).
export function partDAir(coups) {
  return airRestant(coups, PART_RETIREE_PAR_COUP);
}
// La force du tic-tac entendu au-dehors, de 0 à 1. CHOIX DU JEU : elle baisse comme l'air
// restant. La vraie loi est plus compliquée ; c'est dit dans « ce qu'on admet ».
export function forceDuTicTac(coups) {
  return partDAir(coups);
}
export const ADMIS_DE_LA_POMPE = [
  "Chaque coup de pompe retire ici la moitié de l'air qui reste : un choix du jeu. La pompe de Boyle était moins efficace, et ne faisait jamais un vide parfait.",
  "Le jeu fait faiblir le tic-tac comme l'air restant. La vraie loi est plus compliquée, et un peu de son passe aussi par le fil qui tient la montre.",
  "Le tic-tac que joue le téléphone n'est pas celui d'une vraie montre."
];

// ---- Étape 2 : l'échauffement ------------------------------------------------------------------
export const QUESTIONS_D_ECHAUFFEMENT = [
  {
    situation: "Un bûcheron frappe un tronc, à trois cents mètres de toi. Tu vois la hache toucher le bois, et tu entends le coup un instant plus tard.",
    demande: "Pourquoi ce retard ?",
    bonne: "son",
    reponses: [
      { id: "son", texte: "Le son met du temps à venir", commentaire: "Oui : la lumière arrive presque aussitôt, le son met près d'une seconde. Ce retard va servir à mesurer sa vitesse." },
      { id: "lumiere", texte: "La lumière met du temps à venir", commentaire: "La lumière met un millionième de seconde pour faire trois cents mètres : tu vois le geste presque à l'instant où il se fait. C'est le son qui traîne." },
      { id: "oreille", texte: "L'oreille est plus lente que l'œil", commentaire: "De près, tu vois et tu entends le coup en même temps : l'oreille n'est pas en cause. Le retard grandit avec la distance." }
    ]
  },
  {
    situation: "On bouche le bout d'une seringue pleine d'air. On pousse le piston, puis on le lâche.",
    demande: "Que fait le piston ?",
    bonne: "revient",
    reponses: [
      { id: "revient", texte: "Il revient en arrière", commentaire: "Oui : l'air comprimé repousse le piston, comme un ressort. Boyle appelait cela « le ressort de l'air ». Ce ressort s'appelle aujourd'hui la pression." },
      { id: "reste", texte: "Il reste où on l'a mis", commentaire: "Essaie avec une seringue : l'air comprimé repousse le piston. Il se comporte comme un ressort." },
      { id: "avance", texte: "Il continue d'avancer", commentaire: "L'air enfermé résiste : plus on le serre, plus il pousse. Lâché, le piston recule." }
    ]
  },
  {
    situation: "Dans l'épisode V2, une bosse voyageait le long d'une file de masses et de ressorts. Dans l'épisode V3, une secousse courait sur une corde.",
    demande: "Qu'est-ce qui fixait la vitesse de la secousse, dans les deux cas ?",
    bonne: "milieu",
    reponses: [
      { id: "milieu", texte: "Le ressort et l'inertie du milieu", commentaire: "Oui : la raideur des ressorts et la masse des masses ; le poids qui tend la corde et sa masse par mètre. Un ressort, une inertie, et une racine. Cherche-les dans l'air." },
      { id: "force", texte: "La force de la secousse", commentaire: "Le chronomètre de V2 avait dit non : poussée deux fois plus fort, la bosse arrivait au même instant. C'est le milieu qui fixe la vitesse." },
      { id: "forme", texte: "La forme de la secousse", commentaire: "Bosse haute ou bosse basse, la vitesse était la même. C'est le milieu qui la fixe : son ressort et son inertie." }
    ]
  }
];

// ---- Étape 3 : le calcul de Newton -------------------------------------------------------------
// Quatre façons de combiner la pression P et la masse volumique ρ. Pour chacune : son
// écriture, ce que Giac reçoit (avec les unités), et ce que l'écran dit si Giac refuse.
export const COMBINAISONS = [
  { id: "racine-rho-P", latex: "\\sqrt{\\dfrac{\\rho}{P}}", giac: "sqrt((1.293_(kg/m^3))/(101325_Pa))", refus: "des secondes par mètre : c'est l'inverse d'une vitesse." },
  { id: "P-rho", latex: "\\dfrac{P}{\\rho}", giac: "(101325_Pa)/(1.293_(kg/m^3))", refus: "des mètres carrés par seconde carrée : c'est le carré d'une vitesse." },
  { id: "racine-P-rho", latex: "\\sqrt{\\dfrac{P}{\\rho}}", giac: "sqrt((101325_Pa)/(1.293_(kg/m^3)))", refus: "" },
  { id: "P-fois-rho", latex: "P \\times \\rho", giac: "(101325_Pa)*(1.293_(kg/m^3))", refus: "des kilogrammes carrés, divisés par des mètres et des secondes : ce n'est pas une vitesse." }
];
export const BONNE_COMBINAISON = "racine-P-rho";
export const ADMIS_DE_NEWTON = [
  "Le jeu refait le calcul de Newton avec les valeurs d'aujourd'hui, pour de l'air sec à 0 °C. Newton, avec ses propres données, trouvait 979 pieds anglais par seconde, soit 298 m/s.",
  "Les unités ne démontrent pas la formule. Newton, lui, l'a démontrée, en regardant l'air comme une suite de tranches qui se poussent."
];

// ---- Étape 4 : le canon de 1738 ----------------------------------------------------------------
export const VITESSE_DE_1738 = 333;          // en mètres par seconde, ramenée à 0 °C
// Dans l'animation de la méthode, le son met ce temps d'écran à traverser le paysage.
export const DUREE_DE_L_ANIMATION = 4;       // en secondes
export const REPONSES_DU_PARI = [
  { id: "mesure", texte: "La mesure : on a mal chronométré" },
  { id: "calcul", texte: "Le calcul : il oublie quelque chose" },
  { id: "aucun", texte: "Ni l'un ni l'autre : l'écart est trop petit pour compter" }
];
export const RAPPEL_DU_PARI = {
  mesure: "Ton pari : la mesure avait tort. Elle était bonne, et les mesures suivantes l'ont confirmée. C'est le calcul qui oubliait quelque chose : la chaleur.",
  calcul: "Ton pari : le calcul oubliait quelque chose. C'est cela : il oubliait la chaleur.",
  aucun: "Ton pari : l'écart ne comptait pas. Seize pour cent, c'était bien plus que l'erreur des chronomètres : le calcul oubliait quelque chose, la chaleur."
};
export const ADMIS_DU_CANON = [
  "L'animation montre la méthode, pas les vraies durées : le son y traverse le paysage en quatre secondes.",
  "Le résultat de 1738 est donné ramené à de l'air à 0 °C. Selon les livres, on lit 332 ou 333 m/s."
];

// ---- Étape 5 : le piston de Laplace ------------------------------------------------------------
export const PART_ENFONCEE = 0.1;            // on enfonce le piston d'un dixième du volume
export const TEMPERATURE_DU_PISTON = 20;     // en degrés Celsius, avant d'enfoncer
// La pression dans le cylindre, en hectopascals, après avoir enfoncé le piston.
//   vite : true si on l'enfonce vite, false si on l'enfonce lentement.
export function pressionDuPiston(vite) {
  return PRESSION_NORMALE / 100 * pressionApresCompression(PART_ENFONCEE, vite);
}
// La température de l'air du cylindre après avoir enfoncé le piston.
export function temperatureDuPiston(vite) {
  return vite ? temperatureApresCompressionRapide(TEMPERATURE_DU_PISTON, PART_ENFONCEE) : TEMPERATURE_DU_PISTON;
}
export const QUESTION_DU_SON_RAPIDE = {
  demande: "Un son de 440 Hz comprime et détend l'air 440 fois par seconde. Pour l'air, est-ce « lentement » ou « vite » ?",
  bonne: "vite",
  reponses: [
    { id: "lentement", texte: "Lentement", commentaire: "En un quatre cent quarantième de seconde, la chaleur n'a pas le temps de s'en aller. L'air est comprimé comme par le piston enfoncé d'un coup." },
    { id: "vite", texte: "Vite", commentaire: "Oui : la chaleur n'a pas le temps de s'en aller. Dans un son, le ressort de l'air est donc le plus raide des deux : 1,4 fois la pression. Newton avait pris l'autre." }
  ]
};
// Ce que Giac reçoit pour la formule réparée, à 0 °C.
export const EXPRESSION_DE_LAPLACE = "sqrt(1.4*(101325_Pa)/(1.293_(kg/m^3)))";
export const ADMIS_DE_LAPLACE = [
  "Le nombre 1,4 est admis : c'est une propriété de l'air, mesurée. Le jeu prend la valeur d'aujourd'hui ; en 1816, Laplace n'en avait qu'une estimation.",
  "Le piston est calculé pour un air « parfait », dans un cylindre qui ne laisse passer aucune chaleur quand on l'enfonce vite.",
  "Pour un enfoncement d'un dixième, le rapport des deux hausses vaut 1,43 ; il vaut exactement 1,4 pour un enfoncement très petit, comme dans un son."
];

// ---- Étape 6 : la mesure de 1822 ---------------------------------------------------------------
export const DISTANCE_DE_1822 = 18.612;      // en kilomètres : 9 549,6 toises, de Villejuif à Montlhéry
export const DUREE_DE_1822 = 54.6;           // en secondes : la durée moyenne relevée
export const TEMPERATURE_DE_1822 = 15.9;     // en degrés Celsius
export const ACCELERATION = 10;              // l'écran montre le trajet du son dix fois accéléré
// Ce que Giac reçoit : la distance divisée par la durée, puis la formule à 15,9 °C.
export const EXPRESSION_DE_LA_MESURE = "(18.612_km)/(54.6_s)";
export const EXPRESSION_A_15_9 = "sqrt(1.4*(101325_Pa)/(1.222_(kg/m^3)))";
export const QUESTION_DES_DEUX_SENS = {
  demande: "En 1822, les deux canons tiraient chacun leur tour, et l'on faisait la moyenne des deux trajets. Pourquoi ?",
  bonne: "vent",
  reponses: [
    { id: "vent", texte: "Pour effacer l'effet du vent", commentaire: "Oui : le vent porte le son dans un sens et le freine dans l'autre. La moyenne des deux trajets l'efface presque entièrement." },
    { id: "poudre", texte: "Pour économiser la poudre", commentaire: "Deux canons brûlent plutôt plus de poudre qu'un seul. Pense à ce qui, dans l'air, aide le son dans un sens et le gêne dans l'autre." },
    { id: "bruit", texte: "Pour faire plus de bruit", commentaire: "Un seul canon s'entendait déjà à dix-huit kilomètres. Pense à ce qui, dans l'air, aide le son dans un sens et le gêne dans l'autre." }
  ]
};
export const ADMIS_DE_LA_MESURE = [
  "Le chronomètre du jeu affiche la durée moyenne relevée en 1822. Le trajet est montré dix fois accéléré.",
  "La lumière du coup met six cent-millièmes de seconde à faire le trajet : on la tient pour instantanée.",
  "L'air de cette nuit-là n'était pas sec ; le calcul le suppose sec. L'écart qui reste est de cet ordre."
];

// ---- Étape 7 : le défi -------------------------------------------------------------------------
export const VITESSE_DU_DEFI = 340;          // en mètres par seconde : le son dans l'air, vers 15 °C
export const RETARD_DU_TONNERRE = 3;         // en secondes, entre l'éclair et le tonnerre
export const QUESTION_DE_L_ORAGE = {
  demande: "Le tonnerre est arrivé 3 secondes après l'éclair. Le son va à 340 m/s. À quelle distance la foudre est-elle tombée ?",
  bonne: "1km",
  reponses: [
    { id: "100m", texte: "À 100 m environ", commentaire: "En une seule seconde, le son fait déjà 340 m. En trois secondes, il en fait trois fois plus." },
    { id: "1km", texte: "À 1 km environ", commentaire: "Oui : 340 m par seconde pendant 3 secondes, soit 1 020 m. Vérifie avec Giac." },
    { id: "3km", texte: "À 3 km environ", commentaire: "3 km, ce serait pour un retard de neuf secondes : le son met environ trois secondes par kilomètre." }
  ]
};
export const EXPRESSION_DE_L_ORAGE = "(340_(m/s))*(3_s)";
export const RETARD_DE_L_ECHO = 2;           // en secondes
export const QUESTION_DE_L_ECHO = {
  demande: "Tu cries face à une falaise. Ta voix te revient 2 secondes plus tard. À quelle distance est la falaise ?",
  bonne: "340",
  reponses: [
    { id: "170", texte: "170 m", commentaire: "En 2 secondes, le son parcourt 680 m en tout. Combien pour l'aller seul ?" },
    { id: "340", texte: "340 m", commentaire: "Oui : en 2 secondes le son fait 680 m, mais c'est un aller et un retour. La falaise est à la moitié : 340 m. Comme la secousse de la corde, dans l'épisode V3." },
    { id: "680", texte: "680 m", commentaire: "680 m, c'est tout le chemin du son : il est allé jusqu'à la falaise, puis il est revenu." }
  ]
};
export const TEXTE_CHEZ_SOI = "Chez toi, un soir d'orage : compte les secondes entre l'éclair et le tonnerre, puis divise par trois. Tu obtiens la distance de la foudre en kilomètres. Si le compte diminue d'un éclair au suivant, l'orage approche.";

// ---- Étape 10 : la porte -----------------------------------------------------------------------
export const REPONSES_DE_LA_PORTE = [
  { id: "oui", texte: "Oui : en certains endroits" },
  { id: "non", texte: "Non : deux sons font toujours plus de bruit qu'un seul" },
  { id: "moyenne", texte: "Ils donnent un son moyen, partout" }
];

// ---- Les valeurs, avec leur origine ------------------------------------------------------------

// L'air qui reste sous la cloche, en pourcentage de l'air du départ.
export function creerAirRestant(coups) {
  const pourcent = 100 * partDAir(coups);
  // Le nombre de décimales qu'il faut pour écrire le pourcentage exactement : 0 pour 100, 50
  // et 25 ; 1 pour 12,5 ; 2 pour 6,25.
  const decimales = Number.isInteger(pourcent) ? 0 : (Number.isInteger(pourcent * 10) ? 1 : 2);
  if (coups === 0) {
    return creerValeurAdmise({
      symbole: "a", nom: "air sous la cloche", nombre: 100, unite: "%",
      detail: "Avant de pomper, la cloche est pleine d'air : cent pour cent."
    });
  }
  return creerValeurCalculee({
    symbole: "a", nom: "air qui reste sous la cloche", nombre: pourcent, unite: "%", decimales: decimales,
    operation: "la moitié de ce qui restait avant ce coup de pompe",
    parents: [creerAirRestant(coups - 1)]
  });
}

export function creerPression() {
  return creerValeurAdmise({
    symbole: "P", nom: "pression de l'air au niveau de la mer", nombre: Math.round(PRESSION_NORMALE / 100), unite: "hPa",
    detail: "La pression « normale » : 101 325 pascals, soit 1 013 hectopascals. C'est le « ressort de l'air »."
  });
}
export function creerMasseVolumique(celsius = 0) {
  return creerValeurAdmise({
    symbole: "\\rho", nom: "masse d'un mètre cube d'air sec à " + String(celsius).replace(".", ",") + " °C", nombre: Math.round(masseVolumiqueDeLAir(celsius) * 1000) / 1000, unite: "kg/m^3", decimales: 3,
    detail: celsius === 0
      ? "Un mètre cube d'air sec pèse 1,293 kg à 0 °C, sous la pression normale : une valeur des tables."
      : "L'air chaud est plus léger : à " + String(celsius).replace(".", ",") + " °C, un mètre cube d'air sec pèse 1,222 kg (valeur à 0 °C, ramenée à cette température)."
  });
}
export function creerGamma() {
  return creerValeurAdmise({
    symbole: "\\gamma", nom: "nombre de Laplace pour l'air", nombre: GAMMA, unite: "", decimales: 1,
    detail: "Comprimé vite, l'air a un ressort 1,4 fois plus raide que comprimé lentement. Ce nombre est mesuré ; on l'admet."
  });
}

// La vitesse donnée par le calcul de Newton (Giac, avec les unités).
export function creerVitesseDeNewton(metresParSeconde) {
  return creerValeurCalculee({
    symbole: "v", nom: "vitesse du son d'après le calcul de Newton, à 0 °C", nombre: Math.round(metresParSeconde * 10) / 10, unite: "m/s", decimales: 0,
    operation: "racine de (P ÷ ρ), calculé par Giac avec les unités",
    parents: [creerPression(), creerMasseVolumique(0)]
  });
}
// La vitesse mesurée en 1738 : un résultat historique, que le jeu admet.
export function creerVitesseDe1738() {
  return creerValeurAdmise({
    symbole: "v", nom: "vitesse du son mesurée en 1738, ramenée à 0 °C", nombre: VITESSE_DE_1738, unite: "m/s",
    detail: "Le résultat des tirs de canon de 1738, ramené à de l'air à 0 °C. Selon les livres, on lit 332 ou 333 m/s."
  });
}
// Ce qui manque au calcul, en pourcentage de la mesure.
export function creerManque(calcul, mesure) {
  return creerValeurCalculee({
    symbole: "e", nom: "ce qui manque au calcul, en part de la mesure", nombre: Math.round(1000 * (mesure.nombre - calcul.nombre) / mesure.nombre) / 10, unite: "%", decimales: 0,
    operation: "(mesure − calcul) ÷ mesure",
    parents: [mesure, calcul]
  });
}

// Les pressions et la température du piston.
export function creerPressionDuPiston(vite) {
  return creerValeurCalculee({
    symbole: "P", nom: vite ? "pression dans le cylindre, piston enfoncé vite" : "pression dans le cylindre, piston enfoncé lentement",
    nombre: Math.round(pressionDuPiston(vite)), unite: "hPa",
    operation: vite
      ? "pression de départ × (rapport des volumes) à la puissance 1,4 : la chaleur est restée"
      : "pression de départ × rapport des volumes : la température n'a pas changé",
    parents: [creerPression()]
  });
}
export function creerTemperatureDuPiston(vite) {
  const celsius = Math.round(temperatureDuPiston(vite) * 10) / 10;
  if (!vite) {
    return creerValeurAdmise({
      symbole: "\\theta", nom: "température de l'air du cylindre", nombre: celsius, unite: "°C",
      detail: "Enfoncé lentement, le piston laisse à la chaleur le temps de s'en aller : l'air reste à la température de la pièce, 20 °C."
    });
  }
  return creerValeurCalculee({
    symbole: "\\theta", nom: "température de l'air du cylindre, piston enfoncé vite", nombre: celsius, unite: "°C", decimales: 1,
    operation: "température de départ (comptée depuis −273,15 °C) × (rapport des volumes) à la puissance 0,4",
    parents: [creerGamma()]
  });
}
// La hausse de pression, pour une façon d'enfoncer.
export function creerHausse(vite) {
  return creerValeurCalculee({
    symbole: "\\Delta P", nom: vite ? "hausse de la pression, piston enfoncé vite" : "hausse de la pression, piston enfoncé lentement",
    nombre: Math.round(pressionDuPiston(vite)) - Math.round(PRESSION_NORMALE / 100), unite: "hPa",
    operation: "pression après − pression avant",
    parents: [creerPressionDuPiston(vite), creerPression()]
  });
}

// La vitesse donnée par la formule réparée (Giac, avec les unités).
export function creerVitesseDeLaplace(metresParSeconde, celsius = 0) {
  return creerValeurCalculee({
    symbole: "v", nom: "vitesse du son d'après la formule réparée, à " + String(celsius).replace(".", ",") + " °C", nombre: Math.round(metresParSeconde * 10) / 10, unite: "m/s", decimales: 1,
    operation: "racine de (1,4 × P ÷ ρ), calculé par Giac avec les unités",
    parents: [creerGamma(), creerPression(), creerMasseVolumique(celsius)]
  });
}

// Les valeurs de 1822.
export function creerDistanceDe1822() {
  return creerValeurAdmise({
    symbole: "d", nom: "distance de Villejuif à Montlhéry", nombre: DISTANCE_DE_1822, unite: "km", decimales: 3,
    detail: "9 549,6 toises entre les deux canons, soit 18 612 m : la distance retenue pour l'expérience de 1822."
  });
}
export function creerTemperatureDe1822() {
  return creerValeurAdmise({
    symbole: "\\theta", nom: "température de l'air, les nuits de juin 1822", nombre: TEMPERATURE_DE_1822, unite: "°C", decimales: 1,
    detail: "La température relevée pendant l'expérience : 15,9 °C."
  });
}
export function creerDureeLue(secondes) {
  return creerValeurLue({
    symbole: "t", nom: "durée entre la lueur du canon et l'arrivée du bruit", nombre: Math.round(secondes * 10) / 10, unite: "s", decimales: 1,
    detail: "Lue au chronomètre du jeu, qui affiche la durée moyenne relevée en 1822."
  });
}
export function creerVitesseMesuree(metresParSeconde, distance, duree) {
  return creerValeurCalculee({
    symbole: "v", nom: "vitesse du son mesurée en 1822", nombre: Math.round(metresParSeconde * 10) / 10, unite: "m/s", decimales: 1,
    operation: "distance ÷ durée, calculé par Giac avec les unités",
    parents: [distance, duree]
  });
}

// Le défi : le retard du tonnerre, lu au chronomètre, et la distance de la foudre.
export function creerRetard(secondes) {
  return creerValeurLue({
    symbole: "t", nom: "retard du tonnerre sur l'éclair", nombre: Math.round(secondes * 10) / 10, unite: "s", decimales: 1,
    detail: "Lu au chronomètre, entre l'éclair et le tonnerre."
  });
}
export function creerVitesseDuDefi() {
  return creerValeurAdmise({
    symbole: "v", nom: "vitesse du son dans l'air, vers 15 °C", nombre: VITESSE_DU_DEFI, unite: "m/s",
    detail: "La valeur ronde qu'on retient pour l'air de tous les jours : 340 m/s. C'est, à peu de chose près, la mesure de 1822."
  });
}
export function creerDistanceDeLaFoudre(kilometres, retard) {
  return creerValeurCalculee({
    symbole: "d", nom: "distance de la foudre", nombre: Math.round(kilometres * 100) / 100, unite: "km", decimales: 2,
    operation: "vitesse × durée, calculé par Giac avec les unités",
    parents: [creerVitesseDuDefi(), retard]
  });
}

// La vitesse que Newton attendait pour comparer : utile aux tests.
export const CALCUL_DE_NEWTON = celeriteDeNewton(PRESSION_NORMALE, MASSE_VOLUMIQUE_A_ZERO);
