// client/js/journal-du-jeu.js — le journal du jeu de sciences, lu par la page du parent.
//
// Rôle : le jeu de sciences dépose dans l'appli un JOURNAL par enfant : une liste
// de faits datés (« étape parts1 traversée », « carte Ox gagnée », « parcours
// effacé »). Le serveur la garde sans la comprendre (outils/journal-du-jeu.js).
// Ici, on la LIT pour le parent : où en est l'enfant, quand son appareil a déposé
// pour la dernière fois, ce qu'il a fait récemment.
//
// Fonctions pures : aucune ne touche à la page ni au réseau. client/js/parent.js
// les appelle et affiche le résultat. Vérifié par test/journal-du-jeu-parent.test.js.
//
// Ce fichier relit le journal COMME LE JEU le relit : même ordre des faits, même
// règle après un « Tout effacer ». Depuis la réunion des deux dépôts (04/12/2026),
// ces règles sont écrites une seule fois, dans commun/journal.js à la racine du
// dépôt, et importées ici comme dans le jeu.
//
// L'ADRESSE « ../../../commun/… » se lit de deux façons, et tombe juste les deux fois :
//   - dans les tests (Node), c'est un chemin de fichier : de client/js/ on remonte
//     jusqu'à la racine du dépôt, puis on entre dans commun/ ;
//   - dans le navigateur, cette page est servie à /js/journal-du-jeu.js. On ne remonte
//     pas plus haut que la racine d'un site : l'adresse devient /commun/journal.js,
//     que serveur.js sert justement là.
//
// LES TITRES. Le journal nomme une étape par son nom de programme (« air1 »). Le
// jeu connaît son titre (« Le verre retourné ») : il l'écrit pour nous dans
// commun/titres-du-jeu.js. Les fonctions d'ici reçoivent cette liste en paramètre ;
// c'est parent.js qui va la chercher.

import {
  ETAPE_TRAVERSEE, CARTE_GAGNEE, PARCOURS_EFFACE, CARTE_REVISEE, SU, A_MOITIE, OUBLIE, ETAPE_EN_CONSTRUCTION,
  duPlusAncienAuPlusRecent, depuisLeDernierEffacement, jourLocal,
} from '../../../commun/journal.js';
// La boîte à cartes de la révision : la même règle que dans le jeu (tranche A3, 16/12/2026).
import { cartesDuJour } from '../../../commun/boite-a-cartes.js';

/** Ce que l'enfant a répondu à une révision, avec les mots de ses trois boutons. */
const REPONSES = { [SU]: 'je savais', [A_MOITIE]: 'à moitié', [OUBLIE]: 'je ne savais plus' };

/** Combien de faits la page montre dans sa liste, au plus : les plus récents. */
export const FAITS_MONTRES = 20;

/** Vrai si la valeur ressemble assez à un fait pour être lue : un objet avec une date et une sorte. */
export function estLisible(valeur) {
  return typeof valeur === 'object' && valeur !== null
    && typeof valeur.id === 'string' && typeof valeur.quand === 'string' && typeof valeur.fait === 'string';
}

/** Les sujets (« sur ») des faits d'une sorte, sans doublon, dans l'ordre de leur première venue. */
function sujetsDe(faits, sorte) {
  return [...new Set(faits.filter((fait) => fait.fait === sorte && typeof fait.sur === 'string').map((fait) => fait.sur))];
}

/**
 * Le titre que le jeu donne à une étape ou à une carte.
 * Reçoit : sorte  : la sorte du fait (« etape-traversee », « carte-gagnee ») ;
 *          sur    : le nom de programme de l'étape ou de la carte (« air1 ») ;
 *          titres : la liste du jeu, { etapes: { air1: '…' }, cartes: { … } }.
 * Renvoie : le titre, ou null si le jeu de ce dépôt ne connaît pas ce nom.
 * Object.hasOwn : on ne lit que ce qui est ÉCRIT dans la liste. Sans cela, une étape
 * nommée « toString » recevrait pour titre une fonction du langage.
 */
function titreDuSujet(sorte, sur, titres) {
  const liste = sorte === ETAPE_TRAVERSEE ? titres?.etapes : sorte === CARTE_GAGNEE ? titres?.cartes : null;
  if (typeof liste !== 'object' || liste === null || typeof sur !== 'string') return null;
  return Object.hasOwn(liste, sur) && typeof liste[sur] === 'string' ? liste[sur] : null;
}

