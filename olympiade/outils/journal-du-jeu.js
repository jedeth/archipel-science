// outils/journal-du-jeu.js — le journal du jeu de sciences, côté serveur : les calculs.
//
// Rôle : le jeu de sciences (un autre projet de Jérôme, servi sous /jeu-physique/)
// tient un JOURNAL : une liste de faits datés, qu'on ne fait qu'allonger.
//
//     « le 5 décembre à 17 h 12, l'étape parts1 a été traversée »
//
// Depuis le chantier 3 (04/12/2026), l'appli garde ce journal : un fichier par
// enfant, data/journal/<compte>.jsonl, UNE LIGNE PAR FAIT. On n'écrit qu'à la
// fin du fichier ; on ne corrige ni ne retire jamais une ligne. C'est la vérité
// de ce que l'enfant a fait dans le jeu, sur tous ses appareils.
//
// Le serveur fait peu, ici comme ailleurs : il vérifie qu'un fait a la FORME
// d'un fait, il le range au nom du compte connecté, il note l'heure d'arrivée.
// Il ne sait pas ce qu'est une étape ni une carte, et il ne juge pas les dates.
//
// Ce fichier ne contient que des fonctions pures : le texte du fichier leur est
// passé en paramètre, elles rendent ce qu'il faut ajouter ou répondre. serveur.js
// fait la lecture et l'écriture. Vérifié par test/journal-du-jeu.test.js.
//
// LES RÈGLES DE FORME SONT CELLES DU JEU. Depuis la réunion des deux dépôts
// (04/12/2026), elles sont écrites une seule fois, dans commun/journal.js à la
// racine du dépôt : le jeu et ce fichier importent la même fonction. Ce fichier
// y ajoute ce qui ne regarde que le serveur : ses PLAFONDS (poids, longueurs).

import { aLaFormeDUnFait } from '../../commun/journal.js';

/** L'en-tête où la page dit pour quel compte elle dépose (voir serveur.js). */
export const ENTETE_DU_JOURNAL = 'X-Journal-Compte';
/** Combien de faits une page dépose en une fois, au plus. Elle fait plusieurs envois s'il le faut. */
export const FAITS_PAR_ENVOI = 200;
/** Combien de lignes le serveur rend en une fois, au plus. La page redemande la suite. */
export const LIGNES_PAR_REPONSE = 500;
/** Le poids d'un fait, au plus, une fois écrit en JSON : un fait du jeu en pèse 150. */
export const SIGNES_PAR_FAIT = 1000;
/** Le nombre de champs d'un fait, au plus : le jeu en écrit six ou sept. */
export const CHAMPS_PAR_FAIT = 12;
/** La longueur de « sur » (le nom d'une étape ou d'une carte), au plus. */
export const SIGNES_DU_SUJET = 80;
/**
 * Le poids d'un journal, au plus, en octets : 2 Mo. Une ligne du jeu en pèse 180 ;
 * 2 Mo, c'est plus de dix mille faits, des années de jeu pour un enfant. Sans ce
 * plafond, une page détournée ferait grossir le fichier sans fin, et le serveur le
 * relit EN ENTIER à chaque dépôt. Au plafond, le journal ne perd rien : il n'accepte
 * plus de fait neuf, la réponse le dit (« plein »), et la page du parent aussi.
 */
export const OCTETS_PAR_JOURNAL = 2_000_000;
// Sous cette place libre, la page du parent dit que le journal est plein : c'est le
// poids du plus gros fait qu'on accepte (ses signes peuvent peser trois octets chacun).
const PLACE_D_UN_FAIT = 4 * SIGNES_PAR_FAIT;

