/*
  ÉPISODE V3 — LA DÉCLARATION DU CONCEPTEUR
  =========================================
  Ligne de la vague, troisième épisode : « La note de la corde ». Le scénario de base est
  dans LIGNE-ONDES.md, section 6 ; il n'a pas de scénario détaillé écrit à part : les choix
  faits ici sont listés dans LISEZ-MOI.md, « à valider par Jérôme ».

  LA CORDE (voir src/lib/corde.js). Une corde d'un mètre, qui pèse un gramme, fixée à ses
  deux bouts et tendue par un poids de 10 N. Sa note la plus grave : 50 allers-retours par
  seconde. On peut la pincer, changer le poids, la raccourcir de moitié par un chevalet, ou
  secouer un de ses bouts à une cadence réglable.

  LE RALENTI. Cinquante allers-retours par seconde : l'œil ne voit qu'un flou. Tout
  l'épisode montre donc la corde RALENTIE CINQUANTE FOIS : une seconde d'écran vaut un
  cinquantième de seconde de la corde. C'est dit au joueur dès le dispositif.

  LES MOTS. Les noms des notions (fréquence, hertz, longueur d'onde, nœud, ventre,
  harmonique, résonance, onde stationnaire) attendent la trouvaille. Avant, on dit
  « allers-retours par seconde », « cadence », « fuseau », « la corde s'emballe ». L'unité
  « Hz » est écrite sur le compteur dès le dispositif, lue « allers-retours par seconde ».

  LES ORIGINES DES VALEURS :
    - ADMISES   : la longueur et la masse de la corde, les poids qui la tendent ;
    - LUES      : les nombres d'allers-retours par seconde (mesurés pour le joueur par
                  l'application, et annoncés comme tels), les hauteurs des ventres ;
    - COMPTÉS   : les fuseaux ;
    - CALCULÉES : la masse par mètre, la célérité (Giac), les longueurs d'onde, la tension.
*/
import { creerValeurLue, creerValeurAdmise, creerValeurCalculee, creerValeurComptee } from "../../lib/valeurs.js";
import { frequenceDuMode, longueurDOnde, hauteurDuVentre } from "../../lib/corde.js";

// ---- La corde --------------------------------------------------------------------------------
export const LONGUEUR = 1;                // en mètres
export const MASSE_PAR_METRE = 0.001;     // en kilogrammes par mètre : un gramme pour un mètre
export const TENSION = 10;                // en newtons : le poids qui tend la corde au départ
export const TENSIONS = [10, 20, 40];     // les poids que le joueur peut accrocher
export const LONGUEUR_COURTE = 0.5;       // la corde raccourcie de moitié par un chevalet
// La « qualité » de la corde secouée : plus elle est grande, moins la corde perd d'énergie,
// et plus elle s'emballe fort à la bonne cadence (voir corde.js). Un choix du jeu.
export const QUALITE = 40;

// Les réglages de la corde, dans le format attendu par corde.js.
export function reglagesDeLaCorde(tension = TENSION, longueur = LONGUEUR) {
  return { longueur: longueur, tension: tension, masseParMetre: MASSE_PAR_METRE, qualite: QUALITE };
}

// Le nombre d'allers-retours par seconde de la corde pincée (sa note la plus grave).
export function frequenceDeLaCorde(tension, longueur) {
  return frequenceDuMode(1, longueur, tension, MASSE_PAR_METRE);
}

// ---- Le ralenti --------------------------------------------------------------------------------
export const RALENTI = 50;                // l'écran montre la corde cinquante fois ralentie
export const PINCE = 0.3;                 // on pince la corde aux trois dixièmes de sa longueur
export const DUREE_D_UN_PINCEMENT = 4;    // la corde pincée est montrée quatre secondes (d'écran)
// La corde pincée s'éteint peu à peu : sa hauteur est divisée par 2,7 toutes les 2 secondes d'écran.
export const EXTINCTION = 2;
// Les deux façons de pincer : la hauteur donnée à la corde, en millimètres.
export const PINCEMENT_DOUX = 5;
export const PINCEMENT_FORT = 15;

