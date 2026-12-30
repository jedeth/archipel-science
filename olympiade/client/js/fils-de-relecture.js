// client/js/fils-de-relecture.js — ce que la section « Les commentaires de relecture » montre.
// (30/12/2026)
//
// Rôle : les calculs de la section de la page du parent, à part du dessin, comme
// client/js/tableau-de-bord.js. Pur : les essais n'ont ni page ni serveur à monter.
//
// La section dit les fils QUI ATTENDENT QUELQU'UN, et rien d'autre. C'est le pendant de la
// pastille du jeu, qui ne marque qu'un item qu'on a sous les yeux : ici, on retrouve un fil
// sans repasser par son écran, après une coupure ou trois semaines plus tard.
//
// Un fil « lu » n'y figure pas : Claude Code l'a vu et s'en occupe, il n'attend plus de geste.

import { TITRES_DU_JEU } from '../../../commun/titres-du-jeu.js';
import { libelleDeLItem } from '../../../commun/items.js';
import { LIBELLES_DES_ETIQUETTES } from '../../../commun/commentaires.js';

/** Les deux états qui attendent une personne. */
const ATTENDENT = new Set(['ouvert', 'attend-jerome']);

/** Qui attend, en clair. C'est ce qui dit à Jérôme s'il a quelque chose à faire. */
const QUI_ATTEND = {
  'ouvert': 'attend Claude Code',
  'attend-jerome': 'attend ta réponse',
};

/**
 * Les fils à montrer, tous comptes confondus.
 * Reçoit : la liste rendue par GET /api/parent/commentaires ({ compte, fils, plein }), ou rien
 *          du tout si la route n'a pas répondu — la page s'affiche quand même.
 * Renvoie : les fils qui attendent quelqu'un, chacun portant le compte d'où il vient, LES PLUS
 *           VIEUX D'ABORD : ce qui attend depuis longtemps est ce qu'on oublie.
 */
export function filsAMontrer(comptes) {
  if (!Array.isArray(comptes)) return [];
  return comptes
    .flatMap(({ compte, fils }) => (Array.isArray(fils) ? fils : []).map((fil) => ({ ...fil, compte })))
    .filter((fil) => ATTENDENT.has(fil.etat))
    .sort((a, b) => (a.depuis < b.depuis ? -1 : a.depuis > b.depuis ? 1 : 0));
}

/**
 * Depuis combien de temps un fil attend, en toutes lettres.
 * Reçoit : un instant, et l'instant présent (lu une seule fois par la page, comme ailleurs).
 */
function depuisQuand(instant, maintenant) {
  const jours = Math.floor((maintenant - Date.parse(instant)) / 86_400_000);
  if (jours <= 0) return "aujourd’hui";
  return jours === 1 ? 'hier' : `il y a ${jours} jours`;
}

/**
 * Ce que la section écrit pour un fil.
 * Reçoit : un fil (tel que filsAMontrer le rend), et l'instant présent.
 * Renvoie : { item, etiquette, etat, derniere, depuis } — tous des textes prêts à poser, pour
 *           que le dessin n'ait aucun calcul à faire.
 *   item      le nom de l'item en clair ; une clé que les titres ne connaissent pas reste
 *             lisible (libelleDeLItem rend la clé brute) ;
 *   etiquette « Ambigu », « Ça bloque »… ou un tiret : jamais un trou ;
 *   etat      qui attend, en clair ;
 *   derniere  la dernière ligne du fil, qui dit où il en est ;
 *   depuis    « hier », « il y a 3 jours ».
 */
export function phraseDuFil(fil, maintenant) {
  const lignes = Array.isArray(fil.lignes) ? fil.lignes : [];
  const derniere = lignes[lignes.length - 1];
  return {
    item: libelleDeLItem(fil.sur, TITRES_DU_JEU),
    etiquette: fil.etiquette ? LIBELLES_DES_ETIQUETTES[fil.etiquette] ?? fil.etiquette : '—',
    etat: QUI_ATTEND[fil.etat] ?? fil.etat,
    derniere: derniere ? derniere.texte : '',
    depuis: depuisQuand(fil.depuis, maintenant),
  };
}