// Un instant dont l'année s'écrit en quatre chiffres : « 2026-12-05T16:12:03.000Z ».
// La règle commune accepte aussi l'an 10 000, que le langage écrit « +010000-… » ;
// le serveur, lui, n'en veut pas dans ses fichiers.
const FORME_D_UN_INSTANT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
// Un nom de champ : une minuscule puis des lettres ou des chiffres (« appareil »,
// « dureeEnMs »). « __proto__ » et « constructor.x » n'en sont pas.
const FORME_D_UN_CHAMP = /^[a-z][A-Za-z0-9]{0,23}$/;
// Les signes qui ne se voient pas : retour à la ligne, tabulation, codes de commande.
const SIGNE_INVISIBLE = /[\u0000-\u001f\u007f]/;

/** Vrai si la valeur est un objet ordinaire : ni null, ni une liste. */
function estUnObjet(valeur) {
  return typeof valeur === 'object' && valeur !== null && !Array.isArray(valeur);
}

/**
 * Vrai si un fait, déjà reconnu comme un fait du jeu, tient dans les plafonds du
 * serveur : une année en quatre chiffres, et un sujet (« sur ») court et sans signe
 * invisible. Ces plafonds ne sont pas des règles du jeu : ils protègent le fichier.
 * Reçoit : une valeur pour laquelle aLaFormeDUnFait a dit vrai.
 */
function tientDansLesPlafonds(fait) {
  return FORME_D_UN_INSTANT.test(fait.quand)
    && (fait.sur === null || (fait.sur.length <= SIGNES_DU_SUJET && !SIGNE_INVISIBLE.test(fait.sur)));
}

/**
 * Dit pourquoi un fait envoyé par une page ne peut pas être rangé.
 * Reçoit : valeur : ce que la page a envoyé (n'importe quoi) ;
 *          compte : l'identifiant du compte connecté.
 * Renvoie : null si le fait peut être rangé ; sinon un mot :
 *   'forme'  : ce n'est pas un fait du jeu (identifiant, instant, sorte, sujet…) ;
 *   'autre'  : il porte le nom d'un autre que le compte connecté ;
 *   'champs' : trop de champs, ou un nom de champ qui n'en est pas un ;
 *   'poids'  : il pèse plus de SIGNES_PAR_FAIT signes.
 * Un fait SANS nom (« qui » vaut null) est accepté : la page ne l'envoie que si
 * l'enfant a dit que l'appareil est le sien, et il sera rangé à son nom.
 */
export function raisonDuRefus(valeur, compte) {
  if (!estUnObjet(valeur)) return 'forme';
  const champs = Object.keys(valeur);
  if (champs.length > CHAMPS_PAR_FAIT || !champs.every((champ) => FORME_D_UN_CHAMP.test(champ))) return 'champs';
  // La forme : la règle du jeu (commun/journal.js), puis les plafonds du serveur.
  // Le nom de l'enfant n'est pas regardé ici : il a sa propre réponse, juste après.
  if (!aLaFormeDUnFait(valeur) || !tientDansLesPlafonds(valeur)) return 'forme';
  if (valeur.qui !== null && valeur.qui !== compte) return 'autre';
  if (JSON.stringify(valeur).length > SIGNES_PAR_FAIT) return 'poids';
  return null;
}

/**
 * Dit pourquoi le corps d'un envoi est refusé en bloc.
 * Reçoit : le corps de la requête, déjà déplié du JSON (n'importe quoi).
 * Renvoie : null s'il est de la forme { faits: [...], depuis: n ou null } ; sinon une
 *           phrase pour la réponse 400.
 * Ici on ne regarde pas chaque fait : un fait mal formé est refusé seul (raisonDuRefus),
 * il ne fait pas tomber les autres.
 */
export function erreurDeLEnvoi(corps) {
  if (!estUnObjet(corps) || !Array.isArray(corps.faits)) return 'Un envoi est un objet { faits, depuis }.';
  if (corps.faits.length > FAITS_PAR_ENVOI) return `Pas plus de ${FAITS_PAR_ENVOI} faits par envoi.`;
  if (corps.depuis !== null && !(Number.isInteger(corps.depuis) && corps.depuis >= 0)) return '« depuis » est un rang (0, 1, 2…) ou null.';
  return null;
}

