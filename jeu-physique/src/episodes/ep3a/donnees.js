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

// ---- Ce que l'épisode admet ----------------------------------------------------
// Règle du cadrage : « ce qui est admis est dit ». Cette liste est montrée au joueur.

export const ADMIS_DU_MONTAGE = [
  "Ici, pas de frottement : une fois lâchée, la masse oscille sans jamais ralentir. Un vrai ressort finit par s'arrêter.",
  "Ici, le ressort ne pèse rien.",
  "Les deux ressorts obéissent à la loi de l'épisode 1 : leur force est proportionnelle à leur allongement.",
  "Chaque masse marquée fait bien ce qui est gravé dessus : 25, 50, 75 ou 100 g.",
  "L'écart au lâcher ne change pas la période : c'est ce que l'épisode 2 a montré. On ne le mesure donc plus."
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
      mesures.push({
        raideur: raideur, masse: creerMasse(masseEnGrammes), duree: duree, periode: laPeriode
      });
    }
  }
  return { pari: REPONSES_DU_PARI.find((r) => r.id === BONNE_REPONSE_DU_PARI), mesures: mesures };
}
