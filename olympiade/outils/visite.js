// outils/visite.js — qui a droit à la porte « une visite au choix » (30/12/2026).
//
// Rôle : une seule question, et une fonction pure pour y répondre. Le serveur la pose à chaque
// /api/compte ; le jeu n'a qu'à obéir.
//
// POURQUOI LA FAMILLE, ET PAS LE RÔLE (décision 12 de la conception). Le compte `test` — celui des
// démonstrations — est un ÉLÈVE, du même rôle que Côme, Saul et Lélio. Une garde posée sur le rôle
// montrerait donc la porte aux enfants, ce qu'un non-but interdit : « aucune visite n'est proposée
// aux enfants ». Et elle ne se lit pas sur un nom de compte écrit en dur : aucune garde de ce dépôt
// ne l'est, et celle-ci se lit dans les données, la clé `famille` posée par outils/familles.js.
//
// POURQUOI LE SERVEUR TRANCHE, ET PAS LE JEU : le jeu ne connaît pas les familles, et il ne doit pas
// les connaître — un élève n'a pas à apprendre le nom de la famille d'un autre. Le serveur répond
// « visiteAuChoix: true », et le champ est ABSENT quand la porte est fermée, jamais « false » :
// même règle que le droit `relecteur` du même jour.

import { laFamilleDe } from './familles.js';

/** La famille dont les comptes servent aux démonstrations. Posée par `compte.js famille`. */
export const FAMILLE_DE_DEMONSTRATION = 'demo';

/**
 * Ce compte peut-il lancer une visite quand il veut ?
 * Reçoit : le compte, tel que data/comptes.json le garde (ou n'importe quoi).
 * Renvoie : vrai pour un compte de la famille de démonstration, faux pour tout le reste — un
 *           compte sans famille compris, et ce qui n'est pas un compte.
 */
export function laVisiteAuChoixEstOuverte(compte) {
  return laFamilleDe(compte) === FAMILLE_DE_DEMONSTRATION;
}