/** Le poids d'un texte une fois écrit dans le fichier, en octets (« é » en pèse deux). */
function octets(texte) {
  return Buffer.byteLength(texte, 'utf8');
}

/**
 * Lit le texte d'un journal, ligne par ligne.
 * Reçoit : le texte du fichier ('' s'il n'existe pas encore).
 * Renvoie : une liste, une case par ligne, dans l'ordre du fichier : le fait rangé sur
 *           cette ligne, ou null si la ligne est abîmée (pas du JSON, pas un objet, pas
 *           d'identifiant). Une ligne abîmée GARDE SA CASE : le rang d'une ligne ne
 *           change jamais, c'est ce qui permet de dire « rends-moi tout depuis la 42 ».
 */
export function lireLeFichier(texte) {
  if (texte === '') return [];
  const morceaux = texte.split('\n');
  // Un fichier bien fermé finit par un retour à la ligne : le dernier morceau est vide.
  if (morceaux[morceaux.length - 1] === '') morceaux.pop();
  return morceaux.map((ligne) => {
    try {
      const lu = JSON.parse(ligne);
      return estUnObjet(lu) && typeof lu.id === 'string' ? lu : null;
    } catch {
      return null;
    }
  });
}

/**
 * Prépare le dépôt d'un envoi dans un journal.
 * Reçoit : texte  : le texte actuel du fichier ('' s'il n'existe pas) ;
 *          faits  : la liste envoyée par la page (déjà passée par erreurDeLEnvoi) ;
 *          compte : l'identifiant du compte connecté ;
 *          recu   : l'heure du serveur, « 2026-12-05T16:12:09.512Z ».
 * Renvoie : { ajout, recus, connus, refuses, plein, envoyes }
 *   ajout   : le texte à écrire À LA FIN du fichier ('' s'il n'y a rien de neuf) ;
 *   recus   : combien de faits sont neufs, donc rangés ;
 *   connus  : combien étaient déjà dans le fichier (même identifiant) ;
 *   refuses : combien n'ont pas pu être rangés (voir raisonDuRefus), ceux qui ne
 *             tenaient plus dans le journal compris ;
 *   plein   : vrai si un fait au moins a été refusé faute de place : le journal a
 *             atteint OCTETS_PAR_JOURNAL ;
 *   envoyes : l'ensemble des identifiants que la page vient d'envoyer, rangés ou
 *             connus : inutile de les lui rendre dans la même réponse.
 * Chaque ligne ajoutée est le fait, avec deux retouches : « qui » devient le compte
 * connecté (un fait sans nom reçoit le sien), et « recu » donne l'heure d'arrivée.
 */
export function deposer(texte, faits, compte, recu) {
  const dejaRanges = new Set(lireLeFichier(texte).filter((ligne) => ligne !== null).map((ligne) => ligne.id));
  const envoyes = new Set();
  const lignes = [];
  let connus = 0;
  let refuses = 0;
  let plein = false;
  // Si le fichier ne finit pas par un retour à la ligne (une écriture coupée net), on
  // le referme d'abord : la ligne coupée restera abîmée, la nôtre sera lisible.
  const fermeture = texte !== '' && !texte.endsWith('\n') ? '\n' : '';
  // La place qui reste avant le plafond, en octets. Elle baisse à chaque ligne rangée.
  let place = OCTETS_PAR_JOURNAL - octets(texte) - octets(fermeture);
  for (const fait of faits) {
    if (raisonDuRefus(fait, compte) !== null) { refuses += 1; continue; }
    if (dejaRanges.has(fait.id)) { connus += 1; envoyes.add(fait.id); continue; }
    // « recu » est retiré puis reposé : il vient en dernier, et c'est toujours le nôtre.
    const { recu: annonce, ...reste } = fait;
    const ligne = JSON.stringify({ ...reste, qui: compte, recu });
    const poids = octets(ligne) + 1; // + 1 : le retour à la ligne
    // Le journal est plein : ce fait n'entre pas. Il n'est PAS compté parmi les
    // « envoyés » : il n'est pas dans le fichier, on n'a donc rien à lui cacher.
    if (poids > place) { refuses += 1; plein = true; continue; }
    place -= poids;
    envoyes.add(fait.id);
    dejaRanges.add(fait.id);
    lignes.push(ligne);
  }
  if (lignes.length === 0) return { ajout: '', recus: 0, connus, refuses, plein, envoyes };
  return { ajout: `${fermeture}${lignes.join('\n')}\n`, recus: lignes.length, connus, refuses, plein, envoyes };
}

