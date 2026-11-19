/*
  ÉPISODE 3a — LA DÉCLARATION DU CONCEPTEUR
  =========================================
  CADRAGE.md : « C'est le concepteur de l'activité qui choisit. Il déclare les valeurs de
  départ (lesquelles sont lues, lesquelles sont admises) et les lois qui les relient. »

  Ce fichier est cette déclaration pour l'épisode 3a, « Masse et raideur ». Tout ce qui
  est un CHOIX de conception est ici, et pas dispersé dans le code d'affichage.

  DÉCISIONS DE JÉRÔME (19 novembre 2026)
    - Le ressort souple de l'épisode 2 (4 N/m), avec des masses plus légères :
      25, 50, 75 et 100 g. Le point à 100 g redonne la période de l'épisode 2.
    - Un SECOND ressort, quatre fois plus raide (16 N/m) : la période est divisée par 2.
    - Le joueur mesure les quatre masses sur chaque ressort.
    - L'application chronomètre CINQ allers-retours (valeur LUE) ; la PÉRIODE est CALCULÉE
      en divisant par cinq. Cinq et non dix : l'épisode est plus court à rejouer.
    - Ni accroche historique, ni carte souvenir.
    - On redresse la courbe au graphique seulement : pas de formule en tuiles ici.

  Les valeurs marquées « PROPOSITION DE CLAUDE » sont à valider par Jérôme à l'essai.
*/
import { creerValeurLue, creerValeurAdmise, creerValeurCalculee, nombreEnLatex } from "../../lib/valeurs.js";
import { creerOscillateur, periode, amplitudeMaximale } from "../../lib/oscillateur.js";
import { lireChronometre } from "../../lib/temps.js";

// ---- Le montage ------------------------------------------------------------

// Les raideurs des deux ressorts, en newtons par mètre. Le premier est celui de
// l'épisode 2 ; le second est quatre fois plus raide.
export const RAIDEUR_SOUPLE = 4;
export const RAIDEUR_RAIDE = 16;
export const RAIDEURS = [RAIDEUR_SOUPLE, RAIDEUR_RAIDE];

// La position du bout de chaque ressort sur la règle quand il ne porte rien, en centimètres.
export const POSITION_A_VIDE = 6;

// Les quatre masses marquées, en grammes. On en suspend UNE à la fois.
// (Quatre masses de 25 g empilées ne tiendraient pas dans le dessin du montage.)
export const MASSES = [25, 50, 75, 100];

// L'oscillateur formé par un ressort et une masse.
//   raideur : 4 ou 16 (N/m) ;   masseEnGrammes : 25, 50, 75 ou 100.
export function creerOscillateurPour(raideur, masseEnGrammes) {
  return creerOscillateur({
    raideur: raideur, positionAVide: POSITION_A_VIDE, masseEnGrammes: masseEnGrammes
  });
}

// Le ressort est-il le plus raide des deux ? (Sert à le dessiner d'un trait plus épais.)
export function estRaide(raideur) {
  return raideur === RAIDEUR_RAIDE;
}

// ---- Les réglages des mesures ------------------------------------------------

// Combien d'allers-retours l'application chronomètre à chaque mesure.
export const NOMBRE_D_ALLERS_RETOURS = 5;

// PROPOSITION DE CLAUDE. L'écart au lâcher n'est PAS mesuré dans cet épisode : l'épisode 2
// a montré qu'il ne change pas la période. Le joueur tire librement, jusqu'à un maximum.

// Le plus grand écart permis, en centimètres, quand le ressort le supporte.
export const AMPLITUDE_MAX = 4;

// La marge gardée pour que le ressort reste étiré en haut de l'oscillation, en centimètres.
export const MARGE_D_AMPLITUDE = 0.5;

