/*
  L'ÎLE « LES PARENTHÈSES » : LE LIEN ENTRE LA CARTE ET L'APPLI DE LA FAMILLE
  ==========================================================================
  Décision de Jérôme du 27 novembre 2026 : le calcul algébrique de l'appli de la famille a
  son île sur la carte du jeu. Onze étapes, une par compétence.

  Les autres îles ont un écran par étape, dans ce jeu. Celle-ci, non : ses étapes se
  jouent dans l'appli qui a ouvert le jeu, l'HÔTE (voir lib/hote.js). Ce fichier relie
  chaque étape ("p5") au nom de sa compétence chez l'hôte ("IR_CARRE_PLUS").

  DEUX RÈGLES EN DÉCOULENT, les mêmes que pour l'île du laboratoire (laboratoire.js).
  1. Une étape est « traversée » (dorée) quand l'hôte tient sa compétence pour acquise.
     La carte ne tient AUCUN second compte : elle lit ce que dit l'hôte. Le carnet du jeu
     ne range donc jamais ces étapes parmi les étapes traversées, et « tout effacer » dans
     le jeu ne les touche pas. Il n'en retient qu'une chose : la dernière étape choisie,
     pour y reposer le pion au retour. Cette note ne dore rien.
  2. Toucher une étape ouvre chez l'hôte l'atelier de sa compétence (App.svelte).

  Sans hôte (dans l'APK, ou le jeu ouvert seul), l'île est dessinée mais ne se joue pas.

  Logique pure : rien ici ne touche à l'écran ni au réseau. Vérifié par parentheses.test.js.
*/
import { LIGNES } from "./episodes.js";

// Le nom, chez l'hôte, de la compétence de chaque étape. Cette table est le contrat avec
// l'appli de la famille : sa porte (« /?geste=DIST ») et son suivi parlent avec ces noms.
const GESTE_DE = {
  p1: "DIST",              // la distributivité
  p2: "SIGNE",             // le signe devant la parenthèse
  p3: "DOUBLE",            // la double distributivité
  p4: "FACT_COMMUN",       // le facteur commun
  p5: "IR_CARRE_PLUS",     // (a + b)²
  p6: "IR_CARRE_MOINS",    // (a − b)²
  p7: "IR_DIFF",           // (a + b)(a − b)
  p8: "RECO",              // reconnaître une identité
  p9: "COMPOSE",           // factoriser une expression composée
  p10: "PRODUIT_NUL",      // l'équation produit nul
  p11: "CANONIQUE",        // la forme canonique
};

/*
  Les onze étapes, dans l'ordre de la ligne. Pour chacune :
    id    : son nom sur la carte du jeu, "p5" ;
    geste : le nom de sa compétence chez l'hôte, "IR_CARRE_PLUS".
*/
export const ETAPES_DES_PARENTHESES = LIGNES.find((ligne) => ligne.cle === "parentheses").episodes.map((episode) => ({
  id: episode.id,
  geste: GESTE_DE[episode.id],
}));

/**
  La compétence d'une étape de l'île.
  Reçoit : le nom d'une étape ("p5"), ou n'importe quoi d'autre.
  Renvoie : le nom de la compétence chez l'hôte ("IR_CARRE_PLUS") ; null si ce n'est pas
            une étape de cette île.
*/
export function gesteDeLEtape(id) {
  return ETAPES_DES_PARENTHESES.find((etape) => etape.id === id)?.geste ?? null;
}

/**
  L'étape d'une compétence (« DIST » → « p1 », 23/12/2026 : les adresses anciennes « ?geste=DIST »).
  Reçoit : le nom d'une compétence. Renvoie : l'étape, ou null.
*/
export function etapeDuGeste(geste) {
  return ETAPES_DES_PARENTHESES.find((etape) => etape.geste === geste)?.id ?? null;
}

/**
  Vrai si ce nom est celui d'une étape de l'île des parenthèses.
  Reçoit : un nom d'étape. Renvoie : un booléen.
*/
export function estUneEtapeDesParentheses(id) {
  return gesteDeLEtape(id) !== null;
}

/**
  Les étapes dorées de l'île : celles dont l'hôte a validé la compétence.
  Reçoit : la dernière lecture de l'hôte ({ validees, comptes }, voir lib/hote.js), ou null.
  Renvoie : la liste de leurs noms, dans l'ordre du sentier : ["p1", "p2", "p5"].
*/
export function etapesDorees(lecture) {
  if (lecture === null) return [];
  return ETAPES_DES_PARENTHESES.filter((etape) => lecture.validees.includes(etape.geste)).map((etape) => etape.id);
}

/**
  Tout ce qui est traversé, île des parenthèses comprise.
  Reçoit : traverses : ce que le jeu compte déjà comme traversé (carnet et laboratoire) ;
           lecture   : la dernière lecture de l'hôte, ou null.
  Renvoie : une nouvelle liste. Pour l'île, seul l'hôte décide : une étape de l'île qui
            traînerait dans la première liste est retirée, puis les étapes dorées sont
            ajoutées.
*/
export function traversesAvecLesParentheses(traverses, lecture) {
  return [...traverses.filter((nom) => !estUneEtapeDesParentheses(nom)), ...etapesDorees(lecture)];
}

/**
  La phrase qui dit un compte de réponses.
  Reçoit : { justes, sur } : le nombre de réponses justes parmi les dernières (sur ≥ 1).
  Renvoie : « 7 réussites sur tes 10 dernières réponses ».
*/
export function phraseDuCompte({ justes, sur }) {
  const debut = justes === 0 ? "Pas encore de réussite" : justes === 1 ? "1 réussite" : justes + " réussites";
  return debut + (sur === 1 ? " sur ta première réponse" : " sur tes " + sur + " dernières réponses");
}

/**
  Où en est le joueur sur une étape qui n'est pas encore dorée.
  Reçoit : le nom d'une étape et la dernière lecture de l'hôte (ou null).
  Renvoie : la phrase du compte ; null si l'étape est dorée, si elle n'a pas encore de
            réponse, si elle n'est pas de cette île, ou s'il n'y a pas de lecture.
*/
export function compteDeLEtape(id, lecture) {
  const geste = gesteDeLEtape(id);
  if (geste === null || lecture === null || lecture.validees.includes(geste)) return null;
  return Object.hasOwn(lecture.comptes, geste) ? phraseDuCompte(lecture.comptes[geste]) : null;
}