// ---- La main qui secoue ------------------------------------------------------------------------
export const GESTE_DE_LA_MAIN = 1;        // en millimètres : la main monte et descend de 1 mm
export const CADENCE_MIN = 20;            // en allers-retours par seconde
export const CADENCE_MAX = 170;
export const CADENCE_DE_DEPART = 30;
export const CADENCE_DU_DEFI = 200;       // la cadence prévue dans le défi : quatre fuseaux
// La hauteur du plus grand ventre, en millimètres, pour une cadence donnée.
export function ventreEnMillimetres(cadence, tension = TENSION) {
  return GESTE_DE_LA_MAIN * hauteurDuVentre(cadence, reglagesDeLaCorde(tension));
}
// Ce que vaut une cadence proposée par le joueur :
//   "juste"   : la corde s'emballe au plus fort (la cadence est un multiple exact de 50) ;
//   "presque" : elle répond déjà, mais le ventre peut encore monter (à 3 Hz près) ;
//   "non"     : elle suit la main sans s'emballer.
export function jugerLaCadence(cadence) {
  const premiere = frequenceDeLaCorde(TENSION, LONGUEUR);            // 50
  const numero = Math.round(cadence / premiere);
  if (numero < 1) { return "non"; }
  const ecart = Math.abs(cadence - numero * premiere);
  if (ecart < 0.01) { return "juste"; }
  if (ecart <= 3) { return "presque"; }
  return "non";
}
// Les cadences à trouver : un, deux et trois fuseaux.
export const FUSEAUX_A_TROUVER = [1, 2, 3];

// ---- Étape 1 : l'accroche ----------------------------------------------------------------------
export const REPONSES_DE_L_ACCROCHE = [
  { id: "longueur", texte: "Sa longueur, et rien d'autre" },
  { id: "tout", texte: "Sa longueur, son poids, et la force qui la tend" },
  { id: "pincement", texte: "La force avec laquelle on la pince" }
];
export const ADMIS_DE_L_ACCROCHE = [
  "La corde est montrée au ralenti : en vrai, elle fait cinquante allers-retours par seconde.",
  "Le téléphone joue un son à la même cadence. Ce n'est pas le son d'une vraie corde, et un petit haut-parleur rend mal une note aussi grave."
];

// ---- Étape 2 : le dispositif -------------------------------------------------------------------
export const ADMIS_DU_DISPOSITIF = [
  "Le nombre d'allers-retours par seconde est mesuré pour toi par l'application : en vrai, il faudrait un instrument.",
  "Le ralenti est de cinquante fois : une seconde d'écran vaut un cinquantième de seconde de la corde.",
  "La corde s'éteint peu à peu, comme une vraie corde ; son rythme, lui, ne change pas."
];

// ---- Étape 3 : l'échauffement ------------------------------------------------------------------
export const QUESTIONS_D_ECHAUFFEMENT = [
  {
    // Question qui sème l'idée : la longueur change la note.
    situation: "Sur une guitare, on appuie un doigt au milieu d'une corde, puis on pince une des deux moitiés.",
    demande: "La note est-elle plus aiguë, ou plus grave, que celle de la corde entière ?",
    bonne: "aigue",
    reponses: [
      { id: "aigue", texte: "Plus aiguë", commentaire: "Oui : une corde plus courte vibre plus vite, et donne une note plus aiguë. Les guitaristes le font à chaque note." },
      { id: "pareille", texte: "La même", commentaire: "Un guitariste change de note en déplaçant ses doigts le long du manche : la longueur qui vibre compte." },
      { id: "grave", texte: "Plus grave", commentaire: "C'est l'inverse : une corde plus courte vibre plus vite. Pense aux cordes d'un piano : les plus longues donnent les notes les plus graves." }
    ]
  },
  {
    situation: "Dans l'épisode 3a, une masse oscillait au bout d'un ressort. Le carré de la durée d'un aller-retour était proportionnel à la masse.",
    demande: "Si l'on quadruple la masse, par combien la durée est-elle multipliée ?",
    bonne: "2",
    reponses: [
      { id: "2", texte: "Par 2", commentaire: "Oui : c'est le carré de la durée qui est multiplié par 4, donc la durée par 2. Un carré caché." },
      { id: "4", texte: "Par 4", commentaire: "C'est le carré de la durée qui suit la masse. Si le carré est multiplié par 4, la durée l'est par moins." },
      { id: "16", texte: "Par 16", commentaire: "C'est le carré de la durée qui suit la masse, pas la durée au carré de la masse. Si le carré est multiplié par 4, la durée l'est par 2." }
    ]
  },
  {
    situation: "Dans l'épisode V2, une bosse voyageait le long d'une file de masses et de ressorts, à 12,7 cm/s. On a remplacé les ressorts par d'autres, quatre fois plus raides.",
    demande: "Par combien la vitesse de la bosse a-t-elle été multipliée ?",
    bonne: "2",
    reponses: [
      { id: "2", texte: "Par 2", commentaire: "Oui : 25 cm/s au lieu de 12,7. La raideur est sous une racine. Garde cette idée : ce qui tend la corde va jouer le rôle de la raideur." },
      { id: "4", texte: "Par 4", commentaire: "Le chronomètre avait donné 0,80 s au lieu de 1,58 s : deux fois moins de temps, donc deux fois plus vite." },
      { id: "1", texte: "Elle n'a pas changé", commentaire: "La file fixe la vitesse de la bosse : changer les ressorts la change. Le chronomètre avait donné 0,80 s au lieu de 1,58 s." }
    ]
  }
];