// Le plus grand écart permis pour un ressort et une masse donnés, en centimètres, calé au
// demi-centimètre. La masse ne doit pas remonter au-dessus de la position à vide : l'écart
// reste donc plus petit que l'allongement du ressort au repos.
//   4 N/m : 4 cm pour les quatre masses.
//   16 N/m : 1 cm pour 25 g ; 2,5 cm pour 50 g ; 4 cm pour 75 g et 100 g.
export function amplitudeMaxPour(raideur, masseEnGrammes) {
  const limite = amplitudeMaximale(creerOscillateurPour(raideur, masseEnGrammes)) - MARGE_D_AMPLITUDE;
  const calee = Math.floor(limite * 2) / 2;       // au demi-centimètre en dessous
  return Math.min(AMPLITUDE_MAX, calee);
}

// ---- Le pari de la scène 1 ----------------------------------------------------
// CADRAGE.md : « masse quadruplée, période inchangée, doublée ou quadruplée ? »

export const REPONSES_DU_PARI = [
  { id: "inchangee", texte: "Elle ne change pas" },
  { id: "doublee", texte: "Elle double" },
  { id: "quadruplee", texte: "Elle quadruple" }
];
export const BONNE_REPONSE_DU_PARI = "doublee";

// ---- Les fabriques de valeurs ----------------------------------------------
// Chaque fonction fabrique une valeur de l'épisode, avec son origine et la phrase
// qui sera montrée au joueur dans la fiche d'origine.

// Les symboles portent la masse en indice : t_{25}, T_{25}. Ceux du second ressort
// portent en plus un « prime » : t'_{25}, T'_{25}.
function symboleDe(lettre, raideur, masseEnGrammes) {
  return lettre + (estRaide(raideur) ? "'" : "") + "_{" + masseEnGrammes + "}";
}

// Le nom du ressort, pour les phrases : « ressort souple » ou « ressort raide ».
export function nomDuRessort(raideur) {
  return estRaide(raideur) ? "ressort raide" : "ressort souple";
}

// La masse suspendue : une valeur ADMISE, gravée par le fabricant.
export function creerMasse(masseEnGrammes) {
  return creerValeurAdmise({
    symbole: "m",
    nom: "masse suspendue",
    nombre: masseEnGrammes,
    unite: "g",
    decimales: 0,
    detail:
      "C'est la valeur gravée sur la masse par son fabricant. Nous ne l'avons pas pesée : " +
      "nous lui faisons confiance."
  });
}

// La durée de cinq allers-retours : une valeur LUE au chronomètre.
export function creerDuree(raideur, masseEnGrammes, nombre) {
  return creerValeurLue({
    symbole: symboleDe("t", raideur, masseEnGrammes),
    nom:
      "durée de " + NOMBRE_D_ALLERS_RETOURS + " allers-retours (" + masseEnGrammes + " g, " +
      nomDuRessort(raideur) + ")",
    nombre: nombre,
    unite: "s",
    decimales: 2,
    detail:
      "Lue au chronomètre de l'application, déclenché à l'instant du lâcher et arrêté " +
      "quand la masse revient pour la cinquième fois à son point de départ. Le " +
      "chronomètre affiche les centièmes de seconde."
  });
}

// La période : une valeur CALCULÉE, la durée de cinq allers-retours divisée par cinq.
//   resultat : { nombre, unite }, le résultat rendu par Giac.
export function creerPeriode(raideur, masseEnGrammes, duree, resultat) {
  const symbole = symboleDe("T", raideur, masseEnGrammes);
  const quotient = { nombre: resultat.nombre, unite: resultat.unite, decimales: 3 };
  return creerValeurCalculee({
    symbole: symbole,
    nom: "durée d'un aller-retour (" + masseEnGrammes + " g, " + nomDuRessort(raideur) + ")",
    nombre: resultat.nombre,
    unite: resultat.unite,
    decimales: 3,
    detail:
      "Un aller-retour est trop bref pour être chronométré seul avec précision. On en " +
      "chronomètre cinq, puis on divise la durée par cinq : l'erreur de lecture du " +
      "chronomètre est elle aussi divisée par cinq.",
    operation:
      symbole + " = \\dfrac{" + duree.symbole + "}{" + NOMBRE_D_ALLERS_RETOURS + "} = \\dfrac{" +
      nombreEnLatex(duree) + "}{" + NOMBRE_D_ALLERS_RETOURS + "} = " + nombreEnLatex(quotient),
    parents: [duree]
  });
}

