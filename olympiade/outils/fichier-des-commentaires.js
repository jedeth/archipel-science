// outils/fichier-des-commentaires.js — ranger les commentaires de relecture (30/12/2026).
//
// Rôle : le pendant de outils/journal-du-jeu.js, pour les commentaires. Il calcule ; c'est
// serveur.js qui lit et qui écrit.
//
// POURQUOI UN FICHIER À LUI, « data/commentaires/<compte>.jsonl », et jamais le journal de
// l'enfant (conception § 5.4) :
//   – « Tout effacer » masque les faits antérieurs du journal : un commentaire y serait masqué ;
//   – la page du parent affiche le journal d'un enfant : les commentaires y auraient fui ;
//   – le journal a un plafond de 2 Mo qui est à lui : les commentaires ne l'entament pas.
//
// POURQUOI IL EST BEAUCOUP PLUS SIMPLE que journal-du-jeu.js : pas de curseur, pas de « depuis »,
// pas de rattachement d'appareil. Un relecteur n'est pas un enfant sur un appareil partagé : il
// envoie ses lignes, et on lui rend tous ses fils. Généraliser le journal pour loger cela aurait
// voulu dire toucher le chemin le plus sensible du dépôt — celui par où passent les journaux des
// enfants — pour une fonction de relecture. On recopie, on ne généralise pas.
//
// On n'écrit QU'À LA FIN du fichier : une ligne rangée n'est plus ni corrigée ni retirée.
// Changer l'état d'un commentaire, c'est ajouter une ligne qui désigne la première.

import { aLaFormeDUnCommentaire, filsDesLignes, SORTES_D_UNE_PAGE } from '../../commun/commentaires.js';

/** L'en-tête où la page dit pour quel compte elle dépose (voir serveur.js). */
export const ENTETE_DES_COMMENTAIRES = 'X-Commentaires-Compte';

/**
 * Combien de lignes une page dépose en une fois, au plus. Cinquante et non deux cents comme le
 * journal : une file de commentaires qui attend le réseau se compte en unités, pas en centaines.
 */
export const LIGNES_PAR_ENVOI = 50;

/** Le poids d'une ligne, au plus, une fois écrite en JSON. Même plafond que pour un fait. */
export const SIGNES_PAR_LIGNE = 1000;

/** Le nombre de champs d'une ligne, au plus : elle en porte dix, onze une fois rangée. */
export const CHAMPS_PAR_LIGNE = 12;

/** Le poids d'un fichier de commentaires, au plus. Son plafond à lui, pas celui du journal. */
export const OCTETS_PAR_FICHIER = 2_000_000;

/** La place qu'on garde libre pour prévenir « plein » avant de refuser pour de bon. */
const PLACE_D_UNE_LIGNE = 4 * SIGNES_PAR_LIGNE;

/** Un nom de champ : des lettres, à la façon de journal-du-jeu.js. */
const FORME_D_UN_CHAMP = /^[a-z][A-Za-z0-9_]{0,23}$/;

/** Vrai si la valeur est un objet ordinaire : ni null, ni une liste. */
function estUnObjet(valeur) {
  return typeof valeur === 'object' && valeur !== null && !Array.isArray(valeur);
}

/** Le poids d'un texte une fois écrit dans le fichier, en octets (« é » en pèse deux). */
function octets(texte) {
  return Buffer.byteLength(texte, 'utf8');
}

/**
 * Dit pourquoi une ligne envoyée par une page ne peut pas être rangée.
 * Reçoit : valeur : ce que la page a envoyé (n'importe quoi) ;
 *          compte : l'identifiant du compte connecté ;
 *          sortes : les sortes que celui qui dépose a le droit d'écrire. Par défaut LES TROIS
 *                   D'UNE PAGE — le défaut ferme, jamais l'inverse : une route qu'on ajouterait
 *                   demain sans y penser refuserait quand même les mots de Claude Code.
 *                   L'outil de session, lui, annonce SORTES_D_UNE_LIGNE (voir outils/commentaires.js).
 * Renvoie : null si la ligne peut être rangée ; sinon un mot, le même vocabulaire que
 *           journal-du-jeu.js :
 *   'forme'  : ce n'est pas une ligne de commentaire ;
 *   'sorte'  : la sorte existe, mais pas pour celui qui dépose (« lu » et « change » depuis une
 *              page : voir SORTES_D_UNE_PAGE, commun/commentaires.js) ;
 *   'autre'  : elle porte le nom d'un autre que le compte connecté ;
 *   'champs' : trop de champs, ou un nom de champ qui n'en est pas un ;
 *   'poids'  : elle pèse plus de SIGNES_PAR_LIGNE signes.
 * Une ligne SANS nom (« qui » vaut null) est acceptée : elle sera rangée au nom du compte.
 */
export function raisonDuRefus(valeur, compte, sortes = SORTES_D_UNE_PAGE) {
  if (!estUnObjet(valeur)) return 'forme';
  const champs = Object.keys(valeur);
  if (champs.length > CHAMPS_PAR_LIGNE || !champs.every((champ) => FORME_D_UN_CHAMP.test(champ))) return 'champs';
  if (!aLaFormeDUnCommentaire(valeur)) return 'forme';
  if (!sortes.includes(valeur.sorte)) return 'sorte';
  if (valeur.qui !== null && valeur.qui !== compte) return 'autre';
  if (JSON.stringify(valeur).length > SIGNES_PAR_LIGNE) return 'poids';
  return null;
}