// ---- Étape 4 : le pari -------------------------------------------------------------------------
export const REPONSES_DU_PARI = [
  { id: "doubler", texte: "Doubler le poids : 20 N" },
  { id: "quadrupler", texte: "Quadrupler le poids : 40 N" },
  { id: "huit", texte: "Le multiplier par huit : 80 N" }
];
export const RAPPEL_DU_PARI = {
  doubler: "Ton pari : doubler le poids. Avec 20 N, la corde donne 70,7 Hz, pas 100 : il faut quadrupler.",
  quadrupler: "Ton pari : quadrupler le poids. C'est ce que montre la mesure : 100 Hz sous 40 N.",
  huit: "Ton pari : multiplier le poids par huit. C'est trop : 40 N suffisent pour doubler la cadence."
};

// ---- Étape 5 : les mesures ---------------------------------------------------------------------
export const MESURES_A_FAIRE = [
  { id: "base", tension: 10, longueur: LONGUEUR, nom: "10 N, 1 m" },
  { id: "double", tension: 20, longueur: LONGUEUR, nom: "20 N, 1 m" },
  { id: "quadruple", tension: 40, longueur: LONGUEUR, nom: "40 N, 1 m" },
  { id: "moitie", tension: 10, longueur: LONGUEUR_COURTE, nom: "10 N, 0,5 m" }
];
export function mesureCorrespondante(tension, longueur) {
  return MESURES_A_FAIRE.find((mesure) => mesure.tension === tension && mesure.longueur === longueur) ?? null;
}
export const QUESTION_DU_CARRE = {
  demande: "Pour doubler la cadence sans toucher à la longueur, il faut multiplier le poids par…",
  bonne: "4",
  reponses: [
    { id: "2", texte: "2", commentaire: "Regarde la ligne des 20 N : 70,7 Hz. Doubler le poids ne double pas la cadence." },
    { id: "4", texte: "4", commentaire: "Oui : 50 Hz sous 10 N, 100 Hz sous 40 N. Encore un carré caché : la cadence suit la racine du poids, comme la vitesse de la bosse suivait la racine de la raideur." },
    { id: "8", texte: "8", commentaire: "Regarde la ligne des 40 N : la cadence a déjà doublé. Huit fois le poids, ce serait trop." }
  ]
};
export const ADMIS_DES_MESURES = [
  "Les cadences sont mesurées pour toi par l'application.",
  "Le chevalet partage la corde en deux moitiés : seule la moitié pincée vibre."
];