// ---- Les redressements de la scène 2 ---------------------------------------------
// CADRAGE.md : « T en fonction de m donne une courbe. Trois boutons : √T, 1/T, T².
// Avec T², la courbe devient une droite. »
//
// Chaque redressement transforme la période T avant de la porter sur le graphique.
//   id        : son nom dans le programme ;
//   bouton    : le texte du bouton ;
//   enGiac    : fabrique le calcul envoyé à Giac, à partir de la période en écriture Giac ;
//   uniteGiac : l'unité demandée à Giac pour le résultat ;
//   unite     : la même unité, telle qu'elle est dessinée à l'écran ;
//   enLatex   : fabrique l'écriture de la grandeur, à partir du symbole de la période ;
//               avec « true » en second, elle met des parenthèses (pour un nombre et
//               son unité : on écrit (0,994 s)² et non 0,994 s²) ;
//   titreY, yMax, pasY : la légende et les graduations de l'axe vertical ;
//   droite    : true si ce redressement aligne les points (un seul le fait) ;
//   constat   : ce que le joueur lit quand il l'a essayé.
export const REDRESSEMENTS = [
  {
    id: "racine", bouton: "√T",
    enGiac: (T) => "sqrt(" + T + ")", uniteGiac: "s^0.5", unite: "s^{1/2}",
    enLatex: (T) => "\\sqrt{" + T + "}",
    titreY: "racine carrée de T", yMax: 1.2, pasY: 0.2,
    droite: false,
    constat:
      "Avec la racine carrée de T, c'est pire : les points s'écartent encore plus de la " +
      "droite. La courbe est toujours là, plus marquée qu'avant. Essaie autre chose."
  },
  {
    id: "inverse", bouton: "1/T",
    enGiac: (T) => "1/(" + T + ")", uniteGiac: "1/s", unite: "1/s",
    enLatex: (T) => "\\dfrac{1}{" + T + "}",
    titreY: "1 divisé par T (1/s)", yMax: 2.5, pasY: 0.5,
    droite: false,
    constat:
      "Avec 1 divisé par T, les points descendent quand la masse augmente : ils tournent " +
      "le dos à la droite. Ce n'est pas le bon outil. Essaie autre chose."
  },
  {
    id: "carre", bouton: "T²",
    enGiac: (T) => "(" + T + ")^2", uniteGiac: "s^2", unite: "s^2",
    enLatex: (T, entreParentheses = false) =>
      entreParentheses ? "\\left(" + T + "\\right)^{2}" : "{" + T + "}^{2}",
    titreY: "T au carré (s²)", yMax: 1.2, pasY: 0.2,
    droite: true,
    constat:
      "Avec T au carré, les quatre points se posent sur la droite qui part de l'origine. " +
      "La courbe est redressée : T² est proportionnel à la masse. Masse double, T² double."
  }
];

// Le redressement qui aligne les points : T au carré.
export const REDRESSEMENT_DROIT = REDRESSEMENTS.find((r) => r.droite);

// L'axe vertical du graphique quand on y porte la période elle-même.
export const AXE_DE_LA_PERIODE = { titreY: "un aller-retour T (s)", yMax: 1.2, pasY: 0.2 };

// L'axe horizontal : la masse suspendue, en grammes.
export const AXE_DE_LA_MASSE = { titreX: "masse suspendue (g)", xMax: 125, pasX: 25 };

