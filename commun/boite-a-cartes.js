/*
  LA RÉVISION : LA BOÎTE À CARTES
  ===============================
  (16 décembre 2026, REVISION.md, tranche A1 ; rangée dans commun/ avec la tranche A3, pour que
  la page du parent compte avec la même règle que le jeu.) Chaque carte gagnée revient poser sa question,
  à intervalles croissants : demain, dans trois jours, dans une semaine, dans trois semaines.
  L'enfant retourne la carte et dit lui-même s'il savait.

  C'est la boîte à cartes des écoliers (la boîte de Leitner) : quatre cases. Une carte qu'on
  savait avance d'une case, et on la revoit plus tard. Une carte oubliée revient à la
  première case, et on la revoit demain.

      case 0 : gagnée, pas encore sue en révision   → on la revoit 1 jour après
      case 1 : sue une fois                         → 3 jours après
      case 2 : sue deux fois                        → 7 jours après
      case 3 : sue trois fois                       → 21 jours après
      case 4 : sue quatre fois : ACQUISE. Elle ne revient plus.

  DES FAITS, JAMAIS UN ÉTAT. Ce fichier ne garde rien et n'écrit rien : la case d'une carte
  et sa prochaine date se RECALCULENT en relisant le journal (commun/journal.js) :
      - le jour où la carte a été gagnée : une carte de l'océan est gagnée quand son étape
        est traversée, son identifiant est donc le nom de l'étape ("boite1") ;
      - puis la suite de ses faits « carte-revisee », chacun avec sa réponse.
  Deux appareils, le jeu sans réseau, un journal repris : tout marche sans rien ajouter,
  parce que c'est le journal qui porte.

  LE JOUR se compte à l'heure de l'appareil, de minuit à minuit. Une carte revue le 17 à
  18 h est due « demain » dès le 18 à 0 h, pas le 18 à 18 h.

  Ce fichier ne contient que des fonctions pures : l'heure lui est passée en paramètre. On
  peut ainsi tout essayer sans navigateur (jeu-physique/src/revision/boite.test.js).
*/
import {
  ETAPE_TRAVERSEE, CARTE_GAGNEE, CARTE_REVISEE, SU, OUBLIE,
  depuisLeDernierEffacement, jourLocal,
} from "./journal.js";

// Dans combien de jours on revoit une carte, selon sa case. Décision du 18 novembre 2026
// (CONNAISSANCES-ET-MEMOIRE.md § 5.5) : demain, trois jours, une semaine, trois semaines.
export const INTERVALLES = [1, 3, 7, 21];
// La case d'une carte acquise : une de plus que la dernière.
export const CASE_ACQUISE = INTERVALLES.length;
// Combien de cartes on propose par jour, au plus. Un enfant qui gagne vingt cartes dans la
// journée ne doit pas en recevoir vingt le lendemain : le reste attend.
export const LIMITE_PAR_JOUR = 10;

// Minuit, à l'heure de l'appareil, « jours » jours après le jour de cet instant.
// new Date(année, mois, jour) fabrique un minuit local ; un jour qui dépasse la fin du mois
// passe tout seul au mois suivant, et un changement d'heure ne décale rien.
function minuitApres(instant, jours) {
  const date = new Date(instant);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + jours);
}

// L'état d'une carte, d'après les faits QUI COMPTENT (ceux d'après le dernier « Tout
// effacer »), du plus ancien au plus récent. Voir etatDeLaCarte, qui explique ce qu'on rend.
function etatDepuis(actuels, carte, maintenant) {
  const gain = actuels.find((fait) => (fait.fait === ETAPE_TRAVERSEE || fait.fait === CARTE_GAGNEE) && fait.sur === carte) ?? null;
  // Une carte qui n'est pas gagnée ne se révise pas.
  if (gain === null) return { case: 0, prochaine: null, acquise: false, derniere: null, due: false };

  // Ses révisions, après le gain. Si elle a été révisée deux fois le même jour (sur deux
  // appareils sans réseau, par exemple), seule la DERNIÈRE réponse du jour compte : les deux
  // faits restent dans le journal, c'est la vue qui choisit.
  const parJour = new Map();
  for (const fait of actuels) {
    if (fait.fait === CARTE_REVISEE && fait.sur === carte && fait.quand > gain.quand) parJour.set(jourLocal(fait.quand), fait);
  }

  let rang = 0;           // la case
  let derniere = null;    // le dernier fait de révision qui a compté
  for (const fait of parJour.values()) {
    if (rang === CASE_ACQUISE) break;                 // une carte acquise ne bouge plus
    if (fait.resultat === SU) rang += 1;              // « je savais » : une case de plus
    else if (fait.resultat === OUBLIE) rang = 0;      // « je ne savais plus » : retour à la première
    // « à moitié » : elle reste dans sa case, et on repart de ce jour-là.
    derniere = fait;
  }

  const acquise = rang === CASE_ACQUISE;
  // La prochaine date : minuit du jour du dernier fait (la dernière révision, ou le gain),
  // plus l'intervalle de la case.
  const prochaine = acquise ? null : minuitApres((derniere ?? gain).quand, INTERVALLES[rang]);
  return { case: rang, prochaine, acquise, derniere, due: prochaine !== null && prochaine <= maintenant };
}