/**
 * Le nom à montrer au parent pour une étape ou une carte.
 * Reçoit : la sorte du fait, le nom de programme, la liste des titres du jeu.
 * Renvoie : le titre entre guillemets (« Le verre retourné ») ; ou, si le jeu ne
 *           connaît pas ce nom, le nom de programme tel quel (air1).
 */
export function nomDuSujet(sorte, sur, titres = null) {
  const titre = titreDuSujet(sorte, sur, titres);
  return titre === null ? sur : `« ${titre} »`;
}

/**
 * La phrase qui dit un fait.
 * Reçoit : un fait du journal ; la liste des titres du jeu (sans elle, les noms de
 *          programme sont montrés tels quels).
 * Renvoie : « étape « Le verre retourné » traversée », « carte « EAU » gagnée »,
 *           « parcours effacé » ; pour une sorte que cette page ne connaît pas encore
 *           (le jeu en ajoutera), la sorte et son sujet, tels quels : « quiz-fini : air ».
 */
export function phraseDuFait(fait, titres = null) {
  if (fait.fait === ETAPE_TRAVERSEE) return `étape ${nomDuSujet(fait.fait, fait.sur, titres)} traversée`;
  if (fait.fait === CARTE_GAGNEE) return `carte ${nomDuSujet(fait.fait, fait.sur, titres)} gagnée`;
  if (fait.fait === PARCOURS_EFFACE) return 'parcours effacé';
  // Une révision (16/12/2026) : la carte d'une île porte le nom de son étape, d'où le titre
  // cherché parmi les étapes. La réponse est celle de l'enfant : personne ne l'a vérifiée.
  if (fait.fait === CARTE_REVISEE && Object.hasOwn(REPONSES, fait.resultat)) {
    return `carte ${nomDuSujet(ETAPE_TRAVERSEE, fait.sur, titres)} révisée : ${REPONSES[fait.resultat]}`;
  }
  // Une étape en construction touchée sur la carte (19/12/2026, V2-F).
  if (fait.fait === ETAPE_EN_CONSTRUCTION && typeof fait.sur === 'string') return `étape ${nomDuSujet(ETAPE_TRAVERSEE, fait.sur, titres)} touchée, en construction`;
  return typeof fait.sur === 'string' ? `${fait.fait} : ${fait.sur}` : fait.fait;
}

/**
 * Résume le journal d'un enfant pour la page du parent.
 * Reçoit : la liste des faits rendue par GET /api/parent/journal/:eleve ;
 *          la liste des titres du jeu (commun/titres-du-jeu.js), ou rien.
 * Renvoie : {
 *   vide             : vrai si rien n'a été déposé ;
 *   etapes, cartes   : les étapes traversées et les cartes gagnées DEPUIS le dernier
 *                      « Tout effacer » (c'est ce que l'enfant voit dans son jeu),
 *                      par leur nom de programme ;
 *   nomsDesEtapes, nomsDesCartes : les mêmes, dans le même ordre, par leur titre ;
 *   inconnus         : parmi elles, les noms que le jeu de ce dépôt ne connaît pas.
 *                      Le serveur range ce qu'on lui dépose sans savoir ce qu'est une
 *                      étape : un nom inconnu vient d'un jeu plus récent que cette
 *                      page, ou d'un fait qui n'a pas été écrit par le jeu ;
 *   dernierDepot     : l'heure d'arrivée la plus récente (celle du serveur), ou null ;
 *   appareils        : sur combien d'appareils ces faits ont été écrits ;
 *   effacements      : combien de fois le parcours a été effacé ;
 *   dernierEffacement: la date du dernier, ou null ;
 *   recents          : les FAITS_MONTRES derniers faits, le plus récent d'abord, chacun
 *                      { quand, phrase, reprise }. « reprise » : le fait a été reconstitué
 *                      à partir d'un ancien enregistrement, sa date est celle de la reprise.
 * }
 */