// La période transformée par un redressement : une valeur CALCULÉE à partir de la période.
//   redressement : un des objets de la liste ci-dessus ;
//   laPeriode    : la période d'où l'on part ;
//   resultat     : { nombre }, le résultat rendu par Giac.
export function creerRedressee(redressement, laPeriode, resultat) {
  const symbole = redressement.enLatex(laPeriode.symbole);
  const valeur = { nombre: resultat.nombre, unite: redressement.unite, decimales: 3 };
  return creerValeurCalculee({
    symbole: symbole,
    nom: "la durée d'un aller-retour, transformée (bouton « " + redressement.bouton + " »)",
    nombre: resultat.nombre,
    unite: redressement.unite,
    decimales: 3,
    detail:
      "Ce nombre ne se mesure pas : il est calculé à partir de la durée d'un aller-retour. " +
      "On cherche la transformation qui aligne les points du graphique sur une droite.",
    operation:
      symbole + " = " + redressement.enLatex(nombreEnLatex(laPeriode), true) + " = " + nombreEnLatex(valeur),
    parents: [laPeriode]
  });
}

// Le calcul d'un redressement fait par JavaScript, pour le carnet simulé et les tests.
// Dans le jeu, c'est Giac qui le fait.
const CALCULS = {
  racine: (T) => Math.sqrt(T),
  inverse: (T) => 1 / T,
  carre: (T) => T * T
};
export function redresserSansGiac(redressement, laPeriode) {
  return creerRedressee(redressement, laPeriode,
    { nombre: arrondir(CALCULS[redressement.id](laPeriode.nombre), 3) });
}

// ---- Les flèches de la scène 3 (PROPOSITIONS DE CLAUDE) ------------------------
// CADRAGE.md : « à force égale, la vitesse d'une masse lourde change plus lentement ;
// un ressort plus raide donne une force plus grande. »

// De combien les deux masses comparées sont écartées de leur position de repos, en cm.
// Le même écart des deux côtés : c'est ce qui rend la comparaison juste.
export const ECART_DES_FLECHES = 2;

// Première comparaison : le même ressort (souple), une masse légère et une masse lourde.
export const DUO_DES_MASSES = {
  gauche: { raideur: RAIDEUR_SOUPLE, masse: 25 },
  droite: { raideur: RAIDEUR_SOUPLE, masse: 100 }
};

// Seconde comparaison : la même masse, le ressort souple et le ressort raide.
export const DUO_DES_RESSORTS = {
  gauche: { raideur: RAIDEUR_SOUPLE, masse: 100 },
  droite: { raideur: RAIDEUR_RAIDE, masse: 100 }
};

// L'échelle des flèches de force : combien de centimètres de règle pour un newton.
// À 2 cm de la position de repos, le ressort souple ramène avec 0,08 N : une flèche de
// 2,4 cm. Le ressort raide ramène avec 0,32 N : une flèche de 9,6 cm.
export const ECHELLE_DES_FORCES = 30;

// L'échelle des flèches de vitesse : combien de centimètres de règle pour un centimètre
// par seconde. La plus grande vitesse de la scène est d'environ 25 cm/s : 3,8 cm.
export const ECHELLE_DES_VITESSES = 0.15;

// La question posée avant de lâcher les deux masses de la première comparaison.
export const REPONSES_DES_MASSES = [
  { id: "legere", texte: "La masse légère" },
  { id: "lourde", texte: "La masse lourde" },
  { id: "pareil", texte: "Les deux pareil" }
];
export const BONNE_REPONSE_DES_MASSES = "legere";

// ---- La porte --------------------------------------------------------------------
// CADRAGE.md : « Peut-on prévoir la période sans la mesurer ? » Le joueur parie ; la
// réponse est le sujet de l'épisode 3b.
export const REPONSES_DE_LA_PORTE = [
  { id: "oui", texte: "Oui, avec la masse et la raideur" },
  { id: "masse", texte: "Oui, la masse suffit" },
  { id: "non", texte: "Non, il faut toujours mesurer" }
];

// ---- Ce que l'épisode admet ----------------------------------------------------
// Règle du cadrage : « ce qui est admis est dit ». Cette liste est montrée au joueur.