// ---- Étape 6 : le bout de la corde (le retour de la secousse) ----------------------------------
// On reprend la file de l'épisode V2, cette fois avec son bout : un mur, à la dernière masse.
export const MASSES_JUSQU_AU_MUR = 35;
export const HAUTEUR_DE_LA_BOSSE = 1.5;   // en centimètres
export const DUREE_DU_GESTE = 2;          // en secondes : le geste du poussoir de V2
// La bosse part vers 1 s, touche le mur vers 6,4 s, et serait revenue à la main vers 11,8 s.
// On arrête un peu avant : la bosse retournée est alors bien visible, près du départ.
export const DUREE_JUSQU_AU_RETOUR = 10.8;
export const REPONSES_DU_PARI_DU_MUR = [
  { id: "arret", texte: "Elle s'arrête au mur" },
  { id: "meme", texte: "Elle revient, du même côté" },
  { id: "envers", texte: "Elle revient, à l'envers" }
];
export const RAPPEL_DU_PARI_DU_MUR = {
  arret: "Ton pari : elle s'arrête au mur. Elle a fait autre chose : elle est revenue, à l'envers.",
  meme: "Ton pari : elle revient du même côté. Elle est bien revenue, mais à l'envers.",
  envers: "Ton pari : elle revient à l'envers. C'est ce qu'elle a fait."
};
export const ADMIS_DU_MUR = [
  "Le mur ne bouge pas du tout, et rien ne se perd au choc : toute la bosse repart.",
  "C'est la file de l'épisode V2 ; une corde se comporte de la même façon à son bout fixe."
];

// ---- Étape 7 : les fuseaux ---------------------------------------------------------------------
export const CONSTATS_DES_CADENCES = {
  juste: "La corde s'emballe : note cette cadence.",
  presque: "Tu y es presque : le ventre peut monter encore. Ajuste d'un cran.",
  non: "Ici la corde suit la main, sans s'emballer."
};
export const ADMIS_DES_FUSEAUX = [
  "On montre le mouvement une fois installé : en vrai, il met un moment à grandir.",
  "La corde perd un peu d'énergie à chaque aller-retour ; sans cela, à la bonne cadence, le ventre grandirait sans fin.",
  "Les hauteurs sont grossies à l'écran : la main ne bouge que d'un millimètre."
];

// ---- Étape 8 : la formule ----------------------------------------------------------------------
// Quatre façons de combiner le poids F et la masse par mètre μ. Pour chacune : son écriture,
// ce que Giac reçoit (avec les unités), et ce que l'écran dit si Giac refuse.
export const COMBINAISONS = [
  { id: "F-mu", latex: "\\dfrac{F}{\\mu}", giac: "(10_N)/(1_(g/m))", refus: "des mètres carrés par seconde carrée : c'est le carré d'une vitesse." },
  { id: "racine-F-mu", latex: "\\sqrt{\\dfrac{F}{\\mu}}", giac: "sqrt((10_N)/(1_(g/m)))", refus: "" },
  { id: "racine-mu-F", latex: "\\sqrt{\\dfrac{\\mu}{F}}", giac: "sqrt((1_(g/m))/(10_N))", refus: "des secondes par mètre : c'est l'inverse d'une vitesse." },
  { id: "F-fois-mu", latex: "F \\times \\mu", giac: "(10_N)*(1_(g/m))", refus: "des kilogrammes carrés par seconde carrée : ce n'est pas une vitesse." }
];
export const BONNE_COMBINAISON = "racine-F-mu";
export const QUESTION_DU_PRODUIT = {
  demande: "Avec deux fuseaux, la corde montre une vague entière de 1 m, et bat à 100 Hz. Que vaut la longueur de la vague multipliée par la cadence ?",
  bonne: "100",
  reponses: [
    { id: "50", texte: "50 m/s", commentaire: "1 m × 100 par seconde : compte de nouveau." },
    { id: "100", texte: "100 m/s", commentaire: "Oui : 1 m × 100 par seconde = 100 m/s. C'est la célérité que Giac vient de calculer. Et les deux autres lignes donnent le même produit." },
    { id: "200", texte: "200 m/s", commentaire: "1 m × 100 par seconde : compte de nouveau." }
  ]
};
// La question qui relie la vitesse de la secousse à la cadence de la corde pincée.
export const QUESTION_DE_L_ALLER_RETOUR = {
  demande: "Sur la corde, une secousse court à 100 m/s. Un aller-retour d'un bout à l'autre fait 2 m. Combien d'allers-retours fait-elle en une seconde ?",
  bonne: "50",
  reponses: [
    { id: "25", texte: "25", commentaire: "En une seconde, la secousse parcourt 100 m. Combien de fois 2 m dans 100 m ?" },
    { id: "50", texte: "50", commentaire: "Oui : 100 m en une seconde, soit 50 allers-retours de 2 m. C'est exactement la cadence que le compteur a mesurée. La note de la corde, c'est le va-et-vient d'une secousse. Et le nombre caché devant la formule vaut 1." },
    { id: "100", texte: "100", commentaire: "100, c'est le nombre de mètres parcourus en une seconde. Un aller-retour en fait 2." }
  ]
};
// Ce que Giac reçoit pour multiplier la longueur d'une vague par la cadence, avec les unités.
//   fuseaux : le nombre de fuseaux ; cadence : en hertz.
// La longueur d'une vague entière vaut deux fuseaux : 2 × 1 m ÷ nombre de fuseaux.
export function expressionDuProduit(fuseaux, cadence) {
  return "((2*(1_m))/" + fuseaux + ")*(" + cadence + "_Hz)";
}
export const ADMIS_DE_LA_FORMULE = [
  "Les unités ne démontrent pas la formule : elles disent quelle combinaison est possible. Le nombre caché devant vaut 1, comme dans l'épisode V2.",
  "La corde est supposée parfaitement souple, et ses mouvements petits."
];

