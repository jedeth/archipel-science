// client/js/erreurs.js — le diagnostic : dire POURQUOI c'est faux.
//
// Rôle : quand l'élève se trompe, on ne veut pas dire « faux », on veut dire
// « tu as oublié le double produit ». Pour cela, chaque gabarit fournit la
// liste des réponses fausses typiques avec leur nom (erreursConnues). Ce
// module compare la réponse de l'élève à l'attendu, puis à chacune de ces
// réponses fausses, et rend un verdict avec message et correction.
//
// L'ordre des vérifications est précis, il est écrit dans diagnostiquer().

import { egal, developper, estFactorisee } from './moteur.js';
import { FORMES } from './gabarits.js';
import { gabaritParId } from './graphe.js'; // toutes les familles : l'algèbre et la physique
import { assembler, natureDe } from './natures.js';

export { assembler }; // les tests et la chasse l'importaient d'ici ; il vit désormais dans natures.js

export const MESSAGE_CALCUL = 'Pas tout à fait. Regarde le calcul ligne à ligne, et on repart.';
export const MESSAGE_INCOMPLETE = 'C’est égal, mais ce n’est pas fini : il reste un facteur à sortir de la parenthèse.';
export const MESSAGE_RECO_MANQUEE = 'C’est bien une identité remarquable : regarde le double produit et le signe.';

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
 * Reçoit : l'item, et la réponse au format de sa nature (voir natures.js) :
 *          polynôme pour un développement ; { forme, coefficients } pour une
 *          factorisation aux trous ou à la chasse, ou un tableau de facteurs
 *          pour une factorisation en tuiles ; { solutions } pour résoudre ;
 *          { p, q } pour la forme canonique.
 *          { forme, coefficients, valeur? } pour isoler ; { valeur } pour calculer.
 * Renvoie : { juste: true, remarque? } ou { juste: false, code, message, correction }.
 *
 * Les natures de physique jugent elles-mêmes (natures.js, `juger`) : on leur
 * délègue d'abord. Puis la règle unique, pour toute nature d'algèbre : le polynôme de la réponse égal au
 * polynôme de l'attendu → juste ; sinon la première erreur de la table dont
 * le polynôme coïncide → nommée ; sinon CALCUL.
 * La factorisation a ses règles propres AVANT cette règle :
 *  - « aucune identité » répondu : juste si c'est l'attendu, sinon
 *    RECO_MANQUEE (entrée de la table, ou message générique) ;
 *  - l'attendu est « aucune » et l'élève a factorisé : l'erreur de la table
 *    qui coïncide, sinon le code que porte l'attendu (la question était
 *    « quelle identité ? », une autre factorisation n'y répond pas) ;
 *  - la forme redonne l'énoncé : juste si vraiment factorisée (quelle que
 *    soit la forme choisie), FACT_INCOMPLETE sinon ;
 *  - la table (même forme si une forme est choisie ; sans condition de forme
 *    pour un tableau de facteurs), puis RECO_FORME si la forme n'est pas
 *    celle attendue, puis CALCUL.
 */
export function diagnostiquer(item, reponse) {
  const gabarit = gabaritParId(item.gabarit);
  const nature = natureDe(item);
  const table = gabarit.erreursConnues(item);

  // Une nature qui sait juger (la physique : isoler, calculer) le fait
  // elle-même ; on lui passe les tables du gabarit, et on complète le verdict
  // avec le message générique et la correction, comme pour l'algèbre.
  if (nature.juger) {
    const v = nature.juger(item, reponse, { table, tableNumerique: gabarit.erreursNumeriques?.(item) ?? [] });
    if (v.juste) return v; // { juste: true, remarque? }
    return { juste: false, code: v.code, message: v.message ?? MESSAGE_CALCUL, correction: gabarit.correction(item) };
  }

  if (item.sens === 'factoriser') {
    const enTableau = Array.isArray(reponse);
    const aucuneRepondue = !enTableau && reponse.forme === 'aucune';
    const aucuneAttendue = item.attendu.forme === 'aucune';
    if (aucuneRepondue) {
      if (aucuneAttendue) return { juste: true };
      const erreur = table.find((e) => e.reponse.forme === 'aucune');
      return verdict(gabarit, item, erreur, 'RECO_MANQUEE', MESSAGE_RECO_MANQUEE);
    }
    // Une liste de facteurs (les tuiles) ou un couple forme + coefficients
    // (les trous, la chasse) : on ramène les deux à une forme développable.
    const forme = enTableau ? reponse : assembler(item, reponse);
    const developpe = developper(forme);
    const tableFormes = table.filter((e) => e.reponse.forme !== 'aucune'); // « aucune » ne se développe pas
    if (aucuneAttendue) {
      const erreur = tableFormes.find((e) => egal(developpe, developper(assembler(item, e.reponse))));
      return verdict(gabarit, item, erreur, item.attendu.code, item.attendu.message);
    }
    if (egal(developpe, item.enonce)) {
      if (estFactorisee(forme)) return { juste: true };
      return verdict(gabarit, item, null, 'FACT_INCOMPLETE', MESSAGE_INCOMPLETE);
    }
    // Une erreur connue dont le développement coïncide. Avec une forme choisie
    // on exige la même forme (deux formes différentes qui développent pareil
    // ne sont pas la même erreur) ; avec des tuiles il n'y a pas de forme
    // choisie, on compare seulement les développements.
    const erreur = tableFormes.find(
      (e) => (enTableau || e.reponse.forme === reponse.forme) && egal(developpe, developper(assembler(item, e.reponse))),
    );
    if (erreur) return verdict(gabarit, item, erreur);
    if (!enTableau && reponse.forme !== item.forme) {
      return verdict(gabarit, item, null, 'RECO_FORME', `Ce n’est pas la bonne forme : ici, on attend ${FORMES[item.forme].libelle}.`);
    }
    return verdict(gabarit, item, null);
  }

  // Développer, résoudre, canonique : la règle unique, par le registre.
  const p = nature.versPolynome(item, reponse);
  if (egal(p, nature.versPolynome(item, item.attendu))) return { juste: true };
  const erreur = table.find((e) => egal(p, nature.versPolynome(item, e.reponse)));
  return verdict(gabarit, item, erreur);
}