export function resumeDuJournal(faits, titres = null) {
  const lus = (Array.isArray(faits) ? faits : []).filter(estLisible).sort(duPlusAncienAuPlusRecent);
  const effacements = lus.filter((fait) => fait.fait === PARCOURS_EFFACE);
  // Ce qui compte aujourd'hui : ce qui vient après le dernier « parcours effacé ».
  const actuels = depuisLeDernierEffacement(lus);
  const etapes = sujetsDe(actuels, ETAPE_TRAVERSEE);
  const cartes = sujetsDe(actuels, CARTE_GAGNEE);
  // Les heures d'arrivée s'écrivent comme les dates : la plus grande est la plus récente.
  const arrivees = lus.map((fait) => fait.recu).filter((recu) => typeof recu === 'string').sort();
  return {
    vide: lus.length === 0,
    etapes,
    cartes,
    nomsDesEtapes: etapes.map((sur) => nomDuSujet(ETAPE_TRAVERSEE, sur, titres)),
    nomsDesCartes: cartes.map((sur) => nomDuSujet(CARTE_GAGNEE, sur, titres)),
    inconnus: [
      ...etapes.filter((sur) => titreDuSujet(ETAPE_TRAVERSEE, sur, titres) === null),
      ...cartes.filter((sur) => titreDuSujet(CARTE_GAGNEE, sur, titres) === null),
    ],
    dernierDepot: arrivees.length > 0 ? arrivees[arrivees.length - 1] : null,
    appareils: new Set(lus.map((fait) => fait.appareil).filter((appareil) => typeof appareil === 'string')).size,
    effacements: effacements.length,
    dernierEffacement: effacements.length > 0 ? effacements[effacements.length - 1].quand : null,
    recents: lus.slice(-FAITS_MONTRES).reverse().map((fait) => ({ quand: fait.quand, phrase: phraseDuFait(fait, titres), reprise: fait.reprise === true })),
  };
}

/**
 * Toutes les cartes gagnées par un enfant, comptées ensemble (16/12/2026).
 * Reçoit : faits    : la liste rendue par GET /api/parent/journal/:eleve ;
 *          titres   : la liste des titres du jeu : « revisables » (les étapes qui ont une
 *                     carte de l'océan) et « parentheses » (les compétences de l'île des
 *                     parenthèses) ;
 *          validees : les compétences validées dans l'appli (progression.validees,
 *                     { DIST: '2026-12-01T…', … }), ou rien.
 * Renvoie : { ocean, chimiodex, parentheses, total }. Trois albums, trois règles :
 *   ocean       : une carte par étape traversée qui en a une ;
 *   chimiodex   : une carte par fait « carte gagnée » du laboratoire ;
 *   parentheses : une carte par compétence de l'île validée dans l'appli.
 * Les deux premiers se comptent depuis le dernier « Tout effacer » ; une compétence
 * validée, elle, ne se perd jamais.
 * La page n'en montre que le total : le détail par album attend le tableau de bord (V2-F).
 */
export function cartesGagneesEnTout(faits, titres = null, validees = null) {
  const lus = (Array.isArray(faits) ? faits : []).filter(estLisible).sort(duPlusAncienAuPlusRecent);
  const actuels = depuisLeDernierEffacement(lus);
  const revisables = new Set(Array.isArray(titres?.revisables) ? titres.revisables : []);
  const ocean = sujetsDe(actuels, ETAPE_TRAVERSEE).filter((etape) => revisables.has(etape)).length;
  const chimiodex = sujetsDe(actuels, CARTE_GAGNEE).length;
  // Object.hasOwn : seulement ce qui est écrit dans la progression de l'enfant.
  const acquis = typeof validees === 'object' && validees !== null && !Array.isArray(validees) ? validees : {};
  const parentheses = (Array.isArray(titres?.parentheses) ? titres.parentheses : []).filter((geste) => Object.hasOwn(acquis, geste)).length;
  return { ocean, chimiodex, parentheses, total: ocean + chimiodex + parentheses };
}

/**
 * La ligne de la page du parent : « 12 cartes gagnées. », « 1 carte gagnée. », « Aucune carte gagnée. »
 * Reçoit : ce que rend cartesGagneesEnTout. Renvoie : la phrase.
 */
export function phraseDesCartes({ total }) {
  if (total === 0) return 'Aucune carte gagnée.';
  return `${total} ${total > 1 ? 'cartes gagnées' : 'carte gagnée'}.`;
}