// ---- Étape 9 : le défi -------------------------------------------------------------------------
export const QUESTION_DES_QUATRE_FUSEAUX = {
  demande: "À quelle cadence la corde se partagera-t-elle en quatre fuseaux ?",
  bonne: "200",
  reponses: [
    { id: "175", texte: "175 Hz", commentaire: "Un, deux, trois fuseaux : 50, 100, 150 Hz. Chaque fuseau de plus ajoute 50 Hz." },
    { id: "200", texte: "200 Hz", commentaire: "Oui : quatre fois 50 Hz. Tu ne l'as jamais essayée : vérifie." },
    { id: "250", texte: "250 Hz", commentaire: "250 Hz, ce serait pour cinq fuseaux. Chaque fuseau de plus ajoute 50 Hz." }
  ]
};
// Second temps du défi : quel poids faut-il pour que la corde entière (un seul fuseau)
// batte à 150 Hz ? Ce poids n'a jamais été essayé : c'est une vraie prévision.
export const CADENCE_VOULUE = 150;
// Ce que Giac reçoit : F = μ × (2 L f)², avec les unités. Résultat attendu : 90 N.
export const EXPRESSION_DE_LA_TENSION = "(1_(g/m))*(2*(1_m)*(150_Hz))^2";
export const TEXTE_CHEZ_SOI = "Chez toi : attache une corde à sauter à une poignée de porte, et tiens l'autre bout. Fais-la tourner doucement : un fuseau. Accélère jusqu'à en voir deux. Tu sentiras dans la main la cadence où la corde s'emballe.";

// ---- Étape 12 : la porte -----------------------------------------------------------------------
export const REPONSES_DE_LA_PORTE = [
  { id: "air", texte: "L'air porte une secousse, de proche en proche" },
  { id: "vide", texte: "Le son traverse tout, même le vide" },
  { id: "corde", texte: "Un petit morceau de corde s'envole jusqu'à l'oreille" }
];

// ---- Les valeurs, avec leur origine ------------------------------------------------------------

export function creerLongueur(metres = LONGUEUR) {
  return creerValeurAdmise({
    symbole: "L", nom: "longueur de corde qui vibre", nombre: metres, unite: "m", decimales: metres === LONGUEUR ? 0 : 1,
    detail: metres === LONGUEUR ? "Une corde d'un mètre : un choix du jeu." : "La corde est raccourcie de moitié par le chevalet."
  });
}
export function creerMasseParMetre() {
  return creerValeurAdmise({
    symbole: "\\mu", nom: "masse d'un mètre de corde", nombre: 1, unite: "g/m",
    detail: "La corde pèse un gramme pour un mètre : un choix du jeu."
  });
}
export function creerTension(newtons = TENSION) {
  return creerValeurAdmise({
    symbole: "F", nom: "poids qui tend la corde", nombre: newtons, unite: "N",
    detail: "Le poids accroché au bout de la corde : " + newtons + " N, soit à peu près le poids de " + (newtons / 10) + " kg."
  });
}

