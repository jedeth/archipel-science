// client/js/erreurs.js — le diagnostic : dire POURQUOI c'est faux.
//
// Rôle : quand l'élève se trompe, on ne veut pas dire « faux », on veut dire
// « tu as oublié le double produit ». Pour cela, chaque gabarit fournit la
// liste des réponses fausses typiques avec leur nom (erreursConnues). Ce
// module compare la réponse de l'élève à l'attendu, puis à chacune de ces
// réponses fausses, et rend un verdict avec message et correction.
//
// L'ordre des vérifications est précis, il est écrit dans diagnostiquer().

import { polynome, egal, developper, estFactorisee } from './moteur.js';
import { FORMES, gabaritParId } from './gabarits.js';

export const MESSAGE_CALCUL = 'Pas tout à fait. Regarde le calcul ligne à ligne, et on repart.';
export const MESSAGE_INCOMPLETE = 'C’est égal, mais ce n’est pas fini : il reste un facteur à sortir de la parenthèse.';

/**
 * Assemble la forme choisie par l'élève avec ses coefficients, dans le
 * contexte de l'item (qui dit si le second terme porte y).
 * Reçoit : l'item et { forme, coefficients }. Renvoie : un tableau de facteurs.
 */
export function assembler(item, reponse) {
  const forme = FORMES[reponse.forme];
  if (!forme) throw new Error(`Forme inconnue : ${reponse.forme}`);
  return forme.assembler(reponse.coefficients, item.second);
}

/** Construit le verdict « faux » à partir d'une erreur connue, ou d'un code générique. */
function verdict(gabarit, item, erreur, codeParDefaut = 'CALCUL', messageParDefaut = MESSAGE_CALCUL) {
  return {
    juste: false,
    code: erreur ? erreur.code : codeParDefaut,
    message: erreur ? erreur.message : messageParDefaut,
    correction: gabarit.correction(item),
  };
}

/**
 * Juge la réponse de l'élève.
 * Reçoit : l'item, et la réponse (polynôme pour un développement ;
 *          { forme, coefficients } pour une factorisation aux trous ou à la
 *          chasse, ou un tableau de facteurs pour une factorisation en tuiles).
 * Renvoie : { juste: true } ou { juste: false, code, message, correction }.
 *
 * Développement : égal à l'attendu → juste ; sinon la première erreur connue
 * égale ; sinon CALCUL.
 * Factorisation : on développe ce que l'élève a écrit. Si cela redonne
 * l'énoncé et que c'est vraiment factorisé → juste, QUELLE QUE SOIT la forme
 * choisie (une factorisation juste est juste). Si cela redonne l'énoncé sans
 * être factorisé → FACT_INCOMPLETE. Sinon la première erreur connue de même
 * forme dont le développement est égal (sans condition de forme pour un
 * tableau de facteurs) ; sinon RECO_FORME si une forme a été choisie et que
 * ce n'est pas celle attendue ; sinon CALCUL.
 */
export function diagnostiquer(item, reponse) {
  const gabarit = gabaritParId(item.gabarit);

  if (item.sens === 'developper') {
    const p = polynome(reponse);
    if (egal(p, item.attendu)) return { juste: true };
    const erreur = gabarit.erreursConnues(item).find((e) => egal(p, e.reponse));
    return verdict(gabarit, item, erreur);
  }

  // Une liste de facteurs (les tuiles) ou un couple forme + coefficients
  // (les trous, la chasse) : on ramène les deux à une forme développable.
  const enTableau = Array.isArray(reponse);
  const forme = enTableau ? reponse : assembler(item, reponse);
  const developpe = developper(forme);
  if (egal(developpe, item.enonce)) {
    if (estFactorisee(forme)) return { juste: true };
    return verdict(gabarit, item, null, 'FACT_INCOMPLETE', MESSAGE_INCOMPLETE);
  }
  // Une erreur connue dont le développement coïncide. Avec une forme choisie
  // on exige la même forme (deux formes différentes qui développent pareil
  // ne sont pas la même erreur) ; avec des tuiles il n'y a pas de forme
  // choisie, on compare seulement les développements.
  const erreur = gabarit.erreursConnues(item).find(
    (e) => (enTableau || e.reponse.forme === reponse.forme) && egal(developpe, developper(assembler(item, e.reponse))),
  );
  if (erreur) return verdict(gabarit, item, erreur);
  if (!enTableau && reponse.forme !== item.forme) {
    return verdict(gabarit, item, null, 'RECO_FORME', `Ce n’est pas la bonne forme : ici, on attend ${FORMES[item.forme].libelle}.`);
  }
  return verdict(gabarit, item, null);
}