/**
 * Prépare ce qu'on rend à une page qui demande la suite du journal.
 * Reçoit : texte   : le texte du fichier, dépôt compris ;
 *          depuis  : le rang où la page s'était arrêtée, ou null si elle ne veut rien ;
 *          envoyes : les identifiants qu'elle vient d'envoyer (voir deposer).
 * Renvoie : { curseur, faits, encore, reparti, lignes }
 *   curseur : le rang où reprendre la prochaine fois (null si la page ne voulait rien) ;
 *   faits   : les faits rangés à partir de « depuis », LIGNES_PAR_REPONSE lignes au
 *             plus, sans ceux de « envoyes », et sans leur « recu » (le jeu n'en a pas
 *             l'usage, et un fait doit rester le même d'un appareil à l'autre) ;
 *   encore  : vrai s'il reste des lignes après le curseur ;
 *   reparti : vrai si « depuis » dépassait la fin du fichier. Cela arrive si le fichier
 *             a été remis d'une sauvegarde plus ancienne : on repart alors du début, et
 *             la page sait qu'elle doit renvoyer tout ce qu'elle a ;
 *   lignes  : le nombre de lignes du fichier. Un journal ne fait que grandir : une page
 *             qui voit ce nombre BAISSER d'une fois à l'autre sait, elle aussi, que le
 *             fichier a été remis d'une sauvegarde, même si elle ne demandait rien à lire.
 */
export function lireDepuis(texte, depuis, envoyes) {
  const lignes = lireLeFichier(texte);
  if (depuis === null) return { curseur: null, faits: [], encore: false, reparti: false, lignes: lignes.length };
  const reparti = depuis > lignes.length;
  const debut = reparti ? 0 : depuis;
  const tranche = lignes.slice(debut, debut + LIGNES_PAR_REPONSE);
  const curseur = debut + tranche.length;
  const faits = tranche
    .filter((ligne) => ligne !== null && !envoyes.has(ligne.id))
    .map(({ recu, ...fait }) => fait);
  return { curseur, faits, encore: curseur < lignes.length, reparti, lignes: lignes.length };
}

/**
 * Ce que la page du parent reçoit : tout le journal d'un enfant.
 * Reçoit : le texte du fichier ('' s'il n'existe pas).
 * Renvoie : { faits, lignes, illisibles, plein } : les faits lisibles, avec leur « recu »,
 *           dans l'ordre d'arrivée ; le nombre de lignes du fichier ; le nombre de lignes
 *           abîmées ; et « plein », vrai s'il ne reste plus la place d'un fait avant
 *           OCTETS_PAR_JOURNAL (ce que l'enfant fait de neuf risque de ne plus entrer).
 */
export function pourLeParent(texte) {
  const lignes = lireLeFichier(texte);
  const faits = lignes.filter((ligne) => ligne !== null);
  const plein = octets(texte) > OCTETS_PAR_JOURNAL - PLACE_D_UN_FAIT;
  return { faits, lignes: lignes.length, illisibles: lignes.length - faits.length, plein };
}