// Le nombre d'allers-retours par seconde de la corde pincée, mesuré pour le joueur.
export function creerFrequence(hertz) {
  return creerValeurLue({
    symbole: "f", nom: "nombre d'allers-retours de la corde par seconde", nombre: Math.round(hertz * 10) / 10, unite: "Hz", decimales: 1,
    detail: "Mesuré pour toi par l'application. « Hz » se lit : allers-retours par seconde."
  });
}

// Le nombre de fuseaux que montre la corde : on les compte.
export function creerFuseaux(nombre) {
  return creerValeurComptee({
    symbole: "n", nom: "nombre de fuseaux de la corde", nombre: nombre, unite: nombre > 1 ? "fuseaux" : "fuseau",
    detail: "Comptés sur le dessin de la corde."
  });
}

// La cadence de la main quand la corde s'emballe : c'est le joueur qui l'a réglée.
export function creerCadence(hertz) {
  return creerValeurLue({
    symbole: "f", nom: "cadence de la main quand la corde s'emballe", nombre: hertz, unite: "Hz",
    detail: "Lue sur le réglage de la cadence, au moment où le ventre est le plus haut."
  });
}

// La hauteur du plus grand ventre, lue sur le dessin.
export function creerVentre(millimetres) {
  return creerValeurLue({
    symbole: "h", nom: "hauteur du plus grand ventre", nombre: Math.round(millimetres * 10) / 10, unite: "mm", decimales: 1,
    detail: "Lue sur le dessin de la corde. La main, elle, ne bouge que d'un millimètre."
  });
}

// La longueur d'une vague entière : deux fuseaux.
export function creerLongueurDOnde(fuseaux) {
  const metres = Math.round(longueurDOnde(fuseaux.nombre, LONGUEUR) * 1000) / 1000;
  return creerValeurCalculee({
    // Number.isInteger : le nombre est-il entier ? Si oui (2 m, 1 m), on n'écrit pas de décimales.
    symbole: "\\lambda", nom: "longueur d'une vague entière sur la corde", nombre: metres, unite: "m", decimales: Number.isInteger(metres) ? 0 : 3,
    operation: "deux fuseaux : 2 × longueur de la corde ÷ nombre de fuseaux",
    parents: [creerLongueur(), fuseaux]
  });
}

// La célérité donnée par la formule, calculée par Giac avec les unités.
export function creerCelerite(metresParSeconde) {
  return creerValeurCalculee({
    symbole: "v", nom: "vitesse d'une secousse sur la corde, donnée par la formule", nombre: Math.round(metresParSeconde * 10) / 10, unite: "m/s", decimales: 0,
    operation: "racine de (F ÷ μ), calculé par Giac avec les unités",
    parents: [creerTension(), creerMasseParMetre()]
  });
}

// Le poids qu'il faut pour une cadence voulue, calculé par Giac.
export function creerTensionCalculee(newtons) {
  return creerValeurCalculee({
    symbole: "F", nom: "poids qu'il faut pour 150 Hz avec un seul fuseau", nombre: Math.round(newtons * 10) / 10, unite: "N", decimales: 0,
    operation: "μ × (2 × L × f)², calculé par Giac avec les unités",
    parents: [creerMasseParMetre(), creerLongueur()]
  });
}

// La longueur d'une vague multipliée par la cadence : le produit calculé par Giac.
export function creerProduit(longueurDeLaVague, cadence, metresParSeconde) {
  return creerValeurCalculee({
    symbole: "\\lambda \\times f", nom: "longueur de la vague multipliée par la cadence", nombre: Math.round(metresParSeconde * 10) / 10, unite: "m/s", decimales: 0,
    operation: "longueur de la vague × cadence, calculé par Giac avec les unités",
    parents: [longueurDeLaVague, cadence]
  });
}

// ---- Étape 10 : la trouvaille ------------------------------------------------------------------
// La corde à trois fuseaux, avec ses points immobiles et ses points les plus hauts.
// Les endroits sont donnés de 0 (la main) à 1 (le bout fixe).
export const CADENCE_DE_LA_TROUVAILLE = 150;
export const NOEUDS_A_MONTRER = [1 / 3, 2 / 3, 1];
export const VENTRES_A_MONTRER = [1 / 6, 1 / 2, 5 / 6];