export const ADMIS_DU_MONTAGE = [
  "Ici, pas de frottement : une fois lâchée, la masse oscille sans jamais ralentir. Un vrai ressort finit par s'arrêter.",
  "Ici, le ressort ne pèse rien.",
  "Les deux ressorts obéissent à la loi de l'épisode 1 : leur force est proportionnelle à leur allongement.",
  "Chaque masse marquée fait bien ce qui est gravé dessus : 25, 50, 75 ou 100 g.",
  "L'écart au lâcher ne change pas la période : c'est ce que l'épisode 2 a montré. On ne le mesure donc plus."
];

// Ce que la scène 2 admet en plus, au moment où la droite passe par l'origine.
// PARCOURS-OSCILLATEUR.md : « avec un vrai ressort, la droite T² en fonction de m ne passe
// pas par l'origine, parce que le ressort a lui-même une masse. »
export const ADMIS_DU_REDRESSEMENT = [
  "Ici, le ressort ne pèse rien : c'est pour cela que la droite passe exactement par l'origine. Avec un vrai ressort, qui a lui-même une masse, elle passerait un peu au-dessus.",
  "Ici, pas de frottement, et un chronomètre parfait : les points tombent sur la droite sans se disperser.",
  "Les deux ressorts obéissent à la loi de l'épisode 1 : leur force est proportionnelle à leur allongement."
];

// Ce que la scène 3 admet.
export const ADMIS_DES_FLECHES = [
  "La force de rappel est la somme du poids et de la force du ressort. Dans l'épisode 1, tu as vu qu'elle ne dépend que de l'écart à la position de repos et de la raideur.",
  "La relation entre la force, la masse et le changement de vitesse est donnée ici comme un constat : elle n'est pas démontrée.",
  "Ici, pas de frottement ; le ressort ne pèse rien.",
  "Les flèches sont dessinées à côté des masses pour rester lisibles."
];

// ---- Passer d'une scène à l'autre -------------------------------------------

// Rend les mesures faites sur un ressort, rangées de la masse la plus légère à la plus lourde.
export function mesuresDuRessort(mesures, raideur) {
  return mesures
    .filter((m) => m.raideur === raideur)
    .sort((a, b) => a.masse.nombre - b.masse.nombre);
}

// Arrondit un nombre à tant de décimales, pour effacer les miettes de calcul de l'ordinateur.
function arrondir(nombre, decimales) {
  return Number(nombre.toFixed(decimales));
}

// Ce que le joueur lit au chronomètre pour un ressort et une masse : la durée de cinq
// allers-retours, en secondes, au centième. (Sert aux tests et au carnet simulé.)
export function dureeLue(raideur, masseEnGrammes) {
  return lireChronometre(NOMBRE_D_ALLERS_RETOURS * periode(creerOscillateurPour(raideur, masseEnGrammes)));
}

// RACCOURCI DE DÉVELOPPEMENT. Rend le carnet qu'un joueur obtient en jouant les scènes 1
// et 2 sans se tromper : le bon pari, et les huit mesures. Il sert uniquement à ouvrir
// directement une étape de l'épisode pendant le développement (voir src/App.svelte).
// Les calculs sont faits ici par JavaScript ; dans le jeu, c'est Giac qui les fait.
export function carnetSimule() {
  const mesures = [];
  for (const raideur of RAIDEURS) {
    for (const masseEnGrammes of MASSES) {
      const duree = creerDuree(raideur, masseEnGrammes, dureeLue(raideur, masseEnGrammes));
      const laPeriode = creerPeriode(raideur, masseEnGrammes, duree,
        { nombre: arrondir(duree.nombre / NOMBRE_D_ALLERS_RETOURS, 3), unite: "s" });
      // À la fin de la scène 2, chaque mesure porte aussi le carré de sa période.
      mesures.push({
        raideur: raideur, masse: creerMasse(masseEnGrammes), duree: duree, periode: laPeriode,
        carre: redresserSansGiac(REDRESSEMENT_DROIT, laPeriode)
      });
    }
  }
  return { pari: REPONSES_DU_PARI.find((r) => r.id === BONNE_REPONSE_DU_PARI), mesures: mesures };
}
