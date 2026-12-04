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
// Ce fichier relit le journal COMME LE JEU le relit (src/lib/journal.js, dans le
// dépôt du jeu) : même ordre des faits, même règle après un « Tout effacer ». La
// règle est écrite deux fois tant que les deux dépôts sont séparés.
//
// Les noms d'étapes et de cartes sont montrés tels que le jeu les écrit (« parts1 »,
// « Ox ») : leurs titres vivent dans le jeu, pas ici.

/** Les trois sortes de faits que le jeu écrit aujourd'hui. */
const ETAPE_TRAVERSEE = 'etape-traversee';
const CARTE_GAGNEE = 'carte-gagnee';
const PARCOURS_EFFACE = 'parcours-efface';

/** Combien de faits la page montre dans sa liste, au plus : les plus récents. */
export const FAITS_MONTRES = 20;

/** Vrai si la valeur ressemble assez à un fait pour être lue : un objet avec une date et une sorte. */
function estLisible(valeur) {
  return typeof valeur === 'object' && valeur !== null
    && typeof valeur.id === 'string' && typeof valeur.quand === 'string' && typeof valeur.fait === 'string';
}

/**
 * Range deux faits du plus ancien au plus récent. Les dates sont écrites de façon
 * que l'ordre des lettres soit l'ordre du temps ; à date égale, l'identifiant
 * départage, pour que l'ordre soit le même partout.
 */
function duPlusAncienAuPlusRecent(a, b) {
  if (a.quand !== b.quand) return a.quand < b.quand ? -1 : 1;
  if (a.id === b.id) return 0;
  return a.id < b.id ? -1 : 1;
}

/** Les sujets (« sur ») des faits d'une sorte, sans doublon, dans l'ordre de leur première venue. */
function sujetsDe(faits, sorte) {
  return [...new Set(faits.filter((fait) => fait.fait === sorte && typeof fait.sur === 'string').map((fait) => fait.sur))];
}

/**
 * La phrase qui dit un fait.
 * Reçoit : un fait du journal.
 * Renvoie : « étape parts1 traversée », « carte Ox gagnée », « parcours effacé » ;
 *           pour une sorte que cette page ne connaît pas encore (le jeu en ajoutera),
 *           la sorte et son sujet, tels quels : « quiz-fini : air ».
 */
export function phraseDuFait(fait) {
  if (fait.fait === ETAPE_TRAVERSEE) return `étape ${fait.sur} traversée`;
  if (fait.fait === CARTE_GAGNEE) return `carte ${fait.sur} gagnée`;
  if (fait.fait === PARCOURS_EFFACE) return 'parcours effacé';
  return typeof fait.sur === 'string' ? `${fait.fait} : ${fait.sur}` : fait.fait;
}

/**
 * Résume le journal d'un enfant pour la page du parent.
 * Reçoit : la liste des faits rendue par GET /api/parent/journal/:eleve.
 * Renvoie : {
 *   vide             : vrai si rien n'a été déposé ;
 *   etapes, cartes   : les étapes traversées et les cartes gagnées DEPUIS le dernier
 *                      « Tout effacer » (c'est ce que l'enfant voit dans son jeu) ;
 *   dernierDepot     : l'heure d'arrivée la plus récente (celle du serveur), ou null ;
 *   appareils        : sur combien d'appareils ces faits ont été écrits ;
 *   effacements      : combien de fois le parcours a été effacé ;
 *   dernierEffacement: la date du dernier, ou null ;
 *   recents          : les FAITS_MONTRES derniers faits, le plus récent d'abord, chacun
 *                      { quand, phrase, reprise }. « reprise » : le fait a été reconstitué
 *                      à partir d'un ancien enregistrement, sa date est celle de la reprise.
 * }
 */
export function resumeDuJournal(faits) {
  const lus = (Array.isArray(faits) ? faits : []).filter(estLisible).sort(duPlusAncienAuPlusRecent);
  const effacements = lus.filter((fait) => fait.fait === PARCOURS_EFFACE);
  // Ce qui compte aujourd'hui : ce qui vient après le dernier « parcours effacé ».
  const rang = lus.map((fait) => fait.fait).lastIndexOf(PARCOURS_EFFACE);
  const actuels = lus.slice(rang + 1);
  // Les heures d'arrivée s'écrivent comme les dates : la plus grande est la plus récente.
  const arrivees = lus.map((fait) => fait.recu).filter((recu) => typeof recu === 'string').sort();
  return {
    vide: lus.length === 0,
    etapes: sujetsDe(actuels, ETAPE_TRAVERSEE),
    cartes: sujetsDe(actuels, CARTE_GAGNEE),
    dernierDepot: arrivees.length > 0 ? arrivees[arrivees.length - 1] : null,
    appareils: new Set(lus.map((fait) => fait.appareil).filter((appareil) => typeof appareil === 'string')).size,
    effacements: effacements.length,
    dernierEffacement: effacements.length > 0 ? effacements[effacements.length - 1].quand : null,
    recents: lus.slice(-FAITS_MONTRES).reverse().map((fait) => ({ quand: fait.quand, phrase: phraseDuFait(fait), reprise: fait.reprise === true })),
  };
}