/**
 * La ligne des cartes de la page du parent, ou rien.
 * Reçoit : les faits du journal du jeu ; les titres du jeu ; les compétences validées.
 * Renvoie : « 3 cartes gagnées. » dès que l'enfant a AU MOINS UNE carte, même si son jeu n'a
 *           rien déposé (16/12/2026 : des parenthèses validées dans l'appli sont des cartes,
 *           et un enfant peut en avoir sans avoir ouvert le jeu sur un appareil à lui) ;
 *           « Aucune carte gagnée. » si le jeu a déposé quelque chose mais qu'il n'y a pas de
 *           carte ; un texte vide si rien n'est déposé et qu'il n'y a pas de carte (la
 *           section dit déjà « Rien de déposé pour l'instant. »).
 */
export function ligneDesCartes(faits, titres = null, validees = null) {
  const cartes = cartesGagneesEnTout(faits, titres, validees);
  const rienDeDepose = !(Array.isArray(faits) ? faits : []).some(estLisible);
  return cartes.total === 0 && rienDeDepose ? '' : phraseDesCartes(cartes);
}

/**
 * Le lundi de la semaine d'un instant, à minuit, à l'heure de l'appareil.
 * Reçoit : une Date. Renvoie : une Date.
 * getDay() rend 0 pour dimanche, 1 pour lundi… : « (jour + 6) % 7 » compte les jours écoulés
 * depuis lundi (0 un lundi, 6 un dimanche).
 */
export function lundiDeLaSemaine(instant) {
  return new Date(instant.getFullYear(), instant.getMonth(), instant.getDate() - ((instant.getDay() + 6) % 7));
}

/**
 * La révision d'un enfant, en deux nombres, pour la page du parent (REVISION.md, tranche A3).
 * Reçoit : faits      : la liste rendue par GET /api/parent/journal/:eleve ;
 *          titres     : la liste des titres du jeu ; sa partie « revisables » dit quelles
 *                       étapes ont une carte qui se révise (les cartes de l'océan) ;
 *          maintenant : l'heure de l'appareil du parent (une Date).
 * Renvoie : {
 *   faites : les révisions faites depuis lundi, minuit. Une carte revue deux fois le même
 *            jour compte une fois, comme dans la boîte de l'enfant ;
 *   dues   : les cartes à revoir aujourd'hui : le nombre que l'enfant lit en tête de la
 *            porte « Réviser » (« Tes cartes du jour : 4 »), dix au plus par jour.
 * }
 * Les deux se CALCULENT depuis les faits, avec la boîte du jeu (commun/boite-a-cartes.js) :
 * rien n'est gardé. Le jour est celui de l'appareil du parent ; dans la même maison, c'est
 * celui de l'enfant.
 */
export function revisionsDeLEnfant(faits, titres, maintenant) {
  const lus = (Array.isArray(faits) ? faits : []).filter(estLisible).sort(duPlusAncienAuPlusRecent);
  const actuels = depuisLeDernierEffacement(lus);
  // Les jours s'écrivent « 2026-12-14 » : les comparer comme des textes, c'est comparer les dates.
  const lundi = jourLocal(lundiDeLaSemaine(maintenant));
  const aujourdHui = jourLocal(maintenant);
  const faites = new Set(
    actuels
      .filter((fait) => fait.fait === CARTE_REVISEE && typeof fait.sur === 'string')
      .map((fait) => ({ sur: fait.sur, jour: jourLocal(fait.quand) }))
      .filter(({ jour }) => jour >= lundi && jour <= aujourdHui)
      .map(({ sur, jour }) => `${jour} ${sur}`),
  ).size;
  // Les cartes gagnées : les étapes traversées qui ont une carte de l'océan.
  const revisables = new Set(Array.isArray(titres?.revisables) ? titres.revisables : []);
  const gagnees = sujetsDe(actuels, ETAPE_TRAVERSEE).filter((etape) => revisables.has(etape));
  return { faites, dues: cartesDuJour(lus, gagnees, maintenant).length };
}

/**
 * La ligne de la page du parent : « Révisions : 3 faites cette semaine · 2 dues aujourd’hui. »
 * Reçoit : ce que rend revisionsDeLEnfant. Renvoie : la phrase.
 */
export function phraseDesRevisions({ faites, dues }) {
  const s = (nombre) => (nombre > 1 ? 's' : '');
  return `Révisions : ${faites} faite${s(faites)} cette semaine · ${dues} due${s(dues)} aujourd’hui.`;
}
