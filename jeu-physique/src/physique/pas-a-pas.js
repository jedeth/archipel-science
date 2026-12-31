/*
  LE CALCUL PAS À PAS, LE MÊME POUR TOUS LES ÉTABLIS (31 décembre 2026)
  ====================================================================
  Un établi des modèles joue les modèles successifs d'un même phénomène. D'un modèle à l'autre, d'un
  établi à l'autre, LE CALCUL NE CHANGE PAS : SEULE LA LOI CHANGE. La loi dit comment l'état varie
  (sa dérivée) ; ce fichier fait avancer l'état d'un petit pas. Le boulet du canon, les masses de la
  corde et l'onde de l'électron passent tous par la fonction ci-dessous, et par elle seule : un essai
  (frontiere.test.js) vérifie qu'aucun autre fichier du dossier ne recopie la formule.

  La méthode est celle de Runge et Kutta, d'ordre 4 : on mesure la pente quatre fois pendant le pas (au
  début, deux fois au milieu, à la fin) et on avance selon leur moyenne pondérée, 1-2-2-1. L'erreur
  d'un pas est de l'ordre de h⁵ : un pas deux fois plus petit, une erreur 32 fois plus petite.

      const loi = (etat, t) => [etat[1], -etat[0]];     // un ressort : position′ = vitesse, vitesse′ = −position
      unPas(loi, [1, 0], 0.01)                          // l'état 0,01 s plus tard
*/

/**
 * Un pas de Runge-Kutta d'ordre 4.
 * Reçoit : loi  : la fonction (état, instant) → dérivée de l'état, un tableau de même longueur ;
 *          etat : un tableau de nombres (ordinaire, ou Float64Array pour aller vite) ;
 *          h    : la durée du pas ;
 *          t    : l'instant du début du pas (0 si la loi ne dépend pas du temps).
 * Renvoie : le nouvel état, un tableau NEUF de la même sorte que celui reçu. L'état reçu n'est pas changé.
 */
export function unPas(loi, etat, h, t = 0) {
  const n = etat.length, Tableau = etat.constructor;
  // L'état, avancé de c fois la pente k : là où l'on va mesurer la pente suivante.
  const plus = (k, c) => { const z = new Tableau(n); for (let i = 0; i < n; i++) z[i] = etat[i] + k[i] * c; return z; };
  const k1 = loi(etat, t), k2 = loi(plus(k1, h / 2), t + h / 2), k3 = loi(plus(k2, h / 2), t + h / 2), k4 = loi(plus(k3, h), t + h);
  const suivant = new Tableau(n);
  for (let i = 0; i < n; i++) suivant[i] = etat[i] + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
  return suivant;
}