/**
 * Dit pourquoi le corps d'un envoi est refusé en bloc.
 * Reçoit : le corps de la requête, déjà déplié du JSON (n'importe quoi).
 * Renvoie : null s'il est de la forme { lignes: [...] } ; sinon une phrase pour la réponse 400.
 * Ici on ne regarde pas chaque ligne : une ligne mal formée est refusée seule (raisonDuRefus),
 * elle ne fait pas tomber les autres.
 */
export function erreurDeLEnvoi(corps) {
  if (!estUnObjet(corps) || !Array.isArray(corps.lignes)) return 'Un envoi est un objet { lignes }.';
  if (corps.lignes.length > LIGNES_PAR_ENVOI) return `Pas plus de ${LIGNES_PAR_ENVOI} lignes par envoi.`;
  return null;
}

/**
 * Lit le texte d'un fichier de commentaires, ligne par ligne.
 * Reçoit : le texte du fichier ('' s'il n'existe pas encore).
 * Renvoie : une liste, une case par ligne : la ligne rangée là, ou null si elle est abîmée
 *           (pas du JSON, pas un objet, pas d'identifiant). Une ligne abîmée GARDE SA CASE :
 *           une écriture coupée net ne décale pas tout ce qui suit.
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
 * Prépare le dépôt d'un envoi dans un fichier de commentaires.
 * Reçoit : texte  : le texte actuel du fichier ('' s'il n'existe pas) ;
 *          lignes : la liste envoyée (déjà passée par erreurDeLEnvoi) ;
 *          compte : l'identifiant du compte à qui ce fichier appartient ;
 *          recu   : l'heure du serveur, « 2026-12-30T08:00:05.000Z » ;
 *          sortes : les sortes permises à celui qui dépose (voir raisonDuRefus). Par défaut
 *                   celles d'une page.
 * Renvoie : { ajout, recus, connus, refuses, plein }
 *   ajout   : le texte à écrire À LA FIN du fichier ('' s'il n'y a rien de neuf) ;
 *   recus   : combien de lignes sont neuves, donc rangées ;
 *   connus  : combien étaient déjà là (même identifiant) — un doublon n'est pas une erreur,
 *             c'est le cas normal d'un envoi rejoué après une coupure ;
 *   refuses : combien n'ont pas pu être rangées, celles qui ne tenaient plus comprises ;
 *   plein   : vrai si une ligne au moins a été refusée faute de place.
 * Chaque ligne ajoutée reçoit deux retouches : « qui » devient le compte, et « recu » l'heure
 * d'arrivée — c'est toujours celle du serveur, jamais celle que la page annonce.
 */
export function deposer(texte, lignes, compte, recu, sortes = SORTES_D_UNE_PAGE) {
  const dejaRangees = new Set(lireLeFichier(texte).filter((l) => l !== null).map((l) => l.id));
  const ajoutees = [];
  let connus = 0;
  let refuses = 0;
  let plein = false;
  // Si le fichier ne finit pas par un retour à la ligne (une écriture coupée net), on le
  // referme d'abord : la ligne coupée restera abîmée, la nôtre sera lisible.
  const fermeture = texte !== '' && !texte.endsWith('\n') ? '\n' : '';
  let place = OCTETS_PAR_FICHIER - octets(texte) - octets(fermeture);
  for (const ligne of lignes) {
    if (raisonDuRefus(ligne, compte, sortes) !== null) { refuses += 1; continue; }
    if (dejaRangees.has(ligne.id)) { connus += 1; continue; }
    // « recu » est retiré puis reposé : il vient en dernier, et c'est toujours le nôtre.
    const { recu: _annonce, ...reste } = ligne;
    const rangee = JSON.stringify({ ...reste, qui: compte, recu });
    const poids = octets(rangee) + 1; // + 1 : le retour à la ligne
    if (poids > place) { refuses += 1; plein = true; continue; }
    place -= poids;
    dejaRangees.add(ligne.id);
    ajoutees.push(rangee);
  }
  if (ajoutees.length === 0) return { ajout: '', recus: 0, connus, refuses, plein };
  return { ajout: `${fermeture}${ajoutees.join('\n')}\n`, recus: ajoutees.length, connus, refuses, plein };
}

/** Un fil attend-il quelqu'un ? C'est ce qui le fait passer devant. */
const enAttente = (fil) => fil.etat === 'ouvert' || fil.etat === 'attend-jerome';

/**
 * Tout ce que les routes et l'outil de session lisent dans un fichier.
 * Reçoit : le texte du fichier ('' s'il n'existe pas).
 * Renvoie : { fils, lignes, illisibles, plein }
 *   fils       : les fils, LES OUVERTS D'ABORD (ceux qui attendent Claude Code ou Jérôme), puis
 *                les autres ; chaque groupe du plus ancien au plus récent. Jérôme et Claude Code
 *                lisent tous les deux cette liste : ce qui attend vient en tête ;
 *   lignes     : le nombre de lignes du fichier ;
 *   illisibles : le nombre de lignes abîmées — comptées, pas cachées ;
 *   plein      : vrai s'il ne reste plus la place de quelques lignes avant OCTETS_PAR_FICHIER.
 *                On prévient AVANT que le fichier ne refuse tout.
 */
export function tousLesFils(texte) {
  const lues = lireLeFichier(texte);
  const lisibles = lues.filter((l) => l !== null);
  const fils = filsDesLignes(lisibles);
  return {
    fils: [...fils.filter(enAttente), ...fils.filter((f) => !enAttente(f))],
    lignes: lues.length,
    illisibles: lues.length - lisibles.length,
    plein: octets(texte) > OCTETS_PAR_FICHIER - PLACE_D_UNE_LIGNE,
  };
}