/**
 * Où en est une carte dans la boîte.
 * Reçoit : faits      : le journal, du plus ancien au plus récent ;
 *          carte      : l'identifiant de la carte ("boite1") ;
 *          maintenant : l'heure de l'appareil (une Date).
 * Renvoie : { case, prochaine, acquise, derniere, due }
 *   case      : 0 à 4 (voir l'en-tête). 0 : gagnée, pas encore sue en révision ;
 *   prochaine : le minuit à partir duquel on la revoit (une Date), ou null si elle est
 *               acquise ou pas gagnée ;
 *   acquise   : vrai après la quatrième réussite ;
 *   derniere  : le dernier fait de révision qui a compté, ou null ;
 *   due       : vrai si elle est à revoir aujourd'hui (ou l'était avant : une carte due
 *               hier et pas revue est due aujourd'hui, sans retard compté).
 */
export function etatDeLaCarte(faits, carte, maintenant) {
  return etatDepuis(depuisLeDernierEffacement(faits), carte, maintenant);
}

/**
 * Les cartes à revoir aujourd'hui.
 * Reçoit : faits         : le journal ;
 *          cartesGagnees : les identifiants des cartes gagnées (cartesGagnees d'ocean.js) ;
 *          maintenant    : l'heure de l'appareil (une Date) ;
 *          limite        : combien de cartes par jour, au plus.
 * Renvoie : la liste des identifiants dus aujourd'hui ou avant, celles qui attendent depuis
 *           le plus longtemps d'abord, coupée à la limite.
 * LA LIMITE VAUT POUR LA JOURNÉE : les cartes déjà revues aujourd'hui comptent. Sans cela,
 * dix cartes revues en appelleraient dix autres aussitôt, et la limite ne limiterait rien.
 */
export function cartesDuJour(faits, cartesGagnees, maintenant, limite = LIMITE_PAR_JOUR) {
  const actuels = depuisLeDernierEffacement(faits);
  const aujourdHui = jourLocal(maintenant);
  const gagnees = new Set(cartesGagnees);
  const dejaRevues = new Set(
    actuels.filter((fait) => fait.fait === CARTE_REVISEE && gagnees.has(fait.sur) && jourLocal(fait.quand) === aujourdHui).map((fait) => fait.sur),
  );
  const dues = [...gagnees]
    .map((carte) => ({ carte, etat: etatDepuis(actuels, carte, maintenant) }))
    .filter(({ etat }) => etat.due)
    // « sort » garde l'ordre d'arrivée des cartes qui ont la même date.
    .sort((a, b) => a.etat.prochaine - b.etat.prochaine)
    .map(({ carte }) => carte);
  return dues.slice(0, Math.max(0, limite - dejaRevues.size));
}

/**
 * La phrase qui dit la suite, après une réponse, sans juger.
 * Reçoit : l'état de la carte APRÈS la réponse (etatDeLaCarte).
 * Renvoie : « On la revoit demain. », « On la revoit dans trois jours. »…
 */
export function phraseDeLaSuite(etat) {
  if (etat.acquise) return "Acquise : elle ne reviendra que si tu la rappelles.";
  const PHRASES = { 1: "demain", 3: "dans trois jours", 7: "dans une semaine", 21: "dans trois semaines" };
  const jours = INTERVALLES[etat.case];
  return "On la revoit " + (PHRASES[jours] ?? "dans " + jours + " jours") + ".";
}
